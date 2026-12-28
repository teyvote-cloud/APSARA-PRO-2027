import type { Story3DScene } from "./story3dState.ts";

export type Story3DDialogueCameraMode =
  | "off"
  | "auto_dialogue"
  | "pan_speaker"
  | "dolly_zoom"
  | "over_shoulder";

export interface Story3DDialogueCameraSettings {
  /** Cinematic multi-character dialogue camera choreography mode */
  mode: Story3DDialogueCameraMode;
  /** Pan sweep & zoom amplitude multiplier (0.2..1.5) */
  intensity: number;
  /** Shot transition & push-in tempo multiplier (0.5..2.0) */
  pace: number;
  /** Automatically rack-focus DoF plane onto active framed speaker/pair */
  rackFocus: boolean;
  /** Track real-time Social Life chat speakers & listeners automatically */
  followSocialChat: boolean;
}

export interface Story3DDialogueCameraMeta {
  id: Story3DDialogueCameraMode;
  labelKm: string;
  descKm: string;
  promptPhraseEn: string;
}

export const STORY3D_DIALOGUE_CAMERA_MODES: readonly Story3DDialogueCameraMode[] = [
  "off",
  "auto_dialogue",
  "pan_speaker",
  "dolly_zoom",
  "over_shoulder",
] as const;

export const STORY3D_DIALOGUE_CAMERA_CATALOG: Record<
  Story3DDialogueCameraMode,
  Story3DDialogueCameraMeta
> = {
  off: {
    id: "off",
    labelKm: "បិទ",
    descKm: "ប្រើប្លង់កាមេរ៉ាធម្មតា",
    promptPhraseEn: "",
  },
  auto_dialogue: {
    id: "auto_dialogue",
    labelKm: "ស្វ័យប្រវត្តិ",
    descKm: "ប្លង់សន្ទនាបែបភាពយន្ត (Wide → Pan → OTS → Pull-back)",
    promptPhraseEn:
      "cinematic multi-character dialogue coverage alternating wide establishing pan, smooth speaker push-in, reverse over-the-shoulder reaction shot, and gentle two-shot pull-back",
  },
  pan_speaker: {
    id: "pan_speaker",
    labelKm: "Pan អ្នកនិយាយ",
    descKm: "រអិលកាមេរ៉ា និងពង្រីកទៅតួកំពុងនិយាយ",
    promptPhraseEn:
      "smooth motorized lateral camera pan and gentle zoom-in gliding gracefully between speaking characters",
  },
  dolly_zoom: {
    id: "dolly_zoom",
    labelKm: "Dolly Zoom",
    descKm: "រុញកាមេរ៉ាចូល-ដកថយបង្កើនអារម្មណ៍",
    promptPhraseEn:
      "slow dramatic cinematic dolly push-in and subtle zoom compression toward the speaking dialogue characters before breathing back out",
  },
  over_shoulder: {
    id: "over_shoulder",
    labelKm: "OTS ពីលើស្មា",
    descKm: "ថតពីលើស្មាតួស្តាប់ទៅរកតួនិយាយ",
    promptPhraseEn:
      "classic cinema over-the-shoulder pan shifting smoothly between conversation partners with subtle foreground parallax",
  },
};

export const DEFAULT_STORY3D_DIALOGUE_CAMERA: Readonly<Story3DDialogueCameraSettings> = {
  mode: "off",
  intensity: 0.85,
  pace: 1.0,
  rackFocus: true,
  followSocialChat: true,
};

export type DialogueShotKind =
  | "establishing"
  | "speaker_closeup"
  | "listener_reaction"
  | "over_shoulder"
  | "two_shot"
  | "dolly_peak";

export interface DialogueCameraActorSnapshot {
  id: string;
  x: number;
  z: number;
  yaw: number;
  scale: number;
  isSpeaking: boolean;
  isWildlife?: boolean;
  isVehicle?: boolean;
  isEagle?: boolean;
  isSocialSpeaking?: boolean;
  socialPartnerId?: string | null;
}

export interface DialogueCameraShotResult {
  active: boolean;
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  focusPoint: [number, number, number];
  focusRange: number;
  shotKind: DialogueShotKind;
  beatLabelKm: string;
  activeSpeakerId: string | null;
  listenerId: string | null;
  /** Smooth 0..1 progress within the current shot beat */
  beatProgress: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function finiteOr(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeInOutSine(t: number): number {
  const x = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function normalizeDialogueCameraMode(value: unknown): Story3DDialogueCameraMode {
  if (
    value === "off" ||
    value === "auto_dialogue" ||
    value === "pan_speaker" ||
    value === "dolly_zoom" ||
    value === "over_shoulder"
  ) {
    return value;
  }
  return "off";
}

export function normalizeDialogueCameraSettings(
  input?: Partial<Story3DDialogueCameraSettings> | null
): Story3DDialogueCameraSettings {
  return {
    mode: normalizeDialogueCameraMode(input?.mode),
    intensity: Number(
      clamp(finiteOr(input?.intensity, DEFAULT_STORY3D_DIALOGUE_CAMERA.intensity), 0.2, 1.5).toFixed(2)
    ),
    pace: Number(
      clamp(finiteOr(input?.pace, DEFAULT_STORY3D_DIALOGUE_CAMERA.pace), 0.5, 2.0).toFixed(2)
    ),
    rackFocus:
      input?.rackFocus !== undefined
        ? Boolean(input.rackFocus)
        : DEFAULT_STORY3D_DIALOGUE_CAMERA.rackFocus,
    followSocialChat:
      input?.followSocialChat !== undefined
        ? Boolean(input.followSocialChat)
        : DEFAULT_STORY3D_DIALOGUE_CAMERA.followSocialChat,
  };
}

/** Head/eye anchor height for a given live actor snapshot. */
function actorHeadY(a: DialogueCameraActorSnapshot): number {
  const s = clamp(finiteOr(a.scale, 1), 0.65, 1.5);
  if (a.isEagle) return 1.58 * s;
  if (a.isWildlife) return 0.94 * s;
  if (a.isVehicle) return 0.85 * s;
  return 1.06 * s;
}

/** Prefer characters (dolls/wildlife) over vehicles for dialogue framing. */
function selectDialogueParticipants(
  actors: readonly DialogueCameraActorSnapshot[]
): DialogueCameraActorSnapshot[] {
  const living = actors.filter((a) => !a.isVehicle);
  return living.length > 0 ? living : [...actors];
}

function findNearestPeer(
  primary: DialogueCameraActorSnapshot,
  pool: readonly DialogueCameraActorSnapshot[]
): DialogueCameraActorSnapshot | null {
  let best: DialogueCameraActorSnapshot | null = null;
  let bestDistSq = Infinity;
  for (let i = 0; i < pool.length; i += 1) {
    const cand = pool[i];
    if (cand.id === primary.id) continue;
    const dx = cand.x - primary.x;
    const dz = cand.z - primary.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      best = cand;
    }
  }
  return best;
}

function computeGroupBounds(pool: readonly DialogueCameraActorSnapshot[]): {
  cx: number;
  cz: number;
  headY: number;
  span: number;
} {
  if (pool.length === 0) {
    return { cx: 0, cz: 0, headY: 0.96, span: 1.5 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let sumX = 0;
  let sumZ = 0;
  let sumY = 0;
  for (let i = 0; i < pool.length; i += 1) {
    const a = pool[i];
    minX = Math.min(minX, a.x);
    maxX = Math.max(maxX, a.x);
    minZ = Math.min(minZ, a.z);
    maxZ = Math.max(maxZ, a.z);
    sumX += a.x;
    sumZ += a.z;
    sumY += actorHeadY(a);
  }
  const n = pool.length;
  return {
    cx: sumX / n,
    cz: sumZ / n,
    headY: sumY / n,
    span: Math.max(1.2, Math.hypot(maxX - minX, maxZ - minZ)),
  };
}

/**
 * Computes an over-the-shoulder camera pose positioned just behind `listener`'s outer shoulder,
 * framing `speaker` cleanly with foreground depth parallax and safe ground clearance.
 */
function computeOtsPose(params: {
  speaker: DialogueCameraActorSnapshot;
  listener: DialogueCameraActorSnapshot;
  intensity: number;
  driftPhase: number;
}): { pos: [number, number, number]; lookAt: [number, number, number]; fov: number; focusRange: number } {
  const { speaker, listener, intensity, driftPhase } = params;
  const dx = speaker.x - listener.x;
  const dz = speaker.z - listener.z;
  const dist = Math.hypot(dx, dz);

  // Unit vector from listener toward speaker; fall back to front-left diagonal if overlapping
  const dirX = dist > 0.15 ? dx / dist : 0.72;
  const dirZ = dist > 0.15 ? dz / dist : -0.69;

  // Perpendicular right vector in XZ plane
  const rightX = -dirZ;
  const rightZ = dirX;

  // Pick the shoulder side that keeps the camera closer to the front (+Z) audience hemisphere
  const frontTestA = rightZ;
  const shoulderSign = frontTestA >= -0.05 ? 1 : -1;

  const backDist = clamp(0.88 + dist * 0.24, 0.95, 1.85);
  const shoulderOffset = (0.58 + 0.16 * intensity) * shoulderSign;
  const gentleDrift = Math.sin(driftPhase) * 0.08 * intensity;

  const rawPosX = listener.x - dirX * backDist + rightX * (shoulderOffset + gentleDrift);
  const rawPosZ = listener.z - dirZ * backDist + rightZ * (shoulderOffset + gentleDrift);
  const spY = actorHeadY(speaker);
  const lsY = actorHeadY(listener);
  const camY = clamp(Math.max(lsY + 0.18, spY + 0.12), 0.78, 2.35);

  // Rule-of-thirds lead: shift look target slightly toward listener so speaker sits comfortably in frame
  const lookX = lerp(speaker.x, listener.x, 0.14);
  const lookZ = lerp(speaker.z, listener.z, 0.14);
  const lookY = spY - 0.04;

  // Ensure camera always sits at a comfortable distance from the speaker
  const sep = Math.hypot(rawPosX - speaker.x, rawPosZ - speaker.z);
  const minSep = 2.05;
  const scaleFix = sep < minSep && sep > 0.01 ? minSep / sep : 1;
  const posX = speaker.x + (rawPosX - speaker.x) * scaleFix;
  const posZ = speaker.z + (rawPosZ - speaker.z) * scaleFix;

  return {
    pos: [posX, Math.max(0.62, camY), posZ],
    lookAt: [lookX, lookY, lookZ],
    fov: clamp(39 - 4 * (intensity - 0.5), 32, 43),
    focusRange: 0.72,
  };
}

/**
 * Computes a rule-of-thirds medium close-up camera pose on a single speaking or reacting actor,
 * slightly angled toward their conversation partner for cinematic eyeline continuity.
 */
function computeSpeakerClosePose(params: {
  actor: DialogueCameraActorSnapshot;
  partner: DialogueCameraActorSnapshot | null;
  intensity: number;
  beatProgress: number;
  driftPhase: number;
}): { pos: [number, number, number]; lookAt: [number, number, number]; fov: number; focusRange: number } {
  const { actor, partner, intensity, beatProgress, driftPhase } = params;
  const headY = actorHeadY(actor);
  const push = easeInOutSine(beatProgress) * 0.34 * intensity;

  // Subtle side angle leaning toward partner's side so we see an expressive 3/4 view
  let sideBiasX = Math.sin(actor.yaw) * 0.35;
  if (partner) {
    sideBiasX = clamp((partner.x - actor.x) * 0.32, -0.58, 0.58);
  }
  const panArc = Math.sin(driftPhase) * 0.14 * intensity;
  const baseZDist = (actor.isEagle ? 3.55 : actor.isWildlife ? 3.15 : 2.55) - push;
  const zDist = clamp(baseZDist, 1.85, 4.4);

  const lookLeadX = partner ? lerp(actor.x, partner.x, 0.12) : actor.x;
  const lookLeadZ = partner ? lerp(actor.z, partner.z, 0.08) : actor.z;

  return {
    pos: [actor.x + sideBiasX + panArc, Math.max(0.68, headY + 0.18), actor.z + zDist],
    lookAt: [lookLeadX, headY - 0.03, lookLeadZ],
    fov: clamp(38 - push * 6.5, 31, 41),
    focusRange: 0.68,
  };
}

/**
 * Computes a balanced wide / two-shot framing over a set of dialogue participants.
 */
function computeGroupFramingPose(params: {
  pool: readonly DialogueCameraActorSnapshot[];
  intensity: number;
  driftPhase: number;
  pullbackExtra?: number;
}): { pos: [number, number, number]; lookAt: [number, number, number]; fov: number; focusRange: number } {
  const { pool, intensity, driftPhase, pullbackExtra = 0 } = params;
  const bounds = computeGroupBounds(pool);
  const lateralSweep = Math.sin(driftPhase) * 0.48 * intensity;
  const zDist = clamp(2.85 + bounds.span * 0.72 + pullbackExtra, 3.25, 7.6);
  const camY = clamp(bounds.headY + 0.52 + bounds.span * 0.08, 1.32, 2.55);

  return {
    pos: [bounds.cx + lateralSweep, camY, bounds.cz + zDist],
    lookAt: [bounds.cx + lateralSweep * 0.22, bounds.headY - 0.06, bounds.cz - 0.08],
    fov: clamp(43 + bounds.span * 0.8 + pullbackExtra * 0.6, 40, 50),
    focusRange: 1.35,
  };
}

function interpolatePose(
  a: { pos: [number, number, number]; lookAt: [number, number, number]; fov: number; focusRange: number },
  b: { pos: [number, number, number]; lookAt: [number, number, number]; fov: number; focusRange: number },
  t: number
): { pos: [number, number, number]; lookAt: [number, number, number]; fov: number; focusRange: number } {
  const s = easeInOutCubic(t);
  return {
    pos: [
      lerp(a.pos[0], b.pos[0], s),
      lerp(a.pos[1], b.pos[1], s),
      lerp(a.pos[2], b.pos[2], s),
    ],
    lookAt: [
      lerp(a.lookAt[0], b.lookAt[0], s),
      lerp(a.lookAt[1], b.lookAt[1], s),
      lerp(a.lookAt[2], b.lookAt[2], s),
    ],
    fov: lerp(a.fov, b.fov, s),
    focusRange: lerp(a.focusRange, b.focusRange, s),
  };
}

/**
 * Pure, GC-friendly cinematic camera solver for multi-character dialogue scenes.
 * Supports smooth speaker panning, dolly push-in/pull-back, over-the-shoulder reverse shots,
 * automatic multi-beat film coverage, and live Social Life speaker tracking.
 */
export function computeDialogueCameraShot(params: {
  settings: Partial<Story3DDialogueCameraSettings> | null | undefined;
  actors: readonly DialogueCameraActorSnapshot[];
  localTimeSec: number;
  progress: number;
  durationSec: number;
}): DialogueCameraShotResult {
  const cfg = normalizeDialogueCameraSettings(params.settings);
  const pool = selectDialogueParticipants(params.actors);

  if (cfg.mode === "off" || pool.length === 0) {
    return {
      active: false,
      pos: [0, 1.85, 5.45],
      lookAt: [0, 0.92, -0.15],
      fov: 45,
      focusPoint: [0, 0.92, -0.15],
      focusRange: 1.5,
      shotKind: "establishing",
      beatLabelKm: "",
      activeSpeakerId: null,
      listenerId: null,
      beatProgress: 0,
    };
  }

  const safeDur = Math.max(1, finiteOr(params.durationSec, 5));
  const tSec = Math.max(0, finiteOr(params.localTimeSec, 0));
  const pacedTime = tSec * cfg.pace;
  const rawProgress = clamp(finiteOr(params.progress, tSec / safeDur), 0, 1);

  // Detect live Social Life speaker & listener if enabled
  const socialSpeaker = cfg.followSocialChat
    ? pool.find((a) => a.isSocialSpeaking) ?? null
    : null;
  const explicitSpeaker = pool.find((a) => a.isSpeaking) ?? null;

  // Deterministic participant order so pans stay coherent across frames
  const primarySpeaker = socialSpeaker ?? explicitSpeaker ?? pool[0];
  let listener: DialogueCameraActorSnapshot | null = null;
  if (socialSpeaker?.socialPartnerId) {
    listener = pool.find((a) => a.id === socialSpeaker.socialPartnerId) ?? null;
  }
  if (!listener) {
    listener = findNearestPeer(primarySpeaker, pool);
  }

  // Optional 3rd+ participant for ensemble reaction shots
  const secondaryPeer =
    pool.length >= 3
      ? pool.find((a) => a.id !== primarySpeaker.id && a.id !== listener?.id) ?? listener
      : listener;

  const driftPhase = pacedTime * 0.62;

  // MODE 1: Live Social Chat override for automatic multi-character coverage
  if (socialSpeaker && listener && (cfg.mode === "auto_dialogue" || cfg.mode === "pan_speaker")) {
    const closePose = computeSpeakerClosePose({
      actor: socialSpeaker,
      partner: listener,
      intensity: cfg.intensity,
      beatProgress: (pacedTime % 3.2) / 3.2,
      driftPhase,
    });
    const pose =
      cfg.mode === "auto_dialogue" && Math.sin(pacedTime * 0.45) > 0.35
        ? computeOtsPose({
            speaker: socialSpeaker,
            listener,
            intensity: cfg.intensity,
            driftPhase,
          })
        : closePose;
    const isOts = pose.focusRange < 0.75 && cfg.mode === "auto_dialogue" && Math.sin(pacedTime * 0.45) > 0.35;
    return {
      active: true,
      pos: pose.pos,
      lookAt: pose.lookAt,
      fov: pose.fov,
      focusPoint: [socialSpeaker.x, actorHeadY(socialSpeaker), socialSpeaker.z],
      focusRange: pose.focusRange,
      shotKind: isOts ? "over_shoulder" : "speaker_closeup",
      beatLabelKm: isOts ? "OTS តាមជជែក" : "Pan អ្នកជជែក",
      activeSpeakerId: socialSpeaker.id,
      listenerId: listener.id,
      beatProgress: (pacedTime % 3.2) / 3.2,
    };
  }

  // MODE 2: Slow Dramatic Dolly Push-In & Pull-Back
  if (cfg.mode === "dolly_zoom") {
    const widePose = computeGroupFramingPose({
      pool,
      intensity: cfg.intensity,
      driftPhase,
      pullbackExtra: 0.75 * cfg.intensity,
    });
    const peakActor = pool.length === 1 ? pool[0] : primarySpeaker;
    const closeTarget =
      pool.length >= 2 && listener
        ? {
            pos: [
              lerp(peakActor.x, listener.x, 0.28) + Math.sin(driftPhase) * 0.16 * cfg.intensity,
              clamp(actorHeadY(peakActor) + 0.2, 0.8, 2.0),
              lerp(peakActor.z, listener.z, 0.28) + clamp(2.55 - 0.5 * cfg.intensity, 1.85, 3.2),
            ] as [number, number, number],
            lookAt: [
              lerp(peakActor.x, listener.x, 0.22),
              actorHeadY(peakActor) - 0.03,
              lerp(peakActor.z, listener.z, 0.22),
            ] as [number, number, number],
            // Classic cinema push-in compression slightly tightens FOV at the peak
            fov: clamp(39 - 5.5 * cfg.intensity, 30, 41),
            focusRange: 0.76,
          }
        : computeSpeakerClosePose({
            actor: peakActor,
            partner: null,
            intensity: cfg.intensity,
            beatProgress: 0.7,
            driftPhase,
          });

    // Smooth breathing wave: establish -> push-in peak around 52% -> gentle pull-back
    const cyclePhase = (pacedTime / Math.max(4.0, safeDur)) % 1;
    const dollyWeight = Math.sin(Math.pow(clamp(rawProgress * 0.5 + cyclePhase * 0.5, 0, 1), 0.92) * Math.PI);
    // Keep it predictable & smooth strictly from paced scene phase when looping long scenes
    const wave =
      cfg.pace > 1.15
        ? 0.5 - 0.5 * Math.cos(cyclePhase * Math.PI * 2)
        : clamp(dollyWeight, 0, 1);
    const blended = interpolatePose(widePose, closeTarget, wave);
    const isPeak = wave > 0.55;

    return {
      active: true,
      pos: blended.pos,
      lookAt: blended.lookAt,
      fov: blended.fov,
      focusPoint: [
        isPeak ? peakActor.x : blended.lookAt[0],
        isPeak ? actorHeadY(peakActor) : blended.lookAt[1],
        isPeak ? peakActor.z : blended.lookAt[2],
      ],
      focusRange: blended.focusRange,
      shotKind: isPeak ? "dolly_peak" : "two_shot",
      beatLabelKm: isPeak ? "Dolly ពង្រីកជិត" : "Dolly ដកថយ",
      activeSpeakerId: peakActor.id,
      listenerId: listener?.id ?? null,
      beatProgress: wave,
    };
  }

  // MODE 3: Over-the-Shoulder Pan (alternating shoulder reverses for multi-character dialogue)
  if (cfg.mode === "over_shoulder") {
    if (!listener) {
      const solo = computeSpeakerClosePose({
        actor: primarySpeaker,
        partner: null,
        intensity: cfg.intensity,
        beatProgress: rawProgress,
        driftPhase,
      });
      return {
        active: true,
        pos: solo.pos,
        lookAt: solo.lookAt,
        fov: solo.fov,
        focusPoint: [primarySpeaker.x, actorHeadY(primarySpeaker), primarySpeaker.z],
        focusRange: solo.focusRange,
        shotKind: "speaker_closeup",
        beatLabelKm: "ជិតតួអង្គ",
        activeSpeakerId: primarySpeaker.id,
        listenerId: null,
        beatProgress: rawProgress,
      };
    }

    const cycleLen = 4.2 / cfg.pace;
    const cyclePos = (tSec % (cycleLen * 2)) / cycleLen;
    const onPrimary = cyclePos < 1;
    const localBeat = onPrimary ? cyclePos : cyclePos - 1;

    const otsPrimary = computeOtsPose({
      speaker: primarySpeaker,
      listener,
      intensity: cfg.intensity,
      driftPhase,
    });
    const otsReverse = computeOtsPose({
      speaker: listener,
      listener: primarySpeaker,
      intensity: cfg.intensity,
      driftPhase: driftPhase + 1.4,
    });

    // Smooth cross-transition during the last 28% of each beat so cuts glide cinematically
    const blendStart = 0.72;
    const blendT = localBeat > blendStart ? (localBeat - blendStart) / (1 - blendStart) : 0;
    const fromPose = onPrimary ? otsPrimary : otsReverse;
    const toPose = onPrimary ? otsReverse : otsPrimary;
    const blended = blendT > 0 ? interpolatePose(fromPose, toPose, blendT) : fromPose;
    const focused = blendT > 0.5 ? (onPrimary ? listener : primarySpeaker) : onPrimary ? primarySpeaker : listener;
    const other = focused.id === primarySpeaker.id ? listener : primarySpeaker;

    return {
      active: true,
      pos: blended.pos,
      lookAt: blended.lookAt,
      fov: blended.fov,
      focusPoint: [focused.x, actorHeadY(focused), focused.z],
      focusRange: blended.focusRange,
      shotKind: "over_shoulder",
      beatLabelKm: focused.id === primarySpeaker.id ? "OTS អ្នកនិយាយ" : "OTS អ្នកស្តាប់",
      activeSpeakerId: focused.id,
      listenerId: other.id,
      beatProgress: localBeat,
    };
  }

  // MODE 4: Smooth Pan Between Speaking & Participating Characters
  if (cfg.mode === "pan_speaker") {
    const ordered = [primarySpeaker, ...(listener ? [listener] : []), ...(secondaryPeer && secondaryPeer.id !== listener?.id ? [secondaryPeer] : [])];
    const uniquePool = ordered.filter((a, idx, arr) => arr.findIndex((c) => c.id === a.id) === idx);
    if (uniquePool.length === 1) {
      const solo = computeSpeakerClosePose({
        actor: uniquePool[0],
        partner: null,
        intensity: cfg.intensity,
        beatProgress: rawProgress,
        driftPhase,
      });
      return {
        active: true,
        pos: solo.pos,
        lookAt: solo.lookAt,
        fov: solo.fov,
        focusPoint: [uniquePool[0].x, actorHeadY(uniquePool[0]), uniquePool[0].z],
        focusRange: solo.focusRange,
        shotKind: "speaker_closeup",
        beatLabelKm: "Pan ពង្រីកជិត",
        activeSpeakerId: uniquePool[0].id,
        listenerId: null,
        beatProgress: rawProgress,
      };
    }

    const segmentLen = Math.max(1.8, safeDur / uniquePool.length) / cfg.pace;
    const rawIdx = tSec / segmentLen;
    const curIdx = Math.floor(rawIdx) % uniquePool.length;
    const nextIdx = (curIdx + 1) % uniquePool.length;
    const segT = rawIdx - Math.floor(rawIdx);

    const curActor = uniquePool[curIdx];
    const nextActor = uniquePool[nextIdx];
    const curPartner = findNearestPeer(curActor, pool);
    const nextPartner = findNearestPeer(nextActor, pool);

    const poseA = computeSpeakerClosePose({
      actor: curActor,
      partner: curPartner,
      intensity: cfg.intensity,
      beatProgress: segT,
      driftPhase,
    });
    const poseB = computeSpeakerClosePose({
      actor: nextActor,
      partner: nextPartner,
      intensity: cfg.intensity,
      beatProgress: 0,
      driftPhase: driftPhase + 0.8,
    });

    // Glide gracefully between speakers during the final 38% of each beat
    const panStart = 0.62;
    const panT = segT > panStart ? (segT - panStart) / (1 - panStart) : 0;
    const blended = panT > 0 ? interpolatePose(poseA, poseB, panT) : poseA;
    const focused = panT > 0.5 ? nextActor : curActor;
    const partner = focused.id === curActor.id ? curPartner : nextPartner;

    return {
      active: true,
      pos: blended.pos,
      lookAt: blended.lookAt,
      fov: blended.fov,
      focusPoint: [focused.x, actorHeadY(focused), focused.z],
      focusRange: blended.focusRange,
      shotKind: focused.id === primarySpeaker.id ? "speaker_closeup" : "listener_reaction",
      beatLabelKm: focused.id === primarySpeaker.id ? "Pan អ្នកនិយាយ" : "Pan អ្នកស្តាប់",
      activeSpeakerId: focused.id,
      listenerId: partner?.id ?? null,
      beatProgress: segT,
    };
  }

  // MODE 5: Auto Cinematic Dialogue Coverage
  // Orchestrates 4 classic film beats smoothly across the scene duration (scaled by pace):
  //   0.00..0.24  Establishing wide pan across the dialogue group
  //   0.24..0.54  Smooth pan & push-in onto the primary speaker
  //   0.54..0.80  Reverse OTS / reaction pan onto the listener (or 3rd character)
  //   0.80..1.00  Gentle pull-back two-shot / ensemble wrap
  const pacedPhase = (tSec * cfg.pace) / safeDur;
  const cycleU = pacedPhase < 1 ? pacedPhase : pacedPhase % 1;

  const wideShot = computeGroupFramingPose({
    pool,
    intensity: cfg.intensity,
    driftPhase,
    pullbackExtra: 0.45 * cfg.intensity,
  });
  const speakerShot = computeSpeakerClosePose({
    actor: primarySpeaker,
    partner: listener,
    intensity: cfg.intensity,
    beatProgress: clamp((cycleU - 0.24) / 0.3, 0, 1),
    driftPhase,
  });
  const listenerShot = listener
    ? computeOtsPose({
        speaker: secondaryPeer && pool.length >= 3 && cycleU > 0.68 ? secondaryPeer : listener,
        listener: primarySpeaker,
        intensity: cfg.intensity,
        driftPhase: driftPhase + 1.1,
      })
    : speakerShot;
  const closingShot = computeGroupFramingPose({
    pool,
    intensity: cfg.intensity,
    driftPhase: driftPhase + 0.6,
    pullbackExtra: 0.25 * cfg.intensity,
  });

  if (cycleU < 0.24) {
    const t = cycleU / 0.24;
    const blend = t > 0.65 ? (t - 0.65) / 0.35 : 0;
    const pose = blend > 0 ? interpolatePose(wideShot, speakerShot, blend) : wideShot;
    return {
      active: true,
      pos: pose.pos,
      lookAt: pose.lookAt,
      fov: pose.fov,
      focusPoint: blend > 0.5
        ? [primarySpeaker.x, actorHeadY(primarySpeaker), primarySpeaker.z]
        : pose.lookAt,
      focusRange: pose.focusRange,
      shotKind: blend > 0.5 ? "speaker_closeup" : "establishing",
      beatLabelKm: blend > 0.5 ? "Pan អ្នកនិយាយ" : "ប្លង់បើកឆាក",
      activeSpeakerId: primarySpeaker.id,
      listenerId: listener?.id ?? null,
      beatProgress: t,
    };
  }

  if (cycleU < 0.54) {
    const t = (cycleU - 0.24) / 0.3;
    const blend = t > 0.72 && listener ? (t - 0.72) / 0.28 : 0;
    const pose = blend > 0 ? interpolatePose(speakerShot, listenerShot, blend) : speakerShot;
    const activeTarget = blend > 0.5 && listener ? listener : primarySpeaker;
    return {
      active: true,
      pos: pose.pos,
      lookAt: pose.lookAt,
      fov: pose.fov,
      focusPoint: [activeTarget.x, actorHeadY(activeTarget), activeTarget.z],
      focusRange: pose.focusRange,
      shotKind: blend > 0.5 ? "over_shoulder" : "speaker_closeup",
      beatLabelKm: blend > 0.5 ? "OTS អ្នកស្តាប់" : "ពង្រីកអ្នកនិយាយ",
      activeSpeakerId: activeTarget.id,
      listenerId: activeTarget.id === primarySpeaker.id ? listener?.id ?? null : primarySpeaker.id,
      beatProgress: t,
    };
  }

  if (cycleU < 0.8) {
    const t = (cycleU - 0.54) / 0.26;
    const blend = t > 0.68 ? (t - 0.68) / 0.32 : 0;
    const pose = blend > 0 ? interpolatePose(listenerShot, closingShot, blend) : listenerShot;
    const targetActor =
      secondaryPeer && pool.length >= 3 && cycleU > 0.68
        ? secondaryPeer
        : listener ?? primarySpeaker;
    return {
      active: true,
      pos: pose.pos,
      lookAt: pose.lookAt,
      fov: pose.fov,
      focusPoint: blend > 0.5
        ? pose.lookAt
        : [targetActor.x, actorHeadY(targetActor), targetActor.z],
      focusRange: pose.focusRange,
      shotKind: blend > 0.5 ? "two_shot" : listener ? "over_shoulder" : "speaker_closeup",
      beatLabelKm: blend > 0.5 ? "ដកថយពីរតួ" : listener ? "OTS ប្រតិកម្ម" : "ពង្រីកអ្នកនិយាយ",
      activeSpeakerId: targetActor.id,
      listenerId: primarySpeaker.id,
      beatProgress: t,
    };
  }

  const t = (cycleU - 0.8) / 0.2;
  return {
    active: true,
    pos: closingShot.pos,
    lookAt: closingShot.lookAt,
    fov: closingShot.fov,
    focusPoint: closingShot.lookAt,
    focusRange: closingShot.focusRange,
    shotKind: "two_shot",
    beatLabelKm: "ប្លង់សន្ទនារួម",
    activeSpeakerId: primarySpeaker.id,
    listenerId: listener?.id ?? null,
    beatProgress: t,
  };
}

/**
 * Generates concise English prompt wording describing the active dialogue camera animation.
 */
export function describeDialogueCameraPromptEn(scene: Story3DScene): string {
  const cfg = normalizeDialogueCameraSettings(scene.dialogueCamera);
  if (cfg.mode === "off") return "";
  const meta = STORY3D_DIALOGUE_CAMERA_CATALOG[cfg.mode];
  const parts: string[] = [meta.promptPhraseEn];
  if (cfg.intensity >= 1.15) {
    parts.push("pronounced dynamic camera sweep");
  } else if (cfg.intensity <= 0.45) {
    parts.push("subtle gentle camera drift");
  }
  if (cfg.rackFocus) {
    parts.push("smooth rack-focus shifting sharpness to the active speaker");
  }
  return parts.filter(Boolean).join(", ");
}
