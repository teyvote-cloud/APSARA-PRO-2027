import type {
  AgeDialoguePackContext,
  AgeStageDialogueExpansion,
  GenderedDialogueLines,
} from "./story3dAgeDialoguePackTypes.ts";
import type { SocialDialogueTopic } from "./story3dSocialDialogue.ts";

/**
 * Weaves semantically matched Khmer lead statements and follow-up tails
 * into fluent, natural, age-appropriate sentences.
 */
export function weaveKhmerLines(
  leads: readonly string[],
  tails: readonly string[],
  sep = " "
): readonly string[] {
  const out: string[] = [];
  for (let i = 0; i < leads.length; i += 1) {
    const l = leads[i].trim();
    if (!l) continue;
    for (let j = 0; j < tails.length; j += 1) {
      const t = tails[j].trim();
      if (!t) continue;
      out.push(`${l}${sep}${t}`);
    }
  }
  return out;
}

export interface KhmerPairGroup {
  readonly leads: (ctx: AgeDialoguePackContext) => readonly string[];
  readonly tails: (ctx: AgeDialoguePackContext) => readonly string[];
}

export function buildGenderedFromGroups(
  maleGroups: readonly KhmerPairGroup[],
  femaleGroups: readonly KhmerPairGroup[]
): GenderedDialogueLines {
  return {
    male: (ctx) => {
      const out: string[] = [];
      for (const g of maleGroups) out.push(...weaveKhmerLines(g.leads(ctx), g.tails(ctx)));
      return out;
    },
    female: (ctx) => {
      const out: string[] = [];
      for (const g of femaleGroups) out.push(...weaveKhmerLines(g.leads(ctx), g.tails(ctx)));
      return out;
    },
  };
}

export function buildSimpleGenderedTopic(
  maleLeads: (ctx: AgeDialoguePackContext) => readonly string[],
  maleTails: (ctx: AgeDialoguePackContext) => readonly string[],
  femaleLeads: (ctx: AgeDialoguePackContext) => readonly string[],
  femaleTails: (ctx: AgeDialoguePackContext) => readonly string[]
): GenderedDialogueLines {
  return {
    male: (ctx) => weaveKhmerLines(maleLeads(ctx), maleTails(ctx)),
    female: (ctx) => weaveKhmerLines(femaleLeads(ctx), femaleTails(ctx)),
  };
}

export function buildStageExpansionFromSpec(spec: {
  openings: GenderedDialogueLines;
  replies: Record<SocialDialogueTopic, GenderedDialogueLines>;
}): AgeStageDialogueExpansion {
  return spec;
}
