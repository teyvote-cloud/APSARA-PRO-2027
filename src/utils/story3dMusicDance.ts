import type { AgeSpeechStageId } from "./story3dAgeDialogue.ts";
import { STORY3D_BGM_LIBRARY, type Story3DBgmTrackId } from "./story3dAudio.ts";

export interface AgeMusicDanceProfile {
  stageId: AgeSpeechStageId;
  gender: "male" | "female";
  danceStyleKm: string;
  /** Relative bounce height per beat */
  bounceAmp: number;
  /** Relative lateral body sway */
  swayAmp: number;
  /** Relative waist/shoulder twist around Y */
  twistAmp: number;
  /** Relative head bob / rhythmic nod */
  headBobAmp: number;
  /** Relative head tilt side-to-side */
  headTiltAmp: number;
  /** Forward arm lift base offset (negative lifts forward/up in doll rig) */
  armLiftBase: number;
  /** Arm rhythmic swing / Romvong wrist circle amplitude */
  armSwingAmp: number;
  /** Sideways arm flare amplitude */
  armSpreadAmp: number;
  /** Knee/leg rhythmic stepping amplitude */
  legStepAmp: number;
  /** Beat frequency divisor (1 = full beat, 0.5 = half-time graceful elder groove) */
  beatRateMult: number;
  /** True when arms clap/cup rhythmically together rather than wide alternating groove */
  clapSync: boolean;
}

export interface MusicDanceOverlay {
  active: boolean;
  bpm: number;
  danceWeight: number;
  bodyOffsetY: number;
  bodyTiltZ: number;
  bodyRotY: number;
  headTiltX: number;
  headTiltZ: number;
  leftArmX: number;
  rightArmX: number;
  leftArmZ: number;
  rightArmZ: number;
  leftLegX: number;
  rightLegX: number;
  danceStyleKm: string;
  /** Specific rotating motif label for new Romvong / Saravan dance gestures */
  activeGestureLabelKm: string;
}

export const ROMVONG_GESTURE_LABELS_KM = [
  "ជីបផ្កាឈូកបង្វិលកដៃ",
  "សំពះបត់ម្រាមរាំវង់",
  "បក់ដៃបុស្បាទន់ភ្លន់",
  "បោះជំហានរង្វង់មូល",
] as const;

export const SARAVAN_GESTURE_LABELS_KM = [
  "ទះដៃបុកចង្កេះសារ៉ាវ៉ាន់",
  "រុញស្មាសប្បាយទាក់ចង្វាក់",
  "លើកដៃកៀកចង្កេះបត់ខ្លួន",
  "ហោះដៃរួមចង្វាក់បុណ្យភូមិ",
] as const;

const INACTIVE_OVERLAY: MusicDanceOverlay = {
  active: false,
  bpm: 0,
  danceWeight: 0,
  bodyOffsetY: 0,
  bodyTiltZ: 0,
  bodyRotY: 0,
  headTiltX: 0,
  headTiltZ: 0,
  leftArmX: 0,
  rightArmX: 0,
  leftArmZ: 0,
  rightArmZ: 0,
  leftLegX: 0,
  rightLegX: 0,
  danceStyleKm: "",
  activeGestureLabelKm: "",
};

/**
 * Distinct culturally authentic Khmer dancing & music-listening profiles for
 * ALL 8 age stages (8-month baby -> 83-year elder), male and female.
 */
export function getAgeMusicDanceProfile(
  stageId: AgeSpeechStageId,
  gender: "male" | "female"
): AgeMusicDanceProfile {
  const isF = gender === "female";
  switch (stageId) {
    case "infant_8m":
      return {
        stageId,
        gender,
        danceStyleKm: "ទះដៃលោតសើចតាមភ្លេង",
        bounceAmp: 0.048,
        swayAmp: 0.075,
        twistAmp: 0.08,
        headBobAmp: 0.14,
        headTiltAmp: 0.16,
        armLiftBase: -0.92,
        armSwingAmp: 0.28,
        armSpreadAmp: 0.18,
        legStepAmp: 0.26,
        beatRateMult: 1.5,
        clapSync: true,
      };
    case "child_5y":
      return {
        stageId,
        gender,
        danceStyleKm: isF ? "លោតរាំកុមារីរស់រវើក" : "លោតរាំកុមារារីករាយ",
        bounceAmp: 0.068,
        swayAmp: 0.11,
        twistAmp: 0.18,
        headBobAmp: 0.11,
        headTiltAmp: 0.14,
        armLiftBase: -0.82,
        armSwingAmp: 0.56,
        armSpreadAmp: 0.34,
        legStepAmp: 0.34,
        beatRateMult: 1.25,
        clapSync: false,
      };
    case "teen_14y":
      return {
        stageId,
        gender,
        danceStyleKm: isF ? "រាំបទសម័យ & ក្រវីដៃស្រស់" : "រាំចង្វាក់ហ៊ីបហបសម័យ",
        bounceAmp: 0.052,
        swayAmp: 0.1,
        twistAmp: 0.24,
        headBobAmp: 0.12,
        headTiltAmp: 0.11,
        armLiftBase: isF ? -0.68 : -0.58,
        armSwingAmp: isF ? 0.52 : 0.62,
        armSpreadAmp: isF ? 0.3 : 0.34,
        legStepAmp: 0.28,
        beatRateMult: 1.0,
        clapSync: false,
      };
    case "young_22_23y":
      return {
        stageId,
        gender,
        danceStyleKm: isF ? "រាំវង់យុវតីទន់ភ្លន់" : "រាំវង់យុវជនស្វាហាប់",
        bounceAmp: 0.036,
        swayAmp: isF ? 0.095 : 0.085,
        twistAmp: isF ? 0.2 : 0.24,
        headBobAmp: 0.075,
        headTiltAmp: isF ? 0.13 : 0.08,
        armLiftBase: isF ? -0.88 : -0.78,
        armSwingAmp: isF ? 0.42 : 0.46,
        armSpreadAmp: isF ? 0.28 : 0.24,
        legStepAmp: 0.22,
        beatRateMult: 1.0,
        clapSync: false,
      };
    case "adult_38y":
      return {
        stageId,
        gender,
        danceStyleKm: isF ? "រាំសារ៉ាវ៉ាន់កក់ក្ដៅ" : "រាំវង់វ័យកណ្តាលថ្លៃថ្នូរ",
        bounceAmp: 0.028,
        swayAmp: 0.075,
        twistAmp: 0.16,
        headBobAmp: 0.065,
        headTiltAmp: isF ? 0.1 : 0.065,
        armLiftBase: -0.74,
        armSwingAmp: 0.34,
        armSpreadAmp: 0.22,
        legStepAmp: 0.17,
        beatRateMult: 1.0,
        clapSync: false,
      };
    case "mid_54y":
      return {
        stageId,
        gender,
        danceStyleKm: isF ? "រាំប្រពៃណីស្រទន់សុខសាន្ត" : "បក់ដៃស្តាប់ភ្លេងរមទម",
        bounceAmp: 0.02,
        swayAmp: 0.06,
        twistAmp: 0.12,
        headBobAmp: 0.06,
        headTiltAmp: 0.08,
        armLiftBase: -0.64,
        armSwingAmp: 0.26,
        armSpreadAmp: 0.17,
        legStepAmp: 0.12,
        beatRateMult: 0.75,
        clapSync: false,
      };
    case "senior_68_69y":
      return {
        stageId,
        gender,
        danceStyleKm: isF ? "រាំវង់លោកយាយទន់ល្មើយ" : "រាំវង់លោកតាយឺតៗថ្លៃថ្នូរ",
        bounceAmp: 0.014,
        swayAmp: 0.048,
        twistAmp: 0.09,
        headBobAmp: 0.055,
        headTiltAmp: 0.07,
        armLiftBase: -0.56,
        armSwingAmp: 0.21,
        armSpreadAmp: 0.13,
        legStepAmp: 0.08,
        beatRateMult: 0.5,
        clapSync: false,
      };
    case "elder_83y":
      return {
        stageId,
        gender,
        danceStyleKm: isF ? "ងក់ក្បាលឱ្យពរតាមចង្វាក់ភ្លេង" : "លេងដៃស្តាប់ភ្លេងបុរាណយ៉ាងស្ងប់",
        bounceAmp: 0.008,
        swayAmp: 0.032,
        twistAmp: 0.055,
        headBobAmp: 0.062,
        headTiltAmp: 0.058,
        armLiftBase: -0.44,
        armSwingAmp: 0.14,
        armSpreadAmp: 0.08,
        legStepAmp: 0.035,
        beatRateMult: 0.5,
        clapSync: true,
      };
  }
}

/**
 * Computes a smooth BPM-synced dancing & music-listening pose overlay for any
 * character in any scene when music is actively playing or near the festival stage.
 */
export function computeMusicListenDanceOverlay(params: {
  stageId: AgeSpeechStageId;
  gender: "male" | "female";
  trackId?: Story3DBgmTrackId | null;
  wallTimeSec: number;
  actorSeed: number;
  isSuppressed?: boolean;
  nearMusicStage?: boolean;
  /** True when standing near any placed traditional Khmer musical instrument prop */
  nearKhmerInstrument?: boolean;
  /** Stronger amplitude on the LED dance floor / near live instruments */
  isOnDanceFloor?: boolean;
  isWalking?: boolean;
}): MusicDanceOverlay {
  if (params.isSuppressed) return INACTIVE_OVERLAY;

  const resolvedTrack: Story3DBgmTrackId =
    params.trackId && params.trackId !== "none"
      ? params.trackId
      : params.nearMusicStage || params.nearKhmerInstrument
        ? params.nearKhmerInstrument && !params.nearMusicStage
          ? "romvong_sangkran"
          : "royal_pinpeat"
        : "none";

  if (resolvedTrack === "none") return INACTIVE_OVERLAY;

  const meta = STORY3D_BGM_LIBRARY[resolvedTrack];
  const bpm =
    meta && meta.bpm > 0
      ? meta.bpm
      : params.nearMusicStage || params.nearKhmerInstrument
        ? 104
        : 0;
  if (bpm <= 0) return INACTIVE_OVERLAY;

  const profile = getAgeMusicDanceProfile(params.stageId, params.gender);
  const rawWeight = params.isOnDanceFloor
    ? 1.0
    : params.nearMusicStage || params.nearKhmerInstrument
      ? 0.9
      : 0.68;
  const walkDamp = params.isWalking ? 0.42 : 1.0;
  const w = rawWeight * walkDamp;

  // Authentic Khmer style modulation based on the active track
  const isRomvong = resolvedTrack === "romvong_sangkran";
  const isSaravan = resolvedTrack === "saravan_dance";
  const isMahaori = resolvedTrack === "mahaori_classic";
  const bounceMod = isSaravan ? 1.28 : isRomvong ? 0.92 : isMahaori ? 0.68 : 1.0;
  const armMod = isRomvong ? 1.24 : isSaravan ? 1.18 : isMahaori ? 0.85 : 1.0;
  const headMod = isMahaori ? 1.28 : 1.0;

  const omega = ((bpm / 60) * Math.PI * 2) * profile.beatRateMult;
  const phase = params.wallTimeSec * omega + params.actorSeed * Math.PI * 2;
  const halfPhase = phase * 0.5;
  const beatAbs = Math.abs(Math.sin(phase * 0.5));
  const sway = Math.sin(halfPhase);
  const counterSway = Math.cos(halfPhase);

  const leftArmWave = profile.clapSync ? Math.sin(phase) : sway;
  const rightArmWave = profile.clapSync ? Math.sin(phase) : -sway;

  // Cycle smoothly across 4 authentic choreography motifs every 8 beats for Romvong & Saravan
  const motifIndex = Math.abs(Math.floor(phase / (Math.PI * 8))) % 4;
  const ageVigor =
    params.stageId === "infant_8m"
      ? 0.78
      : params.stageId === "elder_83y"
        ? 0.45
        : params.stageId === "senior_68_69y"
          ? 0.62
          : 1.0;

  let bodyOffsetY = beatAbs * profile.bounceAmp * bounceMod * w;
  let bodyTiltZ = sway * profile.swayAmp * (isSaravan ? 1.18 : 1.0) * w;
  let bodyRotY = counterSway * profile.twistAmp * (isRomvong ? 1.15 : 1.0) * w;
  let headTiltX = beatAbs * profile.headBobAmp * headMod * w;
  let headTiltZ = sway * profile.headTiltAmp * headMod * w;
  let leftArmX = (profile.armLiftBase * armMod + leftArmWave * profile.armSwingAmp * armMod) * w;
  let rightArmX = (profile.armLiftBase * armMod + rightArmWave * profile.armSwingAmp * armMod) * w;
  let leftArmZ =
    (-profile.armSpreadAmp * armMod * (0.55 + 0.45 * Math.abs(leftArmWave)) +
      (profile.clapSync ? Math.max(0, Math.sin(phase)) * 0.22 : 0)) *
    w;
  let rightArmZ =
    (profile.armSpreadAmp * armMod * (0.55 + 0.45 * Math.abs(rightArmWave)) -
      (profile.clapSync ? Math.max(0, Math.sin(phase)) * 0.22 : 0)) *
    w;
  let leftLegX = params.isWalking ? 0 : Math.sin(halfPhase) * profile.legStepAmp * bounceMod * w;
  let rightLegX = params.isWalking ? 0 : -Math.sin(halfPhase) * profile.legStepAmp * bounceMod * w;
  let activeGestureLabelKm = profile.danceStyleKm;

  if (isRomvong) {
    activeGestureLabelKm = ROMVONG_GESTURE_LABELS_KM[motifIndex];
    const swirl = Math.sin(phase * 0.75);
    const swirlCos = Math.cos(phase * 0.75);
    if (motifIndex === 0) {
      // ជីបផ្កាឈូកបង្វិលកដៃ: alternating high-low lotus wrist curl
      leftArmX += -0.22 * ageVigor * swirl * w;
      rightArmX += 0.22 * ageVigor * swirl * w;
      leftArmZ += -0.14 * ageVigor * (0.5 + 0.5 * swirlCos) * w;
      rightArmZ += 0.14 * ageVigor * (0.5 - 0.5 * swirlCos) * w;
      headTiltZ += sway * 0.08 * ageVigor * w;
    } else if (motifIndex === 1) {
      // សំពះបត់ម្រាមរាំវង់: graceful inward-outward palm roll with hip counter-turn
      leftArmZ += 0.16 * ageVigor * Math.sin(phase) * w;
      rightArmZ += -0.16 * ageVigor * Math.sin(phase) * w;
      bodyRotY += Math.sin(phase * 0.5) * 0.12 * ageVigor * w;
    } else if (motifIndex === 2) {
      // បក់ដៃបុស្បាទន់ភ្លន់: sweeping diagonal flower wave lift
      leftArmX += (-0.28 + swirl * 0.18) * ageVigor * w;
      rightArmX += (-0.12 - swirl * 0.18) * ageVigor * w;
      bodyTiltZ += swirlCos * 0.04 * ageVigor * w;
      headTiltZ += -swirl * 0.09 * ageVigor * w;
    } else {
      // បោះជំហានរង្វង់មូល: circular stepping groove with wide soft arc
      if (!params.isWalking) {
        leftLegX += Math.sin(phase * 0.5) * 0.09 * ageVigor * w;
        rightLegX += -Math.sin(phase * 0.5) * 0.09 * ageVigor * w;
      }
      leftArmZ += -0.18 * ageVigor * w;
      rightArmZ += 0.18 * ageVigor * w;
      bodyOffsetY += Math.abs(Math.sin(phase * 0.5)) * 0.012 * ageVigor * w;
    }
  } else if (isSaravan) {
    activeGestureLabelKm = SARAVAN_GESTURE_LABELS_KM[motifIndex];
    const snap = Math.sin(phase);
    const bounce2 = Math.abs(Math.sin(phase));
    if (motifIndex === 0) {
      // ទះដៃបុកចង្កេះសារ៉ាវ៉ាន់: crisp hip bounce & opposing clap sweep
      bodyOffsetY += bounce2 * 0.02 * ageVigor * w;
      leftArmZ += (0.18 * Math.max(0, snap) - 0.12) * ageVigor * w;
      rightArmZ += (-0.18 * Math.max(0, snap) + 0.12) * ageVigor * w;
      bodyRotY += snap * 0.12 * ageVigor * w;
    } else if (motifIndex === 1) {
      // រុញស្មាសប្បាយទាក់ចង្វាក់: playful alternating shoulder push & nod
      leftArmX += snap * 0.24 * ageVigor * w;
      rightArmX += -snap * 0.24 * ageVigor * w;
      headTiltX += bounce2 * 0.07 * ageVigor * w;
      bodyTiltZ += snap * 0.045 * ageVigor * w;
    } else if (motifIndex === 2) {
      // លើកដៃកៀកចង្កេះបត់ខ្លួន: lively waist twist with alternating raised cheer arm
      leftArmX += -0.34 * Math.max(0, snap) * ageVigor * w;
      rightArmX += -0.34 * Math.max(0, -snap) * ageVigor * w;
      bodyRotY += Math.cos(phase * 0.5) * 0.16 * ageVigor * w;
      if (!params.isWalking) {
        leftLegX += Math.sin(phase) * 0.1 * ageVigor * w;
        rightLegX += -Math.sin(phase) * 0.1 * ageVigor * w;
      }
    } else {
      // ហោះដៃរួមចង្វាក់បុណ្យភូមិ: celebratory open-arm festival arc & double bounce
      bodyOffsetY += Math.abs(Math.sin(phase * 1.5)) * 0.018 * ageVigor * w;
      leftArmX += -0.26 * ageVigor * w;
      rightArmX += -0.26 * ageVigor * w;
      leftArmZ += -0.24 * ageVigor * (0.6 + 0.4 * bounce2) * w;
      rightArmZ += 0.24 * ageVigor * (0.6 + 0.4 * bounce2) * w;
      headTiltZ += Math.sin(phase * 0.5) * 0.09 * ageVigor * w;
    }
  }

  return {
    active: true,
    bpm,
    danceWeight: w,
    bodyOffsetY,
    bodyTiltZ,
    bodyRotY,
    headTiltX,
    headTiltZ,
    leftArmX,
    rightArmX,
    leftArmZ,
    rightArmZ,
    leftLegX,
    rightLegX,
    danceStyleKm: isRomvong
      ? "រាំវង់ប្រពៃណីខ្មែរ"
      : isSaravan
        ? "រាំសារ៉ាវ៉ាន់រស់រវើក"
        : isMahaori
          ? "ស្តាប់ភ្លេងមហោរីស្រទន់"
          : profile.danceStyleKm,
    activeGestureLabelKm,
  };
}

/**
 * Authentic pure-Khmer age- and gender-matched reaction lines when a character
 * recognizes the playing music track or approaches/plays one of the 20 instruments.
 */
export function getKhmerMusicReactionLine(
  stageId: AgeSpeechStageId,
  gender: "male" | "female",
  trackId: Story3DBgmTrackId,
  instrumentLabelKm?: string,
  seedIndex = 0
): string {
  const trackMeta = STORY3D_BGM_LIBRARY[trackId] ?? STORY3D_BGM_LIBRARY.royal_pinpeat;
  const trackTitle = trackMeta.id === "none" ? "តន្ត្រីពិធីបុណ្យ" : trackMeta.titleKm;
  const inst = (instrumentLabelKm || "").trim();
  const isF = gender === "female";

  const poolByStage: Record<AgeSpeechStageId, readonly string[]> = {
    infant_8m: isF
      ? [
          inst ? `អា... ហ៊ឹហ៊ឹ! ${inst}!` : "អា... ហ៊ឹ! តន្ត្រី!",
          "ប៉ា ម៉ាក់... តាដា! (ទះដៃលោតរាំ)",
        ]
      : [
          inst ? `អ៊ែ... អ៊ឺ! ${inst}!` : "អ៊ែ... ប៉ា! ភ្លេង!",
          "ហ៊ឹហ៊ឹ... ម៉ាំៗ! (លោតសើចតាមចង្វាក់)",
        ],
    child_5y: isF
      ? [
          inst
            ? `ម៉ាក់ប៉ា! អូនចង់លេង${inst} និងរាំបទ${trackTitle}!`
            : `យ៉េ! បទ${trackTitle}ពិរោះណាស់ អូនចង់លោតរាំ!`,
          "មករាំវង់ជុំគ្នាឡើង សប្បាយខ្លាំងណាស់!",
        ]
      : [
          inst
            ? `ប៉ាម៉ាក់! កូនចង់សាកលេង${inst}តាមចង្វាក់ភ្លេង!`
            : `វ៉ោវ! បទ${trackTitle}កន្ត្រាក់អារម្មណ៍ណាស់ កូនរាំហើយ!`,
          "ភ្លេងឮពីរោះណាស់ មកលោតរាំជាមួយគ្នា!",
        ],
    teen_14y: isF
      ? [
          inst
            ? `ឡូយណាស់! ខ្ញុំចូលចិត្តសំឡេង${inst}ក្នុងបទ${trackTitle}!`
            : `បទ${trackTitle}នេះញាក់កន្ត្រាក់អារម្មណ៍មែនទែន រាំឡើង!`,
          "តោះចាប់ចង្វាក់រាំលេងលើឆាកភ្លើងពណ៌ទាំងអស់គ្នា!",
        ]
      : [
          inst
            ? `អេមណាស់! សាកលេង${inst}ជាមួយបទ${trackTitle}សិន!`
            : `ចង្វាក់បទ${trackTitle}នេះកប់ស៊េរីណាស់!`,
          "តោះឡើងរាំឱ្យកក្រើកឆាកតន្ត្រី!",
        ],
    young_22_23y: isF
      ? [
          inst
            ? `សំនៀង${inst}រណ្តំចិត្តណាស់ ផ្សំជាមួយបទ${trackTitle}ពិតជាពីរោះ!`
            : `បងអើយ បទ${trackTitle}នេះពិរោះណាស់ តោះយើងរាំវង់ជាមួយគ្នា!`,
          "ចង្វាក់ភ្លេងនេះធ្វើឱ្យចង់រាំមិនចេះនឿយហត់សោះ!",
        ]
      : [
          inst
            ? `អូនអើយ សំឡេង${inst}ត្រូវនឹងបទ${trackTitle}ណាស់!`
            : `បទ${trackTitle}ពិរោះអស្ចារ្យណាស់ តោះចេញរាំវង់លេង!`,
          "តន្ត្រីបុរាណលាយសម័យបែបនេះ រស់រវើកមែនទែន!",
        ],
    adult_38y: isF
      ? [
          inst
            ? `ស្តាប់${inst}លេងបទ${trackTitle}ទៅ ពិតជាស្រស់ស្រាយចិត្តណាស់!`
            : `ភ្លេង${trackTitle}នេះរំឭកដល់បុណ្យភូមិស្រុកយើងណាស់!`,
          "កូនៗមករាំលេងជាមួយម៉ាក់ប៉ាណា សប្បាយរីករាយណាស់!",
        ]
      : [
          inst
            ? `ខ្ញុំពេញចិត្តសំឡេង${inst}ណាស់ ប្រគំត្រូវនឹងបទ${trackTitle}!`
            : `បទ${trackTitle}លាន់ឮរំពងកណ្តាលធម្មជាតិ ពិតជាពិរោះ!`,
          "យើងរាំសារ៉ាវ៉ាន់ជួបជុំគ្រួសារទាំងអស់គ្នាទៅ!",
        ],
    mid_54y: isF
      ? [
          inst
            ? `ពិតជាពីរោះណាស់ សំឡេង${inst}ធ្វើឱ្យបេះដូងធូរស្រាល!`
            : `ស្តាប់បទ${trackTitle}នេះហើយ នឹកកាលនៅក្មេងណាស់កូនអើយ!`,
          "តោះពូមីង ចៅៗ មករាំលេងសុខសាន្តជាមួយគ្នា!",
        ]
      : [
          inst
            ? `ក្បាច់${inst}នេះរណ្តំចិត្តណាស់ ប្រគំបទ${trackTitle}បានល្អ!`
            : `តន្ត្រី${trackTitle}នេះនាំឱ្យភូមិយើងមានភាពកក់ក្ដៅណាស់!`,
          "ស្តាប់ភ្លេងបក់ដៃតិចៗ ពិតជាមានសេចក្ដីសុខ!",
        ],
    senior_68_69y: isF
      ? [
          inst
            ? `ចៅអើយ យាយស្គាល់${inst}នេះច្បាស់ណាស់ ពីរោះដូចសម័យដើម!`
            : `បទ${trackTitle}នេះពិរោះត្រជាក់ចិត្ត យាយចង់រាំវង់យឺតៗ!`,
          "កូនចៅរាំសប្បាយទៅ យាយអង្គុយមើល និងបក់ដៃតាម!",
        ]
      : [
          inst
            ? `តាចាំបានថា${inst}ជាមរតកតន្ត្រីដ៏មានតម្លៃរបស់ខ្មែរយើង!`
            : `ភ្លេង${trackTitle}លេងត្រូវចង្វាក់ណាស់ តាចង់រាំលេងដែរ!`,
          "សប្បាយចិត្តណាស់ដែលឃើញក្មេងៗចេះស្រឡាញ់តន្ត្រីខ្មែរ!",
        ],
    elder_83y: isF
      ? [
          inst
            ? `អូយ... ${inst}លេងបទ${trackTitle}ពីរោះណាស់ យាយសូមឱ្យពរកូនចៅសុខសប្បាយ!`
            : `ស្តាប់បទ${trackTitle}នេះទៅ យាយញញឹមងក់ក្បាលតាមចង្វាក់ភ្លេង!`,
          "តន្ត្រីនេះរក្សាព្រលឹងខ្មែរយើងបានល្អណាស់ចៅអើយ!",
        ]
      : [
          inst
            ? `ពិរោះណាស់ចៅ... សំនៀង${inst}ក្នុងបទ${trackTitle}ធ្វើឱ្យតាចងចាំអនុស្សាវរីយ៍ចាស់!`
            : `បទ${trackTitle}នេះស្ងប់ស្ងាត់ថ្លៃថ្នូរ តាឱ្យពរកូនចៅទាំងអស់!`,
          "មានភ្លេងបុរាណ និងសម័យជួបជុំបែបនេះ តាសប្បាយចិត្តណាស់!",
        ],
  };

  const options = poolByStage[stageId];
  const idx = Math.abs(Math.floor(seedIndex)) % options.length;
  return options[idx];
}

export type KhmerInstrumentPlayStyle = "mallet" | "bow" | "pluck" | "wind" | "drum";

export interface KhmerInstrumentPlayPose {
  active: boolean;
  style: KhmerInstrumentPlayStyle;
  styleLabelKm: string;
  bodyOffsetY: number;
  bodyTiltZ: number;
  bodyRotY: number;
  headTiltX: number;
  headTiltZ: number;
  leftArmX: number;
  leftArmY: number;
  leftArmZ: number;
  rightArmX: number;
  rightArmY: number;
  rightArmZ: number;
}

export const KHMER_20_INSTRUMENT_TYPES = [
  "khmer_music_roneat_ek",
  "khmer_music_roneat_thung",
  "khmer_music_roneat_dek",
  "khmer_music_kong_vong_thom",
  "khmer_music_kong_vong_touch",
  "khmer_music_kong_chhmol",
  "khmer_music_takhe",
  "khmer_music_chapei",
  "khmer_music_tro_ou",
  "khmer_music_tro_sau",
  "khmer_music_tro_khmer",
  "khmer_music_khim",
  "khmer_music_khloy",
  "khmer_music_sralai",
  "khmer_music_pey_pok",
  "khmer_music_snao",
  "khmer_music_skor_thom",
  "khmer_music_sampho",
  "khmer_music_skor_dai",
  "khmer_music_chhing_krap",
] as const;

export type Khmer20InstrumentType = (typeof KHMER_20_INSTRUMENT_TYPES)[number];

export const KHMER_30_INSTRUMENT_TYPES = [
  ...KHMER_20_INSTRUMENT_TYPES,
  "khmer_music_skor_reang",
  "khmer_music_skor_dai_arak",
  "khmer_music_chhing_meas",
  "khmer_music_skor_yike",
  "khmer_music_krap_thom",
  "khmer_music_pin_angkor",
  "khmer_music_chapey_touch",
  "khmer_music_kong_skor",
  "khmer_music_pey_prabauh",
  "khmer_music_skor_chhayam",
] as const;

export type Khmer30InstrumentType = (typeof KHMER_30_INSTRUMENT_TYPES)[number];

/**
 * Classifies all 30 traditional Khmer instruments into 5 visually distinct
 * playing gestures (mallet strike, bow sweep, string pluck, wind pipe, drum/cymbal).
 */
export function getKhmerInstrumentPlayStyle(propType: string): KhmerInstrumentPlayStyle {
  switch (propType) {
    case "khmer_music_roneat_ek":
    case "khmer_music_roneat_thung":
    case "khmer_music_roneat_dek":
    case "khmer_music_kong_vong_thom":
    case "khmer_music_kong_vong_touch":
    case "khmer_music_kong_chhmol":
    case "khmer_music_kong_skor":
    case "khmer_music_khim":
      return "mallet";
    case "khmer_music_tro_ou":
    case "khmer_music_tro_sau":
    case "khmer_music_tro_khmer":
      return "bow";
    case "khmer_music_takhe":
    case "khmer_music_chapei":
    case "khmer_music_pin_angkor":
    case "khmer_music_chapey_touch":
      return "pluck";
    case "khmer_music_khloy":
    case "khmer_music_sralai":
    case "khmer_music_pey_pok":
    case "khmer_music_snao":
    case "khmer_music_pey_prabauh":
      return "wind";
    case "khmer_music_skor_thom":
    case "khmer_music_sampho":
    case "khmer_music_skor_dai":
    case "khmer_music_skor_reang":
    case "khmer_music_skor_dai_arak":
    case "khmer_music_skor_yike":
    case "khmer_music_skor_chhayam":
    case "khmer_music_chhing_krap":
    case "khmer_music_chhing_meas":
    case "khmer_music_krap_thom":
      return "drum";
    default:
      return "mallet";
  }
}

export function getKhmerInstrumentPlayStyleLabelKm(style: KhmerInstrumentPlayStyle): string {
  switch (style) {
    case "mallet":
      return "គោះអន្លូងតាមចង្វាក់";
    case "bow":
      return "កូតទ្រតាមសំនៀង";
    case "pluck":
      return "ដេញខ្សែរណ្តំចិត្ត";
    case "wind":
      return "ផ្លុំបំបែកសំនៀង";
    case "drum":
      return "ទះស្គរ-គោះឈិង";
  }
}

const INACTIVE_PLAY_POSE: KhmerInstrumentPlayPose = {
  active: false,
  style: "mallet",
  styleLabelKm: "",
  bodyOffsetY: 0,
  bodyTiltZ: 0,
  bodyRotY: 0,
  headTiltX: 0,
  headTiltZ: 0,
  leftArmX: 0,
  leftArmY: 0,
  leftArmZ: 0,
  rightArmX: 0,
  rightArmY: 0,
  rightArmZ: 0,
};

/**
 * Computes age- and gender-appropriate instrument playing posture and rhythmic
 * arm/head gestures for any character (8-month baby to 83-year elder) playing
 * any of the 20 traditional Khmer musical instruments.
 */
export function computeKhmerInstrumentPlayPose(params: {
  propType: string;
  stageId: AgeSpeechStageId;
  gender: "male" | "female";
  bpm: number;
  wallTimeSec: number;
  actorSeed: number;
  weight: number;
}): KhmerInstrumentPlayPose {
  const w = Math.max(0, Math.min(1, params.weight));
  if (w <= 0.01) return INACTIVE_PLAY_POSE;

  const style = getKhmerInstrumentPlayStyle(params.propType);
  const styleLabelKm = getKhmerInstrumentPlayStyleLabelKm(style);
  const profile = getAgeMusicDanceProfile(params.stageId, params.gender);
  const bpm = params.bpm > 0 ? params.bpm : 104;

  // Age-specific play vigor: infants bounce & tap joyfully; elders play gracefully & measuredly
  const isInfant = params.stageId === "infant_8m";
  const isChild = params.stageId === "child_5y";
  const isElder = params.stageId === "senior_68_69y" || params.stageId === "elder_83y";
  const vigor = isInfant ? 0.92 : isChild ? 1.12 : isElder ? 0.68 : 1.0;
  const tempoScale = isInfant ? 1.25 : isElder ? 0.72 : 1.0;

  const omega = (bpm / 60) * Math.PI * 2 * tempoScale;
  const phase = params.wallTimeSec * omega + params.actorSeed * Math.PI * 2;
  const beatFast = Math.sin(phase * 2);
  const beatSlow = Math.sin(phase * 0.5);
  const beatAbs = Math.abs(Math.sin(phase));
  const femaleGrace = params.gender === "female" ? 1.08 : 0.96;

  let lArmX = 0;
  let lArmY = 0;
  let lArmZ = 0;
  let rArmX = 0;
  let rArmY = 0;
  let rArmZ = 0;
  let headX = 0;
  let headZ = 0;
  let bodyY = 0;
  let bodyZ = 0;
  let bodyRotY = 0;

  switch (style) {
    case "mallet": {
      // Alternating curved mallet strikes over xylophone bars / gong circle / hammered dulcimer
      const lStrike = Math.max(0, Math.sin(phase * 2));
      const rStrike = Math.max(0, -Math.sin(phase * 2));
      lArmX = -1.08 + lStrike * 0.42 * vigor;
      rArmX = -1.08 + rStrike * 0.42 * vigor;
      lArmY = -0.18 + Math.sin(phase * 0.5) * 0.14;
      rArmY = 0.18 - Math.sin(phase * 0.5) * 0.14;
      lArmZ = -0.26 - beatSlow * 0.08 * vigor;
      rArmZ = 0.26 - beatSlow * 0.08 * vigor;
      headX = 0.16 + beatAbs * 0.08 * vigor;
      headZ = beatSlow * 0.09 * femaleGrace;
      bodyY = beatAbs * profile.bounceAmp * 0.65;
      bodyZ = beatSlow * 0.045 * vigor;
      bodyRotY = Math.sin(phase * 0.45) * 0.12 * vigor;
      break;
    }
    case "bow": {
      // Left hand upright on neck; right hand drawing smooth bow sweep across Tro strings
      const bowSweep = Math.sin(phase * 0.95);
      lArmX = -1.24 + Math.sin(phase * 0.5) * 0.05;
      lArmY = -0.28;
      lArmZ = -0.16;
      rArmX = -0.92 + bowSweep * 0.18 * vigor;
      rArmY = 0.24 - bowSweep * 0.28 * vigor;
      rArmZ = 0.34 + bowSweep * 0.26 * vigor;
      headX = 0.12 + Math.abs(bowSweep) * 0.06;
      headZ = bowSweep * 0.12 * femaleGrace;
      bodyY = beatAbs * profile.bounceAmp * 0.4;
      bodyZ = bowSweep * 0.05 * vigor;
      bodyRotY = bowSweep * 0.08 * vigor;
      break;
    }
    case "pluck": {
      // Left hand fretting along wooden neck; right hand plucking Takhe / Chapei strings
      const pluck = Math.sin(phase * 2.1);
      lArmX = -1.04 + Math.sin(phase * 0.5) * 0.08;
      lArmY = -0.34;
      lArmZ = -0.22;
      rArmX = -0.84 + pluck * 0.22 * vigor;
      rArmY = 0.26;
      rArmZ = 0.18 + Math.abs(pluck) * 0.1 * vigor;
      headX = 0.14 + beatAbs * 0.07 * vigor;
      headZ = beatSlow * 0.1 * femaleGrace;
      bodyY = beatAbs * profile.bounceAmp * 0.5;
      bodyZ = beatSlow * 0.048 * vigor;
      bodyRotY = -0.1 + beatSlow * 0.07 * vigor;
      break;
    }
    case "wind": {
      // Both hands raised cleanly holding bamboo Khloy / Sralai / Pey Pok / Snao near mouth
      const breathe = Math.sin(phase * 0.65);
      const fingerFlutter = Math.sin(phase * 4.2) * 0.05 * vigor;
      lArmX = -1.48 + breathe * 0.06 + fingerFlutter;
      rArmX = -1.44 + breathe * 0.06 - fingerFlutter;
      lArmY = -0.22;
      lArmZ = -0.06;
      rArmY = 0.22;
      rArmZ = 0.06;
      headX = -0.08 + breathe * 0.08;
      headZ = beatSlow * 0.11 * femaleGrace;
      bodyY = beatAbs * profile.bounceAmp * 0.35;
      bodyZ = beatSlow * 0.055 * vigor;
      bodyRotY = beatSlow * 0.11 * vigor;
      break;
    }
    case "drum": {
      // Rhythmic two-hand drum slap or Chhing/Krap cymbal clap on the beat
      const isCymbal =
        params.propType === "khmer_music_chhing_krap" ||
        params.propType === "khmer_music_chhing_meas" ||
        params.propType === "khmer_music_krap_thom";
      if (isCymbal) {
        const clap = Math.sin(phase * 1.5);
        const apart = Math.max(0, -clap);
        lArmX = -1.16 + clap * 0.1 * vigor;
        rArmX = -1.16 + clap * 0.1 * vigor;
        lArmZ = -0.12 - apart * 0.26 * vigor;
        rArmZ = 0.12 + apart * 0.26 * vigor;
        lArmY = -0.26;
        rArmY = 0.26;
      } else {
        const lHit = Math.max(0, beatFast);
        const rHit = Math.max(0, -beatFast);
        lArmX = -0.96 + lHit * 0.5 * vigor;
        rArmX = -0.96 + rHit * 0.5 * vigor;
        lArmZ = -0.32;
        rArmZ = 0.32;
        lArmY = -0.1;
        rArmY = 0.1;
      }
      headX = 0.1 + beatAbs * 0.11 * vigor;
      headZ = beatSlow * 0.08;
      bodyY = beatAbs * profile.bounceAmp * 0.85;
      bodyZ = beatSlow * 0.055 * vigor;
      bodyRotY = Math.sin(phase * 0.5) * 0.1 * vigor;
      break;
    }
  }

  return {
    active: true,
    style,
    styleLabelKm,
    bodyOffsetY: bodyY * w,
    bodyTiltZ: bodyZ * w,
    bodyRotY: bodyRotY * w,
    headTiltX: headX * w,
    headTiltZ: headZ * w,
    leftArmX: lArmX * w,
    leftArmY: lArmY * w,
    leftArmZ: lArmZ * w,
    rightArmX: rArmX * w,
    rightArmY: rArmY * w,
    rightArmZ: rArmZ * w,
  };
}

export interface KhmerEnsembleSlot {
  propType: Khmer30InstrumentType;
  x: number;
  z: number;
  rotationY: number;
}

/**
 * Computes a clean, non-overlapping 3-row semicircular traditional Khmer orchestra
 * layout for all 30 instruments facing the central stage/audience.
 */
export function buildKhmerEnsembleLayout(centerX = 0, centerZ = -0.8): KhmerEnsembleSlot[] {
  const slots: KhmerEnsembleSlot[] = [];
  // Front arc (9 melodic, cymbal & bowed/plucked instruments)
  const frontArc: readonly Khmer30InstrumentType[] = [
    "khmer_music_chhing_krap",
    "khmer_music_khloy",
    "khmer_music_tro_ou",
    "khmer_music_takhe",
    "khmer_music_roneat_ek",
    "khmer_music_khim",
    "khmer_music_tro_sau",
    "khmer_music_sralai",
    "khmer_music_chapei",
  ];
  // Middle arc (11 gongs, harp, lute, wind pipes & folk drums)
  const midArc: readonly Khmer30InstrumentType[] = [
    "khmer_music_skor_dai",
    "khmer_music_pey_pok",
    "khmer_music_kong_vong_touch",
    "khmer_music_roneat_dek",
    "khmer_music_sampho",
    "khmer_music_skor_thom",
    "khmer_music_kong_vong_thom",
    "khmer_music_roneat_thung",
    "khmer_music_kong_chhmol",
    "khmer_music_tro_khmer",
    "khmer_music_snao",
  ];
  // Back arc (10 additional heritage Khmer drums, golden cymbals, Angkor harp & oboe)
  const backArc: readonly Khmer30InstrumentType[] = [
    "khmer_music_skor_dai_arak",
    "khmer_music_chhing_meas",
    "khmer_music_krap_thom",
    "khmer_music_skor_reang",
    "khmer_music_skor_yike",
    "khmer_music_pin_angkor",
    "khmer_music_chapey_touch",
    "khmer_music_kong_skor",
    "khmer_music_pey_prabauh",
    "khmer_music_skor_chhayam",
  ];

  const placeArc = (items: readonly Khmer30InstrumentType[], radiusX: number, radiusZ: number, zShift: number) => {
    const n = items.length;
    for (let i = 0; i < n; i += 1) {
      const t = n <= 1 ? 0.5 : i / (n - 1);
      const angle = Math.PI * (0.1 + t * 0.8);
      const x = centerX - Math.cos(angle) * radiusX;
      const z = centerZ - Math.sin(angle) * radiusZ + zShift;
      const rotationY = Math.atan2(centerX - x, centerZ + 2.8 - z);
      slots.push({
        propType: items[i],
        x: Math.round(x * 100) / 100,
        z: Math.round(z * 100) / 100,
        rotationY: Math.round(rotationY * 100) / 100,
      });
    }
  };

  placeArc(frontArc, 5.4, 2.35, 1.55);
  placeArc(midArc, 7.1, 3.65, 0.35);
  placeArc(backArc, 8.8, 4.95, -0.85);
  return slots;
}

