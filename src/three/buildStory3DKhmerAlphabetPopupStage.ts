import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";
import { KHMER_ALPHABET_33 } from "./buildStory3DKhmerAlphabetStage";

export interface KhmerAlphabetPopupStageController {
  update: (timeSec: number) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"] as const;

function toKhmerNum(n: number): string {
  return String(n).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)] || d);
}

/** Authentic child-friendly Khmer vocabulary word paired with each consonant ក–អ */
export const KHMER_ALPHABET_WORDS_33: readonly string[] = [
  "កង្កែប", "ខ្លា", "គោ", "ឃ្មុំ", "ងាវ",
  "ចាប", "ឆ្មា", "ជ្រូក", "ឈូក", "ញញួរ",
  "ដំរី", "ឋាន", "ឌុយ", "ព្យញ្ជនៈ ឍ", "ណែម",
  "តោ", "ថង់", "ទា", "ធុង", "នាឡិកា",
  "បាល់", "ផ្កា", "ពពែ", "ភ្នំ", "មាន់",
  "យន្តហោះ", "រថយន្ត", "លា", "វត្ត", "សេះ",
  "ហង្ស", "ឡាន", "អណ្តើក",
] as const;

const RAINBOW_HEX: readonly string[] = [
  "#f43f5e", // rose coral
  "#f97316", // tangerine
  "#eab308", // golden yellow
  "#10b981", // emerald
  "#0ea5e9", // sky blue
  "#6366f1", // indigo
  "#a855f7", // violet
];

const RAINBOW_INT: readonly number[] = [
  0xf43f5e,
  0xf97316,
  0xeab308,
  0x10b981,
  0x0ea5e9,
  0x6366f1,
  0xa855f7,
];

const LETTER_CYCLE_SEC = 2.2;
const FORCED_POP_SEC = 2.2;

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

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

/** Paint a single high-res 512x512 Khmer consonant flashcard onto the shared canvas */
function paintKhmerPopCard(
  ctx: CanvasRenderingContext2D,
  size: number,
  letterIndex: number
): void {
  const letter = KHMER_ALPHABET_33[letterIndex] ?? "ក";
  const word = KHMER_ALPHABET_WORDS_33[letterIndex] ?? "";
  const accentHex = RAINBOW_HEX[letterIndex % RAINBOW_HEX.length];
  const secondaryHex = RAINBOW_HEX[(letterIndex + 2) % RAINBOW_HEX.length];

  ctx.clearRect(0, 0, size, size);

  // Soft warm sunlit ivory card gradient
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, "#fffef8");
  bg.addColorStop(0.7, "#fef9e7");
  bg.addColorStop(1, "#fdecc8");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle sunburst rays behind the hero glyph
  ctx.save();
  ctx.translate(size * 0.5, size * 0.44);
  const rayCount = 12;
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < rayCount; i += 1) {
    const a0 = (i / rayCount) * Math.PI * 2;
    const a1 = a0 + Math.PI / rayCount;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, size * 0.46, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Outer thick rainbow border frame
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 30;
  ctx.strokeRect(15, 15, size - 30, size - 30);

  // Crisp inner white double-line trim
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 7;
  drawRoundedRectPath(ctx, 36, 36, size - 72, size - 72, 22);
  ctx.stroke();

  // Top-left Khmer index pill badge (១/៣៣ .. ៣៣/៣៣)
  const badgeText = `${toKhmerNum(letterIndex + 1)} / ${toKhmerNum(KHMER_ALPHABET_33.length)}`;
  ctx.fillStyle = accentHex;
  drawRoundedRectPath(ctx, 52, 48, 128, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 24px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, 116, 73);

  // Top-right playful 5-point star accent
  ctx.save();
  ctx.translate(size - 78, 72);
  ctx.fillStyle = secondaryHex;
  ctx.beginPath();
  for (let p = 0; p < 10; p += 1) {
    const rad = p % 2 === 0 ? 22 : 10;
    const ang = (p * Math.PI) / 5 - Math.PI / 2;
    const sx = Math.cos(ang) * rad;
    const sy = Math.sin(ang) * rad;
    if (p === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Giant bold Khmer consonant centered cleanly
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '700 250px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", "Hanuman", sans-serif';

  // Soft colored extrusion shadow for playful 3D readability
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.22;
  ctx.fillText(letter, size * 0.5 + 8, size * 0.44 + 10);

  // Crisp bright white outline halo so dark glyph pops instantly
  ctx.globalAlpha = 1;
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.strokeText(letter, size * 0.5, size * 0.44);

  // Primary rich dark slate glyph fill
  ctx.fillStyle = "#0f172a";
  ctx.fillText(letter, size * 0.5, size * 0.44);

  // Bottom colorful word ribbon bar (e.g. ក — កង្កែប)
  ctx.fillStyle = accentHex;
  drawRoundedRectPath(ctx, 64, size - 118, size - 128, 66, 33);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = '700 36px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
  ctx.fillText(`${letter} — ${word}`, size * 0.5, size - 83);
}

function createPlayBallTexture(primary: string, accent: string, stripe: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const colors = [primary, "#f8fafc", accent, "#f8fafc", stripe, "#f8fafc"];
    const bandW = 256 / colors.length;
    for (let i = 0; i < colors.length; i += 1) {
      ctx.fillStyle = colors[i];
      ctx.fillRect(i * bandW, 0, bandW + 1, 128);
    }
    ctx.fillStyle = "#facc15";
    ctx.fillRect(0, 0, 256, 12);
    ctx.fillRect(0, 116, 256, 12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createMeadowGroundTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#59a944";
    ctx.fillRect(0, 0, size, size);
    // Soft organic lawn stripes & sunlit mottling
    for (let i = 0; i < 8; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(122, 206, 86, 0.18)" : "rgba(42, 112, 34, 0.12)";
      ctx.fillRect(0, (i * size) / 8, size, size / 8);
    }
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 1400; i += 1) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1 + rand() * 3.2;
      ctx.fillStyle = rand() > 0.45 ? "rgba(148, 224, 98, 0.28)" : "rgba(38, 102, 28, 0.24)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.anisotropy = 4;
  return tex;
}

function createPastelCourtyardTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f5ead6";
    ctx.fillRect(0, 0, size, size);
    const cols = 6;
    const step = size / cols;
    const tileColors = ["#fdf4e3", "#f7e5c6", "#f2dcc0", "#faf0dc"];
    for (let r = 0; r < cols; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        ctx.fillStyle = tileColors[(r * 3 + c) % tileColors.length];
        drawRoundedRectPath(ctx, c * step + 4, r * step + 4, step - 8, step - 8, 10);
        ctx.fill();
        ctx.strokeStyle = "rgba(180, 140, 92, 0.28)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

function createPedestalTitleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, "#f43f5e");
    grad.addColorStop(0.5, "#f59e0b");
    grad.addColorStop(1, "#0ea5e9");
    ctx.fillStyle = grad;
    drawRoundedRectPath(ctx, 4, 4, 504, 120, 32);
    ctx.fill();
    ctx.strokeStyle = "#fef9c3";
    ctx.lineWidth = 8;
    drawRoundedRectPath(ctx, 10, 10, 492, 108, 28);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = '700 54px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("អក្សរខ្មែរ  ក — អ", 256, 67);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface SparkleParticle {
  mesh: THREE.Mesh;
  dirX: number;
  dirY: number;
  dirZ: number;
  speed: number;
  spinSpeed: number;
}

interface BalloonEntry {
  group: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
}

interface BubbleEntry {
  mesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  speed: number;
  phase: number;
  maxH: number;
}

// Reusable scratch object outside the animation loop (zero GC)
const _dummy = new THREE.Object3D();
const _tmpColor = new THREE.Color();

/**
 * Brand-new 3D Stage: «សួនកុមារ & អក្សរ ក-អ (លោតបង្ហាញម្តង១អក្សរ)»
 *
 * A clean, joyful, sunlit kids playground built around a central golden star pedestal
 * where ONLY ONE giant 3D beveled Khmer consonant card (ក through អ, with its
 * paired authentic Khmer word) pops up at a time with elastic overshoot, squash-and-stretch,
 * expanding shockwave ring, radial star sparkles, and a 33-dot rainbow progress arc.
 * Tapping the pedestal or letter pops up the next consonant immediately.
 */
export function buildKhmerAlphabetPopupPlaygroundStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerAlphabetPopupStageController {
  const { trackGeo, trackMat, trackTex } = helpers;
  const registerTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);

  // ---------------------------------------------------------------------------
  // PBR MATERIAL PALETTE (clear roughness/metalness contrast across parts)
  // ---------------------------------------------------------------------------
  const matMeadow = trackMat(new THREE.MeshStandardMaterial({
    map: registerTex(createMeadowGroundTexture()),
    roughness: 0.94,
    metalness: 0.0,
  }));
  const matCourtyard = trackMat(new THREE.MeshStandardMaterial({
    map: registerTex(createPastelCourtyardTexture()),
    roughness: 0.84,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }));
  const matHillNear = trackMat(new THREE.MeshStandardMaterial({ color: 0x4da84c, roughness: 0.95, metalness: 0.0 }));
  const matHillFar = trackMat(new THREE.MeshStandardMaterial({ color: 0x6abf8a, roughness: 0.96, metalness: 0.0 }));
  const matConcrete = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.88, metalness: 0.04 }));
  const matWhiteTrim = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.08 }));
  const matWoodWarm = trackMat(new THREE.MeshStandardMaterial({ color: 0xb87b42, roughness: 0.78, metalness: 0.02 }));
  const matBark = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c5032, roughness: 0.92, metalness: 0.0 }));
  const matRope = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.9, metalness: 0.04 }));
  const matSteel = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.82 }));
  const matGold = trackMat(new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.88,
  }));
  const matSafetyPad = trackMat(new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.86, metalness: 0.0 }));
  const matSafetyBorder = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.82, metalness: 0.0 }));
  const matCloud = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0.0 }));
  const matLeafA = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.86, metalness: 0.0 }));
  const matLeafB = trackMat(new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.84, metalness: 0.0 }));
  const matLeafC = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.88, metalness: 0.0 }));
  const matCurb = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65, metalness: 0.05 }));

  const rainbowMats = RAINBOW_INT.map((hex) =>
    trackMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.32, metalness: 0.1 }))
  );

  // ---------------------------------------------------------------------------
  // 1. NATURAL OUTDOOR MEADOW, ROLLING HILLS & OPEN CENTRAL COURTYARD
  // ---------------------------------------------------------------------------
  const lawnMesh = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(42, 48)), matMeadow);
  lawnMesh.rotation.x = -Math.PI / 2;
  lawnMesh.position.y = 0;
  lawnMesh.receiveShadow = true;
  group.add(lawnMesh);

  // Flat central stepping-stone playground courtyard (offset +0.015 so zero z-fighting)
  const courtShape = createRoundedRectShape(7.2, 5.6, 1.15);
  const courtGeo = trackGeo(new THREE.ShapeGeometry(courtShape, 16));
  const courtMesh = new THREE.Mesh(courtGeo, matCourtyard);
  courtMesh.rotation.x = -Math.PI / 2;
  courtMesh.position.set(0, 0.018, 0.1);
  courtMesh.receiveShadow = true;
  group.add(courtMesh);

  // Soft golden-cream perimeter border ring around the courtyard
  const curbRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(3.45, 3.68, 40)),
    matCurb
  );
  curbRing.rotation.x = -Math.PI / 2;
  curbRing.position.set(0, 0.014, 0.1);
  curbRing.receiveShadow = true;
  group.add(curbRing);

  // Rolling pastel distant hills wrapping the outdoor horizon naturally
  const hillSpecs = [
    { x: -16, z: -18, rx: 14, ry: 4.5, rz: 7, far: true },
    { x: 0, z: -22, rx: 18, ry: 5.6, rz: 8, far: true },
    { x: 16, z: -17, rx: 13, ry: 4.2, rz: 7, far: true },
    { x: -13, z: -13, rx: 9, ry: 2.6, rz: 5.5, far: false },
    { x: 12, z: -13.5, rx: 9.5, ry: 2.8, rz: 5.5, far: false },
    { x: -22, z: -4, rx: 8, ry: 3.1, rz: 10, far: true },
    { x: 22, z: -3, rx: 8.5, ry: 3.3, rz: 10, far: true },
  ];
  const hillGeo = trackGeo(new THREE.SphereGeometry(1, 20, 12));
  for (const h of hillSpecs) {
    const hill = new THREE.Mesh(hillGeo, h.far ? matHillFar : matHillNear);
    hill.position.set(h.x, -0.35, h.z);
    hill.scale.set(h.rx, h.ry, h.rz);
    hill.receiveShadow = true;
    group.add(hill);
  }

  // Fluffy multi-part sky clouds drifting gently
  const cloudGroups: Array<{ group: THREE.Group; baseX: number; speed: number; range: number; phase: number }> = [];
  const cloudGeo = trackGeo(new THREE.SphereGeometry(1, 14, 10));
  const cloudLayout = [
    { x: -8.5, y: 7.4, z: -12.5, s: 1.05, speed: 0.24 },
    { x: 2.5, y: 8.2, z: -14.2, s: 1.25, speed: 0.18 },
    { x: 9.2, y: 7.0, z: -11.8, s: 0.92, speed: 0.28 },
    { x: -3.2, y: 6.7, z: -10.8, s: 0.8, speed: 0.22 },
  ];
  for (let i = 0; i < cloudLayout.length; i += 1) {
    const cl = cloudLayout[i];
    const cg = new THREE.Group();
    cg.position.set(cl.x, cl.y, cl.z);
    cg.scale.setScalar(cl.s);
    const puffs = [
      [0, 0.22, 0, 1.05],
      [-0.95, 0, 0.08, 0.78],
      [0.98, 0.04, -0.05, 0.82],
      [-0.45, 0.42, -0.1, 0.65],
      [0.48, 0.36, 0.12, 0.68],
    ] as const;
    for (const [px, py, pz, pr] of puffs) {
      const m = new THREE.Mesh(cloudGeo, matCloud);
      m.position.set(px, py, pz);
      m.scale.set(pr * 1.15, pr * 0.78, pr * 0.85);
      cg.add(m);
    }
    group.add(cg);
    cloudGroups.push({ group: cg, baseX: cl.x, speed: cl.speed, range: 2.8, phase: i * 1.7 });
  }

  // ---------------------------------------------------------------------------
  // 2. COLORFUL PICKET FENCE, MULTI-TIER TREES & INSTANCED FLOWERS
  // ---------------------------------------------------------------------------
  const picketGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.82, 0.055));
  const picketCapGeo = trackGeo(new THREE.ConeGeometry(0.115, 0.18, 4));
  const fenceRailGeo = trackGeo(new THREE.BoxGeometry(1.05, 0.06, 0.05));
  const fenceArcCount = 19;
  for (let i = 0; i < fenceArcCount; i += 1) {
    const ang = Math.PI * 0.92 + (i / (fenceArcCount - 1)) * Math.PI * 1.16;
    const fx = Math.cos(ang) * 9.8;
    const fz = Math.sin(ang) * 8.6 - 0.8;
    const seg = new THREE.Group();
    seg.position.set(fx, 0, fz);
    seg.rotation.y = -ang + Math.PI / 2;

    const railLo = new THREE.Mesh(fenceRailGeo, matWhiteTrim);
    railLo.position.y = 0.28;
    const railHi = new THREE.Mesh(fenceRailGeo, matWhiteTrim);
    railHi.position.y = 0.6;
    seg.add(railLo, railHi);

    for (let k = -1; k <= 1; k += 1) {
      const px = k * 0.34;
      const post = new THREE.Mesh(picketGeo, matWhiteTrim);
      post.position.set(px, 0.41, 0);
      post.castShadow = true;
      const cap = new THREE.Mesh(picketCapGeo, rainbowMats[(i * 3 + k + 7) % rainbowMats.length]);
      cap.position.set(px, 0.9, 0);
      cap.rotation.y = Math.PI / 4;
      seg.add(post, cap);
    }
    group.add(seg);
  }

  // Stylized multi-part playground trees framing the horizon perimeter
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 2.15, 9));
  const canopyGeo = trackGeo(new THREE.SphereGeometry(1, 14, 10));
  const treeCoords = [
    { x: -8.6, z: -4.2, s: 1.08 },
    { x: 8.7, z: -4.1, s: 1.12 },
    { x: -6.8, z: -8.1, s: 1.24 },
    { x: 6.9, z: -8.0, s: 1.2 },
    { x: -10.8, z: 1.2, s: 1.02 },
    { x: 10.9, z: 1.4, s: 1.05 },
    { x: -2.9, z: -9.8, s: 1.32 },
    { x: 3.1, z: -9.6, s: 1.26 },
  ];
  const leafMats = [matLeafA, matLeafB, matLeafC];
  for (let i = 0; i < treeCoords.length; i += 1) {
    const tc = treeCoords[i];
    const tg = new THREE.Group();
    tg.position.set(tc.x, 0, tc.z);
    tg.scale.setScalar(tc.s);

    const trunk = new THREE.Mesh(trunkGeo, matBark);
    trunk.position.y = 1.07;
    trunk.castShadow = true;
    tg.add(trunk);

    const puffs = [
      [0, 2.55, 0, 1.08, 0],
      [-0.68, 2.2, 0.35, 0.72, 1],
      [0.72, 2.18, -0.22, 0.76, 2],
      [0.12, 3.05, -0.18, 0.68, 1],
    ] as const;
    for (const [px, py, pz, pr, mi] of puffs) {
      const puff = new THREE.Mesh(canopyGeo, leafMats[(mi + i) % leafMats.length]);
      puff.position.set(px, py, pz);
      puff.scale.setScalar(pr);
      puff.castShadow = true;
      puff.receiveShadow = true;
      tg.add(puff);
    }
    group.add(tg);
  }

  // Instanced blossoms scattered around the meadow edges (zero draw-call bloat)
  const flowerCount = 64;
  const flowerHeadGeo = trackGeo(new THREE.DodecahedronGeometry(0.11, 0));
  const flowerHeadMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, metalness: 0.0 }));
  const flowerInst = new THREE.InstancedMesh(flowerHeadGeo, flowerHeadMat, flowerCount);
  let fSeed = 4242;
  const fRand = () => {
    fSeed = (fSeed * 16807) % 2147483647;
    return (fSeed - 1) / 2147483646;
  };
  for (let i = 0; i < flowerCount; i += 1) {
    const ang = (i / flowerCount) * Math.PI * 2 + fRand() * 0.12;
    const rad = 4.3 + fRand() * 4.2;
    const fx = Math.cos(ang) * rad;
    const fz = Math.sin(ang) * rad - 0.6;
    const sc = 0.78 + fRand() * 0.45;
    _dummy.position.set(fx, 0.12 * sc, fz);
    _dummy.rotation.set(fRand() * 0.4, fRand() * Math.PI, fRand() * 0.4);
    _dummy.scale.set(sc, sc * 0.65, sc);
    _dummy.updateMatrix();
    flowerInst.setMatrixAt(i, _dummy.matrix);
    _tmpColor.setHex(RAINBOW_INT[i % RAINBOW_INT.length]);
    flowerInst.setColorAt(i, _tmpColor);
  }
  flowerInst.instanceMatrix.needsUpdate = true;
  if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
  flowerInst.computeBoundingSphere();
  group.add(flowerInst);

  // ---------------------------------------------------------------------------
  // 3. HELPER: SAFETY PAD & ANIMATED PLAYGROUND EQUIPMENT (PERIMETER)
  // ---------------------------------------------------------------------------
  const addSafetyPad = (x: number, z: number, rx: number, rz: number, rotY = 0) => {
    const pad = new THREE.Group();
    pad.position.set(x, 0.012, z);
    pad.rotation.y = rotY;
    const outer = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rx + 0.18, 0.02, rz + 0.18)), matSafetyBorder);
    outer.receiveShadow = true;
    const inner = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rx, 0.026, rz)), matSafetyPad);
    inner.position.y = 0.004;
    inner.receiveShadow = true;
    pad.add(outer, inner);
    group.add(pad);
  };

  let swingBoostUntil = -1;
  let seesawBoostUntil = -1;
  let carouselBoostUntil = -1;
  let carouselAngle = 0;
  let lastCarouselTime = 0;
  const buntingFlags: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const pinwheelHubs: THREE.Group[] = [];

  // 3a. RAINBOW ARCHWAY behind the pop-up pedestal (framing the single hero letter!)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, -4.45);
  const archPillarGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 3.0, 12));
  const archFootGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.24, 12));
  for (const sx of [-2.45, 2.45]) {
    const foot = new THREE.Mesh(archFootGeo, matConcrete);
    foot.position.set(sx, 0.12, 0);
    foot.castShadow = true;
    foot.receiveShadow = true;
    const pil = new THREE.Mesh(archPillarGeo, sx < 0 ? rainbowMats[0] : rainbowMats[4]);
    pil.position.set(sx, 1.56, 0);
    pil.castShadow = true;
    const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.19, 12, 10)), matGold);
    cap.position.set(sx, 3.12, 0);
    archGroup.add(foot, pil, cap);

    // Spinning rainbow pinwheel mounted on each arch shoulder
    const hub = new THREE.Group();
    hub.position.set(sx, 3.42, 0.14);
    const bladeGeo = trackGeo(new THREE.ConeGeometry(0.09, 0.34, 3));
    for (let b = 0; b < 4; b += 1) {
      const bl = new THREE.Mesh(bladeGeo, rainbowMats[(b * 2) % rainbowMats.length]);
      bl.rotation.z = (b * Math.PI) / 2;
      bl.position.set(
        -Math.sin((b * Math.PI) / 2) * 0.17,
        Math.cos((b * Math.PI) / 2) * 0.17,
        0
      );
      hub.add(bl);
    }
    const pinCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.06, 8, 8)), matGold);
    hub.add(pinCap);
    archGroup.add(hub);
    pinwheelHubs.push(hub);
  }
  const archSpanCount = 6;
  for (let i = 0; i < archSpanCount; i += 1) {
    const seg = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(2.45, 0.12, 10, 12, Math.PI / archSpanCount + 0.035)),
      rainbowMats[i % rainbowMats.length]
    );
    seg.position.set(0, 3.02, 0);
    seg.rotation.z = (i / archSpanCount) * Math.PI;
    seg.castShadow = true;
    archGroup.add(seg);
  }
  // Swaying carnival pennant bunting along the arch curve
  const flagGeo = trackGeo(new THREE.ConeGeometry(0.14, 0.32, 3));
  for (let f = 0; f < 9; f += 1) {
    const u = (f / 8 - 0.5) * 3.85;
    const fy = 2.95 + Math.cos(u * 0.58) * 1.98;
    const flag = new THREE.Mesh(flagGeo, rainbowMats[f % rainbowMats.length]);
    flag.rotation.x = Math.PI;
    flag.position.set(u, fy, 0.06);
    archGroup.add(flag);
    buntingFlags.push({ mesh: flag, phase: f * 0.7 });
  }
  group.add(archGroup);

  // 3b. DOUBLE SWINGSET (ទោងកុមារ) — Left Back
  const swingX = -5.15;
  const swingZ = -1.65;
  const swingRot = 0.42;
  addSafetyPad(swingX, swingZ, 2.5, 1.8, swingRot);
  const swingGroup = new THREE.Group();
  swingGroup.position.set(swingX, 0, swingZ);
  swingGroup.rotation.y = swingRot;

  const legGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 2.46, 8));
  for (const sx of [-1.06, 1.06]) {
    for (const sz of [-0.55, 0.55]) {
      const foot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 8)), matConcrete);
      foot.position.set(sx, 0.05, sz * 1.15);
      const leg = new THREE.Mesh(legGeo, rainbowMats[4]);
      leg.position.set(sx, 1.18, sz * 0.57);
      leg.rotation.x = sz > 0 ? 0.28 : -0.28;
      leg.castShadow = true;
      swingGroup.add(foot, leg);
    }
    const brace = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.96, 6)), rainbowMats[2]);
    brace.rotation.x = Math.PI / 2;
    brace.position.set(sx, 0.95, 0);
    swingGroup.add(brace);
  }
  const topBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 2.44, 10)), rainbowMats[0]);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = 2.32;
  topBar.castShadow = true;
  swingGroup.add(topBar);

  const swingPivots: THREE.Group[] = [];
  const ropeGeo = trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 1.6, 5));
  const seatGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.055, 0.24));
  for (let i = 0; i < 2; i += 1) {
    const pivot = new THREE.Group();
    pivot.position.set(i === 0 ? -0.46 : 0.46, 2.28, 0);
    const ropeL = new THREE.Mesh(ropeGeo, matRope);
    ropeL.position.set(-0.19, -0.8, 0);
    const ropeR = new THREE.Mesh(ropeGeo, matRope);
    ropeR.position.set(0.19, -0.8, 0);
    const seat = new THREE.Mesh(seatGeo, i === 0 ? rainbowMats[2] : rainbowMats[0]);
    seat.position.set(0, -1.6, 0);
    seat.castShadow = true;
    pivot.add(ropeL, ropeR, seat);
    swingGroup.add(pivot);
    swingPivots.push(pivot);
  }
  group.add(swingGroup);

  // 3c. PLAY SLIDE TOWER (ស្លាយកុមារ) — Right Back
  const slideX = 5.15;
  const slideZ = -1.65;
  const slideRot = -0.44;
  addSafetyPad(slideX, slideZ, 2.2, 2.6, slideRot);
  const slideGroup = new THREE.Group();
  slideGroup.position.set(slideX, 0, slideZ);
  slideGroup.rotation.y = slideRot;

  const tPostGeo = trackGeo(new THREE.CylinderGeometry(0.07, 0.078, 2.42, 8));
  for (const [px, pz] of [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]] as const) {
    const foot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 8)), matConcrete);
    foot.position.set(px, 0.05, pz);
    const post = new THREE.Mesh(tPostGeo, matWoodWarm);
    post.position.set(px, 1.21, pz);
    post.castShadow = true;
    slideGroup.add(foot, post);
  }
  const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.32, 0.12, 1.32)), matWoodWarm);
  deck.position.y = 1.22;
  deck.castShadow = true;
  const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.12, 0.68, 4)), rainbowMats[0]);
  roof.rotation.y = Math.PI / 4;
  roof.position.y = 2.68;
  roof.castShadow = true;
  slideGroup.add(deck, roof);

  // Slanted bright yellow slide chute
  const chute = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.08, 2.08)), rainbowMats[2]);
  chute.position.set(0, 0.64, 1.38);
  chute.rotation.x = 0.58;
  chute.castShadow = true;
  slideGroup.add(chute);
  for (const sx of [-0.34, 0.34]) {
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.18, 2.12)), rainbowMats[4]);
    rail.position.set(sx, 0.72, 1.38);
    rail.rotation.x = 0.58;
    slideGroup.add(rail);
  }
  // Wooden ladder steps behind tower
  for (let s = 0; s < 5; s += 1) {
    const rung = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.06, 0.16)), rainbowMats[s % rainbowMats.length]);
    rung.position.set(0, 0.22 + s * 0.23, -0.66 - (4 - s) * 0.05);
    slideGroup.add(rung);
  }
  group.add(slideGroup);

  // 3d. TEETER-TOTTER SEESAW (ក្តារយោល) — Left Front
  const seesawX = -4.95;
  const seesawZ = 2.1;
  addSafetyPad(seesawX, seesawZ, 2.45, 0.9, 0.22);
  const seesawGroup = new THREE.Group();
  seesawGroup.position.set(seesawX, 0, seesawZ);
  seesawGroup.rotation.y = 0.22;
  const fulcrum = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.48, 8)), matSteel);
  fulcrum.position.y = 0.24;
  fulcrum.castShadow = true;
  seesawGroup.add(fulcrum);

  const seesawPivot = new THREE.Group();
  seesawPivot.position.y = 0.46;
  const plank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 0.08, 0.32)), rainbowMats[1]);
  plank.castShadow = true;
  seesawPivot.add(plank);
  for (const sx of [-1.0, 1.0]) {
    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.06, 0.36)), sx < 0 ? rainbowMats[0] : rainbowMats[4]);
    seat.position.set(sx, 0.06, 0);
    const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6)), matSteel);
    handle.position.set(sx * 0.72, 0.18, 0);
    seesawPivot.add(seat, handle);
  }
  seesawGroup.add(seesawPivot);
  group.add(seesawGroup);

  // 3e. SPINNING MERRY-GO-ROUND (រង្វង់វិល) — Right Front
  const carouselX = 4.95;
  const carouselZ = 2.1;
  addSafetyPad(carouselX, carouselZ, 2.2, 2.2, 0);
  const carouselGroup = new THREE.Group();
  carouselGroup.position.set(carouselX, 0, carouselZ);
  const cBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.45, 0.14, 14)), matSteel);
  cBase.position.y = 0.07;
  carouselGroup.add(cBase);

  const carouselSpin = new THREE.Group();
  carouselSpin.position.y = 0.14;
  const cDisc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.06, 1.1, 0.09, 20)), rainbowMats[3]);
  cDisc.position.y = 0.045;
  cDisc.castShadow = true;
  cDisc.receiveShadow = true;
  const cRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.08, 0.045, 8, 24)), matGold);
  cRim.rotation.x = Math.PI / 2;
  cRim.position.y = 0.09;
  const cPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.08, 0.92, 10)), matSteel);
  cPole.position.y = 0.48;
  carouselSpin.add(cDisc, cRim, cPole);
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2;
    const bar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.42, 0.025, 6, 12, Math.PI)), rainbowMats[i % rainbowMats.length]);
    bar.position.set(Math.cos(ang) * 0.52, 0.48, Math.sin(ang) * 0.52);
    bar.rotation.y = -ang + Math.PI / 2;
    carouselSpin.add(bar);
  }
  carouselGroup.add(carouselSpin);
  group.add(carouselGroup);

  // 3f. PARK BENCHES & BOUNCY STRIPED PLAY BALLS
  const benchLegGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.38, 0.36));
  const benchSeatGeo = trackGeo(new THREE.BoxGeometry(1.18, 0.06, 0.38));
  const benchBackGeo = trackGeo(new THREE.BoxGeometry(1.18, 0.28, 0.05));
  for (const [bx, bz, rot] of [[-2.75, 3.65, 0.22], [2.75, 3.65, -0.22]] as const) {
    const bg = new THREE.Group();
    bg.position.set(bx, 0, bz);
    bg.rotation.y = rot;
    const legL = new THREE.Mesh(benchLegGeo, matSteel);
    legL.position.set(-0.46, 0.19, 0);
    const legR = new THREE.Mesh(benchLegGeo, matSteel);
    legR.position.set(0.46, 0.19, 0);
    const seat = new THREE.Mesh(benchSeatGeo, matWoodWarm);
    seat.position.y = 0.4;
    seat.castShadow = true;
    const back = new THREE.Mesh(benchBackGeo, matWoodWarm);
    back.position.set(0, 0.62, -0.17);
    back.rotation.x = -0.14;
    bg.add(legL, legR, seat, back);
    group.add(bg);
  }

  const ballStates: Array<{ mesh: THREE.Mesh; x: number; z: number; baseY: number; phase: number; bounceUntil: number }> = [];
  const ballGeo = trackGeo(new THREE.SphereGeometry(0.24, 18, 14));
  const ballSpecs = [
    { x: -2.85, z: -2.65, tex: createPlayBallTexture("#f43f5e", "#0ea5e9", "#facc15"), phase: 0.2 },
    { x: 2.85, z: -2.65, tex: createPlayBallTexture("#8b5cf6", "#10b981", "#f97316"), phase: 2.1 },
  ];
  for (const bs of ballSpecs) {
    const bm = new THREE.Mesh(
      ballGeo,
      trackMat(new THREE.MeshStandardMaterial({ map: registerTex(bs.tex), roughness: 0.28, metalness: 0.08 }))
    );
    bm.position.set(bs.x, 0.24, bs.z);
    bm.castShadow = true;
    group.add(bm);
    ballStates.push({ mesh: bm, x: bs.x, z: bs.z, baseY: 0.24, phase: bs.phase, bounceUntil: -1 });
  }

  // ---------------------------------------------------------------------------
  // 4. FLOATING CARNIVAL BALLOONS framing the alphabet pedestal
  // ---------------------------------------------------------------------------
  const balloons: BalloonEntry[] = [];
  const balloonBodyGeo = trackGeo(new THREE.SphereGeometry(0.26, 14, 12));
  const balloonKnotGeo = trackGeo(new THREE.ConeGeometry(0.05, 0.08, 6));
  const balloonStringGeo = trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 1.35, 4));
  const balloonCoords = [
    [-3.15, 2.35, -4.15],
    [-2.75, 2.75, -3.95],
    [2.78, 2.65, -3.95],
    [3.18, 2.28, -4.15],
  ] as const;
  for (let i = 0; i < balloonCoords.length; i += 1) {
    const [bx, by, bz] = balloonCoords[i];
    const bg = new THREE.Group();
    bg.position.set(bx, by, bz);
    const body = new THREE.Mesh(balloonBodyGeo, rainbowMats[(i * 2 + 1) % rainbowMats.length]);
    body.scale.set(1, 1.18, 1);
    body.castShadow = true;
    const knot = new THREE.Mesh(balloonKnotGeo, rainbowMats[(i * 2 + 1) % rainbowMats.length]);
    knot.position.y = -0.32;
    const str = new THREE.Mesh(balloonStringGeo, matRope);
    str.position.y = -1.0;
    bg.add(body, knot, str);
    group.add(bg);
    balloons.push({ group: bg, baseX: bx, baseY: by, baseZ: bz, phase: i * 1.4 });
  }

  // Soft rising soap bubbles for cheerful playground magic
  const bubbles: BubbleEntry[] = [];
  const bubbleGeo = trackGeo(new THREE.SphereGeometry(0.095, 10, 8));
  const bubbleMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  }));
  for (let i = 0; i < 12; i += 1) {
    const m = new THREE.Mesh(bubbleGeo, bubbleMat);
    const ang = (i / 12) * Math.PI * 2;
    const rad = 2.6 + (i % 3) * 1.15;
    m.scale.setScalar(0.65 + (i % 4) * 0.25);
    group.add(m);
    bubbles.push({
      mesh: m,
      baseX: Math.cos(ang) * rad,
      baseZ: Math.sin(ang) * (rad * 0.55) - 2.4,
      speed: 0.35 + (i % 3) * 0.12,
      phase: i * 0.83,
      maxH: 4.4,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. HERO CENTERPIECE: GOLDEN STAR PEDESTAL & SINGLE POP-UP KHMER LETTER (ក–អ)
  // ---------------------------------------------------------------------------
  const pedestalZ = -3.75;
  const pedestalGroup = new THREE.Group();
  pedestalGroup.position.set(0, 0, pedestalZ);

  // Tier 1: Wide pastel base ring
  const pedBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.62, 1.82, 0.26, 32)), matWhiteTrim);
  pedBase.position.y = 0.13;
  pedBase.castShadow = true;
  pedBase.receiveShadow = true;
  pedestalGroup.add(pedBase);

  // Tier 2: Rainbow stepped drum
  const pedMid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.36, 1.5, 0.24, 32)), rainbowMats[4]);
  pedMid.position.y = 0.38;
  pedMid.castShadow = true;
  pedMid.receiveShadow = true;
  pedestalGroup.add(pedMid);

  // Tier 3: Brushed gold rim collar + dark magic slot where letters pop out from
  const pedGoldRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.24, 0.085, 12, 32)), matGold);
  pedGoldRim.rotation.x = Math.PI / 2;
  pedGoldRim.position.y = 0.52;
  pedestalGroup.add(pedGoldRim);

  const pedWell = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.18, 28)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85 }))
  );
  pedWell.rotation.x = -Math.PI / 2;
  pedWell.position.y = 0.505;
  pedestalGroup.add(pedWell);

  // Front wooden ribbon sign reading «អក្សរខ្មែរ ក — អ»
  const signMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.62, 0.42)),
    trackMat(new THREE.MeshStandardMaterial({
      map: registerTex(createPedestalTitleTexture()),
      roughness: 0.45,
      metalness: 0.06,
    }))
  );
  signMesh.position.set(0, 0.28, 1.66);
  signMesh.rotation.x = -0.22;
  pedestalGroup.add(signMesh);

  // 33-dot curved progress arc around the front rim of the pedestal
  const dotGeo = trackGeo(new THREE.SphereGeometry(0.044, 8, 8));
  const dotMats = KHMER_ALPHABET_33.map((_, i) =>
    trackMat(new THREE.MeshStandardMaterial({
      color: RAINBOW_INT[i % RAINBOW_INT.length],
      emissive: RAINBOW_INT[i % RAINBOW_INT.length],
      emissiveIntensity: 0.0,
      roughness: 0.35,
      metalness: 0.15,
    }))
  );
  const progressDots: THREE.Mesh[] = [];
  for (let i = 0; i < KHMER_ALPHABET_33.length; i += 1) {
    const t = i / (KHMER_ALPHABET_33.length - 1);
    const ang = (t - 0.5) * Math.PI * 0.86;
    const dot = new THREE.Mesh(dotGeo, dotMats[i]);
    dot.position.set(Math.sin(ang) * 1.44, 0.49, Math.cos(ang) * 1.44);
    pedestalGroup.add(dot);
    progressDots.push(dot);
  }
  group.add(pedestalGroup);

  // SINGLE GIANT POP-UP KHMER LETTER BLOCK (uses 1 dynamic 512x512 CanvasTexture)
  const cardCanvas = document.createElement("canvas");
  cardCanvas.width = 512;
  cardCanvas.height = 512;
  const cardCtx = cardCanvas.getContext("2d");
  if (cardCtx) paintKhmerPopCard(cardCtx, 512, 0);

  const cardTex = registerTex(new THREE.CanvasTexture(cardCanvas));
  cardTex.colorSpace = THREE.SRGBColorSpace;
  cardTex.anisotropy = 4;

  const heroLetterGroup = new THREE.Group();
  heroLetterGroup.position.set(0, 1.9, pedestalZ + 0.05);

  const heroFrameGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedRectShape(1.94, 1.94, 0.24), {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.055,
      bevelSegments: 3,
    })
  );
  heroFrameGeo.center();

  const heroFrameMat = trackMat(new THREE.MeshStandardMaterial({
    color: RAINBOW_INT[0],
    roughness: 0.28,
    metalness: 0.14,
  }));
  const heroFrameMesh = new THREE.Mesh(heroFrameGeo, heroFrameMat);
  heroFrameMesh.castShadow = true;
  heroFrameMesh.receiveShadow = true;
  heroLetterGroup.add(heroFrameMesh);

  const heroFaceGeo = trackGeo(new THREE.PlaneGeometry(1.7, 1.7));
  const heroFaceMat = trackMat(new THREE.MeshStandardMaterial({
    map: cardTex,
    roughness: 0.56,
    metalness: 0.02,
    emissive: 0xffffff,
    emissiveMap: cardTex,
    emissiveIntensity: 0.12,
  }));
  const heroFront = new THREE.Mesh(heroFaceGeo, heroFaceMat);
  heroFront.position.z = 0.168;
  const heroBack = new THREE.Mesh(heroFaceGeo, heroFaceMat);
  heroBack.position.z = -0.168;
  heroBack.rotation.y = Math.PI;
  heroLetterGroup.add(heroFront, heroBack);

  // Playful golden crown/star finial sitting on top of the popping block
  const crownStar = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.18, 0)), matGold);
  crownStar.position.y = 1.24;
  crownStar.castShadow = true;
  heroLetterGroup.add(crownStar);

  group.add(heroLetterGroup);

  // Golden spinning halo behind the giant popped-up letter
  const haloMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    depthWrite: false,
  }));
  const haloRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(1.16, 1.38, 36)), haloMat);
  haloRing.position.set(0, 1.95, pedestalZ - 0.18);
  group.add(haloRing);

  // Expanding pop shockwave ring on the pedestal surface
  const shockMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
    depthWrite: false,
  }));
  const shockRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.95, 1.22, 32)), shockMat);
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.set(0, 0.54, pedestalZ);
  group.add(shockRing);

  // 14 radial burst star sparkles around each popping letter
  const sparkleGeo = trackGeo(new THREE.OctahedronGeometry(0.11, 0));
  const sparkles: SparkleParticle[] = [];
  for (let i = 0; i < 14; i += 1) {
    const ang = (i / 14) * Math.PI * 2;
    const matSp = trackMat(new THREE.MeshStandardMaterial({
      color: RAINBOW_INT[i % RAINBOW_INT.length],
      emissive: RAINBOW_INT[i % RAINBOW_INT.length],
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.45,
    }));
    const mesh = new THREE.Mesh(sparkleGeo, matSp);
    group.add(mesh);
    sparkles.push({
      mesh,
      dirX: Math.cos(ang),
      dirY: Math.sin(ang) * 0.92 + 0.2,
      dirZ: (i % 2 === 0 ? 1 : -1) * 0.35,
      speed: 1.35 + (i % 3) * 0.32,
      spinSpeed: 3.4 + (i % 4) * 0.95,
    });
  }

  // Runtime state tracking which single Khmer letter is currently painted & active
  let currentPaintedIdx = 0;
  let forcedIdx = -1;
  let forcedStartSec = -10;
  let forcedUntilSec = -10;
  let tapCursor = 0;

  const ensureLetterPainted = (idx: number): void => {
    if (idx === currentPaintedIdx) return;
    currentPaintedIdx = idx;
    if (cardCtx) {
      paintKhmerPopCard(cardCtx, 512, idx);
      cardTex.needsUpdate = true;
    }
    heroFrameMat.color.setHex(RAINBOW_INT[idx % RAINBOW_INT.length]);
  };

  // Elastic ease-out overshoot for juicy pop-in feel
  const elasticPopIn = (t: number): number => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const c4 = (2 * Math.PI) / 3.0;
    return Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * c4) + 1;
  };

  // ---------------------------------------------------------------------------
  // 6. INTERACTION HANDLER (tap pedestal/letter -> pop next letter immediately!)
  // ---------------------------------------------------------------------------
  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    // Check bouncy toy balls first
    for (let i = 0; i < ballStates.length; i += 1) {
      const b = ballStates[i];
      if (Math.hypot(worldX - b.x, worldZ - b.z) <= 0.6) {
        b.bounceUntil = timeSec + 2.2;
        return {
          id: `kap_ball_${i}`,
          labelKm: "បាល់លេងកុមារ",
          actionKm: "លោតប៉ើងឡើងយ៉ាងសប្បាយ!",
          kind: "wildlife",
          x: b.x,
          z: b.z,
        };
      }
    }
    // Tap pedestal or hero letter area -> immediately pop up the next consonant
    if (Math.hypot(worldX, worldZ - pedestalZ) <= 2.35) {
      tapCursor = (currentPaintedIdx + 1) % KHMER_ALPHABET_33.length;
      forcedIdx = tapCursor;
      forcedStartSec = timeSec;
      forcedUntilSec = timeSec + FORCED_POP_SEC;
      ensureLetterPainted(forcedIdx);
      return {
        id: `kap_letter_${forcedIdx}`,
        labelKm: `អក្សរ «${KHMER_ALPHABET_33[forcedIdx]}»`,
        actionKm: `${KHMER_ALPHABET_WORDS_33[forcedIdx]} (${toKhmerNum(forcedIdx + 1)}/${toKhmerNum(33)})`,
        kind: "wildlife",
        x: 0,
        z: pedestalZ,
      };
    }
    if (Math.hypot(worldX - swingX, worldZ - swingZ) <= 1.55) {
      swingBoostUntil = timeSec + 3.0;
      return { id: "kap_swing", labelKm: "ទោងកុមារ", actionKm: "យោលទោងលេងយ៉ាងសប្បាយ!", kind: "bridge", x: swingX, z: swingZ };
    }
    if (Math.hypot(worldX - seesawX, worldZ - seesawZ) <= 1.45) {
      seesawBoostUntil = timeSec + 3.0;
      return { id: "kap_seesaw", labelKm: "ក្តារយោលកុមារ", actionKm: "យោលឡើងចុះសប្បាយរីករាយ!", kind: "bridge", x: seesawX, z: seesawZ };
    }
    if (Math.hypot(worldX - carouselX, worldZ - carouselZ) <= 1.45) {
      carouselBoostUntil = timeSec + 3.2;
      return { id: "kap_carousel", labelKm: "រង្វង់វិលកុមារ", actionKm: "វិលលឿនៗយ៉ាងរីករាយ!", kind: "bridge", x: carouselX, z: carouselZ };
    }
    return null;
  };

  // ---------------------------------------------------------------------------
  // 7. ANIMATION LOOP — ONE GIANT LETTER POPS UP AT A TIME
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    const isForced = timeSec < forcedUntilSec && forcedIdx >= 0;
    const activeIdx = isForced
      ? forcedIdx
      : Math.floor(Math.max(0, timeSec) / LETTER_CYCLE_SEC) % KHMER_ALPHABET_33.length;
    const u = isForced
      ? Math.max(0, Math.min(1, (timeSec - forcedStartSec) / FORCED_POP_SEC))
      : (Math.max(0, timeSec) % LETTER_CYCLE_SEC) / LETTER_CYCLE_SEC;

    ensureLetterPainted(activeIdx);

    // 3-phase Pixar pop-up envelope: POP IN -> SHOWCASE FLOAT -> POP DOWN
    let scale = 1;
    let squashX = 1;
    let squashY = 1;
    let posY = 1.98;
    let popBurst = 0;

    if (u < 0.24) {
      const p = u / 0.24;
      const e = elasticPopIn(p);
      scale = Math.max(0.02, e);
      posY = 0.72 + e * 1.32;
      squashX = 1 + Math.sin(p * Math.PI * 2) * 0.14 * (1 - p);
      squashY = 1 - Math.sin(p * Math.PI * 2) * 0.14 * (1 - p);
      popBurst = p;
    } else if (u < 0.8) {
      const p = (u - 0.24) / 0.56;
      scale = 1 + Math.sin(p * Math.PI * 2) * 0.035;
      posY = 2.04 + Math.sin(p * Math.PI * 2) * 0.14;
      popBurst = 1;
    } else {
      const p = (u - 0.8) / 0.2;
      const tuck = 1 - p * p;
      scale = Math.max(0.02, tuck);
      posY = 0.72 + tuck * 1.32 + Math.sin(p * Math.PI) * 0.22;
      squashX = 1 + p * 0.16;
      squashY = 1 - p * 0.14;
      popBurst = 0;
    }

    heroLetterGroup.position.set(0, posY, pedestalZ + 0.08 + (1 - Math.abs(u - 0.5) * 2) * 0.16);
    heroLetterGroup.scale.set(scale * squashX, scale * squashY, scale);
    heroLetterGroup.rotation.set(
      Math.sin(u * Math.PI * 2) * 0.05,
      Math.sin(timeSec * 2.1) * 0.18,
      Math.sin(u * Math.PI * 3) * 0.06
    );
    crownStar.rotation.y = timeSec * 2.6;

    // Glowing halo behind the single popped-up letter
    haloRing.position.set(0, posY, pedestalZ - 0.18);
    haloRing.scale.setScalar(0.6 + scale * 0.58);
    haloRing.rotation.z = timeSec * 0.9;
    haloMat.opacity = Math.max(0, Math.min(0.75, scale * 0.62));

    // Expanding golden pedestal shockwave ring during pop-in
    const shockPhase = Math.min(1, u / 0.34);
    shockRing.scale.setScalar(0.55 + shockPhase * 1.55);
    shockMat.opacity = u < 0.34 ? (1 - shockPhase) * 0.82 : 0;

    // Radial star sparkles bursting outward as the letter pops in
    const spPhase = Math.min(1, u / 0.55);
    const spVis = u < 0.55 ? Math.sin(spPhase * Math.PI) : 0;
    for (let i = 0; i < sparkles.length; i += 1) {
      const sp = sparkles[i];
      sp.mesh.visible = spVis > 0.02;
      if (sp.mesh.visible) {
        const dist = spPhase * sp.speed;
        sp.mesh.position.set(
          sp.dirX * dist,
          posY + sp.dirY * dist,
          pedestalZ + 0.25 + sp.dirZ * dist
        );
        sp.mesh.scale.setScalar(spVis * (0.75 + popBurst * 0.35));
        sp.mesh.rotation.set(timeSec * sp.spinSpeed, timeSec * sp.spinSpeed * 0.7, 0);
      }
    }

    // Highlight active progress dot along the pedestal rim
    for (let i = 0; i < progressDots.length; i += 1) {
      const isCur = i === activeIdx;
      const isPast = i < activeIdx;
      dotMats[i].emissiveIntensity = isCur ? 1.15 : isPast ? 0.32 : 0.0;
      progressDots[i].scale.setScalar(isCur ? 1.65 : isPast ? 1.1 : 0.85);
    }

    // Animate rainbow arch bunting & pinwheels
    for (let i = 0; i < buntingFlags.length; i += 1) {
      buntingFlags[i].mesh.rotation.z = Math.sin(timeSec * 2.4 + buntingFlags[i].phase) * 0.14;
    }
    for (let i = 0; i < pinwheelHubs.length; i += 1) {
      pinwheelHubs[i].rotation.z = timeSec * (i === 0 ? 2.6 : -2.6);
    }

    // Animate playground swings, seesaw & merry-go-round
    const swingAmp = timeSec < swingBoostUntil ? 0.62 : 0.3;
    swingPivots[0].rotation.x = Math.sin(timeSec * 2.15) * swingAmp;
    swingPivots[1].rotation.x = Math.sin(timeSec * 2.15 + Math.PI * 0.65) * swingAmp;

    const seesawAmp = timeSec < seesawBoostUntil ? 0.32 : 0.18;
    seesawPivot.rotation.z = Math.sin(timeSec * 1.75) * seesawAmp;

    const dt = Math.max(0, Math.min(0.1, timeSec - lastCarouselTime));
    lastCarouselTime = timeSec;
    carouselAngle += dt * (timeSec < carouselBoostUntil ? 2.8 : 0.85);
    carouselSpin.rotation.y = carouselAngle;

    // Bouncy toy balls
    for (let i = 0; i < ballStates.length; i += 1) {
      const b = ballStates[i];
      const boosted = timeSec < b.bounceUntil;
      const hop = boosted
        ? Math.abs(Math.sin(timeSec * 5.8 + b.phase)) * 0.72
        : Math.abs(Math.sin(timeSec * 1.8 + b.phase)) * 0.08;
      b.mesh.position.y = b.baseY + hop;
      b.mesh.rotation.y = timeSec * (boosted ? 2.4 : 0.45);
    }

    // Floating balloons & drifting clouds & rising bubbles
    for (let i = 0; i < balloons.length; i += 1) {
      const bl = balloons[i];
      bl.group.position.y = bl.baseY + Math.sin(timeSec * 1.45 + bl.phase) * 0.18;
      bl.group.position.x = bl.baseX + Math.sin(timeSec * 0.9 + bl.phase) * 0.08;
      bl.group.rotation.z = Math.sin(timeSec * 1.15 + bl.phase) * 0.07;
    }
    for (let i = 0; i < cloudGroups.length; i += 1) {
      const cl = cloudGroups[i];
      cl.group.position.x = cl.baseX + Math.sin(timeSec * cl.speed * 0.4 + cl.phase) * cl.range;
    }
    for (let i = 0; i < bubbles.length; i += 1) {
      const bb = bubbles[i];
      const y = ((timeSec * bb.speed + bb.phase) % bb.maxH) + 0.35;
      bb.mesh.position.set(
        bb.baseX + Math.sin(timeSec * 1.1 + bb.phase) * 0.28,
        y,
        bb.baseZ + Math.cos(timeSec * 0.85 + bb.phase) * 0.22
      );
    }
  };

  // Frame 0 initial pose (shows letter «ក» already popped up clearly in preview thumbnails!)
  update(0.95);

  const dispose = (): void => {
    // All geometries, materials & textures are registered and disposed by Story3DStageSet
  };

  return { update, interactAtWorldPoint, dispose };
}
