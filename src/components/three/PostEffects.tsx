"use client";

import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import type { RenderQuality } from "@/lib/webgl";

export function PostEffects({ quality }: { quality: RenderQuality }) {
  if (quality === "lite") return null;

  return (
    <EffectComposer multisampling={quality === "high" ? 4 : 0}>
      <Bloom
        intensity={0.46}
        luminanceThreshold={0.82}
        luminanceSmoothing={0.34}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.22} darkness={0.34} />
    </EffectComposer>
  );
}
