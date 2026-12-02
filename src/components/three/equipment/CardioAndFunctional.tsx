"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  CHROME_MAT,
  DARK_CAST_MAT,
  FRAME_STEEL_MAT,
  OlympicPlate,
  RUBBER_GRIP_MAT,
  YELLOW_ACCENT_MAT,
} from "@/components/three/equipment/shared";

interface CardioFunctionalProps {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  turfAlbedo?: THREE.Texture | null;
}

function createTreadmillDisplayTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 208;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#0b0e14";
  ctx.fillRect(0, 0, 512, 208);

  // Outer sleek yellow console border
  ctx.strokeStyle = "rgba(223, 215, 44, 0.65)";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 188);

  // Subtle top metric bar
  ctx.fillStyle = "rgba(223, 215, 44, 0.16)";
  ctx.fillRect(22, 22, 468, 26);
  ctx.fillStyle = "#c9ced6";
  ctx.font = "bold 14px monospace";
  ctx.textAlign = "left";
  ctx.fillText("SPEED 0.0", 34, 40);
  ctx.textAlign = "right";
  ctx.fillText("INCLINE 2%", 478, 40);

  // Bold BODY TECH branding on main LED screen
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#dfd72c";
  ctx.font = "900 56px Impact, 'Arial Narrow', sans-serif";
  ctx.fillText("BODY TECH", 256, 108);

  // Bottom bar
  ctx.fillStyle = "#9da4b0";
  ctx.font = "bold 13px monospace";
  ctx.fillText("RAJNANDGAON · PERFORMANCE", 256, 168);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function TreadmillModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: CardioFunctionalProps) {
  const displayTex = useMemo(() => createTreadmillDisplayTexture(), []);

  useEffect(() => {
    return () => {
      displayTex?.dispose();
    };
  }, [displayTex]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Main Sloped Running Deck */}
      <mesh position={[0, 0.14, 0.08]} rotation={[-0.06, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.13, 1.98]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Textured Running Belt */}
      <mesh position={[0, 0.21, 0.1]} rotation={[-0.06, 0, 0]} receiveShadow>
        <boxGeometry args={[0.62, 0.015, 1.72]} />
        <meshStandardMaterial color="#0b0c0f" roughness={0.92} metalness={0.08} />
      </mesh>
      {/* Front Motor Hood */}
      <mesh position={[0, 0.21, -0.82]} castShadow>
        <boxGeometry args={[0.88, 0.22, 0.36]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
      {/* Dual Console Uprights */}
      {[-0.41, 0.41].map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 0.72, -0.78]} rotation={[-0.16, 0, 0]} castShadow>
            <boxGeometry args={[0.065, 1.14, 0.09]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
          {/* Side Grab Rails */}
          <mesh position={[x, 0.94, -0.35]} rotation={[0.18, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.85, 12]} />
            <meshStandardMaterial {...RUBBER_GRIP_MAT} />
          </mesh>
        </group>
      ))}
      {/* Console Housing & Illuminated BODY TECH LED Screen */}
      <mesh position={[0, 1.24, -0.86]} rotation={[-0.45, 0, 0]} castShadow>
        <boxGeometry args={[0.88, 0.44, 0.11]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
      <mesh position={[0, 1.25, -0.798]} rotation={[-0.45, 0, 0]}>
        <planeGeometry args={[0.64, 0.26]} />
        <meshStandardMaterial
          map={displayTex ?? undefined}
          emissiveMap={displayTex ?? undefined}
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={0.85}
          roughness={0.22}
        />
      </mesh>
    </group>
  );
}

export function ExerciseBikeModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: CardioFunctionalProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Base Stabilizer Feet */}
      {[-0.42, 0.42].map((z, idx) => (
        <mesh key={idx} position={[0, 0.03, z]} castShadow>
          <boxGeometry args={[0.56, 0.055, 0.07]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      <mesh position={[0, 0.14, 0]} castShadow>
        <boxGeometry args={[0.1, 0.12, 0.88]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Heavy Front Flywheel */}
      <mesh position={[0, 0.48, -0.34]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.07, 28]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
      <mesh position={[0, 0.48, -0.34]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.245, 0.245, 0.02, 28, 1, true]} />
        <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
      </mesh>
      {/* Seat Post & Ergonomic Saddle */}
      <mesh position={[0, 0.62, 0.28]} rotation={[-0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.055, 0.72, 0.055]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <mesh position={[0, 0.98, 0.34]} castShadow>
        <boxGeometry args={[0.16, 0.06, 0.26]} />
        <meshStandardMaterial {...RUBBER_GRIP_MAT} />
      </mesh>
      {/* Handlebar Stem & Aero Bars */}
      <mesh position={[0, 0.68, -0.26]} rotation={[0.2, 0, 0]} castShadow>
        <boxGeometry args={[0.055, 0.76, 0.055]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <mesh position={[0, 1.04, -0.32]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.44, 12]} />
        <meshStandardMaterial {...RUBBER_GRIP_MAT} />
      </mesh>
    </group>
  );
}

export function EllipticalModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: CardioFunctionalProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Floor Base */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.08, 1.78]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Front Drive Flywheel Drum */}
      <mesh position={[0, 0.36, -0.62]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.32, 24]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
      {/* Twin Stride Arms & Pedals */}
      {[-0.26, 0.26].map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 0.24, 0.14]} rotation={[idx === 0 ? 0.12 : -0.1, 0, 0]}>
            <boxGeometry args={[0.045, 0.05, 1.25]} />
            <meshStandardMaterial {...CHROME_MAT} />
          </mesh>
          <mesh position={[x, 0.28, 0.35]} castShadow>
            <boxGeometry args={[0.16, 0.04, 0.36]} />
            <meshStandardMaterial {...RUBBER_GRIP_MAT} />
          </mesh>
          {/* Moving Upper Handlebar Poles */}
          <mesh position={[x, 1.05, -0.45]} rotation={[idx === 0 ? -0.15 : 0.15, 0, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 1.2, 12]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
        </group>
      ))}
      {/* Center Console Mast */}
      <mesh position={[0, 0.88, -0.58]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.09, 1.18, 0.1]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <mesh position={[0, 1.44, -0.66]} rotation={[-0.4, 0, 0]}>
        <boxGeometry args={[0.42, 0.26, 0.07]} />
        <meshStandardMaterial color="#131820" emissive="#dfd72c" emissiveIntensity={0.65} />
      </mesh>
    </group>
  );
}

export function KettlebellRackModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: CardioFunctionalProps) {
  const cols = [-0.6, -0.2, 0.2, 0.6];
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {[-0.72, 0.72].map((x, idx) => (
        <mesh key={idx} position={[x, 0.42, 0]} castShadow>
          <boxGeometry args={[0.07, 0.84, 0.48]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      <mesh position={[0, 0.36, 0]} castShadow>
        <boxGeometry args={[1.52, 0.05, 0.46]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
      <mesh position={[0, 0.76, -0.05]} castShadow>
        <boxGeometry args={[1.52, 0.05, 0.38]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
      {cols.map((x, idx) => {
        const r = 0.085 + idx * 0.012;
        return (
          <group key={x}>
            <group position={[x, 0.79 + r, -0.05]}>
              <mesh castShadow>
                <sphereGeometry args={[r, 16, 16]} />
                <meshStandardMaterial {...RUBBER_GRIP_MAT} />
              </mesh>
              <mesh position={[0, r * 0.92, 0]}>
                <torusGeometry args={[r * 0.62, 0.015, 10, 18, Math.PI]} />
                <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
              </mesh>
            </group>
            <group position={[x, 0.39 + r * 1.15, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[r * 1.15, 16, 16]} />
                <meshStandardMaterial {...RUBBER_GRIP_MAT} />
              </mesh>
              <mesh position={[0, r * 1.05, 0]}>
                <torusGeometry args={[r * 0.68, 0.017, 10, 18, Math.PI]} />
                <meshStandardMaterial {...CHROME_MAT} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

export function FunctionalRigAndTurfModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  turfAlbedo,
}: CardioFunctionalProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* High-Traction Sprint Turf Strip (3.6m x 7.4m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[3.6, 7.4]} />
        <meshStandardMaterial
          map={turfAlbedo ?? undefined}
          color="#1e241f"
          roughness={0.95}
          metalness={0.02}
        />
      </mesh>

      {/* Prowler Push Sled */}
      <group position={[0, 0, 1.8]}>
        <mesh position={[0, 0.07, 0]} castShadow>
          <boxGeometry args={[0.96, 0.08, 1.08]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
        {[-0.36, 0.36].map((x, idx) => (
          <mesh key={idx} position={[x, 0.56, -0.34]} castShadow>
            <cylinderGeometry args={[0.026, 0.026, 0.96, 12]} />
            <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
          </mesh>
        ))}
        <mesh position={[0, 0.25, 0.08]}>
          <cylinderGeometry args={[0.024, 0.024, 0.34, 12]} />
          <meshStandardMaterial {...CHROME_MAT} />
        </mesh>
        <OlympicPlate
          position={[0, 0.18, 0.08]}
          rotation={[0, 0, 0]}
          radius={0.22}
          thickness={0.05}
          accentYellow
        />
      </group>

      {/* 3-Height Plyometric Jump Box Stack */}
      <group position={[-2.6, 0, -1.6]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.76, 0.6, 0.62]} />
          <meshStandardMaterial {...DARK_CAST_MAT} />
        </mesh>
        <mesh position={[0, 0.22, 0.85]} castShadow>
          <boxGeometry args={[0.65, 0.44, 0.55]} />
          <meshStandardMaterial {...DARK_CAST_MAT} />
        </mesh>
        <mesh position={[0, 0.61, 0]}>
          <boxGeometry args={[0.74, 0.02, 0.6]} />
          <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
        </mesh>
      </group>
    </group>
  );
}

export function WorkoutMatModel({
  position = [0, 0, 0],
  rotationY = 0,
}: {
  position?: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.012, 0]} receiveShadow>
        <boxGeometry args={[0.72, 0.02, 1.82]} />
        <meshStandardMaterial color="#171a20" roughness={0.88} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.023, 0.86]}>
        <boxGeometry args={[0.72, 0.004, 0.04]} />
        <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
      </mesh>
    </group>
  );
}
