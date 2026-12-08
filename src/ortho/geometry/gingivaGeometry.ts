/**
 * Procedural Anatomical Gingiva & Alveolar Ridge Geometry Generator.
 *
 * Builds high-resolution, UV-mapped upper (maxillary + seamless palatal vault, incisive papilla,
 * mid-palatal raphe & oblique rugae) and lower (mandibular horseshoe + retromolar pads) gingival
 * meshes that hug live tooth CEJ positions with:
 *   - Authentic high-low-high anterior gingival zeniths + subtle distal zenith shift on U1 & U3
 *   - Knife-edged pyramidal interdental papillae & interdental col (zero black triangles, zero bulging)
 *   - Feather-edged free gingival collar, crisp gingival sulcus shadow & subtle free gingival groove
 *   - Smooth organic alveolar root eminences (juga alveolaria) with subtle collagen blanching
 *   - Scalloped mucogingival junction (MGJ) separating stippled attached gingiva from vascular mucosa
 *   - Delicate anterior labial frenum & premolar buccal frena
 *   - Organic maxillary tuberosities & mandibular retromolar pads with closed rounded posterior caps
 *   - Smooth healed edentulous ridge contour when teeth have `missing: true`
 *   - 100% root encasement across all 32 teeth at gingivaOpacity === 1.0
 *
 * Custom vertex attribute `aTissue` (vec4):
 *   x = attached gingiva orange-peel stippling mask (strictly keratinized attached gingiva)
 *   y = alveolar mucosa vascularity & glossy wetness mask (apical to scalloped MGJ)
 *   z = thin-tissue subsurface scattering translucency mask (peaking at papilla tips & free margin)
 *   w = crevice ambient occlusion factor (darkening sulcus, interdental col & rugae valleys)
 */

import type { ArchName } from '../core/scenarioTypes.ts';
import type { ToothEntry } from '../core/dentalModel.ts';
import type { ToothSpec } from '../constants/dentalData.ts';
import * as THREE from 'three';
import { ARCH_PARAMS, UPPER_ARCH_ORDER, LOWER_ARCH_ORDER } from '../constants/dentalData.ts';
import { evaluateArchCurve } from '../core/archMath.ts';
import { evaluateCrownPoint } from './toothGeometry.ts';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/** One live tooth's cervical reference used to sweep the gingival margin cleanly. */
interface GingivaToothInfo {
  fdi: string;
  spec: ToothSpec;
  u: number;
  cej: THREE.Vector3;
  labialCej: THREE.Vector3;
  lingualCej: THREE.Vector3;
  buccal: THREE.Vector3;
  mesial: THREE.Vector3;
  missing: boolean;
}

/** Sample along the palatal rim, consumed by the seamless palatal vault builder. */
interface PalatalRimPoint {
  pt: THREE.Vector3;
  u: number;
  arcMm: number;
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

  // Gather live tooth cervical centers & exact labial/lingual CEJ world positions
  const toothInfos: GingivaToothInfo[] = [];
  let maxToothAbsU = 0.85;
  for (const fdi of order) {
    const entry = toothEntries.get(fdi);
    if (!entry) continue;
    if (entry.spec.position === 8 && !includeWisdom) continue;

    const cej = entry.currentCejPos ? entry.currentCejPos.clone() : entry.baseline.cejPos.clone();

    // Exact world-space labial and lingual CEJ points (accounting for torque/tip!)
    const labLocal = evaluateCrownPoint(entry.spec, Math.PI * 0.5, 0.0, entry.baseline.mesialSign);
    const lingLocal = evaluateCrownPoint(entry.spec, -Math.PI * 0.5, 0.0, entry.baseline.mesialSign);
    entry.group.updateMatrix();
    const labialCej = labLocal.clone().applyMatrix4(entry.group.matrix);
    const lingualCej = lingLocal.clone().applyMatrix4(entry.group.matrix);

    maxToothAbsU = Math.max(maxToothAbsU, Math.abs(entry.baseline.archParamU));
    toothInfos.push({
      fdi,
      spec: entry.spec,
      u: entry.baseline.archParamU,
      cej,
      labialCej,
      lingualCej,
      buccal: entry.baseline.eBuccal,
      mesial: entry.baseline.eMesial,
      missing: Boolean(entry.missing)
    });
  }

  // Terminate smoothly just behind the terminal molar as a natural maxillary tuberosity / retromolar pad
  const maxU = maxToothAbsU + (includeWisdom ? 0.090 : 0.112);
  const uSamples = 280;
  const profSamples = 40;

  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const tissues: number[] = [];
  const indices: number[] = [];

  // Lifelike healthy clinical gingival color palette:
  // Soft coral-rose keratinized attached gingiva, delicate pale coral margin,
  // natural rose-pink vascular alveolar mucosa (never harsh dark wine-red!)
  const colSulcus = new THREE.Color(0xb85968);
  const colMargin = new THREE.Color(0xe89ba6);
  const colPapilla = new THREE.Color(0xe38d9a);
  const colAttached = new THREE.Color(0xdf8290);
  const colEminence = new THREE.Color(0xeb9ca6); // subtle pale collagen blanching over bony eminences
  const colMucosa = new THREE.Color(0xc45e6e);
  const colVestibule = new THREE.Color(0xae4b5c);
  const colPalate = new THREE.Color(0xd87e8c);
  const tmpColor = new THREE.Color();

  const palatalRimPts: PalatalRimPoint[] = [];
  const palatalRimStationIdx = Math.floor(0.76 * profSamples);

  // Track cumulative arch length in mm for isotropic world-space UV mapping
  let cumulativeArcMm = 0;
  let prevArchPt: THREE.Vector3 | null = null;

  // Store first and last ring positions so we can seal both posterior tuberosity/retromolar ends cleanly
  const firstRingCenters: THREE.Vector3[] = [];
  const lastRingCenters: THREE.Vector3[] = [];

  for (let iu = 0; iu <= uSamples; iu++) {
    const tArch = iu / uSamples; // 0 (right end) -> 1 (left end)
    const u = -maxU + tArch * (2 * maxU);
    const absU = Math.abs(u);

    const pBase = evaluateArchCurve(arch, u, archExpansion);
    if (prevArchPt) cumulativeArcMm += pBase.distanceTo(prevArchPt);
    prevArchPt = pBase.clone();

    const eps = 0.003;
    const pPlus = evaluateArchCurve(arch, u + eps, archExpansion);
    const pMinus = evaluateArchCurve(arch, u - eps, archExpansion);
    const tangentRL = pPlus.clone().sub(pMinus).normalize();
    const eBuccal = new THREE.Vector3(-tangentRL.z, 0, tangentRL.x).normalize();

    // Smooth anatomical posterior tuberosity (upper) / retromolar pad (lower) termination:
    // Keeps full alveolar width over the terminal molar's distal root, then rounds smoothly into a closed dome
    const endDist = Math.min(tArch, 1 - tArch);
    const endDomeT = smoothstep(0.0, 0.042, endDist);
    const endCurve = Math.sin(endDomeT * Math.PI * 0.5);
    const endThickScale = 0.28 + 0.72 * Math.pow(endCurve, 0.58);
    const endHeightScale = 0.72 + 0.28 * Math.pow(endCurve, 0.58);

    // Subtle organic retromolar pad rise (mandible) / maxillary tuberosity fullness behind terminal molar
    const terminalPadZone = smoothstep(maxToothAbsU + 0.005, maxToothAbsU + 0.04, absU) * endCurve;
    const retromolarRise = arch === 'lower' ? terminalPadZone * 0.90 : terminalPadZone * 0.25;

    // Blend live tooth cervical geometry along arch using tangential (mesiodistal) projection
    let notCoveredProb = 1.0;
    let rootEminenceSum = 0;
    let rootEminenceWeight = 0;
    let weightedLabialCejY = 0;
    let weightedLingualCejY = 0;
    let weightedRadialShift = 0;
    let weightedHalfThickB = 0;
    let weightedHalfThickL = 0;
    let weightedPapillaHeight = 0;
    let weightSum = 0;
    let missingWeight = 0;
    let closestPos = 6;
    let closestDist = Infinity;

    for (const info of toothInfos) {
      const dx = pBase.x - info.cej.x;
      const dz = pBase.z - info.cej.z;
      const dist = Math.hypot(dx, dz);
      const halfW = info.spec.mesiodistal * 0.5;
      if (dist > halfW * 3.5 + 4.0) continue;

      const signedMesial = dx * info.mesial.x + dz * info.mesial.z;
      const tangentDist = Math.abs(signedMesial);

      if (tangentDist < closestDist) {
        closestDist = tangentDist;
        closestPos = info.spec.position;
      }

      // Tight tangential Gaussian keeps lateral incisor's ~0.95 mm coronal zenith step crisp & distinct
      const w = Math.exp(-(tangentDist * tangentDist) / Math.max(2.9, halfW * halfW * 0.42));
      weightedLabialCejY += info.labialCej.y * w;
      weightedLingualCejY += info.lingualCej.y * w;

      // Track midpoint between labial and lingual CEJ along eBuccal so ridge hugs torqued roots smoothly
      const midCejX = (info.labialCej.x + info.lingualCej.x) * 0.5;
      const midCejZ = (info.labialCej.z + info.lingualCej.z) * 0.5;
      const radialToCej = (midCejX - pBase.x) * eBuccal.x + (midCejZ - pBase.z) * eBuccal.z;
      weightedRadialShift += radialToCej * w;

      // Compute exact labial and lingual cervical enamel reach relative to midCej
      const labReach = Math.max(
        info.spec.labiolingual * 0.44,
        (info.labialCej.x - midCejX) * eBuccal.x + (info.labialCej.z - midCejZ) * eBuccal.z
      );
      const lingReach = Math.max(
        info.spec.labiolingual * 0.44,
        -((info.lingualCej.x - midCejX) * eBuccal.x + (info.lingualCej.z - midCejZ) * eBuccal.z)
      );

      // Guaranteed root encasement padding for multi-rooted teeth & lingually-torqued roots
      const multiRootPadB = info.spec.roots === 3 ? 1.55 : info.spec.roots === 2 ? 1.05 : 0.40;
      const multiRootPadL = info.spec.roots === 3 ? 1.50 : info.spec.roots === 2 ? 0.85 : 0.42;
      const rootTorqueOut = Math.max(0, -info.spec.defaultTorque) * 0.135;
      const bThick = labReach + 0.52 + multiRootPadB * 0.62 + rootTorqueOut * 0.72;
      const lThick = lingReach + 0.52 + multiRootPadL * 0.65;

      weightedHalfThickB += bThick * w;
      weightedHalfThickL += lThick * w;

      // Per-region anatomical papilla height calibrated to 50-40-30 connector apical borders
      const pos = info.spec.position;
      const localPapH =
        arch === 'upper'
          ? pos === 1
            ? 4.35
            : pos === 2
              ? 4.15
              : pos === 3
                ? 3.85
                : pos <= 5
                  ? 3.15
                  : 2.45
          : pos <= 2
            ? 3.85
            : pos === 3
              ? 3.70
              : pos <= 5
                ? 2.95
                : 2.35;
      weightedPapillaHeight += localPapH * w;

      if (info.missing) missingWeight += w;
      weightSum += w;

      if (!info.missing) {
        // Authentic distal gingival zenith shift (~13% of crown width) on upper centrals & canines;
        // centered on laterals, lower incisors, premolars & molars!
        const zenithShift =
          arch === 'upper' && (info.spec.position === 1 || info.spec.position === 3)
            ? -halfW * 0.135
            : 0;
        const effTanDist = Math.abs(signedMesial - zenithShift);

        const normD = effTanDist / Math.max(1.75, halfW * 0.89);
        if (normD < 1.55) {
          const bump = Math.exp(-normD * normD * 3.15);
          notCoveredProb *= 1.0 - clamp(bump, 0, 0.998);

          // Soft, realistic organic alveolar root eminences (juga alveolaria):
          // Prominent over canines, gentle over centrals, recessed over laterals (lateral fossa!)
          const emScale =
            pos === 3
              ? 0.92
              : pos === 1
                ? 0.56
                : pos === 4
                  ? 0.44
                  : pos === 2
                    ? 0.16
                    : 0.34;
          const emBump = Math.exp(-normD * normD * 1.95); // broader, smoother — zero corrugated stripes!
          rootEminenceSum += emBump * emScale;
          rootEminenceWeight += emBump;
        }
      }
    }

    const toothCoverage = clamp(1.0 - notCoveredProb, 0, 1);
    const rootEminence =
      rootEminenceWeight > 0.01 ? clamp(rootEminenceSum / Math.max(1.0, rootEminenceWeight), 0, 1.0) : 0;
    const baseLabCejY = weightSum > 1e-4 ? weightedLabialCejY / weightSum : ySign * 7.5;
    const baseLingCejY = weightSum > 1e-4 ? weightedLingualCejY / weightSum : ySign * 7.5;
    const halfThickB = weightSum > 1e-4 ? weightedHalfThickB / weightSum : 4.2;
    const halfThickL = weightSum > 1e-4 ? weightedHalfThickL / weightSum : 4.2;
    const papillaArchFactor = weightSum > 1e-4 ? weightedPapillaHeight / weightSum : 2.6;
    const missingFrac = weightSum > 1e-4 ? clamp(missingWeight / weightSum, 0, 1) : 0;

    // Healed edentulous ridge narrows slightly buccolingually & dips smoothly coronally
    const edentulousT = smoothstep(0.32, 0.85, missingFrac);
    const effThickB = halfThickB - edentulousT * 0.72;
    const effThickL = halfThickL - edentulousT * 0.58;

    // Knife-edged pyramidal interdental papillae:
    //   - Over tooth zenith (toothCoverage ~ 1): seats ~0.26 mm coronal to labial CEJ (zero overlap at v >= 0.22!)
    //   - In interproximal embrasure: rises cleanly to the apical boundary of the 50-40-30 connector
    //   - Posterior terminal pad: smooth organic tuberosity / retromolar pad contour
    const papillaShape = Math.pow(1.0 - toothCoverage, 1.22);
    const activePapillaRise = papillaShape * papillaArchFactor * smoothstep(maxToothAbsU + 0.04, maxToothAbsU - 0.01, absU);
    const healedRidgeDip = -0.95;
    const papillaRise = THREE.MathUtils.lerp(activePapillaRise, healedRidgeDip, edentulousT) + retromolarRise;

    // Coronal margin Y on buccal & lingual (coronal = toward occlusal plane = -ySign)
    const buccalMarginY = baseLabCejY - ySign * (0.26 + papillaRise);
    const lingualMarginY = baseLingCejY - ySign * (0.28 + papillaRise * 0.96);

    // Sculpted, non-boxy vestibular height contour encasing 100% of roots (longest over canines!)
    const caninePeak = 1.65 * Math.exp(-((absU - 0.31) ** 2) / 0.022);
    const anteriorFullness = 0.95 * smoothstep(0.65, 0.0, absU);
    const posteriorTaper = -1.10 * smoothstep(0.62, 1.12, absU);
    const baseDepth = arch === 'upper' ? 15.8 : 15.0;
    const ridgeDepth = (baseDepth + caninePeak + anteriorFullness + posteriorTaper) * endHeightScale;
    const apicalY = baseLabCejY + ySign * ridgeDepth;

    // Anatomical mucosal frena:
    // 1) Delicate anterior midline labial frenum (stronger in maxilla than mandible)
    const labialFrenumAmp = arch === 'upper' ? 0.56 : 0.34;
    const labialFrenum = Math.exp(-(u * u) / 0.00048) * labialFrenumAmp;
    // 2) Subtle bilateral buccal frena near 1st/2nd premolars (|u| ~ 0.48)
    const buccalFrenum = Math.exp(-((absU - 0.48) ** 2) / 0.0012) * (arch === 'upper' ? 0.28 : 0.22);

    // Smooth shift of ridge centerline to track live tooth buccal/lingual offsets
    const ridgeCenter = pBase.clone();
    if (weightSum > 1e-4) {
      const radialShift = weightedRadialShift / weightSum;
      ridgeCenter.addScaledVector(eBuccal, clamp(radialShift * 0.88, -2.8, 2.8));
    }

    const papillaWeight = clamp(
      (1.0 - toothCoverage) * 1.28 * (1 - edentulousT) * smoothstep(maxToothAbsU + 0.04, maxToothAbsU - 0.01, absU),
      0,
      1
    );

    // Scalloped mucogingival junction (MGJ) follows the gingival margin rhythm smoothly
    const mgjPos = clamp(0.45 + 0.055 * toothCoverage + 0.025 * Math.sin(u * 24.0), 0.36, 0.58);

    // Compute exact buccal/lingual crest thickness at margin (knife-edged taper at papillae!)
    const marginTightenB = 0.62 + (closestPos >= 6 ? 0.28 : 0.0);
    const marginTightenL = 0.58 + (closestPos >= 6 ? 0.24 : 0.0);
    const papillaKnifeTuckB = papillaWeight * (absU < 0.48 ? 1.38 : 1.05);
    const papillaKnifeTuckL = papillaWeight * (absU < 0.48 ? 1.22 : 0.95);

    const ringCenterAccum = new THREE.Vector3();

    // Cross-section sweep around the alveolar ridge at station iu:
    //   0.00 -> 0.36: Buccal vestibular reflection -> alveolar mucosa -> MGJ -> attached gingiva -> free gingival groove -> collar -> margin
    //   0.36 -> 0.50: Gingival sulcus / interdental col crossing cleanly inside tooth neck
    //   0.50 -> 0.78: Lingual/palatal collar -> attached gingiva -> palatal/lingual base
    //   0.78 -> 1.00: Smooth organic basal alveolar reflection connecting back to buccal vestibule
    for (let ip = 0; ip <= profSamples; ip++) {
      const p = ip / profSamples;
      let radialOffset = 0; // + = buccal, - = lingual
      let y = baseLabCejY;
      let col = colAttached;
      let stippleMask = 0;
      let mucosaMask = 0;
      let sssThinMask = 0.30;
      let creviceAO = 1.0;

      if (p <= 0.36) {
        const s = p / 0.36; // 0 = apical vestibular fold, 1 = free gingival margin

        // Smooth organic vestibular reflection (non-boxy gentle curve at apical border)
        const vestibuleTuck = (1 - smoothstep(0.0, 0.22, s)) * -0.95;
        // Fullness over alveolar root body ensures 100% root containment with natural convex cheek contour
        const midRidgeFlare = Math.sin(clamp(s * 1.08, 0, 1) * Math.PI * 0.72) * 1.92;
        // Soft, broad, organic alveolar root eminence (juga alveolaria) confined cleanly to mid-root zone
        // so the apical vestibular fold flows in one ultra-smooth organic arc!
        const eminence = Math.sin(smoothstep(0.26, 0.88, s) * Math.PI) * rootEminence * 0.34;
        // Delicate midline labial frenum + premolar buccal frena in vestibular/mucosa zone (fades before attached gingiva!)
        const frenumEnv = smoothstep(0.04, 0.20, s) * (1 - smoothstep(0.24, 0.62, s));
        const frenum = (labialFrenum + buccalFrenum) * frenumEnv;

        // Subtle free gingival groove (~1.1 mm apical to margin, s ~ 0.85) + delicate feather-edged free gingival collar
        const freeGingivaGroove = -0.065 * Math.exp(-((s - 0.84) ** 2) / 0.0022) * (1 - edentulousT) * (1 - papillaWeight * 0.7);
        const freeGingivaRoll =
          Math.sin(smoothstep(0.84, 1.0, s) * Math.PI) * 0.22 * (1 - edentulousT * 0.7) * (1 - papillaWeight * 0.55);

        // Knife-edged wedge taper into gingival embrasure at papillae + tight hug at tooth neck
        const papillaTuck = smoothstep(0.56, 1.0, s) * papillaKnifeTuckB;
        const marginTighten = smoothstep(0.82, 1.0, s) * marginTightenB;

        radialOffset =
          (effThickB +
            midRidgeFlare +
            vestibuleTuck +
            eminence +
            frenum +
            freeGingivaGroove +
            freeGingivaRoll -
            marginTighten -
            papillaTuck) *
          endThickScale;
        y = THREE.MathUtils.lerp(apicalY, buccalMarginY, Math.pow(s, 0.84));

        // Tissue zone masks & natural color transitions across scalloped MGJ
        const aboveMGJ = smoothstep(mgjPos - 0.07, mgjPos + 0.07, s);
        const isFreeMargin = smoothstep(0.82, 0.94, s);

        // Orange-peel stippling STRICTLY on keratinized attached gingiva (between MGJ and free gingival groove!)
        stippleMask = aboveMGJ * (1.0 - isFreeMargin) * (1.0 - papillaWeight * 0.75) * endDomeT;
        // Vascular glossy alveolar mucosa strictly apical to scalloped MGJ
        mucosaMask = 1.0 - aboveMGJ;
        // Thin-tissue SSS glow peaks at knife-edged papillae and feather-edged free gingival margin
        sssThinMask = clamp(0.24 + 0.30 * aboveMGJ + 0.42 * isFreeMargin + 0.34 * papillaWeight * smoothstep(0.60, 1.0, s), 0, 1);
        // Subtle sulcus & free gingival groove AO
        creviceAO = 1.0 - 0.44 * smoothstep(0.94, 1.0, s) * (0.4 + 0.6 * toothCoverage);

        if (s < mgjPos - 0.08) {
          tmpColor.lerpColors(colVestibule, colMucosa, smoothstep(0.0, mgjPos - 0.08, s));
        } else if (s < mgjPos + 0.09) {
          tmpColor.lerpColors(colMucosa, colAttached, smoothstep(mgjPos - 0.08, mgjPos + 0.09, s));
        } else {
          tmpColor.lerpColors(colAttached, colMargin, smoothstep(mgjPos + 0.09, 0.96, s));
          // Subtle pale collagen blanching over prominent bony eminences
          if (rootEminence > 0.25 && s < 0.84) {
            tmpColor.lerp(colEminence, (rootEminence - 0.2) * 0.22 * Math.sin(s * Math.PI));
          }
        }
        // Richer healthy rose tint on knife-edged interdental papillae
        if (s > 0.72 && papillaWeight > 0.08) {
          tmpColor.lerp(colPapilla, papillaWeight * 0.40 * smoothstep(0.72, 1.0, s));
        }
        // Crisp dark gingival sulcus micro-shadow right at enamel junction
        if (s > 0.95) {
          tmpColor.lerp(colSulcus, smoothstep(0.95, 1.0, s) * (0.35 + 0.35 * toothCoverage));
        }
        col = tmpColor;
      } else if (p <= 0.50) {
        // Gingival sulcus & interdental col crossing from buccal margin (0.36) -> lingual margin (0.50)
        const s = (p - 0.36) / 0.14; // 0 = buccal margin, 0.5 = mid-sulcus / col, 1 = lingual margin
        const crestB = (effThickB - marginTightenB - papillaKnifeTuckB) * endThickScale;
        const crestL = (effThickL - marginTightenL - papillaKnifeTuckL) * endThickScale;
        radialOffset = THREE.MathUtils.lerp(crestB, -crestL, s);

        const baseCrestY = THREE.MathUtils.lerp(buccalMarginY, lingualMarginY, s);
        // Over active tooth centers: tuck socket cleanly inside tooth neck so gingiva NEVER pokes through enamel;
        // At interdental papillae: sculpt a genuine concave interdental col beneath the contact point!
        const socketDip =
          edentulousT > 0.5
            ? 0.20 * Math.sin(s * Math.PI)
            : toothCoverage * 1.65 * Math.sin(s * Math.PI) + papillaWeight * 0.58 * Math.sin(s * Math.PI);
        y = baseCrestY + ySign * socketDip;

        stippleMask = 0.0;
        mucosaMask = 0.0;
        sssThinMask = clamp(0.65 + 0.35 * papillaWeight * (1 - 0.4 * Math.sin(s * Math.PI)), 0, 1);
        creviceAO = clamp(0.55 - 0.22 * Math.sin(s * Math.PI), 0.30, 0.72);

        tmpColor.lerpColors(colMargin, colSulcus, Math.sin(s * Math.PI) * (0.68 * toothCoverage + 0.36));
        col = tmpColor;
      } else if (p <= 0.76) {
        // Lingual / palatal slope from cervical margin (0.50) -> lingual/palatal base (0.76)
        const s = (p - 0.50) / 0.26; // 0 = margin, 1 = palatal rim / lingual base
        const flare = Math.sin(s * Math.PI * 0.62) * (arch === 'upper' ? 2.4 : 1.75);
        const freeGingivaRoll =
          Math.sin(smoothstep(0.0, 0.22, s) * Math.PI) * 0.21 * (1 - edentulousT * 0.7) * (1 - papillaWeight * 0.5);
        const papillaTuckL = (1 - smoothstep(0.0, 0.42, s)) * papillaKnifeTuckL;
        const collar = (1 - smoothstep(0.0, 0.20, s)) * marginTightenL;

        radialOffset = -(effThickL + flare + freeGingivaRoll - collar - papillaTuckL) * endThickScale;
        y = THREE.MathUtils.lerp(lingualMarginY, apicalY, Math.pow(s, 0.85));

        stippleMask = smoothstep(0.16, 0.34, s) * smoothstep(0.85, 0.55, s) * 0.65 * endDomeT;
        mucosaMask = arch === 'upper' ? smoothstep(0.55, 1.0, s) * 0.25 : smoothstep(0.45, 0.85, s) * 0.85;
        sssThinMask = clamp(0.82 * (1 - smoothstep(0.0, 0.38, s)) + 0.25, 0, 1);
        creviceAO = 1.0 - 0.40 * smoothstep(0.08, 0.0, s) * (0.4 + 0.6 * toothCoverage);

        if (s < 0.32) {
          tmpColor.lerpColors(colMargin, colAttached, smoothstep(0.0, 0.32, s));
        } else {
          tmpColor.lerpColors(colAttached, arch === 'upper' ? colPalate : colMucosa, smoothstep(0.32, 1.0, s));
        }
        if (s < 0.06) {
          tmpColor.lerp(colSulcus, smoothstep(0.06, 0.0, s) * 0.42);
        }
        col = tmpColor;

        if (arch === 'upper' && ip === palatalRimStationIdx) {
          const rimPt = ridgeCenter.clone().addScaledVector(eBuccal, radialOffset);
          rimPt.y = y;
          palatalRimPts.push({ pt: rimPt, u, arcMm: cumulativeArcMm });
        }
      } else {
        // Smooth organic rounded basal alveolar reflection connecting lingual base (0.76) -> buccal vestibule (1.0)
        const s = (p - 0.76) / 0.24;
        const baseL = -(effThickL + (arch === 'upper' ? 2.4 : 1.75) * Math.sin(Math.PI * 0.62)) * endThickScale;
        const baseB = (effThickB - 0.95) * endThickScale;
        radialOffset = THREE.MathUtils.lerp(baseL, baseB, smoothstep(0.0, 1.0, s));
        const dome = Math.sin(s * Math.PI) * 2.1 * endHeightScale;
        y = apicalY + ySign * dome;

        stippleMask = 0.0;
        mucosaMask = 0.85;
        sssThinMask = 0.18;
        creviceAO = 0.88;

        tmpColor.lerpColors(arch === 'upper' ? colPalate : colMucosa, colVestibule, smoothstep(0.1, 0.9, s));
        col = tmpColor;
      }

      const vx = ridgeCenter.x + eBuccal.x * radialOffset;
      const vz = ridgeCenter.z + eBuccal.z * radialOffset;
      positions.push(vx, y, vz);
      colors.push(col.r, col.g, col.b);
      // Isotropic world-space mm UVs (~7.5 mm per tile -> clean micro-stipple & capillaries everywhere)
      uvs.push(cumulativeArcMm * 0.135, p * 4.8);
      tissues.push(stippleMask, mucosaMask, sssThinMask, creviceAO);

      if (iu === 0 || iu === uSamples) {
        ringCenterAccum.add(new THREE.Vector3(vx, y, vz));
      }
    }

    if (iu === 0) firstRingCenters.push(ringCenterAccum.multiplyScalar(1 / (profSamples + 1)));
    if (iu === uSamples) lastRingCenters.push(ringCenterAccum.multiplyScalar(1 / (profSamples + 1)));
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

  // Seal both posterior ends cleanly with smooth rounded tuberosity / retromolar end-caps
  // (eliminating any open pipe/nozzle silhouette!)
  const appendPosteriorCap = (ringStartIdx: number, centerPos: THREE.Vector3, isStartEnd: boolean) => {
    const capPoleIdx = positions.length / 3;
    // Offset pole slightly posteriorly (along -Z) for a smooth rounded anatomical cap
    const pole = centerPos.clone();
    pole.z -= 1.1;
    positions.push(pole.x, pole.y, pole.z);
    colors.push(colMucosa.r, colMucosa.g, colMucosa.b);
    uvs.push(0.5, 0.5);
    tissues.push(0.0, 0.85, 0.20, 0.90);

    const flip = (arch === 'upper') !== isStartEnd;
    for (let ip = 0; ip < profSamples; ip++) {
      const a = ringStartIdx + ip;
      const b = ringStartIdx + ip + 1;
      if (flip) {
        indices.push(a, b, capPoleIdx);
      } else {
        indices.push(b, a, capPoleIdx);
      }
    }
  };

  if (firstRingCenters.length > 0) {
    appendPosteriorCap(0, firstRingCenters[0], true);
  }
  if (lastRingCenters.length > 0) {
    appendPosteriorCap(uSamples * rowStride, lastRingCenters[0], false);
  }

  const ridgeGeom = new THREE.BufferGeometry();
  ridgeGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  ridgeGeom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  ridgeGeom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  ridgeGeom.setAttribute('aTissue', new THREE.Float32BufferAttribute(tissues, 4));
  ridgeGeom.setIndex(indices);
  ridgeGeom.computeVertexNormals();

  const ridgeMesh = new THREE.Mesh(ridgeGeom, gingivaMaterial);
  ridgeMesh.castShadow = true;
  ridgeMesh.receiveShadow = true;
  group.add(ridgeMesh);

  // Add sculpted Maxillary Palatal Vault with Incisive Papilla, Mid-Palatal Raphe & Oblique Rugae!
  if (arch === 'upper' && palatalRimPts.length > 6) {
    const palateGeom = buildPalatalVaultGeometry(palatalRimPts);
    const palateMesh = new THREE.Mesh(palateGeom, gingivaMaterial);
    palateMesh.receiveShadow = true;
    group.add(palateMesh);
  }

  return group;
}

/**
 * Build an anatomical domed maxillary palatal vault spanning the inner alveolar ridge seamlessly,
 * featuring an organic pear-shaped incisive papilla behind 11/21, raised mid-palatal raphe,
 * and 3-4 asymmetric oblique transverse palatal rugae.
 */
function buildPalatalVaultGeometry(rimPts: PalatalRimPoint[]): THREE.BufferGeometry {
  const rings = 20;
  const n = rimPts.length;
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const tissues: number[] = [];
  const indices: number[] = [];

  let sumZ = 0;
  let maxY = 0;
  for (const r of rimPts) {
    sumZ += r.pt.z;
    maxY = Math.max(maxY, r.pt.y);
  }
  const centerZ = sumZ / n - 2.0;
  const vaultApexY = maxY + 3.8;

  const colRim = new THREE.Color(0xd87e8c);
  const colVault = new THREE.Color(0xc86a7a);
  const colRugae = new THREE.Color(0xe695a1);
  const colValley = new THREE.Color(0xb65969);
  const tmp = new THREE.Color();

  for (let ir = 0; ir <= rings; ir++) {
    const f = ir / rings; // 0 = seamless palatal alveolar rim -> 1 = palatal midline raphe
    for (let i = 0; i < n; i++) {
      const rp = rimPts[i].pt;
      // Smooth inward arch closure toward midline raphe with gentle curved posterior palatal border
      const x = rp.x * (1 - f);
      const targetZ = Math.min(rp.z, centerZ + (rp.z - centerZ) * 0.50);
      const z = THREE.MathUtils.lerp(rp.z, targetZ, Math.pow(f, 0.88));

      // Smooth tangent-continuous palatal dome (starts horizontal-ish at rim so zero harsh step!)
      const domeCurve = Math.pow(Math.sin(f * Math.PI * 0.5), 1.15);
      const domeY = THREE.MathUtils.lerp(rp.y, vaultApexY, domeCurve);

      // 1) Pear-shaped Incisive Papilla directly behind 11/21 (x ~ 0, z ~ 18.0..21.5)
      const incPapilla =
        Math.exp(-(x * x) / 3.4 - ((z - 19.6) ** 2) / 5.2) * 0.58 * smoothstep(0.02, 0.20, f);

      // 2) Delicate raised Mid-Palatal Raphe running posteriorly along x = 0
      const rapheMask = Math.exp(-(x * x) / 1.4) * smoothstep(18.0, 12.0, z) * smoothstep(0.15, 0.45, f);
      const midRaphe = rapheMask * 0.16;

      // 3) 4 organic oblique transverse palatal rugae radiating from anterior raphe behind anterior teeth
      //    Subtle left/right anatomical asymmetry makes it look scanned rather than mathematical!
      let rugaeRidge = 0;
      let rugaeValley = 0;
      if (z > 1.5 && z < 19.5 && f > 0.08 && f < 0.94) {
        const sideAsym = x >= 0 ? 0.55 : 0.0;
        const absX = Math.abs(x);
        const lateralFade = smoothstep(0.8, 2.8, absX) * smoothstep(13.5, 6.5, absX);
        const apFade = smoothstep(1.5, 5.5, z) * smoothstep(19.5, 14.5, z);
        const env = lateralFade * apFade * Math.sin(f * Math.PI);

        // Oblique sweeping rugae wave curving gently posteriorly as it moves laterally
        const phase = (z - 3.0) * 1.48 - absX * 0.34 + Math.sin(absX * 0.55) * 0.35 + sideAsym;
        const w = Math.sin(phase);
        rugaeRidge = Math.pow(Math.max(0, w), 1.45) * 0.38 * env;
        rugaeValley = Math.pow(Math.max(0, -w), 1.4) * 0.10 * env;
      }

      // Relief protrudes downward (-Y) into the oral cavity
      const y = domeY - incPapilla - midRaphe - rugaeRidge + rugaeValley;

      positions.push(x, y, z);
      uvs.push(x * 0.135, z * 0.135);

      tmp.lerpColors(colRim, colVault, smoothstep(0.0, 0.85, f));
      const highlightAmt = clamp(rugaeRidge * 1.35 + incPapilla * 0.9 + midRaphe * 1.1, 0, 0.52);
      if (highlightAmt > 0.02) {
        tmp.lerp(colRugae, highlightAmt);
      }
      if (rugaeValley > 0.01) {
        tmp.lerp(colValley, clamp(rugaeValley * 2.2, 0, 0.32));
      }
      colors.push(tmp.r, tmp.g, tmp.b);

      // Palate tissue masks: smooth keratinized masticatory mucosa (no orange-peel stipple, mild vascularity posteriorly)
      const palateVasc = 0.18 + 0.25 * smoothstep(12.0, -14.0, z);
      const palateAO = clamp(1.0 - rugaeValley * 2.4, 0.68, 1.0);
      tissues.push(0.12 * (1 - f), palateVasc, 0.28, palateAO);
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
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setAttribute('aTissue', new THREE.Float32BufferAttribute(tissues, 4));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}
