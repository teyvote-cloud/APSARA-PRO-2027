import type { DollEmotion } from "./emotionCatalog.ts";
import {
  resolveAgeSpeechPair,
  type CharacterAgeSpeechProfile,
} from "./story3dAgeDialogue.ts";

export type QaTopicId =
  | "greeting_wellbeing"
  | "weather_scenery"
  | "food_drink"
  | "vehicles_travel"
  | "animals_nature"
  | "sad_comfort"
  | "tired_rest"
  | "fear_protect"
  | "angry_argue"
  | "happy_celebrate"
  | "memory_nostalgia"
  | "gratitude_compliment"
  | "plan_invite"
  | "curious_story"
  | "farewell";

export interface SemanticQaMatch {
  textKm: string;
  topic: QaTopicId;
  replyEmotion: DollEmotion;
}

interface QaContext {
  self: string;
  addr: string;
  polite: string;
  isFemale: boolean;
  isGrand: boolean;
  isChild: boolean;
  isToElder: boolean;
}

interface SemanticQaRule {
  id: string;
  match: RegExp;
  topic: QaTopicId;
  replyEmotion: DollEmotion;
  buildReplies: (ctx: QaContext) => readonly string[];
}

const QUESTION_MARK_RE = /[?？]/u;
const KHMER_QUESTION_RE =
  /(?:តើ|មែនទេ|មែនអត់|ឬនៅ|ឬទេ|ឬអត់|យ៉ាងម៉េច|យ៉ាងណា|ហេតុអី|ហេតុអ្វី|អ្នកណា|ពេលណា|ប៉ុន្មាន|អ្វីខ្លះ|អីខ្លះ|អ្វីដែរ|អីដែរ|ឯណា|នៅណា|ទៅណា|មកពីណា|ជាងគេ|ឬ\s*[\u1780-\u17FF]+.*(?:ជាង|ដែរ|ទៅ|អត់|ទេ|\?)|(?:\S\s*)?(?:ទេ|អត់|អត់ទេ|ឬ)\s*[!។…]*$)/u;

/**
 * Accurately detects whether a Khmer utterance is asking a question
 * (yes/no, either/or choice, what/where/when/why/how, or explicit question mark).
 */
export function isKhmerQuestionLine(rawLineKm: string): boolean {
  const clean = (rawLineKm || "").trim();
  if (!clean) return false;
  if (QUESTION_MARK_RE.test(clean)) return true;
  if (KHMER_QUESTION_RE.test(clean)) return true;
  if (/(?:មួយណា|ពីណា|ដល់ណា|ដូចណា|ណាដែរ|អ្វី|អី)\s*(?:ដែរ|ទេ|អត់)?[!។…]*$/u.test(clean)) {
    return true;
  }
  return false;
}

function buildQaContext(
  speakerAge?: CharacterAgeSpeechProfile | null,
  partnerAge?: CharacterAgeSpeechProfile | null
): QaContext {
  if (speakerAge) {
    const pair = resolveAgeSpeechPair(speakerAge, partnerAge ?? null);
    const isFemale = speakerAge.gender === "female";
    const isGrand =
      speakerAge.stageId === "senior_68_69y" || speakerAge.stageId === "elder_83y";
    const isChild = speakerAge.stageId === "child_5y";
    return {
      self: pair.selfPronounKm,
      addr: pair.partnerAddressKm,
      polite: isFemale ? "ចាស" : "បាទ",
      isFemale,
      isGrand,
      isChild,
      isToElder: pair.isSpeakingToElder,
    };
  }
  return {
    self: "ខ្ញុំ",
    addr: "អ្នក",
    polite: "បាទ",
    isFemale: false,
    isGrand: false,
    isChild: false,
    isToElder: false,
  };
}

/**
 * High-precision semantic question-and-answer rules covering everyday Khmer
 * choice questions, preferences, habits, feelings, food, family, village life,
 * and traditional games so characters always give a direct, meaningful answer.
 */
const SEMANTIC_QA_RULES: readonly SemanticQaRule[] = [
  {
    id: "infant_babble_call",
    match: /^(?:អ៊ែ|អា|អ៊ឺ|ហ៊ឹ)[.…\s]+(?:អ៊ឺ|ប៉ា|ម៉ាក់|អ៊ែ)[?？!]*$/u,
    topic: "greeting_wellbeing",
    replyEmotion: "loving_affectionate",
    buildReplies: (c) => [
      `នៅហ្នឹងហើយ${c.addr}! មកឱប${c.self}តិចមក ចង់ញ៉ាំម៉ាំអត់?`,
      `ហិហិ! ${c.self}នៅជិត${c.addr}តើ! តោះលេងជាមួយគ្នាណា៎!`,
    ],
  },
  {
    id: "clouds_dont_fall",
    match: /ពពក.*(?:មិនធ្លាក់|ធ្លាក់|អណ្ដែត|លើក្បាល)/u,
    topic: "weather_scenery",
    replyEmotion: "loving_affectionate",
    buildReplies: (c) => [
      `ព្រោះពពកស្រាលជាងខ្យល់តើ! មើលទៅ ដូចស្ករសំឡីអញ្ចឹង។`,
      `${c.polite} ព្រោះពពកផ្សំពីតំណក់ទឹកតូចៗស្រាលជាងខ្យល់ ទើបអណ្ដែតលើមេឃបានណា៎${c.addr}!`,
      `ព្រោះខ្យល់ជួយទ្រពពកទុកតើ! មើលទៅទន់ៗដូចសំឡីស្ករអ៊ីចឹង។`,
    ],
  },
  {
    id: "homework_progress",
    match: /កិច្ចការផ្ទះ|តែងសេចក្តី|គណិតវិទ្យា/u,
    topic: "curious_story",
    replyEmotion: "calm_peaceful",
    buildReplies: (c) => [
      `ធ្វើរួចតែគណិតវិទ្យាទេ នៅសល់តែតែងសេចក្តីមួយទៀត។ ជួយគិតគំនិតផង!`,
      `${c.self}ធ្វើបានពាក់កណ្ដាលហើយ នៅសល់លំហាត់គណិតវិទ្យាបន្តិចទៀត។ ចុះឯងវិញ?`,
      `មិនទាន់រួចអស់ទេ តោះយកសៀវភៅមកជួយគ្នាធ្វើឱ្យឆាប់ចប់ណា៎!`,
    ],
  },
  {
    id: "boba_vs_workout",
    match: /(?:តែគុជ.*ហាត់ប្រាណ|ហាត់ប្រាណ.*តែគុជ)/u,
    topic: "plan_invite",
    replyEmotion: "playful_amused",
    buildReplies: (c) => [
      `ហាត់ប្រាណសិនទៅ ទើបញ៉ាំតែគុជដោយមិនបាច់បារម្ភរឿងឡើងទម្ងន់!`,
      `ទៅហាត់ប្រាណមុនល្អជាង ហាត់ចប់បែកញើសរួចផឹកតែគុជផ្អែមតិច ដឹងតែត្រូវម៉ាច់!`,
      `យល់ព្រម! ហាត់ប្រាណកន្លះម៉ោងសិន ចាំបបួលគ្នាទៅញ៉ាំតែគុជណា៎!`,
    ],
  },
  {
    id: "group_report_sent",
    match: /របាយការណ៍ក្រុម|ផ្ញើរបាយការណ៍|ជិតដល់ម៉ោង/u,
    topic: "curious_story",
    replyEmotion: "reassuring_soothing",
    buildReplies: (c) => [
      `ផ្ញើរួចហើយ ទើបតែទទួលបានសារបញ្ជាក់ថាបានទទួលត្រឹមត្រូវ។`,
      `${c.polite} ${c.self}ផ្ញើទៅអាចារ្យរួចរាល់ហើយមុនម៉ោងកំណត់ កុំបារម្ភអីណា៎!`,
      `ទើបផ្ញើចេញអម្បាញ់មិញហ្នឹងហើយ ចាំពិនិត្យសារបញ្ជាក់បន្តិចទៀត!`,
    ],
  },
  {
    id: "house_vs_land_money",
    match: /(?:ជួសជុលផ្ទះ.*ដី|បង់រំលស់ដី|ទុកលុយ.*ជួសជុលផ្ទះ)/u,
    topic: "plan_invite",
    replyEmotion: "calm_peaceful",
    buildReplies: (c) => [
      `បង់ដីមុនសិនទៅ ចំណែកដំបូលផ្ទះដែលលេចតិចតួច ចាំហៅជាងមកប៉ះបណ្តោះអាសន្ន។`,
      `យើងបង់រំលស់ដីឱ្យទាន់កាលកំណត់មុន ហើយដំបូលផ្ទះចាំជួសជុលបន្តិចម្ដងៗកុំឱ្យខាតបង់ណា៎!`,
      `គិតទៅបង់ដីសំខាន់ជាង ខែក្រោយសល់លុយចាំជួសជុលផ្ទះឱ្យស្រួលបួលតែម្ដង។`,
    ],
  },
  {
    id: "market_sour_soup_mid",
    match: /ទៅផ្សារ.*បន្លែ.*ស្លម្ជូរគ្រឿង|ទិញបន្លែស្រស់ៗ/u,
    topic: "food_drink",
    replyEmotion: "loving_affectionate",
    buildReplies: (c) => [
      `ទៅតើអូន! ចាំបងជួយកាន់កន្ត្រក ហើយទិញផ្លែឈើទុំផ្ញើកូនៗផងណា៎។`,
      `ទៅតើ! ល្ងាចនេះបានសម្លម្ជូរគ្រឿងក្ដៅៗ ដឹងតែត្រូវមាត់គ្រប់គ្នាហើយ!`,
    ],
  },
  {
    id: "go_to_pagoda_offering",
    match: /(?:ទៅវត្ត.*ចង្ហាន់|រៀបចំចង្ហាន់|ព្រឹកនេះទៅវត្ត)/u,
    topic: "plan_invite",
    replyEmotion: "calm_peaceful",
    buildReplies: (c) => [
      `ទៅតើអូន ចាំបងពាក់ស្បែកជើងមួយភ្លែត ហើយយើងចេញដំណើរ។`,
      `${c.polite} ទៅតើ! អរគុណដែលជួយរៀបចំចង្ហាន់ទុករួចជាស្រេច ចេញទៅយឺតៗណា៎!`,
      `ល្អណាស់ ព្រឹកនេះទៅវត្តធ្វើបុណ្យជុំគ្នា ធ្វើឱ្យចិត្តស្ងប់ស្រួលណាស់!`,
    ],
  },
  {
    id: "grandchildren_rice_pots",
    match: /(?:ដាំបាយ.*កំប៉ុង|ចៅៗមកលេង.*បាយ)/u,
    topic: "food_drink",
    replyEmotion: "loving_affectionate",
    buildReplies: (c) => [
      `តាវា! ដាំថែមពីរកំប៉ុងទៀតទៅ ហើយធ្វើសម្លម្ជូរគ្រឿងមួយឆ្នាំងធំ ទើបគ្រប់គ្នា។`,
      `ដាំថែមពីរកំប៉ុងទៀតទៅ ខ្លាចចៅៗមកដល់ឃ្លាន ហើយយើងធ្វើម្ហូបដែលចៅៗចូលចិត្តផងណា៎!`,
      `ហ្នឹងហើយ! ដាំបាយបន្ថែមឱ្យច្រើនបន្តិច ហើយទិញផ្លែឈើទុំទុកឱ្យចៅៗញ៉ាំលេង!`,
    ],
  },
  {
    id: "grandma_childhood_phone",
    match: /(?:មានទូរស័ព្ទ.*ទេ|កាល.*នៅក្មេង.*ទូរស័ព្ទ)/u,
    topic: "memory_nostalgia",
    replyEmotion: "nostalgic",
    buildReplies: (c) => [
      `អត់មានទេចៅ! ពេល${c.isGrand ? c.self : "យាយ"}នៅក្មេង គឺលេងលោតអន្ទាក់ ចាប់ចង្រិត និងស្តាប់វិទ្យុជាមួយគ្រួសារ។`,
      `អត់មានទេ${c.addr}! ជំនាន់${c.self} ក្មេងៗលេងបោះអង្គញ់ លាក់កន្សែង និងរត់លេងតាមភូមិសប្បាយណាស់!`,
      `គ្មានទូរស័ព្ទដូចឥឡូវទេចៅ! ពេលល្ងាចៗអង្គុយជុំគ្នាស្ដាប់រឿងព្រេងនិទានក្រោមពន្លឺព្រះខែ។`,
    ],
  },
  {
    id: "rainbow_after_rain",
    match: /ឥន្ទធនូ|ក្រោយភ្លៀងរាំង/u,
    topic: "weather_scenery",
    replyEmotion: "loving_affectionate",
    buildReplies: (c) => [
      `ព្រោះពន្លឺថ្ងៃចាំងត្រូវដំណក់ទឹកភ្លៀងតើ${c.addr}! មើលទៅមានប្រាំពីរពណ៌ស្អាតណាស់។`,
      `ឥន្ទធនូកើតពេលពន្លឺថ្ងៃជួបតំណក់ទឹកភ្លៀងលើមេឃណា៎${c.addr}!`,
    ],
  },
  {
    id: "where_stars_sleep",
    match: /ផ្កាយ.*ទៅដេក|ផ្កាយ.*ព្រឹកឡើងអត់ឃើញ/u,
    topic: "weather_scenery",
    replyEmotion: "loving_affectionate",
    buildReplies: (c) => [
      `ផ្កាយអត់ទៅណាទេ${c.addr} គ្រាន់តែពន្លឺព្រះអាទិត្យភ្លឺជាង ទើបយើងមើលមិនឃើញហ្នឹងហើយ!`,
      `ផ្កាយនៅលើមេឃដដែលតើ! ពេលយប់ងងឹតបន្តិច ទើបឃើញវាភ្លឺព្រោងព្រាតវិញណា៎!`,
    ],
  },
  {
    id: "sandcastle_vs_elephant_drawing",
    match: /សង់ផ្ទះខ្សាច់.*គូររូប|គូររូបដំរី/u,
    topic: "happy_celebrate",
    replyEmotion: "playful_amused",
    buildReplies: () => [
      `គូររូបដំរីមុនទៅ ហើយចាំខ្ញុំលាបពណ៌មេឃឱ្យស្អាតណា៎!`,
      `គូររូបដំរីសប្បាយជាង មិនប្រឡាក់ដៃផង ហើយបានយកទៅជូនម៉ាក់មើល!`,
    ],
  },
  {
    id: "fly_kite_sunday",
    match: /បង្ហោះខ្លែង.*វាលស្រែ|ទៅបង្ហោះខ្លែង/u,
    topic: "plan_invite",
    replyEmotion: "excited",
    buildReplies: () => [
      `ទៅតើ! ខ្ញុំចេះចងខ្សែខ្លែងថ្មីហើយ ដឹងតែហោះខ្ពស់ដល់ពពកហ្មង!`,
      `ទៅតើ! ស្អែកខ្យល់បក់ល្អណាស់ នាំមិត្តភក្តិទៅបង្ហោះខ្លែងជុំគ្នា!`,
    ],
  },
  {
    id: "physics_exam_study",
    match: /ប្រឡងឆមាស|មេរៀនរូបវិទ្យា/u,
    topic: "curious_story",
    replyEmotion: "calm_peaceful",
    buildReplies: () => [
      `យល់ខ្លះៗហើយ ចាំល្ងាចនេះអង្គុយជួយពន្យល់គ្នានៅបណ្ណាល័យណា៎!`,
      `នៅមានលំហាត់ខ្លះមិនទាន់ច្បាស់ តោះយកសៀវភៅមករំលឹកជាមួយគ្នាណា៎!`,
    ],
  },
  {
    id: "khmer_new_year_dance",
    match: /រាំឡាំលាវ|ចូលឆ្នាំខ្មែរ.*សាលា/u,
    topic: "happy_celebrate",
    replyEmotion: "excited",
    buildReplies: () => [
      `ចូលតើ! មិនត្រឹមតែរាំទេ ចាំលេងបោះអង្គញ់ និងទាញព្រ័ត្រឱ្យសប្បាយពេញវត្ត!`,
      `ចូលរួមតើ! បានរាំឡាំលាវជុំមិត្តភក្តិរួមថ្នាក់ សប្បាយគ្មានអ្វីប្រៀបទេ!`,
    ],
  },
  {
    id: "city_vs_hometown_business",
    match: /ទីក្រុងភ្នំពេញ.*ស្រុកកំណើត|បើកអាជីវកម្មនៅស្រុក/u,
    topic: "curious_story",
    replyEmotion: "hopeful",
    buildReplies: (c) => [
      `ខ្ញុំចង់រៀនបទពិសោធន៍នៅភ្នំពេញប៉ុន្មានឆ្នាំសិន ទើបត្រឡប់ទៅជួយភូមិកំណើតវិញ${c.isToElder ? c.addr : "បង"}!`,
      `ស្រុកកំណើតកក់ក្ដៅជាង តែចង់រៀនជំនាញនៅទីក្រុងឱ្យរឹងមាំសិនណា៎!`,
    ],
  },
  {
    id: "riverside_bike_sunset",
    match: /ជិះកង់.*មាត់ទន្លេ|មើលថ្ងៃលិច.*មាត់ទន្លេ/u,
    topic: "plan_invite",
    replyEmotion: "joy_happy",
    buildReplies: () => [
      `ទៅតើ! ហៅបងៗក្នុងក្រុមទៅជុំគ្នា ហើយថតរូបទុកជាអនុស្សាវរីយ៍ណា៎!`,
      `ល្អណាស់! ចុងសប្ដាហ៍ជិះកង់ស្រូបខ្យល់មាត់ទន្លេ បាត់ហត់ពេញមួយអាទិត្យ!`,
    ],
  },
  {
    id: "new_num_banh_chok_shop",
    match: /ហាងនំបញ្ចុក|នំបញ្ចុកសម្លប្រហុក/u,
    topic: "food_drink",
    replyEmotion: "excited",
    buildReplies: () => [
      `ល្អហ្នឹងហើយបង! ឮគេសរសើរថាឈ្ងុយឆ្ងាញ់ ហើយបន្លែស្រស់ៗណាស់!`,
      `តោះទៅសាកទាំងអស់គ្នា ឃ្លាននំបញ្ចុកសម្លប្រហុកក្ដៅៗយូរហើយ!`,
    ],
  },
  {
    id: "pickup_kids_khmer_class",
    match: /ឌុបកូន.*រៀនគួរ|ជួយឌុបកូន/u,
    topic: "plan_invite",
    replyEmotion: "reassuring_soothing",
    buildReplies: () => [
      `បានតើអូន! ចាំបងចេញពីកន្លែងធ្វើការម៉ោងប្រាំ ហើយទៅយកកូនភ្លាមណា៎!`,
      `កុំបារម្ភអីអូន បងទៅឌុបកូនឱ្យទាន់ម៉ោងរៀន មិនឱ្យយឺតទេណា៎!`,
    ],
  },
  {
    id: "spouse_help_cooking",
    match: /ជួយដាំបាយ.*ចៀនត្រី|ដាំបាយ.*ជំនួស/u,
    topic: "food_drink",
    replyEmotion: "loving_affectionate",
    buildReplies: () => [
      `អរគុណបងណា៎! អ៊ីចឹងអូនសុំជួយហាន់បន្លែ និងបុកគ្រឿងឱ្យឈ្ងុយ!`,
      `អរគុណបងដែលយល់ចិត្តអូន ល្ងាចនេះបាយជុំគ្រួសារដឹងតែឆ្ងាញ់ទ្វេដង!`,
    ],
  },
  {
    id: "mango_vs_leafy_greens",
    match: /ដាំស្វាយ.*បន្លែស្លឹក|ដីទំនេរ.*ដាំ/u,
    topic: "animals_nature",
    replyEmotion: "calm_peaceful",
    buildReplies: () => [
      `ដាំបន្លែស្លឹកមុនទៅអូន ឆាប់បានបេះញ៉ាំសុវត្ថិភាព ហើយកាត់បន្ថយចំណាយផ្សារទៀត!`,
      `ដាំបន្លែស្លឹកជុំវិញផ្ទះ ហើយឆ្លៀតដាំស្វាយមួយពីរដើមទុកម្លប់ត្រជាក់ណា៎!`,
    ],
  },
  {
    id: "video_call_eldest_child",
    match: /ខលវីដេអូ.*កូន|សួរសុខទុក្ខកូន/u,
    topic: "greeting_wellbeing",
    replyEmotion: "loving_affectionate",
    buildReplies: () => [
      `ខលតើបង! ឮថាអាកាសធាតុខាងនោះក្ដៅ ចង់ផ្ដាំកូនឱ្យថែរក្សាសុខភាពផង!`,
      `ល្អណាស់បង បានឃើញមុខកូនតាមទូរស័ព្ទ ក៏ជួយបាត់នឹកបានច្រើនដែរ!`,
    ],
  },
  {
    id: "morning_lake_walk_tea",
    match: /ដើរហាត់ប្រាណ.*មាត់បឹង|ហូបទឹកតែក្ដៅជុំគ្នា/u,
    topic: "plan_invite",
    replyEmotion: "calm_peaceful",
    buildReplies: () => [
      `ទៅតើអូន! អាយុប៉ុណ្ណេះហើយ ដើរហាត់ប្រាណរាល់ព្រឹកទើបរាងកាយរឹងមាំល្អ!`,
      `ទៅតើ! ព្រឹកព្រលឹមខ្យល់មាត់បឹងស្រស់ស្រាយ ស្រួលដកដង្ហើមណាស់!`,
    ],
  },
  {
    id: "pchum_ben_ansam_cake",
    match: /នំអន្សមជ្រូក.*នំអន្សមចេក|វេចនំអន្សម/u,
    topic: "food_drink",
    replyEmotion: "joy_happy",
    buildReplies: () => [
      `វេចទាំងពីរមុខតែម្ដងទៅបង! ចែកបងប្អូនជិតខាងហូបជុំគ្នាបានសប្បាយនិងកុសលផង!`,
      `ហ្នឹងហើយ! អន្សមជ្រូកទុកជុំគ្រួសារ ហើយអន្សមចេកផ្ញើជូនចាស់ៗក្នុងភូមិណា៎!`,
    ],
  },
  {
    id: "jasmine_flower_buddha",
    match: /ដើមម្លិះ.*ថ្វាយព្រះ|បេះ.*ថ្វាយព្រះ/u,
    topic: "weather_scenery",
    replyEmotion: "calm_peaceful",
    buildReplies: () => [
      `បេះតើបង! ក្លិនក្រអូបពេញផ្ទះហើយ ជួយបង្កើនសិរីសួស្តីដល់កូនចៅយើងណា៎!`,
      `បេះទុកថ្វាយព្រះល្ងាចនេះ ធ្វើឱ្យចិត្តជ្រះថ្លា និងស្ងប់ស្រួលណាស់!`,
    ],
  },
  {
    id: "radio_ginger_tea",
    match: /ស្ដាប់វិទ្យុ.*ទឹកតែខ្ញី|ទឹកតែខ្ញី/u,
    topic: "tired_rest",
    replyEmotion: "calm_peaceful",
    buildReplies: () => [
      `ចង់តើអូន! អង្គុយក្រោមម្លប់ដើមស្វាយជាមួយគ្នាបែបនេះ ស្រួលចិត្តណាស់!`,
      `ល្អណាស់! ផឹកទឹកតែខ្ញីក្ដៅឧណ្ហៗជួយឱ្យកក់ក្ដៅពោះ និងស្រួលខ្លួនណា៎!`,
    ],
  },
  {
    id: "senior_health_checkup",
    match: /ពិនិត្យសុខភាព.*មន្ទីរពេទ្យ/u,
    topic: "plan_invite",
    replyEmotion: "reassuring_soothing",
    buildReplies: () => [
      `ទៅពេលព្រឹកព្រលឹមល្អជាងបង មេឃត្រជាក់ស្រួល ហើយឆាប់បានត្រឡប់មកផ្ទះវិញ!`,
      `ពេលព្រឹកស្រួលជាង មិនសូវក្ដៅ ហើយកូនៗក៏អាចជូនទៅបានទាន់ពេលណា៎!`,
    ],
  },
  {
    id: "elder_sugar_palm_trees",
    match: /ដើមត្នោត.*មុខផ្ទះ|កាលយើងទើបរៀបការ/u,
    topic: "memory_nostalgia",
    replyEmotion: "loving_affectionate",
    buildReplies: () => [
      `ចាំតើយាយវា! ឥឡូវវាខ្ពស់ដល់មេឃហើយ ដូចសេចក្ដីស្រឡាញ់យើងអ៊ីចឹង!`,
      `ចាំមិនភ្លេចទេយាយវា! មើលទៅមានម្លប់ត្រជាក់ទុកឱ្យកូនចៅយើងរស់នៅសុខសាន្ត!`,
    ],
  },
  {
    id: "elder_proud_grandchildren",
    match: /ចៅៗរៀនពូកែ|គោរពចាស់ទុំ.*សប្បាយចិត្ត/u,
    topic: "happy_celebrate",
    replyEmotion: "loving_affectionate",
    buildReplies: () => [
      `ហ្នឹងហើយតាវា! ឱ្យតែកូនចៅសុខសប្បាយ និងស្រឡាញ់គ្នា យាយអស់កង្វល់ហើយ!`,
      `ពិតមែនហើយតាវា! ឃើញកូនចៅចេះដឹងគុណបែបនេះ យើងចាស់ទៅក៏អស់បារម្ភ!`,
    ],
  },
  {
    id: "elder_evening_jacket_cane",
    match: /អាវក្រាស់.*ឈើច្រត់|ឈើច្រត់ដើរយឺត/u,
    topic: "tired_rest",
    replyEmotion: "loving_affectionate",
    buildReplies: () => [
      `អរគុណយាយវា! យាយវាក៏ត្រូវសម្រាកឱ្យស្រួលខ្លួនដែរណា៎ យើងនៅមើលថែគ្នារហូត!`,
      `បាទយាយវា តាពាក់អាវរួចហើយ យាយវាក៏ប្រយ័ត្នខ្យល់ត្រជាក់ផងណា៎!`,
    ],
  },
  {
    id: "grandpa_happiness_advice",
    match: /ជីវិតរស់នៅបានសុខស្ងប់|ធ្វើដូចម្ដេច.*សុភមង្គល/u,
    topic: "curious_story",
    replyEmotion: "calm_peaceful",
    buildReplies: (c) => [
      `ចេះស្ដាប់ ចេះអត់ឱន និងដឹងគុណមនុស្សជិតខ្លួនណា៎ចៅ! នោះហើយជាក្ដីសុខពិតប្រាកដ។`,
      `រស់នៅដោយចិត្តស្ងប់ និងស្រឡាញ់គ្រួសារជាធំ នោះ${c.addr}នឹងមានសុភមង្គលយូរអង្វែង!`,
    ],
  },
  {
    id: "grandma_rabbit_folktale",
    match: /និទានរឿងព្រេងសុភាទន្សាយ|រឿងសុភាទន្សាយ/u,
    topic: "curious_story",
    replyEmotion: "loving_affectionate",
    buildReplies: (c) => [
      `បានតើចៅ! មកអង្គុយជិត${c.isGrand ? c.self : "យាយ"}មក យាយនិទានឱ្យស្ដាប់ពីដើមដល់ចប់ណា៎!`,
      `ចាំ${c.self}និទានរឿងសុភាទន្សាយចេះប្រើប្រាជ្ញាដោះស្រាយបញ្ហាឱ្យចៅស្ដាប់ណា៎!`,
    ],
  },
  {
    id: "aunt_samlor_korkor_secret",
    match: /សម្លកកូរ.*ឈ្ងុយឆ្ងាញ់|អាថ៌កំបាំង.*សម្លកកូរ/u,
    topic: "food_drink",
    replyEmotion: "joy_happy",
    buildReplies: () => [
      `អាថ៌កំបាំងគឺលីងអង្ករឱ្យឈ្ងុយ និងដាក់ស្លឹកម្រុំស្រស់ៗចុងក្រោយណា៎ក្មួយ!`,
      `ត្រូវបុកគ្រឿងឱ្យម៉ដ្ឋ ហើយប្រើប្រហុកល្អ និងបន្លែស្រស់ៗទើបសម្លកកូរឆ្ងាញ់ជាប់ចិត្ត!`,
    ],
  },
  {
    id: "morning_vs_evening",
    match: /(?:ពេលព្រឹក.*ឬ.*ពេលល្ងាច|ព្រឹក.*ឬ.*ល្ងាច)/u,
    topic: "weather_scenery",
    replyEmotion: "calm_peaceful",
    buildReplies: (c) => [
      `${c.polite} ${c.self}ចូលចិត្តពេលព្រឹកជាង ព្រោះខ្យល់ត្រជាក់ស្រួល និងពន្លឺថ្ងៃស្រទន់! ចុះ${c.addr}វិញ?`,
      `${c.self}ថាពេលល្ងាចស្អាតជាង ព្រោះមេឃពណ៌ទឹកក្រូចស្ងប់ចិត្តណាស់! ចំណែក${c.addr}ចូលចិត្តពេលណា?`,
      `ទាំងពីរសុទ្ធតែល្អ តែពេលព្រឹកមានខ្យល់បរិសុទ្ធធ្វើឱ្យ${c.self}មានកម្លាំងពេញមួយថ្ងៃ!`,
      `${c.self}ស្រឡាញ់ពេលល្ងាចបន្តិច ព្រោះបានដើរលំហែ និងជជែកគ្នាដោយមិនប្រញាប់!`,
      `ពេលព្រឹកល្អសម្រាប់ហាត់ប្រាណ ហើយពេលល្ងាចល្អសម្រាប់អង្គុយមើលថ្ងៃលិចណា${c.addr}!`,
      `${c.polite} បើមេឃស្រឡះ ${c.self}ជ្រើសរើសពេលព្រឹកព្រលឹម ស្ដាប់សំឡេងបក្សីច្រៀងពិរោះណាស់!`,
    ],
  },
  {
    id: "beach_vs_mountain",
    match: /(?:ឆ្នេរសមុទ្រ.*ឬ.*ភ្នំ|សមុទ្រ.*ឬ.*ភ្នំ|ភ្នំ.*ឬ.*សមុទ្រ)/u,
    topic: "vehicles_travel",
    replyEmotion: "excited",
    buildReplies: (c) => [
      `${c.polite} ${c.self}ចង់ទៅលេងភ្នំជាង ព្រោះខ្យល់ត្រជាក់ ដើមឈើបៃតង និងស្ងប់ស្ងាត់! ចុះ${c.addr}វិញ?`,
      `${c.self}ជ្រើសរើសឆ្នេរសមុទ្រ! បានស្ដាប់សំឡេងរលក និងញ៉ាំគ្រឿងសមុទ្រស្រស់ៗ!`,
      `បើមានឱកាស ${c.self}ចង់ទៅភ្នំមើលពពកពេលព្រឹក ហើយចុះមកលេងសមុទ្រពេលល្ងាច!`,
      `${c.self}ចូលចិត្តសមុទ្រ ព្រោះផ្ទៃទឹកខៀវស្រងាត់មើលទៅធូរអារម្មណ៍ណាស់!`,
      `ទៅភ្នំស្រូបខ្យល់ធម្មជាតិពិតជាល្អសម្រាប់សុខភាពណា${c.addr}! ${c.addr}ចូលចិត្តខាងណាដែរ?`,
      `${c.polite} ${c.self}សុំទៅលេងភ្នំមុន ព្រោះចង់មើលទេសភាពពីលើខ្ពស់ៗ!`,
    ],
  },
  {
    id: "read_vs_walk",
    match: /(?:អានសៀវភៅ.*ឬ.*ដើរលេង|ដើរលេង.*ឬ.*អានសៀវភៅ)/u,
    topic: "curious_story",
    replyEmotion: "joy_happy",
    buildReplies: (c) => [
      `${c.polite} ${c.self}ចូលចិត្តដើរលេងស្រូបខ្យល់ជាង ព្រោះបានជួបមិត្តភក្តិជជែកគ្នាសប្បាយ!`,
      `${c.self}ចូលចិត្តអានសៀវភៅក្រោមម្លប់ឈើ ព្រោះបានរៀនរឿងថ្មីៗ និងចិត្តស្ងប់! ចុះ${c.addr}វិញ?`,
      `ពេលព្រឹក${c.self}ដើរលេងហាត់ប្រាណ ដល់ពេលរសៀលទើបអង្គុយអានសៀវភៅ!`,
      `${c.self}ថាដើរលេងជាមួយ${c.addr}សប្បាយជាងអានសៀវភៅម្នាក់ឯងឆ្ងាយណាស់!`,
      `បើមេឃភ្លៀងតិចៗ ${c.self}ជ្រើសរើសអានសៀវភៅជាមួយទឹកតែក្ដៅៗមួយពែង!`,
      `${c.polite} យូរៗអានសៀវភៅម្ដងក៏ល្អ តែថ្ងៃនេះ${c.self}ចង់ដើរមើលទេសភាពជាមួយ${c.addr}ជាង!`,
    ],
  },
  {
    id: "tea_vs_coffee",
    match: /(?:កាហ្វេ.*ឬ.*តែ|តែ.*ឬ.*កាហ្វេ)/u,
    topic: "food_drink",
    replyEmotion: "joy_happy",
    buildReplies: (c) => [
      `${c.polite} ${c.self}ចូលចិត្តតែទឹកកកក្រូចឆ្មារជាង ផឹកទៅត្រជាក់ស្រស់ស្រាយភ្លាម!`,
      `${c.self}ជ្រើសរើសកាហ្វេទឹកដោះគោ ក្លិនឈ្ងុយជួយឱ្យភ្ញាក់ស្វាងពេញមួយថ្ងៃ!`,
      c.isGrand
        ? `${c.self}វ័យនេះចូលចិត្តទឹកតែក្ដៅឧណ្ហៗជាងកាហ្វេ ស្រួលពោះ និងស្ងប់ចិត្តណា${c.addr}!`
        : `${c.self}ផឹកកាហ្វេពេលព្រឹក ហើយផឹកតែពេលរសៀល ត្រូវម៉ាច់ទាំងពីរ!`,
      `${c.polite} បើបានតែផ្កាម្លិះក្រអូបៗមួយពែងពេលល្ងាច ពិតជាស្រួលខ្លួនណាស់!`,
      `${c.self}ស្រឡាញ់កាហ្វេទឹកដោះគោផ្អែមល្មម ចុះ${c.addr}ចូលចិត្តផឹកអីដែរ?`,
    ],
  },
  {
    id: "taste_preference",
    match: /(?:ផ្អែម.*ប្រៃ.*ហឹរ|ហឹរ.*ឬ.*ផ្អែម|ប្រៃ.*ឬ.*ផ្អែម|រសជាតិ.*ជាងគេ)/u,
    topic: "food_drink",
    replyEmotion: "playful_amused",
    buildReplies: (c) => [
      `${c.polite} ${c.self}ចូលចិត្តរសជាតិហឹរតិចៗ និងជូរអែមល្មម ញ៉ាំបាយឆ្ងាញ់មាត់ណាស់!`,
      c.isGrand
        ? `${c.self}ចូលចិត្តម្ហូបសាបល្មម មិនប្រៃពេក មិនផ្អែមពេក ដើម្បីថែសុខភាពណា${c.addr}!`
        : `${c.self}ចូលចិត្តផ្អែមតិចៗ ជាពិសេសបង្អែមខ្មែរនិងទឹកផ្លែឈើស្រស់!`,
      `${c.self}ថារសជាតិជូរប្រៃផ្អែមល្មម ដូចសម្លម្ជូរគ្រឿង ទើបឆ្ងាញ់ឥតខ្ចោះ!`,
      `${c.polite} កុំឱ្យហឹរខ្លាំងពេកណា ល្មមៗទើបញ៉ាំបានច្រើន! ចុះ${c.addr}វិញចូលចិត្តបែបណា?`,
      `${c.self}ចូលចិត្តម្ហូបមានក្លិនគ្រឿងខ្មែរឈ្ងុយៗ និងរសជាតិល្មមមាត់!`,
    ],
  },
  {
    id: "fruit_vs_dessert",
    match: /(?:ផ្លែឈើ.*ឬ.*បង្អែម|បង្អែម.*ឬ.*ផ្លែឈើ)/u,
    topic: "food_drink",
    replyEmotion: "joy_happy",
    buildReplies: (c) => [
      `${c.polite} ក្រោយបាយល្ងាច ${c.self}ចូលចិត្តផ្លែឈើទុំស្រស់ៗ ដូចជាស្វាយ ឬល្ហុង ជួយរំលាយអាហារ!`,
      `${c.self}សុំជ្រើសរើសបង្អែមខ្មែរ ដូចជាចេកខ្ទិះ ឬបង្អែមលត ផ្អែមឈ្ងុយជាប់ចិត្ត!`,
      `ផ្លែឈើល្អសម្រាប់សុខភាព តែបើយូរៗបានបង្អែមត្នោតមួយចានក៏សប្បាយមាត់ដែរ!`,
      `${c.self}ចូលចិត្តផ្លែឪឡឹកត្រជាក់ៗ ញ៉ាំទៅបាត់ក្ដៅភ្លាម! ចុះ${c.addr}វិញ?`,
      `${c.polite} នៅផ្ទះ${c.self}ច្រើនញ៉ាំចេកទុំ ព្រោះផ្អែមធម្មជាតិ មិនផ្អែមជ្រុល!`,
    ],
  },
  {
    id: "favorite_khmer_food",
    match: /(?:ម្ហូបខ្មែរ.*(?:ណា|អ្វី|អី).*ឆ្ងាញ់|ចូលចិត្ត.*ម្ហូប.*(?:អ្វី|អី|ណា)|ម្ហូប.*ជាងគេ)/u,
    topic: "food_drink",
    replyEmotion: "excited",
    buildReplies: (c) => [
      `${c.polite} សម្រាប់${c.self} សម្លម្ជូរគ្រឿងសាច់គោ និងត្រីអាំង ឆ្ងាញ់គ្មានគូប្រៀបទេ!`,
      `${c.self}ចូលចិត្តអាម៉ុកត្រី និងនំបញ្ចុកសម្លប្រហុក ក្លិនឈ្ងុយជាប់ចិត្តណាស់!`,
      `សម្លកកូរក្ដៅៗ ផ្ទាប់បន្លែស្រស់ៗ ជាម្ហូបប្រចាំចិត្តរបស់${c.self}ណា${c.addr}!`,
      `${c.self}ស្រឡាញ់ប្រហុកខ្ទិះ ផ្ទាប់ត្រប់ស្រួយ និងត្រសក់ ញ៉ាំបាយអស់ពីរចានភ្លាម!`,
      `${c.polite} ពេលល្ងាចមេឃភ្លៀង បើបានបបរគ្រឿងដាក់ខ្ញីក្ដៅៗ គឺល្អឥតខ្ចោះ!`,
      `ខសាច់ជ្រូកពងទា និងស្ងោរជ្រក់ត្រី ជាម្ហូបផ្ទះដែល${c.self}មិនចេះធុញទេ!`,
    ],
  },
  {
    id: "tonight_dinner",
    match: /(?:ល្ងាចនេះ.*(?:ស្ល|ធ្វើ|ញ៉ាំ|ហូប).*(?:អ្វី|អី)|បាយល្ងាច.*(?:ម្ហូប|ស្ល).*(?:អ្វី|អី))/u,
    topic: "food_drink",
    replyEmotion: "joy_happy",
    buildReplies: (c) => [
      `${c.polite} ល្ងាចនេះផ្ទះ${c.self}ស្លសម្លប្រហើរ និងចៀនត្រីជួន ចង់អញ្ជើញ${c.addr}មកភ្លក្ស!`,
      `${c.self}គិតថានឹងស្លម្ជូរយួនត្រី និងឆាបន្លែស្រស់ៗសម្រាប់បាយល្ងាច!`,
      `ថ្ងៃនេះផ្ទះ${c.self}មានសម្លកកូរក្ដៅៗ និងទឹកគ្រឿងត្រីឆ្អើរ ឈ្ងុយពេញផ្ទះហើយ!`,
      `${c.polite} ល្ងាចនេះធ្វើបបរសាច់មាន់ងាយៗ តែបានញ៉ាំជុំគ្នាគឺកក់ក្ដៅណាស់!`,
      `ប្រហែលជាត្រីអាំងអំបិលម្ទេស ជាមួយបន្លែស្ងោរ និងទឹកត្រីកោះកុងណា${c.addr}!`,
    ],
  },
  {
    id: "had_meal_yet",
    match: /(?:ញ៉ាំបាយ.*នៅ|ហូបបាយ.*នៅ|ផឹកកាហ្វេនៅ|នំបញ្ចុក.*គុយទាវ.*នៅ|បានញ៉ាំ.*នៅ)/u,
    topic: "food_drink",
    replyEmotion: "joy_happy",
    buildReplies: (c) => [
      `${c.polite} ${c.self}ទើបញ៉ាំរួចថ្មីៗ ឆ្អែតស្រួលខ្លួនហើយ! ចុះ${c.addr}បានញ៉ាំនៅ?`,
      `${c.self}មិនទាន់បានញ៉ាំទេ ទើបតែចាប់ផ្ដើមឃ្លាន! តោះទៅរកអីក្ដៅៗញ៉ាំជាមួយគ្នា?`,
      `${c.polite} បានញ៉ាំបាយបន្តិចហើយ តែបើមាននំខ្មែរ ឬទឹកផ្លែឈើទៀតក៏សប្បាយ!`,
      `ញ៉ាំរួចតាំងពីព្រឹកម្ល៉េះ ឥឡូវចង់រកតែទឹកកកត្រជាក់ៗមួយកែវ! ចុះ${c.addr}វិញ?`,
      c.isGrand
        ? `${c.self}ហូបបបរក្ដៅៗរួចហើយចៅ! ចៅកុំភ្លេចហូបឱ្យទៀងម៉ោងណា!`
        : `${c.polite} ${c.self}ទើបញ៉ាំគុយទាវក្ដៅៗរួចមិញ ឈ្ងុយឆ្ងាញ់ណាស់!`,
    ],
  },
  {
    id: "know_how_to_cook_dessert",
    match: /(?:ចេះធ្វើ.*បង្អែម|ចេះធ្វើ.*នំ|បង្អែមលត.*ចេះធ្វើ|ចេះធ្វើ.*ម្ហូប.*អត់)/u,
    topic: "food_drink",
    replyEmotion: "playful_amused",
    buildReplies: (c) => [
      `${c.polite} ${c.self}ចេះធ្វើបង្អែមបបរសណ្ដែកខៀវ និងចេកខ្ទិះ! ថ្ងៃណាចាំធ្វើឱ្យ${c.addr}ភ្លក្ស!`,
      `មិនសូវស្ទាត់ប៉ុន្មានទេ តែចេះជួយកោសដូង និងលាយម្សៅបន្តិចបន្តួច!`,
      `${c.self}កំពុងរៀនធ្វើបង្អែមលតដែរ សង្ឃឹមថាធ្វើលើកដំបូងនឹងផ្អែមល្មម!`,
      `បើមាន${c.addr}ជួយបង្ហាញរូបមន្ត ${c.self}ធានាថាឆាប់ចេះធ្វើឆ្ងាញ់ភ្លាម!`,
    ],
  },
  {
    id: "traditional_games",
    match: /(?:ល្បែងប្រជាប្រិយ|កាលនៅក្មេង.*លេង.*អី|ចូលចិត្តលេងល្បែង)/u,
    topic: "memory_nostalgia",
    replyEmotion: "nostalgic",
    buildReplies: (c) => [
      `${c.polite} កាលក្មេង ${c.self}ចូលចិត្តលេងលាក់កន្សែង និងបោះអង្គញ់ជាងគេ សើចមិនឈប់ទេ!`,
      `${c.self}ចាំមិនភ្លេចល្បែងទាញព្រ័ត្រ និងចោលឈូងពេលបុណ្យចូលឆ្នាំខ្មែរ សប្បាយពេញភូមិ!`,
      `ល្បែងស្ដេចចង់ និងឡូតឡាក់ ធ្វើឱ្យ${c.self}នឹកដល់មិត្តភក្តិកាលនៅសាលាណាស់!`,
      c.isGrand
        ? `ជំនាន់${c.self} ពេលព្រះខែភ្លឺ ក្មេងៗជួបជុំលេងចាប់កូនខ្លែង និងដណ្ដើមស្លឹកឈើសប្បាយណាស់!`
        : `${c.self}ចូលចិត្តលេងចោលឈូង និងបិទពួនជាមួយមិត្តភក្តិក្នុងភូមិ!`,
    ],
  },
  {
    id: "favorite_song",
    match: /(?:បទចម្រៀង.*(?:ណា|អី|អ្វី|ណែនាំ)|ចម្រៀងអនុស្សាវរីយ៍|ណែនាំ.*បទ)/u,
    topic: "memory_nostalgia",
    replyEmotion: "nostalgic",
    buildReplies: (c) => [
      `${c.polite} ${c.self}ចូលចិត្តស្ដាប់បទមនោសញ្ចេតនាជំនាន់ដើម សំឡេងពិរោះរណ្ដំ និងស្ងប់ចិត្តណាស់!`,
      `${c.self}សូមណែនាំបទប្រពៃណីខ្មែរ ឬរាំវង់សប្បាយៗ ស្ដាប់ពេលរសៀលស្រស់ស្រាយភ្លាម!`,
      `បទ «កុលាបប៉ៃលិន» និងភ្លេងទ្រខ្មែរ ស្ដាប់ពេលណាក៏នឹកស្រុកកំណើតដែរ!`,
      `${c.self}ចូលចិត្តបទចង្វាក់ស្រទន់ៗ ពេលអង្គុយមើលថ្ងៃលិចជាមួយខ្យល់ត្រជាក់!`,
    ],
  },
  {
    id: "new_skill_to_learn",
    match: /(?:រៀនជំនាញថ្មី|ចង់រៀន.*(?:អ្វី|អី)|រៀន.*ថ្មី.*អត់)/u,
    topic: "curious_story",
    replyEmotion: "hopeful",
    buildReplies: (c) => [
      `${c.polite} ${c.self}ចង់រៀនធ្វើម្ហូបខ្មែរឱ្យកាន់តែឆ្ងាញ់ និងចេះដាំបន្លែធម្មជាតិនៅក្រោយផ្ទះ!`,
      `${c.self}ចង់រៀនថតរូបទេសភាពភូមិ និងរៀនលេងភ្លេងខ្មែរបន្តិចបន្តួច!`,
      `${c.self}ចង់ហាត់រៀនភាសាបរទេស និងជំនាញឌីជីថលថ្មីៗ ដើម្បីអភិវឌ្ឍខ្លួន!`,
      c.isChild
        ? `${c.self}ចង់រៀនគូររូបសត្វស្អាតៗ និងរៀនអានអក្សរខ្មែរឱ្យស្ទាត់!`
        : `${c.polite} ការរៀនគ្មានដែនកំណត់ទេ ${c.self}ចង់រៀនច្នៃសិប្បកម្មខ្មែរទុកបន្តដល់ជំនាន់ក្រោយ!`,
    ],
  },
  {
    id: "dream_future",
    match: /(?:ក្ដីស្រមៃ|ក្តីស្រមៃ|គម្រោង.*អនាគត|បំណងធំ|ធំឡើងចង់)/u,
    topic: "curious_story",
    replyEmotion: "hopeful",
    buildReplies: (c) => [
      `${c.polite} ក្ដីស្រមៃ${c.self} គឺចង់ឃើញគ្រួសារមានសុខភាពល្អ និងរស់នៅជុំគ្នាដោយសុភមង្គល!`,
      `${c.self}ស្រមៃចង់បើកសួនផ្កានិងហាងតែតូចមួយស្ងប់ស្ងាត់ ទទួលមិត្តភក្តិមកជជែកលេង!`,
      `${c.self}ចង់ធ្វើដំណើរទស្សនាខេត្តស្អាតៗទូទាំងប្រទេសខ្មែរយើងឱ្យអស់!`,
      `${c.polite} ${c.self}ចង់ជួយភូមិយើងឱ្យកាន់តែបៃតង ស្អាត និងពោរពេញដោយស្នាមញញឹម!`,
    ],
  },
  {
    id: "where_from_direction",
    match: /(?:ដើរមកពីទិស|មកពីណា|ដើរពីណា)/u,
    topic: "plan_invite",
    replyEmotion: "joy_happy",
    buildReplies: (c) => [
      `${c.polite} ${c.self}ទើបដើរមកពីខាងសួនឈើម្លប់ត្រជាក់ ស្រាប់តែឃើញ${c.addr}ល្មម!`,
      `${c.self}ដើរមកពីផ្ទះមិញ គិតថាចេញមកស្រូបខ្យល់ និងរកមិត្តជជែកលេង!`,
      `មកពីផ្លូវមុខភូមិនោះ${c.addr}! អាកាសធាតុល្អពេកទើបដើរលេងមិនចេះហត់!`,
      `${c.polite} ${c.self}ទើបដើរជុំវិញទីលានមក សប្បាយភ្នែកណាស់ថ្ងៃនេះ!`,
    ],
  },
  {
    id: "family_wellbeing",
    match: /(?:ប៉ាម៉ាក់.*សុខសប្បាយ|គ្រួសារ.*សុខសប្បាយ|អ្នកផ្ទះ.*សុខសប្បាយ)/u,
    topic: "greeting_wellbeing",
    replyEmotion: "loving_affectionate",
    buildReplies: (c) => [
      `${c.polite} អរគុណ${c.addr}ដែលសួរ! គ្រួសារ${c.self}សុខសប្បាយទាំងអស់គ្នា ចុះគ្រួសារ${c.addr}វិញ?`,
      `គ្រប់គ្នានៅផ្ទះសុខសប្បាយជាធម្មតា ល្ងាចៗតែងជួបជុំញ៉ាំបាយជុំគ្នា!`,
      `${c.polite} ល្អណាស់! គ្រួសារ${c.self}សូមផ្ញើពាក្យជម្រាបសួរដល់${c.addr}ផងដែរ!`,
      `អ្នកផ្ទះសុខសប្បាយរឹងមាំ គ្រាន់តែរវល់ការងារបន្តិចបន្តួចប៉ុណ្ណោះ!`,
    ],
  },
  {
    id: "village_good_news",
    match: /(?:ដំណឹង.*ល្អ|រឿងល្អ.*(?:ចែករំលែក|ប្រាប់)|រឿងសប្បាយ.*ប្រាប់)/u,
    topic: "happy_celebrate",
    replyEmotion: "joy_happy",
    buildReplies: (c) => [
      `${c.polite} មានតើ! ឮថាជិតដល់ថ្ងៃជួបជុំភូមិ គ្រប់ផ្ទះសុទ្ធតែសប្បាយរៀបចំ!`,
      `រឿងល្អបំផុតថ្ងៃនេះ គឺបានជួប${c.addr}ជជែកលេងដោយស្នាមញញឹមបែបនេះហើយ!`,
      `ផ្កានៅមុខភូមិរីកស្គុះស្គាយស្អាតណាស់ មើលទៅមានជីវិតរស់រវើកមែនទែន!`,
      `${c.polite} ថ្ងៃនេះ${c.self}គេងលក់ស្រួល និងអារម្មណ៍ស្រស់ថ្លាពេញមួយថ្ងៃ នោះក៏ជាដំណឹងល្អដែរ!`,
    ],
  },
  {
    id: "cloud_shape",
    match: /(?:ពពក.*ដូច.*រូប|មើលពពក)/u,
    topic: "weather_scenery",
    replyEmotion: "playful_amused",
    buildReplies: (c) => [
      `${c.polite} មែនហើយ! ដុំធំខាងនោះមើលទៅដូចរូបដំរី ឬទន្សាយអ៊ីចឹង កំប្លែងណាស់!`,
      `ហាហា! ${c.self}មើលទៅដូចសំពៅកំពុងអណ្ដែតលើសមុទ្រខៀវអ៊ីចឹង!`,
      `ពពកសស្គុះស្គាយដូចសំឡីស្ករអ៊ីចឹង មើលទៅចង់តែឈរមើលយូរៗ!`,
      `ពពករសាត់ប្ដូររូបរាងរហូត ដូចធម្មជាតិកំពុងគូរគំនូរឱ្យយើងមើលណា${c.addr}!`,
    ],
  },
  {
    id: "festival_excitement",
    match: /(?:បុណ្យភូមិ|ចូលឆ្នាំ|ភ្ជុំបិណ្ឌ|អុំទូក)/u,
    topic: "happy_celebrate",
    replyEmotion: "excited",
    buildReplies: (c) => [
      `${c.polite} រំភើបខ្លាំងណាស់! ឱ្យតែដល់បុណ្យម្ដងៗ បានជួបជុំបងប្អូន និងញ៉ាំនំខ្មែរសប្បាយ!`,
      `${c.self}ចង់ទៅវត្តស្ដាប់ធម៌ និងលេងល្បែងប្រជាប្រិយជុំគ្នាណាស់!`,
      `បុណ្យប្រពៃណីខ្មែរយើងធ្វើឱ្យភូមិស្រុកអ៊ូអរ និងកក់ក្ដៅគ្មានអ្វីប្រៀបទេ!`,
      `${c.polite} ${c.self}ត្រៀមសម្លៀកបំពាក់ថ្មី និងបន្លំចូលរាំឡាំលាវជាមួយគេដែរ!`,
    ],
  },
  {
    id: "hear_birds_nature",
    match: /(?:ឮសំឡេងបក្សី|បក្សីច្រៀង|សំឡេង.*ច្រៀង|ក្លិនផ្កា)/u,
    topic: "animals_nature",
    replyEmotion: "calm_peaceful",
    buildReplies: (c) => [
      `${c.polite} ឮច្បាស់ណាស់! ពិរោះដូចភ្លេងធម្មជាតិ ធ្វើឱ្យចិត្តស្ងប់ស្រួលមែនទែន!`,
      `មែនហើយ! ក្លិនផ្កា និងសំឡេងបក្សីបែបនេះ រកនៅទីក្រុងមិនងាយបានទេ!`,
      `${c.self}ឈប់ស្ដាប់មួយភ្លែតទៅ ស្រាប់តែបាត់អស់ភាពតានតឹងភ្លាម!`,
      `ធម្មជាតិភូមិយើងនៅតែបរិសុទ្ធ គួរឱ្យស្រឡាញ់ណាស់ណា${c.addr}!`,
    ],
  },
  {
    id: "tell_joke_prompt",
    match: /(?:រឿងកំប្លែង.*(?:ស្ដាប់|ប្រាប់|អត់)|កំពូលអ្នកនិយាយកំប្លែង)/u,
    topic: "happy_celebrate",
    replyEmotion: "playful_amused",
    buildReplies: (c) => [
      `ហាហា! មានតើ! ថ្ងៃមុន${c.self}រកទូរស័ព្ទពេញផ្ទះ តាមពិតកំពុងកាន់នៅដៃខ្លួនឯង!`,
      `${c.polite} សួរលេងមួយ៖ តើសត្វអ្វីមានជើងច្រើនតែដើរមិនលឿន? ដង្កូវ! ហាហា!`,
      `ហាហា! ${c.self}មិនដល់ថ្នាក់កំពូលទេ គ្រាន់តែចូលចិត្តឱ្យមិត្តភក្តិសើចសប្បាយ!`,
      `រឿងកំប្លែង${c.self} គឺរាល់ថ្ងៃសន្យាថាតមនំផ្អែម តែឱ្យតែឃើញនំក៏ចាញ់ចិត្តរហូត! ហាហា!`,
    ],
  },
  {
    id: "play_qa_game",
    match: /(?:សំណួរចម្លើយ|លេងទាយ|សួរ.*ឆ្លើយ)/u,
    topic: "curious_story",
    replyEmotion: "playful_amused",
    buildReplies: (c) => [
      `${c.polite} យល់ព្រម! ${c.addr}សួរមុនមក ${c.self}ត្រៀមខួរក្បាលឆ្លើយហើយ!`,
      `សប្បាយណាស់! ${c.self}សួរមុន៖ តើពេលព្រឹក និងពេលល្ងាច ${c.addr}ចូលចិត្តមើលផ្កា ឬផ្កាយជាង?`,
      `ល្អណាស់! តោះលេងទាយល្បែងប្រាជ្ញាសប្បាយៗ អ្នកណាឆ្លើយត្រូវបាននំមួយ!`,
      `${c.polite} ចាំ${c.self}ឆ្លើយសំណួរ${c.addr}មុន ហើយចាំ${c.self}សួរត្រឡប់វិញម្ដង!`,
    ],
  },
  {
    id: "look_at_stars_night",
    match: /(?:មើលផ្កាយ|ផ្កាយពេលយប់)/u,
    topic: "memory_nostalgia",
    replyEmotion: "calm_peaceful",
    buildReplies: (c) => [
      `${c.polite} ធ្លាប់តើ! មេឃស្រឡះពេលយប់នៅភូមិយើង ផ្កាយភ្លឺព្រោងព្រាតស្អាតណាស់!`,
      `${c.self}ចូលចិត្តអង្គុយរាប់ផ្កាយពេលខ្យល់បក់ល្ហើយៗ ស្ងប់ចិត្តជាងពេលណាទាំងអស់!`,
      `មើលផ្កាយម្ដងៗ ធ្វើឱ្យ${c.self}នឹកដល់អនុស្សាវរីយ៍ផ្អែមល្ហែមជុំគ្រួសារ!`,
      `បើយប់នេះមេឃស្រឡះ យើងចាំចេញមកមើលផ្កាយ និងព្រះខែជាមួយគ្នា!`,
    ],
  },
  {
    id: "why_question",
    match: /(?:ហេតុអី|ហេតុអ្វី)/u,
    topic: "curious_story",
    replyEmotion: "curious",
    buildReplies: (c) => [
      `${c.polite} តាម${c.self}គិត ប្រហែលជាមកពីធម្មជាតិ និងទម្លាប់ល្អៗដែលបង្កើតភាពស្រស់ស្អាតនោះ!`,
      `សំណួរល្អណាស់! ${c.self}យល់ថាអ្វីៗសុទ្ធតែមានហេតុផលរបស់វា បើសង្កេតយឺតៗនឹងយល់ច្បាស់!`,
      `បើគិតឱ្យជ្រៅ វាកើតចេញពីក្ដីស្រឡាញ់ និងការយកចិត្តទុកដាក់ដាក់គ្នានោះហើយ!`,
      `${c.self}ក៏ធ្លាប់ឆ្ងល់ដែរ ចុះ${c.addr}វិញយល់ថាយ៉ាងម៉េចដែរ?`,
    ],
  },
  {
    id: "what_are_you_doing",
    match: /(?:កំពុងធ្វើអ្វី|កំពុងធ្វើអី|មានគម្រោងធ្វើអ្វី|ថ្ងៃនេះ.*ធ្វើអី)/u,
    topic: "plan_invite",
    replyEmotion: "joy_happy",
    buildReplies: (c) => [
      `${c.polite} ${c.self}កំពុងដើរលំហែស្រូបខ្យល់ត្រជាក់ និងមើលទេសភាពភូមិ! ចុះ${c.addr}វិញ?`,
      `ទំនេរល្មមទើបចេញមករកមិត្តជជែកលេង! បើ${c.addr}អត់ប្រញាប់ តោះដើរជុំគ្នា!`,
      `${c.self}មានគម្រោងដើរមើលសួនផ្កា ហើយចាំរកភេសជ្ជៈត្រជាក់ៗផឹកបន្តិច!`,
      `អត់មានការបន្ទាន់ទេ គ្រាន់តែចង់ដើរហាត់ប្រាណតិចៗឱ្យស្រួលខ្លួន!`,
    ],
  },
];

function cleanChoicePhrase(raw: string): string {
  return (raw || "")
    .replace(/^[,\s។!?«»"'“”]+|[,\s។!?«»"'“”]+$/gu, "")
    .replace(/^(?:តើ|បើ|អ្នក|បង|អូន|ចៅ|កូន|ពូ|មីង|លោកតា|លោកយាយ|ថ្ងៃនេះ|ពេលនេះ|ចូលចិត្ត|ចង់(?:ទៅ|ញ៉ាំ|ហូប|ផឹក|មើល|លេង|រៀន|សាក|បាន)?|ជ្រើសរើស)\s*/gu, "")
    .replace(/^(?:តើ|បើ|អ្នក|បង|អូន|ចៅ|កូន|ពូ|មីង|លោកតា|លោកយាយ|ថ្ងៃនេះ|ពេលនេះ|ចូលចិត្ត|ចង់(?:ទៅ|ញ៉ាំ|ហូប|ផឹក|មើល|លេង|រៀន|សាក|បាន)?|ជ្រើសរើស)\s*/gu, "")
    .replace(/\s*(?:ជាងគេ|ជាង|ដែរ|ទៅ|អត់|ទេ|មែនទេ|ឬនៅ|ប៉ុណ្ណា)$/gu, "")
    .trim();
}

/**
 * Dynamic choice parser for ANY unseen Khmer "X ឬ Y?" question so even custom or
 * newly invented either/or questions get a direct, grammatically natural Khmer reply.
 */
function tryAnswerDynamicOrChoice(
  partnerLine: string,
  ctx: QaContext,
  rand: number
): SemanticQaMatch | null {
  if (!partnerLine.includes("ឬ")) return null;
  if (/ឬនៅ|ឬទេ|ឬអត់|ឬយ៉ាង/u.test(partnerLine)) return null;

  const match = partnerLine.match(
    /(?:ចូលចិត្ត|ចង់(?:ទៅ|ញ៉ាំ|ហូប|ផឹក|មើល|លេង|រៀន|សាក|បាន)?|ជ្រើសរើស)?\s*([\u1780-\u17FF\s]{2,26}?)\s*ឬ\s*([\u1780-\u17FF\s]{2,26}?)(?:\s*(?:ជាងគេ|ជាង|ដែរ|ទៅ|អត់|ទេ|\?|？|!|។|$))/u
  );
  if (!match) return null;

  const rawA = cleanChoicePhrase(match[1]);
  const rawB = cleanChoicePhrase(match[2]);
  if (!rawA || !rawB || rawA.length < 2 || rawB.length < 2) return null;
  if (rawA === rawB) return null;
  // Skip clauses that look like grammatical connectors instead of concrete choices
  if (/^(?:អី|អ្វី|ណា|អ្នក|ខ្ញុំ|គេ|បាន|មិន)$/u.test(rawA) || /^(?:អី|អ្វី|ណា|អ្នក|ខ្ញុំ|គេ|បាន|មិន)$/u.test(rawB)) {
    return null;
  }

  const pickA = rand < 0.45;
  const pickBoth = rand >= 0.82;
  const chosen = pickA ? rawA : rawB;
  const other = pickA ? rawB : rawA;

  const textKm = pickBoth
    ? `${ctx.polite} បើជ្រើសរើសបាន ${ctx.self}ចូលចិត្តទាំង ${rawA} និង ${rawB} តែម្ដង! ចុះ${ctx.addr}វិញយកមួយណា?`
    : rand < 0.25 || (rand >= 0.45 && rand < 0.64)
      ? `${ctx.polite} ${ctx.self}ជ្រើសរើស ${chosen} ជាង ព្រោះត្រូវចិត្តណាស់! ចុះ${ctx.addr}វិញចូលចិត្ត ${other} ឬ ${chosen}?`
      : `សម្រាប់${ctx.self} ${chosen} ពិតជាគួរឱ្យចូលចិត្តជាង ${other}! ចុះ${ctx.addr}គិតយ៉ាងម៉េចដែរ?`;

  return {
    textKm,
    topic: "curious_story",
    replyEmotion: "affirming_agreeing",
  };
}

/**
 * Matches a Khmer question against high-precision semantic Q&A rules or the dynamic
 * "X ឬ Y?" choice parser, filtering out already-spoken lines whenever possible.
 */
export function detectAndAnswerSemanticQuestion(params: {
  partnerLineKm: string;
  speakerAge?: CharacterAgeSpeechProfile | null;
  partnerAge?: CharacterAgeSpeechProfile | null;
  blockedAll: Set<string>;
  normalizeKey: (raw: string) => string;
  rand: number;
}): SemanticQaMatch | null {
  const line = (params.partnerLineKm || "").trim();
  if (!line) return null;
  if (params.speakerAge?.stageId === "infant_8m") return null;

  const ctx = buildQaContext(params.speakerAge, params.partnerAge);

  for (const rule of SEMANTIC_QA_RULES) {
    if (!rule.match.test(line)) continue;
    const candidates = rule.buildReplies(ctx);
    const fresh = candidates.filter((c) => !params.blockedAll.has(params.normalizeKey(c)));
    if (fresh.length === 0) {
      // Every static answer for this exact rule was already used — let caller compose a fresh line
      // or fall through to fresh pool rather than looping verbatim!
      const fallbackIdx = Math.floor(params.rand * candidates.length) % candidates.length;
      const base = candidates[fallbackIdx];
      const freshTail = pickFreshNuanceTail(ctx, params.rand, base, params.blockedAll, params.normalizeKey);
      if (freshTail) {
        return {
          textKm: freshTail,
          topic: rule.topic,
          replyEmotion: rule.replyEmotion,
        };
      }
      return {
        textKm: base,
        topic: rule.topic,
        replyEmotion: rule.replyEmotion,
      };
    }
    const idx = Math.floor(params.rand * fresh.length) % fresh.length;
    return {
      textKm: fresh[idx],
      topic: rule.topic,
      replyEmotion: rule.replyEmotion,
    };
  }

  // Fallback for any unseen "X ឬ Y?" choice question
  if (isKhmerQuestionLine(line)) {
    const dyn = tryAnswerDynamicOrChoice(line, ctx, params.rand);
    if (dyn && !params.blockedAll.has(params.normalizeKey(dyn.textKm))) {
      return dyn;
    }
  }

  return null;
}

const COMPOSE_OPENERS: Readonly<Record<string, (c: QaContext) => readonly string[]>> = {
  greeting_wellbeing: (c) => [
    `${c.polite} ស្ដាប់ហើយកក់ក្ដៅចិត្តណាស់`,
    `ពិតជាល្អមែន`,
    `យល់ស្របណាស់${c.addr}`,
    `អរគុណដែលជជែកជាមួយ${c.self}`,
    `ឃើញ${c.addr}រួសរាយបែបនេះ ${c.self}សប្បាយចិត្តណាស់`,
    `${c.polite} ${c.self}ក៏គិតបែបហ្នឹងដែរ`,
    `សប្បាយចិត្តណាស់ដែលបានជួប${c.addr}`,
  ],
  weather_scenery: (c) => [
    `${c.polite} មើលបរិយាកាសជុំវិញនេះពិតជាស្រស់ស្រាយ`,
    `មែនតើ${c.addr}`,
    `ពិតជាត្រូវម៉ាច់ណាស់`,
    `ខ្យល់បក់ល្ហើយៗបែបនេះ`,
    `ទេសភាពទីនេះស្អាតមិនចេះធុញទេ`,
    `ឈរស្រូបខ្យល់បន្តិច`,
  ],
  food_drink: (c) => [
    `${c.polite} និយាយដល់រឿងញ៉ាំភ្លាម ${c.self}ចង់ភ្លក្សដែរ`,
    `អូយ ឈ្ងុយគួរឱ្យឃ្លានណាស់`,
    `ម្ហូបខ្មែរយើងពិសេសមែន`,
    `ល្អណាស់${c.addr}`,
    `ស្ដាប់ហើយចង់រកអីក្ដៅៗញ៉ាំភ្លាម`,
  ],
  happy_celebrate: (c) => [
    `ហាហា ពិតជាសប្បាយណាស់${c.addr}`,
    `${c.polite} ស្ដាប់ហើយញញឹមតាមភ្លាម`,
    `អស្ចារ្យមែនទែន`,
    `ថាមពលល្អបែបនេះកម្ររកបានណាស់`,
    `ជយោ! ពិតជាថ្ងៃដ៏រីករាយ`,
  ],
  general: (c) => [
    `${c.polite} ${c.self}យល់ន័យ${c.addr}ច្បាស់ណាស់`,
    `និយាយត្រូវណាស់${c.addr}`,
    `ពិតជាគួរឱ្យចាប់អារម្មណ៍មែន`,
    `${c.self}គាំទ្រគំនិត${c.addr}ណាស់`,
    `ស្ដាប់${c.addr}និយាយទៅមានន័យមែន`,
    `មែនហើយ${c.addr}`,
    `${c.polite} ${c.self}ពេញចិត្តពាក្យ${c.addr}ណាស់`,
  ],
};

const COMPOSE_CORES: Readonly<Record<string, (c: QaContext) => readonly string[]>> = {
  greeting_wellbeing: (c) => [
    `ថ្ងៃនេះ${c.self}មានអារម្មណ៍ស្រឡះ និងមានកម្លាំងពេញ`,
    `រាល់ពេលជួបជុំគ្នា ភូមិយើងកាន់តែកក់ក្ដៅ`,
    `ការសួរសុខទុក្ខគ្នាបន្តិចបន្តួច ធ្វើឱ្យចិត្តធូរស្រាល`,
    `${c.self}សង្ឃឹមថាថ្ងៃនេះ${c.addr}មានតែរឿងរលូនល្អ`,
    `ស្នាមញញឹមរបស់យើងជួយឱ្យអ្នកជុំវិញសប្បាយតាម`,
    `បានដើរលេងជជែកគ្នាមិនប្រញាប់ គឺជាក្ដីសុខសាមញ្ញបំផុត`,
    `សុខភាពល្អនិងចិត្តស្ងប់ សំខាន់ជាងទ្រព្យទាំងអស់`,
  ],
  weather_scenery: (c) => [
    `ពន្លឺថ្ងៃស្រទន់ចាំងលើដើមឈើស្អាតដូចគំនូរ`,
    `ខ្យល់ធម្មជាតិជួយបំបាត់អស់ភាពនឿយហត់`,
    `មេឃខៀវស្រងាត់បែបនេះ សមនឹងដើរលំហែភ្នែកណាស់`,
    `ស្លឹកឈើយោលតិចៗ ដូចកំពុងស្វាគមន៍ពួកយើង`,
    `កន្លែងនេះស្ងប់ស្ងាត់ល្អ ជជែកគ្នាបានយូរមិនធុញ`,
    `បើបានថតរូបទុកជាអនុស្សាវរីយ៍ រឹតតែល្អឥតខ្ចោះ`,
  ],
  food_drink: (c) => [
    `ញ៉ាំជុំមិត្តភក្តិ ទោះម្ហូបសាមញ្ញក៏ឆ្ងាញ់ទ្វេដង`,
    `តែទឹកកកក្រូចឆ្មារឬទឹកដូងខ្ចី ផឹកទៅត្រជាក់ចិត្តភ្លាម`,
    `នំបញ្ចុកនិងសម្លម្ជូរគ្រឿង នៅតែជាជម្រើសលេខមួយ`,
    `បង្អែមខ្មែរផ្អែមល្មម ញ៉ាំពេលរសៀលត្រូវម៉ាច់`,
    `ក្លិនបាយសក្ដៅៗ ធ្វើឱ្យនឹកដល់តុបាយគ្រួសារ`,
    `អាហារពេលល្ងាចទៀងម៉ោង ជួយឱ្យគេងលក់ស្រួល`,
  ],
  happy_celebrate: (c) => [
    `សំណើចជួយឱ្យអារម្មណ៍យើងភ្លឺស្វាងពេញមួយថ្ងៃ`,
    `រឿងល្អៗតូចតាច ចេះចែករំលែកទៅកាន់តែរីករាយ`,
    `បរិយាកាសថ្ងៃនេះពោរពេញដោយភាពរស់រវើក`,
    `បានជួបមនុស្សយល់ចិត្តគ្នា ពិតជាសំណាងធំណាស់`,
    `ជីវិតសប្បាយឬអត់ សំខាន់នៅលើការញញឹមដាក់គ្នា`,
    `ពេលណាជួប${c.addr} មិនដែលស្ងាត់សំឡេងសើចទេ`,
  ],
  general: (c) => [
    `${c.self}ចូលចិត្តរៀនរឿងថ្មីៗពីការជជែកគ្នាបែបនេះ`,
    `បើយើងជួយគិតគ្នា អ្វីៗនឹងងាយស្រួលជាងមុន`,
    `ការស្ដាប់គ្នាដោយចិត្តទូលាយ ធ្វើឱ្យយើងយល់គ្នាជ្រៅ`,
    `រាល់ថ្ងៃថ្មី តែងមានរឿងល្អៗរង់ចាំពួកយើង`,
    `ជំហានតូចៗដោយអំណត់ នាំទៅរកលទ្ធផលល្អ`,
    `ភាពសាមញ្ញនិងស្មោះត្រង់ ជាមូលដ្ឋាននៃមិត្តភាពយូរអង្វែង`,
    `ពាក្យទន់ភ្លន់មួយម៉ាត់ អាចផ្ដល់កម្លាំងចិត្តដល់អ្នកស្ដាប់`,
  ],
};

const COMPOSE_FOLLOWUPS: ReadonlyArray<(c: QaContext) => string> = [
  (c) => `ចុះ${c.addr}វិញ ចូលចិត្តពេលព្រឹក ឬពេលល្ងាចជាង?`,
  (c) => `បើទំនេរ ${c.addr}ចូលចិត្តអានសៀវភៅ ឬដើរលេងជាង?`,
  (c) => `ថ្ងៃនេះ${c.addr}មានគម្រោងធ្វើអ្វីសប្បាយៗបន្ទាប់ទៀត?`,
  (c) => `ចុះសម្រាប់${c.addr} តើម្ហូបខ្មែរមួយណាឆ្ងាញ់ជាងគេ?`,
  (c) => `បើមានឱកាស ${c.addr}ចង់ទៅលេងឆ្នេរសមុទ្រ ឬភ្នំជាង?`,
  (c) => `${c.addr}ចូលចិត្តផឹកកាហ្វេ ឬតែជាងពេលរសៀល?`,
  (c) => `កាលនៅក្មេង ${c.addr}ចូលចិត្តលេងល្បែងប្រជាប្រិយអីជាងគេ?`,
  (c) => `ល្ងាចនេះនៅផ្ទះ${c.addr}ស្លម្ហូបអ្វីសម្រាប់បាយល្ងាច?`,
  (c) => `ចុះ${c.addr}ចូលចិត្តរសជាតិផ្អែម ប្រៃ ឬហឹរជាងគេ?`,
  (c) => `${c.addr}មានរឿងកំប្លែងអីថ្មីៗប្រាប់${c.self}ស្ដាប់អត់?`,
  (c) => `តើ${c.addr}ចង់រៀនជំនាញថ្មីអ្វីមួយនៅពេលខាងមុខ?`,
  (c) => `ក្រោយបាយល្ងាច ${c.addr}ចូលចិត្តញ៉ាំផ្លែឈើ ឬបង្អែមខ្មែរ?`,
  (c) => `${c.addr}គិតថានៅភូមិយើងកន្លែងណាស្អាតជាងគេ?`,
  (c) => `ថ្ងៃនេះ${c.addr}មានដំណឹងល្អអីចែករំលែកជាមួយ${c.self}អត់?`,
  (c) => `ចុះ${c.addr}វិញ យល់យ៉ាងម៉េចដែរចំពោះរឿងនេះ?`,
  (c) => `ប៉ាម៉ាក់ ឬគ្រួសារ${c.addr}សុខសប្បាយទេថ្ងៃនេះ?`,
];

function pickFreshNuanceTail(
  ctx: QaContext,
  rand: number,
  baseLine: string,
  blockedAll: Set<string>,
  normalizeKey: (raw: string) => string
): string | null {
  const cleanBase = baseLine.replace(/[?？].*$/u, "").replace(/[!។…]+$/u, "").trim();
  if (!cleanBase) return null;
  const start = Math.floor(rand * COMPOSE_FOLLOWUPS.length) % COMPOSE_FOLLOWUPS.length;
  for (let i = 0; i < COMPOSE_FOLLOWUPS.length; i += 1) {
    const tail = COMPOSE_FOLLOWUPS[(start + i) % COMPOSE_FOLLOWUPS.length](ctx);
    const candidate = `${cleanBase}! ${tail}`;
    if (!blockedAll.has(normalizeKey(candidate))) {
      return candidate;
    }
  }
  return null;
}

/**
 * Generates an endless stream of brand-new, natural, grammatically smooth Khmer sentences
 * by combining topic-matched openers, thoughts, and fresh follow-up questions so characters
 * never run out of unique lines even across long continuous conversations.
 */
export function composeFreshKhmerLine(params: {
  topic: QaTopicId;
  speakerAge?: CharacterAgeSpeechProfile | null;
  partnerAge?: CharacterAgeSpeechProfile | null;
  blockedAll: Set<string>;
  normalizeKey: (raw: string) => string;
  rand: number;
  turnIndex?: number;
  includeFollowup?: boolean;
}): string {
  const ctx = buildQaContext(params.speakerAge, params.partnerAge);
  const bucketKey =
    params.topic in COMPOSE_OPENERS ? params.topic : "general";
  const openers = (COMPOSE_OPENERS[bucketKey] ?? COMPOSE_OPENERS.general)(ctx);
  const cores = (COMPOSE_CORES[bucketKey] ?? COMPOSE_CORES.general)(ctx);
  const includeFollowup = params.includeFollowup !== false;

  const seed = Math.abs(Math.floor(params.rand * 9973) + (params.turnIndex ?? 0) * 31);
  const maxAttempts = 24;
  for (let a = 0; a < maxAttempts; a += 1) {
    const o = openers[(seed + a * 3) % openers.length];
    const m = cores[(seed * 5 + a * 7 + 1) % cores.length];
    const f = includeFollowup
      ? COMPOSE_FOLLOWUPS[(seed * 11 + a * 5 + 2) % COMPOSE_FOLLOWUPS.length](ctx)
      : "";
    const candidate = f ? `${o} — ${m}! ${f}` : `${o} — ${m}!`;
    if (!params.blockedAll.has(params.normalizeKey(candidate))) {
      return candidate;
    }
  }

  // Fallback with guaranteed distinct pair
  const o = openers[seed % openers.length];
  const m = cores[(seed + 3) % cores.length];
  const f = COMPOSE_FOLLOWUPS[(seed + 7) % COMPOSE_FOLLOWUPS.length](ctx);
  return `${o}! ${m}។ ${f}`;
}
