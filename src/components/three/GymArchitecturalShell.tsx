"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import type { RenderQuality } from "@/lib/webgl";
import type { GymTextureSet } from "@/components/three/textures";
import { FRAME_STEEL_MAT } from "@/components/three/equipment/shared";

/**
 * Generates high-resolution interlocking square chamfered black rubber floor tile
 * textures (albedo + bump) matching the commercial matte tiles in the gym photo.
 */
export function createInterlockingRubberTileTextures(): {
  albedo: THREE.CanvasTexture | null;
  bump: THREE.CanvasTexture | null;
} {
  if (typeof document === "undefined") return { albedo: null, bump: null };

  const size = 1024;
  const tilesPerSide = 4;
  const tilePx = size / tilesPerSide;

  const cCanvas = document.createElement("canvas");
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext("2d");

  const bCanvas = document.createElement("canvas");
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext("2d");

  if (!cCtx || !bCtx) return { albedo: null, bump: null };

  cCtx.fillStyle = "#16181c";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#909090";
  bCtx.fillRect(0, 0, size, size);

  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let row = 0; row < tilesPerSide; row++) {
    for (let col = 0; col < tilesPerSide; col++) {
      const x = col * tilePx;
      const y = row * tilePx;
      const shade = 20 + Math.floor(rand() * 7);
      cCtx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
      cCtx.fillRect(x + 2, y + 2, tilePx - 4, tilePx - 4);

      const bVal = 138 + Math.floor(rand() * 20);
      bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      bCtx.fillRect(x + 3, y + 3, tilePx - 6, tilePx - 6);

      // Fine matte EPDM rubber micro-speckle
      for (let s = 0; s < 140; s++) {
        const sx = x + 4 + rand() * (tilePx - 8);
        const sy = y + 4 + rand() * (tilePx - 8);
        cCtx.fillStyle =
          rand() > 0.5 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.22)";
        cCtx.fillRect(sx, sy, 2, 2);
      }

      // Crisp chamfered square tile joint bevel + subtle top highlight lip
      cCtx.strokeStyle = "#060709";
      cCtx.lineWidth = 9;
      cCtx.strokeRect(x + 2, y + 2, tilePx - 4, tilePx - 4);
      cCtx.strokeStyle = "rgba(255, 255, 255, 0.075)";
      cCtx.lineWidth = 2;
      cCtx.strokeRect(x + 7, y + 7, tilePx - 14, tilePx - 14);

      bCtx.strokeStyle = "#101010";
      bCtx.lineWidth = 10;
      bCtx.strokeRect(x + 2, y + 2, tilePx - 4, tilePx - 4);
    }
  }

  const makeTex = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 5);
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  return {
    albedo: makeTex(cCanvas, true),
    bump: makeTex(bCanvas, false),
  };
}

function LedRectFrame({
  width,
  depth,
  y,
  centerZ,
}: {
  width: number;
  depth: number;
  y: number;
  centerZ: number;
}) {
  const thickness = 0.048;
  const barH = 0.044;
  return (
    <group position={[0, y, centerZ]}>
      {/* North & South Bars */}
      {([-depth / 2, depth / 2] as const).map((zPos, i) => (
        <group key={`ns-${i}`} position={[0, 0, zPos]}>
          <mesh position={[0, 0.025, 0]}>
            <boxGeometry args={[width + thickness, 0.03, thickness + 0.015]} />
            <meshStandardMaterial color="#0b0d10" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh>
            <boxGeometry args={[width + thickness, barH, thickness]} />
            <meshStandardMaterial
              color="#ffe29a"
              emissive="#ffae2b"
              emissiveIntensity={2.05}
            />
          </mesh>
        </group>
      ))}
      {/* West & East Bars */}
      {([-width / 2, width / 2] as const).map((xPos, i) => (
        <group key={`we-${i}`} position={[xPos, 0, 0]}>
          <mesh position={[0, 0.025, 0]}>
            <boxGeometry args={[thickness + 0.015, 0.03, depth]} />
            <meshStandardMaterial color="#0b0d10" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh>
            <boxGeometry args={[thickness, barH, depth]} />
            <meshStandardMaterial
              color="#ffe29a"
              emissive="#ffae2b"
              emissiveIntensity={2.05}
            />
          </mesh>
        </group>
      ))}
      {/* Subtle Matte Black Drop Suspension Rods up to Coffered Ceiling */}
      {[
        [-width / 2, -depth / 2],
        [width / 2, -depth / 2],
        [-width / 2, depth / 2],
        [width / 2, depth / 2],
      ].map(([rx, rz], idx) => (
        <mesh key={`rod-${idx}`} position={[rx, 0.34, rz]}>
          <cylinderGeometry args={[0.01, 0.01, 0.68, 8]} />
          <meshStandardMaterial color="#0b0c0f" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function SplitAcUnit({
  position,
  rotationY,
}: {
  position: [number, number, number];
  rotationY: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main Sleek White Split Indoor Unit Housing */}
      <mesh castShadow>
        <boxGeometry args={[1.42, 0.38, 0.32]} />
        <meshStandardMaterial color="#dcdfe4" roughness={0.36} metalness={0.08} />
      </mesh>
      {/* Angled Dark Air Louver Slot */}
      <mesh position={[0, -0.11, 0.14]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[1.3, 0.08, 0.06]} />
        <meshStandardMaterial color="#181b21" roughness={0.65} />
      </mesh>
      {/* Trim Display Strip */}
      <mesh position={[0.45, -0.02, 0.165]}>
        <boxGeometry args={[0.14, 0.03, 0.01]} />
        <meshStandardMaterial color="#4de88c" emissive="#4de88c" emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
}

function WallMountedFan({
  position,
  rotationY,
  reducedMotion,
}: {
  position: [number, number, number];
  rotationY: number;
  reducedMotion: boolean;
}) {
  const bladesRef = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!reducedMotion && bladesRef.current) {
      bladesRef.current.rotation.z += Math.min(dt, 0.05) * 9.0;
    }
  });
  return (
    <group position={position} rotation={[0.22, rotationY, 0]}>
      <mesh position={[0, 0, -0.16]}>
        <cylinderGeometry args={[0.02, 0.02, 0.28, 10]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.26, 0.015, 8, 28]} />
        <meshStandardMaterial color="#1a1d24" metalness={0.8} roughness={0.3} />
      </mesh>
      <group ref={bladesRef}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]} position={[0, 0, 0.01]}>
            <boxGeometry args={[0.07, 0.42, 0.012]} />
            <meshStandardMaterial color="#273140" metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Renders the moody obsidian coffered waffle ceiling, concentric glowing amber-gold
 * LED ceiling light rectangles, parallel spotlight downlight rows, mottled concrete side walls,
 * wrap-around mirrors with top golden cove + bottom safety-yellow bumper rails,
 * upper corrugated black metal valance, split AC units, and wall fan.
 */
export function GymArchitecturalShell({
  textures,
  quality,
  reducedMotion,
}: {
  textures: GymTextureSet;
  quality: RenderQuality;
  reducedMotion: boolean;
}) {
  const ceilingRibXs = useMemo(() => [-10.5, -7.0, -3.5, 0, 3.5, 7.0, 10.5], []);
  const ceilingRibZs = useMemo(() => [-8.0, -4.8, -1.6, 1.6, 4.8, 8.0], []);
  const corrugatedSideZs = useMemo(
    () => Array.from({ length: 34 }, (_, idx) => -10.2 + idx * 0.62),
    []
  );

  // Clean grid of pin-spotlights recessed across black coffered ceiling
  const pinSpotCoords = useMemo(() => {
    const xs = [-9.6, -6.4, -3.2, 0, 3.2, 6.4, 9.6];
    const zs = [-6.8, -3.6, -0.4, 2.8, 6.0];
    const items: [number, number][] = [];
    for (const z of zs) {
      for (const x of xs) {
        items.push([x, z]);
      }
    }
    return items;
  }, []);

  const wallRibMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0e1014",
        roughness: 0.72,
        metalness: 0.35,
      }),
    []
  );
  useEffect(() => {
    return () => {
      wallRibMat.dispose();
    };
  }, [wallRibMat]);

  return (
    <group>
      {/* ================================================================= */}
      {/* SINGLE-SIDED MATTE BLACK COFFERED WAFFLE CEILING + GOLD LED RINGS */}
      {/* (Single-sided slab remains transparent when viewed from aerial top) */}
      {/* ================================================================= */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6.4, 0]}>
        <planeGeometry args={[28, 22]} />
        <meshStandardMaterial color="#07080a" roughness={0.92} metalness={0.12} />
      </mesh>

      {/* Black Longitudinal & Transverse Coffer Grid Beams */}
      {ceilingRibXs.map((rx) => (
        <mesh key={`cbeam-x-${rx}`} position={[rx, 6.26, 0]}>
          <boxGeometry args={[0.16, 0.24, 21.6]} />
          <meshStandardMaterial color="#0b0d10" roughness={0.84} metalness={0.22} />
        </mesh>
      ))}
      {ceilingRibZs.map((rz) => (
        <mesh key={`cbeam-z-${rz}`} position={[0, 6.26, rz]}>
          <boxGeometry args={[27.6, 0.24, 0.16]} />
          <meshStandardMaterial color="#0b0d10" roughness={0.84} metalness={0.22} />
        </mesh>
      ))}

      {/* Concentric Dual Suspended Warm Amber-Gold Linear LED Rectangles */}
      <LedRectFrame width={18.8} depth={13.6} y={5.66} centerZ={-0.3} />
      <LedRectFrame width={11.4} depth={7.8} y={5.66} centerZ={-0.3} />

      {/* Recessed Ceiling Pin-Spotlights Inside Coffered Grid */}
      {pinSpotCoords.map(([sx, sz], idx) => (
        <group key={`pin-spot-${idx}`} position={[sx, 6.22, sz]}>
          <mesh>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 12]} />
            <meshStandardMaterial color="#101217" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.052, 12]} />
            <meshStandardMaterial
              color="#fff6df"
              emissive="#ffe7ba"
              emissiveIntensity={1.9}
            />
          </mesh>
        </group>
      ))}

      {/* ================================================================= */}
      {/* WEST & EAST MOTTLED CONCRETE WALLS + CORRUGATED UPPER VALANCE     */}
      {/* ================================================================= */}
      {([-14.0, 14.0] as const).map((wx) => {
        const inward = wx < 0 ? 1 : -1;
        return (
          <group key={`side-wall-${wx}`}>
            {/* Concrete Wall Backing */}
            <mesh position={[wx, 3.2, 0]} receiveShadow>
              <boxGeometry args={[0.4, 6.4, 22.0]} />
              <meshStandardMaterial
                map={textures.concreteAlbedo ?? undefined}
                bumpMap={textures.concreteBump ?? undefined}
                bumpScale={0.015}
                color="#3b3d42"
                roughness={0.84}
              />
            </mesh>
            {/* Upper Black Corrugated Vertical Ribbed Metal Valance (y = 4.95..6.4) */}
            <mesh position={[wx + inward * 0.22, 5.65, 0]}>
              <boxGeometry args={[0.06, 1.45, 21.8]} />
              <meshStandardMaterial color="#0b0c0f" roughness={0.8} metalness={0.3} />
            </mesh>
            {corrugatedSideZs.map((cz, i) => (
              <mesh
                key={`rib-${wx}-${i}`}
                geometry={undefined}
                material={wallRibMat}
                position={[wx + inward * 0.26, 5.65, cz]}
              >
                <boxGeometry args={[0.05, 1.44, 0.26]} />
              </mesh>
            ))}

            {/* Signature Bottom Safety-Yellow Horizontal Bumper Rail Along Mirrors */}
            <mesh position={[wx + inward * 0.26, 0.24, -0.2]}>
              <boxGeometry args={[0.09, 0.11, 19.6]} />
              <meshStandardMaterial color="#e0c22c" roughness={0.44} metalness={0.18} />
            </mesh>

            {/* Warm Amber LED Cove Wash Along Top Edge of Continuous Mirrors */}
            <mesh position={[wx + inward * 0.27, 2.74, -0.2]}>
              <boxGeometry args={[0.04, 0.04, 19.4]} />
              <meshStandardMaterial
                color="#ffe599"
                emissive="#ffc247"
                emissiveIntensity={1.65}
              />
            </mesh>
          </group>
        );
      })}

      {/* Full-Length Continuous Wrap-Around Mirror — East Wall */}
      <group position={[13.74, 1.5, -0.2]} rotation={[0, -Math.PI / 2, 0]}>
        {quality === "high" ? (
          <mesh>
            <planeGeometry args={[19.4, 2.42]} />
            <MeshReflectorMaterial
              blur={[150, 50]}
              resolution={256}
              mixBlur={0.22}
              mixStrength={18}
              roughness={0.07}
              depthScale={0.3}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color="#3c434f"
              metalness={0.9}
              mirror={0.86}
            />
          </mesh>
        ) : (
          <mesh>
            <planeGeometry args={[19.4, 2.42]} />
            <meshStandardMaterial
              color="#373f4d"
              metalness={0.96}
              roughness={0.06}
              envMapIntensity={2.0}
            />
          </mesh>
        )}
      </group>

      {/* Full-Length Continuous Wrap-Around Mirror — West Wall */}
      <group position={[-13.74, 1.5, -0.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[19.4, 2.42]} />
          <meshStandardMaterial
            color="#2b323d"
            metalness={0.96}
            roughness={0.05}
            envMapIntensity={2.1}
          />
        </mesh>
      </group>

      {/* Concrete Columns Between Wall Bays */}
      {[-9.6, 0, 9.6].map((cz) =>
        ([-13.72, 13.72] as const).map((cx) => (
          <mesh key={`col-${cx}-${cz}`} position={[cx, 3.9, cz]} castShadow receiveShadow>
            <boxGeometry args={[0.36, 4.9, 0.44]} />
            <meshStandardMaterial
              map={textures.concreteAlbedo ?? undefined}
              color="#43464d"
              roughness={0.82}
            />
          </mesh>
        ))
      )}

      {/* White Split AC Units + Wall Oscillating Cage Fan (matching left wall of photo) */}
      <SplitAcUnit position={[-13.62, 4.1, 2.2]} rotationY={Math.PI / 2} />
      <SplitAcUnit position={[13.62, 4.1, 2.2]} rotationY={-Math.PI / 2} />
      <WallMountedFan
        position={[-13.56, 3.35, -1.6]}
        rotationY={Math.PI / 2}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
