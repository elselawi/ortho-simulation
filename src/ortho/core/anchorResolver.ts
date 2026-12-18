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
import { resolveToothId } from './toothIds.ts';
import { twinWingDimensions } from '../geometry/bracketGeometry.ts';
import { getToothSurfacePoint } from '../geometry/toothGeometry.ts';
import type { DentalModel } from './dentalModel.ts';
import type { AnchorRef, AnchorRefShape, ArchName } from './scenarioTypes.ts';

/** Live world-space frame produced for any resolved anchor descriptor. */
export interface AnchorFrame {
  position: THREE.Vector3;
  normal: THREE.Vector3;
  tangent: THREE.Vector3;
  up: THREE.Vector3;
  arch: ArchName;
  archGroup?: THREE.Group;
  /** FDI id when the anchor resolved on a specific tooth. */
  toothFdi?: string;
  /** Explicit twin-wing collar dimensions; axes follow the actual bracket matrix. */
  wingAttachment?: { selection: 'mesialWing' | 'distalWing' | 'bothWings'; halfW: number; halfH: number };
}

/** Lazy provider registered by TADs, hooks and buttons under a named id. */
export type NamedAnchorGetter = () => AnchorFrame | null;

export class AnchorResolver {
  model: DentalModel;
  namedAnchors: Map<string, NamedAnchorGetter>;
  constructor(dentalModel: DentalModel) {
    this.model = dentalModel;
    this.namedAnchors = new Map();
  }

  registerNamedAnchor(id: string, getter: NamedAnchorGetter): void {
    if (id) {
      this.namedAnchors.set(id, getter);
    }
  }

  unregisterNamedAnchor(id: string): void {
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
  resolve(ref: AnchorRef | null | undefined): AnchorFrame | null {
    if (!ref) return null;

    // 1) Shorthand string -> tooth bracket slot
    if (typeof ref === 'string') {
      if (this.namedAnchors.has(ref)) {
        return this.namedAnchors.get(ref)!();
      }
      const fdi = resolveToothId(ref);
      if (fdi) {
        return this.resolveToothSite(fdi, 'slot');
      }
      return null;
    }

    const anchor: AnchorRefShape = ref;

    // 2) Named TAD or Auxiliary anchor
    if (anchor.tad && this.namedAnchors.has(anchor.tad)) {
      return this.namedAnchors.get(anchor.tad)!();
    }
    if (anchor.aux && this.namedAnchors.has(anchor.aux)) {
      return this.namedAnchors.get(anchor.aux)!();
    }

    // 2b) Live interpolated point between two other anchors (e.g. a shaped wire bow)
    if (Array.isArray(anchor.between) && anchor.between.length === 2) {
      const a = this.resolve(anchor.between[0]);
      const b = this.resolve(anchor.between[1]);
      if (!a || !b) return null;
      const t = Math.max(0, Math.min(1, anchor.t ?? 0.5));
      const position = a.position.clone().lerp(b.position, t);
      const normal = a.normal.clone().lerp(b.normal, t).normalize();
      if (normal.lengthSq() < 1e-4) normal.set(0, 0, 1);
      const up = a.up.clone().lerp(b.up, t).normalize();
      if (up.lengthSq() < 1e-4) up.set(0, 1, 0);
      const tangent = b.position.clone().sub(a.position).normalize();
      if (tangent.lengthSq() < 1e-4) tangent.set(1, 0, 0);
      if (anchor.buccalOffset !== undefined) position.addScaledVector(normal, anchor.buccalOffset);
      if (anchor.occlusalOffset !== undefined) position.addScaledVector(up, anchor.occlusalOffset);
      return { position, normal, tangent, up, arch: a.arch };
    }

    // 3) Point on active archwire between two teeth
    if (Array.isArray(anchor.wireBetween) && anchor.wireBetween.length === 2) {
      const fdiA = resolveToothId(anchor.wireBetween[0]);
      const fdiB = resolveToothId(anchor.wireBetween[1]);
      if (!fdiA || !fdiB) return null;
      const entryA = this.model.teeth.get(fdiA);
      const arch = anchor.arch || (entryA ? entryA.spec.arch : 'upper');
      const wireObj = this.model.getActiveWire(arch);
      const t = anchor.t !== undefined ? anchor.t : 0.5;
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
    if (Array.isArray(anchor.betweenTeeth) && anchor.betweenTeeth.length === 2) {
      const [btA, btB] = anchor.betweenTeeth;
      const fdiA = resolveToothId(btA);
      const fdiB = resolveToothId(btB);
      if (!fdiA || !fdiB) return null;
      const eA = this.model.teeth.get(fdiA);
      const eB = this.model.teeth.get(fdiB);
      if (!eA || !eB) return null;

      const arch = anchor.arch || eA.spec.arch;
      const side = anchor.side || 'buccal';
      const apicalOffset = anchor.apicalOffset !== undefined ? anchor.apicalOffset : 6.2;
      const buccalOffset = anchor.buccalOffset !== undefined ? anchor.buccalOffset : 1.1;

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
    if (anchor.tooth) {
      const fdi = resolveToothId(anchor.tooth);
      if (!fdi) return null;
      return this.resolveToothSite(fdi, anchor.site || 'slot', anchor.offset ?? null, anchor.vRatio ?? null);
    }

    // 6) Raw world coordinates
    if (Array.isArray(anchor.world) && anchor.world.length === 3) {
      return {
        position: new THREE.Vector3(anchor.world[0], anchor.world[1], anchor.world[2]),
        normal: new THREE.Vector3(0, 0, 1),
        tangent: new THREE.Vector3(1, 0, 0),
        up: new THREE.Vector3(0, 1, 0),
        arch: anchor.arch || 'upper'
      };
    }

    return null;
  }

  resolveToothSite(
    fdi: string,
    site: string = 'slot',
    offset: [number, number, number] | null = null,
    vRatio: number | null = null
  ): AnchorFrame | null {
    const entry = this.model.teeth.get(fdi);
    if (!entry) return null;

    const { spec, baseline, bracketAnchors, bracketGroup } = entry;
    let worldPos;
    let worldNormal = entry.getWorldDirection(new THREE.Vector3(0, 0, 1));
    let worldUp = entry.getWorldDirection(new THREE.Vector3(0, 1, 0)); // occlusal
    let worldTangent = entry.getWorldDirection(new THREE.Vector3(baseline.mesialSign, 0, 0)); // mesial

    const lowerSite = String(site).toLowerCase();

    if (lowerSite === 'mesialwing' || lowerSite === 'distalwing' || lowerSite === 'bothwings') {
      // Explicit wing sites never silently fall back to enamel/tubes or ignore offsets.
      if (entry.missing || !entry.hasBracket || !bracketGroup || !bracketAnchors || spec.bracketType === 'molar_tube' || offset) return null;
      bracketGroup.updateWorldMatrix(true, false);
      const matrix = bracketGroup.matrixWorld;
      const x = new THREE.Vector3(1, 0, 0).transformDirection(matrix);
      const up = new THREE.Vector3(0, 1, 0).transformDirection(matrix);
      const normal = new THREE.Vector3(0, 0, 1).transformDirection(matrix);
      // Inversion swaps physical columns; select anatomical mesial/distal after the flip.
      const mesial = x.dot(worldTangent) >= 0 ? 1 : -1;
      const d = twinWingDimensions(spec, entry.bracketSlotSize);
      const side = lowerSite === 'bothwings' ? 0 : (lowerSite === 'mesialwing' ? mesial : -mesial);
      const position = bracketAnchors.slot.clone();
      position.x += side * d.wingOffsetX;
      position.applyMatrix4(matrix);
      return { position, normal, up, tangent: x.clone().multiplyScalar(mesial),
        arch: spec.arch, toothFdi: fdi, archGroup: this.model.getArchGroup(spec.arch),
        wingAttachment: {
          selection: lowerSite === 'mesialwing' ? 'mesialWing' : lowerSite === 'distalwing' ? 'distalWing' : 'bothWings',
          halfW: (side === 0 ? d.wingOffsetX : 0) + d.wingW * 0.39 + 0.18,
          halfH: d.wingCenterY + d.wingH * 0.36 + 0.18
        }
      };
    }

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
      if (entry.bracketResinPad && entry.bracketResinPad.thicknessMm > 0) {
        worldNormal = new THREE.Vector3(0, 0, 1).transformDirection(bracketGroup.matrixWorld);
        const unflip = entry.bracketInverted ? -1 : 1;
        worldUp = new THREE.Vector3(0, unflip, 0).transformDirection(bracketGroup.matrixWorld);
        worldTangent = new THREE.Vector3(baseline.mesialSign * unflip, 0, 0).transformDirection(bracketGroup.matrixWorld);
      }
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
