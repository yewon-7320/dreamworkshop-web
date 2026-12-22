"use client";

import Link from "next/link";
import { useState } from "react";
import {
  GROUP_ORDER_NOTE,
  GUARANTEE_PILLS,
  PACKAGES,
  QUALITY_STANDARD_SUMMARY,
  formatWon,
} from "@/lib/catalog";

function CheckIcon({ dark = false }: { dark?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-amber-soft" : "text-coral"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

const PACKAGE_STYLE: Record<
  string,
  { card: string; tagline: string; chip: string; extraBadge?: string }
> = {
  mini_movie: {
    card: "border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-white shadow-story",
    tagline: "text-amber-700",
    chip: "bg-amber-100 text-amber-900",
    extraBadge: "가성비 BEST",
  },
  full_movie: {
    card: "border-2 border-coral/70 bg-gradient-to-br from-ink via-[#1E1B19] to-[#3B2420] text-ivory shadow-lift",
    tagline: "text-amber-soft",
    chip: "bg-white/15 text-amber-soft",
  },
  gift_set: {
    card: "border-2 border-rose-300 bg-gradient-to-br from-rose-50 via-[#FFF4F8] to-white shadow-berry",
    tagline: "text-rose-700",
    chip: "bg-rose-100 text-rose-800",
  },
};

export default function Pricing() {
  const [testMode, setTestMode] = useState(false);

  return (
    <div>
      {/* 무료 캐릭터 체험 (0원) 배너 */}
      <div className="relative mb-8 overflow-hidden rounded-[30px] border-2 border-coral/30 bg-gradient-to-r from-[#FFE7D2] via-[#FFF1DC] to-white p-5 shadow-story sm:p-7">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-amber-soft/50 blur-2xl"
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 -rotate-6 flex-col items-center justify-center rounded-2xl bg-coral text-white shadow-pop ring-2 ring-white sm:h-20 sm:w-20"
            >
              <span className="text-[24px] font-black leading-none sm:text-[30px]">0</span>
              <span className="text-[11px] font-extrabold sm:text-[12px]">원 체험</span>
            </span>
            <div>
              <p className="flex flex-wrap items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.16em] text-coral-dark">
                Free Preview
                <span className="rounded-full bg-ink px-2.5 py-1 text-[11.5px] font-extrabold tracking-normal text-amber-soft">
                  0원 · 연락처당 1회
                </span>
              </p>
              <h3 className="mt-2 text-[24px] font-extrabold tracking-tight text-ink sm:text-[28px]">
                무료 캐릭터 체험
              </h3>
              <p className="mt-2 max-w-xl text-[14.5px] font-medium leading-relaxed text-ink-soft">
                아이 사진 1~4장과 이름만 남기면{" "}
                <strong className="font-extrabold text-ink">캐릭터 포스터 1장 + 스토리 미리보기</strong>를
                보내드려요. 마음에 들면 9,900원 미니 동화로 이어서 주문하세요.
              </p>
            </div>
          </div>
          <Link
            href="/preview"
            className="btn-coral shrink-0 justify-center !px-7 !py-4 !text-[15.5px]"
          >
            0원 무료 체험 받기
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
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
        </div>
      </div>

      {/* 지인 테스트 체험 toggle */}
      <div className="mx-auto mb-10 max-w-2xl rounded-3xl border-2 border-coral/25 bg-coral/[0.06] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[15px] font-extrabold text-ink">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-coral text-[12px] font-black text-white">
                ✓
              </span>
              지인 테스트 체험 신청
            </p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">
              지인 테스트 기간에는 <strong className="font-bold text-ink">무통장 입금</strong>으로 진행해요.
              신청 후 담당자가 <strong className="font-bold text-ink">카카오톡으로 체험가·입금 계좌</strong>를
              안내드리고, 실제 영상 제작부터 굿즈 발주·배송까지 끝까지 진행해요.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={testMode}
            aria-label="지인 테스트 체험 신청 켜기"
            onClick={() => setTestMode((prev) => !prev)}
            className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-coral focus-visible:ring-offset-2 ${
              testMode ? "bg-coral" : "bg-ink/15"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                testMode ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
        {testMode && (
          <p className="mt-4 rounded-2xl bg-white/80 px-4 py-3 text-[13.5px] font-medium text-coral-dark">
            아래 패키지 버튼을 누르면 <strong className="font-bold">지인 테스트 체험</strong>으로 주문서가 이어져요.
            주문서 3단계에서 체험 신청 여부와 지인 코드를 확인할 수 있어요.
          </p>
        )}
      </div>

      {/* 수정 보장 · 단체주문 배지 */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
        {GUARANTEE_PILLS.map((pill) => (
          <span
            key={pill.id}
            className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13px] font-extrabold text-ivory shadow-soft"
          >
            <span aria-hidden="true">{pill.id === "face" ? "🎨" : "✏️"}</span>
            {pill.label}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-stone px-4 py-2 text-[13px] font-bold text-ink-soft ring-1 ring-black/5">
          <span aria-hidden="true">🏫</span>
          {GROUP_ORDER_NOTE}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-stone px-4 py-2 text-[13px] font-bold text-ink-soft ring-1 ring-black/5">
          <span aria-hidden="true">🌏</span>
          한국어 · 영어 동화 · 한·영 더블
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-stone px-4 py-2 text-[13px] font-bold text-ink-soft ring-1 ring-black/5">
          <span aria-hidden="true">🎁</span>
          사진 없이 먼저 선물하는 제작권
        </span>
      </div>

      {/* 3 tier cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        {PACKAGES.map((pkg) => {
          const highlighted = Boolean(pkg.recommended);
          const style = PACKAGE_STYLE[pkg.id] ?? PACKAGE_STYLE.mini_movie;
          const orderHref = `/order?package=${pkg.id}${testMode ? "&test=1" : ""}`;

          return (
            <div
              key={pkg.id}
              className={`relative flex flex-col rounded-[30px] p-6 transition duration-200 hover:-translate-y-1 sm:p-7 ${style.card}`}
            >
              {highlighted && (
                <span className="absolute -top-3.5 left-6 inline-flex items-center gap-1 rounded-full bg-coral px-3.5 py-1.5 text-[12px] font-extrabold text-white shadow-pop">
                  🔥 {pkg.badgeLabel ?? "추천 · 인기"}
                </span>
              )}
              {style.extraBadge && !highlighted && (
                <span className="absolute -top-3.5 right-6 rotate-3 rounded-full bg-white px-3 py-1.5 text-[11.5px] font-black text-amber-800 shadow-soft ring-2 ring-amber-300">
                  ⭐ {style.extraBadge}
                </span>
              )}
              {highlighted && (
                <span className="absolute -right-2.5 -top-3 rotate-6 rounded-full bg-amber-soft px-2.5 py-1 text-[11px] font-black text-ink shadow-lift ring-2 ring-white">
                  BEST
                </span>
              )}

              <div className="mb-5">
                <p
                  className={`text-[12px] font-extrabold uppercase tracking-[0.14em] ${style.tagline}`}
                >
                  {pkg.tagline}
                </p>
                <h3 className="mt-2 text-[23px] font-extrabold tracking-tight">
                  {pkg.name}
                </h3>

                <div className="mt-4 flex flex-wrap items-end gap-x-2 gap-y-1">
                  {pkg.originalPrice && (
                    <span
                      className={`text-[15px] line-through ${
                        highlighted ? "text-white/50" : "text-ink-muted"
                      }`}
                    >
                      {formatWon(pkg.originalPrice)}
                    </span>
                  )}
                  <span className="text-[38px] font-black leading-none tracking-[-0.04em] sm:text-[42px]">
                    {formatWon(pkg.price)}
                  </span>
                </div>

                {pkg.discountLabel && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[12.5px]">
                    <span
                      className={`rounded-full px-2.5 py-1 font-extrabold ${style.chip}`}
                    >
                      {pkg.discountLabel}
                    </span>
                    {pkg.savingLabel && (
                      <span className={highlighted ? "text-white/75" : "text-ink-soft"}>
                        {pkg.savingLabel}
                      </span>
                    )}
                  </div>
                )}
              </div>

              <ul className="mb-7 flex-1 space-y-3">
                {pkg.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14.5px] leading-relaxed">
                    <CheckIcon dark={highlighted} />
                    <span className={highlighted ? "text-white/90" : "text-ink-soft"}>
                      {item}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href={orderHref}
                className={
                  highlighted
                    ? "inline-flex w-full items-center justify-center rounded-full bg-ivory px-6 py-4 text-[15px] font-extrabold text-ink shadow-soft transition duration-150 hover:-translate-y-0.5 hover:bg-white active:translate-y-0 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-soft"
                    : pkg.id === "mini_movie"
                    ? "btn-coral w-full !py-4"
                    : "btn-dark w-full !py-4"
                }
              >
                {testMode ? "지인 테스트로 이 패키지 신청" : "이 패키지로 주문하기"}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          );
        })}
      </div>

      <p className="mt-8 text-center text-[13.5px] leading-relaxed text-ink-soft">
        모든 유료 상품은{" "}
        <strong className="font-bold text-ink">{QUALITY_STANDARD_SUMMARY}</strong>{" "}
        품질 기준을 똑같이 지켜요. 러닝타임과 굿즈 구성으로만 나눠요.
        <br className="hidden sm:block" />
        결제는 주문 확인 후 카카오톡으로 안내되는 무통장 입금으로 진행되며, 추가 굿즈는 주문서 3단계에서 자유롭게 더할 수 있어요.
        <br className="hidden sm:block" />
        🏫 {GROUP_ORDER_NOTE} · 단체 주문은 상담 후 일정과 구성을 맞춰 드려요.
      </p>
    </div>
  );
}
