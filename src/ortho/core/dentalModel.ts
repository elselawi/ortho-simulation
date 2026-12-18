/**
 * Complete 32-Tooth Modular Dental Arch Assembly.
 *
 * Manages:
 *  - All 32 permanent teeth (crowns + multi-roots + 7-to-7 twin brackets/molar tubes)
 *  - Upper & Lower scalloped gingiva + palatal vault/rugae (rebuilds cleanly on extraction/state shifts)
 *  - Anatomical mandibular condylar hinge rotation (jaw opening) + vertical arch separation
 *  - Live dynamic archwires (upper, lower, optional segmented overlays)
 *  - Modular auxiliaries lifecycle & per-frame biomechanical updates
 */

import * as THREE from 'three';
import { ALL_TEETH } from '../constants/dentalData.ts';
import { createMaterials } from '../constants/materials.ts';
import { buildBaselineFrames, computeToothWorldTransform } from './archMath.ts';
import { createCrownGeometry, createRootGeometry, getToothSurfacePoint } from '../geometry/toothGeometry.ts';
import {
  createTwinBracket,
  createMolarTube,
  resolveBracketVRatio,
  bondingPadDimensions
} from '../geometry/bracketGeometry.ts';
import { createResinPadGeometry, resinPadTransform } from '../geometry/resinPadGeometry.ts';
import { createGingivaGroup } from '../geometry/gingivaGeometry.ts';
import { AnchorResolver } from './anchorResolver.ts';
import {
  DynamicArchwire,
  createAuxiliary,
  auxiliaryUpdatePriority,
  type AuxiliaryInstance
} from '../auxiliaries/index.ts';
import type { BaselineFrame } from './archMath.ts';
import type { ToothSpec } from '../constants/dentalData.ts';
import type {
  ArchName,
  ArchShifts,
  ArchShiftsPatch,
  AuxSpec,
  BracketConfig,
  BracketOption,
  BracketPlacement,
  BracketPlacementError,
  ResinPadSpec,
  ToothBracketOption,
  ToothPosePatch,
  WireSpec,
  WiresSpec
} from './scenarioTypes.ts';

/** One tooth's live scene graph node plus its current clinical state. */
export interface ToothEntry {
  fdi: string;
  spec: ToothSpec;
  baseline: BaselineFrame;
  group: THREE.Group;
  crownMesh: THREE.Mesh;
  rootMesh: THREE.Mesh;
  bracketGroup: THREE.Group | null;
  bracketAnchors: Record<string, THREE.Vector3> | null;
  /** Clear mesiodistal half-width of the bracket's labial slot opening (local mm). */
  bracketSlotHalfSpan: number;
  ligatureMesh: THREE.Mesh | null;
  bracketSlotSize: string;
  bracketPlacement: BracketPlacement;
  bracketHookOpt: boolean | string | undefined;
  bracketInverted: boolean;
  bracketResinPad: ResinPadSpec | false;
  bracketPlacementError: BracketPlacementError;
  hasBracket: boolean;
  missing: boolean;
  currentDelta: ToothPosePatch;
  currentCejPos: THREE.Vector3;
  getWorldPoint(localVec: THREE.Vector3): THREE.Vector3;
  getWorldDirection(localDir: THREE.Vector3): THREE.Vector3;
}

/** Every user-togglable part of the display state. */
export interface ModelState {
  showUpper: boolean;
  showLower: boolean;
  showGingiva: boolean;
  gingivaOpacity: number;
  showRoots: boolean;
  showWisdom: boolean;
  showBrackets: boolean;
  showWires: boolean;
  showForceVectors: boolean;
  bracketSlotSize: string;
  bracketPlacement: BracketPlacement;
  jawOpeningDeg: number;
  archSeparation: number;
  archShifts: ArchShifts;
}

export interface WireState {
  upper: DynamicArchwire | null;
  lower: DynamicArchwire | null;
  extra: DynamicArchwire[];
}

export type WireConfig = WiresSpec;

export class DentalModel {
  root: THREE.Group;
  materials: ReturnType<typeof createMaterials>;
  baselineFrames: Record<string, BaselineFrame>;
  upperArchGroup: THREE.Group;
  hingeOffset: THREE.Vector3;
  lowerHingePivot: THREE.Group;
  lowerArchGroup: THREE.Group;
  wiresRoot: THREE.Group;
  auxiliariesRoot: THREE.Group;
  teeth: Map<string, ToothEntry>;
  wires: WireState;
  auxiliaries: AuxiliaryInstance[];
  selectedToothFdi: string | null;
  state: ModelState;
  anchorResolver: AnchorResolver;
  gingivaGroups: Record<ArchName, THREE.Group | null>;
  constructor() {
    this.root = new THREE.Group();
    this.root.name = 'ortho_dental_model';

    this.materials = createMaterials();
    this.baselineFrames = buildBaselineFrames();

    // Arch hierarchy:
    //  root
    //   ├── upperArchGroup (maxilla teeth + gingiva)
    //   ├── lowerHingePivot (TMJ condylar hinge at (0, 12, -52))
    //   │    └── lowerArchGroup (mandible teeth + gingiva, offset back from hinge)
    //   ├── wiresRoot (world-space dynamic archwires)
    //   └── auxiliariesRoot (world-space dynamic auxiliaries)
    this.upperArchGroup = new THREE.Group();
    this.upperArchGroup.name = 'upper_arch';
    this.root.add(this.upperArchGroup);

    this.hingeOffset = new THREE.Vector3(0, 14.0, -52.0);
    this.lowerHingePivot = new THREE.Group();
    this.lowerHingePivot.name = 'mandible_tmj_hinge';
    this.lowerHingePivot.position.copy(this.hingeOffset);
    this.root.add(this.lowerHingePivot);

    this.lowerArchGroup = new THREE.Group();
    this.lowerArchGroup.name = 'lower_arch';
    this.lowerArchGroup.position.copy(this.hingeOffset).negate();
    this.lowerHingePivot.add(this.lowerArchGroup);

    this.wiresRoot = new THREE.Group();
    this.wiresRoot.name = 'wires_root';
    this.root.add(this.wiresRoot);

    this.auxiliariesRoot = new THREE.Group();
    this.auxiliariesRoot.name = 'auxiliaries_root';
    this.root.add(this.auxiliariesRoot);

    // State & display toggles
    this.teeth = new Map(); // fdi -> entry
    this.wires = { upper: null, lower: null, extra: [] };
    this.auxiliaries = [];
    this.selectedToothFdi = null;

    this.state = {
      showUpper: true,
      showLower: true,
      showGingiva: true,
      gingivaOpacity: 1.0,
      showRoots: true,
      showWisdom: true,
      showBrackets: true,
      showWires: true,
      showForceVectors: true,
      bracketSlotSize: '0.022', // '0.018' | '0.022'
      bracketPlacement: 'mid',  // 'apical' | 'mid' | 'coronal'
      jawOpeningDeg: 0,
      archSeparation: 0,
      archShifts: {
        upper: { sagittal: 0, vertical: 0, transverse: 0 },
        lower: { sagittal: 0, vertical: 0, transverse: 0 }
      }
    };

    this.anchorResolver = new AnchorResolver(this);
    this.gingivaGroups = { upper: null, lower: null };

    this._buildAllTeeth();
    this.rebuildGingiva();

    // Default regular continuous archwires (7-to-7, upper & lower)
    this.setWires({
      upper: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true },
      lower: { alloy: 'ss', size: '0.019x0.025"', profile: 'rectangular', visible: true }
    });

    this.updateAll();
  }

  _buildAllTeeth() {
    for (const spec of ALL_TEETH) {
      const baseline = this.baselineFrames[spec.fdi];
      const toothGroup = new THREE.Group();
      toothGroup.name = `tooth_${spec.fdi}_${spec.clinical}`;

      // 1) Crown mesh
      const crownGeom = createCrownGeometry(spec, baseline.mesialSign);
      const crownMesh = new THREE.Mesh(crownGeom, this.materials.enamel);
      crownMesh.castShadow = true;
      crownMesh.receiveShadow = true;
      crownMesh.userData.toothFdi = spec.fdi;
      toothGroup.add(crownMesh);

      // 2) Root mesh
      const rootGeom = createRootGeometry(spec, baseline.mesialSign);
      const rootMesh = new THREE.Mesh(rootGeom, this.materials.root);
      rootMesh.castShadow = true;
      rootMesh.receiveShadow = true;
      rootMesh.userData.toothFdi = spec.fdi;
      toothGroup.add(rootMesh);

      // 3) Orthodontic Bracket (5-to-5 twin bracket) or Molar Buccal Tube (6s & 7s)
      const entry: ToothEntry = {
        fdi: spec.fdi,
        spec,
        baseline,
        group: toothGroup,
        crownMesh,
        rootMesh,
        bracketGroup: null,
        bracketAnchors: null,
        bracketSlotHalfSpan: 0,
        ligatureMesh: null,
        bracketSlotSize: this.state.bracketSlotSize,
        bracketPlacement: 'mid',
        bracketHookOpt: undefined,
        bracketInverted: false,
        bracketResinPad: false,
        bracketPlacementError: {},
        hasBracket: spec.bracketed,
        missing: false,
        currentDelta: {},
        currentCejPos: baseline.cejPos.clone(),
        getWorldPoint(localVec: THREE.Vector3) {
          toothGroup.updateWorldMatrix(true, false);
          return localVec.clone().applyMatrix4(toothGroup.matrixWorld);
        },
        getWorldDirection(localDir: THREE.Vector3) {
          toothGroup.updateWorldMatrix(true, false);
          return localDir.clone().transformDirection(toothGroup.matrixWorld).normalize();
        }
      };

      if (spec.bracketed) {
        this._mountBracket(entry, {
          slotSize: this.state.bracketSlotSize,
          placement: this.state.bracketPlacement
        });
      }

      const parentArch = spec.arch === 'upper' ? this.upperArchGroup : this.lowerArchGroup;
      parentArch.add(toothGroup);

      this.teeth.set(spec.fdi, entry);
      this.applyToothPose(spec.fdi, {});
    }
  }

  /**
   * Build/rebuild and seat a bracket or molar tube flush on the tooth's curved labial enamel
   * at the requested vertical placement ('apical' | 'mid' | 'coronal' | numeric vRatio)
   * and slot size ('0.018' | '0.022').
   */
  _mountBracket(entry: ToothEntry, opts: BracketOption = {}) {
    const { spec, baseline, group } = entry;
    if (!spec.bracketed) return;

    const slotSize = String(opts.slotSize || entry.bracketSlotSize || this.state.bracketSlotSize).replace(/["'\s]/g, '');
    const placement = opts.placement !== undefined ? opts.placement : entry.bracketPlacement || this.state.bracketPlacement;
    const hookOpt = opts.hook !== undefined ? opts.hook : entry.bracketHookOpt;
    const inverted = opts.inverted ?? entry.bracketInverted;
    const resinPad = opts.resinPad !== undefined ? opts.resinPad : entry.bracketResinPad;
    const placementError = opts.placementError !== undefined ? opts.placementError : entry.bracketPlacementError;
    const ligColor = opts.ligatureColor;

    const needsRebuild =
      !entry.bracketGroup ||
      entry.bracketSlotSize !== slotSize ||
      entry.bracketHookOpt !== hookOpt ||
      entry.bracketInverted !== inverted ||
      JSON.stringify(entry.bracketResinPad) !== JSON.stringify(resinPad);

    if (needsRebuild) {
      if (entry.bracketGroup) {
        group.remove(entry.bracketGroup);
        entry.bracketGroup.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            // Normal bracket materials are shared; only resin owns a private material.
            if (obj.name === 'differential_resin_pad' && obj.material instanceof THREE.Material) obj.material.dispose();
          }
        });
      }
      const bObj =
        spec.bracketType === 'molar_tube'
          ? createMolarTube(spec, baseline.mesialSign, this.materials, { slotSize, hook: hookOpt })
          : createTwinBracket(spec, baseline.mesialSign, this.materials, {
              slotSize,
              hook: hookOpt,
              ligatureColor: ligColor
            });
      entry.bracketGroup = bObj.group;
      entry.bracketAnchors = bObj.anchors;
      entry.bracketSlotHalfSpan = bObj.slotBounds.halfSpan;
      entry.ligatureMesh = bObj.ligatureMesh;
      entry.bracketSlotSize = slotSize;
      entry.bracketHookOpt = hookOpt;
      entry.bracketInverted = inverted;
      entry.bracketResinPad = resinPad ? { ...resinPad } : false;
      if (resinPad && resinPad.thicknessMm > 0) {
        const dim = bondingPadDimensions(spec);
        const tilt = resinPadTransform(dim, resinPad);
        // Metal may be inverted, but raisedHalf always refers to anatomical apical/coronal.
        const geometry = createResinPadGeometry(dim, tilt);
        if (inverted) geometry.rotateZ(Math.PI);
        const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
          color: resinPad.color ?? '#efcf83', roughness: 0.64, metalness: 0,
          side: THREE.DoubleSide,
        }));
        mesh.name = 'differential_resin_pad';
        mesh.castShadow = true; mesh.receiveShadow = true;
        entry.bracketGroup.add(mesh);
      }
      group.add(entry.bracketGroup);
    } else if (ligColor && entry.ligatureMesh) {
      entry.ligatureMesh.material = this.materials.getElastomericMaterial(ligColor);
    }

    // Seat bracket flush onto enamel surface at exact vertical placement ratio!
    const vRatio = resolveBracketVRatio(spec, placement);
    entry.bracketPlacement = placement;

    const bracketGroup = entry.bracketGroup;
    if (!bracketGroup) return;

    const surf = getToothSurfacePoint(spec, 'buccal', vRatio, baseline.mesialSign);
    bracketGroup.position.copy(surf.position);

    const zAxis = surf.normal.clone().normalize();
    const yAxis = new THREE.Vector3(0, 1, 0);
    const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
    const yOrtho = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();
    const bMat = new THREE.Matrix4().makeBasis(xAxis, yOrtho, zAxis);
    bracketGroup.quaternion.setFromRotationMatrix(bMat);
    entry.bracketPlacementError = placementError ? { ...placementError } : {};
    const mesialOffset = placementError?.mesialOffset ?? 0;
    const buccalOffset = placementError?.buccalOffset ?? 0;
    const angulation = placementError?.angulation ?? 0;
    const axialRotation = placementError?.rotation ?? 0;
    bracketGroup.position
      .addScaledVector(xAxis, baseline.mesialSign * mesialOffset)
      .addScaledVector(zAxis, buccalOffset);
    if (resinPad && resinPad.thicknessMm > 0) {
      const tilt = resinPadTransform(bondingPadDimensions(spec), resinPad);
      const shift = new THREE.Vector3().setFromMatrixPosition(tilt).applyQuaternion(bracketGroup.quaternion);
      bracketGroup.position.add(shift);
      bracketGroup.quaternion.multiply(new THREE.Quaternion().setFromRotationMatrix(tilt));
    }
    if (angulation) {
      bracketGroup.rotateZ(baseline.mesialSign * angulation * (Math.PI / 180));
    }
    if (axialRotation) {
      bracketGroup.rotateY(-baseline.mesialSign * axialRotation * (Math.PI / 180));
    }
    // A flipped bracket is the same bracket rotated 180° about its labiolingual axis. The slot
    // is symmetric and stays on the wire; the integral hook moves to the opposite occlusal/
    // gingival and mesial/distal wings.
    if (inverted) bracketGroup.rotateZ(Math.PI);
    bracketGroup.visible = entry.hasBracket && this.state.showBrackets;
  }

  /**
   * Configure global or arch-wide bracket slot size ('0.018' | '0.022') and vertical placement ('apical' | 'mid' | 'coronal').
   */
  setBracketConfig(config: BracketConfig = {}) {
    if (config.slotSize) {
      this.state.bracketSlotSize = String(config.slotSize).replace(/["'\s]/g, '');
    }
    if (config.placement !== undefined) {
      this.state.bracketPlacement = config.placement;
    }

    for (const entry of this.teeth.values()) {
      if (!entry.spec.bracketed) continue;
      const archPlacement =
        entry.spec.arch === 'upper'
          ? config.upperPlacement ?? config.placement ?? this.state.bracketPlacement
          : config.lowerPlacement ?? config.placement ?? this.state.bracketPlacement;

      this._mountBracket(entry, {
        slotSize: this.state.bracketSlotSize,
        placement: archPlacement,
        ligatureColor: config.ligatureColor
      });
    }
    this.updateAll();
  }

  getArchGroup(arch: ArchName): THREE.Group {
    return arch === 'upper' ? this.upperArchGroup : this.lowerArchGroup;
  }

  getActiveWire(arch: ArchName): DynamicArchwire | null {
    return arch === 'upper' ? this.wires.upper : this.wires.lower;
  }

  /**
   * Apply anatomical movement/orientation delta & bracket/missing overrides to a single tooth.
   */
  applyToothPose(
    fdi: string,
    delta: ToothPosePatch = {},
    options: { missing?: boolean; bracket?: ToothBracketOption } = {}
  ) {
    const entry = this.teeth.get(fdi);
    if (!entry) return;

    entry.currentDelta = delta;

    if (options.missing !== undefined) {
      entry.missing = Boolean(options.missing);
    }

    if (options.bracket !== undefined) {
      if (options.bracket === false) {
        entry.hasBracket = false;
      } else if (options.bracket === true) {
        entry.hasBracket = Boolean(entry.bracketGroup);
      } else if (typeof options.bracket === 'object') {
        entry.hasBracket = options.bracket.visible !== false && Boolean(entry.bracketGroup);
        if (
          options.bracket.placement !== undefined ||
          options.bracket.slotSize !== undefined ||
          options.bracket.hook !== undefined ||
          options.bracket.inverted !== undefined ||
          options.bracket.resinPad !== undefined ||
          options.bracket.placementError !== undefined ||
          options.bracket.ligatureColor !== undefined
        ) {
          this._mountBracket(entry, options.bracket);
        }
      }
    }

    const isWisdomHidden = entry.spec.position === 8 && !this.state.showWisdom;
    entry.group.visible = !entry.missing && !isWisdomHidden;
    entry.rootMesh.visible = this.state.showRoots;
    if (entry.bracketGroup) {
      entry.bracketGroup.visible = entry.hasBracket && this.state.showBrackets;
    }

    const { position, quaternion } = computeToothWorldTransform(entry.spec, entry.baseline, delta);
    entry.group.position.copy(position);
    entry.group.quaternion.copy(quaternion);
    entry.currentCejPos.copy(position);
  }

  /**
   * Reset all 32 teeth back to ideal Angle Class I positions & default 7-to-7 brackets.
   */
  resetTeethToBaseline() {
    this.state.bracketSlotSize = '0.022';
    this.state.bracketPlacement = 'mid';
    for (const [fdi, entry] of this.teeth.entries()) {
      entry.missing = false;
      entry.hasBracket = entry.spec.bracketed;
      entry.bracketHookOpt = undefined;
      entry.bracketInverted = false;
      entry.bracketPlacementError = {};
      if (entry.spec.bracketed) {
        this._mountBracket(entry, {
          slotSize: '0.022',
          placement: 'mid',
          inverted: false,
          resinPad: false,
          placementError: {}
        });
      }
      if (entry.ligatureMesh) {
        entry.ligatureMesh.material = this.materials.ligatureDefault;
      }
      this.applyToothPose(fdi, {});
    }
    this.setArchShifts({
      upper: { sagittal: 0, vertical: 0, transverse: 0 },
      lower: { sagittal: 0, vertical: 0, transverse: 0 }
    });
  }

  /**
   * Apply arch-level sagittal/vertical/transverse jaw relationship shifts
   * (e.g., `lower: { sagittal: -3.5 }` for full-cusp Class II!).
   */
  setArchShifts(shifts: ArchShiftsPatch = {}) {
    this.state.archShifts = {
      upper: { sagittal: 0, vertical: 0, transverse: 0, ...(shifts.upper || {}) },
      lower: { sagittal: 0, vertical: 0, transverse: 0, ...(shifts.lower || {}) }
    };
    this._applyArchTransforms();
  }

  setJawOpening(degrees: number) {
    this.state.jawOpeningDeg = Math.max(0, Math.min(40, degrees));
    this._applyArchTransforms();
  }

  setArchSeparation(mm: number) {
    this.state.archSeparation = Math.max(0, Math.min(20, mm));
    this._applyArchTransforms();
  }

  _applyArchTransforms() {
    const sep = this.state.archSeparation * 0.5;
    const uShift = this.state.archShifts.upper;
    const lShift = this.state.archShifts.lower;

    this.upperArchGroup.visible = this.state.showUpper;
    this.upperArchGroup.position.set(
      uShift.transverse || 0,
      sep + (uShift.vertical || 0),
      uShift.sagittal || 0
    );

    this.lowerHingePivot.visible = this.state.showLower;
    // Rotate mandible downward around condylar hinge (+X rotation opens mouth downward/posteriorly!)
    this.lowerHingePivot.rotation.x = (this.state.jawOpeningDeg * Math.PI) / 180;

    this.lowerArchGroup.position.set(
      -this.hingeOffset.x + (lShift.transverse || 0),
      -this.hingeOffset.y - sep + (lShift.vertical || 0),
      -this.hingeOffset.z + (lShift.sagittal || 0)
    );
  }

  /**
   * Rebuild upper & lower scalloped gingiva meshes matching live tooth positions & extractions.
   */
  rebuildGingiva() {
    for (const arch of ['upper', 'lower'] as const) {
      const parent = arch === 'upper' ? this.upperArchGroup : this.lowerArchGroup;
      const existing = this.gingivaGroups[arch];
      if (existing) {
        parent.remove(existing);
        existing.traverse((obj) => {
          if (obj instanceof THREE.Mesh) obj.geometry.dispose();
        });
      }
      const g = createGingivaGroup(arch, this.teeth, this.materials.gingiva, {
        includeWisdom: this.state.showWisdom
      });
      g.visible = this.state.showGingiva;
      parent.add(g);
      this.gingivaGroups[arch] = g;
    }
    this.setGingivaOpacity(this.state.gingivaOpacity);
  }

  setGingivaOpacity(opacity: number) {
    const op = Math.max(0, Math.min(1, opacity));
    this.state.gingivaOpacity = op;
    const mat = this.materials.gingiva;
    mat.opacity = op;
    mat.transparent = op < 0.99;
    mat.depthWrite = op >= 0.85;
    mat.needsUpdate = true;

    const show = this.state.showGingiva && op > 0.01;
    if (this.gingivaGroups.upper) this.gingivaGroups.upper.visible = show;
    if (this.gingivaGroups.lower) this.gingivaGroups.lower.visible = show;
  }

  /**
   * Configure active archwires (upper, lower, plus optional extra segmented/overlay wires).
   */
  setWires(wireConfig: WireConfig = {}) {
    // Dispose existing wires
    for (const w of [this.wires.upper, this.wires.lower, ...this.wires.extra]) {
      if (w) {
        this.wiresRoot.remove(w.group);
        w.dispose();
      }
    }
    this.wires = { upper: null, lower: null, extra: [] };

    const ctx = this._getAuxContext();

    if (wireConfig.upper !== false) {
      const upperSpec: WireSpec & { arch: ArchName } = {
        arch: 'upper',
        alloy: 'ss',
        size: '0.019x0.025"',
        visible: true,
        ...(typeof wireConfig.upper === 'object' ? wireConfig.upper : {})
      };
      this.wires.upper = new DynamicArchwire(upperSpec, ctx);
      this.wiresRoot.add(this.wires.upper.group);
    }

    if (wireConfig.lower !== false) {
      const lowerSpec: WireSpec & { arch: ArchName } = {
        arch: 'lower',
        alloy: 'ss',
        size: '0.019x0.025"',
        visible: true,
        ...(typeof wireConfig.lower === 'object' ? wireConfig.lower : {})
      };
      this.wires.lower = new DynamicArchwire(lowerSpec, ctx);
      this.wiresRoot.add(this.wires.lower.group);
    }

    if (Array.isArray(wireConfig.extra)) {
      for (const extraSpec of wireConfig.extra) {
        const w = new DynamicArchwire(extraSpec, ctx);
        this.wires.extra.push(w);
        this.wiresRoot.add(w.group);
      }
    }

    this.updateWires();
  }

  /**
   * Replace all active auxiliaries with a declarative array of auxiliary specs.
   */
  setAuxiliaries(specs: AuxSpec[] = []) {
    // Clear existing auxiliaries
    for (const aux of this.auxiliaries) {
      this.auxiliariesRoot.remove(aux.group);
      aux.dispose();
    }
    this.auxiliaries = [];
    this.anchorResolver.clearNamedAnchors();

    if (!Array.isArray(specs) || specs.length === 0) return;

    // Sort so anchor-providing auxiliaries (TADs, hooks, buttons) instantiate & update first!
    const sorted = [...specs].sort(
      (a, b) => auxiliaryUpdatePriority(a.type) - auxiliaryUpdatePriority(b.type)
    );

    const ctx = this._getAuxContext();
    for (const spec of sorted) {
      if (spec.visible === false) continue;
      const inst = createAuxiliary(spec, ctx);
      if (inst) {
        this.auxiliaries.push(inst);
        this.auxiliariesRoot.add(inst.group);
      }
    }

    this.updateAuxiliaries();
  }

  _getAuxContext() {
    const model = this;
    return {
      dentalModel: this,
      anchorResolver: this.anchorResolver,
      materials: this.materials,
      get showForceVectors() {
        return model.state.showForceVectors;
      }
    };
  }

  updateWires() {
    this.root.updateMatrixWorld(true);
    const show = this.state.showWires && this.state.showBrackets;
    this.wiresRoot.visible = show;
    if (!show) return;

    if (this.wires.upper) {
      this.wires.upper.group.visible = this.state.showUpper && this.wires.upper.spec.visible !== false;
      if (this.wires.upper.group.visible) this.wires.upper.update();
    }
    if (this.wires.lower) {
      this.wires.lower.group.visible = this.state.showLower && this.wires.lower.spec.visible !== false;
      if (this.wires.lower.group.visible) this.wires.lower.update();
    }
    for (const w of this.wires.extra) {
      const archShow = w.spec.arch === 'lower' ? this.state.showLower : this.state.showUpper;
      w.group.visible = archShow && w.spec.visible !== false;
      if (w.group.visible) w.update();
    }
  }

  updateAuxiliaries() {
    this.root.updateMatrixWorld(true);
    for (const aux of this.auxiliaries) {
      aux.update();
    }
  }

  /**
   * Synchronize arch transforms, wires, and all active auxiliaries in dependency order.
   */
  updateAll() {
    this._applyArchTransforms();
    this.root.updateMatrixWorld(true);
    this.updateWires();
    this.updateAuxiliaries();
  }

  /**
   * Highlight a clicked tooth in the clinical inspector.
   */
  selectTooth(fdi: string | null): ToothEntry | null {
    if (this.selectedToothFdi && this.teeth.has(this.selectedToothFdi)) {
      this.teeth.get(this.selectedToothFdi)!.crownMesh.material = this.materials.enamel;
    }
    this.selectedToothFdi = fdi;
    if (fdi && this.teeth.has(fdi)) {
      const entry = this.teeth.get(fdi)!;
      entry.crownMesh.material = this.materials.enamelSelected;
      return entry;
    }
    return null;
  }

  setDisplayOptions(partial: Partial<ModelState>) {
    const prevWisdom = this.state.showWisdom;
    Object.assign(this.state, partial);

    for (const [, entry] of this.teeth.entries()) {
      const isWisdomHidden = entry.spec.position === 8 && !this.state.showWisdom;
      entry.group.visible = !entry.missing && !isWisdomHidden;
      entry.rootMesh.visible = this.state.showRoots;
      if (entry.bracketGroup) {
        entry.bracketGroup.visible = entry.hasBracket && this.state.showBrackets;
      }
    }

    if (partial.showWisdom !== undefined && partial.showWisdom !== prevWisdom) {
      this.rebuildGingiva();
    }
    if (partial.gingivaOpacity !== undefined || partial.showGingiva !== undefined) {
      this.setGingivaOpacity(this.state.gingivaOpacity);
    }
    if (partial.bracketSlotSize !== undefined || partial.bracketPlacement !== undefined) {
      this.setBracketConfig({
        slotSize: partial.bracketSlotSize,
        placement: partial.bracketPlacement
      });
    }
    this.updateAll();
  }
}
