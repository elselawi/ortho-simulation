/**
 * Live Semantic Anchor Resolver for Orthodontic Auxiliaries.
 *
 * Converts human- and AI-readable clinical anchor descriptors into live world-space
 * frames `{ position, normal, tangent, up, arch }` updated every animation frame.
 *
 * Supported Anchor Forms:
 *   1. String shorthand: '13' or 'UR3' -> defaults to bracket slot (or labial surface if unbracketed)
 *   2. Tooth site: { tooth: '13', site: 'slot'|'bracketHook'|'gingivalHook'|'auxTube'|'gingival'|'occlusal'|'buccal'|'lingual'|'palatal'|'cr'|'apex', offset?: [x,y,z] }
 *   3. Archwire point: { wireBetween: ['12', '13'], t?: 0.5, arch?: 'upper' }
 *   4. Named TAD: { tad: 'tad-ur-56' }
 *   5. Named Auxiliary: { aux: 'hook-ur-23' }
 *   6. Interradicular / Alveolar Bone site: { arch?: 'upper', betweenTeeth: ['15', '16'], apicalOffset?: 6.5, buccalOffset?: 1.4, side?: 'buccal'|'palatal' }
 *   7. World coordinates: { world: [x, y, z] }
 */

import * as THREE from 'three';
import { resolveToothId } from './toothIds.js';
import { getToothSurfacePoint } from '../geometry/toothGeometry.js';

export class AnchorResolver {
  constructor(dentalModel) {
    this.model = dentalModel;
    this.namedAnchors = new Map(); // id -> () => { position, normal, tangent, up, arch }
  }

  registerNamedAnchor(id, getter) {
    if (id) {
      this.namedAnchors.set(id, getter);
    }
  }

  unregisterNamedAnchor(id) {
    if (id) {
      this.namedAnchors.delete(id);
    }
  }

  clearNamedAnchors() {
    this.namedAnchors.clear();
  }

  /**
   * Resolve any anchor descriptor to live world coordinates & orientation vectors.
   */
  resolve(ref) {
    if (!ref) return null;

    // 1) Shorthand string -> tooth bracket slot
    if (typeof ref === 'string') {
      if (this.namedAnchors.has(ref)) {
        return this.namedAnchors.get(ref)();
      }
      const fdi = resolveToothId(ref);
      if (fdi) {
        return this.resolveToothSite(fdi, 'slot');
      }
      return null;
    }

    // 2) Named TAD or Auxiliary anchor
    if (ref.tad && this.namedAnchors.has(ref.tad)) {
      return this.namedAnchors.get(ref.tad)();
    }
    if (ref.aux && this.namedAnchors.has(ref.aux)) {
      return this.namedAnchors.get(ref.aux)();
    }

    // 3) Point on active archwire between two teeth
    if (Array.isArray(ref.wireBetween) && ref.wireBetween.length === 2) {
      const fdiA = resolveToothId(ref.wireBetween[0]);
      const fdiB = resolveToothId(ref.wireBetween[1]);
      if (!fdiA || !fdiB) return null;
      const entryA = this.model.teeth.get(fdiA);
      const arch = ref.arch || (entryA ? entryA.spec.arch : 'upper');
      const wireObj = this.model.getActiveWire(arch);
      const t = ref.t !== undefined ? ref.t : 0.5;
      if (wireObj && wireObj.sampleBetween) {
        const res = wireObj.sampleBetween(fdiA, fdiB, t);
        if (res) return { ...res, arch };
      }
      // Fallback: midpoint of the two bracket slots
      const a = this.resolveToothSite(fdiA, 'slot');
      const b = this.resolveToothSite(fdiB, 'slot');
      if (a && b) {
        const position = a.position.clone().lerp(b.position, t);
        const tangent = b.position.clone().sub(a.position).normalize();
        const normal = a.normal.clone().add(b.normal).normalize();
        const up = a.up.clone().add(b.up).normalize();
        return { position, normal, tangent, up, arch };
      }
      return null;
    }

    // 4) Interradicular / Alveolar Bone site between two teeth (ideal for TAD placement!)
    if (Array.isArray(ref.betweenTeeth) && ref.betweenTeeth.length === 2) {
      const fdiA = resolveToothId(ref.betweenTeeth[0]);
      const fdiB = resolveToothId(ref.betweenTeeth[1]);
      const eA = this.model.teeth.get(fdiA);
      const eB = this.model.teeth.get(fdiB);
      if (!eA || !eB) return null;

      const arch = ref.arch || eA.spec.arch;
      const side = ref.side || 'buccal';
      const apicalOffset = ref.apicalOffset !== undefined ? ref.apicalOffset : 6.2;
      const buccalOffset = ref.buccalOffset !== undefined ? ref.buccalOffset : 1.1;

      const cejA = eA.getWorldPoint(new THREE.Vector3(0, 0, 0));
      const cejB = eB.getWorldPoint(new THREE.Vector3(0, 0, 0));
      const midCej = cejA.clone().add(cejB).multiplyScalar(0.5);

      const nA = eA.getWorldDirection(new THREE.Vector3(0, 0, side === 'palatal' || side === 'lingual' ? -1 : 1));
      const nB = eB.getWorldDirection(new THREE.Vector3(0, 0, side === 'palatal' || side === 'lingual' ? -1 : 1));
      const normal = nA.add(nB).normalize();

      // Apical direction is -localY on each tooth
      const apA = eA.getWorldDirection(new THREE.Vector3(0, -1, 0));
      const apB = eB.getWorldDirection(new THREE.Vector3(0, -1, 0));
      const apicalDir = apA.add(apB).normalize();

      const halfDepth = (eA.spec.labiolingual + eB.spec.labiolingual) * 0.25;
      const position = midCej
        .clone()
        .addScaledVector(apicalDir, apicalOffset)
        .addScaledVector(normal, halfDepth * 0.92 + buccalOffset);

      const tangent = cejB.clone().sub(cejA).normalize();
      const up = apicalDir.clone().negate(); // occlusal direction

      return { position, normal, tangent, up, arch, archGroup: this.model.getArchGroup(arch) };
    }

    // 5) Tooth anatomical or bracket site
    if (ref.tooth) {
      const fdi = resolveToothId(ref.tooth);
      if (!fdi) return null;
      return this.resolveToothSite(fdi, ref.site || 'slot', ref.offset, ref.vRatio);
    }

    // 6) Raw world coordinates
    if (Array.isArray(ref.world) && ref.world.length === 3) {
      return {
        position: new THREE.Vector3(ref.world[0], ref.world[1], ref.world[2]),
        normal: new THREE.Vector3(0, 0, 1),
        tangent: new THREE.Vector3(1, 0, 0),
        up: new THREE.Vector3(0, 1, 0),
        arch: ref.arch || 'upper'
      };
    }

    return null;
  }

  resolveToothSite(fdi, site = 'slot', offset = null, vRatio = null) {
    const entry = this.model.teeth.get(fdi);
    if (!entry) return null;

    const { spec, baseline, bracketAnchors, bracketGroup } = entry;
    let worldPos;
    let worldNormal = entry.getWorldDirection(new THREE.Vector3(0, 0, 1));
    const worldUp = entry.getWorldDirection(new THREE.Vector3(0, 1, 0)); // occlusal
    const worldTangent = entry.getWorldDirection(new THREE.Vector3(baseline.mesialSign, 0, 0)); // mesial

    const lowerSite = String(site).toLowerCase();

    if (
      bracketGroup &&
      bracketGroup.visible &&
      bracketAnchors &&
      (lowerSite === 'slot' ||
        lowerSite === 'bracket' ||
        lowerSite === 'brackethook' ||
        lowerSite === 'gingivalhook' ||
        lowerSite === 'auxtube' ||
        lowerSite === 'gingival' ||
        lowerSite === 'occlusal')
    ) {
      const keyMap = {
        slot: 'slot',
        bracket: 'slot',
        brackethook: 'bracketHook',
        gingivalhook: 'gingivalHook',
        auxtube: 'auxTube',
        gingival: 'gingival',
        occlusal: 'occlusal'
      };
      const localPt = bracketAnchors[keyMap[lowerSite]] || bracketAnchors.slot;
      bracketGroup.updateWorldMatrix(true, false);
      worldPos = localPt.clone().applyMatrix4(bracketGroup.matrixWorld);
    } else if (lowerSite === 'lingual' || lowerSite === 'palatal') {
      const surf = getToothSurfacePoint(spec, 'lingual', vRatio ?? 0.52, baseline.mesialSign);
      worldPos = entry.getWorldPoint(surf.position);
      worldNormal = entry.getWorldDirection(surf.normal);
    } else if (lowerSite === 'buccal' || lowerSite === 'labial') {
      const surf = getToothSurfacePoint(spec, 'buccal', vRatio ?? spec.faRatio, baseline.mesialSign);
      worldPos = entry.getWorldPoint(surf.position);
      worldNormal = entry.getWorldDirection(surf.normal);
    } else if (lowerSite === 'occlusalsurface' || lowerSite === 'cusp' || lowerSite === 'incisal') {
      worldPos = entry.getWorldPoint(new THREE.Vector3(0, spec.crownHeight * 0.96, 0));
      worldNormal = worldUp.clone();
    } else if (lowerSite === 'cr' || lowerSite === 'centerofresistance') {
      worldPos = entry.getWorldPoint(new THREE.Vector3(0, -spec.rootLength * 0.36, 0));
    } else if (lowerSite === 'apex') {
      worldPos = entry.getWorldPoint(new THREE.Vector3(0, -spec.rootLength * 0.96, 0));
    } else {
      // Fallback: FA buccal point
      const surf = getToothSurfacePoint(spec, 'buccal', vRatio ?? spec.faRatio, baseline.mesialSign);
      worldPos = entry.getWorldPoint(surf.position);
      worldNormal = entry.getWorldDirection(surf.normal);
    }

    if (Array.isArray(offset) && offset.length === 3) {
      // Offset in [mesial, occlusal, buccal] mm!
      worldPos
        .addScaledVector(worldTangent, offset[0])
        .addScaledVector(worldUp, offset[1])
        .addScaledVector(worldNormal, offset[2]);
    }

    return {
      position: worldPos,
      normal: worldNormal.normalize(),
      tangent: worldTangent.normalize(),
      up: worldUp.normalize(),
      arch: spec.arch,
      toothFdi: fdi
    };
  }
}
