import type * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import {
  buildKhmerPondPopupPlaygroundStage,
  type KhmerPondPopupStageController,
} from "./buildStory3DKhmerPondPopupStage";

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"] as const;
const KHMER_ONES = ["", "មួយ", "ពីរ", "បី", "បួន", "ប្រាំ", "ប្រាំមួយ", "ប្រាំពីរ", "ប្រាំបី", "ប្រាំបួន"] as const;
const KHMER_TENS = [
  "",
  "ដប់",
  "ម្ភៃ",
  "សាមសិប",
  "សែសិប",
  "ហាសិប",
  "ហុកសិប",
  "ចិតសិប",
  "ប៉ែតសិប",
  "កៅសិប",
] as const;

export const KHMER_NUMBERS_COUNT = 99;

export function toKhmerNumeral(n: number): string {
  return String(Math.max(0, Math.round(n))).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)] || d);
}

/** Authentic spoken Khmer word for integers 1 through 99 */
export function khmerNumberToWord(n: number): string {
  const v = Math.max(1, Math.min(99, Math.round(n)));
  const ten = Math.floor(v / 10);
  const one = v % 10;
  return `${KHMER_TENS[ten]}${KHMER_ONES[one]}`;
}

const NUMBER_PALETTE_HEX: readonly string[] = [
  "#2563eb", // cobalt blue
  "#ea580c", // tangerine
  "#16a34a", // meadow green
  "#9333ea", // royal purple
  "#e11d48", // berry rose
  "#0891b2", // bright cyan
  "#ca8a04", // golden ochre
];

const NUMBER_PALETTE_INT: readonly number[] = [
  0x2563eb,
  0xea580c,
  0x16a34a,
  0x9333ea,
  0xe11d48,
  0x0891b2,
  0xca8a04,
];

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

/** Paint a bold 512x512 Khmer Number flashcard (១–៩៩) with Arabic digit & spoken Khmer word */
export function paintKhmerNumberCard(
  ctx: CanvasRenderingContext2D,
  size: number,
  indexZeroBased: number
): void {
  const num = Math.max(1, Math.min(KHMER_NUMBERS_COUNT, indexZeroBased + 1));
  const khmerNum = toKhmerNumeral(num);
  const wordKm = khmerNumberToWord(num);
  const accentHex = NUMBER_PALETTE_HEX[indexZeroBased % NUMBER_PALETTE_HEX.length];
  const secondaryHex = NUMBER_PALETTE_HEX[(indexZeroBased + 2) % NUMBER_PALETTE_HEX.length];

  ctx.clearRect(0, 0, size, size);

  // Crisp bright sky-to-cream sunlit card backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, "#eff6ff");
  bg.addColorStop(0.55, "#ffffff");
  bg.addColorStop(1, "#fef3c7");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Playful sunburst rays behind hero numeral
  ctx.save();
  ctx.translate(size * 0.5, size * 0.45);
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.085;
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

  // Outer colorful frame border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 30;
  ctx.strokeRect(15, 15, size - 30, size - 30);

  // Inner crisp white hairline
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 7;
  drawRoundedRectPath(ctx, 36, 36, size - 72, size - 72, 22);
  ctx.stroke();

  // Top-left Khmer progress badge («១ / ៩៩» .. «៩៩ / ៩៩»)
  ctx.fillStyle = accentHex;
  drawRoundedRectPath(ctx, 50, 46, 142, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 24px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${khmerNum} / ៩៩`, 121, 71);

  // Top-right Arabic numeral cross-reference pill («លេខ 1» .. «លេខ 99»)
  ctx.fillStyle = secondaryHex;
  drawRoundedRectPath(ctx, size - 180, 46, 130, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 24px "Kantumruy Pro", "Outfit", sans-serif';
  ctx.fillText(`លេខ ${num}`, size - 115, 71);

  // Giant bold Khmer numeral centered
  const fontSize = num < 10 ? 256 : 210;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${fontSize}px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", "Hanuman", sans-serif`;

  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.22;
  ctx.fillText(khmerNum, size * 0.5 + 8, size * 0.45 + 10);

  ctx.globalAlpha = 1;
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.strokeText(khmerNum, size * 0.5, size * 0.45);

  ctx.fillStyle = "#0f172a";
  ctx.fillText(khmerNum, size * 0.5, size * 0.45);

  // Bottom ribbon showing spoken Khmer word (e.g. «ម្ភៃប្រាំ»)
  const wordFontSize = wordKm.length > 10 ? 30 : 36;
  ctx.fillStyle = accentHex;
  drawRoundedRectPath(ctx, 50, size - 118, size - 100, 66, 33);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${wordFontSize}px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif`;
  ctx.fillText(wordKm, size * 0.5, size - 83);
}

/**
 * Brand-new 3D Stage: «សួនកុមារ & លេខខ្មែរ ១-៩៩ (លោតម្តង១)»
 *
 * Reuses the complete animated Kids Playground + River Sanctuary + Khmer Lotus Pond
 * (giant surrounding trees, sandstone grid courtyard, riverbank grass/reeds, flowing water,
 * swimming/leaping fish, wooden bridge, pier, rideable boat, foreground Khmer lotus pond
 * with koi & rideable duck boat, royal golden Sala pavilion, rainbow arch, swings, slide,
 * seesaw, merry-go-round, park benches, bouncy balls, and ALL 16 interactive wildlife species)
 * — swapping the elevated «លោតម្តង១» pop-up showcase to all 99 Khmer numerals (១–៩៩)
 * with authentic spoken Khmer words, Arabic cross-reference, and a 25-dot cobalt progress arc!
 */
export function buildKhmerNumbersPopupPlaygroundStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerPondPopupStageController {
  return buildKhmerPondPopupPlaygroundStage(group, helpers, {
    idPrefix: "knum",
    itemCount: KHMER_NUMBERS_COUNT,
    progressDotCount: 25,
    paintCard: paintKhmerNumberCard,
    frameAccentInts: NUMBER_PALETTE_INT,
    cradleRingColor: 0x3b82f6,
    getHitInfo: (index) => {
      const n = index + 1;
      return {
        labelKm: `លេខ «${toKhmerNumeral(n)}» (${n})`,
        actionKm: `${khmerNumberToWord(n)} (${toKhmerNumeral(n)}/៩៩)`,
      };
    },
  });
}
