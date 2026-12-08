/**
 * Clinical HUD & Interactive Controls Controller for OrthoSim 3D.
 */

import { CAMERA_PRESET_ORDER, CAMERA_PRESETS } from './sceneManager.ts';
import { AUXILIARY_CATALOG } from '../auxiliaries/index.ts';
import { AUXILIARY_PREVIEW_PRESETS, type AuxiliaryPreviewPreset } from './auxiliaryPreview.ts';
import type { LabelMode, SceneManager } from './sceneManager.ts';
import type { DentalModel, ToothEntry } from '../core/dentalModel.ts';
import type { ScenarioEngine } from '../core/scenarioEngine.ts';
import type {
  BracketPlacement,
  CameraPresetId,
  LightingThemeId,
  LipsMode,
  Scenario
} from '../core/scenarioTypes.ts';

/** Typed view of the elements declared in `index.html`. */
export interface UIRefs {
  scenarioSelect: HTMLSelectElement;
  wireBadge: HTMLElement;
  sidebar: HTMLElement;
  toggleSidebarBtn: HTMLButtonElement;
  cinemaBtn: HTMLButtonElement;
  cinemaExitBtn: HTMLButtonElement;
  tabBtns: NodeListOf<HTMLButtonElement>;
  tabControls: HTMLElement;
  tabAux: HTMLElement;
  cameraBar: HTMLElement;
  auxList: HTMLElement;
  auxClearBtn: HTMLButtonElement;
  auxBanner: HTMLElement;

  chkUpper: HTMLInputElement;
  chkLower: HTMLInputElement;
  chkGingiva: HTMLInputElement;
  rngGingivaOpacity: HTMLInputElement;
  valGingivaOpacity: HTMLElement;
  chkRoots: HTMLInputElement;
  chkWisdom: HTMLInputElement;
  chkBrackets: HTMLInputElement;
  chkWires: HTMLInputElement;
  chkVectors: HTMLInputElement;
  chkGrid: HTMLInputElement;
  rngJawOpen: HTMLInputElement;
  valJawOpen: HTMLElement;
  rngArchSep: HTMLInputElement;
  valArchSep: HTMLElement;
  rngFaceOpacity: HTMLInputElement;
  valFaceOpacity: HTMLElement;
  slotGroup: HTMLElement;
  placementGroup: HTMLElement;
  lipsGroup: HTMLElement;
  labelsGroup: HTMLElement;
  themeGroup: HTMLElement;

  timelineDock: HTMLElement;
  baselinePill: HTMLElement;
  baselineTitle: HTMLElement;
  baselineSub: HTMLElement;
  btnPlay: HTMLButtonElement;
  btnPrevStage: HTMLButtonElement;
  btnNextStage: HTMLButtonElement;
  btnSpeed: HTMLButtonElement;
  scrubber: HTMLInputElement;
  stageChips: HTMLElement;
  stageName: HTMLElement;
  stageTimeframe: HTMLElement;
  stageDesc: HTMLElement;
  stageMechanics: HTMLElement;

  toothCard: HTMLElement;
  toothName: HTMLElement;
  toothIds: HTMLElement;
  toothMeta: HTMLElement;
  toothPose: HTMLElement;
  btnCloseTooth: HTMLButtonElement;
}

/** Look up a required element, failing loudly if index.html and the HUD drift apart. */
function byId<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`UIController: missing #${id} in index.html`);
  return node as T;
}

/** Playback speeds cycled by the speed button and the +/- shortcuts. */
const PLAYBACK_SPEEDS: readonly number[] = [0.5, 1.0, 1.5, 2.0];

/** Gingiva opacity ladder (descending) for the root X-ray shortcut. */
const GINGIVA_OPACITY_STEPS = [1, 0.6, 0.3, 0] as const;

/** Face/lip opacity ladder (descending). */
const FACE_OPACITY_STEPS = [1, 0.6, 0.3] as const;

const LIPS_MODES: readonly LipsMode[] = ['retracted', 'natural', 'hidden'];
const LABEL_MODES: readonly LabelMode[] = ['off', 'fdi', 'universal', 'clinical'];
const THEME_IDS: readonly LightingThemeId[] = ['studio', 'light', 'xray'];
const BRACKET_PLACEMENTS = ['apical', 'mid', 'coronal'] as const;
const JAW_OPENING_STEPS = [0, 10, 20, 35] as const;
const ARCH_SEPARATION_STEPS = [0, 4, 8, 16] as const;

export interface UIControllerOptions {
  dentalModel: DentalModel;
  scenarioEngine: ScenarioEngine;
  sceneManager: SceneManager;
  scenarios: Scenario[];
  onSelectScenario: (scenarioId: string) => void;
}

export class UIController {
  model: DentalModel;
  engine: ScenarioEngine;
  scene: SceneManager;
  scenarios: Scenario[];
  onSelectScenario: UIControllerOptions['onSelectScenario'];
  activePreviewKey: string | null;
  savedGingivaOpacity: number | null;
  cinemaMode: boolean;
  activeCameraPreset: CameraPresetId;
  cinemaExitTimer: number | null;
  el!: UIRefs;
  constructor({ dentalModel, scenarioEngine, sceneManager, scenarios, onSelectScenario }: UIControllerOptions) {
    this.model = dentalModel;
    this.engine = scenarioEngine;
    this.scene = sceneManager;
    this.scenarios = scenarios;
    this.onSelectScenario = onSelectScenario;

    this.activePreviewKey = null;
    this.savedGingivaOpacity = null;
    this.cinemaMode = false;
    this.activeCameraPreset = 'frontal';
    this.cinemaExitTimer = null;

    this._cacheElements();
    this._populateScenarios();
    this._populateCameraBar();
    this._populateAuxiliariesList();
    this._bindControls();
    this._bindKeyboardShortcuts();
  }

  _cacheElements() {
    this.el = {
      scenarioSelect: byId<HTMLSelectElement>('scenario-select'),
      wireBadge: byId<HTMLElement>('wire-badge'),
      sidebar: byId<HTMLElement>('sidebar'),
      toggleSidebarBtn: byId<HTMLButtonElement>('btn-toggle-sidebar'),
      cinemaBtn: byId<HTMLButtonElement>('btn-cinema'),
      cinemaExitBtn: byId<HTMLButtonElement>('btn-cinema-exit'),
      tabBtns: document.querySelectorAll<HTMLButtonElement>('.tab-btn'),
      tabControls: byId<HTMLElement>('tab-controls'),
      tabAux: byId<HTMLElement>('tab-auxiliaries'),
      cameraBar: byId<HTMLElement>('camera-bar'),
      auxList: byId<HTMLElement>('aux-catalog-list'),
      auxClearBtn: byId<HTMLButtonElement>('btn-clear-aux-preview'),
      auxBanner: byId<HTMLElement>('aux-preview-banner'),

      // Anatomy controls
      chkUpper: byId<HTMLInputElement>('chk-upper'),
      chkLower: byId<HTMLInputElement>('chk-lower'),
      chkGingiva: byId<HTMLInputElement>('chk-gingiva'),
      rngGingivaOpacity: byId<HTMLInputElement>('rng-gingiva-opacity'),
      valGingivaOpacity: byId<HTMLElement>('val-gingiva-opacity'),
      chkRoots: byId<HTMLInputElement>('chk-roots'),
      chkWisdom: byId<HTMLInputElement>('chk-wisdom'),
      chkBrackets: byId<HTMLInputElement>('chk-brackets'),
      chkWires: byId<HTMLInputElement>('chk-wires'),
      chkVectors: byId<HTMLInputElement>('chk-vectors'),
      chkGrid: byId<HTMLInputElement>('chk-grid'),
      rngJawOpen: byId<HTMLInputElement>('rng-jaw-open'),
      valJawOpen: byId<HTMLElement>('val-jaw-open'),
      rngArchSep: byId<HTMLInputElement>('rng-arch-sep'),
      valArchSep: byId<HTMLElement>('val-arch-sep'),
      rngFaceOpacity: byId<HTMLInputElement>('rng-face-opacity'),
      valFaceOpacity: byId<HTMLElement>('val-face-opacity'),
      slotGroup: byId<HTMLElement>('seg-slot'),
      placementGroup: byId<HTMLElement>('seg-placement'),
      lipsGroup: byId<HTMLElement>('seg-lips'),
      labelsGroup: byId<HTMLElement>('seg-labels'),
      themeGroup: byId<HTMLElement>('seg-theme'),

      // Timeline HUD
      timelineDock: byId<HTMLElement>('timeline-dock'),
      baselinePill: byId<HTMLElement>('baseline-pill'),
      baselineTitle: byId<HTMLElement>('baseline-title'),
      baselineSub: byId<HTMLElement>('baseline-sub'),
      btnPlay: byId<HTMLButtonElement>('btn-play'),
      btnPrevStage: byId<HTMLButtonElement>('btn-prev-stage'),
      btnNextStage: byId<HTMLButtonElement>('btn-next-stage'),
      btnSpeed: byId<HTMLButtonElement>('btn-speed'),
      scrubber: byId<HTMLInputElement>('timeline-scrubber'),
      stageChips: byId<HTMLElement>('stage-chips'),
      stageName: byId<HTMLElement>('stage-name'),
      stageTimeframe: byId<HTMLElement>('stage-timeframe'),
      stageDesc: byId<HTMLElement>('stage-desc'),
      stageMechanics: byId<HTMLElement>('stage-mechanics'),

      // Tooth inspector
      toothCard: byId<HTMLElement>('tooth-inspector'),
      toothName: byId<HTMLElement>('tooth-name'),
      toothIds: byId<HTMLElement>('tooth-ids'),
      toothMeta: byId<HTMLElement>('tooth-meta'),
      toothPose: byId<HTMLElement>('tooth-pose'),
      btnCloseTooth: byId<HTMLButtonElement>('btn-close-tooth')
    };
  }

  _populateScenarios() {
    this.el.scenarioSelect.innerHTML = '';
    for (const sc of this.scenarios) {
      const opt = document.createElement('option');
      opt.value = sc.meta.id;
      opt.textContent = sc.meta.title;
      this.el.scenarioSelect.appendChild(opt);
    }
    this.el.scenarioSelect.addEventListener('change', (e) => {
      this.clearAuxiliaryPreview(false);
      this.onSelectScenario((e.target as HTMLInputElement).value);
    });
  }

  _populateCameraBar() {
    this.el.cameraBar.innerHTML = '';
    for (const [id, preset] of Object.entries(CAMERA_PRESETS)) {
      const btn = document.createElement('button');
      btn.className = 'cam-btn';
      (btn as HTMLElement).dataset.preset = id;
      btn.textContent = preset.label;
      btn.addEventListener('click', () => this.setCameraPreset(id as CameraPresetId));
      this.el.cameraBar.appendChild(btn);
    }
    const first = this.el.cameraBar.querySelector('[data-preset="frontal"]');
    if (first) first.classList.add('active');
  }

  _populateAuxiliariesList() {
    this.el.auxList.innerHTML = '';
    for (const item of AUXILIARY_CATALOG) {
      const card = document.createElement('div');
      card.className = 'aux-card';

      const preview = (AUXILIARY_PREVIEW_PRESETS as Record<string, AuxiliaryPreviewPreset | undefined>)[item.type];
      card.innerHTML = `
        <div class="aux-card-head">
          <div>
            <div class="aux-card-title">${item.name}</div>
            <div class="aux-card-cat">${item.category} · <code>${item.type}</code></div>
          </div>
          ${preview ? `<button class="aux-preview-btn" data-aux="${item.type}">Preview</button>` : `<span class="aux-pill">Active Wire</span>`}
        </div>
        <p class="aux-card-desc">${item.description}</p>
      `;

      const btn = card.querySelector('.aux-preview-btn');
      if (btn) {
        btn.addEventListener('click', () => this.toggleAuxiliaryPreview(item.type));
      }
      this.el.auxList.appendChild(card);
    }

    this.el.auxClearBtn.addEventListener('click', () => this.clearAuxiliaryPreview(true));
  }

  toggleAuxiliaryPreview(typeKey: string) {
    if (this.activePreviewKey === typeKey) {
      this.clearAuxiliaryPreview(true);
      return;
    }

    const preset = (AUXILIARY_PREVIEW_PRESETS as Record<string, AuxiliaryPreviewPreset | undefined>)[typeKey];
    if (!preset) return;

    this.activePreviewKey = typeKey;
    if (preset.gingivaOpacity !== undefined) {
      if (this.savedGingivaOpacity === null) {
        this.savedGingivaOpacity = this.model.state.gingivaOpacity;
      }
      this.model.setDisplayOptions({ gingivaOpacity: preset.gingivaOpacity });
      this.el.rngGingivaOpacity.value = String(Math.round(preset.gingivaOpacity * 100));
      this.el.valGingivaOpacity.textContent = `${Math.round(preset.gingivaOpacity * 100)}%`;
    } else if (this.savedGingivaOpacity !== null) {
      this.model.setDisplayOptions({ gingivaOpacity: this.savedGingivaOpacity });
      this.el.rngGingivaOpacity.value = String(Math.round(this.savedGingivaOpacity * 100));
      this.el.valGingivaOpacity.textContent = `${Math.round(this.savedGingivaOpacity * 100)}%`;
      this.savedGingivaOpacity = null;
    }

    this.model.setAuxiliaries(preset.auxiliaries);
    this.model.updateAll();

    if (preset.camera) {
      this.scene.setCameraPreset(preset.camera as CameraPresetId);
    }

    this.el.auxBanner.classList.remove('hidden');
    const bannerLabel = this.el.auxBanner.querySelector('span');
    if (bannerLabel) bannerLabel.textContent = `Previewing: ${preset.label}`;
    this._syncAuxPreviewButtons();
  }

  clearAuxiliaryPreview(restoreScenario = true) {
    if (!this.activePreviewKey) return;
    this.activePreviewKey = null;

    if (this.savedGingivaOpacity !== null) {
      this.model.setDisplayOptions({ gingivaOpacity: this.savedGingivaOpacity });
      this.el.rngGingivaOpacity.value = String(Math.round(this.savedGingivaOpacity * 100));
      this.el.valGingivaOpacity.textContent = `${Math.round(this.savedGingivaOpacity * 100)}%`;
      this.savedGingivaOpacity = null;
    }

    if (restoreScenario) {
      const stage = this.engine.getActiveStage();
      this.model.setAuxiliaries(stage ? stage.auxiliaries : []);
      this.model.updateAll();
    }

    this.el.auxBanner.classList.add('hidden');
    this._syncAuxPreviewButtons();
  }

  _syncAuxPreviewButtons() {
    this.el.auxList.querySelectorAll('.aux-preview-btn').forEach((btn) => {
      const active = (btn as HTMLElement).dataset.aux === this.activePreviewKey;
      btn.classList.toggle('active', active);
      btn.textContent = active ? 'Hide' : 'Preview';
    });
  }

  _bindControls() {
    // Sidebar collapse
    this.el.toggleSidebarBtn.addEventListener('click', () => {
      this.el.sidebar.classList.toggle('collapsed');
      const collapsed = this.el.sidebar.classList.contains('collapsed');
      this.el.toggleSidebarBtn.textContent = collapsed ? 'Controls' : 'Hide Panel';
    });

    // Sidebar tabs
    this.el.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.el.tabBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = (btn as HTMLElement).dataset.tab;
        this.el.tabControls.classList.toggle('hidden', tab !== 'controls');
        this.el.tabAux.classList.toggle('hidden', tab !== 'auxiliaries');
      });
    });

    // Checkboxes
    this.el.chkUpper.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showUpper: (e.target as HTMLInputElement).checked })
    );
    this.el.chkLower.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showLower: (e.target as HTMLInputElement).checked })
    );
    this.el.chkGingiva.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showGingiva: (e.target as HTMLInputElement).checked })
    );
    this.el.chkRoots.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showRoots: (e.target as HTMLInputElement).checked })
    );
    this.el.chkWisdom.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showWisdom: (e.target as HTMLInputElement).checked })
    );
    this.el.chkBrackets.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showBrackets: (e.target as HTMLInputElement).checked })
    );
    this.el.chkWires.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showWires: (e.target as HTMLInputElement).checked })
    );
    this.el.chkVectors.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showForceVectors: (e.target as HTMLInputElement).checked })
    );
    this.el.chkGrid.addEventListener('change', (e) =>
      this.scene.setOcclusalGrid((e.target as HTMLInputElement).checked)
    );

    // Sliders
    this.el.rngGingivaOpacity.addEventListener('input', (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      this.el.valGingivaOpacity.textContent = `${val}%`;
      this.model.setDisplayOptions({ gingivaOpacity: val / 100 });
    });

    this.el.rngJawOpen.addEventListener('input', (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      this.el.valJawOpen.textContent = `${val}°`;
      this.model.setJawOpening(val);
      this.model.updateAll();
    });

    this.el.rngArchSep.addEventListener('input', (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      this.el.valArchSep.textContent = `${val} mm`;
      this.model.setArchSeparation(val);
      this.model.updateAll();
    });

    this.el.rngFaceOpacity.addEventListener('input', (e) => {
      const val = Number((e.target as HTMLInputElement).value);
      this.el.valFaceOpacity.textContent = `${val}%`;
      this.model.setDisplayOptions({ faceOpacity: val / 100 });
    });

    // Segmented button groups
    this._bindSegmented(this.el.slotGroup, (val) => this.setSlotSize(val));
    this._bindSegmented(this.el.placementGroup, (val) => this.setBracketPlacement(val as BracketPlacement));
    this._bindSegmented(this.el.lipsGroup, (val) => this.setLipsMode(val as LipsMode));
    this._bindSegmented(this.el.labelsGroup, (val) => this.setLabelMode(val as LabelMode));
    this._bindSegmented(this.el.themeGroup, (val) => this.setTheme(val as LightingThemeId));

    // Cinema (screen-recording) mode
    this.el.cinemaBtn.addEventListener('click', () => this.toggleCinemaMode());
    this.el.cinemaExitBtn.addEventListener('click', () => this.setCinemaMode(false));

    // Timeline playback controls
    this.el.btnPlay.addEventListener('click', () => this.engine.togglePlay());
    this.el.btnPrevStage.addEventListener('click', () => this.engine.stepStage(-1));
    this.el.btnNextStage.addEventListener('click', () => this.engine.stepStage(1));

    this.el.btnSpeed.addEventListener('click', () => this.cycleSpeed());

    this.el.scrubber.addEventListener('input', (e) => {
      this.engine.pause();
      this.engine.seekNormalized(Number((e.target as HTMLInputElement).value) / 1000);
    });

    this.el.btnCloseTooth.addEventListener('click', () => {
      this.model.selectTooth(null);
      this.showToothInspector(null);
    });
  }

  /* ─────────────────────────── Cinema (recording) mode ─────────────────────────── */

  /** Hide every HUD surface (top bar, sidebar, camera bar, timeline, inspectors) so only the 3D model remains. */
  setCinemaMode(enabled: boolean) {
    this.cinemaMode = enabled;
    document.body.classList.toggle('ui-hidden', enabled);
    this.el.cinemaBtn.classList.toggle('active', enabled);
    this.el.cinemaExitBtn.classList.toggle('hidden', !enabled);
    this.el.cinemaExitBtn.classList.remove('faded');
    if (this.cinemaExitTimer !== null) {
      window.clearTimeout(this.cinemaExitTimer);
      this.cinemaExitTimer = null;
    }
    if (enabled) this._scheduleCinemaExitFade();
  }

  toggleCinemaMode() {
    this.setCinemaMode(!this.cinemaMode);
  }

  /** The exit pill fades out again shortly after the pointer stops moving, keeping the frame clean. */
  _scheduleCinemaExitFade() {
    if (this.cinemaExitTimer !== null) window.clearTimeout(this.cinemaExitTimer);
    this.cinemaExitTimer = window.setTimeout(() => {
      this.cinemaExitTimer = null;
      if (this.cinemaMode) this.el.cinemaExitBtn.classList.add('faded');
    }, 1800);
  }

  /* ─────────────────────────── Camera & stage navigation ─────────────────────────── */

  setCameraPreset(presetId: CameraPresetId) {
    this.activeCameraPreset = presetId;
    this.scene.setCameraPreset(presetId);
    this._syncCameraBar();
  }

  _syncCameraBar() {
    this.el.cameraBar.querySelectorAll('.cam-btn').forEach((b) => {
      b.classList.toggle('active', (b as HTMLElement).dataset.preset === this.activeCameraPreset);
    });
  }

  cycleCameraPreset(delta: number) {
    const cur = CAMERA_PRESET_ORDER.indexOf(this.activeCameraPreset);
    const next = CAMERA_PRESET_ORDER[(cur + delta + CAMERA_PRESET_ORDER.length) % CAMERA_PRESET_ORDER.length];
    if (next) this.setCameraPreset(next);
  }

  toggleAutoRotate() {
    this.scene.setAutoRotate(!this.scene.autoRotate);
  }

  nextStage() {
    this.engine.stepStage(1);
  }

  prevStage() {
    this.engine.stepStage(-1);
  }

  goToStage(index: number) {
    const stages = this.engine.compiledStages;
    if (!stages.length) return;
    const idx = Math.max(0, Math.min(stages.length - 1, index));
    this.engine.seekStage(idx, 0);
    const hint = stages[idx].cameraHint;
    if (hint) this.setCameraPreset(hint as CameraPresetId);
  }

  nudgeTimeline(normalizedDelta: number) {
    if (!this.engine.hasTimeline()) return;
    this.engine.pause();
    this.engine.seekNormalized(this.engine.getStatus().progress + normalizedDelta);
  }

  stepSpeed(delta: number) {
    const cur = PLAYBACK_SPEEDS.indexOf(this.engine.speed);
    const idx = Math.max(0, Math.min(PLAYBACK_SPEEDS.length - 1, (cur < 0 ? 1 : cur) + delta));
    this._applySpeed(PLAYBACK_SPEEDS[idx]);
  }

  /** Speed pill cycles forward and wraps back to the slowest step (original button behaviour). */
  cycleSpeed() {
    const cur = PLAYBACK_SPEEDS.indexOf(this.engine.speed);
    this._applySpeed(PLAYBACK_SPEEDS[(cur + 1) % PLAYBACK_SPEEDS.length]);
  }

  private _applySpeed(speed: number) {
    this.engine.setSpeed(speed);
    this.el.btnSpeed.textContent = `${speed}×`;
  }

  cycleScenario(delta: number) {
    const ids = this.scenarios.map((s) => s.meta.id);
    if (!ids.length) return;
    const cur = ids.indexOf(this.el.scenarioSelect.value);
    const next = ids[(cur + delta + ids.length) % ids.length];
    if (!next) return;
    this.clearAuxiliaryPreview(false);
    this.onSelectScenario(next);
  }

  /* ─────────────────────────── Anatomy & studio toggles ─────────────────────────── */

  private _toggleCheckbox(el: HTMLInputElement, apply: (checked: boolean) => void) {
    el.checked = !el.checked;
    apply(el.checked);
  }

  private _cycle<T>(values: readonly T[], current: T): T {
    const i = values.indexOf(current);
    return values[(i + 1) % values.length];
  }

  /** Next rung of an ascending ladder, wrapping at the top. */
  private _nextHigherStep(steps: readonly number[], current: number): number {
    return steps.find((v) => v > current + 1e-6) ?? steps[0];
  }

  /** Next rung of a descending ladder, wrapping at the bottom. */
  private _nextLowerStep(steps: readonly number[], current: number): number {
    return steps.find((v) => v < current - 1e-6) ?? steps[0];
  }

  toggleUpperArch() {
    this._toggleCheckbox(this.el.chkUpper, (v) => this.model.setDisplayOptions({ showUpper: v }));
  }

  toggleLowerArch() {
    this._toggleCheckbox(this.el.chkLower, (v) => this.model.setDisplayOptions({ showLower: v }));
  }

  toggleGingiva() {
    this._toggleCheckbox(this.el.chkGingiva, (v) => this.model.setDisplayOptions({ showGingiva: v }));
  }

  toggleRoots() {
    this._toggleCheckbox(this.el.chkRoots, (v) => this.model.setDisplayOptions({ showRoots: v }));
  }

  toggleWisdom() {
    this._toggleCheckbox(this.el.chkWisdom, (v) => this.model.setDisplayOptions({ showWisdom: v }));
  }

  toggleBrackets() {
    this._toggleCheckbox(this.el.chkBrackets, (v) => this.model.setDisplayOptions({ showBrackets: v }));
  }

  toggleWires() {
    this._toggleCheckbox(this.el.chkWires, (v) => this.model.setDisplayOptions({ showWires: v }));
  }

  toggleForceVectors() {
    this._toggleCheckbox(this.el.chkVectors, (v) => this.model.setDisplayOptions({ showForceVectors: v }));
  }

  toggleOcclusalGrid() {
    this._toggleCheckbox(this.el.chkGrid, (v) => this.scene.setOcclusalGrid(v));
  }

  setGingivaOpacity(opacity: number) {
    const pct = Math.round(opacity * 100);
    this.el.rngGingivaOpacity.value = String(pct);
    this.el.valGingivaOpacity.textContent = `${pct}%`;
    this.model.setDisplayOptions({ gingivaOpacity: opacity });
  }

  cycleGingivaOpacity() {
    this.setGingivaOpacity(this._nextLowerStep(GINGIVA_OPACITY_STEPS, this.model.state.gingivaOpacity));
  }

  setFaceOpacity(opacity: number) {
    const pct = Math.round(opacity * 100);
    this.el.rngFaceOpacity.value = String(pct);
    this.el.valFaceOpacity.textContent = `${pct}%`;
    this.model.setDisplayOptions({ faceOpacity: opacity });
  }

  cycleFaceOpacity() {
    this.setFaceOpacity(this._nextLowerStep(FACE_OPACITY_STEPS, this.model.state.faceOpacity));
  }

  setJawOpening(degrees: number) {
    this.el.rngJawOpen.value = String(degrees);
    this.el.valJawOpen.textContent = `${degrees}°`;
    this.model.setJawOpening(degrees);
    this.model.updateAll();
  }

  cycleJawOpening() {
    this.setJawOpening(this._nextHigherStep(JAW_OPENING_STEPS, this.model.state.jawOpeningDeg));
  }

  setArchSeparation(mm: number) {
    this.el.rngArchSep.value = String(mm);
    this.el.valArchSep.textContent = `${mm} mm`;
    this.model.setArchSeparation(mm);
    this.model.updateAll();
  }

  cycleArchSeparation() {
    this.setArchSeparation(this._nextHigherStep(ARCH_SEPARATION_STEPS, this.model.state.archSeparation));
  }

  setSlotSize(size: string) {
    this._setSegmentedActive(this.el.slotGroup, size);
    this.model.setBracketConfig({ slotSize: size });
  }

  toggleSlotSize() {
    this.setSlotSize(this.model.state.bracketSlotSize === '0.018' ? '0.022' : '0.018');
  }

  setBracketPlacement(placement: BracketPlacement) {
    this._setSegmentedActive(this.el.placementGroup, typeof placement === 'string' ? placement : 'mid');
    this.model.setBracketConfig({ placement });
  }

  cycleBracketPlacement() {
    const cur = typeof this.model.state.bracketPlacement === 'string' ? this.model.state.bracketPlacement : 'mid';
    this.setBracketPlacement(this._cycle(BRACKET_PLACEMENTS, cur));
  }

  setLipsMode(mode: LipsMode) {
    this._setSegmentedActive(this.el.lipsGroup, mode);
    this.model.setDisplayOptions({ lipsMode: mode });
  }

  cycleLipsMode() {
    this.setLipsMode(this._cycle(LIPS_MODES, this.model.state.lipsMode));
  }

  setLabelMode(mode: LabelMode) {
    this._setSegmentedActive(this.el.labelsGroup, mode);
    this.scene.setLabelMode(mode);
  }

  cycleLabelMode() {
    this.setLabelMode(this._cycle(LABEL_MODES, this.scene.labelMode as LabelMode));
  }

  setTheme(theme: LightingThemeId) {
    this._setSegmentedActive(this.el.themeGroup, theme);
    this.scene.setTheme(theme);
    if (theme === 'xray') {
      this.setGingivaOpacity(0.28);
      this.setLipsMode('hidden');
    } else if (this.model.state.gingivaOpacity < 0.35) {
      this.setGingivaOpacity(1.0);
    }
  }

  cycleTheme() {
    this.setTheme(this._cycle(THEME_IDS, this.scene.currentTheme));
  }

  toggleXray() {
    this.setTheme(this.scene.currentTheme === 'xray' ? 'studio' : 'xray');
  }

  /* ─────────────────────────── Keyboard control layer ─────────────────────────── */

  _bindKeyboardShortcuts() {
    // Capture phase: claimed keys never reach a focused button's Space/Enter activation.
    window.addEventListener('keydown', (e) => this._onKeydown(e), { capture: true });
    window.addEventListener('mousemove', () => {
      if (!this.cinemaMode) return;
      this.el.cinemaExitBtn.classList.remove('faded');
      this._scheduleCinemaExitFade();
    });
  }

  _onKeydown(e: KeyboardEvent) {
    const target = e.target as HTMLElement | null;
    const isFormField =
      !!target && (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName));

    if (e.key === 'Escape') {
      if (this.cinemaMode) {
        e.preventDefault();
        this.setCinemaMode(false);
      }
      return;
    }
    // Leave native typing/slider/select keys alone
    if (isFormField) return;
    // Never steal OS/browser chords (Cmd+R, Ctrl+Tab, …)
    if (e.metaKey || e.ctrlKey) return;

    const repeatable =
      e.code === 'ArrowRight' ||
      e.code === 'ArrowLeft' ||
      e.code === 'Comma' ||
      e.code === 'Period' ||
      e.code === 'Equal' ||
      e.code === 'Minus' ||
      e.code === 'NumpadAdd' ||
      e.code === 'NumpadSubtract';
    if (e.repeat && !repeatable) return;

    if (this._dispatchShortcut(e)) {
      e.preventDefault();
      const focused = document.activeElement as HTMLElement | null;
      if (focused && focused.tagName === 'BUTTON') focused.blur();
    }
  }

  /** Runs the shortcut bound to a key event. Returns `true` when the key was consumed. */
  _dispatchShortcut(e: KeyboardEvent): boolean {
    const { code, altKey, shiftKey } = e;

    if (altKey) {
      if (/^Digit[1-9]$/.test(code)) {
        this.goToStage(Number(code.slice(5)) - 1);
        return true;
      }
      if (code === 'KeyN') {
        this.cycleScenario(1);
        return true;
      }
      if (code === 'KeyP') {
        this.cycleScenario(-1);
        return true;
      }
      if (code === 'KeyB') {
        this.cycleBracketPlacement();
        return true;
      }
      return false;
    }

    const digit = /^(?:Digit|Numpad)([1-9])$/.exec(code);
    if (digit) {
      if (shiftKey) return false;
      const preset = CAMERA_PRESET_ORDER[Number(digit[1]) - 1];
      if (!preset) return false;
      this.setCameraPreset(preset);
      return true;
    }

    switch (code) {
      case 'Space':
        this.engine.togglePlay();
        return true;

      case 'ArrowRight':
      case 'KeyN':
        if (shiftKey) return false;
        this.nextStage();
        return true;

      case 'ArrowLeft':
      case 'KeyP':
        if (shiftKey) return false;
        this.prevStage();
        return true;

      case 'Comma':
        this.nudgeTimeline(-0.01);
        return true;

      case 'Period':
        this.nudgeTimeline(0.01);
        return true;

      case 'Equal':
      case 'NumpadAdd':
        this.stepSpeed(1);
        return true;

      case 'Minus':
      case 'NumpadSubtract':
        this.stepSpeed(-1);
        return true;

      case 'KeyC':
        this.cycleCameraPreset(shiftKey ? -1 : 1);
        return true;

      case 'KeyA':
        if (shiftKey) return false;
        this.toggleAutoRotate();
        return true;

      case 'KeyH':
        if (shiftKey) return false;
        this.toggleCinemaMode();
        return true;

      case 'KeyU':
        if (shiftKey) return false;
        this.toggleUpperArch();
        return true;

      case 'KeyD':
        if (shiftKey) return false;
        this.toggleLowerArch();
        return true;

      case 'KeyG':
        if (shiftKey) this.cycleGingivaOpacity();
        else this.toggleGingiva();
        return true;

      case 'KeyR':
        if (shiftKey) return false;
        this.toggleRoots();
        return true;

      case 'KeyK':
        if (shiftKey) return false;
        this.toggleWisdom();
        return true;

      case 'KeyB':
        if (shiftKey) this.toggleSlotSize();
        else this.toggleBrackets();
        return true;

      case 'KeyW':
        if (shiftKey) return false;
        this.toggleWires();
        return true;

      case 'KeyF':
        if (shiftKey) return false;
        this.toggleForceVectors();
        return true;

      case 'KeyV':
        if (shiftKey) this.cycleFaceOpacity();
        else this.cycleLipsMode();
        return true;

      case 'KeyJ':
        if (shiftKey) this.cycleArchSeparation();
        else this.cycleJawOpening();
        return true;

      case 'KeyL':
        if (shiftKey) return false;
        this.cycleLabelMode();
        return true;

      case 'KeyT':
        if (shiftKey) return false;
        this.cycleTheme();
        return true;

      case 'KeyX':
        if (shiftKey) return false;
        this.toggleXray();
        return true;

      case 'KeyI':
        if (shiftKey) return false;
        this.toggleOcclusalGrid();
        return true;

      default:
        return false;
    }
  }

  _bindSegmented(container: HTMLElement, onChange: (value: string) => void) {
    container.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        onChange((btn as HTMLElement).dataset.val ?? '');
      });
    });
  }

  _setSegmentedActive(container: HTMLElement, val: string) {
    container.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', (b as HTMLElement).dataset.val === val);
    });
  }

  setSelectedScenarioId(id: string) {
    this.el.scenarioSelect.value = id;
  }

  /**
   * Synchronize sidebar checkboxes, sliders, segmented controls, and camera bar
   * with the current DentalModel & SceneManager state (e.g. after URL param boot or occlusal view switch).
   */
  syncFromState(activeCameraPreset: CameraPresetId | null = null) {
    const st = this.model.state;
    this.el.chkUpper.checked = st.showUpper;
    this.el.chkLower.checked = st.showLower;
    this.el.chkGingiva.checked = st.showGingiva;
    this.el.chkRoots.checked = st.showRoots;
    this.el.chkWisdom.checked = st.showWisdom;
    this.el.chkBrackets.checked = st.showBrackets;
    this.el.chkWires.checked = st.showWires;
    this.el.chkVectors.checked = st.showForceVectors;

    const pct = Math.round(st.gingivaOpacity * 100);
    this.el.rngGingivaOpacity.value = String(pct);
    this.el.valGingivaOpacity.textContent = `${pct}%`;

    this.el.rngJawOpen.value = String(st.jawOpeningDeg);
    this.el.valJawOpen.textContent = `${st.jawOpeningDeg}°`;

    this.el.rngArchSep.value = String(st.archSeparation);
    this.el.valArchSep.textContent = `${st.archSeparation} mm`;

    const facePct = Math.round(st.faceOpacity * 100);
    this.el.rngFaceOpacity.value = String(facePct);
    this.el.valFaceOpacity.textContent = `${facePct}%`;

    this._setSegmentedActive(this.el.slotGroup, st.bracketSlotSize);
    this._setSegmentedActive(this.el.placementGroup, typeof st.bracketPlacement === 'string' ? st.bracketPlacement : 'mid');
    this._setSegmentedActive(this.el.lipsGroup, st.lipsMode);

    if (activeCameraPreset) {
      this.activeCameraPreset = activeCameraPreset;
      this.el.cameraBar.querySelectorAll('.cam-btn').forEach((b) => {
        b.classList.toggle('active', (b as HTMLElement).dataset.preset === activeCameraPreset);
      });
    }
  }

  /**
   * Called by ScenarioEngine whenever timeline progress or active stage updates.
   */
  updateTimeline(status: ReturnType<ScenarioEngine['getStatus']>) {
    // Update wire gauge pill in top bar
    const uWire = this.model.wires.upper?.spec;
    const lWire = this.model.wires.lower?.spec;
    const fmtWire = (w: { size?: string; alloy?: string; visible?: boolean } | null | undefined) =>
      w && w.visible !== false ? `${w.size || ''} ${String(w.alloy || 'ss').toUpperCase()}`.trim() : 'None';
    this.el.wireBadge.textContent = `U: ${fmtWire(uWire)}  |  L: ${fmtWire(lWire)}`;

    if (!status.hasTimeline) {
      this.el.timelineDock.classList.add('hidden');
      this.el.baselinePill.classList.remove('hidden');
      this.el.baselineTitle.textContent = status.scenario?.meta?.title || 'Angle Class I Baseline';
      this.el.baselineSub.textContent =
        status.scenario?.meta?.subtitle ||
        '32 Permanent Teeth · 7-to-7 Edgewise Brackets · Ideal Class I Intercuspation';
      return;
    }

    this.el.baselinePill.classList.add('hidden');
    this.el.timelineDock.classList.remove('hidden');

    this.el.btnPlay.textContent = status.isPlaying ? '⏸ Pause' : '▶ Play';
    this.el.scrubber.value = String(Math.round(status.progress * 1000));

    // Rebuild stage chips if scenario changed
    const scenarioId = status.scenario?.meta.id ?? '';
    if (this.el.stageChips.dataset.scenarioId !== scenarioId) {
      this.el.stageChips.dataset.scenarioId = scenarioId;
      this.el.stageChips.innerHTML = '';
      for (const st of status.stages) {
        const chip = document.createElement('button');
        chip.className = 'stage-chip';
        (chip as HTMLElement).dataset.idx = String(st.index);
        chip.textContent = `${st.index + 1}. ${st.name}`;
        chip.addEventListener('click', () => this.goToStage(st.index));
        this.el.stageChips.appendChild(chip);
      }
    }

    this.el.stageChips.querySelectorAll('.stage-chip').forEach((chip) => {
      chip.classList.toggle('active', Number((chip as HTMLElement).dataset.idx) === status.stageIndex);
    });

    if (status.stage) {
      this.el.stageName.textContent = status.stage.name;
      this.el.stageTimeframe.textContent = status.stage.timeframe || `Stage ${status.stageIndex + 1}`;
      this.el.stageDesc.textContent = status.stage.description || '';
      this.el.stageMechanics.textContent = status.stage.mechanicsNote || '';
      this.el.stageMechanics.classList.toggle('hidden', !status.stage.mechanicsNote);
    }
  }

  showToothInspector(entry: ToothEntry | null) {
    if (!entry) {
      this.el.toothCard.classList.add('hidden');
      return;
    }
    const { spec, currentDelta, hasBracket } = entry;
    this.el.toothName.textContent = spec.fullName;
    this.el.toothIds.textContent = `FDI ${spec.fdi} · Universal #${spec.universal} · ${spec.clinical}`;
    this.el.toothMeta.textContent = `${spec.roots} Root${spec.roots > 1 ? 's' : ''} · ${spec.mesiodistal} mm MD · ${
      hasBracket ? (spec.bracketType === 'molar_tube' ? 'Molar Tube' : 'Twin Bracket') : 'Unbracketed'
    }`;

    const d = currentDelta || {};
    const m = ((d.mesial || 0) - (d.distal || 0)).toFixed(1);
    const b = ((d.buccal || 0) - (d.lingual || 0) - (d.palatal || 0)).toFixed(1);
    const o = ((d.occlusal || 0) + (d.extrusion || 0) - (d.intrusion || 0)).toFixed(1);
    const tip = (d.tip || 0).toFixed(1);
    const trq = (d.torque || 0).toFixed(1);
    const rot = (d.rotation || 0).toFixed(1);

    this.el.toothPose.innerHTML = `
      <span>M/D: <b>${m}mm</b></span>
      <span>B/L: <b>${b}mm</b></span>
      <span>Vert: <b>${o}mm</b></span>
      <span>Tip: <b>${tip}°</b></span>
      <span>Trq: <b>${trq}°</b></span>
      <span>Rot: <b>${rot}°</b></span>
    `;
    this.el.toothCard.classList.remove('hidden');
  }
}
