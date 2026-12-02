"use client";

import * as THREE from "three";
import {
  CHROME_MAT,
  DARK_CAST_MAT,
  FRAME_STEEL_MAT,
  OlympicBarbell,
  OlympicPlate,
  RED_LEVERAGE_MAT,
  RUBBER_GRIP_MAT,
  SILVER_DIAMOND_MAT,
  SteelBolt,
  UpholsteredPad,
  WeightStackTower,
  YELLOW_ACCENT_MAT,
} from "@/components/three/equipment/shared";

interface EquipmentProps {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  textures?: {
    leatherBump?: THREE.Texture | null;
    knurlBump?: THREE.Texture | null;
  };
}

export function AdjustableBenchModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: EquipmentProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Rubber Foot Stabilizers (y=0.025 -> flush with y=0) */}
      {[
        [-0.24, 0.56],
        [0.24, 0.56],
        [-0.28, -0.52],
        [0.28, -0.52],
      ].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0.02, z]} castShadow>
          <boxGeometry args={[0.1, 0.04, 0.1]} />
          <meshStandardMaterial {...RUBBER_GRIP_MAT} />
        </mesh>
      ))}
      {/* Front & Rear Crossbars + Spine */}
      <mesh position={[0, 0.055, 0.56]} castShadow>
        <boxGeometry args={[0.52, 0.05, 0.06]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <mesh position={[0, 0.055, -0.52]} castShadow>
        <boxGeometry args={[0.6, 0.05, 0.06]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <mesh position={[0, 0.24, 0.02]} castShadow>
        <boxGeometry args={[0.075, 0.075, 1.08]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Front & Rear Vertical Support Posts */}
      <mesh position={[0, 0.24, 0.44]} castShadow>
        <boxGeometry args={[0.07, 0.36, 0.07]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <mesh position={[0, 0.24, -0.44]} castShadow>
        <boxGeometry args={[0.07, 0.36, 0.07]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Ladder Angle Adjustment Strut */}
      <mesh position={[0, 0.44, -0.22]} rotation={[-0.75, 0, 0]}>
        <boxGeometry args={[0.04, 0.04, 0.44]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
      {/* Seat Cushion */}
      <UpholsteredPad
        position={[0, 0.46, 0.36]}
        size={[0.31, 0.065, 0.36]}
        bumpMap={textures?.leatherBump}
      />
      {/* Angled Backrest Cushion */}
      <UpholsteredPad
        position={[0, 0.65, -0.18]}
        rotation={[0.52, 0, 0]}
        size={[0.3, 0.065, 0.84]}
        bumpMap={textures?.leatherBump}
      />
      {/* Front Transport Handle + Rear Wheels */}
      <mesh position={[0, 0.42, 0.6]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.016, 0.016, 0.24, 12]} />
        <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
      </mesh>
    </group>
  );
}

export function SquatRackModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: EquipmentProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Floor Base Rails */}
      {[-0.64, 0.64].map((x, idx) => (
        <mesh key={idx} position={[x, 0.038, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.08, 0.076, 1.56]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      <mesh position={[0, 0.038, -0.72]} castShadow>
        <boxGeometry args={[1.36, 0.076, 0.08]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* 4 Heavy 75x75mm Steel Uprights */}
      {[
        [-0.64, -0.68],
        [0.64, -0.68],
        [-0.64, 0.56],
        [0.64, 0.56],
      ].map(([x, z], idx) => (
        <group key={idx} position={[x, 1.18, z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.08, 2.28, 0.08]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
          <SteelBolt position={[0, 0.95, 0.045]} />
          <SteelBolt position={[0, -0.95, 0.045]} />
        </group>
      ))}
      {/* Top Side Beams & Rear Gusset */}
      {[-0.64, 0.64].map((x, idx) => (
        <mesh key={idx} position={[x, 2.28, -0.06]} castShadow>
          <boxGeometry args={[0.08, 0.08, 1.32]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      <mesh position={[0, 2.25, -0.68]} castShadow>
        <boxGeometry args={[1.28, 0.14, 0.06]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
      {/* Multi-Grip Yellow Chin-Up Bar */}
      <mesh position={[0, 2.28, 0.56]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 1.24, 16]} />
        <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
      </mesh>
      {/* Safety Spotter Rails + J-Cups */}
      {[-0.6, 0.6].map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 0.78, -0.06]} castShadow>
            <boxGeometry args={[0.055, 0.055, 1.18]} />
            <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
          </mesh>
          <mesh position={[x, 1.32, 0.62]}>
            <boxGeometry args={[0.09, 0.12, 0.11]} />
            <meshStandardMaterial {...DARK_CAST_MAT} />
          </mesh>
        </group>
      ))}
      {/* Rear Weight Plate Storage Horns */}
      {[-0.68, 0.68].map((x, idx) => (
        <group key={idx} position={[x, 0.6, -0.68]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.024, 0.024, 0.36, 12]} />
            <meshStandardMaterial {...CHROME_MAT} />
          </mesh>
          <OlympicPlate
            position={[idx === 0 ? -0.14 : 0.14, 0, 0]}
            radius={0.18}
            thickness={0.04}
          />
        </group>
      ))}
      {/* Loaded Olympic Barbell */}
      <OlympicBarbell
        position={[0, 1.36, 0.62]}
        plateCountPerSide={2}
        knurlBump={textures?.knurlBump}
      />
    </group>
  );
}

export function SmithMachineModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: EquipmentProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Base Frame */}
      {[-0.78, 0.78].map((x, idx) => (
        <mesh key={idx} position={[x, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.08, 0.08, 1.48]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      <mesh position={[0, 0.04, -0.7]} castShadow>
        <boxGeometry args={[1.64, 0.08, 0.08]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Angled 7-degree Guide Columns & Rear Uprights */}
      {[-0.78, 0.78].map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 1.15, 0.12]} rotation={[-0.12, 0, 0]} castShadow>
            <boxGeometry args={[0.075, 2.25, 0.08]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
          <mesh position={[x, 1.15, -0.66]} castShadow>
            <boxGeometry args={[0.075, 2.25, 0.075]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
          {/* Polished Chrome Linear Guide Rod */}
          <mesh position={[x * 0.88, 1.15, 0.16]} rotation={[-0.12, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 2.18, 14]} />
            <meshStandardMaterial {...CHROME_MAT} />
          </mesh>
          {/* Top Connecting Beam */}
          <mesh position={[x, 2.25, -0.27]} castShadow>
            <boxGeometry args={[0.075, 0.08, 0.88]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 2.25, 0.02]} castShadow>
        <boxGeometry args={[1.64, 0.09, 0.09]} />
        <meshStandardMaterial {...DARK_CAST_MAT} />
      </mesh>
      {/* Linear Bearing Carriages + Guided Barbell */}
      {[-0.686, 0.686].map((x, idx) => (
        <mesh key={idx} position={[x, 1.24, 0.15]}>
          <cylinderGeometry args={[0.045, 0.045, 0.22, 16]} />
          <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
        </mesh>
      ))}
      <OlympicBarbell
        position={[0, 1.24, 0.15]}
        plateCountPerSide={1}
        knurlBump={textures?.knurlBump}
      />
    </group>
  );
}

export function CableCrossoverModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: EquipmentProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Left & Right Weight Stack Towers */}
      <WeightStackTower position={[-1.48, 0, 0]} rotationY={Math.PI / 4} height={2.15} selectedIndex={5} />
      <WeightStackTower position={[1.48, 0, 0]} rotationY={-Math.PI / 4} height={2.15} selectedIndex={6} />

      {/* Functional Pulley Guide Columns */}
      {[-1.12, 1.12].map((x, idx) => (
        <group key={idx} position={[x, 1.1, 0.22]}>
          <mesh castShadow>
            <boxGeometry args={[0.075, 2.18, 0.075]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
          {/* Sliding Pulley Carriage */}
          <mesh position={[0, 0.35, 0.05]}>
            <boxGeometry args={[0.11, 0.22, 0.11]} />
            <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
          </mesh>
          {/* Steel D-Handle */}
          <mesh position={[idx === 0 ? 0.12 : -0.12, 0.2, 0.12]}>
            <torusGeometry args={[0.06, 0.012, 10, 18]} />
            <meshStandardMaterial {...CHROME_MAT} />
          </mesh>
        </group>
      ))}
      {/* Overhead Pull-Up Bridge Beam */}
      <mesh position={[0, 2.2, 0.12]} castShadow>
        <boxGeometry args={[3.04, 0.09, 0.14]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <mesh position={[0, 2.1, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 1.6, 12]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
    </group>
  );
}

export function LatPulldownModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: EquipmentProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <WeightStackTower position={[0, 0, -0.62]} height={2.05} selectedIndex={6} />
      {/* Base Spine */}
      <mesh position={[0, 0.04, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.08, 1.48]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Overhead Boom */}
      <mesh position={[0, 2.1, -0.04]} castShadow>
        <boxGeometry args={[0.09, 0.09, 1.24]} />
        <meshStandardMaterial {...RED_LEVERAGE_MAT} />
      </mesh>
      {/* Cable + Hanging Lat Bar */}
      <mesh position={[0, 1.9, 0.45]}>
        <cylinderGeometry args={[0.005, 0.005, 0.36, 8]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
      <mesh position={[0, 1.72, 0.45]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.016, 0.016, 1.05, 14]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
      {/* Seat & Thigh Roller Pads */}
      <mesh position={[0, 0.25, 0.46]} castShadow>
        <boxGeometry args={[0.075, 0.42, 0.075]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <UpholsteredPad
        position={[0, 0.48, 0.46]}
        size={[0.34, 0.07, 0.36]}
        bumpMap={textures?.leatherBump}
      />
      <mesh position={[0, 0.66, 0.18]} castShadow>
        <boxGeometry args={[0.06, 0.45, 0.06]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {[-0.14, 0.14].map((rx, idx) => (
        <mesh key={idx} position={[rx, 0.72, 0.18]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.065, 0.065, 0.18, 16]} />
          <meshStandardMaterial {...RUBBER_GRIP_MAT} />
        </mesh>
      ))}
    </group>
  );
}

export function SeatedRowModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: EquipmentProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <WeightStackTower position={[0, 0, -0.78]} height={1.85} selectedIndex={5} />
      {/* Long Low-Row Base Rail */}
      <mesh position={[0, 0.04, 0.12]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.08, 1.9]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Long Bench Pad */}
      <mesh position={[0, 0.24, 0.48]} castShadow>
        <boxGeometry args={[0.08, 0.38, 0.72]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <UpholsteredPad
        position={[0, 0.46, 0.5]}
        size={[0.32, 0.075, 0.92]}
        bumpMap={textures?.leatherBump}
      />
      {/* Angled Diamond Footplates */}
      {[-0.16, 0.16].map((fx, idx) => (
        <mesh key={idx} position={[fx, 0.36, -0.25]} rotation={[-0.45, 0, 0]} castShadow>
          <boxGeometry args={[0.18, 0.34, 0.04]} />
          <meshStandardMaterial {...SILVER_DIAMOND_MAT} />
        </mesh>
      ))}
      {/* Row Cable & V-Grip Handle */}
      <mesh position={[0, 0.48, -0.35]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.65, 8]} />
        <meshStandardMaterial {...CHROME_MAT} />
      </mesh>
      <mesh position={[0, 0.5, -0.02]}>
        <boxGeometry args={[0.16, 0.14, 0.04]} />
        <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
      </mesh>
    </group>
  );
}

export function ChestPressModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: EquipmentProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <WeightStackTower position={[0, 0, -0.58]} height={1.82} selectedIndex={5} />
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.08, 1.32]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Seat & Upright Backrest */}
      <mesh position={[0, 0.45, 0.12]} castShadow>
        <boxGeometry args={[0.09, 0.82, 0.12]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <UpholsteredPad
        position={[0, 0.46, 0.38]}
        size={[0.34, 0.07, 0.36]}
        bumpMap={textures?.leatherBump}
      />
      <UpholsteredPad
        position={[0, 0.92, 0.16]}
        rotation={[0.15, 0, 0]}
        size={[0.32, 0.68, 0.075]}
        bumpMap={textures?.leatherBump}
      />
      {/* Overhead Pivot & Twin Converging Press Arms */}
      <mesh position={[0, 1.56, 0.14]} castShadow>
        <boxGeometry args={[0.68, 0.08, 0.09]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {[-0.36, 0.36].map((ax, idx) => (
        <group key={idx} position={[ax, 1.15, 0.24]}>
          <mesh castShadow>
            <boxGeometry args={[0.06, 0.82, 0.06]} />
            <meshStandardMaterial {...RED_LEVERAGE_MAT} />
          </mesh>
          <mesh position={[0, -0.24, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.24, 12]} />
            <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function ShoulderPressModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: EquipmentProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <WeightStackTower position={[0, 0, -0.58]} height={1.88} selectedIndex={4} />
      <mesh position={[0, 0.04, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.76, 0.08, 1.28]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Upright Seat & Lumbar Pad */}
      <mesh position={[0, 0.48, 0.12]} castShadow>
        <boxGeometry args={[0.09, 0.86, 0.1]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <UpholsteredPad
        position={[0, 0.45, 0.38]}
        size={[0.33, 0.07, 0.35]}
        bumpMap={textures?.leatherBump}
      />
      <UpholsteredPad
        position={[0, 0.94, 0.18]}
        rotation={[0.08, 0, 0]}
        size={[0.3, 0.68, 0.075]}
        bumpMap={textures?.leatherBump}
      />
      {/* Overhead Press Arm Yoke */}
      {[-0.36, 0.36].map((ax, idx) => (
        <group key={idx} position={[ax, 1.48, 0.28]}>
          <mesh rotation={[-0.28, 0, 0]} castShadow>
            <boxGeometry args={[0.06, 0.44, 0.06]} />
            <meshStandardMaterial {...FRAME_STEEL_MAT} />
          </mesh>
          <mesh position={[idx === 0 ? 0.08 : -0.08, -0.05, 0.14]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 0.22, 12]} />
            <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function LegPressModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: EquipmentProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Heavy Floor Frame */}
      <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 0.09, 2.05]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      {/* Rear Tower Uprights */}
      {[-0.44, 0.44].map((x, idx) => (
        <mesh key={idx} position={[x, 0.78, 0.78]} castShadow>
          <boxGeometry args={[0.08, 1.46, 0.08]} />
          <meshStandardMaterial {...FRAME_STEEL_MAT} />
        </mesh>
      ))}
      {/* Twin 45-Degree Angled Steel Guide Rails */}
      {[-0.34, 0.34].map((x, idx) => (
        <mesh key={idx} position={[x, 0.82, 0.06]} rotation={[0.76, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 1.75, 16]} />
          <meshStandardMaterial {...CHROME_MAT} />
        </mesh>
      ))}
      {/* Backrest & Seat */}
      <UpholsteredPad
        position={[0, 0.42, -0.68]}
        rotation={[0.58, 0, 0]}
        size={[0.42, 0.08, 0.74]}
        bumpMap={textures?.leatherBump}
      />
      <UpholsteredPad
        position={[0, 0.3, -0.32]}
        rotation={[-0.25, 0, 0]}
        size={[0.42, 0.08, 0.38]}
        bumpMap={textures?.leatherBump}
      />
      {/* Heavy 45-Degree Sled Carriage & Diamond Footplate */}
      <group position={[0, 0.92, 0.25]} rotation={[0.76, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.76, 0.54, 0.07]} />
          <meshStandardMaterial {...SILVER_DIAMOND_MAT} />
        </mesh>
        <mesh position={[0, 0.24, 0.04]}>
          <boxGeometry args={[0.74, 0.05, 0.04]} />
          <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
        </mesh>
        {/* Sled Plate Horns Loaded with 20kg Plates */}
        {[-0.45, 0.45].map((hx, idx) => (
          <group key={idx} position={[hx, 0, -0.1]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.024, 0.024, 0.32, 12]} />
              <meshStandardMaterial {...CHROME_MAT} />
            </mesh>
            <OlympicPlate
              position={[idx === 0 ? -0.08 : 0.08, 0, 0]}
              radius={0.22}
              thickness={0.048}
              accentYellow
            />
          </group>
        ))}
      </group>
    </group>
  );
}

export function LegExtensionModel({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  textures,
}: EquipmentProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <WeightStackTower position={[-0.55, 0, -0.22]} rotationY={Math.PI / 2} height={1.65} selectedIndex={4} />
      <mesh position={[0.08, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.08, 1.15]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <UpholsteredPad
        position={[0.12, 0.56, 0.08]}
        size={[0.38, 0.075, 0.46]}
        bumpMap={textures?.leatherBump}
      />
      <UpholsteredPad
        position={[0.12, 0.88, -0.26]}
        rotation={[0.25, 0, 0]}
        size={[0.36, 0.54, 0.075]}
        bumpMap={textures?.leatherBump}
      />
      {/* Pivot Arm + Padded Shin Roller */}
      <mesh position={[0.12, 0.42, 0.46]} rotation={[0.2, 0, 0]} castShadow>
        <boxGeometry args={[0.06, 0.48, 0.06]} />
        <meshStandardMaterial {...FRAME_STEEL_MAT} />
      </mesh>
      <mesh position={[0.12, 0.22, 0.52]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.065, 0.065, 0.44, 16]} />
        <meshStandardMaterial {...RUBBER_GRIP_MAT} />
      </mesh>
      {/* Side Grip Handles */}
      {[-0.24, 0.24].map((hx, idx) => (
        <mesh key={idx} position={[0.12 + hx, 0.58, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.28, 12]} />
          <meshStandardMaterial {...YELLOW_ACCENT_MAT} />
        </mesh>
      ))}
    </group>
  );
}
