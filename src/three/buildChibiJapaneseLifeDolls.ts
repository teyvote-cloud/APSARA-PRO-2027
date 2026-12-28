import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type JapaneseMaleLifeStageId =
  | "jp_male_baby_8m"
  | "jp_male_boy_5y"
  | "jp_male_teen_14y"
  | "jp_male_young_23y"
  | "jp_male_adult_38y"
  | "jp_male_mid_54y"
  | "jp_male_senior_69y"
  | "jp_male_elder_83y";

interface RigTracker {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex: <T extends THREE.Texture>(t: T) => T;
  dispose: () => void;
}

function createRigTracker(): RigTracker {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  return {
    trackGeo: <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    },
    trackMat: <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    },
    trackTex: <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function createEyeTexture(
  irisColor: string,
  edgeColor: string,
  maxAnisotropy: number,
  sizeFactor = 1.0
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const rx = Math.round(78 * sizeFactor);
    const ry = Math.round(90 * sizeFactor);
    ctx.fillStyle = "#161118";
    ctx.beginPath();
    ctx.ellipse(128, 128, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    const iris = ctx.createRadialGradient(128, 120, 14, 128, 134, ry * 0.8);
    iris.addColorStop(0, "#100d12");
    iris.addColorStop(0.55, irisColor);
    iris.addColorStop(0.88, edgeColor);
    iris.addColorStop(1, "#18131a");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, rx * 0.82, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0a080c";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 0.45, ry * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft catchlights for lively expression
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(104, 96, 17 * sizeFactor, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(154, 152, 8 * sizeFactor, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function drawSeigaihaPattern(
  ctx: CanvasRenderingContext2D,
  color: string,
  alpha = 0.28
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.globalAlpha = alpha;
  const r = 28;
  for (let row = 0; row < 12; row += 1) {
    const offsetX = row % 2 === 0 ? 0 : r;
    const cy = row * 24;
    for (let col = -1; col < 7; col += 1) {
      const cx = col * (r * 2) + offsetX;
      for (let ring = 3; ring >= 1; ring -= 1) {
        ctx.beginPath();
        ctx.arc(cx, cy, (r * ring) / 3, Math.PI, 0, false);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawAsanohaPattern(
  ctx: CanvasRenderingContext2D,
  color: string,
  alpha = 0.3
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = alpha;
  const step = 48;
  for (let gy = 0; gy <= 256; gy += step) {
    for (let gx = 0; gx <= 256; gx += step) {
      const cx = gx + step * 0.5;
      const cy = gy + step * 0.5;
      ctx.beginPath();
      for (let k = 0; k < 6; k += 1) {
        const a = (k / 6) * Math.PI * 2;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

function createStageOutfitTexture(
  stage: JapaneseMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "jp_male_baby_8m") {
      // Soft sky-indigo jinbei romper with traditional asanoha hemp-leaf weave
      ctx.fillStyle = "#5b89b8";
      ctx.fillRect(0, 0, 256, 256);
      drawAsanohaPattern(ctx, "#dbeafe", 0.28);
      // White cotton baby bib (yodarekake) with cute red Daruma motif
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 142, 30);
      ctx.fill();
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 5;
      ctx.stroke();
      // Daruma body
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(128, 86, 32, 0, Math.PI * 2);
      ctx.fill();
      // Cream face area
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.ellipse(128, 80, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      // Expressive Daruma eyes & brows
      ctx.fillStyle = "#18181b";
      ctx.beginPath();
      ctx.arc(118, 79, 4.5, 0, Math.PI * 2);
      ctx.arc(138, 79, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(111, 70, 14, 3);
      ctx.fillRect(131, 70, 14, 3);
      // Gold belly stripes
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(128, 104, 12, Math.PI * 0.2, Math.PI * 0.8);
      ctx.stroke();
    } else if (stage === "jp_male_boy_5y") {
      // Crisp white & sky-blue Japanese kindergarten/matsuri striped polo with red collar trim
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(0, 0, 256, 256);
      const bands = ["#0284c7", "#f8fafc", "#0f766e", "#f8fafc", "#f59e0b", "#f8fafc"];
      for (let y = 0; y < 256; y += 26) {
        ctx.fillStyle = bands[Math.floor(y / 26) % bands.length];
        ctx.fillRect(0, y, 256, 18);
      }
      // Small yellow kindergarten name badge (na-fuda) on left chest
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.roundRect(142, 66, 36, 24, 6);
      ctx.fill();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#78350f";
      ctx.fillRect(148, 74, 24, 3);
      ctx.fillRect(148, 81, 18, 2);
    } else if (stage === "jp_male_teen_14y") {
      // Classic Japanese junior-high gakuran stand-collar black-navy uniform with gold brass buttons
      ctx.fillStyle = "#141926";
      ctx.fillRect(0, 0, 256, 256);
      // Subtle wool weave
      ctx.fillStyle = "rgba(255,255,255,0.035)";
      for (let x = 0; x < 256; x += 6) ctx.fillRect(x, 0, 1, 256);
      // Crisp white stand-collar trim at top
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(78, 0, 100, 22);
      ctx.fillStyle = "#141926";
      ctx.fillRect(126, 0, 4, 256);
      // Shiny brass gakuran buttons down the center
      for (let y = 42; y <= 214; y += 42) {
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(128, y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef9c3";
        ctx.beginPath();
        ctx.arc(126, y - 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Left chest pocket
      ctx.strokeStyle = "#2b354b";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(148, 76, 40, 42);
    } else if (stage === "jp_male_young_23y") {
      // Modern Tokyo minimalist slate-indigo overshirt jacket over cream tee
      ctx.fillStyle = "#2d3b4e";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(255,255,255,0.045)";
      for (let y = 0; y < 256; y += 10) ctx.fillRect(0, y, 256, 2);
      // Cream inner tee panel
      ctx.fillStyle = "#f5f2eb";
      ctx.fillRect(96, 0, 64, 256);
      // Clean jacket lapels & matte buttons
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(96, 256);
      ctx.moveTo(160, 0);
      ctx.lineTo(160, 256);
      ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.beginPath();
      ctx.arc(84, 92, 4.5, 0, Math.PI * 2);
      ctx.arc(84, 152, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "jp_male_adult_38y") {
      // Tailored Japanese salaryman navy suit jacket, crisp white shirt & crimson-striped silk tie
      ctx.fillStyle = "#1b283f";
      ctx.fillRect(0, 0, 256, 256);
      // Crisp white shirt V-front
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(128, 170);
      ctx.closePath();
      ctx.fill();
      // Deep crimson & navy striped necktie
      ctx.fillStyle = "#991b1b";
      ctx.beginPath();
      ctx.moveTo(119, 8);
      ctx.lineTo(137, 8);
      ctx.lineTo(143, 146);
      ctx.lineTo(128, 168);
      ctx.lineTo(113, 146);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fca5a5";
      ctx.lineWidth = 2.5;
      for (let y = 32; y < 148; y += 26) {
        ctx.beginPath();
        ctx.moveTo(116, y);
        ctx.lineTo(140, y + 12);
        ctx.stroke();
      }
      // Subtle jacket lapel edges & brass pin
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(128, 170);
      ctx.lineTo(170, 0);
      ctx.stroke();
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.arc(166, 78, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "jp_male_mid_54y") {
      // Refined olive-charcoal Japanese samue / knit cardigan over slate-blue shirt
      ctx.fillStyle = "#3b423c";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      for (let y = 0; y < 256; y += 8) ctx.fillRect(0, y, 256, 2);
      // Inner slate collared shirt
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(164, 0);
      ctx.lineTo(128, 118);
      ctx.closePath();
      ctx.fill();
      // Diagonal wrap lapel + soft tie knot
      ctx.strokeStyle = "#1f2421";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(148, 190);
      ctx.stroke();
      ctx.fillStyle = "#78716c";
      ctx.beginPath();
      ctx.arc(138, 152, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "jp_male_senior_69y") {
      // Refined indigo seigaiha kimono with open dark slate haori vest & gold haori-himo tie
      ctx.fillStyle = "#1e3a5f";
      ctx.fillRect(0, 0, 256, 256);
      drawSeigaihaPattern(ctx, "#bae6fd", 0.34);
      // Side haori dark overlays
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 74, 256);
      ctx.fillRect(182, 0, 74, 256);
      // Crisp white under-collar V
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(164, 0);
      ctx.lineTo(128, 86);
      ctx.closePath();
      ctx.fill();
      // Braided golden haori-himo cord across chest
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(74, 116);
      ctx.lineTo(182, 116);
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(128, 116, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 83yo Japanese grandfather: deep forest-charcoal asanoha dotera/kimono & warm brown haori
      ctx.fillStyle = "#263d34";
      ctx.fillRect(0, 0, 256, 256);
      drawAsanohaPattern(ctx, "#bef264", 0.24);
      // Warm brown padded haori outer panels
      ctx.fillStyle = "#4b3629";
      ctx.fillRect(0, 0, 68, 256);
      ctx.fillRect(188, 0, 68, 256);
      // Subtle quilted stitch lines on haori
      ctx.strokeStyle = "rgba(0,0,0,0.28)";
      ctx.lineWidth = 2;
      for (let y = 26; y < 256; y += 34) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(68, y);
        ctx.moveTo(188, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      // Ivory inner collar
      ctx.fillStyle = "#f1f5f9";
      ctx.beginPath();
      ctx.moveTo(94, 0);
      ctx.lineTo(162, 0);
      ctx.lineTo(128, 82);
      ctx.closePath();
      ctx.fill();
      // Amber braided haori-himo cord
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(68, 120);
      ctx.lineTo(188, 120);
      ctx.stroke();
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(128, 120, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

interface StageVisualConfig {
  stage: JapaneseMaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  pantsHex: number;
  sleeveHex: number;
  shoeHex: number;
  cheekHex: number;
  bodyScaleY: number;
  bodyScaleXZ: number;
  headScale: number;
  eyeScale: number;
  hairStyle:
    | "baby_wisps"
    | "kinder_cap"
    | "teen_layered"
    | "modern_part"
    | "salary_neat"
    | "mid_gray"
    | "senior_receding"
    | "elder_thin";
  glasses: "none" | "wire" | "round_gold";
  facialHair: "none" | "stache" | "stache_goatee";
  prop: "none" | "kendama" | "school_strap" | "cane";
}

const STAGE_VISUALS: Record<JapaneseMaleLifeStageId, StageVisualConfig> = {
  jp_male_baby_8m: {
    stage: "jp_male_baby_8m",
    skinHex: 0xfad7c5,
    hairHex: 0x1d1820,
    pantsHex: 0x4c78a8,
    sleeveHex: 0x5b89b8,
    shoeHex: 0xf8fafc,
    cheekHex: 0xf497a3,
    bodyScaleY: 0.78,
    bodyScaleXZ: 1.07,
    headScale: 1.13,
    eyeScale: 1.09,
    hairStyle: "baby_wisps",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  jp_male_boy_5y: {
    stage: "jp_male_boy_5y",
    skinHex: 0xf6cfb8,
    hairHex: 0x191720,
    pantsHex: 0x1e293b,
    sleeveHex: 0x0284c7,
    shoeHex: 0xef4444,
    cheekHex: 0xf29ca6,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.03,
    hairStyle: "kinder_cap",
    glasses: "none",
    facialHair: "none",
    prop: "kendama",
  },
  jp_male_teen_14y: {
    stage: "jp_male_teen_14y",
    skinHex: 0xf2c6aa,
    hairHex: 0x14151e,
    pantsHex: 0x111827,
    sleeveHex: 0x141926,
    shoeHex: 0x1f2937,
    cheekHex: 0xeb9e9a,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.97,
    hairStyle: "teen_layered",
    glasses: "none",
    facialHair: "none",
    prop: "school_strap",
  },
  jp_male_young_23y: {
    stage: "jp_male_young_23y",
    skinHex: 0xf0c1a4,
    hairHex: 0x181620,
    pantsHex: 0x1f2430,
    sleeveHex: 0x2d3b4e,
    shoeHex: 0xe2e8f0,
    cheekHex: 0xe79d96,
    bodyScaleY: 1.03,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "modern_part",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  jp_male_adult_38y: {
    stage: "jp_male_adult_38y",
    skinHex: 0xeab898,
    hairHex: 0x1b1b22,
    pantsHex: 0x172235,
    sleeveHex: 0x1b283f,
    shoeHex: 0x181515,
    cheekHex: 0xdf988c,
    bodyScaleY: 1.04,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "salary_neat",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  jp_male_mid_54y: {
    stage: "jp_male_mid_54y",
    skinHex: 0xe4b292,
    hairHex: 0x2c3036,
    templeStreakHex: 0x94a3b8,
    pantsHex: 0x262b2c,
    sleeveHex: 0x3b423c,
    shoeHex: 0x1c1a19,
    cheekHex: 0xd99488,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    glasses: "wire",
    facialHair: "none",
    prop: "none",
  },
  jp_male_senior_69y: {
    stage: "jp_male_senior_69y",
    skinHex: 0xdda98a,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xcbd5e1,
    pantsHex: 0x1e293b,
    sleeveHex: 0x1e293b,
    shoeHex: 0xf1f5f9,
    cheekHex: 0xd29184,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_receding",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  jp_male_elder_83y: {
    stage: "jp_male_elder_83y",
    skinHex: 0xd9a688,
    hairHex: 0xeaf0f6,
    pantsHex: 0x263d34,
    sleeveHex: 0x4b3629,
    shoeHex: 0xf1f5f9,
    cheekHex: 0xcb8e81,
    bodyScaleY: 0.93,
    bodyScaleXZ: 0.99,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_thin",
    glasses: "round_gold",
    facialHair: "stache_goatee",
    prop: "cane",
  },
};

/**
 * Builds articulated procedural Japanese male characters across all 8 life stages
 * from an 8-month-old baby (`jp_male_baby_8m`) to an 83-year-old grandfather holding
 * a polished bamboo/cedar walking cane (`jp_male_elder_83y`).
 */
export function buildChibiJapaneseMaleLifeDoll(
  stage: JapaneseMaleLifeStageId,
  maxAnisotropy = 4
): ChibiApsaraDollRig {
  const cfg = STAGE_VISUALS[stage];
  const t = createRigTracker();

  const root = new THREE.Group();
  const shadowMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.46, 20)),
    t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x090b10,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    )
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.01;
  root.add(shadowMesh);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.42;
  bodyPivot.scale.set(cfg.bodyScaleXZ, cfg.bodyScaleY, cfg.bodyScaleXZ);
  root.add(bodyPivot);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skinHex, roughness: 0.72, metalness: 0.0 })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.hairHex, roughness: 0.66, metalness: 0.05 })
  );
  const outfitTex = t.trackTex(createStageOutfitTexture(stage, maxAnisotropy));
  const outfitMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.74, metalness: 0.04 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.7, metalness: 0.05 })
  );
  const pantsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.pantsHex, roughness: 0.76, metalness: 0.04 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.48, metalness: 0.12 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.85,
      transparent: true,
      opacity: stage === "jp_male_baby_8m" ? 0.56 : 0.28,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8f3a44, roughness: 0.6, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x1e40af,
      emissiveIntensity: 0.14,
      roughness: 0.3,
      metalness: 0.4,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xb45309,
      emissiveIntensity: 0.12,
      roughness: 0.3,
      metalness: 0.4,
    })
  );

  // Lower silhouette: traditional wide hakama/kimono skirt for 69yo & 83yo, trousers for younger stages
  const isElderRobe = stage === "jp_male_senior_69y" || stage === "jp_male_elder_83y";
  if (isElderRobe) {
    const robePts = [
      new THREE.Vector2(0.39, -0.02),
      new THREE.Vector2(0.37, 0.14),
      new THREE.Vector2(0.31, 0.28),
      new THREE.Vector2(0.25, 0.35),
      new THREE.Vector2(0.0, 0.35),
    ];
    const robe = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(robePts, 20)), pantsMat);
    robe.position.y = -0.04;
    bodyPivot.add(robe);
    // Braided obi belt ring
    const obiMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: stage === "jp_male_elder_83y" ? 0x92400e : 0x334155,
        roughness: 0.62,
        metalness: 0.18,
      })
    );
    const obi = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.27, 0.042, 8, 22)), obiMat);
    obi.rotation.x = Math.PI / 2;
    obi.position.y = 0.28;
    bodyPivot.add(obi);
  } else {
    const hips = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.25, 0.27, 0.26, 18)),
      pantsMat
    );
    hips.position.y = 0.13;
    bodyPivot.add(hips);
  }

  // Torso jacket / shirt / kimono
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.235, 0.265, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  // Subtle shoulder collar ring
  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.16, 0.032, 8, 20)),
    stage === "jp_male_baby_8m"
      ? skinMat
      : stage === "jp_male_adult_38y" || stage === "jp_male_teen_14y"
      ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.68 }))
      : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  // School bag straps (randoseru / satchel) for 14yo student
  if (cfg.prop === "school_strap") {
    const strapMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.68, metalness: 0.08 })
    );
    for (const s of [-1, 1] as const) {
      const strap = new THREE.Mesh(
        t.trackGeo(new THREE.BoxGeometry(0.052, 0.42, 0.04)),
        strapMat
      );
      strap.position.set(s * 0.17, 0.5, 0.21);
      bodyPivot.add(strap);
    }
    // Small navy school satchel on back
    const pack = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.32, 0.3, 0.14)),
      strapMat
    );
    pack.position.set(0, 0.49, -0.27);
    bodyPivot.add(pack);
  }

  // Elder haori back panel & kamon crest accent for 69yo & 83yo
  if (isElderRobe) {
    const haoriBack = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.46, 0.46, 0.1)),
      sleeveMat
    );
    haoriBack.position.set(0, 0.49, -0.2);
    bodyPivot.add(haoriBack);
    const goldMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.28, metalness: 0.85 })
    );
    const kamon = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.06, 0.012, 8, 16)), goldMat);
    kamon.position.set(0, 0.58, -0.255);
    bodyPivot.add(kamon);
  }

  // Neutral ribbon pivots (swaying haori tassels for elders)
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  // Legs
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(
        new THREE.CapsuleGeometry(0.078, stage === "jp_male_baby_8m" ? 0.11 : 0.18, 6, 12)
      ),
      isElderRobe ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 })) : pantsMat
    );
    leg.position.y = stage === "jp_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    if (isElderRobe) {
      // Wooden geta sandal + strap
      const woodMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.78 })
      );
      const geta = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.14, 0.045, 0.22)), woodMat);
      geta.position.set(0, -0.34, 0.045);
      pivot.add(geta);
      const strap = new THREE.Mesh(
        t.trackGeo(new THREE.TorusGeometry(0.046, 0.013, 6, 10, Math.PI)),
        sleeveMat
      );
      strap.position.set(0, -0.315, 0.065);
      pivot.add(strap);
    } else {
      const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
      shoe.scale.set(0.95, 0.55, 1.32);
      shoe.position.set(0, stage === "jp_male_baby_8m" ? -0.25 : -0.34, 0.045);
      pivot.add(shoe);
    }
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.275, 0.62, 0);
    const sleeve = isElderRobe
      ? new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.155, 0.3, 0.21)), sleeveMat)
      : new THREE.Mesh(
          t.trackGeo(
            new THREE.CapsuleGeometry(0.072, stage === "jp_male_baby_8m" ? 0.14 : 0.2, 6, 12)
          ),
          sleeveMat
        );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "jp_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // Right-hand prop pivot (`hammerPivot` standard socket)
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "kendama") {
    // Classic Japanese red-and-wood kendama toy for the 5-year-old boy
    const woodMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.68 })
    );
    const redMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.1 })
    );
    const stem = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.018, 0.024, 0.18, 10)),
      woodMat
    );
    stem.position.set(0, 0.02, 0.05);
    const cups = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.13, 10)),
      woodMat
    );
    cups.rotation.z = Math.PI / 2;
    cups.position.set(0, 0.05, 0.05);
    const ball = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.05, 12, 12)), redMat);
    ball.position.set(0, 0.14, 0.05);
    hammerPivot.add(stem, cups, ball);
  } else if (cfg.prop === "cane") {
    // Polished bamboo/cedar walking cane with curved J-handle & brass ferrule for 83yo Japanese grandfather
    const caneWoodMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.4, metalness: 0.06 })
    );
    const nodeMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x563214, roughness: 0.55 })
    );
    const brassMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.24, metalness: 0.88 })
    );
    const shaft = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.026, 0.022, 0.94, 12)),
      caneWoodMat
    );
    shaft.position.set(0.04, -0.35, 0.09);
    // Bamboo ring nodes along shaft for authentic Japanese craft silhouette
    for (const ny of [-0.08, -0.32, -0.56]) {
      const node = new THREE.Mesh(
        t.trackGeo(new THREE.TorusGeometry(0.026, 0.006, 6, 12)),
        nodeMat
      );
      node.rotation.x = Math.PI / 2;
      node.position.set(0.04, ny, 0.09);
      hammerPivot.add(node);
    }
    const handle = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.072, 0.025, 10, 18, Math.PI)),
      caneWoodMat
    );
    handle.position.set(0.04, 0.12, 0.018);
    handle.rotation.y = Math.PI / 2;
    const tip = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.024, 0.026, 0.075, 12)),
      brassMat
    );
    tip.position.set(0.04, -0.82, 0.09);
    hammerPivot.add(shaft, handle, tip);
  }

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.72, 0);
  headPivot.scale.setScalar(cfg.headScale);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.39, 26, 22)), skinMat);
  head.scale.set(1.03, 0.97, 0.98);
  head.position.y = 0.34;
  headPivot.add(head);

  // Ears
  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), skinMat);
    ear.scale.set(0.58, 0.98, 0.65);
    ear.position.set(s * 0.39, 0.31, -0.02);
    headPivot.add(ear);
  }

  // Soft rosy cheeks
  for (const s of [-1, 1] as const) {
    const cheek = new THREE.Mesh(t.trackGeo(new THREE.CircleGeometry(0.076, 12)), cheekMat);
    cheek.position.set(s * 0.22, 0.24, 0.355);
    cheek.rotation.y = s * 0.38;
    headPivot.add(cheek);
  }

  // Distinct nose bridge
  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 10, 8)), skinMat);
  nose.scale.set(0.95, 0.85, 1.15);
  nose.position.set(0, 0.275, 0.385);
  headPivot.add(nose);

  // Stage-specific Japanese hair progression
  if (cfg.hairStyle === "baby_wisps") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(
        t.trackGeo(new THREE.ConeGeometry(0.032, 0.14, 6)),
        hairMat
      );
      wisp.position.set(i * 0.055, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
  } else {
    const capY =
      cfg.hairStyle === "senior_receding" || cfg.hairStyle === "elder_thin" ? 0.44 : 0.4;
    const capRadius = cfg.hairStyle === "elder_thin" ? 0.385 : 0.405;
    const cap = new THREE.Mesh(
      t.trackGeo(
        new THREE.SphereGeometry(
          capRadius,
          22,
          16,
          0,
          Math.PI * 2,
          0,
          Math.PI * (cfg.hairStyle === "elder_thin" ? 0.45 : 0.56)
        )
      ),
      hairMat
    );
    cap.position.set(0, capY, -0.025);
    headPivot.add(cap);

    // Iconic bright yellow Japanese kindergarten cap (yōchien bōshi) for 5-year-old boy
    if (cfg.hairStyle === "kinder_cap") {
      const capMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.65, metalness: 0.02 })
      );
      const hatCrown = new THREE.Mesh(
        t.trackGeo(new THREE.SphereGeometry(0.415, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.44)),
        capMat
      );
      hatCrown.position.set(0, 0.46, -0.01);
      headPivot.add(hatCrown);
      const brim = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.32, 0.34, 0.032, 18, 1, false, -0.85, 1.7)),
        capMat
      );
      brim.position.set(0, 0.54, 0.24);
      brim.rotation.x = 0.22;
      headPivot.add(brim);
      // Red ribbon hatband
      const band = new THREE.Mesh(
        t.trackGeo(new THREE.TorusGeometry(0.395, 0.016, 8, 24)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 }))
      );
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.535, 0.0);
      headPivot.add(band);
    }

    if (
      cfg.hairStyle === "teen_layered" ||
      cfg.hairStyle === "modern_part" ||
      cfg.hairStyle === "salary_neat"
    ) {
      const count = cfg.hairStyle === "salary_neat" ? 2 : 3;
      for (let i = -count; i <= count; i += 1) {
        const len =
          cfg.hairStyle === "teen_layered"
            ? 0.165
            : cfg.hairStyle === "modern_part"
            ? 0.135
            : 0.1;
        const spike = new THREE.Mesh(
          t.trackGeo(new THREE.ConeGeometry(0.062, len, 6)),
          hairMat
        );
        spike.position.set(
          i * 0.088 + (cfg.hairStyle === "modern_part" ? 0.025 : 0),
          0.65 - Math.abs(i) * 0.025,
          0.25 - Math.abs(i) * 0.03
        );
        spike.rotation.x = 0.62;
        spike.rotation.z = cfg.hairStyle === "salary_neat" ? -0.35 : -i * 0.14;
        headPivot.add(spike);
      }
    }

    if (cfg.templeStreakHex) {
      const streakMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: cfg.templeStreakHex, roughness: 0.64 })
      );
      for (const s of [-1, 1] as const) {
        const sideLock = new THREE.Mesh(
          t.trackGeo(new THREE.BoxGeometry(0.075, 0.2, 0.14)),
          streakMat
        );
        sideLock.position.set(s * 0.355, 0.42, 0.05);
        headPivot.add(sideLock);
      }
    }
  }

  // Facial hair for 69yo (neat mustache) & 83yo (white mustache + short goatee)
  if (cfg.facialHair === "stache" || cfg.facialHair === "stache_goatee") {
    const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.03, 0.11, 6, 8));
    for (const s of [-1, 1] as const) {
      const stache = new THREE.Mesh(stacheGeo, hairMat);
      stache.rotation.z = s * -1.28;
      stache.position.set(s * 0.072, 0.225, 0.388);
      headPivot.add(stache);
    }
    if (cfg.facialHair === "stache_goatee") {
      const goatee = new THREE.Mesh(
        t.trackGeo(new THREE.ConeGeometry(0.11, 0.2, 10)),
        hairMat
      );
      goatee.rotation.x = Math.PI;
      goatee.position.set(0, 0.06, 0.365);
      headPivot.add(goatee);
    }
  }

  // Spectacles for 54yo (wire reading glasses) & 69yo/83yo (round golden/brass spectacles)
  if (cfg.glasses !== "none") {
    const specMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.glasses === "round_gold" ? 0xca8a04 : 0x64748b,
        roughness: 0.26,
        metalness: 0.88,
      })
    );
    const lensGeo = t.trackGeo(
      new THREE.TorusGeometry(cfg.glasses === "round_gold" ? 0.098 : 0.088, 0.013, 8, 22)
    );
    for (const s of [-1, 1] as const) {
      const lens = new THREE.Mesh(lensGeo, specMat);
      lens.position.set(s * 0.155, 0.355, 0.415);
      lens.rotation.y = s * 0.18;
      headPivot.add(lens);
    }
    const bridge = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.115, 8)),
      specMat
    );
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.36, 0.422);
    headPivot.add(bridge);
  }

  // Subtle wisdom lines for 69yo & 83yo grandfathers
  if (stage === "jp_male_senior_69y" || stage === "jp_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8f6249,
        transparent: true,
        opacity: stage === "jp_male_elder_83y" ? 0.45 : 0.26,
      })
    );
    const lines = stage === "jp_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.505 + i * 0.032, 0.378);
      headPivot.add(crease);
    }
  }

  // Eyes
  const eyeTex = t.trackTex(
    createEyeTexture(
      isElderRobe ? "#4b5563" : "#1e3a8a",
      isElderRobe ? "#94a3b8" : "#60a5fa",
      maxAnisotropy,
      cfg.eyeScale
    )
  );
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));
  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.18, 0.19));

  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.155, 0.355, 0.39);
  leftEyePivot.rotation.y = -0.18;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.155, 0.355, 0.39);
  rightEyePivot.rotation.y = 0.18;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  // Mouth (5yo shows cute missing-tooth grin)
  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.185, 0.395);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.056, 0.014, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  if (stage === "jp_male_boy_5y") {
    const toothMat = t.trackMat(new THREE.MeshBasicMaterial({ color: 0xfefefe }));
    const toothL = new THREE.Mesh(t.trackGeo(new THREE.PlaneGeometry(0.025, 0.022)), toothMat);
    toothL.position.set(-0.018, -0.008, 0.004);
    mouthPivot.add(toothL);
  }
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.046, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x5c1926 }))
  );
  mouthOpenMesh.position.set(0, -0.01, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose
  ): void => {
    if (cfg.prop === "cane") {
      hammerPivot.rotation.x = Math.max(
        -0.22,
        Math.min(0.22, Math.sin(timeSec * 2.2) * 0.04 - pose.rightArmX * 0.15)
      );
    } else if (cfg.prop === "kendama") {
      hammerPivot.rotation.z = Math.sin(timeSec * 4.0) * 0.2;
    }
  };

  return {
    root,
    bodyPivot,
    headPivot,
    leftEyePivot,
    rightEyePivot,
    leftArmPivot,
    rightArmPivot,
    hammerPivot,
    leftLegPivot,
    rightLegPivot,
    leftRibbonPivot,
    rightRibbonPivot,
    mouthPivot,
    mouthOpenMesh,
    crownGemMat,
    wandGlowMat,
    shadowMesh,
    updateTurnaround,
    dispose: t.dispose,
  };
}

export type JapaneseFemaleLifeStageId =
  | "jp_female_baby_8m"
  | "jp_female_girl_5y"
  | "jp_female_teen_14y"
  | "jp_female_young_22y"
  | "jp_female_adult_38y"
  | "jp_female_mid_54y"
  | "jp_female_senior_68y"
  | "jp_female_elder_83y";

function drawSakuraBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  petalColor: string,
  centerColor = "#fde047"
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petalColor;
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(a) * rad * 0.56,
      Math.sin(a) * rad * 0.56,
      rad * 0.42,
      rad * 0.28,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function createFemaleStageOutfitTexture(
  stage: JapaneseFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "jp_female_baby_8m") {
      // Soft sakura-pink baby jinbei romper with delicate asanoha weave
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(0, 0, 256, 256);
      drawAsanohaPattern(ctx, "#fce7f3", 0.34);
      // White cotton baby bib (yodarekake) with cherry-blossom motif
      ctx.fillStyle = "#fff8fb";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 142, 30);
      ctx.fill();
      ctx.strokeStyle = "#ec4899";
      ctx.lineWidth = 5;
      ctx.stroke();
      drawSakuraBlossom(ctx, 128, 86, 30, "#fb7185", "#fef08a");
    } else if (stage === "jp_female_girl_5y") {
      // Festive crimson-and-pink Shichi-Go-San kimono/top with sakura blossoms & yellow badge
      ctx.fillStyle = "#e11d48";
      ctx.fillRect(0, 0, 256, 256);
      drawSakuraBlossom(ctx, 56, 62, 18, "#ffe4e6");
      drawSakuraBlossom(ctx, 196, 74, 16, "#fecdd3");
      drawSakuraBlossom(ctx, 92, 178, 20, "#ffe4e6");
      drawSakuraBlossom(ctx, 182, 192, 15, "#fecdd3");
      // Crisp white under-collar V
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(164, 0);
      ctx.lineTo(128, 72);
      ctx.closePath();
      ctx.fill();
      // Small yellow kindergarten name badge (na-fuda)
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.roundRect(142, 82, 36, 24, 6);
      ctx.fill();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (stage === "jp_female_teen_14y") {
      // Iconic Japanese navy-and-white sailor fuku uniform with crimson ribbon tie
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      // Classic navy sailor collar flap
      ctx.fillStyle = "#172554";
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(228, 0);
      ctx.lineTo(128, 128);
      ctx.closePath();
      ctx.fill();
      // Crisp white double sailor stripe
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(46, 0);
      ctx.lineTo(128, 108);
      ctx.lineTo(210, 0);
      ctx.stroke();
      // Bright crimson ribbon bow knot
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(128, 118);
      ctx.lineTo(96, 152);
      ctx.lineTo(128, 138);
      ctx.lineTo(160, 152);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(128, 120, 11, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "jp_female_young_22y") {
      // Modern Tokyo soft ivory blouse & rose-beige cardigan with delicate pearl pendant
      ctx.fillStyle = "#e8c8c0";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#faf7f2";
      ctx.fillRect(92, 0, 72, 256);
      // Fine knit texture
      ctx.fillStyle = "rgba(120,90,85,0.1)";
      for (let x = 0; x < 92; x += 10) ctx.fillRect(x, 0, 2, 256);
      for (let x = 164; x < 256; x += 10) ctx.fillRect(x, 0, 2, 256);
      // Delicate gold necklace & pearl pendant
      ctx.strokeStyle = "#d9a441";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(100, 0);
      ctx.lineTo(128, 90);
      ctx.lineTo(156, 0);
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(128, 94, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "jp_female_adult_38y") {
      // Graceful sage-rose wrap cardigan over cream blouse
      ctx.fillStyle = "#8ca199";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#faf6f0";
      ctx.beginPath();
      ctx.moveTo(88, 0);
      ctx.lineTo(168, 0);
      ctx.lineTo(128, 128);
      ctx.closePath();
      ctx.fill();
      // Subtle cardigan seam & warm wooden button
      ctx.strokeStyle = "#5f736b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128, 256);
      ctx.stroke();
      ctx.fillStyle = "#d6c3a5";
      ctx.beginPath();
      ctx.arc(128, 168, 5, 0, Math.PI * 2);
      ctx.arc(128, 214, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "jp_female_mid_54y") {
      // Warm plum-taupe knitted cardigan with asanoha pattern over ivory top
      ctx.fillStyle = "#7c5f6b";
      ctx.fillRect(0, 0, 256, 256);
      drawAsanohaPattern(ctx, "#e7d8df", 0.2);
      ctx.fillStyle = "#f5efe8";
      ctx.fillRect(96, 0, 64, 256);
      ctx.strokeStyle = "#58424b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(96, 256);
      ctx.moveTo(160, 0);
      ctx.lineTo(160, 256);
      ctx.stroke();
    } else if (stage === "jp_female_senior_68y") {
      // Muted lavender-indigo senior kimono with delicate sakura motifs & gold obi edge
      ctx.fillStyle = "#4d5578";
      ctx.fillRect(0, 0, 256, 256);
      drawAsanohaPattern(ctx, "#c7d2fe", 0.24);
      drawSakuraBlossom(ctx, 64, 88, 15, "#e0e7ff");
      drawSakuraBlossom(ctx, 192, 134, 15, "#e0e7ff");
      // Crisp white under-collar V
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(164, 0);
      ctx.lineTo(128, 86);
      ctx.closePath();
      ctx.fill();
      // Subtle amber obi-age sash accent
      ctx.fillStyle = "#eab308";
      ctx.fillRect(0, 212, 256, 24);
    } else {
      // 83yo Japanese grandmother: deep plum-charcoal traditional kimono & warm quilted burgundy haori
      ctx.fillStyle = "#3a2d3d";
      ctx.fillRect(0, 0, 256, 256);
      drawAsanohaPattern(ctx, "#e9d5ff", 0.22);
      // Warm quilted burgundy-brown haori side panels
      ctx.fillStyle = "#5c343c";
      ctx.fillRect(0, 0, 68, 256);
      ctx.fillRect(188, 0, 68, 256);
      ctx.strokeStyle = "rgba(0,0,0,0.28)";
      ctx.lineWidth = 2;
      for (let y = 26; y < 256; y += 34) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(68, y);
        ctx.moveTo(188, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      // Ivory inner collar
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(94, 0);
      ctx.lineTo(162, 0);
      ctx.lineTo(128, 82);
      ctx.closePath();
      ctx.fill();
      // Gold braided haori-himo tie cord
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(68, 120);
      ctx.lineTo(188, 120);
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(128, 120, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

interface FemaleStageVisualConfig {
  stage: JapaneseFemaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  skirtHex: number;
  sleeveHex: number;
  shoeHex: number;
  cheekHex: number;
  bodyScaleY: number;
  bodyScaleXZ: number;
  headScale: number;
  eyeScale: number;
  hairStyle:
    | "baby_bow"
    | "bob_ribbons"
    | "ponytail"
    | "shoulder_pin"
    | "pinned_bun"
    | "short_perm"
    | "salt_pepper_bun"
    | "white_bun";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "temari" | "notebook" | "cane";
}

const FEMALE_STAGE_VISUALS: Record<JapaneseFemaleLifeStageId, FemaleStageVisualConfig> = {
  jp_female_baby_8m: {
    stage: "jp_female_baby_8m",
    skinHex: 0xfcdad0,
    hairHex: 0x201822,
    skirtHex: 0xf472b6,
    sleeveHex: 0xf472b6,
    shoeHex: 0xfff1f2,
    cheekHex: 0xf48fb1,
    bodyScaleY: 0.77,
    bodyScaleXZ: 1.06,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_bow",
    glasses: "none",
    prop: "none",
  },
  jp_female_girl_5y: {
    stage: "jp_female_girl_5y",
    skinHex: 0xf8d2c0,
    hairHex: 0x1c1722,
    skirtHex: 0xbe123c,
    sleeveHex: 0xe11d48,
    shoeHex: 0xfb7185,
    cheekHex: 0xf29ca8,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.04,
    hairStyle: "bob_ribbons",
    glasses: "none",
    prop: "temari",
  },
  jp_female_teen_14y: {
    stage: "jp_female_teen_14y",
    skinHex: 0xf5cab2,
    hairHex: 0x17141f,
    skirtHex: 0x172554,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x3b2f2f,
    cheekHex: 0xee9fa4,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "ponytail",
    glasses: "none",
    prop: "notebook",
  },
  jp_female_young_22y: {
    stage: "jp_female_young_22y",
    skinHex: 0xf6cbb4,
    hairHex: 0x1a1522,
    skirtHex: 0xc29e96,
    sleeveHex: 0xe8c8c0,
    shoeHex: 0x7c635c,
    cheekHex: 0xeb9da0,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.95,
    hairStyle: "shoulder_pin",
    glasses: "none",
    prop: "none",
  },
  jp_female_adult_38y: {
    stage: "jp_female_adult_38y",
    skinHex: 0xf0c2a8,
    hairHex: 0x1f1920,
    skirtHex: 0x3a4a44,
    sleeveHex: 0x8ca199,
    shoeHex: 0x2d2928,
    cheekHex: 0xe29794,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.92,
    hairStyle: "pinned_bun",
    glasses: "none",
    prop: "none",
  },
  jp_female_mid_54y: {
    stage: "jp_female_mid_54y",
    skinHex: 0xe9b89c,
    hairHex: 0x3f343c,
    templeStreakHex: 0x94a3b8,
    skirtHex: 0x3e3239,
    sleeveHex: 0x7c5f6b,
    shoeHex: 0x2a2426,
    cheekHex: 0xda928e,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.99,
    headScale: 0.96,
    eyeScale: 0.9,
    hairStyle: "short_perm",
    glasses: "wire",
    prop: "none",
  },
  jp_female_senior_68y: {
    stage: "jp_female_senior_68y",
    skinHex: 0xe1b094,
    hairHex: 0x8b93a0,
    templeStreakHex: 0xcbd5e1,
    skirtHex: 0x4d5578,
    sleeveHex: 0x4d5578,
    shoeHex: 0xf8fafc,
    cheekHex: 0xd28f89,
    bodyScaleY: 0.95,
    bodyScaleXZ: 0.99,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "salt_pepper_bun",
    glasses: "round_gold",
    prop: "none",
  },
  jp_female_elder_83y: {
    stage: "jp_female_elder_83y",
    skinHex: 0xdcaa8e,
    hairHex: 0xeaf0f6,
    skirtHex: 0x3a2d3d,
    sleeveHex: 0x5c343c,
    shoeHex: 0xf8fafc,
    cheekHex: 0xcb8c85,
    bodyScaleY: 0.91,
    bodyScaleXZ: 0.97,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "white_bun",
    glasses: "round_gold",
    prop: "cane",
  },
};

/**
 * Builds articulated procedural Japanese female characters across all 8 life stages
 * from an 8-month-old baby (`jp_female_baby_8m`) to an 83-year-old grandmother holding
 * a polished bamboo/cedar walking cane (`jp_female_elder_83y`).
 */
export function buildChibiJapaneseFemaleLifeDoll(
  stage: JapaneseFemaleLifeStageId,
  maxAnisotropy = 4
): ChibiApsaraDollRig {
  const cfg = FEMALE_STAGE_VISUALS[stage];
  const t = createRigTracker();

  const root = new THREE.Group();
  const shadowMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.45, 20)),
    t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x090b10,
        transparent: true,
        opacity: 0.33,
        depthWrite: false,
      })
    )
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.01;
  root.add(shadowMesh);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.42;
  bodyPivot.scale.set(cfg.bodyScaleXZ, cfg.bodyScaleY, cfg.bodyScaleXZ);
  root.add(bodyPivot);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skinHex, roughness: 0.7, metalness: 0.0 })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.hairHex, roughness: 0.62, metalness: 0.06 })
  );
  const outfitTex = t.trackTex(createFemaleStageOutfitTexture(stage, maxAnisotropy));
  const outfitMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.7, metalness: 0.04 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.68, metalness: 0.05 })
  );
  const skirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skirtHex, roughness: 0.74, metalness: 0.04 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.5, metalness: 0.1 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.85,
      transparent: true,
      opacity: stage === "jp_female_baby_8m" ? 0.58 : 0.34,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb04558, roughness: 0.58, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xbe185d,
      emissiveIntensity: 0.14,
      roughness: 0.28,
      metalness: 0.38,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xd97706,
      emissiveIntensity: 0.12,
      roughness: 0.3,
      metalness: 0.4,
    })
  );

  const isKimonoStage =
    stage === "jp_female_girl_5y" ||
    stage === "jp_female_senior_68y" ||
    stage === "jp_female_elder_83y";

  // Lower silhouette: kimono skirt / pleated sailor skirt / modern skirt
  if (isKimonoStage) {
    const robePts = [
      new THREE.Vector2(0.39, -0.02),
      new THREE.Vector2(0.37, 0.14),
      new THREE.Vector2(0.3, 0.28),
      new THREE.Vector2(0.24, 0.35),
      new THREE.Vector2(0.0, 0.35),
    ];
    const robe = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(robePts, 22)), skirtMat);
    robe.position.y = -0.04;
    bodyPivot.add(robe);
    // Decorative obi belt ring & back drum bow (taiko)
    const obiColor =
      stage === "jp_female_girl_5y"
        ? 0xfacc15
        : stage === "jp_female_senior_68y"
        ? 0xd9a441
        : 0x7c4a55;
    const obiMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: obiColor, roughness: 0.52, metalness: 0.28 })
    );
    const obi = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.27, 0.045, 8, 22)), obiMat);
    obi.rotation.x = Math.PI / 2;
    obi.position.y = 0.28;
    bodyPivot.add(obi);
    const taiko = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.22, 0.2, 0.09)), obiMat);
    taiko.position.set(0, 0.3, -0.27);
    bodyPivot.add(taiko);
  } else {
    const skirt = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.235, 0.31, 0.27, 22)),
      skirtMat
    );
    skirt.position.y = 0.13;
    bodyPivot.add(skirt);
  }

  // Torso jacket / blouse / kimono
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.225, 0.26, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.155, 0.03, 8, 20)),
    stage === "jp_female_baby_8m"
      ? skinMat
      : stage === "jp_female_teen_14y"
      ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.7 }))
      : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  // Warm quilted haori back panel & kamon crest for 83yo grandmother
  if (stage === "jp_female_elder_83y") {
    const haoriBack = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.45, 0.44, 0.1)),
      sleeveMat
    );
    haoriBack.position.set(0, 0.49, -0.2);
    bodyPivot.add(haoriBack);
    const goldMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.28, metalness: 0.85 })
    );
    const kamon = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.056, 0.011, 8, 16)), goldMat);
    kamon.position.set(0, 0.58, -0.255);
    bodyPivot.add(kamon);
  }

  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  // Legs
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.125, 0.04, 0);
    const isTabi = stage === "jp_female_senior_68y" || stage === "jp_female_elder_83y";
    const leg = new THREE.Mesh(
      t.trackGeo(
        new THREE.CapsuleGeometry(0.072, stage === "jp_female_baby_8m" ? 0.11 : 0.18, 6, 12)
      ),
      isTabi
        ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }))
        : stage === "jp_female_teen_14y"
        ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }))
        : skinMat
    );
    leg.position.y = stage === "jp_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    if (isTabi) {
      const woodMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.78 })
      );
      const geta = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.125, 0.042, 0.2)), woodMat);
      geta.position.set(0, -0.34, 0.045);
      pivot.add(geta);
      const strap = new THREE.Mesh(
        t.trackGeo(new THREE.TorusGeometry(0.042, 0.012, 6, 10, Math.PI)),
        sleeveMat
      );
      strap.position.set(0, -0.315, 0.065);
      pivot.add(strap);
    } else {
      const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
      shoe.scale.set(0.92, 0.52, 1.28);
      shoe.position.set(0, stage === "jp_female_baby_8m" ? -0.25 : -0.34, 0.045);
      pivot.add(shoe);
    }
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.26, 0.62, 0);
    const sleeve = isKimonoStage
      ? new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.14, 0.3, 0.2)), sleeveMat)
      : new THREE.Mesh(
          t.trackGeo(
            new THREE.CapsuleGeometry(0.068, stage === "jp_female_baby_8m" ? 0.14 : 0.2, 6, 12)
          ),
          sleeveMat
        );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "jp_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // Right-hand prop pivot (`hammerPivot` standard socket)
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "temari") {
    // Colorful embroidered Japanese temari ball toy for 5yo girl
    const ball = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.088, 14, 12)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.48 }))
    );
    ball.position.set(0.02, -0.02, 0.06);
    const goldRing = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.089, 0.01, 6, 20)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.7 }))
    );
    goldRing.position.copy(ball.position);
    const cyanRing = goldRing.clone();
    cyanRing.rotation.y = Math.PI / 2;
    cyanRing.material = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
    );
    hammerPivot.add(ball, goldRing, cyanRing);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.16, 0.2, 0.03)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }))
    );
    book.position.set(0, -0.02, 0.06);
    const spine = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.03, 0.2, 0.034)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.5 }))
    );
    spine.position.set(-0.075, -0.02, 0.06);
    hammerPivot.add(book, spine);
  } else if (cfg.prop === "cane") {
    // Polished bamboo/cedar walking cane with curved J-handle & brass ferrule for 83yo Japanese grandmother
    const caneWoodMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x7c4a21, roughness: 0.4, metalness: 0.06 })
    );
    const nodeMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x563214, roughness: 0.55 })
    );
    const brassMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.24, metalness: 0.88 })
    );
    const shaft = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.024, 0.02, 0.92, 12)),
      caneWoodMat
    );
    shaft.position.set(0.04, -0.34, 0.09);
    for (const ny of [-0.08, -0.31, -0.54]) {
      const node = new THREE.Mesh(
        t.trackGeo(new THREE.TorusGeometry(0.024, 0.006, 6, 12)),
        nodeMat
      );
      node.rotation.x = Math.PI / 2;
      node.position.set(0.04, ny, 0.09);
      hammerPivot.add(node);
    }
    const handle = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.068, 0.023, 10, 18, Math.PI)),
      caneWoodMat
    );
    handle.position.set(0.04, 0.12, 0.02);
    handle.rotation.y = Math.PI / 2;
    const tip = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.022, 0.024, 0.072, 12)),
      brassMat
    );
    tip.position.set(0.04, -0.8, 0.09);
    hammerPivot.add(shaft, handle, tip);
  }

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.72, 0);
  headPivot.scale.setScalar(cfg.headScale);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.385, 26, 22)), skinMat);
  head.scale.set(1.01, 0.97, 0.97);
  head.position.y = 0.34;
  headPivot.add(head);

  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.07, 10, 10)), skinMat);
    ear.scale.set(0.56, 0.95, 0.62);
    ear.position.set(s * 0.38, 0.31, -0.02);
    headPivot.add(ear);
  }

  for (const s of [-1, 1] as const) {
    const cheek = new THREE.Mesh(t.trackGeo(new THREE.CircleGeometry(0.076, 12)), cheekMat);
    cheek.position.set(s * 0.215, 0.24, 0.352);
    cheek.rotation.y = s * 0.38;
    headPivot.add(cheek);
  }

  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.032, 10, 8)), skinMat);
  nose.scale.set(0.92, 0.84, 1.12);
  nose.position.set(0, 0.275, 0.38);
  headPivot.add(nose);

  // Stage-specific Japanese female hair styles
  if (cfg.hairStyle === "baby_bow") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.028, 0.13, 6)), hairMat);
      wisp.position.set(i * 0.052, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
    // Cute tiny pink sakura ribbon bow on top
    const bowMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5 })
    );
    const bowL = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.055, 10, 8)), bowMat);
    bowL.scale.set(1.3, 0.7, 0.6);
    bowL.position.set(-0.06, 0.72, 0.14);
    const bowR = bowL.clone();
    bowR.position.x = 0.06;
    const bowKnot = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.03, 8, 8)), bowMat);
    bowKnot.position.set(0, 0.72, 0.155);
    headPivot.add(bowL, bowR, bowKnot);
  } else {
    const cap = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.405, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      hairMat
    );
    cap.position.set(0, 0.4, -0.02);
    headPivot.add(cap);

    if (cfg.hairStyle === "bob_ribbons" || cfg.hairStyle === "shoulder_pin") {
      const len = cfg.hairStyle === "shoulder_pin" ? 0.52 : 0.34;
      for (const s of [-1, 1] as const) {
        const sideHair = new THREE.Mesh(
          t.trackGeo(new THREE.BoxGeometry(0.11, len, 0.26)),
          hairMat
        );
        sideHair.position.set(s * 0.355, 0.3 - (len - 0.34) * 0.35, -0.03);
        headPivot.add(sideHair);
      }
      const backHair = new THREE.Mesh(
        t.trackGeo(new THREE.BoxGeometry(0.68, len, 0.16)),
        hairMat
      );
      backHair.position.set(0, 0.28 - (len - 0.34) * 0.35, -0.31);
      headPivot.add(backHair);
    }

    if (cfg.hairStyle === "bob_ribbons" || cfg.hairStyle === "ponytail") {
      const bangs = new THREE.Mesh(
        t.trackGeo(new THREE.BoxGeometry(0.48, 0.11, 0.08)),
        hairMat
      );
      bangs.position.set(0, 0.56, 0.33);
      headPivot.add(bangs);
    }

    if (cfg.hairStyle === "bob_ribbons") {
      // Cute crimson twin festival hair ribbons for 5yo girl
      const ribMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.48 })
      );
      for (const s of [-1, 1] as const) {
        const rib = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 10, 8)), ribMat);
        rib.scale.set(1.15, 0.85, 0.6);
        rib.position.set(s * 0.33, 0.58, 0.08);
        headPivot.add(rib);
      }
    }

    if (cfg.hairStyle === "shoulder_pin") {
      // Delicate pink sakura hairpin for 22yo young woman
      const pinMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.4 })
      );
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.032, 8, 8)), pinMat);
        petal.position.set(-0.27 + Math.cos(a) * 0.042, 0.56 + Math.sin(a) * 0.042, 0.25);
        petal.scale.set(1, 1, 0.45);
        headPivot.add(petal);
      }
    }

    if (cfg.hairStyle === "ponytail") {
      const tail = new THREE.Mesh(
        t.trackGeo(new THREE.CapsuleGeometry(0.085, 0.32, 6, 12)),
        hairMat
      );
      tail.position.set(0, 0.48, -0.44);
      tail.rotation.x = 0.35;
      headPivot.add(tail);
      const tie = new THREE.Mesh(
        t.trackGeo(new THREE.TorusGeometry(0.09, 0.018, 6, 16)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 }))
      );
      tie.position.set(0, 0.58, -0.37);
      headPivot.add(tie);
    }

    if (
      cfg.hairStyle === "pinned_bun" ||
      cfg.hairStyle === "salt_pepper_bun" ||
      cfg.hairStyle === "white_bun"
    ) {
      const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.155, 16, 14)), hairMat);
      bun.position.set(0, 0.52, -0.39);
      headPivot.add(bun);
      // Traditional gold kanzashi hairpin accent on bun
      const pin = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8)),
        t.trackMat(
          new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.26, metalness: 0.85 })
        )
      );
      pin.rotation.z = 0.72;
      pin.position.set(0.08, 0.56, -0.38);
      headPivot.add(pin);
    }

    if (cfg.hairStyle === "short_perm") {
      for (const s of [-1, 1] as const) {
        const curl = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.18, 12, 12)), hairMat);
        curl.position.set(s * 0.33, 0.42, -0.05);
        headPivot.add(curl);
      }
    }

    if (cfg.templeStreakHex) {
      const streakMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: cfg.templeStreakHex, roughness: 0.64 })
      );
      for (const s of [-1, 1] as const) {
        const streak = new THREE.Mesh(
          t.trackGeo(new THREE.BoxGeometry(0.07, 0.18, 0.12)),
          streakMat
        );
        streak.position.set(s * 0.35, 0.42, 0.05);
        headPivot.add(streak);
      }
    }
  }

  // Spectacles for 54yo (wire reading glasses) & 68yo/83yo (round golden/brass spectacles)
  if (cfg.glasses !== "none") {
    const specMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.glasses === "round_gold" ? 0xca8a04 : 0x64748b,
        roughness: 0.26,
        metalness: 0.88,
      })
    );
    const lensGeo = t.trackGeo(
      new THREE.TorusGeometry(cfg.glasses === "round_gold" ? 0.095 : 0.085, 0.013, 8, 22)
    );
    for (const s of [-1, 1] as const) {
      const lens = new THREE.Mesh(lensGeo, specMat);
      lens.position.set(s * 0.15, 0.355, 0.412);
      lens.rotation.y = s * 0.18;
      headPivot.add(lens);
    }
    const bridge = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.11, 8)),
      specMat
    );
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.36, 0.418);
    headPivot.add(bridge);
  }

  // Subtle wisdom lines for 68y & 83y grandmothers
  if (stage === "jp_female_senior_68y" || stage === "jp_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8f6249,
        transparent: true,
        opacity: stage === "jp_female_elder_83y" ? 0.42 : 0.24,
      })
    );
    const lines = stage === "jp_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.5 + i * 0.03, 0.374);
      headPivot.add(crease);
    }
  }

  // Expressive eyes
  const eyeTex = t.trackTex(
    createEyeTexture(
      stage === "jp_female_senior_68y" || stage === "jp_female_elder_83y"
        ? "#6b4b5c"
        : "#be123c",
      stage === "jp_female_senior_68y" || stage === "jp_female_elder_83y"
        ? "#9ca3af"
        : "#f472b6",
      maxAnisotropy,
      cfg.eyeScale
    )
  );
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));
  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.18, 0.19));

  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.15, 0.355, 0.386);
  leftEyePivot.rotation.y = -0.18;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.15, 0.355, 0.386);
  rightEyePivot.rotation.y = 0.18;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  // Mouth
  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.185, 0.39);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.054, 0.014, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.045, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x6b1628 }))
  );
  mouthOpenMesh.position.set(0, -0.01, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose
  ): void => {
    if (cfg.prop === "cane") {
      hammerPivot.rotation.x = Math.max(
        -0.22,
        Math.min(0.22, Math.sin(timeSec * 2.2) * 0.04 - pose.rightArmX * 0.15)
      );
    } else if (cfg.prop === "temari") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.6) * 0.22;
      hammerPivot.rotation.y = timeSec * 1.4;
    }
  };

  return {
    root,
    bodyPivot,
    headPivot,
    leftEyePivot,
    rightEyePivot,
    leftArmPivot,
    rightArmPivot,
    hammerPivot,
    leftLegPivot,
    rightLegPivot,
    leftRibbonPivot,
    rightRibbonPivot,
    mouthPivot,
    mouthOpenMesh,
    crownGemMat,
    wandGlowMat,
    shadowMesh,
    updateTurnaround,
    dispose: t.dispose,
  };
}

