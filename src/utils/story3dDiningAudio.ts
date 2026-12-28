import { loadClickSoundSettings } from "./uiClickSound";
import {
  resolveCharacterAgeInfo,
  type AgeSpeechStageId,
} from "./story3dAgeDialogue";
import { FAMILY_DINNER_LAUGH_PROFILES } from "./story3dDialogueAudio";

export type DiningSoundKind =
  | "chew"
  | "sip"
  | "happy_start"
  | "happy_finish"
  | "gentle_laugh";

export interface DiningSoundEvent {
  actorId: string;
  kind: DiningSoundKind;
  pitchVariant: number;
  volumeScale: number;
  ageYears?: number;
  stageId?: AgeSpeechStageId;
}

export interface DiningActorAudioInput {
  actorId: string;
  phase: string;
  diningIsDrink: boolean;
  diningBiteProgress: number;
  seed: number;
  isChairOnly?: boolean;
  characterId?: string;
  ageYears?: number;
  stageId?: AgeSpeechStageId;
  isFamilyDinner?: boolean;
  isLaughing?: boolean;
}

export interface DiningAudioTrackerState {
  prevPhaseByActor: Map<string, string>;
  nextBeatTimeByActor: Map<string, number>;
  prevWasDrinkByActor: Map<string, boolean>;
  beatCountByActor: Map<string, number>;
  lastGlobalSoundTimeSec: number;
}

export function createDiningAudioTrackerState(): DiningAudioTrackerState {
  return {
    prevPhaseByActor: new Map(),
    nextBeatTimeByActor: new Map(),
    prevWasDrinkByActor: new Map(),
    beatCountByActor: new Map(),
    lastGlobalSoundTimeSec: -10,
  };
}

export function resetDiningAudioTrackerState(state: DiningAudioTrackerState): void {
  state.prevPhaseByActor.clear();
  state.nextBeatTimeByActor.clear();
  state.prevWasDrinkByActor.clear();
  state.beatCountByActor.clear();
  state.lastGlobalSoundTimeSec = -10;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

/**
 * Pure, deterministic planner that turns active dining actors' live phase and
 * bite/sip progress into chewing, sipping, and happy sound events without spam.
 */
export function stepDiningAudioCueTracker(
  state: DiningAudioTrackerState,
  actors: readonly DiningActorAudioInput[],
  wallTimeSec: number
): DiningSoundEvent[] {
  const events: DiningSoundEvent[] = [];
  const activeIds = new Set<string>();

  for (let i = 0; i < actors.length; i += 1) {
    const actor = actors[i];
    activeIds.add(actor.actorId);
    const prevPhase = state.prevPhaseByActor.get(actor.actorId) ?? "idle_look";
    const pitchBase = clamp(0.92 + ((actor.seed % 5) * 0.055), 0.85, 1.22);

    const resolvedAge = actor.stageId
      ? { stageId: actor.stageId, ageYears: actor.ageYears ?? 38 }
      : actor.characterId
        ? resolveCharacterAgeInfo(actor.characterId)
        : null;
    const laughProfile = resolvedAge
      ? FAMILY_DINNER_LAUGH_PROFILES[resolvedAge.stageId]
      : null;

    if (actor.phase === "dining_eat") {
      state.prevWasDrinkByActor.set(actor.actorId, actor.diningIsDrink);

      // Entering dining_eat: play a brief joyful chime + schedule first chew/sip
      if (prevPhase !== "dining_eat") {
        events.push({
          actorId: actor.actorId,
          kind: "happy_start",
          pitchVariant: laughProfile
            ? clamp(pitchBase * (0.94 + laughProfile.laughPitchMult * 0.08), 0.82, 1.32)
            : pitchBase,
          volumeScale: actor.isChairOnly
            ? 0.65
            : laughProfile && actor.isFamilyDinner
              ? clamp(0.68 * laughProfile.laughGainScale + 0.25, 0.42, 0.85)
              : 0.85,
          ...(resolvedAge
            ? { ageYears: resolvedAge.ageYears, stageId: resolvedAge.stageId }
            : {}),
        });
        state.nextBeatTimeByActor.set(actor.actorId, wallTimeSec + 0.34);
        state.beatCountByActor.set(actor.actorId, 0);
        state.lastGlobalSoundTimeSec = wallTimeSec;
      } else if (!actor.isChairOnly) {
        const nextBeat = state.nextBeatTimeByActor.get(actor.actorId) ?? wallTimeSec + 0.38;
        const globalReady = wallTimeSec - state.lastGlobalSoundTimeSec >= 0.24;
        if (wallTimeSec >= nextBeat && globalReady && actor.diningBiteProgress < 0.94) {
          const beatIdx = state.beatCountByActor.get(actor.actorId) ?? 0;
          state.beatCountByActor.set(actor.actorId, beatIdx + 1);
          const jitter = ((beatIdx * 7 + actor.seed * 3) % 5 - 2) * 0.035;
          const emitSoftDinnerLaugh =
            Boolean(actor.isFamilyDinner || actor.isLaughing) &&
            (Boolean(actor.isLaughing) || beatIdx === 2);

          if (emitSoftDinnerLaugh) {
            const pMult = laughProfile?.laughPitchMult ?? 1.0;
            const gScale = laughProfile?.laughGainScale ?? 0.58;
            events.push({
              actorId: actor.actorId,
              kind: "gentle_laugh",
              pitchVariant: clamp(pMult + jitter * 0.5, 0.8, 1.36),
              volumeScale: clamp(gScale * 0.78, 0.28, 0.62),
              ...(resolvedAge
                ? { ageYears: resolvedAge.ageYears, stageId: resolvedAge.stageId }
                : {}),
            });
            state.nextBeatTimeByActor.set(actor.actorId, wallTimeSec + 0.95);
          } else {
            const kind: DiningSoundKind = actor.diningIsDrink ? "sip" : "chew";
            events.push({
              actorId: actor.actorId,
              kind,
              pitchVariant: clamp(pitchBase + jitter, 0.82, 1.28),
              volumeScale: actor.isFamilyDinner ? 0.85 : 1.0,
            });
            // Natural organic cadence: chewing ~0.46-0.58s, sipping ~0.78-0.96s
            const baseInterval = actor.diningIsDrink ? 0.84 : 0.5;
            const cadenceWave = ((beatIdx * 3) % 3) * 0.055;
            state.nextBeatTimeByActor.set(actor.actorId, wallTimeSec + baseInterval + cadenceWave);
          }
          state.lastGlobalSoundTimeSec = wallTimeSec;
        }
      }
    } else if (prevPhase === "dining_eat") {
      // Finished eating/drinking/sitting happily -> celebratory "yum / refreshed!" chime
      events.push({
        actorId: actor.actorId,
        kind: actor.isFamilyDinner && laughProfile ? "gentle_laugh" : "happy_finish",
        pitchVariant: laughProfile && actor.isFamilyDinner
          ? clamp(laughProfile.laughPitchMult, 0.82, 1.34)
          : clamp(pitchBase + 0.08, 0.9, 1.32),
        volumeScale: laughProfile && actor.isFamilyDinner
          ? clamp(laughProfile.laughGainScale * 0.82, 0.3, 0.64)
          : 0.95,
        ...(resolvedAge
          ? { ageYears: resolvedAge.ageYears, stageId: resolvedAge.stageId }
          : {}),
      });
      state.nextBeatTimeByActor.delete(actor.actorId);
      state.beatCountByActor.delete(actor.actorId);
      state.prevWasDrinkByActor.delete(actor.actorId);
      state.lastGlobalSoundTimeSec = wallTimeSec;
    }

    state.prevPhaseByActor.set(actor.actorId, actor.phase);
  }

  // Prune removed actors so maps never leak
  for (const existingId of Array.from(state.prevPhaseByActor.keys())) {
    if (!activeIds.has(existingId)) {
      state.prevPhaseByActor.delete(existingId);
      state.nextBeatTimeByActor.delete(existingId);
      state.prevWasDrinkByActor.delete(existingId);
      state.beatCountByActor.delete(existingId);
    }
  }

  return events;
}

let sharedDiningCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function getDiningAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  try {
    if (!sharedDiningCtx || sharedDiningCtx.state === "closed") {
      sharedDiningCtx = new Ctor();
      cachedNoiseBuffer = null;
    }
    if (sharedDiningCtx.state === "suspended") {
      void sharedDiningCtx.resume().catch(() => {});
    }
    return sharedDiningCtx;
  } catch {
    return null;
  }
}

/**
 * Call inside a user click handler (e.g. clicking "អង្គុយញ៉ាំបាយ") so the browser
 * unlocks Web Audio immediately before the character reaches the dining table.
 */
export function primeDiningAudioContext(): void {
  getDiningAudioContext();
}

function getWhiteNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.45);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

export interface PlayDiningSoundOptions {
  muted?: boolean;
  pitchVariant?: number;
  volume?: number;
  force?: boolean;
  stageId?: AgeSpeechStageId;
}

function scheduleTeardown(node: AudioNode, delayMs: number): void {
  window.setTimeout(() => {
    try {
      node.disconnect();
    } catch {
      // Ignore teardown errors
    }
  }, delayMs);
}

/**
 * Synthesizes playful, organic Web Audio sound effects for dining characters:
 * - `chew`: soft munch + crisp rice/food crunch bursts
 * - `sip`: refreshing bubble glug + gentle airy water sip
 * - `happy_start`: cheerful welcoming marimba-like note pair
 * - `happy_finish`: joyful ascending pentatonic celebration chime
 *
 * Safely no-ops in Node/SSR, when muted, or when UI SFX are disabled.
 */
export function playDiningSound(
  kind: DiningSoundKind,
  options?: PlayDiningSoundOptions
): boolean {
  if (typeof window === "undefined") return false;
  if (!options?.force && options?.muted) return false;

  const settings = loadClickSoundSettings();
  if (!options?.force && !settings.enabled) return false;

  const ctx = getDiningAudioContext();
  if (!ctx) return false;

  const pitch = clamp(options?.pitchVariant ?? 1.0, 0.78, 1.38);
  const baseVol = clamp((options?.volume ?? settings.volume) * 0.95, 0.05, 0.78);
  const t = ctx.currentTime;

  try {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(baseVol, t);
    masterGain.connect(ctx.destination);

    if (kind === "chew") {
      // Layer 1: warm rounded chibi jaw munch ("ញ៉ាំ")
      const thudOsc = ctx.createOscillator();
      const thudEnv = ctx.createGain();
      thudOsc.type = "triangle";
      thudOsc.frequency.setValueAtTime(220 * pitch, t);
      thudOsc.frequency.exponentialRampToValueAtTime(112 * pitch, t + 0.085);
      thudEnv.gain.setValueAtTime(0.0001, t);
      thudEnv.gain.linearRampToValueAtTime(0.28, t + 0.012);
      thudEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      thudOsc.connect(thudEnv);
      thudEnv.connect(masterGain);
      thudOsc.start(t);
      thudOsc.stop(t + 0.12);

      // Layer 2: double soft food crunch noise burst (bandpass 780–1500 Hz)
      const noiseBuf = getWhiteNoiseBuffer(ctx);
      for (const offset of [0.008, 0.072]) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime((offset < 0.04 ? 980 : 1260) * pitch, t + offset);
        bp.Q.setValueAtTime(2.6, t + offset);
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t + offset);
        env.gain.linearRampToValueAtTime(offset < 0.04 ? 0.24 : 0.18, t + offset + 0.012);
        env.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.075);
        src.connect(bp);
        bp.connect(env);
        env.connect(masterGain);
        src.start(t + offset);
        src.stop(t + offset + 0.085);
      }

      // Layer 3: tiny crisp tooth-crunch sparkle (highpass > 2200 Hz)
      const crispSrc = ctx.createBufferSource();
      crispSrc.buffer = noiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(2250 * pitch, t + 0.015);
      const crispEnv = ctx.createGain();
      crispEnv.gain.setValueAtTime(0.0001, t + 0.015);
      crispEnv.gain.linearRampToValueAtTime(0.09, t + 0.022);
      crispEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      crispSrc.connect(hp);
      hp.connect(crispEnv);
      crispEnv.connect(masterGain);
      crispSrc.start(t + 0.015);
      crispSrc.stop(t + 0.065);

      scheduleTeardown(masterGain, 260);
      return true;
    }

    if (kind === "sip") {
      // Layer 1: refreshing liquid glug bubble ("ក្អឹក")
      for (let g = 0; g < 2; g += 1) {
        const start = t + g * 0.115;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime((g === 0 ? 280 : 350) * pitch, start);
        osc.frequency.exponentialRampToValueAtTime((g === 0 ? 590 : 690) * pitch, start + 0.055);
        osc.frequency.exponentialRampToValueAtTime((g === 0 ? 390 : 460) * pitch, start + 0.105);
        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(g === 0 ? 0.24 : 0.19, start + 0.014);
        env.gain.exponentialRampToValueAtTime(0.0001, start + 0.115);
        osc.connect(env);
        env.connect(masterGain);
        osc.start(start);
        osc.stop(start + 0.125);
      }

      // Layer 2: gentle airy straw/water sip
      const sipSrc = ctx.createBufferSource();
      sipSrc.buffer = getWhiteNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1450 * pitch, t);
      bp.frequency.linearRampToValueAtTime(2350 * pitch, t + 0.18);
      bp.Q.setValueAtTime(3.2, t);
      const sipEnv = ctx.createGain();
      sipEnv.gain.setValueAtTime(0.0001, t);
      sipEnv.gain.linearRampToValueAtTime(0.11, t + 0.04);
      sipEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      sipSrc.connect(bp);
      bp.connect(sipEnv);
      sipEnv.connect(masterGain);
      sipSrc.start(t);
      sipSrc.stop(t + 0.24);

      scheduleTeardown(masterGain, 340);
      return true;
    }

    if (kind === "happy_start") {
      // Cute welcoming two-note joyful chime (E5 -> G5)
      const notes = [659.25, 783.99];
      notes.forEach((freq, idx) => {
        const start = t + idx * 0.09;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq * pitch, start);
        osc.frequency.exponentialRampToValueAtTime(freq * pitch * 1.03, start + 0.08);
        env.gain.setValueAtTime(0.0001, start);
        env.gain.linearRampToValueAtTime(idx === 0 ? 0.18 : 0.22, start + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
        osc.connect(env);
        env.connect(masterGain);
        osc.start(start);
        osc.stop(start + 0.24);
      });
      scheduleTeardown(masterGain, 420);
      return true;
    }

    if (kind === "gentle_laugh") {
      // Soft, warm, age-calibrated airy chuckle pulses for family-dinner moments
      const profile = options?.stageId
        ? FAMILY_DINNER_LAUGH_PROFILES[options.stageId]
        : FAMILY_DINNER_LAUGH_PROFILES.adult_38y;
      const pulses = profile.laughPulses;
      const pulseGap = profile.laughDurationSec / Math.max(1, pulses);
      const laughGainCap = Math.min(0.42, baseVol * profile.laughGainScale * 0.85);
      const noiseBuf = getWhiteNoiseBuffer(ctx);

      for (let p = 0; p < pulses; p += 1) {
        const start = t + p * pulseGap;
        // Soft airy chuckle breath formant
        const airSrc = ctx.createBufferSource();
        airSrc.buffer = noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(
          (620 + p * 38) * pitch * profile.laughPitchMult,
          start
        );
        bp.Q.setValueAtTime(2.8, start);
        const airEnv = ctx.createGain();
        airEnv.gain.setValueAtTime(0.0001, start);
        airEnv.gain.linearRampToValueAtTime(laughGainCap * 0.48, start + 0.018);
        airEnv.gain.exponentialRampToValueAtTime(0.0001, start + pulseGap * 0.92);
        airSrc.connect(bp);
        bp.connect(airEnv);
        airEnv.connect(masterGain);
        airSrc.start(start);
        airSrc.stop(start + pulseGap);

        // Very gentle rounded vocal warmth hum ("hih / huh")
        const osc = ctx.createOscillator();
        const oscEnv = ctx.createGain();
        osc.type = "sine";
        const baseHz = 290 * profile.laughPitchMult * pitch;
        osc.frequency.setValueAtTime(baseHz * (1 + p * 0.03), start);
        osc.frequency.exponentialRampToValueAtTime(baseHz * 0.9, start + pulseGap * 0.85);
        oscEnv.gain.setValueAtTime(0.0001, start);
        oscEnv.gain.linearRampToValueAtTime(laughGainCap * 0.14, start + 0.014);
        oscEnv.gain.exponentialRampToValueAtTime(0.0001, start + pulseGap * 0.88);
        osc.connect(oscEnv);
        oscEnv.connect(masterGain);
        osc.start(start);
        osc.stop(start + pulseGap);
      }

      scheduleTeardown(masterGain, 520);
      return true;
    }

    // happy_finish: joyful ascending major pentatonic celebration ("អ៊ឹម~ ឆ្ងាញ់ណាស់!")
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.075;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = idx % 2 === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq * pitch, start);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.2 - idx * 0.015, start + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, start + (idx === notes.length - 1 ? 0.34 : 0.2));
      osc.connect(env);
      env.connect(masterGain);
      osc.start(start);
      osc.stop(start + 0.36);
    });
    scheduleTeardown(masterGain, 760);
    return true;
  } catch {
    return false;
  }
}
