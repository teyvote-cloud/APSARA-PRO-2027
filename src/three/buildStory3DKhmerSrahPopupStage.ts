import type * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import {
  buildKhmerPondPopupPlaygroundStage,
  type KhmerPondPopupStageController,
} from "./buildStory3DKhmerPondPopupStage";

export interface KhmerSrahEntry {
  /** Raw Khmer dependent vowel sign (ស្រៈនិស្ស័យ ា..ោះ) */
  vowel: string;
  /** Perfectly shaped sample syllable paired with ក so HarfBuzz shapes it cleanly */
  syllable: string;
  /** Authentic Khmer vowel name read aloud in school */
  nameKm: string;
  /** Short example word kids love */
  exampleKm: string;
}

/** Canonical 23 Khmer dependent vowels (ស្រៈនិស្ស័យ ទាំង ២៣ តួ: ា – ោះ) */
export const KHMER_SRAH_23: readonly KhmerSrahEntry[] = [
  { vowel: "ា", syllable: "កា", nameKm: "ស្រៈ អា", exampleKm: "កាទឹក" },
  { vowel: "ិ", syllable: "កិ", nameKm: "ស្រៈ អិ", exampleKm: "កិច្ច" },
  { vowel: "ី", syllable: "កី", nameKm: "ស្រៈ អី", exampleKm: "កីឡា" },
  { vowel: "ឹ", syllable: "កឹ", nameKm: "ស្រៈ អឹ", exampleKm: "ទឹក" },
  { vowel: "ឺ", syllable: "កឺ", nameKm: "ស្រៈ អឺ", exampleKm: "ឈឺ" },
  { vowel: "ុ", syllable: "កុ", nameKm: "ស្រៈ អុ", exampleKm: "កុក" },
  { vowel: "ូ", syllable: "កូ", nameKm: "ស្រៈ អូ", exampleKm: "កូន" },
  { vowel: "ួ", syllable: "កួ", nameKm: "ស្រៈ អួ", exampleKm: "កួយ" },
  { vowel: "ើ", syllable: "កើ", nameKm: "ស្រៈ អើ", exampleKm: "ដើមឈើ" },
  { vowel: "ឿ", syllable: "កឿ", nameKm: "ស្រៈ អឿ", exampleKm: "រឿង" },
  { vowel: "ៀ", syllable: "កៀ", nameKm: "ស្រៈ អៀ", exampleKm: "ទៀន" },
  { vowel: "េ", syllable: "កេ", nameKm: "ស្រៈ អេ", exampleKm: "កេរ្តិ៍" },
  { vowel: "ែ", syllable: "កែ", nameKm: "ស្រៈ អែ", exampleKm: "កែវ" },
  { vowel: "ៃ", syllable: "កៃ", nameKm: "ស្រៈ អៃ", exampleKm: "ដៃ" },
  { vowel: "ោ", syllable: "កោ", nameKm: "ស្រៈ អោ", exampleKm: "គោ" },
  { vowel: "ៅ", syllable: "កៅ", nameKm: "ស្រៈ អៅ", exampleKm: "កៅអី" },
  { vowel: "ុំ", syllable: "កុំ", nameKm: "ស្រៈ អុំ", exampleKm: "ដុំ" },
  { vowel: "ំ", syllable: "កំ", nameKm: "ស្រៈ អំ", exampleKm: "ដំរី" },
  { vowel: "ាំ", syllable: "កាំ", nameKm: "ស្រៈ អាំ", exampleKm: "កាំបិត" },
  { vowel: "ះ", syllable: "កះ", nameKm: "ស្រៈ អះ", exampleKm: "ផ្ទះ" },
  { vowel: "ុះ", syllable: "កុះ", nameKm: "ស្រៈ អុះ", exampleKm: "ចុះ" },
  { vowel: "េះ", syllable: "កេះ", nameKm: "ស្រៈ អេះ", exampleKm: "សេះ" },
  { vowel: "ោះ", syllable: "កោះ", nameKm: "ស្រៈ អោះ", exampleKm: "កោះ" },
] as const;

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"] as const;

function toKhmerNum(n: number): string {
  return String(n).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)] || d);
}

const SRAH_PALETTE_HEX: readonly string[] = [
  "#059669", // jade emerald
  "#0284c7", // lotus sky
  "#db2777", // lotus pink
  "#d97706", // temple gold
  "#7c3aed", // royal violet
  "#0d9488", // teal water
  "#e11d48", // coral rose
];

const SRAH_PALETTE_INT: readonly number[] = [
  0x059669,
  0x0284c7,
  0xdb2777,
  0xd97706,
  0x7c3aed,
  0x0d9488,
  0xe11d48,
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

/** Paint a vibrant 512x512 Khmer Dependent Vowel (ស្រៈ ា – ោះ) textbook flashcard */
export function paintKhmerSrahCard(
  ctx: CanvasRenderingContext2D,
  size: number,
  index: number
): void {
  const entry = KHMER_SRAH_23[index] ?? KHMER_SRAH_23[0];
  const accentHex = SRAH_PALETTE_HEX[index % SRAH_PALETTE_HEX.length];
  const secondaryHex = SRAH_PALETTE_HEX[(index + 3) % SRAH_PALETTE_HEX.length];

  ctx.clearRect(0, 0, size, size);

  // Fresh sunlit mint-to-cream educational card backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, "#f0fdf9");
  bg.addColorStop(0.55, "#ffffff");
  bg.addColorStop(1, "#fef3c7");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle decorative lotus petal sunburst behind the vowel syllable
  ctx.save();
  ctx.translate(size * 0.5, size * 0.45);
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

  // Outer colorful frame
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 30;
  ctx.strokeRect(15, 15, size - 30, size - 30);

  // Inner crisp white double hairline
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 7;
  drawRoundedRectPath(ctx, 36, 36, size - 72, size - 72, 22);
  ctx.stroke();

  // Top-left Khmer index pill (១ / ២៣ .. ២៣ / ២៣)
  ctx.fillStyle = accentHex;
  drawRoundedRectPath(ctx, 50, 46, 132, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 24px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${toKhmerNum(index + 1)} / ${toKhmerNum(KHMER_SRAH_23.length)}`, 116, 71);

  // Top-right raw vowel badge («ស្រៈ ា» .. «ស្រៈ ោះ»)
  ctx.fillStyle = secondaryHex;
  drawRoundedRectPath(ctx, size - 196, 46, 146, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 23px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
  ctx.fillText(`ស្រៈ ◌${entry.vowel}`, size - 123, 71);

  // Giant perfectly-shaped Khmer syllable with ក (guaranteed zero tofu/misplaced marks!)
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '700 208px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", "Hanuman", sans-serif';

  // Soft colored extrusion shadow
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.22;
  ctx.fillText(entry.syllable, size * 0.5 + 7, size * 0.45 + 9);

  // Bold white halo outline
  ctx.globalAlpha = 1;
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.strokeText(entry.syllable, size * 0.5, size * 0.45);

  // Primary dark slate glyph
  ctx.fillStyle = "#0f172a";
  ctx.fillText(entry.syllable, size * 0.5, size * 0.45);

  // Bottom colorful reading ribbon («ស្រៈ អា · កាទឹក»)
  ctx.fillStyle = accentHex;
  drawRoundedRectPath(ctx, 56, size - 118, size - 112, 66, 33);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 32px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
  ctx.fillText(`${entry.nameKm}  ·  ${entry.exampleKm}`, size * 0.5, size - 83);
}

/**
 * Brand-new 3D Stage: «សួនកុមារ & ស្រះ ា - ោះ (លោតម្តង១)»
 *
 * Reuses the full lively animated Kids Playground + River Sanctuary + Khmer Lotus Pond
 * (giant surrounding trees, sandstone grid courtyard, riverbank grass/reeds, flowing water,
 * swimming/leaping fish, wooden bridge, pier, rideable boat, foreground Khmer lotus pond
 * with koi & rideable duck boat, royal golden Sala pavilion, rainbow arch, swings, slide,
 * seesaw, merry-go-round, park benches, bouncy balls, and ALL 16 interactive wildlife species)
 * — swapping the elevated «លោតម្តង១» pop-up showcase to all 23 Khmer dependent vowels (ា – ោះ)
 * with authentic reading names, example words, and a 23-dot lotus-emerald progress arc!
 */
export function buildKhmerSrahPopupPlaygroundStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerPondPopupStageController {
  return buildKhmerPondPopupPlaygroundStage(group, helpers, {
    idPrefix: "ksp",
    itemCount: KHMER_SRAH_23.length,
    paintCard: paintKhmerSrahCard,
    frameAccentInts: SRAH_PALETTE_INT,
    cradleRingColor: 0x10b981,
    getHitInfo: (index) => {
      const e = KHMER_SRAH_23[index] ?? KHMER_SRAH_23[0];
      return {
        labelKm: `${e.nameKm} «${e.syllable}»`,
        actionKm: `${e.exampleKm} (${toKhmerNum(index + 1)}/${toKhmerNum(KHMER_SRAH_23.length)})`,
      };
    },
  });
}
