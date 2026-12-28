import {
  DOLL_CHARACTER_CATALOG,
  DOLL_CHARACTER_IDS,
  type DollCharacterId,
} from "./roamingDollState.ts";
import {
  STORY3D_WILDLIFE_CATALOG,
  STORY3D_WILDLIFE_IDS,
} from "./story3dWildlife.ts";
import {
  STORY3D_VEHICLE_CATALOG,
  STORY3D_VEHICLE_IDS,
} from "./story3dVehicles.ts";

export type DollCountryId = "khmer" | "chinese" | "japanese" | "korean" | "indian" | "thai" | "vietnamese" | "filipino" | "malaysian" | "english" | "french" | "russian" | "american" | "mongolian";

export type CharacterFilterId =
  | "all"
  | DollCountryId
  | "wildlife"
  | "vehicles";

export interface DollCountryMeta {
  id: DollCountryId;
  labelKm: string;
  shortKm: string;
  searchKeywords: readonly string[];
  accentTextClass: string;
  accentBgActiveClass: string;
  accentBorderActiveClass: string;
}

export const DOLL_COUNTRY_IDS: readonly DollCountryId[] = [
  "khmer",
  "chinese",
  "japanese",
  "korean",
  "indian",
  "thai",
  "vietnamese",
  "filipino",
  "malaysian",
  "english",
  "french",
  "russian",
  "american",
  "mongolian",
] as const;

export const DOLL_COUNTRY_CATALOG: Record<DollCountryId, DollCountryMeta> = {
  khmer: {
    id: "khmer",
    labelKm: "កម្ពុជា (ខ្មែរ)",
    shortKm: "កម្ពុជា",
    searchKeywords: ["ខ្មែរ", "កម្ពុជា", "khmer", "cambodia"],
    accentTextClass: "text-amber-200",
    accentBgActiveClass: "bg-amber-400/20",
    accentBorderActiveClass: "border-amber-300/60",
  },
  chinese: {
    id: "chinese",
    labelKm: "ប្រទេសចិន",
    shortKm: "ចិន",
    searchKeywords: ["ចិន", "chinese", "china"],
    accentTextClass: "text-rose-200",
    accentBgActiveClass: "bg-rose-500/20",
    accentBorderActiveClass: "border-rose-300/60",
  },
  japanese: {
    id: "japanese",
    labelKm: "ប្រទេសជប៉ុន",
    shortKm: "ជប៉ុន",
    searchKeywords: ["ជប៉ុន", "japanese", "japan"],
    accentTextClass: "text-pink-200",
    accentBgActiveClass: "bg-pink-500/20",
    accentBorderActiveClass: "border-pink-300/60",
  },
  korean: {
    id: "korean",
    labelKm: "ប្រទេសកូរ៉េ",
    shortKm: "កូរ៉េ",
    searchKeywords: ["កូរ៉េ", "korean", "korea", "hanbok", "seoul", "harabeoji", "halmeoni"],
    accentTextClass: "text-sky-200",
    accentBgActiveClass: "bg-sky-500/20",
    accentBorderActiveClass: "border-sky-300/60",
  },
  indian: {
    id: "indian",
    labelKm: "ប្រទេសឥណ្ឌា",
    shortKm: "ឥណ្ឌា",
    searchKeywords: ["ឥណ្ឌា", "ឥណ្ណា", "indian", "india", "saree", "kurta", "dhoti", "lehenga", "dadaji", "dadiji"],
    accentTextClass: "text-orange-200",
    accentBgActiveClass: "bg-orange-500/20",
    accentBorderActiveClass: "border-orange-300/60",
  },
  thai: {
    id: "thai",
    labelKm: "ប្រទេសថៃ",
    shortKm: "ថៃ",
    searchKeywords: ["ថៃ", "thai", "thailand", "bangkok", "siam", "chut thai", "sabai", "pha sinh"],
    accentTextClass: "text-yellow-200",
    accentBgActiveClass: "bg-yellow-500/20",
    accentBorderActiveClass: "border-yellow-300/60",
  },
  vietnamese: {
    id: "vietnamese",
    labelKm: "ប្រទេសវៀតណាម",
    shortKm: "វៀតណាម",
    searchKeywords: ["វៀតណាម", "vietnam", "vietnamese", "viet", "hanoi", "saigon", "ao dai", "non la", "khan dong"],
    accentTextClass: "text-emerald-200",
    accentBgActiveClass: "bg-emerald-500/20",
    accentBorderActiveClass: "border-emerald-300/60",
  },
  filipino: {
    id: "filipino",
    labelKm: "ប្រទេសហ្វីលីពីន",
    shortKm: "ហ្វីលីពីន",
    searchKeywords: ["ហ្វីលីពីន", "filipino", "philippines", "philippine", "pinoy", "manila", "barong", "terno", "baro't saya", "lolo", "lola"],
    accentTextClass: "text-indigo-200",
    accentBgActiveClass: "bg-indigo-500/20",
    accentBorderActiveClass: "border-indigo-300/60",
  },
  malaysian: {
    id: "malaysian",
    labelKm: "ប្រទេសម៉ាឡេស៊ី",
    shortKm: "ម៉ាឡេស៊ី",
    searchKeywords: ["ម៉ាឡេស៊ី", "malaysia", "malaysian", "malay", "kuala lumpur", "baju melayu", "baju kurung", "kebaya", "songkok", "kopiah", "tudung", "datuk", "nenek"],
    accentTextClass: "text-cyan-200",
    accentBgActiveClass: "bg-cyan-500/20",
    accentBorderActiveClass: "border-cyan-300/60",
  },
  english: {
    id: "english",
    labelKm: "ប្រទេសអង់គ្លេស",
    shortKm: "អង់គ្លេស",
    searchKeywords: ["អង់គ្លេស", "english", "british", "britain", "england", "london", "uk", "bowler", "tweed", "tartan", "tudor", "arthur", "eleanor"],
    accentTextClass: "text-red-200",
    accentBgActiveClass: "bg-red-500/20",
    accentBorderActiveClass: "border-red-300/60",
  },
  french: {
    id: "french",
    labelKm: "ប្រទេសបារាំង",
    shortKm: "បារាំង",
    searchKeywords: ["បារាំង", "french", "france", "paris", "parisian", "beret", "mariniere", "breton", "eiffel", "croissant", "fleur", "henri", "colette"],
    accentTextClass: "text-blue-200",
    accentBgActiveClass: "bg-blue-500/20",
    accentBorderActiveClass: "border-blue-300/60",
  },
  russian: {
    id: "russian",
    labelKm: "ប្រទេសរុស្ស៊ី",
    shortKm: "រុស្ស៊ី",
    searchKeywords: ["រុស្ស៊ី", "russian", "russia", "moscow", "ushanka", "matryoshka", "kokoshnik", "sarafan", "kosovorotka", "babushka", "platok", "nikolai", "tatiana"],
    accentTextClass: "text-rose-200",
    accentBgActiveClass: "bg-rose-500/20",
    accentBorderActiveClass: "border-rose-300/60",
  },
  american: {
    id: "american",
    labelKm: "សហរដ្ឋអាមេរិក",
    shortKm: "អាមេរិក",
    searchKeywords: ["អាមេរិក", "អាមេរិកាំង", "american", "america", "usa", "us", "new york", "washington", "texas", "varsity", "baseball", "flannel", "cowboy", "rancher", "denim", "quilt", "walter", "dorothy"],
    accentTextClass: "text-sky-200",
    accentBgActiveClass: "bg-sky-500/20",
    accentBorderActiveClass: "border-sky-300/60",
  },
  mongolian: {
    id: "mongolian",
    labelKm: "ប្រទេសម៉ុងគោល",
    shortKm: "ម៉ុងគោល",
    searchKeywords: ["ម៉ុងគោល", "mongolian", "mongolia", "ulaanbaatar", "deel", "loovuuz", "malgai", "ulzii", "steppe", "batbold", "altangerel"],
    accentTextClass: "text-amber-200",
    accentBgActiveClass: "bg-amber-500/20",
    accentBorderActiveClass: "border-amber-300/60",
  },
};

/**
 * Automatically classifies any doll character ID into its country category
 * using the character catalog group first, with ID prefix fallbacks.
 */
export function detectDollCountry(id: DollCharacterId): DollCountryId {
  const meta = DOLL_CHARACTER_CATALOG[id];
  if (meta) {
    if (meta.group === "chinese") return "chinese";
    if (meta.group === "japanese") return "japanese";
    if (meta.group === "korean") return "korean";
    if (meta.group === "indian") return "indian";
    if (meta.group === "thai") return "thai";
    if (meta.group === "vietnamese") return "vietnamese";
    if (meta.group === "filipino") return "filipino";
    if (meta.group === "malaysian") return "malaysian";
    if (meta.group === "english") return "english";
    if (meta.group === "french") return "french";
    if (meta.group === "russian") return "russian";
    if (meta.group === "american") return "american";
    if (meta.group === "mongolian") return "mongolian";
    if (meta.group === "mythic" || meta.group === "people") return "khmer";
  }
  const lower = id.toLowerCase();
  if (lower.startsWith("cn_") || lower.startsWith("chinese_")) return "chinese";
  if (lower.startsWith("jp_") || lower.startsWith("japanese_")) return "japanese";
  if (lower.startsWith("kr_") || lower.startsWith("korean_")) return "korean";
  if (lower.startsWith("in_") || lower.startsWith("indian_")) return "indian";
  if (lower.startsWith("th_") || lower.startsWith("thai_")) return "thai";
  if (lower.startsWith("vn_") || lower.startsWith("vietnamese_")) return "vietnamese";
  if (lower.startsWith("ph_") || lower.startsWith("filipino_")) return "filipino";
  if (lower.startsWith("my_") || lower.startsWith("malaysian_")) return "malaysian";
  if (lower.startsWith("en_") || lower.startsWith("english_")) return "english";
  if (lower.startsWith("fr_") || lower.startsWith("french_")) return "french";
  if (lower.startsWith("ru_") || lower.startsWith("russian_")) return "russian";
  if (lower.startsWith("us_") || lower.startsWith("american_")) return "american";
  if (lower.startsWith("mn_") || lower.startsWith("mongolian_")) return "mongolian";
  return "khmer";
}

/**
 * Returns all doll IDs grouped automatically by country in canonical catalog order.
 */
export function groupDollsByCountry(
  ids: readonly DollCharacterId[] = DOLL_CHARACTER_IDS
): Record<DollCountryId, DollCharacterId[]> {
  const groups: Record<DollCountryId, DollCharacterId[]> = {
    khmer: [],
    chinese: [],
    japanese: [],
    korean: [],
    indian: [],
    thai: [],
    vietnamese: [],
    filipino: [],
    malaysian: [],
    english: [],
    french: [],
    russian: [],
    american: [],
    mongolian: [],
  };
  for (const id of ids) {
    const country = detectDollCountry(id);
    groups[country].push(id);
  }
  return groups;
}

/**
 * Returns all doll IDs belonging to a specific country (or all if "all").
 */
export function getDollsForCountry(
  country: DollCountryId | "all",
  ids: readonly DollCharacterId[] = DOLL_CHARACTER_IDS
): DollCharacterId[] {
  if (country === "all") return [...ids];
  return ids.filter((id) => detectDollCountry(id) === country);
}

function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

export function matchesDollSearch(
  id: DollCharacterId,
  rawQuery: string
): boolean {
  const q = normalizeQuery(rawQuery);
  if (!q) return true;
  const meta = DOLL_CHARACTER_CATALOG[id];
  const country = detectDollCountry(id);
  const countryMeta = DOLL_COUNTRY_CATALOG[country];
  if (meta.nameKm.toLowerCase().includes(q)) return true;
  if (meta.descKm.toLowerCase().includes(q)) return true;
  if (id.toLowerCase().includes(q)) return true;
  if (countryMeta.labelKm.toLowerCase().includes(q)) return true;
  if (countryMeta.shortKm.toLowerCase().includes(q)) return true;
  return countryMeta.searchKeywords.some((kw) => kw.includes(q));
}

export function filterDollCharacterIds(
  country: DollCountryId | "all",
  query: string,
  ids: readonly DollCharacterId[] = DOLL_CHARACTER_IDS
): DollCharacterId[] {
  return ids.filter((id) => {
    if (country !== "all" && detectDollCountry(id) !== country) return false;
    return matchesDollSearch(id, query);
  });
}

export function matchesWildlifeSearch(
  id: (typeof STORY3D_WILDLIFE_IDS)[number],
  rawQuery: string
): boolean {
  const q = normalizeQuery(rawQuery);
  if (!q) return true;
  const meta = STORY3D_WILDLIFE_CATALOG[id];
  return (
    meta.nameKm.toLowerCase().includes(q) ||
    id.toLowerCase().includes(q) ||
    "សត្វព្រៃ wildlife animal".includes(q)
  );
}

export function matchesVehicleSearch(
  id: (typeof STORY3D_VEHICLE_IDS)[number],
  rawQuery: string
): boolean {
  const q = normalizeQuery(rawQuery);
  if (!q) return true;
  const meta = STORY3D_VEHICLE_CATALOG[id];
  return (
    meta.nameKm.toLowerCase().includes(q) ||
    id.toLowerCase().includes(q) ||
    "យានជំនិះ ឡាន ម៉ូតូ កង់ ទូក យន្តហោះ ឧទ្ធម្ភាគចក្រ ប៉េងប៉ោង ដ្រូន រថក្រោះ រថពាសដែក កាំភ្លើងធំ មីស៊ីល រ៉ាដា នាវាចម្បាំង មនុស្សយន្ត យោធា សង្គ្រាម vehicle car bike boat plane aircraft jet helicopter balloon drone evtol tank apc jeep artillery howitzer missile radar gunboat mech military weapon".includes(q)
  );
}

export function getStory3DCharacterCategoryCounts() {
  const byCountry = groupDollsByCountry(DOLL_CHARACTER_IDS);
  return {
    all: DOLL_CHARACTER_IDS.length + STORY3D_WILDLIFE_IDS.length + STORY3D_VEHICLE_IDS.length,
    khmer: byCountry.khmer.length,
    chinese: byCountry.chinese.length,
    japanese: byCountry.japanese.length,
    korean: byCountry.korean.length,
    indian: byCountry.indian.length,
    thai: byCountry.thai.length,
    vietnamese: byCountry.vietnamese.length,
    filipino: byCountry.filipino.length,
    malaysian: byCountry.malaysian.length,
    english: byCountry.english.length,
    french: byCountry.french.length,
    russian: byCountry.russian.length,
    american: byCountry.american.length,
    mongolian: byCountry.mongolian.length,
    wildlife: STORY3D_WILDLIFE_IDS.length,
    vehicles: STORY3D_VEHICLE_IDS.length,
  };
}
