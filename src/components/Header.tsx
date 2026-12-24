"use client";

import Link from "next/link";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/#stories", label: "이야기" },
  { href: "/#sample", label: "샘플 영상" },
  { href: "/#process", label: "만드는 방법" },
  { href: "/#pricing", label: "가격·구성" },
  { href: "/#goods", label: "굿즈" },
  { href: "/#faq", label: "자주 묻는 질문" },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-ink/[0.07] bg-ivory/90 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-2.5"
          onClick={() => setOpen(false)}
          aria-label="꿈결공방 홈"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink">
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
            <span className="font-serif text-[19px] font-bold tracking-[-0.02em] text-ink">
              꿈결공방
            </span>
            <span className="mt-1 hidden text-[11px] font-medium tracking-[0.04em] text-ink-muted sm:block">
              우리 아이가 주인공인 동화 영화
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="주요 메뉴">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[44px] items-center text-[14px] font-medium text-ink-soft transition hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/order"
            className="hidden min-h-[44px] items-center px-1 text-[14px] font-medium text-ink-soft transition hover:text-ink md:inline-flex"
          >
            주문하기
          </Link>
          <Link
            href="/preview"
            className="hidden min-h-[44px] items-center rounded-full bg-ink px-4 py-2 text-[13.5px] font-semibold text-ivory transition hover:bg-ink-soft sm:inline-flex"
          >
            무료로 미리보기
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-white/70 text-ink lg:hidden"
            aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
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
        <div className="border-t border-ink/[0.07] bg-ivory/95 backdrop-blur-xl lg:hidden">
          <nav className="container-page flex flex-col py-3" aria-label="모바일 메뉴">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[48px] items-center border-b border-ink/[0.06] py-3 text-[15px] font-medium text-ink-soft last:border-b-0"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/preview"
              onClick={() => setOpen(false)}
              className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-ink px-5 py-3.5 text-[15px] font-semibold text-ivory"
            >
              무료로 미리보기
            </Link>
            <Link
              href="/order"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-ink/15 bg-white px-5 py-3.5 text-[15px] font-semibold text-ink"
            >
              주문하기
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
