"use client";

import { useEffect, useRef } from "react";
import {
  useHasFinePointer,
  useIsClient,
  usePrefersReducedMotion,
} from "@/hooks/useClientEnv";

export function CursorTrail() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const isClient = useIsClient();
  const finePointer = useHasFinePointer();
  const reduced = usePrefersReducedMotion();
  const enabled = isClient && finePointer && !reduced;

  useEffect(() => {
    if (!enabled) return;

    let targetX = -120;
    let targetY = -120;
    let currentX = -120;
    let currentY = -120;
    let visible = false;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        currentX = targetX;
        currentY = targetY;
      }
      if (dotRef.current) {
        dotRef.current.style.opacity = "1";
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = "1";
      }
    };

    const onLeave = () => {
      visible = false;
      if (ringRef.current) ringRef.current.style.opacity = "0";
      if (dotRef.current) dotRef.current.style.opacity = "0";
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      if (ringRef.current && visible) {
        ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] hidden lg:block">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-9 w-9 rounded-full border border-[#dfd72c]/70 bg-[#dfd72c]/10 opacity-0 shadow-[0_0_24px_rgba(223,215,44,0.28)] transition-opacity duration-200"
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-2 w-2 rounded-full bg-[#e8ef3d] opacity-0 shadow-[0_0_12px_rgba(232,239,61,0.9)] transition-opacity duration-150"
      />
    </div>
  );
}
