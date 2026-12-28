/**
 * មូលដ្ឋានអក្សរសាស្ត្រខ្មែរសម្រាប់វីដេអូ 3D កុមារ (Khmer Literacy Foundation for Kids 3D Videos)
 *
 * Structured into:
 *  - Part 1 (រចនាសម្ព័ន្ធអក្សរខ្មែរ):
 *      • 33 Consonants (ព្យញ្ជនៈ ៣៣ តួ) accurately split into ពួក អ (15) & ពួក អ៊ (18) + subscripts (ជើងព្យញ្ជនៈ)
 *      • 24 Dependent Vowels (ស្រៈនិស្ស័យ ២៣–២៤ តួ) paired with ក (អ) & គ (អ៊)
 *      • 15 Independent Vowels (ស្រៈពេញតួ ១៥ តួ) with authentic standalone words
 *      • 9 Diacritics & Marks (វណ្ណយុត្ត ៩)
 *      • Khmer Numerals (លេខខ្មែរ ០–៩)
 *  - Part 2 (តារាងយោងស្រៈនិស្ស័យ និងស្រៈពេញតួ):
 *      • Structured comparison table for kids & scriptwriters
 */

export type KhmerConsonantSeries = "o" | "oo";

export interface KhmerConsonantItem {
  char: string;
  /** Subscript coeng form (ជើងព្យញ្ជនៈ) shaped with dotted circle or coeng prefix */
  coeng: string;
  /** Authentic consonant series: "o" = ពួក អ (15), "oo" = ពួក អ៊ (18) */
  series: KhmerConsonantSeries;
  seriesLabelKm: "ពួក អ" | "ពួក អ៊";
  nameKm: string;
  exampleWordKm: string;
  /** Short child-friendly gloss or image hint */
  meaningHintKm: string;
}

export interface KhmerDependentVowelItem {
  vowel: string;
  syllableO: string;
  syllableOo: string;
  nameKm: string;
  exampleKm: string;
  noteKm: string;
}

export interface KhmerIndependentVowelItem {
  char: string;
  nameKm: string;
  exampleKm: string;
  usageKm: string;
}

export interface KhmerDiacriticItem {
  symbol: string;
  /** Clean rendered form paired with ក when combining mark needs a base glyph */
  sampleDisplay: string;
  nameKm: string;
  roleKm: string;
  exampleKm: string;
}

export interface KhmerDigitItem {
  digit: string;
  arabic: string;
  wordKm: string;
}

export interface KhmerVowelComparisonRow {
  typeKm: string;
  keyFeatureKm: string;
  examplesKm: string;
  badgeColor: string;
}

export interface KhmerCoengVowelExample {
  wordKm: string;
  baseConsonant: string;
  series: KhmerConsonantSeries;
  seriesLabelKm: "ពួក អ" | "ពួក អ៊";
  coeng: string;
  vowel: string;
  breakdownKm: string;
  meaningKm: string;
}

export interface KhmerToandakheatExample {
  wordKm: string;
  ruleKind: "toandakheat" | "stacked_coda";
  ruleLabelKm: string;
  readingNoteKm: string;
  meaningKm: string;
}

export interface KhmerCoengRuleCard {
  id: "coeng_vowel" | "toandakheat_stacked";
  titleKm: string;
  summaryKm: string;
  examplesLineKm: string;
  accentHex: string;
}

export interface KhmerLiteracyFlashcard {
  category:
    | "consonant_o"
    | "consonant_oo"
    | "srah_nissay"
    | "srah_penh"
    | "vannayut"
    | "digit"
    | "coeng_vowel"
    | "toandakheat";
  categoryLabelKm: string;
  accentHex: string;
  accentInt: number;
  heroText: string;
  secondaryText: string;
  titleKm: string;
  exampleKm: string;
  badgeRightKm: string;
}

/** ព្យញ្ជនៈខ្មែរទាំង ៣៣ តួ — ពួក អ (១៥ តួ) និងពួក អ៊ (១៨ តួ) */
export const KHMER_CONSONANTS_33: readonly KhmerConsonantItem[] = [
  // Row 1 (ក-វគ្គ)
  { char: "ក", coeng: "្ក", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ក (អ)", exampleWordKm: "កក", meaningHintKm: "ត្រជាក់កក" },
  { char: "ខ", coeng: "្ខ", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ខ (អ)", exampleWordKm: "ខោ", meaningHintKm: "សម្លៀកបំពាក់" },
  { char: "គ", coeng: "្គ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "គ (អ៊)", exampleWordKm: "គោ", meaningHintKm: "សត្វគោ" },
  { char: "ឃ", coeng: "្ឃ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ឃ (អ៊)", exampleWordKm: "ឃ្មុំ", meaningHintKm: "សត្វឃ្មុំ" },
  { char: "ង", coeng: "្ង", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ង (អ៊)", exampleWordKm: "ងូត", meaningHintKm: "ងូតទឹក" },
  // Row 2 (ច-វគ្គ)
  { char: "ច", coeng: "្ច", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ច (អ)", exampleWordKm: "ចាប", meaningHintKm: "បក្សីចាប" },
  { char: "ឆ", coeng: "្ឆ", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ឆ (អ)", exampleWordKm: "ឆ្មា", meaningHintKm: "សត្វឆ្មា" },
  { char: "ជ", coeng: "្ជ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ជ (អ៊)", exampleWordKm: "ជើង", meaningHintKm: "ជើងដើរ" },
  { char: "ឈ", coeng: "្ឈ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ឈ (អ៊)", exampleWordKm: "ឈូក", meaningHintKm: "ផ្កាឈូក" },
  { char: "ញ", coeng: "្ញ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ញ (អ៊)", exampleWordKm: "ញញឹម", meaningHintKm: "ទឹកមុខញញឹម" },
  // Row 3 (ដ-វគ្គ)
  { char: "ដ", coeng: "្ដ", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ដ (អ)", exampleWordKm: "ដំរី", meaningHintKm: "សត្វដំរី" },
  { char: "ឋ", coeng: "្ឋ", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ឋ (អ)", exampleWordKm: "ឋាន", meaningHintKm: "ទីកន្លែង" },
  { char: "ឌ", coeng: "្ឌ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ឌ (អ៊)", exampleWordKm: "ឌុប", meaningHintKm: "បើកឌុប" },
  { char: "ឍ", coeng: "្ឍ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ឍ (អ៊)", exampleWordKm: "វឌ្ឍនា", meaningHintKm: "រីកចម្រើន" },
  { char: "ណ", coeng: "្ណ", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ណ (អ)", exampleWordKm: "ណាត់", meaningHintKm: "ជួបណាត់" },
  // Row 4 (ត-វគ្គ)
  { char: "ត", coeng: "្ត", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ត (អ)", exampleWordKm: "តា", meaningHintKm: "លោកតា" },
  { char: "ថ", coeng: "្ថ", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ថ (អ)", exampleWordKm: "ថូ", meaningHintKm: "ថូផ្កា" },
  { char: "ទ", coeng: "្ទ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ទ (អ៊)", exampleWordKm: "ទា", meaningHintKm: "សត្វទា" },
  { char: "ធ", coeng: "្ធ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ធ (អ៊)", exampleWordKm: "ធូប", meaningHintKm: "ទៀនធូប" },
  { char: "ន", coeng: "្ន", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ន (អ៊)", exampleWordKm: "នំ", meaningHintKm: "នំអន្សម" },
  // Row 5 (ប-វគ្គ)
  { char: "ប", coeng: "្ប", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ប (អ)", exampleWordKm: "បក្សី", meaningHintKm: "សត្វស្លាប" },
  { char: "ផ", coeng: "្ផ", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ផ (អ)", exampleWordKm: "ផ្លែ", meaningHintKm: "ផ្លែឈើ" },
  { char: "ព", coeng: "្ព", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ព (អ៊)", exampleWordKm: "ពពែ", meaningHintKm: "សត្វពពែ" },
  { char: "ភ", coeng: "្ភ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ភ (អ៊)", exampleWordKm: "ភ្នំ", meaningHintKm: "ភ្នំខ្ពស់" },
  { char: "ម", coeng: "្ម", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ម (អ៊)", exampleWordKm: "មាន់", meaningHintKm: "សត្វមាន់" },
  // Row 6 (អវគ្គ / យ-អ)
  { char: "យ", coeng: "្យ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "យ (អ៊)", exampleWordKm: "យាយ", meaningHintKm: "លោកយាយ" },
  { char: "រ", coeng: "្រ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "រ (អ៊)", exampleWordKm: "រថ", meaningHintKm: "រថយន្ត" },
  { char: "ល", coeng: "្ល", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "ល (អ៊)", exampleWordKm: "លលក", meaningHintKm: "សត្វលលក" },
  { char: "វ", coeng: "្វ", series: "oo", seriesLabelKm: "ពួក អ៊", nameKm: "វ (អ៊)", exampleWordKm: "វត្ត", meaningHintKm: "វត្តអារាម" },
  { char: "ស", coeng: "្ស", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ស (អ)", exampleWordKm: "សេះ", meaningHintKm: "សត្វសេះ" },
  { char: "ហ", coeng: "្ហ", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ហ (អ)", exampleWordKm: "ហង្ស", meaningHintKm: "សត្វហង្ស" },
  { char: "ឡ", coeng: "្ឡ", series: "o", seriesLabelKm: "ពួក អ", nameKm: "ឡ (អ)", exampleWordKm: "ឡាន", meaningHintKm: "ឡានក្រុង" },
  { char: "អ", coeng: "្អ", series: "o", seriesLabelKm: "ពួក អ", nameKm: "អ (អ)", exampleWordKm: "អង្ករ", meaningHintKm: "គ្រាប់អង្ករ" },
] as const;

export const KHMER_CONSONANTS_SERIES_O = KHMER_CONSONANTS_33.filter((c) => c.series === "o");
export const KHMER_CONSONANTS_SERIES_OO = KHMER_CONSONANTS_33.filter((c) => c.series === "oo");

/**
 * ស្រៈនិស្ស័យ (២៣–២៤ តួ)៖ ា ិ ី ឹ ឺ ុ ូ ួ ើ ឿ ៀ េ ែ ៃ ោ ៅ ុំ ំ ាំ ះ ិះ ុះ េះ ោះ
 * Paired cleanly with ក (ពួក អ) and គ (ពួក អ៊) so kids can hear/see both series clearly.
 */
export const KHMER_DEPENDENT_VOWELS_24: readonly KhmerDependentVowelItem[] = [
  { vowel: "ា", syllableO: "កា", syllableOo: "គា", nameKm: "ស្រៈ អា / អ៊ា", exampleKm: "កាទឹក", noteKm: "សំឡេង អា (អ) / អ៊ា (អ៊)" },
  { vowel: "ិ", syllableO: "កិ", syllableOo: "គិ", nameKm: "ស្រៈ អិ / អ៊ិ", exampleKm: "កិច្ច", noteKm: "សំឡេងខ្លី" },
  { vowel: "ី", syllableO: "កី", syllableOo: "គី", nameKm: "ស្រៈ អី / អ៊ី", exampleKm: "កីឡា", noteKm: "សំឡេងវែង" },
  { vowel: "ឹ", syllableO: "កឹ", syllableOo: "គឹ", nameKm: "ស្រៈ អឹ / អ៊ឹ", exampleKm: "ទឹក", noteKm: "សំឡេងខ្លី" },
  { vowel: "ឺ", syllableO: "កឺ", syllableOo: "គឺ", nameKm: "ស្រៈ អឺ / អ៊ឺ", exampleKm: "ឈឺ", noteKm: "សំឡេងវែង" },
  { vowel: "ុ", syllableO: "កុ", syllableOo: "គុ", nameKm: "ស្រៈ អុ / អ៊ុ", exampleKm: "កុក", noteKm: "សំឡេងខ្លី" },
  { vowel: "ូ", syllableO: "កូ", syllableOo: "គូ", nameKm: "ស្រៈ អូ / អ៊ូ", exampleKm: "កូន / គូ", noteKm: "សំឡេងវែង" },
  { vowel: "ួ", syllableO: "កួ", syllableOo: "គួ", nameKm: "ស្រៈ អួ / អ៊ួ", exampleKm: "កួយ", noteKm: "ស្រៈផ្សំ" },
  { vowel: "ើ", syllableO: "កើ", syllableOo: "គើ", nameKm: "ស្រៈ អើ / អ៊ើ", exampleKm: "ដើមឈើ", noteKm: "ស្រៈផ្សំ" },
  { vowel: "ឿ", syllableO: "កឿ", syllableOo: "គឿ", nameKm: "ស្រៈ អឿ / អ៊ឿ", exampleKm: "រឿង", noteKm: "ស្រៈផ្សំ" },
  { vowel: "ៀ", syllableO: "កៀ", syllableOo: "គៀ", nameKm: "ស្រៈ អៀ / អ៊ៀ", exampleKm: "ទៀន", noteKm: "ស្រៈផ្សំ" },
  { vowel: "េ", syllableO: "កេ", syllableOo: "គេ", nameKm: "ស្រៈ អេ / អ៊េ", exampleKm: "គេង", noteKm: "ដាក់មុខព្យញ្ជនៈ" },
  { vowel: "ែ", syllableO: "កែ", syllableOo: "គែ", nameKm: "ស្រៈ អែ / អ៊ែ", exampleKm: "កែវ", noteKm: "ដាក់មុខព្យញ្ជនៈ" },
  { vowel: "ៃ", syllableO: "កៃ", syllableOo: "គៃ", nameKm: "ស្រៈ អៃ / អ៊ៃ", exampleKm: "ដៃ", noteKm: "ដាក់មុខព្យញ្ជនៈ" },
  { vowel: "ោ", syllableO: "កោ", syllableOo: "គោ", nameKm: "ស្រៈ អោ / អ៊ោ", exampleKm: "គោ", noteKm: "អមសងខាង" },
  { vowel: "ៅ", syllableO: "កៅ", syllableOo: "គៅ", nameKm: "ស្រៈ អៅ / អ៊ៅ", exampleKm: "កៅអី", noteKm: "អមសងខាង" },
  { vowel: "ុំ", syllableO: "កុំ", syllableOo: "គុំ", nameKm: "ស្រៈ អុំ / អ៊ុំ", exampleKm: "ដុំ", noteKm: "បញ្ចប់ដោយ ំ" },
  { vowel: "ំ", syllableO: "កំ", syllableOo: "គំ", nameKm: "ស្រៈ អំ / អ៊ំ", exampleKm: "ដំរី", noteKm: "និគ្គហិតលើតួអក្សរ" },
  { vowel: "ាំ", syllableO: "កាំ", syllableOo: "គាំ", nameKm: "ស្រៈ អាំ / អ៊ាំ", exampleKm: "កាំបិត", noteKm: "និគ្គហិត + ស្រៈ ា" },
  { vowel: "ះ", syllableO: "កះ", syllableOo: "គះ", nameKm: "ស្រៈ អះ / អ៊ះ", exampleKm: "ផ្ទះ", noteKm: "បញ្ចប់ដោយវិសជ្ជនី" },
  { vowel: "ិះ", syllableO: "កិះ", syllableOo: "គិះ", nameKm: "ស្រៈ អិះ / អ៊ិះ", exampleKm: "ជិះ", noteKm: "ស្រៈ ិ + វិសជ្ជនី" },
  { vowel: "ុះ", syllableO: "កុះ", syllableOo: "គុះ", nameKm: "ស្រៈ អុះ / អ៊ុះ", exampleKm: "ចុះ", noteKm: "ស្រៈ ុ + វិសជ្ជនី" },
  { vowel: "េះ", syllableO: "កេះ", syllableOo: "គេះ", nameKm: "ស្រៈ អេះ / អ៊េះ", exampleKm: "សេះ", noteKm: "ស្រៈ េ + វិសជ្ជនី" },
  { vowel: "ោះ", syllableO: "កោះ", syllableOo: "គោះ", nameKm: "ស្រៈ អោះ / អ៊ោះ", exampleKm: "កោះ / គោះ", noteKm: "ស្រៈ ោ + វិសជ្ជនី" },
] as const;

/** ស្រៈពេញតួ (១៥ តួ)៖ ឥ ឦ ឧ ឩ ឪ ឫ ឬ ឭ ឮ ឯ ឰ ឱ ឲ ឳ អ */
export const KHMER_INDEPENDENT_VOWELS_15: readonly KhmerIndependentVowelItem[] = [
  { char: "ឥ", nameKm: "ស្រៈ ឥ", exampleKm: "ឥណ្ឌា", usageKm: "ដើមពាក្យ (ឥសី, ឥដ្ឋ)" },
  { char: "ឦ", nameKm: "ស្រៈ ឦ", exampleKm: "ឦសាន", usageKm: "ទិសឦសាន" },
  { char: "ឧ", nameKm: "ស្រៈ ឧ", exampleKm: "ឧទាហរណ៍", usageKm: "ឧទ្យាន, ឧសភា" },
  { char: "ឩ", nameKm: "ស្រៈ ឩ", exampleKm: "ឩដ្ឋ", usageKm: "សត្វអូដ្ឋ (បុរាណ)" },
  { char: "ឪ", nameKm: "ស្រៈ ឪ", exampleKm: "ឪពុក", usageKm: "ឪឡឹក, ឪពុកម្តាយ" },
  { char: "ឫ", nameKm: "ស្រៈ ឫ", exampleKm: "ឫស្សី", usageKm: "ដើមឫស្សី, ឫទ្ធិ" },
  { char: "ឬ", nameKm: "ស្រៈ ឬ", exampleKm: "ឬមួយ", usageKm: "ពាក្យភ្ជាប់ជម្រើស" },
  { char: "ឭ", nameKm: "ស្រៈ ឭ", exampleKm: "រឭក", usageKm: "នឹករឭក (ប្រើកម្រ)" },
  { char: "ឮ", nameKm: "ស្រៈ ឮ", exampleKm: "ឮ", usageKm: "ឮសំឡេង, ដំណឹងឮ" },
  { char: "ឯ", nameKm: "ស្រៈ ឯ", exampleKm: "ឯករាជ្យ", usageKm: "ឯណា, ឯកសារ" },
  { char: "ឰ", nameKm: "ស្រៈ ឰ", exampleKm: "ឰដ៏", usageKm: "ឰដ៏អាកាស (កំណាព្យ)" },
  { char: "ឱ", nameKm: "ស្រៈ ឱ", exampleKm: "ឱកាស", usageKm: "ឱប, ឱសថ" },
  { char: "ឲ", nameKm: "ស្រៈ ឲ", exampleKm: "ឲ្យ", usageKm: "ផ្តល់ឲ្យ (ទម្រង់ដើម)" },
  { char: "ឳ", nameKm: "ស្រៈ ឳ", exampleKm: "ឳពុក", usageKm: "រូបសំណេរបុរាណរបស់ ឪ" },
  { char: "អ", nameKm: "អ (ស្រៈពេញតួ/ព្យញ្ជនៈ)", exampleKm: "អក្សរ", usageKm: "ដើមពាក្យសំឡេង អ" },
] as const;

/** វណ្ណយុត្តខ្មែរសំខាន់ៗ (តាមបញ្ជីមូលដ្ឋានអក្សរសាស្ត្រខ្មែរ) */
export const KHMER_DIACRITICS_9: readonly KhmerDiacriticItem[] = [
  { symbol: "់", sampleDisplay: "ក់", nameKm: "បន្តក់", roleKm: "កាត់សំឡេងស្រៈឲ្យខ្លី", exampleKm: "កាត់, ដាក់, ម៉ាក់" },
  { symbol: "៍", sampleDisplay: "៍", nameKm: "ទណ្ឌឃាដ (៍)", roleKm: "សម្លាប់សំឡេងអក្សរក្រោម", exampleKm: "សប្តាហ៍, ឧទាហរណ៍, អារម្មណ៍" },
  { symbol: "ៗ", sampleDisplay: "ៗ", nameKm: "លេខទោ", roleKm: "អានផ្ទួនពាក្យមុន ២ ដង", exampleKm: "ធំៗ, ស្អាតៗ, ញញឹមៗ" },
  { symbol: "ៈ", sampleDisplay: "កៈ", nameKm: "យុគលពិន្ទុ", roleKm: "បញ្ចប់សំឡេងព្យាង្គខ្លីច្បាស់", exampleKm: "ធុរៈ, សារៈ, បរិមាណៈ" },
  { symbol: "ះ", sampleDisplay: "កះ", nameKm: "វិសជ្ជនី", roleKm: "បង្កើតសំឡេង «ហ» ខ្លីចុងព្យាង្គ", exampleKm: "ផ្ទះ, ទះ, កោះ, សេះ" },
  { symbol: "៑", sampleDisplay: "ក៑", nameKm: "រនាំងធ្មេញ", roleKm: "សញ្ញាបុរាណលើអក្សរឥតស្រៈ", exampleKm: "សិលាចារឹកបុរាណ" },
  { symbol: "៉", sampleDisplay: "ប៉", nameKm: "មូសិកទន្ត", roleKm: "ប្តូរពួក អ៊ → អ (ឬ ប → ប៉)", exampleKm: "ប៉ា, ម៉ែ, ញ៉ាំ, យ៉ាង" },
  { symbol: "៊", sampleDisplay: "ប៊", nameKm: "ត្រីសព្ទ", roleKm: "ប្តូរពួក អ → អ៊", exampleKm: "ស៊ី, ប៊ិច, ហ៊ាន, អ៊ំ" },
  { symbol: "័", sampleDisplay: "ក័", nameKm: "អាមាត្យ (សំយោគសញ្ញា)", roleKm: "បង្កើតសំឡេង ័ ក្នុងពាក្យបាលី/សំស្ក្រឹត", exampleKm: "ស័ក្តិ, វ័ន, ជ័យ, រ័ត្ន" },
] as const;

/** លេខខ្មែរ (០–៩) */
export const KHMER_DIGITS_0_TO_9: readonly KhmerDigitItem[] = [
  { digit: "០", arabic: "0", wordKm: "សូន្យ" },
  { digit: "១", arabic: "1", wordKm: "មួយ" },
  { digit: "២", arabic: "2", wordKm: "ពីរ" },
  { digit: "៣", arabic: "3", wordKm: "បី" },
  { digit: "៤", arabic: "4", wordKm: "បួន" },
  { digit: "៥", arabic: "5", wordKm: "ប្រាំ" },
  { digit: "៦", arabic: "6", wordKm: "ប្រាំមួយ" },
  { digit: "៧", arabic: "7", wordKm: "ប្រាំពីរ" },
  { digit: "៨", arabic: "8", wordKm: "ប្រាំបី" },
  { digit: "៩", arabic: "9", wordKm: "ប្រាំបួន" },
] as const;

/** ផ្នែកទី២៖ តារាងយោងស្រៈនិស្ស័យ និងស្រៈពេញតួ */
export const KHMER_VOWEL_COMPARISON_TABLE: readonly KhmerVowelComparisonRow[] = [
  {
    typeKm: "ស្រៈនិស្ស័យ",
    keyFeatureKm: "ត្រូវផ្សំជាមួយព្យញ្ជនៈដើមដើម្បីកំណត់សំឡេង អ / អ៊",
    examplesKm: "កា / គា, កិ / គិ, កូ / គូ, កោះ / គោះ",
    badgeColor: "#059669",
  },
  {
    typeKm: "ស្រៈពេញតួ",
    keyFeatureKm: "អាចឈរតែឯងជាព្យាង្គ/ពាក្យ ជាពិសេសនៅដើមពាក្យ",
    examplesKm: "ឥណ្ឌា, ឧទាហរណ៍, ឪពុក, ឫស្សី, ឮ, ឯករាជ្យ, ឱកាស, ឲ្យ",
    badgeColor: "#d97706",
  },
] as const;

/** គោលការណ៍ផ្សំជើងព្យញ្ជនៈ + ស្រៈនិស្ស័យ (ព្យញ្ជនៈដើមកំណត់ពួកសំឡេង អ/អ៊) */
export const KHMER_COENG_VOWEL_EXAMPLES: readonly KhmerCoengVowelExample[] = [
  { wordKm: "ក្រា", baseConsonant: "ក", series: "o", seriesLabelKm: "ពួក អ", coeng: "្រ", vowel: "ា", breakdownKm: "ក + ្រ + ា", meaningKm: "កាត់/ពណ៌ក្រហម" },
  { wordKm: "ក្លា", baseConsonant: "ក", series: "o", seriesLabelKm: "ពួក អ", coeng: "្ល", vowel: "ា", breakdownKm: "ក + ្ល + ា", meaningKm: "ក្លាហាន" },
  { wordKm: "គ្រូ", baseConsonant: "គ", series: "oo", seriesLabelKm: "ពួក អ៊", coeng: "្រ", vowel: "ូ", breakdownKm: "គ + ្រ + ូ", meaningKm: "អ្នកបង្រៀន" },
  { wordKm: "ត្រី", baseConsonant: "ត", series: "o", seriesLabelKm: "ពួក អ", coeng: "្រ", vowel: "ី", breakdownKm: "ត + ្រ + ី", meaningKm: "សត្វត្រី" },
  { wordKm: "ថ្នាំ", baseConsonant: "ថ", series: "o", seriesLabelKm: "ពួក អ", coeng: "្ន", vowel: "ាំ", breakdownKm: "ថ + ្ន + ាំ", meaningKm: "ឱសថ/ថ្នាំ" },
  { wordKm: "ប្រាសាទ", baseConsonant: "ប", series: "o", seriesLabelKm: "ពួក អ", coeng: "្រ", vowel: "ា", breakdownKm: "ប + ្រ + ា + សាទ", meaningKm: "ប្រាសាទបុរាណ" },
  { wordKm: "ព្រះ", baseConsonant: "ព", series: "oo", seriesLabelKm: "ពួក អ៊", coeng: "្រ", vowel: "ះ", breakdownKm: "ព + ្រ + ះ", meaningKm: "ព្រះពុទ្ធ/ព្រះ" },
  { wordKm: "ភ្លឺ", baseConsonant: "ភ", series: "oo", seriesLabelKm: "ពួក អ៊", coeng: "្ល", vowel: "ឺ", breakdownKm: "ភ + ្ល + ឺ", meaningKm: "ពន្លឺភ្លឺ" },
  { wordKm: "ស្ពាន", baseConsonant: "ស", series: "o", seriesLabelKm: "ពួក អ", coeng: "្ព", vowel: "ា", breakdownKm: "ស + ្ព + ា + ន", meaningKm: "ស្ពានឆ្លងទឹក" },
] as const;

/** ទណ្ឌឃាដ (៍) & តួប្រកបត្រួត (បំបាំងសំឡេងតួចុងក្រោយ ឬរក្សាសំឡេងតាមទម្រង់ប្រពៃណី) */
export const KHMER_TOANDAKHEAT_EXAMPLES: readonly KhmerToandakheatExample[] = [
  { wordKm: "កិត្តិ៍", ruleKind: "toandakheat", ruleLabelKm: "ទណ្ឌឃាដ (៍)", readingNoteKm: "បំបាំងសំឡេង «តិ៍» ចុងក្រោយ (អាន «កិត»)", meaningKm: "កិត្តិយស" },
  { wordKm: "កេរ្តិ៍", ruleKind: "toandakheat", ruleLabelKm: "ទណ្ឌឃាដ (៍)", readingNoteKm: "បំបាំងសំឡេង «រ្តិ៍» ចុងក្រោយ (អាន «កេ»)", meaningKm: "កេរ្តិ៍ឈ្មោះ" },
  { wordKm: "វប្បធម៌", ruleKind: "toandakheat", ruleLabelKm: "ទណ្ឌឃាដ (៍)", readingNoteKm: "បំបាំងសំឡេង «ម៌» តាមទម្រង់បាលី (អាន «វ័ប្បធ័រ»)", meaningKm: "វប្បធម៌ជាតិ" },
  { wordKm: "អភិវឌ្ឍន៍", ruleKind: "toandakheat", ruleLabelKm: "ទណ្ឌឃាដ (៍)", readingNoteKm: "បំបាំងសំឡេង «ន៍» ចុងក្រោយ (អាន «អភិវ័ឌ្ឍ»)", meaningKm: "ការរីកចម្រើន" },
  { wordKm: "ប្រវត្តិសាស្ត្រ", ruleKind: "stacked_coda", ruleLabelKm: "តួប្រកបត្រួត", readingNoteKm: "រក្សាសំណេរ «ត្តិ» និង «ស្ត្រ» តាមទម្រង់ប្រពៃណី", meaningKm: "រឿងរ៉ាវប្រវត្តិសាស្ត្រ" },
  { wordKm: "ស្ថាបត្យកម្ម", ruleKind: "stacked_coda", ruleLabelKm: "តួប្រកបត្រួត", readingNoteKm: "រក្សាសំណេរ «ត្យ» និង «ម្ម» តាមទម្រង់ប្រពៃណី", meaningKm: "សិល្បៈសំណង់" },
] as const;

/** សេចក្តីសង្ខេបគោលការណ៍ផ្សំជើងព្យញ្ជនៈ និងទណ្ឌឃាដ */
export const KHMER_COENG_TOANDAKHEAT_RULES: readonly KhmerCoengRuleCard[] = [
  {
    id: "coeng_vowel",
    titleKm: "ជើងព្យញ្ជនៈ + ស្រៈនិស្ស័យ",
    summaryKm: "ព្យញ្ជនៈដើមកំណត់ពួកសំឡេង (អ/អ៊)",
    examplesLineKm: "ក្រា, ក្លា, គ្រូ, ត្រី, ថ្នាំ, ប្រាសាទ, ព្រះ, ភ្លឺ, ស្ពាន",
    accentHex: "#0ea5e9",
  },
  {
    id: "toandakheat_stacked",
    titleKm: "ទណ្ឌឃាដ (៍) & តួប្រកបត្រួត",
    summaryKm: "បំបាំងសំឡេងតួចុងក្រោយ ឬរក្សាសំឡេងតាមទម្រង់ប្រពៃណី",
    examplesLineKm: "កិត្តិ៍, កេរ្តិ៍, វប្បធម៌, អភិវឌ្ឍន៍, ប្រវត្តិសាស្ត្រ, ស្ថាបត្យកម្ម",
    accentHex: "#a855f7",
  },
] as const;

/** Flattened 3D Pop-up card deck combining ALL Khmer literacy foundation sections */
export function buildKhmerLiteracyFlashcardDeck(): readonly KhmerLiteracyFlashcard[] {
  const deck: KhmerLiteracyFlashcard[] = [];

  for (const c of KHMER_CONSONANTS_33) {
    const isO = c.series === "o";
    deck.push({
      category: isO ? "consonant_o" : "consonant_oo",
      categoryLabelKm: isO ? "ព្យញ្ជនៈ · ពួក អ" : "ព្យញ្ជនៈ · ពួក អ៊",
      accentHex: isO ? "#f59e0b" : "#0284c7",
      accentInt: isO ? 0xf59e0b : 0x0284c7,
      heroText: c.char,
      secondaryText: `ជើង ${c.char}${c.coeng}`,
      titleKm: c.nameKm,
      exampleKm: `${c.exampleWordKm} (${c.meaningHintKm})`,
      badgeRightKm: c.seriesLabelKm,
    });
  }

  for (const v of KHMER_DEPENDENT_VOWELS_24) {
    deck.push({
      category: "srah_nissay",
      categoryLabelKm: "ស្រៈនិស្ស័យ (២៤ តួ)",
      accentHex: "#059669",
      accentInt: 0x059669,
      heroText: `${v.syllableO} · ${v.syllableOo}`,
      secondaryText: `ផ្សំ ក/គ`,
      titleKm: v.nameKm,
      exampleKm: v.exampleKm,
      badgeRightKm: "អ / អ៊",
    });
  }

  for (const iv of KHMER_INDEPENDENT_VOWELS_15) {
    deck.push({
      category: "srah_penh",
      categoryLabelKm: "ស្រៈពេញតួ (១៥ តួ)",
      accentHex: "#db2777",
      accentInt: 0xdb2777,
      heroText: iv.char,
      secondaryText: "ឈរតែឯង",
      titleKm: iv.nameKm,
      exampleKm: iv.exampleKm,
      badgeRightKm: "ដើមពាក្យ",
    });
  }

  for (const d of KHMER_DIACRITICS_9) {
    deck.push({
      category: "vannayut",
      categoryLabelKm: "វណ្ណយុត្តខ្មែរ",
      accentHex: "#7c3aed",
      accentInt: 0x7c3aed,
      heroText: d.sampleDisplay,
      secondaryText: d.nameKm,
      titleKm: d.roleKm,
      exampleKm: d.exampleKm,
      badgeRightKm: "វណ្ណយុត្ត",
    });
  }

  for (const num of KHMER_DIGITS_0_TO_9) {
    deck.push({
      category: "digit",
      categoryLabelKm: "លេខខ្មែរ (០–៩)",
      accentHex: "#2563eb",
      accentInt: 0x2563eb,
      heroText: num.digit,
      secondaryText: `លេខ ${num.arabic}`,
      titleKm: `លេខ ${num.wordKm}`,
      exampleKm: `${num.digit} = ${num.wordKm}`,
      badgeRightKm: num.arabic,
    });
  }

  for (const cw of KHMER_COENG_VOWEL_EXAMPLES) {
    deck.push({
      category: "coeng_vowel",
      categoryLabelKm: "ជើងព្យញ្ជនៈ + ស្រៈ",
      accentHex: cw.series === "o" ? "#0ea5e9" : "#0284c7",
      accentInt: cw.series === "o" ? 0x0ea5e9 : 0x0284c7,
      heroText: cw.wordKm,
      secondaryText: cw.breakdownKm,
      titleKm: `ដើម ${cw.baseConsonant} (${cw.seriesLabelKm})`,
      exampleKm: cw.meaningKm,
      badgeRightKm: cw.seriesLabelKm,
    });
  }

  for (const td of KHMER_TOANDAKHEAT_EXAMPLES) {
    deck.push({
      category: "toandakheat",
      categoryLabelKm: td.ruleLabelKm,
      accentHex: td.ruleKind === "toandakheat" ? "#a855f7" : "#ec4899",
      accentInt: td.ruleKind === "toandakheat" ? 0xa855f7 : 0xec4899,
      heroText: td.wordKm,
      secondaryText: td.ruleLabelKm,
      titleKm: td.meaningKm,
      exampleKm: td.readingNoteKm,
      badgeRightKm: td.ruleKind === "toandakheat" ? "៍" : "ត្រួត",
    });
  }

  return deck;
}

export const KHMER_LITERACY_DECK: readonly KhmerLiteracyFlashcard[] = buildKhmerLiteracyFlashcardDeck();

/** Combine any consonant + dependent vowel cleanly for interactive learning preview */
export function combineKhmerSyllable(consonant: KhmerConsonantItem, vowel: KhmerDependentVowelItem): string {
  return `${consonant.char}${vowel.vowel}`;
}

/** Generate a kid-friendly Khmer subtitle line suitable for a 3D video scene */
export function formatLiteracySubtitleKm(item: KhmerLiteracyFlashcard): string {
  return `${item.categoryLabelKm}៖ «${item.heroText}» — ${item.titleKm} · ឧទាហរណ៍៖ ${item.exampleKm}`;
}
