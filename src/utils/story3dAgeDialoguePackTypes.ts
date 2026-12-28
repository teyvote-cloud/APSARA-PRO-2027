import type { SocialDialogueTopic } from "./story3dSocialDialogue.ts";

export interface AgeDialoguePackContext {
  self: string;
  addr: string;
  polite: string;
  isFemale: boolean;
}

export interface GenderedDialogueLines {
  male: (ctx: AgeDialoguePackContext) => readonly string[];
  female: (ctx: AgeDialoguePackContext) => readonly string[];
}

export interface AgeStageDialogueExpansion {
  openings: GenderedDialogueLines;
  replies: Record<SocialDialogueTopic, GenderedDialogueLines>;
}

/**
 * Merges base and expansion Khmer lines while preserving order and removing exact
 * duplicates after whitespace trimming.
 */
export function mergeUniqueKhmerLines(
  baseLines: readonly string[],
  extraLines: readonly string[]
): readonly string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of baseLines) {
    const clean = line.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(line);
  }
  for (const line of extraLines) {
    const clean = line.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(line);
  }
  return out;
}
