/**
 * On-Demand Auxiliary Library Sandbox Preview (STRICTLY OFF BY DEFAULT).
 *
 * The default Angle Class I baseline runs with ZERO auxiliaries active.
 * When a user explicitly clicks any item inside the "Auxiliaries Library" tab in the UI,
 * this helper previews that individual reusable auxiliary module live on the 3D arch
 * so its craftsmanship and anchor behavior can be inspected directly!
 */

/** One demo auxiliary arrangement shown by the sidebar's "Preview" toggle. */
import type { AuxSpec } from '../core/scenarioTypes.ts';

export interface AuxiliaryPreviewPreset {
  label: string;
  camera: string;
  gingivaOpacity?: number;
  auxiliaries: AuxSpec[];
}

export const AUXILIARY_PREVIEW_PRESETS: Record<string, AuxiliaryPreviewPreset> = {
  hook: {
    label: 'Crimpable Power Arm Hooks (U2–U3)',
    camera: 'frontal',
    auxiliaries: [
      { type: 'hook', id: 'prev-hook-r', wireBetween: ['12', '13'], t: 0.5, style: 'powerArm', length: 6.2, direction: 'gingival' },
      { type: 'hook', id: 'prev-hook-l', wireBetween: ['22', '23'], t: 0.5, style: 'crimpable', length: 3.4, direction: 'gingival' }
    ]
  },
  button: {
    label: 'Palatal & Buccal Bondable Buttons',
    camera: 'upperOcclusal',
    auxiliaries: [
      { type: 'button', id: 'prev-btn-16', tooth: '16', surface: 'palatal', style: 'button' },
      { type: 'button', id: 'prev-btn-26', tooth: '26', surface: 'palatal', style: 'button' },
      { type: 'button', id: 'prev-eye-13', tooth: '13', surface: 'palatal', style: 'eyelet' }
    ]
  },
  biteTurbo: {
    label: 'Anterior Palatal Bite Turbos (U1s)',
    camera: 'upperOcclusal',
    auxiliaries: [
      { type: 'biteTurbo', id: 'prev-bt-11', tooth: '11', surface: 'palatal' },
      { type: 'biteTurbo', id: 'prev-bt-21', tooth: '21', surface: 'palatal' }
    ]
  },
  tad: {
    label: 'Interradicular Titanium Mini-Implants (TADs)',
    camera: 'threeQuarterRight',
    gingivaOpacity: 0.45,
    auxiliaries: [
      { type: 'tad', id: 'prev-tad-r', betweenTeeth: ['15', '16'], apicalOffset: 6.5, length: 8.0 },
      { type: 'tad', id: 'prev-tad-l', betweenTeeth: ['25', '26'], apicalOffset: 6.5, length: 8.0 }
    ]
  },
  elastic: {
    label: 'Class II Intermaxillary Elastics (U3 → L6)',
    camera: 'threeQuarterRight',
    auxiliaries: [
      { type: 'elastic', id: 'prev-el-r', anchors: [{ tooth: '13', site: 'bracketHook' }, { tooth: '46', site: 'bracketHook' }] },
      { type: 'elastic', id: 'prev-el-l', anchors: [{ tooth: '23', site: 'bracketHook' }, { tooth: '36', site: 'bracketHook' }] }
    ]
  },
  powerChain: {
    label: 'Anterior Elastomeric Power Chain (U3–U3)',
    camera: 'frontal',
    auxiliaries: [
      { type: 'powerChain', id: 'prev-pc', anchors: ['13', '12', '11', '21', '22', '23'], color: '#5899c4' }
    ]
  },
  closingCoil: {
    label: 'TAD-Anchored NiTi Closing Coils',
    camera: 'threeQuarterRight',
    auxiliaries: [
      { type: 'tad', id: 'prev-cc-tad-r', betweenTeeth: ['15', '16'], apicalOffset: 6.4 },
      { type: 'hook', id: 'prev-cc-hk-r', wireBetween: ['12', '13'], t: 0.5, style: 'powerArm', length: 5.5 },
      { type: 'closingCoil', id: 'prev-cc-r', from: { tad: 'prev-cc-tad-r' }, to: { aux: 'prev-cc-hk-r' } }
    ]
  },
  openingCoil: {
    label: 'NiTi Open-Coil Spring (on Archwire U1–U2)',
    camera: 'frontal',
    auxiliaries: [
      { type: 'openingCoil', id: 'prev-oc-r', between: ['11', '12'] },
      { type: 'openingCoil', id: 'prev-oc-l', between: ['22', '23'] }
    ]
  },
  palatalArch: {
    label: 'Transpalatal Arch (TPA) with Omega Loop',
    camera: 'upperOcclusal',
    auxiliaries: [
      { type: 'palatalArch', id: 'prev-tpa', style: 'tpa', teeth: ['16', '26'] }
    ]
  },
  cantilever: {
    label: 'TMA Auxiliary Cantilever Spring (U6 → U3)',
    camera: 'rightBuccal',
    auxiliaries: [
      { type: 'cantilever', id: 'prev-cant', from: { tooth: '16', site: 'auxTube' }, to: { tooth: '13', site: 'slot' } }
    ]
  },
  forceVector: {
    label: 'Biomechanical Force Vectors & CR Markers',
    camera: 'threeQuarterRight',
    gingivaOpacity: 0.45,
    auxiliaries: [
      { type: 'forceVector', id: 'prev-fv-1', origin: { tooth: '13', site: 'bracketHook' }, direction: 'distal', grams: 150, showCR: true, color: '#22d3ee' },
      { type: 'forceVector', id: 'prev-fv-2', origin: { tooth: '11', site: 'slot' }, direction: 'intrusion', grams: 80, showCR: true, color: '#f472b6' }
    ]
  }
};
