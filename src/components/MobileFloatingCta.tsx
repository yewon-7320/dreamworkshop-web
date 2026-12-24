"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function MobileFloatingCta() {
  const [pastHero, setPastHero] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 480);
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
      <div className="mx-auto flex max-w-md items-center gap-2 rounded-full border border-ink/10 bg-ivory/95 p-1.5 shadow-card backdrop-blur">
        <Link
          href="/preview"
          tabIndex={visible ? 0 : -1}
          className="flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-ink px-4 py-3 text-[14px] font-semibold text-ivory transition active:scale-[0.97]"
        >
          무료로 미리보기
        </Link>
        <Link
          href="/order"
          tabIndex={visible ? 0 : -1}
          className="flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-ink/20 bg-white px-4 py-3 text-[14px] font-semibold text-ink transition active:scale-[0.97]"
        >
          주문하기
        </Link>
      </div>
    </div>
  );
}
