"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { defaultPresetId, type GenreId } from "@/lib/catalog";
import { buildStoryPreview } from "@/lib/story-preview";
import { CATALOG_TABS, STORY_CATALOG, storiesByGenre } from "@/lib/story-catalog";

type TabId = "all" | GenreId;

const NAME_EXAMPLES = ["서아", "민준"];

export default function StoryCatalog() {
  const [tab, setTab] = useState<TabId>("all");
  const [childName, setChildName] = useState("서아");

  const stories = useMemo(() => storiesByGenre(tab), [tab]);

  // 이름 미리보기: 선택한 장르의 첫 번째 이야기를 기준으로 받침 조사를 확인합니다.
  const previewGenre: GenreId = tab === "all" ? "story" : tab;
  const preview = useMemo(
    () =>
      buildStoryPreview({
        childName,
        genre: previewGenre,
        preset: defaultPresetId(previewGenre),
        storyMode: "day",
      }),
    [childName, previewGenre]
  );

  function countFor(id: TabId) {
    return id === "all"
      ? STORY_CATALOG.length
      : STORY_CATALOG.filter((story) => story.genre === id).length;
  }

  return (
    <div>
      {/* 장르 탭 — 모바일에서 줄바꿈 없이 가로 스크롤 */}
      <div
        role="tablist"
        aria-label="이야기 장르 선택"
        className="no-scrollbar -mx-1 flex flex-nowrap items-center gap-x-5 overflow-x-auto border-b border-ink/10 px-1 sm:gap-x-7"
      >
        {CATALOG_TABS.map((item) => {
          const active = item.id === tab;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`story-tab-${item.id}`}
              onClick={() => setTab(item.id)}
              className={`min-h-[44px] shrink-0 whitespace-nowrap border-b-2 pb-2 pt-1 text-[14.5px] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-coral sm:text-[15px] ${
                active
                  ? "border-ink font-bold text-ink"
                  : "border-transparent font-medium text-ink-muted hover:text-ink"
              }`}
            >
              {item.label}
              <span
                className={`ml-1.5 text-[13px] font-medium ${
                  active ? "text-ink-muted" : "text-ink-muted/70"
                }`}
              >
                {countFor(item.id)}
              </span>
            </button>
          );
        })}
      </div>

      {/* 작품 카드 그리드 — 모바일 2열 컴팩트 카드 */}
      <div
        role="tabpanel"
        data-testid="story-grid"
        className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:mt-8 sm:gap-x-6 sm:gap-y-11 lg:grid-cols-3"
      >
        {stories.map((story) => {
          const previewHref = `/preview?genre=${story.genre}&preset=${story.id}`;
          const orderHref = `/order?genre=${story.genre}&preset=${story.id}`;
          return (
            <article
              key={story.id}
              data-testid={`story-card-${story.id}`}
              className="group flex flex-col"
            >
              <Link
                href={previewHref}
                className="block overflow-hidden rounded-2xl bg-stone ring-1 ring-ink/[0.05]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={story.image}
                  alt={story.alt}
                  width={1344}
                  height={756}
                  loading="lazy"
                  className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              </Link>

              <p className="mt-2 hidden truncate text-[13.5px] font-medium text-ink-muted sm:mt-3 sm:block">
                {story.genreLabel} · 미리보기 무료 · 9,900원부터
              </p>

              <h3 className="mt-2 text-[14.5px] font-bold leading-snug tracking-[-0.02em] text-ink sm:mt-1 sm:text-[18px]">
                <Link
                  href={previewHref}
                  className="-my-2 inline-flex min-h-[44px] items-center py-2 transition hover:text-coral-dark"
                >
                  {story.title}
                </Link>
              </h3>
              <p className="mt-1 hidden text-[13.5px] leading-relaxed text-ink-soft sm:line-clamp-2 sm:block sm:text-[14.5px]">
                {story.summary}
              </p>

              <div className="mt-0 flex flex-wrap items-center gap-x-4 text-[14.5px] sm:mt-3">
                <Link
                  href={previewHref}
                  data-testid={`story-preview-${story.id}`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-coral/30 bg-coral/[0.07] px-3.5 text-[14px] font-bold text-coral-dark transition hover:bg-coral/15 sm:text-[14.5px]"
                >
                  무료로 미리보기
                </Link>
                <Link
                  href={orderHref}
                  data-testid={`story-order-${story.id}`}
                  className="hidden min-h-[44px] items-center text-[14px] font-medium text-ink-soft transition hover:text-ink sm:inline-flex"
                >
                  바로 만들기 →
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* 아이 이름 미리보기 */}
      <div
        id="name-preview"
        className="mt-8 grid scroll-mt-24 gap-3 rounded-2xl border border-ink/[0.09] bg-white px-4 py-4 sm:px-8 sm:py-7 md:grid-cols-[1fr_1.25fr] md:gap-10"
      >
        <div>
          <h3 className="font-serif text-[19px] font-bold tracking-[-0.02em] text-ink">
            우리 아이 이름을 넣어 보세요
          </h3>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink-soft">
            받침에 맞춰 &lsquo;서아가 · 서아는 · 서아야&rsquo;처럼 조사가 자동으로 바뀌어요.
          </p>
          <label htmlFor="preview-name" className="sr-only">
            아이 이름
          </label>
          <input
            id="preview-name"
            type="text"
            value={childName}
            maxLength={12}
            onChange={(event) => setChildName(event.target.value)}
            placeholder="예: 서아"
            className="mt-2.5 w-full rounded-xl border border-ink/15 bg-ivory px-4 py-2.5 text-[16px] text-ink placeholder:text-ink-muted/60 focus:border-ink focus:outline-none"
          />
          <div className="mt-2 flex items-center gap-2 text-[13px] text-ink-muted">
            <span>예시</span>
            {NAME_EXAMPLES.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setChildName(name)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-ink/15 bg-white px-3 py-1 font-medium text-ink-soft transition hover:border-ink/40 hover:text-ink"
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div
          data-testid="name-preview-box"
          className="rounded-xl bg-ivory px-4 py-3.5 sm:px-6"
        >
          <p className="text-[13px] font-medium text-ink-muted">
            {preview.genreLabel} · {preview.presetLabel}
          </p>
          <p className="mt-1 text-[17px] font-bold tracking-[-0.02em] text-ink">
            {preview.title}
          </p>
          <div className="mt-2 space-y-1 text-[14px] leading-relaxed text-ink-soft sm:mt-3 sm:space-y-1.5 sm:text-[14.5px]">
            {preview.narration.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p className="pt-1 text-[14.5px] font-semibold text-coral-dark">
              {preview.dialogue}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
