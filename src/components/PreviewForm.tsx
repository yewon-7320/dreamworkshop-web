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
const TURNAROUND_NOTICE =
  "포스터 제작 후 카카오톡/문자로 보통 20~30분 이내 안내해요. (평일 10~18시 운영 · 야간·주말 접수 건은 다음 날 오전 순차 발송)";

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
  const displayName = childName.trim() || "서아";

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
        <main className="container-page py-8 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <div className="rounded-3xl bg-white p-5 text-center shadow-card ring-1 ring-black/5 sm:p-10">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-coral/10 text-coral-dark">
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.2 4.2L19 7" />
                </svg>
              </span>
              <h1 className="mt-4 font-serif text-[25px] font-bold leading-[1.25] tracking-[-0.03em] text-ink sm:text-[30px]">
                무료 캐릭터 체험 신청이 접수되었어요!
              </h1>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">
                {result.childName}의 캐릭터를 사진 {result.photoCount}장으로 {result.artStyleLabel}{" "}
                화풍으로 그려, 워터마크가 포함된 캐릭터 포스터 1장을 준비해 드려요.
                <br className="hidden sm:block" />
                <strong className="font-semibold text-ink-soft">
                  {result.genreLabel} · {result.presetLabel}
                </strong>{" "}
                스토리로 제작돼요.
              </p>

              {/* 전달 방식 · 소요 시간 */}
              <div
                data-testid="preview-turnaround"
                className="mt-4 rounded-2xl border border-coral/25 bg-coral/[0.05] px-4 py-4 text-left text-[14px] leading-relaxed text-ink-soft"
              >
                <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                  전달 방식 · 소요 시간
                </p>
                <ul className="mt-1.5 space-y-1">
                  <li>· 워터마크 포함 캐릭터 포스터 1장 + 받침에 맞춘 스토리 미리보기</li>
                  <li>· 카카오톡/문자로 보내 드려요</li>
                  <li>
                    · <strong className="font-bold text-ink">보통 20~30분 이내</strong> 안내
                    (평일 10~18시 · 야간·주말 접수 건은 다음 날 오전 순차 발송)
                  </li>
                </ul>
              </div>

              <div className="mt-4 rounded-2xl border border-dashed border-coral/40 bg-coral/[0.04] px-4 py-4">
                <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                  신청번호
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-ink sm:text-3xl">
                  {result.orderNo}
                </p>
                <p className="mt-1.5 text-[13px] text-ink-muted">
                  신청번호를 캡처해 두시면 문의할 때 빠르게 확인돼요.
                </p>
              </div>

              <dl className="mt-4 divide-y divide-ink/[0.06] rounded-2xl bg-stone/60 px-4 text-left text-[14px]">
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">체험 내용</dt>
                  <dd className="font-semibold text-ink">{FREE_PREVIEW_PACKAGE.name}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">장르 · 프리셋</dt>
                  <dd className="text-right font-semibold text-ink">
                    {result.genreLabel} · {result.presetLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">올린 사진</dt>
                  <dd className="font-semibold text-ink">{result.photoCount}장</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">화풍</dt>
                  <dd className="font-semibold text-ink">{result.artStyleLabel}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-ink-muted">꿈 / 좋아하는 소재</dt>
                  <dd className="text-right font-semibold text-ink">{result.dream}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-ink-muted">체험 비용</dt>
                  <dd className="text-[18px] font-extrabold tracking-tight text-coral-dark">
                    {formatWon(result.amount)}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 rounded-2xl bg-ink px-5 py-5 text-left text-ivory sm:px-6">
                <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-amber-soft">
                  Next Step
                </p>
                <h2 className="mt-1 font-serif text-[21px] font-bold tracking-[-0.02em] sm:text-[24px]">
                  포스터가 마음에 드시면, 이어서 영화로 만나 보세요
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/75">
                  모든 유료 상품은 {QUALITY_STANDARD_SUMMARY} 품질 기준을 똑같이 지켜요.
                  캐릭터 포스터 OK 후에만 영상을 제작해요.
                </p>
                <div className="mt-3.5 flex flex-col gap-2">
                  <Link
                    href="/order?package=mini_movie"
                    className="inline-flex w-full items-center justify-between gap-3 rounded-2xl bg-ivory px-4 py-3.5 text-[14.5px] font-bold text-ink transition hover:bg-white"
                  >
                    <span>
                      {mini} 미니 동화 주문하기
                      <span className="mt-0.5 block text-[13px] font-medium text-ink-muted">
                        올모션 1분 30초 완결편 · 캐릭터 시트 포함
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-coral-dark">→</span>
                  </Link>
                  <Link
                    href="/order?package=full_movie"
                    className="inline-flex w-full items-center justify-between gap-3 rounded-2xl bg-coral-dark px-4 py-3.5 text-[14.5px] font-bold text-white transition hover:bg-[#A63829]"
                  >
                    <span>
                      {full} 풀 장편 영화 주문하기
                      <span className="mt-0.5 block text-[13px] font-medium text-white/85">
                        올모션 3분 30초 극장판 · 대사 무제한 수정 · 얼굴 10회 수정 보장
                      </span>
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/order?package=gift_set"
                    className="inline-flex w-full items-center justify-between gap-3 rounded-2xl border border-white/20 px-4 py-3 text-[14px] font-semibold text-ivory transition hover:bg-white/10"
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

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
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

  // ======================= 신청 화면 (3단계 컴팩트) =======================
  return (
    <div className="min-h-screen bg-ivory">
      <PreviewTopBar />

      <main>
        {/* compact hero */}
        <section className="hero-mesh relative overflow-hidden border-b border-ink/[0.06]">
          <div className="container-page relative py-5 sm:py-10">
            <div className="mx-auto max-w-3xl text-center">
              <span className="eyebrow justify-center">무료 캐릭터 체험 · 0원</span>
              <h1 className="mt-2 font-serif text-[25px] font-bold leading-[1.22] tracking-[-0.03em] text-ink sm:text-[38px]">
                우리 아이 캐릭터 포스터를
                <br />
                <span className="text-coral-dark">0원</span>으로 먼저 만나 보세요
              </h1>
              <p className="mx-auto mt-2.5 max-w-2xl text-[14.5px] font-semibold leading-snug text-ink-soft sm:text-[16.5px]">
                사진 최대 2장과 이름만 남기면 스토리 미리보기와 워터마크 포함 캐릭터 포스터 1장을
                0원으로 보내 드려요.
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[13px] font-bold sm:text-[14px]">
                <span className="inline-flex items-center gap-1 rounded-full bg-story-soft px-3 py-1.5 text-story-deep">
                  📷 사진 최대 2장
                </span>
                <span aria-hidden="true" className="text-coral-dark">→</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-hero-soft px-3 py-1.5 text-hero-deep">
                  📖 스토리 미리보기
                </span>
                <span aria-hidden="true" className="text-coral-dark">→</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-edu-soft px-3 py-1.5 text-edu-deep">
                  🎁 0원 캐릭터 포스터
                </span>
              </div>
              <div
                data-testid="preview-turnaround-top"
                className="mx-auto mt-3 flex max-w-2xl items-start justify-center gap-2 rounded-2xl border border-coral/20 bg-white/70 px-4 py-2.5 text-left text-[13px] font-medium leading-relaxed text-ink-soft"
              >
                <span aria-hidden="true" className="mt-0.5">⏱️</span>
                <span>
                  <strong className="font-bold text-ink">보통 20~30분 이내</strong> 카카오톡/문자로
                  안내해요. (평일 10~18시 운영 · 야간·주말 접수 건은 다음 날 오전 순차 발송)
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="py-5 sm:py-10">
          <div className="container-page">
            <div className="mx-auto max-w-3xl">
              {fromSsukssuki && (
                <div
                  role="status"
                  className="mb-3 flex items-center justify-center gap-2 rounded-full border border-coral/20 bg-coral/[0.06] px-4 py-2 text-center text-[13px] font-semibold text-coral-dark"
                >
                  <span aria-hidden="true">✨</span>
                  <span>쑥쑥이에서 바로 넘어왔어요 · 아이 이름이 자동 입력됐습니다</span>
                </div>
              )}
              {giftHint && (
                <div
                  role="status"
                  className="mb-3 rounded-2xl border border-coral/25 bg-coral/[0.05] px-4 py-3 text-center text-[13.5px] leading-relaxed text-ink-soft"
                >
                  <strong className="font-bold text-ink">🎁 선물 제작권</strong>으로 주문하면
                  사진 없이 먼저 접수하고 선물 쿠폰을 받을 수 있어요. 먼저 0원 체험으로 스토리
                  미리보기를 확인해 보세요.
                </div>
              )}

              {/* 3단계 안내 */}
              <ol
                className="mb-3 grid grid-cols-3 gap-2 text-[12.5px] font-bold sm:text-[13.5px]"
                aria-label="무료 체험 3단계"
              >
                {["① 사진·이름", "② 장르·화풍", "③ 연락처·동의"].map((label) => (
                  <li
                    key={label}
                    className="rounded-full bg-white px-2 py-2 text-center text-ink-soft ring-1 ring-ink/10"
                  >
                    {label}
                  </li>
                ))}
              </ol>

              <div className="rounded-3xl bg-white p-4 shadow-card ring-1 ring-black/5 sm:p-7">
                <div className="space-y-5">
                  {/* ============ STEP 1 ============ */}
                  <div>
                    <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                      Step 1 · 사진과 이름
                    </p>
                    <h2 className="mt-1 font-serif text-[22px] font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
                      주인공이 될 아이 사진을 올려 주세요
                    </h2>

                    <div className="mt-3 grid gap-5 sm:grid-cols-[minmax(0,1fr)_220px]">
                      <div>
                        {/* 사진 가이드 */}
                        <div
                          role="note"
                          aria-label="닮게 나오는 사진 팁"
                          data-testid="preview-photo-guide"
                          className="flex items-start gap-2.5 rounded-2xl border border-coral/20 border-l-4 border-l-coral bg-coral/[0.05] px-3.5 py-2.5"
                        >
                          <span className="min-w-0 text-[13.5px] font-medium leading-relaxed text-ink-soft">
                            <strong className="font-extrabold text-ink">닮게 나오는 사진 팁</strong>{" "}
                            · 모자·선글라스·간식이나 손으로 얼굴을 가리지 않은{" "}
                            <strong className="font-extrabold text-ink">정면·웃는 사진</strong>{" "}
                            2장을 올려 주세요.
                          </span>
                        </div>

                        <label htmlFor="previewPhotoInput" className="sr-only">
                          아이 얼굴 사진 (최대 2장)
                        </label>

                        {photoPreviews.length > 0 && (
                          <div
                            className="mt-3 grid grid-cols-2 gap-2"
                            aria-label="업로드한 아이 사진 목록"
                          >
                            {photoPreviews.map((preview, index) => (
                              <div
                                key={`${preview}-${index}`}
                                className="relative overflow-hidden rounded-2xl border border-ink/10 bg-stone/50 p-2"
                              >
                                <div className="relative h-20 w-full overflow-hidden rounded-xl ring-1 ring-black/10">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={preview}
                                    alt={`업로드한 아이 사진 ${index + 1} 미리보기`}
                                    className="h-full w-full object-cover"
                                  />
                                  {index === 0 && (
                                    <span className="absolute left-1 top-1 rounded-full bg-ink/85 px-1.5 py-0.5 text-[11px] font-bold text-ivory">
                                      대표
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 truncate text-[12.5px] text-ink-muted">
                                  {photoFiles[index]
                                    ? formatBytes(photoFiles[index].size)
                                    : ""}
                                  {index === 0 ? " · 대표 사진" : " · 추가 사진"}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => removePhotoAt(index)}
                                  className="mt-1 inline-flex min-h-[36px] items-center rounded-full border border-coral/30 bg-white px-3 text-[13px] font-semibold text-coral-dark hover:bg-coral/5"
                                >
                                  사진 빼기
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {photoPreviews.length < MAX_CHILD_PHOTOS && (
                          <label
                            htmlFor="previewPhotoInput"
                            data-testid="preview-photo-dropzone"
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
                            className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 text-center transition ${
                              photoPreviews.length > 0 ? "py-4" : "py-7"
                            } ${
                              dragActive
                                ? "border-coral bg-coral/[0.06]"
                                : "border-ink/15 bg-stone/40 hover:border-coral/60 hover:bg-coral/[0.03]"
                            }`}
                          >
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-coral-dark shadow-soft">
                              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M12 16V5" />
                                <path d="M7.5 9.5L12 5l4.5 4.5" />
                                <path d="M5 19h14" />
                              </svg>
                            </span>
                            <span className="mt-2 text-[14.5px] font-bold text-ink">
                              {photoPreviews.length === 0
                                ? "사진을 눌러서 올리기 (또는 끌어다 놓기)"
                                : `사진 더 추가하기 (${photoPreviews.length}/${MAX_CHILD_PHOTOS})`}
                            </span>
                            <span className="mt-1 text-[13px] text-ink-muted">
                              JPG · PNG · WEBP · HEIC · 15MB 이하 · 최대 2장 · 원본은 제작 후 자동 삭제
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

                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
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
                          </div>
                        </div>
                        <p className="field-hint">
                          이름을 넣으면 아래 스토리와 포스터 프레임에 바로 반영돼요. 원본 사진은
                          제작 완료 후 자동 삭제 · AI 학습 미사용.
                        </p>
                      </div>

                      {/* 실시간 워터마크 포스터 프리뷰 */}
                      <div className="mx-auto w-full max-w-[190px]">
                        <div
                          data-testid="preview-poster-live"
                          className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-night text-white shadow-card ring-1 ring-black/10"
                        >
                          {photoPreviews[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={photoPreviews[0]}
                              alt="업로드한 사진으로 만든 체험 포스터 실시간 미리보기"
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#2A2F4A] via-[#3A2E4A] to-[#1B1D26] text-4xl">
                              ✨
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/20" />
                          <span className="absolute left-2.5 top-2.5 rounded-full bg-black/60 px-2.5 py-1 text-[12px] font-semibold text-white backdrop-blur">
                            {selectedGenre.emoji} {selectedGenre.label}
                          </span>
                          <span className="pointer-events-none absolute inset-0 flex -rotate-[18deg] items-center justify-center text-center text-[15px] font-extrabold tracking-[0.2em] text-white/35">
                            미리보기
                          </span>
                          <div className="absolute inset-x-0 bottom-0 p-3">
                            <p className="text-[12px] font-semibold text-amber-soft">
                              {selectedStyle.label} · {storyPreview.presetLabel}
                            </p>
                            <p className="mt-0.5 line-clamp-2 font-serif text-[18px] font-bold leading-tight">
                              {displayName}의 {storyPreview.title}
                            </p>
                            {dream.trim() && (
                              <p className="mt-1 line-clamp-1 text-[12.5px] text-white/80">
                                꿈 · {dream.trim()}
                              </p>
                            )}
                          </div>
                        </div>
                        <p className="mt-2 text-center text-[12.5px] leading-relaxed text-ink-muted">
                          {photoPreviews.length > 0
                            ? "실시간 미리보기예요. 실제 포스터는 아이 얼굴을 새로 그려 워터마크와 함께 보내 드려요."
                            : "사진을 올리면 여기에 실시간으로 포스터 프레임이 나타나요."}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* ============ STEP 2 ============ */}
                  <div className="border-t border-ink/[0.08] pt-5">
                    <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                      Step 2 · 장르와 화풍
                    </p>
                    <h2 className="mt-1 font-serif text-[22px] font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
                      어떤 이야기와 화풍으로 보여 드릴까요?
                    </h2>

                    {/* 장르 3개 컴팩트 */}
                    <div
                      className="mt-3 grid grid-cols-3 gap-2"
                      role="group"
                      aria-label="3대 장르 선택"
                    >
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
                            className={`group relative overflow-hidden rounded-2xl border-2 p-1.5 text-left transition duration-200 active:scale-[0.97] ${
                              active
                                ? `${theme.cardActive} ${theme.ring} ring-2 ${theme.shadow}`
                                : `${theme.cardIdle} hover:-translate-y-0.5 hover:shadow-soft`
                            }`}
                          >
                            <span className="relative block overflow-hidden rounded-xl ring-1 ring-black/5">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={theme.image}
                                alt={theme.imageAlt}
                                loading="lazy"
                                className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                              {active && (
                                <span
                                  aria-hidden="true"
                                  className={`absolute right-1 top-1 flex h-6 w-6 animate-pop items-center justify-center rounded-full ${theme.check} text-[12px] font-black text-white ring-2 ring-white shadow-lift`}
                                >
                                  ✓
                                </span>
                              )}
                            </span>
                            <span className="mt-1.5 flex items-center gap-1 px-0.5 text-[13.5px] font-extrabold leading-tight text-ink">
                              <span aria-hidden="true">{genre.emoji}</span>
                              <span className="truncate">{genre.shortLabel}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* 이야기 선택 */}
                    <div className="mt-3">
                      <p className="mb-1.5 text-[13.5px] font-extrabold text-ink">
                        이야기 선택{" "}
                        <span className="font-semibold text-ink-muted">
                          — {selectedGenre.shortLabel}
                        </span>
                      </p>
                      <div
                        className="grid grid-cols-1 gap-1.5 sm:grid-cols-2"
                        role="group"
                        aria-label="장르 프리셋 선택"
                      >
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
                              className={`flex min-h-[44px] items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 text-left transition duration-150 active:scale-[0.98] ${
                                active
                                  ? `${theme.presetActive} ${theme.ring} ring-2 shadow-soft`
                                  : "border-ink/[0.1] bg-white hover:border-coral/40 hover:shadow-soft"
                              }`}
                            >
                              <span className="min-w-0 flex-1 text-[13.5px] font-extrabold leading-snug text-ink">
                                <span aria-hidden="true">{preset.emoji}</span>{" "}
                                <span className="truncate">{preset.label}</span>
                              </span>
                              {active && (
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-coral-dark text-[11px] font-black text-white">
                                  ✓
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {genreId === "story" && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <span className="text-[13px] font-bold text-ink">재생 모드</span>
                        {STORY_MODES.map((mode) => {
                          const active = storyMode === mode.id;
                          return (
                            <button
                              key={mode.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setStoryMode(mode.id)}
                              className={`inline-flex min-h-[44px] items-center rounded-full px-3.5 text-[13px] font-bold transition ${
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

                    {/* 화풍 2×2 컴팩트 그리드 */}
                    <div className="mt-4">
                      <p className="mb-1.5 text-[13.5px] font-extrabold text-ink">화풍 선택</p>
                      <div
                        className="grid grid-cols-2 gap-2"
                        role="group"
                        aria-label="화풍 선택"
                      >
                        {ART_STYLES.map((style) => {
                          const active = artStyle === style.id;
                          return (
                            <button
                              key={style.id}
                              type="button"
                              aria-pressed={active}
                              data-testid={`preview-style-${style.id}`}
                              onClick={() => setArtStyle(style.id)}
                              className={`group relative overflow-hidden rounded-2xl border-2 text-left transition duration-200 active:scale-[0.98] ${
                                active
                                  ? "border-coral-dark bg-coral/[0.06] ring-2 ring-coral/30 shadow-soft"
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
                                    className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                                  />
                                  {active && (
                                    <span
                                      aria-hidden="true"
                                      className="absolute right-1.5 top-1.5 flex h-6 w-6 animate-pop items-center justify-center rounded-full bg-coral-dark text-[12px] font-black text-white ring-2 ring-white shadow-lift"
                                    >
                                      ✓
                                    </span>
                                  )}
                                </span>
                              ) : (
                                <div
                                  aria-hidden="true"
                                  className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-amber-soft/40 via-coral/15 to-white text-2xl"
                                >
                                  {style.id === "3d" ? "✨" : "📖"}
                                </div>
                              )}
                              <span className="block px-2.5 py-2">
                                <span className="flex items-center gap-1.5 text-[14px] font-extrabold text-ink">
                                  {style.label}
                                  {active && (
                                    <span className="rounded-full bg-coral-dark px-2 py-0.5 text-[11.5px] font-extrabold text-white">
                                      선택됨
                                    </span>
                                  )}
                                </span>
                                <span className="mt-0.5 block line-clamp-2 text-[12.5px] leading-snug text-ink-soft">
                                  {style.desc}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <details className="mt-2 rounded-xl border border-ink/10 bg-stone/40">
                        <summary className="flex min-h-[44px] cursor-pointer items-center px-3.5 text-[13.5px] font-semibold text-ink-soft">
                          화풍 예시 크게 보기
                        </summary>
                        <div className="grid grid-cols-2 gap-2 px-3 pb-3">
                          {ART_STYLES.filter((style) => style.sampleImage).map((style) => (
                            <figure key={style.id}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={style.sampleImage}
                                alt={style.sampleAlt ?? `${style.label} 화풍 예시`}
                                loading="lazy"
                                className="aspect-[4/3] w-full rounded-xl object-cover"
                              />
                              <figcaption className="mt-1 text-[12.5px] font-semibold text-ink-soft">
                                {style.label}
                              </figcaption>
                            </figure>
                          ))}
                        </div>
                      </details>
                    </div>

                    {/* 스토리 미리보기 */}
                    <div
                      className="mt-3 rounded-2xl bg-night p-3.5 text-ivory sm:p-4"
                      data-testid="preview-story-box"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-amber-soft">
                          Story Preview · {storyPreview.genreLabel}
                          {storyPreview.modeLabel
                            ? ` · ${storyPreview.modeEmoji} ${storyPreview.modeLabel}`
                            : ""}
                        </p>
                        <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[12px] font-bold text-white/85">
                          {storyPreview.usingSampleName
                            ? "이름을 입력하면 바로 반영"
                            : `${storyPreview.name} 이름 적용`}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-serif text-[18px] font-bold tracking-tight text-white sm:text-[21px]">
                        {storyPreview.presetEmoji} {storyPreview.title}
                      </h3>
                      <div className="mt-2 space-y-1.5 rounded-xl border border-white/10 bg-white/[0.05] p-3 text-[13.5px] leading-relaxed text-white/90">
                        {storyPreview.narration.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                        <p className="font-bold text-amber-soft">{storyPreview.dialogue}</p>
                      </div>
                      <p className="mt-2 text-[12.5px] leading-relaxed text-white/80">
                        아이 이름의 받침에 맞춰{" "}
                        <strong className="font-semibold text-white">
                          이/가 · 은/는 · 아/야
                        </strong>{" "}
                        조사가 자동으로 붙어요.
                      </p>
                    </div>
                  </div>

                  {/* ============ STEP 3 ============ */}
                  <div className="border-t border-ink/[0.08] pt-5">
                    <p className="text-[13px] font-extrabold uppercase tracking-[0.1em] text-coral-dark">
                      Step 3 · 연락처와 동의
                    </p>
                    <h2 className="mt-1 font-serif text-[22px] font-bold tracking-[-0.02em] text-ink sm:text-[26px]">
                      어디로 미리보기를 보내 드릴까요?
                    </h2>
                    <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:items-start">
                      <div>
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
                          className="input-field"
                        />
                        <p className="field-hint">
                          무료 캐릭터 체험은{" "}
                          <strong className="font-semibold text-ink-soft">
                            연락처 1개당 1회
                          </strong>
                          만 신청할 수 있어요. 포스터와 스토리 미리보기는 이 번호로 카카오톡/문자
                          안내해요.
                        </p>
                      </div>

                      <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-2xl bg-stone/60 px-3.5 py-3 text-[13.5px] leading-relaxed text-ink-soft">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(event) => setConsent(event.target.checked)}
                          className="mt-0.5 h-4 w-4 accent-[#BE4130]"
                        />
                        <span>
                          <strong className="font-semibold text-ink">[필수]</strong> 무료 캐릭터
                          체험 제작을 위해 아이 사진, 이름, 연락처를 수집·이용하는 것에 동의해요.
                          원본 사진은 제작 완료 후 자동 삭제되며 AI 학습에 사용하지 않아요.
                        </span>
                      </label>
                    </div>

                    <div className="mt-3 flex items-start gap-2 rounded-2xl bg-coral/[0.05] px-3.5 py-2.5 text-[13px] leading-relaxed text-ink-soft">
                      <span aria-hidden="true" className="mt-0.5">⏱️</span>
                      <span>{TURNAROUND_NOTICE}</span>
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="mt-3 flex items-start gap-2.5 rounded-2xl bg-coral/[0.08] px-4 py-3 text-[14px] font-medium leading-relaxed text-coral-dark"
                      >
                        <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" />
                          <path d="M12 7.5v5.4M12 16.3v.2" />
                        </svg>
                        <span>{error}</span>
                      </div>
                    )}

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[13px] leading-relaxed text-ink-muted">
                        체험 비용{" "}
                        <strong className="font-bold text-coral-dark">0원</strong> · 결제 정보를
                        입력할 필요가 없어요.
                      </p>
                      <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={submitting}
                        data-testid="preview-submit"
                        className="btn-coral relative !min-h-[52px] !px-7 !py-4 !text-[16px]"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -right-2 -top-2.5 rounded-full bg-amber-soft px-2 py-0.5 text-[12px] font-black text-ink ring-2 ring-white"
                        >
                          0원
                        </span>
                        {submitting ? "신청 접수 중..." : "0원 무료 캐릭터 체험 신청하기 →"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-center text-[13px] leading-relaxed text-ink-muted">
                신청 내용은 안전하게 서버에 저장돼요 · 무료 체험은 연락처당 1회만 제공돼요 ·
                원본 사진은 제작 완료 후 자동 삭제
              </p>

              {/* 컴팩트 이어서 주문 */}
              <div className="mt-6 rounded-2xl bg-ink px-4 py-4 text-ivory sm:px-6 sm:py-5">
                <p className="text-[12.5px] font-extrabold uppercase tracking-[0.12em] text-amber-soft">
                  After Preview
                </p>
                <h2 className="mt-1.5 font-serif text-[21px] font-bold tracking-[-0.02em] sm:text-[26px]">
                  체험이 마음에 들면, 이어서 영화로 만나요
                </h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-white/75">
                  모든 유료 상품은 {QUALITY_STANDARD_SUMMARY} 품질 기준을 똑같이 지켜요.
                  러닝타임과 굿즈 구성만 달라요.
                </p>
                <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <Link
                    href="/order?package=mini_movie"
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl bg-white/[0.08] px-3.5 py-3 transition hover:bg-white/[0.14]"
                  >
                    <span>
                      <span className="block text-[12.5px] font-semibold text-amber-soft">
                        미니 동화 영화
                      </span>
                      <span className="mt-0.5 block text-[19px] font-black tracking-[-0.03em]">
                        {formatWon(9900)}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-white/60">→</span>
                  </Link>
                  <Link
                    href="/order?package=full_movie"
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl bg-white/[0.08] px-3.5 py-3 transition hover:bg-white/[0.14]"
                  >
                    <span>
                      <span className="block text-[12.5px] font-semibold text-amber-soft">
                        풀 장편 영화 · 3분 30초 극장판
                      </span>
                      <span className="mt-0.5 block text-[19px] font-black tracking-[-0.03em]">
                        {formatWon(19900)}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-white/60">→</span>
                  </Link>
                  <Link
                    href="/order?package=gift_set"
                    className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl bg-white/[0.08] px-3.5 py-3 transition hover:bg-white/[0.14]"
                  >
                    <span>
                      <span className="block text-[12.5px] font-semibold text-amber-soft">
                        잠자리 무드등 선물 세트
                      </span>
                      <span className="mt-0.5 block text-[19px] font-black tracking-[-0.03em]">
                        {formatWon(39000)}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-white/60">→</span>
                  </Link>
                </div>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-white/70">
                  {GOODS.find((g) => g.id === "hardcover-book")?.name ?? "하드커버 동화책"} 등
                  굿즈는 주문서에서 자유롭게 더할 수 있어요.
                </p>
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
        <Link href="/" className="flex min-h-[44px] items-center gap-2.5">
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
            <span className="font-serif text-[19px] font-bold tracking-[-0.02em] text-ink">
              꿈결공방
            </span>
            <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Free Preview
            </span>
          </span>
        </Link>
        <Link
          href="/order"
          className="inline-flex min-h-[44px] items-center text-[13.5px] font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          바로 주문하러 가기 →
        </Link>
      </div>
    </header>
  );
}
