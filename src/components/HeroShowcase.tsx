"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * 첫 화면 히어로 — 7.6초 무음 자동재생 루프 영상(≈700KB, 960×540)으로
 * "사진 → 살아 움직이는 동화 영상"을 첫 3초 안에 보여 줍니다.
 * prefers-reduced-motion 환경에서는 정지 포스터 이미지를 보여 줍니다.
 */
export default function HeroShowcase() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [motionOk, setMotionOk] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setMotionOk(!mq.matches);
    apply();
    mq.addEventListener?.("change", apply);
    return () => mq.removeEventListener?.("change", apply);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!motionOk || !video) return;
    video.muted = true;
    const promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {
        /* 자동재생이 막힌 환경에서는 포스터가 그대로 보입니다 */
      });
    }
  }, [motionOk]);

  return (
    <div className="relative" data-testid="hero-showcase">
      <div className="relative overflow-hidden rounded-[24px] bg-stone shadow-card ring-1 ring-ink/[0.06] sm:rounded-[28px]">
        {motionOk ? (
          <video
            ref={videoRef}
            data-testid="hero-video"
            poster="/assets/hero-loop-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="별빛 꿈나라 모험 — 실제 아이 사진으로 만든 동화 영상 샘플"
            className="aspect-video w-full object-cover"
          >
            <source src="/assets/hero-loop.webm" type="video/webm" />
            <source src="/assets/hero-loop.mp4" type="video/mp4" />
          </video>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            data-testid="hero-poster"
            src="/assets/hero-loop-poster.jpg"
            alt="별빛 꿈나라 모험 — 별빛 망토를 입은 아이와 단짝 공룡이 반달에 손짓하는 동화 영상 샘플"
            width={960}
            height={540}
            className="aspect-video w-full object-cover"
          />
        )}

        <Link
          href="#sample"
          data-testid="hero-more-video"
          className="absolute bottom-3 right-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-black/65 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur transition hover:bg-black/80"
        >
          실제 14초 영상 보기
          <span aria-hidden="true">▶</span>
        </Link>
      </div>

      {/* 캡션 + 선택한 대표 이야기 링크 */}
      <div className="mt-3.5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-ink-muted">
            샘플 동화 영화 · 감성 동화
          </p>
          <p className="mt-0.5 truncate font-serif text-[18px] font-bold tracking-[-0.02em] text-ink sm:text-[20px]">
            별빛 꿈나라 모험
          </p>
        </div>
        <Link
          href="/preview?genre=story&preset=starlight-dream"
          data-testid="hero-active-preview"
          className="inline-flex min-h-[44px] shrink-0 items-center text-[13.5px] font-semibold text-coral-dark underline decoration-coral/40 decoration-2 underline-offset-4 transition hover:text-coral-dark/80"
        >
          이 이야기로 미리보기 →
        </Link>
      </div>
    </div>
  );
}
