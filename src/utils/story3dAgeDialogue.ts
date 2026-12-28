import type { SocialPaceMode } from "./story3dSocialLife.ts";
import type { SocialDialogueTopic } from "./story3dSocialDialogue.ts";
import {
  mergeUniqueKhmerLines,
  type AgeStageDialogueExpansion,
} from "./story3dAgeDialoguePackTypes.ts";
import {
  CHILD_5Y_EXPANSION,
  INFANT_8M_EXPANSION,
} from "./story3dAgeDialoguePackInfantChild.ts";
import {
  TEEN_14Y_EXPANSION,
  YOUNG_22_23Y_EXPANSION,
} from "./story3dAgeDialoguePackTeenYoung.ts";
import {
  ADULT_38Y_EXPANSION,
  MID_54Y_EXPANSION,
} from "./story3dAgeDialoguePackAdultMid.ts";
import {
  ELDER_83Y_EXPANSION,
  SENIOR_68_69Y_EXPANSION,
} from "./story3dAgeDialoguePackSeniorElder.ts";
import { FAMILY_DINNER_EXPANSIONS } from "./story3dAgeDialoguePackDinner.ts";
import { HAPPY_JOY_EXPANSIONS } from "./story3dAgeDialoguePackHappyJoy.ts";
import { TEEN_15Y_FUN_PACK } from "./story3dAgeDialoguePackTeen15y.ts";
import { UNHAPPY_SAD_EXPANSIONS } from "./story3dAgeDialoguePackUnhappySad.ts";
import { ANGRY_EXPANSIONS } from "./story3dAgeDialoguePackAngry.ts";
import { OUTING_WALK_EXPANSIONS } from "./story3dAgeDialoguePackOuting.ts";
import { FEAR_SCARED_EXPANSIONS } from "./story3dAgeDialoguePackFear.ts";
import { INQUIRY_QUESTION_EXPANSIONS } from "./story3dAgeDialoguePackQuestions.ts";
import { REPLY_ANSWER_EXPANSIONS } from "./story3dAgeDialoguePackAnswers.ts";
import { APOLOGY_FORGIVE_EXPANSIONS } from "./story3dAgeDialoguePackApology.ts";
import { FORGIVENESS_EXPANSIONS } from "./story3dAgeDialoguePackForgiveness.ts";
import { UNFORGIVING_EXPANSIONS } from "./story3dAgeDialoguePackUnforgiving.ts";
import { AGREE_DISAGREE_EXPANSIONS } from "./story3dAgeDialoguePackAgreeDisagree.ts";
import { RESOLVE_REFUSE_EXPANSIONS } from "./story3dAgeDialoguePackResolve.ts";
import { GO_NOT_GO_EXPANSIONS } from "./story3dAgeDialoguePackGoNotGo.ts";
import {
  COMEDY_CHILD_5Y_EXPANSION,
  COMEDY_INFANT_8M_EXPANSION,
  COMEDY_TEEN_14Y_EXPANSION,
  COMEDY_YOUNG_22_23Y_EXPANSION,
} from "./story3dAgeDialoguePackComedyYoung.ts";
import {
  COMEDY_ADULT_38Y_EXPANSION,
  COMEDY_ELDER_83Y_EXPANSION,
  COMEDY_MID_54Y_EXPANSION,
  COMEDY_SENIOR_68_69Y_EXPANSION,
} from "./story3dAgeDialoguePackComedyMature.ts";
import { DOUBLE_INFANT_8M_EXPANSION } from "./story3dAgeDialoguePackDoubleInfant8m.ts";
import { DOUBLE_CHILD_5Y_EXPANSION } from "./story3dAgeDialoguePackDoubleChild5y.ts";
import { DOUBLE_TEEN_14Y_EXPANSION } from "./story3dAgeDialoguePackDoubleTeen14y.ts";
import { DOUBLE_YOUNG_22_23Y_EXPANSION } from "./story3dAgeDialoguePackDoubleYoung22y.ts";
import { DOUBLE_ADULT_38Y_EXPANSION } from "./story3dAgeDialoguePackDoubleAdult38y.ts";
import { DOUBLE_MID_54Y_EXPANSION } from "./story3dAgeDialoguePackDoubleMid54y.ts";
import { DOUBLE_SENIOR_68_69Y_EXPANSION } from "./story3dAgeDialoguePackDoubleSenior69y.ts";
import { DOUBLE_ELDER_83Y_EXPANSION } from "./story3dAgeDialoguePackDoubleElder83y.ts";
import { DOUBLE_V2_INFANT_8M_EXPANSION } from "./story3dAgeDialoguePackDoubleV2Infant8m.ts";
import { DOUBLE_V2_CHILD_5Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV2Child5y.ts";
import { DOUBLE_V2_TEEN_14Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV2Teen14y.ts";
import { DOUBLE_V2_YOUNG_22_23Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV2Young22y.ts";
import { DOUBLE_V2_ADULT_38Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV2Adult38y.ts";
import { DOUBLE_V2_MID_54Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV2Mid54y.ts";
import { DOUBLE_V2_SENIOR_68_69Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV2Senior69y.ts";
import { DOUBLE_V2_ELDER_83Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV2Elder83y.ts";
import { DOUBLE_V3_INFANT_8M_EXPANSION } from "./story3dAgeDialoguePackDoubleV3Infant8m.ts";
import { DOUBLE_V3_CHILD_5Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV3Child5y.ts";
import { DOUBLE_V3_TEEN_14Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV3Teen14y.ts";
import { DOUBLE_V3_YOUNG_22_23Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV3Young22y.ts";
import { DOUBLE_V3_ADULT_38Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV3Adult38y.ts";
import { DOUBLE_V3_MID_54Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV3Mid54y.ts";
import { DOUBLE_V3_SENIOR_68_69Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV3Senior69y.ts";
import { DOUBLE_V3_ELDER_83Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV3Elder83y.ts";
import { DOUBLE_V4_INFANT_8M_EXPANSION } from "./story3dAgeDialoguePackDoubleV4Infant8m.ts";
import { DOUBLE_V4_CHILD_5Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV4Child5y.ts";
import { DOUBLE_V4_TEEN_14Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV4Teen14y.ts";
import { DOUBLE_V4_YOUNG_22_23Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV4Young22y.ts";
import { DOUBLE_V4_ADULT_38Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV4Adult38y.ts";
import { DOUBLE_V4_MID_54Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV4Mid54y.ts";
import { DOUBLE_V4_SENIOR_68_69Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV4Senior69y.ts";
import { DOUBLE_V4_ELDER_83Y_EXPANSION } from "./story3dAgeDialoguePackDoubleV4Elder83y.ts";
import {
  getQaAnswersForStageGender,
  getQaQuestionsForStageGender,
} from "./story3dAgeQaCatalog.ts";

export type AgeSpeechStageId =
  | "infant_8m"
  | "child_5y"
  | "teen_14y"
  | "young_22_23y"
  | "adult_38y"
  | "mid_54y"
  | "senior_68_69y"
  | "elder_83y";

export interface AgeSpeechStageMeta {
  id: AgeSpeechStageId;
  ageRangeLabelKm: string;
  shortAgeKm: string;
  representativeAgeYears: number;
  stageLabelKm: string;
  speechStyleKm: string;
  characteristicsKm: string;
  pronounSelfMaleKm: string;
  pronounSelfFemaleKm: string;
  toneHintEn: string;
  paceMode: SocialPaceMode;
  speechDurationMult: number;
  exampleLineMaleKm: string;
  exampleLineFemaleKm: string;
}

export interface CharacterAgeSpeechProfile {
  characterId: string;
  stageId: AgeSpeechStageId;
  ageMonths: number;
  ageYears: number;
  ageLabelKm: string;
  stageLabelKm: string;
  speechStyleKm: string;
  characteristicsKm: string;
  gender: "male" | "female";
  pronounSelfKm: string;
  exampleLineKm: string;
  paceMode: SocialPaceMode;
  speechDurationMult: number;
  isExplicitAge: boolean;
}

export interface AgeSpeechPairRelation {
  speaker: CharacterAgeSpeechProfile;
  partner: CharacterAgeSpeechProfile | null;
  relation: "infant" | "to_elder" | "to_younger" | "to_child" | "peer";
  selfPronounKm: string;
  partnerAddressKm: string;
  greetingWordKm: string;
  isSpeakingToElder: boolean;
  isSpeakingToYounger: boolean;
  isPeer: boolean;
}

export const AGE_SPEECH_STAGE_ORDER: readonly AgeSpeechStageId[] = [
  "infant_8m",
  "child_5y",
  "teen_14y",
  "young_22_23y",
  "adult_38y",
  "mid_54y",
  "senior_68_69y",
  "elder_83y",
];

export const AGE_SPEECH_STAGES: Readonly<Record<AgeSpeechStageId, AgeSpeechStageMeta>> = {
  infant_8m: {
    id: "infant_8m",
    ageRangeLabelKm: "៨ខែ – ២ឆ្នាំ",
    shortAgeKm: "៨ខែ",
    representativeAgeYears: 0.67,
    stageLabelKm: "ទារក",
    speechStyleKm: "និយាយរញ៉េរញ៉ៃ ហៅម៉ាក់ៗ ប៉ាប៉ា ពាក្យខ្លីៗ១–២ម៉ាត់ & សើចហិហិ",
    characteristicsKm: "ពាក្យខ្លីៗ គួរឱ្យស្រឡាញ់ ផ្អែម និងរហ័សទាក់ទាញចំណាប់អារម្មណ៍",
    pronounSelfMaleKm: "កូន / អូន",
    pronounSelfFemaleKm: "កូន / អូន",
    toneHintEn: "8-month-old baby babbling, cooing, short 1-2 word calls, giggling",
    paceMode: "banter",
    speechDurationMult: 0.85,
    exampleLineMaleKm: "អ៊ូ... ប៉ាប៉ា ម៉ាក់ៗ! ហិហិ!",
    exampleLineFemaleKm: "ម៉ាក់ៗ... អាអ៊ូ! សប្បាយណាស់!",
  },
  child_5y: {
    id: "child_5y",
    ageRangeLabelKm: "៣ – ៩ឆ្នាំ",
    shortAgeKm: "៥ឆ្នាំ",
    representativeAgeYears: 5,
    stageLabelKm: "កុមារ",
    speechStyleKm: "សាមញ្ញ រពឹស ចង់ដឹងចង់ឃើញ សួរ «ហេតុអី?» «វ៉ោវ!» និងបបួលរត់លេង",
    characteristicsKm: "ប្រើពាក្យងាយយល់ ទឹកដមរំភើប សួរញឹកញាប់ និងគោរពចាស់ទុំ",
    pronounSelfMaleKm: "ខ្ញុំ / កូន",
    pronounSelfFemaleKm: "ខ្ញុំ / កូន",
    toneHintEn: "playful curious 5-year-old child, simple excited questions",
    paceMode: "banter",
    speechDurationMult: 0.9,
    exampleLineMaleKm: "វ៉ោវ! នោះអ្វីហ្នឹង? តោះរត់លេងគ្នា!",
    exampleLineFemaleKm: "ជម្រាបសួរ! ថ្ងៃនេះខ្ញុំសប្បាយចិត្តណាស់!",
  },
  teen_14y: {
    id: "teen_14y",
    ageRangeLabelKm: "១០ – ១៧ឆ្នាំ",
    shortAgeKm: "១៤ឆ្នាំ",
    representativeAgeYears: 14,
    stageLabelKm: "យុវវ័យ",
    speechStyleKm: "រស់រវើក ភាសាសិស្សសាលា ឡូយៗ រួសរាយជាមួយមិត្ត តែសុភាពជាមួយចាស់",
    characteristicsKm: "និយាយលឿនល្មម និយាយពីមេរៀន មិត្តភក្ដិ នំ និងការដើរលេង",
    pronounSelfMaleKm: "ខ្ញុំ",
    pronounSelfFemaleKm: "ខ្ញុំ",
    toneHintEn: "expressive 14-year-old student, energetic casual-polite speech",
    paceMode: "banter",
    speechDurationMult: 0.94,
    exampleLineMaleKm: "សួស្ដីមិត្ត! ថ្ងៃនេះរៀនចប់ហើយ ឡូយមែន!",
    exampleLineFemaleKm: "ជម្រាបសួរ! ខ្ញុំទើបចេញពីសាលារៀនថ្មីៗ!",
  },
  young_22_23y: {
    id: "young_22_23y",
    ageRangeLabelKm: "១៨ – ២៩ឆ្នាំ",
    shortAgeKm: "២២–២៣ឆ្នាំ",
    representativeAgeYears: 23,
    stageLabelKm: "យុវជន",
    speechStyleKm: "ទាន់សម័យ មានទំនុកចិត្ត រួសរាយ និយាយពីក្ដីស្រមៃ កាហ្វេ និងការងារ",
    characteristicsKm: "បត់បែនតាមវ័យដៃគូ (ជម្រាបសួរចាស់ទុំ / សួស្ដីមិត្តភក្ដិ)",
    pronounSelfMaleKm: "ខ្ញុំ",
    pronounSelfFemaleKm: "ខ្ញុំ",
    toneHintEn: "warm confident 22-23 year old young adult, modern natural Khmer",
    paceMode: "balanced",
    speechDurationMult: 0.98,
    exampleLineMaleKm: "សួស្ដីមិត្ត! តោះទៅផឹកកាហ្វេជជែកពីគម្រោងថ្មី!",
    exampleLineFemaleKm: "សួស្ដី! ថ្ងៃនេះពិតជាស្រស់ស្រាយ សមនឹងក្ដីស្រមៃយើង!",
  },
  adult_38y: {
    id: "adult_38y",
    ageRangeLabelKm: "៣០ – ៤៦ឆ្នាំ",
    shortAgeKm: "៣៨ឆ្នាំ",
    representativeAgeYears: 38,
    stageLabelKm: "មជ្ឈិមវ័យ",
    speechStyleKm: "ម៉ឺងម៉ាត់ ច្បាស់លាស់ កក់ក្ដៅ គិតគូរពីគ្រួសារ ការងារ និងសុខភាព",
    characteristicsKm: "ទឹកដមរឹងមាំ ផ្ដល់ទំនុកចិត្ត ណែនាំដោយអំណត់ និងសុភាព",
    pronounSelfMaleKm: "ខ្ញុំ / បង",
    pronounSelfFemaleKm: "ខ្ញុំ / បង",
    toneHintEn: "composed mature 38-year-old adult, caring steady practical tone",
    paceMode: "balanced",
    speechDurationMult: 1.03,
    exampleLineMaleKm: "សុខសប្បាយជាទេបងប្អូន? កុំបារម្ភអី ខ្ញុំជួយមើលថែបាន។",
    exampleLineFemaleKm: "សុខសប្បាយទេ? កុំភ្លេចថែរក្សាសុខភាព និងសម្រាកផងណា។",
  },
  mid_54y: {
    id: "mid_54y",
    ageRangeLabelKm: "៤៧ – ៦២ឆ្នាំ",
    shortAgeKm: "៥៤ឆ្នាំ",
    representativeAgeYears: 54,
    stageLabelKm: "ចាស់ទុំ",
    speechStyleKm: "ស្ងប់ស្ងាត់ មានបទពិសោធន៍ ផ្ដល់ដំបូន្មានចិត្តត្រជាក់ និងឱ្យតម្លៃគ្រួសារ",
    characteristicsKm: "និយាយមួយៗ ទន់ភ្លន់ រំលឹកតម្លៃសុខភាព សាមគ្គីភាព និងការដឹងគុណ",
    pronounSelfMaleKm: "ខ្ញុំ / ពូ / អ៊ំ",
    pronounSelfFemaleKm: "ខ្ញុំ / មីង / អ៊ំ",
    toneHintEn: "calm experienced 54-year-old midlife adult, reflective warm advice",
    paceMode: "reflective",
    speechDurationMult: 1.1,
    exampleLineMaleKm: "ធ្វើអ្វីៗដោយចិត្តត្រជាក់ ពេលវេលានឹងជួយឱ្យគ្រប់យ៉ាងល្អ។",
    exampleLineFemaleKm: "អរគុណដែលនៅចងចាំគ្នា សំខាន់គឺចិត្តស្ងប់ និងសុខភាពល្អ។",
  },
  senior_68_69y: {
    id: "senior_68_69y",
    ageRangeLabelKm: "៦៣ – ៧៥ឆ្នាំ",
    shortAgeKm: "៦៨–៦៩ឆ្នាំ",
    representativeAgeYears: 69,
    stageLabelKm: "វ័យចំណាស់",
    speechStyleKm: "ភាសាលោកតា/លោកយាយ កក់ក្ដៅ មេត្តា សួរ «ហូបបាយនៅចៅ?» និងរំលឹករឿងចាស់",
    characteristicsKm: "ប្រើសព្វនាម «តា/យាយ» ហៅក្មេងៗថា «ចៅ» និយាយយឺតៗផ្អែមល្ហែម",
    pronounSelfMaleKm: "តា",
    pronounSelfFemaleKm: "យាយ",
    toneHintEn: "warm affectionate 68-69 year old grandparent, unhurried nostalgic Khmer",
    paceMode: "reflective",
    speechDurationMult: 1.18,
    exampleLineMaleKm: "ចៅអើយ ហូបបាយហើយឬនៅ? មកអង្គុយជិតតាមក!",
    exampleLineFemaleKm: "មកអង្គុយជិតយាយមកចៅ យាយនឹកកូនចៅណាស់!",
  },
  elder_83y: {
    id: "elder_83y",
    ageRangeLabelKm: "៧៦ – ៨៣+ឆ្នាំ",
    shortAgeKm: "៨៣ឆ្នាំ",
    representativeAgeYears: 83,
    stageLabelKm: "ព្រឹទ្ធាចារ្យ",
    speechStyleKm: "យឺតៗ គតិបណ្ឌិត ពាក្យជូនពរ សណ្ដាប់ធ្នាប់បុរាណ និងឆ្លងកាត់ជីវិតវែងឆ្ងាយ",
    characteristicsKm: "និយាយមួយៗ ច្បាស់ ជ្រាលជ្រៅ តែងផ្ដល់ពរជ័យ និងមេរៀនជីវិតដល់កូនចៅ",
    pronounSelfMaleKm: "តា",
    pronounSelfFemaleKm: "យាយ",
    toneHintEn: "wise dignified 83-year-old elder, very slow gentle blessing-filled cadence",
    paceMode: "reflective",
    speechDurationMult: 1.28,
    exampleLineMaleKm: "ជីវិតឆ្លងកាត់ច្រើនណាស់... សូមជូនពរចៅៗមានសុខភាពល្អ។",
    exampleLineFemaleKm: "យាយកាន់ឈើច្រត់ដើរយឺតៗ តែសប្បាយចិត្តឃើញកូនចៅស្រឡាញ់គ្នា។",
  },
};

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

export function toKhmerDigits(value: number): string {
  return String(Math.round(value)).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)] ?? d);
}

export function inferCharacterGender(
  characterId: string,
  archetypeKm?: string
): "male" | "female" {
  const id = (characterId || "").toLowerCase();
  const arch = (archetypeKm || "").toLowerCase();

  if (
    id.includes("female") ||
    id.includes("woman") ||
    id.includes("girl") ||
    id.includes("grandma") ||
    id.includes("apsara") ||
    id.includes("lotus") ||
    id.includes("yurei") ||
    id.includes("bride") ||
    id.includes("mother") ||
    id.includes("sister") ||
    arch.includes("លោកយាយ") ||
    arch.includes("ស្ត្រី") ||
    arch.includes("នារី") ||
    arch.includes("យុវតី") ||
    arch.includes("កុមារី") ||
    arch.includes("ទារិកា") ||
    arch.includes("ម៉ាក់")
  ) {
    return "female";
  }

  return "male";
}

export function mapAgeMonthsToSpeechStage(ageMonths: number): AgeSpeechStageId {
  const m = Number.isFinite(ageMonths) ? Math.max(0, ageMonths) : 38 * 12;
  if (m < 30) return "infant_8m"; // < 2.5y (8 months cohort)
  if (m < 120) return "child_5y"; // 2.5y - 9.9y (5 years cohort)
  if (m < 216) return "teen_14y"; // 10y - 17.9y (14 years cohort)
  if (m < 360) return "young_22_23y"; // 18y - 29.9y (22-23 years cohort)
  if (m < 564) return "adult_38y"; // 30y - 46.9y (38 years cohort)
  if (m < 756) return "mid_54y"; // 47y - 62.9y (54 years cohort)
  if (m < 912) return "senior_68_69y"; // 63y - 75.9y (68-69 years cohort)
  return "elder_83y"; // 76y - 83+ years cohort
}

function buildProfileFromAgeMonths(params: {
  characterId: string;
  ageMonths: number;
  gender: "male" | "female";
  isExplicitAge: boolean;
  forcedStageId?: AgeSpeechStageId;
}): CharacterAgeSpeechProfile {
  const clampedMonths = Math.max(8, Math.min(83 * 12, Math.round(params.ageMonths)));
  const stageId = params.forcedStageId ?? mapAgeMonthsToSpeechStage(clampedMonths);
  const meta = AGE_SPEECH_STAGES[stageId];
  const ageYears = params.forcedStageId
    ? meta.representativeAgeYears
    : clampedMonths < 24
      ? Number((clampedMonths / 12).toFixed(2))
      : Math.round(clampedMonths / 12);
  const ageLabelKm = params.forcedStageId
    ? meta.shortAgeKm
    : clampedMonths < 24
      ? `${toKhmerDigits(clampedMonths)}ខែ`
      : `${toKhmerDigits(Math.round(clampedMonths / 12))}ឆ្នាំ`;

  return {
    characterId: params.characterId,
    stageId,
    ageMonths: params.forcedStageId ? Math.round(meta.representativeAgeYears * 12) : clampedMonths,
    ageYears,
    ageLabelKm,
    stageLabelKm: meta.stageLabelKm,
    speechStyleKm: meta.speechStyleKm,
    characteristicsKm: meta.characteristicsKm,
    gender: params.gender,
    pronounSelfKm:
      params.gender === "female" ? meta.pronounSelfFemaleKm : meta.pronounSelfMaleKm,
    exampleLineKm:
      params.gender === "female" ? meta.exampleLineFemaleKm : meta.exampleLineMaleKm,
    paceMode: meta.paceMode,
    speechDurationMult: meta.speechDurationMult,
    isExplicitAge: params.isExplicitAge || Boolean(params.forcedStageId),
  };
}

/**
 * Resolves a character's exact age (8 months -> 83 years) and Khmer speaking style
 * from its characterId and optional Khmer archetype description.
 */
export function resolveCharacterAgeInfo(
  characterId: string,
  archetypeKm?: string,
  forcedStageId?: AgeSpeechStageId | null
): CharacterAgeSpeechProfile {
  const rawId = (characterId || "").trim();
  const id = rawId.toLowerCase();
  const arch = (archetypeKm || "").toLowerCase();
  const gender = inferCharacterGender(rawId, archetypeKm);

  if (forcedStageId && AGE_SPEECH_STAGES[forcedStageId]) {
    const meta = AGE_SPEECH_STAGES[forcedStageId];
    return buildProfileFromAgeMonths({
      characterId: rawId,
      ageMonths: Math.round(meta.representativeAgeYears * 12),
      gender,
      isExplicitAge: true,
      forcedStageId,
    });
  }

  // 1) Explicit month token: e.g. *_baby_8m, *_18m
  const monthMatch = id.match(/(?:^|[_-])(\d{1,2})m(?:$|[_-])/);
  if (monthMatch) {
    const months = Number(monthMatch[1]);
    if (Number.isFinite(months) && months >= 1 && months <= 36) {
      return buildProfileFromAgeMonths({
        characterId: rawId,
        ageMonths: months,
        gender,
        isExplicitAge: true,
      });
    }
  }

  // 2) Explicit year token: e.g. *_5y, *_14y, *_22y, *_23y, *_38y, *_54y, *_68y, *_69y, *_83y
  const yearMatch = id.match(/(?:^|[_-])(\d{1,3})y(?:$|[_-])/);
  if (yearMatch) {
    const years = Number(yearMatch[1]);
    if (Number.isFinite(years) && years >= 1 && years <= 110) {
      return buildProfileFromAgeMonths({
        characterId: rawId,
        ageMonths: years * 12,
        gender,
        isExplicitAge: true,
      });
    }
  }

  // 3) Infer well-known classic / mythic character IDs & Khmer archetype words
  if (id.includes("baby") || id.includes("infant") || arch.includes("ទារក") || arch.includes("ទារិកា")) {
    return buildProfileFromAgeMonths({ characterId: rawId, ageMonths: 8, gender, isExplicitAge: false });
  }
  if (id.includes("toddler") || arch.includes("កូនតូច")) {
    return buildProfileFromAgeMonths({ characterId: rawId, ageMonths: 24, gender, isExplicitAge: false });
  }
  if (
    id.includes("golden_khmer_boy") ||
    id.includes("krama_boy") ||
    id.includes("_kid") ||
    id.includes("kid_") ||
    id.includes("child") ||
    id === "elephant" ||
    arch.includes("កុមារ") ||
    arch.includes("រពឹស")
  ) {
    return buildProfileFromAgeMonths({ characterId: rawId, ageMonths: 5 * 12, gender, isExplicitAge: false });
  }
  if (id.includes("teen") || id.includes("student") || arch.includes("សិស្ស") || arch.includes("យុវវ័យ")) {
    return buildProfileFromAgeMonths({ characterId: rawId, ageMonths: 14 * 12, gender, isExplicitAge: false });
  }
  if (id === "lotus" || id.includes("youth") || id.includes("young") || arch.includes("យុវជន") || arch.includes("យុវនារី")) {
    return buildProfileFromAgeMonths({
      characterId: rawId,
      ageMonths: (gender === "female" ? 22 : 23) * 12,
      gender,
      isExplicitAge: false,
    });
  }
  if (
    id.includes("grandma") ||
    id.includes("grandpa") ||
    id.includes("elder") ||
    id.includes("senior") ||
    arch.includes("លោកតា") ||
    arch.includes("លោកយាយ") ||
    arch.includes("ព្រឹទ្ធាចារ្យ")
  ) {
    const isVeryOld = arch.includes("ព្រឹទ្ធាចារ្យ") || arch.includes("ឈើច្រត់");
    return buildProfileFromAgeMonths({
      characterId: rawId,
      ageMonths: (isVeryOld ? 83 : gender === "female" ? 68 : 69) * 12,
      gender,
      isExplicitAge: false,
    });
  }
  if (arch.includes("ចាស់ទុំ")) {
    return buildProfileFromAgeMonths({ characterId: rawId, ageMonths: 54 * 12, gender, isExplicitAge: false });
  }

  return buildProfileFromAgeMonths({
    characterId: rawId,
    ageMonths: 38 * 12,
    gender,
    isExplicitAge: false,
  });
}

export function getAgeSpeechRateMultiplier(
  ageInfo?: CharacterAgeSpeechProfile | null
): number {
  return ageInfo?.speechDurationMult ?? 1.0;
}

export function resolveAgeSpeechPair(
  speaker: CharacterAgeSpeechProfile,
  partner?: CharacterAgeSpeechProfile | null
): AgeSpeechPairRelation {
  if (speaker.stageId === "infant_8m") {
    const partnerAddress =
      !partner
        ? "ម៉ាក់ៗ"
        : partner.stageId === "senior_68_69y" || partner.stageId === "elder_83y"
          ? partner.gender === "female"
            ? "យាយៗ"
            : "តាៗ"
          : partner.gender === "female"
            ? "ម៉ាក់ៗ"
            : "ប៉ាប៉ា";
    return {
      speaker,
      partner: partner ?? null,
      relation: "infant",
      selfPronounKm: "កូន",
      partnerAddressKm: partnerAddress,
      greetingWordKm: partnerAddress,
      isSpeakingToElder: false,
      isSpeakingToYounger: false,
      isPeer: false,
    };
  }

  if (!partner) {
    const isGrand =
      speaker.stageId === "senior_68_69y" || speaker.stageId === "elder_83y";
    return {
      speaker,
      partner: null,
      relation: "peer",
      selfPronounKm: isGrand ? (speaker.gender === "female" ? "យាយ" : "តា") : "ខ្ញុំ",
      partnerAddressKm: isGrand ? "ចៅ" : "អ្នក",
      greetingWordKm: isGrand ? "សុខសប្បាយទេ" : "សួស្ដី",
      isSpeakingToElder: false,
      isSpeakingToYounger: false,
      isPeer: true,
    };
  }

  const diffYears = (partner.ageMonths - speaker.ageMonths) / 12;

  // Speaking to a significantly older person
  if (diffYears >= 12) {
    let partnerAddress = partner.gender === "female" ? "បង" : "បង";
    if (partner.ageYears >= 60) {
      partnerAddress = partner.gender === "female" ? "លោកយាយ" : "លោកតា";
    } else if (partner.ageYears >= 45) {
      partnerAddress = partner.gender === "female" ? "អ៊ំស្រី" : "អ៊ំ";
    } else if (partner.ageYears >= 28 && speaker.ageYears <= 18) {
      partnerAddress = partner.gender === "female" ? "មីង" : "ពូ";
    }
    const selfPronoun =
      speaker.ageYears <= 10 || partner.ageYears >= 60
        ? partner.ageYears >= 60
          ? "ចៅ"
          : "កូន"
        : "ខ្ញុំ";
    return {
      speaker,
      partner,
      relation: "to_elder",
      selfPronounKm: selfPronoun,
      partnerAddressKm: partnerAddress,
      greetingWordKm: "ជម្រាបសួរ",
      isSpeakingToElder: true,
      isSpeakingToYounger: false,
      isPeer: false,
    };
  }

  // Speaking to an infant or young child
  if (partner.stageId === "infant_8m" || partner.stageId === "child_5y") {
    const isGrand = speaker.ageYears >= 60;
    const isMidOrAdult = speaker.ageYears >= 30;
    const selfPronoun = isGrand
      ? speaker.gender === "female"
        ? "យាយ"
        : "តា"
      : isMidOrAdult
        ? speaker.gender === "female"
          ? "ម៉ាក់"
          : "ប៉ា"
        : "បង";
    const partnerAddress =
      isGrand ? "ចៅ" : partner.stageId === "infant_8m" ? "អូនតូច" : isMidOrAdult ? "កូន" : "ប្អូន";
    return {
      speaker,
      partner,
      relation: "to_child",
      selfPronounKm: selfPronoun,
      partnerAddressKm: partnerAddress,
      greetingWordKm: "សួស្ដី",
      isSpeakingToElder: false,
      isSpeakingToYounger: true,
      isPeer: false,
    };
  }

  // Speaking to someone noticeably younger (teens/young adults/adults)
  if (diffYears <= -12) {
    const isGrand = speaker.ageYears >= 60;
    const isMid = speaker.ageYears >= 47;
    const selfPronoun = isGrand
      ? speaker.gender === "female"
        ? "យាយ"
        : "តា"
      : isMid
        ? speaker.gender === "female"
          ? "មីង"
          : "ពូ"
        : "បង";
    const partnerAddress = isGrand ? "ចៅ" : isMid ? "ក្មួយ" : "ប្អូន";
    return {
      speaker,
      partner,
      relation: "to_younger",
      selfPronounKm: selfPronoun,
      partnerAddressKm: partnerAddress,
      greetingWordKm: isGrand ? "សុខសប្បាយទេ" : "សួស្ដី",
      isSpeakingToElder: false,
      isSpeakingToYounger: true,
      isPeer: false,
    };
  }

  // Same-generation peer
  const isGrandPeer = speaker.ageYears >= 63 && partner.ageYears >= 63;
  return {
    speaker,
    partner,
    relation: "peer",
    selfPronounKm: isGrandPeer ? "ខ្ញុំ" : "ខ្ញុំ",
    partnerAddressKm: isGrandPeer
      ? partner.gender === "female"
        ? "យាយ"
        : "តា"
      : speaker.ageYears <= 18
        ? "មិត្ត"
        : "អ្នក",
    greetingWordKm: isGrandPeer ? "ជម្រាបសួរ" : "សួស្ដី",
    isSpeakingToElder: false,
    isSpeakingToYounger: false,
    isPeer: true,
  };
}

function getAgeOpenings(pair: AgeSpeechPairRelation): readonly string[] {
  const { speaker, partnerAddressKm: addr, selfPronounKm: self } = pair;
  const polite = speaker.gender === "female" ? "ចាស" : "បាទ";
  const isFemale = speaker.gender === "female";
  switch (speaker.stageId) {
    case "infant_8m":
      return [
        `${addr}! អាអ៊ូ!`,
        `${addr}... ហិហិ!`,
        `អ៊ែ... ${addr} មើលនុះ!`,
        `អ៊ូ... ញ៉ាំៗ ${addr}!`,
        `ហិហិ! លេងជាមួយ ${addr}!`,
        `អា... ប៉ាៗ ម៉ាក់ៗ!`,
        `អ៊ូយ... ចង់ឱប ${addr}!`,
        `ហិហិ! ថ្ពាល់ក្រហមៗ!`,
        `អាអ៊ូ! ${addr}ញញឹម!`,
        `ហិហិ! តុក្កតាៗ!`,
        `អ៊ែ... ចង់លើកពរ!`,
        `អា... មើលផ្កា!`,
        `ហិហិ! ទះដៃប៉ាក់ៗ ${addr}!`,
        `អ៊ូ... អាប៉ាៗ មកៗ!`,
        `ម៉ាក់ៗ... កូនស្រឡាញ់!`,
        `អ៊ែហិ! ជើងតូចៗទាត់ៗ!`,
        `អាអ៊ូ... ភ្នែកមូលៗមើល ${addr}!`,
        `ហិហិ! ចង់ជិះក${addr}!`,
        `អ៊ូ... ទឹកដោះគោ ម៉ាំៗ!`,
        `អា... បក្សីៗ ហើរៗ!`,
        `ហិហិ! បិទពួន ជួបហើយ!`,
        `អ៊ែ... ងងុយគេងហើយ ${addr}!`,
        `អាអ៊ូ! ស្រឡាញ់${addr}ខ្លាំង!`,
        `ហិហិ! ប៉ោងៗ លេងបាល់!`,
        `អ៊ូៗ... ច្រមុះតូចៗ ${addr}!`,
        `អា... ដៃតូចៗកាន់${addr}!`,
        `ហិហិ! រំភើបឡើងទះដៃ!`,
        `អ៊ែ... ប៉ាប៉ា នាំដើរលេង!`,
        `ម៉ាក់ៗ... ហិហិ ចង់ឱប!`,
        `អាអ៊ូ! ភ្លេងពិរោះៗ!`,
        `អ៊ូ... ចង្អុលមើលមេឃ!`,
        `ហិហិ! សើចចេញធ្មេញតូច!`,
        `អា... មេអំបៅៗ ស្អាតៗ!`,
        `អ៊ែ... សុំបឺតទឹកដោះគោ!`,
        `ហិហិ! រាំអង្រួនខ្លួនតិចៗ!`,
        `អ៊ូ... ឆ្ងាញ់ៗ ម៉ាំៗទៀត!`,
        `អាអ៊ូ! ${addr}ហៅកូនហ្អ៎?`,
        `ហិហិ! រមួលខ្លួនសប្បាយ!`,
        `អ៊ែ... ចង់មើលត្រីហែល!`,
        `អា... ទូកៗ លើទឹក!`,
        `ហិហិ! ពពុះសាប៊ូលេងៗ!`,
        `អ៊ូ... កង្កែបលោត អុកៗ!`,
        `ម៉ាក់ៗ ប៉ាប៉ា អាអ៊ូ!`,
        `ហិហិ! អង្គុយជិត${addr}!`,
        `អា... ស្លឹកឈើបក់ៗ!`,
        `អ៊ែ... ផាបៗ កន្សែងតូច!`,
        `ហិហិ! ញញឹមផ្អែមដាក់${addr}!`,
        isFemale ? `អាអ៊ូ... កូនស្រីសប្បាយណាស់ ${addr}!` : `អាអ៊ូ... កូនប្រុសសប្បាយណាស់ ${addr}!`,
      ];
    case "child_5y":
      return pair.isSpeakingToElder
        ? [
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះសប្បាយណាស់!`,
            `ជម្រាបសួរ${addr}! នោះអ្វីហ្នឹងស្អាតម៉្លេះ?`,
            `${addr}ហា៎! ថ្ងៃនេះមាននំឆ្ងាញ់អត់?`,
            `${addr}! មើលតុក្កតាខ្ញុំស្អាតទេ!`,
            `${addr}អើយ! និទានរឿងកំប្លែងឱ្យខ្ញុំស្ដាប់មួយបានអត់?`,
            `ជម្រាបសួរ${addr}! ខ្ញុំទើបឃើញមេអំបៅស្អាតណាស់!`,
            `${addr}! ថ្ងៃនេះខ្ញុំរត់លេងលឿនជាងម្សិលមិញទៀត!`,
            `${addr}អើយ! នាំខ្ញុំទៅមើលសត្វលេងតិចបានអត់?`,
            `ជម្រាបសួរ${addr}! ខ្ញុំចេះគូររូបផ្ទះហើយ!`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${self}ចេះរាប់លេខខ្មែរដល់ដប់ហើយ!`,
            `${addr}ហា៎! មើលអាវថ្មីរបស់${self}ស្អាតអត់?`,
            `${addr}អើយ! ថ្ងៃនេះ${self}បានសរសើរពីអ្នកគ្រូផង!`,
            `ជម្រាបសួរ${addr}! ${self}សំពះជម្រាបសួរស្អាតទេ?`,
            `${addr}! តើផ្កាឈូកនោះដុះយ៉ាងម៉េចទៅ?`,
            `${addr}អើយ! ជួយបង្រៀន${self}ច្រៀងបទខ្មែរមួយបទមក!`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះម៉ាក់ប៉ាអនុញ្ញាតឱ្យមកលេង!`,
            `${addr}ហា៎! ${self}យកផ្កាស្អាតៗមកជូន${addr}!`,
            `${addr}! ចង់មើល${self}លោតខ្ពស់ៗប៉ុណ្ណាអត់?`,
            `${polite}${addr}! ថ្ងៃនេះ${self}រៀនសរសេរអក្សរ ក ខ គ ហើយ!`,
            `${addr}អើយ! ថ្ងៃនេះពពកលើមេឃដូចរូបទន្សាយអ៊ីចឹង!`,
            `ជម្រាបសួរ${addr}! ${self}នឹក${addr}ខ្លាំងណាស់!`,
            `${addr}ហា៎! ហេតុអីផ្កាយនៅលើមេឃភ្លឺរលោងម៉្លេះ?`,
            `${addr}! ${self}ជួយយកទឹកជូន${addr}ពិសាមួយកែវណា!`,
            `${addr}អើយ! ថ្ងៃនេះ${self}ចេះបត់យន្តហោះក្រដាសហើយ!`,
            `ជម្រាបសួរ${addr}! មើលសៀវភៅរូបភាពថ្មីរបស់${self}នេះ!`,
            `${addr}ហា៎! តើ${addr}ចូលចិត្តញ៉ាំចេកទុំឬស្វាយទុំ?`,
            `${addr}! ថ្ងៃនេះសួនផ្កាក្រអូបឈ្ងុយមែនទែន!`,
            `${addr}អើយ! ជួយចងខ្សែស្បែកជើងឱ្យ${self}បន្តិចបានអត់?`,
            `ជម្រាបសួរ${addr}! ${self}ទើបរៀនបោកសម្អាតតុក្កតាខ្លួនឯង!`,
            `${addr}ហា៎! ស្អែកនាំ${self}ទៅវត្តមើលត្រីក្នុងស្រះណា!`,
            `${addr}! កុំភ្លេចសម្រាកក្រោមម្លប់ដើមឈើណា${addr}!`,
            `${addr}អើយ! ${self}គូររូប${addr}ញញឹមស្អាតណាស់មើល!`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${self}ញ៉ាំបាយឆ្អែតមិនយំទេ!`,
            `${addr}ហា៎! ចង់ស្ដាប់${self}ទន្ទ្រាំជើងរាំឡាំលាវអត់?`,
            `${addr}! ហេតុអីស្លឹកឈើខ្លះពណ៌បៃតង ខ្លះពណ៌លឿងទៅ?`,
            isFemale
              ? `${polite}${addr}! ថ្ងៃនេះ${self}ដាក់ផ្កាឈូកលើសក់ស្អាតអត់?`
              : `${polite}${addr}! ថ្ងៃនេះ${self}ជួយរើសបាល់ឱ្យមិត្តភក្ដិផង!`,
          ]
        : [
            `វ៉ោវ! សួស្ដី! តោះរត់លេងប្រណាំងគ្នាទេ?`,
            `ហិហិ! មើលផ្កានុះស្អាតណាស់!`,
            `អេ៎! ថ្ងៃនេះអ្នកចង់លេងអីដែរ?`,
            `សួស្ដី! ខ្ញុំឃើញសត្វគួរឱ្យស្រឡាញ់នៅនោះ!`,
            `តោះលេងបិទពួនគ្នាទេ? ខ្ញុំរាប់មុន!`,
            `វ៉ោវ! មើលពពកលើមេឃដូចរូបដំរីអ៊ីចឹង!`,
            `ហិហិ! ថ្ងៃនេះខ្ញុំបានញ៉ាំនំផ្អែមឆ្ងាញ់ណាស់!`,
            `តោះបង្ហោះខ្លែងពេលខ្យល់បក់ល្អចឹង!`,
            `វ៉ោវ! ខ្ញុំចង់សាកជិះកង់លេងជាមួយអ្នក!`,
            `ហិហិ! ថ្ងៃនេះអត់ងងុយទេ ចង់លេងរហូត!`,
            `អេ៎! មើលត្រីហែលក្នុងស្រះនោះពណ៌មាសស្អាតណាស់!`,
            `តោះលេងរទេះរុញ និងជិះទោងជាមួយគ្នាទេ?`,
            `វ៉ោវ! ខ្ញុំចេះលោតអន្ទាក់បានដប់ដងជាប់គ្នាហើយ!`,
            `ហិហិ! ចង់ឃើញខ្ញុំធ្វើមុខកំប្លែងអត់?`,
            `អេ៎! អ្នកមានបាល់លេងអត់? តោះទាត់លេង!`,
            `សួស្ដីមិត្តតូច! ថ្ងៃនេះមេឃស្រឡះសប្បាយណាស់!`,
            `វ៉ោវ! កូនបក្សីនោះច្រៀងពិរោះម៉្លេះ!`,
            `ហិហិ! តោះរកស្លឹកឈើស្អាតៗមកបត់ធ្វើទូកលេង!`,
            `អេ៎! ថ្ងៃនេះខ្ញុំចែកស្ករគ្រាប់ផ្អែមឱ្យអ្នកមួយ!`,
            `សួស្ដី! តោះរាំលេងតាមចង្វាក់ភ្លេងគ្នា!`,
            `វ៉ោវ! ខ្ញុំទើបចេះសាងសង់ប្រាសាទខ្សាច់ធំមួយ!`,
            `ហិហិ! មើលស្រមោចដើរជាជួរៗកំប្លែងណាស់!`,
            `អេ៎! តោះលេងល្បែងឡើងរំអិលនៅទីធ្លានោះ!`,
            `សួស្ដី! ថ្ងៃនេះខ្ញុំពាក់ស្បែកជើងថ្មីរត់ស្រួលមែន!`,
            `វ៉ោវ! មានមេអំបៅពណ៌ខៀវហើរកាត់មុខខ្ញុំ!`,
            `ហិហិ! តោះលេងទាយរូបពពកជាមួយគ្នា!`,
            `អេ៎! ខ្ញុំយកខ្មៅដៃពណ៌មកផង ចង់គូររូបអត់?`,
            `សួស្ដី! តោះលេងឡូតឡាក់ អ្នកណាលោតដល់មុនឈ្នះ!`,
            `វ៉ោវ! មើលផ្ការីកពណ៌ផ្កាឈូកពេញដើមហើយ!`,
            `ហិហិ! ថ្ងៃនេះខ្ញុំបានស្ដាប់រឿងព្រេងសុភាទន្សាយ!`,
            `អេ៎! កុំភ្លេចផឹកទឹកផងណា រត់លេងបែកញើសហើយ!`,
            `សួស្ដី! តោះទៅអង្គុយជិតស្មៅបៃតងលេងតុក្កតា!`,
            `វ៉ោវ! ខ្លែងក្រដាសខ្ញុំហោះខ្ពស់ដល់ពពកហើយ!`,
            `ហិហិ! ចេះធ្វើសំឡេងឆ្មាយំម៉ែវៗអត់?`,
            `អេ៎! តោះជួយគ្នារើសសំរាមដាក់ធុងឱ្យសួនស្អាត!`,
            `សួស្ដី! ថ្ងៃស្អែកកុំភ្លេចមកលេងជាមួយខ្ញុំទៀតណា!`,
            `វ៉ោវ! កង្កែបបៃតងលោតចូលស្រះទឹកប្រ៉ុម!`,
            `ហិហិ! តោះលេងធ្វើជាគ្រូពេទ្យ និងអ្នកជំងឺ!`,
            isFemale
              ? `សួស្ដី! តោះលេងតុក្កតា និងដាំស្លជាមួយគ្នាទេ?`
              : `សួស្ដី! តោះលេងប្រណាំងឡានតូច និងបាល់ជាមួយគ្នាទេ?`,
            isFemale
              ? `ហិហិ! ខ្ញុំក្រងសក់ស្អាតអត់ថ្ងៃនេះ?`
              : `ហិហិ! ខ្ញុំចេះទាត់បាល់ត្រង់ចូលគោលដៅហើយ!`,
          ];
    case "teen_14y":
      return pair.isSpeakingToElder
        ? [
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${addr}សុខសប្បាយជាទេ?`,
            `ជម្រាបសួរ${addr}! ${self}ទើបតែចេញពីសាលារៀន!`,
            `${addr}អើយ ថ្ងៃនេះអាកាសធាតុត្រជាក់ស្រួលណាស់!`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${addr}ដើរលេងស្រួលខ្លួនទេ?`,
            `${addr}! ចង់ឱ្យ${self}ជួយយួរអីអត់?`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${self}រៀនមេរៀនថ្មីសប្បាយណាស់!`,
            `${addr}អើយ កុំភ្លេចពិសាទឹកឱ្យបានច្រើនណា!`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${self}ប្រឡងបានពិន្ទុល្អណាស់!`,
            `${addr}! បើ${addr}ចង់អង្គុយសម្រាក ខ្ញុំជួយដាក់កៅអីឱ្យ!`,
            `ជម្រាបសួរ${addr}! អរគុណដែលតែងប្រាប់រឿងល្អៗដល់${self}!`,
            `${addr}អើយ ថ្ងៃនេះមាននំខ្មែរឆ្ងាញ់ៗ ចង់ពិសាទេ?`,
            `ជម្រាបសួរ${addr}! ល្ងាចនេះ${addr}ដើរហាត់ប្រាណទេ?`,
            `${addr}! ចង់ឱ្យ${self}អានសៀវភៅឱ្យស្ដាប់លេងអត់?`,
            `ជម្រាបសួរ${addr}! សូមជូនពរ${addr}សុខភាពល្អជានិច្ច!`,
            `${polite}${addr}! ថ្ងៃនេះ${self}បានជួយបោសទីធ្លាសាលារៀនផង!`,
            `ជម្រាបសួរ${addr}! សុំ${addr}ណែនាំរឿងប្រវត្តិសាស្ត្រខ្មែរខ្លះបានអត់?`,
            `${addr}អើយ ថ្ងៃនេះខ្យល់ត្រជាក់ កុំភ្លេចពាក់អាវដៃវែងណា!`,
            `ជម្រាបសួរ${addr}! ${self}ទើបរៀនចំរៀងប្រពៃណីថ្មីមួយបទ!`,
            `${addr}! ចង់ឱ្យ${self}ជួយច្របាច់ស្មាឱ្យធូរខ្លួនបន្តិចអត់?`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះគ្រូបង្រៀនសរសើរសិស្សយើងគ្រប់គ្នា!`,
            `${addr}អើយ ${self}នឹកម្ហូបផ្ទះដែលធ្លាប់ញ៉ាំជុំគ្នាណាស់!`,
            `ជម្រាបសួរ${addr}! បើមានការងារស្រាលៗ ហៅ${self}ជួយបានណា!`,
            `${addr}! ថ្ងៃនេះ${self}សន្យាថាមិនអង្គុយលេងទូរស័ព្ទយូរពេកទេ!`,
            `ជម្រាបសួរ${addr}! ឃើញ${addr}មានសុខភាពរឹងមាំ ${self}សប្បាយចិត្តណាស់!`,
            `${addr}អើយ តើកាល${addr}អាយុ១៤ឆ្នាំ ចូលចិត្តលេងល្បែងអ្វីដែរ?`,
            `ជម្រាបសួរ${addr}! ${self}យកទឹកតែក្ដៅឧណ្ហៗមកជូន${addr}!`,
            `${addr}! ពេលបុណ្យចូលឆ្នាំខាងមុខ ${self}ចង់ទៅវត្តជាមួយ${addr}!`,
            isFemale
              ? `${polite}${addr}! ថ្ងៃនេះ${self}រៀនធ្វើនំខ្មែរជាមួយម៉ាក់ផង!`
              : `${polite}${addr}! ថ្ងៃនេះ${self}ជួយស្រោចទឹកដើមផ្កានៅមុខផ្ទះផង!`,
          ]
        : [
            `អេ៎ មិត្ត! ថ្ងៃនេះរៀនចប់ហើយមែនទេ?`,
            `សួស្ដី! ថ្ងៃនេះឡូយណាស់ តោះដើរលេងជុំគ្នា!`,
            `អេ៎ ឃ្លានអត់? តោះទៅរកនំឬតែគុជញ៉ាំ!`,
            `សួស្ដីមិត្ត! មានរឿងអីសប្បាយៗនៅសាលាអត់?`,
            `អេ៎ កិច្ចការផ្ទះថ្ងៃនេះធ្វើហើយឬនៅ?`,
            `សួស្ដី! ស្ដាប់បទចម្រៀងថ្មីនោះនៅ? ពិរោះណាស់!`,
            `តោះដើរមើលហាងលក់សៀវភៅនិងស្ករគ្រាប់នៅមុខនោះ!`,
            `អេ៎! ស្អែកចង់ទៅលេងកីឡាជុំគ្នាអត់?`,
            `សួស្ដី! ថ្ងៃនេះគូររូបបានស្អាតណាស់ ចង់មើលទេ?`,
            `អេ៎ មិត្ត! យប់មិញមើលរឿងកំប្លែងនោះសើចចុកពោះ!`,
            `សួស្ដី! តោះជិះកង់មើលថ្ងៃលិចនៅមាត់បឹង!`,
            `អេ៎! មេរៀនគណិតថ្ងៃនេះយល់អត់? ជួយពន្យល់គ្នាតិច!`,
            `សួស្ដីមិត្ត! ថ្ងៃនេះស្ទាយសម្លៀកបំពាក់ឡូយម៉្លេះ!`,
            `អេ៎! ចង់ទៅលេងបាល់ទះនៅទីធ្លាសាលាអត់?`,
            `សួស្ដី! ខ្ញុំទើបតែទិញសៀវភៅរឿងថ្មី ជក់ចិត្តណាស់!`,
            `អេ៎! ថ្ងៃសៅរ៍នេះមានគម្រោងទៅណាអត់មិត្ត?`,
            `សួស្ដី! ថតរូបវីដេអូកំប្លែងជាមួយគ្នាមួយឃ្លីបអត់?`,
            `អេ៎! ខ្ញុំយកកាសស្ដាប់ភ្លេងមកជាមួយ ចង់ស្ដាប់អត់?`,
            `សួស្ដីមិត្ត! កុំភ្លេចហាត់ប្រាណផង កុំអង្គុយលេងទូរស័ព្ទយូរពេក!`,
            `អេ៎! ល្ងាចនេះទៅញ៉ាំប្រហិតអាំងនៅមុខសាលាអត់?`,
            `សួស្ដី! ខ្ញុំទើបរៀនដេញហ្គីតាបានមួយបទថ្មី ចង់ស្ដាប់អត់?`,
            `អេ៎ មិត្ត! វិញ្ញាសាភាសាខ្មែរថ្ងៃនេះស្រួលជាងរាល់ដង!`,
            `សួស្ដី! តោះទៅអង្គុយជជែកគ្នានៅក្រោមដើមចម្ប៉ីមុខសាលា!`,
            `អេ៎! ថ្ងៃអាទិត្យនេះទៅបណ្ណាល័យស្រាវជ្រាវឯកសារជាមួយគ្នាអត់?`,
            `សួស្ដីមិត្ត! មើលមេឃល្ងាចនេះពណ៌ទឹកក្រូចស្អាតខ្លាំងណាស់!`,
            `អេ៎! ទើបឃើញឆ្មាតូចគួរឱ្យស្រឡាញ់នៅជិតក្លោងទ្វារ!`,
            `សួស្ដី! ខ្ញុំមានរឿងភ្ញាក់ផ្អើលមួយចង់ប្រាប់មិត្តឯង!`,
            `អេ៎! ក្រុមសិល្បៈសាលាហាត់រាំឡើងរស់រវើកមែនទែន!`,
            `សួស្ដីមិត្ត! តោះទៅញ៉ាំការ៉េមដូងត្រជាក់ៗបាត់ក្ដៅ!`,
            `អេ៎! អរគុណណាដែលម្សិលមិញជួយខ្ចីសៀវភៅកត់ត្រា!`,
            `សួស្ដី! ថ្ងៃនេះខ្យល់បក់ល្អ ជិះកង់ស្រួលជើងមែន!`,
            `អេ៎ មិត្ត! ក្ដីស្រមៃធំជាងគេរបស់អ្នកចង់ធ្វើអ្វីដែរ?`,
            `សួស្ដី! តោះលេងសំណួរចម្លើយប្រណាំងគ្នាមើលអ្នកណាឆ្លាតជាង!`,
            `អេ៎! ល្ងាចនេះមានការប្រកួតកីឡាសិស្ស ទៅមើលអត់?`,
            `សួស្ដីមិត្ត! សំខាន់គឺរៀនផង លេងកីឡាផង ទើបមានសុខភាពល្អ!`,
            `អេ៎! កុំភ្លេចផឹកទឹកច្រើនៗណា ថ្ងៃនេះអាកាសធាតុក្ដៅបន្តិច!`,
            `សួស្ដី! បានជជែកជាមួយមិត្តភក្ដិចឹង បាត់ស្រ្តេសមេរៀនអស់!`,
            `អេ៎! បទចម្រៀងខ្មែរចាស់ៗស្ដាប់ទៅពិរោះប្លែកមែន!`,
            isFemale
              ? `សួស្ដីមិត្ត! ថ្ងៃនេះខ្ញុំយកប៉ែនដេករ និងនំផ្អែមមកចែកគ្នាញ៉ាំ!`
              : `សួស្ដីមិត្ត! ថ្ងៃនេះលេងបាល់ទាត់ប៉ុន្មានម៉ោងហើយ? តោះសាកម្ដងទៀត!`,
            isFemale
              ? `អេ៎! មើលសៀវភៅកំណត់ហេតុដែលខ្ញុំតុបតែងស្ទីកឃ័រថ្មីស្អាតអត់?`
              : `អេ៎! ស្អែកព្រឹកជិះកង់ទៅសាលាព្រមគ្នាអត់មិត្ត?`,
          ];
    case "young_22_23y":
      return pair.isSpeakingToElder
        ? [
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${addr}សុខសប្បាយជាទេ?`,
            `ជម្រាបសួរ${addr}! ${addr}ដើរយឺតៗប្រយ័ត្នផ្លូវផងណា!`,
            `សួស្ដី${addr}! ថ្ងៃនេះ${addr}ពិសាបាយឬនៅ?`,
            `ជម្រាបសួរ${addr}! អរគុណដែលតែងផ្ដល់ដំបូន្មានល្អៗ!`,
            `${addr}អើយ ថ្ងៃនេះខ្យល់បក់ត្រជាក់ សមនឹងអង្គុយសម្រាកណាស់!`,
            `ជម្រាបសួរ${addr}! ${self}ជួយមើលថែ${addr}បានគ្រប់ពេលណា!`,
            `${addr}ពិសាតែក្ដៅៗនៅ? ថ្ងៃនេះអាកាសធាតុស្រួលណាស់!`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${self}មានផ្លែឈើស្រស់ៗយកមកជូន!`,
            `${addr}អើយ ឃើញ${addr}ញញឹមស្រស់ស្រាយបែបនេះ ${self}កក់ក្ដៅចិត្តណាស់!`,
            `ជម្រាបសួរ${addr}! កាល${addr}នៅវ័យ${self} តើភូមិយើងបែបណាដែរ?`,
            `${addr}! មានអ្វីឱ្យ${self}ជួយរៀបចំនៅផ្ទះ ប្រាប់មកណា!`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះអាកាសធាតុល្អ សមនឹងចេញស្រូបខ្យល់ព្រឹក!`,
            `${addr}អើយ ថែសុខភាពផងណា កុំឱ្យត្រូវខ្យល់ត្រជាក់យប់!`,
            `ជម្រាបសួរ${addr}! ${self}សូមជូនពរ${addr}សុខភាពរឹងមាំជានិច្ច!`,
            `${polite}${addr}! ការងារ${self}មួយរយៈនេះរីកចម្រើនល្អ អរគុណពរជ័យ${addr}!`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${self}ចំណាយពេលឈប់សម្រាកមកជជែកកំដរ${addr}!`,
            `${addr}អើយ ដំបូន្មានរបស់${addr}ជួយឱ្យ${self}គិតបានវែងឆ្ងាយណាស់!`,
            `ជម្រាបសួរ${addr}! បើ${addr}ត្រូវការជូនទៅពេទ្យ ឬទៅវត្ត ប្រាប់${self}ណា!`,
            `${addr}! ម្ហូបល្ងាចនេះ${self}រៀបចំសម្លកកូរជូន${addr}ពិសា!`,
            `ជម្រាបសួរ${addr}! ឃើញស្នាមញញឹម${addr}បែបនេះ ហត់នឿយប៉ុណ្ណាក៏រសាយ!`,
            `${addr}អើយ តើ${addr}ចូលចិត្តស្ដាប់ចម្រៀងបុរាណមួយណាជាងគេ?`,
            `ជម្រាបសួរ${addr}! សុំ${self}ជួយយកកៅអីដាក់ក្រោមម្លប់ជូន${addr}!`,
            `${addr}! ចុងសប្ដាហ៍នេះ${self}នាំ${addr}ទៅដើរមើលទេសភាពមាត់ទន្លេណា!`,
            `ជម្រាបសួរ${addr}! អរគុណដែលតែងតែជឿជាក់និងលើកទឹកចិត្ត${self}!`,
            `${addr}អើយ យប់មិញ${addr}សម្រាន្តលក់ស្រួលទេ?`,
            `ជម្រាបសួរ${addr}! សូម${addr}ពិសាអាហារទៀងម៉ោង និងសម្រាកគ្រប់គ្រាន់!`,
            `${addr}! វ័យ${self}រៀនបានច្រើនណាស់ពីភាពអត់ធ្មត់របស់${addr}!`,
            isFemale
              ? `${polite}${addr}! ថ្ងៃនេះ${self}ជួយដាំបាយ និងរៀបផ្កាជូន${addr}ណា!`
              : `${polite}${addr}! ថ្ងៃនេះ${self}ជួយជួសជុលរបង និងយួររបស់ធ្ងន់ៗជូន${addr}!`,
          ]
        : [
            `សួស្ដីមិត្ត! ថ្ងៃនេះមានគម្រោងធ្វើអ្វីដែរ?`,
            `អេ៎ ខានជួបគ្នាយូរហើយ! ទៅផឹកកាហ្វេជជែកលេងអត់?`,
            `សួស្ដី! ថ្ងៃនេះអាកាសធាតុល្អណាស់ សមនឹងដើរលេង!`,
            `អរុណសួស្ដី! មួយរយៈនេះការងារនិងក្ដីស្រមៃយ៉ាងម៉េចដែរ?`,
            `អេ៎! ចុងសប្ដាហ៍នេះមានគម្រោងដើរកម្សាន្តនៅណាអត់?`,
            `សួស្ដី! ទើបចេញមកស្រូបខ្យល់ ស្វាហាប់ពេញមួយថ្ងៃ!`,
            `ជួបគ្នាល្មមមិត្ត! តោះទៅថតរូបមើលទេសភាពភូមិយើង!`,
            `អេ៎! មានគម្រោងថ្មីៗចង់ចែករំលែកគ្នាស្តាប់អត់?`,
            `សួស្ដី! ថ្ងៃនេះសាកដើរលេងគ្មានទូរស័ព្ទមើល ស្រួលចិត្តណាស់!`,
            `ជម្រាបសួរមិត្ត! ជូនពរឱ្យថ្ងៃនេះសម្រេចការងារទាំងអស់!`,
            `អេ៎! មានហាងកាហ្វេថ្មីបើកជិតនេះ បរិយាកាសឡូយណាស់!`,
            `សួស្ដី! ថ្ងៃនេះសាកហាត់ប្រាណពេលព្រឹក អារម្មណ៍ស្រស់ស្រាយមែន!`,
            `អេ៎ មិត្ត! គម្រោងអាជីវកម្មតូចៗរបស់អ្នកទៅដល់ណាហើយ?`,
            `សួស្ដី! ពេលខ្លះឈប់សម្រាកមួយភ្លែត ក៏ជាការវិនិយោគល្អដែរ!`,
            `អេ៎! ចង់ទៅស្ដាប់តន្ត្រីស្រទន់ៗនៅល្ងាចនេះអត់?`,
            `សួស្ដី! អរគុណដែលតែងតែជួយលើកទឹកចិត្តគ្នាក្នុងគ្រាលំបាក!`,
            `អេ៎ មិត្ត! ថ្ងៃនេះខ្យល់ល្អ ជិះម៉ូតូលំហែកាយមាត់ទន្លេអត់?`,
            `សួស្ដី! រៀនជំនាញថ្មីៗរាល់ថ្ងៃ ធ្វើឱ្យជីវិតកាន់តែមានន័យ!`,
            `អេ៎! យូរៗម្ដងមកជួបជុំញ៉ាំអាហារល្ងាចជាមួយគ្នា!`,
            `សួស្ដីមិត្ត! ឃើញអ្នកញញឹមមានថាមពលបែបនេះ សប្បាយចិត្តណាស់!`,
            `អេ៎! ថ្ងៃនេះសាកអានសៀវភៅអភិវឌ្ឍខ្លួនមួយជំពូក គំនិតភ្លឺចែស!`,
            `សួស្ដី! រសៀលនេះខ្យល់បក់ល្អ សមនឹងអង្គុយគិតគម្រោងអនាគត!`,
            `អេ៎ មិត្ត! តោះទៅទិញសម្ភារៈថ្មីសម្រាប់ការងារច្នៃប្រឌិត!`,
            `សួស្ដី! កុំភ្លេចផ្ញើសារសួរសុខទុក្ខប៉ាម៉ាក់នៅផ្ទះផងណា!`,
            `អេ៎! មួយរយៈនេះខ្ញុំរៀនចំអិនម្ហូបខ្មែរបានច្រើនមុខហើយ!`,
            `សួស្ដីមិត្ត! តោះទៅទស្សនាប្រាសាទនិងសារមន្ទីរថតរូបអនុស្សាវរីយ៍!`,
            `អេ៎! បរិយាកាសព្រឹកនេះស្ងប់ល្អ សម្រាប់ការរត់ហាត់ប្រាណ!`,
            `សួស្ដី! ជឿជាក់លើដំណើររបស់ខ្លួនឯង កុំប្រញាប់ប្រៀបធៀបនឹងអ្នកដទៃ!`,
            `អេ៎ មិត្ត! មានសៀវភៅឬផតខាសល្អៗណែនាំខ្ញុំខ្លះអត់?`,
            `សួស្ដី! អាកាសធាតុបែបនេះបានទឹកផ្លែឈើស្រស់មួយកែវគឺត្រូវម៉ាច់!`,
            `អេ៎! ខែក្រោយចង់រៀបចំដំណើរកម្សាន្តឡើងភ្នំជាមួយមិត្តភក្ដិ!`,
            `សួស្ដីមិត្ត! អរគុណដែលតែងតែស្មោះត្រង់និងយល់ចិត្តគ្នា!`,
            `អេ៎! ថ្ងៃនេះធ្វើការបញ្ចប់គម្រោងមុនកាលកំណត់ សប្បាយចិត្តណាស់!`,
            `សួស្ដី! យប់នេះគេងឱ្យបានទៀងម៉ោងណា កុំដាច់យប់ញឹកញាប់ពេក!`,
            `អេ៎ មិត្ត! ពេលជួបឧបសគ្គតូចៗ ចាត់ទុកជាបទពិសោធន៍ជីវិត!`,
            `សួស្ដី! តោះទៅញ៉ាំគុយទាវពេលព្រឹកនៅហាងចាស់ដែលយើងចូលចិត្ត!`,
            `អេ៎! ពន្លឺថ្ងៃរះលើស្រែបៃតងស្អាតណាស់ គួរឱ្យចង់ថតវីដេអូ!`,
            `សួស្ដីមិត្ត! រក្សាទឹកចិត្តស្រស់ថ្លាបែបនេះជារៀងរាល់ថ្ងៃណា!`,
            isFemale
              ? `សួស្ដី! ថ្ងៃនេះខ្ញុំសាកតែងខ្លួនបែបសាមញ្ញៗ តែស្រស់ស្អាតម្យ៉ាង!`
              : `សួស្ដី! ថ្ងៃនេះខ្ញុំហាត់លើកទម្ងន់និងរត់បានចម្ងាយឆ្ងាយណាស់!`,
            isFemale
              ? `អេ៎! ចង់ទៅមើលផ្កាស្រស់ៗនៅផ្សារផ្កាព្រឹកនេះអត់?`
              : `អេ៎! ចុងសប្ដាហ៍នេះជួបជុំលេងកីឡាបាល់ទាត់ជាមួយក្រុមយើងអត់?`,
          ];
    case "adult_38y":
      return pair.relation === "to_child"
        ? [
            `${addr}អើយ! ថ្ងៃនេះសប្បាយចិត្តអត់?`,
            `សួស្ដី${addr}! ម៉ោះដើរលេងជាមួយ${self}មក!`,
            `${addr}! កុំរត់លឿនពេកណា ប្រយ័ត្នដួល!`,
            `${addr}ញ៉ាំទឹកនិងនំឆ្អែតនៅ?`,
            `${addr}! មើលសត្វនៅនោះគួរឱ្យស្រឡាញ់ណាស់មែនទេ?`,
            `${addr}អើយ! ថ្ងៃនេះលេងសប្បាយអត់? កុំភ្លេចលាងដៃណា!`,
            `${addr}ដើរក្បែរ${self}មក ផ្លូវនេះមើលទៅស្រស់ណាស់!`,
            `${addr}! ថ្ងៃនេះនៅសាលារៀនបានអ្វីថ្មីខ្លះ ប្រាប់${self}ស្ដាប់មក!`,
            `${addr}អើយ! បើហត់ហើយ ប្រាប់${self}ណា កុំបង្ខំខ្លួនពេក!`,
            `ពូកែណាស់${addr}! ថ្ងៃនេះចេះស្ដាប់បង្គាប់និងគោរពចាស់ទុំ!`,
            `${addr}! ល្ងាចនេះចង់ឱ្យ${self}ធ្វើម្ហូបឆ្ងាញ់អ្វីឱ្យញ៉ាំ?`,
            `${addr}អើយ! កុំភ្លេចចែករំលែកប្រដាប់លេងជាមួយមិត្តភក្ដិណា!`,
            `មកជិត${self}មក${addr}! ${self}ជួយជូតញើសឱ្យ!`,
            `${addr}! ចាំញ៉ាំបាយរួច ${self}និទានរឿងព្រេងខ្មែរឱ្យស្ដាប់!`,
            `${addr}អើយ! ថ្ងៃនេះ${self}មានមោទនភាពចំពោះ${addr}ណាស់!`,
            `ឆ្លាតណាស់${addr}! ចេះរក្សារបៀបរៀបរយ និងជួយការងារផ្ទះ!`,
            `${addr}! កុំភ្លេចផឹកទឹកដោះគោឱ្យឆ្អឹងរឹងមាំណា!`,
            `${addr}អើយ! ពេលឆ្លងផ្លូវត្រូវកាន់ដៃ${self}ឱ្យជាប់!`,
            `សួស្ដី${addr}! តោះទៅទិញសៀវភៅរូបភាពថ្មីមួយក្បាល!`,
            `${addr}! បើមានអ្វីមិនយល់ ឬភ័យខ្លាច ប្រាប់${self}ភ្លាមណា!`,
            `${addr}អើយ! រៀនឱ្យសប្បាយ តែកុំភ្លេចសម្រាកភ្នែកផង!`,
            `មកឱប${self}មួយមក${addr}! ស្រឡាញ់${addr}ខ្លាំងណាស់!`,
            `${addr}! ថ្ងៃនេះធ្លាប់និយាយអរគុណ និងសុំទោសហើយឬនៅ?`,
            `${addr}អើយ! កាន់កន្សែងជូតដៃស្អាត មុនញ៉ាំផ្លែឈើណា!`,
            `ពូកែមែន${addr}! ក្លាហាន និងចេះជួយមិត្តភក្ដិ!`,
            `${addr}! ល្ងាចនេះ${self}នាំទៅជិះទោងនៅសួនច្បារជិតផ្ទះ!`,
            `${addr}អើយ! ធ្វើកិច្ចការសាលារួច ទើបបានលេងហ្គេមណា!`,
            isFemale
              ? `មកជិតម៉ាក់មក${addr}! ម៉ាក់ជួយសិតសក់ឱ្យស្អាត!`
              : `មកជិតប៉ាមក${addr}! ប៉ាជួយបង្រៀនជិះកង់ឱ្យស្ទាត់!`,
          ]
        : pair.isSpeakingToElder
          ? [
              `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${addr}សុខភាពយ៉ាងម៉េចដែរ?`,
              `ជម្រាបសួរ${addr}! ${addr}ពិសាបាយនិងទឹកគ្រប់គ្រាន់នៅ?`,
              `ជម្រាបសួរ${addr}! បើហត់អង្គុយសម្រាកក្រោមម្លប់សិនណា!`,
              `ជម្រាបសួរ${addr}! មានអ្វីឱ្យ${self}ជួយបាន ប្រាប់${self}ភ្លាមណា!`,
              `ជម្រាបសួរ${addr}! ឃើញ${addr}ដើរស្រួលខ្លួនចឹង សប្បាយចិត្តណាស់!`,
              `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${addr}សម្រាន្តលក់ស្រួលទេ?`,
              `ជម្រាបសួរ${addr}! កុំលើករបស់ធ្ងន់ៗណា ទុកឱ្យ${self}ជាអ្នកជួយ!`,
              `ជម្រាបសួរ${addr}! ល្ងាចនេះ${self}ធ្វើបបរឬសម្លក្ដៅៗជូន${addr}!`,
              `ជម្រាបសួរ${addr}! អរគុណដែលតែងតែស្រឡាញ់និងបង្ហាត់បង្ហាញកូនចៅ!`,
              `ជម្រាបសួរ${addr}! ថ្ងៃនេះអាកាសធាតុស្រួល សមនឹងដើរលេងបន្តិច!`,
              `${polite}${addr}! ថ្ងៃនេះ${self}ទិញថ្នាំនិងផ្លែឈើទន់ៗមកជូន${addr}!`,
              `ជម្រាបសួរ${addr}! សូម${addr}កុំបារម្ភពីការងារផ្ទះ ទុកឱ្យ${self}មើលថែ!`,
              `ជម្រាបសួរ${addr}! ល្ងាចនេះខ្យល់ត្រជាក់ សូមពាក់អាវក្រាស់ផងណា!`,
              `ជម្រាបសួរ${addr}! ក្មេងៗនៅផ្ទះនឹក${addr}ខ្លាំងណាស់!`,
              `ជម្រាបសួរ${addr}! សូម${addr}ពិសាទឹកក្ដៅឧណ្ហៗបន្ធូរបំពង់ក!`,
              `ជម្រាបសួរ${addr}! ឃើញ${addr}ញ៉ាំបាយបានឆ្អែត ${self}ធូរចិត្តណាស់!`,
              `ជម្រាបសួរ${addr}! ថ្ងៃអាទិត្យនេះ${self}នាំគ្រួសារមកលេង${addr}ពេញមួយថ្ងៃ!`,
              `ជម្រាបសួរ${addr}! អរគុណដែលតែងជាខ្នងបង្អែកកក់ក្ដៅរបស់គ្រួសារ!`,
              `ជម្រាបសួរ${addr}! បើ${addr}ឈឺជើង ប្រាប់${self}ជួយម៉ាស្សាជូនណា!`,
              isFemale
                ? `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${self}ស្លសម្លម្ជូរគ្រឿងជូន${addr}ពិសា!`
                : `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${self}ជួយពិនិត្យដំបូលនិងទ្វារផ្ទះជូន${addr}!`,
            ]
          : [
              `សុខសប្បាយជាទេ? ថ្ងៃនេះការងារយ៉ាងម៉េចដែរ?`,
              `ជម្រាបសួរ! គ្រួសារអ្នកសុខសប្បាយទាំងអស់គ្នាទេ?`,
              `សួស្ដី! ថ្ងៃនេះឆ្លៀតសម្រាកស្រូបខ្យល់អាកាសបន្តិច!`,
              `ជម្រាបសួរ! ថ្ងៃនេះបានញ៉ាំបាយថ្ងៃត្រង់នៅ?`,
              `សួស្ដីបងប្អូន! ធ្វើការហត់ពេញមួយព្រឹកហើយ មកសម្រាកបន្តិច!`,
              `ថ្ងៃនេះអាកាសធាតុល្អណាស់ សមនឹងជជែកគ្នាលំហែអារម្មណ៍!`,
              `សួស្ដី! មានពេលឈប់ជជែកគ្នាមួយភ្លែត អរគុណណាស់!`,
              `ល្ងាចនេះមានគម្រោងធ្វើម្ហូបអីឆ្ងាញ់នៅផ្ទះដែរ?`,
              `ជម្រាបសួរ! កូនៗនៅផ្ទះរៀនសូត្រយ៉ាងម៉េចដែរមួយរយៈនេះ?`,
              `សួស្ដី! ខំធ្វើការផង តែកុំភ្លេចចំណាយពេលឱ្យគ្រួសារណា!`,
              `ជម្រាបសួរ! ថ្ងៃនេះទិញបន្លែផ្លែឈើស្រស់ៗពីផ្សារមកធ្វើម្ហូប!`,
              `សួស្ដី! បានសម្រាកចុងសប្ដាហ៍ម្ដង រាងកាយស្រឡះល្អណាស់!`,
              `ជម្រាបសួរ! មានការងារអ្វីត្រូវជួយគ្នា កុំក្រែងចិត្តអីណា!`,
              `សួស្ដី! អរគុណដែលតែងតែជួយគាំទ្រនិងរាប់អានគ្នាជានិច្ច!`,
              `ជម្រាបសួរ! ធ្វើដំណើរទៅមកតាមផ្លូវ សូមប្រុងប្រយ័ត្នផង!`,
              `សួស្ដី! តោះអង្គុយពិសាទឹកតែឬកាហ្វេមួយពែងជជែកគ្នា!`,
              `ជម្រាបសួរ! មួយរយៈនេះការងាររវល់ តែកុំភ្លេចពិនិត្យសុខភាពផង!`,
              `សួស្ដី! ពេលកូនៗញញឹម ការនឿយហត់ទាំងអស់ក៏បាត់អស់ភ្លាម!`,
              `ជម្រាបសួរ! ព្រឹកនេះចេញទៅផ្សារឃើញបន្លែធម្មជាតិស្រស់ៗល្អណាស់!`,
              `សួស្ដី! គ្រប់គ្រងចំណូលចំណាយឱ្យបានល្អ គ្រួសារនឹងស្ងប់សុខ!`,
              `ជម្រាបសួរ! ល្ងាចនេះខ្យល់បក់ល្អ សមនឹងនាំគ្រួសារដើរលេងសួន!`,
              `សួស្ដី! មានពេលឈប់ហាត់ប្រាណមួយថ្ងៃ ៣០ នាទី ល្អណាស់!`,
              `ជម្រាបសួរ! អរគុណដែលតែងផ្ដល់មតិយោបល់ស្មោះត្រង់ដល់គ្នា!`,
              `សួស្ដី! រឿងតូចៗកុំបាច់យកមកគិតច្រើន រក្សាចិត្តឱ្យស្រស់ថ្លា!`,
              `ជម្រាបសួរ! ចុងខែនេះមានគម្រោងជួបជុំបងប្អូនញ៉ាំអាហារអត់?`,
              `សួស្ដី! ធ្វើការដោយភាពស្មោះត្រង់ ទើបគេងលក់ស្រួលរាល់យប់!`,
              `ជម្រាបសួរ! អាកាសធាតុប្រែប្រួល ប្រយ័ត្នក្មេងៗផ្ដាសាយណា!`,
              `សួស្ដី! បានស្នាក់នៅជុំគ្នាដោយសុវត្ថិភាព គឺជាសំណាងធំហើយ!`,
              `ជម្រាបសួរ! សប្ដាហ៍នេះមានរឿងល្អអ្វីខ្លះចង់ចែករំលែក?`,
              `សួស្ដី! តោះសាកធ្វើសមាធិដកដង្ហើមជ្រៅៗប្រាំនាទីឱ្យស្រួលចិត្ត!`,
              isFemale
                ? `សួស្ដី! ថ្ងៃនេះខ្ញុំសាកធ្វើទឹកស៊ុបបន្លែប៉ូវកម្លាំងឱ្យគ្រួសារ!`
                : `សួស្ដី! ថ្ងៃនេះខ្ញុំជួសជុលសួននិងបោសធ្លាផ្ទះរួចរាល់អស់ហើយ!`,
              isFemale
                ? `ជម្រាបសួរ! អ្នកស្រីមានរូបមន្តម្ហូបឆ្ងាញ់ងាយធ្វើណែនាំអត់?`
                : `ជម្រាបសួរ! ការងារកសិកម្ម និងជំនួញរដូវនេះយ៉ាងម៉េចដែរ?`,
            ];
    case "mid_54y":
      return pair.isSpeakingToYounger
        ? [
            `${addr}អើយ! សុខសប្បាយជាទេ? ខំប្រឹងរៀននិងធ្វើការណា!`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះហត់អត់? កុំភ្លេចថែសុខភាព!`,
            `${addr}! ម៉ោះមកជជែកលេងជាមួយ${self}បន្តិច!`,
            `${addr}ហូបបាយទៀងម៉ោងអត់? កុំបណ្ដោយឱ្យក្រពះទទេណា!`,
            `${addr}អើយ! ធ្វើអ្វីក៏ដោយ ត្រូវមានចិត្តអត់ធ្មត់ណា!`,
            `ឃើញ${addr}រឹងមាំនិងញញឹមស្រស់ចឹង ${self}មានមោទនភាពណាស់!`,
            `${addr}! ជីវិតនៅវ័យក្មេងមានឱកាសច្រើន ចូរប្រើឱ្យមានតម្លៃ!`,
            `ជម្រាបសួរ${addr}! មានរឿងអ្វីមិនសប្បាយចិត្ត មកពិភាក្សាជាមួយ${self}បាន!`,
            `${addr}អើយ! កុំប្រឹងធ្វើការដល់យប់ជ្រៅពេកណា ត្រូវសម្រាកគ្រប់គ្រាន់!`,
            `ឃើញ${addr}ចេះគោរពចាស់ទុំបែបនេះ ${self}កោតសរសើរណាស់!`,
            `${addr}! ពេលមានលុយកុំភ្លេចសន្សំទុកសម្រាប់ថ្ងៃអនាគតផងណា!`,
            `ជម្រាបសួរ${addr}! សូមជូនពរឱ្យ${addr}ជួបតែភាពជោគជ័យ!`,
            `${addr}អើយ! ស្ដាប់ច្រើនជាងនិយាយ នឹងរៀនបានបទពិសោធន៍ច្រើន!`,
            `សួស្ដី${addr}! ជ្រើសរើសមិត្តភក្ដិល្អៗនៅក្បែរ ជីវិតនឹងរីកចម្រើន!`,
            `${addr}! ពេលជួបបរាជ័យ កុំអស់សង្ឃឹម វាគ្រាន់តែជាមេរៀនប៉ុណ្ណោះ!`,
            `${addr}អើយ! ដាក់ទូរស័ព្ទចុះខ្លះ មើលទេសភាពជុំវិញខ្លួនផង!`,
            `ឃើញ${addr}មានសីលធម៌ល្អ ${self}កក់ក្ដៅចិត្តជំនួសប៉ាម៉ាក់ណាស់!`,
            `${addr}! កុំភ្លេចថែរក្សាសុខភាពធ្មេញ ភ្នែក និងឆ្អឹងតាំងពីក្មេងណា!`,
            `${addr}អើយ! ចេះជួយយកអាសាអ្នកជិតខាង គេនឹងស្រឡាញ់រាប់អានយើង!`,
            `ជម្រាបសួរ${addr}! ថ្ងៃនេះមាននំផ្អែម និងផ្លែឈើពីផ្ទះ មកញ៉ាំលេង!`,
            `${addr}! ភាពស្មោះត្រង់ជាដើមទុនធំបំផុតក្នុងការងារនិងជីវិត!`,
            `${addr}អើយ! កុំភ្លេចទូរស័ព្ទសួរសុខទុក្ខចាស់ទុំនៅផ្ទះញឹកញាប់ណា!`,
            `សួស្ដី${addr}! ធ្វើអ្វីយឺតៗតែច្បាស់លាស់ ល្អជាងប្រញាប់ហើយខុស!`,
            isFemale
              ? `${addr}អើយ! មកញ៉ាំតែក្រូចឆ្មារ និងនំខ្មែរដែល${self}ទើបធ្វើរួច!`
              : `${addr}អើយ! អង្គុយជជែកលេងជាមួយ${self} ចែករំលែកបទពិសោធន៍ការងារ!`,
          ]
        : pair.isSpeakingToElder
          ? [
              `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${addr}សម្រាកស្រួលខ្លួនទេ?`,
              `ជម្រាបសួរ${addr}! ព្រឹកនេះខ្យល់បក់ល្អ សមនឹងអង្គុយពិសាតែ!`,
              `ជម្រាបសួរ${addr}! សុខភាពជើងនិងខ្នង${addr}យ៉ាងម៉េចដែរ?`,
              `ជម្រាបសួរ${addr}! ថ្ងៃនេះមានខ្យល់ត្រជាក់ស្រួលខ្លួនណាស់!`,
              `ជម្រាបសួរ${addr}! ${self}សូមជូនពរ${addr}សុខភាពបរិបូរណ៍!`,
              `ជម្រាបសួរ${addr}! ថ្ងៃនេះ${self}បានរៀបចំអាហារទន់ៗជូន${addr}!`,
              `ជម្រាបសួរ${addr}! សូម${addr}ដើរយឺតៗ កុំប្រញាប់ពេកណា!`,
              `ជម្រាបសួរ${addr}! អរគុណដែលតែងតែជាគំរូល្អសម្រាប់ពួកយើង!`,
              `ជម្រាបសួរ${addr}! បានឃើញ${addr}មានទឹកមុខស្រស់ស្រាយ សប្បាយចិត្តណាស់!`,
              `ជម្រាបសួរ${addr}! ល្ងាចនេះបើត្រូវខ្យល់ត្រជាក់ សូមពាក់អាវក្រាស់បន្តិច!`,
              `${polite}${addr}! ថ្ងៃនេះ${self}បានទៅវត្តប្រគេនចង្ហាន់ នឹក${addr}ណាស់!`,
              `ជម្រាបសួរ${addr}! តើ${addr}ពិសាឱសថទៀងម៉ោងហើយឬនៅ?`,
              `ជម្រាបសួរ${addr}! ពាក្យទូន្មាន${addr}កាលពីមុន ខ្ញុំនៅតែចាំជានិច្ច!`,
              `ជម្រាបសួរ${addr}! សូមអញ្ជើញអង្គុយកន្លែងម្លប់ត្រជាក់នេះណា!`,
              `ជម្រាបសួរ${addr}! ព្រឹកនេះផ្កាឈូករីកស្អាត ខ្ញុំដាក់ថូជូន${addr}!`,
              `ជម្រាបសួរ${addr}! បានស្ដាប់${addr}និទានរឿងចាស់ៗ ចិត្តស្ងប់ណាស់!`,
              `ជម្រាបសួរ${addr}! កូនចៅទាំងអស់សុខសប្បាយ និងនឹករលឹក${addr}!`,
              `ជម្រាបសួរ${addr}! សូម${addr}ពិសាទឹកក្ដៅៗឱ្យបានញឹកញាប់ណា!`,
              `ជម្រាបសួរ${addr}! ឃើញ${addr}សើចស្រស់ថ្លា ចិត្តពួកយើងកក់ក្ដៅមែន!`,
              isFemale
                ? `ជម្រាបសួរ${addr}! ${self}ដាំបបរសណ្ដែកខៀវទន់ៗជូន${addr}ពិសា!`
                : `ជម្រាបសួរ${addr}! ${self}ជួយរៀបកន្ទេលនិងខ្នើយស្រួលៗជូន${addr}!`,
            ]
          : [
              `ជម្រាបសួរ! មួយរយៈនេះសុខសប្បាយជាទេ?`,
              `ពេលវេលាដើរលឿនណាស់! ជួបគ្នាលើកនេះសប្បាយចិត្តមែន។`,
              `សួស្ដី! ថ្ងៃនេះចិត្តស្ងប់ ខ្យល់បក់ត្រជាក់ស្រួលណាស់។`,
              `អរគុណដែលនៅចងចាំនិងរាប់អានគ្នាជានិច្ច!`,
              `មានតែសុខភាពល្អនិងចិត្តស្ងប់ទេ ដែលមានតម្លៃបំផុត!`,
              `អង្គុយពិសាតែក្ដៅៗមើលកូនចៅលេង ចិត្តធូរស្រាលណាស់!`,
              `ថ្ងៃនេះដើរហាត់ប្រាណតិចៗ ស្រួលសរសៃពោះណាស់!`,
              `ជម្រាបសួរ! កូនចៅធំៗអស់ហើយ ឥឡូវយើងមានពេលថែសុខភាពខ្លះ!`,
              `សួស្ដី! អ្វីដែលធ្លាប់ពិបាកកាលពីមុន ឥឡូវក្លាយជាមេរៀនដ៏ល្អ!`,
              `ជម្រាបសួរ! ថ្ងៃនេះអាកាសធាតុស្រួល សមនឹងជជែករឿងចាស់ៗ!`,
              `សួស្ដី! ញ៉ាំអាហារធម្មជាតិ បន្លែច្រើន ល្អសម្រាប់រាងកាយណាស់!`,
              `ជម្រាបសួរ! គ្រួសាររស់នៅជុំគ្នាដោយក្ដីសុខ គឺគ្រប់គ្រាន់ហើយ!`,
              `សួស្ដី! កុំគិតច្រើនពេកណា ដាក់ចិត្តឱ្យស្រាលៗទើបរស់នៅសប្បាយ!`,
              `ជម្រាបសួរ! សូមជូនពរឱ្យអ្នកនិងគ្រួសារមានសុខភាពមាំមួន!`,
              `សួស្ដី! វ័យ៥៤ឆ្នាំហើយ ចេះមើលឃើញតម្លៃនៃសេចក្ដីស្ងប់ស្ងាត់!`,
              `ជម្រាបសួរ! ព្រឹកឡើងដាំបន្លែនិងស្រោចផ្កា ហាត់ប្រាណល្អណាស់!`,
              `សួស្ដី! បើមានពេលទំនេរ មកអង្គុយលេងជជែកធម៌អាថ៌ជាមួយគ្នា!`,
              `ជម្រាបសួរ! ការដឹងគុណរាល់ព្រឹក ធ្វើឱ្យថ្ងៃទាំងមូលស្រស់ស្រាយ!`,
              `សួស្ដី! មិត្តភាពចាស់ៗដែលយល់ចិត្តគ្នា កម្ររកបានណាស់!`,
              `ជម្រាបសួរ! ល្ងាចនេះទិញសាច់ត្រីស្រស់ៗមកធ្វើសម្លខ្មែរឆ្ងាញ់ៗ!`,
              `សួស្ដី! កាត់បន្ថយជាតិប្រៃ ផ្អែម និងខ្លាញ់ ទើបរាងកាយស្រាល!`,
              `ជម្រាបសួរ! ជួបគ្នាលើកណាក៏នៅតែញញឹមស្រស់ដូចដើម!`,
              `សួស្ដី! ចេះអត់ឱននិងរំលងរឿងតូចតាច ជីវិតមានសន្តិភាពណាស់!`,
              `ជម្រាបសួរ! អាកាសធាតុព្រឹកនេះស្រស់ សមនឹងដើរលំហែក្រោមដើមឈើ!`,
              `សួស្ដី! ឃើញភូមិស្រុកយើងកាន់តែស្អាត ចិត្តរីករាយណាស់!`,
              `ជម្រាបសួរ! ទឹកតែខ្មែរក្ដៅៗមួយពែងពេលរសៀល ស្រួលអារម្មណ៍មែន!`,
              isFemale
                ? `សួស្ដី! ថ្ងៃនេះខ្ញុំដេរប៉ាក់និងដាំផ្កាជុំវិញផ្ទះស្រស់ស្អាតណាស់!`
                : `សួស្ដី! ថ្ងៃនេះខ្ញុំកាត់មែកឈើនិងមើលចម្ការបន្លែស្រួលចិត្តណាស់!`,
              `ជម្រាបសួរ! សូមឱ្យជីវិតវ័យចាស់ទុំរបស់យើងពោរពេញដោយក្ដីសុខ!`,
            ];
    case "senior_68_69y":
      return pair.isSpeakingToYounger
        ? [
            `${addr}អើយ ហូបបាយហើយឬនៅ?`,
            `មកអង្គុយជិត${self}មក${addr}! ${self}នឹកណាស់!`,
            `${addr}! ថ្ងៃនេះសុខសប្បាយជាទេ ដើរប្រយ័ត្នណា!`,
            `${self}សប្បាយចិត្តណាស់បានឃើញ${addr}ញញឹមស្រស់បែបនេះ!`,
            `${addr}អើយ កុំប្រញាប់ពេក មកជជែករឿងល្អៗជាមួយ${self}បន្តិច!`,
            `មាននំខ្មែរផ្អែមៗ ចាំ${self}ចែក${addr}ញ៉ាំលេង!`,
            `${addr}កុំភ្លេចមើលថែសុខភាពណា អាកាសធាតុប្រែប្រួល!`,
            `${self}ចាំនិទានរឿងភូមិយើងកាលជំនាន់ដើមឱ្យ${addr}ស្ដាប់!`,
            `${addr}អើយ! មកឱប${self}មួយមក បាត់នឹកអស់!`,
            `ឃើញ${addr}មកលេងម្ដងៗ ${self}ស្រឡះមុខស្រឡះមាត់ណាស់!`,
            `${addr}! ខំរៀនឱ្យពូកែ ក្លាយជាមនុស្សល្អក្នុងសង្គមណា!`,
            `${self}រក្សាទុកផ្លែឈើទុំផ្អែមៗពីចម្ការសម្រាប់${addr}!`,
            `${addr}អើយ កុំភ្លេចស្ដាប់ដំបូន្មានប៉ាម៉ាក់ណា!`,
            `ថ្ងៃនេះ${addr}ស្លៀកពាក់ស្អាតណាស់ មើលទៅគួរឱ្យស្រឡាញ់!`,
            `${addr}! ពេលហត់មកអង្គុយសម្រាកក្រោមដើមឈើក្បែរ${self}!`,
            `${self}សូមជូនពរ${addr}រៀនពូកែ ការងាររលូន សុខសប្បាយគ្រប់យ៉ាង!`,
            `${addr}អើយ ព្រឹកនេះ${addr}គេងលក់ស្រួលទេ?`,
            `មកជួយ${self}ស្រោចផ្កាឈូកក្នុងពាងបន្តិចមក${addr}!`,
            `${addr}! កុំហូបទឹកកកច្រើនពេកណា ប្រយ័ត្នឈឺក!`,
            `សំឡេង${addr}ពិរោះដូចបក្សីពេលព្រឹកអ៊ីចឹង!`,
            `${addr}អើយ យកកន្សែងក្រមាជូតញើសផង រត់លេងក្ដៅខ្លួនហើយ!`,
            `${self}ស្ម័គ្រចិត្តស្ដាប់រឿងរ៉ាវសាលារបស់${addr}រហូត!`,
            `${addr}! ពេលធ្វើការឆ្ងាយផ្ទះ កុំភ្លេចហូបបាយឱ្យទៀងម៉ោង!`,
            `${self}មានដំណាំស្វាយទុំផ្អែមណាស់ ចាំបេះផ្ញើ${addr}ទៅផ្ទះ!`,
            `${addr}អើយ ចេះគោរពដឹងគុណបុព្វបុរស នឹងមានសិរីសួស្ដី!`,
            `មកអង្គុយបក់ផ្លិតជិត${self}មក ខ្យល់ត្រជាក់ស្រួលណាស់!`,
            `${addr}! សើចញញឹមញឹកញាប់ណា ជីវិតនឹងស្រស់បំព្រង!`,
            `${self}នឹកកូនចៅគ្រប់ពេល ទំនេរពេលណាឈៀងមកលេង${self}ណា!`,
            `${addr}អើយ ថ្ងៃនេះមានដំណឹងល្អអ្វីចង់អួត${self}អត់?`,
            `កុំភ្លេចធ្វើបុណ្យនិងមានចិត្តសប្បុរសណា${addr}!`,
            isFemale
              ? `មកជិតយាយមក${addr}! យាយចង់ស្ទាបថ្ពាល់ទន់ៗ និងឱ្យពរ${addr}!`
              : `មកជិតតាមក${addr}! តាចង់បង្រៀន${addr}ធ្វើកណ្ដឹងស្លឹកត្នោត!`,
            isFemale
              ? `${addr}អើយ យាយដាំបបរផ្អែមទុកឱ្យ${addr}ញ៉ាំឆ្ងាញ់ៗណា!`
              : `${addr}អើយ តារៀបរឿងព្រេងបុរាណពីរោះៗទុកនិទានឱ្យ${addr}!`,
          ]
        : [
            `ជម្រាបសួរ! ថ្ងៃនេះអាកាសធាតុស្រួល សុខភាពល្អទេ?`,
            `អូយ បានជួបគ្នាជជែករឿងចាស់ៗ សប្បាយចិត្តណាស់!`,
            `ព្រឹកនេះពិសាតែក្ដៅៗស្រួលបំពង់កណាស់!`,
            `ភូមិយើងថ្ងៃនេះស្ងប់សុខស្រួលចិត្តណាស់!`,
            `បានដើរលេងហាត់ប្រាណតិចៗចឹង រាងកាយស្រឡះល្អ!`,
            `នឹករលឹកគ្រាដើមណាស់ ថ្ងៃនេះបានជួបគ្នាកក់ក្ដៅមែន!`,
            `អរគុណដែលតែងសួរសុខទុក្ខគ្នាជានិច្ច!`,
            `ជម្រាបសួរ! យប់មិញគេងលក់ស្រួលទេ? ព្រឹកនេះអារម្មណ៍ល្អណាស់!`,
            `កូនចៅយើងធំៗអស់ហើយ សង្ឃឹមថាពួកគេស្រឡាញ់គ្នាជានិច្ច!`,
            `បានអង្គុយស្ដាប់សំឡេងសត្វបក្សីពេលព្រឹក សប្បាយចិត្តមែនទែន!`,
            `អាយុប៉ុណ្ណេះហើយ មិនប្រាថ្នាអ្វីក្រៅពីសុខភាពល្អនិងចិត្តស្ងប់!`,
            `ជម្រាបសួរ! ថ្ងៃនេះមានគម្រោងទៅវត្តស្ដាប់ធម៌ទេ?`,
            `ដើមឈើក្នុងភូមិយើងចេះតែធំៗ ផ្ដល់ម្លប់ត្រជាក់ដល់កូនចៅ!`,
            `សូមជូនពរឱ្យពួកយើងមានកម្លាំងមាំមួន និងសប្បាយចិត្តរាល់ថ្ងៃ!`,
            `ព្រឹកនេះកន្សែងក្រមារំខ្លួនកក់ក្ដៅ អង្គុយមើលថ្ងៃរះស្អាតណាស់!`,
            `ជម្រាបសួរ! សុខភាពជង្គង់និងចង្កេះមួយរយៈនេះស្រួលទេ?`,
            `អូយ នឹកសំឡេងភ្លេងការនិងបុណ្យទានកាលជំនាន់មុនមែន!`,
            `ថ្ងៃនេះបានកូនចៅមកជួបជុំនៅផ្ទះ ចិត្តរំភើបណាស់!`,
            `ជម្រាបសួរ! យូរៗម្ដងបានញ៉ាំបន្លែស្ងោរនិងត្រីអាំង ឆ្ងាញ់ប្លែក!`,
            `កុំភ្លេចពិសាទឹកក្ដៅឧណ្ហៗនិងហាលថ្ងៃព្រឹកខ្លះណា!`,
            `ចិត្តជ្រះថ្លា មិនប្រកាន់ខឹងអ្នកណា រស់នៅសុខស្រួលណាស់!`,
            `ជម្រាបសួរ! ចៅៗនៅផ្ទះអ្នកលេងរពឹសគួរឱ្យស្រឡាញ់ណាស់មែនទេ?`,
            `ថ្ងៃនេះផ្កាចំប៉ីក្រអូបពេញភូមិ នឹកអនុស្សាវរីយ៍ចាស់ៗ!`,
            `បានអង្គុយរំលឹករឿងពីដើមជាមួយមិត្តចាស់ សើចមិនឈប់!`,
            `ជម្រាបសួរ! កុំប្រញាប់ដើរពេកណា ដើរយឺតៗតាមសម្រួល!`,
            `សូមឱ្យទេវតាថែរក្សាពួកយើងនិងកូនចៅឱ្យមានសេចក្ដីសុខ!`,
            isFemale
              ? `ថ្ងៃនេះយាយចង់ទៅទិញម្លូស្លា និងផ្កាឈូកទៅថ្វាយព្រះ!`
              : `ថ្ងៃនេះតាអង្គុយត្បាញកន្ត្រក និងស្ដាប់វិទ្យុសប្បាយចិត្តណាស់!`,
            `ជម្រាបសួរ! បានជួបមុខមិត្តចាស់បែបនេះ អាយុវែងបន្ថែមទៀត!`,
          ];
    case "elder_83y":
      return [
        `${pair.isSpeakingToYounger ? `${addr}អើយ ` : ""}${self}ដើរយឺតៗ តែសប្បាយចិត្តណាស់បានជួបគ្នា!`,
        `${pair.isSpeakingToYounger ? `${addr}សុខសប្បាយជាទេ? ` : ""}សូមជូនពរឱ្យមានសេចក្ដីសុខ និងសុខភាពល្អ!`,
        `ជីវិតមួយនេះឆ្លងកាត់ច្រើនណាស់... ថ្ងៃនេះអាកាសធាតុកក់ក្ដៅល្អណាស់!`,
        `${self}កាន់ឈើច្រត់មកអង្គុយមើលកូនចៅ សប្បាយចិត្តមែនទែន!`,
        `${pair.isSpeakingToYounger ? `${addr}អើយ ` : ""}សូមរក្សាចិត្តស្ងប់ និងស្រឡាញ់គ្នាទៅវិញទៅមកណា!`,
        `ពន្លឺថ្ងៃព្រឹកនេះកក់ក្ដៅដូចក្ដីស្រឡាញ់របស់គ្រួសារអ៊ីចឹង!`,
        `${pair.isSpeakingToYounger ? `${addr}អើយ ` : ""}អ្វីៗមិនអស្ចារ្យជាងចិត្តស្ងប់និងសេចក្ដីសុខឡើយ!`,
        `សំឡេងសើចរបស់កូនចៅ ជាថ្នាំប៉ូវកម្លាំងដ៏ល្អបំផុតសម្រាប់${self}!`,
        `ដើរមើលទេសភាពភូមិយើងបែបនេះ ធ្វើឱ្យ${self}នឹកដល់អនុស្សាវរីយ៍ចាស់ៗ!`,
        `${pair.isSpeakingToYounger ? `${addr}អើយ ` : ""}អាយុ៨៣ឆ្នាំហើយ នៅតែស្រឡាញ់ជីវិតនិងមនុស្សជុំវិញខ្លួន!`,
        `បើចង់រស់នៅសុខស្រួល ចូរចេះដឹងគុណ និងអធ្យាស្រ័យឱ្យគ្នាណា!`,
        `${self}សូមផ្ដល់ពរជ័យ សិរីសួស្ដី ជ័យមង្គល ដល់កូនចៅទាំងអស់!`,
        `ខ្យល់ត្រជាក់ក្រោមម្លប់ដើមពោធិ៍ ធ្វើឱ្យចិត្ត${self}ជ្រះថ្លាណាស់!`,
        `${pair.isSpeakingToYounger ? `${addr}អើយ ` : ""}ទោះជាចាស់ហើយ តែ${self}តែងនឹករលឹកនិងបារម្ភពីកូនចៅជានិច្ច!`,
        `ពាក្យសម្ដីផ្អែមល្ហែមមួយម៉ាត់ មានតម្លៃជាងមាសប្រាក់រាប់តម្លឹង!`,
        `រក្សាប្រពៃណីល្អៗរបស់ខ្មែរយើង កុំឱ្យបាត់បង់ណាកូនចៅអើយ!`,
        `ថ្ងៃនេះ${self}បានអង្គុយស្ដាប់សំឡេងទឹកហូរ ស្រួលអារម្មណ៍ណាស់!`,
        `អរគុណដែលនៅចាំជជែកកំដរ${self} សូមឱ្យមានអាយុវែង សុខភាពមាំមួន!`,
        `${pair.isSpeakingToYounger ? `${addr}អើយ ` : ""}ដង្ហើមចេញចូលមួយៗ ជីវិតនេះខ្លីណាស់ ចូរធ្វើតែអំពើល្អ!`,
        `ទោះភ្នែក${self}ស្រវាំងបន្តិច តែ${self}នៅតែមើលឃើញភាពកក់ក្ដៅរបស់កូនចៅ!`,
        `មរតកដ៏ធំបំផុតមិនមែនទ្រព្យសម្បត្តិទេ គឺសីលធម៌និងសេចក្ដីសុចរិត!`,
        `${self}សូមជូនពរឱ្យផ្លូវជីវិតរបស់${pair.isSpeakingToYounger ? addr : "អ្នក"}ភ្លឺថ្លាដូចព្រះចន្ទពេញបូណ៌មី!`,
        `សត្វបក្សីចេះរកទ្រនំ មនុស្សយើងត្រូវចេះស្គាល់ឫសគល់និងគ្រួសារ!`,
        `${pair.isSpeakingToYounger ? `${addr}អើយ ` : ""}ពេលមានទុក្ខកុំភ្លេចញញឹម ព្រោះគ្មានអ្វីស្ថិតស្ថេររហូតឡើយ!`,
        `ដើមត្នោតខ្ពស់ៗនៅតែឈររឹងមាំ ដូចទឹកចិត្តអត់ធ្មត់របស់ប្រជាជនខ្មែរ!`,
        `អង្គុយពិសាទឹកតែក្ដៅៗ នឹកដល់មនុស្សជាទីស្រឡាញ់ដែលកន្លងផុតទៅ។`,
        `${self}ពេញចិត្តណាស់បានឃើញក្មេងៗចេះសំពះជម្រាបសួរដោយសុភាព!`,
        `${pair.isSpeakingToYounger ? `${addr}អើយ ` : ""}សូមរក្សាទឹកចិត្តមេត្តា ករុណា មុទិតា ឧបេក្ខា ក្នុងខ្លួន!`,
        `រាល់ព្រឹកភ្ញាក់ឡើងបានដកដង្ហើមខ្យល់បរិសុទ្ធ គឺជាពរជ័យធំហើយ!`,
        `កុំប្រញាប់ប្រញាល់ដេញតាមលោកីយ៍ពេក ឈប់មើលផ្ការីកខ្លះណា!`,
        `ពរជ័យបួនប្រការ អាយុ វណ្ណៈ សុខៈ ពលៈ សូមកើតមានដល់កូនចៅ!`,
        `ពាក្យចាស់ពោលថា ដាំឈើរំពឹងផ្លែ ធ្វើល្អរំពឹងសេចក្ដីសុខ។`,
        `ដៃជ្រីវជ្រួញរបស់${self}នេះ ធ្លាប់បីបមថ្នាក់ថ្នមគ្រួសារដោយក្ដីស្រឡាញ់!`,
        `សូមឱ្យភូមិស្រុកយើងមានសន្តិភាព ភ្លៀងផ្គរត្រូវរដូវកាលជានិច្ច!`,
        isFemale
          ? `យាយអាយុ៨៣ឆ្នាំហើយ សប្បាយចិត្តណាស់បានអង្គុយជជែកលេងផ្ដល់ពរដល់កូនចៅ!`
          : `តាអាយុ៨៣ឆ្នាំហើយ នៅតែចាំច្រៀងចាប៉ីនិងនិទានធម៌អប់រំកូនចៅ!`,
        isFemale
          ? `${pair.isSpeakingToYounger ? `${addr}អើយ ` : ""}មកអង្គុយជិតយាយ យាយបក់ផ្លិតនិងបួងសួងសេចក្ដីសុខឱ្យ!`
          : `${pair.isSpeakingToYounger ? `${addr}អើយ ` : ""}មកអង្គុយជិតតា តាផ្ដាំមេរៀនជីវិតដែលឆ្លងកាត់៨៣ឆ្នាំមក!`,
      ];
  }
}

const AGE_DIALOGUE_EXPANSIONS: Readonly<Record<AgeSpeechStageId, AgeStageDialogueExpansion>> = {
  infant_8m: INFANT_8M_EXPANSION,
  child_5y: CHILD_5Y_EXPANSION,
  teen_14y: TEEN_14Y_EXPANSION,
  young_22_23y: YOUNG_22_23Y_EXPANSION,
  adult_38y: ADULT_38Y_EXPANSION,
  mid_54y: MID_54Y_EXPANSION,
  senior_68_69y: SENIOR_68_69Y_EXPANSION,
  elder_83y: ELDER_83Y_EXPANSION,
};

const COMEDY_DIALOGUE_EXPANSIONS: Readonly<Record<AgeSpeechStageId, AgeStageDialogueExpansion>> = {
  infant_8m: COMEDY_INFANT_8M_EXPANSION,
  child_5y: COMEDY_CHILD_5Y_EXPANSION,
  teen_14y: COMEDY_TEEN_14Y_EXPANSION,
  young_22_23y: COMEDY_YOUNG_22_23Y_EXPANSION,
  adult_38y: COMEDY_ADULT_38Y_EXPANSION,
  mid_54y: COMEDY_MID_54Y_EXPANSION,
  senior_68_69y: COMEDY_SENIOR_68_69Y_EXPANSION,
  elder_83y: COMEDY_ELDER_83Y_EXPANSION,
};

const DOUBLE_DIALOGUE_EXPANSIONS: Readonly<Record<AgeSpeechStageId, AgeStageDialogueExpansion>> = {
  infant_8m: DOUBLE_INFANT_8M_EXPANSION,
  child_5y: DOUBLE_CHILD_5Y_EXPANSION,
  teen_14y: DOUBLE_TEEN_14Y_EXPANSION,
  young_22_23y: DOUBLE_YOUNG_22_23Y_EXPANSION,
  adult_38y: DOUBLE_ADULT_38Y_EXPANSION,
  mid_54y: DOUBLE_MID_54Y_EXPANSION,
  senior_68_69y: DOUBLE_SENIOR_68_69Y_EXPANSION,
  elder_83y: DOUBLE_ELDER_83Y_EXPANSION,
};

const DOUBLE_V2_DIALOGUE_EXPANSIONS: Readonly<Record<AgeSpeechStageId, AgeStageDialogueExpansion>> = {
  infant_8m: DOUBLE_V2_INFANT_8M_EXPANSION,
  child_5y: DOUBLE_V2_CHILD_5Y_EXPANSION,
  teen_14y: DOUBLE_V2_TEEN_14Y_EXPANSION,
  young_22_23y: DOUBLE_V2_YOUNG_22_23Y_EXPANSION,
  adult_38y: DOUBLE_V2_ADULT_38Y_EXPANSION,
  mid_54y: DOUBLE_V2_MID_54Y_EXPANSION,
  senior_68_69y: DOUBLE_V2_SENIOR_68_69Y_EXPANSION,
  elder_83y: DOUBLE_V2_ELDER_83Y_EXPANSION,
};

const DOUBLE_V3_DIALOGUE_EXPANSIONS: Readonly<Record<AgeSpeechStageId, AgeStageDialogueExpansion>> = {
  infant_8m: DOUBLE_V3_INFANT_8M_EXPANSION,
  child_5y: DOUBLE_V3_CHILD_5Y_EXPANSION,
  teen_14y: DOUBLE_V3_TEEN_14Y_EXPANSION,
  young_22_23y: DOUBLE_V3_YOUNG_22_23Y_EXPANSION,
  adult_38y: DOUBLE_V3_ADULT_38Y_EXPANSION,
  mid_54y: DOUBLE_V3_MID_54Y_EXPANSION,
  senior_68_69y: DOUBLE_V3_SENIOR_68_69Y_EXPANSION,
  elder_83y: DOUBLE_V3_ELDER_83Y_EXPANSION,
};

const DOUBLE_V4_DIALOGUE_EXPANSIONS: Readonly<Record<AgeSpeechStageId, AgeStageDialogueExpansion>> = {
  infant_8m: DOUBLE_V4_INFANT_8M_EXPANSION,
  child_5y: DOUBLE_V4_CHILD_5Y_EXPANSION,
  teen_14y: DOUBLE_V4_TEEN_14Y_EXPANSION,
  young_22_23y: DOUBLE_V4_YOUNG_22_23Y_EXPANSION,
  adult_38y: DOUBLE_V4_ADULT_38Y_EXPANSION,
  mid_54y: DOUBLE_V4_MID_54Y_EXPANSION,
  senior_68_69y: DOUBLE_V4_SENIOR_68_69Y_EXPANSION,
  elder_83y: DOUBLE_V4_ELDER_83Y_EXPANSION,
};

export function getAgeAwareOpeningLines(
  speaker: CharacterAgeSpeechProfile,
  partner?: CharacterAgeSpeechProfile | null
): readonly string[] {
  const pair = resolveAgeSpeechPair(speaker, partner);
  const baseOpenings = getAgeOpenings(pair);
  const expansion = AGE_DIALOGUE_EXPANSIONS[speaker.stageId];
  if (!expansion) return baseOpenings;
  const isFemale = speaker.gender === "female";
  const ctx = {
    self: pair.selfPronounKm,
    addr: pair.partnerAddressKm,
    polite: isFemale ? "ចាស" : "បាទ",
    isFemale,
  };
  const extraOpenings = isFemale
    ? expansion.openings.female(ctx)
    : expansion.openings.male(ctx);
  const dinnerExpansion = FAMILY_DINNER_EXPANSIONS[speaker.stageId];
  const dinnerOpenings = dinnerExpansion
    ? isFemale
      ? dinnerExpansion.openings.female(ctx)
      : dinnerExpansion.openings.male(ctx)
    : [];
  const comedyExpansion = COMEDY_DIALOGUE_EXPANSIONS[speaker.stageId];
  const comedyOpenings = comedyExpansion
    ? isFemale
      ? comedyExpansion.openings.female(ctx)
      : comedyExpansion.openings.male(ctx)
    : [];
  const doubleExpansion = DOUBLE_DIALOGUE_EXPANSIONS[speaker.stageId];
  const doubleOpenings = doubleExpansion
    ? isFemale
      ? doubleExpansion.openings.female(ctx)
      : doubleExpansion.openings.male(ctx)
    : [];
  const doubleV2Expansion = DOUBLE_V2_DIALOGUE_EXPANSIONS[speaker.stageId];
  const doubleV2Openings = doubleV2Expansion
    ? isFemale
      ? doubleV2Expansion.openings.female(ctx)
      : doubleV2Expansion.openings.male(ctx)
    : [];
  const doubleV3Expansion = DOUBLE_V3_DIALOGUE_EXPANSIONS[speaker.stageId];
  const doubleV3Openings = doubleV3Expansion
    ? isFemale
      ? doubleV3Expansion.openings.female(ctx)
      : doubleV3Expansion.openings.male(ctx)
    : [];
  const doubleV4Expansion = DOUBLE_V4_DIALOGUE_EXPANSIONS[speaker.stageId];
  const doubleV4Openings = doubleV4Expansion
    ? isFemale
      ? doubleV4Expansion.openings.female(ctx)
      : doubleV4Expansion.openings.male(ctx)
    : [];
  const happyJoyExpansion = HAPPY_JOY_EXPANSIONS[speaker.stageId];
  const happyJoyOpenings = happyJoyExpansion
    ? isFemale
      ? happyJoyExpansion.openings.female(ctx)
      : happyJoyExpansion.openings.male(ctx)
    : [];
  const teen15yOpenings =
    speaker.ageYears === 15
      ? isFemale
        ? TEEN_15Y_FUN_PACK.openings.female(ctx)
        : TEEN_15Y_FUN_PACK.openings.male(ctx)
      : [];
  const unhappySadExpansion = UNHAPPY_SAD_EXPANSIONS[speaker.stageId];
  const unhappySadOpenings = unhappySadExpansion
    ? isFemale
      ? unhappySadExpansion.openings.female(ctx)
      : unhappySadExpansion.openings.male(ctx)
    : [];
  const angryExpansion = ANGRY_EXPANSIONS[speaker.stageId];
  const angryOpenings = angryExpansion
    ? isFemale
      ? angryExpansion.openings.female(ctx)
      : angryExpansion.openings.male(ctx)
    : [];
  const outingExpansion = OUTING_WALK_EXPANSIONS[speaker.stageId];
  const outingOpenings = outingExpansion
    ? isFemale
      ? outingExpansion.openings.female(ctx)
      : outingExpansion.openings.male(ctx)
    : [];
  const fearExpansion = FEAR_SCARED_EXPANSIONS[speaker.stageId];
  const fearOpenings = fearExpansion
    ? isFemale
      ? fearExpansion.openings.female(ctx)
      : fearExpansion.openings.male(ctx)
    : [];
  const questionExpansion = INQUIRY_QUESTION_EXPANSIONS[speaker.stageId];
  const questionOpenings = questionExpansion
    ? isFemale
      ? questionExpansion.openings.female(ctx)
      : questionExpansion.openings.male(ctx)
    : [];
  const apologyExpansion = APOLOGY_FORGIVE_EXPANSIONS[speaker.stageId];
  const apologyOpenings = apologyExpansion
    ? isFemale
      ? apologyExpansion.openings.female(ctx)
      : apologyExpansion.openings.male(ctx)
    : [];
  const forgivenessExpansion = FORGIVENESS_EXPANSIONS[speaker.stageId];
  const forgivenessOpenings = forgivenessExpansion
    ? isFemale
      ? forgivenessExpansion.openings.female(ctx)
      : forgivenessExpansion.openings.male(ctx)
    : [];
  const unforgivingExpansion = UNFORGIVING_EXPANSIONS[speaker.stageId];
  const unforgivingOpenings = unforgivingExpansion
    ? isFemale
      ? unforgivingExpansion.openings.female(ctx)
      : unforgivingExpansion.openings.male(ctx)
    : [];
  const agreeDisagreeExpansion = AGREE_DISAGREE_EXPANSIONS[speaker.stageId];
  const agreeDisagreeOpenings = agreeDisagreeExpansion
    ? isFemale
      ? agreeDisagreeExpansion.openings.female(ctx)
      : agreeDisagreeExpansion.openings.male(ctx)
    : [];
  const resolveRefuseExpansion = RESOLVE_REFUSE_EXPANSIONS[speaker.stageId];
  const resolveRefuseOpenings = resolveRefuseExpansion
    ? isFemale
      ? resolveRefuseExpansion.openings.female(ctx)
      : resolveRefuseExpansion.openings.male(ctx)
    : [];
  const goNotGoExpansion = GO_NOT_GO_EXPANSIONS[speaker.stageId];
  const goNotGoOpenings = goNotGoExpansion
    ? isFemale
      ? goNotGoExpansion.openings.female(ctx)
      : goNotGoExpansion.openings.male(ctx)
    : [];
  const qaStageOpenings = getQaQuestionsForStageGender(
    speaker.stageId,
    isFemale ? "female" : "male"
  );
  return mergeUniqueKhmerLines(
    qaStageOpenings,
    mergeUniqueKhmerLines(
    mergeUniqueKhmerLines(
      mergeUniqueKhmerLines(
        mergeUniqueKhmerLines(
          mergeUniqueKhmerLines(
            mergeUniqueKhmerLines(
              mergeUniqueKhmerLines(
                mergeUniqueKhmerLines(
                  mergeUniqueKhmerLines(
                    mergeUniqueKhmerLines(
                      mergeUniqueKhmerLines(
                        mergeUniqueKhmerLines(
                          mergeUniqueKhmerLines(
                            mergeUniqueKhmerLines(
                              mergeUniqueKhmerLines(
                                mergeUniqueKhmerLines(
                                  mergeUniqueKhmerLines(
                                    mergeUniqueKhmerLines(
                                      mergeUniqueKhmerLines(baseOpenings, extraOpenings),
                                      dinnerOpenings
                                    ),
                                    comedyOpenings
                                  ),
                                  doubleOpenings
                                ),
                                doubleV2Openings
                              ),
                              doubleV3Openings
                            ),
                            doubleV4Openings
                          ),
                          happyJoyOpenings
                        ),
                        teen15yOpenings
                      ),
                      unhappySadOpenings
                    ),
                    angryOpenings
                  ),
                  outingOpenings
                ),
                fearOpenings
              ),
              questionOpenings
            ),
            apologyOpenings
          ),
          forgivenessOpenings
        ),
        unforgivingOpenings
      ),
      agreeDisagreeOpenings
    ),
    mergeUniqueKhmerLines(resolveRefuseOpenings, goNotGoOpenings)
  )
  );
}

/**
 * Provides age-authentic spoken Khmer replies keyed by semantic dialogue topic
 * so an 8-month baby, 5-year child, 14-year teen, 22-23y young adult, 38y parent,
 * 54y experienced adult, 68-69y grandparent, and 83y wise elder each talk naturally.
 */
function getBaseAgeAwareRepliesForTopic(
  topic: SocialDialogueTopic,
  speaker: CharacterAgeSpeechProfile,
  pair: AgeSpeechPairRelation,
  self: string,
  addr: string,
  polite: string,
  isFemale: boolean
): readonly string[] | null {
  if (speaker.stageId === "infant_8m") {
    switch (topic) {
      case "food_drink":
        return [
          "ញ៉ាំៗ! អ៊ូ!",
          `ម៉ាំៗ ${addr}!`,
          "ហិហិ ឆ្ងាញ់ៗ!",
          "អាអ៊ូ! ទឹកដោះគោៗ!",
          `ប៉ាំៗ ${addr}! ឃ្លានៗ!`,
          "ហិហិ! ចង់ញ៉ាំផ្លែឈើទន់ៗ!",
          "អ៊ែ... ចេកទុំផ្អែមៗ!",
          `អ៊ូ... សុំទឹកផឹក ${addr}!`,
          "ហិហិ! បបរក្ដៅៗ ម៉ាំៗ!",
          "អាអ៊ូ! ស្លាបព្រាតូចៗ!",
          "ម៉ាំៗ... ឆ្អែតហើយហិហិ!",
          isFemale ? `កូនស្រីឃ្លានម៉ាំៗ ${addr}!` : `កូនប្រុសឃ្លានម៉ាំៗ ${addr}!`,
        ];
      case "sad_comfort":
      case "fear_protect":
        return [
          `អ៊ែ... អោប ${addr}!`,
          "ហិហិ កុំយំៗ!",
          `ប៉ាៗ ម៉ាក់ៗ នៅទីនេះ!`,
          `អ៊ូ... ចាប់ដៃ ${addr}!`,
          `អា... កុំខ្លាចៗ ${addr}ជិតនេះ!`,
          "ហិហិ! ជូតទឹកភ្នែក មកញញឹម!",
          `អ៊ែ... ប៉ោងៗឱបជាប់ ${addr}!`,
          "អ៊ូ... កុំភ័យណា អាអ៊ូ!",
          "ហិហិ! លួងតិចៗ សើចហើយ!",
          `អា... សុំកន្សែងជូតថ្ពាល់ ${addr}!`,
          "អ៊ូយ... មកជិតៗអង្គុយជាប់!",
          isFemale ? `កូនស្រីឱប${addr}កក់ក្ដៅ!` : `កូនប្រុសឱប${addr}កក់ក្ដៅ!`,
        ];
      case "farewell":
        return [
          `បាយបាយ ${addr}!`,
          "ហិហិ បាយបាយ!",
          `អាអ៊ូ! ជួបគ្នាទៀត ${addr}!`,
          "ប៉ាក់ៗ បាយបាយៗ!",
          `បក់ដៃបាយបាយ ${addr}!`,
          "អ៊ូ... កុំទៅឆ្ងាយពេក!",
          "ហិហិ! ជួបស្អែកទៀតណា!",
          `អា... ជម្រាបលា ${addr}!`,
        ];
      case "animals_nature":
        return [
          "អូ... មើលៗ!",
          "ហិហិ គួរឱ្យស្រឡាញ់!",
          "អាអ៊ូ! សត្វៗ!",
          "អា... ផ្កាៗ ស្អាតៗ!",
          "ហិហិ! បក្សីៗ ហើរលើមេឃ!",
          "អ៊ូ... ត្រីហែលៗ!",
          "អ៊ែ... ឆ្មាម៉ែវៗ!",
          "ហិហិ! ឆ្កែអូសកន្ទុយ!",
          "អា... មេអំបៅពណ៌ៗ!",
          "អ៊ូ... ដើមឈើបក់ៗ!",
          "ហិហិ! ទន្សាយលោតតុបៗ!",
          "អាអ៊ូ! សត្វដំរីធំៗ!",
        ];
      case "tired_rest":
        return [
          `អ៊ែ... ងងុយហើយ ${addr}!`,
          "អ៊ូ... ចង់គេងអង្រឹង!",
          `ពរៗកូនគេង ${addr}!`,
          "ហ៊ា... ស្ងាបធំៗហើយ!",
          "អាអ៊ូ... ភ្នែកបិទតិចៗ!",
          "អ៊ូយ... ខ្នើយទន់ៗកក់ក្ដៅ!",
        ];
      case "happy_celebrate":
        return [
          "ហិហិ! ទះដៃប៉ាក់ៗ!",
          "អាអ៊ូ! សប្បាយខ្លាំង!",
          `យេ៎! ញញឹមដាក់ ${addr}!`,
          "ហិហិ! ជើងទាត់ៗរាំ!",
          "អ៊ូ... សើចកខិកៗ!",
          "អា... ឡើងលើៗ ហិហិ!",
        ];
      default:
        return [
          `ហិហិ! ${addr}!`,
          "អាអ៊ូ... សប្បាយណាស់!",
          `មើលនុះ ${addr}!`,
          "អ៊ែ... ប៉ាប៉ា ម៉ាក់ៗ!",
          "ហិហិ លេងៗ!",
          `ទះដៃៗ ${addr}!`,
          "អាអ៊ូ! ចង់លើកពរ!",
          "ហិហិ! កូនស្រឡាញ់!",
          `អ៊ូយ... ងងុយតិចៗ ${addr}!`,
          "ហិហិ! ញញឹមដាក់គ្នា!",
          `អា... មកលេងបិទពួន ${addr}!`,
          "អ៊ូ... តុក្កតាទន់ៗ!",
          "ហិហិ! ច្រៀងអាអ៊ូ!",
          `អ៊ែ... ស្ដាប់ភ្លេងពិរោះ ${addr}!`,
          "អាអ៊ូ! ពពកសៗលើមេឃ!",
          "ហិហិ! ជើងតូចៗរត់តិចៗ!",
          `អ៊ូ... ចង់ថើបថ្ពាល់ ${addr}!`,
          "ហិហិ! បាល់មូលៗរមៀល!",
          "អា... ចង្អុលមើលភ្លើង!",
          isFemale ? `ហិហិ! កូនស្រីតូចស្រឡាញ់${addr}!` : `ហិហិ! កូនប្រុសតូចស្រឡាញ់${addr}!`,
        ];
    }
  }

  if (speaker.stageId === "child_5y") {
    switch (topic) {
      case "greeting_wellbeing":
        return [
          `ខ្ញុំសប្បាយណាស់! ចុះ${addr}វិញ?`,
          `ថ្ងៃនេះខ្ញុំអត់ឈឺទេ សប្បាយរត់លេង!`,
          `សុខសប្បាយ! ${addr}លេងជាមួយខ្ញុំទេ?`,
          `សប្បាយពេញបេះដូង! ថ្ងៃនេះខ្ញុំបានលេងច្រើន!`,
          `សុខសប្បាយណាស់${addr}! ថ្ងៃនេះខ្ញុំរត់លេងទាល់តែហត់!`,
          `អារម្មណ៍ល្អមែនទែន! ចុះ${addr}មានរឿងសប្បាយអីដែរ?`,
          `សប្បាយណាស់! ម្សិលមិញខ្ញុំគេងលក់ស្រួលណាស់!`,
          `យេ៎! ថ្ងៃនេះខ្ញុំមានកម្លាំងលេងពេញមួយថ្ងៃ!`,
          `${polite}${addr}! ខ្ញុំសុខសប្បាយ ហើយញ៉ាំបាយឆ្អែតហើយ!`,
          `ហិហិ! ថ្ងៃនេះអត់ខូចទេ ស្ដាប់បង្គាប់ម៉ាក់ប៉ារហូត!`,
          `សុខសប្បាយជាធម្មតា ទើបរៀនចប់បទចម្រៀងថ្មី!`,
          `ថ្ងៃនេះសប្បាយមែន ព្រោះបានជួប${addr}នៅទីនេះ!`,
          `អត់មានឈឺក្បាលឬផ្ដាសាយទេ ខ្ញុំរឹងមាំដូចតោ!`,
          `សប្បាយខ្លាំងណាស់ ថ្ងៃនេះអ្នកគ្រូដាក់ផ្កាយមាសឱ្យ!`,
          isFemale
            ? `${polite}! ថ្ងៃនេះខ្ញុំរីករាយដូចផ្កាឈូករីកអ៊ីចឹង!`
            : `${polite}! ថ្ងៃនេះខ្ញុំមានកម្លាំងរត់ប្រណាំងឈ្នះគេទៀត!`,
          `ហិហិ! ចង់លេងសើចជាមួយ${addr}ពេញមួយរសៀល!`,
        ];
      case "food_drink":
        return [
          "វ៉ោវ! ខ្ញុំចង់ញ៉ាំនំផ្អែមៗ!",
          "ឃ្លានហើយ! ទៅរកការ៉េមឬផ្លែឈើញ៉ាំ!",
          `ម្ហូបឆ្ងាញ់ណាស់ ${addr}!`,
          "ខ្ញុំចូលចិត្តទឹកដោះគោនិងនំប៉័ងផ្អែម!",
          "ហិហិ! ខ្ញុំចង់ញ៉ាំនំអន្សម និងចេកផ្អែម!",
          "តោះទៅញ៉ាំបាយពងទាជាមួយគ្នា ឆ្ងាញ់ណាស់!",
          "វ៉ោវ! ក្លិនសម្លក្រអូបឈ្ងុយម៉្លេះ!",
          `អរគុណ${addr}ដែលចែកផ្លែឈើឆ្ងាញ់ឱ្យខ្ញុំ!`,
          "ខ្ញុំចង់ផឹកទឹកដូងផ្អែមៗ ត្រជាក់ស្រួលក!",
          "នំគម និងនំកងរសជាតិផ្អែមឆ្ងាញ់មែនទែន!",
          "បបរមាន់ក្ដៅៗញ៉ាំជាមួយនំប៉័ង ស្រួលពោះណាស់!",
          "វ៉ោវ! ផ្លែស្វាយទុំពណ៌លឿងផ្អែមឈ្ងុយ!",
          "ម៉ាក់ធ្វើស៊ុបបន្លែនិងសាច់មាន់ឆ្ងាញ់ដូចភោជនីយដ្ឋាន!",
          "ខ្ញុំសន្យាថាញ៉ាំបន្លែឱ្យអស់ ដើម្បីធំឡើងរឹងមាំ!",
          "ហិហិ! បានញ៉ាំនំប៉័ងសៀមរាបមួយដើម សប្បាយបាត់!",
          "កុំភ្លេចលាងដៃសាប៊ូឱ្យស្អាតមុនញ៉ាំណា!",
        ];
      case "weather_scenery":
        return [
          "វ៉ោវ! មេឃស្អាតដូចតុក្កតាអ៊ីចឹង!",
          "ខ្យល់បក់ត្រជាក់ល្អ តោះបង្ហោះខ្លែង!",
          "ពពកសស្អាតដូចសំឡីស្ករអ៊ីចឹង!",
          "មើលឥន្ទធនូលើមេឃស្អាតណាស់ ចង់គូររូបទុក!",
          "ពន្លឺថ្ងៃកក់ក្ដៅ សប្បាយចេញមករត់លេងក្រៅ!",
          "ភ្លៀងធ្លាក់តិចៗ មានក្លិនដីក្រអូបឈ្ងុយណាស់!",
          "ផ្កាយលើមេឃពេលយប់ ភ្លឺព្រិចៗដូចភ្លើងតូចៗ!",
          "វ៉ោវ! ដើមឈើបក់រេរាំតាមខ្យល់កំប្លែងមែន!",
          "ស្រះទឹកភ្លឺរលោង ឆ្លុះរូបពពកស្អាតណាស់!",
          "ខ្យល់ល្ងាចនេះត្រជាក់ស្រួល មិនបែកញើសទេ!",
          "មើលថ្ងៃលិចពណ៌ទឹកក្រូច ស្អាតដូចរូបក្នុងសៀវភៅ!",
          "ព្រះចន្ទពេញបូណ៌មីមូលដូចនំពៀរអ៊ីចឹង!",
        ];
      case "vehicles_travel":
        return [
          "វ៉ោវ! ឡានធំនោះមានកង់ច្រើនណាស់!",
          "តោះជិះកង់តូចលេងជុំវិញទីធ្លាផ្ទះ!",
          "ខ្ញុំចង់ជិះទូកមើលផ្កាឈូកលើបឹង!",
          "យន្តហោះហោះលើមេឃខ្ពស់ណាស់ ដូចសត្វចាបធំ!",
          "ជិះម៉ូតូកង់បីលេងមើលភូមិស្រុក សប្បាយណាស់!",
          "បើកឡានត្រូវគោរពភ្លើងស្តុប និងពាក់មួកសុវត្ថិភាព!",
          "វ៉ោវ! ខ្ញុំចង់ធ្វើដំណើរទៅលេងសមុទ្រនិងឡើងភ្នំ!",
          "សំឡេងរថភ្លើងបើកឆ្លងស្ពាន ពិរោះចម្លែក!",
        ];
      case "animals_nature":
        return [
          "វ៉ោវ! សត្វនោះគួរឱ្យស្រឡាញ់ណាស់ ខ្ញុំចង់មើល!",
          "ហិហិ មើលវាដើរលេងចុះ កំប្លែងមែន!",
          "ផ្កានុះពណ៌ស្អាតណាស់ ខ្ញុំចង់ថតរូប!",
          "មេអំបៅហើររកផ្កាស្អាតណាស់ ចង់ហើរតាមដែរ!",
          "មើលត្រីលោតលើទឹកស្រះ វ៉ោវ កំប្លែងណាស់!",
          "កូនទន្សាយត្រចៀកវែងៗ គួរឱ្យចង់ឱបមែន!",
          "កូនឆ្កែអូសកន្ទុយដាក់ខ្ញុំ ហិហិ រសើបណាស់!",
          "សត្វដំរីប្រមោយវែងណាស់ ចេះជួយរៀបឈើទៀត!",
          "សំឡេងកង្កែបយំអ៊ុកៗពេលភ្លៀង កំប្លែងណាស់!",
          "សត្វកុកសហើរជាជួរលើវាលស្រែស្អាតមែន!",
          "កូនឆ្មាសម្បុរសដេកកំដៅថ្ងៃ គួរឱ្យស្រឡាញ់ណាស់!",
          "ដើមឈើធំៗជួយផ្ដល់ម្លប់ និងអុកស៊ីសែនឱ្យយើង!",
        ];
      case "plan_invite":
        return [
          "តោះៗ! ទៅរត់លេងប្រណាំងគ្នា!",
          "ខ្ញុំចង់ទៅមើលកន្លែងនោះ! នាំខ្ញុំទៅផង!",
          "យេ៎! ទៅលេងជាមួយគ្នាសប្បាយណាស់!",
          "តោះទៅលេងទោង និងរំអិលនៅសួនកុមារ!",
          "អូខេ! ខ្ញុំទៅហៅមិត្តភក្ដិមកលេងជុំគ្នាដែរ!",
          "តោះទៅរើសដុំថ្មស្អាតៗមាត់ទឹកលេង!",
          "យេ៎! តោះទៅបង្ហោះខ្លែងក្រដាសនៅវាលស្រែ!",
          "តោះគូររូបប្រាសាទ និងសត្វលើក្រដាសជាមួយគ្នា!",
          "ចង់ទៅលេងបិទពួននៅក្រោយដើមឈើធំអត់?",
          "តោះរៀបតុក្កតាធ្វើជារៀនសូត្រ ខ្ញុំធ្វើអ្នកគ្រូ!",
          "អូខេ! ស្អែកយើងទៅចិញ្ចឹមត្រីក្នុងស្រះជុំគ្នា!",
          "តោះលេងចាប់គ្នានៅលើវាលស្មៅបៃតង!",
        ];
      case "sad_comfort":
        return [
          `កុំយំអី${addr}! ខ្ញុំចែកនំឱ្យញ៉ាំ!`,
          `ញញឹមឡើងណា ខ្ញុំលេងជាមួយ${addr}!`,
          `អោបមួយ${addr}! កុំពិបាកចិត្តអី!`,
          `ខ្ញុំចែកតុក្កតាឱ្យ${addr}លេង កុំយំណា!`,
          `ចាំខ្ញុំធ្វើមុខកំប្លែងឱ្យ${addr}សើចឡើងវិញ!`,
          `មានខ្ញុំនៅជិតនេះហើយ កុំភ័យអី${addr}!`,
          `ជូតទឹកភ្នែកទៅណា យើងរាប់ដល់បីហើយសើចព្រមគ្នា!`,
          `ខ្ញុំគូររូបបេះដូងស្អាតៗជូន${addr}ណា!`,
          `បើ${addr}ពិបាកចិត្ត ខ្ញុំអង្គុយជិតកំដររហូត!`,
          `តោះទៅមើលមេអំបៅលេង នឹងបាត់សោកសៅភ្លាម!`,
          `ខ្ញុំចែកស្ករគ្រាប់ផ្អែមបំផុតឱ្យ${addr}ញ៉ាំ!`,
          `កុំបារម្ភអី ខ្ញុំស្រឡាញ់${addr}ច្រើនណាស់!`,
        ];
      case "fear_protect":
        return [
          `កុំខ្លាចអី${addr}! ខ្ញុំកាន់ដៃជាប់ហើយ!`,
          "អូយ... ផ្គរលាន់ខ្លាំងណាស់ ខ្ញុំសុំអោបតិច!",
          "តោះដើរទៅកន្លែងមានពន្លឺភ្លឺស្រួលជាង!",
          "ខ្ញុំហៅប៉ាម៉ាក់មកជួយ មិនបាច់ភ័យទេ!",
          "សត្វតូចនោះមិនខាំទេ វាចង់លេងជាមួយយើង!",
          "កុំភ័យណា ខ្ញុំការពារ${addr}ដូចវីរបុរស!",
          "ដកដង្ហើមធំៗ បាត់ញ័រភ្លាម! ហិហិ!",
          "នៅជិតគ្នាបែបនេះ អត់មានអីគួរឱ្យខ្លាចទេ!",
        ];
      case "angry_argue":
        return [
          "កុំឈ្លោះគ្នាអី យើងជាមិត្តល្អនឹងគ្នាណា!",
          "ខ្ញុំសុំទោស! តោះចែកគ្នាលេងវិញទៅ!",
          "បើខឹងច្រើន មិនស្អាតទេ! ញញឹមឡើងវិញ!",
          "ចាំខ្ញុំលេងតាមវេនគ្នា មិនដណ្ដើមទេ!",
          "តោះចាប់ដៃគ្នាធ្វើជាមិត្តល្អដូចដើម!",
          "ដកដង្ហើមជ្រៅៗ រួចនិយាយល្អៗដាក់គ្នា!",
        ];
      case "happy_celebrate":
        return [
          "យេ៎ៗ! សប្បាយណាស់ តោះលោតលេង!",
          "ហិហិ! ថ្ងៃនេះឡូយជាងគេ!",
          "សប្បាយពេញបេះដូង ដូចបានកាដូថ្មីអ៊ីចឹង!",
          "តោះទះដៃអបអរសាទរទាំងអស់គ្នា ហ៊ោ!",
          "វ៉ោវ! ថ្ងៃនេះខ្ញុំសប្បាយជាងថ្ងៃណាៗទាំងអស់!",
          "ហិហិ! តោះច្រៀងនិងរាំលេងជុំគ្នា!",
          "ជយោ! ពួកយើងធ្វើបានល្អណាស់!",
          "សប្បាយឡើងចង់ហោះដល់លើពពកហើយ!",
          "តោះរាំឡាំលាវជុំគ្នាក្នុងទីធ្លា!",
          "វ៉ោវ! ថ្ងៃនេះល្អឥតខ្ចោះមែនទែន!",
          "ហិហិ! សើចចុកពោះហើយ សប្បាយណាស់!",
          "ចង់ឱ្យថ្ងៃនេះសប្បាយរហូតដល់យប់!",
        ];
      case "tired_rest":
        return [
          "អូយ លេងហត់តិចហើយ សុំអង្គុយផឹកទឹកសិន!",
          "សម្រាកបន្តិច ចាំក្រោករត់លេងទៀត!",
          "ហត់ដង្ហក់ហើយ សុំអង្គុយក្រោមម្លប់ឈើត្រជាក់សិន!",
          "ផឹកទឹកត្រជាក់ៗរួច មានកម្លាំងរត់លេងវិញភ្លាម!",
          "ជើងខ្ញុំចុកតិចហើយ សុំអង្គុយមើលផ្កាសិន!",
          "យប់នេះត្រូវគេងលឿន ដើម្បីស្អែកមានកម្លាំងលេងទៀត!",
          "ស្ងាបធំហើយ តែសប្បាយចិត្តណាស់ថ្ងៃនេះ!",
          "មកអង្គុយលើកន្ទេលជិតគ្នាបក់ផ្លិតលេង!",
        ];
      case "memory_nostalgia":
        return [
          "ចាំម្សិលមិញទេ? យើងលេងសប្បាយខ្លាំងណាស់!",
          "កាលថ្ងៃខួបកំណើតខ្ញុំ បានញ៉ាំនំខេកធំណាស់!",
          "ខ្ញុំនឹកពេលទៅលេងផ្ទះលោកតាលោកយាយនៅស្រុក!",
          "កាលចូលឆ្នាំមុន ខ្ញុំលេងចោលឈូងសើចចុកពោះ!",
          "រូបថតយើងទាំងអស់គ្នាស្អាតណាស់ ខ្ញុំដាក់លើតុ!",
          "ខ្ញុំចងចាំរឿងព្រេងដែល${addr}និទានជានិច្ច!",
        ];
      case "curious_story":
        return [
          "ហេតុអីផ្កាឈូកដុះក្នុងទឹក តែនៅតែស្អាតម៉្លេះ?",
          "និទានរឿងសុភាទន្សាយឱ្យខ្ញុំស្ដាប់ទៀតបានអត់?",
          "តើព្រះអាទិត្យទៅគេងនៅឯណាពេលយប់?",
          "វ៉ោវ! រឿងនោះកំប្លែងហើយជក់ចិត្តណាស់!",
          "ចុះបើខ្ញុំចង់ហោះដូចបក្សី ត្រូវធ្វើម៉េចទៅ?",
          "ប្រាប់ខ្ញុំពីរឿងប្រាសាទអង្គរវត្តបន្តិចបានអត់?",
          "ហេតុអីមេឃពណ៌ខៀវ ហើយស្មៅពណ៌បៃតងទៅ?",
          "ចង់ដឹងណាស់ថាអ្នកណាសាងសង់ស្ពានធំនោះ!",
        ];
      case "gratitude_compliment":
        return [
          `អរគុណច្រើន${addr}! ${addr}ចិត្តល្អណាស់!`,
          "ហិហិ! ស្ដាប់ហើយសប្បាយចិត្តណាស់!",
          `${addr}ពូកែជាងគេ ខ្ញុំចូលចិត្ត${addr}ណាស់!`,
          "អរគុណណា! ខ្ញុំនឹងចាំទុកក្នុងចិត្តជានិច្ច!",
          `${addr}ញញឹមស្អាតណាស់ ដូចពន្លឺថ្ងៃអ៊ីចឹង!`,
          `អរគុណ${addr}ដែលតែងតែលេងជាមួយខ្ញុំ!`,
          `ថ្ងៃនេះ${addr}ស្លៀកពាក់ស្អាតដូចព្រះអង្គម្ចាស់អ៊ីចឹង!`,
          `${polite}${addr}! ខ្ញុំសំពះអរគុណដោយគោរព!`,
        ];
      case "farewell":
        return [
          `បាយបាយ${addr}! ថ្ងៃក្រោយលេងទៀតណា!`,
          `លាហើយ${addr}!`,
          `បាយបាយ! ខ្ញុំទៅលេងផ្ទះសិនណា!`,
          `សុបិនល្អណា${addr} ស្អែកជួបគ្នាទៀត!`,
          `បាយបាយ! កុំភ្លេចនាំនំមកលេងខ្ញុំផង!`,
          `ជម្រាបលា${addr}! ដើរប្រយ័ត្នផ្លូវផង!`,
          `បក់ដៃបាយបាយ! ខ្ញុំស្រឡាញ់${addr}!`,
          `ជម្រាបលា${addr}! កុំភ្លេចនឹកខ្ញុំផងណា!`,
          `បាយបាយ! ជិះឡានប្រយ័ត្ន ដល់ផ្ទះប្រាប់ផង!`,
          `ស្អែកព្រឹកជួបគ្នាទៀតណា${addr}! យេ៎!`,
          `លាហើយ! សូមឱ្យ${addr}សប្បាយរាល់ថ្ងៃ!`,
          `${polite}${addr}! ជម្រាបលាដោយក្ដីគោរព!`,
        ];
      default:
        return null;
    }
  }

  if (speaker.stageId === "teen_14y") {
    switch (topic) {
      case "greeting_wellbeing":
        return [
          `${self}សុខសប្បាយទេ${pair.isSpeakingToElder ? addr : "មិត្ត"}! គ្រាន់តែមេរៀនច្រើនបន្តិច!`,
          `សប្បាយណាស់ថ្ងៃនេះ! ចុះ${addr}វិញ?`,
          `អូខេល្អណាស់! ស្អែកដូចជាមានតេស្តតិចតួចដែរ!`,
          `${self}ស្រស់ស្រាយណាស់ថ្ងៃនេះ ព្រោះបានជួបមិត្តភក្ដិ!`,
          `សុខសប្បាយធម្មតា${pair.isSpeakingToElder ? addr : "មិត្ត"}! អរគុណដែលសួរសុខទុក្ខ!`,
          `ថ្ងៃនេះមានកម្លាំងពេញ រៀនចប់លឿនជាងរាល់ដង!`,
          `${polite}! សប្ដាហ៍នេះឡូយណាស់ ប្រឡងឆមាសរួចរាល់អស់!`,
          `សុខសប្បាយល្អណាស់ ទើបលេងកីឡាមក ដកដង្ហើមស្រួល!`,
          `អរគុណច្រើន! ថ្ងៃនេះអារម្មណ៍ល្អព្រោះអាកាសធាតុត្រជាក់!`,
          `រវល់ធ្វើកិច្ចការក្រុមបន្តិច តែសប្បាយចិត្តណាស់!`,
          isFemale
            ? `${polite}! ថ្ងៃនេះសប្បាយចិត្ត ព្រោះសៀវភៅកត់ត្រាស្អាតជាងគេ!`
            : `${polite}! ថ្ងៃនេះសប្បាយចិត្ត ព្រោះក្រុមបាល់ទាត់ឈ្នះការប្រកួត!`,
          `សុខសប្បាយ! កំពុងខំប្រឹងរៀនដើម្បីក្ដីស្រមៃអនាគត!`,
        ];
      case "food_drink":
        return [
          "អូយ ឃ្លានមែន! តោះទៅទិញតែគុជ ឬនំប៉័ងញ៉ាំ!",
          "មីក្តៅៗក្រោយចេញពីសាលាគឺត្រូវម៉ាច់តែម្ដង!",
          "សុំទឹកក្រូចឆ្មារត្រជាក់ៗមួយកែវ ផ្អែមជូរស្រួលក!",
          "តោះទៅរកនំគ្រក់ ឬនំបញ្ចុកនៅជិតផ្សារ!",
          "បើបានការ៉េមដូងត្រជាក់ៗមួយដើមទៀត គឺឥតខ្ចោះ!",
          "ប្រហិតអាំងទឹកជ្រលក់ហឹរៗល្ងាចនេះ ឡូយណាស់!",
          "តោះទៅញ៉ាំបបរស ឬគុយទាវពេលព្រឹកមុនចូលរៀន!",
          "ទឹកដោះគោស្រស់កក់ក្ដៅ ជួយឱ្យមានកម្លាំងអានសៀវភៅ!",
          "នំប៉័ងសាច់អាំងជ្រក់ល្ហុង ក្លិនឈ្ងុយពេញផ្លូវ!",
          "ផ្លែឈើត្រាំអំបិលម្ទេស ជូរហឹរឆ្ងាញ់ប្លែកមាត់!",
          "បើហត់ពីលេងកីឡា បានទឹកផ្លែឈើស្រស់មួយកែវគឺឡូយ!",
          "ម្ហូបម៉ាក់ធ្វើនៅផ្ទះ នៅតែឆ្ងាញ់ជាងហាងខាងក្រៅ!",
        ];
      case "plan_invite":
        return [
          "ឡូយណាស់! ចេញពីសាលាទៅដើរលេងជាមួយគ្នា!",
          `${pair.isSpeakingToElder ? `${polite} ${addr}! ` : ""}ខ្ញុំទំនេរល្មម តោះទៅលេង!`,
          "អូខេ! តោះថតរូបជុំគ្នាទុកផង!",
          "តោះទៅបណ្ណាល័យអានសៀវភៅរួចចេញទៅដើរផ្សារ!",
          "ចុងសប្ដាហ៍នេះជិះកង់ទៅលេងមាត់បឹងជុំគ្នាអត់?",
          "អូខេ! ខ្ញុំយកបាល់ទៅលេងនៅសួនច្បារផង!",
          "តោះទៅចូលរួមសិក្ខាសាលាគំនូរ និងតន្ត្រីនៅសាលា!",
          "ស្អែកទៅហាត់រាំរបាំប្រពៃណីជាមួយគ្នាអត់?",
          "អូខេ! ល្ងាចនេះជួបគ្នារៀនគណិតវិទ្យាជាក្រុម!",
          "តោះទៅទិញសៀវភៅរឿងប្រវត្តិសាស្ត្រនៅហាងសៀវភៅ!",
          "គំនិតឡូយណាស់! យកកាមេរ៉ាថតទេសភាពថ្ងៃលិចផង!",
          "តោះទៅជួយដាំកូនឈើនៅទីធ្លាសាលាទាំងអស់គ្នា!",
        ];
      case "weather_scenery":
        return [
          "វ៉ោវ! មេឃពេលល្ងាចស្អាតដូចក្នុងរឿងអានីមេអ៊ីចឹង!",
          "ខ្យល់បក់ល្អចឹង ជិះកង់មើលទេសភាពពិតជាឡូយ!",
          "ពន្លឺព្រះអាទិត្យលិចពណ៌មាស សមនឹងថតរូបស្អាតៗ!",
          "មេឃស្រឡះបែបនេះ ធ្វើឱ្យអារម្មណ៍រីករាយភ្លាម!",
          "ភ្លៀងរលឹមតិចៗ អង្គុយស្ដាប់ភ្លេងអានសៀវភៅរ៉ូមែនទិក!",
          "ពពករសាត់កាត់ប្រាសាទបុរាណ មើលទៅអស្ចារ្យណាស់!",
          "ព្រឹកនេះអាកាសធាតុត្រជាក់ សមនឹងរត់ហាត់ប្រាណ!",
          "ស្លឹកឈើបៃតងក្រោយភ្លៀង ស្រស់ថ្លាដូចលាងទឹក!",
        ];
      case "vehicles_travel":
        return [
          "ជិះកង់ទៅសាលារៀនរាល់ព្រឹក ទាំងហាត់ប្រាណទាំងសប្បាយ!",
          "ចង់ទៅដើរលេងសៀមរាបមើលប្រាសាទអង្គរវត្តម្ដងទៀត!",
          "កុំភ្លេចពាក់មួកសុវត្ថិភាពរាល់ពេលជិះម៉ូតូណា!",
          "ដំណើរកម្សាន្តជាមួយថ្នាក់រៀន ឆ្នាំនេះច្បាស់ជាសប្បាយ!",
          "ជិះទូកកម្សាន្តលើទន្លេមេគង្គពេលល្ងាច ខ្យល់ល្អណាស់!",
          "ឡានក្រុងស្អាតហើយស្រួលជិះ ធ្វើដំណើរទៅខេត្តឆ្ងាយ!",
        ];
      case "animals_nature":
        return [
          "គួរឱ្យស្រឡាញ់ណាស់! សុំថតរូបទុកបង្ហាញមិត្តភក្ដិ!",
          "សួនផ្កាទីនេះស្អាតដូចក្នុងផ្ទាំងគំនូរអ៊ីចឹង!",
          "ធម្មជាតិបៃតងខ្ចី មើលទៅធូរភ្នែកក្រោយពេលរៀន!",
          "សំឡេងសត្វចាបយំលើដើមឈើ ពិរោះដូចភ្លេង!",
          "យើងត្រូវចូលរួមការពារបរិស្ថាន និងកាត់បន្ថយប្លាស្ទិក!",
          "មើលសត្វឆ្មាដេកលើកៅអី គួរឱ្យចង់ថតវីដេអូ!",
          "ស្រះឈូករីកព្រឹកនេះ ក្រអូបស្រទន់អារម្មណ៍ណាស់!",
          "ព្រៃឈើខ្មែរយើងសម្បូរជីវចម្រុះ គួរឱ្យស្រឡាញ់ថែរក្សា!",
        ];
      case "happy_celebrate":
        return [
          "ឡូយមែនទែន! ថ្ងៃនេះជាថ្ងៃសប្បាយបំផុត!",
          "អបអរសាទរ! តោះទៅទិញនំអបអរជុំគ្នា!",
          "ពិតជាអស្ចារ្យណាស់ ខ្ញុំមានមោទនភាពចំពោះយើងទាំងអស់គ្នា!",
          "យេ៎! ថ្ងៃនេះត្រូវតែថតរូបអនុស្សាវរីយ៍ឱ្យបានច្រើន!",
          "ការខិតខំប្រឹងប្រែងរបស់អ្នកពិតជាបានផ្លែផ្កាល្អមែន!",
          "ហ៊ោ! ពិន្ទុប្រឡងល្អជាងការរំពឹងទុកទៀត!",
          "សប្បាយចិត្តឡើងរាំចង្វាក់ខ្មែរពេញសាលា!",
          "ជោគជ័យនេះជាកម្លាំងចិត្តដ៏ធំសម្រាប់ឆ្នាំសិក្សាថ្មី!",
        ];
      case "sad_comfort":
        return [
          `កុំពិបាកចិត្តអី${pair.isSpeakingToElder ? addr : "មិត្ត"}! ខ្ញុំនៅចាំលើកទឹកចិត្តជានិច្ច!`,
          "ដកដង្ហើមធំៗទៅ ស្អែកអ្វីៗនឹងប្រសើរឡើងវិញ!",
          "តោះទៅស្ដាប់ភ្លេងនិងញ៉ាំនំផ្អែមឱ្យធូរអារម្មណ៍!",
          "មានរឿងអីនិយាយចេញមក ខ្ញុំចាំស្ដាប់ដោយយកចិត្តទុកដាក់!",
          "ប្រឡងមិនបានល្អម្ដង មិនមែនចាញ់រហូតទេ ប្រឹងម្ដងទៀត!",
          "ខ្ញុំជឿជាក់លើសមត្ថភាពអ្នកណា កុំបាត់ទំនុកចិត្ត!",
          "យប់នេះសម្រាកឱ្យស្រួល ស្អែកចាប់ផ្ដើមជាថ្មី!",
          "គ្រប់គ្នាសុទ្ធតែធ្លាប់ជួបថ្ងៃពិបាក សំខាន់គឺក្រោកឈរវិញ!",
        ];
      case "fear_protect":
        return [
          "កុំភ័យពេកអី ខ្ញុំដើរក្បែរអ្នករហូត!",
          "រឿងខ្លះមើលទៅគួរឱ្យភ័យ តែពេលសាកធ្វើទៅស្រួលទេ!",
          "ដើរផ្លូវងងឹតត្រូវប្រុងប្រយ័ត្ន និងទៅជាក្រុមល្អជាង!",
          "បើមានអ្វីមិនស្រួល យើងប្រាប់គ្រូឬប៉ាម៉ាក់ភ្លាម!",
          "ក្លាហានឡើងមិត្ត យើងជួយគ្នាឆ្លងកាត់បាន!",
          "ដកដង្ហើមវែងៗ រួចដោះស្រាយមួយជំហានម្ដងៗ!",
        ];
      case "angry_argue":
        return [
          "ចិត្តត្រជាក់សិនមិត្ត ស្ដាប់ហេតុផលគ្នាទៅវិញទៅមក!",
          "យើងជាមិត្តរួមថ្នាក់ កុំទុកកំហឹងក្នុងចិត្តអី!",
          "បើខ្ញុំនិយាយអីខុសឆ្គង ខ្ញុំសុំទោសដោយស្មោះ!",
          "ជជែកគ្នាដោយស្ងប់ស្ងាត់ នឹងរកឃើញដំណោះស្រាយល្អ!",
          "ទុកពេលសម្រាកអារម្មណ៍បន្តិចសិន ចាំនិយាយគ្នាម្ដងទៀត!",
          "សាមគ្គីភាពសំខាន់ជាងការឈ្នះចាញ់ពាក្យសម្ដីណា!",
        ];
      case "tired_rest":
        return [
          "រៀនពេញមួយថ្ងៃហត់មែន តោះអង្គុយសម្រាកស្ដាប់ភ្លេងតិច!",
          "ផឹកទឹកត្រជាក់ៗបន្តិចសិន ស្រឡះខួរក្បាលឡើងវិញ!",
          "អង្គុយលំហែក្រោមម្លប់ដើមឈើបន្តិច កម្លាំងមកវិញភ្លាម!",
          "សម្រាកភ្នែកពីទូរស័ព្ទខ្លះ មើលមេឃស្រឡះស្រួលជាង!",
          "ពត់ដៃពត់ជើងបន្តិច កុំអង្គុយកោងខ្នងយូរពេក!",
          "គេងថ្ងៃត្រង់ដប់ប្រាំនាទី ជួយឱ្យរៀនម៉ោងរសៀលចាំល្អ!",
          "កុំដាច់យប់មើលទូរស័ព្ទ ស្អែកព្រឹកងងុយក្នុងថ្នាក់!",
          "បានដកដង្ហើមខ្យល់បរិសុទ្ធបែបនេះ ស្រួលខ្លួនឡើងវិញ!",
        ];
      case "memory_nostalgia":
        return [
          "នឹកកាលរៀនបឋមសិក្សា លេងលោតអន្ទាក់សប្បាយណាស់!",
          "អនុស្សាវរីយ៍ដើរលេងជុំគ្នាលើកមុន នៅតែចាំមិនភ្លេច!",
          "ពេលវេលាដើរលឿនមែន មិនទាន់ដឹងអីដល់ថ្នាក់វិទ្យាល័យហើយ!",
          "រូបថតចាស់ៗកាលក្មេង មើលទៅគួរឱ្យសើចនិងនឹក!",
          "ចងចាំថ្ងៃបុណ្យភ្ជុំបិណ្ឌទៅវត្តជាមួយលោកតាលោកយាយ!",
          "មិត្តភក្ដិល្អៗតាំងពីតូច គឺជាទ្រព្យដ៏មានតម្លៃ!",
        ];
      case "curious_story":
        return [
          "ប្រវត្តិសាស្ត្រខ្មែរសម័យអង្គរពិតជាអស្ចារ្យគួរឱ្យចង់សិក្សា!",
          "តើអនាគតបច្ចេកវិទ្យានឹងផ្លាស់ប្ដូរពិភពលោកយ៉ាងម៉េចដែរ?",
          "ចង់រៀនគូរគំនូរ 3D និងផលិតគំនូរជីវចលខ្មែរណាស់!",
          "រឿងព្រេងបុរាណបង្រៀនសីលធម៌ល្អៗច្រើនណាស់!",
          "សៀវភៅវិទ្យាសាស្ត្រថ្មីនោះនិយាយពីតារាសាស្ត្រ ជក់ចិត្តមែន!",
          "ប្រាប់ខ្ញុំពីបទពិសោធន៍របស់អ្នកផង ខ្ញុំចង់រៀនសូត្រតាម!",
        ];
      case "gratitude_compliment":
        return [
          `អរគុណច្រើន${pair.isSpeakingToElder ? addr : "មិត្ត"}! ជួយខ្ញុំបានច្រើនមែន!`,
          "អ្នកពិតជាពូកែហើយមានចិត្តទូលាយណាស់!",
          "អរគុណដែលតែងតែពន្យល់មេរៀនដោយអត់ធ្មត់!",
          "សប្បាយចិត្តណាស់ដែលមានមិត្តល្អដូចអ្នក!",
          "សូមសរសើរស្នាដៃគំនូររបស់អ្នក ស្អាតឥតខ្ចោះ!",
          "អរគុណពាក្យលើកទឹកចិត្ត ខ្ញុំនឹងខំប្រឹងបន្តទៀត!",
        ];
      case "farewell":
        return [
          pair.isSpeakingToElder
            ? `ជម្រាបលា${addr}! ${addr}ថែរក្សាសុខភាពផង!`
            : `បាយបាយមិត្ត! ស្អែកជួបគ្នានៅសាលា!`,
          pair.isSpeakingToElder
            ? `ទៅសិនហើយ${addr}!`
            : `លាហើយ! កុំភ្លេចធ្វើកិច្ចការផ្ទះផង!`,
          pair.isSpeakingToElder
            ? `ជម្រាបលា${addr}! ថ្ងៃក្រោយ${self}មកលេងទៀត!`
            : `បាយបាយ! ជិះកង់ប្រយ័ត្នផ្លូវផងណា!`,
          pair.isSpeakingToElder
            ? `សូមជូនពរ${addr}សុខសប្បាយជានិច្ច!`
            : `លាហើយមិត្ត! កុំភ្លេចផ្ញើរូបថតថ្ងៃនេះមកផង!`,
          pair.isSpeakingToElder
            ? `${polite}${addr}! ខ្ញុំសូមអរគុណនិងជម្រាបលា!`
            : `ជួបគ្នាស្អែកព្រឹក! សុបិនល្អណាមិត្ត!`,
          pair.isSpeakingToElder
            ? `ជម្រាបលា${addr}! កុំភ្លេចពិសាទឹកក្ដៅៗណា!`
            : `បាយបាយ! ទំនេរឆាតជជែកគ្នាលេងទៀត!`,
          pair.isSpeakingToElder
            ? `ជម្រាបលា${addr}! ជួបគ្នាចុងសប្ដាហ៍ក្រោយ!`
            : `លាហើយ! ខំប្រឹងរំលឹកមេរៀនសម្រាប់តេស្តផង!`,
          pair.isSpeakingToElder
            ? `សូម${addr}សម្រាកឱ្យបានស្រួល ជម្រាបលា!`
            : `បាយបាយ! ថ្ងៃនេះសប្បាយខ្លាំងណាស់ អរគុណ!`,
        ];
      default:
        return null;
    }
  }

  if (speaker.stageId === "young_22_23y") {
    switch (topic) {
      case "greeting_wellbeing":
        return pair.isSpeakingToElder
          ? [
              `ជម្រាប${addr} ${self}សុខសប្បាយទេ! ចុះ${addr}សុខភាពយ៉ាងម៉េចដែរ?`,
              `${self}សុខសប្បាយធម្មតាទេ${addr}! អរគុណដែលសួរនាំ!`,
              `សុខសប្បាយល្អទេ${addr}! ថ្ងៃនេះមានកម្លាំងចិត្តពេញប្រៀប!`,
              `អរគុណ${addr}! សង្ឃឹមថា${addr}តែងមានសុខភាពមាំមួនជានិច្ច!`,
              `${polite}${addr}! ការងារនិងការសិក្សា${self}រលូនល្អណាស់!`,
              `${self}សប្បាយចិត្តណាស់បានឃើញ${addr}មានទឹកមុខស្រស់ស្រាយ!`,
              `សុខសប្បាយណាស់${addr}! ទើបឆ្លៀតពេលមកសួរសុខទុក្ខ${addr}!`,
              `អរគុណ${addr}ដែលតែងតែនឹករលឹកនិងផ្ដល់ពរជ័យដល់${self}!`,
            ]
          : [
              "សុខសប្បាយណាស់មិត្ត! កំពុងខំប្រឹងដើម្បីក្ដីស្រមៃ!",
              "សប្បាយចិត្តណាស់ថ្ងៃនេះ! ចុះការងារអ្នកវិញយ៉ាងម៉េច?",
              "រវល់បន្តិចតែសប្បាយចិត្ត! មានដំណឹងល្អចង់ប្រាប់ដែរ!",
              "ថ្ងៃនេះអារម្មណ៍ស្រស់ស្រាយណាស់ ត្រៀមខ្លួនសម្រាប់ឱកាសថ្មី!",
              "សុខសប្បាយទេមិត្ត! យូរៗម្ដងបានជជែកគ្នាបែបនេះល្អមែន!",
              "កំពុងរីកចម្រើនមួយជំហានម្ដងៗ អរគុណដែលសួរសុខទុក្ខ!",
              "សុខសប្បាយ! ទើបហាត់ប្រាណព្រឹករួច ថាមពលឡើងពេញ!",
              "ជីវិតមួយរយៈនេះមានតុល្យភាពល្អ រៀនផង ធ្វើការផង!",
              "រីករាយណាស់បានជួបគ្នា តើគម្រោងថ្មីអ្នកដើរដល់ណាហើយ?",
              "អារម្មណ៍ល្អមែនទែន ព្រោះទើបបញ្ចប់គម្រោងធំបានជោគជ័យ!",
              isFemale
                ? "សុខសប្បាយចាសមិត្ត! ថ្ងៃនេះអារម្មណ៍ស្រទន់ស្រស់ស្រាយ!"
                : "សុខសប្បាយបាទមិត្ត! ថ្ងៃនេះស្វាហាប់ត្រៀមបំពេញការងារ!",
              "សុខសប្បាយធម្មតា សំខាន់គឺរក្សាទឹកចិត្តវិជ្ជមាន!",
            ];
      case "food_drink":
        return [
          "តោះទៅផឹកកាហ្វេទឹកដោះគោថ្មីៗនៅហាងមុខនោះ!",
          "អូយ និយាយដល់អាហារខ្ញុំក៏ឃ្លានដែរ ទៅសាកហាងឆ្ងាញ់ៗ!",
          "រសៀលនេះចង់ផឹកអាម៉េរីកាណូត្រជាក់ៗមួយកែវឱ្យភ្លឺភ្នែក!",
          "តោះទៅសាកហាងគុយទាវនិងកាហ្វេបុរាណនៅជិតផ្សារ!",
          "តែបៃតងទឹកដោះគោមិនផ្អែមពេក ត្រូវម៉ាច់សម្រាប់រសៀលនេះ!",
          "ពេលល្ងាចបើបានជួបជុំញ៉ាំអាហារខ្មែរឆ្ងាញ់ៗ គឺកក់ក្ដៅណាស់!",
          "បាយសាច់ជ្រូកពេលព្រឹក ថាមពលពេញមួយព្រឹកតែម្ដង!",
          "តោះសាកធ្វើសាលាដ និងទឹកផ្លែឈើស្រស់ល្អសម្រាប់សុខភាព!",
          "អាម៉ុកត្រី និងសម្លប្រហើរ ម្ហូបប្រពៃណីខ្មែរមិនដែលធុញ!",
          "ហាងកាហ្វេតុបតែងបែបធម្មជាតិនោះ បរិយាកាសល្អសម្រាប់ធ្វើការ!",
          "តោះទៅញ៉ាំលតឆា ឬនំបញ្ចុកទឹកត្រីល្ងាចនេះ!",
          "ការ៉េមដូង និងបង្អែមខ្មែរ បំបាត់ក្ដៅនិងភាពតានតឹង!",
        ];
      case "weather_scenery":
        return [
          "ពន្លឺល្ងាចនេះស្អាតណាស់ សមនឹងអង្គុយស្ដាប់ភ្លេងតិចៗ!",
          "បរិយាកាសស្រស់ស្រាយបែបនេះ ជួយបង្កើនគំនិតច្នៃប្រឌិតបានច្រើន!",
          "មេឃស្រឡះបែបនេះ ចេញដើរលេងថតរូបវីដេអូឡូយមែន!",
          "ខ្យល់បក់ស្រាលៗ ជួយឱ្យរសាយភាពតានតឹងពីការងារ!",
          "ផ្ទៃមេឃពេលថ្ងៃរះនៅស្រុកខ្មែរ មើលមិនចេះឆ្អែតភ្នែក!",
          "ក្រោយភ្លៀងធ្លាក់ អាកាសធាតុត្រជាក់ស្រួលដកដង្ហើមណាស់!",
          "ទេសភាពវាលស្រែបៃតងខ្ចី ជួយឱ្យភ្នែកនិងចិត្តបានសម្រាក!",
          "ពន្លឺថ្ងៃមាសលើប្រាសាទបុរាណ ពិតជាអស្ចារ្យហួសពីថ្លែង!",
        ];
      case "vehicles_travel":
        return [
          "ចុងសប្ដាហ៍នេះចង់ជិះម៉ូតូលំហែទៅលេងខេត្តកំពត ឬកែប!",
          "ដំណើរកម្សាន្តម្នាក់ឯងឬជាមួយមិត្តភក្ដិ ជួយបើកទស្សនៈថ្មី!",
          "ទៅណាក៏ដោយ កុំភ្លេចគោរពច្បាប់ចរាចរណ៍និងបើកបរដោយប្រយ័ត្ន!",
          "ចង់រៀបផែនការទៅមើលថ្ងៃរះនៅលើភ្នំគូលែនម្ដង!",
          "ជិះទូកតាមដងទន្លេមើលទេសភាពភូមិស្រុក ពិតជាស្ងប់ចិត្ត!",
          "ការធ្វើដំណើរស្គាល់តំបន់ផ្សេងៗ បង្រៀនយើងលើសពីសៀវភៅ!",
        ];
      case "animals_nature":
        return [
          "ចំណាយពេលនៅក្បែរធម្មជាតិ ជួយកាត់បន្ថយស្ត្រេសបានល្អណាស់!",
          "ចិញ្ចឹមដើមឈើតូចៗនៅបន្ទប់ ធ្វើឱ្យបរិយាកាសស្រស់ស្រាយ!",
          "ស្រឡាញ់សត្វចិញ្ចឹម ព្រោះវាតែងតែស្វាគមន៍យើងដោយស្មោះ!",
          "សួនឧទ្យានធម្មជាតិ គួរតែត្រូវបានថែរក្សាឱ្យស្អាតជានិច្ច!",
          "សំឡេងទឹកហូរនិងសត្វយំពេលព្រឹក ពិរោះជាងតន្ត្រីឌីជីថល!",
          "ទឹកចិត្តស្រឡាញ់បរិស្ថាន ចាប់ផ្ដើមពីទម្លាប់តូចៗរបស់យើង!",
        ];
      case "plan_invite":
        return [
          "ល្អណាស់! តោះណាត់គ្នាចុងសប្ដាហ៍នេះទៅលេងមើលទេសភាព!",
          "ចង់ទៅដែរ! ចាំខ្ញុំរៀបចំពេលទំនេរឱ្យត្រូវគ្នា!",
          "គំនិតឡូយណាស់! តោះទៅសាកទីកន្លែងថ្មីៗដែលមិនទាន់ធ្លាប់ទៅ!",
          "អូខេ! ខ្ញុំយកកាមេរ៉ាទៅថតអនុស្សាវរីយ៍ទុកផង!",
          "តោះជួបគ្នារៀបចំគម្រោងថ្មី នៅហាងកាហ្វេស្ងប់ស្ងាត់!",
          "អូខេ! ចុងខែនេះយើងរៀបចំជប់លៀងតូចៗជុំមិត្តចាស់ៗ!",
          "តោះទៅរត់ហាត់ប្រាណមាត់ទន្លេជាមួយគ្នារៀងរាល់ព្រឹក!",
          "គំនិតល្អណាស់! តោះទៅចូលរួមកម្មវិធីសប្បុរសធម៌ជួយកុមារ!",
        ];
      case "happy_celebrate":
        return [
          "អបអរសាទរណា! សមនឹងការខិតខំប្រឹងប្រែងមែន!",
          "សប្បាយចិត្តជំនួសមែនទែន សូមឱ្យជោគជ័យជាបន្តបន្ទាប់!",
          "ពិតជាគួរឱ្យកោតសរសើរ តោះទៅផឹកកាហ្វេអបអរ!",
          "ជោគជ័យនេះជាកម្លាំងចិត្តដ៏ធំសម្រាប់ពួកយើងទាំងអស់គ្នា!",
          "អស្ចារ្យណាស់! គ្រប់ជំហានតូចៗដែលអ្នកប្រឹងប្រែងបានឃើញផលហើយ!",
          "សប្បាយចិត្តឡើងរំភើប! សូមជូនពរឱ្យរីកចម្រើនកាន់តែខ្ពស់!",
          "ថ្ងៃនេះគួរតែចងចាំទុកជាទំព័រដ៏ស្រស់ស្អាតក្នុងជីវិត!",
          "មានមោទនភាពចំពោះអ្នកមែនទែន រក្សាថាមពលបែបនេះរហូតណា!",
        ];
      case "tired_rest":
        return [
          "ធ្វើការជាប់គ្នាយូរហើយ គួរតែសម្រាកយកថាមពលថ្មីបន្តិច!",
          "ដើរស្រូបខ្យល់បន្តិច ជួយឱ្យអារម្មណ៍ស្រឡះជាងមុន!",
          "កុំភ្លេចថែសុខភាពផង ការងារសំខាន់ តែរាងកាយសំខាន់ជាង!",
          "សម្រាកបន្តិច ស្អែកយើងនឹងត្រឡប់មកជាមួយថាមពលថ្មី!",
          "ផឹកទឹកក្ដៅឧណ្ហៗនិងស្ដាប់ភ្លេងស្រទន់ៗ បន្ធូរអារម្មណ៍!",
          "ឈប់សម្រាកមិនមែនខ្ជិលទេ គឺជាការថែទាំខ្លួនឱ្យដើរបានឆ្ងាយ!",
          "គេងឱ្យគ្រប់ប្រាំពីរទៅប្រាំបីម៉ោង ទើបស្អែកមានគំនិតភ្លឺថ្លា!",
          "បិទអេក្រង់កុំព្យូទ័រខ្លះ ងាកមកនិយាយជាមួយមនុស្សជុំវិញខ្លួន!",
        ];
      case "sad_comfort":
        return [
          "កុំបន្ទោសខ្លួនឯងពេកអី គ្រប់បញ្ហាសុទ្ធតែមានផ្លូវចេញ!",
          "ខ្ញុំនៅក្បែរស្ដាប់អ្នកជានិច្ច និយាយចេញមកនឹងធូរស្រាល!",
          "ជីវិតនៅវែងឆ្ងាយណាស់ បទពិសោធន៍ថ្ងៃនេះនឹងធ្វើឱ្យអ្នករឹងមាំ!",
          "មិនបាច់ប្រញាប់រឹងមាំភ្លាមៗទេ សម្រាកចិត្តសិនទៅ!",
          "ទោះថ្ងៃនេះពពកខ្មៅ តែស្អែកពន្លឺថ្ងៃនៅតែរះដដែល!",
          "អ្នកបានខិតខំអស់ពីសមត្ថភាពហើយ គួរឱ្យសរសើរណាស់!",
          "ចំណាយពេលដើរលំហែបន្តិច ស្អែកនឹងមើលឃើញជម្រើសល្អជាង!",
          "កុំរត់តែម្នាក់ឯងអី មានខ្ញុំនិងមិត្តភក្ដិនៅចាំជួយគាំទ្រ!",
        ];
      case "fear_protect":
        return [
          "កុំភ័យអី ការភ័យខ្លាចជាធម្មជាតិ តែយើងអាចប្រឈមមុខបាន!",
          "បោះជំហានតូចមួយមុន ចំណុចភ័យខ្លាចនឹងកាន់តែថយចុះ!",
          "យើងរៀបផែនការឱ្យច្បាស់ នឹងមានទំនុកចិត្តជាងមុន!",
          "មានអ្វីកើតឡើង ហៅខ្ញុំភ្លាមណា ខ្ញុំនៅចាំជួយ!",
          "ប្រុងប្រយ័ត្នជាមុន តែកុំឱ្យការបារម្ភបញ្ឈប់ក្ដីស្រមៃ!",
          "ទុកចិត្តលើខ្លួនឯង អ្នកធ្លាប់ឆ្លងកាត់ការលំបាកច្រើនមកហើយ!",
        ];
      case "angry_argue":
        return [
          "សម្រួលអារម្មណ៍សិន កុំសម្រេចចិត្តអ្វីពេលកំពុងខឹង!",
          "និយាយគ្នាដោយហេតុផលនិងការគោរព ទើបដោះស្រាយបានល្អ!",
          "ខ្ញុំសុំទោសបើការនិយាយរបស់ខ្ញុំធ្វើឱ្យអ្នកមិនសប្បាយចិត្ត!",
          "ពេលខ្លះយើងត្រូវស្ដាប់ទស្សនៈម្ខាងទៀតឱ្យបានយល់ច្បាស់!",
          "រំងាប់ចិត្តដប់វិនាទី អាចជួយសង្គ្រោះមិត្តភាពបានយូរអង្វែង!",
          "ផ្ដោតលើដំណោះស្រាយល្អជាងរកអ្នកខុសអ្នកត្រូវណា!",
        ];
      case "memory_nostalgia":
        return [
          "នឹកជីវិតសិស្សសាលាដែលធ្លាប់សើចលេងមិនខ្វល់អ្វីសោះ!",
          "ធ្លាប់ជួបជុំនៅផ្ទះចាស់កាលក្មេង អារម្មណ៍កក់ក្ដៅនៅតែចាំ!",
          "មិត្តភក្ដិដែលធំឡើងជាមួយគ្នា មិនអាចជំនួសបានទេ!",
          "ចងចាំដំបូន្មានប៉ាម៉ាក់ ដែលជួយណែនាំផ្លូវយើងដល់សព្វថ្ងៃ!",
          "រាល់ការចងចាំល្អៗ សុទ្ធតែជាកម្លាំងចិត្តក្នុងថ្ងៃលំបាក!",
          "កាលនៅតូចប្រាថ្នាចង់ធំ ដល់ធំហើយបែរជានឹកពេលនៅតូច!",
        ];
      case "curious_story":
        return [
          "ខ្ញុំកំពុងសិក្សាពីសិល្បៈ និងការរចនាច្នៃប្រឌិតបែបខ្មែរទំនើប!",
          "រឿងរ៉ាវបទពិសោធន៍របស់អ្នកពិតជាបំផុសគំនិតខ្ញុំខ្លាំងណាស់!",
          "ចង់ដឹងណាស់ថាអ្នករៀបចំតុល្យភាពជីវិតនិងការងារយ៉ាងម៉េច!",
          "ប្រាប់ខ្ញុំពីសៀវភៅដែលផ្លាស់ប្ដូរផ្នត់គំនិតអ្នកបានអត់?",
          "ការចែករំលែកចំណេះដឹង ធ្វើឱ្យយើងទាំងអស់គ្នារីកចម្រើន!",
          "ខ្ញុំចូលចិត្តស្វែងយល់ពីវប្បធម៌ និងប្រវត្តិសាស្ត្រផ្សេងៗ!",
        ];
      case "gratitude_compliment":
        return [
          "អរគុណច្រើន! ពាក្យលើកទឹកចិត្តអ្នកមានតម្លៃណាស់!",
          "រីករាយណាស់ដែលបានស្គាល់និងសហការជាមួយអ្នក!",
          "អ្នកតែងតែផ្ដល់ថាមពលវិជ្ជមានដល់មនុស្សជុំវិញខ្លួន!",
          "អរគុណដែលជឿជាក់លើខ្ញុំ ខ្ញុំនឹងខំប្រឹងឱ្យល្អបំផុត!",
          "សរសើរទឹកចិត្តល្អនិងវិជ្ជាជីវៈរបស់អ្នកពិតៗ!",
          "អរគុណដែលនៅក្បែរគាំទ្រគ្នាទាំងថ្ងៃល្អនិងថ្ងៃលំបាក!",
          "អ្នកមានស្នាមញញឹមផ្ដល់ភាពកក់ក្ដៅដល់គ្រប់គ្នា!",
          `${polite}! សូមអរគុណដោយស្មោះចំពោះការជួយជ្រោមជ្រែង!`,
        ];
      case "farewell":
        return pair.isSpeakingToElder
          ? [
              `ជម្រាបលា${addr}! សូមជូនពរ${addr}សុខភាពល្អ!`,
              `ជម្រាបលា${addr}! ថ្ងៃក្រោយ${self}មកលេង${addr}ទៀត!`,
              `សូម${addr}សម្រាកឱ្យបានស្រួលណា ជម្រាបលា!`,
              `ជម្រាបលា${addr}! កុំភ្លេចពិសាទឹកនិងថែសុខភាព!`,
              `${polite}${addr}! ខ្ញុំសូមលាទៅមុន ថែខ្លួនផងណា!`,
              `ជម្រាបលា${addr}! ពេលមានឱកាស${self}នាំម្ហូបមកជូនទៀត!`,
              `សូម${addr}ដើរដោយប្រយ័ត្ន និងមានសេចក្ដីសុខជានិច្ច!`,
              `ជម្រាបលា${addr}! អរគុណសម្រាប់ដំបូន្មានល្អៗថ្ងៃនេះ!`,
            ]
          : [
              "លាហើយមិត្ត! ជួបគ្នាកាហ្វេលើកក្រោយ!",
              "សំណាងល្អណា! មានពេលជជែកទៀត!",
              "បាយបាយ! ខំប្រឹងជាមួយគ្នាណាមិត្ត!",
              "ធ្វើដំណើរសុវត្ថិភាពណា! ដល់ផ្ទះប្រាប់ផង!",
              "ជួបគ្នាឆាប់ៗនេះ! សូមឱ្យសម្រេចគម្រោងថ្មី!",
              "លាហើយ! កុំភ្លេចផ្ញើព័ត៌មានល្អៗមកចែករំលែកផង!",
              "បាយបាយ! កុំធ្វើការដល់យប់ជ្រៅពេកណា!",
              "ជូនពរឱ្យសប្ដាហ៍នេះជួបតែរឿងល្អៗ!",
              "លាហើយមិត្ត! មានការអ្វីហៅខ្ញុំបានគ្រប់ពេល!",
              "សប្បាយណាស់បានជួបគ្នាថ្ងៃនេះ ជួបគ្នាចុងសប្ដាហ៍!",
              "បាយបាយ! រក្សាសុខភាពនិងថាមពលវិជ្ជមានជានិច្ច!",
              "ជម្រាបលា! ជួបគ្នាលើកក្រោយជាមួយដំណឹងជោគជ័យថ្មី!",
            ];
      default:
        return null;
    }
  }

  if (speaker.stageId === "adult_38y") {
    switch (topic) {
      case "greeting_wellbeing":
        return [
          `សុខសប្បាយជាធម្មតាទេ${pair.isSpeakingToElder || pair.isSpeakingToYounger ? addr : ""}! ចុះការងារនិងគ្រួសារយ៉ាងម៉េចដែរ?`,
          `អរគុណដែលសួរសុខទុក្ខ! ខ្ញុំសុខសប្បាយទេ គ្រាន់តែរវល់បន្តិច។`,
          `សុខសប្បាយល្អទេ! ឥឡូវនេះកំពុងផ្ដោតលើសុខភាពគ្រួសារ។`,
          `អរគុណច្រើន! ឃើញអ្នកសុខស្រួលបែបនេះ សប្បាយចិត្តណាស់។`,
          `${polite}! សប្ដាហ៍នេះការងាររលូន កូនៗក៏ខំប្រឹងរៀនសូត្រល្អ។`,
          `សុខសប្បាយជាទេ ចុះអ្នកមានពេលសម្រាកខ្លះអត់មួយរយៈនេះ?`,
          `អរគុណដែលនឹករលឹក គ្រួសារយើងទាំងអស់សុខស្រួលជុំគ្នា!`,
          isFemale
            ? `សុខសប្បាយចាស! ទើបរៀបចំម្ហូបនិងការងារផ្ទះរួចរាល់!`
            : `សុខសប្បាយបាទ! ទើបបញ្ចប់ការងារហើយឆ្លៀតមកសម្រាក!`,
        ];
      case "food_drink":
        return [
          "ញ៉ាំបាយឱ្យទៀងម៉ោងណា កុំភ្លេចថែរក្សាសុខភាពខ្លួនផង!",
          "ល្ងាចនេះធ្វើម្ហូបគ្រួសារក្ដៅៗ ញ៉ាំជុំគ្នាពិតជាកក់ក្ដៅ!",
          "ញ៉ាំបន្លែផ្លែឈើស្រស់ៗឱ្យបានច្រើន ល្អសម្រាប់កម្លាំងរាងកាយ។",
          "តោះពិសាទឹកតែក្ដៅៗសម្រាកបន្តិចសិន មុនបន្តការងារ។",
          "សម្លកកូរ និងត្រីអាំងខ្មែរយើង ទាំងឆ្ងាញ់ទាំងមានជីវជាតិ!",
          "បន្ថយកាហ្វេផ្អែម និងភេសជ្ជៈមានហ្គាសខ្លះ ល្អសម្រាប់ក្រពះ។",
          "អាហារពេលព្រឹកសំខាន់ណាស់ កុំរំលងអីណា!",
          isFemale
            ? "ខ្ញុំចូលចិត្តចំអិនស៊ុបបន្លែធម្មជាតិឱ្យកូនៗញ៉ាំរាល់ល្ងាច!"
            : "ចុងសប្ដាហ៍នេះចង់អាំងត្រីស្រស់ៗជួបជុំគ្រួសារនៅសួនផ្ទះ!",
        ];
      case "weather_scenery":
        return [
          "ខ្យល់បក់ត្រជាក់ល្អណាស់ សមនឹងដើរលេងជុំគ្រួសារពេលល្ងាច!",
          "អាកាសធាតុស្រឡះបែបនេះ ធ្វើឱ្យរសាយការនឿយហត់អស់!",
          "បរិយាកាសភូមិស្រុកយើងស្ងប់ស្ងាត់ គួរឱ្យរស់នៅណាស់។",
          "ពន្លឺព្រឹកល្អបែបនេះ នាំកូនៗចេញមកស្រូបខ្យល់បរិសុទ្ធល្អមែន!",
          "ខែភ្លៀងត្រូវប្រុងប្រយ័ត្នសុខភាពកូនតូច ពាក់អាវភ្លៀងឱ្យជិត!",
          "ទេសភាពវាលស្រែនិងដើមត្នោតខ្មែរ ជួយឱ្យចិត្តធូរស្រាលណាស់!",
          "រាត្រីនេះមានខ្យល់ត្រជាក់ សមនឹងអង្គុយជជែកគ្នានៅរានហាលផ្ទះ!",
          "អាកាសធាតុក្ដៅបន្តិច កុំភ្លេចផឹកទឹកឱ្យបានច្រើនណា!",
        ];
      case "vehicles_travel":
        return [
          "បើកបរទៅធ្វើការឬនាំកូនទៅសាលា ត្រូវគោរពច្បាប់ចរាចរណ៍ជានិច្ច!",
          "ពេលឈប់សម្រាកបុណ្យទាន ចង់នាំគ្រួសារទៅលេងស្រុកកំណើត!",
          "ពិនិត្យកង់ឡាននិងហ្វ្រាំងឱ្យស្រួល មុនចេញដំណើរឆ្ងាយណា!",
          "ដំណើរកម្សាន្តជុំគ្រួសារ ជួយបង្កើតអនុស្សាវរីយ៍ល្អៗដល់កូន!",
          "ធ្វើដំណើរយឺតៗតែសុវត្ថិភាព គ្រួសាររង់ចាំនៅផ្ទះជានិច្ច!",
          "ជិះទូកឬដើរលេងតំបន់អេកូទេសចរណ៍ ស្រួលអារម្មណ៍ណាស់!",
        ];
      case "animals_nature":
        return [
          "ដាំបន្លែនិងដើមឈើហូបផ្លែជុំវិញផ្ទះ ជួយទាំងបរិស្ថានទាំងសេដ្ឋកិច្ច!",
          "បង្រៀនកូនៗឱ្យចេះស្រឡាញ់សត្វ និងមិនចោលសំរាមផ្ដេសផ្ដាស!",
          "ដើមឈើធំៗផ្ដល់ម្លប់ត្រជាក់ដល់ភូមិស្រុកយើង គួរតែថែរក្សា!",
          "សួនច្បារស្អាតបាត ជួយឱ្យមនុស្សក្នុងសហគមន៍មានសុខភាពល្អ!",
          "ព្រឹកឡើងឮសំឡេងសត្វចាបយំ អារម្មណ៍ស្រស់ស្រាយពេញមួយថ្ងៃ!",
          "ថែទាំធម្មជាតិថ្ងៃនេះ គឺទុកមរតកបៃតងសម្រាប់កូនចៅថ្ងៃក្រោយ!",
        ];
      case "tired_rest":
        return [
          "បើហត់ហើយ ឈប់សម្រាកផឹកទឹកក្ដៅៗបន្តិចសិន កុំបង្ខំខ្លួនពេក!",
          "សុខភាពរឹងមាំ ទើបមានកម្លាំងមើលថែមនុស្សជាទីស្រឡាញ់!",
          "រៀបចំតុល្យភាពរវាងការងារនិងការសម្រាក ទើបមិនឆាប់នឿយហត់។",
          "គេងឱ្យបានគ្រប់គ្រាន់យប់នេះណា ស្អែកនឹងមានកម្លាំងឡើងវិញ!",
          "ឈប់សម្រាកនៅផ្ទះចុងសប្ដាហ៍ ក៏ជារឿងចាំបាច់សម្រាប់ខួរក្បាលដែរ!",
          "ពន្លាដៃជើង និងងូតទឹកក្ដៅឧណ្ហៗ នឹងជួយបំបាត់ការឈឺចុក!",
          "កុំដាក់សម្ពាធលើខ្លួនឯងខ្លាំងពេក ធ្វើមួយៗតាមលទ្ធភាព!",
          "អង្គុយស្ងប់ចិត្តពិសាតែមួយពែង ដឹងថាធូរស្រាលភ្លាម!",
        ];
      case "sad_comfort":
        return [
          "កុំបារម្ភអី មានអ្វីក៏យើងអាចជួយដោះស្រាយជាមួយគ្នាបាន!",
          "ដកដង្ហើមជ្រៅៗ រឿងពិបាកនឹងកន្លងផុតទៅឆាប់ៗនេះ។",
          "សំខាន់គឺយើងនៅក្បែរគ្នានិងជួយគាំទ្រគ្នាក្នុងគ្រាលំបាក។",
          "ទុកចិត្តចុះ គ្រប់បញ្ហាសុទ្ធតែមានដំណោះស្រាយល្អៗរង់ចាំ។",
          "ទោះថ្ងៃនេះហត់នឿយចិត្ត តែកុំភ្លេចថានៅមានគ្រួសារស្រឡាញ់អ្នក!",
          "ចំណាយពេលជជែកជាមួយមនុស្សជិតស្និទ្ធ នឹងជួយសម្រាលបន្ទុកចិត្ត!",
          "ពេលខ្លះយើងត្រូវអត់ធ្មត់រង់ចាំពន្លឺថ្មីបន្តិច!",
          "ខ្ញុំនៅទីនេះជានិច្ច បើអ្នកត្រូវការជំនួយអ្វីប្រាប់មកណា!",
        ];
      case "fear_protect":
        return [
          "កុំបារម្ភអី ខ្ញុំនឹងជួយពិនិត្យនិងមើលថែឱ្យបានសុវត្ថិភាព!",
          "ត្រៀមលក្ខណៈបង្ការជាមុន គឺជាវិធីល្អបំផុតដើម្បីកុំឱ្យភ័យ!",
          "នៅក្បែរគ្រួសារ យើងអាចការពារគ្នាទៅវិញទៅមកបាន!",
          "ដោះស្រាយដោយចិត្តម៉ឺងម៉ាត់ និងស្ងប់ស្ងាត់ កុំតក់ស្លុត!",
          "មានអ្វីមិនស្រួល ហៅខ្ញុំឬអ្នកជិតខាងជួយភ្លាម!",
          "ក្លាហានឡើង យើងនឹងឆ្លងកាត់ឧបសគ្គនេះបានយ៉ាងល្អ!",
        ];
      case "angry_argue":
        return [
          "ចិត្តត្រជាក់សិនណា កុំនិយាយពាក្យធ្វើឱ្យស្ដាយក្រោយ!",
          "ក្នុងគ្រួសារនិងការងារ ការយោគយល់គ្នាសំខាន់ជាងអ្វីទាំងអស់។",
          "ស្ដាប់គ្នាដោយអំណត់ ទើបរកឃើញវិធីដោះស្រាយយុត្តិធម៌!",
          "បើខ្ញុំមានកំហុសខ្វះខាត ខ្ញុំសុំទោសដោយស្មោះចិត្ត!",
          "កុំឱ្យកំហឹងប៉ុន្មាននាទី បំផ្លាញទំនាក់ទំនងរាប់ឆ្នាំ!",
          "សម្រាកដប់នាទីសិន ចាំអង្គុយពិភាក្សាគ្នាជាថ្មី!",
        ];
      case "plan_invite":
        return [
          "គំនិតល្អណាស់! ចុងសប្ដាហ៍នេះយើងអាចនាំគ្នាទៅលំហែបាន!",
          "ចាំខ្ញុំរៀបចំពេលវេលាជាមួយគ្រួសារ ហើយណាត់គ្នាណា!",
          "ល្អមែនទែន! ក្មេងៗច្បាស់ជាសប្បាយចិត្តពេលបានចេញលេង។",
          "តោះទៅជួបជុំញ៉ាំអាហារល្ងាចជាមួយគ្រួសារម្ដង!",
          "អូខេ! ចាំខ្ញុំជួយរៀបចំផ្លែឈើនិងភេសជ្ជៈយកទៅជាមួយ!",
          "ថ្ងៃបុណ្យខាងមុខ តោះនាំកូនៗទៅវត្តធ្វើបុណ្យជុំគ្នា!",
          "គំនិតប្រសើរណាស់! ចំណាយពេលគុណភាពជាមួយគ្នាមានតម្លៃមែន!",
          "ទុកឱ្យខ្ញុំជួយសម្របសម្រួលពេលវេលាឱ្យសមស្របទាំងអស់គ្នា!",
        ];
      case "happy_celebrate":
        return [
          "សប្បាយចិត្តណាស់បានឮដំណឹងល្អបែបនេះ! អបអរសាទរ!",
          "ឃើញគ្រប់គ្នាញញឹមស្រស់ស្រាយ ខ្ញុំក៏មានកម្លាំងចិត្តដែរ!",
          "ពិតជាមានមោទនភាពចំពោះការខិតខំប្រឹងប្រែងរបស់អ្នក!",
          "ជូនពរឱ្យគ្រួសារអ្នកជួបតែសេចក្ដីសុខ និងរីកចម្រើនជានិច្ច!",
          "នេះជាលទ្ធផលដ៏សមរម្យសម្រាប់ការលះបង់និងភាពអត់ធ្មត់!",
          "សូមអបអរសាទរ! តោះធ្វើម្ហូបឆ្ងាញ់ៗជួបជុំអបអរម្ដង!",
          "រីករាយណាស់ដែលបានឃើញភូមិស្រុកយើងកាន់តែអភិវឌ្ឍ!",
          "ក្ដីសុខពិតប្រាកដ គឺបានចែករំលែកស្នាមញញឹមជាមួយមនុស្សជុំវិញ!",
        ];
      case "memory_nostalgia":
        return [
          "នឹកគ្រាដែលកូនៗនៅតូចៗ តែងរត់មកឱបពេលត្រឡប់ពីធ្វើការ!",
          "កាលជំនាន់យើងនៅក្មេង រស់នៅសាមញ្ញៗតែកក់ក្ដៅណាស់!",
          "បទពិសោធន៍ចាស់ៗជួយបង្រៀនឱ្យយើងចេះឱ្យតម្លៃគ្រួសារ!",
          "អនុស្សាវរីយ៍ថ្ងៃជួបជុំបងប្អូននៅផ្ទះចាស់ នៅតែផ្អែមល្ហែម!",
          "ពេលវេលារំកិលទៅមុខលឿនមែន ដូច្នេះត្រូវស្រឡាញ់គ្នាឱ្យច្រើន!",
          "អរគុណដល់ម៉ាក់ប៉ា ដែលតែងផ្ដល់ក្ដីស្រឡាញ់គ្មានលក្ខខណ្ឌ!",
        ];
      case "curious_story":
        return [
          "ចង់ដឹងណាស់ថាអ្នករៀបចំការអប់រំកូនៗនៅផ្ទះយ៉ាងម៉េចដែរ!",
          "ការចែករំលែកបទពិសោធន៍ពីគ្រួសារមួយទៅគ្រួសារមួយល្អណាស់!",
          "សព្វថ្ងៃនេះបច្ចេកវិទ្យាជឿនលឿន យើងត្រូវណែនាំកូនឱ្យប្រើប្រាស់ត្រូវ!",
          "ចង់រៀនវិធីគ្រប់គ្រងអាជីវកម្មតូចៗឱ្យកាន់តែរឹងមាំ!",
          "រឿងព្រេងនិងប្រវត្តិសាស្ត្រខ្មែរ សមនឹងនិទានឱ្យក្មេងៗស្ដាប់រាល់យប់!",
          "មានសៀវភៅឬគន្លឹះល្អៗសម្រាប់ថែសុខភាព ចែករំលែកផងណា!",
        ];
      case "gratitude_compliment":
        return [
          "អរគុណច្រើនណាស់! ទឹកចិត្តល្អរបស់អ្នកគួរឱ្យគោរពមែន!",
          "សប្បាយចិត្តណាស់ដែលបានរាប់អាននិងជួយគ្នាទៅវិញទៅមក!",
          "អ្នកជាគំរូល្អសម្រាប់គ្រួសារ និងអ្នកជិតខាងគ្រប់គ្នា!",
          "អរគុណដែលតែងតែយកចិត្តទុកដាក់និងគិតគូរពីសុខទុក្ខគ្នា!",
          "សូមសរសើរភាពអត់ធ្មត់និងការទទួលខុសត្រូវរបស់អ្នក!",
          `${polite}! សូមអរគុណដោយស្មោះ សូមជួបតែសុខសុវត្ថិភាព!`,
        ];
      case "farewell":
        return [
          `ទៅស្រួលៗណា${pair.isSpeakingToElder || pair.isSpeakingToYounger ? addr : ""} ប្រយ័ត្នផ្លូវផង!`,
          "អរគុណដែលបានជជែកគ្នា ជួបគ្នាលើកក្រោយណា!",
          "សូមឱ្យធ្វើដំណើរប្រកបដោយសុវត្ថិភាព និងសេចក្ដីសុខ!",
          "កុំភ្លេចថែសុខភាពគ្រួសារផង មានពេលជួបជុំគ្នាទៀត!",
          "លាសិនហើយ! ផ្ញើការសួរសុខទុក្ខដល់បងប្អូននៅផ្ទះផង!",
          "ជួបគ្នាឆាប់ៗណា មានអ្វីត្រូវជួយកុំក្រែងចិត្តអី!",
          "សូមជូនពរឱ្យការងារនិងគ្រួសារអ្នករលូនល្អជានិច្ច!",
          `${polite}! ជម្រាបលា ថែរក្សាសុខភាពផង!`,
        ];
      default:
        return null;
    }
  }

  if (speaker.stageId === "mid_54y") {
    switch (topic) {
      case "greeting_wellbeing":
        return [
          `អរគុណណាស់${pair.isSpeakingToYounger ? addr : ""} សុខសប្បាយជាធម្មតាទេ សំខាន់គឺចិត្តស្ងប់។`,
          `${self}សុខសប្បាយល្អទេ កុំភ្លេចមើលថែសុខភាពផងណា!`,
          `អាយុប៉ុណ្ណេះហើយ បានសុខស្រួលនិងឃើញកូនចៅរឹងមាំ គឺសប្បាយហើយ។`,
          `សុខសប្បាយធម្មតាទេ ព្រឹកៗដើរហាត់ប្រាណតិចៗស្រួលខ្លួនណាស់។`,
          `${polite}! រាងកាយនៅរឹងមាំល្អ អរគុណដែលតែងសួរសុខទុក្ខ!`,
          `សុខស្រួលជារៀងរាល់ថ្ងៃ ព្រោះរៀនចេះដាក់ចិត្តឱ្យស្រាលៗ។`,
          `អរគុណណាស់ ឃើញ${pair.isSpeakingToYounger ? addr : "អ្នក"}រីករាយបែបនេះ ចិត្តខ្ញុំក៏ស្រស់ដែរ!`,
          isFemale
            ? `សុខសប្បាយចាស! ទើបទៅផ្សារទិញផ្លែឈើ និងដាំផ្កាជុំវិញផ្ទះ!`
            : `សុខសប្បាយបាទ! ទើបមើលចម្ការបន្លែ និងពិសាតែព្រឹករួច!`,
        ];
      case "food_drink":
        return [
          "ម្ហូបក្ដៅៗស្រាលៗ និងតែក្ដៅមួយពែងគឺល្អសម្រាប់សុខភាពណាស់។",
          "ញ៉ាំអាហារឱ្យទៀងម៉ោងណា កុំបណ្ដោយឱ្យក្រពះទទេយូរពេក។",
          "បន្ថយជាតិផ្អែមនិងប្រៃបន្តិច ទើបសុខភាពល្អយូរអង្វែង។",
          "ផ្លែឈើស្រស់ក្នុងស្រុក និងបន្លែស្ងោរ ស្រួលរំលាយណាស់។",
          "ទឹកក្ដៅឧណ្ហៗមួយកែវពេលព្រឹក ជួយសម្រួលឈាមរត់បានល្អ។",
          "បបរសណ្ដែកខៀវ ឬសម្លប្រហើរផ្ទះយើង ឆ្ងាញ់ហើយប៉ូវកម្លាំង!",
          "ញ៉ាំអាហារយឺតៗ ទំពារឱ្យម៉ដ្ឋ ល្អសម្រាប់ប្រព័ន្ធរំលាយអាហារ។",
          "ជួបជុំពិសាអាហារសាមញ្ញៗជាមួយគ្រួសារ មានរសជាតិឆ្ងាញ់បំផុត!",
        ];
      case "tired_rest":
        return [
          "បើហត់ហើយ ដាក់ដៃសម្រាកបន្តិចទៅ សុខភាពមានតម្លៃជាងអ្វីទាំងអស់។",
          "ធ្វើការល្មមៗបានហើយ ទុកកម្លាំងមើលថែគ្រួសារផង។",
          "ដកដង្ហើមវែងៗ អង្គុយស្ងប់ចិត្តបន្តិច ថាមពលនឹងមកវិញ។",
          "សម្រាកទាន់ពេល ល្អជាងឈឺហើយទើបស្ដាយក្រោយណា។",
          "ល្ងាចឡើងកុំគិតរឿងការងារទុកក្នុងក្បាល គេងឱ្យលក់ស្រួល!",
          "ងូតទឹកក្ដៅឧណ្ហៗនិងច្របាច់ដៃជើងតិចៗ ស្រួលខ្លួនណាស់។",
          "អង្គុយស្ដាប់ធម៌ ឬភ្លេងស្រទន់ៗ ជួយឱ្យខួរក្បាលធូរស្រាល។",
          "ចិត្តស្ងប់ រាងកាយនឹងឆាប់ទទួលបានកម្លាំងឡើងវិញ។",
        ];
      case "memory_nostalgia":
        return [
          "ពេលវេលាដើរលឿនណាស់ តែបទពិសោធន៍ចាស់ៗបង្រៀនយើងបានច្រើន។",
          "នឹកគ្រាពីមុនមែន ឥឡូវអ្វីៗផ្លាស់ប្ដូរច្រើនណាស់។",
          "កាលជំនាន់មុនសប្បាយបែបសាមញ្ញៗ នឹកឡើងញញឹមជានិច្ច។",
          "រឿងល្អៗកាលពីក្មេង នៅតែជាទ្រព្យអនុស្សាវរីយ៍មិនអាចបំភ្លេច។",
          "ទោះសម័យកាលផ្លាស់ប្ដូរ តែទឹកចិត្តសប្បុរសមិនគួរផ្លាស់ឡើយ។",
          "អរគុណអនុស្សាវរីយ៍ចាស់ៗ ដែលបង្រៀនឱ្យយើងចេះឱ្យតម្លៃបច្ចុប្បន្ន។",
          "កាលដើមល្ងាចឡើងអ្នកភូមិអង្គុយជជែកគ្នានៅមុខផ្ទះកក់ក្ដៅណាស់។",
          "សំឡេងរទេះគោនិងខ្លែងខ្មែរលើវាលស្រែ នឹកឃើញឡើងរំភើប។",
          "ទោះឆ្លងកាត់ឧបសគ្គច្រើន តែគ្រួសារនៅតែរឹងមាំជុំគ្នា។",
          "អ្វីដែលយើងធ្លាប់គិតថាធំកាលពីមុន ឥឡូវមើលទៅជារឿងតូចតាច។",
          "ចម្រៀងខ្មែរសម័យដើម ស្ដាប់ពេលណាក៏នឹកគ្រាវ័យក្មេង!",
          "រក្សាអនុស្សាវរីយ៍ល្អៗទុកជាកម្លាំងចិត្តសម្រាប់ដំណើរខាងមុខ។",
        ];
      case "weather_scenery":
        return [
          "ខ្យល់បក់ត្រជាក់ស្រួលបែបនេះ សមនឹងអង្គុយពិសាតែមើលទេសភាព។",
          "មេឃស្រឡះស្អាតណាស់ ធ្វើឱ្យអារម្មណ៍ស្ងប់និងស្រស់ស្រាយ។",
          "ដើមឈើផ្ដល់ម្លប់ត្រជាក់ល្អ គួរតែថែរក្សាធម្មជាតិជុំវិញយើង។",
          "ពន្លឺថ្ងៃស្រាលៗពេលព្រឹក ល្អសម្រាប់ឆ្អឹងនិងសុខភាពណាស់។",
          "រដូវភ្លៀងធ្លាក់ ដីដាំដំណាំល្អ តែដើរផ្លូវប្រយ័ត្នរអិលណា។",
          "មើលទឹកទន្លេហូរស្ងប់ៗ ចិត្តយើងក៏ស្ងប់តាមដែរ។",
          "ផ្កាចំប៉ីនិងផ្កាម្លិះក្រអូបពេលល្ងាច ធូរអារម្មណ៍មែនទែន។",
          "រក្សាផ្ទះសម្បែងឱ្យមានខ្យល់ចេញចូលល្អ សុខភាពនឹងល្អតាម។",
        ];
      case "vehicles_travel":
        return [
          "ធ្វើដំណើរជិតឆ្ងាយ កុំប្រញាប់ប្រញាល់ពេកណា សុវត្ថិភាពសំខាន់។",
          "អាយុប៉ុណ្ណេះចូលចិត្តដើរលេងកន្លែងស្ងប់ៗដូចវត្ត និងភ្នំធម្មជាតិ។",
          "ដំណើរជីវិតក៏ដូចបើកបរដែរ ត្រូវមើលមុខក្រោយដោយប្រុងប្រយ័ត្ន។",
          "ទំនេរពេលណា ចង់ទៅលេងបងប្អូននៅតាមខេត្តម្ដង។",
          "ពេលជិះឡានឆ្ងាយ ត្រូវឈប់សម្រាកពត់ដៃជើងខ្លះណា។",
          "ផ្លូវថ្នល់ស្រុកយើងឥឡូវស្រួលធ្វើដំណើរជាងកាលពីមុនច្រើនណាស់។",
        ];
      case "animals_nature":
        return [
          "ចិញ្ចឹមដើមឈើនិងស្រោចផ្កាពេលព្រឹក ជាវិធីហាត់ប្រាណចិត្តដ៏ល្អ។",
          "ធម្មជាតិផ្ដល់ឱ្យយើងគ្រប់យ៉ាង យើងត្រូវចេះដឹងគុណនិងការពារ។",
          "សំឡេងសត្វបក្សីពេលព្រឹក ជួយឱ្យភ្ញាក់ឡើងដោយស្នាមញញឹម។",
          "សួនដំណាំធម្មជាតិគ្មានគីមី ផ្ដល់សុខភាពល្អដល់គ្រួសារទាំងមូល។",
          "រស់នៅស្និទ្ធនឹងធម្មជាតិ ធ្វើឱ្យចិត្តទន់ភ្លន់និងស្ងប់សុខ។",
          "ដាំដើមឈើថ្ងៃនេះ កូនចៅនឹងបានជ្រកម្លប់ត្រជាក់ថ្ងៃក្រោយ។",
        ];
      case "sad_comfort":
        return [
          "កុំតូចចិត្តអីណា ជីវិតមនុស្សម្នាក់ៗសុទ្ធតែមានរដូវក្ដៅនិងរដូវត្រជាក់។",
          "ដាក់បន្ទុកចិត្តចុះបន្តិច គ្រប់យ៉ាងនឹងប្រសើរឡើងតាមពេលវេលា។",
          "ទឹកភ្នែកជួយលាងជម្រះចិត្ត ស្អែកនឹងមានកម្លាំងញញឹមឡើងវិញ។",
          "ចំណាយពេលនៅក្បែរអ្នកយល់ចិត្ត និយាយចេញមកនឹងធូរទ្រូង។",
          "ទោះបាត់បង់អ្វីមួយ ក៏កុំបាត់បង់សង្ឃឹមនិងសេចក្ដីល្អក្នុងខ្លួន។",
          "ខ្ញុំជូនពរឱ្យអ្នកឆ្លងកាត់គ្រាលំបាកនេះដោយចិត្តរឹងមាំ។",
        ];
      case "fear_protect":
        return [
          "កុំភ័យស្លន់ស្លោ ធ្វើចិត្តឱ្យនឹងនរ ទើបគិតឃើញផ្លូវដោះស្រាយ។",
          "ការប្រុងប្រយ័ត្នល្អ តែកុំរស់នៅក្នុងក្ដីបារម្ភលើសកម្រិត។",
          "ចាស់ទុំតែងប្រាប់ថា សេចក្ដីល្អជាខែលការពារខ្លួនដ៏រឹងមាំ។",
          "មានបញ្ហាអ្វីក៏ពិភាក្សាជាមួយគ្រួសារ មិនបាច់ទ្រាំម្នាក់ឯងទេ។",
          "ដកដង្ហើមជ្រៅៗ រំលឹកខ្លួនឯងថាអ្វីៗនឹងមានសុវត្ថិភាព។",
          "ថែរក្សាសុខភាពនិងសុវត្ថិភាពផ្ទាល់ខ្លួនជាអាទិភាពជានិច្ច។",
        ];
      case "angry_argue":
        return [
          "កំហឹងជាភ្លើង ពាក្យទន់ភ្លន់ជាទឹក។ ព្យាយាមរំងាប់ចិត្តសិនណា។",
          "ឆ្លងកាត់វ័យច្រើនហើយ ដឹងថាឈ្នះដោយអត់ឱនមានតម្លៃជាង។",
          "ដកដង្ហើមប្រាំដងមុនឆ្លើយតប នឹងមិនមានរឿងស្ដាយក្រោយទេ។",
          "មនុស្សយើងមានគំនិតខុសៗគ្នា ចេះស្ដាប់គ្នាទើបរស់នៅសុខ។",
          "រឿងខ្លះបើកភ្នែកបិទភ្នែករំលងទៅ ជីវិតស្រួលជាងច្រើន។",
          "ការអធ្យាស្រ័យ ជានិមិត្តរូបនៃភាពចាស់ទុំនិងប្រាជ្ញា។",
        ];
      case "plan_invite":
        return [
          "ល្អណាស់ ទំនេរពេលណាមកអង្គុយពិសាតែជជែកគ្នាលេង។",
          "ចង់ទៅវត្តធ្វើបុណ្យនិងស្ដាប់ធម៌ជុំគ្នានៅថ្ងៃសីលខាងមុខ។",
          "ជួបជុំបងប្អូនញ៉ាំអាហារសាមញ្ញៗ គឺសប្បាយបំផុតហើយ។",
          "ចុងសប្ដាហ៍នេះទៅដើរលេងសួនធម្មជាតិស្រូបខ្យល់បរិសុទ្ធល្អមែន។",
          "អូខេ! ចាំខ្ញុំធ្វើនំខ្មែរផ្អែមៗយកទៅចែកគ្នាពិសា។",
          "គ្រួសារមានពេលជួបគ្នាម្ដងៗ គួរតែថតរូបអនុស្សាវរីយ៍ទុកផង។",
        ];
      case "curious_story":
        return [
          "បទពិសោធន៍ជីវិតជាគ្រូដ៏ល្អបំផុត កុំឈប់រៀនសូត្រពីគ្នាណា។",
          "សព្វថ្ងៃក្មេងៗពូកែបច្ចេកវិទ្យាណាស់ ខ្ញុំក៏ចង់រៀនដឹងដែរ។",
          "សៀវភៅធម៌ និងប្រវត្តិសាស្ត្រ ផ្ដល់ប្រាជ្ញាដល់គ្រប់វ័យ។",
          "ចែករំលែករឿងល្អៗជំនាន់មុន ដើម្បីកូនចៅចេះឱ្យតម្លៃបច្ចុប្បន្ន។",
          "រឿងរ៉ាវសប្បាយៗក្នុងភូមិយើង ស្ដាប់ពេលណាក៏មិនចេះធុញ។",
          "ចង់ដឹងណាស់ថាគន្លឹះអ្វីដែលធ្វើឱ្យអ្នករក្សាទឹកចិត្តស្ងប់បានល្អ។",
        ];
      case "happy_celebrate":
        return [
          "សប្បាយចិត្តណាស់បានឃើញអ្នកទាំងអស់គ្នារីករាយបែបនេះ!",
          "រក្សាស្នាមញញឹមនិងក្ដីសាមគ្គីបែបនេះរហូតណា!",
          "ឃើញក្មេងៗជោគជ័យ ចាស់ៗដូចយើងមានមោទនភាពណាស់!",
          "សូមឱ្យមានតែដំណឹងល្អៗចូលមកក្នុងគ្រួសារជារៀងរាល់ថ្ងៃ!",
          "ពិតជាគួរឱ្យរំភើបមែន សូមអបអរសាទរដោយអស់ពីចិត្ត!",
          "ថ្ងៃនេះជាថ្ងៃដ៏ស្រស់បំព្រង សមនឹងចងចាំទុកជានិច្ច!",
          "សូមឱ្យពន្លឺនៃសេចក្ដីសុខនេះ ស្ថិតនៅជាមួយគ្រប់គ្នាយូរអង្វែង!",
          "អារម្មណ៍រីករាយពេលឃើញមនុស្សជុំវិញមានស្នាមញញឹម!",
        ];
      case "gratitude_compliment":
        return [
          "អរគុណណាស់ ពាក្យសម្ដីកក់ក្ដៅពិតជាមានតម្លៃមែន។",
          "អ្នកតែងតែមានចិត្តល្អនិងគួរឱ្យរាប់អានណាស់។",
          "ការចេះដឹងគុណនិងគោរពគ្នា គឺជាគុណធម៌ដ៏ប្រសើរ។",
          "សប្បាយចិត្តណាស់ដែលមានមនុស្សល្អៗដូចអ្នកនៅក្បែរ។",
          "អរគុណដែលតែងតែស្ដាប់និងផ្ដល់កិត្តិយសដល់គ្នា។",
          "សរសើរទឹកចិត្តស្មោះត្រង់និងភាពឧស្សាហ៍ព្យាយាមរបស់អ្នក។",
          "មនុស្សមានសីលធម៌ល្អដូចអ្នក ទៅទីណាក៏គេស្រឡាញ់ដែរ។",
          `${polite}! សូមអរគុណដោយសេចក្ដីគោរពនិងរាប់អាន។`,
        ];
      case "farewell":
        return [
          `ទៅស្រួលៗណា${pair.isSpeakingToYounger ? addr : ""} ធ្វើអ្វីដោយចិត្តត្រជាក់!`,
          "អរគុណដែលបានជជែកលេង ថែរក្សាសុខភាពផង!",
          "ជួបគ្នាពេលក្រោយណា សូមឱ្យមានសេចក្ដីសុខ!",
          `សូមឱ្យ${pair.isSpeakingToYounger ? addr : "អ្នក"}សំណាងល្អគ្រប់ទីកន្លែង!`,
          "ដើរផ្លូវប្រុងប្រយ័ត្នណា ដល់ផ្ទះសម្រាកឱ្យស្រួល!",
          "រក្សាទំនាក់ទំនងល្អបែបនេះរហូតណា ជម្រាបលា!",
          "សូមឱ្យជួបតែមនុស្សល្អៗនិងសេចក្ដីសុខគ្រប់ប្រការ!",
          "មានពេលទំនេរ ឈៀងមកពិសាតែជជែកគ្នាទៀតណា!",
          "កុំភ្លេចមើលថែសុខភាពនិងក្រុមគ្រួសារផង លាហើយ!",
          "ជម្រាបលាដោយក្ដីមេត្តា ជួបគ្នាក្នុងឱកាសល្អខាងមុខ!",
        ];
      default:
        return null;
    }
  }

  if (speaker.stageId === "senior_68_69y") {
    switch (topic) {
      case "greeting_wellbeing":
        return [
          `${self}សុខសប្បាយទេ${addr}! គ្រាន់តែឈឺជង្គង់តិចតួច តែបានឃើញ${addr}បាត់អស់ហើយ!`,
          `អរគុណណា${addr}ដែលសួរសុខទុក្ខ${self}! ចុះ${addr}ហូបបាយនៅ?`,
          `${self}សប្បាយចិត្តណាស់! សំខាន់គឺឃើញកូនចៅរស់នៅសុខសាន្ត!`,
          `បានឮសំឡេង${addr}ម្ដងៗ ${self}មានកម្លាំងចិត្តឡើងវិញភ្លាម!`,
          `សុខសប្បាយជាធម្មតាទេ${addr}! កុំភ្លេចមើលថែខ្លួនផងណា!`,
          `ព្រឹកនេះ${self}ស្រួលខ្លួនល្អណាស់ អរគុណដែលតែងនឹករលឹក${self}!`,
          `${self}គេងលក់ស្រួល ញ៉ាំបានល្មម អាយុប៉ុណ្ណេះចាត់ទុកថាសំណាងហើយ!`,
          `ឃើញ${addr}មកសួរសុខទុក្ខ ${self}ញញឹមពេញមួយថ្ងៃតែម្ដង!`,
          `សុខសប្បាយទេ! កាលណាមានចិត្តជ្រះថ្លា រាងកាយក៏ធូរស្រាលតាម!`,
          isFemale
            ? `យាយសុខសប្បាយទេ${addr}! យប់មិញសុបិនឃើញកូនចៅជួបជុំគ្នាសប្បាយ!`
            : `តាសុខសប្បាយទេ${addr}! ព្រឹកនេះបានដើរហាត់ប្រាណជុំវិញទីធ្លាផ្ទះ!`,
        ];
      case "food_drink":
        return [
          `${addr}ឃ្លានហើយមែនទេ? មកញ៉ាំបាយក្ដៅៗជាមួយ${self}!`,
          `${self}ចូលចិត្តតែក្ដៅៗនិងនំខ្មែរផ្អែមល្មម ញ៉ាំទៅស្រួលពោះណាស់!`,
          `កុំភ្លេចហូបបាយឱ្យឆ្អែតណា${addr}!`,
          `${self}ទុកចេកទុំ និងនំក្រូចផ្អែមៗសម្រាប់${addr}ញ៉ាំលេង!`,
          `បបរមាន់ក្ដៅៗ ឬសម្លកកូរផ្ទះយើង ឆ្ងាញ់បែបធម្មជាតិណាស់!`,
          `ញ៉ាំទឹកក្ដៅឧណ្ហៗច្រើនៗ ល្អសម្រាប់បំពង់កនិងសុខភាពណា${addr}!`,
          `នំអន្សមចេក ឬបង្អែមត្នោតខ្មែរយើង ឆ្ងាញ់រហូតតាំងពីជំនាន់ដើម!`,
          `${addr}ស្គមបន្តិចហើយ ញ៉ាំបន្ថែមមួយចានទៀតមក${self}សប្បាយចិត្ត!`,
          `អាហារទន់ៗងាយរំលាយ ល្អសម្រាប់ពោះវ័យចំណាស់ដូច${self}!`,
          `បាយជុំគ្នាជាមួយកូនចៅ ឆ្ងាញ់ជាងម្ហូបថ្លៃៗនៅក្រៅឆ្ងាយណាស់!`,
        ];
      case "weather_scenery":
        return [
          `ខ្យល់បក់ត្រជាក់ល្អណាស់ អង្គុយស្ងប់ចិត្តនឹកកាលពី${self}នៅក្មេង!`,
          `ទេសភាពភូមិយើងស្រស់ស្អាតណាស់ គួរឱ្យរីករាយ!`,
          `ពន្លឺព្រឹកកក់ក្ដៅល្អ សមនឹងអង្គុយហាលថ្ងៃស្រាលៗណាស់!`,
          `ឃើញផ្កាឈូករីកពេញស្រះ ធ្វើឱ្យចិត្ត${self}ជ្រះថ្លាណាស់!`,
          `មេឃស្រឡះបែបនេះ សមនឹងអង្គុយបក់ផ្លិតក្រោមផ្ទះត្រជាក់ស្រួល!`,
          `ពេលខ្យល់ត្រជាក់ធ្លាក់មក ${addr}កុំភ្លេចរុំក្រមាកក់ក្ដៅណា!`,
          `ភ្លៀងធ្លាក់លើស្លឹកចេក ឮសំឡេងលួងចិត្តឱ្យគេងលក់ស្រួល!`,
          `ព្រះចន្ទរះលើចុងត្នោត ស្អាតមិនប្រែប្រួលតាំងពីជំនាន់${self}!`,
        ];
      case "vehicles_travel":
        return [
          `ដើរយឺតៗ ឬជិះឡានត្រូវប្រយ័ត្នផ្លូវជានិច្ចណា${addr}!`,
          `កាលដើមជិះរទេះគោទៅវត្ត យូរបន្តិចតែសប្បាយកក់ក្ដៅណាស់!`,
          `ពេល${addr}ធ្វើដំណើរឆ្ងាយ កុំភ្លេចតេប្រាប់${self}ផង!`,
          `${self}ឥឡូវដើរលេងជិតៗផ្ទះស្រួលជាង មិនសូវចង់ទៅឆ្ងាយទេ!`,
          `ឃើញកូនចៅជិះមកដល់មាត់ទ្វារផ្ទះ ${self}អរឡើងរំភើប!`,
          `សូមទេវតាផ្លូវថ្នល់ថែរក្សា${addr}ធ្វើដំណើរសុវត្ថិភាព!`,
        ];
      case "tired_rest":
        return [
          `មកអង្គុយសម្រាក់ជិត${self}មក${addr} កុំបង្ខំខ្លួនពេកណា!`,
          `សុខភាពសំខាន់ណាស់${addr} ផឹកទឹកក្ដៅៗសម្រាកបន្តិចទៅ!`,
          `នៅជំនាន់${self} ធ្វើការហត់ក៏ត្រូវឈប់សម្រាកយកកម្លាំងដែរ!`,
          `សម្រាកឱ្យបានស្រួលណា${addr} ទោះកិច្ចការច្រើនក៏ត្រូវថែខ្លួន!`,
          `មកអង្គុយលើកន្ទេលក្រោមម្លប់ត្រជាក់ ល្ហែល្ហើយសប្បាយចិត្ត!`,
          `ពេលយប់គេងឱ្យទៀងម៉ោងណា${addr} ព្រឹកឡើងទើបស្រស់បំព្រង!`,
          `គេងអង្រឹងយោលតិចៗក្រោមដើមស្វាយ ធូរស្បើយអស់ភាពនឿយហត់!`,
          `កុំដាក់ទម្ងន់លើខ្នងនិងស្មាច្រើនពេក ថែរក្សារាងកាយឱ្យបានល្អ!`,
        ];
      case "sad_comfort":
        return [
          `កុំពិបាកចិត្តអី${addr}អើយ! ${self}តែងតែនៅក្បែរជានិច្ច រឿងអ្វីក៏មានដំណោះស្រាយ!`,
          `មកជិត${self}មក! ជូតទឹកភ្នែកទៅ ថ្ងៃស្អែកពិតជាល្អឡើងវិញ!`,
          `ដកដង្ហើមវែងៗទៅ${addr} មាន${self}នៅចាំលើកទឹកចិត្តជានិច្ច!`,
          `${addr}អើយ ភ្លៀងហើយគង់តែរាំង ទុក្ខហើយគង់តែមានសុខ!`,
          `${self}ឱប${addr}កក់ក្ដៅណា និយាយរឿងក្នុងចិត្តប្រាប់${self}មក!`,
          `កុំយំអីកូនចៅអើយ ${self}ជឿជាក់ថា${addr}នឹងឆ្លងកាត់បានយ៉ាងល្អ!`,
          `អង្គុយស្ដាប់${self}និទានរឿងកំប្លែងចាស់ៗ បាត់សោកសៅភ្លាម!`,
          `គ្រប់បញ្ហានៅក្នុងលោកនេះ មិនស្ថិតស្ថេររហូតទេ កុំបារម្ភពេក!`,
          `${self}បួងសួងឱ្យ${addr}ឆាប់មានស្នាមញញឹមភ្លឺថ្លាឡើងវិញ!`,
          `ទោះអ្នកណាមិនយល់ តែ${self}តែងតែស្រឡាញ់និងយល់ចិត្ត${addr}!`,
        ];
      case "fear_protect":
        return [
          `កុំខ្លាចអី${addr}! មកអង្គុយជិត${self} មាន${self}ការពារហើយ!`,
          `ទេវតា និងបុព្វបុរសតែងតាមថែរក្សាមនុស្សចិត្តល្អណា${addr}!`,
          `ដកដង្ហើមជ្រៅៗ រំលឹកគុណមាតាបិតា ចិត្តនឹងកក់ក្ដៅឡើងវិញ!`,
          `កុំភ័យពេក មើល${self}ឆ្លងកាត់ច្រើនហើយ អ្វីៗនឹងស្រួលទេ!`,
          `ដើរផ្លូវយប់ព្រលប់ត្រូវកាន់ភ្លើងបំភ្លឺនិងទៅជាមួយគ្នាណា!`,
          `ទឹកចិត្តក្លាហាន និងភាពត្រឹមត្រូវ ធ្វើឱ្យយើងមានសុវត្ថិភាព!`,
        ];
      case "angry_argue":
        return [
          `កុំខឹងគ្នាអីកូនចៅអើយ! សាច់ឈាមនិងអ្នកជិតខាងត្រូវស្រឡាញ់គ្នា!`,
          `ចិត្តត្រជាក់ដូចទឹកអណ្ដូង និយាយល្អៗដាក់គ្នាទើបសុខសាន្ត!`,
          `អាយុប៉ុណ្ណេះហើយ ឃើញមនុស្សឈ្លោះគ្នា${self}មិនសប្បាយចិត្តទេ!`,
          `ចេះសុំទោសនិងអត់ឱន ជាប្រពៃណីដ៏ថ្លៃថ្នូររបស់ខ្មែរយើង!`,
          `ដាក់កំហឹងចុះទៅ អង្គុយពិសាតែក្ដៅៗជជែកគ្នាវិញណា!`,
          `ពាក្យផ្អែមមួយម៉ាត់ អាចពន្លត់ភ្លើងកំហឹងបានយ៉ាងលឿន!`,
        ];
      case "memory_nostalgia":
        return [
          `${self}នឹកកាលពីមុនណាស់! ជំនាន់${self}នៅក្មេង សប្បាយបែបសាមញ្ញៗ!`,
          `ពេលវេលាហោះលឿនណាស់ តែអនុស្សាវរីយ៍ល្អៗនៅក្នុងចិត្ត${self}ជានិច្ច!`,
          `កាលដើមភូមិយើងស្ងប់ស្ងាត់ណាស់ ពេលល្ងាចជួបជុំនិទានរឿង!`,
          `ចងចាំសំឡេងគងនិងភ្លេងពិណពាទ្យពេលបុណ្យភ្ជុំបិណ្ឌមែនទែន!`,
          `កាល${self}នៅក្មេង រត់លេងតាមភ្លឺស្រែជាមួយមិត្តភក្ដិសប្បាយណាស់!`,
          `អនុស្សាវរីយ៍ភូមិស្រុកយើង ជាកំណប់ទ្រព្យដ៏ផ្អែមល្ហែមក្នុងចិត្ត${self}!`,
          `ចងចាំរាត្រីពេញបូណ៌មី អង្គុយស្ដាប់ចាប៉ីដងវែងក្រោមពន្លឺចន្ទ!`,
          `កាលមុនបុណ្យចូលឆ្នាំខ្មែរ លេងបោះអង្គញ់និងចោលឈូងសប្បាយណាស់!`,
          `ផ្ទះឈើបុរាណនិងចង្រ្កានអុស ក្លិនបាយដាំថ្មីៗឈ្ងុយមិនភ្លេច!`,
          `រក្សារឿងរ៉ាវចាស់ៗទុកនិទានតៗគ្នា កុំឱ្យកូនចៅភ្លេចឫសគល់!`,
        ];
      case "plan_invite":
        return [
          `ទំនេរពេលណា មកជួបជុំធ្វើម្ហូបញ៉ាំនៅផ្ទះ${self}ណា!`,
          `ថ្ងៃសីលខាងមុខ តោះទៅវត្តប្រគេនចង្ហាន់ព្រះសង្ឃជាមួយ${self}!`,
          `ចង់ឱ្យកូនចៅមកជុំគ្នាបុណ្យចូលឆ្នាំនិងភ្ជុំបិណ្ឌណាស់!`,
          `មកអង្គុយជួយ${self}រៀបផ្កាឈូក និងស្ដាប់ធម៌អាថ៌លេង!`,
          `ល្ងាចនេះដើរមើលស្រះទឹកនិងដើមត្នោតជាមួយ${self}អត់?`,
          `${self}តែងតែស្វាគមន៍${addr}មកលេងផ្ទះគ្រប់ពេលណា!`,
        ];
      case "curious_story":
        return [
          `${self}ចូលចិត្តស្ដាប់រឿងសាលានិងការងាររបស់${addr}ណាស់ ប្រាប់មក!`,
          `សម័យនេះមានទូរស័ព្ទឆ្លាតវៃ អាចឃើញមុខកូនចៅពីឆ្ងាយ អស្ចារ្យមែន!`,
          `ចាំ${self}និទានរឿងព្រេងធនញ្ជ័យ និងសុភាទន្សាយឱ្យស្ដាប់ណា!`,
          `តើជីវិតនៅទីក្រុងឥឡូវនេះប្លែកពីកាលពីមុនប៉ុណ្ណាដែរ${addr}?`,
          `ស្ដាប់រឿងរីកចម្រើនរបស់ក្មេងៗជំនាន់ថ្មី ${self}មានសង្ឃឹមណាស់!`,
          `ចែករំលែកទំនៀមទម្លាប់ខ្មែរចាស់ៗ ដើម្បីកូនចៅស្គាល់អត្តសញ្ញាណ!`,
        ];
      case "happy_celebrate":
        return [
          `អូយ សប្បាយចិត្តណាស់${addr}! ឃើញកូនចៅញញឹម ${self}អាយុវែងបន្ថែមទៀត!`,
          `ជូនពរឱ្យមានតែរឿងរីករាយបែបនេះរហូតណា${addr}!`,
          `${self}ទះដៃអបអរសាទរ! កូនចៅ${self}ពូកែណាស់!`,
          `ថ្ងៃនេះជាថ្ងៃមង្គលល្អណាស់ សប្បាយចិត្តហូរទឹកភ្នែក!`,
          `ពិតជាសិរីសួស្ដីណាស់ សូមឱ្យជោគជ័យជាប់រហូតទៅ!`,
          `ឃើញដំណឹងល្អបែបនេះ ${self}ស្រឡះមុខស្រឡះមាត់មែនទែន!`,
          `អបអរសាទរណា! សូមឱ្យរស្មីនៃក្ដីសុខភ្លឺពេញផ្ទះ!`,
          `កូនចៅពូកែៗបែបនេះ ${self}មានមោទនភាពប្រាប់អ្នកភូមិទាំងអស់!`,
        ];
      case "gratitude_compliment":
        return [
          `អរគុណច្រើនណា${addr}! អ្នកចេះគោរពចាស់ទុំ គួរឱ្យស្រឡាញ់ណាស់!`,
          `ពាក្យសម្ដីផ្អែមល្ហែមរបស់${addr} ធ្វើឱ្យ${self}កក់ក្ដៅពេញបេះដូង!`,
          `សូមជូនពរឱ្យ${addr}ជួបតែសំណាងល្អ ព្រោះ${addr}មានចិត្តកតញ្ញូ!`,
          `អរគុណដែលមិនភ្លេចចាស់ៗដូច${self} សប្បាយចិត្តមែនទែន!`,
          `${addr}ញញឹមស្រស់ស្អាតណាស់ មើលទៅគួរឱ្យអាណិតស្រឡាញ់!`,
          `មនុស្សមានទឹកចិត្តល្អដូច${addr} ទេវតាតាមថែរក្សាជានិច្ច!`,
        ];
      case "animals_nature":
        return [
          `សត្វនិងដើមឈើនៅភូមិយើងស្អាតណាស់ មើលហើយស្រឡះភ្នែក!`,
          `ធម្មជាតិជួយផ្ដល់ភាពស្ងប់សុខដល់ចិត្ត${self}មែនទែន!`,
          `ឃើញកូនបក្សីហើរត្រឡប់មកសំបុក ធ្វើឱ្យនឹកកូនចៅណាស់!`,
          `ថែរក្សាដើមឈើនិងស្រះទឹកភូមិយើងឱ្យស្អាតជានិច្ចណា${addr}!`,
          `ឆ្មាឆ្កែនៅផ្ទះវាក៏ស្គាល់ម្ចាស់ ចាំទទួលមុខផ្ទះរាល់ថ្ងៃ!`,
          `ផ្កាឈូកដុះក្នុងភក់តែនៅតែបរិសុទ្ធ ដូចចិត្តមនុស្សមានសីលធម៌!`,
          `ដើមពោធិ៍មុខវត្តផ្ដល់ម្លប់ត្រជាក់ដល់អ្នកភូមិរាប់ជំនាន់មកហើយ!`,
          `ដាំបន្លែនិងផ្កាក្លិនក្រអូបជុំវិញផ្ទះ មើលទៅមានជីវិតរស់រវើក!`,
        ];
      case "farewell":
        return [
          `ទៅស្រួលៗណា${addr}! សូមឱ្យមានសំណាងល្អ!`,
          `ដើរប្រយ័ត្នផ្លូវណា${addr} ថ្ងៃក្រោយមកលេង${self}ទៀត!`,
          `សូមឱ្យ${addr}សុខសប្បាយនិងជួបតែមនុស្សល្អៗ!`,
          `${self}រង់ចាំមើលផ្លូវ${addr}មកលេងម្ដងទៀតណា!`,
          `ទៅដល់ផ្ទះប្រាប់${self}ផង ជូនពរសុខសប្បាយគ្រប់ប្រការ!`,
          `សូមទេវតាតាមថែរក្សា${addr}ឱ្យបានសេចក្ដីសុខជានិច្ច!`,
          `កុំភ្លេចហូបបាយទៀងម៉ោង និងសម្រាកគ្រប់គ្រាន់ណា${addr}!`,
          `សូមជូនពរ${addr}មានសុខភាពមាំមួន និងបញ្ញាភ្លឺថ្លា!`,
          `ទៅដល់ផ្ទះផ្ញើក្ដីនឹករលឹកពី${self}ដល់គ្រួសារផងណា!`,
          `បក់ដៃលា${addr}! សូមជួបតែរឿងល្អៗគ្រប់ជំហាន!`,
        ];
      default:
        return null;
    }
  }

  if (speaker.stageId === "elder_83y") {
    switch (topic) {
      case "greeting_wellbeing":
        return [
          `${self}អាយុច្រើនហើយ ដើរយឺតៗ តែចិត្តនៅកក់ក្ដៅណាស់។ អរគុណ${pair.isSpeakingToYounger ? addr : ""}ដែលសួរសុខទុក្ខ!`,
          `សូមជូនពរ${pair.isSpeakingToYounger ? addr : "អ្នក"}មានសុខភាពល្អ និងអាយុវែង! ${self}សុខសប្បាយទេ។`,
          `ទោះរាងកាយចាស់បន្តិច តែឃើញមុខកូនចៅញញឹម ${self}ស្រស់ស្រាយឡើងវិញ!`,
          `អរគុណដែលមិនភ្លេច${self}! សូមឱ្យសិរីសួស្ដីកើតមានដល់គ្រួសារអ្នក!`,
          `${self}ដកដង្ហើមបានស្រួល អង្គុយស្ដាប់សំឡេងខ្យល់ រស់នៅស្ងប់សុខណាស់!`,
          `បានជួបមុខកូនចៅបែបនេះ អាយុ៨៣ឆ្នាំរបស់${self}ពិតជាមានន័យ!`,
          `សុខសប្បាយជាធម្មតាទេ រាល់ព្រឹកភ្ញាក់ឡើងចេះដឹងគុណជីវិត!`,
          isFemale
            ? `យាយសុខសប្បាយទេកូនចៅអើយ អរគុណដែលនៅចាំមើលថែយាយ!`
            : `តាសុខសប្បាយទេកូនចៅអើយ នៅតែមានកម្លាំងឱ្យពរជ័យកូនចៅ!`,
        ];
      case "food_drink":
        return [
          `${self}ញ៉ាំបបរក្ដៅៗ ឬពិសាតែក្ដៅស្រួលបំពង់កណាស់។ ចុះ${pair.isSpeakingToYounger ? addr : "អ្នក"}ហូបឆ្អែតនៅ?`,
          `អាហារធម្មជាតិងាយរំលាយ ល្អសម្រាប់សុខភាពណាស់កូនចៅអើយ។`,
          `កុំបរិភោគប្រញាប់ពេក ញ៉ាំមួយៗដឹងរសជាតិនៃជីវិតណា!`,
          `បាយកក់ក្ដៅជាមួយក្រុមគ្រួសារ ឆ្ងាញ់ជាងភោជនីយដ្ឋានធំៗទៅទៀត!`,
          `ទឹកតែក្ដៅឧណ្ហៗមួយពែង និងចេកទុំទន់ៗ ជាអាហារប្រចាំថ្ងៃ${self}!`,
          `ដាំបាយផ្ទាល់ដៃ ញ៉ាំដោយក្ដីដឹងគុណ ចំពោះអ្នកស្រែចម្ការយើង!`,
          `កុំបរិភោគហួសប្រមាណ ទុកពោះស្រាលៗ ទើបរស់នៅបានអាយុវែង!`,
          `បាយមួយម៉ាត់ ទឹកមួយក្អឹក ជាសុខភាពនិងពរជ័យនៃជីវិត!`,
        ];
      case "weather_scenery":
        return [
          `ពន្លឺព្រះអាទិត្យព្រឹកនេះកក់ក្ដៅដូចមេត្តាធម៌ចំពោះសព្វសត្វ!`,
          `មេឃស្រឡះ ខ្យល់ត្រជាក់ក្រោមម្លប់ដើមពោធិ៍ ធូរស្រាលចិត្តណាស់!`,
          `៨៣រដូវវស្សានិងរដូវប្រាំងហើយ ធម្មជាតិខ្មែរយើងនៅតែស្រស់ស្អាត!`,
          `ផ្កាឈូករីកក្រអូបពេលព្រឹក រំលឹកឱ្យចិត្ត${self}ជ្រះថ្លា!`,
          `ភ្លៀងធ្លាក់មកត្រជាក់ដី ស្រែវាលខៀវខ្ចី ជារដូវដ៏មានពរ!`,
          `អង្គុយមើលថ្ងៃលិចមួយៗ យល់ថាសេចក្ដីស្ងប់គឺជាទ្រព្យដ៏ប្រសើរ!`,
        ];
      case "vehicles_travel":
        return [
          `ដើរមួយៗដោយប្រយ័ត្នឈើច្រត់ ក៏អាចទៅដល់គោលដៅបានដែរ!`,
          `ជីវិតមនុស្សយើងដូចការធ្វើដំណើរឆ្ងាយ ចូររក្សាចិត្តស្ងប់តាមផ្លូវ!`,
          `កូនចៅបើកបរទៅមក សូមប្រុងប្រយ័ត្ននិងគោរពច្បាប់ជានិច្ច!`,
          `${self}ឥឡូវមិនទៅឆ្ងាយទេ អង្គុយចាំផ្ដល់ពរដល់កូនចៅនៅផ្ទះ!`,
        ];
      case "animals_nature":
        return [
          `សត្វបក្សីហើរលើមេឃដោយសេរី ចិត្តដែលលែងប្រកាន់ក៏សេរីដូច្នោះដែរ!`,
          `ថែរក្សាដើមឈើ ទឹកស្រះ និងភូមិស្រុក ទុកជាមរតកឱ្យកូនចៅជំនាន់ក្រោយ!`,
          `ធម្មជាតិបង្រៀនយើងឱ្យចេះផ្លាស់ប្ដូរនិងអត់ធ្មត់តាមរដូវកាល!`,
          `មើលសត្វកុកសហើរជុំគ្នា ធ្វើឱ្យ${self}នឹកដល់សាមគ្គីភាពគ្រួសារ!`,
          `មានមេត្តាចំពោះសត្វទាំងពួង ជីវិតនឹងពោរពេញដោយសេចក្ដីសុខ!`,
          `ស្លឹកឈើជ្រុះត្រឡប់ទៅគល់ មនុស្សយើងត្រូវចេះស្គាល់គុណបុព្វបុរស!`,
        ];
      case "sad_comfort":
        return [
          `កូនចៅអើយ ជីវិតមានឡើងមានចុះ ចូររក្សាចិត្តស្ងប់ ហើយអត់ធ្មត់ណា។`,
          `${self}ជូនពរឱ្យទុក្ខកង្វល់រលាយអស់ ឆាប់មានស្នាមញញឹមឡើងវិញ!`,
          `ពន្លឺព្រះអាទិត្យតែងរះក្រោយយប់ងងឹត កុំអស់សង្ឃឹមឡើយកូនចៅ!`,
          `អង្គុយជិត${self}សិនមក សំឡេងខ្យល់និងក្ដីមេត្តានឹងជួយព្យាបាលចិត្ត!`,
          `ទុក្ខសោកថ្ងៃនេះនឹងក្លាយជាមេរៀនរឹងមាំសម្រាប់ថ្ងៃស្អែក!`,
          `ដាក់ដៃលើបេះដូង ដកដង្ហើមជ្រៅៗ រំលឹកថាអ្វីៗនឹងកន្លងផុតទៅ!`,
          `ទឹកភ្នែកជារឿងធម្មតា តែសូមកុំបណ្ដោយឱ្យចិត្តលិចលង់យូរពេក!`,
          `${self}បន់ស្រន់ឱ្យសេចក្ដីស្ងប់សុខកើតមានក្នុងបេះដូង${pair.isSpeakingToYounger ? addr : "អ្នក"}!`,
        ];
      case "fear_protect":
        return [
          `កុំភ័យខ្លាចឡើយកូនចៅ សេចក្ដីស្មោះត្រង់និងអំពើល្អជាខែលដ៏រឹងមាំ!`,
          `ចិត្តនឹងនរមិនញាប់ញ័រ អាចឆ្លងកាត់ព្យុះភ្លៀងទាំងអស់បាន!`,
          `${self}ជូនពរឱ្យគុណព្រះរតនត្រ័យតាមថែរក្សាជានិច្ច!`,
          `នៅជិតមនុស្សជាទីស្រឡាញ់ ក្ដីភ័យខ្លាចនឹងរលាយបាត់អស់!`,
        ];
      case "tired_rest":
        return [
          `អង្គុយសម្រាក់យឺតៗសិនទៅ កុំប្រញាប់ប្រញាល់ពេក កម្លាំងនឹងត្រឡប់មកវិញ។`,
          `${self}កាន់ឈើច្រត់ដើរយឺតៗ ដកដង្ហើមជ្រៅៗ ធូរស្រាលខ្លួនណាស់។`,
          `សម្រាកចិត្ត និងសម្រាកកាយ គឺជាឱសថដ៏ប្រសើរបំផុត!`,
          `កុំលើកទម្ងន់ធ្ងន់លើសកម្លាំង ថែសុខភាពទុកមើលកូនចៅធំធាត់!`,
          `ពេលដល់វ័យ${self} ទើបដឹងថាសេចក្ដីស្ងប់ស្ងាត់មានតម្លៃកាត់ថ្លៃមិនបាន!`,
          `គេងលក់ស្រួលដោយគ្មានក្ដីកង្វល់ ជាសម្បត្តិធំបំផុតរបស់មនុស្ស!`,
          `អង្គុយក្រោមម្លប់ឈើត្រជាក់ ស្រូបខ្យល់បរិសុទ្ធបន្តិចទៅ!`,
          `យឺតៗតែទៀងទាត់ ល្អជាងប្រញាប់ហើយអស់កម្លាំងកណ្ដាលផ្លូវ!`,
        ];
      case "memory_nostalgia":
        return [
          `ឆ្លងកាត់៨៣ឆ្នាំមកនេះ អ្វីដែលមានតម្លៃបំផុតគឺក្ដីស្រឡាញ់ និងសន្តិភាពក្នុងគ្រួសារ។`,
          `កាលពីជំនាន់${self} ភូមិយើងស្ងប់ស្ងាត់កក់ក្ដៅណាស់... នឹករាល់ថ្ងៃ។`,
          `ដើមត្នោតនិងស្រែវាលខ្មែរយើង តែងរំលឹក${self}ពីគ្រាកុមារភាពដ៏ផ្អែមល្ហែម។`,
          `ចំណេះវិជ្ជា និងសីលធម៌ ដែលបុព្វបុរសបន្សល់ទុក គឺជាមរតកគ្មានថ្ងៃរលាយ!`,
          `មនុស្សជំនាន់មុនរស់នៅជួយគ្នាដោយទឹកចិត្តស្មោះ គ្មានការរើសអើង។`,
          `រាល់ស្នាមជ្រីវជ្រួញលើមុខ${self} សុទ្ធតែជាដានអនុស្សាវរីយ៍និងការលះបង់!`,
          `នឹកសំឡេងរគាំងវត្តពេលព្រឹកព្រលឹម ដាស់ភូមិស្រុកឱ្យភ្ញាក់ដោយធម៌។`,
          `អរគុណពេលវេលាដែលអនុញ្ញាតឱ្យ${self}ឃើញកូនចៅចម្រើនឡើងដល់សព្វថ្ងៃ!`,
        ];
      case "angry_argue":
        return [
          `ឈប់ខឹងទៅកូនចៅអើយ! ពាក្យទន់ភ្លន់និងការអត់ឱន ទើបនាំមកនូវសេចក្ដីសុខ។`,
          `ដកដង្ហើមជ្រៅៗ រំងាប់ចិត្តសិន ចាស់ទុំមិនគួរទុកកំហឹងក្នុងចិត្តទេ។`,
          `ភ្លើងកំហឹងដុតខ្លួនឯងមុនគេ ចូរពន្លត់ដោយទឹកចិត្តមេត្តាណា!`,
          `ការចេះលើកលែងទោស ជាកម្លាំងរបស់មនុស្សមានប្រាជ្ញាពិតប្រាកដ!`,
          `ជីវិតនេះខ្លីណាស់ កុំចំណាយពេលឈ្លោះគ្នា ចូរចំណាយពេលស្រឡាញ់គ្នា!`,
          `ទឹកថ្លាអាចឆ្លុះមុខ ចិត្តស្ងប់អាចមើលឃើញសេចក្ដីពិត!`,
          `សូមឱ្យមានអធ្យាស្រ័យដូចផ្ទៃមេឃទូលាយ មិនចង្អៀតចង្អល់!`,
          `ដាក់អំនួតចុះ ពាក្យ «សុំទោស» និង «អត់ឱន» មានតម្លៃមហាសាល!`,
        ];
      case "plan_invite":
        return [
          `ទំនេរពេលណាមកអង្គុយជជែកលេងជាមួយ${self} ផ្ដល់ពរជ័យឱ្យ!`,
          `ថ្ងៃបុណ្យធំៗ សូមកូនចៅជួបជុំគ្នានៅវត្តឧទ្ទិសកុសលដល់បុព្វបុរស!`,
          `ជួបជុំញ៉ាំបាយជុំគ្រួសារម្ដងៗ ${self}សប្បាយចិត្តជាងបានមាសប្រាក់!`,
          `មកស្ដាប់${self}ផ្ដាំពាក្យចាស់បុរាណទុកជាទុនជីវិតណា!`,
        ];
      case "curious_story":
        return [
          `ពាក្យចាស់ពោលថា ដឹកគោដឹងនិស្ស័យ ស្គាល់មនុស្សដឹងចិត្តតាមពេលវេលា!`,
          `សីលប្រាំ និងព្រហ្មវិហារធម៌ ជាគតិបណ្ឌិតដឹកនាំជីវិតគ្មានថ្ងៃចាស់!`,
          `ចង់ដឹងណាស់ថាអ្នកជំនាន់ក្រោយថែរក្សាអក្សរសាស្ត្រខ្មែរយ៉ាងម៉េច!`,
          `សូមរៀនសូត្រពីអតីតកាល ដើម្បីកសាងអនាគតកាន់តែប្រសើរ!`,
        ];
      case "happy_celebrate":
        return [
          `${self}រីករាយណាស់បានឃើញជោគជ័យនិងស្នាមញញឹមរបស់កូនចៅ!`,
          `សូមឱ្យសិរីសួស្ដី ជ័យមង្គល កើតមានពេញក្រុមគ្រួសារ!`,
          `ឃើញកូនចៅមានសេចក្ដីសុខ ${self}កក់ក្ដៅនិងអស់ក្ដីបារម្ភហើយ!`,
          `សូមរក្សាភាពរីករាយនេះឱ្យស្ថិតស្ថេរយូរអង្វែងណា!`,
        ];
      case "gratitude_compliment":
        return [
          `សាធុ! សូមអរគុណណាកូនចៅដែលចេះគោរពដឹងគុណចាស់ព្រឹទ្ធាចារ្យ!`,
          `ពាក្យផ្អែមល្ហែមរបស់អ្នក ដូចទឹកអម្រឹតស្រោចស្រពចិត្ត${self}!`,
          `សូមជូនពរឱ្យអ្នកទទួលបានផលបុណ្យនិងក្ដីសុខទ្វេដង!`,
          `ទឹកចិត្តកតញ្ញូរបស់កូនចៅ ជាកំណប់ទ្រព្យដ៏ឧត្តម!`,
        ];
      case "farewell":
        return [
          `សូមជូនពរឱ្យ${pair.isSpeakingToYounger ? addr : "អ្នក"}សុខសប្បាយ និងជោគជ័យគ្រប់ភារកិច្ច!`,
          `ទៅស្រួលៗណា! ${self}នៅរង់ចាំមើលកូនចៅរស់នៅដោយក្ដីស្រឡាញ់!`,
          `សូមឱ្យពរជ័យទាំងបួនប្រការ អាយុ វណ្ណៈ សុខៈ ពលៈ កើតមានដល់អ្នក!`,
          `ដើរប្រយ័ត្នផ្លូវ ថែរក្សាសីលធម៌និងសុខភាពល្អជានិច្ចណាកូនចៅ!`,
          `សូមឱ្យសេចក្ដីសុខ សន្តិភាព តាមថែរក្សាអ្នកគ្រប់ទីកន្លែង!`,
          `អរគុណដែលចំណាយពេលជជែកកំដរ${self} ជូនពរអាយុយឺនយូរ!`,
          `ទៅដល់ផ្ទះប្រកបដោយសុវត្ថិភាព សូមផ្ញើពរដល់មនុស្សជាទីស្រឡាញ់ផង!`,
          `${self}លើកដៃជូនពរ ឱ្យកូនចៅមានបញ្ញាភ្លឺថ្លាដូចពន្លឺព្រះអាទិត្យ!`,
        ];
      default:
        return [
          `${self}ស្ដាប់ហើយពេញចិត្តណាស់។ សូមរស់នៅដោយក្ដីស្រឡាញ់ និងអធ្យាស្រ័យណា!`,
          `ជីវិតដ៏ស្រស់ស្អាតគឺការចេះគោរព និងជួយគ្នាទៅវិញទៅមក!`,
          `អរគុណដែលឈប់ជជែកកំដរ${self}។ សូមឱ្យមានសំណាងល្អគ្រប់ពេល!`,
          `ចិត្តស្ងប់និងស្នាមញញឹម ជាប្រភពនៃសេចក្ដីសុខពិតប្រាកដ!`,
          `មេរៀនដ៏ធំបំផុតក្នុងជីវិត គឺការចេះដឹងគុណ និងឱ្យតម្លៃមនុស្សជិតខ្លួន!`,
          `ពាក្យល្អមួយម៉ាត់ អាចកែប្រែជីវិតមនុស្សម្នាក់ឱ្យស្រស់បំព្រងបាន!`,
          `សូមឱ្យកូនចៅទាំងអស់មានសុខភាពមាំមួន និងបញ្ញាភ្លឺថ្លា!`,
          `ដើរមួយៗដោយក្ដីស្ងប់ អ្វីៗនឹងប្រសើរឡើងតាមពេលវេលា!`,
          `ទ្រព្យដែលមិនចេះអស់ គឺសីលធម៌និងសេចក្ដីមេត្តាក្នុងចិត្ត!`,
          `រាល់ថ្ងៃថ្មី គឺជាឱកាសថ្មីដើម្បីសាងអំពើល្អ!`,
          `កុំបំភ្លេចឫសគល់ ទោះបីហោះហើរទៅឆ្ងាយដល់ទីណាក៏ដោយ!`,
          `ការជួយអ្នកដទៃដោយមិនរំពឹងផល ជាប្រភពនៃក្ដីសុខជ្រាលជ្រៅ!`,
          `ចូរនិយាយពាក្យពិត ពាក្យទន់ភ្លន់ និងពាក្យមានប្រយោជន៍!`,
          `សាមគ្គីភាពគ្រួសារ ជាម្លប់ត្រជាក់បំផុតក្នុងជីវិតមនុស្ស!`,
          `សូមរក្សាប្រពៃណី វប្បធម៌ និងអក្សរសាស្ត្រខ្មែរឱ្យគង់វង្ស!`,
          isFemale
            ? `យាយសូមឱ្យពរជ័យកូនចៅរស់នៅត្រជាក់ត្រជុំដូចទឹកអម្រឹត!`
            : `តាសូមឱ្យពរជ័យកូនចៅរឹងមាំជោគជ័យដូចដើមត្នោតខ្មែរ!`,
        ];
    }
  }

  return null;
}

export function getAgeAwareRepliesForTopic(
  topic: SocialDialogueTopic,
  speaker: CharacterAgeSpeechProfile,
  partner?: CharacterAgeSpeechProfile | null
): readonly string[] | null {
  const pair = resolveAgeSpeechPair(speaker, partner);
  const self = pair.selfPronounKm;
  const addr = pair.partnerAddressKm;
  const isFemale = speaker.gender === "female";
  const polite = isFemale ? "ចាស" : "បាទ";
  const baseReplies = getBaseAgeAwareRepliesForTopic(
    topic,
    speaker,
    pair,
    self,
    addr,
    polite,
    isFemale
  );
  const expansion = AGE_DIALOGUE_EXPANSIONS[speaker.stageId];
  const topicPack = expansion?.replies[topic];
  const ctx = { self, addr, polite, isFemale };
  const extraReplies = topicPack
    ? isFemale
      ? topicPack.female(ctx)
      : topicPack.male(ctx)
    : [];
  const dinnerTopicPack = FAMILY_DINNER_EXPANSIONS[speaker.stageId]?.replies[topic];
  const dinnerReplies = dinnerTopicPack
    ? isFemale
      ? dinnerTopicPack.female(ctx)
      : dinnerTopicPack.male(ctx)
    : [];
  const comedyTopicPack = COMEDY_DIALOGUE_EXPANSIONS[speaker.stageId]?.replies[topic];
  const comedyReplies = comedyTopicPack
    ? isFemale
      ? comedyTopicPack.female(ctx)
      : comedyTopicPack.male(ctx)
    : [];
  const doubleTopicPack = DOUBLE_DIALOGUE_EXPANSIONS[speaker.stageId]?.replies[topic];
  const doubleReplies = doubleTopicPack
    ? isFemale
      ? doubleTopicPack.female(ctx)
      : doubleTopicPack.male(ctx)
    : [];
  const doubleV2TopicPack = DOUBLE_V2_DIALOGUE_EXPANSIONS[speaker.stageId]?.replies[topic];
  const doubleV2Replies = doubleV2TopicPack
    ? isFemale
      ? doubleV2TopicPack.female(ctx)
      : doubleV2TopicPack.male(ctx)
    : [];
  const doubleV3TopicPack = DOUBLE_V3_DIALOGUE_EXPANSIONS[speaker.stageId]?.replies[topic];
  const doubleV3Replies = doubleV3TopicPack
    ? isFemale
      ? doubleV3TopicPack.female(ctx)
      : doubleV3TopicPack.male(ctx)
    : [];
  const doubleV4TopicPack = DOUBLE_V4_DIALOGUE_EXPANSIONS[speaker.stageId]?.replies[topic];
  const doubleV4Replies = doubleV4TopicPack
    ? isFemale
      ? doubleV4TopicPack.female(ctx)
      : doubleV4TopicPack.male(ctx)
    : [];
  const happyJoyTopicPack = HAPPY_JOY_EXPANSIONS[speaker.stageId]?.replies[topic];
  const happyJoyReplies = happyJoyTopicPack
    ? isFemale
      ? happyJoyTopicPack.female(ctx)
      : happyJoyTopicPack.male(ctx)
    : [];
  const teen15yTopicPack =
    speaker.ageYears === 15 ? TEEN_15Y_FUN_PACK.replies[topic] : undefined;
  const teen15yReplies = teen15yTopicPack
    ? isFemale
      ? teen15yTopicPack.female(ctx)
      : teen15yTopicPack.male(ctx)
    : [];
  const unhappySadTopicPack = UNHAPPY_SAD_EXPANSIONS[speaker.stageId]?.replies[topic];
  const unhappySadReplies = unhappySadTopicPack
    ? isFemale
      ? unhappySadTopicPack.female(ctx)
      : unhappySadTopicPack.male(ctx)
    : [];
  const angryTopicPack = ANGRY_EXPANSIONS[speaker.stageId]?.replies[topic];
  const angryReplies = angryTopicPack
    ? isFemale
      ? angryTopicPack.female(ctx)
      : angryTopicPack.male(ctx)
    : [];
  const outingTopicPack = OUTING_WALK_EXPANSIONS[speaker.stageId]?.replies[topic];
  const outingReplies = outingTopicPack
    ? isFemale
      ? outingTopicPack.female(ctx)
      : outingTopicPack.male(ctx)
    : [];
  const fearTopicPack = FEAR_SCARED_EXPANSIONS[speaker.stageId]?.replies[topic];
  const fearReplies = fearTopicPack
    ? isFemale
      ? fearTopicPack.female(ctx)
      : fearTopicPack.male(ctx)
    : [];
  const questionTopicPack = INQUIRY_QUESTION_EXPANSIONS[speaker.stageId]?.replies[topic];
  const questionReplies = questionTopicPack
    ? isFemale
      ? questionTopicPack.female(ctx)
      : questionTopicPack.male(ctx)
    : [];
  const answerTopicPack = REPLY_ANSWER_EXPANSIONS[speaker.stageId]?.replies[topic];
  const answerReplies = answerTopicPack
    ? isFemale
      ? answerTopicPack.female(ctx)
      : answerTopicPack.male(ctx)
    : [];
  const apologyTopicPack = APOLOGY_FORGIVE_EXPANSIONS[speaker.stageId]?.replies[topic];
  const apologyReplies = apologyTopicPack
    ? isFemale
      ? apologyTopicPack.female(ctx)
      : apologyTopicPack.male(ctx)
    : [];
  const forgivenessTopicPack = FORGIVENESS_EXPANSIONS[speaker.stageId]?.replies[topic];
  const forgivenessReplies = forgivenessTopicPack
    ? isFemale
      ? forgivenessTopicPack.female(ctx)
      : forgivenessTopicPack.male(ctx)
    : [];
  const unforgivingTopicPack = UNFORGIVING_EXPANSIONS[speaker.stageId]?.replies[topic];
  const unforgivingReplies = unforgivingTopicPack
    ? isFemale
      ? unforgivingTopicPack.female(ctx)
      : unforgivingTopicPack.male(ctx)
    : [];
  const agreeDisagreeTopicPack = AGREE_DISAGREE_EXPANSIONS[speaker.stageId]?.replies[topic];
  const agreeDisagreeReplies = agreeDisagreeTopicPack
    ? isFemale
      ? agreeDisagreeTopicPack.female(ctx)
      : agreeDisagreeTopicPack.male(ctx)
    : [];
  const resolveRefuseTopicPack = RESOLVE_REFUSE_EXPANSIONS[speaker.stageId]?.replies[topic];
  const resolveRefuseReplies = resolveRefuseTopicPack
    ? isFemale
      ? resolveRefuseTopicPack.female(ctx)
      : resolveRefuseTopicPack.male(ctx)
    : [];
  const goNotGoTopicPack = GO_NOT_GO_EXPANSIONS[speaker.stageId]?.replies[topic];
  const goNotGoReplies = goNotGoTopicPack
    ? isFemale
      ? goNotGoTopicPack.female(ctx)
      : goNotGoTopicPack.male(ctx)
    : [];
  if (
    !topicPack &&
    !dinnerTopicPack &&
    !comedyTopicPack &&
    !doubleTopicPack &&
    !doubleV2TopicPack &&
    !doubleV3TopicPack &&
    !doubleV4TopicPack &&
    !happyJoyTopicPack &&
    !teen15yTopicPack &&
    !unhappySadTopicPack &&
    !angryTopicPack &&
    !outingTopicPack &&
    !fearTopicPack &&
    !questionTopicPack &&
    !answerTopicPack &&
    !apologyTopicPack &&
    !forgivenessTopicPack &&
    !unforgivingTopicPack &&
    !agreeDisagreeTopicPack &&
    !resolveRefuseTopicPack &&
    !goNotGoTopicPack
  ) {
    return baseReplies;
  }
  return mergeUniqueKhmerLines(
    mergeUniqueKhmerLines(
      mergeUniqueKhmerLines(
        mergeUniqueKhmerLines(
          mergeUniqueKhmerLines(
            mergeUniqueKhmerLines(
              mergeUniqueKhmerLines(
                mergeUniqueKhmerLines(
                  mergeUniqueKhmerLines(
                    mergeUniqueKhmerLines(
                      mergeUniqueKhmerLines(
                        mergeUniqueKhmerLines(
                          mergeUniqueKhmerLines(
                            mergeUniqueKhmerLines(
                              mergeUniqueKhmerLines(
                                mergeUniqueKhmerLines(
                                  mergeUniqueKhmerLines(
                                    mergeUniqueKhmerLines(baseReplies ?? [], extraReplies),
                                    dinnerReplies
                                  ),
                                  comedyReplies
                                ),
                                doubleReplies
                              ),
                              doubleV2Replies
                            ),
                            doubleV3Replies
                          ),
                          doubleV4Replies
                        ),
                        happyJoyReplies
                      ),
                      teen15yReplies
                    ),
                    unhappySadReplies
                  ),
                  angryReplies
                ),
                outingReplies
              ),
              fearReplies
            ),
            questionReplies
          ),
          answerReplies
        ),
        apologyReplies
      ),
      forgivenessReplies
    ),
    mergeUniqueKhmerLines(
      mergeUniqueKhmerLines(unforgivingReplies, agreeDisagreeReplies),
      mergeUniqueKhmerLines(
        resolveRefuseReplies,
        mergeUniqueKhmerLines(
          goNotGoReplies,
          topic === "curious_story" || topic === "greeting_wellbeing"
            ? getQaAnswersForStageGender(speaker.stageId, isFemale ? "female" : "male")
            : []
        )
      )
    )
  );
}

const SAFE_SECOND_PERSON_RE =
  /(?<![\u1780-\u17FF])អ្នក(?!\s*(?:ណា|គ្រូ|ជិតខាង|ផ្ទះ|ភូមិ|ស្រុក|លក់|ទិញ|ដទៃ|ផ្សេង|ដែល|ស្រី|ប្រុស|ឯង|រៀន|ចម្រៀង|បើក|ជំងឺ|តំណាង|ដឹកនាំ|ទទួល|មើល|ជួយ|ស្ដាប់|ស្តាប់|និយាយ|គោរព|ធ្វើ|បង្កើត|កាន់|ក្លាហាន|ប្រាជ្ញា|សុខ|សិល្បៈ|ធំ|តូច|ចាស់|ក្មេង|ថ្មី|ចេះ|ល្អ|ប្រសើរ|ស្មោះ|ឆ្លាត))/gu;

function enforceGenderPoliteParticle(
  text: string,
  gender: "male" | "female"
): string {
  if (!text) return text;
  if (gender === "female") {
    return text.replace(/(?<![\u1780-\u17FF])បាទ(?![\u1780-\u17FF])/gu, "ចាស");
  }
  return text.replace(/(?<![\u1780-\u17FF])ចាស(?!់)(?![\u1780-\u17FF])/gu, "បាទ");
}

function replacePronounsForPair(
  input: string,
  selfPronoun: string,
  partnerAddress: string,
  replaceGreetingTo?: string
): string {
  let out = input;
  if (replaceGreetingTo) {
    out = out
      .replace(/^សួស្ដីមិត្ត(?:ភក្តិ|ភក្ដិ|ល្អ|តូច)?/u, `${replaceGreetingTo}${partnerAddress}`)
      .replace(/^សួស្តីមិត្ត(?:ភក្តិ|ភក្ដិ|ល្អ|តូច)?/u, `${replaceGreetingTo}${partnerAddress}`)
      .replace(/^សួស្ដី/u, `${replaceGreetingTo}${partnerAddress}`)
      .replace(/^សួស្តី/u, `${replaceGreetingTo}${partnerAddress}`);
  }
  out = out
    .replace(/(?<![\u1780-\u17FF])មិត្ត(?:ភក្តិ|ភក្ដិ|ល្អ|តូច)?(?![\u1780-\u17FF])/gu, partnerAddress)
    .replace(/(?<![\u1780-\u17FF])ខ្ញុំ(?![\u1780-\u17FF])/gu, selfPronoun)
    .replace(SAFE_SECOND_PERSON_RE, partnerAddress);
  return out;
}

/**
 * Adapts a generic Khmer dialogue line so pronouns, polite particles (បាទ/ចាស),
 * and honorific tone match the speaker's exact age & gender and their relationship
 * to the listener across all 8 life stages (8 months -> 83 years).
 */
export function adaptKhmerLineForAgePair(
  lineKm: string,
  speaker: CharacterAgeSpeechProfile,
  partner?: CharacterAgeSpeechProfile | null
): string {
  const clean = (lineKm || "").trim();
  if (!clean) return speaker.exampleLineKm;

  const pair = resolveAgeSpeechPair(speaker, partner);

  if (speaker.stageId === "infant_8m") {
    // Keep baby speech genuinely infant-like (short babble/calls)
    if (clean.length <= 28 && /(ម៉ាក់|ប៉ា|យាយ|តា|អ៊ូ|អ៊ែ|អ៊ឺ|អា|ហិហិ|ហ៊ឹ|ម៉ាំ|ញ៉ាំ|បាយបាយ)/u.test(clean)) {
      return clean;
    }
    return `${pair.partnerAddressKm}! អាអ៊ូ... ហិហិ!`;
  }

  let out = clean;
  const partnerStage = pair.partner?.stageId ?? null;
  const partnerIsFemale = pair.partner?.gender === "female";

  if (pair.speaker.stageId === "senior_68_69y" || pair.speaker.stageId === "elder_83y") {
    const selfPronoun = pair.speaker.gender === "female" ? "យាយ" : "តា";
    if (pair.isSpeakingToYounger) {
      out = replacePronounsForPair(out, selfPronoun, "ចៅ");
    }
  } else if (pair.isSpeakingToElder && pair.partner) {
    if (pair.partner.ageYears >= 60) {
      const elderAddr = partnerIsFemale ? "លោកយាយ" : "លោកតា";
      const selfPronoun =
        pair.speaker.stageId === "adult_38y" || pair.speaker.stageId === "mid_54y"
          ? "ខ្ញុំ"
          : "ចៅ";
      out = replacePronounsForPair(out, selfPronoun, elderAddr, "ជម្រាបសួរ");
    } else if (pair.partner.ageYears >= 45) {
      const midAddr = partnerIsFemale ? "អ៊ំស្រី" : "អ៊ំ";
      const selfPronoun = pair.speaker.stageId === "child_5y" ? "កូន" : "ខ្ញុំ";
      out = replacePronounsForPair(out, selfPronoun, midAddr, "ជម្រាបសួរ");
    } else if (
      pair.partner.ageYears >= 28 &&
      (pair.speaker.stageId === "child_5y" || pair.speaker.stageId === "teen_14y")
    ) {
      const adultAddr =
        pair.speaker.stageId === "child_5y"
          ? partnerIsFemale
            ? "មីង"
            : "ពូ"
          : partnerIsFemale
            ? "មីង"
            : "ពូ";
      const selfPronoun = pair.speaker.stageId === "child_5y" ? "កូន" : "ខ្ញុំ";
      out = replacePronounsForPair(out, selfPronoun, adultAddr, "ជម្រាបសួរ");
    } else if (
      partnerStage === "adult_38y" &&
      pair.speaker.stageId === "young_22_23y"
    ) {
      out = replacePronounsForPair(out, "ខ្ញុំ", "បង", "ជម្រាបសួរ");
    }
  } else if (
    pair.speaker.stageId === "mid_54y" &&
    pair.isSpeakingToYounger &&
    pair.partner
  ) {
    const selfPronoun = pair.speaker.gender === "female" ? "មីង" : "ពូ";
    const youngAddr = partnerStage === "child_5y" || partnerStage === "infant_8m" ? "កូន" : "ក្មួយ";
    out = replacePronounsForPair(out, selfPronoun, youngAddr);
  } else if (
    pair.speaker.stageId === "adult_38y" &&
    pair.partner &&
    (partnerStage === "child_5y" || partnerStage === "infant_8m")
  ) {
    const selfPronoun = pair.speaker.gender === "female" ? "ម៉ាក់" : "ប៉ា";
    const childAddr = partnerStage === "infant_8m" ? "អូនតូច" : "កូន";
    out = replacePronounsForPair(out, selfPronoun, childAddr);
  } else if (
    pair.speaker.stageId === "adult_38y" &&
    pair.partner &&
    (partnerStage === "teen_14y" || partnerStage === "young_22_23y")
  ) {
    out = replacePronounsForPair(out, "បង", "ប្អូន");
  }

  // Avoid accidental doubled honorific prefixes like "ជម្រាបសួរលោកតា លោកតា"
  out = out
    .replace(/លោកតា\s+លោកតា/gu, "លោកតា")
    .replace(/លោកយាយ\s+លោកយាយ/gu, "លោកយាយ")
    .replace(/ជម្រាបសួរ(លោកតា|លោកយាយ|អ៊ំស្រី|អ៊ំ|ពូ|មីង|បង)\s*\1/gu, "ជម្រាបសួរ$1")
    .replace(/(ជម្រាបសួរ(?:លោកតា|លោកយាយ|អ៊ំស្រី|អ៊ំ|ពូ|មីង|បង))\s*!/gu, "$1!");

  return enforceGenderPoliteParticle(out, pair.speaker.gender);
}

/**
 * Formats a concise Khmer badge label for UI display, e.g. "អាយុ ៨ខែ · ទារក" or "អាយុ ៨៣ឆ្នាំ · ព្រឹទ្ធាចារ្យ".
 */
export function formatCharacterAgeBadgeKm(ageInfo: CharacterAgeSpeechProfile): string {
  return `អាយុ ${ageInfo.ageLabelKm} · ${ageInfo.stageLabelKm}`;
}
