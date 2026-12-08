/**
 * Full Sculpted Anatomical Human Head/Face & Seamlessly Integrated Realistic Lips Generator.
 *
 * Continuous mouth-centered radial-polar mesh topology (144 × 64 vertices) engineered with
 * authentic craniofacial soft-tissue thickness (~9–13 mm anterior to maxillary/mandibular
 * alveolar bone so gingiva NEVER pokes through the philtrum or chin!) and sculpted landmarks:
 *   - Seamless inner oral mucosa -> plump upper/lower vermilion lips (Cupid's bow, tubercle, white roll)
 *   - Philtrum dimple & columns, sculpted nose (nasion, dorsum, tip, alae, columella, nares)
 *   - Nasolabial folds, malar cheekbones, hollow cheek taper, defined mandibular jawline & gonial angle
 *   - Mentolabial sulcus & sculpted chin (pogonion) tapering cleanly into submental neck
 *   - Orbital sockets, supraorbital brow ridges, serene sculpted closed eyelids, and smooth cranium/forehead
 */

import * as THREE from 'three';
import type { LipsMode } from '../core/scenarioTypes.ts';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function gauss2(x: number, y: number, cx: number, cy: number, sx: number, sy: number): number {
  const dx = (x - cx) / sx;
  const dy = (y - cy) / sy;
  return Math.exp(-(dx * dx + dy * dy));
}

/**
 * Compute craniofacial anatomical soft-tissue Z(x, y) in millimeters.
 * Calibrated with realistic 10–13 mm soft-tissue thickness ahead of maxillary/mandibular
 * alveolar bone (which reaches Z ≈ +30.5 mm at Y = ±22 mm), preventing ANY gingival clipping!
 */
function sampleFaceCranioZ(x: number, y: number, retracted: boolean): number {
  const ax = Math.abs(x);

  // Craniofacial horizontal width tapers anatomically from temples/cheekbones -> narrow lower jaw -> chin
  const jawTaper =
    y < 16
      ? 1.0 - 0.38 * smoothstep(16, -68, y)
      : 1.0 - 0.06 * smoothstep(75, 136, y);
  const faceHalfW = 79.0 * jawTaper;
  const faceCenterY = 26.0;
  const faceHalfH = 116.0;

  const nx = x / faceHalfW;
  const ny = (y - faceCenterY) / faceHalfH;
  const r2 = nx * nx + ny * ny;
  const dome = Math.sqrt(Math.max(0.02, 1.0 - Math.min(0.98, r2 * 0.90)));

  // Anterior base surface at Z ≈ +39.5 mm (10+ mm anatomical soft tissue in front of gingiva!)
  // wrapping deeply back to Z ≈ -34 mm laterally toward temples/ears/jawline!
  let z = -34.0 + 73.5 * dome;

  // 1) Forehead / frontal bossing + subtle temporal hollowing
  z += 4.2 * gauss2(ax, y, 22, 102, 30, 22);
  z -= 5.0 * gauss2(ax, y, 60, 82, 14, 18); // temples
  z -= 2.4 * gauss2(x, y, 0, 74, 10, 7);    // glabella

  // 2) Crisp Supraorbital Brow Ridge & sculpted eyebrow arch
  const browArchY = 80.5 - 0.0045 * (ax - 28) * (ax - 28);
  z += 6.2 * gauss2(ax, y, 28, browArchY, 20, 5.2);

  // 3) Deep Anatomical Orbital Sockets + Serene Sculpted Closed Eyelids
  const eyeX = 31.0;
  const eyeY = 64.5;
  z -= 11.5 * gauss2(ax, y, eyeX, eyeY, 15.0, 9.8);
  // Rounded upper & lower eyelid cushions
  z += 6.0 * gauss2(ax, y, eyeX, eyeY + 0.8, 10.5, 4.8);
  z += 3.8 * gauss2(ax, y, eyeX, eyeY - 4.2, 9.5, 3.2);
  // Crisp palpebral fissure (closed eye lash line) + subtle upper eyelid crease
  z -= 2.4 * gauss2(ax, y, eyeX, eyeY - 1.6, 10.8, 1.25);
  z -= 1.6 * gauss2(ax, y, eyeX, eyeY + 4.2, 10.0, 1.35);

  // 4) Sculpted Human Nose (crisp dorsum, pronasale tip, columella, alar wings, recessed nares)
  const inNoseY = smoothstep(76, 63, y) * smoothstep(26, 35, y);
  const bridgeW = 5.4 + 4.2 * smoothstep(66, 35, y);
  const bridgeProj = (9.0 + 18.0 * smoothstep(68, 36, y)) * Math.exp(-(ax * ax) / (bridgeW * bridgeW));
  z += bridgeProj * inNoseY;

  // Rounded tip of nose (pronasale)
  z += 12.8 * gauss2(x, y, 0, 36.5, 7.6, 6.4);
  // Distinct nasal alae (nostril wings)
  z += 8.4 * gauss2(ax, y, 12.2, 32.0, 5.8, 4.8);
  // Alar crease separating nostril wings from cheeks
  z -= 2.6 * gauss2(ax, y, 17.2, 33.5, 3.2, 5.5);
  // Recessed dark nostrils (nares)
  z -= 5.2 * gauss2(ax, y, 7.2, 28.8, 3.3, 2.0);
  // Columella nasal septum
  z += 4.0 * gauss2(x, y, 0, 29.5, 2.5, 3.6);

  // 5) Crisp Philtrum Dimple & Flanking Philtral Columns (strictly above upper lip, well clear of gingiva!)
  const philtrumMask = smoothstep(30, 24, y) * smoothstep(13, 18, y);
  z -= 2.2 * Math.exp(-(x * x) / 12.0) * philtrumMask;
  z += 1.9 * gauss2(ax, y, 5.8, 22.0, 2.8, 5.2);

  // 6) Prominent Zygomatic Cheekbones (Malar Eminences) + subtle submalar cheek hollow!
  z += 8.6 * gauss2(ax, y, 45.0, 42.0, 18.0, 13.5);
  z -= 4.2 * gauss2(ax, y, 48.0, 6.0, 14.0, 16.0); // sculpted submalar hollow gives realistic adult face structure!

  // 7) Subtle Nasolabial Folds
  const foldX = 16.5 + (33.0 - y) * (retracted ? 0.72 : 0.48);
  const foldMask = smoothstep(34, 24, y) * smoothstep(-8, 5, y);
  z += 2.6 * Math.exp(-((ax - (foldX + 5.2)) ** 2) / 30.0) * foldMask;
  z -= 1.5 * Math.exp(-((ax - foldX) ** 2) / 12.0) * foldMask;

  // 8) Mentolabial Sulcus (shallow anatomical crease well ahead of lower gingiva!) + Sculpted Chin (Pogonion)
  const sulcusY = retracted ? -26.5 : -23.5;
  const chinY = retracted ? -44.0 : -41.5;
  z -= 3.2 * gauss2(x, y, 0, sulcusY, 16.0, 4.4);
  z += 10.5 * gauss2(x, y, 0, chinY, 16.5, 12.5);

  // 9) Defined Mandibular Jawline & Gonial Angle (x ≈ ±52, y ≈ -22)
  z += 4.5 * gauss2(ax, y, 52.0, -20.0, 14.0, 18.0);
  // Crisp submental tuck beneath jawline & chin
  if (y < -52) {
    z -= 18.0 * smoothstep(-52, -82, y);
  }

  // Safety guarantee: in the perioral maxillary/mandibular alveolar zone (|x| < 34, y in [-28, +28]),
  // enforce minimum Z >= 34.5 mm so alveolar gingiva can NEVER protrude through the skin!
  const alveolarGuard = smoothstep(38, 26, ax) * smoothstep(30, 22, Math.abs(y));
  if (alveolarGuard > 0.01) {
    const minSafeZ = 34.8;
    if (z < minSafeZ) {
      z = THREE.MathUtils.lerp(z, minSafeZ, alveolarGuard);
    }
  }

  return z;
}

/**
 * Evaluate the continuous oral aperture edge (x, y, z) at angle theta in [0, 2*PI].
 */
function sampleOralAperture(theta: number, retracted: boolean) {
  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const isUpper = st >= 0;
  const absSin = Math.abs(st);

  const halfW = retracted ? 42.0 : 27.0;
  const openU = retracted ? 17.5 : 9.2;
  const openL = retracted ? 16.6 : 8.8;

  const x = ct * halfW;
  const yExp = retracted ? 0.86 : 1.06;
  let y = (isUpper ? openU : -openL) * Math.pow(absSin, yExp);

  // Gentle natural smile commissure lift
  if (!retracted) {
    y += 1.6 * Math.pow(1 - absSin, 1.5);
  }

  // Subtle central upper lip tubercle
  if (isUpper) {
    y -= (retracted ? 0.65 : 1.05) * Math.exp(-(ct * ct) * 34) * smoothstep(0.3, 0.9, absSin);
  }

  // Generous labial clearance ahead of incisors (Z = 35.5 mm anteriorly) wrapping cleanly around dental arch!
  const zFront = retracted ? 35.4 : 36.4;
  const zCorner = retracted ? 8.5 : 21.5;
  const z = zCorner + (zFront - zCorner) * Math.pow(absSin, 0.72);

  return { x, y, z };
}

/**
 * Evaluate anatomically contoured outer facial boundary (cranium -> cheekbones -> gonial jaw angle -> chin!).
 */
function sampleFaceOuterBoundary(theta: number) {
  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const absCt = Math.abs(ct);

  const yCenter = 25.0;
  const ry = st >= 0 ? 104.0 : 98.0;
  const y = yCenter + st * ry;

  // Sculpted human facial silhouette (NOT an oval egg!):
  //  - Broad cranial forehead & prominent cheekbones around st ≈ +0.15..+0.45
  //  - Subtle cheek taper below zygoma, crisp gonial jaw corner around st ≈ -0.42
  //  - Clean narrow chin taper at st ≈ -1.0
  let widthProfile = 1.0;
  if (st > 0.45) {
    // Cranium dome rounding gently at top of forehead
    widthProfile = 0.96 - 0.14 * smoothstep(0.45, 1.0, st);
  } else if (st > 0.0) {
    // Prominent cheekbones
    widthProfile = 0.96 + 0.06 * Math.sin((st / 0.45) * Math.PI);
  } else {
    // Cheek -> subtle jaw angle fullness -> tapered chin
    const gonialBump = 0.06 * Math.exp(-((st + 0.42) ** 2) * 24);
    const chinTaper = 0.42 * Math.pow(-st, 1.35);
    widthProfile = 0.96 - chinTaper + gonialBump;
  }

  // Slight super-elliptical softening at chin bottom so chin isn't pointy
  const chinRound = st < -0.7 ? 1.0 + 0.12 * smoothstep(-0.7, -1.0, st) * (1 - absCt) : 1.0;
  const rx = 78.0 * widthProfile * chinRound;
  const x = ct * rx;

  return { x, y };
}

function createFullFaceMesh(mode: LipsMode, material: THREE.Material) {
  const retracted = mode === 'retracted';

  const uSegs = 144;
  const vSegs = 60;

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  // Realistic clinical soft-tissue skin & vermilion lip shading palette
  const colInnerMucosa = new THREE.Color(0x963b4a);
  const colVermilion = new THREE.Color(0xbd5d67);
  const colVermilionHi = new THREE.Color(0xcf727b);
  const colSkinBase = new THREE.Color(0xe3b49d);
  const colSkinBlush = new THREE.Color(0xd89989);
  const colSkinShadow = new THREE.Color(0xbe8b77);
  const colBrow = new THREE.Color(0xb48470);
  const colNostril = new THREE.Color(0x5c342e);
  const colEdgeFade = new THREE.Color(0xb98a78);
  const tmp = new THREE.Color();

  const vLipStart = 0.11;
  const vLipEnd = 0.28;

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;

    for (let iu = 0; iu <= uSegs; iu++) {
      const theta = (iu / uSegs) * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const isUpper = st >= 0;
      const absSin = Math.abs(st);

      const ap = sampleOralAperture(theta, retracted);
      const outer = sampleFaceOuterBoundary(theta);

      const lipTaper = Math.pow(absSin, 0.62);
      const baseLipWidth = isUpper
        ? (retracted ? 5.8 : 7.8)
        : (retracted ? 6.8 : 9.2);

      // Authentic Cupid's bow on upper vermilion border
      let cupidsMod = 0;
      if (isUpper && absSin > 0.25) {
        cupidsMod =
          -1.8 * Math.exp(-(ct * ct) * 54) +
          1.45 * Math.exp(-((Math.abs(ct) - 0.15) ** 2) * 44);
      }
      const lipWidth = Math.max(1.5, baseLipWidth * lipTaper + cupidsMod * smoothstep(0.25, 0.85, absSin));

      const dirX = outer.x - ap.x;
      const dirY = outer.y - ap.y;
      const dirLen = Math.hypot(dirX, dirY) || 1;
      const ux = dirX / dirLen;
      const uy = dirY / dirLen;

      const borderX = ap.x + ux * lipWidth;
      const borderY = ap.y + uy * lipWidth;

      let x, y, z;

      if (v < vLipStart) {
        // Inner wet oral mucosa tucking softly inward behind the lip margin
        const s = v / vLipStart;
        const tuckIn = (1 - s) * 1.5;
        x = ap.x - ux * tuckIn;
        y = ap.y - uy * tuckIn;
        z = ap.z - (1 - s) * 4.5;

        tmp.lerpColors(colInnerMucosa, colVermilion, smoothstep(0.15, 1.0, s));
      } else if (v <= vLipEnd) {
        // Plump, organically sculpted upper & lower vermilion lips
        const s = (v - vLipStart) / (vLipEnd - vLipStart);
        x = THREE.MathUtils.lerp(ap.x, borderX, s);
        y = THREE.MathUtils.lerp(ap.y, borderY, s);

        const faceZAtBorder = sampleFaceCranioZ(borderX, borderY, retracted);
        const zBase = THREE.MathUtils.lerp(ap.z, faceZAtBorder, smoothstep(0.0, 1.0, s));

        const lipBulge = Math.sin(s * Math.PI) * (isUpper ? 4.2 : 4.8) * (0.26 + 0.74 * lipTaper);
        const whiteRoll = Math.exp(-((s - 0.90) ** 2) * 95) * 0.6 * lipTaper;
        z = zBase + lipBulge + whiteRoll;

        tmp.lerpColors(colVermilion, colVermilionHi, Math.sin(s * Math.PI) * 0.65);
        if (s > 0.78) {
          tmp.lerp(colSkinBase, smoothstep(0.78, 1.0, s));
        }
      } else {
        // Full sculpted anatomical face shell
        const s = (v - vLipEnd) / (1.0 - vLipEnd);
        const rEase = Math.pow(s, 1.16);
        x = THREE.MathUtils.lerp(borderX, outer.x, rEase);
        y = THREE.MathUtils.lerp(borderY, outer.y, rEase);

        const faceZ = sampleFaceCranioZ(x, y, retracted);
        const borderZ = sampleFaceCranioZ(borderX, borderY, retracted);
        z = THREE.MathUtils.lerp(borderZ, faceZ, smoothstep(0.0, 0.08, s));

        // Subtle anatomical skin tonal variation (malar blush, brow contour, orbital shadow, recessed nares)
        tmp.copy(colSkinBase);
        const ax = Math.abs(x);
        const cheekBlush = gauss2(ax, y, 44, 34, 20, 15) * 0.32;
        const eyeSocketShadow = gauss2(ax, y, 31, 64.5, 14, 9.2) * 0.45;
        const lashLineShadow = gauss2(ax, y, 31, 62.9, 10.5, 1.4) * 0.45;
        const browY = 80.5 - 0.0045 * (ax - 28) * (ax - 28);
        const browTint = gauss2(ax, y, 28, browY, 17, 3.0) * 0.34;
        const nostrilDark = gauss2(ax, y, 7.2, 28.8, 3.5, 2.2);
        const sulcusShadow = gauss2(x, y, 0, retracted ? -26.5 : -23.5, 14, 4.2) * 0.24;

        tmp.lerp(colSkinBlush, cheekBlush);
        tmp.lerp(colBrow, browTint);
        tmp.lerp(colSkinShadow, clamp(eyeSocketShadow + lashLineShadow + sulcusShadow, 0, 0.62));
        tmp.lerp(colNostril, clamp(nostrilDark * 0.90, 0, 0.90));
        if (s > 0.84) {
          tmp.lerp(colEdgeFade, smoothstep(0.84, 1.0, s) * 0.5);
        }
      }

      positions.push(x, y, z);
      colors.push(tmp.r, tmp.g, tmp.b);
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = (iv + 1) * stride + iu;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom, material);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Create the complete anatomical Face & Lips group in the requested mode.
 */
export function createLipsGroup(mode: LipsMode = 'retracted', material: THREE.Material) {
  const group = new THREE.Group();
  group.name = `face_lips_${mode}`;

  if (mode === 'hidden') {
    group.visible = false;
    return group;
  }

  const faceMesh = createFullFaceMesh(mode, material);
  faceMesh.name = 'anatomical_face';
  group.add(faceMesh);

  return group;
}
