"use client";

import * as THREE from "three";

export const FRAME_STEEL_MAT = {
  color: "#606773",
  metalness: 0.78,
  roughness: 0.3,
} as const;

export const DARK_CAST_MAT = {
  color: "#15181e",
  metalness: 0.65,
  roughness: 0.46,
} as const;

export const RED_LEVERAGE_MAT = {
  color: "#b42228",
  metalness: 0.56,
  roughness: 0.34,
} as const;

export const SILVER_DIAMOND_MAT = {
  color: "#939ba7",
  metalness: 0.88,
  roughness: 0.24,
} as const;

export const CHROME_MAT = {
  color: "#d9dfe8",
  metalness: 0.96,
  roughness: 0.16,
} as const;

export const RUBBER_GRIP_MAT = {
  color: "#0b0d10",
  metalness: 0.08,
  roughness: 0.88,
} as const;

export const YELLOW_ACCENT_MAT = {
  color: "#dfd72c",
  metalness: 0.45,
  roughness: 0.34,
} as const;

export function SteelBolt({
  position,
}: {
  position: [number, number, number];
}) {
  return (
    <mesh position={position} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.015, 0.015, 0.024, 6]} />
      <meshStandardMaterial {...CHROME_MAT} />
    </mesh>
  );
}

export function UpholsteredPad({
  position,
  rotation = [0, 0, 0],
  size,
  bumpMap,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  size: [number, number, number];
  bumpMap?: THREE.Texture | null;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
          color="#a86d39"
          roughness={0.62}
          metalness={0.04}
          bumpMap={bumpMap ?? undefined}
          bumpScale={0.008}
        />
      </mesh>
      {/* Steel backing pan */}
      <mesh position={[0, -size[1] * 0.5 - 0.01, 0]}>
        <boxGeometry args={[size[0] * 0.92, 0.016, size[2] * 0.92]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
    </group>
  );
}

export function OlympicPlate({
  position,
  rotation = [0, 0, Math.PI / 2],
  radius = 0.225,
  thickness = 0.048,
  accentYellow = false,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  thickness?: number;
  accentYellow?: boolean;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, thickness, 28]} />
        <meshStandardMaterial {...RUBBER_GRIP_MAT} />
      </mesh>
      {/* Inner recessed rim */}
      <mesh>
        <cylinderGeometry args={[radius * 0.86, radius * 0.86, thickness + 0.004, 24]} />
        <meshStandardMaterial color="#171a20" roughness={0.62} metalness={0.28} />
      </mesh>
      {/* Center steel sleeve hub */}
      <mesh>
        <cylinderGeometry args={[0.045, 0.045, thickness + 0.008, 16]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
      {accentYellow && (
        <mesh>
          <cylinderGeometry args={[radius + 0.002, radius + 0.002, thickness * 0.35, 28, 1, true]} />
          <meshStandardMaterial {...YELLOW_ACCENT_MAT} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

export function OlympicBarbell({
  position,
  rotation = [0, 0, 0],
  plateCountPerSide = 2,
  knurlBump,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  plateCountPerSide?: number;
  knurlBump?: THREE.Texture | null;
}) {
  const plates = Array.from({ length: plateCountPerSide });
  return (
    <group position={position} rotation={rotation}>
      {/* Main 2.2m shaft */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 1.46, 16]} />
        <meshStandardMaterial
          {...CHROME_MAT}
          bumpMap={knurlBump ?? undefined}
          bumpScale={0.004}
        />
      </mesh>
      {/* Rotating sleeves */}
      {[-0.93, 0.93].map((sx, idx) => (
        <mesh key={idx} position={[sx, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.4, 16]} />
          <meshStandardMaterial {...CHROME_MAT} />
        </mesh>
      ))}
      {/* Inner sleeve collars */}
      {[-0.73, 0.73].map((cx, idx) => (
        <mesh key={idx} position={[cx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.036, 0.036, 0.032, 16]} />
          <meshStandardMaterial {...DARK_CAST_MAT} />
        </mesh>
      ))}
      {/* Loaded Olympic plates */}
      {plates.map((_, i) => {
        const offset = 0.78 + i * 0.062;
        const r = i === 0 ? 0.225 : 0.195;
        return (
          <group key={i}>
            <OlympicPlate
              position={[-offset, 0, 0]}
              radius={r}
              thickness={0.048}
              accentYellow={i === 0}
            />
            <OlympicPlate
              position={[offset, 0, 0]}
              radius={r}
              thickness={0.048}
              accentYellow={i === 0}
            />
          </group>
        );
      })}
    </group>
  );
}

export function EZCurlBar({
  position,
  rotation = [0, 0, 0],
  plateRadius = 0.145,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  plateRadius?: number;
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Cambered W-shape center segments */}
      <mesh position={[-0.16, 0.022, 0]} rotation={[0, 0, 1.38]}>
        <cylinderGeometry args={[0.013, 0.013, 0.28, 12]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
      <mesh position={[0, 0.045, 0]} rotation={[0, 0, -1.35]}>
        <cylinderGeometry args={[0.013, 0.013, 0.14, 12]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
      <mesh position={[0.16, 0.022, 0]} rotation={[0, 0, -1.38]}>
        <cylinderGeometry args={[0.013, 0.013, 0.28, 12]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
      {/* Sleeves & 10kg plates */}
      {[-0.44, 0.44].map((sx, idx) => (
        <group key={idx} position={[sx, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.024, 0.024, 0.28, 14]} />
            <meshStandardMaterial {...CHROME_MAT} />
          </mesh>
          <OlympicPlate
            position={[idx === 0 ? -0.05 : 0.05, 0, 0]}
            radius={plateRadius}
            thickness={0.036}
            accentYellow
          />
        </group>
      ))}
    </group>
  );
}

export function WeightStackTower({
  position,
  rotationY = 0,
  height = 1.85,
  stackCount = 12,
  selectedIndex = 4,
}: {
  position: [number, number, number];
  rotationY?: number;
  height?: number;
  stackCount?: number;
  selectedIndex?: number;
}) {
  const plates = Array.from({ length: stackCount });
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base & Top Shroud Frame */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.08, 0.42]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <mesh position={[0, height, 0]} castShadow>
        <boxGeometry args={[0.56, 0.09, 0.42]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Side Pillars */}
      {[-0.24, 0.24].map((x, idx) => (
        <mesh key={idx} position={[x, height / 2, 0]} castShadow>
          <boxGeometry args={[0.065, height, 0.075]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      {/* Chrome Guide Rods */}
      {[-0.12, 0.12].map((x, idx) => (
        <mesh key={idx} position={[x, height / 2, 0]}>
          <cylinderGeometry args={[0.012, 0.012, height - 0.1, 10]} />
          <meshStandardMaterial {...CHROME_MAT} />
        </mesh>
      ))}
      {/* Perforated Rear & Side Shroud Panel */}
      <mesh position={[0, height / 2, -0.17]}>
        <boxGeometry args={[0.48, height - 0.14, 0.02]} />
        <meshStandardMaterial color="#0d0f13" metalness={0.78} roughness={0.38} />
      </mesh>
      {/* Individual Cast Weight Stack Bricks */}
      {plates.map((_, i) => {
        const y = 0.16 + i * 0.078;
        const selected = i === selectedIndex;
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.38, 0.056, 0.22]} />
              <meshStandardMaterial {...DARK_CAST_MAT} />
            </mesh>
            {selected && (
              <mesh position={[0, 0, 0.128]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.055, 10]} />
                <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
              </mesh>
            )}
          </group>
        );
      })}
      {/* Top Pulley Wheel */}
      <mesh position={[0, height + 0.07, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.075, 0.075, 0.035, 20]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
    </group>
  );
}

export function DumbbellPiece({
  position,
  rotation = [0, 0, 0],
  headRadius = 0.075,
  handleWidth = 0.16,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  headRadius?: number;
  handleWidth?: number;
}) {
  const headThick = Math.max(0.055, headRadius * 0.72);
  return (
    <group position={position} rotation={rotation}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, handleWidth + headThick, 12]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
      {[-1, 1].map((dir) => (
        <group
          key={dir}
          position={[0, 0, dir * (handleWidth / 2 + headThick / 2)]}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[headRadius, headRadius, headThick, 8]} />
            <meshStandardMaterial {...RUBBER_GRIP_MAT} />
          </mesh>
          <mesh position={[0, 0, dir * (headThick / 2 + 0.002)]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[headRadius * 0.45, headRadius * 0.45, 0.006, 12]} />
            <meshStandardMaterial {...CHROME_MAT} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
