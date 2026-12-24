"use client";

import { useState } from "react";

interface BeforeAfterProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export default function BeforeAfter({
  beforeSrc,
  afterSrc,
  beforeLabel = "원본 사진",
  afterLabel = "동화 주인공",
}: BeforeAfterProps) {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-stone shadow-card ring-1 ring-black/5">
      <div className="relative aspect-[4/3] w-full select-none">
        {/* before (base layer) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={beforeSrc}
          alt="아이의 평범한 원본 사진 (샘플 예시 이미지)"
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />

        {/* after (clipped from the left by position%) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={afterSrc}
            alt="같은 사진을 수채화 동화 주인공으로 바꾼 모습 (샘플 예시 이미지)"
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />
        </div>

        {/* divider + handle */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white/90 shadow-[0_0_12px_rgba(0,0,0,0.35)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink shadow-lift">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 7l-5 5 5 5" />
              <path d="M15 7l5 5-5 5" />
            </svg>
          </div>
        </div>

        {/* labels */}
        <span className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur">
          {beforeLabel}
        </span>
        <span className="absolute right-4 top-4 rounded-full bg-coral-dark px-3 py-1.5 text-[12px] font-semibold text-white shadow-soft">
          {afterLabel}
        </span>

        {/* invisible range for drag / keyboard */}
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label="원본 사진과 동화 주인공 비교 슬라이더"
          className="ba-range absolute inset-0 z-20 h-full w-full"
        />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-ink/[0.06] bg-white px-5 py-3 text-[13px] text-ink-muted">
        <span>슬라이더를 좌우로 움직여 전후를 비교해 보세요.</span>
        <span className="font-semibold text-ink">{Math.round(position)}%</span>
      </div>
    </div>
  );
}
