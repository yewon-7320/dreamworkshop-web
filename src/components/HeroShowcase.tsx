"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

interface ShowcaseSlide {
  src: string;
  alt: string;
  title: string;
  meta: string;
  badge: string;
}

const SLIDES: ShowcaseSlide[] = [
  {
    src: "/samples/pongpongi-v2-scene6.png",
    alt: "실사 판타지 샘플 장면 — 숲속에서 빛나는 요정들 사이에 선 아이와 하얀 강아지",
    title: "숲속 요정과 별빛 마법봉",
    meta: "실사 판타지 · 3분 30초",
    badge: "SCENE 01",
  },
  {
    src: "/assets/tale-cape.jpg",
    alt: "포근한 파스텔 샘플 장면 — 별빛 망토를 입은 아이와 단짝 공룡이 반달에게 손짓해요",
    title: "달에게 손짓하는 밤",
    meta: "포근한 파스텔 · 1분 30초",
    badge: "SCENE 02",
  },
  {
    src: "/samples/classic-storybook.jpg",
    alt: "클래식 동화 샘플 장면 — 달빛 아래 들꽃밭을 걷는 아이와 작은 공룡 친구",
    title: "달빛 들꽃밭의 산책",
    meta: "클래식 동화 · 3분 30초",
    badge: "SCENE 03",
  },
];

const AUTO_MS = 4600;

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
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [active, paused]);

  const goTo = useCallback((index: number) => {
    setActive((index + SLIDES.length) % SLIDES.length);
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
      (prev + (delta < 0 ? 1 : -1) + SLIDES.length) % SLIDES.length
    );
  }, []);

  const slide = SLIDES[active];

  return (
    <div
      className="relative mt-4 sm:mt-8 lg:mt-0"
      role="region"
      aria-roledescription="carousel"
      aria-label="실제 샘플 장면 미리보기"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* 겹쳐진 샘플 카드 (데스크톱) */}
      <div
        aria-hidden="true"
        className="absolute -right-5 top-5 hidden h-[91%] w-[89%] rotate-[3deg] overflow-hidden rounded-[34px] border border-white bg-white p-1.5 shadow-soft lg:block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/tale-forest.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full rounded-[28px] object-cover opacity-80"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute -left-5 top-4 hidden h-[91%] w-[89%] -rotate-[3deg] overflow-hidden rounded-[34px] border border-white bg-white p-1.5 shadow-soft lg:block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/hero-poster.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full rounded-[28px] object-cover opacity-80"
        />
      </div>

      {/* 메인 시네마 프리뷰 카드 — 파스텔 그라데이션 프레임 */}
      <div className="relative rounded-[32px] bg-gradient-to-br from-amber-soft via-coral/70 to-indigo-300 p-[3px] shadow-lift">
        <div className="rounded-[29px] bg-ink p-1.5 shadow-lift sm:rounded-[35px] sm:p-2">
          <div
            className="relative aspect-[16/15] w-full overflow-hidden rounded-[23px] bg-night sm:aspect-[16/11] sm:rounded-[27px] lg:aspect-[4/3.35]"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
          {SLIDES.map((item, index) => (
            <div
              key={item.src}
              aria-hidden={index !== active}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                index === active ? "opacity-100" : "opacity-0"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.src}
                alt={item.alt}
                width={1344}
                height={756}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                draggable={false}
                className={`h-full w-full object-cover transition-transform duration-[1400ms] ease-out ${
                  index === active ? "scale-100" : "scale-[1.05]"
                }`}
              />
            </div>
          ))}

          {/* 시네마 그라데이션 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/30"
          />

          {/* 상단 글래스 배지 */}
          <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[12px] font-bold tracking-tight text-white shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)] backdrop-blur-md sm:text-[13px]">
              <span className="h-2 w-2 animate-pulse-dot rounded-full bg-emerald-300" />
              정지화면 0 · 올모션
            </span>
            <span className="rounded-full border border-white/20 bg-black/35 px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white/90 backdrop-blur-md">
              Real Cut
            </span>
          </div>

          {/* 하단 캡션 + 스토리 프로그레스 */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5">
            <div className="mb-3 flex gap-1.5" role="tablist" aria-label="샘플 장면 선택">
              {SLIDES.map((item, index) => (
                <button
                  key={item.src}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  aria-label={`${index + 1}번 장면 보기: ${item.title}`}
                  onClick={() => goTo(index)}
                  className="h-4 flex-1 pt-1.5"
                >
                  <span className="block h-1 overflow-hidden rounded-full bg-white/25">
                    {index === active ? (
                      <span
                        key={active}
                        className={`block h-full origin-left rounded-full bg-white ${
                          paused ? "w-full" : "animate-story-fill"
                        }`}
                      />
                    ) : index < active ? (
                      <span className="block h-full w-full rounded-full bg-white/70" />
                    ) : null}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-amber-soft">
                  <span className="hidden sm:inline">{slide.badge} · </span>
                  {slide.meta}
                </p>
                <p className="mt-1 truncate text-[18px] font-extrabold tracking-tight text-white sm:text-[22px]">
                  {slide.title}
                </p>
              </div>
              <a
                href="#sample"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-soft px-3.5 py-2.5 text-[12.5px] font-extrabold text-ink shadow-lift transition duration-150 hover:-translate-y-0.5 hover:bg-white active:scale-[0.96] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <svg viewBox="0 0 24 24" className="ml-0.5 h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
                </svg>
                샘플 재생
              </a>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* 모바일 스와이프 안내 도트 */}
      <div className="mt-2 flex items-center justify-between px-1 sm:hidden">
        <p className="text-[12px] font-semibold text-ink-soft">
          옆으로 넘겨 3가지 샘플 장면을 보세요
        </p>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {SLIDES.map((item, index) => (
            <span
              key={item.src}
              className={`h-2 rounded-full transition-all ${
                index === active ? "w-5 bg-coral" : "w-2 bg-ink/20"
              }`}
            />
          ))}
        </div>
      </div>

      {/* 데스크톱 오버레이 링크 (히어로 내 0원 체험으로 바로가기) */}
      <Link
        href="/preview"
        className="absolute -right-3 -top-4 z-20 hidden animate-wiggle rounded-2xl bg-amber-soft px-3.5 py-2 text-[11.5px] font-black leading-tight text-ink shadow-lift ring-2 ring-white transition hover:-translate-y-0.5 sm:block"
      >
        0원 체험
        <span className="block text-[9.5px] font-bold text-ink/70">캐릭터 먼저 보기</span>
      </Link>
    </div>
  );
}
