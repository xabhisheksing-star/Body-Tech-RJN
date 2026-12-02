"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { CameraPresetId, ZoneId } from "@/data/gym-config";
import { useIsMobile } from "@/hooks/useClientEnv";
import type { RenderQuality } from "@/lib/webgl";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CursorTrail } from "@/components/ui/CursorTrail";
import { GymWorldExperience } from "@/components/sections/GymWorldExperience";
import { InfiniteReelCarousel } from "@/components/sections/InfiniteReelCarousel";
import { AboutSection } from "@/components/sections/AboutSection";
import { MembershipPlansSection } from "@/components/sections/MembershipPlansSection";
import { EnquirySection } from "@/components/sections/EnquirySection";
import {
  LocationSection,
  SiteFooter,
} from "@/components/sections/LocationContactFooter";

gsap.registerPlugin(ScrollTrigger);

export function BodyTechExperience() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const heroScrollProgressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);
  const isMobile = useIsMobile();
  const [activeZone, setActiveZone] = useState<ZoneId>("workout-floor");
  const [activePreset, setActivePreset] = useState<CameraPresetId>("overview");
  const [transitionNonce, setTransitionNonce] = useState<number>(0);
  const [qualityOverride, setQualityOverride] = useState<RenderQuality | null>(null);
  const [preferredZone, setPreferredZone] = useState<string | undefined>(undefined);

  const quality: RenderQuality = qualityOverride ?? (isMobile ? "balanced" : "high");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cancelled = false;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        syncTouch: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.15,
      });
      lenisRef.current = lenis;

      const handleLenisScroll = () => {
        ScrollTrigger.update();
      };
      lenis.on("scroll", handleLenisScroll);

      const tick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const handleAnchorClick = (event: MouseEvent) => {
        const target = event.target;
        if (!(target instanceof Element)) return;
        const anchor = target.closest<HTMLAnchorElement>('a[href^="#"]');
        if (!anchor) return;
        const href = anchor.getAttribute("href");
        if (!href || href === "#" || href === "#main-content") return;

        if (href === "#hero") {
          event.preventDefault();
          lenis.scrollTo(0);
          return;
        }

        const sectionEl = document.querySelector<HTMLElement>(href);
        if (!sectionEl) return;

        event.preventDefault();
        lenis.scrollTo(sectionEl, { offset: -64 });
      };
      document.addEventListener("click", handleAnchorClick);

      const ctx = gsap.context(() => {
        // Global top scroll progress hairline (layered above SiteHeader)
        if (progressBarRef.current) {
          gsap.fromTo(
            progressBarRef.current,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: root,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.15,
              },
            }
          );
        }

        // Sticky Hero 3D camera fly-through & multi-phase glass overlay transitions
        const heroEl = root.querySelector<HTMLElement>("#hero");
        if (heroEl) {
          ScrollTrigger.create({
            trigger: heroEl,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => {
              heroScrollProgressRef.current = self.progress;

              const overlay = heroEl.querySelector<HTMLElement>(".hero-scroll-overlay");
              if (overlay) {
                const fadeProgress = Math.min(1, self.progress / 0.42);
                overlay.style.opacity = String(1 - fadeProgress);
                overlay.style.transform = `translate3d(0, ${(-48 * fadeProgress).toFixed(2)}px, 0) scale(${(
                  1 -
                  0.04 * fadeProgress
                ).toFixed(4)})`;
              }

              const stageBadge = heroEl.querySelector<HTMLElement>(
                ".hero-scroll-stage-badge"
              );
              if (stageBadge) {
                let badgeOpacity = 0;
                if (self.progress >= 0.4 && self.progress <= 0.98) {
                  if (self.progress < 0.6) {
                    badgeOpacity = (self.progress - 0.4) / 0.2;
                  } else if (self.progress > 0.84) {
                    badgeOpacity = Math.max(0, 1 - (self.progress - 0.84) / 0.14);
                  } else {
                    badgeOpacity = 1;
                  }
                }
                stageBadge.style.opacity = String(badgeOpacity);
                stageBadge.style.transform = `translate3d(0, ${((1 - badgeOpacity) * 14).toFixed(1)}px, 0)`;
              }
            },
          });
        }

        // Standard editorial reveals timed in viewer focus zone
        gsap.utils.toArray<HTMLElement>(".gsap-reveal").forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 44, scale: 0.985 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 0.8,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: el,
                start: "top 82%",
                once: true,
              },
            }
          );
        });

        // Staggered card grids
        gsap.utils.toArray<HTMLElement>(".gsap-stagger-grid").forEach((grid) => {
          const cards = grid.querySelectorAll<HTMLElement>(".gsap-stagger-card");
          if (cards.length === 0) return;

          gsap.fromTo(
            cards,
            { autoAlpha: 0, y: 48, scale: 0.955 },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              duration: 0.72,
              stagger: 0.09,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: grid,
                start: "top 82%",
                once: true,
              },
            }
          );
        });

        // Architectural curtain clip-path reveals
        gsap.utils.toArray<HTMLElement>(".gsap-clip-reveal").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(100% 0 0% 0)", autoAlpha: 0.2 },
            {
              clipPath: "inset(0% 0 0% 0)",
              autoAlpha: 1,
              duration: 0.9,
              ease: "power3.out",
              clearProps: "clipPath",
              scrollTrigger: {
                trigger: el,
                start: "top 84%",
                once: true,
              },
            }
          );
        });

        // Directional horizontal reveals (left-to-right & right-to-left, replays on every scroll down)
        gsap.utils.toArray<HTMLElement>(".gsap-reveal-left").forEach((el) => {
          gsap.fromTo(
            el,
            { x: -72, clipPath: "inset(0 100% 0 0)", autoAlpha: 0 },
            {
              x: 0,
              clipPath: "inset(0 0% 0 0)",
              autoAlpha: 1,
              duration: 0.95,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 84%",
                toggleActions: "play none none reset",
              },
            }
          );
        });

        gsap.utils.toArray<HTMLElement>(".gsap-reveal-right").forEach((el) => {
          gsap.fromTo(
            el,
            { x: 72, autoAlpha: 0 },
            {
              x: 0,
              autoAlpha: 1,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 84%",
                toggleActions: "play none none reset",
              },
            }
          );
        });

        // Smooth scroll-linked section transitions
        gsap.utils.toArray<HTMLElement>(".section-transition").forEach((section) => {
          gsap.fromTo(
            section,
            { autoAlpha: 0.72, y: 26 },
            {
              autoAlpha: 1,
              y: 0,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top 95%",
                end: "top 48%",
                scrub: 0.45,
              },
            }
          );
        });

        // Asymmetric continuous GPU-composited column depth parallax
        gsap.utils.toArray<HTMLElement>(".gsap-parallax-slow").forEach((el) => {
          gsap.fromTo(
            el,
            { y: -26 },
            {
              y: 26,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.55,
              },
            }
          );
        });

        gsap.utils.toArray<HTMLElement>(".gsap-parallax-reverse").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 26 },
            {
              y: -26,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.55,
              },
            }
          );
        });

        ScrollTrigger.refresh();
      }, root);

      if (document.fonts?.ready) {
        void document.fonts.ready.then(() => {
          if (!cancelled) {
            ScrollTrigger.refresh();
          }
        });
      }

      return () => {
        cancelled = true;
        document.removeEventListener("click", handleAnchorClick);
        gsap.ticker.remove(tick);
        lenis.off("scroll", handleLenisScroll);
        lenis.destroy();
        lenisRef.current = null;
        heroScrollProgressRef.current = 0;

        const overlay = root.querySelector<HTMLElement>(".hero-scroll-overlay");
        if (overlay) {
          overlay.style.opacity = "";
          overlay.style.transform = "";
        }
        const badge = root.querySelector<HTMLElement>(".hero-scroll-stage-badge");
        if (badge) {
          badge.style.opacity = "";
          badge.style.transform = "";
        }

        ctx.revert();
      };
    });

    return () => {
      cancelled = true;
      mm.revert();
    };
  }, []);

  const handleSelectZone = useCallback((zone: ZoneId) => {
    setActiveZone(zone);
    setActivePreset(zone);
    setTransitionNonce((n) => n + 1);
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPresetId) => {
    setActivePreset(preset);
    if (preset !== "overview" && preset !== "entrance") {
      setActiveZone(preset);
    }
    setTransitionNonce((n) => n + 1);
  }, []);

  const handleSmoothScroll = useCallback((target: string | number) => {
    if (typeof target === "number") {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target);
      } else {
        window.scrollTo({ top: target, behavior: "smooth" });
      }
      return;
    }
    const el = document.querySelector<HTMLElement>(target);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64 });
      return;
    }
    el.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleEnquireForZone = useCallback(
    (zoneName: string) => {
      setPreferredZone(zoneName);
      handleSmoothScroll("#enquire");
    },
    [handleSmoothScroll]
  );

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#050506] text-[#f5f6f8]">
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-[#e6d67a] shadow-[0_0_12px_rgba(230,214,122,0.7)]"
      />
      <CursorTrail />
      <SiteHeader />

      <main id="main-content" tabIndex={-1}>
        <GymWorldExperience
          sectionMode="hero-only"
          activeZone={activeZone}
          activePreset={activePreset}
          transitionNonce={transitionNonce}
          quality={quality}
          heroScrollProgressRef={heroScrollProgressRef}
          onQualityChange={setQualityOverride}
          onSelectZone={handleSelectZone}
          onSelectPreset={handleSelectPreset}
          onEnquireForZone={handleEnquireForZone}
          onSmoothScroll={handleSmoothScroll}
        />
        <InfiniteReelCarousel />
        <AboutSection />
        <MembershipPlansSection onSelectPlan={handleEnquireForZone} />
        <LocationSection />
        <EnquirySection preferredZone={preferredZone} />
        <GymWorldExperience
          sectionMode="walkaround-only"
          activeZone={activeZone}
          activePreset={activePreset}
          transitionNonce={transitionNonce}
          quality={quality}
          onQualityChange={setQualityOverride}
          onSelectZone={handleSelectZone}
          onSelectPreset={handleSelectPreset}
          onEnquireForZone={handleEnquireForZone}
          onSmoothScroll={handleSmoothScroll}
        />
      </main>

      <SiteFooter />
    </div>
  );
}
