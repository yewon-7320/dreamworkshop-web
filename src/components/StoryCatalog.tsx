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
      {/* 장르 탭 */}
      <div
        role="tablist"
        aria-label="이야기 장르 선택"
        className="flex flex-wrap items-center gap-x-7 gap-y-1 border-b border-ink/10"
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
              className={`-mb-px border-b-2 pb-3 pt-1 text-[15px] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-coral ${
                active
                  ? "border-ink font-bold text-ink"
                  : "border-transparent font-medium text-ink-muted hover:text-ink"
              }`}
            >
              {item.label}
              <span
                className={`ml-1.5 text-[12.5px] font-medium ${
                  active ? "text-ink-muted" : "text-ink-muted/70"
                }`}
              >
                {countFor(item.id)}
              </span>
            </button>
          );
        })}
      </div>

      {/* 작품 카드 그리드 */}
      <div
        role="tabpanel"
        data-testid="story-grid"
        className="mt-8 grid gap-x-6 gap-y-11 sm:grid-cols-2 lg:grid-cols-3"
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

              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="text-[12.5px] font-medium text-ink-muted">
                  {story.genreLabel}
                </p>
                <p className="shrink-0 text-[12.5px] font-medium text-ink-muted">
                  미리보기 무료 · 9,900원부터
                </p>
              </div>

              <h3 className="mt-1 text-[18px] font-bold leading-snug tracking-[-0.02em] text-ink">
                <Link href={previewHref} className="transition hover:text-coral-dark">
                  {story.title}
                </Link>
              </h3>
              <p className="mt-1 text-[14.5px] leading-relaxed text-ink-soft">
                {story.summary}
              </p>

              <div className="mt-3 flex items-center gap-4 text-[13.5px]">
                <Link
                  href={previewHref}
                  data-testid={`story-preview-${story.id}`}
                  className="font-semibold text-coral-dark underline decoration-coral/30 decoration-2 underline-offset-4 transition hover:text-coral"
                >
                  무료로 미리보기
                </Link>
                <Link
                  href={orderHref}
                  data-testid={`story-order-${story.id}`}
                  className="font-medium text-ink-soft transition hover:text-ink"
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
        className="mt-16 grid scroll-mt-24 gap-6 rounded-2xl border border-ink/[0.09] bg-white px-5 py-6 sm:px-8 sm:py-8 md:grid-cols-[1fr_1.25fr] md:gap-10"
      >
        <div>
          <h3 className="text-[19px] font-bold tracking-[-0.02em] text-ink">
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
            className="mt-4 w-full rounded-xl border border-ink/15 bg-ivory px-4 py-3 text-[16px] text-ink placeholder:text-ink-muted/60 focus:border-ink focus:outline-none"
          />
          <div className="mt-2.5 flex items-center gap-2 text-[13px] text-ink-muted">
            <span>예시</span>
            {NAME_EXAMPLES.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setChildName(name)}
                className="rounded-full border border-ink/15 bg-white px-3 py-1 font-medium text-ink-soft transition hover:border-ink/40 hover:text-ink"
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div
          data-testid="name-preview-box"
          className="rounded-xl bg-ivory px-5 py-5 sm:px-6"
        >
          <p className="text-[12.5px] font-medium text-ink-muted">
            {preview.genreLabel} · {preview.presetLabel}
          </p>
          <p className="mt-1 text-[17px] font-bold tracking-[-0.02em] text-ink">
            {preview.title}
          </p>
          <div className="mt-3 space-y-1.5 text-[14.5px] leading-relaxed text-ink-soft">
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
