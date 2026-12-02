"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Footprints,
  Layers,
  MessageSquare,
  MousePointerClick,
  Orbit,
} from "lucide-react";
import {
  GYM_CONFIG,
  type CameraPresetId,
  type ZoneId,
} from "@/data/gym-config";
import {
  useIsClient,
  usePrefersReducedMotion,
  useWebGLAvailable,
} from "@/hooks/useClientEnv";
import { useViewportActive } from "@/hooks/useViewportActive";
import type { RenderQuality } from "@/lib/webgl";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";
import {
  HERO_CHAPTERS,
  type NavigationMode,
} from "@/components/three/UnifiedGymScene";

const UnifiedGymScene = dynamic(
  () => import("@/components/three/UnifiedGymScene"),
  {
    ssr: false,
    loading: () => <div className="h-full w-full bg-[#15171c]" />,
  }
);

const CHAPTER_LABELS = [
  "Gym Hall Overview",
  "Performance & Strength Zone",
  "Training & Enquiry Options",
  "3D Architectural Cutaway",
  "Rajnandgaon Storefront",
];

interface GymWorldExperienceProps {
  activeZone: ZoneId;
  activePreset: CameraPresetId;
  transitionNonce: number;
  quality: RenderQuality;
  sectionMode?: "both" | "hero-only" | "walkaround-only";
  heroScrollProgressRef?: React.MutableRefObject<number>;
  onQualityChange: (quality: RenderQuality) => void;
  onSelectZone: (zone: ZoneId) => void;
  onSelectPreset: (preset: CameraPresetId) => void;
  onEnquireForZone: (zoneName: string) => void;
  onSmoothScroll?: (target: string | number) => void;
}

export function GymWorldExperience({
  activeZone,
  activePreset,
  transitionNonce,
  quality,
  sectionMode = "both",
  heroScrollProgressRef,
  onQualityChange,
  onSelectZone,
  onSelectPreset,
  onEnquireForZone,
  onSmoothScroll,
}: GymWorldExperienceProps) {
  const scrollToTarget = useCallback(
    (target: string | number) => {
      if (onSmoothScroll) {
        onSmoothScroll(target);
        return;
      }
      if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: "smooth" });
        return;
      }
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    },
    [onSmoothScroll]
  );
  const { containerRef, isActive } = useViewportActive("180px");
  const isClient = useIsClient();
  const webglAvailable = useWebGLAvailable();
  const reduced = usePrefersReducedMotion();

  const [webglFailed, setWebglFailed] = useState(false);
  const [force2DFallback, setForce2DFallback] = useState(false);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [chapterNonce, setChapterNonce] = useState(0);
  const [clean3DOnly, setClean3DOnly] = useState(false);
  const [showHotspots, setShowHotspots] = useState(false);
  const [navMode, setNavMode] = useState<NavigationMode>("orbit");
  const [wheelZoomEnabled, setWheelZoomEnabled] = useState(false);

  const moveVectorRef = useRef<{ forward: number; strafe: number }>({
    forward: 0,
    strafe: 0,
  });

  const webglReady = isClient && webglAvailable && !webglFailed;
  const show3D = webglReady && !force2DFallback;

  const currentZone =
    GYM_CONFIG.zones.find((z) => z.id === activeZone) ?? GYM_CONFIG.zones[0];

  const goToChapter = useCallback((idx: number) => {
    const wrapped = (idx + HERO_CHAPTERS.length) % HERO_CHAPTERS.length;
    setNavMode("orbit");
    setChapterIndex(wrapped);
    setChapterNonce((n) => n + 1);
  }, []);

  const fallback2DFloorMap = (
    <div className="bg-industrial-grid relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#101216] p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono-tech rounded border border-[#e6d67a]/40 bg-[#e6d67a]/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#e6d67a]">
          Interactive 2D Architectural Fallback Map
        </span>
        {webglReady && (
          <button
            type="button"
            onClick={() => setForce2DFallback(false)}
            className="min-h-10 rounded-full border border-white/20 bg-black/70 px-4 text-xs font-semibold text-zinc-100 hover:border-[#e6d67a] hover:text-[#e6d67a]"
          >
            Return to 3D World
          </button>
        )}
      </div>

      <div className="my-auto grid grid-cols-1 gap-3 py-6 sm:grid-cols-2 lg:grid-cols-3">
        {GYM_CONFIG.zones.map((zone) => {
          const isSelected = zone.id === activeZone;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              className={`flex min-h-24 flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                isSelected
                  ? "border-[#e6d67a] bg-[#e6d67a]/15"
                  : "border-white/10 bg-black/55 hover:border-[#e6d67a]/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-xs text-[#e6d67a]">{zone.code}</span>
                {isSelected && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#e6d67a]">
                    Active
                  </span>
                )}
              </div>
              <div>
                <p className="font-display text-xl font-bold uppercase tracking-wide text-white">
                  {zone.name}
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">{zone.tagline}</p>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-zinc-400">
        {!webglReady
          ? "WebGL is unavailable on this browser; interactive 2D zoning remains fully operable."
          : "2D fallback enabled for rapid browsing or low-power devices."}
      </p>
    </div>
  );

  return (
    <div ref={containerRef}>
      {/* ================================================================= */}
      {/* FULL-SCREEN ARCHITECTURAL 3D STAGE (INSPIRED BY REFERENCE VIDEO)  */}
      {/* ================================================================= */}
      {sectionMode !== "walkaround-only" && (
      <section
        id="hero"
        aria-label="BODY TECH GYM Interactive 3D Showcase"
        className="relative w-full bg-[#15171c] motion-safe:min-h-[215svh]"
      >
        <div className="relative flex h-[100svh] w-full flex-col justify-between overflow-hidden pt-16 motion-safe:sticky motion-safe:top-0">
          {/* Full-bleed 3D WebGL Gym World */}
        <div
          className="absolute inset-0 z-0"
          data-lenis-prevent={wheelZoomEnabled ? true : undefined}
        >
          {!isClient ? (
            <div className="h-full w-full bg-[#15171c]" />
          ) : show3D ? (
            <WebGLErrorBoundary
              fallback={fallback2DFloorMap}
              onErrorCallback={() => setWebglFailed(true)}
            >
              <UnifiedGymScene
                chapterIndex={chapterIndex}
                chapterNonce={chapterNonce}
                navMode={navMode}
                wheelZoomEnabled={wheelZoomEnabled}
                activeZone={activeZone}
                activePreset={activePreset}
                transitionNonce={transitionNonce}
                showHotspots={showHotspots}
                reducedMotion={reduced}
                quality={quality}
                isActive={isActive}
                moveVectorRef={moveVectorRef}
                heroScrollProgressRef={heroScrollProgressRef}
                onSelectZone={onSelectZone}
              />
            </WebGLErrorBoundary>
          ) : (
            fallback2DFloorMap
          )}
        </div>

        {/* Left / Right Translucent Chapter Navigation Arrows */}
        {show3D && (
          <>
            <button
              type="button"
              onClick={() => goToChapter(chapterIndex - 1)}
              aria-label="Previous 3D view"
              className="absolute left-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-colors hover:border-[#e6d67a] hover:bg-black/65 hover:text-[#e6d67a] sm:left-5"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goToChapter(chapterIndex + 1)}
              aria-label="Next 3D view"
              className="absolute right-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-colors hover:border-[#e6d67a] hover:bg-black/65 hover:text-[#e6d67a] sm:right-5"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Top Spacer */}
        <div className="relative z-20" />

        {/* Chapter-Based Floating Glass Overlays (exact reference composition) */}
        {!clean3DOnly && show3D && (
          <div className="hero-scroll-overlay pointer-events-none relative z-20 mx-auto mb-6 mt-auto w-full max-w-6xl px-12 sm:my-auto sm:px-20">
            {/* Chapter 0 (frame_01): Crisp minimal left editorial headline */}
            {chapterIndex === 0 && (
              <div className="max-w-lg">
                <h1 className="font-display text-4xl font-extrabold uppercase leading-[0.92] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)] sm:text-6xl lg:text-7xl">
                  YOUR GYM
                  <br />
                  DESERVES
                  <br />
                  <span className="text-[#e6d67a]">BODY TECH.</span>
                </h1>
              </div>
            )}

            {/* Chapter 1 (frame_05): Floating frosted-glass STRENGTH ZONE card beside Squat/Smith bay */}
            {chapterIndex === 1 && (
              <div className="pointer-events-auto max-w-xs rounded-2xl border border-white/20 bg-black/45 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
                <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e6d67a]">
                  Z-01 · Conceptual Bay
                </p>
                <h2 className="font-display mt-1 text-3xl font-extrabold uppercase leading-none text-white">
                  PERFORMANCE
                  <br />
                  STRENGTH ZONE
                </h2>
                <p className="mt-2.5 text-xs leading-relaxed text-zinc-200">
                  Squat rack, Smith machine, cable crossover, 45° leg press &amp;
                  plate-loaded stations laid over natural oak &amp; rubber decks.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowHotspots(true);
                    onSelectZone("strength");
                  }}
                  className="mt-4 inline-flex min-h-10 items-center justify-center rounded-full bg-[#e6d67a] px-6 text-xs font-extrabold uppercase tracking-[0.16em] text-black transition-transform hover:scale-[1.03] hover:bg-[#efe08a]"
                >
                  Explore
                </button>
              </div>
            )}

            {/* Chapter 2 (frame_07): Three floating frosted-glass Training / Enquiry cards */}
            {chapterIndex === 2 && (
              <div className="pointer-events-auto grid max-w-2xl gap-3 sm:grid-cols-3">
                {[
                  {
                    tier: "CORE",
                    desc: "Full floor access across Strength, Free Weights & Cardio bays.",
                    option: GYM_CONFIG.membershipOptions[0],
                  },
                  {
                    tier: "PRO",
                    desc: "Structured multi-month progression & guided floor onboarding.",
                    option: GYM_CONFIG.membershipOptions[1],
                    featured: true,
                  },
                  {
                    tier: "ELITE",
                    desc: "Dedicated personal coaching & custom strength transformation.",
                    option: GYM_CONFIG.membershipOptions[4],
                  },
                ].map((card) => (
                  <div
                    key={card.tier}
                    className={`flex flex-col justify-between rounded-2xl border p-4 shadow-2xl backdrop-blur-xl ${
                      card.featured
                        ? "border-[#e6d67a]/70 bg-black/55"
                        : "border-white/20 bg-black/45"
                    }`}
                  >
                    <div>
                      <p className="font-display text-2xl font-extrabold tracking-wide text-white">
                        {card.tier}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-200">
                        {card.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEnquireForZone(`${card.tier} Plan Enquiry`)}
                      className={`mt-4 inline-flex min-h-9 items-center justify-center rounded-full px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] transition-colors ${
                        card.featured
                          ? "bg-[#e6d67a] text-black hover:bg-[#efe08a]"
                          : "border border-white/30 bg-white/10 text-white hover:border-[#e6d67a] hover:text-[#e6d67a]"
                      }`}
                    >
                      Start Enquiry
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Chapter 3 (frame_09): Centered bold headline over 45° Architectural Cutaway */}
            {chapterIndex === 3 && (
              <div className="pointer-events-auto mx-auto max-w-xl text-center">
                <p className="font-display text-5xl font-extrabold uppercase leading-[0.88] tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)] sm:text-6xl">
                  TRAIN BEYOND
                  <br />
                  <span className="text-[#e6d67a]">LIMITS.</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowHotspots(true);
                    scrollToTarget("#walkaround");
                  }}
                  className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-white/45 bg-black/50 px-6 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md transition-colors hover:border-[#e6d67a] hover:bg-[#e6d67a] hover:text-black"
                >
                  Explore All 5 Zones
                </button>
              </div>
            )}

            {/* Chapter 4 (Exterior Storefront) */}
            {chapterIndex === 4 && (
              <div className="pointer-events-auto max-w-sm rounded-2xl border border-white/20 bg-black/50 p-5 backdrop-blur-xl">
                <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e6d67a]">
                  Kamala College Rd · Rajnandgaon
                </p>
                <p className="font-display mt-1 text-3xl font-extrabold uppercase text-white">
                  ENTER BODY TECH
                </p>
                <button
                  type="button"
                  onClick={() => goToChapter(0)}
                  className="mt-3 inline-flex min-h-10 items-center justify-center rounded-full bg-[#e6d67a] px-5 text-xs font-extrabold uppercase tracking-[0.15em] text-black hover:bg-[#efe08a]"
                >
                  Step Inside Gym
                </button>
              </div>
            )}
          </div>
        )}

            {/* Mid-scroll Architectural Cutaway Cue */}
            {!clean3DOnly && show3D && (
              <div className="hero-scroll-stage-badge pointer-events-none mx-auto mb-2 opacity-0">
                <span className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#e6d67a]/45 bg-black/65 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#e6d67a] backdrop-blur-md">
                  Cinematic Floor Flythrough · Scroll to Explore
                </span>
              </div>
            )}

            {/* Bottom Interactive Controls Bar: Compact Left Utils, Center Dots, Right Enquiry Icon */}
            <div className="pointer-events-none relative z-30 mx-auto flex w-full max-w-7xl items-end justify-between gap-3 px-4 pb-5 sm:px-6 lg:px-8">
          {/* Bottom-Left: Minimal 3D Toggle Pills */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setClean3DOnly((c) => !c)}
              aria-pressed={clean3DOnly}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3 text-[11px] font-semibold text-zinc-200 backdrop-blur-md transition-colors hover:border-[#e6d67a] hover:text-[#e6d67a]"
            >
              {clean3DOnly ? (
                <>
                  <Eye className="h-3.5 w-3.5 text-[#e6d67a]" aria-hidden="true" />
                  Show UI
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Clean 3D
                </>
              )}
            </button>

            {show3D && (
              <button
                type="button"
                onClick={() =>
                  setNavMode((m) => (m === "orbit" ? "first-person" : "orbit"))
                }
                aria-pressed={navMode === "first-person"}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-[11px] font-semibold backdrop-blur-md transition-colors ${
                  navMode === "first-person"
                    ? "border-[#e6d67a] bg-[#e6d67a] text-black"
                    : "border-white/20 bg-black/55 text-zinc-200 hover:border-[#e6d67a]"
                }`}
              >
                {navMode === "orbit" ? (
                  <>
                    <Footprints className="h-3.5 w-3.5 text-[#e6d67a]" aria-hidden="true" />
                    Walk
                  </>
                ) : (
                  <>
                    <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
                    Orbit
                  </>
                )}
              </button>
            )}

            <a
              href="#walkaround"
              aria-label="Scroll to gym zones and controls"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3 text-[11px] font-semibold text-zinc-200 backdrop-blur-md transition-colors hover:border-[#e6d67a] hover:text-[#e6d67a]"
            >
              <ArrowDown className="h-3.5 w-3.5 motion-safe:animate-bounce" aria-hidden="true" />
              <span>Scroll</span>
            </a>
          </div>

          {/* Bottom-Center: Reference-Style 5 Pagination Dots */}
          {show3D && (
            <div
              role="tablist"
              aria-label="3D View Chapters"
              className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3 py-2 backdrop-blur-md"
            >
              {HERO_CHAPTERS.map((ch, idx) => {
                const active = idx === chapterIndex;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`View ${CHAPTER_LABELS[idx]}`}
                    onClick={() => goToChapter(idx)}
                    className={`h-2 rounded-full transition-all ${
                      active
                        ? "w-6 bg-[#e6d67a]"
                        : "w-2 bg-white/40 hover:bg-white/75"
                    }`}
                  />
                );
              })}
            </div>
          )}

          {/* Bottom-Right: First-Person D-Pad (when walking) + Signature Circular Enquiry Button */}
          <div className="pointer-events-auto flex items-end gap-2">
            {navMode === "first-person" && show3D && (
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#e6d67a]/50 bg-black/75 p-1.5 backdrop-blur-md">
                <span />
                <button
                  type="button"
                  aria-label="Walk forward"
                  onPointerDown={() => (moveVectorRef.current.forward = 1)}
                  onPointerUp={() => (moveVectorRef.current.forward = 0)}
                  onPointerLeave={() => (moveVectorRef.current.forward = 0)}
                  className="flex h-8 w-8 items-center justify-center rounded border border-white/20 bg-white/10 text-white active:bg-[#e6d67a] active:text-black"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span />
                <button
                  type="button"
                  aria-label="Strafe left"
                  onPointerDown={() => (moveVectorRef.current.strafe = -1)}
                  onPointerUp={() => (moveVectorRef.current.strafe = 0)}
                  onPointerLeave={() => (moveVectorRef.current.strafe = 0)}
                  className="flex h-8 w-8 items-center justify-center rounded border border-white/20 bg-white/10 text-white active:bg-[#e6d67a] active:text-black"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Walk backward"
                  onPointerDown={() => (moveVectorRef.current.forward = -1)}
                  onPointerUp={() => (moveVectorRef.current.forward = 0)}
                  onPointerLeave={() => (moveVectorRef.current.forward = 0)}
                  className="flex h-8 w-8 items-center justify-center rounded border border-white/20 bg-white/10 text-white active:bg-[#e6d67a] active:text-black"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Strafe right"
                  onPointerDown={() => (moveVectorRef.current.strafe = 1)}
                  onPointerUp={() => (moveVectorRef.current.strafe = 0)}
                  onPointerLeave={() => (moveVectorRef.current.strafe = 0)}
                  className="flex h-8 w-8 items-center justify-center rounded border border-white/20 bg-white/10 text-white active:bg-[#e6d67a] active:text-black"
                >
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <a
              href="#enquire"
              aria-label="Membership Enquiry"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e6d67a] text-black shadow-[0_6px_24px_rgba(230,214,122,0.38)] transition-transform hover:scale-105 hover:bg-[#efe08a]"
            >
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
          </div>
        </div>
      </section>
      )}

      {/* ================================================================= */}
      {/* INTERACTIVE WALKAROUND COMMAND DECK & ZONE INSPECTOR              */}
      {/* ================================================================= */}
      {sectionMode !== "hero-only" && (
      <section
        id="walkaround"
        aria-labelledby="walkaround-heading"
        className="section-transition relative overflow-hidden border-t border-white/10 bg-gradient-to-b from-[#110a0d] via-[#0d1017] to-[#050506] py-14 sm:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute left-1/2 top-0 h-72 w-[700px] -translate-x-1/2 rounded-full bg-[#e6d67a]/10 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="gsap-reveal flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono-tech text-xs font-semibold uppercase tracking-[0.22em] text-[#e6d67a]">
                YOU&apos;RE INSIDE BODY TECH GYM · EXPLORE YOUR TRAINING SPACE
              </p>
              <h2
                id="walkaround-heading"
                className="font-display mt-1 text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl"
              >
                BUILT DIFFERENT. <span className="text-[#e6d67a]">TRAIN DIFFERENT.</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowHotspots((s) => !s);
                  scrollToTarget(0);
                }}
                aria-pressed={showHotspots}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold uppercase tracking-wider ${
                  showHotspots
                    ? "border-[#e6d67a] bg-[#e6d67a] text-black"
                    : "border-white/15 bg-black/60 text-zinc-200 hover:border-[#e6d67a]"
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                {showHotspots ? "3D Hotspots: On" : "Show 3D Hotspots"}
              </button>

              <div
                role="group"
                aria-label="3D Render Quality"
                className="inline-flex rounded-full border border-white/15 bg-black/60 p-1"
              >
                {(["high", "balanced", "lite"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => onQualityChange(tier)}
                    aria-pressed={quality === tier}
                    className={`min-h-8 rounded-full px-3 text-[11px] font-bold uppercase tracking-wider ${
                      quality === tier
                        ? "bg-[#e6d67a] text-black"
                        : "text-zinc-300 hover:text-white"
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setWheelZoomEnabled((prev) => !prev)}
                aria-pressed={wheelZoomEnabled}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3.5 text-xs font-semibold text-zinc-200 hover:border-[#e6d67a]"
              >
                <MousePointerClick className="h-3.5 w-3.5 text-[#e6d67a]" aria-hidden="true" />
                {wheelZoomEnabled ? "Wheel Zoom: On" : "Wheel Zoom: Off"}
              </button>

              <button
                type="button"
                onClick={() => setForce2DFallback((prev) => !prev)}
                aria-pressed={force2DFallback}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3.5 text-xs font-semibold uppercase tracking-wider text-zinc-200 hover:border-[#e6d67a]"
              >
                <Layers className="h-3.5 w-3.5 text-[#e6d67a]" aria-hidden="true" />
                {force2DFallback ? "3D View" : "2D Map"}
              </button>
            </div>
          </div>

          <div
            className="mt-5 flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Camera Viewing Angles"
          >
            <span className="font-mono-tech mr-1 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-zinc-400">
              <Camera className="h-3.5 w-3.5 text-[#e6d67a]" aria-hidden="true" />
              Fly Camera:
            </span>
            {GYM_CONFIG.cameraPresets.map((preset) => {
              const active = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setNavMode("orbit");
                    setShowHotspots(true);
                    onSelectPreset(preset.id);
                    scrollToTarget(0);
                  }}
                  aria-pressed={active}
                  className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-all ${
                    active
                      ? "border-[#e6d67a] bg-[#e6d67a] text-black"
                      : "border-white/15 bg-white/5 text-zinc-300 hover:border-[#e6d67a]/50 hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="gsap-stagger-grid grid grid-cols-1 gap-3 sm:grid-cols-2">
              {GYM_CONFIG.zones.map((z) => {
                const selected = z.id === activeZone;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => {
                      setNavMode("orbit");
                      setShowHotspots(true);
                      onSelectZone(z.id);
                      if (show3D) {
                        scrollToTarget(0);
                      }
                    }}
                    className={`gsap-stagger-card flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? "border-[#e6d67a] bg-[#e6d67a]/12 shadow-[0_0_24px_rgba(230,214,122,0.16)]"
                        : "border-white/12 bg-[#111318] hover:border-[#e6d67a]/45"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-xs font-bold text-[#e6d67a]">
                        {z.code}
                      </span>
                      <Eye className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    </div>
                    <div className="mt-2">
                      <p className="font-display text-xl font-extrabold uppercase tracking-wide text-white">
                        {z.name}
                      </p>
                      <p className="mt-0.5 text-xs text-zinc-400">{z.tagline}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <aside className="bg-brushed-metal flex flex-col justify-between rounded-2xl border border-white/15 p-5 sm:p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech rounded-full border border-[#e6d67a]/45 bg-[#e6d67a]/10 px-3 py-1 text-xs font-bold text-[#e6d67a]">
                    {currentZone.code} · ACTIVE ZONE
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNavMode("orbit");
                      onSelectPreset("overview");
                      scrollToTarget(0);
                    }}
                    className="text-xs font-semibold text-[#e6d67a] underline-offset-4 hover:underline"
                  >
                    Return to Main View
                  </button>
                </div>

                <h3 className="font-display mt-3 text-3xl font-extrabold uppercase tracking-tight text-white">
                  {currentZone.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#e6d67a]">
                  {currentZone.tagline}
                </p>
                <p className="mt-2.5 text-justify text-sm leading-relaxed text-zinc-300 sm:text-left">
                  {currentZone.description}
                </p>

                <ul className="mt-4 space-y-2">
                  {currentZone.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-zinc-200"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#e6d67a]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onEnquireForZone(currentZone.name)}
                className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full bg-[#e6d67a] px-4 text-sm font-extrabold uppercase tracking-[0.14em] text-black transition-colors hover:bg-[#efe08a]"
              >
                Enquire About {currentZone.shortLabel}
              </button>
            </aside>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
