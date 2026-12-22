"use client";

import Link from "next/link";
import { useEffect, useState, type ChangeEvent, type DragEvent } from "react";
import {
  ART_STYLES,
  COMPANION_TYPES,
  FREE_PREVIEW_PACKAGE,
  FREE_PREVIEW_PACKAGE_ID,
  GOODS,
  QUALITY_STANDARD_SUMMARY,
  VOICE_OPTIONS,
  formatWon,
} from "@/lib/catalog";
import { compressPhoto, formatBytes } from "@/lib/client-image";

interface PreviewResult {
  orderNo: string;
  childName: string;
  artStyleLabel: string;
  dream: string;
  amount: number;
}

function isValidKoreanMobile(phone: string): boolean {
  return /^01[016789]\d{7,8}$/.test(phone.replace(/[^0-9]/g, ""));
}

interface PreviewFormProps {
  initialName?: string;
  fromSsukssuki?: boolean;
}

export default function PreviewForm({ initialName = "", fromSsukssuki = false }: PreviewFormProps) {
  const [childName, setChildName] = useState(initialName);
  const [artStyle, setArtStyle] = useState(ART_STYLES[0].id);
  const [dream, setDream] = useState("");
  const [phone, setPhone] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<PreviewResult | null>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const selectedStyle = ART_STYLES.find((s) => s.id === artStyle) ?? ART_STYLES[0];

  function handlePhotoFile(file: File | null | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("이미지 파일(JPG, PNG, WEBP, HEIC)만 올릴 수 있어요.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("사진 용량이 너무 커요. 15MB 이하 사진을 올려 주세요.");
      return;
    }
    setError("");
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function removePhoto() {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(null);
    setPhotoPreview("");
  }

  function validate(): string {
    if (!photoFile) return "아이 얼굴 사진을 1장 올려 주세요.";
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
    if (!photoFile) return;

    setSubmitting(true);
    setError("");
    try {
      const compressed = await compressPhoto(photoFile);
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
      formData.append("photo", compressed, compressed.name || "child-photo.jpg");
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
    setArtStyle(ART_STYLES[0].id);
    setDream("");
    setPhone("");
    setConsent(false);
    setError("");
    removePhoto();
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
              <h1 className="mt-5 font-serif text-3xl font-bold tracking-tight text-ink">
                무료 캐릭터 체험 신청이 접수되었어요!
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">
                {result.childName}의 캐릭터를 {result.artStyleLabel} 화풍으로 그려,
                워터마크가 포함된 캐릭터 포스터 1장을 준비해 드려요.
                <br className="hidden sm:block" />
                담당자가 남겨 주신 연락처로 안내드릴게요.
              </p>

              <div className="mt-6 rounded-2xl border border-dashed border-coral/40 bg-coral/[0.04] px-4 py-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-coral-dark">
                  신청번호
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-ink sm:text-3xl">
                  {result.orderNo}
                </p>
                <p className="mt-2 text-[12px] text-ink-muted">
                  신청번호를 캡처해 두시면 문의할 때 빠르게 확인돼요.
                </p>
              </div>

              <dl className="mt-6 divide-y divide-ink/[0.06] rounded-2xl bg-stone/60 px-4 text-left text-[13.5px]">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-muted">체험 내용</dt>
                  <dd className="font-semibold text-ink">{FREE_PREVIEW_PACKAGE.name}</dd>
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
                  <dd className="font-serif text-lg font-bold text-coral-dark">{formatWon(result.amount)}</dd>
                </div>
              </dl>

              <div className="mt-7 rounded-2xl bg-ink px-5 py-6 text-left text-ivory sm:px-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-soft">
                  Next Step
                </p>
                <h2 className="mt-1.5 font-serif text-xl font-bold">
                  캐릭터가 마음에 드셨나요? 이어서 영화로 만나 보세요
                </h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/70">
                  모든 유료 상품은 {QUALITY_STANDARD_SUMMARY} 품질 기준을 똑같이 지켜요.
                </p>
                <div className="mt-4 flex flex-col gap-2.5">
                  <Link
                    href="/order?package=mini_movie"
                    className="inline-flex w-full items-center justify-between gap-3 rounded-2xl bg-ivory px-5 py-4 text-[14px] font-bold text-ink transition hover:bg-white"
                  >
                    <span>
                      {mini} 미니 동화 주문하기
                      <span className="mt-0.5 block text-[11.5px] font-medium text-ink-muted">
                        올모션 1분 30초 완결편 · 캐릭터 시트 포함
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-coral-dark">→</span>
                  </Link>
                  <Link
                    href="/order?package=full_movie"
                    className="inline-flex w-full items-center justify-between gap-3 rounded-2xl bg-coral px-5 py-4 text-[14px] font-bold text-white transition hover:bg-coral-dark"
                  >
                    <span>
                      {full} 풀 장편 영화 주문하기
                      <span className="mt-0.5 block text-[11.5px] font-medium text-white/80">
                        올모션 3분 30초 극장판 · 대사 무제한 수정 · 얼굴 10회 수정 보장
                      </span>
                    </span>
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href="/order?package=gift_set"
                    className="inline-flex w-full items-center justify-between gap-3 rounded-2xl border border-white/20 px-5 py-3 text-[12.5px] font-semibold text-ivory transition hover:bg-white/10"
                  >
                    <span>
                      {gift} 잠자리 무드등 선물 세트 보기
                      <span className="mt-0.5 block text-[11px] font-medium text-white/60">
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
        <section className="relative overflow-hidden border-b border-ink/[0.06] bg-white/50">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 top-0 h-[420px] w-[420px] rounded-full bg-amber-soft/25 blur-3xl"
          />
          <div className="container-page relative py-12 sm:py-16">
            <div className="mx-auto max-w-3xl text-center">
              <span className="eyebrow justify-center">Free Character Preview · 0원</span>
              <h1 className="mt-4 font-serif text-[32px] font-bold leading-[1.25] tracking-tight text-ink sm:text-[44px]">
                주문 전에, 우리 아이
                <br />
                <span className="text-coral">캐릭터 포스터</span>를 0원으로 먼저 만나 보세요
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-[14.5px] leading-relaxed text-ink-soft sm:text-[15.5px]">
                아이 사진 1장과 이름, 화풍, 꿈/좋아하는 소재만 남기면{" "}
                <strong className="font-semibold text-ink">워터마크 포함 캐릭터 포스터 1장</strong>을
                미리보기로 보내드려요. 마음에 들면 9,900원 미니 동화부터 이어서 주문하세요.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <span className="badge-soft">0원 · 1인 1회</span>
                <span className="badge-soft">워터마크 포함 포스터 1장</span>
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
                  className="mb-4 flex items-center justify-center gap-2 rounded-full border border-coral/20 bg-coral/[0.06] px-4 py-2 text-center text-[12px] font-semibold text-coral-dark"
                >
                  <span aria-hidden="true">✨</span>
                  <span>쑥쑥이에서 바로 넘어왔어요 · 아이 이름이 자동 입력됐습니다</span>
                </div>
              )}
              <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-black/5 sm:p-8">
                <div className="space-y-8">
                  {/* photo */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-coral-dark">
                      Step 1 · 아이 얼굴 사진
                    </p>
                    <h2 className="mt-1 font-serif text-2xl font-bold text-ink">
                      주인공이 될 아이 사진 1장
                    </h2>

                    <label htmlFor="previewPhotoInput" className="field-label mt-5">
                      아이 얼굴 사진 1장
                    </label>

                    {photoPreview ? (
                      <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-stone/50 p-4 sm:flex-row sm:items-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photoPreview}
                          alt="업로드한 아이 얼굴 사진 미리보기"
                          className="h-40 w-full rounded-xl object-cover ring-1 ring-black/10 sm:h-32 sm:w-32"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">
                            {photoFile?.name || "아이 사진"}
                          </p>
                          <p className="mt-1 text-xs text-ink-muted">
                            {photoFile ? formatBytes(photoFile.size) : ""} · 얼굴이 정면으로 크게 보이는 사진이 가장 좋아요.
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <label
                              htmlFor="previewPhotoInput"
                              className="inline-flex cursor-pointer items-center rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-ink hover:border-ink/40"
                            >
                              다른 사진으로 바꾸기
                            </label>
                            <button
                              type="button"
                              onClick={removePhoto}
                              className="inline-flex items-center rounded-full border border-coral/30 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-coral-dark hover:bg-coral/5"
                            >
                              사진 지우기
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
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
                          handlePhotoFile(event.dataTransfer.files?.[0]);
                        }}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-10 text-center transition ${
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
                          사진을 여기로 끌어다 놓거나 눌러서 올리기
                        </span>
                        <span className="mt-1 text-[12px] text-ink-muted">
                          JPG · PNG · WEBP · HEIC · 15MB 이하
                        </span>
                      </label>
                    )}

                    <input
                      id="previewPhotoInput"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(event: ChangeEvent<HTMLInputElement>) => {
                        handlePhotoFile(event.target.files?.[0]);
                        event.target.value = "";
                      }}
                    />

                    <ul className="mt-3 grid gap-1.5 text-[12px] leading-relaxed text-ink-muted sm:grid-cols-2">
                      <li>· 얼굴이 정면을 향하고 크게 나온 사진이 좋아요.</li>
                      <li>· 아이 혼자 나온 사진을 권해요.</li>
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

                  {/* art style */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-coral-dark">
                      Step 2 · 화풍 선택
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-bold text-ink">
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
                            className={`overflow-hidden rounded-2xl border text-left transition ${
                              active
                                ? "border-coral bg-coral/[0.06] ring-2 ring-coral/30"
                                : "border-ink/[0.12] bg-white hover:border-ink/35"
                            }`}
                          >
                            {style.sampleImage ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={style.sampleImage}
                                alt={style.sampleAlt ?? `${style.label} 화풍 예시`}
                                loading="lazy"
                                className="aspect-[16/10] w-full object-cover"
                              />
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
                                <span className="text-[14px] font-bold text-ink">{style.label}</span>
                                {active && (
                                  <span className="rounded-full bg-coral px-2 py-0.5 text-[10.5px] font-bold text-white">
                                    선택됨
                                  </span>
                                )}
                              </span>
                              <span className="mt-1 block text-[12px] leading-relaxed text-ink-muted">{style.desc}</span>
                              {style.sampleAlt && (
                                <span className="mt-1.5 block text-[11px] font-semibold text-coral-dark">{style.sampleAlt}</span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* phone + consent */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-coral-dark">
                      Step 3 · 연락처
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-bold text-ink">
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

                    <label className="mt-5 flex cursor-pointer items-start gap-2.5 rounded-2xl bg-stone/60 px-4 py-3 text-[13px] leading-relaxed text-ink-soft">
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
                      className="flex items-start gap-2.5 rounded-2xl bg-coral/[0.08] px-4 py-3 text-[13px] font-medium leading-relaxed text-coral-dark"
                    >
                      <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7.5v5.4M12 16.3v.2" />
                      </svg>
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[12px] leading-relaxed text-ink-muted">
                      체험 비용 <strong className="font-bold text-coral-dark">0원</strong> · 결제 정보를 입력할 필요가 없어요.
                    </p>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="btn-coral !px-7 !py-4 !text-[15px]"
                    >
                      {submitting ? "신청 접수 중..." : "0원 무료 캐릭터 체험 신청하기"}
                    </button>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-[12px] leading-relaxed text-ink-muted">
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
              <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                화풍 예시를 먼저 비교해 보세요
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
                포근한 파스텔 · 입체 애니메이션풍 · 실사 판타지 · 클래식 동화, 네 가지 화풍의 익명화된 실제 샘플이에요.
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
                    <p className="text-[14px] font-bold text-ink">{style.sampleAlt ?? `${style.label} 화풍 예시`}</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-ink-muted">{style.desc}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-5 text-center text-[12px] text-ink-muted">
              * 화풍 예시 이미지는 익명화된 샘플이에요. 실제 주문은 우리 아이 사진으로 새로 제작돼요.
            </p>
          </div>
        </section>

        {/* 이어서 주문 */}
        <section className="py-14 sm:py-20">
          <div className="container-page">
            <div className="mx-auto max-w-4xl rounded-[2.2rem] bg-ink px-6 py-10 text-ivory sm:px-10">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-soft">After Preview</p>
              <h2 className="mt-3 font-serif text-2xl font-bold sm:text-3xl">
                체험이 마음에 들면, 이어서 영화로 만나요
              </h2>
              <p className="mt-3 text-[14px] leading-relaxed text-white/70">
                모든 유료 상품은 {QUALITY_STANDARD_SUMMARY} 품질 기준을 똑같이 지켜요. 러닝타임과 굿즈 구성만 다를 뿐이에요.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <Link href="/order?package=mini_movie" className="rounded-2xl bg-white/[0.08] p-4 transition hover:bg-white/[0.14]">
                  <p className="text-[12px] font-semibold text-amber-soft">미니 동화 영화</p>
                  <p className="mt-1 font-serif text-2xl font-bold">{formatWon(9900)}</p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-white/60">올모션 1분 30초 완결편 · 캐릭터 시트 포함</p>
                </Link>
                <Link href="/order?package=full_movie" className="rounded-2xl bg-white/[0.08] p-4 transition hover:bg-white/[0.14]">
                  <p className="text-[12px] font-semibold text-amber-soft">풀 장편 영화 · 추천·인기</p>
                  <p className="mt-1 font-serif text-2xl font-bold">{formatWon(19900)}</p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-white/60">올모션 3분 30초 극장판 · 대사 무제한 수정 · 얼굴 10회 수정 보장</p>
                </Link>
                <Link href="/order?package=gift_set" className="rounded-2xl bg-white/[0.08] p-4 transition hover:bg-white/[0.14]">
                  <p className="text-[12px] font-semibold text-amber-soft">잠자리 무드등 선물 세트</p>
                  <p className="mt-1 font-serif text-2xl font-bold">{formatWon(39000)}</p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-white/60">풀 장편 영화 + {GOODS.find((g) => g.id === "led-lamp")?.name ?? "아크릴 LED 무드등"} + NFC 키링</p>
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
            <span className="font-serif text-lg font-bold tracking-tight text-ink">꿈결공방</span>
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-ink-muted">
              Free Preview
            </span>
          </span>
        </Link>
        <Link href="/order" className="text-[12.5px] font-semibold text-ink-soft underline underline-offset-4 hover:text-ink">
          바로 주문하러 가기 →
        </Link>
      </div>
    </header>
  );
}
