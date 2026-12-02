export type RenderQuality = "high" | "balanced" | "lite";

let cachedWebGLSupport: boolean | null = null;

export function resetWebGLCache(): void {
  cachedWebGLSupport = null;
}

export function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false });
    if (gl2) return true;
    const gl1 =
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl1);
  } catch {
    return false;
  }
}

export function getCachedWebGLSupport(): boolean {
  if (cachedWebGLSupport === null) {
    cachedWebGLSupport = detectWebGLSupport();
  }
  return cachedWebGLSupport;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function getAdaptiveDpr(quality: RenderQuality, isMobile: boolean): [number, number] {
  if (quality === "lite") return [1, 1];
  if (quality === "balanced") return isMobile ? [1, 1.25] : [1, 1.5];
  return isMobile ? [1, 1.5] : [1, 2];
}
