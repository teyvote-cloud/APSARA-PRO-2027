import {
  DOLL_EMOTIONS,
  DOLL_EMOTION_CATALOG,
  DOLL_EMOTION_LIGHTING_CATALOG,
  EMOTION_GROUPS,
  EMOTION_GROUP_CATALOG,
  LEGACY_EMOTION_ALIASES,
  buildCombinedEmotionPrompt,
  getEmotionsByGroup,
  isValidDollEmotion,
  normalizeDollEmotion,
  resolveEmotionLightingProfile,
  resolveSmartSocialReaction,
} from "./emotionCatalog.ts";
import type {
  DollEmotion,
  DollEmotionMeta,
  DollEmotionSelection,
  EmotionCueArchetype,
  EmotionGoldenTint,
  EmotionGroup,
  EmotionGroupMeta,
  EmotionLightingProfile,
  EmotionPosePreset,
  LegacyDollEmotionAlias,
  MappedBreathLevel,
  MappedVoiceEmotionKey,
  SmartSocialReaction,
  SocialRelationshipTag,
} from "./emotionCatalog.ts";

export {
  DOLL_EMOTIONS,
  DOLL_EMOTION_CATALOG,
  DOLL_EMOTION_LIGHTING_CATALOG,
  EMOTION_GROUPS,
  EMOTION_GROUP_CATALOG,
  LEGACY_EMOTION_ALIASES,
  buildCombinedEmotionPrompt,
  getEmotionsByGroup,
  isValidDollEmotion,
  normalizeDollEmotion,
  resolveEmotionLightingProfile,
  resolveSmartSocialReaction,
};
export type {
  DollEmotion,
  DollEmotionMeta,
  DollEmotionSelection,
  EmotionCueArchetype,
  EmotionGoldenTint,
  EmotionGroup,
  EmotionGroupMeta,
  EmotionLightingProfile,
  EmotionPosePreset,
  LegacyDollEmotionAlias,
  MappedBreathLevel,
  MappedVoiceEmotionKey,
  SmartSocialReaction,
  SocialRelationshipTag,
};

export type DollGesture =
  | "walk"
  | "skip"
  | "wave"
  | "spin"
  | "dance"
  | "bow"
  | "cheer_hop"
  | "salute"
  | "wiggle"
  | "tiptoe";

export type DollBehaviorState =
  | "roam"
  | "approach_button"
  | "jump_up"
  | "bonk_button"
  | "celebrate"
  | "idle_gesture"
  | "gather_chat"
  | "sit_on_button"
  | "play_fight"
  | "knockback_hop"
  | "dialogue_speak"
  | "dialogue_listen"
  | "logo_walk_to_door"
  | "logo_open_door"
  | "logo_enter_door"
  | "logo_sleeping"
  | "logo_exit_door";

export type DollPlayStyle =
  | "roam"
  | "gather"
  | "sit_buttons"
  | "play_fight"
  | "dialogue"
  | "logo_sleep";

export const DOLL_PLAY_STYLES: readonly DollPlayStyle[] = [
  "roam",
  "gather",
  "sit_buttons",
  "play_fight",
  "dialogue",
  "logo_sleep",
] as const;

export interface DollPlayStyleMeta {
  id: DollPlayStyle;
  labelKm: string;
  descKm: string;
}

export const DOLL_PLAY_STYLE_CATALOG: Record<DollPlayStyle, DollPlayStyleMeta> = {
  roam: {
    id: "roam",
    labelKm: "ដើរលេង",
    descKm: "ដើរលេង និងវ៉ៃប៊ូតុង",
  },
  gather: {
    id: "gather",
    labelKm: "ជួបជុំគ្នា",
    descKm: "មកជួបជុំរាំលេងជុំវិញគ្នា",
  },
  sit_buttons: {
    id: "sit_buttons",
    labelKm: "អង្គុយលើប៊ូតុង",
    descKm: "អង្គុយយោលជើងលេងលើប៊ូតុង",
  },
  play_fight: {
    id: "play_fight",
    labelKm: "ប្រលែងឈ្លោះគ្នា",
    descKm: "ចាប់គូប្រលែង និងវ៉ៃគ្នាលេង",
  },
  dialogue: {
    id: "dialogue",
    labelKm: "សន្ទនាគ្នា",
    descKm: "និយាយតាមសំឡេង កាយវិការស់រវើក",
  },
  logo_sleep: {
    id: "logo_sleep",
    labelKm: "ចូលដេក Logo",
    descKm: "បើកទ្វារ Logo ចូលដេក & ចេញមកវិញ",
  },
};

export type LogoSleepPhase =
  | "walk_in"
  | "open_in"
  | "enter"
  | "sleep"
  | "open_out"
  | "exit"
  | "awake_play";

export type LogoDoorVisualState = "closed" | "open" | "sleeping";

export interface LogoSleepController {
  phase: LogoSleepPhase;
  timer: number;
  sleepDurationSec: number;
  awakeDurationSec: number;
}

import type { SpeechEnvelopeSample, SpeechMouthShape } from "./speechViseme";

export interface DollDialogueSnapshot {
  isPlaying: boolean;
  isSpeaking: boolean;
  speakerKey: string;
  speakerName: string;
  /** 0..1 speaking mouth/gesture energy envelope */
  energy: number;
  /** Optional real-time speech formant envelope sample from ApsaraVox audio */
  envelope?: SpeechEnvelopeSample;
  /** Optional smoothed articulated mouth shape keyed to the active envelope */
  mouthShape?: SpeechMouthShape;
}

export interface DollPeerContext {
  index: number;
  count: number;
  gatherCenter: { x: number; y: number };
  rivalX?: number;
  rivalY?: number;
  /** Active speaker index in dialogue mode (-1 when none) */
  speakerIndex?: number;
  /** Current speaker position so listeners turn naturally toward them */
  speakerX?: number;
  /** Current speaker position Y */
  speakerY?: number;
  /** Current emotion of nearest/partner peer or active speaker for smart reactions */
  peerEmotion?: DollEmotion;
  /** 0..1 live speech amplitude for lip-sync and expressive gestures */
  speechEnergy?: number;
  /** True when live audio/video playback is driving the conversation */
  isAudioActive?: boolean;
  /** Logo door coordinates & phase for logo_sleep mode */
  logoDoor?: {
    x: number;
    y: number;
    phase: LogoSleepPhase;
    phaseElapsed: number;
  };
}

export interface DollSparkleEvent {
  x: number;
  y: number;
  kind: "bonk" | "clash" | "heart";
}

export const DOLL_GESTURES: readonly DollGesture[] = [
  "walk",
  "skip",
  "wave",
  "spin",
  "dance",
  "bow",
  "cheer_hop",
  "salute",
  "wiggle",
  "tiptoe",
] as const;

export type DollCharacterId =
  | "apsara"
  | "hanuman"
  | "lotus"
  | "elephant"
  | "khmer_woman"
  | "khmer_man"
  | "khmer_elder"
  | "khmer_kid"
  | "khmer_krama_man"
  | "khmer_grandma"
  | "khmer_krama_boy"
  | "golden_khmer_boy"
  | "khmer_ghost_woman"
  | "chinese_man"
  | "chinese_woman"
  | "chinese_elder"
  | "chinese_kid"
  | "japanese_man"
  | "japanese_woman"
  | "japanese_elder"
  | "japanese_kid"
  | "japanese_yurei"
  | "indian_man"
  | "indian_woman"
  | "indian_elder"
  | "indian_kid"
  | "cn_male_baby_8m"
  | "cn_male_boy_5y"
  | "cn_male_teen_14y"
  | "cn_male_young_23y"
  | "cn_male_adult_38y"
  | "cn_male_mid_54y"
  | "cn_male_senior_69y"
  | "cn_male_elder_83y"
  | "cn_female_baby_8m"
  | "cn_female_girl_5y"
  | "cn_female_teen_14y"
  | "cn_female_young_22y"
  | "cn_female_adult_38y"
  | "cn_female_mid_54y"
  | "cn_female_senior_68y"
  | "cn_female_elder_83y"
  | "kh_female_baby_8m"
  | "kh_female_girl_5y"
  | "kh_female_teen_14y"
  | "kh_female_teen_15y"
  | "kh_female_young_22y"
  | "kh_female_adult_38y"
  | "kh_female_mid_54y"
  | "kh_female_senior_68y"
  | "kh_female_elder_83y"
  | "kh_male_baby_8m"
  | "kh_male_boy_5y"
  | "kh_male_teen_14y"
  | "kh_male_teen_15y"
  | "kh_male_young_23y"
  | "kh_male_adult_38y"
  | "kh_male_mid_54y"
  | "kh_male_senior_69y"
  | "kh_male_elder_83y"
  | "jp_male_baby_8m"
  | "jp_male_boy_5y"
  | "jp_male_teen_14y"
  | "jp_male_young_23y"
  | "jp_male_adult_38y"
  | "jp_male_mid_54y"
  | "jp_male_senior_69y"
  | "jp_male_elder_83y"
  | "jp_female_baby_8m"
  | "jp_female_girl_5y"
  | "jp_female_teen_14y"
  | "jp_female_young_22y"
  | "jp_female_adult_38y"
  | "jp_female_mid_54y"
  | "jp_female_senior_68y"
  | "jp_female_elder_83y"
  | "kr_male_baby_8m"
  | "kr_male_boy_5y"
  | "kr_male_teen_14y"
  | "kr_male_young_23y"
  | "kr_male_adult_38y"
  | "kr_male_mid_54y"
  | "kr_male_senior_69y"
  | "kr_male_elder_83y"
  | "kr_female_baby_8m"
  | "kr_female_girl_5y"
  | "kr_female_teen_14y"
  | "kr_female_young_22y"
  | "kr_female_adult_38y"
  | "kr_female_mid_54y"
  | "kr_female_senior_68y"
  | "kr_female_elder_83y"
  | "in_male_baby_8m"
  | "in_male_boy_5y"
  | "in_male_teen_14y"
  | "in_male_young_23y"
  | "in_male_adult_38y"
  | "in_male_mid_54y"
  | "in_male_senior_69y"
  | "in_male_elder_83y"
  | "in_female_baby_8m"
  | "in_female_girl_5y"
  | "in_female_teen_14y"
  | "in_female_young_22y"
  | "in_female_adult_38y"
  | "in_female_mid_54y"
  | "in_female_senior_68y"
  | "in_female_elder_83y"
  | "th_male_baby_8m"
  | "th_male_boy_5y"
  | "th_male_teen_14y"
  | "th_male_young_23y"
  | "th_male_adult_38y"
  | "th_male_mid_54y"
  | "th_male_senior_69y"
  | "th_male_elder_83y"
  | "th_female_baby_8m"
  | "th_female_girl_5y"
  | "th_female_teen_14y"
  | "th_female_young_22y"
  | "th_female_adult_38y"
  | "th_female_mid_54y"
  | "th_female_senior_68y"
  | "th_female_elder_83y"
  | "vn_male_baby_8m"
  | "vn_male_boy_5y"
  | "vn_male_teen_14y"
  | "vn_male_young_23y"
  | "vn_male_adult_38y"
  | "vn_male_mid_54y"
  | "vn_male_senior_69y"
  | "vn_male_elder_83y"
  | "vn_female_baby_8m"
  | "vn_female_girl_5y"
  | "vn_female_teen_14y"
  | "vn_female_young_22y"
  | "vn_female_adult_38y"
  | "vn_female_mid_54y"
  | "vn_female_senior_68y"
  | "vn_female_elder_83y"
  | "ph_male_baby_8m"
  | "ph_male_boy_5y"
  | "ph_male_teen_14y"
  | "ph_male_young_23y"
  | "ph_male_adult_38y"
  | "ph_male_mid_54y"
  | "ph_male_senior_69y"
  | "ph_male_elder_83y"
  | "ph_female_baby_8m"
  | "ph_female_girl_5y"
  | "ph_female_teen_14y"
  | "ph_female_young_22y"
  | "ph_female_adult_38y"
  | "ph_female_mid_54y"
  | "ph_female_senior_68y"
  | "ph_female_elder_83y"
  | "my_male_baby_8m"
  | "my_male_boy_5y"
  | "my_male_teen_14y"
  | "my_male_young_23y"
  | "my_male_adult_38y"
  | "my_male_mid_54y"
  | "my_male_senior_69y"
  | "my_male_elder_83y"
  | "my_female_baby_8m"
  | "my_female_girl_5y"
  | "my_female_teen_14y"
  | "my_female_young_22y"
  | "my_female_adult_38y"
  | "my_female_mid_54y"
  | "my_female_senior_68y"
  | "my_female_elder_83y"
  | "en_male_baby_8m"
  | "en_male_boy_5y"
  | "en_male_teen_14y"
  | "en_male_young_23y"
  | "en_male_adult_38y"
  | "en_male_mid_54y"
  | "en_male_senior_69y"
  | "en_male_elder_83y"
  | "en_female_baby_8m"
  | "en_female_girl_5y"
  | "en_female_teen_14y"
  | "en_female_young_22y"
  | "en_female_adult_38y"
  | "en_female_mid_54y"
  | "en_female_senior_68y"
  | "en_female_elder_83y"
  | "fr_male_baby_8m"
  | "fr_male_boy_5y"
  | "fr_male_teen_14y"
  | "fr_male_young_23y"
  | "fr_male_adult_38y"
  | "fr_male_mid_54y"
  | "fr_male_senior_69y"
  | "fr_male_elder_83y"
  | "fr_female_baby_8m"
  | "fr_female_girl_5y"
  | "fr_female_teen_14y"
  | "fr_female_young_22y"
  | "fr_female_adult_38y"
  | "fr_female_mid_54y"
  | "fr_female_senior_68y"
  | "fr_female_elder_83y"
  | "ru_male_baby_8m"
  | "ru_male_boy_5y"
  | "ru_male_teen_14y"
  | "ru_male_young_23y"
  | "ru_male_adult_38y"
  | "ru_male_mid_54y"
  | "ru_male_senior_69y"
  | "ru_male_elder_83y"
  | "ru_female_baby_8m"
  | "ru_female_girl_5y"
  | "ru_female_teen_14y"
  | "ru_female_young_22y"
  | "ru_female_adult_38y"
  | "ru_female_mid_54y"
  | "ru_female_senior_68y"
  | "ru_female_elder_83y"
  | "us_male_baby_8m"
  | "us_male_boy_5y"
  | "us_male_teen_14y"
  | "us_male_young_23y"
  | "us_male_adult_38y"
  | "us_male_mid_54y"
  | "us_male_senior_69y"
  | "us_male_elder_83y"
  | "us_female_baby_8m"
  | "us_female_girl_5y"
  | "us_female_teen_14y"
  | "us_female_young_22y"
  | "us_female_adult_38y"
  | "us_female_mid_54y"
  | "us_female_senior_68y"
  | "us_female_elder_83y"
  | "mn_male_baby_8m"
  | "mn_male_boy_5y"
  | "mn_male_teen_14y"
  | "mn_male_young_23y"
  | "mn_male_adult_38y"
  | "mn_male_mid_54y"
  | "mn_male_senior_69y"
  | "mn_male_elder_83y"
  | "mn_female_baby_8m"
  | "mn_female_girl_5y"
  | "mn_female_teen_14y"
  | "mn_female_young_22y"
  | "mn_female_adult_38y"
  | "mn_female_mid_54y"
  | "mn_female_senior_68y"
  | "mn_female_elder_83y";

export const DOLL_MYTHIC_IDS: readonly DollCharacterId[] = [
  "apsara",
  "hanuman",
  "lotus",
  "elephant",
] as const;

export const DOLL_KRAMA_IDS: readonly DollCharacterId[] = [
  "khmer_krama_man",
  "khmer_grandma",
  "khmer_krama_boy",
  "golden_khmer_boy",
] as const;

export const DOLL_PEOPLE_IDS: readonly DollCharacterId[] = [
  "khmer_woman",
  "khmer_man",
  "khmer_elder",
  "khmer_kid",
  ...DOLL_KRAMA_IDS,
  "khmer_ghost_woman",
] as const;

export const DOLL_CHINESE_IDS: readonly DollCharacterId[] = [
  "chinese_man",
  "chinese_woman",
  "chinese_elder",
  "chinese_kid",
] as const;

export const DOLL_JAPANESE_IDS: readonly DollCharacterId[] = [
  "japanese_man",
  "japanese_woman",
  "japanese_elder",
  "japanese_kid",
  "japanese_yurei",
] as const;

export const DOLL_INDIAN_IDS: readonly DollCharacterId[] = [
  "indian_man",
  "indian_woman",
  "indian_elder",
  "indian_kid",
] as const;

export const DOLL_CHINESE_LIFE_IDS: readonly DollCharacterId[] = [
  "cn_male_baby_8m",
  "cn_male_boy_5y",
  "cn_male_teen_14y",
  "cn_male_young_23y",
  "cn_male_adult_38y",
  "cn_male_mid_54y",
  "cn_male_senior_69y",
  "cn_male_elder_83y",
] as const;

export const DOLL_CHINESE_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "cn_female_baby_8m",
  "cn_female_girl_5y",
  "cn_female_teen_14y",
  "cn_female_young_22y",
  "cn_female_adult_38y",
  "cn_female_mid_54y",
  "cn_female_senior_68y",
  "cn_female_elder_83y",
] as const;

export const DOLL_KHMER_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "kh_female_baby_8m",
  "kh_female_girl_5y",
  "kh_female_teen_14y",
  "kh_female_teen_15y",
  "kh_female_young_22y",
  "kh_female_adult_38y",
  "kh_female_mid_54y",
  "kh_female_senior_68y",
  "kh_female_elder_83y",
] as const;

export const DOLL_KHMER_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "kh_male_baby_8m",
  "kh_male_boy_5y",
  "kh_male_teen_14y",
  "kh_male_teen_15y",
  "kh_male_young_23y",
  "kh_male_adult_38y",
  "kh_male_mid_54y",
  "kh_male_senior_69y",
  "kh_male_elder_83y",
] as const;

export const DOLL_JAPANESE_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "jp_male_baby_8m",
  "jp_male_boy_5y",
  "jp_male_teen_14y",
  "jp_male_young_23y",
  "jp_male_adult_38y",
  "jp_male_mid_54y",
  "jp_male_senior_69y",
  "jp_male_elder_83y",
] as const;

export const DOLL_JAPANESE_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "jp_female_baby_8m",
  "jp_female_girl_5y",
  "jp_female_teen_14y",
  "jp_female_young_22y",
  "jp_female_adult_38y",
  "jp_female_mid_54y",
  "jp_female_senior_68y",
  "jp_female_elder_83y",
] as const;

export const DOLL_KOREAN_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "kr_male_baby_8m",
  "kr_male_boy_5y",
  "kr_male_teen_14y",
  "kr_male_young_23y",
  "kr_male_adult_38y",
  "kr_male_mid_54y",
  "kr_male_senior_69y",
  "kr_male_elder_83y",
] as const;

export const DOLL_KOREAN_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "kr_female_baby_8m",
  "kr_female_girl_5y",
  "kr_female_teen_14y",
  "kr_female_young_22y",
  "kr_female_adult_38y",
  "kr_female_mid_54y",
  "kr_female_senior_68y",
  "kr_female_elder_83y",
] as const;

export const DOLL_INDIAN_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "in_male_baby_8m",
  "in_male_boy_5y",
  "in_male_teen_14y",
  "in_male_young_23y",
  "in_male_adult_38y",
  "in_male_mid_54y",
  "in_male_senior_69y",
  "in_male_elder_83y",
] as const;

export const DOLL_INDIAN_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "in_female_baby_8m",
  "in_female_girl_5y",
  "in_female_teen_14y",
  "in_female_young_22y",
  "in_female_adult_38y",
  "in_female_mid_54y",
  "in_female_senior_68y",
  "in_female_elder_83y",
] as const;

export const DOLL_THAI_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "th_male_baby_8m",
  "th_male_boy_5y",
  "th_male_teen_14y",
  "th_male_young_23y",
  "th_male_adult_38y",
  "th_male_mid_54y",
  "th_male_senior_69y",
  "th_male_elder_83y",
] as const;

export const DOLL_THAI_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "th_female_baby_8m",
  "th_female_girl_5y",
  "th_female_teen_14y",
  "th_female_young_22y",
  "th_female_adult_38y",
  "th_female_mid_54y",
  "th_female_senior_68y",
  "th_female_elder_83y",
] as const;

export const DOLL_VIETNAMESE_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "vn_male_baby_8m",
  "vn_male_boy_5y",
  "vn_male_teen_14y",
  "vn_male_young_23y",
  "vn_male_adult_38y",
  "vn_male_mid_54y",
  "vn_male_senior_69y",
  "vn_male_elder_83y",
] as const;

export const DOLL_VIETNAMESE_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "vn_female_baby_8m",
  "vn_female_girl_5y",
  "vn_female_teen_14y",
  "vn_female_young_22y",
  "vn_female_adult_38y",
  "vn_female_mid_54y",
  "vn_female_senior_68y",
  "vn_female_elder_83y",
] as const;

export const DOLL_FILIPINO_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "ph_male_baby_8m",
  "ph_male_boy_5y",
  "ph_male_teen_14y",
  "ph_male_young_23y",
  "ph_male_adult_38y",
  "ph_male_mid_54y",
  "ph_male_senior_69y",
  "ph_male_elder_83y",
] as const;

export const DOLL_FILIPINO_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "ph_female_baby_8m",
  "ph_female_girl_5y",
  "ph_female_teen_14y",
  "ph_female_young_22y",
  "ph_female_adult_38y",
  "ph_female_mid_54y",
  "ph_female_senior_68y",
  "ph_female_elder_83y",
] as const;

export const DOLL_MALAYSIAN_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "my_male_baby_8m",
  "my_male_boy_5y",
  "my_male_teen_14y",
  "my_male_young_23y",
  "my_male_adult_38y",
  "my_male_mid_54y",
  "my_male_senior_69y",
  "my_male_elder_83y",
] as const;

export const DOLL_MALAYSIAN_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "my_female_baby_8m",
  "my_female_girl_5y",
  "my_female_teen_14y",
  "my_female_young_22y",
  "my_female_adult_38y",
  "my_female_mid_54y",
  "my_female_senior_68y",
  "my_female_elder_83y",
] as const;

export const DOLL_ENGLISH_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "en_male_baby_8m",
  "en_male_boy_5y",
  "en_male_teen_14y",
  "en_male_young_23y",
  "en_male_adult_38y",
  "en_male_mid_54y",
  "en_male_senior_69y",
  "en_male_elder_83y",
] as const;

export const DOLL_ENGLISH_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "en_female_baby_8m",
  "en_female_girl_5y",
  "en_female_teen_14y",
  "en_female_young_22y",
  "en_female_adult_38y",
  "en_female_mid_54y",
  "en_female_senior_68y",
  "en_female_elder_83y",
] as const;

export const DOLL_FRENCH_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "fr_male_baby_8m",
  "fr_male_boy_5y",
  "fr_male_teen_14y",
  "fr_male_young_23y",
  "fr_male_adult_38y",
  "fr_male_mid_54y",
  "fr_male_senior_69y",
  "fr_male_elder_83y",
] as const;

export const DOLL_FRENCH_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "fr_female_baby_8m",
  "fr_female_girl_5y",
  "fr_female_teen_14y",
  "fr_female_young_22y",
  "fr_female_adult_38y",
  "fr_female_mid_54y",
  "fr_female_senior_68y",
  "fr_female_elder_83y",
] as const;

export const DOLL_RUSSIAN_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "ru_male_baby_8m",
  "ru_male_boy_5y",
  "ru_male_teen_14y",
  "ru_male_young_23y",
  "ru_male_adult_38y",
  "ru_male_mid_54y",
  "ru_male_senior_69y",
  "ru_male_elder_83y",
] as const;

export const DOLL_RUSSIAN_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "ru_female_baby_8m",
  "ru_female_girl_5y",
  "ru_female_teen_14y",
  "ru_female_young_22y",
  "ru_female_adult_38y",
  "ru_female_mid_54y",
  "ru_female_senior_68y",
  "ru_female_elder_83y",
] as const;

export const DOLL_AMERICAN_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "us_male_baby_8m",
  "us_male_boy_5y",
  "us_male_teen_14y",
  "us_male_young_23y",
  "us_male_adult_38y",
  "us_male_mid_54y",
  "us_male_senior_69y",
  "us_male_elder_83y",
] as const;

export const DOLL_AMERICAN_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "us_female_baby_8m",
  "us_female_girl_5y",
  "us_female_teen_14y",
  "us_female_young_22y",
  "us_female_adult_38y",
  "us_female_mid_54y",
  "us_female_senior_68y",
  "us_female_elder_83y",
] as const;

export const DOLL_MONGOLIAN_MALE_LIFE_IDS: readonly DollCharacterId[] = [
  "mn_male_baby_8m",
  "mn_male_boy_5y",
  "mn_male_teen_14y",
  "mn_male_young_23y",
  "mn_male_adult_38y",
  "mn_male_mid_54y",
  "mn_male_senior_69y",
  "mn_male_elder_83y",
] as const;

export const DOLL_MONGOLIAN_FEMALE_LIFE_IDS: readonly DollCharacterId[] = [
  "mn_female_baby_8m",
  "mn_female_girl_5y",
  "mn_female_teen_14y",
  "mn_female_young_22y",
  "mn_female_adult_38y",
  "mn_female_mid_54y",
  "mn_female_senior_68y",
  "mn_female_elder_83y",
] as const;

export const DOLL_CHARACTER_IDS: readonly DollCharacterId[] = [
  ...DOLL_MYTHIC_IDS,
  ...DOLL_PEOPLE_IDS,
  ...DOLL_KHMER_FEMALE_LIFE_IDS,
  ...DOLL_KHMER_MALE_LIFE_IDS,
  ...DOLL_CHINESE_IDS,
  ...DOLL_CHINESE_LIFE_IDS,
  ...DOLL_CHINESE_FEMALE_LIFE_IDS,
  ...DOLL_JAPANESE_IDS,
  ...DOLL_JAPANESE_MALE_LIFE_IDS,
  ...DOLL_JAPANESE_FEMALE_LIFE_IDS,
  ...DOLL_KOREAN_MALE_LIFE_IDS,
  ...DOLL_KOREAN_FEMALE_LIFE_IDS,
  ...DOLL_INDIAN_IDS,
  ...DOLL_INDIAN_MALE_LIFE_IDS,
  ...DOLL_INDIAN_FEMALE_LIFE_IDS,
  ...DOLL_THAI_MALE_LIFE_IDS,
  ...DOLL_THAI_FEMALE_LIFE_IDS,
  ...DOLL_VIETNAMESE_MALE_LIFE_IDS,
  ...DOLL_VIETNAMESE_FEMALE_LIFE_IDS,
  ...DOLL_FILIPINO_MALE_LIFE_IDS,
  ...DOLL_FILIPINO_FEMALE_LIFE_IDS,
  ...DOLL_MALAYSIAN_MALE_LIFE_IDS,
  ...DOLL_MALAYSIAN_FEMALE_LIFE_IDS,
  ...DOLL_ENGLISH_MALE_LIFE_IDS,
  ...DOLL_ENGLISH_FEMALE_LIFE_IDS,
  ...DOLL_FRENCH_MALE_LIFE_IDS,
  ...DOLL_FRENCH_FEMALE_LIFE_IDS,
  ...DOLL_RUSSIAN_MALE_LIFE_IDS,
  ...DOLL_RUSSIAN_FEMALE_LIFE_IDS,
  ...DOLL_AMERICAN_MALE_LIFE_IDS,
  ...DOLL_AMERICAN_FEMALE_LIFE_IDS,
  ...DOLL_MONGOLIAN_MALE_LIFE_IDS,
  ...DOLL_MONGOLIAN_FEMALE_LIFE_IDS,
] as const;

export interface DollCharacterConfig {
  id: DollCharacterId;
  group: "mythic" | "people" | "chinese" | "japanese" | "korean" | "indian" | "thai" | "vietnamese" | "filipino" | "malaysian" | "english" | "french" | "russian" | "american" | "mongolian";
  nameKm: string;
  descKm: string;
  accentColor: string;
  worldScale: number;
  startXRatio: number;
  startYRatio: number;
  speedMultiplier: number;
  initialGesture: DollGesture;
  initialBehaviorTimer: number;
  initialPhase: number;
}

export const DOLL_CHARACTER_CATALOG: Record<DollCharacterId, DollCharacterConfig> = {
  apsara: {
    id: "apsara",
    group: "mythic",
    nameKm: "អប្សរា",
    descKm: "ម្កុដមាស · កំណាត់ផ្កាឈូក",
    accentColor: "#f59e0b",
    worldScale: 48,
    startXRatio: 0.14,
    startYRatio: 0.62,
    speedMultiplier: 1.0,
    initialGesture: "skip",
    initialBehaviorTimer: 0.9,
    initialPhase: 0,
  },
  hanuman: {
    id: "hanuman",
    group: "mythic",
    nameKm: "ហនុមាន",
    descKm: "ឈុតមរកត · ដំបងមាស",
    accentColor: "#10b981",
    worldScale: 46,
    startXRatio: 0.3,
    startYRatio: 0.38,
    speedMultiplier: 1.16,
    initialGesture: "dance",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.2,
  },
  lotus: {
    id: "lotus",
    group: "mythic",
    nameKm: "សុវណ្ណមច្ឆា",
    descKm: "ផ្កាឈូកទឹក · ដំបងគុជ",
    accentColor: "#06b6d4",
    worldScale: 45,
    startXRatio: 0.46,
    startYRatio: 0.64,
    speedMultiplier: 0.96,
    initialGesture: "wave",
    initialBehaviorTimer: 1.75,
    initialPhase: 2.3,
  },
  elephant: {
    id: "elephant",
    group: "mythic",
    nameKm: "កូនដំរីមាស",
    descKm: "ត្រចៀកធំ · កណ្តឹងផ្កាឈូក",
    accentColor: "#f43f5e",
    worldScale: 44,
    startXRatio: 0.62,
    startYRatio: 0.42,
    speedMultiplier: 0.88,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 2.1,
    initialPhase: 3.4,
  },
  khmer_woman: {
    id: "khmer_woman",
    group: "people",
    nameKm: "នារីខ្មែរ",
    descKm: "សំពត់ហូល · ក្រមា & ផ្ការំដួល",
    accentColor: "#a855f7",
    worldScale: 47,
    startXRatio: 0.24,
    startYRatio: 0.56,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.8,
  },
  khmer_man: {
    id: "khmer_man",
    group: "people",
    nameKm: "បុរសខ្មែរ",
    descKm: "ដួនត្នោត · ក្រមាពណ៌ខៀវ",
    accentColor: "#3b82f6",
    worldScale: 48,
    startXRatio: 0.54,
    startYRatio: 0.54,
    speedMultiplier: 1.08,
    initialGesture: "salute",
    initialBehaviorTimer: 1.55,
    initialPhase: 2.0,
  },
  khmer_elder: {
    id: "khmer_elder",
    group: "people",
    nameKm: "លោកតាខ្មែរ",
    descKm: "វ៉ែនតាមាស · ឈើច្រត់ & ក្រមាបៃតង",
    accentColor: "#22c55e",
    worldScale: 46,
    startXRatio: 0.74,
    startYRatio: 0.62,
    speedMultiplier: 0.82,
    initialGesture: "wiggle",
    initialBehaviorTimer: 1.95,
    initialPhase: 3.8,
  },
  khmer_kid: {
    id: "khmer_kid",
    group: "people",
    nameKm: "ក្មេងខ្មែរ",
    descKm: "សិស្សសាលា · កាតាប & កង្ហារផ្កាយ",
    accentColor: "#f97316",
    worldScale: 40,
    startXRatio: 0.86,
    startYRatio: 0.44,
    speedMultiplier: 1.24,
    initialGesture: "spin",
    initialBehaviorTimer: 1.25,
    initialPhase: 4.9,
  },
  khmer_krama_man: {
    id: "khmer_krama_man",
    group: "people",
    nameKm: "កំលោះក្រមា",
    descKm: "ចងក្បិន · ក្រមាក្រហម-ស & ខ្លុយ",
    accentColor: "#ef4444",
    worldScale: 48,
    startXRatio: 0.38,
    startYRatio: 0.48,
    speedMultiplier: 1.12,
    initialGesture: "wave",
    initialBehaviorTimer: 1.4,
    initialPhase: 1.7,
  },
  khmer_grandma: {
    id: "khmer_grandma",
    group: "people",
    nameKm: "លោកយាយក្រមា",
    descKm: "សំពត់ខ្មែរ · ក្រមាស្វាយ-ស & ផ្លិត",
    accentColor: "#c084fc",
    worldScale: 46,
    startXRatio: 0.07,
    startYRatio: 0.48,
    speedMultiplier: 0.84,
    initialGesture: "bow",
    initialBehaviorTimer: 1.8,
    initialPhase: 2.9,
  },
  khmer_krama_boy: {
    id: "khmer_krama_boy",
    group: "people",
    nameKm: "កុមារាក្រមា",
    descKm: "អាវកសិករ · ក្រមាក្រហម-មាស & កង្ហារ",
    accentColor: "#fbbf24",
    worldScale: 41,
    startXRatio: 0.93,
    startYRatio: 0.62,
    speedMultiplier: 1.26,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.1,
    initialPhase: 5.5,
  },
  golden_khmer_boy: {
    id: "golden_khmer_boy",
    group: "people",
    nameKm: "កុមារមាស 3D",
    descKm: "@golden_khmer_3d · ក្រមាខៀវ-ស & អាវខ្មែរ",
    accentColor: "#38bdf8",
    worldScale: 60,
    startXRatio: 0.68,
    startYRatio: 0.56,
    speedMultiplier: 1.08,
    initialGesture: "walk",
    initialBehaviorTimer: 2.2,
    initialPhase: 0.6,
  },
  khmer_ghost_woman: {
    id: "khmer_ghost_woman",
    group: "people",
    nameKm: "ខ្មោចខ្មែរស្រី (នាងក្រមុំខ្មោច)",
    descKm: "សំពត់ហូលបៃតងអ័ព្ទ · ផ្ការំដួល & ភ្លើងខ្មោចពណ៌បៃតង",
    accentColor: "#10b981",
    worldScale: 47,
    startXRatio: 0.16,
    startYRatio: 0.48,
    speedMultiplier: 0.9,
    initialGesture: "tiptoe",
    initialBehaviorTimer: 1.75,
    initialPhase: 3.1,
  },
  kh_female_baby_8m: {
    id: "kh_female_baby_8m",
    group: "people",
    nameKm: "ទារិកាខ្មែរ (8 ខែ)",
    descKm: "អាវក្រហមដេរប្រលោះ & កន្សែងរូបខ្លា · ទារកគួរឱ្យស្រឡាញ់",
    accentColor: "#e11d48",
    worldScale: 33,
    startXRatio: 0.06,
    startYRatio: 0.12,
    speedMultiplier: 0.72,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.25,
  },
  kh_female_girl_5y: {
    id: "kh_female_girl_5y",
    group: "people",
    nameKm: "កុមារីខ្មែរ (5 ឆ្នាំ)",
    descKm: "សក់ខ្លីសេះកៀបផ្កា · អាវផ្កាម្លិះខ្មែរ",
    accentColor: "#f97316",
    worldScale: 39,
    startXRatio: 0.06,
    startYRatio: 0.34,
    speedMultiplier: 1.21,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.2,
    initialPhase: 0.95,
  },
  kh_female_teen_14y: {
    id: "kh_female_teen_14y",
    group: "people",
    nameKm: "យុវតីខ្មែរ (14 ឆ្នាំ)",
    descKm: "ឯកសណ្ឋានសិស្សស-ខៀវ · កន្ទុយសេះ & សៀវភៅ",
    accentColor: "#2563eb",
    worldScale: 44,
    startXRatio: 0.84,
    startYRatio: 0.9,
    speedMultiplier: 1.13,
    initialGesture: "wave",
    initialBehaviorTimer: 1.4,
    initialPhase: 1.65,
  },
  kh_female_teen_15y: {
    id: "kh_female_teen_15y",
    group: "people",
    nameKm: "ក្មេងជំទង់ស្រីខ្មែរ (15 ឆ្នាំ)",
    descKm: "អាវក្រៅផ្កាឈូក pastel · សំពត់ខៀវចាស់ & ចូលចិត្តតន្ត្រី",
    accentColor: "#fb7185",
    worldScale: 45,
    startXRatio: 0.72,
    startYRatio: 0.57,
    speedMultiplier: 1.14,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.85,
  },
  kh_female_young_22y: {
    id: "kh_female_young_22y",
    group: "people",
    nameKm: "យុវនារីខ្មែរ (22 ឆ្នាំ)",
    descKm: "អាវប៉ាក់ក្រែមមាស · សំពត់ហូល & ផ្ការំដួល",
    accentColor: "#c026d3",
    worldScale: 47,
    startXRatio: 0.16,
    startYRatio: 0.12,
    speedMultiplier: 1.04,
    initialGesture: "dance",
    initialBehaviorTimer: 1.55,
    initialPhase: 2.35,
  },
  kh_female_adult_38y: {
    id: "kh_female_adult_38y",
    group: "people",
    nameKm: "ស្ត្រីខ្មែរ (38 ឆ្នាំ)",
    descKm: "អាវសូត្រផ្កាឈូក · ក្រមាក្រហម-ស & សំពត់ហូល",
    accentColor: "#be123c",
    worldScale: 47,
    startXRatio: 0.92,
    startYRatio: 0.12,
    speedMultiplier: 0.95,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 3.05,
  },
  kh_female_mid_54y: {
    id: "kh_female_mid_54y",
    group: "people",
    nameKm: "ស្ត្រីខ្មែរ (54 ឆ្នាំ)",
    descKm: "អាវប៉ាក់ពណ៌ខៀវបៃតង · សក់អ៊ុតមានសរសៃស្កូវ",
    accentColor: "#0f766e",
    worldScale: 46,
    startXRatio: 0.22,
    startYRatio: 0.7,
    speedMultiplier: 0.88,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 3.65,
  },
  kh_female_senior_68y: {
    id: "kh_female_senior_68y",
    group: "people",
    nameKm: "លោកយាយខ្មែរ (68 ឆ្នាំ)",
    descKm: "អាវភាវ · ស្បៃក្រមាស្វាយ-ស & វ៉ែនតាអានសៀវភៅ",
    accentColor: "#7e22ce",
    worldScale: 45,
    startXRatio: 0.26,
    startYRatio: 0.9,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 2.0,
    initialPhase: 4.25,
  },
  kh_female_elder_83y: {
    id: "kh_female_elder_83y",
    group: "people",
    nameKm: "លោកយាយខ្មែរ (83 ឆ្នាំ)",
    descKm: "អាវកប្បាសស · ក្រមាពាក់ស្មា & ឈើច្រត់",
    accentColor: "#475569",
    worldScale: 44,
    startXRatio: 0.34,
    startYRatio: 0.9,
    speedMultiplier: 0.7,
    initialGesture: "bow",
    initialBehaviorTimer: 2.2,
    initialPhase: 4.85,
  },
  kh_male_baby_8m: {
    id: "kh_male_baby_8m",
    group: "people",
    nameKm: "ទារកប្រុសខ្មែរ (8 ខែ)",
    descKm: "អាវខៀវកប្បាស & កន្សែងរូបខ្លា · ទារកគួរឱ្យស្រឡាញ់",
    accentColor: "#0ea5e9",
    worldScale: 34,
    startXRatio: 0.51,
    startYRatio: 0.94,
    speedMultiplier: 0.74,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.35,
  },
  kh_male_boy_5y: {
    id: "kh_male_boy_5y",
    group: "people",
    nameKm: "កុមារប្រុសខ្មែរ (5 ឆ្នាំ)",
    descKm: "អាវឆ្នូត · ក្រមាក្រហម-ស & តុក្កតាតូច",
    accentColor: "#f59e0b",
    worldScale: 39,
    startXRatio: 0.945,
    startYRatio: 0.94,
    speedMultiplier: 1.22,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.2,
    initialPhase: 1.05,
  },
  kh_male_teen_14y: {
    id: "kh_male_teen_14y",
    group: "people",
    nameKm: "យុវវ័យប្រុសខ្មែរ (14 ឆ្នាំ)",
    descKm: "ឯកសណ្ឋានសិស្សស-ខៀវ · ខ្សែកាតាបសាលា",
    accentColor: "#2563eb",
    worldScale: 45,
    startXRatio: 0.045,
    startYRatio: 0.655,
    speedMultiplier: 1.15,
    initialGesture: "wave",
    initialBehaviorTimer: 1.4,
    initialPhase: 1.75,
  },
  kh_male_teen_15y: {
    id: "kh_male_teen_15y",
    group: "people",
    nameKm: "ក្មេងជំទង់ប្រុសខ្មែរ (15 ឆ្នាំ)",
    descKm: "អាវកីឡាបៃតងក្រមៅ-ស · ស្លាកលេខ 15 & ចូលចិត្តកីឡា",
    accentColor: "#0f766e",
    worldScale: 46,
    startXRatio: 0.51,
    startYRatio: 0.08,
    speedMultiplier: 1.16,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.95,
  },
  kh_male_young_23y: {
    id: "kh_male_young_23y",
    group: "people",
    nameKm: "យុវជនប្រុសខ្មែរ (23 ឆ្នាំ)",
    descKm: "អាវ Denim · ក្រមាក្រហម-ស & ទំនុកចិត្ត",
    accentColor: "#3b82f6",
    worldScale: 48,
    startXRatio: 0.945,
    startYRatio: 0.355,
    speedMultiplier: 1.09,
    initialGesture: "walk",
    initialBehaviorTimer: 1.5,
    initialPhase: 2.35,
  },
  kh_male_adult_38y: {
    id: "kh_male_adult_38y",
    group: "people",
    nameKm: "បុរសខ្មែរ (38 ឆ្នាំ)",
    descKm: "អាវការងារបៃតងប្រផេះ · ក្រមាពាក់ស្មា",
    accentColor: "#65a30d",
    worldScale: 49,
    startXRatio: 0.12,
    startYRatio: 0.94,
    speedMultiplier: 0.98,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 2.95,
  },
  kh_male_mid_54y: {
    id: "kh_male_mid_54y",
    group: "people",
    nameKm: "បុរសខ្មែរ (54 ឆ្នាំ)",
    descKm: "អាវក្រៅខៀវចាស់លើអាវក្រែម · សក់ស្កូវសៀតផ្កា",
    accentColor: "#475569",
    worldScale: 48,
    startXRatio: 0.045,
    startYRatio: 0.94,
    speedMultiplier: 0.9,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 3.55,
  },
  kh_male_senior_69y: {
    id: "kh_male_senior_69y",
    group: "people",
    nameKm: "លោកតាខ្មែរ (69 ឆ្នាំ)",
    descKm: "អាវសបុរាណ · ក្រមាបៃតង-ស & វ៉ែនតាអានសៀវភៅ",
    accentColor: "#15803d",
    worldScale: 46,
    startXRatio: 0.75,
    startYRatio: 0.94,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 2.0,
    initialPhase: 4.15,
  },
  kh_male_elder_83y: {
    id: "kh_male_elder_83y",
    group: "people",
    nameKm: "លោកតាខ្មែរ (83 ឆ្នាំ)",
    descKm: "អាវកប្បាសស · ក្រមាខៀវ-ស & ឈើច្រត់",
    accentColor: "#1e293b",
    worldScale: 45,
    startXRatio: 0.945,
    startYRatio: 0.475,
    speedMultiplier: 0.72,
    initialGesture: "bow",
    initialBehaviorTimer: 2.2,
    initialPhase: 4.85,
  },
  chinese_man: {
    id: "chinese_man",
    group: "chinese",
    nameKm: "បុរសចិន (Hanfu)",
    descKm: "អាវសូត្រខៀវ-មាស · ផ្លិតបត់ & ត្បូងថ្មបៃតង",
    accentColor: "#2563eb",
    worldScale: 48,
    startXRatio: 0.42,
    startYRatio: 0.34,
    speedMultiplier: 1.06,
    initialGesture: "wave",
    initialBehaviorTimer: 1.3,
    initialPhase: 1.1,
  },
  chinese_woman: {
    id: "chinese_woman",
    group: "chinese",
    nameKm: "នារីចិន (Hanfu)",
    descKm: "រ៉ូបក្រហម-មាស · គោមសូត្រ & កន្សែងហោះ",
    accentColor: "#e11d48",
    worldScale: 47,
    startXRatio: 0.19,
    startYRatio: 0.36,
    speedMultiplier: 0.98,
    initialGesture: "dance",
    initialBehaviorTimer: 1.5,
    initialPhase: 2.4,
  },
  chinese_elder: {
    id: "chinese_elder",
    group: "chinese",
    nameKm: "លោកតាចិន",
    descKm: "អាវក្រហមមាស · ពុកចង្ការស & ឈើច្រត់ឃ្លោក",
    accentColor: "#b91c1c",
    worldScale: 46,
    startXRatio: 0.8,
    startYRatio: 0.38,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 3.6,
  },
  chinese_kid: {
    id: "chinese_kid",
    group: "chinese",
    nameKm: "ក្មេងចិន",
    descKm: "អាវ Tang ក្រហម-មាស · ស្គរវិល & កណ្តឹងមាស",
    accentColor: "#f59e0b",
    worldScale: 41,
    startXRatio: 0.58,
    startYRatio: 0.7,
    speedMultiplier: 1.25,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.15,
    initialPhase: 4.5,
  },
  cn_male_baby_8m: {
    id: "cn_male_baby_8m",
    group: "chinese",
    nameKm: "ទារកប្រុសចិន (8 ខែ)",
    descKm: "អាវខៀវ & កន្សែងរូបខ្លា · ទារកគួរឱ្យស្រឡាញ់",
    accentColor: "#38bdf8",
    worldScale: 34,
    startXRatio: 0.18,
    startYRatio: 0.82,
    speedMultiplier: 0.74,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.4,
  },
  cn_male_boy_5y: {
    id: "cn_male_boy_5y",
    group: "chinese",
    nameKm: "កុមារប្រុសចិន (5 ឆ្នាំ)",
    descKm: "អាវឆ្នូត · ស្នាមញញឹមរបូតធ្មេញ & តុក្កតាតូច",
    accentColor: "#f59e0b",
    worldScale: 39,
    startXRatio: 0.34,
    startYRatio: 0.62,
    speedMultiplier: 1.22,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.2,
    initialPhase: 1.0,
  },
  cn_male_teen_14y: {
    id: "cn_male_teen_14y",
    group: "chinese",
    nameKm: "យុវវ័យប្រុសចិន (14 ឆ្នាំ)",
    descKm: "ឈុតកីឡាសិស្សខៀវ-ស · ខ្សែកាតាបសាលា",
    accentColor: "#2563eb",
    worldScale: 45,
    startXRatio: 0.42,
    startYRatio: 0.82,
    speedMultiplier: 1.16,
    initialGesture: "wave",
    initialBehaviorTimer: 1.4,
    initialPhase: 1.7,
  },
  cn_male_young_23y: {
    id: "cn_male_young_23y",
    group: "chinese",
    nameKm: "យុវជនប្រុសចិន (23 ឆ្នាំ)",
    descKm: "អាវក្រណាត់ Denim · មហិច្ឆតា & ទំនុកចិត្ត",
    accentColor: "#3b82f6",
    worldScale: 48,
    startXRatio: 0.5,
    startYRatio: 0.78,
    speedMultiplier: 1.1,
    initialGesture: "walk",
    initialBehaviorTimer: 1.5,
    initialPhase: 2.3,
  },
  cn_male_adult_38y: {
    id: "cn_male_adult_38y",
    group: "chinese",
    nameKm: "បុរសចិន (38 ឆ្នាំ)",
    descKm: "អាវការងារពណ៌ប្រផេះបៃតង · មាំមួន & កក់ក្ដៅ",
    accentColor: "#64748b",
    worldScale: 49,
    startXRatio: 0.7,
    startYRatio: 0.82,
    speedMultiplier: 0.98,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 2.9,
  },
  cn_male_mid_54y: {
    id: "cn_male_mid_54y",
    group: "chinese",
    nameKm: "បុរសចិន (54 ឆ្នាំ)",
    descKm: "អាវក្រៅខ្មៅលើអាវរងា · សក់ស្កូវសៀតផ្កា",
    accentColor: "#475569",
    worldScale: 48,
    startXRatio: 0.78,
    startYRatio: 0.78,
    speedMultiplier: 0.9,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 3.5,
  },
  cn_male_senior_69y: {
    id: "cn_male_senior_69y",
    group: "chinese",
    nameKm: "លោកតាចិន (69 ឆ្នាំ)",
    descKm: "អាវកាក់បុរាណខៀវចាស់ · ស្នាមញញឹមស្រទន់",
    accentColor: "#334155",
    worldScale: 46,
    startXRatio: 0.7,
    startYRatio: 0.34,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 2.0,
    initialPhase: 4.1,
  },
  cn_male_elder_83y: {
    id: "cn_male_elder_83y",
    group: "chinese",
    nameKm: "លោកតាចិន (83 ឆ្នាំ)",
    descKm: "អាវធំកប្បាសបុរាណខ្មៅ · សក់ស & ឈើច្រត់",
    accentColor: "#1e293b",
    worldScale: 45,
    startXRatio: 0.22,
    startYRatio: 0.22,
    speedMultiplier: 0.72,
    initialGesture: "bow",
    initialBehaviorTimer: 2.2,
    initialPhase: 4.8,
  },
  cn_female_baby_8m: {
    id: "cn_female_baby_8m",
    group: "chinese",
    nameKm: "ទារិកាចិន (8 ខែ)",
    descKm: "អាវកាក់ក្រហមដេរកប្បាស & កន្សែងរូបខ្លា",
    accentColor: "#f43f5e",
    worldScale: 33,
    startXRatio: 0.6,
    startYRatio: 0.86,
    speedMultiplier: 0.72,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.3,
  },
  cn_female_girl_5y: {
    id: "cn_female_girl_5y",
    group: "chinese",
    nameKm: "កុមារីចិន (5 ឆ្នាំ)",
    descKm: "សក់ខ្លីសេះ & អាវរងាចម្រុះពណ៌",
    accentColor: "#ec4899",
    worldScale: 39,
    startXRatio: 0.48,
    startYRatio: 0.14,
    speedMultiplier: 1.2,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.1,
  },
  cn_female_teen_14y: {
    id: "cn_female_teen_14y",
    group: "chinese",
    nameKm: "យុវតីចិន (14 ឆ្នាំ)",
    descKm: "សក់ចងកន្ទុយសេះ · ឈុតកីឡាសិស្ស & សៀវភៅ",
    accentColor: "#38bdf8",
    worldScale: 44,
    startXRatio: 0.52,
    startYRatio: 0.38,
    speedMultiplier: 1.12,
    initialGesture: "wave",
    initialBehaviorTimer: 1.4,
    initialPhase: 1.9,
  },
  cn_female_young_22y: {
    id: "cn_female_young_22y",
    group: "chinese",
    nameKm: "យុវនារីចិន (22 ឆ្នាំ)",
    descKm: "អាវសាច់ក្រណាត់ Linen ស & បន្តោងថ្មបៃតង",
    accentColor: "#10b981",
    worldScale: 47,
    startXRatio: 0.84,
    startYRatio: 0.66,
    speedMultiplier: 1.04,
    initialGesture: "dance",
    initialBehaviorTimer: 1.55,
    initialPhase: 2.5,
  },
  cn_female_adult_38y: {
    id: "cn_female_adult_38y",
    group: "chinese",
    nameKm: "ស្ត្រីចិន (38 ឆ្នាំ)",
    descKm: "សក់បួងទន់ភ្លន់ & អាវក្រៅពណ៌ផ្កាឈូកស្រាល",
    accentColor: "#d97706",
    worldScale: 47,
    startXRatio: 0.8,
    startYRatio: 0.14,
    speedMultiplier: 0.94,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 3.1,
  },
  cn_female_mid_54y: {
    id: "cn_female_mid_54y",
    group: "chinese",
    nameKm: "ស្ត្រីចិន (54 ឆ្នាំ)",
    descKm: "សក់អ៊ុតខ្លីមានសរសៃស្កូវ & អាវរងាលំនាំផ្កា",
    accentColor: "#a855f7",
    worldScale: 46,
    startXRatio: 0.64,
    startYRatio: 0.14,
    speedMultiplier: 0.88,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 3.7,
  },
  cn_female_senior_68y: {
    id: "cn_female_senior_68y",
    group: "chinese",
    nameKm: "លោកយាយចិន (68 ឆ្នាំ)",
    descKm: "អាវកាក់បុរាណខៀវចាស់ & វ៉ែនតាអានសៀវភៅ",
    accentColor: "#475569",
    worldScale: 45,
    startXRatio: 0.8,
    startYRatio: 0.54,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 2.0,
    initialPhase: 4.3,
  },
  cn_female_elder_83y: {
    id: "cn_female_elder_83y",
    group: "chinese",
    nameKm: "លោកយាយចិន (83 ឆ្នាំ)",
    descKm: "សក់សចងបួង · អាវធំខ្មៅ & ឈើច្រត់",
    accentColor: "#334155",
    worldScale: 44,
    startXRatio: 0.48,
    startYRatio: 0.26,
    speedMultiplier: 0.7,
    initialGesture: "bow",
    initialBehaviorTimer: 2.2,
    initialPhase: 4.9,
  },
  japanese_man: {
    id: "japanese_man",
    group: "japanese",
    nameKm: "បុរសជប៉ុន (Kimono)",
    descKm: "គីម៉ូណូខៀវ Seigaiha · អាវ Haori & ផ្លិត Sensu",
    accentColor: "#1d4ed8",
    worldScale: 48,
    startXRatio: 0.12,
    startYRatio: 0.24,
    speedMultiplier: 1.05,
    initialGesture: "bow",
    initialBehaviorTimer: 1.4,
    initialPhase: 0.9,
  },
  japanese_woman: {
    id: "japanese_woman",
    group: "japanese",
    nameKm: "នារីជប៉ុន (Furisode)",
    descKm: "គីម៉ូណូផ្កាសាគូរ៉ា · ឆ័ត្រ Wagasa & ម្ជុល Kanzashi",
    accentColor: "#db2777",
    worldScale: 47,
    startXRatio: 0.56,
    startYRatio: 0.24,
    speedMultiplier: 0.98,
    initialGesture: "dance",
    initialBehaviorTimer: 1.55,
    initialPhase: 2.1,
  },
  japanese_elder: {
    id: "japanese_elder",
    group: "japanese",
    nameKm: "លោកតាជប៉ុន",
    descKm: "គីម៉ូណូបៃតងចាស់ · ពុកចង្ការស & ឈើច្រត់គោម",
    accentColor: "#15803d",
    worldScale: 46,
    startXRatio: 0.88,
    startYRatio: 0.24,
    speedMultiplier: 0.82,
    initialGesture: "wave",
    initialBehaviorTimer: 1.8,
    initialPhase: 3.3,
  },
  japanese_kid: {
    id: "japanese_kid",
    group: "japanese",
    nameKm: "ក្មេងជប៉ុន (Yukata)",
    descKm: "យូកាតាបុណ្យ · កន្សែងក្បាល & កង្ហារក្រដាសវិល",
    accentColor: "#0d9488",
    worldScale: 41,
    startXRatio: 0.3,
    startYRatio: 0.78,
    speedMultiplier: 1.26,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.1,
    initialPhase: 4.9,
  },
  japanese_yurei: {
    id: "japanese_yurei",
    group: "japanese",
    nameKm: "ខ្មោចជប៉ុនស្រី (Yūrei)",
    descKm: "គីម៉ូណូសកាន់ទុក្ខ · ក្រណាត់ត្រីកោណលើថ្ងាស & ភ្លើងវិញ្ញាណ Hitodama",
    accentColor: "#38bdf8",
    worldScale: 47,
    startXRatio: 0.46,
    startYRatio: 0.46,
    speedMultiplier: 0.92,
    initialGesture: "tiptoe",
    initialBehaviorTimer: 1.7,
    initialPhase: 2.8,
  },
  jp_male_baby_8m: {
    id: "jp_male_baby_8m",
    group: "japanese",
    nameKm: "ទារកប្រុសជប៉ុន (8 ខែ)",
    descKm: "អាវ Jinbei ពណ៌ខៀវ & កន្សែង Daruma · ទារកគួរឱ្យស្រឡាញ់",
    accentColor: "#38bdf8",
    worldScale: 34,
    startXRatio: 0.26,
    startYRatio: 0.14,
    speedMultiplier: 0.74,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.35,
  },
  jp_male_boy_5y: {
    id: "jp_male_boy_5y",
    group: "japanese",
    nameKm: "កុមារប្រុសជប៉ុន (5 ឆ្នាំ)",
    descKm: "មួកសិស្សពណ៌លឿង & កណ្ដាម៉ា · ស្នាមញញឹមរបូតធ្មេញ",
    accentColor: "#facc15",
    worldScale: 39,
    startXRatio: 0.4,
    startYRatio: 0.14,
    speedMultiplier: 1.22,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.2,
    initialPhase: 1.05,
  },
  jp_male_teen_14y: {
    id: "jp_male_teen_14y",
    group: "japanese",
    nameKm: "យុវវ័យប្រុសជប៉ុន (14 ឆ្នាំ)",
    descKm: "ឯកសណ្ឋាន Gakuran ខ្មៅឡេវមាស & កាតាបសាលា",
    accentColor: "#334155",
    worldScale: 45,
    startXRatio: 0.54,
    startYRatio: 0.14,
    speedMultiplier: 1.15,
    initialGesture: "wave",
    initialBehaviorTimer: 1.4,
    initialPhase: 1.75,
  },
  jp_male_young_23y: {
    id: "jp_male_young_23y",
    group: "japanese",
    nameKm: "យុវជនប្រុសជប៉ុន (23 ឆ្នាំ)",
    descKm: "អាវក្រៅ Tokyo Minimalist · មហិច្ឆតា & ទំនុកចិត្ត",
    accentColor: "#3b82f6",
    worldScale: 48,
    startXRatio: 0.86,
    startYRatio: 0.14,
    speedMultiplier: 1.09,
    initialGesture: "walk",
    initialBehaviorTimer: 1.5,
    initialPhase: 2.35,
  },
  jp_male_adult_38y: {
    id: "jp_male_adult_38y",
    group: "japanese",
    nameKm: "បុរសជប៉ុន (38 ឆ្នាំ)",
    descKm: "ឈុតសំលៀកបំពាក់ការងារ & ក្រវ៉ាត់កក្រហម · ម៉ឺងម៉ាត់",
    accentColor: "#1d4ed8",
    worldScale: 49,
    startXRatio: 0.28,
    startYRatio: 0.24,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.65,
    initialPhase: 2.95,
  },
  jp_male_mid_54y: {
    id: "jp_male_mid_54y",
    group: "japanese",
    nameKm: "បុរសជប៉ុន (54 ឆ្នាំ)",
    descKm: "អាវ Samue បៃតងប្រផេះ · វ៉ែនតា & សក់ស្កូវសៀតផ្កា",
    accentColor: "#4b5563",
    worldScale: 48,
    startXRatio: 0.38,
    startYRatio: 0.24,
    speedMultiplier: 0.9,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 3.55,
  },
  jp_male_senior_69y: {
    id: "jp_male_senior_69y",
    group: "japanese",
    nameKm: "លោកតាជប៉ុន (69 ឆ្នាំ)",
    descKm: "គីម៉ូណូ Seigaiha & អាវ Haori · ពុកមាត់ស & វ៉ែនតាមូល",
    accentColor: "#1e3a5f",
    worldScale: 46,
    startXRatio: 0.62,
    startYRatio: 0.24,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 2.0,
    initialPhase: 4.15,
  },
  jp_male_elder_83y: {
    id: "jp_male_elder_83y",
    group: "japanese",
    nameKm: "លោកតាជប៉ុន (83 ឆ្នាំ)",
    descKm: "គីម៉ូណូ Asanoha & អាវកាក់កប្បាស · សក់ស & ឈើច្រត់",
    accentColor: "#15803d",
    worldScale: 45,
    startXRatio: 0.68,
    startYRatio: 0.24,
    speedMultiplier: 0.72,
    initialGesture: "bow",
    initialBehaviorTimer: 2.2,
    initialPhase: 4.85,
  },
  jp_female_baby_8m: {
    id: "jp_female_baby_8m",
    group: "japanese",
    nameKm: "ទារិកាជប៉ុន (8 ខែ)",
    descKm: "អាវ Jinbei ផ្កាសាគូរ៉ា & បូក្រហមតូច · គួរឱ្យស្រឡាញ់",
    accentColor: "#f472b6",
    worldScale: 33,
    startXRatio: 0.06,
    startYRatio: 0.22,
    speedMultiplier: 0.72,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.3,
  },
  jp_female_girl_5y: {
    id: "jp_female_girl_5y",
    group: "japanese",
    nameKm: "កុមារីជប៉ុន (5 ឆ្នាំ)",
    descKm: "គីម៉ូណូ Shichi-Go-San & បាល់ Temari · បូសក់ភ្លោះ",
    accentColor: "#fb7185",
    worldScale: 39,
    startXRatio: 0.76,
    startYRatio: 0.24,
    speedMultiplier: 1.2,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.1,
  },
  jp_female_teen_14y: {
    id: "jp_female_teen_14y",
    group: "japanese",
    nameKm: "យុវតីជប៉ុន (14 ឆ្នាំ)",
    descKm: "ឯកសណ្ឋាន Sailor Fuku · សក់កន្ទុយសេះ & សៀវភៅ",
    accentColor: "#1d4ed8",
    worldScale: 44,
    startXRatio: 0.82,
    startYRatio: 0.24,
    speedMultiplier: 1.12,
    initialGesture: "wave",
    initialBehaviorTimer: 1.4,
    initialPhase: 1.9,
  },
  jp_female_young_22y: {
    id: "jp_female_young_22y",
    group: "japanese",
    nameKm: "យុវនារីជប៉ុន (22 ឆ្នាំ)",
    descKm: "អាវស & អាវក្រៅផ្កាឈូក · ខ្សែកគុជ & ម្ជុលផ្កាសាគូរ៉ា",
    accentColor: "#ec4899",
    worldScale: 47,
    startXRatio: 0.24,
    startYRatio: 0.32,
    speedMultiplier: 1.04,
    initialGesture: "dance",
    initialBehaviorTimer: 1.55,
    initialPhase: 2.5,
  },
  jp_female_adult_38y: {
    id: "jp_female_adult_38y",
    group: "japanese",
    nameKm: "ស្ត្រីជប៉ុន (38 ឆ្នាំ)",
    descKm: "សក់បួង Kanzashi & អាវក្រៅបៃតងប្រផេះស្រាល",
    accentColor: "#64748b",
    worldScale: 47,
    startXRatio: 0.12,
    startYRatio: 0.34,
    speedMultiplier: 0.94,
    initialGesture: "bow",
    initialBehaviorTimer: 1.7,
    initialPhase: 3.1,
  },
  jp_female_mid_54y: {
    id: "jp_female_mid_54y",
    group: "japanese",
    nameKm: "ស្ត្រីជប៉ុន (54 ឆ្នាំ)",
    descKm: "អាវក្រៅ Asanoha ស្វាយប្រផេះ · វ៉ែនតាអានសៀវភៅ",
    accentColor: "#9d4edd",
    worldScale: 46,
    startXRatio: 0.36,
    startYRatio: 0.34,
    speedMultiplier: 0.88,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 3.7,
  },
  jp_female_senior_68y: {
    id: "jp_female_senior_68y",
    group: "japanese",
    nameKm: "លោកយាយជប៉ុន (68 ឆ្នាំ)",
    descKm: "គីម៉ូណូស្វាយខៀវ & ខ្សែ Obi មាស · វ៉ែនតាមូល",
    accentColor: "#6366f1",
    worldScale: 45,
    startXRatio: 0.58,
    startYRatio: 0.34,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 2.0,
    initialPhase: 4.3,
  },
  jp_female_elder_83y: {
    id: "jp_female_elder_83y",
    group: "japanese",
    nameKm: "លោកយាយជប៉ុន (83 ឆ្នាំ)",
    descKm: "គីម៉ូណូស្វាយចាស់ & អាវ Haori · សក់ស & ឈើច្រត់",
    accentColor: "#7e22ce",
    worldScale: 44,
    startXRatio: 0.86,
    startYRatio: 0.34,
    speedMultiplier: 0.7,
    initialGesture: "bow",
    initialBehaviorTimer: 2.2,
    initialPhase: 4.9,
  },
  kr_male_baby_8m: {
    id: "kr_male_baby_8m",
    group: "korean",
    nameKm: "ទារកប្រុសកូរ៉េ (8 ខែ)",
    descKm: "អាវ Hanbok ខៀវ & កន្សែង Taegeuk · ទារកគួរឱ្យស្រឡាញ់",
    accentColor: "#60a5fa",
    worldScale: 34,
    startXRatio: 0.952,
    startYRatio: 0.2,
    speedMultiplier: 0.74,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.4,
  },
  kr_male_boy_5y: {
    id: "kr_male_boy_5y",
    group: "korean",
    nameKm: "កុមារប្រុសកូរ៉េ (5 ឆ្នាំ)",
    descKm: "អាវ Hanbok Saekdong & កូនខ្នាច់ Paengi · រីករាយ",
    accentColor: "#f59e0b",
    worldScale: 39,
    startXRatio: 0.232,
    startYRatio: 0.425,
    speedMultiplier: 1.22,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.2,
    initialPhase: 1.1,
  },
  kr_male_teen_14y: {
    id: "kr_male_teen_14y",
    group: "korean",
    nameKm: "យុវវ័យប្រុសកូរ៉េ (14 ឆ្នាំ)",
    descKm: "ឯកសណ្ឋានសិស្សកូរ៉េ & ក្រវ៉ាត់កក្រហម · កាតាបសាលា",
    accentColor: "#475569",
    worldScale: 45,
    startXRatio: 0.724,
    startYRatio: 0.425,
    speedMultiplier: 1.15,
    initialGesture: "wave",
    initialBehaviorTimer: 1.4,
    initialPhase: 1.8,
  },
  kr_male_young_23y: {
    id: "kr_male_young_23y",
    group: "korean",
    nameKm: "យុវជនប្រុសកូរ៉េ (23 ឆ្នាំ)",
    descKm: "អាវក្រៅ Seoul Minimalist & សក់ Comma · ទាន់សម័យ",
    accentColor: "#b45309",
    worldScale: 48,
    startXRatio: 0.316,
    startYRatio: 0.47,
    speedMultiplier: 1.09,
    initialGesture: "walk",
    initialBehaviorTimer: 1.5,
    initialPhase: 2.4,
  },
  kr_male_adult_38y: {
    id: "kr_male_adult_38y",
    group: "korean",
    nameKm: "បុរសកូរ៉េ (38 ឆ្នាំ)",
    descKm: "ឈុតសំលៀកបំពាក់ការងារ Seoul & ក្រវ៉ាត់កខៀវ · ម៉ឺងម៉ាត់",
    accentColor: "#1d4ed8",
    worldScale: 49,
    startXRatio: 0.592,
    startYRatio: 0.5,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.65,
    initialPhase: 3.0,
  },
  kr_male_mid_54y: {
    id: "kr_male_mid_54y",
    group: "korean",
    nameKm: "បុរសកូរ៉េ (54 ឆ្នាំ)",
    descKm: "អាវកាក់ត្នោតលើអាវខៀវខ្ចី · វ៉ែនតា & សក់ស្កូវសៀតផ្កា",
    accentColor: "#78716c",
    worldScale: 48,
    startXRatio: 0.736,
    startYRatio: 0.515,
    speedMultiplier: 0.9,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 3.6,
  },
  kr_male_senior_69y: {
    id: "kr_male_senior_69y",
    group: "korean",
    nameKm: "លោកតាកូរ៉េ (69 ឆ្នាំ)",
    descKm: "Hanbok Durumagi បៃតងប្រផេះ · ពុកមាត់ស & វ៉ែនតាមូល",
    accentColor: "#0f766e",
    worldScale: 46,
    startXRatio: 0.88,
    startYRatio: 0.53,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 2.0,
    initialPhase: 4.2,
  },
  kr_male_elder_83y: {
    id: "kr_male_elder_83y",
    group: "korean",
    nameKm: "លោកតាកូរ៉េ (83 ឆ្នាំ)",
    descKm: "Harabeoji Hanbok ស-ខៀវចាស់ · ពុកចង្ការស & ឈើច្រត់",
    accentColor: "#1e3a5f",
    worldScale: 45,
    startXRatio: 0.424,
    startYRatio: 0.545,
    speedMultiplier: 0.72,
    initialGesture: "bow",
    initialBehaviorTimer: 2.2,
    initialPhase: 4.8,
  },
  kr_female_baby_8m: {
    id: "kr_female_baby_8m",
    group: "korean",
    nameKm: "ទារិកាកូរ៉េ (8 ខែ)",
    descKm: "អាវ Hanbok ផ្កាឈូក & ផ្កា Mugunghwa · បូ Daenggi",
    accentColor: "#fb7185",
    worldScale: 33,
    startXRatio: 0.076,
    startYRatio: 0.575,
    speedMultiplier: 0.72,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.3,
  },
  kr_female_girl_5y: {
    id: "kr_female_girl_5y",
    group: "korean",
    nameKm: "កុមារីកូរ៉េ (5 ឆ្នាំ)",
    descKm: "Hanbok Saekdong & កាបូបសូត្រ Bokjumeoni · ក្រងភ្លោះ",
    accentColor: "#e11d48",
    worldScale: 39,
    startXRatio: 0.604,
    startYRatio: 0.59,
    speedMultiplier: 1.2,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.0,
  },
  kr_female_teen_14y: {
    id: "kr_female_teen_14y",
    group: "korean",
    nameKm: "យុវតីកូរ៉េ (14 ឆ្នាំ)",
    descKm: "ឯកសណ្ឋានសិស្សកូរ៉េ & បូក្រហម · សក់កន្ទុយសេះ & សៀវភៅ",
    accentColor: "#334155",
    worldScale: 44,
    startXRatio: 0.28,
    startYRatio: 0.635,
    speedMultiplier: 1.12,
    initialGesture: "wave",
    initialBehaviorTimer: 1.4,
    initialPhase: 1.9,
  },
  kr_female_young_22y: {
    id: "kr_female_young_22y",
    group: "korean",
    nameKm: "យុវនារីកូរ៉េ (22 ឆ្នាំ)",
    descKm: "អាវស & សំពត់ស្វាយខ្ចី · គុជលម្អសក់ & រស់រវើក",
    accentColor: "#c084fc",
    worldScale: 47,
    startXRatio: 0.4,
    startYRatio: 0.635,
    speedMultiplier: 1.04,
    initialGesture: "dance",
    initialBehaviorTimer: 1.55,
    initialPhase: 2.5,
  },
  kr_female_adult_38y: {
    id: "kr_female_adult_38y",
    group: "korean",
    nameKm: "ស្ត្រីកូរ៉េ (38 ឆ្នាំ)",
    descKm: "សក់បួងម្ជុលមាស & អាវក្រៅបន៍ត្នោតខ្ចី · សុភាពរាបសារ",
    accentColor: "#a8a29e",
    worldScale: 47,
    startXRatio: 0.52,
    startYRatio: 0.635,
    speedMultiplier: 0.94,
    initialGesture: "bow",
    initialBehaviorTimer: 1.7,
    initialPhase: 3.1,
  },
  kr_female_mid_54y: {
    id: "kr_female_mid_54y",
    group: "korean",
    nameKm: "ស្ត្រីកូរ៉េ (54 ឆ្នាំ)",
    descKm: "Hanbok សម័យថ្មីពណ៌ស្វាយ · វ៉ែនតាអានសៀវភៅ",
    accentColor: "#9d4edd",
    worldScale: 46,
    startXRatio: 0.652,
    startYRatio: 0.65,
    speedMultiplier: 0.88,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 3.7,
  },
  kr_female_senior_68y: {
    id: "kr_female_senior_68y",
    group: "korean",
    nameKm: "លោកយាយកូរ៉េ (68 ឆ្នាំ)",
    descKm: "Hanbok ស្វាយខៀវ & ម្ជុល Binyeo ថ្មបៃតង · វ៉ែនតាមូល",
    accentColor: "#6366f1",
    worldScale: 45,
    startXRatio: 0.784,
    startYRatio: 0.68,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 2.0,
    initialPhase: 4.3,
  },
  kr_female_elder_83y: {
    id: "kr_female_elder_83y",
    group: "korean",
    nameKm: "លោកយាយកូរ៉េ (83 ឆ្នាំ)",
    descKm: "Halmeoni Hanbok ស្វាយចាស់ · សក់ស & ឈើច្រត់",
    accentColor: "#6b21a8",
    worldScale: 44,
    startXRatio: 0.1,
    startYRatio: 0.695,
    speedMultiplier: 0.7,
    initialGesture: "bow",
    initialBehaviorTimer: 2.2,
    initialPhase: 4.9,
  },
  indian_man: {
    id: "indian_man",
    group: "indian",
    nameKm: "បុរសឥណ្ឌា (Sherwani)",
    descKm: "អាវសូត្រលឿងមាស · មួក Pagdi & ខ្លុយ Bansuri",
    accentColor: "#d97706",
    worldScale: 48,
    startXRatio: 0.34,
    startYRatio: 0.16,
    speedMultiplier: 1.04,
    initialGesture: "wave",
    initialBehaviorTimer: 1.35,
    initialPhase: 0.5,
  },
  indian_woman: {
    id: "indian_woman",
    group: "indian",
    nameKm: "នារីឥណ្ឌា (Saree)",
    descKm: "សារីផ្កាឈូកមាស · ចង្កៀង Diya & ក្រវិល Jhumka",
    accentColor: "#c026d3",
    worldScale: 47,
    startXRatio: 0.72,
    startYRatio: 0.16,
    speedMultiplier: 0.99,
    initialGesture: "dance",
    initialBehaviorTimer: 1.5,
    initialPhase: 1.8,
  },
  indian_elder: {
    id: "indian_elder",
    group: "indian",
    nameKm: "លោកតាឥណ្ឌា",
    descKm: "អាវ Kurta ក្រែម · កន្សែងលឿងទុំ & ឈើច្រត់កណ្តឹង",
    accentColor: "#ea580c",
    worldScale: 46,
    startXRatio: 0.9,
    startYRatio: 0.8,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 3.1,
  },
  indian_kid: {
    id: "indian_kid",
    group: "indian",
    nameKm: "ក្មេងឥណ្ឌា (Kurta)",
    descKm: "អាវបុណ្យខៀវ-ទឹកក្រូច · ស្គរវិល Damaru",
    accentColor: "#0284c7",
    worldScale: 41,
    startXRatio: 0.08,
    startYRatio: 0.8,
    speedMultiplier: 1.27,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.08,
    initialPhase: 4.3,
  },
  in_male_baby_8m: {
    id: "in_male_baby_8m",
    group: "indian",
    nameKm: "ទារកប្រុសឥណ្ឌា (៨ ខែ)",
    descKm: "អាវ Kurta ទារកពណ៌លឿងទុំ · កន្សែងផ្កាឈូកមាស & ចំណុច Kala Tika",
    accentColor: "#f97316",
    worldScale: 37,
    startXRatio: 0.11,
    startYRatio: 0.155,
    speedMultiplier: 0.9,
    initialGesture: "wiggle",
    initialBehaviorTimer: 1.2,
    initialPhase: 0.4,
  },
  in_male_boy_5y: {
    id: "in_male_boy_5y",
    group: "indian",
    nameKm: "កុមារាឥណ្ឌា (៥ ឆ្នាំ)",
    descKm: "ឈុត Kurta បៃតងមាស · ក្បាលវិលឈើប្រពៃណី Lattu",
    accentColor: "#0f766e",
    worldScale: 42,
    startXRatio: 0.44,
    startYRatio: 0.2,
    speedMultiplier: 1.22,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.0,
    initialPhase: 1.1,
  },
  in_male_teen_14y: {
    id: "in_male_teen_14y",
    group: "indian",
    nameKm: "យុវជនឥណ្ឌា (១៤ ឆ្នាំ)",
    descKm: "ឯកសណ្ឋានសិស្សអាវធំទឹកប៊ិច · ក្រវ៉ាត់កក្រហមមាស & កាតាបសិស្ស",
    accentColor: "#334155",
    worldScale: 46,
    startXRatio: 0.17,
    startYRatio: 0.275,
    speedMultiplier: 1.15,
    initialGesture: "wave",
    initialBehaviorTimer: 1.25,
    initialPhase: 2.0,
  },
  in_male_young_23y: {
    id: "in_male_young_23y",
    group: "indian",
    nameKm: "យុវបុរសឥណ្ឌា (២៣ ឆ្នាំ)",
    descKm: "អាវ Kurta ខៀវរាជវង្ស · ប៉ាក់លំនាំមាស & ខោ Churidar ស",
    accentColor: "#1d4ed8",
    worldScale: 48,
    startXRatio: 0.64,
    startYRatio: 0.32,
    speedMultiplier: 1.06,
    initialGesture: "dance",
    initialBehaviorTimer: 1.32,
    initialPhase: 2.8,
  },
  in_male_adult_38y: {
    id: "in_male_adult_38y",
    group: "indian",
    nameKm: "បុរសឥណ្ឌា (៣៨ ឆ្នាំ)",
    descKm: "អាវក្រៅ Nehru ក្រហមស្រា · កន្សែងហោប៉ៅមាស & ពុកមាត់សុភាព",
    accentColor: "#881337",
    worldScale: 49,
    startXRatio: 0.67,
    startYRatio: 0.455,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.45,
    initialPhase: 3.6,
  },
  in_male_mid_54y: {
    id: "in_male_mid_54y",
    group: "indian",
    nameKm: "បុរសវ័យកណ្ដាលឥណ្ឌា (៥៤ ឆ្នាំ)",
    descKm: "អាវ Kurta ពណ៌ទឹកឃ្មុំ · វ៉ែនតាដែកស្តើង & សក់លាយប្រាក់",
    accentColor: "#b45309",
    worldScale: 48,
    startXRatio: 0.48,
    startYRatio: 0.545,
    speedMultiplier: 0.9,
    initialGesture: "wave",
    initialBehaviorTimer: 1.6,
    initialPhase: 4.4,
  },
  in_male_senior_69y: {
    id: "in_male_senior_69y",
    group: "indian",
    nameKm: "ព្រឹទ្ធាចារ្យឥណ្ឌា (៦៩ ឆ្នាំ)",
    descKm: "ឈុត Dhoti-Kurta សភ្លឺ · កន្សែង Angavastram លឿងទុំ & វ៉ែនតាមាស",
    accentColor: "#ea580c",
    worldScale: 47,
    startXRatio: 0.18,
    startYRatio: 0.56,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.8,
    initialPhase: 5.1,
  },
  in_male_elder_83y: {
    id: "in_male_elder_83y",
    group: "indian",
    nameKm: "លោកតាឥណ្ឌា ៨៣ ឆ្នាំ (កាន់ឈើច្រត់)",
    descKm: "ឈុត Dhoti ក្រែម & ក្រណាត់ស្មាក្រហម · កាន់ឈើច្រត់ឈើក្រញូងចម្លាក់ស្ពាន់",
    accentColor: "#7f1d1d",
    worldScale: 46,
    startXRatio: 0.7,
    startYRatio: 0.695,
    speedMultiplier: 0.74,
    initialGesture: "walk",
    initialBehaviorTimer: 2.0,
    initialPhase: 0.7,
  },
  in_female_baby_8m: {
    id: "in_female_baby_8m",
    group: "indian",
    nameKm: "ទារិកាឥណ្ឌា (៨ ខែ)",
    descKm: "រ៉ូប Lehenga ផ្កាឈូកទន់ · ចំណុច Bindi តូច & បូសក់ក្រហម",
    accentColor: "#fb7185",
    worldScale: 37,
    startXRatio: 0.89,
    startYRatio: 0.695,
    speedMultiplier: 0.88,
    initialGesture: "wiggle",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.4,
  },
  in_female_girl_5y: {
    id: "in_female_girl_5y",
    group: "indian",
    nameKm: "កុមារីឥណ្ឌា (៥ ឆ្នាំ)",
    descKm: "សំពត់ Lehenga ស្វាយ-ទឹកក្រូច · កាន់ចង្កៀងដី Diya ភ្លឺ",
    accentColor: "#c026d3",
    worldScale: 41,
    startXRatio: 0.16,
    startYRatio: 0.71,
    speedMultiplier: 1.2,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.05,
    initialPhase: 2.2,
  },
  in_female_teen_14y: {
    id: "in_female_teen_14y",
    group: "indian",
    nameKm: "យុវតីឥណ្ឌា (១៤ ឆ្នាំ)",
    descKm: "ឯកសណ្ឋានសិស្សស្រីទឹកប៊ិច · បូក្រហម & កាន់សៀវភៅសិក្សា",
    accentColor: "#1e3a5f",
    worldScale: 45,
    startXRatio: 0.34,
    startYRatio: 0.71,
    speedMultiplier: 1.12,
    initialGesture: "wave",
    initialBehaviorTimer: 1.28,
    initialPhase: 3.0,
  },
  in_female_young_22y: {
    id: "in_female_young_22y",
    group: "indian",
    nameKm: "យុវនារីឥណ្ឌា (២២ ឆ្នាំ)",
    descKm: "ឈុត Salwar Kameez បៃតងមរកត · កន្សែង Dupatta មាស & ក្រវិល Jhumka",
    accentColor: "#047857",
    worldScale: 47,
    startXRatio: 0.95,
    startYRatio: 0.71,
    speedMultiplier: 1.04,
    initialGesture: "dance",
    initialBehaviorTimer: 1.38,
    initialPhase: 3.8,
  },
  in_female_adult_38y: {
    id: "in_female_adult_38y",
    group: "indian",
    nameKm: "ស្ត្រីឥណ្ឌា (៣៨ ឆ្នាំ)",
    descKm: "សារីសូត្រក្រហមមាស · កម្រងផ្កាម្លិះ Gajra លើផ្នួងសក់ & Bindi",
    accentColor: "#991b1b",
    worldScale: 47,
    startXRatio: 0.4,
    startYRatio: 0.725,
    speedMultiplier: 0.96,
    initialGesture: "bow",
    initialBehaviorTimer: 1.5,
    initialPhase: 4.6,
  },
  in_female_mid_54y: {
    id: "in_female_mid_54y",
    group: "indian",
    nameKm: "ស្ត្រីវ័យកណ្ដាលឥណ្ឌា (៥៤ ឆ្នាំ)",
    descKm: "សារី Kanjivaram ស្វាយមាស · វ៉ែនតាដែកស្តើង & ផ្កាម្លិះ Gajra",
    accentColor: "#581c87",
    worldScale: 47,
    startXRatio: 0.63,
    startYRatio: 0.74,
    speedMultiplier: 0.89,
    initialGesture: "wave",
    initialBehaviorTimer: 1.65,
    initialPhase: 5.3,
  },
  in_female_senior_68y: {
    id: "in_female_senior_68y",
    group: "indian",
    nameKm: "ព្រឹទ្ធាចារ្យស្រីឥណ្ឌា (៦៨ ឆ្នាំ)",
    descKm: "សារីសូត្រពណ៌ភ្លុក-មាស · សក់ផ្នួងប្រាក់ & វ៉ែនតាមូលមាស",
    accentColor: "#d97706",
    worldScale: 46,
    startXRatio: 0.84,
    startYRatio: 0.755,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 0.9,
  },
  in_female_elder_83y: {
    id: "in_female_elder_83y",
    group: "indian",
    nameKm: "លោកយាយឥណ្ឌា ៨៣ ឆ្នាំ (កាន់ឈើច្រត់)",
    descKm: "សារីក្រែមជាយក្រហម · វ៉ែនតាមាស & កាន់ឈើច្រត់ឈើខ្លឹមចន្ទន៍",
    accentColor: "#7f1d1d",
    worldScale: 45,
    startXRatio: 0.23,
    startYRatio: 0.785,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.5,
  },
  th_male_baby_8m: {
    id: "th_male_baby_8m",
    group: "thai",
    nameKm: "ទារកប្រុសថៃ (៨ ខែ)",
    descKm: "អាវសូត្រទារកពណ៌មាសក្រែម · កន្សែងផ្កា Ratchaphruek",
    accentColor: "#eab308",
    worldScale: 37,
    startXRatio: 0.33,
    startYRatio: 0.27,
    speedMultiplier: 0.9,
    initialGesture: "wiggle",
    initialBehaviorTimer: 1.2,
    initialPhase: 0.3,
  },
  th_male_boy_5y: {
    id: "th_male_boy_5y",
    group: "thai",
    nameKm: "កុមារាថៃ (៥ ឆ្នាំ)",
    descKm: "អាវ Suea Phraratchathan ខៀវ-មាស · ខោចងក្បិន & ក្បាលវិល Luk Khang",
    accentColor: "#1e40af",
    worldScale: 42,
    startXRatio: 0.754,
    startYRatio: 0.33,
    speedMultiplier: 1.22,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.0,
    initialPhase: 1.0,
  },
  th_male_teen_14y: {
    id: "th_male_teen_14y",
    group: "thai",
    nameKm: "យុវជនថៃ (១៤ ឆ្នាំ)",
    descKm: "ឯកសណ្ឋានសិស្សថៃអាវស · ខោខ្លីខ្មៅ & កាតាបសិស្ស",
    accentColor: "#334155",
    worldScale: 46,
    startXRatio: 0.114,
    startYRatio: 0.43,
    speedMultiplier: 1.15,
    initialGesture: "wave",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.9,
  },
  th_male_young_23y: {
    id: "th_male_young_23y",
    group: "thai",
    nameKm: "យុវបុរសថៃ (២៣ ឆ្នាំ)",
    descKm: "អាវសូត្របៃតងទឹកប៊ិច · ឡេវមាសបែបទំនើបបាងកក",
    accentColor: "#0f766e",
    worldScale: 48,
    startXRatio: 0.778,
    startYRatio: 0.46,
    speedMultiplier: 1.06,
    initialGesture: "dance",
    initialBehaviorTimer: 1.32,
    initialPhase: 2.7,
  },
  th_male_adult_38y: {
    id: "th_male_adult_38y",
    group: "thai",
    nameKm: "បុរសថៃ (៣៨ ឆ្នាំ)",
    descKm: "អាវសូត្រមាសក្រែម Phraratchathan · ខោចងក្បិនទឹកប៊ិច",
    accentColor: "#ca8a04",
    worldScale: 49,
    startXRatio: 0.298,
    startYRatio: 0.55,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.45,
    initialPhase: 3.5,
  },
  th_male_mid_54y: {
    id: "th_male_mid_54y",
    group: "thai",
    nameKm: "បុរសវ័យកណ្ដាលថៃ (៥៤ ឆ្នាំ)",
    descKm: "អាវ Mor Hom ពណ៌ខៀវចាស់ · វ៉ែនតាដែកស្តើង & សក់លាយប្រាក់",
    accentColor: "#1e3a5f",
    worldScale: 48,
    startXRatio: 0.554,
    startYRatio: 0.78,
    speedMultiplier: 0.9,
    initialGesture: "wave",
    initialBehaviorTimer: 1.6,
    initialPhase: 4.3,
  },
  th_male_senior_69y: {
    id: "th_male_senior_69y",
    group: "thai",
    nameKm: "ព្រឹទ្ធាចារ្យថៃ (៦៩ ឆ្នាំ)",
    descKm: "ឈុត Raj Pattern សូត្រភ្លុក · ខ្សែស្មាមាស & វ៉ែនតាមូលមាស",
    accentColor: "#d97706",
    worldScale: 47,
    startXRatio: 0.362,
    startYRatio: 0.79,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.8,
    initialPhase: 5.0,
  },
  th_male_elder_83y: {
    id: "th_male_elder_83y",
    group: "thai",
    nameKm: "លោកតាថៃ ៨៣ ឆ្នាំ (កាន់ឈើច្រត់)",
    descKm: "អាវក្រែម & កន្សែងក្រឡា Pha Khao Ma · កាន់ឈើច្រត់ឈើម៉ៃសាក់ចម្លាក់ស្ពាន់",
    accentColor: "#7f1d1d",
    worldScale: 46,
    startXRatio: 0.13,
    startYRatio: 0.85,
    speedMultiplier: 0.74,
    initialGesture: "walk",
    initialBehaviorTimer: 2.0,
    initialPhase: 0.6,
  },
  th_female_baby_8m: {
    id: "th_female_baby_8m",
    group: "thai",
    nameKm: "ទារិកាថៃ (៨ ខែ)",
    descKm: "រ៉ូបសូត្រផ្កាអ័រគីដេទន់ · កន្សែងផ្កា Ratchaphruek & បូមាស",
    accentColor: "#f472b6",
    worldScale: 37,
    startXRatio: 0.946,
    startYRatio: 0.85,
    speedMultiplier: 0.88,
    initialGesture: "wiggle",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.3,
  },
  th_female_girl_5y: {
    id: "th_female_girl_5y",
    group: "thai",
    nameKm: "កុមារីថៃ (៥ ឆ្នាំ)",
    descKm: "ឈុត Chut Thai ផ្កាឈូក-មាស · កាន់កម្រងផ្កា Phuang Malai",
    accentColor: "#ec4899",
    worldScale: 41,
    startXRatio: 0.474,
    startYRatio: 0.86,
    speedMultiplier: 1.2,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.05,
    initialPhase: 2.1,
  },
  th_female_teen_14y: {
    id: "th_female_teen_14y",
    group: "thai",
    nameKm: "យុវតីថៃ (១៤ ឆ្នាំ)",
    descKm: "ឯកសណ្ឋានសិស្សស្រីថៃអាវស-បូខៀវ · សំពត់ផ្នត់ & កាន់សៀវភៅ",
    accentColor: "#1e3a5f",
    worldScale: 45,
    startXRatio: 0.53,
    startYRatio: 0.86,
    speedMultiplier: 1.12,
    initialGesture: "wave",
    initialBehaviorTimer: 1.28,
    initialPhase: 2.9,
  },
  th_female_young_22y: {
    id: "th_female_young_22y",
    group: "thai",
    nameKm: "យុវនារីថៃ (២២ ឆ្នាំ)",
    descKm: "ឈុត Chut Thai Chakkri ខៀវមរកត-មាស · ស្បៃសូត្រ & ផ្កាសៀតសក់",
    accentColor: "#0d9488",
    worldScale: 47,
    startXRatio: 0.786,
    startYRatio: 0.87,
    speedMultiplier: 1.04,
    initialGesture: "dance",
    initialBehaviorTimer: 1.38,
    initialPhase: 3.7,
  },
  th_female_adult_38y: {
    id: "th_female_adult_38y",
    group: "thai",
    nameKm: "ស្ត្រីថៃ (៣៨ ឆ្នាំ)",
    descKm: "ឈុត Chut Thai Borom Phiman ឈូកមាស · ផ្នួងសក់ស្នៀតមាស",
    accentColor: "#be185d",
    worldScale: 47,
    startXRatio: 0.658,
    startYRatio: 0.88,
    speedMultiplier: 0.96,
    initialGesture: "bow",
    initialBehaviorTimer: 1.5,
    initialPhase: 4.5,
  },
  th_female_mid_54y: {
    id: "th_female_mid_54y",
    group: "thai",
    nameKm: "ស្ត្រីវ័យកណ្ដាលថៃ (៥៤ ឆ្នាំ)",
    descKm: "អាវសូត្រ Pha Mai បៃតងមាស · វ៉ែនតាដែកស្តើង & ផ្កាម្លិះសៀតផ្នួង",
    accentColor: "#065f46",
    worldScale: 47,
    startXRatio: 0.898,
    startYRatio: 0.89,
    speedMultiplier: 0.89,
    initialGesture: "wave",
    initialBehaviorTimer: 1.65,
    initialPhase: 5.2,
  },
  th_female_senior_68y: {
    id: "th_female_senior_68y",
    group: "thai",
    nameKm: "ព្រឹទ្ធាចារ្យស្រីថៃ (៦៨ ឆ្នាំ)",
    descKm: "អាវសូត្រក្រែម-មាស Lanna · សំពត់ Pha Sinh ស្វាយ & វ៉ែនតាមាស",
    accentColor: "#b45309",
    worldScale: 46,
    startXRatio: 0.202,
    startYRatio: 0.9,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 0.8,
  },
  th_female_elder_83y: {
    id: "th_female_elder_83y",
    group: "thai",
    nameKm: "លោកយាយថៃ ៨៣ ឆ្នាំ (កាន់ឈើច្រត់)",
    descKm: "អាវសូត្រក្រែម-ស្បៃក្រហម · កាន់ឈើច្រត់ឈើក្រញូងចម្លាក់ស្ពាន់",
    accentColor: "#7f1d1d",
    worldScale: 45,
    startXRatio: 0.394,
    startYRatio: 0.9,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.4,
  },
  vn_male_baby_8m: {
    id: "vn_male_baby_8m",
    group: "vietnamese",
    nameKm: "ទារកប្រុសវៀតណាម ៨ ខែ",
    descKm: "អាវ Áo dài កូនក្មេងពណ៌ផ្ទៃមេឃ · លំនាំផ្កាឈូកមាស & ញញឹមស្រស់",
    accentColor: "#60a5fa",
    worldScale: 37,
    startXRatio: 0.571,
    startYRatio: 0.947,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.2,
  },
  vn_male_boy_5y: {
    id: "vn_male_boy_5y",
    group: "vietnamese",
    nameKm: "កុមារាវៀតណាម ៥ ឆ្នាំ",
    descKm: "អាវ Áo dài ក្រហមបុណ្យតេត · កាន់កូនវិល Con quay",
    accentColor: "#b91c1c",
    worldScale: 42,
    startXRatio: 0.447,
    startYRatio: 0.947,
    speedMultiplier: 1.18,
    initialGesture: "skip",
    initialBehaviorTimer: 1.25,
    initialPhase: 0.7,
  },
  vn_male_teen_14y: {
    id: "vn_male_teen_14y",
    group: "vietnamese",
    nameKm: "យុវជនសិស្សវៀតណាម ១៤ ឆ្នាំ",
    descKm: "អាវសិស្សពណ៌ស-កន្សែងក្រហម Khăn quàng đỏ & កាតាបសិក្សា",
    accentColor: "#dc2626",
    worldScale: 46,
    startXRatio: 0.694,
    startYRatio: 0.947,
    speedMultiplier: 1.12,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.1,
  },
  vn_male_young_23y: {
    id: "vn_male_young_23y",
    group: "vietnamese",
    nameKm: "យុវបុរសវៀតណាម ២៣ ឆ្នាំ",
    descKm: "អាវ Áo dài សូត្របៃតងត្បូង · ខោសូត្រពណ៌ស Quần lụa",
    accentColor: "#0f766e",
    worldScale: 49,
    startXRatio: 0.456,
    startYRatio: 0.729,
    speedMultiplier: 1.06,
    initialGesture: "wave",
    initialBehaviorTimer: 1.45,
    initialPhase: 1.6,
  },
  vn_male_adult_38y: {
    id: "vn_male_adult_38y",
    group: "vietnamese",
    nameKm: "បុរសវៀតណាម ៣៨ ឆ្នាំ",
    descKm: "អាវ Áo dài ខៀវចាស់-ផ្កាយស្គរ Đông Sơn & ឈ្នួតក្បាល Khăn đóng",
    accentColor: "#1e3a8a",
    worldScale: 50,
    startXRatio: 0.59,
    startYRatio: 0.104,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.0,
  },
  vn_male_mid_54y: {
    id: "vn_male_mid_54y",
    group: "vietnamese",
    nameKm: "បុរសវ័យកណ្ដាលវៀតណាម ៥៤ ឆ្នាំ",
    descKm: "អាវ Áo bà ba ពណ៌ត្នោត · វ៉ែនតា & ពុកមាត់ស្រទន់",
    accentColor: "#78350f",
    worldScale: 49,
    startXRatio: 0.567,
    startYRatio: 0.424,
    speedMultiplier: 0.9,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 0.5,
  },
  vn_male_senior_69y: {
    id: "vn_male_senior_69y",
    group: "vietnamese",
    nameKm: "ព្រឹទ្ធាចារ្យវៀតណាម ៦៩ ឆ្នាំ",
    descKm: "អាវ Áo dài សូត្រមាសក្រែម · ឈ្នួត Khăn đóng & វ៉ែនតាដែកមាស",
    accentColor: "#b45309",
    worldScale: 47,
    startXRatio: 0.625,
    startYRatio: 0.947,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 1.3,
  },
  vn_male_elder_83y: {
    id: "vn_male_elder_83y",
    group: "vietnamese",
    nameKm: "លោកតាវៀតណាម ៨៣ ឆ្នាំ (កាន់ឈើច្រត់)",
    descKm: "អាវ Áo dài សូត្រស-ឈ្នួតក្រហម Khăn đóng · កាន់ឈើច្រត់ឫស្សី",
    accentColor: "#7f1d1d",
    worldScale: 46,
    startXRatio: 0.514,
    startYRatio: 0.464,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.3,
  },
  vn_female_baby_8m: {
    id: "vn_female_baby_8m",
    group: "vietnamese",
    nameKm: "ទារិកាវៀតណាម ៨ ខែ",
    descKm: "អាវ Áo dài កូនក្មេងពណ៌ផ្កាឈូក · ផ្កាឈូកមាស & បូសក់",
    accentColor: "#f472b6",
    worldScale: 37,
    startXRatio: 0.928,
    startYRatio: 0.276,
    speedMultiplier: 0.86,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.4,
  },
  vn_female_girl_5y: {
    id: "vn_female_girl_5y",
    group: "vietnamese",
    nameKm: "កុមារីវៀតណាម ៥ ឆ្នាំ",
    descKm: "អាវ Áo dài ផ្កាឈូក-ទឹកក្រូច · កាន់ចង្កៀងផ្កាឈូក Đèn hoa đăng",
    accentColor: "#fb7185",
    worldScale: 41,
    startXRatio: 0.212,
    startYRatio: 0.104,
    speedMultiplier: 1.16,
    initialGesture: "dance",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.0,
  },
  vn_female_teen_14y: {
    id: "vn_female_teen_14y",
    group: "vietnamese",
    nameKm: "យុវតីសិស្សស្រីវៀតណាម ១៤ ឆ្នាំ",
    descKm: "អាវ Áo dài សិស្សស្រីពណ៌សសុទ្ធ · កាន់សៀវភៅកត់ត្រា",
    accentColor: "#cbd5e1",
    worldScale: 45,
    startXRatio: 0.472,
    startYRatio: 0.344,
    speedMultiplier: 1.1,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.7,
  },
  vn_female_young_22y: {
    id: "vn_female_young_22y",
    group: "vietnamese",
    nameKm: "យុវនារីវៀតណាម ២២ ឆ្នាំ",
    descKm: "អាវ Áo dài ផ្កាឈូកក្រហម · ពាក់មួកស្លឹក Nón Lá ប្រពៃណី",
    accentColor: "#e11d48",
    worldScale: 47,
    startXRatio: 0.124,
    startYRatio: 0.54,
    speedMultiplier: 1.02,
    initialGesture: "wave",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.9,
  },
  vn_female_adult_38y: {
    id: "vn_female_adult_38y",
    group: "vietnamese",
    nameKm: "ស្ត្រីវៀតណាម ៣៨ ឆ្នាំ",
    descKm: "អាវ Áo dài សូត្របៃតងត្បូង · ឈ្នួត Khăn vấn & ម្ជុលសក់មាស",
    accentColor: "#047857",
    worldScale: 48,
    startXRatio: 0.082,
    startYRatio: 0.882,
    speedMultiplier: 0.96,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.1,
  },
  vn_female_mid_54y: {
    id: "vn_female_mid_54y",
    group: "vietnamese",
    nameKm: "ស្ត្រីវ័យកណ្ដាលវៀតណាម ៥៤ ឆ្នាំ",
    descKm: "អាវ Áo dài ស្វាយចាស់-គុជខ្យង · វ៉ែនតា & ផ្កាឈូកមាស",
    accentColor: "#6b21a8",
    worldScale: 47,
    startXRatio: 0.91,
    startYRatio: 0.416,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.72,
    initialPhase: 1.2,
  },
  vn_female_senior_68y: {
    id: "vn_female_senior_68y",
    group: "vietnamese",
    nameKm: "ព្រឹទ្ធាចារ្យស្រីវៀតណាម ៦៨ ឆ្នាំ",
    descKm: "អាវ Áo dài ក្រែម-កន្សែង Khăn rằn & វ៉ែនតាដែកមាស",
    accentColor: "#92400e",
    worldScale: 46,
    startXRatio: 0.265,
    startYRatio: 0.487,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 0.8,
  },
  vn_female_elder_83y: {
    id: "vn_female_elder_83y",
    group: "vietnamese",
    nameKm: "លោកយាយវៀតណាម ៨៣ ឆ្នាំ (កាន់ឈើច្រត់)",
    descKm: "អាវ Áo dài ត្នោតចាស់-ឈ្នួត Khăn vấn · កាន់ឈើច្រត់ឈើក្រញូង",
    accentColor: "#6d3b2b",
    worldScale: 45,
    startXRatio: 0.047,
    startYRatio: 0.738,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.4,
  },
  ph_male_baby_8m: {
    id: "ph_male_baby_8m",
    group: "filipino",
    nameKm: "ទារកប្រុសហ្វីលីពីន ៨ ខែ",
    descKm: "ឈុត Barong កូនក្មេងផ្ទៃមេឃ-ស · ផ្កា Sampaguita & ញញឹមស្រស់",
    accentColor: "#38bdf8",
    worldScale: 37,
    startXRatio: 0.685,
    startYRatio: 0.102,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.3,
  },
  ph_male_boy_5y: {
    id: "ph_male_boy_5y",
    group: "filipino",
    nameKm: "កុមារាហ្វីលីពីន ៥ ឆ្នាំ",
    descKm: "អាវ Barong Tagalog ពណ៌មាសក្រែម · កាន់កូនវិលឈើ Trumpo",
    accentColor: "#d97706",
    worldScale: 42,
    startXRatio: 0.415,
    startYRatio: 0.422,
    speedMultiplier: 1.18,
    initialGesture: "skip",
    initialBehaviorTimer: 1.25,
    initialPhase: 0.8,
  },
  ph_male_teen_14y: {
    id: "ph_male_teen_14y",
    group: "filipino",
    nameKm: "យុវជនសិស្សហ្វីលីពីន ១៤ ឆ្នាំ",
    descKm: "ឯកសណ្ឋានសិស្សអាវស-ក្រវាត់កខៀវ & កាតាបសិក្សា",
    accentColor: "#1d4ed8",
    worldScale: 46,
    startXRatio: 0.269,
    startYRatio: 0.716,
    speedMultiplier: 1.12,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.2,
  },
  ph_male_young_23y: {
    id: "ph_male_young_23y",
    group: "filipino",
    nameKm: "យុវបុរសហ្វីលីពីន ២៣ ឆ្នាំ",
    descKm: "អាវ Barong Tagalog ប៉ាក់ Callado ប្រពៃណី · ខោខ្មៅ",
    accentColor: "#ca8a04",
    worldScale: 49,
    startXRatio: 0.526,
    startYRatio: 0.3,
    speedMultiplier: 1.06,
    initialGesture: "wave",
    initialBehaviorTimer: 1.45,
    initialPhase: 1.5,
  },
  ph_male_adult_38y: {
    id: "ph_male_adult_38y",
    group: "filipino",
    nameKm: "បុរសហ្វីលីពីន ៣៨ ឆ្នាំ",
    descKm: "អាវ Barong សូត្រ Piña ពណ៌មាសប្រាក់ · កាន់ខ្លួនសុភាព",
    accentColor: "#92400e",
    worldScale: 50,
    startXRatio: 0.374,
    startYRatio: 0.56,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.0,
  },
  ph_male_mid_54y: {
    id: "ph_male_mid_54y",
    group: "filipino",
    nameKm: "បុរសវ័យកណ្ដាលហ្វីលីពីន ៥៤ ឆ្នាំ",
    descKm: "អាវ Barong ខៀវ-មាស · វ៉ែនតា & ពុកមាត់ស្រទន់",
    accentColor: "#1e3a8a",
    worldScale: 49,
    startXRatio: 0.3,
    startYRatio: 0.949,
    speedMultiplier: 0.9,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 0.6,
  },
  ph_male_senior_69y: {
    id: "ph_male_senior_69y",
    group: "filipino",
    nameKm: "ព្រឹទ្ធាចារ្យហ្វីលីពីន ៦៩ ឆ្នាំ",
    descKm: "អាវ Barong សូត្រក្រែមប្រណីត · វ៉ែនតាដែកមាស & ពុកចង្ការប្រាក់",
    accentColor: "#b45309",
    worldScale: 47,
    startXRatio: 0.756,
    startYRatio: 0.102,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 1.4,
  },
  ph_male_elder_83y: {
    id: "ph_male_elder_83y",
    group: "filipino",
    nameKm: "លោកតាហ្វីលីពីន ៨៣ ឆ្នាំ (Lolo · កាន់ឈើច្រត់)",
    descKm: "អាវ Barong សូត្រ Piña ភ្លឺថ្លា · កាន់ឈើច្រត់ឈើ Narra",
    accentColor: "#7c2d12",
    worldScale: 46,
    startXRatio: 0.8,
    startYRatio: 0.949,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.2,
  },
  ph_female_baby_8m: {
    id: "ph_female_baby_8m",
    group: "filipino",
    nameKm: "ទារិកាហ្វីលីពីន ៨ ខែ",
    descKm: "ឈុត Baro't Saya កូនក្មេងផ្កាឈូក · ផ្កា Sampaguita & បូសក់",
    accentColor: "#f472b6",
    worldScale: 37,
    startXRatio: 0.304,
    startYRatio: 0.102,
    speedMultiplier: 0.86,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.5,
  },
  ph_female_girl_5y: {
    id: "ph_female_girl_5y",
    group: "filipino",
    nameKm: "កុមារីហ្វីលីពីន ៥ ឆ្នាំ",
    descKm: "ឈុត Terno ដៃមេអំបៅផ្កាឈូក · កាន់ផ្លិត Abaniko",
    accentColor: "#ec4899",
    worldScale: 41,
    startXRatio: 0.732,
    startYRatio: 0.758,
    speedMultiplier: 1.16,
    initialGesture: "dance",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.1,
  },
  ph_female_teen_14y: {
    id: "ph_female_teen_14y",
    group: "filipino",
    nameKm: "យុវតីសិស្សស្រីហ្វីលីពីន ១៤ ឆ្នាំ",
    descKm: "ឯកសណ្ឋានសិស្សស្រីខ្សែបូខៀវ · កាន់សៀវភៅកត់ត្រា",
    accentColor: "#3b82f6",
    worldScale: 45,
    startXRatio: 0.126,
    startYRatio: 0.769,
    speedMultiplier: 1.1,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.8,
  },
  ph_female_young_22y: {
    id: "ph_female_young_22y",
    group: "filipino",
    nameKm: "យុវនារីហ្វីលីពីន ២២ ឆ្នាំ",
    descKm: "ឈុត Maria Clara / Terno ដៃមេអំបៅក្រហម & កន្សែង Pañuelo",
    accentColor: "#be123c",
    worldScale: 47,
    startXRatio: 0.881,
    startYRatio: 0.611,
    speedMultiplier: 1.02,
    initialGesture: "wave",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.9,
  },
  ph_female_adult_38y: {
    id: "ph_female_adult_38y",
    group: "filipino",
    nameKm: "ស្ត្រីហ្វីលីពីន ៣៨ ឆ្នាំ",
    descKm: "ឈុត Terno សូត្របៃតងត្បូង-ដៃមេអំបៅ · ផ្កា Sampaguita",
    accentColor: "#0f766e",
    worldScale: 48,
    startXRatio: 0.189,
    startYRatio: 0.638,
    speedMultiplier: 0.96,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.0,
  },
  ph_female_mid_54y: {
    id: "ph_female_mid_54y",
    group: "filipino",
    nameKm: "ស្ត្រីវ័យកណ្ដាលហ្វីលីពីន ៥៤ ឆ្នាំ",
    descKm: "ឈុត Baro't Saya ស្វាយ-គុជខ្យង · វ៉ែនតា & ម្ជុលសក់មាស",
    accentColor: "#7e22ce",
    worldScale: 47,
    startXRatio: 0.21,
    startYRatio: 0.496,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.72,
    initialPhase: 1.3,
  },
  ph_female_senior_68y: {
    id: "ph_female_senior_68y",
    group: "filipino",
    nameKm: "ព្រឹទ្ធាចារ្យស្រីហ្វីលីពីន ៦៨ ឆ្នាំ",
    descKm: "ឈុត Terno ក្រែម-កន្សែង Pañuelo & វ៉ែនតាដែកមាស",
    accentColor: "#a16207",
    worldScale: 46,
    startXRatio: 0.526,
    startYRatio: 0.713,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 0.7,
  },
  ph_female_elder_83y: {
    id: "ph_female_elder_83y",
    group: "filipino",
    nameKm: "លោកយាយហ្វីលីពីន ៨៣ ឆ្នាំ (Lola · កាន់ឈើច្រត់)",
    descKm: "ឈុត Baro't Saya ត្នោត-មាស · កាន់ឈើច្រត់ឈើ Kamagong",
    accentColor: "#6d3b2b",
    worldScale: 45,
    startXRatio: 0.174,
    startYRatio: 0.196,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.5,
  },
  my_male_baby_8m: {
    id: "my_male_baby_8m",
    group: "malaysian",
    nameKm: "ទារកប្រុសម៉ាឡេស៊ី ៨ ខែ",
    descKm: "ឈុត Baju Melayu កូនក្មេងផ្ទៃមេឃ · ផ្កា Bunga Raya & ញញឹមស្រស់",
    accentColor: "#38bdf8",
    worldScale: 37,
    startXRatio: 0.35,
    startYRatio: 0.416,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.4,
  },
  my_male_boy_5y: {
    id: "my_male_boy_5y",
    group: "malaysian",
    nameKm: "កុមារាម៉ាឡេស៊ី ៥ ឆ្នាំ",
    descKm: "ឈុត Baju Melayu បៃតង-Songkok · កាន់កូនវិល Gasing",
    accentColor: "#047857",
    worldScale: 42,
    startXRatio: 0.512,
    startYRatio: 0.202,
    speedMultiplier: 1.18,
    initialGesture: "skip",
    initialBehaviorTimer: 1.25,
    initialPhase: 0.9,
  },
  my_male_teen_14y: {
    id: "my_male_teen_14y",
    group: "malaysian",
    nameKm: "យុវជនសិស្សម៉ាឡេស៊ី ១៤ ឆ្នាំ",
    descKm: "ឯកសណ្ឋានសិស្សអាវស-ក្រវាត់កខៀវ & មួក Songkok",
    accentColor: "#15803d",
    worldScale: 46,
    startXRatio: 0.637,
    startYRatio: 0.522,
    speedMultiplier: 1.12,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.3,
  },
  my_male_young_23y: {
    id: "my_male_young_23y",
    group: "malaysian",
    nameKm: "យុវបុរសម៉ាឡេស៊ី ២៣ ឆ្នាំ",
    descKm: "ឈុត Baju Melayu Teluk Belanga · កន្សែង Samping & Songkok",
    accentColor: "#0f766e",
    worldScale: 49,
    startXRatio: 0.3,
    startYRatio: 0.856,
    speedMultiplier: 1.06,
    initialGesture: "wave",
    initialBehaviorTimer: 1.45,
    initialPhase: 1.6,
  },
  my_male_adult_38y: {
    id: "my_male_adult_38y",
    group: "malaysian",
    nameKm: "បុរសម៉ាឡេស៊ី ៣៨ ឆ្នាំ",
    descKm: "ឈុត Baju Melayu Cekak Musang ខៀវ-មាស · កន្សែង Songket",
    accentColor: "#1e3a8a",
    worldScale: 50,
    startXRatio: 0.954,
    startYRatio: 0.549,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.1,
  },
  my_male_mid_54y: {
    id: "my_male_mid_54y",
    group: "malaysian",
    nameKm: "បុរសវ័យកណ្ដាលម៉ាឡេស៊ី ៥៤ ឆ្នាំ",
    descKm: "ឈុត Baju Melayu ក្រហមទុំ-Samping · វ៉ែនតា & Songkok",
    accentColor: "#881337",
    worldScale: 49,
    startXRatio: 0.046,
    startYRatio: 0.416,
    speedMultiplier: 0.9,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 0.7,
  },
  my_male_senior_69y: {
    id: "my_male_senior_69y",
    group: "malaysian",
    nameKm: "ព្រឹទ្ធាចារ្យម៉ាឡេស៊ី ៦៩ ឆ្នាំ",
    descKm: "ឈុត Baju Melayu សូត្រក្រែម · មួក Kopiah ស & វ៉ែនតាដែកមាស",
    accentColor: "#b45309",
    worldScale: 47,
    startXRatio: 0.167,
    startYRatio: 0.949,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 1.5,
  },
  my_male_elder_83y: {
    id: "my_male_elder_83y",
    group: "malaysian",
    nameKm: "លោកតាម៉ាឡេស៊ី ៨៣ ឆ្នាំ (Datuk · កាន់ឈើច្រត់)",
    descKm: "ឈុត Baju Melayu សូត្រ-Kopiah ស · កាន់ឈើច្រត់ឈើ Cengal",
    accentColor: "#065f46",
    worldScale: 46,
    startXRatio: 0.825,
    startYRatio: 0.829,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.3,
  },
  my_female_baby_8m: {
    id: "my_female_baby_8m",
    group: "malaysian",
    nameKm: "ទារិកាម៉ាឡេស៊ី ៨ ខែ",
    descKm: "ឈុត Baju Kurung កូនក្មេងផ្កាឈូក · ផ្កា Bunga Raya & បូសក់",
    accentColor: "#f472b6",
    worldScale: 37,
    startXRatio: 0.738,
    startYRatio: 0.869,
    speedMultiplier: 0.86,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.6,
  },
  my_female_girl_5y: {
    id: "my_female_girl_5y",
    group: "malaysian",
    nameKm: "កុមារីម៉ាឡេស៊ី ៥ ឆ្នាំ",
    descKm: "ឈុត Baju Kurung ផ្កាឈូក-Batik · កាន់ខ្លែង Wau Bulan",
    accentColor: "#ec4899",
    worldScale: 41,
    startXRatio: 0.592,
    startYRatio: 0.182,
    speedMultiplier: 1.16,
    initialGesture: "dance",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.2,
  },
  my_female_teen_14y: {
    id: "my_female_teen_14y",
    group: "malaysian",
    nameKm: "យុវតីសិស្សស្រីម៉ាឡេស៊ី ១៤ ឆ្នាំ",
    descKm: "ឈុត Baju Kurung ស-Tudung សិស្សស្រី · កាន់សៀវភៅកត់ត្រា",
    accentColor: "#0ea5e9",
    worldScale: 45,
    startXRatio: 0.646,
    startYRatio: 0.809,
    speedMultiplier: 1.1,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.9,
  },
  my_female_young_22y: {
    id: "my_female_young_22y",
    group: "malaysian",
    nameKm: "យុវនារីម៉ាឡេស៊ី ២២ ឆ្នាំ",
    descKm: "ឈុត Baju Kebaya ក្រហម-ម្ជុល Kerongsang & ផ្កា Bunga Raya",
    accentColor: "#be123c",
    worldScale: 47,
    startXRatio: 0.838,
    startYRatio: 0.582,
    speedMultiplier: 1.02,
    initialGesture: "wave",
    initialBehaviorTimer: 1.5,
    initialPhase: 1.0,
  },
  my_female_adult_38y: {
    id: "my_female_adult_38y",
    group: "malaysian",
    nameKm: "ស្ត្រីម៉ាឡេស៊ី ៣៨ ឆ្នាំ",
    descKm: "ឈុត Baju Kurung សូត្រ Songket បៃតង-មាស · ថ្លៃថ្នូរ",
    accentColor: "#047857",
    worldScale: 48,
    startXRatio: 0.796,
    startYRatio: 0.302,
    speedMultiplier: 0.96,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.1,
  },
  my_female_mid_54y: {
    id: "my_female_mid_54y",
    group: "malaysian",
    nameKm: "ស្ត្រីវ័យកណ្ដាលម៉ាឡេស៊ី ៥៤ ឆ្នាំ",
    descKm: "ឈុត Baju Kurung ស្វាយ-Tudung ខ្ទាស់ម្ជុលមាស & វ៉ែនតា",
    accentColor: "#6b21a8",
    worldScale: 47,
    startXRatio: 0.721,
    startYRatio: 0.276,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.72,
    initialPhase: 1.4,
  },
  my_female_senior_68y: {
    id: "my_female_senior_68y",
    group: "malaysian",
    nameKm: "ព្រឹទ្ធាចារ្យស្រីម៉ាឡេស៊ី ៦៨ ឆ្នាំ",
    descKm: "ឈុត Baju Kurung មាសក្រែម · Tudung ទន់ភ្លន់ & វ៉ែនតាដែកមាស",
    accentColor: "#b45309",
    worldScale: 46,
    startXRatio: 0.442,
    startYRatio: 0.102,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 0.8,
  },
  my_female_elder_83y: {
    id: "my_female_elder_83y",
    group: "malaysian",
    nameKm: "លោកយាយម៉ាឡេស៊ី ៨៣ ឆ្នាំ (Nenek · កាន់ឈើច្រត់)",
    descKm: "ឈុត Baju Kebaya Labuh-កន្សែង Selendang · កាន់ឈើច្រត់ឈើ Merbau",
    accentColor: "#5c3422",
    worldScale: 45,
    startXRatio: 0.662,
    startYRatio: 0.382,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.6,
  },
  en_male_baby_8m: {
    id: "en_male_baby_8m",
    group: "english",
    nameKm: "ទារកប្រុសអង់គ្លេស ៨ ខែ",
    descKm: "ឈុតរោមចៀមកូនក្មេងពណ៌ផ្ទៃមេឃ · ផ្កាកុលាប Tudor & សក់មាស",
    accentColor: "#60a5fa",
    worldScale: 37,
    startXRatio: 0.565,
    startYRatio: 0.627,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.5,
  },
  en_male_boy_5y: {
    id: "en_male_boy_5y",
    group: "english",
    nameKm: "កុមារាអង់គ្លេស ៥ ឆ្នាំ",
    descKm: "អាវក្រៅទាហានជើងទឹក-ក្រវាត់កក្រហម · កាន់ឡានក្រុងទីក្រុងឡុងដ៍ក្រហម",
    accentColor: "#dc2626",
    worldScale: 42,
    startXRatio: 0.424,
    startYRatio: 0.267,
    speedMultiplier: 1.18,
    initialGesture: "skip",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.0,
  },
  en_male_teen_14y: {
    id: "en_male_teen_14y",
    group: "english",
    nameKm: "យុវជនសិស្សអង់គ្លេស ១៤ ឆ្នាំ",
    descKm: "ឯកសណ្ឋានសាលាអង់គ្លេស · អាវក្រៅប្រផេះ-ក្រវាត់កឈាមជ្រូក & កាបូបស្បែក",
    accentColor: "#334155",
    worldScale: 46,
    startXRatio: 0.674,
    startYRatio: 0.753,
    speedMultiplier: 1.12,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.4,
  },
  en_male_young_23y: {
    id: "en_male_young_23y",
    group: "english",
    nameKm: "យុវបុរសអង់គ្លេស ២៣ ឆ្នាំ",
    descKm: "អាវកាក់ Tweed Savile Row · មួក Flat Cap ប្រពៃណីអង់គ្លេស",
    accentColor: "#78624b",
    worldScale: 49,
    startXRatio: 0.824,
    startYRatio: 0.48,
    speedMultiplier: 1.06,
    initialGesture: "wave",
    initialBehaviorTimer: 1.45,
    initialPhase: 1.8,
  },
  en_male_adult_38y: {
    id: "en_male_adult_38y",
    group: "english",
    nameKm: "បុរសអង់គ្លេស ៣៨ ឆ្នាំ",
    descKm: "អាវធំកាត់ដេរខៀវចាស់ពីរជួរឡេវ · កន្សែងបង់កក្រហម & ថ្លៃថ្នូរ",
    accentColor: "#1e293b",
    worldScale: 50,
    startXRatio: 0.157,
    startYRatio: 0.407,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.2,
  },
  en_male_mid_54y: {
    id: "en_male_mid_54y",
    group: "english",
    nameKm: "បុរសវ័យកណ្ដាលអង់គ្លេស ៥៤ ឆ្នាំ",
    descKm: "អាវ Tweed បៃតងព្រៃ-ខ្សែនាឡិកាមាស · ពុកមាត់ & វ៉ែនតា",
    accentColor: "#2d4c3b",
    worldScale: 49,
    startXRatio: 0.799,
    startYRatio: 0.613,
    speedMultiplier: 0.9,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 0.8,
  },
  en_male_senior_69y: {
    id: "en_male_senior_69y",
    group: "english",
    nameKm: "ព្រឹទ្ធាចារ្យអង់គ្លេស ៦៩ ឆ្នាំ",
    descKm: "អាវរោមចៀមពណ៌កាហ្វេទឹកដោះគោ · មួក Bowler & ក្រវាត់កមេអំបៅ",
    accentColor: "#b45309",
    worldScale: 47,
    startXRatio: 0.286,
    startYRatio: 0.313,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 1.6,
  },
  en_male_elder_83y: {
    id: "en_male_elder_83y",
    group: "english",
    nameKm: "លោកតាអង់គ្លេស ៨៣ ឆ្នាំ (Arthur · កាន់ឈើច្រត់)",
    descKm: "អាវធំ Tweed-មួក Bowler ខ្មៅ-វ៉ែនតាមាស · កាន់ឈើច្រត់ឈើ Walnut",
    accentColor: "#5c4a38",
    worldScale: 46,
    startXRatio: 0.236,
    startYRatio: 0.633,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.4,
  },
  en_female_baby_8m: {
    id: "en_female_baby_8m",
    group: "english",
    nameKm: "ទារិកាអង់គ្លេស ៨ ខែ",
    descKm: "ឈុតរោមចៀមកូនក្មេងផ្កាឈូក · ផ្កាកុលាប Tudor & បូសក់ក្រហម",
    accentColor: "#f472b6",
    worldScale: 37,
    startXRatio: 0.953,
    startYRatio: 0.78,
    speedMultiplier: 0.86,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.7,
  },
  en_female_girl_5y: {
    id: "en_female_girl_5y",
    group: "english",
    nameKm: "កុមារីអង់គ្លេស ៥ ឆ្នាំ",
    descKm: "រ៉ូបក្រឡា Tartan ក្រហម · កាន់ពែងតែសេរ៉ាមិចអង់គ្លេស",
    accentColor: "#b91c1c",
    worldScale: 41,
    startXRatio: 0.044,
    startYRatio: 0.847,
    speedMultiplier: 1.16,
    initialGesture: "dance",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.3,
  },
  en_female_teen_14y: {
    id: "en_female_teen_14y",
    group: "english",
    nameKm: "យុវតីសិស្សស្រីអង់គ្លេស ១៤ ឆ្នាំ",
    descKm: "ឯកសណ្ឋានសាលាស្រី · មួក Beret ខៀវ & សៀវភៅកត់ត្រាក្រហម",
    accentColor: "#1e3a8a",
    worldScale: 45,
    startXRatio: 0.082,
    startYRatio: 0.28,
    speedMultiplier: 1.1,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 2.0,
  },
  en_female_young_22y: {
    id: "en_female_young_22y",
    group: "english",
    nameKm: "យុវនារីអង់គ្លេស ២២ ឆ្នាំ",
    descKm: "រ៉ូបផ្កាកុលាប Tudor ខៀវស្រាល · អាវក្រៅរោមចៀមក្រែម & ដង្កៀបកុលាប",
    accentColor: "#3b82f6",
    worldScale: 47,
    startXRatio: 0.694,
    startYRatio: 0.627,
    speedMultiplier: 1.02,
    initialGesture: "wave",
    initialBehaviorTimer: 1.5,
    initialPhase: 1.1,
  },
  en_female_adult_38y: {
    id: "en_female_adult_38y",
    group: "english",
    nameKm: "ស្ត្រីអង់គ្លេស ៣៨ ឆ្នាំ",
    descKm: "អាវភ្លៀង Trench Coat ពណ៌អូដ្ឋ · កន្សែងសូត្រក្រហម & ខ្ទាស់គុជខ្យង",
    accentColor: "#c89f72",
    worldScale: 48,
    startXRatio: 0.361,
    startYRatio: 0.1,
    speedMultiplier: 0.96,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.2,
  },
  en_female_mid_54y: {
    id: "en_female_mid_54y",
    group: "english",
    nameKm: "ស្ត្រីវ័យកណ្ដាលអង់គ្លេស ៥៤ ឆ្នាំ",
    descKm: "ឈុត Tweed ស្វាយរាជ · ខ្សែកគុជខ្យង & វ៉ែនតាដែកស",
    accentColor: "#6b21a8",
    worldScale: 47,
    startXRatio: 0.874,
    startYRatio: 0.947,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.72,
    initialPhase: 1.5,
  },
  en_female_senior_68y: {
    id: "en_female_senior_68y",
    group: "english",
    nameKm: "ព្រឹទ្ធាចារ្យស្រីអង់គ្លេស ៦៨ ឆ្នាំ",
    descKm: "អាវរោមចៀមបៃតងខ្ចី · មួកសួនផ្កាធំ & វ៉ែនតាដែកមាស",
    accentColor: "#4d7c5f",
    worldScale: 46,
    startXRatio: 0.903,
    startYRatio: 0.333,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 0.9,
  },
  en_female_elder_83y: {
    id: "en_female_elder_83y",
    group: "english",
    nameKm: "លោកយាយអង់គ្លេស ៨៣ ឆ្នាំ (Eleanor · កាន់ឈើច្រត់)",
    descKm: "ឈុតរោមចៀមស្វាយស្រាល-កន្សែងក្រែម-មួកសួន · កាន់ឈើច្រត់ឈើ Oak",
    accentColor: "#7e5a7c",
    worldScale: 45,
    startXRatio: 0.907,
    startYRatio: 0.187,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.7,
  },
  fr_male_baby_8m: {
    id: "fr_male_baby_8m",
    group: "french",
    nameKm: "ទារកប្រុសបារាំង ៨ ខែ",
    descKm: "ឈុតរោមចៀមឆ្នូត Breton ផ្ទៃមេឃ · ផ្កាលីលី Fleur-de-lis & សក់មាស",
    accentColor: "#60a5fa",
    worldScale: 37,
    startXRatio: 0.597,
    startYRatio: 0.789,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.4,
  },
  fr_male_boy_5y: {
    id: "fr_male_boy_5y",
    group: "french",
    nameKm: "កុមារាបារាំង ៥ ឆ្នាំ",
    descKm: "អាវឆ្នូត Marinière-មួក Beret ខៀវ · កាន់ប៉ម Eiffel មាសតូច",
    accentColor: "#1d4ed8",
    worldScale: 42,
    startXRatio: 0.297,
    startYRatio: 0.176,
    speedMultiplier: 1.18,
    initialGesture: "skip",
    initialBehaviorTimer: 1.25,
    initialPhase: 0.9,
  },
  fr_male_teen_14y: {
    id: "fr_male_teen_14y",
    group: "french",
    nameKm: "យុវជនសិស្សបារាំង ១៤ ឆ្នាំ",
    descKm: "អាវក្រៅសិស្សប៉ារីស-អាវឆ្នូត Breton · កន្សែងឈាមជ្រូក & កាបូបស្បែក",
    accentColor: "#334155",
    worldScale: 46,
    startXRatio: 0.678,
    startYRatio: 0.171,
    speedMultiplier: 1.12,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.5,
  },
  fr_male_young_23y: {
    id: "fr_male_young_23y",
    group: "french",
    nameKm: "យុវបុរសបារាំង ២៣ ឆ្នាំ",
    descKm: "វិចិត្រករ Montmartre · មួក Beret ខ្មៅ-អាវឆ្នូត Marinière & កន្សែងទឹកក្រូច",
    accentColor: "#1e3a8a",
    worldScale: 49,
    startXRatio: 0.867,
    startYRatio: 0.842,
    speedMultiplier: 1.06,
    initialGesture: "wave",
    initialBehaviorTimer: 1.45,
    initialPhase: 1.9,
  },
  fr_male_adult_38y: {
    id: "fr_male_adult_38y",
    group: "french",
    nameKm: "បុរសបារាំង ៣៨ ឆ្នាំ",
    descKm: "អាវធំកាត់ដេរប៉ារីសខៀវប្រផេះ · កន្សែងសូត្រក្រហម & ម្ជុលទង់ជាតិ",
    accentColor: "#274060",
    worldScale: 50,
    startXRatio: 0.231,
    startYRatio: 0.949,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.3,
  },
  fr_male_mid_54y: {
    id: "fr_male_mid_54y",
    group: "french",
    nameKm: "បុរសវ័យកណ្ដាលបារាំង ៥៤ ឆ្នាំ",
    descKm: "អាវ Tweed ប្រផេះបៃតង-ខ្សែនាឡិកាមាស · មួក Beret-ពុកមាត់ & វ៉ែនតា",
    accentColor: "#3f4f44",
    worldScale: 49,
    startXRatio: 0.742,
    startYRatio: 0.691,
    speedMultiplier: 0.9,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 0.6,
  },
  fr_male_senior_69y: {
    id: "fr_male_senior_69y",
    group: "french",
    nameKm: "ព្រឹទ្ធាចារ្យបារាំង ៦៩ ឆ្នាំ",
    descKm: "អាវរោមចៀមឈាមជ្រូក · មួក Beret ប្រផេះ & វ៉ែនតាដែកមាស",
    accentColor: "#6e1f2d",
    worldScale: 47,
    startXRatio: 0.761,
    startYRatio: 0.171,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 1.7,
  },
  fr_male_elder_83y: {
    id: "fr_male_elder_83y",
    group: "french",
    nameKm: "លោកតាបារាំង ៨៣ ឆ្នាំ (Henri · កាន់ឈើច្រត់)",
    descKm: "អាវធំខៀវចាស់-មួក Beret ខ្មៅ-វ៉ែនតាមាស · កាន់ឈើច្រត់ឈើ Walnut",
    accentColor: "#1e2942",
    worldScale: 46,
    startXRatio: 0.192,
    startYRatio: 0.753,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.5,
  },
  fr_female_baby_8m: {
    id: "fr_female_baby_8m",
    group: "french",
    nameKm: "ទារិកាបារាំង ៨ ខែ",
    descKm: "ឈុតរោមចៀមឆ្នូត Breton ផ្កាឈូក · ផ្កាលីលី Fleur-de-lis & បូសក់ក្រហម",
    accentColor: "#f472b6",
    worldScale: 37,
    startXRatio: 0.261,
    startYRatio: 0.829,
    speedMultiplier: 0.86,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.8,
  },
  fr_female_girl_5y: {
    id: "fr_female_girl_5y",
    group: "french",
    nameKm: "កុមារីបារាំង ៥ ឆ្នាំ",
    descKm: "រ៉ូបឆ្នូតក្រហម-មួក Beret ក្រហម · កាន់នំ Croissant មាស",
    accentColor: "#dc2626",
    worldScale: 41,
    startXRatio: 0.611,
    startYRatio: 0.656,
    speedMultiplier: 1.16,
    initialGesture: "dance",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.2,
  },
  fr_female_teen_14y: {
    id: "fr_female_teen_14y",
    group: "french",
    nameKm: "យុវតីសិស្សស្រីបារាំង ១៤ ឆ្នាំ",
    descKm: "អាវសិស្សស្រីប៉ារីស · មួក Beret ខៀវ & សៀវភៅគំនូរ",
    accentColor: "#1e3a8a",
    worldScale: 45,
    startXRatio: 0.044,
    startYRatio: 0.531,
    speedMultiplier: 1.1,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 2.1,
  },
  fr_female_young_22y: {
    id: "fr_female_young_22y",
    group: "french",
    nameKm: "យុវនារីបារាំង ២២ ឆ្នាំ",
    descKm: "រ៉ូបផ្កាលីលីឡាវេនឌ័រ Rive Gauche · អាវក្រៅក្រែម & ដង្កៀបមាស",
    accentColor: "#6366f1",
    worldScale: 47,
    startXRatio: 0.433,
    startYRatio: 0.882,
    speedMultiplier: 1.02,
    initialGesture: "wave",
    initialBehaviorTimer: 1.5,
    initialPhase: 1.0,
  },
  fr_female_adult_38y: {
    id: "fr_female_adult_38y",
    group: "french",
    nameKm: "ស្ត្រីបារាំង ៣៨ ឆ្នាំ",
    descKm: "អាវភ្លៀង Trench Coat ប៉ារីស · កន្សែងសូត្រក្រហម & ខ្ទាស់គុជខ្យង",
    accentColor: "#c9a374",
    worldScale: 48,
    startXRatio: 0.339,
    startYRatio: 0.527,
    speedMultiplier: 0.96,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.2,
  },
  fr_female_mid_54y: {
    id: "fr_female_mid_54y",
    group: "french",
    nameKm: "ស្ត្រីវ័យកណ្ដាលបារាំង ៥៤ ឆ្នាំ",
    descKm: "អាវ Bouclé ពណ៌ស្រាក្រហម Bordeaux · ខ្សែកគុជខ្យង & វ៉ែនតា",
    accentColor: "#701a3c",
    worldScale: 47,
    startXRatio: 0.458,
    startYRatio: 0.798,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.72,
    initialPhase: 1.4,
  },
  fr_female_senior_68y: {
    id: "fr_female_senior_68y",
    group: "french",
    nameKm: "ព្រឹទ្ធាចារ្យស្រីបារាំង ៦៨ ឆ្នាំ",
    descKm: "អាវរោមចៀមខៀវប្រផេះ · មួក Cloche ប៉ារីស & វ៉ែនតាដែកមាស",
    accentColor: "#476c9b",
    worldScale: 46,
    startXRatio: 0.489,
    startYRatio: 0.687,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 0.8,
  },
  fr_female_elder_83y: {
    id: "fr_female_elder_83y",
    group: "french",
    nameKm: "លោកយាយបារាំង ៨៣ ឆ្នាំ (Colette · កាន់ឈើច្រត់)",
    descKm: "ឈុតរោមចៀមស្វាយចាស់-កន្សែងក្រែម-មួក Cloche · កាន់ឈើច្រត់ឈើ Chestnut",
    accentColor: "#4c3563",
    worldScale: 45,
    startXRatio: 0.367,
    startYRatio: 0.949,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.6,
  },
  ru_male_baby_8m: {
    id: "ru_male_baby_8m",
    group: "russian",
    nameKm: "ទារកប្រុសរុស្ស៊ី ៨ ខែ",
    descKm: "ឈុតរោមចៀមកូនក្មេងផ្ទៃមេឃ · ក្បាច់ Khokhloma & សក់មាស",
    accentColor: "#60a5fa",
    worldScale: 37,
    startXRatio: 0.761,
    startYRatio: 0.398,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.4,
  },
  ru_male_boy_5y: {
    id: "ru_male_boy_5y",
    group: "russian",
    nameKm: "កុមារារុស្ស៊ី ៥ ឆ្នាំ",
    descKm: "អាវ Kosovorotka ស-មួករោម Ushanka · កាន់តុក្កតា Matryoshka ក្រហម",
    accentColor: "#b91c1c",
    worldScale: 42,
    startXRatio: 0.1,
    startYRatio: 0.629,
    speedMultiplier: 1.18,
    initialGesture: "skip",
    initialBehaviorTimer: 1.25,
    initialPhase: 0.9,
  },
  ru_male_teen_14y: {
    id: "ru_male_teen_14y",
    group: "russian",
    nameKm: "យុវជនសិស្សរុស្ស៊ី ១៤ ឆ្នាំ",
    descKm: "អាវធំរដូវរងាខៀវចាស់ · កន្សែងក្រហម & កាបូបស្បែក",
    accentColor: "#1e293b",
    worldScale: 46,
    startXRatio: 0.483,
    startYRatio: 0.407,
    speedMultiplier: 1.12,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 1.4,
  },
  ru_male_young_23y: {
    id: "ru_male_young_23y",
    group: "russian",
    nameKm: "យុវបុរសរុស្ស៊ី ២៣ ឆ្នាំ",
    descKm: "អាវ Kosovorotka ខៀវប្រផេះ · ខ្សែក្រវាត់ក្រហមប្រពៃណី",
    accentColor: "#355c7d",
    worldScale: 49,
    startXRatio: 0.764,
    startYRatio: 0.567,
    speedMultiplier: 1.06,
    initialGesture: "wave",
    initialBehaviorTimer: 1.45,
    initialPhase: 1.8,
  },
  ru_male_adult_38y: {
    id: "ru_male_adult_38y",
    group: "russian",
    nameKm: "បុរសរុស្ស៊ី ៣៨ ឆ្នាំ",
    descKm: "អាវធំ Kaftan ប្រផេះខ្មៅករោមសត្វ · កន្សែងឈាមជ្រូក",
    accentColor: "#262b38",
    worldScale: 50,
    startXRatio: 0.192,
    startYRatio: 0.438,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.2,
  },
  ru_male_mid_54y: {
    id: "ru_male_mid_54y",
    group: "russian",
    nameKm: "បុរសវ័យកណ្ដាលរុស្ស៊ី ៥៤ ឆ្នាំ",
    descKm: "អាវធំបៃតងព្រៃ-មួក Ushanka · ពុកមាត់ & វ៉ែនតា",
    accentColor: "#284436",
    worldScale: 49,
    startXRatio: 0.164,
    startYRatio: 0.882,
    speedMultiplier: 0.9,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 0.7,
  },
  ru_male_senior_69y: {
    id: "ru_male_senior_69y",
    group: "russian",
    nameKm: "ព្រឹទ្ធាចារ្យរុស្ស៊ី ៦៩ ឆ្នាំ",
    descKm: "អាវរោមចៀមពណ៌ត្នោត · មួក Ushanka ប្រផេះ & វ៉ែនតាដែកមាស",
    accentColor: "#6c4832",
    worldScale: 47,
    startXRatio: 0.914,
    startYRatio: 0.562,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 1.6,
  },
  ru_male_elder_83y: {
    id: "ru_male_elder_83y",
    group: "russian",
    nameKm: "លោកតារុស្ស៊ី ៨៣ ឆ្នាំ (Nikolai · កាន់ឈើច្រត់)",
    descKm: "អាវធំឈាមជ្រូកករោមសត្វ-មួក Ushanka · កាន់ឈើច្រត់ឈើ Walnut",
    accentColor: "#4d2326",
    worldScale: 46,
    startXRatio: 0.906,
    startYRatio: 0.482,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.5,
  },
  ru_female_baby_8m: {
    id: "ru_female_baby_8m",
    group: "russian",
    nameKm: "ទារិការុស្ស៊ី ៨ ខែ",
    descKm: "ឈុតរោមចៀមផ្កាឈូកស · ក្បាច់ Khokhloma & បូសក់ក្រហម",
    accentColor: "#f43f5e",
    worldScale: 37,
    startXRatio: 0.272,
    startYRatio: 0.424,
    speedMultiplier: 0.86,
    initialGesture: "wave",
    initialBehaviorTimer: 1.15,
    initialPhase: 0.8,
  },
  ru_female_girl_5y: {
    id: "ru_female_girl_5y",
    group: "russian",
    nameKm: "កុមារីរុស្ស៊ី ៥ ឆ្នាំ",
    descKm: "រ៉ូប Sarafan ក្រហម-មកុដ Kokoshnik · កាន់តុក្កតា Matryoshka ខៀវ",
    accentColor: "#dc2626",
    worldScale: 41,
    startXRatio: 0.697,
    startYRatio: 0.5,
    speedMultiplier: 1.16,
    initialGesture: "dance",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.2,
  },
  ru_female_teen_14y: {
    id: "ru_female_teen_14y",
    group: "russian",
    nameKm: "យុវតីសិស្សស្រីរុស្ស៊ី ១៤ ឆ្នាំ",
    descKm: "ឈុតសិស្សស្រីរុស្ស៊ីត្នោត-ស · សៀវភៅអក្សរសាស្ត្រក្រហម",
    accentColor: "#3f2e28",
    worldScale: 45,
    startXRatio: 0.697,
    startYRatio: 0.882,
    speedMultiplier: 1.1,
    initialGesture: "walk",
    initialBehaviorTimer: 1.35,
    initialPhase: 2.1,
  },
  ru_female_young_22y: {
    id: "ru_female_young_22y",
    group: "russian",
    nameKm: "យុវនារីរុស្ស៊ី ២២ ឆ្នាំ",
    descKm: "រ៉ូប Sarafan ផ្កា Gzhel ខៀវស · មកុដ Kokoshnik ប្រពៃណី",
    accentColor: "#1e40af",
    worldScale: 47,
    startXRatio: 0.222,
    startYRatio: 0.847,
    speedMultiplier: 1.02,
    initialGesture: "wave",
    initialBehaviorTimer: 1.5,
    initialPhase: 1.0,
  },
  ru_female_adult_38y: {
    id: "ru_female_adult_38y",
    group: "russian",
    nameKm: "ស្ត្រីរុស្ស៊ី ៣៨ ឆ្នាំ",
    descKm: "អាវធំបៃតងត្បូងមរកតករោមសត្វ · សក់ចងគុជខ្យង",
    accentColor: "#115e59",
    worldScale: 48,
    startXRatio: 0.644,
    startYRatio: 0.589,
    speedMultiplier: 0.96,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 2.2,
  },
  ru_female_mid_54y: {
    id: "ru_female_mid_54y",
    group: "russian",
    nameKm: "ស្ត្រីវ័យកណ្ដាលរុស្ស៊ី ៥៤ ឆ្នាំ",
    descKm: "អាវធំក្រហមឈាមជ្រូកក្បាច់ Khokhloma · ខ្សែកគុជខ្យង & វ៉ែនតា",
    accentColor: "#7f1d1d",
    worldScale: 47,
    startXRatio: 0.369,
    startYRatio: 0.851,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.72,
    initialPhase: 1.4,
  },
  ru_female_senior_68y: {
    id: "ru_female_senior_68y",
    group: "russian",
    nameKm: "ព្រឹទ្ធាចារ្យស្រីរុស្ស៊ី ៦៨ ឆ្នាំ",
    descKm: "អាវរោមចៀមស្វាយ-ផ្កា Gzhel · កន្សែង Platok & វ៉ែនតាមាស",
    accentColor: "#5b3b5c",
    worldScale: 46,
    startXRatio: 0.431,
    startYRatio: 0.682,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 0.9,
  },
  ru_female_elder_83y: {
    id: "ru_female_elder_83y",
    group: "russian",
    nameKm: "លោកយាយរុស្ស៊ី ៨៣ ឆ្នាំ (Tatiana · កាន់ឈើច្រត់)",
    descKm: "អាវធំខៀវស្វាយ-កន្សែង Platok ក្រហម · កាន់ឈើច្រត់ឈើ Walnut",
    accentColor: "#2d2a4a",
    worldScale: 45,
    startXRatio: 0.831,
    startYRatio: 0.1,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.7,
  },
  us_male_baby_8m: {
    id: "us_male_baby_8m",
    group: "american",
    nameKm: "ទារកប្រុសអាមេរិក ៨ ខែ",
    descKm: "ខោអាវ Denim Overalls ផ្កាយស-ឆ្នូតក្រហមស · គួរឱ្យស្រឡាញ់",
    accentColor: "#4b79a1",
    worldScale: 38,
    startXRatio: 0.554,
    startYRatio: 0.482,
    speedMultiplier: 0.72,
    initialGesture: "wave",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.4,
  },
  us_male_boy_5y: {
    id: "us_male_boy_5y",
    group: "american",
    nameKm: "កុមារាអាមេរិក ៥ ឆ្នាំ",
    descKm: "មួក Baseball ក្រហម-អាវផ្កាយមាស · កាន់បាល់ Baseball",
    accentColor: "#dc2626",
    worldScale: 42,
    startXRatio: 0.85,
    startYRatio: 0.278,
    speedMultiplier: 1.15,
    initialGesture: "wave",
    initialBehaviorTimer: 1.25,
    initialPhase: 1.1,
  },
  us_male_teen_14y: {
    id: "us_male_teen_14y",
    group: "american",
    nameKm: "យុវសិស្សប្រុសអាមេរិក ១៤ ឆ្នាំ",
    descKm: "អាវ Varsity Letterman ខៀវ-ក្រហម & កាបូបសាលា",
    accentColor: "#172554",
    worldScale: 45,
    startXRatio: 0.418,
    startYRatio: 0.482,
    speedMultiplier: 1.08,
    initialGesture: "wave",
    initialBehaviorTimer: 1.38,
    initialPhase: 2.0,
  },
  us_male_young_23y: {
    id: "us_male_young_23y",
    group: "american",
    nameKm: "យុវជនអាមេរិក ២៣ ឆ្នាំ",
    descKm: "អាវ Flannel ក្រឡាក្រហម-ខៀវ & ខោ Denim Jeans",
    accentColor: "#7f1d1d",
    worldScale: 48,
    startXRatio: 0.21,
    startYRatio: 0.278,
    speedMultiplier: 1.05,
    initialGesture: "wave",
    initialBehaviorTimer: 1.48,
    initialPhase: 0.7,
  },
  us_male_adult_38y: {
    id: "us_male_adult_38y",
    group: "american",
    nameKm: "បុរសអាមេរិក ៣៨ ឆ្នាំ",
    descKm: "អាវធំ Blazer ខៀវចាស់ · ក្រវ៉ាត់កក្រហម & ខោ Khaki",
    accentColor: "#1e293b",
    worldScale: 49,
    startXRatio: 0.37,
    startYRatio: 0.674,
    speedMultiplier: 0.96,
    initialGesture: "bow",
    initialBehaviorTimer: 1.62,
    initialPhase: 1.8,
  },
  us_male_mid_54y: {
    id: "us_male_mid_54y",
    group: "american",
    nameKm: "បុរសអាមេរិកវ័យកណ្ដាល ៥៤ ឆ្នាំ",
    descKm: "អាវ Tweed ត្នោតខ្ចី · អាវកាក់បៃតង & វ៉ែនតាដែក",
    accentColor: "#7c5c3e",
    worldScale: 48,
    startXRatio: 0.314,
    startYRatio: 0.662,
    speedMultiplier: 0.89,
    initialGesture: "bow",
    initialBehaviorTimer: 1.74,
    initialPhase: 2.5,
  },
  us_male_senior_69y: {
    id: "us_male_senior_69y",
    group: "american",
    nameKm: "ព្រឹទ្ធាចារ្យប្រុសអាមេរិក ៦៩ ឆ្នាំ",
    descKm: "អាវ Cardigan ក្រឡា Plaid · មួក Baseball & វ៉ែនតាមាស",
    accentColor: "#58222a",
    worldScale: 47,
    startXRatio: 0.826,
    startYRatio: 0.182,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.88,
    initialPhase: 0.3,
  },
  us_male_elder_83y: {
    id: "us_male_elder_83y",
    group: "american",
    nameKm: "លោកតាអាមេរិក ៨៣ ឆ្នាំ (Walter · កាន់ឈើច្រត់)",
    descKm: "អាវ Tweed & មួក Rancher ត្នោត · កាន់ឈើច្រត់ឈើ Hickory",
    accentColor: "#233044",
    worldScale: 46,
    startXRatio: 0.09,
    startYRatio: 0.374,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.1,
    initialPhase: 1.5,
  },
  us_female_baby_8m: {
    id: "us_female_baby_8m",
    group: "american",
    nameKm: "ទារិកាអាមេរិក ៨ ខែ",
    descKm: "រ៉ូបទារិកាផ្កាឈូក-ផ្កាយខៀវមាស & បូក្រហម",
    accentColor: "#e11d48",
    worldScale: 37,
    startXRatio: 0.386,
    startYRatio: 0.386,
    speedMultiplier: 0.72,
    initialGesture: "wave",
    initialBehaviorTimer: 1.48,
    initialPhase: 2.2,
  },
  us_female_girl_5y: {
    id: "us_female_girl_5y",
    group: "american",
    nameKm: "កុមារីអាមេរិក ៥ ឆ្នាំ",
    descKm: "រ៉ូប Denim Pinafore ផ្កាយមាស · កាន់ដំបងផ្កាយ",
    accentColor: "#3b6e9c",
    worldScale: 41,
    startXRatio: 0.562,
    startYRatio: 0.89,
    speedMultiplier: 1.15,
    initialGesture: "wave",
    initialBehaviorTimer: 1.24,
    initialPhase: 0.8,
  },
  us_female_teen_14y: {
    id: "us_female_teen_14y",
    group: "american",
    nameKm: "យុវសិស្សស្រីអាមេរិក ១៤ ឆ្នាំ",
    descKm: "អាវ Varsity ក្រហម-ស · សំពត់ខៀវ & សៀវភៅកំណត់ត្រា",
    accentColor: "#991b1b",
    worldScale: 44,
    startXRatio: 0.714,
    startYRatio: 0.218,
    speedMultiplier: 1.06,
    initialGesture: "wave",
    initialBehaviorTimer: 1.36,
    initialPhase: 1.6,
  },
  us_female_young_22y: {
    id: "us_female_young_22y",
    group: "american",
    nameKm: "យុវតីអាមេរិក ២២ ឆ្នាំ",
    descKm: "អាវក្រៅ Denim & រ៉ូប Americana · មួក Rancher ពណ៌ខ្សាច់",
    accentColor: "#487aa1",
    worldScale: 47,
    startXRatio: 0.914,
    startYRatio: 0.746,
    speedMultiplier: 1.04,
    initialGesture: "wave",
    initialBehaviorTimer: 1.46,
    initialPhase: 2.9,
  },
  us_female_adult_38y: {
    id: "us_female_adult_38y",
    group: "american",
    nameKm: "ស្ត្រីអាមេរិក ៣៨ ឆ្នាំ",
    descKm: "រ៉ូប Blazer ខៀវ-ក្រហម · ខ្សែកគុជខ្យង & ឡេវមាស",
    accentColor: "#1e3a5f",
    worldScale: 47,
    startXRatio: 0.33,
    startYRatio: 0.818,
    speedMultiplier: 0.95,
    initialGesture: "bow",
    initialBehaviorTimer: 1.6,
    initialPhase: 0.5,
  },
  us_female_mid_54y: {
    id: "us_female_mid_54y",
    group: "american",
    nameKm: "ស្ត្រីអាមេរិកវ័យកណ្ដាល ៥៤ ឆ្នាំ",
    descKm: "អាវ Cardigan ស្រទន់ · រ៉ូបបៃតងផ្កា & វ៉ែនតាដែក",
    accentColor: "#3f6250",
    worldScale: 46,
    startXRatio: 0.49,
    startYRatio: 0.602,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.72,
    initialPhase: 1.3,
  },
  us_female_senior_68y: {
    id: "us_female_senior_68y",
    group: "american",
    nameKm: "ព្រឹទ្ធាចារ្យស្រីអាមេរិក ៦៨ ឆ្នាំ",
    descKm: "អាវ Cardigan ស្វាយ-ក្បាច់ Quilt Americana & វ៉ែនតាមាស",
    accentColor: "#5c3453",
    worldScale: 46,
    startXRatio: 0.81,
    startYRatio: 0.722,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 2.1,
  },
  us_female_elder_83y: {
    id: "us_female_elder_83y",
    group: "american",
    nameKm: "លោកយាយអាមេរិក ៨៣ ឆ្នាំ (Dorothy · កាន់ឈើច្រត់)",
    descKm: "រ៉ូប Quilt ខៀវ-មួកក្រណាត់ប៉ាក់ក្រហម · កាន់ឈើច្រត់ឈើ Maple",
    accentColor: "#26324d",
    worldScale: 45,
    startXRatio: 0.346,
    startYRatio: 0.218,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.8,
  },
  mn_male_baby_8m: {
    id: "mn_male_baby_8m",
    group: "mongolian",
    nameKm: "ទារកប្រុសម៉ុងគោល ៨ ខែ",
    descKm: "អាវ Deel ទារកពណ៌ផ្ទៃមេឃ-ខៀវក្បាច់ Ulzii · សក់ទន់តូចគួរឱ្យស្រឡាញ់",
    accentColor: "#60a5fa",
    worldScale: 34,
    startXRatio: 0.323,
    startYRatio: 0.33,
    speedMultiplier: 0.68,
    initialGesture: "cheer_hop",
    initialBehaviorTimer: 1.5,
    initialPhase: 0.25,
  },
  mn_male_boy_5y: {
    id: "mn_male_boy_5y",
    group: "mongolian",
    nameKm: "កុមារាម៉ុងគោល ៥ ឆ្នាំ",
    descKm: "អាវ Deel ក្រហម-មួក Loovuuz · កាន់សេះឈើតូចវាលស្មៅ",
    accentColor: "#b91c1c",
    worldScale: 39,
    startXRatio: 0.589,
    startYRatio: 0.275,
    speedMultiplier: 1.12,
    initialGesture: "wave",
    initialBehaviorTimer: 1.25,
    initialPhase: 0.75,
  },
  mn_male_teen_14y: {
    id: "mn_male_teen_14y",
    group: "mongolian",
    nameKm: "យុវសិស្សប្រុសម៉ុងគោល ១៤ ឆ្នាំ",
    descKm: "អាវ Deel ខៀវចាស់ក្បាច់ Alkhan Hee · ស្ពាយកាបូបសិក្សា",
    accentColor: "#1e40af",
    worldScale: 44,
    startXRatio: 0.645,
    startYRatio: 0.198,
    speedMultiplier: 1.08,
    initialGesture: "walk",
    initialBehaviorTimer: 1.4,
    initialPhase: 1.15,
  },
  mn_male_young_23y: {
    id: "mn_male_young_23y",
    group: "mongolian",
    nameKm: "យុវជនម៉ុងគោល ២៣ ឆ្នាំ",
    descKm: "អាវ Deel បៃតងមរកត-ខ្សែក្រវ៉ាត់មាស · មាំមួន & រួសរាយ",
    accentColor: "#0f5132",
    worldScale: 47,
    startXRatio: 0.253,
    startYRatio: 0.374,
    speedMultiplier: 1.04,
    initialGesture: "wave",
    initialBehaviorTimer: 1.55,
    initialPhase: 1.65,
  },
  mn_male_adult_38y: {
    id: "mn_male_adult_38y",
    group: "mongolian",
    nameKm: "បុរសម៉ុងគោល ៣៨ ឆ្នាំ",
    descKm: "អាវ Deel ក្រហមឈាមជ្រូក-ក្រវ៉ាត់សូត្រ · រឹងមាំ & កក់ក្ដៅ",
    accentColor: "#6b1d2f",
    worldScale: 48,
    startXRatio: 0.386,
    startYRatio: 0.297,
    speedMultiplier: 0.98,
    initialGesture: "bow",
    initialBehaviorTimer: 1.75,
    initialPhase: 2.05,
  },
  mn_male_mid_54y: {
    id: "mn_male_mid_54y",
    group: "mongolian",
    nameKm: "បុរសម៉ុងគោលវ័យកណ្ដាល ៥៤ ឆ្នាំ",
    descKm: "អាវ Deel ខៀវបៃតងចាស់-វ៉ែនតាដែក · មានប្រាជ្ញា & ស្នាមញញឹម",
    accentColor: "#1e4e5f",
    worldScale: 48,
    startXRatio: 0.673,
    startYRatio: 0.297,
    speedMultiplier: 0.9,
    initialGesture: "wave",
    initialBehaviorTimer: 1.65,
    initialPhase: 2.45,
  },
  mn_male_senior_69y: {
    id: "mn_male_senior_69y",
    group: "mongolian",
    nameKm: "ព្រឹទ្ធាចារ្យប្រុសម៉ុងគោល ៦៩ ឆ្នាំ",
    descKm: "អាវ Deel ពណ៌ត្នោតមាស-មួក Loovuuz មាស · វ៉ែនតាមាសមូល",
    accentColor: "#7c5328",
    worldScale: 47,
    startXRatio: 0.876,
    startYRatio: 0.748,
    speedMultiplier: 0.82,
    initialGesture: "bow",
    initialBehaviorTimer: 1.9,
    initialPhase: 0.45,
  },
  mn_male_elder_83y: {
    id: "mn_male_elder_83y",
    group: "mongolian",
    nameKm: "លោកតាម៉ុងគោល ៨៣ ឆ្នាំ (Batbold · កាន់ឈើច្រត់)",
    descKm: "អាវ Deel ខៀវចាស់-ក្រមាក្រហម-មួក Loovuuz · កាន់ឈើច្រត់ឆ្លាក់",
    accentColor: "#1e294a",
    worldScale: 46,
    startXRatio: 0.253,
    startYRatio: 0.198,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 1.95,
  },
  mn_female_baby_8m: {
    id: "mn_female_baby_8m",
    group: "mongolian",
    nameKm: "ទារិកាម៉ុងគោល ៨ ខែ",
    descKm: "រ៉ូប Deel ទារិកាផ្កាឈូកក្បាច់ Ulzii · បូសក់តូចគួរឱ្យស្រឡាញ់",
    accentColor: "#f472b6",
    worldScale: 34,
    startXRatio: 0.204,
    startYRatio: 0.165,
    speedMultiplier: 0.68,
    initialGesture: "wiggle",
    initialBehaviorTimer: 1.45,
    initialPhase: 0.35,
  },
  mn_female_girl_5y: {
    id: "mn_female_girl_5y",
    group: "mongolian",
    nameKm: "កុមារីម៉ុងគោល ៥ ឆ្នាំ",
    descKm: "រ៉ូប Deel ក្រហមផ្កា-ខ្ចៅសក់បូ · កាន់សេះឈើតូច",
    accentColor: "#e11d48",
    worldScale: 39,
    startXRatio: 0.946,
    startYRatio: 0.418,
    speedMultiplier: 1.12,
    initialGesture: "spin",
    initialBehaviorTimer: 1.35,
    initialPhase: 0.9,
  },
  mn_female_teen_14y: {
    id: "mn_female_teen_14y",
    group: "mongolian",
    nameKm: "យុវសិស្សស្រីម៉ុងគោល ១៤ ឆ្នាំ",
    descKm: "រ៉ូប Deel ខៀវត្បូង-ខ្ចៅសក់សិស្ស · កាន់សៀវភៅកំណត់ត្រា",
    accentColor: "#0e7490",
    worldScale: 43,
    startXRatio: 0.155,
    startYRatio: 0.33,
    speedMultiplier: 1.06,
    initialGesture: "wave",
    initialBehaviorTimer: 1.45,
    initialPhase: 1.35,
  },
  mn_female_young_22y: {
    id: "mn_female_young_22y",
    group: "mongolian",
    nameKm: "យុវតីម៉ុងគោល ២២ ឆ្នាំ",
    descKm: "រ៉ូប Deel ខៀវរាជក្បាច់មាស-មួក Loovuuz · ស្រស់ស្អាត & ក្លាហាន",
    accentColor: "#1d4ed8",
    worldScale: 46,
    startXRatio: 0.442,
    startYRatio: 0.385,
    speedMultiplier: 1.02,
    initialGesture: "dance",
    initialBehaviorTimer: 1.5,
    initialPhase: 1.75,
  },
  mn_female_adult_38y: {
    id: "mn_female_adult_38y",
    group: "mongolian",
    nameKm: "ស្ត្រីម៉ុងគោល ៣៨ ឆ្នាំ",
    descKm: "រ៉ូប Deel បៃតងខៀវចាស់-សក់គួចគុជ · ទន់ភ្លន់ & ម៉ឺងម៉ាត់",
    accentColor: "#115e59",
    worldScale: 47,
    startXRatio: 0.575,
    startYRatio: 0.55,
    speedMultiplier: 0.96,
    initialGesture: "bow",
    initialBehaviorTimer: 1.65,
    initialPhase: 2.25,
  },
  mn_female_mid_54y: {
    id: "mn_female_mid_54y",
    group: "mongolian",
    nameKm: "ស្ត្រីម៉ុងគោលវ័យកណ្ដាល ៥៤ ឆ្នាំ",
    descKm: "រ៉ូប Deel ស្វាយក្រហម-វ៉ែនតាដែក · កក់ក្ដៅ & ចេះថែទាំ",
    accentColor: "#6b2152",
    worldScale: 47,
    startXRatio: 0.246,
    startYRatio: 0.264,
    speedMultiplier: 0.88,
    initialGesture: "wave",
    initialBehaviorTimer: 1.7,
    initialPhase: 2.65,
  },
  mn_female_senior_68y: {
    id: "mn_female_senior_68y",
    group: "mongolian",
    nameKm: "ព្រឹទ្ធាចារ្យស្រីម៉ុងគោល ៦៨ ឆ្នាំ",
    descKm: "រ៉ូប Deel ក្រហមឈាមជ្រូក-កន្សែងសូត្រ · វ៉ែនតាមាសមូល",
    accentColor: "#7f1d1d",
    worldScale: 46,
    startXRatio: 0.834,
    startYRatio: 0.396,
    speedMultiplier: 0.8,
    initialGesture: "bow",
    initialBehaviorTimer: 1.85,
    initialPhase: 2.1,
  },
  mn_female_elder_83y: {
    id: "mn_female_elder_83y",
    group: "mongolian",
    nameKm: "លោកយាយម៉ុងគោល ៨៣ ឆ្នាំ (Altangerel · កាន់ឈើច្រត់)",
    descKm: "រ៉ូប Deel ស្វាយខៀវចាស់-កន្សែងសូត្រ · កាន់ឈើច្រត់ឆ្លាក់",
    accentColor: "#2d2a54",
    worldScale: 45,
    startXRatio: 0.617,
    startYRatio: 0.363,
    speedMultiplier: 0.72,
    initialGesture: "walk",
    initialBehaviorTimer: 2.05,
    initialPhase: 2.8,
  },
};

export interface DollSpawnOptions {
  startXRatio?: number;
  startYRatio?: number;
  initialGesture?: DollGesture;
  initialBehaviorTimer?: number;
  initialPhase?: number;
  lastButtonKey?: string | null;
  initialEmotion?: DollEmotion;
}

export interface ButtonTargetRect {
  key: string;
  label: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface DollBonkEvent {
  key: string;
  label: string;
  x: number;
  y: number;
  bonkIndex: number;
}

export interface DollMotionState {
  x: number;
  y: number;
  /** Vertical elevation above ground/target surface (px, >= 0) */
  airY: number;
  facingAngle: number;
  targetX: number;
  targetY: number;
  jumpStartX: number;
  jumpStartY: number;
  behavior: DollBehaviorState;
  gesture: DollGesture;
  behaviorTimer: number;
  gestureTimer: number;
  phase: number;
  blinkTimer: number;
  blinkDuration: number;
  bonksRemaining: number;
  bonkCooldown: number;
  totalBonks: number;
  targetButton: ButtonTargetRect | null;
  lastButtonKey: string | null;
  isHeaderTarget: boolean;
  speechEnergy: number;
  /** 0..1 visibility scale when entering/sleeping inside the Logo door */
  doorScale: number;
  /** Current lifelike human emotion expressed by the doll */
  emotion: DollEmotion;
  /** Seconds until next auto emotion transition */
  emotionTimer: number;
  /** Brief cinematic freeze-frame hold for crisp surprise timing */
  emotionFreezeTimer: number;
  /** Tracks previous behavior for reactive emotion shifts */
  prevBehavior: DollBehaviorState;
}

export function isTopBarButtonRect(rect: ButtonTargetRect): boolean {
  return rect.top < 72 && rect.top + rect.height < 96;
}

export interface DollPose {
  bodyOffsetY: number;
  bodyTiltX: number;
  bodyTiltZ: number;
  bodyRotY: number;
  squashX: number;
  squashY: number;
  headTiltX: number;
  headTiltZ: number;
  headRotY: number;
  leftArmX: number;
  leftArmZ: number;
  rightArmX: number;
  rightArmZ: number;
  leftLegX: number;
  rightLegX: number;
  leftRibbonZ: number;
  rightRibbonZ: number;
  crownGlow: number;
  blinkScale: number;
  hammerSwing: number;
  wandGlow: number;
  mouthOpen: number;
  /** Optional articulated viseme mouth shape overriding scalar mouthOpen when present */
  mouthShape?: SpeechMouthShape;
  // Lifelike facial expression parameters driven by the 9 human emotions
  leftBrowY: number;
  rightBrowY: number;
  leftBrowRotZ: number;
  rightBrowRotZ: number;
  eyeScaleX: number;
  eyeScaleY: number;
  eyeOffsetX: number;
  eyeOffsetY: number;
  mouthRotZ: number;
  mouthScaleX: number;
  mouthScaleY: number;
  /** -1 deep frown .. 0 neutral .. +1 bright warm smile */
  mouthCurve: number;
  /** 0..1 nose crinkle intensity for disgust */
  noseCrinkle: number;
  /** 0..1 extra warm blush intensity for shy/happy/angry */
  blushBoost: number;
  /** 0..1 subtle floating 3D emotion signifier intensity */
  emotionCueIntensity: number;
}

const DEFAULT_MARGIN_X = 64;
const DEFAULT_MARGIN_TOP = 90;
const DEFAULT_MARGIN_BOTTOM = 44;

export function clampDollPosition(
  x: number,
  y: number,
  viewW: number,
  viewH: number
): { x: number; y: number } {
  const maxX = Math.max(DEFAULT_MARGIN_X, viewW - DEFAULT_MARGIN_X);
  const maxY = Math.max(DEFAULT_MARGIN_TOP, viewH - DEFAULT_MARGIN_BOTTOM);
  return {
    x: Math.min(maxX, Math.max(DEFAULT_MARGIN_X, x)),
    y: Math.min(maxY, Math.max(DEFAULT_MARGIN_TOP, y)),
  };
}

export function pickNextGesture(
  current: DollGesture,
  rng: () => number = Math.random
): DollGesture {
  const pool = DOLL_GESTURES.filter((g) => g !== current);
  const idx = Math.floor(rng() * pool.length);
  return pool[Math.max(0, Math.min(pool.length - 1, idx))] || "wave";
}

export const DOLL_AUTO_STYLE_INTERVAL_MS = 60_000;

export function pickNextPlayStyle(
  current: DollPlayStyle,
  rng: () => number = Math.random
): DollPlayStyle {
  const candidates = DOLL_PLAY_STYLES.filter((s) => s !== current);
  if (candidates.length === 0) return current;
  const idx = Math.min(candidates.length - 1, Math.max(0, Math.floor(rng() * candidates.length)));
  return candidates[idx];
}

export function pickNextEmotion(
  current: DollEmotion,
  rng: () => number = Math.random
): DollEmotion {
  const pool = DOLL_EMOTIONS.filter((e) => e !== current);
  if (pool.length === 0) return current;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rng() * pool.length)));
  return pool[idx];
}

export function resolveEmotionForBehavior(
  behavior: DollBehaviorState,
  current: DollEmotion,
  rng: () => number = Math.random
): DollEmotion {
  const pickFrom = (list: readonly DollEmotion[]): DollEmotion => {
    const idx = Math.min(list.length - 1, Math.max(0, Math.floor(rng() * list.length)));
    return list[idx];
  };
  switch (behavior) {
    case "play_fight":
      return pickFrom(["angry", "determined", "playful_amused", "proud", "hate_resentful"]);
    case "knockback_hop":
      return pickFrom(["surprised", "shocked", "scared_fearful", "anxious_worried"]);
    case "celebrate":
      return pickFrom(["joy_happy", "excited", "proud", "grateful", "hopeful"]);
    case "bonk_button":
      return pickFrom(["playful_amused", "excited", "proud", "surprised", "impatient_eager"]);
    case "sit_on_button":
      return pickFrom(["calm_peaceful", "bored", "shy_bashful", "nostalgic", "patient", "exhausted_tired"]);
    case "logo_walk_to_door":
      return pickFrom(["exhausted_tired", "bored", "nostalgic", "lonely", "calm_peaceful"]);
    case "logo_open_door":
      return pickFrom(["surprised", "curious", "hopeful", "excited"]);
    case "logo_exit_door":
      return pickFrom(["joy_happy", "excited", "confident", "proud"]);
    case "gather_chat":
      return pickFrom([
        "joy_happy",
        "excited",
        "curious",
        "shy_bashful",
        "playful_amused",
        "loving_affectionate",
        "grateful",
        "sympathetic_compassionate",
        "confused",
        "quick_banter",
        "chatting_ramblings",
        "playful_teasing",
        "affirming_agreeing",
        "recalling_digressing",
      ]);
    case "dialogue_speak":
      return pickFrom([
        "joy_happy",
        "confident",
        "proud",
        "surprised",
        "angry",
        "sad",
        "shy_bashful",
        "determined",
        "curious",
        "sympathetic_compassionate",
        "playful_amused",
        "embarrassed",
        "suspicious_doubtful",
        "asking_probing",
        "chatting_ramblings",
        "quick_banter",
        "interrupting_eager",
        "affirming_agreeing",
        "playful_teasing",
        "recalling_digressing",
        "clarifying_checking",
        "reassuring_soothing",
        "debating_pushback",
      ]);
    default:
      return pickNextEmotion(current, rng);
  }
}

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Generates a natural syllabic speech envelope (0..1) with realistic pauses between words
 * so dolls open/close their mouths and gesture expressively like real speakers.
 */
export function computeSpeechEnvelope(timeSec: number, seed = 0): number {
  const t = timeSec + seed * 1.73;
  const syllable = Math.abs(Math.sin(t * 11.4)) * 0.65 + Math.abs(Math.sin(t * 6.3 + 0.8)) * 0.35;
  const cadence = 0.5 + 0.5 * Math.sin(t * 2.4 + seed);
  // Natural brief breathing pauses between phrases
  const gate = cadence > 0.16 ? 1 : cadence * 2.2;
  return Math.max(0, Math.min(1, syllable * gate * 1.15));
}

/**
 * Maps a cue's speaker name/id to the most fitting active 3D doll character,
 * preferring gender/age archetypes in Khmer or English with deterministic fallback.
 */
export function pickDollIndexForSpeaker(
  speakerName: string,
  activeIds: readonly DollCharacterId[],
  fallbackKey = ""
): number {
  if (activeIds.length === 0) return -1;
  const label = `${speakerName} ${fallbackKey}`.toLowerCase();
  const hash = stableHash((speakerName || fallbackKey || "speaker").trim().toLowerCase());

  const findMatching = (preferred: readonly DollCharacterId[]): number[] => {
    const out: number[] = [];
    for (let i = 0; i < activeIds.length; i += 1) {
      if (preferred.includes(activeIds[i])) out.push(i);
    }
    return out;
  };

  const pickFirstOrFallback = (
    primary: readonly DollCharacterId[],
    fallback: readonly DollCharacterId[] = []
  ): number[] => {
    const pMatches = findMatching(primary);
    return pMatches.length > 0 ? pMatches : findMatching(fallback);
  };

  let matches: number[] = [];
  if (/ឥណ្ឌា|ឥណ្ណា|indian|india|saree|sari|kurta|sherwani|dhoti|lehenga|dadaji|dadiji/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|mother|mom|dadiji/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "in_female_baby_8m" : "in_male_baby_8m"], ["indian_kid"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "in_female_elder_83y" : "in_male_elder_83y"], ["indian_elder"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "in_female_senior_68y" : "in_male_senior_69y"], ["indian_elder"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "in_female_mid_54y" : "in_male_mid_54y"], [isFemale ? "indian_woman" : "indian_man"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "in_female_adult_38y" : "in_male_adult_38y"], [isFemale ? "indian_woman" : "indian_man"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "in_female_young_22y" : "in_male_young_23y"], [isFemale ? "indian_woman" : "indian_man"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "in_female_teen_14y" : "in_male_teen_14y"], ["indian_kid"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "in_female_girl_5y" : "in_male_boy_5y"], ["indian_kid"]);
    } else if (/យាយ|dadiji|grandma/.test(label)) {
      matches = pickFirstOrFallback(["in_female_elder_83y", "in_female_senior_68y"], ["indian_woman"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|dadaji/.test(label)) {
      matches = pickFirstOrFallback(["indian_elder"], ["in_male_elder_83y", "indian_man"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback(["indian_kid"], [isFemale ? "in_female_girl_5y" : "in_male_boy_5y"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["indian_woman"], ["in_female_young_22y", "in_female_adult_38y"]);
    } else {
      matches = pickFirstOrFallback(["indian_man"], ["in_male_young_23y", "in_male_adult_38y"]);
    }
  } else if (
    /ខ្មោចខ្មែរ|ខ្លោចខ្មែរ|នាងក្រមុំខ្មោច|ខ្មោចដើមចេក|khmer\s*ghost/.test(label) ||
    (/ខ្មោច|ខ្លោច|ghost/.test(label) && !/ជប៉ុន|japanese|yurei/.test(label))
  ) {
    matches = pickFirstOrFallback(["khmer_ghost_woman"], ["khmer_woman"]);
  } else if (/ជប៉ុន|japanese|kimono|yukata|furisode|samurai|gakuran|jinbei|sailor|yurei|ខ្មោច|ខ្លោច/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|mother|mom/.test(label);
    if (/ខ្មោច|ខ្លោច|yurei|ghost|spirit/.test(label)) {
      matches = pickFirstOrFallback(["japanese_yurei"], ["japanese_woman"]);
    } else if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "jp_female_baby_8m" : "jp_male_baby_8m"], ["japanese_kid"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "jp_female_elder_83y" : "jp_male_elder_83y"], ["japanese_elder"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "jp_female_senior_68y" : "jp_male_senior_69y"], ["japanese_elder"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "jp_female_mid_54y" : "jp_male_mid_54y"], [isFemale ? "japanese_woman" : "japanese_man"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "jp_female_adult_38y" : "jp_male_adult_38y"], [isFemale ? "japanese_woman" : "japanese_man"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "jp_female_young_22y" : "jp_male_young_23y"], [isFemale ? "japanese_woman" : "japanese_man"]);
    } else if (/14|សិស្ស|gakuran|sailor|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "jp_female_teen_14y" : "jp_male_teen_14y"], ["japanese_kid"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "jp_female_girl_5y" : "jp_male_boy_5y"], ["japanese_kid"]);
    } else if (/យាយ|grandma/.test(label)) {
      matches = pickFirstOrFallback(["jp_female_elder_83y", "jp_female_senior_68y"], ["japanese_woman"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa/.test(label)) {
      matches = pickFirstOrFallback(["japanese_elder"], ["japanese_man"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback(["japanese_kid"], ["japanese_woman"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["japanese_woman"], ["japanese_kid"]);
    } else {
      matches = pickFirstOrFallback(["japanese_man"], ["japanese_elder"]);
    }
  } else if (/កូរ៉េ|korean|korea|hanbok|jeogori|chima|saekdong|seoul|harabeoji|halmeoni/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|mother|mom|halmeoni/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "kr_female_baby_8m" : "kr_male_baby_8m"], ["kr_male_boy_5y"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "kr_female_elder_83y" : "kr_male_elder_83y"], ["kr_male_senior_69y"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "kr_female_senior_68y" : "kr_male_senior_69y"], ["kr_male_elder_83y"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "kr_female_mid_54y" : "kr_male_mid_54y"], [isFemale ? "kr_female_adult_38y" : "kr_male_adult_38y"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "kr_female_adult_38y" : "kr_male_adult_38y"], [isFemale ? "kr_female_young_22y" : "kr_male_young_23y"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "kr_female_young_22y" : "kr_male_young_23y"], [isFemale ? "kr_female_adult_38y" : "kr_male_adult_38y"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "kr_female_teen_14y" : "kr_male_teen_14y"], [isFemale ? "kr_female_girl_5y" : "kr_male_boy_5y"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "kr_female_girl_5y" : "kr_male_boy_5y"], [isFemale ? "kr_female_baby_8m" : "kr_male_baby_8m"]);
    } else if (/យាយ|halmeoni|grandma/.test(label)) {
      matches = pickFirstOrFallback(["kr_female_elder_83y", "kr_female_senior_68y"], ["kr_female_adult_38y"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|harabeoji/.test(label)) {
      matches = pickFirstOrFallback(["kr_male_elder_83y", "kr_male_senior_69y"], ["kr_male_adult_38y"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "kr_female_girl_5y" : "kr_male_boy_5y"], ["kr_male_baby_8m"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["kr_female_young_22y", "kr_female_adult_38y"], ["kr_female_teen_14y"]);
    } else {
      matches = pickFirstOrFallback(["kr_male_young_23y", "kr_male_adult_38y"], ["kr_male_teen_14y"]);
    }
  } else if (/ថៃ|thai|thailand|bangkok|siam|chut\s*thai|sabai|khun\s*pu|khun\s*ya|pha\s*sinh/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|mother|mom|khun\s*ya/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "th_female_baby_8m" : "th_male_baby_8m"], ["th_male_boy_5y"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "th_female_elder_83y" : "th_male_elder_83y"], ["th_male_senior_69y"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "th_female_senior_68y" : "th_male_senior_69y"], ["th_male_elder_83y"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "th_female_mid_54y" : "th_male_mid_54y"], [isFemale ? "th_female_adult_38y" : "th_male_adult_38y"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "th_female_adult_38y" : "th_male_adult_38y"], [isFemale ? "th_female_young_22y" : "th_male_young_23y"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "th_female_young_22y" : "th_male_young_23y"], [isFemale ? "th_female_adult_38y" : "th_male_adult_38y"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "th_female_teen_14y" : "th_male_teen_14y"], [isFemale ? "th_female_girl_5y" : "th_male_boy_5y"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "th_female_girl_5y" : "th_male_boy_5y"], [isFemale ? "th_female_baby_8m" : "th_male_baby_8m"]);
    } else if (/យាយ|khun\s*ya|grandma/.test(label)) {
      matches = pickFirstOrFallback(["th_female_elder_83y", "th_female_senior_68y"], ["th_female_adult_38y"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|khun\s*pu/.test(label)) {
      matches = pickFirstOrFallback(["th_male_elder_83y", "th_male_senior_69y"], ["th_male_adult_38y"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "th_female_girl_5y" : "th_male_boy_5y"], ["th_male_baby_8m"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["th_female_young_22y", "th_female_adult_38y"], ["th_female_teen_14y"]);
    } else {
      matches = pickFirstOrFallback(["th_male_young_23y", "th_male_adult_38y"], ["th_male_teen_14y"]);
    }
  } else if (/វៀតណាម|vietnam|vietnamese|viet\b|hanoi|saigon|ao\s*dai|non\s*la|khan\s*dong|ong\s*noi|ba\s*noi/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|mother|mom|ba\s*noi/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "vn_female_baby_8m" : "vn_male_baby_8m"], ["vn_male_boy_5y"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "vn_female_elder_83y" : "vn_male_elder_83y"], ["vn_male_senior_69y"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "vn_female_senior_68y" : "vn_male_senior_69y"], ["vn_male_elder_83y"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "vn_female_mid_54y" : "vn_male_mid_54y"], [isFemale ? "vn_female_adult_38y" : "vn_male_adult_38y"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "vn_female_adult_38y" : "vn_male_adult_38y"], [isFemale ? "vn_female_young_22y" : "vn_male_young_23y"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "vn_female_young_22y" : "vn_male_young_23y"], [isFemale ? "vn_female_adult_38y" : "vn_male_adult_38y"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "vn_female_teen_14y" : "vn_male_teen_14y"], [isFemale ? "vn_female_girl_5y" : "vn_male_boy_5y"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "vn_female_girl_5y" : "vn_male_boy_5y"], [isFemale ? "vn_female_baby_8m" : "vn_male_baby_8m"]);
    } else if (/យាយ|ba\s*noi|grandma/.test(label)) {
      matches = pickFirstOrFallback(["vn_female_elder_83y", "vn_female_senior_68y"], ["vn_female_adult_38y"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|ong\s*noi/.test(label)) {
      matches = pickFirstOrFallback(["vn_male_elder_83y", "vn_male_senior_69y"], ["vn_male_adult_38y"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "vn_female_girl_5y" : "vn_male_boy_5y"], ["vn_male_baby_8m"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["vn_female_young_22y", "vn_female_adult_38y"], ["vn_female_teen_14y"]);
    } else {
      matches = pickFirstOrFallback(["vn_male_young_23y", "vn_male_adult_38y"], ["vn_male_teen_14y"]);
    }
  } else if (/ហ្វីលីពីន|filipino|philippines|philippine|pinoy|manila|barong|terno|maria\s*clara|\blolo\b|\blola\b/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|mother|mom|\blola\b/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ph_female_baby_8m" : "ph_male_baby_8m"], ["ph_male_boy_5y"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ph_female_elder_83y" : "ph_male_elder_83y"], ["ph_male_senior_69y"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ph_female_senior_68y" : "ph_male_senior_69y"], ["ph_male_elder_83y"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ph_female_mid_54y" : "ph_male_mid_54y"], [isFemale ? "ph_female_adult_38y" : "ph_male_adult_38y"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ph_female_adult_38y" : "ph_male_adult_38y"], [isFemale ? "ph_female_young_22y" : "ph_male_young_23y"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ph_female_young_22y" : "ph_male_young_23y"], [isFemale ? "ph_female_adult_38y" : "ph_male_adult_38y"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ph_female_teen_14y" : "ph_male_teen_14y"], [isFemale ? "ph_female_girl_5y" : "ph_male_boy_5y"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ph_female_girl_5y" : "ph_male_boy_5y"], [isFemale ? "ph_female_baby_8m" : "ph_male_baby_8m"]);
    } else if (/យាយ|\blola\b|grandma/.test(label)) {
      matches = pickFirstOrFallback(["ph_female_elder_83y", "ph_female_senior_68y"], ["ph_female_adult_38y"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|\blolo\b/.test(label)) {
      matches = pickFirstOrFallback(["ph_male_elder_83y", "ph_male_senior_69y"], ["ph_male_adult_38y"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ph_female_girl_5y" : "ph_male_boy_5y"], ["ph_male_baby_8m"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["ph_female_young_22y", "ph_female_adult_38y"], ["ph_female_teen_14y"]);
    } else {
      matches = pickFirstOrFallback(["ph_male_young_23y", "ph_male_adult_38y"], ["ph_male_teen_14y"]);
    }
  } else if (/ម៉ាឡេស៊ី|malay|malaysia|malaysian|kuala\s*lumpur|baju\s*melayu|baju\s*kurung|kebaya|songkok|kopiah|tudung|datuk|nenek/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|mother|mom|nenek/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "my_female_baby_8m" : "my_male_baby_8m"], ["my_male_boy_5y"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "my_female_elder_83y" : "my_male_elder_83y"], ["my_male_senior_69y"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "my_female_senior_68y" : "my_male_senior_69y"], ["my_male_elder_83y"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "my_female_mid_54y" : "my_male_mid_54y"], [isFemale ? "my_female_adult_38y" : "my_male_adult_38y"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "my_female_adult_38y" : "my_male_adult_38y"], [isFemale ? "my_female_young_22y" : "my_male_young_23y"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "my_female_young_22y" : "my_male_young_23y"], [isFemale ? "my_female_adult_38y" : "my_male_adult_38y"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "my_female_teen_14y" : "my_male_teen_14y"], [isFemale ? "my_female_girl_5y" : "my_male_boy_5y"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "my_female_girl_5y" : "my_male_boy_5y"], [isFemale ? "my_female_baby_8m" : "my_male_baby_8m"]);
    } else if (/យាយ|nenek|grandma/.test(label)) {
      matches = pickFirstOrFallback(["my_female_elder_83y", "my_female_senior_68y"], ["my_female_adult_38y"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|datuk/.test(label)) {
      matches = pickFirstOrFallback(["my_male_elder_83y", "my_male_senior_69y"], ["my_male_adult_38y"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "my_female_girl_5y" : "my_male_boy_5y"], ["my_male_baby_8m"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["my_female_young_22y", "my_female_adult_38y"], ["my_female_teen_14y"]);
    } else {
      matches = pickFirstOrFallback(["my_male_young_23y", "my_male_adult_38y"], ["my_male_teen_14y"]);
    }
  } else if (/អង់គ្លេស|english|british|britain|london|uk\b|tudor|bowler|savile|england/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|gran\b|mother|mom|eleanor/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "en_female_baby_8m" : "en_male_baby_8m"], ["en_male_boy_5y"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "en_female_elder_83y" : "en_male_elder_83y"], ["en_male_senior_69y"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "en_female_senior_68y" : "en_male_senior_69y"], ["en_male_elder_83y"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "en_female_mid_54y" : "en_male_mid_54y"], [isFemale ? "en_female_adult_38y" : "en_male_adult_38y"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "en_female_adult_38y" : "en_male_adult_38y"], [isFemale ? "en_female_young_22y" : "en_male_young_23y"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "en_female_young_22y" : "en_male_young_23y"], [isFemale ? "en_female_adult_38y" : "en_male_adult_38y"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "en_female_teen_14y" : "en_male_teen_14y"], [isFemale ? "en_female_girl_5y" : "en_male_boy_5y"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "en_female_girl_5y" : "en_male_boy_5y"], [isFemale ? "en_female_baby_8m" : "en_male_baby_8m"]);
    } else if (/យាយ|gran\b|grandma|eleanor/.test(label)) {
      matches = pickFirstOrFallback(["en_female_elder_83y", "en_female_senior_68y"], ["en_female_adult_38y"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|arthur/.test(label)) {
      matches = pickFirstOrFallback(["en_male_elder_83y", "en_male_senior_69y"], ["en_male_adult_38y"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "en_female_girl_5y" : "en_male_boy_5y"], ["en_male_baby_8m"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["en_female_young_22y", "en_female_adult_38y"], ["en_female_teen_14y"]);
    } else {
      matches = pickFirstOrFallback(["en_male_young_23y", "en_male_adult_38y"], ["en_male_teen_14y"]);
    }
  } else if (/បារាំង|french|france|paris|parisian|beret|mariniere|breton|eiffel|croissant|henri|colette/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|gran\b|mother|mom|colette|madame/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "fr_female_baby_8m" : "fr_male_baby_8m"], ["fr_male_boy_5y"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "fr_female_elder_83y" : "fr_male_elder_83y"], ["fr_male_senior_69y"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "fr_female_senior_68y" : "fr_male_senior_69y"], ["fr_male_elder_83y"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "fr_female_mid_54y" : "fr_male_mid_54y"], [isFemale ? "fr_female_adult_38y" : "fr_male_adult_38y"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "fr_female_adult_38y" : "fr_male_adult_38y"], [isFemale ? "fr_female_young_22y" : "fr_male_young_23y"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "fr_female_young_22y" : "fr_male_young_23y"], [isFemale ? "fr_female_adult_38y" : "fr_male_adult_38y"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "fr_female_teen_14y" : "fr_male_teen_14y"], [isFemale ? "fr_female_girl_5y" : "fr_male_boy_5y"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "fr_female_girl_5y" : "fr_male_boy_5y"], [isFemale ? "fr_female_baby_8m" : "fr_male_baby_8m"]);
    } else if (/យាយ|gran\b|grandma|colette/.test(label)) {
      matches = pickFirstOrFallback(["fr_female_elder_83y", "fr_female_senior_68y"], ["fr_female_adult_38y"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|henri/.test(label)) {
      matches = pickFirstOrFallback(["fr_male_elder_83y", "fr_male_senior_69y"], ["fr_male_adult_38y"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "fr_female_girl_5y" : "fr_male_boy_5y"], ["fr_male_baby_8m"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["fr_female_young_22y", "fr_female_adult_38y"], ["fr_female_teen_14y"]);
    } else {
      matches = pickFirstOrFallback(["fr_male_young_23y", "fr_male_adult_38y"], ["fr_male_teen_14y"]);
    }
  } else if (/រុស្ស៊ី|russian|russia|moscow|ushanka|matryoshka|kokoshnik|sarafan|kosovorotka|babushka|platok|nikolai|tatiana/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|babushka|mother|mom|tatiana/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ru_female_baby_8m" : "ru_male_baby_8m"], ["ru_male_boy_5y"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ru_female_elder_83y" : "ru_male_elder_83y"], ["ru_male_senior_69y"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ru_female_senior_68y" : "ru_male_senior_69y"], ["ru_male_elder_83y"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ru_female_mid_54y" : "ru_male_mid_54y"], [isFemale ? "ru_female_adult_38y" : "ru_male_adult_38y"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ru_female_adult_38y" : "ru_male_adult_38y"], [isFemale ? "ru_female_young_22y" : "ru_male_young_23y"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ru_female_young_22y" : "ru_male_young_23y"], [isFemale ? "ru_female_adult_38y" : "ru_male_adult_38y"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ru_female_teen_14y" : "ru_male_teen_14y"], [isFemale ? "ru_female_girl_5y" : "ru_male_boy_5y"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ru_female_girl_5y" : "ru_male_boy_5y"], [isFemale ? "ru_female_baby_8m" : "ru_male_baby_8m"]);
    } else if (/យាយ|babushka|grandma|tatiana/.test(label)) {
      matches = pickFirstOrFallback(["ru_female_elder_83y", "ru_female_senior_68y"], ["ru_female_adult_38y"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|dedushka|nikolai/.test(label)) {
      matches = pickFirstOrFallback(["ru_male_elder_83y", "ru_male_senior_69y"], ["ru_male_adult_38y"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "ru_female_girl_5y" : "ru_male_boy_5y"], ["ru_male_baby_8m"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["ru_female_young_22y", "ru_female_adult_38y"], ["ru_female_teen_14y"]);
    } else {
      matches = pickFirstOrFallback(["ru_male_young_23y", "ru_male_adult_38y"], ["ru_male_teen_14y"]);
    }
  } else if (/អាមេរិក|american|america|\busa\b|new\s*york|washington|texas|varsity|baseball|flannel|cowboy|rancher|quilt|walter|dorothy/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|mother|mom|dorothy/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "us_female_baby_8m" : "us_male_baby_8m"], ["us_male_boy_5y"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "us_female_elder_83y" : "us_male_elder_83y"], ["us_male_senior_69y"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "us_female_senior_68y" : "us_male_senior_69y"], ["us_male_elder_83y"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "us_female_mid_54y" : "us_male_mid_54y"], [isFemale ? "us_female_adult_38y" : "us_male_adult_38y"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "us_female_adult_38y" : "us_male_adult_38y"], [isFemale ? "us_female_young_22y" : "us_male_young_23y"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "us_female_young_22y" : "us_male_young_23y"], [isFemale ? "us_female_adult_38y" : "us_male_adult_38y"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "us_female_teen_14y" : "us_male_teen_14y"], [isFemale ? "us_female_girl_5y" : "us_male_boy_5y"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "us_female_girl_5y" : "us_male_boy_5y"], [isFemale ? "us_female_baby_8m" : "us_male_baby_8m"]);
    } else if (/យាយ|grandma|dorothy/.test(label)) {
      matches = pickFirstOrFallback(["us_female_elder_83y", "us_female_senior_68y"], ["us_female_adult_38y"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|walter/.test(label)) {
      matches = pickFirstOrFallback(["us_male_elder_83y", "us_male_senior_69y"], ["us_male_adult_38y"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "us_female_girl_5y" : "us_male_boy_5y"], ["us_male_baby_8m"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["us_female_young_22y", "us_female_adult_38y"], ["us_female_teen_14y"]);
    } else {
      matches = pickFirstOrFallback(["us_male_young_23y", "us_male_adult_38y"], ["us_male_teen_14y"]);
    }
  } else if (/ម៉ុងគោល|mongolian|mongolia|ulaanbaatar|deel|loovuuz|malgai|ulzii|\bger\b|steppe|batbold|altangerel/.test(label)) {
    const isFemale = /ស្រី|នារី|នាង|កញ្ញា|យាយ|ទារិកា|កុមារី|យុវតី|woman|female|lady|girl|grandma|mother|mom|altangerel/.test(label);
    if (/ទារក|ទារិកា|8\s*ខែ|baby|infant/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "mn_female_baby_8m" : "mn_male_baby_8m"], ["mn_male_boy_5y"]);
    } else if (/83/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "mn_female_elder_83y" : "mn_male_elder_83y"], ["mn_male_senior_69y"]);
    } else if (/68|69/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "mn_female_senior_68y" : "mn_male_senior_69y"], ["mn_male_elder_83y"]);
    } else if (/54/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "mn_female_mid_54y" : "mn_male_mid_54y"], [isFemale ? "mn_female_adult_38y" : "mn_male_adult_38y"]);
    } else if (/38/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "mn_female_adult_38y" : "mn_male_adult_38y"], [isFemale ? "mn_female_young_22y" : "mn_male_young_23y"]);
    } else if (/22|23/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "mn_female_young_22y" : "mn_male_young_23y"], [isFemale ? "mn_female_adult_38y" : "mn_male_adult_38y"]);
    } else if (/14|សិស្ស|teen/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "mn_female_teen_14y" : "mn_male_teen_14y"], [isFemale ? "mn_female_girl_5y" : "mn_male_boy_5y"]);
    } else if (/5\s*ឆ្នាំ/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "mn_female_girl_5y" : "mn_male_boy_5y"], [isFemale ? "mn_female_baby_8m" : "mn_male_baby_8m"]);
    } else if (/យាយ|grandma|altangerel/.test(label)) {
      matches = pickFirstOrFallback(["mn_female_elder_83y", "mn_female_senior_68y"], ["mn_female_adult_38y"]);
    } else if (/តា|ចាស់|អ៊ំ|elder|old|grandpa|batbold/.test(label)) {
      matches = pickFirstOrFallback(["mn_male_elder_83y", "mn_male_senior_69y"], ["mn_male_adult_38y"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback([isFemale ? "mn_female_girl_5y" : "mn_male_boy_5y"], ["mn_male_baby_8m"]);
    } else if (isFemale) {
      matches = pickFirstOrFallback(["mn_female_young_22y", "mn_female_adult_38y"], ["mn_female_teen_14y"]);
    } else {
      matches = pickFirstOrFallback(["mn_male_young_23y", "mn_male_adult_38y"], ["mn_male_teen_14y"]);
    }
  } else if (/ចិន|chinese|hanfu/.test(label)) {
    if (/តា|ចាស់|អ៊ំ|elder|old|grandpa/.test(label)) {
      matches = pickFirstOrFallback(["chinese_elder"], ["chinese_man"]);
    } else if (/ក្មេង|កូន|កុមារ|kid|child|boy|girl/.test(label)) {
      matches = pickFirstOrFallback(["chinese_kid"], ["chinese_woman"]);
    } else if (/ស្រី|នារី|នាង|woman|female|lady/.test(label)) {
      matches = pickFirstOrFallback(["chinese_woman"], ["chinese_kid"]);
    } else {
      matches = pickFirstOrFallback(["chinese_man"], ["chinese_elder"]);
    }
  } else if (/ដំរី|elephant/.test(label)) {
    matches = pickFirstOrFallback(["elephant"], ["khmer_kid", "khmer_krama_boy"]);
  } else if (/លោកយាយ|យាយ|grandma|grandmother/.test(label)) {
    matches = pickFirstOrFallback(["khmer_grandma"], ["khmer_elder", "khmer_woman"]);
  } else if (/លោកតា|ជីតា|តា|grandpa|grandfather/.test(label)) {
    matches = pickFirstOrFallback(["khmer_elder"], ["khmer_krama_man", "khmer_man"]);
  } else if (/ចាស់|អ៊ំ|elder|old/.test(label)) {
    matches = pickFirstOrFallback(["khmer_elder", "khmer_grandma"], ["khmer_man"]);
  } else if (/កុមារា|ក្មេងប្រុស|ប្រុសតូច|boy/.test(label)) {
    matches = pickFirstOrFallback(["khmer_krama_boy"], ["khmer_kid"]);
  } else if (/ក្មេង|កូន|កុមារ|សិស្ស|ចៅ|kid|child|toddler/.test(label)) {
    matches = pickFirstOrFallback(["khmer_kid", "khmer_krama_boy"], ["elephant"]);
  } else if (/ស្រី|នារី|នាង|កញ្ញា|ម៉ែ|ម្ដាយ|ប្រពន្ធ|មីង|woman|female|lady|girl|mom|wife|apsara/.test(label)) {
    matches = findMatching(["khmer_woman", "apsara", "lotus", "khmer_grandma"]);
  } else if (/ប្រុស|បុរស|កំលោះ|លោក|បង|ប្ដី|ពូ|man|male|guy|father|husband|narrator|អ្នកនិយាយ/.test(label)) {
    matches = findMatching(["khmer_man", "khmer_krama_man", "hanuman", "khmer_elder"]);
  }

  if (matches.length > 0) {
    return matches[hash % matches.length];
  }
  return hash % activeIds.length;
}

export function createLogoSleepController(
  sleepDurationSec = 9.0,
  awakeDurationSec = 10.5
): LogoSleepController {
  return {
    phase: "walk_in",
    timer: 0,
    sleepDurationSec,
    awakeDurationSec,
  };
}

export function getLogoDoorVisualState(phase: LogoSleepPhase): LogoDoorVisualState {
  if (phase === "open_in" || phase === "enter" || phase === "open_out" || phase === "exit") {
    return "open";
  }
  if (phase === "sleep") {
    return "sleeping";
  }
  return "closed";
}

export function stepLogoSleepController(
  ctrl: LogoSleepController,
  dt: number,
  dollCount: number
): LogoSleepController {
  const safeCount = Math.max(1, dollCount);
  const enterDur = Math.max(2.6, 1.3 + safeCount * 0.42);
  const exitDur = Math.max(2.8, 1.4 + safeCount * 0.42);
  let phase = ctrl.phase;
  let timer = ctrl.timer + dt;

  if (phase === "walk_in" && timer >= 3.2) {
    phase = "open_in";
    timer = 0;
  } else if (phase === "open_in" && timer >= 1.35) {
    phase = "enter";
    timer = 0;
  } else if (phase === "enter" && timer >= enterDur) {
    phase = "sleep";
    timer = 0;
  } else if (phase === "sleep" && timer >= ctrl.sleepDurationSec) {
    phase = "open_out";
    timer = 0;
  } else if (phase === "open_out" && timer >= 1.2) {
    phase = "exit";
    timer = 0;
  } else if (phase === "exit" && timer >= exitDur) {
    phase = "awake_play";
    timer = 0;
  } else if (phase === "awake_play" && timer >= ctrl.awakeDurationSec) {
    phase = "walk_in";
    timer = 0;
  }

  return {
    ...ctrl,
    phase,
    timer,
  };
}

export function pickNextButtonTarget(
  rects: readonly ButtonTargetRect[],
  currentX: number,
  currentY: number,
  lastButtonKey: string | null,
  viewW: number,
  viewH: number,
  rng: () => number = Math.random,
  reservedKeys?: readonly string[]
): ButtonTargetRect | null {
  const eligible = rects.filter((r) => {
    if (r.width < 22 || r.height < 18) return false;
    if (r.width > viewW * 0.55 || r.height > viewH * 0.35) return false;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    if (cx < 32 || cx > viewW - 32) return false;
    // Allow top header bar buttons (cy >= 6) as well as workspace/bottom buttons
    if (cy < 6 || cy > viewH - 28) return false;
    return true;
  });
  if (eligible.length === 0) return null;

  const reservedSet = reservedKeys && reservedKeys.length > 0 ? new Set(reservedKeys) : null;
  const unreserved = reservedSet ? eligible.filter((r) => !reservedSet.has(r.key)) : eligible;
  const available = unreserved.length > 0 ? unreserved : eligible;
  const nonRepeat = available.filter((r) => r.key !== lastButtonKey);
  const pool = nonRepeat.length > 0 ? nonRepeat : available;

  // Prefer medium-distance buttons and playfully favor top-bar buttons so dolls regularly reach up to tap them
  const scored = pool.map((r) => {
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dist = Math.hypot(cx - currentX, cy - currentY);
    const idealScore = dist > 90 && dist < Math.max(480, viewW * 0.58) ? 2.2 : 1.0;
    const headerBoost = isTopBarButtonRect(r) ? 1.35 : 1.0;
    return { rect: r, weight: idealScore * headerBoost * (0.45 + rng() * 0.9) };
  });
  scored.sort((a, b) => b.weight - a.weight);
  const topSlice = scored.slice(0, Math.min(5, scored.length));
  return topSlice[Math.floor(rng() * topSlice.length)].rect;
}

export function createInitialDollState(
  viewW: number,
  viewH: number,
  options?: DollSpawnOptions
): DollMotionState {
  const startXRatio = options?.startXRatio ?? 0.34;
  const startYRatio = options?.startYRatio ?? 0.62;
  const start = clampDollPosition(viewW * startXRatio, viewH * startYRatio, viewW, viewH);
  const targetDir = startXRatio > 0.55 ? -1 : 1;
  const initialPhase = options?.initialPhase ?? 0;
  const defaultEmotionIdx = Math.abs(Math.round(initialPhase * 1.7)) % DOLL_EMOTIONS.length;
  return {
    x: start.x,
    y: start.y,
    airY: 0,
    facingAngle: targetDir * 0.22,
    targetX: clampDollPosition(start.x + targetDir * 190, start.y - 50, viewW, viewH).x,
    targetY: clampDollPosition(start.x + targetDir * 190, start.y - 50, viewW, viewH).y,
    jumpStartX: start.x,
    jumpStartY: start.y,
    behavior: "roam",
    gesture: options?.initialGesture ?? "skip",
    behaviorTimer: options?.initialBehaviorTimer ?? 0.9,
    gestureTimer: 2.0 + (initialPhase % 1.4),
    phase: initialPhase,
    blinkTimer: 1.4 + (initialPhase % 2.1),
    blinkDuration: 0,
    bonksRemaining: 0,
    bonkCooldown: 0,
    totalBonks: 0,
    targetButton: null,
    lastButtonKey: options?.lastButtonKey ?? null,
    isHeaderTarget: false,
    speechEnergy: 0,
    doorScale: 1,
    emotion: options?.initialEmotion ?? DOLL_EMOTIONS[defaultEmotionIdx],
    emotionTimer: 3.4 + (initialPhase % 3.2),
    emotionFreezeTimer: 0,
    prevBehavior: "roam",
  };
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * Math.min(1, Math.max(0, alpha));
}

export function stepDollState(
  state: DollMotionState,
  rawDt: number,
  rects: readonly ButtonTargetRect[],
  viewW: number,
  viewH: number,
  rng: () => number = Math.random,
  reservedKeys?: readonly string[],
  playStyle: DollPlayStyle = "roam",
  peer?: DollPeerContext,
  emotionSelection: DollEmotionSelection = "auto"
): {
  state: DollMotionState;
  bonkEvent: DollBonkEvent | null;
  sparkleEvent: DollSparkleEvent | null;
} {
  const dt = Math.min(0.08, Math.max(0, rawDt));
  const next: DollMotionState = { ...state };
  let bonkEvent: DollBonkEvent | null = null;
  let sparkleEvent: DollSparkleEvent | null = null;

  // Update active emotion (manual selection overrides immediately; auto cycles & reacts intelligently to peers)
  const prevEmotion = normalizeDollEmotion(next.emotion);
  next.emotion = prevEmotion;
  if (emotionSelection !== "auto") {
    const targetSelection = normalizeDollEmotion(emotionSelection);
    if (next.emotion !== targetSelection) {
      next.emotion = targetSelection;
      if (targetSelection === "surprised" || targetSelection === "shocked") {
        next.emotionFreezeTimer = targetSelection === "shocked" ? 0.34 : 0.28;
      } else {
        next.emotionFreezeTimer = 0;
      }
      next.emotionTimer = 5.2;
    } else {
      next.emotionTimer -= dt;
      if ((next.emotion === "surprised" || next.emotion === "shocked") && next.emotionTimer <= 0) {
        // Periodic crisp surprise/shock re-beat so manual preview stays alive
        next.emotionFreezeTimer = next.emotion === "shocked" ? 0.3 : 0.26;
        next.emotionTimer = 2.8;
      }
    }
  } else {
    next.emotionTimer -= dt;
    if (next.behavior !== next.prevBehavior) {
      // Natural reactive emotions on dramatic transitions
      if (
        next.behavior === "play_fight" ||
        next.behavior === "knockback_hop" ||
        next.behavior === "celebrate" ||
        next.behavior === "logo_open_door" ||
        next.behavior === "logo_exit_door"
      ) {
        next.emotion = resolveEmotionForBehavior(next.behavior, next.emotion, rng);
        next.emotionTimer = 3.6 + rng() * 2.8;
      }
    }
    if (next.emotionTimer <= 0) {
      const peerEmo = peer?.peerEmotion;
      const inSocialMode =
        playStyle === "gather" ||
        playStyle === "dialogue" ||
        next.behavior === "gather_chat" ||
        next.behavior === "dialogue_listen" ||
        next.behavior === "dialogue_speak";
      if (peerEmo && inSocialMode && rng() < 0.72) {
        const smart = resolveSmartSocialReaction(next.emotion, peerEmo, "doll");
        next.emotion = smart.reactionEmotion;
      } else {
        next.emotion =
          next.behavior === "roam" || next.behavior === "idle_gesture"
            ? pickNextEmotion(next.emotion, rng)
            : resolveEmotionForBehavior(next.behavior, next.emotion, rng);
      }
      next.emotionTimer = 4.5 + rng() * 4.0;
    }
    if (
      (next.emotion === "surprised" || next.emotion === "shocked") &&
      prevEmotion !== next.emotion
    ) {
      next.emotionFreezeTimer = next.emotion === "shocked" ? 0.32 : 0.26;
    }
  }
  next.prevBehavior = next.behavior;

  const emotionMeta = DOLL_EMOTION_CATALOG[next.emotion];
  let motionDt = dt;
  if (next.emotionFreezeTimer > 0) {
    next.emotionFreezeTimer = Math.max(0, next.emotionFreezeTimer - dt);
    // Brief freeze-frame hold for crisp surprise/shock timing
    motionDt = dt * 0.08;
  }

  next.phase += motionDt * 4.4 * emotionMeta.phaseSpeed;
  next.behaviorTimer -= dt;
  next.gestureTimer -= dt;
  next.blinkTimer -= dt * emotionMeta.blinkRateMultiplier;

  if (next.blinkTimer <= 0) {
    const isWeary =
      next.emotion === "bored" ||
      next.emotion === "sad" ||
      next.emotion === "exhausted_tired" ||
      next.emotion === "hopeless" ||
      next.emotion === "lonely";
    next.blinkDuration = isWeary ? 0.26 : 0.16;
    next.blinkTimer = 2.4 + rng() * 3.0;
  } else if (next.blinkDuration > 0) {
    next.blinkDuration = Math.max(0, next.blinkDuration - dt);
  }

  // Rotate gestures continuously during roaming / gathering / idling
  if (
    next.gestureTimer <= 0 &&
    (next.behavior === "roam" ||
      next.behavior === "idle_gesture" ||
      next.behavior === "gather_chat")
  ) {
    next.gesture = pickNextGesture(next.gesture, rng);
    next.gestureTimer = playStyle === "gather" ? 1.8 + rng() * 1.4 : 2.2 + rng() * 2.1;
  }

  const baseMoveSpeed =
    next.gesture === "skip" || next.gesture === "cheer_hop"
      ? 145
      : next.gesture === "tiptoe"
      ? 92
      : 122;
  const moveSpeed =
    baseMoveSpeed * emotionMeta.moveSpeedMultiplier * (next.emotionFreezeTimer > 0 ? 0.15 : 1);

  // --- STYLE 1: GATHER TOGETHER (ជួបជុំគ្នា) ---
  if (playStyle === "gather") {
    const center = peer?.gatherCenter ?? { x: viewW * 0.5, y: viewH * 0.56 };
    const total = Math.max(1, peer?.count ?? 1);
    const idx = peer?.index ?? 0;
    const radiusX = total <= 1 ? 0 : total === 2 ? 96 : 138;
    const radiusY = total <= 1 ? 0 : total === 2 ? 12 : 48;
    const angle = total <= 1 ? 0 : (idx / total) * Math.PI * 2 + Math.PI * 0.14;
    const slotX = center.x + Math.cos(angle) * radiusX;
    const slotY = center.y + Math.sin(angle) * radiusY;

    next.targetX = slotX;
    next.targetY = slotY;
    next.targetButton = null;
    next.isHeaderTarget = false;

    const dx = slotX - next.x;
    const dy = slotY - next.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 14) {
      next.behavior = "roam";
      const step = Math.min(dist, 165 * dt);
      next.x += (dx / dist) * step;
      next.y += (dy / dist) * step;
      next.airY = Math.abs(Math.sin(next.phase * 1.6)) * 10;
      const desiredYaw = Math.max(-0.95, Math.min(0.95, Math.atan2(dx, 90) * 0.85));
      next.facingAngle = lerpAngle(next.facingAngle, desiredYaw, dt * 8);
    } else {
      next.behavior = "gather_chat";
      next.airY =
        next.gesture === "cheer_hop"
          ? Math.abs(Math.sin(next.phase * 2.2)) * 24
          : Math.abs(Math.sin(next.phase * 1.2)) * 8;
      // Face gently inward toward friends in the circle
      const inwardYaw = Math.max(-0.85, Math.min(0.85, Math.atan2(center.x - next.x, 85) * 0.9));
      next.facingAngle = lerpAngle(next.facingAngle, inwardYaw, dt * 6);
      next.bonkCooldown -= dt;
      if (next.bonkCooldown <= 0) {
        next.bonkCooldown = 1.6 + rng() * 1.5;
        sparkleEvent = {
          x: center.x + (rng() - 0.5) * 50,
          y: center.y - 68 + (rng() - 0.5) * 28,
          kind: "heart",
        };
      }
    }

    const clampedGather = clampDollPosition(next.x, next.y, viewW, viewH);
    next.x = clampedGather.x;
    next.y = clampedGather.y;
    return { state: next, bonkEvent, sparkleEvent };
  }

  // --- STYLE 2: SIT & PLAY ON BUTTONS (អង្គុយលើប៊ូតុង) ---
  if (playStyle === "sit_buttons") {
    next.isHeaderTarget = false;
    if (next.behavior !== "approach_button" && next.behavior !== "sit_on_button") {
      const picked = pickNextButtonTarget(
        rects.filter((r) => !isTopBarButtonRect(r)),
        next.x,
        next.y,
        next.lastButtonKey,
        viewW,
        viewH,
        rng,
        reservedKeys
      ) || pickNextButtonTarget(rects, next.x, next.y, next.lastButtonKey, viewW, viewH, rng, reservedKeys);
      if (picked) {
        next.targetButton = picked;
        next.behavior = "approach_button";
        next.behaviorTimer = 5.5;
      } else {
        next.behavior = "sit_on_button";
        next.behaviorTimer = 3.5;
      }
    }

    if (next.behavior === "approach_button" && next.targetButton) {
      const liveRect = rects.find((r) => r.key === next.targetButton?.key) || next.targetButton;
      next.targetButton = liveRect;
      const isHdr = isTopBarButtonRect(liveRect);
      // Sit right perched along the top edge of the target button (or slightly below top-bar)
      const seatX = liveRect.left + liveRect.width * 0.5;
      const seatY = isHdr
        ? Math.max(158, liveRect.top + liveRect.height + 112)
        : Math.max(122, liveRect.top + 8);
      next.targetX = seatX;
      next.targetY = seatY;
      const dx = seatX - next.x;
      const dy = seatY - next.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 20 || next.behaviorTimer <= 0) {
        next.x = seatX;
        next.y = seatY;
        next.behavior = "sit_on_button";
        next.behaviorTimer = 4.6 + rng() * 2.8;
        next.bonkCooldown = 0.35;
        next.airY = 0;
        bonkEvent = {
          key: liveRect.key,
          label: liveRect.label,
          x: seatX,
          y: liveRect.top + liveRect.height / 2,
          bonkIndex: next.totalBonks + 1,
        };
        next.totalBonks += 1;
      } else {
        const step = Math.min(dist, 165 * dt);
        next.x += (dx / dist) * step;
        next.y += (dy / dist) * step;
        next.airY = Math.abs(Math.sin(next.phase * 2.0)) * 16;
        const desiredYaw = Math.max(-0.9, Math.min(0.9, Math.atan2(dx, 90) * 0.85));
        next.facingAngle = lerpAngle(next.facingAngle, desiredYaw, dt * 8);
      }
    } else {
      // Cozy seated play pose!
      next.behavior = "sit_on_button";
      next.airY = Math.abs(Math.sin(next.phase * 1.4)) * 3;
      next.facingAngle = lerpAngle(next.facingAngle, Math.sin(next.phase * 0.7) * 0.25, dt * 6);
      next.bonkCooldown -= dt;
      if (next.targetButton && next.bonkCooldown <= 0) {
        next.bonkCooldown = 2.1 + rng() * 1.2;
        sparkleEvent = {
          x: next.x,
          y: next.y - 12,
          kind: "bonk",
        };
      }
      if (next.behaviorTimer <= 0) {
        next.lastButtonKey = next.targetButton?.key || next.lastButtonKey;
        next.targetButton = null;
        next.behavior = "roam";
        next.behaviorTimer = 0.2;
      }
    }

    const clampedSit = clampDollPosition(next.x, next.y, viewW, viewH);
    next.x = clampedSit.x;
    next.y = clampedSit.y;
    return { state: next, bonkEvent, sparkleEvent };
  }

  // --- STYLE 3: PLAY-FIGHT / TEASE EACH OTHER (ប្រលែងឈ្លោះគ្នា) ---
  if (playStyle === "play_fight") {
    next.targetButton = null;
    next.isHeaderTarget = false;
    const hasRival = peer?.rivalX !== undefined && peer?.rivalY !== undefined;
    const idx = peer?.index ?? 0;
    const sideDir = idx % 2 === 0 ? -1 : 1;
    const rivalX = hasRival ? (peer!.rivalX as number) : viewW * 0.5;
    const rivalY = hasRival ? (peer!.rivalY as number) : viewH * 0.55;

    if (next.behavior === "knockback_hop") {
      next.x += -sideDir * 85 * dt;
      next.airY = Math.max(0, Math.sin(Math.max(0, next.behaviorTimer) * Math.PI * 2.2) * 38);
      next.facingAngle = lerpAngle(next.facingAngle, sideDir * -0.95, dt * 10);
      if (next.behaviorTimer <= 0) {
        next.behavior = "play_fight";
        next.behaviorTimer = 1.4 + rng() * 1.1;
        next.bonkCooldown = 0.28;
        next.airY = 0;
      }
    } else if (!hasRival) {
      // Single doll does playful energetic shadow-boxing!
      next.behavior = "play_fight";
      next.facingAngle = lerpAngle(next.facingAngle, Math.sin(next.phase * 1.4) * 0.85, dt * 8);
      next.airY = Math.abs(Math.sin(next.phase * 2.6)) * 20;
      next.bonkCooldown -= dt;
      if (next.bonkCooldown <= 0) {
        next.bonkCooldown = 0.68;
        sparkleEvent = { x: next.x + Math.sin(next.phase) * 42, y: next.y - 44, kind: "clash" };
      }
    } else {
      const standX = (next.x + rivalX) * 0.5 + sideDir * 44;
      const standY = (next.y + rivalY) * 0.5;
      const distToRival = Math.hypot(rivalX - next.x, rivalY - next.y);

      if (distToRival > 118) {
        // Charge playfully toward rival!
        next.behavior = "roam";
        const dx = standX - next.x;
        const dy = standY - next.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const step = Math.min(dist, 210 * dt);
        next.x += (dx / dist) * step;
        next.y += (dy / dist) * step;
        next.airY = Math.abs(Math.sin(next.phase * 2.8)) * 20;
        const yaw = rivalX >= next.x ? 0.92 : -0.92;
        next.facingAngle = lerpAngle(next.facingAngle, yaw, dt * 10);
      } else {
        // Face-to-face comic play-fight!
        next.behavior = "play_fight";
        const yaw = rivalX >= next.x ? 0.95 : -0.95;
        next.facingAngle = lerpAngle(next.facingAngle, yaw, dt * 12);
        next.airY = Math.abs(Math.sin(next.phase * 3.0)) * 18;
        // Subtle playful tug toward duel spacing
        const targetGapX = rivalX + (next.x < rivalX ? -82 : 82);
        next.x += (targetGapX - next.x) * Math.min(1, dt * 4);
        next.y += (rivalY - next.y) * Math.min(1, dt * 3);

        next.bonkCooldown -= dt;
        if (next.bonkCooldown <= 0) {
          next.bonkCooldown = 0.52 + rng() * 0.35;
          next.totalBonks += 1;
          sparkleEvent = {
            x: (next.x + rivalX) * 0.5,
            y: (next.y + rivalY) * 0.5 - 48,
            kind: "clash",
          };
          // Occasionally recoil in a hilarious knockback hop!
          if (rng() < 0.34) {
            next.behavior = "knockback_hop";
            next.behaviorTimer = 0.42;
          }
        }
      }
    }

    const clampedFight = clampDollPosition(next.x, next.y, viewW, viewH);
    next.x = clampedFight.x;
    next.y = clampedFight.y;
    return { state: next, bonkEvent, sparkleEvent };
  }

  // --- STYLE 4: LIVE CONVERSATION / DIALOGUE (សន្ទនាគ្នា) ---
  if (playStyle === "dialogue") {
    const total = Math.max(1, peer?.count ?? 1);
    const idx = peer?.index ?? 0;
    const isSpeaker = peer?.speakerIndex === idx;
    const energy = isSpeaker ? Math.max(0, Math.min(1, peer?.speechEnergy ?? 0)) : 0;
    next.speechEnergy = energy;
    next.targetButton = null;
    next.isHeaderTarget = false;

    // Wide conversational semi-circle centered over lower-middle stage so all characters see each other
    const arcCenterX = viewW * 0.44;
    const arcCenterY = viewH * 0.57;
    const spanX = total <= 1 ? 0 : Math.min(viewW * 0.62, 130 + total * 52);
    const t = total <= 1 ? 0 : idx / (total - 1) - 0.5;
    let slotX = arcCenterX + t * spanX;
    let slotY = arcCenterY + Math.cos(t * Math.PI * 1.15) * -42 + (isSpeaker ? 26 : 0);
    // Active speaker gently steps slightly toward center spotlight
    if (isSpeaker && total > 1) {
      slotX += (arcCenterX - slotX) * 0.14;
      slotY += 8;
    }

    next.targetX = slotX;
    next.targetY = slotY;

    const dx = slotX - next.x;
    const dy = slotY - next.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 14) {
      next.behavior = "roam";
      const step = Math.min(dist, 195 * dt);
      next.x += (dx / dist) * step;
      next.y += (dy / dist) * step;
      next.airY = Math.abs(Math.sin(next.phase * 1.5)) * 7;
      const desiredYaw = Math.max(-0.9, Math.min(0.9, Math.atan2(dx, 90) * 0.8));
      next.facingAngle = lerpAngle(next.facingAngle, desiredYaw, dt * 8);
    } else {
      next.behavior = isSpeaker ? "dialogue_speak" : "dialogue_listen";
      next.airY = isSpeaker ? Math.abs(Math.sin(next.phase * 2.1)) * (4 + energy * 7) : 0;

      // Face naturally toward the active speaker (or toward the circle center when speaking)
      const lookX = isSpeaker ? arcCenterX : peer?.speakerX ?? arcCenterX;
      const lookDx = lookX - next.x;
      const desiredYaw =
        Math.abs(lookDx) < 12
          ? Math.sin(next.phase * 0.45) * 0.25
          : Math.max(-0.72, Math.min(0.72, Math.atan2(lookDx, 120) * 0.92));
      next.facingAngle = lerpAngle(next.facingAngle, desiredYaw, dt * 6);

      if (isSpeaker) {
        next.bonkCooldown -= dt;
        if (next.bonkCooldown <= 0) {
          next.bonkCooldown = peer?.isAudioActive ? 0.65 + rng() * 0.45 : 1.15 + rng() * 0.65;
          sparkleEvent = {
            x: next.x + (rng() - 0.5) * 28,
            y: next.y - 76 - energy * 10,
            kind: "heart",
          };
        }
      }
    }

    const clampedDialogue = clampDollPosition(next.x, next.y, viewW, viewH);
    next.x = clampedDialogue.x;
    next.y = clampedDialogue.y;
    return { state: next, bonkEvent, sparkleEvent };
  }

  // --- STYLE 5: WALK TO LOGO DOOR, SLEEP INSIDE, WAKE & EXIT (ចូលដេក Logo) ---
  if (playStyle === "logo_sleep") {
    const total = Math.max(1, peer?.count ?? 1);
    const idx = peer?.index ?? 0;
    const door = peer?.logoDoor ?? {
      x: 56,
      y: 52,
      phase: "walk_in" as LogoSleepPhase,
      phaseElapsed: 0,
    };
    const doorStandX = Math.max(58, door.x + 12);
    const doorStandY = Math.max(138, door.y + 84);
    next.targetButton = null;
    next.isHeaderTarget = false;
    next.speechEnergy = 0;

    if (door.phase === "walk_in") {
      next.doorScale = Math.min(1, next.doorScale + dt * 3.5);
      // Queue neatly near the front of the Logo doorway with natural sleepy spacing
      const queueX = doorStandX + 34 + idx * 58;
      const queueY = doorStandY + 34 + (idx % 2) * 34;
      const dx = queueX - next.x;
      const dy = queueY - next.y;
      const dist = Math.hypot(dx, dy);
      next.targetX = queueX;
      next.targetY = queueY;
      next.behavior = "logo_walk_to_door";
      if (dist > 10) {
        const step = Math.min(dist, 210 * dt);
        next.x += (dx / dist) * step;
        next.y += (dy / dist) * step;
        next.airY = Math.abs(Math.sin(next.phase * 1.4)) * 5;
        const desiredYaw = Math.max(-0.92, Math.min(0.92, Math.atan2(dx, 90) * 0.85));
        next.facingAngle = lerpAngle(next.facingAngle, desiredYaw, dt * 8);
      } else {
        next.airY = 0;
        const lookYaw = Math.max(-0.8, Math.min(0.8, Math.atan2(door.x - next.x, 80) * 0.9));
        next.facingAngle = lerpAngle(next.facingAngle, lookYaw, dt * 6);
      }
      const clamped = clampDollPosition(next.x, next.y, viewW, viewH);
      next.x = clamped.x;
      next.y = clamped.y;
      return { state: next, bonkEvent, sparkleEvent };
    }

    if (door.phase === "open_in") {
      next.doorScale = 1;
      if (idx === 0) {
        // Lead doll steps right in front of the Logo and pushes/pulls the circular door open!
        const dx = doorStandX - next.x;
        const dy = doorStandY - next.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 8) {
          const step = Math.min(dist, 190 * dt);
          next.x += (dx / dist) * step;
          next.y += (dy / dist) * step;
        }
        next.airY = Math.abs(Math.sin(next.phase * 2.0)) * 8;
        next.behavior = "logo_open_door";
        next.facingAngle = lerpAngle(next.facingAngle, -0.35, dt * 8);
        next.bonkCooldown -= dt;
        if (next.bonkCooldown <= 0) {
          next.bonkCooldown = 0.6;
          sparkleEvent = { x: door.x + 8, y: door.y + 8, kind: "bonk" };
        }
      } else {
        next.behavior = "logo_walk_to_door";
        const qx = doorStandX + 34 + idx * 42;
        const qy = doorStandY + 30 + (idx % 2) * 24;
        next.x += (qx - next.x) * Math.min(1, dt * 4);
        next.y += (qy - next.y) * Math.min(1, dt * 4);
        next.facingAngle = lerpAngle(next.facingAngle, -0.6, dt * 6);
      }
      return { state: next, bonkEvent, sparkleEvent };
    }

    if (door.phase === "enter") {
      // Stagger dolls walking smoothly straight into the open glowing Logo portal!
      const startDelay = idx * 0.38;
      if (door.phaseElapsed < startDelay) {
        next.behavior = "logo_walk_to_door";
        next.doorScale = 1;
        const qx = doorStandX + 20 + (idx - door.phaseElapsed * 1.4) * 28;
        next.x += (Math.max(doorStandX, qx) - next.x) * Math.min(1, dt * 4.5);
        next.y += (doorStandY + 18 - next.y) * Math.min(1, dt * 4.5);
        next.facingAngle = lerpAngle(next.facingAngle, -0.5, dt * 6);
      } else {
        const localT = Math.min(1, (door.phaseElapsed - startDelay) / 0.85);
        next.behavior = localT >= 0.99 ? "logo_sleeping" : "logo_enter_door";
        const targetPortalX = door.x;
        const targetPortalY = door.y + 42;
        next.x += (targetPortalX - next.x) * Math.min(1, dt * 7.5);
        next.y += (targetPortalY - next.y) * Math.min(1, dt * 7.5);
        next.airY = Math.sin(localT * Math.PI) * 14;
        next.doorScale = Math.max(0, 1 - localT * localT);
        next.facingAngle = lerpAngle(next.facingAngle, -0.45, dt * 8);
      }
      return { state: next, bonkEvent, sparkleEvent };
    }

    if (door.phase === "sleep") {
      next.behavior = "logo_sleeping";
      next.doorScale = 0;
      next.x = door.x;
      next.y = door.y + 42;
      next.airY = 0;
      if (idx === 0) {
        next.bonkCooldown -= dt;
        if (next.bonkCooldown <= 0) {
          next.bonkCooldown = 1.45;
          sparkleEvent = { x: door.x + 28, y: Math.max(18, door.y - 12), kind: "heart" };
        }
      }
      return { state: next, bonkEvent, sparkleEvent };
    }

    if (door.phase === "open_out") {
      next.behavior = "logo_sleeping";
      next.doorScale = 0;
      next.x = door.x;
      next.y = door.y + 42;
      if (idx === 0) {
        next.bonkCooldown -= dt;
        if (next.bonkCooldown <= 0) {
          next.bonkCooldown = 0.5;
          sparkleEvent = { x: door.x + 6, y: door.y + 12, kind: "bonk" };
        }
      }
      return { state: next, bonkEvent, sparkleEvent };
    }

    if (door.phase === "exit") {
      // Stagger dolls emerging cheerfully out through the same open Logo doorway!
      const startDelay = idx * 0.36;
      const spreadX = viewW * (0.18 + (idx / Math.max(1, total - 1)) * 0.54);
      const spreadY = viewH * (0.44 + (idx % 2) * 0.14);
      if (door.phaseElapsed < startDelay) {
        next.behavior = "logo_sleeping";
        next.doorScale = 0;
        next.x = door.x;
        next.y = door.y + 42;
      } else {
        const localT = Math.min(1, (door.phaseElapsed - startDelay) / 0.95);
        next.behavior = "logo_exit_door";
        next.doorScale = Math.min(1, localT * 1.45);
        const easeOut = 1 - Math.pow(1 - localT, 2);
        next.x = door.x + (spreadX - door.x) * easeOut;
        next.y = door.y + 42 + (spreadY - (door.y + 42)) * easeOut;
        next.airY = Math.sin(localT * Math.PI) * 26;
        next.facingAngle = lerpAngle(next.facingAngle, 0.38, dt * 7);
      }
      return { state: next, bonkEvent, sparkleEvent };
    }

    // awake_play — bright refreshed morning stretch & playful wandering around the app before next nap
    next.doorScale = Math.min(1, next.doorScale + dt * 4);
    const homeX = viewW * (0.16 + (idx / Math.max(1, total - 1)) * 0.58) + Math.sin(next.phase * 0.45 + idx) * 28;
    const homeY = viewH * (0.44 + (idx % 2) * 0.15) + Math.cos(next.phase * 0.35 + idx) * 18;
    const dx = homeX - next.x;
    const dy = homeY - next.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 14) {
      next.x += (dx / dist) * Math.min(dist, 120 * dt);
      next.y += (dy / dist) * Math.min(dist, 120 * dt);
      next.facingAngle = lerpAngle(next.facingAngle, Math.max(-0.7, Math.min(0.7, dx / 120)), dt * 5);
    }
    next.behavior = door.phaseElapsed < 2.2 ? "logo_exit_door" : "gather_chat";
    next.airY = Math.abs(Math.sin(next.phase * 1.4)) * 9;
    const clampedAwake = clampDollPosition(next.x, next.y, viewW, viewH);
    next.x = clampedAwake.x;
    next.y = clampedAwake.y;
    return { state: next, bonkEvent, sparkleEvent };
  }

  // Smoothly restore full scale whenever leaving logo_sleep mode
  next.doorScale = Math.min(1, next.doorScale + dt * 4);

  // Decay speaking mouth energy outside dialogue mode
  next.speechEnergy = 0;

  // --- DEFAULT STYLE: ROAM & BONK BUTTONS (ដើរលេង) ---
  if (
    next.behavior === "gather_chat" ||
    next.behavior === "sit_on_button" ||
    next.behavior === "play_fight" ||
    next.behavior === "knockback_hop" ||
    next.behavior === "dialogue_speak" ||
    next.behavior === "dialogue_listen" ||
    next.behavior === "logo_walk_to_door" ||
    next.behavior === "logo_open_door" ||
    next.behavior === "logo_enter_door" ||
    next.behavior === "logo_sleeping" ||
    next.behavior === "logo_exit_door"
  ) {
    next.behavior = "roam";
    next.behaviorTimer = 0.9;
    next.targetButton = null;
  }

  if (next.behavior === "roam") {
    const dx = next.targetX - next.x;
    const dy = next.targetY - next.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 8) {
      const step = Math.min(dist, moveSpeed * dt);
      next.x += (dx / dist) * step;
      next.y += (dy / dist) * step;
      const desiredYaw = Math.max(-0.95, Math.min(0.95, Math.atan2(dx, 90) * 0.85));
      next.facingAngle = lerpAngle(next.facingAngle, desiredYaw, dt * 7);
    }
    next.airY = 0;

    if (next.behaviorTimer <= 0 || dist <= 12) {
      const candidate = pickNextButtonTarget(
        rects,
        next.x,
        next.y,
        next.lastButtonKey,
        viewW,
        viewH,
        rng,
        reservedKeys
      );
      if (candidate && rng() < 0.85) {
        const headerTarget = isTopBarButtonRect(candidate);
        next.targetButton = candidate;
        next.isHeaderTarget = headerTarget;
        next.targetX = candidate.left + candidate.width / 2;
        // For top-bar buttons, stand below the header so full head/crown stay visible while arms reach up into the bar
        next.targetY = headerTarget
          ? Math.max(176, candidate.top + candidate.height + 128)
          : Math.min(viewH - DEFAULT_MARGIN_BOTTOM, candidate.top + candidate.height + 24);
        next.behavior = "approach_button";
        next.gesture = rng() < 0.5 ? "skip" : "walk";
        next.behaviorTimer = 5.5;
      } else {
        // Perform a cute gesture pause or roam to another wide area of the screen
        if (rng() < 0.45) {
          next.behavior = "idle_gesture";
          next.gesture = pickNextGesture(next.gesture, rng);
          next.behaviorTimer = 1.6 + rng() * 1.4;
        } else {
          next.targetX = DEFAULT_MARGIN_X + rng() * Math.max(80, viewW - DEFAULT_MARGIN_X * 2);
          next.targetY = DEFAULT_MARGIN_TOP + rng() * Math.max(100, viewH - DEFAULT_MARGIN_TOP - DEFAULT_MARGIN_BOTTOM);
          next.behaviorTimer = 2.0 + rng() * 1.8;
        }
      }
    }
  } else if (next.behavior === "approach_button") {
    const btn = next.targetButton;
    if (!btn) {
      next.behavior = "roam";
      next.isHeaderTarget = false;
      next.behaviorTimer = 1.4;
    } else {
      const liveRect = rects.find((r) => r.key === btn.key) || btn;
      const headerTarget = isTopBarButtonRect(liveRect);
      next.targetButton = liveRect;
      next.isHeaderTarget = headerTarget;
      next.targetX = liveRect.left + liveRect.width / 2;
      next.targetY = headerTarget
        ? Math.max(174, liveRect.top + liveRect.height + 124)
        : Math.min(viewH - DEFAULT_MARGIN_BOTTOM, liveRect.top + liveRect.height + 22);
      const dx = next.targetX - next.x;
      const dy = next.targetY - next.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 34 || next.behaviorTimer <= 0) {
        // Leap up toward the button (or hop beneath header reaching arms straight overhead)!
        next.jumpStartX = next.x;
        next.jumpStartY = next.y;
        next.targetX = liveRect.left + liveRect.width / 2;
        next.targetY = headerTarget
          ? Math.max(162, liveRect.top + liveRect.height + 114)
          : Math.max(132, liveRect.top + liveRect.height * 0.85);
        next.behavior = "jump_up";
        next.behaviorTimer = headerTarget ? 0.46 : 0.44;
        next.bonksRemaining = rng() < 0.6 ? 2 : 1;
        next.bonkCooldown = 0.08;
      } else {
        const step = Math.min(dist, 165 * dt);
        next.x += (dx / dist) * step;
        next.y += (dy / dist) * step;
        const desiredYaw = Math.max(-1.0, Math.min(1.0, Math.atan2(dx, 90) * 0.9));
        next.facingAngle = lerpAngle(next.facingAngle, desiredYaw, dt * 8);
      }
    }
  } else if (next.behavior === "jump_up") {
    const totalDur = next.isHeaderTarget ? 0.46 : 0.44;
    const progress = 1 - Math.max(0, next.behaviorTimer) / totalDur;
    next.x = next.jumpStartX + (next.targetX - next.jumpStartX) * progress;
    next.y = next.jumpStartY + (next.targetY - next.jumpStartY) * progress;
    next.airY = Math.sin(progress * Math.PI) * (next.isHeaderTarget ? 18 : 54);
    next.facingAngle = lerpAngle(next.facingAngle, 0, dt * 10);

    if (next.behaviorTimer <= 0) {
      next.behavior = "bonk_button";
      next.behaviorTimer = next.bonksRemaining > 1 ? 1.0 : 0.62;
      next.bonkCooldown = 0.06;
    }
  } else if (next.behavior === "bonk_button") {
    next.bonkCooldown -= dt;
    next.airY = Math.abs(Math.sin(next.phase * 2.3)) * (next.isHeaderTarget ? 16 : 24);
    next.facingAngle = lerpAngle(next.facingAngle, Math.sin(next.phase * 3) * 0.14, dt * 10);

    if (next.bonksRemaining > 0 && next.bonkCooldown <= 0) {
      next.bonksRemaining -= 1;
      next.bonkCooldown = 0.34;
      next.totalBonks += 1;
      if (next.targetButton) {
        bonkEvent = {
          key: next.targetButton.key,
          label: next.targetButton.label,
          x: next.targetButton.left + next.targetButton.width / 2,
          y: next.targetButton.top + next.targetButton.height / 2,
          bonkIndex: next.totalBonks,
        };
      }
    }

    if (next.behaviorTimer <= 0) {
      next.lastButtonKey = next.targetButton?.key || next.lastButtonKey;
      next.isHeaderTarget = false;
      next.behavior = "celebrate";
      next.gesture = rng() < 0.35 ? "spin" : rng() < 0.65 ? "cheer_hop" : "wave";
      next.behaviorTimer = 0.95 + rng() * 0.55;
      next.airY = 0;
    }
  } else if (next.behavior === "celebrate") {
    next.airY = next.gesture === "cheer_hop" ? Math.abs(Math.sin(next.phase * 2.1)) * 26 : 0;
    next.facingAngle = lerpAngle(next.facingAngle, 0, dt * 7);
    if (next.behaviorTimer <= 0) {
      next.behavior = "roam";
      next.gesture = pickNextGesture(next.gesture, rng);
      next.gestureTimer = 2.0 + rng() * 2.0;
      next.behaviorTimer = 1.6 + rng() * 1.4;
      next.targetButton = null;
      next.isHeaderTarget = false;
      next.targetX = DEFAULT_MARGIN_X + rng() * Math.max(80, viewW - DEFAULT_MARGIN_X * 2);
      next.targetY = DEFAULT_MARGIN_TOP + rng() * Math.max(100, viewH - DEFAULT_MARGIN_TOP - DEFAULT_MARGIN_BOTTOM);
      next.airY = 0;
    }
  } else {
    // idle_gesture
    next.airY = next.gesture === "cheer_hop" ? Math.abs(Math.sin(next.phase * 1.8)) * 18 : 0;
    next.facingAngle = lerpAngle(next.facingAngle, 0, dt * 6);
    if (next.behaviorTimer <= 0) {
      next.behavior = "roam";
      next.gesture = pickNextGesture(next.gesture, rng);
      next.behaviorTimer = 1.5 + rng() * 1.6;
      next.targetX = DEFAULT_MARGIN_X + rng() * Math.max(80, viewW - DEFAULT_MARGIN_X * 2);
      next.targetY = DEFAULT_MARGIN_TOP + rng() * Math.max(100, viewH - DEFAULT_MARGIN_TOP - DEFAULT_MARGIN_BOTTOM);
    }
  }

  const clamped = clampDollPosition(next.x, next.y, viewW, viewH);
  next.x = clamped.x;
  next.y = clamped.y;

  return { state: next, bonkEvent, sparkleEvent };
}

export function computeDollPose(state: DollMotionState): DollPose {
  const p = state.phase;
  const sinP = Math.sin(p);
  const cosP = Math.cos(p);
  const sin2P = Math.sin(p * 2);
  const absSinP = Math.abs(sinP);

  let bodyOffsetY = 0;
  let bodyTiltX = 0;
  let bodyTiltZ = 0;
  let bodyRotY = state.facingAngle;
  let squashX = 1;
  let squashY = 1;
  let headTiltX = 0;
  let headTiltZ = 0;
  let headRotY = 0;
  let leftArmX = 0;
  let leftArmZ = 0.28;
  let rightArmX = 0;
  let rightArmZ = -0.28;
  let leftLegX = 0;
  let rightLegX = 0;
  let leftRibbonZ = 0.22 + sinP * 0.16;
  let rightRibbonZ = -0.22 - sinP * 0.16;
  let crownGlow = 0.35 + absSinP * 0.25;
  let hammerSwing = 0;
  let wandGlow = 0.25;
  let mouthOpen = 0;

  if (state.behavior === "jump_up") {
    if (state.isHeaderTarget) {
      // Stretch tall with both arms raised straight up toward the top toolbar button!
      bodyOffsetY = 0.14;
      bodyTiltX = -0.14;
      headTiltX = -0.34;
      leftArmX = -2.65;
      rightArmX = -2.95;
      leftArmZ = 0.18;
      rightArmZ = -0.1;
      hammerSwing = -0.45;
      leftLegX = 0.32;
      rightLegX = -0.28;
      squashX = 0.87;
      squashY = 1.18;
      leftRibbonZ = 0.6;
      rightRibbonZ = -0.6;
      crownGlow = 1.0;
      wandGlow = 0.95;
    } else {
      bodyOffsetY = 0.06;
      bodyTiltX = -0.22;
      leftArmX = -2.1;
      rightArmX = -2.35;
      leftLegX = 0.55;
      rightLegX = -0.45;
      squashX = 0.9;
      squashY = 1.12;
      leftRibbonZ = 0.55;
      rightRibbonZ = -0.55;
      crownGlow = 0.9;
      wandGlow = 0.8;
    }
  } else if (state.behavior === "bonk_button") {
    const bonkWave = Math.sin(p * 3.1);
    if (state.isHeaderTarget) {
      // Dramatic overhead arm-reach tap on top header buttons!
      bodyOffsetY = 0.16 + Math.abs(bonkWave) * 0.12;
      bodyTiltX = -0.12 + bonkWave * 0.06;
      bodyTiltZ = Math.sin(p * 2.2) * 0.08;
      leftArmX = -2.35 + bonkWave * 0.25;
      leftArmZ = 0.26;
      rightArmX = -2.96 + bonkWave * 0.44;
      rightArmZ = -0.06;
      hammerSwing = -0.52 + bonkWave * 0.56;
      leftLegX = -0.18;
      rightLegX = 0.18;
      squashX = 0.89 + bonkWave * 0.04;
      squashY = 1.15 - bonkWave * 0.04;
      headTiltX = -0.34;
      headTiltZ = bonkWave * 0.1;
      crownGlow = 1.0;
      wandGlow = 1.0;
    } else {
      bodyTiltX = 0.24 + bonkWave * 0.12;
      bodyTiltZ = Math.sin(p * 2.4) * 0.1;
      leftArmX = -1.2 + bonkWave * 0.35;
      leftArmZ = 0.5;
      // Right arm vigorously swings the golden lotus mallet to playfully tap the button!
      rightArmX = -1.55 + bonkWave * 1.15;
      rightArmZ = -0.18;
      hammerSwing = bonkWave * 0.95;
      leftLegX = -0.25;
      rightLegX = 0.25;
      squashX = 1.08 + bonkWave * 0.05;
      squashY = 0.92 - bonkWave * 0.05;
      headTiltX = -0.12;
      headTiltZ = bonkWave * 0.12;
      crownGlow = 1.0;
      wandGlow = 1.0;
    }
  } else if (state.behavior === "sit_on_button") {
    // Cozy seated pose perched right on top of a button, swinging feet happily!
    const kick = Math.sin(p * 1.9);
    bodyOffsetY = -0.2;
    bodyTiltX = -0.05;
    bodyTiltZ = Math.sin(p * 0.85) * 0.08;
    headTiltX = 0.06;
    headTiltZ = -Math.sin(p * 0.85) * 0.12;
    headRotY = Math.sin(p * 0.65) * 0.25;
    leftLegX = -1.42 + kick * 0.24;
    rightLegX = -1.42 - kick * 0.24;
    leftArmX = -0.25 + kick * 0.2;
    leftArmZ = 0.42;
    rightArmX = -0.45 - kick * 0.25;
    rightArmZ = -0.46;
    hammerSwing = kick * 0.22;
    squashX = 1.05;
    squashY = 0.96;
    crownGlow = 0.65;
    wandGlow = 0.55;
  } else if (state.behavior === "play_fight") {
    // Dramatic comic duel lunge & vigorous weapon swing!
    const swing = Math.sin(p * 4.2);
    bodyOffsetY = Math.abs(swing) * 0.1;
    bodyTiltX = 0.28 + swing * 0.14;
    bodyTiltZ = swing * 0.12;
    leftArmX = -0.9 - swing * 0.55;
    leftArmZ = 0.62;
    rightArmX = -1.7 + swing * 1.05;
    rightArmZ = -0.22;
    hammerSwing = swing * 1.18;
    leftLegX = swing * 0.45;
    rightLegX = -swing * 0.45;
    headTiltX = 0.08;
    headTiltZ = -swing * 0.14;
    squashX = 1.06 + swing * 0.05;
    squashY = 0.94 - swing * 0.05;
    crownGlow = 1.0;
    wandGlow = 1.0;
  } else if (state.behavior === "knockback_hop") {
    // Cute comic surprised recoil hop!
    bodyOffsetY = 0.14;
    bodyTiltX = -0.34;
    bodyTiltZ = Math.sin(p * 5.0) * 0.2;
    leftArmX = -2.2;
    leftArmZ = 1.05;
    rightArmX = -2.2;
    rightArmZ = -1.05;
    leftLegX = 0.65;
    rightLegX = -0.35;
    headTiltX = -0.22;
    squashX = 0.88;
    squashY = 1.16;
    crownGlow = 0.9;
    wandGlow = 0.85;
  } else if (state.behavior === "dialogue_speak") {
    // Lifelike conversational body language: expressive hands, weight shift, nodding, animated mouth!
    const e = Math.max(0, Math.min(1, state.speechEnergy));
    const talkWave = Math.sin(p * 2.9);
    const gestureShift = Math.sin(p * 1.45);
    const emphasis = Math.max(0, Math.sin(p * 3.6));

    bodyOffsetY = absSinP * 0.05 + e * 0.08;
    bodyTiltX = 0.08 + e * 0.1 + emphasis * 0.04;
    bodyTiltZ = Math.sin(p * 0.95) * (0.06 + e * 0.06);
    bodyRotY += Math.sin(p * 0.72) * 0.18;

    // Alternating storyteller hand gestures
    leftArmX = -0.82 - gestureShift * (0.48 + e * 0.28);
    leftArmZ = 0.42 + Math.abs(talkWave) * 0.32;
    rightArmX = -0.95 + gestureShift * (0.52 + e * 0.32);
    rightArmZ = -0.46 - emphasis * 0.3;
    hammerSwing = talkWave * (0.28 + e * 0.42);

    // Expressive head nods & glances toward friends
    headTiltX = -0.06 + talkWave * (0.1 + e * 0.09);
    headTiltZ = -Math.sin(p * 1.15) * (0.12 + e * 0.08);
    headRotY = Math.sin(p * 0.82) * 0.28;

    // Relaxed human stance with subtle weight shifting
    leftLegX = Math.sin(p * 0.95) * 0.14;
    rightLegX = -Math.sin(p * 0.95) * 0.14;
    squashY = 1.0 + e * 0.055;
    squashX = 1 / squashY;
    crownGlow = 0.65 + e * 0.55;
    wandGlow = 0.55 + e * 0.6;
    mouthOpen = Math.max(0.08, e);
  } else if (state.behavior === "dialogue_listen") {
    // Attentive, relaxed listening pose: breathing, gentle sway, periodic acknowledgement nods!
    const breath = Math.sin(p * 0.85);
    const nodCycle = Math.sin(p * 1.35);
    const nod = nodCycle > 0.45 ? (nodCycle - 0.45) * 0.48 : 0;

    bodyOffsetY = breath * 0.025;
    bodyTiltX = 0.03 + nod * 0.25;
    bodyTiltZ = Math.sin(p * 0.55) * 0.04;
    headTiltX = nod * 0.55;
    headTiltZ = Math.sin(p * 0.65) * 0.09;
    headRotY = Math.sin(p * 0.42) * 0.1;
    leftArmX = -0.28 + breath * 0.05;
    rightArmX = -0.32 - breath * 0.05;
    leftArmZ = 0.24;
    rightArmZ = -0.24;
    hammerSwing = breath * 0.06;
    squashY = 1.0 + breath * 0.02;
    squashX = 1 / squashY;
    crownGlow = 0.32 + Math.abs(breath) * 0.1;
    wandGlow = 0.2;
    mouthOpen = 0;
  } else if (state.behavior === "logo_walk_to_door") {
    // Sleepy relaxed stroll toward the Logo door with cute yawns & rubbing eyes
    const yawn = Math.max(0, Math.sin(p * 0.9));
    const yawnOpen = yawn > 0.65 ? (yawn - 0.65) * 2.1 : 0;
    bodyOffsetY = absSinP * 0.045;
    bodyTiltX = 0.1;
    bodyTiltZ = sinP * 0.08;
    leftLegX = sinP * 0.42;
    rightLegX = -sinP * 0.42;
    leftArmX = yawnOpen > 0.1 ? -1.45 : -sinP * 0.28;
    leftArmZ = 0.34;
    rightArmX = sinP * 0.28;
    headTiltX = -0.05 - yawnOpen * 0.16;
    headTiltZ = -sinP * 0.08;
    mouthOpen = yawnOpen;
    crownGlow = 0.28 + yawnOpen * 0.2;
    wandGlow = 0.18;
  } else if (state.behavior === "logo_open_door") {
    // Lead doll reaches high toward the circular Logo door and swings it open!
    const pull = Math.sin(p * 2.2);
    bodyOffsetY = 0.12 + Math.abs(pull) * 0.06;
    bodyTiltX = -0.14;
    headTiltX = -0.34;
    rightArmX = -2.75 + pull * 0.28;
    rightArmZ = -0.12;
    leftArmX = -1.9 + pull * 0.2;
    leftArmZ = 0.25;
    hammerSwing = -0.35 + pull * 0.4;
    squashY = 1.1;
    squashX = 0.92;
    crownGlow = 0.95;
    wandGlow = 0.9;
    mouthOpen = 0.25;
  } else if (state.behavior === "logo_enter_door") {
    // Cozy brisk step inside with a sweet little goodbye wave
    bodyOffsetY = absSinP * 0.12;
    bodyTiltX = 0.18;
    leftLegX = sinP * 0.56;
    rightLegX = -sinP * 0.56;
    rightArmX = -2.1;
    rightArmZ = -0.45 + Math.sin(p * 3.0) * 0.35;
    leftArmX = -0.4;
    headTiltZ = -0.1;
    mouthOpen = 0.2;
    crownGlow = 0.85;
    wandGlow = 0.7;
  } else if (state.behavior === "logo_exit_door") {
    // Joyful morning wake-up stretch! Arms wide up, happy chest lean, bright smiling yawn!
    const stretch = 0.5 + 0.5 * Math.sin(p * 1.9);
    bodyOffsetY = absSinP * 0.12 + stretch * 0.08;
    bodyTiltX = -0.14 * stretch;
    headTiltX = -0.18 * stretch;
    headTiltZ = Math.sin(p * 1.4) * 0.1;
    leftArmX = -2.35 - stretch * 0.35;
    rightArmX = -2.35 - stretch * 0.35;
    leftArmZ = 0.52 + stretch * 0.25;
    rightArmZ = -0.52 - stretch * 0.25;
    leftLegX = sinP * 0.35;
    rightLegX = -sinP * 0.35;
    squashY = 1.04 + stretch * 0.1;
    squashX = 1 / squashY;
    mouthOpen = stretch > 0.55 ? (stretch - 0.55) * 1.4 : 0.08;
    crownGlow = 0.9;
    wandGlow = 0.85;
  } else if (state.behavior === "logo_sleeping") {
    bodyOffsetY = 0;
    mouthOpen = 0;
    crownGlow = 0.1;
    wandGlow = 0.05;
  } else {
    switch (state.gesture) {
      case "walk":
        bodyOffsetY = absSinP * 0.08;
        bodyTiltZ = sinP * 0.06;
        leftLegX = sinP * 0.52;
        rightLegX = -sinP * 0.52;
        leftArmX = -sinP * 0.45;
        rightArmX = sinP * 0.45;
        headTiltZ = -sinP * 0.05;
        break;
      case "skip":
        bodyOffsetY = absSinP * 0.18;
        bodyTiltZ = sinP * 0.12;
        bodyTiltX = 0.06;
        leftLegX = sinP * 0.72;
        rightLegX = -sinP * 0.62;
        leftArmX = -0.3 + sinP * 0.45;
        rightArmX = -0.25 - sinP * 0.35;
        leftArmZ = 0.62;
        rightArmZ = -0.78;
        squashY = 0.96 + absSinP * 0.09;
        squashX = 1 / squashY;
        break;
      case "wave":
        bodyOffsetY = absSinP * 0.05;
        bodyTiltZ = 0.08;
        rightArmX = -2.05;
        rightArmZ = -0.55 + Math.sin(p * 2.4) * 0.45;
        leftArmX = 0.15;
        leftArmZ = 0.42;
        headTiltZ = -0.14;
        headRotY = Math.sin(p * 0.9) * 0.22;
        leftLegX = sinP * 0.2;
        rightLegX = -sinP * 0.2;
        break;
      case "spin":
        bodyRotY += p * 1.45;
        bodyOffsetY = 0.08 + absSinP * 0.08;
        leftArmZ = 1.05;
        rightArmZ = -1.05;
        leftRibbonZ = 0.72;
        rightRibbonZ = -0.72;
        crownGlow = 0.85;
        break;
      case "dance":
        bodyOffsetY = Math.abs(sin2P) * 0.11;
        bodyTiltZ = sinP * 0.16;
        bodyRotY += sinP * 0.35;
        leftArmX = -1.2 + sin2P * 0.45;
        rightArmX = -1.2 - sin2P * 0.45;
        leftArmZ = 0.65 + cosP * 0.2;
        rightArmZ = -0.65 + cosP * 0.2;
        leftLegX = sinP * 0.38;
        rightLegX = -sinP * 0.38;
        headTiltZ = -sinP * 0.16;
        crownGlow = 0.7;
        wandGlow = 0.6;
        break;
      case "bow":
        bodyTiltX = 0.34 + absSinP * 0.08;
        headTiltX = 0.18;
        leftArmX = -0.75;
        rightArmX = -0.75;
        leftArmZ = -0.12;
        rightArmZ = 0.12;
        leftLegX = -0.1;
        rightLegX = 0.1;
        break;
      case "cheer_hop":
        bodyOffsetY = absSinP * 0.22;
        leftArmX = -2.3 + sin2P * 0.22;
        rightArmX = -2.3 - sin2P * 0.22;
        leftArmZ = 0.48;
        rightArmZ = -0.48;
        leftLegX = -absSinP * 0.32;
        rightLegX = -absSinP * 0.32;
        squashY = 0.92 + absSinP * 0.14;
        squashX = 1 / squashY;
        crownGlow = 0.92;
        wandGlow = 0.8;
        break;
      case "salute":
        bodyTiltZ = -0.05;
        rightArmX = -1.95;
        rightArmZ = 0.25;
        leftArmZ = 0.25;
        headTiltZ = 0.08;
        leftLegX = sinP * 0.28;
        rightLegX = -sinP * 0.28;
        break;
      case "wiggle":
        bodyTiltZ = Math.sin(p * 2.2) * 0.18;
        bodyRotY += Math.cos(p * 1.8) * 0.28;
        headTiltZ = -Math.sin(p * 2.2) * 0.2;
        leftArmZ = 0.55 + Math.sin(p * 2.2) * 0.25;
        rightArmZ = -0.55 - Math.sin(p * 2.2) * 0.25;
        leftLegX = sinP * 0.25;
        rightLegX = -sinP * 0.25;
        break;
      case "tiptoe":
        bodyOffsetY = 0.05 + absSinP * 0.06;
        bodyTiltX = 0.14;
        leftArmX = -0.55;
        rightArmX = -0.55;
        leftArmZ = 0.6;
        rightArmZ = -0.6;
        leftLegX = sinP * 0.36;
        rightLegX = -sinP * 0.36;
        squashY = 1.05;
        squashX = 0.96;
        break;
    }
  }

  const blinkScale = state.blinkDuration > 0 ? 0.08 : 1;

  // --- LIFELIKE HUMAN EMOTION LAYER (FACIAL EXPRESSION + BODY LANGUAGE + PACING) ---
  let leftBrowY = 0;
  let rightBrowY = 0;
  let leftBrowRotZ = 0;
  let rightBrowRotZ = 0;
  let eyeScaleX = 1;
  let eyeScaleY = 1;
  let eyeOffsetX = 0;
  let eyeOffsetY = 0;
  let mouthRotZ = 0;
  let mouthScaleX = 1;
  let mouthScaleY = 1;
  let mouthCurve = 0.25;
  let noseCrinkle = 0;
  let blushBoost = 0;
  let emotionCueIntensity = 0.72 + absSinP * 0.28;

  const isFreeEmotionPose =
    state.behavior === "roam" ||
    state.behavior === "idle_gesture" ||
    state.behavior === "gather_chat" ||
    state.behavior === "dialogue_listen";
  const bodyBlend = isFreeEmotionPose ? 1 : state.behavior === "sit_on_button" ? 0.35 : 0;
  const allowMouthPart = state.behavior !== "dialogue_listen" && state.behavior !== "logo_sleeping";
  const applyMouthOpen = (target: number): void => {
    if (allowMouthPart) {
      mouthOpen = Math.max(mouthOpen, target);
    }
  };
  const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

  const emoKey = normalizeDollEmotion(state.emotion);
  const preset = DOLL_EMOTION_CATALOG[emoKey].pose;
  const isFrozen = state.emotionFreezeTimer > 0;

  // Apply base facial pose from the canonical 37-emotion catalog
  leftBrowY = preset.leftBrowY;
  rightBrowY = preset.rightBrowY;
  leftBrowRotZ = preset.leftBrowRotZ;
  rightBrowRotZ = preset.rightBrowRotZ;
  eyeScaleX = preset.eyeScaleX;
  eyeScaleY = preset.eyeScaleY;
  eyeOffsetX = preset.eyeOffsetX;
  eyeOffsetY = preset.eyeOffsetY;
  mouthCurve = preset.mouthCurve;
  mouthRotZ = preset.mouthRotZ;
  mouthScaleX = preset.mouthScaleX;
  mouthScaleY = preset.mouthScaleY;
  noseCrinkle = preset.noseCrinkle;
  blushBoost = preset.blushBoost;
  applyMouthOpen(preset.mouthOpenBase);

  // Layer expressive living motion for each of the 11 motion styles
  switch (preset.motionStyle) {
    case "bounce": {
      const bounce = absSinP;
      const wave = Math.sin(p * 2.2);
      leftBrowY += bounce * 0.006;
      rightBrowY += bounce * 0.006;
      eyeScaleY = Math.max(0.25, eyeScaleY - bounce * 0.06);
      applyMouthOpen(preset.mouthOpenBase + bounce * 0.16);
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, preset.bodyOffsetY + bounce * 0.13, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ + Math.sin(p * 1.1) * 0.09, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX + bounce * 0.04, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ + wave * 0.08, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX, bodyBlend * 0.72);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ + bounce * 0.14, bodyBlend * 0.72);
        rightArmX = lerp(rightArmX, preset.rightArmX, bodyBlend * 0.72);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ + wave * 0.32, bodyBlend * 0.72);
        squashY = lerp(squashY, preset.squashY + bounce * 0.09, bodyBlend * 0.72);
        squashX = 1 / Math.max(0.84, squashY);
      }
      break;
    }
    case "sigh": {
      const sigh = 0.5 + 0.5 * Math.sin(p * 0.9);
      leftBrowY -= sigh * 0.008;
      rightBrowY -= sigh * 0.008;
      eyeScaleY = Math.max(0.28, eyeScaleY - sigh * 0.08);
      applyMouthOpen(sigh > 0.74 ? (sigh - 0.74) * 0.85 : preset.mouthOpenBase);
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, preset.bodyOffsetY - sigh * 0.05, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX + sigh * 0.09, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ + Math.sin(p * 0.45) * 0.04, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX + sigh * 0.11, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX + sigh * 0.06, bodyBlend);
        rightArmX = lerp(rightArmX, preset.rightArmX + sigh * 0.06, bodyBlend);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ, bodyBlend);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ, bodyBlend);
        leftLegX = lerp(leftLegX, sinP * 0.2, bodyBlend * 0.75);
        rightLegX = lerp(rightLegX, -sinP * 0.2, bodyBlend * 0.75);
        squashY = lerp(squashY, preset.squashY - sigh * 0.04, bodyBlend);
        squashX = lerp(squashX, 1.07 + sigh * 0.03, bodyBlend);
      }
      break;
    }
    case "snap": {
      const snap = Math.sign(Math.sin(p * 2.2)) * Math.pow(Math.abs(Math.sin(p * 2.2)), 0.45);
      const breathBurst = Math.abs(Math.sin(p * 3.1));
      applyMouthOpen(breathBurst > 0.72 ? Math.max(0.28, preset.mouthOpenBase) : preset.mouthOpenBase);
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, preset.bodyOffsetY + breathBurst * 0.08, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX + breathBurst * 0.07, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ + snap * 0.08, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY + snap * 0.28, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX - breathBurst * 0.2, bodyBlend);
        rightArmX = lerp(rightArmX, preset.rightArmX + breathBurst * 0.2, bodyBlend);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ, bodyBlend);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ, bodyBlend);
        hammerSwing = lerp(hammerSwing, snap * 0.46, bodyBlend);
        squashY = lerp(squashY, preset.squashY, bodyBlend * 0.7);
        squashX = lerp(squashX, 1.08, bodyBlend * 0.7);
      }
      break;
    }
    case "tremor": {
      const tremor = Math.sin(p * 7.5) * 0.055;
      const shallowBreath = Math.sin(p * 4.4) * 0.04;
      leftBrowY += Math.abs(tremor) * 0.12;
      rightBrowY += Math.abs(tremor) * 0.12;
      eyeOffsetX += Math.sin(p * 5.2) * 0.018;
      applyMouthOpen(preset.mouthOpenBase + Math.abs(shallowBreath) * 2.4);
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, preset.bodyOffsetY + Math.abs(shallowBreath) * 0.65, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ + tremor * 1.35, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY + tremor * 2.0, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX + shallowBreath * 1.8, bodyBlend);
        rightArmX = lerp(rightArmX, preset.rightArmX - shallowBreath * 1.8, bodyBlend);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ, bodyBlend);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ, bodyBlend);
        squashX = lerp(squashX, 0.91, bodyBlend * 0.78);
        squashY = lerp(squashY, preset.squashY + shallowBreath * 0.55, bodyBlend * 0.78);
      }
      break;
    }
    case "pop": {
      const pop = isFrozen ? 1.0 : 0.76 + 0.24 * Math.abs(Math.sin(p * 1.8));
      leftBrowY *= pop;
      rightBrowY *= pop;
      applyMouthOpen(preset.mouthOpenBase * pop);
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, isFrozen ? 0.18 : preset.bodyOffsetY + absSinP * 0.08, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX, bodyBlend);
        rightArmX = lerp(rightArmX, preset.rightArmX, bodyBlend);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ, bodyBlend);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ, bodyBlend);
        squashX = lerp(squashX, 0.88, bodyBlend * 0.75);
        squashY = lerp(squashY, preset.squashY, bodyBlend * 0.75);
      }
      break;
    }
    case "recoil": {
      const recoil = 0.62 + 0.38 * Math.sin(p * 2.0);
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, preset.bodyOffsetY, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX * recoil, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ * recoil, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY * recoil, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ, bodyBlend);
        rightArmX = lerp(rightArmX, preset.rightArmX, bodyBlend);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX, bodyBlend);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ, bodyBlend);
        squashY = lerp(squashY, preset.squashY, bodyBlend * 0.7);
        squashX = 1 / Math.max(0.86, squashY);
      }
      break;
    }
    case "sway": {
      const sway = Math.sin(p * 0.92);
      const fidget = Math.sin(p * 2.0);
      eyeOffsetX += 0.018 * sway;
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, preset.bodyOffsetY + absSinP * 0.03, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ + sway * 0.11, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ - sway * 0.14, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY + sway * 0.18, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX + fidget * 0.14, bodyBlend);
        rightArmX = lerp(rightArmX, preset.rightArmX - fidget * 0.14, bodyBlend);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ, bodyBlend);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ, bodyBlend);
        squashY = lerp(squashY, preset.squashY, bodyBlend * 0.65);
        squashX = 1 / Math.max(0.85, squashY);
      }
      break;
    }
    case "stride": {
      const stride = Math.sin(p * 1.15);
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, preset.bodyOffsetY + Math.abs(stride) * 0.06, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ + stride * 0.04, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX, bodyBlend);
        rightArmX = lerp(rightArmX, preset.rightArmX, bodyBlend);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ, bodyBlend);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ, bodyBlend);
        leftLegX = lerp(leftLegX, stride * 0.44, bodyBlend * 0.85);
        rightLegX = lerp(rightLegX, -stride * 0.44, bodyBlend * 0.85);
        squashY = lerp(squashY, preset.squashY, bodyBlend * 0.75);
        squashX = lerp(squashX, 0.96, bodyBlend * 0.75);
      }
      break;
    }
    case "exhale": {
      const exhale = 0.5 + 0.5 * Math.sin(p * 0.72);
      leftBrowY -= exhale * 0.008;
      rightBrowY -= exhale * 0.008;
      eyeScaleY = Math.max(0.26, eyeScaleY - exhale * 0.1);
      applyMouthOpen(exhale > 0.68 ? (exhale - 0.68) * 1.1 : preset.mouthOpenBase);
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, preset.bodyOffsetY - exhale * 0.04, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX + exhale * 0.06, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX + exhale * 0.08, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY, bodyBlend);
        rightArmX = lerp(rightArmX, preset.rightArmX, bodyBlend);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX, bodyBlend);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ, bodyBlend);
        squashY = lerp(squashY, preset.squashY - exhale * 0.03, bodyBlend);
        squashX = lerp(squashX, 1.06 + exhale * 0.02, bodyBlend);
      }
      break;
    }
    case "nod": {
      const nod = Math.sin(p * 1.35);
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, preset.bodyOffsetY + Math.abs(nod) * 0.03, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX + nod * 0.05, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX + nod * 0.11, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX, bodyBlend * 0.8);
        rightArmX = lerp(rightArmX, preset.rightArmX, bodyBlend * 0.8);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ, bodyBlend * 0.8);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ, bodyBlend * 0.8);
        squashY = lerp(squashY, preset.squashY, bodyBlend * 0.7);
        squashX = 1 / Math.max(0.88, squashY);
      }
      break;
    }
    case "peek": {
      const peek = Math.sin(p * 1.45);
      eyeOffsetX += peek * 0.024;
      if (bodyBlend > 0) {
        bodyOffsetY = lerp(bodyOffsetY, preset.bodyOffsetY + absSinP * 0.025, bodyBlend);
        bodyTiltX = lerp(bodyTiltX, preset.bodyTiltX, bodyBlend);
        bodyTiltZ = lerp(bodyTiltZ, preset.bodyTiltZ + peek * 0.08, bodyBlend);
        headTiltX = lerp(headTiltX, preset.headTiltX, bodyBlend);
        headTiltZ = lerp(headTiltZ, preset.headTiltZ - peek * 0.12, bodyBlend);
        headRotY = lerp(headRotY, preset.headRotY + peek * 0.34, bodyBlend);
        leftArmX = lerp(leftArmX, preset.leftArmX, bodyBlend * 0.8);
        rightArmX = lerp(rightArmX, preset.rightArmX, bodyBlend * 0.8);
        leftArmZ = lerp(leftArmZ, preset.leftArmZ, bodyBlend * 0.8);
        rightArmZ = lerp(rightArmZ, preset.rightArmZ, bodyBlend * 0.8);
        squashY = lerp(squashY, preset.squashY, bodyBlend * 0.65);
        squashX = 1 / Math.max(0.86, squashY);
      }
      break;
    }
  }

  crownGlow =
    preset.crownGlow >= 0.55 ? Math.max(crownGlow, preset.crownGlow) : Math.min(crownGlow, preset.crownGlow);
  wandGlow =
    preset.wandGlow >= 0.55 ? Math.max(wandGlow, preset.wandGlow) : Math.min(wandGlow, preset.wandGlow);

  return {
    bodyOffsetY,
    bodyTiltX,
    bodyTiltZ,
    bodyRotY,
    squashX,
    squashY,
    headTiltX,
    headTiltZ,
    headRotY,
    leftArmX,
    leftArmZ,
    rightArmX,
    rightArmZ,
    leftLegX,
    rightLegX,
    leftRibbonZ,
    rightRibbonZ,
    crownGlow,
    blinkScale,
    hammerSwing,
    wandGlow,
    mouthOpen,
    leftBrowY,
    rightBrowY,
    leftBrowRotZ,
    rightBrowRotZ,
    eyeScaleX,
    eyeScaleY,
    eyeOffsetX,
    eyeOffsetY,
    mouthRotZ,
    mouthScaleX,
    mouthScaleY,
    mouthCurve,
    noseCrinkle,
    blushBoost,
    emotionCueIntensity,
  };
}
