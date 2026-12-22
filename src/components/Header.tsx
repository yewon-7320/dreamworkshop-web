"use client";

import Link from "next/link";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/preview", label: "무료 캐릭터 체험" },
  { href: "/#genres", label: "3대 장르" },
  { href: "/#sample", label: "샘플 영화" },
  { href: "/#all-in-one", label: "4가지 특별함" },
  { href: "/#goods", label: "동화 굿즈" },
  { href: "/#pricing", label: "패키지" },
  { href: "/#faq", label: "자주 묻는 질문" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/[0.06] bg-ivory/85 backdrop-blur-xl">
      {/* announcement */}
      <div className="bg-ink text-ivory">
        <div className="container-page flex h-7 items-center justify-center gap-1.5 text-[10.5px] font-medium tracking-tight sm:gap-2 sm:text-[11.5px]">
          <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-amber-soft" />
          <span className="truncate">
            <span className="sm:hidden">3대 장르 · 0원 무료 체험 · 9,900원~</span>
            <span className="hidden sm:inline">0원 무료 체험 · 3대 장르(동화·히어로·판타지·교육·훈육) · 미니 동화 9,900원~</span>
          </span>
          <span className="text-white/40">·</span>
          <Link href="/preview" className="shrink-0 underline underline-offset-4 hover:text-amber-soft">
            무료 체험 받기
          </Link>
        </div>
      </div>

      <div className="container-page flex h-14 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink">
            <svg viewBox="0 0 64 64" className="h-5 w-5" aria-hidden="true">
              <path
                d="M41.2 43.6a17.5 17.5 0 0 1-20.4-23 17.5 17.5 0 1 0 24.3 23.3c.7-.4.4-1.5-.4-1.3-1.2.4-2.3.7-3.5 1z"
                fill="#F5C56B"
              />
              <circle cx="44" cy="19" r="2.8" fill="#E05A47" />
              <circle cx="51" cy="28" r="1.6" fill="#FAF8F4" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[17px] font-extrabold tracking-tight text-ink">꿈결공방</span>
            <span className="mt-0.5 hidden text-[8.5px] font-bold uppercase tracking-[0.26em] text-ink-muted sm:block">
              Dream Workshop
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="주요 메뉴">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink-soft transition hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/preview" className="btn-dark hidden !bg-coral !px-4 !py-2 !text-[12.5px] hover:!bg-coral-dark sm:inline-flex">
            0원 무료 체험
          </Link>
          <Link href="/order" className="btn-dark hidden !px-4 !py-2 !text-[12.5px] md:inline-flex">
            주문하기
          </Link>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 bg-white/70 text-ink lg:hidden"
            aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {open ? (
                <>
                  <path d="M6 6l12 12" />
                  <path d="M18 6L6 18" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-ink/[0.06] bg-ivory/95 backdrop-blur-xl lg:hidden">
          <nav className="container-page flex flex-col py-3" aria-label="모바일 메뉴">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-ink/[0.05] py-3 text-[15px] font-medium text-ink-soft last:border-b-0"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/preview"
              onClick={() => setOpen(false)}
              className="btn-coral mt-3 w-full"
            >
              0원 무료 캐릭터 체험 받기
            </Link>
            <Link
              href="/order"
              onClick={() => setOpen(false)}
              className="btn-dark mt-2 w-full"
            >
              동화 영화 주문하기
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
