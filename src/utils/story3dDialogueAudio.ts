import type { ApsaraVoice, BreathLevel, EmotionKey, PresetKey } from "../data/apsaraCatalog";
import type { DramaCue } from "../types/drama";
import {
  DOLL_EMOTION_CATALOG,
  normalizeDollEmotion,
  type DollEmotion,
} from "./roamingDollState.ts";
import { getStory3DCharacterMeta, type Story3DCharacterId } from "./story3dWildlife.ts";
import type { Story3DScene } from "./story3dState.ts";
import {
  resolveCharacterAgeInfo,
  type AgeSpeechStageId,
} from "./story3dAgeDialogue.ts";

export interface DollVoiceHint {
  gender: "female" | "male";
  ageGroup: "child" | "teen" | "adult" | "senior";
  preset: PresetKey;
}

export const DOLL_VOICE_HINTS: Record<Story3DCharacterId, DollVoiceHint> = {
  apsara: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  hanuman: { gender: "male", ageGroup: "adult", preset: "stern_serious" },
  lotus: { gender: "female", ageGroup: "teen", preset: "storyteller" },
  elephant: { gender: "male", ageGroup: "child", preset: "comedic" },
  khmer_woman: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  khmer_man: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  khmer_elder: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  khmer_kid: { gender: "male", ageGroup: "child", preset: "short_reel" },
  khmer_krama_man: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  khmer_grandma: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  khmer_krama_boy: { gender: "male", ageGroup: "child", preset: "short_reel" },
  golden_khmer_boy: { gender: "male", ageGroup: "child", preset: "short_reel" },
  chinese_man: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  chinese_woman: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  chinese_elder: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  chinese_kid: { gender: "male", ageGroup: "child", preset: "short_reel" },
  cn_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  cn_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  khmer_ghost_woman: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  cn_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  cn_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  cn_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  cn_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  cn_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  cn_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  cn_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  cn_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  cn_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  cn_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  cn_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  cn_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  cn_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  cn_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  kh_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  kh_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  kh_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  kh_female_teen_15y: { gender: "female", ageGroup: "teen", preset: "short_reel" },
  kh_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  kh_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  kh_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  kh_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  kh_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  kh_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  kh_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  kh_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  kh_male_teen_15y: { gender: "male", ageGroup: "teen", preset: "short_reel" },
  kh_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  kh_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  kh_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  kh_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  kh_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  japanese_man: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  japanese_woman: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  japanese_elder: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  japanese_kid: { gender: "male", ageGroup: "child", preset: "short_reel" },
  jp_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  jp_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  jp_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  jp_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  jp_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  jp_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  jp_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  jp_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  jp_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  jp_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  jp_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  jp_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  jp_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  jp_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  jp_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  jp_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  japanese_yurei: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  kr_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  kr_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  kr_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  kr_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  kr_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  kr_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  kr_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  kr_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  kr_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  kr_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  kr_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  kr_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  kr_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  kr_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  kr_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  kr_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  indian_man: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  indian_woman: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  indian_elder: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  indian_kid: { gender: "male", ageGroup: "child", preset: "short_reel" },
  in_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  in_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  in_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  in_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  in_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  in_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  in_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  in_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  in_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  in_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  in_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  in_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  in_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  in_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  in_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  in_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  th_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  th_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  th_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  th_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  th_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  th_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  th_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  th_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  th_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  th_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  th_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  th_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  th_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  th_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  th_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  th_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  vn_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  vn_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  vn_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  vn_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  vn_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  vn_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  vn_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  vn_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  vn_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  vn_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  vn_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  vn_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  vn_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  vn_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  vn_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  vn_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  ph_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  ph_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  ph_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  ph_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  ph_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  ph_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  ph_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  ph_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  ph_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  ph_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  ph_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  ph_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  ph_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  ph_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  ph_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  ph_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  my_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  my_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  my_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  my_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  my_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  my_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  my_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  my_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  my_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  my_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  my_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  my_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  my_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  my_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  my_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  my_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  en_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  en_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  en_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  en_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  en_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  en_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  en_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  en_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  en_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  en_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  en_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  en_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  en_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  en_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  en_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  en_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  fr_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  fr_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  fr_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  fr_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  fr_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  fr_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  fr_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  fr_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  fr_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  fr_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  fr_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  fr_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  fr_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  fr_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  fr_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  fr_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  ru_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  ru_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  ru_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  ru_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  ru_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  ru_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  ru_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  ru_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  ru_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  ru_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  ru_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  ru_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  ru_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  ru_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  ru_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  ru_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  us_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  us_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  us_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  us_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  us_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  us_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  us_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  us_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  us_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  us_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  us_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  us_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  us_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  us_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  us_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  us_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  mn_male_baby_8m: { gender: "male", ageGroup: "child", preset: "short_reel" },
  mn_male_boy_5y: { gender: "male", ageGroup: "child", preset: "comedic" },
  mn_male_teen_14y: { gender: "male", ageGroup: "teen", preset: "natural_casual" },
  mn_male_young_23y: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  mn_male_adult_38y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  mn_male_mid_54y: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  mn_male_senior_69y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  mn_male_elder_83y: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  mn_female_baby_8m: { gender: "female", ageGroup: "child", preset: "short_reel" },
  mn_female_girl_5y: { gender: "female", ageGroup: "child", preset: "comedic" },
  mn_female_teen_14y: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  mn_female_young_22y: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  mn_female_adult_38y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  mn_female_mid_54y: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  mn_female_senior_68y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  mn_female_elder_83y: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  wildlife_deer: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  wildlife_elephant: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  wildlife_eagle: { gender: "male", ageGroup: "adult", preset: "stern_serious" },
  wildlife_tiger_cub: { gender: "male", ageGroup: "child", preset: "short_reel" },
  wildlife_monkey: { gender: "male", ageGroup: "child", preset: "comedic" },
  wildlife_tiger: { gender: "male", ageGroup: "adult", preset: "stern_serious" },
  wildlife_crocodile: { gender: "male", ageGroup: "senior", preset: "stern_serious" },
  wildlife_muntjac: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  wildlife_rabbit: { gender: "female", ageGroup: "child", preset: "short_reel" },
  wildlife_wolf: { gender: "male", ageGroup: "adult", preset: "stern_serious" },
  wildlife_bear: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  wildlife_owl: { gender: "male", ageGroup: "senior", preset: "storyteller" },
  wildlife_snake: { gender: "female", ageGroup: "adult", preset: "stern_serious" },
  wildlife_bird_family: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  wildlife_elephant_family: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  wildlife_khmer_kite_boy: { gender: "male", ageGroup: "child", preset: "short_reel" },
  wildlife_khmer_girl_sampeah: { gender: "female", ageGroup: "child", preset: "storyteller" },
  wildlife_grandma_child: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  wildlife_youth_rain: { gender: "male", ageGroup: "teen", preset: "storyteller" },
  wildlife_child_rain: { gender: "male", ageGroup: "child", preset: "storyteller" },
  car_sports_red: { gender: "male", ageGroup: "teen", preset: "short_reel" },
  car_suv_blue: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  car_police: { gender: "male", ageGroup: "adult", preset: "stern_serious" },
  car_firetruck: { gender: "male", ageGroup: "adult", preset: "stern_serious" },
  car_ambulance: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  car_taxi_yellow: { gender: "male", ageGroup: "adult", preset: "comedic" },
  car_vintage_mint: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  car_pickup_orange: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  car_bus_school: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  car_tuktuk_khmer: { gender: "male", ageGroup: "child", preset: "comedic" },
  moto_scooter_mint: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  moto_sport_red: { gender: "male", ageGroup: "teen", preset: "short_reel" },
  bike_city_amber: { gender: "female", ageGroup: "child", preset: "storyteller" },
  boat_khmer_wooden: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  boat_speedboat_blue: { gender: "male", ageGroup: "teen", preset: "short_reel" },
  plane_passenger_white: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  plane_jet_fighter: { gender: "male", ageGroup: "teen", preset: "short_reel" },
  plane_propeller_red: { gender: "male", ageGroup: "adult", preset: "comedic" },
  plane_seaplane_yellow: { gender: "female", ageGroup: "teen", preset: "natural_casual" },
  plane_cargo_green: { gender: "male", ageGroup: "adult", preset: "stern_serious" },
  heli_rescue_red: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  plane_private_gold: { gender: "female", ageGroup: "adult", preset: "storyteller" },
  drone_evtol_cyan: { gender: "female", ageGroup: "teen", preset: "short_reel" },
  balloon_hot_air: { gender: "female", ageGroup: "senior", preset: "storyteller" },
  tank_battle_green: { gender: "male", ageGroup: "adult", preset: "stern_serious" },
  apc_armored_olive: { gender: "male", ageGroup: "adult", preset: "natural_casual" },
  jeep_military_4x4: { gender: "male", ageGroup: "teen", preset: "short_reel" },
  artillery_howitzer: { gender: "male", ageGroup: "senior", preset: "stern_serious" },
  missile_launcher_truck: { gender: "male", ageGroup: "adult", preset: "stern_serious" },
  radar_defense_truck: { gender: "female", ageGroup: "adult", preset: "natural_casual" },
  patrol_gunboat_navy: { gender: "male", ageGroup: "adult", preset: "storyteller" },
  mech_walker_armor: { gender: "male", ageGroup: "teen", preset: "short_reel" },
};

export interface MappedApsaraEmotion {
  emotion: EmotionKey;
  breathLevel: BreathLevel;
}

export function mapDollEmotionToApsara(emotion: DollEmotion): MappedApsaraEmotion {
  const meta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
  return {
    emotion: meta.voiceEmotion as EmotionKey,
    breathLevel: meta.breathLevel as BreathLevel,
  };
}

export interface FamilyDinnerLaughStageProfile {
  stageId: AgeSpeechStageId;
  labelKm: string;
  /** Playback volume multiplier for warm, unhurried family-dinner dialogue (0.66 - 0.88). */
  speechVolume: number;
  /** Relative gain scale for soft chuckle / giggle SFX & breath bursts (0.42 - 0.78). */
  laughGainScale: number;
  /** Relative pitch multiplier for organic age-matched chuckle SFX (0.86 - 1.28). */
  laughPitchMult: number;
  /** Number of gentle airy chuckle pulses ("ha-ha" = 2, "ha-ha-ha" = 3, tiny baby giggles = 4). */
  laughPulses: number;
  /** Duration in seconds for the soft organic laugh breath cue. */
  laughDurationSec: number;
  /** Default ApsaraVox emotion for playful humorous family-dinner moments. */
  emotion: Extract<EmotionKey, "happy_laugh" | "comedic_funny">;
  /** Breath expression level kept soft and natural (never harsh or flat). */
  breathLevel: BreathLevel;
  /** Gentle acoustic server-side volume trim so dinner laughter stays cozy and warm. */
  volAdjust: number;
  /** Concise English acting direction for ApsaraVox / Gemini TTS. */
  directionEn: string;
}

export const FAMILY_DINNER_LAUGH_PROFILES: Readonly<
  Record<AgeSpeechStageId, FamilyDinnerLaughStageProfile>
> = {
  infant_8m: {
    stageId: "infant_8m",
    labelKm: "ទារក ៨ខែ — សើចហិហិស្រទន់គួរឱ្យស្រឡាញ់",
    speechVolume: 0.72,
    laughGainScale: 0.48,
    laughPitchMult: 1.28,
    laughPulses: 4,
    laughDurationSec: 0.2,
    emotion: "happy_laugh",
    breathLevel: "natural",
    volAdjust: 0.86,
    directionEn:
      "Soft cute 8-month-old baby giggle in a warm family comedy moment, tiny innocent airy chuckle",
  },
  child_5y: {
    stageId: "child_5y",
    labelKm: "កុមារ ៥ឆ្នាំ — សើចកំប្លែងស្រាលៗរីករាយ",
    speechVolume: 0.86,
    laughGainScale: 0.72,
    laughPitchMult: 1.18,
    laughPulses: 3,
    laughDurationSec: 0.22,
    emotion: "comedic_funny",
    breathLevel: "natural",
    volAdjust: 0.94,
    directionEn:
      "Playful light 5-year-old child chuckle in a family comedy scene, gentle cheerful comedic giggle",
  },
  teen_14y: {
    stageId: "teen_14y",
    labelKm: "យុវវ័យ ១៤ឆ្នាំ — សើចញ៉ោះស្រទន់",
    speechVolume: 0.84,
    laughGainScale: 0.68,
    laughPitchMult: 1.09,
    laughPulses: 3,
    laughDurationSec: 0.22,
    emotion: "comedic_funny",
    breathLevel: "natural",
    volAdjust: 0.93,
    directionEn:
      "Light witty 14-year-old teen laugh in a warm family comedy scene, soft playful humor",
  },
  young_22_23y: {
    stageId: "young_22_23y",
    labelKm: "យុវជន ២២–២៣ឆ្នាំ — សើចកក់ក្តៅស្រទន់",
    speechVolume: 0.82,
    laughGainScale: 0.64,
    laughPitchMult: 1.02,
    laughPulses: 3,
    laughDurationSec: 0.23,
    emotion: "comedic_funny",
    breathLevel: "natural",
    volAdjust: 0.92,
    directionEn:
      "Warm easygoing young adult chuckle in a cozy Khmer family comedy scene, soft friendly humor",
  },
  adult_38y: {
    stageId: "adult_38y",
    labelKm: "មនុស្សពេញវ័យ ៣៨ឆ្នាំ — សើចស្រទន់កក់ក្តៅ",
    speechVolume: 0.8,
    laughGainScale: 0.58,
    laughPitchMult: 0.97,
    laughPulses: 3,
    laughDurationSec: 0.24,
    emotion: "happy_laugh",
    breathLevel: "natural",
    volAdjust: 0.9,
    directionEn:
      "Warm affectionate parent chuckle in a family comedy scene, calm soft lighthearted humor",
  },
  mid_54y: {
    stageId: "mid_54y",
    labelKm: "វ័យកណ្តាល ៥៤ឆ្នាំ — សើចញញឹមស្រទន់",
    speechVolume: 0.78,
    laughGainScale: 0.54,
    laughPitchMult: 0.93,
    laughPulses: 3,
    laughDurationSec: 0.25,
    emotion: "happy_laugh",
    breathLevel: "natural",
    volAdjust: 0.89,
    directionEn:
      "Gentle good-humored middle-aged Cambodian chuckle in a family comedy scene, warm soothing smile",
  },
  senior_68_69y: {
    stageId: "senior_68_69y",
    labelKm: "វ័យចំណាស់ ៦៨–៦៩ឆ្នាំ — សើចកក់ក្តៅស្រាលៗ",
    speechVolume: 0.74,
    laughGainScale: 0.48,
    laughPitchMult: 0.89,
    laughPulses: 2,
    laughDurationSec: 0.27,
    emotion: "happy_laugh",
    breathLevel: "natural",
    volAdjust: 0.87,
    directionEn:
      "Soft affectionate Cambodian grandparent chuckle in a family comedy scene, mellow gentle humorous warmth",
  },
  elder_83y: {
    stageId: "elder_83y",
    labelKm: "លោកតា-លោកយាយ ៨៣ឆ្នាំ — សើចស្រទន់ផ្អែមល្ហែម",
    speechVolume: 0.68,
    laughGainScale: 0.42,
    laughPitchMult: 0.86,
    laughPulses: 2,
    laughDurationSec: 0.29,
    emotion: "happy_laugh",
    breathLevel: "natural",
    volAdjust: 0.84,
    directionEn:
      "Tender delicate 83-year-old elder soft chuckle in a family comedy scene, gentle unhurried joyful smile",
  },
};

export const FAMILY_COMEDY_LAUGH_PROFILES = FAMILY_DINNER_LAUGH_PROFILES;

const FAMILY_DINNER_TEXT_RE =
  /បាយល្ងាច|តុបាយ|សម្ល|បបរ|ជុំគ្រួសារ|ដាំបាយ|ស្លម្ហូប|អាហារពេលល្ងាច|ស៊ុប|ម្ហូប|ហូបបាយ|ញ៉ាំបាយ|បាយក្តៅ|បាយឆ្ងាញ់|បងប្អូនជុំ|កូនចៅជុំ|ចង្ក្រាន|សម្លម្ជូរ|ប្រហុក|ទឹកត្រី|កញ្ជ្រែងបាយ/;

const HUMOR_LAUGH_TEXT_RE =
  /ហាហា|ហិហិ|អិហិ|ហ៊ឹហ៊ឹ|ហាសហាស|សើច|សំណើច|អស់សំណើច|ញញឹម|កំប្លែង|ញ៉ោះ|កាច់កុង|កំប្លុកកំប្លែង|កំប្លិចកំប្លែង|ចង់សើច|លេងសើច|បង្អាប់|ចុកពោះ|ខំទប់|គួរឱ្យស្រឡាញ់|សប្បាយ|ឆ្ងាញ់|អរគុណណាស់/;

const FAMILY_COMEDY_SCENE_TEXT_RE =
  /ហាហា|ហិហិ|អិហិ|ហ៊ឹហ៊ឹ|ហាសហាស|សើច|សំណើច|អស់សំណើច|កំប្លែង|ញ៉ោះ|កាច់កុង|កំប្លុកកំប្លែង|កំប្លិចកំប្លែង|ចង់សើច|លេងសើច|បង្អាប់|ចុកពោះ|ខំទប់|យំក្លែងក្លាយ|ធ្វើមុខជូរ|រាំឡាំលាវ|ដោះវ៉ែនតា|ប៉ះរលោង|កាបូបលុយ|ចាក់ខ្មោច|ល្បិច|ស្លប្រៃ/;

export function isFamilyDinnerDialogueText(raw: string): boolean {
  if (!raw) return false;
  return FAMILY_DINNER_TEXT_RE.test(raw);
}

export function isHumorousOrLaughDialogueText(raw: string): boolean {
  if (!raw) return false;
  return HUMOR_LAUGH_TEXT_RE.test(raw);
}

export function isFamilyComedyDialogueText(raw: string): boolean {
  if (!raw) return false;
  return FAMILY_COMEDY_SCENE_TEXT_RE.test(raw);
}

export interface ResolvedFamilyDinnerApsaraProfile
  extends FamilyDinnerLaughStageProfile {
  isFamilyDinnerLaugh: boolean;
  isFamilyComedyLaugh: boolean;
  ageYears: number;
  effectiveVolume: number;
}

/**
 * Resolves the gentle, age-calibrated ApsaraVox volume and soft humorous
 * laughter profile for all family comedy scenes (including family dinners,
 * teasing, playful storytelling, and cheerful family laughter) across all 8 Khmer age stages.
 */
export function resolveFamilyComedyApsaraVoiceProfile(params: {
  characterId: Story3DCharacterId | string;
  text?: string;
  emotion?: string;
  isFamilyDinner?: boolean;
  isFamilyComedy?: boolean;
  baseVolume?: number;
}): ResolvedFamilyDinnerApsaraProfile {
  const ageInfo = resolveCharacterAgeInfo(params.characterId);
  const stageProfile = FAMILY_DINNER_LAUGH_PROFILES[ageInfo.stageId];
  const rawText = String(params.text || "");
  const isDinnerContext =
    Boolean(params.isFamilyDinner) || isFamilyDinnerDialogueText(rawText);
  const isExplicitComedyEmotion =
    params.emotion === "happy_laugh" ||
    params.emotion === "comedic_funny" ||
    params.emotion === "playful_amused" ||
    params.emotion === "playful_teasing" ||
    params.emotion === "laugh" ||
    params.emotion === "playful";
  const hasPlayfulEmotion =
    isExplicitComedyEmotion ||
    params.emotion === "happy" ||
    params.emotion === "joy_happy" ||
    params.emotion === "excited" ||
    params.emotion === "love" ||
    params.emotion === "warm";
  const isSeriousOverride =
    params.emotion === "angry" ||
    params.emotion === "angry_intense" ||
    params.emotion === "sad" ||
    params.emotion === "sad_tearful" ||
    params.emotion === "crying_sobbing" ||
    params.emotion === "scared" ||
    params.emotion === "stern" ||
    params.emotion === "stern_firm";

  const isDinnerMatch =
    isDinnerContext &&
    (Boolean(params.isFamilyDinner) ||
      isHumorousOrLaughDialogueText(rawText) ||
      hasPlayfulEmotion);
  const isComedyMatch =
    Boolean(params.isFamilyComedy) ||
    isFamilyComedyDialogueText(rawText) ||
    isExplicitComedyEmotion;

  const isFamilyComedyLaugh = !isSeriousOverride && (isDinnerMatch || isComedyMatch);

  const safeBaseVol = clampDialogueVolume(params.baseVolume, 1);
  const effectiveVolume = isFamilyComedyLaugh
    ? clampDialogueVolume(safeBaseVol * stageProfile.speechVolume, stageProfile.speechVolume)
    : safeBaseVol;

  const chosenEmotion: Extract<EmotionKey, "happy_laugh" | "comedic_funny"> =
    params.emotion === "comedic_funny" ||
    params.emotion === "playful_teasing"
      ? "comedic_funny"
      : params.emotion === "happy_laugh"
        ? "happy_laugh"
        : (isHumorousOrLaughDialogueText(rawText) || isFamilyComedyDialogueText(rawText)) &&
            (ageInfo.stageId === "child_5y" ||
              ageInfo.stageId === "teen_14y" ||
              ageInfo.stageId === "young_22_23y")
          ? "comedic_funny"
          : stageProfile.emotion;

  return {
    ...stageProfile,
    emotion: chosenEmotion,
    isFamilyDinnerLaugh: isFamilyComedyLaugh,
    isFamilyComedyLaugh,
    ageYears: ageInfo.ageYears,
    effectiveVolume,
  };
}

export function resolveFamilyDinnerApsaraVoiceProfile(params: {
  characterId: Story3DCharacterId | string;
  text?: string;
  emotion?: string;
  isFamilyDinner?: boolean;
  isFamilyComedy?: boolean;
  baseVolume?: number;
}): ResolvedFamilyDinnerApsaraProfile {
  return resolveFamilyComedyApsaraVoiceProfile(params);
}

export function pickVoiceIdForDollCharacter(
  characterId: Story3DCharacterId,
  voices: readonly ApsaraVoice[]
): string {
  if (voices.length === 0) return "";
  const hint = DOLL_VOICE_HINTS[characterId] ?? {
    gender: "female",
    ageGroup: "adult",
    preset: "natural_casual",
  };
  const khmerVoices = voices.filter((v) => v.language === "Khmer");
  const pool = khmerVoices.length > 0 ? khmerVoices : voices;

  // 1. Exact gender + ageGroup match
  const exact = pool.find(
    (v) => v.gender === hint.gender && (v.ageGroup ?? "adult") === hint.ageGroup
  );
  if (exact) return exact.id;

  // 2. Same gender match (preferring adult/teen over singer)
  const sameGender = pool.find(
    (v) => v.gender === hint.gender && v.ageGroup !== "singer"
  );
  if (sameGender) return sameGender.id;

  const anyGender = pool.find((v) => v.gender === hint.gender);
  if (anyGender) return anyGender.id;

  // 3. Fallback to first voice in pool
  return pool[0].id;
}

export function resolveSceneSpeakerActor(scene: Story3DScene) {
  return scene.actors.find((a) => a.isSpeaking) ?? scene.actors[0] ?? null;
}

export function resolveSceneVoiceId(
  scene: Story3DScene,
  voices: readonly ApsaraVoice[]
): string {
  if (scene.dialogueVoiceId && voices.some((v) => v.id === scene.dialogueVoiceId)) {
    return scene.dialogueVoiceId;
  }
  const speaker = resolveSceneSpeakerActor(scene);
  if (speaker) {
    return pickVoiceIdForDollCharacter(speaker.characterId, voices);
  }
  return voices[0]?.id ?? "";
}

export interface GeneratedSceneVoiceClip {
  sceneId: string;
  audioDataUrl: string;
  audioBase64?: string;
  durationSec: number;
  engineUsed?: string;
  engineId?: string;
  voiceId: string;
  voiceName: string;
  text: string;
}

export function buildStory3DDialogueCue(
  scene: Story3DScene,
  sceneIndex: number,
  startSec: number,
  voices: readonly ApsaraVoice[],
  existingClip?: GeneratedSceneVoiceClip
): DramaCue {
  const speaker = resolveSceneSpeakerActor(scene);
  const charId: Story3DCharacterId = speaker?.characterId ?? "apsara";
  const charMeta = getStory3DCharacterMeta(charId);
  const hint = DOLL_VOICE_HINTS[charId] ?? {
    gender: "female",
    ageGroup: "adult",
    preset: "natural_casual",
  };
  const mappedEmo = mapDollEmotionToApsara(speaker?.emotion ?? "happy");
  const voiceId = resolveSceneVoiceId(scene, voices);
  const duration = Math.max(1, Number(scene.durationSec) || 5);
  const cleanText = cleanSpokenDialogueText(scene.subtitleText);
  const dinnerProfile = resolveFamilyDinnerApsaraVoiceProfile({
    characterId: charId,
    text: cleanText,
    emotion: mappedEmo.emotion,
    baseVolume: scene.dialogueVolume,
  });
  const isFreshMatch =
    Boolean(existingClip) &&
    cleanSpokenDialogueText(existingClip!.text) === cleanText &&
    (!voiceId || existingClip!.voiceId === voiceId);

  return {
    id: `story3d-cue-${scene.id}`,
    startSec: Number(startSec.toFixed(2)),
    endSec: Number((startSec + duration).toFixed(2)),
    speakerId: `story3d-${charId}`,
    speakerName: charMeta?.nameKm ?? `ឈុត ${sceneIndex + 1}`,
    speakerGender: hint.gender,
    speakerAgeGroup: hint.ageGroup,
    chineseText: cleanText,
    khmerText: cleanText,
    voiceId,
    emotion: dinnerProfile.isFamilyDinnerLaugh ? dinnerProfile.emotion : mappedEmo.emotion,
    breathLevel: dinnerProfile.isFamilyDinnerLaugh
      ? dinnerProfile.breathLevel
      : mappedEmo.breathLevel,
    preset: hint.preset,
    fitToCue: true,
    ...(isFreshMatch && existingClip
      ? {
          dubAudioUrl: existingClip.audioDataUrl,
          dubAudioBase64: existingClip.audioBase64,
          dubDurationSec: existingClip.durationSec,
          dubEngineUsed: existingClip.engineUsed,
        }
      : {}),
  };
}

export function buildDramaCuesFromStory3D(
  scenes: readonly Story3DScene[],
  voices: readonly ApsaraVoice[],
  clipsByScene: Record<string, GeneratedSceneVoiceClip | undefined> = {}
): DramaCue[] {
  const result: DramaCue[] = [];
  let cursorSec = 0;
  for (let i = 0; i < scenes.length; i += 1) {
    const sc = scenes[i];
    const dur = Math.max(1, Number(sc.durationSec) || 5);
    if (cleanSpokenDialogueText(sc.subtitleText).length > 0) {
      result.push(buildStory3DDialogueCue(sc, i, cursorSec, voices, clipsByScene[sc.id]));
    }
    cursorSec += dur;
  }
  return result;
}

export function computeBgmDuckingFactor(
  isDialogueSpeaking: boolean,
  autoDuckEnabled: boolean
): number {
  if (!isDialogueSpeaking || !autoDuckEnabled) return 1;
  return 0.32;
}

export function computeFittedSceneDuration(
  currentDurationSec: number,
  audioDurationSec: number
): number {
  const safeCurrent = Math.max(2, Math.min(15, Number(currentDurationSec) || 5));
  if (!Number.isFinite(audioDurationSec) || audioDurationSec <= 0) return safeCurrent;
  const padded = Math.ceil((audioDurationSec + 0.5) * 2) / 2;
  return Math.max(safeCurrent, Math.min(15, padded));
}

export function clampDialogueVolume(value: unknown, fallback = 1): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, Number(value.toFixed(2))));
}

/**
 * Strips stage directions, scene headers, speaker prefixes, and non-spoken
 * symbols so dialogue/subtitle text stays clean and natural for Khmer/English TTS.
 */
export function cleanSpokenDialogueText(raw: string): string {
  if (!raw) return "";
  let text = raw
    // Remove bracketed stage directions / location annotations and their contents
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/（[^）]*）/g, " ")
    .replace(/【[^】]*】/g, " ")
    // Remove leading scene header tokens (e.g. "Scene 1 - ", "ឈុតទី 1៖ ")
    .replace(/^(?:scene\s*[\d០-៩]+|ឈុតទី?\s*[\d០-៩]+)\s*[-–—:៖：\.]*\s*/i, "")
    // Remove leading short speaker prefix (e.g. "តាសុខ: ", "Veasna: ", "វាសនា៖ ", "**វាសនា：** ")
    .replace(/^[^:៖：\n]{1,28}[:៖：]\s*/, "")
    // Replace ellipsis, dashes, slashes, and decorative/structural symbols with space
    .replace(/\.{2,}|…+/g, " ")
    .replace(/[-–—_#&@^*~`|\\/<>+=•·«»"“”'‘’៖：:;()[\]{}（）【】]+/g, " ")
    // Keep letters (Khmer/Latin/etc.), numbers, whitespace, and minimal natural pauses
    .replace(/[^\p{L}\p{M}\p{N}\s។ៗ?!.,]/gu, " ")
    .replace(/\s+([។?!.,])/g, "$1")
    .replace(/([។?!.,])\1+/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();

  // Strip stray leading punctuation
  text = text.replace(/^[។?!.,\s]+/, "").trim();
  return text;
}

export function hasNonDialogueSymbols(raw: string): boolean {
  if (!raw.trim()) return false;
  return cleanSpokenDialogueText(raw) !== raw.trim().replace(/\s{2,}/g, " ");
}

/**
 * Real-time sanitizer for textarea onChange: removes markdown and non-spoken
 * symbols (such as **, ##, brackets, dashes, etc.) while preserving normal
 * spaces and natural Khmer typing flow.
 */
export function stripDialogueSymbolsLive(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/\([^)]*\)/g, "")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/\{[^}]*\}/g, "")
    .replace(/（[^）]*）/g, "")
    .replace(/【[^】]*】/g, "")
    .replace(/\.{2,}|…+/g, "")
    .replace(/[*#&@~`|\\/<>+=•·«»"“”'‘’៖：:;()[\]{}（）【】_—–-]+/g, "")
    .replace(/[^\p{L}\p{M}\p{N}\s។ៗ?!.,]/gu, "");
}

