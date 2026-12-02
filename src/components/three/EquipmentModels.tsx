"use client";

import type { PreviewModelType } from "@/data/gym-config";
import { SquatRackModel } from "@/components/three/equipment/StrengthMachines";
import {
  DumbbellRackTieredModel,
  LiftingPlatformModel,
} from "@/components/three/equipment/FreeWeightsZone";
import {
  KettlebellRackModel,
  TreadmillModel,
} from "@/components/three/equipment/CardioAndFunctional";

export function FacilityPreviewModel({ type }: { type: PreviewModelType }) {
  switch (type) {
    case "rack":
      return <SquatRackModel position={[0, -1.05, 0]} scale={0.72} />;
    case "dumbbell":
      return <DumbbellRackTieredModel position={[0, -0.45, 0]} scale={0.75} />;
    case "treadmill":
      return <TreadmillModel position={[0, -0.5, 0]} scale={0.95} />;
    case "kettlebell":
      return <KettlebellRackModel position={[0, -0.42, 0]} scale={1.1} />;
    case "platform":
      return <LiftingPlatformModel position={[0, -0.22, 0]} scale={0.82} />;
  }
}
