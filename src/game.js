// Realm Tournament — core engine: renderer, worlds, state, input, scenes, saves.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { AudioEngine } from './audio.js';
import { UI } from './ui.js';
import * as C from './content.js';
import { DEFAULT_KEYS, KEY_ACTIONS, keyActionLabel, keyLabel, matchesBinding } from './controls.js';
import {
  P, paint, basic, M, G, GEO, buildEnvironment, makeSky, makeClouds, updateClouds, updateSky, createIsland,
  createStarPickup, createHatPickup, createDrawingPickup, createQuestPickup, createOrbitStars, updateOrbitStars,
  createMoonRune, createReturnGate, glowSprite, starSprite, cloudSprite, exclaimSprite
} from './art.js';
import { createPip, applyHatToPip, createWrenShadow, createMoon } from './models.js';
import { createHouse, createStall, createLantern, createMoonflower, createTree, createRock, createPool, createBrambleKnot, createBrambleLadder, createCrate } from './props.js';
import { SCENE_BUILDERS, SCENE_OBJECTIVES } from './scenes.js';
import { combatMethods } from './combat.js';
import { moveMethods } from './moves.js';

// Luminous storybook display: full-resolution rendering with soft bloom, warm lights and a gentle film grade.
const FALLBACK_HEIGHT = 1080;
// Graphics tiers. Auto starts at a tier that fits the hardware, then steps down if frame rate stays low.
const GRAPHICS = {
  high:     { key: 'high',     name: 'High',     height: 1080, bloom: true,  bloomStrength: 0.19, shadows: 2048, sceneLights: 6, rims: true,  env: true,  bigStars: 10, cloudsHigh: 16, cloudsFog: 12, motes: 28, sparkles: 10 },
  balanced: { key: 'balanced', name: 'Balanced', height: 540,  bloom: true,  bloomStrength: 0.17, shadows: 0,    sceneLights: 1, rims: true,  env: true,  bigStars: 7,  cloudsHigh: 10, cloudsFog: 7,  motes: 16, sparkles: 7 },
  low:      { key: 'low',      name: 'Fast',     height: 540,  bloom: false, bloomStrength: 0,    shadows: 0,    sceneLights: 0, rims: false, env: false, bigStars: 3,  cloudsHigh: 5,  cloudsFog: 3,  motes: 6,  sparkles: 4 }
};
const GRAPHICS_ORDER = ['auto', 'high', 'balanced', 'low'];
const RetroShader = {
  name: 'StorybookGradeShader',
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1920, 1080) },
    uTime: { value: 0 }
  },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uTime;
    varying vec2 vUv;

    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

    void main() {
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      // Almost flat lens, with only a hint of warm fringe in the corners.
      vec2 fringe = c * r2 * 0.0022;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + fringe).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - fringe).b;

      // Storybook grade: richer colour, lifted mid-tones, ivory light and indigo shadows.
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(lum), col, 1.10);
      col = pow(max(col, 0.0), vec3(0.94));
      col += vec3(0.020, 0.010, 0.040) * (1.0 - smoothstep(0.0, 0.5, lum));
      col *= mix(vec3(1.0), vec3(1.045, 1.005, 0.935), smoothstep(0.45, 1.0, lum));
      // Soft shoulder so bright light rolls off instead of clipping.
      vec3 over = max(col - 0.82, 0.0);
      col = min(col, 0.82) + over / (1.0 + over * 3.2);

      // Tender vignette.
      float vig = 1.0 - smoothstep(0.40, 0.95, length(c * vec2(1.02, 1.18))) * 0.30;
      col *= vig;

      // Fine animated film grain.
      float grain = (hash(vUv * uResolution + floor(uTime * 24.0) * 7.13) - 0.5) * 0.018;
      col += grain;
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `
};

const SAVE_KEY = 'realm-tournament-save-v1';
const SAVE_VERSION = 2;
const SETTINGS_KEY = 'realm-tournament-settings-v1';
const SLOT_PREFIX = 'realm-tournament-slot-';
const wait = (ms) => new Promise(r => setTimeout(r, ms));

const PAL_TITLE = {
  sky1: '#080627', sky2: '#231163', sky3: '#5e2dbd', sky4: '#ff7ec8', seed: 2, fog: '#191050', fogDensity: 0.0062,
  rock: '#2a2360', rock2: '#3d2f7c', crystal: '#b8ff38', hemiSky: '#b7b0ff', hemiGround: '#2c1a55', hemiI: 1.6, sun: '#fff0d2', sunI: 3.0, rimA: '#ff6cb8', rimB: '#54e2d0', rimAI: 32, rimBI: 26
};

export function defaultState() {
  return {
    version: SAVE_VERSION, savedAt: 0,
    checkpoint: { scene: 'interior', x: 1.6, z: 0.2, ry: 0 },
    difficulty: 'adventure',
    settings: { music: 0.7, sfx: 0.85, graphics: 'auto', screenShake: true, reduceFlash: false, hitPause: true, touch: 'auto', muted: false, keys: Object.assign({}, DEFAULT_KEYS) },
    slots: [null, null], activeSlot: 0, spells: [], lastSpell: null,
    stars: 0, tokens: 0,
    upgrades: { health: 0, magic: 0, spell: 0 },
    bonusHealth: 0, bonusMagic: 0,
    hats: [], equippedHat: null, drawings: [],
    potions: { red: 1, blue: 0, green: 0 },
    boons: { red: 0, blue: 0, green: 0 },
    curse: 0, cleanseCount: 0, drinks: 0,
    talks: {}, metChars: ['nib'], completedRealms: [],
    flags: {
      introSeen: false, noteRead: false, hubPrologueSeen: false, hubStageSeen: 0, prologueGardenDone: false,
      staffTaken: false, hearthLit: false, doorOpen: false, sawSmallBed: false,
      r1Seen: false, r1MirrorA: 0, r1MirrorB: 0, r1Mirrors: false, r1NibGift: false, r1FireflyCaught: false, r1FireflyReturned: false, r1SecretPath: false, r1BarrierOpen: false, r1done: false,
      r2Seen: false, r2IngPuff: false, r2IngSneeze: false, r2IngDew: false, r2Brewed: false, r2RecipeRead: false, r2JarOpened: false, r2BarrierOpen: false, r2done: false,
      r3Seen: false, r3SongDone: false, r3StealthDone: false, r3Drummer: false, r3Harpist: false, r3Singer: false, r3Band: false, r3done: false,
      r4Seen: false, r4BerryA: false, r4BerryB: false, r4BerryC: false, r4Berries: 0, r4BloomA: false, r4BloomB: false, r4BloomC: false, r4BloomsFed: false, r4Hollow: false, r4BarrierOpen: false, r4done: false,
      r5Seen: false, r5Button: false, r5Ribbon: false, r5Receipt: false, r5Key: false, r5BarterDone: false, r5VaultOpen: false, r5Receipts: false, r5VaelCured: false, r5BarrierOpen: false, r5done: false,
      finaleSeen: false, finaleStairDone: false, finaleBedroomDone: false, finaleRestored0: false, finaleRestored1: false, finaleRestored2: false, finaleWallOpen: false, finaleDone: false, replayUnlocked: false,
      lights: {}, bought: {}, bedroomOpened: false, trialLights: 0
    },
    resolved: {}, collected: {},
    quests: {},
    lostLots: 0, lotsReturned: false,
    ending: null, seenEndings: [], timePlayed: 0, soothed: 0, defeated: 0
  };
}

export class Game {
  constructor() {
    this.canvas = document.getElementById('game');
    this.stage = document.getElementById('stage');
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.quality = null;
    this._autoTier = this.pickStartTier();
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(52, 0.5625, 0.1, 460);
    this.camera.position.set(0, 8, 16);
    this._envMap = buildEnvironment(this.renderer);
    this.scene.environment = this._envMap;
    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1920, 1080), 0.19, 0.5, 0.86);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.storyPass = new ShaderPass(RetroShader);
    this.retroPass = this.storyPass;
    this.composer.addPass(this.storyPass);

    this.audio = new AudioEngine();
    this.state = defaultState();
    this.ui = new UI(this);
    this.loadSettings();

    // lights rig
    this.hemi = new THREE.HemisphereLight('#a39bff', '#241448', 1.3);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight('#ffe9c8', 2.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 80;
    this.sun.shadow.camera.left = -19; this.sun.shadow.camera.right = 19; this.sun.shadow.camera.top = 19; this.sun.shadow.camera.bottom = -19;
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun); this.scene.add(this.sun.target);
    this.rimA = new THREE.PointLight('#ff5cae', 30, 30, 2); this.rimB = new THREE.PointLight('#3ad6c2', 26, 30, 2);
    this.scene.add(this.rimA, this.rimB);

    this.root = new THREE.Group(); this.scene.add(this.root);
    this.mode = 'boot';
    this.keys = new Set();
    this.moveVec = { x: 0, y: 1 };
    this.touchMove = { x: 0, y: 0 };
    this.padPrev = {};
    this.fireHeld = false; this.chargeT = 0; this.shotCd = 0;
    this.camYaw = Math.PI; this.camPitch = 0.84; this.camDist = 8.8; this.manualCamT = 0; this.shake = 0;
    this._shakeT = 0; this._camLead = { x: 0, z: 0 }; this._hitStopUntil = 0; this._hitStopScale = 1;
    this.lockTarget = null; this.currentInteract = null; this.cutsceneCam = null;
    this.t = 0; this.orbitT = 0; this.revealTimer = 0; this.actor = null; this.boss = null;
    this._entering = false; this._skipCut = false; this._hasSaveCache = null;
    this.clearWorld();
    this.bindInput();
    this.applySettings();
    this._tmpAim = new THREE.Vector3(); this._tmpLook = new THREE.Vector3(); this._tmpDesired = new THREE.Vector3(); this._tmpPos = new THREE.Vector3(); this._tmpPop = new THREE.Vector3();
    this._perf = { warmUntil: performance.now() + 1800, sum: 0, n: 0, lastHitch: 0 };
    this._autoDrops = [];
    window.addEventListener('resize', () => this.resize());
    // A lost graphics context should not end the dream. Ask the browser to restore it and note the event.
    this.canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this._contextLost = true; try { this.toast('The picture blinked. Restoring graphics…', 'warn', 2600); } catch (err) {} }, false);
    this.canvas.addEventListener('webglcontextrestored', () => { this._contextLost = false; try { this._autoTier = 'low'; this.applyQuality(true); this.resize(); } catch (err) {} }, false);
    this.clock = new THREE.Clock();
    this.buildTitle();
    this.audio.setTheme('title');
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  // ============================================================ graphics quality & automatic scaling
  graphicsSetting() { return (this.state && this.state.settings && this.state.settings.graphics) || 'auto'; }
  qualityName() { return (this.quality || GRAPHICS.high).name; }
  graphicsLabel() { return this.graphicsSetting() === 'auto' ? `Auto (now ${this.qualityName()})` : this.qualityName(); }
  pickStartTier() {
    try {
      const gl = this.renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const name = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).toLowerCase();
      if (/swiftshader|llvmpipe|softpipe|software|microsoft basic|basic render/.test(name)) return 'low';
      // Integrated graphics start at the 540p storybook tier so play stays smooth.
      if (/intel|uhd graphics|hd graphics|vega \d+ graphics|radeon\(tm\) graphics|radeon graphics|mali|adreno|powervr|videocore/.test(name)) return 'balanced';
      const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
      if (cores <= 2 || mem <= 2) return 'balanced';
      return 'high';
    } catch (e) { return 'balanced'; }
  }
  resetPerfWindow(ms = 1000) { this._perf = { warmUntil: performance.now() + ms, sum: 0, n: 0, lastHitch: 0 }; }
  applyQuality(force = false) {
    const setting = this.graphicsSetting();
    const key = setting === 'auto' ? (this._autoTier || 'high') : setting;
    const tier = GRAPHICS[key] || GRAPHICS.high;
    if (!force && this.quality === tier) return;
    this.quality = tier;
    if (this.bloom) { this.bloom.enabled = !!tier.bloom; this.bloom.strength = tier.bloomStrength ?? 0.3; }
    const shadowsOn = tier.shadows > 0;
    if (this.renderer && this.renderer.shadowMap) {
      this.renderer.shadowMap.enabled = shadowsOn;
      if (shadowsOn) this.renderer.shadowMap.needsUpdate = true;
    }
    if (this.sun) {
      this.sun.castShadow = shadowsOn;
      const size = tier.shadows || 512;
      if (this.sun.shadow.mapSize.x !== size) {
        this.sun.shadow.mapSize.set(size, size);
        if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; }
      }
    }
    if (this.scene && this._envMap !== undefined) this.scene.environment = tier.env ? this._envMap : null;
    if (this.rimA) this.rimA.visible = !!tier.rims;
    if (this.rimB) this.rimB.visible = !!tier.rims;
    this.applyLightBudget();
    this.applyFxBudget();
    this.resetPerfWindow(1300);
  }
  applyFxBudget() {
    const tier = this.quality || GRAPHICS.high;
    const sky = this.sky && this.sky.userData && this.sky.userData.bigStars;
    if (sky) { const tw = sky.userData.twinkles || []; for (let i = 0; i < tw.length; i++) tw[i].visible = i < tier.bigStars; }
    const cs = this.clouds && this.clouds.userData && this.clouds.userData.sprites;
    if (cs) { let hi = 0, fog = 0; for (const c of cs) { if (c.userData && c.userData.fog) c.visible = fog++ < tier.cloudsFog; else c.visible = hi++ < tier.cloudsHigh; } }
    const motes = this.ambientMotes || [];
    for (let i = 0; i < motes.length; i++) motes[i].visible = i < tier.motes;
    const sparks = this.titleSparkles || [];
    for (let i = 0; i < sparks.length; i++) sparks[i].visible = i < tier.sparkles;
  }
  collectWorldLights() {
    if (!this.root) return;
    this.root.updateMatrixWorld(true);
    const v = new THREE.Vector3(); const list = [];
    this.root.traverse(o => { if (o.isPointLight) { o.getWorldPosition(v); list.push({ l: o, x: v.x, z: v.z }); } });
    this._scenePointLights = list; this._selectedLights = []; this._lightFocusTimer = 0;
    this.applyLightBudget();
  }
  applyLightBudget() {
    const list = this._scenePointLights || [];
    if (!list.length) return;
    const tier = this.quality || GRAPHICS.high;
    if (!tier.sceneLights) { for (const o of list) o.l.visible = false; this._selectedLights = []; return; }
    const budget = Math.min(tier.sceneLights, list.length);
    const focus = this.mode === 'title' ? null : this.actor;
    const fx = focus ? focus.x : 0, fz = focus ? focus.z : -1.5;
    const prev = this._selectedLights || [];
    const scored = list.map(o => {
      const dx = o.x - fx, dz = o.z - fz; const lit = o.l.intensity > 0.05;
      return { o, score: (lit ? 100 : 0) + Math.min(o.l.intensity, 25) * 0.8 - (dx * dx + dz * dz) * 0.06 + (prev.includes(o) ? 8 : 0) };
    });
    scored.sort((a, b) => b.score - a.score);
    const keep = new Set(scored.slice(0, budget).map(s => s.o));
    for (const o of list) o.l.visible = keep.has(o);
    this._selectedLights = Array.from(keep);
  }
  updateLightBudget(dt) {
    const list = this._scenePointLights;
    const tier = this.quality;
    if (!list || !list.length || !tier || !tier.sceneLights || list.length <= tier.sceneLights) return;
    this._lightFocusTimer -= dt;
    if (this._lightFocusTimer <= 0) { this._lightFocusTimer = 0.7; this.applyLightBudget(); }
  }
  dropAutoTier(next) {
    const from = this._autoTier; if (from === next || !GRAPHICS[next]) return;
    this._autoTier = next;
    this._autoDrops.push({ from, to: next, at: Math.round((this.state && this.state.timePlayed) || 0) });
    this.applyQuality(true);
    if (this.stage) this.resize();
  }

  // ============================================================ settings & saves
  loadSettings() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {}; } catch (e) { saved = {}; }
    const base = defaultState().settings;
    const savedKeys = (saved && saved.keys && typeof saved.keys === 'object') ? saved.keys : {};
    const curKeys = (this.state.settings && this.state.settings.keys) || {};
    this.state.settings = Object.assign(base, saved, this.state.settings, saved);
    if (!GRAPHICS_ORDER.includes(this.state.settings.graphics)) this.state.settings.graphics = 'auto';
    this.state.settings.keys = Object.assign({}, DEFAULT_KEYS, curKeys, savedKeys);
  }
  saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.state.settings)); } catch (e) {}
    if (this.mode !== 'title' && this.mode !== 'boot') this.saveGame();
  }
  // Keep the last good save as a backup before writing the new one.
  writeWithBackup(key, raw) {
    const prev = localStorage.getItem(key);
    if (prev && prev !== raw) { try { const p = JSON.parse(prev); if (p && p.version) localStorage.setItem(key + '-bak', prev); } catch (e) {} }
    localStorage.setItem(key, raw);
  }
  // Read a save; fall back to its backup only when the main copy is missing or unreadable.
  // A save from a newer build is refused and left untouched.
  readWithBackup(key, onRecover) {
    let raw = null; try { raw = localStorage.getItem(key); } catch (e) {}
    if (raw) {
      let parsed = null; try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
      if (parsed) {
        const s = this.migrateSave(parsed); if (s) return s;
        if ((Number(parsed.version) || 0) > SAVE_VERSION) return null;
      }
    }
    try {
      const bak = localStorage.getItem(key + '-bak'); if (!bak) return null;
      const s = this.migrateSave(JSON.parse(bak)); if (!s) return null;
      if (onRecover) onRecover(s);
      return s;
    } catch (e) { return null; }
  }
  saveGame() {
    try {
      this.state.settings = this.state.settings || defaultState().settings;
      this.state.version = SAVE_VERSION; this.state.savedAt = Date.now();
      this.writeWithBackup(SAVE_KEY, JSON.stringify(this.state));
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.state.settings));
      this._hasSaveCache = null;
    } catch (e) {
      if (!this._saveWarned) { this._saveWarned = true; try { this.toast('Could not save: the save storage is full or blocked.', 'warn', 4200); } catch (e2) {} }
    }
  }
  migrateSave(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
    const v = Number(s.version) || 0;
    if (v < 1 || v > SAVE_VERSION) return null; // unknown or newer save: refuse it instead of half-loading
    if (v < 2) { s.version = 2; s.savedAt = 0; } // v1 -> v2: add savedAt; mergeSave fills every other field
    return s;
  }
  readSave() {
    return this.readWithBackup(SAVE_KEY, (s) => { this._saveRecovered = true; try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {} });
  }
  saveSummary() {
    const s = this.readSave(); if (!s) return '';
    const ch = C.CHAPTERS[this.chapterKeyForScene(s.checkpoint?.scene || 'interior')] || C.CHAPTERS.hub;
    const t = Math.round((s.timePlayed || 0) / 60);
    return `${ch.title} · ${s.stars || 0} stars · ${ch.kicker}${t ? ` · ${t} min` : ''}`;
  }
  chapterKeyForScene(id) {
    if (id === 'interior') return 'interior';
    if (id === 'hub') return (this.state && this.state.flags && this.state.flags.hubPrologueSeen) ? 'hub' : 'hubPrologue';
    return id;
  }
  slotKey(n) { return `${SLOT_PREFIX}${n}`; }
  readSlot(n) { return this.readWithBackup(this.slotKey(n), null); }
  slotSummary(n) {
    const s = this.readSlot(n); if (!s) return '';
    const ch = C.CHAPTERS[this.chapterKeyForScene(s.checkpoint?.scene || 'interior')] || C.CHAPTERS.hub;
    const t = Math.round((s.timePlayed || 0) / 60);
    const ago = s.savedAt ? Date.now() - s.savedAt : 0;
    const when = s.savedAt ? (ago < 60000 ? 'just now' : `${Math.round(ago / 60000)} min ago`) : '';
    return `${ch.title} · ${s.stars || 0} stars${t ? ` · ${t} min` : ''}${when ? ` · saved ${when}` : ''}`;
  }
  saveToSlot(n) {
    if (!this.actor || this.mode === 'title' || this.mode === 'boot') return false;
    try {
      this.state.version = SAVE_VERSION; this.state.savedAt = Date.now();
      this.writeWithBackup(this.slotKey(n), JSON.stringify(this.state)); this.audio.sfx('ui'); this.toast(`Saved to slot ${n}.`, 'good', 2200); this.ui.renderModal(); return true;
    } catch (e) { this.toast('Could not save to that slot.', 'warn', 2600); return false; }
  }
  loadFromSlot(n) {
    const s = this.readSlot(n); if (!s) return false;
    this.ui.closeModal(); this.ui.hideTitle(); this.audio.sfx('gate');
    if (this.keys) this.keys.clear(); this.fireHeld = false; this.chargeT = 0;
    this.state = this.mergeSave(s); this.applySettings(); this._entering = false;
    const cp = this.state.checkpoint; const scene = SCENE_BUILDERS[cp.scene] ? cp.scene : 'hub';
    const loadedScene = scene;
    this.enterScene(scene, { at: { x: cp.x, y: cp.y || 0, z: cp.z, ry: cp.ry || 0 }, noCard: true, resume: true }).then(() => { if (this.sceneId === loadedScene) this.toast(`Loaded slot ${n}.`, 'good', 2400); });
    return true;
  }
  deleteSlot(n) {
    try {
      if (this._slotDeleteArm !== n) {
        this._slotDeleteArm = n; clearTimeout(this._slotDeleteTimer);
        this._slotDeleteTimer = setTimeout(() => { if (this._slotDeleteArm === n) this._slotDeleteArm = null; }, 3500);
        this.audio.sfx('ui'); this.toast(`Click Delete again to remove slot ${n}.`, 'warn', 2600); return;
      }
      this._slotDeleteArm = null; clearTimeout(this._slotDeleteTimer); localStorage.removeItem(this.slotKey(n)); localStorage.removeItem(this.slotKey(n) + '-bak'); this.audio.sfx('back'); this.ui.renderModal(); this.toast(`Slot ${n} removed.`, '', 2000);
    } catch (e) {}
  }
  applySettings() {
    const st = this.state.settings;
    const autoTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
    const touchOn = st.touch === 'on' || (st.touch === 'auto' && autoTouch);
    this.ui.setTouchMode(touchOn);
    this.audio.setMusic(st.music); this.audio.setSfx(st.sfx); this.audio.setMuted(!!st.muted);
    this.stage.classList.toggle('reduce-motion', !!st.reduceFlash);
    if (st.reduceFlash) this.shake = 0;
    this.applyQuality(false);
    this.resize();
  }
  resize() {
    const w = this.stage.clientWidth, h = this.stage.clientHeight;
    if (!w || !h) return;
    const targetHeight = (this.quality && this.quality.height) || FALLBACK_HEIGHT;
    // Cap at the display's real pixel ratio so High can reach true 1080p; Balanced/Low stay at their targets.
    const scale = Math.min(window.devicePixelRatio || 1, targetHeight / h);
    this.renderer.setPixelRatio(scale);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(scale);
    this.composer.setSize(w, h);
    if (this.retroPass) this.retroPass.uniforms.uResolution.value.set(Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  toast(text, kind = '', ms = 3200) { this.ui.toast(text, kind, ms); }

  // ============================================================ title showpiece
  clearWorld() {
    if (this.fx && this.fx.length) { for (const f of this.fx) { if (f.type === 'ring') this.releaseRing(f.mesh); else this.releaseSpark(f.mesh); } }
    if (this.root) {
      this.scene.remove(this.root);
      this.root.traverse(o => { if (o.isMesh && o.geometry && !o.geometry.userData.bmShared) o.geometry.dispose(); });
    }
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.scene.fog = null;
    this.zones = []; this.blockers = []; this.interactables = []; this.lightables = []; this.spellTargets = [];
    this.pickups = []; this.enemies = []; this.hazards = []; this.orbs = []; this.shots = []; this.fx = [];
    this.runes = []; this.bosses = {}; this.boss = null; this.tickers = []; this.checkpointZones = []; this.questPickups = {};
    this.worldDef = null; this.worldMeta = null; this.sky = null; this.clouds = null; this.postWorld = []; this.worldHooks = {};
    this._pickupIdx = 0; this._enemyIdx = 0; this._interIdx = 0; this._tgtIdx = 0; this._bossIdx = 0;
    this.revealTimer = 0; this.currentInteract = null; this.lockTarget = null; this.cutsceneCam = null;
    this.camYaw = 0; this.camPitch = 0.84; this.camT = 0;
    this._scenePointLights = []; this._selectedLights = []; this._lightFocusTimer = 0;
    this.ambientMotes = []; this.titleSparkles = [];
  }

  buildTitle() {
    this.clearWorld();
    this.sceneId = 'title'; this.mode = 'title'; this.actor = null;
    const pal = PAL_TITLE; const q = GRAPHICS.high;
    this.sky = makeSky(pal, { bigStars: q.bigStars }); this.root.add(this.sky);
    this.clouds = makeClouds(pal, { high: q.cloudsHigh, fog: q.cloudsFog }); this.root.add(this.clouds);
    this.scene.fog = new THREE.FogExp2(pal.fog, pal.fogDensity);
    this.setLights(pal);
    const iso = new THREE.Group(); iso.position.set(-0.6, -1.3, -1.2); this.root.add(iso);
    iso.add(createIsland(8.4, pal, 'meadow', { crystals: ['#b8ff38', '#ffd166', '#ff7ec8'], seg: 22, topSeg: 48, repeat: 4 }));
    const house = createHouse(5); house.position.set(-2.3, 0, -2.5); house.scale.setScalar(0.8); house.rotation.y = 0.22; iso.add(house);
    const pip = createPip(); pip.position.set(2.5, 0, 1.7); pip.rotation.y = -0.5; iso.add(pip);
    this.titlePip = pip;
    const wren = createWrenShadow({ scale: 0.62 }); wren.position.set(-0.25, 6.55, -3.25); wren.rotation.y = 0.3; iso.add(wren); this.titleWren = wren;
    for (const [k, x, z, s, r] of [['twisted', -5.2, 1.8, 1.1, 0.5], ['twisted', 4.8, -2.2, 1.0, 2.1], ['mushroom', 5.4, 1.6, 0.8, 0.2], ['pine', -1.4, 4.0, 0.8, 0.9]]) {
      const t = createTree(k, { scale: s }); t.position.set(x, 0, z); t.rotation.y = r; iso.add(t);
    }
    for (const [x, z, c] of [[-3.6, 3.4, '#ffd166'], [2.6, 3.8, '#ff8fb8'], [-0.8, 4.6, '#9ff2d2'], [4.2, -0.4, '#ffd166']]) {
      const l = createLantern(c, { lit: true }); l.position.set(x, 0, z); iso.add(l);
    }
    for (let i = 0; i < 9; i++) { const f = createMoonflower({ lit: true, color: i % 2 ? '#f0c8ff' : '#ffe9a8', h: 0.9 + (i % 3) * 0.2 }); f.position.set(-6 + (i * 2.7) % 12, 0, 0.5 + (i * 3.1) % 4.4); iso.add(f); }
    // the Moon looms behind the house
    const moon = createMoon({ scale: 3.4 }); moon.position.set(3.4, 10.8, -26); moon.rotation.y = -0.16; moon.rotation.x = 0.06; this.root.add(moon); this.titleMoon = moon;
    // puffs from the crooked chimney
    const smokeAt = new THREE.Vector3(); house.updateMatrixWorld(true);
    if (house.userData.smokeAnchor) house.userData.smokeAnchor.getWorldPosition(smokeAt);
    this.titleSmoke = [];
    for (let i = 0; i < 6; i++) { const sp = cloudSprite('#d8ccff', 0.4); sp.scale.set(0.9, 0.7, 1); this.root.add(sp); this.titleSmoke.push({ sp, off: i / 6 }); }
    this.titleSmokeAt = smokeAt;
    // drifting orbits and sparkles (built at max count; applyFxBudget hides extras per tier)
    this.titleSparkles = [];
    for (let i = 0; i < q.sparkles; i++) { const s = starSprite(i % 3 === 0 ? '#b8ff38' : i % 3 === 1 ? '#ffd166' : '#ffe6c4', 0.28 + (i % 3) * 0.11, 0.52); const a = i * 0.64; s.position.set(Math.cos(a) * (8.5 + (i % 4) * 1.7), 2.4 + (i % 5) * 1.5, Math.sin(a) * (7.5 + (i % 3) * 1.4) - 2); this.root.add(s); this.titleSparkles.push(s); }
    this.applyFxBudget();
    this.camera.fov = 46; this.camera.updateProjectionMatrix();
    this.ui.showHud(false); this.ui.cinematic(false); this.ui.closeRadial();
    this.ui.showTitle(!!this.readSave(), this.saveSummary());
    this.collectWorldLights(); this.resetPerfWindow(2000);
  }
  updateTitle(dt, t) {
    const a = 0.14 + Math.sin(t * 0.07) * 0.28; // gentle sway keeps the Moon behind the house in view
    const cx = 0.8, cy = 2.5 + Math.sin(t * 0.17) * 0.5, cz = -1.4;
    const r = 17.5;
    this.camera.position.set(cx + Math.sin(a) * r, cy + 2.0 + Math.sin(t * 0.21) * 0.6, cz + Math.cos(a) * r);
    this.camera.lookAt(cx, cy, cz);
    if (this.titlePip) { const r0 = this.titlePip.userData; r0.body.position.y = Math.abs(Math.sin(t * 1.4)) * 0.05; r0.head.rotation.z = Math.sin(t * 0.8) * 0.05; r0.armR.rotation.x = -0.2 + Math.sin(t * 1.2) * 0.08; }
    if (this.titleWren) { this.titleWren.position.y = 6.55 + Math.sin(t * 1.8) * 0.08; this.titleWren.rotation.y = 0.3 + Math.sin(t * 0.7) * 0.16; }
    if (this.titleMoon) { this.titleMoon.rotation.y = -0.16 + Math.sin(t * 0.22) * 0.05; this.titleMoon.userData.pupils.forEach((p, i) => { p.position.x = Math.sin(t * 0.5 + i) * 0.04; }); }
    if (this.titleSmokeAt) for (const p of this.titleSmoke) { const k = (t * 0.16 + p.off) % 1; p.sp.position.set(this.titleSmokeAt.x + Math.sin(k * 5 + p.off * 9) * 0.7 + k * 1.6, this.titleSmokeAt.y + k * 5.2, this.titleSmokeAt.z + Math.cos(k * 4 + p.off * 7) * 0.5); const s = 0.7 + k * 2.2; p.sp.scale.set(s * 1.5, s, 1); p.sp.material.opacity = 0.42 * (1 - k) * Math.min(1, k * 6); }
  }

  // ============================================================ UI callbacks
  onUiInput(name, value) {
    const st = this.state.settings;
    if (name === 'music') st.music = value; else if (name === 'sfx') st.sfx = value;
    this.audio.setMusic(st.music); this.audio.setSfx(st.sfx); this.saveSettings();
  }

  onUiAction(action, d = {}) {
    this.audio.unlock();
    if (action !== 'slot-delete') { if (this._slotDeleteArm !== null) { this._slotDeleteArm = null; clearTimeout(this._slotDeleteTimer); } }
    const s = this.state;
    switch (action) {
      case 'title-sound': s.settings.muted = !s.settings.muted; this.audio.setMuted(s.settings.muted); this.saveSettings(); this.toast(s.settings.muted ? 'Sound off' : 'Sound on'); break;
      case 'title-options': this.audio.sfx('ui'); this.ui.openModal('options'); break;
      case 'title-help': this.audio.sfx('ui'); this.ui.openModal('help'); break;
      case 'new-game': this.audio.sfx('ui'); this.ui.closeModal(); this.ui.hideTitle(); this.newGame(); break;
      case 'continue-game': this.audio.sfx('ui'); this.ui.closeModal(); this.ui.hideTitle(); this.continueGame(); break;
      case 'close-modal': {
        const m = this.ui.modal; if (!m) break;
        this.ui.closeModal(); this.audio.sfx('back');
        break;
      }
      case 'modal-tab': this.audio.sfx('ui'); this.ui.switchTab(d.tab); break;
      case 'spend-wish': this.spendWish(d.upgrade); break;
      case 'equip-hat': this.toggleHat(d.hat); this.ui.renderModal(); break;
      case 'view-drawing': this.audio.sfx('ui'); this.ui.openModal('drawing', { index: parseInt(d.index, 10), newFound: false, from: 'journal' }); break;
      case 'set-difficulty': { const prev = s.difficulty; s.difficulty = d.value; this.audio.sfx('ui'); this.rescaleFoes(prev, d.value); this.saveGame(); this.ui.renderModal(); break; }
      case 'set-touch': s.settings.touch = d.value; this.audio.sfx('ui'); this.applySettings(); this.saveSettings(); this.ui.renderModal(); break;
      case 'set-shake': s.settings.screenShake = d.value === 'on'; this.audio.sfx('ui'); this.saveSettings(); this.ui.renderModal(); break;
      case 'set-hitpause': s.settings.hitPause = d.value === 'on'; this.audio.sfx('ui'); this.saveSettings(); this.ui.renderModal(); break;
      case 'set-flash': s.settings.reduceFlash = d.value === 'on'; this.audio.sfx('ui'); this.applySettings(); this.saveSettings(); this.ui.renderModal(); break;
      case 'set-graphics': {
        const v = GRAPHICS_ORDER.includes(d.value) ? d.value : 'auto';
        s.settings.graphics = v;
        if (v === 'auto') { this._autoTier = this.pickStartTier(); this._autoDrops = []; }
        this.audio.sfx('ui'); this.applyQuality(true); this.applySettings(); this.saveSettings(); this.ui.renderModal();
        break;
      }
      case 'rebind-key': this.audio.sfx('ui'); this.ui.capturingKey = d.key; this.ui.renderModal(); break;
      case 'reset-keys': s.settings.keys = Object.assign({}, DEFAULT_KEYS); this.ui.capturingKey = null; this.audio.sfx('ui'); this.saveSettings(); this.ui.renderModal(); this.toast('Key bindings reset to default.', '', 2200); break;
      case 'open-map': this.audio.sfx('ui'); this.ui.openModal('pause', { tab: 'map' }); break;
      case 'hint': this.ui.showHint = true; this.audio.sfx('ui'); this.ui.renderModal(); break;
      case 'slot-save': this.saveToSlot(parseInt(d.slot, 10)); break;
      case 'slot-load': this.loadFromSlot(parseInt(d.slot, 10)); break;
      case 'slot-delete': this.deleteSlot(parseInt(d.slot, 10)); break;
      case 'save-quit': this.saveGame(); this.ui.closeModal(); this.toTitle(); break;
      case 'close-radial': this.ui.closeRadial(); this.audio.sfx('back'); break;
      case 'radial-assign': this.assignSpell(d.spell); break;
      case 'radial-slot': s.activeSlot = 1 - s.activeSlot; this.audio.sfx('ui'); this.ui.renderRadial(); break;
      case 'shop-buy': this.buyShopItem(d.id); break;
      case 'shop-chat': this.shopChat(); break;
      case 'shop-lots': this.returnLostLots(); break;
      case 'choose-realm': this.chooseRealm(d.realm); break;
      case 'ending-continue': { const ended = this.state.ending; this.ui.closeModal(); this.audio.sfx('gate'); if (ended === 'trade') this.toTitle(); else { if (ended === 'loop') this.state.flags.finaleDone = false; this.afterEndingToHub(); } break; }
      case 'ending-title': this.ui.closeModal(); this.toTitle(); break;
      case 'skip-cutscene': this.skipCutscene(); break;
      default: break;
    }
  }
}

Object.assign(Game.prototype, combatMethods);
Object.assign(Game.prototype, moveMethods);

// ============================================================ WORLD BUILDING API
export { wait };
const W = {};
W.setLights = function (pal = {}) {
  this.hemi.color.set(pal.hemiSky || '#a39bff'); this.hemi.groundColor.set(pal.hemiGround || '#241448'); this.hemi.intensity = pal.hemiI ?? 1.32;
  this.sun.color.set(pal.sun || '#ffe9c8'); this.sun.intensity = pal.sunI ?? 2.5;
  this.rimA.color.set(pal.rimA || '#ff5cae'); this.rimA.intensity = pal.rimAI ?? 26;
  this.rimB.color.set(pal.rimB || '#3ad6c2'); this.rimB.intensity = pal.rimBI ?? 22;
  if (this.scene.fog) this.scene.fog.density = pal.fogDensity ?? 0.012;
};
W.beginWorld = function (id, palette, opts = {}) {
  this.clearWorld();
  this.sceneId = id; this.worldMeta = Object.assign({ id, palette }, opts);
  // World FX are built at full count once; applyFxBudget hides the extras for lower tiers,
  // so changing quality mid-scene actually reduces sprite draw calls.
  const fq = GRAPHICS.high;
  this.sky = makeSky(palette, { bigStars: fq.bigStars }); this.root.add(this.sky);
  this.clouds = makeClouds(palette, { high: fq.cloudsHigh, fog: fq.cloudsFog }); this.root.add(this.clouds);
  this.scene.fog = new THREE.FogExp2(palette.fog || '#140c3a', palette.fogDensity ?? 0.012);
  this.scene.background = new THREE.Color(palette.sky1 || '#07051c');
  this.setLights(palette);
  this.camYaw = opts.camYaw ?? 0; this.camPitch = opts.camPitch ?? 0.84; this.manualCamT = 0;
  this.camera.fov = 52; this.camera.updateProjectionMatrix();
  this.audio.setTheme(opts.theme || id, 0);
  // soft drifting fireflies and star dust in every world
  const moteCols = [palette.rimA, palette.rimB, palette.crystal, '#ffe08a'].filter(Boolean);
  this.ambientMotes = [];
  for (let i = 0; i < fq.motes; i++) {
    const sp = glowSprite(moteCols[i % moteCols.length], 0.11 + (i % 4) * 0.045, 0.46, 1.25);
    const rad = 5 + ((i * 7.13) % 14), ang = i * 2.399;
    sp.position.set(Math.cos(ang) * rad, 0.6 + ((i * 1.71) % 4.6), Math.sin(ang) * rad);
    sp.userData = { hx: sp.position.x, hy: sp.position.y, hz: sp.position.z, ph: i * 1.37, sp: 0.45 + (i % 5) * 0.16, amp: 0.45 + (i % 4) * 0.3, base: 0.18 + (i % 3) * 0.06 };
    this.root.add(sp); this.ambientMotes.push(sp);
  }
  this.applyFxBudget();
  this.addTicker((dt, t) => {
    for (const sp of this.ambientMotes) {
      const d = sp.userData;
      sp.position.set(d.hx + Math.sin(t * 0.24 * d.sp + d.ph) * d.amp, d.hy + Math.sin(t * 0.42 * d.sp + d.ph * 1.7) * 0.55, d.hz + Math.cos(t * 0.2 * d.sp + d.ph) * d.amp);
      sp.material.opacity = d.base + 0.2 * Math.sin(t * 1.2 * d.sp + d.ph);
    }
  });
};
W.addZone = function (x, z, r, opts = {}) {
  const zn = { type: 'circle', x, z, r, y: opts.y || 0, active: opts.active ?? true, tag: opts.tag || '' }; this.zones.push(zn); return zn;
};
W.addRectZone = function (x, z, w, d, opts = {}) {
  const zn = { type: 'rect', x, z, w, d, y: opts.y || 0, active: opts.active ?? true, tag: opts.tag || '' }; this.zones.push(zn); return zn;
};
W.addBlockerCircle = function (x, z, r, opts = {}) {
  const b = { type: 'circle', x, z, r, active: opts.active ?? true }; this.blockers.push(b); return b;
};
W.addBlockerRect = function (x, z, w, d, opts = {}) {
  const b = { type: 'rect', x, z, w, d, ry: opts.ry || 0, active: opts.active ?? true }; this.blockers.push(b); return b;
};
W.insideZone = function (zn, x, z, margin = 0.24) {
  if (zn.type === 'circle') return Math.hypot(x - zn.x, z - zn.z) <= Math.max(0.1, zn.r - margin * (zn.r > 2 ? 1 : 0.45));
  return Math.abs(x - zn.x) <= Math.max(0.08, zn.w / 2 - margin) && Math.abs(z - zn.z) <= Math.max(0.08, zn.d / 2 - margin);
};
W.zoneAt = function (x, z, yRef = Infinity) {
  let best = null;
  for (const zn of this.zones) {
    if (!zn.active) continue; if (zn.y > yRef + 0.62) continue;
    if (!this.insideZone(zn, x, z)) continue;
    if (!best || zn.y > best.y) best = zn;
  }
  return best;
};
W.blockedAt = function (x, z) {
  for (const b of this.blockers) {
    if (!b.active) continue;
    if (b.type === 'circle') { if (Math.hypot(x - b.x, z - b.z) < b.r) return b; }
    else {
      let lx = x - b.x, lz = z - b.z;
      if (b.ry) { const c = Math.cos(-b.ry), s = Math.sin(-b.ry); const nx = lx * c - lz * s; lz = lx * s + lz * c; lx = nx; }
      if (Math.abs(lx) < b.w / 2 && Math.abs(lz) < b.d / 2) return b;
    }
  }
  return null;
};
W.groundY = function (x, z, yRef = Infinity) {
  const zn = this.zoneAt(x, z, yRef);
  if (!zn) return null;
  if (this.blockedAt(x, z)) return null;
  return zn.y;
};
W.canStand = function (x, z, yRef = Infinity) { return this.groundY(x, z, yRef) !== null; };
W.yawTo = function (fromX, fromZ, toX, toZ) { return Math.atan2(toX - fromX, toZ - fromZ); };
W.addTicker = function (fn) { this.tickers.push(fn); return fn; };
W.setCheckpoint = function (x, z, silent = false) {
  const cp = this.state.checkpoint;
  const ay = this.actor ? this.actor.y : 0;
  if (cp && cp.scene === this.sceneId && Math.abs(cp.x - x) < 0.55 && Math.abs(cp.z - z) < 0.55 && Math.abs((cp.y || 0) - ay) < 0.75) return;
  this.state.checkpoint = { scene: this.sceneId, x, y: ay, z, ry: this.actor ? this.actor.yaw : 0 };
  this.saveGame();
  if (!silent) { this.audio.sfx('blip'); this.toast('Checkpoint', '', 1300); }
};
W.addCheckpointZone = function (x, z, r = 2.4) { this.checkpointZones.push({ x, z, r }); };
W.addInteractable = function (info) {
  const it = Object.assign({ id: `it:${this.sceneId}:${this._interIdx++}`, x: 0, z: 0, y: 0, radius: 2.3, enabled: null, tone: '' }, info);
  this.interactables.push(it); return it;
};
W.addLightable = function (info) {
  const l = Object.assign({ x: 0, z: 0, y: 0, radius: 2.5, spellRadius: 9.5, color: '#ffd166', lit: false, enabled: null, onLit: null, silent: false }, info);
  l.persistKey = `light:${this.sceneId}:${info.id}`;
  l.setLit = info.setLit || ((lit) => { if (info.group && info.group.userData && info.group.userData.setLit) info.group.userData.setLit(lit); });
  if (this.state.flags.lights[l.persistKey]) { l.lit = true; l.setLit(true, true); }
  this.lightables.push(l); return l;
};
W.lightIt = function (l, opts = {}) {
  if (!l || l.lit) return false;
  if (l.enabled && !l.enabled()) return false;
  l.lit = true; l.setLit(true); this.state.flags.lights[l.persistKey] = true;
  if (!opts.silent && !l.silent) { this.audio.sfx('ring'); this.fxBurst(l.x, (l.y || 0) + 1.2, l.z, l.color || '#ffd166', 5, 0.5); }
  if (l.onLit) l.onLit(l);
  this.saveGame();
  return true;
};
W.lightNearby = function (x, z, radius = 9.5, opts = {}) {
  let n = 0;
  for (const l of this.lightables) {
    if (l.lit) continue; if (l.enabled && !l.enabled()) continue;
    const r = opts.radius ?? Math.min(radius, l.spellRadius || radius);
    if (Math.hypot(l.x - x, l.z - z) <= r) { if (this.lightIt(l, { silent: opts.silent })) n++; }
  }
  return n;
};
W.addSpellTarget = function (info) {
  const t = Object.assign({ id: `sp:${this.sceneId}:${this._tgtIdx++}`, y: 0, radius: 2.9, enabled: null, label: '' }, info);
  this.spellTargets.push(t); return t;
};
W.addCollectibles = function (list) {
  for (const it of list) {
    let mesh, key, baseY = it.y ?? 1.15;
    if (it.type === 'star') {
      key = `st:${this.sceneId}:${this._pickupIdx++}`; if (this.state.collected[key]) continue; mesh = createStarPickup(); baseY = it.y ?? 1.15;
    } else if (it.type === 'hat') {
      key = `hat:${it.id}`; if (this.state.hats.includes(it.id)) continue; const h = C.HATS.find(h => h.id === it.id) || { color: '#7a45e6', accent: '#ffd166' };
      mesh = createHatPickup(h.color, h.accent); baseY = it.y ?? 1.35;
    } else if (it.type === 'drawing') {
      key = C.DRAWINGS[it.index].id; if (this.state.drawings.includes(key)) continue; mesh = createDrawingPickup(); baseY = it.y ?? 1.35;
    } else if (it.type === 'lot') {
      key = `lot:${this.sceneId}:${this._pickupIdx++}`; if (this.state.collected[key]) continue; mesh = new THREE.Group(); mesh.add(createCrate(0.55)); const sp = starSprite('#ffb347', 1.3, 0.9); sp.position.y = 0.75; mesh.add(sp); baseY = it.y ?? 0.6;
    } else continue;
    if (it.scale) mesh.scale.multiplyScalar(it.scale);
    mesh.position.set(it.x, baseY, it.z); if (it.ry) mesh.rotation.y = it.ry;
    this.root.add(mesh);
    this.pickups.push({ item: it, key, kind: it.type, mesh, x: it.x, y: baseY, z: it.z, baseY, phase: Math.random() * 6.28, collected: false });
  }
};
W.spawnQuestPickup = function (qid) {
  const q = C.QUESTS[qid]; if (!q) return;
  if (this.state.quests[qid] === 'found' || this.state.quests[qid] === 'done') return;
  const [x, z, y = 1.05] = q.itemPos;
  const mesh = createQuestPickup('#ffd166'); mesh.position.set(x, y, z); this.root.add(mesh);
  this.pickups.push({ item: { type: 'quest', qid }, key: `quest:${qid}`, kind: 'quest', mesh, x, y, z, baseY: y, phase: 0.4, collected: false });
};
W.addRunePair = function (id, ax, az, bx, bz, opts = {}) {
  const color = opts.color || '#8fb7ff'; const ay = opts.ay ?? 0, by = opts.by ?? 0;
  const m1 = createMoonRune(color), m2 = createMoonRune(color); m1.position.set(ax, ay + 0.05, az); m2.position.set(bx, by + 0.05, bz); this.root.add(m1, m2);
  const r = { id, color, a: { x: ax, z: az, y: ay, mesh: m1 }, b: { x: bx, z: bz, y: by, mesh: m2 }, enabled: opts.enabled || (() => true) };
  this.runes.push(r); return r;
};
W.addReturnGate = function (x, z, ry = 0, opts = {}) {
  const gate = createReturnGate(opts.color || '#ffd166', opts.label || 'Return'); gate.position.set(x, opts.y || 0, z); gate.rotation.y = ry; this.root.add(gate);
  const it = this.addInteractable({ x, z, radius: 3.0, prompt: opts.prompt || 'Step through the moon mirror to the Crooked House', enabled: opts.enabled || (() => true), action: opts.action || (() => { this.audio.sfx('gate'); this.returnToHub(); }) });
  this.tickers.push((dt, t) => { gate.userData.portalMat.uniforms.uTime.value = t; gate.userData.spr.material.opacity = 0.45 + 0.2 * Math.sin(t * 2.2); });
  return { gate, it };
};
W.addBrambleLadder = function ({ id, x, z, topX, topZ, topY, label = 'Climb the bramble ladder', facing = 0.5 }) {
  const key = `ladder:${this.sceneId}:${id}`;
  const knot = createBrambleKnot(); knot.position.set(x, 0, z); knot.rotation.y = facing; this.root.add(knot);
  const ladder = createBrambleLadder(Math.max(2.3, topY || 2.8)); ladder.position.set(x, 0, z); ladder.visible = false; this.root.add(ladder);
  const climb = this.addInteractable({ x, z, radius: 2.1, prompt: label, enabled: () => !!this.state.flags.lights[key], action: () => { this.teleportActor(topX, topY || 0, topZ); } });
  if (this.state.flags.lights[key]) { knot.visible = false; ladder.visible = true; }
  const tgt = this.addSpellTarget({ spell: 'bramble', x, z, radius: 3.3, label: 'Grow a bramble ladder', action: () => {
    if (this.state.flags.lights[key]) return;
    this.state.flags.lights[key] = true; knot.visible = false; ladder.visible = true; this.audio.sfx('spell-bramble');
    this.toast('Bramble climbs the wall and knots itself into rungs.', 'good'); this.fxBurst(x, 1.0, z, '#b8ff38', 9); this.saveGame();
  } });
  return { knot, ladder, climb, tgt };
};
W.teleportActor = function (x, y, z) {
  if (!this.actor) return;
  const a = this.actor; const dist = Math.hypot(x - a.x, z - a.z) + Math.abs((y || 0) - a.y);
  this.fxBurst(a.x, a.y + 1, a.z, '#dfb8ff', 5, 0.5);
  a.x = x; a.z = z; a.y = y; a.vy = 0; a.grounded = true; a.invulnT = Math.max(a.invulnT, 0.35);
  this.audio.sfx('jump'); this.fxBurst(x, y + 1, z, '#dfb8ff', 5, 0.5);
  // A long teleport (a ladder or a far rune) hard-cuts the camera instead of whipping across the level.
  if (dist > 5) {
    const horiz = Math.cos(this.camPitch) * this.camDist, vert = Math.sin(this.camPitch) * this.camDist;
    this.camera.position.set(x + Math.sin(this.camYaw) * horiz, y + 1.1 + vert, z + Math.cos(this.camYaw) * horiz);
    this._lookSm = null; this._camLook = null; this._camLead.x = 0; this._camLead.z = 0;
  }
};
W.updatePickups = function (dt, t) {
  if (!this.actor) return;
  const ax = this.actor.x, ay = this.actor.y, az = this.actor.z;
  for (const p of this.pickups) {
    if (p.collected) continue; const m = p.mesh;
    if (p.kind === 'star') { m.position.y = p.baseY + Math.sin(t * 2.2 + p.phase) * 0.14; m.rotation.y += dt * 1.8; }
    else if (p.kind === 'lot') { m.position.y = p.baseY + Math.sin(t * 1.8 + p.phase) * 0.08 + 0.1; m.rotation.y += dt * 0.5; }
    else { m.position.y = p.baseY + Math.sin(t * 1.9 + p.phase) * 0.12; m.rotation.y += dt * 1.0; }
    const closeY = Math.abs((ay + 1.0) - p.baseY) < 1.9;
    const d = Math.hypot(ax - m.position.x, az - m.position.z);
    if (p.kind === 'star' && closeY && d < 2.7 && d > 0.08) {
      const k = Math.min(1, (1 - d / 2.7) * dt * 10); m.position.x += (ax - m.position.x) * k; m.position.z += (az - m.position.z) * k;
    }
    p.x = m.position.x; p.z = m.position.z;
    if (closeY && Math.hypot(ax - p.x, az - p.z) < (p.kind === 'star' ? 0.8 : 1.25)) this.collectPickup(p);
  }
};
W.collectPickup = function (p) {
  if (p.collected) return; p.collected = true; this.root.remove(p.mesh);
  const s = this.state, px = p.mesh.position.x, py = p.mesh.position.y, pz = p.mesh.position.z;
  if (p.kind === 'star') {
    s.stars++; s.collected[p.key] = 1; this.audio.sfx('star'); this.fxBurst(px, py, pz, '#ffd166', 6, 0.45);
    if (this.availableWishes() > 0) this.toast(`Fallen star ${s.stars}/100 — a Star Wish is ready! Open your journal (P).`, 'gold', 3800);
    else if (s.stars % 10 === 0) this.toast(`${s.stars} fallen stars — a Star Wish!`, 'gold');
    this.saveGame();
  } else if (p.kind === 'hat') {
    const id = p.item.id; if (!s.hats.includes(id)) s.hats.push(id);
    const h = C.HATS.find(h => h.id === id); s.equippedHat = id; this.refreshHat(); this.recomputeStats(true);
    this.audio.sfx('hat'); this.fxBurst(px, py, pz, '#c59bff', 10, 0.7);
    this.toast(`Hat found: ${h.name} — ${h.short}`, 'gold', 4200); this.saveGame();
  } else if (p.kind === 'drawing') {
    const idx = p.item.index, dw = C.DRAWINGS[idx]; if (!s.drawings.includes(dw.id)) s.drawings.push(dw.id);
    this.audio.sfx('drawing'); this.fxBurst(px, py, pz, '#ffe2b8', 8, 0.6); this.toast(`A torn drawing: ${dw.title}`, 'gold', 3600); this.saveGame();
    setTimeout(() => { if (this.mode === 'play' && !this._entering && !this.ui.dialogueOpen && !this.ui.radialOpen && !this.ui.isModalOpen()) this.ui.openModal('drawing', { index: idx, newFound: true, from: this.sceneId }); }, 560);
  } else if (p.kind === 'lot') {
    s.collected[p.key] = 1; s.lostLots = Math.min(3, (s.lostLots || 0) + 1); this.audio.sfx('star'); this.fxBurst(px, py + 0.4, pz, '#ffb347', 8, 0.5);
    this.toast(`Lost Lot found (${s.lostLots}/3). Nib will want this back.`, 'gold', 3600); this.saveGame();
  } else if (p.kind === 'quest') {
    const qid = p.item.qid; s.collected[p.key] = 1; s.quests[qid] = 'found'; this.audio.sfx('star'); this.fxBurst(px, py, pz, '#ffd166', 8, 0.5);
    this.toast(`Found: ${C.QUESTS[qid].itemName}`, 'gold'); this.saveGame();
  }
};
Object.assign(Game.prototype, W);

// ============================================================ FLOW: new game, scenes, cutscenes, NPCs, shop, input, loop
const F = {};
F.newGame = function () {
  const keep = Object.assign({}, this.state.settings);
  this.state = defaultState(); this.state.settings = keep; this._saveRecovered = false;
  this.ui.closeModal(); this.ui.closeRadial(); this.audio.unlock();
  this._entering = false; this._openDrawing = null;
  this.enterScene('interior', { chapterKey: 'interior' });
};
F.mergeSave = function (s) {
  const base = defaultState();
  const out = Object.assign(base, s);
  out.settings = Object.assign(defaultState().settings, s.settings || {});
  out.settings.keys = Object.assign({}, DEFAULT_KEYS, (s.settings && s.settings.keys) || {});
  out.checkpoint = Object.assign({ scene: 'interior', x: 1.6, z: 0.2, ry: 0 }, s.checkpoint || {});
  out.upgrades = Object.assign({ health: 0, magic: 0, spell: 0 }, s.upgrades || {});
  out.potions = Object.assign({ red: 0, blue: 0, green: 0 }, s.potions || {});
  out.boons = Object.assign({ red: 0, blue: 0, green: 0 }, s.boons || {});
  out.flags = Object.assign({}, defaultState().flags, s.flags || {});
  out.flags.lights = Object.assign({}, (s.flags && s.flags.lights) || {});
  out.flags.bought = Object.assign({}, (s.flags && s.flags.bought) || {});
  out.resolved = Object.assign({}, s.resolved || {}); out.collected = Object.assign({}, s.collected || {});
  out.talks = Object.assign({}, s.talks || {}); out.quests = Object.assign({}, s.quests || {});
  out.slots = [s.slots?.[0] || null, s.slots?.[1] || null].map(id => (id && C.SPELLS[id]) ? id : null);
  out.spells = Array.isArray(s.spells) ? s.spells.filter(id => C.SPELLS[id]) : []; out.hats = Array.isArray(s.hats) ? s.hats.filter(id => C.HATS.some(h => h.id === id)) : []; out.drawings = Array.isArray(s.drawings) ? s.drawings.filter(id => C.DRAWINGS.some(d => d.id === id)) : [];
  if (out.equippedHat && !out.hats.includes(out.equippedHat)) out.equippedHat = null;
  out.completedRealms = Array.isArray(s.completedRealms) ? s.completedRealms.slice() : [];
  out.metChars = Array.isArray(s.metChars) ? s.metChars.slice() : ['nib'];
  out.seenEndings = Array.isArray(s.seenEndings) ? s.seenEndings.slice() : [];
  return out;
};
F.continueGame = function () {
  const raw = this.readSave(); if (!raw) { this.newGame(); return; }
  this.state = this.mergeSave(raw);
  this.applySettings();
  if (this._saveRecovered) { this._saveRecovered = false; this.toast('The last save was damaged. The backup save was loaded.', 'warn', 4200); }
  const cp = this.state.checkpoint;
  const scene = SCENE_BUILDERS[cp.scene] ? cp.scene : 'hub';
  this._entering = false;
  this.enterScene(scene, { at: { x: cp.x, y: cp.y || 0, z: cp.z, ry: cp.ry || 0 }, noCard: true, resume: true });
};
F.enterScene = async function (id, opts = {}) {
  if (this._entering) return;
  this._entering = true;
  this.resetPerfWindow(2600);
  const ui = this.ui;
  ui.closeRadial(); ui.closeModal(); ui.clearToasts(); this.audio.unlock();
  this.mode = 'transition'; ui.cinematic(false); ui.showHud(false); this.fireHeld = false; this.chargeT = 0; this.cutsceneCam = null;
  ui.fade(true); await wait(opts.fast ? 140 : 380);
  try {
    const builder = SCENE_BUILDERS[id]; if (!builder) throw new Error('Unknown scene: ' + id);
    this.camera.fov = 52; this.camera.updateProjectionMatrix();
    const def = builder(this) || {};
    this.worldDef = def;
    this.camera.position.set(0, 9, 14);
    const at = opts.at || this.state.checkpoint;
    const start = opts.at ? opts.at : (opts.respawn ? at : (def.playerStart || at));
    this.setupPlayerActor(start.x, start.y || 0, start.z, start.ry ?? 0);
    this.collectWorldLights();
    if (!opts.respawn && !opts.keepCheckpoint) { this.state.checkpoint = { scene: id, x: start.x, y: start.y || 0, z: start.z, ry: start.ry ?? 0 }; this.saveGame(); }
    this.mode = 'play';
    ui.fade(false); await wait(160);
    const chapterKey = opts.chapterKey || def.chapterKey || id;
    const ch = C.CHAPTERS[chapterKey];
    if (ch && !opts.noCard && def.showCard !== false) await ui.showChapterCard(ch.kicker, ch.title, ch.sub);
    if (this.actor) { this.actor.hp = this.actor.maxHp; this.actor.mp = this.actor.maxMp; }
    ui.showHud(true);
    this._entering = false;
    if (opts.respawn) { if (def.onRespawn) await def.onRespawn(this, opts); }
    else if (def.onEnter) await def.onEnter(this, opts);
    this.collectWorldLights(); this.resetPerfWindow(2600);
  } catch (err) {
    console.error('[Realm Tournament] scene error:', err);
    this._entering = false; this.mode = 'play'; ui.fade(false); ui.showHud(true);
  }
};
F.returnToHub = function () { if (this._entering) return; this.enterScene('hub', {}); };
F.afterEndingToHub = function () { this.state.ending = null; this.enterScene('hub', {}); };
F.toTitle = function () {
  this._entering = false; this.mode = 'transition'; this.fireHeld = false;
  this.ui.closeModal(); this.ui.closeRadial(); this.ui.cinematic(false); this.ui.showHud(false);
  this.buildTitle(); this.audio.setTheme('title');
};
F._line = function (l) { return Array.isArray(l) ? { who: l[0], text: l[1] } : l; };
F.dialogue = async function (lines) {
  if (!lines || !lines.length) return;
  this.fireHeld = false; this.chargeT = 0;
  const prev = this.mode; if (this.mode === 'play') this.mode = 'dialogue';
  try { await this.ui.dialogue(lines.map(l => this._line(l))); }
  finally { if (this.mode === 'dialogue') this.mode = 'play'; this.currentInteract = null; this._dlgEnd = performance.now(); }
};
F.cutscene = async function (lines, opts = {}) {
  if (!lines || !lines.length) return;
  const ui = this.ui; const prev = this.mode;
  this.mode = 'cutscene'; this._skipCut = false; this.fireHeld = false; this.chargeT = 0;
  ui.cinematic(true); ui.showHud(false); ui.clearToasts();
  this.cutsceneCam = opts.cam ? { pos: opts.cam, look: opts.look || null } : null;
  let i = 0;
  try {
    while (i < lines.length && !this._skipCut) {
      const first = lines[i]; const cam = first.cam || null, look = first.look || null;
      const block = [];
      while (i < lines.length && (lines[i].cam || null) === cam && (lines[i].look || null) === look) { block.push(this._line(lines[i])); i++; }
      if (cam) this.cutsceneCam = { pos: cam, look: look || null };
      await ui.dialogue(block);
    }
  } finally {
    if (this.ui.dialogueOpen) this.ui.finishDialogue(undefined);
    ui.cinematic(false); this.cutsceneCam = null; this._skipCut = false;
    if (this.mode === 'cutscene') this.mode = 'play';
    ui.showHud(true); this.currentInteract = null;
    if (this.fireHeld) { this.fireHeld = false; this.chargeT = 0; }
  }
  void prev;
};
F.skipCutscene = function () { if (this.mode === 'cutscene') { this._skipCut = true; this.ui.finishDialogue(undefined); } };
F.addTokens = function (n) {
  const s = this.state; let amt = Math.max(0, Math.round(n || 0));
  if (s.equippedHat === 'maskedmask') amt = Math.round(amt * 1.2);
  s.tokens += amt;
  if (amt > 0) this.toast(`+${amt} moon token${amt > 1 ? 's' : ''}`, 'gold', 1800);
  this.saveGame();
};
F.markMet = function (id) { const s = this.state; if (!s.metChars.includes(id)) { s.metChars.push(id); this.saveGame(); } };
F.npcTalk = async function (charId) {
  const ch = C.CHARACTERS[charId]; if (!ch) return;
  this.markMet(charId);
  const s = this.state, done = s.talks[charId] || 0, stage = s.completedRealms.length;
  const lines = [];
  if (this.curseLevel() >= 3) lines.push({ who: ch.name, text: ch.cursed });
  const talk = ch.talks[Math.min(done, ch.talks.length - 1)];
  if (talk && stage >= talk.minStage && done < ch.talks.length) {
    s.talks[charId] = done + 1;
    for (const [who, text] of talk.lines) lines.push({ who, text });
    if (done + 1 === ch.talks.length) lines.push({ who: ch.name, text: 'You listen better than most. I shall tell you the rest of it, someday when the lanterns are low.' });
  } else {
    lines.push({ who: ch.name, text: done >= ch.talks.length ? ch.secretLine || ch.ambient : ch.ambient });
    if (talk && stage < talk.minStage) lines.push({ who: ch.name, text: charId === 'nib' ? 'Not yet, champion. Come back when the house has grown another room.' : 'Come back when you have walked a few more realms. I will keep the kettle on.' });
  }
  await this.dialogue(lines);
  this.saveGame();
};
const QUEST_REWARD = { mottle: 'mothkeeper', barmy: 'souffle', tibby: 'conductor', radish: 'gardenparty', moss: 'maskedmask' };
F.questTalk = async function (qid) {
  const q = C.QUESTS[qid]; if (!q) return; const s = this.state; const st = s.quests[qid] || 'none';
  this.audio.sfx('ui');
  if (st === 'none') { s.quests[qid] = 'searching'; this.saveGame(); await this.dialogue(q.start); this.toast(`New favour: ${q.title}`, 'gold'); }
  else if (st === 'searching') await this.dialogue(q.remind);
  else if (st === 'found') {
    await this.dialogue(q.found); s.quests[qid] = 'done';
    this.giveHat(QUEST_REWARD[qid]); this.addTokens(3); this.saveGame();
  } else await this.dialogue(q.done);
};
F.giveHat = function (id) {
  const s = this.state; const h = C.HATS.find(h => h.id === id); if (!h) return;
  if (!s.hats.includes(id)) s.hats.push(id);
  s.equippedHat = id; this.refreshHat(); this.recomputeStats(true); this.audio.sfx('hat');
  this.toast(`Hat found: ${h.name} — ${h.short}`, 'gold', 4200); this.saveGame();
};
F.learnSpell = function (id) {
  const s = this.state; const sp = C.SPELLS[id]; if (!sp) return;
  if (!s.spells.includes(id)) s.spells.push(id);
  s.lastSpell = id;
  if (!s.slots[0]) s.slots[0] = id; else if (!s.slots[1]) s.slots[1] = id;
  this.audio.sfx('spell-' + id); this.ui.spellBanner(id);
  if (!s.slots.includes(id)) this.toast(`Press R to put ${sp.name} in a spell slot.`, '', 5200);
  this.saveGame();
};
F.assignSpell = function (id) {
  const s = this.state; if (!s.spells.includes(id)) return;
  const slot = s.activeSlot, other = 1 - slot;
  if (s.slots[other] === id) s.slots[other] = s.slots[slot];
  s.slots[slot] = id;
  if (!s.slots[other]) s.activeSlot = other;
  this.audio.sfx('spell-' + id); this.ui.closeRadial(); this.toast(`Slot ${slot + 1}: ${C.SPELLS[id].name}`, '', 1900); this.saveGame();
};
F.spendWish = function (type) {
  if (this.availableWishes() <= 0) { this.audio.sfx('deny'); return; }
  const u = this.state.upgrades; if (!(type in u)) return;
  u[type]++; this.recomputeStats(true); this.audio.sfx('buy'); this.toast(type === 'health' ? 'Star Wish: a bigger heart.' : type === 'magic' ? 'Star Wish: a deeper well.' : 'Star Wish: a louder star.', 'gold'); this.saveGame(); this.ui.renderModal();
};
F.toggleHat = function (id) {
  const s = this.state; if (!s.hats.includes(id)) return;
  s.equippedHat = s.equippedHat === id ? null : id;
  this.refreshHat(); this.recomputeStats(true); this.audio.sfx('ui'); this.saveGame();
};
F.curseDiscount = function () { return Math.min(3, Math.max(0, this.curseLevel())) * 8 + (this.state.equippedHat === 'nightcap' ? 10 : 0); };
F.shopPrice = function (base) { return Math.max(1, Math.round(base * (1 - this.curseDiscount() / 100))); };
F.getShopView = function () {
  const s = this.state, disc = this.curseDiscount(), talks = s.talks.nib || 0, cl = this.curseLevel();
  const greeting = cl >= 2 ? C.CHARACTERS.nib.cursed : cl >= 1 ? '“That shine in your eyes! It suits you. Prices are a little lower today, for shiny-eyed customers.”'
    : talks >= 3 ? '“Back again, champion? I have kept your cap warm. I keep most things warm.”'
    : talks >= 1 ? '“Honest prices! Lower than yesterday, for reasons I am not at liberty to mention.”'
    : '“Honest prices! Everything is exactly worth what I say it is.”';
  const items = C.SHOP_ITEMS.map(it => {
    const price = Math.max(1, Math.round(it.base * (1 - disc / 100)));
    let ownedHat = false, full = false, canBuy = s.tokens >= price;
    if (it.kind === 'hat') ownedHat = s.hats.includes('merchantscap');
    else if (it.kind === 'potion') full = s.potions[it.potion] >= 4;
    else if (it.kind === 'charm') ownedHat = !!s.flags.bought[it.id];
    if (ownedHat || full) canBuy = false;
    return { id: it.id, name: it.name, icon: it.icon, color: it.color, desc: it.desc, base: it.base, price, canBuy, ownedHat, full };
  });
  return { tokens: s.tokens, greeting, discountPct: disc, talkCount: talks, lotsReady: (s.lostLots || 0) >= 3 && !s.lotsReturned, lotsDone: !!s.lotsReturned, items };
};
F.buyShopItem = function (id) {
  const it = C.SHOP_ITEMS.find(i => i.id === id); if (!it) return; const s = this.state; const price = this.shopPrice(it.base);
  if (s.tokens < price) { this.audio.sfx('deny'); return; }
  if (it.kind === 'hat') { if (s.hats.includes('merchantscap')) return; s.tokens -= price; this.giveHat('merchantscap'); }
  else if (it.kind === 'potion') { if (s.potions[it.potion] >= 4) return; s.tokens -= price; s.potions[it.potion]++; this.audio.sfx('buy'); this.toast(`${it.name} tucked into your pouch.`, '', 2400); }
  else if (it.kind === 'charm') {
    if (s.flags.bought[it.id]) return; s.tokens -= price; s.flags.bought[it.id] = true;
    if (it.id === 'moonthread') s.bonusMagic += 12; else s.bonusHealth += 10;
    this.recomputeStats(true); this.audio.sfx('buy'); this.toast(`${it.name}: ${it.id === 'moonthread' ? '+12 maximum magic' : '+10 maximum health'}`, 'gold', 3200);
  } else if (it.kind === 'map') { s.tokens -= price; this.revealTimer = Math.max(this.revealTimer, 45); this.audio.sfx('buy'); this.toast('The Counterfeit Map glows green. Secrets, roughly.', 'gold', 3600); }
  this.saveGame(); this.ui.renderModal();
};
F.shopChat = async function () {
  const modal = this.ui.modal && this.ui.modal.type === 'shop';
  if (modal) this.ui.closeModal();
  await this.npcTalk('nib');
  if (modal && this.sceneId === 'hub' && this.mode === 'play') this.ui.openModal('shop');
};
F.returnLostLots = async function () {
  const s = this.state; if ((s.lostLots || 0) < 3 || s.lotsReturned) return;
  this.ui.closeModal();
  await this.dialogue([
    ['Nib', 'Three Lost Lots! My missing shipments! Wherever did you... no. Do not tell me. I am a merchant; I prefer to imagine they walked here.'],
    ['Pip', 'They were scattered through the realms.'],
    ['Nib', 'Of course they were. Here: five moon tokens, and I shall pretend to be surprised. I am also keeping the crates. Sentiment.']
  ]);
  s.lotsReturned = true; s.lostLots = 0; this.addTokens(5); this.fxBurst(this.actor.x, this.actor.y + 1.4, this.actor.z, '#ffd166', 10, 0.8); this.saveGame();
  if (this.sceneId === 'hub' && this.mode === 'play') this.ui.openModal('shop');
};
F.gateData = function () {
  const s = this.state, done = s.completedRealms || [];
  const order = ['realm1', 'realm2', 'realm3', 'realm4', 'realm5'], nums = ['I', 'II', 'III', 'IV', 'V'];
  const descs = {
    realm1: 'A meadow of lanterns, moths and a knight who has lost before.', realm2: 'A kitchen that never stops cooking. Mind the soup.',
    realm3: 'An orchestra of bones and one violinist who cannot stop.', realm4: 'A garden where every flower has teeth and a mother.', realm5: 'A night market where everything, almost, is for sale.'
  };
  const realms = order.map((id, i) => ({ id, num: nums[i], kicker: C.CHAPTERS[id].kicker, title: C.CHAPTERS[id].title, desc: descs[id], locked: i > 0 && !done.includes(order[i - 1]), next: !done.includes(id) && (i === 0 || done.includes(order[i - 1])) }));
  const allDone = order.every(id => done.includes(id));
  realms.push({ id: 'finale', num: '☾', kicker: 'Finale', title: C.CHAPTERS.finale.title, desc: 'The Moon is waiting for its champion. It has been waiting a long time.', locked: !allDone, next: allDone && !s.flags.finaleDone });
  const note = done.length === 0 ? 'Five realms. One wish. Nobody remembers a past winner.' : allDone ? (s.flags.finaleDone ? 'The Moon still holds a place for you. It always will.' : 'The way to the Moon is open.') : `${done.length} of 5 realms remembered. The gate remembers each one you finish.`;
  return { title: 'The Moon Gate', sub: 'Choose which dream to step into.', note, realms };
};
F.chooseRealm = function (id) {
  if (!id) return; const r = this.gateData().realms.find(r => r.id === id); if (!r || r.locked) { this.audio.sfx('deny'); return; }
  this.ui.closeModal(); this.audio.sfx('gate'); this.enterScene(id, {});
};

// ============================================================ INPUT
F.bindInput = function () {
  window.addEventListener('keydown', (e) => {
    if (this.ui.capturingKey) {
      e.preventDefault(); e.stopPropagation();
      const action = this.ui.capturingKey; this.ui.capturingKey = null;
      if (e.code !== 'Escape') this.setKeyBinding(action, e.code);
      this.ui.renderModal();
      return;
    }
    if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    this.audio.unlock();
    const first = !this.keys.has(e.code); this.keys.add(e.code);
    if (!first) return;
    if (this.ui.dialogueOpen) {
      const dkc = this.state.settings.keys || DEFAULT_KEYS;
      const ds = this.ui.dialogueState;
      if (ds && ds.choicesShown) {
        if (e.code === 'Escape' && this.mode === 'cutscene') { this.skipCutscene(); return; }
        if (e.code === 'ArrowUp' || e.code === 'ArrowLeft' || e.code === 'KeyW' || e.code === 'KeyA' || (e.code === 'Tab' && e.shiftKey)) { e.preventDefault(); this.ui.moveChoice(-1); return; }
        if (e.code === 'ArrowDown' || e.code === 'ArrowRight' || e.code === 'KeyS' || e.code === 'KeyD' || e.code === 'Tab') { e.preventDefault(); this.ui.moveChoice(1); return; }
        if (/^(Digit|Numpad)[1-9]$/.test(e.code)) { e.preventDefault(); this.ui.chooseDialogueIndex(parseInt(e.code.replace(/\D/g, ''), 10) - 1); return; }
        if (matchesBinding(dkc, 'interact', e.code) || e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') { e.preventDefault(); this.ui.advanceDialogue(); return; }
        return;
      }
      if (matchesBinding(dkc, 'interact', e.code) || e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') { e.preventDefault(); this.ui.advanceDialogue(); return; }
      if (e.code === 'Escape' && this.mode === 'cutscene') { this.skipCutscene(); return; }
      return;
    }
    if (this.ui.radialOpen) {
      if (e.code === 'KeyR' || e.code === 'Escape') { this.ui.closeRadial(); this.audio.sfx('back'); }
      else if (e.code === 'Digit1' || e.code === 'Digit2') { this.state.activeSlot = e.code === 'Digit1' ? 0 : 1; this.ui.renderRadial(); this.audio.sfx('ui'); }
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.ui.radialMove(-1);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') this.ui.radialMove(1);
      else if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') this.ui.radialConfirm();
      return;
    }
    if (this.ui.isModalOpen()) {
      const root = this.ui.ui.querySelector('.modal');
      const back = (e.code === 'Tab' && e.shiftKey) || e.code === 'ArrowUp' || e.code === 'ArrowLeft';
      if (e.code === 'Escape' || e.code === 'KeyP') { this.ui.closeModal(); this.audio.sfx('back'); }
      else if (e.code === 'Delete' && this._slotDeleteArm) this.deleteSlot(this._slotDeleteArm);
      else if ((e.code === 'ArrowLeft' || e.code === 'ArrowUp' || e.code === 'ArrowRight' || e.code === 'ArrowDown') && this.ui.adjustFocusedRange(back ? -1 : 1, root)) { e.preventDefault(); }
      else if (e.code === 'Tab' || e.code === 'ArrowUp' || e.code === 'ArrowDown' || e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); this.ui.moveUiFocus(root, back ? -1 : 1); }
      else if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') { if (this.ui.activateUiFocus(root)) e.preventDefault(); }
      return;
    }
    if (this.mode === 'title') {
      const tw = document.getElementById('title-screen');
      if (e.code === 'Tab' || e.code.startsWith('Arrow')) { e.preventDefault(); this.ui.moveUiFocus(tw, (e.code === 'Tab' && e.shiftKey) || e.code === 'ArrowUp' || e.code === 'ArrowLeft' ? -1 : 1); return; }
      if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') {
        e.preventDefault();
        if (this.ui.activateUiFocus(tw)) return;
        if (this.readSave()) { this.ui.hideTitle(); this.continueGame(); } else { this.ui.hideTitle(); this.newGame(); }
      }
      return;
    }
    if (this.mode !== 'play') return;
    const kc = this.state.settings.keys || DEFAULT_KEYS;
    if (matchesBinding(kc, 'jump', e.code)) { if (this.actor) this.actor.jumpQueued = true; }
    else if (matchesBinding(kc, 'dodge', e.code)) { if (this.actor) this.actor.dodgeQueued = true; }
    else if (matchesBinding(kc, 'interact', e.code)) this.interact();
    else if (matchesBinding(kc, 'lock', e.code)) this.toggleLock();
    else if (kc.spell1 === e.code) this.castSpellSlot(0);
    else if (kc.spell2 === e.code) this.castSpellSlot(1);
    else if (kc.potionRed === e.code) this.drinkPotion('red');
    else if (kc.potionBlue === e.code) this.drinkPotion('blue');
    else if (kc.potionGreen === e.code) this.drinkPotion('green');
    else if (e.code === 'KeyR') { this.ui.openRadial(); this.audio.sfx('ui'); }
    else if (e.code === 'KeyP' || e.code === 'Escape') this.openPause();
    else if (kc.fire === e.code) this.fireDown();
    else if (!e.repeat && matchesBinding(kc, 'melee', e.code)) this.meleeAttack();
  });
  window.addEventListener('keyup', (e) => { this.keys.delete(e.code); if (e.code === ((this.state.settings.keys || DEFAULT_KEYS).fire)) this.fireUp(); });
  window.addEventListener('blur', () => {
    this.keys.clear(); if (this.fireHeld) this.fireUp();
    if (this.ui.capturingKey) { this.ui.capturingKey = null; if (this.ui.modal) this.ui.renderModal(); }
  });
  let drag = null;
  this.canvas.addEventListener('pointerdown', (e) => {
    this.audio.unlock();
    if (this.mode !== 'play' || this.ui.isModalOpen() || this.ui.dialogueOpen || this.ui.radialOpen) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, button: e.button, touch: e.pointerType === 'touch' };
    try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
    if (e.button === 2) { this.meleeAttack(); return; }
    if (e.button === 0 || e.pointerType === 'touch') this.fireDown();
  });
  this.canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved > 4) { this.camYaw -= dx * 0.0062; this.camPitch = Math.max(0.5, Math.min(1.24, this.camPitch + dy * 0.0038)); this.manualCamT = 2.4; }
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null;
    if ((d.button === 0 || d.touch) && d.moved > 16) { this.fireHeld = false; this.chargeT = 0; } else if ((d.button === 0 || d.touch) && this.fireHeld) this.fireUp();
  };
  this.canvas.addEventListener('pointerup', endDrag); this.canvas.addEventListener('pointercancel', endDrag);
  this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  this.canvas.addEventListener('wheel', (e) => { if (this.mode !== 'play') return; e.preventDefault(); this.camDist = Math.max(5.8, Math.min(11.5, this.camDist + Math.sign(e.deltaY) * 0.6)); }, { passive: false });
};
F.onTouchButton = function (action, down) {
  this.audio.unlock();
  if (this.ui.dialogueOpen) { if (down && (action === 'interact' || action === 'jump' || action === 'fire')) this.ui.advanceDialogue(); return; }
  if (this.mode !== 'play') return;
  const a = this.actor;
  switch (action) {
    case 'jump': if (down && a) a.jumpQueued = true; break;
    case 'dodge': if (down && a) a.dodgeQueued = true; break;
    case 'interact': if (down) this.interact(); break;
    case 'spell1': if (down) this.castSpellSlot(0); break;
    case 'spell2': if (down) this.castSpellSlot(1); break;
    case 'radial': if (down) { if (this.ui.radialOpen) this.ui.closeRadial(); else { this.ui.openRadial(); this.audio.sfx('ui'); } } break;
    case 'fire': if (down) this.fireDown(); else this.fireUp(); break;
    case 'melee': if (down) this.meleeAttack(); break;
    case 'menu': if (down) { if (this.ui.isModalOpen()) this.ui.closeModal(); else this.openPause(); } break;
    case 'lock': if (down) this.toggleLock(); break;
    case 'potionR': if (down) this.drinkPotion('red'); break;
    case 'potionB': if (down) this.drinkPotion('blue'); break;
    case 'potionG': if (down) this.drinkPotion('green'); break;
    default: break;
  }
};
F.setTouchMove = function (x, y) { this.touchMove.x = x; this.touchMove.y = y; };
F.openPause = function () { this.audio.sfx('ui'); this.fireHeld = false; this.chargeT = 0; this.ui.openModal('pause', { tab: 'wishes' }); };
F.setKeyBinding = function (action, code) {
  const keys = this.state.settings.keys;
  const prev = keys[action];
  for (const [a] of KEY_ACTIONS) if (a !== action && keys[a] === code) keys[a] = prev;
  keys[action] = code; this.saveSettings();
  this.toast(`${keyActionLabel(action)} set to ${keyLabel(code)}.`, 'good', 2400);
};
F.updateInput = function (dt) {
  const k = this.keys, kc = this.state.settings.keys || DEFAULT_KEYS; let ix = 0, iy = 0;
  if (k.has(kc.left) || k.has('ArrowLeft')) ix -= 1; if (k.has(kc.right) || k.has('ArrowRight')) ix += 1;
  if (k.has(kc.up) || k.has('ArrowUp')) iy += 1; if (k.has(kc.down) || k.has('ArrowDown')) iy -= 1;
  ix += this.touchMove.x; iy -= this.touchMove.y;
  let pad = null; try { const gps = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of gps) if (g && g.connected) { pad = g; break; } } catch (e) { pad = null; }
  if (pad) {
    const dz = (v) => Math.abs(v) < 0.2 ? 0 : (v - Math.sign(v) * 0.2) / 0.8;
    ix += dz(pad.axes[0] || 0); iy -= dz(pad.axes[1] || 0);
    const rx = dz(pad.axes[2] || 0), ry = dz(pad.axes[3] || 0);
    const active = this.mode === 'play' && !this.ui.isModalOpen() && !this.ui.dialogueOpen && !this.ui.radialOpen && !this._entering;
    if (active && (rx || ry)) { this.camYaw -= rx * dt * 2.5; this.camPitch = Math.max(0.5, Math.min(1.24, this.camPitch + ry * dt * 1.7)); this.manualCamT = 2.4; }
    const btn = (i) => !!(pad.buttons[i] && (pad.buttons[i].pressed || pad.buttons[i].value > 0.35));
    const edge = (i) => btn(i) && !this.padPrev[i];
    if (this.ui.dialogueOpen) {
      const ds = this.ui.dialogueState;
      if (ds && ds.choicesShown) {
        if (edge(12) || edge(14)) this.ui.moveChoice(-1);
        else if (edge(13) || edge(15)) this.ui.moveChoice(1);
        else if (edge(0)) this.ui.advanceDialogue();
        else if (edge(1) && this.mode === 'cutscene') this.skipCutscene();
      } else if (edge(0)) this.ui.advanceDialogue(); else if (edge(1) && this.mode === 'cutscene') this.skipCutscene();
    }
    else if (this.ui.radialOpen) { if (edge(1) || edge(6)) { this.ui.closeRadial(); this.audio.sfx('back'); } else if (edge(3)) { this.state.activeSlot = 1 - this.state.activeSlot; this.ui.renderRadial(); } else if (edge(14)) this.ui.radialMove(-1); else if (edge(15)) this.ui.radialMove(1); else if (edge(0)) this.ui.radialConfirm(); }
    else if (this.ui.isModalOpen()) {
      const root = this.ui.ui.querySelector('.modal');
      if (edge(12) || edge(14)) this.ui.moveUiFocus(root, -1);
      else if (edge(13) || edge(15)) this.ui.moveUiFocus(root, 1);
      else if (edge(0)) { if (!this.ui.activateUiFocus(root)) this.ui.moveUiFocus(root, 1); }
      else if (edge(1)) { this.ui.closeModal(); this.audio.sfx('back'); }
    }
    else if (this.mode === 'title') {
      const tw = document.getElementById('title-screen');
      if (edge(12) || edge(14)) this.ui.moveUiFocus(tw, -1);
      else if (edge(13) || edge(15)) this.ui.moveUiFocus(tw, 1);
      else if (edge(0)) {
        if (!this.ui.activateUiFocus(tw)) {
          if (this.readSave()) { this.ui.hideTitle(); this.continueGame(); } else { this.ui.hideTitle(); this.newGame(); }
        }
      }
    }
    else if (this.mode === 'play' && !this._entering) {
      const a = this.actor;
      if (edge(0) && a) a.jumpQueued = true; if (edge(1) && a) a.dodgeQueued = true;
      if (edge(2)) this.interact(); if (edge(3)) this.castSpellSlot(0); if (edge(5)) this.castSpellSlot(1); if (edge(4)) this.toggleLock();
      if (edge(11)) this.meleeAttack();
      if (edge(6)) { this.ui.openRadial(); this.audio.sfx('ui'); } if (edge(9)) this.openPause();
      if (edge(12)) this.drinkPotion('red'); if (edge(13)) this.drinkPotion('blue'); if (edge(14)) this.drinkPotion('green');
      if (edge(15)) { this.state.activeSlot = 1 - this.state.activeSlot; this.toast(`Spell slot ${this.state.activeSlot + 1}`, '', 900); }
      if (btn(7) && !this.fireHeld) this.fireDown(); else if (!btn(7) && this.fireHeld) this.fireUp();
    }
    for (let i = 0; i < 16; i++) this.padPrev[i] = btn(i);
  }
  const len = Math.hypot(ix, iy); if (len > 1) { ix /= len; iy /= len; }
  this.moveVec.x = ix; this.moveVec.y = iy; this.pad = pad;
};

// ============================================================ MAIN LOOP & CAMERA
// Hit-stop: one owner, real-time deadline, overlapping hits never stack or speed the game up.
F.hitStop = function (duration = 0.06, slow = 0.05) {
  if (!this.state.settings.hitPause || duration <= 0) return;
  const now = performance.now(), until = now + duration * 1000;
  // One freeze at a time. A bigger event during a short freeze may extend it, never stack it.
  if (now < this._hitStopUntil) { if (until > this._hitStopUntil) this._hitStopUntil = until; return; }
  this._hitStopUntil = until; this._hitStopScale = slow;
};
F.hitStopScale = function (now) {
  if (this._hitStopUntil > 0 && now >= this._hitStopUntil) { this._hitStopUntil = 0; this._hitStopScale = 1; }
  return this._hitStopUntil > now ? this._hitStopScale : 1;
};
F.loop = function () {
  requestAnimationFrame(this.loop);
  const now = performance.now();
  const rawMs = this._lastFrame ? now - this._lastFrame : 16.7; this._lastFrame = now;
  const rawDt = Math.min(0.05, this.clock.getDelta());
  const dt = rawDt * this.hitStopScale(now); this.t += dt; const t = this.t;
  this.updateInput(rawDt);
  const paused = this.ui.isModalOpen() || this.ui.dialogueOpen || this.ui.radialOpen || document.hidden;
  if (this.mode === 'title') this.updateTitle(rawDt, t);
  else if (this.mode === 'play' && !this._entering && !paused) this.updatePlay(dt, t);
  if (this.sky) updateSky(this.sky, dt, t);
  if (this.clouds) updateClouds(this.clouds, dt, t);
  if (this.mode !== 'title' && this.actor) this.updateCamera(rawDt, paused);
  this.updateLightsRig(dt);
  this.updateLightBudget(dt);
  if (this.retroPass) this.retroPass.uniforms.uTime.value = t;
  // A journal, map or settings sheet covers the world. Pause 3D drawing behind it so weak PCs stay responsive.
  if (!this.ui.isModalOpen()) {
    this.monitorPerformance(rawMs, now);
    this.composer.render();
  } else if (this._perf) {
    this._perf.warmUntil = Math.max(this._perf.warmUntil, now + 700); this._perf.sum = 0; this._perf.n = 0;
  }
};
F.monitorPerformance = function (rawMs, now) {
  const p = this._perf; if (!p || this._contextLost) return;
  // Never judge hardware during scene builds, cutscenes, dialogue or menus; only steady play and the title.
  if (this.mode === 'boot' || document.hidden || this._entering || this.ui.radialOpen || this.ui.dialogueOpen || this.ui.isModalOpen() || (this.mode !== 'play' && this.mode !== 'title')) { p.sum = 0; p.n = 0; return; }
  if (rawMs > 160) {
    // One long frame is usually a shader or texture upload. Ignore it once; repeated long frames mean real lag.
    if (!p.lastHitch || now - p.lastHitch > 2500) {
      p.lastHitch = now; p.warmUntil = Math.max(p.warmUntil, now + 900); p.sum = 0; p.n = 0; return;
    }
    rawMs = 160;
  }
  if (now < p.warmUntil) return;
  p.sum += rawMs; p.n++;
  // Require a long, steady window so one scene load or shader compile cannot force a downgrade.
  if (p.n < 24 || p.sum < 2000) return;
  const avg = p.sum / p.n; p.sum = 0; p.n = 0;
  if (this.graphicsSetting() !== 'auto' || (1000 / avg) >= 44) return;
  if (this._autoTier === 'high') this.dropAutoTier('balanced');
  else if (this._autoTier === 'balanced') this.dropAutoTier('low');
};
F.updateLightsRig = function () {
  const tgt = this.mode === 'title' ? { x: 0, y: 2, z: -1.5 } : this.actor ? { x: this.actor.x, y: this.actor.y, z: this.actor.z } : { x: 0, y: 0, z: 0 };
  this.sun.position.set(tgt.x + 9, tgt.y + 17, tgt.z + 7); this.sun.target.position.set(tgt.x, tgt.y, tgt.z);
  this.rimA.position.set(tgt.x - 5.5, tgt.y + 3.6, tgt.z - 5.0); this.rimB.position.set(tgt.x + 5.5, tgt.y + 3.0, tgt.z - 5.0);
  if (this.scene.fog && this.worldMeta && this.worldMeta.palette) this.scene.fog.density = this.worldMeta.palette.fogDensity ?? 0.012;
};
F.updateCamera = function (dt, paused) {
  const a = this.actor, cam = this.camera;
  const look = this._tmpAim, tmp = this._tmpLook;
  let roll = 0;
  if (this.cutsceneCam) {
    const k = 1 - Math.exp(-dt * 3.4);
    cam.position.lerp(this._tmpPos.set(this.cutsceneCam.pos[0], this.cutsceneCam.pos[1], this.cutsceneCam.pos[2]), k);
    const l = this.cutsceneCam.look || [a.x, a.y + 1.4, a.z];
    tmp.set(l[0], l[1], l[2]);
    if (!this._camLook) this._camLook = tmp.clone(); else this._camLook.lerp(tmp, k);
    look.copy(this._camLook);
  } else {
    this._camLook = null;
    if (this.manualCamT > 0) this.manualCamT -= dt;
    // Look-ahead: lead the camera a little toward where Pip moves or aims, eased so turns do not whip.
    let lx = 0, lz = 0;
    if (this.mode === 'play' && !paused) {
      const mv = this.moveVec, ml = Math.hypot(mv.x, mv.y);
      if (ml > 0.1) { const cy = this.camYaw; lx = Math.cos(cy) * mv.x - Math.sin(cy) * mv.y; lz = -Math.sin(cy) * mv.x - Math.cos(cy) * mv.y; }
      else if (this.fireHeld || a.castT > 0.15) { const d = this.aimDir(); lx = d.x; lz = d.z; }
    }
    const leadK = 1 - Math.exp(-dt * 3.2);
    this._camLead.x += (lx * 0.85 - this._camLead.x) * leadK;
    this._camLead.z += (lz * 0.85 - this._camLead.z) * leadK;
    const leadX = this._camLead.x, leadZ = this._camLead.z;
    const look0 = tmp.set(a.x + leadX * 0.5, a.y + 1.5, a.z + leadZ * 0.5);
    const horiz = Math.cos(this.camPitch) * this.camDist, vert = Math.sin(this.camPitch) * this.camDist;
    const desired = this._tmpDesired.set(a.x + leadX + Math.sin(this.camYaw) * horiz, a.y + 1.1 + vert, a.z + leadZ + Math.cos(this.camYaw) * horiz);
    const gy = this.groundY(a.x, a.z, a.y + 0.5); if (desired.y < (gy ?? a.y) + 0.9) desired.y = (gy ?? a.y) + 0.9;
    cam.position.lerp(desired, 1 - Math.exp(-dt * 7.5));
    if (!this._lookSm) this._lookSm = look0.clone(); else this._lookSm.lerp(look0, 1 - Math.exp(-dt * 10));
    look.copy(this._lookSm);
  }
  // Trauma-based shake: summed sines under a decaying value, so it wobbles instead of buzzing.
  if (this.shake > 0.001) {
    this._shakeT += dt * 30;
    const s = this.shake * this.shake;
    cam.position.x += Math.sin(this._shakeT * 1.7) * 0.8 * s;
    cam.position.y += Math.sin(this._shakeT * 2.3) * 0.55 * s;
    roll = Math.sin(this._shakeT * 1.1) * 0.03 * s;
    this.shake = Math.max(0, this.shake - dt * 1.5);
  } else this.shake = 0;
  cam.lookAt(look);
  if (roll) cam.rotateZ(roll);
};
Object.assign(Game.prototype, F);
