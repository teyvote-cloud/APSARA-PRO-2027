import {
  DOLL_EMOTION_CATALOG,
  type DollEmotion,
} from "./emotionCatalog.ts";
import { DOLL_CHARACTER_IDS } from "./roamingDollState.ts";
import {
  STORY3D_ACTION_CATALOG,
  STORY3D_BACKGROUND_CATALOG,
  STORY3D_LIGHTING_PRESETS,
  type Story3DAction,
  type Story3DActor,
  type Story3DBackgroundId,
  type Story3DCameraPreset,
  type Story3DLightingPresetId,
  type Story3DProject,
  type Story3DScene,
} from "./story3dState.ts";
import type { Story3DCharacterId } from "./story3dWildlife.ts";
import { cleanSpokenDialogueText } from "./story3dDialogueAudio.ts";

export const STORY3D_SAMPLE_CHAPEY_ASSET_PATH =
  "/assets/aistudio/gemini-code-1798215373981_cadbbbe1.json";

export type ScannedStorySourceFormat =
  | "storyboard_json"
  | "story3d_json"
  | "srt"
  | "dialogue_text";

export interface ScannedGestureItem {
  action: Story3DAction;
  labelKm: string;
  cueText: string;
}

export interface ScannedLocationInfo {
  backgroundId: Story3DBackgroundId;
  labelKm: string;
  locationPhrase: string;
  timeOfDayKm: string;
  lightingPresetId: Story3DLightingPresetId;
  cameraPreset: Story3DCameraPreset;
  cameraMovement: string;
  audioCue: string;
}

export interface ScannedCharacterShotState {
  characterKey: string;
  characterName: string;
  matchedCharacterId: Story3DCharacterId;
  emotion: DollEmotion;
  emotionLabelKm: string;
  secondaryEmotions: DollEmotion[];
  action: Story3DAction;
  actionLabelKm: string;
  gestures: ScannedGestureItem[];
  lineText: string;
  isSpeaking: boolean;
  evidenceText: string;
}

export interface ScannedSceneShot {
  id: string;
  shotIndex: number;
  shotId: string;
  titleKm: string;
  durationSec: number;
  dialogueRef: string;
  compiledPrompt: string;
  transitionOut: string;
  location: ScannedLocationInfo;
  participants: ScannedCharacterShotState[];
  speakerCharacterKey: string | null;
  primaryEmotion: DollEmotion;
  primaryEmotionLabelKm: string;
  subtitleText: string;
}

export interface ScannedCharacterSummary {
  key: string;
  displayName: string;
  description: string;
  age: number | null;
  gender: "male" | "female" | "unknown";
  nationalityHint: "khmer" | "chinese" | "japanese" | "korean" | "indian" | "thai" | "vietnamese" | "filipino" | "malaysian" | "english" | "french" | "russian" | "american" | "mongolian" | "unknown";
  matchedCharacterId: Story3DCharacterId;
  appearanceCount: number;
  dominantEmotion: DollEmotion;
  emotions: DollEmotion[];
  gestures: ScannedGestureItem[];
  locations: Story3DBackgroundId[];
  lines: Array<{
    shotIndex: number;
    shotId: string;
    titleKm: string;
    emotion: DollEmotion;
    action: Story3DAction;
    locationId: Story3DBackgroundId;
    text: string;
    isSpeaking: boolean;
  }>;
}

export interface ScannedSceneGroupSummary {
  groupIndex: number;
  titleKm: string;
  locationId: Story3DBackgroundId;
  locationLabelKm: string;
  timeOfDayKm: string;
  characterKeys: string[];
  characterNames: string[];
  characterCount: number;
  dialogueTurnCount: number;
  durationSec: number;
}

export interface ScannedStoryResult {
  storyboardId: string;
  titleKm: string;
  format: ScannedStorySourceFormat;
  aspectRatio?: string;
  resolution?: string;
  fps?: number;
  negativePrompt?: string;
  characters: ScannedCharacterSummary[];
  scenes: ScannedSceneShot[];
  sceneGroups?: ScannedSceneGroupSummary[];
  hasExplicitSceneCasts?: boolean;
  uniqueEmotions: DollEmotion[];
  uniqueLocations: Story3DBackgroundId[];
  totalDurationSec: number;
  warnings: string[];
}

export interface StoryScanBuildOverrides {
  characterMap?: Record<string, Story3DCharacterId>;
  sceneBackgroundMap?: Record<string, Story3DBackgroundId>;
  sceneEmotionMap?: Record<string, DollEmotion>;
  /** Place all detected conversation characters on stage in every scene (3→3, 4→4, etc.). Default: true */
  includeAllCastInScenes?: boolean;
}

const MAX_STAGE_CAST_PER_SCENE = 8;

function resolveListenerEmotion(speakerEmotion: DollEmotion): DollEmotion {
  if (speakerEmotion === "sad" || speakerEmotion === "hopeless") {
    return "sympathetic_compassionate";
  }
  if (speakerEmotion === "joy_happy" || speakerEmotion === "excited" || speakerEmotion === "grateful") {
    return "joy_happy";
  }
  if (speakerEmotion === "angry") {
    return "alert_cautious";
  }
  if (speakerEmotion === "curious") {
    return "curious";
  }
  return "calm_peaceful";
}

function layoutConversationArc(
  count: number,
  index: number,
  speakerIndex: number
): { x: number; z: number; facingYaw: number } {
  if (count <= 1) {
    return { x: 0, z: 0, facingYaw: 0 };
  }
  const positions: Array<{ x: number; z: number }> = [];
  if (count === 2) {
    positions.push({ x: -0.9, z: 0.08 }, { x: 0.9, z: 0.08 });
  } else if (count === 3) {
    positions.push({ x: -1.32, z: 0.28 }, { x: 0, z: -0.36 }, { x: 1.32, z: 0.28 });
  } else if (count === 4) {
    positions.push(
      { x: -1.72, z: 0.36 },
      { x: -0.58, z: -0.36 },
      { x: 0.58, z: -0.36 },
      { x: 1.72, z: 0.36 }
    );
  } else {
    const rx = Math.min(2.9, 1.35 + count * 0.26);
    const rz = 0.72;
    for (let i = 0; i < count; i += 1) {
      const t = i / Math.max(1, count - 1);
      const angle = Math.PI * (0.14 + t * 0.72); // smooth semi-circle open to camera
      positions.push({
        x: Number((-Math.cos(angle) * rx).toFixed(2)),
        z: Number((Math.sin(angle) * -rz + 0.32).toFixed(2)),
      });
    }
  }
  const me = positions[index] ?? { x: 0, z: 0 };
  const target =
    index === speakerIndex
      ? { x: 0, z: 0.6 }
      : positions[speakerIndex] ?? { x: 0, z: 0 };
  const rawYaw = Math.atan2(target.x - me.x, target.z - me.z);
  const clampedYaw = Math.max(-1.25, Math.min(1.25, Number(rawYaw.toFixed(2))));
  return { x: me.x, z: me.z, facingYaw: clampedYaw };
}

const VALID_DOLL_SET = new Set<string>(DOLL_CHARACTER_IDS);

function cleanText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function slugifyKey(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}_]+/gu, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned || fallback;
}

function khmerDigitsToAscii(text: string): string {
  const khmerZero = 0x17e0;
  return text.replace(/[\u17E0-\u17E9]/g, (ch) =>
    String(ch.charCodeAt(0) - khmerZero)
  );
}

function parseAgeFromText(text: string): number | null {
  const lower = khmerDigitsToAscii(text).toLowerCase();
  const explicitMatch =
    lower.match(/(?:អាយុ|age)\s*[:៖：]?\s*(\d{1,3})/i) ??
    lower.match(/\b(\d{1,2})\s*(?:yo|y\/o|years?\s*old|yrs?|ឆ្នាំ)\b/) ??
    lower.match(/,\s*(\d{1,2})\s*,/) ??
    lower.match(/\bin\s+(?:his|her|their)\s+(late|mid|early)?\s*(\d{2})s\b/);
  if (explicitMatch) {
    if (explicitMatch[2]) {
      const base = Number.parseInt(explicitMatch[2], 10);
      const mod = explicitMatch[1] === "late" ? 8 : explicitMatch[1] === "early" ? 2 : 5;
      return base + mod;
    }
    const parsed = Number.parseInt(explicitMatch[1], 10);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 110) return parsed;
  }
  if (/\b(baby|infant|ទារក)\b/i.test(lower)) return 1;
  if (/\b(child|kid|boy|girl|ក្មេង|កុមារ)\b/i.test(lower)) return 6;
  if (/\b(teen|teenager|student|យុវវ័យ|សិស្ស)\b/i.test(lower)) return 14;
  if (/\b(grandfather|grandpa|grandmother|grandma|elder|elderly|តា|យាយ|ព្រឹទ្ធាចារ្យ)\b/i.test(lower)) {
    return 68;
  }
  if (/\b(aunt|uncle|មីង|ពូ)\b/i.test(lower)) return 52;
  if (/\b(young man|young woman|យុវជន|នារីវ័យក្មេង)\b/i.test(lower)) return 24;
  return null;
}

function detectGender(text: string, key = ""): "male" | "female" | "unknown" {
  const hay = `${key} ${text}`.toLowerCase();
  if (
    /\b(woman|female|aunt|grandma|grandmother|mother|mom|girl|sister|lady|wife|bride|queen|princess)\b/.test(
      hay
    ) ||
    /(^|_)(ming|sokha|srey|yey|yeay|mei|yuki|priya)(_|$)/.test(hay) ||
    /(ស្រី|មីង|យាយ|ម៉ាក់|ម្ដាយ|នារី|កញ្ញា|បងស្រី|ប្អូនស្រី|អ្នកមីង)/.test(hay)
  ) {
    return "female";
  }
  if (
    /\b(man|male|uncle|grandpa|grandfather|father|dad|boy|brother|husband|king|prince|gentleman)\b/.test(
      hay
    ) ||
    /(^|_)(ta|sok|pou|veasna|dara|proh|bopha_dad)(_|$)/.test(hay) ||
    /(ប្រុស|តា|ពូ|ប៉ា|ឪពុក|បុរស|បងប្រុស|ប្អូនប្រុស|លោកតា|អ៊ំប្រុស)/.test(hay)
  ) {
    return "male";
  }
  return "unknown";
}

function detectNationality(
  text: string
): "khmer" | "chinese" | "japanese" | "korean" | "indian" | "thai" | "vietnamese" | "filipino" | "malaysian" | "english" | "french" | "russian" | "american" | "mongolian" | "unknown" {
  const lower = text.toLowerCase();
  if (/(cambod|khmer|angkor|chapey|krama|ខ្មែរ|កម្ពុជា|អង្គរ)/.test(lower)) return "khmer";
  if (/(chin|beijing|shanghai|ចិន)/.test(lower)) return "chinese";
  if (/(japan|tokyo|kyoto|kimono|ជប៉ុន)/.test(lower)) return "japanese";
  if (/(korea|seoul|busan|hanbok|harabeoji|halmeoni|កូរ៉េ)/.test(lower)) return "korean";
  if (/(india|saree|sari|kurta|dhoti|lehenga|hindi|dadaji|dadiji|ឥណ្ឌា|ឥណ្ណា)/.test(lower)) return "indian";
  if (/(thai|thailand|bangkok|siam|chut\s*thai|sabai|khun\s*pu|khun\s*ya|ថៃ)/.test(lower)) return "thai";
  if (/(vietnam|vietnamese|hanoi|saigon|ao\s*dai|non\s*la|khan\s*dong|ong\s*noi|ba\s*noi|វៀតណាម)/.test(lower)) return "vietnamese";
  if (/(filipino|philippines|philippine|pinoy|manila|barong|terno|\blolo\b|\blola\b|ហ្វីលីពីន)/.test(lower)) return "filipino";
  if (/(malay|malaysia|malaysian|kuala\s*lumpur|baju\s*melayu|baju\s*kurung|kebaya|songkok|kopiah|tudung|datuk|nenek|ម៉ាឡេស៊ី)/.test(lower)) return "malaysian";
  if (/(english|british|britain|england|london|bowler|savile|tweed|tudor|arthur|eleanor|អង់គ្លេស)/.test(lower)) return "english";
  if (/(french|france|paris|parisian|beret|mariniere|breton|eiffel|croissant|montmartre|henri|colette|បារាំង)/.test(lower)) return "french";
  if (/(russian|russia|moscow|ushanka|matryoshka|kokoshnik|sarafan|kosovorotka|babushka|platok|nikolai|tatiana|រុស្ស៊ី)/.test(lower)) return "russian";
  if (/(american|america|\busa\b|new\s*york|washington|texas|varsity|baseball|flannel|cowboy|rancher|quilt|walter|dorothy|អាមេរិក)/.test(lower)) return "american";
  if (/(mongolian|mongolia|ulaanbaatar|deel|loovuuz|malgai|ulzii|\bger\b|steppe|batbold|altangerel|ម៉ុងគោល)/.test(lower)) return "mongolian";
  return "khmer";
}

function matchCharacterId(
  key: string,
  displayName: string,
  description: string
): Story3DCharacterId {
  if (VALID_DOLL_SET.has(key)) return key as Story3DCharacterId;
  const hay = `${key} ${displayName} ${description}`.toLowerCase();

  if (/(apsara|អប្សរា)/.test(hay)) return "apsara";
  if (/(hanuman|ហនុមាន)/.test(hay)) return "hanuman";
  if (/(ghost|ខ្មោច)/.test(hay)) return "khmer_ghost_woman";
  if (/(yurei|ខ្មោចជប៉ុន)/.test(hay)) return "japanese_yurei";

  const age = parseAgeFromText(`${key} ${displayName} ${description}`);
  const gender = detectGender(`${displayName} ${description}`, key);
  const nat = detectNationality(`${key} ${displayName} ${description}`);

  if (nat === "chinese") {
    if (age !== null && age <= 2) return gender === "female" ? "cn_female_baby_8m" : "cn_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "cn_female_girl_5y" : "cn_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "cn_female_teen_14y" : "cn_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "cn_female_young_22y" : "cn_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "cn_female_adult_38y" : "cn_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "cn_female_mid_54y" : "cn_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "cn_female_senior_68y" : "cn_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "cn_female_elder_83y" : "cn_male_elder_83y";
    return gender === "female" ? "chinese_woman" : "chinese_man";
  }

  if (nat === "japanese") {
    if (age !== null && age <= 2) return gender === "female" ? "jp_female_baby_8m" : "jp_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "jp_female_girl_5y" : "jp_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "jp_female_teen_14y" : "jp_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "jp_female_young_22y" : "jp_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "jp_female_adult_38y" : "jp_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "jp_female_mid_54y" : "jp_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "jp_female_senior_68y" : "jp_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "jp_female_elder_83y" : "jp_male_elder_83y";
    return gender === "female" ? "japanese_woman" : "japanese_man";
  }

  if (nat === "korean") {
    if (age !== null && age <= 2) return gender === "female" ? "kr_female_baby_8m" : "kr_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "kr_female_girl_5y" : "kr_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "kr_female_teen_14y" : "kr_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "kr_female_young_22y" : "kr_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "kr_female_adult_38y" : "kr_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "kr_female_mid_54y" : "kr_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "kr_female_senior_68y" : "kr_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "kr_female_elder_83y" : "kr_male_elder_83y";
    return gender === "female" ? "kr_female_young_22y" : "kr_male_young_23y";
  }

  if (nat === "indian") {
    if (age !== null && age <= 2) return gender === "female" ? "in_female_baby_8m" : "in_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "in_female_girl_5y" : "in_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "in_female_teen_14y" : "in_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "in_female_young_22y" : "in_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "in_female_adult_38y" : "in_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "in_female_mid_54y" : "in_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "in_female_senior_68y" : "in_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "in_female_elder_83y" : "in_male_elder_83y";
    return gender === "female" ? "indian_woman" : "indian_man";
  }

  if (nat === "thai") {
    if (age !== null && age <= 2) return gender === "female" ? "th_female_baby_8m" : "th_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "th_female_girl_5y" : "th_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "th_female_teen_14y" : "th_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "th_female_young_22y" : "th_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "th_female_adult_38y" : "th_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "th_female_mid_54y" : "th_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "th_female_senior_68y" : "th_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "th_female_elder_83y" : "th_male_elder_83y";
    return gender === "female" ? "th_female_young_22y" : "th_male_young_23y";
  }

  if (nat === "vietnamese") {
    if (age !== null && age <= 2) return gender === "female" ? "vn_female_baby_8m" : "vn_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "vn_female_girl_5y" : "vn_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "vn_female_teen_14y" : "vn_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "vn_female_young_22y" : "vn_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "vn_female_adult_38y" : "vn_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "vn_female_mid_54y" : "vn_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "vn_female_senior_68y" : "vn_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "vn_female_elder_83y" : "vn_male_elder_83y";
    return gender === "female" ? "vn_female_young_22y" : "vn_male_young_23y";
  }

  if (nat === "filipino") {
    if (age !== null && age <= 2) return gender === "female" ? "ph_female_baby_8m" : "ph_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "ph_female_girl_5y" : "ph_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "ph_female_teen_14y" : "ph_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "ph_female_young_22y" : "ph_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "ph_female_adult_38y" : "ph_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "ph_female_mid_54y" : "ph_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "ph_female_senior_68y" : "ph_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "ph_female_elder_83y" : "ph_male_elder_83y";
    return gender === "female" ? "ph_female_young_22y" : "ph_male_young_23y";
  }

  if (nat === "malaysian") {
    if (age !== null && age <= 2) return gender === "female" ? "my_female_baby_8m" : "my_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "my_female_girl_5y" : "my_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "my_female_teen_14y" : "my_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "my_female_young_22y" : "my_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "my_female_adult_38y" : "my_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "my_female_mid_54y" : "my_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "my_female_senior_68y" : "my_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "my_female_elder_83y" : "my_male_elder_83y";
    return gender === "female" ? "my_female_young_22y" : "my_male_young_23y";
  }

  if (nat === "english") {
    if (age !== null && age <= 2) return gender === "female" ? "en_female_baby_8m" : "en_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "en_female_girl_5y" : "en_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "en_female_teen_14y" : "en_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "en_female_young_22y" : "en_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "en_female_adult_38y" : "en_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "en_female_mid_54y" : "en_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "en_female_senior_68y" : "en_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "en_female_elder_83y" : "en_male_elder_83y";
    return gender === "female" ? "en_female_young_22y" : "en_male_young_23y";
  }

  if (nat === "french") {
    if (age !== null && age <= 2) return gender === "female" ? "fr_female_baby_8m" : "fr_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "fr_female_girl_5y" : "fr_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "fr_female_teen_14y" : "fr_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "fr_female_young_22y" : "fr_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "fr_female_adult_38y" : "fr_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "fr_female_mid_54y" : "fr_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "fr_female_senior_68y" : "fr_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "fr_female_elder_83y" : "fr_male_elder_83y";
    return gender === "female" ? "fr_female_young_22y" : "fr_male_young_23y";
  }

  if (nat === "russian") {
    if (age !== null && age <= 2) return gender === "female" ? "ru_female_baby_8m" : "ru_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "ru_female_girl_5y" : "ru_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "ru_female_teen_14y" : "ru_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "ru_female_young_22y" : "ru_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "ru_female_adult_38y" : "ru_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "ru_female_mid_54y" : "ru_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "ru_female_senior_68y" : "ru_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "ru_female_elder_83y" : "ru_male_elder_83y";
    return gender === "female" ? "ru_female_young_22y" : "ru_male_young_23y";
  }

  if (nat === "american") {
    if (age !== null && age <= 2) return gender === "female" ? "us_female_baby_8m" : "us_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "us_female_girl_5y" : "us_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "us_female_teen_14y" : "us_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "us_female_young_22y" : "us_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "us_female_adult_38y" : "us_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "us_female_mid_54y" : "us_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "us_female_senior_68y" : "us_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "us_female_elder_83y" : "us_male_elder_83y";
    return gender === "female" ? "us_female_young_22y" : "us_male_young_23y";
  }

  if (nat === "mongolian") {
    if (age !== null && age <= 2) return gender === "female" ? "mn_female_baby_8m" : "mn_male_baby_8m";
    if (age !== null && age <= 10) return gender === "female" ? "mn_female_girl_5y" : "mn_male_boy_5y";
    if (age !== null && age <= 17) return gender === "female" ? "mn_female_teen_14y" : "mn_male_teen_14y";
    if (age !== null && age <= 30) return gender === "female" ? "mn_female_young_22y" : "mn_male_young_23y";
    if (age !== null && age <= 45) return gender === "female" ? "mn_female_adult_38y" : "mn_male_adult_38y";
    if (age !== null && age <= 60) return gender === "female" ? "mn_female_mid_54y" : "mn_male_mid_54y";
    if (age !== null && age <= 75) return gender === "female" ? "mn_female_senior_68y" : "mn_male_senior_69y";
    if (age !== null && age > 75) return gender === "female" ? "mn_female_elder_83y" : "mn_male_elder_83y";
    return gender === "female" ? "mn_female_young_22y" : "mn_male_young_23y";
  }

  // Default: Khmer 3D life-stage catalog
  if (age !== null && age <= 2) return gender === "female" ? "kh_female_baby_8m" : "kh_male_baby_8m";
  if (age !== null && age <= 10) return gender === "female" ? "kh_female_girl_5y" : "kh_male_boy_5y";
  if (age === 15) return gender === "female" ? "kh_female_teen_15y" : "kh_male_teen_15y";
  if (age !== null && age <= 17) return gender === "female" ? "kh_female_teen_14y" : "kh_male_teen_14y";
  if (age !== null && age <= 30) return gender === "female" ? "kh_female_young_22y" : "kh_male_young_23y";
  if (age !== null && age <= 45) return gender === "female" ? "kh_female_adult_38y" : "kh_male_adult_38y";
  if (age !== null && age <= 60) return gender === "female" ? "kh_female_mid_54y" : "kh_male_mid_54y";
  if (age !== null && age <= 75) return gender === "female" ? "kh_female_senior_68y" : "kh_male_senior_69y";
  if (age !== null && age > 75) return gender === "female" ? "kh_female_elder_83y" : "kh_male_elder_83y";

  if (/(grandma|យាយ)/.test(hay)) return "khmer_grandma";
  if (/(elder|grandpa|grandfather|តា)/.test(hay)) return "kh_male_senior_69y";
  if (/(krama|ក្រមា)/.test(hay)) return "khmer_krama_man";
  if (gender === "female") return "khmer_woman";
  return "khmer_man";
}

function buildHumanDisplayName(key: string, description: string, dialogueRefHint = ""): string {
  // Prefer Khmer name if found in dialogueRef (e.g. "Scene 1 - វាសនា & មីងសុខា")
  const normalizedKey = key.toLowerCase();
  const knownMap: Record<string, string> = {
    ta_sok: "តាសុខ",
    ming_sokha: "មីងសុខា",
    veasna: "វាសនា",
  };
  if (knownMap[normalizedKey]) return knownMap[normalizedKey];

  const khmerNameFromRef = dialogueRefHint.match(/[\u1780-\u17FF]+(?:\s+[\u1780-\u17FF]+)?/);
  if (khmerNameFromRef && normalizedKey.length <= 2) return khmerNameFromRef[0];

  if (description && /[\u1780-\u17FF]/.test(key)) return key;

  return key
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

const EMOTION_RULES: ReadonlyArray<{ emotion: DollEmotion; weight: number; pattern: RegExp }> = [
  {
    emotion: "grateful",
    weight: 4,
    pattern: /(grateful|thankful|appreciat|ដឹងគុណ|អរគុណ|សងគុណ)/i,
  },
  {
    emotion: "sympathetic_compassionate",
    weight: 4,
    pattern: /(sympathetic|compassion|empathetic|gentle nod|tender|អាណិត|យល់ចិត្ត|សន្តោស|មេត្តា)/i,
  },
  {
    emotion: "nostalgic",
    weight: 3.5,
    pattern: /(nostalg|old village|old house|old memory|remember|រំលឹក|អតីតកាល|ផ្ទះចាស់|នឹក|ស្រណោះ)/i,
  },
  {
    emotion: "joy_happy",
    weight: 3,
    pattern: /(warm smile|slight smile|smiling|happy|joy|laugh|cheer|delight|ញញឹម|សប្បាយ|រីករាយ|សើច)/i,
  },
  {
    emotion: "calm_peaceful",
    weight: 2.5,
    pattern: /(calm|peaceful|quiet|gentle|soft evening|unhurried|carefully|ស្ងប់|ស្រួលចិត្ត|ទន់ភ្លន់|ធូរស្បើយ)/i,
  },
  {
    emotion: "loving_affectionate",
    weight: 3.5,
    pattern: /(warm expression|affection|love|fond|warmth|ស្រឡាញ់|កក់ក្ដៅ|ថ្នាក់ថ្នម)/i,
  },
  {
    emotion: "sad",
    weight: 3.5,
    pattern: /(sad|cry|tears|weep|grief|sorrow|heartbreak|កើតទុក្ខ|សោក|យំ|ទឹកភ្នែក|ពិបាកចិត្ត)/i,
  },
  {
    emotion: "angry",
    weight: 4,
    pattern: /(angry|furious|shout|yell|argue|fight|rage|ខឹង|ឈ្លោះ|ស្រែក|ក្រោធ)/i,
  },
  {
    emotion: "scared_fearful",
    weight: 3.8,
    pattern: /(scared|fear|afraid|terrified|tremble|panic|ភ័យ|ខ្លាច|ញ័រ|តក់ស្លុត)/i,
  },
  {
    emotion: "surprised",
    weight: 3.5,
    pattern: /(surprised|shocked|amazed|gasp|astonish|ភ្ញាក់ផ្អើល|តក់ស្លុត|អស្ចារ្យ)/i,
  },
  {
    emotion: "anxious_worried",
    weight: 3.2,
    pattern: /(worr|anxious|nervous|uneasy|concern|បារម្ភ|អន្ទះសារ|ភ័យព្រួយ)/i,
  },
  {
    emotion: "exhausted_tired",
    weight: 3.2,
    pattern: /(tired|exhaust|fatigue|weary|sleepy|ហត់|នឿយ|ងងុយ|អស់កម្លាំង)/i,
  },
  {
    emotion: "curious",
    weight: 3,
    pattern: /(curious|eyes locked|observ|watching closely|wonder|notebook|ឆ្ងល់|ចង់ដឹង|សង្កេត)/i,
  },
  {
    emotion: "hopeful",
    weight: 3,
    pattern: /(hopeful|bright future|optimist|dream|សង្ឃឹម|ជឿជាក់)/i,
  },
  {
    emotion: "proud",
    weight: 3.2,
    pattern: /(proud|honor|dignity|accomplish|មោទន|ថ្លៃថ្នូរ)/i,
  },
  {
    emotion: "shy_bashful",
    weight: 3.2,
    pattern: /(shy|bashful|blush|embarrass|អៀន|ខ្មាស)/i,
  },
  {
    emotion: "chatting_ramblings",
    weight: 1.8,
    pattern: /(speaking|talking|telling|gesturing naturally|convers|និយាយ|ជជែក|ប្រាប់|សន្ទនា)/i,
  },
];

function detectEmotions(text: string): {
  primary: DollEmotion;
  secondary: DollEmotion[];
} {
  const scored: Array<{ emotion: DollEmotion; score: number }> = [];
  for (const rule of EMOTION_RULES) {
    if (rule.pattern.test(text)) {
      scored.push({ emotion: rule.emotion, score: rule.weight });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  if (scored.length === 0) {
    return { primary: "calm_peaceful", secondary: [] };
  }
  const unique = Array.from(new Set(scored.map((s) => s.emotion)));
  return {
    primary: unique[0],
    secondary: unique.slice(1, 3),
  };
}

const GESTURE_RULES: ReadonlyArray<{
  action: Story3DAction;
  labelKm: string;
  cueFallback: string;
  pattern: RegExp;
}> = [
  {
    action: "walk_center",
    labelKm: "ដើរចូល",
    cueFallback: "ដើរចូលមក",
    pattern: /(approaching|walking|walk|footsteps|stroll|coming in|ដើរ|ចូលមក|ចាកចេញ)/i,
  },
  {
    action: "talk",
    labelKm: "លើកដៃនិយាយ",
    cueFallback: "និយាយដោយកាយវិកា",
    pattern: /(leaning forward|gesturing|speaking|talking|explaining|chatting|លើកដៃនិយាយ|និយាយ|សន្ទនា|ជជែក)/i,
  },
  {
    action: "nurture_care",
    labelKm: "ថែទាំ / ដួសម្ហូប / ដាក់តែ",
    cueFallback: "បម្រើដោយក្ដីស្រឡាញ់",
    pattern: /(scooping|ladle|dessert|teapot|tea|pour|setting a|tray|wiping|cloth|carefully|cook|ដួស|បម្រើ|ចាក់តែ|ដាក់ប៉ាន់តែ|ជូត|ថែទាំ|ធ្វើម្ហូប)/i,
  },
  {
    action: "sit_rest",
    labelKm: "អង្គុយ / លេងចាប៉ី",
    cueFallback: "អង្គុយសម្រាក់",
    pattern: /(sitting|seated|bamboo bed|plucking|melodic|chapey|lute|chair|bench|អង្គុយ|គ្រែឫស្សី|ដេញចាប៉ី|ដេញទ្រ)/i,
  },
  {
    action: "sampeah_rest",
    labelKm: "ងក់ក្បាល / ស្ដាប់ / សំពះ",
    cueFallback: "ស្ដាប់ដោយយកចិត្តទុកដាក់",
    pattern: /(sampeah|bow|nod|listening|resting hands|respect|សំពះ|ឱន|ងក់ក្បាល|ស្ដាប់)/i,
  },
  {
    action: "wave",
    labelKm: "គ្រវីដៃ",
    cueFallback: "គ្រវីដៃរាក់ទាក់",
    pattern: /(wav(?:e|ing)|greet|hello|goodbye|គ្រវីដៃ|លា|សួស្ដី)/i,
  },
  {
    action: "dance",
    labelKm: "រាំ",
    cueFallback: "រាំតាមចង្វាក់",
    pattern: /(danc(?:e|ing)|sway|រាំ)/i,
  },
  {
    action: "cheer_hop",
    labelKm: "អបអរ",
    cueFallback: "លោតអបអរ",
    pattern: /(cheer|celebrat|jump|hop|clap|អបអរ|ទះដៃ|លោត)/i,
  },
  {
    action: "hug_knees_rain",
    labelKm: "យំ / ឱបជង្គង់",
    cueFallback: "យំសោក",
    pattern: /(cry|crying|sob|hug knees|យំ|ឱបជង្គង់)/i,
  },
  {
    action: "idle",
    labelKm: "កាន់ / ឈរ",
    cueFallback: "ឈរដោយស្ងប់ស្ងាត់",
    pattern: /(holding|notebook|closing his notebook|closing her notebook|standing|stand beside|dslr|camera|កាន់|បិទសៀវភៅ|កត់|ឈរ)/i,
  },
];

function detectGestures(text: string): {
  primaryAction: Story3DAction;
  gestures: ScannedGestureItem[];
} {
  const found: ScannedGestureItem[] = [];
  const seen = new Set<Story3DAction>();
  for (const rule of GESTURE_RULES) {
    const match = text.match(rule.pattern);
    if (match && !seen.has(rule.action)) {
      seen.add(rule.action);
      found.push({
        action: rule.action,
        labelKm: rule.labelKm,
        cueText: match[0] || rule.cueFallback,
      });
    }
  }
  if (found.length === 0) {
    return {
      primaryAction: "idle",
      gestures: [{ action: "idle", labelKm: STORY3D_ACTION_CATALOG.idle.labelKm, cueText: "ឈរធម្មតា" }],
    };
  }
  return {
    primaryAction: found[0].action,
    gestures: found.slice(0, 4),
  };
}

function detectLocation(text: string, cameraMovementRaw = "", audioCue = ""): ScannedLocationInfo {
  const lower = text.toLowerCase();
  let backgroundId: Story3DBackgroundId = "khmer_village";
  let locationPhrase = "ភូមិផ្ទះឈើខ្មែរ";

  const locRules: ReadonlyArray<{
    id: Story3DBackgroundId;
    phraseKm: string;
    pattern: RegExp;
  }> = [
    {
      id: "kids_playground_khmer_literacy_popup",
      phraseKm: "សួនកុមារ & អក្សរសាស្ត្រខ្មែរ (លោតម្តង១)",
      pattern: /(មូលដ្ឋានអក្សរសាស្ត្រខ្មែរ|អក្សរសាស្ត្រខ្មែរ|ស្រៈពេញតួ|វណ្ណយុត្ត|រចនាសម្ព័ន្ធអក្សរខ្មែរ|khmer literacy)/i,
    },
    {
      id: "kids_playground_khmer_numbers_popup",
      phraseKm: "សួនកុមារ & លេខខ្មែរ ១-៩៩ (លោតម្តង១)",
      pattern: /(លេខខ្មែរ\s*[១1]\s*[-–]\s*[៩9]{2}|សួនកុមារ.*លេខខ្មែរ|khmer numbers.*playground|playground.*numbers)/i,
    },
    {
      id: "kids_playground_srah_popup",
      phraseKm: "សួនកុមារ & ស្រះ ា - ោះ (លោតម្តង១)",
      pattern: /(ស្រ[ះៈ]\s*ា\s*[-–]\s*ោះ|ស្រៈនិស្ស័យ|khmer vowel.*playground|playground.*vowel)/i,
    },
    {
      id: "kids_playground_khmer_pond_popup",
      phraseKm: "សួនកុមារ & ស្រះខ្មែរ (លោតម្តង១)",
      pattern: /(សួនកុមារ.*ស្រះខ្មែរ|ស្រះខ្មែរ.*សួនកុមារ|ស្រះខ្មែរ.*លោតម្តង\s*[១1]|khmer pond.*playground|playground.*khmer pond)/i,
    },
    {
      id: "kids_playground_az_popup",
      phraseKm: "សួនកុមារ & A-Z (លោតម្តង១)",
      pattern: /(A\s*[-–]\s*Z.*(សួនកុមារ|លោត|playground)|សួនកុមារ.*A\s*[-–]\s*Z|អង់គ្លេស.*សួនកុមារ|english alphabet.*playground|playground.*a\s*[-–]\s*z)/i,
    },
    {
      id: "kids_playground_alphabet_popup",
      phraseKm: "សួនកុមារ & អក្សរ ក-អ (លោតម្តង១)",
      pattern: /(លោត(?:បង្ហាញ)?ម្តង\s*[១1]\s*អក្សរ|អក្សរ\s*ក\s*[-–]\s*អ.*ម្តង\s*[១1]|pop\s*-?\s*up.*alphabet|one letter at a time)/i,
    },
    {
      id: "kids_playground_khmer_alphabet",
      phraseKm: "សួនកុមារ & អក្សរ ក-អ",
      pattern: /(អក្សរ\s*ក\s*[-–]\s*អ|អក្សរខ្មែរ.*លោត|សួនកុមារ.*អក្សរ|អក្សរ.*សួនកុមារ|khmer alphabet.*playground|playground.*khmer alphabet)/i,
    },
    {
      id: "kids_playground_wildlife",
      phraseKm: "សួនកុមារ & សត្វព្រៃ",
      pattern: /(សួនកុមារ|ទោងកុមារ|ស្លាយកុមារ|រង្វង់វិល|ក្តារយោល|playground)/i,
    },
    {
      id: "khmer_phka_prak_phnom_khsach_abhisek",
      phraseKm: "បុណ្យផ្កាប្រាក់ / បុណ្យពូនភ្នំខ្សាច់ / បុណ្យអភិសេកព្រះពុទ្ធរូប",
      pattern: /(បុណ្យផ្កាប្រាក់|ផ្កាប្រាក់|បុណ្យពូនភ្នំខ្សាច់|ពូនភ្នំខ្សាច់|វាលុកចេតិយ|អភិសេកព្រះពុទ្ធរូប|បុណ្យអភិសេក|phka prak|poun phnom khsach|valuk chetiy|abhisek)/i,
    },
    {
      id: "khmer_chrot_preah_nongkoal",
      phraseKm: "ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល: ប្រារព្ធនៅខែពិសាខ",
      pattern: /(ច្រត់ព្រះនង្គ័ល|ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល|គោឧសភរាជ|ស្តេចមាឃ|ព្រះមេហួរ|វាលព្រះមេរុ|ពានសោយមង្គល|chrot preah nongkoal|royal ploughing)/i,
    },
    {
      id: "khmer_bon_dar_lean",
      phraseKm: "បុណ្យដារលាន (បុណ្យបញ្ចប់ការប្រមូលផល)",
      pattern: /(បុណ្យដារលាន|ដារលាន|បញ្ចប់ការប្រមូលផល|ដឹងគុណព្រះមេ|ភ្នំស្រូវ|bon dar lean|dar lean|harvest thanksgiving)/i,
    },
    {
      id: "khmer_chinese_new_year",
      phraseKm: "បុណ្យចូលឆ្នាំចិន (ខ្មែរកាត់ចិន & ប្រជាជនទូទៅ)",
      pattern: /(ចូលឆ្នាំចិន|បុណ្យចូលឆ្នាំចិន|ខ្មែរកាត់ចិន|អាំងប៉ាវ|ម៉ុងសាយ|ផ្ទះចិនកាត់ខ្មែរ|សែនចូលឆ្នាំចិន|chinese new year|lunar new year)/i,
    },
    {
      id: "khmer_leang_neak_ta",
      phraseKm: "បុណ្យឡើងអ្នកតា / បុណ្យបំបួសនាគ (សង្រួម)",
      pattern: /(បុណ្យឡើងអ្នកតា|ឡើងអ្នកតា|ខ្ទមអ្នកតា|បុណ្យបំបួសនាគ|បំបួសនាគ|ឆត្ររួត|បាយសី|អ្នកតាស្រុក|leang neak ta|neak ta|bambuos neak|naga ordination)/i,
    },
    {
      id: "khmer_sen_donta_housewarming",
      phraseKm: "បុណ្យសែនដូនតា / បុណ្យឡើងផ្ទះ / កាត់សក់បង្កក់សិរី",
      pattern: /(សែនដូនតា|បុណ្យសែនដូនតា|ឡើងផ្ទះ|បុណ្យឡើងផ្ទះ|កាត់សក់បង្កក់សិរី|បង្កក់សិរី|ផ្តិលទឹកមន្ត|sen donta|housewarming|hair cutting blessing)/i,
    },
    {
      id: "khmer_new_year_sangkran",
      phraseKm: "បុណ្យប្រពៃណីជាតិធំៗ · សង្ក្រាន្តឆ្នាំថ្មី",
      pattern: /(បុណ្យប្រពៃណីជាតិ|ចូលឆ្នាំថ្មី|សង្ក្រាន្ត|មហាសង្ក្រាន្ត|វារៈវ័នបត|វារៈឡើងស័ក|ភ្នំខ្សាច់|បោះអង្គញ់|ចោលឈូង|ទាញព្រ័ត្រ|khmer new year|sangkran|songkran|chol chnam thmey)/i,
    },
    {
      id: "khmer_pchum_ben",
      phraseKm: "បុណ្យភ្ជុំបិណ្ឌ (១៥ ថ្ងៃ · ខែភទ្របទ)",
      pattern: /(ភ្ជុំបិណ្ឌ|កាន់បិណ្ឌ|បោះបាយបិណ្ឌ|បាយបិណ្ឌ|ខែភទ្របទ|ឧទ្ទិសកុសល.*បុព្វការីជន|នំអន្សម.*វត្ត|pchum ben|kan ben|bay ben)/i,
    },
    {
      id: "khmer_meak_bochea",
      phraseKm: "បុណ្យមាឃបូជា: ថ្ងៃ ១៥ កើត ខែមាឃ",
      pattern: /(មាឃបូជា|បុណ្យមាឃបូជា|ខែមាឃ|១៥\s*កើត\s*ខែមាឃ|ឱវាទបាតិមោក្ខ|meak bochea|magha puja)/i,
    },
    {
      id: "khmer_visak_bochea",
      phraseKm: "បុណ្យវិសាខបូជា: ថ្ងៃ ១៥ កើត ខែពិសាខ",
      pattern: /(វិសាខបូជា|បុណ្យវិសាខបូជា|ខែពិសាខ|១៥\s*កើត\s*ខែពិសាខ|សួនលុម្ពិនី|សាលព្រឹក្ស|អភិលក្ខិតសម័យ|visak bochea|visaka bochea|vesak)/i,
    },
    {
      id: "khmer_chol_preah_vossa",
      phraseKm: "បុណ្យចូលព្រះវស្សា: ថ្ងៃ ១ រោច ខែអាសាឍ",
      pattern: /(ចូលព្រះវស្សា|បុណ្យចូលព្រះវស្សា|ខែអាសាឍ|១\s*រោច\s*ខែអាសាឍ|ទៀនវស្សា|សាដកភ្លៀង|គង់ចាំព្រះវស្សា|chol preah vossa|vassa|rainy season retreat)/i,
    },
    {
      id: "khmer_chenh_preah_vossa",
      phraseKm: "បុណ្យចេញព្រះវស្សា: ថ្ងៃ ១៥ កើត ខែអស្សុជ",
      pattern: /(ចេញព្រះវស្សា|បុណ្យចេញព្រះវស្សា|ខែអស្សុជ|១៥\s*កើត\s*ខែអស្សុជ|បវារណា|តាក់បាត្រទេវោ|រាប់បាត្រទេវោ|chenh preah vossa|pavarana|tak bat devo)/i,
    },
    {
      id: "khmer_kathin_tean",
      phraseKm: "បុណ្យកឋិនទាន: ចាប់ពីថ្ងៃ ១ រោច ខែអស្សុជ ដល់ ១៥ កើត ខែកត្តិក",
      pattern: /(កឋិនទាន|បុណ្យកឋិន|បុណ្យកឋិនទាន|អង្គកឋិន|ដើមផ្កាប្រាក់|ត្រៃចីវរ.*កឋិន|១\s*រោច\s*ខែអស្សុជ|kathin|kathina)/i,
    },
    {
      id: "khmer_bon_om_touk",
      phraseKm: "ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក (៣ ថ្ងៃ · ខែកត្តិក)",
      pattern: /(បុណ្យអុំទូក|អុំទូក|បណ្តែតប្រទីប|សំពះព្រះខែ|អកអំបុក|ខែកត្តិក|១៤\s*កើត|១៥\s*កើត|១\s*រោច|ទូកង|ទន្លេចតុមុខ|bon om touk|water festival|bandaet pratip|sampeah preah khae|ork ambok)/i,
    },
    {
      id: "music_nature_festival",
      phraseKm: "ឆាកតន្ត្រីរាំលេង & ព្រៃធម្មជាតិទឹកហូរ",
      pattern: /(កន្លែងចាក់តន្ត្រី|ឆាកតន្ត្រី|រាំលេង.*ព្រៃ|តន្ត្រី.*ទឹកហូរ|music.*nature.*festival|dance.*stage.*river|music pavilion.*wildlife)/i,
    },
    {
      id: "living_nature_sanctuary",
      phraseKm: "ព្រៃធម្មជាតិ & ទន្លេរស់រវើក",
      pattern: /(ព្រៃធម្មជាតិ.*ទន្លេ|ទន្លេរស់រវើក|ដើមឈើធំ.*គ្រប់ភេទ|ស្មៅមាត់ទឹក.*គ្រប់ប្រភេទ|ត្រី.*គ្រប់ប្រភេទ|សត្វព្រៃ.*ទឹកហូរ.*ត្រី|living nature sanctuary|nature sanctuary)/i,
    },
    {
      id: "wildlife_river_courtyard",
      phraseKm: "ទីធ្លាក្រឡា មាត់ទឹក & សត្វព្រៃ",
      pattern: /(ទីធ្លាក្រឡា|ស្មៅមាត់ទឹក|ទឹកទន្លេហូរ.*សត្វ|សត្វព្រៃ.*មាត់ទឹក|river courtyard|courtyard.*river.*wildlife)/i,
    },
    {
      id: "deep_jungle_village_lake",
      phraseKm: "ព្រៃជ្រៅ & ផ្លូវភូមិ មាត់បឹង",
      pattern: /(ព្រៃជ្រៅ.*(?:ផ្លូវភូមិ|មាត់បឹង)|(?:ផ្លូវភូមិ|មាត់បឹង).*ព្រៃជ្រៅ|jungle village lake|rainforest lakeside village)/i,
    },
    {
      id: "khmer_village",
      phraseKm: "រានហាលផ្ទះឈើខ្មែរ",
      pattern: /(wooden stilt house|wooden porch|low wooden porch|porch|mango tree|bamboo bed|bamboo table|rural cambodian fence|village|ផ្ទះឈើ|រានហាល|ដើមស្វាយ|ភូមិ|របង)/i,
    },
    {
      id: "rainy_ancient_village",
      phraseKm: "ភូមិបុរាណពេលភ្លៀង",
      pattern: /(rainy|rain\b|storm|drizzle|monsoon|ភ្លៀង|ព្យុះ)/i,
    },
    {
      id: "angkor_courtyard",
      phraseKm: "ទីលានប្រាសាទអង្គរ",
      pattern: /(angkor|courtyard|stone temple|bayon|temple|អង្គរ|ប្រាសាទ)/i,
    },
    {
      id: "deep_jungle_wildlife",
      phraseKm: "ព្រៃជ្រៅ & សត្វប្លែកៗ",
      pattern: /(deep jungle|rainforest|wildlife sanctuary|exotic animals|peacock|giraffe|flamingo|toucan|ព្រៃជ្រៅ|សត្វព្រៃ|សត្វប្លែក|ក្ងោក|ហ្សីរ៉ាហ្វ)/i,
    },
    {
      id: "khmer_pagoda_garden",
      phraseKm: "វត្តខ្មែរ & សួនច្បារ",
      pattern: /(pagoda|wat\b|monastery|vihear|stupa|monk|bodhi tree|វត្ត|ព្រះវិហារ|ព្រះសង្ឃ|ចេតិយ|សាលាឆាន់|កុដិ|ដើមពោធិ៍)/i,
    },
    {
      id: "khmer_classroom",
      phraseKm: "បន្ទប់រៀនខ្មែរ",
      pattern: /(classroom|in class|chalkboard|study desk|students studying|បន្ទប់រៀន|ថ្នាក់រៀន|ក្ដារខៀន|តុរៀន|សិស្ស.*រៀន)/i,
    },
    {
      id: "khmer_living_room",
      phraseKm: "បន្ទប់ទទួលភ្ញៀវខ្មែរ",
      pattern: /(living room|sofa|couch|lounge|parlor|បន្ទប់ទទួលភ្ញៀវ|បន្ទប់ទទូលភ្ញៀវ|សាឡុង)/i,
    },
    {
      id: "khmer_train_station",
      phraseKm: "ស្ថានីយ & រថភ្លើងខ្មែរ",
      pattern: /(train station|railway|railroad|locomotive|passenger train|រថភ្លើង|ផ្លូវរថភ្លើង|ស្ថានីយរថភ្លើង|ស្ថានីយ៍រថភ្លើង|ទូរថភ្លើង)/i,
    },
    {
      id: "khmer_school_campus",
      phraseKm: "សាលារៀនខ្មែរ",
      pattern: /(school|campus|classroom|primary school|flagpole|flag salute|សាលារៀន|សាលា|គោរពទង់ជាតិ|ទង់ជាតិ|សិស្ស)/i,
    },
    {
      id: "khmer_lakeside_village",
      phraseKm: "ភូមិខ្មែរមាត់បឹង",
      pattern: /(lakeside|lake village|riverbank|មាត់បឹង|មាត់ទន្លេ)/i,
    },
    {
      id: "ancient_temple_river",
      phraseKm: "ប្រាសាទបុរាណ & ទឹកហូរសត្វព្រៃ",
      pattern: /(ancient temple.*river|temple.*waterfall|jumping fish|ប្រាសាទបុរាណ.*ទឹក|ប្រាសាទ.*ទឹកហូរ|ត្រីលោត|សត្វ.*ផឹកទឹក)/i,
    },
    {
      id: "khmer_millionaire_mansion",
      phraseKm: "ផ្ទះមហាសេដ្ឋីបុរាណខ្មែរ",
      pattern: /(ផ្ទះមហាសេដ្ឋី|មហាសេដ្ឋី|millionaire mansion|grand khmer house|ancient khmer mansion)/i,
    },
    {
      id: "misty_dawn_lake",
      phraseKm: "បឹងអ័ព្ទពេលព្រឹក",
      pattern: /(misty|foggy lake|dawn lake|lake|បឹងអ័ព្ទ|បឹង)/i,
    },
    {
      id: "lotus_pond",
      phraseKm: "ស្រះផ្កាឈូក",
      pattern: /(lotus|pond|ស្រះ|ផ្កាឈូក)/i,
    },
    {
      id: "rice_field",
      phraseKm: "វាលស្រែខ្មែរ",
      pattern: /(rice field|paddy|farm|វាលស្រែ|ស្រែ)/i,
    },
    {
      id: "bamboo_moon",
      phraseKm: "ព្រៃឫស្សីចន្ទ្រា",
      pattern: /(bamboo forest|moonlit bamboo|bamboo.*moon|ព្រៃឫស្សី)/i,
    },
    {
      id: "mountain_waterfall",
      phraseKm: "ភ្នំ & ទឹកជ្រោះ",
      pattern: /(waterfall|cascade|ទឹកជ្រោះ)/i,
    },
    {
      id: "forest_mountains",
      phraseKm: "ព្រៃភ្នំ",
      pattern: /(forest|jungle|mountain|woods|hill|ព្រៃ|ភ្នំ)/i,
    },
    {
      id: "palace_sunset",
      phraseKm: "ព្រះរាជវាំង",
      pattern: /(palace|throne|royal|ព្រះរាជវាំង|វាំង)/i,
    },
    {
      id: "chinese_market_street",
      phraseKm: "ផ្សារចិន",
      pattern: /(chinese.*(market|street)|chinatown|ផ្សារចិន)/i,
    },
    {
      id: "korean_market_street",
      phraseKm: "ផ្សារកូរ៉េ",
      pattern: /(korean.*(market|street)|seoul|ផ្សារកូរ៉េ)/i,
    },
    {
      id: "european_market_street",
      phraseKm: "ផ្សារអ៊ឺរ៉ុប",
      pattern: /(european|paris|cafe street|ផ្សារអ៊ឺរ៉ុប)/i,
    },
    {
      id: "highrise_market_street",
      phraseKm: "ទីក្រុងអាគារខ្ពស់",
      pattern: /(highrise|skyscraper|city|downtown|urban|office|ទីក្រុង|អាគារខ្ពស់)/i,
    },
    {
      id: "khmer_market_street",
      phraseKm: "ផ្សារខ្មែរ",
      pattern: /(market|street|shop|stall|bakery|ផ្សារ|ហាង|ផ្លូវ)/i,
    },
    {
      id: "studio_night",
      phraseKm: "ឆាកស្តូឌីយោ / បន្ទប់",
      pattern: /(studio|stage|bedroom|kitchen|desk|indoor|បន្ទប់|ផ្ទះបាយ|ឆាក)/i,
    },
  ];

  // Check more specific phrase matches for Cambodian wooden stilt house / porch / mango tree / yard / fence
  const specificPhraseMatch =
    lower.match(/cambodian wooden stilt house entrance/) ? "មុខផ្ទះឈើខ្មែរ" :
    lower.match(/low wooden porch/) ? "រានហាលផ្ទះឈើ" :
    lower.match(/under a massive mango tree|ក្រោមដើមស្វាយចាស់|ក្រោមដើមស្វាយ/) ? "ក្រោមដើមស្វាយចាស់" :
    lower.match(/in the yard/) ? "ទីធ្លាមុខផ្ទះ" :
    lower.match(/rural cambodian fence|របងផ្ទះ/) ? "របងភូមិជនបទខ្មែរ" :
    lower.match(/មុខផ្ទះ/) ? "មុខផ្ទះ" :
    lower.match(/គ្រែឫស្សី/) ? "លើគ្រែឫស្សី" :
    null;

  for (const rule of locRules) {
    if (rule.pattern.test(lower)) {
      backgroundId = rule.id;
      locationPhrase = specificPhraseMatch ?? rule.phraseKm;
      break;
    }
  }

  let timeOfDayKm = "ពេលរសៀល";
  let lightingPresetId: Story3DLightingPresetId = "default";
  if (/(twilight|dusk|evening insects|warm yellow bulbs|night|moon|midnight|យប់|ព្រលប់|អធ្រាត្រ)/.test(lower)) {
    timeOfDayKm = "ពេលព្រលប់ / យប់";
    lightingPresetId = "moonlit_mist";
  } else if (/(sunset|amber|late afternoon golden|golden light|soft evening|ល្ងាច|ថ្ងៃលិច)/.test(lower)) {
    timeOfDayKm = "ពេលល្ងាចពន្លឺមាស";
    lightingPresetId = "dramatic_dusk";
  } else if (/(dawn|morning|sunrise|breakfast|coffee|ព្រឹក|ថ្ងៃរះ)/.test(lower)) {
    timeOfDayKm = "ពេលព្រឹក";
    lightingPresetId = "golden_dawn";
  } else if (/(noon|midday|bright sun|ថ្ងៃត្រង់)/.test(lower)) {
    timeOfDayKm = "ពេលថ្ងៃត្រង់";
    lightingPresetId = "high_noon";
  }

  const camHay = `${cameraMovementRaw} ${lower}`.toLowerCase();
  let cameraPreset: Story3DCameraPreset = "wide";
  if (/(close-up|closeup|push-in|macro)/.test(camHay)) {
    cameraPreset = "closeup_speaker";
  } else if (/(two-shot|three-shot|medium candid|medium)/.test(camHay)) {
    cameraPreset = "two_shot";
  } else if (/(handheld|orbit|pan)/.test(camHay)) {
    cameraPreset = "orbit_gentle";
  } else if (/(low angle|hero)/.test(camHay)) {
    cameraPreset = "low_hero";
  } else if (/(pull-back|wide)/.test(camHay)) {
    cameraPreset = "wide";
  }

  return {
    backgroundId,
    labelKm: STORY3D_BACKGROUND_CATALOG[backgroundId].labelKm,
    locationPhrase,
    timeOfDayKm,
    lightingPresetId,
    cameraPreset,
    cameraMovement: cameraMovementRaw || "static",
    audioCue,
  };
}

function getCharacterRoleHints(
  key: string,
  displayName: string,
  description: string
): RegExp[] {
  const lower = `${key} ${displayName} ${description}`.toLowerCase();
  const hints: RegExp[] = [];
  const escapedName = displayName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (escapedName.length >= 2) {
    hints.push(new RegExp(escapedName, "i"));
  }
  const escapedKey = key.replace(/_/g, "\\s+").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (escapedKey.length >= 2) {
    hints.push(new RegExp(`\\b${escapedKey}\\b`, "i"));
  }
  if (/(68|elder|grandfather|grandpa|chapey|តា)/.test(lower)) {
    hints.push(/\b(grandfather|grandpa|elder|elders|old man|cambodian grandfather)\b|តាសុខ|លោកតា/i);
  }
  if (/(52|aunt|ladle|dessert|មីង|យាយ)/.test(lower)) {
    hints.push(/\b(aunt|mother|woman in her 50s|elders)\b|មីងសុខា|អ្នកមីង/i);
  }
  if (/(24|20s|young man|dslr|notebook|វាសនា)/.test(lower)) {
    hints.push(/\b(young man|photographer|student|youth)\b|វាសនា/i);
  }
  if (/(boy|kid|child|girl|ក្មេង|កុមារ)/.test(lower)) {
    hints.push(/\b(kid|child|boy|girl)\b|ក្មេង|កុមារ/i);
  }
  return hints;
}

/**
 * Splits a multi-character prompt into per-character clause snippets so each
 * character receives the emotion and gesture that actually belongs to them!
 */
function extractCharacterClauseFromPrompt(
  prompt: string,
  key: string,
  displayName: string,
  description: string
): string | null {
  if (!prompt.trim()) return null;
  const clauses = prompt
    .split(/(?:,|;|\bwhile\b|\bas\b)/i)
    .map((c) => c.trim())
    .filter(Boolean);
  const hints = getCharacterRoleHints(key, displayName, description);
  const matched = clauses.filter((c) => hints.some((rx) => rx.test(c)));
  if (matched.length > 0) return matched.join(", ");
  return null;
}

function characterAppearsInShot(
  combinedShotText: string,
  key: string,
  displayName: string,
  description: string
): boolean {
  const hints = getCharacterRoleHints(key, displayName, description);
  return hints.some((rx) => rx.test(combinedShotText));
}

function pickBestSpeakerIndex(
  participants: ScannedCharacterShotState[],
  dialogueRef: string
): number {
  if (participants.length === 0) return -1;
  // 1. Explicit dialogue line present
  const withLine = participants.findIndex((p) => p.lineText.trim().length > 0);
  if (withLine >= 0) return withLine;
  // 2. Active speaking/talking gesture
  const talkIdx = participants.findIndex((p) => p.action === "talk");
  if (talkIdx >= 0) return talkIdx;
  // 3. Name appears first in dialogue_ref (e.g. "Scene 1 - វាសនា & មីងសុខា")
  if (dialogueRef) {
    let bestIdx = -1;
    let bestPos = Number.POSITIVE_INFINITY;
    participants.forEach((p, idx) => {
      const pos = dialogueRef.toLowerCase().indexOf(p.characterName.toLowerCase());
      if (pos >= 0 && pos < bestPos) {
        bestPos = pos;
        bestIdx = idx;
      }
    });
    if (bestIdx >= 0) return bestIdx;
  }
  return 0;
}

function parseStoryboardJsonObject(data: Record<string, unknown>): ScannedStoryResult {
  const warnings: string[] = [];
  const storyboardId = cleanText(data.storyboard_id) || "scanned_story";
  const rawPipeline = (data.pipeline && typeof data.pipeline === "object"
    ? data.pipeline
    : {}) as Record<string, unknown>;
  const rawCharacters = (data.characters && typeof data.characters === "object" && !Array.isArray(data.characters)
    ? data.characters
    : {}) as Record<string, unknown>;
  const rawShots = Array.isArray(data.shots)
    ? (data.shots as Array<Record<string, unknown>>)
    : [];

  if (rawShots.length === 0) {
    warnings.push("រកមិនឃើញ shots ក្នុងឯកសារ JSON");
  }

  // Build character directory
  const charDefs = new Map<
    string,
    {
      key: string;
      displayName: string;
      description: string;
      age: number | null;
      gender: "male" | "female" | "unknown";
      nationalityHint: "khmer" | "chinese" | "japanese" | "korean" | "indian" | "thai" | "vietnamese" | "filipino" | "malaysian" | "english" | "french" | "russian" | "american" | "mongolian" | "unknown";
      matchedCharacterId: Story3DCharacterId;
    }
  >();

  for (const [rawKey, rawVal] of Object.entries(rawCharacters)) {
    const key = slugifyKey(rawKey, "character");
    const desc = cleanText(rawVal);
    const refHint = rawShots
      .map((s) => cleanText(s.dialogue_ref))
      .filter(Boolean)
      .join(" | ");
    const displayName = buildHumanDisplayName(rawKey, desc, refHint);
    const matchedCharacterId = matchCharacterId(rawKey, displayName, desc);
    charDefs.set(key, {
      key,
      displayName,
      description: desc,
      age: parseAgeFromText(`${rawKey} ${desc}`),
      gender: detectGender(desc, rawKey),
      nationalityHint: detectNationality(`${rawKey} ${desc}`),
      matchedCharacterId,
    });
  }

  const scenes: ScannedSceneShot[] = [];

  for (let i = 0; i < rawShots.length; i += 1) {
    const shot = rawShots[i] ?? {};
    const shotIndex =
      typeof shot.shot_index === "number" && Number.isFinite(shot.shot_index)
        ? shot.shot_index
        : i + 1;
    const shotId = cleanText(shot.shot_id) || `shot_${shotIndex}`;
    const durationSec =
      typeof shot.duration_sec === "number" && shot.duration_sec > 0
        ? Math.min(30, Math.max(2, shot.duration_sec))
        : 6;
    const cameraMovement = cleanText(shot.camera_movement);
    const transitionOut = cleanText(shot.transition_out) || "cut";
    const dialogueRef = cleanText(shot.dialogue_ref);
    const audioCue = cleanText(shot.audio_cue);
    const compiledPrompt =
      cleanText(shot.compiled_prompt) ||
      cleanText(shot.action_beat_en) ||
      cleanText(shot.description);
    const rawDialogueLine = cleanText(shot.dialogue) || cleanText(shot.subtitle) || "";
    const lineTextFallback = cleanSpokenDialogueText(rawDialogueLine);

    const combinedText = `${shotId.replace(/_/g, " ")} ${dialogueRef} ${compiledPrompt}`;
    const location = detectLocation(combinedText, cameraMovement, audioCue);

    const participants: ScannedCharacterShotState[] = [];
    for (const def of charDefs.values()) {
      const appears =
        charDefs.size === 1 ||
        characterAppearsInShot(combinedText, def.key, def.displayName, def.description);
      if (!appears) continue;

      const clause = extractCharacterClauseFromPrompt(
        compiledPrompt,
        def.key,
        def.displayName,
        def.description
      );
      const emoSource = clause || compiledPrompt || dialogueRef;
      const emo = detectEmotions(emoSource);
      const gest = detectGestures(clause || compiledPrompt || dialogueRef);

      participants.push({
        characterKey: def.key,
        characterName: def.displayName,
        matchedCharacterId: def.matchedCharacterId,
        emotion: emo.primary,
        emotionLabelKm: DOLL_EMOTION_CATALOG[emo.primary].labelKm,
        secondaryEmotions: emo.secondary,
        action: gest.primaryAction,
        actionLabelKm: STORY3D_ACTION_CATALOG[gest.primaryAction].labelKm,
        gestures: gest.gestures,
        lineText: lineTextFallback,
        isSpeaking: false,
        evidenceText: clause || compiledPrompt.slice(0, 140),
      });
    }

    // Fallback if no character keyword matched this shot
    if (participants.length === 0 && charDefs.size > 0) {
      const firstDef = charDefs.values().next().value!;
      const emo = detectEmotions(combinedText);
      const gest = detectGestures(combinedText);
      participants.push({
        characterKey: firstDef.key,
        characterName: firstDef.displayName,
        matchedCharacterId: firstDef.matchedCharacterId,
        emotion: emo.primary,
        emotionLabelKm: DOLL_EMOTION_CATALOG[emo.primary].labelKm,
        secondaryEmotions: emo.secondary,
        action: gest.primaryAction,
        actionLabelKm: STORY3D_ACTION_CATALOG[gest.primaryAction].labelKm,
        gestures: gest.gestures,
        lineText: lineTextFallback,
        isSpeaking: false,
        evidenceText: compiledPrompt.slice(0, 140),
      });
    }

    // Strict single-speaker invariant per scene
    const speakerIdx = pickBestSpeakerIndex(participants, dialogueRef);
    let speakerKey: string | null = null;
    if (speakerIdx >= 0) {
      participants[speakerIdx].isSpeaking = true;
      speakerKey = participants[speakerIdx].characterKey;
    }

    const shotPrimaryEmo =
      speakerIdx >= 0
        ? participants[speakerIdx].emotion
        : detectEmotions(combinedText).primary;

    const titleKm = dialogueRef
      ? dialogueRef
      : `ឈុតទី ${shotIndex} — ${location.locationPhrase}`;

    // Only put real spoken dialogue in subtitleText — never scene headers, symbols, or visual prompts
    const subtitleText = lineTextFallback;

    scenes.push({
      id: `scan-scene-${shotIndex}-${shotId}`,
      shotIndex,
      shotId,
      titleKm,
      durationSec,
      dialogueRef,
      compiledPrompt,
      transitionOut,
      location,
      participants,
      speakerCharacterKey: speakerKey,
      primaryEmotion: shotPrimaryEmo,
      primaryEmotionLabelKm: DOLL_EMOTION_CATALOG[shotPrimaryEmo].labelKm,
      subtitleText,
    });
  }

  return finalizeScanResult({
    storyboardId,
    titleKm: storyboardId.replace(/[_-]+/g, " "),
    format: "storyboard_json",
    aspectRatio: cleanText(rawPipeline.aspect_ratio) || undefined,
    resolution: cleanText(rawPipeline.resolution) || undefined,
    fps: typeof rawPipeline.fps === "number" ? rawPipeline.fps : undefined,
    negativePrompt: cleanText(data.negative_prompt) || undefined,
    charDefs,
    scenes,
    warnings,
  });
}

function parseSrtText(raw: string): ScannedStoryResult {
  const blocks = raw
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const syntheticLines: string[] = [];
  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const textLines = lines.filter(
      (l) => !/^\d+$/.test(l) && !/\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.]\d{3}/.test(l)
    );
    if (textLines.length > 0) syntheticLines.push(textLines.join(" "));
  }

  const parsed = parseDialogueText(syntheticLines.join("\n"));
  return {
    ...parsed,
    format: "srt",
    titleKm: "សាច់រឿងពីឯកសារ SRT",
  };
}

function parseDialogueText(raw: string): ScannedStoryResult {
  const warnings: string[] = [];
  const lines = raw
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  type CharDefEntry = {
    key: string;
    displayName: string;
    description: string;
    age: number | null;
    gender: "male" | "female" | "unknown";
    nationalityHint: "khmer" | "chinese" | "japanese" | "korean" | "indian" | "thai" | "vietnamese" | "filipino" | "malaysian" | "english" | "french" | "russian" | "american" | "mongolian" | "unknown";
    matchedCharacterId: Story3DCharacterId;
  };

  const charDefs = new Map<string, CharDefEntry>();
  const ensureCharDef = (nameRaw: string, descRaw = ""): CharDefEntry => {
    const cleanName = nameRaw
      .replace(/^[*#•\-\s]+/, "")
      .replace(/[*:\s៖：]+$/, "")
      .replace(/\([^)]*\)/g, "")
      .replace(/\*{1,3}/g, "")
      .trim();
    const key = slugifyKey(cleanName, `char_${charDefs.size + 1}`);
    const existing = charDefs.get(key);
    if (existing) {
      if (descRaw && (!existing.description || existing.description === existing.displayName)) {
        existing.description = descRaw;
        existing.age = existing.age ?? parseAgeFromText(descRaw);
        existing.matchedCharacterId = matchCharacterId(key, cleanName, descRaw);
      }
      return existing;
    }
    const combinedDesc = descRaw || cleanName;
    const entry: CharDefEntry = {
      key,
      displayName: cleanName,
      description: combinedDesc,
      age: parseAgeFromText(`${nameRaw} ${combinedDesc}`),
      gender: detectGender(combinedDesc, key),
      nationalityHint: detectNationality(`${cleanName} ${combinedDesc}`),
      matchedCharacterId: matchCharacterId(key, cleanName, combinedDesc),
    };
    charDefs.set(key, entry);
    return entry;
  };

  let storyTitleKm = "";
  let inCharacterSection = false;
  let currentContextLocation = detectLocation(raw);
  let currentSceneLabel = "";
  let currentSceneRawHeader = "";
  let currentSceneStageNotes = "";
  let currentSceneGroupIndex = 0;
  let sawExplicitSceneHeader = false;
  let shotIndex = 1;

  interface InternalSceneMeta {
    groupIndex: number;
    titleKm: string;
    rawHeader: string;
    stageNotes: string;
    location: ScannedLocationInfo;
    sceneIndices: number[];
    speakerKeys: Set<string>;
  }
  const sceneMetaList: InternalSceneMeta[] = [];
  let activeSceneMeta: InternalSceneMeta | null = null;

  const ensureActiveSceneMeta = (): InternalSceneMeta => {
    if (activeSceneMeta) return activeSceneMeta;
    const nextIdx = sceneMetaList.length + 1;
    const meta: InternalSceneMeta = {
      groupIndex: nextIdx,
      titleKm: currentSceneLabel || `ឈុតទី ${nextIdx}`,
      rawHeader: currentSceneRawHeader,
      stageNotes: currentSceneStageNotes,
      location: currentContextLocation,
      sceneIndices: [],
      speakerKeys: new Set<string>(),
    };
    sceneMetaList.push(meta);
    activeSceneMeta = meta;
    return meta;
  };

  const scenes: ScannedSceneShot[] = [];

  for (const line of lines) {
    // 1. Horizontal dividers reset character roster section
    if (/^[-*_#=\s]{3,}$/.test(line)) {
      inCharacterSection = false;
      continue;
    }

    // 2. Document Title line (e.g. "## ចំណងជើង៖ **ក្លិនផ្សែងចង្ក្រាន និងសំឡេងចាប៉ីពេលល្ងាច**")
    const titleMatch = line.match(/^#{0,6}\s*(?:ចំណងជើង|title)\s*[:៖：]\s*(.+)$/i);
    if (titleMatch) {
      storyTitleKm = cleanSpokenDialogueText(titleMatch[1]);
      inCharacterSection = false;
      continue;
    }

    // 3. Character roster section heading (e.g. "### តួអង្គ", "## Characters")
    if (/^#{0,6}\s*(?:\*{1,2})?(?:តួអង្គ|characters?|cast)(?:\*{1,2})?\s*[:៖：]?\s*$/i.test(line)) {
      inCharacterSection = true;
      continue;
    }

    // 4. Bullet entries inside character roster (e.g. "* **តាសុខ (អាយុ ៦៨ ឆ្នាំ):** អ្នកភូមិ...")
    if (inCharacterSection) {
      const rosterMatch = line.match(
        /^[*•\-]\s*(?:\*{1,2})?([^:*៖：\n()]{1,36})(?:\s*\(([^)]*)\))?(?:\*{1,2})?\s*[:៖：]?\s*(?:\*{1,2})?\s*(.*)$/
      );
      if (rosterMatch && rosterMatch[1].trim().length > 0) {
        const rawName = rosterMatch[1].trim();
        const ageParen = rosterMatch[2]?.trim() ?? "";
        const descRest = rosterMatch[3]?.trim() ?? "";
        const fullDesc = [ageParen, descRest].filter(Boolean).join(" — ");
        ensureCharDef(rawName, fullDesc);
        continue;
      }
      // Also stop character section if a scene header appears without a divider
      if (/^(?:#{1,6}\s*)?(?:\*{1,2})?(?:scene\s*[\d០-៩]+|ឈុតទី?\s*[\d០-៩]+)/i.test(line)) {
        inCharacterSection = false;
      } else {
        continue;
      }
    }

    // 5. Pure stage direction line (e.g. "*(ខ្យល់បក់តិចៗ ...)*" or "(...)")
    const stageOnlyMatch = line.match(/^(?:\*{1,2}\s*)?\((.+)\)(?:\s*\*{1,2})?$/);
    if (stageOnlyMatch) {
      const note = stageOnlyMatch[1].trim();
      currentSceneStageNotes = currentSceneStageNotes
        ? `${currentSceneStageNotes} ${note}`
        : note;
      if (activeSceneMeta) {
        activeSceneMeta.stageNotes = activeSceneMeta.stageNotes
          ? `${activeSceneMeta.stageNotes} ${note}`
          : note;
        const enrichedLoc = detectLocation(`${activeSceneMeta.rawHeader} ${activeSceneMeta.stageNotes}`);
        activeSceneMeta.location = enrichedLoc;
        currentContextLocation = enrichedLoc;
      } else {
        currentContextLocation = detectLocation(`${currentSceneRawHeader} ${note}`);
      }
      continue;
    }

    // Check speaker prefix (supports **bold**, ASCII :, Khmer ៖, and fullwidth ：)
    const speakerPrefixMatch = line.match(
      /^(?:\*{1,2})?([^:៖：()[\]\n*]{1,28})(?:\*{1,2})?\s*[:៖：]\s*(?:\*{1,2})?\s*(.+)$/
    );
    const hasSpeakerPrefix = Boolean(speakerPrefixMatch);
    const isExplicitSceneHeader =
      /^(?:#{1,6}\s*)?(?:\*{1,2})?(?:scene\s*[\d០-៩]+|ឈុតទី?\s*[\d០-៩]+|int\.|ext\.|\[scene)/i.test(
        line
      );

    // 6. Scene header detection (e.g. "### ឈុតទី ១៖ មុខផ្ទះមីងសុខា (ម៉ោង ៤:៣០ ល្ងាច)")
    if (
      isExplicitSceneHeader ||
      (/^\[[^\]]+\]$/.test(line) && !line.includes(":")) ||
      /^#{1,6}\s+/.test(line) ||
      (!hasSpeakerPrefix && /\s+#{1,6}\s*$/.test(line)) ||
      (!hasSpeakerPrefix && /^\*{2,}[^*]+\*{2,}\s*(?:#+.*)?$/.test(line))
    ) {
      const cleanedHeader = line
        .replace(/^#{1,6}\s*/, "")
        .replace(/\s*#{1,6}\s*$/, "")
        .replace(/^\[|\]$/g, "")
        .replace(/\*{1,3}/g, "")
        .trim();
      const timeLabelMatch = cleanedHeader.match(/\(([^)]*)\)/);
      const titleNoParen = cleanedHeader.replace(/\([^)]*\)/g, "").replace(/[:៖：]/g, " ").replace(/\s{2,}/g, " ").trim();
      currentSceneLabel = titleNoParen || cleanSpokenDialogueText(cleanedHeader);
      currentSceneRawHeader = cleanedHeader;
      currentSceneStageNotes = "";
      currentContextLocation = detectLocation(cleanedHeader);
      if (timeLabelMatch?.[1] && /ល្ងាច|ព្រលប់|យប់|ព្រឹក|ថ្ងៃ/.test(timeLabelMatch[1])) {
        const enriched = detectLocation(`${cleanedHeader} ${timeLabelMatch[1]}`);
        currentContextLocation = enriched;
      }
      currentSceneGroupIndex += 1;
      sawExplicitSceneHeader = sawExplicitSceneHeader || isExplicitSceneHeader;
      const meta: InternalSceneMeta = {
        groupIndex: currentSceneGroupIndex,
        titleKm: currentSceneLabel || `ឈុតទី ${currentSceneGroupIndex}`,
        rawHeader: cleanedHeader,
        stageNotes: "",
        location: currentContextLocation,
        sceneIndices: [],
        speakerKeys: new Set<string>(),
      };
      sceneMetaList.push(meta);
      activeSceneMeta = meta;
      continue;
    }

    // 7. Speaker: dialogue line (supports Khmer `៖`, fullwidth `：`, ASCII `:`, and **bold** wrapper)
    if (speakerPrefixMatch) {
      const rawSpeakerName = speakerPrefixMatch[1].trim();
      const rawSpokenFull = speakerPrefixMatch[2].trim();
      // Extract inline stage direction *(...)* for THIS speaker's emotion/gesture
      const inlineDirs = [...rawSpokenFull.matchAll(/\(([^)]*)\)/g)].map((m) => m[1]).join(" ");
      const def = ensureCharDef(rawSpeakerName);
      const meta = ensureActiveSceneMeta();
      meta.speakerKeys.add(def.key);

      const cleanDialogue = cleanSpokenDialogueText(rawSpokenFull);
      if (!cleanDialogue) continue;

      const locCueSource = sawExplicitSceneHeader
        ? inlineDirs
        : `${inlineDirs} ${rawSpokenFull}`;
      const loc =
        /(village|temple|angkor|porch|mango tree|lake|pond|market|street|forest|mountain|ភូមិ|ប្រាសាទ|ផ្សារ|បឹង|ស្រះ|ផ្ទះឈើ|ព្រៃ|ភ្នំ|វាលស្រែ)/i.test(
          locCueSource
        )
          ? detectLocation(`${meta.rawHeader} ${locCueSource}`)
          : meta.location;

      const emo = detectEmotions(`${inlineDirs} ${rawSpokenFull}`);
      const gest = detectGestures(`${inlineDirs} ${meta.stageNotes}`);
      const sceneArrayIdx = scenes.length;
      meta.sceneIndices.push(sceneArrayIdx);

      scenes.push({
        id: `scan-line-${shotIndex}-${def.key}`,
        shotIndex,
        shotId: `line_${String(shotIndex).padStart(2, "0")}_${def.key}`,
        titleKm: meta.titleKm || `${def.displayName} — ${loc.locationPhrase}`,
        durationSec: Math.min(14, Math.max(3, Math.ceil(cleanDialogue.length / 22) + 2)),
        dialogueRef: meta.titleKm || def.displayName,
        compiledPrompt: `${def.displayName}: ${rawSpokenFull}`,
        transitionOut: "cut",
        location: loc,
        participants: [
          {
            characterKey: def.key,
            characterName: def.displayName,
            matchedCharacterId: def.matchedCharacterId,
            emotion: emo.primary,
            emotionLabelKm: DOLL_EMOTION_CATALOG[emo.primary].labelKm,
            secondaryEmotions: emo.secondary,
            action: gest.primaryAction,
            actionLabelKm: STORY3D_ACTION_CATALOG[gest.primaryAction].labelKm,
            gestures: gest.gestures,
            lineText: cleanDialogue,
            isSpeaking: true,
            evidenceText: inlineDirs || cleanDialogue,
          },
        ],
        speakerCharacterKey: def.key,
        primaryEmotion: emo.primary,
        primaryEmotionLabelKm: DOLL_EMOTION_CATALOG[emo.primary].labelKm,
        subtitleText: cleanDialogue,
      });
      shotIndex += 1;
      continue;
    }

    // 8. Narration line without explicit speaker
    const cleanNarration = cleanSpokenDialogueText(line);
    if (!cleanNarration) continue;
    const def = ensureCharDef("អ្នកនិទានរឿង", "Cambodian narrator");
    const meta = ensureActiveSceneMeta();
    meta.speakerKeys.add(def.key);
    const loc = detectLocation(`${meta.rawHeader} ${line}`);
    const emo = detectEmotions(line);
    const gest = detectGestures(line);
    meta.sceneIndices.push(scenes.length);
    scenes.push({
      id: `scan-nar-${shotIndex}`,
      shotIndex,
      shotId: `nar_${String(shotIndex).padStart(2, "0")}`,
      titleKm: meta.titleKm || `វគ្គទី ${shotIndex} — ${loc.locationPhrase}`,
      durationSec: Math.min(12, Math.max(4, Math.ceil(cleanNarration.length / 20) + 2)),
      dialogueRef: meta.titleKm || "ការនិទានរឿង",
      compiledPrompt: line,
      transitionOut: "cut",
      location: loc,
      participants: [
        {
          characterKey: def.key,
          characterName: def.displayName,
          matchedCharacterId: def.matchedCharacterId,
          emotion: emo.primary,
          emotionLabelKm: DOLL_EMOTION_CATALOG[emo.primary].labelKm,
          secondaryEmotions: emo.secondary,
          action: gest.primaryAction,
          actionLabelKm: STORY3D_ACTION_CATALOG[gest.primaryAction].labelKm,
          gestures: gest.gestures,
          lineText: cleanNarration,
          isSpeaking: true,
          evidenceText: cleanNarration,
        },
      ],
      speakerCharacterKey: def.key,
      primaryEmotion: emo.primary,
      primaryEmotionLabelKm: DOLL_EMOTION_CATALOG[emo.primary].labelKm,
      subtitleText: cleanNarration,
    });
    shotIndex += 1;
  }

  // Build exact per-scene cast groups (who speaks OR is explicitly named in header/stage directions)
  const hasExplicitSceneCasts =
    sawExplicitSceneHeader && sceneMetaList.filter((m) => m.sceneIndices.length > 0).length >= 1;
  const sceneGroups: ScannedSceneGroupSummary[] = [];

  if (scenes.length === 0) {
    warnings.push("សូមបញ្ចូលអត្ថបទសាច់រឿង ឬការសន្ទនាដើម្បីស្កេន");
  } else {
    const allCast = [...charDefs.values()].slice(0, MAX_STAGE_CAST_PER_SCENE);
    for (const meta of sceneMetaList) {
      if (meta.sceneIndices.length === 0) continue;

      const castKeysSet = new Set<string>(meta.speakerKeys);
      const contextHay = `${meta.rawHeader} ${meta.stageNotes}`.toLowerCase();
      if (hasExplicitSceneCasts) {
        for (const def of allCast) {
          if (def.displayName && contextHay.includes(def.displayName.toLowerCase())) {
            castKeysSet.add(def.key);
          }
        }
      } else {
        // Plain dialogue with no explicit scene headers: keep ALL conversation characters on stage
        for (const def of allCast) {
          castKeysSet.add(def.key);
        }
      }

      const sceneCastDefs = [...castKeysSet]
        .map((k) => charDefs.get(k))
        .filter((d): d is CharDefEntry => Boolean(d))
        .slice(0, MAX_STAGE_CAST_PER_SCENE);

      let groupDuration = 0;
      for (const sIdx of meta.sceneIndices) {
        const sc = scenes[sIdx];
        if (!sc) continue;
        // Re-sync location with enriched stage-direction lighting/location when explicit scene headers exist
        if (hasExplicitSceneCasts) {
          sc.location = meta.location;
        }
        groupDuration += sc.durationSec;

        const existingKeys = new Set(sc.participants.map((p) => p.characterKey));
        const listenerEmo = resolveListenerEmotion(sc.primaryEmotion);
        for (const def of sceneCastDefs) {
          if (existingKeys.has(def.key)) continue;
          const listenerGest = detectGestures(meta.stageNotes);
          const isStaticListen = listenerGest.primaryAction === "idle";
          sc.participants.push({
            characterKey: def.key,
            characterName: def.displayName,
            matchedCharacterId: def.matchedCharacterId,
            emotion: listenerEmo,
            emotionLabelKm: DOLL_EMOTION_CATALOG[listenerEmo].labelKm,
            secondaryEmotions: [],
            action: isStaticListen ? "sampeah_rest" : listenerGest.primaryAction,
            actionLabelKm: isStaticListen
              ? STORY3D_ACTION_CATALOG.sampeah_rest.labelKm
              : STORY3D_ACTION_CATALOG[listenerGest.primaryAction].labelKm,
            gestures: [
              {
                action: "sampeah_rest",
                labelKm: "ស្ដាប់ការសន្ទនា",
                cueText: "ស្ដាប់ដោយយកចិត្តទុកដាក់",
              },
            ],
            lineText: "",
            isSpeaking: false,
            evidenceText: "ចូលរួមស្ដាប់ការសន្ទនា",
          });
        }
        if (sc.participants.length >= 3 && sc.location.cameraPreset === "closeup_speaker") {
          sc.location.cameraPreset = "wide";
        } else if (sc.participants.length === 2 && sc.location.cameraPreset === "closeup_speaker") {
          sc.location.cameraPreset = "two_shot";
        }
      }

      sceneGroups.push({
        groupIndex: meta.groupIndex,
        titleKm: meta.titleKm,
        locationId: meta.location.backgroundId,
        locationLabelKm: meta.location.labelKm,
        timeOfDayKm: meta.location.timeOfDayKm,
        characterKeys: sceneCastDefs.map((d) => d.key),
        characterNames: sceneCastDefs.map((d) => d.displayName),
        characterCount: sceneCastDefs.length,
        dialogueTurnCount: meta.sceneIndices.length,
        durationSec: groupDuration,
      });
    }
  }

  return {
    ...finalizeScanResult({
      storyboardId: storyTitleKm ? slugifyKey(storyTitleKm, "scanned_dialogue") : "scanned_dialogue",
      titleKm: storyTitleKm || "សាច់រឿងដែលបានស្កេន",
      format: "dialogue_text",
      charDefs,
      scenes,
      warnings,
    }),
    sceneGroups,
    hasExplicitSceneCasts,
  };
}

function finalizeScanResult(input: {
  storyboardId: string;
  titleKm: string;
  format: ScannedStorySourceFormat;
  aspectRatio?: string;
  resolution?: string;
  fps?: number;
  negativePrompt?: string;
  charDefs: Map<
    string,
    {
      key: string;
      displayName: string;
      description: string;
      age: number | null;
      gender: "male" | "female" | "unknown";
      nationalityHint: "khmer" | "chinese" | "japanese" | "korean" | "indian" | "thai" | "vietnamese" | "filipino" | "malaysian" | "english" | "french" | "russian" | "american" | "mongolian" | "unknown";
      matchedCharacterId: Story3DCharacterId;
    }
  >;
  scenes: ScannedSceneShot[];
  warnings: string[];
}): ScannedStoryResult {
  const uniqueEmotionSet = new Set<DollEmotion>();
  const uniqueLocationSet = new Set<Story3DBackgroundId>();
  const totalDurationSec = input.scenes.reduce((sum, s) => sum + s.durationSec, 0);

  const characters: ScannedCharacterSummary[] = [];

  for (const def of input.charDefs.values()) {
    const emoCounts = new Map<DollEmotion, number>();
    const gesturesMap = new Map<Story3DAction, ScannedGestureItem>();
    const locSet = new Set<Story3DBackgroundId>();
    const lines: ScannedCharacterSummary["lines"] = [];
    let appearanceCount = 0;

    for (const scene of input.scenes) {
      uniqueLocationSet.add(scene.location.backgroundId);
      const p = scene.participants.find((x) => x.characterKey === def.key);
      if (!p) continue;
      appearanceCount += 1;
      uniqueEmotionSet.add(p.emotion);
      emoCounts.set(p.emotion, (emoCounts.get(p.emotion) ?? 0) + 1);
      for (const sec of p.secondaryEmotions) {
        uniqueEmotionSet.add(sec);
      }
      for (const g of p.gestures) {
        if (!gesturesMap.has(g.action)) {
          gesturesMap.set(g.action, g);
        }
      }
      locSet.add(scene.location.backgroundId);
      lines.push({
        shotIndex: scene.shotIndex,
        shotId: scene.shotId,
        titleKm: scene.titleKm,
        emotion: p.emotion,
        action: p.action,
        locationId: scene.location.backgroundId,
        text: p.lineText || p.evidenceText,
        isSpeaking: p.isSpeaking,
      });
    }

    const sortedEmos = [...emoCounts.entries()].sort((a, b) => b[1] - a[1]);
    const dominantEmotion: DollEmotion = sortedEmos[0]?.[0] ?? "calm_peaceful";

    characters.push({
      key: def.key,
      displayName: def.displayName,
      description: def.description,
      age: def.age,
      gender: def.gender,
      nationalityHint: def.nationalityHint,
      matchedCharacterId: def.matchedCharacterId,
      appearanceCount,
      dominantEmotion,
      emotions: sortedEmos.map(([e]) => e),
      gestures: [...gesturesMap.values()],
      locations: [...locSet],
      lines,
    });
  }

  for (const scene of input.scenes) {
    uniqueEmotionSet.add(scene.primaryEmotion);
    uniqueLocationSet.add(scene.location.backgroundId);
  }

  return {
    storyboardId: input.storyboardId,
    titleKm: input.titleKm,
    format: input.format,
    aspectRatio: input.aspectRatio,
    resolution: input.resolution,
    fps: input.fps,
    negativePrompt: input.negativePrompt,
    characters,
    scenes: input.scenes,
    uniqueEmotions: [...uniqueEmotionSet],
    uniqueLocations: [...uniqueLocationSet],
    totalDurationSec,
    warnings: input.warnings,
  };
}

export function scanStoryContent(rawContent: string, filename = ""): ScannedStoryResult {
  const trimmed = rawContent.trim();
  const ext = filename.toLowerCase().split(".").pop() ?? "";

  if (!trimmed) {
    return {
      storyboardId: "empty",
      titleKm: "ឯកសារទទេ",
      format: "dialogue_text",
      characters: [],
      scenes: [],
      uniqueEmotions: [],
      uniqueLocations: [],
      totalDurationSec: 0,
      warnings: ["ឯកសារមិនមានទិន្នន័យសម្រាប់ស្កេនទេ"],
    };
  }

  if (ext === "srt" || /\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.]\d{3}/.test(trimmed)) {
    return parseSrtText(trimmed);
  }

  if (ext === "json" || trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (Array.isArray(parsed)) {
        return parseStoryboardJsonObject({
          storyboard_id: filename.replace(/\.[^.]+$/, "") || "scanned_story",
          shots: parsed,
        });
      }
      if (parsed && typeof parsed === "object") {
        const obj = parsed as Record<string, unknown>;
        if (Array.isArray(obj.shots)) {
          return parseStoryboardJsonObject(obj);
        }
        // Native Story3DProject JSON fallback
        if (Array.isArray(obj.scenes)) {
          const rawScenes = obj.scenes as Array<Record<string, unknown>>;
          const shotAdapters = rawScenes.map((sc, idx) => ({
            shot_index: idx + 1,
            shot_id: cleanText(sc.id) || `scene_${idx + 1}`,
            duration_sec: typeof sc.durationSec === "number" ? sc.durationSec : 6,
            dialogue_ref: cleanText(sc.titleKm),
            compiled_prompt: `${cleanText(sc.titleKm)} ${cleanText(sc.subtitleText)}`,
            dialogue: cleanText(sc.subtitleText),
          }));
          const res = parseStoryboardJsonObject({
            storyboard_id: cleanText(obj.titleKm) || "imported_story3d",
            characters: {},
            shots: shotAdapters,
          });
          return { ...res, format: "story3d_json" };
        }
      }
    } catch {
      // Fall through to dialogue parser if invalid JSON
    }
  }

  return parseDialogueText(trimmed);
}

/**
 * Converts a ScannedStoryResult directly into a ready-to-import Story3DProject
 * preserving single-speaker turn order, matched 3D characters, emotions, gestures,
 * locations, and lighting presets.
 */
export function buildStory3DProjectFromScan(
  scan: ScannedStoryResult,
  overrides: StoryScanBuildOverrides = {}
): Story3DProject {
  const includeAllCast = overrides.includeAllCastInScenes ?? !scan.hasExplicitSceneCasts;
  const fullCast = scan.characters.slice(0, MAX_STAGE_CAST_PER_SCENE);
  const canonicalSlotByCharKey = new Map<string, { x: number; z: number }>();
  const castBasisLength = Math.max(1, fullCast.length);
  fullCast.forEach((ch, idx) => {
    const slot = layoutConversationArc(castBasisLength, idx, 0);
    canonicalSlotByCharKey.set(ch.key, { x: slot.x, z: slot.z });
  });
  const persistentPosByCharKey = new Map<string, { x: number; z: number }>();

  const scenes: Story3DScene[] = scan.scenes.map((shot, sIdx) => {
    const backgroundId =
      overrides.sceneBackgroundMap?.[shot.id] ?? shot.location.backgroundId;
    const lightingMeta =
      STORY3D_LIGHTING_PRESETS.find((p) => p.id === shot.location.lightingPresetId) ??
      STORY3D_LIGHTING_PRESETS[0];

    const stageParticipants = [...shot.participants];
    if (includeAllCast && fullCast.length > 1) {
      const presentKeys = new Set(stageParticipants.map((p) => p.characterKey));
      const listenerEmo = resolveListenerEmotion(shot.primaryEmotion);
      for (const ch of fullCast) {
        if (stageParticipants.length >= MAX_STAGE_CAST_PER_SCENE) break;
        if (presentKeys.has(ch.key)) continue;
        stageParticipants.push({
          characterKey: ch.key,
          characterName: ch.displayName,
          matchedCharacterId: ch.matchedCharacterId,
          emotion: listenerEmo,
          emotionLabelKm: DOLL_EMOTION_CATALOG[listenerEmo].labelKm,
          secondaryEmotions: [],
          action: "sampeah_rest",
          actionLabelKm: STORY3D_ACTION_CATALOG.sampeah_rest.labelKm,
          gestures: [
            {
              action: "sampeah_rest",
              labelKm: "ស្ដាប់ការសន្ទនា",
              cueText: "ស្ដាប់ដោយយកចិត្តទុកដាក់",
            },
          ],
          lineText: "",
          isSpeaking: false,
          evidenceText: "ចូលរួមស្ដាប់ការសន្ទនា",
        });
      }
    }

    // Resolve persistent (x, z) per character: stay at previous mark unless character actually walks
    const positionsByKey = new Map<string, { x: number; z: number }>();
    let fallbackSlotCursor = 0;
    for (const p of stageParticipants) {
      let basePos = persistentPosByCharKey.get(p.characterKey);
      if (!basePos) {
        const canonical = canonicalSlotByCharKey.get(p.characterKey);
        if (canonical) {
          basePos = { x: canonical.x, z: canonical.z };
        } else {
          const fallbackSlot = layoutConversationArc(
            stageParticipants.length,
            fallbackSlotCursor,
            0
          );
          fallbackSlotCursor += 1;
          basePos = { x: fallbackSlot.x, z: fallbackSlot.z };
        }
      }

      let nextPos = { x: basePos.x, z: basePos.z };
      if (p.action === "walk_center") {
        // Explicit walk action: allow smooth step toward center/foreground without colliding
        const walkedX = Number((basePos.x * 0.72).toFixed(2));
        const walkedZ = Number(Math.max(-0.32, Math.min(0.42, basePos.z + 0.14)).toFixed(2));
        const collides = [...positionsByKey.values()].some(
          (other) => Math.hypot(other.x - walkedX, other.z - walkedZ) < 0.75
        );
        if (!collides) {
          nextPos = { x: walkedX, z: walkedZ };
        }
      }

      persistentPosByCharKey.set(p.characterKey, nextPos);
      positionsByKey.set(p.characterKey, nextPos);
    }

    const activeSpeaker =
      stageParticipants.find((p) => p.isSpeaking) ?? stageParticipants[0];
    const speakerPos = activeSpeaker
      ? positionsByKey.get(activeSpeaker.characterKey) ?? { x: 0, z: 0 }
      : { x: 0, z: 0 };

    const actors: Story3DActor[] = stageParticipants.map((p) => {
      const pos = positionsByKey.get(p.characterKey) ?? { x: 0, z: 0 };
      const target = p.isSpeaking ? { x: 0, z: 0.65 } : speakerPos;
      const rawYaw = Math.atan2(target.x - pos.x, target.z - pos.z);
      const facingYaw = Math.max(-1.25, Math.min(1.25, Number(rawYaw.toFixed(2))));

      const resolvedCharId =
        overrides.characterMap?.[p.characterKey] ?? p.matchedCharacterId;
      const resolvedEmotion =
        p.isSpeaking && overrides.sceneEmotionMap?.[shot.id]
          ? overrides.sceneEmotionMap[shot.id]
          : p.emotion;
      const resolvedAction: Story3DAction =
        p.isSpeaking && p.action === "idle" && shot.subtitleText.trim().length > 0
          ? "talk"
          : p.action;

      return {
        id: `scan-act-${sIdx + 1}-${p.characterKey}`,
        characterId: resolvedCharId,
        x: pos.x,
        z: pos.z,
        facingYaw,
        scale: 1,
        emotion: resolvedEmotion,
        action: resolvedAction,
        isSpeaking: p.isSpeaking,
      };
    });

    const cameraPreset: Story3DCameraPreset =
      actors.length >= 3
        ? "wide"
        : actors.length === 2 && shot.location.cameraPreset === "closeup_speaker"
          ? "two_shot"
          : shot.location.cameraPreset;

    return {
      id: `scan-sc-${sIdx + 1}-${shot.shotId}`,
      titleKm: shot.titleKm,
      durationSec: shot.durationSec,
      backgroundId,
      cameraPreset,
      subtitleText: shot.subtitleText,
      lighting: { ...lightingMeta.settings },
      socialLife: true,
      autoLife: false,
      promptWorkflowSync: true,
      actors,
    };
  });

  return {
    version: 1,
    titleKm: scan.titleKm || "សាច់រឿងដែលបានស្កេន",
    updatedAt: new Date().toISOString(),
    lockConsistency: true,
    scenes,
  };
}
