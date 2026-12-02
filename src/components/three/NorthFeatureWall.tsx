"use client";

import { useEffect, useMemo } from "react";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import type { RenderQuality } from "@/lib/webgl";
import type { GymTextureSet } from "@/components/three/textures";
import { FRAME_STEEL_MAT } from "@/components/three/equipment/shared";

interface NorthFeatureWallProps {
  textures: GymTextureSet;
  quality: RenderQuality;
}

const WALL_Z = -10.86;

/**
 * Generates weathered light driftwood/ash vertical plank albedo & bump maps
 * with matching world plank widths for both left and right feature wall bays.
 */
function createWeatheredPlankTextures(): {
  leftAlbedo: THREE.CanvasTexture | null;
  leftBump: THREE.CanvasTexture | null;
  rightAlbedo: THREE.CanvasTexture | null;
  rightBump: THREE.CanvasTexture | null;
} {
  if (typeof document === "undefined") {
    return {
      leftAlbedo: null,
      leftBump: null,
      rightAlbedo: null,
      rightBump: null,
    };
  }

  const w = 1024;
  const h = 1024;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext("2d");

  if (!ctx || !bCtx) {
    return {
      leftAlbedo: null,
      leftBump: null,
      rightAlbedo: null,
      rightBump: null,
    };
  }

  ctx.fillStyle = "#918a7e";
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = "#888888";
  bCtx.fillRect(0, 0, w, h);

  const plankCount = 11;
  const plankW = w / plankCount;
  const tones = [
    "#968f82",
    "#898276",
    "#9d9689",
    "#827b70",
    "#938c7f",
    "#8c8578",
  ];

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let p = 0; p < plankCount; p++) {
    const x0 = p * plankW;
    ctx.fillStyle = tones[p % tones.length];
    ctx.fillRect(x0, 0, plankW, h);

    bCtx.fillStyle = p % 2 === 0 ? "#8e8e8e" : "#808080";
    bCtx.fillRect(x0, 0, plankW, h);

    for (let s = 0; s < 38; s++) {
      const sx = x0 + 3 + rand() * (plankW - 6);
      const sy = rand() * h;
      const sh = 90 + rand() * 320;
      const dark = rand() > 0.45;
      ctx.fillStyle = dark ? "rgba(42, 39, 34, 0.14)" : "rgba(225, 220, 212, 0.12)";
      ctx.fillRect(sx, sy, 1 + rand() * 2, sh);
      bCtx.fillStyle = dark ? "rgba(70, 70, 70, 0.25)" : "rgba(175, 175, 175, 0.2)";
      bCtx.fillRect(sx, sy, 1.5, sh);
    }

    // Subtle distressed architectural stamps/prints across planks (matching photo)
    for (let st = 0; st < 2; st++) {
      const cx = x0 + plankW * 0.5;
      const cy = 190 + rand() * (h - 340);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((rand() - 0.5) * 0.1);
      ctx.strokeStyle = "rgba(45, 42, 38, 0.2)";
      ctx.lineWidth = 2;
      ctx.strokeRect(-20, -13, 40, 26);
      ctx.fillStyle = "rgba(40, 38, 35, 0.18)";
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(st === 0 ? "PARIS" : "ATELIER", 0, 4);
      ctx.restore();
    }

    // Crisp vertical plank groove seam
    ctx.fillStyle = "rgba(22, 20, 18, 0.62)";
    ctx.fillRect(x0, 0, 3, h);
    bCtx.fillStyle = "#181818";
    bCtx.fillRect(x0, 0, 4, h);
  }

  // Natural ceiling & floor contact vignette gradient (no hard stripes)
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "rgba(0,0,0,0.22)");
  grad.addColorStop(0.14, "rgba(0,0,0,0)");
  grad.addColorStop(0.86, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.32)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const makeTex = (canvas: HTMLCanvasElement, repeatX: number, srgb: boolean) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set(repeatX, 1);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 4;
    return t;
  };

  // Match physical ~0.34m plank width across 3.8m Bay 1 (1.0x) and 10.8m Bay 4 (2.84x)
  return {
    leftAlbedo: makeTex(colorCanvas, 1.0, true),
    leftBump: makeTex(bumpCanvas, 1.0, false),
    rightAlbedo: makeTex(colorCanvas, 2.84, true),
    rightBump: makeTex(bumpCanvas, 2.84, false),
  };
}

function createHaloGlowTexture(innerHex: string, midHex: string): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.45, midHex);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWorkoutNeonTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, 512, 192);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = 'italic 600 90px "Brush Script MT", "Segoe Script", cursive, serif';

  ctx.shadowColor = "rgba(255, 214, 102, 0.92)";
  ctx.shadowBlur = 22;
  ctx.fillStyle = "#ffefb0";
  ctx.fillText("Workout", 256, 98);

  ctx.shadowBlur = 6;
  ctx.fillStyle = "#fffdf2";
  ctx.fillText("Workout", 256, 98);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildGlyphShape(char: string): THREE.Shape {
  const s = new THREE.Shape();

  switch (char) {
    case "I": {
      const barH = 0.12;
      const capW = 0.36;
      const stemW = 0.14;
      const h = 0.78;
      const xL = (capW - stemW) / 2;
      s.moveTo(0, 0);
      s.lineTo(capW, 0);
      s.lineTo(capW, barH);
      s.lineTo(xL + stemW, barH);
      s.lineTo(xL + stemW, h - barH);
      s.lineTo(capW, h - barH);
      s.lineTo(capW, h);
      s.lineTo(0, h);
      s.lineTo(0, h - barH);
      s.lineTo(xL, h - barH);
      s.lineTo(xL, barH);
      s.lineTo(0, barH);
      s.closePath();
      break;
    }
    case "HEART": {
      s.moveTo(0, -0.34);
      s.bezierCurveTo(-0.08, -0.26, -0.44, -0.02, -0.44, 0.2);
      s.bezierCurveTo(-0.44, 0.39, -0.22, 0.45, -0.06, 0.32);
      s.bezierCurveTo(-0.02, 0.28, -0.01, 0.26, 0, 0.23);
      s.bezierCurveTo(0.01, 0.26, 0.02, 0.28, 0.06, 0.32);
      s.bezierCurveTo(0.22, 0.45, 0.44, 0.39, 0.44, 0.2);
      s.bezierCurveTo(0.44, -0.02, 0.08, -0.26, 0, -0.34);
      s.closePath();
      break;
    }
    case "B": {
      const h = 0.62;
      s.moveTo(0, 0);
      s.lineTo(0.26, 0);
      s.bezierCurveTo(0.42, 0, 0.44, 0.28, 0.3, 0.31);
      s.bezierCurveTo(0.42, 0.34, 0.4, h, 0.25, h);
      s.lineTo(0, h);
      s.closePath();
      const h1 = new THREE.Path();
      h1.moveTo(0.11, 0.1);
      h1.lineTo(0.23, 0.1);
      h1.bezierCurveTo(0.3, 0.1, 0.3, 0.26, 0.23, 0.26);
      h1.lineTo(0.11, 0.26);
      h1.closePath();
      const h2 = new THREE.Path();
      h2.moveTo(0.11, 0.36);
      h2.lineTo(0.22, 0.36);
      h2.bezierCurveTo(0.29, 0.36, 0.29, 0.52, 0.22, 0.52);
      h2.lineTo(0.11, 0.52);
      h2.closePath();
      s.holes.push(h1, h2);
      break;
    }
    case "O": {
      const cx = 0.22;
      const cy = 0.31;
      s.absellipse(cx, cy, 0.22, 0.31, 0, Math.PI * 2, false, 0);
      const hole = new THREE.Path();
      hole.absellipse(cx, cy, 0.105, 0.195, 0, Math.PI * 2, true, 0);
      s.holes.push(hole);
      break;
    }
    case "D": {
      const h = 0.62;
      s.moveTo(0, 0);
      s.lineTo(0.21, 0);
      s.bezierCurveTo(0.44, 0, 0.44, h, 0.21, h);
      s.lineTo(0, h);
      s.closePath();
      const hole = new THREE.Path();
      hole.moveTo(0.11, 0.11);
      hole.lineTo(0.2, 0.11);
      hole.bezierCurveTo(0.31, 0.11, 0.31, 0.51, 0.2, 0.51);
      hole.lineTo(0.11, 0.51);
      hole.closePath();
      s.holes.push(hole);
      break;
    }
    case "Y": {
      s.moveTo(0.15, 0);
      s.lineTo(0.27, 0);
      s.lineTo(0.27, 0.27);
      s.lineTo(0.42, 0.62);
      s.lineTo(0.3, 0.62);
      s.lineTo(0.21, 0.39);
      s.lineTo(0.12, 0.62);
      s.lineTo(0, 0.62);
      s.lineTo(0.15, 0.27);
      s.closePath();
      break;
    }
    case "-": {
      s.moveTo(0, 0.26);
      s.lineTo(0.22, 0.26);
      s.lineTo(0.22, 0.37);
      s.lineTo(0, 0.37);
      s.closePath();
      break;
    }
    case "T": {
      s.moveTo(0.145, 0);
      s.lineTo(0.265, 0);
      s.lineTo(0.265, 0.51);
      s.lineTo(0.41, 0.51);
      s.lineTo(0.41, 0.62);
      s.lineTo(0, 0.62);
      s.lineTo(0, 0.51);
      s.lineTo(0.145, 0.51);
      s.closePath();
      break;
    }
    case "E": {
      const h = 0.62;
      s.moveTo(0, 0);
      s.lineTo(0.35, 0);
      s.lineTo(0.35, 0.11);
      s.lineTo(0.115, 0.11);
      s.lineTo(0.115, 0.26);
      s.lineTo(0.31, 0.26);
      s.lineTo(0.31, 0.365);
      s.lineTo(0.115, 0.365);
      s.lineTo(0.115, 0.51);
      s.lineTo(0.35, 0.51);
      s.lineTo(0.35, h);
      s.lineTo(0, h);
      s.closePath();
      break;
    }
    case "C": {
      const cx = 0.23;
      const cy = 0.31;
      const rxO = 0.22;
      const ryO = 0.31;
      const rxI = 0.11;
      const ryI = 0.2;
      const aStart = 0.62;
      const aEnd = Math.PI * 2 - 0.62;
      s.moveTo(cx + rxO * Math.cos(aStart), cy + ryO * Math.sin(aStart));
      s.absellipse(cx, cy, rxO, ryO, aStart, aEnd, false, 0);
      s.lineTo(cx + rxI * Math.cos(aEnd), cy + ryI * Math.sin(aEnd));
      s.absellipse(cx, cy, rxI, ryI, aEnd, aStart, true, 0);
      s.closePath();
      break;
    }
    case "H": {
      const h = 0.62;
      s.moveTo(0, 0);
      s.lineTo(0.115, 0);
      s.lineTo(0.115, 0.255);
      s.lineTo(0.285, 0.255);
      s.lineTo(0.285, 0);
      s.lineTo(0.4, 0);
      s.lineTo(0.4, h);
      s.lineTo(0.285, h);
      s.lineTo(0.285, 0.365);
      s.lineTo(0.115, 0.365);
      s.lineTo(0.115, h);
      s.lineTo(0, h);
      s.closePath();
      break;
    }
    default:
      break;
  }
  return s;
}

const BODY_TECH_CHARS: { char: string; x: number }[] = [
  { char: "B", x: -2.28 },
  { char: "O", x: -1.78 },
  { char: "D", x: -1.23 },
  { char: "Y", x: -0.72 },
  { char: "-", x: -0.23 },
  { char: "T", x: 0.08 },
  { char: "E", x: 0.58 },
  { char: "C", x: 1.04 },
  { char: "H", x: 1.56 },
];

export function NorthFeatureWall({ textures, quality }: NorthFeatureWallProps) {
  const { leftAlbedo, leftBump, rightAlbedo, rightBump } = useMemo(
    () => createWeatheredPlankTextures(),
    []
  );
  const goldHaloTex = useMemo(
    () => createHaloGlowTexture("rgba(255, 205, 70, 0.34)", "rgba(255, 180, 40, 0.14)"),
    []
  );
  const pinkHaloTex = useMemo(
    () => createHaloGlowTexture("rgba(255, 28, 106, 0.38)", "rgba(220, 14, 84, 0.14)"),
    []
  );
  const workoutNeonTex = useMemo(() => createWorkoutNeonTexture(), []);

  useEffect(() => {
    return () => {
      leftAlbedo?.dispose();
      leftBump?.dispose();
      rightAlbedo?.dispose();
      rightBump?.dispose();
      goldHaloTex?.dispose();
      pinkHaloTex?.dispose();
      workoutNeonTex?.dispose();
    };
  }, [
    leftAlbedo,
    leftBump,
    rightAlbedo,
    rightBump,
    goldHaloTex,
    pinkHaloTex,
    workoutNeonTex,
  ]);

  const {
    glyphIGeo,
    glyphHeartGeo,
    glyphWordGeos,
    archMirrorGeo,
    archFrameGeo,
  } = useMemo(() => {
    const letterOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.085,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.014,
      bevelSegments: 3,
      curveSegments: 16,
    };

    const heartOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 5,
      curveSegments: 24,
    };

    const wordMap = BODY_TECH_CHARS.map((entry) => ({
      ...entry,
      geo: new THREE.ExtrudeGeometry(buildGlyphShape(entry.char), letterOpts),
    }));

    const mw = 1.3;
    const flatH = 2.45;
    const archShape = new THREE.Shape();
    archShape.moveTo(-mw, 0);
    archShape.lineTo(mw, 0);
    archShape.lineTo(mw, flatH);
    archShape.absarc(0, flatH, mw, 0, Math.PI, false);
    archShape.closePath();

    const fw = 1.4;
    const archFrameShape = new THREE.Shape();
    archFrameShape.moveTo(-fw, 0);
    archFrameShape.lineTo(fw, 0);
    archFrameShape.lineTo(fw, flatH);
    archFrameShape.absarc(0, flatH, fw, 0, Math.PI, false);
    archFrameShape.closePath();
    const archHole = new THREE.Path();
    archHole.moveTo(-mw, 0);
    archHole.lineTo(-mw, flatH);
    archHole.absarc(0, flatH, mw, Math.PI, 0, true);
    archHole.lineTo(mw, 0);
    archHole.closePath();
    archFrameShape.holes.push(archHole);

    return {
      glyphIGeo: new THREE.ExtrudeGeometry(buildGlyphShape("I"), letterOpts),
      glyphHeartGeo: new THREE.ExtrudeGeometry(buildGlyphShape("HEART"), heartOpts),
      glyphWordGeos: wordMap,
      archMirrorGeo: new THREE.ShapeGeometry(archShape, 32),
      archFrameGeo: new THREE.ExtrudeGeometry(archFrameShape, {
        depth: 0.075,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      glyphIGeo.dispose();
      glyphHeartGeo.dispose();
      glyphWordGeos.forEach((g) => g.geo.dispose());
      archMirrorGeo.dispose();
      archFrameGeo.dispose();
    };
  }, [glyphIGeo, glyphHeartGeo, glyphWordGeos, archMirrorGeo, archFrameGeo]);

  const slatXs = useMemo(
    () => Array.from({ length: 24 }, (_, idx) => -4.02 + idx * 0.305),
    []
  );

  const mirrorCircles = useMemo(() => {
    const cols = [-9.0, -7.78, -6.56, -5.34];
    const rows = [1.05, 2.18, 3.31, 4.44, 5.57];
    const items: [number, number][] = [];
    for (const y of rows) {
      for (const x of cols) {
        items.push([x, y]);
      }
    }
    return items;
  }, []);

  const letterFaceMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f5dc68",
        emissive: new THREE.Color("#e8c848"),
        emissiveIntensity: 0.74,
        roughness: 0.3,
        metalness: 0.08,
      }),
    []
  );
  const letterSideMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#111317",
        metalness: 0.86,
        roughness: 0.28,
      }),
    []
  );
  const creamFaceMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#fcf8e6",
        emissive: new THREE.Color("#f0e2ae"),
        emissiveIntensity: 0.8,
        roughness: 0.28,
      }),
    []
  );
  const heartMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ea155d",
        emissive: new THREE.Color("#d80e50"),
        emissiveIntensity: 1.05,
        roughness: 0.22,
        metalness: 0.12,
      }),
    []
  );

  useEffect(() => {
    return () => {
      letterFaceMat.dispose();
      letterSideMat.dispose();
      creamFaceMat.dispose();
      heartMat.dispose();
    };
  }, [letterFaceMat, letterSideMat, creamFaceMat, heartMat]);

  return (
    <group>
      {/* Solid Structural Rear Concrete Wall */}
      <mesh position={[0, 3.2, -11.08]}>
        <boxGeometry args={[28.4, 6.5, 0.36]} />
        <meshStandardMaterial color="#101216" roughness={0.85} />
      </mesh>

      {/* Architectural Dark Baseboard Skirting along Entire Feature Wall */}
      <mesh position={[0, 0.08, WALL_Z + 0.06]}>
        <boxGeometry args={[28.0, 0.16, 0.08]} />
        <meshStandardMaterial color="#0e1014" roughness={0.78} metalness={0.18} />
      </mesh>

      {/* ================================================================= */}
      {/* BAY 1 (FAR LEFT): Weathered Ash Driftwood Vertical Plank Panel    */}
      {/* ================================================================= */}
      <mesh position={[-12.1, 3.2, WALL_Z]}>
        <boxGeometry args={[3.8, 6.4, 0.08]} />
        <meshStandardMaterial
          map={leftAlbedo ?? undefined}
          bumpMap={leftBump ?? undefined}
          bumpScale={0.025}
          color="#928b7f"
          roughness={0.84}
          metalness={0.04}
        />
      </mesh>

      {/* Steel Divider Seam */}
      <mesh position={[-10.2, 3.2, WALL_Z + 0.04]}>
        <boxGeometry args={[0.06, 6.4, 0.06]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>

      {/* ================================================================= */}
      {/* BAY 2 (LEFT-CENTER): 4x5 Circular Recessed Mirror Grid Wall       */}
      {/* ================================================================= */}
      <mesh position={[-7.18, 3.2, WALL_Z]}>
        <boxGeometry args={[5.98, 6.4, 0.08]} />
        <meshStandardMaterial
          map={textures.concreteAlbedo ?? undefined}
          bumpMap={textures.concreteBump ?? undefined}
          bumpScale={0.01}
          color="#969aa3"
          roughness={0.86}
          metalness={0.04}
        />
      </mesh>

      {mirrorCircles.map(([cx, cy], idx) => (
        <group key={`c-mirror-${idx}`} position={[cx, cy, WALL_Z + 0.045]}>
          {/* Outer Pale Beveled Trim Ring */}
          <mesh>
            <torusGeometry args={[0.455, 0.028, 12, 36]} />
            <meshStandardMaterial color="#e0e4ea" roughness={0.34} metalness={0.22} />
          </mesh>
          {/* Deep Dark Recessed Shadow Cavity */}
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.02]}>
            <cylinderGeometry args={[0.435, 0.435, 0.08, 32, 1, true]} />
            <meshStandardMaterial color="#0b0d11" roughness={0.75} side={THREE.DoubleSide} />
          </mesh>
          {/* Deep Dark Glossy Smoked Mirror Portal */}
          <mesh position={[0, 0, -0.012]}>
            <circleGeometry args={[0.432, 36]} />
            <meshStandardMaterial
              color="#141820"
              metalness={0.96}
              roughness={0.05}
              envMapIntensity={1.45}
            />
          </mesh>
        </group>
      ))}

      {/* Vertical Structural Mullion */}
      <mesh position={[-4.2, 3.2, WALL_Z + 0.045]}>
        <boxGeometry args={[0.07, 6.4, 0.07]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>

      {/* ================================================================= */}
      {/* BAY 3 (CENTER): Slatted Wood/Metal Backdrop + I ♥ BODY-TECH Sign  */}
      {/* ================================================================= */}
      {/* Deep Charcoal Recessed Cavity Behind Vertical Slats */}
      <mesh position={[-0.5, 3.2, WALL_Z - 0.02]}>
        <boxGeometry args={[7.36, 6.4, 0.06]} />
        <meshStandardMaterial color="#08090c" roughness={0.92} />
      </mesh>

      {/* 24 Vertical Brushed Light-Grey Architectural Slats */}
      {slatXs.map((sx, idx) => (
        <mesh key={`slat-${idx}`} position={[sx, 3.2, WALL_Z + 0.045]}>
          <boxGeometry args={[0.145, 6.38, 0.075]} />
          <meshStandardMaterial
            color="#848a94"
            roughness={0.48}
            metalness={0.14}
          />
        </mesh>
      ))}

      {/* Overhead Parallel Linear White LED Bars Extending Out Above Center Bay */}
      {[-3.4, -2.2, -1.0, 0.2, 1.4, 2.6].map((lx, idx) => (
        <mesh key={`slat-led-${idx}`} position={[lx, 6.26, WALL_Z + 0.95]}>
          <boxGeometry args={[0.065, 0.045, 1.85]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#f6f9ff"
            emissiveIntensity={1.65}
          />
        </mesh>
      ))}

      {/* Subtle Warm Backlit Halo Wash Projecting onto Slats Behind Letters */}
      {pinkHaloTex && (
        <mesh position={[-0.06, 4.42, WALL_Z + 0.095]}>
          <planeGeometry args={[1.9, 1.7]} />
          <meshBasicMaterial
            map={pinkHaloTex}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
      {goldHaloTex && (
        <>
          <mesh position={[-0.91, 4.42, WALL_Z + 0.095]}>
            <planeGeometry args={[1.4, 1.4]} />
            <meshBasicMaterial
              map={goldHaloTex}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh position={[-1.65, 3.17, WALL_Z + 0.095]}>
            <planeGeometry args={[3.2, 1.7]} />
            <meshBasicMaterial
              map={goldHaloTex}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
          <mesh position={[0.6, 3.17, WALL_Z + 0.095]}>
            <planeGeometry args={[3.2, 1.7]} />
            <meshBasicMaterial
              map={goldHaloTex}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </>
      )}

      {/* Soft Real Backlights Cast onto Center Slats */}
      <pointLight position={[-0.06, 4.4, WALL_Z + 0.55]} intensity={4.5} distance={4.2} color="#ff2674" />
      <pointLight position={[-1.65, 3.2, WALL_Z + 0.55]} intensity={5.5} distance={4.6} color="#ffd866" />
      <pointLight position={[0.6, 3.2, WALL_Z + 0.55]} intensity={5.5} distance={4.6} color="#ffd866" />

      {/* Extruded 3D Sign Assembly: "I ♥" + "BODY-TECH" */}
      <group position={[-0.35, 0, WALL_Z + 0.14]} scale={1.12}>
        {/* Slab-Serif "I" */}
        <mesh
          geometry={glyphIGeo}
          material={[creamFaceMat, letterSideMat]}
          position={[-0.68, 3.55, 0]}
        />
        {/* Sculpted Glowing Magenta-Pink 3D Heart */}
        <mesh
          geometry={glyphHeartGeo}
          material={heartMat}
          position={[0.26, 3.92, 0]}
          rotation={[0, 0, -0.04]}
          scale={1.15}
        />
        {/* Bold Golden-Cream Extruded Channel Word: "BODY-TECH" */}
        {glyphWordGeos.map(({ char, x, geo }) => (
          <mesh
            key={char}
            geometry={geo}
            material={[letterFaceMat, letterSideMat]}
            position={[x, 2.52, 0]}
          />
        ))}
      </group>

      {/* ================================================================= */}
      {/* BAY 4 (RIGHT): Weathered Plank + Arched Mirror + "Workout" Neon   */}
      {/* ================================================================= */}
      <mesh position={[3.2, 3.2, WALL_Z + 0.045]}>
        <boxGeometry args={[0.07, 6.4, 0.07]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>

      <mesh position={[8.6, 3.2, WALL_Z]}>
        <boxGeometry args={[10.8, 6.4, 0.08]} />
        <meshStandardMaterial
          map={rightAlbedo ?? undefined}
          bumpMap={rightBump ?? undefined}
          bumpScale={0.025}
          color="#928b7f"
          roughness={0.84}
          metalness={0.04}
        />
      </mesh>

      {/* Tall Semi-Circular Arched Mirror Alcove (x = +6.55) */}
      <group position={[6.55, 0.04, WALL_Z + 0.05]}>
        <mesh geometry={archFrameGeo}>
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
        <mesh geometry={archMirrorGeo} position={[0, 0, 0.018]}>
          {quality === "high" ? (
            <MeshReflectorMaterial
              blur={[140, 45]}
              resolution={256}
              mixBlur={0.22}
              mixStrength={18}
              roughness={0.08}
              depthScale={0.3}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color="#4f5866"
              metalness={0.88}
              mirror={0.84}
            />
          ) : (
            <meshStandardMaterial
              color="#4c5666"
              metalness={0.96}
              roughness={0.06}
              envMapIntensity={2.5}
            />
          )}
        </mesh>
      </group>

      {/* Warm Glowing Cursive "Workout" Script Sign Above the Arch */}
      {workoutNeonTex && (
        <mesh position={[6.55, 4.38, WALL_Z + 0.08]}>
          <planeGeometry args={[2.35, 0.88]} />
          <meshBasicMaterial map={workoutNeonTex} transparent depthWrite={false} />
        </mesh>
      )}

      {/* Architectural Black Track Light Rail & Spotlight Cans Along North Header */}
      <mesh position={[0, 6.2, WALL_Z + 0.85]}>
        <boxGeometry args={[26.5, 0.05, 0.06]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {[-7.8, -5.2, -1.8, 0.8, 5.4, 7.6].map((tx, idx) => (
        <group key={`track-spot-${idx}`} position={[tx, 6.08, WALL_Z + 0.85]} rotation={[0.45, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.055, 0.062, 0.19, 14]} />
            <meshStandardMaterial color="#111317" metalness={0.75} roughness={0.32} />
          </mesh>
          <mesh position={[0, -0.098, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.048, 12]} />
            <meshStandardMaterial color="#fff8e0" emissive="#fff0ba" emissiveIntensity={1.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
