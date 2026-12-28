import * as THREE from "three";
import { createFlowingWaterTexture, createWoodPlankTexture } from "./buildStory3DKhmerProps";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";
import {
  buildPlaygroundWildlifeStage,
  type PlaygroundWildlifeStageController,
} from "./buildStory3DPlaygroundWildlifeStage";
import { KHMER_ALPHABET_33 } from "./buildStory3DKhmerAlphabetStage";
import { KHMER_ALPHABET_WORDS_33 } from "./buildStory3DKhmerAlphabetPopupStage";

export interface KhmerPondPopupConfig {
  idPrefix: string;
  itemCount: number;
  paintCard: (ctx: CanvasRenderingContext2D, size: number, index: number) => void;
  getHitInfo: (index: number) => { labelKm: string; actionKm: string };
  frameAccentInts?: readonly number[];
  cradleRingColor?: number;
  progressDotCount?: number;
}

export interface KhmerPondPopupStageController {
  update: (timeSec: number) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

const KHMER_DIGITS = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"] as const;

function toKhmerNum(n: number): string {
  return String(n).replace(/\d/g, (d) => KHMER_DIGITS[Number(d)] || d);
}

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

export const KHMER_POND_CENTER_X = 0;
export const KHMER_POND_CENTER_Z = 4.65;
export const KHMER_POND_RX = 1.98;
export const KHMER_POND_RZ = 1.02;
export const KHMER_SALA_X = 0;
export const KHMER_SALA_Z = -9.95;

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

/** Paint a single crisp 512x512 Khmer consonant flashcard for the pop-up showcase */
function paintPopupCard(
  ctx: CanvasRenderingContext2D,
  size: number,
  letterIndex: number
): void {
  const letter = KHMER_ALPHABET_33[letterIndex] ?? "ក";
  const word = KHMER_ALPHABET_WORDS_33[letterIndex] ?? "";
  const accentHex = RAINBOW_HEX[letterIndex % RAINBOW_HEX.length];
  const secondaryHex = RAINBOW_HEX[(letterIndex + 2) % RAINBOW_HEX.length];

  ctx.clearRect(0, 0, size, size);

  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, "#fffef8");
  bg.addColorStop(0.7, "#fef9e7");
  bg.addColorStop(1, "#fdecc8");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle radial sunburst rays
  ctx.save();
  ctx.translate(size * 0.5, size * 0.44);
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

  // Rainbow outer border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 30;
  ctx.strokeRect(15, 15, size - 30, size - 30);

  // Inner white trim line
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 7;
  drawRoundedRectPath(ctx, 36, 36, size - 72, size - 72, 22);
  ctx.stroke();

  // Top-left Khmer index pill
  ctx.fillStyle = accentHex;
  drawRoundedRectPath(ctx, 52, 48, 128, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 24px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${toKhmerNum(letterIndex + 1)} / ${toKhmerNum(33)}`, 116, 73);

  // Top-right golden star badge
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

  // Giant Khmer consonant glyph
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '700 250px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", "Hanuman", sans-serif';

  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.22;
  ctx.fillText(letter, size * 0.5 + 8, size * 0.44 + 10);

  ctx.globalAlpha = 1;
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.strokeText(letter, size * 0.5, size * 0.44);

  ctx.fillStyle = "#0f172a";
  ctx.fillText(letter, size * 0.5, size * 0.44);

  // Bottom Khmer word banner
  ctx.fillStyle = accentHex;
  drawRoundedRectPath(ctx, 64, size - 118, size - 128, 66, 33);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = '700 36px "Kantumruy Pro", "Noto Sans Khmer", "Khmer OS Battambang", sans-serif';
  ctx.fillText(`${letter} — ${word}`, size * 0.5, size - 83);
}

interface PondKoiEntry {
  root: THREE.Group;
  tailPivot: THREE.Object3D;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  angleOffset: number;
  speed: number;
  orbitRx: number;
  orbitRz: number;
  leapInterval: number;
  leapPhase: number;
  forcedLeapStart: number;
}

interface SparkleParticle {
  mesh: THREE.Mesh;
  dirX: number;
  dirY: number;
  dirZ: number;
  speed: number;
  spinSpeed: number;
}

/**
 * Brand-new 3D Stage: «សួនកុមារ & ស្រះខ្មែរ (លោតម្តង១)»
 *
 * Combines the FULL animated Kids Playground & Wildlife River Sanctuary
 * (giant surrounding trees, sandstone grid courtyard, riverbank grass/reeds,
 * flowing meandering river, wooden bridge, timber pier, rideable wooden boat,
 * 12 jumping river fish, rainbow arch, swings, slide, seesaw, carousel, benches,
 * bouncy balls, soaring birds, butterflies, fireflies, falling leaves & ALL 16 wildlife species)
 * WITH:
 *   1. Foreground carved sandstone **Khmer Lotus Pond («ស្រះខ្មែរ»)** featuring
 *      scrolling flowing water, blooming lotuses, golden lantern Naga corner posts,
 *      5 swimming/leaping colorful koi fish with splash rings, and a bobbing **rideable duck boat**.
 *   2. Background royal **Golden Khmer Sala Pavilion («សាលាស្រះខ្មែរ»)** anchoring the
 *      northern end of the arched wooden bridge with swaying warm lanterns.
 *   3. Elevated **«លោតម្តង១» One-By-One Pop-Up Khmer Card Showcase** perched cleanly
 *      above the rainbow archway (archway floor stays 100% open & walkable!) popping up
 *      one giant consonant + Khmer word card at a time with elastic overshoot, golden halo,
 *      shockwave ring, 14 bursting star sparkles, and a 33-dot rainbow progress arc.
 */
export function buildKhmerPondPopupPlaygroundStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers,
  popupConfig?: KhmerPondPopupConfig
): KhmerPondPopupStageController {
  // Reuse the complete animated playground + river courtyard + giant trees + reeds + 16 wildlife + fish + boat + bridge
  const baseCtrl: PlaygroundWildlifeStageController = buildPlaygroundWildlifeStage(group, helpers);
  const { trackGeo, trackMat, trackTex } = helpers;
  const registerTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);

  const idPrefix = popupConfig?.idPrefix ?? "kpp";
  const itemCount = popupConfig?.itemCount ?? KHMER_ALPHABET_33.length;
  const dotCount = Math.max(1, Math.min(itemCount, popupConfig?.progressDotCount ?? itemCount));
  const accentInts = popupConfig?.frameAccentInts ?? RAINBOW_INT;
  const paintActiveCard =
    popupConfig?.paintCard ??
    ((ctx: CanvasRenderingContext2D, size: number, idx: number) => paintPopupCard(ctx, size, idx));
  const getHitInfo =
    popupConfig?.getHitInfo ??
    ((idx: number) => ({
      labelKm: `អក្សរ «${KHMER_ALPHABET_33[idx] ?? "ក"}»`,
      actionKm: `${KHMER_ALPHABET_WORDS_33[idx] ?? ""} (${toKhmerNum(idx + 1)}/${toKhmerNum(itemCount)})`,
    }));

  // PBR Material Palette (distinct roughness/metalness contrast per threejs standards)
  const matSandstone = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6c3a5, roughness: 0.88, metalness: 0.02 }));
  const matMossStone = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c8e6c, roughness: 0.92, metalness: 0.0 }));
  const matTerracotta = trackMat(new THREE.MeshStandardMaterial({ color: 0xb94a2d, roughness: 0.72, metalness: 0.04 }));
  const matLacquerRed = trackMat(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.36, metalness: 0.14 }));
  const matGold = trackMat(new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.28,
    roughness: 0.22,
    metalness: 0.88,
  }));
  const matLanternGlow = trackMat(new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.9,
    roughness: 0.3,
    metalness: 0.0,
  }));
  const matWoodWarm = trackMat(new THREE.MeshStandardMaterial({
    map: registerTex(createWoodPlankTexture("#9e6b3f", "#6a4122")),
    roughness: 0.78,
    metalness: 0.02,
  }));
  const matLotusPad = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78, metalness: 0.02 }));
  const matLotusPink = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45, metalness: 0.02 }));
  const matLotusWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xfff7ed, roughness: 0.42, metalness: 0.02 }));
  const matDuckWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.35, metalness: 0.05 }));
  const matOrange = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.38, metalness: 0.06 }));
  const matWhiteTrim = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.08 }));

  const pondWaterTex = registerTex(createFlowingWaterTexture("#0e7490", "#38bdf8", "#e0f2fe"));
  pondWaterTex.repeat.set(3, 2);
  pondWaterTex.wrapS = THREE.RepeatWrapping;
  pondWaterTex.wrapT = THREE.RepeatWrapping;
  const matPondWater = trackMat(new THREE.MeshStandardMaterial({
    map: pondWaterTex,
    color: 0x38bdf8,
    roughness: 0.14,
    metalness: 0.25,
    transparent: true,
    opacity: 0.9,
  }));

  const rainbowMats = RAINBOW_INT.map((hex) =>
    trackMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.3, metalness: 0.12 }))
  );

  // ---------------------------------------------------------------------------
  // 1. FOREGROUND CARVED KHMER LOTUS POND («ស្រះខ្មែរ»)
  // ---------------------------------------------------------------------------
  const pondGroup = new THREE.Group();
  pondGroup.position.set(KHMER_POND_CENTER_X, 0, KHMER_POND_CENTER_Z);

  // Outer carved sandstone coping border (offset +0.02 to avoid z-fighting)
  const rimOuter = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.0, 1.08, 0.16, 36)),
    matSandstone
  );
  rimOuter.position.y = 0.08;
  rimOuter.scale.set(KHMER_POND_RX + 0.18, 1, KHMER_POND_RZ + 0.18);
  rimOuter.receiveShadow = true;
  rimOuter.castShadow = true;
  pondGroup.add(rimOuter);

  // Dark mossy inner bed so water reads with authentic depth
  const bedMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.0, 32)),
    matMossStone
  );
  bedMesh.rotation.x = -Math.PI / 2;
  bedMesh.position.y = 0.025;
  bedMesh.scale.set(KHMER_POND_RX - 0.04, KHMER_POND_RZ - 0.04, 1);
  pondGroup.add(bedMesh);

  // Animated scrolling flowing Khmer pond water surface
  const pondWaterMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.0, 32)),
    matPondWater
  );
  pondWaterMesh.rotation.x = -Math.PI / 2;
  pondWaterMesh.position.y = 0.162;
  pondWaterMesh.scale.set(KHMER_POND_RX, KHMER_POND_RZ, 1);
  pondWaterMesh.receiveShadow = true;
  pondGroup.add(pondWaterMesh);

  // 4 Carved Khmer Naga-style lotus lantern corner bollards around the pond rim
  const lanternBulbs: THREE.Mesh[] = [];
  const bollardBaseGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.34, 0.24));
  const bollardCapGeo = trackGeo(new THREE.ConeGeometry(0.18, 0.18, 4));
  const bulbGeo = trackGeo(new THREE.SphereGeometry(0.085, 10, 8));
  for (const [bx, bz] of [
    [-KHMER_POND_RX * 0.88, -KHMER_POND_RZ * 0.65],
    [KHMER_POND_RX * 0.88, -KHMER_POND_RZ * 0.65],
    [-KHMER_POND_RX * 0.82, KHMER_POND_RZ * 0.72],
    [KHMER_POND_RX * 0.82, KHMER_POND_RZ * 0.72],
  ] as const) {
    const bp = new THREE.Group();
    bp.position.set(bx, 0, bz);
    const stem = new THREE.Mesh(bollardBaseGeo, matSandstone);
    stem.position.y = 0.17;
    stem.castShadow = true;
    const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.06, 8)), matGold);
    collar.position.y = 0.36;
    const bulb = new THREE.Mesh(bulbGeo, matLanternGlow);
    bulb.position.y = 0.45;
    lanternBulbs.push(bulb);
    const cap = new THREE.Mesh(bollardCapGeo, matTerracotta);
    cap.rotation.y = Math.PI / 4;
    cap.position.y = 0.59;
    bp.add(stem, collar, bulb, cap);
    pondGroup.add(bp);
  }

  // Floating blooming pink & white Khmer lotuses drifting lazily
  const pondLotuses: Array<{ group: THREE.Group; baseY: number; phase: number }> = [];
  const padGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.015, 14, 1, false, 0, Math.PI * 1.88));
  const petalGeo = trackGeo(new THREE.ConeGeometry(0.055, 0.12, 5));
  const lotusSpots = [
    [-1.25, -0.25, true],
    [-0.95, 0.42, false],
    [1.18, 0.32, true],
    [1.35, -0.35, false],
    [0.62, -0.58, true],
  ] as const;
  for (let i = 0; i < lotusSpots.length; i += 1) {
    const [lx, lz, isPink] = lotusSpots[i];
    const lg = new THREE.Group();
    lg.position.set(lx, 0.17, lz);
    const pad = new THREE.Mesh(padGeo, matLotusPad);
    pad.rotation.y = i * 1.3;
    lg.add(pad);
    const pMat = isPink ? matLotusPink : matLotusWhite;
    for (let p = 0; p < 6; p += 1) {
      const ang = (p / 6) * Math.PI * 2;
      const pet = new THREE.Mesh(petalGeo, pMat);
      pet.position.set(Math.cos(ang) * 0.055, 0.055, Math.sin(ang) * 0.055);
      pet.rotation.z = -Math.cos(ang) * 0.45;
      pet.rotation.x = Math.sin(ang) * 0.45;
      lg.add(pet);
    }
    const core = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.036, 8, 6)), matGold);
    core.position.y = 0.055;
    lg.add(core);
    pondGroup.add(lg);
    pondLotuses.push({ group: lg, baseY: 0.17, phase: i * 1.25 });
  }

  // 5 Swimming & Leaping colorful Koi Fish in the Khmer pond with splash rings
  const koiColors = [0xf97316, 0xef4444, 0xfacc15, 0xf43f5e, 0x38bdf8];
  const pondKoi: PondKoiEntry[] = [];
  const koiBodyGeo = trackGeo(new THREE.SphereGeometry(0.085, 10, 8));
  const koiTailGeo = trackGeo(new THREE.ConeGeometry(0.06, 0.14, 4));
  const splashGeo = trackGeo(new THREE.RingGeometry(0.06, 0.13, 18));
  for (let i = 0; i < koiColors.length; i += 1) {
    const fMat = trackMat(new THREE.MeshStandardMaterial({ color: koiColors[i], roughness: 0.25, metalness: 0.12 }));
    const root = new THREE.Group();
    const body = new THREE.Mesh(koiBodyGeo, fMat);
    body.scale.set(0.65, 0.72, 1.55);
    root.add(body);
    const tailPivot = new THREE.Group();
    tailPivot.position.z = -0.13;
    const tail = new THREE.Mesh(koiTailGeo, fMat);
    tail.rotation.x = -Math.PI / 2;
    tail.scale.set(0.35, 1, 1);
    tailPivot.add(tail);
    root.add(tailPivot);
    pondGroup.add(root);

    const ringMat = trackMat(new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }));
    const ring = new THREE.Mesh(splashGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.168;
    pondGroup.add(ring);

    pondKoi.push({
      root,
      tailPivot,
      ring,
      ringMat,
      angleOffset: (i / koiColors.length) * Math.PI * 2,
      speed: 0.55 + (i % 3) * 0.14,
      orbitRx: 0.85 + (i % 2) * 0.45,
      orbitRz: 0.42 + (i % 3) * 0.14,
      leapInterval: 3.4 + i * 0.65,
      leapPhase: i * 1.1,
      forcedLeapStart: -10,
    });
  }

  // Rideable Miniature Carved Golden Duck Boat («ទូកទាស្រះខ្មែរ») gently bobbing on the pond
  const duckBoat = new THREE.Group();
  duckBoat.position.set(0, 0.2, 0.08);
  const hull = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.36, 0.22, 16)), matDuckWhite);
  hull.scale.set(1.25, 1, 0.88);
  hull.position.y = 0.05;
  hull.castShadow = true;
  const seatPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.07, 0.4)), matWoodWarm);
  seatPad.position.set(-0.04, 0.15, 0);
  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.095, 0.42, 8)), matDuckWhite);
  neck.position.set(0.46, 0.28, 0);
  neck.rotation.z = -0.25;
  const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.115, 10, 8)), matDuckWhite);
  head.position.set(0.52, 0.5, 0);
  const beak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.055, 0.16, 6)), matOrange);
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.66, 0.48, 0);
  const goldTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.45, 0.025, 6, 20)), matGold);
  goldTrim.rotation.x = Math.PI / 2;
  goldTrim.scale.set(1.26, 0.88, 1);
  goldTrim.position.y = 0.14;
  duckBoat.add(hull, seatPad, neck, head, beak, goldTrim);
  pondGroup.add(duckBoat);

  // Ripples expanding beneath duck boat when tapped
  let duckBoostUntil = -1;
  const pondTapRingMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  }));
  const pondTapRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.32, 0.44, 24)), pondTapRingMat);
  pondTapRing.rotation.x = -Math.PI / 2;
  pondTapRing.position.set(0, 0.172, 0);
  pondGroup.add(pondTapRing);

  group.add(pondGroup);

  // ---------------------------------------------------------------------------
  // 2. ROYAL GOLDEN KHMER POND SALA PAVILION («សាលាស្រះខ្មែរ») at North End of Bridge
  // ---------------------------------------------------------------------------
  const salaGroup = new THREE.Group();
  salaGroup.position.set(KHMER_SALA_X, 0, KHMER_SALA_Z);

  const salaPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.34, 2.2)), matSandstone);
  salaPlinth.position.y = 0.17;
  salaPlinth.castShadow = true;
  salaPlinth.receiveShadow = true;
  salaGroup.add(salaPlinth);

  const salaFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.42, 0.06, 2.02)), matWoodWarm);
  salaFloor.position.y = 0.36;
  salaFloor.receiveShadow = true;
  salaGroup.add(salaFloor);

  // 4 Lacquered crimson & gold Khmer pavilion columns
  const colGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.095, 2.1, 10));
  const colBaseGeo = trackGeo(new THREE.CylinderGeometry(0.13, 0.14, 0.12, 10));
  for (const [cx, cz] of [[-0.95, -0.78], [0.95, -0.78], [-0.95, 0.78], [0.95, 0.78]] as const) {
    const cBase = new THREE.Mesh(colBaseGeo, matGold);
    cBase.position.set(cx, 0.42, cz);
    const col = new THREE.Mesh(colGeo, matLacquerRed);
    col.position.set(cx, 1.48, cz);
    col.castShadow = true;
    const cCap = new THREE.Mesh(colBaseGeo, matGold);
    cCap.position.set(cx, 2.5, cz);
    salaGroup.add(cBase, col, cCap);
  }

  // Tiered Khmer terracotta roof with gilded peak spire
  const roofLower = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.25, 0.92, 4)), matTerracotta);
  roofLower.rotation.y = Math.PI / 4;
  roofLower.scale.set(1.06, 1, 0.94);
  roofLower.position.y = 2.95;
  roofLower.castShadow = true;
  const roofUpper = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.38, 0.78, 4)), matTerracotta);
  roofUpper.rotation.y = Math.PI / 4;
  roofUpper.scale.set(1.06, 1, 0.94);
  roofUpper.position.y = 3.56;
  roofUpper.castShadow = true;
  const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.12, 0.65, 8)), matGold);
  spire.position.y = 4.18;
  salaGroup.add(roofLower, roofUpper, spire);

  // Swaying golden Sala lanterns hanging from the eaves
  const salaLanternPivots: THREE.Group[] = [];
  for (const [lx, lz] of [[-0.95, 0.92], [0.95, 0.92]] as const) {
    const pv = new THREE.Group();
    pv.position.set(lx, 2.48, lz);
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 4)), matGold);
    cord.position.y = -0.17;
    const lBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.12, 10, 8)), matLanternGlow);
    lBody.position.y = -0.38;
    pv.add(cord, lBody);
    salaGroup.add(pv);
    salaLanternPivots.push(pv);
  }
  let salaWaveUntil = -1;
  group.add(salaGroup);

  // ---------------------------------------------------------------------------
  // 3. ELEVATED «លោតម្តង១» ONE-AT-A-TIME POP-UP KHMER ALPHABET SHOWCASE
  //    Mounted cleanly above the rainbow archway (z = -4.05, floor stays open!)
  // ---------------------------------------------------------------------------
  const showcaseZ = -4.05;
  const showcaseBaseY = 2.68;

  // Golden/custom lotus cradle resting atop the rainbow arch crown
  const cradleGroup = new THREE.Group();
  cradleGroup.position.set(0, showcaseBaseY, showcaseZ);
  const cradleRingMat =
    popupConfig?.cradleRingColor !== undefined
      ? trackMat(new THREE.MeshStandardMaterial({
          color: popupConfig.cradleRingColor,
          emissive: popupConfig.cradleRingColor,
          emissiveIntensity: 0.24,
          roughness: 0.22,
          metalness: 0.84,
        }))
      : matGold;
  const cradleRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.92, 0.07, 10, 28)), cradleRingMat);
  cradleRing.rotation.x = Math.PI / 2;
  const cradlePad = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.88, 0.72, 0.14, 24)),
    matWhiteTrim
  );
  cradlePad.position.y = -0.05;
  cradleGroup.add(cradleRing, cradlePad);

  // Curved rainbow progress arc on the front of the cradle (scales cleanly for 23/33/99 cards)
  const dotGeo = trackGeo(new THREE.SphereGeometry(0.036, 8, 8));
  const dotMats = Array.from({ length: dotCount }, (_, i) =>
    trackMat(new THREE.MeshStandardMaterial({
      color: accentInts[i % accentInts.length],
      emissive: accentInts[i % accentInts.length],
      emissiveIntensity: 0,
      roughness: 0.35,
      metalness: 0.15,
    }))
  );
  const progressDots: THREE.Mesh[] = [];
  for (let i = 0; i < dotCount; i += 1) {
    const t = dotCount > 1 ? i / (dotCount - 1) : 0.5;
    const ang = (t - 0.5) * Math.PI * 0.92;
    const dot = new THREE.Mesh(dotGeo, dotMats[i]);
    dot.position.set(Math.sin(ang) * 0.96, 0.02, Math.cos(ang) * 0.96);
    cradleGroup.add(dot);
    progressDots.push(dot);
  }
  group.add(cradleGroup);

  // SINGLE DYNAMIC 512x512 POP-UP KHMER CARD
  const cardCanvas = document.createElement("canvas");
  cardCanvas.width = 512;
  cardCanvas.height = 512;
  const cardCtx = cardCanvas.getContext("2d");
  if (cardCtx) paintActiveCard(cardCtx, 512, 0);
  const cardTex = registerTex(new THREE.CanvasTexture(cardCanvas));
  cardTex.colorSpace = THREE.SRGBColorSpace;
  cardTex.anisotropy = 4;

  const heroGroup = new THREE.Group();
  heroGroup.position.set(0, showcaseBaseY + 1.15, showcaseZ + 0.05);

  const heroFrameGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedRectShape(1.52, 1.52, 0.2), {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 2,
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
  heroGroup.add(heroFrameMesh);

  const heroFaceGeo = trackGeo(new THREE.PlaneGeometry(1.32, 1.32));
  const heroFaceMat = trackMat(new THREE.MeshStandardMaterial({
    map: cardTex,
    roughness: 0.52,
    metalness: 0.02,
    emissive: 0xffffff,
    emissiveMap: cardTex,
    emissiveIntensity: 0.14,
  }));
  const heroFront = new THREE.Mesh(heroFaceGeo, heroFaceMat);
  heroFront.position.z = 0.138;
  const heroBack = new THREE.Mesh(heroFaceGeo, heroFaceMat);
  heroBack.position.z = -0.138;
  heroBack.rotation.y = Math.PI;
  const crownStar = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.14, 0)), matGold);
  crownStar.position.y = 0.98;
  heroGroup.add(heroFront, heroBack, crownStar);
  group.add(heroGroup);

  const haloMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    depthWrite: false,
  }));
  const haloRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.95, 1.15, 32)), haloMat);
  haloRing.position.set(0, showcaseBaseY + 1.15, showcaseZ - 0.16);
  group.add(haloRing);

  const shockMat = trackMat(new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
    depthWrite: false,
  }));
  const shockRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.75, 0.98, 28)), shockMat);
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.set(0, showcaseBaseY + 0.05, showcaseZ);
  group.add(shockRing);

  const sparkleGeo = trackGeo(new THREE.OctahedronGeometry(0.088, 0));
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
      dirY: Math.sin(ang) * 0.88 + 0.2,
      dirZ: (i % 2 === 0 ? 1 : -1) * 0.3,
      speed: 1.05 + (i % 3) * 0.25,
      spinSpeed: 3.4 + (i % 4) * 0.9,
    });
  }

  let currentPaintedIdx = 0;
  let forcedIdx = -1;
  let forcedStartSec = -10;
  let forcedUntilSec = -10;

  const ensureLetterPainted = (idx: number): void => {
    if (idx === currentPaintedIdx) return;
    currentPaintedIdx = idx;
    if (cardCtx) {
      paintActiveCard(cardCtx, 512, idx);
      cardTex.needsUpdate = true;
    }
    heroFrameMat.color.setHex(accentInts[idx % accentInts.length]);
  };

  const elasticPopIn = (t: number): number => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const c4 = (2 * Math.PI) / 3.0;
    return Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * c4) + 1;
  };

  // ---------------------------------------------------------------------------
  // 4. INTERACTION HANDLER (every single object responds to touch/play/ride!)
  // ---------------------------------------------------------------------------
  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    // 1. Tap foreground Khmer Lotus Pond / Duck Boat / Koi fish
    const nx = (worldX - KHMER_POND_CENTER_X) / (KHMER_POND_RX + 0.25);
    const nz = (worldZ - KHMER_POND_CENTER_Z) / (KHMER_POND_RZ + 0.25);
    if (nx * nx + nz * nz <= 1.0) {
      if (Math.hypot(worldX - KHMER_POND_CENTER_X, worldZ - (KHMER_POND_CENTER_Z + 0.08)) <= 0.78) {
        duckBoostUntil = timeSec + 3.0;
        return {
          id: "kpp_duck_boat",
          labelKm: "ទូកទាស្រះខ្មែរ",
          actionKm: "អណ្តែតជិះលេងលើស្រះខ្មែរ!",
          kind: "boat",
          x: KHMER_POND_CENTER_X,
          z: KHMER_POND_CENTER_Z + 0.08,
        };
      }
      // Make nearest koi leap out of the Khmer pond with a splash
      const koi = pondKoi[Math.floor(Math.abs(worldX * 7 + worldZ * 13)) % pondKoi.length];
      koi.forcedLeapStart = timeSec;
      return {
        id: "kpp_pond_koi",
        labelKm: "ត្រីខយស្រះខ្មែរ",
        actionKm: "ត្រីលោតឡើងលេងទឹកស្រះខ្មែរ!",
        kind: "fish",
        x: worldX,
        z: worldZ,
      };
    }

    // 2. Tap Golden Khmer Sala Pavilion
    if (Math.hypot(worldX - KHMER_SALA_X, worldZ - KHMER_SALA_Z) <= 1.85) {
      salaWaveUntil = timeSec + 3.0;
      return {
        id: "kpp_sala",
        labelKm: "សាលាស្រះខ្មែរ",
        actionKm: "គោមមាសយោលបំភ្លឺសាលាស្រះ!",
        kind: "bridge",
        x: KHMER_SALA_X,
        z: KHMER_SALA_Z,
      };
    }

    // 3. Tap archway / elevated pop-up zone (skip direct taps on front balls)
    const nearLeftBall = Math.hypot(worldX + 2.85, worldZ + 2.95) <= 0.48;
    const nearRightBall = Math.hypot(worldX - 2.85, worldZ + 2.95) <= 0.48;
    if (!nearLeftBall && !nearRightBall && Math.hypot(worldX, worldZ - showcaseZ) <= 1.55) {
      const nextIdx = (currentPaintedIdx + 1) % itemCount;
      forcedIdx = nextIdx;
      forcedStartSec = timeSec;
      forcedUntilSec = timeSec + FORCED_POP_SEC;
      ensureLetterPainted(forcedIdx);
      const info = getHitInfo(forcedIdx);
      return {
        id: `${idPrefix}_card_${forcedIdx}`,
        labelKm: info.labelKm,
        actionKm: info.actionKm,
        kind: "wildlife",
        x: 0,
        z: showcaseZ,
      };
    }

    // 4. Delegate to full playground + wildlife river sanctuary interactables
    return baseCtrl.interactAtWorldPoint(worldX, worldZ, timeSec);
  };

  // ---------------------------------------------------------------------------
  // 5. ANIMATION LOOP
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    baseCtrl.update(timeSec);

    // Scroll Khmer pond flowing ripples continuously
    pondWaterTex.offset.x = (timeSec * 0.08) % 1;
    pondWaterTex.offset.y = Math.sin(timeSec * 0.25) * 0.06;

    // Gentle lotus float & rotation
    for (let i = 0; i < pondLotuses.length; i += 1) {
      const l = pondLotuses[i];
      l.group.position.y = l.baseY + Math.sin(timeSec * 1.65 + l.phase) * 0.015;
      l.group.rotation.y = timeSec * 0.12 + l.phase;
    }

    // Swimming & leaping koi fish in the Khmer pond
    for (let i = 0; i < pondKoi.length; i += 1) {
      const k = pondKoi[i];
      const ang = timeSec * k.speed + k.angleOffset;
      const fx = Math.cos(ang) * k.orbitRx;
      const fz = Math.sin(ang) * k.orbitRz;
      const nextAng = ang + 0.08;
      const yaw = Math.atan2(Math.cos(nextAng) * k.orbitRx - fx, Math.sin(nextAng) * k.orbitRz - fz);

      const sinceForced = timeSec - k.forcedLeapStart;
      let leapArc = 0;
      let splashU = -1;
      if (sinceForced >= 0 && sinceForced < 0.85) {
        const u = sinceForced / 0.85;
        leapArc = Math.sin(u * Math.PI) * 0.58;
        splashU = u;
      } else {
        const cycle = (timeSec + k.leapPhase) % k.leapInterval;
        if (cycle < 0.72) {
          const u = cycle / 0.72;
          leapArc = Math.sin(u * Math.PI) * 0.4;
          splashU = u;
        }
      }
      k.root.position.set(fx, 0.135 + leapArc, fz);
      k.root.rotation.set(leapArc > 0.02 ? -Math.cos(Math.max(0, splashU) * Math.PI) * 0.45 : 0, yaw, 0);
      k.tailPivot.rotation.y = Math.sin(timeSec * 10 + i * 2) * 0.35;
      if (splashU >= 0 && splashU <= 1) {
        k.ring.position.set(fx, 0.168, fz);
        k.ring.scale.setScalar(0.5 + splashU * 2.2);
        k.ringMat.opacity = (1 - splashU) * 0.65;
      } else {
        k.ringMat.opacity = 0;
      }
    }

    // Bobbing rideable duck boat
    const duckRock = timeSec < duckBoostUntil ? 0.12 : 0.045;
    duckBoat.position.y = 0.2 + Math.sin(timeSec * 1.9) * (timeSec < duckBoostUntil ? 0.055 : 0.022);
    duckBoat.rotation.z = Math.sin(timeSec * 1.45) * duckRock;
    duckBoat.rotation.x = Math.cos(timeSec * 1.15) * duckRock * 0.7;
    if (timeSec < duckBoostUntil) {
      const p = ((timeSec * 1.4) % 1);
      pondTapRing.scale.setScalar(0.8 + p * 1.8);
      pondTapRingMat.opacity = (1 - p) * 0.7;
    } else {
      pondTapRingMat.opacity = 0;
    }

    // Subtle warm lantern shimmer & Sala lantern sway
    const lanternSway = timeSec < salaWaveUntil ? 0.22 : 0.085;
    for (let i = 0; i < salaLanternPivots.length; i += 1) {
      salaLanternPivots[i].rotation.z = Math.sin(timeSec * 2.0 + i * 1.4) * lanternSway;
    }

    // One-at-a-time pop-up Khmer card above the rainbow archway
    const isForced = timeSec < forcedUntilSec && forcedIdx >= 0;
    const activeIdx = isForced
      ? forcedIdx
      : Math.floor(Math.max(0, timeSec) / LETTER_CYCLE_SEC) % itemCount;
    const u = isForced
      ? Math.max(0, Math.min(1, (timeSec - forcedStartSec) / FORCED_POP_SEC))
      : (Math.max(0, timeSec) % LETTER_CYCLE_SEC) / LETTER_CYCLE_SEC;

    ensureLetterPainted(activeIdx);

    let scale = 1;
    let squashX = 1;
    let squashY = 1;
    let liftY = 1.15;
    let popBurst = 0;
    if (u < 0.24) {
      const p = u / 0.24;
      const e = elasticPopIn(p);
      scale = Math.max(0.02, e);
      liftY = 0.2 + e * 0.98;
      squashX = 1 + Math.sin(p * Math.PI * 2) * 0.14 * (1 - p);
      squashY = 1 - Math.sin(p * Math.PI * 2) * 0.14 * (1 - p);
      popBurst = p;
    } else if (u < 0.8) {
      const p = (u - 0.24) / 0.56;
      scale = 1 + Math.sin(p * Math.PI * 2) * 0.035;
      liftY = 1.18 + Math.sin(p * Math.PI * 2) * 0.11;
      popBurst = 1;
    } else {
      const p = (u - 0.8) / 0.2;
      const tuck = 1 - p * p;
      scale = Math.max(0.02, tuck);
      liftY = 0.2 + tuck * 0.98 + Math.sin(p * Math.PI) * 0.18;
      squashX = 1 + p * 0.14;
      squashY = 1 - p * 0.12;
    }

    const absY = showcaseBaseY + liftY;
    heroGroup.position.set(0, absY, showcaseZ + 0.08 + (1 - Math.abs(u - 0.5) * 2) * 0.12);
    heroGroup.scale.set(scale * squashX, scale * squashY, scale);
    heroGroup.rotation.set(
      Math.sin(u * Math.PI * 2) * 0.04,
      Math.sin(timeSec * 2.0) * 0.16,
      Math.sin(u * Math.PI * 3) * 0.05
    );
    crownStar.rotation.y = timeSec * 2.6;

    haloRing.position.set(0, absY, showcaseZ - 0.16);
    haloRing.scale.setScalar(0.55 + scale * 0.58);
    haloRing.rotation.z = timeSec * 0.95;
    haloMat.opacity = Math.max(0, Math.min(0.75, scale * 0.62));

    const shockPhase = Math.min(1, u / 0.34);
    shockRing.scale.setScalar(0.55 + shockPhase * 1.45);
    shockMat.opacity = u < 0.34 ? (1 - shockPhase) * 0.8 : 0;

    const spPhase = Math.min(1, u / 0.55);
    const spVis = u < 0.55 ? Math.sin(spPhase * Math.PI) : 0;
    for (let i = 0; i < sparkles.length; i += 1) {
      const sp = sparkles[i];
      sp.mesh.visible = spVis > 0.02;
      if (sp.mesh.visible) {
        const dist = spPhase * sp.speed;
        sp.mesh.position.set(
          sp.dirX * dist,
          absY + sp.dirY * dist,
          showcaseZ + 0.2 + sp.dirZ * dist
        );
        sp.mesh.scale.setScalar(spVis * (0.72 + popBurst * 0.35));
        sp.mesh.rotation.set(timeSec * sp.spinSpeed, timeSec * sp.spinSpeed * 0.7, 0);
      }
    }

    const activeDotIdx =
      itemCount > 1 ? Math.round((activeIdx / (itemCount - 1)) * (progressDots.length - 1)) : 0;
    for (let i = 0; i < progressDots.length; i += 1) {
      const isCur = i === activeDotIdx;
      const isPast = i < activeDotIdx;
      dotMats[i].emissiveIntensity = isCur ? 1.15 : isPast ? 0.32 : 0.0;
      progressDots[i].scale.setScalar(isCur ? 1.6 : isPast ? 1.05 : 0.82);
    }
  };

  update(0.95);

  const dispose = (): void => {
    baseCtrl.dispose();
  };

  return { update, interactAtWorldPoint, dispose };
}
