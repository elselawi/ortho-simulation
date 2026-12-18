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
  ligatureWire: {
    label: 'Steel Ligature Wires — Long Figure-8 (U3–U3), Short Ties (L1s) & Kobayashi (L3)',
    camera: 'frontal',
    auxiliaries: [
      { type: 'ligatureWire', id: 'prev-lig-fig8', style: 'figure8', teeth: ['13', '12', '11', '21', '22', '23'] },
      { type: 'ligatureWire', id: 'prev-lig-s1', style: 'short', tooth: '41', pigtailCorner: 'distogingival' },
      { type: 'ligatureWire', id: 'prev-lig-s2', style: 'short', tooth: '31', pigtailCorner: 'distogingival' },
      { type: 'ligatureWire', id: 'prev-lig-kobi', style: 'kobayashi', tooth: '43' }
    ]
  },
  rotationWedge: {
    label: 'Elastomeric Rotation Wedges (Mesial on U2R / L2R · Distal on U2L)',
    camera: 'frontal',
    auxiliaries: [
      { type: 'rotationWedge', id: 'prev-rw-12', tooth: '12', side: 'mesial', color: '#4da3d6' },
      { type: 'rotationWedge', id: 'prev-rw-22', tooth: '22', side: 'distal', color: '#47b8a6' },
      { type: 'rotationWedge', id: 'prev-rw-42', tooth: '42', side: 'mesial', color: '#4da3d6' }
    ]
  },
  wireStop: {
    label: 'Crimpable Midline Stop (U1s), Gurin Lock (U3–U4) & Bumper Sleeve (U3L–U4L)',
    camera: 'frontal',
    auxiliaries: [
      { type: 'wireStop', id: 'prev-ws-mid', style: 'crimpable', wireBetween: ['11', '21'], t: 0.5 },
      { type: 'wireStop', id: 'prev-ws-gurin', style: 'gurin', wireBetween: ['13', '14'], t: 0.5, hook: true },
      { type: 'wireStop', id: 'prev-ws-sleeve', style: 'sleeve', between: ['23', '24'] }
    ]
  },
  torquingSpring: {
    label: 'Warren Torquing Spring (U1R) & Root Uprighting Spring (U3L)',
    camera: 'frontal',
    auxiliaries: [
      { type: 'torquingSpring', id: 'prev-ts-11', tooth: '11', style: 'warren', direction: 'palatalRoot' },
      { type: 'torquingSpring', id: 'prev-ts-23', tooth: '23', style: 'uprighting', direction: 'distalRoot' }
    ]
  },
  tractionChain: {
    label: '18k Surgical Gold Traction Chain (U3 Palatal Eyelet → Archwire)',
    camera: 'threeQuarterRight',
    auxiliaries: [
      { type: 'button', id: 'prev-tc-eye', tooth: '13', surface: 'buccal', style: 'eyelet', vRatio: 0.25 },
      {
        type: 'tractionChain',
        id: 'prev-tc-chain',
        from: { aux: 'prev-tc-eye' },
        to: { wireBetween: ['12', '14'], t: 0.5 },
        alloy: 'gold'
      }
    ]
  },
  expander: {
    label: 'Hyrax Rapid Palatal Expander (RPE Jackscrew · U4/U6)',
    camera: 'upperOcclusal',
    auxiliaries: [
      { type: 'expander', id: 'prev-exp-hyrax', style: 'hyrax', teeth: ['14', '16', '24', '26'], activationMm: 3.4 }
    ]
  },
  classIICorrector: {
    label: 'Bilateral Forsus FRD Telescopic Class II Push-Rods',
    camera: 'threeQuarterRight',
    auxiliaries: [
      { type: 'classIICorrector', id: 'prev-c2-r', side: 'right', style: 'forsus' },
      { type: 'classIICorrector', id: 'prev-c2-l', side: 'left', style: 'forsus' }
    ]
  },
  fixedRetainer: {
    label: 'Bonded Multi-Strand Lower Lingual Retainer (L3–L3)',
    camera: 'lowerOcclusal',
    auxiliaries: [
      { type: 'fixedRetainer', id: 'prev-ret-lower', arch: 'lower', teeth: ['43', '42', '41', '31', '32', '33'], style: 'braided' }
    ]
  },
  wireTie: {
    label: '12 NiTi Eyelet Tie Wire (U3 → Archwire)',
    camera: 'threeQuarterRight',
    auxiliaries: [
      { type: 'button', id: 'prev-wt-eye', tooth: '13', surface: 'buccal', style: 'eyelet' },
      {
        type: 'wireTie',
        id: 'prev-wt-wire',
        from: { aux: 'prev-wt-eye' },
        to: { wireBetween: ['12', '14'], arch: 'upper', t: 0.45 },
        alloy: 'niti',
        wireRadius: 0.18
      }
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
