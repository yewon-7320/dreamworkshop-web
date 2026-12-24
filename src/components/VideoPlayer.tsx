"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

interface VideoPlayerProps {
  src: string;
  poster: string;
  subtitles: SubtitleCue[];
  /** 메타데이터 로드 전에도 "0:00 / 0:14"처럼 보여 줄 예상 길이(초) */
  fallbackDuration?: number;
  className?: string;
}

type CinemaMode = "play" | "lullaby";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function VideoPlayer({
  src,
  poster,
  subtitles,
  fallbackDuration = 0,
  className = "",
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mode, setMode] = useState<CinemaMode>("play");

  // 메타데이터가 이미 로드된 뒤(캐시 등)에도 duration을 즉시 반영합니다.
  const syncDuration = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const value = video.duration;
    if (Number.isFinite(value) && value > 0) {
      setDuration(value);
    }
  }, []);

  // mount 시점에 readyState>=1 이면 바로 duration 반영 + 각종 이벤트 구독
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= 1) syncDuration();
    const events = ["loadedmetadata", "loadeddata", "durationchange", "canplay", "canplaythrough"];
    events.forEach((name) => video.addEventListener(name, syncDuration));
    // 일부 브라우저는 이미 로드가 끝난 상태라 다음 틱에도 한 번 더 확인합니다.
    const raf = window.setTimeout(syncDuration, 60);
    return () => {
      events.forEach((name) => video.removeEventListener(name, syncDuration));
      window.clearTimeout(raf);
    };
  }, [syncDuration]);

  // 영상 모드(낮 놀이 / 자장가)에 따라 재생 속도·음량·화면 분위기를 바꿉니다.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.playbackRate = mode === "lullaby" ? 0.88 : 1;
    } catch {
      /* 재생 속도를 바꿀 수 없는 환경은 기본 속도 유지 */
    }
    if (!muted) {
      video.volume = mode === "lullaby" ? 0.65 : 1;
    }
  }, [mode, muted]);

  const shownDuration = duration > 0 ? duration : fallbackDuration;
  const sliderMax = shownDuration > 0 ? shownDuration : 1;

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
      }
      syncDuration();
      const promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {
          setPlaying(false);
        });
      }
    } else {
      video.pause();
    }
  }, [syncDuration]);

  const seekTo = useCallback(
    (time: number) => {
      const video = videoRef.current;
      if (!video) return;
      const limit = duration > 0 ? duration : fallbackDuration || time;
      const next = Math.min(Math.max(time, 0), limit);
      try {
        if (video.readyState >= 1) {
          video.currentTime = next;
        }
      } catch {
        /* 메타데이터 전 탐색 요청은 무시 */
      }
      setCurrentTime(next);
    },
    [duration, fallbackDuration]
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const next = !video.muted;
    video.muted = next;
    if (!next) {
      video.volume = mode === "lullaby" ? 0.65 : 1;
    }
    setMuted(next);
  }, [mode]);

  const toggleFullscreen = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (typeof container.requestFullscreen === "function") {
      void container.requestFullscreen();
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  const activeCue = useMemo(() => {
    if (!showSubtitles) return null;
    return (
      subtitles.find(
        (cue) => currentTime >= cue.start && currentTime <= cue.end
      ) ?? null
    );
  }, [currentTime, showSubtitles, subtitles]);

  const progressPct =
    shownDuration > 0 ? Math.min(100, (currentTime / shownDuration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      data-testid="video-player"
      className={`group relative overflow-hidden rounded-3xl bg-night shadow-lift ring-1 ring-black/10 ${className}`}
    >
      <div className="relative aspect-video w-full">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          preload="metadata"
          playsInline
          className={`cinema-video h-full w-full object-cover ${mode === "lullaby" ? "is-lullaby" : ""}`}
          onClick={togglePlay}
          onPlay={() => {
            setPlaying(true);
            setEnded(false);
            syncDuration();
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setEnded(true);
          }}
          onTimeUpdate={(event) => {
            setCurrentTime(event.currentTarget.currentTime);
          }}
          onLoadedMetadata={(event) => {
            const value = event.currentTarget.duration;
            if (Number.isFinite(value) && value > 0) setDuration(value);
          }}
        />

        {/* lullaby mode: gentle dimmed cinema backdrop */}
        {mode === "lullaby" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 cinema-lullaby-overlay"
          />
        )}

        {/* top badge + cinema mode toggle */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex flex-wrap items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-coral" />
            샘플 동화 영화
          </span>
          <div
            role="group"
            aria-label="영상 분위기 모드"
            className="pointer-events-auto flex items-center gap-1 rounded-full bg-black/50 p-1 backdrop-blur"
          >
            <button
              type="button"
              aria-pressed={mode === "play"}
              onClick={() => setMode("play")}
              className={`inline-flex min-h-[44px] items-center gap-1 rounded-full px-2.5 text-[12px] font-bold transition ${
                mode === "play" ? "bg-white text-ink" : "text-white/85 hover:bg-white/15"
              }`}
            >
              ☀️ 낮 놀이 모드
            </button>
            <button
              type="button"
              aria-pressed={mode === "lullaby"}
              onClick={() => setMode("lullaby")}
              className={`inline-flex min-h-[44px] items-center gap-1 rounded-full px-2.5 text-[12px] font-bold transition ${
                mode === "lullaby" ? "bg-white text-ink" : "text-white/85 hover:bg-white/15"
              }`}
            >
              🌙 자장가 모드
            </button>
          </div>
        </div>

        {/* subtitles */}
        {activeCue && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4 sm:bottom-4 sm:px-6">
            <p className="max-w-xl rounded-xl bg-black/65 px-3 py-1.5 text-center text-[12.5px] font-medium leading-snug text-white backdrop-blur-sm sm:rounded-2xl sm:px-4 sm:py-2 sm:text-[15px]">
              {activeCue.text}
            </p>
          </div>
        )}

        {/* big play button — 하단 컨트롤보다 위(z-30)에 두어 중앙 클릭이 항상 재생되도록 */}
        {!playing && (
          <button
            type="button"
            data-testid="vp-bigplay"
            onClick={togglePlay}
            aria-label={ended ? "다시 재생" : "샘플 영화 재생"}
            className="absolute inset-0 z-30 flex items-center justify-center bg-gradient-to-t from-black/45 via-black/10 to-transparent transition hover:from-black/55"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-ink shadow-lift transition group-hover:scale-105 sm:h-20 sm:w-20">
              {ended ? (
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12a8 8 0 1 1 2.3 5.6" />
                  <path d="M4 19v-5h5" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
                </svg>
              )}
            </span>
          </button>
        )}

      </div>

      {/* controls bar — 영상 아래에 두어 오버레이·중앙 재생버튼과 겹치지 않아요 */}
      <div className="border-t border-white/10 bg-night px-2 pb-2 pt-1 text-white sm:px-4">
          <div className="mb-1 flex items-center px-1.5 sm:px-0">
            <input
              type="range"
              data-testid="vp-range"
              min={0}
              max={sliderMax}
              step={0.05}
              value={Math.min(currentTime, sliderMax)}
              onChange={(event) => seekTo(Number(event.target.value))}
              aria-label="재생 위치"
              className="vp-range -my-[11px] w-full"
              style={{
                backgroundImage: `linear-gradient(to right, #E05A47 ${progressPct}%, rgba(255,255,255,0.35) ${progressPct}%)`,
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-1 text-white sm:gap-2">
            <div className="flex items-center gap-0.5 sm:gap-1">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "일시정지" : "재생"}
                className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-white/15"
              >
                {playing ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                    <rect x="6.5" y="5" width="3.6" height="14" rx="1.2" />
                    <rect x="13.9" y="5" width="3.6" height="14" rx="1.2" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden="true">
                    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? "소리 켜기" : "소리 끄기"}
                className="flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-white/15"
              >
                {muted ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 5.5L6.5 9H3.5v6h3L11 18.5z" />
                    <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 5.5L6.5 9H3.5v6h3L11 18.5z" />
                    <path d="M15 9.2a4 4 0 0 1 0 5.6M17.8 6.6a8 8 0 0 1 0 10.8" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowSubtitles((prev) => !prev)}
                aria-label={showSubtitles ? "자막 끄기" : "자막 켜기"}
                aria-pressed={showSubtitles}
                className={`flex h-11 min-w-[44px] items-center justify-center rounded-full px-2 text-[12px] font-bold tracking-wide transition hover:bg-white/15 ${
                  showSubtitles ? "bg-white/20 text-white" : "text-white/65"
                }`}
              >
                CC
              </button>

              <span
                data-testid="vp-time"
                className="ml-1 whitespace-nowrap text-[12px] font-medium tabular-nums text-white/90"
              >
                {formatTime(currentTime)} / {formatTime(shownDuration)}
              </span>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "전체 화면 끄기" : "전체 화면"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition hover:bg-white/15"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {isFullscreen ? (
                  <>
                    <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
                  </>
                ) : (
                  <>
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                  </>
                )}
              </svg>
            </button>
          </div>
      </div>

      {/* cinema mode note */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-night px-4 py-3 sm:px-5">
        <p className="text-[12.5px] font-semibold leading-relaxed text-white/85" aria-live="polite">
          {mode === "lullaby"
            ? "🌙 자장가 모드 · 낮고 조용한 목소리의 내레이션과 포근한 자장가 톤 · 은은하게 어두워진 영화관 화면"
            : "☀️ 낮 놀이 모드 · 밝고 신나는 내레이션과 경쾌한 배경음악"}
        </p>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-semibold text-white/75">
          {mode === "lullaby" ? "재생 속도 0.88× · 음량 65%" : "기본 재생 속도 1×"}
        </span>
      </div>
    </div>
  );
}
