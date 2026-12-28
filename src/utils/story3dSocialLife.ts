import { STAGE_DRAG_BOUNDS } from "./story3dStageDrag.ts";
import type { RotatedGridZone } from "./story3dGrid.ts";
import type { Story3DNavObstacle } from "./story3dNavigation.ts";
import { pushOutOfObstacleList } from "./story3dStageTerrain.ts";
import {
  normalizeDollEmotion,
  resolveSmartSocialReaction,
  type DollEmotion,
  type SocialRelationshipTag,
} from "./emotionCatalog.ts";
import { resolveCharacterPromptDirective } from "./promptAssemblerWorkflow.ts";
import {
  getCharacterBrainProfile,
  type DailyLifeActivityId,
  type DailyLifeRoutineStep,
} from "./story3dCharacterBrains.ts";
import {
  resolveDialogueMicroCuesForPhase,
  type CharacterDialogueMicroBrain,
  type DialogueActionEnum,
  type DialogueMicroCues,
} from "./story3dDialogueMicroCues.ts";
import {
  buildContextualSocialReply,
  buildGreetingReplyLine,
  buildOpeningGreetingLine,
  buildStoryMemorySummaryKm,
  cleanSpokenCharacterNameKm,
  estimateKhmerSpeechDurationSec,
  makeSocialPairKey,
  markSocialEncounterStart,
  recordSocialConversationTurn,
  type SocialConversationContext,
} from "./story3dSocialDialogue.ts";
import { DOLL_CHARACTER_CATALOG } from "./roamingDollState.ts";
import type { Story3DSceneProp } from "./story3dSceneProps.ts";
import {
  adaptKhmerLineForAgePair,
  getAgeAwareRepliesForTopic,
  resolveCharacterAgeInfo,
} from "./story3dAgeDialogue.ts";
import {
  buildVerifiedObjectLineKm,
  getVehicleExactLabelKm,
  getWildlifeExactLabelKm,
  perceiveNearbySceneObjects,
  sanitizeObjectMentionsInLineKm,
  type NearbyPerceptionSnapshot,
} from "./story3dObjectPerception.ts";
import { resolveObjectKnowledge } from "./story3dObjectKnowledge.ts";
import { pickSmartBackgroundDialogueLine } from "./story3dSmartSocialCast.ts";
import type { Story3DBackgroundId } from "./story3dState.ts";

export interface SocialVoiceSyncState {
  enabled: boolean;
  status: "idle" | "loading" | "playing" | "ended" | "error";
  actorId: string | null;
  text: string;
  currentTimeSec: number;
  durationSec: number;
  loadingElapsedSec: number;
}

export type SocialBehaviorPhase =
  | "idle_look"
  | "walk_to_peer"
  | "greet"
  | "chat_speak"
  | "chat_listen"
  | "solo_activity"
  | "farewell_stroll"
  | "argue_fight"
  | "shop_walk"
  | "shop_buy"
  | "shop_sell_walk"
  | "shop_sell"
  | "house_walk"
  | "house_sleep"
  | "vehicle_walk"
  | "vehicle_ride"
  | "fruit_walk"
  | "fruit_pick"
  | "fruit_eat"
  | "meat_walk"
  | "meat_pick"
  | "meat_to_stove"
  | "meat_cook"
  | "meat_eat"
  | "dining_walk"
  | "dining_eat";

export type SocialGreetStyle = "sampeah" | "wave" | "bow";

export type SocialSoloActivity =
  | "look_around"
  | "stretch"
  | "think"
  | "cheer"
  | "admire_car"
  | "sit"
  | "sleep"
  | "cry"
  | "sad_mope"
  | "tired"
  | "rest"
  | "happy_celebrate"
  | "street_shop"
  | "eat_fruit";

export type SocialPaceMode = "banter" | "balanced" | "reflective";

export interface SocialShopTarget {
  id: string;
  propType: string;
  labelKm: string;
  isOpen: boolean;
  doorOutsideX: number;
  doorOutsideZ: number;
  counterX: number;
  counterZ: number;
  counterFaceYaw: number;
  sellerX?: number;
  sellerZ?: number;
  sellerFaceYaw?: number;
  itemNameKm?: string;
  buyLinesKm?: readonly string[];
  sellLinesKm?: readonly string[];
}

export interface SocialHouseTarget {
  id: string;
  propType: string;
  labelKm: string;
  isOpen: boolean;
  doorOutsideX: number;
  doorOutsideZ: number;
  bedX: number;
  bedZ: number;
  bedY: number;
  doorFaceYaw: number;
  hasStairs?: boolean;
  stairBottomX?: number;
  stairBottomZ?: number;
  stairTopX?: number;
  stairTopZ?: number;
  stairTopY?: number;
  doorThresholdX?: number;
  doorThresholdZ?: number;
}

export interface SocialFruitTreeTarget {
  id: string;
  propType: string;
  labelKm: string;
  fruitNameKm: string;
  fruitColorHex: number;
  accentColorHex: number;
  lowPick: boolean;
  availableCount: number;
  maxCount: number;
  treeX: number;
  treeZ: number;
  standX: number;
  standZ: number;
  faceYaw: number;
  pickLinesKm: readonly string[];
  eatLinesKm: readonly string[];
}

export interface SocialMeatTarget {
  id: string;
  propType: string;
  labelKm: string;
  rawNameKm: string;
  cookedNameKm: string;
  availableCount: number;
  maxCount: number;
  meatX: number;
  meatZ: number;
  standX: number;
  standZ: number;
  cookDurationSec: number;
  energyRestorePerSec: number;
  pickLinesKm: readonly string[];
  cookLinesKm: readonly string[];
  eatLinesKm: readonly string[];
}

export interface SocialCookingStationTarget {
  id: string;
  propType: string;
  labelKm: string;
  stationX: number;
  stationZ: number;
  standX: number;
  standZ: number;
  faceYaw: number;
}

export interface SocialDiningSeat {
  standX: number;
  standZ: number;
  seatX: number;
  seatZ: number;
  seatY: number;
  faceYaw: number;
}

export interface SocialDiningTarget {
  id: string;
  propType: string;
  labelKm: string;
  kind: "table_set" | "chair" | "meal" | "drink";
  itemNameKm: string;
  isDrink: boolean;
  shouldSit: boolean;
  availableCount: number;
  maxCount: number;
  propX: number;
  propZ: number;
  standX: number;
  standZ: number;
  seatX?: number;
  seatZ?: number;
  seatY?: number;
  faceYaw: number;
  seats?: readonly SocialDiningSeat[];
  eatDurationSec: number;
  energyRestorePerSec: number;
  eatLinesKm: readonly string[];
}

export interface SocialActorRuntime {
  id: string;
  x: number;
  z: number;
  yaw: number;
  phase: SocialBehaviorPhase;
  phaseTimer: number;
  phaseDuration: number;
  partnerId: string | null;
  targetX: number;
  targetZ: number;
  greetStyle: SocialGreetStyle;
  soloActivity: SocialSoloActivity;
  turnsRemaining: number;
  chatLineKm: string;
  traveledAccum: number;
  moveSpeed: number;
  steerAngle: number;
  lockedSide: -1 | 1 | 0;
  cooldownSec: number;
  seed: number;
  /** Live human-like expressive outputs */
  talkAmount: number;
  listenNod: number;
  waveAmount: number;
  bowAmount: number;
  sampeahAmount: number;
  thinkAmount: number;
  stretchAmount: number;
  cheerAmount: number;
  lookYawOffset: number;
  lookPitchOffset: number;
  weightShift: number;
  bubbleVisible: boolean;
  bubbleTextKm: string;
  /** Smart 47-emotion peer recognition state */
  baseEmotion: DollEmotion;
  currentEmotion: DollEmotion;
  reactionTag: SocialRelationshipTag;
  intentLabelKm: string;
  personalSpaceBonus: number;
  approachSpeedMultiplier: number;
  /** Endless-conversation rhythm: pacing shift + subtle acting micro-beats */
  paceMode: SocialPaceMode;
  breathInAmount: number;
  microNodAmount: number;
  glanceAwayAmount: number;
  lastTurnWasFast: boolean;
  /** Stage terrain & obstacle awareness */
  avoidingObstacleLabelKm: string | null;
  lastTerrainKind: "ground" | "water" | "platform";
  waterReactTimer: number;
  /** Verified ground-truth nearby object perception (anti-hallucination) */
  nearbyObjects: NearbyPerceptionSnapshot | null;
  focusedObjectNameKm: string | null;
  /** Prompt Assembler Rules 1–3 live runtime link */
  preContactAmount: number;
  activeUrgeEn: string;
  promptSyncActive: boolean;
  /** Individual per-character brain & personality traits */
  characterId: string;
  /** Clean spoken Khmer display name so characters address each other by name */
  displayNameKm?: string;
  brainArchetypeKm: string;
  brainSociability: number;
  brainCaution: number;
  brainSpeedBias: number;
  brainPreferredGreet: SocialGreetStyle;
  brainPreferredPace: SocialPaceMode;
  brainPersonalSpaceOffset: number;
  brainLinesKm: readonly string[];
  /** Master Auto-Life stamina (0..100), shop state, and expressive activity weights */
  autoLifeMode: boolean;
  energy: number;
  sitAmount: number;
  sleepAmount: number;
  cryAmount: number;
  sadAmount: number;
  tiredAmount: number;
  restAmount: number;
  argueAmount: number;
  shopAmount: number;
  targetShopId: string | null;
  shopStage: "to_door" | "to_counter" | "buying" | "leaving" | null;
  targetHouseId: string | null;
  houseStage: "to_door" | "climb_up" | "open_enter" | "sleeping" | "open_exit" | "climb_down" | null;
  wantHouseDoorOpen: boolean | null;
  autoActivityLabelKm: string;
  /** Smart stage-wide turn-taking floor control (only 1 character speaks at a time) */
  isTurnSpeaker: boolean;
  waitingToSpeak: boolean;
  hasGreeted: boolean;
  turnElapsedSec: number;
  lastSpokeSeq: number;
  /** Monotonically incremented on each new speaking turn so live TTS never replays a finished line. */
  speechTurnId: number;
  /** Pre-computed contextual Khmer reply for this actor's upcoming turn (used for zero-latency voice prefetch) */
  pendingReplyLineKm: string;
  pendingReplyEmotion: DollEmotion | null;
  /** Last line this actor actually spoke to their partner */
  lastSpokenLineKm: string;
  /** Tracks natural post-audio breath beat after Neural TTS finishes speaking */
  voiceDoneBeatSec: number;
  /** Whether this actor has recorded their current turn into pair conversation memory */
  recordedCurrentTurn: boolean;
  /** Automatic 7-step general human daily life routine (06:30 -> 22:15) loaded from character brain */
  dailyRoutine: readonly DailyLifeRoutineStep[];
  dailyStepIndex: number;
  dailyActivityId: DailyLifeActivityId | null;
  dailyTimeOfDay: string;
  dailyActivityLabelKm: string;
  dailyUrgeEn: string;
  dailyCyclesCompleted: number;
  /** Automatic dialogue & micro-cue brain loaded from character brain */
  dialogueMicroBrain: CharacterDialogueMicroBrain | null;
  activeDialogueAction: DialogueActionEnum | null;
  activeMicroCues: DialogueMicroCues | null;
  /** Autonomous bike / motorcycle / car riding state */
  targetVehicleId: string | null;
  targetVehicleCategory: "car" | "moto" | "bike" | "boat" | "aircraft" | "military" | null;
  vehicleStage: "to_vehicle" | "riding" | null;
  rideSpeed: number;
  rideTraveledAccum: number;
  rideWaitSec: number;
  /** Chosen animal target when walking over to watch wildlife */
  targetWildlifeId: string | null;
  /** Remembers whether character just dismounted tired so they rest/eat/watch animals next */
  justDismountedTired: boolean;
  /** Autonomous & on-demand fruit tree picking and eating state */
  fruitPickAmount: number;
  fruitEatAmount: number;
  fruitLowPickAmount: number;
  targetFruitTreeId: string | null;
  heldFruitPropType: string | null;
  heldFruitBiteProgress: number;
  fruitPickedSeq: number;
  fruitPickedTreeId: string | null;
  fruitPickCommitted: boolean;
  /** Interactive shop buying bag & selling counter state */
  shopSellAmount: number;
  heldShopItemPropType: string | null;
  heldShopBagTimerSec: number;
  shopSellStage: "to_door" | "to_counter" | "selling" | null;
  /** True when visiting/climbing a house on demand instead of taking a full sleep nap */
  houseVisitOnly: boolean;
  /** Autonomous & on-demand meat picking, cooking at stove/BBQ grill, and eating state */
  meatPickAmount: number;
  meatCookAmount: number;
  meatEatAmount: number;
  targetMeatPropId: string | null;
  targetCookingStationId: string | null;
  heldMeatPropType: string | null;
  heldMeatCooked: boolean;
  heldMeatBiteProgress: number;
  meatPickedSeq: number;
  meatPickedPropId: string | null;
  meatPickCommitted: boolean;
  meatCookDurationSec: number;
  meatCookedNameKm: string;
  /** Autonomous & on-demand dining table / chair / meal / rice / drink interaction state */
  diningEatAmount: number;
  diningDrinkAmount: number;
  targetDiningPropId: string | null;
  heldDiningPropType: string | null;
  diningShouldSit: boolean;
  diningIsDrink: boolean;
  diningBiteProgress: number;
  diningTakenSeq: number;
  diningTakenPropId: string | null;
  diningTakenCommitted: boolean;
  diningItemNameKm: string;
  diningStage: "to_item" | "to_seat" | null;
  diningSeatIndex: number;
  diningSeatX: number | null;
  diningSeatZ: number | null;
  diningSeatY: number;
  diningStandX: number | null;
  diningStandZ: number | null;
  diningFaceYaw: number | null;
  diningCarryToSeatId: string | null;
}

export interface SocialPeerSnapshot {
  id: string;
  kind: "doll" | "wildlife" | "vehicle";
  /** Optional exact characterId so perception resolves authoritative catalog Khmer names */
  characterId?: string;
  x: number;
  z: number;
  radius: number;
  isAvailable: boolean;
  /** Current emotion of the peer so characters react intelligently to each other */
  emotion?: DollEmotion;
  /** Optional vehicle category so characters recognize bicycles, motorcycles, boats, aircraft, and cars precisely */
  vehicleCategory?: "car" | "moto" | "bike" | "boat" | "aircraft" | "military";
  /** Optional Khmer label for the peer/vehicle */
  labelKm?: string;
}

export const SOCIAL_GREET_LINES_KM: readonly string[] = [
  "សួស្ដី!",
  "សុខសប្បាយទេ?",
  "ជម្រាបសួរ!",
  "រីករាយដែលបានជួប!",
  "អេ៎ សួស្ដីមិត្ត!",
  "អរុណសួស្ដី!",
  "ជួបគ្នាល្មម!",
  "សួស្ដីបងប្អូន!",
  "ទិវាសួស្ដី!",
  "សប្បាយចិត្តណាស់បានឃើញអ្នក!",
  "អេ៎ ថ្ងៃនេះមើលទៅស្រស់ណាស់!",
  "ជម្រាបសួរ ថ្ងៃនេះសុខសប្បាយជាទេ?",
  "សួស្ដី! ដើរលេងស្រួលខ្លួនអត់?",
  "ជួបគ្នាលើកនេះមើលទៅរីករាយណាស់!",
  "អេ៎! ថ្ងៃនេះខ្យល់ល្អមែន!",
  "សួស្ដីមិត្តចាស់! នឹកគ្នាណាស់!",
];

export const SOCIAL_CHAT_LINES_KM: readonly string[] = [
  "ថ្ងៃនេះអាកាសធាតុល្អណាស់!",
  "តើអ្នកកំពុងទៅណាដែរ?",
  "ចាស ខ្ញុំសុខសប្បាយទេ!",
  "បាទ ពិតជាអស្ចារ្យមែន!",
  "ម៉ោះជជែកគ្នាលេង!",
  "ទីនេះមើលទៅស្អាតណាស់",
  "អរគុណច្រើនណា!",
  "យល់ព្រម តោះទៅទាំងអស់គ្នា!",
  "ខ្យល់បក់ត្រជាក់ស្រួលណាស់!",
  "ថ្ងៃនេះអ្នកញ៉ាំបាយហើយឬនៅ?",
  "ដើរលេងជុំគ្នាសប្បាយមែន!",
  "ឃើញទេសភាពបៃតងខ្ចី ស្រួលភ្នែកណាស់!",
  "មានរឿងអីសប្បាយៗប្រាប់ខ្ញុំខ្លះអត់?",
  "សំឡេងបក្សីច្រៀងពិរោះមែនព្រឹកនេះ!",
  "តោះទៅរកតែទឹកកកញ៉ាំជុំគ្នា!",
  "ជួបមិត្តភក្តិបែបនេះ អារម្មណ៍ស្រស់ស្រាយភ្លាម!",
  "ភូមិយើងកាន់តែស្អាតពីមួយថ្ងៃទៅមួយថ្ងៃ!",
  "ដើរក្រោមម្លប់ឈើត្រជាក់ៗមិនឆាប់ហត់សោះ!",
  "ថ្ងៃណាទំនេរ ជួបជុំធ្វើបង្អែមញ៉ាំលេង!",
  "ពន្លឺថ្ងៃពេលល្ងាចពណ៌មាសស្អាតហួសថ្លែង!",
  "ស្នាមញញឹមអ្នកធ្វើឱ្យថ្ងៃនេះស្រស់បំព្រង!",
  "តោះទៅមើលផ្កានិងសួននៅម្ខាងនោះ!",
  "ញ៉ាំទឹកឱ្យបានច្រើនណា សុខភាពសំខាន់!",
  "មានរឿងកំប្លែងថ្មីចង់និយាយប្រាប់អ្នក!",
];

export const SOCIAL_CAR_LINES_KM: readonly string[] = [
  "ឡាននេះស្អាតណាស់!",
  "វ៉ោវ ឡានថ្មីមែន!",
  "បើកប្រយ័ត្នផងណា!",
  "ពណ៌ឡាននេះឡូយអស្ចារ្យ!",
  "ម៉ាស៊ីនស្ងាត់ល្អណាស់!",
  "បើកជិះលេងមើលទេសភាពពិតជាសប្បាយ!",
];

const SOCIAL_BIKE_WALK_LINES_KM: readonly string[] = [
  "អេ៎ មានកង់! សុំជិះដើរលេងបន្តិច!",
  "ទៅធាក់កង់លេងមើលទេសភាព!",
  "អាកាសធាតុល្អចឹង ជិះកង់ហាត់ប្រាណសិន!",
  "កង់នេះស្អាតណាស់ សាកធាក់មួយជុំ!",
];

const SOCIAL_BIKE_RIDE_LINES_KM: readonly string[] = [
  "ធាក់កង់ស្រួលខ្លាំងណាស់!",
  "ជិះកង់មើលទេសភាពជុំវិញ!",
  "ខ្យល់បក់ត្រជាក់ សប្បាយមែន!",
  "ជិះកង់ហាត់ប្រាណ សុខភាពល្អ!",
  "ផ្លូវនេះធាក់កង់ស្រឡះស្រួលណាស់!",
  "កណ្ដឹងកង់ឮរណ្ដំ ឡូយមែន!",
  "ធាក់កង់យឺតៗស្រូបខ្យល់បរិសុទ្ធ!",
  "សំឡេងកង់រមៀលលើផ្លូវ ស្ងប់អារម្មណ៍ណាស់!",
  "ជើងចាប់ផ្ដើមក្តៅ ស្រួលខ្លួនឡើងវិញហើយ!",
  "ជិះកង់កាត់ម្លប់ឈើ មិនក្ដៅសោះ!",
];

const SOCIAL_MOTO_WALK_LINES_KM: readonly string[] = [
  "អេ៎ ម៉ូតូ! តោះជិះដើរលេង!",
  "ឡើងជិះម៉ូតូដើរលេងមួយជុំ!",
  "សុំជិះម៉ូតូមើលភូមិបន្តិច!",
  "ពាក់មួកសុវត្ថិភាពរួច ចេញដំណើរ!",
  "ម៉ូតូនេះមើលទៅរឹងមាំល្អណាស់!",
];

const SOCIAL_MOTO_RIDE_LINES_KM: readonly string[] = [
  "ជិះម៉ូតូខ្យល់បក់ត្រជាក់ស្រួល!",
  "ជិះម៉ូតូលេងជុំវិញភូមិ!",
  "តោះជិះម៉ូតូទៅដើរលេង!",
  "បើកម៉ូតូយឺតៗ មើលទេសភាពស្អាត!",
  "ស្រូបខ្យល់បរិសុទ្ធលើដងផ្លូវ!",
  "សំឡេងម៉ូតូស្រួលស្ដាប់ណាស់!",
  "ជិះម៉ូតូពេលល្ងាច មិនក្ដៅស្រួលណាស់!",
  "បើកប្រយ័ត្នៗ គោរពច្បាប់ផ្លូវ!",
  "ទេសភាពសងខាងផ្លូវស្អាតមែនទែន!",
  "ជិះមួយជុំឱ្យស្រឡះអារម្មណ៍សិន!",
];

const SOCIAL_CAR_WALK_LINES_KM: readonly string[] = [
  "ឡានស្អាតណាស់! តោះបើកជិះលេង!",
  "ឡើងបើកឡានដើរលេងមួយភ្លែត!",
  "សាកបើកឡានមើលផ្លូវមួយជុំ!",
  "បើកទ្វារឡើងឡាន ទៅលំហែភ្នែក!",
  "ថ្ងៃនេះចង់សាកបើកឡានលេងបន្តិច!",
];

const SOCIAL_CAR_RIDE_LINES_KM: readonly string[] = [
  "បើកឡានដើរលេងសប្បាយណាស់!",
  "តោះបើកឡានទៅដើរលេងផ្សារ!",
  "បើកឡានជុំវិញឆាកលេង!",
  "ឡានបើករលូនស្រួលខ្លួនមែន!",
  "មើលទេសភាពតាមបង្អួចឡានស្អាតណាស់!",
  "ចុចស៊ីផ្លេតិចៗ ជួបមិត្តភក្ដិ!",
  "ចុះកញ្ចក់ស្រូបខ្យល់ធម្មជាតិបន្តិច!",
  "បើកយឺតៗសុវត្ថិភាពជាចម្បង!",
  "អង្គុយក្នុងឡានស្រួល មិនឆាប់ហត់សោះ!",
  "ផ្លូវនេះធំទូលាយ បើកឡានសប្បាយមែន!",
];

const SOCIAL_RIDE_TIRED_REST_LINES_KM: readonly string[] = [
  "ហត់ហើយ ចុះសម្រាក់បន្តិចសិន!",
  "ជិះយូរហើយ ហត់! សម្រាក់សិន!",
  "ឈប់ចតសិន ផឹកទឹកបាត់ហត់!",
  "ចតសម្រាកក្រោមម្លប់ឈើបន្តិចសិន!",
  "ល្មមឈប់ពត់ខ្លួនឱ្យស្រួលសរសៃហើយ!",
  "សម្រាកមួយភ្លែត ចាំបន្តដំណើរទៀត!",
];

const SOCIAL_RIDE_TIRED_SHOP_LINES_KM: readonly string[] = [
  "ជិះហត់ហើយ! ចុះទិញអីញ៉ាំសិន!",
  "ហត់ណាស់! ទៅទិញទឹកផឹកនៅហាង!",
  "ឈប់ទិញកាហ្វេត្រជាក់ៗមួយកែវសិន!",
  "ក្រពះចាប់ផ្ដើមកូរហើយ ចូលហាងសិន!",
  "ទៅរកនំនិងទឹកផ្លែឈើស្រស់ៗញ៉ាំ!",
];

const SOCIAL_RIDE_WATCH_ANIMAL_LINES_KM: readonly string[] = [
  "ចតទុកសិន ទៅមើលសត្វលេងម្ដង!",
  "អូយ មានសត្វនៅទីនោះ! ទៅមើលសិន!",
  "ឈប់ឡានសិន ចង់ទៅថតមើលសត្វ!",
  "មើលសត្វគួរឱ្យស្រឡាញ់ណាស់ ឈប់សិន!",
  "ចុះដើរទៅមើលវាជិតៗបន្តិច!",
];

const SOCIAL_WATCH_ANIMAL_LINES_KM: readonly string[] = [
  "អូយ សត្វនេះគួរឱ្យស្រឡាញ់ណាស់!",
  "មើលសត្វនោះដើរលេងគួរឱ្យចាប់អារម្មណ៍!",
  "ឈប់មើលសត្វមួយភ្លែតសិន!",
  "វាដើរយឺតៗស្ងប់ស្ងាត់ គួរឱ្យមើលណាស់!",
  "ស្នាមញញឹមមកភ្លាមពេលឃើញសត្វលេង!",
  "កុំធ្វើឱ្យវាភ្ញាក់ផ្អើល ឈរមើលស្ងៀមៗ!",
  "ភ្នែកវាថ្លាស្អាតដូចត្បូងអ៊ីចឹង!",
  "ធម្មជាតិនិងសត្វនៅទីនេះកក់ក្ដៅណាស់!",
  "ចង់នៅមើលវារត់លេងយូរៗបន្តិច!",
];

export const SOCIAL_FAREWELL_LINES_KM: readonly string[] = [
  "លាហើយណា!",
  "ជួបគ្នាពេលក្រោយ!",
  "សុខសប្បាយណា!",
  "ដើរប្រយ័ត្នផ្លូវផង!",
  "លើកក្រោយជជែកគ្នាទៀត!",
  "សំណាងល្អណាមិត្ត!",
  "ថែរក្សាសុខភាពផងណា!",
  "បាយបាយ! ជួបគ្នាឆាប់ៗ!",
  "ទៅស្រួលៗណា!",
  "កុំភ្លេចហូបបាយទៀងម៉ោងផង!",
  "ជូនពរឱ្យថ្ងៃនេះសប្បាយរីករាយ!",
];

export const SOCIAL_WATER_REACT_LINES_KM: readonly string[] = [
  "ទឹកត្រជាក់ណាស់!",
  "លេងទឹកសប្បាយណាស់!",
  "ដើរកាត់ទឹកហើយ!",
  "ទឹកបឹងថ្លាស្អាតមែន!",
  "ត្រជាក់ជើងស្រួលខ្លួនណាស់!",
  "រលកទឹកបក់មកតិចៗ!",
  "អូយ ទឹកថ្លាឈ្វេងមើលឃើញបាត!",
  "ប្រយ័ត្នរអិលជើងណា!",
  "ប៉ះទឹកត្រជាក់បាត់ងងុយភ្លាម!",
  "ពន្លឺថ្ងៃចាំងលើទឹកភ្លឺស្អាតណាស់!",
];

export const AUTO_LIFE_SIT_LINES_KM: readonly string[] = [
  "អង្គុយលេងបន្តិច...",
  "ទីនេះអង្គុយស្រួលណាស់",
  "អង្គុយមើលគេដើរ",
  "ម្លប់ត្រជាក់ស្រួលខ្លួនណាស់",
  "អង្គុយស្រូបខ្យល់អាកាសបន្តិច",
  "សម្រាកជើងមួយភ្លែត",
  "អង្គុយមើលមេឃនិងពពកលេង",
  "ស្ងប់ស្ងាត់សមនឹងអង្គុយលំហែមែន",
  "ដាក់ខ្លួនអង្គុយធូរស្រាលចិត្តណាស់",
  "អង្គុយគិតរឿងល្អៗបន្តិច",
  "ខ្យល់បក់ល្ហើយៗស្រួលអង្គុយណាស់",
  "សំឡេងស្លឹកឈើបក់ ពិរោះណាស់",
  "អង្គុយមើលសត្វហើរលើមេឃ",
  "រកឃើញកន្លែងសម្រាកល្អបំផុតហើយ!",
];

export const AUTO_LIFE_SLEEP_LINES_KM: readonly string[] = [
  "Zzz... គេងសម្រាក់...",
  "ងងុយគេងណាស់ Zzz...",
  "ដេកលក់ស្រួលណាស់ Zzz",
  "សុបិនល្អណា... Zzz...",
  "បិទភ្នែកសម្រាកបន្តិច... Zzz",
  "ភ្នែកចាប់ផ្ដើមទន់ហើយ... Zzz",
  "សម្រាកយកកម្លាំងពេញមួយយប់... Zzz",
  "គេងស្ងប់ស្ងាត់ស្រួលចិត្ត... Zzz",
];

export const AUTO_LIFE_CRY_LINES_KM: readonly string[] = [
  "ហ៊ឺៗ... ពិបាកចិត្តណាស់!",
  "ហ៊ឺ... ទឹកភ្នែកហូរហើយ...",
  "ឈឺចិត្តណាស់ ហ៊ឺៗ...",
  "ហ៊ឺៗ... ចង់មានអ្នកលួង...",
  "ថ្ងៃនេះអារម្មណ៍ទន់ជ្រាយមែន...",
  "ហ៊ឺ... អារម្មណ៍ធ្ងន់ណាស់ថ្ងៃនេះ...",
  "ទឹកភ្នែកស្រក់ដោយមិនដឹងខ្លួន...",
  "ហ៊ឺៗ... ចង់អោបអ្នកណាម្នាក់...",
];

export const AUTO_LIFE_SAD_LINES_KM: readonly string[] = [
  "កើតទុក្ខណាស់ថ្ងៃនេះ...",
  "អារម្មណ៍មិនសូវល្អសោះ",
  "នឹកផ្ទះណាស់...",
  "ចង់នៅស្ងៀមៗម្នាក់ឯងបន្តិច...",
  "គិតច្រើនឡើងស្មុគចិត្តហើយ...",
  "សង្ឃឹមថាស្អែកនឹងធូរស្រាលវិញ...",
  "មេឃស្រឡះ តែចិត្តរាងស្រងូតស្រងាត់...",
  "នឹកដល់មនុស្សជាទីស្រឡាញ់...",
  "ចង់ស្ដាប់បទចម្រៀងស្ងប់ៗបន្តិច...",
  "អារម្មណ៍ស្ងាត់ជ្រងំប្លែក...",
];

export const AUTO_LIFE_TIRED_LINES_KM: readonly string[] = [
  "ហត់ណាស់! ដើរច្រើនហើយ",
  "ហឺម... ចង់សម្រាក់បន្តិច",
  "ជើងហត់ណាស់...",
  "រាងកាយអស់កម្លាំងហើយ...",
  "ត្រូវការទឹកត្រជាក់មួយកែវ...",
  "ដកដង្ហើមធំបន្តិច ហត់ពេញមួយថ្ងៃ...",
  "ស្មាចាប់ផ្ដើមឈឺតិចៗហើយ...",
  "ល្មមរកកន្លែងម្លប់ជ្រកបន្តិច...",
  "ងងុយតិចៗហើយ ត្រូវការថាមពល!",
  "ពត់ដៃពត់ជើងបន្តិចឱ្យធូរ!",
];

export const AUTO_LIFE_REST_LINES_KM: readonly string[] = [
  "សម្រាក់យកកម្លាំងសិន",
  "ដកដង្ហើមធូរស្រាលបន្តិច",
  "ឈប់សម្រាក់នៅទីនេះសិន",
  "បន្ធូរអារម្មណ៍ឱ្យស្ងប់បន្តិច",
  "ស្ងប់ស្ងាត់ស្រួលខ្លួនណាស់",
  "អង្គុយដកដង្ហើមស្រូបខ្យល់បរិសុទ្ធ",
  "ស្ដាប់ខ្យល់បក់កាត់ដើមឈើ ធូរណាស់",
  "ផ្អាកគិតរឿងស្មុគស្មាញមួយភ្លែត",
  "កម្លាំងចាប់ផ្ដើមត្រឡប់មកវិញហើយ",
  "ទីនេះផ្ដល់អារម្មណ៍កក់ក្ដៅណាស់",
  "ឈប់មើលទេសភាពស្រស់បំព្រងបន្តិច",
  "ស្រួលខ្លួនឡើងវិញហើយ ចាំដើរបន្ត!",
  "អរគុណម្លប់ឈើត្រជាក់ៗនេះណាស់!",
];

export const AUTO_LIFE_HAPPY_LINES_KM: readonly string[] = [
  "សប្បាយរីករាយណាស់!",
  "ហេ៎! ថ្ងៃនេះអស្ចារ្យមែន!",
  "ញញឹមពេញបេះដូង!",
  "អារម្មណ៍ល្អគ្មានអ្វីប្រៀប!",
  "ថ្ងៃនេះពិតជាមានសំណាងណាស់!",
  "ចង់រាំលេងដោយភាពរីករាយ!",
  "ព្រឹកនេះស្វាហាប់ពេញទំហឹង!",
  "អ្វីៗមើលទៅស្រស់បំព្រងទាំងអស់!",
  "សំឡេងសើចពិតជាថ្នាំវិសេស!",
  "ជីវិតពិតជាស្រស់ស្អាតណាស់!",
  "ចង់ច្រៀងមួយបទដោយក្ដីរីករាយ!",
  "ដើរលេងជុំវិញភូមិពិតជាស្រស់ស្រាយ!",
  "មានអារម្មណ៍ថាថ្ងៃនេះមានរឿងល្អ!",
  "សំណាងល្អនិងស្នាមញញឹមនៅគ្រប់ទីកន្លែង!",
  "អរគុណធម្មជាតិដ៏ស្រស់ស្អាតនេះ!",
];

export const AUTO_LIFE_ARGUE_LINES_KM: readonly string[] = [
  "ហេតុអីធ្វើអ៊ីចឹង?!",
  "ខ្ញុំមិនព្រមទេ!",
  "ឈប់ភ្លាម! កុំមកជិត!",
  "និយាយមិនស្ដាប់សោះ!",
  "អ្នកគួរស្តាប់ហេតុផលខ្ញុំខ្លះផង!",
  "រឿងនេះមិនត្រឹមត្រូវទេ!",
  "កុំបន្ទោសខ្ញុំតែម្នាក់ឯង!",
  "យើងគួរដោះស្រាយឱ្យច្បាស់សិន!",
  "ខ្ញុំខំអត់ធ្មត់យូរហើយណា!",
  "កុំធ្វើរឿងបែបហ្នឹងទៀត!",
  "ស្ដាប់ខ្ញុំនិយាយឱ្យចប់សិន!",
  "ខ្ញុំមិនសប្បាយចិត្តទាល់តែសោះ!",
];

export const AUTO_LIFE_SHOP_LINES_BY_TYPE_KM: Record<string, readonly string[]> = {
  shop_khmer_stall: ["សូមទិញផ្លែឈើ!", "លក់ប៉ុន្មានបង?", "អរគុណណា! ទិញរួចហើយ", "ផ្លែឈើស្រស់ៗល្អណាស់!"],
  shop_cafe: ["ទិញកាហ្វេមួយកែវ!", "កាហ្វេឈ្ងុយណាស់!", "អរគុណ សម្រាប់កាហ្វេ!", "សុំកាហ្វេទឹកដោះគោផ្អែមតិច!"],
  shop_bakery: ["យកនំប៉័ង ២ ដុំ!", "នំថ្មីៗគួរឲ្យឆ្ងាញ់!", "ទិញនំបានហើយ!", "ក្លិននំដុតឈ្ងុយដល់ក្រៅហាង!"],
  shop_ramen: ["មីជប៉ុនមួយចាន!", "ឈ្ងុយមីណាស់!", "អរគុណណា ឆ្ងាញ់មែន!", "ទឹកស៊ុបក្តៅៗត្រូវម៉ាច់!"],
  shop_grocery: ["សុំទិញទំនិញផ្ទះមួយថង់!", "មានទឹកសុទ្ធ និងនំអត់បង?", "អរគុណ! ទិញគ្រប់ហើយ!", "ទិញម្ហូបទុកធ្វើល្ងាចនេះ!"],
  shop_clothing: ["អាវនេះស្អាតណាស់!", "មានទំហំខ្ញុំអត់បង?", "អរគុណ! សុំយកឈុតនេះ!", "ពណ៌នេះសមនឹងខ្ញុំណាស់!"],
  shop_pharmacy: ["សុំទិញថ្នាំ និងវីតាមីន!", "មានប្រេងកូឡាអត់បង?", "អរគុណណា លោកគ្រូពេទ្យ!", "ថែរក្សាសុខភាពជាចម្បង!"],
  shop_flower: ["សុំទិញបាច់ផ្កាមួយ!", "ផ្កាស្រស់ស្អាតណាស់!", "អរគុណ! ក្លិនក្រអូបមែន!", "ផ្កានេះពណ៌ស្រទន់គួរឱ្យស្រឡាញ់!"],
  shop_bookstore: ["សុំរកសៀវភៅរឿងមួយក្បាល!", "សៀវភៅថ្មីៗច្រើនណាស់!", "អរគុណ! យកសៀវភៅនេះ!", "អានសៀវភៅបង្កើនចំណេះដឹង!"],
  shop_fruit_market: ["សុំទិញផ្លែឈើស្រស់មួយគីឡូ!", "ផ្លែឈើផ្អែមល្អណាស់!", "អរគុណបង! យកថង់នេះ!", "ស្វាយនិងចេកទុំល្អណាស់!"],
  shop_juice_boba: ["សុំតែគុជផ្អែមតិចមួយកែវ!", "ទឹកផ្លែឈើស្រស់ឆ្ងាញ់ណាស់!", "អរគុណ! ត្រជាក់ចិត្តមែន!", "ផឹកត្រជាក់ៗបាត់ហត់ភ្លាម!"],
  shop_electronics: ["សុំមើលទូរស័ព្ទ និងកាស!", "ឧបករណ៍ទំនើបណាស់!", "អរគុណ! យកកាសនេះ!"],
  shop_hardware: ["សុំទិញឧបករណ៍ជាងមួយឈុត!", "មានខ្ចៅ និងដែកគោលអត់?", "អរគុណបង! គ្រប់ហើយ!"],
  shop_jewelry: ["សុំមើលខ្សែក និងចិញ្ចៀន!", "ចែងចាំងស្អាតណាស់!", "អរគុណ! យកប្រអប់នេះ!"],
  shop_pet: ["សុំទិញចំណីសត្វចិញ្ចឹម!", "ឆ្មា និងឆ្កែគួរឲ្យស្រឡាញ់!", "អរគុណណា!"],
  shop_toy: ["សុំទិញតុក្កតាមួយ!", "ប្រដាប់ក្មេងលេងគួរឲ្យចង់បាន!", "អរគុណ! សប្បាយចិត្តណាស់!"],
  shop_rice: ["សុំបាយមួយចាន!", "ម្ហូបឈ្ងុយឆ្ងាញ់ណាស់!", "អរគុណណា ឆ្អែតហើយ!", "បាយក្ដៅៗជាមួយម្ហូបខ្មែរ!"],
  shop_bistro: ["សុំម្ហូបមួយឈុត!", "ក្លិនឈ្ងុយណាស់!", "អរគុណណា ឆ្ងាញ់មែន!", "អាហារពេលល្ងាចពិសេស!"],
  default: ["ចូលទិញឥវ៉ាន់សិន!", "ទិញអីយកទៅផ្ទះ!", "អរគុណណា! ទិញរួចហើយ!", "សុំមើលទំនិញថ្មីៗបន្តិច!"],
};

export const AUTO_LIFE_SHOP_CLOSED_LINES_KM: readonly string[] = [
  "ហាងបិទទ្វារហើយ...",
  "ចាំពេលក្រោយចូលទិញ!",
  "អូ! មកហួសម៉ោងហើយ!",
  "ទៅរកហាងផ្សេងដែលនៅបើកសិន!",
];

export const CONVERSATIONAL_HOOK_SUFFIXES_KM: readonly string[] = [
  "ហើយបងឯងធ្លាប់ជួបអ៊ីចឹងដែរទេ?",
  "ចុះអ្នកគិតយ៉ាងម៉េចដែរ?",
  "ចាំទេកាលពីមុន?",
  "បើជាអ្នកវិញ អ្នកធ្វើម៉េច?",
  "មែនអត់? និយាយប្រាប់ខ្ញុំផង!",
  "ចុះថ្ងៃនេះអ្នកវិញយ៉ាងម៉េច?",
  "អ្នកចូលចិត្តបែបហ្នឹងដែរអត់?",
  "តើអ្នកមានបទពិសោធន៍ស្រដៀងគ្នាអត់?",
  "និយាយចឹង ត្រូវអត់មិត្ត?",
];

const BANTER_EMOTIONS = new Set<DollEmotion>([
  "quick_banter",
  "interrupting_eager",
  "playful_teasing",
  "playful_amused",
  "excited",
]);

const REFLECTIVE_EMOTIONS = new Set<DollEmotion>([
  "recalling_digressing",
  "reassuring_soothing",
  "nostalgic",
  "sympathetic_compassionate",
  "calm_peaceful",
  "patient",
  "sad",
]);

/**
 * Ensures a spoken dialogue line ends with a conversational hook (question or small curiosity cue)
 * so turn-taking loops feel alive instead of stopping at flat yes/no answers.
 */
export function ensureConversationalHook(
  lineKm: string,
  hookSeed: number
): string {
  const clean = lineKm.trim();
  if (!clean) return CONVERSATIONAL_HOOK_SUFFIXES_KM[0];
  if (clean.includes("?") || clean.includes("？")) return clean;
  const idx =
    Math.abs(Math.floor(hookSeed * CONVERSATIONAL_HOOK_SUFFIXES_KM.length)) %
    CONVERSATIONAL_HOOK_SUFFIXES_KM.length;
  const stripped = clean.replace(/[!។]+$/, "");
  return `${stripped}... ${CONVERSATIONAL_HOOK_SUFFIXES_KM[idx]}`;
}

export function resolveConversationalPace(
  emotion: DollEmotion,
  lastTurnWasFast: boolean
): { paceMode: SocialPaceMode; baseDurationSec: number; talkFreq: number } {
  if (BANTER_EMOTIONS.has(emotion)) {
    return { paceMode: "banter", baseDurationSec: 1.75, talkFreq: 15.2 };
  }
  if (REFLECTIVE_EMOTIONS.has(emotion)) {
    return { paceMode: "reflective", baseDurationSec: 2.95, talkFreq: 9.0 };
  }
  // Alternate pacing organically so dialogue never feels robotic or flat
  if (lastTurnWasFast) {
    return { paceMode: "reflective", baseDurationSec: 2.75, talkFreq: 9.8 };
  }
  return { paceMode: "banter", baseDurationSec: 1.95, talkFreq: 14.0 };
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function wrapAngleRad(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

function lerpAngleRad(from: number, to: number, alpha: number): number {
  const diff = wrapAngleRad(to - from);
  return wrapAngleRad(from + diff * clamp(alpha, 0, 1));
}

function hashSeed(str: string, index: number): number {
  let h = 2166136261 ^ index;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function nextRand(rt: SocialActorRuntime): number {
  // Fast deterministic LCG-like update inside runtime state
  rt.seed = (rt.seed * 1.6180339887 + 0.3719283) % 1;
  return rt.seed;
}

function pickFrom<T>(rt: SocialActorRuntime, arr: readonly T[]): T {
  const idx = Math.floor(nextRand(rt) * arr.length) % arr.length;
  return arr[Math.max(0, idx)];
}

export function createSocialActorRuntime(
  id: string,
  x: number,
  z: number,
  yaw: number,
  index: number,
  characterId = "",
  displayNameKm = ""
): SocialActorRuntime {
  const seed = hashSeed(id, index);
  const resolvedCharId = characterId || id;
  const brain = getCharacterBrainProfile(resolvedCharId);
  const catalogNameKm = (DOLL_CHARACTER_CATALOG as Record<string, { nameKm?: string } | undefined>)[
    resolvedCharId
  ]?.nameKm;
  const cleanDisplayNameKm = cleanSpokenCharacterNameKm(displayNameKm || catalogNameKm);
  return {
    id,
    x,
    z,
    yaw,
    phase: "idle_look",
    phaseTimer: 0,
    phaseDuration: 0.45 + seed * 1.35,
    partnerId: null,
    targetX: x,
    targetZ: z,
    greetStyle: brain.preferredGreetStyle,
    soloActivity: "look_around",
    turnsRemaining: 0,
    chatLineKm: "",
    traveledAccum: 0,
    moveSpeed: 0,
    steerAngle: 0,
    lockedSide: 0,
    cooldownSec: 0,
    seed,
    talkAmount: 0,
    listenNod: 0,
    waveAmount: 0,
    bowAmount: 0,
    sampeahAmount: 0,
    thinkAmount: 0,
    stretchAmount: 0,
    cheerAmount: 0,
    lookYawOffset: 0,
    lookPitchOffset: 0,
    weightShift: 0,
    bubbleVisible: false,
    bubbleTextKm: "",
    baseEmotion: brain.defaultEmotion,
    currentEmotion: brain.defaultEmotion,
    reactionTag: "bond",
    intentLabelKm: "",
    personalSpaceBonus: brain.personalSpaceOffset,
    approachSpeedMultiplier: brain.speedBias,
    paceMode: brain.preferredPace,
    breathInAmount: 0,
    microNodAmount: 0,
    glanceAwayAmount: 0,
    lastTurnWasFast: brain.preferredPace === "banter" || index % 2 === 1,
    avoidingObstacleLabelKm: null,
    lastTerrainKind: "ground",
    waterReactTimer: 0,
    nearbyObjects: null,
    focusedObjectNameKm: null,
    preContactAmount: 0,
    activeUrgeEn: "wants to stay attentive and read the room before moving",
    promptSyncActive: true,
    characterId: resolvedCharId,
    displayNameKm: cleanDisplayNameKm,
    brainArchetypeKm: brain.archetypeKm,
    brainSociability: brain.sociability,
    brainCaution: brain.caution,
    brainSpeedBias: brain.speedBias,
    brainPreferredGreet: brain.preferredGreetStyle,
    brainPreferredPace: brain.preferredPace,
    brainPersonalSpaceOffset: brain.personalSpaceOffset,
    brainLinesKm: brain.voiceToneLinesKm,
    autoLifeMode: false,
    energy: 52 + seed * 46,
    sitAmount: 0,
    sleepAmount: 0,
    cryAmount: 0,
    sadAmount: 0,
    tiredAmount: 0,
    restAmount: 0,
    argueAmount: 0,
    shopAmount: 0,
    targetShopId: null,
    shopStage: null,
    targetHouseId: null,
    houseStage: null,
    wantHouseDoorOpen: null,
    autoActivityLabelKm: "",
    isTurnSpeaker: false,
    waitingToSpeak: false,
    hasGreeted: false,
    turnElapsedSec: 0,
    lastSpokeSeq: 0,
    speechTurnId: 0,
    pendingReplyLineKm: "",
    pendingReplyEmotion: null,
    lastSpokenLineKm: "",
    voiceDoneBeatSec: 0,
    recordedCurrentTurn: false,
    dailyRoutine: brain.dailyRoutine,
    dailyStepIndex:
      brain.dailyRoutine.length > 0 ? index % brain.dailyRoutine.length : 0,
    dailyActivityId: null,
    dailyTimeOfDay:
      brain.dailyRoutine.length > 0
        ? brain.dailyRoutine[index % brain.dailyRoutine.length].timeOfDay
        : "",
    dailyActivityLabelKm:
      brain.dailyRoutine.length > 0
        ? brain.dailyRoutine[index % brain.dailyRoutine.length].labelKm
        : "",
    dailyUrgeEn:
      brain.dailyRoutine.length > 0
        ? brain.dailyRoutine[index % brain.dailyRoutine.length].urgeEn
        : "",
    dailyCyclesCompleted: 0,
    dialogueMicroBrain: brain.dialogueMicroBrain,
    activeDialogueAction: brain.dialogueMicroBrain?.defaultDialogueAction ?? null,
    activeMicroCues: brain.dialogueMicroBrain
      ? { ...brain.dialogueMicroBrain.defaultMicroCues }
      : null,
    targetVehicleId: null,
    targetVehicleCategory: null,
    vehicleStage: null,
    rideSpeed: 0,
    rideTraveledAccum: 0,
    rideWaitSec: 0,
    targetWildlifeId: null,
    justDismountedTired: false,
    fruitPickAmount: 0,
    fruitEatAmount: 0,
    fruitLowPickAmount: 0,
    targetFruitTreeId: null,
    heldFruitPropType: null,
    heldFruitBiteProgress: 0,
    fruitPickedSeq: 0,
    fruitPickedTreeId: null,
    fruitPickCommitted: false,
    shopSellAmount: 0,
    heldShopItemPropType: null,
    heldShopBagTimerSec: 0,
    shopSellStage: null,
    houseVisitOnly: false,
    meatPickAmount: 0,
    meatCookAmount: 0,
    meatEatAmount: 0,
    targetMeatPropId: null,
    targetCookingStationId: null,
    heldMeatPropType: null,
    heldMeatCooked: false,
    heldMeatBiteProgress: 0,
    meatPickedSeq: 0,
    meatPickedPropId: null,
    meatPickCommitted: false,
    meatCookDurationSec: 3.2,
    meatCookedNameKm: "",
    diningEatAmount: 0,
    diningDrinkAmount: 0,
    targetDiningPropId: null,
    heldDiningPropType: null,
    diningShouldSit: false,
    diningIsDrink: false,
    diningBiteProgress: 0,
    diningTakenSeq: 0,
    diningTakenPropId: null,
    diningTakenCommitted: false,
    diningItemNameKm: "",
    diningStage: null,
    diningSeatIndex: -1,
    diningSeatX: null,
    diningSeatZ: null,
    diningSeatY: 0,
    diningStandX: null,
    diningStandZ: null,
    diningFaceYaw: null,
    diningCarryToSeatId: null,
  };
}

/**
 * Advances the character's automatic daily life routine to its next scheduled slot
 * (06:30 morning_wake -> 07:30 breakfast_coffee -> ... -> 22:15 night_wind_down -> loop).
 */
export function advanceDailyLifeRoutineStep(
  rt: SocialActorRuntime,
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  obstacles?: readonly Story3DNavObstacle[],
  ownRadius = 0.35,
  gridZone?: RotatedGridZone
): DailyLifeRoutineStep | null {
  if (!rt.dailyRoutine || rt.dailyRoutine.length === 0) return null;
  const safeIdx = Math.abs(rt.dailyStepIndex) % rt.dailyRoutine.length;
  const step = rt.dailyRoutine[safeIdx];
  const nextIdx = (safeIdx + 1) % rt.dailyRoutine.length;
  if (nextIdx === 0) {
    rt.dailyCyclesCompleted += 1;
  }
  rt.dailyStepIndex = nextIdx;
  rt.dailyActivityId = step.id;
  rt.dailyTimeOfDay = step.timeOfDay;
  rt.dailyActivityLabelKm = step.labelKm;
  rt.dailyUrgeEn = step.urgeEn;
  rt.soloActivity = step.soloActivity;
  rt.currentEmotion = step.emotion;
  rt.autoActivityLabelKm = `${step.timeOfDay} ${step.shortLabelKm}`;
  rt.activeUrgeEn = step.urgeEn;
  rt.chatLineKm = pickFrom(rt, step.linesKm);
  rt.phase = "solo_activity";
  rt.phaseTimer = 0;
  rt.phaseDuration = clamp(step.durationSec * 0.62, 2.6, 4.6);

  if (step.id === "commute_home") {
    const spot = chooseRandomStrollSpot(rt, bounds, obstacles, ownRadius, gridZone);
    rt.targetX = spot.x;
    rt.targetZ = spot.z;
  }
  return step;
}

export function beginHouseSleepTrip(
  rt: SocialActorRuntime,
  houses: readonly SocialHouseTarget[],
  forcedHouseId?: string,
  mode: "sleep" | "visit" = "sleep"
): boolean {
  if (houses.length === 0) return false;
  const getApproach = (h: SocialHouseTarget) => ({
    x: h.hasStairs && h.stairBottomX !== undefined ? h.stairBottomX : h.doorOutsideX,
    z: h.hasStairs && h.stairBottomZ !== undefined ? h.stairBottomZ : h.doorOutsideZ,
  });
  let chosenHouse = forcedHouseId
    ? houses.find((h) => h.id === forcedHouseId)
    : undefined;
  if (!chosenHouse) {
    chosenHouse = houses[0];
    const firstApproach = getApproach(chosenHouse);
    let bestDist = Math.hypot(firstApproach.x - rt.x, firstApproach.z - rt.z);
    for (let hi = 1; hi < houses.length; hi += 1) {
      const candidate = houses[hi];
      const ca = getApproach(candidate);
      const d = Math.hypot(ca.x - rt.x, ca.z - rt.z);
      if (d < bestDist) {
        bestDist = d;
        chosenHouse = candidate;
      }
    }
  }
  const approach = getApproach(chosenHouse);
  const isVisit = mode === "visit";
  rt.partnerId = null;
  rt.targetShopId = null;
  rt.shopStage = null;
  rt.shopSellStage = null;
  rt.heldShopItemPropType = null;
  rt.heldShopBagTimerSec = 0;
  rt.targetFruitTreeId = null;
  rt.heldFruitPropType = null;
  rt.heldFruitBiteProgress = 0;
  rt.fruitPickCommitted = false;
  rt.targetVehicleId = null;
  rt.targetVehicleCategory = null;
  rt.vehicleStage = null;
  rt.targetWildlifeId = null;
  rt.dailyActivityId = null;
  rt.targetHouseId = chosenHouse.id;
  rt.houseStage = "to_door";
  rt.wantHouseDoorOpen = null;
  rt.houseVisitOnly = isVisit;
  rt.targetX = approach.x;
  rt.targetZ = approach.z;
  rt.currentEmotion = isVisit ? "joy_happy" : "exhausted_tired";
  rt.autoActivityLabelKm = isVisit
    ? chosenHouse.hasStairs
      ? `ដើរទៅឡើងជណ្តើរ ${chosenHouse.labelKm}`
      : `ដើរទៅចូល ${chosenHouse.labelKm}`
    : chosenHouse.hasStairs
      ? `ដើរទៅជណ្តើរ ${chosenHouse.labelKm}`
      : `ដើរទៅផ្ទះគេង (${chosenHouse.labelKm})`;
  rt.chatLineKm = isVisit
    ? chosenHouse.hasStairs
      ? `ទៅឡើងជណ្តើរលេង ${chosenHouse.labelKm}!`
      : `ចូលលេង ${chosenHouse.labelKm} សិន!`
    : `ងងុយគេងណាស់! ដើរទៅ ${chosenHouse.labelKm} សិន`;
  rt.speechTurnId += 1;
  rt.phase = "house_walk";
  rt.phaseTimer = 0;
  rt.phaseDuration = 16.0;
  return true;
}

export function beginShopTrip(
  rt: SocialActorRuntime,
  shops: readonly SocialShopTarget[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  forcedShopId?: string
): boolean {
  if (shops.length === 0) return false;
  let chosenShop: SocialShopTarget | undefined;
  if (forcedShopId) {
    chosenShop = shops.find((s) => s.id === forcedShopId);
  }
  if (!chosenShop) {
    const openShops = shops.filter((s) => s.isOpen);
    const pool = openShops.length > 0 ? openShops : shops;
    chosenShop = pickFrom(rt, pool);
  }
  if (!chosenShop) return false;
  rt.partnerId = null;
  rt.targetHouseId = null;
  rt.houseStage = null;
  rt.wantHouseDoorOpen = null;
  rt.targetFruitTreeId = null;
  rt.heldFruitPropType = null;
  rt.heldFruitBiteProgress = 0;
  rt.fruitPickCommitted = false;
  rt.targetVehicleId = null;
  rt.targetVehicleCategory = null;
  rt.vehicleStage = null;
  rt.targetWildlifeId = null;
  rt.dailyActivityId = null;
  rt.shopSellStage = null;
  rt.heldShopItemPropType = null;
  rt.heldShopBagTimerSec = 0;
  rt.targetShopId = chosenShop.id;
  rt.shopStage = "to_door";
  rt.targetX = clamp(
    chosenShop.doorOutsideX,
    Math.min(bounds.minX, chosenShop.doorOutsideX - 0.5),
    Math.max(bounds.maxX, chosenShop.doorOutsideX + 0.5)
  );
  rt.targetZ = clamp(
    chosenShop.doorOutsideZ,
    Math.min(bounds.minZ, chosenShop.doorOutsideZ - 0.5),
    Math.max(bounds.maxZ, chosenShop.doorOutsideZ + 0.5)
  );
  rt.currentEmotion = "curious";
  const itemLabel = chosenShop.itemNameKm ? `ទិញ${chosenShop.itemNameKm}` : "ទិញឥវ៉ាន់";
  rt.autoActivityLabelKm = `ដើរទៅ${itemLabel}នៅ ${chosenShop.labelKm}`;
  rt.intentLabelKm = itemLabel;
  rt.chatLineKm = `ទៅ${itemLabel}នៅ ${chosenShop.labelKm}!`;
  rt.speechTurnId += 1;
  rt.phase = "shop_walk";
  rt.phaseTimer = 0;
  rt.phaseDuration = Math.max(12.0, computeStrollDurationSec(rt, rt.targetX, rt.targetZ, 0.9, 5.0));
  return true;
}

/**
 * Starts a walk -> tend counter -> sell trip so a character can open/tend a shop
 * and invite passing characters to buy goods.
 */
export function beginShopSellTrip(
  rt: SocialActorRuntime,
  shops: readonly SocialShopTarget[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  forcedShopId?: string
): boolean {
  if (shops.length === 0) return false;
  let chosenShop: SocialShopTarget | undefined;
  if (forcedShopId) {
    chosenShop = shops.find((s) => s.id === forcedShopId);
  }
  if (!chosenShop) {
    const openShops = shops.filter((s) => s.isOpen);
    const pool = openShops.length > 0 ? openShops : shops;
    chosenShop = pickFrom(rt, pool);
  }
  if (!chosenShop) return false;
  rt.partnerId = null;
  rt.targetHouseId = null;
  rt.houseStage = null;
  rt.wantHouseDoorOpen = null;
  rt.targetFruitTreeId = null;
  rt.heldFruitPropType = null;
  rt.heldFruitBiteProgress = 0;
  rt.fruitPickCommitted = false;
  rt.targetVehicleId = null;
  rt.targetVehicleCategory = null;
  rt.vehicleStage = null;
  rt.targetWildlifeId = null;
  rt.dailyActivityId = null;
  rt.shopStage = null;
  rt.heldShopItemPropType = null;
  rt.heldShopBagTimerSec = 0;
  rt.targetShopId = chosenShop.id;
  rt.shopSellStage = "to_door";
  rt.targetX = clamp(
    chosenShop.doorOutsideX,
    Math.min(bounds.minX, chosenShop.doorOutsideX - 0.5),
    Math.max(bounds.maxX, chosenShop.doorOutsideX + 0.5)
  );
  rt.targetZ = clamp(
    chosenShop.doorOutsideZ,
    Math.min(bounds.minZ, chosenShop.doorOutsideZ - 0.5),
    Math.max(bounds.maxZ, chosenShop.doorOutsideZ + 0.5)
  );
  rt.currentEmotion = "joy_happy";
  rt.autoActivityLabelKm = `ដើរទៅលក់ដូរនៅ ${chosenShop.labelKm}`;
  rt.intentLabelKm = `លក់ដូរនៅ ${chosenShop.labelKm}`;
  rt.chatLineKm = `ទៅបើកហាងលក់ដូរនៅ ${chosenShop.labelKm}!`;
  rt.speechTurnId += 1;
  rt.phase = "shop_sell_walk";
  rt.phaseTimer = 0;
  rt.phaseDuration = Math.max(12.0, computeStrollDurationSec(rt, rt.targetX, rt.targetZ, 0.9, 5.0));
  return true;
}

/**
 * Starts a walk -> pick -> eat trip to either a specific fruit tree (when triggered manually)
 * or the closest/randomly chosen fruit tree that still has ripe fruit available.
 */
export function beginFruitPickTrip(
  rt: SocialActorRuntime,
  fruitTrees: readonly SocialFruitTreeTarget[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  forcedTreeId?: string
): boolean {
  if (fruitTrees.length === 0) return false;
  let chosen: SocialFruitTreeTarget | undefined;
  if (forcedTreeId) {
    chosen = fruitTrees.find((t) => t.id === forcedTreeId);
  }
  if (!chosen) {
    const withFruit = fruitTrees.filter((t) => t.availableCount > 0);
    if (withFruit.length === 0) return false;
    // Prefer closer trees with a slight randomness so multiple characters spread naturally
    const ranked = [...withFruit].sort((a, b) => {
      const da = Math.hypot(a.treeX - rt.x, a.treeZ - rt.z);
      const db = Math.hypot(b.treeX - rt.x, b.treeZ - rt.z);
      return da - db;
    });
    const topPool = ranked.slice(0, Math.min(3, ranked.length));
    chosen = pickFrom(rt, topPool);
  }
  if (!chosen || chosen.availableCount <= 0) return false;

  const baseStandDist = Math.max(0.65, Math.hypot(chosen.standX - chosen.treeX, chosen.standZ - chosen.treeZ));
  const dx = rt.x - chosen.treeX;
  const dz = rt.z - chosen.treeZ;
  const len = Math.hypot(dx, dz);
  const dirX = len > 0.05 ? dx / len : 0;
  const dirZ = len > 0.05 ? dz / len : 1;
  const goalX = clamp(
    chosen.treeX + dirX * baseStandDist,
    Math.min(bounds.minX, chosen.treeX - baseStandDist - 0.5),
    Math.max(bounds.maxX, chosen.treeX + baseStandDist + 0.5)
  );
  const goalZ = clamp(
    chosen.treeZ + dirZ * baseStandDist,
    Math.min(bounds.minZ, chosen.treeZ - baseStandDist - 0.5),
    Math.max(bounds.maxZ, chosen.treeZ + baseStandDist + 0.5)
  );

  rt.partnerId = null;
  rt.targetShopId = null;
  rt.shopStage = null;
  rt.targetHouseId = null;
  rt.houseStage = null;
  rt.wantHouseDoorOpen = null;
  rt.targetVehicleId = null;
  rt.targetVehicleCategory = null;
  rt.vehicleStage = null;
  rt.targetWildlifeId = null;
  rt.dailyActivityId = null;
  rt.targetFruitTreeId = chosen.id;
  rt.heldFruitPropType = null;
  rt.heldFruitBiteProgress = 0;
  rt.fruitPickCommitted = false;
  rt.targetX = goalX;
  rt.targetZ = goalZ;
  rt.currentEmotion = "curious";
  rt.autoActivityLabelKm = `ដើរទៅបេះ${chosen.fruitNameKm}`;
  rt.intentLabelKm = `បេះ${chosen.fruitNameKm}`;
  rt.chatLineKm = pickFrom(
    rt,
    chosen.pickLinesKm.length > 0 ? chosen.pickLinesKm : [`ទៅបេះ${chosen.fruitNameKm}ញ៉ាំ!`]
  );
  rt.speechTurnId += 1;
  rt.phase = "fruit_walk";
  rt.phaseTimer = 0;
  rt.phaseDuration = computeStrollDurationSec(rt, goalX, goalZ, 0.92, 4.5);
  return true;
}

/**
 * Starts a full interactive meat cooking trip:
 * walk to raw meat platter -> pick up meat -> carry to nearest stove/BBQ grill (if present)
 * -> cook raw meat into a steaming golden cooked dish -> eat it happily and restore energy!
 */
export function beginMeatCookTrip(
  rt: SocialActorRuntime,
  meats: readonly SocialMeatTarget[],
  cookingStations: readonly SocialCookingStationTarget[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  forcedMeatId?: string
): boolean {
  if (meats.length === 0) return false;
  let chosen: SocialMeatTarget | undefined;
  if (forcedMeatId) {
    chosen = meats.find((m) => m.id === forcedMeatId);
  }
  if (!chosen) {
    const withMeat = meats.filter((m) => m.availableCount > 0);
    if (withMeat.length === 0) return false;
    const ranked = [...withMeat].sort(
      (a, b) =>
        Math.hypot(a.meatX - rt.x, a.meatZ - rt.z) -
        Math.hypot(b.meatX - rt.x, b.meatZ - rt.z)
    );
    chosen = pickFrom(rt, ranked.slice(0, Math.min(3, ranked.length)));
  }
  if (!chosen || chosen.availableCount <= 0) return false;

  const baseStandDist = Math.max(
    0.58,
    Math.hypot(chosen.standX - chosen.meatX, chosen.standZ - chosen.meatZ)
  );
  const dx = rt.x - chosen.meatX;
  const dz = rt.z - chosen.meatZ;
  const len = Math.hypot(dx, dz);
  const dirX = len > 0.05 ? dx / len : 0;
  const dirZ = len > 0.05 ? dz / len : 1;
  const goalX = clamp(
    chosen.meatX + dirX * baseStandDist,
    Math.min(bounds.minX, chosen.meatX - baseStandDist - 0.5),
    Math.max(bounds.maxX, chosen.meatX + baseStandDist + 0.5)
  );
  const goalZ = clamp(
    chosen.meatZ + dirZ * baseStandDist,
    Math.min(bounds.minZ, chosen.meatZ - baseStandDist - 0.5),
    Math.max(bounds.maxZ, chosen.meatZ + baseStandDist + 0.5)
  );

  // Choose nearest cooking station (BBQ grill / gas stove / clay stove / wok / pot) if present
  let bestStation: SocialCookingStationTarget | null = null;
  if (cookingStations.length > 0) {
    bestStation = [...cookingStations].sort(
      (a, b) =>
        Math.hypot(a.standX - chosen!.meatX, a.standZ - chosen!.meatZ) -
        Math.hypot(b.standX - chosen!.meatX, b.standZ - chosen!.meatZ)
    )[0];
  }

  rt.partnerId = null;
  rt.targetShopId = null;
  rt.shopStage = null;
  rt.targetHouseId = null;
  rt.houseStage = null;
  rt.wantHouseDoorOpen = null;
  rt.targetVehicleId = null;
  rt.targetVehicleCategory = null;
  rt.vehicleStage = null;
  rt.targetWildlifeId = null;
  rt.dailyActivityId = null;
  rt.targetFruitTreeId = null;
  rt.heldFruitPropType = null;
  rt.heldFruitBiteProgress = 0;
  rt.fruitPickCommitted = false;
  rt.targetMeatPropId = chosen.id;
  rt.targetCookingStationId = bestStation ? bestStation.id : null;
  rt.heldMeatPropType = null;
  rt.heldMeatCooked = false;
  rt.heldMeatBiteProgress = 0;
  rt.meatPickCommitted = false;
  rt.meatCookDurationSec = chosen.cookDurationSec;
  rt.meatCookedNameKm = chosen.cookedNameKm;
  rt.targetX = goalX;
  rt.targetZ = goalZ;
  rt.currentEmotion = "curious";
  rt.autoActivityLabelKm = `ដើរទៅយក${chosen.rawNameKm}`;
  rt.intentLabelKm = `យក${chosen.rawNameKm}ទៅធ្វើម្ហូប`;
  rt.chatLineKm = pickFrom(
    rt,
    chosen.pickLinesKm.length > 0 ? chosen.pickLinesKm : [`យក${chosen.rawNameKm}ទៅធ្វើម្ហូប!`]
  );
  rt.speechTurnId += 1;
  rt.phase = "meat_walk";
  rt.phaseTimer = 0;
  rt.phaseDuration = computeStrollDurationSec(rt, goalX, goalZ, 0.94, 4.5);
  return true;
}

function findBestFreeDiningSeat(
  target: SocialDiningTarget,
  allRuntimes: Map<string, SocialActorRuntime> | undefined,
  excludeActorId: string,
  refX: number,
  refZ: number
): { seatIndex: number; seat: SocialDiningSeat; isFree: boolean } {
  const seatList: readonly SocialDiningSeat[] =
    target.seats && target.seats.length > 0
      ? target.seats
      : [
          {
            standX: target.standX,
            standZ: target.standZ,
            seatX: target.seatX ?? target.standX,
            seatZ: target.seatZ ?? target.standZ,
            seatY: target.seatY ?? 0,
            faceYaw: target.faceYaw,
          },
        ];
  const taken = new Set<number>();
  if (allRuntimes) {
    allRuntimes.forEach((other) => {
      if (other.id === excludeActorId) return;
      if (other.phase !== "dining_walk" && other.phase !== "dining_eat") return;
      const seatedPropId = other.diningCarryToSeatId ?? other.targetDiningPropId;
      if (seatedPropId === target.id && other.diningSeatIndex >= 0) {
        taken.add(other.diningSeatIndex);
      }
    });
  }
  let bestFreeIdx = -1;
  let bestFreeDist = Infinity;
  let bestAnyIdx = 0;
  let bestAnyDist = Infinity;
  for (let i = 0; i < seatList.length; i += 1) {
    const s = seatList[i];
    const d = Math.hypot(s.standX - refX, s.standZ - refZ);
    if (d < bestAnyDist) {
      bestAnyDist = d;
      bestAnyIdx = i;
    }
    if (!taken.has(i) && d < bestFreeDist) {
      bestFreeDist = d;
      bestFreeIdx = i;
    }
  }
  if (bestFreeIdx >= 0) {
    return { seatIndex: bestFreeIdx, seat: seatList[bestFreeIdx], isFree: true };
  }
  return { seatIndex: bestAnyIdx, seat: seatList[bestAnyIdx], isFree: false };
}

function findNearestFreeChairTarget(
  diningTargets: readonly SocialDiningTarget[],
  allRuntimes: Map<string, SocialActorRuntime>,
  excludeActorId: string,
  fromX: number,
  fromZ: number,
  maxDist = 5.5
): { target: SocialDiningTarget; seatIndex: number; seat: SocialDiningSeat } | null {
  let best: { target: SocialDiningTarget; seatIndex: number; seat: SocialDiningSeat; dist: number } | null = null;
  for (const cand of diningTargets) {
    if (cand.kind !== "chair" && cand.kind !== "table_set") continue;
    const pick = findBestFreeDiningSeat(cand, allRuntimes, excludeActorId, fromX, fromZ);
    if (!pick.isFree) continue;
    const d = Math.hypot(pick.seat.standX - fromX, pick.seat.standZ - fromZ);
    if (d > maxDist) continue;
    // Prefer standalone chairs slightly so characters carry food/drink right onto a chair when both exist
    const score = cand.kind === "chair" ? d * 0.85 : d;
    if (!best || score < best.dist) {
      best = { target: cand, seatIndex: pick.seatIndex, seat: pick.seat, dist: score };
    }
  }
  return best ? { target: best.target, seatIndex: best.seatIndex, seat: best.seat } : null;
}

/**
 * Starts an interactive dining / drinking / sitting trip:
 * walk to table set, chair, meal dish, rice bowl, or drink -> sit ON the actual chair cushion
 * (carrying standalone food/drinks to a nearby free chair if available) -> eat or sip joyfully
 * with Khmer dialogue bubbles, chewing/sipping cues, and energy restoration.
 */
export function beginDiningTrip(
  rt: SocialActorRuntime,
  diningTargets: readonly SocialDiningTarget[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  forcedPropId?: string,
  allRuntimes?: Map<string, SocialActorRuntime>
): boolean {
  if (diningTargets.length === 0) return false;
  let chosen: SocialDiningTarget | undefined;
  if (forcedPropId) {
    chosen = diningTargets.find((d) => d.id === forcedPropId);
  }
  if (!chosen) {
    const usable = diningTargets.filter((d) => d.kind === "chair" || d.availableCount > 0);
    if (usable.length === 0) return false;
    // Prefer items with free seats / stock so characters spread naturally across all 20 dining items
    const ranked = [...usable].sort((a, b) => {
      const seatA =
        a.kind === "chair" || a.kind === "table_set"
          ? findBestFreeDiningSeat(a, allRuntimes, rt.id, rt.x, rt.z).isFree
            ? 0
            : 1
          : 0;
      const seatB =
        b.kind === "chair" || b.kind === "table_set"
          ? findBestFreeDiningSeat(b, allRuntimes, rt.id, rt.x, rt.z).isFree
            ? 0
            : 1
          : 0;
      if (seatA !== seatB) return seatA - seatB;
      return (
        Math.hypot(a.standX - rt.x, a.standZ - rt.z) -
        Math.hypot(b.standX - rt.x, b.standZ - rt.z)
      );
    });
    const poolSize = Math.min(Math.max(4, Math.min(6, ranked.length)), ranked.length);
    chosen = pickFrom(rt, ranked.slice(0, poolSize));
  }
  if (!chosen || (chosen.kind !== "chair" && chosen.availableCount <= 0)) return false;

  const pickedSeat = findBestFreeDiningSeat(chosen, allRuntimes, rt.id, rt.x, rt.z);
  const goalX = clamp(
    pickedSeat.seat.standX,
    Math.min(bounds.minX, pickedSeat.seat.standX - 0.5),
    Math.max(bounds.maxX, pickedSeat.seat.standX + 0.5)
  );
  const goalZ = clamp(
    pickedSeat.seat.standZ,
    Math.min(bounds.minZ, pickedSeat.seat.standZ - 0.5),
    Math.max(bounds.maxZ, pickedSeat.seat.standZ + 0.5)
  );

  rt.partnerId = null;
  rt.targetShopId = null;
  rt.shopStage = null;
  rt.targetHouseId = null;
  rt.houseStage = null;
  rt.wantHouseDoorOpen = null;
  rt.targetVehicleId = null;
  rt.targetVehicleCategory = null;
  rt.vehicleStage = null;
  rt.targetWildlifeId = null;
  rt.dailyActivityId = null;
  rt.targetFruitTreeId = null;
  rt.heldFruitPropType = null;
  rt.heldFruitBiteProgress = 0;
  rt.fruitPickCommitted = false;
  rt.targetMeatPropId = null;
  rt.targetCookingStationId = null;
  rt.heldMeatPropType = null;
  rt.heldMeatCooked = false;
  rt.heldMeatBiteProgress = 0;
  rt.meatPickCommitted = false;

  rt.targetDiningPropId = chosen.id;
  rt.heldDiningPropType = null;
  rt.diningShouldSit = chosen.shouldSit;
  rt.diningIsDrink = chosen.isDrink;
  rt.diningBiteProgress = 0;
  rt.diningTakenCommitted = false;
  rt.diningItemNameKm = chosen.itemNameKm;
  rt.diningStage = "to_item";
  rt.diningSeatIndex = pickedSeat.seatIndex;
  rt.diningStandX = pickedSeat.seat.standX;
  rt.diningStandZ = pickedSeat.seat.standZ;
  rt.diningSeatX = chosen.shouldSit ? pickedSeat.seat.seatX : null;
  rt.diningSeatZ = chosen.shouldSit ? pickedSeat.seat.seatZ : null;
  rt.diningSeatY = chosen.shouldSit ? pickedSeat.seat.seatY : 0;
  rt.diningFaceYaw = pickedSeat.seat.faceYaw;
  rt.diningCarryToSeatId = null;
  rt.targetX = goalX;
  rt.targetZ = goalZ;
  rt.currentEmotion = "joy_happy";
  rt.autoActivityLabelKm =
    chosen.kind === "chair"
      ? `ដើរទៅអង្គុយ${chosen.itemNameKm}`
      : chosen.isDrink
        ? `ដើរទៅផឹក${chosen.itemNameKm}`
        : `ដើរទៅញ៉ាំ${chosen.itemNameKm}`;
  rt.intentLabelKm =
    chosen.kind === "chair"
      ? `អង្គុយ${chosen.itemNameKm}`
      : chosen.isDrink
        ? `ផឹក${chosen.itemNameKm}`
        : `ញ៉ាំ${chosen.itemNameKm}`;
  rt.chatLineKm =
    chosen.kind === "chair"
      ? `យេ៎! ទៅអង្គុយ${chosen.itemNameKm}សម្រាក់បន្តិច!`
      : chosen.isDrink
        ? `យេ៎! ទៅផឹក${chosen.itemNameKm}ឲ្យត្រជាក់ចិត្ត!`
        : `យេ៎! ទៅញ៉ាំ${chosen.itemNameKm}ឲ្យឆ្ងាញ់!`;
  rt.speechTurnId += 1;
  rt.phase = "dining_walk";
  rt.phaseTimer = 0;
  rt.phaseDuration = computeStrollDurationSec(rt, goalX, goalZ, 0.94, 4.5);
  return true;
}

function getVehicleLabelKm(category: "car" | "moto" | "bike" | "boat" | "aircraft" | "military", fallback?: string): string {
  if (fallback && fallback.trim().length > 0) return fallback.trim();
  if (category === "bike") return "កង់";
  if (category === "moto") return "ម៉ូតូ";
  if (category === "boat") return "ទូក";
  if (category === "aircraft") return "យន្តហោះ";
  if (category === "military") return "យានយោធា";
  return "ឡាន";
}

function getFreeLandVehicles(
  peers: readonly SocialPeerSnapshot[],
  allRuntimes: Map<string, SocialActorRuntime>,
  excludeActorId: string
): SocialPeerSnapshot[] {
  const claimed = new Set<string>();
  allRuntimes.forEach((other, otherId) => {
    if (otherId !== excludeActorId && other.targetVehicleId) {
      claimed.add(other.targetVehicleId);
    }
  });
  return peers.filter((p) => {
    if (p.kind !== "vehicle" || !p.isAvailable) return false;
    if (claimed.has(p.id)) return false;
    const cat = p.vehicleCategory ?? "car";
    return cat === "bike" || cat === "moto" || cat === "car";
  });
}

function beginVehicleRideTrip(
  rt: SocialActorRuntime,
  peers: readonly SocialPeerSnapshot[],
  allRuntimes: Map<string, SocialActorRuntime>,
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  gridZone?: RotatedGridZone
): boolean {
  const freeVehicles = getFreeLandVehicles(peers, allRuntimes, rt.id);
  if (freeVehicles.length === 0) return false;
  const chosen = pickFrom(rt, freeVehicles);
  const category = chosen.vehicleCategory ?? "car";
  const label = getVehicleLabelKm(category, chosen.labelKm);
  const dx = rt.x - chosen.x;
  const dz = rt.z - chosen.z;
  const dLen = Math.hypot(dx, dz) || 1;
  const standOff = Math.max(0.58, chosen.radius * 0.85 + 0.36);
  const approachPt = clampPointToRoamArea(
    chosen.x + (dx / dLen) * standOff,
    chosen.z + (dz / dLen) * standOff,
    bounds,
    0.45,
    0.35,
    gridZone
  );
  rt.partnerId = null;
  rt.targetShopId = null;
  rt.shopStage = null;
  rt.targetHouseId = null;
  rt.houseStage = null;
  rt.wantHouseDoorOpen = null;
  rt.targetWildlifeId = null;
  rt.dailyActivityId = null;
  rt.targetVehicleId = chosen.id;
  rt.targetVehicleCategory = category;
  rt.vehicleStage = "to_vehicle";
  rt.rideSpeed = 0;
  rt.rideWaitSec = 0;
  rt.justDismountedTired = false;
  rt.targetX = approachPt.x;
  rt.targetZ = approachPt.z;
  rt.currentEmotion = "joy_happy";
  rt.autoActivityLabelKm = `ដើរទៅជិះ ${label}`;
  rt.chatLineKm = pickFrom(
    rt,
    category === "bike"
      ? SOCIAL_BIKE_WALK_LINES_KM
      : category === "moto"
        ? SOCIAL_MOTO_WALK_LINES_KM
        : SOCIAL_CAR_WALK_LINES_KM
  );
  rt.speechTurnId += 1;
  rt.phase = "vehicle_walk";
  rt.phaseTimer = 0;
  rt.phaseDuration = computeStrollDurationSec(rt, approachPt.x, approachPt.z, 0.95, 2.5);
  return true;
}

function beginWatchAnimalTrip(
  rt: SocialActorRuntime,
  wildlife: readonly SocialPeerSnapshot[],
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  gridZone?: RotatedGridZone
): boolean {
  if (wildlife.length === 0) return false;
  const animal = pickFrom(rt, wildlife);
  const smart = resolveSmartSocialReaction(rt.baseEmotion, animal.emotion ?? "calm_peaceful", "wildlife");
  const dirX = rt.x - animal.x;
  const dirZ = rt.z - animal.z;
  const len = Math.hypot(dirX, dirZ) || 1;
  const watchPt = clampPointToRoamArea(
    animal.x + (dirX / len) * (animal.radius + 0.95 + Math.max(0, smart.personalSpaceBonus)),
    animal.z + (dirZ / len) * (animal.radius + 0.95 + Math.max(0, smart.personalSpaceBonus)),
    bounds,
    0.45,
    0.35,
    gridZone
  );
  rt.targetX = watchPt.x;
  rt.targetZ = watchPt.z;
  rt.partnerId = null;
  rt.dailyActivityId = null;
  rt.targetShopId = null;
  rt.shopStage = null;
  rt.targetHouseId = null;
  rt.houseStage = null;
  rt.wantHouseDoorOpen = null;
  rt.targetWildlifeId = animal.id;
  rt.soloActivity = "admire_car";
  rt.currentEmotion = smart.reactionEmotion;
  rt.reactionTag = smart.relationshipTag;
  const animalName = getWildlifeExactLabelKm(animal.characterId, animal.labelKm);
  const cleanAnimalName = animalName.replace(/\s*3D$/iu, "").trim();
  const speakerAge = resolveCharacterAgeInfo(rt.characterId, rt.brainArchetypeKm);
  rt.intentLabelKm = `មើល ${cleanAnimalName}`;
  rt.autoActivityLabelKm = `មើល ${cleanAnimalName}`;
  rt.chatLineKm = buildVerifiedObjectLineKm(
    {
      id: animal.id,
      source: "wildlife",
      category: "wildlife",
      typeKey: animal.characterId || animal.id,
      nameKm: animalName,
      spokenNameKm: cleanAnimalName,
      distanceM: Math.max(0, Math.hypot(animal.x - rt.x, animal.z - rt.z) - animal.radius),
      directionKm: "នៅខាងមុខ",
      angleRad: 0,
      x: animal.x,
      z: animal.z,
      radius: animal.radius,
      isCustomLabel: false,
      ...resolveObjectKnowledge({
        category: "wildlife",
        typeKey: animal.characterId || animal.id,
        nameKm: animalName,
        spokenNameKm: cleanAnimalName,
      }),
    },
    speakerAge,
    "admire"
  );
  rt.phase = "solo_activity";
  rt.phaseTimer = 0;
  rt.phaseDuration = 4.2 + nextRand(rt) * 1.6;
  return true;
}

interface SocialFloorMeta {
  turnSeq: number;
  preferredNextId: string | null;
  lastSpeakerId: string | null;
  conversations: Map<string, SocialConversationContext>;
  globalRecentLines: string[];
  backgroundId?: Story3DBackgroundId;
  addressByName?: boolean;
}

const socialFloorMetaMap = new WeakMap<
  Map<string, SocialActorRuntime>,
  SocialFloorMeta
>();

function getSocialFloorMeta(
  allRuntimes: Map<string, SocialActorRuntime>
): SocialFloorMeta {
  let meta = socialFloorMetaMap.get(allRuntimes);
  if (!meta) {
    meta = {
      turnSeq: 0,
      preferredNextId: null,
      lastSpeakerId: null,
      conversations: new Map<string, SocialConversationContext>(),
      globalRecentLines: [],
    };
    socialFloorMetaMap.set(allRuntimes, meta);
  }
  return meta;
}

const GLOBAL_RECENT_CAP = 1200;

/**
 * Returns the most recent conversation turns between two characters so live AI
 * dialogue can maintain multi-turn memory and answer follow-up questions accurately.
 */
export function getSocialPairConversationHistory(
  allRuntimes: Map<string, SocialActorRuntime>,
  actorAId: string,
  actorBId: string,
  limit = 10
): Array<{ speakerId: string; textKm: string; emotion: string; role?: string; intent?: string }> {
  const meta = socialFloorMetaMap.get(allRuntimes);
  if (!meta) return [];
  const pairKey = makeSocialPairKey(actorAId, actorBId);
  const conv = meta.conversations.get(pairKey);
  if (!conv || conv.history.length === 0) return [];
  return conv.history
    .slice(-Math.max(1, Math.min(16, limit)))
    .map((h) => ({
      speakerId: h.speakerId,
      textKm: h.textKm,
      emotion: h.emotion,
      ...(h.role ? { role: h.role } : {}),
      ...(h.intent ? { intent: h.intent } : {}),
    }));
}

/**
 * Returns structured story memory for a pair so live AI dialogue stays coherent
 * across turns and returning encounters.
 */
export function getSocialPairConversationMemory(
  allRuntimes: Map<string, SocialActorRuntime>,
  actorAId: string,
  actorBId: string
): {
  memorySummaryKm: string;
  activeTopic: string;
  lastIntent: string;
  lastSpeakerRole: string;
  memoryFacts: string[];
  encounterCount: number;
} | null {
  const meta = socialFloorMetaMap.get(allRuntimes);
  if (!meta) return null;
  const pairKey = makeSocialPairKey(actorAId, actorBId);
  const conv = meta.conversations.get(pairKey);
  if (!conv) return null;
  return {
    memorySummaryKm: conv.memorySummaryKm || buildStoryMemorySummaryKm(conv),
    activeTopic: conv.activeStoryTopic ?? conv.topic,
    lastIntent: conv.lastIntent ?? "statement",
    lastSpeakerRole: conv.lastSpeakerRole ?? "speaker",
    memoryFacts: [...(conv.memoryFacts ?? [])],
    encounterCount: conv.encounterCount ?? 1,
  };
}

function pushGlobalRecentLine(meta: SocialFloorMeta, rawLine: string): void {
  const clean = (rawLine || "").trim();
  if (!clean) return;
  const existingIdx = meta.globalRecentLines.indexOf(clean);
  if (existingIdx >= 0) {
    meta.globalRecentLines.splice(existingIdx, 1);
  }
  meta.globalRecentLines.push(clean);
  if (meta.globalRecentLines.length > GLOBAL_RECENT_CAP) {
    meta.globalRecentLines.shift();
  }
}

function pickFreshFromGlobal(
  rt: SocialActorRuntime,
  pool: readonly string[],
  meta: SocialFloorMeta
): string {
  if (pool.length === 0) return "";
  const recentSet = new Set(meta.globalRecentLines);
  const fresh = pool.filter((l) => !recentSet.has(l.trim()));
  const chosen = pickFrom(rt, fresh.length > 0 ? fresh : pool);
  pushGlobalRecentLine(meta, chosen);
  return chosen;
}

function normalizeCmpSpeechText(raw: string): string {
  return String(raw || "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Evaluates whether the current speaker should keep holding the floor or finish cleanly
 * based on real-time Neural TTS playback status.
 * Ensures every sentence finishes completely before the partner begins replying.
 */
function evaluateVoiceTurnGate(params: {
  rt: SocialActorRuntime;
  voiceSync?: SocialVoiceSyncState;
  spokenTextKm: string;
  dt: number;
  fallbackDurationSec: number;
}): {
  shouldEnd: boolean;
  isBuffering: boolean;
  isActivelyPlaying: boolean;
} {
  const { rt, voiceSync, spokenTextKm, dt, fallbackDurationSec } = params;
  if (!voiceSync?.enabled) {
    rt.voiceDoneBeatSec = 0;
    return {
      shouldEnd: rt.turnElapsedSec >= fallbackDurationSec,
      isBuffering: false,
      isActivelyPlaying: false,
    };
  }

  const targetNorm = normalizeCmpSpeechText(spokenTextKm);
  const voiceNorm = normalizeCmpSpeechText(voiceSync.text);
  const isMyVoiceEvent =
    voiceSync.actorId === rt.id && (!voiceNorm || !targetNorm || voiceNorm === targetNorm);

  // Safety ceiling so a dead network never freezes a character mid-turn forever
  if (rt.turnElapsedSec >= 16.0) {
    rt.voiceDoneBeatSec = 0;
    return { shouldEnd: true, isBuffering: false, isActivelyPlaying: false };
  }

  if (isMyVoiceEvent) {
    if (voiceSync.status === "loading") {
      rt.voiceDoneBeatSec = 0;
      if (voiceSync.loadingElapsedSec >= 9.5) {
        return {
          shouldEnd: rt.turnElapsedSec >= Math.max(fallbackDurationSec, 2.2),
          isBuffering: false,
          isActivelyPlaying: false,
        };
      }
      return { shouldEnd: false, isBuffering: true, isActivelyPlaying: false };
    }
    if (voiceSync.status === "playing") {
      rt.voiceDoneBeatSec = 0;
      if (voiceSync.durationSec > 0.2) {
        const remaining = Math.max(0.2, voiceSync.durationSec - voiceSync.currentTimeSec);
        rt.phaseDuration = Math.max(rt.phaseDuration, rt.turnElapsedSec + remaining);
      } else {
        rt.phaseDuration = Math.max(
          rt.phaseDuration,
          Math.max(fallbackDurationSec, estimateKhmerSpeechDurationSec(spokenTextKm))
        );
      }
      return { shouldEnd: false, isBuffering: false, isActivelyPlaying: true };
    }
    if (voiceSync.status === "ended") {
      rt.voiceDoneBeatSec += dt;
      // Short natural human reaction breath after finishing a sentence
      return {
        shouldEnd: rt.voiceDoneBeatSec >= 0.24,
        isBuffering: false,
        isActivelyPlaying: false,
      };
    }
    if (voiceSync.status === "error") {
      const est = Math.max(1.8, estimateKhmerSpeechDurationSec(spokenTextKm));
      return {
        shouldEnd: rt.turnElapsedSec >= est,
        isBuffering: false,
        isActivelyPlaying: false,
      };
    }
  }

  // Give the viewport a short window after entering a speaking turn to kick off Neural audio
  if (rt.turnElapsedSec < 0.75) {
    return { shouldEnd: false, isBuffering: true, isActivelyPlaying: false };
  }
  // If no audio ever bound (e.g. un-speakable line), hold for estimated reading length
  const minReadableSec = Math.max(fallbackDurationSec, estimateKhmerSpeechDurationSec(spokenTextKm));
  return {
    shouldEnd: rt.turnElapsedSec >= minReadableSec,
    isBuffering: false,
    isActivelyPlaying: false,
  };
}

function resolveRuntimeNameKm(
  rt: SocialActorRuntime,
  peers?: readonly SocialPeerSnapshot[]
): string {
  const fromRt = cleanSpokenCharacterNameKm(rt.displayNameKm);
  if (fromRt) return fromRt;
  const fromPeer = peers
    ? cleanSpokenCharacterNameKm(peers.find((p) => p.id === rt.id)?.labelKm)
    : "";
  if (fromPeer) return fromPeer;
  const fromCatalog = (DOLL_CHARACTER_CATALOG as Record<string, { nameKm?: string } | undefined>)[
    rt.characterId
  ]?.nameKm;
  return cleanSpokenCharacterNameKm(fromCatalog);
}

function isDistressedEmotion(emotion: DollEmotion): boolean {
  return (
    emotion === "sad" ||
    emotion === "hopeless" ||
    emotion === "lonely" ||
    emotion === "angry" ||
    emotion === "hate_resentful" ||
    emotion === "exhausted_tired"
  );
}

function buildSmartBlockedSet(
  pairRecent?: readonly string[],
  globalRecent?: readonly string[]
): Set<string> {
  const out = new Set<string>();
  const norm = (s: string) =>
    String(s || "")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
      .replace(/[!?។….,\s]+/gu, "")
      .trim()
      .toLowerCase();
  if (pairRecent) {
    for (const s of pairRecent) out.add(norm(s));
  }
  if (globalRecent) {
    for (const s of globalRecent) out.add(norm(s));
  }
  return out;
}

function trySmartLocationDialogue(params: {
  meta: SocialFloorMeta;
  mode: "opening" | "reply" | "farewell";
  speaker: SocialActorRuntime;
  partner: SocialActorRuntime | null | undefined;
  partnerNameKm: string;
  pairRecent?: readonly string[];
  randValue: number;
  partnerEmotion?: DollEmotion;
}): { textKm: string; replyEmotion: DollEmotion } | null {
  const bgId = params.meta.backgroundId;
  if (!bgId) return null;
  const speakerAge = resolveCharacterAgeInfo(
    params.speaker.characterId,
    params.speaker.brainArchetypeKm
  );
  if (speakerAge.stageId === "infant_8m") return null;
  if (
    params.mode !== "farewell" &&
    params.partnerEmotion &&
    isDistressedEmotion(params.partnerEmotion)
  ) {
    return null;
  }
  const picked = pickSmartBackgroundDialogueLine({
    backgroundId: bgId,
    mode: params.mode,
    partnerNameKm: params.partnerNameKm,
    addressByName: params.meta.addressByName !== false,
    blockedAll: buildSmartBlockedSet(params.pairRecent, params.meta.globalRecentLines),
    pairRecentOnly: buildSmartBlockedSet(params.pairRecent),
    randValue: params.randValue,
  });
  if (!picked) return null;
  return {
    textKm: picked.textKm,
    replyEmotion: picked.emotion,
  };
}

/**
 * Records the speaker's line in pair conversation history and pre-computes the partner's
 * contextual Khmer reply so the viewport can prefetch its voice while the speaker is still talking.
 */
function recordTurnAndPreparePartnerReply(params: {
  speaker: SocialActorRuntime;
  partner: SocialActorRuntime;
  allRuntimes: Map<string, SocialActorRuntime>;
  lineKm: string;
  isGreetReply?: boolean;
}): void {
  const { speaker, partner, allRuntimes, lineKm, isGreetReply } = params;
  const cleanLine = (lineKm || "").trim();
  if (!cleanLine || speaker.recordedCurrentTurn) return;
  speaker.recordedCurrentTurn = true;
  speaker.lastSpokenLineKm = cleanLine;

  const meta = getSocialFloorMeta(allRuntimes);
  pushGlobalRecentLine(meta, cleanLine);
  const pairKey = makeSocialPairKey(speaker.id, partner.id);
  const updated = recordSocialConversationTurn(meta.conversations.get(pairKey), {
    pairKey,
    speakerId: speaker.id,
    textKm: cleanLine,
    emotion: speaker.currentEmotion,
  });
  meta.conversations.set(pairKey, updated);

  const speakerNameKm = resolveRuntimeNameKm(speaker);
  const partnerNameKm = resolveRuntimeNameKm(partner);
  const isClosing = !isGreetReply && partner.turnsRemaining <= 0;
  const smartLine = trySmartLocationDialogue({
    meta,
    mode: isClosing ? "farewell" : "reply",
    speaker: partner,
    partner: speaker,
    partnerNameKm: speakerNameKm,
    pairRecent: updated.recentLines,
    randValue: nextRand(partner),
    partnerEmotion: speaker.currentEmotion,
  });
  const reply = smartLine
    ? { textKm: smartLine.textKm, replyEmotion: smartLine.replyEmotion }
    : isGreetReply
      ? buildGreetingReplyLine({
          initiatorGreetingKm: cleanLine,
          partnerEmotion: speaker.currentEmotion,
          ownBaseEmotion: partner.baseEmotion,
          recentLines: updated.recentLines,
          globalRecentLines: meta.globalRecentLines,
          usedTopics: updated.usedTopics,
          randValue: nextRand(partner),
          speakerCharacterId: partner.characterId,
          speakerArchetypeKm: partner.brainArchetypeKm,
          speakerNameKm: partnerNameKm,
          partnerCharacterId: speaker.characterId,
          partnerArchetypeKm: speaker.brainArchetypeKm,
          partnerNameKm: speakerNameKm,
          addressByName: meta.addressByName === true,
          nearbyObjects: partner.nearbyObjects,
          conversationContext: updated,
        })
      : buildContextualSocialReply({
          partnerLineKm: cleanLine,
          partnerEmotion: speaker.currentEmotion,
          ownBaseEmotion: partner.baseEmotion,
          fallbackLinesKm: partner.brainLinesKm,
          recentLines: updated.recentLines,
          globalRecentLines: meta.globalRecentLines,
          usedTopics: updated.usedTopics,
          randValue: nextRand(partner),
          turnIndex: updated.turnCount,
          isClosingTurn: isClosing,
          speakerCharacterId: partner.characterId,
          speakerArchetypeKm: partner.brainArchetypeKm,
          speakerNameKm: partnerNameKm,
          partnerCharacterId: speaker.characterId,
          partnerArchetypeKm: speaker.brainArchetypeKm,
          partnerNameKm: speakerNameKm,
          addressByName: meta.addressByName === true,
          nearbyObjects: partner.nearbyObjects,
          conversationContext: updated,
        });

  // Preserve an already-prepared greeting reply if it was already locked at arrival for this exact turn
  if (!(isGreetReply && partner.pendingReplyLineKm)) {
    partner.pendingReplyLineKm = reply.textKm;
    partner.pendingReplyEmotion = reply.replyEmotion;
  }
}

function pickAgeAwareFarewellLine(
  rt: SocialActorRuntime,
  partnerRt: SocialActorRuntime | null | undefined,
  fallbackPool: readonly string[],
  meta: SocialFloorMeta
): string {
  const smartFarewell = trySmartLocationDialogue({
    meta,
    mode: "farewell",
    speaker: rt,
    partner: partnerRt,
    partnerNameKm: partnerRt ? resolveRuntimeNameKm(partnerRt) : "",
    randValue: nextRand(rt),
  });
  if (smartFarewell) {
    return smartFarewell.textKm;
  }
  const speakerAge = resolveCharacterAgeInfo(rt.characterId, rt.brainArchetypeKm);
  const partnerAge = partnerRt
    ? resolveCharacterAgeInfo(partnerRt.characterId, partnerRt.brainArchetypeKm)
    : null;
  const ageFarewells = getAgeAwareRepliesForTopic("farewell", speakerAge, partnerAge);
  const rawFarewell = pickFreshFromGlobal(
    rt,
    ageFarewells && ageFarewells.length > 0 ? ageFarewells : fallbackPool,
    meta
  );
  return adaptKhmerLineForAgePair(rawFarewell, speakerAge, partnerAge);
}

const SOLO_SPEECH_ACTIVITIES = new Set<SocialSoloActivity>([
  "admire_car",
  "happy_celebrate",
  "sit",
  "sleep",
  "cry",
  "sad_mope",
  "tired",
  "rest",
  "street_shop",
]);

/**
 * Returns the floor-control priority for a character wanting to speak.
 * Higher values take precedence when the floor is free; dialogue always beats ambient solo remarks.
 */
export function getSocialSpeechPriority(rt: SocialActorRuntime): number {
  if (rt.phase === "chat_speak") return 4;
  if (rt.phase === "greet" && !rt.hasGreeted) return 3;
  if (rt.phase === "argue_fight") return 3;
  if (rt.phase === "shop_buy") return 2;
  if (rt.phase === "shop_sell") return 2;
  if (rt.phase === "fruit_eat") return 2;
  if (rt.phase === "fruit_pick") return 1;
  if (rt.phase === "meat_eat") return 2;
  if (rt.phase === "meat_cook") return 1;
  if (rt.phase === "meat_pick") return 1;
  if (rt.phase === "dining_eat") return 2;
  if (rt.phase === "vehicle_walk" && rt.phaseTimer < 2.4) return 1;
  if (rt.phase === "vehicle_ride" && rt.phaseTimer < 2.8) return 1;
  if (rt.phase === "house_sleep") return 0;
  if (rt.phase === "farewell_stroll" && rt.phaseTimer < 1.15) return 1;
  if (rt.phase === "solo_activity" && SOLO_SPEECH_ACTIVITIES.has(rt.soloActivity)) {
    return rt.soloActivity === "sleep" || rt.soloActivity === "rest" ? 0 : 1;
  }
  return -1;
}

/**
 * Checks whether a runtime currently wants to take a speaking turn.
 */
export function isSocialRuntimeWaitingForTurn(rt: SocialActorRuntime): boolean {
  return getSocialSpeechPriority(rt) >= 0;
}

/**
 * Finds the single character currently holding the stage speaking floor, if any.
 * Automatically clears stale flags so deadlocks or double-speakers can never happen.
 */
export function findActiveSocialSpeaker(
  allRuntimes: Map<string, SocialActorRuntime>
): SocialActorRuntime | null {
  let holder: SocialActorRuntime | null = null;
  for (const candidate of allRuntimes.values()) {
    if (!candidate.isTurnSpeaker) continue;
    if (!isSocialRuntimeWaitingForTurn(candidate)) {
      candidate.isTurnSpeaker = false;
      candidate.waitingToSpeak = false;
      continue;
    }
    if (!holder) {
      holder = candidate;
    } else {
      // Strictly enforce at most one active speaker on stage at any moment
      candidate.isTurnSpeaker = false;
      candidate.waitingToSpeak = true;
    }
  }
  return holder;
}

/**
 * Releases the stage speaking floor from `rt` and optionally nominates the next
 * conversation partner so dialogue replies flow naturally (A -> B -> A -> B).
 */
export function releaseSocialSpeakingFloor(
  rt: SocialActorRuntime,
  allRuntimes: Map<string, SocialActorRuntime>,
  preferredNextId?: string | null
): void {
  const meta = getSocialFloorMeta(allRuntimes);
  if (rt.isTurnSpeaker) {
    rt.isTurnSpeaker = false;
    rt.bubbleVisible = false;
    rt.bubbleTextKm = "";
    rt.talkAmount = 0;
    meta.turnSeq += 1;
    rt.lastSpokeSeq = meta.turnSeq;
    meta.lastSpeakerId = rt.id;
  }
  rt.waitingToSpeak = false;
  if (preferredNextId && preferredNextId !== rt.id && allRuntimes.has(preferredNextId)) {
    meta.preferredNextId = preferredNextId;
  } else if (preferredNextId === null && meta.preferredNextId === rt.id) {
    meta.preferredNextId = null;
  } else if (preferredNextId === null) {
    meta.preferredNextId = null;
  }
}

/**
 * Intelligently selects which character should speak next when the floor is free:
 * 1) Nominated dialogue partner who is waiting to greet back or reply
 * 2) Highest speech priority (chat_speak > greet/argue > shop_buy > farewell/solo)
 * 3) Fair round-robin tie-breaker (whoever spoke least recently, then id)
 */
export function resolveNextSocialSpeakerId(
  allRuntimes: Map<string, SocialActorRuntime>
): string | null {
  const meta = getSocialFloorMeta(allRuntimes);

  if (meta.preferredNextId) {
    const preferred = allRuntimes.get(meta.preferredNextId);
    if (
      preferred &&
      preferred.id !== meta.lastSpeakerId &&
      (preferred.phase === "chat_listen" || isSocialRuntimeWaitingForTurn(preferred))
    ) {
      return preferred.id;
    }
    meta.preferredNextId = null;
  }

  let best: SocialActorRuntime | null = null;
  let bestPriority = -1;
  for (const cand of allRuntimes.values()) {
    const prio = getSocialSpeechPriority(cand);
    if (prio < 0) continue;
    if (
      !best ||
      prio > bestPriority ||
      (prio === bestPriority && cand.lastSpokeSeq < best.lastSpokeSeq) ||
      (prio === bestPriority && cand.lastSpokeSeq === best.lastSpokeSeq && cand.id < best.id)
    ) {
      best = cand;
      bestPriority = prio;
    }
  }
  return best ? best.id : null;
}

/**
 * Attempts to grant or retain the speaking floor for `rt`.
 * Dialogue speakers (>= 3) may politely preempt ambient solo remarks (<= 1),
 * but NEVER interrupt another active dialogue speaker.
 */
function tryClaimSocialSpeakingFloor(
  rt: SocialActorRuntime,
  allRuntimes: Map<string, SocialActorRuntime>
): boolean {
  const myPriority = getSocialSpeechPriority(rt);
  if (myPriority < 0) {
    rt.waitingToSpeak = false;
    return false;
  }

  const activeSpeaker = findActiveSocialSpeaker(allRuntimes);
  if (activeSpeaker && activeSpeaker.id === rt.id) {
    rt.waitingToSpeak = false;
    return true;
  }

  if (activeSpeaker) {
    const activePriority = getSocialSpeechPriority(activeSpeaker);
    // Allow active dialogue to start cleanly instead of waiting behind an ambient sleep/sit remark
    if (myPriority >= 3 && activePriority <= 1) {
      releaseSocialSpeakingFloor(activeSpeaker, allRuntimes, rt.id);
    } else {
      rt.waitingToSpeak = true;
      return false;
    }
  }

  const nextId = resolveNextSocialSpeakerId(allRuntimes);
  if (nextId !== rt.id) {
    rt.waitingToSpeak = true;
    return false;
  }

  const meta = getSocialFloorMeta(allRuntimes);
  rt.isTurnSpeaker = true;
  rt.waitingToSpeak = false;
  rt.turnElapsedSec = 0;
  rt.speechTurnId += 1;
  if (meta.preferredNextId === rt.id) {
    meta.preferredNextId = null;
  }
  return true;
}

function dampTo(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function clampPointToRoamArea(
  x: number,
  z: number,
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  padX: number,
  padZ: number,
  gridZone?: RotatedGridZone
): { x: number; z: number } {
  if (gridZone) {
    const rad = (gridZone.rotationDeg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const localX = x * c - z * s;
    const localZ = x * s + z * c;
    const maxLX = Math.max(0.15, gridZone.halfWidthX - padX);
    const maxLZ = Math.max(0.15, gridZone.halfDepthZ - padZ);
    const clampedLX = clamp(localX, -maxLX, maxLX);
    const clampedLZ = clamp(localZ, -maxLZ, maxLZ);
    return {
      x: clampedLX * c + clampedLZ * s,
      z: -clampedLX * s + clampedLZ * c,
    };
  }
  const safeMinX = bounds.minX + padX;
  const safeMaxX = bounds.maxX - padX;
  const safeMinZ = bounds.minZ + padZ;
  const safeMaxZ = bounds.maxZ - padZ;
  return {
    x: safeMinX <= safeMaxX ? clamp(x, safeMinX, safeMaxX) : (bounds.minX + bounds.maxX) * 0.5,
    z: safeMinZ <= safeMaxZ ? clamp(z, safeMinZ, safeMaxZ) : (bounds.minZ + bounds.maxZ) * 0.5,
  };
}

function computeStrollDurationSec(
  rt: Pick<SocialActorRuntime, "x" | "z">,
  targetX: number,
  targetZ: number,
  speed: number,
  extraSec = 0
): number {
  const dist = Math.hypot(targetX - rt.x, targetZ - rt.z);
  return clamp(extraSec + dist / Math.max(0.45, speed) + 0.9, 2.8, 18.5);
}

function moveWithAvoidance(params: {
  rt: SocialActorRuntime;
  goalX: number;
  goalZ: number;
  speed: number;
  ownRadius: number;
  obstacles: readonly Story3DNavObstacle[];
  dt: number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  gridZone?: RotatedGridZone;
  ignorePartnerId?: string | null;
}): { distToGoal: number; movedSpeed: number } {
  const { rt, goalX, goalZ, speed, ownRadius, obstacles, dt, bounds, gridZone, ignorePartnerId } = params;
  const toGoalX = goalX - rt.x;
  const toGoalZ = goalZ - rt.z;
  const distToGoal = Math.hypot(toGoalX, toGoalZ);
  if (distToGoal < 0.04) {
    rt.moveSpeed = dampTo(rt.moveSpeed, 0, 9, dt);
    rt.steerAngle = dampTo(rt.steerAngle, 0, 9, dt);
    return { distToGoal, movedSpeed: 0 };
  }

  const fwdX = toGoalX / distToGoal;
  const fwdZ = toGoalZ / distToGoal;
  const rightX = fwdZ;
  const rightZ = -fwdX;

  let avoidX = 0;
  let avoidZ = 0;
  let avoiding = false;
  let avoidingLabelKm: string | null = null;
  let nearestAvoidDist = Number.POSITIVE_INFINITY;

  for (let i = 0; i < obstacles.length; i += 1) {
    const obs = obstacles[i];
    if (obs.id === rt.id) continue;
    const isPartner = ignorePartnerId && obs.id === ignorePartnerId;
    const dx = obs.x - rt.x;
    const dz = obs.z - rt.z;
    const combinedRadius = ownRadius + obs.radius;
    const forwardProj = dx * fwdX + dz * fwdZ;
    const rightProj = dx * rightX + dz * rightZ;
    const detectDist = combinedRadius + (isPartner ? 0.12 : 0.72);
    const corridor = combinedRadius + (isPartner ? 0.05 : 0.18);

    if (!isPartner && forwardProj > -combinedRadius * 0.1 && forwardProj < detectDist && Math.abs(rightProj) < corridor) {
      avoiding = true;
      const d = Math.hypot(dx, dz);
      if (d < nearestAvoidDist && obs.labelKm) {
        nearestAvoidDist = d;
        avoidingLabelKm = obs.labelKm;
      }
      const strength = clamp(1 - Math.max(0, forwardProj - combinedRadius * 0.3) / 0.72, 0.25, 1);
      let side = rt.lockedSide;
      if (side === 0) {
        side = rightProj > 0 ? -1 : 1;
        rt.lockedSide = side;
      }
      avoidX += rightX * side * strength * 1.15;
      avoidZ += rightZ * side * strength * 1.15;
    }
  }
  if (!avoiding) {
    rt.lockedSide = 0;
  }
  rt.avoidingObstacleLabelKm = avoidingLabelKm;

  // Slow down smoothly as approaching destination spot
  const arriveScale = clamp(distToGoal / 0.55, 0.28, 1);
  let dirX = fwdX + avoidX;
  let dirZ = fwdZ + avoidZ;
  const dirLen = Math.hypot(dirX, dirZ) || 1;
  dirX /= dirLen;
  dirZ /= dirLen;

  const actualSpeed = speed * arriveScale;
  let nextX = rt.x + dirX * actualSpeed * dt;
  let nextZ = rt.z + dirZ * actualSpeed * dt;

  // Hard soft-separation push so humans never overlap cars or friends
  for (let i = 0; i < obstacles.length; i += 1) {
    const obs = obstacles[i];
    if (obs.id === rt.id) continue;
    const dx = nextX - obs.x;
    const dz = nextZ - obs.z;
    const dist = Math.hypot(dx, dz);
    const minSep = (ownRadius + obs.radius) * 1.02;
    if (dist < minSep) {
      if (dist > 0.0001) {
        const push = minSep - dist;
        nextX += (dx / dist) * push;
        nextZ += (dz / dist) * push;
      } else {
        nextX += rightX * minSep;
        nextZ += rightZ * minSep;
      }
    }
  }

  const pad = Math.min(0.42, ownRadius * 0.75);
  const clampedNext = clampPointToRoamArea(nextX, nextZ, bounds, pad, pad, gridZone);
  nextX = clampedNext.x;
  nextZ = clampedNext.z;

  const movedDist = Math.hypot(nextX - rt.x, nextZ - rt.z);
  const targetYaw = Math.atan2(dirX, dirZ);
  const steerDiff = wrapAngleRad(targetYaw - rt.yaw);
  rt.steerAngle = dampTo(rt.steerAngle, clamp(steerDiff, -0.55, 0.55), 8, dt);
  rt.yaw = lerpAngleRad(rt.yaw, targetYaw, 1 - Math.exp(-6.5 * dt));

  rt.x = nextX;
  rt.z = nextZ;
  rt.traveledAccum += movedDist;
  const movedSpeed = movedDist / Math.max(0.001, dt);
  rt.moveSpeed = dampTo(rt.moveSpeed, movedSpeed, 10, dt);

  return { distToGoal: Math.hypot(goalX - rt.x, goalZ - rt.z), movedSpeed };
}

function chooseRandomStrollSpot(
  rt: SocialActorRuntime,
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  obstacles?: readonly Story3DNavObstacle[],
  ownRadius = 0.35,
  gridZone?: RotatedGridZone
): { x: number; z: number } {
  let rawX: number;
  let rawZ: number;
  if (gridZone) {
    const marginX = Math.min(0.75, Math.max(0.25, gridZone.halfWidthX * 0.28));
    const marginZ = Math.min(0.45, Math.max(0.25, gridZone.halfDepthZ * 0.28));
    const spanLX = Math.max(0.2, gridZone.halfWidthX - marginX);
    const spanLZ = Math.max(0.2, gridZone.halfDepthZ - marginZ);
    const localX = (nextRand(rt) * 2 - 1) * spanLX;
    const localZ = (nextRand(rt) * 2 - 1) * spanLZ;
    const rad = (gridZone.rotationDeg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    rawX = localX * c + localZ * s;
    rawZ = -localX * s + localZ * c;
  } else {
    const halfSpanX = (bounds.maxX - bounds.minX) * 0.5;
    const halfSpanZ = (bounds.maxZ - bounds.minZ) * 0.5;
    const marginX = Math.min(0.75, Math.max(0.25, halfSpanX * 0.28));
    const marginZ = Math.min(0.45, Math.max(0.25, halfSpanZ * 0.28));
    rawX =
      bounds.minX + marginX + nextRand(rt) * Math.max(0.4, bounds.maxX - bounds.minX - marginX * 2);
    rawZ =
      bounds.minZ + marginZ + nextRand(rt) * Math.max(0.4, bounds.maxZ - bounds.minZ - marginZ * 2);
  }
  if (!obstacles || obstacles.length === 0) {
    return clampPointToRoamArea(rawX, rawZ, bounds, 0.45, 0.4, gridZone);
  }
  const safe = pushOutOfObstacleList(obstacles, rawX, rawZ, ownRadius + 0.12);
  return clampPointToRoamArea(safe.x, safe.z, bounds, 0.45, 0.4, gridZone);
}

/**
 * Advances one character's realistic human social AI state machine:
 * walking over to greet friends, taking conversational speaking/listening turns,
 * noticing nearby cars, performing natural idle gestures, wading smoothly in water,
 * and dodging solid background obstacles.
 */
export function stepSocialActorBehavior(params: {
  rt: SocialActorRuntime;
  allRuntimes: Map<string, SocialActorRuntime>;
  peers: readonly SocialPeerSnapshot[];
  stageObstacles?: readonly Story3DNavObstacle[];
  /** Non-blocking rideable platforms, flora, fish, water zones, and wildlife used only for object recognition */
  perceptionExtras?: readonly Story3DNavObstacle[];
  ownRadius: number;
  dt: number;
  wallTimeSec: number;
  bounds?: { minX: number; maxX: number; minZ: number; maxZ: number };
  /** Optional rotated stage grid rectangle matching the user's active grid settings */
  gridZone?: RotatedGridZone;
  ownEmotion?: DollEmotion;
  /** Environmental wading speed multiplier (e.g. slower inside water) */
  speedMultiplier?: number;
  /** Current stage surface under actor for water entry awareness */
  terrainKind?: "ground" | "water" | "platform";
  /** Khmer label of current stage surface (e.g. ទឹកបឹង, ស្ពានឈើឆ្លងអូរ) */
  terrainLabelKm?: string;
  /** Enables live Prompt Assembler Rules 1–3 enforcement inside autonomous character behavior */
  promptRulesEnabled?: boolean;
  /** Master Auto-Life mode: characters autonomously walk, sleep, sit, cry, sad, argue, happy, shop, tire, rest */
  autoLife?: boolean;
  /** World-space shop interaction points for autonomous shopping trips */
  shops?: readonly SocialShopTarget[];
  /** World-space house interaction points so sleepy actors open doors, enter, sleep inside, and exit */
  houses?: readonly SocialHouseTarget[];
  /** World-space fruit tree targets so characters can pick and eat ripe fruit */
  fruitTrees?: readonly SocialFruitTreeTarget[];
  /** World-space raw meat platters characters can grab, cook, and eat */
  meats?: readonly SocialMeatTarget[];
  /** World-space stoves, clay stoves, BBQ grills, woks, and pots for cooking meat */
  cookingStations?: readonly SocialCookingStationTarget[];
  /** World-space dining tables, chairs, food dishes, rice bowls, and drinks */
  dining?: readonly SocialDiningTarget[];
  /** Placed Story 3D scene props so characters know the exact real name of every nearby object */
  sceneProps?: readonly Story3DSceneProp[];
  /** False for wildlife so animals don't autonomously mount bikes/motorcycles/cars */
  isDoll?: boolean;
  /** Optional active 3D stage background ID so Social Life dialogue stays anchored to the chosen location and peers */
  backgroundId?: Story3DBackgroundId;
  /** When false, suppresses speaking character names in Social Life dialogue lines. */
  addressByName?: boolean;
  /** Optional real-time Neural TTS playback state so speaking turns wait for full sentence completion */
  voiceSync?: SocialVoiceSyncState;
}): void {
  const { rt, allRuntimes, peers, ownRadius, wallTimeSec, voiceSync } = params;
  const floorMeta = getSocialFloorMeta(allRuntimes);
  if (params.backgroundId) {
    floorMeta.backgroundId = params.backgroundId;
  }
  if (params.addressByName !== undefined) {
    floorMeta.addressByName = params.addressByName;
  }
  const bounds = params.bounds ?? STAGE_DRAG_BOUNDS;
  const gridZone = params.gridZone;
  const dt = Math.min(0.06, Math.max(0.001, params.dt));
  const envSpeedMult = clamp(params.speedMultiplier ?? 1, 0.35, 1.5);
  const terrainKind = params.terrainKind ?? "ground";
  const promptRulesEnabled = params.promptRulesEnabled !== false;
  const autoLife = Boolean(params.autoLife);
  const shops = params.shops ?? [];
  const houses = params.houses ?? [];
  const fruitTrees = params.fruitTrees ?? [];
  const meats = params.meats ?? [];
  const cookingStations = params.cookingStations ?? [];
  const dining = params.dining ?? [];
  const isDoll = params.isDoll !== false;
  rt.autoLifeMode = autoLife;
  rt.promptSyncActive = promptRulesEnabled;

  if (params.ownEmotion) {
    rt.baseEmotion = normalizeDollEmotion(params.ownEmotion);
  }
  if (!rt.displayNameKm) {
    const syncedName = resolveRuntimeNameKm(rt, peers);
    if (syncedName) rt.displayNameKm = syncedName;
  }

  rt.phaseTimer += dt;
  if (rt.cooldownSec > 0) rt.cooldownSec = Math.max(0, rt.cooldownSec - dt);
  if (rt.waterReactTimer > 0) {
    rt.waterReactTimer = Math.max(0, rt.waterReactTimer - dt);
  }
  if (terrainKind === "water" && rt.lastTerrainKind !== "water") {
    rt.waterReactTimer = 2.6;
  }
  rt.lastTerrainKind = terrainKind;

  const obstacles: Story3DNavObstacle[] = peers
    .filter((p) => p.id !== rt.id && p.id !== rt.targetVehicleId)
    .map((p) => ({
      id: p.id,
      x: p.x,
      z: p.z,
      radius: p.radius,
    }));
  if (params.stageObstacles && params.stageObstacles.length > 0) {
    for (let i = 0; i < params.stageObstacles.length; i += 1) {
      obstacles.push(params.stageObstacles[i]);
    }
  }

  const perceptionStageList =
    params.perceptionExtras && params.perceptionExtras.length > 0
      ? [...(params.stageObstacles ?? []), ...params.perceptionExtras]
      : params.stageObstacles;

  // Continuously update verified ground-truth nearby object perception for this character
  const livePerception = perceiveNearbySceneObjects({
    actorId: rt.id,
    x: rt.x,
    z: rt.z,
    yaw: rt.yaw,
    ownRadius,
    sceneProps: params.sceneProps,
    stageObstacles: perceptionStageList,
    peers,
    terrainLabelKm: params.terrainLabelKm,
    maxDistanceM: 5.5,
  });
  rt.nearbyObjects = livePerception;
  rt.focusedObjectNameKm = livePerception.focused?.spokenNameKm ?? null;

  // Reset target micro-expression weights (damped smoothly at bottom)
  let tgtTalk = 0;
  let tgtNod = 0;
  let tgtWave = 0;
  let tgtBow = 0;
  let tgtSampeah = 0;
  let tgtThink = 0;
  let tgtStretch = 0;
  let tgtCheer = 0;
  let tgtLookYaw = 0;
  let tgtLookPitch = 0;
  let tgtBreathIn = 0;
  let tgtPreContact = 0;
  let tgtMicroNod = 0;
  let tgtGlanceAway = 0;
  let tgtSit = 0;
  let tgtSleep = 0;
  let tgtCry = 0;
  let tgtSad = 0;
  let tgtTired = 0;
  let tgtRest = 0;
  let tgtArgue = 0;
  let tgtShop = 0;
  let tgtShopSell = 0;
  let tgtFruitPick = 0;
  let tgtFruitEat = 0;
  let tgtFruitLowPick = 0;
  let tgtMeatPick = 0;
  let tgtMeatCook = 0;
  let tgtMeatEat = 0;
  let tgtDiningEat = 0;
  let tgtDiningDrink = 0;
  let tgtBubble = false;
  let tgtBubbleText = "";

  // Decay carried shopping bag timer naturally after buying
  if (rt.heldShopBagTimerSec > 0) {
    rt.heldShopBagTimerSec = Math.max(0, rt.heldShopBagTimerSec - dt);
    if (rt.heldShopBagTimerSec <= 0) {
      rt.heldShopItemPropType = null;
    }
  }

  // Update stamina energy naturally during riding, resting, sleeping, eating, and Auto-Life
  if (rt.phase === "house_sleep" && rt.houseStage === "sleeping") {
    rt.energy = clamp(rt.energy + dt * 6.5, 0, 100);
  } else if (rt.phase === "shop_buy") {
    rt.energy = clamp(rt.energy + dt * 10.0, 0, 100);
  } else if (rt.phase === "shop_sell") {
    rt.energy = clamp(rt.energy - dt * 0.4, 0, 100);
  } else if (rt.phase === "fruit_eat") {
    rt.energy = clamp(rt.energy + dt * 11.5, 0, 100);
  } else if (rt.phase === "meat_eat") {
    const chosenMeat = meats.find((m) => m.id === rt.targetMeatPropId);
    rt.energy = clamp(rt.energy + dt * (chosenMeat?.energyRestorePerSec ?? 14), 0, 100);
  } else if (rt.phase === "dining_eat") {
    const chosenDining = dining.find((d) => d.id === rt.targetDiningPropId);
    rt.energy = clamp(rt.energy + dt * (chosenDining?.energyRestorePerSec ?? 14), 0, 100);
  } else if (rt.phase === "vehicle_ride") {
    const drain =
      rt.targetVehicleCategory === "bike"
        ? 4.8
        : rt.targetVehicleCategory === "moto"
          ? 2.8
          : 2.0;
    rt.energy = clamp(rt.energy - dt * drain, 0, 100);
  } else if (rt.phase === "solo_activity" && (rt.soloActivity === "sit" || rt.soloActivity === "rest")) {
    rt.energy = clamp(rt.energy + dt * 9.5, 0, 100);
  } else if (rt.phase === "solo_activity" && rt.soloActivity === "sleep") {
    rt.energy = clamp(rt.energy + dt * 16.5, 0, 100);
  } else if (autoLife) {
    if (rt.phase === "argue_fight") {
      rt.energy = clamp(rt.energy - dt * 5.2, 0, 100);
    } else if (rt.moveSpeed > 0.1) {
      rt.energy = clamp(rt.energy - dt * (2.6 + rt.moveSpeed * 1.4), 0, 100);
    } else {
      rt.energy = clamp(rt.energy - dt * 0.65, 0, 100);
    }
  }

  const partnerRt = rt.partnerId ? allRuntimes.get(rt.partnerId) ?? null : null;
  const partnerInvalid =
    rt.partnerId !== null && (!partnerRt || !peers.some((p) => p.id === rt.partnerId));
  if (partnerInvalid) {
    rt.partnerId = null;
    if (rt.phase === "walk_to_peer" || rt.phase === "greet" || rt.phase === "chat_speak" || rt.phase === "chat_listen") {
      releaseSocialSpeakingFloor(rt, allRuntimes, null);
      rt.hasGreeted = false;
      rt.phase = "idle_look";
      rt.phaseTimer = 0;
      rt.phaseDuration = 0.8 + nextRand(rt) * 1.0;
    }
  }

  // Ensure stale speaking floor flags are immediately freed when in non-speaking phases
  if (rt.isTurnSpeaker && !isSocialRuntimeWaitingForTurn(rt)) {
    releaseSocialSpeakingFloor(rt, allRuntimes);
  }
  if (!isSocialRuntimeWaitingForTurn(rt)) {
    rt.waitingToSpeak = false;
  }

  // Gentle organic breathing weight shift when standing
  const standingShift = Math.sin(wallTimeSec * 1.35 + rt.seed * 6.28) * 0.032;

  switch (rt.phase) {
    case "idle_look": {
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 8, dt);
      rt.steerAngle = dampTo(rt.steerAngle, 0, 8, dt);
      rt.weightShift = dampTo(rt.weightShift, standingShift, 4, dt);

      // Naturally glance toward closest friend or passing car
      let nearestPeer: SocialPeerSnapshot | null = null;
      let nearestDist = Number.POSITIVE_INFINITY;
      for (const p of peers) {
        if (p.id === rt.id) continue;
        const d = Math.hypot(p.x - rt.x, p.z - rt.z);
        if (d < nearestDist) {
          nearestDist = d;
          nearestPeer = p;
        }
      }
      if (nearestPeer && nearestDist < 3.6) {
        const ang = wrapAngleRad(Math.atan2(nearestPeer.x - rt.x, nearestPeer.z - rt.z) - rt.yaw);
        tgtLookYaw = clamp(ang, -0.58, 0.58);
      } else {
        tgtLookYaw = Math.sin(wallTimeSec * 0.85 + rt.seed * 9) * 0.35;
      }

      if (rt.phaseTimer >= rt.phaseDuration) {
        // Decide next autonomous action using THIS character's unique brain traits
        const freePeers = peers.filter((p) => {
          if (p.id === rt.id || (p.kind !== "doll" && p.kind !== "wildlife") || !p.isAvailable) return false;
          const pRt = allRuntimes.get(p.id);
          return Boolean(
            pRt &&
              pRt.cooldownSec <= 0 &&
              (pRt.phase === "idle_look" || pRt.phase === "solo_activity" || pRt.phase === "farewell_stroll")
          );
        });
        const cars = peers.filter((p) => p.kind === "vehicle");
        const wildlife = peers.filter((p) => p.kind === "wildlife");
        const roll = nextRand(rt);
        const socialThreshold = clamp(rt.brainSociability * 0.92, 0.34, 0.86);

        // Master Auto-Life Director: energy-aware full spectrum of autonomous human life
        if (autoLife) {
          rt.partnerId = null;
          rt.targetShopId = null;
          rt.shopStage = null;
          rt.targetHouseId = null;
          rt.houseStage = null;
          rt.wantHouseDoorOpen = null;

          // Low energy naturally finds the nearest house (for humans only), opens the door, sleeps inside, then exits
          if (rt.energy < 22) {
            if (isDoll && beginHouseSleepTrip(rt, houses)) {
              rt.dailyActivityId = null;
              break;
            }
            const pick = nextRand(rt);
            rt.dailyActivityId = null;
            rt.soloActivity = pick < 0.62 ? "sleep" : "rest";
            rt.currentEmotion = "calm_peaceful";
            rt.autoActivityLabelKm = rt.soloActivity === "sleep" ? "គេងសម្រាក់" : "សម្រាក់";
            rt.chatLineKm = pickFrom(
              rt,
              rt.soloActivity === "sleep" ? AUTO_LIFE_SLEEP_LINES_KM : AUTO_LIFE_REST_LINES_KM
            );
            rt.phase = "solo_activity";
            rt.phaseTimer = 0;
            rt.phaseDuration = rt.soloActivity === "sleep" ? 5.2 + nextRand(rt) * 2.2 : 3.2 + nextRand(rt) * 1.5;
            break;
          }
          if (rt.energy < 38 && roll < 0.65) {
            const pick = nextRand(rt);
            rt.dailyActivityId = null;
            rt.soloActivity = pick < 0.45 ? "tired" : pick < 0.8 ? "sit" : "rest";
            rt.currentEmotion = rt.soloActivity === "tired" ? "exhausted_tired" : "calm_peaceful";
            rt.autoActivityLabelKm =
              rt.soloActivity === "tired"
                ? "ហត់នឿយ"
                : rt.soloActivity === "sit"
                  ? "អង្គុយសម្រាក់"
                  : "សម្រាក់";
            rt.chatLineKm = pickFrom(
              rt,
              rt.soloActivity === "tired"
                ? AUTO_LIFE_TIRED_LINES_KM
                : rt.soloActivity === "sit"
                  ? AUTO_LIFE_SIT_LINES_KM
                  : AUTO_LIFE_REST_LINES_KM
            );
            rt.phase = "solo_activity";
            rt.phaseTimer = 0;
            rt.phaseDuration = 3.2 + nextRand(rt) * 1.8;
            break;
          }

          // Spontaneous vehicle ride (bicycle / motorcycle / car) when energetic!
          if (isDoll && rt.energy >= 40 && roll < 0.24) {
            if (beginVehicleRideTrip(rt, peers, allRuntimes, bounds, gridZone)) {
              break;
            }
          }

          // Spontaneous fruit tree picking & eating (stronger urge when hungry!)
          const hasAvailableFruit = isDoll && fruitTrees.some((t) => t.availableCount > 0);
          if (hasAvailableFruit && roll < (rt.energy < 65 ? 0.56 : 0.38)) {
            if (beginFruitPickTrip(rt, fruitTrees, bounds)) {
              break;
            }
          }

          // Spontaneous cooking meat pick -> cook -> eat!
          const hasAvailableMeat = isDoll && meats.some((m) => m.availableCount > 0);
          if (hasAvailableMeat && roll < (rt.energy < 68 ? 0.64 : 0.44)) {
            if (beginMeatCookTrip(rt, meats, cookingStations, bounds)) {
              break;
            }
          }

          // Spontaneous dining table / chair / meal / rice / drink break! (independent roll so never starved by meat/fruit)
          const hasAvailableDining = isDoll && dining.some((d) => d.kind === "chair" || d.availableCount > 0);
          if (hasAvailableDining && nextRand(rt) < (rt.energy < 72 ? 0.62 : 0.42)) {
            if (beginDiningTrip(rt, dining, bounds, undefined, allRuntimes)) {
              break;
            }
          }

          // Spontaneous shop selling or buying at real auto-door shops (sell only when rested & shop has a seller spot)
          if (shops.length > 0 && isDoll && rt.energy >= 60 && roll >= 0.48 && roll < 0.64) {
            const untendedShop = shops.find(
              (s) =>
                s.sellerX !== undefined &&
                !Array.from(allRuntimes.values()).some(
                  (other) =>
                    other.id !== rt.id &&
                    other.targetShopId === s.id &&
                    (other.phase === "shop_sell_walk" || other.phase === "shop_sell")
                )
            );
            if (untendedShop && beginShopSellTrip(rt, shops, bounds, untendedShop.id)) {
              break;
            }
          }
          const wantsFoodShop = isDoll && roll < (shops.length > 0 && rt.energy < 55 ? 0.48 : 0.34);
          if (wantsFoodShop) {
            if (beginShopTrip(rt, shops, bounds)) {
              break;
            } else {
              rt.dailyActivityId = null;
              rt.soloActivity = "street_shop";
              rt.currentEmotion = "curious";
              rt.autoActivityLabelKm = "ទិញទំនិញ";
              rt.chatLineKm = pickFrom(rt, AUTO_LIFE_SHOP_LINES_BY_TYPE_KM.default);
              rt.phase = "solo_activity";
              rt.phaseTimer = 0;
              rt.phaseDuration = 3.4 + nextRand(rt) * 1.5;
              break;
            }
          }

          // Watch nearby animals happily
          if (isDoll && wildlife.length > 0 && roll >= 0.34 && roll < 0.44) {
            if (beginWatchAnimalTrip(rt, wildlife, bounds, gridZone)) {
              break;
            }
          }

          // Spontaneous quarrel / argument with another free character (humans only)
          if (isDoll && freePeers.length > 0 && rt.cooldownSec <= 0 && roll >= 0.2 && roll < 0.36) {
            const foe = pickFrom(rt, freePeers);
            const foeRt = allRuntimes.get(foe.id);
            const dx = rt.x - foe.x;
            const dz = rt.z - foe.z;
            const dLen = Math.hypot(dx, dz) || 1;
            const standDist = Math.max(0.65, ownRadius + foe.radius + 0.42);
            const foeTarget = clampPointToRoamArea(
              foe.x + (dx / dLen) * standDist,
              foe.z + (dz / dLen) * standDist,
              bounds,
              0.45,
              0.35,
              gridZone
            );
            rt.partnerId = foe.id;
            rt.targetX = foeTarget.x;
            rt.targetZ = foeTarget.z;
            rt.currentEmotion = "angry";
            rt.autoActivityLabelKm = "ឈ្លោះប្រកែក";
            const floorMeta = getSocialFloorMeta(allRuntimes);
            rt.chatLineKm = pickFreshFromGlobal(rt, AUTO_LIFE_ARGUE_LINES_KM, floorMeta);
            rt.phase = "argue_fight";
            rt.phaseTimer = 0;
            rt.phaseDuration = 3.8 + nextRand(rt) * 1.8;
            if (foeRt && foeRt.partnerId === null) {
              foeRt.partnerId = rt.id;
              foeRt.currentEmotion = "angry";
              foeRt.autoActivityLabelKm = "ឈ្លោះប្រកែក";
              foeRt.chatLineKm = pickFreshFromGlobal(foeRt, AUTO_LIFE_ARGUE_LINES_KM, floorMeta);
              foeRt.targetX = foeRt.x;
              foeRt.targetZ = foeRt.z;
              foeRt.phase = "argue_fight";
              foeRt.phaseTimer = 0;
              foeRt.phaseDuration = rt.phaseDuration;
            }
            break;
          }

          // Human Daily Life Routine (06:30 -> 22:15) automatically embedded inside every doll brain
          if (roll >= 0.36 && roll < 0.72) {
            if (rt.dailyRoutine.length > 0) {
              const step = advanceDailyLifeRoutineStep(rt, bounds, params.stageObstacles, ownRadius, gridZone);
              if (step?.soloActivity === "sleep" && beginHouseSleepTrip(rt, houses)) {
                break;
              }
              break;
            }
            const lifePool: readonly SocialSoloActivity[] = [
              "happy_celebrate",
              "sit",
              "sleep",
              "cry",
              "sad_mope",
              "tired",
              "rest",
              "stretch",
            ];
            const picked = pickFrom(rt, lifePool);
            if (isDoll && picked === "sleep" && beginHouseSleepTrip(rt, houses)) {
              rt.dailyActivityId = null;
              break;
            }
            const soloFloorMeta = getSocialFloorMeta(allRuntimes);
            rt.soloActivity = picked;
            if (picked === "sleep") {
              rt.currentEmotion = "calm_peaceful";
              rt.autoActivityLabelKm = "គេងសម្រាក់";
              rt.chatLineKm = pickFreshFromGlobal(rt, AUTO_LIFE_SLEEP_LINES_KM, soloFloorMeta);
              rt.phaseDuration = 4.6 + nextRand(rt) * 2.0;
            } else if (picked === "sit") {
              rt.currentEmotion = "calm_peaceful";
              rt.autoActivityLabelKm = "អង្គុយលេង";
              rt.chatLineKm = pickFreshFromGlobal(rt, AUTO_LIFE_SIT_LINES_KM, soloFloorMeta);
              rt.phaseDuration = 3.8 + nextRand(rt) * 1.8;
            } else if (picked === "cry") {
              rt.currentEmotion = "hopeless";
              rt.autoActivityLabelKm = "កំពុងយំ";
              rt.chatLineKm = pickFreshFromGlobal(rt, AUTO_LIFE_CRY_LINES_KM, soloFloorMeta);
              rt.phaseDuration = 3.4 + nextRand(rt) * 1.5;
            } else if (picked === "sad_mope") {
              rt.currentEmotion = "sad";
              rt.autoActivityLabelKm = "កើតទុក្ខ";
              rt.chatLineKm = pickFreshFromGlobal(rt, AUTO_LIFE_SAD_LINES_KM, soloFloorMeta);
              rt.phaseDuration = 3.4 + nextRand(rt) * 1.4;
            } else if (picked === "tired") {
              rt.currentEmotion = "exhausted_tired";
              rt.autoActivityLabelKm = "ហត់នឿយ";
              rt.chatLineKm = pickFreshFromGlobal(rt, AUTO_LIFE_TIRED_LINES_KM, soloFloorMeta);
              rt.phaseDuration = 2.8 + nextRand(rt) * 1.4;
            } else if (picked === "rest") {
              rt.currentEmotion = "calm_peaceful";
              rt.autoActivityLabelKm = "សម្រាក់";
              rt.chatLineKm = pickFreshFromGlobal(rt, AUTO_LIFE_REST_LINES_KM, soloFloorMeta);
              rt.phaseDuration = 3.2 + nextRand(rt) * 1.5;
            } else if (picked === "happy_celebrate") {
              rt.currentEmotion = "joy_happy";
              rt.autoActivityLabelKm = "សប្បាយរីករាយ";
              rt.chatLineKm = pickFreshFromGlobal(rt, AUTO_LIFE_HAPPY_LINES_KM, soloFloorMeta);
              rt.phaseDuration = 3.0 + nextRand(rt) * 1.4;
            } else {
              rt.currentEmotion = "joy_happy";
              rt.autoActivityLabelKm = "ពត់ខ្លួន";
              rt.chatLineKm = pickFreshFromGlobal(
                rt,
                ["ពត់ដៃពត់ជើងស្រួលខ្លួន!", "លាតដៃលាតជើង សម្រាលអាការៈហត់!", "ហាត់ប្រាណតិចៗ ស្រស់ស្រាយ!"],
                soloFloorMeta
              );
              rt.phaseDuration = 2.6 + nextRand(rt) * 1.2;
            }
            rt.phase = "solo_activity";
            rt.phaseTimer = 0;
            break;
          }
          // Otherwise fall through to friendly peer greeting/chat, admiring cars/animals, or walking!
          rt.autoActivityLabelKm = "ដើរលេង & ជជែក";
        }

        // In normal Social Life mode, characters also recognize bikes/motos/cars to ride,
        // visit open food shops/stalls, and walk over to watch animals!
        if (!autoLife && isDoll) {
          const freeVehiclesCount = getFreeLandVehicles(peers, allRuntimes, rt.id).length;
          if (freeVehiclesCount > 0 && rt.energy >= 40 && roll < (freePeers.length === 0 ? 0.42 : 0.24)) {
            if (beginVehicleRideTrip(rt, peers, allRuntimes, bounds, gridZone)) {
              break;
            }
          }
          if (rt.energy < 34) {
            if (beginHouseSleepTrip(rt, houses)) {
              break;
            }
            if (shops.length > 0 && beginShopTrip(rt, shops, bounds)) {
              break;
            }
            rt.soloActivity = "rest";
            rt.currentEmotion = "calm_peaceful";
            rt.autoActivityLabelKm = "សម្រាក់";
            rt.chatLineKm = pickFreshFromGlobal(
              rt,
              SOCIAL_RIDE_TIRED_REST_LINES_KM,
              getSocialFloorMeta(allRuntimes)
            );
            rt.phase = "solo_activity";
            rt.phaseTimer = 0;
            rt.phaseDuration = 3.4 + nextRand(rt) * 1.4;
            break;
          }
        }
        if (!autoLife && isDoll && fruitTrees.some((t) => t.availableCount > 0)) {
          const fruitChance = rt.energy < 65 ? 0.52 : freePeers.length === 0 ? 0.45 : 0.28;
          if (roll < fruitChance && beginFruitPickTrip(rt, fruitTrees, bounds)) {
            break;
          }
        }
        if (!autoLife && isDoll && meats.some((m) => m.availableCount > 0)) {
          const meatChance = rt.energy < 65 ? 0.58 : freePeers.length === 0 ? 0.48 : 0.32;
          if (roll < meatChance && beginMeatCookTrip(rt, meats, cookingStations, bounds)) {
            break;
          }
        }
        if (!autoLife && isDoll && dining.some((d) => d.kind === "chair" || d.availableCount > 0)) {
          const diningChance = rt.energy < 70 ? 0.58 : freePeers.length === 0 ? 0.52 : 0.36;
          if (nextRand(rt) < diningChance && beginDiningTrip(rt, dining, bounds, undefined, allRuntimes)) {
            break;
          }
        }
        if (!autoLife && isDoll && shops.length > 0 && roll < (freePeers.length === 0 ? 0.62 : 0.34)) {
          if (rt.energy >= 60) {
            const untendedShop = shops.find(
              (s) =>
                s.sellerX !== undefined &&
                !Array.from(allRuntimes.values()).some(
                  (other) =>
                    other.id !== rt.id &&
                    other.targetShopId === s.id &&
                    (other.phase === "shop_sell_walk" || other.phase === "shop_sell")
                )
            );
            if (untendedShop && nextRand(rt) < 0.28 && beginShopSellTrip(rt, shops, bounds, untendedShop.id)) {
              break;
            }
          }
          if (beginShopTrip(rt, shops, bounds)) {
            break;
          }
        }
        if (!autoLife && wildlife.length > 0 && roll >= 0.62 && roll < 0.78) {
          if (beginWatchAnimalTrip(rt, wildlife, bounds, gridZone)) {
            break;
          }
        }

        if (freePeers.length > 0 && rt.cooldownSec <= 0 && roll < socialThreshold) {
          // Pick an available peer (human or wildlife) and react through THIS character's individual brain
          const chosen = pickFrom(rt, freePeers);
          const chosenRt = allRuntimes.get(chosen.id);
          const partnerEmotion = normalizeDollEmotion(
            chosen.emotion ?? chosenRt?.baseEmotion ?? "joy_happy"
          );
          const peerKind = chosen.kind === "wildlife" ? "wildlife" : "doll";
          const smart = resolveSmartSocialReaction(rt.baseEmotion, partnerEmotion, peerKind);
          const cautionExtra =
            smart.relationshipTag === "cautious_space" || partnerEmotion === "angry"
              ? rt.brainCaution * 0.42
              : 0;
          const personalSpace = Math.max(
            -0.06,
            smart.personalSpaceBonus + rt.brainPersonalSpaceOffset + cautionExtra
          );
          const speedMult = clamp(smart.approachSpeedMultiplier * rt.brainSpeedBias, 0.62, 1.42);
          const pairDx = rt.x - chosen.x;
          const pairDz = rt.z - chosen.z;
          const pairLen = Math.hypot(pairDx, pairDz) || 1;
          const standDist = Math.max(0.45, ownRadius + chosen.radius + 0.32 + personalSpace);
          const peerPt = clampPointToRoamArea(
            chosen.x + (pairDx / pairLen) * standDist,
            chosen.z + (pairDz / pairLen) * standDist,
            bounds,
            0.45,
            0.35,
            gridZone
          );
          rt.partnerId = chosen.id;
          rt.targetX = peerPt.x;
          rt.targetZ = peerPt.z;
          rt.greetStyle =
            smart.relationshipTag === "comfort" ||
            smart.relationshipTag === "reassure_shy" ||
            smart.relationshipTag === "gentle_wildlife"
              ? "sampeah"
              : rt.brainPreferredGreet;
          rt.currentEmotion = smart.reactionEmotion;
          rt.reactionTag = smart.relationshipTag;
          rt.intentLabelKm = smart.intentLabelKm;
          rt.personalSpaceBonus = personalSpace;
          rt.approachSpeedMultiplier = speedMult;
          rt.paceMode = rt.brainPreferredPace;
          rt.phase = "walk_to_peer";
          rt.phaseTimer = 0;
          rt.phaseDuration = computeStrollDurationSec(rt, peerPt.x, peerPt.z, 0.92 * speedMult, 2.5);

          // Gently reserve the partner so they recognize us too using THEIR individual brain
          if (chosenRt && chosenRt.partnerId === null) {
            const partnerSmart = resolveSmartSocialReaction(partnerEmotion, rt.baseEmotion, peerKind);
            const pSpace = Math.max(
              -0.06,
              partnerSmart.personalSpaceBonus + chosenRt.brainPersonalSpaceOffset
            );
            chosenRt.partnerId = rt.id;
            chosenRt.greetStyle =
              partnerSmart.relationshipTag === "comfort" ||
              partnerSmart.relationshipTag === "reassure_shy" ||
              partnerSmart.relationshipTag === "gentle_wildlife"
                ? "sampeah"
                : chosenRt.brainPreferredGreet;
            chosenRt.currentEmotion = partnerSmart.reactionEmotion;
            chosenRt.reactionTag = partnerSmart.relationshipTag;
            chosenRt.intentLabelKm = partnerSmart.intentLabelKm;
            chosenRt.personalSpaceBonus = pSpace;
            chosenRt.approachSpeedMultiplier = clamp(
              partnerSmart.approachSpeedMultiplier * chosenRt.brainSpeedBias,
              0.62,
              1.42
            );
            chosenRt.paceMode = chosenRt.brainPreferredPace;
            chosenRt.phase = "idle_look";
            chosenRt.phaseTimer = 0;
            chosenRt.phaseDuration = 6.5;
          }
        } else if (isDoll && cars.length > 0 && roll < 0.86) {
          const car = pickFrom(rt, cars);
          const smart = resolveSmartSocialReaction(rt.baseEmotion, car.emotion ?? "joy_happy", "vehicle");
          const dirX = rt.x - car.x;
          const dirZ = rt.z - car.z;
          const len = Math.hypot(dirX, dirZ) || 1;
          const carPt = clampPointToRoamArea(
            car.x + (dirX / len) * (car.radius + 0.85 + Math.max(0, smart.personalSpaceBonus)),
            car.z + (dirZ / len) * (car.radius + 0.85 + Math.max(0, smart.personalSpaceBonus)),
            bounds,
            0.45,
            0.35,
            gridZone
          );
          rt.targetX = carPt.x;
          rt.targetZ = carPt.z;
          rt.partnerId = null;
          rt.dailyActivityId = null;
          rt.targetWildlifeId = null;
          rt.soloActivity = "admire_car";
          rt.currentEmotion = smart.reactionEmotion;
          rt.reactionTag = smart.relationshipTag;
          const exactVehicleName = getVehicleExactLabelKm(
            car.characterId,
            car.vehicleCategory,
            car.labelKm
          );
          const spokenVehicleName = exactVehicleName.replace(/\s*3D$/iu, "").trim();
          const speakerAge = resolveCharacterAgeInfo(rt.characterId, rt.brainArchetypeKm);
          rt.intentLabelKm = `មើល ${spokenVehicleName}`;
          rt.autoActivityLabelKm = `មើល ${spokenVehicleName}`;
          rt.chatLineKm = buildVerifiedObjectLineKm(
            {
              id: car.id,
              source: "vehicle",
              category: "vehicle",
              typeKey: car.characterId || car.id,
              nameKm: exactVehicleName,
              spokenNameKm: spokenVehicleName,
              distanceM: Math.max(0, Math.hypot(car.x - rt.x, car.z - rt.z) - car.radius),
              directionKm: "នៅខាងមុខ",
              angleRad: 0,
              x: car.x,
              z: car.z,
              radius: car.radius,
              vehicleCategory: car.vehicleCategory,
              isCustomLabel: false,
              ...resolveObjectKnowledge({
                category: "vehicle",
                typeKey: car.characterId || car.id,
                nameKm: exactVehicleName,
                spokenNameKm: spokenVehicleName,
                vehicleCategory: car.vehicleCategory,
              }),
            },
            speakerAge,
            "admire"
          );
          rt.phase = "solo_activity";
          rt.phaseTimer = 0;
          rt.phaseDuration = 3.6 + nextRand(rt) * 1.4;
        } else if (wildlife.length > 0 && roll < 0.92) {
          beginWatchAnimalTrip(rt, wildlife, bounds, gridZone);
        } else if (!isDoll || nextRand(rt) < 0.72) {
          const spot = chooseRandomStrollSpot(rt, bounds, params.stageObstacles, ownRadius, gridZone);
          rt.partnerId = null;
          rt.dailyActivityId = null;
          rt.intentLabelKm = "ដើរលេងជុំវិញទីធ្លា";
          rt.autoActivityLabelKm = "ដើរលេងជុំវិញទីធ្លា";
          rt.chatLineKm = "";
          rt.currentEmotion = rt.baseEmotion;
          rt.targetX = spot.x;
          rt.targetZ = spot.z;
          rt.phase = "farewell_stroll";
          rt.phaseTimer = 0;
          rt.turnElapsedSec = 0;
          rt.phaseDuration = computeStrollDurationSec(rt, spot.x, spot.z, (isDoll ? 0.78 : 1.05) * envSpeedMult);
        } else {
          rt.partnerId = null;
          rt.intentLabelKm = "";
          if (rt.dailyRoutine.length > 0) {
            const step = advanceDailyLifeRoutineStep(rt, bounds, params.stageObstacles, ownRadius, gridZone);
            if (step?.soloActivity === "sleep") {
              beginHouseSleepTrip(rt, houses);
            } else if (step?.soloActivity === "street_shop") {
              beginShopTrip(rt, shops, bounds);
            }
          } else {
            rt.currentEmotion = rt.baseEmotion;
            rt.soloActivity = pickFrom(rt, ["look_around", "stretch", "think", "cheer"] as const);
            rt.phase = "solo_activity";
            rt.phaseTimer = 0;
            rt.phaseDuration = 2.4 + nextRand(rt) * 1.6;
          }
        }
      } else if (!partnerRt) {
        rt.currentEmotion = rt.baseEmotion;
      }
      break;
    }

    case "walk_to_peer": {
      if (!partnerRt) {
        rt.currentEmotion = rt.baseEmotion;
        rt.intentLabelKm = "";
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
        break;
      }
      const partnerSnap = peers.find((p) => p.id === partnerRt.id);
      const partnerEmotion = normalizeDollEmotion(
        partnerSnap?.emotion ?? partnerRt.baseEmotion ?? "joy_happy"
      );
      const smart = resolveSmartSocialReaction(rt.baseEmotion, partnerEmotion, "doll");
      rt.currentEmotion = smart.reactionEmotion;
      rt.reactionTag = smart.relationshipTag;
      rt.intentLabelKm = smart.intentLabelKm;
      rt.greetStyle = smart.greetStyle;
      rt.personalSpaceBonus = smart.personalSpaceBonus;
      rt.approachSpeedMultiplier = smart.approachSpeedMultiplier;

      // Keep destination updated politely respecting emotion-aware personal space
      const dx = rt.x - partnerRt.x;
      const dz = rt.z - partnerRt.z;
      const dist = Math.hypot(dx, dz) || 1;
      const desiredStandDist = Math.max(0.45, ownRadius * 2 + 0.34 + smart.personalSpaceBonus);
      const standPt = clampPointToRoamArea(
        partnerRt.x + (dx / dist) * desiredStandDist,
        partnerRt.z + (dz / dist) * desiredStandDist,
        bounds,
        0.45,
        0.35,
        gridZone
      );
      rt.targetX = standPt.x;
      rt.targetZ = standPt.z;

      const { distToGoal } = moveWithAvoidance({
        rt,
        goalX: rt.targetX,
        goalZ: rt.targetZ,
        speed: 0.92 * smart.approachSpeedMultiplier * envSpeedMult,
        ownRadius,
        obstacles,
        dt,
        bounds,
        gridZone,
        ignorePartnerId: partnerRt.id,
      });
      rt.weightShift = dampTo(rt.weightShift, 0, 8, dt);

      // Rule 2 (Pre-contact Lock): poise hands & inhale subtly just before arriving to greet peer
      if (promptRulesEnabled && distToGoal < 1.05 && distToGoal >= 0.24) {
        const approachRamp = clamp((1.05 - distToGoal) / 0.77, 0, 1);
        tgtPreContact = Math.max(tgtPreContact, approachRamp);
        tgtBreathIn = Math.max(tgtBreathIn, approachRamp * 0.72);
      }

      if (distToGoal < 0.28 || dist <= desiredStandDist + 0.22 || rt.phaseTimer >= rt.phaseDuration) {
        // Arrived! Start turn-taking greeting with a fresh, topic-setting opening line
        const meta = getSocialFloorMeta(allRuntimes);
        const pairKey = makeSocialPairKey(rt.id, partnerRt.id);
        const existingConvRaw = meta.conversations.get(pairKey);
        const existingConv = existingConvRaw
          ? markSocialEncounterStart(existingConvRaw)
          : undefined;
        if (existingConv) {
          meta.conversations.set(pairKey, existingConv);
        }
        const speakerNameKm = resolveRuntimeNameKm(rt, peers);
        const partnerNameKm = resolveRuntimeNameKm(partnerRt, peers);
        const smartOpening = trySmartLocationDialogue({
          meta,
          mode: "opening",
          speaker: rt,
          partner: partnerRt,
          partnerNameKm,
          pairRecent: existingConv?.recentLines,
          randValue: nextRand(rt),
          partnerEmotion,
        });
        const opening = smartOpening
          ? { textKm: smartOpening.textKm, emotion: smartOpening.replyEmotion }
          : buildOpeningGreetingLine({
              partnerEmotion,
              ownBaseEmotion: rt.baseEmotion,
              recentLines: existingConv?.recentLines,
              globalRecentLines: meta.globalRecentLines,
              usedTopics: existingConv?.usedTopics,
              randValue: nextRand(rt),
              speakerCharacterId: rt.characterId,
              speakerArchetypeKm: rt.brainArchetypeKm,
              speakerNameKm,
              partnerCharacterId: partnerRt.characterId,
              partnerArchetypeKm: partnerRt.brainArchetypeKm,
              partnerNameKm,
              addressByName: meta.addressByName === true,
              conversationContext: existingConv,
            });
        const greetLine = opening.textKm;
        const speakerAgeInfo = resolveCharacterAgeInfo(rt.characterId, rt.brainArchetypeKm);
        const greetDur = voiceSync?.enabled
          ? Math.max(2.0, estimateKhmerSpeechDurationSec(greetLine, speakerAgeInfo))
          : 1.65;
        const turnsCount = voiceSync?.enabled ? 4 : 2 + Math.floor(nextRand(rt) * 2);

        rt.phase = "greet";
        rt.phaseTimer = 0;
        rt.phaseDuration = greetDur;
        rt.hasGreeted = false;
        rt.recordedCurrentTurn = false;
        rt.voiceDoneBeatSec = 0;
        rt.turnElapsedSec = 0;
        rt.speechTurnId += 1;
        rt.pendingReplyLineKm = "";
        rt.pendingReplyEmotion = null;
        rt.chatLineKm = greetLine;
        rt.turnsRemaining = turnsCount;

        if (partnerRt.partnerId === rt.id && partnerRt.phase !== "greet" && partnerRt.phase !== "chat_speak" && partnerRt.phase !== "chat_listen") {
          const pSmart = resolveSmartSocialReaction(partnerEmotion, rt.baseEmotion, "doll");
          const smartGreetReply = trySmartLocationDialogue({
            meta,
            mode: "reply",
            speaker: partnerRt,
            partner: rt,
            partnerNameKm: speakerNameKm,
            pairRecent: [...(existingConv?.recentLines ?? []), greetLine],
            randValue: nextRand(partnerRt),
            partnerEmotion: rt.currentEmotion,
          });
          const pReply = smartGreetReply
            ? {
                textKm: smartGreetReply.textKm,
                replyEmotion: smartGreetReply.replyEmotion,
                estimatedSpeakSec: estimateKhmerSpeechDurationSec(
                  smartGreetReply.textKm,
                  resolveCharacterAgeInfo(partnerRt.characterId, partnerRt.brainArchetypeKm)
                ),
              }
            : buildGreetingReplyLine({
                initiatorGreetingKm: greetLine,
                partnerEmotion: rt.currentEmotion,
                ownBaseEmotion: partnerRt.baseEmotion,
                recentLines: [...(existingConv?.recentLines ?? []), greetLine],
                globalRecentLines: meta.globalRecentLines,
                usedTopics: existingConv?.usedTopics,
                randValue: nextRand(partnerRt),
                speakerCharacterId: partnerRt.characterId,
                speakerArchetypeKm: partnerRt.brainArchetypeKm,
                speakerNameKm: partnerNameKm,
                partnerCharacterId: rt.characterId,
                partnerArchetypeKm: rt.brainArchetypeKm,
                partnerNameKm: speakerNameKm,
                addressByName: meta.addressByName === true,
                nearbyObjects: partnerRt.nearbyObjects,
                conversationContext: existingConv,
              });
          partnerRt.phase = "greet";
          partnerRt.phaseTimer = 0;
          partnerRt.phaseDuration = voiceSync?.enabled
            ? Math.max(2.2, pReply.estimatedSpeakSec)
            : 1.65;
          partnerRt.hasGreeted = false;
          partnerRt.recordedCurrentTurn = false;
          partnerRt.voiceDoneBeatSec = 0;
          partnerRt.turnElapsedSec = 0;
          partnerRt.speechTurnId += 1;
          partnerRt.greetStyle =
            pSmart.relationshipTag === "comfort" ||
            pSmart.relationshipTag === "reassure_shy" ||
            pSmart.relationshipTag === "gentle_wildlife"
              ? "sampeah"
              : partnerRt.brainPreferredGreet;
          partnerRt.currentEmotion = pReply.replyEmotion;
          partnerRt.reactionTag = pSmart.relationshipTag;
          partnerRt.intentLabelKm = pSmart.intentLabelKm;
          partnerRt.pendingReplyLineKm = pReply.textKm;
          partnerRt.pendingReplyEmotion = pReply.replyEmotion;
          partnerRt.chatLineKm = pReply.textKm;
          partnerRt.turnsRemaining = rt.turnsRemaining;
        }
      }
      break;
    }

    case "greet": {
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 10, dt);
      rt.steerAngle = dampTo(rt.steerAngle, 0, 10, dt);
      rt.weightShift = dampTo(rt.weightShift, standingShift * 0.5, 5, dt);

      const partnerSnap = partnerRt ? peers.find((p) => p.id === partnerRt.id) : undefined;
      const partnerEmotion = normalizeDollEmotion(
        partnerSnap?.emotion ?? partnerRt?.baseEmotion ?? "joy_happy"
      );
      const smart = partnerRt
        ? resolveSmartSocialReaction(rt.baseEmotion, partnerEmotion, "doll")
        : null;

      if (partnerRt) {
        const faceYaw = Math.atan2(partnerRt.x - rt.x, partnerRt.z - rt.z);
        rt.yaw = lerpAngleRad(rt.yaw, faceYaw, 1 - Math.exp(-7.5 * dt));
      }

      if (rt.greetStyle === "sampeah") {
        tgtSampeah = 1;
        tgtBow = 0.55;
      } else if (rt.greetStyle === "bow") {
        tgtBow = 1;
      } else {
        tgtWave = 1;
      }
      if (smart?.relationshipTag === "celebrate") {
        tgtCheer = 0.4;
      } else if (smart?.relationshipTag === "comfort" || smart?.relationshipTag === "calm_down") {
        tgtNod = 0.45;
      }

      // Smart floor-control: only 1 character greets aloud at a time; the partner greets silently and waits
      const hasGreetFloor = !rt.hasGreeted && tryClaimSocialSpeakingFloor(rt, allRuntimes);
      if (hasGreetFloor) {
        rt.turnElapsedSec += dt;
        const greetText = rt.chatLineKm || (smart ? pickFrom(rt, smart.greetLinesKm) : "សួស្ដី!");
        // Prepare partner's contextual reply early so its Khmer Neural voice prefetches while we speak
        if (partnerRt && !rt.recordedCurrentTurn) {
          recordTurnAndPreparePartnerReply({
            speaker: rt,
            partner: partnerRt,
            allRuntimes,
            lineKm: greetText,
            isGreetReply: Boolean(partnerRt.phase === "greet" && !partnerRt.hasGreeted),
          });
          if (partnerRt.phase === "greet" && !partnerRt.hasGreeted && partnerRt.pendingReplyLineKm) {
            partnerRt.chatLineKm = partnerRt.pendingReplyLineKm;
            if (partnerRt.pendingReplyEmotion) {
              partnerRt.currentEmotion = partnerRt.pendingReplyEmotion;
            }
          }
        }
        const gate = evaluateVoiceTurnGate({
          rt,
          voiceSync,
          spokenTextKm: greetText,
          dt,
          fallbackDurationSec: rt.phaseDuration,
        });
        tgtTalk = gate.isBuffering ? 0.08 : 0.45 + 0.35 * Math.sin(rt.turnElapsedSec * 9.5);
        tgtBubble = true;
        tgtBubbleText = greetText;

        if (gate.shouldEnd) {
          rt.hasGreeted = true;
          rt.recordedCurrentTurn = false;
          rt.voiceDoneBeatSec = 0;
          tgtTalk = 0;
          tgtBubble = false;
          tgtBubbleText = "";
          const partnerNeedsGreet =
            Boolean(partnerRt && partnerRt.phase === "greet" && !partnerRt.hasGreeted);
          releaseSocialSpeakingFloor(rt, allRuntimes, partnerRt?.id ?? null);

          if (partnerNeedsGreet && partnerRt) {
            // Wait politely in chat_listen while partner greets back with a contextual answer
            rt.phase = "chat_listen";
            rt.phaseTimer = 0;
            rt.phaseDuration = Math.max(2.6, partnerRt.phaseDuration + 0.8);
          } else if (partnerRt) {
            // Both finished greeting: hand turn cleanly to partner to continue the conversation
            rt.phase = "chat_listen";
            rt.phaseTimer = 0;
            const pace = resolveConversationalPace(partnerEmotion, rt.lastTurnWasFast);
            rt.paceMode = pace.paceMode;
            rt.lastTurnWasFast = pace.paceMode === "banter";
            rt.phaseDuration = pace.baseDurationSec + nextRand(rt) * 0.45;
          } else {
            rt.phase = "chat_speak";
            rt.phaseTimer = 0;
            rt.turnElapsedSec = 0;
            rt.recordedCurrentTurn = false;
            rt.voiceDoneBeatSec = 0;
            const pace = resolveConversationalPace(rt.currentEmotion, rt.lastTurnWasFast);
            rt.paceMode = pace.paceMode;
            rt.lastTurnWasFast = pace.paceMode === "banter";
            const fallbackMeta = getSocialFloorMeta(allRuntimes);
            const fallbackSmart = trySmartLocationDialogue({
              meta: fallbackMeta,
              mode: "reply",
              speaker: rt,
              partner: null,
              partnerNameKm: "",
              randValue: nextRand(rt),
            });
            rt.chatLineKm =
              rt.pendingReplyLineKm ||
              fallbackSmart?.textKm ||
              pickFreshFromGlobal(rt, smart ? smart.chatLinesKm : SOCIAL_CHAT_LINES_KM, fallbackMeta);
            rt.pendingReplyLineKm = "";
            rt.phaseDuration = voiceSync?.enabled
              ? Math.max(pace.baseDurationSec, estimateKhmerSpeechDurationSec(rt.chatLineKm))
              : pace.baseDurationSec + nextRand(rt) * 0.45;
          }
        }
      } else {
        // Politely wait without speaking/bubble while the other character finishes greeting
        tgtTalk = 0;
        tgtBubble = false;
        tgtBubbleText = "";
        tgtNod = Math.max(tgtNod, Math.max(0, Math.sin(rt.phaseTimer * 3.0)) * 0.35);
      }
      break;
    }

    case "chat_speak": {
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 10, dt);
      rt.steerAngle = dampTo(rt.steerAngle, 0, 10, dt);
      rt.weightShift = dampTo(rt.weightShift, standingShift, 4, dt);
      const partnerSnap = partnerRt ? peers.find((p) => p.id === partnerRt.id) : undefined;
      const partnerEmotion = normalizeDollEmotion(
        partnerSnap?.emotion ?? partnerRt?.baseEmotion ?? "joy_happy"
      );
      const smart = partnerRt
        ? resolveSmartSocialReaction(rt.baseEmotion, partnerEmotion, "doll")
        : null;

      if (partnerRt) {
        const faceYaw = Math.atan2(partnerRt.x - rt.x, partnerRt.z - rt.z);
        rt.yaw = lerpAngleRad(rt.yaw, faceYaw, 1 - Math.exp(-7.0 * dt));
      }
      const pace = resolveConversationalPace(rt.currentEmotion, !rt.lastTurnWasFast);
      if (smart) {
        rt.reactionTag = smart.relationshipTag;
        rt.intentLabelKm = smart.intentLabelKm;
        if (smart.relationshipTag === "celebrate") tgtCheer = 0.35;
        if (smart.relationshipTag === "clarify") tgtThink = 0.35;
        if (smart.relationshipTag === "comfort" || smart.relationshipTag === "calm_down") tgtSampeah = 0.45;
      }

      // Smart floor-control: wait silently until we hold the speaking floor!
      const hasSpeakFloor = tryClaimSocialSpeakingFloor(rt, allRuntimes);
      if (!hasSpeakFloor) {
        tgtTalk = 0;
        tgtBubble = false;
        tgtBubbleText = "";
        tgtNod = Math.max(0, Math.sin(wallTimeSec * 2.8 + rt.seed * 6)) * 0.32;
        break;
      }

      rt.turnElapsedSec += dt;
      const rawSpokenLineKm =
        rt.chatLineKm ||
        (smart ? pickFrom(rt, smart.chatLinesKm) : "ថ្ងៃនេះអាកាសធាតុល្អណាស់!");
      const spokenLineKm = sanitizeObjectMentionsInLineKm(rawSpokenLineKm, rt.nearbyObjects);

      // Immediately record this turn and compute partner's contextual reply for zero-latency voice prefetch
      if (partnerRt && !rt.recordedCurrentTurn) {
        recordTurnAndPreparePartnerReply({
          speaker: rt,
          partner: partnerRt,
          allRuntimes,
          lineKm: spokenLineKm,
        });
      }

      const gate = evaluateVoiceTurnGate({
        rt,
        voiceSync,
        spokenTextKm: spokenLineKm,
        dt,
        fallbackDurationSec: rt.phaseDuration,
      });

      // Micro-Beats: brief breath-in before speaking, glance-away while recalling/thinking, micro-nod on emphasis
      if (rt.turnElapsedSec < 0.32 || gate.isBuffering) {
        tgtBreathIn = gate.isBuffering ? 0.42 : 1 - rt.turnElapsedSec / 0.32;
      }
      if (
        rt.currentEmotion === "recalling_digressing" ||
        rt.currentEmotion === "clarifying_checking" ||
        rt.paceMode === "reflective"
      ) {
        const recallWindow = rt.turnElapsedSec > 0.35 && rt.turnElapsedSec < 1.15;
        if (recallWindow) {
          tgtGlanceAway = Math.sin(((rt.turnElapsedSec - 0.35) / 0.8) * Math.PI);
          tgtLookYaw += (rt.seed > 0.5 ? 0.34 : -0.34) * tgtGlanceAway;
          tgtLookPitch -= 0.14 * tgtGlanceAway;
        }
      }
      tgtMicroNod =
        rt.paceMode === "banter"
          ? Math.max(0, Math.sin(rt.turnElapsedSec * 6.2)) * 0.65
          : Math.max(0, Math.sin(rt.turnElapsedSec * 2.8)) * 0.45;
      tgtTalk = gate.isBuffering
        ? 0.06
        : 0.55 + 0.45 * Math.sin(rt.turnElapsedSec * pace.talkFreq + rt.seed * 4);
      tgtLookPitch += Math.sin(rt.turnElapsedSec * 4.2) * 0.06;
      tgtBubble = true;
      tgtBubbleText = spokenLineKm;

      if (gate.shouldEnd) {
        tgtTalk = 0;
        tgtBubble = false;
        tgtBubbleText = "";
        rt.recordedCurrentTurn = false;
        rt.voiceDoneBeatSec = 0;
        rt.turnsRemaining -= 1;
        if (rt.turnsRemaining <= 0 || !partnerRt) {
          // Let a partner still mid-conversation finish their closing reply before leaving
          const partnerWantsClosing =
            Boolean(
              partnerRt &&
                partnerRt.phase === "chat_listen" &&
                partnerRt.turnsRemaining > 0
            );
          releaseSocialSpeakingFloor(
            rt,
            allRuntimes,
            partnerWantsClosing && partnerRt ? partnerRt.id : null
          );
          rt.hasGreeted = false;
          rt.pendingReplyLineKm = "";
          rt.pendingReplyEmotion = null;
          rt.phase = "farewell_stroll";
          rt.phaseTimer = 0;
          rt.turnElapsedSec = 0;
          rt.chatLineKm = pickAgeAwareFarewellLine(
            rt,
            partnerRt,
            smart ? smart.farewellLinesKm : SOCIAL_FAREWELL_LINES_KM,
            getSocialFloorMeta(allRuntimes)
          );
          const spot = chooseRandomStrollSpot(rt, bounds, params.stageObstacles, ownRadius, gridZone);
          rt.targetX = spot.x;
          rt.targetZ = spot.z;
          rt.phaseDuration = computeStrollDurationSec(rt, spot.x, spot.z, 0.78 * envSpeedMult, 1.15);
          rt.cooldownSec = 3.2 + nextRand(rt) * 2.0;
          rt.partnerId = null;
        } else {
          const nextPace = resolveConversationalPace(partnerEmotion, rt.lastTurnWasFast);
          rt.paceMode = nextPace.paceMode;
          rt.lastTurnWasFast = nextPace.paceMode === "banter";
          rt.phase = "chat_listen";
          rt.phaseTimer = 0;
          rt.turnElapsedSec = 0;
          rt.phaseDuration = nextPace.baseDurationSec + nextRand(rt) * 0.5;
          releaseSocialSpeakingFloor(rt, allRuntimes, partnerRt.id);
        }
      }
      break;
    }

    case "chat_listen": {
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 10, dt);
      rt.steerAngle = dampTo(rt.steerAngle, 0, 10, dt);
      rt.weightShift = dampTo(rt.weightShift, standingShift * 0.7, 4, dt);
      const partnerSnap = partnerRt ? peers.find((p) => p.id === partnerRt.id) : undefined;
      const partnerEmotion = normalizeDollEmotion(
        partnerSnap?.emotion ?? partnerRt?.baseEmotion ?? "joy_happy"
      );
      const smart = partnerRt
        ? resolveSmartSocialReaction(rt.baseEmotion, partnerEmotion, "doll")
        : null;

      if (partnerRt) {
        const faceYaw = Math.atan2(partnerRt.x - rt.x, partnerRt.z - rt.z);
        rt.yaw = lerpAngleRad(rt.yaw, faceYaw, 1 - Math.exp(-7.0 * dt));
      }
      if (smart) {
        rt.currentEmotion = smart.reactionEmotion;
        rt.reactionTag = smart.relationshipTag;
        rt.intentLabelKm = smart.intentLabelKm;
      }
      // Strictly silent while listening: attentive micro-nods, thoughtful glance-away, breath-in before reply
      const nodSpeed = rt.paceMode === "banter" ? 4.8 : 2.9;
      tgtTalk = 0;
      tgtBubble = false;
      tgtBubbleText = "";
      tgtNod = Math.max(0, Math.sin(rt.phaseTimer * nodSpeed));
      tgtMicroNod = tgtNod * 0.85;
      tgtLookPitch = 0.04 + tgtNod * 0.14;
      tgtLookYaw = Math.sin(rt.phaseTimer * 1.2) * 0.06;

      const activeSpeaker = findActiveSocialSpeaker(allRuntimes);
      const partnerSpeaking = Boolean(
        activeSpeaker && partnerRt && activeSpeaker.id === partnerRt.id
      );
      const partnerNeedsGreet = Boolean(
        partnerRt && partnerRt.phase === "greet" && !partnerRt.hasGreeted
      );

      if (partnerSpeaking) {
        // Anticipatory inhale right as partner nears end of speaking turn
        const remaining = Math.max(0, partnerRt!.phaseDuration - partnerRt!.turnElapsedSec);
        if (remaining < 0.35) {
          tgtBreathIn = clamp((0.35 - remaining) / 0.35, 0, 1);
        } else if (rt.phaseTimer > 0.7 && rt.phaseTimer < 1.25 && rt.paceMode === "reflective") {
          tgtGlanceAway = Math.sin(((rt.phaseTimer - 0.7) / 0.55) * Math.PI);
          tgtLookYaw += (rt.seed > 0.5 ? -0.24 : 0.24) * tgtGlanceAway;
        }
        break;
      }

      if (partnerNeedsGreet) {
        break;
      }

      // If partner left the conversation, wrap up gracefully instead of hanging in chat_listen
      if (!partnerRt || partnerRt.phase === "farewell_stroll") {
        if (rt.turnsRemaining <= 0 || !partnerRt || rt.phaseTimer >= 0.45) {
          rt.hasGreeted = false;
          rt.phase = "farewell_stroll";
          rt.phaseTimer = 0;
          rt.turnElapsedSec = 0;
          rt.chatLineKm = pickAgeAwareFarewellLine(
            rt,
            partnerRt,
            smart ? smart.farewellLinesKm : SOCIAL_FAREWELL_LINES_KM,
            getSocialFloorMeta(allRuntimes)
          );
          const spot = chooseRandomStrollSpot(rt, bounds, params.stageObstacles, ownRadius, gridZone);
          rt.targetX = spot.x;
          rt.targetZ = spot.z;
          rt.phaseDuration = computeStrollDurationSec(rt, spot.x, spot.z, 0.78 * envSpeedMult, 1.15);
          rt.cooldownSec = 3.2 + nextRand(rt) * 2.0;
          rt.partnerId = null;
        }
        break;
      }

      if (
        partnerRt.phase !== "chat_speak" &&
        partnerRt.phase !== "chat_listen" &&
        partnerRt.phase !== "greet" &&
        rt.phaseTimer >= rt.phaseDuration
      ) {
        rt.hasGreeted = false;
        rt.partnerId = null;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8 + nextRand(rt) * 0.9;
        break;
      }

      // Take the next speaking turn intelligently once the current speaker finishes + brief human beat (0.22s)
      const activePriority = activeSpeaker ? getSocialSpeechPriority(activeSpeaker) : -1;
      const canPreemptAmbient = !activeSpeaker || activePriority <= 1;
      const nextSpeakerId = canPreemptAmbient ? resolveNextSocialSpeakerId(allRuntimes) : null;
      const myTurnNow =
        canPreemptAmbient &&
        rt.phaseTimer >= 0.22 &&
        (nextSpeakerId === rt.id ||
          (nextSpeakerId === null &&
            partnerRt.phase === "chat_listen" &&
            rt.lastSpokeSeq <= partnerRt.lastSpokeSeq));

      if (myTurnNow) {
        if (rt.turnsRemaining <= 0) {
          rt.hasGreeted = false;
          rt.pendingReplyLineKm = "";
          rt.pendingReplyEmotion = null;
          rt.phase = "farewell_stroll";
          rt.phaseTimer = 0;
          rt.turnElapsedSec = 0;
          rt.voiceDoneBeatSec = 0;
          rt.chatLineKm = pickAgeAwareFarewellLine(
            rt,
            partnerRt,
            smart ? smart.farewellLinesKm : SOCIAL_FAREWELL_LINES_KM,
            getSocialFloorMeta(allRuntimes)
          );
          const spot = chooseRandomStrollSpot(rt, bounds, params.stageObstacles, ownRadius, gridZone);
          rt.targetX = spot.x;
          rt.targetZ = spot.z;
          rt.phaseDuration = computeStrollDurationSec(rt, spot.x, spot.z, 0.78 * envSpeedMult, 1.15);
          rt.cooldownSec = 3.2 + nextRand(rt) * 2.0;
          rt.partnerId = null;
        } else {
          const meta = getSocialFloorMeta(allRuntimes);
          const pairKey = makeSocialPairKey(rt.id, partnerRt.id);
          const conv = meta.conversations.get(pairKey);
          const speakerNameKm = resolveRuntimeNameKm(rt, peers);
          const partnerNameKm = resolveRuntimeNameKm(partnerRt, peers);
          const smartCtxReply = !rt.pendingReplyLineKm
            ? trySmartLocationDialogue({
                meta,
                mode: rt.turnsRemaining <= 1 ? "farewell" : "reply",
                speaker: rt,
                partner: partnerRt,
                partnerNameKm,
                pairRecent: conv?.recentLines,
                randValue: nextRand(rt),
                partnerEmotion,
              })
            : null;
          const contextualReply = rt.pendingReplyLineKm
            ? {
                textKm: rt.pendingReplyLineKm,
                replyEmotion: rt.pendingReplyEmotion ?? rt.currentEmotion,
              }
            : smartCtxReply
              ? smartCtxReply
              : buildContextualSocialReply({
                  partnerLineKm: partnerRt.lastSpokenLineKm || partnerRt.chatLineKm,
                  partnerEmotion,
                  ownBaseEmotion: rt.baseEmotion,
                  fallbackLinesKm: rt.brainLinesKm,
                  recentLines: conv?.recentLines,
                  globalRecentLines: meta.globalRecentLines,
                  usedTopics: conv?.usedTopics,
                  randValue: nextRand(rt),
                  turnIndex: conv?.turnCount ?? 1,
                  isClosingTurn: rt.turnsRemaining <= 1,
                  speakerCharacterId: rt.characterId,
                  speakerArchetypeKm: rt.brainArchetypeKm,
                  speakerNameKm,
                  partnerCharacterId: partnerRt.characterId,
                  partnerArchetypeKm: partnerRt.brainArchetypeKm,
                  partnerNameKm,
                  addressByName: meta.addressByName === true,
                  nearbyObjects: rt.nearbyObjects,
                  conversationContext: conv,
                });

          const nextPace = resolveConversationalPace(contextualReply.replyEmotion, rt.lastTurnWasFast);
          const speakerAgeInfo = resolveCharacterAgeInfo(rt.characterId, rt.brainArchetypeKm);
          rt.phase = "chat_speak";
          rt.phaseTimer = 0;
          rt.turnElapsedSec = 0;
          rt.recordedCurrentTurn = false;
          rt.voiceDoneBeatSec = 0;
          rt.paceMode = nextPace.paceMode;
          rt.lastTurnWasFast = nextPace.paceMode === "banter";
          rt.currentEmotion = contextualReply.replyEmotion;
          rt.chatLineKm = contextualReply.textKm;
          rt.pendingReplyLineKm = "";
          rt.pendingReplyEmotion = null;
          rt.phaseDuration = voiceSync?.enabled
            ? Math.max(
                nextPace.baseDurationSec,
                estimateKhmerSpeechDurationSec(contextualReply.textKm, speakerAgeInfo)
              )
            : nextPace.baseDurationSec + nextRand(rt) * 0.5;
          tryClaimSocialSpeakingFloor(rt, allRuntimes);
        }
      } else {
        tgtBreathIn = clamp((rt.phaseTimer / 0.22) * 0.45, 0, 0.45);
      }
      break;
    }

    case "solo_activity": {
      if (rt.soloActivity === "admire_car") {
        const { distToGoal } = moveWithAvoidance({
          rt,
          goalX: rt.targetX,
          goalZ: rt.targetZ,
          speed: 0.78 * envSpeedMult,
          ownRadius,
          obstacles,
          dt,
          bounds,
          gridZone,
        });
        if (distToGoal < 0.35) {
          const interest =
            (rt.targetWildlifeId
              ? peers.find((p) => p.id === rt.targetWildlifeId)
              : undefined) ?? peers.find((p) => p.kind === "vehicle" || p.kind === "wildlife");
          if (interest) {
            const faceYaw = Math.atan2(interest.x - rt.x, interest.z - rt.z);
            rt.yaw = lerpAngleRad(rt.yaw, faceYaw, 1 - Math.exp(-6.0 * dt));
          }
          tgtCheer = rt.reactionTag === "cautious_space" ? 0.1 : 0.45;
          tgtTalk = 0.4 + 0.3 * Math.sin(rt.phaseTimer * 8);
          tgtBubble = true;
          const rawAdmireText =
            rt.chatLineKm ||
            (() => {
              if (interest) {
                const isVeh = interest.kind === "vehicle";
                const exactName = isVeh
                  ? getVehicleExactLabelKm(interest.characterId, interest.vehicleCategory, interest.labelKm)
                  : getWildlifeExactLabelKm(interest.characterId, interest.labelKm);
                const spoken = exactName.replace(/\s*3D$/iu, "").trim();
                return isVeh ? `វ៉ោវ! ${spoken} នេះស្អាតណាស់!` : `អេ៎ ${spoken} នេះគួរឱ្យស្រឡាញ់ណាស់!`;
              }
              if (rt.nearbyObjects?.focused) {
                return buildVerifiedObjectLineKm(
                  rt.nearbyObjects.focused,
                  resolveCharacterAgeInfo(rt.characterId, rt.brainArchetypeKm),
                  "admire"
                );
              }
              return "ទីនេះមើលទៅស្អាតណាស់!";
            })();
          tgtBubbleText = sanitizeObjectMentionsInLineKm(rawAdmireText, rt.nearbyObjects);
        }
      } else if (rt.dailyActivityId === "commute_home") {
        // Unhurried sunset walk home across the stage
        moveWithAvoidance({
          rt,
          goalX: rt.targetX,
          goalZ: rt.targetZ,
          speed: 0.72 * envSpeedMult,
          ownRadius,
          obstacles,
          dt,
          bounds,
          gridZone,
        });
        tgtLookPitch = -0.04;
        tgtBubble = Boolean(rt.chatLineKm);
        tgtBubbleText = rt.chatLineKm;
      } else {
        rt.moveSpeed = dampTo(rt.moveSpeed, 0, 8, dt);
        rt.weightShift = dampTo(rt.weightShift, standingShift, 4, dt);
        if (rt.dailyActivityId === "morning_wake") {
          tgtStretch = 1;
          tgtBreathIn = clamp(Math.sin(rt.phaseTimer * 1.6), 0, 1) * 0.75;
          tgtLookPitch = -0.14;
          tgtBubble = Boolean(rt.chatLineKm);
          tgtBubbleText = rt.chatLineKm;
        } else if (rt.dailyActivityId === "breakfast_coffee") {
          tgtRest = 0.7;
          tgtSit = 0.55;
          tgtBreathIn = clamp(Math.sin(rt.phaseTimer * 1.4), 0, 1) * 0.55;
          tgtLookPitch = 0.06;
          tgtBubble = Boolean(rt.chatLineKm);
          tgtBubbleText = rt.chatLineKm;
        } else if (rt.dailyActivityId === "deep_work") {
          tgtThink = 1;
          tgtLookPitch = 0.14;
          tgtMicroNod = Math.max(0, Math.sin(rt.phaseTimer * 2.2)) * 0.4;
          tgtBubble = Boolean(rt.chatLineKm);
          tgtBubbleText = rt.chatLineKm;
        } else if (rt.dailyActivityId === "midday_break") {
          tgtLookYaw = Math.sin(rt.phaseTimer * 1.2) * 0.48;
          tgtLookPitch = -0.12;
          tgtBreathIn = clamp(Math.sin(rt.phaseTimer * 1.5), 0, 1) * 0.65;
          tgtBubble = Boolean(rt.chatLineKm);
          tgtBubbleText = rt.chatLineKm;
        } else if (rt.dailyActivityId === "evening_cooking") {
          tgtShop = 0.85;
          tgtLookPitch = 0.08;
          tgtBubble = Boolean(rt.chatLineKm);
          tgtBubbleText = rt.chatLineKm;
        } else if (rt.dailyActivityId === "night_wind_down") {
          tgtSleep = 1;
          tgtBubble = Boolean(rt.chatLineKm);
          tgtBubbleText = rt.chatLineKm;
        } else if (rt.soloActivity === "look_around") {
          const nearObj = rt.nearbyObjects?.focused;
          if (nearObj && nearObj.distanceM <= 3.6) {
            tgtLookYaw = clamp(nearObj.angleRad, -0.75, 0.75);
            tgtLookPitch = 0.04;
            if (rt.phaseTimer >= 0.45 && rt.phaseTimer <= 3.2) {
              const speakerAge = resolveCharacterAgeInfo(rt.characterId, rt.brainArchetypeKm);
              tgtBubble = true;
              tgtBubbleText =
                rt.chatLineKm || buildVerifiedObjectLineKm(nearObj, speakerAge, "notice");
              rt.intentLabelKm = `ស្គាល់: ${nearObj.spokenNameKm}`;
            }
          } else {
            tgtLookYaw = Math.sin(rt.phaseTimer * 1.65) * 0.58;
            tgtLookPitch = Math.sin(rt.phaseTimer * 1.1) * 0.1;
          }
        } else if (rt.soloActivity === "stretch") {
          tgtStretch = 1;
        } else if (rt.soloActivity === "think") {
          tgtThink = 1;
          tgtLookPitch = -0.1;
        } else if (rt.soloActivity === "cheer") {
          tgtCheer = 1;
        } else if (rt.soloActivity === "happy_celebrate") {
          tgtCheer = 1;
          tgtWave = 0.65;
          tgtBubble = true;
          tgtBubbleText = rt.chatLineKm || "សប្បាយរីករាយណាស់!";
          rt.currentEmotion = "joy_happy";
        } else if (rt.soloActivity === "sit") {
          tgtSit = 1;
          tgtLookYaw = Math.sin(rt.phaseTimer * 0.9 + rt.seed * 5) * 0.36;
          tgtBubble = true;
          tgtBubbleText = rt.chatLineKm || "អង្គុយលេងបន្តិច...";
          rt.currentEmotion = "calm_peaceful";
        } else if (rt.soloActivity === "sleep") {
          if (beginHouseSleepTrip(rt, houses)) {
            break;
          }
          tgtSleep = 1;
          tgtBubble = true;
          tgtBubbleText = rt.chatLineKm || "Zzz... គេងសម្រាក់...";
          rt.currentEmotion = "calm_peaceful";
        } else if (rt.soloActivity === "cry") {
          tgtCry = 1;
          tgtSad = 0.7;
          tgtBubble = true;
          tgtBubbleText = rt.chatLineKm || "ហ៊ឺៗ... ពិបាកចិត្តណាស់!";
          rt.currentEmotion = "hopeless";
        } else if (rt.soloActivity === "sad_mope") {
          tgtSad = 1;
          tgtLookPitch = 0.24;
          tgtLookYaw = Math.sin(rt.phaseTimer * 0.8 + rt.seed * 4) * 0.14;
          tgtBubble = true;
          tgtBubbleText = rt.chatLineKm || "កើតទុក្ខណាស់...";
          rt.currentEmotion = "sad";
        } else if (rt.soloActivity === "tired") {
          tgtTired = 1;
          tgtLookPitch = 0.2;
          tgtBubble = true;
          tgtBubbleText = rt.chatLineKm || "ហត់ណាស់!";
          rt.currentEmotion = "exhausted_tired";
        } else if (rt.soloActivity === "rest") {
          tgtRest = 1;
          tgtSit = 0.65;
          tgtBubble = true;
          tgtBubbleText = rt.chatLineKm || "សម្រាក់យកកម្លាំងសិន";
          rt.currentEmotion = "calm_peaceful";
        } else if (rt.soloActivity === "street_shop") {
          tgtShop = 1;
          tgtTalk = 0.4 + 0.3 * Math.sin(rt.phaseTimer * 7.5);
          tgtBubble = true;
          tgtBubbleText = rt.chatLineKm || "ទិញទំនិញផ្ញើផ្ទះ!";
          rt.currentEmotion = "curious";
        }
      }

      if (rt.dailyActivityId && rt.dailyRoutine.length > 0 && autoLife) {
        const activeStep = rt.dailyRoutine.find((s) => s.id === rt.dailyActivityId);
        if (activeStep) {
          rt.energy = clamp(rt.energy + activeStep.energyDeltaPerSec * dt * 0.35, 0, 100);
        }
      }

      if (rt.phaseTimer >= rt.phaseDuration) {
        if (rt.isTurnSpeaker) releaseSocialSpeakingFloor(rt, allRuntimes);
        rt.currentEmotion = rt.baseEmotion;
        rt.intentLabelKm = "";
        rt.autoActivityLabelKm = "";
        rt.dailyActivityId = null;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.9 + nextRand(rt) * 1.2;
      }
      break;
    }

    case "argue_fight": {
      tgtArgue = 1;
      rt.currentEmotion = "angry";
      if (partnerRt) {
        const dx = partnerRt.x - rt.x;
        const dz = partnerRt.z - rt.z;
        const dist = Math.hypot(dx, dz);
        const faceYaw = Math.atan2(dx, dz);
        if (dist > ownRadius * 2 + 0.52) {
          moveWithAvoidance({
            rt,
            goalX: partnerRt.x - (dx / (dist || 1)) * (ownRadius * 2 + 0.42),
            goalZ: partnerRt.z - (dz / (dist || 1)) * (ownRadius * 2 + 0.42),
            speed: 1.05 * envSpeedMult,
            ownRadius,
            obstacles,
            dt,
            bounds,
            gridZone,
          });
        } else {
          rt.moveSpeed = dampTo(rt.moveSpeed, 0, 9, dt);
          rt.yaw = lerpAngleRad(rt.yaw, faceYaw, 1 - Math.exp(-9.0 * dt));
        }
        tgtLookYaw = Math.sin(rt.phaseTimer * 9.5 + rt.seed * 6) * 0.14;
      } else {
        rt.moveSpeed = dampTo(rt.moveSpeed, 0, 8, dt);
      }

      // Smart turn-taking during arguments: only one character shouts at a time, waiting for full sentence completion
      const hasArgueFloor = tryClaimSocialSpeakingFloor(rt, allRuntimes);
      if (hasArgueFloor) {
        rt.turnElapsedSec += dt;
        const argueLine = rt.chatLineKm || "ខ្ញុំមិនព្រមទេ!";
        const argueGate = evaluateVoiceTurnGate({
          rt,
          voiceSync,
          spokenTextKm: argueLine,
          dt,
          fallbackDurationSec: 1.65,
        });
        tgtTalk = argueGate.isBuffering ? 0.1 : 0.55 + 0.4 * Math.abs(Math.sin(rt.turnElapsedSec * 12));
        tgtBubble = true;
        tgtBubbleText = argueLine;
        if (argueGate.shouldEnd && partnerRt) {
          tgtTalk = 0;
          tgtBubble = false;
          tgtBubbleText = "";
          rt.voiceDoneBeatSec = 0;
          rt.chatLineKm = pickFreshFromGlobal(rt, AUTO_LIFE_ARGUE_LINES_KM, getSocialFloorMeta(allRuntimes));
          rt.turnElapsedSec = 0;
          releaseSocialSpeakingFloor(rt, allRuntimes, partnerRt.id);
        }
      } else {
        tgtTalk = 0;
        tgtBubble = false;
        tgtBubbleText = "";
      }

      if (rt.phaseTimer >= rt.phaseDuration || !partnerRt) {
        tgtTalk = 0;
        tgtBubble = false;
        tgtBubbleText = "";
        releaseSocialSpeakingFloor(rt, allRuntimes, partnerRt?.id ?? null);
        rt.partnerId = null;
        rt.currentEmotion = rt.baseEmotion;
        rt.autoActivityLabelKm = "";
        rt.cooldownSec = 2.6 + nextRand(rt) * 1.8;
        const spot = chooseRandomStrollSpot(rt, bounds, params.stageObstacles, ownRadius, gridZone);
        rt.targetX = spot.x;
        rt.targetZ = spot.z;
        rt.chatLineKm = "ទៅហើយ! មិននិយាយទៀតទេ";
        rt.phase = "farewell_stroll";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = computeStrollDurationSec(rt, spot.x, spot.z, 0.78 * envSpeedMult, 1.15);
      }
      break;
    }

    case "shop_walk": {
      const shop = shops.find((s) => s.id === rt.targetShopId);
      if (!shop) {
        rt.targetShopId = null;
        rt.shopStage = null;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
        break;
      }
      rt.currentEmotion = "curious";
      // Walk quietly toward the shop so walking never hijacks dialogue floor from active speakers
      tgtBubble = false;
      tgtBubbleText = "";
      const shopBounds = {
        minX: Math.min(bounds.minX, shop.doorOutsideX - 0.85, shop.counterX - 0.85),
        maxX: Math.max(bounds.maxX, shop.doorOutsideX + 0.85, shop.counterX + 0.85),
        minZ: Math.min(bounds.minZ, shop.doorOutsideZ - 0.85, shop.counterZ - 0.85),
        maxZ: Math.max(bounds.maxZ, shop.doorOutsideZ + 0.85, shop.counterZ + 0.85),
      };
      if (rt.shopStage === "to_door" || rt.shopStage === null) {
        const curDoorDist = Math.hypot(shop.doorOutsideX - rt.x, shop.doorOutsideZ - rt.z);
        const approachObstacles = rt.phaseTimer > 4.5 && curDoorDist < 2.2 ? [] : obstacles;
        const { distToGoal } = moveWithAvoidance({
          rt,
          goalX: shop.doorOutsideX,
          goalZ: shop.doorOutsideZ,
          speed: 0.9 * envSpeedMult,
          ownRadius,
          obstacles: approachObstacles,
          dt,
          bounds: shopBounds,
        });
        if (distToGoal < 0.48) {
          if (!shop.isOpen) {
            rt.moveSpeed = 0;
            rt.chatLineKm = pickFrom(rt, AUTO_LIFE_SHOP_CLOSED_LINES_KM);
            rt.autoActivityLabelKm = "ហាងបិទទ្វារ";
            rt.phase = "idle_look";
            rt.phaseTimer = 0;
            rt.phaseDuration = 2.2;
            rt.targetShopId = null;
            rt.shopStage = null;
            break;
          }
          rt.shopStage = "to_counter";
          rt.targetX = shop.counterX;
          rt.targetZ = shop.counterZ;
        }
      } else if (rt.shopStage === "to_counter") {
        const { distToGoal } = moveWithAvoidance({
          rt,
          goalX: shop.counterX,
          goalZ: shop.counterZ,
          speed: 0.74 * envSpeedMult,
          ownRadius: Math.min(ownRadius, 0.22),
          obstacles: [],
          dt,
          bounds: shopBounds,
        });
        if (distToGoal < 0.36) {
          const lines =
            shop.buyLinesKm && shop.buyLinesKm.length > 0
              ? shop.buyLinesKm
              : AUTO_LIFE_SHOP_LINES_BY_TYPE_KM[shop.propType] ??
                AUTO_LIFE_SHOP_LINES_BY_TYPE_KM.default;
          rt.shopStage = "buying";
          const itemLabel = shop.itemNameKm ? `ទិញ${shop.itemNameKm}` : "ទិញឥវ៉ាន់";
          rt.autoActivityLabelKm = `${itemLabel}នៅ ${shop.labelKm}`;
          rt.chatLineKm = pickFreshFromGlobal(rt, lines, getSocialFloorMeta(allRuntimes));
          rt.phase = "shop_buy";
          rt.phaseTimer = 0;
          rt.turnElapsedSec = 0;
          rt.phaseDuration = 3.2 + nextRand(rt) * 1.4;
        }
      }
      if (rt.phaseTimer >= rt.phaseDuration) {
        rt.targetShopId = null;
        rt.shopStage = null;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 1.0;
      }
      break;
    }

    case "shop_buy": {
      const shop = shops.find((s) => s.id === rt.targetShopId);
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 9, dt);
      tgtShop = 1;
      rt.currentEmotion = rt.phaseTimer > rt.phaseDuration * 0.6 ? "grateful" : "joy_happy";
      if (shop) {
        rt.yaw = lerpAngleRad(rt.yaw, shop.counterFaceYaw, 1 - Math.exp(-7.5 * dt));
        // Receive the bag halfway through the purchase so the buyer visibly carries it out!
        if (rt.phaseTimer >= rt.phaseDuration * 0.42 && !rt.heldShopItemPropType) {
          rt.heldShopItemPropType = shop.propType;
          rt.heldShopBagTimerSec = 10.5;
        }
      }
      const hasShopFloor = tryClaimSocialSpeakingFloor(rt, allRuntimes);
      const shopLine = rt.chatLineKm || "សូមទិញឥវ៉ាន់!";
      const shopGate = hasShopFloor
        ? evaluateVoiceTurnGate({
            rt,
            voiceSync,
            spokenTextKm: shopLine,
            dt,
            fallbackDurationSec: rt.phaseDuration,
          })
        : { shouldEnd: false, isBuffering: false, isActivelyPlaying: false };
      if (hasShopFloor) {
        rt.turnElapsedSec += dt;
        tgtTalk = shopGate.isBuffering ? 0.08 : 0.48 + 0.32 * Math.sin(rt.turnElapsedSec * 7.8);
        tgtBubble = true;
        tgtBubbleText = shopLine;
      } else {
        tgtTalk = 0;
        tgtBubble = false;
        tgtBubbleText = "";
      }
      if (
        (hasShopFloor && shopGate.shouldEnd) ||
        (!hasShopFloor && rt.phaseTimer >= rt.phaseDuration + 3.0)
      ) {
        tgtTalk = 0;
        tgtBubble = false;
        tgtBubbleText = "";
        rt.voiceDoneBeatSec = 0;
        if (rt.isTurnSpeaker) releaseSocialSpeakingFloor(rt, allRuntimes);
        if (shop) {
          rt.heldShopItemPropType = shop.propType;
          rt.heldShopBagTimerSec = 11.0;
        }
        const leaveSpot = shop
          ? { x: shop.doorOutsideX, z: shop.doorOutsideZ + 0.5 }
          : chooseRandomStrollSpot(rt, bounds, params.stageObstacles, ownRadius);
        rt.targetX = clamp(
          leaveSpot.x,
          Math.min(bounds.minX, leaveSpot.x - 0.3),
          Math.max(bounds.maxX, leaveSpot.x + 0.3)
        );
        rt.targetZ = clamp(
          leaveSpot.z,
          Math.min(bounds.minZ, leaveSpot.z - 0.3),
          Math.max(bounds.maxZ, leaveSpot.z + 0.3)
        );
        rt.targetShopId = null;
        rt.shopStage = null;
        rt.chatLineKm = shop?.itemNameKm
          ? `អរគុណណា! ទិញ${shop.itemNameKm}រួចហើយ!`
          : "អរគុណណា! ទិញរួចហើយ!";
        rt.autoActivityLabelKm = shop?.itemNameKm ? `កាន់${shop.itemNameKm}` : "ទិញរួចហើយ";
        rt.phase = "farewell_stroll";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = 2.8;
      }
      break;
    }

    case "shop_sell_walk": {
      const shop = shops.find((s) => s.id === rt.targetShopId);
      if (!shop) {
        rt.targetShopId = null;
        rt.shopSellStage = null;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
        break;
      }
      rt.currentEmotion = "joy_happy";
      tgtBubble = false;
      tgtBubbleText = "";
      const sellerGoalX = shop.sellerX ?? shop.counterX;
      const sellerGoalZ = shop.sellerZ ?? shop.counterZ;
      const shopBounds = {
        minX: Math.min(bounds.minX, shop.doorOutsideX - 0.85, sellerGoalX - 0.85),
        maxX: Math.max(bounds.maxX, shop.doorOutsideX + 0.85, sellerGoalX + 0.85),
        minZ: Math.min(bounds.minZ, shop.doorOutsideZ - 0.85, sellerGoalZ - 0.85),
        maxZ: Math.max(bounds.maxZ, shop.doorOutsideZ + 0.85, sellerGoalZ + 0.85),
      };
      if (rt.shopSellStage === "to_door" || rt.shopSellStage === null) {
        const curDoorDist = Math.hypot(shop.doorOutsideX - rt.x, shop.doorOutsideZ - rt.z);
        const approachObstacles = rt.phaseTimer > 4.5 && curDoorDist < 2.2 ? [] : obstacles;
        const { distToGoal } = moveWithAvoidance({
          rt,
          goalX: shop.doorOutsideX,
          goalZ: shop.doorOutsideZ,
          speed: 0.92 * envSpeedMult,
          ownRadius,
          obstacles: approachObstacles,
          dt,
          bounds: shopBounds,
        });
        if (distToGoal < 0.48) {
          rt.shopSellStage = "to_counter";
          rt.targetX = sellerGoalX;
          rt.targetZ = sellerGoalZ;
        }
      } else if (rt.shopSellStage === "to_counter") {
        const { distToGoal } = moveWithAvoidance({
          rt,
          goalX: sellerGoalX,
          goalZ: sellerGoalZ,
          speed: 0.72 * envSpeedMult,
          ownRadius: Math.min(ownRadius, 0.22),
          obstacles: [],
          dt,
          bounds: shopBounds,
        });
        if (distToGoal < 0.36) {
          const sellLines =
            shop.sellLinesKm && shop.sellLinesKm.length > 0
              ? shop.sellLinesKm
              : [
                  `សូមអញ្ជើញចូលទិញនៅ ${shop.labelKm}!`,
                  `មានឥវ៉ាន់ថ្មីៗល្អៗ ចូលមើលបាន!`,
                  `អរគុណណា! សូមអញ្ជើញមកទិញទៀត!`,
                ];
          rt.shopSellStage = "selling";
          rt.autoActivityLabelKm = `កំពុងលក់ដូរនៅ ${shop.labelKm}`;
          rt.intentLabelKm = `លក់ដូរនៅ ${shop.labelKm}`;
          rt.chatLineKm = pickFreshFromGlobal(rt, sellLines, getSocialFloorMeta(allRuntimes));
          rt.speechTurnId += 1;
          rt.phase = "shop_sell";
          rt.phaseTimer = 0;
          rt.turnElapsedSec = 0;
          rt.phaseDuration = 7.4 + nextRand(rt) * 2.2;
        }
      }
      if (rt.phaseTimer >= rt.phaseDuration) {
        rt.targetShopId = null;
        rt.shopSellStage = null;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 1.0;
      }
      break;
    }

    case "shop_sell": {
      const shop = shops.find((s) => s.id === rt.targetShopId);
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 9, dt);
      tgtShopSell = 1;
      tgtWave = 0.65 + 0.3 * Math.sin(rt.phaseTimer * 3.8);
      rt.currentEmotion = "joy_happy";
      if (shop) {
        const baseYaw = shop.sellerFaceYaw ?? wrapAngleRad(shop.counterFaceYaw + Math.PI);
        // Glance gently toward any nearby shopper outside the entrance
        let faceYaw = baseYaw;
        let nearestCustomerDist = 3.2;
        for (let i = 0; i < peers.length; i += 1) {
          const p = peers[i];
          if (p.kind !== "doll" || p.id === rt.id) continue;
          const d = Math.hypot(p.x - rt.x, p.z - rt.z);
          if (d < nearestCustomerDist) {
            nearestCustomerDist = d;
            faceYaw = Math.atan2(p.x - rt.x, p.z - rt.z);
          }
        }
        const blendedYaw =
          Math.abs(wrapAngleRad(faceYaw - baseYaw)) < 1.15 ? faceYaw : baseYaw;
        rt.yaw = lerpAngleRad(rt.yaw, blendedYaw, 1 - Math.exp(-5.5 * dt));
      }
      const hasSellFloor = tryClaimSocialSpeakingFloor(rt, allRuntimes);
      const sellLine =
        rt.chatLineKm || (shop ? `សូមអញ្ជើញចូលទិញនៅ ${shop.labelKm}!` : "សូមអញ្ជើញចូលទិញ!");
      const sellGate = hasSellFloor
        ? evaluateVoiceTurnGate({
            rt,
            voiceSync,
            spokenTextKm: sellLine,
            dt,
            fallbackDurationSec: Math.min(rt.phaseDuration, 4.2),
          })
        : { shouldEnd: false, isBuffering: false, isActivelyPlaying: false };
      if (hasSellFloor) {
        rt.turnElapsedSec += dt;
        tgtTalk = sellGate.isBuffering ? 0.08 : 0.42 + 0.3 * Math.sin(rt.turnElapsedSec * 7.2);
        tgtBubble = true;
        tgtBubbleText = sellLine;
        if (sellGate.shouldEnd && rt.phaseTimer < rt.phaseDuration - 2.0) {
          // Stay tending the shop, refresh greeting line once if still early
          releaseSocialSpeakingFloor(rt, allRuntimes);
          rt.voiceDoneBeatSec = 0;
        }
      } else {
        tgtTalk = 0;
        tgtBubble = false;
        tgtBubbleText = "";
      }
      if (rt.phaseTimer >= rt.phaseDuration) {
        tgtTalk = 0;
        tgtBubble = false;
        tgtBubbleText = "";
        rt.voiceDoneBeatSec = 0;
        if (rt.isTurnSpeaker) releaseSocialSpeakingFloor(rt, allRuntimes);
        rt.targetShopId = null;
        rt.shopSellStage = null;
        rt.autoActivityLabelKm = "សម្រាក់ពីការលក់ដូរ";
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 1.6 + nextRand(rt) * 1.2;
      }
      break;
    }

    case "fruit_walk": {
      const tree = fruitTrees.find((t) => t.id === rt.targetFruitTreeId);
      if (!tree || tree.availableCount <= 0) {
        rt.targetFruitTreeId = null;
        rt.heldFruitPropType = null;
        rt.fruitPickCommitted = false;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
        break;
      }
      rt.currentEmotion = "curious";
      tgtBubble = rt.phaseTimer < 2.2;
      tgtBubbleText = rt.chatLineKm || `ទៅបេះ${tree.fruitNameKm}ញ៉ាំ!`;
      const fruitBounds = {
        minX: Math.min(bounds.minX, rt.targetX - 0.85, tree.treeX - 1.6),
        maxX: Math.max(bounds.maxX, rt.targetX + 0.85, tree.treeX + 1.6),
        minZ: Math.min(bounds.minZ, rt.targetZ - 0.85, tree.treeZ - 1.6),
        maxZ: Math.max(bounds.maxZ, rt.targetZ + 0.85, tree.treeZ + 1.6),
      };
      const curDist = Math.hypot(rt.targetX - rt.x, rt.targetZ - rt.z);
      const approachObstacles = rt.phaseTimer > 3.6 && curDist < 2.0 ? [] : obstacles;
      const { distToGoal } = moveWithAvoidance({
        rt,
        goalX: rt.targetX,
        goalZ: rt.targetZ,
        speed: 0.94 * envSpeedMult,
        ownRadius,
        obstacles: approachObstacles,
        dt,
        bounds: fruitBounds,
      });
      if (distToGoal < 0.44 || (rt.phaseTimer > 4.2 && Math.hypot(tree.treeX - rt.x, tree.treeZ - rt.z) < 1.85)) {
        rt.moveSpeed = 0;
        rt.fruitPickCommitted = false;
        rt.autoActivityLabelKm = `កំពុងបេះ${tree.fruitNameKm}`;
        rt.intentLabelKm = `បេះ${tree.fruitNameKm}`;
        rt.chatLineKm = pickFrom(
          rt,
          tree.pickLinesKm.length > 0 ? tree.pickLinesKm : [`បេះ${tree.fruitNameKm}ទុំមួយ!`]
        );
        rt.phase = "fruit_pick";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = 1.25;
      } else if (rt.phaseTimer >= rt.phaseDuration + 2.5) {
        rt.targetFruitTreeId = null;
        rt.heldFruitPropType = null;
        rt.fruitPickCommitted = false;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
      }
      break;
    }

    case "fruit_pick": {
      const tree = fruitTrees.find((t) => t.id === rt.targetFruitTreeId);
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 10, dt);
      if (!tree) {
        rt.targetFruitTreeId = null;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.7;
        break;
      }
      const faceYaw = Math.atan2(tree.treeX - rt.x, tree.treeZ - rt.z);
      rt.yaw = lerpAngleRad(rt.yaw, faceYaw, 1 - Math.exp(-9.0 * dt));
      rt.currentEmotion = "joy_happy";
      tgtFruitPick = 1;
      tgtFruitLowPick = tree.lowPick ? 1 : 0;
      tgtLookPitch = tree.lowPick ? 0.35 : -0.28;
      tgtBubble = true;
      tgtBubbleText = rt.chatLineKm || `បេះ${tree.fruitNameKm}!`;

      if (!rt.fruitPickCommitted && rt.phaseTimer >= 0.72) {
        rt.fruitPickCommitted = true;
        rt.fruitPickedSeq += 1;
        rt.fruitPickedTreeId = tree.id;
        rt.heldFruitPropType = tree.propType;
        rt.heldFruitBiteProgress = 0;
      }

      if (rt.phaseTimer >= rt.phaseDuration) {
        if (!rt.fruitPickCommitted) {
          rt.fruitPickCommitted = true;
          rt.fruitPickedSeq += 1;
          rt.fruitPickedTreeId = tree.id;
          rt.heldFruitPropType = tree.propType;
          rt.heldFruitBiteProgress = 0;
        }
        rt.autoActivityLabelKm = `កំពុងញ៉ាំ${tree.fruitNameKm}`;
        rt.intentLabelKm = `ញ៉ាំ${tree.fruitNameKm}`;
        rt.chatLineKm = pickFreshFromGlobal(
          rt,
          tree.eatLinesKm.length > 0 ? tree.eatLinesKm : [`${tree.fruitNameKm}នេះឆ្ងាញ់ណាស់!`],
          getSocialFloorMeta(allRuntimes)
        );
        rt.speechTurnId += 1;
        rt.phase = "fruit_eat";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = 4.0 + nextRand(rt) * 0.9;
      }
      break;
    }

    case "fruit_eat": {
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 10, dt);
      tgtFruitEat = 1;
      rt.heldFruitBiteProgress = clamp(rt.phaseTimer / Math.max(0.8, rt.phaseDuration), 0, 1);
      rt.currentEmotion = rt.heldFruitBiteProgress > 0.72 ? "grateful" : "joy_happy";
      rt.weightShift = dampTo(
        rt.weightShift,
        Math.sin(wallTimeSec * 2.6 + rt.seed * 4) * 0.045,
        5,
        dt
      );
      const hasEatFloor = tryClaimSocialSpeakingFloor(rt, allRuntimes);
      const eatLine = rt.chatLineKm || "ផ្លែឈើនេះផ្អែមឆ្ងាញ់ណាស់!";
      if (hasEatFloor) {
        rt.turnElapsedSec += dt;
        tgtTalk = 0.25 + 0.35 * Math.abs(Math.sin(wallTimeSec * 8.5));
        tgtBubble = true;
        tgtBubbleText = eatLine;
      } else {
        // Still show quiet bubble briefly when floor is busy so manual fruit pick gives immediate feedback
        tgtBubble = rt.phaseTimer < 2.4;
        tgtBubbleText = eatLine;
      }

      if (rt.phaseTimer >= rt.phaseDuration) {
        if (rt.isTurnSpeaker) releaseSocialSpeakingFloor(rt, allRuntimes);
        rt.heldFruitPropType = null;
        rt.heldFruitBiteProgress = 0;
        rt.targetFruitTreeId = null;
        rt.fruitPickCommitted = false;
        rt.autoActivityLabelKm = "ញ៉ាំផ្លែឈើឆ្អែតហើយ";
        rt.intentLabelKm = "";
        rt.currentEmotion = "grateful";
        rt.cooldownSec = 1.6 + nextRand(rt) * 1.4;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = 1.4 + nextRand(rt) * 1.2;
      }
      break;
    }

    case "meat_walk": {
      const meat = meats.find((m) => m.id === rt.targetMeatPropId);
      if (!meat || meat.availableCount <= 0) {
        rt.targetMeatPropId = null;
        rt.heldMeatPropType = null;
        rt.heldMeatCooked = false;
        rt.meatPickCommitted = false;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
        break;
      }
      rt.currentEmotion = "curious";
      tgtBubble = rt.phaseTimer < 2.2;
      tgtBubbleText = rt.chatLineKm || `យក${meat.rawNameKm}ទៅធ្វើម្ហូប!`;
      const meatBounds = {
        minX: Math.min(bounds.minX, rt.targetX - 0.85, meat.meatX - 1.5),
        maxX: Math.max(bounds.maxX, rt.targetX + 0.85, meat.meatX + 1.5),
        minZ: Math.min(bounds.minZ, rt.targetZ - 0.85, meat.meatZ - 1.5),
        maxZ: Math.max(bounds.maxZ, rt.targetZ + 0.85, meat.meatZ + 1.5),
      };
      const curDist = Math.hypot(rt.targetX - rt.x, rt.targetZ - rt.z);
      const approachObstacles = rt.phaseTimer > 3.6 && curDist < 1.8 ? [] : obstacles;
      const { distToGoal } = moveWithAvoidance({
        rt,
        goalX: rt.targetX,
        goalZ: rt.targetZ,
        speed: 0.96 * envSpeedMult,
        ownRadius,
        obstacles: approachObstacles,
        dt,
        bounds: meatBounds,
      });
      if (
        distToGoal < 0.44 ||
        (rt.phaseTimer > 4.2 && Math.hypot(meat.meatX - rt.x, meat.meatZ - rt.z) < 1.75)
      ) {
        rt.moveSpeed = 0;
        rt.meatPickCommitted = false;
        rt.autoActivityLabelKm = `កំពុងយក${meat.rawNameKm}`;
        rt.intentLabelKm = `យក${meat.rawNameKm}`;
        rt.chatLineKm = pickFrom(
          rt,
          meat.pickLinesKm.length > 0 ? meat.pickLinesKm : [`យក${meat.rawNameKm}ទៅអាំង!`]
        );
        rt.phase = "meat_pick";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = 1.15;
      } else if (rt.phaseTimer >= rt.phaseDuration + 2.5) {
        rt.targetMeatPropId = null;
        rt.heldMeatPropType = null;
        rt.heldMeatCooked = false;
        rt.meatPickCommitted = false;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
      }
      break;
    }

    case "meat_pick": {
      const meat = meats.find((m) => m.id === rt.targetMeatPropId);
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 10, dt);
      if (!meat) {
        rt.targetMeatPropId = null;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.7;
        break;
      }
      const faceYaw = Math.atan2(meat.meatX - rt.x, meat.meatZ - rt.z);
      rt.yaw = lerpAngleRad(rt.yaw, faceYaw, 1 - Math.exp(-9.0 * dt));
      rt.currentEmotion = "joy_happy";
      tgtMeatPick = 1;
      tgtLookPitch = 0.28;
      tgtBubble = true;
      tgtBubbleText = rt.chatLineKm || `យក${meat.rawNameKm}!`;

      if (!rt.meatPickCommitted && rt.phaseTimer >= 0.65) {
        rt.meatPickCommitted = true;
        rt.meatPickedSeq += 1;
        rt.meatPickedPropId = meat.id;
        rt.heldMeatPropType = meat.propType;
        rt.heldMeatCooked = false;
        rt.heldMeatBiteProgress = 0;
      }

      if (rt.phaseTimer >= rt.phaseDuration) {
        if (!rt.meatPickCommitted) {
          rt.meatPickCommitted = true;
          rt.meatPickedSeq += 1;
          rt.meatPickedPropId = meat.id;
          rt.heldMeatPropType = meat.propType;
          rt.heldMeatCooked = false;
          rt.heldMeatBiteProgress = 0;
        }
        // Check for nearest cooking station on stage (BBQ grill / stove / clay stove / wok / pot)
        const station =
          (rt.targetCookingStationId
            ? cookingStations.find((st) => st.id === rt.targetCookingStationId)
            : undefined) ??
          (cookingStations.length > 0
            ? [...cookingStations].sort(
                (a, b) =>
                  Math.hypot(a.standX - rt.x, a.standZ - rt.z) -
                  Math.hypot(b.standX - rt.x, b.standZ - rt.z)
              )[0]
            : undefined);
        if (station) {
          rt.targetCookingStationId = station.id;
          rt.targetX = station.standX;
          rt.targetZ = station.standZ;
          rt.autoActivityLabelKm = `យក${meat.rawNameKm}ទៅ${station.labelKm}`;
          rt.intentLabelKm = `ធ្វើ${meat.cookedNameKm}`;
          rt.chatLineKm = pickFrom(
            rt,
            meat.cookLinesKm.length > 0
              ? meat.cookLinesKm
              : [`យក${meat.rawNameKm}ទៅចម្អិន!`]
          );
          rt.phase = "meat_to_stove";
          rt.phaseTimer = 0;
          rt.phaseDuration = computeStrollDurationSec(rt, station.standX, station.standZ, 0.94, 4.8);
        } else {
          // No stove placed yet — cook right here with animated grilling/flipping gesture!
          rt.targetCookingStationId = null;
          rt.autoActivityLabelKm = `កំពុងធ្វើ${meat.cookedNameKm}`;
          rt.intentLabelKm = `ធ្វើ${meat.cookedNameKm}`;
          rt.chatLineKm = pickFrom(
            rt,
            meat.cookLinesKm.length > 0
              ? meat.cookLinesKm
              : [`កំពុងអាំង${meat.rawNameKm}ឱ្យឈ្ងុយ!`]
          );
          rt.speechTurnId += 1;
          rt.phase = "meat_cook";
          rt.phaseTimer = 0;
          rt.turnElapsedSec = 0;
          rt.phaseDuration = Math.max(2.2, meat.cookDurationSec);
        }
      }
      break;
    }

    case "meat_to_stove": {
      const meat = meats.find((m) => m.id === rt.targetMeatPropId);
      const station = cookingStations.find((st) => st.id === rt.targetCookingStationId);
      if (!station) {
        // Station removed mid-walk: transition straight into cooking
        rt.autoActivityLabelKm = `កំពុងធ្វើ${meat?.cookedNameKm ?? "ម្ហូប"}`;
        rt.phase = "meat_cook";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = Math.max(2.2, meat?.cookDurationSec ?? 3.2);
        break;
      }
      rt.currentEmotion = "joy_happy";
      tgtMeatPick = 0.55; // Hold raw meat visibly in front while carrying
      tgtBubble = rt.phaseTimer < 2.2;
      tgtBubbleText = rt.chatLineKm || `យក${meat?.rawNameKm ?? "សាច់"}ទៅចម្អិន!`;
      const stoveBounds = {
        minX: Math.min(bounds.minX, station.standX - 0.85, station.stationX - 1.5),
        maxX: Math.max(bounds.maxX, station.standX + 0.85, station.stationX + 1.5),
        minZ: Math.min(bounds.minZ, station.standZ - 0.85, station.stationZ - 1.5),
        maxZ: Math.max(bounds.maxZ, station.standZ + 0.85, station.stationZ + 1.5),
      };
      const curDist = Math.hypot(station.standX - rt.x, station.standZ - rt.z);
      const approachObstacles = rt.phaseTimer > 3.8 && curDist < 1.8 ? [] : obstacles;
      const { distToGoal } = moveWithAvoidance({
        rt,
        goalX: station.standX,
        goalZ: station.standZ,
        speed: 0.94 * envSpeedMult,
        ownRadius,
        obstacles: approachObstacles,
        dt,
        bounds: stoveBounds,
      });
      if (
        distToGoal < 0.42 ||
        (rt.phaseTimer > 4.4 && Math.hypot(station.stationX - rt.x, station.stationZ - rt.z) < 1.85) ||
        rt.phaseTimer >= rt.phaseDuration + 2.4
      ) {
        rt.moveSpeed = 0;
        rt.autoActivityLabelKm = `កំពុងធ្វើ${meat?.cookedNameKm ?? "ម្ហូប"}`;
        rt.intentLabelKm = `ធ្វើ${meat?.cookedNameKm ?? "ម្ហូប"}`;
        rt.chatLineKm = pickFrom(
          rt,
          meat && meat.cookLinesKm.length > 0
            ? meat.cookLinesKm
            : [`កំពុងអាំង${meat?.rawNameKm ?? "សាច់"}ឱ្យឈ្ងុយ!`]
        );
        rt.speechTurnId += 1;
        rt.phase = "meat_cook";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = Math.max(2.2, meat?.cookDurationSec ?? rt.meatCookDurationSec);
      }
      break;
    }

    case "meat_cook": {
      const meat = meats.find((m) => m.id === rt.targetMeatPropId);
      const station = cookingStations.find((st) => st.id === rt.targetCookingStationId);
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 10, dt);
      if (station) {
        const faceYaw = Math.atan2(station.stationX - rt.x, station.stationZ - rt.z);
        rt.yaw = lerpAngleRad(rt.yaw, faceYaw, 1 - Math.exp(-9.0 * dt));
      }
      rt.currentEmotion = "joy_happy";
      tgtMeatCook = 1;
      tgtLookPitch = 0.22;
      const cookProgress = clamp(rt.phaseTimer / Math.max(0.8, rt.phaseDuration), 0, 1);
      // Transform raw meat into steaming golden cooked dish at 65% progress!
      if (!rt.heldMeatCooked && cookProgress >= 0.65) {
        rt.heldMeatCooked = true;
      }
      const hasCookFloor = tryClaimSocialSpeakingFloor(rt, allRuntimes);
      const cookLine =
        cookProgress >= 0.65
          ? `${(meat?.cookedNameKm ?? rt.meatCookedNameKm) || "ម្ហូប"}ឆ្អិនឈ្ងុយហើយ!`
          : rt.chatLineKm || `កំពុងធ្វើ${meat?.cookedNameKm ?? "ម្ហូប"}...`;
      if (hasCookFloor) {
        rt.turnElapsedSec += dt;
        tgtTalk = 0.22 + 0.28 * Math.abs(Math.sin(wallTimeSec * 7.5));
        tgtBubble = true;
        tgtBubbleText = cookLine;
      } else {
        tgtBubble = rt.phaseTimer < 2.4 || cookProgress >= 0.65;
        tgtBubbleText = cookLine;
      }

      if (rt.phaseTimer >= rt.phaseDuration) {
        rt.heldMeatCooked = true;
        rt.heldMeatBiteProgress = 0;
        rt.autoActivityLabelKm = `កំពុងញ៉ាំ${(meat?.cookedNameKm ?? rt.meatCookedNameKm) || "ម្ហូប"}`;
        rt.intentLabelKm = `ញ៉ាំ${(meat?.cookedNameKm ?? rt.meatCookedNameKm) || "ម្ហូប"}`;
        rt.chatLineKm = pickFreshFromGlobal(
          rt,
          meat && meat.eatLinesKm.length > 0
            ? meat.eatLinesKm
            : [`${meat?.cookedNameKm ?? "ម្ហូប"}នេះឆ្ងាញ់ណាស់!`],
          getSocialFloorMeta(allRuntimes)
        );
        rt.speechTurnId += 1;
        rt.phase = "meat_eat";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = 4.2 + nextRand(rt) * 0.9;
      }
      break;
    }

    case "meat_eat": {
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 10, dt);
      tgtMeatEat = 1;
      rt.heldMeatCooked = true;
      rt.heldMeatBiteProgress = clamp(rt.phaseTimer / Math.max(0.8, rt.phaseDuration), 0, 1);
      rt.currentEmotion = rt.heldMeatBiteProgress > 0.72 ? "grateful" : "joy_happy";
      rt.weightShift = dampTo(
        rt.weightShift,
        Math.sin(wallTimeSec * 2.6 + rt.seed * 4) * 0.045,
        5,
        dt
      );
      const hasEatFloor = tryClaimSocialSpeakingFloor(rt, allRuntimes);
      const eatLine = rt.chatLineKm || "ម្ហូបឆ្អិនឈ្ងុយឆ្ងាញ់ណាស់!";
      if (hasEatFloor) {
        rt.turnElapsedSec += dt;
        tgtTalk = 0.25 + 0.35 * Math.abs(Math.sin(wallTimeSec * 8.5));
        tgtBubble = true;
        tgtBubbleText = eatLine;
      } else {
        tgtBubble = rt.phaseTimer < 2.6;
        tgtBubbleText = eatLine;
      }

      if (rt.phaseTimer >= rt.phaseDuration) {
        if (rt.isTurnSpeaker) releaseSocialSpeakingFloor(rt, allRuntimes);
        rt.heldMeatPropType = null;
        rt.heldMeatCooked = false;
        rt.heldMeatBiteProgress = 0;
        rt.targetMeatPropId = null;
        rt.targetCookingStationId = null;
        rt.meatPickCommitted = false;
        rt.autoActivityLabelKm = "ញ៉ាំម្ហូបឆ្អែតហើយ";
        rt.intentLabelKm = "";
        rt.currentEmotion = "grateful";
        rt.cooldownSec = 1.6 + nextRand(rt) * 1.4;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = 1.4 + nextRand(rt) * 1.2;
      }
      break;
    }

    case "dining_walk": {
      const targetDining = dining.find((d) => d.id === rt.targetDiningPropId);
      if (!targetDining) {
        rt.targetDiningPropId = null;
        rt.heldDiningPropType = null;
        rt.diningTakenCommitted = false;
        rt.diningStage = null;
        rt.diningCarryToSeatId = null;
        rt.diningSeatX = null;
        rt.diningSeatZ = null;
        rt.diningSeatY = 0;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
        break;
      }
      const seatTarget =
        rt.diningStage === "to_seat" && rt.diningCarryToSeatId
          ? dining.find((d) => d.id === rt.diningCarryToSeatId)
          : targetDining;
      const focusX = seatTarget ? seatTarget.propX : targetDining.propX;
      const focusZ = seatTarget ? seatTarget.propZ : targetDining.propZ;
      const diningBounds = {
        minX: Math.min(bounds.minX, rt.targetX - 0.85, focusX - 1.5),
        maxX: Math.max(bounds.maxX, rt.targetX + 0.85, focusX + 1.5),
        minZ: Math.min(bounds.minZ, rt.targetZ - 0.85, focusZ - 1.5),
        maxZ: Math.max(bounds.maxZ, rt.targetZ + 0.85, focusZ + 1.5),
      };
      const curDist = Math.hypot(rt.targetX - rt.x, rt.targetZ - rt.z);
      const approachObstacles = rt.phaseTimer > 2.8 && curDist < 1.85 ? [] : obstacles;
      const { distToGoal } = moveWithAvoidance({
        rt,
        goalX: rt.targetX,
        goalZ: rt.targetZ,
        speed: Math.min(1.0, 0.78 + (rt.seed % 3) * 0.06) * envSpeedMult,
        ownRadius,
        obstacles: approachObstacles,
        dt,
        bounds: diningBounds,
      });
      rt.currentEmotion = "joy_happy";
      // Announce recognition right while walking toward the dining prop or carrying dish to a chair
      tgtBubble = rt.phaseTimer < 3.0;
      tgtBubbleText = rt.chatLineKm;
      const arrived = distToGoal < 0.34 || rt.phaseTimer >= Math.max(4.5, rt.phaseDuration + 2.0);
      if (arrived) {
        rt.moveSpeed = 0;
        if (rt.diningStage !== "to_seat") {
          rt.diningIsDrink = targetDining.isDrink;
          rt.diningItemNameKm = targetDining.itemNameKm;
          rt.diningBiteProgress = 0;
          if (targetDining.kind !== "chair") {
            rt.heldDiningPropType = targetDining.propType;
            if (!rt.diningTakenCommitted) {
              rt.diningTakenCommitted = true;
              rt.diningTakenSeq += 1;
              rt.diningTakenPropId = targetDining.id;
            }
          } else {
            rt.heldDiningPropType = null;
          }
          // If the user/AI picked a standalone food dish or drink AND there is a free chair/table set nearby,
          // happily carry it over to sit ON the chair to eat/drink!
          if (targetDining.kind === "meal" || targetDining.kind === "drink") {
            const seatPick = findNearestFreeChairTarget(dining, allRuntimes, rt.id, rt.x, rt.z, 6.0);
            if (seatPick) {
              rt.diningCarryToSeatId = seatPick.target.id;
              rt.diningStage = "to_seat";
              rt.diningSeatIndex = seatPick.seatIndex;
              rt.diningShouldSit = true;
              rt.diningStandX = seatPick.seat.standX;
              rt.diningStandZ = seatPick.seat.standZ;
              rt.diningSeatX = seatPick.seat.seatX;
              rt.diningSeatZ = seatPick.seat.seatZ;
              rt.diningSeatY = seatPick.seat.seatY;
              rt.diningFaceYaw = seatPick.seat.faceYaw;
              rt.targetX = seatPick.seat.standX;
              rt.targetZ = seatPick.seat.standZ;
              rt.autoActivityLabelKm = targetDining.isDrink
                ? `យក${targetDining.itemNameKm}ទៅអង្គុយផឹក`
                : `យក${targetDining.itemNameKm}ទៅអង្គុយញ៉ាំ`;
              rt.chatLineKm = targetDining.isDrink
                ? `យក${targetDining.itemNameKm}ទៅអង្គុយ${seatPick.target.itemNameKm}ផឹកយ៉ាងសប្បាយ!`
                : `យក${targetDining.itemNameKm}ទៅអង្គុយ${seatPick.target.itemNameKm}ញ៉ាំឲ្យឆ្ងាញ់!`;
              rt.speechTurnId += 1;
              rt.phaseTimer = 0;
              rt.phaseDuration = computeStrollDurationSec(
                rt,
                seatPick.seat.standX,
                seatPick.seat.standZ,
                0.92,
                4.2
              );
              break;
            }
          }
          rt.diningShouldSit = targetDining.shouldSit;
        }
        const finalFace = rt.diningFaceYaw ?? (seatTarget?.faceYaw ?? targetDining.faceYaw);
        rt.yaw = lerpAngleRad(rt.yaw, finalFace, 1 - Math.exp(-10.0 * dt));
        rt.diningStage = null;
        rt.autoActivityLabelKm =
          targetDining.kind === "chair"
            ? `កំពុងអង្គុយ${targetDining.itemNameKm}`
            : targetDining.isDrink
              ? `កំពុងផឹក${targetDining.itemNameKm}`
              : `កំពុងញ៉ាំ${targetDining.itemNameKm}`;
        rt.intentLabelKm = rt.autoActivityLabelKm;
        rt.chatLineKm = pickFreshFromGlobal(
          rt,
          targetDining.eatLinesKm.length > 0
            ? targetDining.eatLinesKm
            : [
                targetDining.isDrink
                  ? `${targetDining.itemNameKm}នេះត្រជាក់ឆ្ងាញ់ណាស់!`
                  : `${targetDining.itemNameKm}នេះឆ្ងាញ់ណាស់!`,
              ],
          getSocialFloorMeta(allRuntimes)
        );
        rt.speechTurnId += 1;
        rt.phase = "dining_eat";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = Math.max(2.8, targetDining.eatDurationSec);
      }
      break;
    }

    case "dining_eat": {
      const targetDining = dining.find((d) => d.id === rt.targetDiningPropId);
      const seatTarget = rt.diningCarryToSeatId
        ? dining.find((d) => d.id === rt.diningCarryToSeatId)
        : targetDining;
      rt.moveSpeed = dampTo(rt.moveSpeed, 0, 10, dt);
      // Glide smoothly onto the exact chair/cushion center while seated
      if (rt.diningShouldSit && rt.diningSeatX !== null && rt.diningSeatZ !== null) {
        rt.x = dampTo(rt.x, rt.diningSeatX, 8.5, dt);
        rt.z = dampTo(rt.z, rt.diningSeatZ, 8.5, dt);
      }
      const faceYaw = rt.diningFaceYaw ?? (seatTarget?.faceYaw ?? targetDining?.faceYaw);
      if (faceYaw !== undefined) {
        rt.yaw = lerpAngleRad(rt.yaw, faceYaw, 1 - Math.exp(-9.0 * dt));
      }
      if (rt.diningShouldSit) {
        tgtSit = 1;
      }
      if (rt.diningIsDrink) {
        tgtDiningDrink = 1;
      } else if (targetDining?.kind !== "chair") {
        tgtDiningEat = 1;
      }
      rt.diningBiteProgress = clamp(rt.phaseTimer / Math.max(0.8, rt.phaseDuration), 0, 1);
      rt.currentEmotion =
        rt.diningBiteProgress > 0.78 ? "grateful" : "joy_happy";
      if (rt.phaseTimer < 0.7 || rt.diningBiteProgress > 0.88) {
        tgtCheer = Math.max(tgtCheer, rt.diningShouldSit ? 0.25 : 0.42);
      }
      rt.weightShift = dampTo(
        rt.weightShift,
        Math.sin(wallTimeSec * 2.4 + rt.seed * 4) * (rt.diningShouldSit ? 0.025 : 0.045),
        5,
        dt
      );
      const hasFloor = tryClaimSocialSpeakingFloor(rt, allRuntimes);
      const fallbackLine = rt.diningIsDrink
        ? "ភេសជ្ជៈនេះត្រជាក់ស្រស់ស្រាយណាស់!"
        : targetDining?.kind === "chair"
          ? "អង្គុយសម្រាក់ស្រួលណាស់!"
          : "ម្ហូបបាយនេះឆ្ងាញ់ណាស់!";
      const line = rt.chatLineKm || fallbackLine;
      if (hasFloor) {
        rt.turnElapsedSec += dt;
        tgtTalk = targetDining?.kind === "chair" ? 0.16 : 0.22 + 0.3 * Math.abs(Math.sin(wallTimeSec * 7.5));
        tgtBubble = true;
        tgtBubbleText = line;
      } else {
        tgtBubble = rt.phaseTimer < 3.2;
        tgtBubbleText = line;
      }

      if (rt.phaseTimer >= rt.phaseDuration) {
        if (rt.isTurnSpeaker) releaseSocialSpeakingFloor(rt, allRuntimes);
        // Step cleanly back off the chair cushion onto clear stand position when standing up
        if (rt.diningShouldSit && rt.diningStandX !== null && rt.diningStandZ !== null) {
          rt.x = rt.diningStandX;
          rt.z = rt.diningStandZ;
        }
        rt.heldDiningPropType = null;
        rt.diningBiteProgress = 0;
        rt.diningShouldSit = false;
        rt.diningIsDrink = false;
        rt.targetDiningPropId = null;
        rt.diningTakenCommitted = false;
        rt.diningStage = null;
        rt.diningSeatIndex = -1;
        rt.diningSeatX = null;
        rt.diningSeatZ = null;
        rt.diningSeatY = 0;
        rt.diningStandX = null;
        rt.diningStandZ = null;
        rt.diningFaceYaw = null;
        rt.diningCarryToSeatId = null;
        rt.autoActivityLabelKm =
          targetDining?.kind === "chair"
            ? "សម្រាក់ស្រួលហើយ"
            : rt.diningItemNameKm
              ? `ញ៉ាំ${rt.diningItemNameKm}ឆ្អែតហើយ សប្បាយចិត្ត!`
              : "ញ៉ាំអាហារឆ្អែតហើយ សប្បាយចិត្ត!";
        rt.intentLabelKm = "";
        rt.currentEmotion = "joy_happy";
        rt.cooldownSec = 1.6 + nextRand(rt) * 1.4;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = 1.4 + nextRand(rt) * 1.2;
      }
      break;
    }

    case "house_walk": {
      const house = houses.find((h) => h.id === rt.targetHouseId);
      if (!house) {
        rt.targetHouseId = null;
        rt.houseStage = null;
        rt.wantHouseDoorOpen = null;
        rt.houseVisitOnly = false;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
        break;
      }
      rt.currentEmotion = rt.houseVisitOnly ? "joy_happy" : "exhausted_tired";
      tgtBubble = rt.phaseTimer < 2.6;
      tgtBubbleText =
        rt.chatLineKm ||
        (rt.houseVisitOnly
          ? `ចូលលេង ${house.labelKm} សិន!`
          : "ងងុយគេងណាស់! ដើរទៅផ្ទះសិន");
      const hasStairs = Boolean(
        house.hasStairs &&
          house.stairBottomX !== undefined &&
          house.stairBottomZ !== undefined &&
          house.stairTopX !== undefined &&
          house.stairTopZ !== undefined
      );
      const approachX = hasStairs ? house.stairBottomX! : house.doorOutsideX;
      const approachZ = hasStairs ? house.stairBottomZ! : house.doorOutsideZ;
      const stairTopX = hasStairs ? house.stairTopX! : house.doorOutsideX;
      const stairTopZ = hasStairs ? house.stairTopZ! : house.doorOutsideZ;
      const doorThreshX =
        house.doorThresholdX !== undefined ? house.doorThresholdX : stairTopX;
      const doorThreshZ =
        house.doorThresholdZ !== undefined ? house.doorThresholdZ : stairTopZ;
      const houseBounds = {
        minX: Math.min(bounds.minX, approachX - 0.85, stairTopX - 0.85, house.bedX - 0.85),
        maxX: Math.max(bounds.maxX, approachX + 0.85, stairTopX + 0.85, house.bedX + 0.85),
        minZ: Math.min(bounds.minZ, approachZ - 0.85, stairTopZ - 0.85, house.bedZ - 0.85),
        maxZ: Math.max(bounds.maxZ, approachZ + 0.85, stairTopZ + 0.85, house.bedZ + 0.85),
      };

      if (rt.houseStage === "to_door" || rt.houseStage === null) {
        const curDoorDist = Math.hypot(approachX - rt.x, approachZ - rt.z);
        const approachObstacles = rt.phaseTimer > 5.0 && curDoorDist < 2.2 ? [] : obstacles;
        const { distToGoal } = moveWithAvoidance({
          rt,
          goalX: approachX,
          goalZ: approachZ,
          speed: 0.96 * envSpeedMult,
          ownRadius,
          obstacles: approachObstacles,
          dt,
          bounds: houseBounds,
        });
        if (distToGoal < (hasStairs ? 0.34 : 0.72)) {
          rt.moveSpeed = 0;
          if (hasStairs) {
            rt.wantHouseDoorOpen = false;
            rt.houseStage = "climb_up";
            rt.autoActivityLabelKm = `ដើរឡើងជណ្តើរ ${house.labelKm}`;
            rt.phaseTimer = 0;
            rt.phaseDuration = 8.0;
          } else {
            rt.wantHouseDoorOpen = true;
            rt.houseStage = "open_enter";
            rt.autoActivityLabelKm = `បើកទ្វារចូល ${house.labelKm}`;
            rt.phaseTimer = 0;
            rt.phaseDuration = 10.0;
          }
        }
      } else if (rt.houseStage === "climb_up") {
        rt.wantHouseDoorOpen = false;
        rt.autoActivityLabelKm = `ដើរឡើងជណ្តើរ ${house.labelKm}`;
        const { distToGoal } = moveWithAvoidance({
          rt,
          goalX: stairTopX,
          goalZ: stairTopZ,
          speed: 0.72 * envSpeedMult,
          ownRadius: Math.min(ownRadius, 0.16),
          obstacles: [],
          dt,
          bounds: houseBounds,
        });
        if (distToGoal < 0.22) {
          rt.moveSpeed = 0;
          rt.wantHouseDoorOpen = true;
          rt.houseStage = "open_enter";
          rt.autoActivityLabelKm = `បើកទ្វារចូល ${house.labelKm}`;
          rt.phaseTimer = 0;
          rt.phaseDuration = 10.0;
        }
      } else if (rt.houseStage === "open_enter") {
        rt.wantHouseDoorOpen = true;
        if (rt.phaseTimer < 0.45) {
          rt.moveSpeed = dampTo(rt.moveSpeed, 0, 9, dt);
          rt.yaw = lerpAngleRad(rt.yaw, house.doorFaceYaw, 1 - Math.exp(-8 * dt));
        } else {
          // On stilt houses, cross veranda to doorway threshold before heading straight to the bed
          const distToThresh = Math.hypot(doorThreshX - rt.x, doorThreshZ - rt.z);
          const goalX = hasStairs && rt.phaseTimer < 1.15 && distToThresh > 0.22 ? doorThreshX : house.bedX;
          const goalZ = hasStairs && rt.phaseTimer < 1.15 && distToThresh > 0.22 ? doorThreshZ : house.bedZ;
          const { distToGoal } = moveWithAvoidance({
            rt,
            goalX,
            goalZ,
            speed: 0.78 * envSpeedMult,
            ownRadius: Math.min(ownRadius, 0.2),
            obstacles: [],
            dt,
            bounds: houseBounds,
          });
          const distToBed = Math.hypot(house.bedX - rt.x, house.bedZ - rt.z);
          if (goalX === house.bedX && distToGoal < 0.36 || distToBed < 0.36) {
            rt.moveSpeed = 0;
            rt.wantHouseDoorOpen = false;
            rt.houseStage = "sleeping";
            rt.phase = "house_sleep";
            rt.phaseTimer = 0;
            rt.phaseDuration = 18.0;
            rt.currentEmotion = "calm_peaceful";
            rt.autoActivityLabelKm = rt.houseVisitOnly
              ? `សម្រាកលេងក្នុង ${house.labelKm}`
              : `កំពុងគេងក្នុង ${house.labelKm}`;
            rt.chatLineKm = rt.houseVisitOnly
              ? `ផ្ទះ ${house.labelKm} ស្អាត និងស្រួលណាស់!`
              : "Zzz... គេងក្នុងផ្ទះ...";
          }
        }
      }

      if (rt.phaseTimer >= rt.phaseDuration) {
        rt.targetHouseId = null;
        rt.houseStage = null;
        rt.wantHouseDoorOpen = null;
        rt.houseVisitOnly = false;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.9;
      }
      break;
    }

    case "house_sleep": {
      const house = houses.find((h) => h.id === rt.targetHouseId);
      if (!house) {
        rt.targetHouseId = null;
        rt.houseStage = null;
        rt.wantHouseDoorOpen = null;
        rt.houseVisitOnly = false;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
        break;
      }
      const hasStairs = Boolean(
        house.hasStairs &&
          house.stairBottomX !== undefined &&
          house.stairBottomZ !== undefined &&
          house.stairTopX !== undefined &&
          house.stairTopZ !== undefined
      );
      const approachX = hasStairs ? house.stairBottomX! : house.doorOutsideX;
      const approachZ = hasStairs ? house.stairBottomZ! : house.doorOutsideZ;
      const stairTopX = hasStairs ? house.stairTopX! : house.doorOutsideX;
      const stairTopZ = hasStairs ? house.stairTopZ! : house.doorOutsideZ;
      const doorThreshX =
        house.doorThresholdX !== undefined ? house.doorThresholdX : stairTopX;
      const doorThreshZ =
        house.doorThresholdZ !== undefined ? house.doorThresholdZ : stairTopZ;
      const houseBounds = {
        minX: Math.min(bounds.minX, approachX - 0.85, stairTopX - 0.85, house.bedX - 0.85),
        maxX: Math.max(bounds.maxX, approachX + 0.85, stairTopX + 0.85, house.bedX + 0.85),
        minZ: Math.min(bounds.minZ, approachZ - 0.85, stairTopZ - 0.85, house.bedZ - 0.85),
        maxZ: Math.max(bounds.maxZ, approachZ + 0.85, stairTopZ + 0.85, house.bedZ + 0.85),
      };

      if (rt.houseStage === "sleeping" || rt.houseStage === null) {
        rt.moveSpeed = dampTo(rt.moveSpeed, 0, 9, dt);
        rt.wantHouseDoorOpen = false;
        tgtSleep = rt.houseVisitOnly ? 0 : 1;
        rt.currentEmotion = rt.houseVisitOnly ? "joy_happy" : "calm_peaceful";
        rt.yaw = lerpAngleRad(rt.yaw, house.doorFaceYaw, 1 - Math.exp(-5 * dt));
        tgtBubble = true;
        tgtBubbleText = rt.houseVisitOnly
          ? `សម្រាកលេងក្នុង ${house.labelKm}`
          : "Zzz... គេងក្នុងផ្ទះ...";

        const shouldExit = rt.houseVisitOnly
          ? rt.phaseTimer >= 4.2
          : (rt.phaseTimer >= 12.0 && rt.energy >= 98) ||
            rt.phaseTimer >= (autoLife ? 16.0 : 12.0);
        if (shouldExit) {
          rt.houseStage = "open_exit";
          rt.wantHouseDoorOpen = true;
          rt.phaseTimer = 0;
          rt.phaseDuration = 9.0;
          rt.currentEmotion = "joy_happy";
          rt.autoActivityLabelKm = `បើកទ្វារចេញពី ${house.labelKm}`;
          rt.chatLineKm = rt.houseVisitOnly
            ? hasStairs
              ? "ចុះជណ្តើរចេញក្រៅវិញ!"
              : "ចេញទៅក្រៅវិញ!"
            : "គេងឆ្អែតហើយ! បើកទ្វារចេញវិញ";
        }
      } else if (rt.houseStage === "open_exit") {
        rt.wantHouseDoorOpen = true;
        tgtBubble = true;
        tgtBubbleText = rt.houseVisitOnly
          ? rt.chatLineKm || (hasStairs ? "ចុះជណ្តើរចេញក្រៅវិញ!" : "ចេញទៅក្រៅវិញ!")
          : "គេងឆ្អែតហើយ! បើកទ្វារចេញវិញ";
        if (rt.phaseTimer < 0.45) {
          rt.moveSpeed = dampTo(rt.moveSpeed, 0, 9, dt);
          const outYaw = Math.atan2(doorThreshX - rt.x, doorThreshZ - rt.z);
          rt.yaw = lerpAngleRad(rt.yaw, outYaw, 1 - Math.exp(-8 * dt));
        } else {
          const exitGoalX = hasStairs ? stairTopX : house.doorOutsideX;
          const exitGoalZ = hasStairs ? stairTopZ : house.doorOutsideZ;
          const distToThresh = Math.hypot(doorThreshX - rt.x, doorThreshZ - rt.z);
          const stepGoalX =
            hasStairs && rt.phaseTimer < 1.35 && distToThresh > 0.24 ? doorThreshX : exitGoalX;
          const stepGoalZ =
            hasStairs && rt.phaseTimer < 1.35 && distToThresh > 0.24 ? doorThreshZ : exitGoalZ;
          const { distToGoal } = moveWithAvoidance({
            rt,
            goalX: stepGoalX,
            goalZ: stepGoalZ,
            speed: 0.84 * envSpeedMult,
            ownRadius: Math.min(ownRadius, 0.2),
            obstacles: [],
            dt,
            bounds: houseBounds,
          });
          if (stepGoalX === exitGoalX && distToGoal < (hasStairs ? 0.26 : 0.45)) {
            if (hasStairs) {
              rt.wantHouseDoorOpen = false;
              rt.houseStage = "climb_down";
              rt.autoActivityLabelKm = `ដើរចុះជណ្តើរ ${house.labelKm}`;
              rt.phaseTimer = 0;
              rt.phaseDuration = 8.0;
            } else {
              const awayDx = house.doorOutsideX - house.bedX;
              const awayDz = house.doorOutsideZ - house.bedZ;
              const awayLen = Math.hypot(awayDx, awayDz) || 1;
              rt.targetX = clamp(
                house.doorOutsideX + (awayDx / awayLen) * 0.75,
                bounds.minX + 0.4,
                bounds.maxX - 0.4
              );
              rt.targetZ = clamp(
                house.doorOutsideZ + (awayDz / awayLen) * 0.75,
                bounds.minZ + 0.35,
                bounds.maxZ - 0.35
              );
              const wasVisitOnly = rt.houseVisitOnly;
              rt.targetHouseId = null;
              rt.houseStage = null;
              rt.wantHouseDoorOpen = false;
              rt.houseVisitOnly = false;
              rt.currentEmotion = "joy_happy";
              rt.autoActivityLabelKm = wasVisitOnly ? "ចេញពីផ្ទះហើយ" : "គេងឆ្អែតហើយ";
              rt.chatLineKm = wasVisitOnly
                ? "ចេញមកក្រៅស្រស់ស្រាយណាស់!"
                : "គេងឆ្អែតស្រួលខ្លួនណាស់!";
              rt.phase = "farewell_stroll";
              rt.phaseTimer = 0;
              rt.turnElapsedSec = 0;
              rt.phaseDuration = 2.6;
            }
          }
        }
      } else if (rt.houseStage === "climb_down") {
        rt.wantHouseDoorOpen = false;
        rt.autoActivityLabelKm = `ដើរចុះជណ្តើរ ${house.labelKm}`;
        const { distToGoal } = moveWithAvoidance({
          rt,
          goalX: approachX,
          goalZ: approachZ,
          speed: 0.74 * envSpeedMult,
          ownRadius: Math.min(ownRadius, 0.16),
          obstacles: [],
          dt,
          bounds: houseBounds,
        });
        if (distToGoal < 0.28) {
          const awayDx = approachX - stairTopX;
          const awayDz = approachZ - stairTopZ;
          const awayLen = Math.hypot(awayDx, awayDz) || 1;
          rt.targetX = clamp(
            approachX + (awayDx / awayLen) * 0.75,
            bounds.minX + 0.4,
            bounds.maxX - 0.4
          );
          rt.targetZ = clamp(
            approachZ + (awayDz / awayLen) * 0.75,
            bounds.minZ + 0.35,
            bounds.maxZ - 0.35
          );
          const wasVisitOnly = rt.houseVisitOnly;
          rt.targetHouseId = null;
          rt.houseStage = null;
          rt.wantHouseDoorOpen = false;
          rt.houseVisitOnly = false;
          rt.currentEmotion = "joy_happy";
          rt.autoActivityLabelKm = wasVisitOnly ? "ចុះជណ្តើរដល់ដីហើយ" : "គេងឆ្អែតហើយ";
          rt.chatLineKm = wasVisitOnly
            ? "ឡើងចុះជណ្តើរសប្បាយណាស់!"
            : "គេងឆ្អែតស្រួលខ្លួនណាស់!";
          rt.phase = "farewell_stroll";
          rt.phaseTimer = 0;
          rt.turnElapsedSec = 0;
          rt.phaseDuration = 2.6;
        }
      }

      if (rt.phaseTimer >= rt.phaseDuration + 2.0) {
        rt.targetHouseId = null;
        rt.houseStage = null;
        rt.wantHouseDoorOpen = null;
        rt.houseVisitOnly = false;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.9;
      }
      break;
    }

    case "vehicle_walk": {
      const vehicle = peers.find((p) => p.id === rt.targetVehicleId && p.kind === "vehicle");
      if (!vehicle) {
        rt.targetVehicleId = null;
        rt.targetVehicleCategory = null;
        rt.vehicleStage = null;
        rt.phase = "idle_look";
        rt.phaseTimer = 0;
        rt.phaseDuration = 0.8;
        break;
      }
      const cat = vehicle.vehicleCategory ?? rt.targetVehicleCategory ?? "car";
      const label = getVehicleLabelKm(cat, vehicle.labelKm);
      rt.targetVehicleCategory = cat;
      rt.autoActivityLabelKm = `ដើរទៅជិះ ${label}`;
      tgtBubble = rt.phaseTimer < 2.6;
      tgtBubbleText = rt.chatLineKm || `តោះជិះ ${label}!`;

      const dx = rt.x - vehicle.x;
      const dz = rt.z - vehicle.z;
      const dist = Math.hypot(dx, dz) || 0.01;
      const mountDist = Math.max(0.75, vehicle.radius * 0.95 + 0.38);
      const goalPt = clampPointToRoamArea(
        vehicle.x + (dx / dist) * (vehicle.radius * 0.85 + 0.25),
        vehicle.z + (dz / dist) * (vehicle.radius * 0.85 + 0.25),
        bounds,
        0.4,
        0.35,
        gridZone
      );
      const goalX = goalPt.x;
      const goalZ = goalPt.z;
      const approachObstacles =
        rt.phaseTimer > 3.5
          ? obstacles.filter((o) => Math.hypot(o.x - rt.x, o.z - rt.z) > 0.95)
          : obstacles;
      moveWithAvoidance({
        rt,
        goalX,
        goalZ,
        speed: 0.95 * envSpeedMult,
        ownRadius,
        obstacles: approachObstacles,
        dt,
        bounds,
        gridZone,
      });

      const liveDist = Math.hypot(rt.x - vehicle.x, rt.z - vehicle.z);
      if (liveDist <= mountDist || rt.phaseTimer >= rt.phaseDuration) {
        // Snap smoothly to vehicle seat origin and begin cruising around!
        rt.x = vehicle.x;
        rt.z = vehicle.z;
        const cruiseSpot = chooseRandomStrollSpot(
          rt,
          bounds,
          obstacles,
          Math.max(0.68, vehicle.radius),
          gridZone
        );
        const arenaSpan = gridZone
          ? Math.max(gridZone.halfWidthX, gridZone.halfDepthZ) * 2
          : Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ);
        rt.targetX = cruiseSpot.x;
        rt.targetZ = cruiseSpot.z;
        rt.vehicleStage = "riding";
        rt.rideSpeed = 0.25;
        rt.rideWaitSec = 0;
        rt.currentEmotion = "joy_happy";
        rt.autoActivityLabelKm = `កំពុងជិះ ${label}`;
        rt.chatLineKm = pickFreshFromGlobal(
          rt,
          cat === "bike"
            ? SOCIAL_BIKE_RIDE_LINES_KM
            : cat === "moto"
              ? SOCIAL_MOTO_RIDE_LINES_KM
              : SOCIAL_CAR_RIDE_LINES_KM,
          getSocialFloorMeta(allRuntimes)
        );
        rt.speechTurnId += 1;
        rt.phase = "vehicle_ride";
        rt.phaseTimer = 0;
        rt.turnElapsedSec = 0;
        rt.phaseDuration = clamp(8.5 + arenaSpan * 0.28 + nextRand(rt) * 4.5, 9.5, 18.0);
      }
      break;
    }

    case "vehicle_ride": {
      const vehicle = peers.find((p) => p.id === rt.targetVehicleId && p.kind === "vehicle");
      const cat = rt.targetVehicleCategory ?? vehicle?.vehicleCategory ?? "car";
      const label = getVehicleLabelKm(cat, vehicle?.labelKm);
      const rideRadius = Math.max(0.65, vehicle?.radius ?? 0.85);
      const targetSpeed =
        (cat === "bike" ? 1.45 : cat === "moto" ? 2.15 : 2.0) * envSpeedMult;

      rt.autoActivityLabelKm = `កំពុងជិះ ${label}`;
      tgtCheer = 0.35;
      tgtBubble = rt.phaseTimer < 2.8;
      tgtBubbleText = rt.chatLineKm || `ជិះ ${label} សប្បាយណាស់!`;

      const { distToGoal } = moveWithAvoidance({
        rt,
        goalX: rt.targetX,
        goalZ: rt.targetZ,
        speed: targetSpeed,
        ownRadius: rideRadius,
        obstacles,
        dt,
        bounds: gridZone
          ? bounds
          : {
              minX: bounds.minX + 0.5,
              maxX: bounds.maxX - 0.5,
              minZ: bounds.minZ + 0.5,
              maxZ: bounds.maxZ - 0.5,
            },
        gridZone,
      });
      rt.rideSpeed = rt.moveSpeed;
      rt.rideTraveledAccum += rt.moveSpeed * dt;

      if (distToGoal < 0.85) {
        const nextSpot = chooseRandomStrollSpot(rt, bounds, obstacles, rideRadius, gridZone);
        rt.targetX = nextSpot.x;
        rt.targetZ = nextSpot.z;
      }

      // Tired or ride finished -> dismount smoothly beside vehicle and rest / buy food / watch animals!
      if (rt.energy <= 30 || rt.phaseTimer >= rt.phaseDuration) {
        const dismountYaw = rt.yaw + Math.PI * 0.5;
        const sideOffset = rideRadius + 0.45;
        const dismountPt = clampPointToRoamArea(
          rt.x + Math.sin(dismountYaw) * sideOffset,
          rt.z + Math.cos(dismountYaw) * sideOffset,
          bounds,
          0.4,
          0.35,
          gridZone
        );
        rt.x = dismountPt.x;
        rt.z = dismountPt.z;
        rt.moveSpeed = 0;
        rt.rideSpeed = 0;
        rt.targetVehicleId = null;
        rt.targetVehicleCategory = null;
        rt.vehicleStage = null;
        rt.justDismountedTired = true;
        rt.cooldownSec = 3.5;

        const wildlife = peers.filter((p) => p.kind === "wildlife");
        const nextRoll = nextRand(rt);
        if (rt.energy < 34) {
          if (shops.length > 0 && nextRoll < 0.48) {
            beginShopTrip(rt, shops, bounds);
            rt.chatLineKm = pickFrom(rt, SOCIAL_RIDE_TIRED_SHOP_LINES_KM);
          } else if (rt.energy < 24 && beginHouseSleepTrip(rt, houses)) {
            rt.chatLineKm = pickFrom(rt, SOCIAL_RIDE_TIRED_REST_LINES_KM);
          } else {
            rt.soloActivity = nextRoll < 0.6 ? "sit" : "rest";
            rt.currentEmotion = "exhausted_tired";
            rt.autoActivityLabelKm = "ហត់ ចុះសម្រាក់";
            rt.chatLineKm = pickFrom(rt, SOCIAL_RIDE_TIRED_REST_LINES_KM);
            rt.phase = "solo_activity";
            rt.phaseTimer = 0;
            rt.phaseDuration = 3.8 + nextRand(rt) * 1.6;
          }
        } else if (wildlife.length > 0 && nextRoll < 0.45) {
          beginWatchAnimalTrip(rt, wildlife, bounds, gridZone);
          rt.chatLineKm = pickFrom(rt, SOCIAL_RIDE_WATCH_ANIMAL_LINES_KM);
        } else if (shops.length > 0 && nextRoll < 0.8) {
          beginShopTrip(rt, shops, bounds);
          rt.chatLineKm = pickFrom(rt, SOCIAL_RIDE_TIRED_SHOP_LINES_KM);
        } else {
          rt.soloActivity = "rest";
          rt.currentEmotion = "calm_peaceful";
          rt.autoActivityLabelKm = "ចុះសម្រាក់";
          rt.chatLineKm = pickFrom(rt, SOCIAL_RIDE_TIRED_REST_LINES_KM);
          rt.phase = "solo_activity";
          rt.phaseTimer = 0;
          rt.phaseDuration = 3.4 + nextRand(rt) * 1.4;
        }
      }
      break;
    }

    case "farewell_stroll": {
      const isSpontaneousRoam = !rt.chatLineKm && rt.intentLabelKm === "ដើរលេងជុំវិញទីធ្លា";
      const farewellLine = rt.chatLineKm || "លាហើយណា!";
      const farewellGate =
        !isSpontaneousRoam && rt.isTurnSpeaker && voiceSync?.enabled
          ? evaluateVoiceTurnGate({
              rt,
              voiceSync,
              spokenTextKm: farewellLine,
              dt,
              fallbackDurationSec: 1.15,
            })
          : { shouldEnd: rt.phaseTimer >= 1.15, isBuffering: false, isActivelyPlaying: false };
      if (!isSpontaneousRoam && !farewellGate.shouldEnd) {
        // Brief friendly wave goodbye before walking off (only speak bubble if floor is free)
        rt.moveSpeed = dampTo(rt.moveSpeed, 0, 9, dt);
        tgtWave = 1;
        if (tryClaimSocialSpeakingFloor(rt, allRuntimes)) {
          rt.turnElapsedSec += dt;
          tgtTalk = farewellGate.isBuffering ? 0.08 : 0.35 + 0.25 * Math.sin(rt.turnElapsedSec * 7.5);
          tgtBubble = true;
          tgtBubbleText = farewellLine;
        } else {
          tgtTalk = 0;
          tgtBubble = false;
          tgtBubbleText = "";
        }
      } else {
        if (rt.isTurnSpeaker) releaseSocialSpeakingFloor(rt, allRuntimes);
        rt.voiceDoneBeatSec = 0;
        const { distToGoal } = moveWithAvoidance({
          rt,
          goalX: rt.targetX,
          goalZ: rt.targetZ,
          speed: 0.78 * envSpeedMult,
          ownRadius,
          obstacles,
          dt,
          bounds,
          gridZone,
        });
        if (distToGoal < 0.25 || rt.phaseTimer >= rt.phaseDuration) {
          rt.phase = "idle_look";
          rt.phaseTimer = 0;
          rt.phaseDuration = 0.9 + nextRand(rt) * 1.4;
        }
      }
      break;
    }
  }

  // Enforce global single-speaker floor for ambient solo activities & water reactions
  if (tgtBubble && rt.phase === "solo_activity") {
    if (!tryClaimSocialSpeakingFloor(rt, allRuntimes)) {
      tgtBubble = false;
      tgtBubbleText = "";
      tgtTalk = 0;
    } else {
      rt.turnElapsedSec += dt;
    }
  }

  // Playful brief water awareness reaction when stepping into water outside a conversation (only if floor is completely free)
  if (
    !tgtBubble &&
    terrainKind === "water" &&
    rt.waterReactTimer > 0 &&
    !findActiveSocialSpeaker(allRuntimes) &&
    !resolveNextSocialSpeakerId(allRuntimes) &&
    (rt.phase === "idle_look" || rt.phase === "solo_activity" || rt.phase === "farewell_stroll")
  ) {
    tgtBubble = true;
    tgtBubbleText = params.terrainLabelKm
      ? `${params.terrainLabelKm}!`
      : SOCIAL_WATER_REACT_LINES_KM[Math.floor(rt.seed * SOCIAL_WATER_REACT_LINES_KM.length) % SOCIAL_WATER_REACT_LINES_KM.length];
  }

  // Rule 2 (Pre-contact Lock): raise hand readiness just before taking a speaking turn or admiring a vehicle/animal
  if (promptRulesEnabled) {
    if (rt.phase === "chat_listen" && rt.phaseTimer > Math.max(0.35, rt.phaseDuration - 0.5)) {
      const replyRamp = clamp((rt.phaseTimer - (rt.phaseDuration - 0.5)) / 0.5, 0, 1);
      tgtPreContact = Math.max(tgtPreContact, replyRamp * 0.82);
      tgtBreathIn = Math.max(tgtBreathIn, replyRamp * 0.85);
    } else if (rt.phase === "solo_activity" && rt.soloActivity === "admire_car") {
      const dCar = Math.hypot(rt.targetX - rt.x, rt.targetZ - rt.z);
      if (dCar < 1.0 && dCar > 0.2) {
        tgtPreContact = Math.max(tgtPreContact, clamp((1.0 - dCar) / 0.75, 0, 1) * 0.7);
      }
    }

    // Rule 1 (Single Urge): keep only one dominant hand/body urge active so gestures never scatter
    if (rt.phase === "greet") {
      if (tgtSampeah > 0.2) {
        tgtWave = 0;
        tgtCheer = 0;
        tgtThink = 0;
        tgtStretch = 0;
        tgtTalk = Math.min(tgtTalk, 0.35);
      } else if (tgtBow > 0.2) {
        tgtWave = 0;
        tgtCheer = 0;
        tgtStretch = 0;
      } else if (tgtWave > 0.2) {
        tgtSampeah = 0;
        tgtCheer = 0;
        tgtThink = 0;
      }
    } else if (rt.phase === "chat_speak") {
      tgtWave = 0;
      tgtCheer = 0;
      tgtStretch = 0;
      tgtThink = 0;
    } else if (rt.phase === "chat_listen") {
      tgtWave = 0;
      tgtSampeah = 0;
      tgtBow = 0;
      tgtCheer = 0;
      tgtStretch = 0;
      tgtTalk = 0;
    } else if (rt.phase === "farewell_stroll") {
      tgtSampeah = 0;
      tgtThink = 0;
      tgtCheer = 0;
    }

    const directive = resolveCharacterPromptDirective({
      id: rt.id,
      characterId: "",
      nameKm: "",
      phase: rt.phase,
      currentEmotion: rt.currentEmotion,
      partnerId: rt.partnerId,
      soloActivity: rt.soloActivity,
      greetStyle: rt.greetStyle,
      paceMode: rt.paceMode,
      breathInAmount: tgtBreathIn,
      preContactAmount: tgtPreContact,
      avoidingObstacleLabelKm: rt.avoidingObstacleLabelKm,
      terrainKind,
      terrainLabelKm: params.terrainLabelKm,
      waterReactTimer: rt.waterReactTimer,
    });
    rt.activeUrgeEn = directive.singleUrgeEn;
    const microCueState = resolveDialogueMicroCuesForPhase(
      rt.dialogueMicroBrain,
      rt.phase,
      rt.isTurnSpeaker || rt.phase === "chat_speak"
    );
    if (microCueState) {
      rt.activeDialogueAction = microCueState.dialogueAction;
      rt.activeMicroCues = microCueState.microCues;
    }
  }

  // Smoothly blend expressive gesture weights so nothing ever snaps
  rt.talkAmount = dampTo(rt.talkAmount, tgtTalk, 11, dt);
  rt.listenNod = dampTo(rt.listenNod, tgtNod, 9, dt);
  rt.waveAmount = dampTo(rt.waveAmount, tgtWave, 9, dt);
  rt.bowAmount = dampTo(rt.bowAmount, tgtBow, 8, dt);
  rt.sampeahAmount = dampTo(rt.sampeahAmount, tgtSampeah, 8, dt);
  rt.thinkAmount = dampTo(rt.thinkAmount, tgtThink, 7, dt);
  rt.stretchAmount = dampTo(rt.stretchAmount, tgtStretch, 6, dt);
  rt.cheerAmount = dampTo(rt.cheerAmount, tgtCheer, 8, dt);
  rt.lookYawOffset = dampTo(rt.lookYawOffset, tgtLookYaw, 6, dt);
  rt.lookPitchOffset = dampTo(rt.lookPitchOffset, tgtLookPitch, 6, dt);
  rt.breathInAmount = dampTo(rt.breathInAmount, tgtBreathIn, 12, dt);
  rt.preContactAmount = dampTo(rt.preContactAmount, tgtPreContact, 10, dt);
  rt.microNodAmount = dampTo(rt.microNodAmount, tgtMicroNod, 10, dt);
  rt.glanceAwayAmount = dampTo(rt.glanceAwayAmount, tgtGlanceAway, 7, dt);
  rt.sitAmount = dampTo(rt.sitAmount, tgtSit, 6.5, dt);
  rt.sleepAmount = dampTo(rt.sleepAmount, tgtSleep, 5.5, dt);
  rt.cryAmount = dampTo(rt.cryAmount, tgtCry, 8, dt);
  rt.sadAmount = dampTo(rt.sadAmount, tgtSad, 6.5, dt);
  rt.tiredAmount = dampTo(rt.tiredAmount, tgtTired, 6.5, dt);
  rt.restAmount = dampTo(rt.restAmount, tgtRest, 6.5, dt);
  rt.argueAmount = dampTo(rt.argueAmount, tgtArgue, 9.5, dt);
  rt.shopAmount = dampTo(rt.shopAmount, tgtShop, 8, dt);
  rt.shopSellAmount = dampTo(rt.shopSellAmount, tgtShopSell, 8, dt);
  rt.fruitPickAmount = dampTo(rt.fruitPickAmount, tgtFruitPick, 9.5, dt);
  rt.fruitEatAmount = dampTo(rt.fruitEatAmount, tgtFruitEat, 9.0, dt);
  rt.fruitLowPickAmount = dampTo(rt.fruitLowPickAmount, tgtFruitLowPick, 8.5, dt);
  rt.meatPickAmount = dampTo(rt.meatPickAmount, tgtMeatPick, 9.5, dt);
  rt.meatCookAmount = dampTo(rt.meatCookAmount, tgtMeatCook, 9.0, dt);
  rt.meatEatAmount = dampTo(rt.meatEatAmount, tgtMeatEat, 9.0, dt);
  rt.diningEatAmount = dampTo(rt.diningEatAmount, tgtDiningEat, 9.0, dt);
  rt.diningDrinkAmount = dampTo(rt.diningDrinkAmount, tgtDiningDrink, 9.0, dt);
  rt.bubbleVisible = tgtBubble;
  rt.bubbleTextKm = tgtBubbleText;
}
