export type PromptAssemblerCategory = "romance" | "competition" | "commercial";

export type PromptAssemblerPresetId =
  | "comm_01_craving_pour"
  | "comp_01_coiled_launch"
  | "rom_01_hesitant_reach";

export type PromptRuleStatus = "pass" | "warn" | "fail";

export type PromptRuleId = "rule_1_single_urge" | "rule_2_pre_contact_lock" | "rule_3_camera_sync";

export interface PromptAssemblerSubject {
  description: string;
  target_object_or_person: string;
}

export interface PromptAssemblerEmotionAndUrge {
  core_emotion: string;
  action_urge: string;
  micro_expression: string;
  anticipation_cue: string;
}

export interface PromptAssemblerBodyMechanics {
  posture: string;
  hands_and_arms: string;
  motion_pacing: string;
}

export interface PromptAssemblerCinematography {
  shot_type: string;
  camera_movement: string;
  lighting: string;
  realism_guardrails: string[];
}

export interface PromptAssemblerSpec {
  schema_version: "1.0";
  scene_id: string;
  category: PromptAssemblerCategory;
  subject: PromptAssemblerSubject;
  emotion_and_urge: PromptAssemblerEmotionAndUrge;
  body_mechanics: PromptAssemblerBodyMechanics;
  cinematography: PromptAssemblerCinematography;
  negative_prompt: string;
  compiled_prompt: string;
}

export interface PromptRuleCheckResult {
  id: PromptRuleId;
  labelKm: string;
  labelEn: string;
  status: PromptRuleStatus;
  messageKm: string;
}

export interface PromptAssemblerRuleReport {
  overallStatus: PromptRuleStatus;
  checks: PromptRuleCheckResult[];
}

export interface PromptAssemblerCompileResult {
  compiled_prompt: string;
  negative_prompt: string;
  assembledSpec: PromptAssemblerSpec;
  ruleReport: PromptAssemblerRuleReport;
  notesKm: string[];
}

export interface Story3DSceneSnapshotForAssembler {
  id: string;
  titleKm: string;
  backgroundId: string;
  backgroundLabelKm: string;
  backgroundPromptHint: string;
  cameraPreset: string;
  cameraFraming?: string;
  subtitleText: string;
  speakerName?: string;
  speakerEmotion?: string;
  speakerEmotionPrompt?: string;
  speakerAction?: string;
  speakerActionPrompt?: string;
  targetLabel?: string;
}

export const PROMPT_ASSEMBLER_RULES_META: ReadonlyArray<{
  id: PromptRuleId;
  code: string;
  titleEn: string;
  titleKm: string;
  bodyKm: string;
  bodyEn: string;
}> = [
  {
    id: "rule_1_single_urge",
    code: "Rule 1",
    titleEn: "Single Urge",
    titleKm: "រក្សា action_urge តែមួយ",
    bodyKm: "រក្សា action_urge តែមួយក្នុង ១ ឈុត ដើម្បីកុំឱ្យកាយវិការបែកខ្ញែក។",
    bodyEn: "Keep only one action_urge per scene so gestures stay focused and never scatter.",
  },
  {
    id: "rule_2_pre_contact_lock",
    code: "Rule 2",
    titleEn: "Pre-contact Lock",
    titleKm: "ភ្ជាប់ anticipation_cue ជាមួយ hands_and_arms",
    bodyKm:
      "ភ្ជាប់ anticipation_cue ជាមួយ hands_and_arms (ឧ. ម្រាមដៃកំពុងបើក/ស្ទាបមុនប៉ះ) ជំនួសឱ្យការប្រាប់ត្រឹមថា «សប្បាយចិត្ត»។",
    bodyEn:
      "Lock anticipation_cue directly with hands_and_arms (e.g., fingers opening or hovering just before contact) instead of vague emotion labels like 'happy'.",
  },
  {
    id: "rule_3_camera_sync",
    code: "Rule 3",
    titleEn: "Camera Sync",
    titleKm: "ស៊ីសង្វាក់ល្បឿនកាមេរ៉ា និងចលនា",
    bodyKm:
      "បើ motion_pacing ជា micro-movement កុំប្រើ fast whip camera លើកលែងតែជា transition នៅចុង clip។",
    bodyEn:
      "If motion_pacing is a micro-movement, do not use a fast whip camera except as a transition at the end of the clip.",
  },
];

export const PROMPT_ASSEMBLER_SYSTEM_RULE = [
  "You are a cinematic prompt assembler converting schema_version 1.0 JSON into a single cohesive compiled_prompt string.",
  "Follow these 3 strict System Rules:",
  "Rule 1 (Single Urge): Keep only ONE action_urge per scene so gestures never scatter. (រក្សា action_urge តែមួយក្នុង ១ ឈុត ដើម្បីកុំឱ្យកាយវិការបែកខ្ញែក។)",
  "Rule 2 (Pre-contact Lock): Lock anticipation_cue together with hands_and_arms (e.g., fingers opening or hovering just before contact) instead of vague emotion labels like 'happy' / «សប្បាយចិត្ត». (ភ្ជាប់ anticipation_cue ជាមួយ hands_and_arms ជំនួសឱ្យការប្រាប់ត្រឹមថា «សប្បាយចិត្ត»។)",
  "Rule 3 (Camera Sync): If motion_pacing is a micro-movement, do NOT use a fast whip camera except as an explicit transition at the end of the clip. (បើ motion_pacing ជា micro-movement កុំប្រើ fast whip camera លើកលែងតែជា transition នៅចុង clip។)",
  "Always include realism_guardrails naturally, avoid inventing extra characters or plot beats, and keep negative_prompt crisp and free of buzzword bloat.",
].join("\n");

export const PROMPT_ASSEMBLER_SCHEMA_TEMPLATE: PromptAssemblerSpec = {
  schema_version: "1.0",
  scene_id: "string",
  category: "romance",
  subject: {
    description: "age, build, wardrobe, authentic skin texture",
    target_object_or_person: "what the urge is aimed at",
  },
  emotion_and_urge: {
    core_emotion: "string",
    action_urge: "the specific thing they want to do next",
    micro_expression: "eyes, brows, mouth, breathing cue",
    anticipation_cue: "pre-contact / pre-motion signal",
  },
  body_mechanics: {
    posture: "torso angle, weight shift, center of gravity",
    hands_and_arms: "exact finger/arm readiness",
    motion_pacing: "slow deliberate | micro-movement | explosive coil",
  },
  cinematography: {
    shot_type: "close-up | medium | tracking",
    camera_movement: "static | handheld | push-in | whip",
    lighting: "natural directional | golden hour | rim light",
    realism_guardrails: ["unretouched skin", "natural pores", "no plastic smoothing"],
  },
  negative_prompt: "posed smile, stiff mannequin, telepathic eye contact, CGI gloss",
  compiled_prompt: "auto-assembled string from fields above",
};

export const PROMPT_ASSEMBLER_RAW_TEMPLATE_OBJECT = {
  schema_version: "1.0",
  scene_id: "string",
  category: "romance | competition | commercial",
  subject: {
    description: "age, build, wardrobe, authentic skin texture",
    target_object_or_person: "what the urge is aimed at",
  },
  emotion_and_urge: {
    core_emotion: "string",
    action_urge: "the specific thing they want to do next",
    micro_expression: "eyes, brows, mouth, breathing cue",
    anticipation_cue: "pre-contact / pre-motion signal",
  },
  body_mechanics: {
    posture: "torso angle, weight shift, center of gravity",
    hands_and_arms: "exact finger/arm readiness",
    motion_pacing: "slow deliberate | micro-movement | explosive coil",
  },
  cinematography: {
    shot_type: "close-up | medium | tracking",
    camera_movement: "static | handheld | push-in | whip",
    lighting: "natural directional | golden hour | rim light",
    realism_guardrails: ["unretouched skin", "natural pores", "no plastic smoothing"],
  },
  negative_prompt: "posed smile, stiff mannequin, telepathic eye contact, CGI gloss",
  compiled_prompt: "auto-assembled string from fields above",
} as const;

export const PROMPT_ASSEMBLER_PRESETS: Record<PromptAssemblerPresetId, PromptAssemblerSpec> = {
  comm_01_craving_pour: {
    schema_version: "1.0",
    scene_id: "comm_01_craving_pour",
    category: "commercial",
    subject: {
      description: "man in early 30s, linen overshirt, clean casual grooming, realistic hands",
      target_object_or_person: "chilled glass bottle with condensation on a bar counter",
    },
    emotion_and_urge: {
      core_emotion: "refreshed craving and quiet confidence",
      action_urge: "wants to grab the cold bottle and pour immediately",
      micro_expression: "slight approving smirk, relaxed squint, unhurried exhale",
      anticipation_cue: "thumb and fingers opening to span the bottle circumference",
    },
    body_mechanics: {
      posture: "angled 3/4 toward counter, hip resting lightly, calm core",
      hands_and_arms: "forearm gliding in, fingers splayed naturally just short of glass",
      motion_pacing: "smooth confident arc, crisp stop",
    },
    cinematography: {
      shot_type: "medium hero insert",
      camera_movement: "smooth slider arc matching hand reach",
      lighting: "clean daylight key + subtle specular highlight on condensation",
      realism_guardrails: [
        "authentic knuckle creases",
        "true condensation physics",
        "no artificial product glow",
      ],
    },
    negative_prompt: "awkward catalog pointing, overly wide fake smile, plastic hands",
    compiled_prompt:
      "Smooth medium hero shot, man in early 30s in a linen overshirt leaning slightly toward a bar counter, relaxed smirk and craved gaze locked on a chilled condensation-covered bottle, hand gliding in with fingers splayed to grip just before contact, clean daylight and crisp rim highlights, commercial realism.",
  },
  comp_01_coiled_launch: {
    schema_version: "1.0",
    scene_id: "comp_01_coiled_launch",
    category: "competition",
    subject: {
      description: "sprinter or athlete in mid-20s, sweat sheen, chalked hands, focused grit",
      target_object_or_person: "starting line / opponent's lane",
    },
    emotion_and_urge: {
      core_emotion: "contained fury and total lock-in",
      action_urge: "wants to explode forward the instant the signal drops",
      micro_expression: "jaw clenched, brow pulled low, tunnel-vision gaze",
      anticipation_cue: "micro-twitch in calf and shoulder muscles, nostrils slightly flared",
    },
    body_mechanics: {
      posture: "low coiled crouch, weight loaded onto balls of feet and fingertips",
      hands_and_arms: "opposite arm cocked back, knuckles tense against track",
      motion_pacing: "micro-vibration before explosive launch",
    },
    cinematography: {
      shot_type: "low-angle medium close-up",
      camera_movement: "slight handheld tension, rapid whip-pan readiness",
      lighting: "harsh stadium overhead + crisp rim light on sweat",
      realism_guardrails: ["real sweat droplets", "tendon tension", "no motion-blur smear on face"],
    },
    negative_prompt: "relaxed grin, floating posture, CGI armor sheen",
    compiled_prompt:
      "Low-angle medium close-up of an athlete in mid-20s coiled at the starting line, sweat sheen and real skin texture, jaw clenched, tunnel-vision gaze locked ahead, weight loaded onto fingertips and balls of feet with a subtle pre-launch muscle tension, harsh stadium rim light, handheld documentary realism.",
  },
  rom_01_hesitant_reach: {
    schema_version: "1.0",
    scene_id: "rom_01_hesitant_reach",
    category: "romance",
    subject: {
      description: "woman in late 20s, knit cardigan, natural flyaway hair, unretouched skin",
      target_object_or_person: "partner's resting hand across a cafe table",
    },
    emotion_and_urge: {
      core_emotion: "tender longing mixed with shyness",
      action_urge: "wants to close the distance and hold their hand",
      micro_expression: "softly parted lips, glistening eyes flicking from hand to face",
      anticipation_cue: "slow intake of breath, index finger hovering 2cm above knuckles",
    },
    body_mechanics: {
      posture: "leaning gently across table, shoulders relaxed and uncrossed",
      hands_and_arms: "palm slightly curved inward, forearm anchored on wood",
      motion_pacing: "slow deliberate, subtle chest rise",
    },
    cinematography: {
      shot_type: "tight two-shot / over-shoulder insert",
      camera_movement: "very slow push-in",
      lighting: "late afternoon window light, warm bokeh",
      realism_guardrails: ["natural pores", "authentic fabric creases", "no melodramatic overacting"],
    },
    negative_prompt: "staged embrace, glossy airbrushed skin, rigid arms",
    compiled_prompt:
      "Tight candid two-shot, woman in late 20s wearing a knit cardigan leaning gently across a cafe table, eyes flicking from her partner's hand to their face with softly parted lips, slow intake of breath, palm curved inward with fingers hovering just above their knuckles before contact, slow push-in, warm late afternoon window light, unretouched skin, 35mm film grain.",
  },
};

export const PROMPT_ASSEMBLER_PRESET_LIST: ReadonlyArray<{
  id: PromptAssemblerPresetId;
  labelKm: string;
  categoryLabelKm: string;
}> = [
  { id: "comm_01_craving_pour", labelKm: "ពាណិជ្ជកម្ម · ចាក់ដបត្រជាក់", categoryLabelKm: "commercial" },
  { id: "comp_01_coiled_launch", labelKm: "ប្រកួត · ចេញដំណើររត់", categoryLabelKm: "competition" },
  { id: "rom_01_hesitant_reach", labelKm: "ស្នេហា · លូកដៃស្ទាក់ស្ទើរ", categoryLabelKm: "romance" },
];

function cleanStr(val: unknown, maxLen = 600, fallback = ""): string {
  if (typeof val !== "string") return fallback;
  const trimmed = val.replace(/\r\n/g, "\n").trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function cleanCategory(val: unknown): PromptAssemblerCategory {
  if (typeof val !== "string") return "romance";
  const firstToken = val.split("|")[0]?.trim().toLowerCase() ?? "";
  if (firstToken === "romance" || firstToken.includes("rom")) return "romance";
  if (firstToken === "competition" || firstToken.includes("comp")) return "competition";
  if (firstToken === "commercial" || firstToken.includes("comm")) return "commercial";
  const lower = val.toLowerCase();
  if (lower.includes("romance") || lower.includes("rom")) return "romance";
  if (lower.includes("competition") || lower.includes("comp")) return "competition";
  if (lower.includes("commercial") || lower.includes("comm")) return "commercial";
  return "romance";
}

function cleanGuardrails(val: unknown): string[] {
  if (!Array.isArray(val)) return ["unretouched skin", "natural pores", "no plastic smoothing"];
  const items = val
    .map((item) => cleanStr(item, 120))
    .filter(Boolean)
    .slice(0, 12);
  return items.length > 0 ? items : ["unretouched skin", "natural pores", "no plastic smoothing"];
}

export function clonePromptAssemblerSpec(spec: PromptAssemblerSpec): PromptAssemblerSpec {
  return {
    schema_version: "1.0",
    scene_id: spec.scene_id,
    category: spec.category,
    subject: { ...spec.subject },
    emotion_and_urge: { ...spec.emotion_and_urge },
    body_mechanics: { ...spec.body_mechanics },
    cinematography: {
      ...spec.cinematography,
      realism_guardrails: [...spec.cinematography.realism_guardrails],
    },
    negative_prompt: spec.negative_prompt,
    compiled_prompt: spec.compiled_prompt,
  };
}

export function normalizePromptAssemblerSpec(raw: unknown): PromptAssemblerSpec {
  const obj = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const subject =
    obj.subject && typeof obj.subject === "object" ? (obj.subject as Record<string, unknown>) : {};
  const emo =
    obj.emotion_and_urge && typeof obj.emotion_and_urge === "object"
      ? (obj.emotion_and_urge as Record<string, unknown>)
      : {};
  const body =
    obj.body_mechanics && typeof obj.body_mechanics === "object"
      ? (obj.body_mechanics as Record<string, unknown>)
      : {};
  const cine =
    obj.cinematography && typeof obj.cinematography === "object"
      ? (obj.cinematography as Record<string, unknown>)
      : {};

  return {
    schema_version: "1.0",
    scene_id: cleanStr(obj.scene_id, 120, "scene_01_custom"),
    category: cleanCategory(obj.category),
    subject: {
      description: cleanStr(subject.description, 450, ""),
      target_object_or_person: cleanStr(subject.target_object_or_person, 300, ""),
    },
    emotion_and_urge: {
      core_emotion: cleanStr(emo.core_emotion, 240, ""),
      action_urge: cleanStr(emo.action_urge, 320, ""),
      micro_expression: cleanStr(emo.micro_expression, 320, ""),
      anticipation_cue: cleanStr(emo.anticipation_cue, 320, ""),
    },
    body_mechanics: {
      posture: cleanStr(body.posture, 320, ""),
      hands_and_arms: cleanStr(body.hands_and_arms, 320, ""),
      motion_pacing: cleanStr(body.motion_pacing, 240, ""),
    },
    cinematography: {
      shot_type: cleanStr(cine.shot_type, 200, ""),
      camera_movement: cleanStr(cine.camera_movement, 240, ""),
      lighting: cleanStr(cine.lighting, 260, ""),
      realism_guardrails: cleanGuardrails(cine.realism_guardrails),
    },
    negative_prompt: cleanStr(obj.negative_prompt, 500, ""),
    compiled_prompt: cleanStr(obj.compiled_prompt, 1600, ""),
  };
}

const MULTI_URGE_CONNECTOR_RE =
  /(?:;|\bthen\b|\bafter that\b|\bfollowed by\b|\balso wants to\b|\bmeanwhile\b|\band then\b|ហើយបន្ទាប់មក|បន្ទាប់មក|ព្រមទាំងចង់|ម្យ៉ាងទៀត)/i;

const GENERIC_EMOTION_ONLY_RE =
  /^(?:very\s+|so\s+|really\s+|just\s+|feeling\s+|looks?\s+|seems?\s+)?(?:happy|sad|angry|excited|scared|surprised|nervous|calm|nice|good|bad|smiling|smile|love|joy|សប្បាយចិត្ត|សប្បាយ|ខឹង|សោកសៅ|ភ័យ|ភ្ញាក់ផ្អើល|រីករាយ|ញញឹម|ធម្មតា)[.!?\s]*$/i;

const PHYSICAL_HAND_CUE_RE =
  /(?:finger|thumb|palm|knuckle|wrist|hand|arm|forearm|elbow|shoulder|grip|hover|splay|open|curl|reach|pinch|clench|tense|twitch|breath|inhale|exhale|nostril|calf|muscle|weight|leaning|anchored|ម្រាមដៃ|ដៃ|បាតដៃ|ស្មា|ដង្ហើម|កាន់|ស្ទាប|បើក|កែងដៃ|សាច់ដុំ)/i;

const MICRO_PACING_RE = /\bmicro[\s-]?(?:movement|vibration|motion|beat|shift|gesture)\b|ចលនាតូច|ញ័រតិច/i;

const WHIP_CAMERA_RE = /\bwhip(?:[\s-]?pan)?\b|បង្វិលកាមេរ៉ាលឿន/i;

const END_CLIP_TRANSITION_RE =
  /(?:end[\s-]?of[\s-]?clip|clip[\s-]?end|end transition|transition at (?:the )?end|outro transition|exit whip|ចុង\s*clip|ប្តូរឈុតចុង)/i;

const WHIP_READINESS_RE = /\breadiness\b|\bready\b|\bprepared?\b|\bstandby\b/i;

export function extractPrimaryActionUrge(rawUrge: string): string {
  const cleaned = rawUrge.trim();
  if (!cleaned) return "";
  const parts = cleaned
    .split(MULTI_URGE_CONNECTOR_RE)
    .map((p) => p.replace(/^[\s,.\-]+|[\s,.\-]+$/g, ""))
    .filter(Boolean);
  return parts[0] ?? cleaned;
}

export function evaluatePromptAssemblerRules(spec: PromptAssemblerSpec): PromptAssemblerRuleReport {
  const checks: PromptRuleCheckResult[] = [];

  // Rule 1: Single Urge
  const urge = spec.emotion_and_urge.action_urge.trim();
  const wantsToCount = (urge.match(/\bwants? to\b/gi) ?? []).length;
  const hasMultiConnector = MULTI_URGE_CONNECTOR_RE.test(urge) || wantsToCount > 1;
  if (!urge) {
    checks.push({
      id: "rule_1_single_urge",
      labelKm: "Rule 1 · Single Urge",
      labelEn: "Single Urge",
      status: "warn",
      messageKm: "សូមបំពេញ action_urge មួយច្បាស់លាស់ ដើម្បីឱ្យកាយវិការតួអង្គមានទិសដៅតែមួយ។",
    });
  } else if (hasMultiConnector) {
    checks.push({
      id: "rule_1_single_urge",
      labelKm: "Rule 1 · Single Urge",
      labelEn: "Single Urge",
      status: "fail",
      messageKm:
        "រកឃើញ action_urge ច្រើនក្នុងឈុតតែមួយ — សូមបំបែកជាច្រើនឈុត ឬរក្សាតែ ១ urge ចម្បង។",
    });
  } else {
    checks.push({
      id: "rule_1_single_urge",
      labelKm: "Rule 1 · Single Urge",
      labelEn: "Single Urge",
      status: "pass",
      messageKm: "រក្សាបាន action_urge តែមួយយ៉ាងច្បាស់លាស់ កាយវិការមិនបែកខ្ញែក។",
    });
  }

  // Rule 2: Pre-contact Lock
  const anticipation = spec.emotion_and_urge.anticipation_cue.trim();
  const hands = spec.body_mechanics.hands_and_arms.trim();
  if (!anticipation || !hands) {
    checks.push({
      id: "rule_2_pre_contact_lock",
      labelKm: "Rule 2 · Pre-contact Lock",
      labelEn: "Pre-contact Lock",
      status: "fail",
      messageKm: "ខ្វះ anticipation_cue ឬ hands_and_arms — ត្រូវភ្ជាប់ទាំងពីរចូលគ្នាជាសញ្ញាមុនប៉ះ។",
    });
  } else if (GENERIC_EMOTION_ONLY_RE.test(anticipation) || GENERIC_EMOTION_ONLY_RE.test(hands)) {
    checks.push({
      id: "rule_2_pre_contact_lock",
      labelKm: "Rule 2 · Pre-contact Lock",
      labelEn: "Pre-contact Lock",
      status: "fail",
      messageKm:
        "រកឃើញពាក្យអារម្មណ៍ទូទៅ (ដូចជា «សប្បាយចិត្ត» / happy) — សូមប្ដូរជាកាយវិការដៃ ឬម្រាមដៃមុនប៉ះ។",
    });
  } else if (!PHYSICAL_HAND_CUE_RE.test(anticipation) && !PHYSICAL_HAND_CUE_RE.test(hands)) {
    checks.push({
      id: "rule_2_pre_contact_lock",
      labelKm: "Rule 2 · Pre-contact Lock",
      labelEn: "Pre-contact Lock",
      status: "warn",
      messageKm:
        "គួរបន្ថែមពាក្យលម្អិតរាងកាយ (ឧ. fingers opening, hovering, palm curved, ម្រាមដៃបើក) ដើម្បីចាក់សោ Pre-contact ឱ្យច្បាស់។",
    });
  } else {
    checks.push({
      id: "rule_2_pre_contact_lock",
      labelKm: "Rule 2 · Pre-contact Lock",
      labelEn: "Pre-contact Lock",
      status: "pass",
      messageKm: "បានភ្ជាប់ anticipation_cue ជាមួយ hands_and_arms ជាសញ្ញាមុនប៉ះបានល្អ។",
    });
  }

  // Rule 3: Camera Sync
  const pacing = spec.body_mechanics.motion_pacing.trim();
  const cameraMove = spec.cinematography.camera_movement.trim();
  const isMicro = MICRO_PACING_RE.test(pacing);
  const isWhip = WHIP_CAMERA_RE.test(cameraMove);
  const hasEndTransition = END_CLIP_TRANSITION_RE.test(cameraMove);
  const isWhipReadinessOnly = WHIP_READINESS_RE.test(cameraMove);

  if (isMicro && isWhip && !hasEndTransition) {
    if (isWhipReadinessOnly) {
      checks.push({
        id: "rule_3_camera_sync",
        labelKm: "Rule 3 · Camera Sync",
        labelEn: "Camera Sync",
        status: "warn",
        messageKm:
          "motion_pacing ជា micro-movement និងកាមេរ៉ាមាន whip-pan readiness — សូមប្រើ whip តែជា transition នៅចុង clip ប៉ុណ្ណោះ។",
      });
    } else {
      checks.push({
        id: "rule_3_camera_sync",
        labelKm: "Rule 3 · Camera Sync",
        labelEn: "Camera Sync",
        status: "fail",
        messageKm:
          "motion_pacing ជា micro-movement មិនត្រូវផ្គូផ្គងជាមួយ fast whip camera ទេ — ប្ដូរជា slow push-in/handheld ឬបញ្ជាក់ជា transition ចុង clip។",
      });
    }
  } else {
    checks.push({
      id: "rule_3_camera_sync",
      labelKm: "Rule 3 · Camera Sync",
      labelEn: "Camera Sync",
      status: "pass",
      messageKm:
        isMicro && isWhip && hasEndTransition
          ? "អនុញ្ញាត whip camera ព្រោះបានកំណត់ច្បាស់ថាជា transition នៅចុង clip។"
          : "ល្បឿនកាមេរ៉ាស៊ីសង្វាក់គ្នាល្អជាមួយ motion_pacing។",
    });
  }

  const overallStatus: PromptRuleStatus = checks.some((c) => c.status === "fail")
    ? "fail"
    : checks.some((c) => c.status === "warn")
    ? "warn"
    : "pass";

  return { overallStatus, checks };
}

function stripTrailingPunct(text: string): string {
  return text.trim().replace(/[.,;:]+$/, "");
}

function buildSafeCameraPhrase(spec: PromptAssemblerSpec, rule3Status: PromptRuleStatus): {
  cameraText: string;
  adjusted: boolean;
} {
  const rawMove = stripTrailingPunct(spec.cinematography.camera_movement);
  if (!rawMove) return { cameraText: "steady subtle push-in", adjusted: false };
  if (rule3Status === "fail") {
    return {
      cameraText: "subtle handheld tension with slow push-in (holding any whip-pan strictly for an end-of-clip transition)",
      adjusted: true,
    };
  }
  if (rule3Status === "warn") {
    return {
      cameraText: `${rawMove}, keeping camera steady during the micro-movement and reserving whip-pan strictly for an end-of-clip transition`,
      adjusted: true,
    };
  }
  return { cameraText: rawMove, adjusted: false };
}

export function assembleCompiledPrompt(rawSpec: PromptAssemblerSpec): PromptAssemblerCompileResult {
  const spec = normalizePromptAssemblerSpec(rawSpec);
  const ruleReport = evaluatePromptAssemblerRules(spec);
  const notesKm: string[] = [];

  const rule1 = ruleReport.checks.find((c) => c.id === "rule_1_single_urge");
  const rule2 = ruleReport.checks.find((c) => c.id === "rule_2_pre_contact_lock");
  const rule3 = ruleReport.checks.find((c) => c.id === "rule_3_camera_sync");

  // Enforce Rule 1: keep only primary urge phrase
  const primaryUrge = extractPrimaryActionUrge(spec.emotion_and_urge.action_urge);
  if (rule1?.status === "fail") {
    notesKm.push("Rule 1: បានដកយកតែ action_urge ដំបូងមួយប៉ុណ្ណោះ ដើម្បីកុំឱ្យកាយវិការបែកខ្ញែក។");
  }

  // Enforce Rule 2: lock anticipation_cue + hands_and_arms right before contact
  const handsText = stripTrailingPunct(spec.body_mechanics.hands_and_arms);
  const antText = stripTrailingPunct(spec.emotion_and_urge.anticipation_cue);
  const targetText = stripTrailingPunct(spec.subject.target_object_or_person);
  let preContactClause = "";
  if (handsText && antText && rule2?.status === "pass") {
    preContactClause = `pre-contact readiness: ${handsText}, ${antText}${targetText ? ` just short of ${targetText}` : ""}`;
  } else if (handsText && antText) {
    preContactClause = `physical pre-contact lock: ${handsText} paired with ${antText}${targetText ? ` aimed at ${targetText}` : ""}`;
    notesKm.push("Rule 2: គួរកែលម្អពាក្យ hands_and_arms ឬ anticipation_cue ឱ្យជាកាយវិការរាងកាយជាក់លាក់ជាងពាក្យអារម្មណ៍ទូទៅ។");
  } else if (handsText || antText) {
    preContactClause = `pre-contact readiness: ${handsText || antText}${targetText ? ` aimed at ${targetText}` : ""}`;
    notesKm.push("Rule 2: បានផ្គុំផ្នែកដែលមាន សូមបន្ថែមទាំង hands_and_arms និង anticipation_cue ឱ្យគ្រប់។");
  }

  // Enforce Rule 3: camera sync
  const { cameraText, adjusted } = buildSafeCameraPhrase(spec, rule3?.status ?? "pass");
  if (adjusted) {
    notesKm.push("Rule 3: បានកែសម្រួលប្រយោគកាមេរ៉ាឱ្យសមស្របនឹង micro-movement ដោយរក្សា whip-pan សម្រាប់តែ transition ចុង clip។");
  }

  const parts: string[] = [];
  const shot = stripTrailingPunct(spec.cinematography.shot_type);
  const subjectDesc = stripTrailingPunct(spec.subject.description);
  if (shot && subjectDesc) {
    parts.push(`${shot.charAt(0).toUpperCase()}${shot.slice(1)} of ${subjectDesc}`);
  } else if (shot || subjectDesc) {
    parts.push(shot || subjectDesc);
  }

  const posture = stripTrailingPunct(spec.body_mechanics.posture);
  if (posture) parts.push(posture);

  const micro = stripTrailingPunct(spec.emotion_and_urge.micro_expression);
  const coreEmo = stripTrailingPunct(spec.emotion_and_urge.core_emotion);
  if (micro && coreEmo) {
    parts.push(`${micro} conveying ${coreEmo}`);
  } else if (micro || coreEmo) {
    parts.push(micro || coreEmo);
  }

  if (primaryUrge) {
    const urgeFocus = targetText && !primaryUrge.toLowerCase().includes(targetText.toLowerCase().slice(0, 14))
      ? `${stripTrailingPunct(primaryUrge)} toward ${targetText}`
      : stripTrailingPunct(primaryUrge);
    parts.push(`driven by a single urge: ${urgeFocus}`);
  }

  if (preContactClause) parts.push(preContactClause);

  const pacing = stripTrailingPunct(spec.body_mechanics.motion_pacing);
  if (pacing) parts.push(`pacing: ${pacing}`);

  if (cameraText) parts.push(`camera: ${cameraText}`);

  const lighting = stripTrailingPunct(spec.cinematography.lighting);
  if (lighting) parts.push(lighting);

  const guardrails = spec.cinematography.realism_guardrails.map(stripTrailingPunct).filter(Boolean);
  if (guardrails.length > 0) parts.push(guardrails.join(", "));

  parts.push(`${spec.category} cinematic realism`);

  const compiled_prompt = `${parts.filter(Boolean).join(", ")}.`;
  const assembledSpec: PromptAssemblerSpec = {
    ...spec,
    compiled_prompt,
  };

  return {
    compiled_prompt,
    negative_prompt: spec.negative_prompt,
    assembledSpec,
    ruleReport,
    notesKm,
  };
}

export function buildPromptSpecFromStory3DScene(
  snapshot: Story3DSceneSnapshotForAssembler
): PromptAssemblerSpec {
  const emo = (snapshot.speakerEmotion ?? "").toLowerCase();
  const action = (snapshot.speakerAction ?? "").toLowerCase();
  const category: PromptAssemblerCategory =
    emo.includes("love") || emo.includes("shy") || emo.includes("tender") || emo.includes("warm")
      ? "romance"
      : emo.includes("angry") || emo.includes("brave") || emo.includes("fierce") || action.includes("run")
      ? "competition"
      : "commercial";

  const isCloseUp =
    (snapshot.cameraFraming ?? "").includes("closeup") ||
    snapshot.cameraPreset.includes("closeup") ||
    snapshot.cameraPreset.includes("tight");

  const defaultTarget =
    snapshot.targetLabel?.trim() ||
    `scene partner / focal prop in ${snapshot.backgroundLabelKm || snapshot.backgroundId}`;

  const draft: PromptAssemblerSpec = {
    schema_version: "1.0",
    scene_id: `story3d_${cleanStr(snapshot.id, 48, "scene_01").replace(/[^a-zA-Z0-9_-]/g, "_")}`,
    category,
    subject: {
      description: `${snapshot.speakerName || "Lead character"}, natural authentic expression, realistic wardrobe and fabric texture`,
      target_object_or_person: defaultTarget,
    },
    emotion_and_urge: {
      core_emotion: snapshot.speakerEmotionPrompt || snapshot.speakerEmotion || "quiet attentive focus",
      action_urge:
        snapshot.speakerActionPrompt ||
        (action ? `wants to commit to ${action} toward the target` : "wants to lean in and speak the next honest line"),
      micro_expression: "eyes tracking target, slight brow tension, natural breathing rhythm",
      anticipation_cue: "gentle inhale as fingers open slightly before the next gesture",
    },
    body_mechanics: {
      posture: "torso angled 3/4 toward target, balanced weight shift",
      hands_and_arms: "forearm poised naturally, fingers relaxed and opening just before contact or gesture",
      motion_pacing: isCloseUp ? "micro-movement, deliberate breath" : "slow deliberate arc, grounded stop",
    },
    cinematography: {
      shot_type: isCloseUp ? "close-up emotional insert" : "medium gesture framing",
      camera_movement: isCloseUp ? "very slow push-in" : "subtle handheld drift following movement",
      lighting: `${snapshot.backgroundPromptHint || snapshot.backgroundLabelKm || "natural directional light"}`,
      realism_guardrails: ["unretouched skin", "natural pores", "no plastic smoothing"],
    },
    negative_prompt: "posed smile, stiff mannequin, telepathic eye contact, CGI gloss",
    compiled_prompt: "",
  };

  return assembleCompiledPrompt(draft).assembledSpec;
}

export function buildN8nPromptAssemblerWorkflowJson(
  spec: PromptAssemblerSpec,
  options?: { apiBaseUrl?: string; modelName?: string }
): Record<string, unknown> {
  const normalized = normalizePromptAssemblerSpec(spec);
  const apiBase = (options?.apiBaseUrl || "http://localhost:3000").replace(/\/+$/, "");
  const modelName = options?.modelName || "gemini-helium";

  const validateCode = [
    "// Normalize schema_version 1.0 & check Rules 1–3 before LLM assembly",
    "const raw = $input.first().json.body ?? $input.first().json;",
    "const spec = {",
    "  schema_version: '1.0',",
    "  scene_id: String(raw.scene_id || 'scene_01_custom'),",
    "  category: ['romance', 'competition', 'commercial'].includes(raw.category) ? raw.category : 'romance',",
    "  subject: raw.subject || { description: '', target_object_or_person: '' },",
    "  emotion_and_urge: raw.emotion_and_urge || { core_emotion: '', action_urge: '', micro_expression: '', anticipation_cue: '' },",
    "  body_mechanics: raw.body_mechanics || { posture: '', hands_and_arms: '', motion_pacing: '' },",
    "  cinematography: raw.cinematography || { shot_type: '', camera_movement: '', lighting: '', realism_guardrails: [] },",
    "  negative_prompt: String(raw.negative_prompt || ''),",
    "  compiled_prompt: String(raw.compiled_prompt || ''),",
    "};",
    "const warnings = [];",
    "const urge = String(spec.emotion_and_urge.action_urge || '');",
    "if (/;|\\bthen\\b|\\bafter that\\b|ហើយបន្ទាប់មក/i.test(urge)) warnings.push('Rule 1: Keep only ONE action_urge per scene.');",
    "const ant = String(spec.emotion_and_urge.anticipation_cue || '');",
    "const hands = String(spec.body_mechanics.hands_and_arms || '');",
    "if (!ant || !hands || /^(happy|សប្បាយចិត្ត)$/i.test(ant.trim())) warnings.push('Rule 2: Lock anticipation_cue with concrete hands_and_arms cue before contact.');",
    "const pacing = String(spec.body_mechanics.motion_pacing || '');",
    "const cam = String(spec.cinematography.camera_movement || '');",
    "if (/micro/i.test(pacing) && /whip/i.test(cam) && !/(end|transition|ចុង\\s*clip)/i.test(cam)) warnings.push('Rule 3: Avoid fast whip camera on micro-movement unless end-of-clip transition.');",
    "return [{ json: { spec, warnings, system_rule: `" +
      PROMPT_ASSEMBLER_SYSTEM_RULE.replace(/`/g, "'") +
      "` } }];",
  ].join("\n");

  const outputCode = [
    "const prev = $('Validate & Check Rules 1-3').first().json;",
    "const llmRaw = $input.first().json;",
    "const compiled = String(llmRaw.compiled_prompt || llmRaw.text || llmRaw.output || '').trim();",
    "return [{",
    "  json: {",
    "    ...prev.spec,",
    "    compiled_prompt: compiled,",
    "    rule_warnings: prev.warnings,",
    "    compiled_via: 'n8n-llm-node',",
    "  }",
    "}];",
  ].join("\n");

  return {
    name: "APSARA Prompt Assembler (Rules 1-3)",
    nodes: [
      {
        parameters: {
          httpMethod: "POST",
          path: "prompt-assembler",
          responseMode: "lastNode",
          options: {},
        },
        id: "node-webhook-trigger",
        name: "Webhook Trigger",
        type: "n8n-nodes-base.webhook",
        typeVersion: 2,
        position: [180, 300],
      },
      {
        parameters: {
          jsCode: validateCode,
        },
        id: "node-validate-rules",
        name: "Validate & Check Rules 1-3",
        type: "n8n-nodes-base.code",
        typeVersion: 2,
        position: [420, 300],
      },
      {
        parameters: {
          promptType: "define",
          text: "=Assemble a single cinematic compiled_prompt from this JSON scene spec:\n{{ JSON.stringify($json.spec, null, 2) }}\n\nReturn JSON with keys: compiled_prompt, negative_prompt, notes_km.",
          options: {
            systemMessage: PROMPT_ASSEMBLER_SYSTEM_RULE,
          },
        },
        id: "node-llm-assembler",
        name: "LLM Prompt Assembler (Rules 1-3)",
        type: "@n8n/n8n-nodes-langchain.chainLlm",
        typeVersion: 1.4,
        position: [690, 300],
      },
      {
        parameters: {
          modelName,
          options: {},
        },
        id: "node-gemini-model",
        name: "Google Gemini Chat Model",
        type: "@n8n/n8n-nodes-langchain.lmChatGoogleGemini",
        typeVersion: 1,
        position: [690, 500],
      },
      {
        parameters: {
          jsCode: outputCode,
        },
        id: "node-format-output",
        name: "Format Compiled JSON",
        type: "n8n-nodes-base.code",
        typeVersion: 2,
        position: [980, 300],
      },
    ],
    connections: {
      "Webhook Trigger": {
        main: [[{ node: "Validate & Check Rules 1-3", type: "main", index: 0 }]],
      },
      "Validate & Check Rules 1-3": {
        main: [[{ node: "LLM Prompt Assembler (Rules 1-3)", type: "main", index: 0 }]],
      },
      "Google Gemini Chat Model": {
        ai_languageModel: [[{ node: "LLM Prompt Assembler (Rules 1-3)", type: "ai_languageModel", index: 0 }]],
      },
      "LLM Prompt Assembler (Rules 1-3)": {
        main: [[{ node: "Format Compiled JSON", type: "main", index: 0 }]],
      },
    },
    meta: {
      schema_version: "1.0",
      sample_scene_id: normalized.scene_id,
      direct_api_alternative: `${apiBase}/api/prompt-assembler/compile`,
      system_rules_embedded: ["Rule 1 (Single Urge)", "Rule 2 (Pre-contact Lock)", "Rule 3 (Camera Sync)"],
    },
    settings: {
      executionOrder: "v1",
    },
  };
}

export interface LiveSocialActorStateForAssembler {
  id: string;
  characterId: string;
  nameKm: string;
  kind?: "doll" | "wildlife" | "vehicle";
  brainArchetypeKm?: string;
  phase:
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
  currentEmotion: string;
  emotionLabelKm?: string;
  emotionPromptEn?: string;
  partnerId?: string | null;
  partnerNameKm?: string | null;
  intentLabelKm?: string;
  chatLineKm?: string;
  soloActivity?: string;
  greetStyle?: string;
  paceMode?: "banter" | "balanced" | "reflective";
  moveSpeed?: number;
  talkAmount?: number;
  listenNod?: number;
  waveAmount?: number;
  sampeahAmount?: number;
  bowAmount?: number;
  thinkAmount?: number;
  stretchAmount?: number;
  cheerAmount?: number;
  breathInAmount?: number;
  preContactAmount?: number;
  avoidingObstacleLabelKm?: string | null;
  terrainKind?: "ground" | "water" | "platform";
  terrainLabelKm?: string | null;
  waterReactTimer?: number;
  activeUrgeEn?: string;
  promptSyncActive?: boolean;
  backgroundId?: string;
  backgroundLabelKm?: string;
  backgroundPromptHint?: string;
  cameraPreset?: string;
  cameraFraming?: string;
}

export interface CharacterPromptBehaviorDirective {
  category: PromptAssemblerCategory;
  singleUrgeEn: string;
  anticipationCueEn: string;
  handsAndArmsEn: string;
  postureEn: string;
  microExpressionEn: string;
  motionPacingEn: string;
  cameraMovementEn: string;
  shotTypeEn: string;
  suppressCompetingGestures: boolean;
}

export const SOCIAL_PHASE_LABEL_KM: Record<LiveSocialActorStateForAssembler["phase"], string> = {
  idle_look: "ឈរសង្កេត",
  walk_to_peer: "ដើរទៅរកមិត្ត",
  greet: "ជម្រាបសួរ / ស្វាគមន៍",
  chat_speak: "កំពុងនិយាយ",
  chat_listen: "កំពុងស្ដាប់",
  solo_activity: "សកម្មភាពផ្ទាល់ខ្លួន",
  farewell_stroll: "លាគ្នា & ដើរលេង",
  argue_fight: "ឈ្លោះប្រកែក",
  shop_walk: "ដើរទៅទិញទំនិញ",
  shop_buy: "កំពុងទិញទំនិញ",
  shop_sell_walk: "ដើរទៅបើកហាងលក់ដូរ",
  shop_sell: "កំពុងលក់ដូរ",
  house_walk: "ដើរទៅផ្ទះគេង",
  house_sleep: "កំពុងគេងក្នុងផ្ទះ",
  vehicle_walk: "ដើរទៅជិះយានជំនិះ",
  vehicle_ride: "កំពុងជិះយានជំនិះ",
  fruit_walk: "ដើរទៅដើមឈើហូបផ្លែ",
  fruit_pick: "កំពុងបេះផ្លែឈើ",
  fruit_eat: "កំពុងញ៉ាំផ្លែឈើ",
  meat_walk: "ដើរទៅយកសាច់ធ្វើម្ហូប",
  meat_pick: "កំពុងយកសាច់ឆៅ",
  meat_to_stove: "កំពុងយកសាច់ទៅចង្ក្រាន",
  meat_cook: "កំពុងធ្វើម្ហូប / អាំងសាច់",
  meat_eat: "កំពុងញ៉ាំម្ហូបឆ្អិន",
  dining_walk: "ដើរទៅតុអាហារ / ភេសជ្ជៈ",
  dining_eat: "កំពុងអង្គុយញ៉ាំ / ផឹកទឹក",
};

export function resolveCharacterPromptDirective(
  rt: LiveSocialActorStateForAssembler
): CharacterPromptBehaviorDirective {
  const emo = (rt.currentEmotion || "").toLowerCase();
  const target = rt.partnerNameKm || (rt.terrainKind === "water" ? "rippling water ahead" : "scene partner");
  const isWater = rt.terrainKind === "water";
  const isObstacle = Boolean(rt.avoidingObstacleLabelKm);
  const preContact = (rt.preContactAmount ?? 0) > 0.15;
  const breathIn = (rt.breathInAmount ?? 0) > 0.18;

  const category: PromptAssemblerCategory =
    emo.includes("love") || emo.includes("shy") || emo.includes("tender") || emo.includes("warm") || rt.phase === "greet"
      ? "romance"
      : emo.includes("angry") || emo.includes("fierce") || emo.includes("excited") || emo.includes("brave") || rt.paceMode === "banter"
      ? "competition"
      : "commercial";

  // Rule 1: One clear single urge per phase (no scattered competing actions)
  let singleUrgeEn = "wants to stay attentive and read the room before moving";
  let anticipationCueEn = "steady inhale as fingers uncurl slightly beside the hip";
  let handsAndArmsEn = "arms relaxed at sides with palms lightly open and ready";
  let postureEn = "balanced upright stance, subtle natural weight shift";
  let microExpressionEn = "alert eyes tracking surroundings, relaxed brows, calm breathing";
  let motionPacingEn = "micro-movement, natural breathing rhythm";
  let shotTypeEn = "medium emotional framing";
  let suppressCompetingGestures = true;

  if (rt.kind === "vehicle") {
    singleUrgeEn = isObstacle
      ? `wants to steer cleanly around ${rt.avoidingObstacleLabelKm}`
      : isWater
      ? "wants to glide smoothly and steadily through the rippling water"
      : "wants to cruise smoothly and yield safely to nearby characters";
    anticipationCueEn = "weight leaning subtly onto outside wheels as steering grip steadies before the turn";
    handsAndArmsEn = "frame and steering controls balanced smoothly, poised open clearance ahead";
    postureEn = "grounded chassis centered low, subtle suspension poise before moving";
    microExpressionEn = "clean headlight focus scanning ahead, unhurried controlled rhythm";
    motionPacingEn = "smooth deliberate arc, grounded cruise";
    shotTypeEn = "medium tracking hero shot";
    return {
      category: "commercial",
      singleUrgeEn,
      anticipationCueEn,
      handsAndArmsEn,
      postureEn,
      microExpressionEn,
      motionPacingEn,
      cameraMovementEn: "smooth gimbal tracking arc matching vehicle speed",
      shotTypeEn,
      suppressCompetingGestures: true,
    };
  }

  if (isObstacle) {
    singleUrgeEn = `wants to steer cleanly around ${rt.avoidingObstacleLabelKm}`;
    anticipationCueEn = "shoulders angle early with forearm leading the turn before stepping past";
    handsAndArmsEn = "elbows slightly clear of torso, hands angled smoothly for balance";
    postureEn = "weight shifting onto outside foot, torso banking gently around obstacle";
    microExpressionEn = "eyes locking ahead on open path, steady exhale";
    motionPacingEn = "smooth deliberate arc, agile adjustment";
    shotTypeEn = "medium tracking shot";
  } else if (rt.phase === "walk_to_peer") {
    singleUrgeEn = `wants to approach ${target} and open a warm greeting`;
    anticipationCueEn = preContact
      ? "slow inhale while fingers lift slightly and palms begin turning inward just before stopping"
      : "slight forward tilt of shoulders and relaxed open fingers matching walking stride";
    handsAndArmsEn = preContact
      ? "forearms raising softly near chest height, fingers gently curved just before greeting contact"
      : "arms swinging lightly in calm stride, wrists relaxed and unguarded";
    postureEn = "leaning subtly forward with steady grounded strides toward peer";
    microExpressionEn = "eyes fixed warmly on peer, eyebrows softening, slight anticipatory inhale";
    motionPacingEn = preContact ? "slow deliberate deceleration before greeting" : "smooth confident walk cycle";
    shotTypeEn = "medium tracking two-shot";
  } else if (rt.phase === "greet") {
    const greetWord =
      rt.greetStyle === "sampeah"
        ? "respectful Khmer sampeah"
        : rt.greetStyle === "bow"
        ? "gentle courteous bow"
        : "friendly open-palm wave";
    singleUrgeEn = `wants to offer a ${greetWord} to ${target}`;
    anticipationCueEn =
      rt.greetStyle === "sampeah"
        ? "elbows draw inward and fingertips lightly align just before palms press together"
        : "forearm rises smoothly with open thumb and fingers unfolding before the gesture peaks";
    handsAndArmsEn =
      rt.greetStyle === "sampeah"
        ? "both palms meeting cleanly near chest/chin level, wrists poised"
        : rt.greetStyle === "bow"
        ? "hands settled softly in front of torso, shoulders relaxed downward"
        : "dominant hand lifted cleanly, palm open and fingers softly splayed";
    postureEn = rt.greetStyle === "bow" ? "torso inclining politely from hips, calm center" : "facing peer squarely, poised balanced stance";
    microExpressionEn = "soft crinkled eyes, natural parted lips, warm steady gaze";
    motionPacingEn = "slow deliberate arc, graceful hold";
    shotTypeEn = "medium two-shot";
  } else if (rt.phase === "chat_speak") {
    singleUrgeEn = `wants to express the next honest thought to ${target}`;
    anticipationCueEn = breathIn
      ? "quick soft intake of breath as fingers open slightly to shape the spoken phrase"
      : "wrist rotates open a beat before key words land";
    handsAndArmsEn = "forearms gesturing within chest zone, fingers naturally relaxed and articulate";
    postureEn = "torso angled open toward listener, slight forward engagement";
    microExpressionEn = "expressive eye contact, subtle brow lift, natural lip sync rhythm";
    motionPacingEn = rt.paceMode === "banter" ? "crisp responsive conversational beats" : "micro-movement, reflective breathing pause";
    shotTypeEn = rt.paceMode === "reflective" ? "close-up emotional insert" : "medium over-shoulder shot";
  } else if (rt.phase === "chat_listen") {
    singleUrgeEn = `wants to listen closely to ${target} and prepare a thoughtful reply`;
    anticipationCueEn = breathIn
      ? "soft inhale with fingers uncurling slightly just before taking the speaking turn"
      : "subtle micro-nod and shoulders settling quietly to absorb the words";
    handsAndArmsEn = "hands held calm and poised low, fingers lightly relaxed without fidgeting";
    postureEn = "leaning subtly inward, head tilted slightly in attentive presence";
    microExpressionEn = "focused eyes holding gentle gaze, occasional reflective micro-nod";
    motionPacingEn = "micro-movement, subtle chest rise";
    shotTypeEn = "tight close-up listener reaction";
  } else if (rt.phase === "solo_activity") {
    if (rt.soloActivity === "admire_car") {
      singleUrgeEn = "wants to step closer and admire the vehicle or wildlife detail";
      anticipationCueEn = "fingers opening gently at waist level as torso leans in curiously";
      handsAndArmsEn = "one forearm poised lightly forward, stopping short of contact";
      postureEn = "angled 3/4 with weight loaded onto front foot";
      microExpressionEn = "widened attentive eyes, subtle approving corner of mouth";
      motionPacingEn = "slow deliberate approach, poised pause";
      shotTypeEn = "medium hero insert";
    } else if (rt.soloActivity === "think") {
      singleUrgeEn = "wants to pause and think through the next decision";
      anticipationCueEn = "fingers rising gently near chin before resting in thought";
      handsAndArmsEn = "one elbow tucked lightly inward, opposite hand anchored calmly";
      postureEn = "weight shifted softly onto rear heel, slight head tilt";
      microExpressionEn = "eyes glancing briefly aside, gentle brow knit, slow exhale";
      motionPacingEn = "micro-movement, quiet pause";
      shotTypeEn = "close-up character insert";
    } else {
      singleUrgeEn = `wants to enjoy a quiet ${rt.soloActivity || "moment"} in the scene`;
      anticipationCueEn = "gentle inhale expanding chest while shoulders soften and wrists uncurl";
      handsAndArmsEn = "arms moving cleanly through one unhurried arc with relaxed fingers";
      postureEn = "grounded upright stance, relaxed shoulders";
      microExpressionEn = "natural calm eyes scanning surroundings, subtle breathing rhythm";
      motionPacingEn = "slow deliberate, natural settle";
      shotTypeEn = "medium candid shot";
    }
  } else if (rt.phase === "farewell_stroll") {
    singleUrgeEn = "wants to wave goodbye cleanly and stroll onward";
    anticipationCueEn = "wrist flicks open slightly at shoulder height just before stepping away";
    handsAndArmsEn = "one hand raised in a brief crisp wave, opposite arm relaxing into stride";
    postureEn = "torso gradually turning from peer toward open path";
    microExpressionEn = "warm lingering glance back, relaxed unhurried exhale";
    motionPacingEn = "smooth deliberate turn, unhurried stroll";
    shotTypeEn = "medium tracking pull-back";
  } else if (rt.phase === "argue_fight") {
    singleUrgeEn = `wants to push back verbally during a heated disagreement with ${target}`;
    anticipationCueEn = "jaw tenses and shoulders square sharply right before speaking";
    handsAndArmsEn = "expressive hands gesturing defensively in short clipped bursts";
    postureEn = "forward-leaning grounded stance with brisk weight shifts";
    microExpressionEn = "furrowed brows, focused intense gaze, energetic mouth articulation";
    motionPacingEn = "brisk reactive pulses with brief tense holds";
    shotTypeEn = "medium two-shot";
  } else if (rt.phase === "shop_walk") {
    singleUrgeEn = "wants to walk over to the nearby shop doorway to browse goods";
    anticipationCueEn = "eyes lock onto the open shopfront while stride steadies";
    handsAndArmsEn = "relaxed natural arm swing approaching the entrance";
    postureEn = "upright curious walk leaning slightly toward the shop";
    microExpressionEn = "soft interested gaze, relaxed natural mouth";
    motionPacingEn = "steady unhurried everyday walk";
    shotTypeEn = "medium tracking shot";
  } else if (rt.phase === "shop_buy") {
    singleUrgeEn = "wants to order and buy goods politely at the shop counter";
    anticipationCueEn = "one hand lifts slightly in a friendly request toward the vendor";
    handsAndArmsEn = "courteous gesture reaching gently toward the counter items";
    postureEn = "attentive forward tilt at the counter";
    microExpressionEn = "pleasant expectant smile, attentive eyes on goods";
    motionPacingEn = "calm deliberate exchange";
    shotTypeEn = "medium interior shot";
  } else if (rt.phase === "shop_sell_walk") {
    singleUrgeEn = "wants to walk inside the shop doorway to tend the counter and sell goods";
    anticipationCueEn = "steady welcoming stride approaching the automatic shop entrance";
    handsAndArmsEn = "relaxed natural arm swing ready to tidy items and greet buyers";
    postureEn = "upright confident posture heading into the shop";
    microExpressionEn = "warm attentive gaze toward passersby";
    motionPacingEn = "steady unhurried everyday walk";
    shotTypeEn = "medium tracking shot";
  } else if (rt.phase === "shop_sell") {
    singleUrgeEn = "wants to welcome passing customers warmly and sell goods from the shop doorway";
    anticipationCueEn = "dominant hand opens smoothly at chest height in a friendly inviting gesture";
    handsAndArmsEn = "one hand waving warmly toward customers while the other gestures toward shop goods";
    postureEn = "poised welcoming stance facing outward from the open shop entrance";
    microExpressionEn = "bright hospitable smile, crinkled eyes, lively encouraging cadence";
    motionPacingEn = "warm welcoming rhythm, unhurried hospitality";
    shotTypeEn = "medium hero shot";
  } else if (rt.phase === "house_walk") {
    singleUrgeEn = "wants to walk home, open the front door, and go inside to sleep";
    anticipationCueEn = "relaxed sleepy stride approaching the front door handle";
    handsAndArmsEn = "one hand preparing gently to open or close the house door";
    postureEn = "slightly tired everyday walk toward the house doorway";
    microExpressionEn = "drowsy relaxed eyes, soft yawn or calm exhale";
    motionPacingEn = "unhurried calm walk toward home";
    shotTypeEn = "medium tracking shot";
  } else if (rt.phase === "house_sleep") {
    singleUrgeEn = "wants to sleep peacefully inside the house bed until fully rested";
    anticipationCueEn = "soft slow breathing rhythm settling comfortably onto the bed";
    handsAndArmsEn = "arms relaxed gently beside the body while resting";
    postureEn = "calm resting sleeping posture inside the cozy bedroom";
    microExpressionEn = "closed peaceful eyes, relaxed brow, steady slow breath";
    motionPacingEn = "micro-movement, quiet restful sleep";
    shotTypeEn = "medium interior shot";
  } else if (rt.phase === "vehicle_walk") {
    singleUrgeEn = "wants to walk over to a parked bicycle, motorbike, or car to go for a ride";
    anticipationCueEn = "eyes scanning the parked vehicle while fingers uncurl ready to grip handlebars or door handle";
    handsAndArmsEn = "relaxed natural arm swing approaching the vehicle side";
    postureEn = "upright energized walk leaning slightly toward the vehicle";
    microExpressionEn = "bright curious gaze, subtle expectant smile";
    motionPacingEn = "steady unhurried everyday walk";
    shotTypeEn = "medium tracking shot";
  } else if (rt.phase === "vehicle_ride") {
    singleUrgeEn = "wants to cruise smoothly along the open path while steering and enjoying the breeze";
    anticipationCueEn = "subtle shoulder lean into the turn as hands steady the handlebars or steering wheel";
    handsAndArmsEn = "both hands gripping the handlebars or steering wheel firmly with natural wrist poise";
    postureEn = "balanced seated riding posture leaning slightly with momentum";
    microExpressionEn = "alert joyful eyes looking ahead down the path, wind-swept relaxed expression";
    motionPacingEn = "smooth deliberate arc, grounded cruise";
    shotTypeEn = "medium tracking hero shot";
  } else if (rt.phase === "fruit_walk") {
    singleUrgeEn = "wants to walk straight to the ripe fruit tree to pick a fresh piece";
    anticipationCueEn = "gaze locked up at the hanging fruit with relaxed shoulders and steady stride";
    handsAndArmsEn = "arms swinging naturally as fingers uncurl ready to reach for the fruit";
    postureEn = "upright eager walk angled toward the fruit tree trunk";
    microExpressionEn = "bright curious eyes, soft anticipatory smile";
    motionPacingEn = "steady unhurried everyday walk";
    shotTypeEn = "medium tracking shot";
  } else if (rt.phase === "fruit_pick") {
    singleUrgeEn = "wants to pluck a ripe fruit gently from the branch";
    anticipationCueEn = "fingers opening cleanly toward the ripe fruit before pinching the stem";
    handsAndArmsEn = "dominant arm reaching deliberately toward the fruit while opposite hand balances";
    postureEn = "grounded stance leaning slightly toward the tree canopy";
    microExpressionEn = "focused delighted eyes tracking the fruit, slight smile";
    motionPacingEn = "slow deliberate reach, crisp pluck";
    shotTypeEn = "medium hero shot";
  } else if (rt.phase === "fruit_eat") {
    singleUrgeEn = "wants to taste and enjoy the freshly picked fruit";
    anticipationCueEn = "wrist tilting upward to bring the fruit softly to the mouth before each bite";
    handsAndArmsEn = "right hand holding the ripe fruit close to lips, elbow tucked comfortably";
    postureEn = "relaxed standing posture with subtle joyful bounce";
    microExpressionEn = "happy squinted eyes, rhythmic gentle chewing, refreshed smile";
    motionPacingEn = "unhurried natural bites, warm settle";
    shotTypeEn = "medium close-up";
  } else if (rt.phase === "meat_walk" || rt.phase === "meat_to_stove") {
    singleUrgeEn = "wants to carry fresh ingredients to the grill or stove to cook a warm meal";
    anticipationCueEn = "eyes locking toward the platter or cooking station while steadying the stride";
    handsAndArmsEn = "dominant hand carrying raw meat neatly, opposite arm swinging softly for balance";
    postureEn = "purposeful gentle lean forward";
    microExpressionEn = "cheerful anticipation, warm focused gaze";
    motionPacingEn = "steady calm walking cadence";
    shotTypeEn = "medium tracking shot";
  } else if (rt.phase === "meat_pick") {
    singleUrgeEn = "wants to pick up a fresh portion of raw meat for cooking";
    anticipationCueEn = "fingers curving open toward the platter before lifting the cut";
    handsAndArmsEn = "right arm reaching down smoothly to take the portion from the board";
    postureEn = "slight forward bow over the butcher platter";
    microExpressionEn = "pleased focused eyes, gentle smile";
    motionPacingEn = "deliberate gentle reach and lift";
    shotTypeEn = "medium hero shot";
  } else if (rt.phase === "meat_cook") {
    singleUrgeEn = "wants to grill and cook the meat until golden and fragrant";
    anticipationCueEn = "slight wrist turn preparing to flip the meat over the hot grate";
    handsAndArmsEn = "right hand flipping and basting rhythmically while left hand steadies the plate";
    postureEn = "attentive stance leaning gently over the rising steam";
    microExpressionEn = "proud warm smile watching the sizzling dish";
    motionPacingEn = "rhythmic careful flipping over glowing embers";
    shotTypeEn = "medium hero shot";
  } else if (rt.phase === "meat_eat") {
    singleUrgeEn = "wants to savor the freshly cooked hot meal";
    anticipationCueEn = "lifting the steaming plate and tilting a bite gently toward the mouth";
    handsAndArmsEn = "right hand holding the warm dish close to lips while chewing happily";
    postureEn = "relaxed delighted posture with subtle joyful bounce";
    microExpressionEn = "bright squinted eyes, rhythmic chewing, satisfied smile";
    motionPacingEn = "unhurried happy bites, warm settle";
    shotTypeEn = "medium close-up";
  } else if (rt.phase === "dining_walk") {
    singleUrgeEn = "wants to walk over to the dining table, meal dish, or refreshing drink";
    anticipationCueEn = "relaxed expectant gaze focused on the waiting table and dishes";
    handsAndArmsEn = "arms swinging naturally in a calm welcoming stride";
    postureEn = "easy upright posture leaning subtly forward";
    microExpressionEn = "cheerful anticipation, warm smile";
    motionPacingEn = "steady calm walking cadence";
    shotTypeEn = "medium tracking shot";
  } else if (rt.phase === "dining_eat") {
    singleUrgeEn = "wants to sit comfortably and enjoy the meal, rice, or refreshing drink";
    anticipationCueEn = "bringing a spoonful or cup gently upward toward the lips";
    handsAndArmsEn = "right hand holding the warm dish or cool drink while resting comfortably at the table";
    postureEn = "settled comfortable seated or relaxed standing posture";
    microExpressionEn = "bright squinted eyes, rhythmic gentle chewing or sipping, satisfied smile";
    motionPacingEn = "unhurried comforting pace, gentle settle";
    shotTypeEn = "medium close-up";
  }

  if (isWater) {
    handsAndArmsEn = `${handsAndArmsEn}, arms slightly widened to stay balanced while wading in water`;
    if ((rt.waterReactTimer ?? 0) > 0 && rt.phase === "idle_look") {
      singleUrgeEn = "wants to steady footing and enjoy feeling the cool water";
      suppressCompetingGestures = true;
    }
  }

  // Rule 3: Never pair micro-movement pacing with fast whip camera!
  const isMicroPacing = MICRO_PACING_RE.test(motionPacingEn);
  const cameraMovementEn = isMicroPacing
    ? "very slow push-in matching subtle breathing micro-movements"
    : rt.phase === "walk_to_peer" ||
      rt.phase === "farewell_stroll" ||
      rt.phase === "vehicle_walk" ||
      rt.phase === "vehicle_ride" ||
      isObstacle
    ? "smooth gimbal tracking arc matching stride"
    : "subtle handheld drift following hand readiness";

  return {
    category,
    singleUrgeEn,
    anticipationCueEn,
    handsAndArmsEn,
    postureEn,
    microExpressionEn,
    motionPacingEn,
    cameraMovementEn,
    shotTypeEn,
    suppressCompetingGestures,
  };
}

export function buildPromptSpecFromLiveSocialActor(
  rt: LiveSocialActorStateForAssembler
): PromptAssemblerSpec {
  const directive = resolveCharacterPromptDirective(rt);
  const targetLabel =
    rt.partnerNameKm ||
    (rt.avoidingObstacleLabelKm ? rt.avoidingObstacleLabelKm : "") ||
    (rt.terrainKind === "water" ? rt.terrainLabelKm || "water surface" : `focal space in ${rt.backgroundLabelKm || "3D stage"}`);

  const draft: PromptAssemblerSpec = {
    schema_version: "1.0",
    scene_id: `actor_${cleanStr(rt.id, 40, "char").replace(/[^a-zA-Z0-9_-]/g, "_")}_${rt.phase}`,
    category: directive.category,
    subject: {
      description: `${rt.nameKm} (${rt.characterId}), natural realistic silhouette, authentic fabric and skin texture`,
      target_object_or_person: targetLabel,
    },
    emotion_and_urge: {
      core_emotion: rt.emotionPromptEn || rt.emotionLabelKm || rt.currentEmotion || "calm attentive focus",
      action_urge: directive.singleUrgeEn,
      micro_expression: directive.microExpressionEn,
      anticipation_cue: directive.anticipationCueEn,
    },
    body_mechanics: {
      posture: directive.postureEn,
      hands_and_arms: directive.handsAndArmsEn,
      motion_pacing: directive.motionPacingEn,
    },
    cinematography: {
      shot_type: directive.shotTypeEn,
      camera_movement: directive.cameraMovementEn,
      lighting: rt.backgroundPromptHint || rt.backgroundLabelKm || "natural directional stage light",
      realism_guardrails: ["unretouched skin", "natural pores", "no plastic smoothing"],
    },
    negative_prompt: "posed smile, stiff mannequin, telepathic eye contact, CGI gloss",
    compiled_prompt: "",
  };

  return assembleCompiledPrompt(draft).assembledSpec;
}

export function buildMultiActorN8nWorkflowJson(
  specs: readonly PromptAssemblerSpec[],
  options?: { apiBaseUrl?: string; modelName?: string; sceneTitleKm?: string }
): Record<string, unknown> {
  const normalizedSpecs = specs.map((s) => normalizePromptAssemblerSpec(s));
  const apiBase = (options?.apiBaseUrl || "http://localhost:3000").replace(/\/+$/, "");
  const modelName = options?.modelName || "gemini-helium";
  const workflowTitle = options?.sceneTitleKm
    ? `APSARA Autonomous Actors Workflow · ${options.sceneTitleKm}`
    : "APSARA Autonomous Actors Workflow (Rules 1-3)";

  const splitAndCheckCode = [
    "// Expand live autonomous actors[] payload & verify Rules 1–3 per character",
    "const body = $input.first().json.body ?? $input.first().json;",
    `const defaultActors = ${JSON.stringify(normalizedSpecs)};`,
    "const actors = Array.isArray(body.actors) && body.actors.length > 0 ? body.actors : defaultActors;",
    "return actors.map((raw) => {",
    "  const spec = { ...raw, schema_version: '1.0' };",
    "  const warnings = [];",
    "  const urge = String(spec.emotion_and_urge?.action_urge || '');",
    "  if (/;|\\bthen\\b|\\bafter that\\b|ហើយបន្ទាប់មក/i.test(urge)) warnings.push('Rule 1: Keep only ONE action_urge per scene.');",
    "  const ant = String(spec.emotion_and_urge?.anticipation_cue || '');",
    "  const hands = String(spec.body_mechanics?.hands_and_arms || '');",
    "  if (!ant || !hands || /^(happy|សប្បាយចិត្ត)$/i.test(ant.trim())) warnings.push('Rule 2: Lock anticipation_cue with concrete hands_and_arms cue before contact.');",
    "  const pacing = String(spec.body_mechanics?.motion_pacing || '');",
    "  const cam = String(spec.cinematography?.camera_movement || '');",
    "  if (/micro/i.test(pacing) && /whip/i.test(cam) && !/(end|transition|ចុង\\s*clip)/i.test(cam)) warnings.push('Rule 3: Avoid fast whip camera on micro-movement unless end-of-clip transition.');",
    "  return { json: { spec, warnings } };",
    "});",
  ].join("\n");

  const aggregateCode = [
    "const items = $input.all();",
    "const results = items.map((item, idx) => {",
    "  const raw = item.json || {};",
    "  const compiled = String(raw.compiled_prompt || raw.text || raw.output || '').trim();",
    "  return { index: idx, compiled_prompt: compiled };",
    "});",
    "return [{ json: { count: results.length, results, workflow: 'autonomous-actors-rules-1-3' } }];",
  ].join("\n");

  return {
    name: workflowTitle,
    nodes: [
      {
        parameters: {
          httpMethod: "POST",
          path: "autonomous-actors-prompt-assembler",
          responseMode: "lastNode",
          options: {},
        },
        id: "node-webhook-actors",
        name: "Autonomous Actors Webhook",
        type: "n8n-nodes-base.webhook",
        typeVersion: 2,
        position: [160, 300],
      },
      {
        parameters: {
          jsCode: splitAndCheckCode,
        },
        id: "node-split-validate",
        name: "Split Actors & Check Rules 1-3",
        type: "n8n-nodes-base.code",
        typeVersion: 2,
        position: [430, 300],
      },
      {
        parameters: {
          promptType: "define",
          text: "=Assemble one focused compiled_prompt for this autonomous 3D character JSON spec:\n{{ JSON.stringify($json.spec, null, 2) }}\n\nReturn JSON with keys: compiled_prompt, negative_prompt, notes_km.",
          options: {
            systemMessage: PROMPT_ASSEMBLER_SYSTEM_RULE,
          },
        },
        id: "node-llm-actor-assembler",
        name: "LLM Prompt Assembler (Rules 1-3)",
        type: "@n8n/n8n-nodes-langchain.chainLlm",
        typeVersion: 1.4,
        position: [720, 300],
      },
      {
        parameters: {
          modelName,
          options: {},
        },
        id: "node-gemini-actor-model",
        name: "Google Gemini Chat Model",
        type: "@n8n/n8n-nodes-langchain.lmChatGoogleGemini",
        typeVersion: 1,
        position: [720, 500],
      },
      {
        parameters: {
          jsCode: aggregateCode,
        },
        id: "node-aggregate-actors",
        name: "Aggregate Actor Prompts",
        type: "n8n-nodes-base.code",
        typeVersion: 2,
        position: [1010, 300],
      },
    ],
    connections: {
      "Autonomous Actors Webhook": {
        main: [[{ node: "Split Actors & Check Rules 1-3", type: "main", index: 0 }]],
      },
      "Split Actors & Check Rules 1-3": {
        main: [[{ node: "LLM Prompt Assembler (Rules 1-3)", type: "main", index: 0 }]],
      },
      "Google Gemini Chat Model": {
        ai_languageModel: [[{ node: "LLM Prompt Assembler (Rules 1-3)", type: "ai_languageModel", index: 0 }]],
      },
      "LLM Prompt Assembler (Rules 1-3)": {
        main: [[{ node: "Aggregate Actor Prompts", type: "main", index: 0 }]],
      },
    },
    meta: {
      schema_version: "1.0",
      actor_count: normalizedSpecs.length,
      direct_api_alternative: `${apiBase}/api/prompt-assembler/compile`,
      system_rules_embedded: ["Rule 1 (Single Urge)", "Rule 2 (Pre-contact Lock)", "Rule 3 (Camera Sync)"],
    },
    settings: {
      executionOrder: "v1",
    },
  };
}

