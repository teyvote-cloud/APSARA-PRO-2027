import {
  DOLL_CHARACTER_CATALOG,
  DOLL_CHARACTER_IDS,
  type DollCharacterId,
} from "./roamingDollState.ts";
import {
  STORY3D_VEHICLE_CATALOG,
  STORY3D_VEHICLE_IDS,
  isStory3DVehicleCharacterId,
  type Story3DVehicleCharacterId,
} from "./story3dVehicles.ts";

export type Story3DWildlifeCharacterId =
  | "wildlife_deer"
  | "wildlife_elephant"
  | "wildlife_eagle"
  | "wildlife_tiger_cub"
  | "wildlife_monkey"
  | "wildlife_tiger"
  | "wildlife_crocodile"
  | "wildlife_muntjac"
  | "wildlife_rabbit"
  | "wildlife_wolf"
  | "wildlife_bear"
  | "wildlife_owl"
  | "wildlife_snake"
  | "wildlife_bird_family"
  | "wildlife_elephant_family"
  | "wildlife_khmer_kite_boy"
  | "wildlife_khmer_girl_sampeah"
  | "wildlife_grandma_child"
  | "wildlife_youth_rain"
  | "wildlife_child_rain";

export type Story3DCharacterId =
  | DollCharacterId
  | Story3DWildlifeCharacterId
  | Story3DVehicleCharacterId;

export const STORY3D_WILDLIFE_IDS: readonly Story3DWildlifeCharacterId[] = [
  "wildlife_deer",
  "wildlife_elephant",
  "wildlife_eagle",
  "wildlife_tiger_cub",
  "wildlife_monkey",
  "wildlife_tiger",
  "wildlife_crocodile",
  "wildlife_muntjac",
  "wildlife_rabbit",
  "wildlife_wolf",
  "wildlife_bear",
  "wildlife_owl",
  "wildlife_snake",
  "wildlife_bird_family",
  "wildlife_elephant_family",
  "wildlife_khmer_kite_boy",
  "wildlife_khmer_girl_sampeah",
  "wildlife_grandma_child",
  "wildlife_youth_rain",
  "wildlife_child_rain",
] as const;

export const STORY3D_CHARACTER_IDS: readonly Story3DCharacterId[] = [
  ...DOLL_CHARACTER_IDS,
  ...STORY3D_WILDLIFE_IDS,
  ...STORY3D_VEHICLE_IDS,
] as const;

export interface Story3DWildlifeMeta {
  id: Story3DWildlifeCharacterId;
  group: "wildlife";
  nameKm: string;
  descKm: string;
  accentColor: string;
  defaultScale: number;
  baseWorldScale: number;
  /** Default shoreline offset distance (in local units) when walking forward */
  drinkReachZ: number;
  /** Default action when added or switched into Story 3D Studio */
  defaultAction: "walk_drink" | "soar_glide" | "play_fight" | "stalk_hunt" | "alert_flee" | "solo_roam_sit" | "slow_turn_glow" | "nurture_care" | "kite_run" | "sampeah_rest" | "hug_knees_rain";
  promptSubjectEn: string;
  promptActionEn: string;
}

export const STORY3D_WILDLIFE_CATALOG: Record<
  Story3DWildlifeCharacterId,
  Story3DWildlifeMeta
> = {
  wildlife_deer: {
    id: "wildlife_deer",
    group: "wildlife",
    nameKm: "ក្តាន់ 3D",
    descKm: "Pixar 3D · ដើរយឺតៗ ឱនផឹកទឹក",
    accentColor: "#d99b52",
    defaultScale: 1.0,
    baseWorldScale: 0.94,
    drinkReachZ: 0.96,
    defaultAction: "walk_drink",
    promptSubjectEn:
      "Pixar-style 3D animated spotted young deer stag with soft warm fawn coat, cream belly, delicate branching antlers, and big glossy expressive eyes",
    promptActionEn:
      "walking slowly to the misty shoreline, dipping head gracefully to sip calm water with gentle ripples, then lifting head slowly while breathing calmly",
  },
  wildlife_elephant: {
    id: "wildlife_elephant",
    group: "wildlife",
    nameKm: "ដំរី 3D",
    descKm: "Pixar 3D · ដើរយឺតៗ លូកប្រមោយផឹកទឹក",
    accentColor: "#94a3b8",
    defaultScale: 1.04,
    baseWorldScale: 1.04,
    drinkReachZ: 1.18,
    defaultAction: "walk_drink",
    promptSubjectEn:
      "Pixar-style 3D animated gentle Asian elephant with soft slate-taupe rounded body, warm pink-lined floppy ears, curved ivory tusks, flexible articulated trunk, and big soulful glossy eyes",
    promptActionEn:
      "walking slowly with weighty gentle strides to the lake edge, lowering and uncurling its trunk to drink calm water with soft ripples, then raising its trunk while breathing peacefully",
  },
  wildlife_eagle: {
    id: "wildlife_eagle",
    group: "wildlife",
    nameKm: "ឥន្ទ្រី 3D",
    descKm: "Pixar 3D · ត្រដាងស្លាបហោះសំកាំង",
    accentColor: "#f59e0b",
    defaultScale: 1.0,
    baseWorldScale: 1.0,
    drinkReachZ: 0,
    defaultAction: "soar_glide",
    promptSubjectEn:
      "Pixar-style 3D animated majestic bald eagle with rich dark chocolate plumage, crisp snowy-white feathered head and tail fan, bold curved golden beak, expressive amber eyes, and huge articulated outstretched feathered wings",
    promptActionEn:
      "spreading its wide layered wings gracefully, performing slow powerful wingbeats, then soaring and gliding smoothly in gentle banked turns through golden morning air",
  },
  wildlife_tiger_cub: {
    id: "wildlife_tiger_cub",
    group: "wildlife",
    nameKm: "កូនខ្លា 3D",
    descKm: "Pixar 3D · លោតក្រាបលេងប្រឡែង",
    accentColor: "#f97316",
    defaultScale: 1.0,
    baseWorldScale: 0.92,
    drinkReachZ: 0,
    defaultAction: "play_fight",
    promptSubjectEn:
      "adorable Pixar-style 3D animated baby tiger cub with fluffy golden-orange coat, dark espresso tabby stripes, cream chest and belly, oversized cute paws with pink toe beans, big glossy emerald-amber eyes, pink nose, and bouncy striped tail",
    promptActionEn:
      "crouching in a playful play-bow with wiggling tail, bouncing and pouncing playfully forward with front paws batting the air, dodging sideways joyfully with tilted head",
  },
  wildlife_monkey: {
    id: "wildlife_monkey",
    group: "wildlife",
    nameKm: "កូនស្វា 3D",
    descKm: "Pixar 3D · លោតគ្រវីដៃលេងប្រឡែង",
    accentColor: "#b45309",
    defaultScale: 1.0,
    baseWorldScale: 0.92,
    drinkReachZ: 0,
    defaultAction: "play_fight",
    promptSubjectEn:
      "adorable Pixar-style 3D animated playful baby monkey with warm cinnamon-brown plush fur, soft peach heart-shaped face mask, big round peach-lined ears, fluffy forehead tuft, expressive glossy chestnut eyes, and long curled tail",
    promptActionEn:
      "leaping playfully back and forth, waving arms cheerfully overhead, laughing and tilting head while swinging its curled tail excitedly in a joyful game",
  },
  wildlife_tiger: {
    id: "wildlife_tiger",
    group: "wildlife",
    nameKm: "ខ្លាធំ 3D",
    descKm: "Pixar 3D · ក្រាបបរបាញ់ សម្លឹងមុខច្បាស់",
    accentColor: "#ea580c",
    defaultScale: 1.04,
    baseWorldScale: 1.0,
    drinkReachZ: 0.92,
    defaultAction: "stalk_hunt",
    promptSubjectEn:
      "majestic Pixar-style 3D animated adult Bengal tiger with muscular golden-amber coat, bold dark espresso stripes, fluffy white cheek ruffs and chest, fierce furrowed brows over intense glowing amber vertical-slit eyes, sharp ivory fangs, white ear spots, heavy paws, and long black-tipped tail",
    promptActionEn:
      "crouching low in a tense stalking ambush posture, locking an intense piercing forward gaze directly at camera, creeping silently forward with coiled muscles, baring slight fangs with a lashing tail before a sharp lunge snap",
  },
  wildlife_crocodile: {
    id: "wildlife_crocodile",
    group: "wildlife",
    nameKm: "ក្រពើ 3D",
    descKm: "Pixar 3D · លបវារបរបាញ់ & ភ្នែកមុត",
    accentColor: "#15803d",
    defaultScale: 1.06,
    baseWorldScale: 1.02,
    drinkReachZ: 1.08,
    defaultAction: "stalk_hunt",
    promptSubjectEn:
      "stylized Pixar-style 3D animated ambush crocodile with textured mossy-olive armored scales, raised dorsal osteoderm scute ridges, cream-ochre belly plates, hooded golden vertical-slit predator eyes staring intensely ahead, broad beveled snout with interlocking pearly ivory teeth, clawed splayed legs, and sinuous paddle tail",
    promptActionEn:
      "lying ultra-low in a tense shallow-water ambush crouch, staring relentlessly straight forward with narrowed golden eyes, gliding silently with rippling water wake and undulating paddle tail, parting jaws briefly to show ivory teeth before a sudden jaw snap",
  },
  wildlife_muntjac: {
    id: "wildlife_muntjac",
    group: "wildlife",
    nameKm: "ឈ្លូស 3D",
    descKm: "Pixar 3D · ផ្ទៀងត្រចៀក ភ្ញាក់ & រត់គេច",
    accentColor: "#c2410c",
    defaultScale: 0.98,
    baseWorldScale: 0.92,
    drinkReachZ: 0.72,
    defaultAction: "alert_flee",
    promptSubjectEn:
      "expressive Pixar-style 3D animated forest barking deer muntjac with rich russet-chestnut coat, cream belly, distinctive dark V-shaped forehead markings, small curved dark antlers, big glossy alert eyes, large independently swiveling ears, and short white-underside alarm tail",
    promptActionEn:
      "freezing alert while perking and swiveling both ears left and right to listen for danger, startling with a quick hop and popping its white tail up, then bounding swiftly away in a graceful forest escape gallop before glancing cautiously back",
  },
  wildlife_rabbit: {
    id: "wildlife_rabbit",
    group: "wildlife",
    nameKm: "ទន្សាយព្រៃ 3D",
    descKm: "Pixar 3D · ផ្ទៀងត្រចៀកវែង លោតរត់គេច",
    accentColor: "#d6a46c",
    defaultScale: 0.98,
    baseWorldScale: 0.92,
    drinkReachZ: 0,
    defaultAction: "alert_flee",
    promptSubjectEn:
      "adorable Pixar-style 3D animated wild forest rabbit hare with soft speckled golden-cinnamon agouti fur, cream chest and belly, ultra-long pink-lined velvety ears, twitching pink button nose, big bright glossy dark eyes, powerful hind feet, and fluffy white cotton-puff tail",
    promptActionEn:
      "perking its long ears bolt upright and twitching its nose while listening intently, startling into a nimble turn, then sprinting away in energetic high-arcing bunny hops with long ears streamed flat backward before stopping to glance back over its shoulder",
  },
  wildlife_wolf: {
    id: "wildlife_wolf",
    group: "wildlife",
    nameKm: "ឆ្កែចចក 3D",
    descKm: "Pixar 3D · ដើរស្ងាត់ៗ & អង្គុយតែម្នាក់ឯង",
    accentColor: "#64748b",
    defaultScale: 1.0,
    baseWorldScale: 0.96,
    drinkReachZ: 0.85,
    defaultAction: "solo_roam_sit",
    promptSubjectEn:
      "expressive Pixar-style 3D animated lone grey wolf with sleek silver-slate coat, thick fluffy cream chest ruff, angular lupine face with pointed ears, bright thoughtful amber-gold eyes, dark glossy nose, and long bushy silver-tipped tail",
    promptActionEn:
      "walking calmly and alone with steady graceful strides, pausing to fold its hind legs and sit tall in quiet solitude, slowly lifting its muzzle in a gentle contemplative breath while scanning the quiet horizon before standing to walk again",
  },
  wildlife_bear: {
    id: "wildlife_bear",
    group: "wildlife",
    nameKm: "ខ្លាឃ្មុំ 3D",
    descKm: "Pixar 3D · ដើរយឺតៗ & អង្គុយសម្រាកតែម្នាក់ឯង",
    accentColor: "#78350f",
    defaultScale: 1.05,
    baseWorldScale: 1.02,
    drinkReachZ: 0.9,
    defaultAction: "solo_roam_sit",
    promptSubjectEn:
      "lovable Pixar-style 3D animated solitary brown grizzly bear with plush cocoa-chestnut fur, warm honey-tan muzzle, big round ears, chunky dark button nose, soulful expressive dark eyes, broad cozy belly, and thick clawed paws",
    promptActionEn:
      "lumbering calmly alone with gentle heavy swaying strides, easing down onto its round haunches to sit comfortably in quiet solitude, tilting its head peacefully while breathing deeply and lightly shifting one paw before rising slowly to stroll onward",
  },
  wildlife_owl: {
    id: "wildlife_owl",
    group: "wildlife",
    nameKm: "ទីទុយ 3D",
    descKm: "Pixar 3D · ងាកក្បាលយឺតៗ & ភ្នែកមាសភ្លឺ",
    accentColor: "#eab308",
    defaultScale: 1.0,
    baseWorldScale: 0.96,
    drinkReachZ: 0,
    defaultAction: "slow_turn_glow",
    promptSubjectEn:
      "expressive Pixar-style 3D animated wise great horned owl perched on a mossy wooden stump, scalloped espresso-and-cream breast plumage, heart-shaped facial disc, tall feathered ear tufts, curved glossy beak, and huge luminous glowing amber-gold eyes with soft radiant catchlight halos",
    promptActionEn:
      "perching motionless while slowly swiveling its round head smoothly left and right in an eerie graceful arc, tilting curiously as its large golden eyes glow brightly in the dim moonlight before locking gaze directly forward",
  },
  wildlife_snake: {
    id: "wildlife_snake",
    group: "wildlife",
    nameKm: "ពស់ 3D",
    descKm: "Pixar 3D · ងាកក្បាលយឺតៗ & ភ្នែកបៃតងភ្លឺ",
    accentColor: "#22c55e",
    defaultScale: 1.0,
    baseWorldScale: 0.98,
    drinkReachZ: 0,
    defaultAction: "slow_turn_glow",
    promptSubjectEn:
      "sleek Pixar-style 3D animated coiled emerald-jade forest serpent cobra with pearlescent diamond-patterned scales, cream-gold ventral belly plates, subtly flared neck hood, beveled triangular head, delicate flickering forked crimson tongue, and glowing chartreuse-green vertical-slit eyes radiating soft light",
    promptActionEn:
      "coiled smoothly on the forest floor with its upper body rising in a gentle hypnotic S-curve sway, slowly turning its head left and right while glowing emerald eyes shine vividly through the night mist and its forked tongue flickers subtly",
  },
  wildlife_bird_family: {
    id: "wildlife_bird_family",
    group: "wildlife",
    nameKm: "មេបក្សី & កូន 3D",
    descKm: "Pixar 3D · មេបក្សីបញ្ចុកចំណីកូនក្នុងសំបុក",
    accentColor: "#38bdf8",
    defaultScale: 1.02,
    baseWorldScale: 0.98,
    drinkReachZ: 0,
    defaultAction: "nurture_care",
    promptSubjectEn:
      "heartwarming Pixar-style 3D animated mother robin songbird with slate-blue feathered wings, warm honey-peach chest, glossy expressive eyes, perched on the edge of a woven twig nest holding two adorable fluffy cream-down baby chicks",
    promptActionEn:
      "leaning tenderly down with a glossy red berry held in her golden beak, gently feeding her eagerly stretching open-beaked baby chicks with soft wing flutters and loving eye blinks before settling proudly beside the nest",
  },
  wildlife_elephant_family: {
    id: "wildlife_elephant_family",
    group: "wildlife",
    nameKm: "មេដំរី & កូន 3D",
    descKm: "Pixar 3D · មេដំរីយកប្រមោយអង្អែលកូន",
    accentColor: "#8b9bb4",
    defaultScale: 1.04,
    baseWorldScale: 1.02,
    drinkReachZ: 0,
    defaultAction: "nurture_care",
    promptSubjectEn:
      "heartwarming Pixar-style 3D animated gentle mother Asian elephant with warm slate-taupe body, curved ivory tusks, and soft pink-lined floppy ears standing tenderly beside her adorable chubby baby elephant calf",
    promptActionEn:
      "lowering and extending her flexible articulated trunk softly forward to stroke and caress her baby calf's forehead and cheek in soothing sweeps while the calf closes its eyes in blissful comfort and leans affectionately against her",
  },
  wildlife_khmer_kite_boy: {
    id: "wildlife_khmer_kite_boy",
    group: "wildlife",
    nameKm: "ក្មេងក្រមារត់ខ្លែង 3D",
    descKm: "Pixar 3D · ពាក់ក្រមាខ្មែរ រត់លេងខ្លែងញញឹមរីករាយ",
    accentColor: "#ef4444",
    defaultScale: 1.0,
    baseWorldScale: 0.98,
    drinkReachZ: 0,
    defaultAction: "kite_run",
    promptSubjectEn:
      "joyful Pixar-style 3D animated Cambodian village boy wearing a crisp cream cotton shirt, navy shorts, and an iconic red-and-white checkered Khmer krama scarf fluttering in the breeze, huge radiant beaming smile, rosy cheeks, glossy expressive eyes, holding a wooden spool connected to a soaring colorful traditional Cambodian diamond kite with long streaming ribbon tails",
    promptActionEn:
      "running happily across the sunny meadow while glancing up laughing toward his rising diamond kite, joyfully tugging the spool string to send the kite soaring higher with fluttering krama ends and rippling colorful streamers",
  },
  wildlife_khmer_girl_sampeah: {
    id: "wildlife_khmer_girl_sampeah",
    group: "wildlife",
    nameKm: "ក្មេងស្រីខ្មែរសំពះ 3D",
    descKm: "Pixar 3D · អង្គុយបត់ជើង សំពះគួរសម & សម្រាក",
    accentColor: "#ec4899",
    defaultScale: 1.0,
    baseWorldScale: 0.98,
    drinkReachZ: 0,
    defaultAction: "sampeah_rest",
    promptSubjectEn:
      "graceful Pixar-style 3D animated young Cambodian girl seated respectfully on a woven reed mat, wearing a soft coral-rose silk blouse, golden-trimmed violet sampot phamuong wrap skirt with neatly folded legs, glossy dark hair bun adorned with a golden jasmine blossom hairpin, rosy cheeks, warm gentle smile, and big expressive eyes",
    promptActionEn:
      "sitting serenely while breathing calmly, gracefully lifting both hands with palms pressed together in a traditional Khmer sampeah greeting, bowing softly forward with peaceful blinking eyes, then lowering hands gently to rest on her lap",
  },
  wildlife_grandma_child: {
    id: "wildlife_grandma_child",
    group: "wildlife",
    nameKm: "យាយ & ចៅ អង្គុយសំពះ 3D",
    descKm: "Pixar 3D · លោកយាយ & ចៅ សំពះផ្តល់ពរ & សម្រាក",
    accentColor: "#d97706",
    defaultScale: 1.02,
    baseWorldScale: 1.0,
    drinkReachZ: 0,
    defaultAction: "sampeah_rest",
    promptSubjectEn:
      "heartwarming Pixar-style 3D animated Cambodian grandmother and young grandchild sitting together on a traditional woven straw mat—grandma with silver hair bun and jasmine flower wearing an ivory cotton blouse, silk shawl, and indigo sampot; smiling child wearing a saffron-gold shirt and red-and-white krama collar",
    promptActionEn:
      "sitting peacefully side by side, the grandchild respectfully raising both palms in a Khmer sampeah bow while grandmother beams warmly, nods gently, and responds with a loving blessing sampeah before both relax calmly together",
  },
  wildlife_youth_rain: {
    id: "wildlife_youth_rain",
    group: "wildlife",
    nameKm: "យុវជនអង្គុយមើលភ្លៀង 3D",
    descKm: "Pixar 3D · អង្គុយអោបជង្គង់ & មើលភ្លៀងធ្លាក់",
    accentColor: "#38bdf8",
    defaultScale: 1.0,
    baseWorldScale: 1.0,
    drinkReachZ: 0,
    defaultAction: "hug_knees_rain",
    promptSubjectEn:
      "poetic Pixar-style 3D animated Cambodian young man sitting on a weathered wooden stoop beside a reflective rippling rain puddle, wearing a slate-blue shirt, dark trousers, soft scarf accent, tousled glossy dark hair, and soulful contemplative eyes",
    promptActionEn:
      "sitting quietly hugging both bent knees close to his chest while silver rain streaks fall gently around him, slowly lifting his gaze upward to watch the falling rain, breathing deeply in nostalgic reflection before resting his chin back near his knees",
  },
  wildlife_child_rain: {
    id: "wildlife_child_rain",
    group: "wildlife",
    nameKm: "កុមារអង្គុយអោបជង្គង់ 3D",
    descKm: "Pixar 3D · អោបជង្គង់មើលភ្លៀង & ទូកក្រដាស",
    accentColor: "#f59e0b",
    defaultScale: 0.98,
    baseWorldScale: 0.96,
    drinkReachZ: 0,
    defaultAction: "hug_knees_rain",
    promptSubjectEn:
      "adorable wistful Pixar-style 3D animated young Cambodian child sitting on a mossy stone step beside a glowing wet rain puddle with a tiny floating yellow paper boat, wearing a cozy mustard-amber sweater, navy shorts, rosy cheeks, and big wonder-filled glossy eyes",
    promptActionEn:
      "cuddled tightly hugging both bent knees close while gentle rain streaks drift down creating expanding puddle ripples, tilting head upward in quiet wonder at the falling rain before resting chin softly on knees",
  },
};

export interface Story3DCharacterMeta {
  id: Story3DCharacterId;
  nameKm: string;
  descKm: string;
  accentColor: string;
  isWildlife: boolean;
}

export function isStory3DWildlifeCharacterId(
  id: string
): id is Story3DWildlifeCharacterId {
  return (
    id === "wildlife_deer" ||
    id === "wildlife_elephant" ||
    id === "wildlife_eagle" ||
    id === "wildlife_tiger_cub" ||
    id === "wildlife_monkey" ||
    id === "wildlife_tiger" ||
    id === "wildlife_crocodile" ||
    id === "wildlife_muntjac" ||
    id === "wildlife_rabbit" ||
    id === "wildlife_wolf" ||
    id === "wildlife_bear" ||
    id === "wildlife_owl" ||
    id === "wildlife_snake" ||
    id === "wildlife_bird_family" ||
    id === "wildlife_elephant_family" ||
    id === "wildlife_khmer_kite_boy" ||
    id === "wildlife_khmer_girl_sampeah" ||
    id === "wildlife_grandma_child" ||
    id === "wildlife_youth_rain" ||
    id === "wildlife_child_rain"
  );
}

export function isValidStory3DCharacterId(
  id: string
): id is Story3DCharacterId {
  return (
    id in DOLL_CHARACTER_CATALOG ||
    isStory3DWildlifeCharacterId(id) ||
    isStory3DVehicleCharacterId(id)
  );
}

export function getStory3DCharacterMeta(
  id: Story3DCharacterId
): Story3DCharacterMeta {
  if (isStory3DVehicleCharacterId(id)) {
    const v = STORY3D_VEHICLE_CATALOG[id];
    return {
      id: v.id,
      nameKm: v.nameKm,
      descKm: v.descKm,
      accentColor: v.accentColor,
      isWildlife: false,
    };
  }
  if (isStory3DWildlifeCharacterId(id)) {
    const w = STORY3D_WILDLIFE_CATALOG[id];
    return {
      id: w.id,
      nameKm: w.nameKm,
      descKm: w.descKm,
      accentColor: w.accentColor,
      isWildlife: true,
    };
  }
  const d = DOLL_CHARACTER_CATALOG[id];
  return {
    id: d.id,
    nameKm: d.nameKm,
    descKm: d.descKm,
    accentColor: d.accentColor,
    isWildlife: false,
  };
}

export type WildlifeDrinkPhase =
  | "approach"
  | "dip"
  | "drink"
  | "raise_breathe";

export type WildlifeFlightPhase = "wingbeat" | "soar_glide" | "bank_turn";

export type WildlifePlayPhase =
  | "crouch_bow"
  | "pounce_hop"
  | "dodge_wiggle"
  | "tumble_cheer";

export type WildlifeHuntPhase =
  | "lock_gaze"
  | "creep_stalk"
  | "coil_ready"
  | "lunge_settle";

export type WildlifeFleePhase =
  | "perk_listen"
  | "startle_turn"
  | "sprint_flee"
  | "lookback_settle";

export type WildlifeSoloPhase =
  | "solo_walk"
  | "pause_sit"
  | "seated_reflect"
  | "rise_resume";

export type WildlifeGlowTurnPhase =
  | "still_watch"
  | "slow_turn_left"
  | "slow_turn_right"
  | "lock_glow";

export type WildlifeNurturePhase =
  | "gather_look"
  | "reach_nurture"
  | "feed_caress"
  | "cuddle_settle";

export type WildlifeKitePhase =
  | "run_launch"
  | "tug_climb"
  | "soar_glide_run"
  | "turn_laugh";

export type WildlifeSampeahPhase =
  | "rest_breathe"
  | "raise_sampeah"
  | "bow_blessing"
  | "serene_rest";

export type WildlifeRainPhase =
  | "hug_still"
  | "watch_rain_up"
  | "sway_sigh"
  | "rest_chin_knees";

export type WildlifePhase =
  | WildlifeDrinkPhase
  | WildlifeFlightPhase
  | WildlifePlayPhase
  | WildlifeHuntPhase
  | WildlifeFleePhase
  | WildlifeSoloPhase
  | WildlifeGlowTurnPhase
  | WildlifeNurturePhase
  | WildlifeKitePhase
  | WildlifeSampeahPhase
  | WildlifeRainPhase;

export interface WildlifeLegPose {
  hipPitchX: number;
  kneePitchX: number;
}

export interface WildlifePose {
  phase: WildlifePhase;
  cycleProgress: number;
  /** Offset along actor's facing forward axis (local +Z) */
  forwardOffset: number;
  /** Lateral sway (local X) */
  sideOffset: number;
  /** Vertical body bounce/lowering above ground */
  bodyY: number;
  /** Body forward pitch (+ = nose down) */
  bodyPitchX: number;
  /** Gentle side roll while walking */
  bodyRollZ: number;
  /** Additional yaw (looking around gently) */
  yawOffset: number;
  /** Subtle ribcage breathing scale */
  breathScaleY: number;
  breathScaleXZ: number;
  /** Neck pitch (+ = lowered downward) */
  neckPitchX: number;
  neckYawY: number;
  /** Head pitch (+ = nose down) & turn */
  headPitchX: number;
  headYawY: number;
  headRollZ: number;
  /** 4-segment articulated trunk pitch curls for elephant (+ = curls forward/down) */
  trunkSegPitchX: [number, number, number, number];
  trunkSwayZ: number;
  /** Ear flap angles */
  earFlapL: number;
  earFlapR: number;
  /** Tail animation */
  tailSwingY: number;
  tailLiftX: number;
  /** 4 legs: front-left, front-right, back-left, back-right */
  legs: [WildlifeLegPose, WildlifeLegPose, WildlifeLegPose, WildlifeLegPose];
  /** Eye vertical scale (1 = open, ~0.08 = blink) */
  blinkScale: number;
  /** 0..1 water-drinking intensity (used to drive subtle water ripples) */
  drinkIntensity: number;
  /** Optional wing flap angles for flying wildlife (radians) */
  wingFlapL?: number;
  wingFlapR?: number;
  /** Optional outer wing whip / dihedral fold (radians) */
  wingFoldL?: number;
  wingFoldR?: number;
  /** Optional gentle horizontal wing sweep (radians) */
  wingSweepL?: number;
  wingSweepR?: number;
  /** Optional tail feather fan multiplier (0.8..1.35) */
  tailFanScale?: number;
  /** Optional ground shadow scale/alpha multiplier for flying altitude */
  shadowScale?: number;
  /** Optional arm/front-paw sideways roll for playful swatting or waving (radians) */
  armRollL?: number;
  armRollR?: number;
  /** Optional hinged lower jaw angle for snarling/hissing/snapping predators (radians) */
  jawOpen?: number;
  /** Optional furrowed brow intensity (0 = relaxed, 1 = intense focused hunt stare) */
  browIntensity?: number;
  /** Optional pupil horizontal narrowing scale for intense predator lock-on (0.5..1.1) */
  pupilScaleX?: number;
  /** Optional secondary tail tip whip/undulation (radians) */
  tailTipSwingY?: number;
  /** Optional forward/back ear tilt (negative = streamed back while sprinting, positive = perked forward listening) */
  earPitchL?: number;
  earPitchR?: number;
  /** Optional rapid nose twitch offset for sniffing alert rabbits/deer */
  noseTwitch?: number;
  /** Optional tail pop-up alarm signal (0..1) */
  alarmTailPop?: number;
  /** Optional glowing eye emissive & halo intensity (0.25..1.6) */
  eyeGlow?: number;
  /** Optional snake forked tongue extension (0..1) */
  tongueOut?: number;
  /** Optional 4-segment serpentine spine yaw sway (radians) */
  spineWaves?: [number, number, number, number];
  /** Optional subtle feather puff / wing breath shrug for owl */
  wingTuckBreath?: number;
  /** Optional baby pitch (chick stretch / calf head nod) */
  babyPitchX?: number;
  /** Optional baby yaw turn toward parent */
  babyYawY?: number;
  /** Optional baby beak gaping / happy mouth (0..1) */
  babyMouthOpen?: number;
  /** Optional baby eager bounce / flutter hop */
  babyHopY?: number;
  /** Optional baby wing flutter or ear wag (radians) */
  babyEarFlap?: number;
  /** Optional baby happy eye squint/blink scale */
  babyBlinkScale?: number;
  /** Optional mother bird berry morsel visibility (0..1) */
  morselMix?: number;
  /** Optional mother elephant trunk caress side-to-side stroke (-1..1) */
  careSway?: number;
  /** Optional kite altitude lift (world units) */
  kiteAlt?: number;
  /** Optional kite lateral wind swoop (world units) */
  kiteSwayX?: number;
  /** Optional kite bank roll angle (radians) */
  kiteRoll?: number;
  /** Optional spool-holding right arm swing (radians) */
  armSwingR?: number;
  /** Optional free left arm joyful swing (radians) */
  armSwingL?: number;
  /** Optional fluttering krama scarf wind wave (radians) */
  kramaWave?: number;
  /** Optional Khmer sampeah palm-together raise mix (0..1) */
  sampeahMix?: number;
  /** Optional respectful seated bow depth (0..1) */
  bowDepth?: number;
  /** Optional grandmother warm blessing response mix (0..1) */
  grandmaBless?: number;
  /** Optional knee-hugging arm tightness (0..1) */
  hugMix?: number;
  /** Optional upward gaze toward falling rain (0..1) */
  rainLookUp?: number;
  /** Optional continuous falling rain animation phase (0..1) */
  rainPhase?: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Pure deterministic Pose Solver for Pixar/3D quadruped wildlife (Deer & Elephant).
 * Supports seamless looping `walk_drink` cycle:
 *   0.00 - 0.34: slow peaceful diagonal-gait walk toward the shoreline
 *   0.34 - 0.46: gentle pause & lower head / uncurl trunk down to water
 *   0.46 - 0.72: calm rhythmic drinking (drives water ripple intensity)
 *   0.72 - 1.00: slowly lift head/trunk, expand chest to breathe, look around softly
 */
export function computeWildlifePoseAtTime(
  characterId: Story3DWildlifeCharacterId,
  action: string,
  localTimeSec: number,
  sceneDurationSec: number,
  seed = 0
): WildlifePose {
  const safeTime = Math.max(0, Number.isFinite(localTimeSec) ? localTimeSec : 0);
  const safeDur = Math.max(4, Number.isFinite(sceneDurationSec) ? sceneDurationSec : 10);

  if (
    characterId === "wildlife_youth_rain" ||
    characterId === "wildlife_child_rain"
  ) {
    const isChild = characterId === "wildlife_child_rain";
    const cycleDur = Math.max(7.8, Math.min(10.8, safeDur > 0 ? safeDur * 0.94 : 9.2));
    const tPhase = ((safeTime + seed * 0.37) % cycleDur) / cycleDur;
    const rainPhase = ((safeTime * 1.45 + seed * 0.23) % 1 + 1) % 1;
    const breathWave = Math.sin(safeTime * (isChild ? 1.8 : 1.45) + seed * 1.1);

    const blinkCycle = (safeTime * 0.65 + seed * 1.31) % 4.9;
    let blinkScale = 1;
    if (blinkCycle > 4.68) {
      const bt = (blinkCycle - 4.68) / 0.22;
      blinkScale = Math.max(0.08, 1 - Math.sin(bt * Math.PI) * 0.92);
    }

    let phase: WildlifeRainPhase = "hug_still";
    let hugMix = 0.88;
    let rainLookUp = 0;
    let bodyPitchX = 0.22;
    let bodyRollZ = breathWave * 0.015;
    let headPitchX = 0.24;
    let headYawY = Math.sin(safeTime * 0.6 + seed) * 0.06;
    let headRollZ = Math.sin(safeTime * 0.75 + seed) * 0.05;

    if (
      action === "hug_knees_rain" ||
      action === "sit_rest" ||
      action === "solo_roam_sit" ||
      action === "idle"
    ) {
      if (tPhase < 0.28) {
        // Phase 1: Cozy quiet knee-hug stillness watching rain puddle
        phase = "hug_still";
        const u = tPhase / 0.28;
        hugMix = 0.92 + Math.sin(u * Math.PI) * 0.06;
        rainLookUp = 0.05;
        bodyPitchX = 0.24 + breathWave * 0.015;
        headPitchX = 0.28 + Math.sin(u * Math.PI) * 0.04;
        headYawY = Math.sin(u * Math.PI) * 0.08;
        headRollZ = 0.06 + breathWave * 0.02;
      } else if (tPhase < 0.56) {
        // Phase 2: Slowly tilt head upward watching falling raindrops
        phase = "watch_rain_up";
        const u = (tPhase - 0.28) / 0.28;
        const look = smoothstep(0, 1, Math.sin(u * Math.PI));
        hugMix = lerp(0.94, 0.76, look);
        rainLookUp = look;
        bodyPitchX = lerp(0.24, 0.06, look);
        headPitchX = lerp(0.28, -0.34, look);
        headYawY = Math.sin(u * Math.PI * 1.5) * 0.16;
        headRollZ = Math.sin(u * Math.PI) * (isChild ? -0.1 : 0.08);
      } else if (tPhase < 0.8) {
        // Phase 3: Gentle nostalgic sway & calm deep sigh gazing across puddle
        phase = "sway_sigh";
        const u = (tPhase - 0.56) / 0.24;
        const sigh = Math.sin(u * Math.PI);
        hugMix = 0.82 + sigh * 0.12;
        rainLookUp = 0.28 * (1 - u);
        bodyPitchX = 0.14 + sigh * 0.08;
        bodyRollZ = Math.sin(u * Math.PI * 2) * 0.045;
        headPitchX = lerp(-0.08, 0.16, u);
        headYawY = Math.sin(u * Math.PI * 2) * 0.2;
        headRollZ = Math.sin(u * Math.PI * 2) * 0.08;
      } else {
        // Phase 4: Softly rest chin back onto knees in serene rain reflection
        phase = "rest_chin_knees";
        const u = (tPhase - 0.8) / 0.2;
        const tuck = smoothstep(0, 1, u);
        hugMix = lerp(0.86, 0.96, tuck);
        rainLookUp = 0;
        bodyPitchX = lerp(0.18, 0.26, tuck);
        headPitchX = lerp(0.16, 0.34, tuck);
        headYawY = lerp(0.06, 0, tuck);
        headRollZ = lerp(0.06, 0.09, tuck);
        blinkScale = Math.max(0.2, 1 - Math.sin(u * Math.PI) * 0.72);
      }
    } else if (action === "cheer_hop") {
      phase = "watch_rain_up";
      rainLookUp = 0.9;
      hugMix = 0.55;
      headPitchX = -0.28;
      bodyPitchX = 0.04;
    } else if (action === "turn_away") {
      phase = "sway_sigh";
      headYawY = 0.68;
      hugMix = 0.88;
    } else {
      phase = "hug_still";
      hugMix = 0.86;
      headYawY = Math.sin(safeTime * 0.8 + seed) * 0.14;
      rainLookUp = 0.2 + Math.sin(safeTime * 0.6) * 0.15;
    }

    const idleLeg: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    return {
      phase,
      cycleProgress: tPhase,
      forwardOffset: 0,
      sideOffset: 0,
      bodyY: 0,
      bodyPitchX,
      bodyRollZ,
      yawOffset: 0,
      breathScaleY: 1 + breathWave * 0.028,
      breathScaleXZ: 1 - breathWave * 0.015,
      neckPitchX: 0,
      neckYawY: 0,
      headPitchX,
      headYawY,
      headRollZ,
      trunkSegPitchX: [0, 0, 0, 0],
      trunkSwayZ: 0,
      earFlapL: 0,
      earFlapR: 0,
      tailSwingY: 0,
      tailLiftX: 0,
      legs: [idleLeg, idleLeg, idleLeg, idleLeg],
      blinkScale,
      drinkIntensity: 0,
      hugMix,
      rainLookUp,
      rainPhase,
      shadowScale: 1.0,
    };
  }

  if (
    characterId === "wildlife_khmer_girl_sampeah" ||
    characterId === "wildlife_grandma_child"
  ) {
    const isDuo = characterId === "wildlife_grandma_child";
    const cycleDur = Math.max(7.2, Math.min(10.2, safeDur > 0 ? safeDur * 0.92 : 8.4));
    const tPhase = ((safeTime + seed * 0.34) % cycleDur) / cycleDur;
    const breathWave = Math.sin(safeTime * 1.65 + seed * 1.15);

    const blinkCycle = (safeTime * 0.72 + seed * 1.41) % 4.6;
    let blinkScale = 1;
    if (blinkCycle > 4.4) {
      const bt = (blinkCycle - 4.4) / 0.2;
      blinkScale = Math.max(0.08, 1 - Math.sin(bt * Math.PI) * 0.92);
    }

    let phase: WildlifeSampeahPhase = "rest_breathe";
    let sampeahMix = 0;
    let bowDepth = 0;
    let grandmaBless = 0;
    let bodyPitchX = 0;
    let bodyRollZ = breathWave * 0.014;
    let headPitchX = 0;
    let headYawY = Math.sin(safeTime * 0.7 + seed) * 0.08;
    let headRollZ = Math.sin(safeTime * 0.9 + seed) * 0.04;
    let babyBlinkScale = blinkScale;
    let babyPitchX = 0;
    let babyYawY = 0;

    if (
      action === "sampeah_rest" ||
      action === "bow" ||
      action === "sit_rest" ||
      action === "idle" ||
      action === "solo_roam_sit"
    ) {
      if (tPhase < 0.24) {
        // Phase 1: Calm serene seated breathing & warm glance
        phase = "rest_breathe";
        const u = tPhase / 0.24;
        sampeahMix = smoothstep(0.65, 1.0, u) * 0.14;
        bowDepth = 0;
        grandmaBless = isDuo ? smoothstep(0.55, 1.0, u) * 0.12 : 0;
        headYawY = Math.sin(u * Math.PI) * (isDuo ? -0.14 : 0.1);
        headRollZ = Math.sin(u * Math.PI) * 0.05;
        bodyPitchX = 0.02 + breathWave * 0.01;
        babyYawY = isDuo ? 0.24 : 0;
        babyPitchX = breathWave * 0.02;
      } else if (tPhase < 0.5) {
        // Phase 2: Gracefully raise both palms together in traditional Khmer Sampeah
        phase = "raise_sampeah";
        const u = (tPhase - 0.24) / 0.26;
        const lift = smoothstep(0, 1, u);
        sampeahMix = lerp(0.14, 1.0, lift);
        bowDepth = lerp(0, 0.22, lift);
        grandmaBless = isDuo ? lerp(0.12, 0.58, lift) : 0;
        bodyPitchX = lerp(0.02, 0.08, lift);
        headPitchX = lerp(0, 0.06, lift);
        headYawY = isDuo ? lerp(-0.14, -0.22, lift) : lerp(0.1, 0, lift);
        headRollZ = Math.sin(u * Math.PI) * 0.06;
        babyYawY = isDuo ? lerp(0.24, 0.36, lift) : 0;
        babyPitchX = lerp(0, 0.08, lift);
      } else if (tPhase < 0.76) {
        // Phase 3: Graceful respectful bow & warm blessing with serene closed-eye smile
        phase = "bow_blessing";
        const u = (tPhase - 0.5) / 0.26;
        const arc = Math.sin(u * Math.PI);
        sampeahMix = 1.0;
        bowDepth = 0.22 + arc * 0.78;
        grandmaBless = isDuo ? 0.58 + arc * 0.42 : 0;
        bodyPitchX = 0.08 + arc * 0.28;
        headPitchX = 0.06 + arc * 0.24;
        headYawY = isDuo ? -0.22 : 0;
        headRollZ = Math.sin(u * Math.PI * 2) * 0.04;
        blinkScale = Math.max(0.14, 1 - arc * 0.82);
        babyBlinkScale = Math.max(0.16, 1 - arc * 0.78);
        babyPitchX = 0.08 + arc * 0.32;
        babyYawY = isDuo ? 0.36 : 0;
      } else {
        // Phase 4: Smoothly lower hands to lap and rest peacefully with gentle smile
        phase = "serene_rest";
        const u = (tPhase - 0.76) / 0.24;
        const relax = smoothstep(0, 1, u);
        sampeahMix = lerp(1.0, 0.0, relax);
        bowDepth = lerp(0.22, 0.0, relax);
        grandmaBless = isDuo ? lerp(0.58, 0.0, relax) : 0;
        bodyPitchX = lerp(0.08, 0.02, relax);
        headPitchX = lerp(0.06, 0.0, relax);
        headYawY = isDuo ? lerp(-0.22, 0.0, relax) : Math.sin(u * Math.PI) * 0.08;
        headRollZ = lerp(0.04, 0, relax);
        babyPitchX = lerp(0.08, 0, relax);
        babyYawY = isDuo ? lerp(0.36, 0.22, relax) : 0;
      }
    } else if (action === "cheer_hop") {
      phase = "raise_sampeah";
      const hop = Math.abs(Math.sin(safeTime * 4.0 + seed));
      sampeahMix = 0.85;
      bodyPitchX = -0.04 + hop * 0.06;
      headRollZ = Math.sin(safeTime * 4.0) * 0.08;
      grandmaBless = isDuo ? 0.65 : 0;
    } else if (action === "turn_away") {
      phase = "serene_rest";
      headYawY = 0.65;
      sampeahMix = 0.1;
    } else {
      phase = "serene_rest";
      sampeahMix = 0.2 + Math.sin(safeTime * 1.4 + seed) * 0.12;
      bowDepth = 0.08;
      grandmaBless = isDuo ? 0.25 : 0;
    }

    const idleLeg: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    return {
      phase,
      cycleProgress: tPhase,
      forwardOffset: 0,
      sideOffset: 0,
      bodyY: 0,
      bodyPitchX,
      bodyRollZ,
      yawOffset: 0,
      breathScaleY: 1 + breathWave * 0.024,
      breathScaleXZ: 1 - breathWave * 0.012,
      neckPitchX: 0,
      neckYawY: 0,
      headPitchX,
      headYawY,
      headRollZ,
      trunkSegPitchX: [0, 0, 0, 0],
      trunkSwayZ: 0,
      earFlapL: 0,
      earFlapR: 0,
      tailSwingY: 0,
      tailLiftX: 0,
      legs: [idleLeg, idleLeg, idleLeg, idleLeg],
      blinkScale,
      drinkIntensity: 0,
      sampeahMix,
      bowDepth,
      grandmaBless,
      babyPitchX,
      babyYawY,
      babyBlinkScale,
      shadowScale: 1.0,
    };
  }

  if (characterId === "wildlife_khmer_kite_boy") {
    const cycleDur = Math.max(6.8, Math.min(9.6, safeDur > 0 ? safeDur * 0.92 : 7.8));
    const tPhase = ((safeTime + seed * 0.35) % cycleDur) / cycleDur;
    const breathWave = Math.sin(safeTime * 2.8 + seed * 1.2);
    const windWave = Math.sin(safeTime * 6.5 + seed * 0.9);

    const blinkCycle = (safeTime * 0.8 + seed * 1.33) % 4.8;
    let blinkScale = 1;
    if (blinkCycle > 4.62) {
      const bt = (blinkCycle - 4.62) / 0.18;
      blinkScale = Math.max(0.1, 1 - Math.sin(bt * Math.PI) * 0.9);
    }

    let phase: WildlifeKitePhase = "run_launch";
    let forwardOffset = 0;
    let sideOffset = 0;
    let bodyY = 0;
    let bodyPitchX = 0.08;
    let bodyRollZ = 0;
    let yawOffset = 0;
    let headPitchX = -0.14;
    let headYawY = 0;
    let headRollZ = 0;
    let armSwingR = -0.78; // holding spool up toward kite
    let armSwingL = 0.35;
    let kiteAlt = 2.15;
    let kiteSwayX = 0.25;
    let kiteRoll = 0;
    let kramaWave = windWave * 0.28;
    let legL: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    let legR: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };

    const applyRunStride = (angle: number, strength: number) => {
      const s = Math.sin(angle);
      const stride = 0.62 * strength;
      const lift = 0.56 * strength;
      legL = { hipPitchX: -s * stride, kneePitchX: Math.max(0, Math.cos(angle)) * lift };
      legR = { hipPitchX: s * stride, kneePitchX: Math.max(0, -Math.cos(angle)) * lift };
      bodyY = Math.abs(Math.sin(angle)) * 0.11 * strength;
      bodyRollZ = s * 0.085 * strength;
    };

    if (
      action === "kite_run" ||
      action === "play_fight" ||
      action === "walk_center" ||
      action === "idle"
    ) {
      if (tPhase < 0.32) {
        // Phase 1: Energetic joyful sprint launching kite skyward
        phase = "run_launch";
        const u = tPhase / 0.32;
        const angle = u * Math.PI * 5.0;
        sideOffset = lerp(-0.52, 0.38, smoothstep(0, 1, u));
        forwardOffset = Math.sin(u * Math.PI) * 0.22;
        yawOffset = lerp(0.45, 0.12, u);
        bodyPitchX = 0.14;
        headPitchX = -0.22 + Math.sin(u * Math.PI * 2) * 0.06;
        headYawY = -0.2;
        headRollZ = Math.sin(u * Math.PI * 2) * 0.09;
        armSwingR = -0.82 + Math.sin(angle) * 0.18;
        armSwingL = 0.45 + Math.sin(angle + Math.PI) * 0.45;
        kiteAlt = lerp(1.78, 2.38, smoothstep(0, 1, u));
        kiteSwayX = Math.sin(u * Math.PI * 2) * 0.34 - 0.18;
        kiteRoll = Math.cos(u * Math.PI * 2) * 0.24;
        kramaWave = windWave * 0.36 + 0.18;
        applyRunStride(angle, 1.0);
      } else if (tPhase < 0.56) {
        // Phase 2: Playful tug making the diamond kite surge and swoop higher
        phase = "tug_climb";
        const u = (tPhase - 0.32) / 0.24;
        const angle = u * Math.PI * 3.0;
        const tug = Math.sin(u * Math.PI * 2.0);
        sideOffset = lerp(0.38, -0.18, smoothstep(0, 1, u));
        forwardOffset = Math.sin(u * Math.PI) * -0.12;
        yawOffset = lerp(0.12, -0.35, u);
        bodyPitchX = -0.04 - tug * 0.08;
        headPitchX = -0.3 + tug * 0.06;
        headYawY = 0.16;
        headRollZ = tug * 0.12;
        armSwingR = -1.05 - Math.max(0, tug) * 0.42;
        armSwingL = -0.32 + Math.sin(angle) * 0.35;
        kiteAlt = 2.38 + Math.max(0, tug) * 0.36 + u * 0.18;
        kiteSwayX = Math.sin(u * Math.PI * 3.0) * 0.42;
        kiteRoll = Math.cos(u * Math.PI * 3.0) * 0.32;
        kramaWave = windWave * 0.42 + 0.22;
        applyRunStride(angle, 0.85);
      } else if (tPhase < 0.84) {
        // Phase 3: Breezy skipping run watching the kite glide happily high above
        phase = "soar_glide_run";
        const u = (tPhase - 0.56) / 0.28;
        const angle = u * Math.PI * 4.0;
        sideOffset = lerp(-0.18, 0.42, smoothstep(0, 1, u));
        forwardOffset = Math.sin(u * Math.PI) * 0.18;
        yawOffset = lerp(-0.35, 0.22, u);
        bodyPitchX = 0.08;
        headPitchX = -0.26 + Math.sin(u * Math.PI * 2) * 0.05;
        headYawY = Math.sin(u * Math.PI * 2) * 0.22;
        headRollZ = Math.sin(u * Math.PI) * 0.1;
        armSwingR = -0.92 + Math.sin(u * Math.PI * 2) * 0.16;
        armSwingL = 0.35 + Math.sin(angle + Math.PI) * 0.48;
        kiteAlt = 2.52 + Math.sin(u * Math.PI * 2) * 0.18;
        kiteSwayX = Math.sin(u * Math.PI * 2.5) * 0.52;
        kiteRoll = Math.cos(u * Math.PI * 2.5) * 0.26;
        kramaWave = windWave * 0.38 + 0.16;
        applyRunStride(angle, 0.92);
      } else {
        // Phase 4: Happy hop turn beaming wide-eyed at camera!
        phase = "turn_laugh";
        const u = (tPhase - 0.84) / 0.16;
        const hop = Math.abs(Math.sin(u * Math.PI * 2));
        sideOffset = lerp(0.42, -0.52, smoothstep(0, 1, u));
        forwardOffset = Math.sin(u * Math.PI) * 0.16;
        yawOffset = lerp(0.22, 0.45, smoothstep(0, 1, u));
        bodyY = hop * 0.18;
        bodyPitchX = 0.04;
        headPitchX = -0.1 + hop * -0.1;
        headYawY = 0;
        headRollZ = Math.sin(u * Math.PI * 2) * 0.14;
        armSwingR = -1.18 - hop * 0.2;
        armSwingL = -0.82 - hop * 0.35;
        kiteAlt = 2.4 + hop * 0.22;
        kiteSwayX = Math.sin(u * Math.PI * 2) * 0.28;
        kiteRoll = Math.sin(u * Math.PI * 2) * 0.22;
        kramaWave = windWave * 0.45 + 0.28;
        legL = { hipPitchX: -hop * 0.32, kneePitchX: hop * 0.45 };
        legR = { hipPitchX: hop * 0.28, kneePitchX: hop * 0.38 };
      }
    } else if (action === "cheer_hop") {
      phase = "turn_laugh";
      const hop = Math.abs(Math.sin(safeTime * 4.8 + seed));
      bodyY = hop * 0.22;
      armSwingR = -1.35 - hop * 0.2;
      armSwingL = -1.1 - hop * 0.25;
      kiteAlt = 2.48 + hop * 0.24;
      kramaWave = windWave * 0.42 + 0.25;
      legL = { hipPitchX: -hop * 0.25, kneePitchX: hop * 0.4 };
      legR = { hipPitchX: hop * 0.25, kneePitchX: hop * 0.4 };
    } else if (action === "turn_away") {
      phase = "soar_glide_run";
      yawOffset = 1.05;
      headYawY = -0.25;
    } else {
      phase = "soar_glide_run";
      kiteAlt = 2.32 + Math.sin(safeTime * 1.8) * 0.18;
      kiteSwayX = Math.sin(safeTime * 1.4) * 0.36;
      headYawY = Math.sin(safeTime * 1.2) * 0.18;
    }

    const idleLeg: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    return {
      phase,
      cycleProgress: tPhase,
      forwardOffset,
      sideOffset,
      bodyY,
      bodyPitchX,
      bodyRollZ,
      yawOffset,
      breathScaleY: 1 + breathWave * 0.025,
      breathScaleXZ: 1 - breathWave * 0.014,
      neckPitchX: 0,
      neckYawY: 0,
      headPitchX,
      headYawY,
      headRollZ,
      trunkSegPitchX: [0, 0, 0, 0],
      trunkSwayZ: 0,
      earFlapL: 0,
      earFlapR: 0,
      tailSwingY: windWave * 0.2,
      tailLiftX: 0,
      legs: [legL, legR, idleLeg, idleLeg],
      blinkScale,
      drinkIntensity: 0,
      kiteAlt,
      kiteSwayX,
      kiteRoll,
      armSwingR,
      armSwingL,
      kramaWave,
      shadowScale: Math.max(0.65, 1.0 - bodyY * 0.8),
    };
  }

  if (characterId === "wildlife_bird_family" || characterId === "wildlife_elephant_family") {
    const isElephant = characterId === "wildlife_elephant_family";
    const cycleDur = Math.max(7.6, Math.min(10.8, safeDur > 0 ? safeDur * 0.92 : 8.8));
    const tPhase = ((safeTime + seed * 0.36) % cycleDur) / cycleDur;
    const breathWave = Math.sin(safeTime * (isElephant ? 1.55 : 2.2) + seed * 1.1);

    const blinkCycle = (safeTime * 0.85 + seed * 1.43) % 4.4;
    let blinkScale = 1;
    if (blinkCycle > 4.2) {
      const bt = (blinkCycle - 4.2) / 0.2;
      blinkScale = Math.max(0.08, 1 - Math.sin(bt * Math.PI) * 0.92);
    }

    let phase: WildlifeNurturePhase = "gather_look";
    let bodyPitchX = 0;
    let bodyRollZ = 0;
    let bodyY = 0;
    let neckPitchX = 0;
    let neckYawY = 0;
    let headPitchX = 0;
    let headYawY = 0;
    let headRollZ = 0;
    let jawOpen = 0.04;
    let earFlapL = 0;
    let earFlapR = 0;
    let wingTuckBreath = breathWave * 0.04;
    let tailSwingY = Math.sin(safeTime * 1.8 + seed) * 0.08;
    let tailLiftX = 0.06;
    let trunkSegPitchX: [number, number, number, number] = [0.22, 0.24, 0.18, 0.1];
    let trunkSwayZ = 0;
    let babyPitchX = 0;
    let babyYawY = 0;
    let babyMouthOpen = 0.2;
    let babyHopY = 0;
    let babyEarFlap = 0;
    let babyBlinkScale = 1;
    let morselMix = 1;
    let careSway = 0;

    if (
      action === "nurture_care" ||
      action === "walk_drink" ||
      action === "idle" ||
      action === "sit_rest"
    ) {
      if (tPhase < 0.22) {
        // Phase 1: Warm tender gaze toward baby
        phase = "gather_look";
        const u = tPhase / 0.22;
        const look = smoothstep(0, 1, u);
        if (isElephant) {
          neckPitchX = lerp(0.04, 0.16, look);
          headPitchX = lerp(0.04, 0.18, look);
          headYawY = lerp(0, -0.1, look);
          headRollZ = Math.sin(u * Math.PI) * 0.06;
          earFlapL = Math.sin(safeTime * 2.1) * 0.08;
          earFlapR = -Math.sin(safeTime * 2.1 + 0.3) * 0.08;
          trunkSegPitchX = [
            lerp(0.24, 0.06, look),
            lerp(0.26, 0.04, look),
            lerp(0.2, 0.08, look),
            lerp(0.14, 0.12, look),
          ];
          babyPitchX = lerp(0, -0.16, look);
          babyEarFlap = Math.sin(safeTime * 3.8) * 0.14;
        } else {
          bodyPitchX = lerp(0, 0.14, look);
          neckPitchX = lerp(0, 0.18, look);
          headPitchX = lerp(0.06, 0.2, look);
          headRollZ = Math.sin(u * Math.PI) * 0.1;
          morselMix = 1;
          babyPitchX = lerp(-0.1, -0.34, look);
          babyMouthOpen = lerp(0.25, 0.68, look);
          babyHopY = Math.abs(Math.sin(safeTime * 7.5)) * 0.03 * look;
          babyEarFlap = Math.sin(safeTime * 11.0) * 0.22 * look;
        }
      } else if (tPhase < 0.5) {
        // Phase 2: Reach tenderly down to feed / caress baby
        phase = "reach_nurture";
        const u = (tPhase - 0.22) / 0.28;
        const reach = smoothstep(0, 1, u);
        if (isElephant) {
          bodyPitchX = lerp(0, 0.06, reach);
          neckPitchX = lerp(0.16, 0.28, reach);
          headPitchX = lerp(0.18, 0.24, reach);
          headYawY = lerp(-0.1, -0.14, reach);
          earFlapL = 0.08 + Math.sin(u * Math.PI * 2) * 0.12;
          earFlapR = -0.08 - Math.sin(u * Math.PI * 2) * 0.12;
          // Stretch trunk smoothly forward toward the calf's forehead
          trunkSegPitchX = [
            lerp(0.06, -0.26, reach),
            lerp(0.04, -0.14, reach),
            lerp(0.08, 0.22, reach),
            lerp(0.12, 0.36, reach),
          ];
          trunkSwayZ = Math.sin(u * Math.PI) * 0.08;
          babyPitchX = lerp(-0.16, -0.06, reach);
          babyYawY = lerp(0, 0.14, reach);
          babyEarFlap = Math.sin(u * Math.PI * 3) * 0.18;
          babyBlinkScale = lerp(1, 0.55, reach);
        } else {
          bodyPitchX = lerp(0.14, 0.42, reach);
          neckPitchX = lerp(0.18, 0.44, reach);
          headPitchX = lerp(0.2, 0.32, reach);
          jawOpen = lerp(0.05, 0.26, reach);
          wingTuckBreath = 0.06 + reach * 0.18;
          tailLiftX = lerp(0.06, 0.28, reach);
          morselMix = 1;
          babyPitchX = lerp(-0.34, -0.58, reach);
          babyMouthOpen = lerp(0.68, 0.96, reach);
          babyHopY = 0.02 + Math.abs(Math.sin(safeTime * 9.5)) * 0.045;
          babyEarFlap = Math.sin(safeTime * 14.0) * 0.36;
        }
      } else if (tPhase < 0.78) {
        // Phase 3: Active gentle feeding bobs / soothing trunk caress sweeps!
        phase = "feed_caress";
        const u = (tPhase - 0.5) / 0.28;
        if (isElephant) {
          const stroke = Math.sin(u * Math.PI * 2.5);
          bodyPitchX = 0.06 + Math.sin(u * Math.PI) * 0.02;
          neckPitchX = 0.28;
          headPitchX = 0.24 + Math.sin(u * Math.PI * 2) * 0.04;
          headYawY = -0.14 + stroke * 0.08;
          earFlapL = 0.12 + Math.sin(u * Math.PI * 2) * 0.1;
          earFlapR = -0.12 - Math.sin(u * Math.PI * 2) * 0.1;
          // Gentle stroking wave across baby calf's forehead/cheek
          careSway = stroke;
          trunkSegPitchX = [
            -0.26 + Math.cos(u * Math.PI * 2.5) * 0.08,
            -0.14 + Math.sin(u * Math.PI * 2.5) * 0.06,
            0.26 + Math.cos(u * Math.PI * 2.5) * 0.08,
            0.42 + Math.sin(u * Math.PI * 2.5) * 0.12,
          ];
          trunkSwayZ = stroke * 0.26;
          // Calf closes eyes blissfully & leans into mama's trunk
          babyPitchX = 0.06 + Math.sin(u * Math.PI * 2.5) * 0.08;
          babyYawY = 0.14 + stroke * 0.12;
          babyHopY = Math.sin(u * Math.PI) * 0.025;
          babyEarFlap = Math.sin(u * Math.PI * 2) * 0.16;
          babyBlinkScale = 0.22;
        } else {
          const bob = Math.sin(u * Math.PI * 4.0);
          bodyPitchX = 0.42 + bob * 0.08;
          neckPitchX = 0.44 + bob * 0.09;
          headPitchX = 0.34 + bob * 0.1;
          jawOpen = 0.28 + Math.max(0, bob) * 0.22;
          wingTuckBreath = 0.24 + Math.abs(bob) * 0.14;
          tailLiftX = 0.28 + bob * 0.08;
          morselMix = u < 0.65 ? 1 - u * 0.9 : 0.05;
          babyPitchX = -0.58 - bob * 0.06;
          babyMouthOpen = 0.92 - u * 0.35 + Math.abs(bob) * 0.1;
          babyHopY = 0.03 + Math.abs(bob) * 0.04;
          babyEarFlap = Math.sin(safeTime * 16.0) * 0.44;
          babyBlinkScale = bob > 0.2 ? 0.3 : 1;
        }
      } else {
        // Phase 4: Rise smoothly & cuddle contentedly before looping
        phase = "cuddle_settle";
        const u = (tPhase - 0.78) / 0.22;
        const back = smoothstep(0, 1, u);
        if (isElephant) {
          bodyPitchX = lerp(0.06, 0, back);
          neckPitchX = lerp(0.28, 0.04, back);
          headPitchX = lerp(0.24, 0.04, back);
          headYawY = lerp(-0.14, 0, back);
          trunkSegPitchX = [
            lerp(-0.26, 0.24, back),
            lerp(-0.14, 0.26, back),
            lerp(0.26, 0.2, back),
            lerp(0.42, 0.14, back),
          ];
          trunkSwayZ = lerp(0.18, 0, back);
          babyPitchX = lerp(0.06, 0, back);
          babyYawY = lerp(0.14, 0, back);
          babyBlinkScale = lerp(0.22, 1, back);
        } else {
          bodyPitchX = lerp(0.42, 0, back);
          neckPitchX = lerp(0.44, 0, back);
          headPitchX = lerp(0.34, 0.06, back);
          jawOpen = lerp(0.28, 0.03, back);
          wingTuckBreath = lerp(0.24, 0.03, back);
          tailLiftX = lerp(0.28, 0.06, back);
          morselMix = back > 0.55 ? smoothstep(0.55, 0.95, back) : 0;
          babyPitchX = lerp(-0.58, -0.1, back);
          babyMouthOpen = lerp(0.58, 0.18, back);
          babyHopY = lerp(0.03, 0, back);
          babyEarFlap = Math.sin(u * Math.PI * 3) * 0.14 * (1 - back);
          babyBlinkScale = lerp(0.4, 1, back);
        }
      }
    } else if (action === "cheer_hop") {
      phase = "feed_caress";
      const hop = Math.abs(Math.sin(safeTime * 4.2 + seed));
      bodyY = hop * (isElephant ? 0.1 : 0.14);
      babyHopY = hop * 0.08;
      wingTuckBreath = hop * 0.3;
      earFlapL = hop * 0.25;
      earFlapR = -hop * 0.25;
      babyMouthOpen = 0.7;
    } else if (action === "turn_away") {
      phase = "gather_look";
      headYawY = 0.85;
      neckYawY = 0.24;
    } else {
      phase = "cuddle_settle";
      headYawY = Math.sin(safeTime * 0.8 + seed) * 0.18;
      bodyRollZ = Math.sin(safeTime * 0.7 + seed) * 0.03;
      babyEarFlap = Math.sin(safeTime * 3.5 + seed) * 0.12;
    }

    const idleLeg: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    return {
      phase,
      cycleProgress: tPhase,
      forwardOffset: 0,
      sideOffset: 0,
      bodyY,
      bodyPitchX,
      bodyRollZ,
      yawOffset: 0,
      breathScaleY: 1 + breathWave * 0.028,
      breathScaleXZ: 1 - breathWave * 0.016,
      neckPitchX,
      neckYawY,
      headPitchX,
      headYawY,
      headRollZ,
      trunkSegPitchX,
      trunkSwayZ,
      earFlapL,
      earFlapR,
      tailSwingY,
      tailLiftX,
      legs: [idleLeg, idleLeg, idleLeg, idleLeg],
      blinkScale,
      drinkIntensity: 0,
      jawOpen,
      wingTuckBreath,
      babyPitchX,
      babyYawY,
      babyMouthOpen,
      babyHopY,
      babyEarFlap,
      babyBlinkScale,
      morselMix,
      careSway,
      shadowScale: 1.0,
    };
  }

  if (characterId === "wildlife_owl" || characterId === "wildlife_snake") {
    const isSnake = characterId === "wildlife_snake";
    const cycleDur = Math.max(7.6, Math.min(11.0, safeDur > 0 ? safeDur * 0.94 : 9.0));
    const tPhase = ((safeTime + seed * 0.42) % cycleDur) / cycleDur;
    const breathWave = Math.sin(safeTime * (isSnake ? 1.8 : 1.55) + seed * 1.1);

    const blinkCycle = (safeTime * 0.72 + seed * 1.37) % 5.2;
    let blinkScale = 1;
    // Snake keeps unblinking glowing eyes; owl performs rare dramatic slow blinks
    if (!isSnake && blinkCycle > 4.98) {
      const bt = (blinkCycle - 4.98) / 0.22;
      blinkScale = Math.max(0.08, 1 - Math.sin(bt * Math.PI) * 0.92);
    }

    let phase: WildlifeGlowTurnPhase = "still_watch";
    let headYawY = 0;
    let headPitchX = 0;
    let headRollZ = 0;
    let neckYawY = 0;
    let neckPitchX = 0;
    let bodyY = 0;
    let bodyPitchX = 0;
    let bodyRollZ = 0;
    let eyeGlow = 0.85;
    let tongueOut = 0;
    let earPitchL = 0.08;
    let earPitchR = 0.08;
    let earFlapL = 0;
    let earFlapR = 0;
    let tailSwingY = Math.sin(safeTime * 1.4 + seed) * (isSnake ? 0.16 : 0.04);
    let wingTuckBreath = breathWave * 0.035;
    const sWave = Math.sin(safeTime * 1.65 + seed);
    let spineWaves: [number, number, number, number] = [
      sWave * 0.05,
      Math.sin(safeTime * 1.65 - 0.55 + seed) * 0.08,
      Math.sin(safeTime * 1.65 - 1.1 + seed) * 0.1,
      Math.sin(safeTime * 1.65 - 1.65 + seed) * 0.12,
    ];

    if (
      action === "slow_turn_glow" ||
      action === "stalk_hunt" ||
      action === "idle" ||
      action === "walk_drink"
    ) {
      if (tPhase < 0.22) {
        // Phase 1: Still eerie watch while glowing eyes brighten smoothly
        phase = "still_watch";
        const u = tPhase / 0.22;
        const glowRamp = smoothstep(0, 1, u);
        eyeGlow = lerp(0.55, 0.98, glowRamp) + breathWave * 0.05;
        headYawY = Math.sin(u * Math.PI) * 0.04;
        headPitchX = lerp(0.05, -0.02, glowRamp);
        headRollZ = Math.sin(u * Math.PI) * 0.04;
        earPitchL = lerp(0.05, 0.2, glowRamp);
        earPitchR = lerp(0.05, 0.2, glowRamp);
      } else if (tPhase < 0.52) {
        // Phase 2: Hypnotic slow head turn to the left
        phase = "slow_turn_left";
        const u = (tPhase - 0.22) / 0.3;
        const turn = smoothstep(0, 1, u);
        const maxYaw = isSnake ? 0.78 : 1.18;
        headYawY = lerp(0, maxYaw, turn);
        neckYawY = lerp(0, isSnake ? 0.34 : 0.24, turn);
        headRollZ = Math.sin(u * Math.PI) * (isSnake ? -0.14 : 0.22);
        headPitchX = -0.03 + Math.sin(u * Math.PI) * 0.05;
        eyeGlow = 0.98 + Math.sin(u * Math.PI) * 0.3 + breathWave * 0.06;
        earPitchL = 0.2 + Math.sin(u * Math.PI) * 0.14;
        earPitchR = 0.14 + Math.sin(u * Math.PI) * 0.1;
        earFlapL = Math.sin(u * Math.PI) * 0.08;
        earFlapR = Math.sin(u * Math.PI) * -0.06;
        if (isSnake) {
          // Subtle crimson tongue flicker halfway through the left sweep
          tongueOut = u > 0.35 && u < 0.65 ? Math.sin(((u - 0.35) / 0.3) * Math.PI) : 0;
          spineWaves = [
            0.08 * turn + sWave * 0.03,
            0.14 * turn,
            0.19 * turn,
            0.22 * turn,
          ];
          bodyY = Math.sin(u * Math.PI) * 0.04;
        } else {
          wingTuckBreath += Math.sin(u * Math.PI) * 0.045;
        }
      } else if (tPhase < 0.84) {
        // Phase 3: Ultra-slow sweeping head turn across center to the right
        phase = "slow_turn_right";
        const u = (tPhase - 0.52) / 0.32;
        const turn = smoothstep(0, 1, u);
        const maxYaw = isSnake ? 0.78 : 1.18;
        headYawY = lerp(maxYaw, -maxYaw, turn);
        neckYawY = lerp(isSnake ? 0.34 : 0.24, isSnake ? -0.34 : -0.24, turn);
        headRollZ = Math.sin(u * Math.PI) * (isSnake ? 0.14 : -0.22);
        headPitchX = 0.02 + Math.sin(u * Math.PI) * -0.06;
        eyeGlow = 1.05 + Math.sin(u * Math.PI) * 0.32 + breathWave * 0.06;
        earPitchL = 0.14 + Math.sin(u * Math.PI) * 0.1;
        earPitchR = 0.2 + Math.sin(u * Math.PI) * 0.14;
        earFlapL = Math.sin(u * Math.PI) * -0.06;
        earFlapR = Math.sin(u * Math.PI) * 0.08;
        if (isSnake) {
          tongueOut = u > 0.45 && u < 0.72 ? Math.sin(((u - 0.45) / 0.27) * Math.PI) : 0;
          const sway = lerp(1, -1, turn);
          spineWaves = [
            0.08 * sway + sWave * 0.03,
            0.14 * sway,
            0.19 * sway,
            0.22 * sway,
          ];
          bodyY = Math.sin(u * Math.PI) * 0.045;
        } else {
          wingTuckBreath += Math.sin(u * Math.PI) * 0.045;
        }
      } else {
        // Phase 4: Slow return to center lock-on with luminous eye glow peak
        phase = "lock_glow";
        const u = (tPhase - 0.84) / 0.16;
        const back = smoothstep(0, 1, u);
        const maxYaw = isSnake ? 0.78 : 1.18;
        headYawY = lerp(-maxYaw, 0, back);
        neckYawY = lerp(isSnake ? -0.34 : -0.24, 0, back);
        headRollZ = lerp(-0.08, 0, back);
        headPitchX = lerp(-0.03, 0.04, back);
        eyeGlow = 1.12 + Math.sin(u * Math.PI) * 0.42;
        if (isSnake) {
          tongueOut = u > 0.5 && u < 0.88 ? Math.sin(((u - 0.5) / 0.38) * Math.PI) : 0;
          const ret = 1 - back;
          spineWaves = [-0.08 * ret, -0.14 * ret, -0.19 * ret, -0.22 * ret];
          bodyY = Math.sin(u * Math.PI) * 0.05;
        } else {
          earPitchL = 0.26 * Math.sin(u * Math.PI) + 0.1;
          earPitchR = 0.26 * Math.sin(u * Math.PI) + 0.1;
          wingTuckBreath = Math.sin(u * Math.PI) * 0.07;
        }
      }
    } else if (action === "turn_away") {
      phase = "slow_turn_right";
      headYawY = isSnake ? -0.82 : -1.25;
      neckYawY = -0.25;
      eyeGlow = 0.9;
    } else if (action === "cheer_hop") {
      phase = "lock_glow";
      const hop = Math.abs(Math.sin(safeTime * 4.2 + seed));
      bodyY = hop * (isSnake ? 0.1 : 0.16);
      eyeGlow = 1.2 + hop * 0.3;
      wingTuckBreath = hop * 0.22;
      if (isSnake) tongueOut = hop;
    } else if (action === "sit_rest") {
      phase = "still_watch";
      eyeGlow = 0.68 + breathWave * 0.12;
      headYawY = Math.sin(safeTime * 0.55 + seed) * 0.32;
      headRollZ = Math.sin(safeTime * 0.4 + seed) * 0.08;
    } else {
      phase = "still_watch";
      eyeGlow = 0.92 + breathWave * 0.14;
      headYawY = Math.sin(safeTime * 0.72 + seed) * (isSnake ? 0.5 : 0.75);
      neckYawY = Math.sin(safeTime * 0.72 + seed) * 0.18;
      if (isSnake) {
        tongueOut = Math.max(0, Math.sin(safeTime * 1.4 + seed) - 0.78) / 0.22;
      }
    }

    const idleLeg: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    return {
      phase,
      cycleProgress: tPhase,
      forwardOffset: 0,
      sideOffset: 0,
      bodyY,
      bodyPitchX,
      bodyRollZ,
      yawOffset: 0,
      breathScaleY: 1 + breathWave * 0.03,
      breathScaleXZ: 1 - breathWave * 0.018,
      neckPitchX,
      neckYawY,
      headPitchX,
      headYawY,
      headRollZ,
      trunkSegPitchX: [0, 0, 0, 0],
      trunkSwayZ: 0,
      earFlapL,
      earFlapR,
      earPitchL,
      earPitchR,
      tailSwingY,
      tailLiftX: 0,
      legs: [idleLeg, idleLeg, idleLeg, idleLeg],
      blinkScale,
      drinkIntensity: 0,
      eyeGlow,
      tongueOut,
      spineWaves,
      wingTuckBreath,
      pupilScaleX: isSnake ? 0.85 : 1.0,
      shadowScale: isSnake ? 1.0 : 0.96,
    };
  }

  if (characterId === "wildlife_wolf" || characterId === "wildlife_bear") {
    const isBear = characterId === "wildlife_bear";
    const cycleDur = Math.max(8.0, Math.min(11.5, safeDur > 0 ? safeDur * 0.92 : 9.2));
    const tPhase = ((safeTime + seed * 0.38) % cycleDur) / cycleDur;
    const breathWave = Math.sin(safeTime * (isBear ? 1.5 : 1.9) + seed * 1.4);

    // Calm slow blinks matching serene solitary mood
    const blinkCycle = (safeTime * 0.78 + seed * 1.27) % 4.6;
    let blinkScale = 1;
    if (blinkCycle > 4.4) {
      const bt = (blinkCycle - 4.4) / 0.2;
      blinkScale = Math.max(0.08, 1 - Math.sin(bt * Math.PI) * 0.92);
    }

    let phase: WildlifeSoloPhase = "solo_walk";
    let forwardOffset = 0;
    let sideOffset = 0;
    let bodyY = 0;
    let bodyPitchX = 0;
    let bodyRollZ = 0;
    let yawOffset = 0;
    let neckPitchX = 0;
    let neckYawY = 0;
    let headPitchX = 0;
    let headYawY = 0;
    let headRollZ = 0;
    let earFlapL = 0;
    let earFlapR = 0;
    let earPitchL = 0.08;
    let earPitchR = 0.08;
    let jawOpen = 0.02;
    let tailSwingY = Math.sin(safeTime * (isBear ? 1.1 : 1.6) + seed) * (isBear ? 0.08 : 0.22);
    let tailTipSwingY = Math.sin(safeTime * 1.6 - 0.8 + seed) * (isBear ? 0.0 : 0.28);
    let tailLiftX = isBear ? 0.05 : -0.25;
    let legFL: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    let legFR: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    let legBL: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    let legBR: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };

    const applyWalkCycle = (angle: number, blend: number) => {
      const stride = (isBear ? 0.3 : 0.38) * blend;
      const knee = (isBear ? 0.22 : 0.34) * blend;
      const sFL = Math.sin(angle);
      const sFR = Math.sin(angle + Math.PI);
      const sBL = Math.sin(angle + Math.PI + 0.16);
      const sBR = Math.sin(angle + 0.16);
      legFL = { hipPitchX: -sFL * stride, kneePitchX: Math.max(0, Math.cos(angle)) * knee };
      legFR = { hipPitchX: -sFR * stride, kneePitchX: Math.max(0, -Math.cos(angle)) * knee };
      legBL = { hipPitchX: -sBL * stride, kneePitchX: Math.max(0, -Math.cos(angle + 0.16)) * knee };
      legBR = { hipPitchX: -sBR * stride, kneePitchX: Math.max(0, Math.cos(angle + 0.16)) * knee };
    };

    const applySitFactor = (s: number, pawLift = 0) => {
      bodyY = lerp(0, isBear ? -0.18 : -0.16, s);
      // Negative bodyPitchX raises the chest/head skyward while rump lowers!
      bodyPitchX = lerp(0, isBear ? -0.44 : -0.42, s);
      neckPitchX = lerp(0, isBear ? 0.26 : 0.28, s);
      // Keep front legs grounded upright (compensating backward body tilt)
      legFL = {
        hipPitchX: lerp(0, (isBear ? 0.34 : 0.36) - pawLift, s),
        kneePitchX: lerp(0, pawLift * 0.65, s),
      };
      legFR = { hipPitchX: lerp(0, isBear ? 0.34 : 0.36, s), kneePitchX: 0 };
      // Fold hind legs comfortably forward beneath seated haunches
      legBL = { hipPitchX: lerp(0, isBear ? -0.92 : -0.88, s), kneePitchX: lerp(0, isBear ? 0.72 : 0.68, s) };
      legBR = { hipPitchX: lerp(0, isBear ? -0.92 : -0.88, s), kneePitchX: lerp(0, isBear ? 0.72 : 0.68, s) };
      tailLiftX = lerp(isBear ? 0.05 : -0.25, isBear ? 0.1 : -0.58, s);
    };

    if (action === "solo_roam_sit" || action === "walk_drink" || action === "idle") {
      if (tPhase < 0.36) {
        // Phase 1: Calm solitary walk (wolf graceful trot / bear heavy lumber)
        phase = "solo_walk";
        const u = tPhase / 0.36;
        const blend = smoothstep(0, 0.12, u) * (1 - smoothstep(0.84, 1, u));
        const angle = u * Math.PI * (isBear ? 4.0 : 5.0);
        forwardOffset = lerp(-0.52, 0.18, smoothstep(0, 1, u));
        sideOffset = Math.sin(u * Math.PI) * (isBear ? -0.14 : 0.14);
        yawOffset = Math.cos(u * Math.PI) * (isBear ? -0.08 : 0.08);
        bodyY = Math.abs(Math.sin(angle)) * (isBear ? 0.025 : 0.036) * blend;
        bodyRollZ = Math.sin(angle) * (isBear ? 0.068 : 0.028) * blend;
        headPitchX = (isBear ? 0.08 : 0.04) + Math.sin(angle * 0.5) * 0.04;
        headYawY = Math.sin(u * Math.PI * 2) * 0.22;
        tailSwingY = Math.sin(angle) * (isBear ? 0.1 : 0.32);
        tailTipSwingY = Math.sin(angle - 0.7) * (isBear ? 0 : 0.42);
        applyWalkCycle(angle, blend);
      } else if (tPhase < 0.5) {
        // Phase 2: Gentle deceleration and easing down to sit alone
        phase = "pause_sit";
        const u = (tPhase - 0.36) / 0.14;
        const sit = smoothstep(0, 1, u);
        forwardOffset = 0.18;
        sideOffset = 0;
        applySitFactor(sit);
        headYawY = Math.sin(u * Math.PI) * -0.18;
        headRollZ = Math.sin(u * Math.PI) * 0.08;
        earPitchL = lerp(0.08, 0.22, sit);
        earPitchR = lerp(0.08, 0.22, sit);
      } else if (tPhase < 0.84) {
        // Phase 3: Peaceful solitary seated reflection
        phase = "seated_reflect";
        const u = (tPhase - 0.5) / 0.34;
        forwardOffset = 0.18;
        // Bear gently raises one paw thoughtfully; wolf gently lifts muzzle for a quiet howl-sigh!
        const pawLift = isBear ? Math.max(0, Math.sin((u - 0.25) * Math.PI * 1.4)) * 0.42 : 0;
        applySitFactor(1, pawLift);
        bodyY += breathWave * 0.012;
        if (isBear) {
          headYawY = Math.sin(u * Math.PI * 2) * 0.32;
          headRollZ = Math.sin(u * Math.PI * 2 + 0.5) * 0.12;
          headPitchX = 0.06 + Math.sin(u * Math.PI) * -0.1;
          jawOpen = 0.03;
        } else {
          const howlArc = Math.sin(smoothstep(0.18, 0.78, u) * Math.PI);
          headPitchX = lerp(0.06, -0.52, howlArc);
          headYawY = Math.sin(u * Math.PI * 2) * 0.18 * (1 - howlArc * 0.7);
          headRollZ = Math.sin(u * Math.PI * 2) * 0.08;
          jawOpen = howlArc * 0.26;
          earPitchL = lerp(0.24, -0.18, howlArc);
          earPitchR = lerp(0.24, -0.18, howlArc);
          tailSwingY = Math.sin(u * Math.PI * 3) * 0.28;
          tailTipSwingY = Math.sin(u * Math.PI * 3 - 0.8) * 0.38;
        }
      } else {
        // Phase 4: Shift forward and stand back up smoothly to resume walking
        phase = "rise_resume";
        const u = (tPhase - 0.84) / 0.16;
        const stand = 1 - smoothstep(0, 1, u);
        forwardOffset = lerp(0.18, -0.52, smoothstep(0.2, 1, u));
        applySitFactor(stand);
        headPitchX = Math.sin(u * Math.PI) * 0.08;
        if (u > 0.4) {
          applyWalkCycle(u * Math.PI * 3, (u - 0.4) / 0.6);
        }
      }
    } else if (action === "sit_rest") {
      phase = "seated_reflect";
      applySitFactor(1, isBear ? Math.max(0, Math.sin(safeTime * 1.1)) * 0.28 : 0);
      bodyY += breathWave * 0.012;
      headYawY = Math.sin(safeTime * 0.65 + seed) * 0.24;
      headRollZ = Math.sin(safeTime * 0.48 + seed) * 0.1;
      earPitchL = 0.2 + Math.sin(safeTime * 1.8) * 0.08;
      earPitchR = 0.2 - Math.sin(safeTime * 1.8) * 0.08;
      jawOpen = !isBear ? Math.max(0, Math.sin(safeTime * 0.55)) * 0.18 : 0.02;
    } else if (action === "walk_center") {
      phase = "solo_walk";
      const u = (safeTime % Math.max(4, safeDur)) / Math.max(4, safeDur);
      const angle = safeTime * (isBear ? 2.8 : 3.9) + seed;
      forwardOffset = lerp(-0.62, 0.42, u);
      bodyY = Math.abs(Math.sin(angle)) * (isBear ? 0.028 : 0.038);
      bodyRollZ = Math.sin(angle) * (isBear ? 0.07 : 0.028);
      applyWalkCycle(angle, 1);
    } else if (action === "turn_away") {
      phase = "pause_sit";
      yawOffset = 1.05;
      headYawY = -0.25;
      applySitFactor(0.45);
    } else if (action === "cheer_hop") {
      phase = "rise_resume";
      const hop = Math.abs(Math.sin(safeTime * 3.8 + seed));
      bodyY = hop * (isBear ? 0.16 : 0.22);
      jawOpen = 0.2 * hop;
    } else {
      phase = "seated_reflect";
      applySitFactor(0.85);
      headYawY = Math.sin(safeTime * 0.8 + seed) * 0.22;
    }

    return {
      phase,
      cycleProgress: tPhase,
      forwardOffset,
      sideOffset,
      bodyY,
      bodyPitchX,
      bodyRollZ,
      yawOffset,
      breathScaleY: 1 + breathWave * 0.032,
      breathScaleXZ: 1 + breathWave * 0.02,
      neckPitchX,
      neckYawY,
      headPitchX,
      headYawY,
      headRollZ,
      trunkSegPitchX: [0, 0, 0, 0],
      trunkSwayZ: 0,
      earFlapL,
      earFlapR,
      tailSwingY,
      tailLiftX,
      legs: [legFL, legFR, legBL, legBR],
      blinkScale,
      drinkIntensity: 0,
      jawOpen,
      tailTipSwingY,
      earPitchL,
      earPitchR,
      shadowScale: Math.max(0.7, 1.0 - Math.max(0, bodyY) * 0.45),
    };
  }

  if (characterId === "wildlife_muntjac" || characterId === "wildlife_rabbit") {
    const isRabbit = characterId === "wildlife_rabbit";
    const cycleDur = Math.max(6.4, Math.min(9.0, safeDur > 0 ? safeDur * 0.88 : 7.2));
    const tPhase = ((safeTime + seed * 0.44) % cycleDur) / cycleDur;
    const breathWave = Math.sin(safeTime * (isRabbit ? 4.2 : 3.2) + seed * 1.7);

    // Quick alert blink
    const blinkCycle = (safeTime * 1.05 + seed * 1.31) % 3.5;
    let blinkScale = 1;
    if (blinkCycle > 3.34) {
      const bt = (blinkCycle - 3.34) / 0.16;
      blinkScale = Math.max(0.08, 1 - Math.sin(bt * Math.PI) * 0.92);
    }

    let phase: WildlifeFleePhase = "perk_listen";
    let forwardOffset = 0;
    let sideOffset = 0;
    let bodyY = 0;
    let bodyPitchX = 0;
    let bodyRollZ = 0;
    let yawOffset = 0;
    let neckPitchX = 0;
    let neckYawY = 0;
    let headPitchX = 0;
    let headYawY = 0;
    let headRollZ = 0;
    let earFlapL = 0;
    let earFlapR = 0;
    let earPitchL = 0.25;
    let earPitchR = 0.25;
    let tailSwingY = 0;
    let tailLiftX = 0.25;
    let alarmTailPop = 0;
    let noseTwitch = Math.sin(safeTime * (isRabbit ? 16 : 9)) * (isRabbit ? 0.012 : 0.004);
    let legFL: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    let legFR: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    let legBL: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    let legBR: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };

    if (action === "alert_flee" || action === "walk_center" || action === "play_fight") {
      if (tPhase < 0.28) {
        // Phase 1: Alert freeze — perk ears bolt upright & swivel left/right listening!
        phase = "perk_listen";
        const u = tPhase / 0.28;
        const scan = Math.sin(u * Math.PI * 2);
        const perk = smoothstep(0, 0.35, u);
        forwardOffset = -0.18;
        bodyY = breathWave * 0.01 + perk * (isRabbit ? 0.03 : 0.0);
        bodyPitchX = isRabbit ? -0.18 * perk : -0.05 * perk;
        neckPitchX = isRabbit ? 0 : -0.18 * perk;
        headPitchX = isRabbit ? -0.1 * perk : 0.05;
        headYawY = scan * 0.38;
        headRollZ = scan * 0.12;
        // Distinct independent ear radar swivels!
        earPitchL = 0.42 + Math.sin(u * Math.PI * 5) * 0.2;
        earPitchR = 0.42 - Math.sin(u * Math.PI * 5 + 0.8) * 0.2;
        earFlapL = 0.14 * scan;
        earFlapR = 0.14 * scan;
        noseTwitch = Math.sin(safeTime * (isRabbit ? 24 : 13)) * (isRabbit ? 0.018 : 0.006);
        tailLiftX = isRabbit ? 0.25 : 0.35 + perk * 0.45;
        alarmTailPop = perk * 0.4;
        if (!isRabbit) {
          // Classic muntjac alert poised front hoof!
          legFL = { hipPitchX: -0.34 * perk, kneePitchX: 0.48 * perk };
        } else {
          legFL = { hipPitchX: -0.18 * perk, kneePitchX: 0.22 * perk };
          legFR = { hipPitchX: -0.18 * perk, kneePitchX: 0.22 * perk };
        }
      } else if (tPhase < 0.46) {
        // Phase 2: Sudden Pixar startle jump & whip-turn ready to sprint!
        phase = "startle_turn";
        const u = (tPhase - 0.28) / 0.18;
        const hop = Math.sin(u * Math.PI);
        const turn = smoothstep(0.18, 1.0, u);
        forwardOffset = lerp(-0.18, -0.06, turn);
        sideOffset = -turn * 0.18;
        bodyY = hop * (isRabbit ? 0.34 : 0.26);
        bodyPitchX = -0.28 * hop;
        yawOffset = lerp(0, isRabbit ? 0.65 : 0.58, turn);
        headYawY = lerp(0.25, -0.35, turn);
        // Ears shoot straight up then tuck back for takeoff!
        earPitchL = lerp(0.55, -0.38, smoothstep(0.45, 1.0, u));
        earPitchR = lerp(0.55, -0.38, smoothstep(0.45, 1.0, u));
        earFlapL = -0.12 * hop;
        earFlapR = 0.12 * hop;
        tailLiftX = isRabbit ? 0.52 : 1.18;
        alarmTailPop = 1.0;
        legFL = { hipPitchX: -0.68 * hop, kneePitchX: 0.52 * hop };
        legFR = { hipPitchX: -0.62 * hop, kneePitchX: 0.48 * hop };
        legBL = { hipPitchX: 0.52 * hop, kneePitchX: 0.38 * hop };
        legBR = { hipPitchX: 0.52 * hop, kneePitchX: 0.38 * hop };
      } else if (tPhase < 0.84) {
        // Phase 3: High-energy escape sprint / rabbit bunny-hop gallop!
        phase = "sprint_flee";
        const u = (tPhase - 0.46) / 0.38;
        const ease = smoothstep(0, 1, u);
        const strides = isRabbit ? 4.0 : 4.5;
        const gAngle = u * Math.PI * 2 * strides;
        const arc = Math.abs(Math.sin(gAngle * 0.5));
        const sinG = Math.sin(gAngle);

        // Zig-zag sprint burst across stage
        sideOffset = lerp(-0.18, 0.58, ease) + Math.sin(u * Math.PI * 2) * 0.16;
        forwardOffset = lerp(-0.06, 0.62, Math.sin(u * Math.PI * 0.82));
        yawOffset = lerp(0.58, -0.25, ease) + Math.cos(u * Math.PI * 2) * 0.18;

        // Long ears stream sleekly flat backward during high-speed flight!
        earPitchL = (isRabbit ? -1.08 : -0.76) + sinG * 0.12;
        earPitchR = (isRabbit ? -1.08 : -0.76) - sinG * 0.12;
        earFlapL = -0.18;
        earFlapR = 0.18;
        tailLiftX = isRabbit ? 0.55 + arc * 0.25 : 1.25;
        tailSwingY = sinG * 0.28;
        alarmTailPop = 1.0;

        if (isRabbit) {
          // Iconic high-arcing bunny hop bounds!
          bodyY = arc * 0.38;
          bodyPitchX = -0.36 * Math.cos(gAngle * 0.5);
          headPitchX = 0.22 * Math.cos(gAngle * 0.5);
          legFL = { hipPitchX: -0.92 * arc + 0.18, kneePitchX: 0.38 };
          legFR = { hipPitchX: -0.92 * arc + 0.18, kneePitchX: 0.38 };
          legBL = { hipPitchX: 0.88 * arc - 0.12, kneePitchX: 0.32 };
          legBR = { hipPitchX: 0.88 * arc - 0.12, kneePitchX: 0.32 };
        } else {
          // Graceful bounding muntjac deer gallop!
          bodyY = arc * 0.24;
          bodyPitchX = -0.24 * Math.cos(gAngle);
          neckPitchX = 0.22;
          headPitchX = -0.18;
          legFL = { hipPitchX: -0.82 * Math.sin(gAngle), kneePitchX: Math.max(0, Math.cos(gAngle)) * 0.65 };
          legFR = { hipPitchX: -0.82 * Math.sin(gAngle + 0.35), kneePitchX: Math.max(0, Math.cos(gAngle + 0.35)) * 0.65 };
          legBL = { hipPitchX: 0.82 * Math.sin(gAngle), kneePitchX: Math.max(0, -Math.cos(gAngle)) * 0.62 };
          legBR = { hipPitchX: 0.82 * Math.sin(gAngle + 0.35), kneePitchX: Math.max(0, -Math.cos(gAngle + 0.35)) * 0.62 };
        }
      } else {
        // Phase 4: Skidding cautious stop, glance back over shoulder & loop reset
        phase = "lookback_settle";
        const u = (tPhase - 0.84) / 0.16;
        const ease = smoothstep(0, 1, u);
        forwardOffset = lerp(0.32, -0.18, ease);
        sideOffset = lerp(0.58, 0.0, ease);
        yawOffset = lerp(-0.25, 0.0, ease);
        bodyY = Math.sin(u * Math.PI) * 0.08 * (1 - ease);
        bodyPitchX = isRabbit ? -0.12 * (1 - ease) : -0.04 * (1 - ease);
        // Glance back cautiously over shoulder!
        headYawY = Math.sin(u * Math.PI) * -0.52;
        earPitchL = lerp(-0.85, 0.38, ease);
        earPitchR = lerp(-0.85, 0.38, ease);
        tailLiftX = lerp(isRabbit ? 0.55 : 1.2, 0.35, ease);
        alarmTailPop = 1 - ease;
        const step = Math.sin(u * Math.PI * 3) * 0.25 * (1 - ease);
        legFL = { hipPitchX: -step, kneePitchX: Math.max(0, step) * 0.4 };
        legFR = { hipPitchX: step, kneePitchX: Math.max(0, -step) * 0.4 };
        legBL = { hipPitchX: step, kneePitchX: Math.max(0, -step) * 0.4 };
        legBR = { hipPitchX: -step, kneePitchX: Math.max(0, step) * 0.4 };
      }
    } else if (action === "sit_rest") {
      phase = "perk_listen";
      bodyY = isRabbit ? -0.08 : -0.22;
      earPitchL = 0.25 + Math.sin(safeTime * 2.2) * 0.08;
      earPitchR = 0.25 - Math.sin(safeTime * 2.2) * 0.08;
      headYawY = Math.sin(safeTime * 0.9 + seed) * 0.2;
    } else if (action === "turn_away") {
      phase = "startle_turn";
      yawOffset = 1.05;
      headYawY = -0.35;
      earPitchL = 0.38;
      earPitchR = 0.38;
    } else if (action === "cheer_hop") {
      phase = "sprint_flee";
      const hop = Math.abs(Math.sin(safeTime * 5.2 + seed));
      bodyY = hop * (isRabbit ? 0.36 : 0.24);
      earPitchL = -0.32 + hop * 0.35;
      earPitchR = -0.32 + hop * 0.35;
    } else {
      // Gentle curious idle sniffing & ear twitch
      phase = "perk_listen";
      bodyY = Math.abs(breathWave) * 0.015;
      headYawY = Math.sin(safeTime * 1.1 + seed) * 0.22;
      earPitchL = 0.3 + Math.sin(safeTime * 2.8 + seed) * 0.14;
      earPitchR = 0.3 + Math.cos(safeTime * 2.4 + seed) * 0.14;
    }

    const shadowScale = Math.max(0.55, 1.0 - bodyY * 0.65);

    return {
      phase,
      cycleProgress: tPhase,
      forwardOffset,
      sideOffset,
      bodyY,
      bodyPitchX,
      bodyRollZ,
      yawOffset,
      breathScaleY: 1 + breathWave * 0.032,
      breathScaleXZ: 1 + breathWave * 0.018,
      neckPitchX,
      neckYawY,
      headPitchX,
      headYawY,
      headRollZ,
      trunkSegPitchX: [0, 0, 0, 0],
      trunkSwayZ: 0,
      earFlapL,
      earFlapR,
      tailSwingY,
      tailLiftX,
      legs: [legFL, legFR, legBL, legBR],
      blinkScale,
      drinkIntensity: 0,
      shadowScale,
      earPitchL,
      earPitchR,
      noseTwitch,
      alarmTailPop,
    };
  }

  if (characterId === "wildlife_tiger" || characterId === "wildlife_crocodile") {
    const isCroc = characterId === "wildlife_crocodile";
    const cycleDur = Math.max(7.2, Math.min(10.5, safeDur > 0 ? safeDur * 0.9 : 8.4));
    const tPhase = ((safeTime + seed * 0.35) % cycleDur) / cycleDur;
    const breathWave = Math.sin(safeTime * (isCroc ? 1.5 : 2.1) + seed * 1.4);

    // Rare intense predator blink (keeps staring straight ahead most of the cycle!)
    const blinkCycle = (safeTime * 0.72 + seed * 1.9) % 5.6;
    let blinkScale = 1;
    if (blinkCycle > 5.42) {
      const bt = (blinkCycle - 5.42) / 0.18;
      blinkScale = Math.max(0.12, 1 - Math.sin(bt * Math.PI) * 0.88);
    }

    let phase: WildlifeHuntPhase = "lock_gaze";
    let forwardOffset = 0;
    let sideOffset = 0;
    let bodyY = isCroc ? -0.02 : -0.08;
    let bodyPitchX = 0;
    let bodyRollZ = 0;
    let yawOffset = 0;
    let neckPitchX = 0;
    let neckYawY = 0;
    let headPitchX = 0;
    let headYawY = 0;
    let headRollZ = 0;
    let jawOpen = 0.04;
    let browIntensity = 0.85;
    let pupilScaleX = 0.78;
    let tailSwingY = Math.sin(safeTime * 2.2 + seed) * 0.2;
    let tailTipSwingY = Math.sin(safeTime * 2.2 - 0.8 + seed) * 0.35;
    let tailLiftX = isCroc ? 0.0 : -0.18;
    let earFlapL = 0;
    let earFlapR = 0;
    let drinkIntensity = 0;
    let walkBlend = 0;
    let walkCycleAngle = safeTime * 2.4 + seed;

    if (action === "stalk_hunt" || action === "play_fight" || action === "walk_drink") {
      if (tPhase < 0.28) {
        // Phase 1: Freeze low & lock intense piercing stare directly forward
        phase = "lock_gaze";
        const u = tPhase / 0.28;
        const focus = smoothstep(0, 1, u);
        forwardOffset = -0.34;
        bodyY = isCroc ? -0.025 : -0.095 - focus * 0.02;
        bodyPitchX = isCroc ? 0.01 : 0.09;
        neckPitchX = isCroc ? 0.0 : 0.24;
        // Chin tucked slightly so glowing eyes pierce forward under furrowed brows
        headPitchX = isCroc ? -0.02 : -0.22;
        headYawY = Math.sin(u * Math.PI) * 0.03;
        browIntensity = lerp(0.68, 0.96, focus);
        pupilScaleX = lerp(0.92, 0.7, focus);
        jawOpen = isCroc ? 0.04 + focus * 0.14 : 0.02 + focus * 0.06;
        earFlapL = isCroc ? 0 : -0.28;
        earFlapR = isCroc ? 0 : 0.28;
        tailSwingY = Math.sin(u * Math.PI * 2.2) * (isCroc ? 0.16 : 0.22);
        tailTipSwingY = Math.sin(u * Math.PI * 2.2 - 0.7) * (isCroc ? 0.26 : 0.38);
        drinkIntensity = isCroc ? 0.38 : 0;
      } else if (tPhase < 0.58) {
        // Phase 2: Slow-motion stealth creep straight toward target without breaking eye contact
        phase = "creep_stalk";
        const u = (tPhase - 0.28) / 0.3;
        const ease = smoothstep(0, 1, u);
        forwardOffset = lerp(-0.34, 0.3, ease);
        walkBlend = smoothstep(0, 0.15, u) * (1 - smoothstep(0.82, 1, u));
        walkCycleAngle = u * Math.PI * (isCroc ? 3.5 : 4.0) + seed * 0.3;
        bodyY = isCroc ? -0.03 : -0.115 + Math.abs(Math.sin(walkCycleAngle)) * 0.022;
        bodyPitchX = isCroc ? 0.015 : 0.11;
        bodyRollZ = Math.sin(walkCycleAngle) * (isCroc ? 0.045 : 0.03) * walkBlend;
        yawOffset = isCroc ? Math.sin(walkCycleAngle) * 0.07 * walkBlend : 0;
        neckPitchX = isCroc ? 0.01 : 0.26 - Math.sin(walkCycleAngle * 2) * 0.025;
        // Counter-pitch stabilizes head level for hypnotic locked-on predator stare!
        headPitchX = isCroc ? -0.03 : -0.26;
        headYawY = -yawOffset * 0.9;
        browIntensity = 0.95;
        pupilScaleX = 0.66;
        jawOpen = isCroc ? 0.18 + Math.sin(u * Math.PI) * 0.12 : 0.08 + Math.sin(u * Math.PI) * 0.08;
        earFlapL = isCroc ? 0 : -0.34;
        earFlapR = isCroc ? 0 : 0.34;
        tailSwingY = Math.sin(walkCycleAngle + 0.5) * (isCroc ? 0.28 : 0.24);
        tailTipSwingY = Math.sin(walkCycleAngle - 0.5) * (isCroc ? 0.42 : 0.45);
        drinkIntensity = isCroc ? 0.58 : 0;
      } else if (tPhase < 0.82) {
        // Phase 3: Coiled peak tension — wide stance, fierce snarl/teeth, rapid tail tension
        phase = "coil_ready";
        const u = (tPhase - 0.58) / 0.24;
        const coil = smoothstep(0, 0.5, u);
        const tremble = Math.sin(u * Math.PI * 10) * 0.008;
        forwardOffset = lerp(0.3, 0.16, coil);
        bodyY = (isCroc ? -0.04 : -0.145) + tremble;
        bodyPitchX = isCroc ? -0.03 : 0.16;
        neckPitchX = isCroc ? -0.06 : 0.28;
        headPitchX = isCroc ? -0.08 : -0.32;
        headYawY = tremble * 2;
        browIntensity = 1.0;
        pupilScaleX = lerp(0.66, 0.54, coil);
        // Tiger bares fangs / crocodile opens jaws dramatically showing interlocking teeth!
        jawOpen = isCroc
          ? lerp(0.22, 0.52, smoothstep(0.1, 0.85, u))
          : lerp(0.14, 0.34, smoothstep(0.1, 0.75, u));
        earFlapL = isCroc ? 0 : -0.42;
        earFlapR = isCroc ? 0 : 0.42;
        tailLiftX = isCroc ? 0.04 : -0.04;
        tailSwingY = Math.sin(u * Math.PI * 6) * (isCroc ? 0.34 : 0.38);
        tailTipSwingY = Math.sin(u * Math.PI * 6 - 0.9) * (isCroc ? 0.52 : 0.58);
        drinkIntensity = isCroc ? 0.68 : 0;
      } else {
        // Phase 4: Sudden sharp half-lunge / jaw-snap then calm reset for seamless loop
        phase = "lunge_settle";
        const u = (tPhase - 0.82) / 0.18;
        const snap = Math.sin(smoothstep(0, 0.38, u) * Math.PI);
        const reset = smoothstep(0.38, 1.0, u);
        forwardOffset = lerp(0.16, -0.34, reset) + snap * (isCroc ? 0.38 : 0.44);
        bodyY = (isCroc ? -0.025 : -0.095) + (isCroc ? snap * 0.04 : snap * 0.16);
        bodyPitchX = isCroc ? -0.02 * snap : lerp(0.16, 0.09, reset) - snap * 0.24;
        neckPitchX = isCroc ? 0 : lerp(0.28, 0.24, reset) - snap * 0.18;
        headPitchX = isCroc ? 0.04 * snap : lerp(-0.32, -0.22, reset) + snap * 0.12;
        jawOpen = u < 0.28
          ? lerp(isCroc ? 0.52 : 0.34, isCroc ? 0.02 : 0.42, u / 0.28)
          : lerp(isCroc ? 0.02 : 0.42, isCroc ? 0.04 : 0.02, (u - 0.28) / 0.72);
        browIntensity = lerp(1.0, 0.72, reset);
        pupilScaleX = lerp(0.54, 0.9, reset);
        earFlapL = isCroc ? 0 : lerp(-0.42, -0.28, reset);
        earFlapR = isCroc ? 0 : lerp(0.42, 0.28, reset);
        tailSwingY = Math.sin(u * Math.PI * 3) * (isCroc ? 0.44 : 0.3) * (1 - reset * 0.5);
        tailTipSwingY = Math.sin(u * Math.PI * 3 - 0.8) * 0.52 * (1 - reset * 0.5);
        drinkIntensity = isCroc ? 0.85 * snap + 0.35 * (1 - snap) : 0;
      }
    } else if (action === "walk_center") {
      phase = "creep_stalk";
      const u = (safeTime % Math.max(4, safeDur)) / Math.max(4, safeDur);
      forwardOffset = lerp(-0.65, 0.45, u);
      walkBlend = 1;
      walkCycleAngle = safeTime * 3.8 + seed;
      browIntensity = 0.6;
      jawOpen = 0.05;
    } else if (action === "sit_rest") {
      phase = "lock_gaze";
      bodyY = isCroc ? -0.04 : -0.2;
      headYawY = Math.sin(safeTime * 0.7 + seed) * 0.18;
      browIntensity = 0.45;
      pupilScaleX = 0.96;
      jawOpen = 0.02;
    } else if (action === "turn_away") {
      phase = "lock_gaze";
      yawOffset = 1.0 + Math.sin(safeTime * 0.6 + seed) * 0.1;
      headYawY = -0.35;
      browIntensity = 0.7;
    } else if (action === "cheer_hop") {
      phase = "lunge_settle";
      const hop = Math.abs(Math.sin(safeTime * 3.8 + seed));
      bodyY = hop * (isCroc ? 0.08 : 0.22);
      jawOpen = 0.28 * hop;
      browIntensity = 0.6;
    } else {
      // Calm alert predator idle breathing, staring forward
      phase = "lock_gaze";
      bodyY = isCroc ? -0.02 : -0.02 + breathWave * 0.015;
      headYawY = Math.sin(safeTime * 0.65 + seed) * 0.08;
      browIntensity = 0.72;
      pupilScaleX = 0.85;
      jawOpen = isCroc ? 0.06 + Math.max(0, breathWave) * 0.06 : 0.02;
      drinkIntensity = isCroc ? 0.28 : 0;
    }

    const strideAmp = (isCroc ? 0.24 : 0.34) * walkBlend;
    const kneeAmp = (isCroc ? 0.16 : 0.32) * walkBlend;
    const makePredLeg = (phaseShift: number): WildlifeLegPose => {
      const s = Math.sin(walkCycleAngle + phaseShift);
      const lift = Math.max(0, Math.cos(walkCycleAngle + phaseShift));
      return {
        hipPitchX: -s * strideAmp,
        kneePitchX: lift * kneeAmp,
      };
    };

    const legs: [WildlifeLegPose, WildlifeLegPose, WildlifeLegPose, WildlifeLegPose] =
      phase === "coil_ready" && !isCroc
        ? [
            { hipPitchX: -0.26, kneePitchX: 0.42 },
            { hipPitchX: -0.26, kneePitchX: 0.42 },
            { hipPitchX: 0.24, kneePitchX: 0.48 },
            { hipPitchX: 0.24, kneePitchX: 0.48 },
          ]
        : [
            makePredLeg(0),
            makePredLeg(Math.PI),
            makePredLeg(Math.PI + 0.18),
            makePredLeg(0.18),
          ];

    return {
      phase,
      cycleProgress: tPhase,
      forwardOffset,
      sideOffset,
      bodyY,
      bodyPitchX,
      bodyRollZ,
      yawOffset,
      breathScaleY: 1 + breathWave * 0.032,
      breathScaleXZ: 1 + breathWave * 0.02,
      neckPitchX,
      neckYawY,
      headPitchX,
      headYawY,
      headRollZ,
      trunkSegPitchX: [0, 0, 0, 0],
      trunkSwayZ: 0,
      earFlapL,
      earFlapR,
      tailSwingY,
      tailLiftX,
      legs,
      blinkScale,
      drinkIntensity: clamp01(drinkIntensity),
      jawOpen,
      browIntensity,
      pupilScaleX,
      tailTipSwingY,
      shadowScale: Math.max(0.75, 1.0 - Math.max(0, bodyY) * 0.45),
    };
  }

  if (characterId === "wildlife_tiger_cub" || characterId === "wildlife_monkey") {
    const isMonkey = characterId === "wildlife_monkey";
    const cycleDur = Math.max(5.8, Math.min(8.5, safeDur > 0 ? safeDur * 0.85 : 6.4));
    const tPhase = ((safeTime + seed * 0.42) % cycleDur) / cycleDur;
    const breathWave = Math.sin(safeTime * (isMonkey ? 3.4 : 2.8) + seed * 1.9);

    // Periodic cute Pixar eye blink
    const blinkCycle = (safeTime * 0.96 + seed * 1.41) % 3.6;
    let blinkScale = 1;
    if (blinkCycle > 3.4) {
      const bt = (blinkCycle - 3.4) / 0.2;
      blinkScale = Math.max(0.08, 1 - Math.sin(bt * Math.PI) * 0.92);
    }

    let phase: WildlifePlayPhase = "crouch_bow";
    let forwardOffset = 0;
    let sideOffset = 0;
    let bodyY = 0;
    let bodyPitchX = 0;
    let bodyRollZ = 0;
    let yawOffset = 0;
    let neckPitchX = 0;
    let neckYawY = 0;
    let headPitchX = 0;
    let headYawY = 0;
    let headRollZ = 0;
    let tailSwingY = Math.sin(safeTime * 5.2 + seed) * 0.42;
    let tailLiftX = isMonkey ? 0.35 : 0.45;
    let armRollL = 0;
    let armRollR = 0;
    let legFL: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    let legFR: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    let legBL: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };
    let legBR: WildlifeLegPose = { hipPitchX: 0, kneePitchX: 0 };

    if (action === "play_fight" || action === "cheer_hop" || action === "dance") {
      if (tPhase < 0.25) {
        // Phase 1: Excited crouch / play-bow wiggle
        phase = "crouch_bow";
        const u = tPhase / 0.25;
        const wiggle = Math.sin(u * Math.PI * 6) * 0.14;
        if (isMonkey) {
          bodyY = -0.05 + Math.abs(Math.sin(u * Math.PI * 4)) * 0.11;
          bodyPitchX = 0.22;
          bodyRollZ = wiggle * 0.85;
          headPitchX = -0.22;
          headRollZ = Math.sin(u * Math.PI * 2) * 0.16;
          forwardOffset = -0.14 + Math.sin(u * Math.PI) * 0.08;
          armRollL = 0.85 + Math.sin(u * Math.PI * 6) * 0.32;
          armRollR = -(0.85 - Math.sin(u * Math.PI * 6) * 0.32);
          legFL = { hipPitchX: -1.1 + Math.sin(u * Math.PI * 6) * 0.28, kneePitchX: -0.45 };
          legFR = { hipPitchX: -1.1 - Math.sin(u * Math.PI * 6) * 0.28, kneePitchX: -0.45 };
          legBL = { hipPitchX: 0.36, kneePitchX: 0.55 };
          legBR = { hipPitchX: 0.36, kneePitchX: 0.55 };
          tailSwingY = Math.sin(u * Math.PI * 8) * 0.55;
        } else {
          // Classic cute feline play-bow: chest low, rump up, tail wagging fast!
          bodyY = -0.075;
          bodyPitchX = 0.34;
          bodyRollZ = wiggle * 0.72;
          sideOffset = wiggle * 0.28;
          forwardOffset = -0.22;
          neckPitchX = -0.32;
          headPitchX = -0.12;
          headRollZ = Math.sin(u * Math.PI * 2) * 0.14;
          legFL = { hipPitchX: -0.58, kneePitchX: 0.35 };
          legFR = { hipPitchX: -0.58, kneePitchX: 0.35 };
          legBL = { hipPitchX: 0.12, kneePitchX: 0.15 };
          legBR = { hipPitchX: 0.12, kneePitchX: 0.15 };
          tailLiftX = 0.78 + Math.sin(u * Math.PI * 4) * 0.16;
          tailSwingY = Math.sin(u * Math.PI * 8) * 0.52;
        }
      } else if (tPhase < 0.52) {
        // Phase 2: Playful pounce hop & mid-air paw swat / joyful jump!
        phase = "pounce_hop";
        const u = (tPhase - 0.25) / 0.27;
        const arc = Math.sin(u * Math.PI);
        if (isMonkey) {
          bodyY = arc * 0.42;
          bodyPitchX = -0.18 * arc;
          bodyRollZ = Math.sin(u * Math.PI * 2) * 0.14;
          forwardOffset = lerp(-0.14, 0.26, smoothstep(0, 1, u));
          headPitchX = 0.14 * arc;
          armRollL = 1.45 + Math.sin(u * Math.PI * 4) * 0.22;
          armRollR = -(1.45 + Math.cos(u * Math.PI * 4) * 0.22);
          legFL = { hipPitchX: -2.25 * arc - 0.4, kneePitchX: -0.25 };
          legFR = { hipPitchX: -2.05 * arc - 0.4, kneePitchX: -0.25 };
          legBL = { hipPitchX: 0.55 * arc, kneePitchX: 0.42 };
          legBR = { hipPitchX: -0.25 * arc, kneePitchX: 0.55 };
          tailLiftX = 0.52 + arc * 0.22;
        } else {
          // Spring forward into adorable tiger cub pounce & double paw-bat!
          bodyY = arc * 0.36;
          bodyPitchX = lerp(-0.34, 0.18, u);
          forwardOffset = lerp(-0.22, 0.36, smoothstep(0, 1, u));
          neckPitchX = 0.08;
          headPitchX = -0.06;
          armRollL = 0.28 * arc;
          armRollR = -0.28 * arc;
          const bat = Math.sin(u * Math.PI * 4) * 0.22;
          legFL = { hipPitchX: -1.18 * arc + bat, kneePitchX: -0.35 };
          legFR = { hipPitchX: -1.18 * arc - bat, kneePitchX: -0.35 };
          legBL = { hipPitchX: 0.72 * arc, kneePitchX: 0.38 };
          legBR = { hipPitchX: 0.72 * arc, kneePitchX: 0.38 };
          tailLiftX = 0.36 - arc * 0.2;
          tailSwingY = Math.sin(u * Math.PI * 5) * 0.35;
        }
      } else if (tPhase < 0.76) {
        // Phase 3: Side-hop dodge & playful head tilt
        phase = "dodge_wiggle";
        const u = (tPhase - 0.52) / 0.24;
        const hop = Math.abs(Math.sin(u * Math.PI * 2));
        const sway = Math.sin(u * Math.PI * 2);
        forwardOffset = lerp(isMonkey ? 0.26 : 0.36, 0.04, smoothstep(0, 1, u));
        sideOffset = sway * (isMonkey ? 0.32 : 0.24);
        bodyY = hop * (isMonkey ? 0.22 : 0.16);
        bodyRollZ = sway * 0.18;
        yawOffset = sway * 0.32;
        headYawY = -sway * 0.24;
        headRollZ = -sway * 0.22;
        if (isMonkey) {
          armRollL = 0.95 + sway * 0.4;
          armRollR = -0.95 + sway * 0.4;
          legFL = { hipPitchX: -0.95 + sway * 0.55, kneePitchX: -0.35 };
          legFR = { hipPitchX: -0.95 - sway * 0.55, kneePitchX: -0.35 };
          legBL = { hipPitchX: sway * 0.45, kneePitchX: hop * 0.4 };
          legBR = { hipPitchX: -sway * 0.45, kneePitchX: hop * 0.4 };
        } else {
          legFL = { hipPitchX: sway * 0.45, kneePitchX: hop * 0.45 };
          legFR = { hipPitchX: -sway * 0.45, kneePitchX: hop * 0.45 };
          legBL = { hipPitchX: -sway * 0.42, kneePitchX: hop * 0.4 };
          legBR = { hipPitchX: sway * 0.42, kneePitchX: hop * 0.4 };
        }
        tailSwingY = sway * 0.6;
      } else {
        // Phase 4: Happy tumble-spin & spring back to start seamlessly
        phase = "tumble_cheer";
        const u = (tPhase - 0.76) / 0.24;
        const ease = smoothstep(0, 1, u);
        const hop = Math.abs(Math.sin(u * Math.PI * 2));
        forwardOffset = lerp(0.04, isMonkey ? -0.14 : -0.22, ease);
        bodyY = hop * 0.18;
        yawOffset = Math.sin(u * Math.PI * 2) * (isMonkey ? 0.55 : 0.42);
        headYawY = Math.sin(u * Math.PI * 2) * 0.22;
        headRollZ = Math.sin(u * Math.PI * 3) * 0.18;
        if (isMonkey) {
          armRollL = 1.2 + Math.sin(u * Math.PI * 6) * 0.28;
          armRollR = -(1.2 - Math.sin(u * Math.PI * 6) * 0.28);
          legFL = { hipPitchX: -1.45 - Math.sin(u * Math.PI * 6) * 0.35, kneePitchX: -0.3 };
          legFR = { hipPitchX: -1.45 + Math.sin(u * Math.PI * 6) * 0.35, kneePitchX: -0.3 };
        } else {
          const pawStep = Math.sin(u * Math.PI * 6) * 0.38;
          legFL = { hipPitchX: -pawStep, kneePitchX: Math.max(0, pawStep) * 0.5 };
          legFR = { hipPitchX: pawStep, kneePitchX: Math.max(0, -pawStep) * 0.5 };
          legBL = { hipPitchX: pawStep * 0.85, kneePitchX: Math.max(0, -pawStep) * 0.45 };
          legBR = { hipPitchX: -pawStep * 0.85, kneePitchX: Math.max(0, pawStep) * 0.45 };
        }
        tailSwingY = Math.sin(u * Math.PI * 6) * 0.58;
        tailLiftX = 0.62;
      }
    } else if (action === "walk_center") {
      phase = "pounce_hop";
      const walkA = safeTime * 5.2 + seed;
      const u = (safeTime % Math.max(3.5, safeDur)) / Math.max(3.5, safeDur);
      forwardOffset = lerp(-0.6, 0.45, u);
      bodyY = Math.abs(Math.sin(walkA)) * 0.08;
      const step = Math.sin(walkA) * 0.42;
      legFL = { hipPitchX: -step, kneePitchX: Math.max(0, Math.cos(walkA)) * 0.35 };
      legFR = { hipPitchX: step, kneePitchX: Math.max(0, -Math.cos(walkA)) * 0.35 };
      legBL = { hipPitchX: step, kneePitchX: Math.max(0, -Math.cos(walkA)) * 0.35 };
      legBR = { hipPitchX: -step, kneePitchX: Math.max(0, Math.cos(walkA)) * 0.35 };
    } else if (action === "sit_rest") {
      phase = "crouch_bow";
      bodyY = -0.14;
      bodyPitchX = isMonkey ? 0.08 : -0.16;
      headYawY = Math.sin(safeTime * 0.9 + seed) * 0.2;
      tailSwingY = Math.sin(safeTime * 1.8 + seed) * 0.26;
    } else if (action === "turn_away") {
      phase = "dodge_wiggle";
      yawOffset = 1.0 + Math.sin(safeTime * 0.7 + seed) * 0.14;
      headYawY = -0.22;
    } else if (action === "wave" || action === "talk") {
      phase = "tumble_cheer";
      armRollL = isMonkey ? 1.35 + Math.sin(safeTime * 5.5) * 0.25 : 0.22;
      legFL = { hipPitchX: isMonkey ? -2.0 + Math.sin(safeTime * 5.5) * 0.35 : -0.95 + Math.sin(safeTime * 5.5) * 0.25, kneePitchX: -0.2 };
      bodyY = Math.abs(Math.sin(safeTime * 3.0 + seed)) * 0.06;
      headRollZ = Math.sin(safeTime * 2.2 + seed) * 0.14;
    } else {
      // Gentle cute breathing bounce idle
      phase = "crouch_bow";
      bodyY = Math.abs(breathWave) * 0.025;
      headYawY = Math.sin(safeTime * 0.9 + seed) * 0.18;
      headRollZ = Math.sin(safeTime * 0.65 + seed) * 0.08;
      tailSwingY = Math.sin(safeTime * 2.8 + seed) * 0.32;
    }

    const shadowScale = Math.max(0.55, 1.0 - bodyY * 0.65);

    return {
      phase,
      cycleProgress: tPhase,
      forwardOffset,
      sideOffset,
      bodyY,
      bodyPitchX,
      bodyRollZ,
      yawOffset,
      breathScaleY: 1 + breathWave * 0.032,
      breathScaleXZ: 1 + breathWave * 0.018,
      neckPitchX,
      neckYawY,
      headPitchX,
      headYawY,
      headRollZ,
      trunkSegPitchX: [0, 0, 0, 0],
      trunkSwayZ: 0,
      earFlapL: Math.sin(safeTime * 3.2 + seed) * 0.06,
      earFlapR: -Math.sin(safeTime * 3.2 + seed) * 0.06,
      tailSwingY,
      tailLiftX,
      legs: [legFL, legFR, legBL, legBR],
      blinkScale,
      drinkIntensity: 0,
      shadowScale,
      armRollL,
      armRollR,
    };
  }

  if (characterId === "wildlife_eagle") {
    const cycleDur = Math.max(7.5, Math.min(12, Math.max(safeDur * 0.92, 9.0)));
    const tPhase = ((safeTime + seed * 0.55) % cycleDur) / cycleDur;
    const breathWave = Math.sin(safeTime * 2.2 + seed * 1.7);

    // Periodic natural blink
    const blinkCycle = (safeTime * 0.85 + seed * 1.13) % 4.4;
    let blinkScale = 1;
    if (blinkCycle > 4.18) {
      const bt = (blinkCycle - 4.18) / 0.22;
      blinkScale = Math.max(0.08, 1 - Math.sin(bt * Math.PI) * 0.92);
    }

    let phase: WildlifeFlightPhase = "soar_glide";
    let forwardOffset = 0;
    let sideOffset = 0;
    let bodyY = 1.68;
    let bodyPitchX = -0.05;
    let bodyRollZ = 0;
    let yawOffset = 0;
    let neckPitchX = 0.04;
    let neckYawY = 0;
    let headPitchX = 0.05;
    let headYawY = 0;
    let headRollZ = 0;
    let wingFlap = 0.12;
    let wingFold = 0.05;
    let wingSweep = 0.04;
    let tailFanScale = 1.15;

    if (action === "soar_glide" || action === "walk_drink" || action === "walk_center") {
      if (tPhase < 0.3) {
        // Phase 1: 3 strong slow majestic Pixar wingbeats climbing into thermal air
        phase = "wingbeat";
        const u = tPhase / 0.3;
        const beatEnvelope = Math.sin(u * Math.PI);
        const flapAngle = u * Math.PI * 6; // 3 full strokes
        const s = Math.sin(flapAngle);
        const lagged = Math.sin(flapAngle - 0.85);
        wingFlap = 0.12 + s * 0.56 * (0.55 + 0.45 * beatEnvelope);
        wingFold = -0.06 + lagged * 0.34 * beatEnvelope;
        wingSweep = 0.06 + Math.cos(flapAngle) * 0.08 * beatEnvelope;
        bodyY = 1.48 + smoothstep(0, 1, u) * 0.38 - s * 0.095 * beatEnvelope;
        bodyPitchX = -0.14 + Math.cos(flapAngle) * 0.05 * beatEnvelope;
        forwardOffset = lerp(-0.55, 0.25, smoothstep(0, 1, u));
        sideOffset = Math.sin(u * Math.PI) * -0.18;
        yawOffset = Math.sin(u * Math.PI * 0.9) * 0.16;
        bodyRollZ = -0.08 * Math.sin(u * Math.PI);
        tailFanScale = 0.96 + Math.max(0, -s) * 0.16;
        headYawY = Math.sin(safeTime * 1.1 + seed) * 0.12;
      } else if (tPhase < 0.72) {
        // Phase 2: Wide outstretched golden soar glide on thermal currents
        phase = "soar_glide";
        const u = (tPhase - 0.3) / 0.42;
        const thermalDrift = Math.sin(u * Math.PI);
        const gentleBob = Math.sin(u * Math.PI * 2 + seed) * 0.055;
        wingFlap = 0.13 + Math.sin(u * Math.PI * 2) * 0.045;
        wingFold = 0.075 + Math.cos(u * Math.PI * 2) * 0.025;
        wingSweep = 0.03 + thermalDrift * 0.04;
        bodyY = 1.86 + thermalDrift * 0.14 + gentleBob;
        bodyPitchX = -0.04 + Math.cos(u * Math.PI * 2) * 0.035;
        forwardOffset = lerp(0.25, 0.58, Math.sin(u * Math.PI * 0.85));
        sideOffset = lerp(-0.18, 0.42, smoothstep(0, 1, u));
        yawOffset = lerp(0.16, -0.34, smoothstep(0, 1, u));
        bodyRollZ = lerp(-0.08, 0.24, Math.sin(u * Math.PI));
        tailFanScale = 1.24 + Math.sin(u * Math.PI * 2) * 0.05;
        headYawY = Math.sin(u * Math.PI * 2) * 0.22;
        headRollZ = -bodyRollZ * 0.45;
      } else {
        // Phase 3: Graceful banked return arc to loop seamlessly
        phase = "bank_turn";
        const u = (tPhase - 0.72) / 0.28;
        const ease = smoothstep(0, 1, u);
        const returnFlap = Math.sin(u * Math.PI * 2) * 0.26 * Math.sin(u * Math.PI);
        wingFlap = 0.14 + returnFlap;
        wingFold = 0.06 + Math.sin(u * Math.PI * 2 - 0.6) * 0.14;
        wingSweep = 0.05;
        bodyY = lerp(1.86, 1.48, ease) + Math.sin(u * Math.PI) * 0.08;
        bodyPitchX = lerp(-0.03, -0.1, ease);
        forwardOffset = lerp(0.32, -0.55, ease);
        sideOffset = lerp(0.42, 0.0, ease);
        yawOffset = lerp(-0.34, 0.0, ease);
        bodyRollZ = Math.sin(u * Math.PI) * -0.26;
        tailFanScale = 1.12;
        headYawY = -0.18 * Math.sin(u * Math.PI);
      }
    } else if (action === "cheer_hop") {
      phase = "wingbeat";
      const flapAngle = safeTime * 7.2 + seed;
      wingFlap = 0.16 + Math.sin(flapAngle) * 0.65;
      wingFold = Math.sin(flapAngle - 0.7) * 0.36;
      bodyY = 1.72 + Math.abs(Math.sin(flapAngle * 0.5)) * 0.28;
      bodyPitchX = -0.2;
      tailFanScale = 1.28;
    } else if (action === "sit_rest") {
      phase = "soar_glide";
      wingFlap = -0.18 + breathWave * 0.03;
      wingFold = -0.35;
      bodyY = 1.12 + breathWave * 0.03;
      bodyPitchX = 0.06;
      tailFanScale = 0.88;
      headYawY = Math.sin(safeTime * 0.8 + seed) * 0.24;
    } else if (action === "turn_away") {
      phase = "bank_turn";
      yawOffset = 1.15 + Math.sin(safeTime * 0.7 + seed) * 0.12;
      bodyRollZ = -0.24;
      wingFlap = 0.16 + Math.sin(safeTime * 3.1 + seed) * 0.22;
      wingFold = 0.06;
      bodyY = 1.65 + Math.sin(safeTime * 1.4 + seed) * 0.08;
    } else {
      // Gentle heroic hover / slow spread-wing float for idle, wave, talk, bow, etc.
      phase = "soar_glide";
      const flapAngle = safeTime * 2.6 + seed;
      wingFlap = 0.12 + Math.sin(flapAngle) * 0.22;
      wingFold = 0.04 + Math.sin(flapAngle - 0.7) * 0.14;
      bodyY = 1.6 + Math.sin(safeTime * 1.6 + seed) * 0.1;
      bodyPitchX = -0.06 + Math.cos(flapAngle) * 0.04;
      headYawY = Math.sin(safeTime * 0.9 + seed) * 0.18;
      tailFanScale = 1.18;
    }

    const tailWave = Math.sin(safeTime * 2.1 + seed);
    const shadowScale = Math.max(0.45, 1.15 - (bodyY - 1.0) * 0.42);
    const tuckedLeg: WildlifeLegPose = { hipPitchX: 1.08, kneePitchX: 0.28 };

    return {
      phase,
      cycleProgress: tPhase,
      forwardOffset,
      sideOffset,
      bodyY,
      bodyPitchX,
      bodyRollZ,
      yawOffset,
      breathScaleY: 1 + breathWave * 0.025,
      breathScaleXZ: 1 + breathWave * 0.015,
      neckPitchX,
      neckYawY,
      headPitchX,
      headYawY,
      headRollZ,
      trunkSegPitchX: [0, 0, 0, 0],
      trunkSwayZ: 0,
      earFlapL: 0,
      earFlapR: 0,
      tailSwingY: tailWave * 0.06,
      tailLiftX: 0.08 + Math.sin(safeTime * 1.8 + seed) * 0.05,
      legs: [tuckedLeg, tuckedLeg, tuckedLeg, tuckedLeg],
      blinkScale,
      drinkIntensity: 0,
      wingFlapL: wingFlap,
      wingFlapR: -wingFlap,
      wingFoldL: wingFold,
      wingFoldR: -wingFold,
      wingSweepL: wingSweep,
      wingSweepR: -wingSweep,
      tailFanScale,
      shadowScale,
    };
  }

  const isElephant = characterId === "wildlife_elephant";

  // Use a natural ~9.5s cycle for deer and ~10.5s cycle for heavier elephant
  const baseCycleDur = isElephant ? 10.5 : 9.2;
  const cycleDur = Math.max(7.5, Math.min(12, Math.max(safeDur * 0.92, baseCycleDur)));
  const tPhase = ((safeTime + seed * 0.65) % cycleDur) / cycleDur;

  // Natural breathing wave
  const breathWave = Math.sin((safeTime * (isElephant ? 1.25 : 1.85)) + seed * 2.1);
  const breathAmp = isElephant ? 0.028 : 0.022;

  // Periodic natural eye blink
  const blinkCycle = (safeTime * 0.92 + seed * 1.37) % 3.9;
  let blinkScale = 1;
  if (blinkCycle > 3.68) {
    const bt = (blinkCycle - 3.68) / 0.22;
    blinkScale = Math.max(0.08, 1 - Math.sin(bt * Math.PI) * 0.92);
  }

  // Soft idle ear & tail motion
  const earWave = Math.sin(safeTime * (isElephant ? 1.1 : 2.3) + seed * 1.9);
  const earFlick = Math.pow(Math.max(0, Math.sin(safeTime * 0.72 + seed * 3.1)), 12);
  const tailWave = Math.sin(safeTime * (isElephant ? 1.5 : 2.6) + seed * 1.2);

  // Default standing calm pose
  let phase: WildlifeDrinkPhase = "raise_breathe";
  let forwardOffset = 0;
  let sideOffset = 0;
  let bodyY = 0;
  let bodyPitchX = 0;
  let bodyRollZ = 0;
  let yawOffset = 0;
  let neckPitchX = 0;
  let neckYawY = 0;
  let headPitchX = 0;
  let headYawY = 0;
  let headRollZ = 0;
  let trunkSegPitchX: [number, number, number, number] = isElephant
    ? [0.22, 0.34, 0.24, -0.32]
    : [0, 0, 0, 0];
  let trunkSwayZ = 0;
  let drinkIntensity = 0;
  let walkBlend = 0;
  let walkCycleAngle = safeTime * (isElephant ? 2.5 : 3.4) + seed;
  let extraBreathBoost = 1;

  if (action === "walk_drink") {
    const walkDist = isElephant ? 0.88 : 0.96;

    if (tPhase < 0.34) {
      // Phase 1: Slow peaceful walk toward water
      phase = "approach";
      const u = tPhase / 0.34;
      const eased = smoothstep(0, 1, u);
      forwardOffset = lerp(-walkDist, 0, eased);
      // Fade gait smoothly out as hooves settle at the shore
      walkBlend = smoothstep(0, 0.14, u) * (1 - smoothstep(0.76, 1.0, u));
      walkCycleAngle = u * Math.PI * (isElephant ? 4 : 5) + seed * 0.4;
      neckPitchX = lerp(0.04, 0.14, eased);
      headPitchX = Math.sin(walkCycleAngle * 2) * 0.035 * walkBlend;
      if (isElephant) {
        trunkSegPitchX = [
          0.26 + Math.sin(walkCycleAngle) * 0.06 * walkBlend,
          0.32 + Math.sin(walkCycleAngle - 0.5) * 0.08 * walkBlend,
          0.2,
          -0.25,
        ];
        trunkSwayZ = Math.sin(walkCycleAngle) * 0.06 * walkBlend;
      }
    } else if (tPhase < 0.46) {
      // Phase 2: Pause gently at water's edge & lower head / uncurl trunk down
      phase = "dip";
      const u = smoothstep(0, 1, (tPhase - 0.34) / 0.12);
      forwardOffset = 0;
      walkBlend = 0;
      if (isElephant) {
        // Elephant uncurls and lowers its long trunk cleanly to the water surface
        bodyPitchX = u * 0.06;
        neckPitchX = lerp(0.14, 0.24, u);
        headPitchX = lerp(0, 0.16, u);
        trunkSegPitchX = [
          lerp(0.26, 0.48, u),
          lerp(0.32, 0.06, u),
          lerp(0.2, -0.08, u),
          lerp(-0.25, -0.18, u),
        ];
        drinkIntensity = smoothstep(0.55, 1.0, u) * 0.7;
      } else {
        // Deer lowers its neck gracefully downward to reach the surface
        bodyY = -u * 0.045;
        bodyPitchX = u * 0.095;
        neckPitchX = lerp(0.14, 1.18, u);
        headPitchX = lerp(0, -0.44, u);
        drinkIntensity = smoothstep(0.6, 1.0, u) * 0.7;
      }
    } else if (tPhase < 0.72) {
      // Phase 3: Calm rhythmic sipping at water surface
      phase = "drink";
      const u = (tPhase - 0.46) / 0.26;
      const sipWave = Math.sin(u * Math.PI * (isElephant ? 4 : 6));
      forwardOffset = 0;
      walkBlend = 0;
      drinkIntensity = 0.65 + 0.35 * (0.5 + 0.5 * sipWave);
      // Slight gentle blink while sipping peacefully
      blinkScale = Math.min(blinkScale, 0.55 + 0.3 * Math.cos(u * Math.PI * 2));
      if (isElephant) {
        bodyPitchX = 0.06 + sipWave * 0.012;
        neckPitchX = 0.24 + sipWave * 0.02;
        headPitchX = 0.16 + sipWave * 0.025;
        trunkSegPitchX = [
          0.48 + sipWave * 0.04,
          0.06 + sipWave * 0.06,
          -0.08 - sipWave * 0.08,
          -0.18 - Math.abs(sipWave) * 0.22,
        ];
        trunkSwayZ = Math.sin(u * Math.PI * 2) * 0.035;
      } else {
        bodyY = -0.045 - sipWave * 0.008;
        bodyPitchX = 0.095 + sipWave * 0.015;
        neckPitchX = 1.18 + sipWave * 0.045;
        headPitchX = -0.44 - sipWave * 0.055;
      }
    } else {
      // Phase 4: Raise head/trunk slowly, deep calm breath, look gently around, soft settle
      phase = "raise_breathe";
      const u = (tPhase - 0.72) / 0.28;
      const lift = smoothstep(0, 0.48, u);
      const lookAround = Math.sin(smoothstep(0.35, 0.92, u) * Math.PI * 2) * 0.18;
      const returnBack = smoothstep(0.76, 1.0, u);
      // Gently step back / turn subtly as loop prepares for next peaceful approach
      forwardOffset = lerp(0, -walkDist, returnBack);
      walkBlend = Math.sin(returnBack * Math.PI) * 0.65;
      walkCycleAngle = returnBack * Math.PI * 2 + seed * 0.4;
      extraBreathBoost = 1.45;
      drinkIntensity = Math.max(0, 1 - lift * 2.2) * 0.3;

      if (isElephant) {
        bodyPitchX = lerp(0.06, 0, lift);
        neckPitchX = lerp(0.24, 0.04, lift);
        headPitchX = lerp(0.16, -0.08, lift) + breathWave * 0.02;
        headYawY = lookAround * 0.7;
        // Graceful slight trunk lift while breathing in fresh morning air
        const trunkLiftWave = Math.sin(smoothstep(0.2, 0.72, u) * Math.PI);
        trunkSegPitchX = [
          lerp(0.48, 0.14 - trunkLiftWave * 0.22, lift),
          lerp(0.06, 0.36 + trunkLiftWave * 0.12, lift),
          lerp(-0.08, 0.32, lift),
          lerp(-0.18, -0.28, lift),
        ];
        trunkSwayZ = lookAround * 0.32;
      } else {
        bodyY = lerp(-0.045, 0, lift);
        bodyPitchX = lerp(0.095, 0, lift);
        neckPitchX = lerp(1.18, -0.06, lift);
        headPitchX = lerp(-0.44, 0.06, lift) + breathWave * 0.02;
        headYawY = lookAround;
        neckYawY = lookAround * 0.42;
      }
    }
  } else if (action === "walk_center") {
    phase = "approach";
    const u = (safeTime % Math.max(3.5, safeDur)) / Math.max(3.5, safeDur);
    forwardOffset = lerp(-0.75, 0.45, u);
    walkBlend = 1;
    headYawY = Math.sin(safeTime * 0.9 + seed) * 0.1;
  } else if (action === "bow") {
    phase = "drink";
    const u = 0.5 + 0.5 * Math.sin(safeTime * 1.1 + seed);
    if (isElephant) {
      neckPitchX = 0.18 * u;
      trunkSegPitchX = [0.42 * u + 0.12, 0.18, 0.08, -0.2];
      drinkIntensity = u > 0.72 ? (u - 0.72) * 2.5 : 0;
    } else {
      neckPitchX = 1.05 * u;
      headPitchX = -0.36 * u;
      drinkIntensity = u > 0.72 ? (u - 0.72) * 2.5 : 0;
    }
  } else if (action === "sit_rest") {
    phase = "raise_breathe";
    bodyY = isElephant ? -0.18 : -0.28;
    headYawY = Math.sin(safeTime * 0.65 + seed) * 0.16;
    extraBreathBoost = 1.2;
  } else if (action === "turn_away") {
    phase = "raise_breathe";
    yawOffset = 0.95 + Math.sin(safeTime * 0.5 + seed) * 0.12;
    headYawY = -0.25;
  } else if (action === "cheer_hop") {
    phase = "raise_breathe";
    bodyY = Math.abs(Math.sin(safeTime * 3.8 + seed)) * (isElephant ? 0.08 : 0.16);
    headPitchX = -0.12;
    if (isElephant) {
      trunkSegPitchX = [-0.28, -0.24, -0.18, 0.18];
    }
  } else {
    // idle / wave / talk / dance / play_fight gentle calm breathing
    phase = "raise_breathe";
    headYawY = Math.sin(safeTime * 0.7 + seed) * 0.14;
    neckYawY = Math.sin(safeTime * 0.7 + seed - 0.3) * 0.06;
    if (action === "wave" || action === "talk") {
      headPitchX = Math.sin(safeTime * 2.1 + seed) * 0.06;
      if (isElephant) {
        trunkSegPitchX = [
          0.12 - Math.sin(safeTime * 2.1 + seed) * 0.18,
          0.22,
          0.2,
          -0.25,
        ];
      }
    }
  }

  // Natural quadruped diagonal gait kinematics (FL + BR paired, FR + BL paired)
  const strideAmp = (isElephant ? 0.24 : 0.34) * walkBlend;
  const kneeAmp = (isElephant ? 0.18 : 0.38) * walkBlend;
  const makeLeg = (phaseShift: number): WildlifeLegPose => {
    const s = Math.sin(walkCycleAngle + phaseShift);
    const lift = Math.max(0, Math.cos(walkCycleAngle + phaseShift));
    return {
      hipPitchX: -s * strideAmp,
      kneePitchX: lift * kneeAmp,
    };
  };

  const legs: [WildlifeLegPose, WildlifeLegPose, WildlifeLegPose, WildlifeLegPose] = [
    makeLeg(0),
    makeLeg(Math.PI),
    makeLeg(Math.PI + 0.18),
    makeLeg(0.18),
  ];

  // Subtle vertical body bob & side roll during walk
  if (walkBlend > 0.01) {
    bodyY += Math.abs(Math.sin(walkCycleAngle)) * (isElephant ? 0.022 : 0.036) * walkBlend;
    bodyRollZ = Math.sin(walkCycleAngle) * (isElephant ? 0.025 : 0.018) * walkBlend;
    sideOffset = Math.sin(walkCycleAngle) * 0.015 * walkBlend;
  }

  const earBaseAmp = isElephant ? 0.16 : 0.07;
  const earFlapL = earBaseAmp * earWave + earFlick * (isElephant ? 0.22 : 0.18);
  const earFlapR = -(earBaseAmp * earWave + earFlick * (isElephant ? 0.2 : 0.14));

  return {
    phase,
    cycleProgress: tPhase,
    forwardOffset,
    sideOffset,
    bodyY,
    bodyPitchX,
    bodyRollZ,
    yawOffset,
    breathScaleY: 1 + breathWave * breathAmp * extraBreathBoost,
    breathScaleXZ: 1 + breathWave * breathAmp * 0.55 * extraBreathBoost,
    neckPitchX,
    neckYawY,
    headPitchX,
    headYawY,
    headRollZ,
    trunkSegPitchX,
    trunkSwayZ,
    earFlapL,
    earFlapR,
    tailSwingY: tailWave * (isElephant ? 0.22 : 0.28),
    tailLiftX: isElephant ? 0.18 : 0.12 + Math.abs(tailWave) * 0.1,
    legs,
    blinkScale,
    drinkIntensity: clamp01(drinkIntensity),
  };
}

export interface WildlifeNavWalkInput {
  traveledAccum: number;
  facingSpeed: number;
  steerAngle: number;
  turning: boolean;
  timeSec: number;
  phaseOffset?: number;
}

/**
 * Overlays lively, species-appropriate leg/arm/wing/spine walking gestures onto any
 * wildlife or Khmer vignette WildlifePose when driven by «ចលនាដើរ & ចៀសវត្ថុ».
 */
export function applyWalkGaitToWildlifePose(
  characterId: Story3DWildlifeCharacterId,
  pose: WildlifePose,
  nav: WildlifeNavWalkInput
): WildlifePose {
  const dirSign = nav.facingSpeed >= -0.05 ? 1 : -1;
  const moveAmt = Math.min(1, Math.abs(nav.facingSpeed) * 1.15);
  const strideAmt = Math.max(moveAmt, nav.turning ? 0.52 : 0);
  if (strideAmt <= 0.02) return pose;

  const freq =
    characterId === "wildlife_elephant" || characterId === "wildlife_elephant_family"
      ? 3.8
      : characterId === "wildlife_crocodile"
        ? 4.6
        : characterId === "wildlife_rabbit"
          ? 7.2
          : characterId === "wildlife_khmer_kite_boy"
            ? 5.8
            : 5.6;

  const offset = nav.phaseOffset ?? 0;
  // Blend to wall-clock stepping during in-place 180°/360° turns so feet never freeze
  const phase =
    moveAmt > 0.18
      ? nav.traveledAccum * freq * dirSign + offset
      : nav.timeSec * (freq * 1.35) + offset;

  const s0 = Math.sin(phase);
  const s1 = Math.sin(phase + Math.PI);
  const s2 = Math.sin(phase + Math.PI + 0.18);
  const s3 = Math.sin(phase + 0.18);

  const steerRoll = -nav.steerAngle * Math.max(0.28, strideAmt) * 0.14;
  pose.forwardOffset = 0;

  // Flying birds: lively wing flaps + tucked/stepping legs + tail fan
  if (
    characterId === "wildlife_eagle" ||
    characterId === "wildlife_owl" ||
    characterId === "wildlife_bird_family"
  ) {
    const flap = Math.sin(phase * 1.35) * 0.58 * strideAmt;
    pose.wingFlapL = (pose.wingFlapL ?? 0.12) * 0.25 + flap;
    pose.wingFlapR = (pose.wingFlapR ?? -0.12) * 0.25 - flap;
    pose.wingFoldL = 0.22 * strideAmt + Math.cos(phase * 1.35) * 0.26 * strideAmt;
    pose.wingFoldR = -0.22 * strideAmt - Math.cos(phase * 1.35) * 0.26 * strideAmt;
    pose.legs[0] = { hipPitchX: s0 * 0.28 * strideAmt, kneePitchX: Math.max(0, Math.cos(phase)) * 0.24 * strideAmt };
    pose.legs[1] = { hipPitchX: s1 * 0.28 * strideAmt, kneePitchX: Math.max(0, -Math.cos(phase)) * 0.24 * strideAmt };
    pose.bodyY += Math.abs(Math.sin(phase * 1.35)) * 0.08 * strideAmt;
    pose.bodyRollZ += steerRoll * 1.6;
    pose.headYawY += nav.steerAngle * 0.35;
    pose.tailSwingY += Math.sin(phase * 0.7) * 0.18 * strideAmt;
    return pose;
  }

  // Serpentine slither: 4-segment S-wave spine + head sway
  if (characterId === "wildlife_snake") {
    pose.spineWaves = [
      Math.sin(phase) * 0.34 * strideAmt,
      Math.sin(phase - 0.9) * 0.38 * strideAmt,
      Math.sin(phase - 1.8) * 0.42 * strideAmt,
      Math.sin(phase - 2.7) * 0.36 * strideAmt,
    ];
    pose.headYawY += Math.sin(phase + 0.5) * 0.22 * strideAmt + nav.steerAngle * 0.4;
    pose.bodyRollZ += steerRoll * 0.7;
    pose.tongueOut = Math.max(pose.tongueOut ?? 0, Math.max(0, Math.sin(phase * 0.9)) * 0.7 * strideAmt);
    return pose;
  }

  // Khmer kite boy: crisp bipedal leg stride + opposite arm swing + fluttering krama
  if (characterId === "wildlife_khmer_kite_boy") {
    const stride = 0.62 * strideAmt;
    const knee = 0.58 * strideAmt;
    pose.legs[0] = {
      hipPitchX: -s0 * stride,
      kneePitchX: Math.max(0, Math.cos(phase)) * knee,
    };
    pose.legs[1] = {
      hipPitchX: -s1 * stride,
      kneePitchX: Math.max(0, -Math.cos(phase)) * knee,
    };
    pose.armSwingL = s0 * 0.62 * strideAmt;
    pose.armSwingR = -0.35 + s1 * 0.48 * strideAmt;
    pose.bodyY += Math.abs(Math.sin(phase)) * 0.055 * strideAmt;
    pose.bodyPitchX = (pose.bodyPitchX ?? 0) * 0.4 + 0.06 * dirSign * strideAmt;
    pose.bodyRollZ += Math.cos(phase) * 0.045 * strideAmt + steerRoll;
    pose.kramaWave = (pose.kramaWave ?? 0) + Math.sin(phase * 1.4) * 0.25 * strideAmt;
    pose.headYawY += nav.steerAngle * 0.35;
    return pose;
  }

  // Seated Khmer vignette characters: soft rhythmic sway & gesture nod
  if (
    characterId === "wildlife_khmer_girl_sampeah" ||
    characterId === "wildlife_grandma_child" ||
    characterId === "wildlife_youth_rain" ||
    characterId === "wildlife_child_rain"
  ) {
    pose.bodyY += Math.abs(Math.sin(phase)) * 0.03 * strideAmt;
    pose.bodyRollZ += Math.sin(phase) * 0.045 * strideAmt + steerRoll;
    pose.headPitchX += Math.sin(phase * 2) * 0.05 * strideAmt;
    pose.headYawY += nav.steerAngle * 0.35;
    pose.armSwingL = (pose.armSwingL ?? 0) + Math.sin(phase) * 0.28 * strideAmt;
    pose.armSwingR = (pose.armSwingR ?? 0) - Math.sin(phase) * 0.28 * strideAmt;
    return pose;
  }

  // Quadruped mammals & crocodile: lively diagonal trot with hip swing + knee lift
  const isElephant =
    characterId === "wildlife_elephant" || characterId === "wildlife_elephant_family";
  const isCroc = characterId === "wildlife_crocodile";
  const isSmallHop =
    characterId === "wildlife_rabbit" ||
    characterId === "wildlife_monkey" ||
    characterId === "wildlife_tiger_cub";

  const hipAmp = (isElephant ? 0.34 : isCroc ? 0.42 : isSmallHop ? 0.62 : 0.52) * strideAmt;
  const kneeAmp = (isElephant ? 0.28 : isCroc ? 0.30 : isSmallHop ? 0.58 : 0.46) * strideAmt;

  pose.legs[0] = {
    hipPitchX: -s0 * hipAmp,
    kneePitchX: Math.max(0, Math.cos(phase)) * kneeAmp,
  };
  pose.legs[1] = {
    hipPitchX: -s1 * hipAmp,
    kneePitchX: Math.max(0, -Math.cos(phase)) * kneeAmp,
  };
  pose.legs[2] = {
    hipPitchX: -s2 * hipAmp,
    kneePitchX: Math.max(0, -Math.cos(phase + 0.18)) * kneeAmp,
  };
  pose.legs[3] = {
    hipPitchX: -s3 * hipAmp,
    kneePitchX: Math.max(0, Math.cos(phase + 0.18)) * kneeAmp,
  };

  if (characterId === "wildlife_monkey" || characterId === "wildlife_tiger_cub") {
    pose.armRollL = Math.sin(phase) * 0.14 * strideAmt;
    pose.armRollR = -Math.sin(phase) * 0.14 * strideAmt;
  }
  if (isElephant) {
    pose.trunkSwayZ += Math.sin(phase * 0.85) * 0.18 * strideAmt;
    pose.earFlapL += Math.sin(phase) * 0.16 * strideAmt;
    pose.earFlapR -= Math.sin(phase) * 0.16 * strideAmt;
  }

  pose.bodyY +=
    Math.abs(Math.sin(phase)) * (isElephant ? 0.032 : isCroc ? 0.025 : isSmallHop ? 0.075 : 0.05) * strideAmt;
  pose.bodyPitchX += Math.cos(phase * 2) * (isSmallHop ? 0.06 : 0.032) * strideAmt;
  pose.bodyRollZ += Math.sin(phase) * (isCroc ? 0.09 : 0.045) * strideAmt + steerRoll;
  pose.tailSwingY += Math.sin(phase) * (isCroc ? 0.42 : 0.28) * strideAmt;
  pose.headPitchX += Math.abs(Math.cos(phase)) * 0.05 * strideAmt;
  pose.headYawY += nav.steerAngle * 0.35 + Math.sin(phase * 0.5) * 0.05 * strideAmt;

  return pose;
}

