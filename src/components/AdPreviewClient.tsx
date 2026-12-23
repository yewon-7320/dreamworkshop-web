"use client";

import Link from "next/link";
import { useState } from "react";

type View = "feed" | "story" | "both";

const FEED_HREF =
  "/preview?utm_source=ig&utm_medium=paid_social&utm_campaign=feed";
const STORY_HREF =
  "/preview?utm_source=ig&utm_medium=paid_social&utm_campaign=story";

const TABS: { id: View; label: string; sub: string }[] = [
  { id: "feed", label: "피드 광고", sub: "4:5" },
  { id: "story", label: "스토리·릴스", sub: "9:16" },
  { id: "both", label: "나란히 보기", sub: "ALL" },
];

function BrandOrb({ size = 40 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#E05A47] font-extrabold text-white ring-2 ring-white/25 ring-offset-2 ring-offset-[#0e0f17]"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      꿈
    </span>
  );
}

function Icon({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-[22px] w-[22px] ${className}`}
    >
      <path d={d} />
    </svg>
  );
}

const ICON_HEART =
  "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z";
const ICON_COMMENT =
  "M21 11.5a8.4 8.4 0 0 1-8.5 8.4 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.6A8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5z";
const ICON_SEND = "M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z";
const ICON_BOOKMARK = "M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z";
const ICON_MORE = "M5 12h.01M12 12h.01M19 12h.01";

/* ------------------------------------------------------------------ */
/*  Instagram feed ad frame (4:5) — CTA pill is a real link            */
/* ------------------------------------------------------------------ */
function FeedFrame() {
  return (
    <div
      data-testid="ad-frame-feed"
      className="w-full max-w-[430px] overflow-hidden rounded-[26px] border border-white/10 bg-[#0e0f17] shadow-[0_34px_90px_-34px_rgba(0,0,0,0.95)]"
    >
      {/* IG post header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <BrandOrb size={40} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[14px] font-bold text-white">꿈결공방</p>
          <p className="text-[11.5px] text-white/55">Sponsored · 광고</p>
        </div>
        <span className="text-white/70">
          <Icon d={ICON_MORE} />
        </span>
      </div>

      {/* 4:5 ad creative + clickable CTA pill overlay */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/samples/pongpongi-insta-ad-feed.png"
          alt="꿈결공방 인스타그램 피드 광고 시안 — 사진 한 장이면 우리 아이가 동화 영화 주인공으로. 하단에 '무료로 내 아이 미리보기 →' 버튼"
          className="absolute inset-0 h-full w-full select-none object-cover"
          draggable={false}
        />
        {/* CTA pill: x 236–844 / 1080, y 1209–1307 / 1350 */}
        <Link
          href={FEED_HREF}
          data-testid="ad-cta-feed"
          aria-label="무료로 내 아이 미리보기 — 무료 체험 페이지로 이동"
          className="group absolute left-[21.8%] top-[89.5%] flex h-[7.4%] w-[56.4%] items-center justify-center rounded-full outline-none transition duration-150 hover:bg-white/15 hover:shadow-[0_0_36px_rgba(255,120,90,0.6)] focus-visible:ring-2 focus-visible:ring-amber-200 active:scale-[0.97] active:bg-white/20"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white/55 motion-safe:animate-pulse group-hover:ring-white/90"
          />
          <span className="sr-only">무료로 내 아이 미리보기</span>
        </Link>
      </div>

      {/* IG action row */}
      <div className="px-4 pb-4 pt-3">
        <div className="flex items-center gap-4 text-white/90">
          <Icon d={ICON_HEART} />
          <Icon d={ICON_COMMENT} />
          <Icon d={ICON_SEND} />
          <span className="ml-auto">
            <Icon d={ICON_BOOKMARK} />
          </span>
        </div>
        <p className="mt-2.5 text-[13px] font-bold text-white">
          좋아요 1,204개
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-white/75">
          <span className="font-bold text-white">꿈결공방</span> 사진 한 장이면
          우리 아이가 동화 영화 주인공으로 ✨ 정지화면 없는 100% 모션 · 무료
          캐릭터 미리보기 0원
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Instagram story / reels ad frame (9:16) — link sticker is a link   */
/* ------------------------------------------------------------------ */
function StoryFrame() {
  return (
    <div
      data-testid="ad-frame-story"
      className="relative aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-[30px] border border-white/10 bg-black shadow-[0_34px_90px_-34px_rgba(0,0,0,0.95)]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/samples/pongpongi-insta-ad-story.png"
        alt="꿈결공방 인스타그램 스토리·릴스 광고 시안 — 책은 멈춰 있지만, 우리 아이 동화는 움직여요. 하단에 '지금 만들어보기 ↑ 무료로 미리보기' 링크 스티커"
        className="absolute inset-0 h-full w-full select-none object-cover"
        draggable={false}
      />

      {/* IG story progress bars */}
      <div
        aria-hidden="true"
        className="absolute inset-x-3 top-2.5 flex gap-1.5"
      >
        <span className="h-[2.5px] flex-1 rounded-full bg-white/90" />
        <span className="h-[2.5px] flex-1 rounded-full bg-white/30" />
        <span className="h-[2.5px] flex-1 rounded-full bg-white/30" />
      </div>

      {/* IG story header */}
      <div className="absolute inset-x-3 top-4 flex items-center gap-2.5">
        <BrandOrb size={30} />
        <p className="text-[12.5px] font-bold text-white drop-shadow">
          꿈결공방{" "}
          <span className="ml-0.5 font-normal text-white/70">Sponsored</span>
        </p>
      </div>

      {/* Play disc (center) — also links to the free preview */}
      <Link
        href={STORY_HREF}
        data-testid="ad-play-story"
        aria-label="샘플 재생 — 무료 체험 페이지로 이동"
        className="group absolute left-[40%] top-[49.7%] h-[11.25%] w-[20%] rounded-full outline-none transition duration-150 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-amber-200 active:scale-[0.95]"
      >
        <span className="sr-only">샘플 재생</span>
      </Link>

      {/* Link sticker: x 160–920 / 1080, y ~1508–1665 / 1920 (incl. 링크 tag) */}
      <Link
        href={STORY_HREF}
        data-testid="ad-cta-story"
        aria-label="지금 만들어보기 — 무료로 미리보기, 무료 체험 페이지로 이동"
        className="group absolute left-[14.6%] top-[78.4%] flex h-[8.5%] w-[70.8%] items-center justify-center rounded-[14px] outline-none transition duration-150 hover:bg-white/15 hover:shadow-[0_0_30px_rgba(255,255,255,0.35)] focus-visible:ring-2 focus-visible:ring-amber-300 active:scale-[0.98] active:bg-white/20"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[14px] ring-2 ring-white/55 motion-safe:animate-pulse group-hover:ring-white/90"
        />
        <span className="sr-only">지금 만들어보기 · 무료로 미리보기</span>
      </Link>
    </div>
  );
}

function LinkInfo({ href, label }: { href: string; label: string }) {
  return (
    <p className="mt-4 flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[11.5px] text-white/45">
      <span className="rounded-full border border-white/15 px-2 py-0.5 font-semibold text-white/65">
        {label}
      </span>
      <code className="break-all font-mono text-[11px] text-amber-200/80">
        {href}
      </code>
    </p>
  );
}

export default function AdPreviewClient() {
  const [view, setView] = useState<View>("feed");

  return (
    <main
      data-testid="ad-preview-page"
      className="relative min-h-screen overflow-hidden bg-[#080a12] text-white"
    >
      {/* ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_0%,rgba(255,170,90,0.16),transparent_70%),radial-gradient(45%_40%_at_85%_60%,rgba(224,90,71,0.12),transparent_70%),radial-gradient(45%_40%_at_10%_70%,rgba(79,124,255,0.10),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:26px_26px]"
      />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center px-5 py-10 sm:px-8 sm:py-14">
        <header className="text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-amber-200/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-amber-200">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
            Test Preview · 테스트용
          </p>
          <h1 className="mt-4 text-balance text-[28px] font-extrabold leading-[1.2] tracking-[-0.03em] sm:text-[40px]">
            인스타그램 광고 시안{" "}
            <span className="bg-gradient-to-r from-amber-200 to-[#FF8A6B] bg-clip-text text-transparent">
              클릭 미리보기
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-balance text-[14px] leading-relaxed text-white/65 sm:text-[15px]">
            시안 속 <strong className="text-white/90">CTA 버튼</strong>과{" "}
            <strong className="text-white/90">링크 스티커</strong>가 실제로
            작동합니다. 누르면 무료 체험 페이지(<code className="font-mono text-[13px] text-amber-200/90">/preview</code>)로
            바로 이동해요.
          </p>
        </header>

        {/* View tabs: 피드 / 스토리 / 나란히 */}
        <div
          role="tablist"
          aria-label="광고 시안 보기 방식"
          className="mt-8 grid w-full max-w-[430px] grid-cols-3 items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.06] p-1.5 backdrop-blur sm:flex sm:w-auto sm:max-w-none sm:rounded-full"
        >
          {TABS.map((tab) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`ad-tab-${tab.id}`}
                aria-selected={active}
                aria-controls="ad-preview-panel"
                data-testid={`ad-tab-${tab.id}`}
                onClick={() => setView(tab.id)}
                className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2 py-2.5 text-[12.5px] font-bold transition duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 active:scale-[0.97] sm:rounded-full sm:px-5 sm:text-[14px] ${
                  active
                    ? "bg-gradient-to-r from-[#F59E0B] to-[#E05A47] text-white shadow-[0_10px_26px_-10px_rgba(224,90,71,0.8)]"
                    : "text-white/65 hover:bg-white/10 hover:text-white"
                }`}
              >
                {tab.label}
                <span
                  className={`hidden text-[10.5px] font-semibold tracking-wide sm:inline ${
                    active ? "text-white/80" : "text-white/40"
                  }`}
                >
                  {tab.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* Frames */}
        <section
          id="ad-preview-panel"
          role="tabpanel"
          aria-labelledby={`ad-tab-${view}`}
          className="mt-10 flex w-full flex-col items-center"
        >
          {view === "feed" && (
            <div
              data-testid="ad-panel-feed"
              className="flex w-full flex-col items-center"
            >
              <FeedFrame />
              <LinkInfo href={FEED_HREF} label="피드 CTA 링크" />
            </div>
          )}

          {view === "story" && (
            <div
              data-testid="ad-panel-story"
              className="flex w-full flex-col items-center"
            >
              <StoryFrame />
              <LinkInfo href={STORY_HREF} label="스토리 스티커 링크" />
            </div>
          )}

          {view === "both" && (
            <div
              data-testid="ad-panel-both"
              className="flex w-full flex-col items-center justify-center gap-12 lg:flex-row lg:items-start lg:gap-10"
            >
              <div className="flex w-full flex-col items-center lg:flex-1">
                <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.16em] text-white/50">
                  Feed · 4:5
                </p>
                <FeedFrame />
                <LinkInfo href={FEED_HREF} label="피드 CTA 링크" />
              </div>
              <div className="flex w-full flex-col items-center lg:flex-1">
                <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.16em] text-white/50">
                  Story · Reels · 9:16
                </p>
                <StoryFrame />
                <LinkInfo href={STORY_HREF} label="스토리 스티커 링크" />
              </div>
            </div>
          )}
        </section>

        <footer
          data-testid="ad-note"
          className="mt-14 w-full border-t border-white/10 pt-6 text-center"
        >
          <p className="text-[13px] leading-relaxed text-white/55">
            테스트용 시안 미리보기 · CTA 버튼을 누르면 무료체험 페이지로
            이동합니다
          </p>
          <p className="mt-2 text-[12px] text-white/35">
            이 페이지는 광고 검수용이며 꿈결공방 메인 메뉴에는 노출되지
            않습니다 ·{" "}
            <Link
              href="/"
              className="underline decoration-white/25 underline-offset-2 transition hover:text-white/70"
            >
              꿈결공방 메인으로
            </Link>
          </p>
        </footer>
      </div>
    </main>
  );
}
