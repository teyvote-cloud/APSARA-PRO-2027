import type { ApsaraVoice } from "../data/apsaraCatalog.ts";

export type VoiceAvatarArchetype =
  | "female-young"
  | "female-mature"
  | "male-young"
  | "male-mature"
  | "elder"
  | "child";

export type VoiceAvatarIconKey =
  | "bot"
  | "flame"
  | "wand"
  | "search"
  | "megaphone"
  | "trophy"
  | "radio"
  | "smile"
  | "store"
  | "graduation"
  | "mic"
  | "crown"
  | "book"
  | "globe"
  | "heart"
  | "sparkles"
  | "user";

export interface VoiceAvatarMeta {
  archetype: VoiceAvatarArchetype;
  iconKey: VoiceAvatarIconKey;
  /** CSS ring/border color class tuned for dark studio cards */
  ringClass: string;
  /** Soft studio backdrop gradient for special emblem cards or fallback */
  bgGradientClass: string;
  /** Accent background for the micro role icon chip */
  badgeBgClass: string;
  /** Accent text color for the micro role icon chip */
  badgeTextClass: string;
  /** True for non-human fantasy/sci-fi characters rendered with bespoke emblem art */
  useEmblemArt: boolean;
  /** Subtle hue/filter tweak so two voices sharing an archetype look subtly distinct */
  portraitFilterClass: string;
  /** Compact accessible title describing the icon/role */
  roleBadgeTitle: string;
  /** Short 1-2 character monogram fallback */
  initials: string;
}

interface PaletteToken {
  ringClass: string;
  bgGradientClass: string;
  badgeBgClass: string;
  badgeTextClass: string;
  portraitFilterClass: string;
}

const PALETTE_TOKENS: readonly PaletteToken[] = [
  {
    ringClass: "ring-amber-400/70 border-amber-300/40",
    bgGradientClass: "from-amber-500/30 via-slate-900 to-amber-950/60",
    badgeBgClass: "bg-amber-500",
    badgeTextClass: "text-slate-950",
    portraitFilterClass: "saturate-105 contrast-105",
  },
  {
    ringClass: "ring-cyan-400/70 border-cyan-300/40",
    bgGradientClass: "from-cyan-500/30 via-slate-900 to-sky-950/60",
    badgeBgClass: "bg-cyan-400",
    badgeTextClass: "text-slate-950",
    portraitFilterClass: "hue-rotate-[-6deg] saturate-105",
  },
  {
    ringClass: "ring-emerald-400/70 border-emerald-300/40",
    bgGradientClass: "from-emerald-500/30 via-slate-900 to-teal-950/60",
    badgeBgClass: "bg-emerald-400",
    badgeTextClass: "text-slate-950",
    portraitFilterClass: "hue-rotate-[6deg] contrast-105",
  },
  {
    ringClass: "ring-rose-400/70 border-rose-300/40",
    bgGradientClass: "from-rose-500/30 via-slate-900 to-pink-950/60",
    badgeBgClass: "bg-rose-400",
    badgeTextClass: "text-slate-950",
    portraitFilterClass: "hue-rotate-[-10deg] saturate-110",
  },
  {
    ringClass: "ring-indigo-400/70 border-indigo-300/40",
    bgGradientClass: "from-indigo-500/30 via-slate-900 to-violet-950/60",
    badgeBgClass: "bg-indigo-400",
    badgeTextClass: "text-slate-950",
    portraitFilterClass: "hue-rotate-[12deg] brightness-105",
  },
  {
    ringClass: "ring-orange-400/70 border-orange-300/40",
    bgGradientClass: "from-orange-500/30 via-slate-900 to-amber-950/60",
    badgeBgClass: "bg-orange-400",
    badgeTextClass: "text-slate-950",
    portraitFilterClass: "saturate-110 brightness-105",
  },
  {
    ringClass: "ring-teal-400/70 border-teal-300/40",
    bgGradientClass: "from-teal-500/30 via-slate-900 to-emerald-950/60",
    badgeBgClass: "bg-teal-400",
    badgeTextClass: "text-slate-950",
    portraitFilterClass: "hue-rotate-[10deg] contrast-105",
  },
  {
    ringClass: "ring-fuchsia-400/70 border-fuchsia-300/40",
    bgGradientClass: "from-fuchsia-500/30 via-slate-900 to-purple-950/60",
    badgeBgClass: "bg-fuchsia-400",
    badgeTextClass: "text-slate-950",
    portraitFilterClass: "hue-rotate-[-12deg] saturate-105",
  },
];

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getInitials(name: string): string {
  const cleaned = String(name || "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[·—-]/g, " ")
    .trim();
  if (!cleaned) return "AV";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export type MinimalVoiceForAvatar = Pick<
  ApsaraVoice,
  "id" | "name" | "gender" | "language"
> &
  Partial<
    Pick<
      ApsaraVoice,
      "category" | "ageLabel" | "ageGroup" | "khmerRole" | "isCustomClone"
    >
  >;

/**
 * Deterministically maps every ApsaraVox Studio voice (23 base + 34 Phumi 48kHz + custom clones)
 * to a curated portrait archetype, bespoke emblem for fantasy/sci-fi roles, accent ring, and role icon.
 */
export function getVoiceAvatarMeta(voice: MinimalVoiceForAvatar): VoiceAvatarMeta {
  const id = String(voice.id || "").toLowerCase();
  const name = String(voice.name || "").toLowerCase();
  const role = String(voice.khmerRole || "").toLowerCase();
  const ageLabel = String(voice.ageLabel || "").toLowerCase();
  const combined = `${id} ${name} ${role} ${ageLabel}`;
  const isFemale = voice.gender === "female";

  const basePalette = PALETTE_TOKENS[stableHash(`${voice.id}:${voice.name}`) % PALETTE_TOKENS.length];
  const initials = getInitials(voice.name);

  // Special non-human / fantasy / sci-fi characters get distinctive emblem artwork
  if (id.includes("robot") || /\brobot\b|មនុស្សយន្ត/.test(combined)) {
    return {
      archetype: "male-mature",
      iconKey: "bot",
      ringClass: "ring-cyan-400/80 border-cyan-300/60",
      bgGradientClass: "from-cyan-500/40 via-slate-900 to-blue-950/90",
      badgeBgClass: "bg-cyan-400",
      badgeTextClass: "text-slate-950",
      useEmblemArt: true,
      portraitFilterClass: "",
      roleBadgeTitle: "មនុស្សយន្ត",
      initials: "RB",
    };
  }

  if (id.includes("giant") || /\bgiant\b|យក្ស/.test(combined)) {
    return {
      archetype: "male-mature",
      iconKey: "flame",
      ringClass: "ring-orange-400/85 border-orange-300/60",
      bgGradientClass: "from-orange-600/45 via-stone-900 to-red-950/90",
      badgeBgClass: "bg-orange-400",
      badgeTextClass: "text-slate-950",
      useEmblemArt: true,
      portraitFilterClass: "",
      roleBadgeTitle: "យក្ស",
      initials: "GT",
    };
  }

  if (id.includes("witch") || /\bwitch\b|មេធ្មប់/.test(combined)) {
    return {
      archetype: "female-mature",
      iconKey: "wand",
      ringClass: "ring-fuchsia-400/85 border-fuchsia-300/60",
      bgGradientClass: "from-fuchsia-600/45 via-purple-950 to-slate-950",
      badgeBgClass: "bg-fuchsia-400",
      badgeTextClass: "text-slate-950",
      useEmblemArt: true,
      portraitFilterClass: "",
      roleBadgeTitle: "មេធ្មប់",
      initials: "WT",
    };
  }

  // Age/archetype classification
  const isChild =
    voice.ageGroup === "child" ||
    /child|toddler|little boy|little girl|schoolboy|schoolgirl|កុមារ|ក្មេងប្រុសតូច|ក្មេងស្រីតូច|ក្មេងប្រុស\b|ក្មេងស្រី\b/.test(
      combined
    ) ||
    id === "12966" || // Nita
    id === "16985"; // Dara

  const isElder =
    voice.ageGroup === "senior" ||
    /grandfather|grandmother|elder|senior|លោកតា|លោកយាយ|ចាស់ជរា|ព្រឹទ្ធាចារ្យ/.test(
      combined
    ) ||
    id === "89" || // Oudom
    id === "85"; // Theary

  const isMature =
    /mother|father|middle_aged|middle-aged|teacher|detective|newsreader|announcer|deep narrator|warm narrator|ម៉ាក់|ប៉ា|វ័យកណ្ដាល|អ្នកគ្រូ|អ្នកស៊ើបអង្កេត|អ្នកអានព័ត៌មាន|អ្នកប្រកាស/.test(
      combined
    ) ||
    id === "36" || // Borey
    id === "87" || // Rithy
    id === "16989" || // Seth
    id === "16993" || // Sophon
    id === "18354" || // James
    id === "phumi_piseth";

  let archetype: VoiceAvatarArchetype;
  if (isChild) {
    archetype = "child";
  } else if (isElder) {
    archetype = isFemale ? "female-mature" : "elder";
  } else if (isMature) {
    archetype = isFemale ? "female-mature" : "male-mature";
  } else {
    archetype = isFemale ? "female-young" : "male-young";
  }

  // Role micro-badge icon selection
  let iconKey: VoiceAvatarIconKey = isFemale ? "sparkles" : "mic";
  let roleBadgeTitle = isFemale ? "សំឡេងស្រី" : "សំឡេងប្រុស";

  if (voice.isCustomClone) {
    iconKey = "sparkles";
    roleBadgeTitle = "Clone ផ្ទាល់ខ្លួន";
  } else if (/detective|អ្នកស៊ើបអង្កេត/.test(combined)) {
    iconKey = "search";
    roleBadgeTitle = "អ្នកស៊ើបអង្កេត";
  } else if (/announcer|អ្នកប្រកាស/.test(combined)) {
    iconKey = "megaphone";
    roleBadgeTitle = "អ្នកប្រកាស";
  } else if (/sports|commentator|កីឡា/.test(combined)) {
    iconKey = "trophy";
    roleBadgeTitle = "អត្ថាធិប្បាយកីឡា";
  } else if (/newsreader|អ្នកអានព័ត៌មាន/.test(combined)) {
    iconKey = "radio";
    roleBadgeTitle = "អ្នកអានព័ត៌មាន";
  } else if (/comic|កំប្លែង/.test(combined)) {
    iconKey = "smile";
    roleBadgeTitle = "តួកំប្លែង";
  } else if (/market|seller|អ្នកលក់/.test(combined)) {
    iconKey = "store";
    roleBadgeTitle = "អ្នកលក់";
  } else if (/teacher|អ្នកគ្រូ/.test(combined)) {
    iconKey = "graduation";
    roleBadgeTitle = "អ្នកគ្រូ";
  } else if (/narrator|storyteller|និទានរឿង/.test(combined)) {
    iconKey = "book";
    roleBadgeTitle = "អ្នកនិទានរឿង";
  } else if (/mother|father|ម៉ាក់|ប៉ា/.test(combined)) {
    iconKey = "heart";
    roleBadgeTitle = "គ្រួសារ";
  } else if (isElder) {
    iconKey = "crown";
    roleBadgeTitle = "ព្រឹទ្ធាចារ្យ";
  } else if (voice.language === "English") {
    iconKey = "globe";
    roleBadgeTitle = "English";
  } else if (isChild) {
    iconKey = "smile";
    roleBadgeTitle = "កុមារ";
  }

  return {
    archetype,
    iconKey,
    ringClass: basePalette.ringClass,
    bgGradientClass: basePalette.bgGradientClass,
    badgeBgClass: basePalette.badgeBgClass,
    badgeTextClass: basePalette.badgeTextClass,
    useEmblemArt: false,
    portraitFilterClass: basePalette.portraitFilterClass,
    roleBadgeTitle,
    initials,
  };
}
