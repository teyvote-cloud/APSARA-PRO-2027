import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import {
  DOLL_EMOTION_CATALOG,
  normalizeDollEmotion,
  type DollCharacterId,
  type DollEmotion,
  type DollPose,
  type EmotionCueArchetype,
} from "../utils/roamingDollState";
import { deriveMouthShapeFromScalarOpen } from "../utils/speechViseme";

export interface DollEmotionRig {
  applyEmotionPose: (pose: DollPose, emotion: DollEmotion, timeSec: number) => void;
  dispose: () => void;
}

const BROW_COLOR_BY_ID: Record<DollCharacterId, number> = {
  apsara: 0x1e1622,
  hanuman: 0x0b4635,
  lotus: 0x1b2434,
  elephant: 0x56463d,
  khmer_woman: 0x1b1520,
  khmer_man: 0x1a1518,
  khmer_elder: 0x6c7382,
  khmer_kid: 0x20181a,
  khmer_krama_man: 0x1c1416,
  khmer_grandma: 0x767d8c,
  khmer_krama_boy: 0x221818,
  golden_khmer_boy: 0x2f1f14,
  khmer_ghost_woman: 0x0f171a,
  chinese_man: 0x16121a,
  chinese_woman: 0x1b1220,
  chinese_elder: 0x868d9b,
  chinese_kid: 0x1e1518,
  japanese_man: 0x151821,
  japanese_woman: 0x1b1422,
  japanese_elder: 0x94a3b8,
  japanese_kid: 0x1c1926,
  indian_man: 0x161114,
  indian_woman: 0x160f16,
  indian_elder: 0xa1a8b5,
  indian_kid: 0x17111a,
  cn_male_baby_8m: 0x261c1a,
  cn_male_boy_5y: 0x1e1818,
  cn_male_teen_14y: 0x171418,
  cn_male_young_23y: 0x151317,
  cn_male_adult_38y: 0x1c1a1c,
  cn_male_mid_54y: 0x2f343c,
  cn_male_senior_69y: 0x7e8794,
  cn_male_elder_83y: 0xd1d5db,
  cn_female_baby_8m: 0x261a1a,
  cn_female_girl_5y: 0x1e1618,
  cn_female_teen_14y: 0x181319,
  cn_female_young_22y: 0x17121a,
  cn_female_adult_38y: 0x1b161b,
  cn_female_mid_54y: 0x3b3538,
  cn_female_senior_68y: 0x7d8594,
  cn_female_elder_83y: 0xd8dce3,
  kh_female_baby_8m: 0x201614,
  kh_female_girl_5y: 0x1b1415,
  kh_female_teen_14y: 0x181316,
  kh_female_teen_15y: 0x1a1316,
  kh_female_young_22y: 0x171115,
  kh_female_adult_38y: 0x1d1618,
  kh_female_mid_54y: 0x393132,
  kh_female_senior_68y: 0x7c8492,
  kh_female_elder_83y: 0xd6dbe2,
  kh_male_baby_8m: 0x221714,
  kh_male_boy_5y: 0x1c1515,
  kh_male_teen_14y: 0x161214,
  kh_male_teen_15y: 0x151215,
  kh_male_young_23y: 0x151114,
  kh_male_adult_38y: 0x1b1617,
  kh_male_mid_54y: 0x2c2e33,
  kh_male_senior_69y: 0x7c8492,
  kh_male_elder_83y: 0xd3d8df,
  jp_male_baby_8m: 0x201a22,
  jp_male_boy_5y: 0x1b1820,
  jp_male_teen_14y: 0x16161f,
  jp_male_young_23y: 0x181620,
  jp_male_adult_38y: 0x1b1b22,
  jp_male_mid_54y: 0x2f343c,
  jp_male_senior_69y: 0x8590a0,
  jp_male_elder_83y: 0xd8dee6,
  jp_female_baby_8m: 0x201822,
  jp_female_girl_5y: 0x1c1722,
  jp_female_teen_14y: 0x17141f,
  jp_female_young_22y: 0x1a1522,
  jp_female_adult_38y: 0x1f1920,
  jp_female_mid_54y: 0x3f343c,
  jp_female_senior_68y: 0x8b93a0,
  jp_female_elder_83y: 0xe2e8f0,
  japanese_yurei: 0x111827,
  kr_male_baby_8m: 0x201a22,
  kr_male_boy_5y: 0x1b1820,
  kr_male_teen_14y: 0x16161f,
  kr_male_young_23y: 0x191520,
  kr_male_adult_38y: 0x1a1920,
  kr_male_mid_54y: 0x30333a,
  kr_male_senior_69y: 0x8590a0,
  kr_male_elder_83y: 0xdce2ea,
  kr_female_baby_8m: 0x201822,
  kr_female_girl_5y: 0x1c1722,
  kr_female_teen_14y: 0x17141f,
  kr_female_young_22y: 0x1c1622,
  kr_female_adult_38y: 0x1f1920,
  kr_female_mid_54y: 0x3f343c,
  kr_female_senior_68y: 0x8b93a0,
  kr_female_elder_83y: 0xe2e8f0,
  in_male_baby_8m: 0x1a1314,
  in_male_boy_5y: 0x161113,
  in_male_teen_14y: 0x140f12,
  in_male_young_23y: 0x151114,
  in_male_adult_38y: 0x181316,
  in_male_mid_54y: 0x2c292b,
  in_male_senior_69y: 0x9ca3af,
  in_male_elder_83y: 0xe5e7eb,
  in_female_baby_8m: 0x1a1316,
  in_female_girl_5y: 0x161115,
  in_female_teen_14y: 0x140f14,
  in_female_young_22y: 0x151016,
  in_female_adult_38y: 0x181217,
  in_female_mid_54y: 0x2f282e,
  in_female_senior_68y: 0x94a3b8,
  in_female_elder_83y: 0xe5e7eb,
  th_male_baby_8m: 0x1e1616,
  th_male_boy_5y: 0x1a1314,
  th_male_teen_14y: 0x151214,
  th_male_young_23y: 0x171416,
  th_male_adult_38y: 0x1a1618,
  th_male_mid_54y: 0x302e32,
  th_male_senior_69y: 0x94a3b8,
  th_male_elder_83y: 0xe5e7eb,
  th_female_baby_8m: 0x1e161a,
  th_female_girl_5y: 0x1a1318,
  th_female_teen_14y: 0x161218,
  th_female_young_22y: 0x18131a,
  th_female_adult_38y: 0x1b151a,
  th_female_mid_54y: 0x352e34,
  th_female_senior_68y: 0x94a3b8,
  th_female_elder_83y: 0xe5e7eb,
  vn_male_baby_8m: 0x181316,
  vn_male_boy_5y: 0x161216,
  vn_male_teen_14y: 0x151216,
  vn_male_young_23y: 0x161317,
  vn_male_adult_38y: 0x191518,
  vn_male_mid_54y: 0x302e32,
  vn_male_senior_69y: 0x94a3b8,
  vn_male_elder_83y: 0xe5e7eb,
  vn_female_baby_8m: 0x1b151a,
  vn_female_girl_5y: 0x19141a,
  vn_female_teen_14y: 0x16121a,
  vn_female_young_22y: 0x171219,
  vn_female_adult_38y: 0x1b151a,
  vn_female_mid_54y: 0x352e34,
  vn_female_senior_68y: 0x94a3b8,
  vn_female_elder_83y: 0xe5e7eb,
  ph_male_baby_8m: 0x1a1416,
  ph_male_boy_5y: 0x161215,
  ph_male_teen_14y: 0x141114,
  ph_male_young_23y: 0x161316,
  ph_male_adult_38y: 0x181416,
  ph_male_mid_54y: 0x2e2c30,
  ph_male_senior_69y: 0x94a3b8,
  ph_male_elder_83y: 0xe5e7eb,
  ph_female_baby_8m: 0x1a1417,
  ph_female_girl_5y: 0x181318,
  ph_female_teen_14y: 0x151117,
  ph_female_young_22y: 0x171217,
  ph_female_adult_38y: 0x191418,
  ph_female_mid_54y: 0x332c32,
  ph_female_senior_68y: 0x94a3b8,
  ph_female_elder_83y: 0xe5e7eb,
  my_male_baby_8m: 0x1a1416,
  my_male_boy_5y: 0x161215,
  my_male_teen_14y: 0x141114,
  my_male_young_23y: 0x161316,
  my_male_adult_38y: 0x181416,
  my_male_mid_54y: 0x2e2c30,
  my_male_senior_69y: 0x94a3b8,
  my_male_elder_83y: 0xe5e7eb,
  my_female_baby_8m: 0x1a1417,
  my_female_girl_5y: 0x181318,
  my_female_teen_14y: 0x151117,
  my_female_young_22y: 0x171217,
  my_female_adult_38y: 0x191418,
  my_female_mid_54y: 0x332c32,
  my_female_senior_68y: 0x94a3b8,
  my_female_elder_83y: 0xe5e7eb,
  en_male_baby_8m: 0xc29244,
  en_male_boy_5y: 0x855c32,
  en_male_teen_14y: 0x523722,
  en_male_young_23y: 0x452e20,
  en_male_adult_38y: 0x35271e,
  en_male_mid_54y: 0x4d4a4f,
  en_male_senior_69y: 0x94a3b8,
  en_male_elder_83y: 0xe5e7eb,
  en_female_baby_8m: 0xc99c4e,
  en_female_girl_5y: 0x944b2a,
  en_female_teen_14y: 0x5c3b24,
  en_female_young_22y: 0x7a3d20,
  en_female_adult_38y: 0x452e20,
  en_female_mid_54y: 0x62575e,
  en_female_senior_68y: 0x94a3b8,
  en_female_elder_83y: 0xe5e7eb,
  fr_male_baby_8m: 0xb98942,
  fr_male_boy_5y: 0x5c3c24,
  fr_male_teen_14y: 0x3b2618,
  fr_male_young_23y: 0x35241a,
  fr_male_adult_38y: 0x261d18,
  fr_male_mid_54y: 0x4b484d,
  fr_male_senior_69y: 0x94a3b8,
  fr_male_elder_83y: 0xe5e7eb,
  fr_female_baby_8m: 0xc29248,
  fr_female_girl_5y: 0x6b3e24,
  fr_female_teen_14y: 0x452c1c,
  fr_female_young_22y: 0x5a321e,
  fr_female_adult_38y: 0x352216,
  fr_female_mid_54y: 0x5c4f58,
  fr_female_senior_68y: 0x94a3b8,
  fr_female_elder_83y: 0xe5e7eb,
  ru_male_baby_8m: 0xc2984a,
  ru_male_boy_5y: 0x8a6432,
  ru_male_teen_14y: 0x5c4228,
  ru_male_young_23y: 0x4f3520,
  ru_male_adult_38y: 0x35271e,
  ru_male_mid_54y: 0x4f4c52,
  ru_male_senior_69y: 0x94a3b8,
  ru_male_elder_83y: 0xe5e7eb,
  ru_female_baby_8m: 0xc99c4e,
  ru_female_girl_5y: 0xa67c3b,
  ru_female_teen_14y: 0x64432a,
  ru_female_young_22y: 0x855c32,
  ru_female_adult_38y: 0x4f3520,
  ru_female_mid_54y: 0x62575e,
  ru_female_senior_68y: 0x94a3b8,
  ru_female_elder_83y: 0xe5e7eb,
  us_male_baby_8m: 0xb68444,
  us_male_boy_5y: 0x7c522c,
  us_male_teen_14y: 0x4f3520,
  us_male_young_23y: 0x422a18,
  us_male_adult_38y: 0x33241a,
  us_male_mid_54y: 0x524f54,
  us_male_senior_69y: 0x94a3b8,
  us_male_elder_83y: 0xe5e7eb,
  us_female_baby_8m: 0xc2984a,
  us_female_girl_5y: 0x9e6c32,
  us_female_teen_14y: 0x5e3c22,
  us_female_young_22y: 0x855c32,
  us_female_adult_38y: 0x4a301c,
  us_female_mid_54y: 0x62575e,
  us_female_senior_68y: 0x94a3b8,
  us_female_elder_83y: 0xe5e7eb,
  mn_male_baby_8m: 0x221b18,
  mn_male_boy_5y: 0x1f1916,
  mn_male_teen_14y: 0x1a1514,
  mn_male_young_23y: 0x181312,
  mn_male_adult_38y: 0x241f1e,
  mn_male_mid_54y: 0x4b4c52,
  mn_male_senior_69y: 0x94a3b8,
  mn_male_elder_83y: 0xe5e7eb,
  mn_female_baby_8m: 0x241c18,
  mn_female_girl_5y: 0x201916,
  mn_female_teen_14y: 0x1c1513,
  mn_female_young_22y: 0x1a1412,
  mn_female_adult_38y: 0x28201e,
  mn_female_mid_54y: 0x524f54,
  mn_female_senior_68y: 0x94a3b8,
  mn_female_elder_83y: 0xe5e7eb,
};

const LID_COLOR_BY_ID: Record<DollCharacterId, number> = {
  apsara: 0xf4c2a1,
  hanuman: 0xe6f2ec,
  lotus: 0xf5c9af,
  elephant: 0xcbbcb4,
  khmer_woman: 0xeebc99,
  khmer_man: 0xdd9f77,
  khmer_elder: 0xd8a684,
  khmer_kid: 0xf1bfa0,
  khmer_krama_man: 0xd99b72,
  khmer_grandma: 0xe2b394,
  khmer_krama_boy: 0xeab48e,
  golden_khmer_boy: 0xe5a474,
  khmer_ghost_woman: 0xcbd8cc,
  chinese_man: 0xf0be9b,
  chinese_woman: 0xf5c8ae,
  chinese_elder: 0xe0b08d,
  chinese_kid: 0xf6cfb6,
  japanese_man: 0xf4c7a8,
  japanese_woman: 0xf8d4be,
  japanese_elder: 0xe6b899,
  japanese_kid: 0xfad2bc,
  indian_man: 0xc98c63,
  indian_woman: 0xd4956b,
  indian_elder: 0xb97c54,
  indian_kid: 0xd09268,
  cn_male_baby_8m: 0xf6cfb9,
  cn_male_boy_5y: 0xf1c4a9,
  cn_male_teen_14y: 0xedbda0,
  cn_male_young_23y: 0xebb89c,
  cn_male_adult_38y: 0xe2ac8a,
  cn_male_mid_54y: 0xdca785,
  cn_male_senior_69y: 0xd5a07e,
  cn_male_elder_83y: 0xd09d7f,
  cn_female_baby_8m: 0xfad7c5,
  cn_female_girl_5y: 0xf6cfb8,
  cn_female_teen_14y: 0xf3c6ac,
  cn_female_young_22y: 0xf5c8ae,
  cn_female_adult_38y: 0xefc0a4,
  cn_female_mid_54y: 0xe7b698,
  cn_female_senior_68y: 0xdfae90,
  cn_female_elder_83y: 0xd9a88b,
  kh_female_baby_8m: 0xefbe9c,
  kh_female_girl_5y: 0xeab592,
  kh_female_teen_14y: 0xe6af8a,
  kh_female_teen_15y: 0xe8b28d,
  kh_female_young_22y: 0xeab48e,
  kh_female_adult_38y: 0xdfaa83,
  kh_female_mid_54y: 0xd8a17a,
  kh_female_senior_68y: 0xcf9972,
  kh_female_elder_83y: 0xc9946f,
  kh_male_baby_8m: 0xecba96,
  kh_male_boy_5y: 0xe6b18b,
  kh_male_teen_14y: 0xe2ab84,
  kh_male_teen_15y: 0xe0a982,
  kh_male_young_23y: 0xdfa67e,
  kh_male_adult_38y: 0xd99e75,
  kh_male_mid_54y: 0xd2976f,
  kh_male_senior_69y: 0xca9068,
  kh_male_elder_83y: 0xc48b64,
  jp_male_baby_8m: 0xfad7c5,
  jp_male_boy_5y: 0xf6cfb8,
  jp_male_teen_14y: 0xf2c6aa,
  jp_male_young_23y: 0xf0c1a4,
  jp_male_adult_38y: 0xeab898,
  jp_male_mid_54y: 0xe4b292,
  jp_male_senior_69y: 0xdda98a,
  jp_male_elder_83y: 0xd9a688,
  jp_female_baby_8m: 0xfcdad0,
  jp_female_girl_5y: 0xf8d2c0,
  jp_female_teen_14y: 0xf5cab2,
  jp_female_young_22y: 0xf6cbb4,
  jp_female_adult_38y: 0xf0c2a8,
  jp_female_mid_54y: 0xe9b89c,
  jp_female_senior_68y: 0xe1b094,
  jp_female_elder_83y: 0xdcaa8e,
  japanese_yurei: 0xdbe4f0,
  kr_male_baby_8m: 0xfbdcc9,
  kr_male_boy_5y: 0xf7d2bc,
  kr_male_teen_14y: 0xf4c9ae,
  kr_male_young_23y: 0xf2c4a8,
  kr_male_adult_38y: 0xecba9b,
  kr_male_mid_54y: 0xe6b495,
  kr_male_senior_69y: 0xdfac8c,
  kr_male_elder_83y: 0xdba98b,
  kr_female_baby_8m: 0xfde0d3,
  kr_female_girl_5y: 0xf9d5c4,
  kr_female_teen_14y: 0xf6ccb5,
  kr_female_young_22y: 0xf7cdb7,
  kr_female_adult_38y: 0xf1c4aa,
  kr_female_mid_54y: 0xeab99e,
  kr_female_senior_68y: 0xe2b196,
  kr_female_elder_83y: 0xddab90,
  in_male_baby_8m: 0xdca078,
  in_male_boy_5y: 0xd4966e,
  in_male_teen_14y: 0xcf9168,
  in_male_young_23y: 0xca8b63,
  in_male_adult_38y: 0xc4855d,
  in_male_mid_54y: 0xbd7f58,
  in_male_senior_69y: 0xb67954,
  in_male_elder_83y: 0xb07550,
  in_female_baby_8m: 0xe2a882,
  in_female_girl_5y: 0xd99d76,
  in_female_teen_14y: 0xd4966f,
  in_female_young_22y: 0xd2936c,
  in_female_adult_38y: 0xc98a64,
  in_female_mid_54y: 0xc2835e,
  in_female_senior_68y: 0xbb7d58,
  in_female_elder_83y: 0xb47754,
  th_male_baby_8m: 0xf1c29d,
  th_male_boy_5y: 0xebb890,
  th_male_teen_14y: 0xe6b087,
  th_male_young_23y: 0xe1a980,
  th_male_adult_38y: 0xdca177,
  th_male_mid_54y: 0xd49970,
  th_male_senior_69y: 0xcd926a,
  th_male_elder_83y: 0xc68c65,
  th_female_baby_8m: 0xf4c8a6,
  th_female_girl_5y: 0xefbf98,
  th_female_teen_14y: 0xeab68e,
  th_female_young_22y: 0xe6b088,
  th_female_adult_38y: 0xe0a87e,
  th_female_mid_54y: 0xd89f76,
  th_female_senior_68y: 0xd0976f,
  th_female_elder_83y: 0xc99068,
  vn_male_baby_8m: 0xf4ccb0,
  vn_male_boy_5y: 0xefc2a2,
  vn_male_teen_14y: 0xeaba96,
  vn_male_young_23y: 0xe5b38f,
  vn_male_adult_38y: 0xdfa984,
  vn_male_mid_54y: 0xd7a07c,
  vn_male_senior_69y: 0xd09874,
  vn_male_elder_83y: 0xc8916d,
  vn_female_baby_8m: 0xf7d1b6,
  vn_female_girl_5y: 0xf2c8a9,
  vn_female_teen_14y: 0xeec09f,
  vn_female_young_22y: 0xeab996,
  vn_female_adult_38y: 0xe3af8a,
  vn_female_mid_54y: 0xdba681,
  vn_female_senior_68y: 0xd29c77,
  vn_female_elder_83y: 0xcb9470,
  ph_male_baby_8m: 0xf0c29e,
  ph_male_boy_5y: 0xeab892,
  ph_male_teen_14y: 0xe4b08a,
  ph_male_young_23y: 0xdfa882,
  ph_male_adult_38y: 0xdaa17a,
  ph_male_mid_54y: 0xd29872,
  ph_male_senior_69y: 0xcb906a,
  ph_male_elder_83y: 0xc48964,
  ph_female_baby_8m: 0xf3c7a4,
  ph_female_girl_5y: 0xeebd99,
  ph_female_teen_14y: 0xe8b590,
  ph_female_young_22y: 0xe3ae88,
  ph_female_adult_38y: 0xdca67f,
  ph_female_mid_54y: 0xd59d76,
  ph_female_senior_68y: 0xcd946e,
  ph_female_elder_83y: 0xc58d68,
  my_male_baby_8m: 0xf1c39f,
  my_male_boy_5y: 0xeab993,
  my_male_teen_14y: 0xe4b08a,
  my_male_young_23y: 0xdfa882,
  my_male_adult_38y: 0xdaa17a,
  my_male_mid_54y: 0xd29872,
  my_male_senior_69y: 0xcb906a,
  my_male_elder_83y: 0xc48964,
  my_female_baby_8m: 0xf4c8a5,
  my_female_girl_5y: 0xeebd99,
  my_female_teen_14y: 0xe8b590,
  my_female_young_22y: 0xe3ae88,
  my_female_adult_38y: 0xdca67f,
  my_female_mid_54y: 0xd59d76,
  my_female_senior_68y: 0xcd946e,
  my_female_elder_83y: 0xc58d68,
  en_male_baby_8m: 0xfadac5,
  en_male_boy_5y: 0xf5d1bb,
  en_male_teen_14y: 0xf0cab3,
  en_male_young_23y: 0xedc6ad,
  en_male_adult_38y: 0xe8c0a6,
  en_male_mid_54y: 0xe2b79c,
  en_male_senior_69y: 0xdcaf94,
  en_male_elder_83y: 0xd6a98e,
  en_female_baby_8m: 0xfcdecc,
  en_female_girl_5y: 0xf7d5c0,
  en_female_teen_14y: 0xf2ceb8,
  en_female_young_22y: 0xf0cab2,
  en_female_adult_38y: 0xeac2aa,
  en_female_mid_54y: 0xe4baa1,
  en_female_senior_68y: 0xdeb298,
  en_female_elder_83y: 0xd8ac92,
  fr_male_baby_8m: 0xfadac5,
  fr_male_boy_5y: 0xf5d1bb,
  fr_male_teen_14y: 0xf0cab3,
  fr_male_young_23y: 0xedc6ad,
  fr_male_adult_38y: 0xe8c0a6,
  fr_male_mid_54y: 0xe2b79c,
  fr_male_senior_69y: 0xdcaf94,
  fr_male_elder_83y: 0xd6a98e,
  fr_female_baby_8m: 0xfcdecc,
  fr_female_girl_5y: 0xf7d5c0,
  fr_female_teen_14y: 0xf2ceb8,
  fr_female_young_22y: 0xf0cab2,
  fr_female_adult_38y: 0xeac2aa,
  fr_female_mid_54y: 0xe4baa1,
  fr_female_senior_68y: 0xdeb298,
  fr_female_elder_83y: 0xd8ac92,
  ru_male_baby_8m: 0xfbe0ce,
  ru_male_boy_5y: 0xf7d6c2,
  ru_male_teen_14y: 0xf4d0ba,
  ru_male_young_23y: 0xf1cbb3,
  ru_male_adult_38y: 0xedc6ad,
  ru_male_mid_54y: 0xe7bda4,
  ru_male_senior_69y: 0xe1b59c,
  ru_male_elder_83y: 0xdbae94,
  ru_female_baby_8m: 0xfde2d2,
  ru_female_girl_5y: 0xf9dac6,
  ru_female_teen_14y: 0xf5d2bd,
  ru_female_young_22y: 0xf3ceb8,
  ru_female_adult_38y: 0xeec7b0,
  ru_female_mid_54y: 0xe8bfa7,
  ru_female_senior_68y: 0xe2b79e,
  ru_female_elder_83y: 0xdcb096,
  us_male_baby_8m: 0xfbe0ce,
  us_male_boy_5y: 0xf7d6c2,
  us_male_teen_14y: 0xf3cfb9,
  us_male_young_23y: 0xf0cab2,
  us_male_adult_38y: 0xedc6ad,
  us_male_mid_54y: 0xe7bda4,
  us_male_senior_69y: 0xe1b59c,
  us_male_elder_83y: 0xdbae94,
  us_female_baby_8m: 0xfde2d2,
  us_female_girl_5y: 0xf9dac6,
  us_female_teen_14y: 0xf5d2bd,
  us_female_young_22y: 0xf3ceb8,
  us_female_adult_38y: 0xeec7b0,
  us_female_mid_54y: 0xe8bfa7,
  us_female_senior_68y: 0xe2b79e,
  us_female_elder_83y: 0xdcb096,
  mn_male_baby_8m: 0xf4cfb0,
  mn_male_boy_5y: 0xf0c5a2,
  mn_male_teen_14y: 0xecbe99,
  mn_male_young_23y: 0xe8b690,
  mn_male_adult_38y: 0xe3af88,
  mn_male_mid_54y: 0xdda780,
  mn_male_senior_69y: 0xd69f78,
  mn_male_elder_83y: 0xcf9770,
  mn_female_baby_8m: 0xf6d3b6,
  mn_female_girl_5y: 0xf2c9a8,
  mn_female_teen_14y: 0xeec29f,
  mn_female_young_22y: 0xeaba96,
  mn_female_adult_38y: 0xe5b38d,
  mn_female_mid_54y: 0xdfaa84,
  mn_female_senior_68y: 0xd8a27b,
  mn_female_elder_83y: 0xd19a73,
};

/**
 * Dynamically attaches expressive 3D eyebrows, eyelid droop shades, blush glows,
 * nose-wrinkle accents, and subtle floating 3D emotion signifiers to any
 * ChibiApsaraDollRig so all 11 characters perform lifelike human emotions uniformly.
 */
export function attachDollEmotionRig(
  rig: ChibiApsaraDollRig,
  id: DollCharacterId
): DollEmotionRig {
  // Turnaround sprite characters already have rendered Pixar-quality facial expressions
  if (rig.isSpriteTurnaround) {
    return {
      applyEmotionPose: () => {},
      dispose: () => {},
    };
  }
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const attachedNodes: THREE.Object3D[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Derive exact anchor coordinates dynamically from each doll's existing eye pivots
  const leftEyeBase = rig.leftEyePivot.position.clone();
  const rightEyeBase = rig.rightEyePivot.position.clone();
  const hasSpectacles =
    id === "khmer_elder" ||
    id === "khmer_grandma" ||
    id === "chinese_elder" ||
    id === "japanese_elder" ||
    id === "indian_elder" ||
    id === "kr_male_mid_54y" ||
    id === "kr_male_senior_69y" ||
    id === "kr_male_elder_83y" ||
    id === "kr_female_mid_54y" ||
    id === "kr_female_senior_68y" ||
    id === "kr_female_elder_83y" ||
    id === "in_male_mid_54y" ||
    id === "in_male_senior_69y" ||
    id === "in_male_elder_83y" ||
    id === "in_female_mid_54y" ||
    id === "in_female_senior_68y" ||
    id === "in_female_elder_83y" ||
    id === "th_male_mid_54y" ||
    id === "th_male_senior_69y" ||
    id === "th_male_elder_83y" ||
    id === "th_female_mid_54y" ||
    id === "th_female_senior_68y" ||
    id === "th_female_elder_83y" ||
    id === "vn_male_mid_54y" ||
    id === "vn_male_senior_69y" ||
    id === "vn_male_elder_83y" ||
    id === "vn_female_mid_54y" ||
    id === "vn_female_senior_68y" ||
    id === "vn_female_elder_83y" ||
    id === "ph_male_mid_54y" ||
    id === "ph_male_senior_69y" ||
    id === "ph_male_elder_83y" ||
    id === "ph_female_mid_54y" ||
    id === "ph_female_senior_68y" ||
    id === "ph_female_elder_83y" ||
    id === "my_male_mid_54y" ||
    id === "my_male_senior_69y" ||
    id === "my_male_elder_83y" ||
    id === "my_female_mid_54y" ||
    id === "my_female_senior_68y" ||
    id === "my_female_elder_83y" ||
    id === "en_male_mid_54y" ||
    id === "en_male_senior_69y" ||
    id === "en_male_elder_83y" ||
    id === "en_female_mid_54y" ||
    id === "en_female_senior_68y" ||
    id === "en_female_elder_83y" ||
    id === "fr_male_mid_54y" ||
    id === "fr_male_senior_69y" ||
    id === "fr_male_elder_83y" ||
    id === "fr_female_mid_54y" ||
    id === "fr_female_senior_68y" ||
    id === "fr_female_elder_83y" ||
    id === "ru_male_mid_54y" ||
    id === "ru_male_senior_69y" ||
    id === "ru_male_elder_83y" ||
    id === "ru_female_mid_54y" ||
    id === "ru_female_senior_68y" ||
    id === "ru_female_elder_83y" ||
    id === "us_male_mid_54y" ||
    id === "us_male_senior_69y" ||
    id === "us_male_elder_83y" ||
    id === "us_female_mid_54y" ||
    id === "us_female_senior_68y" ||
    id === "us_female_elder_83y" ||
    id === "mn_male_mid_54y" ||
    id === "mn_male_senior_69y" ||
    id === "mn_male_elder_83y" ||
    id === "mn_female_mid_54y" ||
    id === "mn_female_senior_68y" ||
    id === "mn_female_elder_83y";
  const isElephant = id === "elephant";
  const hasCrown = id === "apsara" || id === "lotus" || id === "hanuman";

  const browOffsetY = hasSpectacles ? 0.148 : isElephant ? 0.134 : 0.128;
  const browOffsetZ = hasSpectacles ? 0.072 : 0.04;
  const browWidth = isElephant ? 0.14 : 0.132;
  const browRadius = hasSpectacles ? 0.026 : 0.023;

  const browMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: BROW_COLOR_BY_ID[id],
      roughness: 0.65,
      metalness: 0.05,
    })
  );
  const browGeo = trackGeo(new THREE.CapsuleGeometry(browRadius, browWidth - browRadius * 2, 4, 8));

  const leftBrowPivot = new THREE.Group();
  leftBrowPivot.position.set(leftEyeBase.x, leftEyeBase.y + browOffsetY, leftEyeBase.z + browOffsetZ);
  const leftBrowMesh = new THREE.Mesh(browGeo, browMat);
  leftBrowMesh.rotation.z = Math.PI / 2;
  leftBrowMesh.scale.set(1, 1, 0.72);
  leftBrowPivot.add(leftBrowMesh);
  rig.headPivot.add(leftBrowPivot);
  attachedNodes.push(leftBrowPivot);

  const rightBrowPivot = new THREE.Group();
  rightBrowPivot.position.set(rightEyeBase.x, rightEyeBase.y + browOffsetY, rightEyeBase.z + browOffsetZ);
  const rightBrowMesh = new THREE.Mesh(browGeo, browMat);
  rightBrowMesh.rotation.z = Math.PI / 2;
  rightBrowMesh.scale.set(1, 1, 0.72);
  rightBrowPivot.add(rightBrowMesh);
  rig.headPivot.add(rightBrowPivot);
  attachedNodes.push(rightBrowPivot);

  // Subtle curved skin-matched upper eyelids for sad/bored/disgust droop
  const lidMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: LID_COLOR_BY_ID[id],
      roughness: 0.78,
      metalness: 0,
      transparent: true,
      opacity: 0.94,
    })
  );
  const lidGeo = trackGeo(new THREE.SphereGeometry(0.088, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48));
  const lashCreaseMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x1a1318 }));
  const lashCreaseGeo = trackGeo(new THREE.BoxGeometry(0.165, 0.014, 0.014));

  const leftLid = new THREE.Mesh(lidGeo, lidMat);
  leftLid.position.set(leftEyeBase.x, leftEyeBase.y + 0.04, leftEyeBase.z + 0.015);
  leftLid.scale.set(1.02, 0.01, 0.45);
  const leftLash = new THREE.Mesh(lashCreaseGeo, lashCreaseMat);
  leftLash.position.set(0, 0.005, 0.082);
  leftLid.add(leftLash);
  leftLid.visible = false;
  rig.headPivot.add(leftLid);
  attachedNodes.push(leftLid);

  const rightLid = new THREE.Mesh(lidGeo, lidMat);
  rightLid.position.set(rightEyeBase.x, rightEyeBase.y + 0.04, rightEyeBase.z + 0.015);
  rightLid.scale.set(1.02, 0.01, 0.45);
  const rightLash = new THREE.Mesh(lashCreaseGeo, lashCreaseMat);
  rightLash.position.set(0, 0.005, 0.082);
  rightLid.add(rightLash);
  rightLid.visible = false;
  rig.headPivot.add(rightLid);
  attachedNodes.push(rightLid);

  // Warm rosy blush glow discs that brighten softly on happy/angry and strongly on shy
  const blushMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xff6b93,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const blushGeo = trackGeo(new THREE.CircleGeometry(0.085, 16));
  const blushY = leftEyeBase.y - 0.115;
  const blushZ = leftEyeBase.z + 0.022;
  const leftBlush = new THREE.Mesh(blushGeo, blushMat);
  leftBlush.position.set(leftEyeBase.x - 0.055, blushY, blushZ);
  leftBlush.rotation.y = -0.35;
  leftBlush.scale.set(1.18, 0.72, 1);
  leftBlush.visible = false;
  rig.headPivot.add(leftBlush);
  attachedNodes.push(leftBlush);

  const rightBlush = new THREE.Mesh(blushGeo, blushMat);
  rightBlush.position.set(rightEyeBase.x + 0.055, blushY, blushZ);
  rightBlush.rotation.y = 0.35;
  rightBlush.scale.set(1.18, 0.72, 1);
  rightBlush.visible = false;
  rig.headPivot.add(rightBlush);
  attachedNodes.push(rightBlush);

  // Crisp nose-bridge crinkle lines (for disgust & angry)
  const crinkleGroup = new THREE.Group();
  crinkleGroup.position.set(0, leftEyeBase.y - 0.02, Math.max(leftEyeBase.z, rightEyeBase.z) + 0.055);
  const crinkleMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x6b2f2a,
      transparent: true,
      opacity: 0.78,
    })
  );
  const crinkleBarGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.012, 0.01));
  const cLeft = new THREE.Mesh(crinkleBarGeo, crinkleMat);
  cLeft.position.set(-0.026, 0, 0);
  cLeft.rotation.z = 0.42;
  const cRight = new THREE.Mesh(crinkleBarGeo, crinkleMat);
  cRight.position.set(0.026, 0, 0);
  cRight.rotation.z = -0.42;
  crinkleGroup.add(cLeft, cRight);
  crinkleGroup.visible = false;
  rig.headPivot.add(crinkleGroup);
  attachedNodes.push(crinkleGroup);

  // Tiny floating 3D emotion signifier anchored gently above head/crown
  const cueRoot = new THREE.Group();
  const cueBaseY = hasCrown ? 1.12 : 0.92;
  cueRoot.position.set(0.32, cueBaseY, 0.24);
  rig.headPivot.add(cueRoot);
  attachedNodes.push(cueRoot);

  // 1. Happy sparkle diamond
  const happyCue = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.095, 0)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047 }))
  );
  happyCue.scale.set(0.9, 1.25, 0.4);
  cueRoot.add(happyCue);

  // 2. Sad teardrop (hugged right beneath outer eye on the cheek)
  const sadCue = new THREE.Group();
  const tearMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const tearBottom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 10, 8)), tearMat);
  const tearTip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.062, 0.11, 10)), tearMat);
  tearTip.position.y = 0.065;
  sadCue.add(tearBottom, tearTip);
  sadCue.position.set(-0.46, hasCrown ? -0.78 : -0.58, 0.22);
  cueRoot.add(sadCue);

  // 3. Angry red vein mark (4 curved bars forming classic comic cross)
  const angryCue = new THREE.Group();
  const angerMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  const angerBarGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.028, 0.02));
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const bar = new THREE.Mesh(angerBarGeo, angerMat);
    bar.position.set(Math.cos(a) * 0.065, Math.sin(a) * 0.065, 0);
    bar.rotation.z = a + Math.PI / 2;
    angryCue.add(bar);
  }
  cueRoot.add(angryCue);

  // 4. Fear sweat drops
  const fearCue = new THREE.Group();
  const sweatMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
  const sweat1 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 8, 8)), sweatMat);
  sweat1.scale.set(0.85, 1.35, 0.7);
  sweat1.position.set(0.05, 0.04, 0);
  const sweat2 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.04, 8, 8)), sweatMat);
  sweat2.scale.set(0.85, 1.35, 0.7);
  sweat2.position.set(-0.07, -0.05, 0);
  fearCue.add(sweat1, sweat2);
  cueRoot.add(fearCue);

  // 5. Surprise amber exclamation mark (!)
  const surpriseCue = new THREE.Group();
  const exclMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
  const exclBar = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.032, 0.13, 4, 8)), exclMat);
  exclBar.position.y = 0.06;
  const exclDot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.038, 8, 8)), exclMat);
  exclDot.position.y = -0.08;
  surpriseCue.add(exclBar, exclDot);
  cueRoot.add(surpriseCue);

  // 6. Disgust lime recoil puff
  const disgustCue = new THREE.Group();
  const disgustMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x84cc16 }));
  const d1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.028, 0.02)), disgustMat);
  d1.rotation.z = 0.45;
  const d2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.028, 0.02)), disgustMat);
  d2.position.set(0.04, -0.07, 0);
  d2.rotation.z = -0.35;
  disgustCue.add(d1, d2);
  cueRoot.add(disgustCue);

  // 7. Shy pink heart / petal
  const shyCue = new THREE.Group();
  const heartMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
  const hLeft = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 8, 8)), heartMat);
  hLeft.position.set(-0.04, 0.025, 0);
  const hRight = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 8, 8)), heartMat);
  hRight.position.set(0.04, 0.025, 0);
  const hPoint = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.078, 0.11, 8)), heartMat);
  hPoint.rotation.z = Math.PI;
  hPoint.position.set(0, -0.03, 0);
  shyCue.add(hLeft, hRight, hPoint);
  cueRoot.add(shyCue);

  // 8. Proud golden crown star
  const proudCue = new THREE.Group();
  const proudMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
  const starA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.04, 0.025)), proudMat);
  const starB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.16, 0.025)), proudMat);
  proudCue.add(starA, starB);
  cueRoot.add(proudCue);

  // 9. Bored violet sigh dots (...)
  const boredCue = new THREE.Group();
  const boredMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xa78bfa }));
  for (let i = -1; i <= 1; i += 1) {
    const dot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036, 8, 8)), boredMat);
    dot.position.set(i * 0.085, i * 0.012, 0);
    boredCue.add(dot);
  }
  cueRoot.add(boredCue);

  // 10. Shock burst (cyan spiked halo)
  const shockCue = new THREE.Group();
  const shockMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x06b6d4 }));
  const shockBarGeo = trackGeo(new THREE.ConeGeometry(0.028, 0.13, 6));
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI * 2) / 6;
    const spike = new THREE.Mesh(shockBarGeo, shockMat);
    spike.position.set(Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0);
    spike.rotation.z = a - Math.PI / 2;
    shockCue.add(spike);
  }
  cueRoot.add(shockCue);

  // 11. Question mark (?)
  const questionCue = new THREE.Group();
  const qMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const qArc = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.06, 0.022, 6, 12, Math.PI * 1.45)), qMat);
  qArc.position.y = 0.06;
  qArc.rotation.z = -0.35;
  const qStem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.036, 0.055, 0.025)), qMat);
  qStem.position.set(0.01, -0.005, 0);
  const qDot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.028, 8, 8)), qMat);
  qDot.position.set(0.01, -0.075, 0);
  questionCue.add(qArc, qStem, qDot);
  cueRoot.add(questionCue);

  // 12. Calm lotus petal ring
  const calmCue = new THREE.Group();
  const calmMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x5eead4 }));
  const petalGeo = trackGeo(new THREE.SphereGeometry(0.048, 8, 8));
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2;
    const p = new THREE.Mesh(petalGeo, calmMat);
    p.scale.set(0.75, 1.35, 0.35);
    p.position.set(Math.cos(a) * 0.055, Math.sin(a) * 0.03, 0);
    p.rotation.z = a;
    calmCue.add(p);
  }
  cueRoot.add(calmCue);

  // 13. Lightning bolt (determined / stressed / impatient)
  const lightningCue = new THREE.Group();
  const boltMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
  const bTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.11, 0.024)), boltMat);
  bTop.position.set(-0.02, 0.04, 0);
  bTop.rotation.z = -0.45;
  const bBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.11, 0.024)), boltMat);
  bBot.position.set(0.02, -0.04, 0);
  bBot.rotation.z = -0.45;
  lightningCue.add(bTop, bBot);
  cueRoot.add(lightningCue);

  // 14. Suspicious / alert eye
  const eyeDoubtCue = new THREE.Group();
  const eyeRingMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
  const eyeRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.068, 0.018, 6, 12)), eyeRingMat);
  eyeRing.scale.set(1.25, 0.72, 1);
  const eyePupil = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.03, 8, 8)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0x1e293b }))
  );
  eyeDoubtCue.add(eyeRing, eyePupil);
  cueRoot.add(eyeDoubtCue);

  // 15. Confident shield
  const shieldCue = new THREE.Group();
  const shieldMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x34d399 }));
  const shBody = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.088, 0)), shieldMat);
  shBody.scale.set(0.85, 1.15, 0.28);
  shieldCue.add(shBody);
  cueRoot.add(shieldCue);

  // 16. Patient clock
  const clockCue = new THREE.Group();
  const clockMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x94a3b8 }));
  const cRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.072, 0.016, 6, 14)), clockMat);
  const cHand1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.016, 0.055, 0.016)), clockMat);
  cHand1.position.y = 0.022;
  const cHand2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.042, 0.016, 0.016)), clockMat);
  cHand2.position.x = 0.016;
  clockCue.add(cRing, cHand1, cHand2);
  cueRoot.add(clockCue);

  // 17. Exhausted Zzz
  const zzzCue = new THREE.Group();
  const zMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x818cf8 }));
  const zBarGeo = trackGeo(new THREE.BoxGeometry(0.068, 0.016, 0.016));
  const z1 = new THREE.Mesh(zBarGeo, zMat);
  z1.position.y = 0.032;
  const z2 = new THREE.Mesh(zBarGeo, zMat);
  z2.rotation.z = 0.78;
  const z3 = new THREE.Mesh(zBarGeo, zMat);
  z3.position.y = -0.032;
  zzzCue.add(z1, z2, z3);
  cueRoot.add(zzzCue);

  // 18. Playful music note
  const noteCue = new THREE.Group();
  const noteMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
  const nHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 8, 8)), noteMat);
  nHead.position.set(-0.02, -0.05, 0);
  const nStem = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.12, 0.02)), noteMat);
  nStem.position.set(0.018, 0.015, 0);
  const nFlag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, 0.024, 0.02)), noteMat);
  nFlag.position.set(0.045, 0.065, 0);
  nFlag.rotation.z = -0.35;
  noteCue.add(nHead, nStem, nFlag);
  cueRoot.add(noteCue);

  // 19. Lonely / hopeless rain cloud
  const cloudCue = new THREE.Group();
  const cloudMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x64748b }));
  const cl1 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.052, 8, 8)), cloudMat);
  cl1.position.set(-0.045, 0.02, 0);
  const cl2 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 8, 8)), cloudMat);
  cl2.position.set(0, 0.042, 0);
  const cl3 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 8, 8)), cloudMat);
  cl3.position.set(0.05, 0.018, 0);
  const drop = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.022, 0.055, 6)), tearMat);
  drop.position.set(0, -0.055, 0);
  cloudCue.add(cl1, cl2, cl3, drop);
  cueRoot.add(cloudCue);

  const cueMap: Record<EmotionCueArchetype, THREE.Object3D> = {
    sparkle: happyCue,
    heart: shyCue,
    star: proudCue,
    tear: sadCue,
    anger_vein: angryCue,
    sweat: fearCue,
    exclamation: surpriseCue,
    shock_burst: shockCue,
    question: questionCue,
    recoil: disgustCue,
    dots: boredCue,
    calm_lotus: calmCue,
    lightning: lightningCue,
    eye_doubt: eyeDoubtCue,
    shield: shieldCue,
    clock: clockCue,
    zzz: zzzCue,
    music_note: noteCue,
    cloud_rain: cloudCue,
  };

  // Capture base mouth position/rotation and construct proportional articulated viseme anatomy
  const mouthBasePos = rig.mouthPivot ? rig.mouthPivot.position.clone() : new THREE.Vector3();
  const mouthBaseRotZ = rig.mouthPivot ? rig.mouthPivot.rotation.z : 0;

  interface BaseMouthArcEntry {
    obj: THREE.Object3D;
    baseScaleY: number;
    baseScaleX: number;
    basePosY: number;
  }
  const baseMouthArcs: BaseMouthArcEntry[] = [];
  let visemeMouthGroup: THREE.Group | null = null;
  let cavityMesh: THREE.Mesh | null = null;
  let upperTeethMesh: THREE.Mesh | null = null;
  let tongueMesh: THREE.Mesh | null = null;
  let lipRimMesh: THREE.Mesh | null = null;
  let cavityBaseX = 0;
  let cavityBaseY = -0.012;
  let cavityBaseZ = 0.002;
  let visemeBaseRadius = 0.052;
  let upperTeethBaseY = 0.022;
  let tongueBaseY = -0.022;
  let tongueMaxDrop = 0.016;

  if (rig.mouthPivot) {
    for (const child of rig.mouthPivot.children) {
      if (child === rig.mouthOpenMesh) continue;
      baseMouthArcs.push({
        obj: child,
        baseScaleX: child.scale.x,
        baseScaleY: child.scale.y,
        basePosY: child.position.y,
      });
    }

    if (rig.mouthOpenMesh) {
      // Infer natural mouth radius from each doll's existing mouthOpenMesh geometry
      rig.mouthOpenMesh.geometry.computeBoundingSphere();
      const rawR = rig.mouthOpenMesh.geometry.boundingSphere?.radius ?? 0.052;
      visemeBaseRadius = Math.max(0.036, Math.min(0.068, rawR));
      cavityBaseX = rig.mouthOpenMesh.position.x;
      cavityBaseY = rig.mouthOpenMesh.position.y;
      cavityBaseZ = Math.max(0.004, rig.mouthOpenMesh.position.z + 0.009);

      visemeMouthGroup = new THREE.Group();
      visemeMouthGroup.position.set(cavityBaseX, cavityBaseY, cavityBaseZ);
      visemeMouthGroup.visible = false;

      // Deep inner oral cavity (dark warm burgundy)
      const cavityMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0x3b0b18,
          depthWrite: true,
        })
      );
      cavityMesh = new THREE.Mesh(
        trackGeo(new THREE.CircleGeometry(visemeBaseRadius, 22)),
        cavityMat
      );
      cavityMesh.renderOrder = 2;
      visemeMouthGroup.add(cavityMesh);

      // Soft ivory upper teeth arch (tucked cleanly inside top lip rim)
      const teethMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfff8ef,
          roughness: 0.32,
          metalness: 0.02,
          emissive: 0x3b3129,
          emissiveIntensity: 0.1,
        })
      );
      const teethShape = new THREE.Shape();
      const tw = visemeBaseRadius * 0.66;
      const th = visemeBaseRadius * 0.3;
      teethShape.moveTo(-tw, 0);
      teethShape.quadraticCurveTo(0, th * 0.52, tw, 0);
      teethShape.lineTo(tw * 0.86, -th);
      teethShape.quadraticCurveTo(0, -th * 1.15, -tw * 0.86, -th);
      teethShape.closePath();
      upperTeethMesh = new THREE.Mesh(
        trackGeo(new THREE.ShapeGeometry(teethShape, 12)),
        teethMat
      );
      upperTeethBaseY = visemeBaseRadius * 0.66;
      upperTeethMesh.position.set(0, upperTeethBaseY, 0.0045);
      upperTeethMesh.renderOrder = 3;
      visemeMouthGroup.add(upperTeethMesh);

      // Warm coral-rose tongue cushion nestled in lower cavity
      const tongueMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd95872,
          roughness: 0.48,
          metalness: 0.0,
          emissive: 0x521224,
          emissiveIntensity: 0.18,
        })
      );
      tongueMesh = new THREE.Mesh(
        trackGeo(new THREE.CircleGeometry(visemeBaseRadius * 0.56, 16, 0, Math.PI * 2)),
        tongueMat
      );
      tongueBaseY = -visemeBaseRadius * 0.46;
      tongueMaxDrop = visemeBaseRadius * 0.16;
      tongueMesh.position.set(0, tongueBaseY, 0.003);
      tongueMesh.scale.set(1.08, 0.66, 1);
      tongueMesh.renderOrder = 3;
      visemeMouthGroup.add(tongueMesh);

      // Outer contoured soft lip ring that purses (O/U), stretches (E/I), or opens (A)
      const lipMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x96344a,
          roughness: 0.4,
          metalness: 0.04,
          emissive: 0x2e0b16,
          emissiveIntensity: 0.14,
        })
      );
      lipRimMesh = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(visemeBaseRadius * 0.96, visemeBaseRadius * 0.13, 10, 26)),
        lipMat
      );
      lipRimMesh.position.set(0, 0, 0.006);
      lipRimMesh.renderOrder = 4;
      visemeMouthGroup.add(lipRimMesh);

      rig.mouthPivot.add(visemeMouthGroup);
      // Hide legacy flat circle permanently while our articulated anatomy handles all open states
      rig.mouthOpenMesh.visible = false;
    }
  }

  const applyEmotionPose = (pose: DollPose, emotion: DollEmotion, timeSec: number): void => {
    const normEmotion = normalizeDollEmotion(emotion);
    const emoMeta = DOLL_EMOTION_CATALOG[normEmotion];
    const cueKind = emoMeta.cueArchetype;

    // 1. Expressive eyebrows
    leftBrowPivot.position.set(
      leftEyeBase.x,
      leftEyeBase.y + browOffsetY + pose.leftBrowY,
      leftEyeBase.z + browOffsetZ
    );
    rightBrowPivot.position.set(
      rightEyeBase.x,
      rightEyeBase.y + browOffsetY + pose.rightBrowY,
      rightEyeBase.z + browOffsetZ
    );
    leftBrowPivot.rotation.z = pose.leftBrowRotZ;
    rightBrowPivot.rotation.z = pose.rightBrowRotZ;

    // 2. Eye shape, widen/squint, gaze shift (layered cleanly with blink!)
    const finalEyeY = Math.max(0.06, pose.blinkScale * pose.eyeScaleY);
    rig.leftEyePivot.scale.set(pose.eyeScaleX, finalEyeY, 1);
    rig.rightEyePivot.scale.set(pose.eyeScaleX, finalEyeY, 1);
    rig.leftEyePivot.position.set(
      leftEyeBase.x + pose.eyeOffsetX,
      leftEyeBase.y + pose.eyeOffsetY,
      leftEyeBase.z
    );
    rig.rightEyePivot.position.set(
      rightEyeBase.x + pose.eyeOffsetX,
      rightEyeBase.y + pose.eyeOffsetY,
      rightEyeBase.z
    );

    // Upper eyelid droop shadow for heavy/weary/sad/angry/suspicious expressions
    const droop = Math.max(0, 1 - pose.eyeScaleY);
    if (droop > 0.14 && pose.blinkScale > 0.2) {
      leftLid.visible = true;
      rightLid.visible = true;
      const lidScaleY = Math.min(1.05, droop * 1.45);
      leftLid.scale.set(1.04, lidScaleY, 0.45);
      rightLid.scale.set(1.04, lidScaleY, 0.45);
      const isDroopSad =
        cueKind === "tear" || cueKind === "cloud_rain" || normEmotion === "guilty" || normEmotion === "regretful";
      const isSlantAngry =
        cueKind === "anger_vein" ||
        normEmotion === "determined" ||
        normEmotion === "stressed" ||
        normEmotion === "jealous_envious";
      leftLid.rotation.z = isDroopSad ? 0.24 : isSlantAngry ? -0.25 : 0;
      rightLid.rotation.z = isDroopSad ? -0.24 : isSlantAngry ? 0.25 : 0;
    } else {
      leftLid.visible = false;
      rightLid.visible = false;
    }

    // 3. Blush glow
    if (pose.blushBoost > 0.05) {
      leftBlush.visible = true;
      rightBlush.visible = true;
      blushMat.opacity = Math.min(0.72, pose.blushBoost * 0.62);
      const blushScale = 0.92 + pose.blushBoost * 0.35;
      leftBlush.scale.set(1.15 * blushScale, 0.68 * blushScale, 1);
      rightBlush.scale.set(1.15 * blushScale, 0.68 * blushScale, 1);
    } else {
      leftBlush.visible = false;
      rightBlush.visible = false;
    }

    // 4. Nose crinkle (disgust / angry / resentful / jealous)
    if (pose.noseCrinkle > 0.12) {
      crinkleGroup.visible = true;
      crinkleMat.opacity = Math.min(0.88, pose.noseCrinkle * 0.85);
      crinkleGroup.position.y = leftEyeBase.y - 0.02 + Math.sin(timeSec * 12) * 0.004;
    } else {
      crinkleGroup.visible = false;
    }

    // 5. Realistic articulated mouth shape keyed to ApsaraVox speech envelope + emotion
    if (rig.mouthPivot) {
      const mShape =
        pose.mouthShape ?? deriveMouthShapeFromScalarOpen(pose.mouthOpen, pose.mouthScaleX);
      const mOpen = Math.max(0, Math.min(1.15, mShape.open));
      const jawOffsetY = -mShape.jawDrop * visemeBaseRadius * 0.34;
      const lipLiftOffsetY = mShape.upperLipLift * visemeBaseRadius * 0.14;

      rig.mouthPivot.position.set(
        mouthBasePos.x,
        mouthBasePos.y + jawOffsetY + lipLiftOffsetY * 0.5,
        mouthBasePos.z + mShape.round * 0.008
      );
      rig.mouthPivot.rotation.z = mouthBaseRotZ + pose.mouthRotZ + mShape.mouthCurveBias * 0.06;

      // Subtle overall scale for closed/pursed expressions vs emotional smile width
      const closedStretchX = pose.mouthScaleX * mShape.width;
      const closedStretchY = pose.mouthScaleY * (1 - mShape.round * 0.25);
      rig.mouthPivot.scale.set(
        Math.max(0.55, Math.min(1.55, closedStretchX)),
        Math.max(0.55, Math.min(1.45, closedStretchY)),
        1
      );

      if (visemeMouthGroup && cavityMesh && upperTeethMesh && tongueMesh && lipRimMesh) {
        const showOpen = mOpen >= 0.06;
        visemeMouthGroup.visible = showOpen;
        if (rig.mouthOpenMesh) rig.mouthOpenMesh.visible = false;

        // Clean handoff: hide resting smile arc completely once the articulated mouth parts open
        // so the dark curve never double-stacks across the rose lip rim during transitions
        const arcVisible = !showOpen;
        const arcSoften = arcVisible ? Math.max(0, 1 - mOpen / 0.06) : 0;
        for (let a = 0; a < baseMouthArcs.length; a += 1) {
          const arc = baseMouthArcs[a];
          arc.obj.visible = arcVisible;
          if (arcVisible) {
            const pursed = mShape.viseme === "closed_mbp" ? 0.52 : 1;
            arc.obj.scale.set(
              arc.baseScaleX,
              Math.max(0.28, arc.baseScaleY * (0.55 + arcSoften * 0.45) * pursed),
              1
            );
            arc.obj.position.y = arc.basePosY + mShape.upperLipLift * 0.008;
          }
        }

        if (showOpen) {
          const openRatio = Math.min(1, mOpen);
          // Rounded O/U narrows horizontally & grows tall; E/I widens & stays shallower; A opens generously
          const rx = Math.max(0.46, Math.min(1.36, 0.96 + (mShape.width - 1) * 1.15 - mShape.round * 0.34));
          const ry = Math.max(0.18, Math.min(1.18, 0.18 + openRatio * (0.76 + mShape.round * 0.22)));

          visemeMouthGroup.scale.set(rx, ry, 1 + mShape.round * 0.18);
          visemeMouthGroup.position.set(
            cavityBaseX,
            cavityBaseY - mShape.jawDrop * visemeBaseRadius * 0.12,
            cavityBaseZ + mShape.round * 0.006
          );

          // Upper teeth sit tucked along the top rim, revealed on A / E / I / F / V
          const teethFactor = mShape.teethShow * Math.min(1, openRatio * 2.4);
          upperTeethMesh.visible = teethFactor > 0.08;
          if (upperTeethMesh.visible) {
            const compensatedTeethY = Math.max(0.25, Math.min(1.0, (0.36 + teethFactor * 0.55) / Math.max(0.45, ry)));
            upperTeethMesh.scale.set(Math.max(0.62, 0.94 - mShape.round * 0.32), compensatedTeethY, 1);
            upperTeethMesh.position.y = upperTeethBaseY + (1 - teethFactor) * visemeBaseRadius * 0.12;
          }

          // Tongue cushion rises softly on open vowels (A, O, soft_open)
          const tongueFactor = mShape.tongueShow * Math.min(1, openRatio * 1.8);
          tongueMesh.visible = tongueFactor > 0.1;
          if (tongueMesh.visible) {
            tongueMesh.scale.set(
              Math.max(0.7, 1.04 - mShape.round * 0.22),
              Math.max(0.32, 0.42 + tongueFactor * 0.42),
              1
            );
            tongueMesh.position.y = tongueBaseY + tongueFactor * tongueMaxDrop;
          }

          // Keep lip rim balanced across stretched/rounded aspect ratios
          lipRimMesh.scale.set(1.0, 1.0, 0.92 + mShape.round * 0.48);
        }
      } else if (rig.mouthOpenMesh) {
        const showOpen = mOpen > 0.07;
        rig.mouthOpenMesh.visible = showOpen;
        if (showOpen) {
          rig.mouthOpenMesh.scale.set(
            pose.mouthScaleX * (0.76 + mOpen * 0.28),
            Math.max(0.22, mOpen * 1.12),
            1
          );
        }
      }
    } else if (rig.trunkPivot && (cueKind === "tear" || cueKind === "cloud_rain" || cueKind === "zzz")) {
      rig.trunkPivot.rotation.x = 0.28;
    } else if (rig.trunkPivot && (cueKind === "exclamation" || cueKind === "shock_burst")) {
      rig.trunkPivot.rotation.x = -0.45;
    } else if (rig.trunkPivot && emoMeta.group === "positive") {
      rig.trunkPivot.rotation.x = -0.22 - Math.abs(Math.sin(timeSec * 4.5)) * 0.22;
    }

    // 6. Floating tiny 3D emotion signifier above head (all 19 cue archetypes)
    for (const key in cueMap) {
      cueMap[key as EmotionCueArchetype].visible = key === cueKind;
    }
    const activeCue = cueMap[cueKind];
    const pulse = 0.88 + 0.16 * Math.sin(timeSec * 5.2);
    const bob = Math.sin(timeSec * 3.1) * 0.045;
    cueRoot.position.y = cueBaseY + bob;
    activeCue.scale.setScalar(pulse * Math.max(0.65, pose.emotionCueIntensity));

    if (cueKind === "anger_vein" || cueKind === "lightning") {
      activeCue.rotation.z = Math.sin(timeSec * 14) * 0.16;
    } else if (cueKind === "star" || cueKind === "sparkle" || cueKind === "calm_lotus" || cueKind === "shield") {
      activeCue.rotation.y = timeSec * 1.6;
    } else if (cueKind === "tear") {
      const tearStart = hasCrown ? -0.78 : -0.58;
      activeCue.position.y = tearStart - ((timeSec * 0.32) % 0.16);
    } else if (cueKind === "exclamation" || cueKind === "shock_burst" || cueKind === "question") {
      activeCue.rotation.z = Math.sin(timeSec * 9) * 0.09;
    } else if (cueKind === "music_note") {
      activeCue.rotation.z = Math.sin(timeSec * 6.5) * 0.14;
    } else if (cueKind === "zzz") {
      activeCue.position.y = ((timeSec * 0.18) % 0.14);
      activeCue.rotation.set(0, 0, 0);
    } else {
      activeCue.rotation.set(0, 0, 0);
    }
  };

  const dispose = (): void => {
    for (const node of attachedNodes) {
      rig.headPivot.remove(node);
    }
    if (rig.mouthPivot && visemeMouthGroup) {
      rig.mouthPivot.remove(visemeMouthGroup);
      rig.mouthPivot.position.copy(mouthBasePos);
      rig.mouthPivot.rotation.z = mouthBaseRotZ;
      for (const arc of baseMouthArcs) {
        arc.obj.visible = true;
        arc.obj.scale.set(arc.baseScaleX, arc.baseScaleY, 1);
        arc.obj.position.y = arc.basePosY;
      }
    }
    for (const g of geometries) {
      g.dispose();
    }
    for (const m of materials) {
      m.dispose();
    }
  };

  return { applyEmotionPose, dispose };
}
