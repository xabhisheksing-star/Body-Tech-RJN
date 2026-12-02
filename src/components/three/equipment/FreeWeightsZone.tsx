"use client";

import * as THREE from "three";
import {
  CHROME_MAT,
  DARK_CAST_MAT,
  DumbbellPiece,
  EZCurlBar,
  FRAME_STEEL_MAT,
  OlympicBarbell,
  OlympicPlate,
  RUBBER_GRIP_MAT,
  UpholsteredPad,
  YELLOW_ACCENT_MAT,
} from "@/components/three/equipment/shared";

interface FreeWeightsProps {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  textures?: {
    leatherBump?: THREE.Texture | null;
    knurlBump?: THREE.Texture | null;
    woodAlbedo?: THREE.Texture | null;
  };
}

export function DumbbellRackTieredModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  heavy = false,
}: FreeWeightsProps & { heavy?: boolean }) {
  const slots = [-1.25, -0.89, -0.53, -0.17, 0.19, 0.55, 0.91, 1.25];
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Steel Legs */}
      {[-1.35, 0, 1.35].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <boxGeometry args={[0.09, 0.06, 0.62]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
          <mesh position={[0, 0.45, -0.14]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.075, 0.88, 0.075]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
        </group>
      ))}
      {/* Two Angled Tray Shelves */}
      <mesh position={[0, 0.46, 0.1]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[2.95, 0.055, 0.3]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
      <mesh position={[0, 0.86, -0.06]} rotation={[0.25, 0, 0]} castShadow>
        <boxGeometry args={[2.95, 0.055, 0.28]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
      <mesh position={[0, 0.89, -0.19]}>
        <boxGeometry args={[2.95, 0.02, 0.02]} />
        <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
      </mesh>

      {/* Graduated Dumbbells across both tiers */}
      {slots.map((x, idx) => {
        const base = heavy ? 0.076 : 0.054;
        const topR = base + idx * 0.004;
        const botR = base + 0.022 + idx * 0.0045;
        return (
          <group key={x}>
            <DumbbellPiece position={[x, 0.95, -0.05]} headRadius={topR} handleWidth={0.14} />
            <DumbbellPiece position={[x, 0.55, 0.1]} headRadius={botR} handleWidth={0.15} />
          </group>
        );
      })}
    </group>
  );
}

export function FlatBenchModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: FreeWeightsProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {[-0.48, 0.48].map((z, idx) => (
        <mesh key={idx} position={[0, 0.03, z]} castShadow>
          <boxGeometry args={[0.46, 0.05, 0.07]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[0.07, 0.07, 0.96]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {[-0.42, 0.42].map((z, idx) => (
        <mesh key={idx} position={[0, 0.23, z]} castShadow>
          <boxGeometry args={[0.07, 0.36, 0.07]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      <UpholsteredPad
        position={[0, 0.44, 0]}
        size={[0.31, 0.075, 1.18]}
        bumpMap={textures?.leatherBump}
      />
    </group>
  );
}

export function InclineBarbellBenchModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: FreeWeightsProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Wide Base Frame */}
      {[-0.56, 0.56].map((x, idx) => (
        <mesh key={idx} position={[x, 0.038, 0]} castShadow>
          <boxGeometry args={[0.075, 0.075, 1.56]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      <mesh position={[0, 0.038, -0.6]} castShadow>
        <boxGeometry args={[1.18, 0.075, 0.08]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Barbell Catch Uprights */}
      {[-0.56, 0.56].map((x, idx) => (
        <mesh key={idx} position={[x, 0.72, -0.52]} castShadow>
          <boxGeometry args={[0.075, 1.38, 0.075]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      {/* Incline Bench */}
      <UpholsteredPad
        position={[0, 0.44, 0.35]}
        size={[0.32, 0.07, 0.34]}
        bumpMap={textures?.leatherBump}
      />
      <UpholsteredPad
        position={[0, 0.68, -0.18]}
        rotation={[0.56, 0, 0]}
        size={[0.31, 0.075, 0.82]}
        bumpMap={textures?.leatherBump}
      />
      <OlympicBarbell
        position={[0, 1.24, -0.49]}
        plateCountPerSide={1}
        knurlBump={textures?.knurlBump}
      />
    </group>
  );
}

export function PlateTreeModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: FreeWeightsProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.07, 0.62]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Pyramid Post */}
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[0.08, 1.15, 0.08]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* 6 Weight Horns Loaded with 20/15/10/5kg Plates */}
      {[
        { x: -0.22, y: 0.36, r: 0.22, yellow: true },
        { x: 0.22, y: 0.36, r: 0.22, yellow: true },
        { x: -0.2, y: 0.7, r: 0.185, yellow: false },
        { x: 0.2, y: 0.7, r: 0.185, yellow: false },
        { x: -0.18, y: 1.0, r: 0.14, yellow: false },
        { x: 0.18, y: 1.0, r: 0.14, yellow: false },
      ].map((horn, idx) => (
        <group key={idx} position={[horn.x, horn.y, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, 0.34, 12]} />
            <meshStandardMaterial {...CHROME_MAT} />
          </mesh>
          <OlympicPlate
            position={[horn.x < 0 ? -0.05 : 0.05, 0, 0]}
            radius={horn.r}
            thickness={0.044}
            accentYellow={horn.yellow}
          />
          <OlympicPlate
            position={[horn.x < 0 ? -0.11 : 0.11, 0, 0]}
            radius={horn.r}
            thickness={0.044}
          />
        </group>
      ))}
    </group>
  );
}

export function EZCurlRackModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: FreeWeightsProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {[-0.36, 0.36].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <boxGeometry args={[0.08, 0.06, 0.65]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
          <mesh position={[0, 0.6, -0.05]} rotation={[-0.22, 0, 0]} castShadow>
            <boxGeometry args={[0.07, 1.18, 0.07]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
        </group>
      ))}
      <EZCurlBar position={[0, 0.58, 0.08]} plateRadius={0.145} />
      <EZCurlBar position={[0, 0.96, -0.02]} plateRadius={0.125} />
    </group>
  );
}

export function LiftingPlatformModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: FreeWeightsProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Heavy Rubber Side Mats */}
      {[-1.12, 1.12].map((x, idx) => (
        <mesh key={idx} position={[x, 0.035, 0]} receiveShadow>
          <boxGeometry args={[0.96, 0.07, 2.3]} />
          <meshStandardMaterial {...RUBBER_GRIP_MAT} />
        </mesh>
      ))}
      {/* Natural Oak Center Deck */}
      <mesh position={[0, 0.035, 0]} receiveShadow>
        <boxGeometry args={[1.28, 0.07, 2.3]} />
        <meshStandardMaterial
          map={textures?.woodAlbedo ?? undefined}
          color="#cbb08b"
          roughness={0.5}
          metalness={0.04}
        />
      </mesh>
      {/* Steel Perimeter Trim & Subtle Yellow Border */}
      <mesh position={[0, 0.036, 1.17]}>
        <boxGeometry args={[3.26, 0.072, 0.04]} />
        <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
      </mesh>
      <mesh position={[0, 0.036, -1.17]}>
        <boxGeometry args={[3.26, 0.072, 0.04]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Loaded Deadlift Olympic Barbell resting on platform */}
      <OlympicBarbell
        position={[0, 0.295, 0.25]}
        plateCountPerSide={2}
        knurlBump={textures?.knurlBump}
      />
    </group>
  );
}
