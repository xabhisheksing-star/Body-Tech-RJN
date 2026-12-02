"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tracks whether a heavy rendering container (such as WebGL <Canvas>) should
 * stay active. Combines:
 * 1. `contentvisibilityautostatechange` when `content-visibility: auto` is active
 * 2. `IntersectionObserver` fallback with rootMargin pre-roll
 * 3. `document.visibilitychange` so background browser tabs pause rendering
 */
export function useViewportActive(rootMargin = "220px") {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [isTabActive, setIsTabActive] = useState(true);

  useEffect(() => {
    const onVisibility = () => setIsTabActive(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleAutoState = (event: Event) => {
      const skipped = (event as Event & { skipped?: boolean }).skipped;
      if (typeof skipped === "boolean") {
        setIsVisible(!skipped);
      }
    };

    el.addEventListener("contentvisibilityautostatechange", handleAutoState);

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                setIsVisible(entry.isIntersecting);
              }
            },
            { rootMargin, threshold: 0.01 }
          )
        : null;

    observer?.observe(el);

    return () => {
      el.removeEventListener("contentvisibilityautostatechange", handleAutoState);
      observer?.disconnect();
    };
  }, [rootMargin]);

  return {
    containerRef,
    isActive: isVisible && isTabActive,
  };
}
