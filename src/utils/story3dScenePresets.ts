import {
  STORY3D_ACTION_CATALOG,
  STORY3D_BACKGROUND_CATALOG,
  STORY3D_CAMERA_CATALOG,
  STORY3D_CAMERA_FRAMING_CATALOG,
  STORY3D_REACTION_ARC_CATALOG,
  normalizeStageLighting,
  type Story3DActor,
  type Story3DBackgroundId,
  type Story3DCameraFraming,
  type Story3DCameraPreset,
  type Story3DLightingSettings,
  type Story3DScene,
} from "./story3dState.ts";
import {
  normalizeCameraFocusTarget,
  normalizeDofSettings,
  normalizeOrbitSettings,
  type Story3DCameraFocusTarget,
  type Story3DDofSettings,
  type Story3DOrbitSettings,
} from "./story3dCamera.ts";
import type { Story3DDialogueCameraSettings } from "./story3dDialogueCamera.ts";
import { normalizeStageWeather, type Story3DWeatherSettings } from "./story3dWeather.ts";
import { normalizeStory3DSceneProps, type Story3DSceneProp } from "./story3dSceneProps.ts";
import { isValidDollEmotion, normalizeDollEmotion } from "./roamingDollState.ts";
import { isValidStory3DCharacterId } from "./story3dWildlife.ts";
import { normalizeSeatAssignment } from "./story3dCarBoarding.ts";

export const STORY3D_CUSTOM_PRESETS_STORAGE_KEY = "apsara_story3d_custom_presets_v1";
export const STORY3D_CUSTOM_PRESET_FORMAT = "apsara-story3d-scene-preset" as const;
export const STORY3D_CUSTOM_PRESET_VERSION = 1 as const;
export const STORY3D_MAX_CUSTOM_PRESETS = 40;

export interface LiveActorTransform {
  x: number;
  z: number;
  facingYaw: number;
}

export interface Story3DCustomScenePreset {
  format: typeof STORY3D_CUSTOM_PRESET_FORMAT;
  version: typeof STORY3D_CUSTOM_PRESET_VERSION;
  id: string;
  name: string;
  savedAt: string;
  backgroundId: Story3DBackgroundId;
  cameraPreset: Story3DCameraPreset;
  cameraFraming?: Story3DCameraFraming;
  lighting?: Story3DLightingSettings;
  weather?: Story3DWeatherSettings;
  cameraFocus?: Story3DCameraFocusTarget;
  dof?: Story3DDofSettings;
  orbitSettings?: Story3DOrbitSettings;
  dialogueCamera?: Story3DDialogueCameraSettings;
  socialLife?: boolean;
  autoLife?: boolean;
  props: Story3DSceneProp[];
  actors: Story3DActor[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function roundNum(val: number, digits = 3): number {
  if (!Number.isFinite(val)) return 0;
  const factor = 10 ** digits;
  return Math.round(val * factor) / factor;
}

function cloneActor(
  actor: Story3DActor,
  override?: LiveActorTransform
): Story3DActor {
  const x = override && Number.isFinite(override.x) ? roundNum(override.x, 3) : roundNum(actor.x, 3);
  const z = override && Number.isFinite(override.z) ? roundNum(override.z, 3) : roundNum(actor.z, 3);
  const facingYaw =
    override && Number.isFinite(override.facingYaw)
      ? roundNum(override.facingYaw, 4)
      : roundNum(actor.facingYaw, 4);
  return {
    ...actor,
    x,
    z,
    facingYaw,
    navigation: actor.navigation ? { ...actor.navigation } : undefined,
    seatAssignment: actor.seatAssignment ? { ...actor.seatAssignment } : undefined,
  };
}

function cloneProp(prop: Story3DSceneProp): Story3DSceneProp {
  return { ...prop };
}

/**
 * Creates a clean JSON-serializable snapshot of the current 3D scene arrangement
 * (background, camera, lighting, weather, props) and every character's exact position.
 */
export function buildCustomScenePreset(
  scene: Story3DScene,
  rawName?: string,
  liveTransforms?: Record<string, LiveActorTransform>,
  nowIso: string = new Date().toISOString()
): Story3DCustomScenePreset {
  const trimmedName = rawName?.trim() ?? "";
  const fallbackBase = scene.titleKm?.trim() || "Scene Preset";
  const timeStampLabel = nowIso.slice(11, 16);
  const name = trimmedName || `${fallbackBase} (${timeStampLabel})`;
  const id = `preset-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  return {
    format: STORY3D_CUSTOM_PRESET_FORMAT,
    version: STORY3D_CUSTOM_PRESET_VERSION,
    id,
    name,
    savedAt: nowIso,
    backgroundId: scene.backgroundId,
    cameraPreset: scene.cameraPreset,
    cameraFraming: scene.cameraFraming,
    lighting: scene.lighting ? { ...scene.lighting } : undefined,
    weather: scene.weather ? { ...scene.weather } : undefined,
    cameraFocus: scene.cameraFocus,
    dof: scene.dof ? { ...scene.dof } : undefined,
    orbitSettings: scene.orbitSettings ? { ...scene.orbitSettings } : undefined,
    dialogueCamera: scene.dialogueCamera ? { ...scene.dialogueCamera } : undefined,
    socialLife: scene.socialLife,
    autoLife: scene.autoLife,
    props: normalizeStory3DSceneProps(scene.props).map(cloneProp),
    actors: scene.actors.map((actor) => cloneActor(actor, liveTransforms?.[actor.id])),
  };
}

function parseSinglePreset(raw: unknown): Story3DCustomScenePreset | null {
  if (!isPlainObject(raw)) return null;
  if (raw.format !== undefined && raw.format !== STORY3D_CUSTOM_PRESET_FORMAT) return null;
  if (typeof raw.id !== "string" || !raw.id.trim()) return null;
  if (typeof raw.name !== "string" || !raw.name.trim()) return null;

  const backgroundId: Story3DBackgroundId =
    typeof raw.backgroundId === "string" && raw.backgroundId in STORY3D_BACKGROUND_CATALOG
      ? (raw.backgroundId as Story3DBackgroundId)
      : "angkor_courtyard";

  const cameraPreset: Story3DCameraPreset =
    typeof raw.cameraPreset === "string" && raw.cameraPreset in STORY3D_CAMERA_CATALOG
      ? (raw.cameraPreset as Story3DCameraPreset)
      : "wide";

  const cameraFraming: Story3DCameraFraming | undefined =
    typeof raw.cameraFraming === "string" && raw.cameraFraming in STORY3D_CAMERA_FRAMING_CATALOG
      ? (raw.cameraFraming as Story3DCameraFraming)
      : undefined;

  const rawActors = Array.isArray(raw.actors) ? raw.actors : [];
  const actors: Story3DActor[] = [];
  for (let i = 0; i < rawActors.length; i += 1) {
    const a = rawActors[i];
    if (!isPlainObject(a) || typeof a.characterId !== "string" || !isValidStory3DCharacterId(a.characterId)) {
      continue;
    }
    const id = typeof a.id === "string" && a.id.trim() ? a.id.trim() : `preset-act-${i}`;
    const emotion =
      typeof a.emotion === "string" && isValidDollEmotion(a.emotion)
        ? normalizeDollEmotion(a.emotion)
        : "joy_happy";
    const action =
      typeof a.action === "string" && a.action in STORY3D_ACTION_CATALOG
        ? (a.action as Story3DActor["action"])
        : "idle";
    const reactionArc =
      typeof a.reactionArc === "string" && a.reactionArc in STORY3D_REACTION_ARC_CATALOG
        ? (a.reactionArc as Story3DActor["reactionArc"])
        : "none";
    const emotionStart =
      typeof a.emotionStart === "string" && isValidDollEmotion(a.emotionStart)
        ? normalizeDollEmotion(a.emotionStart)
        : undefined;
    actors.push({
      id,
      characterId: a.characterId,
      x: typeof a.x === "number" && Number.isFinite(a.x) ? roundNum(a.x, 3) : 0,
      z: typeof a.z === "number" && Number.isFinite(a.z) ? roundNum(a.z, 3) : 0,
      facingYaw: typeof a.facingYaw === "number" && Number.isFinite(a.facingYaw) ? roundNum(a.facingYaw, 4) : 0,
      scale: typeof a.scale === "number" && Number.isFinite(a.scale) ? Math.max(0.5, Math.min(2.2, a.scale)) : 1,
      emotion,
      action,
      isSpeaking: Boolean(a.isSpeaking),
      reactionArc,
      emotionStart,
      navigation: isPlainObject(a.navigation)
        ? ({ ...a.navigation } as unknown as Story3DActor["navigation"])
        : undefined,
      seatAssignment: normalizeSeatAssignment(a.seatAssignment as never),
    });
  }

  return {
    format: STORY3D_CUSTOM_PRESET_FORMAT,
    version: STORY3D_CUSTOM_PRESET_VERSION,
    id: raw.id.trim(),
    name: raw.name.trim(),
    savedAt: typeof raw.savedAt === "string" && raw.savedAt.trim() ? raw.savedAt : new Date().toISOString(),
    backgroundId,
    cameraPreset,
    cameraFraming,
    lighting: isPlainObject(raw.lighting)
      ? normalizeStageLighting(raw.lighting as never, backgroundId)
      : undefined,
    weather: isPlainObject(raw.weather)
      ? normalizeStageWeather(raw.weather as never)
      : undefined,
    cameraFocus:
      raw.cameraFocus !== undefined
        ? normalizeCameraFocusTarget(raw.cameraFocus as never)
        : undefined,
    dof: isPlainObject(raw.dof) ? normalizeDofSettings(raw.dof as never) : undefined,
    orbitSettings: isPlainObject(raw.orbitSettings)
      ? normalizeOrbitSettings(raw.orbitSettings as never)
      : undefined,
    dialogueCamera: isPlainObject(raw.dialogueCamera)
      ? ({ ...raw.dialogueCamera } as unknown as Story3DDialogueCameraSettings)
      : undefined,
    socialLife: typeof raw.socialLife === "boolean" ? raw.socialLife : undefined,
    autoLife: typeof raw.autoLife === "boolean" ? raw.autoLife : undefined,
    props: normalizeStory3DSceneProps(Array.isArray(raw.props) ? raw.props : []).map(cloneProp),
    actors,
  };
}

export function loadCustomScenePresets(storage: StorageLike | null = getDefaultStorage()): Story3DCustomScenePreset[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORY3D_CUSTOM_PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out: Story3DCustomScenePreset[] = [];
    for (const item of parsed) {
      const valid = parseSinglePreset(item);
      if (valid) out.push(valid);
    }
    return out;
  } catch {
    return [];
  }
}

export function saveCustomScenePreset(
  preset: Story3DCustomScenePreset,
  storage: StorageLike | null = getDefaultStorage()
): { ok: true; presets: Story3DCustomScenePreset[] } | { ok: false; error: string } {
  if (!storage) {
    return { ok: false, error: "localStorage មិនអាចប្រើប្រាស់បានទេ។" };
  }
  const existing = loadCustomScenePresets(storage);
  const filtered = existing.filter((p) => p.id !== preset.id && p.name !== preset.name);
  const next = [preset, ...filtered].slice(0, STORY3D_MAX_CUSTOM_PRESETS);
  try {
    storage.setItem(STORY3D_CUSTOM_PRESETS_STORAGE_KEY, JSON.stringify(next));
    return { ok: true, presets: next };
  } catch {
    return { ok: false, error: "localStorage ពេញ មិនអាចរក្សាទុក Preset បានទេ។" };
  }
}

export function deleteCustomScenePreset(
  presetId: string,
  storage: StorageLike | null = getDefaultStorage()
): Story3DCustomScenePreset[] {
  const existing = loadCustomScenePresets(storage);
  const next = existing.filter((p) => p.id !== presetId);
  if (storage) {
    try {
      storage.setItem(STORY3D_CUSTOM_PRESETS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors on delete
    }
  }
  return next;
}

export function applyCustomScenePresetToScene(
  scene: Story3DScene,
  preset: Story3DCustomScenePreset
): Story3DScene {
  return {
    ...scene,
    backgroundId: preset.backgroundId,
    cameraPreset: preset.cameraPreset,
    cameraFraming: preset.cameraFraming,
    lighting: preset.lighting ? { ...preset.lighting } : undefined,
    weather: preset.weather ? { ...preset.weather } : undefined,
    cameraFocus: preset.cameraFocus,
    dof: preset.dof ? { ...preset.dof } : undefined,
    orbitSettings: preset.orbitSettings ? { ...preset.orbitSettings } : undefined,
    dialogueCamera: preset.dialogueCamera ? { ...preset.dialogueCamera } : undefined,
    socialLife: preset.socialLife,
    autoLife: preset.autoLife,
    props: preset.props.map(cloneProp),
    actors: preset.actors.map((a) => cloneActor(a)),
  };
}

export function exportCustomScenePresetJson(preset: Story3DCustomScenePreset): string {
  return JSON.stringify(preset, null, 2);
}

export function buildCustomPresetFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001f]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/^[.-]+|[.-]+$/g, "");
  return `${cleaned || "scene-preset"}.preset.json`;
}
