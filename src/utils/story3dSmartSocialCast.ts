import type { DollEmotion } from "./emotionCatalog.ts";
import { cleanSpokenCharacterNameKm, type SocialDialogueTopic } from "./story3dSocialDialogue.ts";
import {
  clampOutOfStageObstacles,
  resolveStageTerrain,
} from "./story3dStageTerrain.ts";
import {
  createStory3DActor,
  type Story3DAction,
  type Story3DActor,
  type Story3DBackgroundId,
} from "./story3dState.ts";
import {
  getStory3DCharacterMeta,
  type Story3DCharacterId,
} from "./story3dWildlife.ts";

export interface SmartBackgroundDialoguePack {
  topic: SocialDialogueTopic;
  emotion: DollEmotion;
  /** Opening greetings talking strictly about being together with {partner} at this place. */
  openingsKm: readonly string[];
  /** Natural back-and-forth replies focused solely on {partner} and their shared location. */
  repliesKm: readonly string[];
  /** Warm closing lines anchored to this shared place. */
  farewellsKm: readonly string[];
}

export interface SmartBackgroundCastSpec {
  backgroundId: Story3DBackgroundId;
  placeLabelKm: string;
  /** Fitting characters (2–4) chosen specifically for this 3D stage background. */
  characterIds: readonly Story3DCharacterId[];
  /** Suggested calm/natural starting emotion matching the location mood. */
  defaultEmotion: DollEmotion;
  /** Suggested starting action matching the location mood. */
  defaultAction: Story3DAction;
  /** Focused peer-to-peer Khmer dialogue pack anchored strictly to this place. */
  dialoguePack: SmartBackgroundDialoguePack;
}

const KIDS_KHMER_POND_PACK: SmartBackgroundDialoguePack = {
  topic: "happy_celebrate",
  emotion: "joy_happy",
  openingsKm: [
    "សួស្តី {partner}! ថ្ងៃនេះ {partner} មកលេងនៅសួនកុមារស្រះខ្មែរជាមួយខ្ញុំសប្បាយណាស់!",
    "អេ៎ {partner}! យើងជួបគ្នានៅមាត់ស្រះខ្មែរនេះទៀតហើយ {partner} រួចរាល់លេងអក្សរជាមួយខ្ញុំនៅ?",
    "សួស្តី {partner}! ខ្ញុំកំពុងរង់ចាំ {partner} នៅសួនកុមារស្រះខ្មែរ តោះរៀនសើចលេងជាមួយគ្នា!",
    "យេ! ឃើញ {partner} មកដល់សួនកុមារស្រះខ្មែរហើយ! ថ្ងៃនេះ {partner} សប្បាយចិត្តអត់?",
    "អេ៎ {partner}! មកឈរក្បែរខ្ញុំនៅទីនេះមក យើងមើលស្រះខ្មែរនិងរៀនលោតកាតជាមួយគ្នា!",
  ],
  repliesKm: [
    "ខ្ញុំសប្បាយណាស់ដែលបាននៅលេងជាមួយ {partner} នៅសួនកុមារស្រះខ្មែរនេះ!",
    "មែនហើយ {partner}! ឱ្យតែ {partner} លោតអានពាក្យជាមួយខ្ញុំ គឺងាយចាំជាងម្នាក់ឯង!",
    "ពូកែណាស់ {partner}! ខ្ញុំស្តាប់ {partner} អានច្បាស់ល្អណាស់ ចាំខ្ញុំសាកអានតាម {partner} ដែរ!",
    "តោះ {partner} មើលផ្ទៃស្រះខ្មែរជាមួយខ្ញុំ! នៅក្បែរ {partner} អារម្មណ៍ស្រស់ស្រាយណាស់!",
    "ហាហា {partner} ញញឹមស្អាតណាស់ពេលលេងនៅសួនកុមារនេះ! {partner} ចូលចិត្តកាតណាជាងគេ?",
    "ខ្ញុំចូលចិត្តពេល {partner} ជួយប្រាប់ខ្ញុំយឺតៗចឹង! យើងរៀនជាមួយគ្នាឆាប់ចេះណាស់ {partner}!",
    "{partner} ឈរជិតខ្ញុំមក កុំប្រញាប់ពេក! យើងផ្លាស់វេនគ្នាអានមួយៗណា {partner}!",
    "អរគុណ {partner} ដែលមកលេងកំដរខ្ញុំនៅសួនកុមារស្រះខ្មែរ! {partner} ជាមិត្តល្អបំផុត!",
    "មើលទៅ {partner} កាន់តែពូកែឡើងៗហើយ! តោះទះដៃឱ្យគ្នាបន្តិចណា {partner}!",
    "បានជជែកសើចជាមួយ {partner} នៅមាត់ស្រះខ្មែរចឹង ខ្ញុំអត់ចង់ទៅផ្ទះសោះ!",
  ],
  farewellsKm: [
    "បាយបាយ {partner}! ថ្ងៃស្អែកយើងមកលេងនៅសួនកុមារស្រះខ្មែរជាមួយគ្នាទៀតណា!",
    "សប្បាយណាស់ថ្ងៃនេះ {partner}! ទៅផ្ទះប្រយ័ត្នផ្លូវ ខ្ញុំចាំ {partner} នៅទីនេះ!",
    "អរគុណ {partner} ដែលលេងជាមួយខ្ញុំ! លាហើយ {partner} ចាំជួបគ្នាលើកក្រោយ!",
    "ហត់បន្តិចហើយតែសប្បាយជាមួយ {partner}! សម្រាកឱ្យស្រួលណា {partner}!",
  ],
};

const KIDS_KHMER_LITERACY_PACK: SmartBackgroundDialoguePack = {
  topic: "curious_story",
  emotion: "excited",
  openingsKm: [
    "សួស្តី {partner}! តោះយើងរៀនអក្សរសាស្ត្រខ្មែរនៅសួនកុមារនេះជាមួយគ្នា!",
    "អេ៎ {partner}! ថ្ងៃនេះ {partner} ចង់អានពាក្យខ្មែរថ្មីជាមួយខ្ញុំប៉ុន្មានកាតដែរ?",
    "សួស្តី {partner}! មកមើលកាតអក្សរខ្មែរលោតម្តងមួយជាមួយខ្ញុំនៅទីនេះមក!",
    "យេ {partner} មកដល់ហើយ! មាន {partner} ជួយអានជាមួយ ខ្ញុំរឹតតែរំភើប!",
    "អេ៎ {partner}! ខ្ញុំចង់ស្តាប់ {partner} បញ្ចេញសំឡេងពាក្យខ្មែរនៅសួនកុមារនេះ!",
  ],
  repliesKm: [
    "{partner} អានពាក្យខ្មែរបានច្បាស់និងពិរោះណាស់! ខ្ញុំរៀនតាម {partner} ដែរ!",
    "មែនហើយ {partner}! រៀនអក្សរខ្មែរជាមួយ {partner} នៅសួននេះសប្បាយជាងអង្គុយម្នាក់ឯង!",
    "ចាំខ្ញុំជួយស្តាប់ {partner} អានណា! បើខុសបន្តិច យើងជួយកែគ្នាយ៉ាងស្រួល!",
    "អរគុណ {partner} ដែលបង្ហាញកាតឱ្យខ្ញុំមើល! {partner} ចេះអក្សរច្រើនណាស់!",
    "តោះ {partner} ផ្លាស់វេនគ្នាសួរពាក្យ! {partner} សួរខ្ញុំមុន ឬឱ្យខ្ញុំសួរ {partner} មុន?",
    "ខ្ញុំសប្បាយចិត្តណាស់ដែល {partner} អត់ធ្មត់រៀនជាមួយខ្ញុំនៅទីនេះ!",
    "ឃើញ {partner} ញញឹមពេលអានត្រូវ ខ្ញុំក៏រីករាយតាម {partner} ដែរ!",
    "យើងទាំងពីរខំរៀនអក្សរខ្មែរជាមួយគ្នារាល់ថ្ងៃ អញ្ចឹងឆាប់ពូកែហើយ {partner}!",
    "{partner} ឈរជិតខ្ញុំបន្តិច យើងមើលកាតលោតបន្ទាប់ជាមួយគ្នា!",
    "អូ! {partner} ចាំបានល្អមែន! ទះដៃសរសើរ {partner} មួយ!",
  ],
  farewellsKm: [
    "បាយបាយ {partner}! ស្អែកយើងមករៀនអក្សរខ្មែរជាមួយគ្នាទៀតណា!",
    "អរគុណ {partner} ដែលរៀនជាមួយខ្ញុំ! ខ្ញុំនឹងចាំពាក្យដែល {partner} ប្រាប់!",
    "លាហើយ {partner}! ថ្ងៃនេះបានរៀនសើចជាមួយ {partner} សប្បាយខ្លាំងណាស់!",
    "ជួបគ្នាថ្ងៃក្រោយណា {partner}! កុំភ្លេចហាត់អានជាមួយខ្ញុំទៀត!",
  ],
};

const KIDS_KHMER_NUMBERS_PACK: SmartBackgroundDialoguePack = {
  topic: "playful_amused" as SocialDialogueTopic,
  emotion: "playful_amused",
  openingsKm: [
    "សួស្តី {partner}! តោះយើងរាប់លេខខ្មែរជាមួយគ្នានៅសួនកុមារនេះ!",
    "អេ៎ {partner}! ថ្ងៃនេះ {partner} ចង់ប្រកួតរាប់លេខ ១ ដល់ ១០ ជាមួយខ្ញុំអត់?",
    "សួស្តី {partner}! មកលោតមើលកាតលេខខ្មែរជាមួយខ្ញុំនៅទីនេះមក!",
    "យេ {partner}! យើងរាប់លេខម្តងម្នាក់លេងសប្បាយណាស់ មោះសាកជាមួយខ្ញុំ!",
    "អេ៎ {partner}! {partner} ចាំលេខខ្មែរណាខ្លះហើយ? ប្រាប់ខ្ញុំស្តាប់មើល!",
  ],
  repliesKm: [
    "ហាហា {partner} រាប់លេខលឿនហើយត្រូវទៀត! ខ្ញុំស្ទើរតែរត់តាម {partner} អត់ទាន់!",
    "ត្រូវហើយ {partner}! លេខបន្ទាប់ចាំខ្ញុំរាប់ឱ្យ {partner} ស្តាប់ម្តង!",
    "ខ្ញុំចូលចិត្តលេងរាប់លេខជាមួយ {partner} ណាស់ ព្រោះ {partner} ចេះជួយរំលឹកខ្ញុំ!",
    "ពូកែណាស់ {partner}! យើងបូកលេខសាមញ្ញៗជាមួយគ្នាទៀតអត់?",
    "មើលទៅ {partner} ពូកែគណិតតាំងពីក្មេងហើយ! ខ្ញុំចង់ពូកែដូច {partner} ដែរ!",
    "តោះ {partner} រាប់ម្តងទៀតយឺតៗ ខ្ញុំនឹងដើរតាម {partner}!",
    "អរគុណ {partner} ដែលជួយកែលេខឱ្យខ្ញុំ! មាន {partner} នៅក្បែរកាន់តែកក់ក្តៅ!",
    "ឃើញ {partner} លោតសើចពេលរាប់ត្រូវ ខ្ញុំក៏សប្បាយចិត្តដែរ {partner}!",
    "យើងទាំងពីររាប់ដល់លេខធំបានច្រើនហើយ {partner}! អស្ចារ្យណាស់!",
    "លើកក្រោយ {partner} រើសលេខឱ្យខ្ញុំទាយម្តងណា ខ្ញុំចាំ {partner}!",
  ],
  farewellsKm: [
    "បាយបាយ {partner}! ស្អែកយើងមករាប់លេខជាមួយគ្នាទៀតណា!",
    "អរគុណ {partner} ដែលលេងរាប់លេខជាមួយខ្ញុំ! សម្រាកស្រួលណា {partner}!",
    "លាហើយ {partner}! ខ្ញុំសប្បាយណាស់ដែលបានរៀនជាមួយ {partner}!",
    "ជួបគ្នាឆាប់ៗណា {partner} នៅសួនកុមារលេខខ្មែរនេះ!",
  ],
};

// Ensure topic stays a valid SocialDialogueTopic
const KIDS_KHMER_NUMBERS_SAFE_PACK: SmartBackgroundDialoguePack = {
  ...KIDS_KHMER_NUMBERS_PACK,
  topic: "happy_celebrate",
};

const KIDS_SRAH_PACK: SmartBackgroundDialoguePack = {
  topic: "curious_story",
  emotion: "joy_happy",
  openingsKm: [
    "សួស្តី {partner}! តោះយើងរៀនស្រៈខ្មែរ ា ដល់ ោះ ជាមួយគ្នានៅសួនកុមារនេះ!",
    "អេ៎ {partner}! មកមើលកាតស្រៈខ្មែរលោតម្តងមួយជាមួយខ្ញុំនៅទីនេះមក!",
    "សួស្តី {partner}! ថ្ងៃនេះ {partner} ចង់សូត្រស្រៈខ្មែរជាមួយខ្ញុំអត់?",
    "យេ {partner}! មាន {partner} នៅក្បែរ ខ្ញុំអានស្រៈខ្មែរអត់ខ្មាសគេទេ!",
    "អេ៎ {partner}! {partner} ត្រៀមខ្លួនអានស្រៈខ្មែរឆ្លងគ្នាជាមួយខ្ញុំនៅ?",
  ],
  repliesKm: [
    "{partner} អានសំឡេងស្រៈច្បាស់ណាស់! ខ្ញុំរីករាយដែលបានស្តាប់ {partner}!",
    "មែនហើយ {partner}! ស្រៈខ្មែរងាយចាំណាស់ពេលយើងសូត្រជាមួយគ្នាចឹង!",
    "ចាំខ្ញុំអានបន្ទាប់ពី {partner} ណា! យើងឆ្លើយឆ្លងគ្នាមួយៗ!",
    "អរគុណ {partner} ដែលជួយរំលឹកខ្ញុំ! ខ្ញុំចូលចិត្តរៀនជាមួយ {partner} ណាស់!",
    "ហាហា {partner} ធ្វើកាយវិការពេលអានស្រៈគួរឱ្យស្រឡាញ់ណាស់!",
    "{partner} មកឈរជិតខ្ញុំមក យើងសូត្រស្រៈជាមួយគ្នាឱ្យឮៗ!",
    "ខ្ញុំសង្កេតឃើញ {partner} ចាំស្រៈបានច្រើនជាងមុនហើយ! អស្ចារ្យណាស់ {partner}!",
    "យើងជួយគ្នាចាំស្រៈពិបាកៗ ទើបពួកយើងទាំងពីរឆាប់ចេះ {partner}!",
    "ឱ្យតែបានសូត្រជាមួយ {partner} នៅសួននេះ ខ្ញុំមានកម្លាំងចិត្តរៀនណាស់!",
    "តោះទះដៃលើកទឹកចិត្តឱ្យគ្នាមួយណា {partner}!",
  ],
  farewellsKm: [
    "បាយបាយ {partner}! ស្អែកយើងមកសូត្រស្រៈខ្មែរជាមួយគ្នាទៀតណា!",
    "អរគុណ {partner} ដែលរៀនស្រៈជាមួយខ្ញុំ! ជួបគ្នាលើកក្រោយ!",
    "លាហើយ {partner}! ថ្ងៃនេះ {partner} ពូកែណាស់!",
    "សប្បាយណាស់ថ្ងៃនេះ {partner}! សម្រាកឱ្យស្រួលណា!",
  ],
};

const KIDS_AZ_PLAYGROUND_PACK: SmartBackgroundDialoguePack = {
  topic: "happy_celebrate",
  emotion: "excited",
  openingsKm: [
    "សួស្តី {partner}! តោះយើងរៀនអក្សរ A-Z នៅសួនកុមារជាមួយគ្នា!",
    "អេ៎ {partner}! ថ្ងៃនេះ {partner} ចង់ច្រៀងអក្សរ A ដល់ Z ជាមួយខ្ញុំអត់?",
    "សួស្តី {partner}! ឃើញ {partner} មកដល់សួនកុមារហើយ ខ្ញុំសប្បាយចិត្តណាស់!",
    "អេ៎ {partner}! យើងលេងទាយអក្សរ A-Z ម្តងម្នាក់ណា {partner}!",
    "សួស្តី {partner}! ខ្ញុំចាំ {partner} នៅកណ្តាលសួនកុមារ តោះលេងជាមួយគ្នា!",
  ],
  repliesKm: [
    "ពូកែណាស់ {partner}! {partner} បញ្ចេញសំឡេងអក្សរ A-Z ពិរោះណាស់!",
    "មែនហើយ {partner}! លេងទាយអក្សរជាមួយ {partner} សប្បាយបំផុត!",
    "ចាំខ្ញុំស្តាប់ {partner} ច្រៀងណា ហើយខ្ញុំច្រៀងបន្តពី {partner}!",
    "អរគុណ {partner} ដែលលេងរៀនជាមួយខ្ញុំ! នៅក្បែរ {partner} អត់ធុញសោះ!",
    "ហាហា {partner} ញញឹមសប្បាយណាស់ពេលទាយត្រូវ! ទះដៃឱ្យ {partner}!",
    "តោះ {partner} សាកប្រកបអក្សរបន្ទាប់ជាមួយខ្ញុំម្តងទៀត!",
    "{partner} ជាមិត្តរួមសួនដ៏ល្អបំផុតរបស់ខ្ញុំ! អរគុណណា {partner}!",
    "យើងទាំងពីរខំរៀនលេងជាមួយគ្នាបែបនេះ ពិតជាឆាប់ចេះណាស់ {partner}!",
    "មកឈរជិតខ្ញុំមក {partner}! យើងមើលអក្សរលោតបន្ទាប់ជាមួយគ្នា!",
    "ខ្ញុំចូលចិត្តស្តាប់ {partner} សើចនៅសួនកុមារនេះណាស់!",
  ],
  farewellsKm: [
    "បាយបាយ {partner}! ស្អែកយើងមកលេង A-Z ជាមួយគ្នាទៀតណា!",
    "អរគុណ {partner} ដែលច្រៀងលេងជាមួយខ្ញុំ! លាហើយ {partner}!",
    "ជួបគ្នាលើកក្រោយណា {partner} នៅសួនកុមារនេះ!",
    "សប្បាយណាស់ថ្ងៃនេះ {partner}! ទៅផ្ទះសុវត្ថិភាពណា!",
  ],
};

const KIDS_WILDLIFE_PLAYGROUND_PACK: SmartBackgroundDialoguePack = {
  topic: "animals_nature",
  emotion: "joy_happy",
  openingsKm: [
    "សួស្តី {partner}! តោះយើងឈរមើលសត្វព្រៃនៅសួនកុមារដងទន្លេនេះជាមួយគ្នា!",
    "អេ៎ {partner}! មើលសត្វនៅក្បែរដងទន្លេជាមួយខ្ញុំមក គួរឱ្យស្រឡាញ់ណាស់!",
    "សួស្តី {partner}! {partner} ចូលចិត្តសត្វមួយណាជាងគេនៅសួននេះ?",
    "យេ {partner}! បានមកដើរមើលសត្វជាមួយ {partner} នៅដងទន្លេសប្បាយណាស់!",
  ],
  repliesKm: [
    "មែនហើយ {partner}! យើងឈរមើលស្ងាត់ៗកុំឱ្យសត្វភ្ញាក់ណា {partner}!",
    "ខ្ញុំសប្បាយណាស់ដែលបានដើរមើលសត្វជាមួយ {partner} នៅទីនេះ!",
    "ហាហា {partner} មើលចិត្តល្អណាស់! យើងជួយគ្នាស្រឡាញ់និងការពារសត្វណា {partner}!",
    "អរគុណ {partner} ដែលនាំខ្ញុំមកមើលដងទន្លេនេះ! ខ្ញុំកាន់តែស្និទ្ធនឹង {partner}!",
    "ចាំយើងកាន់ដៃគ្នាដើរយឺតៗតាមដងទន្លេណា {partner}!",
    "នៅក្បែរ {partner} ខ្ញុំមានអារម្មណ៍កក់ក្តៅនិងអត់ខ្លាចសោះ!",
    "មើលទៅ {partner} រំភើបណាស់ថ្ងៃនេះ! ខ្ញុំក៏សប្បាយតាម {partner} ដែរ!",
    "លើកក្រោយយើងមកសួនសត្វដងទន្លេនេះជាមួយគ្នាទៀតណា {partner}!",
  ],
  farewellsKm: [
    "បាយបាយ {partner}! ថ្ងៃក្រោយមកមើលសត្វជាមួយខ្ញុំទៀតណា!",
    "អរគុណ {partner} ដែលដើរលេងជាមួយខ្ញុំ! លាហើយ {partner}!",
    "សប្បាយណាស់ថ្ងៃនេះ {partner}! ជួបគ្នាលើកក្រោយ!",
  ],
};

const KHMER_NEW_YEAR_PACK: SmartBackgroundDialoguePack = {
  topic: "happy_celebrate",
  emotion: "excited",
  openingsKm: [
    "សួស្តីឆ្នាំថ្មី {partner}! សូមឱ្យ {partner} ជួបតែសិរីសួស្តីនិងសុខភាពល្អ!",
    "អេ៎ {partner}! សង្ក្រាន្តឆ្នាំនេះបានជួប {partner} នៅទីនេះខ្ញុំសប្បាយចិត្តណាស់!",
    "ជម្រាបសួរ {partner}! តោះទៅលេងល្បែងប្រជាប្រិយចូលឆ្នាំខ្មែរជាមួយគ្នា!",
    "សួស្តី {partner}! ថ្ងៃនេះ {partner} តុបតែងខ្លួនស្អាតសមនឹងបុណ្យចូលឆ្នាំណាស់!",
  ],
  repliesKm: [
    "អរគុណ {partner}! ខ្ញុំក៏ជូនពរ {partner} ឱ្យមានសេចក្តីសុខនិងសំណាងល្អពេញមួយឆ្នាំ!",
    "មែនហើយ {partner}! ចូលឆ្នាំខ្មែរមាន {partner} មកជុំគ្នាចឹង កាន់តែអ៊ូអរសប្បាយ!",
    "តោះ {partner} ទៅរាំវង់ជាមួយខ្ញុំបន្តិច! នៅក្បែរ {partner} រំភើបណាស់!",
    "ខ្ញុំចូលចិត្តស្នាមញញឹមរបស់ {partner} ក្នុងថ្ងៃចូលឆ្នាំនេះណាស់!",
    "ឆ្នាំថ្មីនេះ ខ្ញុំសង្ឃឹមថាមិត្តភាពយើងនឹងកាន់តែរឹងមាំជាងមុនណា {partner}!",
    "អរគុណ {partner} ដែលមិនភ្លេចណាត់ជួបខ្ញុំក្នុងពិធីសង្ក្រាន្តនេះ!",
    "ហាហា {partner} លេងសប្បាយចិត្តណាស់! កុំភ្លេចថតរូបជុំគ្នាណា {partner}!",
    "បានជូនពរគ្នាទៅវិញទៅមកជាមួយ {partner} បែបនេះ ពិតជាកក់ក្តៅចិត្តណាស់!",
  ],
  farewellsKm: [
    "សួស្តីឆ្នាំថ្មីម្តងទៀតណា {partner}! ធ្វើដំណើរសុវត្ថិភាព!",
    "អរគុណ {partner} ដែលចូលឆ្នាំជាមួយខ្ញុំ! ជួបគ្នាលើកក្រោយ!",
    "ជូនពរ {partner} និងគ្រួសារសុខសប្បាយជានិច្ច! លាហើយ {partner}!",
  ],
};

const KHMER_BUDDHIST_CEREMONY_PACK = (ceremonyNameKm: string): SmartBackgroundDialoguePack => ({
  topic: "gratitude_compliment",
  emotion: "calm_peaceful",
  openingsKm: [
    `ជម្រាបសួរ {partner}! ខ្ញុំត្រេកអរណាស់ដែលបានជួប {partner} ក្នុង${ceremonyNameKm}ថ្ងៃនេះ!`,
    `សួស្តី {partner}! តោះយើងទៅសំពះបន់ស្រន់សុំសេចក្តីសុខជាមួយគ្នាក្នុង${ceremonyNameKm}!`,
    `ជម្រាបសួរ {partner}! ចិត្តជ្រះថ្លាណាស់ពេលបានមកធ្វើបុណ្យជាមួយ {partner} នៅទីនេះ!`,
    `សួស្តី {partner}! ថ្ងៃនេះ {partner} មកដល់${ceremonyNameKm}តាំងពីព្រឹកម្ល៉េះ!`,
  ],
  repliesKm: [
    `អរគុណ {partner}! សូមឱ្យ {partner} បានសេចក្តីសុខនិងបុណ្យកុសលស្មើគ្នា!`,
    `មែនហើយ {partner}! បានមក${ceremonyNameKm}ជុំជាមួយ {partner} ចិត្តស្ងប់ស្រួលណាស់!`,
    `ខ្ញុំកោតសរសើរទឹកចិត្តជ្រះថ្លារបស់ {partner} ណាស់! តោះអង្គុយក្បែរគ្នានៅទីនេះ!`,
    `សូមជូនពរ {partner} មានសុខភាពល្អនិងជួបតែរឿងល្អៗជានិច្ច!`,
    `អរគុណ {partner} ដែលតែងតែនឹកឃើញហៅខ្ញុំមកធ្វើបុណ្យជាមួយគ្នា!`,
    `នៅក្បែរ {partner} ក្នុងពិធីដ៏ពិសិដ្ឋនេះ ខ្ញុំមានអារម្មណ៍កក់ក្តៅណាស់!`,
    `តោះ {partner} ឧទ្ទិសកុសលនិងជូនពរគ្នាទៅវិញទៅមកណា {partner}!`,
    `ចិត្តល្អរបស់ {partner} ធ្វើឱ្យ${ceremonyNameKm}ថ្ងៃនេះកាន់តែមានន័យ!`,
  ],
  farewellsKm: [
    `សូមឱ្យ {partner} ត្រឡប់ទៅវិញប្រកបដោយសេចក្តីសុខ! ជួបគ្នាលើកក្រោយ!`,
    `អរគុណ {partner} ដែលមកធ្វើបុណ្យជាមួយខ្ញុំ! លាហើយ {partner}!`,
    `ជម្រាបលា {partner}! សូមបុណ្យកុសលតាមជួយថែរក្សា {partner} ជានិច្ច!`,
  ],
});

const KHMER_CHINESE_NEW_YEAR_PACK: SmartBackgroundDialoguePack = {
  topic: "happy_celebrate",
  emotion: "excited",
  openingsKm: [
    "សួស្តីចូលឆ្នាំចិន {partner}! សូមជូនពរ {partner} រកស៊ីមានបាននិងសុខភាពល្អ!",
    "អេ៎ {partner}! ថ្ងៃចូលឆ្នាំចិនបានជួប {partner} នៅមុខផ្ទះគោមក្រហមសប្បាយណាស់!",
    "ជម្រាបសួរ {partner}! ថ្ងៃនេះ {partner} មកជូនពរគ្នានិងជួបជុំជាមួយខ្ញុំមែនទេ?",
    "សួស្តី {partner}! មើល {partner} សប្បាយរីករាយណាស់ក្នុងពិធីចូលឆ្នាំចិននេះ!",
  ],
  repliesKm: [
    "អរគុណ {partner}! ខ្ញុំក៏ជូនពរ {partner} និងគ្រួសារជួបតែលាភសំណាងពេញមួយឆ្នាំ!",
    "មែនហើយ {partner}! ឱ្យតែដល់ចូលឆ្នាំចិន បានជួបសើចជាមួយ {partner} គឺកក់ក្តៅណាស់!",
    "តោះ {partner} ឈរជជែកលេងក្រោមគោមក្រហមនេះជាមួយខ្ញុំបន្តិច!",
    "ខ្ញុំសប្បាយចិត្តណាស់ដែល {partner} នៅតែរាប់អានជិតស្និទ្ធជាមួយខ្ញុំរហូតមក!",
    "អរគុណ {partner} ចំពោះពាក្យជូនពរដ៏ល្អ! ខ្ញុំក៏សូមជូនពរ {partner} ដូចគ្នា!",
    "ឆ្នាំថ្មីនេះ យើងជួយគ្នានិងសហការគ្នាឱ្យកាន់តែល្អជាងមុនណា {partner}!",
    "មុខមាត់ {partner} ស្រស់បំព្រងណាស់ថ្ងៃនេះ! ពិតជាមានរាសីល្អមែន!",
    "អរគុណ {partner} ដែលចំណាយពេលមកលេងជាមួយខ្ញុំក្នុងថ្ងៃជួបជុំនេះ!",
  ],
  farewellsKm: [
    "សូមឱ្យ {partner} មានសំណាងល្អពេញមួយឆ្នាំ! ជួបគ្នាលើកក្រោយ!",
    "អរគុណ {partner} ដែលមកជូនពរគ្នា! ធ្វើដំណើរសុវត្ថិភាពណា {partner}!",
    "លាហើយ {partner}! សង្ឃឹមថាឆ្នាំក្រោយយើងជួបជុំគ្នាសប្បាយជាងនេះទៀត!",
  ],
};

const KHMER_CHROT_PREAH_NONGKOAL_PACK: SmartBackgroundDialoguePack = {
  topic: "happy_celebrate",
  emotion: "grateful",
  openingsKm: [
    "ជម្រាបសួរ {partner}! ខ្ញុំរីករាយណាស់ដែលបានជួប {partner} ក្នុងព្រះរាជពិធីច្រត់ព្រះនង្គ័ល!",
    "សួស្តី {partner}! តោះយើងឈរទស្សនាព្រះរាជពិធីនៅខែពិសាខនេះជាមួយគ្នា!",
    "ជម្រាបសួរ {partner}! ពិធីឆ្នាំនេះមាន {partner} មកមើលជាមួយ កាន់តែអធិកអធម!",
  ],
  repliesKm: [
    "មែនហើយ {partner}! សង្ឃឹមថាឆ្នាំនេះយើងទាំងពីរនិងអ្នកភូមិមានភោគផលសម្បូរសប្បាយ!",
    "អរគុណ {partner} ដែលមកមើលព្រះរាជពិធីច្រត់ព្រះនង្គ័លជាមួយខ្ញុំ!",
    "ខ្ញុំសប្បាយចិត្តណាស់ដែលបានឈរនិយាយរំលឹកទំនៀមទម្លាប់ខ្មែរជាមួយ {partner}!",
    "សូមជូនពរ {partner} ប្រកបការងារនិងដាំដុះបានផលល្អក្នុងរដូវថ្មីនេះ!",
    "តោះ {partner} ឈរជិតខ្ញុំបន្តិច កុំឱ្យវង្វេងគ្នាក្នុងហ្វូងមនុស្ស!",
    "បានជួប {partner} នៅទីនេះធ្វើឱ្យពិធីកាន់តែមានអត្ថន័យ!",
  ],
  farewellsKm: [
    "លាហើយ {partner}! សូមឱ្យរដូវថ្មីនេះនាំលាភល្អដល់ {partner}!",
    "អរគុណ {partner} ដែលមកទស្សនាជាមួយខ្ញុំ! ជួបគ្នាលើកក្រោយ!",
  ],
};

const KHMER_BON_DAR_LEAN_PACK: SmartBackgroundDialoguePack = {
  topic: "gratitude_compliment",
  emotion: "joy_happy",
  openingsKm: [
    "សួស្តី {partner}! អបអរសាទរបុណ្យដារលាន! ឆ្នាំនេះយើងជួបជុំគ្នានៅទីនេះសប្បាយណាស់!",
    "ជម្រាបសួរ {partner}! ប្រមូលផលរួចហើយ ខ្ញុំរីករាយណាស់ដែលបានជួប {partner}!",
    "សួស្តី {partner}! តោះយើងចូលរួមសម្តែងការដឹងគុណព្រះមេជាមួយគ្នាណា!",
  ],
  repliesKm: [
    "អរគុណ {partner}! កម្លាំងញើសឈាមរបស់យើងបានផលល្អណាស់ ខ្ញុំសប្បាយជំនួស {partner}!",
    "មែនហើយ {partner}! បុណ្យដារលានជួបជុំគ្នាចឹង ទើបភូមិយើងកក់ក្តៅ!",
    "ខ្ញុំអរគុណ {partner} ដែលតែងជួយយកអាសាគ្នាក្នុងរដូវច្រូតកាត់កន្លងមក!",
    "តោះ {partner} អង្គុយជជែកលេងក្រោមដើមឈើធំនេះជាមួយខ្ញុំបន្តិច!",
    "សូមជូនពរ {partner} ឆ្នាំក្រោយទទួលបានផលស្រូវកាន់តែច្រើន!",
    "បានអបអរសាទរជាមួយ {partner} បែបនេះ បាត់អស់ភាពនឿយហត់ហើយ!",
  ],
  farewellsKm: [
    "លាហើយ {partner}! សម្រាកឱ្យស្រួលបន្ទាប់ពីបុណ្យដារលានណា!",
    "អរគុណ {partner} ដែលមកជុំគ្នាថ្ងៃនេះ! ជួបគ្នាលើកក្រោយ!",
  ],
};

const KHMER_LEANG_NEAK_TA_PACK: SmartBackgroundDialoguePack = {
  topic: "gratitude_compliment",
  emotion: "calm_peaceful",
  openingsKm: [
    "ជម្រាបសួរ {partner}! ថ្ងៃនេះសហគមន៍យើងមានបុណ្យឡើងអ្នកតា បានជួប {partner} ល្អណាស់!",
    "សួស្តី {partner}! តោះយើងមករួមពិធីតាមទំនៀមទម្លាប់សហគមន៍យើងជាមួយគ្នា!",
    "ជម្រាបសួរ {partner}! ចិត្តជ្រះថ្លាណាស់ដែលបានឃើញ {partner} មកចូលរួម!",
  ],
  repliesKm: [
    "មែនហើយ {partner}! សហគមន៍យើងសាមគ្គីគ្នាចឹង ធ្វើឱ្យខ្ញុំកក់ក្តៅចិត្តណាស់!",
    "សូមឱ្យ {partner} និងគ្រួសារជួបតែសេចក្តីសុខនិងការការពារល្អជានិច្ច!",
    "អរគុណ {partner} ដែលតែងគោរពនិងរក្សាទំនៀមទម្លាប់ជាមួយខ្ញុំ!",
    "បានឈរនិយាយរកគ្នាជាមួយ {partner} នៅទីនេះ ពិតជាមានន័យណាស់!",
    "តោះ {partner} ជួយមើលគ្នានិងជូនពរគ្នាឱ្យបានសុខសប្បាយ!",
    "កាយវិការដ៏សង្រួមរបស់ {partner} ធ្វើឱ្យខ្ញុំកោតសរសើរណាស់!",
  ],
  farewellsKm: [
    "លាហើយ {partner}! សូមសេចក្តីសុខតាមថែរក្សា {partner} ជានិច្ច!",
    "អរគុណ {partner} ដែលមកជួបជុំថ្ងៃនេះ! ជួបគ្នាពេលក្រោយ!",
  ],
};

const KHMER_SEN_DONTA_PACK: SmartBackgroundDialoguePack = {
  topic: "memory_nostalgia",
  emotion: "loving_affectionate",
  openingsKm: [
    "ជម្រាបសួរ {partner}! សប្បាយចិត្តណាស់ដែល {partner} មកជួបជុំក្នុងពិធីគ្រួសារថ្ងៃនេះ!",
    "សួស្តី {partner}! អរគុណ {partner} ដែលមកសែនដូនតានិងជូនពរគ្នានៅទីនេះ!",
    "ជម្រាបសួរ {partner}! ថ្ងៃឡើងផ្ទះនិងបង្កក់សិរី មាន {partner} មកចូលរួមពិតជាកក់ក្តៅ!",
  ],
  repliesKm: [
    "អរគុណ {partner}! សូមជូនពរ {partner} មានសិរីសួស្តី ចម្រុងចម្រើនជានិច្ច!",
    "មែនហើយ {partner}! ពិធីគ្រួសារខ្មែរបានជួប {partner} ចឹង ធ្វើឱ្យចិត្តរំភើបណាស់!",
    "ខ្ញុំចាំមិនភ្លេចទេទឹកចិត្តល្អរបស់ {partner} ដែលតែងជួយគ្រួសារខ្ញុំ!",
    "តោះ {partner} អង្គុយជិតខ្ញុំមក យើងជូនពរនិងរំលឹកអនុស្សាវរីយ៍ល្អៗ!",
    "ឃើញ {partner} ញញឹមកក់ក្តៅចឹង ខ្ញុំក៏ធូរចិត្តនិងសប្បាយតាមដែរ!",
    "សង្ឃឹមថា {partner} និងគ្រួសារសុខសប្បាយជាដរាប!",
  ],
  farewellsKm: [
    "អរគុណ {partner} ដែលមកជួបជុំថ្ងៃនេះ! ត្រឡប់ទៅផ្ទះសុវត្ថិភាពណា!",
    "ជម្រាបលា {partner}! សិរីសួស្តីជូន {partner} ជានិច្ច!",
  ],
};

const HERITAGE_TEMPLE_PACK = (placeKm: string): SmartBackgroundDialoguePack => ({
  topic: "weather_scenery",
  emotion: "calm_peaceful",
  openingsKm: [
    `ជម្រាបសួរ {partner}! បានមកដើរទស្សនា${placeKm}ជាមួយ {partner} ពិតជាអស្ចារ្យ!`,
    `សួស្តី {partner}! មើលសម្រស់${placeKm}ក្បែរខ្ញុំមក {partner} ពេញចិត្តអត់?`,
    `ជម្រាបសួរ {partner}! ខ្ញុំរីករាយណាស់ដែលបានឈរជជែកជាមួយ {partner} នៅ${placeKm}!`,
  ],
  repliesKm: [
    `មែនហើយ {partner}! នៅ${placeKm}នេះ មាន {partner} កំដរកាន់តែស្រស់ស្រាយ!`,
    `ខ្ញុំកោតសរសើរសម្រស់${placeKm}ណាស់ ហើយរឹតតែសប្បាយដែលបានមើលជាមួយ {partner}!`,
    `តោះ {partner} ដើរយឺតៗជជែកគ្នានៅទីនេះ! ខ្ញុំចង់ស្តាប់អារម្មណ៍របស់ {partner}!`,
    `នៅក្បែរ {partner} ក្នុងបរិយាកាសស្ងប់ស្ងាត់បែបនេះ អារម្មណ៍ធូរស្រាលណាស់!`,
    `អរគុណ {partner} ដែលចំណាយពេលមកទស្សនាជាមួយខ្ញុំថ្ងៃនេះ!`,
    `ថ្ងៃក្រោយយើងមកដើរលេង${placeKm}នេះជាមួយគ្នាទៀតណា {partner}!`,
  ],
  farewellsKm: [
    `លាហើយ {partner}! អនុស្សាវរីយ៍នៅ${placeKm}ជាមួយ {partner} ល្អណាស់!`,
    `អរគុណ {partner} ដែលដើរលេងជាមួយខ្ញុំ! ជួបគ្នាលើកក្រោយ!`,
  ],
});

const SCHOOL_PACK = (placeKm: string): SmartBackgroundDialoguePack => ({
  topic: "curious_story",
  emotion: "joy_happy",
  openingsKm: [
    `សួស្តី {partner}! ថ្ងៃនេះមកដល់${placeKm}ហើយ {partner} រៀនបានល្អអត់?`,
    `អេ៎ {partner}! តោះយើងអង្គុយជជែកនិងជួយរំលឹកមេរៀនគ្នានៅ${placeKm}!`,
    `សួស្តី {partner}! ខ្ញុំកំពុងរង់ចាំ {partner} ដើម្បីរៀនជាមួយគ្នា!`,
  ],
  repliesKm: [
    `អរគុណ {partner} ដែលតែងជួយពន្យល់មេរៀនឱ្យខ្ញុំ! មាន {partner} រៀនឆាប់យល់ណាស់!`,
    `មែនហើយ {partner}! យើងខំប្រឹងរៀនជាមួយគ្នានៅ${placeKm}នេះ ដើម្បីអនាគតល្អ!`,
    `{partner} ឆ្លាតហើយចិត្តល្អទៀត! ខ្ញុំសប្បាយណាស់ដែលបានរួមថ្នាក់ជាមួយ {partner}!`,
    `បើ {partner} មានចំណុចណាមិនទាន់យល់ ប្រាប់ខ្ញុំបាន យើងជួយគ្នាគិត!`,
    `ថ្ងៃនេះ {partner} មើលទៅតាំងចិត្តរៀនណាស់! ខ្ញុំក៏ចង់ប្រឹងតាម {partner} ដែរ!`,
    `បានជជែកសើចជាមួយ {partner} នៅ${placeKm} ធ្វើឱ្យបាត់ភាពតានតឹង!`,
  ],
  farewellsKm: [
    `បាយបាយ {partner}! ស្អែកជួបគ្នានៅ${placeKm}ទៀតណា!`,
    `អរគុណ {partner} ដែលរៀនជាមួយខ្ញុំថ្ងៃនេះ! លាហើយ {partner}!`,
  ],
});

const VILLAGE_HOME_PACK = (placeKm: string): SmartBackgroundDialoguePack => ({
  topic: "greeting_wellbeing",
  emotion: "calm_peaceful",
  openingsKm: [
    `ជម្រាបសួរ {partner}! ថ្ងៃនេះ {partner} មកលេង${placeKm}ជាមួយខ្ញុំសុខសប្បាយទេ?`,
    `សួស្តី {partner}! កក់ក្តៅណាស់ដែលបានជួប {partner} នៅ${placeKm}នេះ!`,
    `អេ៎ {partner}! មកអង្គុយជជែកលេងក្បែរខ្ញុំនៅ${placeKm}បន្តិចមក!`,
  ],
  repliesKm: [
    `ខ្ញុំសុខសប្បាយល្អទេ {partner}! បានឃើញ {partner} មកលេងចឹង រឹតតែរីករាយ!`,
    `មែនហើយ {partner}! នៅ${placeKm}នេះស្ងប់ស្ងាត់ហើយកក់ក្តៅដូចផ្ទះយើងអ៊ីចឹង!`,
    `អរគុណ {partner} ដែលតែងនឹករលឹកនិងសួរសុខទុក្ខខ្ញុំជានិច្ច!`,
    `ចុះ {partner} វិញមួយរយៈនេះសម្រាកគ្រប់គ្រាន់អត់? ថែសុខភាពផងណា {partner}!`,
    `និយាយលេងជាមួយ {partner} នៅទីនេះ ធ្វើឱ្យអារម្មណ៍ស្រស់ស្រាយណាស់!`,
    `ថ្ងៃណា {partner} ទំនេរ កុំភ្លេចមកអង្គុយលេងជាមួយខ្ញុំនៅ${placeKm}ទៀតណា!`,
  ],
  farewellsKm: [
    `លាហើយ {partner}! សូមឱ្យ {partner} សុខសប្បាយនិងជួបគ្នាឆាប់ៗ!`,
    `អរគុណ {partner} ដែលមកជជែកលេងជាមួយខ្ញុំនៅ${placeKm}!`,
  ],
});

const NATURE_WILDLIFE_PACK = (placeKm: string): SmartBackgroundDialoguePack => ({
  topic: "animals_nature",
  emotion: "calm_peaceful",
  openingsKm: [
    `សួស្តី {partner}! ថ្ងៃនេះនៅ${placeKm}ស្ងប់ស្ងាត់ណាស់ {partner} សុខសប្បាយទេ?`,
    `អេ៎ {partner}! តោះយើងដើរលេងជិតគ្នានៅ${placeKm}នេះ!`,
    `សួស្តី {partner}! បានជួប {partner} នៅ${placeKm}ខ្ញុំរីករាយណាស់!`,
  ],
  repliesKm: [
    `ខ្ញុំសប្បាយណាស់ដែលបាននៅក្បែរ {partner} ក្នុង${placeKm}នេះ!`,
    `មែនហើយ {partner}! ខ្យល់ធម្មជាតិនៅទីនេះត្រជាក់ស្រួល ដើរជាមួយ {partner} អត់ហត់សោះ!`,
    `យើងមើលថែគ្នាណា {partner}! នៅក្នុង${placeKm}នេះពួកយើងជាមិត្តជិតស្និទ្ធ!`,
    `{partner} មើលទៅស្ងប់ចិត្តនិងស្រស់ស្រាយណាស់ថ្ងៃនេះ!`,
    `អរគុណ {partner} ដែលដើរជាមួយខ្ញុំ! ខ្ញុំចូលចិត្តស្តាប់សំឡេង {partner}!`,
    `តោះឈប់សម្រាកជិតគ្នាបន្តិចណា {partner} ឱ្យមានកម្លាំងដើរទៀត!`,
  ],
  farewellsKm: [
    `លាហើយ {partner}! ថែខ្លួនឱ្យល្អនៅ${placeKm}នេះណា!`,
    `សប្បាយណាស់ថ្ងៃនេះ {partner}! ជួបគ្នាលើកក្រោយ!`,
  ],
});

const MARKET_STREET_PACK = (placeKm: string): SmartBackgroundDialoguePack => ({
  topic: "plan_invite",
  emotion: "joy_happy",
  openingsKm: [
    `សួស្តី {partner}! ថ្ងៃនេះ {partner} មកដើរលេង${placeKm}ជាមួយខ្ញុំសប្បាយណាស់!`,
    `អេ៎ {partner}! តោះយើងដើរក្បែរគ្នានៅ${placeKm} មើលអ្វីដែល {partner} ចូលចិត្ត!`,
    `ជម្រាបសួរ {partner}! ចៃដន្យណាស់បានជួប {partner} នៅ${placeKm}ថ្ងៃនេះ!`,
  ],
  repliesKm: [
    `មែនហើយ {partner}! ដើរ${placeKm}ជាមួយ {partner} សប្បាយជាងដើរម្នាក់ឯងឆ្ងាយ!`,
    `{partner} ចង់រកអ្វីនៅទីនេះ? ប្រាប់ខ្ញុំមក ខ្ញុំជួយដើររកជាមួយ {partner}!`,
    `ហាហា មាន {partner} ជជែកសើចតាមផ្លូវ ខ្ញុំដើរអត់ដឹងហត់សោះ!`,
    `កុំដើរឃ្លាតឆ្ងាយពេកណា {partner} ខ្លាចវង្វេងគ្នាក្នុង${placeKm}!`,
    `អរគុណ {partner} ដែលកំដរខ្ញុំដើរលេងថ្ងៃនេះ! {partner} ចិត្តល្អណាស់!`,
    `បើ {partner} ហត់ ចាំយើងឈប់សម្រាកជជែកគ្នានៅទីនេះសិនណា!`,
  ],
  farewellsKm: [
    `បាយបាយ {partner}! លើកក្រោយមកដើរ${placeKm}ជាមួយខ្ញុំទៀតណា!`,
    `អរគុណ {partner} ដែលដើរជាមួយខ្ញុំ! ត្រឡប់ទៅផ្ទះសុវត្ថិភាព!`,
  ],
});

const TRAIN_STATION_PACK: SmartBackgroundDialoguePack = {
  topic: "plan_invite",
  emotion: "excited",
  openingsKm: [
    "សួស្តី {partner}! ថ្ងៃនេះ {partner} ត្រៀមចេញដំណើរនៅស្ថានីយរថភ្លើងជាមួយខ្ញុំហើយនៅ?",
    "អេ៎ {partner}! ខ្ញុំកំពុងចាំ {partner} នៅស្ថានីយរថភ្លើងនេះល្មម!",
    "ជម្រាបសួរ {partner}! បានជួប {partner} មុនឡើងរថភ្លើងខ្ញុំសប្បាយចិត្តណាស់!",
  ],
  repliesKm: [
    "មែនហើយ {partner}! មាន {partner} រួមដំណើរជាមួយ ខ្ញុំអត់បារម្ភសោះ!",
    "កុំភ្លេចពិនិត្យអីវ៉ាន់និងសំបុត្រឱ្យស្រួលណា {partner}! ខ្ញុំជួយមើលឱ្យ!",
    "ឈរជិតខ្ញុំនៅស្ថានីយនេះមក {partner} ពេលរថភ្លើងមកយើងឡើងជាមួយគ្នា!",
    "អរគុណ {partner} ដែលតែងតែធ្វើដំណើរកំដរខ្ញុំ!",
    "តើ {partner} រំភើបអត់ពេលបានជិះរថភ្លើងជាមួយគ្នាថ្ងៃនេះ?",
    "ជជែកជាមួយ {partner} ភ្លែតៗ ពេលរង់ចាំរថភ្លើងឆាប់ដល់ណាស់!",
  ],
  farewellsKm: [
    "ធ្វើដំណើរសុវត្ថិភាពណា {partner}! ជួបគ្នានៅចុងផ្លូវ!",
    "អរគុណ {partner} ដែលរួមដំណើរជាមួយខ្ញុំ! លាហើយ {partner}!",
  ],
};

const STUDIO_NIGHT_PACK: SmartBackgroundDialoguePack = {
  topic: "curious_story",
  emotion: "calm_peaceful",
  openingsKm: [
    "សួស្តី {partner}! ថ្ងៃនេះនៅស្ទូឌីយោរាត្រី មានតែពួកយើងជជែកគ្នាស្ងប់ៗល្អណាស់!",
    "អេ៎ {partner}! {partner} ត្រៀមខ្លួននិយាយរឿងល្អៗជាមួយខ្ញុំនៅឆាកនេះហើយនៅ?",
    "ជម្រាបសួរ {partner}! សប្បាយចិត្តណាស់ដែលបានជួប {partner} នៅស្ទូឌីយោថ្ងៃនេះ!",
  ],
  repliesKm: [
    "ខ្ញុំចូលចិត្តស្តាប់ {partner} និយាយណាស់! {partner} ពន្យល់ច្បាស់ហើយកក់ក្តៅ!",
    "មែនហើយ {partner}! នៅឆាកស្ងាត់បែបនេះ យើងស្តាប់គ្នាបានយល់ជ្រៅណាស់!",
    "អរគុណ {partner} ដែលចែករំលែកអារម្មណ៍ពិតជាមួយខ្ញុំ!",
    "ចុះ {partner} វិញ ថ្ងៃនេះមានអ្វីចង់ប្រាប់ខ្ញុំបន្ថែមអត់?",
    "បានជជែកផ្ទាល់ជាមួយ {partner} បែបនេះ អារម្មណ៍ស្រស់ស្រាយណាស់!",
    "ខ្ញុំគាំទ្រគំនិតរបស់ {partner} ណា! តោះបន្តសន្ទនាគ្នាទៀត!",
  ],
  farewellsKm: [
    "លាហើយ {partner}! អរគុណដែលជជែកជាមួយខ្ញុំនៅស្ទូឌីយោថ្ងៃនេះ!",
    "ជួបគ្នាវគ្គក្រោយណា {partner}! សម្រាកឱ្យស្រួល!",
  ],
};

/**
 * Exhaustive smart casting + location-focused dialogue map for all 52 Story 3D stage backgrounds.
 * Every character ID here is guaranteed valid in STORY3D_CHARACTER_IDS.
 */
export const SMART_BACKGROUND_SOCIAL_CAST: Record<
  Story3DBackgroundId,
  SmartBackgroundCastSpec
> = {
  // 1. Kids Playground & Khmer Pond Pop-Up
  kids_playground_khmer_pond_popup: {
    backgroundId: "kids_playground_khmer_pond_popup",
    placeLabelKm: "សួនកុមារ · ស្រះខ្មែរ (លោតម្តង១)",
    characterIds: ["kh_female_girl_5y", "kh_male_boy_5y", "khmer_kid"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: KIDS_KHMER_POND_PACK,
  },
  kids_playground_khmer_literacy_popup: {
    backgroundId: "kids_playground_khmer_literacy_popup",
    placeLabelKm: "សួនកុមារ · អក្សរសាស្ត្រខ្មែរ",
    characterIds: ["khmer_kid", "kh_female_girl_5y", "kh_male_boy_5y"],
    defaultEmotion: "excited",
    defaultAction: "wave",
    dialoguePack: KIDS_KHMER_LITERACY_PACK,
  },
  kids_playground_khmer_numbers_popup: {
    backgroundId: "kids_playground_khmer_numbers_popup",
    placeLabelKm: "សួនកុមារ · លេខខ្មែរ ១-៩៩",
    characterIds: ["kh_male_boy_5y", "kh_female_girl_5y", "khmer_krama_boy"],
    defaultEmotion: "playful_amused",
    defaultAction: "wave",
    dialoguePack: KIDS_KHMER_NUMBERS_SAFE_PACK,
  },
  kids_playground_srah_popup: {
    backgroundId: "kids_playground_srah_popup",
    placeLabelKm: "សួនកុមារ · ស្រៈខ្មែរ ា-ោះ",
    characterIds: ["kh_female_girl_5y", "khmer_kid", "golden_khmer_boy"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: KIDS_SRAH_PACK,
  },

  // 2. Kids Playground Alphabet & Wildlife
  kids_playground_az_popup: {
    backgroundId: "kids_playground_az_popup",
    placeLabelKm: "សួនកុមារ · អក្សរ A-Z",
    characterIds: ["kh_female_girl_5y", "kh_male_boy_5y", "en_male_boy_5y"],
    defaultEmotion: "excited",
    defaultAction: "wave",
    dialoguePack: KIDS_AZ_PLAYGROUND_PACK,
  },
  kids_playground_alphabet_popup: {
    backgroundId: "kids_playground_alphabet_popup",
    placeLabelKm: "សួនកុមារ · ពន្លឺថ្ងៃ",
    characterIds: ["kh_female_girl_5y", "kh_male_boy_5y", "khmer_kid"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: KIDS_AZ_PLAYGROUND_PACK,
  },
  kids_playground_khmer_alphabet: {
    backgroundId: "kids_playground_khmer_alphabet",
    placeLabelKm: "សួនកុមារ · អក្សរ ក-អ",
    characterIds: ["khmer_kid", "khmer_krama_boy", "kh_female_girl_5y"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: KIDS_KHMER_LITERACY_PACK,
  },
  kids_playground_wildlife: {
    backgroundId: "kids_playground_wildlife",
    placeLabelKm: "សួនកុមារ · ដងទន្លេសត្វព្រៃ",
    characterIds: ["kh_male_boy_5y", "kh_female_girl_5y", "wildlife_deer"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: KIDS_WILDLIFE_PLAYGROUND_PACK,
  },

  // 3. Angkor, Palace, Pagoda & Festivals
  khmer_new_year_sangkran: {
    backgroundId: "khmer_new_year_sangkran",
    placeLabelKm: "បុណ្យចូលឆ្នាំខ្មែរ · សង្ក្រាន្ត",
    characterIds: ["khmer_woman", "khmer_krama_man", "khmer_kid"],
    defaultEmotion: "excited",
    defaultAction: "dance",
    dialoguePack: KHMER_NEW_YEAR_PACK,
  },
  khmer_pchum_ben: {
    backgroundId: "khmer_pchum_ben",
    placeLabelKm: "បុណ្យភ្ជុំបិណ្ឌ",
    characterIds: ["khmer_grandma", "khmer_elder", "khmer_woman"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "bow",
    dialoguePack: KHMER_BUDDHIST_CEREMONY_PACK("បុណ្យភ្ជុំបិណ្ឌ"),
  },
  khmer_bon_om_touk: {
    backgroundId: "khmer_bon_om_touk",
    placeLabelKm: "បុណ្យអុំទូក បណ្តែតប្រទីប",
    characterIds: ["khmer_krama_man", "khmer_woman", "golden_khmer_boy"],
    defaultEmotion: "excited",
    defaultAction: "wave",
    dialoguePack: KHMER_BUDDHIST_CEREMONY_PACK("បុណ្យអុំទូក"),
  },
  khmer_meak_bochea: {
    backgroundId: "khmer_meak_bochea",
    placeLabelKm: "បុណ្យមាឃបូជា",
    characterIds: ["khmer_grandma", "khmer_elder", "khmer_woman"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "bow",
    dialoguePack: KHMER_BUDDHIST_CEREMONY_PACK("បុណ្យមាឃបូជា"),
  },
  khmer_visak_bochea: {
    backgroundId: "khmer_visak_bochea",
    placeLabelKm: "បុណ្យវិសាខបូជា",
    characterIds: ["khmer_grandma", "khmer_elder", "khmer_man"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "bow",
    dialoguePack: KHMER_BUDDHIST_CEREMONY_PACK("បុណ្យវិសាខបូជា"),
  },
  khmer_chol_preah_vossa: {
    backgroundId: "khmer_chol_preah_vossa",
    placeLabelKm: "បុណ្យចូលព្រះវស្សា",
    characterIds: ["khmer_elder", "khmer_grandma", "khmer_woman"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "bow",
    dialoguePack: KHMER_BUDDHIST_CEREMONY_PACK("បុណ្យចូលព្រះវស្សា"),
  },
  khmer_chenh_preah_vossa: {
    backgroundId: "khmer_chenh_preah_vossa",
    placeLabelKm: "បុណ្យចេញព្រះវស្សា",
    characterIds: ["khmer_elder", "khmer_grandma", "khmer_man"],
    defaultEmotion: "grateful",
    defaultAction: "bow",
    dialoguePack: KHMER_BUDDHIST_CEREMONY_PACK("បុណ្យចេញព្រះវស្សា"),
  },
  khmer_kathin_tean: {
    backgroundId: "khmer_kathin_tean",
    placeLabelKm: "បុណ្យកឋិនទាន",
    characterIds: ["khmer_woman", "khmer_man", "khmer_elder"],
    defaultEmotion: "joy_happy",
    defaultAction: "bow",
    dialoguePack: KHMER_BUDDHIST_CEREMONY_PACK("បុណ្យកឋិនទាន"),
  },
  khmer_phka_prak_phnom_khsach_abhisek: {
    backgroundId: "khmer_phka_prak_phnom_khsach_abhisek",
    placeLabelKm: "បុណ្យផ្កាប្រាក់ · ពូនភ្នំខ្សាច់ · អភិសេក",
    characterIds: ["khmer_grandma", "khmer_elder", "khmer_woman"],
    defaultEmotion: "grateful",
    defaultAction: "bow",
    dialoguePack: KHMER_BUDDHIST_CEREMONY_PACK("បុណ្យផ្កាប្រាក់និងអភិសេក"),
  },
  khmer_chrot_preah_nongkoal: {
    backgroundId: "khmer_chrot_preah_nongkoal",
    placeLabelKm: "ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល",
    characterIds: ["apsara", "khmer_elder", "khmer_woman"],
    defaultEmotion: "grateful",
    defaultAction: "bow",
    dialoguePack: KHMER_CHROT_PREAH_NONGKOAL_PACK,
  },
  khmer_bon_dar_lean: {
    backgroundId: "khmer_bon_dar_lean",
    placeLabelKm: "បុណ្យដារលាន",
    characterIds: ["khmer_krama_man", "khmer_woman", "khmer_elder"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: KHMER_BON_DAR_LEAN_PACK,
  },
  khmer_chinese_new_year: {
    backgroundId: "khmer_chinese_new_year",
    placeLabelKm: "បុណ្យចូលឆ្នាំចិន",
    characterIds: ["chinese_man", "chinese_woman", "chinese_elder"],
    defaultEmotion: "excited",
    defaultAction: "wave",
    dialoguePack: KHMER_CHINESE_NEW_YEAR_PACK,
  },
  khmer_leang_neak_ta: {
    backgroundId: "khmer_leang_neak_ta",
    placeLabelKm: "បុណ្យឡើងអ្នកតា · បំបួសនាគ",
    characterIds: ["khmer_elder", "khmer_man", "khmer_woman"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "bow",
    dialoguePack: KHMER_LEANG_NEAK_TA_PACK,
  },
  khmer_sen_donta_housewarming: {
    backgroundId: "khmer_sen_donta_housewarming",
    placeLabelKm: "សែនដូនតា · ឡើងផ្ទះ · កាត់សក់បង្កក់សិរី",
    characterIds: ["khmer_grandma", "khmer_elder", "khmer_woman"],
    defaultEmotion: "loving_affectionate",
    defaultAction: "bow",
    dialoguePack: KHMER_SEN_DONTA_PACK,
  },
  angkor_courtyard: {
    backgroundId: "angkor_courtyard",
    placeLabelKm: "ទីលានប្រាសាទអង្គរ",
    characterIds: ["apsara", "hanuman", "khmer_elder"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "bow",
    dialoguePack: HERITAGE_TEMPLE_PACK("ប្រាសាទអង្គរ"),
  },
  ancient_temple_river: {
    backgroundId: "ancient_temple_river",
    placeLabelKm: "ប្រាសាទបុរាណ & ទឹកហូរសត្វព្រៃ",
    characterIds: ["apsara", "hanuman", "wildlife_deer"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "wave",
    dialoguePack: HERITAGE_TEMPLE_PACK("ប្រាសាទបុរាណ"),
  },
  palace_sunset: {
    backgroundId: "palace_sunset",
    placeLabelKm: "ព្រះបរមរាជវាំង",
    characterIds: ["apsara", "khmer_woman", "khmer_man"],
    defaultEmotion: "grateful",
    defaultAction: "bow",
    dialoguePack: HERITAGE_TEMPLE_PACK("ព្រះបរមរាជវាំង"),
  },
  khmer_pagoda_garden: {
    backgroundId: "khmer_pagoda_garden",
    placeLabelKm: "វត្តអារាមខ្មែរ",
    characterIds: ["khmer_elder", "khmer_grandma", "khmer_woman"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "bow",
    dialoguePack: KHMER_BUDDHIST_CEREMONY_PACK("ទីធ្លាវត្តអារាម"),
  },

  // 4. School & Lotus Pond
  khmer_school_campus: {
    backgroundId: "khmer_school_campus",
    placeLabelKm: "បរិវេណសាលារៀនខ្មែរ",
    characterIds: ["kh_female_teen_14y", "kh_male_teen_14y", "khmer_kid"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: SCHOOL_PACK("សាលារៀន"),
  },
  khmer_classroom: {
    backgroundId: "khmer_classroom",
    placeLabelKm: "បន្ទប់រៀនខ្មែរ",
    characterIds: ["kh_female_adult_38y", "kh_female_teen_14y", "kh_male_teen_14y"],
    defaultEmotion: "joy_happy",
    defaultAction: "talk",
    dialoguePack: SCHOOL_PACK("បន្ទប់រៀន"),
  },
  lotus_pond: {
    backgroundId: "lotus_pond",
    placeLabelKm: "ស្រះផ្កាឈូក",
    characterIds: ["lotus", "khmer_woman", "apsara"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "wave",
    dialoguePack: HERITAGE_TEMPLE_PACK("ស្រះផ្កាឈូក"),
  },

  // 5. Khmer Villages & Countryside
  khmer_village: {
    backgroundId: "khmer_village",
    placeLabelKm: "ភូមិផ្ទះឈើខ្មែរ",
    characterIds: ["khmer_woman", "khmer_man", "khmer_grandma"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: VILLAGE_HOME_PACK("ភូមិផ្ទះឈើ"),
  },
  khmer_millionaire_mansion: {
    backgroundId: "khmer_millionaire_mansion",
    placeLabelKm: "ផ្ទះមហាសេដ្ឋីបុរាណខ្មែរ",
    characterIds: ["kh_male_mid_54y", "kh_female_adult_38y", "khmer_elder"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "talk",
    dialoguePack: VILLAGE_HOME_PACK("ផ្ទះបុរាណ"),
  },
  khmer_living_room: {
    backgroundId: "khmer_living_room",
    placeLabelKm: "បន្ទប់ទទួលភ្ញៀវ",
    characterIds: ["kh_female_adult_38y", "kh_male_adult_38y", "kh_female_girl_5y"],
    defaultEmotion: "loving_affectionate",
    defaultAction: "talk",
    dialoguePack: VILLAGE_HOME_PACK("បន្ទប់ទទួលភ្ញៀវ"),
  },
  khmer_lakeside_village: {
    backgroundId: "khmer_lakeside_village",
    placeLabelKm: "ភូមិមាត់បឹងខ្មែរ",
    characterIds: ["khmer_krama_man", "khmer_woman", "khmer_krama_boy"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "wave",
    dialoguePack: VILLAGE_HOME_PACK("ភូមិមាត់បឹង"),
  },
  rainy_ancient_village: {
    backgroundId: "rainy_ancient_village",
    placeLabelKm: "ភូមិបុរាណមេឃភ្លៀង",
    characterIds: ["khmer_grandma", "khmer_krama_boy", "khmer_woman"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "talk",
    dialoguePack: VILLAGE_HOME_PACK("ភូមិបុរាណ"),
  },
  rice_field: {
    backgroundId: "rice_field",
    placeLabelKm: "វាលស្រែខ្មែរ",
    characterIds: ["khmer_krama_man", "khmer_woman", "khmer_elder"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: VILLAGE_HOME_PACK("វាលស្រែ"),
  },

  // 6. Mountains, Waterfall & Misty Lakes
  mountain_waterfall: {
    backgroundId: "mountain_waterfall",
    placeLabelKm: "ភ្នំ & ទឹកជ្រោះ",
    characterIds: ["kh_male_young_23y", "kh_female_young_22y", "wildlife_deer"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "wave",
    dialoguePack: NATURE_WILDLIFE_PACK("ទឹកជ្រោះ"),
  },
  forest_mountains: {
    backgroundId: "forest_mountains",
    placeLabelKm: "ព្រៃភ្នំអ័ព្ទ",
    characterIds: ["kh_male_young_23y", "kh_female_young_22y", "wildlife_eagle"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "wave",
    dialoguePack: NATURE_WILDLIFE_PACK("ព្រៃភ្នំ"),
  },
  misty_dawn_lake: {
    backgroundId: "misty_dawn_lake",
    placeLabelKm: "បឹងអ័ព្ទពេលព្រឹក",
    characterIds: ["khmer_woman", "lotus", "wildlife_bird_family"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "wave",
    dialoguePack: NATURE_WILDLIFE_PACK("បឹងអ័ព្ទ"),
  },
  bamboo_moon: {
    backgroundId: "bamboo_moon",
    placeLabelKm: "ព្រៃឫស្សីចន្ទ្រា",
    characterIds: ["hanuman", "apsara", "khmer_woman"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "bow",
    dialoguePack: NATURE_WILDLIFE_PACK("ព្រៃឫស្សី"),
  },

  // 7. Deep Jungle & Wildlife River
  music_nature_festival: {
    backgroundId: "music_nature_festival",
    placeLabelKm: "ឆាកតន្ត្រី & ព្រៃធម្មជាតិ",
    characterIds: ["kh_female_young_22y", "kh_male_young_23y", "khmer_krama_man"],
    defaultEmotion: "excited",
    defaultAction: "dance",
    dialoguePack: NATURE_WILDLIFE_PACK("ឆាកតន្ត្រីធម្មជាតិ"),
  },
  living_nature_sanctuary: {
    backgroundId: "living_nature_sanctuary",
    placeLabelKm: "ព្រៃធម្មជាតិ & ទន្លេរស់រវើក",
    characterIds: ["wildlife_deer", "wildlife_elephant", "wildlife_rabbit"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "idle",
    dialoguePack: NATURE_WILDLIFE_PACK("ព្រៃធម្មជាតិ"),
  },
  deep_jungle_wildlife: {
    backgroundId: "deep_jungle_wildlife",
    placeLabelKm: "ព្រៃជ្រៅ & សត្វព្រៃ",
    characterIds: ["wildlife_deer", "wildlife_elephant", "wildlife_monkey"],
    defaultEmotion: "joy_happy",
    defaultAction: "idle",
    dialoguePack: NATURE_WILDLIFE_PACK("ព្រៃជ្រៅ"),
  },
  deep_jungle_village_lake: {
    backgroundId: "deep_jungle_village_lake",
    placeLabelKm: "ភូមិព្រៃជ្រៅ · បឹង",
    characterIds: ["wildlife_deer", "khmer_krama_man", "khmer_krama_boy"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "wave",
    dialoguePack: NATURE_WILDLIFE_PACK("ភូមិព្រៃជ្រៅ"),
  },
  wildlife_river_courtyard: {
    backgroundId: "wildlife_river_courtyard",
    placeLabelKm: "ដងទន្លេ & ទីធ្លាសត្វព្រៃ",
    characterIds: ["wildlife_elephant_family", "wildlife_deer", "wildlife_bird_family"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "idle",
    dialoguePack: NATURE_WILDLIFE_PACK("ដងទន្លេសត្វព្រៃ"),
  },

  // 8. Khmer & Asian Market Streets
  khmer_market_street: {
    backgroundId: "khmer_market_street",
    placeLabelKm: "ផ្សារខ្មែរ",
    characterIds: ["khmer_woman", "khmer_man", "khmer_grandma"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: MARKET_STREET_PACK("ផ្សារខ្មែរ"),
  },
  chinese_market_street: {
    backgroundId: "chinese_market_street",
    placeLabelKm: "ផ្លូវផ្សារចិន",
    characterIds: ["chinese_woman", "chinese_man", "chinese_elder"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: MARKET_STREET_PACK("ផ្លូវផ្សារចិន"),
  },
  korean_market_street: {
    backgroundId: "korean_market_street",
    placeLabelKm: "ផ្លូវផ្សារកូរ៉េ",
    characterIds: ["kr_female_young_22y", "kr_male_young_23y", "kr_female_adult_38y"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: MARKET_STREET_PACK("ផ្លូវផ្សារកូរ៉េ"),
  },
  asian_market_street: {
    backgroundId: "asian_market_street",
    placeLabelKm: "ផ្លូវផ្សារអាស៊ី",
    characterIds: ["japanese_woman", "th_female_young_22y", "vn_female_young_22y"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: MARKET_STREET_PACK("ផ្លូវផ្សារអាស៊ី"),
  },

  // 9. World & Modern Cities
  european_market_street: {
    backgroundId: "european_market_street",
    placeLabelKm: "ផ្លូវផ្សារអឺរ៉ុប",
    characterIds: ["fr_female_young_22y", "en_male_adult_38y", "fr_male_adult_38y"],
    defaultEmotion: "joy_happy",
    defaultAction: "wave",
    dialoguePack: MARKET_STREET_PACK("ផ្លូវផ្សារអឺរ៉ុប"),
  },
  highrise_market_street: {
    backgroundId: "highrise_market_street",
    placeLabelKm: "ទីក្រុងទំនើប · អគារខ្ពស់ៗ",
    characterIds: ["us_female_young_22y", "us_male_young_23y", "jp_female_young_22y"],
    defaultEmotion: "excited",
    defaultAction: "wave",
    dialoguePack: MARKET_STREET_PACK("ទីក្រុងទំនើប"),
  },
  khmer_train_station: {
    backgroundId: "khmer_train_station",
    placeLabelKm: "ស្ថានីយ & ផ្លូវរថភ្លើងខ្មែរ",
    characterIds: ["kh_male_young_23y", "kh_female_young_22y", "khmer_elder"],
    defaultEmotion: "excited",
    defaultAction: "wave",
    dialoguePack: TRAIN_STATION_PACK,
  },

  // 10. Studio Night
  studio_night: {
    backgroundId: "studio_night",
    placeLabelKm: "ស្ទូឌីយោ · ពេលយប់",
    characterIds: ["kh_female_young_22y", "kh_male_young_23y"],
    defaultEmotion: "calm_peaceful",
    defaultAction: "talk",
    dialoguePack: STUDIO_NIGHT_PACK,
  },
};

export function getSmartSocialCastSpec(
  backgroundId: Story3DBackgroundId
): SmartBackgroundCastSpec {
  return (
    SMART_BACKGROUND_SOCIAL_CAST[backgroundId] ??
    SMART_BACKGROUND_SOCIAL_CAST.kids_playground_khmer_pond_popup
  );
}

/**
 * Generates well-spaced, obstacle-free actors tailored to the selected 3D background,
 * positioned facing one another so Social Life immediately sparks coherent peer interaction.
 */
export function buildSmartActorsForBackground(
  backgroundId: Story3DBackgroundId,
  existingActors: readonly Story3DActor[] = []
): Story3DActor[] {
  const spec = getSmartSocialCastSpec(backgroundId);
  const count = spec.characterIds.length;
  // Preserve any vehicle actors the user intentionally placed? Keep smart human/wildlife cast clean
  const radiusRing = count <= 2 ? 1.15 : 1.45;
  const centerZ = 0.25;
  const nowSeed = existingActors.length;

  return spec.characterIds.map((characterId, idx) => {
    const actor = createStory3DActor(characterId, nowSeed + idx);
    // Spread evenly around a friendly conversational semi-circle facing the center
    const angle =
      count === 2
        ? idx === 0
          ? Math.PI * 0.96
          : Math.PI * 0.04
        : Math.PI * 0.12 + (idx / Math.max(1, count - 1)) * Math.PI * 0.76;
    let rawX = Math.cos(angle) * radiusRing;
    let rawZ = centerZ + Math.sin(angle) * (radiusRing * 0.55);

    const clamped = clampOutOfStageObstacles(backgroundId, rawX, rawZ, 0.44);
    rawX = clamped.x;
    rawZ = clamped.z;

    // Gentle fallback toward open central floor if landing in water
    const terrain = resolveStageTerrain(backgroundId, rawX, rawZ);
    if (terrain.kind === "water") {
      const safe = clampOutOfStageObstacles(backgroundId, (idx - (count - 1) / 2) * 1.1, 0.2, 0.44);
      rawX = safe.x;
      rawZ = safe.z;
    }

    const yawToCenter = Math.atan2(-rawX, centerZ - rawZ);

    return {
      ...actor,
      id: `smart_${backgroundId}_${idx}_${Date.now().toString(36)}`,
      x: Number(rawX.toFixed(2)),
      z: Number(rawZ.toFixed(2)),
      facingYaw: Number(yawToCenter.toFixed(3)),
      emotion: spec.defaultEmotion,
      action: spec.defaultAction,
      isSpeaking: false,
    };
  });
}

/**
 * Formats a concise Khmer summary label of the auto-selected cast for UI toast feedback.
 */
export function formatSmartCastSummaryKm(backgroundId: Story3DBackgroundId): string {
  const spec = getSmartSocialCastSpec(backgroundId);
  const names = spec.characterIds
    .map((id) => cleanSpokenCharacterNameKm(getStory3DCharacterMeta(id).nameKm))
    .filter(Boolean);
  return names.join(" · ");
}

function normalizeLineKey(text: string): string {
  return String(text || "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/[!?។….,\s]+/gu, "")
    .trim()
    .toLowerCase();
}

function renderSmartTemplateWithoutPartnerName(template: string): string {
  return template
    .replace(/\{partner\}\s*ជាមិត្ត/gu, "អ្នកជាមិត្ត")
    .replace(
      /(សួស្តី|សួស្ដី|ជម្រាបសួរ|អរុណសួស្តី|អរុណសួស្ដី|ទិវាសួស្តី|ទិវាសួស្ដី|សាយ័ណ្ហសួស្តី|សាយ័ណ្ហសួស្ដី|អេ៎|អូ៎|យេ|បាយបាយ|លាហើយ|តោះ)\s+\{partner\}([!！។, ]*)/gu,
      "$1$2"
    )
    .replace(/\s+\{partner\}([!！?？។]+)$/gu, "$1")
    .replace(/\s+\{partner\}([!！?？។,]+)/gu, "$1")
    .replace(/\{partner\}/gu, "អ្នក")
    .replace(/\s+([!！?？។,])/gu, "$1")
    .replace(/[ ]{2,}/g, " ")
    .trim();
}

/**
 * Selects a natural, peer-focused, location-aware Khmer dialogue line strictly talking
 * about the partner character and their shared current 3D background.
 */
export function pickSmartBackgroundDialogueLine(params: {
  backgroundId: Story3DBackgroundId;
  mode: "opening" | "reply" | "farewell";
  partnerNameKm?: string | null;
  /** When false, replaces partner character names with natural Khmer wording without saying the name. Defaults to true. */
  addressByName?: boolean;
  blockedAll?: ReadonlySet<string>;
  pairRecentOnly?: ReadonlySet<string>;
  randValue?: number;
}): { textKm: string; topic: SocialDialogueTopic; emotion: DollEmotion } | null {
  const spec = SMART_BACKGROUND_SOCIAL_CAST[params.backgroundId];
  if (!spec) return null;
  const pack = spec.dialoguePack;
  const pool =
    params.mode === "opening"
      ? pack.openingsKm
      : params.mode === "farewell"
        ? pack.farewellsKm
        : pack.repliesKm;
  if (!pool || pool.length === 0) return null;

  const useName = params.addressByName !== false;
  const cleanPartner = useName
    ? cleanSpokenCharacterNameKm(params.partnerNameKm) || ""
    : "";
  const rendered = pool.map((tpl) =>
    useName && cleanPartner
      ? tpl.replaceAll("{partner}", cleanPartner)
      : renderSmartTemplateWithoutPartnerName(tpl)
  );

  const blockedAll = params.blockedAll ?? new Set<string>();
  const pairRecentOnly = params.pairRecentOnly ?? new Set<string>();
  const freshAll = rendered.filter((line) => !blockedAll.has(normalizeLineKey(line)));
  const freshPair = rendered.filter((line) => !pairRecentOnly.has(normalizeLineKey(line)));
  const chosenPool = freshAll.length > 0 ? freshAll : freshPair.length > 0 ? freshPair : rendered;

  const rand = Number.isFinite(params.randValue) ? Math.abs(params.randValue as number) % 1 : 0.31;
  const idx = Math.floor(rand * chosenPool.length) % chosenPool.length;
  return {
    textKm: chosenPool[idx],
    topic: params.mode === "farewell" ? "farewell" : pack.topic,
    emotion: params.mode === "farewell" ? "grateful" : pack.emotion,
  };
}
