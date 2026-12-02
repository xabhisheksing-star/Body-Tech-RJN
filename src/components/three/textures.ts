"use client";

import * as THREE from "three";

export interface GymTextureSet {
  rubberAlbedo: THREE.Texture | null;
  rubberBump: THREE.Texture | null;
  concreteAlbedo: THREE.Texture | null;
  concreteBump: THREE.Texture | null;
  claddingAlbedo: THREE.Texture | null;
  claddingBump: THREE.Texture | null;
  turfAlbedo: THREE.Texture | null;
  woodAlbedo: THREE.Texture | null;
  knurlBump: THREE.Texture | null;
  leatherBump: THREE.Texture | null;
}

function loadRepeatingTexture(
  loader: THREE.TextureLoader,
  url: string,
  repeatX: number,
  repeatY: number,
  isSRGB: boolean
): THREE.Texture {
  const tex = loader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createGymTextureSet(): GymTextureSet {
  if (typeof window === "undefined") {
    return {
      rubberAlbedo: null,
      rubberBump: null,
      concreteAlbedo: null,
      concreteBump: null,
      claddingAlbedo: null,
      claddingBump: null,
      turfAlbedo: null,
      woodAlbedo: null,
      knurlBump: null,
      leatherBump: null,
    };
  }
  const loader = new THREE.TextureLoader();
  return {
    rubberAlbedo: loadRepeatingTexture(
      loader,
      "/textures/rubber-floor-albedo.png",
      14,
      11,
      true
    ),
    rubberBump: loadRepeatingTexture(
      loader,
      "/textures/rubber-floor-bump.png",
      14,
      11,
      false
    ),
    concreteAlbedo: loadRepeatingTexture(
      loader,
      "/textures/concrete-albedo.png",
      6,
      4,
      true
    ),
    concreteBump: loadRepeatingTexture(
      loader,
      "/textures/concrete-bump.png",
      6,
      4,
      false
    ),
    claddingAlbedo: loadRepeatingTexture(
      loader,
      "/textures/facade-cladding-albedo.png",
      8,
      2,
      true
    ),
    claddingBump: loadRepeatingTexture(
      loader,
      "/textures/facade-cladding-bump.png",
      8,
      2,
      false
    ),
    turfAlbedo: loadRepeatingTexture(loader, "/textures/turf-albedo.png", 1, 2, true),
    woodAlbedo: loadRepeatingTexture(
      loader,
      "/textures/wood-platform-albedo.png",
      2,
      2,
      true
    ),
    knurlBump: loadRepeatingTexture(loader, "/textures/steel-knurl-bump.png", 6, 2, false),
    leatherBump: loadRepeatingTexture(
      loader,
      "/textures/upholstery-bump.png",
      3,
      3,
      false
    ),
  };
}

export function disposeGymTextureSet(set: GymTextureSet) {
  Object.values(set).forEach((tex) => {
    tex?.dispose();
  });
}
