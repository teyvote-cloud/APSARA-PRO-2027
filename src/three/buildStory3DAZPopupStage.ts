import type * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import {
  buildKhmerPondPopupPlaygroundStage,
  type KhmerPondPopupStageController,
} from "./buildStory3DKhmerPondPopupStage";

export interface AZAlphabetCardEntry {
  readonly upper: string;
  readonly lower: string;
  readonly wordEn: string;
  readonly wordKm: string;
  readonly phoneticKm: string;
  readonly accentHex: string;
  readonly accentInt: number;
  readonly secondaryHex: string;
  readonly badgeMotif:
    | "apple"
    | "ball"
    | "cat"
    | "dog"
    | "elephant"
    | "fish"
    | "giraffe"
    | "house"
    | "icecream"
    | "juice"
    | "kite"
    | "lion"
    | "monkey"
    | "nest"
    | "orange"
    | "peacock"
    | "crown"
    | "rabbit"
    | "sun"
    | "tiger"
    | "umbrella"
    | "violin"
    | "water"
    | "xylophone"
    | "yacht"
    | "zebra";
}

/** Complete 26-letter English Alphabet (A–Z) paired with Khmer words & pronunciation hints */
export const ALPHABET_AZ_26: readonly AZAlphabetCardEntry[] = [
  { upper: "A", lower: "a", wordEn: "Apple", wordKm: "ផ្លែប៉ោម", phoneticKm: "អែផល", accentHex: "#ef4444", accentInt: 0xef4444, secondaryHex: "#f97316", badgeMotif: "apple" },
  { upper: "B", lower: "b", wordEn: "Ball", wordKm: "បាល់", phoneticKm: "បូល", accentHex: "#2563eb", accentInt: 0x2563eb, secondaryHex: "#38bdf8", badgeMotif: "ball" },
  { upper: "C", lower: "c", wordEn: "Cat", wordKm: "ឆ្មា", phoneticKm: "ខែត", accentHex: "#ea580c", accentInt: 0xea580c, secondaryHex: "#f59e0b", badgeMotif: "cat" },
  { upper: "D", lower: "d", wordEn: "Dog", wordKm: "ឆ្កែ", phoneticKm: "ដក", accentHex: "#92400e", accentInt: 0x92400e, secondaryHex: "#d97706", badgeMotif: "dog" },
  { upper: "E", lower: "e", wordEn: "Elephant", wordKm: "ដំរី", phoneticKm: "អេលិហ្វឹន", accentHex: "#4f46e5", accentInt: 0x4f46e5, secondaryHex: "#818cf8", badgeMotif: "elephant" },
  { upper: "F", lower: "f", wordEn: "Fish", wordKm: "ត្រី", phoneticKm: "ហ្វីស", accentHex: "#0284c7", accentInt: 0x0284c7, secondaryHex: "#22d3ee", badgeMotif: "fish" },
  { upper: "G", lower: "g", wordEn: "Giraffe", wordKm: "សត្វហ្សីរ៉ាហ្វ", phoneticKm: "ជីរ៉ាហ្វ", accentHex: "#ca8a04", accentInt: 0xca8a04, secondaryHex: "#facc15", badgeMotif: "giraffe" },
  { upper: "H", lower: "h", wordEn: "House", wordKm: "ផ្ទះ", phoneticKm: "ហៅស៍", accentHex: "#16a34a", accentInt: 0x16a34a, secondaryHex: "#4ade80", badgeMotif: "house" },
  { upper: "I", lower: "i", wordEn: "Ice Cream", wordKm: "ការ៉េម", phoneticKm: "អាយស៍គ្រីម", accentHex: "#ec4899", accentInt: 0xec4899, secondaryHex: "#f472b6", badgeMotif: "icecream" },
  { upper: "J", lower: "j", wordEn: "Juice", wordKm: "ទឹកផ្លែឈើ", phoneticKm: "ជូស", accentHex: "#f97316", accentInt: 0xf97316, secondaryHex: "#facc15", badgeMotif: "juice" },
  { upper: "K", lower: "k", wordEn: "Kite", wordKm: "ខ្លែង", phoneticKm: "ខាយត៍", accentHex: "#0ea5e9", accentInt: 0x0ea5e9, secondaryHex: "#e11d48", badgeMotif: "kite" },
  { upper: "L", lower: "l", wordEn: "Lion", wordKm: "តោ", phoneticKm: "ឡាយអ៊ិន", accentHex: "#d97706", accentInt: 0xd97706, secondaryHex: "#fbbf24", badgeMotif: "lion" },
  { upper: "M", lower: "m", wordEn: "Monkey", wordKm: "ស្វា", phoneticKm: "ម៉ាន់ឃី", accentHex: "#7c2d12", accentInt: 0x7c2d12, secondaryHex: "#ea580c", badgeMotif: "monkey" },
  { upper: "N", lower: "n", wordEn: "Nest", wordKm: "សំបុកបក្សី", phoneticKm: "ណេសត៍", accentHex: "#059669", accentInt: 0x059669, secondaryHex: "#84cc16", badgeMotif: "nest" },
  { upper: "O", lower: "o", wordEn: "Orange", wordKm: "ផ្លែក្រូច", phoneticKm: "អរិនជ៍", accentHex: "#ea580c", accentInt: 0xea580c, secondaryHex: "#fb923c", badgeMotif: "orange" },
  { upper: "P", lower: "p", wordEn: "Peacock", wordKm: "ក្ងោក", phoneticKm: "ភីខក", accentHex: "#0d9488", accentInt: 0x0d9488, secondaryHex: "#2563eb", badgeMotif: "peacock" },
  { upper: "Q", lower: "q", wordEn: "Queen", wordKm: "ព្រះមហាក្សត្រិយានី", phoneticKm: "ឃ្វីន", accentHex: "#9333ea", accentInt: 0x9333ea, secondaryHex: "#eab308", badgeMotif: "crown" },
  { upper: "R", lower: "r", wordEn: "Rabbit", wordKm: "ទន្សាយ", phoneticKm: "រ៉ាប៊ីត", accentHex: "#e11d48", accentInt: 0xe11d48, secondaryHex: "#fda4af", badgeMotif: "rabbit" },
  { upper: "S", lower: "s", wordEn: "Sun", wordKm: "ព្រះអាទិត្យ", phoneticKm: "សាន់", accentHex: "#eab308", accentInt: 0xeab308, secondaryHex: "#f97316", badgeMotif: "sun" },
  { upper: "T", lower: "t", wordEn: "Tiger", wordKm: "ខ្លា", phoneticKm: "ថាយហ្គ័រ", accentHex: "#ea580c", accentInt: 0xea580c, secondaryHex: "#1e293b", badgeMotif: "tiger" },
  { upper: "U", lower: "u", wordEn: "Umbrella", wordKm: "ឆ័ត្រ", phoneticKm: "អាំប្រែឡា", accentHex: "#6366f1", accentInt: 0x6366f1, secondaryHex: "#a855f7", badgeMotif: "umbrella" },
  { upper: "V", lower: "v", wordEn: "Violin", wordKm: "វីយូឡុង", phoneticKm: "វ៉ាយអូលីន", accentHex: "#b45309", accentInt: 0xb45309, secondaryHex: "#f59e0b", badgeMotif: "violin" },
  { upper: "W", lower: "w", wordEn: "Water", wordKm: "ទឹក", phoneticKm: "វ៉ធ័រ", accentHex: "#0891b2", accentInt: 0x0891b2, secondaryHex: "#38bdf8", badgeMotif: "water" },
  { upper: "X", lower: "x", wordEn: "Xylophone", wordKm: "រនាត", phoneticKm: "ហ្សាយឡូហ្វូន", accentHex: "#7c3aed", accentInt: 0x7c3aed, secondaryHex: "#ec4899", badgeMotif: "xylophone" },
  { upper: "Y", lower: "y", wordEn: "Yacht", wordKm: "ទូកក្តោង", phoneticKm: "យ៉ត", accentHex: "#0284c7", accentInt: 0x0284c7, secondaryHex: "#f43f5e", badgeMotif: "yacht" },
  { upper: "Z", lower: "z", wordEn: "Zebra", wordKm: "សេះបង្កង់", phoneticKm: "ហ្ស៊ីប្រា", accentHex: "#334155", accentInt: 0x334155, secondaryHex: "#0ea5e9", badgeMotif: "zebra" },
] as const;

const AZ_PALETTE_INT: readonly number[] = ALPHABET_AZ_26.map((entry) => entry.accentInt);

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

/** Crisp procedural vector emblem painted into a small circle beside each A–Z card word */
function drawMotifBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  entry: AZAlphabetCardEntry
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Soft badge disc
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = entry.accentHex;
  ctx.lineWidth = 4;
  ctx.stroke();

  const s = r * 0.62;
  switch (entry.badgeMotif) {
    case "apple":
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(-s * 0.2, s * 0.1, s * 0.56, 0, Math.PI * 2);
      ctx.arc(s * 0.2, s * 0.1, s * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath();
      ctx.ellipse(s * 0.22, -s * 0.55, s * 0.34, s * 0.16, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#713f12";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.35);
      ctx.lineTo(0, -s * 0.72);
      ctx.stroke();
      break;
    case "ball":
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.78);
      ctx.quadraticCurveTo(s * 0.4, 0, 0, s * 0.78);
      ctx.quadraticCurveTo(-s * 0.4, 0, 0, -s * 0.78);
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "sun":
      ctx.fillStyle = "#f59e0b";
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.16) * s * 0.55, Math.sin(a - 0.16) * s * 0.55);
        ctx.lineTo(Math.cos(a) * s * 0.96, Math.sin(a) * s * 0.96);
        ctx.lineTo(Math.cos(a + 0.16) * s * 0.55, Math.sin(a + 0.16) * s * 0.55);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "fish":
      ctx.fillStyle = "#0ea5e9";
      ctx.beginPath();
      ctx.ellipse(-s * 0.08, 0, s * 0.62, s * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.4, 0);
      ctx.lineTo(s * 0.88, -s * 0.42);
      ctx.lineTo(s * 0.88, s * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(-s * 0.38, -s * 0.08, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "house":
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(-s * 0.56, -s * 0.05, s * 1.12, s * 0.72);
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.82);
      ctx.lineTo(s * 0.78, 0);
      ctx.lineTo(-s * 0.78, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-s * 0.18, s * 0.24, s * 0.36, s * 0.43);
      break;
    case "kite":
      ctx.fillStyle = "#0ea5e9";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.lineTo(s * 0.58, -s * 0.1);
      ctx.lineTo(0, s * 0.58);
      ctx.lineTo(-s * 0.58, -s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.lineTo(0, s * 0.58);
      ctx.moveTo(-s * 0.58, -s * 0.1);
      ctx.lineTo(s * 0.58, -s * 0.1);
      ctx.stroke();
      ctx.strokeStyle = "#e11d48";
      ctx.beginPath();
      ctx.moveTo(0, s * 0.58);
      ctx.quadraticCurveTo(s * 0.25, s * 0.75, 0, s * 0.92);
      ctx.stroke();
      break;
    case "umbrella":
      ctx.fillStyle = "#6366f1";
      ctx.beginPath();
      ctx.arc(0, s * 0.05, s * 0.78, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.05);
      ctx.lineTo(0, s * 0.65);
      ctx.arc(-s * 0.18, s * 0.65, s * 0.18, 0, Math.PI, false);
      ctx.stroke();
      break;
    case "water":
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.82);
      ctx.bezierCurveTo(s * 0.65, -s * 0.05, s * 0.68, s * 0.75, 0, s * 0.78);
      ctx.bezierCurveTo(-s * 0.68, s * 0.75, -s * 0.65, -s * 0.05, 0, -s * 0.82);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, s * 0.2, s * 0.1, s * 0.26, 0.25, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "crown":
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, s * 0.45);
      ctx.lineTo(-s * 0.7, -s * 0.35);
      ctx.lineTo(-s * 0.28, s * 0.02);
      ctx.lineTo(0, -s * 0.62);
      ctx.lineTo(s * 0.28, s * 0.02);
      ctx.lineTo(s * 0.7, -s * 0.35);
      ctx.lineTo(s * 0.7, s * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#e11d48";
      ctx.beginPath();
      ctx.arc(0, s * 0.18, s * 0.12, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "yacht":
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(-s * 0.75, s * 0.25);
      ctx.lineTo(s * 0.75, s * 0.25);
      ctx.lineTo(s * 0.45, s * 0.65);
      ctx.lineTo(-s * 0.52, s * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#0ea5e9";
      ctx.beginPath();
      ctx.moveTo(-s * 0.04, s * 0.2);
      ctx.lineTo(-s * 0.04, -s * 0.78);
      ctx.lineTo(s * 0.62, s * 0.2);
      ctx.closePath();
      ctx.fill();
      break;
    case "orange":
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.arc(0, s * 0.06, s * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath();
      ctx.ellipse(s * 0.22, -s * 0.62, s * 0.3, s * 0.14, -0.45, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "icecream":
      ctx.fillStyle = "#d97706";
      ctx.beginPath();
      ctx.moveTo(-s * 0.36, s * 0.02);
      ctx.lineTo(s * 0.36, s * 0.02);
      ctx.lineTo(0, s * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f472b6";
      ctx.beginPath();
      ctx.arc(0, -s * 0.2, s * 0.44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, -s * 0.68, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "xylophone": {
      const cols = ["#ef4444", "#f97316", "#eab308", "#16a34a", "#2563eb"];
      for (let i = 0; i < 5; i += 1) {
        const bx = -s * 0.68 + i * s * 0.31;
        const bh = s * (1.15 - i * 0.14);
        ctx.fillStyle = cols[i];
        ctx.fillRect(bx, -bh * 0.46, s * 0.22, bh);
      }
      break;
    }
    case "zebra":
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.66, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      for (let i = -2; i <= 2; i += 1) {
        ctx.fillRect(-s * 0.56, i * s * 0.24 - s * 0.06, s * 1.12, s * 0.11);
      }
      break;
    case "peacock": {
      const fanCols = ["#0d9488", "#2563eb", "#16a34a", "#2563eb", "#0d9488"];
      for (let i = 0; i < 5; i += 1) {
        const a = -Math.PI * 0.85 + (i / 4) * Math.PI * 0.7;
        ctx.fillStyle = fanCols[i];
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * s * 0.45, Math.sin(a) * s * 0.45 + s * 0.18, s * 0.18, s * 0.46, a + Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#0369a1";
      ctx.beginPath();
      ctx.ellipse(0, s * 0.25, s * 0.22, s * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default: {
      // Crisp decorative star medallion with matching animal/object initial
      ctx.fillStyle = entry.accentHex;
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const rad = i % 2 === 0 ? s * 0.84 : s * 0.42;
        const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${Math.round(s * 0.85)}px "Outfit", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(entry.upper, 0, s * 0.05);
      break;
    }
  }
  ctx.restore();
}

/** Paint a joyful, sunlit 512×512 English A–Z flashcard with Khmer word & pronunciation hint */
export function paintAZPopupCard(
  ctx: CanvasRenderingContext2D,
  size: number,
  indexZeroBased: number
): void {
  const safeIdx = ((indexZeroBased % ALPHABET_AZ_26.length) + ALPHABET_AZ_26.length) % ALPHABET_AZ_26.length;
  const entry = ALPHABET_AZ_26[safeIdx];

  ctx.clearRect(0, 0, size, size);

  // Sunlit sky-to-cream radial backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, "#eff6ff");
  bg.addColorStop(0.54, "#ffffff");
  bg.addColorStop(1, "#fef3c7");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Playful sunburst rays behind hero letters
  ctx.save();
  ctx.translate(size * 0.5, size * 0.45);
  ctx.fillStyle = entry.accentHex;
  ctx.globalAlpha = 0.09;
  for (let i = 0; i < 14; i += 1) {
    const a0 = (i / 14) * Math.PI * 2;
    const a1 = a0 + Math.PI / 14;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, size * 0.48, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Outer colorful frame border
  ctx.strokeStyle = entry.accentHex;
  ctx.lineWidth = 30;
  ctx.strokeRect(15, 15, size - 30, size - 30);

  // Crisp inner white hairline frame
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 7;
  drawRoundedRectPath(ctx, 36, 36, size - 72, size - 72, 22);
  ctx.stroke();

  // Top-left progress badge («1 / 26» .. «26 / 26»)
  ctx.fillStyle = entry.accentHex;
  drawRoundedRectPath(ctx, 50, 46, 126, 46, 23);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 24px "Outfit", "Kantumruy Pro", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${safeIdx + 1} / 26`, 113, 70);

  // Top-right Khmer pronunciation hint pill (e.g. «/អែផល/»)
  ctx.fillStyle = entry.secondaryHex;
  const phonFont = entry.phoneticKm.length > 9 ? 20 : 23;
  drawRoundedRectPath(ctx, size - 210, 46, 160, 46, 23);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${phonFont}px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif`;
  ctx.fillText(`/${entry.phoneticKm}/`, size - 130, 70);

  // Giant bold hero letters «Aa» centered with offset drop shadow & white halo stroke
  const pairText = `${entry.upper}${entry.lower}`;
  const letterFont = pairText.includes("W") || pairText.includes("M") ? 196 : 216;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 ${letterFont}px "Outfit", "Inter", system-ui, sans-serif`;

  ctx.fillStyle = entry.accentHex;
  ctx.globalAlpha = 0.22;
  ctx.fillText(pairText, size * 0.5 + 8, size * 0.45 + 10);

  ctx.globalAlpha = 1;
  ctx.lineWidth = 15;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.strokeText(pairText, size * 0.5, size * 0.45);

  ctx.fillStyle = "#0f172a";
  ctx.fillText(pairText, size * 0.5, size * 0.45);

  // Playful vector emblem badge floating top-right of the letter center
  drawMotifBadge(ctx, size * 0.81, size * 0.34, 38, entry);

  // Bottom ribbon showing English word + Khmer translation (e.g. «Apple · ផ្លែប៉ោម»)
  const caption = `${entry.wordEn} · ${entry.wordKm}`;
  const captionSize = caption.length > 21 ? 24 : caption.length > 16 ? 27 : 31;
  ctx.fillStyle = entry.accentHex;
  drawRoundedRectPath(ctx, 44, size - 118, size - 88, 66, 33);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 ${captionSize}px "Kantumruy Pro", "Noto Sans Khmer", "Outfit", sans-serif`;
  ctx.fillText(caption, size * 0.5, size - 84);
}

/**
 * Brand-new 3D Stage: «សួនកុមារ & A-Z (លោតម្តង១)»
 *
 * Reuses the complete animated Kids Playground + River Sanctuary + Khmer Lotus Pond
 * (giant surrounding trees, sandstone grid courtyard, riverbank grass/reeds, flowing water,
 * swimming/leaping fish, wooden bridge, pier, rideable boat, foreground Khmer lotus pond
 * with koi & rideable duck boat, royal golden Sala pavilion, rainbow arch, swings, slide,
 * seesaw, merry-go-round, park benches, bouncy balls, soaring birds/butterflies/fireflies,
 * and ALL 16 interactive wildlife species) — swapping the elevated «លោតម្តង១» pop-up showcase
 * to all 26 English alphabet letters (A–Z) with uppercase/lowercase, colorful vector emblems,
 * English words, Khmer translations & pronunciation hints!
 */
export function buildAZPopupPlaygroundStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerPondPopupStageController {
  return buildKhmerPondPopupPlaygroundStage(group, helpers, {
    idPrefix: "azp",
    itemCount: ALPHABET_AZ_26.length,
    progressDotCount: ALPHABET_AZ_26.length,
    paintCard: paintAZPopupCard,
    frameAccentInts: AZ_PALETTE_INT,
    cradleRingColor: 0xf59e0b,
    getHitInfo: (index) => {
      const safeIdx = ((index % ALPHABET_AZ_26.length) + ALPHABET_AZ_26.length) % ALPHABET_AZ_26.length;
      const e = ALPHABET_AZ_26[safeIdx];
      return {
        labelKm: `អក្សរ «${e.upper}${e.lower}» (${e.wordEn})`,
        actionKm: `${e.wordKm} · /${e.phoneticKm}/ (${safeIdx + 1}/26)`,
      };
    },
  });
}
