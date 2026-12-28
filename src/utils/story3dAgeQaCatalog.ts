import type { AgeSpeechStageId } from "./story3dAgeDialogue.ts";

export interface AgeStageQaPair {
  id: string;
  stageId: AgeSpeechStageId;
  ageLabelKm: string;
  categoryLabelKm: string;
  genderPairLabelKm: string;
  askerGender: "male" | "female";
  responderGender: "male" | "female";
  askerRoleKm: string;
  responderRoleKm: string;
  questionKm: string;
  answerKm: string;
  /** Optional parenthetical meaning hint for non-verbal infant babbling */
  questionHintKm?: string;
  answerHintKm?: string;
  toneNoteKm: string;
  pronounsKm: string;
  /** Natural Khmer particles matching this cultural context */
  particlesKm?: readonly string[];
}

export interface CrossAgeQaPair {
  id: string;
  titleKm: string;
  askerStageId: AgeSpeechStageId;
  responderStageId: AgeSpeechStageId;
  askerGender: "male" | "female";
  responderGender: "male" | "female";
  askerRoleKm: string;
  responderRoleKm: string;
  questionKm: string;
  answerKm: string;
  toneNoteKm: string;
  pronounsKm: string;
}

export const KHMER_REGIONAL_PARTICLES_GUIDE: ReadonlyArray<{
  wordKm: string;
  nuanceKm: string;
}> = [
  { wordKm: "ហ្នឹងហើយ", nuanceKm: "បញ្ជាក់ការយល់ស្របបែបស្និទ្ធស្នាល" },
  { wordKm: "តើ", nuanceKm: "បញ្ជាក់ចម្លើយច្បាស់លាស់ ទន់ភ្លន់" },
  { wordKm: "ណា៎", nuanceKm: "បន្ទន់សំឡេង ផ្អែមល្ហែម ឬរំលឹក" },
  { wordKm: "អ្ហាះ", nuanceKm: "សួរបញ្ជាក់បែបភ្ញាក់ផ្អើល ឬជនបទ" },
];

/**
 * Curated authentic Khmer Q&A pairs (មួយសួរ មួយឆ្លើយ) across all 8 life stages
 * from 8-month-old infants (male & female) to 83-year-old grandparents, using
 * culturally faithful pronouns, tone, and politeness levels.
 */
export const AGE_QA_DIALOGUE_PAIRS: readonly AgeStageQaPair[] = [
  // ១. ទារក (៨ ខែ) — ប្រុស និងស្រី
  {
    id: "qa_infant_8m_male",
    stageId: "infant_8m",
    ageLabelKm: "៨ ខែ",
    categoryLabelKm: "ទារកប្រុស",
    genderPairLabelKm: "ប្រុស (៨ ខែ)",
    askerGender: "male",
    responderGender: "male",
    askerRoleKm: "សួរ (ទារកប្រុស)",
    responderRoleKm: "ឆ្លើយ (ទារកប្រុស)",
    questionKm: "អ៊ែ... អ៊ឺ?",
    answerKm: "អ៊ឺ... ម៉ាំ!",
    questionHintKm: "ម៉ាក់/ប៉ា នៅឯណា?",
    answerHintKm: "ចង់ញ៉ាំ / នៅហ្នឹងហើយ!",
    toneNoteKm: "សំឡេងទារក (babbling) ខ្លីៗ គួរឱ្យស្រឡាញ់",
    pronounsKm: "កូន / ម៉ាក់ / ប៉ា",
  },
  {
    id: "qa_infant_8m_female",
    stageId: "infant_8m",
    ageLabelKm: "៨ ខែ",
    categoryLabelKm: "ទារកស្រី",
    genderPairLabelKm: "ស្រី (៨ ខែ)",
    askerGender: "female",
    responderGender: "female",
    askerRoleKm: "សួរ (ទារកស្រី)",
    responderRoleKm: "ឆ្លើយ (ទារកស្រី)",
    questionKm: "អា... ប៉ា?",
    answerKm: "ហ៊ឹ... ហ៊ឹ!",
    questionHintKm: "ចង់លេងជាមួយ?",
    answerHintKm: "សើច / អោបតិច",
    toneNoteKm: "សំឡេងទារិកាផ្អែម សើចតិចៗ រកម៉ាក់ប៉ា",
    pronounsKm: "កូន / ប៉ា / ម៉ាក់",
  },

  // ២. កុមារតូច (៣–៦ ឆ្នាំ) — ប្រុស និងស្រី
  {
    id: "qa_child_3_6y_clouds",
    stageId: "child_5y",
    ageLabelKm: "៣–៦ ឆ្នាំ",
    categoryLabelKm: "កុមារតូច",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ស្រី)",
    questionKm: "ម៉ាក់! ហេតុអ្វីបានជាពពកមិនធ្លាក់មកលើក្បាលយើង?",
    answerKm: "ព្រោះពពកស្រាលជាងខ្យល់តើ! មើលទៅ ដូចស្ករសំឡីអញ្ចឹង។",
    toneNoteKm: "សាមញ្ញ ចង់ដឹងចង់ឃើញ ទឹកដមរំភើប និងកក់ក្ដៅ",
    pronounsKm: "ម៉ាក់ / កូន / យើង",
    particlesKm: ["តើ", "អញ្ចឹង"],
  },

  // ៣. កុមារធំ / សិស្សបឋម (៩–១១ ឆ្នាំ) — ប្រុស និងស្រី
  {
    id: "qa_primary_9_11y_homework",
    stageId: "teen_14y",
    ageLabelKm: "៩–១១ ឆ្នាំ",
    categoryLabelKm: "សិស្សបឋម",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប្រុស)",
    questionKm: "ថ្ងៃនេះ គ្រូដាក់កិច្ចការផ្ទះច្រើនណាស់ ឯងធ្វើរួចនៅ?",
    answerKm: "ធ្វើរួចតែគណិតវិទ្យាទេ នៅសល់តែតែងសេចក្តីមួយទៀត។ ជួយគិតគំនិតផង!",
    toneNoteKm: "ស្និទ្ធស្នាល ភាសាមិត្តរួមថ្នាក់ ស្មោះត្រង់",
    pronounsKm: "ឯង / ខ្ញុំ",
  },

  // ៤. យុវវ័យ (១៥–១៧ ឆ្នាំ) — ប្រុស និងស្រី
  {
    id: "qa_teen_15_17y_boba_workout",
    stageId: "teen_14y",
    ageLabelKm: "១៥–១៧ ឆ្នាំ",
    categoryLabelKm: "យុវវ័យ",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ស្រី)",
    questionKm: "ម៉ោង ៥ ល្ងាចនេះ ទៅញ៉ាំតែគុជ ឬក៏ទៅហាត់ប្រាណមុន?",
    answerKm: "ហាត់ប្រាណសិនទៅ ទើបញ៉ាំតែគុជដោយមិនបាច់បារម្ភរឿងឡើងទម្ងន់!",
    toneNoteKm: "រស់រវើក លេងសើច ភាសាសិស្សវិទ្យាល័យ",
    pronounsKm: "ខ្ញុំ / ឯង / យើង",
    particlesKm: ["ណា៎"],
  },

  // ៥. យុវជន / និស្សិត (២០–២៥ ឆ្នាំ) — ប្រុស និងស្រី
  {
    id: "qa_young_20_25y_report",
    stageId: "young_22_23y",
    ageLabelKm: "២០–២៥ ឆ្នាំ",
    categoryLabelKm: "យុវជន / និស្សិត",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប្រុស)",
    questionKm: "បង បានផ្ញើរបាយការណ៍ក្រុមទៅអាចារ្យនៅ? ជិតដល់ម៉ោងហើយ។",
    answerKm: "ផ្ញើរួចហើយ ទើបតែទទួលបានសារបញ្ជាក់ថាបានទទួលត្រឹមត្រូវ។",
    toneNoteKm: "សុភាព ច្បាស់លាស់ ទំនុកចិត្ត និងទាន់សម័យ",
    pronounsKm: "បង / ឯង / ខ្ញុំ",
    particlesKm: ["ហ្នឹងហើយ"],
  },

  // ៦. វ័យកណ្តាល (៣៥–៥០ ឆ្នាំ) — ប្រុស និងស្រី
  {
    id: "qa_adult_35_50y_finance",
    stageId: "adult_38y",
    ageLabelKm: "៣៥–៥០ ឆ្នាំ",
    categoryLabelKm: "វ័យកណ្តាល",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ស្រី)",
    questionKm: "ខែនេះ យើងគួរទុកលុយសម្រាប់ជួសជុលផ្ទះ ឬក៏បង់រំលស់ដីមុន?",
    answerKm: "បង់ដីមុនសិនទៅ ចំណែកដំបូលផ្ទះដែលលេចតិចតួច ចាំហៅជាងមកប៉ះបណ្តោះអាសន្ន។",
    toneNoteKm: "ម៉ឺងម៉ាត់ ប្រាកដប្រជា គិតគូរគ្រួសារ និងអនាគត",
    pronounsKm: "យើង / បង / អូន",
    particlesKm: ["ណា៎"],
  },

  // ៦b. ចាស់ទុំ (៤៧–៦២ ឆ្នាំ) — ប្រុស និងស្រី
  {
    id: "qa_mid_47_62y_market_dinner",
    stageId: "mid_54y",
    ageLabelKm: "៤៧–៦២ ឆ្នាំ",
    categoryLabelKm: "ចាស់ទុំ",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប្រុស)",
    questionKm: "បង! ល្ងាចនេះទៅផ្សារទិញបន្លែស្រស់ៗមកស្លម្ជូរគ្រឿងជាមួយគ្នាទេ?",
    answerKm: "ទៅតើអូន! ចាំបងជួយកាន់កន្ត្រក ហើយទិញផ្លែឈើទុំផ្ញើកូនៗផងណា៎។",
    toneNoteKm: "កក់ក្ដៅ ស្ងប់ស្ងាត់ ផ្ដល់តម្លៃដល់គ្រួសារ",
    pronounsKm: "បង / អូន / កូនៗ",
    particlesKm: ["តើ", "ណា៎"],
  },

  // ៧. មនុស្សចាស់ (៦០–៧០ ឆ្នាំ) — ប្រុស និងស្រី
  {
    id: "qa_senior_60_70y_pagoda",
    stageId: "senior_68_69y",
    ageLabelKm: "៦០–៧០ ឆ្នាំ",
    categoryLabelKm: "មនុស្សចាស់",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប្រុស)",
    questionKm: "បង ព្រឹកនេះទៅវត្តជាមួយគ្នាទេ? ខ្ញុំរៀបចំចង្ហាន់រួចហើយ។",
    answerKm: "ទៅតើអូន ចាំបងពាក់ស្បែកជើងមួយភ្លែត ហើយយើងចេញដំណើរ។",
    toneNoteKm: "ទន់ភ្លន់ ស្រុះស្រួល គួរសម និងកក់ក្ដៅ",
    pronounsKm: "បង / លោកបង / អូន / ខ្ញុំ",
    particlesKm: ["តើ"],
  },

  // ៨. លោកតា–លោកយាយ (៨៣ ឆ្នាំ) — ប្រុស និងស្រី
  {
    id: "qa_elder_83y_grandchildren_rice",
    stageId: "elder_83y",
    ageLabelKm: "៨៣ ឆ្នាំ",
    categoryLabelKm: "លោកតា–លោកយាយ",
    genderPairLabelKm: "លោកតា ⇄ លោកយាយ",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (លោកតា)",
    responderRoleKm: "ឆ្លើយ (លោកយាយ)",
    questionKm: "យាយវា! ចៅៗមកលេងថ្ងៃសៅរ៍នេះ យើងដាំបាយបន្ថែមប៉ុន្មានកំប៉ុង?",
    answerKm: "តាវា! ដាំថែមពីរកំប៉ុងទៀតទៅ ហើយធ្វើសម្លម្ជូរគ្រឿងមួយឆ្នាំងធំ ទើបគ្រប់គ្នា។",
    toneNoteKm: "ផ្អែមល្ហែម ស្និទ្ធស្នាលបែបប្ដីប្រពន្ធចាស់ជរា ពេញដោយក្ដីស្រឡាញ់ចំពោះចៅ",
    pronounsKm: "តាវា / យាយវា / ចៅៗ",
    particlesKm: ["ហ្នឹងហើយ", "ណា៎"],
  },

  // --- បន្ថែមឃ្លាសន្ទនាថ្មីៗសម្រាប់គ្រប់វ័យទាំង ៨ ដំណាក់កាល ---
  // ១. ទារក (៨ ខែ) — បន្ថែម ៤ គូ
  {
    id: "qa_infant_8m_male_peekaboo",
    stageId: "infant_8m",
    ageLabelKm: "៨ ខែ",
    categoryLabelKm: "ទារកប្រុស · លេងបិទពួន",
    genderPairLabelKm: "ប្រុស (៨ ខែ)",
    askerGender: "male",
    responderGender: "male",
    askerRoleKm: "សួរ (ទារកប្រុស)",
    responderRoleKm: "ឆ្លើយ (ទារកប្រុស)",
    questionKm: "ប៉ា... អ៊ូ?",
    answerKm: "ហិ... ហិ! អា!",
    questionHintKm: "ប៉ានៅណា លេងបិទពួន?",
    answerHintKm: "ឃើញប៉ាហើយ សើចសប្បាយ!",
    toneNoteKm: "សើចរំភើប លេងបិទពួនជាមួយប៉ា",
    pronounsKm: "ប៉ា / កូន",
  },
  {
    id: "qa_infant_8m_female_sleepy",
    stageId: "infant_8m",
    ageLabelKm: "៨ ខែ",
    categoryLabelKm: "ទារកស្រី · ងងុយគេង",
    genderPairLabelKm: "ស្រី (៨ ខែ)",
    askerGender: "female",
    responderGender: "female",
    askerRoleKm: "សួរ (ទារកស្រី)",
    responderRoleKm: "ឆ្លើយ (ទារកស្រី)",
    questionKm: "ម៉ាក់... ម៉ាំ?",
    answerKm: "អ៊ឺ... ហ៊ឹ...",
    questionHintKm: "ចង់បឺតទឹកដោះគោ?",
    answerHintKm: "ឆ្អែត ងងុយគេងហើយ!",
    toneNoteKm: "ទន់ភ្លន់ ងងុយគេង រកម្ដាយ",
    pronounsKm: "ម៉ាក់ / កូន",
  },
  {
    id: "qa_infant_8m_male_bird",
    stageId: "infant_8m",
    ageLabelKm: "៨ ខែ",
    categoryLabelKm: "ទារកប្រុស · ចង្អុលមើល",
    genderPairLabelKm: "ប្រុស (៨ ខែ)",
    askerGender: "male",
    responderGender: "male",
    askerRoleKm: "សួរ (ទារកប្រុស)",
    responderRoleKm: "ឆ្លើយ (ទារកប្រុស)",
    questionKm: "អា... នុះ?",
    answerKm: "អ៊ូ... ប៉ា!",
    questionHintKm: "សត្វអីហោះនោះ?",
    answerHintKm: "ហៅប៉ាមើលដែរ!",
    toneNoteKm: "ចង់ដឹងចង់ឃើញ ចង្អុលមើលផ្កា និងបក្សី",
    pronounsKm: "ប៉ា / កូន",
  },
  {
    id: "qa_infant_8m_female_hug",
    stageId: "infant_8m",
    ageLabelKm: "៨ ខែ",
    categoryLabelKm: "ទារកស្រី · សុំឱប",
    genderPairLabelKm: "ស្រី (៨ ខែ)",
    askerGender: "female",
    responderGender: "female",
    askerRoleKm: "សួរ (ទារកស្រី)",
    responderRoleKm: "ឆ្លើយ (ទារកស្រី)",
    questionKm: "ម៉ាក់... ពរ?",
    answerKm: "ហិហិ... ម៉ាក់!",
    questionHintKm: "ម៉ាក់ពរកូនបន្តិច?",
    answerHintKm: "បានម៉ាក់ឱប ស្រួលចិត្តណាស់!",
    toneNoteKm: "ផ្អែមល្ហែម លាតដៃសុំឱបពរ",
    pronounsKm: "ម៉ាក់ / កូន",
  },

  // ២. កុមារតូច (៣–៦ ឆ្នាំ) — បន្ថែម ៣ គូ
  {
    id: "qa_child_3_6y_rainbow",
    stageId: "child_5y",
    ageLabelKm: "៣–៦ ឆ្នាំ",
    categoryLabelKm: "កុមារតូច · ឥន្ទធនូ",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ម៉ាក់)",
    questionKm: "ម៉ាក់! ហេតុអ្វីក្រោយភ្លៀងរាំង មានឥន្ទធនូស្អាតម៉្លេះ?",
    answerKm: "ព្រោះពន្លឺថ្ងៃចាំងត្រូវដំណក់ទឹកភ្លៀងតើកូន! មើលទៅមានប្រាំពីរពណ៌ស្អាតណាស់។",
    toneNoteKm: "ចង់ដឹងចង់ឃើញ បកស្រាយផ្អែមល្ហែមតាមវ័យកុមារ",
    pronounsKm: "ម៉ាក់ / កូន",
    particlesKm: ["តើ"],
  },
  {
    id: "qa_child_3_6y_stars_sleep",
    stageId: "child_5y",
    ageLabelKm: "៣–៦ ឆ្នាំ",
    categoryLabelKm: "កុមារតូច · ផ្កាយលើមេឃ",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប៉ា)",
    questionKm: "ប៉ា! ពេលយប់ផ្កាយទៅដេកនៅឯណា ទើបព្រឹកឡើងអត់ឃើញ?",
    answerKm: "ផ្កាយអត់ទៅណាទេកូន គ្រាន់តែពន្លឺព្រះអាទិត្យភ្លឺជាង ទើបយើងមើលមិនឃើញហ្នឹងហើយ!",
    toneNoteKm: "សំណួរកូនស្រីស្លូតត្រង់ ចម្លើយប៉ាកក់ក្ដៅ",
    pronounsKm: "ប៉ា / កូន / យើង",
    particlesKm: ["ហ្នឹងហើយ"],
  },
  {
    id: "qa_child_3_6y_draw_elephant",
    stageId: "child_5y",
    ageLabelKm: "៣–៦ ឆ្នាំ",
    categoryLabelKm: "កុមារតូច · លេងគូររូប",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ស្រី)",
    questionKm: "ថ្ងៃនេះឯងចង់លេងសង់ផ្ទះខ្សាច់ ឬក៏គូររូបដំរីជាមួយខ្ញុំ?",
    answerKm: "គូររូបដំរីមុនទៅ ហើយចាំខ្ញុំលាបពណ៌មេឃឱ្យស្អាតណា៎!",
    toneNoteKm: "រួសរាយ លេងសប្បាយជាមួយមិត្តតូច",
    pronounsKm: "ឯង / ខ្ញុំ",
    particlesKm: ["ណា៎"],
  },

  // ៣. កុមារធំ / យុវវ័យ (៩–១៧ ឆ្នាំ) — បន្ថែម ៣ គូ
  {
    id: "qa_primary_9_11y_kite",
    stageId: "teen_14y",
    ageLabelKm: "៩–១១ ឆ្នាំ",
    categoryLabelKm: "សិស្សបឋម · បង្ហោះខ្លែង",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប្រុស)",
    questionKm: "ស្អែកថ្ងៃអាទិត្យ ទៅបង្ហោះខ្លែងនៅវាលស្រែក្រោយផ្ទះជាមួយគ្នាអត់?",
    answerKm: "ទៅតើ! ខ្ញុំចេះចងខ្សែខ្លែងថ្មីហើយ ដឹងតែហោះខ្ពស់ដល់ពពកហ្មង!",
    toneNoteKm: "រពឹស ស្និទ្ធស្នាល រសជាតិជនបទ",
    pronounsKm: "ខ្ញុំ / ឯង",
    particlesKm: ["តើ", "ហ្មង"],
  },
  {
    id: "qa_teen_14_17y_physics_exam",
    stageId: "teen_14y",
    ageLabelKm: "១៤–១៧ ឆ្នាំ",
    categoryLabelKm: "យុវវ័យ · រំលឹកមេរៀន",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ស្រី)",
    questionKm: "ប្រឡងឆមាសជិតដល់ហើយ ឯងយល់មេរៀនរូបវិទ្យាជំពូកថ្មីអត់?",
    answerKm: "យល់ខ្លះៗហើយ ចាំល្ងាចនេះអង្គុយជួយពន្យល់គ្នានៅបណ្ណាល័យណា៎!",
    toneNoteKm: "សាមគ្គីភាពសិស្សវិទ្យាល័យ ជួយគ្នារៀន",
    pronounsKm: "ឯង / គ្នា",
    particlesKm: ["ណា៎"],
  },
  {
    id: "qa_teen_14_17y_khmer_new_year",
    stageId: "teen_14y",
    ageLabelKm: "១៤–១៧ ឆ្នាំ",
    categoryLabelKm: "យុវវ័យ · ចូលឆ្នាំខ្មែរ",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប្រុស)",
    questionKm: "ចូលឆ្នាំខ្មែរខាងមុខ ឯងចូលរួមរាំឡាំលាវនៅសាលាអត់?",
    answerKm: "ចូលតើ! មិនត្រឹមតែរាំទេ ចាំលេងបោះអង្គញ់ និងទាញព្រ័ត្រឱ្យសប្បាយពេញវត្ត!",
    toneNoteKm: "រស់រវើក រំភើបនឹងបុណ្យប្រពៃណីខ្មែរ",
    pronounsKm: "ឯង / ខ្ញុំ",
    particlesKm: ["តើ"],
  },

  // ៤. យុវជន / និស្សិត (២០–២៥ ឆ្នាំ) — បន្ថែម ៣ គូ
  {
    id: "qa_young_20_25y_city_vs_hometown",
    stageId: "young_22_23y",
    ageLabelKm: "២០–២៥ ឆ្នាំ",
    categoryLabelKm: "យុវជន · ក្តីស្រមៃ",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (បងប្រុស)",
    responderRoleKm: "ឆ្លើយ (ប្អូនស្រី)",
    questionKm: "ប្អូនចូលចិត្តធ្វើការនៅទីក្រុងភ្នំពេញ ឬក៏ត្រឡប់ទៅបើកអាជីវកម្មនៅស្រុកកំណើត?",
    answerKm: "ខ្ញុំចង់រៀនបទពិសោធន៍នៅភ្នំពេញប៉ុន្មានឆ្នាំសិន ទើបត្រឡប់ទៅជួយភូមិកំណើតវិញបង!",
    toneNoteKm: "គួរសម មានគោលដៅជីវិត និងស្រឡាញ់ស្រុកកំណើត",
    pronounsKm: "បង / ប្អូន / ខ្ញុំ",
  },
  {
    id: "qa_young_20_25y_riverside_bike",
    stageId: "young_22_23y",
    ageLabelKm: "២០–២៥ ឆ្នាំ",
    categoryLabelKm: "យុវជន · ដើរលេងមាត់ទន្លេ",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប្រុស)",
    questionKm: "ចុងសប្ដាហ៍នេះ យើងជិះកង់ទៅមើលថ្ងៃលិចនៅមាត់ទន្លេជាមួយមិត្តភក្តិអត់?",
    answerKm: "ទៅតើ! ហៅបងៗក្នុងក្រុមទៅជុំគ្នា ហើយថតរូបទុកជាអនុស្សាវរីយ៍ណា៎!",
    toneNoteKm: "ទាន់សម័យ រួសរាយ ស្និទ្ធស្នាល",
    pronounsKm: "យើង / បងៗ",
    particlesKm: ["តើ", "ណា៎"],
  },
  {
    id: "qa_young_20_25y_num_banh_chok",
    stageId: "young_22_23y",
    ageLabelKm: "២០–២៥ ឆ្នាំ",
    categoryLabelKm: "យុវជន · នំបញ្ចុក",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ស្រី)",
    questionKm: "ថ្ងៃត្រង់នេះ ទៅសាកហាងនំបញ្ចុកសម្លប្រហុកទើបបើកថ្មីនៅកែងផ្លូវអត់?",
    answerKm: "ល្អហ្នឹងហើយបង! ឮគេសរសើរថាឈ្ងុយឆ្ងាញ់ ហើយបន្លែស្រស់ៗណាស់!",
    toneNoteKm: "រួសរាយ ចូលចិត្តម្ហូបខ្មែរ",
    pronounsKm: "បង / ខ្ញុំ",
    particlesKm: ["ហ្នឹងហើយ"],
  },

  // ៥. វ័យកណ្តាល (៣០–៤៦ ឆ្នាំ) — បន្ថែម ៣ គូ
  {
    id: "qa_adult_35_50y_school_pickup",
    stageId: "adult_38y",
    ageLabelKm: "៣០–៤៦ ឆ្នាំ",
    categoryLabelKm: "មជ្ឈិមវ័យ · ឌុបកូនទៅរៀន",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ភរិយា)",
    responderRoleKm: "ឆ្លើយ (ស្វាមី)",
    questionKm: "បង! ល្ងាចនេះបងជួយឌុបកូនទៅរៀនគួរភាសាខ្មែរបានអត់? ខ្ញុំរវល់បន្តិច។",
    answerKm: "បានតើអូន! ចាំបងចេញពីកន្លែងធ្វើការម៉ោងប្រាំ ហើយទៅយកកូនភ្លាមណា៎!",
    toneNoteKm: "សហការគ្នាក្នុងគ្រួសារ ផ្ដល់ទំនុកចិត្ត",
    pronounsKm: "បង / អូន / ខ្ញុំ",
    particlesKm: ["តើ", "ណា៎"],
  },
  {
    id: "qa_adult_35_50y_help_cooking",
    stageId: "adult_38y",
    ageLabelKm: "៣០–៤៦ ឆ្នាំ",
    categoryLabelKm: "មជ្ឈិមវ័យ · ជួយដាំបាយ",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ស្វាមី)",
    responderRoleKm: "ឆ្លើយ (ភរិយា)",
    questionKm: "អូនហត់ពេញមួយថ្ងៃហើយ ល្ងាចនេះឱ្យបងជួយដាំបាយ និងចៀនត្រីជំនួសអត់?",
    answerKm: "អរគុណបងណា៎! អ៊ីចឹងអូនសុំជួយហាន់បន្លែ និងបុកគ្រឿងឱ្យឈ្ងុយ!",
    toneNoteKm: "យល់ចិត្តគ្នា កក់ក្ដៅ និងចែករំលែកការងារផ្ទះ",
    pronounsKm: "បង / អូន",
    particlesKm: ["ណា៎"],
  },
  {
    id: "qa_adult_35_50y_backyard_garden",
    stageId: "adult_38y",
    ageLabelKm: "៣០–៤៦ ឆ្នាំ",
    categoryLabelKm: "មជ្ឈិមវ័យ · ដាំដំណាំក្រោយផ្ទះ",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប្រុស)",
    questionKm: "ក្រោយផ្ទះនៅសល់ដីទំនេរ យើងដាំស្វាយ ឬក៏ដាំបន្លែស្លឹកទុកស្លម្ហូបល្អជាង?",
    answerKm: "ដាំបន្លែស្លឹកមុនទៅអូន ឆាប់បានបេះញ៉ាំសុវត្ថិភាព ហើយកាត់បន្ថយចំណាយផ្សារទៀត!",
    toneNoteKm: "ប្រាកដប្រជា សន្សំសំចៃ និងស្រឡាញ់ធម្មជាតិ",
    pronounsKm: "យើង / អូន",
  },

  // ៦. ចាស់ទុំ (៤៧–៦២ ឆ្នាំ) — បន្ថែម ៣ គូ
  {
    id: "qa_mid_47_62y_call_kids",
    stageId: "mid_54y",
    ageLabelKm: "៤៧–៦២ ឆ្នាំ",
    categoryLabelKm: "ចាស់ទុំ · នឹកកូនៗ",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ស្រី)",
    questionKm: "យូរៗហើយមិនទាន់បានជួបកូនច្បង ល្ងាចនេះយើងខលវីដេអូសួរសុខទុក្ខកូនអត់?",
    answerKm: "ខលតើបង! ឮថាអាកាសធាតុខាងនោះក្ដៅ ចង់ផ្ដាំកូនឱ្យថែរក្សាសុខភាពផង!",
    toneNoteKm: "កក់ក្ដៅ នឹករលឹក និងបារម្ភពីកូន",
    pronounsKm: "យើង / បង / កូន",
    particlesKm: ["តើ"],
  },
  {
    id: "qa_mid_47_62y_morning_walk",
    stageId: "mid_54y",
    ageLabelKm: "៤៧–៦២ ឆ្នាំ",
    categoryLabelKm: "ចាស់ទុំ · ហាត់ប្រាណព្រឹក",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប្រុស)",
    questionKm: "ព្រឹកស្អែកបងទៅដើរហាត់ប្រាណនៅសួនមាត់បឹង ហើយហូបទឹកតែក្ដៅជុំគ្នាទេ?",
    answerKm: "ទៅតើអូន! អាយុប៉ុណ្ណេះហើយ ដើរហាត់ប្រាណរាល់ព្រឹកទើបរាងកាយរឹងមាំល្អ!",
    toneNoteKm: "ស្ងប់ស្ងាត់ យកចិត្តទុកដាក់សុខភាព",
    pronounsKm: "បង / អូន",
    particlesKm: ["តើ"],
  },
  {
    id: "qa_mid_47_62y_pchum_ben_cake",
    stageId: "mid_54y",
    ageLabelKm: "៤៧–៦២ ឆ្នាំ",
    categoryLabelKm: "ចាស់ទុំ · វេចនំអន្សម",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ស្រី)",
    questionKm: "ជិតដល់បុណ្យភ្ជុំបិណ្ឌហើយ យើងគួរវេចនំអន្សមជ្រូក ឬនំអន្សមចេកចែកញាតិមិត្ត?",
    answerKm: "វេចទាំងពីរមុខតែម្ដងទៅបង! ចែកបងប្អូនជិតខាងហូបជុំគ្នាបានសប្បាយនិងកុសលផង!",
    toneNoteKm: "រាក់ទាក់ រក្សាប្រពៃណីបុណ្យខ្មែរ",
    pronounsKm: "យើង / បង",
  },

  // ៧. មនុស្សចាស់ (៦០–៧០ ឆ្នាំ) — បន្ថែម ៣ គូ
  {
    id: "qa_senior_60_70y_jasmine_buddha",
    stageId: "senior_68_69y",
    ageLabelKm: "៦០–៧០ ឆ្នាំ",
    categoryLabelKm: "មនុស្សចាស់ · បេះផ្កាម្លិះ",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ស្រី)",
    questionKm: "អូនអើយ! ដើមម្លិះមុខផ្ទះរីកផ្កាស្អាតណាស់ តើបេះទុកថ្វាយព្រះល្ងាចនេះអត់?",
    answerKm: "បេះតើបង! ក្លិនក្រអូបពេញផ្ទះហើយ ជួយបង្កើនសិរីសួស្តីដល់កូនចៅយើងណា៎!",
    toneNoteKm: "ទន់ភ្លន់ ជ្រះថ្លា ផ្អែមល្ហែម",
    pronounsKm: "បង / អូន / យើង",
    particlesKm: ["តើ", "ណា៎"],
  },
  {
    id: "qa_senior_60_70y_ginger_tea_radio",
    stageId: "senior_68_69y",
    ageLabelKm: "៦០–៧០ ឆ្នាំ",
    categoryLabelKm: "មនុស្សចាស់ · ទឹកតែខ្ញី",
    genderPairLabelKm: "ស្រី ⇄ ប្រុស",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ស្រី)",
    responderRoleKm: "ឆ្លើយ (ប្រុស)",
    questionKm: "រសៀលនេះខ្យល់បក់ត្រជាក់ស្រួលណាស់ បងចង់អង្គុយស្ដាប់វិទ្យុ និងពិសាទឹកតែខ្ញីអត់?",
    answerKm: "ចង់តើអូន! អង្គុយក្រោមម្លប់ដើមស្វាយជាមួយគ្នាបែបនេះ ស្រួលចិត្តណាស់!",
    toneNoteKm: "សុខស្ងប់ យឺតៗ និងស្និទ្ធស្នាល",
    pronounsKm: "បង / អូន",
    particlesKm: ["តើ"],
  },
  {
    id: "qa_senior_60_70y_health_checkup",
    stageId: "senior_68_69y",
    ageLabelKm: "៦០–៧០ ឆ្នាំ",
    categoryLabelKm: "មនុស្សចាស់ · ពិនិត្យសុខភាព",
    genderPairLabelKm: "ប្រុស ⇄ ស្រី",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ប្រុស)",
    responderRoleKm: "ឆ្លើយ (ស្រី)",
    questionKm: "អាទិត្យក្រោយដល់ថ្ងៃពិនិត្យសុខភាពហើយ អូនចង់ឱ្យកូននាំទៅមន្ទីរពេទ្យព្រឹក ឬរសៀល?",
    answerKm: "ទៅពេលព្រឹកព្រលឹមល្អជាងបង មេឃត្រជាក់ស្រួល ហើយឆាប់បានត្រឡប់មកផ្ទះវិញ!",
    toneNoteKm: "បារម្ភថែទាំសុខភាពគ្នាទៅវិញទៅមក",
    pronounsKm: "បង / អូន",
  },

  // ៨. លោកតា–លោកយាយ (៨៣ ឆ្នាំ) — បន្ថែម ៣ គូ
  {
    id: "qa_elder_83y_sugar_palm_trees",
    stageId: "elder_83y",
    ageLabelKm: "៨៣ ឆ្នាំ",
    categoryLabelKm: "លោកតា–លោកយាយ · ដើមត្នោត",
    genderPairLabelKm: "លោកយាយ ⇄ លោកតា",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (លោកយាយ)",
    responderRoleKm: "ឆ្លើយ (លោកតា)",
    questionKm: "តាវា! នៅចាំកាលយើងទើបរៀបការ ដាំដើមត្នោតពីរដើមនៅមុខផ្ទះអត់?",
    answerKm: "ចាំតើយាយវា! ឥឡូវវាខ្ពស់ដល់មេឃហើយ ដូចសេចក្ដីស្រឡាញ់យើងអ៊ីចឹង!",
    toneNoteKm: "រ៉ូមែនទិកបែបចាស់ជរា អនុស្សាវរីយ៍ផ្អែមល្ហែម",
    pronounsKm: "តាវា / យាយវា / យើង",
    particlesKm: ["តើ"],
  },
  {
    id: "qa_elder_83y_proud_grandchildren",
    stageId: "elder_83y",
    ageLabelKm: "៨៣ ឆ្នាំ",
    categoryLabelKm: "លោកតា–លោកយាយ · សរសើរចៅៗ",
    genderPairLabelKm: "លោកតា ⇄ លោកយាយ",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (លោកតា)",
    responderRoleKm: "ឆ្លើយ (លោកយាយ)",
    questionKm: "យាយវា! ឃើញចៅៗរៀនពូកែ និងចេះគោរពចាស់ទុំ តាសប្បាយចិត្តណាស់ណា៎!",
    answerKm: "ហ្នឹងហើយតាវា! ឱ្យតែកូនចៅសុខសប្បាយ និងស្រឡាញ់គ្នា យាយអស់កង្វល់ហើយ!",
    toneNoteKm: "មេត្តា មានមោទនភាព និងជូនពរចៅៗ",
    pronounsKm: "តាវា / យាយវា / តា / យាយ",
    particlesKm: ["ហ្នឹងហើយ", "ណា៎"],
  },
  {
    id: "qa_elder_83y_evening_jacket",
    stageId: "elder_83y",
    ageLabelKm: "៨៣ ឆ្នាំ",
    categoryLabelKm: "លោកតា–លោកយាយ · ថែទាំគ្នា",
    genderPairLabelKm: "លោកយាយ ⇄ លោកតា",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (លោកយាយ)",
    responderRoleKm: "ឆ្លើយ (លោកតា)",
    questionKm: "តាវា! ល្ងាចហើយខ្យល់រាងត្រជាក់ កុំភ្លេចពាក់អាវក្រាស់ និងកាន់ឈើច្រត់ដើរយឺតៗណា៎!",
    answerKm: "អរគុណយាយវា! យាយវាក៏ត្រូវសម្រាកឱ្យស្រួលខ្លួនដែរណា៎ យើងនៅមើលថែគ្នារហូត!",
    toneNoteKm: "កក់ក្ដៅ យឺតៗ ថែរក្សាគ្នាចុងក្រោយនៃជីវិត",
    pronounsKm: "តាវា / យាយវា / យើង",
    particlesKm: ["ណា៎"],
  },
];

/**
 * Authentic cross-age Khmer Q&A examples across generations.
 */
export const CROSS_AGE_QA_PAIRS: readonly CrossAgeQaPair[] = [
  {
    id: "qa_cross_grandson_8y_grandma_83y",
    titleKm: "ចៅ ៨ ឆ្នាំ ⇄ លោកយាយ ៨៣ ឆ្នាំ",
    askerStageId: "child_5y",
    responderStageId: "elder_83y",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ចៅប្រុស ៨ ឆ្នាំ)",
    responderRoleKm: "ឆ្លើយ (លោកយាយ ៨៣ ឆ្នាំ)",
    questionKm: "លោកយាយ! កាលលោកយាយនៅក្មេង មានទូរស័ព្ទលេងដូចខ្ញុំទេ?",
    answerKm: "អត់មានទេចៅ! ពេលយាយនៅក្មេង គឺលេងលោតអន្ទាក់ ចាប់ចង្រិត និងស្តាប់វិទ្យុជាមួយគ្រួសារ។",
    toneNoteKm: "គួរសម ចង់ដឹងរឿងបុរាណ vs មេត្តា ផ្អែមល្ហែម រំលឹកអនុស្សាវរីយ៍",
    pronounsKm: "ចៅ / ខ្ញុំ ⇄ លោកយាយ / យាយ",
  },
  {
    id: "qa_cross_granddaughter_14y_grandpa_83y",
    titleKm: "ចៅស្រី ១៤ ឆ្នាំ ⇄ លោកតា ៨៣ ឆ្នាំ",
    askerStageId: "teen_14y",
    responderStageId: "elder_83y",
    askerGender: "female",
    responderGender: "male",
    askerRoleKm: "សួរ (ចៅស្រី ១៤ ឆ្នាំ)",
    responderRoleKm: "ឆ្លើយ (លោកតា ៨៣ ឆ្នាំ)",
    questionKm: "លោកតា! តើធ្វើដូចម្ដេចទើបជីវិតរស់នៅបានសុខស្ងប់ និងមានសុភមង្គល?",
    answerKm: "ចេះស្ដាប់ ចេះអត់ឱន និងដឹងគុណមនុស្សជិតខ្លួនណា៎ចៅ! នោះហើយជាក្ដីសុខពិតប្រាកដ។",
    toneNoteKm: "គោរពសុំដំបូន្មាន vs គតិបណ្ឌិតព្រឹទ្ធាចារ្យ",
    pronounsKm: "ចៅ ⇄ លោកតា / តា",
  },
  {
    id: "qa_cross_boy_9y_grandma_68y",
    titleKm: "ចៅប្រុស ៩ ឆ្នាំ ⇄ លោកយាយ ៦៨ ឆ្នាំ",
    askerStageId: "child_5y",
    responderStageId: "senior_68_69y",
    askerGender: "male",
    responderGender: "female",
    askerRoleKm: "សួរ (ចៅប្រុស ៩ ឆ្នាំ)",
    responderRoleKm: "ឆ្លើយ (លោកយាយ ៦៨ ឆ្នាំ)",
    questionKm: "លោកយាយ! យប់នេះជួយនិទានរឿងព្រេងសុភាទន្សាយឱ្យចៅស្ដាប់មួយបានអត់?",
    answerKm: "បានតើចៅ! មកអង្គុយជិតយាយមក យាយនិទានឱ្យស្ដាប់ពីដើមដល់ចប់ណា៎!",
    toneNoteKm: "ស្និទ្ធស្នាល អង្វរ vs ផ្អែមល្ហែម មេត្តា",
    pronounsKm: "ចៅ ⇄ លោកយាយ / យាយ",
  },
  {
    id: "qa_cross_young_22y_aunt_54y",
    titleKm: "ក្មួយស្រី ២២ ឆ្នាំ ⇄ មីង ៥៤ ឆ្នាំ",
    askerStageId: "young_22_23y",
    responderStageId: "mid_54y",
    askerGender: "female",
    responderGender: "female",
    askerRoleKm: "សួរ (ក្មួយស្រី ២២ ឆ្នាំ)",
    responderRoleKm: "ឆ្លើយ (មីង ៥៤ ឆ្នាំ)",
    questionKm: "មីង! ហេតុអ្វីសម្លកកូរមីងស្លទៅឈ្ងុយឆ្ងាញ់ជាងគេម៉្លេះ?",
    answerKm: "អាថ៌កំបាំងគឺលីងអង្ករឱ្យឈ្ងុយ និងដាក់ស្លឹកម្រុំស្រស់ៗចុងក្រោយណា៎ក្មួយ!",
    toneNoteKm: "កោតសរសើរសុំរៀនរូបមន្ត vs ណែនាំដោយក្ដីស្រឡាញ់",
    pronounsKm: "ក្មួយ / ខ្ញុំ ⇄ មីង",
  },
  {
    id: "qa_cross_dad_38y_baby_8m",
    titleKm: "ប៉ា ៣៨ ឆ្នាំ ⇄ កូនតូច ៨ ខែ",
    askerStageId: "adult_38y",
    responderStageId: "infant_8m",
    askerGender: "male",
    responderGender: "male",
    askerRoleKm: "សួរ (ប៉ា ៣៨ ឆ្នាំ)",
    responderRoleKm: "ឆ្លើយ (កូនតូច ៨ ខែ)",
    questionKm: "អូនតូច! ប៉ានៅឯណាអ្ហាះ? បិទពួន... ជួបហើយ!",
    answerKm: "ហិ... ហិ! ប៉ា! អ៊ូ!",
    toneNoteKm: "ប្រឡែងលេងកក់ក្ដៅ vs សើចទារកគួរឱ្យស្រឡាញ់",
    pronounsKm: "ប៉ា / អូនតូច",
  },
];

export function getQaPairsForAgeStage(stageId: AgeSpeechStageId): readonly AgeStageQaPair[] {
  return AGE_QA_DIALOGUE_PAIRS.filter((p) => p.stageId === stageId);
}

/**
 * Returns authentic Q&A opening lines (questions) for a character's stage & gender,
 * merged smoothly into age-aware village dialogue pools without duplicates.
 */
export function getQaQuestionsForStageGender(
  stageId: AgeSpeechStageId,
  gender: "male" | "female"
): readonly string[] {
  const out: string[] = [];
  for (const pair of AGE_QA_DIALOGUE_PAIRS) {
    if (pair.stageId === stageId && pair.askerGender === gender) {
      out.push(pair.questionKm);
    }
  }
  for (const cross of CROSS_AGE_QA_PAIRS) {
    if (cross.askerStageId === stageId && cross.askerGender === gender) {
      out.push(cross.questionKm);
    }
  }
  return out;
}

/**
 * Returns authentic Q&A answer lines for a character's stage & gender.
 */
export function getQaAnswersForStageGender(
  stageId: AgeSpeechStageId,
  gender: "male" | "female"
): readonly string[] {
  const out: string[] = [];
  for (const pair of AGE_QA_DIALOGUE_PAIRS) {
    if (pair.stageId === stageId && pair.responderGender === gender) {
      out.push(pair.answerKm);
    }
  }
  for (const cross of CROSS_AGE_QA_PAIRS) {
    if (cross.responderStageId === stageId && cross.responderGender === gender) {
      out.push(cross.answerKm);
    }
  }
  return out;
}
