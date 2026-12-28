import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import type { ChibiApsaraDollRig } from "../three/buildChibiApsaraDoll";
import { buildChibiDollById } from "../three/buildChibiCompanionDolls";
import { attachDollEmotionRig, type DollEmotionRig } from "../three/attachDollEmotionRig";
import { buildStory3DStageSet } from "../three/buildStory3DStageSet";
import { createStory3DWeatherSystem } from "../three/createStory3DWeatherSystem";
import { CinematicDofPass } from "../three/createCinematicDofPass";
import {
  buildPixarWildlifeRigById,
  type PixarWildlifeRig,
} from "../three/buildPixarWildlifeRigs";
import {
  buildPixarCarRigById,
  type PixarCarRig,
} from "../three/buildPixarCarRigs";
import {
  DOLL_EMOTION_CATALOG,
  resolveEmotionLightingProfile,
  type DollCharacterId,
  type DollEmotion,
} from "../utils/roamingDollState";
import {
  STORY3D_WILDLIFE_CATALOG,
  applyWalkGaitToWildlifePose,
  computeWildlifePoseAtTime,
  getStory3DCharacterMeta,
  isStory3DWildlifeCharacterId,
  type Story3DCharacterId,
  type Story3DWildlifeCharacterId,
} from "../utils/story3dWildlife";
import type { NeuralVoiceGenderMode } from "../utils/neuralVoiceGender";
import {
  createSocialNeuralSpeechController,
  type SocialLiveVoiceEngine,
} from "../utils/story3dSocialNeuralSpeech";
import { sampleHtmlAudioEnvelope } from "../utils/audioSpeechEnvelopeTap";
import {
  REST_MOUTH_SHAPE,
  computeSyntheticSpeechEnvelopeSample,
  deriveMouthShapeFromScalarOpen,
  mapEnvelopeToMouthShape,
  type SpeechMouthShape,
} from "../utils/speechViseme";
import { createSocialAiDialogueController } from "../utils/story3dAiDialogue";
import { Maximize2, Minimize2 } from "lucide-react";
import type { Story3DStageFormatId } from "../utils/story3dWebmExport";
import {
  STORY3D_BACKGROUND_CATALOG,
  computeActorPoseAtTime,
  computeCameraPose,
  computeSceneTransitionOpacity,
  computeSunLightPosition,
  normalizeStageLighting,
  resolveEffectiveActorEmotion,
  type Story3DBackgroundId,
  type Story3DScene,
} from "../utils/story3dState";
import { resolveCharacterAgeInfo } from "../utils/story3dAgeDialogue";
import { STORY3D_BGM_LIBRARY, playKhmerInstrumentChime } from "../utils/story3dAudio";
import {
  computeKhmerInstrumentPlayPose,
  computeMusicListenDanceOverlay,
  getKhmerMusicReactionLine,
} from "../utils/story3dMusicDance";
import {
  computeCameraTransitionTransform,
  computePlaybackTransitionPhase,
  drawCanvasTransitionEffect,
  isContinuousCameraTransition,
  resolveEffectiveTransitionStyle,
  resolveJumpTransitionMs,
  resolvePreviewTransitionMs,
  resolveTransitionDurationSec,
  type Story3DTransitionStyleId,
} from "../utils/story3dTransitions";
import { Story3DTransitionOverlay } from "./Story3DTransitionOverlay";
import {
  computeCinematicOrbitPose,
  computeCinematicStagePanPose,
  computeDofOpticalParams,
  dampAngle,
  dampScalar,
  normalizeCameraFocusTarget,
  normalizeDofSettings,
  normalizeOrbitSettings,
  resolveWildlifeFocusTarget,
} from "../utils/story3dCamera";
import {
  STORY3D_DIALOGUE_CAMERA_CATALOG,
  computeDialogueCameraShot,
  normalizeDialogueCameraSettings,
  type DialogueCameraActorSnapshot,
} from "../utils/story3dDialogueCamera";
import {
  computeGrabOffset,
  isDragBeyondThreshold,
} from "../utils/story3dStageDrag";
import {
  DEFAULT_STORY3D_GRID_SETTINGS,
  clampAndSnapWorldXZInGrid,
  computeResizedGridFromLocalHit,
  computeRotationDegFromWorldHit,
  getRotateHandleOffsetZ,
  normalizeGridRotationDeg,
  resolveSocialRoamArea,
  worldToGridLocal,
  type GridHandleKind,
  type Story3DGridSettings,
} from "../utils/story3dGrid";
import {
  FENCE_LINE_BASE_SPANS,
  GATE_LINE_BASE_SPANS,
  buildFencePropsFromLine,
  computeFenceLineStats,
  isPointClosingLoop,
  snapFenceLinePoint,
  type FenceLinePoint,
  type Story3DFenceLineType,
  type Story3DGateLineType,
} from "../utils/story3dFenceLine";
import {
  computeWeatherBeatCueAtTime,
  isWeatherActive,
  isWeatherMoodLinkEnabled,
  normalizeStageWeather,
  resolveWeatherMoodLink,
} from "../utils/story3dWeather";
import {
  STORY3D_VEHICLE_CATALOG,
  computeVehiclePoseAtTime,
  isAircraftVehicleId,
  isMilitaryVehicleId,
  isStory3DVehicleCharacterId,
  type Story3DVehicleCharacterId,
} from "../utils/story3dVehicles";
import {
  normalizeWebmExportConfig,
  pickSupportedWebmMimeType,
  resolveWebmBitrateBps,
  type Story3DWebmExportConfig,
} from "../utils/story3dWebmExport";
import {
  computeCloudBubbleAnchorLayout,
  pickSingleSubtitleWord,
  playBubblePopSound,
  resolveActorBubbleAnchorY,
  resolveStory3DSubtitleTiming,
} from "../utils/story3dBubbleAudio";
import {
  createDiningAudioTrackerState,
  playDiningSound,
  primeDiningAudioContext,
  resetDiningAudioTrackerState,
  stepDiningAudioCueTracker,
  type DiningActorAudioInput,
} from "../utils/story3dDiningAudio";
import {
  computeActorCollisionRadius,
  createActorNavRuntime,
  isActorNavigationActive,
  normalizeActorNavigation,
  shouldResetNavRuntime,
  stepActorNavigation,
  type Story3DNavObstacle,
  type Story3DNavRuntime,
} from "../utils/story3dNavigation";
import {
  beginDiningTrip,
  beginFruitPickTrip,
  beginHouseSleepTrip,
  beginMeatCookTrip,
  beginShopSellTrip,
  beginShopTrip,
  createSocialActorRuntime,
  findActiveSocialSpeaker,
  getSocialPairConversationHistory,
  getSocialPairConversationMemory,
  releaseSocialSpeakingFloor,
  stepSocialActorBehavior,
  type SocialActorRuntime,
  type SocialPeerSnapshot,
} from "../utils/story3dSocialLife";
import {
  cleanSpokenCharacterNameKm,
  isKhmerQuestionLine,
} from "../utils/story3dSocialDialogue";
import { getCharacterBrainProfile } from "../utils/story3dCharacterBrains";
import {
  computeMicroCueAnimationHint,
  resolveEffectiveDialogueTurn,
} from "../utils/story3dDialogueMicroCues";
import {
  computeSeatedDollGesturePose,
  computeSeatedWildlifeMotion,
  createCarBoardingRuntime,
  getSeatedWildlifeFit,
  getVehicleSeatLocalSpec,
  normalizeSeatAssignment,
  resolveCarBoardingDoorOpen,
  stepCarBoardingRuntime,
  triggerBoardingExit,
  type CarBoardingRuntime,
  type Story3DCarDoorMode,
  type Story3DCarSeatRole,
  type Story3DRidingGesture,
} from "../utils/story3dCarBoarding";
import {
  clampOutOfStageObstacles,
  computeWadingPoseAdjustments,
  getStageObstacles,
  getStagePerceptionExtras,
  getStageShopTargets,
  resolveStageTerrain,
} from "../utils/story3dStageTerrain";
import {
  createPetRoamRuntime,
  isStationaryPetPropType,
  stepPetRoamRuntime,
  worldToPropLocalOffset,
  type PetRoamHumanSnapshot,
  type PetRoamObstacle,
  type PetRoamRuntime,
} from "../utils/story3dPetRoam";
import { createStory3DScenePropPool } from "../three/buildStory3DSceneProps";
import {
  STORY3D_SCENE_PROP_CATALOG,
  clampPropXZ,
  getCookingStationTargets,
  getCustomPropObstacles,
  getDiningInteractionTargets,
  getDiningSpec,
  getFruitTreeInteractionTargets,
  getFruitTreeSpec,
  getHouseInteractionTargets,
  getKhmerMusicSoundFamily,
  getMeatInteractionTargets,
  getMeatSpec,
  getShopInteractionTargets,
  hasDoorPropType,
  isAutoDoorPropType,
  isConstructionPropType,
  isDiningPropType,
  isFarmPropType,
  isFirePropType,
  isFruitTreePropType,
  isHousePropType,
  isKhmerMusicPropType,
  isMeatPropType,
  isPetPropType,
  isShopPropType,
  isWaterPropType,
  isWeaponPropType,
  pushOutOfCustomProps,
  resolveCustomPropSurface,
  resolveShopAutoDoorOverrides,
  type Story3DScenePropType,
} from "../utils/story3dSceneProps";

const WARM_TINT_COLOR = new THREE.Color(0xffb86b);
const COOL_TINT_COLOR = new THREE.Color(0x8ec5ff);
const WARM_FOG_COLOR = new THREE.Color(0xd19f73);
const COOL_FOG_COLOR = new THREE.Color(0x4b6b8f);
const _scratchKeyColor = new THREE.Color();
const _scratchRimColor = new THREE.Color();
const _scratchFogColor = new THREE.Color();
const _scratchHemiSky = new THREE.Color();
const _scratchHemiGround = new THREE.Color();
const _scratchSunPos = new THREE.Vector3();
const _seatLocalPos = new THREE.Vector3();
const _seatWorldPos = new THREE.Vector3();
const _doorLocalPos = new THREE.Vector3();
const _doorWorldPos = new THREE.Vector3();
const _seatWorldQuat = new THREE.Quaternion();
const _outsideQuat = new THREE.Quaternion();
const _rideTiltEuler = new THREE.Euler();
const _rideTiltQuat = new THREE.Quaternion();
const _savedCamQuat = new THREE.Quaternion();
const _seatWorldScale = new THREE.Vector3();
const _yAxis = new THREE.Vector3(0, 1, 0);
const _dialogueActorSnapshots: DialogueCameraActorSnapshot[] = [];

export interface Story3DWebmRecordingResult {
  blob: Blob;
  mimeType: string;
  width: number;
  height: number;
  fps: number;
  bitrateBps: number;
  durationSec: number;
  framesCaptured: number;
}

export interface Story3DWebmRecordingProgress {
  elapsedSec: number;
  framesCaptured: number;
  estimatedBytes: number;
}

export interface LiveSocialSnapshot {
  id: string;
  kind?: "doll" | "wildlife" | "vehicle";
  brainArchetypeKm?: string;
  phase: SocialActorRuntime["phase"];
  currentEmotion: string;
  partnerId: string | null;
  intentLabelKm: string;
  chatLineKm: string;
  soloActivity: string;
  greetStyle: string;
  paceMode: SocialActorRuntime["paceMode"];
  moveSpeed: number;
  talkAmount: number;
  listenNod: number;
  waveAmount: number;
  sampeahAmount: number;
  bowAmount: number;
  thinkAmount: number;
  stretchAmount: number;
  cheerAmount: number;
  breathInAmount: number;
  preContactAmount: number;
  avoidingObstacleLabelKm: string | null;
  terrainKind: "ground" | "water" | "platform";
  waterReactTimer: number;
  activeUrgeEn: string;
  promptSyncActive: boolean;
  energy?: number;
  autoActivityLabelKm?: string;
  isTurnSpeaker?: boolean;
  waitingToSpeak?: boolean;
  dailyActivityId?: string | null;
  dailyTimeOfDay?: string;
  dailyActivityLabelKm?: string;
}

export interface Story3DViewportHandle {
  capturePngDataUrl: () => string | null;
  startRecording: (
    onStop: (result: Story3DWebmRecordingResult | null) => void,
    options?: {
      config?: Partial<Story3DWebmExportConfig>;
      onProgress?: (stats: Story3DWebmRecordingProgress) => void;
    }
  ) => boolean;
  stopRecording: (cancel?: boolean) => void;
  resetOrbitView: () => void;
  focusTopDownGrid: () => void;
  resetNavigation: () => void;
  getLiveSocialSnapshots: () => Record<string, LiveSocialSnapshot>;
  getLiveActorTransforms: () => Record<string, { x: number; z: number; facingYaw: number }>;
  triggerPickFruit: (propId?: string) => boolean;
  regrowAllFruits: (propId?: string) => void;
  triggerShopBuy: (propId?: string) => boolean;
  triggerShopSell: (propId?: string) => boolean;
  triggerHouseVisit: (propId?: string) => boolean;
  triggerCookMeat: (propId?: string) => boolean;
  restockAllMeats: (propId?: string) => void;
  triggerDining: (propId?: string) => boolean;
  restockAllDining: (propId?: string) => void;
}

interface Story3DViewportProps {
  scene: Story3DScene | null;
  localTimeSec: number;
  progress: number;
  isPlaying: boolean;
  freeOrbit: boolean;
  cinematicPan?: boolean;
  transitionStyle?: Story3DTransitionStyleId;
  transitionPreviewNonce?: number;
  selectedActorId: string | null;
  selectedPropId?: string | null;
  showSubtitles: boolean;
  sceneIndex: number;
  totalScenes: number;
  isCinemaMode?: boolean;
  videoFormatId?: Story3DStageFormatId;
  snapEnabled?: boolean;
  showGridAlways?: boolean;
  gridSettings?: Story3DGridSettings;
  gridSpinCmd?: { id: number; deltaDeg: 180 | 360 } | null;
  manualDoorsByCar?: Record<string, { left: boolean; right: boolean }>;
  isAudioMuted?: boolean;
  socialNeuralVoiceEnabled?: boolean;
  socialLiveVoiceEngine?: SocialLiveVoiceEngine;
  socialSpeakCharacterName?: boolean;
  onSocialVoiceError?: (message: string) => void;
  neuralGenderMode?: NeuralVoiceGenderMode;
  neuralSteadyStyle?: boolean;
  voiceDurationSec?: number;
  isVoicePreviewing?: boolean;
  voiceAudioRef?: RefObject<HTMLAudioElement | null>;
  onToggleCinema?: () => void;
  onSelectActor?: (actorId: string) => void;
  onSelectProp?: (propId: string) => void;
  onTogglePropDoor?: (propId: string) => void;
  onCommitActorPosition?: (actorId: string, x: number, z: number) => void;
  onCommitPropPosition?: (propId: string, x: number, z: number) => void;
  onCommitGridSettings?: (next: Story3DGridSettings) => void;
  fenceDrawMode?: boolean;
  fenceDrawPoints?: readonly FenceLinePoint[];
  fenceDrawClosed?: boolean;
  fenceDrawFenceType?: Story3DFenceLineType;
  fenceDrawGateType?: Story3DGateLineType | "none";
  fenceDrawScale?: number;
  onAddFenceDrawPoint?: (pt: FenceLinePoint) => void;
  onCloseFenceDrawLoop?: () => void;
  onFinishFenceDraw?: () => void;
}

type CachedActorRig =
  | {
      kind: "doll";
      characterId: DollCharacterId;
      rig: ChibiApsaraDollRig;
      emotionRig: DollEmotionRig;
    }
  | {
      kind: "wildlife";
      characterId: Story3DWildlifeCharacterId;
      rig: PixarWildlifeRig;
    }
  | {
      kind: "vehicle";
      characterId: Story3DVehicleCharacterId;
      rig: PixarCarRig;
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

function createCloudTailSvg(): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "28");
  svg.setAttribute("height", "20");
  svg.setAttribute("viewBox", "0 0 28 20");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("speech-cloud-tail");

  const fillPath = document.createElementNS(ns, "path");
  fillPath.setAttribute("d", "M2,0 Q11,7 14,19 Q17,7 26,0 Z");
  fillPath.style.fill = "var(--bubble-tail-fill, #0b0f17)";

  const strokePath = document.createElementNS(ns, "path");
  strokePath.setAttribute("d", "M2.5,0.5 Q11,7 14,18.2 Q17,7 25.5,0.5");
  strokePath.setAttribute("fill", "none");
  strokePath.style.stroke = "var(--bubble-border, rgba(251, 191, 36, 0.38))";
  strokePath.setAttribute("stroke-width", "1.5");
  strokePath.setAttribute("stroke-linejoin", "round");
  strokePath.setAttribute("stroke-linecap", "round");

  svg.appendChild(fillPath);
  svg.appendChild(strokePath);
  return svg;
}

function createSocialCloudElement(): HTMLDivElement {
  const root = document.createElement("div");
  root.className = "hidden speech-cloud-root";
  root.dataset.role = "social-cloud";

  const shell = document.createElement("div");
  shell.className = "speech-cloud-shell px-4 py-1.5";

  const puffL = document.createElement("span");
  puffL.className = "speech-cloud-puff speech-cloud-puff-sm-l";
  const puffR = document.createElement("span");
  puffR.className = "speech-cloud-puff speech-cloud-puff-sm-r";
  const cover = document.createElement("span");
  cover.className = "speech-cloud-puff-cover";

  const content = document.createElement("div");
  content.className =
    "speech-cloud-content flex items-center justify-center whitespace-nowrap text-[13px] font-bold leading-[1.45] tracking-[0.01em]";

  const textSpan = document.createElement("span");
  textSpan.dataset.part = "text";

  content.appendChild(textSpan);
  shell.appendChild(puffL);
  shell.appendChild(puffR);
  shell.appendChild(cover);
  shell.appendChild(content);
  shell.appendChild(createCloudTailSvg());
  root.appendChild(shell);
  return root;
}

function triggerCloudPopAnimation(el: HTMLElement): void {
  el.classList.remove("is-floating");
  el.classList.remove("is-popping");
  void el.offsetWidth;
  el.classList.add("is-popping");
  const prevTimer = Number(el.dataset.popTimer || "0");
  if (prevTimer) window.clearTimeout(prevTimer);
  const timerId = window.setTimeout(() => {
    el.classList.remove("is-popping");
    if (!el.classList.contains("hidden")) {
      el.classList.add("is-floating");
    }
    el.dataset.popTimer = "";
  }, 340);
  el.dataset.popTimer = String(timerId);
}

export const Story3DViewport = forwardRef<Story3DViewportHandle, Story3DViewportProps>(
  (
    {
      scene,
      localTimeSec,
      progress,
      isPlaying,
      freeOrbit,
      cinematicPan = false,
      transitionStyle = "auto_variety",
      transitionPreviewNonce = 0,
      selectedActorId,
      selectedPropId = null,
      showSubtitles,
      sceneIndex,
      totalScenes,
      isCinemaMode = false,
      videoFormatId = "youtube",
      snapEnabled = true,
      showGridAlways = false,
      gridSettings,
      gridSpinCmd = null,
      manualDoorsByCar,
      isAudioMuted = false,
      socialNeuralVoiceEnabled = true,
      socialLiveVoiceEngine = "edge",
      socialSpeakCharacterName = true,
      onSocialVoiceError,
      neuralGenderMode = "mixed",
      neuralSteadyStyle = true,
      voiceDurationSec,
      isVoicePreviewing = false,
      voiceAudioRef,
      onToggleCinema,
      onSelectActor,
      onSelectProp,
      onTogglePropDoor,
      onCommitActorPosition,
      onCommitPropPosition,
      onCommitGridSettings,
      fenceDrawMode = false,
      fenceDrawPoints = [],
      fenceDrawClosed = false,
      fenceDrawFenceType = "fence_khmer_wood",
      fenceDrawGateType = "none",
      fenceDrawScale = 1,
      onAddFenceDrawPoint,
      onCloseFenceDrawLoop,
      onFinishFenceDraw,
    },
    ref
  ) => {
    const resolvedGrid: Story3DGridSettings = gridSettings ?? {
      ...DEFAULT_STORY3D_GRID_SETTINGS,
      enabled: Boolean(showGridAlways),
    };
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const dragBadgeRef = useRef<HTMLDivElement | null>(null);
    const socialBubblesLayerRef = useRef<HTMLDivElement | null>(null);
    const petBadgesLayerRef = useRef<HTMLDivElement | null>(null);
    const speakerCloudRef = useRef<HTMLDivElement | null>(null);
    const speakerCloudTailRef = useRef<SVGSVGElement | null>(null);
    const speakerCloudTextRef = useRef<HTMLDivElement | null>(null);
    const recordingSessionRef = useRef<{
      config: Story3DWebmExportConfig;
      recorder: MediaRecorder;
      outCanvas: HTMLCanvasElement;
      outCtx: CanvasRenderingContext2D;
      stream: MediaStream;
      chunks: BlobPart[];
      mimeType: string;
      bitrateBps: number;
      startedAtMs: number;
      lastCapturedMs: number;
      lastProgressMs: number;
      framesCaptured: number;
      bytesCollected: number;
      cancelled: boolean;
      onStop: (result: Story3DWebmRecordingResult | null) => void;
      onProgress?: (stats: Story3DWebmRecordingProgress) => void;
    } | null>(null);
    const renderSizeControllerRef = useRef<{
      setExportSize: (w: number, h: number) => void;
      restoreLiveSize: () => void;
      renderNow: () => void;
    } | null>(null);

    const stateRef = useRef({
      scene,
      localTimeSec,
      progress,
      isPlaying,
      freeOrbit,
      cinematicPan,
      transitionStyle,
      sceneIndex,
      selectedActorId,
      selectedPropId,
      showSubtitles,
      isAudioMuted,
      socialNeuralVoiceEnabled,
      socialLiveVoiceEngine,
      socialSpeakCharacterName,
      onSocialVoiceError,
      neuralGenderMode,
      neuralSteadyStyle,
      voiceDurationSec,
      isVoicePreviewing,
      voiceAudioRef,
      snapEnabled,
      gridSettings: resolvedGrid,
      gridSpinCmd,
      manualDoorsByCar,
      onSelectActor,
      onSelectProp,
      onTogglePropDoor,
      onCommitActorPosition,
      onCommitPropPosition,
      onCommitGridSettings,
      fenceDrawMode,
      fenceDrawPoints,
      fenceDrawClosed,
      fenceDrawFenceType,
      fenceDrawGateType,
      fenceDrawScale,
      onAddFenceDrawPoint,
      onCloseFenceDrawLoop,
      onFinishFenceDraw,
    });
    stateRef.current = {
      scene,
      localTimeSec,
      progress,
      isPlaying,
      freeOrbit,
      cinematicPan,
      transitionStyle,
      sceneIndex,
      selectedActorId,
      selectedPropId,
      showSubtitles,
      isAudioMuted,
      socialNeuralVoiceEnabled,
      socialLiveVoiceEngine,
      socialSpeakCharacterName,
      onSocialVoiceError,
      neuralGenderMode,
      neuralSteadyStyle,
      voiceDurationSec,
      isVoicePreviewing,
      voiceAudioRef,
      snapEnabled,
      gridSettings: resolvedGrid,
      gridSpinCmd,
      manualDoorsByCar,
      onSelectActor,
      onSelectProp,
      onTogglePropDoor,
      onCommitActorPosition,
      onCommitPropPosition,
      onCommitGridSettings,
      fenceDrawMode,
      fenceDrawPoints,
      fenceDrawClosed,
      fenceDrawFenceType,
      fenceDrawGateType,
      fenceDrawScale,
      onAddFenceDrawPoint,
      onCloseFenceDrawLoop,
      onFinishFenceDraw,
    };

    const activeFocusTarget = normalizeCameraFocusTarget(scene?.cameraFocus);
    const activeDof = normalizeDofSettings(scene?.dof);
    const activeOrbit = normalizeOrbitSettings(scene?.orbitSettings);
    const activeDialogueCam = normalizeDialogueCameraSettings(scene?.dialogueCamera);
    const resolvedFocusInfo = resolveWildlifeFocusTarget(
      scene,
      activeFocusTarget,
      localTimeSec,
      scene?.durationSec ?? 10
    );
    const dofPreviewOpt = computeDofOpticalParams({
      dof: activeDof,
      liveFocusDistance: resolvedFocusInfo.suggestedDistance * activeOrbit.distanceScale,
      isWildlifeFocus:
        resolvedFocusInfo.resolvedKind !== "none" || activeDialogueCam.mode !== "off",
      focusRange: resolvedFocusInfo.focusRange,
      drinkIntensity: resolvedFocusInfo.drinkIntensity,
    });
    const resetOrbitNonceRef = useRef(0);
    const topDownGridNonceRef = useRef(0);
    const resetNavNonceRef = useRef(0);
    const pickFruitRequestRef = useRef<{ nonce: number; propId?: string }>({ nonce: 0 });
    const regrowFruitRequestRef = useRef<{ nonce: number; propId?: string }>({ nonce: 0 });
    const buyShopRequestRef = useRef<{ nonce: number; propId?: string }>({ nonce: 0 });
    const sellShopRequestRef = useRef<{ nonce: number; propId?: string }>({ nonce: 0 });
    const visitHouseRequestRef = useRef<{ nonce: number; propId?: string }>({ nonce: 0 });
    const cookMeatRequestRef = useRef<{ nonce: number; propId?: string }>({ nonce: 0 });
    const restockMeatRequestRef = useRef<{ nonce: number; propId?: string }>({ nonce: 0 });
    const dineRequestRef = useRef<{ nonce: number; propId?: string }>({ nonce: 0 });
    const restockDiningRequestRef = useRef<{ nonce: number; propId?: string }>({ nonce: 0 });
    const liveSocialSnapshotsRef = useRef<Record<string, LiveSocialSnapshot>>({});
    const liveActorTransformsRef = useRef<Record<string, { x: number; z: number; facingYaw: number }>>({});

    const bgMeta = scene ? STORY3D_BACKGROUND_CATALOG[scene.backgroundId] : null;
    const resolvedLighting = scene ? normalizeStageLighting(scene.lighting, scene.backgroundId) : null;
    const resolvedWeather = scene ? normalizeStageWeather(scene.weather) : null;
    const weatherMoodLinked = resolvedWeather ? isWeatherMoodLinkEnabled(resolvedWeather) : false;
    const weatherMoodLink = resolvedWeather ? resolveWeatherMoodLink(resolvedWeather) : null;
    const activeWeatherTag = resolvedWeather && isWeatherActive(resolvedWeather)
      ? [
          resolvedWeather.rainEnabled ? "rain" : "",
          resolvedWeather.petalsEnabled ? "petals" : "",
          resolvedWeather.firefliesEnabled ? "fireflies" : "",
        ]
          .filter(Boolean)
          .join(",")
      : "none";
    const lastSceneIdRef = useRef<string | null>(scene?.id ?? null);
    const lastPreviewNonceRef = useRef<number>(transitionPreviewNonce);
    const [jumpTransitionPhase, setJumpTransitionPhase] = useState(0);
    const jumpTransitionPhaseRef = useRef(0);
    const transitionRafRef = useRef<number>(0);

    const runTransitionAnim = (fromPhase: number, toPhase: number, durationMs: number) => {
      if (transitionRafRef.current) {
        window.cancelAnimationFrame(transitionRafRef.current);
        transitionRafRef.current = 0;
      }
      const startMs = performance.now();
      jumpTransitionPhaseRef.current = fromPhase;
      setJumpTransitionPhase(fromPhase);
      const tick = (nowMs: number) => {
        const t = Math.min(1, (nowMs - startMs) / Math.max(120, durationMs));
        const nextPhase = fromPhase + (toPhase - fromPhase) * t;
        jumpTransitionPhaseRef.current = nextPhase;
        setJumpTransitionPhase(nextPhase);
        if (t < 1) {
          transitionRafRef.current = window.requestAnimationFrame(tick);
        } else {
          transitionRafRef.current = 0;
          jumpTransitionPhaseRef.current = 0;
          setJumpTransitionPhase(0);
        }
      };
      transitionRafRef.current = window.requestAnimationFrame(tick);
    };

    useEffect(() => {
      return () => {
        if (transitionRafRef.current) {
          window.cancelAnimationFrame(transitionRafRef.current);
          transitionRafRef.current = 0;
        }
      };
    }, []);

    useEffect(() => {
      const currId = scene?.id ?? null;
      const prevId = lastSceneIdRef.current;
      lastSceneIdRef.current = currId;
      if (!currId || !prevId || currId === prevId || isPlaying) return;
      const resolved = resolveEffectiveTransitionStyle(
        transitionStyle,
        sceneIndex,
        scene?.transitionStyle
      );
      if (resolved === "none") return;
      runTransitionAnim(0.5, 1.0, resolveJumpTransitionMs(resolved));
    }, [scene?.id, scene?.transitionStyle, isPlaying, transitionStyle, sceneIndex]);

    useEffect(() => {
      if (transitionPreviewNonce === lastPreviewNonceRef.current) return;
      lastPreviewNonceRef.current = transitionPreviewNonce;
      const resolved = resolveEffectiveTransitionStyle(
        transitionStyle,
        sceneIndex,
        scene?.transitionStyle
      );
      if (resolved === "none") return;
      runTransitionAnim(0.01, 1.0, resolvePreviewTransitionMs(resolved));
    }, [transitionPreviewNonce, transitionStyle, sceneIndex, scene?.transitionStyle]);

    const activeTransitionStyle = resolveEffectiveTransitionStyle(
      transitionStyle,
      sceneIndex,
      scene?.transitionStyle
    );
    const activeTransitionDurationSec = resolveTransitionDurationSec(activeTransitionStyle);
    const activeIsCameraFlow = isContinuousCameraTransition(activeTransitionStyle);
    const playbackTransitionPhase =
      isPlaying && scene && activeTransitionStyle !== "none"
        ? computePlaybackTransitionPhase(
            localTimeSec,
            scene.durationSec,
            activeTransitionDurationSec
          )
        : 0;
    const effectiveTransitionPhase =
      jumpTransitionPhase > 0 ? jumpTransitionPhase : playbackTransitionPhase;
    const transitionOpacity =
      isPlaying && scene ? computeSceneTransitionOpacity(localTimeSec, scene.durationSec, 0.36) : 0;
    void transitionOpacity;

    useImperativeHandle(ref, () => ({
      capturePngDataUrl: () => {
        const glCanvas = canvasRef.current;
        if (!glCanvas) return null;
        try {
          const out = document.createElement("canvas");
          out.width = glCanvas.width || 1280;
          out.height = glCanvas.height || 720;
          const ctx = out.getContext("2d");
          if (!ctx) return null;
          ctx.drawImage(glCanvas, 0, 0, out.width, out.height);

          const activeScene = stateRef.current.scene;
          const sub = activeScene?.subtitleText.trim();
          if (sub) {
            const boxH = Math.round(out.height * 0.14);
            const grad = ctx.createLinearGradient(0, out.height - boxH * 1.4, 0, out.height);
            grad.addColorStop(0, "rgba(0,0,0,0)");
            grad.addColorStop(1, "rgba(8,10,16,0.88)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, out.height - boxH * 1.4, out.width, boxH * 1.4);

            ctx.font = `600 ${Math.max(18, Math.round(out.height * 0.036))}px "Kantumruy Pro", "Noto Sans Khmer", sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#fde68a";
            ctx.fillText(sub, out.width / 2, out.height - boxH * 0.48, out.width * 0.88);
          }
          return out.toDataURL("image/png");
        } catch {
          return null;
        }
      },
      startRecording: (onStop, options) => {
        const glCanvas = canvasRef.current;
        if (
          !glCanvas ||
          typeof MediaRecorder === "undefined"
        ) {
          onStop(null);
          return false;
        }
        // Stop any stale session first
        if (recordingSessionRef.current) {
          const prev = recordingSessionRef.current;
          prev.cancelled = true;
          try {
            if (prev.recorder.state !== "inactive") prev.recorder.stop();
          } catch {
            // ignore
          }
          prev.stream.getTracks().forEach((t) => t.stop());
          recordingSessionRef.current = null;
        }
        try {
          const config = normalizeWebmExportConfig(options?.config);
          const outCanvas = document.createElement("canvas");
          outCanvas.width = config.width;
          outCanvas.height = config.height;
          const outCtx = outCanvas.getContext("2d");
          if (!outCtx || typeof outCanvas.captureStream !== "function") {
            onStop(null);
            return false;
          }

          renderSizeControllerRef.current?.setExportSize(config.width, config.height);
          renderSizeControllerRef.current?.renderNow();

          // Paint initial frame synchronously so the stream never starts black.
          outCtx.fillStyle = "#090c14";
          outCtx.fillRect(0, 0, config.width, config.height);
          outCtx.drawImage(glCanvas, 0, 0, config.width, config.height);

          const stream = outCanvas.captureStream(config.fps);
          const mimeType = pickSupportedWebmMimeType(
            config.codec,
            (m) => MediaRecorder.isTypeSupported(m)
          );
          const bitrateBps = resolveWebmBitrateBps(
            config.width,
            config.height,
            config.fps,
            config.quality,
            config.codec
          );
          const recorder = mimeType
            ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: bitrateBps })
            : new MediaRecorder(stream, { videoBitsPerSecond: bitrateBps });

          const session = {
            config,
            recorder,
            outCanvas,
            outCtx,
            stream,
            chunks: [] as BlobPart[],
            mimeType: mimeType || recorder.mimeType || "video/webm",
            bitrateBps,
            startedAtMs: performance.now(),
            lastCapturedMs: 0,
            lastProgressMs: 0,
            framesCaptured: 0,
            bytesCollected: 0,
            cancelled: false,
            onStop,
            onProgress: options?.onProgress,
          };

          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) {
              session.chunks.push(ev.data);
              session.bytesCollected += ev.data.size;
            }
          };
          recorder.onstop = () => {
            const elapsedSec = Math.max(0.05, (performance.now() - session.startedAtMs) * 0.001);
            session.stream.getTracks().forEach((t) => {
              try {
                t.stop();
              } catch {
                // ignore
              }
            });
            if (recordingSessionRef.current === session) {
              recordingSessionRef.current = null;
            }
            renderSizeControllerRef.current?.restoreLiveSize();
            renderSizeControllerRef.current?.renderNow();

            if (session.cancelled || session.chunks.length === 0) {
              session.onStop(null);
              return;
            }
            const blob = new Blob(session.chunks, {
              type: session.mimeType || "video/webm",
            });
            session.onStop({
              blob,
              mimeType: session.mimeType || "video/webm",
              width: session.config.width,
              height: session.config.height,
              fps: session.config.fps,
              bitrateBps: session.bitrateBps,
              durationSec: elapsedSec,
              framesCaptured: session.framesCaptured,
            });
          };
          recorder.onerror = () => {
            session.cancelled = true;
            try {
              if (recorder.state !== "inactive") recorder.stop();
            } catch {
              session.stream.getTracks().forEach((t) => t.stop());
              if (recordingSessionRef.current === session) {
                recordingSessionRef.current = null;
              }
              renderSizeControllerRef.current?.restoreLiveSize();
              session.onStop(null);
            }
          };

          recordingSessionRef.current = session;
          recorder.start(200);
          return true;
        } catch {
          renderSizeControllerRef.current?.restoreLiveSize();
          recordingSessionRef.current = null;
          onStop(null);
          return false;
        }
      },
      stopRecording: (cancel = false) => {
        const session = recordingSessionRef.current;
        if (!session) return;
        if (cancel) {
          session.cancelled = true;
        }
        const rec = session.recorder;
        if (rec && rec.state !== "inactive") {
          try {
            rec.stop();
          } catch {
            session.stream.getTracks().forEach((t) => t.stop());
            recordingSessionRef.current = null;
            renderSizeControllerRef.current?.restoreLiveSize();
            session.onStop(null);
          }
        }
      },
      resetOrbitView: () => {
        resetOrbitNonceRef.current += 1;
      },
      focusTopDownGrid: () => {
        topDownGridNonceRef.current += 1;
      },
      resetNavigation: () => {
        resetNavNonceRef.current += 1;
      },
      getLiveSocialSnapshots: () => ({ ...liveSocialSnapshotsRef.current }),
      getLiveActorTransforms: () => ({ ...liveActorTransformsRef.current }),
      triggerPickFruit: (propId?: string) => {
        const activeScene = stateRef.current.scene;
        if (!activeScene) return false;
        const hasDoll = activeScene.actors.some(
          (a) =>
            !isStory3DVehicleCharacterId(a.characterId) &&
            !isStory3DWildlifeCharacterId(a.characterId)
        );
        if (!hasDoll) return false;
        const propsList = activeScene.props ?? [];
        const hasTargetTree = propId
          ? propsList.some((p) => p.id === propId && isFruitTreePropType(p.propType))
          : propsList.some((p) => isFruitTreePropType(p.propType));
        if (!hasTargetTree) return false;
        pickFruitRequestRef.current = {
          nonce: pickFruitRequestRef.current.nonce + 1,
          propId,
        };
        return true;
      },
      regrowAllFruits: (propId?: string) => {
        regrowFruitRequestRef.current = {
          nonce: regrowFruitRequestRef.current.nonce + 1,
          propId,
        };
      },
      triggerShopBuy: (propId?: string) => {
        const activeScene = stateRef.current.scene;
        if (!activeScene) return false;
        const hasDoll = activeScene.actors.some(
          (a) =>
            !isStory3DVehicleCharacterId(a.characterId) &&
            !isStory3DWildlifeCharacterId(a.characterId)
        );
        if (!hasDoll) return false;
        const propsList = activeScene.props ?? [];
        const hasTargetShop = propId
          ? propsList.some((p) => p.id === propId && isShopPropType(p.propType))
          : propsList.some((p) => isShopPropType(p.propType));
        if (!hasTargetShop) return false;
        buyShopRequestRef.current = {
          nonce: buyShopRequestRef.current.nonce + 1,
          propId,
        };
        return true;
      },
      triggerShopSell: (propId?: string) => {
        const activeScene = stateRef.current.scene;
        if (!activeScene) return false;
        const hasDoll = activeScene.actors.some(
          (a) =>
            !isStory3DVehicleCharacterId(a.characterId) &&
            !isStory3DWildlifeCharacterId(a.characterId)
        );
        if (!hasDoll) return false;
        const propsList = activeScene.props ?? [];
        const hasTargetShop = propId
          ? propsList.some((p) => p.id === propId && isShopPropType(p.propType))
          : propsList.some((p) => isShopPropType(p.propType));
        if (!hasTargetShop) return false;
        sellShopRequestRef.current = {
          nonce: sellShopRequestRef.current.nonce + 1,
          propId,
        };
        return true;
      },
      triggerHouseVisit: (propId?: string) => {
        const activeScene = stateRef.current.scene;
        if (!activeScene) return false;
        const hasDoll = activeScene.actors.some(
          (a) =>
            !isStory3DVehicleCharacterId(a.characterId) &&
            !isStory3DWildlifeCharacterId(a.characterId)
        );
        if (!hasDoll) return false;
        const propsList = activeScene.props ?? [];
        const hasTargetHouse = propId
          ? propsList.some((p) => p.id === propId && isHousePropType(p.propType))
          : propsList.some((p) => isHousePropType(p.propType));
        if (!hasTargetHouse) return false;
        visitHouseRequestRef.current = {
          nonce: visitHouseRequestRef.current.nonce + 1,
          propId,
        };
        return true;
      },
      triggerCookMeat: (propId?: string) => {
        const activeScene = stateRef.current.scene;
        if (!activeScene) return false;
        const hasDoll = activeScene.actors.some(
          (a) =>
            !isStory3DVehicleCharacterId(a.characterId) &&
            !isStory3DWildlifeCharacterId(a.characterId)
        );
        if (!hasDoll) return false;
        const propsList = activeScene.props ?? [];
        const hasTargetMeat = propId
          ? propsList.some((p) => p.id === propId && isMeatPropType(p.propType))
          : propsList.some((p) => isMeatPropType(p.propType));
        if (!hasTargetMeat) return false;
        cookMeatRequestRef.current = {
          nonce: cookMeatRequestRef.current.nonce + 1,
          propId,
        };
        return true;
      },
      restockAllMeats: (propId?: string) => {
        restockMeatRequestRef.current = {
          nonce: restockMeatRequestRef.current.nonce + 1,
          propId,
        };
      },
      triggerDining: (propId?: string) => {
        const activeScene = stateRef.current.scene;
        if (!activeScene) return false;
        const hasDoll = activeScene.actors.some(
          (a) =>
            !isStory3DVehicleCharacterId(a.characterId) &&
            !isStory3DWildlifeCharacterId(a.characterId)
        );
        if (!hasDoll) return false;
        const propsList = activeScene.props ?? [];
        const hasTargetDining = propId
          ? propsList.some((p) => p.id === propId && isDiningPropType(p.propType))
          : propsList.some((p) => isDiningPropType(p.propType));
        if (!hasTargetDining) return false;
        primeDiningAudioContext();
        dineRequestRef.current = {
          nonce: dineRequestRef.current.nonce + 1,
          propId,
        };
        return true;
      },
      restockAllDining: (propId?: string) => {
        restockDiningRequestRef.current = {
          nonce: restockDiningRequestRef.current.nonce + 1,
          propId,
        };
      },
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const probeCanvas = document.createElement("canvas");
      const probeGl =
        probeCanvas.getContext("webgl2", { alpha: false }) ||
        probeCanvas.getContext("webgl", { alpha: false });
      if (!probeGl) return;
      const isSoftwareGl = detectSoftwareWebGL(probeGl);
      probeGl.getExtension("WEBGL_lose_context")?.loseContext();

      let width = Math.max(320, container.clientWidth || 800);
      let height = Math.max(180, container.clientHeight || 450);

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
        });
      } catch {
        return;
      }

      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.96;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const canvas = renderer.domElement;
      canvasRef.current = canvas;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      container.appendChild(canvas);

      let webglContextLost = renderer.getContext().isContextLost();
      const onWebglContextLost = (event: Event): void => {
        event.preventDefault();
        webglContextLost = true;
      };
      const onWebglContextRestored = (): void => {
        webglContextLost = false;
      };
      canvas.addEventListener("webglcontextlost", onWebglContextLost);
      canvas.addEventListener("webglcontextrestored", onWebglContextRestored);

      const threeScene = new THREE.Scene();
      const fog = new THREE.FogExp2(0x4b3b4e, 0.045);
      threeScene.fog = fog;

      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 140);
      camera.position.set(0, 1.85, 5.45);

      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.dampingFactor = 0.065;
      controls.maxPolarAngle = Math.PI * 0.485;
      controls.minPolarAngle = 0.06;
      controls.minDistance = 1.65;
      controls.maxDistance = 24.0;
      controls.rotateSpeed = 0.72;
      controls.zoomSpeed = 0.8;
      controls.panSpeed = 0.65;
      controls.target.set(0, 0.92, 0);
      controls.update();

      // Real-time CoC-weighted golden-angle Depth-of-Field Bokeh post-processing
      const composer = new EffectComposer(renderer);
      composer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      composer.setSize(width, height);
      const renderPass = new RenderPass(threeScene, camera);
      composer.addPass(renderPass);
      const dofPass = new CinematicDofPass(threeScene, camera, {
        focusDistance: 3.6,
        focusRange: 0.85,
        aperture: 0.0055,
        maxBlur: 0.011,
        bokehBoost: 0.28,
        depthScale: isSoftwareGl ? 0.5 : 1.0,
        sampleCount: isSoftwareGl ? 12 : 20,
      });
      composer.addPass(dofPass);
      const outputPass = new OutputPass();
      composer.addPass(outputPass);

      let userDraggingOrbit = false;
      let userOverrideActive = false;
      let orbitAzimuthRad = 0.18;
      let orbitElevationDeg = 18;
      let orbitDistance = 4.6;
      let currentFocusDist = 3.8;
      let lastFocusKey = "";
      let lastPresetKey = "";
      let lastDialogueCamKey = "";
      let lastResetNonce = resetOrbitNonceRef.current;
      let lastTopDownNonce = topDownGridNonceRef.current;
      let cinematicPanElapsedSec = 0;
      let lastCinematicPanActive = false;

      const onControlsStart = (): void => {
        userDraggingOrbit = true;
        userOverrideActive = true;
      };
      const onControlsEnd = (): void => {
        userDraggingOrbit = false;
        const dx = camera.position.x - controls.target.x;
        const dy = camera.position.y - controls.target.y;
        const dz = camera.position.z - controls.target.z;
        const dist = Math.max(1.65, Math.min(controls.maxDistance, Math.hypot(dx, dy, dz)));
        orbitDistance = dist;
        orbitAzimuthRad = Math.atan2(dx, dz);
        orbitElevationDeg = Math.max(
          8,
          Math.min(86, (Math.asin(Math.max(-0.995, Math.min(0.995, dy / dist))) * 180) / Math.PI)
        );
      };
      controls.addEventListener("start", onControlsStart);
      controls.addEventListener("end", onControlsEnd);

      let envTarget: THREE.WebGLRenderTarget | null = null;
      if (!webglContextLost) {
        const pmrem = new THREE.PMREMGenerator(renderer);
        envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
        threeScene.environment = envTarget.texture;
        threeScene.environmentIntensity = 0.56;
        pmrem.dispose();
      }

      const hemiLight = new THREE.HemisphereLight(0xffe4be, 0x3b2f24, 0.85);
      threeScene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xffd59c, 2.05);
      keyLight.position.set(4.5, 6.2, 5.0);
      keyLight.target.position.set(0, 0.5, 0);
      keyLight.castShadow = !isSoftwareGl;
      if (!isSoftwareGl) {
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 25;
        keyLight.shadow.camera.left = -7;
        keyLight.shadow.camera.right = 7;
        keyLight.shadow.camera.top = 7;
        keyLight.shadow.camera.bottom = -7;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
        keyLight.shadow.radius = 3;
      }
      threeScene.add(keyLight);
      threeScene.add(keyLight.target);

      const rimLight = new THREE.DirectionalLight(0x8ec5ff, 0.92);
      rimLight.position.set(-4.5, 3.8, -3.5);
      threeScene.add(rimLight);

      const stageSet = buildStory3DStageSet();
      threeScene.add(stageSet.group);

      const weatherSystem = createStory3DWeatherSystem(isSoftwareGl);
      threeScene.add(weatherSystem.group);

      // Subtle golden selection ring beneath the currently edited actor
      const selRingGeo = new THREE.TorusGeometry(0.46, 0.018, 8, 42);
      const selRingMat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.48,
      });
      const selRing = new THREE.Mesh(selRingGeo, selRingMat);
      selRing.rotation.x = Math.PI / 2;
      selRing.position.y = 0.035;
      selRing.visible = false;
      threeScene.add(selRing);

      // Subtle cyan selection ring under currently selected custom scene prop
      const propSelRingGeo = new THREE.TorusGeometry(1.0, 0.028, 8, 48);
      const propSelRingMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });
      const propSelRing = new THREE.Mesh(propSelRingGeo, propSelRingMat);
      propSelRing.rotation.x = Math.PI / 2;
      propSelRing.position.y = 0.04;
      propSelRing.visible = false;
      threeScene.add(propSelRing);

      // Unlimited custom scene props (roads, bridges, houses, shops, trees, plants)
      const customPropsGroup = new THREE.Group();
      customPropsGroup.name = "customSceneProps";
      threeScene.add(customPropsGroup);

      // Interactive floor fence-line drawing & live 3D ghost preview
      const fenceDrawGroup = new THREE.Group();
      fenceDrawGroup.name = "fenceDrawPreview";
      fenceDrawGroup.visible = false;
      threeScene.add(fenceDrawGroup);

      const fenceLineGeo = new THREE.BufferGeometry();
      const fenceLineMat = new THREE.LineBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.96,
        depthTest: false,
      });
      const fenceLineMesh = new THREE.Line(fenceLineGeo, fenceLineMat);
      fenceLineMesh.renderOrder = 10;
      fenceDrawGroup.add(fenceLineMesh);

      const fenceCursorLineGeo = new THREE.BufferGeometry();
      const fenceCursorLineMat = new THREE.LineBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.92,
        depthTest: false,
      });
      const fenceCursorLine = new THREE.Line(fenceCursorLineGeo, fenceCursorLineMat);
      fenceCursorLine.renderOrder = 10;
      fenceCursorLine.visible = false;
      fenceDrawGroup.add(fenceCursorLine);

      const fenceStakeGeo = new THREE.CylinderGeometry(0.065, 0.085, 0.44, 10);
      const fenceStakeCapGeo = new THREE.SphereGeometry(0.095, 10, 8);
      const fenceStakeMat = new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.95,
      });
      const fenceStakeStartMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.96,
      });
      const fenceStakesGroup = new THREE.Group();
      fenceDrawGroup.add(fenceStakesGroup);

      const fenceGhostBoxGeo = new THREE.BoxGeometry(1, 1, 1);
      const fenceGhostMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
      const fenceGhostGateMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      const fenceGhostOutlineMat = new THREE.MeshBasicMaterial({
        color: 0xa7f3d0,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        wireframe: true,
      });
      const fenceGhostGroup = new THREE.Group();
      fenceDrawGroup.add(fenceGhostGroup);

      const fenceReticleGeo = new THREE.RingGeometry(0.2, 0.31, 24);
      const fenceReticleMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
        depthTest: false,
      });
      const fenceReticle = new THREE.Mesh(fenceReticleGeo, fenceReticleMat);
      fenceReticle.rotation.x = -Math.PI / 2;
      fenceReticle.position.y = 0.08;
      fenceReticle.renderOrder = 11;
      fenceReticle.visible = false;
      fenceDrawGroup.add(fenceReticle);

      const fenceCloseRingGeo = new THREE.RingGeometry(0.4, 0.56, 28);
      const fenceCloseRingMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthTest: false,
      });
      const fenceCloseRing = new THREE.Mesh(fenceCloseRingGeo, fenceCloseRingMat);
      fenceCloseRing.rotation.x = -Math.PI / 2;
      fenceCloseRing.position.y = 0.09;
      fenceCloseRing.renderOrder = 11;
      fenceCloseRing.visible = false;
      fenceDrawGroup.add(fenceCloseRing);

      let fenceHoverPoint: FenceLinePoint | null = null;
      let fencePointerDownPos: { x: number; y: number; pointerId: number } | null = null;
      let lastFencePlanSig = "";
      let lastFenceCursorSig = "";

      // Expandable, rotatable anti-aliased 3D ground grid overlay + interactive gizmo handles
      const snapGridGroup = new THREE.Group();
      snapGridGroup.position.y = 0.028;
      snapGridGroup.visible = false;
      const fullGridGeo = new THREE.PlaneGeometry(240, 240, 1, 1);
      fullGridGeo.rotateX(-Math.PI / 2);
      const fullGridMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        side: THREE.DoubleSide,
        uniforms: {
          uMinorStep: { value: DEFAULT_STORY3D_GRID_SETTINGS.minorStep },
          uMajorStep: { value: DEFAULT_STORY3D_GRID_SETTINGS.majorStep },
          uOpacity: { value: DEFAULT_STORY3D_GRID_SETTINGS.opacity },
          uFullExtend: { value: 1.0 },
          uBounds: {
            value: new THREE.Vector4(
              -DEFAULT_STORY3D_GRID_SETTINGS.halfWidthX,
              DEFAULT_STORY3D_GRID_SETTINGS.halfWidthX,
              -DEFAULT_STORY3D_GRID_SETTINGS.halfDepthZ,
              DEFAULT_STORY3D_GRID_SETTINGS.halfDepthZ
            ),
          },
          uMinorColor: { value: new THREE.Color(0xe2e8f0) },
          uMajorColor: { value: new THREE.Color(0x93c5fd) },
          uBoundsColor: { value: new THREE.Color(0xfbbf24) },
        },
        vertexShader: `
          varying vec2 vLocalXZ;
          varying vec3 vWorldPos;
          void main() {
            vLocalXZ = position.xz;
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldPos = worldPos.xyz;
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform float uMinorStep;
          uniform float uMajorStep;
          uniform float uOpacity;
          uniform float uFullExtend;
          uniform vec4 uBounds;
          uniform vec3 uMinorColor;
          uniform vec3 uMajorColor;
          uniform vec3 uBoundsColor;
          varying vec2 vLocalXZ;
          varying vec3 vWorldPos;

          void main() {
            vec2 coord = vLocalXZ;

            // Fine snap-step grid (fades smoothly with distance to avoid moire)
            vec2 subCoord = coord / max(uMinorStep, 0.05);
            vec2 subDeriv = max(fwidth(subCoord), vec2(0.0005));
            vec2 subGrid = abs(fract(subCoord - 0.5) - 0.5) / subDeriv;
            float subLine = 1.0 - min(min(subGrid.x, subGrid.y), 1.0);

            // Major grid lines in grid-local meters
            vec2 majorCoord = coord / max(uMajorStep, 0.25);
            vec2 majorDeriv = max(fwidth(majorCoord), vec2(0.0005));
            vec2 majorGrid = abs(fract(majorCoord - 0.5) - 0.5) / majorDeriv;
            float majorLine = 1.0 - min(min(majorGrid.x, majorGrid.y), 1.0);

            // Origin axes (local X=0, Z=0)
            float derivX = max(fwidth(coord.x), 0.0005);
            float derivZ = max(fwidth(coord.y), 0.0005);
            float xAxis = 1.0 - smoothstep(0.0, max(derivZ * 1.5, 0.009), abs(coord.y));
            float zAxis = 1.0 - smoothstep(0.0, max(derivX * 1.5, 0.009), abs(coord.x));
            float axisLine = max(xAxis, zAxis);

            // Highlighted amber border rectangle of active stage bounds
            float insideX = step(uBounds.x - 0.03, coord.x) * step(coord.x, uBounds.y + 0.03);
            float insideZ = step(uBounds.z - 0.03, coord.y) * step(coord.y, uBounds.w + 0.03);
            float distX = min(abs(coord.x - uBounds.x), abs(coord.x - uBounds.y));
            float distZ = min(abs(coord.y - uBounds.z), abs(coord.y - uBounds.w));
            float edgeX = (1.0 - smoothstep(0.0, max(derivX * 2.5, 0.025), distX)) * insideZ;
            float edgeZ = (1.0 - smoothstep(0.0, max(derivZ * 2.5, 0.025), distZ)) * insideX;
            float boundsLine = max(edgeX, edgeZ);

            // Subtle interior tint so user immediately feels the active grid zone
            float insideRect = insideX * insideZ;
            float extendMask = mix(insideRect, 1.0, uFullExtend);

            // Smooth horizon fade across the viewport span
            float dist = length(vWorldPos.xz - cameraPosition.xz);
            float subFade = 1.0 - smoothstep(18.0, 56.0, dist);
            float fullFade = 1.0 - smoothstep(46.0, 118.0, dist);

            float lineAlpha = max(subLine * 0.28 * subFade, majorLine * 0.54) * extendMask;
            float axisAlpha = axisLine * 0.68 * extendMask;
            float boundsAlpha = boundsLine * 0.96;
            float fillAlpha = insideRect * 0.045;

            float alpha = max(max(lineAlpha, axisAlpha), max(boundsAlpha, fillAlpha)) * fullFade * uOpacity;
            if (alpha < 0.008) discard;

            vec3 col = mix(uMinorColor, uMajorColor, clamp(majorLine * 0.92, 0.0, 1.0));
            col = mix(col, uBoundsColor, clamp(max(axisLine * 0.72, max(boundsLine, fillAlpha * 2.5)), 0.0, 1.0));
            gl_FragColor = vec4(col, alpha);
          }
        `,
      });
      const fullGridMesh = new THREE.Mesh(fullGridGeo, fullGridMat);
      fullGridMesh.renderOrder = 2;
      snapGridGroup.add(fullGridMesh);

      // Interactive 3D Resize & Rotate Gizmo Handles (attached to snapGridGroup so they rotate cleanly together)
      const gridGizmosGroup = new THREE.Group();
      gridGizmosGroup.position.y = 0.04;
      gridGizmosGroup.renderOrder = 6;
      snapGridGroup.add(gridGizmosGroup);

      const handleBarGeo = new THREE.BoxGeometry(0.9, 0.06, 0.14);
      const handleCornerGeo = new THREE.OctahedronGeometry(0.16, 0);
      const handleRotGeo = new THREE.SphereGeometry(0.2, 20, 16);
      const handleHitGeo = new THREE.SphereGeometry(0.46, 10, 8);
      const handleRingGeo = new THREE.TorusGeometry(1, 0.016, 8, 72);
      handleRingGeo.rotateX(Math.PI / 2);
      const stemGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.68, 8);
      stemGeo.rotateX(Math.PI / 2);

      const handleHitMat = new THREE.MeshBasicMaterial({
        visible: false,
      });
      const rotRingMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
      const rotRingMesh = new THREE.Mesh(handleRingGeo, rotRingMat);
      rotRingMesh.position.y = -0.02;
      rotRingMesh.renderOrder = 3;
      gridGizmosGroup.add(rotRingMesh);

      interface GridHandleEntry {
        kind: GridHandleKind;
        visual: THREE.Mesh;
        hitMesh: THREE.Mesh;
        mat: THREE.MeshBasicMaterial;
        baseColor: number;
        hoverColor: number;
        cursor: string;
        stem?: THREE.Mesh;
      }
      const gridHandles: GridHandleEntry[] = [];
      const registerGridHandle = (
        kind: GridHandleKind,
        geo: THREE.BufferGeometry,
        baseColor: number,
        hoverColor: number,
        cursor: string,
        withStem = false
      ): GridHandleEntry => {
        const mat = new THREE.MeshBasicMaterial({
          color: baseColor,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
        });
        const visual = new THREE.Mesh(geo, mat);
        visual.renderOrder = 7;
        const hitMesh = new THREE.Mesh(handleHitGeo, handleHitMat);
        hitMesh.userData.gridHandleKind = kind;
        gridGizmosGroup.add(visual);
        gridGizmosGroup.add(hitMesh);

        let stem: THREE.Mesh | undefined;
        if (withStem) {
          stem = new THREE.Mesh(stemGeo, mat);
          stem.renderOrder = 6;
          gridGizmosGroup.add(stem);
        }
        const entry: GridHandleEntry = {
          kind,
          visual,
          hitMesh,
          mat,
          baseColor,
          hoverColor,
          cursor,
          stem,
        };
        gridHandles.push(entry);
        return entry;
      };

      const hEdgePX = registerGridHandle("edge-px", handleBarGeo, 0xfbbf24, 0xfef08a, "ew-resize");
      hEdgePX.visual.rotation.y = Math.PI / 2;
      const hEdgeNX = registerGridHandle("edge-nx", handleBarGeo, 0xfbbf24, 0xfef08a, "ew-resize");
      hEdgeNX.visual.rotation.y = Math.PI / 2;
      const hEdgePZ = registerGridHandle("edge-pz", handleBarGeo, 0xfbbf24, 0xfef08a, "ns-resize");
      const hEdgeNZ = registerGridHandle("edge-nz", handleBarGeo, 0xfbbf24, 0xfef08a, "ns-resize");

      const hCornerPP = registerGridHandle("corner-px-pz", handleCornerGeo, 0xfde047, 0xffffff, "nwse-resize");
      const hCornerNP = registerGridHandle("corner-nx-pz", handleCornerGeo, 0xfde047, 0xffffff, "nesw-resize");
      const hCornerPN = registerGridHandle("corner-px-nz", handleCornerGeo, 0xfde047, 0xffffff, "nesw-resize");
      const hCornerNN = registerGridHandle("corner-nx-nz", handleCornerGeo, 0xfde047, 0xffffff, "nwse-resize");

      const hRotPZ = registerGridHandle("rotate-pz", handleRotGeo, 0x38bdf8, 0x7dd3fc, "grab", true);
      const hRotNZ = registerGridHandle("rotate-nz", handleRotGeo, 0x22d3ee, 0xa5f3fc, "grab", true);

      const syncGridVisuals = (
        g: Pick<Story3DGridSettings, "halfWidthX" | "halfDepthZ" | "minorStep" | "majorStep" | "opacity" | "fullExtend">,
        rotRad: number,
        activeHandleKind: GridHandleKind | null,
        hoverHandleKind: GridHandleKind | null
      ): void => {
        snapGridGroup.rotation.y = rotRad;
        fullGridMat.uniforms.uMinorStep.value = g.minorStep;
        fullGridMat.uniforms.uMajorStep.value = g.majorStep;
        fullGridMat.uniforms.uOpacity.value = g.opacity;
        fullGridMat.uniforms.uFullExtend.value = g.fullExtend ? 1.0 : 0.0;
        fullGridMat.uniforms.uBounds.value.set(
          -g.halfWidthX,
          g.halfWidthX,
          -g.halfDepthZ,
          g.halfDepthZ
        );

        const hx = g.halfWidthX;
        const hz = g.halfDepthZ;
        const rotOffsetZ = getRotateHandleOffsetZ(hz);
        const edgeScaleX = Math.max(0.7, Math.min(2.2, hz * 0.45));
        const edgeScaleZ = Math.max(0.7, Math.min(2.2, hx * 0.35));

        const camDist = camera.position.length();
        const handleDistScale = Math.max(1.0, Math.min(2.8, camDist / 7.5));
        const place = (entry: GridHandleEntry, x: number, z: number, baseScaleX = 1, baseScaleY = 1, baseScaleZ = 1) => {
          const isHot = entry.kind === activeHandleKind || entry.kind === hoverHandleKind;
          const pop = (isHot ? 1.28 : 1.0) * handleDistScale;
          entry.visual.position.set(x, isHot ? 0.08 : 0.03, z);
          entry.hitMesh.position.set(x, 0.06, z);
          entry.hitMesh.scale.setScalar(handleDistScale);
          entry.visual.scale.set(baseScaleX * pop, baseScaleY * pop, baseScaleZ * pop);
          entry.mat.color.setHex(isHot ? entry.hoverColor : entry.baseColor);
          entry.mat.opacity = isHot ? 1.0 : 0.92;
        };

        place(hEdgePX, hx, 0, edgeScaleX, 1, 1);
        place(hEdgeNX, -hx, 0, edgeScaleX, 1, 1);
        place(hEdgePZ, 0, hz, edgeScaleZ, 1, 1);
        place(hEdgeNZ, 0, -hz, edgeScaleZ, 1, 1);

        place(hCornerPP, hx, hz);
        place(hCornerNP, -hx, hz);
        place(hCornerPN, hx, -hz);
        place(hCornerNN, -hx, -hz);

        place(hRotPZ, 0, rotOffsetZ);
        if (hRotPZ.stem) {
          hRotPZ.stem.position.set(0, 0.01, hz + 0.34);
        }
        place(hRotNZ, 0, -rotOffsetZ);
        if (hRotNZ.stem) {
          hRotNZ.stem.position.set(0, 0.01, -hz - 0.34);
        }

        const ringRadius = Math.max(hx, hz) + 0.68;
        rotRingMesh.scale.set(ringRadius, 1, ringRadius);
        const rotHot =
          activeHandleKind === "rotate-pz" ||
          activeHandleKind === "rotate-nz" ||
          hoverHandleKind === "rotate-pz" ||
          hoverHandleKind === "rotate-nz";
        rotRingMat.opacity = rotHot ? 0.78 : 0.32;
        rotRingMat.color.setHex(rotHot ? 0x7dd3fc : 0x38bdf8);
      };

      threeScene.add(snapGridGroup);

      // Subtle landing crosshair projected beneath dragged actor
      const dragCrosshairGroup = new THREE.Group();
      dragCrosshairGroup.position.y = 0.032;
      dragCrosshairGroup.visible = false;
      const crossLineGeo = new THREE.BufferGeometry();
      crossLineGeo.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(
          [-0.42, 0, 0, 0.42, 0, 0, 0, 0, -0.42, 0, 0, 0.42],
          3
        )
      );
      const crossLineMat = new THREE.LineBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      });
      const crossLines = new THREE.LineSegments(crossLineGeo, crossLineMat);
      const crossRingGeo = new THREE.RingGeometry(0.32, 0.37, 36);
      const crossRingMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const crossRing = new THREE.Mesh(crossRingGeo, crossRingMat);
      crossRing.rotation.x = -Math.PI / 2;
      dragCrosshairGroup.add(crossLines, crossRing);
      threeScene.add(dragCrosshairGroup);

      // Shared drag state (kept purely imperative to avoid 60Hz React re-renders)
      interface ActiveDragState {
        actorId: string;
        pointerId: number;
        nameKm: string;
        grabOffsetX: number;
        grabOffsetZ: number;
        startClientX: number;
        startClientY: number;
        currentX: number;
        currentZ: number;
        moved: boolean;
        isWildlife: boolean;
        avoidedObstacleLabelKm: string | null;
      }
      interface ActiveGridDragState {
        kind: GridHandleKind;
        pointerId: number;
        startPointerAngleRad: number;
        startRotationDeg: number;
        liveSettings: Story3DGridSettings;
      }
      let activeDrag: ActiveDragState | null = null;
      interface ActivePropDragState {
        propId: string;
        pointerId: number;
        nameKm: string;
        grabOffsetX: number;
        grabOffsetZ: number;
        startClientX: number;
        startClientY: number;
        currentX: number;
        currentZ: number;
        moved: boolean;
      }
      let activePropDrag: ActivePropDragState | null = null;
      let activeGridDrag: ActiveGridDragState | null = null;
      let hoveredActorId: string | null = null;
      let hoveredPropId: string | null = null;
      let hoveredGridHandle: GridHandleKind | null = null;
      let visualGridRotRad = (DEFAULT_STORY3D_GRID_SETTINGS.rotationDeg * Math.PI) / 180;
      let spinAnimState: {
        id: number;
        startRad: number;
        targetRad: number;
        elapsedSec: number;
        durationSec: number;
      } | null = null;
      let lastSpinCmdId = gridSpinCmd?.id ?? 0;
      let lastCommittedHold: { actorId: string; x: number; z: number; expiresAt: number } | null = null;
      let lastCommittedPropHold: { propId: string; x: number; z: number; expiresAt: number } | null = null;
      let lastHoverRaycastMs = 0;
      let lastPointerX: number | null = null;
      let lastPointerY: number | null = null;
      let lastPointerMs = 0;

      const maxAnisotropy = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
      const propPool = createStory3DScenePropPool(maxAnisotropy);
      const propNodes = new Map<string, { propType: Story3DScenePropType; group: THREE.Group; phase: number }>();
      let prevShopDoorOverrides = new Map<string, boolean>();
      const autoVehicleLivePos = new Map<
        string,
        { x: number; z: number; yaw: number; traveledAccum: number; steerAngle: number; speed: number }
      >();
      const rigCache = new Map<string, CachedActorRig>();
      const navRuntimes = new Map<string, Story3DNavRuntime>();
      const socialRuntimes = new Map<string, SocialActorRuntime>();
      const persistentPosByCharId = new Map<
        string,
        { x: number; z: number; yaw: number; backgroundId: Story3DBackgroundId }
      >();
      const actorCharIdByActorId = new Map<string, string>();
      const boardingRuntimes = new Map<string, CarBoardingRuntime>();
      const doorOpenByCar = new Map<string, { left: number; right: number }>();
      const aircraftTouchPulseUntil = new Map<string, number>();
      const weaponTouchBurstUntil = new Map<string, number>();
      const fireFlareBurstUntil = new Map<string, number>();
      const waterSplashBurstUntil = new Map<string, number>();
      const farmWorkBurstUntil = new Map<string, number>();
      const constructionWorkBurstUntil = new Map<string, number>();
      const petPlayBurstUntil = new Map<string, number>();
      const khmerMusicBurstUntil = new Map<string, number>();
      const lastKhmerMusicSpeakAt = new Map<string, number>();
      const lastKhmerMusicBubbleByActor = new Map<
        string,
        { text: string; untilSec: number; startSec: number; instId: string }
      >();
      let lastKhmerAutoChimeAt = -10;
      const petRoamRuntimes = new Map<string, PetRoamRuntime>();
      const wildlifeFreeRoamRuntimes = new Map<string, { rt: PetRoamRuntime; traveledAccum: number }>();
      const _petHumans: PetRoamHumanSnapshot[] = [];
      const _petObstacles: PetRoamObstacle[] = [];
      const _wildlifeHumans: PetRoamHumanSnapshot[] = [];
      const _wildlifeObstacles: PetRoamObstacle[] = [];
      const _activePetBadges: Array<{ id: string; x: number; y: number; z: number; text: string }> = [];
      let boardingInitializedSceneId: string | null = null;
      const bubbleProjectVec = new THREE.Vector3();
      const lastSocialBubbleTextByActor = new Map<string, string>();
      const lastSocialBubbleLineByActor = new Map<string, string>();
      const socialNeuralSpeech = createSocialNeuralSpeechController({
        onError: (msg) => stateRef.current.onSocialVoiceError?.(msg),
      });
      let lastSocialLiveVoiceEngine: SocialLiveVoiceEngine =
        stateRef.current.socialLiveVoiceEngine ?? "edge";
      let lastSocialSpeakCharacterName: boolean =
        stateRef.current.socialSpeakCharacterName !== false;
      const socialAiDialogue = createSocialAiDialogueController({
        maxRecentLines: 100,
      });
      const lastSoloAiTurnByActor = new Map<string, number>();
      let lastSpeakerCloudKey = "";
      let lastSpeakerCloudLineKey = "";
      const mouthShapeByActorId = new Map<string, SpeechMouthShape>();
      let lastStageVisemeLabel = "rest";
      let lastStageMouthOpen = 0;

      let lastNavResetNonce = resetNavNonceRef.current;
      let lastPickFruitNonce = pickFruitRequestRef.current.nonce;
      let lastRegrowFruitNonce = regrowFruitRequestRef.current.nonce;
      let lastBuyShopNonce = buyShopRequestRef.current.nonce;
      let lastSellShopNonce = sellShopRequestRef.current.nonce;
      let lastVisitHouseNonce = visitHouseRequestRef.current.nonce;
      let lastCookMeatNonce = cookMeatRequestRef.current.nonce;
      let lastRestockMeatNonce = restockMeatRequestRef.current.nonce;
      let lastDineNonce = dineRequestRef.current.nonce;
      let lastRestockDiningNonce = restockDiningRequestRef.current.nonce;
      const manualFruitActorIds = new Set<string>();
      const manualShopActorIds = new Set<string>();
      const manualHouseActorIds = new Set<string>();
      const manualMeatActorIds = new Set<string>();
      const manualDiningActorIds = new Set<string>();
      const fruitHarvestState = new Map<
        string,
        { pickedAtByIndex: Map<number, number>; shakeUntilSec: number }
      >();
      const meatStockState = new Map<
        string,
        { takenCount: number; bounceUntilSec: number }
      >();
      const diningStockState = new Map<
        string,
        { takenCount: number; bounceUntilSec: number }
      >();
      const lastSeenPickSeqByActor = new Map<string, number>();
      const lastSeenMeatPickSeqByActor = new Map<string, number>();
      const lastSeenDiningSeqByActor = new Map<string, number>();
      const diningAudioTracker = createDiningAudioTrackerState();
      const heldFruitByActor = new Map<
        string,
        { propType: Story3DScenePropType; group: THREE.Group; parent: THREE.Object3D }
      >();
      const heldShopItemByActor = new Map<
        string,
        { propType: Story3DScenePropType; group: THREE.Group; parent: THREE.Object3D }
      >();
      const heldMeatByActor = new Map<
        string,
        { propType: Story3DScenePropType; cooked: boolean; group: THREE.Group; parent: THREE.Object3D }
      >();
      const heldDiningByActor = new Map<
        string,
        { propType: Story3DScenePropType; group: THREE.Group; parent: THREE.Object3D }
      >();
      const FRUIT_REGROW_DELAY_SEC = 9.0;
      const FRUIT_REGROW_DUR_SEC = 4.0;
      const FRUIT_SHAKE_DUR_SEC = 0.72;
      let currentBgId: Story3DBackgroundId | null = null;
      let currentMoodKey = "";
      let activePalette = {
        fogColor: 0x4b3b4e,
        keyLightColor: 0xffd59c,
        keyLightIntensity: 2.05,
        rimLightColor: 0x8ec5ff,
        hemiSky: 0xffe4be,
        hemiGround: 0x3b2f24,
      };
      let lastFrameMs = performance.now();

      const applyBackgroundIfNeeded = (
        bgId: Story3DBackgroundId,
        moodEmotion: DollEmotion | null
      ): void => {
        const bgChanged = currentBgId !== bgId;
        const moodKey = moodEmotion ? `${bgId}:${moodEmotion}` : `${bgId}:base`;
        if (!bgChanged && currentMoodKey === moodKey) return;
        currentBgId = bgId;
        currentMoodKey = moodKey;
        const baseTheme = stageSet.setBackground(bgId);
        activePalette = moodEmotion ? resolveEmotionLightingProfile(moodEmotion) : baseTheme;
      };

      const targetLookAt = new THREE.Vector3();
      const targetPos = new THREE.Vector3();
      const contactWorld = new THREE.Vector3();
      const drinkContacts: Array<{ x: number; z: number; strength: number }> = [];
      const actorGroundYById = new Map<string, number>();

      // Reusable water wading ripple ring pool for characters stepping into lakes/rivers/ponds
      const wadeRingGeo = new THREE.RingGeometry(0.32, 0.42, 28);
      wadeRingGeo.rotateX(-Math.PI / 2);
      const wadeRipplePool: Array<{
        ringA: THREE.Mesh;
        ringB: THREE.Mesh;
        matA: THREE.MeshBasicMaterial;
        matB: THREE.MeshBasicMaterial;
      }> = [];
      for (let r = 0; r < 8; r += 1) {
        const matA = new THREE.MeshBasicMaterial({
          color: 0xe6fbff,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const matB = new THREE.MeshBasicMaterial({
          color: 0xcdf6ff,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const ringA = new THREE.Mesh(wadeRingGeo, matA);
        const ringB = new THREE.Mesh(wadeRingGeo, matB);
        ringA.visible = false;
        ringB.visible = false;
        threeScene.add(ringA, ringB);
        wadeRipplePool.push({ ringA, ringB, matA, matB });
      }
      const wadeContacts: Array<{
        x: number;
        z: number;
        surfaceY: number;
        strength: number;
        scale: number;
      }> = [];
      let selectedTerrainY = 0;
      let selectedTerrainLabelKm = "";

      let disposed = false;
      let rafId = 0;
      let timeoutId = 0;
      let clockBaseMs = performance.now();

      const renderFrame = (nowMs: number): void => {
        if (webglContextLost || renderer.getContext().isContextLost()) {
          return;
        }
        const s = stateRef.current;
        const activeScene = s.scene;
        const wallTimeSec = (nowMs - clockBaseMs) * 0.001;
        const dt = Math.min(0.1, Math.max(0.008, (nowMs - lastFrameMs) * 0.001));
        lastFrameMs = nowMs;

        if (activeScene) {
          const leadActor = activeScene.actors.find((a) => a.isSpeaking) ?? activeScene.actors[0] ?? null;
          const moodEmotion =
            activeScene.useEmotionLighting && leadActor ? leadActor.emotion : null;
          applyBackgroundIfNeeded(activeScene.backgroundId, moodEmotion);

          const lit = normalizeStageLighting(activeScene.lighting, activeScene.backgroundId);
          const sunCoords = computeSunLightPosition(lit.sunAzimuthDeg, lit.sunElevationDeg, 9.1);
          _scratchSunPos.set(sunCoords[0], sunCoords[1], sunCoords[2]);
          const lightDamp = 1 - Math.exp(-8.5 * dt);
          keyLight.position.lerp(_scratchSunPos, lightDamp);
          // Swing rim backlight opposite the sun azimuth for natural cinematic separation
          const rimOppAzRad = ((lit.sunAzimuthDeg + 170) * Math.PI) / 180;
          rimLight.position.x = THREE.MathUtils.lerp(rimLight.position.x, Math.sin(rimOppAzRad) * 5.8, lightDamp);
          rimLight.position.z = THREE.MathUtils.lerp(rimLight.position.z, Math.cos(rimOppAzRad) * 5.8, lightDamp);
          rimLight.position.y = THREE.MathUtils.lerp(rimLight.position.y, 2.4 + (1 - lit.sunElevationDeg / 85) * 2.2, lightDamp);

          _scratchKeyColor.setHex(activePalette.keyLightColor);
          _scratchRimColor.setHex(activePalette.rimLightColor);
          _scratchFogColor.setHex(activePalette.fogColor);
          _scratchHemiSky.setHex(activePalette.hemiSky);
          _scratchHemiGround.setHex(activePalette.hemiGround);

          // Subtle natural golden shift at very low sun elevation + user warmth control
          const lowSunWarmth = Math.max(0, (24 - lit.sunElevationDeg) / 24) * 0.25;
          const totalWarmth = Math.max(-1, Math.min(1, lit.warmth + lowSunWarmth));
          if (totalWarmth > 0.005) {
            _scratchKeyColor.lerp(WARM_TINT_COLOR, totalWarmth * 0.52);
            _scratchFogColor.lerp(WARM_FOG_COLOR, totalWarmth * 0.42);
            _scratchHemiSky.lerp(WARM_TINT_COLOR, totalWarmth * 0.26);
          } else if (totalWarmth < -0.005) {
            const coolAmt = -totalWarmth;
            _scratchKeyColor.lerp(COOL_TINT_COLOR, coolAmt * 0.62);
            _scratchRimColor.lerp(COOL_TINT_COLOR, coolAmt * 0.35);
            _scratchFogColor.lerp(COOL_FOG_COLOR, coolAmt * 0.55);
            _scratchHemiSky.lerp(COOL_TINT_COLOR, coolAmt * 0.38);
          }

          keyLight.color.lerp(_scratchKeyColor, lightDamp);
          rimLight.color.lerp(_scratchRimColor, lightDamp);
          fog.color.lerp(_scratchFogColor, lightDamp);
          hemiLight.color.lerp(_scratchHemiSky, lightDamp);
          hemiLight.groundColor.lerp(_scratchHemiGround, lightDamp);

          const elevFactor = 0.78 + 0.26 * Math.sin((lit.sunElevationDeg * Math.PI) / 180);
          keyLight.intensity = THREE.MathUtils.lerp(
            keyLight.intensity,
            activePalette.keyLightIntensity * lit.sunIntensity * elevFactor,
            lightDamp
          );
          rimLight.intensity = THREE.MathUtils.lerp(rimLight.intensity, 0.92 * lit.rimIntensity, lightDamp);
          hemiLight.intensity = THREE.MathUtils.lerp(
            hemiLight.intensity,
            0.72 + (lit.sunElevationDeg / 85) * 0.28,
            lightDamp
          );
          const frameWeatherLinked = isWeatherMoodLinkEnabled(activeScene.weather);
          const frameWeatherLink = resolveWeatherMoodLink(activeScene.weather);
          const targetFogDensity = Math.min(
            0.14,
            Math.max(0, lit.fogDensity + (frameWeatherLinked ? frameWeatherLink.fogTintShift : 0))
          );
          fog.density = THREE.MathUtils.lerp(fog.density, targetFogDensity, lightDamp);
          stageSet.setAtmosphere?.({
            fogDensity: fog.density,
            sunAzimuthDeg: lit.sunAzimuthDeg,
            sunElevationDeg: lit.sunElevationDeg,
          });
          stageSet.update(wallTimeSec);
          weatherSystem.update(dt, wallTimeSec, activeScene.weather);

          const liveActorKeys = new Set<string>();
          let selectedWorldPos: { x: number; z: number } | null = null;
          let selectedIsWildlife = false;
          drinkContacts.length = 0;
          lastStageVisemeLabel = "rest";
          lastStageMouthOpen = 0;

          // Keep ambient animations alive smoothly even when paused!
          const sampleTime = s.isPlaying ? s.localTimeSec : s.localTimeSec + wallTimeSec * 0.65;

          // Resolve exact voice-locked timing once per frame so popping text & lip-sync match voice seconds
          const voiceAudioEl = s.voiceAudioRef?.current ?? null;
          const liveAudioDur =
            voiceAudioEl &&
            Number.isFinite(voiceAudioEl.duration) &&
            voiceAudioEl.duration > 0.15
              ? voiceAudioEl.duration
              : null;
          const effectiveVoiceDur =
            typeof s.voiceDurationSec === "number" && s.voiceDurationSec > 0.1
              ? liveAudioDur ?? s.voiceDurationSec
              : null;
          const liveAudioTime =
            effectiveVoiceDur !== null &&
            voiceAudioEl &&
            (s.isVoicePreviewing || (s.isPlaying && !voiceAudioEl.paused)) &&
            Number.isFinite(voiceAudioEl.currentTime)
              ? voiceAudioEl.currentTime
              : null;
          const subtitleTiming = resolveStory3DSubtitleTiming({
            isPlaying: s.isPlaying,
            isVoicePreviewing: Boolean(s.isVoicePreviewing),
            localTimeSec: sampleTime,
            sceneDurationSec: activeScene?.durationSec ?? 5,
            voiceDurationSec: effectiveVoiceDur,
            voiceCurrentTimeSec: liveAudioTime,
            voiceEnded: Boolean(
              effectiveVoiceDur !== null &&
                voiceAudioEl?.ended &&
                (s.isVoicePreviewing || s.isPlaying)
            ),
            wallTimeSec,
            idleWordDurationSec: 0.48,
          });
          const holdExpired = !lastCommittedHold || nowMs >= lastCommittedHold.expiresAt;
          if (holdExpired) lastCommittedHold = null;
          const overridePos = activeDrag
            ? { actorId: activeDrag.actorId, x: activeDrag.currentX, z: activeDrag.currentZ }
            : lastCommittedHold;

          if (resetNavNonceRef.current !== lastNavResetNonce) {
            lastNavResetNonce = resetNavNonceRef.current;
            navRuntimes.clear();
            socialRuntimes.clear();
            autoVehicleLivePos.clear();
            persistentPosByCharId.clear();
            actorCharIdByActorId.clear();
            manualFruitActorIds.clear();
            manualShopActorIds.clear();
            manualHouseActorIds.clear();
            manualMeatActorIds.clear();
            manualDiningActorIds.clear();
            lastSeenPickSeqByActor.clear();
            lastSeenMeatPickSeqByActor.clear();
            lastSeenDiningSeqByActor.clear();
            resetDiningAudioTrackerState(diningAudioTracker);
            heldFruitByActor.forEach((hf) => {
              hf.parent.remove(hf.group);
            });
            heldFruitByActor.clear();
            heldShopItemByActor.forEach((hs) => {
              hs.parent.remove(hs.group);
            });
            heldShopItemByActor.clear();
            heldMeatByActor.forEach((hm) => {
              hm.parent.remove(hm.group);
            });
            heldMeatByActor.clear();
            heldDiningByActor.forEach((hd) => {
              hd.parent.remove(hd.group);
            });
            heldDiningByActor.clear();
          }

          const socialEnabled = Boolean(activeScene.socialLife || activeScene.autoLife);
          const autoLifeEnabled = Boolean(activeScene.autoLife);

          // Handle manual regrow request from UI panel
          if (regrowFruitRequestRef.current.nonce !== lastRegrowFruitNonce) {
            lastRegrowFruitNonce = regrowFruitRequestRef.current.nonce;
            const targetId = regrowFruitRequestRef.current.propId;
            if (targetId) {
              const st = fruitHarvestState.get(targetId);
              if (st) {
                st.pickedAtByIndex.clear();
                st.shakeUntilSec = wallTimeSec + 0.35;
              }
            } else {
              fruitHarvestState.forEach((st) => {
                st.pickedAtByIndex.clear();
                st.shakeUntilSec = wallTimeSec + 0.35;
              });
            }
          }

          // Compute live available fruit count per fruit tree (cleaning fully regrown fruits)
          const availableFruitByPropId = new Map<string, number>();
          const propsForFruit = activeScene.props ?? [];
          for (let fi = 0; fi < propsForFruit.length; fi += 1) {
            const fp = propsForFruit[fi];
            if (!isFruitTreePropType(fp.propType)) continue;
            const spec = getFruitTreeSpec(fp.propType);
            if (!spec) continue;
            const st = fruitHarvestState.get(fp.id);
            if (st) {
              st.pickedAtByIndex.forEach((pickedAt, fruitIdx) => {
                if (wallTimeSec >= pickedAt + FRUIT_REGROW_DELAY_SEC + FRUIT_REGROW_DUR_SEC) {
                  st.pickedAtByIndex.delete(fruitIdx);
                }
              });
              availableFruitByPropId.set(fp.id, Math.max(0, spec.fruitCount - st.pickedAtByIndex.size));
            } else {
              availableFruitByPropId.set(fp.id, spec.fruitCount);
            }
          }
          const fruitTreeTargets = getFruitTreeInteractionTargets(
            propsForFruit,
            availableFruitByPropId
          );

          // Handle manual pick-and-eat trigger even when Social Life / Auto-Life is OFF
          if (pickFruitRequestRef.current.nonce !== lastPickFruitNonce) {
            lastPickFruitNonce = pickFruitRequestRef.current.nonce;
            const reqPropId = pickFruitRequestRef.current.propId;
            const targetTree = reqPropId
              ? fruitTreeTargets.find((t) => t.id === reqPropId)
              : fruitTreeTargets.find((t) => t.availableCount > 0) ?? fruitTreeTargets[0];
            if (targetTree) {
              // Auto-regrow requested tree if it was picked empty so manual button always succeeds
              if (targetTree.availableCount <= 0) {
                const st = fruitHarvestState.get(targetTree.id);
                if (st) {
                  st.pickedAtByIndex.clear();
                  targetTree.availableCount = targetTree.maxCount;
                  availableFruitByPropId.set(targetTree.id, targetTree.maxCount);
                }
              }
              const dollCandidates = activeScene.actors
                .map((a, idx) => ({ a, idx }))
                .filter(
                  ({ a }) =>
                    !isStory3DVehicleCharacterId(a.characterId) &&
                    !isStory3DWildlifeCharacterId(a.characterId) &&
                    !normalizeSeatAssignment(a.seatAssignment)
                );
              if (dollCandidates.length > 0) {
                const selectedDoll = s.selectedActorId
                  ? dollCandidates.find(({ a }) => a.id === s.selectedActorId)
                  : undefined;
                const chosenDoll =
                  selectedDoll ??
                  [...dollCandidates].sort((p, q) => {
                    const prt = socialRuntimes.get(p.a.id);
                    const qrt = socialRuntimes.get(q.a.id);
                    const px = prt ? prt.x : p.a.x;
                    const pz = prt ? prt.z : p.a.z;
                    const qx = qrt ? qrt.x : q.a.x;
                    const qz = qrt ? qrt.z : q.a.z;
                    return (
                      Math.hypot(px - targetTree.treeX, pz - targetTree.treeZ) -
                      Math.hypot(qx - targetTree.treeX, qz - targetTree.treeZ)
                    );
                  })[0];
                let dRt = socialRuntimes.get(chosenDoll.a.id);
                if (!dRt) {
                  dRt = createSocialActorRuntime(
                    chosenDoll.a.id,
                    chosenDoll.a.x,
                    chosenDoll.a.z,
                    chosenDoll.a.facingYaw,
                    chosenDoll.idx,
                    chosenDoll.a.characterId
                  );
                  socialRuntimes.set(chosenDoll.a.id, dRt);
                  actorCharIdByActorId.set(chosenDoll.a.id, chosenDoll.a.characterId);
                }
                const liveGridForPick = activeGridDrag
                  ? activeGridDrag.liveSettings
                  : s.gridSettings;
                const pickRoamArea = resolveSocialRoamArea(liveGridForPick);
                if (beginFruitPickTrip(dRt, fruitTreeTargets, pickRoamArea.bounds, targetTree.id)) {
                  if (!socialEnabled) {
                    manualFruitActorIds.add(chosenDoll.a.id);
                  }
                }
              }
            }
          }

          // Handle manual buy / sell requests from UI panel (works even when Social Life is OFF)
          const pendingShopAction: { mode: "buy" | "sell"; propId?: string } | null =
            buyShopRequestRef.current.nonce !== lastBuyShopNonce
              ? ((lastBuyShopNonce = buyShopRequestRef.current.nonce),
                { mode: "buy", propId: buyShopRequestRef.current.propId })
              : sellShopRequestRef.current.nonce !== lastSellShopNonce
                ? ((lastSellShopNonce = sellShopRequestRef.current.nonce),
                  { mode: "sell", propId: sellShopRequestRef.current.propId })
                : null;
          if (pendingShopAction) {
            const shopTargetList = getShopInteractionTargets(activeScene.props).map((shop) => ({
              ...shop,
              isOpen: true,
            }));
            const targetShop = pendingShopAction.propId
              ? shopTargetList.find((sh) => sh.id === pendingShopAction.propId)
              : shopTargetList[0];
            if (targetShop) {
              const dollCandidates = activeScene.actors
                .map((a, idx) => ({ a, idx }))
                .filter(
                  ({ a }) =>
                    !isStory3DVehicleCharacterId(a.characterId) &&
                    !isStory3DWildlifeCharacterId(a.characterId) &&
                    !normalizeSeatAssignment(a.seatAssignment)
                );
              if (dollCandidates.length > 0) {
                const selectedDoll = s.selectedActorId
                  ? dollCandidates.find((c) => c.a.id === s.selectedActorId)
                  : undefined;
                const chosenDoll =
                  selectedDoll ??
                  [...dollCandidates].sort((p, q) => {
                    const prt = socialRuntimes.get(p.a.id);
                    const qrt = socialRuntimes.get(q.a.id);
                    const px = prt ? prt.x : p.a.x;
                    const pz = prt ? prt.z : p.a.z;
                    const qx = qrt ? qrt.x : q.a.x;
                    const qz = qrt ? qrt.z : q.a.z;
                    return (
                      Math.hypot(px - targetShop.doorOutsideX, pz - targetShop.doorOutsideZ) -
                      Math.hypot(qx - targetShop.doorOutsideX, qz - targetShop.doorOutsideZ)
                    );
                  })[0];
                let dRt = socialRuntimes.get(chosenDoll.a.id);
                if (!dRt) {
                  dRt = createSocialActorRuntime(
                    chosenDoll.a.id,
                    chosenDoll.a.x,
                    chosenDoll.a.z,
                    chosenDoll.a.facingYaw,
                    chosenDoll.idx,
                    chosenDoll.a.characterId
                  );
                  socialRuntimes.set(chosenDoll.a.id, dRt);
                  actorCharIdByActorId.set(chosenDoll.a.id, chosenDoll.a.characterId);
                }
                const liveGridForShop = activeGridDrag
                  ? activeGridDrag.liveSettings
                  : s.gridSettings;
                const shopRoamArea = resolveSocialRoamArea(liveGridForShop);
                const started =
                  pendingShopAction.mode === "sell"
                    ? beginShopSellTrip(dRt, shopTargetList, shopRoamArea.bounds, targetShop.id)
                    : beginShopTrip(dRt, shopTargetList, shopRoamArea.bounds, targetShop.id);
                if (started && !socialEnabled) {
                  manualShopActorIds.add(chosenDoll.a.id);
                }
              }
            }
          }

          // Handle manual house enter/exit & stair-climbing requests from UI panel (works even when Social Life is OFF)
          if (visitHouseRequestRef.current.nonce !== lastVisitHouseNonce) {
            lastVisitHouseNonce = visitHouseRequestRef.current.nonce;
            const reqHouseId = visitHouseRequestRef.current.propId;
            const houseTargetList = getHouseInteractionTargets(activeScene.props);
            const targetHouse = reqHouseId
              ? houseTargetList.find((hh) => hh.id === reqHouseId)
              : houseTargetList[0];
            if (targetHouse) {
              const approachX =
                targetHouse.hasStairs && targetHouse.stairBottomX !== undefined
                  ? targetHouse.stairBottomX
                  : targetHouse.doorOutsideX;
              const approachZ =
                targetHouse.hasStairs && targetHouse.stairBottomZ !== undefined
                  ? targetHouse.stairBottomZ
                  : targetHouse.doorOutsideZ;
              const dollCandidates = activeScene.actors
                .map((a, idx) => ({ a, idx }))
                .filter(
                  ({ a }) =>
                    !isStory3DVehicleCharacterId(a.characterId) &&
                    !isStory3DWildlifeCharacterId(a.characterId) &&
                    !normalizeSeatAssignment(a.seatAssignment)
                );
              if (dollCandidates.length > 0) {
                const selectedDoll = s.selectedActorId
                  ? dollCandidates.find((c) => c.a.id === s.selectedActorId)
                  : undefined;
                const chosenDoll =
                  selectedDoll ??
                  [...dollCandidates].sort((p, q) => {
                    const prt = socialRuntimes.get(p.a.id);
                    const qrt = socialRuntimes.get(q.a.id);
                    const px = prt ? prt.x : p.a.x;
                    const pz = prt ? prt.z : p.a.z;
                    const qx = qrt ? qrt.x : q.a.x;
                    const qz = qrt ? qrt.z : q.a.z;
                    return (
                      Math.hypot(px - approachX, pz - approachZ) -
                      Math.hypot(qx - approachX, qz - approachZ)
                    );
                  })[0];
                let dRt = socialRuntimes.get(chosenDoll.a.id);
                if (!dRt) {
                  dRt = createSocialActorRuntime(
                    chosenDoll.a.id,
                    chosenDoll.a.x,
                    chosenDoll.a.z,
                    chosenDoll.a.facingYaw,
                    chosenDoll.idx,
                    chosenDoll.a.characterId
                  );
                  socialRuntimes.set(chosenDoll.a.id, dRt);
                  actorCharIdByActorId.set(chosenDoll.a.id, chosenDoll.a.characterId);
                }
                const started = beginHouseSleepTrip(dRt, houseTargetList, targetHouse.id, "visit");
                if (started && !socialEnabled) {
                  manualHouseActorIds.add(chosenDoll.a.id);
                }
              }
            }
          }

          // Handle manual meat restock request from UI panel
          if (restockMeatRequestRef.current.nonce !== lastRestockMeatNonce) {
            lastRestockMeatNonce = restockMeatRequestRef.current.nonce;
            const reqMeatId = restockMeatRequestRef.current.propId;
            if (reqMeatId) {
              const st = meatStockState.get(reqMeatId);
              if (st) {
                st.takenCount = 0;
                st.bounceUntilSec = wallTimeSec + 0.35;
              } else {
                meatStockState.set(reqMeatId, { takenCount: 0, bounceUntilSec: wallTimeSec + 0.35 });
              }
            } else {
              meatStockState.forEach((st) => {
                st.takenCount = 0;
                st.bounceUntilSec = wallTimeSec + 0.35;
              });
            }
          }

          // Compute live available portions for meat platters & cooking stations
          const availableMeatByPropId = new Map<string, number>();
          for (let mi = 0; mi < propsForFruit.length; mi += 1) {
            const mp = propsForFruit[mi];
            if (!isMeatPropType(mp.propType)) continue;
            const mSpec = getMeatSpec(mp.propType);
            if (!mSpec) continue;
            const st = meatStockState.get(mp.id);
            const taken = st ? Math.min(mSpec.portionCount, Math.max(0, st.takenCount)) : 0;
            availableMeatByPropId.set(mp.id, Math.max(0, mSpec.portionCount - taken));
          }
          const meatTargets = getMeatInteractionTargets(propsForFruit, availableMeatByPropId);
          const cookingStationTargets = getCookingStationTargets(propsForFruit);

          // Handle manual cook-and-eat trigger even when Social Life / Auto-Life is OFF
          if (cookMeatRequestRef.current.nonce !== lastCookMeatNonce) {
            lastCookMeatNonce = cookMeatRequestRef.current.nonce;
            const reqMeatId = cookMeatRequestRef.current.propId;
            const targetMeat = reqMeatId
              ? meatTargets.find((m) => m.id === reqMeatId)
              : meatTargets.find((m) => m.availableCount > 0) ?? meatTargets[0];
            if (targetMeat) {
              if (targetMeat.availableCount <= 0) {
                const st = meatStockState.get(targetMeat.id);
                if (st) {
                  st.takenCount = 0;
                  st.bounceUntilSec = wallTimeSec + 0.35;
                }
                targetMeat.availableCount = targetMeat.maxCount;
                availableMeatByPropId.set(targetMeat.id, targetMeat.maxCount);
              }
              const dollCandidates = activeScene.actors
                .map((a, idx) => ({ a, idx }))
                .filter(
                  ({ a }) =>
                    !isStory3DVehicleCharacterId(a.characterId) &&
                    !isStory3DWildlifeCharacterId(a.characterId) &&
                    !normalizeSeatAssignment(a.seatAssignment)
                );
              if (dollCandidates.length > 0) {
                const selectedDoll = s.selectedActorId
                  ? dollCandidates.find((c) => c.a.id === s.selectedActorId)
                  : undefined;
                const chosenDoll =
                  selectedDoll ??
                  [...dollCandidates].sort((p, q) => {
                    const prt = socialRuntimes.get(p.a.id);
                    const qrt = socialRuntimes.get(q.a.id);
                    const px = prt ? prt.x : p.a.x;
                    const pz = prt ? prt.z : p.a.z;
                    const qx = qrt ? qrt.x : q.a.x;
                    const qz = qrt ? qrt.z : q.a.z;
                    return (
                      Math.hypot(px - targetMeat.meatX, pz - targetMeat.meatZ) -
                      Math.hypot(qx - targetMeat.meatX, qz - targetMeat.meatZ)
                    );
                  })[0];
                let dRt = socialRuntimes.get(chosenDoll.a.id);
                if (!dRt) {
                  dRt = createSocialActorRuntime(
                    chosenDoll.a.id,
                    chosenDoll.a.x,
                    chosenDoll.a.z,
                    chosenDoll.a.facingYaw,
                    chosenDoll.idx,
                    chosenDoll.a.characterId
                  );
                  socialRuntimes.set(chosenDoll.a.id, dRt);
                  actorCharIdByActorId.set(chosenDoll.a.id, chosenDoll.a.characterId);
                }
                const liveGridForMeat = activeGridDrag
                  ? activeGridDrag.liveSettings
                  : s.gridSettings;
                const meatRoamArea = resolveSocialRoamArea(liveGridForMeat);
                if (
                  beginMeatCookTrip(
                    dRt,
                    meatTargets,
                    cookingStationTargets,
                    meatRoamArea.bounds,
                    targetMeat.id
                  )
                ) {
                  if (!socialEnabled) {
                    manualMeatActorIds.add(chosenDoll.a.id);
                  }
                }
              }
            }
          }

          // Handle manual dining restock request from UI panel
          if (restockDiningRequestRef.current.nonce !== lastRestockDiningNonce) {
            lastRestockDiningNonce = restockDiningRequestRef.current.nonce;
            const reqDiningId = restockDiningRequestRef.current.propId;
            if (reqDiningId) {
              const st = diningStockState.get(reqDiningId);
              if (st) {
                st.takenCount = 0;
                st.bounceUntilSec = wallTimeSec + 0.35;
              } else {
                diningStockState.set(reqDiningId, { takenCount: 0, bounceUntilSec: wallTimeSec + 0.35 });
              }
            } else {
              diningStockState.forEach((st) => {
                st.takenCount = 0;
                st.bounceUntilSec = wallTimeSec + 0.35;
              });
            }
          }

          // Compute live available portions for dining tables, food dishes, rice, and drinks
          const availableDiningByPropId = new Map<string, number>();
          for (let di = 0; di < propsForFruit.length; di += 1) {
            const dp = propsForFruit[di];
            if (!isDiningPropType(dp.propType)) continue;
            const dSpec = getDiningSpec(dp.propType);
            if (!dSpec) continue;
            const st = diningStockState.get(dp.id);
            const taken = st ? Math.min(dSpec.portionCount, Math.max(0, st.takenCount)) : 0;
            availableDiningByPropId.set(dp.id, Math.max(0, dSpec.portionCount - taken));
          }
          const diningTargets = getDiningInteractionTargets(propsForFruit, availableDiningByPropId);

          // Handle manual sit / eat / drink trigger even when Social Life / Auto-Life is OFF
          if (dineRequestRef.current.nonce !== lastDineNonce) {
            lastDineNonce = dineRequestRef.current.nonce;
            const reqDiningId = dineRequestRef.current.propId;
            const targetDining = reqDiningId
              ? diningTargets.find((d) => d.id === reqDiningId)
              : diningTargets.find((d) => d.kind === "chair" || d.availableCount > 0) ?? diningTargets[0];
            if (targetDining) {
              if (targetDining.kind !== "chair" && targetDining.availableCount <= 0) {
                const st = diningStockState.get(targetDining.id);
                if (st) {
                  st.takenCount = 0;
                  st.bounceUntilSec = wallTimeSec + 0.35;
                }
                targetDining.availableCount = targetDining.maxCount;
                availableDiningByPropId.set(targetDining.id, targetDining.maxCount);
              }
              const dollCandidates = activeScene.actors
                .map((a, idx) => ({ a, idx }))
                .filter(
                  ({ a }) =>
                    !isStory3DVehicleCharacterId(a.characterId) &&
                    !isStory3DWildlifeCharacterId(a.characterId) &&
                    !normalizeSeatAssignment(a.seatAssignment)
                );
              if (dollCandidates.length > 0) {
                const selectedDoll = s.selectedActorId
                  ? dollCandidates.find((c) => c.a.id === s.selectedActorId)
                  : undefined;
                const chosenDoll =
                  selectedDoll ??
                  [...dollCandidates].sort((p, q) => {
                    const prt = socialRuntimes.get(p.a.id);
                    const qrt = socialRuntimes.get(q.a.id);
                    const px = prt ? prt.x : p.a.x;
                    const pz = prt ? prt.z : p.a.z;
                    const qx = qrt ? qrt.x : q.a.x;
                    const qz = qrt ? qrt.z : q.a.z;
                    return (
                      Math.hypot(px - targetDining.propX, pz - targetDining.propZ) -
                      Math.hypot(qx - targetDining.propX, qz - targetDining.propZ)
                    );
                  })[0];
                let dRt = socialRuntimes.get(chosenDoll.a.id);
                if (!dRt) {
                  dRt = createSocialActorRuntime(
                    chosenDoll.a.id,
                    chosenDoll.a.x,
                    chosenDoll.a.z,
                    chosenDoll.a.facingYaw,
                    chosenDoll.idx,
                    chosenDoll.a.characterId
                  );
                  socialRuntimes.set(chosenDoll.a.id, dRt);
                  actorCharIdByActorId.set(chosenDoll.a.id, chosenDoll.a.characterId);
                }
                const liveGridForDining = activeGridDrag
                  ? activeGridDrag.liveSettings
                  : s.gridSettings;
                const diningRoamArea = resolveSocialRoamArea(liveGridForDining);
                const actorDiningTargets = getDiningInteractionTargets(
                  propsForFruit,
                  availableDiningByPropId,
                  dRt.x,
                  dRt.z
                );
                if (
                  beginDiningTrip(
                    dRt,
                    actorDiningTargets,
                    diningRoamArea.bounds,
                    targetDining.id,
                    socialRuntimes
                  )
                ) {
                  if (!socialEnabled) {
                    manualDiningActorIds.add(chosenDoll.a.id);
                  }
                }
              }
            }
          }

          const hasManualFruitRun = manualFruitActorIds.size > 0;
          const hasManualShopRun = manualShopActorIds.size > 0;
          const hasManualHouseRun = manualHouseActorIds.size > 0;
          const hasManualMeatRun = manualMeatActorIds.size > 0;
          const hasManualDiningRun = manualDiningActorIds.size > 0;
          const runtimeHouseDoorOverrides = new Map<string, boolean>();
          const runtimeHouseFloorOverrides = new Map<string, boolean>();
          const activeShopIds = new Set<string>();
          const closedHouseIds = new Set<string>();
          if (socialEnabled || hasManualShopRun || hasManualHouseRun) {
            socialRuntimes.forEach((srt) => {
              if (srt.targetHouseId) {
                runtimeHouseFloorOverrides.set(srt.targetHouseId, true);
                if (srt.wantHouseDoorOpen !== null) {
                  const prev = runtimeHouseDoorOverrides.get(srt.targetHouseId);
                  runtimeHouseDoorOverrides.set(
                    srt.targetHouseId,
                    prev === true || srt.wantHouseDoorOpen === true
                  );
                }
                if (srt.wantHouseDoorOpen === true) {
                  activeShopIds.add(srt.targetHouseId);
                } else if (
                  srt.wantHouseDoorOpen === false &&
                  (srt.phase === "house_sleep" || srt.phase === "house_walk")
                ) {
                  closedHouseIds.add(srt.targetHouseId);
                }
              }
              if (
                srt.targetShopId &&
                (srt.phase === "shop_buy" ||
                  srt.phase === "shop_sell" ||
                  srt.phase === "shop_sell_walk")
              ) {
                activeShopIds.add(srt.targetShopId);
              }
            });
          }
          const shopTargets =
            socialEnabled || hasManualShopRun
              ? [
                  ...getShopInteractionTargets(activeScene.props).map((shop) => ({
                    ...shop,
                    isOpen: true,
                  })),
                  ...getStageShopTargets(activeScene.backgroundId),
                ]
              : [];
          const houseTargets =
            socialEnabled || hasManualHouseRun
              ? getHouseInteractionTargets(activeScene.props, runtimeHouseDoorOverrides)
              : [];
          if (!socialEnabled && !hasManualFruitRun && !hasManualShopRun && !hasManualHouseRun && !hasManualMeatRun && !hasManualDiningRun) {
            if (socialRuntimes.size > 0) socialRuntimes.clear();
            liveSocialSnapshotsRef.current = {};
          }
          const nextLiveSnapshots: Record<string, LiveSocialSnapshot> = {};
          const nextLiveActorTransforms: Record<string, { x: number; z: number; facingYaw: number }> = {};
          const diningAudioInputs: DiningActorAudioInput[] = [];

          // Snapshot every actor's current live XZ position & bounding radius for obstacle avoidance + social AI
          const liveActorPositions: Story3DNavObstacle[] = [];
          const actorKinds: Array<"vehicle" | "wildlife" | "doll"> = [];
          const socialPeers: SocialPeerSnapshot[] = [];
          const manuallyDrivenVehicleIds = new Set<string>();
          for (const a of activeScene.actors) {
            if (!isStory3DVehicleCharacterId(a.characterId)) {
              const sNorm = normalizeSeatAssignment(a.seatAssignment);
              if (sNorm && sNorm.seatRole === "driver") {
                manuallyDrivenVehicleIds.add(sNorm.vehicleActorId);
              }
            }
          }
          const autoVehicleDriverByVehicleId = new Map<string, SocialActorRuntime>();
          if (socialEnabled) {
            socialRuntimes.forEach((srt) => {
              if (srt.phase === "vehicle_ride" && srt.targetVehicleId) {
                autoVehicleDriverByVehicleId.set(srt.targetVehicleId, srt);
              }
            });
          }

          const activeActorsAdjusted = activeScene.actors.map((rawActor, idx) => {
            const actor =
              overridePos && rawActor.id === overridePos.actorId
                ? { ...rawActor, x: overridePos.x, z: overridePos.z }
                : rawActor;
            const kind: "vehicle" | "wildlife" | "doll" = isStory3DVehicleCharacterId(actor.characterId)
              ? "vehicle"
              : isStory3DWildlifeCharacterId(actor.characterId)
                ? "wildlife"
                : "doll";
            actorKinds.push(kind);
            const radius = computeActorCollisionRadius(kind, actor.scale);
            const isBeingDragged = Boolean(activeDrag && activeDrag.actorId === actor.id);
            if (isBeingDragged && kind === "vehicle") {
              autoVehicleLivePos.delete(actor.id);
            }
            const isSeatedInCar = kind !== "vehicle" && Boolean(normalizeSeatAssignment(actor.seatAssignment));
            const hasManualNav = isActorNavigationActive(actor.navigation);
            const existingNav = navRuntimes.get(actor.id);
            const existingSocial = socialRuntimes.get(actor.id);
            const autoDriverForCar = kind === "vehicle" ? autoVehicleDriverByVehicleId.get(actor.id) : undefined;
            const parkedAutoPos = kind === "vehicle" ? autoVehicleLivePos.get(actor.id) : undefined;
            const canSocialize = kind === "doll" || kind === "wildlife";
            const posX =
              !isBeingDragged && hasManualNav && existingNav
                ? existingNav.x
                : !isBeingDragged && kind === "vehicle" && autoDriverForCar
                  ? autoDriverForCar.x
                  : !isBeingDragged && kind === "vehicle" && parkedAutoPos
                    ? parkedAutoPos.x
                    : !isBeingDragged && (socialEnabled || manualFruitActorIds.has(actor.id) || manualShopActorIds.has(actor.id) || manualHouseActorIds.has(actor.id) || manualMeatActorIds.has(actor.id) || manualDiningActorIds.has(actor.id)) && canSocialize && !isSeatedInCar && existingSocial
                      ? existingSocial.x
                      : actor.x;
            const posZ =
              !isBeingDragged && hasManualNav && existingNav
                ? existingNav.z
                : !isBeingDragged && kind === "vehicle" && autoDriverForCar
                  ? autoDriverForCar.z
                  : !isBeingDragged && kind === "vehicle" && parkedAutoPos
                    ? parkedAutoPos.z
                    : !isBeingDragged && (socialEnabled || manualFruitActorIds.has(actor.id) || manualShopActorIds.has(actor.id) || manualHouseActorIds.has(actor.id) || manualMeatActorIds.has(actor.id) || manualDiningActorIds.has(actor.id)) && canSocialize && !isSeatedInCar && existingSocial
                      ? existingSocial.z
                      : actor.z;
            liveActorPositions.push({ id: actor.id, x: posX, z: posZ, radius });
            const peerEffEmo = resolveEffectiveActorEmotion(
              actor,
              sampleTime,
              activeScene.durationSec
            ).emotion;
            const vMetaPeer =
              kind === "vehicle" && isStory3DVehicleCharacterId(actor.characterId)
                ? STORY3D_VEHICLE_CATALOG[actor.characterId]
                : null;
            const wMetaPeer =
              kind === "wildlife" && isStory3DWildlifeCharacterId(actor.characterId)
                ? STORY3D_WILDLIFE_CATALOG[actor.characterId]
                : null;
            const peerCharMeta = getStory3DCharacterMeta(actor.characterId);
            socialPeers.push({
              id: actor.id,
              kind,
              characterId: actor.characterId,
              x: posX,
              z: posZ,
              radius,
              isAvailable:
                kind === "vehicle"
                  ? socialEnabled &&
                    !hasManualNav &&
                    !isBeingDragged &&
                    !manuallyDrivenVehicleIds.has(actor.id) &&
                    !autoDriverForCar
                  : socialEnabled &&
                    canSocialize &&
                    !hasManualNav &&
                    !isBeingDragged &&
                    !isSeatedInCar &&
                    existingSocial?.phase !== "vehicle_ride",
              emotion: peerEffEmo,
              vehicleCategory: vMetaPeer?.category,
              labelKm: vMetaPeer?.nameKm ?? wMetaPeer?.nameKm ?? peerCharMeta.nameKm,
            });
            if (socialEnabled && canSocialize && !hasManualNav && !isBeingDragged && !isSeatedInCar) {
              if (!socialRuntimes.has(actor.id)) {
                const prevLive = persistentPosByCharId.get(actor.characterId);
                const keepPrevPos = Boolean(
                  prevLive &&
                    prevLive.backgroundId === activeScene.backgroundId &&
                    actor.action !== "walk_center" &&
                    !(overridePos && overridePos.actorId === actor.id)
                );
                const spawnX = keepPrevPos && prevLive ? prevLive.x : actor.x;
                const spawnZ = keepPrevPos && prevLive ? prevLive.z : actor.z;
                const spawnYaw = keepPrevPos && prevLive ? prevLive.yaw : actor.facingYaw;
                socialRuntimes.set(
                  actor.id,
                  createSocialActorRuntime(
                    actor.id,
                    spawnX,
                    spawnZ,
                    spawnYaw,
                    idx,
                    actor.characterId,
                    peerCharMeta.nameKm
                  )
                );
                actorCharIdByActorId.set(actor.id, actor.characterId);
              }
            } else if (isBeingDragged && existingSocial) {
              releaseSocialSpeakingFloor(existingSocial, socialRuntimes, null);
              existingSocial.x = actor.x;
              existingSocial.z = actor.z;
              existingSocial.partnerId = null;
              existingSocial.hasGreeted = false;
              existingSocial.turnElapsedSec = 0;
              existingSocial.phase = "idle_look";
              existingSocial.phaseTimer = 0;
              existingSocial.phaseDuration = 0.7;
            }
            return actor;
          });
          if (lastCommittedPropHold && nowMs >= lastCommittedPropHold.expiresAt) {
            lastCommittedPropHold = null;
          }
          const shopSensorProps =
            activeScene.props && activeScene.props.length > 0
              ? activeScene.props.map((p) => {
                  if (activePropDrag && activePropDrag.propId === p.id) {
                    return { ...p, x: activePropDrag.currentX, z: activePropDrag.currentZ };
                  }
                  if (lastCommittedPropHold && lastCommittedPropHold.propId === p.id) {
                    return { ...p, x: lastCommittedPropHold.x, z: lastCommittedPropHold.z };
                  }
                  return p;
                })
              : undefined;
          const shopSensorActors = liveActorPositions.filter(
            (_pos, idx) => actorKinds[idx] === "doll" || actorKinds[idx] === "wildlife"
          );
          const runtimeShopDoorOverrides = resolveShopAutoDoorOverrides(
            shopSensorProps,
            shopSensorActors,
            activeShopIds,
            prevShopDoorOverrides,
            closedHouseIds
          );
          prevShopDoorOverrides = runtimeShopDoorOverrides;
          const runtimeDoorOverrides = new Map<string, boolean>(runtimeHouseDoorOverrides);
          const runtimeFloorOverrides = new Map<string, boolean>(runtimeHouseFloorOverrides);
          runtimeShopDoorOverrides.forEach((isOpen, id) => {
            runtimeDoorOverrides.set(id, isOpen);
            if (isOpen) runtimeFloorOverrides.set(id, true);
          });
          const avoidingActorIds: string[] = [];
          const avoidingObstacleLabels: string[] = [];
          selectedTerrainLabelKm = "";
          const activeBubbles: Array<{
            actorId: string;
            characterId?: Story3DCharacterId;
            emotion?: DollEmotion | string;
            x: number;
            y: number;
            z: number;
            text: string;
            elapsedSec: number;
            durationSec: number;
            isSocialSpeak: boolean;
            speechTurnId: number;
          }> = [];
          let speakerWorldPos: {
            actorId: string;
            x: number;
            y: number;
            z: number;
          } | null = null;
          let activeSocialChats = 0;
          const isInitialSceneLoad = boardingInitializedSceneId !== activeScene.id;
          if (isInitialSceneLoad) {
            boardingInitializedSceneId = activeScene.id;
            boardingRuntimes.clear();
          }

          interface LiveCarPassData {
            rig: PixarCarRig;
            vehicleId: Story3DVehicleCharacterId;
            action: string;
            steerY: number;
            bodyYOffset: number;
            bodyRollZ: number;
            wheelSpinX: number;
            accessorySway: number;
            worldScale: number;
            renderX: number;
            renderZ: number;
            renderYaw: number;
          }
          const liveCarsById = new Map<string, LiveCarPassData>();
          const pass2BoardingDolls: Array<{
            actor: (typeof activeActorsAdjusted)[number];
            index: number;
            entry: Extract<CachedActorRig, { kind: "doll" | "wildlife" }>;
            seatVehicleId: string;
            seatRole: Story3DCarSeatRole;
            doorMode: Story3DCarDoorMode;
            ridingGesture: Story3DRidingGesture;
            rt: CarBoardingRuntime;
          }> = [];
          const carDoorRequests = new Map<
            string,
            {
              leftRuntime: number;
              rightRuntime: number;
              leftMode?: Story3DCarDoorMode;
              rightMode?: Story3DCarDoorMode;
            }
          >();
          const seatedActorIds: string[] = [];
          _dialogueActorSnapshots.length = 0;
          wadeContacts.length = 0;
          const stageObstacles = getStageObstacles(activeScene.backgroundId);
          const stagePerceptionExtras = getStagePerceptionExtras(activeScene.backgroundId);
          const customPropObstacles = getCustomPropObstacles(
            activeScene.props,
            runtimeDoorOverrides
          );
          const combinedObstacles =
            customPropObstacles.length > 0
              ? stageObstacles.concat(customPropObstacles)
              : stageObstacles;
          const resolveCombinedTerrain = (
            tx: number,
            tz: number,
            actorScale: number,
            isVehicle: boolean
          ) => {
            const base = resolveStageTerrain(
              activeScene.backgroundId,
              tx,
              tz,
              actorScale,
              isVehicle
            );
            const propHit = resolveCustomPropSurface(
              activeScene.props,
              tx,
              tz,
              runtimeFloorOverrides
            );
            if (propHit && propHit.groundY >= base.groundY - 0.02) {
              return {
                ...base,
                kind: "platform" as const,
                groundY: propHit.groundY,
                waterSurfaceY: null,
                waterDepth: 0,
                sinkDepth: 0,
                labelKm: propHit.labelKm,
                rippleStrength: 0,
                wading: false,
                surfaceKind: propHit.surfaceKind,
              };
            }
            return { ...base, surfaceKind: undefined };
          };

          for (let i = 0; i < activeActorsAdjusted.length; i += 1) {
            const actor = activeActorsAdjusted[i];
            const kind = actorKinds[i];
            const cacheKey = `${actor.id}:${actor.characterId}`;
            liveActorKeys.add(cacheKey);

            // Step forward/backward/patrol navigation & front obstacle avoidance (peers + stage props + custom props)
            const navCfg = normalizeActorNavigation(actor.navigation);
            const isBeingDragged = Boolean(activeDrag && activeDrag.actorId === actor.id);
            const seatNorm = kind !== "vehicle" ? normalizeSeatAssignment(actor.seatAssignment) : undefined;
            const navActive = isActorNavigationActive(navCfg) && !isBeingDragged && !seatNorm;
            let navStep: ReturnType<typeof stepActorNavigation> | null = null;
            let socialRt: SocialActorRuntime | null = null;
            let propPushedPos: { x: number; z: number } | null = null;
            if (navActive) {
              let rt = navRuntimes.get(actor.id);
              if (!rt || shouldResetNavRuntime(rt, actor.x, actor.z, actor.facingYaw, navCfg)) {
                rt = createActorNavRuntime(actor.x, actor.z, actor.facingYaw, navCfg);
                navRuntimes.set(actor.id, rt);
              }
              const preTerrain = resolveCombinedTerrain(
                rt.x,
                rt.z,
                actor.scale,
                kind === "vehicle"
              );
              const preWadeAdj = computeWadingPoseAdjustments(preTerrain, wallTimeSec, i * 0.65);
              const otherObstacles = liveActorPositions
                .filter((obs) => obs.id !== actor.id)
                .concat(combinedObstacles);
              navStep = stepActorNavigation({
                runtime: rt,
                nav: navCfg,
                ownRadius: liveActorPositions[i].radius,
                obstacles: otherObstacles,
                dt,
                isVehicle: kind === "vehicle",
                speedMultiplier: preWadeAdj.speedMultiplier,
              });
              // Keep snapshot up-to-date for subsequent actors in the same frame
              liveActorPositions[i].x = navStep.x;
              liveActorPositions[i].z = navStep.z;
              socialPeers[i].x = navStep.x;
              socialPeers[i].z = navStep.z;
              if (navStep.avoiding) {
                avoidingActorIds.push(actor.id);
                if (navStep.avoidingObstacleLabelKm) {
                  avoidingObstacleLabels.push(navStep.avoidingObstacleLabelKm);
                }
              }
            } else {
              navRuntimes.delete(actor.id);
              if (
                (socialEnabled || manualFruitActorIds.has(actor.id) || manualShopActorIds.has(actor.id) || manualHouseActorIds.has(actor.id) || manualMeatActorIds.has(actor.id) || manualDiningActorIds.has(actor.id)) &&
                (kind === "doll" || kind === "wildlife") &&
                !isBeingDragged &&
                !seatNorm
              ) {
                const rt = socialRuntimes.get(actor.id);
                if (rt) {
                  const preTerrain = resolveCombinedTerrain(
                    rt.x,
                    rt.z,
                    actor.scale,
                    false
                  );
                  const preWadeAdj = computeWadingPoseAdjustments(preTerrain, wallTimeSec, i * 0.65);
                  const liveGridForRoam = activeGridDrag
                    ? activeGridDrag.liveSettings
                    : s.gridSettings;
                  const socialRoamArea = resolveSocialRoamArea(liveGridForRoam);
                  const socialVoiceActive =
                    socialEnabled &&
                    s.socialNeuralVoiceEnabled !== false &&
                    !s.isAudioMuted &&
                    !s.isVoicePreviewing &&
                    !recordingSessionRef.current;
                  const socialVoiceSnap = socialNeuralSpeech.getPlaybackSnapshot();
                  stepSocialActorBehavior({
                    rt,
                    allRuntimes: socialRuntimes,
                    peers: socialPeers,
                    stageObstacles: combinedObstacles,
                    perceptionExtras: stagePerceptionExtras,
                    ownRadius: liveActorPositions[i].radius,
                    dt,
                    wallTimeSec,
                    bounds: socialRoamArea.bounds,
                    gridZone: socialRoamArea.gridZone,
                    ownEmotion: socialPeers[i]?.emotion,
                    speedMultiplier: preWadeAdj.speedMultiplier,
                    terrainKind: preTerrain.kind,
                    terrainLabelKm: preTerrain.labelKm,
                    promptRulesEnabled: activeScene.promptWorkflowSync !== false,
                    autoLife: autoLifeEnabled,
                    shops: shopTargets,
                    houses: houseTargets,
                    fruitTrees: fruitTreeTargets,
                    meats: meatTargets,
                    cookingStations: cookingStationTargets,
                    dining: diningTargets,
                    sceneProps: activeScene.props,
                    isDoll: kind === "doll",
                    backgroundId: activeScene.backgroundId,
                    addressByName: s.socialSpeakCharacterName !== false,
                    voiceSync: socialVoiceActive
                      ? {
                          enabled: true,
                          status: socialVoiceSnap.status,
                          actorId: socialVoiceSnap.actorId,
                          text: socialVoiceSnap.text,
                          currentTimeSec: socialVoiceSnap.currentTimeSec,
                          durationSec: socialVoiceSnap.durationSec,
                          loadingElapsedSec: socialVoiceSnap.loadingElapsedSec,
                        }
                      : undefined,
                  });
                  // Detect newly picked fruit and mark one hanging fruit picked + shake the tree crown
                  const prevPickSeq = lastSeenPickSeqByActor.get(actor.id) ?? 0;
                  if (rt.fruitPickedSeq > prevPickSeq && rt.fruitPickedTreeId) {
                    lastSeenPickSeqByActor.set(actor.id, rt.fruitPickedSeq);
                    const pickedProp = propsForFruit.find((p) => p.id === rt.fruitPickedTreeId);
                    const pickedSpec = pickedProp ? getFruitTreeSpec(pickedProp.propType) : null;
                    if (pickedProp && pickedSpec) {
                      let hState = fruitHarvestState.get(pickedProp.id);
                      if (!hState) {
                        hState = { pickedAtByIndex: new Map(), shakeUntilSec: 0 };
                        fruitHarvestState.set(pickedProp.id, hState);
                      }
                      hState.shakeUntilSec = wallTimeSec + FRUIT_SHAKE_DUR_SEC;
                      for (let idxF = 0; idxF < pickedSpec.fruitCount; idxF += 1) {
                        if (!hState.pickedAtByIndex.has(idxF)) {
                          hState.pickedAtByIndex.set(idxF, wallTimeSec);
                          break;
                        }
                      }
                      availableFruitByPropId.set(
                        pickedProp.id,
                        Math.max(0, pickedSpec.fruitCount - hState.pickedAtByIndex.size)
                      );
                    }
                  }
                  // Release temporary manual-pick actor once eating completes and socialLife is off
                  if (
                    !socialEnabled &&
                    manualFruitActorIds.has(actor.id) &&
                    rt.phase !== "fruit_walk" &&
                    rt.phase !== "fruit_pick" &&
                    rt.phase !== "fruit_eat"
                  ) {
                    manualFruitActorIds.delete(actor.id);
                    socialRuntimes.delete(actor.id);
                    const staleHeld = heldFruitByActor.get(actor.id);
                    if (staleHeld) {
                      staleHeld.parent.remove(staleHeld.group);
                      heldFruitByActor.delete(actor.id);
                    }
                  }
                  // Release temporary manual-shop actor once buying/selling & carrying finish and socialLife is off
                  if (
                    !socialEnabled &&
                    manualShopActorIds.has(actor.id) &&
                    rt.phase !== "shop_walk" &&
                    rt.phase !== "shop_buy" &&
                    rt.phase !== "shop_sell_walk" &&
                    rt.phase !== "shop_sell" &&
                    !(rt.phase === "farewell_stroll" && rt.heldShopItemPropType)
                  ) {
                    manualShopActorIds.delete(actor.id);
                    socialRuntimes.delete(actor.id);
                    const staleBag = heldShopItemByActor.get(actor.id);
                    if (staleBag) {
                      staleBag.parent.remove(staleBag.group);
                      heldShopItemByActor.delete(actor.id);
                    }
                  }
                  // Release temporary manual-house actor once visiting/stair-climbing completes and socialLife is off
                  if (
                    !socialEnabled &&
                    manualHouseActorIds.has(actor.id) &&
                    rt.phase !== "house_walk" &&
                    rt.phase !== "house_sleep" &&
                    rt.phase !== "farewell_stroll"
                  ) {
                    manualHouseActorIds.delete(actor.id);
                    socialRuntimes.delete(actor.id);
                  }
                  // Detect newly picked raw meat portion and decrement platter stock + bounce
                  const prevMeatSeq = lastSeenMeatPickSeqByActor.get(actor.id) ?? 0;
                  if (rt.meatPickedSeq > prevMeatSeq && rt.meatPickedPropId) {
                    lastSeenMeatPickSeqByActor.set(actor.id, rt.meatPickedSeq);
                    const pickedMeatProp = propsForFruit.find((p) => p.id === rt.meatPickedPropId);
                    const pickedMeatSpec = pickedMeatProp ? getMeatSpec(pickedMeatProp.propType) : null;
                    if (pickedMeatProp && pickedMeatSpec) {
                      let mState = meatStockState.get(pickedMeatProp.id);
                      if (!mState) {
                        mState = { takenCount: 0, bounceUntilSec: 0 };
                        meatStockState.set(pickedMeatProp.id, mState);
                      }
                      mState.takenCount = Math.min(pickedMeatSpec.portionCount, mState.takenCount + 1);
                      mState.bounceUntilSec = wallTimeSec + 0.35;
                      availableMeatByPropId.set(
                        pickedMeatProp.id,
                        Math.max(0, pickedMeatSpec.portionCount - mState.takenCount)
                      );
                    }
                  }
                  // Release temporary manual-meat actor once cooking & eating finish and socialLife is off
                  if (
                    !socialEnabled &&
                    manualMeatActorIds.has(actor.id) &&
                    rt.phase !== "meat_walk" &&
                    rt.phase !== "meat_pick" &&
                    rt.phase !== "meat_to_stove" &&
                    rt.phase !== "meat_cook" &&
                    rt.phase !== "meat_eat"
                  ) {
                    manualMeatActorIds.delete(actor.id);
                    socialRuntimes.delete(actor.id);
                    const staleMeat = heldMeatByActor.get(actor.id);
                    if (staleMeat) {
                      staleMeat.parent.remove(staleMeat.group);
                      heldMeatByActor.delete(actor.id);
                    }
                  }
                  // Detect newly taken dining food/drink portion and decrement stock + bounce
                  const prevDiningSeq = lastSeenDiningSeqByActor.get(actor.id) ?? 0;
                  if (rt.diningTakenSeq > prevDiningSeq && rt.diningTakenPropId) {
                    lastSeenDiningSeqByActor.set(actor.id, rt.diningTakenSeq);
                    const takenProp = propsForFruit.find((p) => p.id === rt.diningTakenPropId);
                    const takenSpec = takenProp ? getDiningSpec(takenProp.propType) : null;
                    if (takenProp && takenSpec && takenSpec.kind !== "chair") {
                      let dState = diningStockState.get(takenProp.id);
                      if (!dState) {
                        dState = { takenCount: 0, bounceUntilSec: 0 };
                        diningStockState.set(takenProp.id, dState);
                      }
                      dState.takenCount = Math.min(takenSpec.portionCount, dState.takenCount + 1);
                      dState.bounceUntilSec = wallTimeSec + 0.35;
                      availableDiningByPropId.set(
                        takenProp.id,
                        Math.max(0, takenSpec.portionCount - dState.takenCount)
                      );
                    }
                  }
                  const activeDiningTargetForAudio = rt.targetDiningPropId
                    ? diningTargets.find((d) => d.id === rt.targetDiningPropId)
                    : undefined;
                  const actorLaughEmotion =
                    rt.currentEmotion === "joy_happy" ||
                    rt.currentEmotion === "excited" ||
                    rt.currentEmotion === "playful_amused" ||
                    rt.currentEmotion === "playful_teasing";
                  diningAudioInputs.push({
                    actorId: actor.id,
                    phase: rt.phase,
                    diningIsDrink: rt.diningIsDrink,
                    diningBiteProgress: rt.diningBiteProgress,
                    seed: rt.seed,
                    isChairOnly: activeDiningTargetForAudio?.kind === "chair",
                    characterId: actor.characterId,
                    isFamilyDinner:
                      diningTargets.length > 0 && activeScene.actors.length >= 2,
                    isLaughing: actorLaughEmotion,
                  });
                  // Release temporary manual-dining actor once sitting/eating/drinking ends
                  if (
                    !socialEnabled &&
                    manualDiningActorIds.has(actor.id) &&
                    rt.phase !== "dining_walk" &&
                    rt.phase !== "dining_eat"
                  ) {
                    manualDiningActorIds.delete(actor.id);
                    socialRuntimes.delete(actor.id);
                    const staleDining = heldDiningByActor.get(actor.id);
                    if (staleDining) {
                      staleDining.parent.remove(staleDining.group);
                      heldDiningByActor.delete(actor.id);
                    }
                  }
                  if (rt.phase === "vehicle_ride" && rt.targetVehicleId) {
                    autoVehicleDriverByVehicleId.set(rt.targetVehicleId, rt);
                  }
                  socialRt = rt;
                  nextLiveSnapshots[actor.id] = {
                    id: rt.id,
                    kind,
                    brainArchetypeKm: rt.brainArchetypeKm,
                    phase: rt.phase,
                    currentEmotion: rt.currentEmotion,
                    partnerId: rt.partnerId,
                    intentLabelKm: rt.intentLabelKm,
                    chatLineKm: rt.chatLineKm,
                    soloActivity: rt.soloActivity,
                    greetStyle: rt.greetStyle,
                    paceMode: rt.paceMode,
                    moveSpeed: rt.moveSpeed,
                    talkAmount: rt.talkAmount,
                    listenNod: rt.listenNod,
                    waveAmount: rt.waveAmount,
                    sampeahAmount: rt.sampeahAmount,
                    bowAmount: rt.bowAmount,
                    thinkAmount: rt.thinkAmount,
                    stretchAmount: rt.stretchAmount,
                    cheerAmount: rt.cheerAmount,
                    breathInAmount: rt.breathInAmount,
                    preContactAmount: rt.preContactAmount,
                    avoidingObstacleLabelKm: rt.avoidingObstacleLabelKm,
                    terrainKind: rt.lastTerrainKind,
                    waterReactTimer: rt.waterReactTimer,
                    activeUrgeEn: rt.activeUrgeEn,
                    promptSyncActive: rt.promptSyncActive,
                    energy: rt.energy,
                    autoActivityLabelKm: rt.autoActivityLabelKm,
                    isTurnSpeaker: rt.isTurnSpeaker,
                    waitingToSpeak: rt.waitingToSpeak,
                    dailyActivityId: rt.dailyActivityId,
                    dailyTimeOfDay: rt.dailyTimeOfDay,
                    dailyActivityLabelKm: rt.dailyActivityLabelKm,
                  };
                  liveActorPositions[i].x = rt.x;
                  liveActorPositions[i].z = rt.z;
                  socialPeers[i].x = rt.x;
                  socialPeers[i].z = rt.z;
                  if (rt.avoidingObstacleLabelKm) {
                    avoidingActorIds.push(actor.id);
                    avoidingObstacleLabels.push(rt.avoidingObstacleLabelKm);
                  }
                  if (
                    rt.phase === "greet" ||
                    rt.phase === "chat_speak" ||
                    rt.phase === "chat_listen" ||
                    rt.phase === "argue_fight" ||
                    rt.phase === "shop_buy" ||
                    rt.phase === "shop_sell" ||
                    rt.phase === "fruit_pick" ||
                    rt.phase === "fruit_eat" ||
                    rt.phase === "meat_pick" ||
                    rt.phase === "meat_cook" ||
                    rt.phase === "meat_eat" ||
                    rt.phase === "dining_eat"
                  ) {
                    activeSocialChats += 1;
                  }
                  if (rt.bubbleVisible && rt.bubbleTextKm) {
                    const isDiningBubble =
                      rt.phase === "dining_walk" || rt.phase === "dining_eat";
                    const hasSpeakerCloudHere = Boolean(
                      !socialEnabled &&
                        s.showSubtitles &&
                        activeScene.subtitleText.trim() &&
                        actor.isSpeaking &&
                        !isDiningBubble
                    );
                    if (!hasSpeakerCloudHere) {
                      const voiceSnapNow = socialNeuralSpeech.getPlaybackSnapshot();
                      const isLockedToLiveVoice =
                        voiceSnapNow.actorId === actor.id &&
                        voiceSnapNow.status === "playing" &&
                        voiceSnapNow.durationSec > 0.2;
                      const diningSeatLiftBubble =
                        rt.diningShouldSit && rt.diningSeatY > 0.12
                          ? Math.max(0, rt.diningSeatY - 0.15 * actor.scale) *
                            Math.min(1, rt.sitAmount)
                          : 0;
                      const bubbleItem = {
                        actorId: actor.id,
                        characterId: actor.characterId,
                        emotion: rt.currentEmotion,
                        x: rt.x,
                        y:
                          resolveActorBubbleAnchorY(kind, actor.scale, actor.characterId) +
                          (rt.phase === "vehicle_ride" ? 0.52 * actor.scale : 0) +
                          diningSeatLiftBubble +
                          (actorGroundYById.get(actor.id) ?? 0),
                        z: rt.z,
                        text: rt.bubbleTextKm,
                        elapsedSec: isLockedToLiveVoice
                          ? voiceSnapNow.currentTimeSec
                          : rt.isTurnSpeaker
                            ? rt.turnElapsedSec
                            : rt.phaseTimer,
                        durationSec: isLockedToLiveVoice
                          ? voiceSnapNow.durationSec
                          : Math.max(0.8, rt.phase === "argue_fight" ? 1.65 : rt.phaseDuration),
                        isSocialSpeak:
                          rt.isTurnSpeaker &&
                          (rt.phase === "chat_speak" ||
                            rt.phase === "greet" ||
                            rt.phase === "argue_fight" ||
                            rt.phase === "shop_buy" ||
                            rt.phase === "shop_sell" ||
                            rt.phase === "fruit_pick" ||
                            rt.phase === "fruit_eat" ||
                            rt.phase === "meat_pick" ||
                            rt.phase === "meat_cook" ||
                            rt.phase === "meat_eat" ||
                            rt.phase === "dining_walk" ||
                            rt.phase === "dining_eat" ||
                            rt.phase === "vehicle_walk" ||
                            rt.phase === "vehicle_ride"),
                        speechTurnId: rt.speechTurnId,
                      };
                      // Strict single-speaker UI: if this character holds the speaking floor, only show their bubble
                      if (rt.isTurnSpeaker) {
                        activeBubbles.length = 0;
                        activeBubbles.push(bubbleItem);
                      } else if (activeBubbles.length === 0 && !findActiveSocialSpeaker(socialRuntimes)) {
                        activeBubbles.push(bubbleItem);
                      }
                    }
                  }
                }
              }
            }

            // Hard collision guard: never allow any character/wildlife/vehicle to stand or walk through solid custom props
            // Exception: actors actively entering, sleeping inside, or exiting their target house stay unobstructed inside the bedroom
            const isInsideTargetHouse = Boolean(
              socialRt &&
                socialRt.targetHouseId &&
                (socialRt.phase === "house_sleep" ||
                  (socialRt.phase === "house_walk" &&
                    (socialRt.houseStage === "climb_up" ||
                      socialRt.houseStage === "open_enter" ||
                      socialRt.houseStage === "open_exit" ||
                      socialRt.houseStage === "climb_down")))
            );
            const isRidingAutoVehicle = Boolean(socialRt && socialRt.phase === "vehicle_ride" && socialRt.targetVehicleId);
            const isSittingAtDining = Boolean(
              socialRt &&
                socialRt.phase === "dining_eat" &&
                socialRt.diningShouldSit &&
                socialRt.diningSeatX !== null &&
                socialRt.diningSeatZ !== null
            );
            if (!seatNorm && !isInsideTargetHouse && !isRidingAutoVehicle && !isSittingAtDining && activeScene.props && activeScene.props.length > 0) {
              const cx = navStep ? navStep.x : socialRt ? socialRt.x : actor.x;
              const cz = navStep ? navStep.z : socialRt ? socialRt.z : actor.z;
              const pushed = pushOutOfCustomProps(
                activeScene.props,
                cx,
                cz,
                liveActorPositions[i].radius,
                runtimeDoorOverrides
              );
              if (pushed.collided) {
                propPushedPos = { x: pushed.x, z: pushed.z };
                if (navStep) {
                  navStep.x = pushed.x;
                  navStep.z = pushed.z;
                  const nrt = navRuntimes.get(actor.id);
                  if (nrt) {
                    nrt.x = pushed.x;
                    nrt.z = pushed.z;
                  }
                }
                if (socialRt) {
                  socialRt.x = pushed.x;
                  socialRt.z = pushed.z;
                }
                liveActorPositions[i].x = pushed.x;
                liveActorPositions[i].z = pushed.z;
                socialPeers[i].x = pushed.x;
                socialPeers[i].z = pushed.z;
                if (pushed.obstacleLabelKm) {
                  avoidingActorIds.push(actor.id);
                  avoidingObstacleLabels.push(pushed.obstacleLabelKm);
                }
              }
            }

            let entry = rigCache.get(cacheKey);
            if (!entry) {
              if (isStory3DVehicleCharacterId(actor.characterId)) {
                const rig = buildPixarCarRigById(actor.characterId, maxAnisotropy);
                threeScene.add(rig.root);
                entry = { kind: "vehicle", characterId: actor.characterId, rig };
              } else if (isStory3DWildlifeCharacterId(actor.characterId)) {
                const rig = buildPixarWildlifeRigById(actor.characterId, maxAnisotropy);
                threeScene.add(rig.root);
                entry = { kind: "wildlife", characterId: actor.characterId, rig };
              } else {
                const rig = buildChibiDollById(actor.characterId, maxAnisotropy);
                const emotionRig = attachDollEmotionRig(rig, actor.characterId);
                threeScene.add(rig.root);
                entry = { kind: "doll", characterId: actor.characterId, rig, emotionRig };
              }
              rigCache.set(cacheKey, entry);
            }

            if (entry.kind === "vehicle") {
              entry.rig.root.visible = true;
              const vMeta = STORY3D_VEHICLE_CATALOG[entry.characterId];
              const worldScale = vMeta.baseWorldScale * actor.scale;
              entry.rig.root.scale.setScalar(worldScale);
              const autoDriverRt = !navStep && !isBeingDragged ? autoVehicleDriverByVehicleId.get(actor.id) : undefined;
              const parkedAuto = !navStep && !isBeingDragged && !autoDriverRt ? autoVehicleLivePos.get(actor.id) : undefined;
              let renderX = propPushedPos
                ? propPushedPos.x
                : navStep
                  ? navStep.x
                  : autoDriverRt
                    ? autoDriverRt.x
                    : parkedAuto
                      ? parkedAuto.x
                      : actor.x;
              let renderZ = propPushedPos
                ? propPushedPos.z
                : navStep
                  ? navStep.z
                  : autoDriverRt
                    ? autoDriverRt.z
                    : parkedAuto
                      ? parkedAuto.z
                      : actor.z;
              const renderYaw = navStep
                ? navStep.yaw
                : autoDriverRt
                  ? autoDriverRt.yaw
                  : parkedAuto
                    ? parkedAuto.yaw
                    : actor.facingYaw;
              if (autoDriverRt) {
                autoVehicleLivePos.set(actor.id, {
                  x: renderX,
                  z: renderZ,
                  yaw: renderYaw,
                  traveledAccum: autoDriverRt.rideTraveledAccum,
                  steerAngle: autoDriverRt.steerAngle,
                  speed: autoDriverRt.rideSpeed,
                });
              }
              const vTerrain = resolveCombinedTerrain(renderX, renderZ, actor.scale, true);
              const prevVY = actorGroundYById.get(actor.id);
              const smoothVY = prevVY === undefined ? vTerrain.groundY : dampScalar(prevVY, vTerrain.groundY, 8.5, dt);
              actorGroundYById.set(actor.id, smoothVY);
              const vWadeAdj = computeWadingPoseAdjustments(vTerrain, wallTimeSec, i * 0.9);
              entry.rig.root.position.set(renderX, smoothVY + vWadeAdj.bobY * 0.4, renderZ);
              entry.rig.root.rotation.set(0, renderYaw, 0);
              nextLiveActorTransforms[actor.id] = { x: renderX, z: renderZ, facingYaw: renderYaw };
              if (vTerrain.wading && vTerrain.waterSurfaceY !== null && wadeContacts.length < wadeRipplePool.length) {
                wadeContacts.push({
                  x: renderX,
                  z: renderZ,
                  surfaceY: vTerrain.waterSurfaceY,
                  strength: vTerrain.rippleStrength,
                  scale: Math.max(1.25, actor.scale * 1.35),
                });
              }
              if (actor.id === s.selectedActorId) {
                selectedTerrainY = vTerrain.waterSurfaceY !== null ? vTerrain.waterSurfaceY : smoothVY;
                selectedTerrainLabelKm = vTerrain.labelKm;
              }

              const vPose = computeVehiclePoseAtTime(
                entry.characterId,
                autoDriverRt ? "drive_forward" : actor.action,
                actor.emotion,
                Boolean(actor.isSpeaking),
                sampleTime,
                activeScene.durationSec,
                i * 0.72
              );
              if (navStep) {
                vPose.forwardOffset = 0;
                // Real rolling wheels matching forward/reverse distance traveled
                vPose.wheelSpinX += navStep.traveledAccum * 3.1;
                vPose.steerY = THREE.MathUtils.clamp(vPose.steerY * 0.15 + navStep.steerAngle, -0.55, 0.55);
                // Playful suspension body lean when steering around obstacles or executing 180°/360° turns
                const speedNorm = Math.min(1, Math.abs(navStep.facingSpeed));
                vPose.bodyRollZ += -navStep.steerAngle * Math.max(0.35, speedNorm) * 0.18;
                // Subtle nose rise when accelerating forward / squat when reversing
                vPose.bodyPitchX += navStep.facingSpeed > 0.1 ? -0.025 * speedNorm : navStep.facingSpeed < -0.1 ? 0.025 * speedNorm : 0;
              } else if (autoDriverRt) {
                vPose.forwardOffset = 0;
                vPose.wheelSpinX += autoDriverRt.rideTraveledAccum * 3.1;
                vPose.steerY = THREE.MathUtils.clamp(autoDriverRt.steerAngle, -0.55, 0.55);
                const speedNorm = Math.min(1, Math.abs(autoDriverRt.rideSpeed) / 2.0);
                const isTwoWheel = vMeta.category === "bike" || vMeta.category === "moto";
                vPose.bodyRollZ += -autoDriverRt.steerAngle * Math.max(0.3, speedNorm) * (isTwoWheel ? 0.28 : 0.16);
                vPose.bodyPitchX += -0.02 * speedNorm;
              } else if (parkedAuto) {
                vPose.forwardOffset = 0;
                vPose.wheelSpinX += parkedAuto.traveledAccum * 3.1;
                vPose.steerY = 0;
              }
              // Tactile touch response pulse for aircraft & military vehicles when tapped/clicked
              const pulseUntil = aircraftTouchPulseUntil.get(actor.id);
              if (
                pulseUntil !== undefined &&
                (isAircraftVehicleId(entry.characterId) || isMilitaryVehicleId(entry.characterId))
              ) {
                const remain = pulseUntil - wallTimeSec;
                if (remain > 0) {
                  const p = Math.min(1, remain / 1.1);
                  if (isMilitaryVehicleId(entry.characterId)) {
                    vPose.bodyPitchX -= Math.sin(p * Math.PI) * 0.1;
                    vPose.stopArmYawY += Math.sin(wallTimeSec * 10) * 0.38 * p;
                    vPose.headlightGlow = Math.max(vPose.headlightGlow, 2.3);
                    vPose.sirenPhase = Math.sin(wallTimeSec * 26);
                    vPose.exhaustPulse = Math.max(vPose.exhaustPulse, 0.95 * p);
                  } else {
                    vPose.bodyYOffset += Math.sin(p * Math.PI) * 0.22;
                    vPose.bodyRollZ += Math.sin(wallTimeSec * 18) * 0.18 * p;
                    vPose.wheelSpinX += p * 18;
                    vPose.headlightGlow = Math.max(vPose.headlightGlow, 2.2);
                    vPose.sirenPhase = Math.sin(wallTimeSec * 24);
                    vPose.exhaustPulse = Math.max(vPose.exhaustPulse, 0.85 * p);
                  }
                } else {
                  aircraftTouchPulseUntil.delete(actor.id);
                }
              }
              entry.rig.applyPose(vPose);
              liveCarsById.set(actor.id, {
                rig: entry.rig,
                vehicleId: entry.characterId,
                action: actor.action,
                steerY: vPose.steerY,
                bodyYOffset: vPose.bodyYOffset,
                bodyRollZ: vPose.bodyRollZ,
                wheelSpinX: vPose.wheelSpinX,
                accessorySway: vPose.accessorySway,
                worldScale,
                renderX,
                renderZ,
                renderYaw,
              });

              if (actor.isSpeaking) {
                speakerWorldPos = {
                  actorId: actor.id,
                  x: renderX,
                  y: resolveActorBubbleAnchorY("vehicle", actor.scale, actor.characterId),
                  z: renderZ,
                };
              }

              if (actor.id === s.selectedActorId) {
                const cosY = Math.cos(renderYaw);
                const sinY = Math.sin(renderYaw);
                selectedWorldPos = {
                  x: renderX + sinY * vPose.forwardOffset * worldScale,
                  z: renderZ + cosY * vPose.forwardOffset * worldScale,
                };
                selectedIsWildlife = true;
              }
              if (socialEnabled) {
                const vBrain = getCharacterBrainProfile(actor.characterId);
                const vSpeed = navStep ? Math.abs(navStep.facingSpeed) : 0;
                nextLiveSnapshots[actor.id] = {
                  id: actor.id,
                  kind: "vehicle",
                  brainArchetypeKm: vBrain.archetypeKm,
                  phase: navStep?.avoiding
                    ? "farewell_stroll"
                    : vSpeed > 0.08
                    ? "walk_to_peer"
                    : "idle_look",
                  currentEmotion: vBrain.defaultEmotion,
                  partnerId: null,
                  intentLabelKm: navStep?.avoiding
                    ? `ចៀស ${navStep.avoidingObstacleLabelKm || "ឧបសគ្គ"}`
                    : vBrain.archetypeKm,
                  chatLineKm: actor.isSpeaking ? activeScene.subtitleText : "",
                  soloActivity: "look_around",
                  greetStyle: vBrain.preferredGreetStyle,
                  paceMode: vBrain.preferredPace,
                  moveSpeed: vSpeed,
                  talkAmount: actor.isSpeaking ? 0.65 : 0,
                  listenNod: 0,
                  waveAmount: 0,
                  sampeahAmount: 0,
                  bowAmount: 0,
                  thinkAmount: 0,
                  stretchAmount: 0,
                  cheerAmount: 0,
                  breathInAmount: 0,
                  preContactAmount: navStep?.avoiding ? 0.65 : vSpeed > 0.08 ? 0.4 : 0.15,
                  avoidingObstacleLabelKm: navStep?.avoidingObstacleLabelKm ?? null,
                  terrainKind: vTerrain.kind,
                  waterReactTimer: vTerrain.wading ? 1.2 : 0,
                  activeUrgeEn: navStep?.avoiding
                    ? `wants to steer cleanly around ${navStep.avoidingObstacleLabelKm || "obstacle"}`
                    : "wants to cruise smoothly and yield safely to nearby characters",
                  promptSyncActive: activeScene.promptWorkflowSync !== false,
                };
              }
              _dialogueActorSnapshots.push({
                id: actor.id,
                x: renderX,
                z: renderZ,
                yaw: renderYaw,
                scale: actor.scale,
                isSpeaking: Boolean(actor.isSpeaking),
                isVehicle: true,
              });
            } else if (entry.kind === "wildlife") {
              // Check if wildlife / Khmer story actor is currently assigned to a vehicle OR finishing an exit animation
              const existingBoardRt = boardingRuntimes.get(actor.id);
              if (seatNorm) {
                const targetCarExists = activeActorsAdjusted.some(
                  (cand) => cand.id === seatNorm.vehicleActorId && isStory3DVehicleCharacterId(cand.characterId)
                );
                if (targetCarExists) {
                  let rt = existingBoardRt;
                  if (
                    !rt ||
                    rt.vehicleActorId !== seatNorm.vehicleActorId ||
                    rt.seatRole !== seatNorm.seatRole ||
                    rt.activeExiting
                  ) {
                    const startSeated = isInitialSceneLoad;
                    rt = createCarBoardingRuntime(
                      actor.id,
                      seatNorm.vehicleActorId,
                      seatNorm.seatRole,
                      startSeated
                    );
                    boardingRuntimes.set(actor.id, rt);
                  }
                  pass2BoardingDolls.push({
                    actor,
                    index: i,
                    entry,
                    seatVehicleId: seatNorm.vehicleActorId,
                    seatRole: seatNorm.seatRole,
                    doorMode: seatNorm.doorMode ?? "auto",
                    ridingGesture: seatNorm.ridingGesture ?? "auto",
                    rt,
                  });
                  seatedActorIds.push(actor.id);
                  continue;
                }
                boardingRuntimes.delete(actor.id);
              } else if (existingBoardRt && existingBoardRt.phase !== "standing") {
                if (!existingBoardRt.activeExiting) {
                  triggerBoardingExit(existingBoardRt);
                }
                const targetCarExists = activeActorsAdjusted.some(
                  (cand) =>
                    cand.id === existingBoardRt.vehicleActorId &&
                    isStory3DVehicleCharacterId(cand.characterId)
                );
                if (targetCarExists) {
                  pass2BoardingDolls.push({
                    actor,
                    index: i,
                    entry,
                    seatVehicleId: existingBoardRt.vehicleActorId,
                    seatRole: existingBoardRt.seatRole,
                    doorMode: "auto",
                    ridingGesture: "auto",
                    rt: existingBoardRt,
                  });
                  continue;
                }
                boardingRuntimes.delete(actor.id);
              }

              // Always-on full-yard back-and-forth roaming for wildlife actors even when socialLife is OFF!
              let freeRoamEntry: { rt: PetRoamRuntime; traveledAccum: number } | undefined;
              if (!navStep && !socialRt && !isBeingDragged && !seatNorm) {
                freeRoamEntry = wildlifeFreeRoamRuntimes.get(actor.id);
                if (!freeRoamEntry) {
                  freeRoamEntry = {
                    rt: createPetRoamRuntime(
                      actor.id,
                      entry.characterId,
                      actor.x,
                      actor.z,
                      actor.facingYaw
                    ),
                    traveledAccum: 0,
                  };
                  wildlifeFreeRoamRuntimes.set(actor.id, freeRoamEntry);
                }
                _wildlifeHumans.length = 0;
                for (let hi = 0; hi < liveActorPositions.length; hi += 1) {
                  if (actorKinds[hi] === "doll") {
                    const ap = liveActorPositions[hi];
                    _wildlifeHumans.push({ id: ap.id, x: ap.x, z: ap.z, radius: ap.radius });
                  }
                }
                _wildlifeObstacles.length = 0;
                for (let oi = 0; oi < combinedObstacles.length; oi += 1) {
                  const obs = combinedObstacles[oi];
                  _wildlifeObstacles.push({ x: obs.x, z: obs.z, radius: obs.radius });
                }
                const prevWX = freeRoamEntry.rt.x;
                const prevWZ = freeRoamEntry.rt.z;
                const wYardX = Math.max(12.5, (s.gridSettings?.halfWidthX ?? 11) + 2.0);
                const wYardZ = Math.max(12.5, (s.gridSettings?.halfDepthZ ?? 11) + 2.0);
                stepPetRoamRuntime(freeRoamEntry.rt, {
                  dt,
                  wallTimeSec,
                  homeX: actor.x,
                  homeZ: actor.z,
                  autoActive: true,
                  isDragging: false,
                  humans: _wildlifeHumans,
                  obstacles: _wildlifeObstacles,
                  yardBounds: {
                    minX: -wYardX,
                    maxX: wYardX,
                    minZ: -wYardZ,
                    maxZ: wYardZ,
                  },
                });
                const stepDist = Math.hypot(freeRoamEntry.rt.x - prevWX, freeRoamEntry.rt.z - prevWZ);
                freeRoamEntry.traveledAccum += stepDist;
                liveActorPositions[i].x = freeRoamEntry.rt.x;
                liveActorPositions[i].z = freeRoamEntry.rt.z;
                socialPeers[i].x = freeRoamEntry.rt.x;
                socialPeers[i].z = freeRoamEntry.rt.z;
              } else {
                wildlifeFreeRoamRuntimes.delete(actor.id);
              }

              // Free-standing wildlife / Khmer story actor -> reset quaternion & ground shadow
              entry.rig.root.quaternion.identity();
              entry.rig.shadowMesh.visible = true;
              entry.rig.root.visible = true;
              const wMeta = STORY3D_WILDLIFE_CATALOG[entry.characterId];
              const worldScale = wMeta.baseWorldScale * actor.scale;
              entry.rig.root.scale.setScalar(worldScale);
              const renderX = freeRoamEntry
                ? freeRoamEntry.rt.x
                : propPushedPos
                  ? propPushedPos.x
                  : navStep
                    ? navStep.x
                    : socialRt
                      ? socialRt.x
                      : actor.x;
              const renderZ = freeRoamEntry
                ? freeRoamEntry.rt.z
                : propPushedPos
                  ? propPushedPos.z
                  : navStep
                    ? navStep.z
                    : socialRt
                      ? socialRt.z
                      : actor.z;
              const renderYaw = freeRoamEntry
                ? freeRoamEntry.rt.yaw
                : navStep
                  ? navStep.yaw
                  : socialRt
                    ? socialRt.yaw
                    : actor.facingYaw;
              const wTerrain = resolveCombinedTerrain(renderX, renderZ, actor.scale, false);
              const prevWY = actorGroundYById.get(actor.id);
              const smoothWY = prevWY === undefined ? wTerrain.groundY : dampScalar(prevWY, wTerrain.groundY, 8.5, dt);
              actorGroundYById.set(actor.id, smoothWY);
              const wWadeAdj = computeWadingPoseAdjustments(wTerrain, wallTimeSec, i * 0.7);
              entry.rig.root.position.set(renderX, smoothWY + wWadeAdj.bobY, renderZ);
              entry.rig.root.rotation.set(0, renderYaw, 0);
              nextLiveActorTransforms[actor.id] = { x: renderX, z: renderZ, facingYaw: renderYaw };
              entry.rig.shadowMesh.visible = !wTerrain.wading;
              if (wTerrain.wading && wTerrain.waterSurfaceY !== null && wadeContacts.length < wadeRipplePool.length) {
                wadeContacts.push({
                  x: renderX,
                  z: renderZ,
                  surfaceY: wTerrain.waterSurfaceY,
                  strength: wTerrain.rippleStrength,
                  scale: Math.max(0.95, actor.scale * 1.15),
                });
              }
              if (actor.id === s.selectedActorId) {
                selectedTerrainY = wTerrain.waterSurfaceY !== null ? wTerrain.waterSurfaceY : smoothWY;
                selectedTerrainLabelKm = wTerrain.labelKm;
              }

              const wPose = computeWildlifePoseAtTime(
                entry.characterId,
                actor.action,
                sampleTime,
                activeScene.durationSec,
                i * 0.65
              );
              if (navStep) {
                applyWalkGaitToWildlifePose(entry.characterId, wPose, {
                  traveledAccum: navStep.traveledAccum,
                  facingSpeed: navStep.facingSpeed,
                  steerAngle: navStep.steerAngle,
                  turning: navStep.turning,
                  timeSec: wallTimeSec,
                  phaseOffset: i * 0.75,
                });
              } else if (socialRt && socialRt.moveSpeed > 0.05) {
                applyWalkGaitToWildlifePose(entry.characterId, wPose, {
                  traveledAccum: socialRt.traveledAccum,
                  facingSpeed: socialRt.moveSpeed,
                  steerAngle: socialRt.steerAngle,
                  turning: false,
                  timeSec: wallTimeSec,
                  phaseOffset: i * 0.75,
                });
              } else if (freeRoamEntry && freeRoamEntry.rt.moveSpeed > 0.05) {
                applyWalkGaitToWildlifePose(entry.characterId, wPose, {
                  traveledAccum: freeRoamEntry.traveledAccum,
                  facingSpeed: freeRoamEntry.rt.moveSpeed,
                  steerAngle: 0,
                  turning: false,
                  timeSec: wallTimeSec,
                  phaseOffset: i * 0.75,
                });
              }
              entry.rig.applyPose(wPose);

              if (wPose.drinkIntensity > 0.25 && drinkContacts.length < 3) {
                entry.rig.root.updateMatrixWorld(true);
                entry.rig.getDrinkContactWorld(contactWorld);
                drinkContacts.push({
                  x: contactWorld.x,
                  z: contactWorld.z,
                  strength: wPose.drinkIntensity,
                });
              }

              if (actor.isSpeaking) {
                const cosY = Math.cos(renderYaw);
                const sinY = Math.sin(renderYaw);
                speakerWorldPos = {
                  actorId: actor.id,
                  x: renderX + sinY * wPose.forwardOffset * worldScale,
                  y: resolveActorBubbleAnchorY("wildlife", actor.scale, actor.characterId) + smoothWY,
                  z: renderZ + cosY * wPose.forwardOffset * worldScale,
                };
              }

              if (actor.id === s.selectedActorId) {
                const cosY = Math.cos(renderYaw);
                const sinY = Math.sin(renderYaw);
                selectedWorldPos = {
                  x: renderX + sinY * wPose.forwardOffset * worldScale,
                  z: renderZ + cosY * wPose.forwardOffset * worldScale,
                };
                selectedIsWildlife = true;
              }
              _dialogueActorSnapshots.push({
                id: actor.id,
                x: renderX,
                z: renderZ,
                yaw: renderYaw,
                scale: actor.scale,
                isSpeaking: Boolean(actor.isSpeaking),
                isWildlife: true,
                isEagle: entry.characterId === "wildlife_eagle",
                isSocialSpeaking: Boolean(socialRt && socialRt.isTurnSpeaker),
                socialPartnerId: socialRt?.partnerId ?? null,
              });
            } else {
              // Check if doll is currently assigned to a car (manual OR autonomous ride!) OR finishing an exit animation
              const existingBoardRt = boardingRuntimes.get(actor.id);
              const autoRideVehicleId =
                !seatNorm && socialRt && socialRt.phase === "vehicle_ride" && socialRt.targetVehicleId
                  ? socialRt.targetVehicleId
                  : null;
              const effectiveSeat = seatNorm
                ? seatNorm
                : autoRideVehicleId
                  ? {
                      vehicleActorId: autoRideVehicleId,
                      seatRole: "driver" as const,
                      doorMode: "auto" as const,
                      ridingGesture: "auto" as const,
                    }
                  : null;
              if (effectiveSeat) {
                const targetCarExists = activeActorsAdjusted.some(
                  (cand) => cand.id === effectiveSeat.vehicleActorId && isStory3DVehicleCharacterId(cand.characterId)
                );
                if (targetCarExists) {
                  let rt = existingBoardRt;
                  if (
                    !rt ||
                    rt.vehicleActorId !== effectiveSeat.vehicleActorId ||
                    rt.seatRole !== effectiveSeat.seatRole ||
                    rt.activeExiting
                  ) {
                    const startSeated = isInitialSceneLoad && Boolean(seatNorm);
                    rt = createCarBoardingRuntime(
                      actor.id,
                      effectiveSeat.vehicleActorId,
                      effectiveSeat.seatRole,
                      startSeated
                    );
                    boardingRuntimes.set(actor.id, rt);
                  }
                  pass2BoardingDolls.push({
                    actor,
                    index: i,
                    entry,
                    seatVehicleId: effectiveSeat.vehicleActorId,
                    seatRole: effectiveSeat.seatRole,
                    doorMode: effectiveSeat.doorMode ?? "auto",
                    ridingGesture: effectiveSeat.ridingGesture ?? "auto",
                    rt,
                  });
                  seatedActorIds.push(actor.id);
                  continue;
                }
                boardingRuntimes.delete(actor.id);
              } else if (existingBoardRt && existingBoardRt.phase !== "standing") {
                if (!existingBoardRt.activeExiting) {
                  triggerBoardingExit(existingBoardRt);
                }
                const targetCarExists = activeActorsAdjusted.some(
                  (cand) =>
                    cand.id === existingBoardRt.vehicleActorId &&
                    isStory3DVehicleCharacterId(cand.characterId)
                );
                if (targetCarExists) {
                  pass2BoardingDolls.push({
                    actor,
                    index: i,
                    entry,
                    seatVehicleId: existingBoardRt.vehicleActorId,
                    seatRole: existingBoardRt.seatRole,
                    doorMode: "auto",
                    ridingGesture: "auto",
                    rt: existingBoardRt,
                  });
                  continue;
                }
                boardingRuntimes.delete(actor.id);
              }

              // Free-standing / walking doll -> reset quaternion in case it just exited a car
              entry.rig.root.quaternion.identity();
              entry.rig.root.visible = true;
              const weatherBeat = computeWeatherBeatCueAtTime(
                activeScene.weather,
                wallTimeSec,
                i * 1.15 + actor.x * 0.7
              );
              const computed = computeActorPoseAtTime(
                actor,
                sampleTime * weatherBeat.pacingRate,
                activeScene.durationSec
              );
              const { pose } = computed;
              const unitScale = 0.72 * actor.scale;

              const renderX = propPushedPos ? propPushedPos.x : navStep ? navStep.x : socialRt ? socialRt.x : computed.x;
              const renderZ = propPushedPos ? propPushedPos.z : navStep ? navStep.z : socialRt ? socialRt.z : computed.z;
              const renderYaw = navStep ? navStep.yaw : socialRt ? socialRt.yaw : computed.yaw;
              const navMoveAmt = navStep ? Math.min(1, Math.abs(navStep.facingSpeed) * 1.15) : 0;
              const turnStepAmt = navStep?.turning ? 0.58 : 0;
              const strideAmt = navStep
                ? Math.max(navMoveAmt, turnStepAmt)
                : socialRt
                  ? Math.min(1, socialRt.moveSpeed * 1.25)
                  : 0;
              const walkDirSign = navStep && navStep.facingSpeed < -0.05 ? -1 : 1;
              // Keep feet and arms stepping smoothly even while pivoting 180°/360° in place
              const stridePhase = navStep
                ? navMoveAmt > 0.15
                  ? navStep.traveledAccum * 6.0 * walkDirSign + i * 0.45
                  : wallTimeSec * 7.8 + i * 0.45
                : socialRt
                  ? socialRt.traveledAccum * 6.5 + i * 0.45
                  : 0;
              const strideSin = Math.sin(stridePhase) * strideAmt;
              const strideCos = Math.cos(stridePhase) * strideAmt;
              const cheerHop = socialRt ? Math.abs(Math.sin(wallTimeSec * 8.5 + socialRt.seed * 6)) * 0.14 * socialRt.cheerAmount : 0;
              const walkBounce = Math.abs(Math.sin(stridePhase)) * 0.065 * strideAmt + cheerHop;

              const dTerrain = resolveCombinedTerrain(renderX, renderZ, actor.scale, false);
              const isClimbingUp = Boolean(socialRt && socialRt.houseStage === "climb_up");
              const isClimbingDown = Boolean(socialRt && socialRt.houseStage === "climb_down");
              const onStairs = dTerrain.surfaceKind === "stair" || isClimbingUp || isClimbingDown;
              const prevDY = actorGroundYById.get(actor.id);
              const groundDamp = onStairs ? 16.0 : 8.5;
              const smoothDY = prevDY === undefined ? dTerrain.groundY : dampScalar(prevDY, dTerrain.groundY, groundDamp, dt);
              actorGroundYById.set(actor.id, smoothDY);
              const dWadeAdj = computeWadingPoseAdjustments(dTerrain, wallTimeSec, i * 0.65);

              entry.rig.root.scale.setScalar(unitScale);
              entry.rig.root.position.set(renderX, computed.y + smoothDY + dWadeAdj.bobY, renderZ);
              entry.rig.shadowMesh.visible = !dTerrain.wading;
              if (dTerrain.wading && dTerrain.waterSurfaceY !== null && wadeContacts.length < wadeRipplePool.length) {
                wadeContacts.push({
                  x: renderX,
                  z: renderZ,
                  surfaceY: dTerrain.waterSurfaceY,
                  strength: dTerrain.rippleStrength,
                  scale: Math.max(0.8, actor.scale * 0.95),
                });
              }

              const sitWeight = socialRt
                ? Math.min(1, Math.max(socialRt.sitAmount, socialRt.restAmount * 0.85))
                : 0;
              const sleepWeight = socialRt ? Math.min(1, socialRt.sleepAmount) : 0;
              const cryWeight = socialRt ? Math.min(1, socialRt.cryAmount) : 0;
              const sadWeight = socialRt ? Math.min(1, socialRt.sadAmount) : 0;
              const tiredWeight = socialRt ? Math.min(1, socialRt.tiredAmount) : 0;
              const argueWeight = socialRt ? Math.min(1, socialRt.argueAmount) : 0;
              const shopWeight = socialRt ? Math.min(1, socialRt.shopAmount) : 0;
              const shopSellWeight = socialRt ? Math.min(1, socialRt.shopSellAmount) : 0;
              const fruitPickWeight = socialRt ? Math.min(1, socialRt.fruitPickAmount) : 0;
              const fruitEatWeight = socialRt ? Math.min(1, socialRt.fruitEatAmount) : 0;
              const fruitLowPickWeight = socialRt ? Math.min(1, socialRt.fruitLowPickAmount) : 0;
              const meatPickWeight = socialRt ? Math.min(1, socialRt.meatPickAmount) : 0;
              const meatCookWeight = socialRt ? Math.min(1, socialRt.meatCookAmount) : 0;
              const meatEatWeight = socialRt ? Math.min(1, socialRt.meatEatAmount) : 0;
              const diningEatWeight = socialRt ? Math.min(1, socialRt.diningEatAmount) : 0;
              const diningDrinkWeight = socialRt ? Math.min(1, socialRt.diningDrinkAmount) : 0;
              const meatCookFlipOsc =
                meatCookWeight > 0.05 ? Math.sin(wallTimeSec * 8.2 + (socialRt?.seed ?? 0) * 6) : 0;
              const meatChewOsc =
                meatEatWeight > 0.05 ? Math.sin(wallTimeSec * 9.5 + (socialRt?.seed ?? 0) * 6) : 0;
              const diningChewOsc =
                diningEatWeight > 0.05 ? Math.sin(wallTimeSec * 9.2 + (socialRt?.seed ?? 0) * 6) : 0;
              const diningSipOsc =
                diningDrinkWeight > 0.05 ? Math.sin(wallTimeSec * 2.8 + (socialRt?.seed ?? 0) * 6) : 0;
              const fruitChewOsc =
                fruitEatWeight > 0.05 ? Math.sin(wallTimeSec * 9.5 + (socialRt?.seed ?? 0) * 6) : 0;
              const autoBreath =
                socialRt && (sleepWeight > 0.02 || tiredWeight > 0.02)
                  ? Math.sin(wallTimeSec * (2.2 + tiredWeight * 2.3) + socialRt.seed * 6) *
                    (0.025 * sleepWeight + 0.042 * tiredWeight)
                  : 0;
              const arguePulse = socialRt ? argueWeight * Math.sin(wallTimeSec * 11 + socialRt.seed * 6) : 0;
              const crySob = socialRt ? cryWeight * Math.sin(wallTimeSec * 14 + socialRt.seed * 6) : 0;

              const stairStepLift = onStairs ? Math.abs(Math.sin(stridePhase)) * 0.04 * strideAmt : 0;
              const stairPitch = isClimbingUp
                ? 0.14 * strideAmt
                : isClimbingDown
                  ? -0.05 * strideAmt
                  : dTerrain.surfaceKind === "stair" && prevDY !== undefined
                    ? Math.max(-0.08, Math.min(0.14, (dTerrain.groundY - prevDY) * 2.4)) * strideAmt
                    : 0;
              const houseBedLift =
                socialRt && socialRt.phase === "house_sleep" ? sleepWeight * 0.16 : 0;
              const diningSeatLift =
                socialRt && socialRt.diningShouldSit && socialRt.diningSeatY > 0.12
                  ? Math.max(0, socialRt.diningSeatY - 0.15 * actor.scale) * sitWeight
                  : 0;
              const isWalkingNow = Boolean(
                (navStep && strideAmt > 0.04) || (socialRt && socialRt.moveSpeed > 0.05)
              );
              const actorBrain = getCharacterBrainProfile(actor.characterId);
              const actorAgeInfo = resolveCharacterAgeInfo(actor.characterId, actorBrain.archetypeKm);
              const activeBgmTrack =
                activeScene.bgm && !activeScene.bgm.muted && !s.isAudioMuted
                  ? activeScene.bgm.trackId
                  : "none";
              const isMusicFestivalBg =
                activeScene.backgroundId === "music_nature_festival" ||
                activeScene.backgroundId === "khmer_new_year_sangkran" ||
                activeScene.backgroundId === "khmer_bon_om_touk";
              const isOnMusicDanceFloor =
                (activeScene.backgroundId === "music_nature_festival" &&
                  Math.abs(renderX) <= 2.65 &&
                  renderZ >= -1.18 &&
                  renderZ <= 1.32) ||
                (activeScene.backgroundId === "khmer_new_year_sangkran" &&
                  Math.hypot(renderX, renderZ + 0.35) <= 4.3) ||
                (activeScene.backgroundId === "khmer_bon_om_touk" &&
                  Math.hypot(renderX, renderZ - 0.25) <= 3.0);
              const nearMusicStage = isMusicFestivalBg && Math.hypot(renderX, renderZ) <= 5.5;
              const scenePropsForMusic = activeScene.props ?? [];
              let nearKhmerInstrument = false;
              let nearestKhmerInst: (typeof scenePropsForMusic)[number] | null = null;
              let nearestKhmerInstDist = Infinity;
              for (let mp = 0; mp < scenePropsForMusic.length; mp += 1) {
                const candidate = scenePropsForMusic[mp];
                if (!isKhmerMusicPropType(candidate.propType)) continue;
                if (candidate.autoActive === false) continue;
                const dInst = Math.hypot(renderX - candidate.x, renderZ - candidate.z);
                if (dInst <= 3.85) {
                  nearKhmerInstrument = true;
                  if (dInst < nearestKhmerInstDist) {
                    nearestKhmerInstDist = dInst;
                    nearestKhmerInst = candidate;
                  }
                }
              }
              const isMusicSuppressed =
                sleepWeight > 0.1 ||
                cryWeight > 0.15 ||
                argueWeight > 0.15 ||
                sadWeight > 0.25 ||
                diningEatWeight > 0.1 ||
                diningDrinkWeight > 0.1 ||
                meatEatWeight > 0.1 ||
                fruitEatWeight > 0.1 ||
                meatCookWeight > 0.1 ||
                sitWeight > 0.35;
              const actorSeedVal = socialRt ? socialRt.seed : ((i * 0.37) % 1);
              const instPlayWeight =
                nearestKhmerInst &&
                nearestKhmerInstDist <= 1.85 &&
                !isMusicSuppressed &&
                !isWalkingNow
                  ? Math.max(0.28, Math.min(1, (1.85 - nearestKhmerInstDist) / 0.55))
                  : 0;
              const instPlayBpm =
                activeBgmTrack !== "none"
                  ? STORY3D_BGM_LIBRARY[activeBgmTrack]?.bpm || 104
                  : 112;
              const instPlayPose =
                nearestKhmerInst && instPlayWeight > 0.01
                  ? computeKhmerInstrumentPlayPose({
                      propType: nearestKhmerInst.propType,
                      stageId: actorAgeInfo.stageId,
                      gender: actorAgeInfo.gender,
                      bpm: instPlayBpm,
                      wallTimeSec,
                      actorSeed: actorSeedVal,
                      weight: instPlayWeight,
                    })
                  : null;
              if (nearestKhmerInst && instPlayPose?.active) {
                const prevBurst = khmerMusicBurstUntil.get(nearestKhmerInst.id) ?? 0;
                if (prevBurst < wallTimeSec + 0.5) {
                  khmerMusicBurstUntil.set(nearestKhmerInst.id, wallTimeSec + 1.6);
                }
                if (
                  !s.isAudioMuted &&
                  wallTimeSec - lastKhmerAutoChimeAt >= 2.8 &&
                  nearestKhmerInstDist <= 1.55
                ) {
                  lastKhmerAutoChimeAt = wallTimeSec;
                  playKhmerInstrumentChime(
                    getKhmerMusicSoundFamily(nearestKhmerInst.propType),
                    false
                  );
                }
              }
              if (
                nearestKhmerInst &&
                nearestKhmerInstDist <= 3.6 &&
                !isMusicSuppressed &&
                !findActiveSocialSpeaker(socialRuntimes)
              ) {
                const instNameKm =
                  nearestKhmerInst.labelKm ||
                  STORY3D_SCENE_PROP_CATALOG[nearestKhmerInst.propType].nameKm;
                const prevSpeakAt = lastKhmerMusicSpeakAt.get(actor.id) ?? -20;
                const prevBubbleRec = lastKhmerMusicBubbleByActor.get(actor.id);
                const changedInst = prevBubbleRec && prevBubbleRec.instId !== nearestKhmerInst.id;
                if (wallTimeSec - prevSpeakAt >= (changedInst ? 4.5 : 10.5)) {
                  const lineTrack = activeBgmTrack !== "none" ? activeBgmTrack : "romvong_sangkran";
                  const reactionText = getKhmerMusicReactionLine(
                    actorAgeInfo.stageId,
                    actorAgeInfo.gender,
                    lineTrack,
                    instNameKm,
                    Math.floor(wallTimeSec * 0.25) + i
                  );
                  lastKhmerMusicSpeakAt.set(actor.id, wallTimeSec);
                  lastKhmerMusicBubbleByActor.set(actor.id, {
                    text: reactionText,
                    startSec: wallTimeSec,
                    untilSec: wallTimeSec + 3.4,
                    instId: nearestKhmerInst.id,
                  });
                }
              }
              const activeInstBubble = lastKhmerMusicBubbleByActor.get(actor.id);
              if (
                activeInstBubble &&
                activeInstBubble.untilSec > wallTimeSec &&
                !isMusicSuppressed &&
                activeBubbles.length === 0 &&
                !findActiveSocialSpeaker(socialRuntimes)
              ) {
                activeBubbles.push({
                  actorId: actor.id,
                  characterId: actor.characterId,
                  emotion: "happy",
                  x: renderX,
                  y:
                    resolveActorBubbleAnchorY("doll", actor.scale, actor.characterId) +
                    (actorGroundYById.get(actor.id) ?? 0),
                  z: renderZ,
                  text: activeInstBubble.text,
                  elapsedSec: Math.max(0, wallTimeSec - activeInstBubble.startSec),
                  durationSec: 3.4,
                  isSocialSpeak: false,
                  speechTurnId: 0,
                });
              }
              const musicDance = computeMusicListenDanceOverlay({
                stageId: actorAgeInfo.stageId,
                gender: actorAgeInfo.gender,
                trackId: activeBgmTrack,
                wallTimeSec,
                actorSeed: actorSeedVal,
                isSuppressed: isMusicSuppressed,
                nearMusicStage,
                nearKhmerInstrument,
                isOnDanceFloor: isOnMusicDanceFloor,
                isWalking: isWalkingNow,
              });
              const danceBlend = instPlayPose?.active ? Math.max(0, 1 - instPlayWeight) : 1;
              const musicArmDamp = musicDance.active
                ? danceBlend *
                  (1 - Math.min(1, (socialRt?.sampeahAmount ?? 0) + (socialRt?.waveAmount ?? 0) * 0.7))
                : 0;
              entry.rig.bodyPivot.position.y =
                0.42 +
                pose.bodyOffsetY +
                musicDance.bodyOffsetY * danceBlend +
                (instPlayPose?.bodyOffsetY ?? 0) +
                (walkBounce + stairStepLift) * (1 - sleepWeight * 0.9 - sitWeight * 0.7) -
                sitWeight * 0.19 -
                sleepWeight * 0.27 -
                fruitPickWeight * fruitLowPickWeight * 0.14 +
                fruitEatWeight * Math.max(0, fruitChewOsc) * 0.025 -
                meatPickWeight * 0.08 +
                meatCookWeight * Math.abs(meatCookFlipOsc) * 0.018 +
                meatEatWeight * Math.max(0, meatChewOsc) * 0.025 +
                diningEatWeight * Math.max(0, diningChewOsc) * 0.022 +
                houseBedLift +
                diningSeatLift / Math.max(0.01, unitScale);
              const walkTwistY = strideSin * 0.11;
              let facingToInstYaw = 0;
              if (nearestKhmerInst && instPlayPose?.active) {
                const desiredYaw = Math.atan2(
                  nearestKhmerInst.x - renderX,
                  nearestKhmerInst.z - renderZ
                );
                let deltaYaw = desiredYaw - renderYaw;
                while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
                while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
                facingToInstYaw = deltaYaw * Math.min(0.85, instPlayWeight);
              }
              const bodyYaw =
                (socialRt ? renderYaw : renderYaw + (pose.bodyRotY - actor.facingYaw)) +
                walkTwistY +
                facingToInstYaw +
                musicDance.bodyRotY * danceBlend +
                (instPlayPose?.bodyRotY ?? 0);
              const steerLean = navStep
                ? -navStep.steerAngle * Math.max(0.25, strideAmt) * 0.16
                : socialRt
                  ? -socialRt.steerAngle * strideAmt * 0.12 + socialRt.weightShift * (1 - sleepWeight)
                  : 0;
              const walkRollZ = strideCos * 0.045;
              const socialPitch = socialRt
                ? socialRt.bowAmount * 0.28 +
                  socialRt.sampeahAmount * 0.14 +
                  strideAmt * 0.05 -
                  socialRt.stretchAmount * 0.08 +
                  cryWeight * 0.22 +
                  sadWeight * 0.14 +
                  tiredWeight * 0.16 +
                  argueWeight * 0.18 +
                  arguePulse * 0.08 +
                  shopWeight * 0.08 +
                  fruitPickWeight * (fruitLowPickWeight * 0.56 - (1 - fruitLowPickWeight) * 0.08) +
                  fruitEatWeight * 0.05 +
                  meatPickWeight * 0.24 +
                  meatCookWeight * 0.14 +
                  meatEatWeight * 0.05 +
                  diningEatWeight * 0.05 -
                  diningDrinkWeight * (0.06 + Math.max(0, diningSipOsc) * 0.08) -
                  sleepWeight * 1.26
                : 0;
              const navPitch = navStep ? walkDirSign * strideAmt * 0.075 : 0;
              const resolvedMicroCues = actor.dialogueMicroCueOverride && actorBrain.dialogueMicroBrain
                ? resolveEffectiveDialogueTurn(
                    actorBrain.dialogueMicroBrain,
                    actor.dialogueMicroCueOverride
                  ).micro_cues
                : socialRt?.activeMicroCues ?? null;
              const microCueHint = resolvedMicroCues
                ? computeMicroCueAnimationHint(resolvedMicroCues, wallTimeSec + i * 0.7)
                : null;
              const microBreathFactor = microCueHint ? microCueHint.breathScale : 1;
              const socBreathLift =
                ((socialRt ? socialRt.breathInAmount * 0.032 : 0) + autoBreath) * microBreathFactor;
              const socBreathPitch = socialRt ? -socialRt.breathInAmount * 0.055 : 0;
              entry.rig.bodyPivot.rotation.set(
                pose.bodyTiltX +
                  navPitch +
                  socialPitch +
                  socBreathPitch +
                  stairPitch +
                  (microCueHint ? microCueHint.posturePitch * 0.65 : 0),
                bodyYaw,
                pose.bodyTiltZ +
                  steerLean +
                  walkRollZ +
                  sleepWeight * 0.08 +
                  musicDance.bodyTiltZ * danceBlend +
                  (instPlayPose?.bodyTiltZ ?? 0)
              );
              entry.rig.bodyPivot.scale.set(
                pose.squashX + socBreathLift * 0.45 + weatherBeat.breathScale * 0.35,
                pose.squashY + socBreathLift + weatherBeat.breathScale,
                pose.squashX + socBreathLift * 0.45 + weatherBeat.breathScale * 0.35
              );

              const socHeadPitch = socialRt
                ? socialRt.lookPitchOffset +
                  socialRt.bowAmount * 0.22 +
                  socialRt.listenNod * 0.14 +
                  socialRt.microNodAmount * 0.075 -
                  socialRt.breathInAmount * 0.04 +
                  cryWeight * 0.28 +
                  crySob * 0.06 +
                  sadWeight * 0.22 +
                  tiredWeight * 0.18 +
                  argueWeight * -0.06 +
                  fruitEatWeight * fruitChewOsc * 0.08 +
                  meatCookWeight * 0.18 +
                  meatEatWeight * meatChewOsc * 0.08 +
                  diningEatWeight * diningChewOsc * 0.07 -
                  diningDrinkWeight * Math.max(0, diningSipOsc) * 0.12
                : 0;
              const socHeadYaw =
                (socialRt ? socialRt.lookYawOffset : 0) +
                argueWeight * Math.sin(wallTimeSec * 12.5 + i) * 0.22;
              const socHeadRoll = socialRt
                ? socialRt.thinkAmount * 0.18 +
                  socialRt.glanceAwayAmount * 0.08 +
                  socialRt.talkAmount * Math.sin(wallTimeSec * 6.5 + i) * 0.06 +
                  sleepWeight * 0.22 +
                  sadWeight * 0.08 +
                  crySob * 0.05
                : 0;
              const walkHeadPitch = Math.abs(strideCos) * 0.045;
              const walkHeadYaw = navStep ? navStep.steerAngle * 0.35 : 0;
              entry.rig.headPivot.rotation.set(
                pose.headTiltX +
                  socHeadPitch +
                  walkHeadPitch +
                  musicDance.headTiltX * danceBlend +
                  (instPlayPose?.headTiltX ?? 0) +
                  weatherBeat.headSwayX +
                  (microCueHint ? microCueHint.headPitch * 0.5 : 0),
                pose.headRotY +
                  socHeadYaw +
                  walkHeadYaw +
                  (microCueHint ? microCueHint.headYaw * 0.5 : 0),
                pose.headTiltZ +
                  socHeadRoll +
                  musicDance.headTiltZ * danceBlend +
                  (instPlayPose?.headTiltZ ?? 0) +
                  weatherBeat.headSwayZ +
                  (microCueHint ? microCueHint.headRoll * 0.5 : 0)
              );

              // Blend idle/raised base arms toward neutral swing while walking so every doll visibly swings arms
              const isWalking = isWalkingNow;
              const armWalkBlend = isWalking ? Math.min(1, strideAmt * 0.85) : 0;
              let lArmX = pose.leftArmX * (1 - armWalkBlend) - strideSin * 0.68;
              let rArmX = pose.rightArmX * (1 - armWalkBlend) + strideSin * 0.68;
              let lArmZ = pose.leftArmZ - strideAmt * 0.11 - Math.max(0, -strideSin) * 0.06;
              let rArmZ = pose.rightArmZ + strideAmt * 0.11 + Math.max(0, strideSin) * 0.06;
              let lArmY = isWalking ? -strideSin * 0.14 : 0;
              let rArmY = isWalking ? -strideSin * 0.14 : 0;
              if (socialRt) {
                const waveOsc = Math.sin(wallTimeSec * 10.5 + socialRt.seed * 6);
                const talkOscL = Math.sin(wallTimeSec * 7.2 + i * 1.1) * 0.26 * socialRt.talkAmount;
                const talkOscR = Math.cos(wallTimeSec * 6.8 + i * 0.7) * 0.28 * socialRt.talkAmount;
                const autoArmOverride = Math.min(
                  1,
                  sitWeight * 0.75 +
                    sleepWeight +
                    cryWeight +
                    sadWeight * 0.55 +
                    tiredWeight * 0.7 +
                    argueWeight +
                    shopWeight * 0.8 +
                    shopSellWeight * 0.72 +
                    fruitPickWeight * 0.92 +
                    fruitEatWeight * 0.95 +
                    meatPickWeight * 0.9 +
                    meatCookWeight * 0.95 +
                    meatEatWeight * 0.95 +
                    diningEatWeight * 0.95 +
                    diningDrinkWeight * 0.95
                );
                const gestureWeight = Math.min(
                  1,
                  socialRt.sampeahAmount +
                    socialRt.waveAmount +
                    socialRt.stretchAmount +
                    socialRt.cheerAmount +
                    socialRt.thinkAmount * 0.75 +
                    autoArmOverride
                );
                // Blend out raised base arm poses (e.g. joy_happy rightArmX=-2.05) while a social gesture
                // is active so arms never double-stack past vertical and swing props across the doll's face.
                lArmX *= 1 - gestureWeight * 0.85;
                rArmX *= 1 - gestureWeight * 0.85;
                lArmZ *= 1 - gestureWeight * 0.6;
                rArmZ *= 1 - gestureWeight * 0.6;
                const argueSwingL = Math.sin(wallTimeSec * 11.5 + i) * 0.42 * argueWeight;
                const argueSwingR = Math.cos(wallTimeSec * 11.5 + i) * 0.46 * argueWeight;
                const shopReach = shopWeight * (0.86 + Math.sin(wallTimeSec * 3.8 + socialRt.seed * 6) * 0.14);
                lArmX +=
                  -socialRt.sampeahAmount * 1.02 -
                  socialRt.stretchAmount * 1.85 -
                  socialRt.cheerAmount * 1.65 -
                  sitWeight * 0.42 -
                  cryWeight * (1.52 + Math.abs(crySob) * 0.08) -
                  sadWeight * 0.24 -
                  argueWeight * 0.92 +
                  argueSwingL -
                  shopWeight * 0.35 -
                  shopSellWeight * 0.42 -
                  meatCookWeight * (0.72 - meatCookFlipOsc * 0.12) -
                  talkOscL;
                rArmX +=
                  -socialRt.sampeahAmount * 1.02 -
                  socialRt.waveAmount * 1.85 -
                  socialRt.stretchAmount * 1.85 -
                  socialRt.cheerAmount * 1.65 -
                  socialRt.thinkAmount * 0.95 -
                  sitWeight * 0.42 -
                  cryWeight * (1.52 + Math.abs(crySob) * 0.08) -
                  sadWeight * 0.24 -
                  tiredWeight * 1.18 -
                  argueWeight * 1.18 +
                  argueSwingR -
                  shopReach -
                  fruitPickWeight * (fruitLowPickWeight * 0.72 + (1 - fruitLowPickWeight) * 2.12) -
                  fruitEatWeight * (1.52 + fruitChewOsc * 0.14) -
                  meatPickWeight * 0.92 -
                  meatCookWeight * (0.98 + meatCookFlipOsc * 0.28) -
                  meatEatWeight * (1.52 + meatChewOsc * 0.14) -
                  diningEatWeight * (1.48 + diningChewOsc * 0.16) -
                  diningDrinkWeight * (1.56 + Math.max(0, diningSipOsc) * 0.22) -
                  talkOscR;
                lArmZ +=
                  socialRt.sampeahAmount * 0.34 -
                  socialRt.cheerAmount * 0.25 -
                  socialRt.stretchAmount * 0.25 +
                  sitWeight * 0.12 +
                  sleepWeight * -0.18 +
                  cryWeight * 0.34 +
                  argueWeight * -0.22;
                rArmZ +=
                  -socialRt.sampeahAmount * 0.34 +
                  socialRt.waveAmount * (0.34 + waveOsc * 0.24) +
                  socialRt.cheerAmount * 0.25 +
                  socialRt.stretchAmount * 0.25 -
                  sitWeight * 0.12 +
                  sleepWeight * 0.18 -
                  cryWeight * 0.34 +
                  argueWeight * 0.26 -
                  fruitEatWeight * 0.3 -
                  meatEatWeight * 0.28 -
                  diningEatWeight * 0.26 -
                  diningDrinkWeight * 0.22 +
                  meatCookWeight * Math.cos(wallTimeSec * 4.1 + (socialRt?.seed ?? 0) * 6) * 0.08;
                // Rule 2 (Pre-contact Lock): subtle forearm/hand readiness lift right before greeting or speaking
                const preLift = socialRt.preContactAmount * (1 - gestureWeight * 0.75);
                if (preLift > 0.02) {
                  lArmX -= preLift * 0.34;
                  rArmX -= preLift * 0.42;
                  lArmZ += preLift * 0.14;
                  rArmZ -= preLift * 0.14;
                }
                lArmX = Math.max(-2.35, Math.min(0.95, lArmX));
                rArmX = Math.max(-2.35, Math.min(0.95, rArmX));
                // Strict single-speaker lip-sync keyed to live ApsaraVox / Neural speech envelope
                const actorVoiceSnap = socialNeuralSpeech.getPlaybackSnapshot();
                const prevSocialMouth = mouthShapeByActorId.get(actor.id) ?? REST_MOUTH_SHAPE;
                const silentEnv = {
                  energy: 0,
                  lowBand: 0,
                  midBand: 0,
                  highBand: 0,
                  centroid: 0,
                  active: false,
                };
                if (
                  actorVoiceSnap.actorId === actor.id &&
                  actorVoiceSnap.status === "playing"
                ) {
                  const socialEl = socialNeuralSpeech.getAudioElement?.() as
                    | HTMLAudioElement
                    | null
                    | undefined;
                  const liveSocialEnv = sampleHtmlAudioEnvelope(socialEl);
                  const env =
                    liveSocialEnv && liveSocialEnv.active
                      ? liveSocialEnv
                      : computeSyntheticSpeechEnvelopeSample(wallTimeSec, i * 1.17 + 0.3);
                  const nextMouth = mapEnvelopeToMouthShape(env, prevSocialMouth, dt);
                  mouthShapeByActorId.set(actor.id, nextMouth);
                  pose.mouthShape = nextMouth;
                  pose.mouthOpen = Math.max(pose.mouthOpen, nextMouth.open);
                } else if (
                  actorVoiceSnap.actorId === actor.id &&
                  actorVoiceSnap.status === "loading"
                ) {
                  // Wait cleanly while audio buffers (no silent mouth flapping)
                  const nextMouth = mapEnvelopeToMouthShape(silentEnv, prevSocialMouth, dt);
                  mouthShapeByActorId.set(actor.id, nextMouth);
                  pose.mouthOpen = Math.min(pose.mouthOpen, 0.06);
                } else if (
                  socialEnabled &&
                  s.socialNeuralVoiceEnabled !== false &&
                  !s.isAudioMuted
                ) {
                  const nextMouth = mapEnvelopeToMouthShape(silentEnv, prevSocialMouth, dt);
                  mouthShapeByActorId.set(actor.id, nextMouth);
                  pose.mouthOpen = Math.min(pose.mouthOpen, 0.06);
                } else if (socialRt.isTurnSpeaker && socialRt.talkAmount > 0.05) {
                  const rawEnv = computeSyntheticSpeechEnvelopeSample(wallTimeSec, i * 1.31 + 0.7);
                  const scaledEnv = rawEnv.active
                    ? {
                        ...rawEnv,
                        energy: rawEnv.energy * Math.min(1, socialRt.talkAmount * 1.15),
                        lowBand: rawEnv.lowBand * Math.min(1, socialRt.talkAmount * 1.1),
                        midBand: rawEnv.midBand * Math.min(1, socialRt.talkAmount * 1.1),
                        highBand: rawEnv.highBand * Math.min(1, socialRt.talkAmount * 1.1),
                      }
                    : silentEnv;
                  const nextMouth = mapEnvelopeToMouthShape(scaledEnv, prevSocialMouth, dt);
                  mouthShapeByActorId.set(actor.id, nextMouth);
                  pose.mouthShape = nextMouth;
                  pose.mouthOpen = Math.max(pose.mouthOpen, nextMouth.open);
                } else {
                  const nextMouth = mapEnvelopeToMouthShape(silentEnv, prevSocialMouth, dt);
                  mouthShapeByActorId.set(actor.id, nextMouth);
                  pose.mouthOpen = Math.min(pose.mouthOpen, 0.08);
                }
              } else if (subtitleTiming.isVoiceLocked && !subtitleTiming.shouldShow) {
                // Close mouth cleanly at the exact second the character's voice clip finishes
                const prevMouth = mouthShapeByActorId.get(actor.id) ?? REST_MOUTH_SHAPE;
                const nextMouth = mapEnvelopeToMouthShape(
                  { energy: 0, lowBand: 0, midBand: 0, highBand: 0, centroid: 0, active: false },
                  prevMouth,
                  dt
                );
                mouthShapeByActorId.set(actor.id, nextMouth);
                pose.mouthShape = nextMouth;
                pose.mouthOpen = 0;
              } else if (actor.isSpeaking || actor.action === "talk") {
                // Scene dialogue lip-sync keyed to live voiceAudioRef ApsaraVox speech envelope (with syllabic fallback)
                const prevMouth = mouthShapeByActorId.get(actor.id) ?? REST_MOUTH_SHAPE;
                const liveSceneEnv =
                  voiceAudioEl && !voiceAudioEl.paused && !voiceAudioEl.ended
                    ? sampleHtmlAudioEnvelope(voiceAudioEl)
                    : null;
                const env =
                  liveSceneEnv && liveSceneEnv.active
                    ? liveSceneEnv
                    : computeSyntheticSpeechEnvelopeSample(
                        wallTimeSec,
                        i * 1.13 + (activeScene.id.length % 7) * 0.4
                      );
                const nextMouth = mapEnvelopeToMouthShape(env, prevMouth, dt);
                mouthShapeByActorId.set(actor.id, nextMouth);
                pose.mouthShape = nextMouth;
                pose.mouthOpen = Math.max(pose.mouthOpen, nextMouth.open);
              } else {
                const prevMouth = mouthShapeByActorId.get(actor.id) ?? REST_MOUTH_SHAPE;
                const nextMouth = mapEnvelopeToMouthShape(
                  { energy: 0, lowBand: 0, midBand: 0, highBand: 0, centroid: 0, active: false },
                  prevMouth,
                  dt
                );
                mouthShapeByActorId.set(actor.id, nextMouth);
                if (nextMouth.open > 0.025 && pose.mouthOpen < nextMouth.open) {
                  pose.mouthShape = nextMouth;
                }
              }
              if (dTerrain.wading) {
                // Slightly raise arms outward as if balancing / splashing calmly while wading in water
                lArmZ -= dWadeAdj.armLift * 0.65;
                rArmZ += dWadeAdj.armLift * 0.65;
                lArmX -= dWadeAdj.armLift * 0.35;
                rArmX -= dWadeAdj.armLift * 0.35;
              }
              const preEatOpen = pose.mouthOpen;
              if (fruitEatWeight > 0.1) {
                pose.mouthOpen = Math.max(
                  pose.mouthOpen,
                  0.12 + Math.max(0, fruitChewOsc) * 0.42 * fruitEatWeight
                );
              }
              if (meatEatWeight > 0.1) {
                pose.mouthOpen = Math.max(
                  pose.mouthOpen,
                  0.12 + Math.max(0, meatChewOsc) * 0.44 * meatEatWeight
                );
              }
              if (diningEatWeight > 0.1) {
                pose.mouthOpen = Math.max(
                  pose.mouthOpen,
                  0.12 + Math.max(0, diningChewOsc) * 0.42 * diningEatWeight
                );
              }
              if (diningDrinkWeight > 0.1) {
                pose.mouthOpen = Math.max(
                  pose.mouthOpen,
                  0.08 + Math.max(0, diningSipOsc) * 0.22 * diningDrinkWeight
                );
              }
              if (pose.mouthOpen > preEatOpen + 0.01) {
                pose.mouthShape = deriveMouthShapeFromScalarOpen(
                  pose.mouthOpen,
                  diningDrinkWeight > 0.1 ? 0.74 : 1.0
                );
              }
              if (musicArmDamp > 0.01) {
                lArmX += musicDance.leftArmX * musicArmDamp;
                rArmX += musicDance.rightArmX * musicArmDamp;
                lArmZ += musicDance.leftArmZ * musicArmDamp;
                rArmZ += musicDance.rightArmZ * musicArmDamp;
              }
              if (instPlayPose?.active) {
                const pw = instPlayWeight;
                lArmX = lArmX * (1 - pw) + instPlayPose.leftArmX;
                rArmX = rArmX * (1 - pw) + instPlayPose.rightArmX;
                lArmY = lArmY * (1 - pw) + instPlayPose.leftArmY;
                rArmY = rArmY * (1 - pw) + instPlayPose.rightArmY;
                lArmZ = lArmZ * (1 - pw) + instPlayPose.leftArmZ;
                rArmZ = rArmZ * (1 - pw) + instPlayPose.rightArmZ;
              }
              entry.rig.leftArmPivot.rotation.set(lArmX, lArmY, lArmZ);
              entry.rig.rightArmPivot.rotation.set(rArmX, rArmY, rArmZ);
              const sampeahPropDip = socialRt
                ? Math.max(
                    socialRt.sampeahAmount,
                    cryWeight,
                    fruitPickWeight,
                    fruitEatWeight,
                    meatPickWeight,
                    meatCookWeight,
                    meatEatWeight,
                    diningEatWeight,
                    diningDrinkWeight
                  ) * 0.65
                : 0;
              entry.rig.hammerPivot.rotation.x = pose.hammerSwing * (1 - sampeahPropDip);
              // Attach & animate picked 3D fruit mesh directly in the character's right hand
              const wantedFruitType =
                socialRt &&
                socialRt.heldFruitPropType &&
                isFruitTreePropType(socialRt.heldFruitPropType as Story3DScenePropType) &&
                socialRt.heldFruitBiteProgress < 0.96
                  ? (socialRt.heldFruitPropType as Story3DScenePropType)
                  : null;
              const existingHeld = heldFruitByActor.get(actor.id);
              if (wantedFruitType) {
                let heldEntry = existingHeld;
                if (!heldEntry || heldEntry.propType !== wantedFruitType || heldEntry.parent !== entry.rig.rightArmPivot) {
                  if (heldEntry) heldEntry.parent.remove(heldEntry.group);
                  const fGroup = propPool.createHeldFruit(wantedFruitType);
                  if (fGroup) {
                    fGroup.position.set(0, -0.37, 0.06);
                    entry.rig.rightArmPivot.add(fGroup);
                    heldEntry = {
                      propType: wantedFruitType,
                      group: fGroup,
                      parent: entry.rig.rightArmPivot,
                    };
                    heldFruitByActor.set(actor.id, heldEntry);
                  }
                }
                if (heldEntry) {
                  const biteScale = Math.max(0.22, 1 - (socialRt?.heldFruitBiteProgress ?? 0) * 0.78);
                  heldEntry.group.visible = true;
                  heldEntry.group.scale.setScalar(biteScale);
                  heldEntry.group.rotation.y = wallTimeSec * 1.4;
                }
              } else if (existingHeld) {
                existingHeld.parent.remove(existingHeld.group);
                heldFruitByActor.delete(actor.id);
              }
              // Attach & animate held raw / cooked 3D meat dish in the character's right hand
              const wantedMeatType =
                socialRt &&
                socialRt.heldMeatPropType &&
                isMeatPropType(socialRt.heldMeatPropType as Story3DScenePropType) &&
                socialRt.heldMeatBiteProgress < 0.96
                  ? (socialRt.heldMeatPropType as Story3DScenePropType)
                  : null;
              const wantedMeatCooked = Boolean(socialRt?.heldMeatCooked);
              const existingHeldMeat = heldMeatByActor.get(actor.id);
              if (wantedMeatType) {
                let meatEntry = existingHeldMeat;
                if (
                  !meatEntry ||
                  meatEntry.propType !== wantedMeatType ||
                  meatEntry.cooked !== wantedMeatCooked ||
                  meatEntry.parent !== entry.rig.rightArmPivot
                ) {
                  if (meatEntry) meatEntry.parent.remove(meatEntry.group);
                  const mGroup = propPool.createHeldMeat(wantedMeatType, wantedMeatCooked);
                  mGroup.position.set(0, -0.37, 0.08);
                  entry.rig.rightArmPivot.add(mGroup);
                  meatEntry = {
                    propType: wantedMeatType,
                    cooked: wantedMeatCooked,
                    group: mGroup,
                    parent: entry.rig.rightArmPivot,
                  };
                  heldMeatByActor.set(actor.id, meatEntry);
                }
                const biteScale = wantedMeatCooked
                  ? Math.max(0.28, 1 - (socialRt?.heldMeatBiteProgress ?? 0) * 0.72)
                  : 1;
                meatEntry.group.visible = true;
                meatEntry.group.scale.setScalar(biteScale);
                meatEntry.group.rotation.y =
                  meatCookWeight > 0.1
                    ? Math.sin(wallTimeSec * 4.5 + i) * 0.35
                    : Math.sin(wallTimeSec * 1.4 + i) * 0.25;
              } else if (existingHeldMeat) {
                existingHeldMeat.parent.remove(existingHeldMeat.group);
                heldMeatByActor.delete(actor.id);
              }
              // Attach & animate held dining dish / rice bowl / drink cup in right hand
              const wantedDiningType =
                socialRt &&
                socialRt.heldDiningPropType &&
                isDiningPropType(socialRt.heldDiningPropType as Story3DScenePropType) &&
                socialRt.diningBiteProgress < 0.96
                  ? (socialRt.heldDiningPropType as Story3DScenePropType)
                  : null;
              const existingHeldDining = heldDiningByActor.get(actor.id);
              if (wantedDiningType) {
                let dEntry = existingHeldDining;
                if (
                  !dEntry ||
                  dEntry.propType !== wantedDiningType ||
                  dEntry.parent !== entry.rig.rightArmPivot
                ) {
                  if (dEntry) dEntry.parent.remove(dEntry.group);
                  const dGroup = propPool.createHeldDiningItem(wantedDiningType);
                  dGroup.position.set(0, -0.37, 0.08);
                  entry.rig.rightArmPivot.add(dGroup);
                  dEntry = {
                    propType: wantedDiningType,
                    group: dGroup,
                    parent: entry.rig.rightArmPivot,
                  };
                  heldDiningByActor.set(actor.id, dEntry);
                }
                const biteScale = Math.max(0.32, 1 - (socialRt?.diningBiteProgress ?? 0) * 0.68);
                dEntry.group.visible = true;
                dEntry.group.scale.setScalar(biteScale);
                if (diningDrinkWeight > 0.1) {
                  dEntry.group.rotation.x = Math.max(0, diningSipOsc) * 0.35;
                  dEntry.group.rotation.y = 0;
                } else {
                  dEntry.group.rotation.x = 0;
                  dEntry.group.rotation.y = Math.sin(wallTimeSec * 1.4 + i) * 0.22;
                }
              } else if (existingHeldDining) {
                existingHeldDining.parent.remove(existingHeldDining.group);
                heldDiningByActor.delete(actor.id);
              }
              // Attach & gently swing purchased 3D shopping bag / cup / bouquet / box in right hand
              const wantedShopItemType =
                !wantedFruitType &&
                !wantedMeatType &&
                !wantedDiningType &&
                socialRt &&
                socialRt.heldShopItemPropType &&
                isShopPropType(socialRt.heldShopItemPropType as Story3DScenePropType)
                  ? (socialRt.heldShopItemPropType as Story3DScenePropType)
                  : null;
              const existingShopBag = heldShopItemByActor.get(actor.id);
              if (wantedShopItemType) {
                let bagEntry = existingShopBag;
                if (
                  !bagEntry ||
                  bagEntry.propType !== wantedShopItemType ||
                  bagEntry.parent !== entry.rig.rightArmPivot
                ) {
                  if (bagEntry) bagEntry.parent.remove(bagEntry.group);
                  const bGroup = propPool.createHeldShopItem(wantedShopItemType);
                  bGroup.position.set(0, -0.37, 0.06);
                  entry.rig.rightArmPivot.add(bGroup);
                  bagEntry = {
                    propType: wantedShopItemType,
                    group: bGroup,
                    parent: entry.rig.rightArmPivot,
                  };
                  heldShopItemByActor.set(actor.id, bagEntry);
                }
                bagEntry.group.visible = true;
                bagEntry.group.rotation.z = Math.sin(wallTimeSec * 4.2 + i) * 0.14;
              } else if (existingShopBag) {
                existingShopBag.parent.remove(existingShopBag.group);
                heldShopItemByActor.delete(actor.id);
              }
              const lLegZ = isWalking ? -Math.max(0, strideCos) * 0.055 : 0;
              const rLegZ = isWalking ? Math.max(0, -strideCos) * 0.055 : 0;
              const baseLegLX = (isWalking ? strideSin * 0.68 : pose.leftLegX) + musicDance.leftLegX;
              const baseLegRX = (isWalking ? -strideSin * 0.68 : pose.rightLegX) + musicDance.rightLegX;
              entry.rig.leftLegPivot.rotation.set(
                baseLegLX * (1 - sitWeight) - 1.42 * sitWeight,
                0,
                lLegZ
              );
              entry.rig.rightLegPivot.rotation.set(
                baseLegRX * (1 - sitWeight) - 1.42 * sitWeight,
                0,
                rLegZ
              );
              entry.rig.leftRibbonPivot.rotation.z = pose.leftRibbonZ;
              entry.rig.rightRibbonPivot.rotation.z = pose.rightRibbonZ;

              if (entry.rig.trunkPivot && pose.mouthOpen > 0.05) {
                entry.rig.trunkPivot.rotation.x = -pose.mouthOpen * 0.36;
              }
              const effectiveArc = resolveEffectiveActorEmotion(actor, sampleTime, activeScene.durationSec);
              const displayedEmotion =
                socialRt &&
                (socialRt.phase === "walk_to_peer" ||
                  socialRt.phase === "greet" ||
                  socialRt.phase === "chat_speak" ||
                  socialRt.phase === "chat_listen" ||
                  socialRt.phase === "argue_fight" ||
                  socialRt.phase === "shop_walk" ||
                  socialRt.phase === "shop_buy" ||
                  socialRt.phase === "shop_sell_walk" ||
                  socialRt.phase === "shop_sell" ||
                  socialRt.phase === "fruit_walk" ||
                  socialRt.phase === "fruit_pick" ||
                  socialRt.phase === "fruit_eat" ||
                  socialRt.phase === "meat_walk" ||
                  socialRt.phase === "meat_pick" ||
                  socialRt.phase === "meat_to_stove" ||
                  socialRt.phase === "meat_cook" ||
                  socialRt.phase === "meat_eat" ||
                  socialRt.phase === "dining_walk" ||
                  socialRt.phase === "dining_eat" ||
                  socialRt.phase === "house_walk" ||
                  socialRt.phase === "house_sleep" ||
                  (socialRt.phase === "solo_activity" &&
                    (socialRt.soloActivity === "admire_car" || socialRt.autoLifeMode)))
                  ? socialRt.currentEmotion
                  : effectiveArc.emotion;
              const stageOpenNow = pose.mouthShape?.open ?? pose.mouthOpen;
              if (stageOpenNow >= lastStageMouthOpen) {
                lastStageMouthOpen = stageOpenNow;
                lastStageVisemeLabel =
                  pose.mouthShape?.viseme ?? (stageOpenNow > 0.06 ? "soft_open" : "rest");
              }
              entry.emotionRig.applyEmotionPose(pose, displayedEmotion, wallTimeSec + i * 0.37);

              if (entry.rig.updateTurnaround) {
                entry.rig.updateTurnaround(
                  bodyYaw,
                  wallTimeSec + i * 0.37,
                  pose,
                  displayedEmotion,
                  camera.position
                );
              }

              entry.rig.crownGemMat.emissiveIntensity = 0.45 + pose.crownGlow * 1.15;
              entry.rig.wandGlowMat.emissiveIntensity = 0.4 + pose.wandGlow * 1.25;

              if (actor.isSpeaking) {
                speakerWorldPos = {
                  actorId: actor.id,
                  x: renderX,
                  y: resolveActorBubbleAnchorY("doll", actor.scale, actor.characterId) + computed.y + smoothDY + dWadeAdj.bobY + diningSeatLift + walkBounce * unitScale,
                  z: renderZ,
                };
              }

              if (actor.id === s.selectedActorId) {
                selectedWorldPos = { x: renderX, z: renderZ };
                selectedTerrainY = dTerrain.waterSurfaceY !== null ? dTerrain.waterSurfaceY : smoothDY;
                selectedTerrainLabelKm = dTerrain.labelKm;
                selectedIsWildlife = false;
              }
              _dialogueActorSnapshots.push({
                id: actor.id,
                x: renderX,
                z: renderZ,
                yaw: renderYaw,
                scale: actor.scale,
                isSpeaking: Boolean(actor.isSpeaking),
                isSocialSpeaking: Boolean(socialRt && socialRt.isTurnSpeaker),
                socialPartnerId: socialRt?.partnerId ?? null,
              });
              nextLiveActorTransforms[actor.id] = { x: renderX, z: renderZ, facingYaw: renderYaw };
            }
          }

          liveActorTransformsRef.current = nextLiveActorTransforms;
          if (socialEnabled) {
            liveSocialSnapshotsRef.current = nextLiveSnapshots;
          }
          // Play organic chewing, sipping, and joyful chimes when characters dine at tables/drinks
          const diningSoundEvents = stepDiningAudioCueTracker(
            diningAudioTracker,
            diningAudioInputs,
            wallTimeSec
          );
          if (diningSoundEvents.length > 0 && !s.isAudioMuted && !recordingSessionRef.current) {
            for (let se = 0; se < diningSoundEvents.length; se += 1) {
              const ev = diningSoundEvents[se];
              playDiningSound(ev.kind, {
                muted: s.isAudioMuted,
                pitchVariant: ev.pitchVariant,
                volume: (ev.kind === "gentle_laugh" ? 0.48 : 0.55) * ev.volumeScale,
                stageId: ev.stageId,
              });
            }
          }

          // Pass 2: Step car boarding FSM, update hinged doors smoothly, and place seated/entering dolls inside seatAnchor world space
          for (let b = 0; b < pass2BoardingDolls.length; b += 1) {
            const item = pass2BoardingDolls[b];
            const carData = liveCarsById.get(item.seatVehicleId);
            if (!carData) continue;

            const seatSpec = getVehicleSeatLocalSpec(carData.vehicleId, item.seatRole);
            const stepRes = stepCarBoardingRuntime(item.rt, dt, seatSpec.doorSide);

            let req = carDoorRequests.get(item.seatVehicleId);
            if (!req) {
              req = { leftRuntime: 0, rightRuntime: 0 };
              carDoorRequests.set(item.seatVehicleId, req);
            }
            req.leftRuntime = Math.max(req.leftRuntime, stepRes.doorLeft);
            req.rightRuntime = Math.max(req.rightRuntime, stepRes.doorRight);
            if (seatSpec.doorSide === "left") req.leftMode = item.doorMode;
            else req.rightMode = item.doorMode;

            // Ensure car world matrices include latest suspension/steer/pose before projecting seat coordinates
            carData.rig.root.updateMatrixWorld(true);
            const isWildlifeRider = item.entry.kind === "wildlife";
            const wildFit = isWildlifeRider
              ? getSeatedWildlifeFit(item.entry.characterId, carData.vehicleId)
              : null;
            _seatLocalPos.set(
              seatSpec.seatX,
              isWildlifeRider
                ? seatSpec.seatY + (wildFit?.seatYOffset ?? 0)
                : seatSpec.seatY - 0.25 * seatSpec.seatedScale,
              seatSpec.seatZ
            );
            _seatWorldPos.copy(_seatLocalPos).applyMatrix4(carData.rig.seatAnchor.matrixWorld);
            _doorLocalPos.set(seatSpec.outsideDoorX, 0, seatSpec.outsideDoorZ);
            _doorWorldPos.copy(_doorLocalPos).applyMatrix4(carData.rig.root.matrixWorld);

            carData.rig.seatAnchor.matrixWorld.decompose(_doorLocalPos, _seatWorldQuat, _seatWorldScale);
            const outsideYaw =
              carData.renderYaw + (seatSpec.doorSide === "left" ? Math.PI * 0.5 : -Math.PI * 0.5);
            _outsideQuat.setFromAxisAngle(_yAxis, outsideYaw);

            const blend = stepRes.seatBlend;
            const dollWorldX = THREE.MathUtils.lerp(_doorWorldPos.x, _seatWorldPos.x, blend);
            const dollWorldY =
              THREE.MathUtils.lerp(_doorWorldPos.y, _seatWorldPos.y, blend) + stepRes.hopOffsetY;
            const dollWorldZ = THREE.MathUtils.lerp(_doorWorldPos.z, _seatWorldPos.z, blend);

            if (item.entry.kind === "wildlife") {
              const wMeta = STORY3D_WILDLIFE_CATALOG[item.entry.characterId];
              const outScale = wMeta.baseWorldScale * item.actor.scale;
              const inScale =
                (wildFit?.scaleMult ?? 0.45) *
                carData.worldScale *
                Math.min(1.12, Math.max(0.8, item.actor.scale));
              const finalScale = THREE.MathUtils.lerp(outScale, inScale, blend);

              const rMotion = computeSeatedWildlifeMotion({
                seatRole: item.seatRole,
                ridingGesture: item.ridingGesture,
                vehicleId: carData.vehicleId,
                vehicleAction: carData.action,
                vehicleSteerY: carData.steerY,
                vehicleBodyRollZ: carData.bodyRollZ,
                wheelSpinX: carData.wheelSpinX,
                oarSway: carData.accessorySway,
                timeSec: wallTimeSec,
                phaseOffset: item.index * 0.61,
              });

              item.entry.rig.root.visible = true;
              item.entry.rig.shadowMesh.visible = blend < 0.25;
              item.entry.rig.root.position.set(
                dollWorldX,
                dollWorldY + rMotion.bounceY * blend * carData.worldScale,
                dollWorldZ
              );
              item.entry.rig.root.quaternion.slerpQuaternions(_outsideQuat, _seatWorldQuat, blend);
              _rideTiltEuler.set(
                rMotion.pitchX * blend,
                rMotion.yawY * blend,
                rMotion.rollZ * blend
              );
              _rideTiltQuat.setFromEuler(_rideTiltEuler);
              item.entry.rig.root.quaternion.multiply(_rideTiltQuat);
              item.entry.rig.root.scale.setScalar(finalScale);

              const wPose = computeWildlifePoseAtTime(
                item.entry.characterId,
                item.actor.action,
                sampleTime,
                activeScene.durationSec,
                item.index * 0.65
              );
              // Keep animal anchored on seat/saddle/bench instead of wandering off the vehicle
              wPose.forwardOffset = 0;
              if (stepRes.walkingAmt > 0.05 && blend < 0.5) {
                applyWalkGaitToWildlifePose(item.entry.characterId, wPose, {
                  traveledAccum: wallTimeSec * 2.4,
                  facingSpeed: 1.0,
                  steerAngle: 0,
                  turning: false,
                  timeSec: wallTimeSec,
                  phaseOffset: item.index * 0.75,
                });
              }
              item.entry.rig.applyPose(wPose);

              if (item.actor.id === s.selectedActorId) {
                selectedWorldPos = { x: dollWorldX, z: dollWorldZ };
                selectedIsWildlife = true;
              }
              if (stepRes.finishedExit) {
                item.entry.rig.shadowMesh.visible = true;
                boardingRuntimes.delete(item.actor.id);
              }
              continue;
            }

            const outScale = 0.72 * item.actor.scale;
            const inScale =
              seatSpec.seatedScale *
              carData.worldScale *
              Math.min(1.08, Math.max(0.84, item.actor.scale));
            const finalScale = THREE.MathUtils.lerp(outScale, inScale, blend);

            item.entry.rig.root.visible = true;
            item.entry.rig.root.position.set(dollWorldX, dollWorldY, dollWorldZ);
            item.entry.rig.root.quaternion.slerpQuaternions(_outsideQuat, _seatWorldQuat, blend);
            item.entry.rig.root.scale.setScalar(finalScale);

            const computed = computeActorPoseAtTime(item.actor, sampleTime, activeScene.durationSec);
            const { pose } = computed;
            const gPose = computeSeatedDollGesturePose({
              seatRole: item.seatRole,
              ridingGesture: item.ridingGesture,
              vehicleAction: carData.action,
              vehicleSteerY: carData.steerY,
              vehicleBodyYOffset: carData.bodyYOffset,
              vehicleBodyRollZ: carData.bodyRollZ,
              isSpeaking: Boolean(item.actor.isSpeaking),
              timeSec: wallTimeSec,
              phaseOffset: item.index * 0.61,
              vehicleId: carData.vehicleId,
              wheelSpinX: carData.wheelSpinX,
              oarSway: carData.accessorySway,
            });

            const walkWave = Math.sin(wallTimeSec * 9.2 + item.index) * stepRes.walkingAmt * (1 - blend);
            item.entry.rig.bodyPivot.position.y =
              0.42 + THREE.MathUtils.lerp(Math.abs(walkWave) * 0.05, gPose.bodyOffsetY, blend);
            item.entry.rig.bodyPivot.rotation.set(
              gPose.bodyPitchX * blend,
              gPose.bodyYawY * blend,
              gPose.bodyRollZ * blend
            );
            item.entry.rig.bodyPivot.scale.set(1, 1, 1);

            item.entry.rig.headPivot.rotation.set(
              gPose.headPitchX * blend,
              gPose.headYawY * blend,
              gPose.headRollZ * blend
            );
            item.entry.rig.leftArmPivot.rotation.set(
              THREE.MathUtils.lerp(-walkWave * 0.65, gPose.leftArmX, blend),
              gPose.leftArmY * blend,
              gPose.leftArmZ * blend
            );
            item.entry.rig.rightArmPivot.rotation.set(
              THREE.MathUtils.lerp(walkWave * 0.65, gPose.rightArmX, blend),
              gPose.rightArmY * blend,
              gPose.rightArmZ * blend
            );
            item.entry.rig.hammerPivot.rotation.x = pose.hammerSwing * 0.35;
            item.entry.rig.leftLegPivot.rotation.set(
              THREE.MathUtils.lerp(walkWave * 0.6, gPose.leftLegX, blend),
              0,
              gPose.leftLegZ * blend
            );
            item.entry.rig.rightLegPivot.rotation.set(
              THREE.MathUtils.lerp(-walkWave * 0.6, gPose.rightLegX, blend),
              0,
              gPose.rightLegZ * blend
            );
            item.entry.rig.leftRibbonPivot.rotation.z = pose.leftRibbonZ;
            item.entry.rig.rightRibbonPivot.rotation.z = pose.rightRibbonZ;

            if (gPose.mouthOpenBoost > 0.05) {
              pose.mouthOpen = Math.max(pose.mouthOpen, gPose.mouthOpenBoost);
            }
            if (item.entry.rig.trunkPivot && pose.mouthOpen > 0.05) {
              item.entry.rig.trunkPivot.rotation.x = -pose.mouthOpen * 0.36;
            }
            const effectiveArc = resolveEffectiveActorEmotion(
              item.actor,
              sampleTime,
              activeScene.durationSec
            );
            item.entry.emotionRig.applyEmotionPose(
              pose,
              effectiveArc.emotion,
              wallTimeSec + item.index * 0.37
            );
            if (item.entry.rig.updateTurnaround) {
              item.entry.rig.updateTurnaround(
                carData.renderYaw + gPose.bodyYawY * blend,
                wallTimeSec + item.index * 0.37,
                pose,
                effectiveArc.emotion,
                camera.position
              );
            }
            item.entry.rig.crownGemMat.emissiveIntensity = 0.45 + pose.crownGlow * 1.15;
            item.entry.rig.wandGlowMat.emissiveIntensity = 0.4 + pose.wandGlow * 1.25;

            if (item.actor.id === s.selectedActorId) {
              selectedWorldPos = { x: dollWorldX, z: dollWorldZ };
              selectedIsWildlife = false;
            }
            if (stepRes.finishedExit) {
              boardingRuntimes.delete(item.actor.id);
            }
          }

          // Smoothly damp hinged car doors for every live vehicle
          const manualDoorsMap = s.manualDoorsByCar;
          liveCarsById.forEach((carData, carActorId) => {
            const req = carDoorRequests.get(carActorId);
            const manual = manualDoorsMap?.[carActorId];
            const targets = resolveCarBoardingDoorOpen({
              manualLeftOpen: Boolean(manual?.left),
              manualRightOpen: Boolean(manual?.right),
              occupantLeftDoorMode: req?.leftMode,
              occupantRightDoorMode: req?.rightMode,
              runtimeDoorLeft: req?.leftRuntime ?? 0,
              runtimeDoorRight: req?.rightRuntime ?? 0,
            });
            let cur = doorOpenByCar.get(carActorId);
            if (!cur) {
              cur = { left: targets.leftTarget, right: targets.rightTarget };
              doorOpenByCar.set(carActorId, cur);
            } else {
              cur.left = dampScalar(cur.left, targets.leftTarget, 9.5, dt);
              cur.right = dampScalar(cur.right, targets.rightTarget, 9.5, dt);
            }
            carData.rig.setDoorAngles(cur.left, cur.right);
          });

          container.dataset.avoidingActors = avoidingActorIds.join(",");
          container.dataset.avoidingLabels = avoidingObstacleLabels.join(",");
          container.dataset.selectedTerrain = selectedTerrainLabelKm;
          container.dataset.socialChats = String(activeSocialChats);
          container.dataset.seatedActors = seatedActorIds.join(",");

          // Update projected floating fluffy comic speech clouds (imperative DOM, zero React re-renders)
          const rectW = container.clientWidth || width;
          const rectH = container.clientHeight || height;
          const bubbleLayer = socialBubblesLayerRef.current;
          const visibleSocialIds = new Set<string>();
          if (bubbleLayer) {
            const maxBubbles = 4;
            while (bubbleLayer.children.length < maxBubbles) {
              bubbleLayer.appendChild(createSocialCloudElement());
            }
            for (let bi = 0; bi < maxBubbles; bi += 1) {
              const el = bubbleLayer.children[bi] as HTMLDivElement;
              const b = socialEnabled || s.showSubtitles ? activeBubbles[bi] : undefined;
              if (!b) {
                el.classList.add("hidden");
                el.classList.remove("is-popping", "is-floating");
                continue;
              }
              visibleSocialIds.add(b.actorId);
              bubbleProjectVec.set(b.x, b.y, b.z).project(camera);
              if (
                bubbleProjectVec.z >= -1 &&
                bubbleProjectVec.z <= 1 &&
                bubbleProjectVec.x >= -0.96 &&
                bubbleProjectVec.x <= 0.96 &&
                bubbleProjectVec.y >= -0.9 &&
                bubbleProjectVec.y <= 0.98
              ) {
                const sx = (bubbleProjectVec.x * 0.5 + 0.5) * rectW;
                const sy = (-bubbleProjectVec.y * 0.5 + 0.5) * rectH;
                const textEl = el.querySelector('[data-part="text"]') as HTMLSpanElement | null;
                const tailSvg = el.querySelector(".speech-cloud-tail") as SVGSVGElement | null;
                const picked = pickSingleSubtitleWord({
                  text: b.text,
                  timeSec: b.elapsedSec,
                  totalDurationSec: b.durationSec,
                  loop: false,
                });
                const displayWord = picked.word;
                if (!displayWord) {
                  el.classList.add("hidden");
                  el.classList.remove("is-popping", "is-floating");
                  continue;
                }
                if (textEl && textEl.textContent !== displayWord) {
                  textEl.textContent = displayWord;
                }
                el.dataset.word = displayWord;
                const wasHidden = el.classList.contains("hidden");
                el.classList.remove("hidden");
                const bw = el.offsetWidth || 84;
                const bh = el.offsetHeight || 34;
                const layout = computeCloudBubbleAnchorLayout({
                  screenX: sx,
                  screenY: sy,
                  bubbleWidth: bw,
                  bubbleHeight: bh,
                  stageWidth: rectW,
                  stageHeight: rectH,
                  marginX: 12,
                  marginTop: 48,
                  tailHeight: 17,
                  gapAboveHead: 6,
                });
                el.style.left = `${layout.left}px`;
                el.style.top = `${layout.top}px`;
                el.style.setProperty("--tail-x", `${layout.tailOffsetX}px`);
                if (tailSvg) {
                  tailSvg.style.display = layout.tailVisible ? "block" : "none";
                }
                const lineSig = b.text.trim();
                const isNewLine = wasHidden || lastSocialBubbleLineByActor.get(b.actorId) !== lineSig;
                const wordSig = `${lineSig}|${picked.index}|${displayWord}`;
                if (wasHidden || lastSocialBubbleTextByActor.get(b.actorId) !== wordSig) {
                  lastSocialBubbleTextByActor.set(b.actorId, wordSig);
                  triggerCloudPopAnimation(el);
                }
                if (isNewLine) {
                  lastSocialBubbleLineByActor.set(b.actorId, lineSig);
                  playBubblePopSound({
                    muted: s.isAudioMuted,
                    pitchVariant: 0.92 + (bi % 4) * 0.08,
                  });
                }
              } else {
                el.classList.add("hidden");
                el.classList.remove("is-popping", "is-floating");
              }
            }
          }
          lastSocialBubbleTextByActor.forEach((_v, actorId) => {
            if (!visibleSocialIds.has(actorId)) {
              lastSocialBubbleTextByActor.delete(actorId);
              lastSocialBubbleLineByActor.delete(actorId);
            }
          });

          // Generate fresh, unique AI Khmer dialogue in the background while the active speaker is talking
          // (runs even when audio is muted so floating speech clouds also stay varied and lively).
          if (socialEnabled && activeScene && !recordingSessionRef.current) {
            const sceneContextKm = STORY3D_BACKGROUND_CATALOG[activeScene.backgroundId]?.labelKm ?? "";
            const extractNearbyNames = (rtRef: SocialActorRuntime): string[] => {
              const snap = rtRef.nearbyObjects;
              if (!snap) return [];
              const seen = new Set<string>();
              const out: string[] = [];
              const add = (
                raw?: string | null,
                what?: string,
                how?: string,
                when?: string
              ) => {
                const clean = (raw ?? "").trim();
                if (!clean || seen.has(clean)) return;
                seen.add(clean);
                const details = [
                  what ? `ជា: ${what}` : "",
                  how ? `ប្រើ: ${how}` : "",
                  when ? `ពេល: ${when}` : "",
                ]
                  .filter(Boolean)
                  .join(" | ");
                out.push(details ? `${clean} (${details})` : clean);
              };
              if (snap.focused) {
                add(
                  snap.focused.spokenNameKm || snap.focused.nameKm,
                  snap.focused.whatIsKm,
                  snap.focused.howToUseKm,
                  snap.focused.whenToUseKm
                );
              }
              for (const item of snap.nearby) {
                add(
                  item.spokenNameKm || item.nameKm,
                  item.whatIsKm,
                  item.howToUseKm,
                  item.whenToUseKm
                );
                if (out.length >= 6) break;
              }
              return out;
            };
            const GENERIC_SOLO_ACTIVITIES = new Set<string>([
              "look_around",
              "stretch",
              "think",
              "cheer",
              "sit",
              "sleep",
              "sad_mope",
              "tired",
              "rest",
              "happy_celebrate",
            ]);
            socialRuntimes.forEach((rtItem, actorKey) => {
              // 1) Conversational reply prefetch: ask Gemini for a brand-new contextual Khmer reply
              //    for the listening partner while the current speaker is delivering their line.
              if (rtItem.isTurnSpeaker && rtItem.partnerId) {
                const spokenLine = (rtItem.lastSpokenLineKm || rtItem.bubbleTextKm || "").trim();
                const partnerRt = socialRuntimes.get(rtItem.partnerId);
                if (
                  spokenLine &&
                  partnerRt &&
                  !partnerRt.isTurnSpeaker &&
                  (partnerRt.phase === "chat_listen" ||
                    (partnerRt.phase === "greet" && !partnerRt.hasGreeted))
                ) {
                  const speakerActor = activeScene.actors.find((a) => a.id === actorKey);
                  const partnerActor = activeScene.actors.find((a) => a.id === rtItem.partnerId);
                  if (speakerActor && partnerActor) {
                    const speakerMeta = getStory3DCharacterMeta(speakerActor.characterId);
                    const partnerMeta = getStory3DCharacterMeta(partnerActor.characterId);
                    const targetPartnerId = rtItem.partnerId;
                    const pairHistory = getSocialPairConversationHistory(
                      socialRuntimes,
                      targetPartnerId,
                      actorKey,
                      10
                    ).map((h) => ({
                      role: (h.speakerId === targetPartnerId ? "me" : "partner") as
                        | "me"
                        | "partner",
                      textKm: h.textKm,
                      ...(h.role ? { turnRole: h.role } : {}),
                      ...(h.intent ? { intent: h.intent } : {}),
                    }));
                    const pairMemory = getSocialPairConversationMemory(
                      socialRuntimes,
                      targetPartnerId,
                      actorKey
                    );
                    const isPartnerAsking = isKhmerQuestionLine(spokenLine);
                    socialAiDialogue.requestReply({
                      turnKey: `${actorKey}|${targetPartnerId}|${rtItem.speechTurnId}|${spokenLine}`,
                      speakerActorId: targetPartnerId,
                      speakerCharacterId: partnerActor.characterId,
                      speakerLabelKm:
                        cleanSpokenCharacterNameKm(partnerRt.displayNameKm || partnerMeta.nameKm) ||
                        partnerMeta.nameKm,
                      speakerArchetypeKm: partnerRt.brainArchetypeKm,
                      partnerActorId: actorKey,
                      partnerCharacterId: speakerActor.characterId,
                      partnerLabelKm:
                        cleanSpokenCharacterNameKm(rtItem.displayNameKm || speakerMeta.nameKm) ||
                        speakerMeta.nameKm,
                      partnerArchetypeKm: rtItem.brainArchetypeKm,
                      partnerLineKm: spokenLine,
                      partnerEmotion: rtItem.currentEmotion,
                      conversationHistory: pairHistory,
                      isQuestion: isPartnerAsking,
                      ...(pairMemory?.memorySummaryKm
                        ? { storyMemoryKm: pairMemory.memorySummaryKm }
                        : {}),
                      ...(pairMemory?.activeTopic ? { activeTopic: pairMemory.activeTopic } : {}),
                      ...(pairMemory?.lastIntent ? { lastIntent: pairMemory.lastIntent } : {}),
                      speakerRole: isPartnerAsking ? "responder" : "speaker",
                      ...(pairMemory?.encounterCount
                        ? { encounterCount: pairMemory.encounterCount }
                        : {}),
                      sceneContextKm,
                      nearbyObjectsKm: extractNearbyNames(partnerRt),
                      addressByName: s.socialSpeakCharacterName !== false,
                      onReply: (aiTextKm, aiEmotion) => {
                        if (
                          partnerRt.partnerId !== actorKey ||
                          partnerRt.isTurnSpeaker ||
                          (partnerRt.phase !== "chat_listen" &&
                            !(partnerRt.phase === "greet" && !partnerRt.hasGreeted))
                        ) {
                          return;
                        }
                        partnerRt.pendingReplyLineKm = aiTextKm;
                        partnerRt.pendingReplyEmotion = aiEmotion;
                        if (partnerRt.phase === "greet" && !partnerRt.hasGreeted) {
                          partnerRt.chatLineKm = aiTextKm;
                        }
                      },
                    });
                  }
                }
              }

              // 2) Solo monologue/mood pack: pop buffered fresh AI lines on generic solo turns
              //    and lazily refill in the background so solo wandering never sounds repetitive.
              if (
                !rtItem.partnerId &&
                rtItem.phase === "solo_activity" &&
                GENERIC_SOLO_ACTIVITIES.has(rtItem.soloActivity) &&
                rtItem.bubbleVisible &&
                rtItem.bubbleTextKm
              ) {
                const prevTurn = lastSoloAiTurnByActor.get(actorKey);
                if (prevTurn !== rtItem.speechTurnId) {
                  lastSoloAiTurnByActor.set(actorKey, rtItem.speechTurnId);
                  const freshSolo = socialAiDialogue.popSoloLine(actorKey);
                  if (freshSolo) {
                    rtItem.chatLineKm = freshSolo;
                    rtItem.bubbleTextKm = freshSolo;
                    const matchBubble = activeBubbles.find((b) => b.actorId === actorKey);
                    if (matchBubble) {
                      matchBubble.text = freshSolo;
                    }
                  } else {
                    socialAiDialogue.recordLine(rtItem.bubbleTextKm);
                  }
                  if (socialAiDialogue.getSoloBufferSize(actorKey) <= 1) {
                    const soloActor = activeScene.actors.find((a) => a.id === actorKey);
                    if (soloActor) {
                      const soloMeta = getStory3DCharacterMeta(soloActor.characterId);
                      void socialAiDialogue.prefetchSoloLines({
                        characterKey: actorKey,
                        characterId: soloActor.characterId,
                        speakerLabelKm:
                          cleanSpokenCharacterNameKm(rtItem.displayNameKm || soloMeta.nameKm) ||
                          soloMeta.nameKm,
                        speakerArchetypeKm: rtItem.brainArchetypeKm,
                        sceneContextKm: `${sceneContextKm} (${rtItem.autoActivityLabelKm || rtItem.soloActivity})`,
                        nearbyObjectsKm: extractNearbyNames(rtItem),
                      });
                    }
                  }
                }
              }
            });
          }

          // Speak active Social Life line directly via selected live Khmer voice engine
          // (Neural ខ្មែរ Piseth/Sreymom or Gemini Live) and silently prefetch partner's reply
          const currentLiveVoiceEngine: SocialLiveVoiceEngine =
            s.socialLiveVoiceEngine ?? "edge";
          if (currentLiveVoiceEngine !== lastSocialLiveVoiceEngine) {
            lastSocialLiveVoiceEngine = currentLiveVoiceEngine;
            socialNeuralSpeech.stop();
          }
          const currentSpeakCharacterName = s.socialSpeakCharacterName !== false;
          if (currentSpeakCharacterName !== lastSocialSpeakCharacterName) {
            lastSocialSpeakCharacterName = currentSpeakCharacterName;
            socialRuntimes.forEach((rtItem) => {
              rtItem.pendingReplyLineKm = "";
              rtItem.pendingReplyEmotion = null;
            });
            socialNeuralSpeech.stop();
          }
          if (
            socialEnabled &&
            s.socialNeuralVoiceEnabled !== false &&
            !s.isAudioMuted &&
            !s.isVoicePreviewing &&
            !recordingSessionRef.current
          ) {
            const isFamilyDinnerScene =
              diningAudioInputs.some((d) => d.phase === "dining_eat" || d.phase === "dining_walk") ||
              (diningTargets.length > 0 && activeScene.actors.length >= 2);
            const hasPlayfulFamilyEmotion =
              activeScene.actors.length >= 2 &&
              activeBubbles.some(
                (b) =>
                  b.emotion === "playful_amused" ||
                  b.emotion === "playful_teasing" ||
                  b.emotion === "joy_happy" ||
                  b.emotion === "excited"
              );
            const isFamilyComedyScene =
              isFamilyDinnerScene ||
              hasPlayfulFamilyEmotion ||
              (activeScene.actors.length >= 2 &&
                /កំប្លែង|សើច|ញ៉ោះ|ហាហា|ហិហិ/.test(activeScene.subtitleText || ""));
            const voiceBubble =
              activeBubbles.find((b) => b.isSocialSpeak) ?? activeBubbles[0] ?? null;
            if (voiceBubble && voiceBubble.characterId && voiceBubble.text.trim()) {
              socialNeuralSpeech.speakLine({
                actorId: voiceBubble.actorId,
                characterId: voiceBubble.characterId,
                text: voiceBubble.text,
                emotion: voiceBubble.emotion,
                voiceEngine: currentLiveVoiceEngine,
                neuralGenderMode: s.neuralGenderMode,
                neuralSteadyStyle: s.neuralSteadyStyle,
                isFamilyDinner: isFamilyDinnerScene,
                isFamilyComedy: isFamilyComedyScene,
                dialogueVolume: activeScene.dialogueVolume,
                preserveCurrentSpeaker: true,
                turnKey: `${voiceBubble.speechTurnId}|${voiceBubble.text.trim()}`,
              });
            }
            // Prefetch any partner's prepared contextual Khmer reply once the active speaker is already playing
            if (socialNeuralSpeech.getPlaybackSnapshot().status !== "loading") {
              socialRuntimes.forEach((rtItem, actorKey) => {
                if (!rtItem.pendingReplyLineKm || rtItem.isTurnSpeaker) return;
                const partnerActor = activeScene.actors.find((a) => a.id === actorKey);
                if (!partnerActor) return;
                socialNeuralSpeech.prefetchLine({
                  actorId: actorKey,
                  characterId: partnerActor.characterId,
                  text: rtItem.pendingReplyLineKm,
                  emotion: rtItem.pendingReplyEmotion ?? rtItem.currentEmotion,
                  voiceEngine: currentLiveVoiceEngine,
                  neuralGenderMode: s.neuralGenderMode,
                  neuralSteadyStyle: s.neuralSteadyStyle,
                  isFamilyDinner: isFamilyDinnerScene,
                  isFamilyComedy: isFamilyComedyScene,
                  dialogueVolume: activeScene.dialogueVolume,
                });
              });
            }
          } else {
            socialNeuralSpeech.stop();
          }

          // Update main dialogue / subtitle overlay (dark bottom subtitle bar disabled):
          // Always show dialogue as floating fluffy comic speech cloud above the speaker.
          // When Social Life has active bubbles, those clouds handle live speech without duplicating.
          const speakerCloudEl = speakerCloudRef.current;
          const subText = activeScene?.subtitleText.trim() ?? "";
          const hasActiveSocialBubble = socialEnabled && activeBubbles.length > 0;
          container.dataset.subtitlePlacement = "cloud";
          container.dataset.bottomSubtitleText = "";

          container.dataset.subtitleDurationSec = subtitleTiming.effectiveDurationSec.toFixed(2);
          container.dataset.voiceLocked = subtitleTiming.isVoiceLocked ? "1" : "0";

          if (hasActiveSocialBubble) {
            if (speakerCloudEl) {
              speakerCloudEl.classList.add("hidden");
              speakerCloudEl.classList.remove("is-popping", "is-floating");
              lastSpeakerCloudKey = "";
              lastSpeakerCloudLineKey = "";
              container.dataset.speakerCloudWord = "";
            }
          } else {
            if (speakerCloudEl && s.showSubtitles && subText && subtitleTiming.shouldShow) {
              const tailEl = speakerCloudTailRef.current;
              const cloudTextEl = speakerCloudTextRef.current;
              const picked = pickSingleSubtitleWord({
                text: subText,
                timeSec: subtitleTiming.timeSec,
                totalDurationSec: subtitleTiming.totalDurationSec,
                wordDurationSec: subtitleTiming.wordDurationSec,
                loop: subtitleTiming.loop,
              });
              const displayWord = picked.word;
              if (displayWord) {
                if (cloudTextEl && cloudTextEl.textContent !== displayWord) {
                  cloudTextEl.textContent = displayWord;
                }
                container.dataset.speakerCloudWord = displayWord;
                const lineKey = `${activeScene.id}|${speakerWorldPos?.actorId ?? "none"}|${subText}`;
                const cloudKey = `${lineKey}|${picked.index}|${displayWord}`;
                let placedAboveHead = false;
                if (speakerWorldPos) {
                  bubbleProjectVec
                    .set(speakerWorldPos.x, speakerWorldPos.y, speakerWorldPos.z)
                    .project(camera);
                  if (
                    bubbleProjectVec.z >= -1 &&
                    bubbleProjectVec.z <= 1 &&
                    bubbleProjectVec.x >= -1.08 &&
                    bubbleProjectVec.x <= 1.08 &&
                    bubbleProjectVec.y >= -0.95 &&
                    bubbleProjectVec.y <= 1.08
                  ) {
                    const sx = (bubbleProjectVec.x * 0.5 + 0.5) * rectW;
                    const sy = (-bubbleProjectVec.y * 0.5 + 0.5) * rectH;
                    speakerCloudEl.classList.remove("hidden");
                    const bw = speakerCloudEl.offsetWidth || 120;
                    const bh = speakerCloudEl.offsetHeight || 44;
                    const layout = computeCloudBubbleAnchorLayout({
                      screenX: sx,
                      screenY: sy,
                      bubbleWidth: bw,
                      bubbleHeight: bh,
                      stageWidth: rectW,
                      stageHeight: rectH,
                      marginX: 14,
                      marginTop: 48,
                      tailHeight: 18,
                      gapAboveHead: 8,
                    });
                    speakerCloudEl.style.left = `${layout.left}px`;
                    speakerCloudEl.style.top = `${layout.top}px`;
                    speakerCloudEl.style.setProperty("--tail-x", `${layout.tailOffsetX}px`);
                    if (tailEl) {
                      tailEl.style.display = layout.tailVisible ? "block" : "none";
                    }
                    placedAboveHead = true;
                  }
                }
                if (!placedAboveHead) {
                  speakerCloudEl.classList.remove("hidden");
                  speakerCloudEl.style.left = `${(rectW * 0.5).toFixed(1)}px`;
                  speakerCloudEl.style.top = `${Math.max(96, rectH - 16).toFixed(1)}px`;
                  speakerCloudEl.style.setProperty("--tail-x", "0px");
                  if (tailEl) {
                    tailEl.style.display = "none";
                  }
                }
                if (cloudKey !== lastSpeakerCloudKey) {
                  const isInitialMount = lastSpeakerCloudKey === "";
                  const isNewLine = lineKey !== lastSpeakerCloudLineKey;
                  lastSpeakerCloudKey = cloudKey;
                  lastSpeakerCloudLineKey = lineKey;
                  triggerCloudPopAnimation(speakerCloudEl);
                  if (isNewLine && (!isInitialMount || s.isPlaying)) {
                    playBubblePopSound({
                      muted: s.isAudioMuted,
                      pitchVariant: 1.0,
                    });
                  }
                }
              } else {
                speakerCloudEl.classList.add("hidden");
                speakerCloudEl.classList.remove("is-popping", "is-floating");
                lastSpeakerCloudKey = "";
                lastSpeakerCloudLineKey = "";
                container.dataset.speakerCloudWord = "";
              }
            } else if (speakerCloudEl) {
              speakerCloudEl.classList.add("hidden");
              speakerCloudEl.classList.remove("is-popping", "is-floating");
              lastSpeakerCloudKey = "";
              lastSpeakerCloudLineKey = "";
              container.dataset.speakerCloudWord = "";
            }
          }

          // Clean up stale nav, social, boarding & door runtimes for removed actors
          const liveActorIdSet = new Set(activeActorsAdjusted.map((a) => a.id));
          navRuntimes.forEach((_val, id) => {
            if (!liveActorIdSet.has(id)) navRuntimes.delete(id);
          });
          // Record active standing/walked positions and preserve departing characters across scene transitions
          socialRuntimes.forEach((rt, id) => {
            const charId = actorCharIdByActorId.get(id);
            if (charId) {
              persistentPosByCharId.set(charId, {
                x: rt.x,
                z: rt.z,
                yaw: rt.yaw,
                backgroundId: activeScene.backgroundId,
              });
            }
            if (!liveActorIdSet.has(id)) {
              socialRuntimes.delete(id);
              actorCharIdByActorId.delete(id);
            }
          });
          boardingRuntimes.forEach((_val, id) => {
            if (!liveActorIdSet.has(id)) boardingRuntimes.delete(id);
          });
          doorOpenByCar.forEach((_val, id) => {
            if (!liveActorIdSet.has(id)) doorOpenByCar.delete(id);
          });
          actorGroundYById.forEach((_val, id) => {
            if (!liveActorIdSet.has(id)) actorGroundYById.delete(id);
          });
          wildlifeFreeRoamRuntimes.forEach((_val, id) => {
            if (!liveActorIdSet.has(id)) wildlifeFreeRoamRuntimes.delete(id);
          });

          stageSet.setDrinkRipples?.(drinkContacts);

          // Update reusable wading water ripple ring pool around submerged characters
          for (let w = 0; w < wadeRipplePool.length; w += 1) {
            const slot = wadeRipplePool[w];
            if (w < wadeContacts.length) {
              const c = wadeContacts[w];
              const pA = (wallTimeSec * 0.85 + w * 0.31) % 1;
              const pB = (wallTimeSec * 0.85 + w * 0.31 + 0.5) % 1;
              slot.ringA.visible = true;
              slot.ringA.position.set(c.x, c.surfaceY + 0.015, c.z);
              slot.ringA.scale.setScalar((0.55 + pA * 1.35) * c.scale);
              slot.matA.opacity = (1 - pA) * 0.72 * c.strength;

              slot.ringB.visible = true;
              slot.ringB.position.set(c.x, c.surfaceY + 0.016, c.z);
              slot.ringB.scale.setScalar((0.55 + pB * 1.35) * c.scale);
              slot.matB.opacity = (1 - pB) * 0.58 * c.strength;
            } else {
              slot.ringA.visible = false;
              slot.ringB.visible = false;
            }
          }

          // Hide inactive pooled actors without costly re-allocation
          rigCache.forEach((entry, key) => {
            if (!liveActorKeys.has(key)) {
              entry.rig.root.visible = false;
            }
          });

          // Sync unlimited custom 3D scene props (roads, bridges, houses, shops, trees, plants)
          const propHoldExpired = !lastCommittedPropHold || nowMs >= lastCommittedPropHold.expiresAt;
          if (propHoldExpired) lastCommittedPropHold = null;
          const sceneProps = activeScene.props ?? [];
          const livePropIds = new Set<string>();
          let selectedPropNode: { x: number; y: number; z: number; radius: number; locked: boolean } | null = null;
          // Zero-GC snapshots for yard-roaming pets recognizing humans/owners & avoiding solid houses/walls
          _petHumans.length = 0;
          for (let ai = 0; ai < liveActorPositions.length; ai += 1) {
            if (actorKinds[ai] === "doll") {
              const ap = liveActorPositions[ai];
              _petHumans.push({ id: ap.id, x: ap.x, z: ap.z, radius: ap.radius });
            }
          }
          stageSet.updateProximity?.(_petHumans, wallTimeSec);
          _petObstacles.length = 0;
          for (let oi = 0; oi < combinedObstacles.length; oi += 1) {
            const obs = combinedObstacles[oi];
            _petObstacles.push({ x: obs.x, z: obs.z, radius: obs.radius });
          }
          _activePetBadges.length = 0;
          for (let pi = 0; pi < sceneProps.length; pi += 1) {
            const prop = sceneProps[pi];
            livePropIds.add(prop.id);
            let node = propNodes.get(prop.id);
            if (!node || node.propType !== prop.propType) {
              if (node) customPropsGroup.remove(node.group);
              const group = propPool.create(prop.propType);
              group.userData.propId = prop.id;
              customPropsGroup.add(group);
              node = { propType: prop.propType, group, phase: pi * 1.13 };
              propNodes.set(prop.id, node);
            }
            const px =
              activePropDrag && activePropDrag.propId === prop.id
                ? activePropDrag.currentX
                : lastCommittedPropHold && lastCommittedPropHold.propId === prop.id
                  ? lastCommittedPropHold.x
                  : prop.x;
            const pz =
              activePropDrag && activePropDrag.propId === prop.id
                ? activePropDrag.currentZ
                : lastCommittedPropHold && lastCommittedPropHold.propId === prop.id
                  ? lastCommittedPropHold.z
                  : prop.z;
            const py = prop.y ?? 0;
            node.group.position.set(px, py, pz);
            node.group.rotation.y = (prop.rotationDeg * Math.PI) / 180;
            node.group.scale.set(prop.scale * (prop.scaleX ?? 1), prop.scale, prop.scale);
            node.group.visible = true;
            if (hasDoorPropType(prop.propType)) {
              const effectiveDoorOpen =
                prop.doorOpen === true ||
                (isAutoDoorPropType(prop.propType) && runtimeShopDoorOverrides.has(prop.id)
                  ? Boolean(runtimeShopDoorOverrides.get(prop.id))
                  : runtimeHouseDoorOverrides.has(prop.id)
                    ? Boolean(runtimeHouseDoorOverrides.get(prop.id))
                    : false);
              propPool.updateShop(
                node.group,
                wallTimeSec,
                node.phase,
                effectiveDoorOpen,
                dt
              );
            } else if (isFruitTreePropType(prop.propType)) {
              const hState = fruitHarvestState.get(prop.id);
              const pickedIndices = new Set<number>();
              const regrowProgressByIndex = new Map<number, number>();
              let shakeIntensity = 0;
              if (hState) {
                hState.pickedAtByIndex.forEach((pickedAt, fruitIdx) => {
                  const elapsed = wallTimeSec - pickedAt;
                  if (elapsed < FRUIT_REGROW_DELAY_SEC) {
                    pickedIndices.add(fruitIdx);
                  } else if (elapsed < FRUIT_REGROW_DELAY_SEC + FRUIT_REGROW_DUR_SEC) {
                    const p = (elapsed - FRUIT_REGROW_DELAY_SEC) / FRUIT_REGROW_DUR_SEC;
                    regrowProgressByIndex.set(fruitIdx, Math.max(0.05, Math.min(1, p)));
                  }
                });
                if (hState.shakeUntilSec > wallTimeSec) {
                  shakeIntensity = Math.min(1, (hState.shakeUntilSec - wallTimeSec) / FRUIT_SHAKE_DUR_SEC);
                }
              }
              propPool.updateFruitTree(
                node.group,
                wallTimeSec,
                node.phase,
                pickedIndices,
                regrowProgressByIndex,
                shakeIntensity
              );
            } else if (isMeatPropType(prop.propType)) {
              const mState = meatStockState.get(prop.id);
              const takenCount = mState ? mState.takenCount : 0;
              const bounceIntensity =
                mState && mState.bounceUntilSec > wallTimeSec
                  ? Math.min(1, (mState.bounceUntilSec - wallTimeSec) / 0.35)
                  : 0;
              node.group.userData.baseGroundY = py;
              propPool.updateMeatPlatter(
                node.group,
                wallTimeSec,
                node.phase,
                takenCount,
                bounceIntensity
              );
            } else if (isDiningPropType(prop.propType)) {
              const dState = diningStockState.get(prop.id);
              const takenCount = dState ? dState.takenCount : 0;
              const bounceIntensity =
                dState && dState.bounceUntilSec > wallTimeSec
                  ? Math.min(1, (dState.bounceUntilSec - wallTimeSec) / 0.35)
                  : 0;
              node.group.userData.baseGroundY = py;
              propPool.updateDiningProp(
                node.group,
                wallTimeSec,
                node.phase,
                takenCount,
                bounceIntensity
              );
            } else if (STORY3D_SCENE_PROP_CATALOG[prop.propType]?.hasWindSway) {
              if (isWeaponPropType(prop.propType)) {
                node.group.userData.weaponAutoActive = prop.autoActive !== false;
                const burst = weaponTouchBurstUntil.get(prop.id);
                if (burst !== undefined) {
                  if (burst > wallTimeSec) {
                    node.group.userData.weaponFireBurstUntil = burst;
                  } else {
                    node.group.userData.weaponFireBurstUntil = 0;
                    weaponTouchBurstUntil.delete(prop.id);
                  }
                }
              }
              if (isFirePropType(prop.propType)) {
                node.group.userData.fireAutoActive = prop.autoActive !== false;
                const flare = fireFlareBurstUntil.get(prop.id);
                if (flare !== undefined) {
                  if (flare > wallTimeSec) {
                    node.group.userData.fireFlareBurstUntil = flare;
                  } else {
                    node.group.userData.fireFlareBurstUntil = 0;
                    fireFlareBurstUntil.delete(prop.id);
                  }
                }
              }
              if (isWaterPropType(prop.propType)) {
                node.group.userData.waterAutoActive = prop.autoActive !== false;
                const splash = waterSplashBurstUntil.get(prop.id);
                if (splash !== undefined) {
                  if (splash > wallTimeSec) {
                    node.group.userData.waterSplashBurstUntil = splash;
                  } else {
                    node.group.userData.waterSplashBurstUntil = 0;
                    waterSplashBurstUntil.delete(prop.id);
                  }
                }
              }
              if (isFarmPropType(prop.propType)) {
                node.group.userData.farmAutoActive = prop.autoActive !== false;
                const farmBurst = farmWorkBurstUntil.get(prop.id);
                if (farmBurst !== undefined) {
                  if (farmBurst > wallTimeSec) {
                    node.group.userData.farmWorkBurstUntil = farmBurst;
                  } else {
                    node.group.userData.farmWorkBurstUntil = 0;
                    farmWorkBurstUntil.delete(prop.id);
                  }
                }
              }
              if (isConstructionPropType(prop.propType)) {
                const autoOn = prop.autoActive !== false;
                node.group.userData.constructionAutoActive = autoOn;
                // Characters automatically recognize & trigger construction tools when walking right next to them!
                if (autoOn && liveActorKeys.size > 0) {
                  const triggerDist =
                    ((STORY3D_SCENE_PROP_CATALOG[prop.propType]?.ringRadius ?? 1.0) * prop.scale) + 1.25;
                  let nearby = false;
                  rigCache.forEach((entry, key) => {
                    if (nearby || !liveActorKeys.has(key) || !entry.rig.root.visible) return;
                    const dist = Math.hypot(entry.rig.root.position.x - px, entry.rig.root.position.z - pz);
                    if (dist <= triggerDist) {
                      nearby = true;
                    }
                  });
                  if (nearby) {
                    const prevBurst = constructionWorkBurstUntil.get(prop.id) ?? 0;
                    if (wallTimeSec + 1.2 > prevBurst) {
                      constructionWorkBurstUntil.set(prop.id, wallTimeSec + 1.2);
                    }
                  }
                }
                const cBurst = constructionWorkBurstUntil.get(prop.id);
                if (cBurst !== undefined) {
                  if (cBurst > wallTimeSec) {
                    node.group.userData.constructionWorkBurstUntil = cBurst;
                  } else {
                    node.group.userData.constructionWorkBurstUntil = 0;
                    constructionWorkBurstUntil.delete(prop.id);
                  }
                }
              }
              if (isPetPropType(prop.propType)) {
                const autoOn = prop.autoActive !== false;
                const propRotRad = (prop.rotationDeg * Math.PI) / 180;
                const isPropDragging = Boolean(activePropDrag && activePropDrag.propId === prop.id);
                node.group.userData.petAutoActive = autoOn;

                let pRt = petRoamRuntimes.get(prop.id);
                if (!pRt || pRt.propType !== prop.propType) {
                  pRt = createPetRoamRuntime(prop.id, prop.propType, px, pz, propRotRad);
                  petRoamRuntimes.set(prop.id, pRt);
                }

                const yardSpanX = Math.max(12.5, (s.gridSettings?.halfWidthX ?? 11) + 2.0);
                const yardSpanZ = Math.max(12.5, (s.gridSettings?.halfDepthZ ?? 11) + 2.0);
                const roamRes = stepPetRoamRuntime(pRt, {
                  dt,
                  wallTimeSec,
                  homeX: px,
                  homeZ: pz,
                  autoActive: autoOn,
                  isDragging: isPropDragging,
                  humans: _petHumans,
                  obstacles: _petObstacles,
                  yardBounds: {
                    minX: -yardSpanX,
                    maxX: yardSpanX,
                    minZ: -yardSpanZ,
                    maxZ: yardSpanZ,
                  },
                });

                const localOff = worldToPropLocalOffset(
                  pRt.x,
                  pRt.z,
                  pRt.yaw,
                  px,
                  pz,
                  propRotRad,
                  prop.scale,
                  prop.scaleX ?? 1
                );
                const isStationary = isStationaryPetPropType(prop.propType);
                node.group.userData.petLocalX = isStationary ? 0 : localOff.localX;
                node.group.userData.petLocalZ = isStationary ? 0 : localOff.localZ;
                node.group.userData.petLocalYaw = isStationary ? 0 : localOff.localYaw;
                node.group.userData.petLocalFlyY = isStationary ? 0 : pRt.flyY / Math.max(0.05, prop.scale);
                node.group.userData.petMoveSpeed = pRt.speedRatio;
                node.group.userData.petGreeting = pRt.isGreeting;
                node.group.userData.petLookAtLocalYaw =
                  pRt.lookAtWorldYaw !== null ? pRt.lookAtWorldYaw - propRotRad : null;

                if (roamRes.justGreetedOwner) {
                  const prevBurst = petPlayBurstUntil.get(prop.id) ?? 0;
                  if (wallTimeSec + 2.6 > prevBurst) {
                    petPlayBurstUntil.set(prop.id, wallTimeSec + 2.6);
                  }
                } else if (autoOn && liveActorKeys.size > 0) {
                  const triggerDist =
                    ((STORY3D_SCENE_PROP_CATALOG[prop.propType]?.ringRadius ?? 0.72) * prop.scale) + 1.15;
                  let nearby = false;
                  rigCache.forEach((entry, key) => {
                    if (nearby || !liveActorKeys.has(key) || !entry.rig.root.visible) return;
                    const dist = Math.hypot(entry.rig.root.position.x - pRt.x, entry.rig.root.position.z - pRt.z);
                    if (dist <= triggerDist) {
                      nearby = true;
                    }
                  });
                  if (nearby) {
                    const prevBurst = petPlayBurstUntil.get(prop.id) ?? 0;
                    if (wallTimeSec + 1.4 > prevBurst) {
                      petPlayBurstUntil.set(prop.id, wallTimeSec + 1.4);
                    }
                  }
                }

                if (pRt.greetLineKm && _activePetBadges.length < 3) {
                  const headH =
                    prop.propType === "pet_cow_khmer" ||
                    prop.propType === "pet_buffalo_water" ||
                    prop.propType === "pet_horse_pony" ||
                    prop.propType === "pet_parrot_macaw"
                      ? 1.75
                      : prop.propType === "pet_dog_golden" ||
                          prop.propType === "pet_pig_pink" ||
                          prop.propType === "pet_goat_white" ||
                          prop.propType === "pet_sheep_fluffy"
                        ? 1.18
                        : 0.96;
                  _activePetBadges.push({
                    id: prop.id,
                    x: pRt.x,
                    y: py + headH * prop.scale,
                    z: pRt.z,
                    text: pRt.greetLineKm,
                  });
                }

                const pBurst = petPlayBurstUntil.get(prop.id);
                if (pBurst !== undefined) {
                  if (pBurst > wallTimeSec) {
                    node.group.userData.petPlayBurstUntil = pBurst;
                  } else {
                    node.group.userData.petPlayBurstUntil = 0;
                    petPlayBurstUntil.delete(prop.id);
                  }
                }
              }
              if (isKhmerMusicPropType(prop.propType)) {
                const autoOn = prop.autoActive !== false;
                node.group.userData.khmerMusicAutoActive = autoOn;
                const activeBgm =
                  activeScene.bgm && !activeScene.bgm.muted && !s.isAudioMuted
                    ? activeScene.bgm.trackId
                    : "none";
                const trackBpm =
                  activeBgm !== "none" ? STORY3D_BGM_LIBRARY[activeBgm]?.bpm ?? 0 : 0;
                const stageFallbackBpm =
                  activeScene.backgroundId === "music_nature_festival" ||
                  activeScene.backgroundId === "khmer_new_year_sangkran"
                    ? 104
                    : 0;
                node.group.userData.khmerMusicBpm = autoOn ? (trackBpm > 0 ? trackBpm : stageFallbackBpm) : 0;
                if (autoOn && _petHumans.length > 0) {
                  for (let h = 0; h < _petHumans.length; h += 1) {
                    const hm = _petHumans[h];
                    if (Math.hypot(hm.x - px, hm.z - pz) <= 2.4) {
                      const prevBurst = khmerMusicBurstUntil.get(prop.id) ?? 0;
                      if (prevBurst < wallTimeSec + 0.6) {
                        khmerMusicBurstUntil.set(prop.id, wallTimeSec + 1.8);
                      }
                      break;
                    }
                  }
                }
                const mBurst = khmerMusicBurstUntil.get(prop.id);
                if (mBurst !== undefined) {
                  if (mBurst > wallTimeSec) {
                    node.group.userData.khmerMusicBurstUntil = mBurst;
                  } else {
                    node.group.userData.khmerMusicBurstUntil = 0;
                    khmerMusicBurstUntil.delete(prop.id);
                  }
                }
              }
              propPool.updateSway(node.group, wallTimeSec, node.phase);
            }
            if (prop.id === s.selectedPropId) {
              selectedPropNode = {
                x: px,
                y: py,
                z: pz,
                radius: (STORY3D_SCENE_PROP_CATALOG[prop.propType]?.ringRadius ?? 1) * prop.scale,
                locked: Boolean(prop.locked),
              };
            }
          }
          propNodes.forEach((node, id) => {
            if (!livePropIds.has(id)) {
              customPropsGroup.remove(node.group);
              propNodes.delete(id);
              petRoamRuntimes.delete(id);
              petPlayBurstUntil.delete(id);
              khmerMusicBurstUntil.delete(id);
            }
          });
          // Project subtle floating Khmer greeting tags right above pets that just recognized their owner
          const petBadgeLayer = petBadgesLayerRef.current;
          if (petBadgeLayer) {
            const maxPetBadges = 3;
            while (petBadgeLayer.children.length < maxPetBadges) {
              const badge = document.createElement("div");
              badge.className =
                "hidden absolute -translate-x-1/2 -translate-y-full px-2.5 py-0.5 rounded-full speech-cloud-pet-badge text-[11px] font-semibold backdrop-blur-md whitespace-nowrap tracking-[0.01em]";
              petBadgeLayer.appendChild(badge);
            }
            for (let bi = 0; bi < maxPetBadges; bi += 1) {
              const el = petBadgeLayer.children[bi] as HTMLDivElement;
              const info = _activePetBadges[bi];
              if (!info || Boolean(recordingSessionRef.current)) {
                el.classList.add("hidden");
                continue;
              }
              bubbleProjectVec.set(info.x, info.y, info.z).project(camera);
              if (
                bubbleProjectVec.z >= -1 &&
                bubbleProjectVec.z <= 1 &&
                bubbleProjectVec.x >= -0.94 &&
                bubbleProjectVec.x <= 0.94 &&
                bubbleProjectVec.y >= -0.9 &&
                bubbleProjectVec.y <= 0.96
              ) {
                const sx = (bubbleProjectVec.x * 0.5 + 0.5) * rectW;
                const sy = (-bubbleProjectVec.y * 0.5 + 0.5) * rectH;
                if (el.textContent !== info.text) el.textContent = info.text;
                el.style.left = `${Math.max(48, Math.min(rectW - 48, sx))}px`;
                el.style.top = `${Math.max(36, Math.min(rectH - 16, sy))}px`;
                el.classList.remove("hidden");
              } else {
                el.classList.add("hidden");
              }
            }
          }
          if (selectedPropNode && !s.isPlaying) {
            propSelRing.visible = true;
            propSelRing.position.set(selectedPropNode.x, selectedPropNode.y + 0.045, selectedPropNode.z);
            if (selectedPropNode.locked) {
              propSelRingMat.color.setHex(0xf59e0b);
              propSelRingMat.opacity = 0.88;
              propSelRing.scale.setScalar(selectedPropNode.radius);
            } else {
              propSelRingMat.color.setHex(0x38bdf8);
              propSelRingMat.opacity = 0.78;
              propSelRing.scale.setScalar(selectedPropNode.radius + Math.sin(wallTimeSec * 4.0) * 0.04);
            }
          } else {
            propSelRing.visible = false;
          }

          if (selectedWorldPos && !s.isPlaying) {
            const selectedActorLocked = Boolean(
              activeScene.actors.find((a) => a.id === s.selectedActorId)?.locked
            );
            selRing.visible = true;
            selRing.position.set(selectedWorldPos.x, selectedTerrainY + 0.025, selectedWorldPos.z);
            const ringBase = selectedIsWildlife ? 1.48 : 0.95;
            if (selectedActorLocked) {
              selRingMat.color.setHex(0xf59e0b);
              selRingMat.opacity = 0.82;
              selRing.scale.setScalar(ringBase);
            } else {
              selRingMat.color.setHex(0xfacc15);
              selRingMat.opacity = 0.48;
              selRing.scale.setScalar(ringBase + Math.sin(wallTimeSec * 4.5) * 0.07);
            }
          } else {
            selRing.visible = false;
          }

          // Toggle expandable/rotatable ground grid & interactive gizmos (hidden during WebM export)
          const isExportingWebm = Boolean(recordingSessionRef.current);
          const effectiveGrid = activeGridDrag ? activeGridDrag.liveSettings : s.gridSettings;
          if (s.gridSpinCmd && s.gridSpinCmd.id !== lastSpinCmdId) {
            lastSpinCmdId = s.gridSpinCmd.id;
            const deltaRad = (s.gridSpinCmd.deltaDeg * Math.PI) / 180;
            spinAnimState = {
              id: s.gridSpinCmd.id,
              startRad: visualGridRotRad,
              targetRad: visualGridRotRad + deltaRad,
              elapsedSec: 0,
              durationSec: s.gridSpinCmd.deltaDeg >= 360 ? 0.78 : 0.48,
            };
          }
          if (activeGridDrag) {
            spinAnimState = null;
            visualGridRotRad = (activeGridDrag.liveSettings.rotationDeg * Math.PI) / 180;
          } else if (spinAnimState) {
            spinAnimState.elapsedSec += dt;
            const t = Math.min(1, spinAnimState.elapsedSec / spinAnimState.durationSec);
            const easeOut = 1 - Math.pow(1 - t, 3);
            visualGridRotRad =
              spinAnimState.startRad + (spinAnimState.targetRad - spinAnimState.startRad) * easeOut;
            if (t >= 1) {
              visualGridRotRad = (s.gridSettings.rotationDeg * Math.PI) / 180;
              spinAnimState = null;
            }
          } else {
            const targetRad = (s.gridSettings.rotationDeg * Math.PI) / 180;
            visualGridRotRad = dampAngle(visualGridRotRad, targetRad, 14, dt);
          }

          snapGridGroup.visible =
            !isExportingWebm && (Boolean(effectiveGrid.enabled) || (!s.isPlaying && Boolean(activeDrag)));
          gridGizmosGroup.visible =
            !isExportingWebm &&
            !s.isPlaying &&
            Boolean(effectiveGrid.enabled) &&
            Boolean(effectiveGrid.editHandlesEnabled);
          const maxGridSpan = Math.max(effectiveGrid.halfWidthX, effectiveGrid.halfDepthZ);
          controls.maxDistance = Math.max(18.0, Math.min(54.0, maxGridSpan * 2.45 + 6.0));
          if (snapGridGroup.visible) {
            syncGridVisuals(
              effectiveGrid,
              visualGridRotRad,
              activeGridDrag?.kind ?? null,
              hoveredGridHandle
            );
          }

          // Update live 3D fence-line drawing preview & translucent ghost fence/gate plan
          const showFenceDraw = !isExportingWebm && !s.isPlaying && Boolean(s.fenceDrawMode);
          fenceDrawGroup.visible = showFenceDraw;
          if (showFenceDraw) {
            const pts = s.fenceDrawPoints ?? [];
            const closedLoop = Boolean(s.fenceDrawClosed && pts.length >= 3);
            const fType = s.fenceDrawFenceType ?? "fence_khmer_wood";
            const gType = s.fenceDrawGateType ?? "none";
            const fScale = s.fenceDrawScale ?? 1;
            const planSig = `${closedLoop ? 1 : 0}|${fType}|${gType}|${fScale}|${pts.map((p) => `${p.x.toFixed(2)},${p.z.toFixed(2)}`).join(";")}`;
            if (planSig !== lastFencePlanSig) {
              lastFencePlanSig = planSig;
              fenceStakesGroup.clear();
              fenceGhostGroup.clear();

              const lineVerts: number[] = [];
              for (let i = 0; i < pts.length; i += 1) {
                const pt = pts[i];
                lineVerts.push(pt.x, 0.09, pt.z);
                const mat = i === 0 ? fenceStakeStartMat : fenceStakeMat;
                const post = new THREE.Mesh(fenceStakeGeo, mat);
                post.position.set(pt.x, 0.22, pt.z);
                post.renderOrder = 9;
                fenceStakesGroup.add(post);
                const cap = new THREE.Mesh(fenceStakeCapGeo, mat);
                cap.position.set(pt.x, 0.46, pt.z);
                cap.renderOrder = 9;
                fenceStakesGroup.add(cap);
              }
              if (closedLoop && pts.length >= 3) {
                lineVerts.push(pts[0].x, 0.09, pts[0].z);
              }
              fenceLineGeo.setAttribute(
                "position",
                new THREE.Float32BufferAttribute(lineVerts, 3)
              );
              fenceLineGeo.computeBoundingSphere();

              if (pts.length >= 2) {
                const previewPlan = buildFencePropsFromLine(pts, {
                  fenceType: fType,
                  gateType: gType,
                  closed: closedLoop,
                  scale: fScale,
                });
                const defaultFenceSpan = FENCE_LINE_BASE_SPANS[fType] ?? 2.12;
                const ghostH = (fType === "fence_brick_wall" ? 1.42 : fType === "fence_modern_iron" ? 1.38 : 1.15) * fScale;
                const gateH = 2.05 * fScale;
                for (let i = 0; i < previewPlan.props.length; i += 1) {
                  const p = previewPlan.props[i];
                  const isGate = p.propType === gType;
                  const baseW = isGate
                    ? (GATE_LINE_BASE_SPANS[gType as Story3DGateLineType] ?? 2.08)
                    : defaultFenceSpan;
                  const segW = baseW * p.scale * (p.scaleX ?? 1);
                  const segH = isGate ? gateH : ghostH;
                  const segD = (isGate ? 0.28 : 0.22) * fScale;
                  const bar = new THREE.Mesh(
                    fenceGhostBoxGeo,
                    isGate ? fenceGhostGateMat : fenceGhostMat
                  );
                  bar.position.set(p.x, segH * 0.5, p.z);
                  bar.rotation.y = (p.rotationDeg * Math.PI) / 180;
                  bar.scale.set(Math.max(0.2, segW - 0.03), segH, segD);
                  bar.renderOrder = 8;
                  fenceGhostGroup.add(bar);

                  const outline = new THREE.Mesh(fenceGhostBoxGeo, fenceGhostOutlineMat);
                  outline.position.copy(bar.position);
                  outline.rotation.copy(bar.rotation);
                  outline.scale.copy(bar.scale);
                  outline.renderOrder = 9;
                  fenceGhostGroup.add(outline);
                }
              }
            }

            if (fenceHoverPoint) {
              const closing = !closedLoop && isPointClosingLoop(pts, fenceHoverPoint);
              fenceReticle.visible = true;
              fenceReticle.position.set(fenceHoverPoint.x, 0.08, fenceHoverPoint.z);
              fenceReticleMat.color.setHex(closing ? 0xfbbf24 : 0x34d399);
              if (pts.length >= 3 && !closedLoop) {
                fenceCloseRing.visible = true;
                fenceCloseRing.position.set(pts[0].x, 0.095, pts[0].z);
                const pulse = 1 + Math.sin(wallTimeSec * 5.0) * (closing ? 0.16 : 0.06);
                fenceCloseRing.scale.setScalar(pulse);
              } else {
                fenceCloseRing.visible = false;
              }
              const cursorSig = `${closing ? 1 : 0}|${closedLoop ? 1 : 0}|${pts.length}|${fenceHoverPoint.x.toFixed(2)},${fenceHoverPoint.z.toFixed(2)}`;
              if (cursorSig !== lastFenceCursorSig) {
                lastFenceCursorSig = cursorSig;
                if (pts.length > 0 && !closedLoop) {
                  const lastPt = pts[pts.length - 1];
                  const targetPt = closing ? pts[0] : fenceHoverPoint;
                  fenceCursorLineGeo.setAttribute(
                    "position",
                    new THREE.Float32BufferAttribute(
                      [lastPt.x, 0.11, lastPt.z, targetPt.x, 0.11, targetPt.z],
                      3
                    )
                  );
                  fenceCursorLineGeo.computeBoundingSphere();
                  fenceCursorLine.visible = true;
                } else {
                  fenceCursorLine.visible = false;
                }
              }
            } else {
              fenceReticle.visible = false;
              fenceCursorLine.visible = false;
              fenceCloseRing.visible = false;
            }
          } else if (lastFencePlanSig !== "") {
            lastFencePlanSig = "";
            lastFenceCursorSig = "";
            fenceHoverPoint = null;
            if (!activeDrag && !activePropDrag && !activeGridDrag && dragBadgeRef.current) {
              dragBadgeRef.current.classList.add("hidden");
              dragBadgeRef.current.textContent = "";
            }
          }
          if (activeDrag && !s.isPlaying) {
            const dragTerrain = resolveCombinedTerrain(
              activeDrag.currentX,
              activeDrag.currentZ,
              1,
              false
            );
            const crossY =
              dragTerrain.waterSurfaceY !== null
                ? dragTerrain.waterSurfaceY + 0.03
                : dragTerrain.groundY + 0.032;
            dragCrosshairGroup.visible = true;
            dragCrosshairGroup.position.set(activeDrag.currentX, crossY, activeDrag.currentZ);
            dragCrosshairGroup.scale.setScalar(activeDrag.isWildlife ? 1.45 : 0.95);
          } else if (activePropDrag && !s.isPlaying) {
            dragCrosshairGroup.visible = true;
            dragCrosshairGroup.position.set(activePropDrag.currentX, 0.05, activePropDrag.currentZ);
            dragCrosshairGroup.scale.setScalar(1.25);
          } else {
            dragCrosshairGroup.visible = false;
          }

          // Build override scene for live wildlife focus tracking so dragged deer/elephant stay framed
          const effectiveScene = overridePos
            ? {
                ...activeScene,
                actors: activeScene.actors.map((a) =>
                  a.id === overridePos.actorId ? { ...a, x: overridePos.x, z: overridePos.z } : a
                ),
              }
            : activeScene;

          // Smooth cinematic orbit, multi-character dialogue pan/zoom & live wildlife focus tracking
          const focusTarget = normalizeCameraFocusTarget(activeScene.cameraFocus);
          const orbitCfg = normalizeOrbitSettings(activeScene.orbitSettings);
          const dofCfg = normalizeDofSettings(activeScene.dof);
          const dialogueCfg = normalizeDialogueCameraSettings(activeScene.dialogueCamera);
          const focusResolved = resolveWildlifeFocusTarget(
            effectiveScene,
            focusTarget,
            sampleTime,
            activeScene.durationSec
          );
          const hasWildlifeFocus = focusResolved.resolvedKind !== "none";
          const dialogueShot =
            dialogueCfg.mode !== "off" && !hasWildlifeFocus
              ? computeDialogueCameraShot({
                  settings: dialogueCfg,
                  actors: _dialogueActorSnapshots,
                  localTimeSec: sampleTime,
                  progress: s.progress,
                  durationSec: activeScene.durationSec,
                })
              : null;
          const hasDialogueShot = Boolean(dialogueShot && dialogueShot.active);

          const focusKey = `${activeScene.id}:${focusResolved.resolvedKind}`;
          const presetKey = `${activeScene.id}:${activeScene.cameraPreset}`;
          const dialogueCamKey = `${activeScene.id}:${dialogueCfg.mode}`;
          const focusChanged = focusKey !== lastFocusKey;
          const presetChanged = presetKey !== lastPresetKey;
          const dialogueCamChanged = dialogueCamKey !== lastDialogueCamKey;
          const resetTriggered = resetOrbitNonceRef.current !== lastResetNonce;

          if (focusChanged || presetChanged || dialogueCamChanged || resetTriggered) {
            lastFocusKey = focusKey;
            lastPresetKey = presetKey;
            lastDialogueCamKey = dialogueCamKey;
            lastResetNonce = resetOrbitNonceRef.current;
            userOverrideActive = false;
            if (focusResolved.resolvedKind === "deer") {
              orbitAzimuthRad = 0.36;
            } else if (focusResolved.resolvedKind === "elephant") {
              orbitAzimuthRad = -0.24;
            } else if (focusResolved.resolvedKind === "pair") {
              orbitAzimuthRad = 0.08;
            }
          }

          if (topDownGridNonceRef.current !== lastTopDownNonce) {
            lastTopDownNonce = topDownGridNonceRef.current;
            userOverrideActive = true;
            const span = Math.max(effectiveGrid.halfWidthX * 1.15, effectiveGrid.halfDepthZ * 1.5);
            const fitDist = Math.max(9.5, Math.min(controls.maxDistance - 1.0, span * 2.35));
            controls.target.set(0, 0.0, 0);
            camera.position.set(0, fitDist, fitDist * 0.24);
            camera.fov = 48;
            camera.updateProjectionMatrix();
            controls.update();
            orbitDistance = Math.hypot(camera.position.x, camera.position.y, camera.position.z);
            orbitAzimuthRad = 0;
            orbitElevationDeg = 76;
          }

          // Pointer-down on a grid handle or actor grabs & drags it; empty space orbits camera
          controls.enabled = !s.isPlaying && !s.cinematicPan && !activeDrag && !activePropDrag && !activeGridDrag;

          // Continuous camera one-take transition transform (smoothly carries momentum across cuts)
          const frameEffTransitionStyle = resolveEffectiveTransitionStyle(
            s.transitionStyle,
            s.sceneIndex,
            activeScene.transitionStyle
          );
          const framePlaybackTransPhase =
            s.isPlaying && frameEffTransitionStyle !== "none"
              ? computePlaybackTransitionPhase(
                  s.localTimeSec,
                  activeScene.durationSec,
                  resolveTransitionDurationSec(frameEffTransitionStyle)
                )
              : 0;
          const frameTransPhase =
            jumpTransitionPhaseRef.current > 0
              ? jumpTransitionPhaseRef.current
              : framePlaybackTransPhase;
          const camTrans = computeCameraTransitionTransform(
            frameEffTransitionStyle,
            frameTransPhase
          );

          const panToggledOn = Boolean(s.cinematicPan) && !lastCinematicPanActive;
          lastCinematicPanActive = Boolean(s.cinematicPan);
          if (panToggledOn) {
            userOverrideActive = false;
            userDraggingOrbit = false;
          }
          if (s.cinematicPan && !s.freeOrbit && !activeDrag && !activeGridDrag && !userDraggingOrbit) {
            cinematicPanElapsedSec += dt;
            const panPose = computeCinematicStagePanPose(cinematicPanElapsedSec);
            // Smooth cinema jib damping so enabling/disabling eases cleanly with zero snap
            const panLambda = 2.6 * camTrans.dampingLambdaScale;
            camera.position.x = dampScalar(camera.position.x, panPose.pos[0] + camTrans.posOffset[0], panLambda, dt);
            camera.position.y = dampScalar(camera.position.y, panPose.pos[1] + camTrans.posOffset[1], panLambda, dt);
            camera.position.z = dampScalar(camera.position.z, panPose.pos[2] + camTrans.posOffset[2], panLambda, dt);
            controls.target.x = dampScalar(controls.target.x, panPose.lookAt[0] + camTrans.lookOffset[0], panLambda * 1.1, dt);
            controls.target.y = dampScalar(controls.target.y, panPose.lookAt[1] + camTrans.lookOffset[1], panLambda * 1.1, dt);
            controls.target.z = dampScalar(controls.target.z, panPose.lookAt[2] + camTrans.lookOffset[2], panLambda * 1.1, dt);
            camera.fov = dampScalar(camera.fov, panPose.fov + camTrans.fovOffset, panLambda, dt);
            camera.updateProjectionMatrix();
            orbitAzimuthRad = dampAngle(
              orbitAzimuthRad,
              Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z),
              4.0,
              dt
            );
          } else if (hasWildlifeFocus && !s.freeOrbit && !activeDrag && !activeGridDrag) {
            // Smoothly glide look-at target onto live moving deer muzzle or elephant trunk
            const targetLambda = (s.isPlaying ? 4.8 : 6.0) * camTrans.dampingLambdaScale;
            controls.target.x = dampScalar(controls.target.x, focusResolved.focusPoint[0] + camTrans.lookOffset[0], targetLambda, dt);
            controls.target.y = dampScalar(controls.target.y, focusResolved.focusPoint[1] + camTrans.lookOffset[1], targetLambda, dt);
            controls.target.z = dampScalar(controls.target.z, focusResolved.focusPoint[2] + camTrans.lookOffset[2], targetLambda, dt);

            if (!userDraggingOrbit) {
              const targetDist = Math.max(
                1.9,
                Math.min(9.5, focusResolved.suggestedDistance * orbitCfg.distanceScale)
              );
              if (orbitCfg.autoOrbit && !userOverrideActive) {
                orbitAzimuthRad += orbitCfg.speed * dt;
              }
              if (!userOverrideActive) {
                orbitElevationDeg = dampScalar(orbitElevationDeg, orbitCfg.elevationDeg, 4.0, dt);
                orbitDistance = dampScalar(orbitDistance, targetDist, 3.8, dt);
              }
              const orbPose = computeCinematicOrbitPose({
                focusPoint: [controls.target.x, controls.target.y, controls.target.z],
                azimuthRad: orbitAzimuthRad,
                elevationDeg: orbitElevationDeg,
                distance: orbitDistance,
                minY: 0.48,
              });
              const posLambda = (userOverrideActive ? 7.5 : s.isPlaying ? 3.8 : 4.8) * camTrans.dampingLambdaScale;
              camera.position.x = dampScalar(camera.position.x, orbPose.pos[0] + camTrans.posOffset[0], posLambda, dt);
              camera.position.y = dampScalar(camera.position.y, orbPose.pos[1] + camTrans.posOffset[1], posLambda, dt);
              camera.position.z = dampScalar(camera.position.z, orbPose.pos[2] + camTrans.posOffset[2], posLambda, dt);
              camera.fov = dampScalar(camera.fov, focusResolved.suggestedFov + camTrans.fovOffset, 4.2, dt);
              camera.updateProjectionMatrix();
            }
          } else if (
            hasDialogueShot &&
            dialogueShot &&
            (s.isPlaying || (!s.freeOrbit && !activeDrag && !activeGridDrag && !userOverrideActive && !userDraggingOrbit))
          ) {
            // Smooth motorized dolly/slider damping tailored to dialogue pan & zoom pace
            const dlgLambda = (s.isPlaying ? 3.6 + dialogueCfg.pace * 0.85 : 5.2) * camTrans.dampingLambdaScale;
            camera.position.x = dampScalar(camera.position.x, dialogueShot.pos[0] + camTrans.posOffset[0], dlgLambda, dt);
            camera.position.y = dampScalar(camera.position.y, dialogueShot.pos[1] + camTrans.posOffset[1], dlgLambda, dt);
            camera.position.z = dampScalar(camera.position.z, dialogueShot.pos[2] + camTrans.posOffset[2], dlgLambda, dt);
            controls.target.x = dampScalar(controls.target.x, dialogueShot.lookAt[0] + camTrans.lookOffset[0], dlgLambda * 1.15, dt);
            controls.target.y = dampScalar(controls.target.y, dialogueShot.lookAt[1] + camTrans.lookOffset[1], dlgLambda * 1.15, dt);
            controls.target.z = dampScalar(controls.target.z, dialogueShot.lookAt[2] + camTrans.lookOffset[2], dlgLambda * 1.15, dt);
            camera.fov = dampScalar(camera.fov, dialogueShot.fov + camTrans.fovOffset, dlgLambda, dt);
            camera.updateProjectionMatrix();
            orbitAzimuthRad = dampAngle(
              orbitAzimuthRad,
              Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z),
              4.0,
              dt
            );
          } else if (s.isPlaying || (!s.freeOrbit && !activeDrag && !activeGridDrag && !userOverrideActive && !userDraggingOrbit)) {
            const camPose = computeCameraPose(
              activeScene.cameraPreset,
              activeScene,
              sampleTime,
              s.progress
            );
            targetPos.set(
              camPose.pos[0] + camTrans.posOffset[0],
              Math.max(0.45, camPose.pos[1] + camTrans.posOffset[1]),
              camPose.pos[2] + camTrans.posOffset[2]
            );
            targetLookAt.set(
              camPose.lookAt[0] + camTrans.lookOffset[0],
              camPose.lookAt[1] + camTrans.lookOffset[1],
              camPose.lookAt[2] + camTrans.lookOffset[2]
            );
            const camLambda = (s.isPlaying ? 4.4 : 6.2) * camTrans.dampingLambdaScale;
            camera.position.x = dampScalar(camera.position.x, targetPos.x, camLambda, dt);
            camera.position.y = dampScalar(camera.position.y, targetPos.y, camLambda, dt);
            camera.position.z = dampScalar(camera.position.z, targetPos.z, camLambda, dt);
            controls.target.x = dampScalar(controls.target.x, targetLookAt.x, camLambda, dt);
            controls.target.y = dampScalar(controls.target.y, targetLookAt.y, camLambda, dt);
            controls.target.z = dampScalar(controls.target.z, targetLookAt.z, camLambda, dt);
            camera.fov = dampScalar(camera.fov, camPose.fov + camTrans.fovOffset, camLambda, dt);
            camera.updateProjectionMatrix();
            orbitAzimuthRad = dampAngle(
              orbitAzimuthRad,
              Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z),
              4.0,
              dt
            );
          }
          controls.update();

          // Compute exact rack-focus distance along camera's forward axis to the focused subject
          const useDialogueRack = Boolean(hasDialogueShot && dialogueShot && dialogueCfg.rackFocus);
          const rawFocusDist = Math.max(
            0.9,
            camera.position.distanceTo(
              hasWildlifeFocus
                ? targetLookAt.set(
                    focusResolved.focusPoint[0],
                    focusResolved.focusPoint[1],
                    focusResolved.focusPoint[2]
                  )
                : useDialogueRack && dialogueShot
                  ? targetLookAt.set(
                      dialogueShot.focusPoint[0],
                      dialogueShot.focusPoint[1],
                      dialogueShot.focusPoint[2]
                    )
                  : controls.target
            )
          );
          currentFocusDist = dampScalar(currentFocusDist, rawFocusDist, 4.4, dt);

          const dofOpt = computeDofOpticalParams({
            dof: dofCfg,
            liveFocusDistance: currentFocusDist,
            isWildlifeFocus: hasWildlifeFocus || useDialogueRack,
            focusRange:
              useDialogueRack && dialogueShot
                ? dialogueShot.focusRange
                : focusResolved.focusRange,
            drinkIntensity: hasWildlifeFocus ? focusResolved.drinkIntensity : 0.25,
          });

          // Expose live camera/DoF/dialogue telemetry cleanly on the container DOM (zero React re-renders)
          container.dataset.focusTarget = focusResolved.resolvedKind;
          container.dataset.focusDist = dofOpt.focusDistance.toFixed(2);
          container.dataset.dofActive = dofOpt.active ? "1" : "0";
          container.dataset.dofFstop = dofOpt.fStopLabel;
          container.dataset.orbitAz = ((orbitAzimuthRad * 180) / Math.PI).toFixed(1);
          container.dataset.orbitAuto =
            hasWildlifeFocus && orbitCfg.autoOrbit && !userOverrideActive && !activeDrag ? "1" : "0";
          container.dataset.dialogueCamMode = dialogueCfg.mode;
          container.dataset.dialogueShot = dialogueShot?.shotKind ?? "";
          container.dataset.dialogueSpeaker = dialogueShot?.activeSpeakerId ?? "";
          container.dataset.cameraTransition = camTrans.active ? "1" : "0";
          container.dataset.draggingActor = activeDrag ? activeDrag.actorId : "";
          container.dataset.hoverActor = hoveredActorId ?? "";
          container.dataset.activeViseme = lastStageVisemeLabel;
          container.dataset.mouthOpen = lastStageMouthOpen.toFixed(2);

          // Apply transient cinema Dutch roll strictly for render so OrbitControls never drifts
          const hasCamRoll = Math.abs(camTrans.rollRad) > 0.0002;
          if (hasCamRoll) {
            _savedCamQuat.copy(camera.quaternion);
            camera.rotateZ(camTrans.rollRad);
            camera.updateMatrixWorld();
          }

          if (dofOpt.active) {
            dofPass.updateOpticalParams({
              focusDistance: dofOpt.focusDistance,
              focusRange: dofOpt.focusRange,
              aperture: dofOpt.aperture,
              maxBlur: dofOpt.maxBlur,
              bokehBoost: dofOpt.bokehBoost,
            });
            composer.render();
          } else {
            renderer.render(threeScene, camera);
          }

          if (hasCamRoll) {
            camera.quaternion.copy(_savedCamQuat);
            camera.updateMatrixWorld();
          }
        } else {
          renderer.render(threeScene, camera);
        }

        // Composite freshly rendered WebGL stage frame into active WebM recorder canvas
        const recSession = recordingSessionRef.current;
        if (recSession && recSession.recorder.state === "recording") {
          const minIntervalMs = Math.max(12, 1000 / recSession.config.fps - 2);
          if (recSession.framesCaptured === 0 || nowMs - recSession.lastCapturedMs >= minIntervalMs) {
            const outW = recSession.config.width;
            const outH = recSession.config.height;
            const ctx = recSession.outCtx;
            ctx.drawImage(canvas, 0, 0, outW, outH);

            if (recSession.config.includeSubtitles && activeScene?.subtitleText.trim()) {
              const liveWord = (
                container.dataset.bottomSubtitleText ||
                container.dataset.speakerCloudWord ||
                ""
              ).trim();
              const displayWord = liveWord;
              if (displayWord) {
                const baseUnit = Math.min(outW, outH);
                const padBottom = Math.round(outH * 0.055);
                const boxH = Math.round(Math.max(52, baseUnit * 0.14));
                const grad = ctx.createLinearGradient(0, outH - boxH * 1.4, 0, outH);
                grad.addColorStop(0, "rgba(0,0,0,0)");
                grad.addColorStop(1, "rgba(8,10,16,0.85)");
                ctx.fillStyle = grad;
                ctx.fillRect(0, outH - boxH * 1.4, outW, boxH * 1.4);

                const fontSize = Math.max(22, Math.round(baseUnit * 0.048));
                ctx.font = `700 ${fontSize}px "Kantumruy Pro", "Noto Sans Khmer", sans-serif`;
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "#fffbeb";
                ctx.shadowColor = "rgba(0,0,0,0.9)";
                ctx.shadowBlur = Math.max(4, Math.round(fontSize * 0.28));
                ctx.fillText(displayWord, outW / 2, outH - padBottom - fontSize * 0.45, outW * 0.86);
                ctx.shadowBlur = 0;
              }
            }

            if (recSession.config.includeSceneFade && s.isPlaying && activeScene) {
              const recStyle = resolveEffectiveTransitionStyle(
                s.transitionStyle,
                s.sceneIndex,
                activeScene.transitionStyle
              );
              const recPhase = computePlaybackTransitionPhase(
                s.localTimeSec,
                activeScene.durationSec,
                resolveTransitionDurationSec(recStyle)
              );
              if (recStyle !== "none" && recPhase > 0) {
                drawCanvasTransitionEffect(ctx, outW, outH, recStyle, recPhase);
              }
            }

            const track = recSession.stream.getVideoTracks()[0] as (MediaStreamTrack & { requestFrame?: () => void }) | undefined;
            if (track && typeof track.requestFrame === "function") {
              try {
                track.requestFrame();
              } catch {
                // ignore
              }
            }

            recSession.framesCaptured += 1;
            recSession.lastCapturedMs = nowMs;
            if (recSession.onProgress && nowMs - recSession.lastProgressMs >= 160) {
              recSession.lastProgressMs = nowMs;
              const elapsedSec = Math.max(0, (nowMs - recSession.startedAtMs) * 0.001);
              const estBytes =
                recSession.bytesCollected > 0
                  ? recSession.bytesCollected
                  : Math.round((elapsedSec * recSession.bitrateBps) / 8);
              recSession.onProgress({
                elapsedSec,
                framesCaptured: recSession.framesCaptured,
                estimatedBytes: estBytes,
              });
            }
          }
        }
      };

      const scheduleNext = (): void => {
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
                timeoutId = window.setTimeout(tick, 68);
              } else {
                timeoutId = window.setTimeout(poll, 16);
              }
            };
            timeoutId = window.setTimeout(poll, 16);
            return;
          }
          timeoutId = window.setTimeout(tick, 68);
        } else {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      const tick = (): void => {
        if (disposed) return;
        renderFrame(performance.now());
        scheduleNext();
      };

      // Raycaster direct actor drag-and-drop (X/Z ground plane) + empty-space camera orbit separation
      const raycaster = new THREE.Raycaster();
      const pointerNdc = new THREE.Vector2();
      const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const planeHit = new THREE.Vector3();

      const updatePointerNdc = (ev: PointerEvent): boolean => {
        const rect = canvas.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return false;
        pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
        return true;
      };

      const pickVisibleActorId = (ev: PointerEvent): string | null => {
        const s = stateRef.current;
        if (!s.scene || !updatePointerNdc(ev)) return null;
        raycaster.setFromCamera(pointerNdc, camera);
        const visibleRoots: THREE.Object3D[] = [];
        rigCache.forEach((entry) => {
          if (entry.rig.root.visible) visibleRoots.push(entry.rig.root);
        });
        if (visibleRoots.length === 0) return null;
        const hits = raycaster.intersectObjects(visibleRoots, true);
        if (hits.length === 0) return null;

        let obj: THREE.Object3D | null = hits[0].object;
        while (obj) {
          for (const [key, entry] of rigCache.entries()) {
            if (entry.rig.root === obj) {
              const actorId = key.split(":")[0];
              if (s.scene.actors.some((a) => a.id === actorId)) {
                return actorId;
              }
            }
          }
          obj = obj.parent;
        }
        return null;
      };

      const pickVisiblePropId = (ev: PointerEvent): string | null => {
        const s = stateRef.current;
        if (!s.scene || !updatePointerNdc(ev)) return null;
        if (propNodes.size === 0) return null;
        raycaster.setFromCamera(pointerNdc, camera);
        const visibleGroups: THREE.Object3D[] = [];
        propNodes.forEach((node) => {
          if (node.group.visible) visibleGroups.push(node.group);
        });
        if (visibleGroups.length === 0) return null;
        const hits = raycaster.intersectObjects(visibleGroups, true);
        if (hits.length === 0) return null;
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj) {
          const propId = obj.userData?.propId as string | undefined;
          if (propId && propNodes.has(propId)) return propId;
          obj = obj.parent;
        }
        return null;
      };

      const intersectGround = (ev: PointerEvent): boolean => {
        if (!updatePointerNdc(ev)) return false;
        raycaster.setFromCamera(pointerNdc, camera);
        return raycaster.ray.intersectPlane(groundPlane, planeHit) !== null;
      };

      const pickGridHandle = (ev: PointerEvent): GridHandleEntry | null => {
        if (!gridGizmosGroup.visible || !updatePointerNdc(ev)) return null;
        raycaster.setFromCamera(pointerNdc, camera);
        const hitTargets = gridHandles.map((h) => h.hitMesh);
        const hits = raycaster.intersectObjects(hitTargets, false);
        if (hits.length === 0) return null;
        const kind = hits[0].object.userData.gridHandleKind as GridHandleKind | undefined;
        return gridHandles.find((h) => h.kind === kind) ?? null;
      };

      const syncDragBadgeDom = (drag: ActiveDragState | null): void => {
        const el = dragBadgeRef.current;
        if (!el) return;
        if (!drag) {
          el.classList.add("hidden");
          el.textContent = "";
          return;
        }
        el.classList.remove("hidden");
        const dragBgId = stateRef.current.scene?.backgroundId;
        const dragProps = stateRef.current.scene?.props;
        const dragPropHit = resolveCustomPropSurface(dragProps, drag.currentX, drag.currentZ);
        const dragSurface = dragPropHit
          ? dragPropHit.labelKm
          : dragBgId
            ? resolveStageTerrain(dragBgId, drag.currentX, drag.currentZ, 1, false).labelKm
            : "";
        const avoidSuffix = drag.avoidedObstacleLabelKm
          ? ` · គេច: ${drag.avoidedObstacleLabelKm}`
          : "";
        el.textContent = dragSurface
          ? `អូស: ${drag.nameKm} · ${dragSurface}${avoidSuffix} · X:${drag.currentX.toFixed(1)} Z:${drag.currentZ.toFixed(1)}`
          : `អូស: ${drag.nameKm}${avoidSuffix} · X: ${drag.currentX.toFixed(2)} · Z: ${drag.currentZ.toFixed(2)}`;
      };

      const syncGridBadgeDom = (drag: ActiveGridDragState | null): void => {
        const el = dragBadgeRef.current;
        if (!el) return;
        if (!drag) {
          el.classList.add("hidden");
          el.textContent = "";
          return;
        }
        const g = drag.liveSettings;
        const w = (g.halfWidthX * 2).toFixed(1);
        const d = (g.halfDepthZ * 2).toFixed(1);
        const deg = Math.round(normalizeGridRotationDeg(g.rotationDeg, false));
        const modeLabel =
          drag.kind === "rotate-pz" || drag.kind === "rotate-nz" ? "បត់ក្រឡា" : "លាតក្រឡា";
        el.classList.remove("hidden");
        el.textContent = `${modeLabel}: ${w}×${d}m · ${deg}°`;
      };

      const onPointerDownCapture = (ev: PointerEvent): void => {
        const s = stateRef.current;
        if (ev.button !== 0 || !s.scene || s.isPlaying) return;

        // Fence line drawing mode: record tap start without blocking OrbitControls drag
        if (s.fenceDrawMode) {
          fencePointerDownPos = { x: ev.clientX, y: ev.clientY, pointerId: ev.pointerId };
          return;
        }

        // Priority 1: Direct 3D grid resize / rotate handle
        const hitHandle = pickGridHandle(ev);
        if (hitHandle && intersectGround(ev)) {
          ev.stopPropagation();
          try {
            canvas.setPointerCapture(ev.pointerId);
          } catch {
            // ignore
          }
          spinAnimState = null;
          const liveSettings = { ...s.gridSettings };
          activeGridDrag = {
            kind: hitHandle.kind,
            pointerId: ev.pointerId,
            startPointerAngleRad: Math.atan2(planeHit.x, planeHit.z),
            startRotationDeg: liveSettings.rotationDeg,
            liveSettings,
          };
          hoveredGridHandle = hitHandle.kind;
          controls.enabled = false;
          canvas.style.cursor =
            hitHandle.kind === "rotate-pz" || hitHandle.kind === "rotate-nz"
              ? "grabbing"
              : hitHandle.cursor;
          syncGridBadgeDom(activeGridDrag);
          return;
        }

        // Priority 2: Actor drag-and-drop (keeps actors standing on roads/bridges draggable)
        const hitActorId = pickVisibleActorId(ev);
        if (!hitActorId) {
          // Priority 3: Custom scene prop drag-and-drop
          const hitPropId = pickVisiblePropId(ev);
          if (!hitPropId) {
            if (stageSet.interactAtWorldPoint && intersectGround(ev)) {
              const stageHit = stageSet.interactAtWorldPoint(
                planeHit.x,
                planeHit.z,
                (performance.now() - clockBaseMs) * 0.001
              );
              if (stageHit && dragBadgeRef.current) {
                const badgeEl = dragBadgeRef.current;
                badgeEl.classList.remove("hidden");
                badgeEl.textContent = `${stageHit.labelKm} — ${stageHit.actionKm}`;
                const stamp = `${stageHit.id}:${performance.now().toFixed(0)}`;
                badgeEl.dataset.stageHitStamp = stamp;
                window.setTimeout(() => {
                  if (
                    !activePropDrag &&
                    !activeDrag &&
                    !activeGridDrag &&
                    dragBadgeRef.current === badgeEl &&
                    badgeEl.dataset.stageHitStamp === stamp
                  ) {
                    badgeEl.classList.add("hidden");
                    badgeEl.textContent = "";
                  }
                }, 2200);
              }
            }
            return; // Still let OrbitControls orbit camera normally
          }
          const prop = (s.scene.props ?? []).find((p) => p.id === hitPropId);
          if (!prop) return;
          if (prop.locked) {
            const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
            s.onSelectProp?.(prop.id);
            if (dragBadgeRef.current) {
              const badgeEl = dragBadgeRef.current;
              badgeEl.classList.remove("hidden");
              badgeEl.textContent = `ជាប់សោ: ${prop.labelKm || meta.nameKm} — ដោះសោដើម្បីអូស`;
              window.setTimeout(() => {
                if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
                  badgeEl.classList.add("hidden");
                  badgeEl.textContent = "";
                }
              }, 1600);
            }
            return;
          }
          if (!intersectGround(ev)) return;
          ev.stopPropagation();
          try {
            canvas.setPointerCapture(ev.pointerId);
          } catch {
            // ignore
          }
          const grab = computeGrabOffset(prop.x, prop.z, planeHit.x, planeHit.z);
          const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
          activePropDrag = {
            propId: prop.id,
            pointerId: ev.pointerId,
            nameKm: prop.labelKm || meta.nameKm,
            grabOffsetX: grab.x,
            grabOffsetZ: grab.z,
            startClientX: ev.clientX,
            startClientY: ev.clientY,
            currentX: prop.x,
            currentZ: prop.z,
            moved: false,
          };
          controls.enabled = false;
          canvas.style.cursor = "grabbing";
          s.onSelectProp?.(prop.id);
          if (dragBadgeRef.current) {
            dragBadgeRef.current.classList.remove("hidden");
            dragBadgeRef.current.textContent = `អូស: ${activePropDrag.nameKm} · X:${prop.x.toFixed(1)} Z:${prop.z.toFixed(1)}`;
          }
          return;
        }

        const actor = s.scene.actors.find((a) => a.id === hitActorId);
        if (!actor) return;
        // Clicking a locked actor selects it without moving it so camera orbiting still works smoothly
        if (actor.locked) {
          s.onSelectActor?.(actor.id);
          if (dragBadgeRef.current) {
            const badgeEl = dragBadgeRef.current;
            badgeEl.classList.remove("hidden");
            badgeEl.textContent = `ជាប់សោ: ${getStory3DCharacterMeta(actor.characterId).nameKm} — ដោះសោដើម្បីអូស`;
            window.setTimeout(() => {
              if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
                badgeEl.classList.add("hidden");
                badgeEl.textContent = "";
              }
            }, 1600);
          }
          return;
        }
        // Clicking a seated doll selects it so the user sees its car seat/gesture controls without dragging it out of the car
        if (normalizeSeatAssignment(actor.seatAssignment)) {
          ev.stopPropagation();
          s.onSelectActor?.(actor.id);
          return;
        }
        if (!intersectGround(ev)) return;

        // Intercept before OrbitControls so grabbing an actor never spins the camera
        ev.stopPropagation();
        try {
          canvas.setPointerCapture(ev.pointerId);
        } catch {
          // ignore if capture unsupported
        }

        const grab = computeGrabOffset(actor.x, actor.z, planeHit.x, planeHit.z);
        activeDrag = {
          actorId: actor.id,
          pointerId: ev.pointerId,
          nameKm: getStory3DCharacterMeta(actor.characterId).nameKm,
          grabOffsetX: grab.x,
          grabOffsetZ: grab.z,
          startClientX: ev.clientX,
          startClientY: ev.clientY,
          currentX: actor.x,
          currentZ: actor.z,
          moved: false,
          isWildlife:
            isStory3DWildlifeCharacterId(actor.characterId) ||
            isStory3DVehicleCharacterId(actor.characterId),
          avoidedObstacleLabelKm: null,
        };
        controls.enabled = false;
        canvas.style.cursor = "grabbing";
        s.onSelectActor?.(actor.id);
        syncDragBadgeDom(activeDrag);
      };

      const onPointerMove = (ev: PointerEvent): void => {
        const s = stateRef.current;
        if (activeGridDrag && ev.pointerId === activeGridDrag.pointerId) {
          ev.stopPropagation();
          if (intersectGround(ev)) {
            const g = activeGridDrag.liveSettings;
            if (activeGridDrag.kind === "rotate-pz" || activeGridDrag.kind === "rotate-nz") {
              g.rotationDeg = computeRotationDegFromWorldHit({
                worldX: planeHit.x,
                worldZ: planeHit.z,
                startPointerAngleRad: activeGridDrag.startPointerAngleRad,
                startRotationDeg: activeGridDrag.startRotationDeg,
                snapToCardinals: !ev.shiftKey,
              });
            } else {
              const local = worldToGridLocal(planeHit.x, planeHit.z, g.rotationDeg);
              const resized = computeResizedGridFromLocalHit(
                activeGridDrag.kind,
                local.x,
                local.z,
                g,
                Boolean(s.snapEnabled) && !ev.shiftKey
              );
              g.halfWidthX = resized.halfWidthX;
              g.halfDepthZ = resized.halfDepthZ;
            }
            syncGridBadgeDom(activeGridDrag);
          }
          return;
        }

        if (activeDrag && ev.pointerId === activeDrag.pointerId) {
          ev.stopPropagation();
          if (isDragBeyondThreshold(activeDrag.startClientX, activeDrag.startClientY, ev.clientX, ev.clientY)) {
            activeDrag.moved = true;
          }
          if (activeDrag.moved && intersectGround(ev)) {
            const nextPos = clampAndSnapWorldXZInGrid(
              planeHit.x + activeDrag.grabOffsetX,
              planeHit.z + activeDrag.grabOffsetZ,
              s.gridSettings,
              Boolean(s.snapEnabled)
            );
            const stagePush = s.scene
              ? clampOutOfStageObstacles(s.scene.backgroundId, nextPos.x, nextPos.z, 0.42)
              : { x: nextPos.x, z: nextPos.z, collided: false, obstacleLabelKm: null };
            const propPush =
              s.scene && s.scene.props && s.scene.props.length > 0
                ? pushOutOfCustomProps(s.scene.props, stagePush.x, stagePush.z, 0.42)
                : { x: stagePush.x, z: stagePush.z, collided: false, obstacleLabelKm: null };
            activeDrag.currentX = propPush.x;
            activeDrag.currentZ = propPush.z;
            activeDrag.avoidedObstacleLabelKm = propPush.collided
              ? propPush.obstacleLabelKm
              : stagePush.collided
                ? stagePush.obstacleLabelKm
                : null;
          }
          syncDragBadgeDom(activeDrag);
          return;
        }

        if (activePropDrag && ev.pointerId === activePropDrag.pointerId) {
          ev.stopPropagation();
          if (isDragBeyondThreshold(activePropDrag.startClientX, activePropDrag.startClientY, ev.clientX, ev.clientY)) {
            activePropDrag.moved = true;
          }
          if (activePropDrag.moved && intersectGround(ev)) {
            let nx = planeHit.x + activePropDrag.grabOffsetX;
            let nz = planeHit.z + activePropDrag.grabOffsetZ;
            if (Boolean(s.snapEnabled) && !ev.shiftKey) {
              const step = Math.max(0.05, s.gridSettings.minorStep || 0.25);
              nx = Math.round(nx / step) * step;
              nz = Math.round(nz / step) * step;
            }
            const clamped = clampPropXZ(nx, nz);
            activePropDrag.currentX = clamped.x;
            activePropDrag.currentZ = clamped.z;
          }
          if (dragBadgeRef.current) {
            dragBadgeRef.current.classList.remove("hidden");
            dragBadgeRef.current.textContent = `អូស: ${activePropDrag.nameKm} · X:${activePropDrag.currentX.toFixed(1)} Z:${activePropDrag.currentZ.toFixed(1)}`;
          }
          return;
        }

        if (s.isPlaying || !s.scene) {
          hoveredActorId = null;
          hoveredPropId = null;
          hoveredGridHandle = null;
          canvas.style.cursor = "default";
          return;
        }

        if (s.fenceDrawMode) {
          hoveredActorId = null;
          hoveredPropId = null;
          hoveredGridHandle = null;
          canvas.style.cursor = "crosshair";
          if (intersectGround(ev)) {
            const pt = snapFenceLinePoint(
              planeHit.x,
              planeHit.z,
              s.gridSettings,
              Boolean(s.snapEnabled) && !ev.shiftKey
            );
            fenceHoverPoint = pt;
            const pts = s.fenceDrawPoints ?? [];
            const closing = !s.fenceDrawClosed && isPointClosingLoop(pts, pt);
            if (dragBadgeRef.current) {
              const stats = computeFenceLineStats(pts, Boolean(s.fenceDrawClosed));
              let previewLen = stats.totalLengthM;
              if (pts.length > 0 && !s.fenceDrawClosed) {
                const last = pts[pts.length - 1];
                const target = closing ? pts[0] : pt;
                previewLen += Math.hypot(target.x - last.x, target.z - last.z);
              }
              dragBadgeRef.current.classList.remove("hidden");
              dragBadgeRef.current.textContent = closing
                ? `ចុចដើម្បីបិទជុំរបង · ${previewLen.toFixed(1)}m`
                : `គូសរបង: ${pts.length} ចំណុច · ${previewLen.toFixed(1)}m · X:${pt.x.toFixed(1)} Z:${pt.z.toFixed(1)}`;
            }
          }
          return;
        }

        const nowMs = performance.now();
        // Interactive cursor breeze: moving the mouse sends a gentle gust across petals/rain/fireflies
        if (lastPointerX !== null && lastPointerY !== null && lastPointerMs > 0) {
          const dtPtr = Math.max(0.012, (nowMs - lastPointerMs) * 0.001);
          const dxPx = ev.clientX - lastPointerX;
          const dyPx = ev.clientY - lastPointerY;
          if (Math.hypot(dxPx, dyPx) > 1.5) {
            weatherSystem.setBreezeImpulse((dxPx / dtPtr) * 0.0022, (dyPx / dtPtr) * 0.0016);
          }
        }
        lastPointerX = ev.clientX;
        lastPointerY = ev.clientY;
        lastPointerMs = nowMs;

        if (nowMs - lastHoverRaycastMs < 40) return;
        lastHoverRaycastMs = nowMs;
        const hitHandle = pickGridHandle(ev);
        if (hitHandle) {
          hoveredGridHandle = hitHandle.kind;
          hoveredActorId = null;
          hoveredPropId = null;
          canvas.style.cursor = hitHandle.cursor;
          return;
        }
        hoveredGridHandle = null;
        const hitId = pickVisibleActorId(ev);
        hoveredActorId = hitId;
        if (hitId) {
          hoveredPropId = null;
          const actorObj = s.scene.actors.find((a) => a.id === hitId);
          canvas.style.cursor = actorObj?.locked ? "pointer" : "grab";
          return;
        }
        const hitProp = pickVisiblePropId(ev);
        hoveredPropId = hitProp;
        if (hitProp) {
          const propObj = (s.scene.props ?? []).find((p) => p.id === hitProp);
          canvas.style.cursor = propObj?.locked ? "pointer" : "grab";
        } else {
          canvas.style.cursor = s.freeOrbit ? "move" : "default";
        }
      };

      const finishActorDrag = (ev: PointerEvent): void => {
        if (fencePointerDownPos && ev.pointerId === fencePointerDownPos.pointerId) {
          const start = fencePointerDownPos;
          fencePointerDownPos = null;
          const s = stateRef.current;
          const movedPx = Math.hypot(ev.clientX - start.x, ev.clientY - start.y);
          if (ev.type === "pointerup" && movedPx < 6 && s.fenceDrawMode && !s.isPlaying && intersectGround(ev)) {
            const pt = snapFenceLinePoint(
              planeHit.x,
              planeHit.z,
              s.gridSettings,
              Boolean(s.snapEnabled) && !ev.shiftKey
            );
            const pts = s.fenceDrawPoints ?? [];
            if (!s.fenceDrawClosed && isPointClosingLoop(pts, pt)) {
              s.onCloseFenceDrawLoop?.();
            } else {
              s.onAddFenceDrawPoint?.(pt);
            }
          }
          return;
        }

        if (activeGridDrag && ev.pointerId === activeGridDrag.pointerId) {
          const finishedGrid = activeGridDrag;
          activeGridDrag = null;
          try {
            if (canvas.hasPointerCapture(ev.pointerId)) {
              canvas.releasePointerCapture(ev.pointerId);
            }
          } catch {
            // ignore
          }
          syncGridBadgeDom(null);
          canvas.style.cursor = hoveredGridHandle ? "grab" : "default";
          stateRef.current.onCommitGridSettings?.({ ...finishedGrid.liveSettings });
          return;
        }

        if (activePropDrag && ev.pointerId === activePropDrag.pointerId) {
          const finishedProp = activePropDrag;
          activePropDrag = null;
          try {
            if (canvas.hasPointerCapture(ev.pointerId)) {
              canvas.releasePointerCapture(ev.pointerId);
            }
          } catch {
            // ignore
          }
          if (dragBadgeRef.current) {
            dragBadgeRef.current.classList.add("hidden");
            dragBadgeRef.current.textContent = "";
          }
          canvas.style.cursor = hoveredPropId ? "grab" : "default";
          const s = stateRef.current;
          if (finishedProp.moved) {
            lastCommittedPropHold = {
              propId: finishedProp.propId,
              x: finishedProp.currentX,
              z: finishedProp.currentZ,
              expiresAt: performance.now() + 200,
            };
            s.onCommitPropPosition?.(finishedProp.propId, finishedProp.currentX, finishedProp.currentZ);
          } else {
            s.onSelectProp?.(finishedProp.propId);
            const tappedProp = s.scene?.props?.find((p) => p.id === finishedProp.propId);
            if (tappedProp && isWeaponPropType(tappedProp.propType)) {
              const wNameKm =
                tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
              weaponTouchBurstUntil.set(
                tappedProp.id,
                (performance.now() - clockBaseMs) * 0.001 + 0.9
              );
              if (dragBadgeRef.current) {
                const badgeEl = dragBadgeRef.current;
                badgeEl.classList.remove("hidden");
                badgeEl.textContent = `បានប៉ះ ${wNameKm} — បញ្ចេញចលនា & ភ្លើង!`;
                window.setTimeout(() => {
                  if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
                    badgeEl.classList.add("hidden");
                    badgeEl.textContent = "";
                  }
                }, 1500);
              }
            } else if (tappedProp && isFirePropType(tappedProp.propType)) {
              const fNameKm =
                tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
              fireFlareBurstUntil.set(
                tappedProp.id,
                (performance.now() - clockBaseMs) * 0.001 + 1.15
              );
              if (dragBadgeRef.current) {
                const badgeEl = dragBadgeRef.current;
                badgeEl.classList.remove("hidden");
                badgeEl.textContent = `បានប៉ះ ${fNameKm} — ភ្លើងឆេះឡើងខ្លាំង!`;
                window.setTimeout(() => {
                  if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
                    badgeEl.classList.add("hidden");
                    badgeEl.textContent = "";
                  }
                }, 1600);
              }
            } else if (tappedProp && isWaterPropType(tappedProp.propType)) {
              const waNameKm =
                tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
              waterSplashBurstUntil.set(
                tappedProp.id,
                (performance.now() - clockBaseMs) * 0.001 + 1.35
              );
              if (dragBadgeRef.current) {
                const badgeEl = dragBadgeRef.current;
                badgeEl.classList.remove("hidden");
                badgeEl.textContent = `បានប៉ះ ${waNameKm} — ទឹកបាញ់/ហូរខ្លាំង!`;
                window.setTimeout(() => {
                  if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
                    badgeEl.classList.add("hidden");
                    badgeEl.textContent = "";
                  }
                }, 1600);
              }
            } else if (tappedProp && isFarmPropType(tappedProp.propType)) {
              const farmNameKm =
                tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
              farmWorkBurstUntil.set(
                tappedProp.id,
                (performance.now() - clockBaseMs) * 0.001 + 1.45
              );
              if (dragBadgeRef.current) {
                const badgeEl = dragBadgeRef.current;
                badgeEl.classList.remove("hidden");
                badgeEl.textContent = `បានប៉ះ ${farmNameKm} — កំពុងដំណើរការខ្លាំង!`;
                window.setTimeout(() => {
                  if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
                    badgeEl.classList.add("hidden");
                    badgeEl.textContent = "";
                  }
                }, 1600);
              }
            } else if (tappedProp && isConstructionPropType(tappedProp.propType)) {
              const buildNameKm =
                tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
              constructionWorkBurstUntil.set(
                tappedProp.id,
                (performance.now() - clockBaseMs) * 0.001 + 1.5
              );
              if (dragBadgeRef.current) {
                const badgeEl = dragBadgeRef.current;
                badgeEl.classList.remove("hidden");
                badgeEl.textContent = `បានប៉ះ ${buildNameKm} — កំពុងសាងសង់ខ្លាំង!`;
                window.setTimeout(() => {
                  if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
                    badgeEl.classList.add("hidden");
                    badgeEl.textContent = "";
                  }
                }, 1600);
              }
            } else if (tappedProp && isPetPropType(tappedProp.propType)) {
              const petNameKm =
                tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
              petPlayBurstUntil.set(
                tappedProp.id,
                (performance.now() - clockBaseMs) * 0.001 + 2.2
              );
              if (dragBadgeRef.current) {
                const badgeEl = dragBadgeRef.current;
                badgeEl.classList.remove("hidden");
                badgeEl.textContent = `បានអង្អែល ${petNameKm} — កំពុងលេងសប្បាយ!`;
                window.setTimeout(() => {
                  if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
                    badgeEl.classList.add("hidden");
                    badgeEl.textContent = "";
                  }
                }, 1600);
              }
            } else if (tappedProp && isKhmerMusicPropType(tappedProp.propType)) {
              const instNameKm =
                tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
              khmerMusicBurstUntil.set(
                tappedProp.id,
                (performance.now() - clockBaseMs) * 0.001 + 3.2
              );
              playKhmerInstrumentChime(
                getKhmerMusicSoundFamily(tappedProp.propType),
                Boolean(stateRef.current.isAudioMuted)
              );
              if (dragBadgeRef.current) {
                const badgeEl = dragBadgeRef.current;
                badgeEl.classList.remove("hidden");
                badgeEl.textContent = `កំពុងប្រគំ ${instNameKm} — ស្តាប់ & រាំតាមចង្វាក់ភ្លេង!`;
                window.setTimeout(() => {
                  if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
                    badgeEl.classList.add("hidden");
                    badgeEl.textContent = "";
                  }
                }, 1900);
              }
            }
          }
          return;
        }

        if (!activeDrag || ev.pointerId !== activeDrag.pointerId) return;
        const finished = activeDrag;
        activeDrag = null;
        try {
          if (canvas.hasPointerCapture(ev.pointerId)) {
            canvas.releasePointerCapture(ev.pointerId);
          }
        } catch {
          // ignore
        }
        syncDragBadgeDom(null);
        canvas.style.cursor = hoveredActorId ? "grab" : "default";

        const s = stateRef.current;
        if (finished.moved) {
          lastCommittedHold = {
            actorId: finished.actorId,
            x: finished.currentX,
            z: finished.currentZ,
            expiresAt: performance.now() + 200,
          };
          s.onCommitActorPosition?.(finished.actorId, finished.currentX, finished.currentZ);
        } else {
          s.onSelectActor?.(finished.actorId);
          const tappedActor = s.scene?.actors.find((a) => a.id === finished.actorId);
          if (
            tappedActor &&
            (isAircraftVehicleId(tappedActor.characterId) ||
              isMilitaryVehicleId(tappedActor.characterId))
          ) {
            const isMil = isMilitaryVehicleId(tappedActor.characterId);
            const vNameKm = STORY3D_VEHICLE_CATALOG[tappedActor.characterId].nameKm;
            aircraftTouchPulseUntil.set(tappedActor.id, (performance.now() - clockBaseMs) * 0.001 + 1.1);
            if (dragBadgeRef.current) {
              const badgeEl = dragBadgeRef.current;
              badgeEl.classList.remove("hidden");
              badgeEl.textContent = isMil
                ? `បានប៉ះ ${vNameKm} — ប៉មវិល & ប្រព័ន្ធភ្លឺសកម្ម!`
                : `បានប៉ះ ${vNameKm} — ម៉ាស៊ីនវិល & ភ្លើងភ្លឺ!`;
              window.setTimeout(() => {
                if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
                  badgeEl.classList.add("hidden");
                  badgeEl.textContent = "";
                }
              }, 1600);
            }
          }
        }
      };

      const onDoubleClick = (ev: MouseEvent): void => {
        const s = stateRef.current;
        if (s.fenceDrawMode && !s.isPlaying) {
          ev.stopPropagation();
          s.onFinishFenceDraw?.();
          return;
        }
        if (!s.scene || !s.onTogglePropDoor) return;
        const hitPropId = pickVisiblePropId(ev as unknown as PointerEvent);
        if (!hitPropId) return;
        const hitProp = (s.scene.props ?? []).find((p) => p.id === hitPropId);
        if (hitProp && hasDoorPropType(hitProp.propType)) {
          ev.stopPropagation();
          s.onSelectProp?.(hitProp.id);
          s.onTogglePropDoor(hitProp.id);
        }
      };

      canvas.addEventListener("pointerdown", onPointerDownCapture, { capture: true });
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerup", finishActorDrag);
      canvas.addEventListener("pointercancel", finishActorDrag);
      canvas.addEventListener("dblclick", onDoubleClick);

      let lastLiveW = width;
      let lastLiveH = height;
      let lastLivePr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      let resizeRafId = 0;

      const applyLiveCanvasSize = (force = false): void => {
        const nextW = Math.max(160, container.clientWidth || 800);
        const nextH = Math.max(180, container.clientHeight || 450);
        const livePr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
        if (
          !force &&
          Math.abs(nextW - lastLiveW) < 1 &&
          Math.abs(nextH - lastLiveH) < 1 &&
          Math.abs(livePr - lastLivePr) < 0.01
        ) {
          return;
        }
        width = nextW;
        height = nextH;
        lastLiveW = nextW;
        lastLiveH = nextH;
        lastLivePr = livePr;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(livePr);
        renderer.setSize(width, height, false);
        composer.setPixelRatio(livePr);
        composer.setSize(width, height);
        dofPass.setSize(width, height);
        if (canvas.style.objectFit) {
          canvas.style.objectFit = "";
        }
      };

      const applyExportCanvasSize = (exportW: number, exportH: number): void => {
        width = Math.max(320, Math.round(exportW));
        height = Math.max(240, Math.round(exportH));
        lastLiveW = -1;
        lastLiveH = -1;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(1);
        renderer.setSize(width, height, false);
        composer.setPixelRatio(1);
        composer.setSize(width, height);
        dofPass.setSize(width, height);
        canvas.style.objectFit = "contain";
      };

      renderSizeControllerRef.current = {
        setExportSize: applyExportCanvasSize,
        restoreLiveSize: () => applyLiveCanvasSize(true),
        renderNow: () => {
          if (!disposed) renderFrame(performance.now());
        },
      };

      const handleResize = (): void => {
        if (disposed || recordingSessionRef.current) return;
        if (resizeRafId) return;
        resizeRafId = window.requestAnimationFrame(() => {
          resizeRafId = 0;
          if (disposed || recordingSessionRef.current) return;
          applyLiveCanvasSize();
        });
      };

      const handleWeaponBurstEvent = (ev: Event): void => {
        const customEv = ev as CustomEvent<{ propId?: string }>;
        const propId = customEv.detail?.propId;
        if (!propId) return;
        const tappedProp = stateRef.current.scene?.props?.find((p) => p.id === propId);
        if (!tappedProp || !isWeaponPropType(tappedProp.propType)) return;
        weaponTouchBurstUntil.set(propId, (performance.now() - clockBaseMs) * 0.001 + 0.9);
        const wNameKm =
          tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
        if (dragBadgeRef.current) {
          const badgeEl = dragBadgeRef.current;
          badgeEl.classList.remove("hidden");
          badgeEl.textContent = `សាកល្បង ${wNameKm} — បញ្ចេញចលនា & ភ្លើង!`;
          window.setTimeout(() => {
            if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
              badgeEl.classList.add("hidden");
              badgeEl.textContent = "";
            }
          }, 1500);
        }
      };

      const handleFireBurstEvent = (ev: Event): void => {
        const customEv = ev as CustomEvent<{ propId?: string }>;
        const propId = customEv.detail?.propId;
        if (!propId) return;
        const tappedProp = stateRef.current.scene?.props?.find((p) => p.id === propId);
        if (!tappedProp || !isFirePropType(tappedProp.propType)) return;
        fireFlareBurstUntil.set(propId, (performance.now() - clockBaseMs) * 0.001 + 1.15);
        const fNameKm =
          tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
        if (dragBadgeRef.current) {
          const badgeEl = dragBadgeRef.current;
          badgeEl.classList.remove("hidden");
          badgeEl.textContent = `ដុតបន្ថែម ${fNameKm} — ភ្លើងឆេះឡើងខ្លាំង!`;
          window.setTimeout(() => {
            if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
              badgeEl.classList.add("hidden");
              badgeEl.textContent = "";
            }
          }, 1600);
        }
      };

      const handleWaterBurstEvent = (ev: Event): void => {
        const customEv = ev as CustomEvent<{ propId?: string }>;
        const propId = customEv.detail?.propId;
        if (!propId) return;
        const tappedProp = stateRef.current.scene?.props?.find((p) => p.id === propId);
        if (!tappedProp || !isWaterPropType(tappedProp.propType)) return;
        waterSplashBurstUntil.set(propId, (performance.now() - clockBaseMs) * 0.001 + 1.35);
        const waNameKm =
          tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
        if (dragBadgeRef.current) {
          const badgeEl = dragBadgeRef.current;
          badgeEl.classList.remove("hidden");
          badgeEl.textContent = `បាញ់ទឹកខ្លាំង ${waNameKm} — ទឹកហូររស់រវើក!`;
          window.setTimeout(() => {
            if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
              badgeEl.classList.add("hidden");
              badgeEl.textContent = "";
            }
          }, 1600);
        }
      };

      const handleFarmBurstEvent = (ev: Event): void => {
        const customEv = ev as CustomEvent<{ propId?: string }>;
        const propId = customEv.detail?.propId;
        if (!propId) return;
        const tappedProp = stateRef.current.scene?.props?.find((p) => p.id === propId);
        if (!tappedProp || !isFarmPropType(tappedProp.propType)) return;
        farmWorkBurstUntil.set(propId, (performance.now() - clockBaseMs) * 0.001 + 1.45);
        const farmNameKm =
          tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
        if (dragBadgeRef.current) {
          const badgeEl = dragBadgeRef.current;
          badgeEl.classList.remove("hidden");
          badgeEl.textContent = `ប្រើប្រាស់ ${farmNameKm} — ដំណើរការរស់រវើក!`;
          window.setTimeout(() => {
            if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
              badgeEl.classList.add("hidden");
              badgeEl.textContent = "";
            }
          }, 1600);
        }
      };

      const handleConstructionBurstEvent = (ev: Event): void => {
        const customEv = ev as CustomEvent<{ propId?: string }>;
        const propId = customEv.detail?.propId;
        if (!propId) return;
        const tappedProp = stateRef.current.scene?.props?.find((p) => p.id === propId);
        if (!tappedProp || !isConstructionPropType(tappedProp.propType)) return;
        constructionWorkBurstUntil.set(propId, (performance.now() - clockBaseMs) * 0.001 + 1.5);
        const buildNameKm =
          tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
        if (dragBadgeRef.current) {
          const badgeEl = dragBadgeRef.current;
          badgeEl.classList.remove("hidden");
          badgeEl.textContent = `ប្រើប្រាស់ ${buildNameKm} — កំពុងសាងសង់រស់រវើក!`;
          window.setTimeout(() => {
            if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
              badgeEl.classList.add("hidden");
              badgeEl.textContent = "";
            }
          }, 1600);
        }
      };

      const handlePetBurstEvent = (ev: Event): void => {
        const customEv = ev as CustomEvent<{ propId?: string }>;
        const propId = customEv.detail?.propId;
        if (!propId) return;
        const tappedProp = stateRef.current.scene?.props?.find((p) => p.id === propId);
        if (!tappedProp || !isPetPropType(tappedProp.propType)) return;
        petPlayBurstUntil.set(propId, (performance.now() - clockBaseMs) * 0.001 + 2.2);
        const petNameKm =
          tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
        if (dragBadgeRef.current) {
          const badgeEl = dragBadgeRef.current;
          badgeEl.classList.remove("hidden");
          badgeEl.textContent = `អង្អែល & លេងជាមួយ ${petNameKm} — រស់រវើកណាស់!`;
          window.setTimeout(() => {
            if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
              badgeEl.classList.add("hidden");
              badgeEl.textContent = "";
            }
          }, 1600);
        }
      };

      const handleKhmerMusicBurstEvent = (ev: Event): void => {
        const customEv = ev as CustomEvent<{ propId?: string }>;
        const propId = customEv.detail?.propId;
        if (!propId) return;
        const tappedProp = stateRef.current.scene?.props?.find((p) => p.id === propId);
        if (!tappedProp || !isKhmerMusicPropType(tappedProp.propType)) return;
        khmerMusicBurstUntil.set(propId, (performance.now() - clockBaseMs) * 0.001 + 3.2);
        playKhmerInstrumentChime(
          getKhmerMusicSoundFamily(tappedProp.propType),
          Boolean(stateRef.current.isAudioMuted)
        );
        const instNameKm =
          tappedProp.labelKm || STORY3D_SCENE_PROP_CATALOG[tappedProp.propType].nameKm;
        if (dragBadgeRef.current) {
          const badgeEl = dragBadgeRef.current;
          badgeEl.classList.remove("hidden");
          badgeEl.textContent = `កំពុងប្រគំ ${instNameKm} — រាំលេងតាមភ្លេង!`;
          window.setTimeout(() => {
            if (!activePropDrag && !activeDrag && !activeGridDrag && dragBadgeRef.current === badgeEl) {
              badgeEl.classList.add("hidden");
              badgeEl.textContent = "";
            }
          }, 1900);
        }
      };

      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
      ro?.observe(container);
      window.addEventListener("resize", handleResize);
      window.addEventListener("story3d:weapon-burst", handleWeaponBurstEvent);
      window.addEventListener("story3d:fire-burst", handleFireBurstEvent);
      window.addEventListener("story3d:water-burst", handleWaterBurstEvent);
      window.addEventListener("story3d:farm-burst", handleFarmBurstEvent);
      window.addEventListener("story3d:construction-burst", handleConstructionBurstEvent);
      window.addEventListener("story3d:pet-burst", handlePetBurstEvent);
      window.addEventListener("story3d:khmer-music-burst", handleKhmerMusicBurstEvent);

      renderFrame(performance.now());
      scheduleNext();

      return () => {
        disposed = true;
        socialNeuralSpeech.dispose();
        socialAiDialogue.dispose();
        if (recordingSessionRef.current) {
          const active = recordingSessionRef.current;
          active.cancelled = true;
          try {
            if (active.recorder.state !== "inactive") active.recorder.stop();
          } catch {
            // ignore
          }
          active.stream.getTracks().forEach((t) => t.stop());
          recordingSessionRef.current = null;
        }
        renderSizeControllerRef.current = null;
        if (resizeRafId) {
          window.cancelAnimationFrame(resizeRafId);
          resizeRafId = 0;
        }
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(timeoutId);
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("story3d:weapon-burst", handleWeaponBurstEvent);
        window.removeEventListener("story3d:fire-burst", handleFireBurstEvent);
        window.removeEventListener("story3d:water-burst", handleWaterBurstEvent);
        window.removeEventListener("story3d:farm-burst", handleFarmBurstEvent);
        window.removeEventListener("story3d:construction-burst", handleConstructionBurstEvent);
        window.removeEventListener("story3d:pet-burst", handlePetBurstEvent);
        window.removeEventListener("story3d:khmer-music-burst", handleKhmerMusicBurstEvent);
        canvas.removeEventListener("pointerdown", onPointerDownCapture, { capture: true });
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerup", finishActorDrag);
        canvas.removeEventListener("pointercancel", finishActorDrag);
        canvas.removeEventListener("dblclick", onDoubleClick);
        canvas.removeEventListener("webglcontextlost", onWebglContextLost);
        canvas.removeEventListener("webglcontextrestored", onWebglContextRestored);
        controls.removeEventListener("start", onControlsStart);
        controls.removeEventListener("end", onControlsEnd);
        ro?.disconnect();
        controls.dispose();
        dofPass.dispose();
        composer.dispose();
        rigCache.forEach((entry) => {
          if (entry.kind === "doll") {
            entry.emotionRig.dispose();
          }
          entry.rig.dispose();
        });
        rigCache.clear();
        stageSet.dispose();
        heldFruitByActor.forEach((hf) => {
          hf.parent.remove(hf.group);
        });
        heldFruitByActor.clear();
        heldShopItemByActor.forEach((hs) => {
          hs.parent.remove(hs.group);
        });
        heldShopItemByActor.clear();
        heldMeatByActor.forEach((hm) => {
          hm.parent.remove(hm.group);
        });
        heldMeatByActor.clear();
        heldDiningByActor.forEach((hd) => {
          hd.parent.remove(hd.group);
        });
        heldDiningByActor.clear();
        propPool.dispose();
        propNodes.clear();
        weatherSystem.dispose();
        wadeRingGeo.dispose();
        for (let w = 0; w < wadeRipplePool.length; w += 1) {
          wadeRipplePool[w].matA.dispose();
          wadeRipplePool[w].matB.dispose();
        }
        selRingGeo.dispose();
        selRingMat.dispose();
        propSelRingGeo.dispose();
        propSelRingMat.dispose();
        fullGridGeo.dispose();
        fullGridMat.dispose();
        handleBarGeo.dispose();
        handleCornerGeo.dispose();
        handleRotGeo.dispose();
        handleHitGeo.dispose();
        handleRingGeo.dispose();
        stemGeo.dispose();
        handleHitMat.dispose();
        rotRingMat.dispose();
        gridHandles.forEach((h) => h.mat.dispose());
        crossLineGeo.dispose();
        crossLineMat.dispose();
        crossRingGeo.dispose();
        crossRingMat.dispose();
        fenceLineGeo.dispose();
        fenceLineMat.dispose();
        fenceCursorLineGeo.dispose();
        fenceCursorLineMat.dispose();
        fenceStakeGeo.dispose();
        fenceStakeCapGeo.dispose();
        fenceStakeMat.dispose();
        fenceStakeStartMat.dispose();
        fenceGhostBoxGeo.dispose();
        fenceGhostMat.dispose();
        fenceGhostGateMat.dispose();
        fenceGhostOutlineMat.dispose();
        fenceReticleGeo.dispose();
        fenceReticleMat.dispose();
        fenceCloseRingGeo.dispose();
        fenceCloseRingMat.dispose();
        fenceStakesGroup.clear();
        fenceGhostGroup.clear();
        envTarget?.dispose();
        renderer.dispose();
        canvasRef.current = null;
        if (canvas.parentElement === container) {
          container.removeChild(canvas);
        }
      };
    }, []);

    useEffect(() => {
      const id = window.requestAnimationFrame(() => {
        if (!recordingSessionRef.current) {
          renderSizeControllerRef.current?.restoreLiveSize();
        }
      });
      return () => window.cancelAnimationFrame(id);
    }, [videoFormatId, isCinemaMode]);

    const formatAspect =
      videoFormatId === "tiktok"
        ? { w: 9, h: 16 }
        : videoFormatId === "facebook"
          ? { w: 1, h: 1 }
          : videoFormatId === "ig"
            ? { w: 4, h: 5 }
            : { w: 16, h: 9 };

    const stageViewportNode = (
      <div
        ref={containerRef}
        data-testid="story3d-viewport"
        data-scene-id={scene?.id ?? ""}
        data-actor-count={String(scene?.actors.length ?? 0)}
        data-playing={isPlaying ? "1" : "0"}
        data-camera-preset={scene?.cameraPreset ?? ""}
        data-background={scene?.backgroundId ?? ""}
        data-emotion-lighting={scene?.useEmotionLighting ? "1" : "0"}
        data-sun-azimuth={resolvedLighting ? String(resolvedLighting.sunAzimuthDeg) : ""}
        data-sun-elevation={resolvedLighting ? String(resolvedLighting.sunElevationDeg) : ""}
        data-fog-density={resolvedLighting ? resolvedLighting.fogDensity.toFixed(3) : ""}
        data-weather={activeWeatherTag}
        data-weather-enum={weatherMoodLink?.weather ?? "clear"}
        data-weather-link={weatherMoodLinked ? "1" : "0"}
        data-lighting-preset={weatherMoodLink?.lightingPresetId ?? "default"}
        data-cinema={isCinemaMode ? "1" : "0"}
        data-cinematic-pan={cinematicPan ? "1" : "0"}
        data-transition-style={activeTransitionStyle}
        data-camera-transition-style={activeIsCameraFlow ? "1" : "0"}
        data-video-format={videoFormatId}
        data-snap-enabled={snapEnabled ? "1" : "0"}
        data-grid-always={resolvedGrid.enabled ? "1" : "0"}
        data-grid-size={`${(resolvedGrid.halfWidthX * 2).toFixed(1)}x${(resolvedGrid.halfDepthZ * 2).toFixed(1)}`}
        data-grid-rot={String(Math.round(resolvedGrid.rotationDeg))}
        data-fence-draw={fenceDrawMode ? "1" : "0"}
        data-fence-points={String(fenceDrawPoints?.length ?? 0)}
        className={
          isCinemaMode
            ? "fixed inset-0 z-[90] w-screen h-screen rounded-none overflow-hidden bg-[#090c14]"
            : `relative rounded-xl overflow-hidden bg-[#090c14] ${
                videoFormatId === "youtube"
                  ? "border border-white/15 shadow-[0_18px_48px_rgba(0,0,0,0.55)]"
                  : "border border-amber-300/35 shadow-[0_18px_48px_rgba(0,0,0,0.65)]"
              }`
        }
        style={
          isCinemaMode
            ? undefined
            : {
                width: `min(100%, calc(100cqh * ${formatAspect.w} / ${formatAspect.h}))`,
                height: `min(100%, calc(100cqw * ${formatAspect.h} / ${formatAspect.w}))`,
              }
        }
      >
        {/* Live imperative drag coordinate badge (zero React re-renders while dragging) */}
        <div
          ref={dragBadgeRef}
          data-testid="story3d-drag-badge"
          className="hidden pointer-events-none absolute top-11 right-3 z-30 px-2.5 py-1 rounded-md bg-[#0B0E14]/90 border border-amber-300/60 font-mono text-[10.5px] font-semibold text-amber-100"
        />
        {/* Projected 3D floating Khmer greeting & conversation bubbles */}
        <div
          ref={socialBubblesLayerRef}
          data-testid="story3d-social-bubbles"
          className="pointer-events-none absolute inset-0 overflow-hidden z-20"
        />
        {/* Projected 3D floating Khmer greeting tags for pets recognizing people/owners */}
        <div
          ref={petBadgesLayerRef}
          data-testid="story3d-pet-badges"
          className="pointer-events-none absolute inset-0 overflow-hidden z-20"
        />
        {/* Multi-style animated scene transition overlay */}
        <Story3DTransitionOverlay
          styleId={activeTransitionStyle}
          phase={effectiveTransitionPhase}
        />

        {/* Top scene badge + cinema toggle */}
        {scene && (
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-30 pointer-events-none">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#0B0E14]/82 border border-white/15 text-[11px] text-white">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: bgMeta?.accentSwatch ?? "#f59e0b" }}
              />
              <span className="font-semibold">
                ឈុត {sceneIndex + 1}/{totalScenes}
              </span>
              <span className="text-slate-300 truncate max-w-[260px]">{scene.titleKm}</span>
            </div>
            <div className="flex items-center gap-1.5">
              {freeOrbit && !isPlaying && (
                <div className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-300/40 text-[10px] font-semibold text-amber-100">
                  អូសម៉ៅដើម្បីបង្វិលកាមេរ៉ា 3D
                </div>
              )}
              {cinematicPan && !freeOrbit && (
                <div className="px-2 py-0.5 rounded-md bg-cyan-500/20 border border-cyan-300/45 text-[10px] font-semibold text-cyan-100">
                  កំពុង Pan កាមេរ៉ាភាពយន្ត
                </div>
              )}
              {onToggleCinema && (
                <button
                  type="button"
                  data-testid="story3d-cinema-toggle"
                  onClick={onToggleCinema}
                  aria-label={isCinemaMode ? "ចេញពីពេញអេក្រង់" : "បើកពេញអេក្រង់"}
                  title={isCinemaMode ? "ចេញពីពេញអេក្រង់ (Esc)" : "បើកពេញអេក្រង់"}
                  className="pointer-events-auto inline-flex items-center justify-center w-7 h-7 rounded-md bg-[#0B0E14]/80 border border-white/20 text-slate-100 hover:bg-amber-500/25 hover:border-amber-300/60 transition cursor-pointer"
                >
                  {isCinemaMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Subtle static cinema lens / dialogue camera / wildlife focus readout */}
        {scene &&
          (resolvedFocusInfo.resolvedKind !== "none" ||
            activeDialogueCam.mode !== "off" ||
            dofPreviewOpt.active) && (
            <div
              data-testid="story3d-lens-badge"
              className="pointer-events-none absolute top-11 left-3 z-20 inline-flex items-center gap-2 px-2 py-0.5 rounded bg-[#0B0E14]/82 border border-amber-300/30 text-[10px] text-amber-100"
            >
              {resolvedFocusInfo.resolvedKind !== "none" && (
                <span className="font-semibold text-amber-200">
                  ផ្ដោត: {resolvedFocusInfo.labelKm}
                  {resolvedFocusInfo.phaseLabelKm ? ` · ${resolvedFocusInfo.phaseLabelKm}` : ""}
                </span>
              )}
              {resolvedFocusInfo.resolvedKind === "none" && activeDialogueCam.mode !== "off" && (
                <span className="font-semibold text-emerald-200">
                  ប្លង់សន្ទនា: {STORY3D_DIALOGUE_CAMERA_CATALOG[activeDialogueCam.mode].labelKm}
                </span>
              )}
              {dofPreviewOpt.active && (
                <span className="font-mono text-sky-200 border-l border-white/15 pl-1.5">
                  DoF {dofPreviewOpt.fStopLabel} · {dofPreviewOpt.focusDistance.toFixed(1)}m
                </span>
              )}
            </div>
          )}

        {/* Subtle interactive hint bottom-right when paused (hidden when Social Life bottom subtitle is active) */}
        {!isPlaying && !freeOrbit && onSelectActor && !scene?.socialLife && (
          <div className="pointer-events-none hidden sm:block absolute bottom-3 right-3 z-10 px-2 py-0.5 rounded bg-[#0B0E14]/65 border border-white/10 text-[9.5px] text-slate-300">
            អូសតួអង្គប្តូរទីតាំង · ផ្ទៃទទេបង្វិលកាមេរ៉ា
          </div>
        )}

        {/* Floating Comic Speech Cloud above the speaking character's head (single word only; bottom bar disabled) */}
        {showSubtitles && scene?.subtitleText.trim() && (
          <div
            ref={speakerCloudRef}
            data-testid="story3d-speaker-cloud"
            className="pointer-events-none hidden speech-cloud-root z-20 max-w-[min(320px,80%)]"
          >
            <div className="speech-cloud-shell speech-cloud-shell--main px-5 py-2">
              <span className="speech-cloud-puff speech-cloud-puff-lg-l" />
              <span className="speech-cloud-puff speech-cloud-puff-lg-c" />
              <span className="speech-cloud-puff speech-cloud-puff-lg-r" />
              <span className="speech-cloud-puff-cover" />
              <div className="speech-cloud-content flex items-center justify-center text-center">
                <div
                  ref={speakerCloudTextRef}
                  className="text-[15px] sm:text-[16px] font-bold leading-[1.45] whitespace-nowrap tracking-[0.01em]"
                />
              </div>
              <svg
                ref={speakerCloudTailRef}
                width="28"
                height="20"
                viewBox="0 0 28 20"
                aria-hidden="true"
                className="speech-cloud-tail"
              >
                <path
                  d="M2,0 Q11,7 14,19 Q17,7 26,0 Z"
                  style={{ fill: "var(--bubble-tail-fill, #0b0f17)" }}
                />
                <path
                  d="M2.5,0.5 Q11,7 14,18.2 Q17,7 25.5,0.5"
                  fill="none"
                  style={{ stroke: "var(--bubble-border, rgba(251, 191, 36, 0.38))" }}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    );

    return (
      <div
        className={
          isCinemaMode
            ? "contents"
            : "w-full h-full flex items-center justify-center overflow-hidden"
        }
        style={isCinemaMode ? undefined : { containerType: "size" }}
      >
        {stageViewportNode}
      </div>
    );
  }
);

Story3DViewport.displayName = "Story3DViewport";
