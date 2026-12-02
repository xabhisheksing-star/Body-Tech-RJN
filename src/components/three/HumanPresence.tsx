"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface HumanProps {
  reducedMotion: boolean;
}

function AthleticPersonMesh({
  shirtColor = "#20242c",
  shortColor = "#111317",
}: {
  shirtColor?: string;
  shortColor?: string;
}) {
  return (
    <group>
      {/* Torso */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <capsuleGeometry args={[0.14, 0.36, 8, 16]} />
        <meshStandardMaterial color={shirtColor} roughness={0.85} />
      </mesh>
      {/* Head + Subtle Hair Cap (smooth athletic proportions, no uncanny facial distortion) */}
      <mesh position={[0, 1.62, 0]} castShadow>
        <sphereGeometry args={[0.105, 16, 16]} />
        <meshStandardMaterial color="#8d6b58" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.66, -0.015]}>
        <sphereGeometry args={[0.106, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        <meshStandardMaterial color="#18191d" roughness={0.9} />
      </mesh>
      {/* Pelvis / Shorts */}
      <mesh position={[0, 0.88, 0]} castShadow>
        <cylinderGeometry args={[0.135, 0.145, 0.2, 16]} />
        <meshStandardMaterial color={shortColor} roughness={0.88} />
      </mesh>
    </group>
  );
}

function TreadmillRunner({
  position,
  rotationY,
  reducedMotion,
  phaseOffset = 0,
  shirtColor = "#252a33",
  shoeColor = "#dfd72c",
}: {
  position: [number, number, number];
  rotationY: number;
  reducedMotion: boolean;
  phaseOffset?: number;
  shirtColor?: string;
  shoeColor?: string;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime() * 5.2 + phaseOffset;
    const stride = Math.sin(t) * 0.42;
    if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -stride * 0.85 - 0.35;
    if (rightArmRef.current) rightArmRef.current.rotation.x = stride * 0.85 - 0.35;
    if (rootRef.current) {
      rootRef.current.position.y = position[1] + Math.abs(Math.cos(t)) * 0.035;
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={[0, rotationY, 0]}>
      <AthleticPersonMesh shirtColor={shirtColor} shortColor="#111317" />
      {/* Left & Right Arms */}
      <group ref={leftArmRef} position={[-0.2, 1.35, 0]}>
        <mesh position={[0, -0.22, 0.06]} rotation={[-0.35, 0, 0]} castShadow>
          <capsuleGeometry args={[0.042, 0.36, 6, 12]} />
          <meshStandardMaterial color="#8d6b58" roughness={0.74} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[0.2, 1.35, 0]}>
        <mesh position={[0, -0.22, 0.06]} rotation={[-0.35, 0, 0]} castShadow>
          <capsuleGeometry args={[0.042, 0.36, 6, 12]} />
          <meshStandardMaterial color="#8d6b58" roughness={0.74} />
        </mesh>
      </group>
      {/* Left & Right Legs */}
      <group ref={leftLegRef} position={[-0.09, 0.82, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow>
          <capsuleGeometry args={[0.055, 0.62, 6, 12]} />
          <meshStandardMaterial color="#181b21" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.74, 0.04]}>
          <boxGeometry args={[0.095, 0.075, 0.2]} />
          <meshStandardMaterial color={shoeColor} roughness={0.6} />
        </mesh>
      </group>
      <group ref={rightLegRef} position={[0.09, 0.82, 0]}>
        <mesh position={[0, -0.36, 0]} castShadow>
          <capsuleGeometry args={[0.055, 0.62, 6, 12]} />
          <meshStandardMaterial color="#181b21" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.74, 0.04]}>
          <boxGeometry args={[0.095, 0.075, 0.2]} />
          <meshStandardMaterial color={shoeColor} roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

function SeatedCurlAthlete({
  position,
  rotationY,
  reducedMotion,
}: {
  position: [number, number, number];
  rotationY: number;
  reducedMotion: boolean;
}) {
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime() * 1.9;
    const leftLift = (Math.sin(t) * 0.5 + 0.5) * 1.15;
    const rightLift = (Math.sin(t + Math.PI) * 0.5 + 0.5) * 1.15;
    if (leftForearmRef.current) leftForearmRef.current.rotation.x = -0.3 - leftLift;
    if (rightForearmRef.current) rightForearmRef.current.rotation.x = -0.3 - rightLift;
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Seated Torso */}
      <group position={[0, -0.36, 0]}>
        <AthleticPersonMesh shirtColor="#1c2026" shortColor="#0f1115" />
        {/* Upper Arms + Articulated Curl Forearms */}
        {[-0.2, 0.2].map((x, idx) => (
          <group key={idx} position={[x, 1.32, 0]}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <capsuleGeometry args={[0.044, 0.2, 6, 12]} />
              <meshStandardMaterial color="#8a6855" roughness={0.74} />
            </mesh>
            <group
              ref={idx === 0 ? leftForearmRef : rightForearmRef}
              position={[0, -0.26, 0]}
              rotation={[-0.6, 0, 0]}
            >
              <mesh position={[0, -0.13, 0]}>
                <capsuleGeometry args={[0.038, 0.2, 6, 12]} />
                <meshStandardMaterial color="#8a6855" roughness={0.74} />
              </mesh>
              {/* Dumbbell in hand */}
              <mesh position={[0, -0.26, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.048, 0.048, 0.22, 12]} />
                <meshStandardMaterial color="#111317" roughness={0.7} metalness={0.35} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
      {/* Seated Thighs & Lower Legs */}
      {[-0.1, 0.1].map((x, idx) => (
        <group key={idx} position={[x, 0.48, 0.16]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.06, 0.34, 6, 12]} />
            <meshStandardMaterial color="#14161b" roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.22, 0.18]} castShadow>
            <capsuleGeometry args={[0.048, 0.36, 6, 12]} />
            <meshStandardMaterial color="#8a6855" roughness={0.74} />
          </mesh>
          <mesh position={[0, -0.44, 0.23]}>
            <boxGeometry args={[0.095, 0.07, 0.2]} />
            <meshStandardMaterial color="#e2e5ea" roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function HumanPresence({ reducedMotion }: HumanProps) {
  return (
    <group>
      {/* Athlete 1: Steady jog on West Treadmill #1 */}
      <TreadmillRunner
        position={[-11.45, 0.25, 3.6]}
        rotationY={Math.PI / 2}
        reducedMotion={reducedMotion}
      />
      {/* Athlete 2: Seated alternating curls on Free Weights Flat Bench #1 */}
      <SeatedCurlAthlete
        position={[9.4, 0.06, -7.6]}
        rotationY={Math.PI / 2}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
