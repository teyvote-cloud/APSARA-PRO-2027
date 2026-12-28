import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ChibiApsaraDollRig } from "../three/buildChibiApsaraDoll";
import { buildChibiDollById } from "../three/buildChibiCompanionDolls";
import { attachDollEmotionRig, type DollEmotionRig } from "../three/attachDollEmotionRig";
import {
  DOLL_CHARACTER_CATALOG,
  DOLL_CHARACTER_IDS,
  clampDollPosition,
  computeDollPose,
  computeSpeechEnvelope,
  createInitialDollState,
  createLogoSleepController,
  getLogoDoorVisualState,
  pickDollIndexForSpeaker,
  stepDollState,
  stepLogoSleepController,
  type ButtonTargetRect,
  type DollCharacterId,
  type DollDialogueSnapshot,
  type DollEmotionSelection,
  type DollMotionState,
  type DollPeerContext,
  type DollPlayStyle,
  type LogoDoorVisualState,
} from "../utils/roamingDollState";
import { loadClickSoundSettings } from "../utils/uiClickSound";
import {
  REST_MOUTH_SHAPE,
  computeSyntheticSpeechEnvelopeSample,
  mapEnvelopeToMouthShape,
  type SpeechEnvelopeSample,
  type SpeechMouthShape,
} from "../utils/speechViseme";

interface RoamingDoll3DProps {
  enabled: boolean;
  activeCharacterIds?: readonly DollCharacterId[];
  playStyle?: DollPlayStyle;
  emotionMode?: DollEmotionSelection;
  getDialogueSnapshot?: () => DollDialogueSnapshot | null;
}

interface SparkleParticle {
  mesh: THREE.Mesh;
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  spinSpeed: number;
}

interface ActiveDollInstance {
  id: DollCharacterId;
  rig: ChibiApsaraDollRig;
  emotionRig: DollEmotionRig;
  state: DollMotionState;
  scale: number;
  speedMultiplier: number;
  boopFreqHz: number;
}

const BUTTON_SCAN_INTERVAL_SEC = 1.15;
const SPARKLE_POOL_SIZE = 42;
const MAX_SOFTWARE_TICK_DELAY_MS = 65;

const CHARACTER_BOOP_FREQ: Record<DollCharacterId, number> = {
  apsara: 540,
  hanuman: 420,
  lotus: 660,
  elephant: 330,
  khmer_woman: 590,
  khmer_man: 380,
  khmer_elder: 295,
  khmer_kid: 740,
  khmer_krama_man: 405,
  khmer_grandma: 350,
  khmer_krama_boy: 710,
  golden_khmer_boy: 690,
  chinese_man: 410,
  chinese_woman: 615,
  chinese_elder: 285,
  chinese_kid: 755,
  khmer_ghost_woman: 545,
  cn_male_baby_8m: 820,
  cn_male_boy_5y: 745,
  cn_male_teen_14y: 520,
  cn_male_young_23y: 425,
  cn_male_adult_38y: 385,
  cn_male_mid_54y: 345,
  cn_male_senior_69y: 295,
  cn_male_elder_83y: 255,
  cn_female_baby_8m: 860,
  cn_female_girl_5y: 790,
  cn_female_teen_14y: 660,
  cn_female_young_22y: 615,
  cn_female_adult_38y: 545,
  cn_female_mid_54y: 475,
  cn_female_senior_68y: 405,
  cn_female_elder_83y: 340,
  kh_female_baby_8m: 855,
  kh_female_girl_5y: 785,
  kh_female_teen_14y: 655,
  kh_female_teen_15y: 645,
  kh_female_young_22y: 610,
  kh_female_adult_38y: 540,
  kh_female_mid_54y: 470,
  kh_female_senior_68y: 400,
  kh_female_elder_83y: 335,
  kh_male_baby_8m: 815,
  kh_male_boy_5y: 740,
  kh_male_teen_14y: 515,
  kh_male_teen_15y: 495,
  kh_male_young_23y: 420,
  kh_male_adult_38y: 380,
  kh_male_mid_54y: 340,
  kh_male_senior_69y: 290,
  kh_male_elder_83y: 250,
  japanese_man: 430,
  japanese_woman: 635,
  japanese_elder: 270,
  japanese_kid: 785,
  jp_male_baby_8m: 825,
  jp_male_boy_5y: 750,
  jp_male_teen_14y: 525,
  jp_male_young_23y: 430,
  jp_male_adult_38y: 390,
  jp_male_mid_54y: 350,
  jp_male_senior_69y: 298,
  jp_male_elder_83y: 252,
  jp_female_baby_8m: 865,
  jp_female_girl_5y: 795,
  jp_female_teen_14y: 665,
  jp_female_young_22y: 620,
  jp_female_adult_38y: 550,
  jp_female_mid_54y: 480,
  jp_female_senior_68y: 410,
  jp_female_elder_83y: 345,
  japanese_yurei: 585,
  kr_male_baby_8m: 830,
  kr_male_boy_5y: 755,
  kr_male_teen_14y: 530,
  kr_male_young_23y: 435,
  kr_male_adult_38y: 395,
  kr_male_mid_54y: 355,
  kr_male_senior_69y: 300,
  kr_male_elder_83y: 254,
  kr_female_baby_8m: 870,
  kr_female_girl_5y: 800,
  kr_female_teen_14y: 670,
  kr_female_young_22y: 625,
  kr_female_adult_38y: 555,
  kr_female_mid_54y: 485,
  kr_female_senior_68y: 415,
  kr_female_elder_83y: 348,
  indian_man: 395,
  indian_woman: 605,
  indian_elder: 260,
  indian_kid: 765,
  in_male_baby_8m: 825,
  in_male_boy_5y: 750,
  in_male_teen_14y: 525,
  in_male_young_23y: 430,
  in_male_adult_38y: 390,
  in_male_mid_54y: 350,
  in_male_senior_69y: 295,
  in_male_elder_83y: 252,
  in_female_baby_8m: 865,
  in_female_girl_5y: 795,
  in_female_teen_14y: 665,
  in_female_young_22y: 620,
  in_female_adult_38y: 550,
  in_female_mid_54y: 480,
  in_female_senior_68y: 410,
  in_female_elder_83y: 342,
  th_male_baby_8m: 830,
  th_male_boy_5y: 755,
  th_male_teen_14y: 530,
  th_male_young_23y: 435,
  th_male_adult_38y: 392,
  th_male_mid_54y: 352,
  th_male_senior_69y: 298,
  th_male_elder_83y: 254,
  th_female_baby_8m: 870,
  th_female_girl_5y: 800,
  th_female_teen_14y: 670,
  th_female_young_22y: 625,
  th_female_adult_38y: 555,
  th_female_mid_54y: 482,
  th_female_senior_68y: 412,
  th_female_elder_83y: 345,
  vn_male_baby_8m: 828,
  vn_male_boy_5y: 752,
  vn_male_teen_14y: 528,
  vn_male_young_23y: 432,
  vn_male_adult_38y: 390,
  vn_male_mid_54y: 350,
  vn_male_senior_69y: 296,
  vn_male_elder_83y: 253,
  vn_female_baby_8m: 868,
  vn_female_girl_5y: 798,
  vn_female_teen_14y: 668,
  vn_female_young_22y: 622,
  vn_female_adult_38y: 552,
  vn_female_mid_54y: 480,
  vn_female_senior_68y: 410,
  vn_female_elder_83y: 344,
  ph_male_baby_8m: 826,
  ph_male_boy_5y: 748,
  ph_male_teen_14y: 525,
  ph_male_young_23y: 428,
  ph_male_adult_38y: 386,
  ph_male_mid_54y: 346,
  ph_male_senior_69y: 294,
  ph_male_elder_83y: 251,
  ph_female_baby_8m: 864,
  ph_female_girl_5y: 794,
  ph_female_teen_14y: 664,
  ph_female_young_22y: 618,
  ph_female_adult_38y: 548,
  ph_female_mid_54y: 478,
  ph_female_senior_68y: 408,
  ph_female_elder_83y: 342,
  my_male_baby_8m: 824,
  my_male_boy_5y: 745,
  my_male_teen_14y: 522,
  my_male_young_23y: 425,
  my_male_adult_38y: 384,
  my_male_mid_54y: 344,
  my_male_senior_69y: 292,
  my_male_elder_83y: 249,
  my_female_baby_8m: 862,
  my_female_girl_5y: 792,
  my_female_teen_14y: 662,
  my_female_young_22y: 616,
  my_female_adult_38y: 546,
  my_female_mid_54y: 476,
  my_female_senior_68y: 406,
  my_female_elder_83y: 340,
  en_male_baby_8m: 820,
  en_male_boy_5y: 742,
  en_male_teen_14y: 518,
  en_male_young_23y: 422,
  en_male_adult_38y: 380,
  en_male_mid_54y: 340,
  en_male_senior_69y: 288,
  en_male_elder_83y: 246,
  en_female_baby_8m: 858,
  en_female_girl_5y: 790,
  en_female_teen_14y: 658,
  en_female_young_22y: 612,
  en_female_adult_38y: 542,
  en_female_mid_54y: 472,
  en_female_senior_68y: 402,
  en_female_elder_83y: 338,
  fr_male_baby_8m: 824,
  fr_male_boy_5y: 746,
  fr_male_teen_14y: 522,
  fr_male_young_23y: 426,
  fr_male_adult_38y: 382,
  fr_male_mid_54y: 342,
  fr_male_senior_69y: 290,
  fr_male_elder_83y: 248,
  fr_female_baby_8m: 862,
  fr_female_girl_5y: 794,
  fr_female_teen_14y: 660,
  fr_female_young_22y: 614,
  fr_female_adult_38y: 544,
  fr_female_mid_54y: 474,
  fr_female_senior_68y: 404,
  fr_female_elder_83y: 342,
  ru_male_baby_8m: 816,
  ru_male_boy_5y: 738,
  ru_male_teen_14y: 514,
  ru_male_young_23y: 416,
  ru_male_adult_38y: 372,
  ru_male_mid_54y: 332,
  ru_male_senior_69y: 282,
  ru_male_elder_83y: 242,
  ru_female_baby_8m: 854,
  ru_female_girl_5y: 786,
  ru_female_teen_14y: 652,
  ru_female_young_22y: 608,
  ru_female_adult_38y: 538,
  ru_female_mid_54y: 468,
  ru_female_senior_68y: 398,
  ru_female_elder_83y: 336,
  us_male_baby_8m: 814,
  us_male_boy_5y: 734,
  us_male_teen_14y: 512,
  us_male_young_23y: 414,
  us_male_adult_38y: 370,
  us_male_mid_54y: 330,
  us_male_senior_69y: 280,
  us_male_elder_83y: 240,
  us_female_baby_8m: 852,
  us_female_girl_5y: 782,
  us_female_teen_14y: 650,
  us_female_young_22y: 604,
  us_female_adult_38y: 536,
  us_female_mid_54y: 466,
  us_female_senior_68y: 396,
  us_female_elder_83y: 334,
  mn_male_baby_8m: 812,
  mn_male_boy_5y: 732,
  mn_male_teen_14y: 508,
  mn_male_young_23y: 410,
  mn_male_adult_38y: 366,
  mn_male_mid_54y: 326,
  mn_male_senior_69y: 276,
  mn_male_elder_83y: 238,
  mn_female_baby_8m: 850,
  mn_female_girl_5y: 780,
  mn_female_teen_14y: 646,
  mn_female_young_22y: 600,
  mn_female_adult_38y: 532,
  mn_female_mid_54y: 462,
  mn_female_senior_68y: 394,
  mn_female_elder_83y: 332,
};

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) {
      const rendererName = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "");
      return /swiftshader|llvmpipe|software|mesa offscreen|subzero/i.test(rendererName);
    }
    const baseRenderer = String(gl.getParameter(gl.RENDERER) || "");
    return /swiftshader|llvmpipe|software/i.test(baseRenderer);
  } catch {
    return false;
  }
}

let sharedBoopAudioCtx: AudioContext | null = null;

function playPlayfulBoopSound(baseFreqHz: number): void {
  try {
    const settings = loadClickSoundSettings();
    if (!settings.enabled) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedBoopAudioCtx) {
      sharedBoopAudioCtx = new AudioCtx();
    }
    const ctx = sharedBoopAudioCtx;
    if (ctx.state !== "running") {
      return;
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(baseFreqHz, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreqHz * 1.62, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(baseFreqHz * 0.78, now + 0.14);

    const peak = Math.min(0.11, Math.max(0.02, settings.volume * 0.095));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.155);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.165);
  } catch {
    // Ignore audio errors silently
  }
}

export const RoamingDoll3D: React.FC<RoamingDoll3DProps> = ({
  enabled,
  activeCharacterIds = DOLL_CHARACTER_IDS,
  playStyle = "roam",
  emotionMode = "auto",
  getDialogueSnapshot,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playStyleRef = useRef<DollPlayStyle>(playStyle);
  const emotionModeRef = useRef<DollEmotionSelection>(emotionMode);
  const dialogueSnapshotFnRef = useRef<RoamingDoll3DProps["getDialogueSnapshot"]>(getDialogueSnapshot);
  useEffect(() => {
    playStyleRef.current = playStyle;
  }, [playStyle]);
  useEffect(() => {
    emotionModeRef.current = emotionMode;
  }, [emotionMode]);
  useEffect(() => {
    dialogueSnapshotFnRef.current = getDialogueSnapshot;
  }, [getDialogueSnapshot]);
  const idsKey = useMemo(() => {
    const unique = Array.from(new Set(activeCharacterIds)).filter((id) => id in DOLL_CHARACTER_CATALOG);
    return unique.join(",");
  }, [activeCharacterIds]);

  useEffect(() => {
    if (!enabled || !idsKey) return;
    const container = mountRef.current;
    if (!container) return;

    const selectedIds = idsKey.split(",") as DollCharacterId[];
    let viewW = Math.max(320, window.innerWidth);
    let viewH = Math.max(240, window.innerHeight);

    const probeCanvas = document.createElement("canvas");
    const probeGl =
      probeCanvas.getContext("webgl2", { alpha: true }) ||
      probeCanvas.getContext("webgl", { alpha: true });
    if (!probeGl) {
      return;
    }
    const isSoftwareGl = detectSoftwareWebGL(probeGl);
    probeGl.getExtension("WEBGL_lose_context")?.loseContext();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        premultipliedAlpha: false,
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(viewW, viewH, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.pointerEvents = "none";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    const camera = new THREE.OrthographicCamera(0, viewW, 0, -viewH, -500, 500);
    camera.position.set(0, 0, 220);
    camera.lookAt(0, 0, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.58;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xcfe4ff, 0x2c1d18, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe7c2, 1.95);
    keyLight.position.set(viewW * 0.8, 360, 280);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.9);
    rimLight.position.set(-220, 140, -120);
    scene.add(rimLight);

    const maxAnisotropy = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();

    // Instantiate all active 3D Khmer chibi dolls inside one shared WebGL scene
    const dolls: ActiveDollInstance[] = selectedIds.map((id, idx) => {
      const cfg = DOLL_CHARACTER_CATALOG[id];
      const rig = buildChibiDollById(id, maxAnisotropy);
      const emotionRig = attachDollEmotionRig(rig, id);
      rig.root.scale.setScalar(cfg.worldScale);
      scene.add(rig.root);

      const state = createInitialDollState(viewW, viewH, {
        startXRatio: cfg.startXRatio,
        startYRatio: cfg.startYRatio,
        initialGesture: cfg.initialGesture,
        initialBehaviorTimer: cfg.initialBehaviorTimer + idx * 0.15,
        initialPhase: cfg.initialPhase,
        initialEmotion: emotionModeRef.current === "auto" ? undefined : emotionModeRef.current,
      });

      return {
        id,
        rig,
        emotionRig,
        state,
        scale: cfg.worldScale,
        speedMultiplier: cfg.speedMultiplier,
        boopFreqHz: CHARACTER_BOOP_FREQ[id],
      };
    });

    // Pre-allocated 3D sparkle burst pool (zero allocations during animation loop)
    const sparkleGeo = new THREE.OctahedronGeometry(7, 0);
    const sparkleColors = [0xfde047, 0x34d399, 0x38bdf8, 0xf472b6, 0xf59e0b];
    const sparkleMats = sparkleColors.map(
      (hex) =>
        new THREE.MeshBasicMaterial({
          color: hex,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
        })
    );
    const sparklePool: SparkleParticle[] = [];
    for (let i = 0; i < SPARKLE_POOL_SIZE; i += 1) {
      const mat = sparkleMats[i % sparkleMats.length];
      const mesh = new THREE.Mesh(sparkleGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      sparklePool.push({
        mesh,
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.55,
        spinSpeed: 8,
      });
    }

    const triggerSparkles = (screenX: number, screenY: number): void => {
      let spawned = 0;
      for (let i = 0; i < sparklePool.length && spawned < 8; i += 1) {
        const sp = sparklePool[i];
        if (sp.active) continue;
        const angle = (spawned / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const speed = 70 + Math.random() * 110;
        sp.active = true;
        sp.x = screenX;
        sp.y = -screenY;
        sp.z = 75;
        sp.vx = Math.cos(angle) * speed;
        sp.vy = Math.sin(angle) * speed + 45;
        sp.vz = (Math.random() - 0.5) * 28;
        sp.life = 0;
        sp.maxLife = 0.42 + Math.random() * 0.25;
        sp.spinSpeed = 6 + Math.random() * 8;
        sp.mesh.visible = true;
        sp.mesh.position.set(sp.x, sp.y, sp.z);
        sp.mesh.scale.setScalar(0.9 + Math.random() * 0.45);
        spawned += 1;
      }
    };

    const elementKeyMap = new WeakMap<HTMLElement, string>();
    const activeElements = new Map<string, HTMLElement>();
    const pendingBounceTimers = new Set<number>();
    let nextElementId = 1;
    let cachedRects: ButtonTargetRect[] = [];
    let scanTimer = 0;

    const scanVisibleButtons = (): void => {
      activeElements.clear();
      const found: ButtonTargetRect[] = [];
      const nodes = document.querySelectorAll<HTMLElement>("button, [role='button'], a[href]");
      for (let i = 0; i < nodes.length; i += 1) {
        const el = nodes[i];
        if (!el || el.closest("[data-testid='roaming-doll-3d']")) continue;
        if ((el as HTMLButtonElement).disabled || el.getAttribute("aria-disabled") === "true") {
          continue;
        }
        if (el.getAttribute("aria-hidden") === "true") continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 22 || rect.height < 18) continue;
        if (rect.width > viewW * 0.55 || rect.height > viewH * 0.35) continue;
        if (rect.bottom < 0 || rect.top > viewH || rect.right < 0 || rect.left > viewW) {
          continue;
        }
        const style = window.getComputedStyle(el);
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          Number.parseFloat(style.opacity || "1") < 0.15
        ) {
          continue;
        }
        let key = elementKeyMap.get(el);
        if (!key) {
          key = `btn-${nextElementId}`;
          nextElementId += 1;
          elementKeyMap.set(el, key);
        }
        activeElements.set(key, el);
        found.push({
          key,
          label:
            el.getAttribute("aria-label") ||
            el.getAttribute("title") ||
            (el.textContent || "").trim().slice(0, 28) ||
            "button",
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        });
      }
      cachedRects = found;
    };

    const pulseButtonElement = (key: string): void => {
      const el = activeElements.get(key);
      if (!el || !el.isConnected) return;
      // Visual spring bounce only — never call real .click()
      el.classList.remove("doll-bonked-btn");
      void el.offsetWidth;
      el.classList.add("doll-bonked-btn");
      const timerId = window.setTimeout(() => {
        pendingBounceTimers.delete(timerId);
        el.classList.remove("doll-bonked-btn");
      }, 480);
      pendingBounceTimers.add(timerId);
    };

    scanVisibleButtons();

    let disposed = false;
    let rafId = 0;
    let timeoutId = 0;
    let lastTimeMs = performance.now();
    let lastAttrSyncMs = 0;
    let lastAttrBonks = -1;
    let totalTopBonks = 0;
    let gatherTimer = 0;
    let idleChatTurnIdx = 0;
    let idleChatTurnTimer = 3.2;
    let lastSpeakerIdLabel = "";
    let logoCtrl = createLogoSleepController(9.0, 10.5);
    let prevStyle: DollPlayStyle = playStyleRef.current;
    let lastLogoDoorState: LogoDoorVisualState = "closed";
    let lastActiveVisemeLabel = "rest";
    let lastActiveMouthOpen = 0;
    const mouthShapesByDoll: SpeechMouthShape[] = dolls.map(() => REST_MOUTH_SHAPE);
    let logoCoords = { x: 52, y: 48 };
    const gatherCenter = { x: viewW * 0.5, y: viewH * 0.56 };
    const reservedKeysBuffer: string[] = [];
    const peerCtx: DollPeerContext = {
      index: 0,
      count: dolls.length,
      gatherCenter,
    };

    const syncLogoDoorDom = (stateVal: LogoDoorVisualState): void => {
      if (stateVal === lastLogoDoorState) return;
      lastLogoDoorState = stateVal;
      const logoEl = document.querySelector<HTMLElement>(".apsara-logo-popout");
      if (logoEl) {
        logoEl.dataset.logoDoor = stateVal;
      }
    };

    const refreshLogoCoords = (): void => {
      const logoEl = document.querySelector<HTMLElement>(".apsara-logo-popout");
      if (!logoEl) return;
      const rect = logoEl.getBoundingClientRect();
      if (rect.width > 8 && rect.height > 8) {
        logoCoords = {
          x: rect.left + rect.width * 0.5,
          y: rect.top + rect.height * 0.5,
        };
      }
    };
    refreshLogoCoords();

    const applyPoseAndRender = (nowMs: number, dt: number): void => {
      const currentStyle = playStyleRef.current;
      if (currentStyle !== prevStyle) {
        if (currentStyle === "logo_sleep") {
          logoCtrl = createLogoSleepController(9.0, 10.5);
          refreshLogoCoords();
        } else if (prevStyle === "logo_sleep") {
          syncLogoDoorDom("closed");
        }
        prevStyle = currentStyle;
      }

      scanTimer -= dt;
      if (scanTimer <= 0) {
        scanVisibleButtons();
        refreshLogoCoords();
        scanTimer = BUTTON_SCAN_INTERVAL_SEC;
      }

      if (currentStyle === "gather") {
        gatherTimer -= dt;
        if (gatherTimer <= 0) {
          gatherTimer = 8.5;
          gatherCenter.x = viewW * (0.34 + Math.random() * 0.32);
          gatherCenter.y = viewH * (0.44 + Math.random() * 0.24);
        }
      }

      if (currentStyle === "logo_sleep") {
        logoCtrl = stepLogoSleepController(logoCtrl, dt, dolls.length);
        syncLogoDoorDom(getLogoDoorVisualState(logoCtrl.phase));
      } else if (lastLogoDoorState !== "closed") {
        syncLogoDoorDom("closed");
      }

      // Resolve live speaker & energy for dialogue mode (real audio cues when playing, polite turn-taking when idle)
      let activeSpeakerIdx = -1;
      let activeSpeechEnergy = 0;
      let activeSpeechEnv: SpeechEnvelopeSample | null = null;
      let activeSnapMouthShape: SpeechMouthShape | null = null;
      let isAudioActive = false;
      if (currentStyle === "dialogue") {
        const snap = dialogueSnapshotFnRef.current?.() ?? null;
        if (snap && snap.isPlaying && snap.isSpeaking) {
          isAudioActive = true;
          activeSpeakerIdx = pickDollIndexForSpeaker(snap.speakerName, selectedIds, snap.speakerKey);
          activeSpeechEnergy = snap.energy;
          activeSpeechEnv = snap.envelope ?? null;
          activeSnapMouthShape = snap.mouthShape ?? null;
        } else {
          idleChatTurnTimer -= dt;
          if (idleChatTurnTimer <= 0) {
            idleChatTurnTimer = 3.0 + Math.random() * 1.4;
            idleChatTurnIdx = (idleChatTurnIdx + 1) % Math.max(1, dolls.length);
          }
          activeSpeakerIdx = idleChatTurnIdx % Math.max(1, dolls.length);
          activeSpeechEnv = computeSyntheticSpeechEnvelopeSample(nowMs * 0.001, activeSpeakerIdx * 1.3);
          activeSpeechEnergy = activeSpeechEnv.active
            ? activeSpeechEnv.energy
            : computeSpeechEnvelope(nowMs * 0.001, activeSpeakerIdx * 1.3);
        }
        lastSpeakerIdLabel = dolls[activeSpeakerIdx]?.id ?? "";
      } else {
        lastSpeakerIdLabel = "";
      }

      const speakerDoll = activeSpeakerIdx >= 0 ? dolls[activeSpeakerIdx] : undefined;

      let totalBonks = 0;
      lastActiveVisemeLabel = "rest";
      lastActiveMouthOpen = 0;
      for (let i = 0; i < dolls.length; i += 1) {
        const doll = dolls[i];
        reservedKeysBuffer.length = 0;
        for (let j = 0; j < dolls.length; j += 1) {
          if (i === j) continue;
          const tk = dolls[j].state.targetButton?.key;
          if (tk) reservedKeysBuffer.push(tk);
        }

        // Pair rivals cleanly for play_fight (0<->1, 2<->3)
        const rivalIdx = dolls.length >= 2 ? (i % 2 === 0 ? Math.min(dolls.length - 1, i + 1) : i - 1) : -1;
        peerCtx.index = i;
        peerCtx.count = dolls.length;
        peerCtx.speakerIndex = activeSpeakerIdx;
        peerCtx.speakerX = speakerDoll?.state.x;
        peerCtx.speakerY = speakerDoll?.state.y;
        peerCtx.peerEmotion =
          speakerDoll && activeSpeakerIdx !== i
            ? speakerDoll.state.emotion
            : rivalIdx >= 0 && rivalIdx !== i
              ? dolls[rivalIdx].state.emotion
              : undefined;
        peerCtx.speechEnergy = i === activeSpeakerIdx ? activeSpeechEnergy : 0;
        peerCtx.isAudioActive = isAudioActive;
        peerCtx.logoDoor =
          currentStyle === "logo_sleep"
            ? {
                x: logoCoords.x,
                y: logoCoords.y,
                phase: logoCtrl.phase,
                phaseElapsed: logoCtrl.timer,
              }
            : undefined;
        if (rivalIdx >= 0 && rivalIdx !== i) {
          peerCtx.rivalX = dolls[rivalIdx].state.x;
          peerCtx.rivalY = dolls[rivalIdx].state.y;
        } else {
          peerCtx.rivalX = undefined;
          peerCtx.rivalY = undefined;
        }

        const stepped = stepDollState(
          doll.state,
          dt * doll.speedMultiplier,
          cachedRects,
          viewW,
          viewH,
          Math.random,
          reservedKeysBuffer,
          currentStyle,
          peerCtx,
          emotionModeRef.current
        );
        doll.state = stepped.state;
        totalBonks += doll.state.totalBonks;

        if (stepped.bonkEvent) {
          pulseButtonElement(stepped.bonkEvent.key);
          triggerSparkles(stepped.bonkEvent.x, stepped.bonkEvent.y);
          playPlayfulBoopSound(doll.boopFreqHz);
          if (stepped.bonkEvent.y < 76) {
            totalTopBonks += 1;
          }
        }
        if (stepped.sparkleEvent) {
          triggerSparkles(stepped.sparkleEvent.x, stepped.sparkleEvent.y);
          if (stepped.sparkleEvent.kind === "clash") {
            playPlayfulBoopSound(doll.boopFreqHz * 1.15);
          }
        }

        const pose = computeDollPose(doll.state);
        // Subtle depth layering by index so overlapping dolls never Z-fight
        const zLayer = (i - dolls.length * 0.5) * 28;
        const visScale = Math.max(0.01, doll.state.doorScale);
        doll.rig.root.visible = doll.state.doorScale > 0.03;
        doll.rig.root.scale.setScalar(doll.scale * visScale);
        doll.rig.root.position.set(doll.state.x, -doll.state.y, zLayer);

        doll.rig.bodyPivot.position.y =
          0.42 + pose.bodyOffsetY + doll.state.airY / doll.scale;
        doll.rig.bodyPivot.rotation.set(pose.bodyTiltX, pose.bodyRotY, pose.bodyTiltZ);
        doll.rig.bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);

        doll.rig.headPivot.rotation.set(pose.headTiltX, pose.headRotY, pose.headTiltZ);

        doll.rig.leftArmPivot.rotation.set(pose.leftArmX, 0, pose.leftArmZ);
        doll.rig.rightArmPivot.rotation.set(pose.rightArmX, 0, pose.rightArmZ);
        doll.rig.hammerPivot.rotation.x = pose.hammerSwing;

        doll.rig.leftLegPivot.rotation.x = pose.leftLegX;
        doll.rig.rightLegPivot.rotation.x = pose.rightLegX;

        doll.rig.leftRibbonPivot.rotation.z = pose.leftRibbonZ;
        doll.rig.rightRibbonPivot.rotation.z = pose.rightRibbonZ;

        // Drive articulated viseme mouth shape from live ApsaraVox speech envelope (or deterministic idle syllable fallback)
        const prevMouthShape = mouthShapesByDoll[i] ?? REST_MOUTH_SHAPE;
        let nextMouthShape: SpeechMouthShape;
        if (currentStyle === "dialogue" && i === activeSpeakerIdx) {
          nextMouthShape =
            activeSnapMouthShape ??
            mapEnvelopeToMouthShape(
              activeSpeechEnv ?? computeSyntheticSpeechEnvelopeSample(nowMs * 0.001, i * 1.3),
              prevMouthShape,
              dt
            );
          pose.mouthShape = nextMouthShape;
          pose.mouthOpen = Math.max(pose.mouthOpen, nextMouthShape.open);
        } else {
          nextMouthShape = mapEnvelopeToMouthShape(
            { energy: 0, lowBand: 0, midBand: 0, highBand: 0, centroid: 0, active: false },
            prevMouthShape,
            dt
          );
          if (nextMouthShape.open > 0.02) {
            pose.mouthShape = nextMouthShape;
          }
        }
        mouthShapesByDoll[i] = nextMouthShape;
        const reportedOpen = pose.mouthShape?.open ?? pose.mouthOpen;
        if (reportedOpen >= lastActiveMouthOpen) {
          lastActiveMouthOpen = reportedOpen;
          lastActiveVisemeLabel = pose.mouthShape?.viseme ?? (reportedOpen > 0.06 ? "soft_open" : "rest");
        }

        // Playful baby elephant trunk lip-sync when talking (emotion rig layers moods smoothly)
        if (doll.rig.trunkPivot && pose.mouthOpen > 0.05) {
          doll.rig.trunkPivot.rotation.x = -pose.mouthOpen * 0.36;
        }

        // Apply universal 3D facial expressions (eyebrows, eyes, lids, blush, crinkle, mouth, cue)
        doll.emotionRig.applyEmotionPose(pose, doll.state.emotion, nowMs * 0.001);

        // Update 2.5D turnaround sprite views (front / 3/4 / side / back + flip) for sprite dolls
        if (doll.rig.updateTurnaround) {
          doll.rig.updateTurnaround(pose.bodyRotY, nowMs * 0.001, pose, doll.state.emotion);
        }

        doll.rig.crownGemMat.emissiveIntensity = 0.45 + pose.crownGlow * 1.15;
        doll.rig.wandGlowMat.emissiveIntensity = 0.4 + pose.wandGlow * 1.25;

        const shadowFactor = Math.max(0.42, 1 - doll.state.airY / 110);
        doll.rig.shadowMesh.scale.set(shadowFactor, shadowFactor, 1);
      }

      // Update pre-allocated sparkle particles
      for (let i = 0; i < sparklePool.length; i += 1) {
        const sp = sparklePool[i];
        if (!sp.active) continue;
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sp.active = false;
          sp.mesh.visible = false;
          continue;
        }
        sp.vy -= 260 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.z += sp.vz * dt;
        const fade = 1 - sp.life / sp.maxLife;
        sp.mesh.position.set(sp.x, sp.y, sp.z);
        sp.mesh.rotation.x += sp.spinSpeed * dt;
        sp.mesh.rotation.y += sp.spinSpeed * dt * 0.8;
        sp.mesh.scale.setScalar(Math.max(0.05, fade * 1.15));
      }

      renderer.render(scene, camera);

      if (nowMs - lastAttrSyncMs >= 180 || totalBonks !== lastAttrBonks) {
        lastAttrSyncMs = nowMs;
        lastAttrBonks = totalBonks;
        const lead = dolls[0];
        container.dataset.dollCount = String(dolls.length);
        container.dataset.dollIds = selectedIds.join(",");
        container.dataset.dollStyle = currentStyle;
        container.dataset.bonkCount = String(totalBonks);
        container.dataset.topBonkCount = String(totalTopBonks);
        container.dataset.dollState = lead?.state.behavior ?? "";
        container.dataset.dollGesture = lead?.state.gesture ?? "";
        container.dataset.dollX = lead ? String(Math.round(lead.state.x)) : "";
        container.dataset.dollY = lead ? String(Math.round(lead.state.y)) : "";
        container.dataset.dollStates = dolls.map((d) => `${d.id}:${d.state.behavior}`).join("|");
        container.dataset.dollGestures = dolls.map((d) => `${d.id}:${d.state.gesture}`).join("|");
        container.dataset.dollEmotion = emotionModeRef.current;
        container.dataset.dollEmotions = dolls.map((d) => `${d.id}:${d.state.emotion}`).join("|");
        container.dataset.dollSpeaker = lastSpeakerIdLabel;
        container.dataset.logoPhase = currentStyle === "logo_sleep" ? logoCtrl.phase : "";
        container.dataset.logoDoor = lastLogoDoorState;
        container.dataset.activeViseme = lastActiveVisemeLabel;
        container.dataset.mouthOpen = lastActiveMouthOpen.toFixed(2);
      }
    };

    const scheduleNextFrame = (cb: () => void): void => {
      if (disposed) return;
      if (isSoftwareGl) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === "function" && typeof gl.getSyncParameter === "function") {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = (): void => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            if (!sync || gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED) {
              if (sync) gl.deleteSync(sync);
              timeoutId = window.setTimeout(cb, MAX_SOFTWARE_TICK_DELAY_MS);
            } else {
              timeoutId = window.setTimeout(poll, 16);
            }
          };
          timeoutId = window.setTimeout(poll, 16);
          return;
        }
        timeoutId = window.setTimeout(cb, MAX_SOFTWARE_TICK_DELAY_MS);
      } else {
        rafId = window.requestAnimationFrame(cb);
      }
    };

    const tick = (): void => {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min(0.08, Math.max(0.008, (nowMs - lastTimeMs) / 1000));
      lastTimeMs = nowMs;
      applyPoseAndRender(nowMs, dt);
      scheduleNextFrame(tick);
    };

    const handleResize = (): void => {
      viewW = Math.max(320, window.innerWidth);
      viewH = Math.max(240, window.innerHeight);
      camera.left = 0;
      camera.right = viewW;
      camera.top = 0;
      camera.bottom = -viewH;
      camera.updateProjectionMatrix();
      renderer.setSize(viewW, viewH, false);
      keyLight.position.set(viewW * 0.8, 360, 280);
      for (const doll of dolls) {
        const clamped = clampDollPosition(doll.state.x, doll.state.y, viewW, viewH);
        doll.state.x = clamped.x;
        doll.state.y = clamped.y;
      }
      scanVisibleButtons();
    };

    const handleContextLost = (event: Event): void => {
      event.preventDefault();
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
    };

    window.addEventListener("resize", handleResize);
    canvas.addEventListener("webglcontextlost", handleContextLost, false);

    applyPoseAndRender(performance.now(), 0.016);
    scheduleNextFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      pendingBounceTimers.forEach((id) => window.clearTimeout(id));
      pendingBounceTimers.clear();
      syncLogoDoorDom("closed");
      activeElements.forEach((el) => {
        el.classList.remove("doll-bonked-btn");
      });
      activeElements.clear();
      dolls.forEach((d) => {
        d.emotionRig.dispose();
        d.rig.dispose();
      });
      sparkleGeo.dispose();
      sparkleMats.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [enabled, idsKey]);

  if (!enabled || !idsKey) {
    return null;
  }

  return (
    <div
      ref={mountRef}
      data-testid="roaming-doll-3d"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[80] overflow-hidden"
    />
  );
};
