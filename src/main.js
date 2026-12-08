/**
 * OrthoSim 3D — Application Entrypoint.
 *
 * Automatically discovers every scenario module in `src/scenarios/*.js` via Vite's
 * `import.meta.glob`, so AI models authoring new simulations simply drop a single
 * file into `src/scenarios/` with zero registry boilerplate!
 *
 * URL Deep-Linking Parameters:
 *   ?scenario=<scenario-id>
 *   &stage=<0-based-index>
 *   &view=<frontal|threeQuarterRight|threeQuarterLeft|rightBuccal|leftBuccal|upperOcclusal|lowerOcclusal|overjet>
 *   &lips=<retracted|natural|hidden>
 *   &gingiva=<0..100>
 *   &autoplay=<1|true>
 */

import { DentalModel } from './ortho/core/dentalModel.js';
import { ScenarioEngine } from './ortho/core/scenarioEngine.js';
import { SceneManager } from './ortho/viewer/sceneManager.js';
import { UIController } from './ortho/viewer/uiController.js';

// Auto-discover all scenario files in src/scenarios/*.js
const scenarioModules = import.meta.glob('./scenarios/*.js', { eager: true });

const scenarios = Object.values(scenarioModules)
  .map((mod) => mod.default || mod.scenario)
  .filter((sc) => sc && sc.meta && sc.meta.id)
  .sort((a, b) => {
    // Always keep default Angle Class I baseline first
    if (a.meta.id === 'class-i-baseline') return -1;
    if (b.meta.id === 'class-i-baseline') return 1;
    return (a.meta.title || '').localeCompare(b.meta.title || '');
  });

const viewport = document.getElementById('viewport');

const dentalModel = new DentalModel();
let uiController = null;

const scenarioEngine = new ScenarioEngine(dentalModel, (status) => {
  if (uiController) uiController.updateTimeline(status);
});

const sceneManager = new SceneManager(viewport, dentalModel, scenarioEngine, {
  onToothSelect: (entry) => {
    if (uiController) uiController.showToothInspector(entry);
  },
  onCameraPresetChange: (presetId) => {
    if (uiController) uiController.syncFromState(presetId);
  }
});

function selectScenarioById(id) {
  const sc = scenarios.find((s) => s.meta.id === id) || scenarios[0];
  if (!sc) return;
  scenarioEngine.loadScenario(sc);
  if (uiController) uiController.setSelectedScenarioId(sc.meta.id);
  if (sc.meta.defaultCamera) {
    sceneManager.setCameraPreset(sc.meta.defaultCamera);
  }
}

uiController = new UIController({
  dentalModel,
  scenarioEngine,
  sceneManager,
  scenarios,
  onSelectScenario: selectScenarioById
});

// Parse optional URL parameters for direct inspection & automated verification
const params = new URLSearchParams(window.location.search);
const initialScenarioId = params.get('scenario') || 'class-i-baseline';
selectScenarioById(initialScenarioId);

const viewParam = params.get('view') || 'frontal';
sceneManager.setCameraPreset(viewParam, true);

const lipsParam = params.get('lips');
if (lipsParam && ['retracted', 'natural', 'hidden'].includes(lipsParam)) {
  dentalModel.setDisplayOptions({ lipsMode: lipsParam });
}

const gingivaParam = params.get('gingiva');
if (gingivaParam !== null) {
  const op = Math.max(0, Math.min(100, Number(gingivaParam))) / 100;
  dentalModel.setDisplayOptions({ gingivaOpacity: op });
}

const faceParam = params.get('face');
if (faceParam !== null) {
  const op = Math.max(0, Math.min(100, Number(faceParam))) / 100;
  dentalModel.setDisplayOptions({ faceOpacity: op });
}

const slotParam = params.get('slot');
const placementParam = params.get('placement');
if (slotParam || placementParam) {
  dentalModel.setBracketConfig({
    ...(slotParam ? { slotSize: slotParam } : {}),
    ...(placementParam ? { placement: placementParam } : {})
  });
}

// Optional preview of any reusable auxiliary via ?preview=<auxType> (strictly off by default)
const previewParam = params.get('preview');
if (previewParam && uiController) {
  uiController.toggleAuxiliaryPreview(previewParam);
}

uiController.syncFromState(viewParam);

const stageParam = params.get('stage');
if (stageParam !== null && scenarioEngine.hasTimeline()) {
  scenarioEngine.seekStage(Number(stageParam), 0);
}

if (params.get('autoplay') === '1' || params.get('autoplay') === 'true') {
  scenarioEngine.play();
}

// Expose clean debug & automation handle on window for headless screenshot / verification tooling
window.__ORTHO_SIM__ = {
  dentalModel,
  scenarioEngine,
  sceneManager,
  uiController,
  scenarios,
  selectScenarioById
};
