import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Bike,
  BookmarkPlus,
  BookOpen,
  Camera,
  CarFront,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Film,
  FolderOpen,
  Layers,
  LayoutGrid,
  Loader2,
  Lock,
  MapPin,
  MessageCircle,
  Mic,
  Move3d,
  MoveHorizontal,
  Music,
  Pause,
  PawPrint,
  PencilRuler,
  Plane,
  Play,
  Plus,
  RotateCcw,
  Sailboat,
  ScanText,
  Search,
  Send,
  Shield,
  Sparkles,
  Square,
  Subtitles,
  Sun,
  Trash2,
  Trees,
  Unlock,
  Upload,
  UserPlus,
  Users,
  Video,
  Volume2,
  VolumeX,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import { Story3DViewport, type Story3DViewportHandle } from "./Story3DViewport";
import {
  DEFAULT_SOCIAL_LIVE_VOICE_ENGINE,
  SOCIAL_LIVE_VOICE_ENGINE_STORAGE_KEY,
  parseSocialLiveVoiceEngine,
  type SocialLiveVoiceEngine,
} from "../utils/story3dSocialNeuralSpeech";
import { Story3DPropsPanel } from "./Story3DPropsPanel";
import { PromptAssemblerModal } from "./PromptAssemblerModal";
import { StoryScriptScannerModal } from "./StoryScriptScannerModal";
import { StoryAiGeneratorModal } from "./StoryAiGeneratorModal";
import { KhmerLiteracyGuideModal } from "./KhmerLiteracyGuideModal";
import {
  FloatingAssistiveTouch,
  type Story3DTouchItemId,
} from "./FloatingAssistiveTouch";
import {
  STORY3D_CAMERA_TRANSITIONS,
  STORY3D_CLASSIC_TRANSITIONS,
  STORY3D_GRAPHIC_TRANSITIONS,
  STORY3D_TRANSITION_CATALOG,
  STORY3D_TRANSITION_STORAGE_KEY,
  isClassicSmoothTransition,
  isContinuousCameraTransition,
  normalizeTransitionStyle,
  resolveEffectiveTransitionStyle,
  type Story3DTransitionStyleId,
} from "../utils/story3dTransitions";
import {
  ViewportClampedPopover,
  isInsideViewportPopover,
} from "./ViewportClampedPopover";
import { SpeechBubbleStylePicker } from "./SpeechBubbleStylePicker";
import { getSpeechBubbleStyleOption } from "../utils/speechBubbleStyles";
import { KhmerQuizOverlay } from "./KhmerQuizOverlay";
import {
  STORY3D_BACKGROUND_CATEGORIES,
  filterAndGroupBackgrounds,
  getBackgroundCategory,
  getBackgroundLocationKm,
  type Story3DBackgroundCategoryId,
} from "../utils/story3dBackgroundCategories";
import {
  Story3DVoiceEnginePanel,
  formatStory3DEngineBadge,
  getStory3DEngineShortLabel,
} from "./Story3DVoiceEnginePanel";
import type {
  DubEngine,
  GeminiTtsModelChoice,
  NeuralVoiceGenderMode,
} from "../types/drama";
import {
  STORY3D_SCENE_PROP_CATALOG,
  applyScenePropUpdateSafe,
  clampPropXZ,
  countLockedSceneProps,
  createStory3DSceneProp,
  duplicateStory3DSceneProp,
  filterLockedSceneProps,
  getDiningSpec,
  getFruitTreeSpec,
  getHouseSpec,
  getMeatSpec,
  getShopSpec,
  pushOutOfCustomProps,
  type Story3DSceneProp,
  type Story3DScenePropType,
} from "../utils/story3dSceneProps";
import {
  FENCE_LINE_PROP_TYPES,
  GATE_LINE_PROP_TYPES,
  appendFenceLinePoint,
  buildFencePropsFromLine,
  computeFenceLineStats,
  makeRectangleFencePoints,
  type FenceLinePoint,
  type Story3DFenceLineType,
  type Story3DGateLineType,
} from "../utils/story3dFenceLine";
import {
  applyCustomScenePresetToScene,
  buildCustomPresetFilename,
  buildCustomScenePreset,
  deleteCustomScenePreset,
  exportCustomScenePresetJson,
  loadCustomScenePresets,
  saveCustomScenePreset,
  type Story3DCustomScenePreset,
} from "../utils/story3dScenePresets";
import {
  DOLL_CHARACTER_CATALOG,
  DOLL_CHINESE_IDS,
  DOLL_CHINESE_LIFE_IDS,
  DOLL_CHINESE_FEMALE_LIFE_IDS,
  DOLL_KHMER_FEMALE_LIFE_IDS,
  DOLL_KHMER_MALE_LIFE_IDS,
  DOLL_EMOTIONS,
  DOLL_EMOTION_CATALOG,
  DOLL_INDIAN_IDS,
  DOLL_INDIAN_MALE_LIFE_IDS,
  DOLL_INDIAN_FEMALE_LIFE_IDS,
  DOLL_THAI_MALE_LIFE_IDS,
  DOLL_THAI_FEMALE_LIFE_IDS,
  DOLL_VIETNAMESE_MALE_LIFE_IDS,
  DOLL_VIETNAMESE_FEMALE_LIFE_IDS,
  DOLL_FILIPINO_MALE_LIFE_IDS,
  DOLL_FILIPINO_FEMALE_LIFE_IDS,
  DOLL_MALAYSIAN_MALE_LIFE_IDS,
  DOLL_MALAYSIAN_FEMALE_LIFE_IDS,
  DOLL_ENGLISH_MALE_LIFE_IDS,
  DOLL_ENGLISH_FEMALE_LIFE_IDS,
  DOLL_FRENCH_MALE_LIFE_IDS,
  DOLL_FRENCH_FEMALE_LIFE_IDS,
  DOLL_RUSSIAN_MALE_LIFE_IDS,
  DOLL_RUSSIAN_FEMALE_LIFE_IDS,
  DOLL_AMERICAN_MALE_LIFE_IDS,
  DOLL_AMERICAN_FEMALE_LIFE_IDS,
  DOLL_MONGOLIAN_MALE_LIFE_IDS,
  DOLL_MONGOLIAN_FEMALE_LIFE_IDS,
  DOLL_JAPANESE_IDS,
  DOLL_JAPANESE_MALE_LIFE_IDS,
  DOLL_JAPANESE_FEMALE_LIFE_IDS,
  DOLL_KOREAN_MALE_LIFE_IDS,
  DOLL_KOREAN_FEMALE_LIFE_IDS,
  DOLL_MYTHIC_IDS,
  DOLL_PEOPLE_IDS,
  EMOTION_GROUPS,
  EMOTION_GROUP_CATALOG,
  buildCombinedEmotionPrompt,
  getEmotionsByGroup,
  normalizeDollEmotion,
  type DollEmotion,
  type EmotionGroup,
} from "../utils/roamingDollState";
import {
  STORY3D_WILDLIFE_CATALOG,
  STORY3D_WILDLIFE_IDS,
  getStory3DCharacterMeta,
  isStory3DWildlifeCharacterId,
  type Story3DCharacterId,
} from "../utils/story3dWildlife";
import {
  STORY3D_AIRCRAFT_IDS,
  STORY3D_CAR_IDS,
  STORY3D_MILITARY_IDS,
  STORY3D_RIDE_IDS,
  STORY3D_VEHICLE_CATALOG,
  STORY3D_VEHICLE_IDS,
  isStory3DVehicleCharacterId,
  type Story3DVehicleCharacterId,
} from "../utils/story3dVehicles";
import {
  STORY3D_ACTIONS,
  STORY3D_ACTION_CATALOG,
  STORY3D_BACKGROUNDS,
  STORY3D_BACKGROUND_CATALOG,
  STORY3D_CAMERA_CATALOG,
  STORY3D_CAMERA_FRAMINGS,
  STORY3D_CAMERA_FRAMING_CATALOG,
  STORY3D_CAMERA_PRESETS,
  STORY3D_REACTION_ARCS,
  STORY3D_REACTION_ARC_CATALOG,
  STORY3D_TEMPLATES,
  computeStoryTotalDuration,
  createBlankStory3DScene,
  createDefaultStory3DProject,
  createStory3DActor,
  createStory3DFromTemplate,
  exportAllScenesPrompts,
  exportScenePrompt,
  exportStorySrt,
  formatStoryTime,
  loadSavedStory3DProject,
  resolveSceneAtTime,
  saveStory3DProject,
  type Story3DAction,
  type Story3DActor,
  type Story3DBackgroundId,
  type Story3DCameraFraming,
  type Story3DCameraPreset,
  type Story3DLightingSettings,
  type Story3DProject,
  type Story3DReactionArc,
  type Story3DScene,
  type Story3DTemplateId,
} from "../utils/story3dState";
import { copyTextSafely } from "../utils/safeClipboard";
import { CONVERSATIONAL_HOOK_SUFFIXES_KM } from "../utils/story3dSocialLife";
import { getCharacterBrainProfile } from "../utils/story3dCharacterBrains";
import { buildActorNearbyPerceptionFromScene } from "../utils/story3dObjectPerception";
import { getStageObstacles } from "../utils/story3dStageTerrain";
import {
  buildSmartActorsForBackground,
  formatSmartCastSummaryKm,
  getSmartSocialCastSpec,
} from "../utils/story3dSmartSocialCast";
import { Story3DBgmMixer } from "./Story3DBgmMixer";
import { Story3DDialogueBrainPanel } from "./Story3DDialogueBrainPanel";
import { Story3DSiteExtractorModal } from "./Story3DSiteExtractorModal";
import { Story3DLightingPanel } from "./Story3DLightingPanel";
import { Story3DWeatherPanel } from "./Story3DWeatherPanel";
import { Story3DScenePropAnalyzerPanel } from "./Story3DScenePropAnalyzerPanel";
import {
  analyzeProjectSceneProps,
  analyzeSceneStoryProps,
  applyAutoPropsToScene,
} from "../utils/story3dScenePropAnalyzer";
import {
  isWeatherMoodLinkEnabled,
  resolveWeatherMoodLink,
  type Story3DWeatherSettings,
  type WeatherMoodLinkSpec,
} from "../utils/story3dWeather";
import { Story3DCameraDofBar } from "./Story3DCameraDofBar";
import {
  DEFAULT_STORY3D_DIALOGUE_CAMERA,
  normalizeDialogueCameraSettings,
} from "../utils/story3dDialogueCamera";
import { Story3DStageDragBar } from "./Story3DStageDragBar";
import {
  Story3DProjectIOModal,
  type Story3DProjectIOTab,
} from "./Story3DProjectIOModal";
import { Story3DWebmExportModal } from "./Story3DWebmExportModal";
import { Story3DActorNavPanel } from "./Story3DActorNavPanel";
import {
  Story3DCarBoardingPanel,
  type ManualCarDoorState,
} from "./Story3DCarBoardingPanel";
import {
  pickFirstAvailableSeat,
  type Story3DCarDoorMode,
  type Story3DCarSeatRole,
  type Story3DRidingGesture,
} from "../utils/story3dCarBoarding";
import {
  DEFAULT_STORY3D_WEBM_CONFIG,
  STORY3D_STAGE_FORMAT_PRESETS,
  STORY3D_WEBM_RESOLUTION_PRESETS,
  buildStory3DVideoFilename,
  computeWebmTargetDurationSec,
  formatWebmByteSize,
  isStory3DStageFormatId,
  resolveStageFormatFromWebmPreset,
  type Story3DStageFormatId,
  type Story3DWebmExportConfig,
} from "../utils/story3dWebmExport";
import { convertRecordedVideoToMp4 } from "../utils/story3dMp4Export";
import {
  mergeImportedScenes,
  type Story3DExportScope,
  type Story3DImportMode,
} from "../utils/story3dProjectIO";
import {
  DEFAULT_STORY3D_DOF,
  DEFAULT_STORY3D_ORBIT,
  findDeerAndElephantActors,
  normalizeDofSettings,
  normalizeOrbitSettings,
} from "../utils/story3dCamera";
import {
  applySnapshotToScene,
  areSnapshotsEqual,
  captureScenePositionSnapshot,
  createInitialSceneHistory,
  pushScenePositionHistory,
  redoScenePosition,
  resetScenePositionHistory,
  undoScenePosition,
  type ScenePositionSnapshot,
  type StagePositionHistoryMap,
} from "../utils/story3dStageDrag";
import {
  DEFAULT_STORY3D_GRID_SETTINGS,
  clampAndSnapWorldXZInGrid,
  computeGridWorldEnvelope,
  loadSavedGridSettings,
  normalizeGridRotationDeg,
  normalizeGridSettings,
  saveGridSettings,
  type Story3DGridSettings,
} from "../utils/story3dGrid";
import {
  STORY3D_BGM_LIBRARY,
  Story3DBgmEngine,
  normalizeSceneAudio,
  playKhmerInstrumentChime,
  type Story3DBgmTrackId,
  type Story3DSceneAudio,
} from "../utils/story3dAudio";
import { buildKhmerEnsembleLayout } from "../utils/story3dMusicDance";
import type { ApsaraVoice } from "../data/apsaraCatalog";
import type { DramaCue } from "../types/drama";
import {
  buildDramaCuesFromStory3D,
  buildStory3DDialogueCue,
  clampDialogueVolume,
  cleanSpokenDialogueText,
  computeBgmDuckingFactor,
  computeFittedSceneDuration,
  hasNonDialogueSymbols,
  resolveFamilyComedyApsaraVoiceProfile,
  resolveSceneSpeakerActor,
  resolveSceneVoiceId,
  stripDialogueSymbolsLive,
  type GeneratedSceneVoiceClip,
} from "../utils/story3dDialogueAudio";
import {
  DOLL_COUNTRY_CATALOG,
  getStory3DCharacterCategoryCounts,
  matchesDollSearch,
  type CharacterFilterId,
} from "../utils/characterCountryFilter";

import {
  WILDLIFE_CAMBODIA_LOCATIONS,
  WILDLIFE_LENS_MODIFIERS,
  WILDLIFE_MOOD_CATALOG,
  WILDLIFE_MOOD_IDS,
  WILDLIFE_MOTION_MODIFIERS,
  buildEnhancedWildlifePrompt,
  formatAllWildlifePromptsText,
  type WildlifeMoodId,
} from "../utils/wildlifePromptCatalog";
import {
  KHMER_STORY_PROMPT_CATALOG,
  KHMER_STORY_PROMPT_IDS,
  formatAllKhmerStoryPromptsText,
  type KhmerStoryPromptId,
} from "../utils/khmerStoryPromptCatalog";

type InspectorTab = "scene" | "actors" | "props" | "audio";

export interface Story3DSynthesisResult {
  ok: boolean;
  audioDataUrl?: string;
  audioBase64?: string;
  durationSec?: number;
  engineUsed?: string;
  error?: string;
}

export interface Story3DStudioProps {
  voices?: readonly ApsaraVoice[];
  activeEngine?: DubEngine;
  activeEngineLabel?: string;
  onChangeEngine?: (engine: DubEngine) => void;
  neuralGenderMode?: NeuralVoiceGenderMode;
  onChangeNeuralGenderMode?: (mode: NeuralVoiceGenderMode) => void;
  neuralSteadyStyle?: boolean;
  onToggleNeuralSteadyStyle?: () => void;
  geminiTtsModel?: GeminiTtsModelChoice;
  onChangeGeminiTtsModel?: (model: GeminiTtsModelChoice) => void;
  mmsTtsReady?: boolean;
  mmsTtsLoading?: boolean;
  onWarmMmsTts?: () => void;
  khmerTtsV3Ready?: boolean;
  khmerTtsV3Loading?: boolean;
  onWarmKhmerTtsV3?: () => void;
  voxCpm2Connected?: boolean;
  isSyncingVoxCpm2?: boolean;
  onSyncVoxCpm2?: () => void;
  onSynthesizeDialogue?: (
    cue: DramaCue,
    signal?: AbortSignal,
    overrideEngine?: DubEngine
  ) => Promise<Story3DSynthesisResult>;
  onSyncToStudio?: (cues: DramaCue[]) => void;
  onRegisterBatchAction?: (
    fn: (() => Promise<void>) | null,
    meta: { count: number; isBusy: boolean }
  ) => void;
}

function getSceneStartTime(scenes: readonly Story3DScene[], targetIndex: number): number {
  let sum = 0;
  for (let i = 0; i < targetIndex && i < scenes.length; i += 1) {
    sum += Math.max(1, scenes[i].durationSec);
  }
  return sum;
}

export const Story3DStudio: React.FC<Story3DStudioProps> = ({
  voices = [],
  activeEngine = "auto",
  activeEngineLabel = "ApsaraVox",
  onChangeEngine,
  neuralGenderMode = "mixed",
  onChangeNeuralGenderMode,
  neuralSteadyStyle = true,
  onToggleNeuralSteadyStyle,
  geminiTtsModel = "auto",
  onChangeGeminiTtsModel,
  mmsTtsReady = false,
  mmsTtsLoading = false,
  onWarmMmsTts,
  khmerTtsV3Ready = false,
  khmerTtsV3Loading = false,
  onWarmKhmerTtsV3,
  voxCpm2Connected = false,
  isSyncingVoxCpm2 = false,
  onSyncVoxCpm2,
  onSynthesizeDialogue,
  onSyncToStudio,
  onRegisterBatchAction,
}) => {
  const [localEngine, setLocalEngine] = useState<DubEngine>(activeEngine);
  const currentEngine: DubEngine = onChangeEngine ? activeEngine : localEngine;
  const handleSelectEngine = useCallback(
    (eng: DubEngine) => {
      if (onChangeEngine) {
        onChangeEngine(eng);
      } else {
        setLocalEngine(eng);
      }
    },
    [onChangeEngine]
  );
  const displayEngineLabel = onChangeEngine
    ? activeEngineLabel || getStory3DEngineShortLabel(currentEngine)
    : getStory3DEngineShortLabel(currentEngine);
  const [project, setProject] = useState<Story3DProject>(() => {
    const loaded = loadSavedStory3DProject();
    return {
      ...loaded,
      scenes: loaded.scenes.map((sc) => ({
        ...sc,
        subtitleText: cleanSpokenDialogueText(sc.subtitleText),
      })),
    };
  });
  const projectRef = useRef(project);
  projectRef.current = project;
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [freeOrbit, setFreeOrbit] = useState(false);
  const [cinematicPan, setCinematicPan] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem("apsara_story3d_cinematic_pan_v1") === "1";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem("apsara_story3d_cinematic_pan_v1", cinematicPan ? "1" : "0");
    } catch {
      // ignore storage errors
    }
  }, [cinematicPan]);
  const [transitionStyle, setTransitionStyle] = useState<Story3DTransitionStyleId>(() => {
    try {
      const saved = window.localStorage.getItem(STORY3D_TRANSITION_STORAGE_KEY);
      return normalizeTransitionStyle(saved);
    } catch {
      return "auto_variety";
    }
  });
  useEffect(() => {
    try {
      window.localStorage.setItem(STORY3D_TRANSITION_STORAGE_KEY, transitionStyle);
    } catch {
      // ignore storage errors
    }
  }, [transitionStyle]);
  const [showTransitionPicker, setShowTransitionPicker] = useState(false);
  const transitionPickerAnchorRef = useRef<HTMLDivElement | null>(null);
  const [transitionPreviewNonce, setTransitionPreviewNonce] = useState(0);
  useEffect(() => {
    if (!showTransitionPicker) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (
        target instanceof Node &&
        transitionPickerAnchorRef.current?.contains(target)
      ) {
        return;
      }
      if (isInsideViewportPopover(target)) return;
      setShowTransitionPicker(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [showTransitionPicker]);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem("apsara_story3d_show_subtitles_v1");
      if (saved === "0" || saved === "false") return false;
    } catch {
      // ignore storage errors
    }
    return true;
  });
  const [showBubbleStylePicker, setShowBubbleStylePicker] = useState(false);
  const bubbleStyleAnchorRef = useRef<HTMLDivElement | null>(null);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("scene");
  const [emotionPromptTab, setEmotionPromptTab] = useState<"human" | "wildlife" | "khmer_story">(
    "human"
  );
  const [emotionGroupFilter, setEmotionGroupFilter] = useState<EmotionGroup | "all">("all");
  const [selectedWildlifeId, setSelectedWildlifeId] = useState<WildlifeMoodId>("peaceful");
  const [selectedKhmerStoryId, setSelectedKhmerStoryId] =
    useState<KhmerStoryPromptId>("joyful_kite");
  const [wildlifeLensIds, setWildlifeLensIds] = useState<string[]>([]);
  const [wildlifeMotionIds, setWildlifeMotionIds] = useState<string[]>([]);
  const [wildlifeCambodiaLocId, setWildlifeCambodiaLocId] = useState<string | null>(null);
  const [wildlifeIncludeSound, setWildlifeIncludeSound] = useState(false);
  const [selectedActorId, setSelectedActorId] = useState<string | null>(() => {
    const initial = loadSavedStory3DProject();
    return initial.scenes[0]?.actors.find((a) => a.isSpeaking)?.id ?? initial.scenes[0]?.actors[0]?.id ?? null;
  });
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);
  const [showAddActorPicker, setShowAddActorPicker] = useState(false);
  const [actorCountryFilter, setActorCountryFilter] = useState<CharacterFilterId>("all");
  const [actorSearchQuery, setActorSearchQuery] = useState("");
  const actorCategoryCounts = useMemo(() => getStory3DCharacterCategoryCounts(), []);
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const toolsMenuAnchorRef = useRef<HTMLButtonElement | null>(null);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [showLiteracyGuide, setShowLiteracyGuide] = useState(false);
  const [bgCategoryFilter, setBgCategoryFilter] = useState<"all" | Story3DBackgroundCategoryId>("all");
  const [bgSearchQuery, setBgSearchQuery] = useState("");
  const groupedBackgroundSections = useMemo(
    () => filterAndGroupBackgrounds(bgCategoryFilter, bgSearchQuery),
    [bgCategoryFilter, bgSearchQuery]
  );
  const [quizOverlay, setQuizOverlay] = useState<{ open: boolean; startIdx: number }>({
    open: false,
    startIdx: 0,
  });
  const [showPresetPopover, setShowPresetPopover] = useState(false);
  const closeToolsMenu = useCallback(() => {
    setShowToolsMenu(false);
    setShowTemplatePicker(false);
    setShowPresetPopover(false);
  }, []);
  useEffect(() => {
    if (!showToolsMenu) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target;
      if (
        toolsMenuAnchorRef.current &&
        target instanceof Node &&
        toolsMenuAnchorRef.current.contains(target)
      ) {
        return;
      }
      if (isInsideViewportPopover(target)) return;
      closeToolsMenu();
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [showToolsMenu, closeToolsMenu]);
  const [customPresets, setCustomPresets] = useState<Story3DCustomScenePreset[]>(() =>
    loadCustomScenePresets()
  );
  const [presetNameDraft, setPresetNameDraft] = useState("");
  const [isCinemaMode, setIsCinemaMode] = useState(false);
  const [cinemaInspectorTab, setCinemaInspectorTab] = useState<InspectorTab | null>(null);
  useEffect(() => {
    if (!isCinemaMode) setCinemaInspectorTab(null);
  }, [isCinemaMode]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [globalAudioMuted, setGlobalAudioMuted] = useState(false);
  const [socialNeuralVoiceEnabled, setSocialNeuralVoiceEnabled] = useState(true);
  const [socialLiveVoiceEngine, setSocialLiveVoiceEngine] = useState<SocialLiveVoiceEngine>(() => {
    try {
      return parseSocialLiveVoiceEngine(
        window.localStorage.getItem(SOCIAL_LIVE_VOICE_ENGINE_STORAGE_KEY)
      );
    } catch {
      return DEFAULT_SOCIAL_LIVE_VOICE_ENGINE;
    }
  });
  const [socialSpeakCharacterName, setSocialSpeakCharacterName] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem("story3d.socialSpeakCharacterName");
      return saved === "false" ? false : true;
    } catch {
      return true;
    }
  });
  const [previewingTrackId, setPreviewingTrackId] = useState<Story3DBgmTrackId | null>(null);
  const [clipsByScene, setClipsByScene] = useState<Record<string, GeneratedSceneVoiceClip>>({});
  const [synthesizingSceneIds, setSynthesizingSceneIds] = useState<Record<string, boolean>>({});
  const [isBatchVoiceBusy, setIsBatchVoiceBusy] = useState(false);
  const [previewingVoiceSceneId, setPreviewingVoiceSceneId] = useState<string | null>(null);
  const [isDialogueSpeaking, setIsDialogueSpeaking] = useState(false);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [gridSettings, setGridSettings] = useState<Story3DGridSettings>(() =>
    loadSavedGridSettings()
  );
  const [gridSpinCmd, setGridSpinCmd] = useState<{
    id: number;
    deltaDeg: 180 | 360;
  } | null>(null);
  const [manualDoorsByCar, setManualDoorsByCar] = useState<
    Record<string, ManualCarDoorState>
  >({});
  const [positionHistory, setPositionHistory] = useState<StagePositionHistoryMap>({});
  const [fenceDrawMode, setFenceDrawMode] = useState(false);
  const [fenceDrawPoints, setFenceDrawPoints] = useState<FenceLinePoint[]>([]);
  const [fenceDrawClosed, setFenceDrawClosed] = useState(false);
  const [fenceDrawFenceType, setFenceDrawFenceType] =
    useState<Story3DFenceLineType>("fence_khmer_wood");
  const [fenceDrawGateType, setFenceDrawGateType] =
    useState<Story3DGateLineType | "none">("none");
  const [fenceDrawScale, setFenceDrawScale] = useState(1);
  const [lastBuiltFenceCount, setLastBuiltFenceCount] = useState(0);
  const lastBuiltFenceIdsRef = useRef<string[]>([]);
  const [projectIOModal, setProjectIOModal] = useState<{
    open: boolean;
    tab: Story3DProjectIOTab;
  }>({ open: false, tab: "export" });
  const [webmModalOpen, setWebmModalOpen] = useState(false);
  const [promptAssemblerOpen, setPromptAssemblerOpen] = useState(false);
  const [storyScannerOpen, setStoryScannerOpen] = useState(false);
  const [siteExtractorOpen, setSiteExtractorOpen] = useState(false);
  const [aiStoryOpen, setAiStoryOpen] = useState(false);
  const [scannerPrefill, setScannerPrefill] = useState<{
    text: string;
    filename: string;
  } | null>(null);
  const [stageFormatId, setStageFormatId] = useState<Story3DStageFormatId>(() => {
    try {
      const saved = localStorage.getItem("apsara_story3d_video_format");
      return isStory3DStageFormatId(saved) ? saved : "youtube";
    } catch {
      return "youtube";
    }
  });
  const [webmConfig, setWebmConfig] = useState<Story3DWebmExportConfig>(() => {
    try {
      const saved = localStorage.getItem("apsara_story3d_video_format");
      if (isStory3DStageFormatId(saved)) {
        const fmt = STORY3D_STAGE_FORMAT_PRESETS.find((f) => f.id === saved);
        const res = fmt ? STORY3D_WEBM_RESOLUTION_PRESETS.find((r) => r.id === fmt.webmPresetId) : null;
        if (res) {
          return {
            ...DEFAULT_STORY3D_WEBM_CONFIG,
            resolutionPreset: res.id,
            width: res.width,
            height: res.height,
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_STORY3D_WEBM_CONFIG;
  });
  const [recordingInfo, setRecordingInfo] = useState<{
    config: Story3DWebmExportConfig;
    targetDurationSec: number | null;
    elapsedSec: number;
    framesCaptured: number;
    estimatedBytes: number;
  } | null>(null);
  const [isConvertingMp4, setIsConvertingMp4] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const viewportRef = useRef<Story3DViewportHandle | null>(null);
  const currentTimeRef = useRef(0);
  currentTimeRef.current = currentTimeSec;
  const isPlayingRef = useRef(false);
  isPlayingRef.current = isPlaying;
  const recordingTargetEndRef = useRef<number | null>(null);
  const sliderDragStartRef = useRef<{ sceneId: string; snapshot: ScenePositionSnapshot } | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const bgmEngineRef = useRef<Story3DBgmEngine | null>(null);
  const dialogueAudioRef = useRef<HTMLAudioElement | null>(null);
  const dialogueSceneKeyRef = useRef<string>("");
  const voiceAbortRef = useRef<AbortController | null>(null);
  const pendingAutoVoiceRef = useRef<string | null>(null);
  const batchFnRef = useRef<() => Promise<void>>(async () => {});
  const registerBatchRef = useRef(onRegisterBatchAction);
  registerBatchRef.current = onRegisterBatchAction;

  const totalDuration = useMemo(() => computeStoryTotalDuration(project.scenes), [project.scenes]);
  const resolved = useMemo(
    () => resolveSceneAtTime(project.scenes, currentTimeSec),
    [project.scenes, currentTimeSec]
  );
  const activeScene = resolved.scene;
  const activeSceneIndex = resolved.sceneIndex;

  const activeVoiceClip = useMemo(() => {
    if (!activeScene) return undefined;
    const clip = clipsByScene[activeScene.id];
    if (!clip) return undefined;
    const sceneClean = cleanSpokenDialogueText(activeScene.subtitleText);
    const clipClean = cleanSpokenDialogueText(clip.text);
    if (!sceneClean || clipClean !== sceneClean) return undefined;
    return clip;
  }, [activeScene, clipsByScene]);
  const activeVoiceDurationSec = activeVoiceClip?.durationSec;
  const isPreviewingActiveVoice = Boolean(
    activeScene && previewingVoiceSceneId === activeScene.id && activeVoiceClip
  );

  const selectedActor = useMemo(() => {
    if (!activeScene || activeScene.actors.length === 0) return null;
    return activeScene.actors.find((a) => a.id === selectedActorId) ?? activeScene.actors[0];
  }, [activeScene, selectedActorId]);

  const lockConsistency = project.lockConsistency ?? true;

  const promptPreview = useMemo(() => {
    if (!activeScene) return "";
    const prevBg =
      activeSceneIndex > 0 ? project.scenes[activeSceneIndex - 1]?.backgroundId ?? null : null;
    return exportScenePrompt(activeScene, {
      sceneIndex: activeSceneIndex,
      lockConsistency,
      previousBackgroundId: prevBg,
    });
  }, [activeScene, activeSceneIndex, lockConsistency, project.scenes]);

  const showToast = useCallback((text: string, kind: "ok" | "error" = "ok") => {
    setToast({ kind, text });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const handleSocialVoiceError = useCallback(
    (message: string) => {
      showToast(message, "error");
    },
    [showToast]
  );

  const [testingNeuralVoice, setTestingNeuralVoice] = useState<"Piseth" | "Sreymom" | null>(null);
  const neuralTestAudioRef = useRef<HTMLAudioElement | null>(null);
  const neuralTestUrlRef = useRef<string | null>(null);
  const neuralTestAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      neuralTestAbortRef.current?.abort();
      if (neuralTestAudioRef.current) {
        neuralTestAudioRef.current.pause();
        neuralTestAudioRef.current = null;
      }
      if (neuralTestUrlRef.current) {
        URL.revokeObjectURL(neuralTestUrlRef.current);
        neuralTestUrlRef.current = null;
      }
    };
  }, []);

  const handleTestNeuralVoice = useCallback(
    async (voiceName: "Piseth" | "Sreymom") => {
      neuralTestAbortRef.current?.abort();
      if (neuralTestAudioRef.current) {
        neuralTestAudioRef.current.pause();
        neuralTestAudioRef.current = null;
      }
      if (neuralTestUrlRef.current) {
        URL.revokeObjectURL(neuralTestUrlRef.current);
        neuralTestUrlRef.current = null;
      }
      const isMale = voiceName === "Piseth";
      const sampleText = isMale
        ? "សួស្តី! ខ្ញុំឈ្មោះ ពិសិដ្ឋ ជាសំឡេងប្រុស Neural ខ្មែរ។"
        : "ជម្រាបសួរ! ខ្ញុំឈ្មោះ ស្រីមុំ ជាសំឡេងស្រី Neural ខ្មែរ។";
      const ctrl = new AbortController();
      neuralTestAbortRef.current = ctrl;
      setTestingNeuralVoice(voiceName);
      if (globalAudioMuted) setGlobalAudioMuted(false);
      try {
        const res = await fetch("/api/tts/listen", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl.signal,
          body: JSON.stringify({
            text: sampleText,
            gender: isMale ? "male" : "female",
            voiceName,
            lang: "km",
            engine: "edge",
            neuralGenderMode: isMale ? "male_only" : "female_only",
            neuralSteadyStyle: true,
            fastLive: true,
          }),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const usedVoice = res.headers.get("X-TTS-Voice") || (isMale ? "km-KH-PisethNeural" : "km-KH-SreymomNeural");
        const blob = await res.blob();
        if (ctrl.signal.aborted) return;
        const url = URL.createObjectURL(blob);
        neuralTestUrlRef.current = url;
        const audio = new Audio(url);
        neuralTestAudioRef.current = audio;
        audio.onended = () => {
          setTestingNeuralVoice((prev) => (prev === voiceName ? null : prev));
        };
        audio.onerror = () => {
          setTestingNeuralVoice((prev) => (prev === voiceName ? null : prev));
        };
        await audio.play();
        showToast(`កំពុងសាកសំឡេង ${voiceName} (${usedVoice})`);
      } catch (err) {
        if (!ctrl.signal.aborted) {
          showToast(
            `សាកសំឡេង ${voiceName} មិនបានជោគជ័យ៖ ${err instanceof Error ? err.message : "Error"}`,
            "error"
          );
        }
        setTestingNeuralVoice((prev) => (prev === voiceName ? null : prev));
      } finally {
        if (neuralTestAbortRef.current === ctrl) {
          neuralTestAbortRef.current = null;
        }
      }
    },
    [globalAudioMuted, showToast]
  );

  // Persist project and 3D grid settings to localStorage cleanly
  useEffect(() => {
    saveStory3DProject(project);
  }, [project]);

  useEffect(() => {
    saveGridSettings(gridSettings);
  }, [gridSettings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SOCIAL_LIVE_VOICE_ENGINE_STORAGE_KEY, socialLiveVoiceEngine);
    } catch {
      // ignore storage errors
    }
  }, [socialLiveVoiceEngine]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        "story3d.socialSpeakCharacterName",
        socialSpeakCharacterName ? "true" : "false"
      );
    } catch {
      // ignore storage errors
    }
  }, [socialSpeakCharacterName]);

  // Seed baseline position snapshots for newly active scenes without overwriting existing baselines
  useEffect(() => {
    if (!activeScene) return;
    setPositionHistory((prev) => {
      if (prev[activeScene.id]) return prev;
      return {
        ...prev,
        [activeScene.id]: createInitialSceneHistory(activeScene.actors),
      };
    });
  }, [activeScene?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cleanup timers, Web Audio BGM engine, and HTMLAudioElement on unmount
  useEffect(() => {
    bgmEngineRef.current = new Story3DBgmEngine();
    const audioEl = new Audio();
    audioEl.preload = "auto";
    audioEl.addEventListener("ended", () => {
      setIsDialogueSpeaking(false);
      setPreviewingVoiceSceneId(null);
    });
    audioEl.addEventListener("loadedmetadata", () => {
      const actualDur = audioEl.duration;
      if (!Number.isFinite(actualDur) || actualDur <= 0.15) return;
      const key = dialogueSceneKeyRef.current;
      const parts = key.split(":");
      const targetSceneId = parts.length >= 2 ? parts[1] : "";
      if (!targetSceneId) return;
      setClipsByScene((prev) => {
        const existing = prev[targetSceneId];
        if (!existing || Math.abs(existing.durationSec - actualDur) <= 0.05) {
          return prev;
        }
        return {
          ...prev,
          [targetSceneId]: { ...existing, durationSec: actualDur },
        };
      });
    });
    dialogueAudioRef.current = audioEl;
    return () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      voiceAbortRef.current?.abort();
      audioEl.pause();
      audioEl.src = "";
      dialogueAudioRef.current = null;
      bgmEngineRef.current?.dispose();
      bgmEngineRef.current = null;
    };
  }, []);

  const finishedNonLoopBgmRef = useRef<Set<string>>(new Set());

  // Synchronize live Web Audio BGM engine with playback timeline, auto-ducking, or track preview
  useEffect(() => {
    const engine = bgmEngineRef.current;
    if (!engine) return;
    if (isPlaying && activeScene) {
      const base = normalizeSceneAudio(activeScene.bgm);
      if (base.loop !== false) {
        finishedNonLoopBgmRef.current.delete(activeScene.id);
      } else if (resolved.localTimeSec >= Math.max(0.5, activeScene.durationSec - 0.15)) {
        finishedNonLoopBgmRef.current.add(activeScene.id);
      }
      if (base.loop === false && finishedNonLoopBgmRef.current.has(activeScene.id)) {
        engine.stop();
        return;
      }
      const duck = computeBgmDuckingFactor(
        isDialogueSpeaking && !globalAudioMuted,
        activeScene.autoDuckBgm ?? true
      );
      engine.sync(
        true,
        {
          ...base,
          volume: base.volume * duck,
          ambienceVolume: base.ambienceVolume * (duck < 1 ? 0.65 : 1),
        },
        resolved.localTimeSec,
        activeScene.durationSec,
        globalAudioMuted
      );
      return;
    }
    finishedNonLoopBgmRef.current.clear();
    if (!isPlaying && previewingTrackId && previewingTrackId !== "none") {
      const baseAudio = normalizeSceneAudio(activeScene?.bgm);
      engine.sync(
        true,
        {
          ...baseAudio,
          trackId: previewingTrackId,
          muted: false,
          fadeInSec: 0,
          fadeOutSec: 0,
        },
        5,
        10,
        globalAudioMuted
      );
      return;
    }
    engine.stop();
  }, [
    isPlaying,
    activeScene,
    resolved.localTimeSec,
    previewingTrackId,
    globalAudioMuted,
    isDialogueSpeaking,
  ]);

  // Synchronize generated ApsaraVox dialogue audio clip with timeline playback or manual preview
  useEffect(() => {
    const audioEl = dialogueAudioRef.current;
    if (!audioEl) return;

    const setSpeaking = (next: boolean) => {
      setIsDialogueSpeaking((prev) => (prev === next ? prev : next));
    };

    if (!isPlaying && previewingVoiceSceneId) {
      const clip = clipsByScene[previewingVoiceSceneId];
      if (!clip || globalAudioMuted) {
        audioEl.pause();
        setSpeaking(false);
        return;
      }
      const key = `preview:${previewingVoiceSceneId}:${clip.audioDataUrl.slice(-16)}`;
      const previewScene = project.scenes.find((s) => s.id === previewingVoiceSceneId);
      const previewSpeaker = previewScene ? resolveSceneSpeakerActor(previewScene) : null;
      const previewIsFamilyComedy = Boolean(
        previewScene &&
          previewScene.actors.length >= 2 &&
          previewScene.actors.some(
            (a) =>
              a.emotion === "playful_amused" ||
              a.emotion === "playful_teasing" ||
              a.emotion === "joy_happy" ||
              a.emotion === "excited"
          )
      );
      const previewComedyVol = previewScene
        ? resolveFamilyComedyApsaraVoiceProfile({
            characterId: previewSpeaker?.characterId ?? "apsara",
            text: previewScene.subtitleText,
            emotion: previewSpeaker?.emotion,
            isFamilyComedy: previewIsFamilyComedy,
            baseVolume: previewScene.dialogueVolume,
          }).effectiveVolume
        : clampDialogueVolume(undefined, 1);
      audioEl.volume = previewComedyVol;
      if (dialogueSceneKeyRef.current !== key) {
        dialogueSceneKeyRef.current = key;
        audioEl.src = clip.audioDataUrl;
        audioEl.currentTime = 0;
      }
      setSpeaking(true);
      void audioEl.play().catch(() => {
        setSpeaking(false);
      });
      return;
    }

    if (isPlaying && activeScene) {
      const clip = clipsByScene[activeScene.id];
      const hasFreshClip =
        clip &&
        cleanSpokenDialogueText(clip.text) ===
          cleanSpokenDialogueText(activeScene.subtitleText) &&
        !globalAudioMuted;
      if (!hasFreshClip) {
        audioEl.pause();
        dialogueSceneKeyRef.current = "";
        setSpeaking(false);
        return;
      }
      const activeSpeaker = resolveSceneSpeakerActor(activeScene);
      const activeIsFamilyComedy =
        activeScene.actors.length >= 2 &&
        activeScene.actors.some(
          (a) =>
            a.emotion === "playful_amused" ||
            a.emotion === "playful_teasing" ||
            a.emotion === "joy_happy" ||
            a.emotion === "excited"
        );
      const vol = resolveFamilyComedyApsaraVoiceProfile({
        characterId: activeSpeaker?.characterId ?? "apsara",
        text: activeScene.subtitleText,
        emotion: activeSpeaker?.emotion,
        isFamilyComedy: activeIsFamilyComedy,
        baseVolume: activeScene.dialogueVolume,
      }).effectiveVolume;
      audioEl.volume = vol;
      const effectiveDur =
        Number.isFinite(audioEl.duration) && audioEl.duration > 0.15
          ? audioEl.duration
          : clip.durationSec;
      const sceneKey = `play:${activeScene.id}:${clip.audioDataUrl.slice(-16)}`;
      if (dialogueSceneKeyRef.current !== sceneKey) {
        dialogueSceneKeyRef.current = sceneKey;
        audioEl.src = clip.audioDataUrl;
        audioEl.currentTime = Math.max(0, Math.min(effectiveDur, resolved.localTimeSec));
        if (resolved.localTimeSec < effectiveDur - 0.08) {
          setSpeaking(true);
          void audioEl.play().catch(() => setSpeaking(false));
        } else {
          setSpeaking(false);
        }
      } else if (resolved.localTimeSec < effectiveDur - 0.08) {
        if (Math.abs(audioEl.currentTime - resolved.localTimeSec) > 0.35) {
          audioEl.currentTime = Math.max(0, Math.min(effectiveDur, resolved.localTimeSec));
        }
        if (audioEl.paused) {
          setSpeaking(true);
          void audioEl.play().catch(() => setSpeaking(false));
        }
      } else if (!audioEl.paused) {
        audioEl.pause();
        setSpeaking(false);
      }
      return;
    }

    audioEl.pause();
    dialogueSceneKeyRef.current = "";
    setSpeaking(false);
  }, [
    isPlaying,
    activeScene,
    clipsByScene,
    globalAudioMuted,
    previewingVoiceSceneId,
    project.scenes,
    resolved.localTimeSec,
  ]);

  // Keep selectedActorId valid whenever scene changes
  useEffect(() => {
    if (!activeScene) {
      setSelectedActorId(null);
      return;
    }
    if (!activeScene.actors.some((a) => a.id === selectedActorId)) {
      const next = activeScene.actors.find((a) => a.isSpeaking) ?? activeScene.actors[0] ?? null;
      setSelectedActorId(next ? next.id : null);
    }
  }, [activeScene, selectedActorId]);

  // Smooth clamped playback loop across full storyboard duration
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastMs = performance.now();
    let active = true;

    const step = (nowMs: number) => {
      if (!active) return;
      const dt = Math.min(0.08, Math.max(0, (nowMs - lastMs) * 0.001));
      lastMs = nowMs;
      const next = currentTimeRef.current + dt;
      const targetEnd = recordingTargetEndRef.current;

      if (isRecording && targetEnd !== null && next >= targetEnd) {
        recordingTargetEndRef.current = null;
        currentTimeRef.current = targetEnd;
        setCurrentTimeSec(targetEnd);
        viewportRef.current?.stopRecording(false);
        setIsPlaying(false);
        return;
      }
      if (next >= totalDuration) {
        if (isRecording) {
          recordingTargetEndRef.current = null;
          currentTimeRef.current = totalDuration;
          setCurrentTimeSec(totalDuration);
          viewportRef.current?.stopRecording(false);
          setIsPlaying(false);
          return;
        }
        currentTimeRef.current = 0;
        setCurrentTimeSec(0);
      } else {
        currentTimeRef.current = next;
        setCurrentTimeSec(next);
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, totalDuration, isRecording]);

  const updateActiveScene = useCallback(
    (updater: (scene: Story3DScene) => Story3DScene) => {
      if (activeSceneIndex < 0) return;
      setProject((prev) => {
        const nextScenes = prev.scenes.map((sc, idx) => (idx === activeSceneIndex ? updater(sc) : sc));
        return { ...prev, scenes: nextScenes, updatedAt: new Date().toISOString() };
      });
    },
    [activeSceneIndex]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem("apsara_story3d_show_subtitles_v1", showSubtitles ? "1" : "0");
    } catch {
      // ignore storage errors
    }
  }, [showSubtitles]);

  const totalScenesCount = project.scenes.length;
  const socialOnCount = project.scenes.reduce((acc, sc) => acc + (sc.socialLife ? 1 : 0), 0);
  const allSocialOn = totalScenesCount > 0 && socialOnCount === totalScenesCount;
  const allSocialOff = socialOnCount === 0;

  const handleSetAllScenesSocialLife = useCallback(
    (enabled: boolean) => {
      setProject((prev) => ({
        ...prev,
        scenes: prev.scenes.map((sc) => ({
          ...sc,
          socialLife: enabled,
          autoLife: enabled ? sc.autoLife : false,
        })),
        updatedAt: new Date().toISOString(),
      }));
      if (!enabled) {
        viewportRef.current?.resetNavigation();
      }
      const count = project.scenes.length;
      showToast(
        enabled
          ? `បានបើក ជីវិតសង្គម លើឈុតទាំងអស់ (${count} ឈុត)!`
          : `បានបិទ ជីវិតសង្គម លើឈុតទាំងអស់ (${count} ឈុត)`
      );
    },
    [project.scenes.length, showToast]
  );

  const updateSelectedActor = useCallback(
    (updater: (actor: Story3DActor) => Story3DActor) => {
      if (!selectedActor) return;
      const targetId = selectedActor.id;
      updateActiveScene((sc) => ({
        ...sc,
        actors: sc.actors.map((a) => (a.id === targetId ? updater(a) : a)),
      }));
    },
    [selectedActor, updateActiveScene]
  );

  const activeSceneHistory = activeScene ? positionHistory[activeScene.id] : undefined;
  const activeCurrentSnap = useMemo(
    () => (activeScene ? captureScenePositionSnapshot(activeScene.actors) : {}),
    [activeScene]
  );
  const canUndoPos = Boolean(activeSceneHistory && activeSceneHistory.past.length > 0);
  const canRedoPos = Boolean(activeSceneHistory && activeSceneHistory.future.length > 0);
  const canResetPos = Boolean(
    activeSceneHistory && !areSnapshotsEqual(activeCurrentSnap, activeSceneHistory.baseline)
  );

  const handleCommitActorPosition = useCallback(
    (actorId: string, x: number, z: number) => {
      if (!activeScene) return;
      const targetActor = activeScene.actors.find((a) => a.id === actorId);
      if (targetActor?.locked) {
        showToast("តួអង្គនេះត្រូវបានចាក់សោ — ដោះសោមុនផ្លាស់ទី!");
        return;
      }
      const sceneId = activeScene.id;
      const prevSnap = captureScenePositionSnapshot(activeScene.actors);
      const safe = clampAndSnapWorldXZInGrid(x, z, gridSettings, snapEnabled);
      const pushed =
        activeScene.props && activeScene.props.length > 0
          ? pushOutOfCustomProps(activeScene.props, safe.x, safe.z, 0.42)
          : { x: safe.x, z: safe.z, collided: false, obstacleLabelKm: null };
      const finalX = Number(pushed.x.toFixed(2));
      const finalZ = Number(pushed.z.toFixed(2));
      const nextSnap: ScenePositionSnapshot = {
        ...prevSnap,
        [actorId]: { x: finalX, z: finalZ },
      };
      if (areSnapshotsEqual(prevSnap, nextSnap)) return;
      setPositionHistory((prev) => pushScenePositionHistory(prev, sceneId, prevSnap, nextSnap));
      updateActiveScene((sc) => ({
        ...sc,
        actors: sc.actors.map((a) => (a.id === actorId ? { ...a, x: finalX, z: finalZ } : a)),
      }));
    },
    [activeScene, gridSettings, snapEnabled, updateActiveScene, showToast]
  );

  const handleAddProp = useCallback(
    (propType: Story3DScenePropType) => {
      if (!activeScene) return;
      const existing = activeScene.props ?? [];
      const nextProp = createStory3DSceneProp(propType, existing);
      updateActiveScene((sc) => ({
        ...sc,
        props: [...(sc.props ?? []), nextProp],
      }));
      setSelectedPropId(nextProp.id);
      setInspectorTab("props");
      showToast(`បានបន្ថែម ${STORY3D_SCENE_PROP_CATALOG[propType].nameKm}`);
    },
    [activeScene, updateActiveScene, showToast]
  );

  const handleAddKhmerMusicEnsemble = useCallback(() => {
    if (!activeScene) return;
    const existing = activeScene.props ?? [];
    const existingTypes = new Set(existing.map((p) => p.propType));
    const slots = buildKhmerEnsembleLayout(0, -0.8);
    const added: Story3DSceneProp[] = [];
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i];
      if (existingTypes.has(slot.propType)) continue;
      const base = createStory3DSceneProp(slot.propType, [...existing, ...added]);
      added.push({
        ...base,
        x: slot.x,
        z: slot.z,
        rotationDeg: Math.round((slot.rotationY * 180) / Math.PI),
        autoActive: true,
      });
    }
    if (added.length === 0) {
      playKhmerInstrumentChime("gong", globalAudioMuted);
      showToast("វង់តន្ត្រីប្រពៃណីខ្មែរទាំង ៣០ មុខ មាននៅលើឆាករួចហើយ!");
      return;
    }
    updateActiveScene((sc) => ({
      ...sc,
      props: [...(sc.props ?? []), ...added],
    }));
    setSelectedPropId(added[0].id);
    playKhmerInstrumentChime("gong", globalAudioMuted);
    showToast(`បានដាក់ឧបករណ៍តន្ត្រីប្រពៃណីខ្មែរចំនួន ${added.length} មុខ លើឆាក!`);
  }, [activeScene, globalAudioMuted, updateActiveScene, showToast]);

  const handleDuplicateProp = useCallback(
    (propId: string) => {
      if (!activeScene) return;
      const source = (activeScene.props ?? []).find((p) => p.id === propId);
      if (!source) return;
      const clone = duplicateStory3DSceneProp(source);
      updateActiveScene((sc) => ({
        ...sc,
        props: [...(sc.props ?? []), clone],
      }));
      setSelectedPropId(clone.id);
      showToast(`បានចម្លង ${clone.labelKm || STORY3D_SCENE_PROP_CATALOG[clone.propType].nameKm}`);
    },
    [activeScene, updateActiveScene, showToast]
  );

  const handleUpdateProp = useCallback(
    (propId: string, patch: Partial<Omit<Story3DSceneProp, "id" | "propType">>) => {
      let lockedFeedback: string | null = null;
      let blocked = false;
      updateActiveScene((sc) => ({
        ...sc,
        props: (sc.props ?? []).map((p) => {
          if (p.id !== propId) return p;
          const res = applyScenePropUpdateSafe(p, patch);
          if (res.blockedByLock) blocked = true;
          if ("locked" in patch && Boolean(patch.locked) !== Boolean(p.locked)) {
            const label = p.labelKm || STORY3D_SCENE_PROP_CATALOG[p.propType].nameKm;
            lockedFeedback = patch.locked
              ? `បានចាក់សោទីតាំង៖ ${label}`
              : `បានដោះសោទីតាំង៖ ${label}`;
          }
          return res.next;
        }),
      }));
      if (blocked) {
        showToast("វត្ថុនេះត្រូវបានចាក់សោ — ដោះសោមុនកែទីតាំង!");
      } else if (lockedFeedback) {
        showToast(lockedFeedback);
      }
    },
    [updateActiveScene, showToast]
  );

  const handleCommitPropPosition = useCallback(
    (propId: string, x: number, z: number) => {
      const target = (activeScene?.props ?? []).find((p) => p.id === propId);
      if (target?.locked) {
        showToast("វត្ថុនេះត្រូវបានចាក់សោ — ដោះសោមុនផ្លាស់ទី!");
        return;
      }
      const safe = clampPropXZ(x, z);
      updateActiveScene((sc) => ({
        ...sc,
        props: (sc.props ?? []).map((p) => (p.id === propId && !p.locked ? { ...p, x: safe.x, z: safe.z } : p)),
      }));
    },
    [activeScene, updateActiveScene, showToast]
  );

  const handleRemoveProp = useCallback(
    (propId: string) => {
      const target = (activeScene?.props ?? []).find((p) => p.id === propId);
      if (target?.locked) {
        showToast("សូមដោះសោវត្ថុនេះមុនលុប!");
        return;
      }
      updateActiveScene((sc) => ({
        ...sc,
        props: (sc.props ?? []).filter((p) => p.id !== propId || p.locked),
      }));
      setSelectedPropId((prev) => (prev === propId ? null : prev));
    },
    [activeScene, updateActiveScene, showToast]
  );

  const handleAutoPlacePropsForScene = useCallback(
    (sceneId: string, propTypes: readonly Story3DScenePropType[]) => {
      if (propTypes.length === 0) return;
      const current = projectRef.current;
      let addedCount = 0;
      let firstAddedId: string | null = null;
      let targetSceneIdx = -1;
      let firstAddedType: Story3DScenePropType = propTypes[0];
      const nextScenes = current.scenes.map((sc, idx) => {
        if (sc.id !== sceneId) return sc;
        targetSceneIdx = idx;
        const res = applyAutoPropsToScene(sc, propTypes);
        addedCount = res.addedProps.length;
        firstAddedId = res.addedProps[0]?.id ?? null;
        if (res.addedProps[0]) {
          firstAddedType = res.addedProps[0].propType;
        }
        return res.nextScene;
      });
      if (addedCount > 0) {
        const nextProject: Story3DProject = {
          ...current,
          scenes: nextScenes,
          updatedAt: new Date().toISOString(),
        };
        projectRef.current = nextProject;
        setProject(nextProject);
        if (firstAddedId && activeScene?.id === sceneId) {
          setSelectedPropId(firstAddedId);
        }
        const label =
          addedCount === 1
            ? STORY3D_SCENE_PROP_CATALOG[firstAddedType]?.nameKm ?? "វត្ថុ"
            : `${addedCount} វត្ថុខ្វះ`;
        const sceneSuffix = targetSceneIdx >= 0 ? ` ក្នុងឈុត ${targetSceneIdx + 1}` : "";
        showToast(`បានចាប់យក & ដាក់ ${label}${sceneSuffix} ដោយស្វ័យប្រវត្តិ!`);
      } else {
        showToast("វត្ថុទាំងនេះមាននៅក្នុងឈុតរួចហើយ");
      }
    },
    [activeScene?.id, showToast]
  );

  const handleAutoPlacePropsAllScenes = useCallback(
    (plan: ReadonlyArray<{ sceneId: string; propTypes: readonly Story3DScenePropType[] }>) => {
      if (plan.length === 0) return;
      const current = projectRef.current;
      const planMap = new Map<string, readonly Story3DScenePropType[]>();
      for (const item of plan) {
        planMap.set(item.sceneId, item.propTypes);
      }
      let totalAdded = 0;
      let touchedScenes = 0;
      let firstActiveAddedId: string | null = null;
      const nextScenes = current.scenes.map((sc) => {
        const propTypes = planMap.get(sc.id);
        if (!propTypes || propTypes.length === 0) return sc;
        const res = applyAutoPropsToScene(sc, propTypes);
        if (res.addedProps.length > 0) {
          totalAdded += res.addedProps.length;
          touchedScenes += 1;
          if (!firstActiveAddedId && sc.id === activeScene?.id) {
            firstActiveAddedId = res.addedProps[0].id;
          }
        }
        return res.nextScene;
      });
      if (totalAdded > 0) {
        const nextProject: Story3DProject = {
          ...current,
          scenes: nextScenes,
          updatedAt: new Date().toISOString(),
        };
        projectRef.current = nextProject;
        setProject(nextProject);
        if (firstActiveAddedId) {
          setSelectedPropId(firstActiveAddedId);
        }
        showToast(
          `បានវិភាគ & ដាក់វត្ថុខ្វះ ${totalAdded} វត្ថុ ចូល ${touchedScenes} ឈុតដោយស្វ័យប្រវត្តិ!`
        );
      } else {
        showToast("គ្រប់ឈុតទាំងអស់មានវត្ថុសំខាន់ៗគ្រប់គ្រាន់ហើយ");
      }
    },
    [activeScene?.id, showToast]
  );

  const projectPropAnalysis = useMemo(() => analyzeProjectSceneProps(project), [project]);
  const activeSceneMissingPropTypes = useMemo(() => {
    const found = projectPropAnalysis.scenes.find((s) => s.sceneId === activeScene?.id);
    return found ? found.recommendations.filter((r) => r.status === "missing").map((r) => r.propType) : [];
  }, [projectPropAnalysis, activeScene?.id]);

  const handleAutoPlaceActiveSceneMissing = useCallback(() => {
    if (!activeScene || activeSceneMissingPropTypes.length === 0) {
      showToast("ឈុតនេះមានវត្ថុសំខាន់ៗគ្រប់គ្រាន់ហើយ");
      return;
    }
    handleAutoPlacePropsForScene(activeScene.id, activeSceneMissingPropTypes);
  }, [activeScene, activeSceneMissingPropTypes, handleAutoPlacePropsForScene, showToast]);

  const handleAutoPlaceAllScenesMissingFromPropsPanel = useCallback(() => {
    const plan = projectPropAnalysis.scenes
      .map((s) => ({
        sceneId: s.sceneId,
        propTypes: s.recommendations.filter((r) => r.status === "missing").map((r) => r.propType),
      }))
      .filter((entry) => entry.propTypes.length > 0);
    if (plan.length === 0) {
      showToast("គ្រប់ឈុតទាំងអស់មានវត្ថុសំខាន់ៗគ្រប់គ្រាន់ហើយ");
      return;
    }
    handleAutoPlacePropsAllScenes(plan);
  }, [projectPropAnalysis, handleAutoPlacePropsAllScenes, showToast]);

  const handleClearProps = useCallback(() => {
    const existing = activeScene?.props ?? [];
    const keptLocked = filterLockedSceneProps(existing);
    if (existing.length > 0 && keptLocked.length === existing.length) {
      showToast("វត្ថុទាំងអស់កំពុងជាប់សោ — ដោះសោមុនលុប!");
      return;
    }
    updateActiveScene((sc) => ({
      ...sc,
      props: filterLockedSceneProps(sc.props ?? []),
    }));
    setSelectedPropId((prev) => (prev && keptLocked.some((p) => p.id === prev) ? prev : null));
    showToast(
      keptLocked.length > 0
        ? `បានលុបវត្ថុមិនបានចាក់សោ · រក្សាទុក ${keptLocked.length} វត្ថុជាប់សោ`
        : "បានលុបវត្ថុទាំងអស់ក្នុងឈុត"
    );
  }, [activeScene, updateActiveScene, showToast]);

  const fenceLineStats = useMemo(
    () => computeFenceLineStats(fenceDrawPoints, fenceDrawClosed),
    [fenceDrawPoints, fenceDrawClosed]
  );

  const fenceLinePreviewPlan = useMemo(
    () =>
      fenceDrawPoints.length >= 2
        ? buildFencePropsFromLine(fenceDrawPoints, {
            fenceType: fenceDrawFenceType,
            gateType: fenceDrawGateType,
            closed: fenceDrawClosed,
            scale: fenceDrawScale,
          })
        : null,
    [fenceDrawPoints, fenceDrawFenceType, fenceDrawGateType, fenceDrawClosed, fenceDrawScale]
  );

  const handleOpenFenceDraw = useCallback(() => {
    setIsPlaying(false);
    setFreeOrbit(true);
    setGridSettings((prev) => ({ ...prev, enabled: true }));
    setFenceDrawMode(true);
    window.requestAnimationFrame(() => {
      viewportRef.current?.focusTopDownGrid();
    });
    showToast("ចុចលើផ្លង់ដើម្បីគូសខ្សែរបង · ចុច «សង់របង» ដើម្បីបង្កើតស្វ័យប្រវត្តិ!");
  }, [showToast]);

  const handleToggleFenceDraw = useCallback(() => {
    if (fenceDrawMode) {
      setFenceDrawMode(false);
      return;
    }
    handleOpenFenceDraw();
  }, [fenceDrawMode, handleOpenFenceDraw]);

  const handleAddFenceDrawPoint = useCallback((pt: FenceLinePoint) => {
    setFenceDrawPoints((prev) => appendFenceLinePoint(prev, pt));
  }, []);

  const handleCloseFenceDrawLoop = useCallback(() => {
    setFenceDrawPoints((prev) => {
      if (prev.length < 3) return prev;
      setFenceDrawClosed(true);
      return prev;
    });
  }, []);

  const handleUndoFenceDrawPoint = useCallback(() => {
    if (fenceDrawClosed) {
      setFenceDrawClosed(false);
      return;
    }
    setFenceDrawPoints((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));
  }, [fenceDrawClosed]);

  const handleClearFenceDraw = useCallback(() => {
    setFenceDrawPoints([]);
    setFenceDrawClosed(false);
  }, []);

  const handleApplyFenceRectPreset = useCallback(() => {
    const hw = Math.max(2.5, Number((gridSettings.halfWidthX - 0.3).toFixed(1)));
    const hd = Math.max(2.5, Number((gridSettings.halfDepthZ - 0.3).toFixed(1)));
    const corners = makeRectangleFencePoints(hw, hd, gridSettings.rotationDeg);
    setFenceDrawPoints(corners);
    setFenceDrawClosed(true);
    showToast(`បានគូសជុំក្រឡា ${(hw * 2).toFixed(1)}×${(hd * 2).toFixed(1)}m — ជ្រើសស្ទីល រួចចុច «សង់របង»`);
  }, [gridSettings, showToast]);

  const handleBuildFenceFromLine = useCallback(() => {
    if (!activeScene || fenceDrawPoints.length < 2) {
      showToast("សូមចុចគូសយ៉ាងហោចណាស់ ២ ចំណុចលើផ្លង់មុន!");
      return;
    }
    const plan = buildFencePropsFromLine(fenceDrawPoints, {
      fenceType: fenceDrawFenceType,
      gateType: fenceDrawGateType,
      closed: fenceDrawClosed,
      scale: fenceDrawScale,
    });
    if (plan.props.length === 0) {
      showToast("ខ្សែខ្លីពេក — សូមគូសខ្សែវែងជាងនេះបន្តិច!");
      return;
    }
    updateActiveScene((sc) => ({
      ...sc,
      props: [...(sc.props ?? []), ...plan.props],
    }));
    lastBuiltFenceIdsRef.current = plan.props.map((p) => p.id);
    setLastBuiltFenceCount(plan.props.length);
    setSelectedPropId(plan.props[0].id);
    setInspectorTab("props");
    setFenceDrawPoints([]);
    setFenceDrawClosed(false);
    setFenceDrawMode(false);
    const gateNote = plan.gateCount > 0 ? ` និងខ្លោងទ្វារ ${plan.gateCount}` : "";
    showToast(`បានសង់របង ${plan.fenceCount} ផ្ទាំង${gateNote} (${plan.totalLengthM.toFixed(1)}m) ដោយស្វ័យប្រវត្តិ!`);
  }, [
    activeScene,
    fenceDrawPoints,
    fenceDrawFenceType,
    fenceDrawGateType,
    fenceDrawClosed,
    fenceDrawScale,
    updateActiveScene,
    showToast,
  ]);

  const handleUndoLastBuiltFence = useCallback(() => {
    const ids = lastBuiltFenceIdsRef.current;
    if (ids.length === 0) return;
    const idSet = new Set(ids);
    updateActiveScene((sc) => ({
      ...sc,
      props: (sc.props ?? []).filter((p) => !idSet.has(p.id)),
    }));
    lastBuiltFenceIdsRef.current = [];
    setLastBuiltFenceCount(0);
    setSelectedPropId((prev) => (prev && idSet.has(prev) ? null : prev));
    showToast(`បានដករបងដែលទើបសង់ (${ids.length} ផ្ទាំង)`);
  }, [updateActiveScene, showToast]);

  useEffect(() => {
    if (!fenceDrawMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setFenceDrawMode(false);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleUndoFenceDrawPoint();
      } else if (e.key === "Enter" && fenceDrawPoints.length >= 2) {
        e.preventDefault();
        handleBuildFenceFromLine();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fenceDrawMode, fenceDrawPoints.length, handleUndoFenceDrawPoint, handleBuildFenceFromLine]);

  const handleToggleLockAllProps = useCallback(() => {
    const existing = activeScene?.props ?? [];
    if (existing.length === 0) return;
    const lockedCount = countLockedSceneProps(existing);
    const shouldLockAll = lockedCount < existing.length;
    updateActiveScene((sc) => ({
      ...sc,
      props: (sc.props ?? []).map((p) => {
        if (shouldLockAll) return { ...p, locked: true };
        const { locked: _l, ...rest } = p;
        return rest;
      }),
    }));
    showToast(
      shouldLockAll
        ? `បានចាក់សោវត្ថុទាំងអស់ (${existing.length})`
        : "បានដោះសោវត្ថុទាំងអស់"
    );
  }, [activeScene, updateActiveScene, showToast]);

  const handleChangeGridSettings = useCallback((next: Story3DGridSettings) => {
    setGridSettings(normalizeGridSettings(next));
  }, []);

  const handleTriggerGridSpin = useCallback((deltaDeg: 180 | 360) => {
    setGridSettings((prev) => {
      const nextDeg = normalizeGridRotationDeg(
        prev.rotationDeg + deltaDeg,
        deltaDeg === 360 && Math.abs(prev.rotationDeg % 360) < 0.01
      );
      return normalizeGridSettings({
        ...prev,
        enabled: true,
        rotationDeg: nextDeg,
      });
    });
    setGridSpinCmd((prev) => ({
      id: (prev?.id ?? 0) + 1,
      deltaDeg,
    }));
  }, []);

  const handleResetGridSettings = useCallback(() => {
    setGridSettings((prev) => ({
      ...DEFAULT_STORY3D_GRID_SETTINGS,
      enabled: prev.enabled,
    }));
    setGridSpinCmd(null);
    showToast("បានកំណត់ទំហំ & មុំក្រឡា 3D ត្រឡប់ដើម");
  }, [showToast]);

  const gridEnvelope = useMemo(
    () => computeGridWorldEnvelope(gridSettings),
    [gridSettings]
  );

  const handleUndoActorPosition = useCallback(() => {
    if (!activeScene) return;
    const currentSnap = captureScenePositionSnapshot(activeScene.actors);
    const result = undoScenePosition(positionHistory, activeScene.id, currentSnap);
    if (!result.targetSnapshot) return;
    setPositionHistory(result.historyMap);
    const targetSnap = result.targetSnapshot;
    updateActiveScene((sc) => applySnapshotToScene(sc, targetSnap));
    showToast("បានត្រឡប់ទីតាំងថយក្រោយ (Undo)");
  }, [activeScene, positionHistory, updateActiveScene, showToast]);

  const handleRedoActorPosition = useCallback(() => {
    if (!activeScene) return;
    const currentSnap = captureScenePositionSnapshot(activeScene.actors);
    const result = redoScenePosition(positionHistory, activeScene.id, currentSnap);
    if (!result.targetSnapshot) return;
    setPositionHistory(result.historyMap);
    const targetSnap = result.targetSnapshot;
    updateActiveScene((sc) => applySnapshotToScene(sc, targetSnap));
    showToast("បានត្រឡប់ទីតាំងទៅមុខ (Redo)");
  }, [activeScene, positionHistory, updateActiveScene, showToast]);

  const handleResetActorPositions = useCallback(() => {
    if (!activeScene) return;
    const currentSnap = captureScenePositionSnapshot(activeScene.actors);
    const result = resetScenePositionHistory(positionHistory, activeScene.id, currentSnap);
    if (!result.targetSnapshot) return;
    setPositionHistory(result.historyMap);
    const targetSnap = result.targetSnapshot;
    updateActiveScene((sc) => applySnapshotToScene(sc, targetSnap));
    showToast("បានកំណត់ទីតាំងតួអង្គត្រឡប់ដើម");
  }, [activeScene, positionHistory, updateActiveScene, showToast]);

  // Global keyboard shortcuts for stage Undo / Redo (skip while typing in inputs)
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent): void => {
      const target = ev.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
        return;
      }
      const mod = ev.ctrlKey || ev.metaKey;
      if (!mod) return;
      const key = ev.key.toLowerCase();
      if (key === "z" && !ev.shiftKey) {
        if (canUndoPos) {
          ev.preventDefault();
          handleUndoActorPosition();
        }
      } else if ((key === "z" && ev.shiftKey) || key === "y") {
        if (canRedoPos) {
          ev.preventDefault();
          handleRedoActorPosition();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canUndoPos, canRedoPos, handleUndoActorPosition, handleRedoActorPosition]);

  const jumpToScene = useCallback(
    (index: number) => {
      if (index < 0 || index >= project.scenes.length) return;
      const start = getSceneStartTime(project.scenes, index);
      setCurrentTimeSec(start + 0.02);
      const target = project.scenes[index];
      const preferredActor = target.actors.find((a) => a.isSpeaking) ?? target.actors[0] ?? null;
      setSelectedActorId(preferredActor ? preferredActor.id : null);
      setShowAddActorPicker(false);
      setPreviewingTrackId(null);
    },
    [project.scenes]
  );

  const handleTogglePlay = useCallback(() => {
    const next = !isPlayingRef.current;
    if (next) {
      setFreeOrbit(false);
      setPreviewingTrackId(null);
      setPreviewingVoiceSceneId(null);
      dialogueSceneKeyRef.current = "";
    }
    setIsPlaying(next);
  }, []);

  const handleStop = useCallback(() => {
    setIsPlaying(false);
    setPreviewingTrackId(null);
    setPreviewingVoiceSceneId(null);
    setIsDialogueSpeaking(false);
    dialogueSceneKeyRef.current = "";
    dialogueAudioRef.current?.pause();
    setCurrentTimeSec(0);
    viewportRef.current?.resetNavigation();
    if (isRecording) {
      viewportRef.current?.stopRecording();
    }
  }, [isRecording]);

  const handleSynthesizeSceneVoice = useCallback(
    async (scene: Story3DScene, sceneIndex: number, signal?: AbortSignal): Promise<boolean> => {
      if (!onSynthesizeDialogue) {
        showToast("មិនទាន់ភ្ជាប់ប្រព័ន្ធ ApsaraVox ទេ", "error");
        return false;
      }
      const cleanText = cleanSpokenDialogueText(scene.subtitleText);
      if (!cleanText) {
        showToast(`ឈុត ${sceneIndex + 1} មិនទាន់មានអត្ថបទសន្ទនាទេ`, "error");
        return false;
      }
      const cue = buildStory3DDialogueCue(scene, sceneIndex, 0, voices, clipsByScene[scene.id]);
      const chosenVoice = voices.find((v) => v.id === cue.voiceId);
      setSynthesizingSceneIds((prev) => ({ ...prev, [scene.id]: true }));
      try {
        const res = await onSynthesizeDialogue(cue, signal, currentEngine);
        if (signal?.aborted) return false;
        if (!res.ok || !res.audioDataUrl) {
          showToast(res.error || `បង្កើតសំឡេងឈុត ${sceneIndex + 1} បរាជ័យ`, "error");
          return false;
        }
        const clipDur = Math.max(0.5, Number(res.durationSec) || 3);
        const clip: GeneratedSceneVoiceClip = {
          sceneId: scene.id,
          audioDataUrl: res.audioDataUrl,
          audioBase64: res.audioBase64,
          durationSec: clipDur,
          engineUsed: res.engineUsed,
          engineId: currentEngine,
          voiceId: cue.voiceId,
          voiceName: chosenVoice?.name || displayEngineLabel,
          text: cleanText,
        };
        setClipsByScene((prev) => ({ ...prev, [scene.id]: clip }));
        // Gently auto-fit scene duration if generated speech exceeds current slot
        const fittedDur = computeFittedSceneDuration(scene.durationSec, clipDur);
        if (fittedDur > scene.durationSec + 0.05) {
          setProject((prev) => ({
            ...prev,
            scenes: prev.scenes.map((sc) =>
              sc.id === scene.id ? { ...sc, durationSec: fittedDur } : sc
            ),
            updatedAt: new Date().toISOString(),
          }));
        }
        return true;
      } catch {
        if (!signal?.aborted) {
          showToast(`បង្កើតសំឡេងឈុត ${sceneIndex + 1} បរាជ័យ`, "error");
        }
        return false;
      } finally {
        setSynthesizingSceneIds((prev) => {
          const next = { ...prev };
          delete next[scene.id];
          return next;
        });
      }
    },
    [onSynthesizeDialogue, voices, clipsByScene, currentEngine, displayEngineLabel, showToast]
  );

  const handleSynthesizeAllVoices = useCallback(async () => {
    if (isBatchVoiceBusy) return;
    if (!onSynthesizeDialogue) {
      showToast("មិនទាន់ភ្ជាប់ប្រព័ន្ធ ApsaraVox ទេ", "error");
      return;
    }
    const targets = project.scenes
      .map((sc, idx) => ({ sc, idx }))
      .filter(({ sc }) => cleanSpokenDialogueText(sc.subtitleText).length > 0);
    if (targets.length === 0) {
      showToast("មិនទាន់មានអត្ថបទសន្ទនាក្នុងរឿង 3D ទេ", "error");
      return;
    }
    const ctrl = new AbortController();
    voiceAbortRef.current?.abort();
    voiceAbortRef.current = ctrl;
    setIsBatchVoiceBusy(true);
    setPreviewingVoiceSceneId(null);
    let okCount = 0;
    try {
      for (const { sc, idx } of targets) {
        if (ctrl.signal.aborted) break;
        const ok = await handleSynthesizeSceneVoice(sc, idx, ctrl.signal);
        if (ok) okCount += 1;
      }
      if (!ctrl.signal.aborted) {
        showToast(
          okCount === targets.length
            ? `⚡ បានបង្កើតសំឡេង ${displayEngineLabel} រួចរាល់ (${okCount}/${targets.length} ឈុត)!`
            : `បានបង្កើតសំឡេង ${okCount}/${targets.length} ឈុត`,
          okCount > 0 ? "ok" : "error"
        );
      }
    } finally {
      if (voiceAbortRef.current === ctrl) voiceAbortRef.current = null;
      setIsBatchVoiceBusy(false);
    }
  }, [isBatchVoiceBusy, onSynthesizeDialogue, project.scenes, handleSynthesizeSceneVoice, displayEngineLabel, showToast]);

  const handleTogglePreviewVoice = useCallback((sceneId: string) => {
    setIsPlaying(false);
    setPreviewingTrackId(null);
    dialogueSceneKeyRef.current = "";
    setPreviewingVoiceSceneId((prev) => (prev === sceneId ? null : sceneId));
  }, []);

  const handleSendStoryToStudio = useCallback(() => {
    if (!onSyncToStudio) return;
    const cues = buildDramaCuesFromStory3D(project.scenes, voices, clipsByScene);
    if (cues.length === 0) {
      showToast("មិនទាន់មានអត្ថបទសន្ទនាសម្រាប់បញ្ជូនទៅ Studio ទេ", "error");
      return;
    }
    onSyncToStudio(cues);
    showToast(`បានបញ្ជូនអត្ថបទសន្ទនា ${cues.length} ឈុតទៅ Studio Timeline!`);
  }, [onSyncToStudio, project.scenes, voices, clipsByScene, showToast]);

  const dialogueSceneCount = useMemo(
    () => project.scenes.filter((s) => s.subtitleText.trim().length > 0).length,
    [project.scenes]
  );

  const readyVoiceCount = useMemo(
    () =>
      project.scenes.filter((s) => {
        const clip = clipsByScene[s.id];
        return clip && s.subtitleText.trim() && clip.text.trim() === s.subtitleText.trim();
      }).length,
    [project.scenes, clipsByScene]
  );

  // Keep ref pointing at latest batch synthesizer without re-registering/cleaning up parent state
  batchFnRef.current = handleSynthesizeAllVoices;

  useEffect(() => {
    const token = pendingAutoVoiceRef.current;
    if (!token || project.updatedAt !== token) return;
    pendingAutoVoiceRef.current = null;
    if (onSynthesizeDialogue) {
      void handleSynthesizeAllVoices();
    } else {
      showToast("បានផ្ទុកឈុត & តួអង្គរួចរាល់ — សូមភ្ជាប់ ApsaraVox ដើម្បីបង្កើតសំឡេង", "ok");
    }
  }, [project.updatedAt, onSynthesizeDialogue, handleSynthesizeAllVoices, showToast]);

  const stableBatchInvoke = useCallback(() => batchFnRef.current(), []);

  useEffect(() => {
    registerBatchRef.current?.(stableBatchInvoke, {
      count: dialogueSceneCount,
      isBusy: isBatchVoiceBusy,
    });
  }, [stableBatchInvoke, dialogueSceneCount, isBatchVoiceBusy]);

  useEffect(() => {
    return () => {
      registerBatchRef.current?.(null, { count: 0, isBusy: false });
    };
  }, []);

  const handleChangeSceneAudio = useCallback(
    (nextAudio: Story3DSceneAudio) => {
      updateActiveScene((sc) => ({ ...sc, bgm: nextAudio }));
    },
    [updateActiveScene]
  );

  const handleTogglePreviewTrack = useCallback((trackId: Story3DBgmTrackId) => {
    setIsPlaying(false);
    setPreviewingTrackId((prev) => (prev === trackId ? null : trackId));
  }, []);

  const handleApplyMixToAll = useCallback(
    (mix: Pick<Story3DSceneAudio, "volume" | "ambienceVolume" | "fadeInSec" | "fadeOutSec">) => {
      setProject((prev) => ({
        ...prev,
        scenes: prev.scenes.map((sc) => {
          const cur = normalizeSceneAudio(sc.bgm);
          return {
            ...sc,
            bgm: {
              ...cur,
              volume: mix.volume,
              ambienceVolume: mix.ambienceVolume,
              fadeInSec: mix.fadeInSec,
              fadeOutSec: mix.fadeOutSec,
            },
          };
        }),
        updatedAt: new Date().toISOString(),
      }));
      showToast("បានអនុវត្តកម្រិត Mix លើគ្រប់ឈុត!");
    },
    [showToast]
  );

  const handleApplyLightingToAll = useCallback(
    (settings: Story3DLightingSettings) => {
      setProject((prev) => ({
        ...prev,
        scenes: prev.scenes.map((sc) => ({
          ...sc,
          lighting: { ...settings },
        })),
        updatedAt: new Date().toISOString(),
      }));
      showToast("បានអនុវត្តពន្លឺ & អ័ព្ទលើគ្រប់ឈុត!");
    },
    [showToast]
  );

  const handleApplyWeatherToAll = useCallback(
    (settings: Story3DWeatherSettings) => {
      const linked = isWeatherMoodLinkEnabled(settings);
      const spec = linked ? resolveWeatherMoodLink(settings) : null;
      setProject((prev) => ({
        ...prev,
        scenes: prev.scenes.map((sc) => ({
          ...sc,
          weather: { ...settings },
          ...(spec
            ? {
                lighting: { ...spec.lightingSettings },
                useEmotionLighting: true,
              }
            : {}),
        })),
        updatedAt: new Date().toISOString(),
      }));
      showToast(
        spec
          ? `បានអនុវត្តអាកាសធាតុ → ពន្លឺ (${spec.lightingLabelKm}) លើគ្រប់ឈុត!`
          : "បានអនុវត្តអាកាសធាតុលើគ្រប់ឈុត!"
      );
    },
    [showToast]
  );

  const handleWeatherChange = useCallback(
    (nextWeather: Story3DWeatherSettings) => {
      const linked = isWeatherMoodLinkEnabled(nextWeather);
      const spec = linked ? resolveWeatherMoodLink(nextWeather) : null;
      updateActiveScene((sc) => ({
        ...sc,
        weather: nextWeather,
        ...(spec
          ? {
              lighting: { ...spec.lightingSettings },
              useEmotionLighting: true,
            }
          : {}),
      }));
    },
    [updateActiveScene]
  );

  const handleApplyWeatherPipelineRow = useCallback(
    (spec: WeatherMoodLinkSpec) => {
      const primaryEmotion = spec.emotionBias[0];
      updateActiveScene((sc) => {
        const leadActor = sc.actors.find((a) => a.isSpeaking) ?? sc.actors[0] ?? null;
        return {
          ...sc,
          weather: { ...spec.weatherSettings, linkMoodPipeline: true },
          lighting: { ...spec.lightingSettings },
          useEmotionLighting: true,
          actors: sc.actors.map((actor) => {
            if (
              leadActor &&
              actor.id === leadActor.id &&
              !isStory3DWildlifeCharacterId(actor.characterId) &&
              !isStory3DVehicleCharacterId(actor.characterId)
            ) {
              return {
                ...actor,
                emotion: primaryEmotion,
                action: spec.beatCue.suggestedAction,
              };
            }
            return actor;
          }),
        };
      });
      showToast(
        `បានភ្ជាប់ ${spec.labelKm} → ${spec.lightingLabelKm} → ${DOLL_EMOTION_CATALOG[primaryEmotion].labelKm}`
      );
    },
    [showToast, updateActiveScene]
  );

  const handleApplyWeatherEmotionBias = useCallback(
    (emotion: DollEmotion, scope: "lead" | "all") => {
      updateActiveScene((sc) => {
        const leadActor = sc.actors.find((a) => a.isSpeaking) ?? sc.actors[0] ?? null;
        return {
          ...sc,
          useEmotionLighting: true,
          actors: sc.actors.map((actor) => {
            if (
              isStory3DWildlifeCharacterId(actor.characterId) ||
              isStory3DVehicleCharacterId(actor.characterId)
            ) {
              return actor;
            }
            if (scope === "all" || (leadActor && actor.id === leadActor.id)) {
              return { ...actor, emotion };
            }
            return actor;
          }),
        };
      });
      showToast(
        scope === "all"
          ? `បានអនុវត្តអារម្មណ៍ «${DOLL_EMOTION_CATALOG[emotion].labelKm}» លើតួទាំងអស់!`
          : `បានអនុវត្តអារម្មណ៍ «${DOLL_EMOTION_CATALOG[emotion].labelKm}» លើតួចម្បង!`
      );
    },
    [showToast, updateActiveScene]
  );

  const handleApplyWeatherBeatCue = useCallback(
    (spec: WeatherMoodLinkSpec) => {
      const targetAction = spec.beatCue.suggestedAction;
      updateActiveScene((sc) => {
        const leadActor = sc.actors.find((a) => a.isSpeaking) ?? sc.actors[0] ?? null;
        return {
          ...sc,
          actors: sc.actors.map((actor) => {
            if (
              leadActor &&
              actor.id === leadActor.id &&
              !isStory3DWildlifeCharacterId(actor.characterId) &&
              !isStory3DVehicleCharacterId(actor.characterId)
            ) {
              return {
                ...actor,
                action: targetAction,
                emotion: spec.emotionBias[0],
              };
            }
            return actor;
          }),
        };
      });
      showToast(`បានអនុវត្តកាយវិការ «${spec.beatCue.shortLabelKm}»`);
    },
    [showToast, updateActiveScene]
  );

  const handleAddScene = useCallback(() => {
    const newScene = createBlankStory3DScene(project.scenes.length);
    setProject((prev) => {
      const scenes = [...prev.scenes, newScene];
      return { ...prev, scenes, updatedAt: new Date().toISOString() };
    });
    const nextStart = computeStoryTotalDuration(project.scenes);
    setCurrentTimeSec(nextStart + 0.02);
    setSelectedActorId(newScene.actors[0]?.id ?? null);
    setInspectorTab("scene");
    showToast("បានបន្ថែមឈុតថ្មីរួចរាល់!");
  }, [project.scenes, showToast]);

  const handleDuplicateScene = useCallback(
    (index: number) => {
      const src = project.scenes[index];
      if (!src) return;
      const cloned: Story3DScene = {
        ...src,
        id: `scene-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        titleKm: `${src.titleKm} (ចម្លង)`,
        actors: src.actors.map((a, i) => ({
          ...a,
          id: `act-${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 5)}`,
        })),
      };
      setProject((prev) => {
        const scenes = [...prev.scenes];
        scenes.splice(index + 1, 0, cloned);
        return { ...prev, scenes, updatedAt: new Date().toISOString() };
      });
      const startAfter = getSceneStartTime(project.scenes, index) + Math.max(1, src.durationSec);
      setCurrentTimeSec(startAfter + 0.02);
      setSelectedActorId(cloned.actors[0]?.id ?? null);
      showToast("បានចម្លងឈុតរួចរាល់!");
    },
    [project.scenes, showToast]
  );

  const handleDeleteScene = useCallback(
    (index: number) => {
      if (project.scenes.length <= 1) return;
      const nextScenes = project.scenes.filter((_, i) => i !== index);
      setProject((prev) => ({ ...prev, scenes: nextScenes, updatedAt: new Date().toISOString() }));
      const targetIdx = Math.min(index, nextScenes.length - 1);
      setCurrentTimeSec(getSceneStartTime(nextScenes, targetIdx) + 0.02);
      setSelectedActorId(nextScenes[targetIdx]?.actors[0]?.id ?? null);
      showToast("បានលុបឈុតរួចរាល់");
    },
    [project.scenes, showToast]
  );

  const handleMoveScene = useCallback(
    (index: number, delta: -1 | 1) => {
      const target = index + delta;
      if (target < 0 || target >= project.scenes.length) return;
      const nextScenes = [...project.scenes];
      const [moved] = nextScenes.splice(index, 1);
      nextScenes.splice(target, 0, moved);
      setProject((prev) => ({ ...prev, scenes: nextScenes, updatedAt: new Date().toISOString() }));
      setCurrentTimeSec(getSceneStartTime(nextScenes, target) + 0.02);
    },
    [project.scenes]
  );

  const handleAddActor = useCallback(
    (characterId: Story3DCharacterId, keepTab = false) => {
      if (!activeScene) return;
      if (activeScene.actors.length >= 6) {
        showToast("ឈុតមួយអាចដាក់តួអង្គបានច្រើនបំផុត ៦ នាក់", "error");
        return;
      }
      const actor = createStory3DActor(characterId, activeScene.actors.length);
      updateActiveScene((sc) => ({
        ...sc,
        actors: [...sc.actors, actor],
      }));
      setSelectedActorId(actor.id);
      setShowAddActorPicker(false);
      if (!keepTab) {
        setInspectorTab("actors");
      }
      showToast(`បានបន្ថែម ${getStory3DCharacterMeta(characterId).nameKm}`);
    },
    [activeScene, updateActiveScene, showToast]
  );

  const handleRemoveActor = useCallback(
    (actorId: string) => {
      const target = activeScene?.actors.find((a) => a.id === actorId);
      if (target?.locked) {
        showToast("សូមដោះសោតួអង្គនេះមុនលុប!");
        return;
      }
      updateActiveScene((sc) => ({
        ...sc,
        actors: sc.actors
          .filter((a) => a.id !== actorId || a.locked)
          .map((a) =>
            a.seatAssignment?.vehicleActorId === actorId
              ? { ...a, seatAssignment: undefined }
              : a
          ),
      }));
      setManualDoorsByCar((prev) => {
        if (!(actorId in prev)) return prev;
        const next = { ...prev };
        delete next[actorId];
        return next;
      });
    },
    [activeScene, updateActiveScene, showToast]
  );

  const handleBoardActor = useCallback(
    (
      dollActorId: string,
      vehicleActorId: string,
      seatRole: Story3DCarSeatRole,
      doorMode?: Story3DCarDoorMode,
      ridingGesture?: Story3DRidingGesture
    ) => {
      updateActiveScene((sc) => ({
        ...sc,
        actors: sc.actors.map((a) => {
          if (a.id !== dollActorId) return a;
          return {
            ...a,
            seatAssignment: {
              vehicleActorId,
              seatRole,
              doorMode: doorMode ?? a.seatAssignment?.doorMode ?? "auto",
              ridingGesture: ridingGesture ?? a.seatAssignment?.ridingGesture ?? "auto",
            },
          };
        }),
      }));
      showToast(
        seatRole === "driver"
          ? "តួអង្គកំពុងបើកទ្វារ ចូលកៅអីអ្នកបើកបរ!"
          : "តួអង្គកំពុងបើកទ្វារ ចូលកៅអីអ្នកជិះ!"
      );
    },
    [updateActiveScene, showToast]
  );

  const handleExitActorFromCar = useCallback(
    (dollActorId: string) => {
      updateActiveScene((sc) => ({
        ...sc,
        actors: sc.actors.map((a) =>
          a.id === dollActorId ? { ...a, seatAssignment: undefined } : a
        ),
      }));
      showToast("តួអង្គកំពុងបើកទ្វារ ចេញពីឡាន!");
    },
    [updateActiveScene, showToast]
  );

  const handleUpdateSeatOptions = useCallback(
    (
      dollActorId: string,
      patch: {
        seatRole?: Story3DCarSeatRole;
        doorMode?: Story3DCarDoorMode;
        ridingGesture?: Story3DRidingGesture;
      }
    ) => {
      updateActiveScene((sc) => ({
        ...sc,
        actors: sc.actors.map((a) => {
          if (a.id !== dollActorId || !a.seatAssignment) return a;
          return {
            ...a,
            seatAssignment: {
              ...a.seatAssignment,
              ...patch,
            },
          };
        }),
      }));
    },
    [updateActiveScene]
  );

  const handleSetManualDoors = useCallback(
    (vehicleActorId: string, next: ManualCarDoorState) => {
      setManualDoorsByCar((prev) => ({
        ...prev,
        [vehicleActorId]: next,
      }));
    },
    []
  );

  const handleQuickSpawnCarAndBoard = useCallback(
    (dollActorId: string, vehicleId: Story3DVehicleCharacterId) => {
      if (!activeScene) return;
      if (activeScene.actors.length >= 6) {
        showToast("ឈុតមួយអាចដាក់តួអង្គបានច្រើនបំផុត ៦ នាក់", "error");
        return;
      }
      const doll = activeScene.actors.find((a) => a.id === dollActorId);
      const carActor = createStory3DActor(vehicleId, activeScene.actors.length);
      if (doll) {
        carActor.x = doll.x;
        carActor.z = doll.z;
        carActor.facingYaw = doll.facingYaw;
      }
      updateActiveScene((sc) => ({
        ...sc,
        actors: [
          ...sc.actors.map((a) =>
            a.id === dollActorId
              ? {
                  ...a,
                  seatAssignment: {
                    vehicleActorId: carActor.id,
                    seatRole: "driver" as const,
                    doorMode: "auto" as const,
                    ridingGesture: "auto" as const,
                  },
                }
              : a
          ),
          carActor,
        ],
      }));
      setSelectedActorId(dollActorId);
      setInspectorTab("actors");
      showToast(
        `បានដាក់ ${STORY3D_VEHICLE_CATALOG[vehicleId].nameKm} ហើយតួអង្គកំពុងចូលបើក!`
      );
    },
    [activeScene, updateActiveScene, showToast]
  );

  const handleSetSpeaker = useCallback(
    (actorId: string | "none") => {
      updateActiveScene((sc) => ({
        ...sc,
        actors: sc.actors.map((a) => ({
          ...a,
          isSpeaking: actorId !== "none" && a.id === actorId,
        })),
      }));
    },
    [updateActiveScene]
  );

  const handleCopyPrompt = useCallback(async () => {
    if (!promptPreview) return;
    await copyTextSafely(promptPreview);
    setCopiedPrompt(true);
    if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => setCopiedPrompt(false), 1800);
    showToast("បានចម្លង Prompt ឈុតរួចរាល់!");
  }, [promptPreview, showToast]);

  const handleSaveSnapshot = useCallback(() => {
    const dataUrl = viewportRef.current?.capturePngDataUrl();
    if (!dataUrl) {
      showToast("មិនអាចថតរូប 3D បានទេ", "error");
      return;
    }
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `story3d-scene-${activeSceneIndex + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("បានទាញយករូបភាព PNG!");
  }, [activeSceneIndex, showToast]);

  const handleSelectStageFormat = useCallback(
    (formatId: Story3DStageFormatId) => {
      const preset = STORY3D_STAGE_FORMAT_PRESETS.find((f) => f.id === formatId);
      if (!preset) return;
      setStageFormatId(formatId);
      try {
        localStorage.setItem("apsara_story3d_video_format", formatId);
      } catch {
        // ignore storage errors
      }
      const res = STORY3D_WEBM_RESOLUTION_PRESETS.find((r) => r.id === preset.webmPresetId);
      if (res) {
        setWebmConfig((prev) => ({
          ...prev,
          resolutionPreset: res.id,
          width: res.width,
          height: res.height,
        }));
      }
      showToast(`បានប្តូរទំហំវីដេអូ 3D៖ ${preset.tooltipKm}`);
    },
    [showToast]
  );

  const handleStartWebmExport = useCallback(
    (selectedConfig: Story3DWebmExportConfig) => {
      setWebmConfig(selectedConfig);
      const matchedFormat = resolveStageFormatFromWebmPreset(selectedConfig.resolutionPreset);
      if (matchedFormat) {
        setStageFormatId(matchedFormat);
        try {
          localStorage.setItem("apsara_story3d_video_format", matchedFormat);
        } catch {
          // ignore storage errors
        }
      }
      setWebmModalOpen(false);
      setFreeOrbit(false);

      const safeIdx = Math.max(0, activeSceneIndex);
      const sceneStartSec = project.scenes
        .slice(0, safeIdx)
        .reduce((sum, s) => sum + Math.max(1, s.durationSec), 0);
      const activeDur = activeScene?.durationSec ?? totalDuration;
      const targetDurationSec = computeWebmTargetDurationSec(
        selectedConfig.scope,
        activeDur,
        totalDuration
      );

      if (selectedConfig.scope === "scene") {
        setCurrentTimeSec(sceneStartSec);
        recordingTargetEndRef.current = Math.min(totalDuration, sceneStartSec + activeDur);
      } else if (selectedConfig.scope === "project") {
        setCurrentTimeSec(0);
        recordingTargetEndRef.current = totalDuration;
      } else {
        recordingTargetEndRef.current = null;
      }

      const started = viewportRef.current?.startRecording(
        (result) => {
          recordingTargetEndRef.current = null;
          setIsRecording(false);
          setRecordingInfo(null);
          if (!result || !result.blob || result.blob.size === 0) {
            return;
          }
          const wantsMp4 = (selectedConfig.format ?? "mp4") === "mp4";
          const triggerDownload = (blob: Blob, filename: string) => {
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.setTimeout(() => URL.revokeObjectURL(url), 4000);
          };

          if (!wantsMp4) {
            const filename = buildStory3DVideoFilename(
              project.titleKm,
              selectedConfig,
              safeIdx,
              "webm"
            );
            triggerDownload(result.blob, filename);
            showToast(
              `បានទាញយកវីដេអូ WebM ${result.width}×${result.height} · ${result.fps}fps (${formatWebmByteSize(result.blob.size)})`
            );
            return;
          }

          setIsConvertingMp4(true);
          void convertRecordedVideoToMp4(result.blob, selectedConfig)
            .then((conv) => {
              const filename = buildStory3DVideoFilename(
                project.titleKm,
                selectedConfig,
                safeIdx,
                conv.ext
              );
              triggerDownload(conv.blob, filename);
              if (conv.ext === "mp4") {
                showToast(
                  `បាននាំចេញវីដេអូ MP4 (H.264) ${result.width}×${result.height} · ${result.fps}fps (${formatWebmByteSize(conv.blob.size)})`
                );
              } else {
                showToast(
                  `បម្លែង MP4 មិនបានសម្រេច (${conv.fallbackReason || "fallback"}) — បានរក្សាទុកជា .webm ជំនួស`,
                  "error"
                );
              }
            })
            .finally(() => {
              setIsConvertingMp4(false);
            });
        },
        {
          config: selectedConfig,
          onProgress: (stats) => {
            setRecordingInfo((prev) =>
              prev
                ? {
                    ...prev,
                    elapsedSec: stats.elapsedSec,
                    framesCaptured: stats.framesCaptured,
                    estimatedBytes: stats.estimatedBytes,
                  }
                : null
            );
          },
        }
      );

      if (started) {
        setRecordingInfo({
          config: selectedConfig,
          targetDurationSec,
          elapsedSec: 0,
          framesCaptured: 0,
          estimatedBytes: 0,
        });
        setIsRecording(true);
        setIsPlaying(true);
      } else {
        recordingTargetEndRef.current = null;
        showToast("មិនអាចថតវីដេអូបានលើឧបករណ៍នេះទេ", "error");
      }
    },
    [activeScene, activeSceneIndex, project.scenes, project.titleKm, showToast, totalDuration]
  );

  const handleStopRecording = useCallback((cancel = false) => {
    recordingTargetEndRef.current = null;
    viewportRef.current?.stopRecording(cancel);
    setIsPlaying(false);
    if (cancel) {
      setIsRecording(false);
      setRecordingInfo(null);
      showToast("បានបោះបង់ការថតវីដេអូ");
    }
  }, [showToast]);

  const handleToggleRecord = useCallback(() => {
    if (isRecording) {
      handleStopRecording(false);
      return;
    }
    setShowTemplatePicker(false);
    setShowAddActorPicker(false);
    setConfirmReset(false);
    setWebmModalOpen(true);
  }, [isRecording, handleStopRecording]);

  const handleOpenProjectIO = useCallback((tab: Story3DProjectIOTab) => {
    setShowTemplatePicker(false);
    setShowAddActorPicker(false);
    setConfirmReset(false);
    setProjectIOModal({ open: true, tab });
  }, []);

  const handleCloseProjectIO = useCallback(() => {
    setProjectIOModal((prev) => ({ ...prev, open: false }));
  }, []);

  const handleExportDownloaded = useCallback(
    (filename: string, scope: Story3DExportScope) => {
      showToast(
        scope === "scene"
          ? `បាននាំចេញឈុតបច្ចុប្បន្ន → ${filename}`
          : `បាននាំចេញគម្រោង → ${filename}`
      );
    },
    [showToast]
  );

  const handleExportCopied = useCallback(
    (scope: Story3DExportScope) => {
      showToast(
        scope === "scene" ? "បានចម្លង JSON ឈុតបច្ចុប្បន្ន!" : "បានចម្លង JSON គម្រោង!"
      );
    },
    [showToast]
  );

  const handleApplyProjectImport = useCallback(
    (incomingRaw: Story3DProject, mode: Story3DImportMode, warningsCount: number) => {
      const incoming: Story3DProject = {
        ...incomingRaw,
        scenes: incomingRaw.scenes.map((sc) => ({
          ...sc,
          subtitleText: cleanSpokenDialogueText(sc.subtitleText),
        })),
      };
      if (mode === "replace") {
        voiceAbortRef.current?.abort();
        voiceAbortRef.current = null;
        if (dialogueAudioRef.current) {
          dialogueAudioRef.current.pause();
          dialogueAudioRef.current.src = "";
          dialogueSceneKeyRef.current = "";
        }
        if (isRecording) {
          viewportRef.current?.stopRecording();
          setIsRecording(false);
        }
        setClipsByScene({});
        setSynthesizingSceneIds({});
        setIsBatchVoiceBusy(false);
        setPositionHistory({});
        setPreviewingTrackId(null);
        setPreviewingVoiceSceneId(null);
        setIsDialogueSpeaking(false);
        setFreeOrbit(false);
        setConfirmReset(false);
        setIsPlaying(false);
        setCurrentTimeSec(0);
        const { project: nextProject } = mergeImportedScenes(project, incoming, "replace");
        setProject(nextProject);
        const firstScene = nextProject.scenes[0];
        setSelectedActorId(
          firstScene?.actors.find((a) => a.isSpeaking)?.id ??
            firstScene?.actors[0]?.id ??
            null
        );
        const suffix = warningsCount > 0 ? ` (រំលងការព្រមាន ${warningsCount})` : "";
        showToast(`បាននាំចូលគម្រោង «${nextProject.titleKm}»${suffix}`);
        return;
      }

      const { project: mergedProject, insertedSceneIndex } = mergeImportedScenes(
        project,
        incoming,
        "append"
      );
      setProject(mergedProject);
      setIsPlaying(false);
      setCurrentTimeSec(getSceneStartTime(mergedProject.scenes, insertedSceneIndex));
      const insertedScene = mergedProject.scenes[insertedSceneIndex];
      setSelectedActorId(
        insertedScene?.actors.find((a) => a.isSpeaking)?.id ??
          insertedScene?.actors[0]?.id ??
          null
      );
      const suffix = warningsCount > 0 ? ` (ការព្រមាន ${warningsCount})` : "";
      showToast(`បានបន្ថែម ${incoming.scenes.length} ឈុតចូលគម្រោង!${suffix}`);
    },
    [project, isRecording, showToast]
  );

  const handleResetDemo = useCallback(() => {
    const fresh = createDefaultStory3DProject();
    setProject(fresh);
    setPositionHistory({});
    setCurrentTimeSec(0);
    setIsPlaying(false);
    setPreviewingTrackId(null);
    setFreeOrbit(false);
    setConfirmReset(false);
    setSelectedActorId(fresh.scenes[0]?.actors[0]?.id ?? null);
    showToast("បានស្ដាររឿងគំរូដើមឡើងវិញ!");
  }, [showToast]);

  const handleLoadTemplate = useCallback(
    (templateId: Story3DTemplateId) => {
      const nextProj = createStory3DFromTemplate(templateId);
      setProject(nextProj);
      setPositionHistory({});
      setCurrentTimeSec(0);
      setIsPlaying(false);
      setPreviewingTrackId(null);
      setFreeOrbit(false);
      setShowTemplatePicker(false);
      setShowToolsMenu(false);
      setSelectedActorId(nextProj.scenes[0]?.actors.find((a) => a.isSpeaking)?.id ?? nextProj.scenes[0]?.actors[0]?.id ?? null);
      showToast(`បានផ្ទុករឿងគំរូ «${nextProj.titleKm}»!`);
    },
    [showToast]
  );

  const handleSaveCustomPreset = useCallback(() => {
    if (!activeScene) return;
    const liveTransforms = viewportRef.current?.getLiveActorTransforms() ?? {};
    const preset = buildCustomScenePreset(activeScene, presetNameDraft, liveTransforms);
    const result = saveCustomScenePreset(preset);
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    setCustomPresets(result.presets);
    setPresetNameDraft("");
    showToast(
      `បានរក្សាទុក Preset «${preset.name}» (${preset.actors.length} តួ · ${preset.props.length} វត្ថុ) ក្នុង localStorage!`
    );
  }, [activeScene, presetNameDraft, showToast]);

  const handleApplyCustomPreset = useCallback(
    (preset: Story3DCustomScenePreset) => {
      updateActiveScene((sc) => applyCustomScenePresetToScene(sc, preset));
      setPositionHistory({});
      setSelectedPropId(null);
      setSelectedActorId(preset.actors[0]?.id ?? null);
      viewportRef.current?.resetNavigation();
      setShowPresetPopover(false);
      setShowToolsMenu(false);
      showToast(`បានផ្ទុក Preset «${preset.name}»!`);
    },
    [updateActiveScene, showToast]
  );

  const handleDownloadCustomPreset = useCallback(
    (preset: Story3DCustomScenePreset) => {
      const jsonText = exportCustomScenePresetJson(preset);
      const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = buildCustomPresetFilename(preset.name);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast(`បានទាញយក «${buildCustomPresetFilename(preset.name)}»!`);
    },
    [showToast]
  );

  const handleDeleteCustomPreset = useCallback(
    (presetId: string) => {
      const next = deleteCustomScenePreset(presetId);
      setCustomPresets(next);
      showToast("បានលុប Preset ផ្ទាល់ខ្លួន!");
    },
    [showToast]
  );

  const handleExportSrt = useCallback(() => {
    const srt = exportStorySrt(project.scenes);
    if (!srt.trim()) {
      showToast("មិនទាន់មានអត្ថបទសន្ទនាសម្រាប់នាំចេញ SRT ទេ", "error");
      return;
    }
    const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${project.titleKm.replace(/\s+/g, "-") || "story-3d"}.srt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast("បានទាញយកឯកសារអក្សររត់ .SRT!");
  }, [project.scenes, project.titleKm, showToast]);

  const handleAssistiveTouchAction = useCallback(
    (id: Story3DTouchItemId) => {
      switch (id) {
        case "ai-story":
          setCinemaInspectorTab(null);
          setAiStoryOpen(true);
          break;
        case "story-scanner":
          setCinemaInspectorTab(null);
          setScannerPrefill(null);
          setStoryScannerOpen(true);
          break;
        case "site-extractor":
          setCinemaInspectorTab(null);
          setSiteExtractorOpen(true);
          break;
        case "prompt-assembler":
          setCinemaInspectorTab(null);
          setPromptAssemblerOpen(true);
          break;
        case "literacy-guide":
          setCinemaInspectorTab(null);
          setShowLiteracyGuide(true);
          break;
        case "khmer-quiz":
          setCinemaInspectorTab(null);
          setQuizOverlay({ open: true, startIdx: 0 });
          break;
        case "copy-prompt":
          void handleCopyPrompt();
          break;
        case "templates":
          setCinemaInspectorTab(null);
          setShowPresetPopover(false);
          setShowTemplatePicker(true);
          setShowToolsMenu(true);
          break;
        case "presets":
          setCinemaInspectorTab(null);
          setShowTemplatePicker(false);
          setShowPresetPopover(true);
          setShowToolsMenu(true);
          break;
        case "export-srt":
          handleExportSrt();
          break;
        case "export-json":
          setCinemaInspectorTab(null);
          handleOpenProjectIO("export");
          break;
        case "import-json":
          setCinemaInspectorTab(null);
          handleOpenProjectIO("import");
          break;
        case "export-webm":
          setCinemaInspectorTab(null);
          handleToggleRecord();
          break;
        case "snapshot":
          handleSaveSnapshot();
          break;
        case "add-scene":
          handleAddScene();
          break;
        case "synth-voices":
          void handleSynthesizeAllVoices();
          break;
        case "tab-scene":
          setInspectorTab("scene");
          if (isCinemaMode) {
            setCinemaInspectorTab((prev) => (prev === "scene" ? null : "scene"));
          }
          break;
        case "tab-actors":
          setInspectorTab("actors");
          if (isCinemaMode) {
            setCinemaInspectorTab((prev) => (prev === "actors" ? null : "actors"));
          }
          break;
        case "tab-props":
          setInspectorTab("props");
          if (isCinemaMode) {
            setCinemaInspectorTab((prev) => (prev === "props" ? null : "props"));
          }
          break;
        case "tab-audio":
          setInspectorTab("audio");
          if (isCinemaMode) {
            setCinemaInspectorTab((prev) => (prev === "audio" ? null : "audio"));
          }
          break;
        case "toggle-play":
          handleTogglePlay();
          break;
        case "toggle-subtitles": {
          const nextVal = !showSubtitles;
          setShowSubtitles(nextVal);
          showToast(
            nextVal
              ? `បានបើក អក្សររត់ លើឈុតទាំងអស់ (${project.scenes.length} ឈុត)`
              : `បានបិទ អក្សររត់ លើឈុតទាំងអស់ (${project.scenes.length} ឈុត)`
          );
          break;
        }
        case "toggle-cinema":
          setIsCinemaMode((prev) => !prev);
          break;
        case "toggle-orbit":
          setFreeOrbit((prev) => !prev);
          break;
        case "toggle-snap":
          setSnapEnabled((prev) => !prev);
          break;
        case "toggle-mute":
          setGlobalAudioMuted((prev) => !prev);
          break;
      }
    },
    [
      handleCopyPrompt,
      handleExportSrt,
      handleOpenProjectIO,
      handleToggleRecord,
      handleSaveSnapshot,
      handleAddScene,
      handleSynthesizeAllVoices,
      handleTogglePlay,
      isCinemaMode,
      showSubtitles,
      showToast,
      project.scenes.length,
    ]
  );

  // Creator keyboard shortcuts: Space = Play/Pause, Arrows = Prev/Next scene
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      const tag = (ev.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (ev.code === "Space") {
        ev.preventDefault();
        handleTogglePlay();
      } else if (ev.code === "ArrowRight") {
        ev.preventDefault();
        jumpToScene(Math.min(project.scenes.length - 1, activeSceneIndex + 1));
      } else if (ev.code === "ArrowLeft") {
        ev.preventDefault();
        jumpToScene(Math.max(0, activeSceneIndex - 1));
      } else if (ev.code === "Escape" && isCinemaMode) {
        if (cinemaInspectorTab !== null) {
          setCinemaInspectorTab(null);
        } else {
          setIsCinemaMode(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    handleTogglePlay,
    jumpToScene,
    activeSceneIndex,
    project.scenes.length,
    isCinemaMode,
    cinemaInspectorTab,
  ]);

  const activeSpeakerId = activeScene?.actors.find((a) => a.isSpeaking)?.id ?? "none";

  return (
    <section
      data-testid="story3d-studio"
      className="flex-1 min-h-0 flex flex-col gap-2 p-2.5 sm:p-3 bg-[#0B0E14] text-slate-100"
    >
      {/* Subtle floating status toast (zero layout shift) */}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-50 pointer-events-none px-3.5 py-2 rounded-lg text-xs font-medium border shadow-[0_10px_30px_rgba(0,0,0,0.55)] ${
            toast.kind === "error"
              ? "bg-rose-950/95 border-rose-400/50 text-rose-100"
              : "bg-emerald-950/95 border-emerald-400/45 text-emerald-100"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Main Split Workspace: Stage + Storyboard (Left) | Inspector (Right, matched height) */}
      <div
        className={`flex-1 min-h-0 grid grid-cols-1 gap-3 ${
          isCinemaMode ? "" : "lg:grid-cols-[minmax(0,1fr)_360px] lg:items-stretch"
        }`}
      >
        {/* LEFT: 3D Stage Viewport & Controls */}
        <div className="flex flex-col gap-2 min-w-0 min-h-0">
          {/* Left Tool Rail + 3D Stage Viewport (pinned below header on scroll) */}
          <div
            data-testid="story3d-stage-sticky-row"
            className={`flex flex-col sm:flex-row items-stretch gap-2 min-w-0 ${
              isCinemaMode
                ? ""
                : "sm:sticky sm:top-[52px] sm:z-30 sm:bg-[#0B0E14] sm:pt-1 sm:pb-1.5 sm:shadow-[0_10px_24px_rgba(0,0,0,0.42)]"
            }`}
          >
            <aside
              data-testid="story3d-stage-left-toolbar"
              aria-label="ឧបករណ៍រឿង 3D"
              className="sm:w-[168px] shrink-0 flex flex-row sm:flex-col flex-wrap sm:flex-nowrap gap-1.5 p-2 rounded-xl bg-[#0F141E] border border-white/10 shadow-[0_8px_28px_rgba(0,0,0,0.35)]"
            >
              {/* Story Title & Quick Info */}
              <div
                title={`ស្ទូឌីយោបង្កើតរឿង 3D · តួអង្គខ្មែរ ${DOLL_MYTHIC_IDS.length + DOLL_PEOPLE_IDS.length + DOLL_KHMER_FEMALE_LIFE_IDS.length + DOLL_KHMER_MALE_LIFE_IDS.length} · ចិន ${DOLL_CHINESE_IDS.length + DOLL_CHINESE_LIFE_IDS.length + DOLL_CHINESE_FEMALE_LIFE_IDS.length} · ជប៉ុន ${DOLL_JAPANESE_IDS.length + DOLL_JAPANESE_MALE_LIFE_IDS.length + DOLL_JAPANESE_FEMALE_LIFE_IDS.length} · កូរ៉េ ${DOLL_KOREAN_MALE_LIFE_IDS.length + DOLL_KOREAN_FEMALE_LIFE_IDS.length} · ឥណ្ឌា ${DOLL_INDIAN_IDS.length + DOLL_INDIAN_MALE_LIFE_IDS.length + DOLL_INDIAN_FEMALE_LIFE_IDS.length} · ថៃ ${DOLL_THAI_MALE_LIFE_IDS.length + DOLL_THAI_FEMALE_LIFE_IDS.length} · វៀតណាម ${DOLL_VIETNAMESE_MALE_LIFE_IDS.length + DOLL_VIETNAMESE_FEMALE_LIFE_IDS.length} · ហ្វីលីពីន ${DOLL_FILIPINO_MALE_LIFE_IDS.length + DOLL_FILIPINO_FEMALE_LIFE_IDS.length} · ម៉ាឡេស៊ី ${DOLL_MALAYSIAN_MALE_LIFE_IDS.length + DOLL_MALAYSIAN_FEMALE_LIFE_IDS.length} · អង់គ្លេស ${DOLL_ENGLISH_MALE_LIFE_IDS.length + DOLL_ENGLISH_FEMALE_LIFE_IDS.length} · បារាំង ${DOLL_FRENCH_MALE_LIFE_IDS.length + DOLL_FRENCH_FEMALE_LIFE_IDS.length} · រុស្ស៊ី ${DOLL_RUSSIAN_MALE_LIFE_IDS.length + DOLL_RUSSIAN_FEMALE_LIFE_IDS.length} · អាមេរិក ${DOLL_AMERICAN_MALE_LIFE_IDS.length + DOLL_AMERICAN_FEMALE_LIFE_IDS.length} · ម៉ុងគោល ${DOLL_MONGOLIAN_MALE_LIFE_IDS.length + DOLL_MONGOLIAN_FEMALE_LIFE_IDS.length} · ឡាន ${STORY3D_CAR_IDS.length} · ម៉ូតូ/កង់/ទូក ${STORY3D_RIDE_IDS.length} · យន្តហោះ ${STORY3D_AIRCRAFT_IDS.length} · សព្វាវុធ ${STORY3D_MILITARY_IDS.length} · សត្វព្រៃ ${STORY3D_WILDLIFE_IDS.length}`}
                className="w-full flex flex-col gap-1 pb-2 mb-0.5 border-b border-white/10"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-400/25 to-orange-500/20 border border-amber-300/35 flex items-center justify-center shrink-0">
                    <Film className="w-3.5 h-3.5 text-amber-300" />
                  </div>
                  <input
                    type="text"
                    aria-label="ចំណងជើងរឿង 3D"
                    value={project.titleKm}
                    onChange={(e) =>
                      setProject((prev) => ({
                        ...prev,
                        titleKm: e.target.value,
                        updatedAt: new Date().toISOString(),
                      }))
                    }
                    className="w-full min-w-0 bg-transparent border-b border-transparent focus:border-amber-400/60 focus:outline-none text-xs font-bold text-amber-50 truncate"
                    placeholder="ឈ្មោះរឿង 3D..."
                  />
                </div>
                <span className="self-start px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[10px] font-mono text-amber-200">
                  {project.scenes.length} ឈុត · {formatStoryTime(totalDuration)}
                </span>
              </div>

              {/* Unified Story Actions Menu: Copy Prompt, Templates, Presets, SRT, JSON, Open */}
              <div className="relative sm:w-full">
                <button
                  ref={toolsMenuAnchorRef}
                  type="button"
                  data-testid="story3d-tools-menu-btn"
                  aria-haspopup="dialog"
                  aria-expanded={showToolsMenu}
                  aria-label="ម៉ឺនុយគម្រោង និងគំរូ (ចម្លង Prompt, រឿងគំរូ, រក្សា Preset, SRT, JSON, បើក)"
                  title="ចម្លង Prompt · រឿងគំរូ · រក្សា Preset · SRT · JSON · បើក"
                  onClick={() => {
                    if (showToolsMenu) {
                      closeToolsMenu();
                    } else {
                      setShowTemplatePicker(false);
                      setShowPresetPopover(false);
                      setShowToolsMenu(true);
                    }
                  }}
                  className={`inline-flex items-center justify-between gap-1.5 sm:w-full px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                    showToolsMenu
                      ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                      : copiedPrompt
                        ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-100"
                        : "bg-white/[0.05] border-white/10 text-slate-200 hover:bg-white/[0.1]"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    {copiedPrompt ? (
                      <Check className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                    ) : (
                      <FolderOpen className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                    )}
                    <span className="truncate">
                      {copiedPrompt ? "បានចម្លង Prompt" : "ឯកសារ & គំរូ"}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 text-slate-400 transition-transform ${
                      showToolsMenu ? "rotate-180 text-amber-200" : ""
                    }`}
                  />
                </button>

                <ViewportClampedPopover
                  open={showToolsMenu}
                  anchorRef={toolsMenuAnchorRef}
                  onClose={closeToolsMenu}
                  preferredWidth={304}
                  align="left"
                  preferredPlacement="bottom"
                  gap={6}
                  ariaLabel="ម៉ឺនុយឯកសារ និងគំរូ"
                  testId="story3d-tools-menu-popover"
                  className="rounded-xl border-amber-300/30 p-2 shadow-[0_14px_40px_rgba(0,0,0,0.65)]"
                >
                  {showTemplatePicker ? (
                    <div
                      data-testid="story3d-templates-menu"
                      className="flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/10">
                        <button
                          type="button"
                          onClick={() => setShowTemplatePicker(false)}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-medium text-amber-200 hover:bg-white/[0.08] cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>ត្រឡប់</span>
                        </button>
                        <span className="text-[11px] font-semibold text-amber-100 truncate">
                          ជ្រើសរឿងគំរូ 3D ភ្លាមៗ
                        </span>
                        <button
                          type="button"
                          aria-label="បិទម៉ឺនុយ"
                          onClick={closeToolsMenu}
                          className="p-0.5 rounded text-slate-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex flex-col gap-1.5 max-h-[56vh] overflow-y-auto pr-0.5">
                        {STORY3D_TEMPLATES.map((tpl) => (
                          <button
                            key={tpl.id}
                            type="button"
                            data-testid={`story3d-tpl-${tpl.id}`}
                            onClick={() => handleLoadTemplate(tpl.id)}
                            className="text-left px-2.5 py-2 rounded-lg bg-white/[0.04] hover:bg-amber-400/15 border border-white/10 hover:border-amber-300/50 transition cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: tpl.accentSwatch }}
                              />
                              <span className="text-xs font-semibold text-white truncate">{tpl.titleKm}</span>
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5 pl-4.5">{tpl.descKm}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : showPresetPopover ? (
                    <div
                      data-testid="story3d-presets-popover"
                      className="flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2 pb-1 border-b border-white/10">
                        <button
                          type="button"
                          onClick={() => setShowPresetPopover(false)}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-medium text-sky-200 hover:bg-white/[0.08] cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>ត្រឡប់</span>
                        </button>
                        <span className="text-[11px] font-semibold text-sky-100 truncate">
                          រក្សាទុកឈុត & ទីតាំងតួ
                        </span>
                        <button
                          type="button"
                          aria-label="បិទផ្ទាំង Preset"
                          onClick={closeToolsMenu}
                          className="p-0.5 rounded text-slate-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <input
                          type="text"
                          data-testid="story3d-preset-name-input"
                          value={presetNameDraft}
                          onChange={(e) => setPresetNameDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleSaveCustomPreset();
                            }
                          }}
                          placeholder={activeScene?.titleKm || "ឈ្មោះ Preset ថ្មី..."}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#090C12] border border-white/15 text-[11px] text-white placeholder:text-slate-500 focus:border-sky-400/65 focus:outline-none"
                        />
                        <button
                          type="button"
                          data-testid="story3d-save-preset-confirm"
                          onClick={handleSaveCustomPreset}
                          disabled={!activeScene}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/25 border border-sky-400/60 text-sky-100 hover:bg-sky-500/35 disabled:opacity-45 text-[11px] font-semibold transition cursor-pointer"
                        >
                          <BookmarkPlus className="w-3.5 h-3.5 shrink-0" />
                          <span>រក្សាទុក JSON Preset</span>
                        </button>
                      </div>

                      <div className="border-t border-white/10 pt-2 flex flex-col gap-1.5 max-h-[42vh] overflow-y-auto pr-0.5">
                        <div className="text-[10px] font-semibold text-slate-400">
                          Preset ដែលបានរក្សាទុក ({customPresets.length})
                        </div>
                        {customPresets.length === 0 ? (
                          <div className="text-[10.5px] text-slate-500 text-center py-2">
                            មិនទាន់មាន Preset ផ្ទាល់ខ្លួនទេ
                          </div>
                        ) : (
                          customPresets.map((preset) => (
                            <div
                              key={preset.id}
                              className="flex flex-col gap-1 px-2 py-1.5 rounded-lg bg-white/[0.04] border border-white/10"
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-semibold text-white truncate">
                                  {preset.name}
                                </span>
                                <span className="text-[9.5px] font-mono text-slate-400 shrink-0">
                                  {preset.actors.length} តួ · {preset.props.length} វត្ថុ
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  data-testid={`story3d-load-preset-${preset.id}`}
                                  onClick={() => handleApplyCustomPreset(preset)}
                                  className="flex-1 px-2 py-1 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-100 hover:bg-emerald-500/30 text-[10px] font-semibold cursor-pointer"
                                >
                                  ប្រើ Preset
                                </button>
                                <button
                                  type="button"
                                  title="ទាញយក JSON"
                                  onClick={() => handleDownloadCustomPreset(preset)}
                                  className="p-1 rounded bg-white/[0.06] border border-white/10 text-slate-200 hover:bg-white/[0.12] cursor-pointer"
                                >
                                  <Download className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  title="លុប Preset"
                                  onClick={() => handleDeleteCustomPreset(preset.id)}
                                  className="p-1 rounded bg-white/[0.06] border border-white/10 text-slate-400 hover:text-rose-200 hover:border-rose-400/40 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2 px-1.5 pb-1 border-b border-white/10">
                        <span className="text-[11px] font-semibold text-amber-200">
                          ឯកសារ & គំរូរឿង
                        </span>
                        <button
                          type="button"
                          aria-label="បិទម៉ឺនុយ"
                          onClick={closeToolsMenu}
                          className="p-0.5 rounded text-slate-400 hover:text-white cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* 1. Copy Prompt */}
                      <button
                        type="button"
                        data-testid="story3d-copy-prompt"
                        data-copied={copiedPrompt ? "1" : "0"}
                        onClick={() => void handleCopyPrompt()}
                        className={`w-full inline-flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium border transition cursor-pointer ${
                          copiedPrompt
                            ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-100"
                            : "bg-white/[0.04] border-white/10 text-slate-100 hover:bg-white/[0.1]"
                        }`}
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          {copiedPrompt ? (
                            <Check className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                          )}
                          <span className="truncate">{copiedPrompt ? "បានចម្លង" : "ចម្លង Prompt"}</span>
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">ឈុតនេះ</span>
                      </button>

                      {/* 2. Templates Picker */}
                      <button
                        type="button"
                        data-testid="story3d-templates-btn"
                        onClick={() => {
                          setShowPresetPopover(false);
                          setShowTemplatePicker(true);
                        }}
                        className="w-full inline-flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/10 text-slate-100 hover:bg-amber-400/15 hover:border-amber-300/45 transition cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <LayoutGrid className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                          <span className="truncate">រឿងគំរូ</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 shrink-0">
                          <span>{STORY3D_TEMPLATES.length}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </button>

                      {/* 3. Save / Load Custom Preset */}
                      <button
                        type="button"
                        data-testid="story3d-save-preset-btn"
                        onClick={() => {
                          setShowTemplatePicker(false);
                          setShowPresetPopover(true);
                        }}
                        aria-label="រក្សាទុកឈុត 3D ជា JSON Preset"
                        title="រក្សាទុកការរៀបចំឆាក 3D និងទីតាំងតួអង្គបច្ចុប្បន្នជា JSON Preset ក្នុង localStorage"
                        className="w-full inline-flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/10 text-slate-100 hover:bg-sky-500/15 hover:border-sky-400/45 transition cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <BookmarkPlus className="w-3.5 h-3.5 shrink-0 text-sky-300" />
                          <span className="truncate">
                            រក្សា Preset{customPresets.length > 0 ? ` (${customPresets.length})` : ""}
                          </span>
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </button>

                      <div className="my-0.5 border-t border-white/10" />

                      {/* 4. Export SRT */}
                      <button
                        type="button"
                        data-testid="story3d-export-srt"
                        onClick={() => {
                          closeToolsMenu();
                          handleExportSrt();
                        }}
                        aria-label="នាំចេញ SRT"
                        className="w-full inline-flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/10 text-slate-100 hover:bg-cyan-500/15 hover:border-cyan-400/45 transition cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <FileText className="w-3.5 h-3.5 shrink-0 text-cyan-300" />
                          <span className="truncate">SRT</span>
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">នាំចេញអត្ថបទរង</span>
                      </button>

                      {/* 5. Export JSON */}
                      <button
                        type="button"
                        data-testid="story3d-export-json"
                        onClick={() => {
                          closeToolsMenu();
                          handleOpenProjectIO("export");
                        }}
                        aria-label="នាំចេញ JSON"
                        className="w-full inline-flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/10 text-slate-100 hover:bg-emerald-500/15 hover:border-emerald-400/45 transition cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <Download className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                          <span className="truncate">JSON</span>
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">នាំចេញគម្រោង</span>
                      </button>

                      {/* 6. Open / Import JSON */}
                      <button
                        type="button"
                        data-testid="story3d-import-json"
                        onClick={() => {
                          closeToolsMenu();
                          handleOpenProjectIO("import");
                        }}
                        aria-label="នាំចូលឯកសារ JSON"
                        className="w-full inline-flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/10 text-slate-100 hover:bg-violet-500/15 hover:border-violet-400/45 transition cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <Upload className="w-3.5 h-3.5 shrink-0 text-violet-300" />
                          <span className="truncate">បើក</span>
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">នាំចូល JSON</span>
                      </button>
                    </div>
                  )}
                </ViewportClampedPopover>
              </div>

              <button
                type="button"
                data-testid="story3d-literacy-guide-btn"
                onClick={() => setShowLiteracyGuide(true)}
                title="មូលដ្ឋានអក្សរសាស្ត្រខ្មែរសម្រាប់វីដេអូ 3D កុមារ"
                className="inline-flex items-center justify-start gap-1.5 sm:w-full px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-500/12 border border-amber-300/35 text-amber-100 hover:bg-amber-500/22 transition cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                <span className="truncate">អក្សរសាស្ត្រខ្មែរ</span>
              </button>

              <button
                type="button"
                data-testid="story3d-open-ai-story-generator"
                onClick={() => setAiStoryOpen(true)}
                aria-label="បង្កើតសាច់រឿង និងការសន្ទនាដោយ AI"
                title="ដាក់ចំណងជើង ឬឲ្យ AI បង្កើតចំណងជើង សាច់រឿង តួអង្គ និងការសន្ទនាខ្មែរសុទ្ធដោយស្វ័យប្រវត្តិ"
                className="inline-flex items-center justify-start gap-1.5 sm:w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-400/18 border border-emerald-300/50 text-emerald-100 hover:bg-emerald-400/28 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
                <span className="truncate">បង្កើតរឿង AI</span>
              </button>

              <button
                type="button"
                data-testid="story3d-open-story-scanner"
                onClick={() => {
                  setScannerPrefill(null);
                  setStoryScannerOpen(true);
                }}
                aria-label="ស្កេនឯកសារសាច់រឿង"
                title="ផ្ទុកឯកសារសាច់រឿង ឬការសន្ទនា ដើម្បីស្កេនតួអង្គ អារម្មណ៍ កាយវិកា និងទីកន្លែង"
                className="inline-flex items-center justify-start gap-1.5 sm:w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-400/15 border border-amber-300/45 text-amber-100 hover:bg-amber-400/25 cursor-pointer"
              >
                <ScanText className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                <span className="truncate">ស្កេនរឿង</span>
              </button>

              <button
                type="button"
                data-testid="story3d-open-site-extractor"
                onClick={() => setSiteExtractorOpen(true)}
                aria-label="Auto-Extractor និង Spatial Zoning"
                title="បំបែក Prompt ផ្ទះ ផ្លូវ របង សួនច្បារ បន្លែ ផ្លែឈើ គ្រឿងចក្រ ទៅជា JSON តំបន់ 16:9 និងដាក់ចូលឈុត 3D"
                className="inline-flex items-center justify-start gap-1.5 sm:w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/15 border border-cyan-400/45 text-cyan-100 hover:bg-cyan-500/25 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 shrink-0 text-cyan-300" />
                <span className="truncate">Auto-Extractor</span>
              </button>

              {/* 3D Video Aspect Ratio Selector: YouTube / TikTok / Facebook / IG */}
              <div className="w-full pt-1.5 mt-0.5 border-t border-white/10 flex flex-col gap-1 sm:mt-auto">
                <span className="text-[10px] font-semibold text-slate-400 px-0.5">
                  ទំហំវីដេអូ 3D
                </span>
                <div className="grid grid-cols-4 sm:grid-cols-2 gap-1">
                  {STORY3D_STAGE_FORMAT_PRESETS.map((fmt) => {
                    const active = stageFormatId === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        data-testid={`story3d-format-${fmt.id}`}
                        aria-pressed={active}
                        title={fmt.tooltipKm}
                        onClick={() => handleSelectStageFormat(fmt.id)}
                        className={`flex flex-col items-center justify-center px-1.5 py-1 rounded-md border transition cursor-pointer ${
                          active
                            ? "bg-amber-400/20 border-amber-300/65 text-amber-100"
                            : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.1]"
                        }`}
                      >
                        <span className="text-[10.5px] font-semibold leading-tight truncate max-w-full">
                          {fmt.label}
                        </span>
                        <span className="font-mono text-[9px] text-slate-400 leading-tight">
                          {fmt.ratioLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inline confirm Reset Demo */}
              {confirmReset ? (
                <div className="sm:w-full grid grid-cols-2 gap-1 p-1 rounded-lg bg-rose-950/60 border border-rose-400/40">
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="px-1.5 py-1 rounded bg-rose-500 text-white text-[10.5px] font-semibold cursor-pointer"
                  >
                    បញ្ជាក់
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-1.5 py-1 rounded bg-white/10 text-slate-200 text-[10.5px] cursor-pointer"
                  >
                    បោះបង់
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  aria-label="ស្ដាររឿងគំរូដើម"
                  title="ស្ដាររឿងគំរូដើម"
                  className="inline-flex items-center justify-start gap-1.5 sm:w-full px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white/[0.05] border border-white/10 text-slate-300 hover:bg-white/[0.1] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">ស្ដារគំរូដើម</span>
                </button>
              )}
            </aside>

            <div
              data-testid="story3d-viewport-sticky-shell"
              className={
                isCinemaMode
                  ? "flex-1 min-w-0"
                  : "sticky top-12 z-30 sm:relative sm:top-auto sm:z-auto w-full h-[360px] sm:flex-1 sm:min-w-0 sm:h-[500px] lg:h-[clamp(500px,calc(100vh-280px),780px)] rounded-xl border border-white/10 bg-[#07090f] p-1.5 overflow-hidden shadow-[0_10px_24px_rgba(0,0,0,0.45)] sm:shadow-none"
              }
            >
              <Story3DViewport
                ref={viewportRef}
                scene={activeScene}
                localTimeSec={resolved.localTimeSec}
                progress={resolved.progress}
                isPlaying={isPlaying}
                freeOrbit={freeOrbit}
                cinematicPan={cinematicPan}
                transitionStyle={transitionStyle}
                transitionPreviewNonce={transitionPreviewNonce}
                selectedActorId={selectedActor?.id ?? null}
                selectedPropId={selectedPropId}
                showSubtitles={showSubtitles}
                sceneIndex={activeSceneIndex}
                totalScenes={project.scenes.length}
                isCinemaMode={isCinemaMode}
                videoFormatId={stageFormatId}
                snapEnabled={snapEnabled}
                gridSettings={gridSettings}
                gridSpinCmd={gridSpinCmd}
                manualDoorsByCar={manualDoorsByCar}
                isAudioMuted={globalAudioMuted}
                socialNeuralVoiceEnabled={socialNeuralVoiceEnabled}
                socialLiveVoiceEngine={socialLiveVoiceEngine}
                socialSpeakCharacterName={socialSpeakCharacterName}
                onSocialVoiceError={handleSocialVoiceError}
                neuralGenderMode={neuralGenderMode}
                neuralSteadyStyle={neuralSteadyStyle}
                voiceDurationSec={activeVoiceDurationSec}
                isVoicePreviewing={isPreviewingActiveVoice}
                voiceAudioRef={dialogueAudioRef}
                onToggleCinema={() => setIsCinemaMode((prev) => !prev)}
                onSelectActor={(actorId) => {
                  setSelectedActorId(actorId);
                  setInspectorTab("actors");
                }}
                onSelectProp={(propId) => {
                  setSelectedPropId(propId);
                  setInspectorTab("props");
                }}
                onTogglePropDoor={(propId) => {
                  const target = (activeScene?.props ?? []).find((p) => p.id === propId);
                  if (!target) return;
                  const nextOpen = !target.doorOpen;
                  handleUpdateProp(propId, { doorOpen: nextOpen ? true : undefined });
                  showToast(nextOpen ? "បានបើកទ្វារហាង (ចេញចូលបាន)" : "បានបិទទ្វារហាង");
                }}
                onCommitActorPosition={handleCommitActorPosition}
                onCommitPropPosition={handleCommitPropPosition}
                onCommitGridSettings={handleChangeGridSettings}
                fenceDrawMode={fenceDrawMode}
                fenceDrawPoints={fenceDrawPoints}
                fenceDrawClosed={fenceDrawClosed}
                fenceDrawFenceType={fenceDrawFenceType}
                fenceDrawGateType={fenceDrawGateType}
                fenceDrawScale={fenceDrawScale}
                onAddFenceDrawPoint={handleAddFenceDrawPoint}
                onCloseFenceDrawLoop={handleCloseFenceDrawLoop}
                onFinishFenceDraw={handleBuildFenceFromLine}
              />

              {fenceDrawMode && (
                <div
                  data-testid="story3d-fence-draw-toolbar"
                  className="pointer-events-auto absolute bottom-2.5 left-2 right-2 mx-auto z-40 w-fit max-w-[calc(100%-16px)] flex flex-wrap items-center justify-center gap-1 px-2 py-1.5 rounded-xl bg-[#0B0E14]/92 border border-emerald-400/55 shadow-[0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-md text-[10.5px]"
                >
                  <div className="inline-flex items-center gap-1 text-emerald-200 font-semibold pr-0.5 shrink-0">
                    <PencilRuler className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">របង</span>
                    <span className="font-mono text-[10px] px-1 py-0.5 rounded bg-emerald-500/20 text-emerald-100">
                      {fenceLineStats.pointCount}·{fenceLineStats.totalLengthM.toFixed(1)}m
                    </span>
                  </div>

                  <select
                    data-testid="story3d-fence-style-select"
                    aria-label="ស្ទីលរបង"
                    value={fenceDrawFenceType}
                    onChange={(e) => setFenceDrawFenceType(e.target.value as Story3DFenceLineType)}
                    className="px-2 py-1 rounded-md bg-[#111827] border border-white/15 text-slate-100 text-[10.5px] focus:border-emerald-400/70 focus:outline-none cursor-pointer"
                  >
                    {FENCE_LINE_PROP_TYPES.map((ft) => (
                      <option key={ft} value={ft}>
                        {STORY3D_SCENE_PROP_CATALOG[ft].nameKm}
                      </option>
                    ))}
                  </select>

                  <select
                    data-testid="story3d-fence-gate-select"
                    aria-label="ខ្លោងទ្វារកណ្ដាល"
                    value={fenceDrawGateType}
                    onChange={(e) => setFenceDrawGateType(e.target.value as Story3DGateLineType | "none")}
                    className="px-2 py-1 rounded-md bg-[#111827] border border-white/15 text-slate-100 text-[10.5px] focus:border-amber-400/70 focus:outline-none cursor-pointer"
                  >
                    <option value="none">គ្មានខ្លោងទ្វារ</option>
                    {GATE_LINE_PROP_TYPES.map((gt) => (
                      <option key={gt} value={gt}>
                        + {STORY3D_SCENE_PROP_CATALOG[gt].nameKm}
                      </option>
                    ))}
                  </select>

                  <div className="inline-flex items-center rounded-md overflow-hidden border border-white/15 shrink-0">
                    {[0.8, 1, 1.25].map((sc) => (
                      <button
                        key={sc}
                        type="button"
                        onClick={() => setFenceDrawScale(sc)}
                        aria-pressed={Math.abs(fenceDrawScale - sc) < 0.05}
                        className={`px-1.5 py-1 text-[10px] font-mono cursor-pointer transition ${
                          Math.abs(fenceDrawScale - sc) < 0.05
                            ? "bg-emerald-500/35 text-emerald-50 font-semibold"
                            : "bg-white/[0.04] text-slate-300 hover:bg-white/[0.1]"
                        }`}
                      >
                        {sc}×
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    data-testid="story3d-fence-preset-rect"
                    onClick={handleApplyFenceRectPreset}
                    className="px-2 py-1 rounded-md bg-sky-500/18 hover:bg-sky-500/28 border border-sky-400/45 text-sky-100 font-medium text-[10.5px] cursor-pointer transition"
                  >
                    ជុំក្រឡា
                  </button>

                  {fenceDrawPoints.length >= 3 && (
                    <button
                      type="button"
                      data-testid="story3d-fence-close-loop"
                      aria-pressed={fenceDrawClosed}
                      onClick={() => setFenceDrawClosed((prev) => !prev)}
                      className={`px-2 py-1 rounded-md border font-medium text-[10.5px] cursor-pointer transition ${
                        fenceDrawClosed
                          ? "bg-amber-500/28 border-amber-300/65 text-amber-100"
                          : "bg-white/[0.06] border-white/15 text-slate-200 hover:bg-white/[0.12]"
                      }`}
                    >
                      {fenceDrawClosed ? "បិទជុំរួច" : "បិទជុំ"}
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="story3d-fence-undo-pt"
                    disabled={fenceDrawPoints.length === 0 && !fenceDrawClosed}
                    onClick={handleUndoFenceDrawPoint}
                    className="px-2 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-slate-200 text-[10.5px] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed transition"
                  >
                    ដក
                  </button>

                  <button
                    type="button"
                    data-testid="story3d-fence-clear-pts"
                    disabled={fenceDrawPoints.length === 0}
                    onClick={handleClearFenceDraw}
                    className="px-2 py-1 rounded-md bg-white/[0.06] hover:bg-rose-500/20 border border-white/15 text-slate-200 hover:text-rose-100 text-[10.5px] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed transition"
                  >
                    លុបខ្សែ
                  </button>

                  <button
                    type="button"
                    data-testid="story3d-fence-build-btn"
                    disabled={!fenceLineStats.canBuild}
                    onClick={handleBuildFenceFromLine}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-500 hover:bg-emerald-400 text-[#052e16] font-bold text-[10.5px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>
                      សង់របង ({fenceLinePreviewPlan ? fenceLinePreviewPlan.props.length : 0})
                    </span>
                  </button>

                  {lastBuiltFenceCount > 0 && (
                    <button
                      type="button"
                      data-testid="story3d-fence-undo-built"
                      onClick={handleUndoLastBuiltFence}
                      className="px-2 py-1 rounded-md bg-amber-500/18 hover:bg-amber-500/30 border border-amber-400/50 text-amber-100 text-[10.5px] cursor-pointer transition"
                    >
                      ដករបងមុន ({lastBuiltFenceCount})
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="story3d-fence-close-btn"
                    aria-label="បិទផ្ទាំងគូសរបង"
                    onClick={() => setFenceDrawMode(false)}
                    className="p-1 rounded-md bg-white/[0.06] hover:bg-white/[0.15] border border-white/15 text-slate-300 hover:text-white cursor-pointer transition"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* MP4 Transcode Status Bar */}
          {isConvertingMp4 && !isRecording && (
            <div
              data-testid="story3d-mp4-converting-bar"
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-amber-950/55 border border-amber-400/45 text-xs text-amber-100"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300 shrink-0" />
              <span className="font-semibold">កំពុងបម្លែងវីដេអូ 3D ទៅជា MP4 (H.264)...</span>
              <span className="text-[11px] text-amber-200/80 hidden sm:inline">
                សូមរង់ចាំបន្តិច ឯកសារនឹងទាញយកស្វ័យប្រវត្តិ
              </span>
            </div>
          )}

          {/* Live Video Recording Progress Bar (outside canvas so it never burns into video) */}
          {isRecording && recordingInfo && (
            <div
              data-testid="story3d-recording-bar"
              className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2 rounded-xl bg-rose-950/55 border border-rose-400/45 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse shrink-0" />
                <span className="font-semibold text-rose-100">
                  {(recordingInfo.config.format ?? "mp4") === "mp4"
                    ? "កំពុងថត MP4"
                    : "កំពុងថត WebM"}
                </span>
                <span className="font-mono text-[11px] text-rose-200/90">
                  {recordingInfo.config.width}×{recordingInfo.config.height} · {recordingInfo.config.fps} FPS
                </span>
                <span className="font-mono text-[11px] text-slate-300 hidden sm:inline">
                  {formatStoryTime(recordingInfo.elapsedSec)}
                  {recordingInfo.targetDurationSec !== null
                    ? ` / ${formatStoryTime(recordingInfo.targetDurationSec)}`
                    : ""}
                  {recordingInfo.estimatedBytes > 0
                    ? ` · ${formatWebmByteSize(recordingInfo.estimatedBytes)}`
                    : ""}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {recordingInfo.targetDurationSec !== null && (
                  <div className="w-20 sm:w-28 h-1.5 rounded-full bg-black/45 overflow-hidden">
                    <div
                      className="h-full bg-rose-400 transition-all duration-150"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(
                            3,
                            (recordingInfo.elapsedSec / Math.max(0.5, recordingInfo.targetDurationSec)) * 100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                )}
                <button
                  type="button"
                  data-testid="story3d-recording-cancel"
                  onClick={() => handleStopRecording(true)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-medium text-slate-100 transition cursor-pointer"
                >
                  បោះបង់
                </button>
                <button
                  type="button"
                  data-testid="story3d-recording-stop"
                  onClick={() => handleStopRecording(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-[11px] font-semibold text-white transition cursor-pointer"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>បញ្ឈប់ & ទាញយក</span>
                </button>
              </div>
            </div>
          )}

          {/* Direct 3D Stage Drag & Grid Controls (Snap, Expand/Rotate 180°/360° Grid, Undo, Redo, Reset) */}
          <Story3DStageDragBar
            snapEnabled={snapEnabled}
            gridSettings={gridSettings}
            canUndo={canUndoPos}
            canRedo={canRedoPos}
            canReset={canResetPos}
            isPlaying={isPlaying}
            undoCount={activeSceneHistory?.past.length ?? 0}
            redoCount={activeSceneHistory?.future.length ?? 0}
            actionsSlot={
              <>
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? "ផ្អាករឿង 3D" : "ចាក់រឿង 3D"}
                  aria-pressed={isPlaying}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                    isPlaying
                      ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                      : "bg-gradient-to-r from-amber-500 to-orange-500 border-amber-300/50 text-[#120d06] hover:brightness-110"
                  }`}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? "ផ្អាក" : "ចាក់រឿង"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleStop}
                  aria-label="ឈប់ & ត្រឡប់ដើម"
                  title="ឈប់ & ត្រឡប់ដើម"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-white/[0.04] border border-white/10 text-slate-200 hover:bg-white/[0.1] cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  data-testid="story3d-global-mute"
                  aria-pressed={globalAudioMuted}
                  aria-label={globalAudioMuted ? "បើកសំឡេងរឿង 3D" : "បិទសំឡេងរឿង 3D"}
                  title={globalAudioMuted ? "បើកសំឡេង BGM & សន្ទនាទាំងអស់" : "បិទសំឡេង BGM & សន្ទនាទាំងអស់"}
                  onClick={() => setGlobalAudioMuted((prev) => !prev)}
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-md border transition cursor-pointer ${
                    globalAudioMuted
                      ? "bg-rose-500/20 border-rose-400/50 text-rose-200"
                      : "bg-white/[0.04] border-white/10 text-amber-200 hover:bg-white/[0.1]"
                  }`}
                >
                  {globalAudioMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>

                {onSynthesizeDialogue && (
                  <button
                    type="button"
                    data-testid="story3d-toolbar-gen-voice"
                    disabled={isBatchVoiceBusy || dialogueSceneCount === 0}
                    onClick={() => void handleSynthesizeAllVoices()}
                    title={`ភ្ជាប់ជាមួយ ⚡ បង្កើតសំឡេង ${displayEngineLabel}`}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer disabled:opacity-50 ${
                      readyVoiceCount > 0 && readyVoiceCount === dialogueSceneCount
                        ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-100 hover:bg-emerald-500/30"
                        : "bg-amber-400/18 border-amber-300/50 text-amber-100 hover:bg-amber-400/28"
                    }`}
                  >
                    {isBatchVoiceBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
                    ) : (
                      <Zap className="w-3.5 h-3.5 text-amber-300" />
                    )}
                    <span>
                      {isBatchVoiceBusy
                        ? "កំពុងបង្កើត..."
                        : `សំឡេង ${readyVoiceCount}/${dialogueSceneCount}`}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  data-testid="story3d-record-webm-btn"
                  disabled={isConvertingMp4}
                  onClick={handleToggleRecord}
                  aria-label={
                    isRecording
                      ? "បញ្ឈប់ការថតវីដេអូ"
                      : (webmConfig.format ?? "mp4") === "mp4"
                        ? "នាំចេញវីដេអូ MP4"
                        : "នាំចេញវីដេអូ WebM"
                  }
                  aria-pressed={isRecording}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer disabled:opacity-50 disabled:cursor-wait ${
                    isRecording
                      ? "bg-rose-500/25 border-rose-400/70 text-rose-100 animate-pulse"
                      : "bg-white/[0.04] border-white/10 text-slate-200 hover:bg-rose-500/15 hover:border-rose-400/40"
                  }`}
                >
                  {isConvertingMp4 ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-300" />
                  ) : (
                    <Video className="w-3.5 h-3.5 text-rose-300" />
                  )}
                  <span>
                    {isConvertingMp4
                      ? "កំពុងបម្លែង MP4..."
                      : isRecording && recordingInfo
                        ? `កំពុងថត ${formatStoryTime(recordingInfo.elapsedSec)}`
                        : (webmConfig.format ?? "mp4") === "mp4"
                          ? "វីដេអូ MP4"
                          : "វីដេអូ WebM"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveSnapshot}
                  aria-label="ថតរូប PNG"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-white/[0.04] border border-white/10 text-slate-200 hover:bg-white/[0.1] cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-sky-300" />
                  <span className="hidden sm:inline">រូប PNG</span>
                </button>
              </>
            }
            onToggleSnap={() => setSnapEnabled((prev) => !prev)}
            onToggleGrid={() =>
              setGridSettings((prev) => ({ ...prev, enabled: !prev.enabled }))
            }
            onFocusTopDownGrid={() => {
              setIsPlaying(false);
              setFreeOrbit(true);
              setGridSettings((prev) => ({
                ...prev,
                enabled: true,
                editHandlesEnabled: true,
              }));
              window.requestAnimationFrame(() => {
                viewportRef.current?.focusTopDownGrid();
              });
              showToast("បានបើកក្រឡាធំពីលើ — ស្រួលអូសដាក់របង & ខ្លោងទ្វារ!");
            }}
            fenceDrawMode={fenceDrawMode}
            onToggleFenceDraw={handleToggleFenceDraw}
            onChangeGridSettings={handleChangeGridSettings}
            onTriggerGridSpin={handleTriggerGridSpin}
            onResetGridSettings={handleResetGridSettings}
            onUndo={handleUndoActorPosition}
            onRedo={handleRedoActorPosition}
            onReset={handleResetActorPositions}
          />

          {/* Quick Camera Presets + Orbit + Subtitle Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#0F141E] border border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 font-medium mr-1">កាមេរ៉ា:</span>
              {STORY3D_CAMERA_PRESETS.map((preset) => {
                const meta = STORY3D_CAMERA_CATALOG[preset];
                const isActive = activeScene?.cameraPreset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setFreeOrbit(false);
                      setCinematicPan(false);
                      updateActiveScene((sc) => ({
                        ...sc,
                        cameraPreset: preset,
                        cameraFocus: "auto",
                        dialogueCamera: sc.dialogueCamera
                          ? { ...sc.dialogueCamera, mode: "off" }
                          : undefined,
                      }));
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
                      isActive &&
                      !freeOrbit &&
                      !cinematicPan &&
                      (!activeScene?.cameraFocus || activeScene.cameraFocus === "auto") &&
                      (!activeScene?.dialogueCamera || activeScene.dialogueCamera.mode === "off")
                        ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                        : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.09]"
                    }`}
                  >
                    {meta.labelKm}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="story3d-cinematic-pan-toggle"
                aria-pressed={cinematicPan}
                aria-label="បើកឬបិទចលនា Pan កាមេរ៉ាភាពយន្តលើឆាក 3D"
                title="បើក/បិទ ចលនា Pan កាមេរ៉ាភាពយន្តរលូនជុំវិញឆាក 3D"
                onClick={() => {
                  const nextPan = !cinematicPan;
                  if (nextPan) {
                    setFreeOrbit(false);
                  }
                  setCinematicPan(nextPan);
                  showToast(
                    nextPan
                      ? "បានបើកចលនា Pan កាមេរ៉ាភាពយន្តលើឆាក 3D"
                      : "បានបិទចលនា Pan កាមេរ៉ាភាពយន្ត"
                  );
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
                  cinematicPan
                    ? "bg-cyan-500/20 border-cyan-300/60 text-cyan-100"
                    : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.09]"
                }`}
              >
                <MoveHorizontal className="w-3.5 h-3.5" />
                <span>{cinematicPan ? "Pan កាមេរ៉ា: បើក" : "Pan កាមេរ៉ា"}</span>
              </button>

              <div ref={transitionPickerAnchorRef} className="relative">
                <button
                  type="button"
                  data-testid="story3d-transition-picker-toggle"
                  aria-expanded={showTransitionPicker}
                  aria-label="ជ្រើសរើសស្ទីលប្តូរឈុត"
                  title="ជ្រើសរើសស្ទីលប្តូរឈុត ឬប្តូរស្ទីលប្លែកៗគ្រប់ឈុត (Auto)"
                  onClick={() => setShowTransitionPicker((prev) => !prev)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
                    (activeScene?.transitionStyle ?? transitionStyle) === "auto_classic" ||
                    isClassicSmoothTransition(activeScene?.transitionStyle ?? transitionStyle)
                      ? "bg-emerald-500/18 border-emerald-300/60 text-emerald-100 hover:bg-emerald-500/28"
                      : (activeScene?.transitionStyle ?? transitionStyle) === "auto_camera" ||
                          isContinuousCameraTransition(activeScene?.transitionStyle ?? transitionStyle)
                        ? "bg-cyan-500/18 border-cyan-300/60 text-cyan-100 hover:bg-cyan-500/28"
                        : showTransitionPicker || transitionStyle !== "none"
                          ? "bg-purple-500/18 border-purple-300/55 text-purple-100 hover:bg-purple-500/28"
                          : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.09]"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    ស្ទីលប្តូរឈុត៖{" "}
                    {
                      STORY3D_TRANSITION_CATALOG[
                        activeScene?.transitionStyle ?? transitionStyle
                      ].shortKm
                    }
                  </span>
                </button>

                <ViewportClampedPopover
                  open={showTransitionPicker}
                  anchorRef={transitionPickerAnchorRef}
                  onClose={() => setShowTransitionPicker(false)}
                  preferredWidth={390}
                  align="left"
                  preferredPlacement="top"
                  gap={8}
                  margin={12}
                  testId="story3d-transition-picker-popover"
                  ariaLabel="ស្ទីលប្តូរឈុត (Scene Transitions)"
                  className="rounded-xl bg-[#0B101A]/98 border-cyan-300/35 shadow-[0_18px_50px_rgba(0,0,0,0.82)] p-3 flex flex-col gap-2.5 backdrop-blur-md"
                >
                    <div className="flex items-start justify-between gap-2 shrink-0">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white">
                          ស្ទីលប្តូរឈុត (Scene Transitions)
                        </div>
                        <div className="text-[10px] text-slate-400">
                          ស្ទីលធម្មតា Smooth, កាមេរ៉ាថតតជាប់គ្នា ឬស្ទីលក្រាហ្វិក
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          data-testid="story3d-transition-preview-btn"
                          onClick={() => setTransitionPreviewNonce((n) => n + 1)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-semibold bg-amber-400/20 border border-amber-300/55 text-amber-100 hover:bg-amber-400/30 cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>សាកល្បង</span>
                        </button>
                        <button
                          type="button"
                          data-testid="story3d-transition-close-btn"
                          aria-label="បិទផ្ទាំងស្ទីលប្តូរឈុត"
                          onClick={() => setShowTransitionPicker(false)}
                          className="inline-flex items-center justify-center w-6 h-6 rounded-md border border-white/15 bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/[0.12] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5 min-h-0 max-h-[min(340px,58vh)] overflow-y-auto overscroll-contain pr-0.5">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] font-semibold text-emerald-300/95 px-0.5">
                          <span>ស្ទីលធម្មតា Smooth (Classic)</span>
                          <span className="text-slate-400 font-normal">ស្រទន់ ងាយមើល</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(["auto_classic", ...STORY3D_CLASSIC_TRANSITIONS] as const).map((tid) => {
                            const meta = STORY3D_TRANSITION_CATALOG[tid];
                            const isGlobal = transitionStyle === tid;
                            const isSceneOverride = activeScene?.transitionStyle === tid;
                            return (
                              <button
                                key={tid}
                                type="button"
                                data-testid={`story3d-transition-option-${tid}`}
                                onClick={() => {
                                  setTransitionStyle(tid);
                                  updateActiveScene((sc) => {
                                    const next = { ...sc };
                                    delete next.transitionStyle;
                                    return next;
                                  });
                                  setTransitionPreviewNonce((n) => n + 1);
                                  showToast(`បានប្តូរស្ទីលគ្រប់ឈុត៖ ${meta.labelKm}`);
                                }}
                                className={`flex flex-col items-start gap-0.5 p-2 rounded-lg border text-left transition cursor-pointer ${
                                  tid === "auto_classic" ? "col-span-2 " : ""
                                }${
                                  isGlobal || isSceneOverride
                                    ? "bg-emerald-500/20 border-emerald-300/70 text-white"
                                    : "bg-emerald-500/[0.04] border-emerald-400/20 text-slate-200 hover:bg-emerald-500/[0.11]"
                                }`}
                              >
                                <div className="flex items-center gap-1.5 w-full">
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: meta.accentHex }}
                                  />
                                  <span className="text-[11px] font-semibold truncate">
                                    {meta.shortKm}
                                  </span>
                                </div>
                                <span className="text-[9.5px] text-slate-400 leading-snug line-clamp-1">
                                  {meta.descKm}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-1.5 border-t border-white/10">
                        <div className="flex items-center justify-between text-[10px] font-semibold text-cyan-300/90 px-0.5">
                          <span>កាមេរ៉ាថតតជាប់គ្នា (Smooth One-Take)</span>
                          <span className="text-slate-400 font-normal">Smooth ល្អ</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(["auto_camera", ...STORY3D_CAMERA_TRANSITIONS] as const).map((tid) => {
                            const meta = STORY3D_TRANSITION_CATALOG[tid];
                            const isGlobal = transitionStyle === tid;
                            const isSceneOverride = activeScene?.transitionStyle === tid;
                            return (
                              <button
                                key={tid}
                                type="button"
                                data-testid={`story3d-transition-option-${tid}`}
                                onClick={() => {
                                  setTransitionStyle(tid);
                                  updateActiveScene((sc) => {
                                    const next = { ...sc };
                                    delete next.transitionStyle;
                                    return next;
                                  });
                                  setTransitionPreviewNonce((n) => n + 1);
                                  showToast(`បានប្តូរស្ទីលគ្រប់ឈុត៖ ${meta.labelKm}`);
                                }}
                                className={`flex flex-col items-start gap-0.5 p-2 rounded-lg border text-left transition cursor-pointer ${
                                  isGlobal || isSceneOverride
                                    ? "bg-cyan-500/20 border-cyan-300/70 text-white"
                                    : "bg-cyan-500/[0.04] border-cyan-400/20 text-slate-200 hover:bg-cyan-500/[0.11]"
                                }`}
                              >
                                <div className="flex items-center gap-1.5 w-full">
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: meta.accentHex }}
                                  />
                                  <span className="text-[11px] font-semibold truncate">
                                    {meta.shortKm}
                                  </span>
                                </div>
                                <span className="text-[9.5px] text-slate-400 leading-snug line-clamp-1">
                                  {meta.descKm}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-1.5 border-t border-white/10">
                        <div className="text-[10px] font-semibold text-purple-200/85 px-0.5">
                          ស្ទីលក្រាហ្វិក និងផ្សេងៗ
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(["auto_variety", ...STORY3D_GRAPHIC_TRANSITIONS, "none"] as const).map((tid) => {
                            const meta = STORY3D_TRANSITION_CATALOG[tid];
                            const isGlobal = transitionStyle === tid;
                            const isSceneOverride = activeScene?.transitionStyle === tid;
                            return (
                              <button
                                key={tid}
                                type="button"
                                data-testid={`story3d-transition-option-${tid}`}
                                onClick={() => {
                                  setTransitionStyle(tid);
                                  updateActiveScene((sc) => {
                                    const next = { ...sc };
                                    delete next.transitionStyle;
                                    return next;
                                  });
                                  if (tid !== "none") {
                                    setTransitionPreviewNonce((n) => n + 1);
                                  }
                                  showToast(`បានប្តូរស្ទីលគ្រប់ឈុត៖ ${meta.labelKm}`);
                                }}
                                className={`flex flex-col items-start gap-0.5 p-2 rounded-lg border text-left transition cursor-pointer ${
                                  isGlobal || isSceneOverride
                                    ? "bg-purple-500/20 border-purple-300/65 text-white"
                                    : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.09]"
                                }`}
                              >
                                <div className="flex items-center gap-1.5 w-full">
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: meta.accentHex }}
                                  />
                                  <span className="text-[11px] font-semibold truncate">
                                    {meta.shortKm}
                                  </span>
                                </div>
                                <span className="text-[9.5px] text-slate-400 leading-snug line-clamp-1">
                                  {meta.descKm}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {activeScene && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                        <span className="text-[10px] text-slate-400">
                          កំណត់ផ្ទាល់សម្រាប់ <strong className="text-amber-200">ឈុត {activeSceneIndex + 1}</strong>៖
                        </span>
                        <select
                          data-testid="story3d-scene-transition-select"
                          value={activeScene.transitionStyle ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            updateActiveScene((sc) => {
                              if (!val) {
                                const next = { ...sc };
                                delete next.transitionStyle;
                                return next;
                              }
                              return {
                                ...sc,
                                transitionStyle: normalizeTransitionStyle(val),
                              };
                            });
                            if (val && val !== "none") {
                              setTransitionPreviewNonce((n) => n + 1);
                            }
                          }}
                          className="rounded-md bg-[#070B14] border border-white/15 px-2 py-1 text-[10.5px] text-white focus:outline-none focus:border-cyan-300/60"
                        >
                          <option value="">តាមគម្រោង ({STORY3D_TRANSITION_CATALOG[transitionStyle].shortKm})</option>
                          <optgroup label="ស្ទីលធម្មតា Smooth (Classic)">
                            <option value="auto_classic">{STORY3D_TRANSITION_CATALOG.auto_classic.labelKm}</option>
                            {STORY3D_CLASSIC_TRANSITIONS.map((tid) => (
                              <option key={tid} value={tid}>
                                {STORY3D_TRANSITION_CATALOG[tid].labelKm}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="កាមេរ៉ាថតតជាប់គ្នា (One-Take)">
                            <option value="auto_camera">{STORY3D_TRANSITION_CATALOG.auto_camera.labelKm}</option>
                            {STORY3D_CAMERA_TRANSITIONS.map((tid) => (
                              <option key={tid} value={tid}>
                                {STORY3D_TRANSITION_CATALOG[tid].labelKm}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="ស្ទីលក្រាហ្វិក និងផ្សេងៗ">
                            <option value="auto_variety">{STORY3D_TRANSITION_CATALOG.auto_variety.labelKm}</option>
                            {STORY3D_GRAPHIC_TRANSITIONS.map((tid) => (
                              <option key={tid} value={tid}>
                                {STORY3D_TRANSITION_CATALOG[tid].labelKm}
                              </option>
                            ))}
                            <option value="none">{STORY3D_TRANSITION_CATALOG.none.labelKm}</option>
                          </optgroup>
                        </select>
                      </div>
                    )}
                </ViewportClampedPopover>
              </div>

              <button
                type="button"
                aria-pressed={freeOrbit}
                onClick={() => {
                  setIsPlaying(false);
                  setFreeOrbit((prev) => {
                    const next = !prev;
                    if (next) setCinematicPan(false);
                    return next;
                  });
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
                  freeOrbit
                    ? "bg-sky-500/20 border-sky-300/60 text-sky-100"
                    : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.09]"
                }`}
              >
                <Move3d className="w-3.5 h-3.5" />
                <span>បង្វិល 3D</span>
              </button>

              <button
                type="button"
                data-testid="story3d-subtitles-toggle"
                aria-pressed={showSubtitles}
                onClick={() => {
                  const nextVal = !showSubtitles;
                  setShowSubtitles(nextVal);
                  showToast(
                    nextVal
                      ? `បានបើក អក្សររត់ លើឈុតទាំងអស់ (${totalScenesCount} ឈុត)`
                      : `បានបិទ អក្សររត់ លើឈុតទាំងអស់ (${totalScenesCount} ឈុត)`
                  );
                }}
                title={`បើក/បិទ អក្សររត់ លើឈុតទាំងអស់ (${totalScenesCount} ឈុត)`}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
                  showSubtitles
                    ? "bg-emerald-500/18 border-emerald-300/50 text-emerald-100"
                    : "bg-white/[0.04] border-white/10 text-slate-400 hover:bg-white/[0.09]"
                }`}
              >
                {showSubtitles ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{showSubtitles ? "អក្សររត់: បើក" : "អក្សររត់: បិទ"}</span>
              </button>

              <div ref={bubbleStyleAnchorRef} className="relative shrink-0">
                <button
                  type="button"
                  data-testid="story3d-bubble-style-toggle"
                  aria-expanded={showBubbleStylePicker}
                  aria-haspopup="dialog"
                  onClick={() => setShowBubbleStylePicker((prev) => !prev)}
                  title="ជ្រើសរើសស្ទីលពពុះពាក្យសន្ទនា"
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer ${
                    showBubbleStylePicker
                      ? "bg-amber-500/22 border-amber-300/65 text-amber-100"
                      : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-amber-500/12 hover:border-amber-300/40"
                  }`}
                >
                  <MessageCircle className="w-3.5 h-3.5 text-amber-300" />
                  <span>ស្ទីលពពុះ</span>
                </button>
                <ViewportClampedPopover
                  open={showBubbleStylePicker}
                  anchorRef={bubbleStyleAnchorRef}
                  onClose={() => setShowBubbleStylePicker(false)}
                  preferredWidth={248}
                  align="left"
                  preferredPlacement="bottom"
                  ariaLabel="ជ្រើសរើសស្ទីលពពុះពាក្យសន្ទនា"
                  className="roaming-doll-midnight-panel p-2.5"
                >
                  <SpeechBubbleStylePicker
                    compact
                    testIdPrefix="story3d-bubble-style"
                    onSelect={(next) => {
                      const opt = getSpeechBubbleStyleOption(next);
                      showToast(`បានប្ដូរស្ទីលពពុះពាក្យសន្ទនា៖ ${opt.labelKm}`);
                    }}
                  />
                </ViewportClampedPopover>
              </div>

              <button
                type="button"
                data-testid="story3d-social-life-toggle"
                aria-pressed={Boolean(activeScene?.socialLife)}
                disabled={!activeScene}
                onClick={() => {
                  const nextVal = !activeScene?.socialLife;
                  updateActiveScene((sc) => ({
                    ...sc,
                    socialLife: nextVal,
                    autoLife: nextVal ? sc.autoLife : false,
                  }));
                  if (!nextVal) {
                    viewportRef.current?.resetNavigation();
                  }
                  showToast(
                    nextVal
                      ? socialNeuralVoiceEnabled
                        ? socialLiveVoiceEngine === "gemini-tts"
                          ? "បានបើកជីវិតសង្គម៖ តួអង្គដើរសួរនាំ និងនិយាយផ្ទាល់ជាមួយសំឡេង Gemini Live!"
                          : "បានបើកជីវិតសង្គម៖ តួអង្គដើរសួរនាំ និងនិយាយផ្ទាល់ជាមួយសំឡេង Neural ខ្មែរ!"
                        : "បានបើកជីវិតសង្គម៖ តួអង្គដើរទៅសួរនាំ និយាយរកគ្នា & ធ្វើសកម្មភាពដូចមនុស្សពិត!"
                      : "បានបិទជីវិតសង្គម & ត្រឡប់ទៅទីតាំងដើម"
                  );
                }}
                title="តួអង្គដើរទៅសួរនាំគ្នា សំពះ/បក់ដៃ និយាយរកគ្នា និងធ្វើសកម្មភាពដូចមនុស្សពិត"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer disabled:opacity-40 ${
                  activeScene?.socialLife
                    ? "bg-amber-500/22 border-amber-300/65 text-amber-100"
                    : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-amber-500/12 hover:border-amber-300/40"
                }`}
              >
                <Users className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {activeScene?.socialLife
                    ? totalScenesCount > 1 && !allSocialOn
                      ? `ជីវិតសង្គម: បើក (${socialOnCount}/${totalScenesCount})`
                      : "ជីវិតសង្គម: បើក"
                    : socialOnCount > 0
                    ? `ជីវិតសង្គម (${socialOnCount}/${totalScenesCount})`
                    : "ជីវិតសង្គម"}
                </span>
              </button>

              {(activeScene?.socialLife || activeScene?.autoLife) && (
                <div
                  data-testid="story3d-live-voice-group"
                  className="inline-flex items-center rounded-md border border-white/12 bg-[#0B0E14]/90 overflow-hidden shrink-0"
                  title="ជ្រើសរើសប្រព័ន្ធសំឡេងនិយាយផ្ទាល់ (Neural ខ្មែរ ឬ Gemini Live) សម្រាប់តួអង្គក្នុងវីដេអូ 3D"
                >
                  <button
                    type="button"
                    data-testid="story3d-live-engine-edge"
                    aria-pressed={socialLiveVoiceEngine === "edge"}
                    onClick={() => {
                      setSocialLiveVoiceEngine("edge");
                      if (!socialNeuralVoiceEnabled) setSocialNeuralVoiceEnabled(true);
                      if (globalAudioMuted) setGlobalAudioMuted(false);
                      showToast("បានជ្រើសសំឡេងនិយាយផ្ទាល់៖ Neural ខ្មែរ (km-KH-PisethNeural / km-KH-SreymomNeural)");
                    }}
                    title="ប្រើសំឡេង Neural ខ្មែរផ្ទាល់ (km-KH-PisethNeural / km-KH-SreymomNeural)"
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium border-r border-white/10 transition cursor-pointer whitespace-nowrap ${
                      socialLiveVoiceEngine === "edge"
                        ? socialNeuralVoiceEnabled && !globalAudioMuted
                          ? "bg-sky-500/24 text-sky-100"
                          : "bg-white/[0.08] text-slate-200"
                        : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
                    }`}
                  >
                    <Volume2 className="w-3 h-3 text-sky-300" />
                    <span>Neural ខ្មែរ</span>
                  </button>
                  <button
                    type="button"
                    data-testid="story3d-live-engine-gemini"
                    aria-pressed={socialLiveVoiceEngine === "gemini-tts"}
                    onClick={() => {
                      setSocialLiveVoiceEngine("gemini-tts");
                      if (!socialNeuralVoiceEnabled) setSocialNeuralVoiceEnabled(true);
                      showToast("បានជ្រើសសំឡេងនិយាយផ្ទាល់៖ Gemini Live (gemini_4_live)");
                    }}
                    title="ប្រើសំឡេងនិយាយផ្ទាល់ Gemini Live (អារម្មណ៍ និងវ័យធម្មជាតិ)"
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium border-r border-white/10 transition cursor-pointer whitespace-nowrap ${
                      socialLiveVoiceEngine === "gemini-tts"
                        ? socialNeuralVoiceEnabled && !globalAudioMuted
                          ? "bg-amber-500/24 text-amber-100"
                          : "bg-white/[0.08] text-slate-200"
                        : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
                    }`}
                  >
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    <span>Gemini Live</span>
                  </button>
                  <button
                    type="button"
                    data-testid="story3d-social-neural-voice-toggle"
                    aria-pressed={socialNeuralVoiceEnabled}
                    onClick={() => {
                      const nextVal = !socialNeuralVoiceEnabled;
                      setSocialNeuralVoiceEnabled(nextVal);
                      const engineLabel =
                        socialLiveVoiceEngine === "gemini-tts" ? "Gemini Live" : "Neural ខ្មែរ";
                      showToast(
                        nextVal
                          ? `បានបើកសំឡេងនិយាយផ្ទាល់ ${engineLabel}`
                          : `បានបិទសំឡេងនិយាយផ្ទាល់ ${engineLabel}`
                      );
                    }}
                    title="បើក ឬបិទសំឡេងនិយាយផ្ទាល់ពេលតួអង្គជជែកគ្នាក្នុងជីវិតសង្គម"
                    className={`inline-flex items-center gap-1 px-2 py-1 text-[10.5px] font-medium transition cursor-pointer whitespace-nowrap shrink-0 ${
                      socialNeuralVoiceEnabled && !globalAudioMuted
                        ? socialLiveVoiceEngine === "gemini-tts"
                          ? "bg-amber-500/22 text-amber-100"
                          : "bg-sky-500/22 text-sky-100"
                        : "bg-white/[0.03] text-slate-400 hover:bg-white/[0.07] hover:text-slate-200"
                    }`}
                  >
                    {socialNeuralVoiceEnabled && !globalAudioMuted ? (
                      <Volume2
                        className={`w-3.5 h-3.5 ${
                          socialLiveVoiceEngine === "gemini-tts"
                            ? "text-amber-300"
                            : "text-sky-300"
                        }`}
                      />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                    )}
                    <span>
                      {socialNeuralVoiceEnabled && !globalAudioMuted
                        ? `${socialLiveVoiceEngine === "gemini-tts" ? "Gemini Live" : "Neural ខ្មែរ"}: បើក`
                        : `${socialLiveVoiceEngine === "gemini-tts" ? "Gemini Live" : "Neural ខ្មែរ"}: បិទ`}
                    </span>
                  </button>
                </div>
              )}

              <button
                type="button"
                data-testid="story3d-speak-character-name-toggle"
                aria-pressed={socialSpeakCharacterName}
                onClick={() => {
                  const nextVal = !socialSpeakCharacterName;
                  setSocialSpeakCharacterName(nextVal);
                  showToast(
                    nextVal
                      ? "បានបើក និយាយឈ្មោះតួអង្គ៖ តួអង្គនឹងហៅឈ្មោះគ្នាពេលជជែក!"
                      : "បានបិទ និយាយឈ្មោះតួអង្គ៖ តួអង្គប្រើសព្វនាមធម្មជាតិ មិនហៅឈ្មោះទេ"
                  );
                }}
                title="បើក ឬបិទការហៅ/និយាយឈ្មោះតួអង្គពេលសន្ទនាគ្នាក្នុងជីវិតសង្គម"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer whitespace-nowrap shrink-0 ${
                  socialSpeakCharacterName
                    ? "bg-emerald-500/20 border-emerald-300/60 text-emerald-100"
                    : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08] hover:text-slate-100"
                }`}
              >
                <MessageCircle
                  className={`w-3.5 h-3.5 ${
                    socialSpeakCharacterName ? "text-emerald-300" : "text-slate-400"
                  }`}
                />
                <span>
                  {socialSpeakCharacterName
                    ? "និយាយឈ្មោះតួអង្គ: បើក"
                    : "និយាយឈ្មោះតួអង្គ: បិទ"}
                </span>
              </button>

              <div
                data-testid="story3d-all-sub-social-group"
                className="inline-flex items-center rounded-md border border-white/12 bg-[#0B0E14]/90 overflow-hidden shrink-0"
                title={`បើក ឬបិទ ជីវិតសង្គម លើឈុតទាំងអស់ (${totalScenesCount} ឈុត)`}
              >
                <span className="px-2 py-1 text-[10.5px] font-medium text-slate-300 border-r border-white/10 whitespace-nowrap">
                  ជីវិតសង្គម · {socialOnCount}/{totalScenesCount}
                </span>
                <button
                  type="button"
                  data-testid="story3d-all-sub-social-on-btn"
                  disabled={totalScenesCount === 0}
                  aria-pressed={allSocialOn}
                  onClick={() => handleSetAllScenesSocialLife(true)}
                  className={`px-2 py-1 text-[10.5px] font-semibold transition cursor-pointer disabled:opacity-40 whitespace-nowrap ${
                    allSocialOn
                      ? "bg-emerald-500/28 text-emerald-100"
                      : "text-emerald-300 hover:bg-emerald-500/15"
                  }`}
                >
                  បើកទាំងអស់
                </button>
                <button
                  type="button"
                  data-testid="story3d-all-sub-social-off-btn"
                  disabled={totalScenesCount === 0}
                  aria-pressed={allSocialOff}
                  onClick={() => handleSetAllScenesSocialLife(false)}
                  className={`px-2 py-1 text-[10.5px] font-semibold border-l border-white/10 transition cursor-pointer disabled:opacity-40 whitespace-nowrap ${
                    allSocialOff
                      ? "bg-rose-500/26 text-rose-100"
                      : "text-slate-300 hover:bg-rose-500/15 hover:text-rose-100"
                  }`}
                >
                  បិទទាំងអស់
                </button>
              </div>

              <button
                type="button"
                data-testid="story3d-master-autolife-toggle"
                aria-pressed={Boolean(activeScene?.autoLife)}
                disabled={!activeScene}
                onClick={() => {
                  const nextVal = !activeScene?.autoLife;
                  updateActiveScene((sc) => ({
                    ...sc,
                    autoLife: nextVal,
                    socialLife: nextVal ? true : sc.socialLife,
                  }));
                  if (nextVal) {
                    setIsPlaying(true);
                  } else {
                    viewportRef.current?.resetNavigation();
                  }
                  showToast(
                    nextVal
                      ? "បានបើកស្វ័យប្រវត្តិមេ៖ តួអង្គទាំងអស់ធ្វើសកម្មភាពដោយខ្លួនឯង (ដើរ ដេក អង្គុយ យំ ឈ្លោះ ទិញទំនិញ សម្រាក់)!"
                      : "បានបិទស្វ័យប្រវត្តិមេ & ត្រឡប់ទៅទីតាំងដើម"
                  );
                }}
                title="បើកមេស្វ័យប្រវត្តិ ឲ្យតួអង្គទាំងអស់ដើរ ដេក អង្គុយ យំ កើតទុក្ខ ឈ្លោះ សប្បាយ ទិញទំនិញ ហត់ និងសម្រាក់ដោយខ្លួនឯង"
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0 ${
                  activeScene?.autoLife
                    ? "bg-emerald-500/24 border-emerald-300/70 text-emerald-100"
                    : "bg-white/[0.04] border-white/10 text-slate-200 hover:bg-emerald-500/14 hover:border-emerald-300/45"
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>{activeScene?.autoLife ? "ស្វ័យប្រវត្តិមេ: បើក" : "ស្វ័យប្រវត្តិមេ"}</span>
              </button>

              <button
                type="button"
                data-testid="story3d-quick-car-board-btn"
                disabled={!activeScene}
                onClick={() => {
                  if (!activeScene) return;
                  const cars = activeScene.actors.filter((a) =>
                    isStory3DVehicleCharacterId(a.characterId)
                  );
                  const dolls = activeScene.actors.filter(
                    (a) => !isStory3DVehicleCharacterId(a.characterId)
                  );
                  const targetDoll =
                    dolls.find((d) => d.id === selectedActorId) ?? dolls[0];
                  if (!targetDoll) {
                    setInspectorTab("actors");
                    showToast("សូមបន្ថែមតួអង្គជាមុនសិន!");
                    return;
                  }
                  if (cars.length === 0) {
                    handleQuickSpawnCarAndBoard(targetDoll.id, "car_sports_red");
                    return;
                  }
                  if (targetDoll.seatAssignment) {
                    setSelectedActorId(targetDoll.id);
                    setInspectorTab("actors");
                    return;
                  }
                  const car = cars[0];
                  const openSeat =
                    pickFirstAvailableSeat(activeScene.actors, car.id, targetDoll.id) ??
                    "driver";
                  setSelectedActorId(targetDoll.id);
                  setInspectorTab("actors");
                  handleBoardActor(targetDoll.id, car.id, openSeat);
                }}
                title="ដាក់តួអង្គ 3D ចូលក្នុងឡាន មានចលនាបើកទ្វារ និងកាយវិការរស់រវើក"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border bg-white/[0.04] border-white/10 text-slate-200 hover:bg-amber-500/15 hover:border-amber-300/45 transition cursor-pointer disabled:opacity-40"
              >
                <CarFront className="w-3.5 h-3.5 text-amber-300" />
                <span>ចូលឡាន</span>
              </button>

              {(
                [
                  {
                    id: "moto_scooter_mint" as const,
                    label: "ជិះម៉ូតូ",
                    testId: "story3d-quick-ride-moto-btn",
                    icon: <Bike className="w-3.5 h-3.5 text-teal-300" />,
                  },
                  {
                    id: "bike_city_amber" as const,
                    label: "ជិះកង់",
                    testId: "story3d-quick-ride-bike-btn",
                    icon: <Bike className="w-3.5 h-3.5 text-amber-300" />,
                  },
                  {
                    id: "boat_khmer_wooden" as const,
                    label: "ជិះទូក",
                    testId: "story3d-quick-ride-boat-btn",
                    icon: <Sailboat className="w-3.5 h-3.5 text-sky-300" />,
                  },
                  {
                    id: "plane_passenger_white" as const,
                    label: "ជិះយន្តហោះ",
                    testId: "story3d-quick-ride-plane-btn",
                    icon: <Plane className="w-3.5 h-3.5 text-blue-300" />,
                  },
                  {
                    id: "tank_battle_green" as const,
                    label: "ជិះរថក្រោះ",
                    testId: "story3d-quick-ride-tank-btn",
                    icon: <Shield className="w-3.5 h-3.5 text-lime-300" />,
                  },
                ] as const
              ).map((ride) => (
                <button
                  key={ride.id}
                  type="button"
                  data-testid={ride.testId}
                  disabled={!activeScene}
                  onClick={() => {
                    if (!activeScene) return;
                    const dolls = activeScene.actors.filter(
                      (a) => !isStory3DVehicleCharacterId(a.characterId)
                    );
                    const targetDoll =
                      dolls.find((d) => d.id === selectedActorId) ?? dolls[0];
                    if (!targetDoll) {
                      handleAddActor(ride.id);
                      return;
                    }
                    const existing = activeScene.actors.find(
                      (a) => a.characterId === ride.id
                    );
                    if (existing) {
                      const seat =
                        pickFirstAvailableSeat(
                          activeScene.actors,
                          existing.id,
                          targetDoll.id
                        ) ?? "driver";
                      setSelectedActorId(targetDoll.id);
                      setInspectorTab("actors");
                      handleBoardActor(targetDoll.id, existing.id, seat);
                    } else {
                      handleQuickSpawnCarAndBoard(targetDoll.id, ride.id);
                    }
                  }}
                  title={`ដាក់តួអង្គ 3D ${ride.label} មានចលនា និងកាយវិការរស់រវើក`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border bg-white/[0.04] border-white/10 text-slate-200 hover:bg-sky-500/15 hover:border-sky-300/45 transition cursor-pointer disabled:opacity-40"
                >
                  {ride.icon}
                  <span>{ride.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Wildlife Focus Orbit & Depth-of-Field Bokeh Controls */}
          {(() => {
            const pair = findDeerAndElephantActors(activeScene);
            return (
              <Story3DCameraDofBar
                scene={activeScene}
                hasDeer={Boolean(pair.deer)}
                hasElephant={Boolean(pair.elephant)}
                onChangeFocus={(nextFocus) => {
                  setFreeOrbit(false);
                  if (nextFocus !== "auto") setCinematicPan(false);
                  updateActiveScene((sc) => ({
                    ...sc,
                    cameraFocus: nextFocus,
                    dialogueCamera:
                      nextFocus !== "auto" && sc.dialogueCamera
                        ? { ...sc.dialogueCamera, mode: "off" }
                        : sc.dialogueCamera,
                    dof:
                      nextFocus !== "auto" && !sc.dof
                        ? { ...DEFAULT_STORY3D_DOF, enabled: true }
                        : sc.dof,
                    orbitSettings:
                      nextFocus !== "auto" && !sc.orbitSettings
                        ? { ...DEFAULT_STORY3D_ORBIT, autoOrbit: true }
                        : sc.orbitSettings,
                  }));
                }}
                onChangeDof={(patch) => {
                  updateActiveScene((sc) => ({
                    ...sc,
                    dof: normalizeDofSettings({
                      ...(sc.dof ?? DEFAULT_STORY3D_DOF),
                      ...patch,
                    }),
                  }));
                }}
                onChangeOrbit={(patch) => {
                  updateActiveScene((sc) => ({
                    ...sc,
                    orbitSettings: normalizeOrbitSettings({
                      ...(sc.orbitSettings ?? DEFAULT_STORY3D_ORBIT),
                      ...patch,
                    }),
                  }));
                }}
                onChangeDialogueCamera={(patch) => {
                  setFreeOrbit(false);
                  if (patch.mode && patch.mode !== "off") setCinematicPan(false);
                  updateActiveScene((sc) => {
                    const nextDialogue = normalizeDialogueCameraSettings({
                      ...(sc.dialogueCamera ?? DEFAULT_STORY3D_DIALOGUE_CAMERA),
                      ...patch,
                    });
                    return {
                      ...sc,
                      dialogueCamera: nextDialogue,
                      cameraFocus: nextDialogue.mode !== "off" ? "auto" : sc.cameraFocus,
                      dof:
                        nextDialogue.mode !== "off" && nextDialogue.rackFocus && !sc.dof
                          ? { ...DEFAULT_STORY3D_DOF, enabled: true, strength: 0.62 }
                          : sc.dof,
                    };
                  });
                }}
                onResetOrbit={() => {
                  setFreeOrbit(false);
                  setCinematicPan(false);
                  viewportRef.current?.resetOrbitView();
                }}
              />
            );
          })()}

          {/* Timeline Scrubber */}
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#0F141E] border border-white/10">
            <span className="font-mono text-[11px] text-amber-200 w-12 shrink-0">
              {formatStoryTime(currentTimeSec)}
            </span>
            <input
              type="range"
              aria-label="រំកិលពេលវេលារឿង 3D"
              min={0}
              max={Math.max(1, totalDuration)}
              step={0.05}
              value={Math.min(totalDuration, currentTimeSec)}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentTimeSec(Number(e.target.value));
              }}
              className="flex-1 accent-amber-400 h-1.5 cursor-pointer"
            />
            <span className="font-mono text-[11px] text-slate-400 w-12 text-right shrink-0">
              {formatStoryTime(totalDuration)}
            </span>
          </div>

          {/* Storyboard Scene Strip (aligned with bottom of right Inspector panel) */}
          {!isCinemaMode && (
            <div className="rounded-xl bg-[#0F141E] border border-white/10 p-2.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="text-xs font-semibold text-amber-100">
                  លំដាប់ឈុតរឿង (Storyboard Timeline)
                </div>
                <button
                  type="button"
                  data-testid="story3d-add-scene"
                  onClick={handleAddScene}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400/18 border border-amber-300/50 text-[11px] font-semibold text-amber-100 hover:bg-amber-400/28 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>បន្ថែមឈុតថ្មី</span>
                </button>
              </div>

              <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
                {project.scenes.map((sc, idx) => {
                  const bgMeta = STORY3D_BACKGROUND_CATALOG[sc.backgroundId];
                  const sceneAudio = normalizeSceneAudio(sc.bgm);
                  const bgmMeta = STORY3D_BGM_LIBRARY[sceneAudio.trackId];
                  const isCurrent = idx === activeSceneIndex;
                  const missingPropsCount = analyzeSceneStoryProps(sc, idx).missingCount;
                  return (
                    <div
                      key={sc.id}
                      data-testid={`story3d-scene-card-${idx}`}
                      onClick={() => jumpToScene(idx)}
                      className={`group shrink-0 w-[210px] rounded-xl border overflow-hidden transition cursor-pointer flex flex-col justify-between ${
                        isCurrent
                          ? "bg-amber-400/[0.1] border-amber-300/80 shadow-[0_0_20px_rgba(245,158,11,0.18)]"
                          : "bg-[#0B0E14]/90 border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className="h-1.5 w-full" style={{ backgroundColor: bgMeta.accentSwatch }} />
                      <div className="p-2.5 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold text-amber-200">ឈុត {idx + 1}</span>
                          <div className="flex items-center gap-1">
                            {missingPropsCount > 0 && (
                              <span
                                data-testid={`story3d-scene-missing-props-badge-${idx}`}
                                title={`ឈុតនេះខ្វះ ${missingPropsCount} វត្ថុតាមអត្ថន័យសាច់រឿង — ចុចផ្ទាំង «ឈុត» ដើម្បីដាក់ស្វ័យប្រវត្តិ`}
                                className="px-1 py-0.2 rounded bg-cyan-500/18 border border-cyan-400/35 text-[9px] font-semibold text-cyan-200"
                              >
                                ខ្វះ {missingPropsCount}
                              </span>
                            )}
                            <span className="font-mono text-[10px] text-slate-400">{sc.durationSec}s</span>
                          </div>
                        </div>
                        <div className="text-xs font-semibold text-white truncate">{sc.titleKm}</div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="truncate">{bgMeta.labelKm}</span>
                          <span className="shrink-0">
                            {sc.actors.length} តួ{(sc.props?.length ?? 0) > 0 ? ` · ${sc.props?.length} វត្ថុ` : ""}
                          </span>
                        </div>
                        {(() => {
                          const effStyle = resolveEffectiveTransitionStyle(
                            transitionStyle,
                            idx,
                            sc.transitionStyle
                          );
                          if (effStyle === "none") return null;
                          const tMeta = STORY3D_TRANSITION_CATALOG[effStyle];
                          return (
                            <div
                              data-testid={`story3d-scene-transition-badge-${idx}`}
                              className="inline-flex items-center gap-1 text-[9px] text-purple-200/90"
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: tMeta.accentHex }}
                              />
                              <span className="truncate">
                                ប្តូរឈុត៖ {tMeta.shortKm}
                              </span>
                            </div>
                          );
                        })()}
                        <div className="flex items-center justify-between gap-1 text-[9.5px]">
                          {sceneAudio.trackId !== "none" ? (
                            <div
                              data-testid={`story3d-scene-bgm-badge-${idx}`}
                              className={`inline-flex items-center gap-1 min-w-0 truncate ${
                                sceneAudio.muted ? "text-slate-500 line-through" : "text-slate-300"
                              }`}
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: sceneAudio.muted ? "#64748b" : bgmMeta.accentColor }}
                              />
                              <span className="truncate">♪ {bgmMeta.titleKm}</span>
                            </div>
                          ) : (
                            <span />
                          )}
                          {synthesizingSceneIds[sc.id] ? (
                            <span className="inline-flex items-center gap-0.5 text-amber-300 shrink-0">
                              <Loader2 className="w-2.5 h-2.5 animate-spin" />
                            </span>
                          ) : clipsByScene[sc.id] &&
                            cleanSpokenDialogueText(clipsByScene[sc.id].text) ===
                              cleanSpokenDialogueText(sc.subtitleText) ? (
                            <span
                              data-testid={`story3d-scene-voice-badge-${idx}`}
                              title={clipsByScene[sc.id].engineUsed || displayEngineLabel}
                              className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded bg-emerald-500/20 border border-emerald-400/35 text-emerald-200 font-mono shrink-0"
                            >
                              <Mic className="w-2.5 h-2.5" />
                              <span>{formatStory3DEngineBadge(clipsByScene[sc.id].engineUsed, clipsByScene[sc.id].engineId as DubEngine | undefined)}</span>
                              <span>{clipsByScene[sc.id].durationSec.toFixed(1)}s</span>
                            </span>
                          ) : null}
                        </div>
                        <div
                          className="flex items-center justify-between gap-1 pt-1 border-t border-white/10"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              aria-label={`រំកិលឈុត ${idx + 1} ទៅឆ្វេង`}
                              disabled={idx === 0}
                              onClick={() => handleMoveScene(idx, -1)}
                              className="p-1 rounded hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                            >
                              <ChevronLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              aria-label={`រំកិលឈុត ${idx + 1} ទៅស្ដាំ`}
                              disabled={idx === project.scenes.length - 1}
                              onClick={() => handleMoveScene(idx, 1)}
                              className="p-1 rounded hover:bg-white/10 disabled:opacity-30 cursor-pointer"
                            >
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              aria-label={`ចម្លងឈុត ${idx + 1}`}
                              onClick={() => handleDuplicateScene(idx)}
                              className="p-1 rounded text-slate-300 hover:bg-white/10 cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              aria-label={`លុបឈុត ${idx + 1}`}
                              disabled={project.scenes.length <= 1}
                              onClick={() => handleDeleteScene(idx)}
                              className="p-1 rounded text-rose-300 hover:bg-rose-500/20 disabled:opacity-30 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Scene & Actors Inspector (or single floating panel in fullscreen when clicked from Assistive Touch) */}
        {(!isCinemaMode || cinemaInspectorTab !== null) && (
          <div
            data-testid={isCinemaMode ? "story3d-cinema-floating-panel" : undefined}
            className={
              isCinemaMode
                ? "fixed top-14 right-3 bottom-4 z-[92] w-[360px] max-w-[calc(100vw-24px)] min-w-0 flex flex-col"
                : "relative min-w-0"
            }
          >
            <aside
              className={
                isCinemaMode
                  ? "rounded-2xl bg-[#0F141E]/95 backdrop-blur-xl border border-amber-300/35 shadow-[0_20px_56px_rgba(0,0,0,0.78)] overflow-hidden flex flex-col h-full min-h-0"
                  : "rounded-xl bg-[#0F141E] border border-white/10 overflow-hidden flex flex-col max-h-[555px] lg:max-h-none lg:h-full lg:absolute lg:inset-0"
              }
            >
            {isCinemaMode && cinemaInspectorTab !== null ? (
              <div className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-white/10 bg-[#0B0E14]/80 shrink-0">
                <div className="flex items-center gap-2 min-w-0 text-xs font-semibold text-amber-100">
                  {cinemaInspectorTab === "scene" && (
                    <>
                      <Subtitles className="w-4 h-4 shrink-0 text-amber-300" />
                      <span className="truncate">ឈុត</span>
                    </>
                  )}
                  {cinemaInspectorTab === "actors" && (
                    <>
                      <Users className="w-4 h-4 shrink-0 text-emerald-300" />
                      <span className="truncate">
                        តួអង្គ ({activeScene?.actors.length ?? 0})
                      </span>
                    </>
                  )}
                  {cinemaInspectorTab === "props" && (
                    <>
                      <Trees className="w-4 h-4 shrink-0 text-sky-300" />
                      <span className="truncate">
                        វត្ថុ ({activeScene?.props?.length ?? 0})
                      </span>
                    </>
                  )}
                  {cinemaInspectorTab === "audio" && (
                    <>
                      <Music className="w-4 h-4 shrink-0 text-violet-300" />
                      <span className="truncate">ភ្លេង</span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  data-testid="story3d-cinema-panel-close"
                  aria-label="បិទផ្ទាំងនេះ"
                  onClick={() => setCinemaInspectorTab(null)}
                  className="p-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-slate-300 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
            <div className="grid grid-cols-4 border-b border-white/10 bg-[#0B0E14]/60 shrink-0">
            <button
              type="button"
              data-testid="story3d-tab-scene"
              onClick={() => setInspectorTab("scene")}
              className={`flex items-center justify-center gap-1 py-2.5 text-[11px] font-semibold border-b-2 transition cursor-pointer ${
                inspectorTab === "scene"
                  ? "border-amber-400 text-amber-200 bg-amber-400/[0.06]"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Subtitles className="w-3.5 h-3.5 shrink-0" />
              <span>ឈុត</span>
            </button>
            <button
              type="button"
              data-testid="story3d-tab-actors"
              onClick={() => setInspectorTab("actors")}
              className={`flex items-center justify-center gap-1 py-2.5 text-[11px] font-semibold border-b-2 transition cursor-pointer ${
                inspectorTab === "actors"
                  ? "border-amber-400 text-amber-200 bg-amber-400/[0.06]"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>តួអង្គ ({activeScene?.actors.length ?? 0})</span>
            </button>
            <button
              type="button"
              data-testid="story3d-tab-props"
              onClick={() => setInspectorTab("props")}
              className={`flex items-center justify-center gap-1 py-2.5 text-[11px] font-semibold border-b-2 transition cursor-pointer ${
                inspectorTab === "props"
                  ? "border-sky-400 text-sky-200 bg-sky-400/[0.08]"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Trees className="w-3.5 h-3.5 shrink-0" />
              <span>វត្ថុ ({activeScene?.props?.length ?? 0})</span>
            </button>
            <button
              type="button"
              data-testid="story3d-tab-audio"
              onClick={() => setInspectorTab("audio")}
              className={`flex items-center justify-center gap-1 py-2.5 text-[11px] font-semibold border-b-2 transition cursor-pointer ${
                inspectorTab === "audio"
                  ? "border-amber-400 text-amber-200 bg-amber-400/[0.06]"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Music className="w-3.5 h-3.5 shrink-0" />
              <span>ភ្លេង</span>
            </button>
          </div>
            )}

          <div className="p-3 flex-1 min-h-0 overflow-y-auto flex flex-col gap-3">
            {inspectorTab === "scene" && activeScene && (
              <>
                <div className="grid grid-cols-[1fr_92px] gap-2">
                  <div>
                    <label className="block text-[10.5px] font-medium text-slate-400 mb-1">
                      ឈ្មោះឈុត
                    </label>
                    <input
                      type="text"
                      value={activeScene.titleKm}
                      onChange={(e) =>
                        updateActiveScene((sc) => ({ ...sc, titleKm: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0E14] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-medium text-slate-400 mb-1">
                      រយៈពេល ({activeScene.durationSec}វិ)
                    </label>
                    <input
                      type="range"
                      min={2}
                      max={15}
                      step={0.5}
                      value={activeScene.durationSec}
                      onChange={(e) =>
                        updateActiveScene((sc) => ({
                          ...sc,
                          durationSec: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-amber-400 mt-2 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Animated Stage Backgrounds — Grouped by Section & Location */}
                <div className="space-y-2.5" data-testid="story3d-bg-browser">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[10.5px] font-semibold text-slate-300">
                      ផ្ទៃខាងក្រោយឆាក ({STORY3D_BACKGROUND_CATEGORIES.length} ផ្នែក · {STORY3D_BACKGROUNDS.length} បែប)
                    </div>
                    {activeScene && (
                      <span className="text-[9.5px] text-amber-200/90 truncate max-w-[140px]">
                        {getBackgroundCategory(activeScene.backgroundId).shortLabelKm}
                      </span>
                    )}
                  </div>

                  {/* Search by name or location */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      data-testid="story3d-bg-search"
                      value={bgSearchQuery}
                      onChange={(e) => setBgSearchQuery(e.target.value)}
                      placeholder="ស្វែងរកទីតាំង ឬឈ្មោះឆាក..."
                      className="w-full pl-8 pr-7 py-1.5 rounded-lg bg-[#0A0E17] border border-white/12 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-300/55"
                    />
                    {bgSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setBgSearchQuery("")}
                        aria-label="លុបពាក្យស្វែងរក"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Category / Section Filter Chips (compact horizontal scroll for 10 sections) */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-1">
                    <button
                      type="button"
                      data-testid="story3d-bg-filter-all"
                      aria-pressed={bgCategoryFilter === "all"}
                      onClick={() => setBgCategoryFilter("all")}
                      className={`shrink-0 px-2 py-1 rounded-md text-[10px] font-medium border transition cursor-pointer ${
                        bgCategoryFilter === "all"
                          ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                          : "bg-white/[0.03] border-white/10 text-slate-400 hover:bg-white/[0.08]"
                      }`}
                    >
                      ទាំងអស់ ({STORY3D_BACKGROUND_CATEGORIES.length} ផ្នែក)
                    </button>
                    {STORY3D_BACKGROUND_CATEGORIES.map((cat) => {
                      const active = bgCategoryFilter === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          data-testid={`story3d-bg-filter-${cat.id}`}
                          aria-pressed={active}
                          title={cat.descKm}
                          onClick={() => setBgCategoryFilter(cat.id)}
                          className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium border transition cursor-pointer ${
                            active
                              ? "bg-white/15 border-white/35 text-white"
                              : "bg-white/[0.03] border-white/10 text-slate-400 hover:bg-white/[0.08]"
                          }`}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: cat.accentHex }}
                          />
                          <span>{cat.shortLabelKm}</span>
                          <span className="font-mono text-[9px] opacity-75">
                            {cat.backgroundIds.length}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Dedicated Scrollable Panel for the 10 Sections */}
                  {groupedBackgroundSections.length === 0 ? (
                    <div className="px-3 py-4 rounded-xl bg-white/[0.02] border border-white/10 text-center text-[11px] text-slate-400">
                      រកមិនឃើញផ្ទៃខាងក្រោយឆាកត្រូវនឹង «{bgSearchQuery}» ទេ
                    </div>
                  ) : (
                    <div
                      data-testid="story3d-bg-scroll-panel"
                      className="max-h-[380px] overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-[#080B12]/75 p-2 space-y-3"
                    >
                      {groupedBackgroundSections.map(({ category, backgroundIds }) => (
                        <div
                          key={category.id}
                          data-testid={`story3d-bg-section-${category.id}`}
                          className="space-y-1.5"
                        >
                          <div className="sticky -top-2 z-10 flex items-center justify-between gap-2 py-1.5 px-1 bg-[#080B12]/95 backdrop-blur-sm border-b border-white/10">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="w-1.5 h-3.5 rounded-full shrink-0"
                                style={{ backgroundColor: category.accentHex }}
                              />
                              <span className="text-[11px] font-bold text-slate-100 truncate">
                                {category.labelKm}
                              </span>
                            </div>
                            <span className="text-[9.5px] font-mono text-slate-400 shrink-0">
                              {backgroundIds.length}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {backgroundIds.map((bgId: Story3DBackgroundId) => {
                              const bg = STORY3D_BACKGROUND_CATALOG[bgId];
                              const locKm = getBackgroundLocationKm(bgId);
                              const selected = activeScene.backgroundId === bgId;
                              return (
                                <button
                                  key={bgId}
                                  type="button"
                                  data-testid={`story3d-bg-${bgId}`}
                                  aria-pressed={selected}
                                  onClick={() => {
                                    if (activeScene.socialLife) {
                                      const nextActors = buildSmartActorsForBackground(
                                        bgId,
                                        activeScene.actors
                                      );
                                      updateActiveScene((sc) => ({
                                        ...sc,
                                        backgroundId: bgId,
                                        actors: nextActors,
                                      }));
                                      setSelectedActorId(nextActors[0]?.id ?? null);
                                      viewportRef.current?.resetNavigation();
                                      const spec = getSmartSocialCastSpec(bgId);
                                      const castSummary = formatSmartCastSummaryKm(bgId);
                                      showToast(
                                        `បានប្ដូរឆាក "${spec.placeLabelKm}" & ជ្រើសតួអង្គស៊ីគ្នា៖ ${castSummary}`
                                      );
                                    } else {
                                      updateActiveScene((sc) => ({ ...sc, backgroundId: bgId }));
                                    }
                                  }}
                                  className={`text-left px-2 py-1.5 rounded-lg border transition cursor-pointer ${
                                    selected
                                      ? "bg-amber-400/15 border-amber-300/60 text-amber-50"
                                      : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]"
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className="w-2.5 h-2.5 rounded-full shrink-0"
                                      style={{ backgroundColor: bg.accentSwatch }}
                                    />
                                    <span className="text-[11px] font-semibold truncate">
                                      {bg.labelKm}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 text-[9.5px] text-amber-200/80 truncate mt-0.5 pl-4">
                                    <MapPin className="w-2.5 h-2.5 shrink-0 opacity-80" />
                                    <span className="truncate">{locKm}</span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Advanced 3D Stage Lighting & Fog Density Controls */}
                <Story3DLightingPanel
                  backgroundId={activeScene.backgroundId}
                  lighting={activeScene.lighting}
                  weather={activeScene.weather}
                  onChange={(nextLighting) =>
                    updateActiveScene((sc) => ({ ...sc, lighting: nextLighting }))
                  }
                  onReset={() =>
                    updateActiveScene((sc) => ({ ...sc, lighting: undefined }))
                  }
                  onApplyToAll={handleApplyLightingToAll}
                />

                {/* Interactive 3D Weather Particle Effects (Rain, Sakura Petals, Fireflies) */}
                <Story3DWeatherPanel
                  weather={activeScene.weather}
                  onChange={handleWeatherChange}
                  onReset={() =>
                    updateActiveScene((sc) => ({ ...sc, weather: undefined }))
                  }
                  onApplyToAll={handleApplyWeatherToAll}
                  onApplyPipelineRow={handleApplyWeatherPipelineRow}
                  onApplyEmotionBias={handleApplyWeatherEmotionBias}
                  onApplyBeatCue={handleApplyWeatherBeatCue}
                />

                {/* Active Speaker Selector */}
                <div>
                  <label className="block text-[10.5px] font-medium text-slate-400 mb-1">
                    អ្នកកំពុងនិយាយ (Lip-Sync មាត់កម្រើក)
                  </label>
                  <select
                    value={activeSpeakerId}
                    onChange={(e) => handleSetSpeaker(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0E14] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                  >
                    <option value="none">គ្មានអ្នកនិយាយ</option>
                    {activeScene.actors.map((a) => (
                      <option key={a.id} value={a.id}>
                        {getStory3DCharacterMeta(a.characterId).nameKm} ({DOLL_EMOTION_CATALOG[a.emotion].labelKm})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subtitle Dialogue */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-[10.5px] font-medium text-slate-400">
                      អត្ថបទសន្ទនា / Subtitle ខ្មែរ
                    </label>
                    {hasNonDialogueSymbols(activeScene.subtitleText) && (
                      <button
                        type="button"
                        data-testid="story3d-clean-subtitle-btn"
                        onClick={() =>
                          updateActiveScene((sc) => ({
                            ...sc,
                            subtitleText: cleanSpokenDialogueText(sc.subtitleText),
                          }))
                        }
                        className="px-1.5 py-0.5 rounded border border-amber-300/40 bg-amber-400/15 text-amber-100 hover:bg-amber-400/25 text-[9.5px] font-semibold cursor-pointer"
                      >
                        សម្អាតសញ្ញា
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    value={activeScene.subtitleText}
                    onChange={(e) =>
                      updateActiveScene((sc) => ({
                        ...sc,
                        subtitleText: stripDialogueSymbolsLive(e.target.value),
                      }))
                    }
                    onPaste={(e) => {
                      const pasted = e.clipboardData.getData("text");
                      if (!pasted) return;
                      const cleaned = cleanSpokenDialogueText(pasted);
                      if (cleaned !== pasted.trim()) {
                        e.preventDefault();
                        const target = e.currentTarget;
                        const start = target.selectionStart ?? activeScene.subtitleText.length;
                        const end = target.selectionEnd ?? activeScene.subtitleText.length;
                        updateActiveScene((sc) => {
                          const merged = `${sc.subtitleText.slice(0, start)}${cleaned}${sc.subtitleText.slice(end)}`;
                          return { ...sc, subtitleText: cleanSpokenDialogueText(merged) };
                        });
                      }
                    }}
                    placeholder="បញ្ចូលតែពាក្យសន្ទនាសុទ្ធ (កុំដាក់វង់ក្រចក ឬសញ្ញាផ្សេងៗ)..."
                    className="w-full px-2.5 py-2 rounded-lg bg-[#0B0E14] border border-white/15 text-xs text-amber-50 leading-relaxed focus:border-amber-400/60 focus:outline-none resize-none"
                  />
                  {/* Endless-Conversation Craft Strip: Turn-Taking Hooks, Micro-Beats & Pacing Shift */}
                  <div
                    data-testid="story3d-dialogue-craft-tips"
                    className="mt-1.5 p-2 rounded-lg bg-[#0B0E14] border border-teal-400/20 flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[9.5px]">
                      <span className="font-semibold text-teal-200">
                        គន្លឹះសន្ទនា «អត់ចេះអស់ពាក្យ»
                      </span>
                      <span className="text-slate-400">
                        Banter លឿន ↔ Recalling យឺត
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {CONVERSATIONAL_HOOK_SUFFIXES_KM.slice(0, 3).map((hook, idx) => (
                        <button
                          key={hook}
                          type="button"
                          data-testid={`story3d-add-hook-${idx}`}
                          onClick={() =>
                            updateActiveScene((sc) => {
                              const cur = cleanSpokenDialogueText(sc.subtitleText);
                              const cleanHook = cleanSpokenDialogueText(hook);
                              if (!cleanHook || cur.includes(cleanHook)) return sc;
                              const sep = cur ? " " : "";
                              return { ...sc, subtitleText: `${cur}${sep}${cleanHook}` };
                            })
                          }
                          title="បន្ថែមសំណួរ Hook នៅចុងប្រយោគដើម្បីបន្ត Turn-Taking Loop"
                          className="px-1.5 py-0.5 rounded border border-teal-400/30 bg-teal-500/10 text-teal-100 hover:bg-teal-500/20 text-[9px] font-medium cursor-pointer transition-colors text-left"
                        >
                          + {hook}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[9px] text-slate-400">
                      <span>Micro-Beats: breath in · micro-nod · glance away</span>
                      <button
                        type="button"
                        data-testid="story3d-jump-conversational-emo"
                        onClick={() => setEmotionGroupFilter("conversational")}
                        className="text-teal-300 hover:text-teal-100 font-semibold cursor-pointer shrink-0"
                      >
                        អារម្មណ៍សន្ទនា (10)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Semantic Story Prop Analyzer & Auto-Placement per Scene / All Scenes */}
                <Story3DScenePropAnalyzerPanel
                  project={project}
                  activeScene={activeScene}
                  activeSceneIndex={activeSceneIndex}
                  onJumpToScene={jumpToScene}
                  onAutoPlaceForScene={handleAutoPlacePropsForScene}
                  onAutoPlaceAllScenes={handleAutoPlacePropsAllScenes}
                />

                {/* Multi-Engine Khmer Dialogue TTS Voice Generator */}
                {(() => {
                  const sceneClip = clipsByScene[activeScene.id];
                  const isTextMatch =
                    Boolean(sceneClip) &&
                    cleanSpokenDialogueText(sceneClip.text) ===
                      cleanSpokenDialogueText(activeScene.subtitleText);
                  const isEngineMatch =
                    !sceneClip?.engineId || sceneClip.engineId === currentEngine;
                  const isClipFresh = isTextMatch && isEngineMatch;
                  const isSceneBusy = Boolean(synthesizingSceneIds[activeScene.id]);
                  const isPreviewingThis = previewingVoiceSceneId === activeScene.id;
                  const resolvedVoiceId = resolveSceneVoiceId(activeScene, voices);
                  const activeCuePreview = buildStory3DDialogueCue(
                    activeScene,
                    activeSceneIndex,
                    0,
                    voices,
                    sceneClip
                  );
                  return (
                    <div
                      data-testid="story3d-dialogue-voice-panel"
                      className="p-2.5 rounded-lg bg-[#0B0E14] border border-amber-300/25 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Zap className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span className="text-[10.5px] font-semibold text-amber-200 truncate">
                            សំឡេងសន្ទនា · {displayEngineLabel}
                          </span>
                        </div>
                        {sceneClip && (
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[9px] font-mono text-slate-200">
                              {formatStory3DEngineBadge(sceneClip.engineUsed, sceneClip.engineId as DubEngine | undefined)}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9.5px] font-mono text-emerald-200">
                              {sceneClip.durationSec.toFixed(1)}s
                            </span>
                          </div>
                        )}
                      </div>

                      <Story3DVoiceEnginePanel
                        activeEngine={currentEngine}
                        onChangeEngine={handleSelectEngine}
                        neuralGenderMode={neuralGenderMode}
                        onChangeNeuralGenderMode={onChangeNeuralGenderMode}
                        neuralSteadyStyle={neuralSteadyStyle}
                        onToggleNeuralSteadyStyle={onToggleNeuralSteadyStyle}
                        geminiTtsModel={geminiTtsModel}
                        onChangeGeminiTtsModel={onChangeGeminiTtsModel}
                        mmsTtsReady={mmsTtsReady}
                        mmsTtsLoading={mmsTtsLoading}
                        onWarmMmsTts={onWarmMmsTts}
                        khmerTtsV3Ready={khmerTtsV3Ready}
                        khmerTtsV3Loading={khmerTtsV3Loading}
                        onWarmKhmerTtsV3={onWarmKhmerTtsV3}
                        voxCpm2Connected={voxCpm2Connected}
                        isSyncingVoxCpm2={isSyncingVoxCpm2}
                        onSyncVoxCpm2={onSyncVoxCpm2}
                        speakerGender={activeCuePreview.speakerGender}
                        speakerName={activeCuePreview.speakerName}
                        testingNeuralVoice={testingNeuralVoice}
                        onTestNeuralVoice={handleTestNeuralVoice}
                      />

                      {voices.length > 0 && (
                        <select
                          aria-label="ជ្រើសសំឡេងតួអង្គសម្រាប់ឈុតនេះ"
                          data-testid="story3d-dialogue-voice-select"
                          value={resolvedVoiceId}
                          onChange={(e) =>
                            updateActiveScene((sc) => ({
                              ...sc,
                              dialogueVoiceId: e.target.value,
                            }))
                          }
                          className="w-full px-2 py-1.5 rounded-md bg-[#0F141E] border border-white/15 text-[11px] text-white focus:border-amber-400/60 focus:outline-none"
                        >
                          {voices.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.name} ({v.gender === "female" ? "ស្រី" : "ប្រុស"}
                              {v.ageGroup ? ` · ${v.ageGroup}` : ""})
                            </option>
                          ))}
                        </select>
                      )}

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="story3d-gen-scene-voice"
                          disabled={isSceneBusy || isBatchVoiceBusy || !activeScene.subtitleText.trim()}
                          onClick={() => void handleSynthesizeSceneVoice(activeScene, activeSceneIndex)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-gradient-to-r from-amber-500 to-orange-500 text-[#120d06] text-[11px] font-semibold hover:brightness-110 disabled:opacity-50 cursor-pointer"
                        >
                          {isSceneBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Zap className="w-3.5 h-3.5" />
                          )}
                          <span className="truncate">
                            {isSceneBusy
                              ? "កំពុងបង្កើត..."
                              : isClipFresh
                              ? "បង្កើតឡើងវិញ"
                              : `បង្កើតសំឡេង (${getStory3DEngineShortLabel(currentEngine)})`}
                          </span>
                        </button>

                        {sceneClip && (
                          <button
                            type="button"
                            data-testid="story3d-preview-scene-voice"
                            aria-pressed={isPreviewingThis}
                            aria-label={isPreviewingThis ? "ផ្អាកស្ដាប់សំឡេងសន្ទនា" : "ស្ដាប់សំឡេងសន្ទនា"}
                            onClick={() => handleTogglePreviewVoice(activeScene.id)}
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-md border shrink-0 cursor-pointer ${
                              isPreviewingThis
                                ? "bg-emerald-500/25 border-emerald-400/60 text-emerald-100"
                                : "bg-white/[0.06] border-white/15 text-slate-200 hover:bg-white/[0.12]"
                            }`}
                          >
                            {isPreviewingThis ? (
                              <Square className="w-3 h-3 fill-current" />
                            ) : (
                              <Play className="w-3 h-3 fill-current" />
                            )}
                          </button>
                        )}
                      </div>

                      {sceneClip && !isClipFresh && (
                        <p className="text-[9.5px] text-amber-300/90">
                          {!isTextMatch
                            ? "អត្ថបទត្រូវបានកែ — ចុចបង្កើតឡើងវិញដើម្បីធ្វើបច្ចុប្បន្នភាពសំឡេង។"
                            : "បានប្ដូរម៉ាស៊ីនសំឡេង — ចុចបង្កើតឡើងវិញដើម្បីប្រើម៉ាស៊ីនថ្មី។"}
                        </p>
                      )}
                    </div>
                  );
                })()}

                {/* Separate Camera Framing Control (Close-up Micro-Expressions vs Medium Gesture) */}
                <div>
                  <div className="text-[10.5px] font-medium text-slate-400 mb-1.5">
                    ទម្រង់ប្លង់កាមេរ៉ាដាច់ដោយឡែក (Prompt Framing)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {STORY3D_CAMERA_FRAMINGS.map((fr: Story3DCameraFraming) => {
                      const fMeta = STORY3D_CAMERA_FRAMING_CATALOG[fr];
                      const selected = (activeScene.cameraFraming ?? "auto") === fr;
                      return (
                        <button
                          key={fr}
                          type="button"
                          data-testid={`story3d-framing-${fr}`}
                          aria-pressed={selected}
                          onClick={() =>
                            updateActiveScene((sc) => ({ ...sc, cameraFraming: fr }))
                          }
                          className={`text-left px-2 py-1.5 rounded-lg border transition cursor-pointer ${
                            selected
                              ? "bg-sky-500/20 border-sky-300/60 text-sky-50"
                              : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]"
                          }`}
                        >
                          <div className="text-[10.5px] font-semibold truncate">{fMeta.labelKm}</div>
                          <div className="text-[9.5px] text-slate-400 truncate">{fMeta.descKm}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Continuity Consistency Lock */}
                <label className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-[#0B0E14] border border-white/10 cursor-pointer">
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-semibold text-amber-200">
                      រក្សាភាពស៊ីសង្វាក់គ្នា (Consistency Lock)
                    </div>
                    <div className="text-[9.5px] text-slate-400">
                      មិនដូរពណ៌សម្លៀកបំពាក់ & ពន្លឺពេលតភ្ជាប់ឈុត
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    data-testid="story3d-consistency-lock"
                    checked={lockConsistency}
                    onChange={(e) =>
                      setProject((prev) => ({
                        ...prev,
                        lockConsistency: e.target.checked,
                        updatedAt: new Date().toISOString(),
                      }))
                    }
                    className="w-4 h-4 accent-amber-400 shrink-0 cursor-pointer"
                  />
                </label>

                {/* Read-only Scene Prompt preview + Copy All Scenes */}
                <div className="p-2.5 rounded-lg bg-[#0B0E14] border border-white/10 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-semibold text-amber-300">
                      Prompt ឈុត {activeSceneIndex + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="story3d-copy-all-prompts"
                        onClick={async () => {
                          await copyTextSafely(exportAllScenesPrompts(project));
                          showToast(`បានចម្លង Prompt ទាំង ${project.scenes.length} ឈុត (ស៊ីសង្វាក់គ្នា)!`);
                        }}
                        className="text-[10px] text-sky-300 hover:text-sky-200 cursor-pointer"
                      >
                        ចម្លងទាំងអស់
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyPrompt()}
                        className="inline-flex items-center gap-1 text-[10.5px] text-slate-200 hover:text-amber-200 cursor-pointer"
                      >
                        {copiedPrompt ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedPrompt ? "បានចម្លង" : "ចម្លង"}</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-300 leading-relaxed break-words select-all max-h-24 overflow-y-auto">
                    {promptPreview}
                  </p>
                  <div className="border-t border-white/10 pt-1.5 flex items-center justify-between gap-2 text-[9.5px] text-slate-400 leading-relaxed">
                    <div className="min-w-0">
                      <span className="text-amber-200 font-semibold">គន្លឹះ:</span> ប្រើ Reaction Arc 2 ជំហានក្នុងផ្ទាំង «តួអង្គ» · ជ្រើស <span className="text-sky-200">Close-up</span> ផ្ដោតមុខ ឬ <span className="text-sky-200">Medium</span> ផ្ដោតកាយវិការ។
                    </div>
                    <button
                      type="button"
                      data-testid="story3d-open-prompt-assembler"
                      onClick={() => setPromptAssemblerOpen(true)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-amber-300/40 bg-amber-400/15 text-amber-100 hover:bg-amber-400/25 text-[10px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Workflow className="w-3 h-3" />
                      <span>n8n / Rules</span>
                    </button>
                  </div>
                </div>
              </>
            )}

            {inspectorTab === "actors" && activeScene && (
              <>
                {/* Actor roster chips + Add Actor button */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeScene.actors.map((actor) => {
                    const meta = getStory3DCharacterMeta(actor.characterId);
                    const isSel = selectedActor?.id === actor.id;
                    return (
                      <button
                        key={actor.id}
                        type="button"
                        onClick={() => setSelectedActorId(actor.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                          isSel
                            ? "bg-amber-400/20 border-amber-300/70 text-amber-100"
                            : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: DOLL_EMOTION_CATALOG[actor.emotion].accentColor }}
                        />
                        <span>{meta.nameKm}</span>
                        {actor.locked && <Lock className="w-2.5 h-2.5 text-amber-300 shrink-0" />}
                        {actor.isSpeaking && <Volume2 className="w-3 h-3 text-amber-300" />}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setShowAddActorPicker((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
                  >
                    <UserPlus className="w-3 h-3" />
                    <span>បន្ថែម</span>
                  </button>
                </div>

                {/* Add character picker (auto-categorized by country + search) */}
                {showAddActorPicker && (() => {
                  const showCountry = (c: CharacterFilterId) =>
                    actorCountryFilter === "all" || actorCountryFilter === c;
                  const fChinese = showCountry("chinese")
                    ? DOLL_CHINESE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fChineseMaleLife = showCountry("chinese")
                    ? DOLL_CHINESE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fChineseFemaleLife = showCountry("chinese")
                    ? DOLL_CHINESE_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fJapanese = showCountry("japanese")
                    ? DOLL_JAPANESE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fJapaneseMaleLife = showCountry("japanese")
                    ? DOLL_JAPANESE_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fJapaneseFemaleLife = showCountry("japanese")
                    ? DOLL_JAPANESE_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fKoreanMaleLife = showCountry("korean")
                    ? DOLL_KOREAN_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fKoreanFemaleLife = showCountry("korean")
                    ? DOLL_KOREAN_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fIndian = showCountry("indian")
                    ? DOLL_INDIAN_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fIndianMaleLife = showCountry("indian")
                    ? DOLL_INDIAN_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fIndianFemaleLife = showCountry("indian")
                    ? DOLL_INDIAN_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fThaiMaleLife = showCountry("thai")
                    ? DOLL_THAI_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fThaiFemaleLife = showCountry("thai")
                    ? DOLL_THAI_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fVietnameseMaleLife = showCountry("vietnamese")
                    ? DOLL_VIETNAMESE_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fVietnameseFemaleLife = showCountry("vietnamese")
                    ? DOLL_VIETNAMESE_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fFilipinoMaleLife = showCountry("filipino")
                    ? DOLL_FILIPINO_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fFilipinoFemaleLife = showCountry("filipino")
                    ? DOLL_FILIPINO_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fMalaysianMaleLife = showCountry("malaysian")
                    ? DOLL_MALAYSIAN_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fMalaysianFemaleLife = showCountry("malaysian")
                    ? DOLL_MALAYSIAN_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fEnglishMaleLife = showCountry("english")
                    ? DOLL_ENGLISH_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fEnglishFemaleLife = showCountry("english")
                    ? DOLL_ENGLISH_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fFrenchMaleLife = showCountry("french")
                    ? DOLL_FRENCH_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fFrenchFemaleLife = showCountry("french")
                    ? DOLL_FRENCH_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fRussianMaleLife = showCountry("russian")
                    ? DOLL_RUSSIAN_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fRussianFemaleLife = showCountry("russian")
                    ? DOLL_RUSSIAN_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fAmericanMaleLife = showCountry("american")
                    ? DOLL_AMERICAN_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fAmericanFemaleLife = showCountry("american")
                    ? DOLL_AMERICAN_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fMongolianMaleLife = showCountry("mongolian")
                    ? DOLL_MONGOLIAN_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fMongolianFemaleLife = showCountry("mongolian")
                    ? DOLL_MONGOLIAN_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fKhmerBase = showCountry("khmer")
                    ? [...DOLL_MYTHIC_IDS, ...DOLL_PEOPLE_IDS].filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fKhmerFemaleLife = showCountry("khmer")
                    ? DOLL_KHMER_FEMALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const fKhmerMaleLife = showCountry("khmer")
                    ? DOLL_KHMER_MALE_LIFE_IDS.filter((id) => matchesDollSearch(id, actorSearchQuery))
                    : [];
                  const totalMatched =
                    fChinese.length +
                    fChineseMaleLife.length +
                    fChineseFemaleLife.length +
                    fJapanese.length +
                    fJapaneseMaleLife.length +
                    fJapaneseFemaleLife.length +
                    fKoreanMaleLife.length +
                    fKoreanFemaleLife.length +
                    fIndian.length +
                    fIndianMaleLife.length +
                    fIndianFemaleLife.length +
                    fThaiMaleLife.length +
                    fThaiFemaleLife.length +
                    fVietnameseMaleLife.length +
                    fVietnameseFemaleLife.length +
                    fFilipinoMaleLife.length +
                    fFilipinoFemaleLife.length +
                    fMalaysianMaleLife.length +
                    fMalaysianFemaleLife.length +
                    fEnglishMaleLife.length +
                    fEnglishFemaleLife.length +
                    fFrenchMaleLife.length +
                    fFrenchFemaleLife.length +
                    fRussianMaleLife.length +
                    fRussianFemaleLife.length +
                    fAmericanMaleLife.length +
                    fAmericanFemaleLife.length +
                    fMongolianMaleLife.length +
                    fMongolianFemaleLife.length +
                    fKhmerBase.length +
                    fKhmerFemaleLife.length +
                    fKhmerMaleLife.length;

                  const filterButtons: Array<{
                    id: CharacterFilterId;
                    label: string;
                    count: number;
                    activeClass: string;
                  }> = [
                    {
                      id: "all",
                      label: "ទាំងអស់",
                      count:
                        actorCategoryCounts.all -
                        actorCategoryCounts.wildlife -
                        actorCategoryCounts.vehicles,
                      activeClass: "bg-white/15 border-white/40 text-white",
                    },
                    {
                      id: "khmer",
                      label: DOLL_COUNTRY_CATALOG.khmer.shortKm,
                      count: actorCategoryCounts.khmer,
                      activeClass: "bg-amber-400/20 border-amber-300/60 text-amber-100",
                    },
                    {
                      id: "chinese",
                      label: DOLL_COUNTRY_CATALOG.chinese.shortKm,
                      count: actorCategoryCounts.chinese,
                      activeClass: "bg-rose-500/20 border-rose-300/60 text-rose-100",
                    },
                    {
                      id: "japanese",
                      label: DOLL_COUNTRY_CATALOG.japanese.shortKm,
                      count: actorCategoryCounts.japanese,
                      activeClass: "bg-pink-500/20 border-pink-300/60 text-pink-100",
                    },
                    {
                      id: "korean",
                      label: DOLL_COUNTRY_CATALOG.korean.shortKm,
                      count: actorCategoryCounts.korean,
                      activeClass: "bg-sky-500/20 border-sky-300/60 text-sky-100",
                    },
                    {
                      id: "indian",
                      label: DOLL_COUNTRY_CATALOG.indian.shortKm,
                      count: actorCategoryCounts.indian,
                      activeClass: "bg-orange-500/20 border-orange-300/60 text-orange-100",
                    },
                    {
                      id: "thai",
                      label: DOLL_COUNTRY_CATALOG.thai.shortKm,
                      count: actorCategoryCounts.thai,
                      activeClass: "bg-yellow-500/20 border-yellow-300/60 text-yellow-100",
                    },
                    {
                      id: "vietnamese",
                      label: DOLL_COUNTRY_CATALOG.vietnamese.shortKm,
                      count: actorCategoryCounts.vietnamese,
                      activeClass: "bg-emerald-500/20 border-emerald-300/60 text-emerald-100",
                    },
                    {
                      id: "filipino",
                      label: DOLL_COUNTRY_CATALOG.filipino.shortKm,
                      count: actorCategoryCounts.filipino,
                      activeClass: "bg-indigo-500/20 border-indigo-300/60 text-indigo-100",
                    },
                    {
                      id: "malaysian",
                      label: DOLL_COUNTRY_CATALOG.malaysian.shortKm,
                      count: actorCategoryCounts.malaysian,
                      activeClass: "bg-cyan-500/20 border-cyan-300/60 text-cyan-100",
                    },
                    {
                      id: "english",
                      label: DOLL_COUNTRY_CATALOG.english.shortKm,
                      count: actorCategoryCounts.english,
                      activeClass: "bg-red-500/20 border-red-300/60 text-red-100",
                    },
                    {
                      id: "french",
                      label: DOLL_COUNTRY_CATALOG.french.shortKm,
                      count: actorCategoryCounts.french,
                      activeClass: "bg-blue-500/20 border-blue-300/60 text-blue-100",
                    },
                    {
                      id: "russian",
                      label: DOLL_COUNTRY_CATALOG.russian.shortKm,
                      count: actorCategoryCounts.russian,
                      activeClass: "bg-rose-500/20 border-rose-300/60 text-rose-100",
                    },
                    {
                      id: "american",
                      label: DOLL_COUNTRY_CATALOG.american.shortKm,
                      count: actorCategoryCounts.american,
                      activeClass: "bg-sky-500/20 border-sky-300/60 text-sky-100",
                    },
                    {
                      id: "mongolian",
                      label: DOLL_COUNTRY_CATALOG.mongolian.shortKm,
                      count: actorCategoryCounts.mongolian,
                      activeClass: "bg-amber-500/20 border-amber-300/60 text-amber-100",
                    },
                  ];

                  return (
                    <div className="p-2 rounded-lg bg-[#0B0E14] border border-emerald-400/30 flex flex-col gap-2">
                      {/* Search & auto-country filter controls */}
                      <div className="space-y-1.5 pb-1.5 border-b border-white/10">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute left-2 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            data-testid="story3d-actor-search"
                            value={actorSearchQuery}
                            onChange={(e) => setActorSearchQuery(e.target.value)}
                            placeholder="ស្វែងរកតួអង្គ ឬប្រទេស..."
                            aria-label="ស្វែងរកតួអង្គ ឬប្រទេស"
                            className="w-full pl-7 pr-7 py-1.5 rounded-md bg-white/[0.04] border border-white/15 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60"
                          />
                          {actorSearchQuery && (
                            <button
                              type="button"
                              aria-label="សម្អាតការស្វែងរក"
                              onClick={() => setActorSearchQuery("")}
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-white cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          {filterButtons.map((btn) => {
                            const active = actorCountryFilter === btn.id;
                            return (
                              <button
                                key={btn.id}
                                type="button"
                                data-testid={`story3d-actor-filter-${btn.id}`}
                                aria-pressed={active}
                                onClick={() => setActorCountryFilter(btn.id)}
                                className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                  active
                                    ? btn.activeClass
                                    : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                                }`}
                              >
                                {btn.label} {btn.count}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {totalMatched === 0 && (
                        <div className="py-4 text-center text-[11px] text-slate-400">
                          រកមិនឃើញតួអង្គត្រូវនឹង «{actorSearchQuery}» ទេ
                        </div>
                      )}

                      {fChinese.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-rose-300 mb-1">
                            តួអង្គចិន 3D (Hanfu · ប្រុស ស្រី ចាស់ ក្មេង) · {fChinese.length}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fChinese.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-rose-500/12 hover:bg-rose-500/25 border border-rose-400/35 text-[11px] font-medium text-rose-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fChineseMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-sky-300 mb-1">
                            វ័យតួអង្គចិនប្រុស 3D ({fChineseMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fChineseMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-sky-500/12 hover:bg-sky-500/25 border border-sky-400/35 text-[11px] font-medium text-sky-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fChineseFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-rose-300 mb-1">
                            វ័យតួអង្គចិនស្រី 3D ({fChineseFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fChineseFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-rose-500/12 hover:bg-rose-500/25 border border-rose-400/35 text-[11px] font-medium text-rose-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fJapanese.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-pink-300 mb-1">
                            តួអង្គជប៉ុន 3D (Kimono · ប្រុស ស្រី ចាស់ ក្មេង) · {fJapanese.length}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fJapanese.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-pink-500/12 hover:bg-pink-500/25 border border-pink-400/35 text-[11px] font-medium text-pink-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fJapaneseMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-sky-300 mb-1">
                            វ័យតួអង្គជប៉ុនប្រុស 3D ({fJapaneseMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fJapaneseMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-sky-500/12 hover:bg-sky-500/25 border border-sky-400/35 text-[11px] font-medium text-sky-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fJapaneseFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-fuchsia-300 mb-1">
                            វ័យតួអង្គជប៉ុនស្រី 3D ({fJapaneseFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fJapaneseFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-fuchsia-500/12 hover:bg-fuchsia-500/25 border border-fuchsia-400/35 text-[11px] font-medium text-fuchsia-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fKoreanMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-sky-300 mb-1">
                            វ័យតួអង្គកូរ៉េប្រុស 3D ({fKoreanMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fKoreanMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-sky-500/12 hover:bg-sky-500/25 border border-sky-400/35 text-[11px] font-medium text-sky-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fKoreanFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-indigo-300 mb-1">
                            វ័យតួអង្គកូរ៉េស្រី 3D ({fKoreanFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fKoreanFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-indigo-500/12 hover:bg-indigo-500/25 border border-indigo-400/35 text-[11px] font-medium text-indigo-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fIndian.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-orange-300 mb-1">
                            តួអង្គឥណ្ឌា 3D (Saree/Kurta · ប្រុស ស្រី ចាស់ ក្មេង) · {fIndian.length}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fIndian.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-orange-500/12 hover:bg-orange-500/25 border border-orange-400/35 text-[11px] font-medium text-orange-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fIndianMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-amber-300 mb-1">
                            វ័យតួអង្គឥណ្ឌាប្រុស 3D ({fIndianMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fIndianMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-amber-500/12 hover:bg-amber-500/25 border border-amber-400/35 text-[11px] font-medium text-amber-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fIndianFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-rose-300 mb-1">
                            វ័យតួអង្គឥណ្ឌាស្រី 3D ({fIndianFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fIndianFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-rose-500/12 hover:bg-rose-500/25 border border-rose-400/35 text-[11px] font-medium text-rose-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fThaiMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-yellow-300 mb-1">
                            វ័យតួអង្គថៃប្រុស 3D ({fThaiMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fThaiMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-yellow-500/12 hover:bg-yellow-500/25 border border-yellow-400/35 text-[11px] font-medium text-yellow-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fThaiFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-amber-300 mb-1">
                            វ័យតួអង្គថៃស្រី 3D ({fThaiFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fThaiFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-amber-500/12 hover:bg-amber-500/25 border border-amber-400/35 text-[11px] font-medium text-amber-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fVietnameseMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-emerald-300 mb-1">
                            វ័យតួអង្គវៀតណាមប្រុស 3D ({fVietnameseMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fVietnameseMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-emerald-500/12 hover:bg-emerald-500/25 border border-emerald-400/35 text-[11px] font-medium text-emerald-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fVietnameseFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-rose-300 mb-1">
                            វ័យតួអង្គវៀតណាមស្រី 3D ({fVietnameseFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fVietnameseFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-rose-500/12 hover:bg-rose-500/25 border border-rose-400/35 text-[11px] font-medium text-rose-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fFilipinoMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-indigo-300 mb-1">
                            វ័យតួអង្គហ្វីលីពីនប្រុស 3D ({fFilipinoMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fFilipinoMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-indigo-500/12 hover:bg-indigo-500/25 border border-indigo-400/35 text-[11px] font-medium text-indigo-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fFilipinoFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-violet-300 mb-1">
                            វ័យតួអង្គហ្វីលីពីនស្រី 3D ({fFilipinoFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fFilipinoFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-violet-500/12 hover:bg-violet-500/25 border border-violet-400/35 text-[11px] font-medium text-violet-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fMalaysianMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-cyan-300 mb-1">
                            វ័យតួអង្គម៉ាឡេស៊ីប្រុស 3D ({fMalaysianMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fMalaysianMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-cyan-500/12 hover:bg-cyan-500/25 border border-cyan-400/35 text-[11px] font-medium text-cyan-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fMalaysianFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-fuchsia-300 mb-1">
                            វ័យតួអង្គម៉ាឡេស៊ីស្រី 3D ({fMalaysianFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fMalaysianFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-fuchsia-500/12 hover:bg-fuchsia-500/25 border border-fuchsia-400/35 text-[11px] font-medium text-fuchsia-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fEnglishMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-red-300 mb-1">
                            វ័យតួអង្គអង់គ្លេសប្រុស 3D ({fEnglishMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fEnglishMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-red-500/12 hover:bg-red-500/25 border border-red-400/35 text-[11px] font-medium text-red-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fEnglishFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-rose-300 mb-1">
                            វ័យតួអង្គអង់គ្លេសស្រី 3D ({fEnglishFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fEnglishFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-rose-500/12 hover:bg-rose-500/25 border border-rose-400/35 text-[11px] font-medium text-rose-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fFrenchMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-blue-300 mb-1">
                            វ័យតួអង្គបារាំងប្រុស 3D ({fFrenchMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fFrenchMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-blue-500/12 hover:bg-blue-500/25 border border-blue-400/35 text-[11px] font-medium text-blue-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fFrenchFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-indigo-300 mb-1">
                            វ័យតួអង្គបារាំងស្រី 3D ({fFrenchFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fFrenchFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-indigo-500/12 hover:bg-indigo-500/25 border border-indigo-400/35 text-[11px] font-medium text-indigo-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fRussianMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-rose-300 mb-1">
                            វ័យតួអង្គរុស្ស៊ីប្រុស 3D ({fRussianMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fRussianMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-rose-500/12 hover:bg-rose-500/25 border border-rose-400/35 text-[11px] font-medium text-rose-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fRussianFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-sky-300 mb-1">
                            វ័យតួអង្គរុស្ស៊ីស្រី 3D ({fRussianFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fRussianFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-sky-500/12 hover:bg-sky-500/25 border border-sky-400/35 text-[11px] font-medium text-sky-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fAmericanMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-sky-300 mb-1">
                            វ័យតួអង្គអាមេរិកប្រុស 3D ({fAmericanMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fAmericanMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-sky-500/12 hover:bg-sky-500/25 border border-sky-400/35 text-[11px] font-medium text-sky-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fAmericanFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-red-300 mb-1">
                            វ័យតួអង្គអាមេរិកស្រី 3D ({fAmericanFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fAmericanFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-red-500/12 hover:bg-red-500/25 border border-red-400/35 text-[11px] font-medium text-red-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fMongolianMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-amber-300 mb-1">
                            វ័យតួអង្គម៉ុងគោលប្រុស 3D ({fMongolianMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fMongolianMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-amber-500/12 hover:bg-amber-500/25 border border-amber-400/35 text-[11px] font-medium text-amber-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fMongolianFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-orange-300 mb-1">
                            វ័យតួអង្គម៉ុងគោលស្រី 3D ({fMongolianFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fMongolianFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-orange-500/12 hover:bg-orange-500/25 border border-orange-400/35 text-[11px] font-medium text-orange-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fKhmerBase.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-slate-300 mb-1">
                            តួអង្គខ្មែរ (Chibi) · {fKhmerBase.length}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fKhmerBase.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-white/[0.04] hover:bg-emerald-500/20 border border-white/10 text-[11px] text-slate-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fKhmerFemaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-amber-300 mb-1">
                            វ័យតួអង្គខ្មែរស្រី 3D ({fKhmerFemaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fKhmerFemaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-amber-500/12 hover:bg-amber-500/25 border border-amber-400/35 text-[11px] font-medium text-amber-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {fKhmerMaleLife.length > 0 && (
                        <div>
                          <div className="text-[10px] font-semibold text-emerald-300 mb-1">
                            វ័យតួអង្គខ្មែរប្រុស 3D ({fKhmerMaleLife.length} ដំណាក់កាល · 8ខែ → 83ឆ្នាំ)
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {fKhmerMaleLife.map((charId) => {
                              const cMeta = DOLL_CHARACTER_CATALOG[charId];
                              return (
                                <button
                                  key={charId}
                                  type="button"
                                  data-testid={`story3d-add-${charId}`}
                                  onClick={() => handleAddActor(charId)}
                                  className="text-left px-2 py-1.5 rounded-md bg-emerald-500/12 hover:bg-emerald-500/25 border border-emerald-400/35 text-[11px] font-medium text-emerald-100 cursor-pointer truncate"
                                >
                                  {cMeta.nameKm}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {selectedActor ? (
                  <div className="flex flex-col gap-3 border-t border-white/10 pt-2.5">
                    {/* Character Switcher + Speaking + Remove */}
                    <div className="flex items-center gap-2">
                      <select
                        aria-label="ជ្រើសតួអង្គ 3D"
                        value={selectedActor.characterId}
                        onChange={(e) => {
                          const nextId = e.target.value as Story3DCharacterId;
                          updateSelectedActor((a) => {
                            if (
                              isStory3DWildlifeCharacterId(nextId) &&
                              nextId !== a.characterId
                            ) {
                              return {
                                ...a,
                                characterId: nextId,
                                action: STORY3D_WILDLIFE_CATALOG[nextId].defaultAction,
                              };
                            }
                            return { ...a, characterId: nextId };
                          });
                        }}
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#0B0E14] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      >
                        <optgroup label={`ឡាន ម៉ូតូ កង់ ទូក & យន្តហោះ 3D (${STORY3D_VEHICLE_IDS.length})`}>
                          {STORY3D_VEHICLE_IDS.map((vId) => (
                            <option key={vId} value={vId}>
                              {STORY3D_VEHICLE_CATALOG[vId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="សត្វព្រៃ 3D (Pixar)">
                          {STORY3D_WILDLIFE_IDS.map((wId) => (
                            <option key={wId} value={wId}>
                              {STORY3D_WILDLIFE_CATALOG[wId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="តួអង្គចិន 3D (Hanfu)">
                          {DOLL_CHINESE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គចិនប្រុស 3D (${DOLL_CHINESE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_CHINESE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គចិនស្រី 3D (${DOLL_CHINESE_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_CHINESE_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="តួអង្គជប៉ុន 3D (Kimono)">
                          {DOLL_JAPANESE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គជប៉ុនប្រុស 3D (${DOLL_JAPANESE_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_JAPANESE_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គជប៉ុនស្រី 3D (${DOLL_JAPANESE_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_JAPANESE_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គកូរ៉េប្រុស 3D (${DOLL_KOREAN_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_KOREAN_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គកូរ៉េស្រី 3D (${DOLL_KOREAN_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_KOREAN_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="តួអង្គឥណ្ឌា 3D (Saree/Kurta)">
                          {DOLL_INDIAN_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គឥណ្ឌាប្រុស 3D (${DOLL_INDIAN_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_INDIAN_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គឥណ្ឌាស្រី 3D (${DOLL_INDIAN_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_INDIAN_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គថៃប្រុស 3D (${DOLL_THAI_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_THAI_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គថៃស្រី 3D (${DOLL_THAI_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_THAI_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គវៀតណាមប្រុស 3D (${DOLL_VIETNAMESE_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_VIETNAMESE_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គវៀតណាមស្រី 3D (${DOLL_VIETNAMESE_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_VIETNAMESE_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គហ្វីលីពីនប្រុស 3D (${DOLL_FILIPINO_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_FILIPINO_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គហ្វីលីពីនស្រី 3D (${DOLL_FILIPINO_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_FILIPINO_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គម៉ាឡេស៊ីប្រុស 3D (${DOLL_MALAYSIAN_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_MALAYSIAN_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គម៉ាឡេស៊ីស្រី 3D (${DOLL_MALAYSIAN_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_MALAYSIAN_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គអង់គ្លេសប្រុស 3D (${DOLL_ENGLISH_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_ENGLISH_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គអង់គ្លេសស្រី 3D (${DOLL_ENGLISH_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_ENGLISH_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គបារាំងប្រុស 3D (${DOLL_FRENCH_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_FRENCH_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គបារាំងស្រី 3D (${DOLL_FRENCH_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_FRENCH_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គរុស្ស៊ីប្រុស 3D (${DOLL_RUSSIAN_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_RUSSIAN_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គរុស្ស៊ីស្រី 3D (${DOLL_RUSSIAN_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_RUSSIAN_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គអាមេរិកប្រុស 3D (${DOLL_AMERICAN_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_AMERICAN_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គអាមេរិកស្រី 3D (${DOLL_AMERICAN_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_AMERICAN_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គម៉ុងគោលប្រុស 3D (${DOLL_MONGOLIAN_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_MONGOLIAN_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គម៉ុងគោលស្រី 3D (${DOLL_MONGOLIAN_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_MONGOLIAN_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="តួអង្គខ្មែរ (Chibi)">
                          {[...DOLL_MYTHIC_IDS, ...DOLL_PEOPLE_IDS].map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គខ្មែរស្រី 3D (${DOLL_KHMER_FEMALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_KHMER_FEMALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={`វ័យតួអង្គខ្មែរប្រុស 3D (${DOLL_KHMER_MALE_LIFE_IDS.length} ដំណាក់កាល)`}>
                          {DOLL_KHMER_MALE_LIFE_IDS.map((charId) => (
                            <option key={charId} value={charId}>
                              {DOLL_CHARACTER_CATALOG[charId].nameKm}
                            </option>
                          ))}
                        </optgroup>
                      </select>

                      <button
                        type="button"
                        aria-pressed={selectedActor.isSpeaking}
                        title="បើក/បិទការនិយាយ (Lip-Sync)"
                        onClick={() =>
                          handleSetSpeaker(selectedActor.isSpeaking ? "none" : selectedActor.id)
                        }
                        className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-medium border cursor-pointer ${
                          selectedActor.isSpeaking
                            ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                            : "bg-white/[0.04] border-white/10 text-slate-400"
                        }`}
                      >
                        {selectedActor.isSpeaking ? (
                          <Volume2 className="w-3.5 h-3.5" />
                        ) : (
                          <VolumeX className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        data-testid="story3d-selected-actor-lock-toggle"
                        aria-pressed={Boolean(selectedActor.locked)}
                        title={
                          selectedActor.locked
                            ? "ដោះសោទីតាំងតួអង្គនេះ"
                            : "ចាក់សោទីតាំងតួអង្គនេះ (កុំឱ្យរើ ឬលុបដោយច្រឡំ)"
                        }
                        onClick={() => {
                          const nextLocked = !selectedActor.locked;
                          updateSelectedActor((a) => {
                            if (nextLocked) return { ...a, locked: true };
                            const { locked: _l, ...rest } = a;
                            return rest;
                          });
                          const label = getStory3DCharacterMeta(selectedActor.characterId).nameKm;
                          showToast(
                            nextLocked
                              ? `បានចាក់សោទីតាំង៖ ${label}`
                              : `បានដោះសោទីតាំង៖ ${label}`
                          );
                        }}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border cursor-pointer transition ${
                          selectedActor.locked
                            ? "bg-amber-500/25 border-amber-400/75 text-amber-100 hover:bg-amber-500/35"
                            : "bg-white/[0.04] border-white/10 text-slate-300 hover:border-amber-400/45 hover:text-amber-200"
                        }`}
                      >
                        {selectedActor.locked ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          <Unlock className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(selectedActor.locked)}
                        aria-label="លុបតួអង្គនេះ"
                        title={selectedActor.locked ? "សូមដោះសោតួអង្គនេះមុនលុប" : "លុបតួអង្គនេះ"}
                        onClick={() => handleRemoveActor(selectedActor.id)}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border ${
                          selectedActor.locked
                            ? "bg-white/[0.03] border-white/10 text-slate-600 cursor-not-allowed"
                            : "bg-rose-500/10 border-rose-400/30 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {selectedActor.locked && (
                      <div
                        data-testid="story3d-selected-actor-locked-banner"
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/14 border border-amber-400/45 text-[10.5px] text-amber-100"
                      >
                        <Lock className="w-3 h-3 shrink-0 text-amber-300" />
                        <span>ទីតាំងតួអង្គត្រូវបានចាក់សោ — មិនអាចអូស បង្វិល ឬលុបដោយច្រឡំបានទេ</span>
                      </div>
                    )}

                    {/* Individual Character Brain Profile (59 Unique Profiles) */}
                    {(() => {
                      const brain = getCharacterBrainProfile(selectedActor.characterId);
                      const curEmo = normalizeDollEmotion(selectedActor.emotion);
                      const sigIdx = brain.signatureEmotions.indexOf(curEmo);
                      const nextSigEmo =
                        sigIdx >= 0
                          ? brain.signatureEmotions[(sigIdx + 1) % brain.signatureEmotions.length]
                          : brain.defaultEmotion;
                      const kindLabelKm =
                        brain.kind === "vehicle"
                          ? "យានយន្ត"
                          : brain.kind === "wildlife"
                          ? "សត្វព្រៃ"
                          : "មនុស្ស";
                      return (
                        <div
                          data-testid="story3d-actor-brain-bar"
                          className="flex flex-col gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0B0E14] border border-white/10"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0 flex items-center gap-1.5">
                              <span
                                className={`px-1.5 py-0.5 rounded border text-[9px] font-semibold shrink-0 ${
                                  brain.kind === "vehicle"
                                    ? "bg-amber-500/15 border-amber-400/30 text-amber-200"
                                    : brain.kind === "wildlife"
                                    ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-200"
                                    : "bg-indigo-500/15 border-indigo-400/30 text-indigo-200"
                                }`}
                              >
                                {kindLabelKm}
                              </span>
                              <span className="text-[10px] text-slate-200 truncate">
                                ខួរក្បាល: <span className="font-semibold text-white">{brain.archetypeKm}</span>
                              </span>
                            </div>
                            <button
                              type="button"
                              data-testid="story3d-apply-brain-emotion"
                              title={`ចុចដើម្បីប្រើអារម្មណ៍ដើម (${DOLL_EMOTION_CATALOG[nextSigEmo]?.labelKm ?? nextSigEmo})`}
                              onClick={() =>
                                updateSelectedActor((a) => ({ ...a, emotion: nextSigEmo }))
                              }
                              className="px-2 py-0.5 rounded border border-amber-300/40 bg-amber-400/15 text-[9.5px] font-semibold text-amber-100 hover:bg-amber-400/25 cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              {sigIdx >= 0 ? "ប្ដូរអារម្មណ៍ដើម" : "អារម្មណ៍ដើម"}
                            </button>
                          </div>

                          {brain.dailyRoutine.length > 0 && (
                            <div
                              data-testid="story3d-actor-daily-routine"
                              className="flex flex-col gap-1 pt-1 border-t border-white/5"
                            >
                              <div className="flex items-center justify-between text-[9px] text-slate-400">
                                <span>ទម្លាប់ប្រចាំថ្ងៃ (06:30–22:15)</span>
                                <span className="text-slate-500">{brain.dailyRoutine.length} សកម្មភាព</span>
                              </div>
                              <div className="grid grid-cols-7 gap-0.5">
                                {brain.dailyRoutine.map((step) => {
                                  const isActiveEmo = curEmo === step.emotion;
                                  return (
                                    <button
                                      key={step.id}
                                      type="button"
                                      title={`${step.timeOfDay} — ${step.labelKm} (${step.urgeEn})`}
                                      onClick={() =>
                                        updateSelectedActor((a) => ({ ...a, emotion: step.emotion }))
                                      }
                                      className={`flex flex-col items-center justify-center py-0.5 px-0.5 rounded border text-center transition cursor-pointer min-w-0 ${
                                        isActiveEmo
                                          ? "bg-sky-500/20 border-sky-400/45 text-sky-100"
                                          : "bg-white/[0.02] border-white/10 text-slate-300 hover:bg-white/[0.06] hover:text-white"
                                      }`}
                                    >
                                      <span className="text-[7.5px] font-mono leading-tight opacity-80">
                                        {step.timeOfDay}
                                      </span>
                                      <span className="text-[8px] leading-tight truncate w-full">
                                        {step.shortLabelKm}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                          {brain.dialogueMicroBrain && (() => {
                            const partnerActor = activeScene?.actors.find(
                              (a) =>
                                a.id !== selectedActor.id &&
                                !isStory3DWildlifeCharacterId(a.characterId) &&
                                !isStory3DVehicleCharacterId(a.characterId)
                            );
                            const nearbyPerception = activeScene
                              ? buildActorNearbyPerceptionFromScene({
                                  actor: selectedActor,
                                  allActors: activeScene.actors,
                                  sceneProps: activeScene.props ?? [],
                                  stageObstacles: getStageObstacles(activeScene.backgroundId),
                                })
                              : null;
                            return (
                              <Story3DDialogueBrainPanel
                                brain={brain.dialogueMicroBrain}
                                characterId={selectedActor.characterId}
                                archetypeKm={brain.archetypeKm}
                                override={selectedActor.dialogueMicroCueOverride}
                                partnerCharacterId={partnerActor?.characterId ?? null}
                                partnerArchetypeKm={
                                  partnerActor
                                    ? getCharacterBrainProfile(partnerActor.characterId).archetypeKm
                                    : undefined
                                }
                                partnerOverride={partnerActor?.dialogueMicroCueOverride}
                                sceneRoundId={activeSceneIndex + 1}
                                nearbyPerception={nearbyPerception}
                                onChangeOverride={(next, suggestedEmotion) =>
                                  updateSelectedActor((a) => ({
                                    ...a,
                                    dialogueMicroCueOverride: next,
                                    emotion: suggestedEmotion ?? a.emotion,
                                  }))
                                }
                                onNotify={(kind, text) => showToast(text, kind)}
                              />
                            );
                          })()}
                        </div>
                      );
                    })()}

                    {/* 9 Human Emotions / 8 Wildlife / 8 Khmer 3D Story Prompts */}
                    <div>
                      <div className="space-y-1.5 mb-1.5">
                        <div className="grid grid-cols-3 rounded-md bg-[#0B0E14] border border-white/10 p-0.5 gap-0.5">
                          <button
                            type="button"
                            data-testid="story3d-emo-tab-human"
                            aria-pressed={emotionPromptTab === "human"}
                            onClick={() => setEmotionPromptTab("human")}
                            className={`px-1.5 py-1 rounded text-[9.5px] font-semibold transition cursor-pointer text-center whitespace-nowrap ${
                              emotionPromptTab === "human"
                                ? "bg-amber-400/20 text-amber-100 border border-amber-300/50"
                                : "text-slate-400 hover:text-slate-200 border border-transparent"
                            }`}
                          >
                            មនុស្ស ({DOLL_EMOTIONS.length})
                          </button>
                          <button
                            type="button"
                            data-testid="story3d-emo-tab-wildlife"
                            aria-pressed={emotionPromptTab === "wildlife"}
                            onClick={() => setEmotionPromptTab("wildlife")}
                            className={`inline-flex items-center justify-center gap-1 px-1.5 py-1 rounded text-[9.5px] font-semibold transition cursor-pointer whitespace-nowrap ${
                              emotionPromptTab === "wildlife"
                                ? "bg-emerald-500/20 text-emerald-100 border border-emerald-300/50"
                                : "text-slate-400 hover:text-slate-200 border border-transparent"
                            }`}
                          >
                            <PawPrint className="w-2.5 h-2.5 shrink-0" />
                            <span>សត្វ (8)</span>
                          </button>
                          <button
                            type="button"
                            data-testid="story3d-emo-tab-khmer-story"
                            aria-pressed={emotionPromptTab === "khmer_story"}
                            onClick={() => setEmotionPromptTab("khmer_story")}
                            className={`inline-flex items-center justify-center gap-1 px-1.5 py-1 rounded text-[9.5px] font-semibold transition cursor-pointer whitespace-nowrap ${
                              emotionPromptTab === "khmer_story"
                                ? "bg-sky-500/20 text-sky-100 border border-sky-300/50"
                                : "text-slate-400 hover:text-slate-200 border border-transparent"
                            }`}
                          >
                            <Film className="w-2.5 h-2.5 shrink-0" />
                            <span>រឿង 3D (8)</span>
                          </button>
                        </div>
                        <div className="text-[10px] font-medium text-slate-400">
                          {emotionPromptTab === "human"
                            ? `អារម្មណ៍មនុស្ស (${DOLL_EMOTIONS.length} បែប)`
                            : emotionPromptTab === "wildlife"
                            ? "អារម្មណ៍សត្វព្រៃ (8 បែប)"
                            : "រឿងគំនូរជីវចល 3D បែបខ្មែរ (8 បែប)"}
                        </div>
                      </div>

                      {emotionPromptTab === "human" ? (
                        <>
                          <div className="flex flex-wrap gap-1 mb-1.5" data-testid="story3d-emotion-group-filters">
                            <button
                              type="button"
                              data-testid="story3d-emo-group-all"
                              aria-pressed={emotionGroupFilter === "all"}
                              onClick={() => setEmotionGroupFilter("all")}
                              className={`px-1.5 py-0.5 rounded border text-[9.5px] font-semibold transition cursor-pointer whitespace-nowrap ${
                                emotionGroupFilter === "all"
                                  ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                                  : "bg-[#0B0E14] border-white/10 text-slate-400 hover:text-white"
                              }`}
                            >
                              ទាំងអស់ ({DOLL_EMOTIONS.length})
                            </button>
                            {EMOTION_GROUPS.map((grp) => {
                              const gMeta = EMOTION_GROUP_CATALOG[grp];
                              const count = getEmotionsByGroup(grp).length;
                              const active = emotionGroupFilter === grp;
                              return (
                                <button
                                  key={grp}
                                  type="button"
                                  data-testid={`story3d-emo-group-${grp}`}
                                  aria-pressed={active}
                                  onClick={() => setEmotionGroupFilter(grp)}
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9.5px] font-semibold transition cursor-pointer whitespace-nowrap ${
                                    active
                                      ? "bg-white/15 border-white/45 text-white"
                                      : "bg-[#0B0E14] border-white/10 text-slate-400 hover:text-white"
                                  }`}
                                >
                                  <span
                                    className="w-1.5 h-1.5 rounded-full shrink-0"
                                    style={{ backgroundColor: gMeta.accentColor }}
                                  />
                                  <span>{gMeta.labelKm} ({count})</span>
                                </button>
                              );
                            })}
                          </div>

                          <div
                            data-testid="story3d-emotion-grid"
                            className="grid grid-cols-3 gap-1 max-h-56 overflow-y-auto pr-0.5"
                          >
                            {getEmotionsByGroup(emotionGroupFilter).map((emo: DollEmotion) => {
                              const eMeta = DOLL_EMOTION_CATALOG[emo];
                              const isSel = normalizeDollEmotion(selectedActor.emotion) === emo;
                              return (
                                <button
                                  key={emo}
                                  type="button"
                                  data-testid={`story3d-emo-btn-${emo}`}
                                  aria-pressed={isSel}
                                  title={`${eMeta.labelKm} (${eMeta.labelEn}) — ${eMeta.summaryKm}`}
                                  onClick={() => updateSelectedActor((a) => ({ ...a, emotion: emo }))}
                                  className={`flex items-center gap-1 px-1.5 py-1.5 rounded-md border text-[10px] font-medium transition cursor-pointer min-w-0 ${
                                    isSel
                                      ? "bg-white/15 border-amber-300/70 text-white"
                                      : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                                  }`}
                                >
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: eMeta.accentColor }}
                                  />
                                  <span className="truncate">{eMeta.labelKm.split(" / ")[0]}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Best Location, Lighting & Copyable Location Prompt for Selected Actor's Emotion */}
                          {(() => {
                            const selEmoId = normalizeDollEmotion(selectedActor.emotion);
                            const selEmoMeta = DOLL_EMOTION_CATALOG[selEmoId];
                            const selGrpMeta = EMOTION_GROUP_CATALOG[selEmoMeta.group];
                            return (
                              <div
                                data-testid="story3d-emotion-location-card"
                                className="mt-2 p-2.5 rounded-lg bg-[#0B0E14] border border-white/10 flex flex-col gap-1.5"
                              >
                                <div className="flex items-center justify-between gap-2 text-[10px] border-b border-white/10 pb-1">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span
                                      className="w-2 h-2 rounded-full shrink-0"
                                      style={{ backgroundColor: selEmoMeta.accentColor }}
                                    />
                                    <span className="font-semibold text-white truncate">
                                      {selEmoMeta.labelKm}
                                    </span>
                                    <span className="text-[9px] text-slate-400 truncate">
                                      {selEmoMeta.labelEn}
                                    </span>
                                  </div>
                                  <span className="text-[9px] font-semibold text-slate-300 shrink-0">
                                    {selGrpMeta.labelKm}
                                  </span>
                                </div>
                                <div className="flex items-start gap-1.5 text-[10px] leading-snug">
                                  <MapPin className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <span className="text-sky-200 font-semibold">ទីតាំងដែលស៊ីបំផុត: </span>
                                    <span className="text-slate-200">{selEmoMeta.bestLocationsKm}</span>
                                  </div>
                                </div>
                                <div className="flex items-start gap-1.5 text-[10px] leading-snug">
                                  <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <span className="text-amber-200 font-semibold">ពន្លឺ & ពណ៌: </span>
                                    <span className="text-slate-200">{selEmoMeta.lightingColorKm}</span>
                                  </div>
                                </div>
                                <div className="pt-1 border-t border-white/10 space-y-1">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-[9.5px] font-semibold text-sky-200/90">
                                      Prompt ទីតាំង
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        data-testid="story3d-copy-emotion-location"
                                        onClick={async () => {
                                          await copyTextSafely(selEmoMeta.locationPromptEn);
                                          showToast(`បានចម្លង Prompt ទីតាំង (${selEmoMeta.labelKm})!`);
                                        }}
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-sky-400/35 bg-sky-500/10 text-sky-100 hover:bg-sky-500/20 text-[9px] font-semibold cursor-pointer"
                                      >
                                        <Copy className="w-2.5 h-2.5" />
                                        <span>ចម្លងទីតាំង</span>
                                      </button>
                                      <button
                                        type="button"
                                        data-testid="story3d-copy-emotion-combined"
                                        onClick={async () => {
                                          await copyTextSafely(buildCombinedEmotionPrompt(selectedActor.emotion));
                                          showToast(`បានចម្លង Prompt អារម្មណ៍ + ទីតាំង!`);
                                        }}
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-amber-400/35 bg-amber-500/10 text-amber-100 hover:bg-amber-500/20 text-[9px] font-semibold cursor-pointer"
                                      >
                                        <span>ទាំងអស់</span>
                                      </button>
                                    </div>
                                  </div>
                                  <p className="text-[9.5px] text-sky-100/80 leading-relaxed select-all">
                                    {selEmoMeta.locationPromptEn}
                                  </p>
                                </div>
                                <div className="pt-1 border-t border-white/10 grid grid-cols-2 gap-1.5">
                                  <label className="flex items-center gap-1.5 text-[9.5px] text-slate-300 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      data-testid="story3d-use-emotion-location-prompt"
                                      checked={Boolean(activeScene.useEmotionLocationPrompt)}
                                      onChange={(e) =>
                                        updateActiveScene((sc) => ({
                                          ...sc,
                                          useEmotionLocationPrompt: e.target.checked,
                                        }))
                                      }
                                      className="w-3.5 h-3.5 accent-sky-400 shrink-0 cursor-pointer"
                                    />
                                    <span className="truncate">ដាក់ក្នុង Prompt ឈុត</span>
                                  </label>
                                  <label className="flex items-center gap-1.5 text-[9.5px] text-slate-300 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      data-testid="story3d-use-emotion-lighting"
                                      checked={Boolean(activeScene.useEmotionLighting)}
                                      onChange={(e) =>
                                        updateActiveScene((sc) => ({
                                          ...sc,
                                          useEmotionLighting: e.target.checked,
                                        }))
                                      }
                                      className="w-3.5 h-3.5 accent-amber-400 shrink-0 cursor-pointer"
                                    />
                                    <span className="truncate">ពន្លឺឆាកតាមអារម្មណ៍</span>
                                  </label>
                                </div>
                              </div>
                            );
                          })()}
                        </>
                      ) : emotionPromptTab === "wildlife" ? (
                        (() => {
                          const wMeta = WILDLIFE_MOOD_CATALOG[selectedWildlifeId];
                          const bgLabel = STORY3D_BACKGROUND_CATALOG[wMeta.suggestedBackgroundId].labelKm;
                          const wOpts = {
                            lensIds: wildlifeLensIds,
                            motionIds: wildlifeMotionIds,
                            cambodiaLocationId: wildlifeCambodiaLocId,
                            includeAmbientSound: wildlifeIncludeSound,
                          };
                          const enhancedPrompt = buildEnhancedWildlifePrompt(selectedWildlifeId, wOpts);
                          const toggleMod = (
                            list: string[],
                            setter: React.Dispatch<React.SetStateAction<string[]>>,
                            id: string
                          ) => setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
                          return (
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-1">
                                {WILDLIFE_MOOD_IDS.map((wid) => {
                                  const item = WILDLIFE_MOOD_CATALOG[wid];
                                  const isSel = selectedWildlifeId === wid;
                                  return (
                                    <button
                                      key={wid}
                                      type="button"
                                      data-testid={`story3d-wildlife-${wid}`}
                                      aria-pressed={isSel}
                                      onClick={() => setSelectedWildlifeId(wid)}
                                      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md border text-[10px] font-medium transition cursor-pointer min-w-0 ${
                                        isSel
                                          ? "bg-emerald-500/20 border-emerald-300/70 text-white"
                                          : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                                      }`}
                                    >
                                      <span
                                        className="w-2 h-2 rounded-full shrink-0"
                                        style={{ backgroundColor: item.accentColor }}
                                      />
                                      <span className="truncate">{item.moodKm}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              <div
                                data-testid="story3d-wildlife-card"
                                className="p-2.5 rounded-lg bg-[#0B0E14] border border-emerald-400/25 flex flex-col gap-1.5"
                              >
                                <div className="flex items-start gap-1.5 text-[10px] leading-snug">
                                  <PawPrint className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <span className="text-emerald-200 font-semibold">សត្វ & ចលនា: </span>
                                    <span className="text-slate-200">{wMeta.animalMotionKm}</span>
                                  </div>
                                </div>
                                <div className="flex items-start gap-1.5 text-[10px] leading-snug">
                                  <Sun className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <span className="text-amber-200 font-semibold">ទីតាំង & ពន្លឺ: </span>
                                    <span className="text-slate-200">{wMeta.settingLightingKm}</span>
                                  </div>
                                </div>
                                <div className="flex items-start justify-between gap-2 text-[10px] leading-snug">
                                  <div className="flex items-start gap-1.5 min-w-0">
                                    <Volume2 className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5" />
                                    <div className="min-w-0">
                                      <span className="text-sky-200 font-semibold">សំឡេងធម្មជាតិ: </span>
                                      <span className="text-slate-200">{wMeta.ambientSoundKm}</span>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    data-testid="story3d-wildlife-sound-toggle"
                                    aria-pressed={wildlifeIncludeSound}
                                    onClick={() => setWildlifeIncludeSound((v) => !v)}
                                    className={`shrink-0 px-1.5 py-0.5 rounded border text-[9px] font-semibold transition cursor-pointer ${
                                      wildlifeIncludeSound
                                        ? "border-sky-300/70 bg-sky-500/25 text-sky-100"
                                        : "border-white/15 bg-white/[0.04] text-slate-400 hover:text-sky-100"
                                    }`}
                                  >
                                    {wildlifeIncludeSound ? "+ភ្ជាប់" : "ភ្ជាប់"}
                                  </button>
                                </div>

                                {/* Cambodia Locations, Documentary Lenses & Ambient Motion */}
                                <div className="pt-1 border-t border-white/10 space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-1">
                                    {WILDLIFE_CAMBODIA_LOCATIONS.map((loc) => {
                                      const active = wildlifeCambodiaLocId === loc.id;
                                      return (
                                        <button
                                          key={loc.id}
                                          type="button"
                                          data-testid={`story3d-wildlife-loc-${loc.id}`}
                                          aria-pressed={active}
                                          onClick={() => setWildlifeCambodiaLocId(active ? null : loc.id)}
                                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-semibold transition cursor-pointer ${
                                            active
                                              ? "border-amber-300/70 bg-amber-500/25 text-amber-100"
                                              : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-amber-400/45"
                                          }`}
                                        >
                                          <MapPin className="w-2.5 h-2.5" />
                                          <span>{loc.labelKm}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1">
                                    {WILDLIFE_LENS_MODIFIERS.map((mod) => {
                                      const active = wildlifeLensIds.includes(mod.id);
                                      return (
                                        <button
                                          key={mod.id}
                                          type="button"
                                          data-testid={`story3d-wildlife-lens-${mod.id}`}
                                          aria-pressed={active}
                                          onClick={() => toggleMod(wildlifeLensIds, setWildlifeLensIds, mod.id)}
                                          className={`px-1.5 py-0.5 rounded border text-[9px] font-medium transition cursor-pointer ${
                                            active
                                              ? "border-sky-300/70 bg-sky-500/25 text-sky-100"
                                              : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200"
                                          }`}
                                        >
                                          {mod.labelKm}
                                        </button>
                                      );
                                    })}
                                    {WILDLIFE_MOTION_MODIFIERS.map((mod) => {
                                      const active = wildlifeMotionIds.includes(mod.id);
                                      return (
                                        <button
                                          key={mod.id}
                                          type="button"
                                          data-testid={`story3d-wildlife-motion-${mod.id}`}
                                          aria-pressed={active}
                                          onClick={() => toggleMod(wildlifeMotionIds, setWildlifeMotionIds, mod.id)}
                                          className={`px-1.5 py-0.5 rounded border text-[9px] font-medium transition cursor-pointer ${
                                            active
                                              ? "border-emerald-300/70 bg-emerald-500/25 text-emerald-100"
                                              : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200"
                                          }`}
                                        >
                                          {mod.labelKm}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                <div className="pt-1 border-t border-white/10 space-y-1">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-[9.5px] font-semibold text-emerald-200/90">
                                      Prompt (ចម្លងប្រើ)
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        data-testid="story3d-copy-wildlife-prompt"
                                        onClick={async () => {
                                          await copyTextSafely(enhancedPrompt);
                                          showToast(`បានចម្លង Prompt (${wMeta.moodKm})!`);
                                        }}
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-emerald-400/40 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25 text-[9px] font-semibold cursor-pointer"
                                      >
                                        <Copy className="w-2.5 h-2.5" />
                                        <span>ចម្លង</span>
                                      </button>
                                      <button
                                        type="button"
                                        data-testid="story3d-copy-wildlife-all"
                                        onClick={async () => {
                                          await copyTextSafely(formatAllWildlifePromptsText(wOpts));
                                          showToast("បានចម្លង Prompt សត្វព្រៃទាំង 8!");
                                        }}
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] text-[9px] font-semibold cursor-pointer"
                                      >
                                        <span>ទាំង 8</span>
                                      </button>
                                    </div>
                                  </div>
                                  <p
                                    data-testid="story3d-wildlife-prompt-preview"
                                    className="text-[9.5px] text-slate-200/90 leading-relaxed select-all"
                                  >
                                    {enhancedPrompt}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  data-testid="story3d-apply-wildlife-stage"
                                  onClick={() => {
                                    updateActiveScene((sc) => ({
                                      ...sc,
                                      backgroundId: wMeta.suggestedBackgroundId,
                                    }));
                                    showToast(`បានប្ដូរឆាកទៅ «${bgLabel}» ឱ្យស៊ីនឹង ${wMeta.moodKm}!`);
                                  }}
                                  className="w-full py-1.5 rounded-md border border-amber-400/35 bg-amber-500/10 hover:bg-amber-500/20 text-[10px] font-semibold text-amber-100 transition cursor-pointer"
                                >
                                  ប្ដូរឆាកស៊ីគ្នា → {bgLabel}
                                </button>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        (() => {
                          const sMeta = KHMER_STORY_PROMPT_CATALOG[selectedKhmerStoryId];
                          const bgLabel =
                            STORY3D_BACKGROUND_CATALOG[sMeta.suggestedBackgroundId].labelKm;
                          const emoLabel =
                            DOLL_EMOTION_CATALOG[sMeta.suggestedEmotion].labelKm.split(" / ")[0];
                          return (
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-1">
                                {KHMER_STORY_PROMPT_IDS.map((sid) => {
                                  const item = KHMER_STORY_PROMPT_CATALOG[sid];
                                  const isSel = selectedKhmerStoryId === sid;
                                  return (
                                    <button
                                      key={sid}
                                      type="button"
                                      data-testid={`story3d-khmer-story-${sid}`}
                                      aria-pressed={isSel}
                                      onClick={() => setSelectedKhmerStoryId(sid)}
                                      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-md border text-[10px] font-medium transition cursor-pointer min-w-0 ${
                                        isSel
                                          ? "bg-sky-500/20 border-sky-300/70 text-white"
                                          : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                                      }`}
                                    >
                                      <span
                                        className="w-2 h-2 rounded-full shrink-0"
                                        style={{ backgroundColor: item.accentColor }}
                                      />
                                      <span className="truncate">{item.moodKm}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              <div
                                data-testid="story3d-khmer-story-card"
                                className="p-2.5 rounded-lg bg-[#0B0E14] border border-sky-400/25 flex flex-col gap-1.5"
                              >
                                <div className="flex items-start gap-1.5 text-[10px] leading-snug">
                                  <Users className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <span className="text-sky-200 font-semibold">តួអង្គ & ចលនា: </span>
                                    <span className="text-slate-200">{sMeta.characterMotionKm}</span>
                                  </div>
                                </div>
                                <div className="flex items-start gap-1.5 text-[10px] leading-snug">
                                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <span className="text-amber-200 font-semibold">ទីតាំងខ្មែរ: </span>
                                    <span className="text-slate-200">{sMeta.locationKm}</span>
                                  </div>
                                </div>
                                <div className="pt-1 border-t border-white/10 space-y-1">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-[9.5px] font-semibold text-sky-200/90">
                                      Prompt Pixar 3D (ចម្លងប្រើ)
                                    </span>
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        data-testid="story3d-copy-khmer-story-prompt"
                                        onClick={async () => {
                                          await copyTextSafely(sMeta.promptEn);
                                          showToast(`បានចម្លង Prompt Pixar 3D (${sMeta.moodKm})!`);
                                        }}
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-sky-400/40 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25 text-[9px] font-semibold cursor-pointer"
                                      >
                                        <Copy className="w-2.5 h-2.5" />
                                        <span>ចម្លង</span>
                                      </button>
                                      <button
                                        type="button"
                                        data-testid="story3d-copy-khmer-story-all"
                                        onClick={async () => {
                                          await copyTextSafely(formatAllKhmerStoryPromptsText());
                                          showToast("បានចម្លង Prompt រឿង 3D ខ្មែរទាំង 8!");
                                        }}
                                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/[0.12] text-[9px] font-semibold cursor-pointer"
                                      >
                                        <span>ទាំង 8</span>
                                      </button>
                                    </div>
                                  </div>
                                  <p
                                    data-testid="story3d-khmer-story-prompt-preview"
                                    className="text-[9.5px] text-slate-200/90 leading-relaxed select-all max-h-28 overflow-y-auto"
                                  >
                                    {sMeta.promptEn}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  data-testid="story3d-apply-khmer-story-stage"
                                  onClick={() => {
                                    updateActiveScene((sc) => ({
                                      ...sc,
                                      backgroundId: sMeta.suggestedBackgroundId,
                                    }));
                                    updateSelectedActor((a) => ({
                                      ...a,
                                      emotion: sMeta.suggestedEmotion,
                                    }));
                                    showToast(
                                      `បានប្ដូរឆាក «${bgLabel}» & អារម្មណ៍ «${emoLabel}»!`
                                    );
                                  }}
                                  className="w-full py-1.5 rounded-md border border-amber-400/35 bg-amber-500/10 hover:bg-amber-500/20 text-[10px] font-semibold text-amber-100 transition cursor-pointer"
                                >
                                  ប្ដូរឆាក & អារម្មណ៍ → {bgLabel} · {emoLabel}
                                </button>
                              </div>
                            </div>
                          );
                        })()
                      )}
                    </div>

                    {/* 2-Step Reaction Arc Control */}
                    <div className="p-2 rounded-lg bg-[#0B0E14] border border-white/10 flex flex-col gap-1.5">
                      <div className="text-[10.5px] font-semibold text-amber-200">
                        ចលនា 2 ជំហាន (Reaction Arc)
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {STORY3D_REACTION_ARCS.map((arc: Story3DReactionArc) => {
                          const aMeta = STORY3D_REACTION_ARC_CATALOG[arc];
                          const isSel = (selectedActor.reactionArc ?? "none") === arc;
                          return (
                            <button
                              key={arc}
                              type="button"
                              data-testid={`story3d-arc-${arc}`}
                              aria-pressed={isSel}
                              onClick={() =>
                                updateSelectedActor((a) => ({
                                  ...a,
                                  reactionArc: arc,
                                  emotionStart:
                                    arc !== "none" && !a.emotionStart
                                      ? a.emotion === "proud"
                                        ? "joy_happy"
                                        : "proud"
                                      : a.emotionStart,
                                }))
                              }
                              className={`px-1.5 py-1 rounded border text-[10px] font-medium transition cursor-pointer truncate ${
                                isSel
                                  ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                                  : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                              }`}
                            >
                              {aMeta.labelKm}
                            </button>
                          );
                        })}
                      </div>
                      {(selectedActor.reactionArc ?? "none") !== "none" && (
                        <div className="flex items-center gap-2 pt-0.5">
                          <span className="text-[10px] text-slate-400 shrink-0">ចាប់ផ្ដើមពី:</span>
                          <select
                            aria-label="អារម្មណ៍ចាប់ផ្ដើម Reaction Arc"
                            value={normalizeDollEmotion(selectedActor.emotionStart ?? "proud")}
                            onChange={(e) =>
                              updateSelectedActor((a) => ({
                                ...a,
                                emotionStart: e.target.value as DollEmotion,
                              }))
                            }
                            className="flex-1 min-w-0 px-2 py-1 rounded bg-[#0F141E] border border-white/15 text-[10.5px] text-white focus:border-amber-400/60 focus:outline-none"
                          >
                            {EMOTION_GROUPS.map((grp) => (
                              <optgroup
                                key={grp}
                                label={`${EMOTION_GROUP_CATALOG[grp].labelKm} (${EMOTION_GROUP_CATALOG[grp].labelEn})`}
                              >
                                {getEmotionsByGroup(grp).map((emo) => (
                                  <option key={emo} value={emo}>
                                    {DOLL_EMOTION_CATALOG[emo].labelKm.split(" / ")[0]} ({DOLL_EMOTION_CATALOG[emo].labelEn})
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {/* Actions Grid */}
                    <div>
                      <div className="text-[10.5px] font-medium text-slate-400 mb-1.5">
                        សកម្មភាព ({STORY3D_ACTIONS.length} បែប)
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {STORY3D_ACTIONS.map((act: Story3DAction) => {
                          const aMeta = STORY3D_ACTION_CATALOG[act];
                          const isSel = selectedActor.action === act;
                          return (
                            <button
                              key={act}
                              type="button"
                              aria-pressed={isSel}
                              onClick={() => updateSelectedActor((a) => ({ ...a, action: act }))}
                              className={`px-2 py-1 rounded-md border text-[11px] font-medium transition cursor-pointer ${
                                isSel
                                  ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                                  : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.08]"
                              }`}
                            >
                              {aMeta.labelKm}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Position / Facing / Scale Sliders */}
                    <div className={`grid grid-cols-2 gap-2.5 pt-1 border-t border-white/10 ${selectedActor.locked ? "opacity-55" : ""}`}>
                      <label className="text-[10.5px] text-slate-400">
                        ឆ្វេង-ស្ដាំ (X): <span className="text-amber-200 font-mono">{selectedActor.x.toFixed(2)}</span>
                        <input
                          type="range"
                          data-testid="story3d-actor-x"
                          disabled={Boolean(selectedActor.locked)}
                          min={gridEnvelope.minX}
                          max={gridEnvelope.maxX}
                          step={0.05}
                          value={selectedActor.x}
                          onPointerDown={() => {
                            if (activeScene) {
                              sliderDragStartRef.current = {
                                sceneId: activeScene.id,
                                snapshot: captureScenePositionSnapshot(activeScene.actors),
                              };
                            }
                          }}
                          onFocus={() => {
                            if (activeScene && !sliderDragStartRef.current) {
                              sliderDragStartRef.current = {
                                sceneId: activeScene.id,
                                snapshot: captureScenePositionSnapshot(activeScene.actors),
                              };
                            }
                          }}
                          onChange={(e) => {
                            if (selectedActor.locked) return;
                            updateSelectedActor((a) => ({ ...a, x: Number(e.target.value) }));
                          }}
                          onPointerUp={() => {
                            const start = sliderDragStartRef.current;
                            sliderDragStartRef.current = null;
                            if (start && activeScene && start.sceneId === activeScene.id) {
                              const nextSnap = captureScenePositionSnapshot(activeScene.actors);
                              setPositionHistory((prev) =>
                                pushScenePositionHistory(prev, activeScene.id, start.snapshot, nextSnap)
                              );
                            }
                          }}
                          onBlur={() => {
                            const start = sliderDragStartRef.current;
                            sliderDragStartRef.current = null;
                            if (start && activeScene && start.sceneId === activeScene.id) {
                              const nextSnap = captureScenePositionSnapshot(activeScene.actors);
                              setPositionHistory((prev) =>
                                pushScenePositionHistory(prev, activeScene.id, start.snapshot, nextSnap)
                              );
                            }
                          }}
                          className={`w-full accent-amber-400 mt-1 ${selectedActor.locked ? "cursor-not-allowed" : "cursor-pointer"}`}
                        />
                      </label>
                      <label className="text-[10.5px] text-slate-400">
                        ជិត-ឆ្ងាយ (Z): <span className="text-amber-200 font-mono">{selectedActor.z.toFixed(2)}</span>
                        <input
                          type="range"
                          data-testid="story3d-actor-z"
                          disabled={Boolean(selectedActor.locked)}
                          min={gridEnvelope.minZ}
                          max={gridEnvelope.maxZ}
                          step={0.05}
                          value={selectedActor.z}
                          onPointerDown={() => {
                            if (activeScene) {
                              sliderDragStartRef.current = {
                                sceneId: activeScene.id,
                                snapshot: captureScenePositionSnapshot(activeScene.actors),
                              };
                            }
                          }}
                          onFocus={() => {
                            if (activeScene && !sliderDragStartRef.current) {
                              sliderDragStartRef.current = {
                                sceneId: activeScene.id,
                                snapshot: captureScenePositionSnapshot(activeScene.actors),
                              };
                            }
                          }}
                          onChange={(e) => {
                            if (selectedActor.locked) return;
                            updateSelectedActor((a) => ({ ...a, z: Number(e.target.value) }));
                          }}
                          onPointerUp={() => {
                            const start = sliderDragStartRef.current;
                            sliderDragStartRef.current = null;
                            if (start && activeScene && start.sceneId === activeScene.id) {
                              const nextSnap = captureScenePositionSnapshot(activeScene.actors);
                              setPositionHistory((prev) =>
                                pushScenePositionHistory(prev, activeScene.id, start.snapshot, nextSnap)
                              );
                            }
                          }}
                          onBlur={() => {
                            const start = sliderDragStartRef.current;
                            sliderDragStartRef.current = null;
                            if (start && activeScene && start.sceneId === activeScene.id) {
                              const nextSnap = captureScenePositionSnapshot(activeScene.actors);
                              setPositionHistory((prev) =>
                                pushScenePositionHistory(prev, activeScene.id, start.snapshot, nextSnap)
                              );
                            }
                          }}
                          className={`w-full accent-amber-400 mt-1 ${selectedActor.locked ? "cursor-not-allowed" : "cursor-pointer"}`}
                        />
                      </label>
                      <label className="text-[10.5px] text-slate-400">
                        បង្វិលមុខ: <span className="text-amber-200 font-mono">{Math.round((selectedActor.facingYaw * 180) / Math.PI)}°</span>
                        <input
                          type="range"
                          disabled={Boolean(selectedActor.locked)}
                          min={-Math.PI}
                          max={Math.PI}
                          step={0.05}
                          value={selectedActor.facingYaw}
                          onChange={(e) => {
                            if (selectedActor.locked) return;
                            updateSelectedActor((a) => ({ ...a, facingYaw: Number(e.target.value) }));
                          }}
                          className={`w-full accent-amber-400 mt-1 ${selectedActor.locked ? "cursor-not-allowed" : "cursor-pointer"}`}
                        />
                      </label>
                      <label className="text-[10.5px] text-slate-400">
                        ទំហំតួ: <span className="text-amber-200 font-mono">{selectedActor.scale.toFixed(2)}×</span>
                        <input
                          type="range"
                          disabled={Boolean(selectedActor.locked)}
                          min={0.7}
                          max={1.35}
                          step={0.05}
                          value={selectedActor.scale}
                          onChange={(e) => {
                            if (selectedActor.locked) return;
                            updateSelectedActor((a) => ({ ...a, scale: Number(e.target.value) }));
                          }}
                          className={`w-full accent-amber-400 mt-1 ${selectedActor.locked ? "cursor-not-allowed" : "cursor-pointer"}`}
                        />
                      </label>
                    </div>

                    <Story3DCarBoardingPanel
                      selectedActor={selectedActor}
                      actors={activeScene.actors}
                      manualDoors={manualDoorsByCar[selectedActor.id]}
                      onBoardActor={handleBoardActor}
                      onExitActor={handleExitActorFromCar}
                      onUpdateSeatOptions={handleUpdateSeatOptions}
                      onSetManualDoors={handleSetManualDoors}
                      onQuickSpawnCarAndBoard={handleQuickSpawnCarAndBoard}
                      onToggleAircraftFlight={(vehicleActorId, takeoff) => {
                        updateActiveScene((sc) => ({
                          ...sc,
                          actors: sc.actors.map((a) =>
                            a.id === vehicleActorId
                              ? { ...a, action: takeoff ? "soar_glide" : "idle" }
                              : a
                          ),
                        }));
                        showToast(
                          takeoff
                            ? "យន្តហោះកំពុងបញ្ឆេះម៉ាស៊ីន & ហោះឡើងលើមេឃ!"
                            : "យន្តហោះកំពុងចុះចតដោយសុវត្ថិភាព!"
                        );
                      }}
                    />

                    <Story3DActorNavPanel
                      navigation={selectedActor.navigation}
                      isVehicle={isStory3DVehicleCharacterId(selectedActor.characterId)}
                      actorCount={activeScene.actors.length}
                      facingYaw={selectedActor.facingYaw}
                      socialLife={Boolean(activeScene.socialLife)}
                      socialOnCount={socialOnCount}
                      totalScenesCount={totalScenesCount}
                      onSetAllScenesSocialLife={handleSetAllScenesSocialLife}
                      promptWorkflowSync={activeScene.promptWorkflowSync !== false}
                      onTogglePromptWorkflowSync={() => {
                        const nextVal = !(activeScene.promptWorkflowSync !== false);
                        updateActiveScene((sc) => ({ ...sc, promptWorkflowSync: nextVal }));
                        showToast(
                          nextVal
                            ? "បានបើក Prompt Rules 1–3 · n8n ស្វ័យប្រវត្តិលើតួអង្គឆ្លាតវៃ!"
                            : "បានបិទការចាក់សោ Rules 1–3 ស្វ័យប្រវត្តិ"
                        );
                      }}
                      onOpenPromptAssembler={() => setPromptAssemblerOpen(true)}
                      onChangeFacingYaw={(yaw) =>
                        updateSelectedActor((a) => ({ ...a, facingYaw: yaw }))
                      }
                      onToggleSocialLife={() => {
                        const nextVal = !activeScene.socialLife;
                        updateActiveScene((sc) => ({
                          ...sc,
                          socialLife: nextVal,
                          autoLife: nextVal ? sc.autoLife : false,
                        }));
                        if (!nextVal) {
                          viewportRef.current?.resetNavigation();
                        }
                        showToast(
                          nextVal
                            ? "បានបើកជីវិតសង្គម៖ តួអង្គដើរទៅសួរនាំ និយាយរកគ្នា & ធ្វើសកម្មភាពដូចមនុស្សពិត!"
                            : "បានបិទជីវិតសង្គម & ត្រឡប់ទៅទីតាំងដើម"
                        );
                      }}
                      onChange={(nextNav) =>
                        updateSelectedActor((a) => ({ ...a, navigation: nextNav }))
                      }
                      onApplyAll={(nextNav) => {
                        updateActiveScene((sc) => ({
                          ...sc,
                          actors: sc.actors.map((a) => ({
                            ...a,
                            navigation: nextNav ? { ...nextNav } : undefined,
                          })),
                        }));
                        showToast(
                          nextNav
                            ? `បានបើកចលនា & ចៀសវត្ថុលើ ${activeScene.actors.length} តួអង្គ!`
                            : "បានបិទចលនាដើរលើតួអង្គទាំងអស់"
                        );
                      }}
                      onResetPositions={() => {
                        viewportRef.current?.resetNavigation();
                        showToast("បានត្រឡប់តួអង្គ & ឡានទៅទីតាំងដើម!");
                      }}
                    />
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    មិនទាន់មានតួអង្គក្នុងឈុតនេះទេ។ ចុច «បន្ថែម» ដើម្បីដាក់តួអង្គ។
                  </p>
                )}
              </>
            )}

            {inspectorTab === "props" && activeScene && (
              <Story3DPropsPanel
                propsList={activeScene.props ?? []}
                selectedPropId={selectedPropId}
                onSelectProp={setSelectedPropId}
                onAddProp={handleAddProp}
                onAddEntity={(id) => handleAddActor(id, true)}
                onDuplicateProp={handleDuplicateProp}
                onUpdateProp={handleUpdateProp}
                onRemoveProp={handleRemoveProp}
                onClearProps={handleClearProps}
                onToggleLockAllProps={handleToggleLockAllProps}
                onOpenFenceDraw={handleOpenFenceDraw}
                onAddKhmerMusicEnsemble={handleAddKhmerMusicEnsemble}
                activeSceneMissingCount={activeSceneMissingPropTypes.length}
                totalProjectMissingCount={projectPropAnalysis.totalMissingCount}
                scenesWithMissingCount={projectPropAnalysis.scenesWithMissingCount}
                onAutoPlaceSceneMissing={handleAutoPlaceActiveSceneMissing}
                onAutoPlaceAllScenesMissing={handleAutoPlaceAllScenesMissingFromPropsPanel}
                onPickFruit={(propId) => {
                  const target = (activeScene.props ?? []).find((p) => p.id === propId);
                  const spec = target ? getFruitTreeSpec(target.propType) : null;
                  const started = viewportRef.current?.triggerPickFruit(propId);
                  if (started) {
                    showToast(`តួអង្គកំពុងដើរទៅបេះ${spec?.fruitNameKm ?? "ផ្លែឈើ"}ញ៉ាំ!`);
                  } else {
                    showToast("សូមដាក់តួអង្គយ៉ាងហោចណាស់ ១ នាក់ក្នុងឈុត ដើម្បីបេះផ្លែញ៉ាំ!");
                  }
                }}
                onRegrowFruit={(propId) => {
                  viewportRef.current?.regrowAllFruits(propId);
                  showToast("បានដាំផ្លែឈើឡើងវិញពេញដើម!");
                }}
                onBuyAtShop={(propId) => {
                  const target = (activeScene.props ?? []).find((p) => p.id === propId);
                  const spec = target ? getShopSpec(target.propType) : null;
                  const started = viewportRef.current?.triggerShopBuy(propId);
                  if (started) {
                    showToast(`តួអង្គកំពុងដើរទៅទិញ${spec?.itemNameKm ?? "ឥវ៉ាន់"}!`);
                  } else {
                    showToast("សូមដាក់តួអង្គយ៉ាងហោចណាស់ ១ នាក់ក្នុងឈុត ដើម្បីចូលទិញឥវ៉ាន់!");
                  }
                }}
                onSellAtShop={(propId) => {
                  const target = (activeScene.props ?? []).find((p) => p.id === propId);
                  const label = target?.labelKm ?? "ហាង";
                  const started = viewportRef.current?.triggerShopSell(propId);
                  if (started) {
                    showToast(`តួអង្គកំពុងដើរទៅលក់ដូរនៅ ${label}!`);
                  } else {
                    showToast("សូមដាក់តួអង្គយ៉ាងហោចណាស់ ១ នាក់ក្នុងឈុត ដើម្បីលក់ដូរ!");
                  }
                }}
                onVisitHouse={(propId) => {
                  const target = (activeScene.props ?? []).find((p) => p.id === propId);
                  const spec = target ? getHouseSpec(target.propType) : null;
                  const label = target?.labelKm ?? "ផ្ទះ";
                  const started = viewportRef.current?.triggerHouseVisit(propId);
                  if (started) {
                    showToast(
                      spec?.hasFullStairs
                        ? `តួអង្គកំពុងដើរឡើងជណ្តើរចូល ${label}!`
                        : `តួអង្គកំពុងដើរចូល ${label}!`
                    );
                  } else {
                    showToast("សូមដាក់តួអង្គយ៉ាងហោចណាស់ ១ នាក់ក្នុងឈុត ដើម្បីចូលផ្ទះ!");
                  }
                }}
                onCookMeat={(propId) => {
                  const target = (activeScene.props ?? []).find((p) => p.id === propId);
                  const spec = target ? getMeatSpec(target.propType) : null;
                  const started = viewportRef.current?.triggerCookMeat(propId);
                  if (started) {
                    showToast(
                      `តួអង្គកំពុងដើរយក${spec?.rawNameKm ?? "សាច់"}ទៅធ្វើ${spec?.cookedNameKm ?? "ម្ហូប"}ញ៉ាំ!`
                    );
                  } else {
                    showToast("សូមដាក់តួអង្គយ៉ាងហោចណាស់ ១ នាក់ក្នុងឈុត ដើម្បីធ្វើម្ហូបញ៉ាំ!");
                  }
                }}
                onRestockMeat={(propId) => {
                  viewportRef.current?.restockAllMeats(propId);
                  showToast("បានបន្ថែមសាច់លើចានឡើងវិញពេញហើយ!");
                }}
                onDineProp={(propId) => {
                  const target = (activeScene.props ?? []).find((p) => p.id === propId);
                  const spec = target ? getDiningSpec(target.propType) : null;
                  const started = viewportRef.current?.triggerDining(propId);
                  if (started) {
                    showToast(
                      spec?.kind === "chair"
                        ? `តួអង្គកំពុងដើរទៅអង្គុយ${spec.itemNameKm}!`
                        : spec?.isDrink
                          ? `តួអង្គកំពុងដើរទៅផឹក${spec.itemNameKm}!`
                          : `តួអង្គកំពុងដើរទៅញ៉ាំ${spec?.itemNameKm ?? "អាហារ"}!`
                    );
                  } else {
                    showToast("សូមដាក់តួអង្គយ៉ាងហោចណាស់ ១ នាក់ក្នុងឈុត ដើម្បីអង្គុយញ៉ាំ/ផឹក!");
                  }
                }}
                onRestockDining={(propId) => {
                  viewportRef.current?.restockAllDining(propId);
                  showToast("បានបន្ថែមម្ហូប បាយ និងភេសជ្ជៈឡើងវិញពេញហើយ!");
                }}
              />
            )}

            {inspectorTab === "audio" && activeScene && (
              <>
                {/* ApsaraVox Dialogue Audio Mix + Batch Generation */}
                <div
                  data-testid="story3d-dialogue-mix-card"
                  className="p-2.5 rounded-lg bg-[#0B0E14] border border-amber-300/25 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Mic className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      <span className="text-[11px] font-semibold text-amber-200 truncate">
                        សំឡេងសន្ទនា · {displayEngineLabel}
                      </span>
                    </div>
                    <span className="text-[9.5px] font-mono text-emerald-200 shrink-0">
                      {readyVoiceCount}/{dialogueSceneCount} ឈុត
                    </span>
                  </div>

                  <Story3DVoiceEnginePanel
                    activeEngine={currentEngine}
                    onChangeEngine={handleSelectEngine}
                    neuralGenderMode={neuralGenderMode}
                    onChangeNeuralGenderMode={onChangeNeuralGenderMode}
                    neuralSteadyStyle={neuralSteadyStyle}
                    onToggleNeuralSteadyStyle={onToggleNeuralSteadyStyle}
                    geminiTtsModel={geminiTtsModel}
                    onChangeGeminiTtsModel={onChangeGeminiTtsModel}
                    mmsTtsReady={mmsTtsReady}
                    mmsTtsLoading={mmsTtsLoading}
                    onWarmMmsTts={onWarmMmsTts}
                    khmerTtsV3Ready={khmerTtsV3Ready}
                    khmerTtsV3Loading={khmerTtsV3Loading}
                    onWarmKhmerTtsV3={onWarmKhmerTtsV3}
                    voxCpm2Connected={voxCpm2Connected}
                    isSyncingVoxCpm2={isSyncingVoxCpm2}
                    onSyncVoxCpm2={onSyncVoxCpm2}
                    speakerGender={buildStory3DDialogueCue(activeScene, activeSceneIndex, 0, voices, clipsByScene[activeScene.id]).speakerGender}
                    speakerName={buildStory3DDialogueCue(activeScene, activeSceneIndex, 0, voices, clipsByScene[activeScene.id]).speakerName}
                    testingNeuralVoice={testingNeuralVoice}
                    onTestNeuralVoice={handleTestNeuralVoice}
                  />

                  <div className="flex items-center gap-2">
                    <label className="flex-1 text-[10px] text-slate-400">
                      សំឡេងនិយាយ:{" "}
                      <span className="font-mono text-emerald-200">
                        {Math.round(clampDialogueVolume(activeScene.dialogueVolume, 1) * 100)}%
                      </span>
                      <input
                        type="range"
                        aria-label="កម្រិតសំឡេងសន្ទនា ApsaraVox"
                        min={0}
                        max={1}
                        step={0.01}
                        value={clampDialogueVolume(activeScene.dialogueVolume, 1)}
                        onChange={(e) =>
                          updateActiveScene((sc) => ({
                            ...sc,
                            dialogueVolume: Number(e.target.value),
                          }))
                        }
                        className="w-full accent-emerald-400 mt-0.5 cursor-pointer"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[10px] text-slate-300 shrink-0 cursor-pointer pt-2.5">
                      <input
                        type="checkbox"
                        data-testid="story3d-autoduck-toggle"
                        checked={activeScene.autoDuckBgm ?? true}
                        onChange={(e) =>
                          updateActiveScene((sc) => ({
                            ...sc,
                            autoDuckBgm: e.target.checked,
                          }))
                        }
                        className="w-3.5 h-3.5 accent-amber-400 cursor-pointer"
                      />
                      <span>Auto-Duck</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5">
                    <button
                      type="button"
                      data-testid="story3d-gen-all-voices"
                      disabled={isBatchVoiceBusy || dialogueSceneCount === 0}
                      onClick={() => void handleSynthesizeAllVoices()}
                      className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded-md bg-gradient-to-r from-amber-500 to-orange-500 text-[#120d06] text-[11px] font-semibold hover:brightness-110 disabled:opacity-50 cursor-pointer"
                    >
                      {isBatchVoiceBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Zap className="w-3.5 h-3.5" />
                      )}
                      <span className="truncate">
                        {isBatchVoiceBusy
                          ? "កំពុងបង្កើតសំឡេង..."
                          : `បង្កើតសំឡេងទាំងអស់ (${getStory3DEngineShortLabel(currentEngine)})`}
                      </span>
                    </button>

                    {onSyncToStudio && (
                      <button
                        type="button"
                        data-testid="story3d-send-to-studio"
                        onClick={handleSendStoryToStudio}
                        className="inline-flex items-center justify-center gap-1.5 w-full py-1.5 rounded-md bg-white/[0.05] hover:bg-sky-500/15 border border-white/10 hover:border-sky-400/40 text-[10.5px] font-medium text-sky-200 transition cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        <span>បញ្ជូនទៅ Studio Timeline</span>
                      </button>
                    )}
                  </div>
                </div>

                <Story3DBgmMixer
                  audio={activeScene.bgm}
                  sceneDurationSec={activeScene.durationSec}
                  previewingTrackId={previewingTrackId}
                  onChangeAudio={handleChangeSceneAudio}
                  onTogglePreview={handleTogglePreviewTrack}
                  onApplyMixToAll={handleApplyMixToAll}
                />
              </>
            )}
          </div>
        </aside>
          </div>
        )}
      </div>

      <Story3DProjectIOModal
        open={projectIOModal.open}
        initialTab={projectIOModal.tab}
        project={project}
        activeSceneIndex={activeSceneIndex}
        onClose={handleCloseProjectIO}
        onExportDownloaded={handleExportDownloaded}
        onExportCopied={handleExportCopied}
        onApplyImport={handleApplyProjectImport}
      />

      <Story3DWebmExportModal
        open={webmModalOpen}
        projectTitleKm={project.titleKm}
        sceneCount={project.scenes.length}
        activeSceneIndex={activeSceneIndex}
        activeSceneTitleKm={activeScene?.titleKm ?? ""}
        activeSceneDurationSec={activeScene?.durationSec ?? 10}
        totalDurationSec={totalDuration}
        defaultSubtitles={showSubtitles}
        initialConfig={webmConfig}
        onClose={() => setWebmModalOpen(false)}
        onStartExport={handleStartWebmExport}
      />

      <StoryAiGeneratorModal
        open={aiStoryOpen}
        onClose={() => setAiStoryOpen(false)}
        onImportProject={handleApplyProjectImport}
        onSendToScanner={(markdown, filename) => {
          setScannerPrefill({ text: markdown, filename });
          setStoryScannerOpen(true);
        }}
      />

      <StoryScriptScannerModal
        open={storyScannerOpen}
        initialScriptText={scannerPrefill?.text}
        initialFilename={scannerPrefill?.filename}
        onClose={() => setStoryScannerOpen(false)}
        onImportProject={handleApplyProjectImport}
      />

      <Story3DSiteExtractorModal
        open={siteExtractorOpen}
        existingSceneProps={activeScene?.props ?? []}
        onClose={() => setSiteExtractorOpen(false)}
        onNotify={(text, kind) => showToast(text, kind)}
        onApplyToScene={(extractedProps, _masterPrompt, siteMode, applyMode, clearBackgroundToEmpty) => {
          if (!activeScene) return;
          const preservedLockedCount =
            applyMode === "new" ? filterLockedSceneProps(activeScene.props ?? []).length : 0;
          updateActiveScene((sc) => {
            if (applyMode === "new") {
              const keptLocked = filterLockedSceneProps(sc.props ?? []);
              const lockedIds = new Set(keptLocked.map((p) => p.id));
              const lockedTypeCoords = new Set(
                keptLocked.map((p) => `${p.propType}:${p.x.toFixed(1)}:${p.z.toFixed(1)}`)
              );
              const nextProps =
                keptLocked.length > 0
                  ? [
                      ...keptLocked,
                      ...extractedProps.filter(
                        (p) =>
                          !lockedIds.has(p.id) &&
                          !lockedTypeCoords.has(`${p.propType}:${p.x.toFixed(1)}:${p.z.toFixed(1)}`)
                      ),
                    ]
                  : extractedProps;
              return {
                ...sc,
                ...(clearBackgroundToEmpty ? { backgroundId: "studio_night" as Story3DBackgroundId } : {}),
                props: nextProps,
              };
            }
            const existing = sc.props ?? [];
            const existingIds = new Set(existing.map((p) => p.id));
            const existingTypeCoords = new Set(
              existing.map((p) => `${p.propType}:${p.x.toFixed(1)}:${p.z.toFixed(1)}`)
            );
            const merged = [
              ...existing,
              ...extractedProps.filter(
                (p) =>
                  !existingIds.has(p.id) &&
                  !existingTypeCoords.has(`${p.propType}:${p.x.toFixed(1)}:${p.z.toFixed(1)}`)
              ),
            ];
            return { ...sc, props: merged };
          });
          setInspectorTab("props");
          showToast(
            applyMode === "new"
              ? preservedLockedCount > 0
                ? `បានបង្កើតផ្លង់ថ្មី (${extractedProps.length} វត្ថុ · រក្សាទុក ${preservedLockedCount} វត្ថុជាប់សោ)`
                : clearBackgroundToEmpty
                  ? `បានសម្អាតឆាកចាស់ & បង្កើតផ្លង់ថ្មី (${extractedProps.length} វត្ថុ · ${siteMode}) លើដីទំនេរស្អាត!`
                  : `បានបង្កើតផ្លង់ថ្មី (${extractedProps.length} វត្ថុ · ${siteMode}) ដាក់ចូលឈុត 3D!`
              : `បានបន្ថែមវត្ថុពីផ្លង់ថ្មីលើឈុត 3D ចាស់ (${siteMode})!`
          );
        }}
      />

      <PromptAssemblerModal
        open={promptAssemblerOpen}
        onClose={() => setPromptAssemblerOpen(false)}
        initialTab="live"
        socialLifeEnabled={Boolean(activeScene?.socialLife)}
        promptWorkflowSync={activeScene ? activeScene.promptWorkflowSync !== false : true}
        onEnableSocialAndRules={() => {
          updateActiveScene((sc) => ({
            ...sc,
            socialLife: true,
            promptWorkflowSync: true,
          }));
        }}
        onTogglePromptWorkflowSync={() => {
          updateActiveScene((sc) => ({
            ...sc,
            promptWorkflowSync: !(sc.promptWorkflowSync !== false),
          }));
        }}
        getLiveActors={() => {
          if (!activeScene) return [];
          const bg = STORY3D_BACKGROUND_CATALOG[activeScene.backgroundId];
          const liveMap = viewportRef.current?.getLiveSocialSnapshots() ?? {};
          return activeScene.actors.map((a) => {
            const meta = getStory3DCharacterMeta(a.characterId);
            const brain = getCharacterBrainProfile(a.characterId);
            const kind: "vehicle" | "wildlife" | "doll" = isStory3DVehicleCharacterId(a.characterId)
              ? "vehicle"
              : isStory3DWildlifeCharacterId(a.characterId)
              ? "wildlife"
              : "doll";
            const rt = liveMap[a.id];
            const emoKey = normalizeDollEmotion(
              (rt?.currentEmotion as DollEmotion | undefined) ??
                (kind === "vehicle" ? brain.defaultEmotion : a.emotion)
            );
            const emoMeta = DOLL_EMOTION_CATALOG[emoKey];
            const partnerActor = rt?.partnerId
              ? activeScene.actors.find((x) => x.id === rt.partnerId)
              : null;
            return {
              id: a.id,
              characterId: a.characterId,
              nameKm: meta.nameKm,
              kind: rt?.kind ?? kind,
              brainArchetypeKm: rt?.brainArchetypeKm ?? brain.archetypeKm,
              phase: rt?.phase ?? (a.isSpeaking ? "chat_speak" : "idle_look"),
              currentEmotion: emoKey,
              emotionLabelKm: emoMeta?.labelKm,
              emotionPromptEn: emoMeta?.promptEn,
              partnerId: rt?.partnerId ?? null,
              partnerNameKm: partnerActor
                ? getStory3DCharacterMeta(partnerActor.characterId).nameKm
                : null,
              intentLabelKm: rt?.intentLabelKm ?? brain.archetypeKm,
              chatLineKm: rt?.chatLineKm || (a.isSpeaking ? activeScene.subtitleText : ""),
              soloActivity: rt?.soloActivity,
              greetStyle: rt?.greetStyle ?? brain.preferredGreetStyle,
              paceMode: rt?.paceMode ?? brain.preferredPace,
              moveSpeed: rt?.moveSpeed,
              talkAmount: rt?.talkAmount,
              listenNod: rt?.listenNod,
              waveAmount: rt?.waveAmount,
              sampeahAmount: rt?.sampeahAmount,
              bowAmount: rt?.bowAmount,
              thinkAmount: rt?.thinkAmount,
              stretchAmount: rt?.stretchAmount,
              cheerAmount: rt?.cheerAmount,
              breathInAmount: rt?.breathInAmount,
              preContactAmount: rt?.preContactAmount,
              avoidingObstacleLabelKm: rt?.avoidingObstacleLabelKm ?? null,
              terrainKind: rt?.terrainKind ?? "ground",
              waterReactTimer: rt?.waterReactTimer ?? 0,
              activeUrgeEn: rt?.activeUrgeEn,
              promptSyncActive:
                rt?.promptSyncActive ?? activeScene.promptWorkflowSync !== false,
              backgroundId: activeScene.backgroundId,
              backgroundLabelKm: bg?.labelKm ?? activeScene.backgroundId,
              backgroundPromptHint: bg?.promptSettingEn ?? "",
              cameraPreset: activeScene.cameraPreset,
              cameraFraming: activeScene.cameraFraming,
            };
          });
        }}
        activeSceneSnapshot={
          activeScene
            ? (() => {
                const bg = STORY3D_BACKGROUND_CATALOG[activeScene.backgroundId];
                const lead =
                  activeScene.actors.find((a) => a.isSpeaking) ?? activeScene.actors[0];
                const leadMeta = lead ? getStory3DCharacterMeta(lead.characterId) : null;
                const leadEmo = lead
                  ? DOLL_EMOTION_CATALOG[normalizeDollEmotion(lead.emotion)]
                  : null;
                const leadAct = lead ? STORY3D_ACTION_CATALOG[lead.action] : null;
                const other = lead
                  ? activeScene.actors.find((a) => a.id !== lead.id)
                  : null;
                return {
                  id: activeScene.id,
                  titleKm: activeScene.titleKm,
                  backgroundId: activeScene.backgroundId,
                  backgroundLabelKm: bg?.labelKm ?? activeScene.backgroundId,
                  backgroundPromptHint: bg?.promptSettingEn ?? "",
                  cameraPreset: activeScene.cameraPreset,
                  cameraFraming: activeScene.cameraFraming,
                  subtitleText: activeScene.subtitleText,
                  speakerName: leadMeta?.nameKm,
                  speakerEmotion: lead?.emotion,
                  speakerEmotionPrompt: leadEmo?.promptEn,
                  speakerAction: lead?.action,
                  speakerActionPrompt: leadAct?.promptEn,
                  targetLabel: other
                    ? getStory3DCharacterMeta(other.characterId).nameKm
                    : undefined,
                };
              })()
            : null
        }
        onNotify={(kind, text) => showToast(text, kind)}
      />

      <KhmerLiteracyGuideModal
        isOpen={showLiteracyGuide}
        onClose={() => setShowLiteracyGuide(false)}
        onInsertSubtitle={(text) => {
          setShowSubtitles(true);
          updateActiveScene((sc) => ({
            ...sc,
            subtitleText: text,
          }));
          showToast("បានដាក់ចូលអក្សររត់ឈុត 3D រួចរាល់!");
        }}
        onOpenLiteracy3DStage={() => {
          updateActiveScene((sc) => ({
            ...sc,
            backgroundId: "kids_playground_khmer_literacy_popup",
          }));
          showToast("បានបើកឆាក «សួនកុមារ & អក្សរសាស្ត្រខ្មែរ (លោតម្តង១)»!");
        }}
        onLoadPipelineProject={(nextProj, autoSynthesize) => {
          pendingAutoVoiceRef.current = autoSynthesize ? nextProj.updatedAt : null;
          setProject(nextProj);
          setPositionHistory({});
          setCurrentTimeSec(0);
          setIsPlaying(false);
          setPreviewingTrackId(null);
          setFreeOrbit(false);
          setShowSubtitles(true);
          setSelectedActorId(
            nextProj.scenes[0]?.actors.find((a) => a.isSpeaking)?.id ??
              nextProj.scenes[0]?.actors[0]?.id ??
              null
          );
          if (autoSynthesize) {
            showToast(
              onSynthesizeDialogue
                ? `បានផ្ទុក «${nextProj.titleKm}» (${nextProj.scenes.length} ឈុត) — កំពុងបង្កើតសំឡេង TTS...`
                : `បានផ្ទុក «${nextProj.titleKm}» (${nextProj.scenes.length} ឈុត) — សូមភ្ជាប់ ApsaraVox ដើម្បីបង្កើតសំឡេង`
            );
          } else {
            showToast(`បានផ្ទុក «${nextProj.titleKm}» (${nextProj.scenes.length} ឈុត) រួចរាល់!`);
          }
        }}
        onOpenQuizOverlay={(startIdx = 0) => {
          setQuizOverlay({ open: true, startIdx });
        }}
      />

      <KhmerQuizOverlay
        isOpen={quizOverlay.open}
        initialQuestionIndex={quizOverlay.startIdx}
        countdownSec={5}
        onClose={() => setQuizOverlay((prev) => ({ ...prev, open: false }))}
      />

      <FloatingAssistiveTouch
        activeInspectorTab={isCinemaMode ? cinemaInspectorTab : inspectorTab}
        isPlaying={isPlaying}
        showSubtitles={showSubtitles}
        isCinemaMode={isCinemaMode}
        freeOrbit={freeOrbit}
        snapEnabled={snapEnabled}
        isAudioMuted={globalAudioMuted}
        isRecording={isRecording}
        copiedPrompt={copiedPrompt}
        onAction={handleAssistiveTouchAction}
      />
    </section>
  );
};
