/**
 * Procedural Anatomical Gingiva & Alveolar Ridge Geometry Generator.
 *
 * Builds sculpted upper (maxillary + palatal vault & rugae) and lower (mandibular horseshoe)
 * gingival meshes that hug live tooth CEJ positions with:
 *   - Scalloped cervical margins & interdental papillae
 *   - Alveolar root eminences (juga alveolaria)
 *   - Healed edentulous ridge contour when teeth are marked `missing` (e.g. premolar extractions)
 *   - Realistic coral-pink attached gingiva -> rose alveolar mucosa vertex color gradient
 */

import type { ArchName } from '../core/scenarioTypes.ts';
import type { ToothEntry } from '../core/dentalModel.ts';
import type { ToothSpec } from '../constants/dentalData.ts';
import * as THREE from 'three';
import { ARCH_PARAMS, UPPER_ARCH_ORDER, LOWER_ARCH_ORDER } from '../constants/dentalData.ts';
import { evaluateArchCurve } from '../core/archMath.ts';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Create upper or lower gingival mesh group matching the current tooth entries.
 * @param {'upper'|'lower'} arch
 * @param {Map<string, Object>} toothEntries - map of FDI -> tooth instance ({ spec, baseline, pose, missing })
 * @param {THREE.Material} gingivaMaterial
 * @param {Object} options - { includeWisdom: boolean, archExpansion: number }
 */
/** One live tooth's cervical reference used to sweep the gingival margin. */
interface GingivaToothInfo {
  fdi: string;
  spec: ToothSpec;
  u: number;
  cej: THREE.Vector3;
  buccal: THREE.Vector3;
  missing: boolean;
}

/** Sample along the palatal rim, consumed by the vault builder. */
interface PalatalRimPoint {
  pt: THREE.Vector3;
  u: number;
}

export interface GingivaOptions {
  includeWisdom?: boolean;
  archExpansion?: number;
}

export function createGingivaGroup(
  arch: ArchName,
  toothEntries: Map<string, ToothEntry>,
  gingivaMaterial: THREE.Material,
  options: GingivaOptions = {}
) {
  const group = new THREE.Group();
  group.name = `gingiva_${arch}`;

  const ySign = ARCH_PARAMS[arch].ySign; // +1 upper, -1 lower
  const order = arch === 'upper' ? UPPER_ARCH_ORDER : LOWER_ARCH_ORDER;
  const includeWisdom = options.includeWisdom !== false;
  const archExpansion = options.archExpansion || 0;

  // Gather active (non-missing) tooth cervical centers & dimensions along arch
  const toothInfos: GingivaToothInfo[] = [];
  for (const fdi of order) {
    const entry = toothEntries.get(fdi);
    if (!entry) continue;
    if (entry.spec.position === 8 && !includeWisdom) continue;
    const cej = entry.currentCejPos ? entry.currentCejPos.clone() : entry.baseline.cejPos.clone();
    toothInfos.push({
      fdi,
      spec: entry.spec,
      u: entry.baseline.archParamU,
      cej,
      buccal: entry.baseline.eBuccal,
      missing: Boolean(entry.missing)
    });
  }

  // Determine arch parameter extent
  const maxU = includeWisdom ? 1.07 : 0.94;
  const uSamples = 148;
  const profSamples = 26; // cross-section around buccal -> crest -> lingual -> base

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const colMargin = new THREE.Color(0xeb9da4);
  const colAttached = new THREE.Color(0xdf7e87);
  const colMucosa = new THREE.Color(0xb84f5c);
  const colPalate = new THREE.Color(0xd77782);
  const tmpColor = new THREE.Color();

  // Store palatal/lingual rim stations to construct the maxillary palatal vault cleanly
  const palatalRimPts: PalatalRimPoint[] = [];

  for (let iu = 0; iu <= uSamples; iu++) {
    const tArch = iu / uSamples; // 0 (right end) -> 1 (left end)
    const u = -maxU + tArch * (2 * maxU);

    // Taper smoothly at posterior ends (tuberosity / retromolar pad)
    const endDist = Math.min(tArch, 1 - tArch);
    const endCap = smoothstep(0.0, 0.055, endDist);

    const pBase = evaluateArchCurve(arch, u, archExpansion);
    const eps = 0.003;
    const pPlus = evaluateArchCurve(arch, u + eps, archExpansion);
    const pMinus = evaluateArchCurve(arch, u - eps, archExpansion);
    const tangentRL = pPlus.clone().sub(pMinus).normalize();
    const eBuccal = new THREE.Vector3(-tangentRL.z, 0, tangentRL.x).normalize();

    // Find closest & second-closest teeth in XZ to sculpt cervical scallop, width, and papillae!
    let closest = null;
    let closestDist = Infinity;
    let toothInfluence = 0; // 1 right at tooth center, 0 in embrasure
    let rootEminence = 0;
    let weightedCejY = 0;
    let weightSum = 0;
    let halfThickB = 4.2;
    let halfThickL = 4.2;
    let isMissingSite = false;

    for (const info of toothInfos) {
      const dx = pBase.x - info.cej.x;
      const dz = pBase.z - info.cej.z;
      const dist = Math.hypot(dx, dz);
      const halfW = info.spec.mesiodistal * 0.5;

      if (dist < closestDist) {
        closestDist = dist;
        closest = info;
      }

      // Smooth Gaussian blending for ridge baseline height & width
      const w = Math.exp(-(dist * dist) / Math.max(12, halfW * halfW * 1.9));
      weightedCejY += info.cej.y * w;
      weightSum += w;

      if (!info.missing) {
        const normD = dist / Math.max(2.2, halfW * 0.92);
        if (normD < 1.35) {
          const bump = Math.exp(-normD * normD * 2.1);
          toothInfluence = Math.max(toothInfluence, bump);
          // Canine & central incisor have prominent labial alveolar root eminences
          const emScale = info.spec.position === 3 ? 0.95 : info.spec.position === 1 ? 0.65 : 0.45;
          rootEminence = Math.max(rootEminence, bump * emScale);
        }
      }
    }

    const baseCejY = weightSum > 1e-4 ? weightedCejY / weightSum : ySign * 7.8;

    if (closest) {
      isMissingSite = closest.missing;
      const dHalf = closest.spec.labiolingual * 0.5;
      // Narrower buccal/lingual margin right around CEJ neck, wider apically to encase roots
      halfThickB = dHalf * 0.86 + 0.55;
      halfThickL = dHalf * 0.86 + 0.55;
    }

    // Scalloped gingival margin:
    // At tooth center (toothInfluence ~ 1): hugs cervical enamel snug above CEJ
    // Between teeth (toothInfluence ~ 0.15..0.5): peaks coronally into interdental papilla!
    const papillaRise = isMissingSite
      ? -1.2 // slight healed extraction socket indentation
      : (1.0 - toothInfluence) * 2.15 * endCap;

    // Coronal margin Y (remember: coronal = toward occlusal plane = -ySign)
    const marginY = baseCejY - ySign * (1.15 + papillaRise);

    // Apical ridge height (encases roots ~15.5 mm apically)
    const ridgeDepth = (arch === 'upper' ? 15.8 : 14.8) * (0.68 + 0.32 * endCap);
    const apicalY = baseCejY + ySign * ridgeDepth;

    // Slight smooth shift of ridge center toward actual tooth CEJ buccal offset
    const ridgeCenter = pBase.clone();
    if (closest && !closest.missing) {
      const toCej = closest.cej.clone().sub(pBase);
      const radialShift = toCej.dot(eBuccal);
      ridgeCenter.addScaledVector(eBuccal, clamp(radialShift * 0.65, -2.5, 2.5));
    }

    // Build closed cross-section profile around the alveolar ridge at station iu:
    // parameter p in [0..1] sweeps:
    //   0.00 -> 0.30: Buccal apical vestibule -> attached gingiva -> buccal cervical margin
    //   0.30 -> 0.50: Interproximal crest (dips slightly into tooth socket so it never pokes through crowns!)
    //   0.50 -> 0.80: Lingual cervical margin -> lingual/palatal alveolar slope -> lingual apical base
    //   0.80 -> 1.00: Basal alveolar bone floor connecting lingual base back to buccal base
    for (let ip = 0; ip <= profSamples; ip++) {
      const p = ip / profSamples;
      let radialOffset = 0; // + = buccal, - = lingual
      let y = baseCejY;
      let col = colAttached;

      if (p <= 0.30) {
        // Buccal slope from apical vestibule (p=0) -> cervical margin (p=0.30)
        const s = p / 0.30; // 0 = apical, 1 = cervical margin
        // Concave vestibule flare apically, subtle root eminence in mid-attached gingiva, tight collar at margin
        const flare = (1 - s) * 1.85;
        const eminence = Math.sin(s * Math.PI) * rootEminence * 0.85;
        const collar = smoothstep(0.75, 1.0, s) * 0.55;
        radialOffset = (halfThickB + flare + eminence - collar) * endCap;
        y = THREE.MathUtils.lerp(apicalY, marginY, Math.pow(s, 0.85));

        if (s < 0.52) {
          tmpColor.lerpColors(colMucosa, colAttached, smoothstep(0.0, 0.52, s));
        } else {
          tmpColor.lerpColors(colAttached, colMargin, smoothstep(0.52, 1.0, s));
        }
        col = tmpColor;
      } else if (p <= 0.50) {
        // Gingival crest crossing from buccal margin (0.30) to lingual margin (0.50)
        const s = (p - 0.30) / 0.20; // 0 = buccal margin, 0.5 = mid crest, 1 = lingual margin
        const crestB = (halfThickB - 0.55) * endCap;
        const crestL = (halfThickL - 0.55) * endCap;
        radialOffset = THREE.MathUtils.lerp(crestB, -crestL, s);
        // Right over an active tooth center, recess crest slightly apically inside the tooth neck
        // so it NEVER pokes through thin incisor crowns; between teeth, keep papilla full!
        const socketDip = isMissingSite ? 0.35 : toothInfluence * 1.25 * Math.sin(s * Math.PI);
        y = marginY + ySign * socketDip;
        col = colMargin;
      } else if (p <= 0.80) {
        // Lingual/palatal slope from cervical margin (0.50) -> apical lingual base (0.80)
        const s = (p - 0.50) / 0.30; // 0 = margin, 1 = apical lingual base
        const flare = s * (arch === 'upper' ? 2.4 : 1.5);
        const collar = (1 - smoothstep(0.0, 0.25, s)) * 0.55;
        radialOffset = -(halfThickL + flare - collar) * endCap;
        y = THREE.MathUtils.lerp(marginY, apicalY, Math.pow(s, 0.9));

        if (s < 0.45) {
          tmpColor.lerpColors(colMargin, colAttached, smoothstep(0.0, 0.45, s));
        } else {
          tmpColor.lerpColors(colAttached, arch === 'upper' ? colPalate : colMucosa, smoothstep(0.45, 1.0, s));
        }
        col = tmpColor;

        if (arch === 'upper' && ip === Math.floor(0.80 * profSamples)) {
          const rimPt = ridgeCenter.clone().addScaledVector(eBuccal, radialOffset);
          rimPt.y = y;
          palatalRimPts.push({ pt: rimPt, u });
        }
      } else {
        // Smooth rounded basal alveolar border connecting lingual base (0.80) back to buccal base (1.0)
        const s = (p - 0.80) / 0.20;
        const baseL = -(halfThickL + (arch === 'upper' ? 2.4 : 1.5)) * endCap;
        const baseB = (halfThickB + 1.85) * endCap;
        radialOffset = THREE.MathUtils.lerp(baseL, baseB, s);
        const dome = Math.sin(s * Math.PI) * 1.4 * endCap;
        y = apicalY + ySign * dome;
        col = colMucosa;
      }

      const vx = ridgeCenter.x + eBuccal.x * radialOffset;
      const vz = ridgeCenter.z + eBuccal.z * radialOffset;
      positions.push(vx, y, vz);
      colors.push(col.r, col.g, col.b);
    }
  }

  const rowStride = profSamples + 1;
  for (let iu = 0; iu < uSamples; iu++) {
    for (let ip = 0; ip < profSamples; ip++) {
      const a = iu * rowStride + ip;
      const b = a + 1;
      const c = (iu + 1) * rowStride + ip;
      const d = c + 1;
      if (arch === 'upper') {
        indices.push(a, c, b);
        indices.push(b, c, d);
      } else {
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }
  }

  const ridgeGeom = new THREE.BufferGeometry();
  ridgeGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  ridgeGeom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ridgeGeom.setIndex(indices);
  ridgeGeom.computeVertexNormals();

  const ridgeMesh = new THREE.Mesh(ridgeGeom, gingivaMaterial);
  ridgeMesh.castShadow = true;
  ridgeMesh.receiveShadow = true;
  group.add(ridgeMesh);

  // Add sculpted Maxillary Palatal Vault with subtle Palatal Rugae!
  if (arch === 'upper' && palatalRimPts.length > 6) {
    const palateGeom = buildPalatalVaultGeometry(palatalRimPts);
    const palateMesh = new THREE.Mesh(palateGeom, gingivaMaterial);
    palateMesh.receiveShadow = true;
    group.add(palateMesh);
  }

  return group;
}

/**
 * Build an anatomical domed palatal vault spanning the inner maxillary alveolar ridge,
 * featuring subtle transverse palatal rugae behind the upper incisors.
 */
function buildPalatalVaultGeometry(rimPts: PalatalRimPoint[]): THREE.BufferGeometry {
  const rings = 10;
  const n = rimPts.length;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  // Vault apex centroid
  let sumZ = 0;
  let maxY = 0;
  for (const r of rimPts) {
    sumZ += r.pt.z;
    maxY = Math.max(maxY, r.pt.y);
  }
  const centerZ = sumZ / n - 1.5;
  const vaultApexY = maxY + 3.2;

  const colRim = new THREE.Color(0xd77782);
  const colVault = new THREE.Color(0xc96270);
  const colRugae = new THREE.Color(0xe18993);
  const tmp = new THREE.Color();

  for (let ir = 0; ir <= rings; ir++) {
    const f = ir / rings; // 0 = alveolar palatal rim -> 1 = palatal midline raphe
    for (let i = 0; i < n; i++) {
      const rp = rimPts[i].pt;
      const x = rp.x * (1 - f);
      // Posterior rim stays near posterior z, anterior curves smoothly into midline
      const targetZ = Math.min(rp.z, centerZ + (rp.z - centerZ) * 0.55);
      const z = THREE.MathUtils.lerp(rp.z, targetZ, Math.pow(f, 0.9));

      // Smooth anatomical palatal dome + subtle palatal rugae in anterior region (z > 4)
      const domeY = THREE.MathUtils.lerp(rp.y, vaultApexY, Math.sin(f * Math.PI * 0.5));
      let rugae = 0;
      if (z > 2 && z < 19 && f > 0.12 && f < 0.88) {
        const wave = Math.sin((z - 3) * 1.65 - Math.abs(x) * 0.25);
        rugae = Math.max(0, wave) * 0.35 * Math.sin(f * Math.PI) * smoothstep(19, 12, z);
      }
      const y = domeY - rugae;

      positions.push(x, y, z);
      tmp.lerpColors(colRim, colVault, f);
      if (rugae > 0.1) tmp.lerp(colRugae, 0.45);
      colors.push(tmp.r, tmp.g, tmp.b);
    }
  }

  for (let ir = 0; ir < rings; ir++) {
    for (let i = 0; i < n - 1; i++) {
      const a = ir * n + i;
      const b = a + 1;
      const c = (ir + 1) * n + i;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}
