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
import { GENRE_KICKER, GENRE_THEMES, getGenreTheme, getPresetVisual } from "@/lib/genre-theme";
import { JOSA, attachJosa } from "@/lib/korean";
import { buildStoryPreview } from "@/lib/story-preview";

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
  const accent = getGenreTheme(genreId);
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
      {/* 3대 장르 탭 — 장르별 파스텔 카드 + 원클릭 CTA */}
      <div
        role="tablist"
        aria-label="3대 장르 선택"
        className="grid gap-3.5 sm:grid-cols-3"
      >
        {GENRES.map((option) => {
          const active = option.id === genreId;
          const theme = GENRE_THEMES[option.id];
          const optionPreset = presetByGenre[option.id] ?? defaultPresetId(option.id);
          return (
            <div
              key={option.id}
              className={`group relative overflow-hidden rounded-[28px] border-2 shadow-soft transition-all duration-200 hover:-translate-y-1 ${
                active
                  ? `${theme.cardActive} ${theme.ring} ring-4 ${theme.shadow} -translate-y-1`
                  : `${theme.cardIdle}`
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-1.5 ${theme.bar}`}
              />
              <button
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`genre-tab-${option.id}`}
                onClick={() => setGenreId(option.id)}
                className="block w-full p-3.5 pb-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-coral sm:p-4 sm:pb-2"
              >
                <span className="relative block overflow-hidden rounded-2xl ring-1 ring-black/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={theme.image}
                    alt={theme.imageAlt}
                    loading="lazy"
                    className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.05]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"
                  />
                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11.5px] font-extrabold text-ink shadow-soft">
                    {theme.sticker}
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className={`absolute right-2.5 top-2.5 flex h-8 w-8 animate-pop items-center justify-center rounded-full ${theme.check} text-[15px] font-black text-white ring-2 ring-white shadow-lift`}
                    >
                      ✓
                    </span>
                  )}
                </span>

                <span className="mt-3 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[19px] font-extrabold tracking-[-0.03em] text-ink sm:text-[20px]">
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 items-center justify-center rounded-2xl text-[21px] ${theme.iconBubble}`}
                    >
                      {option.emoji}
                    </span>
                    {option.label}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-extrabold ${theme.tag}`}
                  >
                    {GENRE_KICKER[option.id]}
                  </span>
                </span>
                <span className={`mt-2 block text-[16.5px] font-extrabold leading-snug tracking-[-0.02em] sm:text-[18px] ${theme.accentText}`}>
                  {theme.vivid}
                </span>
                <span className="mt-1 block text-[13.5px] font-semibold leading-snug text-ink-soft">
                  {option.tagline}
                </span>
              </button>

              <div className="flex flex-wrap items-center gap-1.5 px-3.5 pb-3.5 sm:px-4">
                <Link
                  href={`/preview?genre=${option.id}&preset=${optionPreset}`}
                  onClick={() => setGenreId(option.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-[12.5px] font-extrabold transition duration-150 active:scale-[0.95] ${
                    active
                      ? "bg-coral text-white shadow-pop hover:bg-coral-dark"
                      : `${theme.chip} border hover:bg-white`
                  }`}
                >
                  {active ? "이 장르로 0원 체험" : "0원 체험"}
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href={`/order?genre=${option.id}&preset=${optionPreset}`}
                  onClick={() => setGenreId(option.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-2 text-[12.5px] font-extrabold transition duration-150 active:scale-[0.95] ${
                    active
                      ? "bg-ink text-ivory hover:bg-ink-soft"
                      : "border border-ink/10 bg-white/80 text-ink-soft hover:border-ink/30 hover:bg-white"
                  }`}
                >
                  바로 만들기
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* 선택한 장르 상세 + 스토리 미리보기 */}
      <div
        role="tabpanel"
        className={`mt-4 grid overflow-hidden rounded-[30px] border-2 border-ink/[0.08] bg-white shadow-card lg:grid-cols-[1.02fr_0.98fr]`}
      >
        {/* 왼쪽: 장르 설명 · 프리셋 · CTA */}
        <div className={`p-5 sm:p-7 ${accent.panel}`}>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-extrabold ${accent.chip}`}
          >
            <span aria-hidden="true">{genre.emoji}</span>
            {genre.shortLabel}
            <span className="opacity-70">· 원클릭 프리셋</span>
          </span>
          <h3 className={`mt-3 flex items-center gap-2.5 text-[26px] font-extrabold leading-[1.18] tracking-[-0.035em] sm:text-[32px] ${accent.accentText}`}>
            <span
              aria-hidden="true"
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[28px] shadow-soft ${accent.iconBubble}`}
            >
              {genre.emoji}
            </span>
            {accent.vivid}
          </h3>
          <p className="mt-2.5 text-[16px] font-extrabold leading-snug text-ink sm:text-[17px]">
            {genre.emoji} {genre.label} · {genre.tagline}
          </p>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft">
            {genre.description}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {genre.highlights.map((item) => (
              <span
                key={item}
                className={`rounded-full border px-3 py-1.5 text-[12.5px] font-bold ${accent.chip}`}
              >
                {item}
              </span>
            ))}
          </div>

          {genreId === "story" && (
            <div className="mt-5">
              <p className="text-[13.5px] font-extrabold text-ink">재생 모드</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {STORY_MODES.map((mode) => {
                  const active = storyMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStoryMode(mode.id)}
                      className={`rounded-full px-4 py-2.5 text-[13.5px] font-extrabold transition duration-150 active:scale-[0.96] ${
                        active
                          ? "bg-ink text-ivory shadow-soft"
                          : "border-2 border-ink/15 bg-white text-ink-soft hover:border-ink/40 hover:text-ink"
                      }`}
                    >
                      {mode.emoji} {mode.label}
                      {active && <span className="ml-1.5">✓</span>}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                {STORY_MODES.find((mode) => mode.id === storyMode)?.description}
              </p>
            </div>
          )}

          <div className="mt-5">
            <p className="text-[13.5px] font-extrabold text-ink">
              {genreId === "edu"
                ? "육아 공감 훈육 프리셋 · 원클릭으로 고르세요"
                : genreId === "hero"
                ? "인기 프리셋 · 원클릭으로 고르세요"
                : "감성 동화 프리셋 · 원클릭으로 고르세요"}
            </p>
            <div className="mt-2.5 grid gap-2.5">
              {presets.map((preset) => {
                const active = preset.id === selectedPresetId;
                const visual = getPresetVisual(preset.id);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    data-testid={`landing-preset-${preset.id}`}
                    onClick={() =>
                      setPresetByGenre((prev) => ({ ...prev, [genreId]: preset.id }))
                    }
                    className={`group flex items-center gap-3 rounded-2xl border-2 p-2.5 text-left transition duration-150 active:scale-[0.97] ${
                      active
                        ? `${accent.presetActive} ${accent.presetRing} ring-4 shadow-soft`
                        : "border-ink/[0.1] bg-white hover:-translate-y-0.5 hover:border-coral/40 hover:shadow-soft"
                    }`}
                  >
                    {visual && (
                      <span className="relative block h-20 w-28 shrink-0 overflow-hidden rounded-xl ring-1 ring-black/5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={visual.image}
                          alt={visual.imageAlt}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-[15px] font-extrabold leading-snug text-ink">
                        <span aria-hidden="true">{preset.emoji}</span>
                        <span>{preset.label}</span>
                      </span>
                      <span className="mt-1 block text-[14px] font-bold leading-snug text-coral-dark">
                        {visual?.copy ?? preset.subtitle}
                      </span>
                      {preset.subtitle && (
                        <span className="mt-0.5 block text-[12.5px] font-medium leading-snug text-ink-muted">
                          {preset.subtitle}
                        </span>
                      )}
                    </span>
                    {active ? (
                      <span className="flex shrink-0 flex-col items-center gap-0.5 self-start rounded-full bg-coral px-2 py-1 text-[11px] font-extrabold text-white shadow-soft">
                        <span aria-hidden="true">✓</span>
                        선택
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="shrink-0 self-center text-[13px] font-extrabold text-ink-muted opacity-50 transition group-hover:text-coral group-hover:opacity-100"
                      >
                        →
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link
              href={previewHref}
              data-testid="genre-cta-preview"
              className="btn-coral flex-1 !px-5 !py-4 !text-[15px]"
            >
              {genre.emoji} 이 장르로 0원 체험
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href={orderHref}
              data-testid="genre-cta-order"
              className="btn-dark flex-1 !px-5 !py-4 !text-[15px]"
            >
              바로 만들기
              <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
            모든 장르에서 영화 언어를{" "}
            <strong className="font-bold text-ink">
              한국어 · 영어 동화 · 한·영 더블
            </strong>{" "}
            중 고를 수 있어요. · {formatWon(9900)} 미니 / {formatWon(19900)} 풀 장편 /{" "}
            {formatWon(39000)} 선물 세트
          </p>
        </div>

        {/* 오른쪽: 스토리 미리보기 */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-night p-5 text-ivory sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-amber-soft/25 blur-3xl"
          />
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              <span className="eyebrow-dark">Story Preview</span>
              <span className="rounded-full bg-amber-soft px-3 py-1 text-[12px] font-extrabold text-ink shadow-soft">
                0원 무료 체험
              </span>
            </div>
            <p className="mt-4 text-[12.5px] font-bold uppercase tracking-[0.16em] text-amber-soft">
              {preview.genreEmoji} {preview.genreLabel}
              {preview.modeLabel ? ` · ${preview.modeEmoji} ${preview.modeLabel}` : ""}
            </p>
            <h4 className="mt-1.5 text-[24px] font-extrabold tracking-[-0.03em] text-white sm:text-[28px]">
              {preview.presetEmoji} {preview.title}
            </h4>

            <div
              data-testid="genre-preview-box"
              className="mt-4 space-y-2.5 rounded-2xl border border-white/15 bg-white/[0.08] p-4 text-[15px] leading-relaxed text-white/90"
            >
              {preview.narration.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p className="pt-1 text-[15px] font-bold text-amber-soft">
                {preview.dialogue}
              </p>
            </div>
          </div>

          <div className="relative mt-6">
            <p className="text-[13px] font-bold text-white/80">
              이름 샘플로 한글 받침 조사 확인
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {NAME_SAMPLES.map((sample) => {
                const active = sampleName === sample.name;
                return (
                  <button
                    key={sample.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSampleName(sample.name)}
                    className={`rounded-full px-4 py-2 text-[13.5px] font-extrabold transition duration-150 active:scale-[0.95] ${
                      active
                        ? "bg-amber-soft text-ink shadow-soft"
                        : "border-2 border-white/20 bg-white/[0.08] text-white/85 hover:bg-white/[0.16]"
                    }`}
                  >
                    {sample.name}
                    {active && <span className="ml-1">✓</span>}
                  </button>
                );
              })}
            </div>
            <p
              data-testid="genre-josa-sample"
              className="mt-2 text-[13.5px] leading-relaxed text-white/80"
            >
              {NAME_SAMPLES.find((s) => s.name === sampleName)?.hint}
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-white/65">
              아이 이름을 넣으면 받침에 맞춰{" "}
              <strong className="font-bold text-white/90">
                {attachJosa(preview.name, JOSA.iGa)} · {attachJosa(preview.name, JOSA.eunNeun)} ·{" "}
                {attachJosa(preview.name, JOSA.aYa)}
              </strong>{" "}
              처럼 이/가 · 은/는 · 아/야 조사가 자동으로 바뀌어요.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
