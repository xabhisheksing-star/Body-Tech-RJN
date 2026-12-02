"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { GYM_CONFIG, type CarouselMediaItem } from "@/data/gym-config";
import { InstagramIcon } from "@/components/ui/InstagramIcon";

interface InfiniteReelCarouselProps {
  items?: CarouselMediaItem[];
}

const AUTO_ADVANCE_MS = 4500;

function wrapFloat(value: number, length: number): number {
  if (length <= 0) return 0;
  return ((value % length) + length) % length;
}

function signedCyclicOffset(index: number, pos: number, length: number): number {
  if (length <= 0) return 0;
  const half = length / 2;
  return ((((index - pos + half) % length) + length) % length) - half;
}

export function InfiniteReelCarousel({
  items = GYM_CONFIG.social.reels,
}: InfiniteReelCarouselProps) {
  const count = items.length;

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  const posRef = useRef<number>(0); // continuous cyclic index [0, count)
  const animRef = useRef<number | null>(null);
  const dragDistanceRef = useRef<number>(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [activePlaybackId, setActivePlaybackId] = useState<string | null>(null);

  const applyStageLayout = useCallback(
    (rawPos: number) => {
      if (count === 0) return;
      const pos = wrapFloat(rawPos, count);
      posRef.current = pos;

      const stageWidth = stageRef.current?.offsetWidth ?? 1280;
      const spreadX =
        stageWidth < 640
          ? stageWidth * 0.175
          : Math.min(Math.max(stageWidth * 0.195, 110), 290);

      for (let i = 0; i < count; i += 1) {
        const card = cardRefs.current[i];
        if (!card) continue;

        const rel = signedCyclicOffset(i, pos, count);
        const absRel = Math.abs(rel);

        // Layer 1 (Front: 1 card), Layer 2 (Left/Right: 2 cards), Layer 3 (Outer Left/Right: 2 cards)
        const zIndex = absRel < 0.5 ? 30 : absRel < 1.5 ? 20 : 10;
        const translateX = rel * spreadX;
        const translateZ = -absRel * 110;
        const scale = Math.max(0.66, 1 - absRel * 0.17);
        const rotateY = -rel * 9;
        const opacity = Math.max(0.55, 1 - absRel * 0.22);
        const blurPx = absRel < 0.2 ? 0 : Math.min(1.4, (absRel - 0.2) * 0.75);

        card.style.zIndex = String(zIndex);
        card.style.opacity = opacity.toFixed(3);
        card.style.pointerEvents = "auto";
        card.style.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : "none";
        card.style.transform = `translate3d(${translateX.toFixed(1)}px, 0, ${translateZ.toFixed(1)}px) scale(${scale.toFixed(4)}) rotateY(${rotateY.toFixed(2)}deg)`;
      }

      const nearest = ((Math.round(pos) % count) + count) % count;
      setActiveIndex((prev) => (prev === nearest ? prev : nearest));
    },
    [count]
  );

  const cancelAnim = useCallback(() => {
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
  }, []);

  const animateToPos = useCallback(
    (targetUnwrapped: number, durationMs = 520) => {
      cancelAnim();
      const startPos = posRef.current;
      const delta = targetUnwrapped - startPos;
      if (Math.abs(delta) < 0.001) {
        applyStageLayout(targetUnwrapped);
        return;
      }

      const startTime = performance.now();
      const frame = (now: number) => {
        const t = Math.min((now - startTime) / durationMs, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        applyStageLayout(startPos + delta * eased);

        if (t < 1) {
          animRef.current = requestAnimationFrame(frame);
        } else {
          animRef.current = null;
        }
      };

      animRef.current = requestAnimationFrame(frame);
    },
    [applyStageLayout, cancelAnim]
  );

  // Initial layout & resize sync
  useEffect(() => {
    applyStageLayout(posRef.current);
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => applyStageLayout(posRef.current));
    ro.observe(stage);
    return () => ro.disconnect();
  }, [applyStageLayout]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Pause auto-advance when offscreen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setIsInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const stepBy = useCallback(
    (direction: -1 | 1) => {
      if (count === 0) return;
      setActivePlaybackId(null);
      const current = Math.round(posRef.current);
      animateToPos(current + direction, 520);
    },
    [animateToPos, count]
  );

  const goToIndex = useCallback(
    (targetIdx: number) => {
      if (count === 0) return;
      setActivePlaybackId(null);
      const current = Math.round(posRef.current);
      const currentWrapped = wrapFloat(current, count);
      let diff = targetIdx - currentWrapped;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      animateToPos(current + diff, 520);
    },
    [animateToPos, count]
  );

  const isAutoPaused =
    isDragging ||
    isHovered ||
    isFocusedWithin ||
    isUserPaused ||
    !isInView ||
    prefersReducedMotion ||
    activePlaybackId !== null;

  // Smooth periodic auto-advance
  useEffect(() => {
    if (isAutoPaused || count <= 1) return;
    const id = window.setInterval(() => {
      const current = Math.round(posRef.current);
      animateToPos(current + 1, 640);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [animateToPos, count, isAutoPaused]);

  useEffect(() => {
    return () => cancelAnim();
  }, [cancelAnim]);

  // Unified mouse drag + touch swipe with momentum & nearest-card snap
  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a")) return;

      cancelAnim();
      setIsDragging(true);
      dragDistanceRef.current = 0;

      const startX = e.clientX;
      const dragStartPos = posRef.current;
      const stageWidth = stageRef.current?.offsetWidth ?? 1280;
      const pxPerStep =
        stageWidth < 640
          ? stageWidth * 0.175
          : Math.min(Math.max(stageWidth * 0.195, 110), 290);

      let lastX = e.clientX;
      let lastTime = performance.now();
      let velocityPxPerMs = 0;

      const onMove = (moveEvent: PointerEvent) => {
        const now = performance.now();
        const dt = Math.max(now - lastTime, 4);
        const dxFromStart = moveEvent.clientX - startX;
        const stepDx = moveEvent.clientX - lastX;
        dragDistanceRef.current = Math.max(
          dragDistanceRef.current,
          Math.abs(dxFromStart)
        );

        const instV = stepDx / dt;
        velocityPxPerMs = velocityPxPerMs * 0.72 + instV * 0.28;
        lastX = moveEvent.clientX;
        lastTime = now;

        applyStageLayout(dragStartPos - dxFromStart / pxPerStep);
      };

      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        setIsDragging(false);

        const momentumCards = (-velocityPxPerMs * 220) / pxPerStep;
        const projected = posRef.current + momentumCards;
        const snapTarget = Math.round(projected);
        animateToPos(snapTarget, 480);
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
    },
    [animateToPos, applyStageLayout, cancelAnim]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === "Home") {
        e.preventDefault();
        goToIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goToIndex(count - 1);
      } else if (e.key === "Escape" && activePlaybackId) {
        e.preventDefault();
        setActivePlaybackId(null);
      }
    },
    [activePlaybackId, count, goToIndex, stepBy]
  );

  if (count === 0) return null;

  return (
    <section
      id="reels"
      ref={sectionRef}
      aria-labelledby="reels-heading"
      className="section-transition relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-b from-[#050506] via-[#080314] to-[#0b0d14] py-10 sm:py-14"
    >
      {/* Vivid Blurry Neon Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-85"
          style={{
            background:
              "radial-gradient(circle at 20% 30%, rgba(0, 245, 255, 0.36) 0%, transparent 48%), radial-gradient(circle at 82% 28%, rgba(255, 0, 128, 0.34) 0%, transparent 48%), radial-gradient(circle at 50% 62%, rgba(223, 215, 44, 0.38) 0%, transparent 52%)",
          }}
        />
        <div className="absolute left-1/2 top-1/2 h-[440px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#dfd72c]/45 blur-[95px]" />
        <div className="absolute -left-24 top-1/4 h-[380px] w-[380px] rounded-full bg-[#00f0ff]/40 blur-[90px]" />
        <div className="absolute -right-24 bottom-1/4 h-[380px] w-[380px] rounded-full bg-[#ff007f]/38 blur-[90px]" />
        <div className="absolute inset-0 backdrop-blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Accessible Controls */}
        <div className="gsap-reveal flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-tech inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#dfd72c]">
              <InstagramIcon className="h-3.5 w-3.5" />
              Live From {GYM_CONFIG.social.instagramHandle}
            </p>
            <h2
              id="reels-heading"
              className="font-display mt-2 text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl"
            >
              INSIDE THE <span className="text-[#dfd72c]">GRIND</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsUserPaused((p) => !p)}
              aria-pressed={isUserPaused}
              aria-label={isUserPaused ? "Resume auto-scroll" : "Pause auto-scroll"}
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-white/20 bg-black/50 px-4 text-xs font-bold uppercase tracking-wider text-zinc-100 backdrop-blur-md transition-colors hover:border-[#dfd72c] hover:text-[#dfd72c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfd72c]"
            >
              {isUserPaused ? (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Auto
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  Pause
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Previous reel"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-[#dfd72c] hover:text-[#dfd72c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfd72c]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label="Next reel"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition-colors hover:border-[#dfd72c] hover:text-[#dfd72c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfd72c]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Full-Screen 3-Layer Coverflow Stage (Layer 1 Front + Layer 2 Left/Right + Layer 3 Outer) */}
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="BODY TECH GYM Instagram Reels"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocusedWithin(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsFocusedWithin(false);
          }
        }}
        style={{ touchAction: "pan-y", perspective: "1300px" }}
        className={`relative z-10 my-4 flex min-h-[500px] w-full flex-1 select-none items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#dfd72c] sm:min-h-[700px] lg:min-h-[780px] ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {items.map((item, idx) => {
          const isFront = idx === activeIndex;
          const isPlaying = activePlaybackId === item.id;

          return (
            <article
              key={item.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${count}: ${item.title}`}
              className={`absolute w-[248px] overflow-hidden rounded-2xl border bg-black will-change-transform sm:w-[355px] lg:w-[420px] xl:w-[450px] ${
                isFront
                  ? "border-[#dfd72c]/85 shadow-[0_24px_85px_rgba(223,215,44,0.4)]"
                  : "border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
              }`}
            >
                {/* Pure Video / Media Surface Only (Instagram top header & bottom "View more on Instagram" footer cropped) */}
                <div className="relative aspect-[9/16] w-full overflow-hidden bg-black">
                  {item.mediaType === "instagram" && (
                    <iframe
                      src={item.embedUrl}
                      title={item.title}
                      loading="lazy"
                      tabIndex={isPlaying ? 0 : -1}
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      allowFullScreen
                      className={`-ml-[2px] -mt-[58px] h-[calc(100%+300px)] w-[calc(100%+4px)] border-0 bg-black ${
                        isPlaying ? "pointer-events-auto" : "pointer-events-none"
                      }`}
                    />
                  )}

                  {item.mediaType === "video" && (
                    <video
                      src={item.videoUrl}
                      poster={item.thumbnailUrl}
                      controls={isPlaying}
                      playsInline
                      preload="metadata"
                      className={`h-full w-full object-cover ${
                        isPlaying ? "pointer-events-auto" : "pointer-events-none"
                      }`}
                    />
                  )}

                  {item.mediaType === "image" && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.imageUrl}
                      alt={item.alt}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  )}

                  {/* Transparent tap layer: focus side card or activate front video without extra UI buttons */}
                  {!isPlaying && (
                    <div
                      onClick={() => {
                        if (dragDistanceRef.current >= 6) return;
                        if (!isFront) {
                          goToIndex(idx);
                        } else if (item.mediaType !== "image") {
                          setActivePlaybackId(item.id);
                        }
                      }}
                      aria-hidden="true"
                      className="absolute inset-0 z-10 bg-transparent"
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Pagination Dots & Screen Reader Live Status */}
        <div className="relative z-10 mt-6 flex items-center justify-center">
          <div className="flex items-center gap-2" role="tablist" aria-label="Reel slides">
            {items.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Go to reel ${idx + 1} of ${count}`}
                  onClick={() => goToIndex(idx)}
                  className={`h-2.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfd72c] ${
                    selected
                      ? "w-8 bg-[#dfd72c]"
                      : "w-2.5 bg-white/30 hover:bg-white/55"
                  }`}
                />
              );
            })}
          </div>

          <span className="sr-only" aria-live="polite">
            Reel {activeIndex + 1} of {count}: {items[activeIndex]?.title}
          </span>
        </div>
    </section>
  );
}
