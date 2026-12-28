import type { DollEmotion } from "./emotionCatalog.ts";

export const DIALOGUE_MICRO_CUE_SCHEMA_ASSET =
  "/assets/aistudio/gemini-code-1798291636842_5df83614.json";

export const DIALOGUE_MICRO_CUE_SAMPLE_ASSET =
  "/assets/aistudio/gemini-code-1798291641232_0ab8e7eb.json";

export enum AgeCultureProfileEnum {
  khmer_cultural = "khmer_cultural",
  youth_young_adult = "youth_young_adult",
  middle_aged_adult = "middle_aged_adult",
  elderly_senior = "elderly_senior",
}

export enum DialogueActionEnum {
  asking = "asking",
  answering = "answering",
  interrupting = "interrupting",
  active_listening = "active_listening",
  pausing_to_think = "pausing_to_think",
  hesitating = "hesitating",
  clarifying = "clarifying",
  arguing = "arguing",
  comforting = "comforting",
  confessing = "confessing",
  hiding_or_evading = "hiding_or_evading",
  agreeing = "agreeing",
}

export enum EyeLineActionEnum {
  direct_eye_contact = "direct_eye_contact",
  averting_gaze = "averting_gaze",
  looking_down = "looking_down",
  rapid_blinking = "rapid_blinking",
  slow_blink = "slow_blink",
  staring = "staring",
  polite_lowered_gaze_for_elders = "polite_lowered_gaze_for_elders",
  warm_soft_eyes_crow_feet = "warm_soft_eyes_crow_feet",
  slight_squint_looking_closely = "slight_squint_looking_closely",
  steady_composed_eye_contact = "steady_composed_eye_contact",
}

export enum FacialActionEnum {
  furrowing_brows = "furrowing_brows",
  raising_eyebrows = "raising_eyebrows",
  lip_biting = "lip_biting",
  pressing_lips = "pressing_lips",
  smirking_half_smile = "smirking_half_smile",
  swallowing = "swallowing",
  soft_shy_smile_covering_mouth = "soft_shy_smile_covering_mouth",
  playful_smirk_eye_roll = "playful_smirk_eye_roll",
}

export enum BreathingActionEnum {
  sighing = "sighing",
  deep_inhale = "deep_inhale",
  controlled_quiet_sigh = "controlled_quiet_sigh",
  deep_reflective_breath_before_story = "deep_reflective_breath_before_story",
  shallow_inhale_before_speaking = "shallow_inhale_before_speaking",
  quiet_exhale_dropping_tension = "quiet_exhale_dropping_tension",
}

export enum HeadMotionEnum {
  nodding = "nodding",
  shaking_head = "shaking_head",
  tilting_head = "tilting_head",
  tilting_head_back = "tilting_head_back",
  bowing_head = "bowing_head",
  turning_head_to_look = "turning_head_to_look",
  snapping_head_back = "snapping_head_back",
  quick_head_turn = "quick_head_turn",
  slow_wise_nodding_slight_tilt = "slow_wise_nodding_slight_tilt",
  leaning_head_forward_to_listen = "leaning_head_forward_to_listen",
}

export enum HandGestureEnum {
  pointing = "pointing",
  raising_palm = "raising_palm",
  waving = "waving",
  clenching_fists = "clenching_fists",
  stroking_chin = "stroking_chin",
  running_hand_through_hair = "running_hand_through_hair",
  rubbing_fingers = "rubbing_fingers",
  tapping_fingers = "tapping_fingers",
  crossing_arms = "crossing_arms",
  covering_face = "covering_face",
  handing_over_or_receiving = "handing_over_or_receiving",
  sampeah_chest_peers = "sampeah_chest_peers",
  sampeah_chin_mouth_bow_elders = "sampeah_chin_mouth_bow_elders",
  sampeah_forehead_monk_royalty = "sampeah_forehead_monk_royalty",
  handing_receiving_both_hands_polite = "handing_receiving_both_hands_polite",
  expressive_fast_hand_gestures = "expressive_fast_hand_gestures",
  fist_bump_or_high_five = "fist_bump_or_high_five",
  pulling_out_one_earbud = "pulling_out_one_earbud",
  measured_calm_hand_gestures = "measured_calm_hand_gestures",
  rubbing_temple_or_chin = "rubbing_temple_or_chin",
  setting_down_cup_firmly = "setting_down_cup_firmly",
  gentle_pat_shoulder_or_arm = "gentle_pat_shoulder_or_arm",
  resting_hand_on_knee_or_cane = "resting_hand_on_knee_or_cane",
}

export enum PostureActionEnum {
  sitting_upright = "sitting_upright",
  leaning_back = "leaning_back",
  leaning_forward = "leaning_forward",
  standing_firmly = "standing_firmly",
  pacing = "pacing",
  stopping_abruptly = "stopping_abruptly",
  dropping_shoulders = "dropping_shoulders",
  shrugging = "shrugging",
  turning_away = "turning_away",
  sitting_down = "sitting_down",
  standing_up = "standing_up",
  hugging = "hugging",
  walking_slightly_bowed_past_elders = "walking_slightly_bowed_past_elders",
  khmer_seated_legs_tucked = "khmer_seated_legs_tucked",
  slouching_leaning_elbow = "slouching_leaning_elbow",
  laughing_freely_leaning_back = "laughing_freely_leaning_back",
  upright_grounded_posture = "upright_grounded_posture",
  slow_steady_steps = "slow_steady_steps",
}

export enum EverydayActionEnum {
  none = "none",
  sipping = "sipping",
  eating = "eating",
  opening_closing_door = "opening_closing_door",
  checking_phone = "checking_phone",
  writing_typing = "writing_typing",
  reading = "reading",
  folding_clothes = "folding_clothes",
  looking_in_mirror = "looking_in_mirror",
  adjusting_outfit = "adjusting_outfit",
  glancing_phone_while_talking = "glancing_phone_while_talking",
}

export enum TurnIntentEnum {
  question = "question",
  challenge = "challenge",
  confession = "confession",
  interruption = "interruption",
  reassurance = "reassurance",
  closure = "closure",
}

export enum ResolutionStateEnum {
  escalating = "escalating",
  de_escalating = "de_escalating",
  aligned = "aligned",
  unresolved = "unresolved",
  ruptured = "ruptured",
}

export interface DialogueMicroCues {
  eye_line: EyeLineActionEnum;
  facial_action: FacialActionEnum;
  breathing: BreathingActionEnum;
  head_motion: HeadMotionEnum;
  hand_gesture: HandGestureEnum;
  posture: PostureActionEnum;
  everyday_action: EverydayActionEnum;
}

export interface CharacterTurnSpec {
  character_id: "A" | "B";
  screen_side: "LEFT" | "RIGHT";
  role_profile: AgeCultureProfileEnum;
  dialogue_action: DialogueActionEnum;
  micro_cues: DialogueMicroCues;
}

export interface DialogueSceneLock {
  aspect_ratio: "16:9";
  left_character: "A";
  right_character: "B";
  camera_rule: "180_degree_rule";
}

export interface TurnHandoffSpec {
  intent_a_to_b: TurnIntentEnum;
  dialogue_action: DialogueActionEnum;
  resolution_state: ResolutionStateEnum;
}

export interface TwoCharacterDialogueRoundSpec {
  round_id: number;
  scene_lock: DialogueSceneLock;
  speaker_a: CharacterTurnSpec;
  speaker_b: CharacterTurnSpec;
  turn_handoff: TurnHandoffSpec;
}

export interface ActorDialogueMicroOverride {
  role_profile?: AgeCultureProfileEnum;
  dialogue_action?: DialogueActionEnum;
  micro_cues?: Partial<DialogueMicroCues>;
}

export interface DialogueCueMeta {
  labelKm: string;
  promptEn: string;
}

export interface AgeCultureDialogueProfileMeta {
  id: AgeCultureProfileEnum;
  labelKm: string;
  shortLabelKm: string;
  descriptionKm: string;
  defaultDialogueAction: DialogueActionEnum;
  defaultMicroCues: DialogueMicroCues;
  preferredDialogueActions: readonly DialogueActionEnum[];
  preferredEyeLines: readonly EyeLineActionEnum[];
  preferredFacialActions: readonly FacialActionEnum[];
  preferredBreathingActions: readonly BreathingActionEnum[];
  preferredHeadMotions: readonly HeadMotionEnum[];
  preferredHandGestures: readonly HandGestureEnum[];
  preferredPostures: readonly PostureActionEnum[];
  preferredEverydayActions: readonly EverydayActionEnum[];
}

export interface CharacterDialogueMicroBrain {
  roleProfile: AgeCultureProfileEnum;
  roleLabelKm: string;
  roleShortLabelKm: string;
  defaultDialogueAction: DialogueActionEnum;
  defaultMicroCues: DialogueMicroCues;
  preferredDialogueActions: readonly DialogueActionEnum[];
  preferredEyeLines: readonly EyeLineActionEnum[];
  preferredFacialActions: readonly FacialActionEnum[];
  preferredBreathingActions: readonly BreathingActionEnum[];
  preferredHeadMotions: readonly HeadMotionEnum[];
  preferredHandGestures: readonly HandGestureEnum[];
  preferredPostures: readonly PostureActionEnum[];
  preferredEverydayActions: readonly EverydayActionEnum[];
  allCategories: {
    dialogueActions: readonly DialogueActionEnum[];
    eyeLines: readonly EyeLineActionEnum[];
    facialActions: readonly FacialActionEnum[];
    breathingActions: readonly BreathingActionEnum[];
    headMotions: readonly HeadMotionEnum[];
    handGestures: readonly HandGestureEnum[];
    postures: readonly PostureActionEnum[];
    everydayActions: readonly EverydayActionEnum[];
  };
  sourceSchemaAsset: string;
  sourceSampleAsset: string;
}

export const DEFAULT_DIALOGUE_SCENE_LOCK: Readonly<DialogueSceneLock> = {
  aspect_ratio: "16:9",
  left_character: "A",
  right_character: "B",
  camera_rule: "180_degree_rule",
};

export const AGE_CULTURE_ORDER: readonly AgeCultureProfileEnum[] = [
  AgeCultureProfileEnum.khmer_cultural,
  AgeCultureProfileEnum.youth_young_adult,
  AgeCultureProfileEnum.middle_aged_adult,
  AgeCultureProfileEnum.elderly_senior,
];

export const DIALOGUE_ACTION_ORDER: readonly DialogueActionEnum[] = Object.values(
  DialogueActionEnum
);
export const EYE_LINE_ACTION_ORDER: readonly EyeLineActionEnum[] = Object.values(
  EyeLineActionEnum
);
export const FACIAL_ACTION_ORDER: readonly FacialActionEnum[] = Object.values(
  FacialActionEnum
);
export const BREATHING_ACTION_ORDER: readonly BreathingActionEnum[] = Object.values(
  BreathingActionEnum
);
export const HEAD_MOTION_ORDER: readonly HeadMotionEnum[] = Object.values(
  HeadMotionEnum
);
export const HAND_GESTURE_ORDER: readonly HandGestureEnum[] = Object.values(
  HandGestureEnum
);
export const POSTURE_ACTION_ORDER: readonly PostureActionEnum[] = Object.values(
  PostureActionEnum
);
export const EVERYDAY_ACTION_ORDER: readonly EverydayActionEnum[] = Object.values(
  EverydayActionEnum
);
export const TURN_INTENT_ORDER: readonly TurnIntentEnum[] = Object.values(
  TurnIntentEnum
);
export const RESOLUTION_STATE_ORDER: readonly ResolutionStateEnum[] = Object.values(
  ResolutionStateEnum
);

export const DIALOGUE_ACTION_META: Readonly<Record<DialogueActionEnum, DialogueCueMeta>> = {
  [DialogueActionEnum.asking]: {
    labelKm: "សួរ",
    promptEn: "asking an engaged question",
  },
  [DialogueActionEnum.answering]: {
    labelKm: "ឆ្លើយ",
    promptEn: "answering thoughtfully",
  },
  [DialogueActionEnum.interrupting]: {
    labelKm: "កាត់សម្ដី",
    promptEn: "interrupting urgently mid-sentence",
  },
  [DialogueActionEnum.active_listening]: {
    labelKm: "ស្ដាប់យកចិត្តទុកដាក់",
    promptEn: "actively listening with attentive presence",
  },
  [DialogueActionEnum.pausing_to_think]: {
    labelKm: "ផ្អាកគិត",
    promptEn: "pausing briefly to think before speaking",
  },
  [DialogueActionEnum.hesitating]: {
    labelKm: "រារែក",
    promptEn: "hesitating cautiously before responding",
  },
  [DialogueActionEnum.clarifying]: {
    labelKm: "បញ្ជាក់បន្ថែម",
    promptEn: "clarifying a point calmly",
  },
  [DialogueActionEnum.arguing]: {
    labelKm: "ប្រកែក",
    promptEn: "arguing intensely across the dialogue beat",
  },
  [DialogueActionEnum.comforting]: {
    labelKm: "លួងលោម",
    promptEn: "comforting gently with warmth",
  },
  [DialogueActionEnum.confessing]: {
    labelKm: "សារភាព",
    promptEn: "confessing honestly with vulnerability",
  },
  [DialogueActionEnum.hiding_or_evading]: {
    labelKm: "លាក់បាំង/គេចវេស",
    promptEn: "evading the question subtly",
  },
  [DialogueActionEnum.agreeing]: {
    labelKm: "យល់ព្រម",
    promptEn: "agreeing warmly",
  },
};

export const EYE_LINE_META: Readonly<Record<EyeLineActionEnum, DialogueCueMeta>> = {
  [EyeLineActionEnum.direct_eye_contact]: {
    labelKm: "សម្លឹងចំភ្នែក",
    promptEn: "direct eye contact",
  },
  [EyeLineActionEnum.averting_gaze]: {
    labelKm: "បង្វែរខ្សែភ្នែក",
    promptEn: "averting gaze briefly",
  },
  [EyeLineActionEnum.looking_down]: {
    labelKm: "ឱនមើលចុះក្រោម",
    promptEn: "looking down softly",
  },
  [EyeLineActionEnum.rapid_blinking]: {
    labelKm: "ព្រិចភ្នែកញាប់",
    promptEn: "rapid blinking",
  },
  [EyeLineActionEnum.slow_blink]: {
    labelKm: "ព្រិចភ្នែកយឺតៗ",
    promptEn: "slow calm blink",
  },
  [EyeLineActionEnum.staring]: {
    labelKm: "សម្លឹងឥតព្រិច",
    promptEn: "steady unblinking stare",
  },
  [EyeLineActionEnum.polite_lowered_gaze_for_elders]: {
    labelKm: "ខ្សែភ្នែកឱនគោរពចាស់ទុំ",
    promptEn: "polite lowered gaze showing respect for elders",
  },
  [EyeLineActionEnum.warm_soft_eyes_crow_feet]: {
    labelKm: "ភ្នែកទន់ភ្លន់កក់ក្ដៅ",
    promptEn: "warm soft eyes with gentle laugh lines",
  },
  [EyeLineActionEnum.slight_squint_looking_closely]: {
    labelKm: "សម្លឹងពិនិត្យជិតៗ",
    promptEn: "slight squint looking closely",
  },
  [EyeLineActionEnum.steady_composed_eye_contact]: {
    labelKm: "ខ្សែភ្នែកនឹងនរច្បាស់លាស់",
    promptEn: "steady composed eye contact",
  },
};

export const FACIAL_ACTION_META: Readonly<Record<FacialActionEnum, DialogueCueMeta>> = {
  [FacialActionEnum.furrowing_brows]: {
    labelKm: "ជ្រួញចិញ្ចើម",
    promptEn: "furrowing brows",
  },
  [FacialActionEnum.raising_eyebrows]: {
    labelKm: "លើកចិញ្ចើម",
    promptEn: "raising eyebrows",
  },
  [FacialActionEnum.lip_biting]: {
    labelKm: "ខាំបបូរមាត់",
    promptEn: "subtly biting lower lip",
  },
  [FacialActionEnum.pressing_lips]: {
    labelKm: "សង្កត់បបូរមាត់",
    promptEn: "gently pressing lips together",
  },
  [FacialActionEnum.smirking_half_smile]: {
    labelKm: "ញញឹមចុងមាត់",
    promptEn: "subtle half-smile smirk",
  },
  [FacialActionEnum.swallowing]: {
    labelKm: "លេបទឹកមាត់",
    promptEn: "nervous swallow before speaking",
  },
  [FacialActionEnum.soft_shy_smile_covering_mouth]: {
    labelKm: "ញញឹមខ្មាសបិទមាត់",
    promptEn: "soft shy Khmer smile while gently covering mouth",
  },
  [FacialActionEnum.playful_smirk_eye_roll]: {
    labelKm: "ញញឹមលេងសើច&ក្រឡេកភ្នែក",
    promptEn: "playful smirk with a quick light eye roll",
  },
};

export const BREATHING_ACTION_META: Readonly<Record<BreathingActionEnum, DialogueCueMeta>> = {
  [BreathingActionEnum.sighing]: {
    labelKm: "ដកដង្ហើមធំ",
    promptEn: "soft audible sigh",
  },
  [BreathingActionEnum.deep_inhale]: {
    labelKm: "ស្រូបដង្ហើមជ្រៅ",
    promptEn: "deep steady inhale",
  },
  [BreathingActionEnum.controlled_quiet_sigh]: {
    labelKm: "ដកដង្ហើមធំស្ងប់ស្ងាត់",
    promptEn: "controlled quiet sigh",
  },
  [BreathingActionEnum.deep_reflective_breath_before_story]: {
    labelKm: "ដង្ហើមជ្រៅមុននិទានរឿង",
    promptEn: "deep reflective breath before sharing a story",
  },
  [BreathingActionEnum.shallow_inhale_before_speaking]: {
    labelKm: "ដង្ហើមខ្លីមុននិយាយ",
    promptEn: "quick shallow inhale before speaking",
  },
  [BreathingActionEnum.quiet_exhale_dropping_tension]: {
    labelKm: "ដកដង្ហើមចេញធូរស្រាល",
    promptEn: "quiet exhale releasing shoulder tension",
  },
};

export const HEAD_MOTION_META: Readonly<Record<HeadMotionEnum, DialogueCueMeta>> = {
  [HeadMotionEnum.nodding]: {
    labelKm: "ងក់ក្បាល",
    promptEn: "nodding attentively",
  },
  [HeadMotionEnum.shaking_head]: {
    labelKm: "ក្រវីក្បាល",
    promptEn: "shaking head gently",
  },
  [HeadMotionEnum.tilting_head]: {
    labelKm: "ផ្អៀងក្បាល",
    promptEn: "curiously tilting head",
  },
  [HeadMotionEnum.tilting_head_back]: {
    labelKm: "ងើយក្បាលទៅក្រោយ",
    promptEn: "tilting head back",
  },
  [HeadMotionEnum.bowing_head]: {
    labelKm: "ឱនក្បាលគោរព",
    promptEn: "bowing head respectfully",
  },
  [HeadMotionEnum.turning_head_to_look]: {
    labelKm: "ងាកក្បាលមើល",
    promptEn: "turning head smoothly to look",
  },
  [HeadMotionEnum.snapping_head_back]: {
    labelKm: "ងាកក្បាលថយរហ័ស",
    promptEn: "snapping head back in surprise",
  },
  [HeadMotionEnum.quick_head_turn]: {
    labelKm: "ងាកក្បាលលឿន",
    promptEn: "quick alert head turn",
  },
  [HeadMotionEnum.slow_wise_nodding_slight_tilt]: {
    labelKm: "ងក់ក្បាលយឺតៗដោយគតិបណ្ឌិត",
    promptEn: "slow wise nodding with a slight thoughtful tilt",
  },
  [HeadMotionEnum.leaning_head_forward_to_listen]: {
    labelKm: "លោនក្បាលស្ដាប់",
    promptEn: "leaning head slightly forward to listen closely",
  },
};

export const HAND_GESTURE_META: Readonly<Record<HandGestureEnum, DialogueCueMeta>> = {
  [HandGestureEnum.pointing]: {
    labelKm: "ចង្អុលដៃ",
    promptEn: "pointing decisively",
  },
  [HandGestureEnum.raising_palm]: {
    labelKm: "លើកបាតដៃ",
    promptEn: "raising an open palm",
  },
  [HandGestureEnum.waving]: {
    labelKm: "គ្រវីដៃ",
    promptEn: "waving warmly",
  },
  [HandGestureEnum.clenching_fists]: {
    labelKm: "ក្ដាប់ដៃ",
    promptEn: "clenching fists with tension",
  },
  [HandGestureEnum.stroking_chin]: {
    labelKm: "អង្អែលចង្កា",
    promptEn: "stroking chin thoughtfully",
  },
  [HandGestureEnum.running_hand_through_hair]: {
    labelKm: "សិតសក់ដោយដៃ",
    promptEn: "running a hand through hair",
  },
  [HandGestureEnum.rubbing_fingers]: {
    labelKm: "ត្រដុសម្រាមដៃ",
    promptEn: "rubbing fingers anxiously",
  },
  [HandGestureEnum.tapping_fingers]: {
    labelKm: "គោះម្រាមដៃ",
    promptEn: "tapping fingers impatiently",
  },
  [HandGestureEnum.crossing_arms]: {
    labelKm: "ឱបដៃ",
    promptEn: "crossing arms defensively",
  },
  [HandGestureEnum.covering_face]: {
    labelKm: "យកដៃបិទមុខ",
    promptEn: "covering face briefly",
  },
  [HandGestureEnum.handing_over_or_receiving]: {
    labelKm: "ហុចឬទទួលរបស់",
    promptEn: "handing over or receiving an item",
  },
  [HandGestureEnum.sampeah_chest_peers]: {
    labelKm: "សំពះត្រឹមទ្រូង (មិត្តភក្ដិ)",
    promptEn: "Khmer sampeah at chest height for peers",
  },
  [HandGestureEnum.sampeah_chin_mouth_bow_elders]: {
    labelKm: "សំពះត្រឹមមាត់/ចង្កា (ចាស់ទុំ)",
    promptEn: "Khmer sampeah at chin/mouth height bowing respectfully to elders",
  },
  [HandGestureEnum.sampeah_forehead_monk_royalty]: {
    labelKm: "សំពះត្រឹមថ្ងាស (ព្រះសង្ឃ/ក្សត្រ)",
    promptEn: "Khmer sampeah at forehead height for monks and royalty",
  },
  [HandGestureEnum.handing_receiving_both_hands_polite]: {
    labelKm: "ហុច/ទទួលដោយដៃទាំងពីរ",
    promptEn: "politely handing or receiving with both hands",
  },
  [HandGestureEnum.expressive_fast_hand_gestures]: {
    labelKm: "កាយវិការដៃរហ័សរស់រវើក",
    promptEn: "expressive fast hand gestures",
  },
  [HandGestureEnum.fist_bump_or_high_five]: {
    labelKm: "ប៉ះកណ្ដាប់ដៃ/ទះដៃ",
    promptEn: "friendly fist bump or high five",
  },
  [HandGestureEnum.pulling_out_one_earbud]: {
    labelKm: "ដោះកាសម្ខាងចេញ",
    promptEn: "pulling out one earbud to listen",
  },
  [HandGestureEnum.measured_calm_hand_gestures]: {
    labelKm: "កាយវិការដៃស្ងប់ស្ងាត់&ច្បាស់",
    promptEn: "measured calm hand gestures",
  },
  [HandGestureEnum.rubbing_temple_or_chin]: {
    labelKm: "ញីសៀតផ្កាឬចង្កា",
    promptEn: "rubbing temple or chin while thinking",
  },
  [HandGestureEnum.setting_down_cup_firmly]: {
    labelKm: "ដាក់ពែងចុះម៉ឺងម៉ាត់",
    promptEn: "setting down a cup firmly",
  },
  [HandGestureEnum.gentle_pat_shoulder_or_arm]: {
    labelKm: "ទះស្មា/ដៃថ្នមៗ",
    promptEn: "gentle reassuring pat on shoulder or arm",
  },
  [HandGestureEnum.resting_hand_on_knee_or_cane]: {
    labelKm: "ដាក់ដៃលើជង្គង់ឬឈើច្រត់",
    promptEn: "resting hand calmly on knee or wooden cane",
  },
};

export const POSTURE_ACTION_META: Readonly<Record<PostureActionEnum, DialogueCueMeta>> = {
  [PostureActionEnum.sitting_upright]: {
    labelKm: "អង្គុយត្រង់ខ្លួន",
    promptEn: "sitting upright",
  },
  [PostureActionEnum.leaning_back]: {
    labelKm: "ផ្អែកទៅក្រោយ",
    promptEn: "leaning back comfortably",
  },
  [PostureActionEnum.leaning_forward]: {
    labelKm: "លោនខ្លួនទៅមុខ",
    promptEn: "leaning forward intently",
  },
  [PostureActionEnum.standing_firmly]: {
    labelKm: "ឈរមាំទាំ",
    promptEn: "standing firmly",
  },
  [PostureActionEnum.pacing]: {
    labelKm: "ដើរទៅមក",
    promptEn: "pacing thoughtfully",
  },
  [PostureActionEnum.stopping_abruptly]: {
    labelKm: "ឈប់ងក់ភ្លាម",
    promptEn: "stopping abruptly",
  },
  [PostureActionEnum.dropping_shoulders]: {
    labelKm: "ទម្លាក់ស្មា",
    promptEn: "dropping shoulders softly",
  },
  [PostureActionEnum.shrugging]: {
    labelKm: "ញាក់ស្មា",
    promptEn: "subtle shoulder shrug",
  },
  [PostureActionEnum.turning_away]: {
    labelKm: "បែរខ្នង/ងាកចេញ",
    promptEn: "turning body partially away",
  },
  [PostureActionEnum.sitting_down]: {
    labelKm: "អង្គុយចុះ",
    promptEn: "settling to sit down",
  },
  [PostureActionEnum.standing_up]: {
    labelKm: "ក្រោកឈរ",
    promptEn: "standing up smoothly",
  },
  [PostureActionEnum.hugging]: {
    labelKm: "ឱបគ្នា",
    promptEn: "warm comforting hug",
  },
  [PostureActionEnum.walking_slightly_bowed_past_elders]: {
    labelKm: "ដើរឱនខ្លួនបន្តិចកាត់មុខចាស់ទុំ",
    promptEn: "walking slightly bowed politely past elders",
  },
  [PostureActionEnum.khmer_seated_legs_tucked]: {
    labelKm: "អង្គុយបត់ជើងបែបខ្មែរ",
    promptEn: "traditional Khmer seated posture with legs neatly tucked",
  },
  [PostureActionEnum.slouching_leaning_elbow]: {
    labelKm: "អង្គុយផ្អែកកែងដៃ",
    promptEn: "relaxed slouch leaning on one elbow",
  },
  [PostureActionEnum.laughing_freely_leaning_back]: {
    labelKm: "សើចរីករាយផ្អែកក្រោយ",
    promptEn: "laughing freely while leaning back",
  },
  [PostureActionEnum.upright_grounded_posture]: {
    labelKm: "ឥរិយាបថត្រង់រឹងមាំ",
    promptEn: "upright grounded composed posture",
  },
  [PostureActionEnum.slow_steady_steps]: {
    labelKm: "ជំហានយឺតៗនឹងនរ",
    promptEn: "slow steady balanced steps",
  },
};

export const EVERYDAY_ACTION_META: Readonly<Record<EverydayActionEnum, DialogueCueMeta>> = {
  [EverydayActionEnum.none]: {
    labelKm: "គ្មាន",
    promptEn: "no background prop action",
  },
  [EverydayActionEnum.sipping]: {
    labelKm: "ក្រេបទឹក/តែ",
    promptEn: "sipping a warm drink",
  },
  [EverydayActionEnum.eating]: {
    labelKm: "ញ៉ាំអាហារ",
    promptEn: "eating naturally",
  },
  [EverydayActionEnum.opening_closing_door]: {
    labelKm: "បើក/បិទទ្វារ",
    promptEn: "opening or closing a door",
  },
  [EverydayActionEnum.checking_phone]: {
    labelKm: "ឆែកទូរស័ព្ទ",
    promptEn: "checking a phone",
  },
  [EverydayActionEnum.writing_typing]: {
    labelKm: "សរសេរ/វាយអក្សរ",
    promptEn: "writing or typing notes",
  },
  [EverydayActionEnum.reading]: {
    labelKm: "អានសៀវភៅ",
    promptEn: "reading quietly",
  },
  [EverydayActionEnum.folding_clothes]: {
    labelKm: "បត់ខោអាវ",
    promptEn: "folding clothes neatly",
  },
  [EverydayActionEnum.looking_in_mirror]: {
    labelKm: "ឆ្លុះកញ្ចក់",
    promptEn: "looking briefly in a mirror",
  },
  [EverydayActionEnum.adjusting_outfit]: {
    labelKm: "រៀបចំសម្លៀកបំពាក់",
    promptEn: "adjusting outfit neatly",
  },
  [EverydayActionEnum.glancing_phone_while_talking]: {
    labelKm: "ក្រឡេកមើលទូរស័ព្ទពេលនិយាយ",
    promptEn: "briefly glancing at a phone while talking",
  },
};

export const TURN_INTENT_META: Readonly<Record<TurnIntentEnum, DialogueCueMeta>> = {
  [TurnIntentEnum.question]: { labelKm: "សំណួរ", promptEn: "question" },
  [TurnIntentEnum.challenge]: { labelKm: "ប្រជែង/ជជែក", promptEn: "challenge" },
  [TurnIntentEnum.confession]: { labelKm: "សារភាព", promptEn: "confession" },
  [TurnIntentEnum.interruption]: { labelKm: "កាត់សម្ដី", promptEn: "interruption" },
  [TurnIntentEnum.reassurance]: { labelKm: "លួងលោម/ផ្ដល់ទំនុកចិត្ត", promptEn: "reassurance" },
  [TurnIntentEnum.closure]: { labelKm: "បញ្ចប់ជុំ", promptEn: "closure" },
};

export const RESOLUTION_STATE_META: Readonly<Record<ResolutionStateEnum, DialogueCueMeta>> = {
  [ResolutionStateEnum.escalating]: { labelKm: "ឡើងកម្ដៅ", promptEn: "escalating" },
  [ResolutionStateEnum.de_escalating]: { labelKm: "ថយកម្ដៅ", promptEn: "de-escalating" },
  [ResolutionStateEnum.aligned]: { labelKm: "ត្រូវគ្នា/យល់ស្រប", promptEn: "aligned" },
  [ResolutionStateEnum.unresolved]: { labelKm: "មិនទាន់ដាច់ស្រឡះ", promptEn: "unresolved" },
  [ResolutionStateEnum.ruptured]: { labelKm: "ប្រេះឆា", promptEn: "ruptured" },
};

export const SUGGESTED_EMOTION_BY_DIALOGUE_ACTION: Readonly<
  Record<DialogueActionEnum, DollEmotion>
> = {
  [DialogueActionEnum.asking]: "asking_probing",
  [DialogueActionEnum.answering]: "calm_peaceful",
  [DialogueActionEnum.interrupting]: "interrupting_eager",
  [DialogueActionEnum.active_listening]: "sympathetic_compassionate",
  [DialogueActionEnum.pausing_to_think]: "recalling_digressing",
  [DialogueActionEnum.hesitating]: "shy_bashful",
  [DialogueActionEnum.clarifying]: "clarifying_checking",
  [DialogueActionEnum.arguing]: "angry",
  [DialogueActionEnum.comforting]: "reassuring_soothing",
  [DialogueActionEnum.confessing]: "regretful",
  [DialogueActionEnum.hiding_or_evading]: "guilty",
  [DialogueActionEnum.agreeing]: "affirming_agreeing",
};

export const AGE_CULTURE_PROFILE_CATALOG: Readonly<
  Record<AgeCultureProfileEnum, AgeCultureDialogueProfileMeta>
> = {
  [AgeCultureProfileEnum.khmer_cultural]: {
    id: AgeCultureProfileEnum.khmer_cultural,
    labelKm: "វប្បធម៌ខ្មែរ",
    shortLabelKm: "ខ្មែរ",
    descriptionKm: "សំពះតាមឋានានុក្រម ខ្សែភ្នែកគោរព និងអង្គុយបត់ជើងបែបប្រពៃណីខ្មែរ",
    defaultDialogueAction: DialogueActionEnum.active_listening,
    defaultMicroCues: {
      eye_line: EyeLineActionEnum.polite_lowered_gaze_for_elders,
      facial_action: FacialActionEnum.soft_shy_smile_covering_mouth,
      breathing: BreathingActionEnum.controlled_quiet_sigh,
      head_motion: HeadMotionEnum.bowing_head,
      hand_gesture: HandGestureEnum.sampeah_chin_mouth_bow_elders,
      posture: PostureActionEnum.khmer_seated_legs_tucked,
      everyday_action: EverydayActionEnum.none,
    },
    preferredDialogueActions: [
      DialogueActionEnum.active_listening,
      DialogueActionEnum.comforting,
      DialogueActionEnum.answering,
      DialogueActionEnum.agreeing,
      DialogueActionEnum.asking,
    ],
    preferredEyeLines: [
      EyeLineActionEnum.polite_lowered_gaze_for_elders,
      EyeLineActionEnum.warm_soft_eyes_crow_feet,
      EyeLineActionEnum.steady_composed_eye_contact,
      EyeLineActionEnum.slow_blink,
    ],
    preferredFacialActions: [
      FacialActionEnum.soft_shy_smile_covering_mouth,
      FacialActionEnum.pressing_lips,
      FacialActionEnum.swallowing,
    ],
    preferredBreathingActions: [
      BreathingActionEnum.controlled_quiet_sigh,
      BreathingActionEnum.quiet_exhale_dropping_tension,
      BreathingActionEnum.deep_inhale,
    ],
    preferredHeadMotions: [
      HeadMotionEnum.bowing_head,
      HeadMotionEnum.nodding,
      HeadMotionEnum.leaning_head_forward_to_listen,
    ],
    preferredHandGestures: [
      HandGestureEnum.sampeah_chest_peers,
      HandGestureEnum.sampeah_chin_mouth_bow_elders,
      HandGestureEnum.sampeah_forehead_monk_royalty,
      HandGestureEnum.handing_receiving_both_hands_polite,
      HandGestureEnum.handing_over_or_receiving,
    ],
    preferredPostures: [
      PostureActionEnum.khmer_seated_legs_tucked,
      PostureActionEnum.walking_slightly_bowed_past_elders,
      PostureActionEnum.sitting_upright,
      PostureActionEnum.upright_grounded_posture,
    ],
    preferredEverydayActions: [
      EverydayActionEnum.none,
      EverydayActionEnum.sipping,
      EverydayActionEnum.folding_clothes,
      EverydayActionEnum.adjusting_outfit,
    ],
  },
  [AgeCultureProfileEnum.youth_young_adult]: {
    id: AgeCultureProfileEnum.youth_young_adult,
    labelKm: "វ័យក្មេង",
    shortLabelKm: "វ័យក្មេង",
    descriptionKm: "កាយវិការរស់រវើក រហ័សរហួន សួរនាំដោយចង់ដឹង និងលោនខ្លួនទៅមុខ",
    defaultDialogueAction: DialogueActionEnum.asking,
    defaultMicroCues: {
      eye_line: EyeLineActionEnum.direct_eye_contact,
      facial_action: FacialActionEnum.raising_eyebrows,
      breathing: BreathingActionEnum.shallow_inhale_before_speaking,
      head_motion: HeadMotionEnum.tilting_head,
      hand_gesture: HandGestureEnum.expressive_fast_hand_gestures,
      posture: PostureActionEnum.leaning_forward,
      everyday_action: EverydayActionEnum.none,
    },
    preferredDialogueActions: [
      DialogueActionEnum.asking,
      DialogueActionEnum.interrupting,
      DialogueActionEnum.agreeing,
      DialogueActionEnum.confessing,
      DialogueActionEnum.arguing,
    ],
    preferredEyeLines: [
      EyeLineActionEnum.direct_eye_contact,
      EyeLineActionEnum.rapid_blinking,
      EyeLineActionEnum.averting_gaze,
      EyeLineActionEnum.slight_squint_looking_closely,
    ],
    preferredFacialActions: [
      FacialActionEnum.raising_eyebrows,
      FacialActionEnum.playful_smirk_eye_roll,
      FacialActionEnum.lip_biting,
      FacialActionEnum.smirking_half_smile,
    ],
    preferredBreathingActions: [
      BreathingActionEnum.shallow_inhale_before_speaking,
      BreathingActionEnum.deep_inhale,
      BreathingActionEnum.sighing,
    ],
    preferredHeadMotions: [
      HeadMotionEnum.tilting_head,
      HeadMotionEnum.quick_head_turn,
      HeadMotionEnum.snapping_head_back,
      HeadMotionEnum.nodding,
    ],
    preferredHandGestures: [
      HandGestureEnum.expressive_fast_hand_gestures,
      HandGestureEnum.fist_bump_or_high_five,
      HandGestureEnum.pulling_out_one_earbud,
      HandGestureEnum.waving,
      HandGestureEnum.running_hand_through_hair,
      HandGestureEnum.pointing,
    ],
    preferredPostures: [
      PostureActionEnum.leaning_forward,
      PostureActionEnum.slouching_leaning_elbow,
      PostureActionEnum.laughing_freely_leaning_back,
      PostureActionEnum.shrugging,
      PostureActionEnum.pacing,
    ],
    preferredEverydayActions: [
      EverydayActionEnum.none,
      EverydayActionEnum.checking_phone,
      EverydayActionEnum.glancing_phone_while_talking,
      EverydayActionEnum.writing_typing,
      EverydayActionEnum.looking_in_mirror,
    ],
  },
  [AgeCultureProfileEnum.middle_aged_adult]: {
    id: AgeCultureProfileEnum.middle_aged_adult,
    labelKm: "វ័យកណ្តាល",
    shortLabelKm: "វ័យកណ្តាល",
    descriptionKm: "ខ្សែភ្នែកនឹងនរ កាយវិការដៃច្បាស់លាស់ ឥរិយាបថរឹងមាំ និងគិតគូរម៉ត់ចត់",
    defaultDialogueAction: DialogueActionEnum.clarifying,
    defaultMicroCues: {
      eye_line: EyeLineActionEnum.steady_composed_eye_contact,
      facial_action: FacialActionEnum.furrowing_brows,
      breathing: BreathingActionEnum.controlled_quiet_sigh,
      head_motion: HeadMotionEnum.leaning_head_forward_to_listen,
      hand_gesture: HandGestureEnum.measured_calm_hand_gestures,
      posture: PostureActionEnum.upright_grounded_posture,
      everyday_action: EverydayActionEnum.none,
    },
    preferredDialogueActions: [
      DialogueActionEnum.clarifying,
      DialogueActionEnum.answering,
      DialogueActionEnum.pausing_to_think,
      DialogueActionEnum.active_listening,
      DialogueActionEnum.hesitating,
      DialogueActionEnum.hiding_or_evading,
    ],
    preferredEyeLines: [
      EyeLineActionEnum.steady_composed_eye_contact,
      EyeLineActionEnum.slight_squint_looking_closely,
      EyeLineActionEnum.direct_eye_contact,
      EyeLineActionEnum.staring,
    ],
    preferredFacialActions: [
      FacialActionEnum.furrowing_brows,
      FacialActionEnum.pressing_lips,
      FacialActionEnum.smirking_half_smile,
      FacialActionEnum.swallowing,
    ],
    preferredBreathingActions: [
      BreathingActionEnum.controlled_quiet_sigh,
      BreathingActionEnum.quiet_exhale_dropping_tension,
      BreathingActionEnum.sighing,
    ],
    preferredHeadMotions: [
      HeadMotionEnum.leaning_head_forward_to_listen,
      HeadMotionEnum.turning_head_to_look,
      HeadMotionEnum.shaking_head,
      HeadMotionEnum.nodding,
    ],
    preferredHandGestures: [
      HandGestureEnum.measured_calm_hand_gestures,
      HandGestureEnum.rubbing_temple_or_chin,
      HandGestureEnum.setting_down_cup_firmly,
      HandGestureEnum.stroking_chin,
      HandGestureEnum.crossing_arms,
      HandGestureEnum.raising_palm,
      HandGestureEnum.tapping_fingers,
    ],
    preferredPostures: [
      PostureActionEnum.upright_grounded_posture,
      PostureActionEnum.standing_firmly,
      PostureActionEnum.leaning_back,
      PostureActionEnum.dropping_shoulders,
      PostureActionEnum.turning_away,
      PostureActionEnum.sitting_down,
      PostureActionEnum.standing_up,
    ],
    preferredEverydayActions: [
      EverydayActionEnum.none,
      EverydayActionEnum.sipping,
      EverydayActionEnum.eating,
      EverydayActionEnum.opening_closing_door,
      EverydayActionEnum.writing_typing,
      EverydayActionEnum.reading,
    ],
  },
  [AgeCultureProfileEnum.elderly_senior]: {
    id: AgeCultureProfileEnum.elderly_senior,
    labelKm: "មនុស្សចាស់",
    shortLabelKm: "មនុស្សចាស់",
    descriptionKm: "ភ្នែកកក់ក្ដៅ ដកដង្ហើមជ្រៅមុននិទានរឿង ងក់ក្បាលយឺតៗដោយគតិបណ្ឌិត",
    defaultDialogueAction: DialogueActionEnum.answering,
    defaultMicroCues: {
      eye_line: EyeLineActionEnum.warm_soft_eyes_crow_feet,
      facial_action: FacialActionEnum.pressing_lips,
      breathing: BreathingActionEnum.deep_reflective_breath_before_story,
      head_motion: HeadMotionEnum.slow_wise_nodding_slight_tilt,
      hand_gesture: HandGestureEnum.resting_hand_on_knee_or_cane,
      posture: PostureActionEnum.sitting_upright,
      everyday_action: EverydayActionEnum.none,
    },
    preferredDialogueActions: [
      DialogueActionEnum.answering,
      DialogueActionEnum.comforting,
      DialogueActionEnum.pausing_to_think,
      DialogueActionEnum.active_listening,
      DialogueActionEnum.agreeing,
    ],
    preferredEyeLines: [
      EyeLineActionEnum.warm_soft_eyes_crow_feet,
      EyeLineActionEnum.slow_blink,
      EyeLineActionEnum.looking_down,
      EyeLineActionEnum.steady_composed_eye_contact,
    ],
    preferredFacialActions: [
      FacialActionEnum.pressing_lips,
      FacialActionEnum.soft_shy_smile_covering_mouth,
      FacialActionEnum.furrowing_brows,
    ],
    preferredBreathingActions: [
      BreathingActionEnum.deep_reflective_breath_before_story,
      BreathingActionEnum.quiet_exhale_dropping_tension,
      BreathingActionEnum.sighing,
    ],
    preferredHeadMotions: [
      HeadMotionEnum.slow_wise_nodding_slight_tilt,
      HeadMotionEnum.nodding,
      HeadMotionEnum.tilting_head_back,
      HeadMotionEnum.bowing_head,
    ],
    preferredHandGestures: [
      HandGestureEnum.resting_hand_on_knee_or_cane,
      HandGestureEnum.gentle_pat_shoulder_or_arm,
      HandGestureEnum.measured_calm_hand_gestures,
      HandGestureEnum.rubbing_fingers,
      HandGestureEnum.covering_face,
    ],
    preferredPostures: [
      PostureActionEnum.sitting_upright,
      PostureActionEnum.slow_steady_steps,
      PostureActionEnum.hugging,
      PostureActionEnum.stopping_abruptly,
      PostureActionEnum.khmer_seated_legs_tucked,
    ],
    preferredEverydayActions: [
      EverydayActionEnum.none,
      EverydayActionEnum.sipping,
      EverydayActionEnum.reading,
      EverydayActionEnum.eating,
      EverydayActionEnum.folding_clothes,
    ],
  },
};

/** Exact sample Round 1 instance from gemini-code-1798291641232_0ab8e7eb.json */
export const SAMPLE_DIALOGUE_ROUND_1: TwoCharacterDialogueRoundSpec = {
  round_id: 1,
  scene_lock: {
    aspect_ratio: "16:9",
    left_character: "A",
    right_character: "B",
    camera_rule: "180_degree_rule",
  },
  speaker_a: {
    character_id: "A",
    screen_side: "LEFT",
    role_profile: AgeCultureProfileEnum.youth_young_adult,
    dialogue_action: DialogueActionEnum.asking,
    micro_cues: {
      eye_line: EyeLineActionEnum.direct_eye_contact,
      facial_action: FacialActionEnum.raising_eyebrows,
      breathing: BreathingActionEnum.shallow_inhale_before_speaking,
      head_motion: HeadMotionEnum.tilting_head,
      hand_gesture: HandGestureEnum.expressive_fast_hand_gestures,
      posture: PostureActionEnum.leaning_forward,
      everyday_action: EverydayActionEnum.none,
    },
  },
  speaker_b: {
    character_id: "B",
    screen_side: "RIGHT",
    role_profile: AgeCultureProfileEnum.elderly_senior,
    dialogue_action: DialogueActionEnum.answering,
    micro_cues: {
      eye_line: EyeLineActionEnum.warm_soft_eyes_crow_feet,
      facial_action: FacialActionEnum.pressing_lips,
      breathing: BreathingActionEnum.deep_reflective_breath_before_story,
      head_motion: HeadMotionEnum.slow_wise_nodding_slight_tilt,
      hand_gesture: HandGestureEnum.resting_hand_on_knee_or_cane,
      posture: PostureActionEnum.sitting_upright,
      everyday_action: EverydayActionEnum.none,
    },
  },
  turn_handoff: {
    intent_a_to_b: TurnIntentEnum.question,
    dialogue_action: DialogueActionEnum.answering,
    resolution_state: ResolutionStateEnum.aligned,
  },
};

export function inferAgeCultureProfile(
  characterId: string,
  archetypeKm?: string
): AgeCultureProfileEnum {
  const id = characterId.toLowerCase();
  const arch = (archetypeKm ?? "").toLowerCase();

  if (
    id.includes("elder") ||
    id.includes("grandma") ||
    id.includes("grandpa") ||
    id.includes("senior_68") ||
    id.includes("senior_69") ||
    id.includes("83y") ||
    id.includes("70y") ||
    id.includes("75y") ||
    arch.includes("ចាស់") ||
    arch.includes("តា") ||
    arch.includes("យាយ") ||
    arch.includes("ព្រឹទ្ធាចារ្យ")
  ) {
    return AgeCultureProfileEnum.elderly_senior;
  }

  if (
    id.includes("apsara") ||
    id.includes("hanuman") ||
    id.includes("monk") ||
    id.includes("krong") ||
    id.includes("neak") ||
    id.includes("krama") ||
    id.includes("khmer_royal") ||
    id.includes("khmer_bride") ||
    id.includes("khmer_groom") ||
    id.includes("khmer_traditional") ||
    id.includes("khmer_classic") ||
    id.includes("golden_khmer") ||
    id.includes("sampot") ||
    id.includes("chbab") ||
    id.includes("temple") ||
    arch.includes("សុភាពរាបសា") ||
    arch.includes("ប្រពៃណី") ||
    arch.includes("វប្បធម៌") ||
    arch.includes("ព្រះសង្ឃ")
  ) {
    return AgeCultureProfileEnum.khmer_cultural;
  }

  if (
    id.includes("baby") ||
    id.includes("toddler") ||
    id.includes("boy_5y") ||
    id.includes("girl_5y") ||
    id.includes("_kid") ||
    id.includes("kid_") ||
    id.includes("child") ||
    id.includes("teen") ||
    id.includes("student") ||
    id.includes("youth") ||
    id.includes("_18y") ||
    id.includes("_19y") ||
    id.includes("_20y") ||
    id.includes("_21y") ||
    id.includes("_22y") ||
    id.includes("_23y") ||
    id.includes("_24y") ||
    id.includes("_25y") ||
    arch.includes("ក្មេង") ||
    arch.includes("យុវ") ||
    arch.includes("សិស្ស")
  ) {
    return AgeCultureProfileEnum.youth_young_adult;
  }

  return AgeCultureProfileEnum.middle_aged_adult;
}

export function buildDialogueMicroBrainForCharacter(
  characterId: string,
  kind: "doll" | "wildlife" | "vehicle",
  archetypeKm?: string
): CharacterDialogueMicroBrain | null {
  if (kind !== "doll") return null;
  const roleProfile = inferAgeCultureProfile(characterId, archetypeKm);
  const meta = AGE_CULTURE_PROFILE_CATALOG[roleProfile];
  return {
    roleProfile,
    roleLabelKm: meta.labelKm,
    roleShortLabelKm: meta.shortLabelKm,
    defaultDialogueAction: meta.defaultDialogueAction,
    defaultMicroCues: { ...meta.defaultMicroCues },
    preferredDialogueActions: meta.preferredDialogueActions,
    preferredEyeLines: meta.preferredEyeLines,
    preferredFacialActions: meta.preferredFacialActions,
    preferredBreathingActions: meta.preferredBreathingActions,
    preferredHeadMotions: meta.preferredHeadMotions,
    preferredHandGestures: meta.preferredHandGestures,
    preferredPostures: meta.preferredPostures,
    preferredEverydayActions: meta.preferredEverydayActions,
    allCategories: {
      dialogueActions: DIALOGUE_ACTION_ORDER,
      eyeLines: EYE_LINE_ACTION_ORDER,
      facialActions: FACIAL_ACTION_ORDER,
      breathingActions: BREATHING_ACTION_ORDER,
      headMotions: HEAD_MOTION_ORDER,
      handGestures: HAND_GESTURE_ORDER,
      postures: POSTURE_ACTION_ORDER,
      everydayActions: EVERYDAY_ACTION_ORDER,
    },
    sourceSchemaAsset: DIALOGUE_MICRO_CUE_SCHEMA_ASSET,
    sourceSampleAsset: DIALOGUE_MICRO_CUE_SAMPLE_ASSET,
  };
}

export function resolveEffectiveDialogueTurn(
  brain: CharacterDialogueMicroBrain,
  override?: ActorDialogueMicroOverride | null
): {
  role_profile: AgeCultureProfileEnum;
  dialogue_action: DialogueActionEnum;
  micro_cues: DialogueMicroCues;
} {
  const roleProfile =
    override?.role_profile && AGE_CULTURE_ORDER.includes(override.role_profile)
      ? override.role_profile
      : brain.roleProfile;
  const baseMeta = AGE_CULTURE_PROFILE_CATALOG[roleProfile];
  const baseCues =
    roleProfile === brain.roleProfile ? brain.defaultMicroCues : baseMeta.defaultMicroCues;
  const dialogueAction =
    override?.dialogue_action && DIALOGUE_ACTION_ORDER.includes(override.dialogue_action)
      ? override.dialogue_action
      : roleProfile === brain.roleProfile
      ? brain.defaultDialogueAction
      : baseMeta.defaultDialogueAction;

  return {
    role_profile: roleProfile,
    dialogue_action: dialogueAction,
    micro_cues: {
      eye_line: override?.micro_cues?.eye_line ?? baseCues.eye_line,
      facial_action: override?.micro_cues?.facial_action ?? baseCues.facial_action,
      breathing: override?.micro_cues?.breathing ?? baseCues.breathing,
      head_motion: override?.micro_cues?.head_motion ?? baseCues.head_motion,
      hand_gesture: override?.micro_cues?.hand_gesture ?? baseCues.hand_gesture,
      posture: override?.micro_cues?.posture ?? baseCues.posture,
      everyday_action: override?.micro_cues?.everyday_action ?? baseCues.everyday_action,
    },
  };
}

export function resolveDialogueMicroCuesForPhase(
  brain: CharacterDialogueMicroBrain | null | undefined,
  phase: string,
  isSpeaking: boolean
): { dialogueAction: DialogueActionEnum; microCues: DialogueMicroCues } | null {
  if (!brain) return null;
  const base = brain.defaultMicroCues;
  if (phase === "argue_fight") {
    return {
      dialogueAction: DialogueActionEnum.arguing,
      microCues: {
        ...base,
        eye_line: EyeLineActionEnum.staring,
        facial_action: FacialActionEnum.furrowing_brows,
        breathing: BreathingActionEnum.deep_inhale,
        head_motion: HeadMotionEnum.shaking_head,
        hand_gesture: HandGestureEnum.pointing,
        posture: PostureActionEnum.standing_firmly,
      },
    };
  }
  if (phase === "greet") {
    const isKhmerOrElder =
      brain.roleProfile === AgeCultureProfileEnum.khmer_cultural ||
      brain.roleProfile === AgeCultureProfileEnum.elderly_senior;
    return {
      dialogueAction: DialogueActionEnum.agreeing,
      microCues: {
        ...base,
        eye_line: isKhmerOrElder
          ? EyeLineActionEnum.polite_lowered_gaze_for_elders
          : EyeLineActionEnum.direct_eye_contact,
        head_motion: HeadMotionEnum.bowing_head,
        hand_gesture:
          brain.roleProfile === AgeCultureProfileEnum.khmer_cultural
            ? HandGestureEnum.sampeah_chin_mouth_bow_elders
            : HandGestureEnum.sampeah_chest_peers,
      },
    };
  }
  if (phase === "chat_speak" || isSpeaking) {
    return {
      dialogueAction:
        brain.roleProfile === AgeCultureProfileEnum.youth_young_adult
          ? DialogueActionEnum.asking
          : DialogueActionEnum.answering,
      microCues: {
        ...base,
        breathing:
          brain.roleProfile === AgeCultureProfileEnum.elderly_senior
            ? BreathingActionEnum.deep_reflective_breath_before_story
            : BreathingActionEnum.shallow_inhale_before_speaking,
      },
    };
  }
  if (phase === "chat_listen") {
    return {
      dialogueAction: DialogueActionEnum.active_listening,
      microCues: {
        ...base,
        head_motion:
          brain.roleProfile === AgeCultureProfileEnum.elderly_senior
            ? HeadMotionEnum.slow_wise_nodding_slight_tilt
            : HeadMotionEnum.leaning_head_forward_to_listen,
        breathing: BreathingActionEnum.quiet_exhale_dropping_tension,
      },
    };
  }
  if (phase === "solo_activity") {
    return {
      dialogueAction: DialogueActionEnum.pausing_to_think,
      microCues: {
        ...base,
        eye_line: EyeLineActionEnum.averting_gaze,
        head_motion: HeadMotionEnum.tilting_head,
      },
    };
  }
  if (phase === "farewell_stroll") {
    return {
      dialogueAction: DialogueActionEnum.agreeing,
      microCues: {
        ...base,
        hand_gesture: HandGestureEnum.waving,
        posture:
          brain.roleProfile === AgeCultureProfileEnum.elderly_senior
            ? PostureActionEnum.slow_steady_steps
            : PostureActionEnum.upright_grounded_posture,
      },
    };
  }
  return {
    dialogueAction: brain.defaultDialogueAction,
    microCues: { ...base },
  };
}

export function buildTwoCharacterDialogueRound(
  speakerABrain: CharacterDialogueMicroBrain,
  speakerBBrain: CharacterDialogueMicroBrain,
  options: {
    roundId?: number;
    speakerAOverride?: ActorDialogueMicroOverride | null;
    speakerBOverride?: ActorDialogueMicroOverride | null;
    intentAToB?: TurnIntentEnum;
    resolutionState?: ResolutionStateEnum;
  } = {}
): TwoCharacterDialogueRoundSpec {
  const turnA = resolveEffectiveDialogueTurn(speakerABrain, options.speakerAOverride);
  const turnB = resolveEffectiveDialogueTurn(speakerBBrain, options.speakerBOverride);
  const inferredIntent =
    options.intentAToB ??
    (turnA.dialogue_action === DialogueActionEnum.asking
      ? TurnIntentEnum.question
      : turnA.dialogue_action === DialogueActionEnum.arguing
      ? TurnIntentEnum.challenge
      : turnA.dialogue_action === DialogueActionEnum.confessing
      ? TurnIntentEnum.confession
      : turnA.dialogue_action === DialogueActionEnum.interrupting
      ? TurnIntentEnum.interruption
      : turnA.dialogue_action === DialogueActionEnum.comforting
      ? TurnIntentEnum.reassurance
      : TurnIntentEnum.closure);

  const inferredResolution =
    options.resolutionState ??
    (turnA.dialogue_action === DialogueActionEnum.arguing ||
    turnB.dialogue_action === DialogueActionEnum.arguing
      ? ResolutionStateEnum.escalating
      : turnA.dialogue_action === DialogueActionEnum.hiding_or_evading ||
        turnB.dialogue_action === DialogueActionEnum.hiding_or_evading
      ? ResolutionStateEnum.unresolved
      : turnA.dialogue_action === DialogueActionEnum.comforting ||
        turnB.dialogue_action === DialogueActionEnum.comforting
      ? ResolutionStateEnum.de_escalating
      : ResolutionStateEnum.aligned);

  return {
    round_id: Math.max(1, Math.floor(options.roundId ?? 1)),
    scene_lock: { ...DEFAULT_DIALOGUE_SCENE_LOCK },
    speaker_a: {
      character_id: "A",
      screen_side: "LEFT",
      role_profile: turnA.role_profile,
      dialogue_action: turnA.dialogue_action,
      micro_cues: turnA.micro_cues,
    },
    speaker_b: {
      character_id: "B",
      screen_side: "RIGHT",
      role_profile: turnB.role_profile,
      dialogue_action: turnB.dialogue_action,
      micro_cues: turnB.micro_cues,
    },
    turn_handoff: {
      intent_a_to_b: inferredIntent,
      dialogue_action: turnB.dialogue_action,
      resolution_state: inferredResolution,
    },
  };
}

export function validateTwoCharacterDialogueRound(
  round: unknown
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!round || typeof round !== "object") {
    return { valid: false, errors: ["round must be an object"] };
  }
  const r = round as Record<string, unknown>;
  if (typeof r.round_id !== "number" || !Number.isInteger(r.round_id) || r.round_id < 1) {
    errors.push("round_id must be an integer >= 1");
  }
  const lock = r.scene_lock as Record<string, unknown> | undefined;
  if (!lock || typeof lock !== "object") {
    errors.push("scene_lock is required");
  } else {
    if (lock.aspect_ratio !== "16:9") errors.push("scene_lock.aspect_ratio must be 16:9");
    if (lock.left_character !== "A") errors.push("scene_lock.left_character must be A");
    if (lock.right_character !== "B") errors.push("scene_lock.right_character must be B");
    if (lock.camera_rule !== "180_degree_rule") {
      errors.push("scene_lock.camera_rule must be 180_degree_rule");
    }
  }

  const checkTurn = (key: "speaker_a" | "speaker_b", expectedId: "A" | "B", expectedSide: "LEFT" | "RIGHT") => {
    const t = r[key] as Record<string, unknown> | undefined;
    if (!t || typeof t !== "object") {
      errors.push(`${key} is required`);
      return;
    }
    if (t.character_id !== expectedId) errors.push(`${key}.character_id must be ${expectedId}`);
    if (t.screen_side !== expectedSide) errors.push(`${key}.screen_side must be ${expectedSide}`);
    if (!AGE_CULTURE_ORDER.includes(t.role_profile as AgeCultureProfileEnum)) {
      errors.push(`${key}.role_profile invalid`);
    }
    if (!DIALOGUE_ACTION_ORDER.includes(t.dialogue_action as DialogueActionEnum)) {
      errors.push(`${key}.dialogue_action invalid`);
    }
    const c = t.micro_cues as Record<string, unknown> | undefined;
    if (!c || typeof c !== "object") {
      errors.push(`${key}.micro_cues is required`);
      return;
    }
    if (!EYE_LINE_ACTION_ORDER.includes(c.eye_line as EyeLineActionEnum)) {
      errors.push(`${key}.micro_cues.eye_line invalid`);
    }
    if (!FACIAL_ACTION_ORDER.includes(c.facial_action as FacialActionEnum)) {
      errors.push(`${key}.micro_cues.facial_action invalid`);
    }
    if (!BREATHING_ACTION_ORDER.includes(c.breathing as BreathingActionEnum)) {
      errors.push(`${key}.micro_cues.breathing invalid`);
    }
    if (!HEAD_MOTION_ORDER.includes(c.head_motion as HeadMotionEnum)) {
      errors.push(`${key}.micro_cues.head_motion invalid`);
    }
    if (!HAND_GESTURE_ORDER.includes(c.hand_gesture as HandGestureEnum)) {
      errors.push(`${key}.micro_cues.hand_gesture invalid`);
    }
    if (!POSTURE_ACTION_ORDER.includes(c.posture as PostureActionEnum)) {
      errors.push(`${key}.micro_cues.posture invalid`);
    }
    if (!EVERYDAY_ACTION_ORDER.includes(c.everyday_action as EverydayActionEnum)) {
      errors.push(`${key}.micro_cues.everyday_action invalid`);
    }
  };

  checkTurn("speaker_a", "A", "LEFT");
  checkTurn("speaker_b", "B", "RIGHT");

  const handoff = r.turn_handoff as Record<string, unknown> | undefined;
  if (!handoff || typeof handoff !== "object") {
    errors.push("turn_handoff is required");
  } else {
    if (!TURN_INTENT_ORDER.includes(handoff.intent_a_to_b as TurnIntentEnum)) {
      errors.push("turn_handoff.intent_a_to_b invalid");
    }
    if (!DIALOGUE_ACTION_ORDER.includes(handoff.dialogue_action as DialogueActionEnum)) {
      errors.push("turn_handoff.dialogue_action invalid");
    }
    if (!RESOLUTION_STATE_ORDER.includes(handoff.resolution_state as ResolutionStateEnum)) {
      errors.push("turn_handoff.resolution_state invalid");
    }
  }

  return { valid: errors.length === 0, errors };
}

export function describeDialogueMicroCuesPromptEn(
  turn: Pick<CharacterTurnSpec, "character_id" | "screen_side" | "role_profile" | "dialogue_action" | "micro_cues">
): string {
  const c = turn.micro_cues;
  const parts = [
    `Speaker ${turn.character_id} (${turn.screen_side}, ${turn.role_profile})`,
    DIALOGUE_ACTION_META[turn.dialogue_action].promptEn,
    EYE_LINE_META[c.eye_line].promptEn,
    FACIAL_ACTION_META[c.facial_action].promptEn,
    BREATHING_ACTION_META[c.breathing].promptEn,
    HEAD_MOTION_META[c.head_motion].promptEn,
    HAND_GESTURE_META[c.hand_gesture].promptEn,
    POSTURE_ACTION_META[c.posture].promptEn,
  ];
  if (c.everyday_action !== EverydayActionEnum.none) {
    parts.push(EVERYDAY_ACTION_META[c.everyday_action].promptEn);
  }
  return parts.join(", ");
}

export function describeDialogueRoundPromptEn(
  round: TwoCharacterDialogueRoundSpec
): string {
  const a = describeDialogueMicroCuesPromptEn(round.speaker_a);
  const b = describeDialogueMicroCuesPromptEn(round.speaker_b);
  return `two-character dialogue lock (${round.scene_lock.aspect_ratio}, A LEFT, B RIGHT, ${round.scene_lock.camera_rule}): ${a}; ${b}; handoff=${round.turn_handoff.intent_a_to_b}->${round.turn_handoff.dialogue_action} (${round.turn_handoff.resolution_state}).`;
}

export interface MicroCueAnimationHint {
  eyeBlinkBoost: number;
  headPitch: number;
  headYaw: number;
  headRoll: number;
  breathScale: number;
  posturePitch: number;
  armGestureAmp: number;
}

export function computeMicroCueAnimationHint(
  cues: DialogueMicroCues,
  timeSec: number
): MicroCueAnimationHint {
  const t = Number.isFinite(timeSec) ? timeSec : 0;
  let eyeBlinkBoost = 0;
  if (cues.eye_line === EyeLineActionEnum.rapid_blinking) eyeBlinkBoost = 0.7;
  else if (cues.eye_line === EyeLineActionEnum.slow_blink) eyeBlinkBoost = -0.35;

  let headPitch = 0;
  let headYaw = 0;
  let headRoll = 0;
  switch (cues.head_motion) {
    case HeadMotionEnum.nodding:
      headPitch = Math.sin(t * 3.8) * 0.09;
      break;
    case HeadMotionEnum.slow_wise_nodding_slight_tilt:
      headPitch = Math.sin(t * 1.9) * 0.06;
      headRoll = 0.07;
      break;
    case HeadMotionEnum.shaking_head:
      headYaw = Math.sin(t * 4.5) * 0.12;
      break;
    case HeadMotionEnum.tilting_head:
      headRoll = 0.11;
      break;
    case HeadMotionEnum.tilting_head_back:
      headPitch = -0.1;
      break;
    case HeadMotionEnum.bowing_head:
      headPitch = 0.16;
      break;
    case HeadMotionEnum.turning_head_to_look:
    case HeadMotionEnum.quick_head_turn:
      headYaw = 0.14;
      break;
    case HeadMotionEnum.snapping_head_back:
      headPitch = -0.09;
      break;
    case HeadMotionEnum.leaning_head_forward_to_listen:
      headPitch = 0.08;
      break;
  }

  let breathScale = 1.0;
  switch (cues.breathing) {
    case BreathingActionEnum.deep_inhale:
    case BreathingActionEnum.deep_reflective_breath_before_story:
      breathScale = 1.35;
      break;
    case BreathingActionEnum.sighing:
    case BreathingActionEnum.controlled_quiet_sigh:
      breathScale = 1.15;
      break;
    case BreathingActionEnum.shallow_inhale_before_speaking:
      breathScale = 0.85;
      break;
    case BreathingActionEnum.quiet_exhale_dropping_tension:
      breathScale = 0.9;
      break;
  }

  let posturePitch = 0;
  if (
    cues.posture === PostureActionEnum.leaning_forward ||
    cues.posture === PostureActionEnum.walking_slightly_bowed_past_elders
  ) {
    posturePitch = 0.09;
  } else if (
    cues.posture === PostureActionEnum.leaning_back ||
    cues.posture === PostureActionEnum.laughing_freely_leaning_back
  ) {
    posturePitch = -0.08;
  } else if (cues.posture === PostureActionEnum.dropping_shoulders) {
    posturePitch = 0.05;
  }

  let armGestureAmp = 0.25;
  if (cues.hand_gesture === HandGestureEnum.expressive_fast_hand_gestures) {
    armGestureAmp = 0.9;
  } else if (
    cues.hand_gesture === HandGestureEnum.measured_calm_hand_gestures ||
    cues.hand_gesture === HandGestureEnum.gentle_pat_shoulder_or_arm
  ) {
    armGestureAmp = 0.45;
  } else if (
    cues.hand_gesture === HandGestureEnum.sampeah_chest_peers ||
    cues.hand_gesture === HandGestureEnum.sampeah_chin_mouth_bow_elders ||
    cues.hand_gesture === HandGestureEnum.sampeah_forehead_monk_royalty
  ) {
    armGestureAmp = 0.65;
  } else if (cues.hand_gesture === HandGestureEnum.resting_hand_on_knee_or_cane) {
    armGestureAmp = 0.1;
  }

  return {
    eyeBlinkBoost,
    headPitch,
    headYaw,
    headRoll,
    breathScale,
    posturePitch,
    armGestureAmp,
  };
}
