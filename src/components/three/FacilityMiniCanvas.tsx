"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Box } from "lucide-react";
import type { PreviewModelType } from "@/data/gym-config";
import {
  useIsClient,
  usePrefersReducedMotion,
  useWebGLAvailable,
} from "@/hooks/useClientEnv";
import { useViewportActive } from "@/hooks/useViewportActive";
import type { RenderQuality } from "@/lib/webgl";
import { WebGLErrorBoundary } from "@/components/three/WebGLErrorBoundary";

const FacilityTurntable = dynamic(
  () => import("@/components/three/FacilityTurntable"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#090b0e]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#dfd72c]/30 border-t-[#dfd72c]" />
      </div>
    ),
  }
);

interface FacilityMiniCanvasProps {
  type: PreviewModelType;
  label: string;
  quality: RenderQuality;
}

export function FacilityMiniCanvas({
  type,
  label,
  quality,
}: FacilityMiniCanvasProps) {
  const { containerRef, isActive } = useViewportActive("160px");
  const isClient = useIsClient();
  const webglAvailable = useWebGLAvailable();
  const reduced = usePrefersReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);

  const fallbackPreview = (
    <div className="bg-industrial-grid flex h-full w-full flex-col items-center justify-center gap-2 bg-[#090b0f] p-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#dfd72c]/50 bg-[#dfd72c]/10 text-[#dfd72c]">
        <Box className="h-5 w-5" aria-hidden="true" />
      </div>
      <span className="font-mono-tech text-[11px] uppercase tracking-widest text-zinc-300">
        {label} · 3D Schematic
      </span>
    </div>
  );

  const canRender3D =
    isClient && webglAvailable && !webglFailed && quality !== "lite";

  return (
    <div
      ref={containerRef}
      className="canvas-deferred relative h-48 w-full overflow-hidden rounded-xl border border-white/10 bg-[#07090c]"
    >
      {canRender3D ? (
        <WebGLErrorBoundary
          fallback={fallbackPreview}
          onErrorCallback={() => setWebglFailed(true)}
        >
          <FacilityTurntable
            type={type}
            isActive={isActive}
            reducedMotion={reduced}
            quality={quality}
          />
        </WebGLErrorBoundary>
      ) : (
        fallbackPreview
      )}
      <span className="font-mono-tech pointer-events-none absolute left-2.5 top-2.5 rounded bg-black/75 px-2 py-0.5 text-[10px] uppercase tracking-widest text-[#dfd72c]">
        {canRender3D ? "Drag 3D Preview" : "Concept Schematic"}
      </span>
    </div>
  );
}
