"use client";

import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GYM_CONFIG } from "@/data/gym-config";
import type { RenderQuality } from "@/lib/webgl";
import {
  createGymTextureSet,
  disposeGymTextureSet,
} from "@/components/three/textures";
import {
  AdjustableBenchModel,
  CableCrossoverModel,
  ChestPressModel,
  LatPulldownModel,
  LegExtensionModel,
  LegPressModel,
  SeatedRowModel,
  ShoulderPressModel,
  SmithMachineModel,
  SquatRackModel,
} from "@/components/three/equipment/StrengthMachines";
import {
  DumbbellRackTieredModel,
  EZCurlRackModel,
  FlatBenchModel,
  InclineBarbellBenchModel,
  LiftingPlatformModel,
  PlateTreeModel,
} from "@/components/three/equipment/FreeWeightsZone";
import {
  EllipticalModel,
  ExerciseBikeModel,
  FunctionalRigAndTurfModel,
  KettlebellRackModel,
  TreadmillModel,
  WorkoutMatModel,
} from "@/components/three/equipment/CardioAndFunctional";
import { FRAME_STEEL_MAT } from "@/components/three/equipment/shared";
import {
  GymArchitecturalShell,
  createInterlockingRubberTileTextures,
} from "@/components/three/GymArchitecturalShell";
import { NorthFeatureWall } from "@/components/three/NorthFeatureWall";

interface GymBuildingProps {
  quality: RenderQuality;
  reducedMotion: boolean;
  doorOpenProgress: number;
}

const EQUIPMENT_SCALE = 1.14;

export function GymBuilding({
  quality,
  reducedMotion,
  doorOpenProgress,
}: GymBuildingProps) {
  const textures = useMemo(() => createGymTextureSet(), []);
  const tileTextures = useMemo(() => createInterlockingRubberTileTextures(), []);
  const [logoTex, setLogoTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    new THREE.TextureLoader().load(
      GYM_CONFIG.brand.logoPngPath,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setLogoTex(tex);
      },
      undefined,
      () => {}
    );
    return () => {
      active = false;
      disposeGymTextureSet(textures);
      tileTextures.albedo?.dispose();
      tileTextures.bump?.dispose();
    };
  }, [textures, tileTextures]);

  useEffect(() => {
    return () => {
      logoTex?.dispose();
    };
  }, [logoTex]);

  const doorSlide = THREE.MathUtils.clamp(doorOpenProgress, 0, 1) * 1.9;

  return (
    <group>
      {/* ================================================================= */}
      {/* EXTERIOR URBAN GROUND, CONCRETE STEPS & COMMERCIAL FACADE         */}
      {/* ================================================================= */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.46, 22]} receiveShadow>
        <planeGeometry args={[72, 28]} />
        <meshStandardMaterial color="#1d2026" roughness={0.9} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.34, 16.5]} receiveShadow>
        <boxGeometry args={[32, 0.24, 11]} />
        <meshStandardMaterial
          map={textures.concreteAlbedo ?? undefined}
          bumpMap={textures.concreteBump ?? undefined}
          bumpScale={0.015}
          color="#6c7078"
          roughness={0.82}
          metalness={0.05}
        />
      </mesh>
      {[
        { z: 12.6, y: -0.26, d: 1.5, w: 9.2 },
        { z: 12.0, y: -0.14, d: 1.2, w: 8.6 },
        { z: 11.4, y: -0.04, d: 0.9, w: 8.0 },
      ].map((step, idx) => (
        <group key={idx} position={[0, step.y, step.z]}>
          <mesh receiveShadow castShadow>
            <boxGeometry args={[step.w, 0.14, step.d]} />
            <meshStandardMaterial
              map={textures.concreteAlbedo ?? undefined}
              color="#787c84"
              roughness={0.78}
            />
          </mesh>
          <mesh position={[0, 0.068, step.d / 2 - 0.02]}>
            <boxGeometry args={[step.w - 0.1, 0.012, 0.04]} />
            <meshStandardMaterial
              color="#dfd72c"
              emissive="#dfd72c"
              emissiveIntensity={0.45}
            />
          </mesh>
        </group>
      ))}

      {[-3.2, 3.2].map((bx) => (
        <group key={`bollard-${bx}`}>
          {[14.2, 17.5].map((bz) => (
            <group key={bz} position={[bx, -0.22, bz]}>
              <mesh position={[0, 0.36, 0]} castShadow>
                <cylinderGeometry args={[0.075, 0.085, 0.72, 14]} />
                <meshStandardMaterial {...FRAME_STEEL_MAT} />
              </mesh>
              <mesh position={[0, 0.65, 0]}>
                <cylinderGeometry args={[0.078, 0.078, 0.06, 14]} />
                <meshStandardMaterial
                  color="#dfd72c"
                  emissive="#dfd72c"
                  emissiveIntensity={1.5}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {[-6.2, 6.2].map((px) => (
        <group key={`planter-${px}`} position={[px, -0.05, 12.1]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.4, 0.5, 0.95]} />
            <meshStandardMaterial
              map={textures.concreteAlbedo ?? undefined}
              color="#585c64"
              roughness={0.82}
            />
          </mesh>
          {[-0.6, 0, 0.6].map((ox, i) => (
            <mesh key={i} position={[ox, 0.42, 0]}>
              <dodecahedronGeometry args={[0.32, 1]} />
              <meshStandardMaterial color="#273a28" roughness={0.88} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Commercial Storefront Wall (z = 11.0) */}
      <group position={[0, 0, 11.0]}>
        <mesh position={[-9.2, 3.3, 0]} receiveShadow>
          <boxGeometry args={[10.0, 6.6, 0.48]} />
          <meshStandardMaterial
            map={textures.claddingAlbedo ?? undefined}
            bumpMap={textures.claddingBump ?? undefined}
            bumpScale={0.02}
            color="#2c3038"
            metalness={0.68}
            roughness={0.42}
          />
        </mesh>
        <mesh position={[9.2, 3.3, 0]} receiveShadow>
          <boxGeometry args={[10.0, 6.6, 0.48]} />
          <meshStandardMaterial
            map={textures.claddingAlbedo ?? undefined}
            bumpMap={textures.claddingBump ?? undefined}
            bumpScale={0.02}
            color="#2c3038"
            metalness={0.68}
            roughness={0.42}
          />
        </mesh>

        {[-3.3, 3.3].map((gx, idx) => (
          <group key={idx} position={[gx, 1.95, 0]}>
            <mesh>
              <boxGeometry args={[1.65, 3.85, 0.08]} />
              <meshStandardMaterial
                color="#1c232e"
                transparent
                opacity={0.3}
                metalness={0.7}
                roughness={0.08}
              />
            </mesh>
            <mesh position={[0, 1.92, 0]}>
              <boxGeometry args={[1.76, 0.1, 0.14]} />
              <meshStandardMaterial {...FRAME_STEEL_MAT} />
            </mesh>
            <mesh position={[0, -1.92, 0]}>
              <boxGeometry args={[1.76, 0.1, 0.14]} />
              <meshStandardMaterial {...FRAME_STEEL_MAT} />
            </mesh>
          </group>
        ))}

        <mesh position={[0, 5.2, 0.05]}>
          <boxGeometry args={[8.4, 2.8, 0.56]} />
          <meshStandardMaterial
            map={textures.concreteAlbedo ?? undefined}
            color="#4c5058"
            roughness={0.68}
            metalness={0.25}
          />
        </mesh>

        <mesh position={[0, 3.92, 1.15]}>
          <boxGeometry args={[8.8, 0.24, 2.3]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
        <mesh position={[0, 3.82, 2.27]}>
          <boxGeometry args={[8.6, 0.055, 0.06]} />
          <meshStandardMaterial
            color="#dfd72c"
            emissive="#dfd72c"
            emissiveIntensity={1.6}
          />
        </mesh>

        {/* Exterior Illuminated BODY TECH GYM Circular Signage */}
        <group position={[0, 5.25, 0.42]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[1.18, 1.18, 0.16, 48]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
          <mesh position={[0, 0, 0.07]}>
            <torusGeometry args={[1.14, 0.04, 16, 64]} />
            <meshStandardMaterial
              color="#dfd72c"
              emissive="#e8ef3d"
              emissiveIntensity={1.8}
            />
          </mesh>
          {logoTex && (
            <mesh position={[0, 0, 0.092]}>
              <circleGeometry args={[1.07, 48]} />
              <meshBasicMaterial map={logoTex} transparent />
            </mesh>
          )}
        </group>

        {/* Automatic Sliding Double Glass Entrance Doors */}
        <group position={[0, 1.88, 0.06]}>
          <mesh position={[0, 1.94, 0.05]}>
            <boxGeometry args={[4.4, 0.16, 0.2]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
          <mesh position={[-1.02 - doorSlide, 0, 0]}>
            <boxGeometry args={[2.0, 3.7, 0.07]} />
            <meshStandardMaterial
              color="#1b232e"
              transparent
              opacity={0.32}
              metalness={0.65}
              roughness={0.08}
            />
          </mesh>
          <mesh position={[-0.12 - doorSlide, -0.1, 0.06]}>
            <cylinderGeometry args={[0.018, 0.018, 1.05, 10]} />
            <meshStandardMaterial
              color="#dfd72c"
              emissive="#dfd72c"
              emissiveIntensity={0.65}
            />
          </mesh>

          <mesh position={[1.02 + doorSlide, 0, 0]}>
            <boxGeometry args={[2.0, 3.7, 0.07]} />
            <meshStandardMaterial
              color="#1b232e"
              transparent
              opacity={0.32}
              metalness={0.65}
              roughness={0.08}
            />
          </mesh>
          <mesh position={[0.12 + doorSlide, -0.1, 0.06]}>
            <cylinderGeometry args={[0.018, 0.018, 1.05, 10]} />
            <meshStandardMaterial
              color="#dfd72c"
              emissive="#dfd72c"
              emissiveIntensity={0.65}
            />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* COMPLETE ARCHITECTURAL INTERIOR (28m x 22m x 6.4m)                */}
      {/* Concrete Perimeter Apron + Inset EPDM Rubber Floor + Natural Oak  */}
      {/* ================================================================= */}
      {/* Outer Smooth Architectural Concrete Apron Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.008, 0]} receiveShadow>
        <planeGeometry args={[28, 22]} />
        <meshStandardMaterial
          map={textures.concreteAlbedo ?? undefined}
          bumpMap={textures.concreteBump ?? undefined}
          bumpScale={0.006}
          color="#676b73"
          roughness={0.68}
          metalness={0.12}
        />
      </mesh>
      {/* Inset Interlocking Square Matte Black EPDM Rubber Tiles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.4]} receiveShadow>
        <planeGeometry args={[24.4, 18.2]} />
        <meshStandardMaterial
          map={tileTextures.albedo ?? textures.rubberAlbedo ?? undefined}
          bumpMap={tileTextures.bump ?? textures.rubberBump ?? undefined}
          bumpScale={0.035}
          color="#2c3038"
          roughness={0.48}
          metalness={0.18}
        />
      </mesh>

      {/* Natural Maple/Oak Inlay Deck Under Squat & Smith Machine Bay */}
      <mesh position={[-10.6, 0.012, -5.6]} receiveShadow>
        <boxGeometry args={[3.4, 0.024, 7.6]} />
        <meshStandardMaterial
          map={textures.woodAlbedo ?? undefined}
          color="#cbb08b"
          roughness={0.52}
          metalness={0.04}
        />
      </mesh>

      {/* Replicated BODY-TECH North Feature Wall (Planks, 4x5 Circular Mirrors, I ♥ BODY-TECH Slats, Arched Mirror) */}
      <NorthFeatureWall textures={textures} quality={quality} />

      {/* Moody Black Coffered Ceiling, Concentric Amber-Gold LED Rectangles, Spotlights, Wrap Mirrors, AC & Wall Fan */}
      <GymArchitecturalShell
        textures={textures}
        quality={quality}
        reducedMotion={reducedMotion}
      />

      {/* West Wall Backlit BODY TECH GYM Circular Logo */}
      <group position={[-13.68, 3.85, -5.8]} rotation={[0, Math.PI / 2, 0]} scale={0.82}>
        <mesh>
          <torusGeometry args={[1.42, 0.045, 16, 64]} />
          <meshStandardMaterial
            color="#dfd72c"
            emissive="#dfd72c"
            emissiveIntensity={1.4}
          />
        </mesh>
        {logoTex && (
          <mesh position={[0, 0, 0.02]}>
            <circleGeometry args={[1.35, 48]} />
            <meshBasicMaterial map={logoTex} transparent />
          </mesh>
        )}
      </group>

      {/* ================================================================= */}
      {/* ZONE 01: STRENGTH TRAINING (10 COMPLETE MACHINES)                 */}
      {/* ================================================================= */}
      <SquatRackModel position={[-10.8, 0, -7.8]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} textures={textures} />
      <SmithMachineModel position={[-10.8, 0, -3.8]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} textures={textures} />
      <AdjustableBenchModel position={[-9.2, 0, -3.8]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} textures={textures} />
      <CableCrossoverModel position={[-6.8, 0, -8.8]} rotationY={0} scale={EQUIPMENT_SCALE} textures={textures} />
      <LatPulldownModel position={[-4.4, 0, -5.0]} rotationY={-Math.PI / 2} scale={EQUIPMENT_SCALE} textures={textures} />
      <SeatedRowModel position={[-4.4, 0, -2.2]} rotationY={-Math.PI / 2} scale={EQUIPMENT_SCALE} textures={textures} />
      <ChestPressModel position={[-7.6, 0, -5.2]} rotationY={0} scale={EQUIPMENT_SCALE} textures={textures} />
      <ShoulderPressModel position={[-7.6, 0, -2.4]} rotationY={0} scale={EQUIPMENT_SCALE} textures={textures} />
      <LegPressModel position={[-11.2, 0, -0.2]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} textures={textures} />
      <LegExtensionModel position={[-7.6, 0, 0.2]} rotationY={0} scale={EQUIPMENT_SCALE} textures={textures} />

      {/* ================================================================= */}
      {/* ZONE 02: FREE WEIGHTS BAY                                         */}
      {/* ================================================================= */}
      <DumbbellRackTieredModel position={[12.4, 0, -7.4]} rotationY={-Math.PI / 2} scale={EQUIPMENT_SCALE} />
      <DumbbellRackTieredModel position={[12.4, 0, -3.4]} rotationY={-Math.PI / 2} scale={EQUIPMENT_SCALE} heavy />
      <FlatBenchModel position={[9.4, 0, -7.6]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} textures={textures} />
      <FlatBenchModel position={[9.4, 0, -4.8]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} textures={textures} />
      <AdjustableBenchModel position={[9.4, 0, -2.1]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} textures={textures} />
      <InclineBarbellBenchModel position={[5.6, 0, -7.6]} rotationY={0} scale={EQUIPMENT_SCALE} textures={textures} />
      <EZCurlRackModel position={[5.8, 0, -4.2]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} />
      <PlateTreeModel position={[5.6, 0, -1.4]} scale={EQUIPMENT_SCALE} />
      <PlateTreeModel position={[12.3, 0, -0.1]} scale={EQUIPMENT_SCALE} />

      {/* ================================================================= */}
      {/* ZONE 03: CARDIO ZONE                                              */}
      {/* ================================================================= */}
      <TreadmillModel position={[-11.5, 0, 3.6]} rotationY={-Math.PI / 2} scale={EQUIPMENT_SCALE} />
      <TreadmillModel position={[-11.5, 0, 5.6]} rotationY={-Math.PI / 2} scale={EQUIPMENT_SCALE} />
      <TreadmillModel position={[-11.5, 0, 7.6]} rotationY={-Math.PI / 2} scale={EQUIPMENT_SCALE} />
      <TreadmillModel position={[3.4, 0, 1.8]} rotationY={-Math.PI / 2} scale={EQUIPMENT_SCALE} />
      <TreadmillModel position={[3.4, 0, 3.6]} rotationY={-Math.PI / 2} scale={EQUIPMENT_SCALE} />
      <ExerciseBikeModel position={[-7.4, 0, 4.0]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} />
      <ExerciseBikeModel position={[-7.4, 0, 5.9]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} />
      <EllipticalModel position={[-7.4, 0, 8.2]} rotationY={Math.PI} scale={EQUIPMENT_SCALE} />
      <EllipticalModel position={[-5.4, 0, 8.2]} rotationY={Math.PI} scale={EQUIPMENT_SCALE} />

      {/* ================================================================= */}
      {/* ZONE 04: FUNCTIONAL TRAINING ZONE                                 */}
      {/* ================================================================= */}
      <FunctionalRigAndTurfModel
        position={[10.4, 0, 5.4]}
        rotationY={0}
        scale={1.06}
        turfAlbedo={textures.turfAlbedo}
      />
      <KettlebellRackModel position={[7.2, 0, 3.6]} rotationY={Math.PI / 2} scale={EQUIPMENT_SCALE} />

      {/* ================================================================= */}
      {/* ZONE 05: GENERAL WORKOUT FLOOR                                    */}
      {/* ================================================================= */}
      <LiftingPlatformModel position={[0, 0, -3.2]} scale={EQUIPMENT_SCALE} textures={textures} />
      <LiftingPlatformModel position={[0, 0, -7.0]} scale={EQUIPMENT_SCALE} textures={textures} />
      {/* Center Floor Inlaid BODY TECH GYM Circular Medallion */}
      {logoTex && (
        <group position={[0, 0.008, 1.15]} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh receiveShadow>
            <circleGeometry args={[1.4, 64]} />
            <meshStandardMaterial
              map={logoTex}
              transparent
              roughness={0.62}
              metalness={0.08}
            />
          </mesh>
          <mesh position={[0, 0, 0.001]} receiveShadow>
            <ringGeometry args={[1.4, 1.46, 64]} />
            <meshStandardMaterial
              color="#dfd72c"
              roughness={0.48}
              metalness={0.18}
            />
          </mesh>
        </group>
      )}
      <WorkoutMatModel position={[-3.2, 0, 2.2]} />
      <WorkoutMatModel position={[-3.2, 0, 5.0]} />
    </group>
  );
}
