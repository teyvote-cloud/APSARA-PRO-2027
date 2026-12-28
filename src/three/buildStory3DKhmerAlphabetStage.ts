import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";
import {
  buildPlaygroundWildlifeStage,
  type PlaygroundWildlifeStageController,
} from "./buildStory3DPlaygroundWildlifeStage";

export interface KhmerAlphabetStageController {
  update: (timeSec: number) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

/** Canonical 33 Khmer consonants from ក to អ */
export const KHMER_ALPHABET_33: readonly string[] = [
  "ក", "ខ", "គ", "ឃ", "ង",
  "ច", "ឆ", "ជ", "ឈ", "ញ",
  "ដ", "ឋ", "ឌ", "ឍ", "ណ",
  "ត", "ថ", "ទ", "ធ", "ន",
  "ប", "ផ", "ព", "ភ", "ម",
  "យ", "រ", "ល", "វ", "ស",
  "ហ", "ឡ", "អ",
] as const;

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

function createKhmerLetterCardTexture(
  letter: string,
  indexOneBased: number,
  borderColor: string
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Bright cheerful cream-ivory background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, "#fffdf7");
    bg.addColorStop(1, "#fef3c7");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Colorful rounded border frame
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 22;
    ctx.strokeRect(11, 11, size - 22, size - 22);

    // Crisp inner hairline accent
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, size - 48, size - 48);

    // Subtle corner accent dots
    ctx.fillStyle = borderColor;
    for (const [cx, cy] of [
      [38, 38],
      [size - 38, 38],
      [38, size - 38],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Small Khmer index badge bottom-right (១..៣៣)
    ctx.fillStyle = borderColor;
    ctx.beginPath();
    ctx.arc(size - 44, size - 44, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 20px "Noto Sans Khmer", "Khmer OS Battambang", "Battambang", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(toKhmerNum(indexOneBased), size - 44, size - 42);

    // Bold high-contrast Khmer consonant centered cleanly
    ctx.fillStyle = "#0f172a";
    ctx.font = 'bold 148px "Noto Sans Khmer", "Khmer OS Battambang", "Battambang", "Hanuman", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter, size * 0.5, size * 0.52);

    // Colored crisp shadow pass below glyph for playful depth
    ctx.fillStyle = borderColor;
    ctx.globalAlpha = 0.16;
    ctx.fillText(letter, size * 0.5 + 4, size * 0.52 + 6);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#1e293b";
    ctx.fillText(letter, size * 0.5, size * 0.52);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

interface AlphabetBlockEntry {
  index: number;
  letter: string;
  group: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
}

interface SparkleParticle {
  mesh: THREE.Mesh;
  dirX: number;
  dirY: number;
  dirZ: number;
  speed: number;
  spinSpeed: number;
}

const STEP_DURATION_SEC = 1.2;
const FORCED_JUMP_SEC = 2.0;

/**
 * New 3D Stage: «សួនកុមារ & អក្សរ ក-អ លោតលេងម្តង១អក្សរៗ រួមមាន សត្វព្រៃ»
 *
 * Reuses the complete animated Kids Playground & Wildlife River Courtyard stage
 * and adds a grounded rainbow festival sky-ribbon holding all 33 Khmer consonants
 * (ក through អ) in 3 clean, clearly legible rows above the courtyard backdrop.
 * One letter leaps high forward at a time with juicy squash-and-stretch,
 * a glowing golden halo ring, and bursting star sparkles. Tapping any letter
 * zone makes that letter jump immediately and reports its Khmer name.
 */
export function buildKhmerAlphabetPlaygroundStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerAlphabetStageController {
  // Reuse full playground (arch, swings, slide, seesaw, carousel, benches, balls)
  // + river courtyard, giant trees, sugar palms, grass/reeds, lotuses, bridge, pier, boat, fish & all wildlife
  const baseCtrl: PlaygroundWildlifeStageController = buildPlaygroundWildlifeStage(group, helpers);
  const { trackGeo, trackMat, trackTex } = helpers;
  const registerTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);

  // PBR materials for masts, cables, metallic eyelets, sparkles & golden halo
  const matConcrete = trackMat(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9, metalness: 0.02 }));
  const matMastWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.36, metalness: 0.14 }));
  const matGold = trackMat(new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.28,
    roughness: 0.24,
    metalness: 0.85,
  }));
  const matHalo = trackMat(new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
  }));
  const matCable = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4, metalness: 0.65 }));

  const frameMats = RAINBOW_INT.map((hex) =>
    trackMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.3, metalness: 0.12 }))
  );

  // ---------------------------------------------------------------------------
  // 1. TWO GROUNDED CARNIVAL SUPPORT MASTS holding the 3 rainbow alphabet ribbons
  // ---------------------------------------------------------------------------
  const mastX = 4.68;
  const mastZ = -3.55;
  const mastHeight = 3.55;
  const mastFootGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.24, 10));
  const mastPoleGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.088, mastHeight, 10));
  const mastRingGeo = trackGeo(new THREE.TorusGeometry(0.092, 0.026, 8, 12));
  const mastFinialGeo = trackGeo(new THREE.SphereGeometry(0.14, 12, 10));

  for (const sx of [-mastX, mastX]) {
    const mast = new THREE.Group();
    mast.position.set(sx, 0, mastZ);

    const foot = new THREE.Mesh(mastFootGeo, matConcrete);
    foot.position.y = 0.12;
    foot.castShadow = true;
    foot.receiveShadow = true;

    const pole = new THREE.Mesh(mastPoleGeo, matMastWhite);
    pole.position.y = mastHeight * 0.5 + 0.16;
    pole.castShadow = true;

    mast.add(foot, pole);

    // Colorful barber-pole accent collars along the mast
    for (let r = 0; r < 5; r += 1) {
      const ring = new THREE.Mesh(mastRingGeo, frameMats[(r + (sx > 0 ? 3 : 0)) % frameMats.length]);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.65 + r * 0.62;
      mast.add(ring);
    }

    const finial = new THREE.Mesh(mastFinialGeo, matGold);
    finial.position.y = mastHeight + 0.2;
    mast.add(finial);

    group.add(mast);
  }

  // ---------------------------------------------------------------------------
  // 2. THREE CURVED RAINBOW RIBBON CABLES + ALL 33 KHMER CONSONANT BLOCKS (ក–អ)
  // ---------------------------------------------------------------------------
  const rowConfigs = [
    { startIdx: 0, count: 11, centerY: 3.36, dip: 0.36, z: -3.55, spanX: 4.15 }, // ក..ដ
    { startIdx: 11, count: 11, centerY: 2.58, dip: 0.34, z: -3.38, spanX: 4.2 }, // ឋ..ផ
    { startIdx: 22, count: 11, centerY: 1.82, dip: 0.3, z: -3.22, spanX: 4.2 },  // ព..អ
  ] as const;

  const plaqueShape = createRoundedRectShape(0.49, 0.49, 0.085);
  const plaqueGeo = trackGeo(
    new THREE.ExtrudeGeometry(plaqueShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    })
  );
  plaqueGeo.center();

  const cardPlaneGeo = trackGeo(new THREE.PlaneGeometry(0.42, 0.42));
  const eyeletGeo = trackGeo(new THREE.TorusGeometry(0.055, 0.016, 6, 12));
  const bulbGeo = trackGeo(new THREE.SphereGeometry(0.036, 8, 8));

  const blocks: AlphabetBlockEntry[] = [];

  for (let rowIdx = 0; rowIdx < rowConfigs.length; rowIdx += 1) {
    const cfg = rowConfigs[rowIdx];

    // Curved TubeGeometry ribbon connecting left mast to right mast for this row
    const curvePts: THREE.Vector3[] = [];
    for (let s = 0; s <= 12; s += 1) {
      const u = s / 12;
      const t = u * 2 - 1;
      const px = t * mastX;
      const py = cfg.centerY - t * t * cfg.dip + 0.3;
      const pz = mastZ + (cfg.z - mastZ) * (1 - t * t * 0.25);
      curvePts.push(new THREE.Vector3(px, py, pz));
    }
    const cableCurve = new THREE.CatmullRomCurve3(curvePts);
    const cableGeo = trackGeo(new THREE.TubeGeometry(cableCurve, 28, 0.018, 6, false));
    const cableMesh = new THREE.Mesh(cableGeo, matCable);
    group.add(cableMesh);

    // Subtle festive fairy-light bead between masts
    for (let b = 1; b < 11; b += 1) {
      const p = cableCurve.getPoint(b / 11);
      const bulb = new THREE.Mesh(bulbGeo, frameMats[(b + rowIdx * 2) % frameMats.length]);
      bulb.position.set(p.x, p.y - 0.03, p.z + 0.02);
      group.add(bulb);
    }

    // Populate the 11 Khmer consonant blocks along this row
    for (let col = 0; col < cfg.count; col += 1) {
      const idx = cfg.startIdx + col;
      const letter = KHMER_ALPHABET_33[idx];
      const u = col / (cfg.count - 1);
      const t = u * 2 - 1;
      const bx = t * cfg.spanX;
      const by = cfg.centerY - t * t * cfg.dip;
      const bz = cfg.z + (1 - t * t) * 0.08;

      const colorIdx = idx % RAINBOW_HEX.length;
      const borderHex = RAINBOW_HEX[colorIdx];
      const frameMat = frameMats[colorIdx];

      const tex = registerTex(createKhmerLetterCardTexture(letter, idx + 1, borderHex));
      const faceMat = trackMat(new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.72,
        metalness: 0.02,
      }));

      const blockGroup = new THREE.Group();
      blockGroup.position.set(bx, by, bz);

      // 1. Primary rounded beveled toy block frame
      const frameMesh = new THREE.Mesh(plaqueGeo, frameMat);
      frameMesh.castShadow = true;
      frameMesh.receiveShadow = true;
      blockGroup.add(frameMesh);

      // 2. Secondary crisp Khmer letter card faces (front + back)
      const faceFront = new THREE.Mesh(cardPlaneGeo, faceMat);
      faceFront.position.z = 0.088;
      const faceBack = new THREE.Mesh(cardPlaneGeo, faceMat);
      faceBack.position.z = -0.088;
      faceBack.rotation.y = Math.PI;
      blockGroup.add(faceFront, faceBack);

      // 3. Accent metallic gold hanging eyelet ring on top
      const eyelet = new THREE.Mesh(eyeletGeo, matGold);
      eyelet.position.y = 0.285;
      blockGroup.add(eyelet);

      group.add(blockGroup);
      blocks.push({
        index: idx,
        letter,
        group: blockGroup,
        baseX: bx,
        baseY: by,
        baseZ: bz,
        phase: idx * 0.43,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 3. ACTIVE JUMPING LETTER GOLDEN HALO + 8 BURST SPARKLE STARS
  // ---------------------------------------------------------------------------
  const haloMesh = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.32, 0.44, 24)), matHalo);
  haloMesh.visible = true;
  group.add(haloMesh);

  const sparkleGeo = trackGeo(new THREE.OctahedronGeometry(0.068, 0));
  const sparkles: SparkleParticle[] = [];
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const matSp = trackMat(new THREE.MeshStandardMaterial({
      color: RAINBOW_INT[i % RAINBOW_INT.length],
      emissive: RAINBOW_INT[i % RAINBOW_INT.length],
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.4,
    }));
    const mesh = new THREE.Mesh(sparkleGeo, matSp);
    group.add(mesh);
    sparkles.push({
      mesh,
      dirX: Math.cos(ang),
      dirY: Math.sin(ang) * 0.85 + 0.35,
      dirZ: (i % 2 === 0 ? 1 : -1) * 0.28,
      speed: 0.62 + (i % 3) * 0.16,
      spinSpeed: 3.5 + (i % 4) * 0.9,
    });
  }

  // Forced tap-to-jump state
  let forcedIdx = -1;
  let forcedStartSec = -10;
  let forcedUntilSec = -10;

  // ---------------------------------------------------------------------------
  // 4. INTERACTION HANDLER (tap alphabet masts/zone -> jump that letter immediately)
  // ---------------------------------------------------------------------------
  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    // Tapping near the alphabet ribbon strip (z between -4.0 and -2.75, x within ±4.75)
    // picks the matching horizontal letter column and makes it leap immediately.
    // Keep direct taps on the two front bouncy balls (at ±2.85, -2.95) kicking the balls.
    const nearLeftBall = Math.hypot(worldX + 2.85, worldZ + 2.95) <= 0.45;
    const nearRightBall = Math.hypot(worldX - 2.85, worldZ + 2.95) <= 0.45;
    if (!nearLeftBall && !nearRightBall && worldZ >= -4.0 && worldZ <= -2.75 && Math.abs(worldX) <= 4.75) {
      const normX = Math.max(0, Math.min(1, (worldX + 4.2) / 8.4));
      const col = Math.round(normX * 10);
      // Cycle rows gently across taps around the same column
      const rowOffset = Math.floor(timeSec / STEP_DURATION_SEC) % 3;
      const targetIdx = Math.min(KHMER_ALPHABET_33.length - 1, rowOffset * 11 + col);
      forcedIdx = targetIdx;
      forcedStartSec = timeSec;
      forcedUntilSec = timeSec + FORCED_JUMP_SEC;
      const b = blocks[targetIdx];
      return {
        id: `ka_letter_${targetIdx}`,
        labelKm: `អក្សរ «${b.letter}»`,
        actionKm: `លោតលេង! អក្សរខ្មែរទី ${toKhmerNum(targetIdx + 1)}/${toKhmerNum(33)}`,
        kind: "wildlife",
        x: b.baseX,
        z: b.baseZ,
      };
    }
    return baseCtrl.interactAtWorldPoint(worldX, worldZ, timeSec);
  };

  // ---------------------------------------------------------------------------
  // 5. ANIMATION LOOP — ONE LETTER JUMPS PLAYFULLY AT A TIME (ម្តង១អក្សរៗ)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    baseCtrl.update(timeSec);

    const isForced = timeSec < forcedUntilSec && forcedIdx >= 0;
    const totalCycle = Math.max(0, timeSec);
    const activeIdx = isForced
      ? forcedIdx
      : Math.floor(totalCycle / STEP_DURATION_SEC) % blocks.length;

    const u = isForced
      ? Math.max(0, Math.min(1, (timeSec - forcedStartSec) / FORCED_JUMP_SEC))
      : (totalCycle % STEP_DURATION_SEC) / STEP_DURATION_SEC;

    // Smooth joyful jump envelope: quick lift, hang time, soft landing bounce
    const arcLift = Math.sin(u * Math.PI);
    const subBounce = Math.sin(u * Math.PI * 2) * 0.08 * (1 - u);
    const jumpFactor = Math.max(0, arcLift + Math.max(0, subBounce));

    // Squash & stretch on takeoff/landing for playful cartoon energy
    let squashX = 1;
    let squashY = 1;
    if (u < 0.14) {
      const k = Math.sin((u / 0.14) * Math.PI);
      squashX = 1 + k * 0.16;
      squashY = 1 - k * 0.16;
    } else if (u > 0.82) {
      const k = Math.sin(((u - 0.82) / 0.18) * Math.PI);
      squashX = 1 + k * 0.14;
      squashY = 1 - k * 0.14;
    } else {
      const k = arcLift;
      squashX = 1 - k * 0.06;
      squashY = 1 + k * 0.1;
    }

    for (let i = 0; i < blocks.length; i += 1) {
      const b = blocks[i];
      if (i === activeIdx) {
        const heroScale = 1 + arcLift * 0.44;
        const hopY = b.baseY + jumpFactor * 0.72;
        const hopZ = b.baseZ + arcLift * 0.56;
        b.group.position.set(b.baseX, hopY, hopZ);
        b.group.scale.set(heroScale * squashX, heroScale * squashY, heroScale);
        b.group.rotation.set(
          Math.sin(u * Math.PI) * -0.1,
          Math.sin(u * Math.PI * 2) * 0.22,
          Math.sin(u * Math.PI * 3) * 0.1
        );

        // Golden expanding halo behind the single active jumping letter
        haloMesh.position.set(b.baseX, hopY, hopZ - 0.12);
        const haloScale = 0.85 + arcLift * 0.75;
        haloMesh.scale.set(haloScale, haloScale, 1);
        haloMesh.rotation.z = timeSec * 1.8;
        matHalo.opacity = 0.22 + arcLift * 0.7;

        // Burst sparkle stars radially around the jumping letter
        for (let s = 0; s < sparkles.length; s += 1) {
          const sp = sparkles[s];
          const spread = u * sp.speed;
          const fade = Math.max(0.01, Math.sin(u * Math.PI));
          sp.mesh.position.set(
            b.baseX + sp.dirX * spread,
            hopY + sp.dirY * spread,
            hopZ + 0.06 + sp.dirZ * spread
          );
          sp.mesh.scale.setScalar(fade * (0.75 + arcLift * 0.65));
          sp.mesh.rotation.set(
            timeSec * sp.spinSpeed,
            timeSec * sp.spinSpeed * 0.7,
            0
          );
        }
      } else {
        // Gentle calm breathing bob so the single jumping letter stands out unmistakably
        const idleBob = Math.sin(timeSec * 1.8 + b.phase) * 0.032;
        b.group.position.set(b.baseX, b.baseY + idleBob, b.baseZ);
        b.group.scale.set(1, 1, 1);
        b.group.rotation.set(0, Math.sin(timeSec * 1.1 + b.phase) * 0.04, Math.sin(timeSec * 1.4 + b.phase) * 0.03);
      }
    }
  };

  update(0.5);

  const dispose = (): void => {
    baseCtrl.dispose();
  };

  return { update, interactAtWorldPoint, dispose };
}
