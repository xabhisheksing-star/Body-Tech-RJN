"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Html,
  Lightformer,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { GYM_CONFIG, type CameraPresetId, type ZoneId } from "@/data/gym-config";
import { useIsMobile } from "@/hooks/useClientEnv";
import { getAdaptiveDpr, type RenderQuality } from "@/lib/webgl";
import { GymBuilding } from "@/components/three/GymBuilding";
import { HumanPresence } from "@/components/three/HumanPresence";
import { PostEffects } from "@/components/three/PostEffects";

export type NavigationMode = "orbit" | "first-person";

export interface HeroChapterTarget {
  id: string;
  position: [number, number, number];
  target: [number, number, number];
  doorsOpen: boolean;
}

export const HERO_CHAPTERS: HeroChapterTarget[] = [
  {
    id: "arrival",
    position: [0.5, 4.4, 9.8],
    target: [0, 1.15, -2.5],
    doorsOpen: true,
  },
  {
    id: "performance",
    position: [-4.4, 2.0, -0.2],
    target: [-10.4, 1.35, -5.2],
    doorsOpen: true,
  },
  {
    id: "plans",
    position: [3.2, 2.15, 0.3],
    target: [10.8, 1.45, -5.2],
    doorsOpen: true,
  },
  {
    id: "aerial",
    position: [0, 13.8, 14.8],
    target: [0, 0.4, -1.5],
    doorsOpen: true,
  },
  {
    id: "exterior",
    position: [-3.8, 2.45, 18.8],
    target: [0, 2.4, 11.0],
    doorsOpen: true,
  },
];

interface UnifiedGymSceneProps {
  chapterIndex: number;
  chapterNonce: number;
  navMode: NavigationMode;
  wheelZoomEnabled: boolean;
  activeZone: ZoneId;
  activePreset: CameraPresetId;
  transitionNonce: number;
  showHotspots: boolean;
  reducedMotion: boolean;
  quality: RenderQuality;
  isActive: boolean;
  moveVectorRef: React.MutableRefObject<{ forward: number; strafe: number }>;
  heroScrollProgressRef?: React.MutableRefObject<number>;
  onSelectZone: (zone: ZoneId) => void;
}

function FirstPersonController({
  enabled,
  disableRotate,
  moveVectorRef,
}: {
  enabled: boolean;
  disableRotate?: boolean;
  moveVectorRef: React.MutableRefObject<{ forward: number; strafe: number }>;
}) {
  const gl = useThree((s) => s.gl);
  const keysRef = useRef<Set<string>>(new Set());
  const yawRef = useRef(0);
  const pitchRef = useRef(-0.04);
  const needsInitRef = useRef(false);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const eulerScratch = useRef(new THREE.Euler(0, 0, 0, "YXZ"));
  const fwdScratch = useRef(new THREE.Vector3());
  const rightScratch = useRef(new THREE.Vector3());
  const upAxis = useRef(new THREE.Vector3(0, 1, 0));

  useEffect(() => {
    if (!enabled) return;
    needsInitRef.current = true;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      keysRef.current.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (disableRotate) return;
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      yawRef.current -= dx * 0.0042;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current - dy * 0.0032,
        -0.65,
        0.55
      );
    };
    const onPointerUp = () => {
      draggingRef.current = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [enabled, gl, disableRotate]);

  useFrame((state, rawDelta) => {
    if (!enabled) return;
    const cam = state.camera;

    if (needsInitRef.current) {
      needsInitRef.current = false;
      cam.position.set(
        THREE.MathUtils.clamp(cam.position.x, -12.4, 12.4),
        1.68,
        THREE.MathUtils.clamp(cam.position.z, -9.6, 9.4)
      );
      eulerScratch.current.setFromQuaternion(cam.quaternion, "YXZ");
      yawRef.current = eulerScratch.current.y;
      pitchRef.current = THREE.MathUtils.clamp(
        eulerScratch.current.x,
        -0.55,
        0.55
      );
    }

    const dt = Math.min(rawDelta, 0.05);
    const keys = keysRef.current;
    let forward = moveVectorRef.current.forward;
    let strafe = moveVectorRef.current.strafe;

    if (keys.has("KeyW") || keys.has("ArrowUp")) forward += 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) forward -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) strafe += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) strafe -= 1;

    eulerScratch.current.set(pitchRef.current, yawRef.current, 0, "YXZ");
    cam.quaternion.setFromEuler(eulerScratch.current);

    let nextX = cam.position.x;
    let nextZ = cam.position.z;

    if (forward !== 0 || strafe !== 0) {
      const speed = 4.6 * dt;
      fwdScratch.current
        .set(0, 0, -1)
        .applyAxisAngle(upAxis.current, yawRef.current)
        .normalize();
      rightScratch.current
        .set(1, 0, 0)
        .applyAxisAngle(upAxis.current, yawRef.current)
        .normalize();

      nextX += (fwdScratch.current.x * forward + rightScratch.current.x * strafe) * speed;
      nextZ += (fwdScratch.current.z * forward + rightScratch.current.z * strafe) * speed;
    }

    cam.position.set(
      THREE.MathUtils.clamp(nextX, -12.4, 12.4),
      1.68,
      THREE.MathUtils.clamp(nextZ, -9.6, 9.4)
    );
  });

  return null;
}

function sampleHeroScrollPose(t: number) {
  const s = THREE.MathUtils.clamp(t, 0, 1);
  const smooth = s * s * (3 - 2 * s);
  const arc = Math.sin(smooth * Math.PI * 1.05);
  return {
    px: arc * 3.1,
    py: smooth * 1.45,
    pz: smooth * -1.85,
    tx: arc * -0.9,
    ty: smooth * -0.55,
    tz: smooth * 2.6,
  };
}

function GymWorldDirector({
  chapterIndex,
  chapterNonce,
  navMode,
  wheelZoomEnabled,
  activeZone,
  activePreset,
  transitionNonce,
  showHotspots,
  reducedMotion,
  quality,
  isMobile,
  moveVectorRef,
  heroScrollProgressRef,
  onSelectZone,
}: Omit<UnifiedGymSceneProps, "isActive"> & { isMobile: boolean }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const orbitAnimatingRef = useRef(false);
  const desiredOrbitPos = useRef(
    new THREE.Vector3(
      ...(isMobile ? [0.15, 2.55, 9.2] : HERO_CHAPTERS[0].position)
    )
  );
  const desiredOrbitTarget = useRef(
    new THREE.Vector3(
      ...(isMobile ? [0, 1.35, -7.2] : HERO_CHAPTERS[0].target)
    )
  );
  const lastChapterIndex = useRef(chapterIndex);
  const lastTransitionNonce = useRef(transitionNonce);
  const smoothedScrollRef = useRef(0);

  useEffect(() => {
    const ch = HERO_CHAPTERS[chapterIndex] ?? HERO_CHAPTERS[0];
    if (chapterIndex !== lastChapterIndex.current || chapterNonce > 0) {
      lastChapterIndex.current = chapterIndex;
      desiredOrbitPos.current.set(...ch.position);
      desiredOrbitTarget.current.set(...ch.target);
      smoothedScrollRef.current = THREE.MathUtils.clamp(
        heroScrollProgressRef?.current ?? 0,
        0,
        1
      );
      orbitAnimatingRef.current = true;
    }
  }, [chapterIndex, chapterNonce, heroScrollProgressRef]);

  useEffect(() => {
    if (transitionNonce === lastTransitionNonce.current) return;
    lastTransitionNonce.current = transitionNonce;
    const preset =
      GYM_CONFIG.cameraPresets.find((p) => p.id === activePreset) ??
      GYM_CONFIG.cameraPresets[0];
    desiredOrbitPos.current.set(...preset.position);
    desiredOrbitTarget.current.set(...preset.target);
    smoothedScrollRef.current = THREE.MathUtils.clamp(
      heroScrollProgressRef?.current ?? 0,
      0,
      1
    );
    orbitAnimatingRef.current = true;
  }, [activePreset, transitionNonce, heroScrollProgressRef]);

  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const stopAuto = () => {
      orbitAnimatingRef.current = false;
    };
    ctrl.addEventListener("start", stopAuto);
    return () => ctrl.removeEventListener("start", stopAuto);
  }, [navMode]);

  useFrame((state, rawDelta) => {
    if (navMode !== "orbit" || !controlsRef.current) return;
    const dt = Math.min(rawDelta, 0.05);

    if (orbitAnimatingRef.current) {
      const alpha = reducedMotion ? 1 : 1 - Math.exp(-4.8 * dt);
      state.camera.position.lerp(desiredOrbitPos.current, alpha);
      controlsRef.current.target.lerp(desiredOrbitTarget.current, alpha);
      controlsRef.current.update();

      if (
        state.camera.position.distanceTo(desiredOrbitPos.current) < 0.06 &&
        controlsRef.current.target.distanceTo(desiredOrbitTarget.current) < 0.06
      ) {
        orbitAnimatingRef.current = false;
      }
      return;
    }

    // Incremental scroll-linked architectural fly-through across sticky hero stage (desktop only)
    if (!reducedMotion && !isMobile && heroScrollProgressRef) {
      const targetScroll = THREE.MathUtils.clamp(heroScrollProgressRef.current, 0, 1);
      const prevScroll = smoothedScrollRef.current;
      const nextScroll = THREE.MathUtils.lerp(
        prevScroll,
        targetScroll,
        1 - Math.exp(-9.5 * dt)
      );
      if (Math.abs(nextScroll - prevScroll) > 0.0001) {
        const a = sampleHeroScrollPose(prevScroll);
        const b = sampleHeroScrollPose(nextScroll);
        smoothedScrollRef.current = nextScroll;
        state.camera.position.x = THREE.MathUtils.clamp(
          state.camera.position.x + (b.px - a.px),
          -14.0,
          14.0
        );
        state.camera.position.y = THREE.MathUtils.clamp(
          state.camera.position.y + (b.py - a.py),
          1.2,
          19.5
        );
        state.camera.position.z = THREE.MathUtils.clamp(
          state.camera.position.z + (b.pz - a.pz),
          -9.5,
          24.0
        );
        controlsRef.current.target.x = THREE.MathUtils.clamp(
          controlsRef.current.target.x + (b.tx - a.tx),
          -12.0,
          12.0
        );
        controlsRef.current.target.y = THREE.MathUtils.clamp(
          controlsRef.current.target.y + (b.ty - a.ty),
          0.1,
          5.0
        );
        controlsRef.current.target.z = THREE.MathUtils.clamp(
          controlsRef.current.target.z + (b.tz - a.tz),
          -12.0,
          12.0
        );
        controlsRef.current.update();
      }
    }
  });

  const activeChapter = HERO_CHAPTERS[chapterIndex] ?? HERO_CHAPTERS[0];

  return (
    <>
      <color attach="background" args={["#08090b"]} />
      <fogExp2 attach="fog" args={["#08090b", 0.008]} />

      {/* Moody Architectural Black-and-Amber Studio Illumination */}
      <ambientLight intensity={0.28} />
      <hemisphereLight args={["#ffdfad", "#15171d", 0.42]} />
      <directionalLight
        position={[-6, 16, 12]}
        intensity={0.8}
        color="#ffe6bd"
        castShadow={quality !== "lite"}
        shadow-mapSize-width={quality === "high" ? 2048 : 1024}
        shadow-mapSize-height={quality === "high" ? 2048 : 1024}
        shadow-camera-near={2}
        shadow-camera-far={54}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0004}
      />

      {/* Warm Amber-Gold Overhead Ceiling Rectangle Pools & Spot Highlights */}
      <pointLight position={[0, 5.2, -3.5]} intensity={26} distance={22} color="#ffd588" />
      <pointLight position={[0, 5.2, 2.2]} intensity={24} distance={20} color="#ffe0a6" />
      <pointLight position={[-7.8, 4.9, -4.6]} intensity={24} distance={18} color="#ffd68a" />
      <pointLight position={[7.8, 4.9, -4.6]} intensity={24} distance={18} color="#ffdaa0" />
      <pointLight position={[-7.8, 4.9, 4.8]} intensity={22} distance={18} color="#ffe8be" />
      <pointLight position={[7.8, 4.9, 4.8]} intensity={22} distance={18} color="#ffdf9e" />
      <pointLight position={[1.2, 4.2, 3.4]} intensity={22} distance={14} color="#ffebc4" />
      <spotLight
        position={[0, 6.8, 16.5]}
        angle={0.65}
        penumbra={0.6}
        intensity={38}
        color="#ffebc2"
      />

      {/* Studio Reflection Environment Matching Concentric Amber LEDs & Mirrors */}
      <Environment resolution={quality === "high" ? 128 : 64}>
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#ffca66"
          scale={[18, 0.5, 1]}
          position={[0, 5.7, -5.8]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={3.0}
          color="#ffca66"
          scale={[18, 0.5, 1]}
          position={[0, 5.7, 5.2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ffe2a8"
          scale={[11, 0.45, 1]}
          position={[0, 5.7, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.25}
          color="#e8c85a"
          scale={[16, 0.4, 1]}
          position={[-13, 2.7, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.25}
          color="#e8c85a"
          scale={[16, 0.4, 1]}
          position={[13, 2.7, 0]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.0}
          color="#bcc6d6"
          scale={[18, 3.2, 1]}
          position={[0, 3.0, 10]}
          rotation={[0, Math.PI, 0]}
        />
      </Environment>

      <GymBuilding
        quality={quality}
        reducedMotion={reducedMotion}
        doorOpenProgress={activeChapter.doorsOpen ? 1 : 0}
      />

      {quality !== "lite" && <HumanPresence reducedMotion={reducedMotion} />}

      {!reducedMotion && quality !== "lite" && (
        <Sparkles
          count={quality === "high" ? 36 : 18}
          scale={[24, 5.2, 18]}
          size={1.2}
          speed={0.18}
          opacity={0.22}
          color="#f4ebb8"
          position={[0, 2.8, 0]}
        />
      )}

      {showHotspots &&
        GYM_CONFIG.zones.map((zone) => {
          const selected = zone.id === activeZone;
          return (
            <group key={zone.id} position={zone.hotspotPosition}>
              <mesh
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectZone(zone.id);
                }}
              >
                <sphereGeometry args={[selected ? 0.18 : 0.13, 18, 18]} />
                <meshStandardMaterial
                  color={selected ? "#efe08a" : "#e6d67a"}
                  emissive="#dfd72c"
                  emissiveIntensity={selected ? 1.8 : 0.85}
                />
              </mesh>
              <Html center distanceFactor={16} zIndexRange={[12, 0]}>
                <button
                  type="button"
                  onClick={() => onSelectZone(zone.id)}
                  className={`flex min-h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow-lg backdrop-blur-md transition-all ${selected
                    ? "border-[#efe08a] bg-[#e6d67a] text-black"
                    : "border-white/25 bg-black/65 text-zinc-100 hover:border-[#e6d67a] hover:text-[#e6d67a]"
                    }`}
                >
                  <span className="font-mono-tech text-[9px] opacity-80">{zone.code}</span>
                  <span>{zone.shortLabel}</span>
                </button>
              </Html>
            </group>
          );
        })}

      {navMode === "orbit" && (
        <OrbitControls
          ref={controlsRef}
          makeDefault
          target={isMobile ? [0, 1.35, -7.2] : HERO_CHAPTERS[0].target}
          enableDamping
          dampingFactor={0.07}
          enableRotate={!isMobile}
          enableZoom={isMobile ? false : wheelZoomEnabled}
          enablePan={!isMobile}
          panSpeed={0.65}
          rotateSpeed={0.72}
          zoomSpeed={0.85}
          minDistance={3.0}
          maxDistance={32}
          minPolarAngle={0.18}
          maxPolarAngle={Math.PI / 2 - 0.05}
        />
      )}

      <FirstPersonController
        enabled={navMode === "first-person"}
        disableRotate={isMobile}
        moveVectorRef={moveVectorRef}
      />

      <PostEffects quality={quality} />
    </>
  );
}

export default function UnifiedGymScene(props: UnifiedGymSceneProps) {
  const isMobile = useIsMobile();

  return (
    <Canvas
      key={isMobile ? "mobile" : "desktop"}
      shadows={props.quality === "lite" ? false : "percentage"}
      dpr={getAdaptiveDpr(props.quality, isMobile)}
      frameloop={props.isActive ? "always" : "never"}
      camera={{
        position: isMobile ? [0.15, 2.55, 9.2] : HERO_CHAPTERS[0].position,
        fov: isMobile ? 64 : 44,
        near: 0.1,
        far: 95,
      }}
      gl={{
        antialias: props.quality !== "lite",
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      className={`h-full w-full ${
        !props.wheelZoomEnabled && props.navMode === "orbit"
          ? "canvas-touch-pan-y"
          : "touch-none"
      }`}
    >
      <GymWorldDirector
        chapterIndex={props.chapterIndex}
        chapterNonce={props.chapterNonce}
        navMode={props.navMode}
        wheelZoomEnabled={props.wheelZoomEnabled}
        activeZone={props.activeZone}
        activePreset={props.activePreset}
        transitionNonce={props.transitionNonce}
        showHotspots={props.showHotspots}
        reducedMotion={props.reducedMotion}
        quality={props.quality}
        isMobile={isMobile}
        moveVectorRef={props.moveVectorRef}
        heroScrollProgressRef={props.heroScrollProgressRef}
        onSelectZone={props.onSelectZone}
      />
    </Canvas>
  );
}
