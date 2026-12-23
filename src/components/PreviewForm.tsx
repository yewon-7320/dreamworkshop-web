"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  ART_STYLES,
  COMPANION_TYPES,
  FREE_PREVIEW_PACKAGE,
  FREE_PREVIEW_PACKAGE_ID,
  GENRES,
  GOODS,
  QUALITY_STANDARD_SUMMARY,
  STORY_MODES,
  VOICE_OPTIONS,
  defaultPresetId,
  findGenrePreset,
  formatWon,
  getGenre,
  getGenrePresets,
} from "@/lib/catalog";
import { compressPhoto, formatBytes } from "@/lib/client-image";
import { GENRE_THEMES, getGenreTheme, getPresetVisual } from "@/lib/genre-theme";
import { buildStoryPreview } from "@/lib/story-preview";

const MAX_CHILD_PHOTOS = 2;

interface PreviewResult {
  orderNo: string;
  childName: string;
  artStyleLabel: string;
  dream: string;
  amount: number;
  genreLabel: string;
  presetLabel: string;
  photoCount: number;
}

function isValidKoreanMobile(phone: string): boolean {
  return /^01[016789]\d{7,8}$/.test(phone.replace(/[^0-9]/g, ""));
}

interface PreviewFormProps {
  initialName?: string;
  fromSsukssuki?: boolean;
  initialGenre?: string;
  initialPreset?: string;
  giftHint?: boolean;
}

export default function PreviewForm({
  initialName = "",
  fromSsukssuki = false,
  initialGenre = "",
  initialPreset = "",
  giftHint = false,
}: PreviewFormProps) {
  const startGenre = getGenre(initialGenre) ?? GENRES[0];
  const startPreset =
    findGenrePreset(startGenre.id, initialPreset)?.id ??
    defaultPresetId(startGenre.id);

  const [childName, setChildName] = useState(initialName);
  const [genreId, setGenreId] = useState<string>(startGenre.id);
  const [presetByGenre, setPresetByGenre] = useState<Record<string, string>>({
    story: startGenre.id === "story" ? startPreset : defaultPresetId("story"),
    hero: startGenre.id === "hero" ? startPreset : defaultPresetId("hero"),
    edu: startGenre.id === "edu" ? startPreset : defaultPresetId("edu"),
  });
  const [storyMode, setStoryMode] = useState("day");
  const [artStyle, setArtStyle] = useState(ART_STYLES[0].id);
  const [dream, setDream] = useState("");
  const [phone, setPhone] = useState("");
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<PreviewResult | null>(null);
  const previewsRef = useRef<string[]>([]);
  previewsRef.current = photoPreviews;

  useEffect(() => {
    return () => {
      for (const url of previewsRef.current) URL.revokeObjectURL(url);
    };
  }, []);

  const selectedStyle = ART_STYLES.find((s) => s.id === artStyle) ?? ART_STYLES[0];
  const selectedGenre = getGenre(genreId) ?? GENRES[0];
  const genrePresets = getGenrePresets(genreId);
  const selectedPresetId = presetByGenre[genreId] ?? defaultPresetId(genreId);
  const storyPreview = buildStoryPreview({
    childName,
    genre: genreId,
    preset: selectedPresetId,
    storyMode,
  });

  function setPresetForGenre(presetId: string) {
    setPresetByGenre((prev) => ({ ...prev, [genreId]: presetId }));
  }

  function addPhotoFiles(fileList: File[] | FileList | null | undefined) {
    const files = Array.from(fileList ?? []);
    if (files.length === 0) return;
    let notice = "";
    const accepted: File[] = [];
    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        notice = "이미지 파일(JPG, PNG, WEBP, HEIC)만 올릴 수 있어요.";
        continue;
      }
      if (file.size > 15 * 1024 * 1024) {
        notice = "사진 용량이 너무 커요. 15MB 이하 사진을 올려 주세요.";
        continue;
      }
      accepted.push(file);
    }
    if (accepted.length === 0) {
      if (notice) setError(notice);
      return;
    }
    const remaining = MAX_CHILD_PHOTOS - photoFiles.length;
    if (remaining <= 0) {
      setError("아이 사진은 최대 2장까지 올릴 수 있어요.");
      return;
    }
    const toAdd = accepted.slice(0, remaining);
    if (accepted.length > remaining) {
      notice = "아이 사진은 최대 2장까지 올릴 수 있어요. (앞의 사진만 추가됐어요)";
    }
    setError(notice);
    setPhotoFiles((prev) => [...prev, ...toAdd]);
    setPhotoPreviews((prev) => [
      ...prev,
      ...toAdd.map((file) => URL.createObjectURL(file)),
    ]);
  }

  function removePhotoAt(index: number) {
    setPhotoPreviews((prev) => {
      const url = prev[index];
      if (url) URL.revokeObjectURL(url);
      return prev.filter((_, i) => i !== index);
    });
    setPhotoFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function validate(): string {
    if (photoFiles.length === 0) return "아이 얼굴 사진을 1장 이상 올려 주세요. (최대 2장)";
    if (!childName.trim()) return "아이 이름(애칭)을 입력해 주세요.";
    if (!ART_STYLES.some((style) => style.id === artStyle)) return "화풍을 선택해 주세요.";
    if (!dream.trim()) return "아이의 꿈이나 좋아하는 소재를 적어 주세요.";
    if (!isValidKoreanMobile(phone)) {
      return "연락처를 정확히 입력해 주세요. (예: 010-1234-5678)";
    }
    if (!consent) return "사진 수집·이용 안내에 동의해 주세요.";
    return "";
  }

  async function handleSubmit() {
    const message = validate();
    if (message) {
      setError(message);
      return;
    }
    if (photoFiles.length === 0) return;

    setSubmitting(true);
    setError("");
    try {
      const compressedList: File[] = [];
      for (const file of photoFiles) {
        compressedList.push(await compressPhoto(file));
      }
      const payload = {
        child: {
          name: childName.trim(),
          age: "",
          gender: "선택 안 함",
        },
        survey: {
          personality: [],
          interests: [],
          interestCustom: "",
          companionType: COMPANION_TYPES[0].id,
          companionName: "",
          supportCast: [],
          habit: "",
          habitCustom: "",
          dream: dream.trim(),
          parentLetter: "",
          artStyle,
          voice: VOICE_OPTIONS[0],
          genre: genreId,
          storyPreset: presetByGenre.story ?? defaultPresetId("story"),
          heroPreset: presetByGenre.hero ?? defaultPresetId("hero"),
          eduPreset: presetByGenre.edu ?? defaultPresetId("edu"),
          storyMode: genreId === "story" ? storyMode : "",
          language: "ko",
          giftMode: false,
        },
        pkg: {
          packageId: FREE_PREVIEW_PACKAGE_ID,
          extraGoods: [],
          acrylicType: "블럭",
          testMode: false,
          couponCode: "",
        },
        customer: {
          name: "",
          phone: phone.trim(),
          kakaoId: "",
          email: "",
          postcode: "",
          address: "",
          deliveryMemo: "",
        },
        consent: true,
      };

      const formData = new FormData();
      formData.append(
        "photo",
        compressedList[0],
        compressedList[0].name || "child-photo.jpg"
      );
      for (let index = 1; index < compressedList.length; index += 1) {
        formData.append(
          `childPhoto_${index}`,
          compressedList[index],
          compressedList[index].name || `child-photo-${index + 1}.jpg`
        );
      }
      formData.append("payload", JSON.stringify(payload));

      const response = await fetch("/api/orders", {
        method: "POST",
        body: formData,
      });

      let data: {
        ok?: boolean;
        error?: string;
        errors?: string[];
        orderNo?: string;
        amount?: number;
      } = {};
      try {
        data = (await response.json()) as typeof data;
      } catch {
        data = {};
      }

      if (!response.ok || !data.ok || !data.orderNo) {
        throw new Error(
          data.error || "체험 신청을 접수하지 못했어요. 잠시 후 다시 시도해 주세요."
        );
      }

      setResult({
        orderNo: data.orderNo,
        childName: childName.trim(),
        artStyleLabel: selectedStyle.label,
        dream: dream.trim(),
        amount: data.amount ?? 0,
        genreLabel: selectedGenre.label,
        presetLabel: storyPreview.presetLabel,
        photoCount: compressedList.length,
      });
      if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "체험 신청 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setResult(null);
    setChildName(initialName);
    setGenreId(startGenre.id);
    setPresetByGenre({
      story: startGenre.id === "story" ? startPreset : defaultPresetId("story"),
      hero: startGenre.id === "hero" ? startPreset : defaultPresetId("hero"),
      edu: startGenre.id === "edu" ? startPreset : defaultPresetId("edu"),
    });
    setStoryMode("day");
    setArtStyle(ART_STYLES[0].id);
    setDream("");
    setPhone("");
    setConsent(false);
    setError("");
    for (const url of previewsRef.current) URL.revokeObjectURL(url);
    setPhotoFiles([]);
    setPhotoPreviews([]);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ======================= 완료 화면 =======================
  if (result) {
    const mini = formatWon(9900);
    const full = formatWon(19900);
    const gift = formatWon(39000);

    return (
      <div className="min-h-screen bg-ivory">
        <PreviewTopBar />
        <main className="container-page py-12 sm:py-20">
          <div className="mx-auto max-w-2xl">
            <div className="rounded-3xl bg-white p-6 text-center shadow-card ring-1 ring-black/5 sm:p-10">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-coral/10 text-coral">
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.2 4.2L19 7" />
                </svg>
              </span>
              <h1 className="mt-5 text-[28px] font-extrabold tracking-[-0.03em] text-ink">
                무료 캐릭터 체험 신청이 접수되었어요!
              </h1>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">
                {result.childName}의 캐릭터를 사진 {result.photoCount}장으로 {result.artStyleLabel} 화풍으로 그려,
                워터마크가 포함된 캐릭터 포스터 1장을 준비해 드려요.
                <br className="hidden sm:block" />
                <strong className="font-semibold text-ink-soft">{result.genreLabel} · {result.presetLabel}</strong> 스토리로 제작돼요.
                담당자가 남겨 주신 연락처로 안내드릴게요.
              </p>

              <div className="mt-6 rounded-2xl border border-dashed border-coral/40 bg-coral/[0.04] px-4 py-5">
                <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                  신청번호
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-ink sm:text-3xl">
                  {result.orderNo}
                </p>
                <p className="mt-2 text-[13px] text-ink-muted">
                  신청번호를 캡처해 두시면 문의할 때 빠르게 확인돼요.
                </p>
              </div>

              <dl className="mt-6 divide-y divide-ink/[0.06] rounded-2xl bg-stone/60 px-4 text-left text-[14.5px]">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">체험 내용</dt>
                  <dd className="font-semibold text-ink">{FREE_PREVIEW_PACKAGE.name}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">장르 · 프리셋</dt>
                  <dd className="text-right font-semibold text-ink">
                    {result.genreLabel} · {result.presetLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">올린 사진</dt>
                  <dd className="font-semibold text-ink">{result.photoCount}장</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">화풍</dt>
                  <dd className="font-semibold text-ink">{result.artStyleLabel}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="shrink-0 text-ink-muted">꿈 / 좋아하는 소재</dt>
                  <dd className="text-right font-semibold text-ink">{result.dream}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">체험 비용</dt>
                  <dd className="text-[19px] font-extrabold tracking-tight text-coral-dark">{formatWon(result.amount)}</dd>
                </div>
              </dl>

              <div className="mt-7 rounded-2xl bg-ink px-5 py-6 text-left text-ivory sm:px-6">
                <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-amber-soft">
                  Next Step
                </p>
                <h2 className="mt-1.5 text-[22px] font-extrabold tracking-[-0.02em]">
                  캐릭터가 마음에 드셨나요? 이어서 영화로 만나 보세요
                </h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-white/70">
                  모든 유료 상품은 {QUALITY_STANDARD_SUMMARY} 품질 기준을 똑같이 지켜요.
                </p>
                <div className="mt-4 flex flex-col gap-2.5">
                  <Link
                    href="/order?package=mini_movie"
                    className="inline-flex w-full items-center justify-between gap-3 rounded-2xl bg-ivory px-5 py-4 text-[15px] font-bold text-ink transition hover:bg-white"
                  >
                    <span>
                      {mini} 미니 동화 주문하기
                      <span className="mt-0.5 block text-[12.5px] font-medium text-ink-muted">
                        올모션 1분 30초 완결편 · 캐릭터 시트 포함
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-coral-dark">→</span>
                  </Link>
                  <Link
                    href="/order?package=full_movie"
                    className="inline-flex w-full items-center justify-between gap-3 rounded-2xl bg-coral px-5 py-4 text-[15px] font-bold text-white transition hover:bg-coral-dark"
                  >
                    <span>
                      {full} 풀 장편 영화 주문하기
                      <span className="mt-0.5 block text-[12.5px] font-medium text-white/80">
                        올모션 3분 30초 극장판 · 대사 무제한 수정 · 얼굴 10회 수정 보장
                      </span>
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/order?package=gift_set"
                    className="inline-flex w-full items-center justify-between gap-3 rounded-2xl border border-white/20 px-5 py-3 text-[13.5px] font-semibold text-ivory transition hover:bg-white/10"
                  >
                    <span>
                      {gift} 잠자리 무드등 선물 세트 보기
                      <span className="mt-0.5 block text-[13px] font-medium text-white/75">
                        풀 장편 영화 + 아크릴 LED 무드등 + NFC 동화 영화 키링
                      </span>
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link href="/" className="btn-dark">
                  랜딩으로 돌아가기
                </Link>
                <button type="button" onClick={resetForm} className="btn-ghost">
                  새 체험 신청하기
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ======================= 신청 화면 =======================
  return (
    <div className="min-h-screen bg-ivory">
      <PreviewTopBar />

      <main>
        {/* hero */}
        <section className="hero-mesh relative overflow-hidden border-b border-ink/[0.06]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-amber-soft/30 blur-3xl"
          />
          <div className="container-page relative py-10 sm:py-16">
            <div className="mx-auto max-w-3xl text-center">
              <span className="eyebrow justify-center">Free Character Preview · 0원</span>
              <h1 className="mt-3 text-[32px] font-extrabold leading-[1.2] tracking-[-0.04em] text-ink sm:text-[46px]">
                주문 전에, 우리 아이
                <br />
                <span className="text-coral">캐릭터 포스터</span>를 0원으로 먼저 만나 보세요
              </h1>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-[13.5px] font-extrabold sm:text-[15px]">
                <span className="inline-flex items-center gap-1 rounded-full bg-story-soft px-3 py-1.5 text-story-deep">
                  📷 사진 최대 2장
                </span>
                <span aria-hidden="true" className="text-coral">→</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-hero-soft px-3 py-1.5 text-hero-deep">
                  📖 스토리 미리보기
                </span>
                <span aria-hidden="true" className="text-coral">→</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-edu-soft px-3 py-1.5 text-edu-deep">
                  🎁 0원 캐릭터 포스터
                </span>
              </div>
              <p className="mx-auto mt-4 max-w-2xl text-[15.5px] font-semibold leading-snug text-ink-soft sm:text-[17px]">
                <strong className="font-extrabold text-ink">우리 아이가 진짜 영화 주인공이 된다면?</strong>{" "}
                사진과 이름만 남기면 스토리 미리보기와 캐릭터 포스터 1장을 0원으로 보내드려요.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="badge-soft">0원 · 1인 1회</span>
                <span className="badge-soft">사진 최대 2장 · 정면·웃는 사진 2장 권장</span>
                <span className="badge-soft">3대 장르 스토리 미리보기</span>
                <span className="badge-soft">원본 사진 제작 후 자동 삭제</span>
              </div>
            </div>
          </div>
        </section>

        <section className="py-10 sm:py-14">
          <div className="container-page">
            <div className="mx-auto max-w-3xl">
              {fromSsukssuki && (
                <div
                  role="status"
                  className="mb-4 flex items-center justify-center gap-2 rounded-full border border-coral/20 bg-coral/[0.06] px-4 py-2 text-center text-[13px] font-semibold text-coral-dark"
                >
                  <span aria-hidden="true">✨</span>
                  <span>쑥쑥이에서 바로 넘어왔어요 · 아이 이름이 자동 입력됐습니다</span>
                </div>
              )}
              {giftHint && (
                <div
                  role="status"
                  className="mb-4 rounded-2xl border border-coral/25 bg-coral/[0.05] px-4 py-3 text-center text-[13.5px] leading-relaxed text-ink-soft"
                >
                  <strong className="font-bold text-ink">🎁 선물 제작권</strong>으로 주문하면 사진 없이 먼저 접수하고 선물 쿠폰을 받을 수 있어요.
                  받는 분이 나중에 사진을 보내면 제작을 시작해요. 먼저 0원 체험으로 스토리 미리보기를 확인해 보세요.
                </div>
              )}
              <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-black/5 sm:p-8">
                <div className="space-y-8">
                  {/* photo */}
                  <div>
                    <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                      Step 1 · 아이 얼굴 사진 (최대 2장)
                    </p>
                    <h2 className="mt-1 text-[26px] font-black tracking-[-0.03em] text-ink">
                      주인공이 될 아이 사진을 올려 주세요
                    </h2>

                    {/* 사진 업로드 가이드 */}
                    <div
                      role="note"
                      aria-label="닮게 나오는 사진 팁"
                      data-testid="preview-photo-guide"
                      className="mt-4 flex items-start gap-3 rounded-2xl border border-coral/20 border-l-4 border-l-coral bg-coral/[0.05] py-3 pl-4 pr-4"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-coral shadow-soft ring-1 ring-coral/15"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.3l1-1.7h6.4l1 1.7h1.3A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z" />
                          <circle cx="12" cy="12.5" r="3.2" />
                        </svg>
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                          닮게 나오는 사진 팁
                        </p>
                        <p className="mt-1 text-[13.5px] font-semibold leading-relaxed text-ink-soft sm:text-[14px]">
                          모자·선글라스·간식이나 손으로 얼굴을 가리지 않은{" "}
                          <strong className="font-extrabold text-ink">정면·웃는 사진</strong> 2장을 올려 주세요.
                        </p>
                      </div>
                    </div>

                    <label htmlFor="previewPhotoInput" className="field-label mt-4">
                      아이 얼굴 사진 <span className="text-coral">최대 2장 · 정면·웃는 사진 2장 권장</span>
                    </label>

                    {photoPreviews.length > 0 && (
                      <div className="grid gap-2.5 sm:grid-cols-2" aria-label="업로드한 아이 사진 목록">
                        {photoPreviews.map((preview, index) => (
                          <div
                            key={`${preview}-${index}`}
                            className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-stone/50 p-3"
                          >
                            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl ring-1 ring-black/10">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={preview}
                                alt={`업로드한 아이 사진 ${index + 1} 미리보기`}
                                className="h-full w-full object-cover"
                              />
                              {index === 0 && (
                                <span className="absolute left-1 top-1 rounded-full bg-ink/85 px-1.5 py-0.5 text-[10.5px] font-bold text-ivory">
                                  대표
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13.5px] font-semibold text-ink">
                                {photoFiles[index]?.name || `아이 사진 ${index + 1}`}
                              </p>
                              <p className="mt-0.5 text-[12px] text-ink-muted">
                                {photoFiles[index] ? formatBytes(photoFiles[index].size) : ""}{" "}
                                {index === 0 ? "· 대표 사진" : "· 추가 사진"}
                              </p>
                              <button
                                type="button"
                                onClick={() => removePhotoAt(index)}
                                className="mt-1.5 inline-flex items-center rounded-full border border-coral/30 bg-white px-3 py-1 text-[12.5px] font-semibold text-coral-dark hover:bg-coral/5"
                              >
                                사진 빼기
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {photoPreviews.length < MAX_CHILD_PHOTOS && (
                      <label
                        htmlFor="previewPhotoInput"
                        onDragOver={(event: DragEvent<HTMLLabelElement>) => {
                          event.preventDefault();
                          setDragActive(true);
                        }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={(event: DragEvent<HTMLLabelElement>) => {
                          event.preventDefault();
                          setDragActive(false);
                          addPhotoFiles(event.dataTransfer.files);
                        }}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 text-center transition ${
                          photoPreviews.length > 0 ? "mt-3 py-6" : "py-10"
                        } ${
                          dragActive
                            ? "border-coral bg-coral/[0.06]"
                            : "border-ink/15 bg-stone/40 hover:border-coral/60 hover:bg-coral/[0.03]"
                        }`}
                      >
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-coral shadow-soft">
                          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 16V5" />
                            <path d="M7.5 9.5L12 5l4.5 4.5" />
                            <path d="M5 19h14" />
                          </svg>
                        </span>
                        <span className="mt-3 text-sm font-bold text-ink">
                          {photoPreviews.length === 0
                            ? "사진을 여기로 끌어다 놓거나 눌러서 올리기"
                            : `사진 더 추가하기 (${photoPreviews.length}/${MAX_CHILD_PHOTOS})`}
                        </span>
                        <span className="mt-1 text-[13px] text-ink-muted">
                          JPG · PNG · WEBP · HEIC · 15MB 이하 · 최대 2장 (한 번에 2장까지 선택 OK)
                        </span>
                      </label>
                    )}

                    <input
                      id="previewPhotoInput"
                      type="file"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      onChange={(event: ChangeEvent<HTMLInputElement>) => {
                        addPhotoFiles(event.target.files);
                        event.target.value = "";
                      }}
                    />

                    <ul className="mt-3 grid gap-1.5 text-[13px] leading-relaxed text-ink-muted sm:grid-cols-2">
                      <li>· 가장 선명한 정면·웃는 사진 2장을 올리면 실물과 훨씬 더 닮아요.</li>
                      <li>· 얼굴이 정면을 향하고 크게 나온 사진이 좋아요.</li>
                      <li>· 원본 사진은 제작 완료 후 자동 삭제돼요.</li>
                      <li>· AI 학습에는 사용하지 않아요.</li>
                    </ul>
                  </div>

                  {/* name + dream */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="previewChildName" className="field-label">
                        아이 이름 또는 애칭
                      </label>
                      <input
                        id="previewChildName"
                        type="text"
                        maxLength={12}
                        value={childName}
                        onChange={(event) => setChildName(event.target.value)}
                        placeholder="예: 서아, 콩이"
                        className="input-field"
                      />
                      <p className="field-hint">최대 12자 · 캐릭터 포스터의 주인공 이름이 돼요.</p>
                    </div>

                    <div>
                      <label htmlFor="previewDream" className="field-label">
                        꿈 / 좋아하는 소재
                      </label>
                      <input
                        id="previewDream"
                        type="text"
                        maxLength={40}
                        value={dream}
                        onChange={(event) => setDream(event.target.value)}
                        placeholder="예: 우주비행사, 공룡, 요정"
                        className="input-field"
                      />
                      <p className="field-hint">꿈이나 좋아하는 소재가 캐릭터 포스터의 무대가 돼요.</p>
                    </div>
                  </div>

                  {/* 3대 장르 + 스토리 미리보기 */}
                  <div>
                    <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                      Step 2 · 3대 장르 &amp; 스토리 미리보기
                    </p>
                    <h2 className="mt-1 text-[24px] font-extrabold tracking-[-0.025em] text-ink">
                      어떤 이야기로 미리 보여 드릴까요?
                    </h2>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
                      장르를 고르고 마음에 드는 이야기를 고르면 아이 이름의 받침에 맞춘 스토리 미리보기가 바로 바뀌어요.
                    </p>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3" role="group" aria-label="3대 장르 선택">
                      {GENRES.map((genre) => {
                        const active = genreId === genre.id;
                        const theme = GENRE_THEMES[genre.id];
                        return (
                          <button
                            key={genre.id}
                            type="button"
                            aria-pressed={active}
                            data-testid={`preview-genre-${genre.id}`}
                            onClick={() => setGenreId(genre.id)}
                            className={`group relative overflow-hidden rounded-[24px] border-2 p-2.5 text-left transition duration-200 active:scale-[0.97] ${
                              active
                                ? `${theme.cardActive} ${theme.ring} ring-4 ${theme.shadow}`
                                : `${theme.cardIdle} hover:-translate-y-0.5 hover:shadow-soft`
                            }`}
                          >
                            <span className="relative block overflow-hidden rounded-2xl ring-1 ring-black/5">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={theme.image}
                                alt={theme.imageAlt}
                                loading="lazy"
                                className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                              <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-extrabold text-ink shadow-soft">
                                {theme.sticker}
                              </span>
                              {active && (
                                <span
                                  aria-hidden="true"
                                  className={`absolute right-2 top-2 flex h-8 w-8 animate-pop items-center justify-center rounded-full ${theme.check} text-[15px] font-black text-white ring-2 ring-white shadow-lift`}
                                >
                                  ✓
                                </span>
                              )}
                            </span>
                            <span className="mt-2.5 flex items-center gap-2 px-1 text-[16px] font-extrabold text-ink">
                              <span aria-hidden="true">{genre.emoji}</span>
                              {genre.label}
                            </span>
                            <span className={`mt-1 block px-1 text-[14.5px] font-extrabold leading-snug ${theme.accentText}`}>
                              {theme.vivid}
                            </span>
                            <span className="mt-1 block px-1 pb-1 text-[13px] font-medium leading-snug text-ink-soft">
                              {genre.tagline}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-4">
                      <p className="mb-2 text-[14px] font-extrabold text-ink">이야기 선택</p>
                      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="장르 프리셋 선택">
                        {genrePresets.map((preset) => {
                          const active = preset.id === selectedPresetId;
                          const visual = getPresetVisual(preset.id);
                          const theme = getGenreTheme(genreId);
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              aria-pressed={active}
                              data-testid={`preview-preset-${preset.id}`}
                              onClick={() => setPresetForGenre(preset.id)}
                              className={`group flex items-center gap-2.5 rounded-2xl border-2 p-2 text-left transition duration-150 active:scale-[0.97] ${
                                active
                                  ? `${theme.presetActive} ${theme.ring} ring-4 shadow-soft`
                                  : "border-ink/[0.1] bg-white hover:-translate-y-0.5 hover:border-coral/40 hover:shadow-soft"
                              }`}
                            >
                              {visual && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={visual.image}
                                  alt={visual.imageAlt}
                                  loading="lazy"
                                  className="h-14 w-20 shrink-0 rounded-xl object-cover ring-1 ring-black/5"
                                />
                              )}
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center gap-1 text-[14px] font-extrabold text-ink">
                                  <span aria-hidden="true">{preset.emoji}</span>
                                  <span className="truncate">{preset.label}</span>
                                </span>
                                <span className="mt-0.5 block text-[12.5px] font-bold leading-snug text-coral-dark">
                                  {visual?.copy ?? preset.subtitle}
                                </span>
                              </span>
                              {active && (
                                <span className="mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-coral text-[13px] font-black text-white shadow-soft">
                                  ✓
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {genreId === "story" && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-bold text-ink">재생 모드</span>
                        {STORY_MODES.map((mode) => {
                          const active = storyMode === mode.id;
                          return (
                            <button
                              key={mode.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setStoryMode(mode.id)}
                              className={`rounded-full px-3 py-1.5 text-[13px] font-bold transition ${
                                active
                                  ? "bg-ink text-ivory"
                                  : "border border-ink/15 bg-white text-ink-soft hover:border-ink/40"
                              }`}
                            >
                              {mode.emoji} {mode.label}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div
                      className="mt-4 rounded-3xl bg-night p-4 text-ivory sm:p-5"
                      data-testid="preview-story-box"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-amber-soft">
                          Story Preview · {storyPreview.genreLabel}
                          {storyPreview.modeLabel ? ` · ${storyPreview.modeEmoji} ${storyPreview.modeLabel}` : ""}
                        </p>
                        <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11.5px] font-bold text-white/80">
                          {storyPreview.usingSampleName
                            ? "이름을 입력하면 바로 반영"
                            : `${storyPreview.name} 이름 적용`}
                        </span>
                      </div>
                      <h3 className="mt-2 text-[19px] font-extrabold tracking-tight text-white sm:text-[22px]">
                        {storyPreview.presetEmoji} {storyPreview.title}
                      </h3>
                      <div className="mt-3 space-y-2 rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 text-[14px] leading-relaxed text-white/85">
                        {storyPreview.narration.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                        <p className="font-bold text-amber-soft">{storyPreview.dialogue}</p>
                      </div>
                      <p className="mt-2.5 text-[13px] leading-relaxed text-white/75">
                        아이 이름의 받침에 맞춰{" "}
                        <strong className="font-semibold text-white/80">이/가 · 은/는 · 아/야</strong>{" "}
                        조사가 자동으로 붙어요.{" "}
                        {storyPreview.usingSampleName
                          ? `지금은 '${storyPreview.name}'(으)로 샘플을 보여 드리고 있어요.`
                          : `지금은 '${storyPreview.name}' 이름으로 미리보기 중이에요.`}
                      </p>
                    </div>

                    <div className="mt-3 rounded-2xl border border-coral/20 bg-coral/[0.05] p-4 text-[13.5px] leading-relaxed text-ink-soft">
                      <p className="text-[14px] font-bold text-ink">
                        👨‍👩‍👧 엄마·아빠도 실제 사진으로 조연 출연!
                      </p>
                      <p className="mt-1">
                        유료 주문에서 조연 최대 3명(엄마·아빠·형제·반려동물·친구)의 실제 얼굴 사진을 올리면
                        영상 속에 그대로 등장해요. 아이가 &ldquo;우리 엄마 나왔다!&rdquo; 하며 더 좋아해요.
                      </p>
                    </div>
                  </div>

                  {/* art style */}
                  <div>
                    <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                      Step 3 · 화풍 선택
                    </p>
                    <h3 className="mt-1 text-[24px] font-extrabold tracking-[-0.025em] text-ink">
                      어떤 화풍으로 그려 볼까요?
                    </h3>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2" role="group" aria-label="화풍 선택">
                      {ART_STYLES.map((style) => {
                        const active = artStyle === style.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setArtStyle(style.id)}
                            className={`group relative overflow-hidden rounded-2xl border-2 text-left transition duration-200 active:scale-[0.98] ${
                              active
                                ? "border-coral bg-coral/[0.06] ring-4 ring-coral/30 shadow-soft"
                                : "border-ink/[0.12] bg-white hover:-translate-y-0.5 hover:border-coral/50 hover:shadow-soft"
                            }`}
                          >
                            {style.sampleImage ? (
                              <span className="relative block overflow-hidden">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={style.sampleImage}
                                  alt={style.sampleAlt ?? `${style.label} 화풍 예시`}
                                  loading="lazy"
                                  className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                                />
                                {active && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute right-3 top-3 flex h-8 w-8 animate-pop items-center justify-center rounded-full bg-coral text-[15px] font-black text-white ring-2 ring-white shadow-lift"
                                  >
                                    ✓
                                  </span>
                                )}
                              </span>
                            ) : (
                              <div
                                aria-hidden="true"
                                className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-amber-soft/40 via-coral/15 to-white text-3xl"
                              >
                                {style.id === "3d" ? "✨" : "📖"}
                              </div>
                            )}
                            <span className="block p-4">
                              <span className="flex flex-wrap items-center gap-2">
                                <span className="text-[16px] font-extrabold text-ink">{style.label}</span>
                                {active && (
                                  <span className="rounded-full bg-coral px-2.5 py-0.5 text-[12px] font-extrabold text-white">
                                    ✓ 선택됨
                                  </span>
                                )}
                              </span>
                              <span className="mt-1 block text-[14px] leading-relaxed text-ink-soft">{style.desc}</span>
                              {style.sampleAlt && (
                                <span className="mt-1.5 block text-[12.5px] font-bold text-coral-dark">{style.sampleAlt}</span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* phone + consent */}
                  <div>
                    <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                      Step 4 · 연락처
                    </p>
                    <h3 className="mt-1 text-[26px] font-black tracking-[-0.03em] text-ink">
                      어디로 미리보기를 보내 드릴까요?
                    </h3>
                    <div className="mt-5">
                      <label htmlFor="previewPhone" className="field-label">
                        연락처
                      </label>
                      <input
                        id="previewPhone"
                        type="tel"
                        inputMode="tel"
                        maxLength={20}
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="010-1234-5678"
                        className="input-field sm:max-w-xs"
                      />
                      <p className="field-hint">
                        무료 캐릭터 체험은 <strong className="font-semibold text-ink-soft">연락처 1개당 1회</strong>만
                        신청할 수 있어요. 제작 안내는 이 번호로 보내드려요.
                      </p>
                    </div>

                    <label className="mt-5 flex cursor-pointer items-start gap-2.5 rounded-2xl bg-stone/60 px-4 py-3 text-[14px] leading-relaxed text-ink-soft">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(event) => setConsent(event.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#E05A47]"
                      />
                      <span>
                        <strong className="font-semibold text-ink">[필수]</strong> 무료 캐릭터 체험 제작을 위해
                        아이 사진, 이름, 연락처를 수집·이용하는 것에 동의해요. 원본 사진은 제작 완료 후 자동 삭제되며 AI 학습에 사용하지 않아요.
                      </span>
                    </label>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-2xl bg-coral/[0.08] px-4 py-3 text-[14px] font-medium leading-relaxed text-coral-dark"
                    >
                      <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7.5v5.4M12 16.3v.2" />
                      </svg>
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[13px] leading-relaxed text-ink-muted">
                      체험 비용 <strong className="font-bold text-coral-dark">0원</strong> · 결제 정보를 입력할 필요가 없어요.
                    </p>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="btn-coral relative !px-8 !py-4 !text-[16px]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -right-2 -top-2.5 rounded-full bg-amber-soft px-2 py-0.5 text-[11.5px] font-black text-ink ring-2 ring-white"
                      >
                        0원
                      </span>
                      {submitting ? "신청 접수 중..." : "0원 무료 캐릭터 체험 신청하기 →"}
                    </button>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-[13px] leading-relaxed text-ink-muted">
                신청 내용은 안전하게 서버에 저장돼요 · 무료 체험은 연락처당 1회만 제공돼요
              </p>
            </div>
          </div>
        </section>

        {/* 화풍 예시 갤러리 */}
        <section className="border-t border-ink/[0.06] bg-white/60 py-14 sm:py-20">
          <div className="container-page">
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <span className="eyebrow justify-center">Art Style Samples</span>
              <h2 className="mt-3 text-[30px] font-extrabold tracking-[-0.03em] sm:text-[38px]">
                화풍 예시를 먼저 비교해 보세요
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                실사 판타지 · 포근한 파스텔 · 입체 애니메이션풍 · 클래식 동화, 네 가지 화풍의 익명화된 실제 샘플이에요.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ART_STYLES.filter((style) => style.sampleImage).map((style) => (
                <figure key={style.id} className="overflow-hidden rounded-3xl bg-white p-2 shadow-card ring-1 ring-black/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={style.sampleImage}
                    alt={style.sampleAlt ?? `${style.label} 화풍 예시`}
                    loading="lazy"
                    className="aspect-[4/3] w-full rounded-[1.3rem] object-cover"
                  />
                  <figcaption className="px-3 pb-2 pt-3">
                    <p className="text-[15px] font-bold text-ink">{style.sampleAlt ?? `${style.label} 화풍 예시`}</p>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-ink-muted">{style.desc}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-5 text-center text-[13px] text-ink-muted">
              * 화풍 예시 이미지는 익명화된 샘플이에요. 실제 주문은 우리 아이 사진으로 새로 제작돼요.
            </p>
          </div>
        </section>

        {/* 이어서 주문 */}
        <section className="py-14 sm:py-20">
          <div className="container-page">
            <div className="mx-auto max-w-4xl rounded-[2.2rem] bg-ink px-6 py-10 text-ivory sm:px-10">
              <p className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-amber-soft">After Preview</p>
              <h2 className="mt-3 text-[26px] font-extrabold tracking-[-0.03em] sm:text-[32px]">
                체험이 마음에 들면, 이어서 영화로 만나요
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-white/70">
                모든 유료 상품은 {QUALITY_STANDARD_SUMMARY} 품질 기준을 똑같이 지켜요. 러닝타임과 굿즈 구성만 다를 뿐이에요.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Link href="/order?package=mini_movie" className="rounded-2xl bg-white/[0.08] p-4 transition hover:bg-white/[0.14]">
                  <p className="text-[13px] font-semibold text-amber-soft">미니 동화 영화</p>
                  <p className="mt-1 text-[26px] font-black tracking-[-0.03em]">{formatWon(9900)}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-white/80">올모션 1분 30초 완결편 · 캐릭터 시트 포함</p>
                </Link>
                <Link href="/order?package=full_movie" className="rounded-2xl bg-white/[0.08] p-4 transition hover:bg-white/[0.14]">
                  <p className="text-[13px] font-semibold text-amber-soft">풀 장편 영화 · 추천·인기</p>
                  <p className="mt-1 text-[26px] font-black tracking-[-0.03em]">{formatWon(19900)}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-white/80">올모션 3분 30초 극장판 · 대사 무제한 수정 · 얼굴 10회 수정 보장</p>
                </Link>
                <Link href="/order?package=gift_set" className="rounded-2xl bg-white/[0.08] p-4 transition hover:bg-white/[0.14]">
                  <p className="text-[13px] font-semibold text-amber-soft">잠자리 무드등 선물 세트</p>
                  <p className="mt-1 text-[26px] font-black tracking-[-0.03em]">{formatWon(39000)}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-white/80">풀 장편 영화 + {GOODS.find((g) => g.id === "led-lamp")?.name ?? "아크릴 LED 무드등"} + NFC 키링</p>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function PreviewTopBar() {
  return (
    <header className="border-b border-ink/[0.06] bg-ivory/90 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-ink">
            <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
              <path
                d="M41.2 43.6a17.5 17.5 0 0 1-20.4-23 17.5 17.5 0 1 0 24.3 23.3c.7-.4.4-1.5-.4-1.3-1.2.4-2.3.7-3.5 1z"
                fill="#F5C56B"
              />
              <circle cx="44" cy="19" r="2.8" fill="#E05A47" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[19px] font-extrabold tracking-tight tracking-tight text-ink">꿈결공방</span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-ink-muted">
              Free Preview
            </span>
          </span>
        </Link>
        <Link href="/order" className="text-[13.5px] font-semibold text-ink-soft underline underline-offset-4 hover:text-ink">
          바로 주문하러 가기 →
        </Link>
      </div>
    </header>
  );
}
