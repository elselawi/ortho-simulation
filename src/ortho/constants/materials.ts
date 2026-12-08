/**
 * Physically Based Clinical Materials Library for OrthoSim 3D.
 *
 * Generates seamless tileable procedural DataTextures (zero DOM dependency — works in both
 * WebGL browsers and Node verification) and injects lightweight physically-inspired shaders:
 *   - Enamel: delicate horizontal perikymata normal map, glossy-labial / satin-fissure
 *     roughness modulation, warm dentin wrap-SSS, and opalescent incisal translucency
 *   - Gingiva: keratinized attached-gingiva orange-peel stippling normal map (masked strictly
 *     to attached gingiva), alveolar mucosa micro-vascularity map (apical to scalloped MGJ),
 *     crevice sulcus micro-AO, and living soft-tissue subsurface scattering on thin papillae
 *   - Root cementum: warm organic matte-satin cementum micro-grain (roughness 0.50-0.56)
 *   - Clinical metals & elastomerics: 316L SS, NiTi, TMA, Titanium Grade 5, and resin/latex
 */

import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Deterministic Seamless Tileable Procedural Texture Generators
// ---------------------------------------------------------------------------

function hash2D(ix: number, iy: number, period: number, seed: number): number {
  const px = ((ix % period) + period) % period;
  const py = ((iy % period) + period) % period;
  let h = (px * 374761393 + py * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function tileableValueNoise(u: number, v: number, period: number, seed: number): number {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy, period, seed);
  const b = hash2D(ix + 1, iy, period, seed);
  const c = hash2D(ix, iy + 1, period, seed);
  const d = hash2D(ix + 1, iy + 1, period, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function tileableFbm(u: number, v: number, basePeriod: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = basePeriod;
  for (let o = 0; o < octaves; o++) {
    sum += amp * tileableValueNoise(u, v, freq, seed + o * 31);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

/** Seamless tileable Worley / Voronoi distance for authentic attached-gingiva orange-peel stippling. */
function tileableWorleyDimple(u: number, v: number, cells: number, seed: number): number {
  const gx = u * cells;
  const gy = v * cells;
  const cx = Math.floor(gx);
  const cy = Math.floor(gy);
  let minD2 = 10.0;

  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = cx + dx;
      const ny = cy + dy;
      const jx = 0.18 + 0.64 * hash2D(nx, ny, cells, seed);
      const jy = 0.18 + 0.64 * hash2D(nx, ny, cells, seed + 17);
      const px = nx + jx - gx;
      const py = ny + jy - gy;
      const d2 = px * px + py * py;
      if (d2 < minD2) minD2 = d2;
    }
  }
  const d = Math.sqrt(minD2);
  // Soft dimple pit profile: gently indented center fading smoothly to surrounding ridge
  const pit = Math.max(0, 1.0 - d / 0.56);
  return 1.0 - pit * pit * (3 - 2 * pit) * 0.72;
}

/** Convert a scalar tileable heightfield [size x size] into a tangent-space normal DataTexture. */
function heightfieldToNormalTexture(
  heights: Float32Array,
  size: number,
  strength: number
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const idx = (x: number, y: number) => ((y + size) % size) * size + ((x + size) % size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = heights[idx(x - 1, y)];
      const hR = heights[idx(x + 1, y)];
      const hD = heights[idx(x, y - 1)];
      const hU = heights[idx(x, y + 1)];

      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.hypot(dx, dy, dz);

      const p = (y * size + x) * 4;
      data[p] = Math.round((dx * invLen * 0.5 + 0.5) * 255);
      data[p + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      data[p + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      data[p + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/** Delicate horizontal enamel perikymata (incremental growth lines) + subtle prism micro-texture. */
function createEnamelPerikymataNormalMap(size = 256): THREE.DataTexture {
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Gentle organic warp so perikymata ridges look biological, never machine-ruled
      const warp = (tileableFbm(u, v, 4, 2, 11) - 0.5) * 0.42;
      const perikymata = Math.sin((v * 18.0 + warp) * Math.PI * 2.0) * 0.52;
      const fineStriation = Math.sin((v * 36.0 - warp * 0.6) * Math.PI * 2.0) * 0.16;
      const microGrain = (tileableFbm(u, v, 16, 2, 29) - 0.5) * 0.22;
      heights[y * size + x] = 0.5 + 0.22 * (perikymata + fineStriation + microGrain);
    }
  }
  return heightfieldToNormalTexture(heights, size, 1.35);
}

/** Organic enamel gloss/roughness micro-variation map (kept near 0.85..1.0 for wet clinical luster). */
function createEnamelRoughnessMap(size = 128): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n = tileableFbm(u, v, 8, 3, 53);
      const val = Math.round((0.84 + 0.16 * n) * 255);
      const p = (y * size + x) * 4;
      data[p] = val;
      data[p + 1] = val;
      data[p + 2] = val;
      data[p + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/** Authentic orange-peel dimpling normal map applied strictly to keratinized attached gingiva. */
function createGingivaStippleNormalMap(size = 256): THREE.DataTexture {
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Dual-scale cellular orange-peel stippling + subtle organic mucosal undulation
      const dimpleA = tileableWorleyDimple(u, v, 16, 101);
      const dimpleB = tileableWorleyDimple(u + 0.37, v + 0.19, 24, 211);
      const macroUndul = tileableFbm(u, v, 6, 3, 307);
      heights[y * size + x] = dimpleA * 0.56 + dimpleB * 0.24 + macroUndul * 0.20;
    }
  }
  return heightfieldToNormalTexture(heights, size, 1.55);
}

/**
 * Procedural alveolar mucosa micro-vascularity map:
 *   RGB = subtle crimson-violet branching sub-mucosal capillary network + tissue mottling
 *   A   = subtle mucosal moisture variation
 */
function createGingivaVascularMap(size = 256): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Domain-warped ridged noise produces organic branching dendritic capillary filaments!
      const wx = tileableFbm(u, v, 4, 2, 401) * 0.18;
      const wy = tileableFbm(u + 0.43, v + 0.27, 4, 2, 439) * 0.18;

      const r1 = 1.0 - Math.abs(tileableFbm(u + wx, v + wy, 6, 3, 503) * 2.0 - 1.0);
      const veinPrimary = Math.pow(Math.max(0, r1), 10.0);

      const r2 = 1.0 - Math.abs(tileableFbm(u * 2.0 - wy, v * 2.0 + wx, 8, 2, 607) * 2.0 - 1.0);
      const veinFine = Math.pow(Math.max(0, r2), 14.0) * 0.65;

      const capMask = Math.min(1.0, veinPrimary + veinFine);
      const mottle = tileableFbm(u, v, 8, 3, 709);

      // Encode soft neutral rose tint (1.0) darkening subtly along fine micro-capillaries
      const rCol = 0.98 + 0.02 * mottle - capMask * 0.08;
      const gCol = 0.96 + 0.03 * mottle - capMask * 0.28;
      const bCol = 0.97 + 0.03 * mottle - capMask * 0.22;
      const wetA = 0.82 + 0.18 * mottle;

      const p = (y * size + x) * 4;
      data[p] = Math.round(Math.max(0, Math.min(1, rCol)) * 255);
      data[p + 1] = Math.round(Math.max(0, Math.min(1, gCol)) * 255);
      data[p + 2] = Math.round(Math.max(0, Math.min(1, bCol)) * 255);
      data[p + 3] = Math.round(Math.max(0, Math.min(1, wetA)) * 255);
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/** Organic root cementum / dentin normal map (matte-satin incremental striations + micro-grain). */
function createCementumNormalMap(size = 128): THREE.DataTexture {
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const striae = Math.sin((v * 10.0 + tileableFbm(u, v, 4, 2, 811) * 0.4) * Math.PI * 2.0) * 0.25;
      const grain = tileableFbm(u, v, 14, 3, 853) * 0.75;
      heights[y * size + x] = 0.5 + 0.35 * (striae + grain - 0.375);
    }
  }
  return heightfieldToNormalTexture(heights, size, 1.45);
}

// ---------------------------------------------------------------------------
// Shader Injections (Enamel Opalescent SSS & Living Gingival SSS)
// ---------------------------------------------------------------------------

function applyEnamelShader(mat: THREE.MeshPhysicalMaterial, key: string) {
  mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec4 aEnamel;
varying vec4 vEnamel;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vEnamel = aEnamel;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec4 vEnamel;`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
// Glossy hydrated labial enamel (~0.10-0.13) -> satin-matte posterior developmental fissures (~0.33)
roughnessFactor = clamp(mix(roughnessFactor, 0.34, vEnamel.y) + 0.035 * vEnamel.w, 0.085, 0.42);`
      )
      .replace(
        'mapN.xy *= normalScale;',
        `// Apply delicate horizontal perikymata mainly on labial/buccal enamel surfaces
mapN.xy *= normalScale * (0.18 + 0.82 * vEnamel.z);`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
{
  // Subtle enamel/dentin subsurface wrap scattering + opalescent incisal translucency
  float fresnel = pow(1.0 - saturate(dot(geometryNormal, geometryViewDir)), 2.6);
  vec3 enamelSSS = vec3(0.0);
  #if NUM_DIR_LIGHTS > 0
  for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
    vec3 lDir = directionalLights[i].direction;
    vec3 lCol = directionalLights[i].color;
    // Soft wrap-diffuse subsurface scatter warming shadow transitions through underlying dentin
    float nDotL = dot(geometryNormal, lDir);
    float wrapDiff = saturate((nDotL + 0.32) / 1.32) - saturate(nDotL);
    vec3 dentinTint = mix(vec3(0.98, 0.94, 0.86), vec3(1.0, 0.86, 0.68), vEnamel.w);
    enamelSSS += lCol * dentinTint * wrapDiff * 0.14;

    // Backlit opalescent translucency on thin anterior incisal third
    vec3 backH = normalize(lDir + geometryNormal * 0.35);
    float backScatter = pow(saturate(dot(geometryViewDir, -backH)), 2.8);
    enamelSSS += lCol * vec3(0.74, 0.85, 0.98) * backScatter * vEnamel.x * 0.22;
  }
  #endif
  // Subtle cool-opalescent edge sheen + delicate warm dentin scatter
  vec3 opalRim = vec3(0.80, 0.88, 0.97) * fresnel * vEnamel.x * 0.085;
  reflectedLight.directDiffuse += (enamelSSS + opalRim) * diffuseColor.rgb;
  // Slightly soften specular glare inside deep occlusal fissures so groove anatomy stays crisp
  reflectedLight.directSpecular *= (1.0 - 0.55 * vEnamel.y);
  reflectedLight.indirectSpecular *= (1.0 - 0.48 * vEnamel.y);
}`
      );
  };
}

function applyGingivaShader(
  mat: THREE.MeshPhysicalMaterial,
  vascularMap: THREE.DataTexture
) {
  mat.customProgramCacheKey = () => 'ortho_gingiva_sss_v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uVascularMap = { value: vascularMap };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec4 aTissue;
varying vec4 vTissue;
varying vec2 vTissueUv;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vTissue = aTissue;
vTissueUv = uv;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D uVascularMap;
varying vec4 vTissue;
varying vec2 vTissueUv;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  // Blend delicate sub-mucosal micro-vascularity strictly into alveolar mucosa (past scalloped MGJ)
  vec4 vascSample = texture2D(uVascularMap, vTissueUv * vec2(1.35, 1.15));
  float vascMask = clamp(vTissue.y, 0.0, 1.0);
  diffuseColor.rgb *= mix(vec3(1.0), vascSample.rgb, vascMask * 0.55);
  // Subtle healthy organic micro-mottling on attached gingiva
  float attachedMottle = 0.97 + 0.03 * vascSample.a;
  diffuseColor.rgb *= mix(1.0, attachedMottle, vTissue.x);
}`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
{
  // Keratinized attached gingiva: satin-stippled (~0.39)
  // Free gingival margin & papillae: smooth hydrated (~0.27)
  // Alveolar mucosa: wetter glossy vascular tissue (~0.23)
  float zoneRough = mix(0.28, 0.40, vTissue.x);
  zoneRough = mix(zoneRough, 0.22, vTissue.y);
  roughnessFactor = clamp(zoneRough, 0.18, 0.48);
}`
      )
      .replace(
        'mapN.xy *= normalScale;',
        `// Apply orange-peel stippling STRICTLY on keratinized attached gingiva (vTissue.x);
// free gingival margin, knife-edged papillae, and alveolar mucosa stay smooth & glossy!
mapN.xy *= normalScale * vTissue.x;`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
{
  // Living soft-tissue hemoglobin subsurface scattering (strongest on thin papillae & free margins!)
  float thinness = clamp(vTissue.z, 0.0, 1.0);
  float creviceAO = clamp(vTissue.w, 0.25, 1.0);
  vec3 sssTint = mix(vec3(0.92, 0.24, 0.28), vec3(1.0, 0.36, 0.34), thinness);
  vec3 tissueSSS = vec3(0.0);

  #if NUM_DIR_LIGHTS > 0
  for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
    vec3 lDir = directionalLights[i].direction;
    vec3 lCol = directionalLights[i].color;
    float nDotL = dot(geometryNormal, lDir);
    // Broad wrap-diffuse soft-tissue scattering softens dark terminators organically
    float wrapDiff = saturate((nDotL + 0.58) / 1.58) - saturate(nDotL);
    tissueSSS += lCol * sssTint * wrapDiff * (0.20 + 0.26 * thinness);

    // Translucent forward-scattered glow through knife-edged papilla tips & free gingival collar
    vec3 backH = normalize(lDir + geometryNormal * 0.42);
    float trans = pow(saturate(dot(geometryViewDir, -backH)), 2.4);
    tissueSSS += lCol * vec3(1.0, 0.32, 0.30) * trans * thinness * 0.28;
  }
  #endif

  // Apply crisp crevice AO darkening inside gingival sulcus, interdental col & rugae valleys
  float aoFactor = mix(0.66, 1.0, creviceAO);
  reflectedLight.directDiffuse = reflectedLight.directDiffuse * aoFactor + tissueSSS * diffuseColor.rgb * mix(0.80, 1.0, creviceAO);
  reflectedLight.indirectDiffuse *= aoFactor;
  reflectedLight.indirectSpecular *= mix(0.55, 1.0, creviceAO);
}`
      );
  };
}

// ---------------------------------------------------------------------------
// Public Materials Factory
// ---------------------------------------------------------------------------

export function createMaterials() {
  const enamelNormalMap = createEnamelPerikymataNormalMap(256);
  const enamelRoughnessMap = createEnamelRoughnessMap(128);
  const gingivaStippleNormalMap = createGingivaStippleNormalMap(256);
  const gingivaVascularMap = createGingivaVascularMap(256);
  const cementumNormalMap = createCementumNormalMap(128);

  // Crown enamel: wet hydrated hydroxyapatite clearcoat + perikymata micro-normal + opalescent SSS
  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, // multiplied by anatomically shaded vertex colors
    vertexColors: true,
    roughness: 0.115,
    roughnessMap: enamelRoughnessMap,
    metalness: 0.0,
    normalMap: enamelNormalMap,
    normalScale: new THREE.Vector2(0.11, 0.11),
    clearcoat: 0.94,
    clearcoatRoughness: 0.085,
    ior: 1.62, // physiological human enamel refractive index ~1.62
    reflectivity: 0.78,
    sheen: 0.12,
    sheenRoughness: 0.46,
    sheenColor: new THREE.Color(0xfff4e0)
  });
  applyEnamelShader(enamel, 'ortho_enamel_sss_v1');

  // Highlighted tooth enamel (when selected in clinical inspector)
  const enamelSelected = new THREE.MeshPhysicalMaterial({
    color: 0xd4f1ff,
    vertexColors: true,
    roughness: 0.13,
    roughnessMap: enamelRoughnessMap,
    metalness: 0.0,
    normalMap: enamelNormalMap,
    normalScale: new THREE.Vector2(0.10, 0.10),
    clearcoat: 0.95,
    clearcoatRoughness: 0.09,
    ior: 1.62,
    emissive: new THREE.Color(0x1b6ca8),
    emissiveIntensity: 0.22
  });
  applyEnamelShader(enamelSelected, 'ortho_enamel_selected_v1');

  // Root cementum / dentin: warm organic matte-satin surface (roughness 0.52) with fine striations
  const root = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.52,
    metalness: 0.0,
    normalMap: cementumNormalMap,
    normalScale: new THREE.Vector2(0.18, 0.18),
    clearcoat: 0.08,
    clearcoatRoughness: 0.65,
    sheen: 0.12,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xeed7ae)
  });

  // Living attached gingiva & alveolar mucosa (stippling + micro-vascularity + hemoglobin SSS)
  const gingiva = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.34,
    metalness: 0.0,
    normalMap: gingivaStippleNormalMap,
    normalScale: new THREE.Vector2(0.24, 0.24),
    clearcoat: 0.58,
    clearcoatRoughness: 0.24, // natural moist saliva film sheen
    ior: 1.38,
    sheen: 0.22,
    sheenColor: new THREE.Color(0xffadb8),
    sheenRoughness: 0.52,
    transparent: false,
    opacity: 1.0,
    side: THREE.DoubleSide
  });
  applyGingivaShader(gingiva, gingivaVascularMap);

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
    color: 0xecf1f7,
    metalness: 0.92,
    roughness: 0.17,
    clearcoat: 0.38,
    clearcoatRoughness: 0.10
  });

  // Slightly darker brushed steel for bracket mesh pads / recessed slots
  const brushedSteel = new THREE.MeshStandardMaterial({
    color: 0xc2ccd8,
    metalness: 0.82,
    roughness: 0.34
  });

  // Nickel-Titanium (NiTi) superelastic archwire & coils (distinct subtle warm pewter-grey metallic tint)
  const niti = new THREE.MeshPhysicalMaterial({
    color: 0xc0c6ce,
    metalness: 0.87,
    roughness: 0.25,
    clearcoat: 0.20
  });

  // Beta-Titanium (TMA) alloy (subtle warm champagne-silver tone)
  const tma = new THREE.MeshPhysicalMaterial({
    color: 0xd4cbb8,
    metalness: 0.88,
    roughness: 0.27
  });

  // Titanium Grade 5 (Ti-6Al-4V) for orthodontic mini-implants (TADs)
  const titaniumTad = new THREE.MeshPhysicalMaterial({
    color: 0xb7c2d0,
    metalness: 0.90,
    roughness: 0.24,
    clearcoat: 0.25
  });

  // Anodized titanium collar accent for TADs
  const tadAnodized = new THREE.MeshPhysicalMaterial({
    color: 0xd6b07a,
    metalness: 0.88,
    roughness: 0.22
  });

  // 18k Surgical Gold (impacted canine traction chains)
  const surgicalGold = new THREE.MeshPhysicalMaterial({
    color: 0xe6bc5c,
    metalness: 0.94,
    roughness: 0.19,
    clearcoat: 0.35,
    clearcoatRoughness: 0.12
  });

  // Tooth-colored translucent bonding composite resin (fixed lingual retainers)
  const compositeResin = new THREE.MeshPhysicalMaterial({
    color: 0xf0eee8,
    roughness: 0.24,
    metalness: 0.0,
    clearcoat: 0.82,
    clearcoatRoughness: 0.16,
    transparent: true,
    opacity: 0.88
  });

  // Frosted translucent silicone/Teflon protective bumper sleeve on archwires
  const siliconeSleeve = new THREE.MeshPhysicalMaterial({
    color: 0xdce6f0,
    roughness: 0.38,
    metalness: 0.0,
    clearcoat: 0.35,
    transparent: true,
    opacity: 0.72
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
    color: 0xcbd5e1,
    roughness: 0.32,
    metalness: 0.05,
    clearcoat: 0.42,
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
  const customElastomericCache = new Map<string, THREE.MeshPhysicalMaterial>();
  function getElastomericMaterial(color: number | string = 0x8ea4bd, opacity = 0.92) {
    const key = `${color}_${opacity}`;
    const cached = customElastomericCache.get(key);
    if (cached) return cached;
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
    surgicalGold,
    compositeResin,
    siliconeSleeve,
    biteTurboBlue,
    ligatureDefault,
    elasticAmber,
    getElastomericMaterial,
    getWireMaterial
  };
}
