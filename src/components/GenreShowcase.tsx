"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  GENRES,
  STORY_MODES,
  defaultPresetId,
  formatWon,
  getGenre,
  getGenrePresets,
  type GenreId,
} from "@/lib/catalog";
import { JOSA, attachJosa } from "@/lib/korean";
import { buildStoryPreview } from "@/lib/story-preview";

const GENRE_ACCENT: Record<GenreId, { bar: string; soft: string; ring: string }> = {
  story: {
    bar: "bg-gradient-to-r from-amber-300 to-amber-soft",
    soft: "bg-amber-soft/15",
    ring: "ring-amber-300/60",
  },
  hero: {
    bar: "bg-gradient-to-r from-indigo-500 to-sky-400",
    soft: "bg-indigo-500/10",
    ring: "ring-indigo-400/50",
  },
  edu: {
    bar: "bg-gradient-to-r from-emerald-500 to-amber-400",
    soft: "bg-emerald-500/10",
    ring: "ring-emerald-400/50",
  },
};

const NAME_SAMPLES = [
  { name: "서아", hint: "받침 없음 → 서아가 · 서아는 · 서아야" },
  { name: "민준", hint: "받침 있음 → 민준이가 · 민준은 · 민준아" },
] as const;

export default function GenreShowcase() {
  const [genreId, setGenreId] = useState<GenreId>("story");
  const [presetByGenre, setPresetByGenre] = useState<Record<string, string>>({
    story: defaultPresetId("story"),
    hero: defaultPresetId("hero"),
    edu: defaultPresetId("edu"),
  });
  const [storyMode, setStoryMode] = useState("day");
  const [sampleName, setSampleName] = useState<string>(NAME_SAMPLES[0].name);

  const genre = getGenre(genreId) ?? GENRES[0];
  const accent = GENRE_ACCENT[genreId];
  const presets = getGenrePresets(genreId);
  const selectedPresetId = presetByGenre[genreId] ?? defaultPresetId(genreId);

  const preview = useMemo(
    () =>
      buildStoryPreview({
        childName: sampleName,
        genre: genreId,
        preset: selectedPresetId,
        storyMode,
      }),
    [sampleName, genreId, selectedPresetId, storyMode]
  );

  const previewHref = `/preview?genre=${genreId}&preset=${selectedPresetId}`;
  const orderHref = `/order?genre=${genreId}&preset=${selectedPresetId}`;

  return (
    <div>
      {/* 3대 장르 탭 */}
      <div
        role="tablist"
        aria-label="3대 장르 선택"
        className="grid gap-2.5 sm:grid-cols-3"
      >
        {GENRES.map((option) => {
          const active = option.id === genreId;
          const optionAccent = GENRE_ACCENT[option.id];
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`genre-tab-${option.id}`}
              onClick={() => setGenreId(option.id)}
              className={`group relative overflow-hidden rounded-[24px] border p-4 text-left transition sm:p-5 ${
                active
                  ? "border-ink bg-ink text-ivory shadow-lift"
                  : "border-ink/[0.08] bg-white text-ink shadow-soft hover:-translate-y-0.5 hover:border-ink/30"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1 ${optionAccent.bar} ${
                  active ? "opacity-100" : "opacity-60"
                }`}
              />
              <span className="flex items-center justify-between gap-2">
                <span className="text-[26px] leading-none" aria-hidden="true">
                  {option.emoji}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
                    active
                      ? "bg-white/10 text-amber-soft"
                      : "bg-stone text-ink-muted"
                  }`}
                >
                  {option.id === "story"
                    ? "여아·감성"
                    : option.id === "hero"
                    ? "남아·액션"
                    : "훈육·습관"}
                </span>
              </span>
              <span className="mt-3 block text-[18px] font-extrabold tracking-[-0.03em] sm:text-[20px]">
                {option.label}
              </span>
              <span
                className={`mt-1.5 block text-[12.5px] leading-relaxed ${
                  active ? "text-white/70" : "text-ink-muted"
                }`}
              >
                {option.tagline}
              </span>
            </button>
          );
        })}
      </div>

      {/* 선택한 장르 상세 + 스토리 미리보기 */}
      <div
        role="tabpanel"
        className={`mt-4 grid overflow-hidden rounded-[28px] border border-ink/[0.06] bg-white shadow-card lg:grid-cols-[1.02fr_0.98fr]`}
      >
        {/* 왼쪽: 장르 설명 · 프리셋 · CTA */}
        <div className="p-5 sm:p-7">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11.5px] font-bold ${accent.soft} text-ink-soft`}
          >
            <span aria-hidden="true">{genre.emoji}</span>
            {genre.shortLabel}
            <span className="text-ink-muted">· 원클릭 프리셋</span>
          </span>
          <h3 className="mt-3 text-[24px] font-extrabold leading-[1.18] tracking-[-0.035em] text-ink sm:text-[30px]">
            {genre.emoji} {genre.label}
          </h3>
          <p className="mt-2 text-[14px] font-bold leading-relaxed text-ink-soft">
            {genre.tagline}
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-muted">
            {genre.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {genre.highlights.map((item) => (
              <span
                key={item}
                className="rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-soft"
              >
                {item}
              </span>
            ))}
          </div>

          {genreId === "story" && (
            <div className="mt-5">
              <p className="text-[12px] font-extrabold text-ink">재생 모드</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {STORY_MODES.map((mode) => {
                  const active = storyMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStoryMode(mode.id)}
                      className={`rounded-full px-3.5 py-2 text-[12px] font-bold transition ${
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
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-muted">
                {STORY_MODES.find((mode) => mode.id === storyMode)?.description}
              </p>
            </div>
          )}

          <div className="mt-5">
            <p className="text-[12px] font-extrabold text-ink">
              {genreId === "edu"
                ? "육아 공감 훈육 프리셋 · 원클릭으로 고르세요"
                : genreId === "hero"
                ? "인기 프리셋 · 원클릭으로 고르세요"
                : "감성 동화 프리셋 · 원클릭으로 고르세요"}
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {presets.map((preset) => {
                const active = preset.id === selectedPresetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    data-testid={`landing-preset-${preset.id}`}
                    onClick={() =>
                      setPresetByGenre((prev) => ({ ...prev, [genreId]: preset.id }))
                    }
                    className={`rounded-2xl border p-3 text-left transition ${
                      active
                        ? "border-coral bg-coral/[0.07] ring-2 ring-coral/25"
                        : "border-ink/[0.1] bg-white hover:border-ink/35"
                    }`}
                  >
                    <span className="flex items-center gap-2 text-[13px] font-bold text-ink">
                      <span aria-hidden="true">{preset.emoji}</span>
                      {preset.label}
                      {active && (
                        <span className="ml-auto rounded-full bg-coral px-2 py-0.5 text-[10px] font-bold text-white">
                          선택됨
                        </span>
                      )}
                    </span>
                    {preset.subtitle && (
                      <span className="mt-1 block text-[11.5px] leading-snug text-ink-muted">
                        {preset.subtitle}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
            <Link
              href={previewHref}
              data-testid="genre-cta-preview"
              className="btn-coral flex-1 !px-5 !py-3.5 !text-[13.5px]"
            >
              {genre.emoji} 0원으로 스토리 미리보기
            </Link>
            <Link
              href={orderHref}
              data-testid="genre-cta-order"
              className="btn-dark flex-1 !px-5 !py-3.5 !text-[13.5px]"
            >
              이 장르로 주문하기
            </Link>
          </div>
          <p className="mt-2.5 text-[11.5px] leading-relaxed text-ink-muted">
            모든 장르에서 영화 언어를 <strong className="font-semibold text-ink-soft">한국어 · 영어 동화 · 한·영 더블</strong> 중
            고를 수 있어요. · {formatWon(9900)} 미니 / {formatWon(19900)} 풀 장편 / {formatWon(39000)} 선물 세트
          </p>
        </div>

        {/* 오른쪽: 스토리 미리보기 */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-night p-5 text-ivory sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-amber-soft/20 blur-3xl"
          />
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              <span className="eyebrow-dark">Story Preview</span>
              <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10.5px] font-bold text-white/80">
                0원 무료 체험
              </span>
            </div>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-soft">
              {preview.genreEmoji} {preview.genreLabel}
              {preview.modeLabel ? ` · ${preview.modeEmoji} ${preview.modeLabel}` : ""}
            </p>
            <h4 className="mt-1.5 text-[22px] font-extrabold tracking-[-0.03em] text-white sm:text-[26px]">
              {preview.presetEmoji} {preview.title}
            </h4>

            <div
              data-testid="genre-preview-box"
              className="mt-4 space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.05] p-4 text-[13.5px] leading-relaxed text-white/85"
            >
              {preview.narration.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p className="pt-1 text-[13.5px] font-bold text-amber-soft">
                {preview.dialogue}
              </p>
            </div>
          </div>

          <div className="relative mt-5">
            <p className="text-[11.5px] font-bold text-white/70">
              이름 샘플로 한글 받침 조사 확인
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {NAME_SAMPLES.map((sample) => {
                const active = sampleName === sample.name;
                return (
                  <button
                    key={sample.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSampleName(sample.name)}
                    className={`rounded-full px-3 py-1.5 text-[11.5px] font-bold transition ${
                      active
                        ? "bg-amber-soft text-ink"
                        : "border border-white/15 bg-white/[0.06] text-white/75 hover:bg-white/[0.12]"
                    }`}
                  >
                    {sample.name}
                  </button>
                );
              })}
            </div>
            <p
              data-testid="genre-josa-sample"
              className="mt-2 text-[12px] leading-relaxed text-white/65"
            >
              {NAME_SAMPLES.find((s) => s.name === sampleName)?.hint}
            </p>
            <p className="mt-2 text-[11.5px] leading-relaxed text-white/45">
              아이 이름을 넣으면 받침에 맞춰{" "}
              <strong className="font-semibold text-white/75">
                {attachJosa(preview.name, JOSA.iGa)} · {attachJosa(preview.name, JOSA.eunNeun)} · {attachJosa(preview.name, JOSA.aYa)}
              </strong>{" "}
              처럼 이/가 · 은/는 · 아/야 조사가 자동으로 바뀌어요.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
