/// <reference types="vite/client" />

/** Debug/automation handle exposed by `main.ts` for headless verification. */
interface Window {
  __ORTHO_SIM__?: {
    dentalModel: import('./ortho/core/dentalModel.ts').DentalModel;
    scenarioEngine: import('./ortho/core/scenarioEngine.ts').ScenarioEngine;
    sceneManager: import('./ortho/viewer/sceneManager.ts').SceneManager;
    uiController: import('./ortho/viewer/uiController.ts').UIController;
    scenarios: import('./ortho/core/scenarioTypes.ts').Scenario[];
    selectScenarioById: (id: string) => void;
  };
}
