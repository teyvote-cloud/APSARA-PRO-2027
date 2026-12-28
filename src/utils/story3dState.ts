import type { Story3DTransitionStyleId } from "./story3dTransitions.ts";
import {
  DOLL_CHARACTER_CATALOG,
  DOLL_EMOTION_CATALOG,
  computeDollPose,
  computeSpeechEnvelope,
  createInitialDollState,
  isValidDollEmotion,
  normalizeDollEmotion,
  type DollCharacterId,
  type DollEmotion,
  type DollGesture,
  type DollPose,
} from "./roamingDollState.ts";
import {
  DEFAULT_SCENE_AUDIO,
  normalizeSceneAudio,
  type Story3DBgmTrackId,
  type Story3DSceneAudio,
} from "./story3dAudio.ts";

import {
  STORY3D_WILDLIFE_CATALOG,
  getStory3DCharacterMeta,
  isStory3DWildlifeCharacterId,
  isValidStory3DCharacterId,
  type Story3DCharacterId,
} from "./story3dWildlife.ts";
import {
  describeFocusDofPromptEn,
  normalizeCameraFocusTarget,
  normalizeDofSettings,
  normalizeOrbitSettings,
  type Story3DCameraFocusTarget,
  type Story3DDofSettings,
  type Story3DOrbitSettings,
} from "./story3dCamera.ts";
import {
  describeDialogueCameraPromptEn,
  normalizeDialogueCameraSettings,
  type Story3DDialogueCameraSettings,
} from "./story3dDialogueCamera.ts";
import {
  describeWeatherMoodPipelinePromptEn,
  describeWeatherPromptEn,
  normalizeStageWeather,
  type Story3DWeatherSettings,
} from "./story3dWeather.ts";
import {
  AGE_CULTURE_ORDER,
  BREATHING_ACTION_ORDER,
  DIALOGUE_ACTION_ORDER,
  EVERYDAY_ACTION_ORDER,
  EYE_LINE_ACTION_ORDER,
  FACIAL_ACTION_ORDER,
  HAND_GESTURE_ORDER,
  HEAD_MOTION_ORDER,
  POSTURE_ACTION_ORDER,
  buildDialogueMicroBrainForCharacter,
  buildTwoCharacterDialogueRound,
  describeDialogueMicroCuesPromptEn,
  describeDialogueRoundPromptEn,
  resolveEffectiveDialogueTurn,
  type ActorDialogueMicroOverride,
  type AgeCultureProfileEnum,
  type BreathingActionEnum,
  type DialogueActionEnum,
  type EverydayActionEnum,
  type EyeLineActionEnum,
  type FacialActionEnum,
  type HandGestureEnum,
  type HeadMotionEnum,
  type PostureActionEnum,
} from "./story3dDialogueMicroCues.ts";
import {
  STORY3D_VEHICLE_CATALOG,
  isStory3DVehicleCharacterId,
} from "./story3dVehicles.ts";
import {
  describeNavigationPromptEn,
  isActorNavigationActive,
  normalizeActorNavigation,
  type Story3DActorNavigation,
} from "./story3dNavigation.ts";
import {
  describeSeatAssignmentPromptEn,
  type Story3DActorSeatAssignment,
} from "./story3dCarBoarding.ts";
import {
  describeScenePropsPromptEn,
  normalizeStory3DSceneProps,
  type Story3DSceneProp,
} from "./story3dSceneProps.ts";

export type Story3DBackgroundId =
  | "angkor_courtyard"
  | "lotus_pond"
  | "palace_sunset"
  | "bamboo_moon"
  | "rice_field"
  | "khmer_village"
  | "mountain_waterfall"
  | "forest_mountains"
  | "rainy_ancient_village"
  | "studio_night"
  | "misty_dawn_lake"
  | "chinese_market_street"
  | "khmer_market_street"
  | "korean_market_street"
  | "european_market_street"
  | "asian_market_street"
  | "highrise_market_street"
  | "khmer_lakeside_village"
  | "khmer_school_campus"
  | "khmer_pagoda_garden"
  | "deep_jungle_wildlife"
  | "deep_jungle_village_lake"
  | "wildlife_river_courtyard"
  | "kids_playground_wildlife"
  | "kids_playground_khmer_alphabet"
  | "kids_playground_alphabet_popup"
  | "kids_playground_khmer_pond_popup"
  | "kids_playground_srah_popup"
  | "kids_playground_khmer_numbers_popup"
  | "kids_playground_khmer_literacy_popup"
  | "kids_playground_az_popup"
  | "ancient_temple_river"
  | "khmer_millionaire_mansion"
  | "khmer_classroom"
  | "khmer_living_room"
  | "khmer_train_station"
  | "living_nature_sanctuary"
  | "music_nature_festival"
  | "khmer_new_year_sangkran"
  | "khmer_pchum_ben"
  | "khmer_bon_om_touk"
  | "khmer_meak_bochea"
  | "khmer_visak_bochea"
  | "khmer_chol_preah_vossa"
  | "khmer_chenh_preah_vossa"
  | "khmer_kathin_tean"
  | "khmer_phka_prak_phnom_khsach_abhisek"
  | "khmer_chrot_preah_nongkoal"
  | "khmer_bon_dar_lean"
  | "khmer_chinese_new_year"
  | "khmer_leang_neak_ta"
  | "khmer_sen_donta_housewarming";

export type Story3DCameraPreset =
  | "wide"
  | "closeup_speaker"
  | "two_shot"
  | "low_hero"
  | "orbit_gentle";

export type Story3DAction =
  | "idle"
  | "walk_center"
  | "walk_drink"
  | "soar_glide"
  | "wave"
  | "talk"
  | "bow"
  | "dance"
  | "cheer_hop"
  | "sit_rest"
  | "play_fight"
  | "stalk_hunt"
  | "alert_flee"
  | "solo_roam_sit"
  | "slow_turn_glow"
  | "nurture_care"
  | "kite_run"
  | "sampeah_rest"
  | "hug_knees_rain"
  | "turn_away";

export interface Story3DBackgroundMeta {
  id: Story3DBackgroundId;
  labelKm: string;
  descKm: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  groundColor: number;
  fogColor: number;
  keyLightColor: number;
  keyLightIntensity: number;
  rimLightColor: number;
  hemiSky: number;
  hemiGround: number;
  accentSwatch: string;
  promptSettingEn: string;
}

export const STORY3D_BACKGROUNDS: readonly Story3DBackgroundId[] = [
  "angkor_courtyard",
  "lotus_pond",
  "palace_sunset",
  "bamboo_moon",
  "rice_field",
  "khmer_village",
  "mountain_waterfall",
  "forest_mountains",
  "rainy_ancient_village",
  "studio_night",
  "misty_dawn_lake",
  "chinese_market_street",
  "khmer_market_street",
  "korean_market_street",
  "european_market_street",
  "asian_market_street",
  "highrise_market_street",
  "khmer_lakeside_village",
  "khmer_school_campus",
  "khmer_pagoda_garden",
  "deep_jungle_wildlife",
  "deep_jungle_village_lake",
  "wildlife_river_courtyard",
  "kids_playground_wildlife",
  "kids_playground_khmer_alphabet",
  "kids_playground_alphabet_popup",
  "kids_playground_khmer_pond_popup",
  "kids_playground_srah_popup",
  "kids_playground_khmer_numbers_popup",
  "kids_playground_khmer_literacy_popup",
  "kids_playground_az_popup",
  "ancient_temple_river",
  "khmer_millionaire_mansion",
  "khmer_classroom",
  "khmer_living_room",
  "khmer_train_station",
  "living_nature_sanctuary",
  "music_nature_festival",
  "khmer_new_year_sangkran",
  "khmer_pchum_ben",
  "khmer_bon_om_touk",
  "khmer_meak_bochea",
  "khmer_visak_bochea",
  "khmer_chol_preah_vossa",
  "khmer_chenh_preah_vossa",
  "khmer_kathin_tean",
  "khmer_phka_prak_phnom_khsach_abhisek",
  "khmer_chrot_preah_nongkoal",
  "khmer_bon_dar_lean",
  "khmer_chinese_new_year",
  "khmer_leang_neak_ta",
  "khmer_sen_donta_housewarming",
] as const;

export const STORY3D_BACKGROUND_CATALOG: Record<Story3DBackgroundId, Story3DBackgroundMeta> = {
  angkor_courtyard: {
    id: "angkor_courtyard",
    labelKm: "ទីលានអង្គរ",
    descKm: "ប្រាង្គថ្មបុរាណ & គោមមាស",
    skyTop: "#1f2b4d",
    skyMid: "#6b4f6e",
    skyBottom: "#f2a65a",
    groundColor: 0x6b6052,
    fogColor: 0x4b3b4e,
    keyLightColor: 0xffd59c,
    keyLightIntensity: 2.05,
    rimLightColor: 0x8ec5ff,
    hemiSky: 0xffe4be,
    hemiGround: 0x3b2f24,
    accentSwatch: "#d97706",
    promptSettingEn: "ancient Angkor sandstone temple courtyard at golden dusk with glowing lanterns",
  },
  lotus_pond: {
    id: "lotus_pond",
    labelKm: "ស្រះផ្កាឈូក",
    descKm: "ផ្កាឈូកផ្កាឈូក & ស្ពានឈើ",
    skyTop: "#0f2e47",
    skyMid: "#1e5b72",
    skyBottom: "#f4b995",
    groundColor: 0x165b6e,
    fogColor: 0x1a4459,
    keyLightColor: 0xffe5c8,
    keyLightIntensity: 1.9,
    rimLightColor: 0x5eead4,
    hemiSky: 0xa5f3fc,
    hemiGround: 0x153540,
    accentSwatch: "#06b6d4",
    promptSettingEn: "tranquil Khmer lotus pond with pink blossoms, arched wooden bridge, floating lanterns",
  },
  palace_sunset: {
    id: "palace_sunset",
    labelKm: "ព្រះរាជវាំង",
    descKm: "កម្រាលព្រំក្រហម & សសរមាស",
    skyTop: "#2b1630",
    skyMid: "#7d2e46",
    skyBottom: "#f59e0b",
    groundColor: 0x6b202d,
    fogColor: 0x4c2032,
    keyLightColor: 0xffcb80,
    keyLightIntensity: 2.1,
    rimLightColor: 0xf472b6,
    hemiSky: 0xfde68a,
    hemiGround: 0x3b1520,
    accentSwatch: "#e11d48",
    promptSettingEn: "royal Cambodian palace hall at sunset with red carpet runner, gilded pillars, warm lanterns",
  },
  bamboo_moon: {
    id: "bamboo_moon",
    labelKm: "ព្រៃឫស្សីចន្ទ្រា",
    descKm: "ព្រះចន្ទពេញវង់ & អំពិលអំពែក",
    skyTop: "#081221",
    skyMid: "#112b3c",
    skyBottom: "#1e4b56",
    groundColor: 0x1e382b,
    fogColor: 0x122630,
    keyLightColor: 0xcbe9ff,
    keyLightIntensity: 1.65,
    rimLightColor: 0x34d399,
    hemiSky: 0x7dd3fc,
    hemiGround: 0x0f1f18,
    accentSwatch: "#10b981",
    promptSettingEn: "moonlit emerald bamboo grove with glowing full moon and drifting warm fireflies",
  },
  rice_field: {
    id: "rice_field",
    labelKm: "វាលស្រែខ្មែរ",
    descKm: "ផ្ទះឈើ ដើមត្នោត & ទឹកហូរ",
    skyTop: "#1f5f99",
    skyMid: "#6cb0d6",
    skyBottom: "#fde6a2",
    groundColor: 0x739c34,
    fogColor: 0x99b8a8,
    keyLightColor: 0xfff0c4,
    keyLightIntensity: 2.25,
    rimLightColor: 0xbae6fd,
    hemiSky: 0xdbeafe,
    hemiGround: 0x4c5e21,
    accentSwatch: "#84cc16",
    promptSettingEn: "sunny Cambodian golden rice field swaying in breeze with wooden stilt house, sugar palm trees, flowing stream, forested mountains, drifting clouds and birds",
  },
  khmer_village: {
    id: "khmer_village",
    labelKm: "ភូមិផ្ទះឈើខ្មែរ",
    descKm: "ផ្ទះឈើពីរខ្នង ត្នោត & ព្រៃភ្នំ",
    skyTop: "#1e4f8a",
    skyMid: "#69a6c8",
    skyBottom: "#f7d39c",
    groundColor: 0x8f7c54,
    fogColor: 0x8daab0,
    keyLightColor: 0xffebd0,
    keyLightIntensity: 2.2,
    rimLightColor: 0xfde68a,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x4f432b,
    accentSwatch: "#f59e0b",
    promptSettingEn: "animated traditional Cambodian wooden stilt-house village with rising chimney smoke, swaying sugar palms and banana trees, flowering bushes, flowing stream, misty forested mountains, drifting clouds and soaring birds",
  },
  mountain_waterfall: {
    id: "mountain_waterfall",
    labelKm: "ព្រៃភ្នំ & ទឹកជ្រោះ",
    descKm: "ទឹកហូរជ្រោះ ភ្នំបៃតង & រុក្ខជាតិ",
    skyTop: "#113d63",
    skyMid: "#3f87a6",
    skyBottom: "#b8e6d5",
    groundColor: 0x2f6845,
    fogColor: 0x4d8285,
    keyLightColor: 0xeffbf5,
    keyLightIntensity: 2.05,
    rimLightColor: 0x67e8f9,
    hemiSky: 0xcffafe,
    hemiGround: 0x1d3f2b,
    accentSwatch: "#14b8a6",
    promptSettingEn: "lush Cambodian Kulen mountain forest with animated cascading waterfall, flowing turquoise river, mist spray, swaying palms, ferns, tropical plants, wooden bridge, and fluttering butterflies",
  },
  forest_mountains: {
    id: "forest_mountains",
    labelKm: "ភ្នំ & ព្រៃឈើ 3D",
    descKm: "ភ្នំអ័ព្ទរសាត់ · ដើមឈើបក់ & ស្លឹកជ្រុះ",
    skyTop: "#1d5d96",
    skyMid: "#6cb5dc",
    skyBottom: "#f8e2b2",
    groundColor: 0x52913b,
    fogColor: 0x8cb8c4,
    keyLightColor: 0xfff3cb,
    keyLightIntensity: 2.25,
    rimLightColor: 0xbde8ff,
    hemiSky: 0xdff2ff,
    hemiGround: 0x3b592c,
    accentSwatch: "#22c55e",
    promptSettingEn: "Pixar-style 3D animated lush mountain valley with layered misty snow-tipped mountains, drifting valley clouds, wind-swaying broadleaf trees with soft blossoms, layered swaying mountain pines, golden sunbeams, fluttering falling leaves, soaring birds, and meadow butterflies",
  },
  rainy_ancient_village: {
    id: "rainy_ancient_village",
    labelKm: "ផ្ទះបុរាណ ប្រាសាទ & ភ្លៀង",
    descKm: "ផ្ទះបុរាណ ប្រាសាទ ផ្លូវលំ ខ្យល់ & ទឹកភ្លៀង",
    skyTop: "#142130",
    skyMid: "#2c4159",
    skyBottom: "#5b738a",
    groundColor: 0x3b4d38,
    fogColor: 0x3a4d61,
    keyLightColor: 0xcbe0f5,
    keyLightIntensity: 1.72,
    rimLightColor: 0x7dd3fc,
    hemiSky: 0x9ab8d4,
    hemiGround: 0x263238,
    accentSwatch: "#60a5fa",
    promptSettingEn: "Pixar-style 3D animated rainy Cambodian village with traditional ancient wooden stilt house glowing with warm windows, ancient Angkor sandstone temple prang rising through mist, curving wet dirt lane with rippling rain puddles, wind-swaying trees and sugar palms, visible sweeping wind streaks, drifting storm clouds, blown leaves, and slanted falling rain",
  },
  studio_night: {
    id: "studio_night",
    labelKm: "ឆាកស្តូឌីយោ",
    descKm: "ពន្លឺ Spotlight ផ្ដោតតួអង្គ",
    skyTop: "#090c14",
    skyMid: "#141b2d",
    skyBottom: "#232e47",
    groundColor: 0x1e2536,
    fogColor: 0x0e1320,
    keyLightColor: 0xfff1dc,
    keyLightIntensity: 2.1,
    rimLightColor: 0xfbbf24,
    hemiSky: 0xcbd5e1,
    hemiGround: 0x0c1018,
    accentSwatch: "#a78bfa",
    promptSettingEn: "minimalist cinematic dark 3D animation stage with warm golden rim lighting",
  },
  misty_dawn_lake: {
    id: "misty_dawn_lake",
    labelKm: "បឹងអ័ព្ទពេលព្រឹក",
    descKm: "ពន្លឺមាសព្រឹកព្រលឹម · អ័ព្ទ & ទឹកស្ងប់",
    skyTop: "#1f3556",
    skyMid: "#a66c6f",
    skyBottom: "#f9c87c",
    groundColor: 0x3b5938,
    fogColor: 0xc29b82,
    keyLightColor: 0xffd28a,
    keyLightIntensity: 2.35,
    rimLightColor: 0xffe4b5,
    hemiSky: 0xa4c9e8,
    hemiGround: 0x38422b,
    accentSwatch: "#f59e0b",
    promptSettingEn: "tranquil misty lake shoreline at golden dawn sunrise with soft drifting morning fog, calm reflective water, warm golden light shafts, lush mossy bank, reeds, and distant hazy forested hills",
  },
  ancient_temple_river: {
    id: "ancient_temple_river",
    labelKm: "ប្រាសាទបុរាណ & ទឹកហូរសត្វព្រៃ",
    descKm: "ប្រាសាទថ្មបុរាណ · ដើមឈើធំៗ · ទឹកហូរ · ត្រីលោត & សត្វធំៗចុះផឹកទឹក",
    skyTop: "#1f4e78",
    skyMid: "#5b9ab5",
    skyBottom: "#f5d79c",
    groundColor: 0x3d6e35,
    fogColor: 0x8fb5a8,
    keyLightColor: 0xffe4b3,
    keyLightIntensity: 2.35,
    rimLightColor: 0xa7f3d0,
    hemiSky: 0xdcf2ff,
    hemiGround: 0x2f4d2c,
    accentSwatch: "#14b8a6",
    promptSettingEn: "breathtaking sunlit ancient sandstone Khmer temple surrounded by giant buttress-root banyan trees with swaying canopies and hanging vines, cascading waterfall feeding a crystal-clear flowing turquoise river, golden koi fish jumping with splashes, blooming lotuses, rising temple incense, soaring white birds, and lifelike elephants and deer walking down to the riverbank to drink water with ripples",
  },
  khmer_millionaire_mansion: {
    id: "khmer_millionaire_mansion",
    labelKm: "ផ្ទះមហាសេដ្ឋីបុរាណខ្មែរ",
    descKm: "ផ្ទះឈើបុរាណឡើងជណ្តើរបាន · ដើមឈើធំៗ · សត្វចិញ្ចឹមច្រើន",
    skyTop: "#1d4ed8",
    skyMid: "#60a5fa",
    skyBottom: "#fde68a",
    groundColor: 0x4b7f36,
    fogColor: 0xa7c9b8,
    keyLightColor: 0xffe9b8,
    keyLightIntensity: 2.38,
    rimLightColor: 0xfde68a,
    hemiSky: 0xe6f4ff,
    hemiGround: 0x36532a,
    accentSwatch: "#d97706",
    promptSettingEn: "grand ancient Cambodian millionaire teak stilt mansion with curved 3-tier tiled roof, golden Naga handrails, wide walkable staircase climbing onto an elevated veranda with auto-opening carved double doors, twin rippling lotus fountains, surrounding giant swaying ancient banyan shade trees and sugar palms, warm golden sunlight beams, soaring birds, butterflies, and 13 lively animated pets roaming freely across the manicured estate yard",
  },
  khmer_classroom: {
    id: "khmer_classroom",
    labelKm: "បន្ទប់រៀនខ្មែរ (សិស្ស & តុអង្គុយ)",
    descKm: "សិស្ស ២០ នាក់កំពុងរៀន · គ្រូបង្រៀនក្ដារខៀន · តុមុខទំនេរអង្គុយរៀនបាន",
    skyTop: "#1d4ed8",
    skyMid: "#60a5fa",
    skyBottom: "#fef3c7",
    groundColor: 0xe8dfd0,
    fogColor: 0xf4ecd8,
    keyLightColor: 0xfff5dc,
    keyLightIntensity: 2.25,
    rimLightColor: 0xbae6fd,
    hemiSky: 0xffffff,
    hemiGround: 0xc2b89f,
    accentSwatch: "#0f766e",
    promptSettingEn: "bright sunlit Cambodian primary school classroom with cream and sage ceramic tile floor, green chalkboard displaying Khmer letters and math, golden school motto banner, waving Cambodian flag, spinning ceiling fans, ticking analog clock, rotating globe, bookshelves, diagonal golden window sunbeams, an expressive teacher pointing at the board, 20 lively animated students writing, reading, and raising hands, plus two wide-open front double study desks with sittable wooden benches where story characters can sit and study",
  },
  khmer_living_room: {
    id: "khmer_living_room",
    labelKm: "បន្ទប់ទទួលភ្ញៀវខ្មែរ (អង្គុយរៀនបាន)",
    descKm: "សាឡុង · កៅអីអង្គុយ · តុរៀន & តែក្ដៅ · ឆ្មា & ត្រីខយ",
    skyTop: "#2563eb",
    skyMid: "#7dd3fc",
    skyBottom: "#fef3c7",
    groundColor: 0xb07d4f,
    fogColor: 0xf4ead5,
    keyLightColor: 0xfff2d0,
    keyLightIntensity: 2.3,
    rimLightColor: 0xfde68a,
    hemiSky: 0xffffff,
    hemiGround: 0x9c7a52,
    accentSwatch: "#b45309",
    promptSettingEn: "warm sunlit Cambodian home living room with golden teak parquet floor, ornate burgundy and gold Khmer lotus area rug, cream and sage wainscoted walls, framed Angkor sunrise painting, teak media console with glowing smart TV and swimming goldfish bowl, ticking analog wall clock, tall bookcase packed with colorful books, panoramic left windows with billowing sheer curtains and swaying garden trees, spinning wooden ceiling fan, diagonal golden sunbeams with floating dust motes, curled breathing orange cat on a floor cushion, plush 3-seater sofa, two cozy armchairs, coffee table with open study notebooks, pencils, and steaming Khmer teapot and cups, plus a dedicated study desk with glowing lamp and sittable chair where story characters can sit and study",
  },
  khmer_train_station: {
    id: "khmer_train_station",
    labelKm: "ស្ថានីយ & រថភ្លើងខ្មែរ (បើកទ្វារ ចូលអង្គុយបាន)",
    descKm: "ផ្លូវរថភ្លើង · ទ្វារបើកបិទស្វ័យប្រវត្តិ · កៅអីអង្គុយក្នុងទូរថភ្លើង",
    skyTop: "#1d4ed8",
    skyMid: "#60a5fa",
    skyBottom: "#fef3c7",
    groundColor: 0xdfd4be,
    fogColor: 0xe6eff5,
    keyLightColor: 0xfff5dc,
    keyLightIntensity: 2.35,
    rimLightColor: 0xfde68a,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x6b705c,
    accentSwatch: "#0f4c5c",
    promptSettingEn: "sunlit Cambodian express railway station with sandstone platform and golden yellow safety line, Khmer railway station signboard and fluttering flags, ticking analog station clock, wrought-iron lamps, working railway crossing gate with alternating blinking red signal lamps, twin steel rails on gravel ballast and wooden sleepers, a royal teal and brass classic locomotive puffing rhythmic white steam with spinning spoked wheels and glowing headlight beam, an open-front boardable passenger carriage with auto-opening sliding double doors and retractable boarding step, warm teak interior with overhead luggage racks and four plush sittable Khmer-patterned seats looking out panoramic windows at swaying sugar palms, distant blue-green mountains, soaring birds, and a second express train gliding across a far horizon viaduct",
  },
  chinese_market_street: {
    id: "chinese_market_street",
    labelKm: "ផ្ទះចិន ហាង & ផ្សារ",
    descKm: "ហាងកាហ្វេ ហាងបាយ ផ្សារ & មនុស្សរស់រវើក",
    skyTop: "#1a2d4c",
    skyMid: "#8c5c5c",
    skyBottom: "#f7b86e",
    groundColor: 0x59534c,
    fogColor: 0x6b4f4e,
    keyLightColor: 0xffd9a0,
    keyLightIntensity: 2.15,
    rimLightColor: 0xfca5a5,
    hemiSky: 0xffe8cc,
    hemiGround: 0x3a2e28,
    accentSwatch: "#ef4444",
    promptSettingEn: "lively full-screen animated traditional Chinese street market at golden dusk with curved tiled roofs, cozy coffee shop with steaming espresso aroma, bustling rice noodle eatery with rising cooking steam, vibrant outdoor market stalls with colorful awnings and produce baskets, glowing swaying red silk lanterns, fluttering shop banners, and animated shopkeepers, barista, chef, and strolling villagers gesturing warmly",
  },
  khmer_market_street: {
    id: "khmer_market_street",
    labelKm: "ផ្ទះខ្មែរ ហាង & ផ្សារ",
    descKm: "ហាងកាហ្វេ ហាងបាយ ផ្សារ & អ្នកភូមិរស់រវើក",
    skyTop: "#1a467a",
    skyMid: "#d9925e",
    skyBottom: "#fce0a6",
    groundColor: 0x9c7f5a,
    fogColor: 0xa68970,
    keyLightColor: 0xffe4b3,
    keyLightIntensity: 2.25,
    rimLightColor: 0xfde68a,
    hemiSky: 0xfff0d4,
    hemiGround: 0x4f3e2d,
    accentSwatch: "#f59e0b",
    promptSettingEn: "lively full-screen animated traditional Cambodian Khmer village market street at golden hour featuring a wooden Khmer stilt house with gilded ridge finials and chimney smoke, cozy Khmer coffee shop with steaming kettle and iced coffee counter, bustling Khmer rice and soup shop with cooking steam cauldron and bamboo steamers, colorful outdoor market stalls stocked with tropical fruits, lotus flowers, and krama silk scarves, swaying sugar palms, fluttering banners, glowing lanterns, and gesturing Khmer villagers",
  },
  korean_market_street: {
    id: "korean_market_street",
    labelKm: "ផ្ទះកូរ៉េ ហាង & ផ្សារ",
    descKm: "ហាងកាហ្វេ ហាងបាយ ផ្សារ & ផ្កាសាគូរ៉ារស់រវើក",
    skyTop: "#1c3460",
    skyMid: "#a87fa0",
    skyBottom: "#f9cfb2",
    groundColor: 0x7e828a,
    fogColor: 0x9b8294,
    keyLightColor: 0xffe4c4,
    keyLightIntensity: 2.2,
    rimLightColor: 0xf9a8d4,
    hemiSky: 0xfff0f6,
    hemiGround: 0x3b3d4a,
    accentSwatch: "#ec4899",
    promptSettingEn: "lively full-screen animated traditional Korean hanok village market street at spring golden dusk featuring curved dark giwa clay tile hanok houses with dancheong painted eaves, glowing hanji lattice doors, and onggi kimchi jars, cozy hanok coffee shop with steaming espresso bar and outdoor benches, bustling Korean rice and soup eatery with bubbling cauldron steam, colorful outdoor market stalls with hanbok silk bolts, celadon pottery, pears, and kimchi jars, swaying red-blue cheongsachorong silk lanterns, blooming cherry blossom and ginkgo trees with drifting pink petals, and gesturing villagers in hanbok attire",
  },
  european_market_street: {
    id: "european_market_street",
    labelKm: "ផ្ទះអ៊ឺរ៉ុប ហាង & ផ្សារ",
    descKm: "ហាងកាហ្វេ ហាងបាយ ផ្សារ & ប្រភពទឹករស់រវើក",
    skyTop: "#1d3d6e",
    skyMid: "#8ba6c4",
    skyBottom: "#f9d6a5",
    groundColor: 0x9c9286,
    fogColor: 0x8e99a6,
    keyLightColor: 0xffe6bd,
    keyLightIntensity: 2.25,
    rimLightColor: 0xfde68a,
    hemiSky: 0xeef5ff,
    hemiGround: 0x4b4238,
    accentSwatch: "#0284c7",
    promptSettingEn: "lively full-screen animated European old-town cobblestone square at golden hour featuring half-timbered pastel townhouses with geranium flowerboxes and a clocktower spire, tiered stone plaza fountain with arcing water droplets, sidewalk espresso cafe with striped awning and steaming coffee bar, bustling European bistro and rice eatery with steaming copper stew pot, colorful open-air market stalls with bread, flowers, cheese wheels, and linens, overhead Edison festoon string lights, potted cypress trees, and gesturing townspeople",
  },
  asian_market_street: {
    id: "asian_market_street",
    labelKm: "ផ្ទះអាស៊ី ហាង & ផ្សារ",
    descKm: "ហាងកាហ្វេ ហាងបាយ ផ្សារ & គោមសូត្ររស់រវើក",
    skyTop: "#0f3d56",
    skyMid: "#3d828c",
    skyBottom: "#f8c87a",
    groundColor: 0x9a6f4b,
    fogColor: 0x5c7375,
    keyLightColor: 0xffe2ad,
    keyLightIntensity: 2.2,
    rimLightColor: 0x5eead4,
    hemiSky: 0xfff0d4,
    hemiGround: 0x3b3128,
    accentSwatch: "#0d9488",
    promptSettingEn: "lively full-screen animated heritage Asian market village at golden dusk featuring saffron-ochre, jade, and coral two-story shophouses with turquoise louvered shutters, upper teak balconies, cascading bougainvillea, and pitched clay tile roofs beside a serene turquoise lotus canal and distant golden stupa, welcoming market gate, cozy Asian coffee shop with brass drip kettle and rising coffee steam, bustling Asian rice and wok eatery with hammered broth pot and bamboo steamers emitting cooking steam, colorful outdoor market stalls with tropical fruit, silk lanterns, brocade fabrics, spices, tea, and lotus flowers, overhead jewel-toned silk lantern garlands, swaying bamboo clusters, glowing golden fireflies, and gesturing villagers",
  },
  highrise_market_street: {
    id: "highrise_market_street",
    labelKm: "អាគារខ្ពស់ ហាង & ផ្សារ",
    descKm: "ហាងកាហ្វេ ហាងបាយ ផ្សារក្រុង & រថយន្តរស់រវើក",
    skyTop: "#0b1936",
    skyMid: "#5c4a7d",
    skyBottom: "#f5b57c",
    groundColor: 0x3f4859,
    fogColor: 0x343f5c,
    keyLightColor: 0xffdfb0,
    keyLightIntensity: 2.25,
    rimLightColor: 0x38bdf8,
    hemiSky: 0xdbeafe,
    hemiGround: 0x1e293b,
    accentSwatch: "#38bdf8",
    promptSettingEn: "lively full-screen animated modern metropolitan city market plaza at twilight surrounded by tall illuminated glass skyscrapers with glowing window grids, pulsing neon crown bands, rooftop spires with blinking red beacons, and moving cars along a city boulevard behind a sleek market archway, modern glass-and-walnut coffee shop with stainless espresso machine and rising coffee steam, bustling urban rice and bento eatery with copper broth pot and steamers emitting cooking steam, four vibrant outdoor pop-up market booths with fruit crates, urban apparel, spices, and potted plants, overhead Edison festoon lights, streetlamps, and gesturing city pedestrians",
  },
  khmer_lakeside_village: {
    id: "khmer_lakeside_village",
    labelKm: "ភូមិខ្មែរ មាត់បឹង & សត្វព្រៃ",
    descKm: "ផ្ទះខ្មែរ ដើមឈើធំៗ វាលស្រែ ត្រីលោត & សត្វផឹកទឹក",
    skyTop: "#1a528c",
    skyMid: "#6cb8d8",
    skyBottom: "#fce2a4",
    groundColor: 0x5c8539,
    fogColor: 0x9ec4ba,
    keyLightColor: 0xffefd0,
    keyLightIntensity: 2.3,
    rimLightColor: 0x9be7ff,
    hemiSky: 0xdff5ff,
    hemiGround: 0x3b5228,
    accentSwatch: "#10b981",
    promptSettingEn: "lively full-screen animated traditional Cambodian Khmer lakeside village at sunny golden morning featuring wooden stilt houses with gilded ridge finials and rising cooking smoke, grand towering spreading banyan and rain trees swaying gently in the breeze beside sugar palms, terraced emerald and golden rice paddy fields bordering an expansive shimmering turquoise lake, dozens of glistening fish leaping in playful arcs across the lake with white splash rings, a bobbing wooden fishing boat by a timber pier, gesturing Khmer villagers, and articulated forest wildlife including a deer, elephant, muntjac, and rabbit walking calmly down to the water's edge to drink with expanding ripples",
  },
  khmer_school_campus: {
    id: "khmer_school_campus",
    labelKm: "សាលារៀនខ្មែរ & សួនច្បារ",
    descKm: "អគារសាលាច្រើនខ្នង សិស្ស ដើមឈើធំៗ ទង់ជាតិ សួនផ្កា & សួនបន្លែ",
    skyTop: "#1a5fb4",
    skyMid: "#7ec8e8",
    skyBottom: "#ffedc2",
    groundColor: 0x5b923d,
    fogColor: 0xb7d9e6,
    keyLightColor: 0xfff3d4,
    keyLightIntensity: 2.35,
    rimLightColor: 0x9be7ff,
    hemiSky: 0xdff5ff,
    hemiGround: 0x3f622c,
    accentSwatch: "#f59e0b",
    promptSettingEn: "lively full-screen animated Cambodian school campus on a bright sunny morning featuring multiple traditional ochre-and-terracotta tiled school buildings including a two-story main hall labeled Primary School and left and right classroom wings with verandas, covered bicycle shed, courtyard benches, central flagpole pedestal with a rippling Cambodian national flag, many lively students and a welcoming teacher saluting the flag, strolling, waving, chatting, admiring a vibrant brick-bordered flower garden with swaying blooms and fluttering butterflies, and watering a lush bamboo-bordered vegetable garden with cabbages, carrot fronds, and tomato trellises, framed by towering flame-blossom shade trees and swaying sugar palms with drifting petals",
  },
  khmer_pagoda_garden: {
    id: "khmer_pagoda_garden",
    labelKm: "វត្តខ្មែរ & សួនច្បារ",
    descKm: "ព្រះវិហារ ចេតិយមាស ដើមពោធិ៍ធំៗ ទង់ជាតិ សួនផ្កា & សួនបន្លែ",
    skyTop: "#1d4ed8",
    skyMid: "#7dd3fc",
    skyBottom: "#fde68a",
    groundColor: 0x568a39,
    fogColor: 0xbdd9e0,
    keyLightColor: 0xfff1c9,
    keyLightIntensity: 2.38,
    rimLightColor: 0x9be7ff,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x3b5928,
    accentSwatch: "#eab308",
    promptSettingEn: "lively full-screen animated Cambodian Buddhist pagoda (Wat) grounds on a serene golden morning featuring a grand multi-tiered terracotta-and-gold Vihear temple with sculpted Naga staircase rails, gilded Chofah spires, bronze incense urn emitting rising smoke, flanking golden stupas, monks' living hall (Kuti), open Sala Chhan pavilion, central octagonal flagpole pedestal with rippling Cambodian national flag and Buddhist flag, towering sacred Bodhi shade trees wrapped with saffron sashes and drifting golden leaves, vibrant brick-bordered flower garden with swaying blooms and butterflies, lush bamboo-bordered monastic vegetable garden with cabbages, herbs, tomato trellises, and water jar, and animated monks and villagers performing sampeah, saluting the flag, strolling, waving, chatting, and watering vegetables",
  },
  deep_jungle_wildlife: {
    id: "deep_jungle_wildlife",
    labelKm: "ព្រៃជ្រៅ & សត្វប្លែកៗ",
    descKm: "ដើមឈើធំៗ ទឹកជ្រោះ បឹង សត្វព្រៃច្រើនប្រភេទ & អំពិលអំពែក",
    skyTop: "#134e4a",
    skyMid: "#4d908e",
    skyBottom: "#e9d8a6",
    groundColor: 0x2d5a2b,
    fogColor: 0x5c8b78,
    keyLightColor: 0xfff3cb,
    keyLightIntensity: 2.28,
    rimLightColor: 0x67e8f9,
    hemiSky: 0xccf2ec,
    hemiGround: 0x1e3f20,
    accentSwatch: "#22c55e",
    promptSettingEn: "lively full-screen animated deep tropical rainforest wildlife sanctuary filled with towering ancient buttress trees, swaying liana vines, diagonal golden canopy sunbeams, a cascading cliff waterfall with rising mist feeding an emerald lagoon with floating lily pads, lotuses, and leaping koi fish, dense instanced ferns, mossy boulders, glowing exotic mushrooms, drifting golden fireflies, fluttering giant butterflies, and a rich gathering of animated wildlife including elephant, deer, tiger, tiger cub, monkey, bear, crocodile, muntjac, rabbit, wolf, owl, snake, soaring eagle, giraffe, fanning peacock, colorful toucans, and wading pink flamingos",
  },
  deep_jungle_village_lake: {
    id: "deep_jungle_village_lake",
    labelKm: "ព្រៃជ្រៅ & សត្វប្លែកៗ ផ្លូវភូមិ មាត់បឹង",
    descKm: "ដើមឈើធំៗ វល្លិយោង ទឹកជ្រោះ បឹងមរកត ផ្លូវភូមិ ផ្ទះឈើខ្មែរ & សត្វព្រៃចម្រុះ",
    skyTop: "#134e4a",
    skyMid: "#529994",
    skyBottom: "#f3dcab",
    groundColor: 0x2d5a2b,
    fogColor: 0x62907b,
    keyLightColor: 0xfff2c9,
    keyLightIntensity: 2.32,
    rimLightColor: 0x67e8f9,
    hemiSky: 0xd4f4ef,
    hemiGround: 0x1e3f20,
    accentSwatch: "#10b981",
    promptSettingEn: "lively full-screen animated deep tropical rainforest and Cambodian lakeside village combining towering ancient buttress trees, swaying liana vines, golden canopy sunbeams, a cascading cliff waterfall with rising mist feeding an emerald lagoon with lily pads, glowing mushrooms, leaping fish, fireflies, giant butterflies, and exotic wildlife (elephant, deer, tiger, tiger cub, monkey, bear, crocodile, muntjac, rabbit, wolf, owl, snake, soaring eagle, giraffe, fanning peacock, toucans, and pink flamingos) alongside a sunlit red-earth village road bordered by bamboo fences, swaying lanterns, traditional wooden Khmer stilt houses with rising cooking smoke, sugar palms, glazed water jar, timber lakeside pier, bobbing wooden boat, and strolling waving villagers",
  },
  wildlife_river_courtyard: {
    id: "wildlife_river_courtyard",
    labelKm: "ទីធ្លាក្រឡា មាត់ទឹក & សត្វព្រៃ",
    descKm: "ដើមឈើធំៗជុំវិញទីធ្លាក្រឡា ស្មៅមាត់ទឹក ទឹកទន្លេហូរ ត្រីលោត ទូក & សត្វព្រៃរស់រវើក",
    skyTop: "#155e75",
    skyMid: "#38a3a5",
    skyBottom: "#fef3c7",
    groundColor: 0x487f35,
    fogColor: 0x7cb59e,
    keyLightColor: 0xfff5d6,
    keyLightIntensity: 2.35,
    rimLightColor: 0x7dd3fc,
    hemiSky: 0xdff7ff,
    hemiGround: 0x264b22,
    accentSwatch: "#0ea5e9",
    promptSettingEn: "lively realistic animated 3D sandstone grid courtyard surrounded by towering giant buttress trees, Cambodian sugar palms, lush instanced riverbank grass, swaying reeds and cattails, mossy river boulders, floating blooming lotuses, a crystal-blue flowing meandering river with scrolling ripples, an arched wooden footbridge, timber pier, bobbing rideable wooden boat, swimming and leaping colorful koi and river fish with splash rings, soaring birds, fluttering butterflies, glowing fireflies, falling leaves, and diverse animated wildlife including elephant, deer, tiger, tiger cub, monkey, bear, crocodile, muntjac, rabbit, wolf, owl, snake, giraffe, fanning peacock, pink flamingos, and soaring eagle — all interactive and perceived by characters",
  },
  kids_playground_wildlife: {
    id: "kids_playground_wildlife",
    labelKm: "សួនកុមារ & សត្វព្រៃ",
    descKm: "ទោង ស្លាយ ក្តារយោល រង្វង់វិល ទឹកទន្លេ ទូក ត្រីលោត & សត្វព្រៃរស់រវើក",
    skyTop: "#1463a8",
    skyMid: "#47b5c9",
    skyBottom: "#fef3c7",
    groundColor: 0x4b8b3b,
    fogColor: 0x86c4b0,
    keyLightColor: 0xfff6d8,
    keyLightIntensity: 2.38,
    rimLightColor: 0x7dd3fc,
    hemiSky: 0xe0f7ff,
    hemiGround: 0x2c5626,
    accentSwatch: "#f43f5e",
    promptSettingEn: "bright sunny animated 3D kids playground and wildlife sanctuary featuring a flat central stone courtyard framed by a colorful rainbow welcome archway with swaying bunting, double swingset, play slide tower with canopy, teeter-totter seesaw, spinning merry-go-round, park benches, and bouncy striped toy balls, surrounded by giant buttress trees, Cambodian sugar palms, wind-swaying riverbank grass and reeds, blooming lotuses, flowing meandering river, arched wooden bridge, pier, bobbing rideable wooden boat, leaping colorful fish, soaring birds, butterflies, fireflies, falling leaves, and diverse interactive wildlife (elephant, deer, tiger, tiger cub, bear, wolf, monkey, crocodile, rabbit, owl, snake, muntjac, giraffe, fanning peacock, pink flamingos, and soaring eagle)",
  },
  kids_playground_khmer_alphabet: {
    id: "kids_playground_khmer_alphabet",
    labelKm: "សួនកុមារ & អក្សរ ក-អ",
    descKm: "អក្សរខ្មែរ ក-អ ទាំង៣៣តួ លោតលេងម្តង១អក្សរៗ ទោង ស្លាយ ទឹកទន្លេ & សត្វព្រៃរស់រវើក",
    skyTop: "#0f5ea6",
    skyMid: "#38bdf8",
    skyBottom: "#fef9c3",
    groundColor: 0x4b8b3b,
    fogColor: 0x8cc9c2,
    keyLightColor: 0xfff8dc,
    keyLightIntensity: 2.4,
    rimLightColor: 0x93c5fd,
    hemiSky: 0xe6f8ff,
    hemiGround: 0x2c5626,
    accentSwatch: "#a855f7",
    promptSettingEn: "joyful educational animated 3D kids playground and wildlife sanctuary featuring all 33 colorful beveled Khmer consonant letter blocks (ក through អ) suspended on three curved rainbow festival ribbon cables anchored to striped carnival masts, bouncing forward playfully one letter at a time with a glowing golden halo and bursting star sparkles above a flat central stone courtyard framed by a rainbow welcome archway, double swingset, slide tower, seesaw, merry-go-round, park benches, and bouncy toy balls, surrounded by giant trees, sugar palms, swaying riverbank grass and reeds, blooming lotuses, flowing river, wooden bridge, pier, rideable boat, jumping fish, birds, butterflies, fireflies, falling leaves, and diverse wildlife (elephant, deer, tiger, tiger cub, bear, wolf, monkey, crocodile, rabbit, owl, snake, muntjac, giraffe, fanning peacock, pink flamingos, and soaring eagle)",
  },
  kids_playground_alphabet_popup: {
    id: "kids_playground_alphabet_popup",
    labelKm: "សួនកុមារ & អក្សរ ក-អ (លោតម្តង១)",
    descKm: "អក្សរខ្មែរ ក-អ លោតបង្ហាញម្តង១អក្សរធំៗច្បាស់ៗ លើបល្ល័ង្កផ្កាយមាស ជាមួយទោង ស្លាយ & ប៉េងប៉ោង",
    skyTop: "#0b63c5",
    skyMid: "#53c5f7",
    skyBottom: "#fff7cc",
    groundColor: 0x59a944,
    fogColor: 0xb7e7f5,
    keyLightColor: 0xfff8e1,
    keyLightIntensity: 2.42,
    rimLightColor: 0x93c5fd,
    hemiSky: 0xe8f9ff,
    hemiGround: 0x3b7a30,
    accentSwatch: "#f97316",
    promptSettingEn: "bright sunny cheerful 3D kids playground stage centered around a raised golden star pedestal where ONLY ONE giant beveled Khmer consonant flashcard (ក through អ with matching Khmer vocabulary word) pops up at a time with elastic overshoot, glowing halo, shockwave ring, radial star sparkles, and a 33-dot rainbow progress arc, framed by a rainbow archway with spinning pinwheels and bunting, floating balloons, rising soap bubbles, fluffy clouds, double swingset, slide tower, seesaw, spinning merry-go-round, park benches, bouncy striped balls, picket fence, multi-tier green trees, and colorful meadow flowers on an open pastel stepping-stone courtyard",
  },
  kids_playground_khmer_pond_popup: {
    id: "kids_playground_khmer_pond_popup",
    labelKm: "សួនកុមារ & ស្រះខ្មែរ (លោតម្តង១)",
    descKm: "ដើមឈើធំៗ ស្មៅមាត់ទឹក ទឹកហូរ ត្រីលោត សត្វព្រៃ ស្រះឈូកខ្មែរ ទូកទា សាលាមាស & អក្សរលោតម្តង១",
    skyTop: "#0e62b5",
    skyMid: "#3fc0dc",
    skyBottom: "#fef4c7",
    groundColor: 0x4b8b3b,
    fogColor: 0x8cc9be,
    keyLightColor: 0xfff6d8,
    keyLightIntensity: 2.42,
    rimLightColor: 0x7dd3fc,
    hemiSky: 0xe4f8ff,
    hemiGround: 0x2c5626,
    accentSwatch: "#06b6d4",
    promptSettingEn: "lively realistic animated 3D kids playground and Khmer lotus pond sanctuary featuring giant buttress trees and sugar palms around a flat sandstone grid courtyard, riverbank grass and swaying reeds, flowing meandering river with swimming and leaping koi fish, arched wooden footbridge, timber pier, rideable wooden boat, all 16 interactive wildlife species (elephant, deer, tiger, tiger cub, bear, wolf, monkey, crocodile, rabbit, owl, snake, muntjac, giraffe, fanning peacock, pink flamingos, soaring eagle), rainbow welcome archway, double swingset, play slide tower, seesaw, merry-go-round, park benches, bouncy toy balls, PLUS a carved sandstone foreground Khmer lotus pond with scrolling ripples, blooming lotuses, corner Naga lantern posts, leaping koi, rideable duck boat, a royal golden-roofed Khmer Sala pavilion behind the bridge, and an elevated golden star pop-up showcase bursting one Khmer consonant & word card at a time above the arch — every object recognized and interactive so characters can touch, grab, play with, and ride everything",
  },
  kids_playground_srah_popup: {
    id: "kids_playground_srah_popup",
    labelKm: "សួនកុមារ & ស្រះ ា - ោះ (លោតម្តង១)",
    descKm: "ស្រៈនិស្ស័យខ្មែរទាំង ២៣ តួ (ា–ោះ) លោតបង្ហាញម្តង១ៗ ដើមឈើធំៗ ស្មៅមាត់ទឹក ទឹកហូរ ត្រីលោត សត្វព្រៃ ស្រះឈូក & ទូកទាជិះបាន",
    skyTop: "#0c659d",
    skyMid: "#2db8b0",
    skyBottom: "#fef6cc",
    groundColor: 0x4b8b3b,
    fogColor: 0x87c8b8,
    keyLightColor: 0xfff8dc,
    keyLightIntensity: 2.42,
    rimLightColor: 0x6ee7b7,
    hemiSky: 0xe6fbf6,
    hemiGround: 0x2c5626,
    accentSwatch: "#10b981",
    promptSettingEn: "lively realistic animated 3D kids playground and Khmer lotus pond sanctuary featuring giant buttress trees and sugar palms around a flat sandstone grid courtyard, riverbank grass and swaying reeds, flowing meandering river with swimming and leaping koi fish, arched wooden footbridge, timber pier, rideable wooden boat, all 16 interactive wildlife species (elephant, deer, tiger, tiger cub, bear, wolf, monkey, crocodile, rabbit, owl, snake, muntjac, giraffe, fanning peacock, pink flamingos, soaring eagle), rainbow welcome archway, double swingset, play slide tower, seesaw, merry-go-round, park benches, bouncy toy balls, carved sandstone foreground Khmer lotus pond with blooming lotuses, corner Naga lantern posts, leaping koi, rideable duck boat, royal golden-roofed Khmer Sala pavilion, and an elevated emerald lotus pop-up showcase bursting all 23 Khmer dependent vowels (ា through ោះ) one card at a time with textbook syllables and example words — every object recognized and interactive so characters can touch, grab, play with, and ride everything",
  },
  kids_playground_khmer_numbers_popup: {
    id: "kids_playground_khmer_numbers_popup",
    labelKm: "សួនកុមារ & លេខខ្មែរ ១-៩៩ (លោតម្តង១)",
    descKm: "លេខខ្មែរ ១ ដល់ ៩៩ លោតបង្ហាញម្តង១ៗ ជាមួយពាក្យអានខ្មែរ ដើមឈើធំៗ ស្មៅមាត់ទឹក ទឹកហូរ ត្រីលោត សត្វព្រៃ ស្រះឈូក & ទូកទាជិះបាន",
    skyTop: "#1d4ed8",
    skyMid: "#38bdf8",
    skyBottom: "#fef3c7",
    groundColor: 0x4b8b3b,
    fogColor: 0x93c5fd,
    keyLightColor: 0xfff8dc,
    keyLightIntensity: 2.42,
    rimLightColor: 0x93c5fd,
    hemiSky: 0xe8f4ff,
    hemiGround: 0x2c5626,
    accentSwatch: "#2563eb",
    promptSettingEn: "lively realistic animated 3D kids playground and Khmer lotus pond sanctuary featuring giant buttress trees and sugar palms around a flat sandstone grid courtyard, riverbank grass and swaying reeds, flowing meandering river with swimming and leaping koi fish, arched wooden footbridge, timber pier, rideable wooden boat, all 16 interactive wildlife species (elephant, deer, tiger, tiger cub, bear, wolf, monkey, crocodile, rabbit, owl, snake, muntjac, giraffe, fanning peacock, pink flamingos, soaring eagle), rainbow welcome archway, double swingset, play slide tower, seesaw, merry-go-round, park benches, bouncy toy balls, carved sandstone foreground Khmer lotus pond with blooming lotuses, corner Naga lantern posts, leaping koi, rideable duck boat, royal golden-roofed Khmer Sala pavilion, and an elevated cobalt-gold pop-up showcase bursting all 99 Khmer numerals (១ through ៩៩) one card at a time with Arabic cross-reference and authentic spoken Khmer number words — every object recognized and interactive so characters can touch, grab, play with, and ride everything",
  },
  kids_playground_khmer_literacy_popup: {
    id: "kids_playground_khmer_literacy_popup",
    labelKm: "សួនកុមារ & អក្សរសាស្ត្រខ្មែរ (លោតម្តង១)",
    descKm: "មូលដ្ឋានអក្សរសាស្ត្រខ្មែរពេញលេញ៖ ព្យញ្ជនៈ ៣៣ (អ/អ៊) · ស្រៈនិស្ស័យ ២៤ · ស្រៈពេញតួ ១៥ · វណ្ណយុត្ត & លេខ ០-៩ លើឆាកសួនកុមារស្រះឈូក",
    skyTop: "#1e3a8a",
    skyMid: "#38bdf8",
    skyBottom: "#fef3c7",
    groundColor: 0x4b8b3b,
    fogColor: 0x93c5fd,
    keyLightColor: 0xfff8dc,
    keyLightIntensity: 2.42,
    rimLightColor: 0xfde68a,
    hemiSky: 0xeef6ff,
    hemiGround: 0x2c5626,
    accentSwatch: "#d97706",
    promptSettingEn: "lively realistic animated 3D kids playground and Khmer lotus pond sanctuary featuring giant buttress trees and sugar palms around a flat sandstone grid courtyard, riverbank grass and swaying reeds, flowing meandering river with swimming and leaping koi fish, arched wooden footbridge, timber pier, rideable wooden boat, all 16 interactive wildlife species, rainbow welcome archway, swings, slide, seesaw, merry-go-round, carved sandstone foreground Khmer lotus pond with blooming lotuses, corner Naga lantern posts, leaping koi, rideable duck boat, royal golden-roofed Khmer Sala pavilion, and an elevated golden pop-up flashcard showcase presenting the complete Khmer Literacy Foundation for children one card at a time: all 33 consonants grouped into O-series (15) and OO-series (18) with subscripts, 24 dependent vowels paired with ក/គ, 15 independent vowels, 9 diacritics, and Khmer digits 0–9",
  },
  kids_playground_az_popup: {
    id: "kids_playground_az_popup",
    labelKm: "សួនកុមារ & A-Z (លោតម្តង១)",
    descKm: "ដើមឈើធំៗជុំវិញទីធ្លាក្រឡា · ស្មៅមាត់ទឹក · សត្វព្រៃ ១៦ ប្រភេទ · ទឹកហូរ & ត្រីលោត · ស្រះឈូកខ្មែរ · ទូកជិះ · លោតអក្សរ A-Z ម្តង១ ជាមួយពាក្យខ្មែរ-អង់គ្លេស",
    skyTop: "#0284c7",
    skyMid: "#38bdf8",
    skyBottom: "#fef3c7",
    groundColor: 0x4b8b3b,
    fogColor: 0x93c5fd,
    keyLightColor: 0xfff8dc,
    keyLightIntensity: 2.44,
    rimLightColor: 0xfde68a,
    hemiSky: 0xe8f4ff,
    hemiGround: 0x2c5626,
    accentSwatch: "#0ea5e9",
    promptSettingEn: "lively realistic animated 3D kids playground and wildlife river sanctuary featuring giant buttress trees and sugar palms around a flat sandstone grid courtyard, riverbank grass and swaying reeds, flowing meandering river with swimming and leaping koi fish, arched wooden footbridge, timber pier, rideable wooden boat, all 16 interactive wildlife species (elephant, deer, tiger, tiger cub, bear, wolf, monkey, crocodile, rabbit, owl, snake, muntjac, giraffe, fanning peacock, pink flamingos, soaring eagle), rainbow welcome archway, double swingset, play slide tower, seesaw, merry-go-round, park benches, bouncy toy balls, carved sandstone foreground Khmer lotus pond with blooming lotuses, corner Naga lantern posts, leaping koi, rideable duck boat, royal golden-roofed Khmer Sala pavilion, and an elevated joyful pop-up showcase bursting all 26 English alphabet letters (A–Z) one card at a time with uppercase/lowercase, vector illustrations, English words, Khmer translations, and pronunciation hints — every object recognized and interactive so characters can touch, grab, play with, and ride everything",
  },
  living_nature_sanctuary: {
    id: "living_nature_sanctuary",
    labelKm: "ព្រៃធម្មជាតិ & ទន្លេរស់រវើក",
    descKm: "ដើមឈើធំៗ ៨ ប្រភេទ · ស្មៅមាត់ទឹក ៦ ប្រភេទ · ទឹកជ្រោះ អូរជ្រោះ ទន្លេ & ស្រះឈូក · ត្រីលោត ៧ ប្រភេទ · សត្វព្រៃ ១៧ ប្រភេទ · ទូក ក្បូន ទោង បាល់ កន្ត្រកផ្លែឈើ ស្គរ គោម — តួអង្គស្គាល់ ចាប់ លេង ជិះ ប៉ះ បានទាំងអស់",
    skyTop: "#0284c7",
    skyMid: "#38bdf8",
    skyBottom: "#fef3c7",
    groundColor: 0x4d7c3f,
    fogColor: 0xa5d8f3,
    keyLightColor: 0xfff8dc,
    keyLightIntensity: 2.48,
    rimLightColor: 0xfde68a,
    hemiSky: 0xe6f4ff,
    hemiGround: 0x2f5e30,
    accentSwatch: "#10b981",
    promptSettingEn: "ultra-lively realistic animated 3D living nature sanctuary featuring 8 giant composite tree species (banyan, sugar palm, coconut palm, bamboo grove, banana cluster, mountain pine, sakura blossom, golden flame tree), 6 swaying waterside grass and plant species (cattails, pampas grass, lush ferns, water hyacinth, blooming lotuses, meadow wildflowers), 4 flowing water systems (two-tier cliff waterfall with mist and droplets, rushing rocky rapids stream with stepping stones, wide meandering crystal river with foam ribbons, foreground bubbling spring lotus pond), 7 leaping multi-part fish species (golden koi, kohaku koi, silver-blue river fish, orange tropical fish, jade carp, giant Mekong catfish, shimmering minnows), all 15 articulated wildlife rigs (elephant family, elephant, deer, muntjac, tiger, tiger cub, bear, wolf, monkey, crocodile, rabbit, owl, snake, soaring eagle, bird family) plus fanning peacock, pink flamingos, butterflies, dragonflies and fireflies, and fully recognized interactive objects characters can grab, play with, ride, and touch (wooden bridge, timber pier, wooden boat, bamboo raft, golden duck boat, stepping stones, hollow log bench, rope swing, bouncy toy balls, fruit basket, wooden drum, fishing rod and bucket, floating lotus lanterns, glowing mushrooms)",
  },
  music_nature_festival: {
    id: "music_nature_festival",
    labelKm: "ឆាកតន្ត្រីរាំលេង & ព្រៃធម្មជាតិទឹកហូរ",
    descKm: "ឆាករាំ LED · តុ DJ · ធុងបាស · មីក្រូហ្វូន · ហ្គីតា & បាស · គងវង់ រនាតឯក រនាតធំ តាខេ ទ្រ ឃឹម ឈិង ស្គរដៃ ស្គរធំ ខ្លុយឫស្សី · ស្គរឈុត ព្យាណូ ត្រាំប៉េត សាក់សូហ្វូន វីយូឡុង ម៉ារ៉ាកាស ខងហ្គា · ទឹកបាញ់ & សេះយោលតន្ត្រី · ព្រៃធម្មជាតិ ទឹកហូរ ត្រី & សត្វព្រៃ — តួអង្គគ្រប់វ័យស្គាល់ ស្តាប់ រាំលេងតាមភ្លេង",
    skyTop: "#0284c7",
    skyMid: "#38bdf8",
    skyBottom: "#fef3c7",
    groundColor: 0x4d7c3f,
    fogColor: 0xa5d8f3,
    keyLightColor: 0xfff8dc,
    keyLightIntensity: 2.48,
    rimLightColor: 0xfde68a,
    hemiSky: 0xe6f4ff,
    hemiGround: 0x2f5e30,
    accentSwatch: "#a855f7",
    promptSettingEn: "ultra-lively animated 3D outdoor music and dance festival set inside a lush living nature sanctuary, featuring a walkable glowing LED rainbow dance floor, overhead concert truss arch with sweeping colorful spotlights, Khmer festival banner, spinning disco mirror ball, DJ turntable console with dual spinning platters and live waveform screen, twin giant speaker towers with pulsing subwoofers and dancing equalizer bars, full 20-instrument animated orchestra combining traditional Khmer instruments (Roneat Ek, Roneat Thung, Kong Vong, Takhe, Tro Ou/Tro So, Khim, Chhing, Skor Dai, Skor Thom, Khloy/Sralai) and modern concert instruments (electric guitar, bass guitar, drum kit, keyboard piano, trumpet, saxophone, violin, maracas/tambourine, conga drums), microphone stand, floating 3D musical notes, beat-synced dancing water fountain, rideable musical rocking pony, dancing parrots, graceful white swans, surrounded by 10 giant swaying tree species, 6 waterside grass/reed/hyacinth/lotus systems, 4 flowing water systems, leaping fish, 15+ articulated wildlife species, boat, bamboo raft, duck boat, bridge, pier, rope swing, log bench, balls, fruit basket, fishing rod, and floating lanterns — recognized by Khmer characters of every age from 8-month babies to 83-year elders who listen, dance, and play along to the music",
  },
  khmer_new_year_sangkran: {
    id: "khmer_new_year_sangkran",
    labelKm: "បុណ្យប្រពៃណីជាតិធំៗ · សង្ក្រាន្តឆ្នាំថ្មី",
    descKm: "បុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិ (៣ ថ្ងៃ · ខែមេសា ខែចេត្រ ឬពិសាខ) — ខ្លោងទ្វារសង្ក្រាន្ត · ភ្នំខ្សាច់ & រានទទួលទេវតា · ក្ដារ ៣ ថ្ងៃ (មហាសង្ក្រាន្ត វារៈវ័នបត វារៈឡើងស័ក) · ផ្កាយសង្ក្រាន្តវិល · ល្បែងទាញព្រ័ត្រ បោះអង្គញ់ ចោលឈូង · ពាងទឹកប្រោះព្រំ · វង់ភ្លេងរាំវង់ · ដើមត្នោត & ផ្ការាជព្រឹក្ស",
    skyTop: "#0284c7",
    skyMid: "#fbbf24",
    skyBottom: "#fef3c7",
    groundColor: 0x4d7c3f,
    fogColor: 0xfde68a,
    keyLightColor: 0xfff3c4,
    keyLightIntensity: 2.55,
    rimLightColor: 0xf59e0b,
    hemiSky: 0xfffbeb,
    hemiGround: 0x4d7c3f,
    accentSwatch: "#dc2626",
    promptSettingEn: "vibrant animated 3D Cambodian major national traditional festival stage depicting Khmer New Year (Sangkran Chhnam Thmey), celebrated for 3 days in April (Chet or Pisakh), featuring an Angkor-style welcome gate with Khmer festival banner and swaying golden lanterns, open circular lotus sandstone plaza for Romvong dancing, five-peak golden sand mountain (Phnom Khsach) with fluttering colorful paper flags, New Year angel welcome altar (Devata altar) with Bai Sei, incense smoke, and flickering candles, ornate 3-day festival signboard (Maha Sangkran, Veareak Vanabat, Veareak Leung Sak), giant rotating star lantern with radial bunting pennants, background Khmer pagoda pavilions, traditional games (Teang Prot tug-of-war rope, Bos Angkunh seeds, Choul Chhoung silk ball basket), water blessing splash jar basin with floating lotuses and rising droplets, royal red-gold umbrella music corner with Roneat Ek xylophone and Skor Dai hand drum, swaying Khmer sugar palms, blooming yellow April golden cassia (Reaj Preuk) trees, potted marigolds, drifting golden petals, floating sky lanterns, and soaring white birds under a warm sunny April Cambodian sky",
  },
  khmer_pchum_ben: {
    id: "khmer_pchum_ben",
    labelKm: "បុណ្យភ្ជុំបិណ្ឌ (១៥ ថ្ងៃ · ខែភទ្របទ)",
    descKm: "ពិធីបុណ្យឧទ្ទិសកុសលដល់បុព្វការីជន រយៈពេល ១៥ ថ្ងៃ ក្នុងខែភទ្របទ — ព្រះវិហារភ្លើងមាស · ចេតិយបុព្វការីជន · ថាសបោះបាយបិណ្ឌពេលព្រលឹម · តុរាប់បាត្រ & នំអន្សម · ក្ដារ ១៥ ថ្ងៃ (កាន់បិណ្ឌ & ភ្ជុំបិណ្ឌធំ) · ប៉មជួងវត្ត · ស្រះប្រទីបផ្កាឈូក · ដើមពោធិ៍សក្ការៈ & សាលាឆាន់",
    skyTop: "#1e2952",
    skyMid: "#7c4d6e",
    skyBottom: "#f5c28b",
    groundColor: 0x3c6134,
    fogColor: 0xd9a690,
    keyLightColor: 0xffdeb0,
    keyLightIntensity: 2.15,
    rimLightColor: 0xf59e0b,
    hemiSky: 0xffe4c4,
    hemiGround: 0x31522b,
    accentSwatch: "#d97706",
    promptSettingEn: "serene animated 3D Cambodian Pchum Ben festival stage honoring ancestors for 15 days in the lunar month of Pheaktrabot, set in a misty golden pre-dawn pagoda courtyard with an open circular sandstone circumambulation path, illuminated Khmer Vihear temple with warm inner sanctuary light and golden spire banner, twin golden ancestral memorial stupas (Chedei) with flickering candles, four animated Bay Ben sticky-rice-ball offering stations with symbolic tossing motion, monk alms bowls and banana-leaf Num Ansom offering table with rising incense smoke, ornate 15-day Pchum Ben signboard (Kan Ben days 1-14 and Pchum Ben Thom day 15), swinging bronze temple bell tower, calm temple lotus pond with drifting glowing Prateep candle lanterns, sacred swaying Bodhi tree, Sala Chhan merit hall, perimeter glowing hanging lanterns, gently falling lotus petals, and gliding morning doves",
  },
  khmer_bon_om_touk: {
    id: "khmer_bon_om_touk",
    labelKm: "ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក",
    descKm: "ប្រារព្ធឡើងរយៈពេល ៣ ថ្ងៃ នៅថ្ងៃ ១៤ កើត ១៥ កើត និង ១ រោច ខែកត្តិក — ទន្លេចតុមុខ & ទូកងប្រណាំង ៣ ក្រុម · ប្រទីបបណ្តែតភ្លឺចែងចាំង · ព្រះខែពេញបូណ៌មី · ព្រះទីនាំងចន្ទឆាយា · រានសំពះព្រះខែ & តុអកអំបុក · ក្ដារ ៣ ថ្ងៃ (១៤កើត ១៥កើត ១រោច ខែកត្តិក) · ខ្លោងទ្វារ & ស្គរជ័យ · ស្រះបណ្តែតប្រទីបផ្កាឈូក & កាំជ្រួចភ្លើង",
    skyTop: "#0b1536",
    skyMid: "#3b235a",
    skyBottom: "#c97d56",
    groundColor: 0x264128,
    fogColor: 0x2a2550,
    keyLightColor: 0xffe6b3,
    keyLightIntensity: 2.05,
    rimLightColor: 0x38bdf8,
    hemiSky: 0xcbd5f5,
    hemiGround: 0x1e293b,
    accentSwatch: "#eab308",
    promptSettingEn: "grand animated 3D Cambodian Royal Water Festival (Bon Om Touk) stage held for 3 days on the 14th waxing, 15th waxing full moon, and 1st waning of Kadeuk month along the moonlit Chaktomuk Tonle Sap riverside promenade with open lotus sandstone plaza, three animated racing longboats (Touk Ngo) with synchronized oarsmen and glowing wakes, three illuminated royal floating barges (Pratip), giant glowing full moon reflecting over shimmering river water, distant golden Royal Palace Chanchhaya pavilion, ceremonial Ork Ambok and Sampeah Preah Khae altar with flattened rice bowls, young coconuts, bananas, flickering candles and rising incense smoke, ornate 3-day festival signboard (14 Koeut, 15 Koeut, 1 Roch Kadeuk), cheering Skor Chey drum welcome archway, floating lotus lantern shore pool, swaying sugar palms, and blooming sky fireworks over the river",
  },
  khmer_meak_bochea: {
    id: "khmer_meak_bochea",
    labelKm: "បុណ្យមាឃបូជា: ថ្ងៃ ១៥ កើត ខែមាឃ",
    descKm: "ពិធីបុណ្យព្រះពុទ្ធសាសនាដ៏សក្ការៈ ប្រារព្ធឡើងនៅថ្ងៃ ១៥ កើត ខែមាឃ (ពេញបូណ៌មី) — ព្រះខែពេញបូណ៌មី · ព្រះវិហារភ្លើងមាស · ទីធ្លាធម្មចក្រប្រទក្សិណ · ទៀនធូបប្រទក្សិណ ៤ ចំណុច · ក្ដារឱវាទបាតិមោក្ខទាំង ៣ ប្រការ · ព្រះចេតិយ & រានបូជាផ្កាឈូក · ដើមពោធិ៍សក្ការៈ · ស្រះទៀនផ្កាឈូក & គោមហោះពេលរាត្រី",
    skyTop: "#0a1029",
    skyMid: "#1e264f",
    skyBottom: "#5c4a75",
    groundColor: 0x263526,
    fogColor: 0x1e2447,
    keyLightColor: 0xffe8ba,
    keyLightIntensity: 1.95,
    rimLightColor: 0xa5b4fc,
    hemiSky: 0xc7d2fe,
    hemiGround: 0x1e2538,
    accentSwatch: "#f59e0b",
    promptSettingEn: "serene sacred animated 3D Cambodian Meak Bochea (Magha Puja) Buddhist festival stage held on the 15th waxing full moon of Meak month, set in a tranquil moonlit temple courtyard with an open circular golden-rimmed sandstone Dharmachakra plaza, luminous giant full moon with glowing halos and twinkling stars, illuminated Khmer Vihear sanctuary with golden columns, tiered red roofs, glowing spire, and flanking five-color Buddhist flags, four candle-lit circumambulation (Wian Tian) stations with lotuses, ornate signboard displaying the three core principles of Ovada Patimokkha, golden relic stupa and lotus offering altar with rising incense smoke, sacred swaying Bodhi tree, glowing lotus candle pond with drifting lit lotus boats, perimeter lanterns, gently rising sky lanterns, falling lotus petals, and floating fireflies",
  },
  khmer_visak_bochea: {
    id: "khmer_visak_bochea",
    labelKm: "បុណ្យវិសាខបូជា: ថ្ងៃ ១៥ កើត ខែពិសាខ",
    descKm: "ពិធីបុណ្យព្រះពុទ្ធសាសនាអន្តរជាតិដ៏សក្ការៈ ប្រារព្ធឡើងនៅថ្ងៃ ១៥ កើត ខែពិសាខ (ពេញបូណ៌មី) រំឭកអភិលក្ខិតសម័យទាំង ៣៖ ប្រសូតិ ត្រាស់ដឹង និងបរិនិព្វាន — ព្រះវិហារកំពូលបី · ព្រះខែពេញបូណ៌មីពណ៌មាសផ្កាឈូក · ទីធ្លាផ្កាឈូកប្រទក្សិណ · ដើមពោធិ៍ត្រាស់ដឹង & ដើមសាលព្រឹក្ស · ក្ដារអភិលក្ខិតសម័យទាំង ៣ · ព្រះចេតិយ & រានបូជាទឹកអប់ផ្កាឈូក · ស្រះផ្កាឈូកលុម្ពិនី & គោមហោះពេលរាត្រី",
    skyTop: "#1a1336",
    skyMid: "#4a2545",
    skyBottom: "#c47d86",
    groundColor: 0x2b3a2b,
    fogColor: 0x3b2442,
    keyLightColor: 0xffdfc2,
    keyLightIntensity: 2.02,
    rimLightColor: 0xf9a8d4,
    hemiSky: 0xfde2e4,
    hemiGround: 0x241d2e,
    accentSwatch: "#ec4899",
    promptSettingEn: "radiant sacred animated 3D Cambodian Visak Bochea (Vesak) Buddhist festival stage held on the 15th waxing full moon of Pisak month commemorating the Buddha's Birth, Enlightenment, and Parinirvana, set in a rose-gold twilight temple courtyard with an open white-and-gold lotus mandala sandstone plaza, giant glowing rose-gold full moon with triple halos and twilight stars, illuminated triple-spire Khmer Vihear sanctuary with crimson-gold roofs and flanking five-color Buddhist flags, sacred Bodhi tree wrapped in saffron cloth with a glowing golden aura ring, flowering blush-pink Sala tree, ornate signboard listing the three sacred events (Birth at Lumbini, Enlightenment under Bodhi, Parinirvana under Sala), golden relic stupa with water-blessing basin and rising incense smoke, four lotus-shaped candle circumambulation stations, glowing Lumbini lotus pond with drifting candle boats, rising rose-gold sky lanterns, drifting Sala blossom petals, and twinkling golden fireflies",
  },
  khmer_chol_preah_vossa: {
    id: "khmer_chol_preah_vossa",
    labelKm: "បុណ្យចូលព្រះវស្សា: ថ្ងៃ ១ រោច ខែអាសាឍ",
    descKm: "ពិធីបុណ្យព្រះពុទ្ធសាសនាបើករដូវគង់ចាំព្រះវស្សា រយៈពេល ៣ ខែ ចាប់ពីថ្ងៃ ១ រោច ខែអាសាឍ — ទៀនវស្សាធំៗទាំង ៤ · តំណក់ភ្លៀងរដូវវស្សា · ព្រះវិហារគង់ចាំព្រះវស្សា · ក្ដារបុណ្យចូលព្រះវស្សា · រានបូជាសាដកភ្លៀង & ទៀនវស្សា · ដើមពោធិ៍រដូវវស្សា · សាលាជ្រកភ្លៀង & ស្រះផ្កាឈូកទឹកភ្លៀង",
    skyTop: "#102130",
    skyMid: "#264759",
    skyBottom: "#6f8d91",
    groundColor: 0x1d382a,
    fogColor: 0x2a4552,
    keyLightColor: 0xffebc2,
    keyLightIntensity: 1.88,
    rimLightColor: 0x99f6e4,
    hemiSky: 0xcbe8e6,
    hemiGround: 0x1a2c24,
    accentSwatch: "#14b8a6",
    promptSettingEn: "serene animated 3D Cambodian Chol Preah Vossa (Start of Buddhist Rainy Season Retreat / Vassa) festival stage held on the 1st waning day of Asath month, set in a misty monsoon-lit temple courtyard with glistening slate-and-sandstone open circular plaza, waning moon peeking through soft rain clouds, gentle slanting monsoon rain streaks, illuminated Khmer Vihear sanctuary with teal-and-crimson tiered roofs and flanking five-color Buddhist flags, four tall carved golden beeswax Vassa candles burning brightly on lotus pedestals, ornate signboard announcing the 3-month Vassa retreat on 1 Roch Asath, golden relic stupa with folded saffron rain-robe (Sadok Phlieng) and alms bowl offering altar with rising incense smoke, rain-washed sacred Bodhi tree wrapped in saffron cloth, wooden rain-shelter Sala pavilion with glowing hanging lamp, rain-rippled lotus pond with expanding raindrop rings and drifting lotus candles, perimeter lanterns, and warm golden fireflies",
  },
  khmer_chenh_preah_vossa: {
    id: "khmer_chenh_preah_vossa",
    labelKm: "បុណ្យចេញព្រះវស្សា: ថ្ងៃ ១៥ កើត ខែអស្សុជ",
    descKm: "ពិធីបុណ្យបញ្ចប់ការគង់ចាំព្រះវស្សារយៈពេល ៣ ខែ ប្រារព្ធឡើងនៅថ្ងៃ ១៥ កើត ខែអស្សុជ (ពេញបូណ៌មី) — ព្រះខែពេញបូណ៌មីភ្លឺថ្លាក្រោយរដូវភ្លៀង · ព្រះវិហារ & ជណ្ដើរតាក់បាត្រទេវោ · តុរាប់បាត្រទេវោ & ព្រះចេតិយ · ប៉មជួងវត្ត · គោមទៀន ៤ ចំណុច · ក្ដារបុណ្យចេញព្រះវស្សា · ដើមពោធិ៍ · ស្រះផ្កាឈូក & គោមហោះពេលរាត្រី",
    skyTop: "#131c3d",
    skyMid: "#473566",
    skyBottom: "#e5a872",
    groundColor: 0x2b4228,
    fogColor: 0x42355c,
    keyLightColor: 0xffe4ad,
    keyLightIntensity: 2.08,
    rimLightColor: 0xfcd34d,
    hemiSky: 0xffe9c7,
    hemiGround: 0x232a24,
    accentSwatch: "#f59e0b",
    promptSettingEn: "warm radiant animated 3D Cambodian Chenh Preah Vossa (End of Buddhist Rainy Season Retreat / Pavarana & Tak Bat Devo) festival stage held on the 15th waxing full moon of Assoj month as the monsoon clears, set in a golden-harvest moonlit temple courtyard with an open sun-lotus sandstone circular plaza, luminous harvest full moon with double golden halos and twinkling stars, illuminated Khmer Vihear sanctuary with ceremonial stepped Tak Bat Devo stairway, crimson-and-amber tiered roofs, and flanking five-color Buddhist flags, four golden candle-lantern stations, ornate signboard celebrating the end of Vassa, Pavarana, and start of Kathin season on 15 Koeut Assoj, golden relic stupa with Tak Bat Devo offering table displaying three glistening silver-gold alms bowls and folded saffron Kathin robe with rising incense smoke, lush post-monsoon Bodhi tree wrapped in saffron cloth, swinging bronze temple bell tower, starlit lotus offering pond with drifting candle boats, rising golden sky lanterns, drifting gold-pink petals, and twinkling fireflies",
  },
  khmer_kathin_tean: {
    id: "khmer_kathin_tean",
    labelKm: "បុណ្យកឋិនទាន: ចាប់ពីថ្ងៃ ១ រោច ខែអស្សុជ ដល់ ១៥ កើត ខែកត្តិក",
    descKm: "ពិធីបុណ្យប្រពៃណីព្រះពុទ្ធសាសនាដង្ហែអង្គកឋិន និងវេរត្រៃចីវរប្រគេនព្រះសង្ឃ រយៈពេល ២៩ ថ្ងៃ ចាប់ពីថ្ងៃ ១ រោច ខែអស្សុជ ដល់ ១៥ កើត ខែកត្តិក — ដើមផ្កាប្រាក់ទាំង ៤ · ស្គរឆៃយ៉ាំដង្ហែកឋិន · ព្រះវិហារ & ទង់ពុទ្ធសាសនា · ទង់ជ័យចម្រុះពណ៌ · រានវេរត្រៃចីវរ & ក្លស់មាស · ក្ដារបុណ្យកឋិនទាន · ដើមពោធិ៍ & ស្រះផ្កាឈូកកឋិនទាន",
    skyTop: "#2563eb",
    skyMid: "#60a5fa",
    skyBottom: "#fde68a",
    groundColor: 0x4d7c3f,
    fogColor: 0xbfdcf5,
    keyLightColor: 0xfff5d6,
    keyLightIntensity: 2.25,
    rimLightColor: 0xfde047,
    hemiSky: 0xdbeafe,
    hemiGround: 0x3f6212,
    accentSwatch: "#ea580c",
    promptSettingEn: "vibrant bright golden-daytime animated 3D Cambodian Kathin Tean (Bon Kathin / Kathina robe-offering) Buddhist festival stage spanning 29 days from 1st waning day of Assoj to 15th waxing full moon of Kadeuk month, set in a sunlit emerald temple courtyard with an open white-and-gold rosette sandstone circular plaza, radiant morning sun disc in a blue-gold sky, festive Khmer Vihear sanctuary with crimson-gold tiered roofs, flanking five-color Buddhist flags, and overhead triangular festival pennants, four iconic swaying Kathin money trees (Doeum Phka Prak) adorned with golden flower-banknote rosettes, ornate signboard announcing Kathin Tean dates and traditions, golden relic stupa with stacked saffron Kathin robes and golden parasol altar with rising incense smoke, sunlit sacred Bodhi tree, festive Chhaiyam long-drum stand, sunlit golden lotus pond with drifting blossoms, fluttering flower confetti petals, and circling white temple doves",
  },
  khmer_phka_prak_phnom_khsach_abhisek: {
    id: "khmer_phka_prak_phnom_khsach_abhisek",
    labelKm: "បុណ្យផ្កាប្រាក់ / បុណ្យពូនភ្នំខ្សាច់ / បុណ្យអភិសេកព្រះពុទ្ធរូប",
    descKm: "ពិធីបុណ្យកុសលសាមគ្គីធំៗទាំង ៣ នៅវត្តអារាមខ្មែរ — ដើមផ្កាប្រាក់ទាំង ៤ · ភ្នំខ្សាច់វាលុកចេតិយ & ទង់ពណ៌ · ព្រះពុទ្ធរូបអភិសេកលើបល្ល័ង្កផ្កាឈូក · ឆត្រមាស & ផ្ដិលទឹកមន្ត · ព្រះវិហារ & ទង់ជ័យចម្រុះពណ៌ · ក្ដារបុណ្យកុសល · ដើមពោធិ៍ · ស្រះផ្កាឈូកអភិសេក & ព្រាបស",
    skyTop: "#1d4ed8",
    skyMid: "#f59e0b",
    skyBottom: "#fef3c7",
    groundColor: 0x486b35,
    fogColor: 0xf4dca8,
    keyLightColor: 0xffe8a3,
    keyLightIntensity: 2.28,
    rimLightColor: 0xfbbf24,
    hemiSky: 0xfef3c7,
    hemiGround: 0x3b592c,
    accentSwatch: "#d97706",
    promptSettingEn: "radiant golden-hour animated 3D Cambodian Buddhist merit festival stage combining Bon Phka Prak (Flower Money Tree festival), Bon Poun Phnom Khsach (Sand Stupa Mound ceremony), and Buddha Statue Consecration (Abhisek), set in a sunlit amber-gold temple courtyard with an open white-and-gold 16-petal lotus mandala sandstone circular plaza, luminous afternoon sun disc with double radiant halos in a blue-to-amber sky, festive Khmer Vihear sanctuary with crimson-gold tiered roofs, flanking five-color Buddhist flags, and overhead triangular pennant strings, four towering swaying money trees bursting with colorful banknote rosettes, ornate signboard displaying all three ceremonies in Khmer, grand golden seated Buddha statue enthroned on a pink lotus pedestal under a 5-tier golden royal parasol with counter-rotating radiant aura halo rings, silver holy water consecration bowl, and rising incense smoke, terraced golden sand stupa mountain surrounded by four mini corner mounds and swaying colorful prayer pennants, sacred Bodhi tree wrapped in saffron cloth, sunlit lotus pond with drifting blossoms, fluttering flower petals, floating golden light motes, and circling white temple doves",
  },
  khmer_chrot_preah_nongkoal: {
    id: "khmer_chrot_preah_nongkoal",
    labelKm: "ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល: ប្រារព្ធនៅខែពិសាខ",
    descKm: "ប្រារព្ធនៅខែពិសាខ (៤ រោច ខែពិសាខ) ដើម្បីប្រកាសចូលរដូវភ្ជួររាស់ដាំដុះ — ព្រះពន្លាជ័យ & ទង់ជាតិកម្ពុជា · គោឧសភរាជ & ព្រះនង្គ័លមាសដើរភ្ជួរព្រះរាជស្រែ · ស្តេចមាឃ & ព្រះមេហួរ · ពានសោយមង្គលទាំង ៧ (ស្រូវ ពោត សណ្ដែក ល្ង ស្មៅស្រស់ ទឹក ស្រា) · រោងភ្លេងពិណពាទ្យ · ក្ដារព្រះរាជពិធី · ស្រះឈូកមង្គល & មនុស្សម្នាជាច្រើនទស្សនាអបអរសាទរ",
    skyTop: "#1d4ed8",
    skyMid: "#60a5fa",
    skyBottom: "#fef3c7",
    groundColor: 0x3f7a38,
    fogColor: 0xdbeafe,
    keyLightColor: 0xfff7dc,
    keyLightIntensity: 2.3,
    rimLightColor: 0xfde047,
    hemiSky: 0xdbeafe,
    hemiGround: 0x2f5e2c,
    accentSwatch: "#eab308",
    promptSettingEn: "bright sunlit Pisak morning animated 3D Cambodian Royal Ploughing Ceremony (Preah Reach Pithi Chrot Preah Nongkoal) stage held in May (4th waning day of Pisak month) to announce the start of the rice ploughing and planting season, set on a vast emerald royal lawn (Veal Preah Meru) with an open ivory-and-gold circular sandstone lotus plaza and curved tilled brown-earth sacred ploughing track bordered by crimson-and-gold ceremonial rope fences, grand Khmer royal pavilion (Preah Ponlea Chey) with tiered golden-orange roofs, soaring spire, royal throne, 7-tier golden parasols, and flanking Cambodian national flags fluttering in the breeze, animated procession of two sacred white royal oxen (Usopheareach) draped in crimson-gold brocade blankets pulling a gilded Khmer plough guided by King Meak and Queen Mehua scattering paddy seeds with trailing soil dust, ornate altar displaying the 7 auspicious feeding trays (rice, corn, beans, sesame, fresh grass, water, rice wine), traditional Pinpeat music canopy, ornate Khmer ceremony signboard, sunlit lotus pond, shaded spectator canopies, and a large lively crowd of over 70 cheering Cambodian spectators, families, children, and royal guests waving flags and holding colorful umbrellas behind the barricades, framed by sugar palms, broadleaf trees, distant rolling hills, drifting clouds, fluttering flower petals, and circling white doves",
  },
  khmer_bon_dar_lean: {
    id: "khmer_bon_dar_lean",
    labelKm: "បុណ្យដារលាន (បុណ្យបញ្ចប់ការប្រមូលផល)",
    descKm: "ធ្វើឡើងបន្ទាប់ពីច្រូតកាត់ស្រូវរួច ដើម្បីសម្តែងការដឹងគុណព្រះមេ និងអាទិទេព — ដើមឈើធំៗបរមបុរាណម្លប់ត្រឈឹងត្រឈៃ & ដើមត្នោតខ្មែរ · រោងបុណ្យដារលាន & រានថ្វាយព្រះមេ · ភ្នំស្រូវមាសទើបច្រូតកាត់ & ចង្អេរ · រទេះគោដឹកកណ្ដាប់ស្រូវ · ក្ដារបុណ្យដារលាន · ស្រះឈូកមង្គល & មនុស្សម្នាជាច្រើនជួបជុំអបអរសាទរ",
    skyTop: "#1e40af",
    skyMid: "#f59e0b",
    skyBottom: "#fef3c7",
    groundColor: 0x5c7d36,
    fogColor: 0xf4dca8,
    keyLightColor: 0xffe8a3,
    keyLightIntensity: 2.28,
    rimLightColor: 0xfbbf24,
    hemiSky: 0xfef3c7,
    hemiGround: 0x3b592c,
    accentSwatch: "#d97706",
    promptSettingEn: "warm golden late-afternoon harvest animated 3D Cambodian Bon Dar Lean (End-of-Harvest Thanksgiving Threshing-Floor Ceremony) stage held after rice harvesting to express gratitude to Preah Mae (Rice Goddess) and deities, set in a sunlit emerald-and-gold harvested meadow sheltered by 6 colossal ancient shade trees with massive buttressed trunks and sweeping lush canopies plus 10 towering sugar palm trees, open circular woven-mat and packed-earth threshing floor plaza with golden rice-lotus mandala, traditional Khmer village merit pavilion (Sala Bon Dar Lean) with tiered crimson-and-gold roofs, swaying glowing lanterns, flanking five-color Buddhist flags, golden Preah Mae gratitude altar with rising incense smoke, two towering golden harvested paddy rice heaps on woven mats with sacks and winnowing baskets, classic wooden Khmer ox-cart piled high with golden rice sheaves, ornate Khmer ceremony signboard, sunlit lotus pond, and a large joyful crowd of over 70 Cambodian villagers, elders, monks, families, and children gathered beneath the giant trees praying (sampeah), holding rice sheaves, clapping, and cheering, with drifting clouds, fluttering golden petals, and circling white doves",
  },
  khmer_chinese_new_year: {
    id: "khmer_chinese_new_year",
    labelKm: "បុណ្យចូលឆ្នាំចិន (ខ្មែរកាត់ចិន & ប្រជាជនទូទៅ)",
    descKm: "ប្រារព្ធតាមប្រតិទិនចន្ទគតិ — ផ្ទះចិនកាត់ខ្មែរដ៏ប្រណិតទាំង ៣ ខ្នង (គោមក្រហម បដាក្រហម & រានសែន) · ដើមឈើធំៗព្យួរគោមសំណាង & ដើមផ្កាអង្គាសីល · ក្បាលម៉ុងសាយ & ស្គរសំណាង · ក្ដារបុណ្យចូលឆ្នាំចិន · ស្រះឈូកមង្គល & មនុស្សម្នាជាច្រើនចែកអាំងប៉ាវ ជូនពរហេងៗក្រោមពន្លឺព្រះច័ន្ទ",
    skyTop: "#0f172a",
    skyMid: "#7f1d1d",
    skyBottom: "#f59e0b",
    groundColor: 0x486b3a,
    fogColor: 0x5c2b29,
    keyLightColor: 0xffe4ad,
    keyLightIntensity: 2.15,
    rimLightColor: 0xfacc15,
    hemiSky: 0xfde68a,
    hemiGround: 0x2b3a24,
    accentSwatch: "#dc2626",
    promptSettingEn: "festive crimson-and-gold moonlit twilight animated 3D Cambodian Sino-Khmer Chinese New Year (Lunar New Year / Bon Chol Chnam Chen) stage celebrated according to the lunar calendar, featuring a glowing golden full moon and twinkling stars in an indigo-crimson-amber sky, three ornate Sino-Khmer heritage houses blending traditional Cambodian elevated whitewashed stone porches with Chinese upturned glazed jade-teal tiled roofs, red lacquered columns, glowing amber windows, red spring festival couplets, golden plaques, swaying red silk lanterns, kumquat orange pots, and a central ancestral offering table with rising incense smoke, open circular cream-and-terracotta prosperity plaza emblazoned with the golden Fortune emblem (福), 6 colossal ancient shade trees with massive buttressed trunks draped with hanging red lanterns plus pink and golden apricot blossom trees, playful animated red-and-gold Lion Dance puppet bouncing beside a lucky drum, ornate Khmer ceremony signboard, sunlit lotus pond, and a large joyful crowd of over 70 Sino-Khmer families, elders, and children dressed in festive red, gold, and jade attire waving red hongbao envelopes, bowing, clapping, and cheering, with fluttering red-and-gold blossom petals",
  },
  khmer_leang_neak_ta: {
    id: "khmer_leang_neak_ta",
    labelKm: "បុណ្យឡើងអ្នកតា / បុណ្យបំបួសនាគ (សង្រួម)",
    descKm: "ធ្វើឡើងតាមជំនឿ និងទំនៀមទម្លាប់ក្នុងសហគមន៍នីមួយៗ — ខ្ទមអ្នកតាធំ & រានសែនបាយសីផ្សែងធូប · រោងបំបួសនាគ & ឆត្ររួត · ផ្ទះចិនកាត់ខ្មែរទាំង ២ ខ្នង (គោមក្រហម បដាក្រហម & ក្រូចហេងៗ) · ដើមឈើធំៗចងក្រណាត់សាភីន & ព្យួរគោម · ក្ដារបុណ្យឡើងអ្នកតា · ស្រះឈូកមង្គល & មហាជនជាច្រើនមានចលនាកាយវិការរស់រវើក (សំពះ រាំវង់ ទះដៃ លើកបាយសី & ដើរលេងជុំវិញទីលាន)",
    skyTop: "#1e3a5f",
    skyMid: "#9a5b3c",
    skyBottom: "#fcd34d",
    groundColor: 0x486e34,
    fogColor: 0x7c5a44,
    keyLightColor: 0xffe6b0,
    keyLightIntensity: 2.24,
    rimLightColor: 0xfbbf24,
    hemiSky: 0xfef3c7,
    hemiGround: 0x2f4624,
    accentSwatch: "#b45309",
    promptSettingEn: "warm sacred late-afternoon animated 3D Cambodian Leang Neak Ta / Bon Bambuos Neak community spirit and Naga ordination ceremony stage, held respectfully according to local community beliefs and traditions, featuring a grand central Khmer Neak Ta shrine pavilion with tiered terracotta-and-gold roofs, golden Naga stairway handrails, glowing spirit house alcove, conical Baysei banana-leaf offerings, flickering candles, rising incense smoke, rippling red and saffron community flags, flanking two ornate Sino-Khmer heritage houses blending whitewashed stone porches with upturned glazed jade-teal tiled roofs, red lacquered columns, glowing amber windows, couplets, golden plaques, swaying red silk lanterns, and potted kumquat trees, open circular sandstone sacred courtyard plaza with crimson-and-gold lotus mandala, animated emerald-and-gold Naga ordination dais with tiered white-and-gold umbrella, 6 colossal ancient buttress-root shade trees wrapped in saffron and crimson sashes draped with hanging lanterns plus blooming temple trees, ornate Khmer ceremony signboard, sunlit lotus pond, and a large lively animated crowd of over 75 Cambodian and Sino-Khmer villagers, elders, and children performing expressive gestures including respectful sampeah prayers, joyful Ramvong wrist dancing, clapping, waving, cheering with fans, presenting golden lotus offering trays, and strolling smoothly around the plaza, with drifting clouds, fluttering petals, and circling white doves",
  },
  khmer_sen_donta_housewarming: {
    id: "khmer_sen_donta_housewarming",
    labelKm: "បុណ្យសែនដូនតា / បុណ្យឡើងផ្ទះ / កាត់សក់បង្កក់សិរី",
    descKm: "ផ្ទះខ្មែរបុរាណចំនួន ៥ ខ្នង (ផ្ទះធំឡើងផ្ទះ & ផ្ទះភូមិអមសងខាង) · រានសែនដូនតា បាយសី & ផ្សែងធូប · រោងកាត់សក់បង្កក់សិរី ផ្តិលទឹកមន្ត & ឆត្ររួត · ដើមឈើធំៗ ដើមត្នោត & ដើមផ្ការីក · ក្ដារបុណ្យ · ស្រះឈូកមង្គល & មហាជនជាច្រើនមានចលនាកាយវិការរស់រវើក (សំពះ រាំវង់ ទះដៃ បក់ដៃ លើកបាយសី & ដើរជូនពរគ្នា)",
    skyTop: "#1d4ed8",
    skyMid: "#60a5fa",
    skyBottom: "#fef3c7",
    groundColor: 0x4d7835,
    fogColor: 0xdcebd8,
    keyLightColor: 0xfff0c4,
    keyLightIntensity: 2.3,
    rimLightColor: 0xfde68a,
    hemiSky: 0xe6f4ff,
    hemiGround: 0x355426,
    accentSwatch: "#d97706",
    promptSettingEn: "sunlit joyful morning animated 3D Cambodian Sen Donta (Ancestral Offering), Housewarming (Bon Laeung Phteah), and Hair-Cutting Blessing (Kat Sak Bangkok Serei) village celebration stage featuring 5 authentic elevated traditional wooden Khmer stilt houses (one grand central teak hero house with Naga stairway handrails, glowing amber windows, Chofah roof ridges, porch lanterns, and 4 flanking village stilt houses), a Sen Donta ancestral offering altar with conical Baysei offerings, flickering candles, and rising incense smoke, a hair-cutting blessing dais with red carpet, golden ceremonial chairs, silver blessed water bowl (phtel teuk mon), and tiered white-and-gold umbrella, open circular sandstone courtyard plaza with golden Romduol lotus mandala, 6 colossal ancient buttress-root shade trees draped with lanterns plus 4 tall Cambodian sugar palms and blooming frangipani trees, ornate Khmer ceremony signboard, sunlit lotus pond, and a large lively animated crowd of over 75 Cambodian villagers, elders, monks, families, and children performing expressive gestures including sampeah prayers, Ramvong dancing, clapping, waving, cheering with fans, presenting golden lotus offering trays, and strolling smoothly around the village plaza, with drifting clouds, fluttering golden-pink petals, and circling white doves",
  },
};

export interface Story3DCameraMeta {
  id: Story3DCameraPreset;
  labelKm: string;
  descKm: string;
}

export const STORY3D_CAMERA_PRESETS: readonly Story3DCameraPreset[] = [
  "wide",
  "closeup_speaker",
  "two_shot",
  "low_hero",
  "orbit_gentle",
] as const;

export const STORY3D_CAMERA_CATALOG: Record<Story3DCameraPreset, Story3DCameraMeta> = {
  wide: { id: "wide", labelKm: "ទូលាយ", descKm: "បង្ហាញឆាកទាំងមូល" },
  closeup_speaker: { id: "closeup_speaker", labelKm: "ជិតអ្នកនិយាយ", descKm: "ផ្ដោតទឹកមុខតួនិយាយ" },
  two_shot: { id: "two_shot", labelKm: "ពីរតួ", descKm: "ប្លង់សន្ទនាទល់មុខ" },
  low_hero: { id: "low_hero", labelKm: "ពីក្រោមឡើង", descKm: "ប្លង់វីរបុរសអស្ចារ្យ" },
  orbit_gentle: { id: "orbit_gentle", labelKm: "វិលជុំយឺតៗ", descKm: "កាមេរ៉ាវិលបែបភាពយន្ត" },
};

export interface Story3DActionMeta {
  id: Story3DAction;
  labelKm: string;
  promptEn: string;
}

export const STORY3D_ACTIONS: readonly Story3DAction[] = [
  "idle",
  "soar_glide",
  "walk_drink",
  "wave",
  "talk",
  "walk_center",
  "bow",
  "dance",
  "cheer_hop",
  "sit_rest",
  "play_fight",
  "stalk_hunt",
  "alert_flee",
  "solo_roam_sit",
  "slow_turn_glow",
  "nurture_care",
  "kite_run",
  "sampeah_rest",
  "hug_knees_rain",
  "turn_away",
] as const;

export const STORY3D_ACTION_CATALOG: Record<Story3DAction, Story3DActionMeta> = {
  idle: { id: "idle", labelKm: "ឈរ", promptEn: "natural breathing stance" },
  soar_glide: {
    id: "soar_glide",
    labelKm: "ត្រដាងស្លាបហោះ",
    promptEn: "spreading wide layered wings, slow majestic wingbeats, soaring and gliding gracefully in gentle banked turns",
  },
  walk_drink: {
    id: "walk_drink",
    labelKm: "ដើរផឹកទឹក",
    promptEn: "walking slowly to the water edge, drinking calmly with gentle ripples, then lifting head and breathing peacefully",
  },
  wave: { id: "wave", labelKm: "គ្រវីដៃ", promptEn: "warm open hand wave" },
  talk: { id: "talk", labelKm: "និយាយ", promptEn: "expressive storytelling gestures" },
  walk_center: { id: "walk_center", labelKm: "ដើរ", promptEn: "walking forward smoothly" },
  bow: { id: "bow", labelKm: "សំពះ", promptEn: "respectful Khmer sampeah bow" },
  dance: { id: "dance", labelKm: "រាំ", promptEn: "graceful traditional rhythmic dance" },
  cheer_hop: { id: "cheer_hop", labelKm: "លោតអបអរ", promptEn: "joyful hopping celebration" },
  sit_rest: { id: "sit_rest", labelKm: "អង្គុយ", promptEn: "seated resting pose" },
  play_fight: { id: "play_fight", labelKm: "ប្រលែងគ្នា", promptEn: "playful comic action swing" },
  stalk_hunt: {
    id: "stalk_hunt",
    labelKm: "ត្រៀមបរបាញ់",
    promptEn: "crouching low in a tense stalking ambush posture, locking an intense piercing forward stare directly at camera, coiled muscles ready to lunge",
  },
  alert_flee: {
    id: "alert_flee",
    labelKm: "ផ្ទៀងត្រចៀក & រត់គេច",
    promptEn: "perking ears upright to listen intently for danger, startling with a quick hop, then sprinting away swiftly with ears streamed back before glancing cautiously back",
  },
  solo_roam_sit: {
    id: "solo_roam_sit",
    labelKm: "ដើរ & អង្គុយតែម្នាក់ឯង",
    promptEn: "walking slowly alone in quiet solitude, gently lowering haunches to sit calmly by itself, reflecting peacefully with subtle breathing and head tilts before rising to wander again",
  },
  slow_turn_glow: {
    id: "slow_turn_glow",
    labelKm: "ងាកក្បាលយឺតៗ & ភ្នែកភ្លឺ",
    promptEn: "turning its head slowly and hypnotically left and right in eerie stillness while large luminous glowing eyes radiate bright golden or emerald light through the night mist",
  },
  nurture_care: {
    id: "nurture_care",
    labelKm: "ថ្នាក់ថ្នម & បញ្ចុកកូន",
    promptEn: "tenderly leaning in to nurture its young—mother bird gently feeding her open-beaked baby chicks with a berry morsel, or mother elephant softly caressing her calf's forehead with her articulated trunk",
  },
  kite_run: {
    id: "kite_run",
    labelKm: "រត់លេងខ្លែងរីករាយ",
    promptEn: "running happily across the sunny meadow wearing a fluttering red-and-white Khmer krama scarf, tugging a wooden spool to soar a colorful traditional Cambodian diamond kite high overhead with a huge radiant beaming smile",
  },
  sampeah_rest: {
    id: "sampeah_rest",
    labelKm: "អង្គុយសំពះ & សម្រាក",
    promptEn: "sitting respectfully on a traditional woven Cambodian reed mat, gracefully raising both palms together in a serene Khmer sampeah bow with warm closed-eye smiles before gently resting hands on lap",
  },
  hug_knees_rain: {
    id: "hug_knees_rain",
    labelKm: "អង្គុយអោបជង្គង់ & មើលភ្លៀង",
    promptEn: "sitting quietly hugging both bent knees close beside a reflective rippling rain puddle while silver rain streaks fall gently around, slowly lifting gaze upward to watch the falling rain in peaceful nostalgic reflection",
  },
  turn_away: { id: "turn_away", labelKm: "ងាកមុខចេញ", promptEn: "brisk head and body turn away" },
};

export type Story3DReactionArc = "none" | "starts_calm" | "brief_pause" | "gentle_shift";

export interface Story3DReactionArcMeta {
  id: Story3DReactionArc;
  labelKm: string;
  promptPhraseEn: string;
}

export const STORY3D_REACTION_ARCS: readonly Story3DReactionArc[] = [
  "none",
  "starts_calm",
  "brief_pause",
  "gentle_shift",
] as const;

export const STORY3D_REACTION_ARC_CATALOG: Record<Story3DReactionArc, Story3DReactionArcMeta> = {
  none: { id: "none", labelKm: "ធម្មតា (1 ជំហាន)", promptPhraseEn: "" },
  starts_calm: {
    id: "starts_calm",
    labelKm: "ស្ងប់ → ប្រែអារម្មណ៍",
    promptPhraseEn: "starts calm then",
  },
  brief_pause: {
    id: "brief_pause",
    labelKm: "បង្អង់បន្តិច → បញ្ចេញ",
    promptPhraseEn: "brief pause before",
  },
  gentle_shift: {
    id: "gentle_shift",
    labelKm: "ផ្លាស់ប្ដូរយឺតៗ",
    promptPhraseEn: "gradually shifts into",
  },
};

export type Story3DCameraFraming = "auto" | "closeup_micro" | "medium_gesture" | "wide_stage";

export interface Story3DCameraFramingMeta {
  id: Story3DCameraFraming;
  labelKm: string;
  descKm: string;
  promptPhraseEn: string;
}

export const STORY3D_CAMERA_FRAMINGS: readonly Story3DCameraFraming[] = [
  "auto",
  "closeup_micro",
  "medium_gesture",
  "wide_stage",
] as const;

export const STORY3D_CAMERA_FRAMING_CATALOG: Record<Story3DCameraFraming, Story3DCameraFramingMeta> = {
  auto: { id: "auto", labelKm: "ស្វ័យប្រវត្តិ", descKm: "តាមប្លង់កាមេរ៉ា", promptPhraseEn: "" },
  closeup_micro: {
    id: "closeup_micro",
    labelKm: "ជិតមុខ (Micro)",
    descKm: "ផ្ដោតទឹកមុខលម្អិត",
    promptPhraseEn: "close-up, subtle micro-expressions",
  },
  medium_gesture: {
    id: "medium_gesture",
    labelKm: "កណ្ដាល (Gesture)",
    descKm: "បង្ហាញកាយវិការដងខ្លួន",
    promptPhraseEn: "medium shot, full upper-body gesture",
  },
  wide_stage: {
    id: "wide_stage",
    labelKm: "ទូលាយ (Stage)",
    descKm: "បង្ហាញឆាកទាំងមូល",
    promptPhraseEn: "wide establishing shot, full scene composition",
  },
};

export interface Story3DActor {
  id: string;
  characterId: Story3DCharacterId;
  x: number;
  z: number;
  facingYaw: number;
  scale: number;
  emotion: DollEmotion;
  action: Story3DAction;
  isSpeaking: boolean;
  /** Optional 2-step Reaction Arc for more lifelike transitions */
  reactionArc?: Story3DReactionArc;
  /** Optional starting emotion before the Reaction Arc beat */
  emotionStart?: DollEmotion;
  /** Optional forward/backward/patrol movement & obstacle avoidance settings */
  navigation?: Story3DActorNavigation;
  /** Optional car boarding/seating assignment (driver or passenger inside a vehicle actor) */
  seatAssignment?: Story3DActorSeatAssignment;
  /** Optional dialogue & micro-cue override connected to the character's automatic brain */
  dialogueMicroCueOverride?: ActorDialogueMicroOverride;
  /** When true, actor position/facing/scale dragging and deletion are locked */
  locked?: boolean;
}

export interface Story3DLightingSettings {
  /** Horizontal sun azimuth angle in degrees (-180..180, default 42) */
  sunAzimuthDeg: number;
  /** Vertical sun elevation angle in degrees (5..85, default 43) */
  sunElevationDeg: number;
  /** Key directional sun intensity multiplier (0.2..2.2, default 1.0) */
  sunIntensity: number;
  /** Exponential scene fog density (0..0.14, default 0.045 or 0.036 for misty_dawn_lake) */
  fogDensity: number;
  /** Rim/backlight intensity multiplier (0.2..2.2, default 1.0) */
  rimIntensity: number;
  /** Color temperature shift (-1 cool .. 0 neutral .. +1 warm golden, default 0) */
  warmth: number;
}

export type Story3DLightingPresetId =
  | "default"
  | "golden_dawn"
  | "high_noon"
  | "dramatic_dusk"
  | "moonlit_mist";

export interface Story3DLightingPresetMeta {
  id: Story3DLightingPresetId;
  labelKm: string;
  swatch: string;
  settings: Story3DLightingSettings;
}

export const DEFAULT_STAGE_LIGHTING: Readonly<Story3DLightingSettings> = {
  sunAzimuthDeg: 42,
  sunElevationDeg: 43,
  sunIntensity: 1.0,
  fogDensity: 0.045,
  rimIntensity: 1.0,
  warmth: 0,
};

export const STORY3D_LIGHTING_PRESETS: readonly Story3DLightingPresetMeta[] = [
  {
    id: "default",
    labelKm: "លំនាំដើម",
    swatch: "#f59e0b",
    settings: { ...DEFAULT_STAGE_LIGHTING },
  },
  {
    id: "golden_dawn",
    labelKm: "ព្រឹកមាស",
    swatch: "#fbbf24",
    settings: {
      sunAzimuthDeg: 26,
      sunElevationDeg: 16,
      sunIntensity: 1.35,
      fogDensity: 0.056,
      rimIntensity: 1.3,
      warmth: 0.58,
    },
  },
  {
    id: "high_noon",
    labelKm: "ថ្ងៃត្រង់",
    swatch: "#fde047",
    settings: {
      sunAzimuthDeg: 14,
      sunElevationDeg: 74,
      sunIntensity: 1.3,
      fogDensity: 0.014,
      rimIntensity: 0.78,
      warmth: 0.1,
    },
  },
  {
    id: "dramatic_dusk",
    labelKm: "ល្ងាចអ័ព្ទ",
    swatch: "#fb7185",
    settings: {
      sunAzimuthDeg: -68,
      sunElevationDeg: 14,
      sunIntensity: 1.25,
      fogDensity: 0.082,
      rimIntensity: 1.65,
      warmth: 0.45,
    },
  },
  {
    id: "moonlit_mist",
    labelKm: "រាត្រីអ័ព្ទ",
    swatch: "#38bdf8",
    settings: {
      sunAzimuthDeg: -38,
      sunElevationDeg: 32,
      sunIntensity: 0.72,
      fogDensity: 0.092,
      rimIntensity: 1.6,
      warmth: -0.78,
    },
  },
] as const;

export function getDefaultFogDensityForBackground(bgId?: Story3DBackgroundId): number {
  if (bgId === "misty_dawn_lake") return 0.036;
  if (bgId === "forest_mountains") return 0.038;
  if (bgId === "rainy_ancient_village") return 0.056;
  if (bgId === "chinese_market_street") return 0.024;
  if (bgId === "khmer_market_street") return 0.022;
  if (bgId === "korean_market_street") return 0.022;
  if (bgId === "european_market_street") return 0.02;
  if (bgId === "asian_market_street") return 0.022;
  if (bgId === "highrise_market_street") return 0.02;
  if (bgId === "khmer_lakeside_village") return 0.018;
  if (bgId === "khmer_school_campus") return 0.016;
  if (bgId === "khmer_pagoda_garden") return 0.016;
  if (bgId === "deep_jungle_wildlife") return 0.022;
  if (bgId === "deep_jungle_village_lake") return 0.02;
  if (bgId === "wildlife_river_courtyard") return 0.018;
  if (bgId === "kids_playground_wildlife") return 0.017;
  if (bgId === "kids_playground_khmer_alphabet") return 0.016;
  if (bgId === "kids_playground_alphabet_popup") return 0.015;
  if (bgId === "kids_playground_khmer_pond_popup") return 0.016;
  if (bgId === "kids_playground_srah_popup") return 0.016;
  if (bgId === "kids_playground_khmer_numbers_popup") return 0.016;
  if (bgId === "kids_playground_khmer_literacy_popup") return 0.016;
  if (bgId === "kids_playground_az_popup") return 0.016;
  if (bgId === "living_nature_sanctuary") return 0.015;
  if (bgId === "music_nature_festival") return 0.014;
  if (bgId === "khmer_new_year_sangkran") return 0.013;
  if (bgId === "khmer_pchum_ben") return 0.017;
  if (bgId === "khmer_bon_om_touk") return 0.014;
  if (bgId === "khmer_meak_bochea") return 0.015;
  if (bgId === "khmer_visak_bochea") return 0.015;
  if (bgId === "khmer_chol_preah_vossa") return 0.021;
  if (bgId === "khmer_chenh_preah_vossa") return 0.015;
  if (bgId === "khmer_kathin_tean") return 0.013;
  if (bgId === "khmer_phka_prak_phnom_khsach_abhisek") return 0.014;
  if (bgId === "khmer_chrot_preah_nongkoal") return 0.012;
  if (bgId === "khmer_bon_dar_lean") return 0.013;
  if (bgId === "khmer_chinese_new_year") return 0.014;
  if (bgId === "khmer_leang_neak_ta") return 0.014;
  if (bgId === "khmer_sen_donta_housewarming") return 0.013;
  return 0.045;
}

export function normalizeStageLighting(
  input?: Partial<Story3DLightingSettings> | null,
  backgroundId?: Story3DBackgroundId
): Story3DLightingSettings {
  const defaultFog = getDefaultFogDensityForBackground(backgroundId);
  const clamp = (val: unknown, min: number, max: number, fallback: number): number => {
    if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
    return Math.max(min, Math.min(max, val));
  };
  return {
    sunAzimuthDeg: Math.round(clamp(input?.sunAzimuthDeg, -180, 180, DEFAULT_STAGE_LIGHTING.sunAzimuthDeg)),
    sunElevationDeg: Math.round(clamp(input?.sunElevationDeg, 5, 85, DEFAULT_STAGE_LIGHTING.sunElevationDeg)),
    sunIntensity: Number(clamp(input?.sunIntensity, 0.2, 2.2, DEFAULT_STAGE_LIGHTING.sunIntensity).toFixed(2)),
    fogDensity: Number(clamp(input?.fogDensity, 0, 0.14, defaultFog).toFixed(3)),
    rimIntensity: Number(clamp(input?.rimIntensity, 0.2, 2.2, DEFAULT_STAGE_LIGHTING.rimIntensity).toFixed(2)),
    warmth: Number(clamp(input?.warmth, -1, 1, DEFAULT_STAGE_LIGHTING.warmth).toFixed(2)),
  };
}

export function isCustomStageLighting(
  input?: Partial<Story3DLightingSettings> | null,
  backgroundId?: Story3DBackgroundId
): boolean {
  if (!input) return false;
  const n = normalizeStageLighting(input, backgroundId);
  const defFog = getDefaultFogDensityForBackground(backgroundId);
  return (
    Math.abs(n.sunAzimuthDeg - DEFAULT_STAGE_LIGHTING.sunAzimuthDeg) > 0.5 ||
    Math.abs(n.sunElevationDeg - DEFAULT_STAGE_LIGHTING.sunElevationDeg) > 0.5 ||
    Math.abs(n.sunIntensity - DEFAULT_STAGE_LIGHTING.sunIntensity) > 0.02 ||
    Math.abs(n.fogDensity - defFog) > 0.002 ||
    Math.abs(n.rimIntensity - DEFAULT_STAGE_LIGHTING.rimIntensity) > 0.02 ||
    Math.abs(n.warmth - DEFAULT_STAGE_LIGHTING.warmth) > 0.02
  );
}

export function computeSunLightPosition(
  azimuthDeg: number,
  elevationDeg: number,
  distance = 9.1
): [number, number, number] {
  const safeDist = Math.max(1, Number.isFinite(distance) ? distance : 9.1);
  const azRad = (Math.max(-180, Math.min(180, Number.isFinite(azimuthDeg) ? azimuthDeg : 42)) * Math.PI) / 180;
  const elRad = (Math.max(5, Math.min(85, Number.isFinite(elevationDeg) ? elevationDeg : 43)) * Math.PI) / 180;
  const horiz = safeDist * Math.cos(elRad);
  const x = Math.sin(azRad) * horiz;
  const y = Math.sin(elRad) * safeDist;
  const z = Math.cos(azRad) * horiz;
  return [x, y, z];
}

export interface Story3DScene {
  id: string;
  titleKm: string;
  durationSec: number;
  backgroundId: Story3DBackgroundId;
  cameraPreset: Story3DCameraPreset;
  /** Separate camera framing override for micro-expressions vs full upper-body gesture */
  cameraFraming?: Story3DCameraFraming;
  subtitleText: string;
  /** Per-scene background music & ambience mix settings */
  bgm?: Story3DSceneAudio;
  /** Optional per-scene transition style override when entering/leaving this scene */
  transitionStyle?: Story3DTransitionStyleId;
  /** Optional ApsaraVox voice ID override for scene dialogue TTS */
  dialogueVoiceId?: string;
  /** Dialogue playback volume (0..1, default 1) */
  dialogueVolume?: number;
  /** Duck background music automatically while dialogue voice plays (default true) */
  autoDuckBgm?: boolean;
  /** Optional: append active speaker's emotion-matched location & lighting prompt in exportScenePrompt */
  useEmotionLocationPrompt?: boolean;
  /** Optional: tint the 3D stage lighting & fog using the active speaker's emotion palette */
  useEmotionLighting?: boolean;
  /** Optional advanced 3D stage lighting & fog density overrides */
  lighting?: Story3DLightingSettings;
  /** Optional interactive 3D weather particle effects (rain, cherry blossoms, fireflies) */
  weather?: Story3DWeatherSettings;
  /** Optional cinematic focus target for walking deer / drinking elephant orbit */
  cameraFocus?: Story3DCameraFocusTarget;
  /** Optional shallow depth-of-field bokeh blur settings */
  dof?: Story3DDofSettings;
  /** Optional smooth cinematic orbit settings when focused on wildlife */
  orbitSettings?: Story3DOrbitSettings;
  /** Optional cinematic multi-character dialogue pan & zoom animation settings */
  dialogueCamera?: Story3DDialogueCameraSettings;
  /** Optional autonomous human-like social life (walk to greet, talk, listen, admire cars, stroll) */
  socialLife?: boolean;
  /** Optional master autonomous life director (walk, sleep, sit, cry, sad, argue, happy, shop, tire, rest) */
  autoLife?: boolean;
  /** Optional automatic Prompt Assembler Rules 1–3 sync for intelligent autonomous characters (default true) */
  promptWorkflowSync?: boolean;
  /** Optional unlimited custom 3D environment props (roads, bridges, houses, shops, trees, plants) */
  props?: Story3DSceneProp[];
  actors: Story3DActor[];
}

export interface Story3DProject {
  version: 1;
  titleKm: string;
  scenes: Story3DScene[];
  updatedAt: string;
  /** Locks outfit colors, character design & lighting across connected scenes in exported Prompts */
  lockConsistency?: boolean;
}

export const STORY3D_STORAGE_KEY = "apsara_story3d_project_v1";

function createUid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultStory3DProject(): Story3DProject {
  return {
    version: 1,
    titleKm: "រឿងខ្លីក្រមាភូមិខ្មែរ",
    updatedAt: new Date().toISOString(),
    scenes: [
      {
        id: "scene-1",
        titleKm: "ជួបគ្នានៅទីលានអង្គរ",
        durationSec: 5,
        backgroundId: "angkor_courtyard",
        cameraPreset: "wide",
        subtitleText: "សួស្តីអ្នកទាំងអស់គ្នា! ថ្ងៃនេះពួកយើងនាំគ្នាមកទស្សនាទីលានអង្គរដ៏ស្រស់ស្អាត។",
        bgm: { trackId: "royal_pinpeat", volume: 0.55, ambienceVolume: 0.3, fadeInSec: 0.6, fadeOutSec: 0.6, muted: false },
        actors: [
          {
            id: "act-1a",
            characterId: "khmer_krama_man",
            x: -1.15,
            z: 0.15,
            facingYaw: 0.32,
            scale: 1.0,
            emotion: "joy_happy",
            action: "wave",
            isSpeaking: true,
          },
          {
            id: "act-1b",
            characterId: "apsara",
            x: 0.15,
            z: -0.25,
            facingYaw: -0.1,
            scale: 1.02,
            emotion: "proud",
            action: "bow",
            isSpeaking: false,
          },
          {
            id: "act-1c",
            characterId: "khmer_krama_boy",
            x: 1.35,
            z: 0.25,
            facingYaw: -0.45,
            scale: 0.9,
            emotion: "surprised",
            action: "cheer_hop",
            isSpeaking: false,
          },
        ],
      },
      {
        id: "scene-2",
        titleKm: "លោកយាយផ្ដាំចៅនៅស្រះផ្កាឈូក",
        durationSec: 5.5,
        backgroundId: "lotus_pond",
        cameraPreset: "two_shot",
        subtitleText: "ក្រមាខ្មែរយើងមានតម្លៃណាស់ចៅ ត្រូវចេះស្រឡាញ់ និងថែរក្សាប្រពៃណីយើងជានិច្ច។",
        bgm: { trackId: "lotus_calm", volume: 0.52, ambienceVolume: 0.36, fadeInSec: 0.8, fadeOutSec: 0.8, muted: false },
        actors: [
          {
            id: "act-2a",
            characterId: "khmer_grandma",
            x: -0.85,
            z: 0.1,
            facingYaw: 0.45,
            scale: 1.0,
            emotion: "joy_happy",
            action: "talk",
            isSpeaking: true,
          },
          {
            id: "act-2b",
            characterId: "khmer_krama_boy",
            x: 0.85,
            z: 0.15,
            facingYaw: -0.45,
            scale: 0.92,
            emotion: "shy_bashful",
            action: "bow",
            isSpeaking: false,
          },
        ],
      },
      {
        id: "scene-3",
        titleKm: "ហនុមានបញ្ចេញឫទ្ធិ",
        durationSec: 5,
        backgroundId: "palace_sunset",
        cameraPreset: "low_hero",
        subtitleText: "បើមាននរណាហ៊ានប៉ះពាល់ភូមិយើង ខ្ញុំមិនលើកលែងឱ្យជាដាច់ខាត!",
        bgm: { trackId: "hero_drums", volume: 0.62, ambienceVolume: 0.32, fadeInSec: 0.3, fadeOutSec: 0.5, muted: false },
        actors: [
          {
            id: "act-3a",
            characterId: "hanuman",
            x: -0.25,
            z: 0.25,
            facingYaw: 0.12,
            scale: 1.08,
            emotion: "angry",
            action: "play_fight",
            isSpeaking: true,
          },
          {
            id: "act-3b",
            characterId: "elephant",
            x: 1.35,
            z: -0.2,
            facingYaw: -0.4,
            scale: 0.95,
            emotion: "scared_fearful",
            action: "idle",
            isSpeaking: false,
          },
          {
            id: "act-3c",
            characterId: "khmer_woman",
            x: -1.65,
            z: -0.25,
            facingYaw: 0.52,
            scale: 0.98,
            emotion: "surprised",
            action: "idle",
            isSpeaking: false,
          },
        ],
      },
      {
        id: "scene-4",
        titleKm: "រាំលេងក្រោមពន្លឺព្រះចន្ទ",
        durationSec: 5.5,
        backgroundId: "bamboo_moon",
        cameraPreset: "orbit_gentle",
        subtitleText: "រាត្រីនេះសប្បាយណាស់! ចូរយើងរួមគ្នារាំលេងដោយមោទនភាព និងស្នាមញញឹម។",
        bgm: { trackId: "bamboo_mystery", volume: 0.5, ambienceVolume: 0.4, fadeInSec: 0.8, fadeOutSec: 0.9, muted: false },
        actors: [
          {
            id: "act-4a",
            characterId: "apsara",
            x: -1.0,
            z: 0.05,
            facingYaw: 0.22,
            scale: 1.02,
            emotion: "joy_happy",
            action: "dance",
            isSpeaking: false,
          },
          {
            id: "act-4b",
            characterId: "lotus",
            x: 0.0,
            z: 0.35,
            facingYaw: 0,
            scale: 1.0,
            emotion: "proud",
            action: "talk",
            isSpeaking: true,
          },
          {
            id: "act-4c",
            characterId: "khmer_krama_man",
            x: 1.05,
            z: 0.0,
            facingYaw: -0.26,
            scale: 1.0,
            emotion: "joy_happy",
            action: "dance",
            isSpeaking: false,
          },
        ],
      },
    ],
  };
}

export function createBlankStory3DScene(index: number): Story3DScene {
  const bg = STORY3D_BACKGROUNDS[index % STORY3D_BACKGROUNDS.length];
  const defaultTrackByBg: Record<Story3DBackgroundId, Story3DBgmTrackId> = {
    angkor_courtyard: "royal_pinpeat",
    lotus_pond: "lotus_calm",
    palace_sunset: "hero_drums",
    bamboo_moon: "bamboo_mystery",
    rice_field: "village_breeze",
    khmer_village: "village_breeze",
    mountain_waterfall: "lotus_calm",
    forest_mountains: "lotus_calm",
    rainy_ancient_village: "bamboo_mystery",
    studio_night: "royal_pinpeat",
    misty_dawn_lake: "lotus_calm",
    chinese_market_street: "village_breeze",
    khmer_market_street: "village_breeze",
    korean_market_street: "lotus_calm",
    european_market_street: "village_breeze",
    asian_market_street: "village_breeze",
    highrise_market_street: "hero_drums",
    khmer_lakeside_village: "village_breeze",
    khmer_school_campus: "village_breeze",
    khmer_pagoda_garden: "royal_pinpeat",
    deep_jungle_wildlife: "lotus_calm",
    deep_jungle_village_lake: "village_breeze",
    wildlife_river_courtyard: "village_breeze",
    kids_playground_wildlife: "village_breeze",
    kids_playground_khmer_alphabet: "village_breeze",
    kids_playground_alphabet_popup: "village_breeze",
    kids_playground_khmer_pond_popup: "village_breeze",
    kids_playground_srah_popup: "village_breeze",
    kids_playground_khmer_numbers_popup: "village_breeze",
    kids_playground_khmer_literacy_popup: "village_breeze",
    kids_playground_az_popup: "village_breeze",
    ancient_temple_river: "royal_pinpeat",
    khmer_millionaire_mansion: "royal_pinpeat",
    khmer_classroom: "village_breeze",
    khmer_living_room: "village_breeze",
    khmer_train_station: "village_breeze",
    living_nature_sanctuary: "village_breeze",
    music_nature_festival: "royal_pinpeat",
    khmer_new_year_sangkran: "royal_pinpeat",
    khmer_pchum_ben: "lotus_calm",
    khmer_bon_om_touk: "romvong_sangkran",
    khmer_meak_bochea: "lotus_calm",
    khmer_visak_bochea: "lotus_calm",
    khmer_chol_preah_vossa: "lotus_calm",
    khmer_chenh_preah_vossa: "lotus_calm",
    khmer_kathin_tean: "romvong_sangkran",
    khmer_phka_prak_phnom_khsach_abhisek: "royal_pinpeat",
    khmer_chrot_preah_nongkoal: "royal_pinpeat",
    khmer_bon_dar_lean: "romvong_sangkran",
    khmer_chinese_new_year: "royal_pinpeat",
    khmer_leang_neak_ta: "royal_pinpeat",
    khmer_sen_donta_housewarming: "romvong_sangkran",
  };
  return {
    id: createUid("scene"),
    titleKm: `ឈុតទី ${index + 1}`,
    durationSec: 5,
    backgroundId: bg,
    cameraPreset: "wide",
    subtitleText: "",
    bgm: { ...DEFAULT_SCENE_AUDIO, trackId: defaultTrackByBg[bg] },
    actors: [
      {
        id: createUid("act"),
        characterId: "apsara",
        x: 0,
        z: 0.1,
        facingYaw: 0,
        scale: 1.0,
        emotion: "joy_happy",
        action: "wave",
        isSpeaking: true,
      },
    ],
  };
}

export function createStory3DActor(characterId: Story3DCharacterId, existingCount: number): Story3DActor {
  if (isStory3DWildlifeCharacterId(characterId)) {
    const wMeta = STORY3D_WILDLIFE_CATALOG[characterId];
    if (characterId === "wildlife_eagle") {
      const spread = existingCount === 0 ? 0 : (existingCount % 2 === 0 ? -0.95 : 0.95);
      return {
        id: createUid("act"),
        characterId,
        x: spread,
        z: -0.15,
        facingYaw: spread < 0 ? 0.2 : spread > 0 ? -0.2 : 0,
        scale: wMeta.defaultScale,
        emotion: "proud",
        action: wMeta.defaultAction,
        isSpeaking: existingCount === 0,
      };
    }
    if (characterId === "wildlife_tiger_cub" || characterId === "wildlife_monkey") {
      const isLeft = existingCount === 0 ? characterId === "wildlife_tiger_cub" : existingCount % 2 === 0;
      const xPos = isLeft ? -0.88 : 0.88;
      return {
        id: createUid("act"),
        characterId,
        x: xPos,
        z: 0.12,
        facingYaw: isLeft ? 0.95 : -0.95,
        scale: wMeta.defaultScale,
        emotion: "joy_happy",
        action: wMeta.defaultAction,
        isSpeaking: existingCount === 0,
      };
    }
    if (characterId === "wildlife_muntjac" || characterId === "wildlife_rabbit") {
      const isLeft = existingCount === 0 ? characterId === "wildlife_muntjac" : existingCount % 2 === 0;
      const xPos = isLeft ? -0.9 : 0.9;
      return {
        id: createUid("act"),
        characterId,
        x: xPos,
        z: 0.14,
        facingYaw: isLeft ? 0.25 : -0.25,
        scale: wMeta.defaultScale,
        emotion: "surprised",
        action: wMeta.defaultAction,
        isSpeaking: existingCount === 0,
      };
    }
    if (characterId === "wildlife_tiger" || characterId === "wildlife_crocodile") {
      const spread = existingCount === 0 ? 0 : (characterId === "wildlife_tiger" ? -1.05 : 1.05);
      return {
        id: createUid("act"),
        characterId,
        x: spread,
        z: 0.16,
        facingYaw: spread < 0 ? 0.08 : spread > 0 ? -0.08 : 0,
        scale: wMeta.defaultScale,
        emotion: "angry",
        action: wMeta.defaultAction,
        isSpeaking: existingCount === 0,
      };
    }
    if (characterId === "wildlife_wolf" || characterId === "wildlife_bear") {
      const xPos =
        existingCount === 0
          ? 0
          : characterId === "wildlife_wolf"
            ? -1.05
            : 1.05;
      return {
        id: createUid("act"),
        characterId,
        x: xPos,
        z: 0.12,
        facingYaw: xPos < 0 ? 0.16 : xPos > 0 ? -0.16 : 0,
        scale: wMeta.defaultScale,
        emotion: characterId === "wildlife_wolf" ? "proud" : "joy_happy",
        action: wMeta.defaultAction,
        isSpeaking: existingCount === 0,
      };
    }
    if (characterId === "wildlife_owl" || characterId === "wildlife_snake") {
      const xPos =
        existingCount === 0
          ? 0
          : characterId === "wildlife_owl"
            ? -1.05
            : 1.05;
      return {
        id: createUid("act"),
        characterId,
        x: xPos,
        z: 0.18,
        facingYaw: xPos < 0 ? 0.14 : xPos > 0 ? -0.14 : 0,
        scale: wMeta.defaultScale,
        emotion: "proud",
        action: wMeta.defaultAction,
        isSpeaking: existingCount === 0,
      };
    }
    if (characterId === "wildlife_bird_family" || characterId === "wildlife_elephant_family") {
      const xPos =
        existingCount === 0
          ? 0
          : characterId === "wildlife_bird_family"
            ? -1.22
            : 1.15;
      return {
        id: createUid("act"),
        characterId,
        x: xPos,
        z: 0.14,
        facingYaw: xPos < 0 ? 0.12 : xPos > 0 ? -0.12 : 0,
        scale: wMeta.defaultScale,
        emotion: "joy_happy",
        action: wMeta.defaultAction,
        isSpeaking: existingCount === 0,
      };
    }
    if (characterId === "wildlife_khmer_kite_boy") {
      const xPos = existingCount === 0 ? 0 : (existingCount % 2 === 0 ? -1.05 : 1.05);
      return {
        id: createUid("act"),
        characterId,
        x: xPos,
        z: 0.15,
        facingYaw: 0,
        scale: wMeta.defaultScale,
        emotion: "joy_happy",
        action: wMeta.defaultAction,
        isSpeaking: existingCount === 0,
      };
    }
    if (
      characterId === "wildlife_khmer_girl_sampeah" ||
      characterId === "wildlife_grandma_child"
    ) {
      const xPos =
        existingCount === 0
          ? 0
          : characterId === "wildlife_khmer_girl_sampeah"
            ? -1.28
            : 1.08;
      return {
        id: createUid("act"),
        characterId,
        x: xPos,
        z: 0.12,
        facingYaw: xPos < 0 ? 0.14 : xPos > 0 ? -0.14 : 0,
        scale: wMeta.defaultScale,
        emotion: "joy_happy",
        action: wMeta.defaultAction,
        isSpeaking: existingCount === 0,
      };
    }
    if (
      characterId === "wildlife_youth_rain" ||
      characterId === "wildlife_child_rain"
    ) {
      const xPos =
        existingCount === 0
          ? 0
          : characterId === "wildlife_youth_rain"
            ? -0.96
            : 0.96;
      return {
        id: createUid("act"),
        characterId,
        x: xPos,
        z: 0.14,
        facingYaw: xPos < 0 ? 0.16 : xPos > 0 ? -0.16 : 0,
        scale: wMeta.defaultScale,
        emotion: "sad",
        action: wMeta.defaultAction,
        isSpeaking: existingCount === 0,
      };
    }
    const side = existingCount % 2 === 0 ? -1 : 1;
    const xPos = existingCount === 0 ? (characterId === "wildlife_deer" ? -1.05 : 1.05) : side * 1.15;
    return {
      id: createUid("act"),
      characterId,
      x: xPos,
      z: 0.05,
      facingYaw: xPos < 0 ? 0.22 : -0.22,
      scale: wMeta.defaultScale,
      emotion: "joy_happy",
      action: wMeta.defaultAction,
      isSpeaking: existingCount === 0,
    };
  }
  if (isStory3DVehicleCharacterId(characterId)) {
    const vMeta = STORY3D_VEHICLE_CATALOG[characterId];
    const spread = ((existingCount % 4) - 1.5) * 1.15;
    return {
      id: createUid("act"),
      characterId,
      x: Math.max(-2.6, Math.min(2.6, spread)),
      z: existingCount % 2 === 0 ? 0.25 : -0.35,
      facingYaw: spread > 0 ? -0.32 : 0.32,
      scale: vMeta.defaultScale,
      emotion: "joy_happy",
      action: "wave",
      isSpeaking: existingCount === 0,
    };
  }
  const spread = ((existingCount % 5) - 2) * 0.95;
  return {
    id: createUid("act"),
    characterId,
    x: Math.max(-2.6, Math.min(2.6, spread)),
    z: existingCount % 2 === 0 ? 0.15 : -0.25,
    facingYaw: spread > 0 ? -0.25 : spread < 0 ? 0.25 : 0,
    scale:
      characterId === "cn_male_baby_8m" ||
      characterId === "cn_female_baby_8m" ||
      characterId === "kh_female_baby_8m" ||
      characterId === "kh_male_baby_8m" ||
      characterId === "jp_male_baby_8m" ||
      characterId === "jp_female_baby_8m" ||
      characterId === "kr_male_baby_8m" ||
      characterId === "kr_female_baby_8m" ||
      characterId === "in_male_baby_8m" ||
      characterId === "in_female_baby_8m" ||
      characterId === "th_male_baby_8m" ||
      characterId === "th_female_baby_8m" ||
      characterId === "vn_male_baby_8m" ||
      characterId === "vn_female_baby_8m" ||
      characterId === "ph_male_baby_8m" ||
      characterId === "ph_female_baby_8m" ||
      characterId === "my_male_baby_8m" ||
      characterId === "my_female_baby_8m" ||
      characterId === "en_male_baby_8m" ||
      characterId === "en_female_baby_8m" ||
      characterId === "fr_male_baby_8m" ||
      characterId === "fr_female_baby_8m" ||
      characterId === "ru_male_baby_8m" ||
      characterId === "ru_female_baby_8m" ||
      characterId === "us_male_baby_8m" ||
      characterId === "us_female_baby_8m" ||
      characterId === "mn_male_baby_8m" ||
      characterId === "mn_female_baby_8m"
        ? 0.76
        : characterId === "cn_male_boy_5y" ||
          characterId === "cn_female_girl_5y" ||
          characterId === "kh_female_girl_5y" ||
          characterId === "kh_male_boy_5y" ||
          characterId === "jp_male_boy_5y" ||
          characterId === "jp_female_girl_5y" ||
          characterId === "kr_male_boy_5y" ||
          characterId === "kr_female_girl_5y" ||
          characterId === "in_male_boy_5y" ||
          characterId === "in_female_girl_5y" ||
          characterId === "th_male_boy_5y" ||
          characterId === "th_female_girl_5y" ||
          characterId === "vn_male_boy_5y" ||
          characterId === "vn_female_girl_5y" ||
          characterId === "ph_male_boy_5y" ||
          characterId === "ph_female_girl_5y" ||
          characterId === "my_male_boy_5y" ||
          characterId === "my_female_girl_5y" ||
          characterId === "en_male_boy_5y" ||
          characterId === "en_female_girl_5y" ||
          characterId === "fr_male_boy_5y" ||
          characterId === "fr_female_girl_5y" ||
          characterId === "ru_male_boy_5y" ||
          characterId === "ru_female_girl_5y" ||
          characterId === "us_male_boy_5y" ||
          characterId === "us_female_girl_5y" ||
          characterId === "mn_male_boy_5y" ||
          characterId === "mn_female_girl_5y"
        ? 0.86
        : characterId === "cn_male_teen_14y" ||
          characterId === "cn_female_teen_14y" ||
          characterId === "kh_female_teen_14y" ||
          characterId === "kh_female_teen_15y" ||
          characterId === "kh_male_teen_14y" ||
          characterId === "kh_male_teen_15y" ||
          characterId === "jp_male_teen_14y" ||
          characterId === "jp_female_teen_14y" ||
          characterId === "kr_male_teen_14y" ||
          characterId === "kr_female_teen_14y" ||
          characterId === "in_male_teen_14y" ||
          characterId === "in_female_teen_14y" ||
          characterId === "th_male_teen_14y" ||
          characterId === "th_female_teen_14y" ||
          characterId === "vn_male_teen_14y" ||
          characterId === "vn_female_teen_14y" ||
          characterId === "ph_male_teen_14y" ||
          characterId === "ph_female_teen_14y" ||
          characterId === "my_male_teen_14y" ||
          characterId === "my_female_teen_14y" ||
          characterId === "en_male_teen_14y" ||
          characterId === "en_female_teen_14y" ||
          characterId === "fr_male_teen_14y" ||
          characterId === "fr_female_teen_14y" ||
          characterId === "ru_male_teen_14y" ||
          characterId === "ru_female_teen_14y" ||
          characterId === "us_male_teen_14y" ||
          characterId === "us_female_teen_14y" ||
          characterId === "mn_male_teen_14y" ||
          characterId === "mn_female_teen_14y"
        ? 0.94
        : characterId === "khmer_kid" ||
          characterId === "khmer_krama_boy" ||
          characterId === "chinese_kid" ||
          characterId === "japanese_kid" ||
          characterId === "indian_kid"
        ? 0.88
        : 1.0,
    emotion: "joy_happy",
    action: "wave",
    isSpeaking: existingCount === 0,
  };
}

export function computeStoryTotalDuration(scenes: readonly Story3DScene[]): number {
  return scenes.reduce((sum, s) => sum + Math.max(1, s.durationSec), 0);
}

export function resolveSceneAtTime(
  scenes: readonly Story3DScene[],
  timeSec: number
): { sceneIndex: number; scene: Story3DScene | null; localTimeSec: number; progress: number } {
  if (scenes.length === 0) {
    return { sceneIndex: -1, scene: null, localTimeSec: 0, progress: 0 };
  }
  const total = computeStoryTotalDuration(scenes);
  const clamped = Math.max(0, Math.min(total, timeSec));
  let cursor = 0;
  for (let i = 0; i < scenes.length; i += 1) {
    const dur = Math.max(1, scenes[i].durationSec);
    if (clamped < cursor + dur || i === scenes.length - 1) {
      const local = Math.max(0, Math.min(dur, clamped - cursor));
      return {
        sceneIndex: i,
        scene: scenes[i],
        localTimeSec: local,
        progress: dur > 0 ? local / dur : 0,
      };
    }
    cursor += dur;
  }
  const last = scenes[scenes.length - 1];
  return { sceneIndex: scenes.length - 1, scene: last, localTimeSec: last.durationSec, progress: 1 };
}

export function formatStoryTime(sec: number): string {
  const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
  const m = Math.floor(safe / 60);
  const s = Math.floor(safe % 60);
  const d = Math.floor((safe - Math.floor(safe)) * 10);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${d}`;
}

export interface Story3DCameraPose {
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

export function computeCameraPose(
  preset: Story3DCameraPreset,
  scene: Story3DScene,
  localTimeSec: number,
  progress: number
): Story3DCameraPose {
  const speaker =
    scene.actors.find((a) => a.isSpeaking) ??
    scene.actors[0] ??
    null;

  const isEagleLead = speaker?.characterId === "wildlife_eagle";
  const hasGroundPeers = scene.actors.some((a) => a.characterId !== "wildlife_eagle");
  const yLift = isEagleLead ? (hasGroundPeers ? 0.32 : 0.62) : 0;

  const framing = scene.cameraFraming ?? "auto";
  if (framing === "closeup_micro") {
    const tx = speaker ? speaker.x : 0;
    const tz = speaker ? speaker.z : 0;
    const drift = Math.sin(localTimeSec * 0.55) * 0.08;
    return {
      pos: [tx + drift, 1.32 + yLift, tz + (isEagleLead ? 3.2 : 2.05) - progress * 0.14],
      lookAt: [tx, 1.08 + yLift, tz],
      fov: 34,
    };
  }
  if (framing === "medium_gesture") {
    const tx = speaker ? speaker.x * 0.72 : 0;
    const tz = speaker ? speaker.z : 0;
    return {
      pos: [tx + Math.sin(localTimeSec * 0.4) * 0.18, 1.38 + yLift * 0.85, tz + (isEagleLead ? 4.35 : 3.15) - progress * 0.12],
      lookAt: [tx, 0.96 + yLift, tz],
      fov: isEagleLead ? 46 : 42,
    };
  }
  if (framing === "wide_stage") {
    return {
      pos: [Math.sin(localTimeSec * 0.25) * 0.35, 1.92 + yLift * 0.35, (isEagleLead && !hasGroundPeers ? 6.15 : 5.7) - progress * 0.24],
      lookAt: [0, 0.92 + yLift, -0.2],
      fov: isEagleLead && !hasGroundPeers ? 48 : 46,
    };
  }

  switch (preset) {
    case "closeup_speaker": {
      const tx = speaker ? speaker.x : 0;
      const tz = speaker ? speaker.z : 0;
      const drift = Math.sin(localTimeSec * 0.7) * 0.14;
      return {
        pos: [tx + drift, 1.38 + yLift * 0.8, tz + (isEagleLead ? 3.65 : 2.45) - progress * 0.18],
        lookAt: [tx, 1.05 + yLift, tz],
        fov: isEagleLead ? 44 : 38,
      };
    }
    case "two_shot": {
      const a0 = scene.actors[0];
      const a1 = scene.actors[1];
      const cx = a0 && a1 ? (a0.x + a1.x) * 0.5 : speaker ? speaker.x : 0;
      const cz = a0 && a1 ? (a0.z + a1.z) * 0.5 : 0;
      return {
        pos: [cx + Math.sin(localTimeSec * 0.45) * 0.25, 1.48 + yLift * 0.5, cz + 3.65],
        lookAt: [cx, 0.92 + yLift, cz],
        fov: 42,
      };
    }
    case "low_hero": {
      const tx = speaker ? speaker.x * 0.65 : 0;
      const tz = speaker ? speaker.z : 0;
      return {
        pos: [tx - 0.5 + progress * 0.9, 0.72, tz + (isEagleLead ? 4.65 : 3.85)],
        lookAt: [tx, 1.18 + yLift, tz],
        fov: isEagleLead ? 48 : 46,
      };
    }
    case "orbit_gentle": {
      const angle = (progress - 0.5) * 0.95;
      const radius = isEagleLead ? 5.35 : 4.9;
      return {
        pos: [Math.sin(angle) * radius, 1.75 + yLift * 0.4 + Math.sin(localTimeSec * 0.6) * 0.12, Math.cos(angle) * radius],
        lookAt: [0, 0.95 + yLift, 0],
        fov: 44,
      };
    }
    case "wide":
    default: {
      return {
        pos: [Math.sin(localTimeSec * 0.28) * 0.32, 1.85, 5.45 - progress * 0.28],
        lookAt: [0, 0.92, -0.15],
        fov: 45,
      };
    }
  }
}

export interface ComputedActorFrame {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pose: DollPose;
}

const ACTION_TO_GESTURE: Record<Story3DAction, DollGesture> = {
  idle: "walk",
  soar_glide: "wave",
  walk_drink: "bow",
  wave: "wave",
  talk: "wave",
  walk_center: "walk",
  bow: "bow",
  dance: "dance",
  cheer_hop: "cheer_hop",
  sit_rest: "wiggle",
  play_fight: "salute",
  stalk_hunt: "tiptoe",
  alert_flee: "cheer_hop",
  solo_roam_sit: "wiggle",
  slow_turn_glow: "tiptoe",
  nurture_care: "bow",
  kite_run: "cheer_hop",
  sampeah_rest: "bow",
  hug_knees_rain: "wiggle",
  turn_away: "tiptoe",
};

export function resolveEffectiveActorEmotion(
  actor: Story3DActor,
  localTimeSec: number,
  sceneDurationSec: number
): { emotion: DollEmotion; isFreezeBeat: boolean; stage: "lead_in" | "pause" | "target" } {
  const targetEmotion = normalizeDollEmotion(actor.emotion);
  const arc = actor.reactionArc ?? "none";
  if (arc === "none") {
    return {
      emotion: targetEmotion,
      isFreezeBeat:
        (targetEmotion === "surprised" || targetEmotion === "shocked") &&
        localTimeSec % 3.0 < 0.32,
      stage: "target",
    };
  }
  const safeDur = Math.max(1, sceneDurationSec);
  const progress = Math.max(0, Math.min(1, localTimeSec / safeDur));
  const startEmo: DollEmotion = actor.emotionStart
    ? normalizeDollEmotion(actor.emotionStart)
    : targetEmotion === "proud"
      ? "joy_happy"
      : "proud";

  if (progress < 0.36) {
    return { emotion: startEmo, isFreezeBeat: false, stage: "lead_in" };
  }
  if (arc === "brief_pause" && progress < 0.44) {
    return { emotion: startEmo, isFreezeBeat: true, stage: "pause" };
  }
  return {
    emotion: targetEmotion,
    isFreezeBeat:
      (targetEmotion === "surprised" || targetEmotion === "shocked") && progress < 0.56,
    stage: "target",
  };
}

export function computeActorPoseAtTime(
  actor: Story3DActor,
  localTimeSec: number,
  sceneDurationSec: number
): ComputedActorFrame {
  const safeDur = Math.max(1, sceneDurationSec);
  const progress = Math.max(0, Math.min(1, localTimeSec / safeDur));
  const arcResolved = resolveEffectiveActorEmotion(actor, localTimeSec, safeDur);
  const emotionMeta = DOLL_EMOTION_CATALOG[arcResolved.emotion];
  const baseState = createInitialDollState(1280, 720, {
    initialEmotion: arcResolved.emotion,
    initialGesture: ACTION_TO_GESTURE[actor.action],
    initialPhase: localTimeSec * 4.2 * emotionMeta.phaseSpeed + actor.x * 1.1,
  });

  baseState.emotion = arcResolved.emotion;
  baseState.facingAngle = actor.facingYaw;
  baseState.emotionFreezeTimer = arcResolved.isFreezeBeat ? 0.2 : 0;

  // Natural rhythmic eye blinking per actor
  const blinkCycle = (localTimeSec * emotionMeta.blinkRateMultiplier + Math.abs(actor.x) * 1.7) % 3.6;
  baseState.blinkDuration = blinkCycle > 3.44 ? 0.16 : 0;

  let x = actor.x;
  let y = 0;
  let z = actor.z;
  let yaw = actor.facingYaw;

  if (actor.isSpeaking) {
    baseState.behavior = "dialogue_speak";
    baseState.speechEnergy = computeSpeechEnvelope(localTimeSec, actor.x * 2.1 + actor.z);
  } else if (actor.action === "play_fight") {
    baseState.behavior = "play_fight";
  } else if (actor.action === "sit_rest") {
    baseState.behavior = "sit_on_button";
  } else if (actor.action === "walk_center") {
    baseState.behavior = "roam";
    baseState.gesture = "walk";
    z = actor.z - 0.65 + progress * 1.15;
    x = actor.x + Math.sin(progress * Math.PI) * (actor.x > 0 ? -0.35 : 0.35);
    y = Math.abs(Math.sin(baseState.phase * 1.2)) * 0.06;
  } else if (actor.action === "cheer_hop") {
    baseState.behavior = "celebrate";
    baseState.gesture = "cheer_hop";
    y = Math.abs(Math.sin(baseState.phase * 1.6)) * 0.28;
  } else if (actor.action === "talk") {
    baseState.behavior = "dialogue_speak";
    baseState.speechEnergy = computeSpeechEnvelope(localTimeSec, 0.7) * 0.75;
  } else if (actor.action === "idle") {
    baseState.behavior = "dialogue_listen";
  } else {
    baseState.behavior = "idle_gesture";
    baseState.gesture = ACTION_TO_GESTURE[actor.action];
  }

  if (actor.action === "turn_away") {
    yaw = actor.facingYaw + Math.sin(Math.min(1, progress * 2) * (Math.PI / 2)) * 1.15;
  }

  const pose = computeDollPose(baseState);
  return { x, y, z, yaw, pose };
}

export interface ExportPromptOptions {
  sceneIndex?: number;
  lockConsistency?: boolean;
  previousBackgroundId?: Story3DBackgroundId | null;
}

export function exportScenePrompt(scene: Story3DScene, options: ExportPromptOptions = {}): string {
  const sceneIndex = options.sceneIndex ?? 0;
  const lockConsistency = options.lockConsistency ?? true;
  const sameBgAsPrev =
    options.previousBackgroundId !== undefined &&
    options.previousBackgroundId !== null &&
    options.previousBackgroundId === scene.backgroundId;

  const bg = STORY3D_BACKGROUND_CATALOG[scene.backgroundId];
  const cam = STORY3D_CAMERA_CATALOG[scene.cameraPreset];
  const framingMeta = STORY3D_CAMERA_FRAMING_CATALOG[scene.cameraFraming ?? "auto"];

  const focusDofPart = describeFocusDofPromptEn(scene);
  const dialogueCamPart = describeDialogueCameraPromptEn(scene);
  const cameraPart = [
    framingMeta.promptPhraseEn
      ? `camera: ${framingMeta.promptPhraseEn} (${cam.id})`
      : `camera: ${cam.labelKm} (${cam.id})`,
    dialogueCamPart,
    focusDofPart,
  ]
    .filter(Boolean)
    .join(", ");

  const hasWildlife = scene.actors.some((a) => isStory3DWildlifeCharacterId(a.characterId));
  const castParts = scene.actors.map((actor) => {
    if (isStory3DVehicleCharacterId(actor.characterId)) {
      const vMeta = STORY3D_VEHICLE_CATALOG[actor.characterId];
      const actPhrase =
        actor.action === "idle" || actor.action === "wave"
          ? vMeta.promptActionEn
          : STORY3D_ACTION_CATALOG[actor.action].promptEn;
      const navPhrase = describeNavigationPromptEn(actor.navigation);
      const navSuffix = navPhrase ? `, ${navPhrase}` : "";
      return `${vMeta.promptSubjectEn}, ${actPhrase}${navSuffix}`;
    }
    if (isStory3DWildlifeCharacterId(actor.characterId)) {
      const wMeta = STORY3D_WILDLIFE_CATALOG[actor.characterId];
      const actPhrase =
        actor.action === wMeta.defaultAction
          ? wMeta.promptActionEn
          : STORY3D_ACTION_CATALOG[actor.action].promptEn;
      const navPhrase = describeNavigationPromptEn(actor.navigation);
      const navSuffix = navPhrase ? `, ${navPhrase}` : "";
      return `${wMeta.promptSubjectEn}, ${actPhrase}${navSuffix}`;
    }
    const charMeta = DOLL_CHARACTER_CATALOG[actor.characterId];
    const emoMeta = DOLL_EMOTION_CATALOG[actor.emotion];
    const actMeta = STORY3D_ACTION_CATALOG[actor.action];
    const cleanEmo = emoMeta.promptEn.replace(/^\[Subject\],\s*/i, "");
    const arc = actor.reactionArc ?? "none";
    const arcMeta = STORY3D_REACTION_ARC_CATALOG[arc];
    const startLabel = actor.emotionStart
      ? ` (from ${actor.emotionStart})`
      : "";
    const reactionPhrase = arcMeta.promptPhraseEn
      ? `${arcMeta.promptPhraseEn}${startLabel} ${cleanEmo}`
      : cleanEmo;
    const navPhrase = describeNavigationPromptEn(actor.navigation);
    const navSuffix = navPhrase ? `, ${navPhrase}` : "";
    const seatPhrase = describeSeatAssignmentPromptEn(actor.seatAssignment);
    const seatSuffix = seatPhrase ? `, ${seatPhrase}` : "";
    return `${charMeta.nameKm} (${actor.characterId}): ${actMeta.promptEn}, ${reactionPhrase}${navSuffix}${seatSuffix}`;
  });

  const dialoguePart = scene.subtitleText.trim()
    ? `Dialogue subtitle: "${scene.subtitleText.trim()}".`
    : "";

  const continuityPart =
    lockConsistency && sceneIndex > 0
      ? `continuity: keep exact same character ${hasWildlife ? "coat colors, proportions" : "outfit colors, face design"}, and ${sameBgAsPrev ? "identical scene lighting" : "consistent color grading"} from previous scene`
      : lockConsistency
      ? `continuity anchor: establish consistent ${hasWildlife ? "character proportions, coat textures" : "outfit colors, character design"}, and balanced lighting`
      : "";

  const leadActor = scene.actors.find((a) => a.isSpeaking) ?? scene.actors[0] ?? null;
  const emotionLocationPart =
    scene.useEmotionLocationPrompt && leadActor
      ? `location mood: ${DOLL_EMOTION_CATALOG[leadActor.emotion].locationPromptEn}.`
      : "";

  const settingPart =
    lockConsistency && sceneIndex > 0 && sameBgAsPrev
      ? "same location and lighting as previous scene"
      : bg.promptSettingEn;

  const lightingPart = (() => {
    if (!scene.lighting || !isCustomStageLighting(scene.lighting, scene.backgroundId)) return "";
    const l = normalizeStageLighting(scene.lighting, scene.backgroundId);
    const pieces: string[] = [];
    if (l.sunElevationDeg <= 20) pieces.push("low-angle horizon sunlight with long dramatic shadows");
    else if (l.sunElevationDeg >= 65) pieces.push("high overhead midday sunlight");
    if (l.warmth >= 0.35) pieces.push("warm golden color temperature");
    else if (l.warmth <= -0.35) pieces.push("cool moonlit blue-cyan color grading");
    if (l.fogDensity <= 0.018) pieces.push("crystal-clear crisp atmosphere");
    else if (l.fogDensity >= 0.07) pieces.push("dense layered atmospheric fog");
    else if (l.fogDensity >= 0.05) pieces.push("soft misty haze");
    return pieces.length > 0 ? `lighting: ${pieces.join(", ")}.` : "";
  })();

  const weatherPart = scene.weather ? describeWeatherPromptEn(scene.weather) : "";
  const weatherPipelinePart = scene.weather
    ? describeWeatherMoodPipelinePromptEn(scene.weather)
    : "";
  const hasConversationalActor = scene.actors.some(
    (a) =>
      !isStory3DWildlifeCharacterId(a.characterId) &&
      !isStory3DVehicleCharacterId(a.characterId) &&
      DOLL_EMOTION_CATALOG[normalizeDollEmotion(a.emotion)].group === "conversational"
  );
  const socialPart = scene.socialLife
    ? "living social choreography: characters naturally walk up to greet each other with sampeah and waves, take turns speaking and nodding while listening, glance curiously at passing cars, and stroll smoothly avoiding obstacles like real people."
    : "";
  const dialogueFlowPart =
    scene.socialLife || hasConversationalActor
      ? "endless dialogue craft: turn-taking loop ending lines with conversational hooks/questions instead of flat yes/no answers, organic micro-beats (subtle breath in, micro-nod, brief glance away while thinking), pacing shift alternating fast playful banter with slow recalling or reassuring storytelling."
      : "";

  const sceneHeader = hasWildlife
    ? `Pixar-style 3D animated wildlife scene, ${settingPart}, ${cameraPart}.`
    : `3D animated chibi Khmer scene, ${settingPart}, ${cameraPart}.`;

  const propsPart = describeScenePropsPromptEn(scene.props);

  const humanActors = scene.actors.filter(
    (a) =>
      !isStory3DWildlifeCharacterId(a.characterId) &&
      !isStory3DVehicleCharacterId(a.characterId)
  );
  const dialogueMicroCuePart = (() => {
    const hasExplicitOverride = humanActors.some((a) => Boolean(a.dialogueMicroCueOverride));
    if (!hasExplicitOverride && !scene.socialLife && !hasConversationalActor) return "";
    if (humanActors.length >= 2) {
      const sorted = [...humanActors].sort((a, b) => a.x - b.x);
      const actorA = sorted[0];
      const actorB = sorted[1];
      const brainA = buildDialogueMicroBrainForCharacter(actorA.characterId, "doll");
      const brainB = buildDialogueMicroBrainForCharacter(actorB.characterId, "doll");
      if (brainA && brainB) {
        const round = buildTwoCharacterDialogueRound(brainA, brainB, {
          roundId: sceneIndex + 1,
          speakerAOverride: actorA.dialogueMicroCueOverride,
          speakerBOverride: actorB.dialogueMicroCueOverride,
        });
        return describeDialogueRoundPromptEn(round);
      }
    }
    const singleActor = humanActors.find((a) => Boolean(a.dialogueMicroCueOverride)) ?? humanActors[0];
    if (singleActor) {
      const brain = buildDialogueMicroBrainForCharacter(singleActor.characterId, "doll");
      if (brain) {
        const eff = resolveEffectiveDialogueTurn(brain, singleActor.dialogueMicroCueOverride);
        return `dialogue micro-cues: ${describeDialogueMicroCuesPromptEn({
          character_id: "A",
          screen_side: "LEFT",
          role_profile: eff.role_profile,
          dialogue_action: eff.dialogue_action,
          micro_cues: eff.micro_cues,
        })}.`;
      }
    }
    return "";
  })();

  return [
    sceneHeader,
    emotionLocationPart,
    lightingPart,
    weatherPart,
    weatherPipelinePart,
    propsPart,
    socialPart,
    dialogueFlowPart,
    dialogueMicroCuePart,
    castParts.join(" | "),
    dialoguePart,
    continuityPart,
    lockConsistency && sceneIndex > 0
      ? "smooth natural motion, preserve visual consistency"
      : hasWildlife
      ? "soft subsurface fur and skin shading, golden volumetric morning haze, gentle water ripples, serene cinematic pacing"
      : "vibrant stylized PBR shading, smooth cinematic motion, crisp lighting",
  ]
    .filter(Boolean)
    .join(" ");
}

export function exportAllScenesPrompts(project: Story3DProject): string {
  const lock = project.lockConsistency ?? true;
  return project.scenes
    .map((sc, idx) => {
      const prevBg = idx > 0 ? project.scenes[idx - 1].backgroundId : null;
      return `[Scene ${idx + 1}: ${sc.titleKm} · ${sc.durationSec}s]\n${exportScenePrompt(sc, {
        sceneIndex: idx,
        lockConsistency: lock,
        previousBackgroundId: prevBg,
      })}`;
    })
    .join("\n\n");
}

export function serializeStory3DProject(project: Story3DProject): string {
  return JSON.stringify({ ...project, updatedAt: new Date().toISOString() }, null, 2);
}

function normalizeActorDialogueMicroOverride(
  raw: unknown
): ActorDialogueMicroOverride | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  const out: ActorDialogueMicroOverride = {};
  if (
    typeof obj.role_profile === "string" &&
    AGE_CULTURE_ORDER.includes(obj.role_profile as AgeCultureProfileEnum)
  ) {
    out.role_profile = obj.role_profile as AgeCultureProfileEnum;
  }
  if (
    typeof obj.dialogue_action === "string" &&
    DIALOGUE_ACTION_ORDER.includes(obj.dialogue_action as DialogueActionEnum)
  ) {
    out.dialogue_action = obj.dialogue_action as DialogueActionEnum;
  }
  if (obj.micro_cues && typeof obj.micro_cues === "object") {
    const mc = obj.micro_cues as Record<string, unknown>;
    const cues: NonNullable<ActorDialogueMicroOverride["micro_cues"]> = {};
    if (typeof mc.eye_line === "string" && EYE_LINE_ACTION_ORDER.includes(mc.eye_line as EyeLineActionEnum)) {
      cues.eye_line = mc.eye_line as EyeLineActionEnum;
    }
    if (typeof mc.facial_action === "string" && FACIAL_ACTION_ORDER.includes(mc.facial_action as FacialActionEnum)) {
      cues.facial_action = mc.facial_action as FacialActionEnum;
    }
    if (typeof mc.breathing === "string" && BREATHING_ACTION_ORDER.includes(mc.breathing as BreathingActionEnum)) {
      cues.breathing = mc.breathing as BreathingActionEnum;
    }
    if (typeof mc.head_motion === "string" && HEAD_MOTION_ORDER.includes(mc.head_motion as HeadMotionEnum)) {
      cues.head_motion = mc.head_motion as HeadMotionEnum;
    }
    if (typeof mc.hand_gesture === "string" && HAND_GESTURE_ORDER.includes(mc.hand_gesture as HandGestureEnum)) {
      cues.hand_gesture = mc.hand_gesture as HandGestureEnum;
    }
    if (typeof mc.posture === "string" && POSTURE_ACTION_ORDER.includes(mc.posture as PostureActionEnum)) {
      cues.posture = mc.posture as PostureActionEnum;
    }
    if (typeof mc.everyday_action === "string" && EVERYDAY_ACTION_ORDER.includes(mc.everyday_action as EverydayActionEnum)) {
      cues.everyday_action = mc.everyday_action as EverydayActionEnum;
    }
    if (Object.keys(cues).length > 0) {
      out.micro_cues = cues;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function parseStory3DProject(raw: string): Story3DProject | null {
  try {
    const data = JSON.parse(raw) as Partial<Story3DProject>;
    if (!data || !Array.isArray(data.scenes) || data.scenes.length === 0) return null;
    const validScenes: Story3DScene[] = [];
    for (const sc of data.scenes) {
      if (!sc || typeof sc !== "object") continue;
      const bgId: Story3DBackgroundId =
        sc.backgroundId && sc.backgroundId in STORY3D_BACKGROUND_CATALOG
          ? sc.backgroundId
          : "angkor_courtyard";
      const camId: Story3DCameraPreset =
        sc.cameraPreset && sc.cameraPreset in STORY3D_CAMERA_CATALOG
          ? sc.cameraPreset
          : "wide";
      const actors: Story3DActor[] = Array.isArray(sc.actors)
        ? sc.actors
            .filter((a) => a && typeof a === "object" && typeof a.characterId === "string" && isValidStory3DCharacterId(a.characterId))
            .map((a, idx) => ({
              id: typeof a.id === "string" && a.id ? a.id : createUid(`act${idx}`),
              characterId: a.characterId,
              x: typeof a.x === "number" && Number.isFinite(a.x) ? Math.max(-3.2, Math.min(3.2, a.x)) : 0,
              z: typeof a.z === "number" && Number.isFinite(a.z) ? Math.max(-1.6, Math.min(1.6, a.z)) : 0,
              facingYaw: typeof a.facingYaw === "number" && Number.isFinite(a.facingYaw) ? a.facingYaw : 0,
              scale: typeof a.scale === "number" && Number.isFinite(a.scale) ? Math.max(0.65, Math.min(1.4, a.scale)) : 1,
              emotion: isValidDollEmotion(a.emotion)
                ? normalizeDollEmotion(a.emotion)
                : "joy_happy",
              action: a.action && a.action in STORY3D_ACTION_CATALOG ? a.action : "idle",
              isSpeaking: Boolean(a.isSpeaking),
              reactionArc:
                a.reactionArc && a.reactionArc in STORY3D_REACTION_ARC_CATALOG
                  ? a.reactionArc
                  : "none",
              emotionStart: isValidDollEmotion(a.emotionStart)
                ? normalizeDollEmotion(a.emotionStart)
                : undefined,
              navigation: isActorNavigationActive(a.navigation)
                ? normalizeActorNavigation(a.navigation)
                : undefined,
              dialogueMicroCueOverride: normalizeActorDialogueMicroOverride(
                a.dialogueMicroCueOverride
              ),
              ...(a.locked === true ? { locked: true } : {}),
            }))
        : [];
      validScenes.push({
        id: typeof sc.id === "string" && sc.id ? sc.id : createUid("scene"),
        titleKm: typeof sc.titleKm === "string" && sc.titleKm.trim() ? sc.titleKm.trim() : "ឈុតថ្មី",
        durationSec:
          typeof sc.durationSec === "number" && Number.isFinite(sc.durationSec)
            ? Math.max(1, Math.min(30, sc.durationSec))
            : 5,
        backgroundId: bgId,
        cameraPreset: camId,
        cameraFraming:
          sc.cameraFraming && sc.cameraFraming in STORY3D_CAMERA_FRAMING_CATALOG
            ? sc.cameraFraming
            : "auto",
        subtitleText: typeof sc.subtitleText === "string" ? sc.subtitleText : "",
        bgm: sc.bgm ? normalizeSceneAudio(sc.bgm) : undefined,
        dialogueVoiceId:
          typeof sc.dialogueVoiceId === "string" && sc.dialogueVoiceId.trim()
            ? sc.dialogueVoiceId.trim()
            : undefined,
        dialogueVolume:
          typeof sc.dialogueVolume === "number" && Number.isFinite(sc.dialogueVolume)
            ? Math.max(0, Math.min(1, Number(sc.dialogueVolume.toFixed(2))))
            : undefined,
        autoDuckBgm: typeof sc.autoDuckBgm === "boolean" ? sc.autoDuckBgm : undefined,
        useEmotionLocationPrompt:
          typeof sc.useEmotionLocationPrompt === "boolean" ? sc.useEmotionLocationPrompt : undefined,
        useEmotionLighting:
          typeof sc.useEmotionLighting === "boolean" ? sc.useEmotionLighting : undefined,
        lighting:
          sc.lighting && typeof sc.lighting === "object"
            ? normalizeStageLighting(sc.lighting, bgId)
            : undefined,
        weather:
          sc.weather && typeof sc.weather === "object"
            ? normalizeStageWeather(sc.weather)
            : undefined,
        socialLife: typeof sc.socialLife === "boolean" ? sc.socialLife : undefined,
        autoLife: typeof sc.autoLife === "boolean" ? sc.autoLife : undefined,
        cameraFocus:
          sc.cameraFocus !== undefined ? normalizeCameraFocusTarget(sc.cameraFocus) : undefined,
        dof: sc.dof && typeof sc.dof === "object" ? normalizeDofSettings(sc.dof) : undefined,
        orbitSettings:
          sc.orbitSettings && typeof sc.orbitSettings === "object"
            ? normalizeOrbitSettings(sc.orbitSettings)
            : undefined,
        dialogueCamera:
          sc.dialogueCamera && typeof sc.dialogueCamera === "object"
            ? normalizeDialogueCameraSettings(sc.dialogueCamera)
            : undefined,
        props: Array.isArray(sc.props) ? normalizeStory3DSceneProps(sc.props) : undefined,
        actors,
      });
    }
    if (validScenes.length === 0) return null;
    return {
      version: 1,
      titleKm: typeof data.titleKm === "string" && data.titleKm.trim() ? data.titleKm.trim() : "រឿង 3D ថ្មី",
      scenes: validScenes,
      updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : new Date().toISOString(),
      lockConsistency: typeof data.lockConsistency === "boolean" ? data.lockConsistency : true,
    };
  } catch {
    return null;
  }
}

export function loadSavedStory3DProject(): Story3DProject {
  if (typeof window === "undefined") return createDefaultStory3DProject();
  try {
    const raw = window.localStorage.getItem(STORY3D_STORAGE_KEY);
    if (!raw) return createDefaultStory3DProject();
    return parseStory3DProject(raw) ?? createDefaultStory3DProject();
  } catch {
    return createDefaultStory3DProject();
  }
}

export function saveStory3DProject(project: Story3DProject): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORY3D_STORAGE_KEY, serializeStory3DProject(project));
  } catch {
    // Ignore storage quota errors
  }
}

export type Story3DTemplateId =
  | "village_krama"
  | "hanuman_temple"
  | "lotus_comedy"
  | "wildlife_dawn_drink"
  | "eagle_mountain_soar"
  | "cub_monkey_play"
  | "predator_hunt_stare"
  | "muntjac_rabbit_flee"
  | "wolf_bear_solo"
  | "owl_snake_glow"
  | "parent_baby_love"
  | "khmer_kite_joy"
  | "khmer_girl_grandma_sampeah"
  | "youth_child_rain_watch"
  | "forest_mountain_breeze"
  | "rainy_temple_village"
  | "chinese_market_village"
  | "khmer_market_village"
  | "korean_market_village"
  | "european_market_village"
  | "asian_market_village"
  | "highrise_market_village";

export interface Story3DTemplateMeta {
  id: Story3DTemplateId;
  titleKm: string;
  descKm: string;
  accentSwatch: string;
}

export const STORY3D_TEMPLATES: readonly Story3DTemplateMeta[] = [
  {
    id: "highrise_market_village",
    titleKm: "អាគារខ្ពស់ ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
    descKm: "3 ឈុត · អាគារខ្ពស់ៗ ផ្លូវរថយន្ត ហាងកាហ្វេ ហាងបាយ & ផ្សារក្រុងទំនើប",
    accentSwatch: "#38bdf8",
  },
  {
    id: "asian_market_village",
    titleKm: "ផ្ទះអាស៊ី ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
    descKm: "3 ឈុត · ផ្ទះបុរាណអាស៊ី ប្រឡាយផ្កាឈូក ហាងកាហ្វេ ហាងបាយ & ផ្សារគោម",
    accentSwatch: "#0d9488",
  },
  {
    id: "european_market_village",
    titleKm: "ផ្ទះអ៊ឺរ៉ុប ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
    descKm: "3 ឈុត · ទីលានផ្ទះអ៊ឺរ៉ុប ប្រភពទឹក ហាងកាហ្វេ ហាងបាយ & ផ្សារលក់ដូរ",
    accentSwatch: "#0284c7",
  },
  {
    id: "korean_market_village",
    titleKm: "ផ្ទះកូរ៉េ ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
    descKm: "3 ឈុត · ផ្ទះហាណុក ហាងកាហ្វេ ហាងលក់បាយ ផ្សារ & ផ្កាសាគូរ៉ា",
    accentSwatch: "#ec4899",
  },
  {
    id: "khmer_market_village",
    titleKm: "ផ្ទះខ្មែរ ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
    descKm: "3 ឈុត · ផ្ទះឈើខ្មែរ ហាងកាហ្វេ ហាងលក់បាយ ផ្សារលក់ដូរ & អ្នកភូមិរស់រវើក",
    accentSwatch: "#f59e0b",
  },
  {
    id: "chinese_market_village",
    titleKm: "ផ្ទះចិន ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
    descKm: "3 ឈុត · ផ្ទះបែបចិន ហាងកាហ្វេ ហាងលក់បាយ ផ្សារលក់ដូរ & មនុស្សរស់រវើក",
    accentSwatch: "#ef4444",
  },
  {
    id: "rainy_temple_village",
    titleKm: "ផ្ទះបុរាណ ប្រាសាទ ខ្យល់ & ភ្លៀង",
    descKm: "3 ឈុត · ផ្ទះឈើបុរាណ ប្រាសាទ ផ្លូវលំ ទឹកភ្លៀង & ខ្យល់បក់",
    accentSwatch: "#60a5fa",
  },
  {
    id: "forest_mountain_breeze",
    titleKm: "ភ្នំ & ដើមឈើបក់រវិច (Pixar 3D)",
    descKm: "3 ឈុត · ភ្នំអ័ព្ទរសាត់ ដើមឈើបក់ ស្លឹកជ្រុះ & កាំរស្មីថ្ងៃ",
    accentSwatch: "#22c55e",
  },
  {
    id: "youth_child_rain_watch",
    titleKm: "យុវជន & កុមារ អង្គុយអោបជង្គង់មើលភ្លៀង",
    descKm: "3 ឈុត · Pixar 3D · ភ្លៀងធ្លាក់ រលកទឹក & ទូកក្រដាស",
    accentSwatch: "#38bdf8",
  },
  {
    id: "khmer_girl_grandma_sampeah",
    titleKm: "ក្មេងស្រីខ្មែរ & យាយ-ចៅ អង្គុយសំពះ",
    descKm: "3 ឈុត · Pixar 3D · អង្គុយបត់ជើង សំពះគួរសម ផ្តល់ពរ & សម្រាក",
    accentSwatch: "#ec4899",
  },
  {
    id: "khmer_kite_joy",
    titleKm: "ក្មេងប្រុសក្រមារត់លេងខ្លែង",
    descKm: "3 ឈុត · Pixar 3D · ពាក់ក្រមាខ្មែរ រត់បង្ហោះខ្លែង ញញឹមរីករាយ",
    accentSwatch: "#ef4444",
  },
  {
    id: "parent_baby_love",
    titleKm: "មេបក្សីបញ្ចុកកូន & មេដំរីអង្អែលកូន",
    descKm: "3 ឈុត · Pixar 3D · ក្ដីស្រឡាញ់កក់ក្ដៅ បញ្ចុកចំណី & អង្អែលកូន",
    accentSwatch: "#38bdf8",
  },
  {
    id: "owl_snake_glow",
    titleKm: "ទីទុយ & ពស់ ងាកក្បាលយឺតៗ ភ្នែកភ្លឺ",
    descKm: "3 ឈុត · Pixar 3D · ងាកក្បាលយឺតៗ ភ្នែកមាស & បៃតងភ្លឺច្បាស់",
    accentSwatch: "#22c55e",
  },
  {
    id: "wolf_bear_solo",
    titleKm: "ឆ្កែចចក & ខ្លាឃ្មុំ អង្គុយដើរតែម្នាក់ឯង",
    descKm: "3 ឈុត · Pixar 3D · ដើរស្ងប់ស្ងាត់ អង្គុយតែម្នាក់ឯង & ស្រមៃក្រោមពន្លឺចន្ទ",
    accentSwatch: "#64748b",
  },
  {
    id: "muntjac_rabbit_flee",
    titleKm: "ឈ្លូស & ទន្សាយព្រៃ ផ្ទៀងត្រចៀករត់គេច",
    descKm: "3 ឈុត · Pixar 3D · ផ្ទៀងត្រចៀក ភ្ញាក់ & លោតរត់គេច",
    accentSwatch: "#c2410c",
  },
  {
    id: "predator_hunt_stare",
    titleKm: "ខ្លាធំ & ក្រពើ ត្រៀមបរបាញ់",
    descKm: "3 ឈុត · Pixar 3D · ក្រាបបរបាញ់ & សម្លឹងមុខច្បាស់",
    accentSwatch: "#ea580c",
  },
  {
    id: "cub_monkey_play",
    titleKm: "កូនខ្លា & កូនស្វា លេងប្រឡែងគ្នា",
    descKm: "3 ឈុត · Pixar 3D · លោតប្រឡែងគ្នាលើទឹកជ្រោះ & វាលស្មៅ",
    accentSwatch: "#f97316",
  },
  {
    id: "eagle_mountain_soar",
    titleKm: "ឥន្ទ្រី 3D ត្រដាងស្លាបហោះលើភ្នំ",
    descKm: "3 ឈុត · Pixar 3D · ហោះសំកាំងលើបឹងអ័ព្ទ & ទឹកជ្រោះ",
    accentSwatch: "#f59e0b",
  },
  {
    id: "wildlife_dawn_drink",
    titleKm: "ក្តាន់ និងដំរី ផឹកទឹកព្រឹកព្រលឹម",
    descKm: "3 ឈុត · Pixar 3D · បឹងអ័ព្ទពន្លឺមាស & រលកទឹក",
    accentSwatch: "#d99b52",
  },
  {
    id: "village_krama",
    titleKm: "រឿងខ្លីក្រមាភូមិខ្មែរ",
    descKm: "4 ឈុត · អង្គរ ស្រះផ្កាឈូក ព្រះរាជវាំង ព្រៃឫស្សី",
    accentSwatch: "#f59e0b",
  },
  {
    id: "hanuman_temple",
    titleKm: "ហនុមានការពារប្រាសាទ",
    descKm: "3 ឈុត · សកម្មភាពវីរបុរសនៅវាលស្រែ & អង្គរ",
    accentSwatch: "#ef4444",
  },
  {
    id: "lotus_comedy",
    titleKm: "រាត្រីកំប្លែងស្រះផ្កាឈូក",
    descKm: "3 ឈុត · លោកតា លោកយាយ & ក្មេងៗសើចសប្បាយ",
    accentSwatch: "#06b6d4",
  },
] as const;

export function createStory3DFromTemplate(templateId: Story3DTemplateId): Story3DProject {
  if (templateId === "highrise_market_village") {
    return {
      version: 1,
      titleKm: "អាគារខ្ពស់ ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "hrmv-1",
          titleKm: "ទីលានអាគារខ្ពស់ & ផ្សារក្រុងទំនើប",
          durationSec: 7.5,
          backgroundId: "highrise_market_street",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "សូមស្វាគមន៍មកកាន់ទីលានផ្សារក្រុងទំនើប! ព័ទ្ធជុំវិញដោយអាគារខ្ពស់ៗភ្លើងភ្លឺច្បាស់ រថយន្តរត់កាត់ ហាងកាហ្វេ ហាងលក់បាយ និងស្តង់ផ្សារដ៏រស់រវើក។",
          bgm: { trackId: "hero_drums", volume: 0.44, ambienceVolume: 0.46, fadeInSec: 0.6, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: 26,
            sunElevationDeg: 24,
            sunIntensity: 1.24,
            fogDensity: 0.02,
            rimIntensity: 1.48,
            warmth: 0.22,
          },
          actors: [
            {
              id: "hrmv-1a",
              characterId: "khmer_woman",
              x: -1.16,
              z: 0.35,
              facingYaw: 0.34,
              scale: 1.0,
              emotion: "joy_happy",
              action: "wave",
              isSpeaking: true,
            },
            {
              id: "hrmv-1b",
              characterId: "khmer_man",
              x: 0.14,
              z: -0.08,
              facingYaw: -0.1,
              scale: 1.0,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: false,
            },
            {
              id: "hrmv-1c",
              characterId: "khmer_kid",
              x: 1.26,
              z: 0.42,
              facingYaw: -0.4,
              scale: 0.88,
              emotion: "surprised",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "hrmv-2",
          titleKm: "ហាងកាហ្វេកញ្ចក់ & ហាងបាយទំនើប",
          durationSec: 7.0,
          backgroundId: "highrise_market_street",
          cameraPreset: "orbit_gentle",
          cameraFraming: "medium_gesture",
          socialLife: true,
          subtitleText: "តោះចូលសម្រាកពិសាកាហ្វេអេស្ព្រេសសូ និងបាយក្តៅៗ! មេឆុងកាហ្វេ និងមេចុងភៅកំពុងបម្រើភ្ញៀវយ៉ាងរហ័សរហួន។",
          bgm: { trackId: "village_breeze", volume: 0.46, ambienceVolume: 0.44, fadeInSec: 0.5, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: -24,
            sunElevationDeg: 22,
            sunIntensity: 1.2,
            fogDensity: 0.018,
            rimIntensity: 1.52,
            warmth: 0.34,
          },
          actors: [
            {
              id: "hrmv-2a",
              characterId: "khmer_woman",
              x: -0.94,
              z: 0.24,
              facingYaw: 0.44,
              scale: 1.0,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: true,
            },
            {
              id: "hrmv-2b",
              characterId: "khmer_elder",
              x: 0.94,
              z: 0.18,
              facingYaw: -0.44,
              scale: 0.98,
              emotion: "proud",
              action: "wave",
              isSpeaking: false,
            },
            {
              id: "hrmv-2c",
              characterId: "khmer_man",
              x: 0.0,
              z: 0.56,
              facingYaw: 0.0,
              scale: 1.0,
              emotion: "joy_happy",
              action: "bow",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "hrmv-3",
          titleKm: "រាត្រីទីក្រុងភ្លើងណេអុង & ផ្សាររាត្រី",
          durationSec: 7.0,
          backgroundId: "highrise_market_street",
          cameraPreset: "low_hero",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "ភ្លើងពណ៌លើកំពូលអាគារខ្ពស់ៗបញ្ចាំងចុះមកផ្សាររាត្រី។ អ្នកដើរផ្សារ និងរថយន្តធ្វើដំណើរយ៉ាងមមាញឹកពេញក្រុង!",
          bgm: { trackId: "hero_drums", volume: 0.46, ambienceVolume: 0.46, fadeInSec: 0.5, fadeOutSec: 0.9, muted: false },
          lighting: {
            sunAzimuthDeg: -38,
            sunElevationDeg: 14,
            sunIntensity: 1.08,
            fogDensity: 0.022,
            rimIntensity: 1.65,
            warmth: 0.18,
          },
          actors: [
            {
              id: "hrmv-3a",
              characterId: "khmer_man",
              x: -0.92,
              z: 0.28,
              facingYaw: 0.28,
              scale: 1.0,
              emotion: "joy_happy",
              action: "wave",
              isSpeaking: true,
            },
            {
              id: "hrmv-3b",
              characterId: "khmer_kid",
              x: 0.04,
              z: 0.48,
              facingYaw: 0.0,
              scale: 0.88,
              emotion: "joy_happy",
              action: "dance",
              isSpeaking: false,
            },
            {
              id: "hrmv-3c",
              characterId: "khmer_elder",
              x: 1.08,
              z: 0.22,
              facingYaw: -0.34,
              scale: 0.98,
              emotion: "proud",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "asian_market_village") {
    return {
      version: 1,
      titleKm: "ផ្ទះអាស៊ី ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "asmv-1",
          titleKm: "ផ្ទះបុរាណអាស៊ី & ប្រឡាយផ្កាឈូកកណ្តាលផ្សារ",
          durationSec: 7.5,
          backgroundId: "asian_market_street",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "សូមស្វាគមន៍មកកាន់ផ្សារភូមិបែបអាស៊ី! មានផ្ទះបុរាណលាបពណ៌មាស បៃតង ប្រឡាយផ្កាឈូក ហាងកាហ្វេ ហាងលក់បាយ និងផ្សារគោមសូត្រយ៉ាងរស់រវើក។",
          bgm: { trackId: "village_breeze", volume: 0.46, ambienceVolume: 0.44, fadeInSec: 0.6, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: 28,
            sunElevationDeg: 26,
            sunIntensity: 1.24,
            fogDensity: 0.022,
            rimIntensity: 1.35,
            warmth: 0.42,
          },
          actors: [
            {
              id: "asmv-1a",
              characterId: "khmer_woman",
              x: -1.16,
              z: 0.35,
              facingYaw: 0.34,
              scale: 1.0,
              emotion: "joy_happy",
              action: "wave",
              isSpeaking: true,
            },
            {
              id: "asmv-1b",
              characterId: "khmer_man",
              x: 0.14,
              z: -0.08,
              facingYaw: -0.1,
              scale: 1.0,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: false,
            },
            {
              id: "asmv-1c",
              characterId: "khmer_kid",
              x: 1.26,
              z: 0.42,
              facingYaw: -0.4,
              scale: 0.88,
              emotion: "surprised",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "asmv-2",
          titleKm: "ហាងកាហ្វេ & ហាងបាយអាស៊ីមានចំហាយក្តៅៗ",
          durationSec: 7.0,
          backgroundId: "asian_market_street",
          cameraPreset: "orbit_gentle",
          cameraFraming: "medium_gesture",
          socialLife: true,
          subtitleText: "តោះចូលពិសាកាហ្វេតម្រក់ក្តៅៗ និងបាយឆាស៊ុបអាស៊ី! អ្នកលក់ និងមេចុងភៅកំពុងរៀបចំយ៉ាងកក់ក្តៅក្រោមគោមសូត្រ។",
          bgm: { trackId: "lotus_calm", volume: 0.46, ambienceVolume: 0.44, fadeInSec: 0.5, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: -26,
            sunElevationDeg: 22,
            sunIntensity: 1.2,
            fogDensity: 0.02,
            rimIntensity: 1.4,
            warmth: 0.48,
          },
          actors: [
            {
              id: "asmv-2a",
              characterId: "khmer_woman",
              x: -0.94,
              z: 0.24,
              facingYaw: 0.44,
              scale: 1.0,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: true,
            },
            {
              id: "asmv-2b",
              characterId: "khmer_elder",
              x: 0.94,
              z: 0.18,
              facingYaw: -0.44,
              scale: 0.98,
              emotion: "proud",
              action: "wave",
              isSpeaking: false,
            },
            {
              id: "asmv-2c",
              characterId: "khmer_man",
              x: 0.0,
              z: 0.56,
              facingYaw: 0.0,
              scale: 1.0,
              emotion: "joy_happy",
              action: "bow",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "asmv-3",
          titleKm: "ផ្សារគោមសូត្រ & រាត្រីអំពិលអំពែកមាស",
          durationSec: 7.0,
          backgroundId: "asian_market_street",
          cameraPreset: "low_hero",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "ពន្លឺគោមសូត្របញ្ចាំងលើប្រឡាយផ្កាឈូក និងដើមឫស្សីបក់រវិច។ អំពិលអំពែកហោះហើរជុំវិញផ្សារអាស៊ីយ៉ាងស្រស់ស្អាត!",
          bgm: { trackId: "village_breeze", volume: 0.48, ambienceVolume: 0.46, fadeInSec: 0.5, fadeOutSec: 0.9, muted: false },
          lighting: {
            sunAzimuthDeg: -38,
            sunElevationDeg: 16,
            sunIntensity: 1.12,
            fogDensity: 0.024,
            rimIntensity: 1.5,
            warmth: 0.56,
          },
          actors: [
            {
              id: "asmv-3a",
              characterId: "khmer_man",
              x: -0.92,
              z: 0.28,
              facingYaw: 0.28,
              scale: 1.0,
              emotion: "joy_happy",
              action: "wave",
              isSpeaking: true,
            },
            {
              id: "asmv-3b",
              characterId: "khmer_kid",
              x: 0.04,
              z: 0.48,
              facingYaw: 0.0,
              scale: 0.88,
              emotion: "joy_happy",
              action: "dance",
              isSpeaking: false,
            },
            {
              id: "asmv-3c",
              characterId: "khmer_elder",
              x: 1.08,
              z: 0.22,
              facingYaw: -0.34,
              scale: 0.98,
              emotion: "proud",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "european_market_village") {
    return {
      version: 1,
      titleKm: "ផ្ទះអ៊ឺរ៉ុប ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "eumv-1",
          titleKm: "ទីលានផ្ទះអ៊ឺរ៉ុប & ប្រភពទឹកកណ្តាលផ្សារ",
          durationSec: 7.5,
          backgroundId: "european_market_street",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "សូមស្វាគមន៍មកកាន់ទីលានភូមិបែបអ៊ឺរ៉ុប! មានផ្ទះប៉មនាឡិកា ប្រភពទឹក ហាងកាហ្វេ ហាងលក់បាយ និងផ្សារផ្កាយ៉ាងរស់រវើក។",
          bgm: { trackId: "village_breeze", volume: 0.46, ambienceVolume: 0.44, fadeInSec: 0.6, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: 32,
            sunElevationDeg: 28,
            sunIntensity: 1.24,
            fogDensity: 0.02,
            rimIntensity: 1.32,
            warmth: 0.36,
          },
          actors: [
            {
              id: "eumv-1a",
              characterId: "khmer_woman",
              x: -1.16,
              z: 0.35,
              facingYaw: 0.34,
              scale: 1.0,
              emotion: "joy_happy",
              action: "wave",
              isSpeaking: true,
            },
            {
              id: "eumv-1b",
              characterId: "khmer_man",
              x: 0.14,
              z: -0.08,
              facingYaw: -0.1,
              scale: 1.0,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: false,
            },
            {
              id: "eumv-1c",
              characterId: "khmer_kid",
              x: 1.26,
              z: 0.42,
              facingYaw: -0.4,
              scale: 0.88,
              emotion: "surprised",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "eumv-2",
          titleKm: "ហាងកាហ្វេចិញ្ចើមផ្លូវ & ហាងបាយប៊ីស្ត្រូ",
          durationSec: 7.0,
          backgroundId: "european_market_street",
          cameraPreset: "orbit_gentle",
          cameraFraming: "medium_gesture",
          socialLife: true,
          subtitleText: "តោះចូលញ៉ាំកាហ្វេអេស្ព្រេសសូ និងបាយស៊ុបក្តៅៗ! មេចុងភៅ និងអ្នកលក់កំពុងរាក់ទាក់យ៉ាងរីករាយ។",
          bgm: { trackId: "lotus_calm", volume: 0.46, ambienceVolume: 0.44, fadeInSec: 0.5, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: -24,
            sunElevationDeg: 24,
            sunIntensity: 1.22,
            fogDensity: 0.018,
            rimIntensity: 1.38,
            warmth: 0.46,
          },
          actors: [
            {
              id: "eumv-2a",
              characterId: "khmer_woman",
              x: -0.94,
              z: 0.24,
              facingYaw: 0.44,
              scale: 1.0,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: true,
            },
            {
              id: "eumv-2b",
              characterId: "khmer_elder",
              x: 0.94,
              z: 0.18,
              facingYaw: -0.44,
              scale: 0.98,
              emotion: "proud",
              action: "wave",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "eumv-3",
          titleKm: "ផ្សារលក់ដូរ & ភ្លើងរាត្រីទីលានអ៊ឺរ៉ុប",
          durationSec: 7.0,
          backgroundId: "european_market_street",
          cameraPreset: "low_hero",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "ភ្លើងតុបតែងបញ្ចាំងពន្លឺមាសលើផ្លូវថ្ម និងអ្នកភូមិដើរលក់ដូរយ៉ាងកក់ក្តៅពេញឆាក។",
          bgm: { trackId: "village_breeze", volume: 0.44, ambienceVolume: 0.44, fadeInSec: 0.6, fadeOutSec: 1.0, muted: false },
          lighting: {
            sunAzimuthDeg: 22,
            sunElevationDeg: 20,
            sunIntensity: 1.16,
            fogDensity: 0.024,
            rimIntensity: 1.46,
            warmth: 0.52,
          },
          actors: [
            {
              id: "eumv-3a",
              characterId: "khmer_kid",
              x: -0.68,
              z: 0.34,
              facingYaw: 0.24,
              scale: 0.9,
              emotion: "joy_happy",
              action: "dance",
              isSpeaking: false,
            },
            {
              id: "eumv-3b",
              characterId: "khmer_man",
              x: 0.68,
              z: 0.22,
              facingYaw: -0.24,
              scale: 1.0,
              emotion: "proud",
              action: "bow",
              isSpeaking: true,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "korean_market_village") {
    return {
      version: 1,
      titleKm: "ផ្ទះកូរ៉េ ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "krmv-1",
          titleKm: "ភូមិផ្ទះកូរ៉េ (Hanok) & ផ្សារផ្កាសាគូរ៉ា",
          durationSec: 7.5,
          backgroundId: "korean_market_street",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "សូមស្វាគមន៍មកកាន់ភូមិផ្ទះបែបកូរ៉េ! មានទាំងហាងកាហ្វេក្លិនឈ្ងុយ ហាងលក់បាយក្តៅៗ និងផ្សារលក់ដូរក្រោមផ្កាសាគូរ៉ា។",
          bgm: { trackId: "lotus_calm", volume: 0.46, ambienceVolume: 0.44, fadeInSec: 0.6, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: 28,
            sunElevationDeg: 26,
            sunIntensity: 1.2,
            fogDensity: 0.022,
            rimIntensity: 1.35,
            warmth: 0.34,
          },
          actors: [
            {
              id: "krmv-1a",
              characterId: "khmer_woman",
              x: -1.15,
              z: 0.35,
              facingYaw: 0.34,
              scale: 1.0,
              emotion: "joy_happy",
              action: "wave",
              isSpeaking: true,
            },
            {
              id: "krmv-1b",
              characterId: "khmer_man",
              x: 0.14,
              z: -0.08,
              facingYaw: -0.1,
              scale: 1.0,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: false,
            },
            {
              id: "krmv-1c",
              characterId: "khmer_kid",
              x: 1.26,
              z: 0.42,
              facingYaw: -0.4,
              scale: 0.88,
              emotion: "surprised",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "krmv-2",
          titleKm: "ហាងកាហ្វេកូរ៉េ & ហាងលក់បាយក្តៅៗ",
          durationSec: 7.0,
          backgroundId: "korean_market_street",
          cameraPreset: "orbit_gentle",
          cameraFraming: "medium_gesture",
          socialLife: true,
          subtitleText: "តោះចូលញ៉ាំកាហ្វេហាណុក និងបាយសម្លកូរ៉េឆ្ងាញ់ៗ! ម្ចាស់ហាងកំពុងរាក់ទាក់ស្វាគមន៍យ៉ាងកក់ក្ដៅ។",
          bgm: { trackId: "village_breeze", volume: 0.46, ambienceVolume: 0.46, fadeInSec: 0.5, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: -22,
            sunElevationDeg: 24,
            sunIntensity: 1.22,
            fogDensity: 0.02,
            rimIntensity: 1.4,
            warmth: 0.44,
          },
          actors: [
            {
              id: "krmv-2a",
              characterId: "khmer_woman",
              x: -0.94,
              z: 0.24,
              facingYaw: 0.44,
              scale: 1.0,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: true,
            },
            {
              id: "krmv-2b",
              characterId: "khmer_elder",
              x: 0.94,
              z: 0.18,
              facingYaw: -0.44,
              scale: 0.98,
              emotion: "proud",
              action: "wave",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "krmv-3",
          titleKm: "គោមសូត្រកូរ៉េ & ផ្សារលក់ដូរពេលល្ងាច",
          durationSec: 7.0,
          backgroundId: "korean_market_street",
          cameraPreset: "low_hero",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "ផ្កាសាគូរ៉ារសាត់ធ្លាក់ និងគោមសូត្រខៀវ-ក្រហមយោលយឺតៗ អ្នកភូមិដើរលក់ដូរយ៉ាងរីករាយពេញឆាក។",
          bgm: { trackId: "lotus_calm", volume: 0.44, ambienceVolume: 0.44, fadeInSec: 0.6, fadeOutSec: 1.0, muted: false },
          lighting: {
            sunAzimuthDeg: 22,
            sunElevationDeg: 20,
            sunIntensity: 1.15,
            fogDensity: 0.025,
            rimIntensity: 1.48,
            warmth: 0.5,
          },
          actors: [
            {
              id: "krmv-3a",
              characterId: "khmer_kid",
              x: -0.68,
              z: 0.34,
              facingYaw: 0.24,
              scale: 0.9,
              emotion: "joy_happy",
              action: "dance",
              isSpeaking: false,
            },
            {
              id: "krmv-3b",
              characterId: "khmer_man",
              x: 0.68,
              z: 0.22,
              facingYaw: -0.24,
              scale: 1.0,
              emotion: "proud",
              action: "bow",
              isSpeaking: true,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "khmer_market_village") {
    return {
      version: 1,
      titleKm: "ផ្ទះខ្មែរ ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "kmv-1",
          titleKm: "ភូមិផ្ទះខ្មែរ & ផ្សារលក់ដូររស់រវើក",
          durationSec: 7.5,
          backgroundId: "khmer_market_street",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "សូមស្វាគមន៍មកកាន់ផ្សារភូមិខ្មែរ! មានផ្ទះឈើខ្មែរ ហាងកាហ្វេក្លិនឈ្ងុយ ហាងលក់បាយ និងផ្សារលក់ដូរយ៉ាងអ៊ូអរ។",
          bgm: { trackId: "village_breeze", volume: 0.48, ambienceVolume: 0.44, fadeInSec: 0.6, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: 30,
            sunElevationDeg: 28,
            sunIntensity: 1.24,
            fogDensity: 0.022,
            rimIntensity: 1.28,
            warmth: 0.4,
          },
          actors: [
            {
              id: "kmv-1a",
              characterId: "khmer_krama_man",
              x: -1.18,
              z: 0.36,
              facingYaw: 0.34,
              scale: 1.0,
              emotion: "joy_happy",
              action: "wave",
              isSpeaking: true,
            },
            {
              id: "kmv-1b",
              characterId: "khmer_woman",
              x: 0.14,
              z: -0.08,
              facingYaw: -0.1,
              scale: 0.98,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: false,
            },
            {
              id: "kmv-1c",
              characterId: "khmer_krama_boy",
              x: 1.26,
              z: 0.42,
              facingYaw: -0.4,
              scale: 0.88,
              emotion: "surprised",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "kmv-2",
          titleKm: "ហាងកាហ្វេខ្មែរ & ហាងលក់បាយក្តៅៗ",
          durationSec: 7.0,
          backgroundId: "khmer_market_street",
          cameraPreset: "orbit_gentle",
          cameraFraming: "medium_gesture",
          socialLife: true,
          subtitleText: "តោះចូលញ៉ាំកាហ្វេខ្មែរ និងបាយសម្លឆ្ងាញ់ៗ! អ្នកលក់កំពុងរាក់ទាក់ស្វាគមន៍យ៉ាងកក់ក្ដៅ។",
          bgm: { trackId: "village_breeze", volume: 0.46, ambienceVolume: 0.46, fadeInSec: 0.5, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: -24,
            sunElevationDeg: 24,
            sunIntensity: 1.22,
            fogDensity: 0.02,
            rimIntensity: 1.36,
            warmth: 0.48,
          },
          actors: [
            {
              id: "kmv-2a",
              characterId: "khmer_woman",
              x: -0.94,
              z: 0.24,
              facingYaw: 0.44,
              scale: 1.0,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: true,
            },
            {
              id: "kmv-2b",
              characterId: "khmer_grandma",
              x: 0.94,
              z: 0.18,
              facingYaw: -0.44,
              scale: 0.98,
              emotion: "proud",
              action: "wave",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "kmv-3",
          titleKm: "សកម្មភាពផ្សារភូមិ & ផ្ទះឈើខ្មែរ",
          durationSec: 7.0,
          backgroundId: "khmer_market_street",
          cameraPreset: "low_hero",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "គោមមាសបញ្ចាំងភ្លឺព្រោងព្រាត អ្នកភូមិពាក់ក្រមាដើរលក់ដូរ និងរាក់ទាក់គ្នាយ៉ាងរីករាយពេញឆាក។",
          bgm: { trackId: "royal_pinpeat", volume: 0.44, ambienceVolume: 0.44, fadeInSec: 0.6, fadeOutSec: 1.0, muted: false },
          lighting: {
            sunAzimuthDeg: 22,
            sunElevationDeg: 20,
            sunIntensity: 1.15,
            fogDensity: 0.026,
            rimIntensity: 1.44,
            warmth: 0.52,
          },
          actors: [
            {
              id: "kmv-3a",
              characterId: "khmer_kid",
              x: -0.68,
              z: 0.34,
              facingYaw: 0.24,
              scale: 0.9,
              emotion: "joy_happy",
              action: "dance",
              isSpeaking: false,
            },
            {
              id: "kmv-3b",
              characterId: "khmer_man",
              x: 0.68,
              z: 0.22,
              facingYaw: -0.24,
              scale: 1.0,
              emotion: "proud",
              action: "bow",
              isSpeaking: true,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "chinese_market_village") {
    return {
      version: 1,
      titleKm: "ផ្ទះចិន ហាងកាហ្វេ ហាងបាយ & ផ្សារ",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "cmv-1",
          titleKm: "ផ្លូវផ្សារបែបចិន & គោមក្រហមពេលល្ងាច",
          durationSec: 7.5,
          backgroundId: "chinese_market_street",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "សូមស្វាគមន៍មកកាន់វិថីផ្សារបែបចិន! មានទាំងហាងកាហ្វេក្លិនឈ្ងុយ ហាងលក់បាយក្តៅៗ និងផ្សារលក់ដូរយ៉ាងអ៊ូអរ។",
          bgm: { trackId: "village_breeze", volume: 0.48, ambienceVolume: 0.42, fadeInSec: 0.6, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: 32,
            sunElevationDeg: 26,
            sunIntensity: 1.18,
            fogDensity: 0.024,
            rimIntensity: 1.32,
            warmth: 0.35,
          },
          actors: [
            {
              id: "cmv-1a",
              characterId: "chinese_man",
              x: -1.15,
              z: 0.35,
              facingYaw: 0.35,
              scale: 1.0,
              emotion: "joy_happy",
              action: "wave",
              isSpeaking: true,
            },
            {
              id: "cmv-1b",
              characterId: "chinese_woman",
              x: 0.15,
              z: -0.1,
              facingYaw: -0.12,
              scale: 0.98,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: false,
            },
            {
              id: "cmv-1c",
              characterId: "chinese_kid",
              x: 1.25,
              z: 0.42,
              facingYaw: -0.42,
              scale: 0.88,
              emotion: "surprised",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "cmv-2",
          titleKm: "ហាងកាហ្វេ & ហាងលក់បាយមានចំហាយក្តៅ",
          durationSec: 7.0,
          backgroundId: "chinese_market_street",
          cameraPreset: "orbit_gentle",
          cameraFraming: "medium_gesture",
          socialLife: true,
          subtitleText: "តោះចូលញ៉ាំកាហ្វេក្តៅ និងបាយស៊ុបឆ្ងាញ់ៗ! ម្ចាស់ហាងកំពុងរាក់ទាក់ស្វាគមន៍យ៉ាងរីករាយ។",
          bgm: { trackId: "village_breeze", volume: 0.46, ambienceVolume: 0.46, fadeInSec: 0.5, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: -24,
            sunElevationDeg: 22,
            sunIntensity: 1.22,
            fogDensity: 0.022,
            rimIntensity: 1.4,
            warmth: 0.46,
          },
          actors: [
            {
              id: "cmv-2a",
              characterId: "chinese_woman",
              x: -0.92,
              z: 0.25,
              facingYaw: 0.45,
              scale: 1.0,
              emotion: "joy_happy",
              action: "talk",
              isSpeaking: true,
            },
            {
              id: "cmv-2b",
              characterId: "chinese_elder",
              x: 0.95,
              z: 0.18,
              facingYaw: -0.45,
              scale: 0.98,
              emotion: "proud",
              action: "wave",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "cmv-3",
          titleKm: "ទិដ្ឋភាពផ្សារលក់ដូរ & ផ្ទះចិនពេលរាត្រី",
          durationSec: 7.0,
          backgroundId: "chinese_market_street",
          cameraPreset: "low_hero",
          cameraFraming: "wide_stage",
          socialLife: true,
          subtitleText: "ពន្លឺគោមក្រហមបញ្ចាំងភ្លឺព្រោងព្រាត អ្នកភូមិដើរលក់ដូរ និងរាក់ទាក់គ្នាយ៉ាងកក់ក្តៅពេញឆាក។",
          bgm: { trackId: "royal_pinpeat", volume: 0.44, ambienceVolume: 0.44, fadeInSec: 0.6, fadeOutSec: 1.0, muted: false },
          lighting: {
            sunAzimuthDeg: 22,
            sunElevationDeg: 18,
            sunIntensity: 1.08,
            fogDensity: 0.028,
            rimIntensity: 1.48,
            warmth: 0.55,
          },
          actors: [
            {
              id: "cmv-3a",
              characterId: "chinese_kid",
              x: -0.65,
              z: 0.35,
              facingYaw: 0.22,
              scale: 0.9,
              emotion: "joy_happy",
              action: "dance",
              isSpeaking: false,
            },
            {
              id: "cmv-3b",
              characterId: "chinese_man",
              x: 0.68,
              z: 0.22,
              facingYaw: -0.22,
              scale: 1.0,
              emotion: "proud",
              action: "bow",
              isSpeaking: true,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "rainy_temple_village") {
    return {
      version: 1,
      titleKm: "ផ្ទះបុរាណ ប្រាសាទ ខ្យល់ & ភ្លៀង",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "rtv-1",
          titleKm: "ផ្លូវលំមុខផ្ទះបុរាណ & ប្រាសាទក្រោមភ្លៀង",
          durationSec: 8.5,
          backgroundId: "rainy_ancient_village",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          subtitleText: "ក្រោមតំណក់ភ្លៀងធ្លាក់និងខ្យល់បក់រវិច ផ្ទះបុរាណនិងប្រាសាទថ្មឈរយ៉ាងស្ងប់ស្ងាត់តាមផ្លូវលំ។",
          bgm: { trackId: "bamboo_mystery", volume: 0.44, ambienceVolume: 0.62, fadeInSec: 0.8, fadeOutSec: 0.8, muted: false },
          lighting: {
            sunAzimuthDeg: -36,
            sunElevationDeg: 28,
            sunIntensity: 0.86,
            fogDensity: 0.056,
            rimIntensity: 1.48,
            warmth: -0.62,
          },
          actors: [
            {
              id: "rtv-1a",
              characterId: "wildlife_youth_rain",
              x: -0.58,
              z: 0.25,
              facingYaw: 0.25,
              scale: 1.0,
              emotion: "sad",
              action: "hug_knees_rain",
              isSpeaking: true,
            },
            {
              id: "rtv-1b",
              characterId: "wildlife_child_rain",
              x: 0.68,
              z: 0.42,
              facingYaw: -0.22,
              scale: 0.96,
              emotion: "sad",
              action: "hug_knees_rain",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "rtv-2",
          titleKm: "ខ្យល់បក់ដើមឈើ & ពន្លឺគោមផ្ទះបុរាណ",
          durationSec: 7.5,
          backgroundId: "rainy_ancient_village",
          cameraPreset: "orbit_gentle",
          cameraFraming: "medium_gesture",
          subtitleText: "ខ្យល់បក់ដើមឈើនិងដើមត្នោតទោរទន់ ស្លឹកឈើហោះរសាត់កាត់ពន្លឺគោមដ៏កក់ក្តៅ។",
          bgm: { trackId: "bamboo_mystery", volume: 0.42, ambienceVolume: 0.66, fadeInSec: 0.6, fadeOutSec: 0.8, muted: false },
          lighting: {
            sunAzimuthDeg: -22,
            sunElevationDeg: 24,
            sunIntensity: 0.78,
            fogDensity: 0.064,
            rimIntensity: 1.56,
            warmth: -0.52,
          },
          actors: [
            {
              id: "rtv-2a",
              characterId: "wildlife_youth_rain",
              x: 0,
              z: 0.18,
              facingYaw: 0,
              scale: 1.0,
              emotion: "sad",
              action: "hug_knees_rain",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "rtv-3",
          titleKm: "ប្រាសាទកណ្តាលអ័ព្ទភ្លៀង & រលកថ្លុកទឹក",
          durationSec: 7.5,
          backgroundId: "rainy_ancient_village",
          cameraPreset: "low_hero",
          cameraFraming: "wide_stage",
          subtitleText: "តំណក់ទឹកភ្លៀងបង្កើតរលកលើថ្លុកផ្លូវលំ ក្រោមប្រាង្គប្រាសាទខ្មែរដ៏អស្ចារ្យ។",
          bgm: { trackId: "lotus_calm", volume: 0.4, ambienceVolume: 0.64, fadeInSec: 0.6, fadeOutSec: 1.0, muted: false },
          lighting: {
            sunAzimuthDeg: 32,
            sunElevationDeg: 22,
            sunIntensity: 0.82,
            fogDensity: 0.06,
            rimIntensity: 1.6,
            warmth: -0.45,
          },
          actors: [
            {
              id: "rtv-3a",
              characterId: "wildlife_child_rain",
              x: 0,
              z: 0.28,
              facingYaw: 0,
              scale: 1.0,
              emotion: "sad",
              action: "hug_knees_rain",
              isSpeaking: true,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "forest_mountain_breeze") {
    return {
      version: 1,
      titleKm: "ភ្នំ & ដើមឈើបក់រវិច (Pixar 3D)",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "fm-1",
          titleKm: "ជ្រលងភ្នំអ័ព្ទរសាត់ & ដើមឈើបក់រវិច",
          durationSec: 7.5,
          backgroundId: "forest_mountains",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          subtitleText: "ខ្យល់បក់រវិចកាត់ដើមឈើបៃតង និងស្លឹកជ្រុះហោះរសាត់នៅក្រោមជួរភ្នំខ្ពស់អ័ព្ទរសាត់។",
          bgm: { trackId: "lotus_calm", volume: 0.45, ambienceVolume: 0.55, fadeInSec: 0.8, fadeOutSec: 0.8, muted: false },
          lighting: {
            sunAzimuthDeg: 38,
            sunElevationDeg: 34,
            sunIntensity: 1.28,
            fogDensity: 0.038,
            rimIntensity: 1.15,
            warmth: 0.32,
          },
          actors: [
            {
              id: "fm-1a",
              characterId: "wildlife_deer",
              x: -0.65,
              z: 0.15,
              facingYaw: 0.35,
              scale: 1.0,
              emotion: "joy_happy",
              action: "idle",
              isSpeaking: false,
            },
            {
              id: "fm-1b",
              characterId: "wildlife_eagle",
              x: 0.95,
              z: -0.5,
              facingYaw: -0.25,
              scale: 0.95,
              emotion: "joy_happy",
              action: "soar_glide",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "fm-2",
          titleKm: "រត់លេងខ្លែងក្រោមម្លប់ដើមឈើ & ជួរភ្នំ",
          durationSec: 7.5,
          backgroundId: "forest_mountains",
          cameraPreset: "orbit_gentle",
          cameraFraming: "medium_gesture",
          subtitleText: "ក្រោមកាំរស្មីថ្ងៃមាសឆ្លុះកាត់មែកឈើ សត្វបក្សីហើរសំកាំងលើវាលស្មៅបៃតងស្រស់បំព្រង។",
          bgm: { trackId: "village_breeze", volume: 0.48, ambienceVolume: 0.52, fadeInSec: 0.6, fadeOutSec: 0.8, muted: false },
          lighting: {
            sunAzimuthDeg: 52,
            sunElevationDeg: 28,
            sunIntensity: 1.35,
            fogDensity: 0.042,
            rimIntensity: 1.22,
            warmth: 0.45,
          },
          actors: [
            {
              id: "fm-2a",
              characterId: "wildlife_khmer_kite_boy",
              x: 0,
              z: 0.25,
              facingYaw: 0.15,
              scale: 1.0,
              emotion: "joy_happy",
              action: "kite_run",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "fm-3",
          titleKm: "ពន្លឺរសៀលមាសលើភ្នំ & ព្រៃឈើមានចលនា",
          durationSec: 7.0,
          backgroundId: "forest_mountains",
          cameraPreset: "low_hero",
          cameraFraming: "wide_stage",
          subtitleText: "ផ្ទៃខាងក្រោយភ្នំបៃតងខ្ពស់ត្រដែត និងដើមឈើបក់រវិច បង្កើតទិដ្ឋភាពតុក្កតា 3D ដ៏រស់រវើក។",
          bgm: { trackId: "lotus_calm", volume: 0.42, ambienceVolume: 0.58, fadeInSec: 0.7, fadeOutSec: 1.0, muted: false },
          lighting: {
            sunAzimuthDeg: -28,
            sunElevationDeg: 20,
            sunIntensity: 1.4,
            fogDensity: 0.05,
            rimIntensity: 1.35,
            warmth: 0.62,
          },
          actors: [
            {
              id: "fm-3a",
              characterId: "wildlife_eagle",
              x: 0,
              z: -0.2,
              facingYaw: 0,
              scale: 1.05,
              emotion: "joy_happy",
              action: "soar_glide",
              isSpeaking: true,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "youth_child_rain_watch") {
    return {
      version: 1,
      titleKm: "យុវជន & កុមារ អង្គុយអោបជង្គង់មើលភ្លៀង",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "yr-1",
          titleKm: "យុវជនអង្គុយមើលភ្លៀងធ្លាក់យ៉ាងស្ងប់ស្ងាត់",
          durationSec: 9.0,
          backgroundId: "bamboo_moon",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "ក្រោមដំណក់ភ្លៀងធ្លាក់យ៉ាងស្ងប់ យុវជនអង្គុយអោបជង្គង់សម្លឹងមើលផ្ទៃមេឃដោយក្ដីស្រមៃ។",
          bgm: { trackId: "bamboo_mystery", volume: 0.44, ambienceVolume: 0.56, fadeInSec: 0.8, fadeOutSec: 0.8, muted: false },
          lighting: {
            sunAzimuthDeg: -34,
            sunElevationDeg: 30,
            sunIntensity: 0.82,
            fogDensity: 0.088,
            rimIntensity: 1.55,
            warmth: -0.68,
          },
          actors: [
            {
              id: "yr-1a",
              characterId: "wildlife_youth_rain",
              x: 0,
              z: 0.14,
              facingYaw: 0,
              scale: 1.0,
              emotion: "sad",
              action: "hug_knees_rain",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "yr-2",
          titleKm: "កុមារអង្គុយអោបជង្គង់មើលទូកក្រដាសក្នុងទឹកភ្លៀង",
          durationSec: 8.5,
          backgroundId: "khmer_village",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "កុមារតូចអង្គុយអោបជង្គង់មើលទូកក្រដាសពណ៌លឿងអណ្តែតលើរលកទឹកភ្លៀងយ៉ាងងឿងឆ្ងល់។",
          bgm: { trackId: "lotus_calm", volume: 0.42, ambienceVolume: 0.58, fadeInSec: 0.7, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: -22,
            sunElevationDeg: 34,
            sunIntensity: 0.92,
            fogDensity: 0.072,
            rimIntensity: 1.38,
            warmth: -0.45,
          },
          actors: [
            {
              id: "yr-2a",
              characterId: "wildlife_child_rain",
              x: 0,
              z: 0.14,
              facingYaw: 0,
              scale: 1.0,
              emotion: "sad",
              action: "hug_knees_rain",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "yr-3",
          titleKm: "យុវជន & កុមារ មើលភ្លៀងធ្លាក់ក្បែរបឹងអ័ព្ទ",
          durationSec: 9.5,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "two_shot",
          cameraFraming: "wide_stage",
          subtitleText: "យុវជន និងកុមារអង្គុយអោបជង្គង់ក្បែរគ្នា ស្តាប់សំឡេងភ្លៀងធ្លាក់ និងមើលអ័ព្ទរសាត់លើផ្ទៃបឹង។",
          bgm: { trackId: "lotus_calm", volume: 0.46, ambienceVolume: 0.6, fadeInSec: 0.8, fadeOutSec: 1.0, muted: false },
          lighting: {
            sunAzimuthDeg: -28,
            sunElevationDeg: 24,
            sunIntensity: 0.95,
            fogDensity: 0.082,
            rimIntensity: 1.48,
            warmth: -0.52,
          },
          actors: [
            {
              id: "yr-3a",
              characterId: "wildlife_youth_rain",
              x: -0.98,
              z: 0.12,
              facingYaw: 0.18,
              scale: 1.0,
              emotion: "sad",
              action: "hug_knees_rain",
              isSpeaking: true,
            },
            {
              id: "yr-3b",
              characterId: "wildlife_child_rain",
              x: 0.96,
              z: 0.16,
              facingYaw: -0.18,
              scale: 0.98,
              emotion: "sad",
              action: "hug_knees_rain",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "khmer_girl_grandma_sampeah") {
    return {
      version: 1,
      titleKm: "ក្មេងស្រីខ្មែរ & យាយ-ចៅ អង្គុយសំពះ",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "ks-1",
          titleKm: "ក្មេងស្រីខ្មែរអង្គុយសំពះនៅទីលានអង្គរ",
          durationSec: 8.5,
          backgroundId: "angkor_courtyard",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "សួស្តីដោយក្ដីគោរព! ក្មេងស្រីខ្មែរអង្គុយបត់ជើងលើកន្ទេល សំពះយ៉ាងទន់ភ្លន់ និងញញឹមស្រទន់។",
          bgm: { trackId: "royal_pinpeat", volume: 0.46, ambienceVolume: 0.34, fadeInSec: 0.7, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: 32,
            sunElevationDeg: 26,
            sunIntensity: 1.48,
            fogDensity: 0.03,
            rimIntensity: 1.28,
            warmth: 0.46,
          },
          actors: [
            {
              id: "ks-1a",
              characterId: "wildlife_khmer_girl_sampeah",
              x: 0,
              z: 0.14,
              facingYaw: 0,
              scale: 1.0,
              emotion: "joy_happy",
              action: "sampeah_rest",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "ks-2",
          titleKm: "លោកយាយ & ចៅ អង្គុយសំពះផ្ដល់ពរ",
          durationSec: 9.0,
          backgroundId: "khmer_village",
          cameraPreset: "two_shot",
          cameraFraming: "wide_stage",
          subtitleText: "លោកយាយអង្គុយញញឹមយ៉ាងកក់ក្ដៅ ទទួលការសំពះគោរពពីចៅ ហើយផ្ដល់ពរជ័យដោយក្ដីស្រឡាញ់។",
          bgm: { trackId: "lotus_calm", volume: 0.48, ambienceVolume: 0.38, fadeInSec: 0.7, fadeOutSec: 0.7, muted: false },
          actors: [
            {
              id: "ks-2a",
              characterId: "wildlife_grandma_child",
              x: 0,
              z: 0.12,
              facingYaw: 0,
              scale: 1.02,
              emotion: "joy_happy",
              action: "sampeah_rest",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "ks-3",
          titleKm: "សម្រាកសុខសាន្តក្បែរស្រះផ្កាឈូក",
          durationSec: 9.5,
          backgroundId: "lotus_pond",
          cameraPreset: "orbit_gentle",
          cameraFraming: "wide_stage",
          subtitleText: "ក្មេងស្រីខ្មែរ លោកយាយ និងចៅ អង្គុយសំពះ និងសម្រាកជុំគ្នាដោយក្ដីសុខសាន្តក្បែរស្រះផ្កាឈូក។",
          bgm: { trackId: "lotus_calm", volume: 0.5, ambienceVolume: 0.42, fadeInSec: 0.7, fadeOutSec: 0.9, muted: false },
          lighting: {
            sunAzimuthDeg: 26,
            sunElevationDeg: 20,
            sunIntensity: 1.42,
            fogDensity: 0.036,
            rimIntensity: 1.32,
            warmth: 0.48,
          },
          actors: [
            {
              id: "ks-3a",
              characterId: "wildlife_khmer_girl_sampeah",
              x: -1.32,
              z: 0.16,
              facingYaw: 0.18,
              scale: 0.98,
              emotion: "joy_happy",
              action: "sampeah_rest",
              isSpeaking: true,
            },
            {
              id: "ks-3b",
              characterId: "wildlife_grandma_child",
              x: 1.02,
              z: 0.08,
              facingYaw: -0.14,
              scale: 1.0,
              emotion: "joy_happy",
              action: "sampeah_rest",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "khmer_kite_joy") {
    return {
      version: 1,
      titleKm: "ក្មេងប្រុសក្រមារត់លេងខ្លែង",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "kk-1",
          titleKm: "រត់បង្ហោះខ្លែងលើវាលស្រែខ្មែរ",
          durationSec: 8.5,
          backgroundId: "rice_field",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          subtitleText: "នាល្ងាចមានខ្យល់ជំនោរបក់ល្ហៀក ក្មេងប្រុសខ្មែរពាក់ក្រមារត់បង្ហោះខ្លែងយ៉ាងសប្បាយរីករាយលើវាលស្រែ!",
          bgm: { trackId: "village_breeze", volume: 0.5, ambienceVolume: 0.42, fadeInSec: 0.6, fadeOutSec: 0.6, muted: false },
          lighting: {
            sunAzimuthDeg: 36,
            sunElevationDeg: 28,
            sunIntensity: 1.56,
            fogDensity: 0.026,
            rimIntensity: 1.3,
            warmth: 0.45,
          },
          actors: [
            {
              id: "kk-1a",
              characterId: "wildlife_khmer_kite_boy",
              x: 0,
              z: 0.14,
              facingYaw: 0,
              scale: 1.0,
              emotion: "joy_happy",
              action: "kite_run",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "kk-2",
          titleKm: "ស្នាមញញឹមរីករាយ & ក្រមាបក់តាមខ្យល់",
          durationSec: 8.0,
          backgroundId: "khmer_village",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "ទាញខ្សែខ្លែងឡើងខ្ពស់ ក្រមាក្រហមសបក់រវិចតាមខ្យល់ ហើយស្នាមញញឹមរីករាយពេញផ្ទៃមុខ!",
          bgm: { trackId: "village_breeze", volume: 0.5, ambienceVolume: 0.38, fadeInSec: 0.6, fadeOutSec: 0.6, muted: false },
          actors: [
            {
              id: "kk-2a",
              characterId: "wildlife_khmer_kite_boy",
              x: 0,
              z: 0.18,
              facingYaw: 0.08,
              scale: 1.05,
              emotion: "joy_happy",
              action: "kite_run",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "kk-3",
          titleKm: "ខ្លែងហោះខ្ពស់នាពន្លឺមាសមាត់បឹង",
          durationSec: 9.0,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "orbit_gentle",
          cameraFraming: "wide_stage",
          subtitleText: "ក្រោមពន្លឺមាសស្រទន់ ក្មេងប្រុសខ្មែររត់សើចក្អាកក្អាយជាមួយខ្លែងពណ៌ស្រស់បំព្រងហោះខ្ពស់លើមេឃ។",
          bgm: { trackId: "village_breeze", volume: 0.5, ambienceVolume: 0.44, fadeInSec: 0.6, fadeOutSec: 0.9, muted: false },
          lighting: {
            sunAzimuthDeg: 24,
            sunElevationDeg: 18,
            sunIntensity: 1.48,
            fogDensity: 0.044,
            rimIntensity: 1.38,
            warmth: 0.58,
          },
          actors: [
            {
              id: "kk-3a",
              characterId: "wildlife_khmer_kite_boy",
              x: 0,
              z: 0.15,
              facingYaw: 0,
              scale: 1.0,
              emotion: "joy_happy",
              action: "kite_run",
              isSpeaking: true,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "parent_baby_love") {
    return {
      version: 1,
      titleKm: "មេបក្សីបញ្ចុកកូន & មេដំរីអង្អែលកូន",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "pb-1",
          titleKm: "មេបក្សីបញ្ចុកចំណីកូនក្នុងសំបុក",
          durationSec: 9.0,
          backgroundId: "khmer_village",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "នាព្រឹកព្រលឹមដ៏កក់ក្ដៅ មេបក្សីបញ្ចុកផ្លែបឺរីយ៉ាងថ្នាក់ថ្នមដល់កូនតូចៗទាំងពីរក្នុងសំបុក...",
          bgm: { trackId: "village_breeze", volume: 0.44, ambienceVolume: 0.42, fadeInSec: 0.7, fadeOutSec: 0.6, muted: false },
          lighting: {
            sunAzimuthDeg: 32,
            sunElevationDeg: 26,
            sunIntensity: 1.48,
            fogDensity: 0.032,
            rimIntensity: 1.25,
            warmth: 0.48,
          },
          actors: [
            {
              id: "pb-1a",
              characterId: "wildlife_bird_family",
              x: 0,
              z: 0.14,
              facingYaw: 0,
              scale: 1.12,
              emotion: "joy_happy",
              action: "nurture_care",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "pb-2",
          titleKm: "មេដំរីយកប្រមោយអង្អែលកូនដោយក្ដីស្រឡាញ់",
          durationSec: 9.5,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "មាត់បឹងពន្លឺមាស មេដំរីលូកប្រមោយអង្អែលក្បាលកូនយ៉ាងទន់ភ្លន់ ហើយកូនដំរីបិទភ្នែកយ៉ាងមានក្ដីសុខ។",
          bgm: { trackId: "village_breeze", volume: 0.44, ambienceVolume: 0.44, fadeInSec: 0.7, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: 28,
            sunElevationDeg: 18,
            sunIntensity: 1.42,
            fogDensity: 0.048,
            rimIntensity: 1.32,
            warmth: 0.56,
          },
          actors: [
            {
              id: "pb-2a",
              characterId: "wildlife_elephant_family",
              x: 0,
              z: 0.12,
              facingYaw: -0.08,
              scale: 1.06,
              emotion: "joy_happy",
              action: "nurture_care",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "pb-3",
          titleKm: "ក្ដីស្រឡាញ់ម្ដាយ និងកូននាវាលស្រែខ្មែរ",
          durationSec: 10.0,
          backgroundId: "rice_field",
          cameraPreset: "two_shot",
          cameraFraming: "wide_stage",
          subtitleText: "ទាំងមេបក្សីបញ្ចុកកូន និងមេដំរីអង្អែលកូន សុទ្ធតែបង្ហាញពីក្ដីស្រឡាញ់ដ៏កក់ក្ដៅ និងទន់ភ្លន់!",
          bgm: { trackId: "village_breeze", volume: 0.46, ambienceVolume: 0.4, fadeInSec: 0.7, fadeOutSec: 0.9, muted: false },
          actors: [
            {
              id: "pb-3a",
              characterId: "wildlife_bird_family",
              x: -1.32,
              z: 0.16,
              facingYaw: 0.18,
              scale: 1.0,
              emotion: "joy_happy",
              action: "nurture_care",
              isSpeaking: true,
            },
            {
              id: "pb-3b",
              characterId: "wildlife_elephant_family",
              x: 1.12,
              z: 0.08,
              facingYaw: -0.18,
              scale: 0.96,
              emotion: "joy_happy",
              action: "nurture_care",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "owl_snake_glow") {
    return {
      version: 1,
      titleKm: "ទីទុយ & ពស់ ងាកក្បាលយឺតៗ ភ្នែកភ្លឺ",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "os-1",
          titleKm: "ទីទុយ ងាកក្បាលយឺតៗ ភ្នែកមាសភ្លឺក្រោមពន្លឺចន្ទ",
          durationSec: 9.0,
          backgroundId: "bamboo_moon",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "ក្នុងព្រៃឫស្សីស្ងាត់ជ្រងំ ទីទុយងាកក្បាលយឺតៗ ហើយភ្នែកមាសធំទាំងពីរភ្លឺចែងចាំង...",
          bgm: { trackId: "bamboo_mystery", volume: 0.44, ambienceVolume: 0.46, fadeInSec: 0.8, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: -42,
            sunElevationDeg: 28,
            sunIntensity: 0.65,
            fogDensity: 0.088,
            rimIntensity: 1.75,
            warmth: -0.82,
          },
          actors: [
            {
              id: "os-1a",
              characterId: "wildlife_owl",
              x: 0,
              z: 0.18,
              facingYaw: 0,
              scale: 1.05,
              emotion: "proud",
              action: "slow_turn_glow",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "os-2",
          titleKm: "ពស់ 3D ងាកក្បាលយឺតៗ ភ្នែកបៃតងភ្លឺច្បាស់",
          durationSec: 9.0,
          backgroundId: "studio_night",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "ពស់មរកតលើកក្បាលយោលយឺតៗ ភ្នែកបៃតងភ្លឺមុតស្រួច ព្រមទាំងលៀនអណ្តាតតិចៗ...",
          bgm: { trackId: "bamboo_mystery", volume: 0.46, ambienceVolume: 0.35, fadeInSec: 0.6, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: 35,
            sunElevationDeg: 24,
            sunIntensity: 0.68,
            fogDensity: 0.072,
            rimIntensity: 1.65,
            warmth: -0.55,
          },
          actors: [
            {
              id: "os-2a",
              characterId: "wildlife_snake",
              x: 0,
              z: 0.2,
              facingYaw: 0,
              scale: 1.06,
              emotion: "angry",
              action: "slow_turn_glow",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "os-3",
          titleKm: "ទីទុយ & ពស់ ភ្នែកភ្លឺព្រមគ្នានាពេលរាត្រី",
          durationSec: 9.5,
          backgroundId: "bamboo_moon",
          cameraPreset: "two_shot",
          cameraFraming: "wide_stage",
          subtitleText: "ទីទុយ និងពស់ ងាកក្បាលយឺតៗព្រមគ្នា ដោយភ្នែកមាស និងភ្នែកបៃតងភ្លឺចាំងកណ្តាលអ័ព្ទរាត្រី!",
          bgm: { trackId: "bamboo_mystery", volume: 0.46, ambienceVolume: 0.48, fadeInSec: 0.7, fadeOutSec: 0.9, muted: false },
          lighting: {
            sunAzimuthDeg: -36,
            sunElevationDeg: 26,
            sunIntensity: 0.62,
            fogDensity: 0.09,
            rimIntensity: 1.8,
            warmth: -0.8,
          },
          actors: [
            {
              id: "os-3a",
              characterId: "wildlife_owl",
              x: -1.1,
              z: 0.16,
              facingYaw: 0.14,
              scale: 1.02,
              emotion: "proud",
              action: "slow_turn_glow",
              isSpeaking: true,
            },
            {
              id: "os-3b",
              characterId: "wildlife_snake",
              x: 1.1,
              z: 0.18,
              facingYaw: -0.14,
              scale: 1.02,
              emotion: "proud",
              action: "slow_turn_glow",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "wolf_bear_solo") {
    return {
      version: 1,
      titleKm: "ឆ្កែចចក & ខ្លាឃ្មុំ អង្គុយដើរតែម្នាក់ឯង",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "wb-1",
          titleKm: "ឆ្កែចចក ដើរ និងអង្គុយតែម្នាក់ឯងក្រោមពន្លឺចន្ទ",
          durationSec: 9.5,
          backgroundId: "bamboo_moon",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "ក្រោមពន្លឺចន្ទត្រជាក់ ឆ្កែចចកដើរយឺតៗតែម្នាក់ឯង រួចអង្គុយងើយមុខដកដង្ហើមស្ងប់ស្ងាត់...",
          bgm: { trackId: "bamboo_mystery", volume: 0.44, ambienceVolume: 0.46, fadeInSec: 0.8, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: -38,
            sunElevationDeg: 32,
            sunIntensity: 0.72,
            fogDensity: 0.082,
            rimIntensity: 1.6,
            warmth: -0.78,
          },
          actors: [
            {
              id: "wb-1a",
              characterId: "wildlife_wolf",
              x: 0,
              z: 0.12,
              facingYaw: 0.16,
              scale: 1.0,
              emotion: "proud",
              action: "solo_roam_sit",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "wb-2",
          titleKm: "ខ្លាឃ្មុំ ដើរ និងអង្គុយសម្រាកមាត់បឹងអ័ព្ទពេលព្រឹក",
          durationSec: 10.0,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          subtitleText: "នាពេលព្រឹកព្រលឹម ខ្លាឃ្មុំដើរយឺតៗមកមាត់បឹង រួចអង្គុយសម្រាកយ៉ាងស្ងប់ស្ងាត់ក្នុងអ័ព្ទពន្លឺមាស។",
          bgm: { trackId: "village_breeze", volume: 0.44, ambienceVolume: 0.42, fadeInSec: 0.8, fadeOutSec: 0.7, muted: false },
          lighting: {
            sunAzimuthDeg: 26,
            sunElevationDeg: 16,
            sunIntensity: 1.35,
            fogDensity: 0.056,
            rimIntensity: 1.3,
            warmth: 0.58,
          },
          actors: [
            {
              id: "wb-2a",
              characterId: "wildlife_bear",
              x: 0,
              z: 0.12,
              facingYaw: -0.14,
              scale: 1.0,
              emotion: "joy_happy",
              action: "solo_roam_sit",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "wb-3",
          titleKm: "ឆ្កែចចក & ខ្លាឃ្មុំ អង្គុយស្ងប់ស្ងាត់ក្បែរទឹកជ្រោះ",
          durationSec: 10.0,
          backgroundId: "mountain_waterfall",
          cameraPreset: "two_shot",
          cameraFraming: "wide_stage",
          subtitleText: "ទោះបីនៅជិតគ្នាក្ដី ឆ្កែចចក និងខ្លាឃ្មុំសុទ្ធតែរក្សាភាពស្ងប់ស្ងាត់ អង្គុយសម្រាកតាមរបៀបរៀងៗខ្លួន។",
          bgm: { trackId: "bamboo_mystery", volume: 0.42, ambienceVolume: 0.45, fadeInSec: 0.8, fadeOutSec: 0.9, muted: false },
          actors: [
            {
              id: "wb-3a",
              characterId: "wildlife_wolf",
              x: -1.15,
              z: 0.12,
              facingYaw: 0.22,
              scale: 0.98,
              emotion: "proud",
              action: "solo_roam_sit",
              isSpeaking: true,
            },
            {
              id: "wb-3b",
              characterId: "wildlife_bear",
              x: 1.15,
              z: 0.12,
              facingYaw: -0.22,
              scale: 0.98,
              emotion: "joy_happy",
              action: "solo_roam_sit",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "muntjac_rabbit_flee") {
    return {
      version: 1,
      titleKm: "ឈ្លូស & ទន្សាយព្រៃ ផ្ទៀងត្រចៀករត់គេច",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "mr-1",
          titleKm: "ឈ្លូស និងទន្សាយព្រៃ ផ្ទៀងត្រចៀកស្ដាប់សំឡេងព្រៃ",
          durationSec: 8.0,
          backgroundId: "bamboo_moon",
          cameraPreset: "two_shot",
          cameraFraming: "wide_stage",
          subtitleText: "ឮសំឡេងស្លឹកឈើកម្រើក ឈ្លូស និងទន្សាយព្រៃផ្ទៀងត្រចៀកស្ដាប់ រួចភ្ញាក់លោតរត់គេចភ្លាម!",
          bgm: { trackId: "bamboo_mystery", volume: 0.48, ambienceVolume: 0.45, fadeInSec: 0.6, fadeOutSec: 0.6, muted: false },
          actors: [
            {
              id: "mr-1a",
              characterId: "wildlife_muntjac",
              x: -0.92,
              z: 0.14,
              facingYaw: 0.25,
              scale: 1.0,
              emotion: "surprised",
              action: "alert_flee",
              isSpeaking: true,
            },
            {
              id: "mr-1b",
              characterId: "wildlife_rabbit",
              x: 0.92,
              z: 0.16,
              facingYaw: -0.25,
              scale: 1.0,
              emotion: "scared_fearful",
              action: "alert_flee",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "mr-2",
          titleKm: "ទន្សាយព្រៃ ផ្ទៀងត្រចៀកវែង លោតគេចលើវាលស្មៅ",
          durationSec: 7.5,
          backgroundId: "rice_field",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "ទន្សាយព្រៃផ្ទៀងត្រចៀកវែង ញាក់ច្រមុះ រួចបន្ទាបត្រចៀកលោតផ្លោះរត់យ៉ាងលឿន!",
          bgm: { trackId: "village_breeze", volume: 0.48, ambienceVolume: 0.38, fadeInSec: 0.6, fadeOutSec: 0.6, muted: false },
          actors: [
            {
              id: "mr-2a",
              characterId: "wildlife_rabbit",
              x: -0.25,
              z: 0.18,
              facingYaw: 0.2,
              scale: 1.08,
              emotion: "surprised",
              action: "alert_flee",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "mr-3",
          titleKm: "ឈ្លូស & ទន្សាយរត់គេចពីខ្លាធំមាត់ទឹកជ្រោះ",
          durationSec: 9.0,
          backgroundId: "mountain_waterfall",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          subtitleText: "ពេលខ្លាធំលបបរបាញ់ពីក្រោយ ឈ្លូស និងទន្សាយព្រៃប្រញាប់រត់គេចយ៉ាងរហ័សកាត់ព្រៃភ្នំ!",
          bgm: { trackId: "hero_drums", volume: 0.5, ambienceVolume: 0.45, fadeInSec: 0.6, fadeOutSec: 0.9, muted: false },
          actors: [
            {
              id: "mr-3a",
              characterId: "wildlife_muntjac",
              x: -0.45,
              z: 0.26,
              facingYaw: 0.68,
              scale: 0.98,
              emotion: "scared_fearful",
              action: "alert_flee",
              isSpeaking: true,
            },
            {
              id: "mr-3b",
              characterId: "wildlife_rabbit",
              x: 0.95,
              z: 0.34,
              facingYaw: 0.58,
              scale: 0.96,
              emotion: "scared_fearful",
              action: "alert_flee",
              isSpeaking: false,
            },
            {
              id: "mr-3c",
              characterId: "wildlife_tiger",
              x: -1.65,
              z: -0.35,
              facingYaw: 0.72,
              scale: 0.94,
              emotion: "angry",
              action: "stalk_hunt",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "predator_hunt_stare") {
    return {
      version: 1,
      titleKm: "ខ្លាធំ & ក្រពើ ត្រៀមបរបាញ់",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "ph-1",
          titleKm: "ខ្លាធំក្រាបលបបរបាញ់ សម្លឹងមុខច្បាស់",
          durationSec: 8.5,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "closeup_speaker",
          cameraFraming: "closeup_micro",
          subtitleText: "ក្រោមអ័ព្ទពេលព្រឹក ខ្លាធំក្រាបទាបសម្លឹងភ្នែកមុតត្រង់មកមុខ ត្រៀមខ្លួនលោតបរបាញ់។",
          bgm: { trackId: "hero_drums", volume: 0.45, ambienceVolume: 0.42, fadeInSec: 0.7, fadeOutSec: 0.7, muted: false },
          actors: [
            {
              id: "ph-1a",
              characterId: "wildlife_tiger",
              x: 0.0,
              z: 0.25,
              facingYaw: 0.0,
              scale: 1.06,
              emotion: "angry",
              action: "stalk_hunt",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "ph-2",
          titleKm: "ក្រពើលបវារមាត់ទឹក សម្លឹងភ្នែកមុត",
          durationSec: 8.5,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "ក្រពើធំលបវារទាបលើផ្ទៃទឹកស្ងប់ បញ្ចេញចង្កូមស្រួច និងសម្លឹងច្បាស់ឥតព្រិចភ្នែក។",
          bgm: { trackId: "bamboo_mystery", volume: 0.48, ambienceVolume: 0.48, fadeInSec: 0.7, fadeOutSec: 0.7, muted: false },
          actors: [
            {
              id: "ph-2a",
              characterId: "wildlife_crocodile",
              x: 0.0,
              z: 0.18,
              facingYaw: 0.0,
              scale: 1.08,
              emotion: "angry",
              action: "stalk_hunt",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "ph-3",
          titleKm: "ខ្លាធំ និងក្រពើ ប្រឈមមុខត្រៀមបរបាញ់",
          durationSec: 9.5,
          backgroundId: "mountain_waterfall",
          cameraPreset: "two_shot",
          cameraFraming: "wide_stage",
          subtitleText: "ស្ដេចអ្នកប្រមាញ់ទាំងពីរក្រាបទាបទល់មុខគ្នា ក្រោមស្នូរទឹកជ្រោះ និងពន្លឺព្រៃភ្នំ។",
          bgm: { trackId: "hero_drums", volume: 0.52, ambienceVolume: 0.45, fadeInSec: 0.7, fadeOutSec: 0.9, muted: false },
          actors: [
            {
              id: "ph-3a",
              characterId: "wildlife_tiger",
              x: -1.08,
              z: 0.15,
              facingYaw: 0.12,
              scale: 1.04,
              emotion: "angry",
              action: "stalk_hunt",
              isSpeaking: true,
            },
            {
              id: "ph-3b",
              characterId: "wildlife_crocodile",
              x: 1.12,
              z: 0.15,
              facingYaw: -0.12,
              scale: 1.04,
              emotion: "angry",
              action: "stalk_hunt",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "cub_monkey_play") {
    return {
      version: 1,
      titleKm: "កូនខ្លា & កូនស្វា លេងប្រឡែងគ្នា",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "cm-1",
          titleKm: "កូនខ្លា និងកូនស្វា លោតប្រឡែងគ្នាមាត់ទឹកជ្រោះ",
          durationSec: 8.5,
          backgroundId: "mountain_waterfall",
          cameraPreset: "two_shot",
          cameraFraming: "wide_stage",
          subtitleText: "កូនខ្លា និងកូនស្វាតូចលេងដេញចាប់ លោតប្រឡែងគ្នាយ៉ាងសប្បាយរីករាយក្បែរទឹកជ្រោះ។",
          bgm: { trackId: "village_breeze", volume: 0.52, ambienceVolume: 0.48, fadeInSec: 0.7, fadeOutSec: 0.7, muted: false },
          actors: [
            {
              id: "cm-1a",
              characterId: "wildlife_tiger_cub",
              x: -0.92,
              z: 0.14,
              facingYaw: 1.05,
              scale: 1.02,
              emotion: "joy_happy",
              action: "play_fight",
              isSpeaking: true,
            },
            {
              id: "cm-1b",
              characterId: "wildlife_monkey",
              x: 0.92,
              z: 0.14,
              facingYaw: -1.05,
              scale: 1.02,
              emotion: "joy_happy",
              action: "play_fight",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "cm-2",
          titleKm: "កូនខ្លាក្រាបបង្ហើរកន្ទុយចង់លោត",
          durationSec: 7.5,
          backgroundId: "rice_field",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          subtitleText: "កូនខ្លាក្រាបទ្រូងរមួលកន្ទុយត្រៀមលោត រីឯកូនស្វាគ្រវីដៃសើចកក្អឹក!",
          bgm: { trackId: "village_breeze", volume: 0.48, ambienceVolume: 0.35, fadeInSec: 0.6, fadeOutSec: 0.6, muted: false },
          actors: [
            {
              id: "cm-2a",
              characterId: "wildlife_tiger_cub",
              x: -0.55,
              z: 0.18,
              facingYaw: 0.75,
              scale: 1.08,
              emotion: "joy_happy",
              action: "play_fight",
              isSpeaking: true,
            },
            {
              id: "cm-2b",
              characterId: "wildlife_monkey",
              x: 0.85,
              z: 0.05,
              facingYaw: -0.95,
              scale: 1.0,
              emotion: "joy_happy",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "cm-3",
          titleKm: "សត្វព្រៃមិត្តសម្លាញ់ជួបជុំពេលព្រឹក",
          durationSec: 9.5,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          subtitleText: "ក្រោមពន្លឺមាសពេលព្រឹក មិត្តសត្វព្រៃទាំងអស់រត់លេង និងសប្បាយរីករាយជាមួយគ្នា។",
          bgm: { trackId: "lotus_calm", volume: 0.48, ambienceVolume: 0.42, fadeInSec: 0.8, fadeOutSec: 1.0, muted: false },
          actors: [
            {
              id: "cm-3a",
              characterId: "wildlife_tiger_cub",
              x: -0.95,
              z: 0.08,
              facingYaw: 0.92,
              scale: 1.0,
              emotion: "joy_happy",
              action: "play_fight",
              isSpeaking: true,
            },
            {
              id: "cm-3b",
              characterId: "wildlife_monkey",
              x: 0.95,
              z: 0.08,
              facingYaw: -0.92,
              scale: 1.0,
              emotion: "joy_happy",
              action: "play_fight",
              isSpeaking: false,
            },
            {
              id: "cm-3c",
              characterId: "wildlife_eagle",
              x: 0.0,
              z: -0.5,
              facingYaw: 0.06,
              scale: 0.88,
              emotion: "proud",
              action: "soar_glide",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "eagle_mountain_soar") {
    return {
      version: 1,
      titleKm: "ឥន្ទ្រី 3D ត្រដាងស្លាបហោះលើភ្នំ",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "eg-1",
          titleKm: "ឥន្ទ្រីត្រដាងស្លាបហោះកាត់បឹងអ័ព្ទព្រឹកព្រលឹម",
          durationSec: 9.5,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "low_hero",
          cameraFraming: "wide_stage",
          subtitleText: "ក្រោមពន្លឺព្រះអាទិត្យមាសព្រឹកព្រលឹម សត្វឥន្ទ្រីធំត្រដាងស្លាបហោះសំកាំងលើបឹងអ័ព្ទយ៉ាងអស្ចារ្យ។",
          bgm: { trackId: "hero_drums", volume: 0.42, ambienceVolume: 0.45, fadeInSec: 0.8, fadeOutSec: 0.8, muted: false },
          actors: [
            {
              id: "eg-1a",
              characterId: "wildlife_eagle",
              x: 0,
              z: -0.2,
              facingYaw: 0.14,
              scale: 1.08,
              emotion: "proud",
              action: "soar_glide",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "eg-2",
          titleKm: "ហោះសំកាំងលើព្រៃភ្នំ & ទឹកជ្រោះ",
          durationSec: 9.5,
          backgroundId: "mountain_waterfall",
          cameraPreset: "orbit_gentle",
          cameraFraming: "medium_gesture",
          subtitleText: "ស្លាបស្តាំឆ្វេងលាតសន្ធឹងទប់ខ្យល់លើជ្រោះទឹកហូរ រួចបត់កោងយ៉ាងស្រទន់។",
          bgm: { trackId: "lotus_calm", volume: 0.48, ambienceVolume: 0.5, fadeInSec: 0.7, fadeOutSec: 0.7, muted: false },
          actors: [
            {
              id: "eg-2a",
              characterId: "wildlife_eagle",
              x: 0.1,
              z: -0.1,
              facingYaw: -0.24,
              scale: 1.12,
              emotion: "proud",
              action: "soar_glide",
              isSpeaking: true,
            },
          ],
        },
        {
          id: "eg-3",
          titleKm: "ឥន្ទ្រីហោះលើក្តាន់ និងដំរី ផឹកទឹក",
          durationSec: 10.5,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "wide",
          cameraFraming: "wide_stage",
          subtitleText: "ឥន្ទ្រីហោះឃ្លាំមើលពីលើអាកាស ខណៈក្តាន់ និងដំរីដើរផឹកទឹកបឹងដោយសន្តិភាព។",
          bgm: { trackId: "village_breeze", volume: 0.46, ambienceVolume: 0.42, fadeInSec: 0.8, fadeOutSec: 1.0, muted: false },
          actors: [
            {
              id: "eg-3a",
              characterId: "wildlife_eagle",
              x: 0.0,
              z: -0.45,
              facingYaw: 0.08,
              scale: 0.96,
              emotion: "proud",
              action: "soar_glide",
              isSpeaking: true,
            },
            {
              id: "eg-3b",
              characterId: "wildlife_deer",
              x: -1.18,
              z: 0.08,
              facingYaw: 0.28,
              scale: 0.95,
              emotion: "joy_happy",
              action: "walk_drink",
              isSpeaking: false,
            },
            {
              id: "eg-3c",
              characterId: "wildlife_elephant",
              x: 1.12,
              z: -0.02,
              facingYaw: -0.26,
              scale: 1.0,
              emotion: "joy_happy",
              action: "walk_drink",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "wildlife_dawn_drink") {
    return {
      version: 1,
      titleKm: "ក្តាន់ និងដំរី ផឹកទឹកព្រឹកព្រលឹម",
      updatedAt: new Date().toISOString(),
      lockConsistency: true,
      scenes: [
        {
          id: "wd-1",
          titleKm: "ក្តាន់ និងដំរី ដើរមកមាត់បឹងព្រឹកព្រលឹម",
          durationSec: 10,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "orbit_gentle",
          cameraFraming: "wide_stage",
          cameraFocus: "pair",
          dof: { enabled: true, strength: 0.72, autoFocus: true, manualFocusDist: 4.1 },
          orbitSettings: { autoOrbit: true, speed: 0.2, elevationDeg: 18, distanceScale: 1.0 },
          subtitleText: "ព្រឹកព្រលឹមមានអ័ព្ទស្រាលៗ សត្វក្តាន់ និងដំរីដើរយឺតៗមកផឹកទឹកបឹងយ៉ាងស្ងប់ស្ងាត់។",
          bgm: { trackId: "lotus_calm", volume: 0.5, ambienceVolume: 0.45, fadeInSec: 0.9, fadeOutSec: 0.9, muted: false },
          actors: [
            {
              id: "wd-1a",
              characterId: "wildlife_deer",
              x: -1.12,
              z: 0.05,
              facingYaw: 0.28,
              scale: 1.0,
              emotion: "joy_happy",
              action: "walk_drink",
              isSpeaking: true,
            },
            {
              id: "wd-1b",
              characterId: "wildlife_elephant",
              x: 1.05,
              z: -0.05,
              facingYaw: -0.26,
              scale: 1.05,
              emotion: "proud",
              action: "walk_drink",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "wd-2",
          titleKm: "ក្តាន់ 3D ឱនផឹកទឹកបឹងយ៉ាងទន់ភ្លន់",
          durationSec: 9.5,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "closeup_speaker",
          cameraFraming: "medium_gesture",
          cameraFocus: "deer",
          dof: { enabled: true, strength: 0.84, autoFocus: true, manualFocusDist: 2.9 },
          orbitSettings: { autoOrbit: true, speed: 0.24, elevationDeg: 16, distanceScale: 0.96 },
          subtitleText: "ក្តាន់ព្រៃឱនកយឺតៗផឹកទឹកត្រជាក់ថ្លា បង្កើតជារលកទឹកតូចៗក្រោមពន្លឺព្រះអាទិត្យមាស។",
          bgm: { trackId: "lotus_calm", volume: 0.46, ambienceVolume: 0.48, fadeInSec: 0.6, fadeOutSec: 0.6, muted: false },
          actors: [
            {
              id: "wd-2a",
              characterId: "wildlife_deer",
              x: -0.25,
              z: 0.12,
              facingYaw: 0.62,
              scale: 1.08,
              emotion: "shy_bashful",
              action: "walk_drink",
              isSpeaking: true,
            },
            {
              id: "wd-2b",
              characterId: "wildlife_elephant",
              x: 1.85,
              z: -0.25,
              facingYaw: -0.45,
              scale: 1.0,
              emotion: "joy_happy",
              action: "idle",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "wd-3",
          titleKm: "ដំរី 3D លូកប្រមោយផឹកទឹក និងដកដង្ហើម",
          durationSec: 10.5,
          backgroundId: "misty_dawn_lake",
          cameraPreset: "two_shot",
          cameraFraming: "medium_gesture",
          cameraFocus: "elephant",
          dof: { enabled: true, strength: 0.8, autoFocus: true, manualFocusDist: 3.4 },
          orbitSettings: { autoOrbit: true, speed: -0.2, elevationDeg: 17, distanceScale: 0.98 },
          subtitleText: "ដំរីធំលូកប្រមោយប៉ះទឹកផឹកដោយក្ដីសន្តិភាព រួចងើបក្បាលដកដង្ហើមស្រូបខ្យល់ព្រឹក។",
          bgm: { trackId: "village_breeze", volume: 0.48, ambienceVolume: 0.42, fadeInSec: 0.8, fadeOutSec: 1.0, muted: false },
          actors: [
            {
              id: "wd-3a",
              characterId: "wildlife_elephant",
              x: 0.35,
              z: 0.08,
              facingYaw: -0.58,
              scale: 1.08,
              emotion: "proud",
              action: "walk_drink",
              isSpeaking: true,
            },
            {
              id: "wd-3b",
              characterId: "wildlife_deer",
              x: -1.45,
              z: -0.1,
              facingYaw: 0.55,
              scale: 0.96,
              emotion: "joy_happy",
              action: "walk_drink",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }
  if (templateId === "hanuman_temple") {
    return {
      version: 1,
      titleKm: "ហនុមានការពារប្រាសាទ",
      updatedAt: new Date().toISOString(),
      scenes: [
        {
          id: "ht-1",
          titleKm: "សញ្ញាអាសន្ននៅវាលស្រែ",
          durationSec: 5,
          backgroundId: "rice_field",
          cameraPreset: "wide",
          subtitleText: "មើលទៅលើមេឃនោះ! មានស្រមោលចម្លែកកំពុងសំដៅមកទីលានប្រាសាទយើងហើយ!",
          actors: [
            {
              id: "ht-1a",
              characterId: "khmer_krama_boy",
              x: -1.1,
              z: 0.2,
              facingYaw: 0.3,
              scale: 0.92,
              emotion: "surprised",
              action: "wave",
              isSpeaking: true,
            },
            {
              id: "ht-1b",
              characterId: "khmer_elder",
              x: 0.15,
              z: -0.15,
              facingYaw: -0.15,
              scale: 1.02,
              emotion: "scared_fearful",
              action: "idle",
              isSpeaking: false,
            },
            {
              id: "ht-1c",
              characterId: "hanuman",
              x: 1.35,
              z: 0.15,
              facingYaw: -0.45,
              scale: 1.08,
              emotion: "proud",
              action: "walk_center",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "ht-2",
          titleKm: "ហនុមានក្រោកឈរការពារ",
          durationSec: 5.5,
          backgroundId: "angkor_courtyard",
          cameraPreset: "low_hero",
          subtitleText: "កុំភ័យឡើយអ្នកភូមិទាំងអស់! ដរាបណាខ្ញុំនៅទីនេះ គ្មាននរណាប៉ះពាល់ប្រាសាទបានទេ!",
          actors: [
            {
              id: "ht-2a",
              characterId: "hanuman",
              x: 0,
              z: 0.25,
              facingYaw: 0,
              scale: 1.12,
              emotion: "angry",
              action: "play_fight",
              isSpeaking: true,
            },
            {
              id: "ht-2b",
              characterId: "apsara",
              x: -1.45,
              z: -0.25,
              facingYaw: 0.5,
              scale: 1.0,
              emotion: "proud",
              action: "bow",
              isSpeaking: false,
            },
            {
              id: "ht-2c",
              characterId: "elephant",
              x: 1.45,
              z: -0.25,
              facingYaw: -0.5,
              scale: 0.96,
              emotion: "joy_happy",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "ht-3",
          titleKm: "អបអរជ័យជម្នះនៅឆាកស្តូឌីយោ",
          durationSec: 5,
          backgroundId: "studio_night",
          cameraPreset: "orbit_gentle",
          subtitleText: "ជ័យជម្នះជារបស់សាមគ្គីភាព! សូមអរគុណវីរបុរសទាំងអស់គ្នា!",
          actors: [
            {
              id: "ht-3a",
              characterId: "hanuman",
              x: 0,
              z: 0.2,
              facingYaw: 0,
              scale: 1.05,
              emotion: "proud",
              action: "cheer_hop",
              isSpeaking: true,
            },
            {
              id: "ht-3b",
              characterId: "khmer_krama_man",
              x: -1.25,
              z: 0,
              facingYaw: 0.35,
              scale: 1.0,
              emotion: "joy_happy",
              action: "dance",
              isSpeaking: false,
            },
            {
              id: "ht-3c",
              characterId: "apsara",
              x: 1.25,
              z: 0,
              facingYaw: -0.35,
              scale: 1.0,
              emotion: "joy_happy",
              action: "dance",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }

  if (templateId === "lotus_comedy") {
    return {
      version: 1,
      titleKm: "រាត្រីកំប្លែងស្រះផ្កាឈូក",
      updatedAt: new Date().toISOString(),
      scenes: [
        {
          id: "lc-1",
          titleKm: "លោកតាចង់ដេកថ្ងៃត្រង់",
          durationSec: 5,
          backgroundId: "lotus_pond",
          cameraPreset: "two_shot",
          subtitleText: "ហ៊ឺយ... អស់កម្លាំងណាស់ថ្ងៃនេះ សុំអង្គុយស្ដាប់សំឡេងទឹកនៅស្រះផ្កាឈូកបន្តិចចុះ។",
          actors: [
            {
              id: "lc-1a",
              characterId: "khmer_elder",
              x: -0.75,
              z: 0.15,
              facingYaw: 0.2,
              scale: 1.02,
              emotion: "bored",
              action: "sit_rest",
              isSpeaking: true,
            },
            {
              id: "lc-1b",
              characterId: "khmer_grandma",
              x: 0.85,
              z: 0.1,
              facingYaw: -0.35,
              scale: 1.0,
              emotion: "disgusted",
              action: "turn_away",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "lc-2",
          titleKm: "ចៅៗរត់មកលោតលេង",
          durationSec: 5,
          backgroundId: "rice_field",
          cameraPreset: "closeup_speaker",
          subtitleText: "តាៗ! យាយៗ! តោះទៅរាំលេងក្រោមដើមត្នោតជាមួយពួកចៅទៅ!",
          actors: [
            {
              id: "lc-2a",
              characterId: "khmer_kid",
              x: -0.45,
              z: 0.25,
              facingYaw: 0.15,
              scale: 0.9,
              emotion: "joy_happy",
              action: "cheer_hop",
              isSpeaking: true,
            },
            {
              id: "lc-2b",
              characterId: "khmer_krama_boy",
              x: 0.7,
              z: 0.15,
              facingYaw: -0.25,
              scale: 0.9,
              emotion: "joy_happy",
              action: "wave",
              isSpeaking: false,
            },
          ],
        },
        {
          id: "lc-3",
          titleKm: "សើចសប្បាយជុំគ្រួសារ",
          durationSec: 5.5,
          backgroundId: "bamboo_moon",
          cameraPreset: "wide",
          subtitleText: "ហាហា! តាអស់ងងុយហើយ! តោះរាំទាំងអស់គ្នាក្រោមពន្លឺព្រះចន្ទ!",
          actors: [
            {
              id: "lc-3a",
              characterId: "khmer_elder",
              x: -1.15,
              z: 0.1,
              facingYaw: 0.25,
              scale: 1.0,
              emotion: "joy_happy",
              action: "dance",
              isSpeaking: true,
            },
            {
              id: "lc-3b",
              characterId: "khmer_grandma",
              x: 0.0,
              z: -0.1,
              facingYaw: 0,
              scale: 1.0,
              emotion: "joy_happy",
              action: "dance",
              isSpeaking: false,
            },
            {
              id: "lc-3c",
              characterId: "khmer_kid",
              x: 1.15,
              z: 0.15,
              facingYaw: -0.25,
              scale: 0.9,
              emotion: "surprised",
              action: "cheer_hop",
              isSpeaking: false,
            },
          ],
        },
      ],
    };
  }

  return createDefaultStory3DProject();
}

/**
 * Computes black fade overlay opacity (0 clear .. 1 black) for smooth cinematic transitions
 * at the very start and end of each scene.
 */
export function computeSceneTransitionOpacity(
  localTimeSec: number,
  sceneDurationSec: number,
  fadeSec = 0.42
): number {
  const safeDur = Math.max(1, sceneDurationSec);
  const f = Math.min(fadeSec, safeDur * 0.25);
  if (localTimeSec < f) {
    return Math.max(0, Math.min(1, 1 - localTimeSec / f));
  }
  const rem = safeDur - localTimeSec;
  if (rem < f) {
    return Math.max(0, Math.min(1, 1 - rem / f));
  }
  return 0;
}

function formatSrtTimestamp(sec: number): string {
  const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const ms = Math.floor((safe - Math.floor(safe)) * 1000);
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function exportStorySrt(scenes: readonly Story3DScene[]): string {
  const blocks: string[] = [];
  let cursor = 0;
  let seq = 1;
  for (const sc of scenes) {
    const dur = Math.max(1, sc.durationSec);
    const text = sc.subtitleText.trim();
    if (text) {
      const speaker = sc.actors.find((a) => a.isSpeaking);
      const prefix = speaker ? `[${getStory3DCharacterMeta(speaker.characterId).nameKm}] ` : "";
      blocks.push(
        `${seq}\n${formatSrtTimestamp(cursor)} --> ${formatSrtTimestamp(cursor + dur)}\n${prefix}${text}`
      );
      seq += 1;
    }
    cursor += dur;
  }
  return blocks.join("\n\n");
}

