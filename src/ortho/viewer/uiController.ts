/**
 * Clinical HUD & Interactive Controls Controller for OrthoSim 3D.
 */

import { CAMERA_PRESETS } from './sceneManager.ts';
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
  el!: UIRefs;
  constructor({ dentalModel, scenarioEngine, sceneManager, scenarios, onSelectScenario }: UIControllerOptions) {
    this.model = dentalModel;
    this.engine = scenarioEngine;
    this.scene = sceneManager;
    this.scenarios = scenarios;
    this.onSelectScenario = onSelectScenario;

    this.activePreviewKey = null;
    this.savedGingivaOpacity = null;

    this._cacheElements();
    this._populateScenarios();
    this._populateCameraBar();
    this._populateAuxiliariesList();
    this._bindControls();
  }

  _cacheElements() {
    this.el = {
      scenarioSelect: byId<HTMLSelectElement>('scenario-select'),
      wireBadge: byId<HTMLElement>('wire-badge'),
      sidebar: byId<HTMLElement>('sidebar'),
      toggleSidebarBtn: byId<HTMLButtonElement>('btn-toggle-sidebar'),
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
      btn.addEventListener('click', () => {
        this.scene.setCameraPreset(id as CameraPresetId);
        this.el.cameraBar.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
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
    this._bindSegmented(this.el.slotGroup, (val) => {
      this.model.setBracketConfig({ slotSize: val });
    });
    this._bindSegmented(this.el.placementGroup, (val) => {
      this.model.setBracketConfig({ placement: val as BracketPlacement });
    });
    this._bindSegmented(this.el.lipsGroup, (val) => {
      this.model.setDisplayOptions({ lipsMode: val as LipsMode });
    });
    this._bindSegmented(this.el.labelsGroup, (val) => {
      this.scene.setLabelMode(val as LabelMode);
    });
    this._bindSegmented(this.el.themeGroup, (val) => {
      this.scene.setTheme(val as LightingThemeId);
      if (val === 'xray') {
        this.el.rngGingivaOpacity.value = '28';
        this.el.valGingivaOpacity.textContent = '28%';
        this.model.setDisplayOptions({ gingivaOpacity: 0.28, lipsMode: 'hidden' });
        this._setSegmentedActive(this.el.lipsGroup, 'hidden');
      } else if (this.model.state.gingivaOpacity < 0.35) {
        this.el.rngGingivaOpacity.value = '100';
        this.el.valGingivaOpacity.textContent = '100%';
        this.model.setDisplayOptions({ gingivaOpacity: 1.0 });
      }
    });

    // Timeline playback controls
    this.el.btnPlay.addEventListener('click', () => this.engine.togglePlay());
    this.el.btnPrevStage.addEventListener('click', () => this.engine.stepStage(-1));
    this.el.btnNextStage.addEventListener('click', () => this.engine.stepStage(1));

    const speeds = [0.5, 1.0, 1.5, 2.0];
    this.el.btnSpeed.addEventListener('click', () => {
      const curIdx = speeds.indexOf(this.engine.speed);
      const next = speeds[(curIdx + 1) % speeds.length];
      this.engine.setSpeed(next);
      this.el.btnSpeed.textContent = `${next}×`;
    });

    this.el.scrubber.addEventListener('input', (e) => {
      this.engine.pause();
      this.engine.seekNormalized(Number((e.target as HTMLInputElement).value) / 1000);
    });

    this.el.btnCloseTooth.addEventListener('click', () => {
      this.model.selectTooth(null);
      this.showToothInspector(null);
    });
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
        chip.addEventListener('click', () => {
          this.engine.seekStage(st.index, 0);
          if (st.cameraHint) this.scene.setCameraPreset(st.cameraHint as CameraPresetId);
        });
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
