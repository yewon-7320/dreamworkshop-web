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
      <div className="mx-auto flex max-w-md items-center gap-2 rounded-full border-2 border-white bg-gradient-to-r from-coral via-[#EE6A4E] to-[#F58A3C] p-1.5 shadow-[0_16px_36px_-12px_rgba(224,90,71,0.75)]">
        <Link
          href="/preview"
          tabIndex={visible ? 0 : -1}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white px-4 py-3 text-[13.5px] font-extrabold text-coral-dark shadow-soft transition duration-150 active:scale-[0.97]"
        >
          <span aria-hidden="true">✨</span>
          0원 무료 체험
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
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
          className="flex shrink-0 items-center justify-center rounded-full px-4 py-3 text-[13px] font-extrabold text-white transition duration-150 active:scale-[0.97]"
        >
          9,900원~
        </Link>
      </div>
    </div>
  );
}
