/**
 * Story 3D Scene Transition Styles (ស្ទីលប្តូរឈុត)
 *
 * Pure helpers powering live viewport transitions (both during continuous timeline
 * playback and manual jumps between scenes), per-scene overrides, automatic variety
 * cycling, and matching 2D canvas rendering for WebM video export.
 */

export type Story3DClassicTransitionId =
  | "soft_dissolve"
  | "fade_white"
  | "smooth_blur"
  | "gentle_slide"
  | "soft_curtain"
  | "warm_glow_fade";

export type Story3DCameraTransitionId =
  | "camera_glide"
  | "camera_whip_pan"
  | "camera_dolly_through"
  | "camera_orbit_flow";

export type Story3DGraphicTransitionId =
  | "fade_black"
  | "flash_gold"
  | "curtain_wipe"
  | "iris_circle"
  | "slide_left"
  | "zoom_burst"
  | "lotus_split"
  | "blinds_shutter";

export type Story3DConcreteTransitionId =
  | Story3DClassicTransitionId
  | Story3DCameraTransitionId
  | Story3DGraphicTransitionId;

export type Story3DTransitionStyleId =
  | "none"
  | "auto_classic"
  | "auto_camera"
  | "auto_variety"
  | Story3DConcreteTransitionId;

export interface Story3DTransitionMeta {
  id: Story3DTransitionStyleId;
  labelKm: string;
  shortKm: string;
  descKm: string;
  accentHex: string;
  category: "auto" | "classic" | "camera" | "graphic" | "none";
}

export const STORY3D_CLASSIC_TRANSITIONS: readonly Story3DClassicTransitionId[] = [
  "soft_dissolve",
  "smooth_blur",
  "fade_white",
  "gentle_slide",
  "soft_curtain",
  "warm_glow_fade",
] as const;

export const STORY3D_CAMERA_TRANSITIONS: readonly Story3DCameraTransitionId[] = [
  "camera_glide",
  "camera_whip_pan",
  "camera_dolly_through",
  "camera_orbit_flow",
] as const;

export const STORY3D_GRAPHIC_TRANSITIONS: readonly Story3DGraphicTransitionId[] = [
  "flash_gold",
  "curtain_wipe",
  "iris_circle",
  "slide_left",
  "zoom_burst",
  "lotus_split",
  "blinds_shutter",
  "fade_black",
] as const;

export const STORY3D_CONCRETE_TRANSITIONS: readonly Story3DConcreteTransitionId[] = [
  ...STORY3D_CLASSIC_TRANSITIONS,
  ...STORY3D_CAMERA_TRANSITIONS,
  ...STORY3D_GRAPHIC_TRANSITIONS,
] as const;

export const STORY3D_TRANSITION_IDS: readonly Story3DTransitionStyleId[] = [
  "auto_classic",
  "auto_camera",
  "auto_variety",
  ...STORY3D_CLASSIC_TRANSITIONS,
  ...STORY3D_CAMERA_TRANSITIONS,
  ...STORY3D_GRAPHIC_TRANSITIONS,
  "none",
] as const;



export const STORY3D_TRANSITION_STORAGE_KEY = "apsara_story3d_transition_style_v1";

export const STORY3D_TRANSITION_CATALOG: Record<
  Story3DTransitionStyleId,
  Story3DTransitionMeta
> = {
  auto_classic: {
    id: "auto_classic",
    labelKm: "ធម្មតា Smooth គ្រប់ឈុត (Auto)",
    shortKm: "Auto ធម្មតា",
    descKm: "ប្តូរស្ទីលធម្មតាស្រទន់ៗ ៦ បែបដោយស្វ័យប្រវត្តិ Smooth ស្អាតពី១ឈុតទៅ១ឈុត",
    accentHex: "#34d399",
    category: "auto",
  },
  auto_camera: {
    id: "auto_camera",
    labelKm: "កាមេរ៉ាថតតប្លែកៗ (Auto)",
    shortKm: "Auto កាមេរ៉ា",
    descKm: "ប្តូរចលនាកាមេរ៉ាថតតជាប់គ្នា ៤ ស្ទីលដោយស្វ័យប្រវត្តិ Smooth ដូចថត One-Take",
    accentHex: "#22d3ee",
    category: "auto",
  },
  auto_variety: {
    id: "auto_variety",
    labelKm: "ប្លែកៗគ្រប់ឈុត (Auto)",
    shortKm: "Auto ប្លែកៗ",
    descKm: "ប្តូរស្ទីលផ្សេងៗគ្នាដោយស្វ័យប្រវត្តិ រាល់ពេលលោតពីឈុត១ទៅឈុត១ទៀត",
    accentHex: "#f59e0b",
    category: "auto",
  },
  soft_dissolve: {
    id: "soft_dissolve",
    labelKm: "រលាយស្រទន់ (Soft Dissolve)",
    shortKm: "រលាយស្រទន់",
    descKm: "ប្តូរឈុតដោយរលាយស្រទន់ៗ Smooth ធម្មតា មិនឆ្គងភ្នែក ស័ក្តិសមគ្រប់សាច់រឿង",
    accentHex: "#34d399",
    category: "classic",
  },
  smooth_blur: {
    id: "smooth_blur",
    labelKm: "ព្រាលរលូន (Soft Blur Fade)",
    shortKm: "ព្រាលរលូន",
    descKm: "រូបភាពព្រាលស្រទន់បន្តិចរួចច្បាស់ឡើងវិញ Smooth ទំនើបដូចវីដេអូភាពយន្ត",
    accentHex: "#60a5fa",
    category: "classic",
  },
  fade_white: {
    id: "fade_white",
    labelKm: "រលាយស (Soft White Fade)",
    shortKm: "រលាយស",
    descKm: "រលាយចូលពន្លឺសស្រទន់កក់ក្តៅ ល្អសម្រាប់រឿងគ្រួសារ ឬអនុស្សាវរីយ៍",
    accentHex: "#e2e8f0",
    category: "classic",
  },
  gentle_slide: {
    id: "gentle_slide",
    labelKm: "រំកិលស្រទន់ (Soft Slide Wipe)",
    shortKm: "រំកិលស្រទន់",
    descKm: "បន្ទះស្រមោលគែមទន់រអិលឆ្លងពីឆ្វេងទៅស្តាំ ស្អាតធម្មតា មិនញាក់",
    accentHex: "#2dd4bf",
    category: "classic",
  },
  soft_curtain: {
    id: "soft_curtain",
    labelKm: "បើកស្រទន់ (Soft Curtain Dip)",
    shortKm: "បើកស្រទន់",
    descKm: "ផ្ទាំងស្រមោលងងឹតគែមព្រាលបិទ-បើកពីកណ្តាល Smooth ស្ងប់ស្ងាត់",
    accentHex: "#94a3b8",
    category: "classic",
  },
  warm_glow_fade: {
    id: "warm_glow_fade",
    labelKm: "រលាយកក់ក្តៅ (Warm Sunset Dip)",
    shortKm: "រលាយកក់ក្តៅ",
    descKm: "រលាយពណ៌មាសស្រទន់ដូចពន្លឺថ្ងៃលិច កក់ក្តៅ ស័ក្តិសមនឹងរឿងខ្មែរ",
    accentHex: "#fcd34d",
    category: "classic",
  },
  camera_glide: {
    id: "camera_glide",
    labelKm: "កាមេរ៉ាថតតជាប់ (Smooth Glide)",
    shortKm: "ថតតជាប់",
    descKm: "កាមេរ៉ារអិលថតតជាប់ពីឈុត១ទៅឈុត១ទៀត ដោយគ្មានកាត់ផ្តាច់ (Steadicam)",
    accentHex: "#22d3ee",
    category: "camera",
  },
  camera_whip_pan: {
    id: "camera_whip_pan",
    labelKm: "វាត់កាមេរ៉ាតជាប់ (Whip Pan)",
    shortKm: "វាត់កាមេរ៉ា",
    descKm: "បង្វិលកាមេរ៉ារហ័សផ្ទៀងផ្ទាត់ទិសដៅជាមួយស្រមោលរលកចលនាស៊ីនេម៉ា",
    accentHex: "#38bdf8",
    category: "camera",
  },
  camera_dolly_through: {
    id: "camera_dolly_through",
    labelKm: "ហោះទម្លុះឈុត (Dolly Through)",
    shortKm: "ហោះទម្លុះ",
    descKm: "កាមេរ៉ារំកិលរុញទៅមុខទម្លុះឈុតចាស់ ហើយធ្លាយចេញទៅឈុតថ្មីយ៉ាងរលូន",
    accentHex: "#34d399",
    category: "camera",
  },
  camera_orbit_flow: {
    id: "camera_orbit_flow",
    labelKm: "បង្វិលកាមេរ៉ាជុំ (Orbit Flow)",
    shortKm: "បង្វិលជុំ",
    descKm: "កាមេរ៉ាបង្វិលជារង្វង់កោងបន្តសន្ទុះពីមុំចាស់ទៅមុំថ្មីដូចភាពយន្ត",
    accentHex: "#fbbf24",
    category: "camera",
  },
  flash_gold: {
    id: "flash_gold",
    labelKm: "ពន្លឺមាសអង្គរ",
    shortKm: "ពន្លឺមាស",
    descKm: "ពន្លឺមាសរស្មីភ្លឺចែងចាំងពេលប្តូរឈុត",
    accentHex: "#fbbf24",
    category: "graphic",
  },
  curtain_wipe: {
    id: "curtain_wipe",
    labelKm: "វាំងននរាជវាំង",
    shortKm: "វាំងនន",
    descKm: "វាំងននក្រហម-មាសបិទនិងបើកសងខាងដូចរោងមហោស្រព",
    accentHex: "#dc2626",
    category: "graphic",
  },
  iris_circle: {
    id: "iris_circle",
    labelKm: "រង្វង់ឡេន",
    shortKm: "រង្វង់ឡេន",
    descKm: "រង្វង់មូលបង្រួមចូលកណ្តាល ហើយបើកចេញឈុតថ្មី",
    accentHex: "#0ea5e9",
    category: "graphic",
  },
  slide_left: {
    id: "slide_left",
    labelKm: "រំកិលឆ្វេង-ស្តាំ",
    shortKm: "រំកិល",
    descKm: "បន្ទះពណ៌មាស-ខៀវរអិលកាត់ឆាកយ៉ាងរហ័ស",
    accentHex: "#14b8a6",
    category: "graphic",
  },
  zoom_burst: {
    id: "zoom_burst",
    labelKm: "ពង្រីកលោត",
    shortKm: "ពង្រីកលោត",
    descKm: "រស្មីព្រះអាទិត្យលោតពង្រីកពីកណ្តាល ស័ក្តិសមនឹងវីដេអូកុមារ",
    accentHex: "#ec4899",
    category: "graphic",
  },
  lotus_split: {
    id: "lotus_split",
    labelKm: "បើកផ្កាឈូក",
    shortKm: "ផ្កាឈូក",
    descKm: "ទ្វារពេជ្រ-ផ្កាឈូក ៤ ទិសបើកចេញពីកណ្តាលឆាក",
    accentHex: "#a855f7",
    category: "graphic",
  },
  blinds_shutter: {
    id: "blinds_shutter",
    labelKm: "របាំងកាំជណ្តើរ",
    shortKm: "របាំងឈូត",
    descKm: "សន្លឹករបាំងផ្តេក ៧ ជាន់បិទនិងបើកដូចកាមេរ៉ាភាពយន្ត",
    accentHex: "#6366f1",
    category: "graphic",
  },
  fade_black: {
    id: "fade_black",
    labelKm: "រលាយខ្មៅ",
    shortKm: "រលាយខ្មៅ",
    descKm: "បន្ថយពន្លឺរលាយចូលពណ៌ខ្មៅបែបភាពយន្តបុរាណ",
    accentHex: "#64748b",
    category: "graphic",
  },
  none: {
    id: "none",
    labelKm: "គ្មាន (កាត់ត្រង់)",
    shortKm: "កាត់ត្រង់",
    descKm: "ប្តូរឈុតភ្លាមៗដោយគ្មានឥទ្ធិពល",
    accentHex: "#475569",
    category: "none",
  },
};

export function isClassicSmoothTransition(
  style: "none" | Story3DTransitionStyleId | undefined
): style is Story3DClassicTransitionId {
  return (
    style === "soft_dissolve" ||
    style === "smooth_blur" ||
    style === "fade_white" ||
    style === "gentle_slide" ||
    style === "soft_curtain" ||
    style === "warm_glow_fade"
  );
}

export function isContinuousCameraTransition(
  style: "none" | Story3DTransitionStyleId | undefined
): style is Story3DCameraTransitionId {
  return (
    style === "camera_glide" ||
    style === "camera_whip_pan" ||
    style === "camera_dolly_through" ||
    style === "camera_orbit_flow"
  );
}

export function normalizeTransitionStyle(raw: unknown): Story3DTransitionStyleId {
  if (typeof raw === "string" && raw in STORY3D_TRANSITION_CATALOG) {
    return raw as Story3DTransitionStyleId;
  }
  return "auto_variety";
}

/**
 * Resolves the concrete transition style for a given scene index.
 * Per-scene override wins over the project/toolbar global setting.
 * When `auto_camera` or `auto_variety` is active, adjacent scene indexes always resolve to distinct styles.
 */
export function resolveEffectiveTransitionStyle(
  globalStyle: Story3DTransitionStyleId,
  sceneIndex: number,
  perSceneStyle?: Story3DTransitionStyleId
): "none" | Story3DConcreteTransitionId {
  const chosen = perSceneStyle ? perSceneStyle : globalStyle;
  if (chosen === "none") return "none";
  if (chosen === "auto_classic") {
    const len = STORY3D_CLASSIC_TRANSITIONS.length;
    const safeIdx = ((Math.floor(sceneIndex) % len) + len) % len;
    return STORY3D_CLASSIC_TRANSITIONS[safeIdx];
  }
  if (chosen === "auto_camera") {
    const len = STORY3D_CAMERA_TRANSITIONS.length;
    const safeIdx = ((Math.floor(sceneIndex) % len) + len) % len;
    return STORY3D_CAMERA_TRANSITIONS[safeIdx];
  }
  if (chosen === "auto_variety") {
    const len = STORY3D_CONCRETE_TRANSITIONS.length;
    const safeIdx = ((Math.floor(sceneIndex) % len) + len) % len;
    return STORY3D_CONCRETE_TRANSITIONS[safeIdx];
  }
  return chosen;
}

/**
 * Recommended half-boundary transition duration (seconds) so continuous camera moves
 * breathe smoothly while graphic wipes stay snappy.
 */
export function resolveTransitionDurationSec(
  style: "none" | Story3DConcreteTransitionId
): number {
  switch (style) {
    case "soft_dissolve":
      return 0.68;
    case "smooth_blur":
      return 0.66;
    case "fade_white":
      return 0.62;
    case "gentle_slide":
      return 0.6;
    case "soft_curtain":
      return 0.64;
    case "warm_glow_fade":
      return 0.68;
    case "camera_glide":
      return 0.9;
    case "camera_whip_pan":
      return 0.64;
    case "camera_dolly_through":
      return 0.84;
    case "camera_orbit_flow":
      return 0.96;
    case "none":
      return 0;
    default:
      return 0.44;
  }
}

/**
 * Recommended duration (ms) for manual scene-jump opening transitions.
 */
export function resolveJumpTransitionMs(
  style: "none" | Story3DConcreteTransitionId
): number {
  switch (style) {
    case "soft_dissolve":
      return 740;
    case "smooth_blur":
      return 720;
    case "fade_white":
      return 680;
    case "gentle_slide":
      return 660;
    case "soft_curtain":
      return 700;
    case "warm_glow_fade":
      return 740;
    case "camera_glide":
      return 860;
    case "camera_whip_pan":
      return 600;
    case "camera_dolly_through":
      return 800;
    case "camera_orbit_flow":
      return 920;
    case "none":
      return 0;
    default:
      return 560;
  }
}

/**
 * Recommended duration (ms) for the toolbar Preview ("សាកល្បង") animation.
 */
export function resolvePreviewTransitionMs(
  style: "none" | Story3DConcreteTransitionId
): number {
  switch (style) {
    case "soft_dissolve":
      return 1120;
    case "smooth_blur":
      return 1100;
    case "fade_white":
      return 1020;
    case "gentle_slide":
      return 1020;
    case "soft_curtain":
      return 1080;
    case "warm_glow_fade":
      return 1140;
    case "camera_glide":
      return 1320;
    case "camera_whip_pan":
      return 960;
    case "camera_dolly_through":
      return 1220;
    case "camera_orbit_flow":
      return 1380;
    case "none":
      return 0;
    default:
      return 860;
  }
}

/**
 * Maps transition phase u in [0, 1] to visual coverage in [0, 1]:
 * - u = 0 -> 0 (fully clear)
 * - u in (0, 0.5] -> closes smoothly to 1 (peak cover at scene boundary)
 * - u in (0.5, 1) -> opens smoothly back to 0 (new scene fully revealed)
 * - u = 1 -> 0 (fully clear)
 */
export function computeTransitionCover(phase: number): number {
  if (!Number.isFinite(phase) || phase <= 0 || phase >= 1) return 0;
  const t = phase <= 0.5 ? phase * 2 : (1 - phase) * 2;
  // Smooth cubic ease-in-out
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export interface CameraTransitionTransform {
  active: boolean;
  /** Offset added to camera world position while gliding across a scene cut */
  posOffset: readonly [number, number, number];
  /** Offset added to camera look-at target for natural Steadicam lead/lag */
  lookOffset: readonly [number, number, number];
  /** Lens breathing FOV delta (degrees) */
  fovOffset: number;
  /** Subtle Dutch roll (radians) applied around camera view axis */
  rollRad: number;
  /** Multiplier applied to exponential camera damping lambda (lower = silkier carry across cut) */
  dampingLambdaScale: number;
  /** Subtle cinema optical blur (pixels) peaking gently at the crossover */
  blurPx: number;
  /** Normalized optical envelope [0..1] peaking at phase 0.5 */
  cover: number;
}

const INACTIVE_CAMERA_TRANSFORM: CameraTransitionTransform = {
  active: false,
  posOffset: [0, 0, 0],
  lookOffset: [0, 0, 0],
  fovOffset: 0,
  rollRad: 0,
  dampingLambdaScale: 1,
  blurPx: 0,
  cover: 0,
};

/**
 * Computes C1-smooth continuous camera motion (position, lookAt lead, FOV breath, roll,
 * damping relaxation, and subtle optical blur) across a scene boundary.
 *
 * Momentum direction flips cleanly at phase = 0.5 so Scene A's exit carries straight
 * into Scene B's entry like a single unbroken camera take.
 */
export function computeCameraTransitionTransform(
  style: "none" | Story3DConcreteTransitionId,
  phase: number
): CameraTransitionTransform {
  if (!isContinuousCameraTransition(style) || !Number.isFinite(phase) || phase <= 0 || phase >= 1) {
    return INACTIVE_CAMERA_TRANSFORM;
  }

  const exiting = phase <= 0.5;
  // Zero-jerk momentum curve: accelerate smoothly into the cut, decelerate smoothly out of it.
  const momentum = exiting
    ? Math.pow(Math.max(0, Math.min(1, phase * 2)), 2.15)
    : Math.pow(Math.max(0, Math.min(1, 1 - (phase - 0.5) * 2)), 2.4);
  const signed = exiting ? momentum : -momentum;
  const cover = computeTransitionCover(phase);
  // Smooth damping relaxation dips near the crossover so camera glides without snapping.
  const dampScale = 1 - cover * 0.48;

  if (style === "camera_glide") {
    return {
      active: true,
      posOffset: [signed * 1.15, cover * 0.16, -signed * 0.78],
      lookOffset: [signed * 0.48, cover * 0.04, -signed * 0.16],
      fovOffset: cover * 3.0,
      rollRad: -signed * 0.014,
      dampingLambdaScale: Math.max(0.45, dampScale),
      blurPx: cover * 2.4,
      cover,
    };
  }

  if (style === "camera_whip_pan") {
    return {
      active: true,
      posOffset: [signed * 3.15, cover * 0.08, cover * 0.35],
      lookOffset: [signed * 2.1, 0, 0],
      fovOffset: cover * 6.8,
      rollRad: -signed * 0.056,
      dampingLambdaScale: Math.max(0.48, 1 - cover * 0.42),
      blurPx: cover * 6.8,
      cover,
    };
  }

  if (style === "camera_dolly_through") {
    return {
      active: true,
      posOffset: [signed * 0.18, signed * 0.24, -signed * 2.35],
      lookOffset: [0, signed * 0.08, -signed * 0.75],
      fovOffset: cover * 9.5,
      rollRad: 0,
      dampingLambdaScale: Math.max(0.42, 1 - cover * 0.52),
      blurPx: cover * 6.4,
      cover,
    };
  }

  // camera_orbit_flow
  const arcAngle = signed * 0.58;
  return {
    active: true,
    posOffset: [Math.sin(arcAngle) * 3.25, cover * 0.42, (1 - Math.cos(arcAngle)) * 1.6 + cover * 0.45],
    lookOffset: [signed * 0.38, cover * 0.06, 0],
    fovOffset: cover * 4.2,
    rollRad: signed * 0.032,
    dampingLambdaScale: Math.max(0.44, 1 - cover * 0.5),
    blurPx: cover * 3.2,
    cover,
  };
}

/**
 * Computes transition phase in [0, 1] for continuous timeline playback.
 * Returns:
 * - 0 in the middle of a scene (no overlay)
 * - (0, 0.5] at the end of a scene (closing transition)
 * - [0.5, 1) at the start of a scene (opening transition)
 */
export function computePlaybackTransitionPhase(
  localTimeSec: number,
  sceneDurationSec: number,
  transitionSec = 0.44
): number {
  const safeDur = Math.max(1, Number.isFinite(sceneDurationSec) ? sceneDurationSec : 1);
  const f = Math.min(Math.max(0.18, transitionSec), safeDur * 0.32);
  if (localTimeSec >= 0 && localTimeSec < f) {
    return 0.5 + 0.5 * (localTimeSec / f);
  }
  const rem = safeDur - localTimeSec;
  if (rem >= 0 && rem < f) {
    return 0.5 * (1 - rem / f);
  }
  return 0;
}

/**
 * Draws the active transition style directly onto a 2D canvas (for WebM export).
 */
export function drawCanvasTransitionEffect(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  style: "none" | Story3DConcreteTransitionId,
  phase: number
): void {
  if (style === "none") return;
  const cover = computeTransitionCover(phase);
  if (cover <= 0.008) return;

  ctx.save();
  try {
    if (style === "soft_dissolve") {
      // Gentle luminous-neutral veil dissolve (silky, zero harsh flash)
      const rad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        0,
        w * 0.5,
        h * 0.5,
        Math.hypot(w, h) * 0.68
      );
      rad.addColorStop(0, `rgba(226, 232, 240, ${(cover * 0.52).toFixed(3)})`);
      rad.addColorStop(0.55, `rgba(30, 41, 59, ${(cover * 0.68).toFixed(3)})`);
      rad.addColorStop(1, `rgba(11, 16, 26, ${(cover * 0.84).toFixed(3)})`);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
    } else if (style === "smooth_blur") {
      // Soft atmospheric focus-mist bloom approximating Gaussian defocus dissolve
      const rad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.05,
        w * 0.5,
        h * 0.5,
        Math.hypot(w, h) * 0.65
      );
      rad.addColorStop(0, `rgba(241, 245, 249, ${(cover * 0.42).toFixed(3)})`);
      rad.addColorStop(0.48, `rgba(148, 163, 184, ${(cover * 0.34).toFixed(3)})`);
      rad.addColorStop(1, `rgba(15, 23, 42, ${(cover * 0.58).toFixed(3)})`);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
    } else if (style === "fade_white") {
      // Silky warm-ivory dip-to-white film fade
      const rad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        0,
        w * 0.5,
        h * 0.5,
        Math.hypot(w, h) * 0.72
      );
      rad.addColorStop(0, `rgba(255, 253, 248, ${Math.min(0.96, cover * 0.98).toFixed(3)})`);
      rad.addColorStop(1, `rgba(241, 245, 249, ${Math.min(0.92, cover * 0.9).toFixed(3)})`);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
    } else if (style === "gentle_slide") {
      // Feathered minimalist matte wipe gliding smoothly left-to-right
      const exiting = phase <= 0.5;
      const edgeW = w * 0.45;
      const span = w + edgeW * 2;
      const x = exiting ? -edgeW + cover * span - edgeW : -edgeW + (1 - cover) * span;
      const grad = ctx.createLinearGradient(x, 0, x + span, 0);
      grad.addColorStop(0, "rgba(15, 23, 42, 0)");
      grad.addColorStop(0.24, `rgba(15, 23, 42, ${(cover * 0.88).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(30, 41, 59, ${(cover * 0.94).toFixed(3)})`);
      grad.addColorStop(0.76, `rgba(15, 23, 42, ${(cover * 0.88).toFixed(3)})`);
      grad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (style === "soft_curtain") {
      // Calm feathered slate curtains closing softly toward center
      const halfW = w * 0.5;
      const feather = Math.max(24, w * 0.22);
      const reach = halfW * Math.min(1, cover * 1.15);
      const leftGrad = ctx.createLinearGradient(0, 0, Math.min(w, reach + feather), 0);
      leftGrad.addColorStop(0, `rgba(9, 13, 22, ${Math.min(0.96, cover * 0.98).toFixed(3)})`);
      leftGrad.addColorStop(0.62, `rgba(15, 23, 42, ${Math.min(0.9, cover * 0.88).toFixed(3)})`);
      leftGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, Math.min(w, reach + feather), h);

      const rightStart = Math.max(0, w - reach - feather);
      const rightGrad = ctx.createLinearGradient(w, 0, rightStart, 0);
      rightGrad.addColorStop(0, `rgba(9, 13, 22, ${Math.min(0.96, cover * 0.98).toFixed(3)})`);
      rightGrad.addColorStop(0.62, `rgba(15, 23, 42, ${Math.min(0.9, cover * 0.88).toFixed(3)})`);
      rightGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = rightGrad;
      ctx.fillRect(rightStart, 0, w - rightStart, h);
    } else if (style === "warm_glow_fade") {
      // Cozy sunset amber-cream dissolve tailored for warm storytelling
      const rad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.45,
        0,
        w * 0.5,
        h * 0.5,
        Math.hypot(w, h) * 0.72
      );
      rad.addColorStop(0, `rgba(255, 248, 225, ${(cover * 0.86).toFixed(3)})`);
      rad.addColorStop(0.45, `rgba(251, 191, 36, ${(cover * 0.48).toFixed(3)})`);
      rad.addColorStop(1, `rgba(69, 26, 3, ${(cover * 0.68).toFixed(3)})`);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);
    } else if (style === "camera_glide") {
      // Soft atmospheric cinema lens mist + gentle vignette breath (keeps scene continuously visible)
      const mistAlpha = Math.min(0.32, cover * 0.32);
      const rad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.08,
        w * 0.5,
        h * 0.5,
        Math.hypot(w, h) * 0.62
      );
      rad.addColorStop(0, `rgba(226, 244, 255, ${(mistAlpha * 0.72).toFixed(3)})`);
      rad.addColorStop(0.55, `rgba(186, 230, 253, ${(mistAlpha * 0.24).toFixed(3)})`);
      rad.addColorStop(1, `rgba(11, 18, 32, ${(cover * 0.42).toFixed(3)})`);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Subtle warm-cyan lens sheen drifting horizontally
      const entering = phase > 0.5;
      const sx = entering ? w * (0.68 - cover * 0.25) : w * (0.32 + cover * 0.25);
      const sheen = ctx.createLinearGradient(sx - w * 0.32, 0, sx + w * 0.32, 0);
      sheen.addColorStop(0, "rgba(255,255,255,0)");
      sheen.addColorStop(0.5, `rgba(255, 247, 224, ${(cover * 0.22).toFixed(3)})`);
      sheen.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, w, h);
    } else if (style === "camera_whip_pan") {
      // Translucent horizontal motion-blur sweep + silky directional speed streaks
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, `rgba(10, 18, 34, ${(cover * 0.36).toFixed(3)})`);
      grad.addColorStop(0.35, `rgba(56, 189, 248, ${(cover * 0.24).toFixed(3)})`);
      grad.addColorStop(0.5, `rgba(240, 249, 255, ${(cover * 0.42).toFixed(3)})`);
      grad.addColorStop(0.65, `rgba(251, 191, 36, ${(cover * 0.2).toFixed(3)})`);
      grad.addColorStop(1, `rgba(10, 18, 34, ${(cover * 0.36).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const streakCount = 14;
      const dir = phase <= 0.5 ? -1 : 1;
      for (let i = 0; i < streakCount; i += 1) {
        const y = ((i + 0.5) / streakCount) * h;
        const sh = Math.max(2, (h / streakCount) * (0.28 + ((i * 37) % 10) * 0.04));
        const shift = dir * (1 - cover) * w * 0.4;
        const sg = ctx.createLinearGradient(shift, y, w + shift, y);
        const alpha = cover * (0.08 + ((i * 19) % 7) * 0.025);
        sg.addColorStop(0, "rgba(255,255,255,0)");
        sg.addColorStop(0.45, i % 3 === 0 ? `rgba(186,230,253,${alpha.toFixed(3)})` : `rgba(255,251,235,${alpha.toFixed(3)})`);
        sg.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = sg;
        ctx.fillRect(0, y - sh * 0.5, w, sh);
      }
    } else if (style === "camera_dolly_through") {
      // Soft radial optical tunnel bloom & dreamy atmospheric mist push-through
      const cx = w * 0.5;
      const cy = h * 0.5;
      const outerR = Math.hypot(w, h) * 0.62;
      const bloom = ctx.createRadialGradient(cx, cy, outerR * 0.04, cx, cy, outerR);
      bloom.addColorStop(0, `rgba(236, 253, 245, ${(cover * 0.46).toFixed(3)})`);
      bloom.addColorStop(0.32, `rgba(167, 243, 208, ${(cover * 0.22).toFixed(3)})`);
      bloom.addColorStop(0.7, `rgba(15, 23, 42, ${(cover * 0.22).toFixed(3)})`);
      bloom.addColorStop(1, `rgba(6, 12, 22, ${(cover * 0.52).toFixed(3)})`);
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = `rgba(255, 255, 255, ${(cover * 0.16).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.5, Math.min(w, h) * 0.004);
      const rays = 16;
      for (let i = 0; i < rays; i += 1) {
        const a = (i / rays) * Math.PI * 2;
        const r0 = outerR * (0.28 + (1 - cover) * 0.14);
        const r1 = outerR * 0.98;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.stroke();
      }
    } else if (style === "camera_orbit_flow") {
      // Sweeping golden-cyan Steadicam light-leak kiss + breathing cinema vignette
      const cx = w * (0.5 + (phase - 0.5) * 0.72);
      const cy = h * 0.42;
      const leakR = Math.hypot(w, h) * 0.55;
      const leak = ctx.createRadialGradient(cx, cy, 0, cx, cy, leakR);
      leak.addColorStop(0, `rgba(254, 243, 199, ${(cover * 0.36).toFixed(3)})`);
      leak.addColorStop(0.38, `rgba(251, 191, 36, ${(cover * 0.18).toFixed(3)})`);
      leak.addColorStop(0.7, `rgba(56, 189, 248, ${(cover * 0.1).toFixed(3)})`);
      leak.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = leak;
      ctx.fillRect(0, 0, w, h);

      const vig = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.25,
        w * 0.5,
        h * 0.5,
        Math.hypot(w, h) * 0.62
      );
      vig.addColorStop(0, "rgba(6, 9, 16, 0)");
      vig.addColorStop(1, `rgba(6, 9, 16, ${(cover * 0.44).toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    } else if (style === "fade_black") {
      ctx.fillStyle = `rgba(6, 9, 16, ${Math.min(1, cover).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    } else if (style === "flash_gold") {
      const grad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        0,
        w * 0.5,
        h * 0.5,
        Math.hypot(w, h) * 0.65
      );
      grad.addColorStop(0, `rgba(255, 251, 235, ${Math.min(1, cover * 1.15).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(251, 191, 36, ${Math.min(1, cover * 0.96).toFixed(3)})`);
      grad.addColorStop(1, `rgba(180, 83, 9, ${Math.min(1, cover * 0.92).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (style === "curtain_wipe") {
      const halfW = w * 0.52 * cover;
      const leftGrad = ctx.createLinearGradient(0, 0, Math.max(1, halfW), 0);
      leftGrad.addColorStop(0, "#450a0a");
      leftGrad.addColorStop(0.75, "#991b1b");
      leftGrad.addColorStop(1, "#7f1d1d");
      ctx.fillStyle = leftGrad;
      ctx.fillRect(0, 0, halfW, h);
      ctx.fillRect(w - halfW, 0, halfW, h);
      const trim = Math.max(4, w * 0.008);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(halfW - trim, 0, trim, h);
      ctx.fillRect(w - halfW, 0, trim, h);
    } else if (style === "iris_circle") {
      const maxR = Math.hypot(w, h) * 0.55;
      const r = Math.max(0, maxR * (1 - cover));
      ctx.fillStyle = "#070b14";
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(w * 0.5, h * 0.5, r, 0, Math.PI * 2, true);
      ctx.fill("evenodd");
      if (r > 4 && r < maxR * 0.98) {
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = Math.max(3, Math.min(w, h) * 0.01);
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (style === "slide_left") {
      const entering = phase <= 0.5;
      const span = w * 1.25;
      const x = entering ? w - cover * span : -(1 - cover) * span;
      const grad = ctx.createLinearGradient(x, 0, x + span, 0);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(0.18, "#0d9488");
      grad.addColorStop(0.5, "#f59e0b");
      grad.addColorStop(0.82, "#0284c7");
      grad.addColorStop(1, "#0f172a");
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, span, h);
    } else if (style === "zoom_burst") {
      ctx.fillStyle = `rgba(236, 72, 153, ${(cover * 0.45).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      const rays = 12;
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      const outer = Math.hypot(w, h) * 0.72 * (0.35 + cover * 0.85);
      for (let i = 0; i < rays; i += 1) {
        const a0 = (i / rays) * Math.PI * 2 + cover * 0.5;
        const a1 = a0 + Math.PI / rays;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, outer, a0, a1);
        ctx.closePath();
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(251, 191, 36, ${(cover * 0.92).toFixed(3)})`
            : `rgba(15, 23, 42, ${(cover * 0.88).toFixed(3)})`;
        ctx.fill();
      }
      ctx.restore();
    } else if (style === "lotus_split") {
      const halfW = w * 0.5;
      const halfH = h * 0.5;
      const openR = (1 - cover) * Math.max(halfW, halfH) * 1.45;
      ctx.fillStyle = "#2e1065";
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.moveTo(halfW, halfH - openR);
      ctx.lineTo(halfW + openR, halfH);
      ctx.lineTo(halfW, halfH + openR);
      ctx.lineTo(halfW - openR, halfH);
      ctx.closePath();
      ctx.fill("evenodd");
      ctx.strokeStyle = "#f0abfc";
      ctx.lineWidth = Math.max(3, Math.min(w, h) * 0.012);
      ctx.beginPath();
      ctx.moveTo(halfW, halfH - openR);
      ctx.lineTo(halfW + openR, halfH);
      ctx.lineTo(halfW, halfH + openR);
      ctx.lineTo(halfW - openR, halfH);
      ctx.closePath();
      ctx.stroke();
    } else if (style === "blinds_shutter") {
      const slats = 7;
      const slatH = h / slats;
      for (let i = 0; i < slats; i += 1) {
        const localCover = Math.max(0, Math.min(1, cover * 1.25 - (i / slats) * 0.25));
        const bh = slatH * localCover;
        ctx.fillStyle = i % 2 === 0 ? "#0f172a" : "#1e1b4b";
        ctx.fillRect(0, i * slatH + (slatH - bh) * 0.5, w, bh + 1);
        if (bh > 4) {
          ctx.fillStyle = "rgba(251, 191, 36, 0.55)";
          ctx.fillRect(0, i * slatH + (slatH - bh) * 0.5, w, 2);
        }
      }
    }
  } finally {
    ctx.restore();
  }
}
