import {
  STORY3D_ACTION_CATALOG,
  STORY3D_BACKGROUND_CATALOG,
  STORY3D_CAMERA_CATALOG,
  STORY3D_CAMERA_FRAMING_CATALOG,
  STORY3D_REACTION_ARC_CATALOG,
  computeStoryTotalDuration,
  normalizeStageLighting,
  type Story3DActor,
  type Story3DBackgroundId,
  type Story3DCameraPreset,
  type Story3DProject,
  type Story3DScene,
} from "./story3dState.ts";
import {
  DOLL_EMOTION_CATALOG,
  isValidDollEmotion,
  normalizeDollEmotion,
} from "./roamingDollState.ts";
import { isValidStory3DCharacterId } from "./story3dWildlife.ts";
import { normalizeSceneAudio } from "./story3dAudio.ts";
import { cleanSpokenDialogueText } from "./story3dDialogueAudio.ts";
import {
  normalizeCameraFocusTarget,
  normalizeDofSettings,
  normalizeOrbitSettings,
} from "./story3dCamera.ts";
import { isWeatherActive, normalizeStageWeather } from "./story3dWeather.ts";

export const STORY3D_JSON_FORMAT = "apsara-story3d-project" as const;
export const STORY3D_JSON_VERSION = 1 as const;
export const STORY3D_MAX_IMPORT_BYTES = 5 * 1024 * 1024;

export type Story3DExportScope = "project" | "scene";
export type Story3DImportMode = "replace" | "append";

export interface Story3DExportEnvelope extends Story3DProject {
  format: typeof STORY3D_JSON_FORMAT;
  exportedAt: string;
  scope: Story3DExportScope;
  sceneCount: number;
  totalDurationSec: number;
}

export interface Story3DImportSummary {
  titleKm: string;
  sceneCount: number;
  totalActors: number;
  totalDurationSec: number;
  backgrounds: Story3DBackgroundId[];
  sceneTitles: string[];
  exportedAt?: string;
  hasLighting: boolean;
  hasWeather: boolean;
  hasDof: boolean;
  hasBgm: boolean;
  isNativeEnvelope: boolean;
}

export type Story3DImportResult =
  | {
      ok: true;
      project: Story3DProject;
      warnings: string[];
      summary: Story3DImportSummary;
    }
  | {
      ok: false;
      error: string;
    };

function makeUniqueId(prefix: string, used: Set<string>): string {
  let candidate = `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  while (used.has(candidate)) {
    candidate = `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
  }
  used.add(candidate);
  return candidate;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Sanitizes a Khmer/Unicode project title into a safe downloadable `.json` filename.
 */
export function buildStory3DExportFilename(
  titleKm: string,
  scope: Story3DExportScope = "project",
  sceneIndex?: number
): string {
  const cleaned = titleKm
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001f]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/^[.-]+|[.-]+$/g, "");
  const base = cleaned || "story-3d";
  if (scope === "scene") {
    const num = typeof sceneIndex === "number" && Number.isFinite(sceneIndex) && sceneIndex >= 0
      ? Math.floor(sceneIndex) + 1
      : 1;
    return `${base}-scene-${num}.story3d.json`;
  }
  return `${base}.story3d.json`;
}

/**
 * Formats byte length concisely for UI display.
 */
export function formatJsonByteSize(bytes: number): string {
  const safe = Math.max(0, Number.isFinite(bytes) ? bytes : 0);
  if (safe < 1024) return `${safe} B`;
  if (safe < 1024 * 1024) return `${(safe / 1024).toFixed(1)} KB`;
  return `${(safe / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Computes UTF-8 byte length for a JSON string without assuming Node Buffer exists in browsers.
 */
export function getUtf8ByteLength(text: string): number {
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(text).length;
  }
  return text.length;
}

/**
 * Serializes a full Story3D project or single active scene into a backward-compatible JSON envelope.
 */
export function exportStory3DProjectEnvelope(
  project: Story3DProject,
  options?: { scope?: Story3DExportScope; sceneIndex?: number }
): string {
  const scope: Story3DExportScope = options?.scope ?? "project";
  const nowIso = new Date().toISOString();

  let targetScenes: Story3DScene[] = project.scenes;
  let exportTitle = project.titleKm;

  if (scope === "scene") {
    const idx =
      typeof options?.sceneIndex === "number" &&
      options.sceneIndex >= 0 &&
      options.sceneIndex < project.scenes.length
        ? Math.floor(options.sceneIndex)
        : 0;
    const picked = project.scenes[idx];
    if (picked) {
      targetScenes = [picked];
      exportTitle = picked.titleKm?.trim()
        ? `${project.titleKm} - ${picked.titleKm}`
        : project.titleKm;
    }
  }

  const envelope: Story3DExportEnvelope = {
    format: STORY3D_JSON_FORMAT,
    version: STORY3D_JSON_VERSION,
    titleKm: exportTitle,
    updatedAt: nowIso,
    exportedAt: nowIso,
    scope,
    lockConsistency: project.lockConsistency,
    sceneCount: targetScenes.length,
    totalDurationSec: Number(computeStoryTotalDuration(targetScenes).toFixed(2)),
    scenes: targetScenes,
  };

  return JSON.stringify(envelope, null, 2);
}

function hasRecognizableSceneField(raw: Record<string, unknown>): boolean {
  return (
    Array.isArray(raw.actors) ||
    typeof raw.backgroundId === "string" ||
    typeof raw.cameraPreset === "string" ||
    typeof raw.titleKm === "string" ||
    typeof raw.subtitleText === "string" ||
    typeof raw.durationSec === "number"
  );
}

/**
 * Validates and parses a JSON string into a normalized Story3DProject with warnings and preview summary.
 */
export function validateAndParseStory3DImport(raw: string): Story3DImportResult {
  if (typeof raw !== "string" || !raw.trim()) {
    return { ok: false, error: "ទិន្នន័យ JSON ទទេ មិនមានអត្ថបទសម្រាប់នាំចូលទេ។" };
  }

  if (getUtf8ByteLength(raw) > STORY3D_MAX_IMPORT_BYTES) {
    return { ok: false, error: "ទំហំឯកសារ JSON ធំពេក (អតិបរមា 5 MB)។" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "ទម្រង់ JSON មិនត្រឹមត្រូវទេ (Syntax error)។" };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: "ឯកសារ JSON ត្រូវតែជា Object នៃគម្រោង Story 3D។" };
  }

  const isNativeEnvelope = parsed.format === STORY3D_JSON_FORMAT;
  if (typeof parsed.format === "string" && parsed.format !== STORY3D_JSON_FORMAT) {
    return {
      ok: false,
      error: `ទម្រង់ឯកសារ "${parsed.format}" មិនត្រូវគ្នានឹង Story 3D Studio ទេ។`,
    };
  }

  if (
    parsed.version !== undefined &&
    (typeof parsed.version !== "number" || !Number.isFinite(parsed.version) || parsed.version > STORY3D_JSON_VERSION || parsed.version < 1)
  ) {
    return {
      ok: false,
      error: `ជំនាន់ឯកសារ (version ${String(parsed.version)}) មិនទាន់ត្រូវបានគាំទ្រទេ។`,
    };
  }

  if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
    return { ok: false, error: "រកមិនឃើញបញ្ជីឈុតរឿង (scenes) នៅក្នុងឯកសារ JSON ទេ។" };
  }

  const warnings: string[] = [];
  const validScenes: Story3DScene[] = [];
  const usedSceneIds = new Set<string>();
  const usedActorIds = new Set<string>();
  let skippedScenes = 0;
  let skippedActors = 0;
  let fallbackBackgrounds = 0;
  let fallbackCameras = 0;

  for (let i = 0; i < parsed.scenes.length; i += 1) {
    const rawScene = parsed.scenes[i];
    if (!isPlainObject(rawScene) || !hasRecognizableSceneField(rawScene)) {
      skippedScenes += 1;
      continue;
    }

    let bgId: Story3DBackgroundId = "angkor_courtyard";
    if (typeof rawScene.backgroundId === "string" && rawScene.backgroundId in STORY3D_BACKGROUND_CATALOG) {
      bgId = rawScene.backgroundId as Story3DBackgroundId;
    } else if (rawScene.backgroundId !== undefined) {
      fallbackBackgrounds += 1;
    }

    let camId: Story3DCameraPreset = "wide";
    if (typeof rawScene.cameraPreset === "string" && rawScene.cameraPreset in STORY3D_CAMERA_CATALOG) {
      camId = rawScene.cameraPreset as Story3DCameraPreset;
    } else if (rawScene.cameraPreset !== undefined) {
      fallbackCameras += 1;
    }

    const rawActors = Array.isArray(rawScene.actors) ? rawScene.actors : [];
    const actors: Story3DActor[] = [];
    for (let j = 0; j < rawActors.length; j += 1) {
      const a = rawActors[j];
      if (!isPlainObject(a) || typeof a.characterId !== "string" || !isValidStory3DCharacterId(a.characterId)) {
        skippedActors += 1;
        continue;
      }

      const rawActorId = typeof a.id === "string" && a.id.trim() ? a.id.trim() : "";
      const actorId = rawActorId && !usedActorIds.has(rawActorId)
        ? (usedActorIds.add(rawActorId), rawActorId)
        : makeUniqueId(`act${i}-${j}`, usedActorIds);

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
        id: actorId,
        characterId: a.characterId,
        x: typeof a.x === "number" && Number.isFinite(a.x) ? Math.max(-3.2, Math.min(3.2, a.x)) : 0,
        z: typeof a.z === "number" && Number.isFinite(a.z) ? Math.max(-1.6, Math.min(1.6, a.z)) : 0,
        facingYaw: typeof a.facingYaw === "number" && Number.isFinite(a.facingYaw) ? a.facingYaw : 0,
        scale: typeof a.scale === "number" && Number.isFinite(a.scale) ? Math.max(0.65, Math.min(1.4, a.scale)) : 1,
        emotion,
        action,
        isSpeaking: Boolean(a.isSpeaking),
        reactionArc,
        emotionStart,
      });
    }

    const rawSceneId = typeof rawScene.id === "string" && rawScene.id.trim() ? rawScene.id.trim() : "";
    const sceneId = rawSceneId && !usedSceneIds.has(rawSceneId)
      ? (usedSceneIds.add(rawSceneId), rawSceneId)
      : makeUniqueId(`scene-${i + 1}`, usedSceneIds);

    validScenes.push({
      id: sceneId,
      titleKm:
        typeof rawScene.titleKm === "string" && rawScene.titleKm.trim()
          ? rawScene.titleKm.trim()
          : `ឈុតទី ${validScenes.length + 1}`,
      durationSec:
        typeof rawScene.durationSec === "number" && Number.isFinite(rawScene.durationSec)
          ? Math.max(1, Math.min(30, rawScene.durationSec))
          : 5,
      backgroundId: bgId,
      cameraPreset: camId,
      cameraFraming:
        typeof rawScene.cameraFraming === "string" &&
        rawScene.cameraFraming in STORY3D_CAMERA_FRAMING_CATALOG
          ? (rawScene.cameraFraming as Story3DScene["cameraFraming"])
          : "auto",
      subtitleText:
        typeof rawScene.subtitleText === "string"
          ? cleanSpokenDialogueText(rawScene.subtitleText)
          : "",
      bgm: isPlainObject(rawScene.bgm) ? normalizeSceneAudio(rawScene.bgm as never) : undefined,
      dialogueVoiceId:
        typeof rawScene.dialogueVoiceId === "string" && rawScene.dialogueVoiceId.trim()
          ? rawScene.dialogueVoiceId.trim()
          : undefined,
      dialogueVolume:
        typeof rawScene.dialogueVolume === "number" && Number.isFinite(rawScene.dialogueVolume)
          ? Math.max(0, Math.min(1, Number(rawScene.dialogueVolume.toFixed(2))))
          : undefined,
      autoDuckBgm: typeof rawScene.autoDuckBgm === "boolean" ? rawScene.autoDuckBgm : undefined,
      useEmotionLocationPrompt:
        typeof rawScene.useEmotionLocationPrompt === "boolean"
          ? rawScene.useEmotionLocationPrompt
          : undefined,
      useEmotionLighting:
        typeof rawScene.useEmotionLighting === "boolean" ? rawScene.useEmotionLighting : undefined,
      lighting: isPlainObject(rawScene.lighting)
        ? normalizeStageLighting(rawScene.lighting as never, bgId)
        : undefined,
      weather: isPlainObject(rawScene.weather)
        ? normalizeStageWeather(rawScene.weather as never)
        : undefined,
      cameraFocus:
        rawScene.cameraFocus !== undefined
          ? normalizeCameraFocusTarget(rawScene.cameraFocus as never)
          : undefined,
      dof: isPlainObject(rawScene.dof) ? normalizeDofSettings(rawScene.dof as never) : undefined,
      orbitSettings: isPlainObject(rawScene.orbitSettings)
        ? normalizeOrbitSettings(rawScene.orbitSettings as never)
        : undefined,
      actors,
    });
  }

  if (validScenes.length === 0) {
    return { ok: false, error: "គ្មានឈុតរឿងត្រឹមត្រូវសម្រាប់នាំចូលពីឯកសារ JSON នេះទេ។" };
  }

  if (skippedScenes > 0) {
    warnings.push(`បានរំលងឈុតមិនត្រឹមត្រូវចំនួន ${skippedScenes} ឈុត។`);
  }
  if (skippedActors > 0) {
    warnings.push(`បានរំលងតួអង្គដែលមិនស្គាល់ចំនួន ${skippedActors} តួ។`);
  }
  if (fallbackBackgrounds > 0) {
    warnings.push(`បានប្ដូរផ្ទៃខាងក្រោយមិនស្គាល់ ${fallbackBackgrounds} ឈុត ទៅទីលានអង្គរ។`);
  }
  if (fallbackCameras > 0) {
    warnings.push(`បានប្ដូរប្លង់កាមេរ៉ាមិនស្គាល់ ${fallbackCameras} ឈុត ទៅប្លង់ទូលាយ។`);
  }

  const project: Story3DProject = {
    version: STORY3D_JSON_VERSION,
    titleKm:
      typeof parsed.titleKm === "string" && parsed.titleKm.trim()
        ? parsed.titleKm.trim()
        : "រឿង 3D ថ្មី",
    scenes: validScenes,
    updatedAt:
      typeof parsed.updatedAt === "string" && parsed.updatedAt.trim()
        ? parsed.updatedAt
        : new Date().toISOString(),
    lockConsistency:
      typeof parsed.lockConsistency === "boolean" ? parsed.lockConsistency : true,
  };

  const uniqueBackgrounds = Array.from(new Set(validScenes.map((s) => s.backgroundId)));
  const totalActors = validScenes.reduce((sum, s) => sum + s.actors.length, 0);

  return {
    ok: true,
    project,
    warnings,
    summary: {
      titleKm: project.titleKm,
      sceneCount: validScenes.length,
      totalActors,
      totalDurationSec: Number(computeStoryTotalDuration(validScenes).toFixed(2)),
      backgrounds: uniqueBackgrounds,
      sceneTitles: validScenes.map((s) => s.titleKm),
      exportedAt:
        typeof parsed.exportedAt === "string" && parsed.exportedAt.trim()
          ? parsed.exportedAt
          : undefined,
      hasLighting: validScenes.some((s) => Boolean(s.lighting)),
      hasWeather: validScenes.some((s) => isWeatherActive(s.weather)),
      hasDof: validScenes.some((s) => Boolean(s.dof?.enabled)),
      hasBgm: validScenes.some((s) => Boolean(s.bgm && s.bgm.trackId !== "none")),
      isNativeEnvelope,
    },
  };
}

/**
 * Merges an imported Story3DProject either by replacing the current project or appending scenes
 * with collision-free scene and actor IDs.
 */
export function mergeImportedScenes(
  current: Story3DProject,
  incoming: Story3DProject,
  mode: Story3DImportMode
): { project: Story3DProject; insertedSceneIndex: number } {
  const nowIso = new Date().toISOString();
  if (mode === "replace") {
    return {
      project: {
        ...incoming,
        updatedAt: nowIso,
      },
      insertedSceneIndex: 0,
    };
  }

  const usedSceneIds = new Set<string>(current.scenes.map((s) => s.id));
  const usedActorIds = new Set<string>();
  for (const scene of current.scenes) {
    for (const actor of scene.actors) {
      usedActorIds.add(actor.id);
    }
  }

  const appendedScenes: Story3DScene[] = incoming.scenes.map((scene, sIdx) => {
    const nextSceneId = usedSceneIds.has(scene.id)
      ? makeUniqueId(`scene-imp-${sIdx + 1}`, usedSceneIds)
      : (usedSceneIds.add(scene.id), scene.id);

    const nextActors: Story3DActor[] = scene.actors.map((actor, aIdx) => {
      const nextActorId = usedActorIds.has(actor.id)
        ? makeUniqueId(`act-imp-${sIdx}-${aIdx}`, usedActorIds)
        : (usedActorIds.add(actor.id), actor.id);
      return { ...actor, id: nextActorId };
    });

    return {
      ...scene,
      id: nextSceneId,
      actors: nextActors,
    };
  });

  return {
    project: {
      ...current,
      scenes: [...current.scenes, ...appendedScenes],
      updatedAt: nowIso,
    },
    insertedSceneIndex: current.scenes.length,
  };
}
