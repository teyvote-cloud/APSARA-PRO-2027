import { DEFAULT_SCENE_AUDIO, type Story3DBgmTrackId } from "./story3dAudio.ts";
import { DOLL_VOICE_HINTS } from "./story3dDialogueAudio.ts";
import type {
  Story3DAction,
  Story3DBackgroundId,
  Story3DCameraPreset,
  Story3DProject,
  Story3DScene,
} from "./story3dState.ts";
import type { Story3DCharacterId } from "./story3dWildlife.ts";
import type { DollEmotion } from "./emotionCatalog.ts";
import {
  KHMER_COENG_VOWEL_EXAMPLES,
  KHMER_CONSONANTS_SERIES_O,
  KHMER_CONSONANTS_SERIES_OO,
  KHMER_DEPENDENT_VOWELS_24,
  KHMER_DIGITS_0_TO_9,
  KHMER_INDEPENDENT_VOWELS_15,
  KHMER_TOANDAKHEAT_EXAMPLES,
} from "./khmerLiteracyFoundation.ts";

export type KhmerLiteracyPackId =
  | "consonants_o"
  | "consonants_oo"
  | "srah_nissay"
  | "srah_penh"
  | "vannayut_coeng"
  | "digits";

export interface LiteracyPackSceneBeat {
  titleKm: string;
  speaker: "lead" | "partner";
  cameraPreset: Story3DCameraPreset;
  durationSec: number;
  leadEmotion: DollEmotion;
  leadAction: Story3DAction;
  partnerEmotion: DollEmotion;
  partnerAction: Story3DAction;
  narrationKm: string;
}

export interface KhmerLiteracyScenePack {
  id: KhmerLiteracyPackId;
  titleKm: string;
  sectionLabelKm: string;
  accentHex: string;
  backgroundId: Story3DBackgroundId;
  locationReasonKm: string;
  bgmTrackId: Story3DBgmTrackId;
  leadCharacterId: Story3DCharacterId;
  leadRoleKm: string;
  partnerCharacterId: Story3DCharacterId;
  partnerRoleKm: string;
  voiceMoodKm: string;
  beats: readonly LiteracyPackSceneBeat[];
}

function describeVoiceProfileKm(characterId: Story3DCharacterId): string {
  const vp = DOLL_VOICE_HINTS[characterId];
  if (!vp) return "សំឡេងនិទានធម្មជាតិ";
  const genderKm = vp.gender === "female" ? "ស្រី" : "ប្រុស";
  const ageKm =
    vp.ageGroup === "child"
      ? "កុមារ"
      : vp.ageGroup === "teen"
      ? "យុវវ័យ"
      : vp.ageGroup === "senior"
      ? "មនុស្សចាស់"
      : "ពេញវ័យ";
  const styleKm =
    vp.preset === "storyteller"
      ? "អ្នកនិទាន"
      : vp.preset === "short_reel"
      ? "រស់រវើក"
      : vp.preset === "comedic"
      ? "កំប្លែងរីករាយ"
      : vp.preset === "stern_serious"
      ? "ម៉ឺងម៉ាត់ច្បាស់"
      : "ធម្មជាតិ";
  return `${genderKm} · ${ageKm} (${styleKm})`;
}

export function getPackVoiceSummaryKm(pack: KhmerLiteracyScenePack): {
  leadVoiceKm: string;
  partnerVoiceKm: string;
} {
  return {
    leadVoiceKm: describeVoiceProfileKm(pack.leadCharacterId),
    partnerVoiceKm: describeVoiceProfileKm(pack.partnerCharacterId),
  };
}

/**
 * ឈុតតួអង្គ ទីកន្លែង និងសំឡេងស៊ីគ្នា តាមផ្នែកនីមួយៗនៃមូលដ្ឋានអក្សរសាស្ត្រខ្មែរ
 * Every character ID, background ID, BGM track, emotion, action, and voice profile
 * maps directly to real Story 3D Studio assets & ApsaraVox/TTS synthesis.
 */
export const KHMER_LITERACY_SCENE_PACKS: readonly KhmerLiteracyScenePack[] = [
  {
    id: "consonants_o",
    titleKm: "ព្យញ្ជនៈ ពួក អ (១៥ តួ)",
    sectionLabelKm: "ផ្នែកទី១ · ព្យញ្ជនៈ អ",
    accentHex: "#f59e0b",
    backgroundId: "kids_playground_alphabet_popup",
    locationReasonKm: "សួនកុមារពន្លឺថ្ងៃភ្លឺស្អាត ស័ក្តិសមនឹងកាតលោត អក្សរ ក-អ ពួក អ",
    bgmTrackId: "village_breeze",
    leadCharacterId: "apsara",
    leadRoleKm: "អ្នកគ្រូអប្សរា",
    partnerCharacterId: "khmer_kid",
    partnerRoleKm: "សិស្សកុមារា",
    voiceMoodKm: "សំឡេងស្រីទន់ភ្លន់ ឆ្លើយឆ្លងជាមួយសំឡេងកុមាររស់រវើក",
    beats: [
      {
        titleKm: "ពួក អ · ណែនាំ",
        speaker: "lead",
        cameraPreset: "wide",
        durationSec: 7,
        leadEmotion: "joy_happy",
        leadAction: "wave",
        partnerEmotion: "surprised",
        partnerAction: "cheer_hop",
        narrationKm:
          "សួស្តីកុមារៗ! ថ្ងៃនេះយើងរៀនព្យញ្ជនៈខ្មែរពួក អ ទាំង ១៥ តួ នៅសួនកុមារពន្លឺថ្ងៃ។",
      },
      {
        titleKm: "ពួក អ · អានតាមគ្នា",
        speaker: "partner",
        cameraPreset: "two_shot",
        durationSec: 8,
        leadEmotion: "proud",
        leadAction: "talk",
        partnerEmotion: "joy_happy",
        partnerAction: "talk",
        narrationKm: `តោះអានពួក អ ទាំងអស់គ្នា៖ ${KHMER_CONSONANTS_SERIES_O.map((c) => c.char).join(" ")}!`,
      },
    ],
  },
  {
    id: "consonants_oo",
    titleKm: "ព្យញ្ជនៈ ពួក អ៊ (១៨ តួ)",
    sectionLabelKm: "ផ្នែកទី១ · ព្យញ្ជនៈ អ៊",
    accentHex: "#0284c7",
    backgroundId: "kids_playground_khmer_pond_popup",
    locationReasonKm: "សួនកុមារ & ស្រះខ្មែរ ស័ក្តិសមនឹងសំឡេងជ្រៅកក់ក្តៅរបស់ពួក អ៊",
    bgmTrackId: "village_breeze",
    leadCharacterId: "khmer_krama_man",
    leadRoleKm: "លោកគ្រូក្រមា",
    partnerCharacterId: "khmer_krama_boy",
    partnerRoleKm: "កុមារាក្រមា",
    voiceMoodKm: "សំឡេងប្រុសច្បាស់ធម្មជាតិ ឆ្លើយឆ្លងជាមួយកុមារា",
    beats: [
      {
        titleKm: "ពួក អ៊ · ណែនាំ",
        speaker: "lead",
        cameraPreset: "orbit_gentle",
        durationSec: 7,
        leadEmotion: "joy_happy",
        leadAction: "talk",
        partnerEmotion: "joy_happy",
        partnerAction: "wave",
        narrationKm:
          "ឥឡូវយើងមកស្គាល់ព្យញ្ជនៈខ្មែរពួក អ៊ ទាំង ១៨ តួ ដែលមានសំឡេងទាបកក់ក្តៅនៅក្បែរស្រះឈូកខ្មែរ។",
      },
      {
        titleKm: "ពួក អ៊ · អានតាមគ្នា",
        speaker: "partner",
        cameraPreset: "two_shot",
        durationSec: 8,
        leadEmotion: "proud",
        leadAction: "wave",
        partnerEmotion: "joy_happy",
        partnerAction: "talk",
        narrationKm: `តោះអានពួក អ៊ ទាំង ១៨ តួ៖ ${KHMER_CONSONANTS_SERIES_OO.map((c) => c.char).join(" ")}!`,
      },
    ],
  },
  {
    id: "srah_nissay",
    titleKm: "ស្រៈនិស្ស័យ (២៤ តួ · កា/គា)",
    sectionLabelKm: "ផ្នែកទី២ · ស្រៈនិស្ស័យ",
    accentHex: "#10b981",
    backgroundId: "kids_playground_srah_popup",
    locationReasonKm: "ឆាកស្រះ ា - ោះ បង្ហាញកាតស្រៈនិស្ស័យលោតម្តងមួយៗជាមួយសត្វព្រៃ",
    bgmTrackId: "village_breeze",
    leadCharacterId: "lotus",
    leadRoleKm: "បងស្រីឈូក",
    partnerCharacterId: "elephant",
    partnerRoleKm: "ដំរីតូចរីករាយ",
    voiceMoodKm: "សំឡេងអ្នកនិទានវ័យក្មេង ជាមួយសំឡេងដំរីតូចកំប្លែងគួរឲ្យស្រឡាញ់",
    beats: [
      {
        titleKm: "ស្រៈនិស្ស័យ · ផ្សំ អ/អ៊",
        speaker: "lead",
        cameraPreset: "wide",
        durationSec: 7.5,
        leadEmotion: "joy_happy",
        leadAction: "talk",
        partnerEmotion: "surprised",
        partnerAction: "cheer_hop",
        narrationKm:
          "ស្រៈនិស្ស័យត្រូវផ្សំជាមួយព្យញ្ជនៈដើម ដើម្បីកំណត់សំឡេង អ និង អ៊ ដូចជា កា គា, កិ គិ, កូ គូ, និង កោះ គោះ។",
      },
      {
        titleKm: "ស្រៈនិស្ស័យ · លំហាត់ដំរីតូច",
        speaker: "partner",
        cameraPreset: "closeup_speaker",
        durationSec: 7.5,
        leadEmotion: "joy_happy",
        leadAction: "wave",
        partnerEmotion: "proud",
        partnerAction: "talk",
        narrationKm: `យេ! ស្រៈនិស្ស័យទាំង ${KHMER_DEPENDENT_VOWELS_24.length} តួ៖ កា គា កី កូ កើ កែ កោ កៅ កុំ កំ កាំ កុះ កេះ កោះ!`,
      },
    ],
  },
  {
    id: "srah_penh",
    titleKm: "ស្រៈពេញតួ (១៥ តួ · ឥ–អ)",
    sectionLabelKm: "ផ្នែកទី២ · ស្រៈពេញតួ",
    accentHex: "#db2777",
    backgroundId: "khmer_school_campus",
    locationReasonKm: "សាលារៀនខ្មែរ បរិយាកាសរៀនសូត្រប្រពៃណីជាមួយលោកយាយ",
    bgmTrackId: "lotus_calm",
    leadCharacterId: "khmer_grandma",
    leadRoleKm: "លោកយាយនិទាន",
    partnerCharacterId: "khmer_krama_boy",
    partnerRoleKm: "ចៅប្រុស",
    voiceMoodKm: "សំឡេងលោកយាយកក់ក្តៅ ពន្យល់យឺតៗច្បាស់ៗដល់ចៅប្រុស",
    beats: [
      {
        titleKm: "ស្រៈពេញតួ · ឈរតែឯង",
        speaker: "lead",
        cameraPreset: "two_shot",
        durationSec: 7.5,
        leadEmotion: "joy_happy",
        leadAction: "talk",
        partnerEmotion: "shy_bashful",
        partnerAction: "idle",
        narrationKm:
          "ចៅអើយ ស្រៈពេញតួទាំង ១៥ តួ អាចឈរតែឯងជាព្យាង្គ ឬពាក្យបាន ជាពិសេសនៅដើមពាក្យ។",
      },
      {
        titleKm: "ស្រៈពេញតួ · ឧទាហរណ៍",
        speaker: "lead",
        cameraPreset: "orbit_gentle",
        durationSec: 8,
        leadEmotion: "proud",
        leadAction: "talk",
        partnerEmotion: "joy_happy",
        partnerAction: "cheer_hop",
        narrationKm: `ដូចជា ${KHMER_INDEPENDENT_VOWELS_15.slice(0, 10).map((i) => i.exampleKm).join(", ")}, ឱកាស និង ឲ្យ។`,
      },
    ],
  },
  {
    id: "vannayut_coeng",
    titleKm: "វណ្ណយុត្ត · ផ្សំជើង & ទណ្ឌឃាដ",
    sectionLabelKm: "ផ្នែកទី៣ · វណ្ណយុត្ត & ជើង/៍",
    accentHex: "#7c3aed",
    backgroundId: "angkor_courtyard",
    locationReasonKm: "ទីលានប្រាសាទអង្គរ ស័ក្តិសមនឹងពាក្យ ប្រាសាទ, វប្បធម៌, ប្រវត្តិសាស្ត្រ, ស្ថាបត្យកម្ម",
    bgmTrackId: "royal_pinpeat",
    leadCharacterId: "hanuman",
    leadRoleKm: "គ្រូហនុមាន",
    partnerCharacterId: "apsara",
    partnerRoleKm: "អ្នកគ្រូអប្សរា",
    voiceMoodKm: "សំឡេងប្រុសម៉ឺងម៉ាត់ច្បាស់លាស់ ឆ្លើយឆ្លងជាមួយសំឡេងស្រីអ្នកនិទាន",
    beats: [
      {
        titleKm: "វណ្ណយុត្តខ្មែរទាំង ៩",
        speaker: "lead",
        cameraPreset: "low_hero",
        durationSec: 7.5,
        leadEmotion: "proud",
        leadAction: "talk",
        partnerEmotion: "joy_happy",
        partnerAction: "bow",
        narrationKm:
          "វណ្ណយុត្តខ្មែរសំខាន់ៗមាន៖ បន្តក់ ទណ្ឌឃាដ លេខទោ យុគលពិន្ទុ វិសជ្ជនី រនាំងធ្មេញ មូសិកទន្ត ត្រីសព្ទ និង អាមាត្យ។",
      },
      {
        titleKm: "ផ្សំជើងព្យញ្ជនៈ + ស្រៈ",
        speaker: "partner",
        cameraPreset: "wide",
        durationSec: 8,
        leadEmotion: "proud",
        leadAction: "idle",
        partnerEmotion: "joy_happy",
        partnerAction: "talk",
        narrationKm: `ព្យញ្ជនៈដើមកំណត់ពួក អ ឬ អ៊៖ ${KHMER_COENG_VOWEL_EXAMPLES.map((x) => x.wordKm).join(", ")}។`,
      },
      {
        titleKm: "ទណ្ឌឃាដ (៍) & តួប្រកបត្រួត",
        speaker: "lead",
        cameraPreset: "two_shot",
        durationSec: 8.5,
        leadEmotion: "proud",
        leadAction: "talk",
        partnerEmotion: "surprised",
        partnerAction: "talk",
        narrationKm: `ទណ្ឌឃាដបំបាំងសំឡេងចុង ឬរក្សាទម្រង់ប្រពៃណី៖ ${KHMER_TOANDAKHEAT_EXAMPLES.map((x) => x.wordKm).join(", ")}។`,
      },
    ],
  },
  {
    id: "digits",
    titleKm: "លេខខ្មែរ (០–៩ & ១–៩៩)",
    sectionLabelKm: "ធាតុផ្សំបន្ថែម · លេខខ្មែរ",
    accentHex: "#2563eb",
    backgroundId: "kids_playground_khmer_numbers_popup",
    locationReasonKm: "សួនកុមារ & កាតលោតលេខខ្មែរ ១-៩៩ ជាមួយស្រះឈូក និងទូកទា",
    bgmTrackId: "village_breeze",
    leadCharacterId: "khmer_woman",
    leadRoleKm: "អ្នកម្តាយខ្មែរ",
    partnerCharacterId: "khmer_kid",
    partnerRoleKm: "កូនប្រុស",
    voiceMoodKm: "សំឡេងអ្នកម្តាយកក់ក្តៅ រាប់លេខរីករាយជាមួយសំឡេងកូនប្រុស",
    beats: [
      {
        titleKm: "រាប់លេខខ្មែរ ០ ដល់ ៩",
        speaker: "lead",
        cameraPreset: "wide",
        durationSec: 7.5,
        leadEmotion: "joy_happy",
        leadAction: "wave",
        partnerEmotion: "joy_happy",
        partnerAction: "cheer_hop",
        narrationKm: `តោះកូនរាប់លេខខ្មែរជាមួយម្តាយ៖ ${KHMER_DIGITS_0_TO_9.map((d) => d.wordKm).join(", ")}!`,
      },
      {
        titleKm: "លេងល្បែងរាប់លេខ ១–៩៩",
        speaker: "partner",
        cameraPreset: "closeup_speaker",
        durationSec: 6.5,
        leadEmotion: "proud",
        leadAction: "talk",
        partnerEmotion: "joy_happy",
        partnerAction: "dance",
        narrationKm: "អរគុណអ្នកម្តាយ! កូនចេះរាប់លេខខ្មែរពី ១ ដល់ ៩៩ នៅលើឆាកសួនកុមារហើយ!",
      },
    ],
  },
] as const;

function buildScenesFromPack(pack: KhmerLiteracyScenePack, stamp: string): Story3DScene[] {
  return pack.beats.map((beat, idx) => ({
    id: `litpack-${pack.id}-${idx + 1}-${stamp}`,
    titleKm: beat.titleKm,
    durationSec: beat.durationSec,
    backgroundId: pack.backgroundId,
    cameraPreset: beat.cameraPreset,
    subtitleText: beat.narrationKm,
    bgm: { ...DEFAULT_SCENE_AUDIO, trackId: pack.bgmTrackId },
    actors: [
      {
        id: `litact-${pack.id}-${idx}-lead-${stamp}`,
        characterId: pack.leadCharacterId,
        x: -0.72,
        z: 0.22,
        facingYaw: 0.26,
        scale: 1.0,
        emotion: beat.leadEmotion,
        action: beat.leadAction,
        isSpeaking: beat.speaker === "lead",
      },
      {
        id: `litact-${pack.id}-${idx}-partner-${stamp}`,
        characterId: pack.partnerCharacterId,
        x: 0.72,
        z: 0.25,
        facingYaw: -0.26,
        scale: pack.partnerCharacterId === "elephant" ? 0.92 : 0.95,
        emotion: beat.partnerEmotion,
        action: beat.partnerAction,
        isSpeaking: beat.speaker === "partner",
      },
    ],
  }));
}

export function buildStory3DProjectFromLiteracyPack(packId: KhmerLiteracyPackId): Story3DProject {
  const pack =
    KHMER_LITERACY_SCENE_PACKS.find((p) => p.id === packId) ??
    KHMER_LITERACY_SCENE_PACKS[0];
  const stamp = Date.now().toString(36);
  return {
    version: 1,
    titleKm: `អក្សរសាស្ត្រខ្មែរ · ${pack.titleKm}`,
    scenes: buildScenesFromPack(pack, stamp),
    updatedAt: new Date().toISOString(),
    lockConsistency: true,
  };
}

export function buildFullKhmerLiteracySeriesProject(): Story3DProject {
  const stamp = Date.now().toString(36);
  const scenes = KHMER_LITERACY_SCENE_PACKS.flatMap((pack) => buildScenesFromPack(pack, stamp));
  return {
    version: 1,
    titleKm: "កម្រងមូលដ្ឋានអក្សរសាស្ត្រខ្មែរ (៦ ផ្នែក · សំឡេង & តួអង្គស៊ីគ្នា)",
    scenes,
    updatedAt: new Date().toISOString(),
    lockConsistency: true,
  };
}
