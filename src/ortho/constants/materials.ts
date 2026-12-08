/**
 * Physically Based Clinical Materials Library for OrthoSim 3D.
 * Tuned for studio lighting + PMREM environment reflections so enamel, roots,
 * gingiva, lips, stainless steel, NiTi, TMA, titanium TADs, and elastomerics
 * look photorealistic yet clinically legible.
 */

import * as THREE from 'three';

export function createMaterials() {
  // Crown enamel: vertex-colored subtle ivory-cervical to pearl-incisal gradient + wet clearcoat
  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, // multiplied by vertex colors
    vertexColors: true,
    roughness: 0.16,
    metalness: 0.0,
    clearcoat: 0.92,
    clearcoatRoughness: 0.11,
    reflectivity: 0.65,
    sheen: 0.18,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(0xfff6e5)
  });

  // Highlighted tooth enamel (when selected in inspector)
  const enamelSelected = new THREE.MeshPhysicalMaterial({
    color: 0xd8f3ff,
    vertexColors: true,
    roughness: 0.15,
    metalness: 0.0,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
    emissive: new THREE.Color(0x1e6091),
    emissiveIntensity: 0.18
  });

  // Root cementum / dentin: warmer, slightly matte ivory-ochre
  const root = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.54,
    metalness: 0.0,
    clearcoat: 0.12,
    clearcoatRoughness: 0.6
  });

  // Attached gingiva & alveolar mucosa (vertex-colored coral pink -> deeper mucosa)
  const gingiva = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.34,
    metalness: 0.0,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xffb5be),
    sheenRoughness: 0.5,
    transparent: false,
    opacity: 1.0,
    side: THREE.DoubleSide
  });

  // Soft anatomical face & lips (opaque matte-satin organic skin by default; fades cleanly on opacity slider)
  const lips = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.64,
    metalness: 0.0,
    clearcoat: 0.06,
    clearcoatRoughness: 0.58,
    sheen: 0.30,
    sheenColor: new THREE.Color(0xf7c5b6),
    sheenRoughness: 0.68,
    transparent: false,
    opacity: 1.0,
    side: THREE.DoubleSide
  });

  // Medical-grade 316L Stainless Steel (brackets, molar tubes, SS archwires, hooks, buttons, TPA)
  const stainlessSteel = new THREE.MeshPhysicalMaterial({
    color: 0xdde3ea,
    metalness: 0.94,
    roughness: 0.16,
    clearcoat: 0.35,
    clearcoatRoughness: 0.12
  });

  // Slightly darker brushed steel for bracket mesh pads / recessed slots
  const brushedSteel = new THREE.MeshStandardMaterial({
    color: 0xaab4c0,
    metalness: 0.88,
    roughness: 0.36
  });

  // Nickel-Titanium (NiTi) superelastic archwire & coils (distinct subtle warm pewter-grey metallic tint)
  const niti = new THREE.MeshPhysicalMaterial({
    color: 0xc2c7cf,
    metalness: 0.86,
    roughness: 0.26,
    clearcoat: 0.2
  });

  // Beta-Titanium (TMA) alloy (subtle warm champagne-silver tone)
  const tma = new THREE.MeshPhysicalMaterial({
    color: 0xd4cbb8,
    metalness: 0.88,
    roughness: 0.28
  });

  // Titanium Grade 5 (Ti-6Al-4V) for orthodontic mini-implants (TADs)
  const titaniumTad = new THREE.MeshPhysicalMaterial({
    color: 0xb7c2d0,
    metalness: 0.9,
    roughness: 0.24,
    clearcoat: 0.25
  });

  // Anodized titanium collar accent for TADs (subtle clinical rose-gold / cyan-silver option)
  const tadAnodized = new THREE.MeshPhysicalMaterial({
    color: 0xd6b07a,
    metalness: 0.88,
    roughness: 0.22
  });

  // Composite resin (for bite turbos — translucent blue clinical bite-block resin)
  const biteTurboBlue = new THREE.MeshPhysicalMaterial({
    color: 0x3b8eea,
    roughness: 0.22,
    metalness: 0.0,
    clearcoat: 0.85,
    clearcoatRoughness: 0.15,
    transparent: true,
    opacity: 0.88
  });

  // Default elastomeric ligature tie (subtle pearl/silver clinical default)
  const ligatureDefault = new THREE.MeshPhysicalMaterial({
    color: 0xced7e3,
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.4,
    transparent: true,
    opacity: 0.92
  });

  // Default amber/natural latex orthodontic elastic
  const elasticAmber = new THREE.MeshPhysicalMaterial({
    color: 0xf0c97a,
    roughness: 0.42,
    metalness: 0.0,
    sheen: 0.25,
    sheenColor: new THREE.Color(0xffe5a8),
    transparent: true,
    opacity: 0.9
  });

  // Helper to create custom-colored elastomeric material (power chains, ligatures, colored elastics)
  const customElastomericCache = new Map();
  function getElastomericMaterial(color: number | string = 0x8ea4bd, opacity = 0.92) {
    const key = `${color}_${opacity}`;
    if (customElastomericCache.has(key)) return customElastomericCache.get(key);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color),
      roughness: 0.32,
      metalness: 0.04,
      clearcoat: 0.45,
      clearcoatRoughness: 0.24,
      transparent: opacity < 1,
      opacity
    });
    customElastomericCache.set(key, mat);
    return mat;
  }

  function getWireMaterial(alloy: string = 'ss') {
    const key = String(alloy).toLowerCase();
    if (key === 'niti' || key === 'cu-niti' || key === 'cuninti') return niti;
    if (key === 'tma' || key === 'beta-ti') return tma;
    return stainlessSteel;
  }

  return {
    enamel,
    enamelSelected,
    root,
    gingiva,
    lips,
    stainlessSteel,
    brushedSteel,
    niti,
    tma,
    titaniumTad,
    tadAnodized,
    biteTurboBlue,
    ligatureDefault,
    elasticAmber,
    getElastomericMaterial,
    getWireMaterial
  };
}
