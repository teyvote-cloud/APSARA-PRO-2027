import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type KoreanMaleLifeStageId =
  | "kr_male_baby_8m"
  | "kr_male_boy_5y"
  | "kr_male_teen_14y"
  | "kr_male_young_23y"
  | "kr_male_adult_38y"
  | "kr_male_mid_54y"
  | "kr_male_senior_69y"
  | "kr_male_elder_83y";

export type KoreanFemaleLifeStageId =
  | "kr_female_baby_8m"
  | "kr_female_girl_5y"
  | "kr_female_teen_14y"
  | "kr_female_young_22y"
  | "kr_female_adult_38y"
  | "kr_female_mid_54y"
  | "kr_female_senior_68y"
  | "kr_female_elder_83y";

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
  sizeFactor = 1.0,
  isElder = false
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const rx = Math.round(78 * sizeFactor);
    const ry = Math.round((isElder ? 78 : 88) * sizeFactor);
    // Warm soft sclera halo
    ctx.fillStyle = "rgba(252,249,246,0.92)";
    ctx.beginPath();
    ctx.ellipse(128, 130, rx * 1.08, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft Korean upper eyelash arc
    ctx.strokeStyle = "#18141a";
    ctx.lineWidth = isElder ? 9 : 13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 1.04, ry * 0.92, 0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Dark-brown expressive iris
    const iris = ctx.createRadialGradient(128, 122, 12, 128, 134, ry * 0.82);
    iris.addColorStop(0, "#100c10");
    iris.addColorStop(0.55, irisColor);
    iris.addColorStop(0.88, edgeColor);
    iris.addColorStop(1, "#181216");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, rx * 0.78, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = "#08060a";
    ctx.beginPath();
    ctx.ellipse(128, 128, rx * 0.42, ry * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dual lively catchlights for warm human presence
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(104, 98, (isElder ? 13 : 17) * sizeFactor, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(152, 152, (isElder ? 6 : 8) * sizeFactor, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function drawSaekdongStripes(
  ctx: CanvasRenderingContext2D,
  yStart: number,
  height: number,
  horizontal = false
): void {
  const colors = ["#ef4444", "#f59e0b", "#22c55e", "#0ea5e9", "#f472b6", "#eab308", "#3b82f6"];
  const count = colors.length;
  if (horizontal) {
    const band = height / count;
    for (let i = 0; i < count; i += 1) {
      ctx.fillStyle = colors[i];
      ctx.fillRect(0, yStart + i * band, 256, band + 1);
    }
  } else {
    const band = 256 / count;
    for (let i = 0; i < count; i += 1) {
      ctx.fillStyle = colors[i];
      ctx.fillRect(i * band, yStart, band + 1, height);
    }
  }
}

function drawMugunghwaBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  petalColor = "#f9a8d4",
  centerColor = "#be123c"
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
      rad * 0.44,
      rad * 0.34,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTaegeukBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "#cd2e3a";
  ctx.beginPath();
  ctx.arc(0, 0, r, Math.PI, 0, false);
  ctx.fill();
  ctx.fillStyle = "#0047a0";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI, false);
  ctx.fill();
  ctx.fillStyle = "#cd2e3a";
  ctx.beginPath();
  ctx.arc(-r * 0.5, 0, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#0047a0";
  ctx.beginPath();
  ctx.arc(r * 0.5, 0, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHanbokCollar(
  ctx: CanvasRenderingContext2D,
  goreumColor: string,
  dongjeongColor = "#f8fafc"
): void {
  // White dongjeong collar V-wrap
  ctx.fillStyle = dongjeongColor;
  ctx.beginPath();
  ctx.moveTo(86, 0);
  ctx.lineTo(170, 0);
  ctx.lineTo(128, 112);
  ctx.closePath();
  ctx.fill();

  // Inner overlapping seam
  ctx.strokeStyle = "rgba(15,23,42,0.2)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 112);
  ctx.lineTo(164, 240);
  ctx.stroke();

  // Silk goreum bow & flowing ties
  ctx.fillStyle = goreumColor;
  ctx.beginPath();
  ctx.roundRect(102, 108, 28, 16, 6);
  ctx.roundRect(130, 108, 26, 16, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(124, 120);
  ctx.lineTo(106, 224);
  ctx.lineTo(122, 228);
  ctx.lineTo(132, 124);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(132, 120);
  ctx.lineTo(154, 214);
  ctx.lineTo(168, 208);
  ctx.lineTo(140, 118);
  ctx.closePath();
  ctx.fill();
}

function createMaleOutfitTexture(
  stage: KoreanMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "kr_male_baby_8m") {
      // Soft sky-blue cotton baby hanbok romper with white lace bib & Taegeuk emblem
      ctx.fillStyle = "#60a5fa";
      ctx.fillRect(0, 0, 256, 256);
      drawSaekdongStripes(ctx, 206, 50, false);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(72, 14, 112, 146, 30);
      ctx.fill();
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 5;
      ctx.stroke();
      drawTaegeukBadge(ctx, 128, 86, 30);
    } else if (stage === "kr_male_boy_5y") {
      // Festive traditional Korean boy's navy vest (baeja) over cream jeogori with saekdong hem
      ctx.fillStyle = "#1e3a5f";
      ctx.fillRect(0, 0, 256, 256);
      // Subtle silk diamond brocade
      ctx.strokeStyle = "rgba(186,230,253,0.16)";
      ctx.lineWidth = 2;
      for (let i = -256; i < 512; i += 34) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 256, 256);
        ctx.stroke();
      }
      drawSaekdongStripes(ctx, 214, 42, false);
      drawHanbokCollar(ctx, "#ef4444");
      // Gold embroidered medallion
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(128, 174, 14, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "kr_male_teen_14y") {
      // Classic K-drama Korean middle-school blazer, white shirt & burgundy-navy tie
      ctx.fillStyle = "#2b303a";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(128, 152);
      ctx.closePath();
      ctx.fill();
      // Burgundy striped school tie
      ctx.fillStyle = "#881337";
      ctx.beginPath();
      ctx.moveTo(118, 6);
      ctx.lineTo(138, 6);
      ctx.lineTo(142, 134);
      ctx.lineTo(128, 154);
      ctx.lineTo(114, 134);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = 2.5;
      for (let y = 28; y < 138; y += 26) {
        ctx.beginPath();
        ctx.moveTo(115, y);
        ctx.lineTo(141, y + 12);
        ctx.stroke();
      }
      // Small golden school crest patch
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.roundRect(156, 72, 24, 28, 6);
      ctx.fill();
    } else if (stage === "kr_male_young_23y") {
      // Modern Seoul minimalist camel-slate coat over cream turtleneck
      ctx.fillStyle = "#9c7e62";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f5f1ea";
      ctx.fillRect(92, 0, 72, 256);
      // Soft knit rib lines on turtleneck
      ctx.fillStyle = "rgba(120,100,85,0.1)";
      for (let x = 96; x < 160; x += 8) ctx.fillRect(x, 0, 2, 256);
      ctx.strokeStyle = "#6e563e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(92, 256);
      ctx.moveTo(164, 0);
      ctx.lineTo(164, 256);
      ctx.stroke();
      ctx.fillStyle = "#3f2e21";
      ctx.beginPath();
      ctx.arc(80, 108, 5, 0, Math.PI * 2);
      ctx.arc(80, 168, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "kr_male_adult_38y") {
      // Tailored Seoul executive charcoal-navy suit with royal-blue silk tie
      ctx.fillStyle = "#1c2434";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(84, 0);
      ctx.lineTo(172, 0);
      ctx.lineTo(128, 174);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#1d4ed8";
      ctx.beginPath();
      ctx.moveTo(118, 6);
      ctx.lineTo(138, 6);
      ctx.lineTo(144, 152);
      ctx.lineTo(128, 172);
      ctx.lineTo(112, 152);
      ctx.closePath();
      ctx.fill();
      // White pocket square accent
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(156, 78, 28, 10);
    } else if (stage === "kr_male_mid_54y") {
      // Refined olive-brown knit cardigan vest over sky-blue collared shirt
      ctx.fillStyle = "#5c4d3c";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#93c5fd";
      ctx.beginPath();
      ctx.moveTo(88, 0);
      ctx.lineTo(168, 0);
      ctx.lineTo(128, 128);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#3e3326";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128, 256);
      ctx.stroke();
      ctx.fillStyle = "#d6c3a5";
      for (let y = 152; y <= 228; y += 36) {
        ctx.beginPath();
        ctx.arc(128, y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage === "kr_male_senior_69y") {
      // Dignified jade-slate traditional Korean hanbok durumagi coat & silk goreum
      ctx.fillStyle = "#3d6166";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(226,232,240,0.14)";
      ctx.lineWidth = 2;
      for (let y = 24; y < 256; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      drawHanbokCollar(ctx, "#1e3a5f");
    } else {
      // 83yo Korean grandfather (harabeoji): ivory jeogori & quilted deep-indigo hanbok vest
      ctx.fillStyle = "#f1efe9";
      ctx.fillRect(0, 0, 256, 256);
      // Deep indigo baeja outer panels
      ctx.fillStyle = "#22344d";
      ctx.fillRect(0, 0, 74, 256);
      ctx.fillRect(182, 0, 74, 256);
      // Subtle quilted stitching
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 2;
      for (let y = 28; y < 256; y += 34) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(74, y);
        ctx.moveTo(182, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      drawHanbokCollar(ctx, "#78350f", "#ffffff");
      // Traditional amber knot button (maedeup)
      ctx.fillStyle = "#d97706";
      ctx.beginPath();
      ctx.arc(128, 178, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createFemaleOutfitTexture(
  stage: KoreanFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "kr_female_baby_8m") {
      // Soft peach-pink baby hanbok romper with Mugunghwa blossom bib
      ctx.fillStyle = "#fda4af";
      ctx.fillRect(0, 0, 256, 256);
      drawSaekdongStripes(ctx, 208, 48, false);
      ctx.fillStyle = "#fff8fb";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 144, 30);
      ctx.fill();
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 5;
      ctx.stroke();
      drawMugunghwaBlossom(ctx, 128, 86, 30, "#fb7185", "#be123c");
    } else if (stage === "kr_female_girl_5y") {
      // Festive saekdong rainbow jeogori bodice with crisp white dongjeong & crimson goreum
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(0, 0, 256, 256);
      drawSaekdongStripes(ctx, 184, 72, false);
      drawHanbokCollar(ctx, "#e11d48");
      drawMugunghwaBlossom(ctx, 64, 92, 16, "#f472b6", "#9d174d");
      drawMugunghwaBlossom(ctx, 192, 92, 16, "#f472b6", "#9d174d");
    } else if (stage === "kr_female_teen_14y") {
      // Classic Korean high-school uniform: navy knit cardigan over white shirt & ribbon tie
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(128, 134);
      ctx.closePath();
      ctx.fill();
      // Cute crimson-navy bow ribbon
      ctx.fillStyle = "#be123c";
      ctx.beginPath();
      ctx.moveTo(128, 92);
      ctx.lineTo(98, 124);
      ctx.lineTo(128, 112);
      ctx.lineTo(158, 124);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(128, 98, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "kr_female_young_22y") {
      // Modern Seoul ivory blouse with rose-lavender knit cardigan & delicate gold pendant
      ctx.fillStyle = "#d8b4fe";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#faf8f5";
      ctx.fillRect(92, 0, 72, 256);
      ctx.strokeStyle = "#d9a441";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(98, 0);
      ctx.lineTo(128, 86);
      ctx.lineTo(158, 0);
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(128, 92, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "kr_female_adult_38y") {
      // Graceful sage-beige tailored jacket over ivory silk blouse
      ctx.fillStyle = "#b8b0a2";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#faf7f2";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(128, 128);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#7c7264";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128, 256);
      ctx.stroke();
      ctx.fillStyle = "#e7dfd3";
      ctx.beginPath();
      ctx.arc(128, 168, 5, 0, Math.PI * 2);
      ctx.arc(128, 212, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "kr_female_mid_54y") {
      // Modern Korean plum-mauve embroidered jeogori / gaeryang hanbok
      ctx.fillStyle = "#7d4f62";
      ctx.fillRect(0, 0, 256, 256);
      drawMugunghwaBlossom(ctx, 64, 152, 16, "#fbcfe8", "#831843");
      drawMugunghwaBlossom(ctx, 192, 152, 16, "#fbcfe8", "#831843");
      drawHanbokCollar(ctx, "#d8b4fe");
    } else if (stage === "kr_female_senior_68y") {
      // Graceful lavender-jade silk hanbok jeogori with gold goreum
      ctx.fillStyle = "#6b729c";
      ctx.fillRect(0, 0, 256, 256);
      drawMugunghwaBlossom(ctx, 66, 98, 16, "#e0e7ff", "#4338ca");
      drawMugunghwaBlossom(ctx, 190, 98, 16, "#e0e7ff", "#4338ca");
      drawHanbokCollar(ctx, "#d97706");
    } else {
      // 83yo Korean grandmother (halmeoni): soft silver-plum quilted hanbok jeogori
      ctx.fillStyle = "#5b3b4e";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 2;
      for (let i = -256; i < 512; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 256, 256);
        ctx.stroke();
      }
      drawMugunghwaBlossom(ctx, 64, 148, 15, "#f5d0fe", "#701a75");
      drawMugunghwaBlossom(ctx, 192, 148, 15, "#f5d0fe", "#701a75");
      drawHanbokCollar(ctx, "#eab308", "#ffffff");
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function buildKoreanWalkingCane(
  t: RigTracker,
  woodHex: number,
  heightScale = 1.0
): THREE.Group {
  const caneGroup = new THREE.Group();
  const caneWoodMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: woodHex, roughness: 0.36, metalness: 0.08 })
  );
  const darkBandMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.5, metalness: 0.05 })
  );
  const brassMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.22, metalness: 0.9 })
  );
  const rubberMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.88, metalness: 0.02 })
  );

  const shaftLen = 0.93 * heightScale;
  const shaft = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.026, 0.022, shaftLen, 14)),
    caneWoodMat
  );
  shaft.position.set(0.04, -0.34 * heightScale, 0.09);
  caneGroup.add(shaft);

  // Decorative carved wood/brass collar rings along shaft
  for (const frac of [0.06, -0.22, -0.48]) {
    const ring = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.0265, 0.0055, 6, 14)),
      frac === 0.06 ? brassMat : darkBandMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0.04, frac * heightScale, 0.09);
    caneGroup.add(ring);
  }

  // Ergonomic curved J-handle
  const handle = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.072, 0.025, 10, 20, Math.PI)),
    caneWoodMat
  );
  handle.position.set(0.04, 0.125 * heightScale, 0.018);
  handle.rotation.y = Math.PI / 2;
  caneGroup.add(handle);

  // Polished brass neck sleeve beneath handle
  const neckCollar = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.029, 0.028, 0.045, 12)),
    brassMat
  );
  neckCollar.position.set(0.04, 0.09 * heightScale, 0.09);
  caneGroup.add(neckCollar);

  // Brass ferrule + non-slip rubber ground tip
  const ferrule = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.023, 0.026, 0.062, 12)),
    brassMat
  );
  ferrule.position.set(0.04, -0.78 * heightScale, 0.09);
  const foot = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.026, 0.03, 0.034, 12)),
    rubberMat
  );
  foot.position.set(0.04, -0.822 * heightScale, 0.09);
  caneGroup.add(ferrule, foot);

  return caneGroup;
}

interface MaleStageConfig {
  stage: KoreanMaleLifeStageId;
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
    | "bowl_cut"
    | "kdrama_bangs"
    | "comma_part"
    | "exec_part"
    | "mid_gray"
    | "senior_silver"
    | "elder_white";
  glasses: "none" | "wire" | "round_gold";
  facialHair: "none" | "stache" | "stache_beard";
  prop: "none" | "paengi" | "school_strap" | "cane";
}

const MALE_CONFIGS: Record<KoreanMaleLifeStageId, MaleStageConfig> = {
  kr_male_baby_8m: {
    stage: "kr_male_baby_8m",
    skinHex: 0xfbdcc9,
    hairHex: 0x1d1820,
    pantsHex: 0x60a5fa,
    sleeveHex: 0x60a5fa,
    shoeHex: 0xf8fafc,
    cheekHex: 0xf49ba6,
    bodyScaleY: 0.78,
    bodyScaleXZ: 1.07,
    headScale: 1.13,
    eyeScale: 1.09,
    hairStyle: "baby_wisps",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  kr_male_boy_5y: {
    stage: "kr_male_boy_5y",
    skinHex: 0xf7d2bc,
    hairHex: 0x181620,
    pantsHex: 0x2563eb,
    sleeveHex: 0xf59e0b,
    shoeHex: 0xef4444,
    cheekHex: 0xf3a0a8,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.03,
    hairStyle: "bowl_cut",
    glasses: "none",
    facialHair: "none",
    prop: "paengi",
  },
  kr_male_teen_14y: {
    stage: "kr_male_teen_14y",
    skinHex: 0xf4c9ae,
    hairHex: 0x15141c,
    pantsHex: 0x1f2937,
    sleeveHex: 0x2b303a,
    shoeHex: 0xf1f5f9,
    cheekHex: 0xec9e9a,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.97,
    hairStyle: "kdrama_bangs",
    glasses: "none",
    facialHair: "none",
    prop: "school_strap",
  },
  kr_male_young_23y: {
    stage: "kr_male_young_23y",
    skinHex: 0xf2c4a8,
    hairHex: 0x191520,
    pantsHex: 0x1e2430,
    sleeveHex: 0x9c7e62,
    shoeHex: 0xe2e8f0,
    cheekHex: 0xe89e97,
    bodyScaleY: 1.04,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "comma_part",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  kr_male_adult_38y: {
    stage: "kr_male_adult_38y",
    skinHex: 0xecba9b,
    hairHex: 0x1a1920,
    pantsHex: 0x1c2434,
    sleeveHex: 0x1c2434,
    shoeHex: 0x181414,
    cheekHex: 0xe0988d,
    bodyScaleY: 1.05,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "exec_part",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  kr_male_mid_54y: {
    stage: "kr_male_mid_54y",
    skinHex: 0xe6b495,
    hairHex: 0x30333a,
    templeStreakHex: 0x94a3b8,
    pantsHex: 0x2c2824,
    sleeveHex: 0x5c4d3c,
    shoeHex: 0x1f1b18,
    cheekHex: 0xda9488,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    glasses: "wire",
    facialHair: "none",
    prop: "none",
  },
  kr_male_senior_69y: {
    stage: "kr_male_senior_69y",
    skinHex: 0xdfac8c,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xcbd5e1,
    pantsHex: 0x3d6166,
    sleeveHex: 0x3d6166,
    shoeHex: 0xf1f5f9,
    cheekHex: 0xd39185,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_silver",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  kr_male_elder_83y: {
    stage: "kr_male_elder_83y",
    skinHex: 0xdba98b,
    hairHex: 0xeef2f7,
    pantsHex: 0xe2dfd7,
    sleeveHex: 0x22344d,
    shoeHex: 0xf8fafc,
    cheekHex: 0xcc8e82,
    bodyScaleY: 0.93,
    bodyScaleXZ: 0.99,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_white",
    glasses: "round_gold",
    facialHair: "stache_beard",
    prop: "cane",
  },
};

/**
 * Builds articulated procedural Korean male characters across all 8 life stages
 * from an 8-month-old baby (`kr_male_baby_8m`) to an 83-year-old grandfather (*harabeoji*)
 * holding a carved walking cane (`kr_male_elder_83y`), with lifelike breathing & stride motion.
 */
export function buildChibiKoreanMaleLifeDoll(
  stage: KoreanMaleLifeStageId,
  maxAnisotropy = 4
): ChibiApsaraDollRig {
  const cfg = MALE_CONFIGS[stage];
  const t = createRigTracker();

  const root = new THREE.Group();
  const shadowMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.46, 22)),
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
    new THREE.MeshStandardMaterial({ color: cfg.skinHex, roughness: 0.74, metalness: 0.0 })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.hairHex, roughness: 0.62, metalness: 0.06 })
  );
  const outfitTex = t.trackTex(createMaleOutfitTexture(stage, maxAnisotropy));
  const outfitMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.76, metalness: 0.04 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.72, metalness: 0.04 })
  );
  const pantsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.pantsHex, roughness: 0.78, metalness: 0.03 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.42, metalness: 0.14 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "kr_male_baby_8m" ? 0.56 : 0.28,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x903a44, roughness: 0.6, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0369a1,
      emissiveIntensity: 0.14,
      roughness: 0.28,
      metalness: 0.42,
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

  const isHanbokStage =
    stage === "kr_male_boy_5y" ||
    stage === "kr_male_senior_69y" ||
    stage === "kr_male_elder_83y";

  if (stage === "kr_male_senior_69y" || stage === "kr_male_elder_83y") {
    // Traditional wide Korean baji/durumagi silhouette
    const robePts = [
      new THREE.Vector2(0.4, -0.02),
      new THREE.Vector2(0.38, 0.14),
      new THREE.Vector2(0.32, 0.28),
      new THREE.Vector2(0.25, 0.35),
      new THREE.Vector2(0.0, 0.35),
    ];
    const robe = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(robePts, 22)), pantsMat);
    robe.position.y = -0.04;
    bodyPivot.add(robe);
    const sashMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: stage === "kr_male_elder_83y" ? 0x22344d : 0x1e3a5f,
        roughness: 0.56,
        metalness: 0.16,
      })
    );
    const sash = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.27, 0.042, 8, 22)), sashMat);
    sash.rotation.x = Math.PI / 2;
    sash.position.y = 0.28;
    bodyPivot.add(sash);
  } else {
    const hips = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.25, 0.275, 0.26, 20)),
      pantsMat
    );
    hips.position.y = 0.13;
    bodyPivot.add(hips);
  }

  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.235, 0.268, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  // Crisp Korean white dongjeong collar / dress shirt collar
  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.16, 0.032, 8, 20)),
    stage === "kr_male_baby_8m"
      ? skinMat
      : isHanbokStage || stage === "kr_male_teen_14y" || stage === "kr_male_adult_38y"
      ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.66 }))
      : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  // School backpack for 14yo Korean student
  if (cfg.prop === "school_strap") {
    const strapMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.68, metalness: 0.08 })
    );
    for (const s of [-1, 1] as const) {
      const strap = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.05, 0.42, 0.04)), strapMat);
      strap.position.set(s * 0.17, 0.5, 0.21);
      bodyPivot.add(strap);
    }
    const pack = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.32, 0.3, 0.14)), strapMat);
    pack.position.set(0, 0.49, -0.27);
    bodyPivot.add(pack);
  }

  // Subtle vest back panel for 83yo harabeoji
  if (stage === "kr_male_elder_83y") {
    const vestBack = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.46, 0.45, 0.1)), sleeveMat);
    vestBack.position.set(0, 0.49, -0.2);
    bodyPivot.add(vestBack);
  }

  // Goreum ribbon swaying pivots
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "kr_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "kr_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    // Traditional upturned Korean rubber/silk shoes (kkotsin/gomusin) for elders & 5yo hanbok boy
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.32);
    shoe.position.set(0, stage === "kr_male_baby_8m" ? -0.25 : -0.34, 0.045);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.275, 0.62, 0);
    const isWideSleeve = stage === "kr_male_senior_69y" || stage === "kr_male_elder_83y";
    const sleeve = isWideSleeve
      ? new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.155, 0.3, 0.21)), sleeveMat)
      : new THREE.Mesh(
          t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "kr_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
          sleeveMat
        );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    // Colorful rainbow saekdong cuffs for 5yo boy
    if (stage === "kr_male_boy_5y") {
      const bandColors = [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6];
      bandColors.forEach((hex, idx) => {
        const band = new THREE.Mesh(
          t.trackGeo(new THREE.CylinderGeometry(0.076, 0.076, 0.036, 12)),
          t.trackMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.66 }))
        );
        band.position.y = -0.19 - idx * 0.032;
        pivot.add(band);
      });
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "kr_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "paengi") {
    // Traditional colorful Korean wooden spinning top (paengi) for 5yo boy
    const topCone = new THREE.Mesh(
      t.trackGeo(new THREE.ConeGeometry(0.072, 0.11, 14)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.34, metalness: 0.1 }))
    );
    topCone.rotation.x = Math.PI;
    topCone.position.set(0.02, -0.02, 0.06);
    const stripe = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.074, 0.07, 0.028, 14)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.2 }))
    );
    stripe.position.set(0.02, 0.02, 0.06);
    const pin = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.24, metalness: 0.85 }))
    );
    pin.position.set(0.02, 0.055, 0.06);
    hammerPivot.add(topCone, stripe, pin);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildKoreanWalkingCane(t, 0x7c431f, 1.0));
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

  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), skinMat);
    ear.scale.set(0.58, 0.98, 0.65);
    ear.position.set(s * 0.39, 0.31, -0.02);
    headPivot.add(ear);
  }

  for (const s of [-1, 1] as const) {
    const cheek = new THREE.Mesh(t.trackGeo(new THREE.CircleGeometry(0.078, 12)), cheekMat);
    cheek.position.set(s * 0.22, 0.24, 0.355);
    cheek.rotation.y = s * 0.38;
    headPivot.add(cheek);
  }

  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 10, 8)), skinMat);
  nose.scale.set(0.94, 0.84, 1.15);
  nose.position.set(0, 0.275, 0.385);
  headPivot.add(nose);

  // Stage-specific Korean male hairstyles
  if (cfg.hairStyle === "baby_wisps") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.032, 0.135, 6)), hairMat);
      wisp.position.set(i * 0.055, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
  } else {
    const isReceding = cfg.hairStyle === "senior_silver" || cfg.hairStyle === "elder_white";
    const cap = new THREE.Mesh(
      t.trackGeo(
        new THREE.SphereGeometry(
          cfg.hairStyle === "elder_white" ? 0.388 : 0.405,
          22,
          16,
          0,
          Math.PI * 2,
          0,
          Math.PI * (cfg.hairStyle === "elder_white" ? 0.45 : 0.56)
        )
      ),
      hairMat
    );
    cap.position.set(0, isReceding ? 0.44 : 0.4, -0.025);
    headPivot.add(cap);

    if (cfg.hairStyle === "bowl_cut") {
      const bangs = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.5, 0.11, 0.085)), hairMat);
      bangs.position.set(0, 0.56, 0.335);
      headPivot.add(bangs);
    }

    if (
      cfg.hairStyle === "kdrama_bangs" ||
      cfg.hairStyle === "comma_part" ||
      cfg.hairStyle === "exec_part"
    ) {
      const count = cfg.hairStyle === "exec_part" ? 2 : 3;
      for (let i = -count; i <= count; i += 1) {
        const len = cfg.hairStyle === "kdrama_bangs" ? 0.165 : cfg.hairStyle === "comma_part" ? 0.145 : 0.105;
        const lock = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.064, len, 6)), hairMat);
        lock.position.set(
          i * 0.086 + (cfg.hairStyle === "comma_part" ? 0.022 : 0),
          0.65 - Math.abs(i) * 0.024,
          0.25 - Math.abs(i) * 0.03
        );
        lock.rotation.x = 0.62;
        lock.rotation.z = cfg.hairStyle === "comma_part" ? (i < 0 ? 0.25 : -0.32) : -i * 0.16;
        headPivot.add(lock);
      }
    }

    if (cfg.templeStreakHex) {
      const streakMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: cfg.templeStreakHex, roughness: 0.64 })
      );
      for (const s of [-1, 1] as const) {
        const lock = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.075, 0.2, 0.14)), streakMat);
        lock.position.set(s * 0.355, 0.42, 0.05);
        headPivot.add(lock);
      }
    }
  }

  // Facial hair for 69yo & 83yo grandfathers
  if (cfg.facialHair === "stache" || cfg.facialHair === "stache_beard") {
    const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.03, 0.11, 6, 8));
    for (const s of [-1, 1] as const) {
      const stache = new THREE.Mesh(stacheGeo, hairMat);
      stache.rotation.z = s * -1.28;
      stache.position.set(s * 0.072, 0.225, 0.388);
      headPivot.add(stache);
    }
    if (cfg.facialHair === "stache_beard") {
      const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.115, 0.23, 10)), hairMat);
      beard.rotation.x = Math.PI;
      beard.position.set(0, 0.045, 0.365);
      headPivot.add(beard);
    }
  }

  // Spectacles for 54yo, 69yo, and 83yo
  if (cfg.glasses !== "none") {
    const specMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.glasses === "round_gold" ? 0xca8a04 : 0x64748b,
        roughness: 0.24,
        metalness: 0.9,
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
    const bridge = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.115, 8)), specMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.36, 0.422);
    headPivot.add(bridge);
  }

  // Gentle forehead wisdom lines for elders
  if (stage === "kr_male_senior_69y" || stage === "kr_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8f6249,
        transparent: true,
        opacity: stage === "kr_male_elder_83y" ? 0.45 : 0.26,
      })
    );
    const lines = stage === "kr_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.505 + i * 0.032, 0.378);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "kr_male_senior_69y" || stage === "kr_male_elder_83y";
  const eyeTex = t.trackTex(
    createEyeTexture(
      isElder ? "#4b3c35" : "#3a251c",
      isElder ? "#94847a" : "#6b4a39",
      maxAnisotropy,
      cfg.eyeScale,
      isElder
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

  // Warm expressive mouth
  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.185, 0.395);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.056, 0.014, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.046, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x5c1926 }))
  );
  mouthOpenMesh.position.set(0, -0.01, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  // Lifelike human breathing, cane planting, and prop kinematics
  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose
  ): void => {
    const breathFreq = stage === "kr_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
    const breathAmp = isElder ? 0.018 : 0.014;
    const breath = Math.sin(timeSec * breathFreq);
    bodyPivot.scale.set(
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.65),
      cfg.bodyScaleY * (1 + breath * breathAmp),
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.65)
    );

    // Subtle organic head micro-motion for lifelike human feel
    headPivot.rotation.z += Math.sin(timeSec * 0.9) * 0.018;

    if (cfg.prop === "cane") {
      // Natural elder posture: gentle forward lean & synchronized cane planting with stride
      const stride = pose.leftLegX;
      bodyPivot.rotation.x += 0.055;
      hammerPivot.rotation.x = Math.max(
        -0.28,
        Math.min(0.24, -pose.rightArmX * 0.35 + stride * 0.16 + Math.sin(timeSec * 2.1) * 0.03)
      );
      hammerPivot.rotation.z = Math.sin(timeSec * 1.3) * 0.03;
    } else if (cfg.prop === "paengi") {
      hammerPivot.rotation.y = timeSec * 4.5;
      hammerPivot.rotation.z = Math.sin(timeSec * 3.8) * 0.18;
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

interface FemaleStageConfig {
  stage: KoreanFemaleLifeStageId;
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
    | "braids_daenggi"
    | "ponytail"
    | "seoul_long"
    | "graceful_bun"
    | "short_perm"
    | "salt_pepper_bun"
    | "white_bun";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "bokjumeoni" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<KoreanFemaleLifeStageId, FemaleStageConfig> = {
  kr_female_baby_8m: {
    stage: "kr_female_baby_8m",
    skinHex: 0xfde0d3,
    hairHex: 0x201822,
    skirtHex: 0xfda4af,
    sleeveHex: 0xfda4af,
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
  kr_female_girl_5y: {
    stage: "kr_female_girl_5y",
    skinHex: 0xf9d5c4,
    hairHex: 0x1c1722,
    skirtHex: 0xe11d48,
    sleeveHex: 0xfef3c7,
    shoeHex: 0xfb7185,
    cheekHex: 0xf29ca8,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.04,
    hairStyle: "braids_daenggi",
    glasses: "none",
    prop: "bokjumeoni",
  },
  kr_female_teen_14y: {
    stage: "kr_female_teen_14y",
    skinHex: 0xf6ccb5,
    hairHex: 0x17141f,
    skirtHex: 0x334155,
    sleeveHex: 0x1e293b,
    shoeHex: 0x2b2424,
    cheekHex: 0xee9fa4,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "ponytail",
    glasses: "none",
    prop: "notebook",
  },
  kr_female_young_22y: {
    stage: "kr_female_young_22y",
    skinHex: 0xf7cdb7,
    hairHex: 0x1c1622,
    skirtHex: 0xc084fc,
    sleeveHex: 0xd8b4fe,
    shoeHex: 0xf5f1ea,
    cheekHex: 0xeb9da0,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.95,
    hairStyle: "seoul_long",
    glasses: "none",
    prop: "none",
  },
  kr_female_adult_38y: {
    stage: "kr_female_adult_38y",
    skinHex: 0xf1c4aa,
    hairHex: 0x1f1920,
    skirtHex: 0x6e665a,
    sleeveHex: 0xb8b0a2,
    shoeHex: 0x2d2928,
    cheekHex: 0xe29794,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.92,
    hairStyle: "graceful_bun",
    glasses: "none",
    prop: "none",
  },
  kr_female_mid_54y: {
    stage: "kr_female_mid_54y",
    skinHex: 0xeab99e,
    hairHex: 0x3f343c,
    templeStreakHex: 0x94a3b8,
    skirtHex: 0x4c2d3e,
    sleeveHex: 0x7d4f62,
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
  kr_female_senior_68y: {
    stage: "kr_female_senior_68y",
    skinHex: 0xe2b196,
    hairHex: 0x8b93a0,
    templeStreakHex: 0xcbd5e1,
    skirtHex: 0x4b557c,
    sleeveHex: 0x6b729c,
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
  kr_female_elder_83y: {
    stage: "kr_female_elder_83y",
    skinHex: 0xddab90,
    hairHex: 0xeef2f7,
    skirtHex: 0x312e59,
    sleeveHex: 0x5b3b4e,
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
 * Builds articulated procedural Korean female characters across all 8 life stages
 * from an 8-month-old baby (`kr_female_baby_8m`) to an 83-year-old grandmother (*halmeoni*)
 * holding a carved walnut walking cane (`kr_female_elder_83y`), with lifelike breathing & stride motion.
 */
export function buildChibiKoreanFemaleLifeDoll(
  stage: KoreanFemaleLifeStageId,
  maxAnisotropy = 4
): ChibiApsaraDollRig {
  const cfg = FEMALE_CONFIGS[stage];
  const t = createRigTracker();

  const root = new THREE.Group();
  const shadowMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.45, 22)),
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
    new THREE.MeshStandardMaterial({ color: cfg.skinHex, roughness: 0.72, metalness: 0.0 })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.hairHex, roughness: 0.62, metalness: 0.06 })
  );
  const outfitTex = t.trackTex(createFemaleOutfitTexture(stage, maxAnisotropy));
  const outfitMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.72, metalness: 0.04 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.7, metalness: 0.05 })
  );
  const skirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skirtHex, roughness: 0.76, metalness: 0.04 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.44, metalness: 0.12 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "kr_female_baby_8m" ? 0.58 : 0.34,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb2455a, roughness: 0.58, metalness: 0.0 })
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

  const isChimaStage =
    stage === "kr_female_girl_5y" ||
    stage === "kr_female_mid_54y" ||
    stage === "kr_female_senior_68y" ||
    stage === "kr_female_elder_83y";

  if (isChimaStage) {
    // Graceful billowing Korean hanbok chima bell silhouette
    const chimaPts = [
      new THREE.Vector2(0.45, -0.02),
      new THREE.Vector2(0.42, 0.12),
      new THREE.Vector2(0.35, 0.25),
      new THREE.Vector2(0.25, 0.36),
      new THREE.Vector2(0.0, 0.36),
    ];
    const chima = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(chimaPts, 24)), skirtMat);
    chima.position.y = -0.04;
    bodyPivot.add(chima);

    // Subtle silk chest band (high-waisted chima sash)
    const sashHex =
      stage === "kr_female_girl_5y"
        ? 0xfacc15
        : stage === "kr_female_elder_83y"
        ? 0xd9a441
        : 0xc084fc;
    const sash = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.265, 0.028, 8, 22)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: sashHex, roughness: 0.46, metalness: 0.3 }))
    );
    sash.rotation.x = Math.PI / 2;
    sash.position.y = 0.3;
    bodyPivot.add(sash);
  } else {
    const skirt = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.235, 0.315, 0.27, 22)),
      skirtMat
    );
    skirt.position.y = 0.13;
    bodyPivot.add(skirt);
  }

  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.225, 0.26, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.155, 0.03, 8, 20)),
    stage === "kr_female_baby_8m"
      ? skinMat
      : isChimaStage || stage === "kr_female_teen_14y"
      ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.66 }))
      : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.125, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "kr_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "kr_female_teen_14y" || isChimaStage
        ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }))
        : skinMat
    );
    leg.position.y = stage === "kr_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.92, 0.52, 1.28);
    shoe.position.set(0, stage === "kr_female_baby_8m" ? -0.25 : -0.34, 0.045);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.26, 0.62, 0);
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "kr_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    // Traditional saekdong rainbow striped sleeves for 5yo Korean girl
    if (stage === "kr_female_girl_5y") {
      const bandColors = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xf472b6];
      bandColors.forEach((hex, idx) => {
        const band = new THREE.Mesh(
          t.trackGeo(new THREE.CylinderGeometry(0.073, 0.073, 0.032, 12)),
          t.trackMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.66 }))
        );
        band.position.y = -0.11 - idx * 0.03;
        pivot.add(band);
      });
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "kr_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "bokjumeoni") {
    // Traditional embroidered Korean lucky silk pouch (bokjumeoni)
    const pouch = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.078, 12, 12)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.5 }))
    );
    pouch.scale.set(1.0, 1.15, 0.72);
    pouch.position.set(0.02, -0.02, 0.06);
    const knot = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.035, 0.011, 6, 14)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.75 }))
    );
    knot.rotation.x = Math.PI / 2;
    knot.position.set(0.02, 0.055, 0.06);
    hammerPivot.add(pouch, knot);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.16, 0.2, 0.03)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }))
    );
    book.position.set(0, -0.02, 0.06);
    const spine = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.03, 0.2, 0.034)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.5 }))
    );
    spine.position.set(-0.075, -0.02, 0.06);
    hammerPivot.add(book, spine);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildKoreanWalkingCane(t, 0x5c3317, 0.96));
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
    const cheek = new THREE.Mesh(t.trackGeo(new THREE.CircleGeometry(0.078, 12)), cheekMat);
    cheek.position.set(s * 0.215, 0.24, 0.352);
    cheek.rotation.y = s * 0.38;
    headPivot.add(cheek);
  }

  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.032, 10, 8)), skinMat);
  nose.scale.set(0.92, 0.84, 1.12);
  nose.position.set(0, 0.275, 0.38);
  headPivot.add(nose);

  // Stage-specific Korean female hair styles
  if (cfg.hairStyle === "baby_bow") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.028, 0.13, 6)), hairMat);
      wisp.position.set(i * 0.052, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
    // Traditional red silk baesshi daenggi baby ribbon bow
    const bowMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.45 }));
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

    if (cfg.hairStyle === "braids_daenggi" || cfg.hairStyle === "seoul_long") {
      const len = cfg.hairStyle === "seoul_long" ? 0.54 : 0.36;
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

    if (cfg.hairStyle === "braids_daenggi") {
      // Twin traditional red daenggi hair ribbons
      const ribMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.46 }));
      for (const s of [-1, 1] as const) {
        const rib = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.06, 0.2, 0.03)), ribMat);
        rib.position.set(s * 0.36, 0.16, 0.02);
        rib.rotation.z = s * 0.18;
        headPivot.add(rib);
      }
    }

    if (cfg.hairStyle === "braids_daenggi" || cfg.hairStyle === "ponytail" || cfg.hairStyle === "seoul_long") {
      const bangs = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.46, 0.1, 0.08)), hairMat);
      bangs.position.set(0, 0.56, 0.33);
      headPivot.add(bangs);
    }

    if (cfg.hairStyle === "ponytail") {
      const tail = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.085, 0.32, 6, 12)), hairMat);
      tail.position.set(0, 0.48, -0.44);
      tail.rotation.x = 0.35;
      headPivot.add(tail);
    }

    if (cfg.hairStyle === "seoul_long") {
      // Delicate Mugunghwa pearl hair clip
      const clipMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.45 })
      );
      const pearl = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.044, 10, 10)), clipMat);
      pearl.position.set(-0.27, 0.55, 0.25);
      headPivot.add(pearl);
    }

    if (
      cfg.hairStyle === "graceful_bun" ||
      cfg.hairStyle === "salt_pepper_bun" ||
      cfg.hairStyle === "white_bun"
    ) {
      const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.155, 16, 14)), hairMat);
      bun.position.set(0, 0.52, -0.39);
      headPivot.add(bun);
      // Traditional Korean jade binyeo hairpin across the chignon
      const binyeoColor = cfg.hairStyle === "graceful_bun" ? 0xd9a441 : 0x10b981;
      const pin = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.38, 8)),
        t.trackMat(
          new THREE.MeshStandardMaterial({
            color: binyeoColor,
            roughness: 0.24,
            metalness: cfg.hairStyle === "graceful_bun" ? 0.88 : 0.32,
          })
        )
      );
      pin.rotation.z = 0.78;
      pin.position.set(0.08, 0.55, -0.38);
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
        const streak = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.07, 0.18, 0.12)), streakMat);
        streak.position.set(s * 0.35, 0.42, 0.05);
        headPivot.add(streak);
      }
    }
  }

  // Spectacles for 54yo, 68yo, and 83yo
  if (cfg.glasses !== "none") {
    const specMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.glasses === "round_gold" ? 0xca8a04 : 0x64748b,
        roughness: 0.24,
        metalness: 0.9,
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
    const bridge = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.11, 8)), specMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.36, 0.418);
    headPivot.add(bridge);
  }

  // Subtle wisdom lines for 68yo & 83yo grandmothers
  if (stage === "kr_female_senior_68y" || stage === "kr_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8f6249,
        transparent: true,
        opacity: stage === "kr_female_elder_83y" ? 0.42 : 0.24,
      })
    );
    const lines = stage === "kr_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.5 + i * 0.03, 0.374);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "kr_female_senior_68y" || stage === "kr_female_elder_83y";
  const eyeTex = t.trackTex(
    createEyeTexture(
      isElder ? "#59434b" : "#4a2b34",
      isElder ? "#9c8d94" : "#8b5465",
      maxAnisotropy,
      cfg.eyeScale,
      isElder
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

  // Lifelike breathing, subtle posture & synchronized cane-planting kinematics
  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose
  ): void => {
    const breathFreq = stage === "kr_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
    const breathAmp = isElder ? 0.017 : 0.013;
    const breath = Math.sin(timeSec * breathFreq);
    bodyPivot.scale.set(
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.6),
      cfg.bodyScaleY * (1 + breath * breathAmp),
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.6)
    );

    headPivot.rotation.z += Math.sin(timeSec * 0.85 + 0.6) * 0.018;

    if (cfg.prop === "cane") {
      const stride = pose.leftLegX;
      bodyPivot.rotation.x += 0.05;
      hammerPivot.rotation.x = Math.max(
        -0.28,
        Math.min(0.24, -pose.rightArmX * 0.34 + stride * 0.15 + Math.sin(timeSec * 2.0) * 0.03)
      );
      hammerPivot.rotation.z = Math.sin(timeSec * 1.25) * 0.028;
    } else if (cfg.prop === "bokjumeoni") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.4) * 0.22;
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
