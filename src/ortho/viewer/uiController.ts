/**
 * Clinical HUD & Interactive Controls Controller for OrthoSim 3D.
 */

import { CAMERA_PRESETS, LIGHTING_THEMES } from './sceneManager.js';
import { AUXILIARY_CATALOG } from '../auxiliaries/index.js';
import { AUXILIARY_PREVIEW_PRESETS } from './auxiliaryPreview.js';

export class UIController {
  constructor({ dentalModel, scenarioEngine, sceneManager, scenarios, onSelectScenario }) {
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
      scenarioSelect: document.getElementById('scenario-select'),
      wireBadge: document.getElementById('wire-badge'),
      sidebar: document.getElementById('sidebar'),
      toggleSidebarBtn: document.getElementById('btn-toggle-sidebar'),
      tabBtns: document.querySelectorAll('.tab-btn'),
      tabControls: document.getElementById('tab-controls'),
      tabAux: document.getElementById('tab-auxiliaries'),
      cameraBar: document.getElementById('camera-bar'),
      auxList: document.getElementById('aux-catalog-list'),
      auxClearBtn: document.getElementById('btn-clear-aux-preview'),
      auxBanner: document.getElementById('aux-preview-banner'),

      // Anatomy controls
      chkUpper: document.getElementById('chk-upper'),
      chkLower: document.getElementById('chk-lower'),
      chkGingiva: document.getElementById('chk-gingiva'),
      rngGingivaOpacity: document.getElementById('rng-gingiva-opacity'),
      valGingivaOpacity: document.getElementById('val-gingiva-opacity'),
      chkRoots: document.getElementById('chk-roots'),
      chkWisdom: document.getElementById('chk-wisdom'),
      chkBrackets: document.getElementById('chk-brackets'),
      chkWires: document.getElementById('chk-wires'),
      chkVectors: document.getElementById('chk-vectors'),
      chkGrid: document.getElementById('chk-grid'),
      rngJawOpen: document.getElementById('rng-jaw-open'),
      valJawOpen: document.getElementById('val-jaw-open'),
      rngArchSep: document.getElementById('rng-arch-sep'),
      valArchSep: document.getElementById('val-arch-sep'),
      rngFaceOpacity: document.getElementById('rng-face-opacity'),
      valFaceOpacity: document.getElementById('val-face-opacity'),
      slotGroup: document.getElementById('seg-slot'),
      placementGroup: document.getElementById('seg-placement'),
      lipsGroup: document.getElementById('seg-lips'),
      labelsGroup: document.getElementById('seg-labels'),
      themeGroup: document.getElementById('seg-theme'),

      // Timeline HUD
      timelineDock: document.getElementById('timeline-dock'),
      baselinePill: document.getElementById('baseline-pill'),
      baselineTitle: document.getElementById('baseline-title'),
      baselineSub: document.getElementById('baseline-sub'),
      btnPlay: document.getElementById('btn-play'),
      btnPrevStage: document.getElementById('btn-prev-stage'),
      btnNextStage: document.getElementById('btn-next-stage'),
      btnSpeed: document.getElementById('btn-speed'),
      scrubber: document.getElementById('timeline-scrubber'),
      stageChips: document.getElementById('stage-chips'),
      stageName: document.getElementById('stage-name'),
      stageTimeframe: document.getElementById('stage-timeframe'),
      stageDesc: document.getElementById('stage-desc'),
      stageMechanics: document.getElementById('stage-mechanics'),

      // Tooth inspector
      toothCard: document.getElementById('tooth-inspector'),
      toothName: document.getElementById('tooth-name'),
      toothIds: document.getElementById('tooth-ids'),
      toothMeta: document.getElementById('tooth-meta'),
      toothPose: document.getElementById('tooth-pose'),
      btnCloseTooth: document.getElementById('btn-close-tooth')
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
      this.onSelectScenario(e.target.value);
    });
  }

  _populateCameraBar() {
    this.el.cameraBar.innerHTML = '';
    for (const [id, preset] of Object.entries(CAMERA_PRESETS)) {
      const btn = document.createElement('button');
      btn.className = 'cam-btn';
      btn.dataset.preset = id;
      btn.textContent = preset.label;
      btn.addEventListener('click', () => {
        this.scene.setCameraPreset(id);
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

      const preview = AUXILIARY_PREVIEW_PRESETS[item.type];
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

  toggleAuxiliaryPreview(typeKey) {
    if (this.activePreviewKey === typeKey) {
      this.clearAuxiliaryPreview(true);
      return;
    }

    const preset = AUXILIARY_PREVIEW_PRESETS[typeKey];
    if (!preset) return;

    this.activePreviewKey = typeKey;
    if (preset.gingivaOpacity !== undefined) {
      if (this.savedGingivaOpacity === null) {
        this.savedGingivaOpacity = this.model.state.gingivaOpacity;
      }
      this.model.setDisplayOptions({ gingivaOpacity: preset.gingivaOpacity });
      this.el.rngGingivaOpacity.value = Math.round(preset.gingivaOpacity * 100);
      this.el.valGingivaOpacity.textContent = `${Math.round(preset.gingivaOpacity * 100)}%`;
    } else if (this.savedGingivaOpacity !== null) {
      this.model.setDisplayOptions({ gingivaOpacity: this.savedGingivaOpacity });
      this.el.rngGingivaOpacity.value = Math.round(this.savedGingivaOpacity * 100);
      this.el.valGingivaOpacity.textContent = `${Math.round(this.savedGingivaOpacity * 100)}%`;
      this.savedGingivaOpacity = null;
    }

    this.model.setAuxiliaries(preset.auxiliaries);
    this.model.updateAll();

    if (preset.camera) {
      this.scene.setCameraPreset(preset.camera);
    }

    this.el.auxBanner.classList.remove('hidden');
    this.el.auxBanner.querySelector('span').textContent = `Previewing: ${preset.label}`;
    this._syncAuxPreviewButtons();
  }

  clearAuxiliaryPreview(restoreScenario = true) {
    if (!this.activePreviewKey) return;
    this.activePreviewKey = null;

    if (this.savedGingivaOpacity !== null) {
      this.model.setDisplayOptions({ gingivaOpacity: this.savedGingivaOpacity });
      this.el.rngGingivaOpacity.value = Math.round(this.savedGingivaOpacity * 100);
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
      const active = btn.dataset.aux === this.activePreviewKey;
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
        const tab = btn.dataset.tab;
        this.el.tabControls.classList.toggle('hidden', tab !== 'controls');
        this.el.tabAux.classList.toggle('hidden', tab !== 'auxiliaries');
      });
    });

    // Checkboxes
    this.el.chkUpper.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showUpper: e.target.checked })
    );
    this.el.chkLower.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showLower: e.target.checked })
    );
    this.el.chkGingiva.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showGingiva: e.target.checked })
    );
    this.el.chkRoots.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showRoots: e.target.checked })
    );
    this.el.chkWisdom.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showWisdom: e.target.checked })
    );
    this.el.chkBrackets.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showBrackets: e.target.checked })
    );
    this.el.chkWires.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showWires: e.target.checked })
    );
    this.el.chkVectors.addEventListener('change', (e) =>
      this.model.setDisplayOptions({ showForceVectors: e.target.checked })
    );
    this.el.chkGrid.addEventListener('change', (e) =>
      this.scene.setOcclusalGrid(e.target.checked)
    );

    // Sliders
    this.el.rngGingivaOpacity.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      this.el.valGingivaOpacity.textContent = `${val}%`;
      this.model.setDisplayOptions({ gingivaOpacity: val / 100 });
    });

    this.el.rngJawOpen.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      this.el.valJawOpen.textContent = `${val}°`;
      this.model.setJawOpening(val);
      this.model.updateAll();
    });

    this.el.rngArchSep.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      this.el.valArchSep.textContent = `${val} mm`;
      this.model.setArchSeparation(val);
      this.model.updateAll();
    });

    this.el.rngFaceOpacity.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      this.el.valFaceOpacity.textContent = `${val}%`;
      this.model.setDisplayOptions({ faceOpacity: val / 100 });
    });

    // Segmented button groups
    this._bindSegmented(this.el.slotGroup, (val) => {
      this.model.setBracketConfig({ slotSize: val });
    });
    this._bindSegmented(this.el.placementGroup, (val) => {
      this.model.setBracketConfig({ placement: val });
    });
    this._bindSegmented(this.el.lipsGroup, (val) => {
      this.model.setDisplayOptions({ lipsMode: val });
    });
    this._bindSegmented(this.el.labelsGroup, (val) => {
      this.scene.setLabelMode(val);
    });
    this._bindSegmented(this.el.themeGroup, (val) => {
      this.scene.setTheme(val);
      if (val === 'xray') {
        this.el.rngGingivaOpacity.value = 28;
        this.el.valGingivaOpacity.textContent = '28%';
        this.model.setDisplayOptions({ gingivaOpacity: 0.28, lipsMode: 'hidden' });
        this._setSegmentedActive(this.el.lipsGroup, 'hidden');
      } else if (this.model.state.gingivaOpacity < 0.35) {
        this.el.rngGingivaOpacity.value = 100;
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
      this.engine.seekNormalized(Number(e.target.value) / 1000);
    });

    this.el.btnCloseTooth.addEventListener('click', () => {
      this.model.selectTooth(null);
      this.showToothInspector(null);
    });
  }

  _bindSegmented(container, onChange) {
    container.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        onChange(btn.dataset.val);
      });
    });
  }

  _setSegmentedActive(container, val) {
    container.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.val === val);
    });
  }

  setSelectedScenarioId(id) {
    this.el.scenarioSelect.value = id;
  }

  /**
   * Synchronize sidebar checkboxes, sliders, segmented controls, and camera bar
   * with the current DentalModel & SceneManager state (e.g. after URL param boot or occlusal view switch).
   */
  syncFromState(activeCameraPreset = null) {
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
    this.el.rngGingivaOpacity.value = pct;
    this.el.valGingivaOpacity.textContent = `${pct}%`;

    this.el.rngJawOpen.value = st.jawOpeningDeg;
    this.el.valJawOpen.textContent = `${st.jawOpeningDeg}°`;

    this.el.rngArchSep.value = st.archSeparation;
    this.el.valArchSep.textContent = `${st.archSeparation} mm`;

    const facePct = Math.round(st.faceOpacity * 100);
    this.el.rngFaceOpacity.value = facePct;
    this.el.valFaceOpacity.textContent = `${facePct}%`;

    this._setSegmentedActive(this.el.slotGroup, st.bracketSlotSize);
    this._setSegmentedActive(this.el.placementGroup, typeof st.bracketPlacement === 'string' ? st.bracketPlacement : 'mid');
    this._setSegmentedActive(this.el.lipsGroup, st.lipsMode);

    if (activeCameraPreset) {
      this.el.cameraBar.querySelectorAll('.cam-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.preset === activeCameraPreset);
      });
    }
  }

  /**
   * Called by ScenarioEngine whenever timeline progress or active stage updates.
   */
  updateTimeline(status) {
    // Update wire gauge pill in top bar
    const uWire = this.model.wires.upper?.spec;
    const lWire = this.model.wires.lower?.spec;
    const fmtWire = (w) =>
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
    this.el.scrubber.value = Math.round(status.progress * 1000);

    // Rebuild stage chips if scenario changed
    if (this.el.stageChips.dataset.scenarioId !== status.scenario.meta.id) {
      this.el.stageChips.dataset.scenarioId = status.scenario.meta.id;
      this.el.stageChips.innerHTML = '';
      for (const st of status.stages) {
        const chip = document.createElement('button');
        chip.className = 'stage-chip';
        chip.dataset.idx = st.index;
        chip.textContent = `${st.index + 1}. ${st.name}`;
        chip.addEventListener('click', () => {
          this.engine.seekStage(st.index, 0);
          if (st.cameraHint) this.scene.setCameraPreset(st.cameraHint);
        });
        this.el.stageChips.appendChild(chip);
      }
    }

    this.el.stageChips.querySelectorAll('.stage-chip').forEach((chip) => {
      chip.classList.toggle('active', Number(chip.dataset.idx) === status.stageIndex);
    });

    if (status.stage) {
      this.el.stageName.textContent = status.stage.name;
      this.el.stageTimeframe.textContent = status.stage.timeframe || `Stage ${status.stageIndex + 1}`;
      this.el.stageDesc.textContent = status.stage.description || '';
      this.el.stageMechanics.textContent = status.stage.mechanicsNote || '';
      this.el.stageMechanics.classList.toggle('hidden', !status.stage.mechanicsNote);
    }
  }

  showToothInspector(entry) {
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
