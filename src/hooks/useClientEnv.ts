"use client";

import { useSyncExternalStore } from "react";
import { getCachedWebGLSupport } from "@/lib/webgl";

const noopSubscribe = () => () => {};

export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

export function useWebGLAvailable(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    getCachedWebGLSupport,
    () => false
  );
}

function subscribeMediaQuery(query: string, callback: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia(query);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getMediaSnapshot(query: string, fallback = false): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return fallback;
  }
  return window.matchMedia(query).matches;
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (cb) => subscribeMediaQuery("(prefers-reduced-motion: reduce)", cb),
    () => getMediaSnapshot("(prefers-reduced-motion: reduce)", false),
    () => false
  );
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(
    (cb) => subscribeMediaQuery("(max-width: 767px)", cb),
    () => getMediaSnapshot("(max-width: 767px)", false),
    () => false
  );
}

export function useHasFinePointer(): boolean {
  return useSyncExternalStore(
    (cb) => subscribeMediaQuery("(pointer: fine)", cb),
    () => getMediaSnapshot("(pointer: fine)", false),
    () => false
  );
}
