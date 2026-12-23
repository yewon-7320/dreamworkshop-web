"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FEATURED_STORIES } from "@/lib/story-catalog";

const AUTO_MS = 5600;

export default function HeroShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      setActive((prev) => (prev + 1) % FEATURED_STORIES.length);
    }, AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [active, paused]);

  const goTo = useCallback((index: number) => {
    setActive((index + FEATURED_STORIES.length) % FEATURED_STORIES.length);
  }, []);

  const onTouchStart = useCallback((event: React.TouchEvent<HTMLDivElement>) => {
    touchX.current = event.touches[0]?.clientX ?? null;
  }, []);

  const onTouchEnd = useCallback((event: React.TouchEvent<HTMLDivElement>) => {
    if (touchX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchX.current;
    const delta = endX - touchX.current;
    touchX.current = null;
    if (Math.abs(delta) < 36) return;
    setActive((prev) =>
      (prev + (delta < 0 ? 1 : -1) + FEATURED_STORIES.length) % FEATURED_STORIES.length
    );
  }, []);

  const story = FEATURED_STORIES[active];
  const previewHref = `/preview?genre=${story.genre}&preset=${story.id}`;

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carousel"
      aria-label="대표 이야기 미리보기"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* 큰 16:9 작품 비주얼 — 배지·문구 없이 그림만 */}
      <div className="overflow-hidden rounded-[28px] bg-stone shadow-card ring-1 ring-ink/[0.06]">
        <div
          className="relative aspect-video w-full sm:aspect-[16/9.4]"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {FEATURED_STORIES.map((item, index) => (
            <img
              key={item.id}
              src={item.image}
              alt={item.alt}
              width={1344}
              height={756}
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"}
              draggable={false}
              aria-hidden={index !== active}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                index === active ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>
      </div>

      {/* 선택한 이야기 캡션 */}
      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12.5px] font-medium text-ink-muted">
            {story.genreLabel}
          </p>
          <p className="mt-0.5 truncate text-[17px] font-bold tracking-[-0.02em] text-ink sm:text-[19px]">
            {story.title}
          </p>
        </div>
        <Link
          href={previewHref}
          data-testid="hero-active-preview"
          className="shrink-0 text-[13.5px] font-semibold text-coral-dark underline decoration-coral/40 decoration-2 underline-offset-4 transition hover:text-coral"
        >
          이 이야기로 미리보기 →
        </Link>
      </div>

      {/* 대표 이야기 4편 썸네일 선택 */}
      <div
        role="tablist"
        aria-label="대표 이야기 선택"
        className="mt-3.5 grid grid-cols-4 gap-2 sm:gap-3"
      >
        {FEATURED_STORIES.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-label={`${item.title} 보기`}
              data-testid={`hero-thumb-${item.id}`}
              onClick={() => goTo(index)}
              className="group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
            >
              <span
                className={`block overflow-hidden rounded-xl ring-2 transition duration-200 ${
                  selected
                    ? "ring-coral"
                    : "ring-transparent group-hover:ring-ink/20"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                  className={`aspect-video w-full object-cover transition duration-300 ${
                    selected ? "opacity-100" : "opacity-60 group-hover:opacity-100"
                  }`}
                />
              </span>
              <span
                className={`mt-1.5 block truncate text-[11.5px] leading-tight sm:text-[12.5px] ${
                  selected ? "font-bold text-ink" : "font-medium text-ink-muted"
                }`}
              >
                {item.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
