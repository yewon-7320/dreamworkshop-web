"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function MobileFloatingCta() {
  const [pastHero, setPastHero] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        setFooterVisible(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) {
        setTyping(true);
      }
    };
    const onFocusOut = () => setTyping(false);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  const visible = pastHero && !footerVisible && !typing;

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-50 px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] transition-all duration-300 md:hidden ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-24 opacity-0"
      }`}
    >
      <div className="mx-auto flex max-w-md items-center gap-1.5 rounded-full border border-white/70 bg-white/75 p-1.5 shadow-lift backdrop-blur-xl ring-1 ring-black/5">
        <Link
          href="/preview"
          tabIndex={visible ? 0 : -1}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-3 text-[12.5px] font-bold text-white transition active:scale-[0.98]"
        >
          0원 무료 체험
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
        <Link
          href="/order"
          tabIndex={visible ? 0 : -1}
          className="flex shrink-0 items-center justify-center rounded-full border border-ink/10 bg-white/70 px-4 py-3 text-[12.5px] font-bold text-ink transition active:scale-[0.98]"
        >
          9,900원~
        </Link>
      </div>
    </div>
  );
}
