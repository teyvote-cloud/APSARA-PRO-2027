import type * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import {
  buildKhmerPondPopupPlaygroundStage,
  type KhmerPondPopupStageController,
} from "./buildStory3DKhmerPondPopupStage";
import { KHMER_LITERACY_DECK } from "../utils/khmerLiteracyFoundation";

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"] as const;

function toKhmerNum(n: number): string {
  return String(Math.max(0, Math.round(n))).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)] || d);
}

const FRAME_ACCENT_INTS: readonly number[] = KHMER_LITERACY_DECK.map((c) => c.accentInt);

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Paint a bold 512x512 Khmer Literacy Foundation flashcard (ព្យញ្ជនៈ អ/អ៊ · ស្រៈនិស្ស័យ · ស្រៈពេញតួ · វណ្ណយុត្ត · លេខ ០-៩) */
export function paintKhmerLiteracyCard(
  ctx: CanvasRenderingContext2D,
  size: number,
  indexZeroBased: number
): void {
  const safeIdx = ((indexZeroBased % KHMER_LITERACY_DECK.length) + KHMER_LITERACY_DECK.length) % KHMER_LITERACY_DECK.length;
  const card = KHMER_LITERACY_DECK[safeIdx];
  const accentHex = card.accentHex;

  ctx.clearRect(0, 0, size, size);

  // Soft sunlit parchment-to-white backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, "#fffdf5");
  bg.addColorStop(0.55, "#ffffff");
  bg.addColorStop(1, "#f0f9ff");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle decorative sunburst rays matching category color
  ctx.save();
  ctx.translate(size * 0.5, size * 0.44);
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 12; i += 1) {
    const a0 = (i / 12) * Math.PI * 2;
    const a1 = a0 + Math.PI / 12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, size * 0.46, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Outer category-colored border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 28;
  ctx.strokeRect(14, 14, size - 28, size - 28);

  // Crisp inner white hairline
  ctx.strokeStyle = "rgba(255,255,255,0.94)";
  ctx.lineWidth = 6;
  drawRoundedRectPath(ctx, 34, 34, size - 68, size - 68, 22);
  ctx.stroke();

  // Top-left category pill
  ctx.fillStyle = accentHex;
  drawRoundedRectPath(ctx, 48, 46, 250, 44, 22);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 20px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(card.categoryLabelKm, 173, 69);

  // Top-right badge pill (series / progress)
  ctx.fillStyle = "#0f172a";
  drawRoundedRectPath(ctx, size - 190, 46, 142, 44, 22);
  ctx.fill();
  ctx.fillStyle = "#f8fafc";
  ctx.font = '700 19px "Kantumruy Pro", "Outfit", sans-serif';
  ctx.fillText(`${card.badgeRightKm} · ${toKhmerNum(safeIdx + 1)}`, size - 119, 69);

  // Giant bold hero glyph / syllable pair
  const heroLen = card.heroText.length;
  const heroFontPx = heroLen <= 2 ? 218 : heroLen <= 5 ? 148 : 112;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${heroFontPx}px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", "Hanuman", sans-serif`;

  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.2;
  ctx.fillText(card.heroText, size * 0.5 + 7, size * 0.43 + 9);

  ctx.globalAlpha = 1;
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.strokeText(card.heroText, size * 0.5, size * 0.43);

  ctx.fillStyle = "#0f172a";
  ctx.fillText(card.heroText, size * 0.5, size * 0.43);

  // Sub-label line (e.g. subscript ជើង, name, role)
  ctx.fillStyle = accentHex;
  ctx.font = '700 28px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
  ctx.fillText(`${card.secondaryText}  ·  ${card.titleKm}`, size * 0.5, size - 150);

  // Bottom example ribbon
  const exText = `ឧទាហរណ៍៖ ${card.exampleKm}`;
  const exFontPx = exText.length > 26 ? 21 : exText.length > 18 ? 24 : 28;
  ctx.fillStyle = accentHex;
  drawRoundedRectPath(ctx, 48, size - 112, size - 96, 62, 31);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${exFontPx}px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif`;
  ctx.fillText(exText, size * 0.5, size - 80);
}

/**
 * Brand-new 3D Stage #30: «សួនកុមារ & អក្សរសាស្ត្រខ្មែរ (លោតម្តង១)»
 *
 * Full animated Kids Playground + Flowing River + Khmer Lotus Pond + Golden Sala + Wildlife
 * featuring an elevated one-by-one pop-up showcase cycling through the complete Khmer Literacy
 * Foundation: 33 Consonants (ពួក អ ១៥ & ពួក អ៊ ១៨), 24 Dependent Vowels (ក/គ), 15 Independent
 * Vowels, 9 Diacritics (វណ្ណយុត្ត), and Khmer Numerals ០–៩.
 */
export function buildKhmerLiteracyPopupPlaygroundStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerPondPopupStageController {
  return buildKhmerPondPopupPlaygroundStage(group, helpers, {
    idPrefix: "klit",
    itemCount: KHMER_LITERACY_DECK.length,
    progressDotCount: 25,
    paintCard: paintKhmerLiteracyCard,
    frameAccentInts: FRAME_ACCENT_INTS,
    cradleRingColor: 0xf59e0b,
    getHitInfo: (index) => {
      const card = KHMER_LITERACY_DECK[index % KHMER_LITERACY_DECK.length];
      return {
        labelKm: `${card.categoryLabelKm} «${card.heroText}»`,
        actionKm: `${card.titleKm} — ${card.exampleKm}`,
      };
    },
  });
}
