/**
 * Three.js Clinical Studio Scene Manager.
 *
 * Configures:
 *  - High-DPI ACES-Filmic tone-mapped WebGLRenderer + soft shadows
 *  - RoomEnvironment PMREM reflections (crisp chrome/enamel speculars!)
 *  - 3-point clinical dental lighting + lighting theme switcher
 *  - Smooth OrbitControls + 8 animated orthodontic camera presets
 *  - Occlusal plane reference grid & raycast tooth click inspection
 *  - Screen-projected crisp HTML tooth label overlay (FDI / Universal / Off)
 */

import * as THREE from 'three';
import type { CameraPresetId, LightingThemeId } from '../core/scenarioTypes.ts';
import type { DentalModel, ToothEntry } from '../core/dentalModel.ts';
import type { ScenarioEngine } from '../core/scenarioEngine.ts';

/** Hooks the app shell can subscribe to. */
/** In-flight camera transition between presets. */
interface CameraAnimation {
  elapsed: number;
  duration: number;
  fromPos: THREE.Vector3;
  toPos: THREE.Vector3;
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
}

/** Tooth-label numbering schemes surfaced in the sidebar. */
export type LabelMode = 'off' | 'fdi' | 'universal' | 'clinical';

export interface SceneManagerCallbacks {
  onToothSelect?: (entry: ToothEntry | null) => void;
  onCameraPresetChange?: (presetId: CameraPresetId) => void;
}

/** One named camera framing. */
export interface CameraPreset {
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  archVisibility?: { upper: boolean; lower: boolean };
}

export interface LightingTheme {
  label: string;
  bgClass: string;
  exposure: number;
  envIntensity: number;
  keyIntensity: number;
  fillIntensity: number;
  rimIntensity: number;
  sideFillIntensity: number;
  bounceIntensity: number;
}
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  frontal: {
    label: 'Frontal',
    position: [0, 3, 142],
    target: [0, 1, 2],
    archVisibility: { upper: true, lower: true }
  },
  fullFace: {
    label: 'Full Face',
    position: [0, 26, 360],
    target: [0, 22, 0],
    archVisibility: { upper: true, lower: true }
  },
  threeQuarterRight: {
    label: '3/4 Right',
    position: [-86, 12, 108],
    target: [0, 0, 0],
    archVisibility: { upper: true, lower: true }
  },
  threeQuarterLeft: {
    label: '3/4 Left',
    position: [86, 12, 108],
    target: [0, 0, 0],
    archVisibility: { upper: true, lower: true }
  },
  rightBuccal: {
    label: 'Right Buccal',
    position: [-126, 2, 2],
    target: [0, 0, 0],
    archVisibility: { upper: true, lower: true }
  },
  leftBuccal: {
    label: 'Left Buccal',
    position: [126, 2, 2],
    target: [0, 0, 0],
    archVisibility: { upper: true, lower: true }
  },
  upperOcclusal: {
    label: 'Upper Occlusal',
    position: [0, -124, 14],
    target: [0, 6, 0],
    archVisibility: { upper: true, lower: false }
  },
  lowerOcclusal: {
    label: 'Lower Occlusal',
    position: [0, 124, 14],
    target: [0, -6, 0],
    archVisibility: { upper: false, lower: true }
  },
  overjet: {
    label: 'Overjet / Profile',
    position: [-68, 4, 58],
    target: [0, 0, 16],
    archVisibility: { upper: true, lower: true }
  }
};

/** Preset ids in camera-bar order, used for keyboard cycling (C / Shift+C). */
export const CAMERA_PRESET_ORDER = Object.keys(CAMERA_PRESETS) as CameraPresetId[];

export const LIGHTING_THEMES: Record<LightingThemeId, LightingTheme> = {
  studio: {
    label: 'Clinical Studio',
    bgClass: 'theme-studio',
    exposure: 0.93,
    envIntensity: 0.82,
    keyIntensity: 1.62,
    fillIntensity: 0.62,
    rimIntensity: 0.98,
    sideFillIntensity: 0.42,
    bounceIntensity: 0.72
  },
  light: {
    label: 'Dental Light',
    bgClass: 'theme-light',
    exposure: 0.90,
    envIntensity: 0.90,
    keyIntensity: 1.82,
    fillIntensity: 0.80,
    rimIntensity: 0.82,
    sideFillIntensity: 0.48,
    bounceIntensity: 0.78
  },
  xray: {
    label: 'Root X-Ray',
    bgClass: 'theme-xray',
    exposure: 0.96,
    envIntensity: 0.68,
    keyIntensity: 1.44,
    fillIntensity: 0.52,
    rimIntensity: 1.48,
    sideFillIntensity: 0.36,
    bounceIntensity: 0.62
  }
};

export class SceneManager {
  dentalModel: DentalModel;
  scenarioEngine: ScenarioEngine;
  callbacks: SceneManagerCallbacks;
  container: HTMLElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  envRenderTarget: THREE.WebGLRenderTarget;
  occlusalGrid: THREE.Group;
  controls: OrbitControls;
  camAnim: CameraAnimation | null;
  labelMode: string;
  labelOverlay: HTMLDivElement;
  labelEls: Map<string, HTMLElement>;
  raycaster: THREE.Raycaster;
  pointerDownPos: THREE.Vector2;
  clock: THREE.Clock;
  _rafId: number | null;
  hemiLight!: THREE.HemisphereLight;
  keyLight!: THREE.DirectionalLight;
  sideFillLight!: THREE.DirectionalLight;
  rimLight!: THREE.DirectionalLight;
  bounceLight!: THREE.DirectionalLight;
  _onResize!: () => void;
  currentTheme!: LightingThemeId;
  constructor(
    canvasContainer: HTMLElement,
    dentalModel: DentalModel,
    scenarioEngine: ScenarioEngine,
    callbacks: SceneManagerCallbacks = {}
  ) {
    this.container = canvasContainer;
    this.dentalModel = dentalModel;
    this.scenarioEngine = scenarioEngine;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();

    const w = canvasContainer.clientWidth || window.innerWidth;
    const h = canvasContainer.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.5, 600);
    this.camera.position.set(0, 4, 108);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Custom clinical macro-photography softbox PMREM studio environment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const studioScene = this._buildClinicalStudioEnv();
    this.envRenderTarget = pmrem.fromScene(studioScene, 0.035);
    this.scene.environment = this.envRenderTarget.texture;
    this.scene.environmentIntensity = 0.88;
    studioScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    pmrem.dispose();

    // Lighting rig
    this._setupLights();

    // Occlusal reference plane grid (toggleable, off by default)
    this.occlusalGrid = this._buildOcclusalGrid();
    this.occlusalGrid.visible = false;
    this.scene.add(this.occlusalGrid);

    // Add dental arch model
    this.scene.add(this.dentalModel.root);

    // Smooth OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
    this.controls.minDistance = 32;
    this.controls.maxDistance = 460;
    this.controls.target.set(0, 0, 4);
    this.controls.update();

    // Camera transition animation state
    this.camAnim = null;

    // Label overlay container
    this.labelMode = 'off'; // 'off' | 'fdi' | 'universal' | 'clinical'
    this.labelOverlay = document.createElement('div');
    this.labelOverlay.className = 'tooth-labels-layer';
    this.container.appendChild(this.labelOverlay);
    this.labelEls = new Map();
    this._initLabelElements();

    // Raycaster for tooth click inspection
    this.raycaster = new THREE.Raycaster();
    this.pointerDownPos = new THREE.Vector2();
    this._bindEvents();

    // Default theme & gentle initial 3/4 view or frontal view
    this.setTheme('studio');

    this.clock = new THREE.Clock();
    this._rafId = null;
    this._animate = this._animate.bind(this);
    this._rafId = requestAnimationFrame(this._animate);
  }

  /**
   * Build a dedicated clinical dental macro-photography softbox environment for PMREM baking:
   *  - Dark neutral negative-fill cavity so enamel & chrome have crisp specular micro-contrast
   *  - Overhead warm-daylight softbox key panel (5400K)
   *  - Dual lateral vertical diffuser strips catching mesiofacial & distofacial line angles
   *  - Cool rear rim strip + gentle warm inferior bounce panel
   */
  _buildClinicalStudioEnv(): THREE.Scene {
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x525d6e);

    const addSoftbox = (
      w: number,
      h: number,
      pos: [number, number, number],
      colorHex: number,
      intensity: number
    ) => {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(colorHex).multiplyScalar(intensity),
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
    };

    // Bright neutral clinical studio cyclorama dome (gives surgical stainless steel gleaming silver luster
    // while preserving controlled mid-tone contrast on wet enamel & gingiva)
    const domeGeom = new THREE.SphereGeometry(60, 24, 16);
    const dPos = domeGeom.attributes.position;
    const dCols: number[] = [];
    const colTop = new THREE.Color(0x9aa6b8);
    const colMid = new THREE.Color(0x6d798c);
    const colBot = new THREE.Color(0x4a5363);
    const cTmp = new THREE.Color();
    for (let i = 0; i < dPos.count; i++) {
      const ny = dPos.getY(i) / 60;
      if (ny >= 0) {
        cTmp.lerpColors(colMid, colTop, ny);
      } else {
        cTmp.lerpColors(colMid, colBot, -ny);
      }
      dCols.push(cTmp.r, cTmp.g, cTmp.b);
    }
    domeGeom.setAttribute('color', new THREE.Float32BufferAttribute(dCols, 3));
    const dome = new THREE.Mesh(
      domeGeom,
      new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })
    );
    envScene.add(dome);

    // 1) Main overhead clinical softbox (crisp smooth window highlight across labial enamel & steel)
    addSoftbox(34, 20, [6, 30, 22], 0xfffaf2, 2.8);

    // 2) Dual twin-flash lateral vertical diffuser strips (classic intraoral macro photography rig!)
    addSoftbox(15, 28, [32, 6, 22], 0xfff9f0, 2.3);
    addSoftbox(15, 28, [-32, 7, 22], 0xeef5ff, 1.9);

    // 3) Broad frontal studio diffuser card (ensures gleaming bright 316L brackets & natural enamel luster)
    addSoftbox(32, 18, [0, 3, 38], 0xf8faff, 1.35);

    // 4) Cool rear-upper rim light strip separating posterior silhouettes & incisal translucency
    addSoftbox(36, 16, [-10, 20, -34], 0xd6e8ff, 2.0);

    // 5) Warm inferior dental bounce panel (illuminates upper occlusal tables, palatal rugae & lower brackets!)
    addSoftbox(38, 28, [0, -28, 14], 0xfff4ec, 1.85);

    return envScene;
  }

  _setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0x625a68, 0.62);
    this.scene.add(this.hemiLight);

    // Key clinical studio light positioned at 3/4 overhead angle for sculptural micro-contrast
    this.keyLight = new THREE.DirectionalLight(0xfffaf2, 1.62);
    this.keyLight.position.set(44, 60, 78);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 20;
    this.keyLight.shadow.camera.far = 220;
    const d = 52;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.00025;
    this.keyLight.shadow.normalBias = 0.04;
    this.scene.add(this.keyLight);

    // Cool balanced contralateral fill light revealing labial line angles & buccal corridor depth
    this.sideFillLight = new THREE.DirectionalLight(0xe2efff, 0.42);
    this.sideFillLight.position.set(-54, 22, 52);
    this.scene.add(this.sideFillLight);

    // Crisp cool-toned rear rim light accentuating translucent incisal edges & silhouettes
    this.rimLight = new THREE.DirectionalLight(0xc2dcff, 0.98);
    this.rimLight.position.set(-58, 30, -66);
    this.scene.add(this.rimLight);

    // Warm inferior bounce light illuminating upper occlusal anatomy, palatal vault & lower brackets
    this.bounceLight = new THREE.DirectionalLight(0xfff1ea, 0.72);
    this.bounceLight.position.set(0, -62, 34);
    this.scene.add(this.bounceLight);
  }

  _buildOcclusalGrid() {
    const group = new THREE.Group();
    const grid = new THREE.GridHelper(90, 18, 0x38bdf8, 0x475569);
    grid.material.transparent = true;
    grid.material.opacity = 0.28;
    group.add(grid);

    // Midline sagittal axis marker
    const midGeom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.05, -45),
      new THREE.Vector3(0, 0.05, 45)
    ]);
    const midLine = new THREE.Line(
      midGeom,
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
    );
    group.add(midLine);
    return group;
  }

  _initLabelElements() {
    for (const [fdi] of this.dentalModel.teeth.entries()) {
      const el = document.createElement('div');
      el.className = 'tooth-label-pill';
      el.style.display = 'none';
      this.labelOverlay.appendChild(el);
      this.labelEls.set(fdi, el);
    }
  }

  _bindEvents() {
    this._onResize = () => {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this._onResize);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos.set(e.clientX, e.clientY);
      this.camAnim = null; // user takes over camera immediately
    });

    dom.addEventListener('pointerup', (e) => {
      const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (moved > 5) return; // drag orbit, not click

      const rect = dom.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);

      const meshes: THREE.Mesh[] = [];
      for (const entry of this.dentalModel.teeth.values()) {
        if (entry.group.visible) {
          meshes.push(entry.crownMesh);
        }
      }
      const hits = this.raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const fdi = hits[0].object.userData.toothFdi;
        const selected = this.dentalModel.selectTooth(fdi);
        if (this.callbacks.onToothSelect) this.callbacks.onToothSelect(selected);
      } else {
        this.dentalModel.selectTooth(null);
        if (this.callbacks.onToothSelect) this.callbacks.onToothSelect(null);
      }
    });
  }

  setCameraPreset(presetId: CameraPresetId, instant = false) {
    const preset = (CAMERA_PRESETS as Record<string, CameraPreset>)[presetId];
    if (!preset) return;

    // Picking a fixed framing ends any running turntable orbit
    this.setAutoRotate(false);

    // Automatically isolate the target arch on Upper/Lower Occlusal clinical views (like iTero/ClinCheck!)
    if (preset.archVisibility) {
      this.dentalModel.setDisplayOptions({
        showUpper: preset.archVisibility.upper,
        showLower: preset.archVisibility.lower
      });
      if (this.callbacks.onCameraPresetChange) {
        this.callbacks.onCameraPresetChange(presetId);
      }
    }

    const toPos = new THREE.Vector3(...preset.position);
    const toTarget = new THREE.Vector3(...preset.target);

    if (instant) {
      this.camera.position.copy(toPos);
      this.controls.target.copy(toTarget);
      this.controls.update();
      this.camAnim = null;
      return;
    }

    this.camAnim = {
      fromPos: this.camera.position.clone(),
      toPos,
      fromTarget: this.controls.target.clone(),
      toTarget,
      elapsed: 0,
      duration: 0.65
    };
  }

  setTheme(themeId: LightingThemeId) {
    const theme = (LIGHTING_THEMES as Record<string, LightingTheme>)[themeId] || LIGHTING_THEMES.studio;
    this.currentTheme = themeId;
    document.body.classList.remove('theme-studio', 'theme-light', 'theme-xray');
    document.body.classList.add(theme.bgClass);

    this.renderer.toneMappingExposure = theme.exposure;
    this.scene.environmentIntensity = theme.envIntensity;
    this.keyLight.intensity = theme.keyIntensity;
    this.hemiLight.intensity = theme.fillIntensity;
    this.rimLight.intensity = theme.rimIntensity;
    this.sideFillLight.intensity = theme.sideFillIntensity;
    this.bounceLight.intensity = theme.bounceIntensity;
  }

  setLabelMode(mode: LabelMode) {
    this.labelMode = mode;
    if (mode === 'off') {
      for (const el of this.labelEls.values()) el.style.display = 'none';
    }
  }

  /** Slow cinematic turntable orbit around the current controls target. */
  setAutoRotate(enabled: boolean) {
    this.controls.autoRotate = Boolean(enabled);
    this.controls.autoRotateSpeed = 0.55;
  }

  get autoRotate() {
    return this.controls.autoRotate;
  }

  setOcclusalGrid(visible: boolean) {
    this.occlusalGrid.visible = Boolean(visible);
  }

  _updateLabels() {
    if (this.labelMode === 'off') return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const proj = new THREE.Vector3();

    for (const [fdi, entry] of this.dentalModel.teeth.entries()) {
      const el = this.labelEls.get(fdi);
      if (!el) continue;
      const archVisible =
        entry.spec.arch === 'upper'
          ? this.dentalModel.state.showUpper
          : this.dentalModel.state.showLower;

      if (!entry.group.visible || !archVisible) {
        el.style.display = 'none';
        continue;
      }

      const pt = entry.getWorldPoint(new THREE.Vector3(0, entry.spec.crownHeight * 0.55, entry.spec.labiolingual * 0.52));
      proj.copy(pt).project(this.camera);

      if (proj.z > 1 || proj.z < -1) {
        el.style.display = 'none';
        continue;
      }

      const sx = (proj.x * 0.5 + 0.5) * w;
      const sy = (-proj.y * 0.5 + 0.5) * h;

      if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) {
        el.style.display = 'none';
        continue;
      }

      const text =
        this.labelMode === 'universal'
          ? `#${entry.spec.universal}`
          : this.labelMode === 'clinical'
            ? entry.spec.clinical
            : entry.spec.fdi;

      if (el.textContent !== text) el.textContent = text;
      el.style.display = 'block';
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  }

  _animate() {
    this._rafId = requestAnimationFrame(this._animate);
    const dt = Math.min(0.05, this.clock.getDelta());

    // Advance scenario playback
    if (this.scenarioEngine) {
      this.scenarioEngine.tick(dt);
    }

    // Smooth camera preset flight
    if (this.camAnim) {
      this.camAnim.elapsed += dt;
      const t = Math.min(1, this.camAnim.elapsed / this.camAnim.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      this.camera.position.lerpVectors(this.camAnim.fromPos, this.camAnim.toPos, ease);
      this.controls.target.lerpVectors(this.camAnim.fromTarget, this.camAnim.toTarget, ease);
      if (t >= 1) this.camAnim = null;
    }

    this.controls.update();
    this._updateLabels();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this._rafId !== null) cancelAnimationFrame(this._rafId);
    window.removeEventListener('resize', this._onResize);
    this.controls.dispose();
    this.renderer.dispose();
    this.envRenderTarget.dispose();
  }
}
