"use client";

import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type { PreviewModelType } from "@/data/gym-config";
import { FacilityPreviewModel } from "@/components/three/EquipmentModels";
import type { RenderQuality } from "@/lib/webgl";

export default function FacilityTurntable({
  type,
  isActive,
  reducedMotion,
  quality,
}: {
  type: PreviewModelType;
  isActive: boolean;
  reducedMotion: boolean;
  quality: RenderQuality;
}) {
  return (
    <Canvas
      dpr={quality === "high" ? [1, 1.5] : [1, 1.2]}
      frameloop={isActive ? "always" : "never"}
      camera={{ position: [3.2, 2.2, 3.6], fov: 38, near: 0.1, far: 30 }}
      gl={{ antialias: true, powerPreference: "low-power" }}
      className="h-full w-full touch-none"
    >
      <color attach="background" args={["#07090d"]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 6, 4]} intensity={1.3} color="#ffffff" />
      <pointLight position={[-3, 3, -2]} intensity={14} color="#dfd72c" />
      <Environment resolution={64}>
        <Lightformer
          form="rect"
          intensity={2}
          color="#dfd72c"
          scale={[6, 1, 1]}
          position={[0, 4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </Environment>

      <FacilityPreviewModel type={type} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!reducedMotion && isActive}
        autoRotateSpeed={1.35}
        minPolarAngle={0.45}
        maxPolarAngle={Math.PI / 2 - 0.1}
      />
    </Canvas>
  );
}
