import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type ThaiMaleLifeStageId =
  | "th_male_baby_8m"
  | "th_male_boy_5y"
  | "th_male_teen_14y"
  | "th_male_young_23y"
  | "th_male_adult_38y"
  | "th_male_mid_54y"
  | "th_male_senior_69y"
  | "th_male_elder_83y";

export type ThaiFemaleLifeStageId =
  | "th_female_baby_8m"
  | "th_female_girl_5y"
  | "th_female_teen_14y"
  | "th_female_young_22y"
  | "th_female_adult_38y"
  | "th_female_mid_54y"
  | "th_female_senior_68y"
  | "th_female_elder_83y";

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
    const rx = Math.round(79 * sizeFactor);
    const ry = Math.round((isElder ? 79 : 89) * sizeFactor);

    // Warm sclera
    ctx.fillStyle = "rgba(253,249,245,0.93)";
    ctx.beginPath();
    ctx.ellipse(128, 130, rx * 1.08, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft curved Thai upper lash arc
    ctx.strokeStyle = "#171217";
    ctx.lineWidth = isElder ? 9.5 : 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 1.04, ry * 0.92, 0, Math.PI * 1.11, Math.PI * 1.89);
    ctx.stroke();

    // Warm dark-brown iris
    const iris = ctx.createRadialGradient(128, 122, 12, 128, 134, ry * 0.82);
    iris.addColorStop(0, "#100b0c");
    iris.addColorStop(0.55, irisColor);
    iris.addColorStop(0.88, edgeColor);
    iris.addColorStop(1, "#181014");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, rx * 0.78, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = "#070508";
    ctx.beginPath();
    ctx.ellipse(128, 128, rx * 0.42, ry * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dual friendly catchlights
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(104, 98, (isElder ? 13 : 17.5) * sizeFactor, 0, Math.PI * 2);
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

function drawLaiThaiBorder(
  ctx: CanvasRenderingContext2D,
  yStart: number,
  height: number,
  baseHex = "#ca8a04",
  motifHex = "#fef08a"
): void {
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, yStart, 256, height);
  ctx.fillStyle = "#713f12";
  ctx.fillRect(0, yStart + 3, 256, 3);
  ctx.fillRect(0, yStart + height - 6, 256, 3);
  ctx.fillStyle = motifHex;
  const cy = yStart + height * 0.55;
  for (let x = 16; x < 256; x += 28) {
    // Stylized Kranok flame diamond motif
    ctx.beginPath();
    ctx.moveTo(x, cy - 11);
    ctx.lineTo(x + 9, cy + 2);
    ctx.lineTo(x, cy + 9);
    ctx.lineTo(x - 9, cy + 2);
    ctx.closePath();
    ctx.fill();
  }
}

function drawRatchaphruekBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  petalHex = "#fde047",
  centerHex = "#ca8a04"
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petalHex;
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(a) * rad * 0.56,
      Math.sin(a) * rad * 0.56,
      rad * 0.42,
      rad * 0.3,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = centerHex;
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPhraratchathanPlacket(
  ctx: CanvasRenderingContext2D,
  placketHex: string,
  buttonHex = "#facc15"
): void {
  ctx.fillStyle = placketHex;
  ctx.fillRect(115, 0, 26, 256);
  ctx.fillStyle = buttonHex;
  for (let y = 26; y <= 214; y += 38) {
    ctx.beginPath();
    ctx.arc(128, y, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawThaiSilkGrid(
  ctx: CanvasRenderingContext2D,
  strokeHex = "rgba(254,240,138,0.18)"
): void {
  ctx.strokeStyle = strokeHex;
  ctx.lineWidth = 2;
  for (let i = -256; i < 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.moveTo(i + 256, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }
}

function createMaleOutfitTexture(
  stage: ThaiMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "th_male_baby_8m") {
      // Soft golden-cream baby silk romper with Ratchaphruek blossom bib
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(0, 0, 256, 256);
      drawLaiThaiBorder(ctx, 212, 44, "#d97706", "#fef9c3");
      ctx.fillStyle = "#fffdf5";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 144, 30);
      ctx.fill();
      ctx.strokeStyle = "#ca8a04";
      ctx.lineWidth = 5;
      ctx.stroke();
      drawRatchaphruekBlossom(ctx, 128, 86, 30, "#facc15", "#a16207");
    } else if (stage === "th_male_boy_5y") {
      // Festive royal-gold & navy Suea Phraratchathan boy's tunic
      ctx.fillStyle = "#1e40af";
      ctx.fillRect(0, 0, 256, 256);
      drawThaiSilkGrid(ctx, "rgba(253,224,71,0.2)");
      drawLaiThaiBorder(ctx, 210, 46, "#d97706", "#fef08a");
      drawPhraratchathanPlacket(ctx, "#1e3a8a", "#fde047");
    } else if (stage === "th_male_teen_14y") {
      // Classic Thai student uniform: crisp white shirt, black pocket emblem, dark belt
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(118, 0, 20, 224);
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(128, 48, 4.5, 0, Math.PI * 2);
      ctx.arc(128, 96, 4.5, 0, Math.PI * 2);
      ctx.arc(128, 144, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // Embroidered school initials patch on chest
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(156, 62, 30, 12);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(156, 78, 30, 6);
      // Black school belt with brass buckle
      ctx.fillStyle = "#18181b";
      ctx.fillRect(0, 218, 256, 38);
      ctx.fillStyle = "#eab308";
      ctx.fillRect(112, 222, 32, 30);
    } else if (stage === "th_male_young_23y") {
      // Contemporary Bangkok teal-indigo silk Suea Phraratchathan shirt
      ctx.fillStyle = "#0f766e";
      ctx.fillRect(0, 0, 256, 256);
      drawThaiSilkGrid(ctx, "rgba(204,251,241,0.16)");
      drawLaiThaiBorder(ctx, 216, 40, "#0d9488", "#fef08a");
      drawPhraratchathanPlacket(ctx, "#115e59", "#facc15");
    } else if (stage === "th_male_adult_38y") {
      // Dignified champagne-ivory Thai silk royal tunic (Suea Phraratchathan)
      ctx.fillStyle = "#f5ecd8";
      ctx.fillRect(0, 0, 256, 256);
      drawThaiSilkGrid(ctx, "rgba(180,83,9,0.14)");
      drawLaiThaiBorder(ctx, 214, 42, "#ca8a04", "#fef9c3");
      drawPhraratchathanPlacket(ctx, "#e9dcc0", "#ca8a04");
      // Gold waist sash accent
      ctx.fillStyle = "#b45309";
      ctx.fillRect(0, 198, 256, 16);
    } else if (stage === "th_male_mid_54y") {
      // Traditional northern Thai indigo Mor Hom woven cotton shirt with subtle white stitching
      ctx.fillStyle = "#1e3a5f";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(226,232,240,0.2)";
      ctx.lineWidth = 2;
      for (let y = 24; y < 256; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      drawPhraratchathanPlacket(ctx, "#172b47", "#e2e8f0");
      // Two front utility pockets typical of Mor Hom
      ctx.strokeStyle = "rgba(226,232,240,0.4)";
      ctx.strokeRect(42, 134, 46, 52);
      ctx.strokeRect(168, 134, 46, 52);
    } else if (stage === "th_male_senior_69y") {
      // Serene ivory silk Raj Pattern tunic with golden diagonal shoulder sash
      ctx.fillStyle = "#f7f3ea";
      ctx.fillRect(0, 0, 256, 256);
      drawLaiThaiBorder(ctx, 216, 40, "#ca8a04", "#fef08a");
      drawPhraratchathanPlacket(ctx, "#ebe4d6", "#ca8a04");
      ctx.fillStyle = "rgba(217,119,6,0.78)";
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(74, 0);
      ctx.lineTo(256, 178);
      ctx.lineTo(256, 228);
      ctx.lineTo(0, 62);
      ctx.closePath();
      ctx.fill();
    } else {
      // 83yo Thai grandfather (Khun Pu): warm ivory tunic & woven maroon Pha Khao Ma sash
      ctx.fillStyle = "#f4efe6";
      ctx.fillRect(0, 0, 256, 256);
      drawPhraratchathanPlacket(ctx, "#e7dfd2", "#92400e");
      // Checkered Pha Khao Ma woven shoulder scarf drape
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(0, 0, 66, 256);
      ctx.fillRect(190, 0, 66, 256);
      ctx.fillStyle = "#f59e0b";
      for (let y = 16; y < 256; y += 36) {
        ctx.fillRect(0, y, 66, 6);
        ctx.fillRect(190, y, 66, 6);
      }
      ctx.fillStyle = "#fef3c7";
      for (let x = 16; x < 60; x += 22) {
        ctx.fillRect(x, 0, 4, 256);
        ctx.fillRect(190 + x, 0, 4, 256);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createFemaleOutfitTexture(
  stage: ThaiFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "th_female_baby_8m") {
      // Soft orchid-pink baby Thai silk dress with Ratchaphruek blossom bib
      ctx.fillStyle = "#f9a8d4";
      ctx.fillRect(0, 0, 256, 256);
      drawLaiThaiBorder(ctx, 210, 46, "#eab308", "#fef9c3");
      ctx.fillStyle = "#fff7fb";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 142, 30);
      ctx.fill();
      ctx.strokeStyle = "#db2777";
      ctx.lineWidth = 5;
      ctx.stroke();
      drawRatchaphruekBlossom(ctx, 128, 86, 29, "#facc15", "#be185d");
    } else if (stage === "th_female_girl_5y") {
      // Festive pink-gold Chut Thai with diagonal golden silk Sabai
      ctx.fillStyle = "#ec4899";
      ctx.fillRect(0, 0, 256, 256);
      drawThaiSilkGrid(ctx, "rgba(254,240,138,0.28)");
      drawLaiThaiBorder(ctx, 208, 48, "#d97706", "#fef08a");
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(86, 0);
      ctx.lineTo(256, 178);
      ctx.lineTo(256, 238);
      ctx.lineTo(0, 74);
      ctx.closePath();
      ctx.fill();
    } else if (stage === "th_female_teen_14y") {
      // Classic Thai student uniform: crisp white blouse with navy ribbon bow
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#1e3a5f";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(128, 72);
      ctx.closePath();
      ctx.fill();
      // Classic Thai student ribbon bow
      ctx.fillStyle = "#1e3a8a";
      ctx.beginPath();
      ctx.moveTo(128, 70);
      ctx.lineTo(94, 108);
      ctx.lineTo(128, 92);
      ctx.lineTo(162, 108);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(128, 76, 10, 0, Math.PI * 2);
      ctx.fill();
      // School belt hem
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 224, 256, 32);
    } else if (stage === "th_female_young_22y") {
      // Graceful turquoise-gold Chut Thai Chakkri silk Sabai
      ctx.fillStyle = "#0d9488";
      ctx.fillRect(0, 0, 256, 256);
      drawThaiSilkGrid(ctx, "rgba(254,240,138,0.24)");
      drawLaiThaiBorder(ctx, 212, 44, "#ca8a04", "#fef9c3");
      ctx.fillStyle = "rgba(250,204,21,0.85)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(92, 0);
      ctx.lineTo(256, 184);
      ctx.lineTo(256, 240);
      ctx.lineTo(0, 72);
      ctx.closePath();
      ctx.fill();
    } else if (stage === "th_female_adult_38y") {
      // Regal lotus-rose & antique gold Chut Thai Borom Phiman
      ctx.fillStyle = "#be185d";
      ctx.fillRect(0, 0, 256, 256);
      drawThaiSilkGrid(ctx, "rgba(253,224,71,0.24)");
      drawLaiThaiBorder(ctx, 212, 44, "#b45309", "#fef08a");
      ctx.fillStyle = "#d97706";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(88, 0);
      ctx.lineTo(256, 178);
      ctx.lineTo(256, 232);
      ctx.lineTo(0, 68);
      ctx.closePath();
      ctx.fill();
      drawRatchaphruekBlossom(ctx, 64, 154, 16, "#fef08a", "#92400e");
    } else if (stage === "th_female_mid_54y") {
      // Refined emerald-teal Pha Mai silk blouse with subtle Lai Thai cuffs
      ctx.fillStyle = "#065f46";
      ctx.fillRect(0, 0, 256, 256);
      drawThaiSilkGrid(ctx, "rgba(253,224,71,0.18)");
      drawLaiThaiBorder(ctx, 212, 44, "#ca8a04", "#fef08a");
      drawPhraratchathanPlacket(ctx, "#064e3b", "#fde047");
    } else if (stage === "th_female_senior_68y") {
      // Serene warm-cream & antique-gold Lanna/Thai silk jacket with Sabai drape
      ctx.fillStyle = "#f7f1e3";
      ctx.fillRect(0, 0, 256, 256);
      drawLaiThaiBorder(ctx, 214, 42, "#ca8a04", "#fef08a");
      ctx.fillStyle = "rgba(180,83,9,0.72)";
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(78, 0);
      ctx.lineTo(256, 182);
      ctx.lineTo(256, 232);
      ctx.lineTo(0, 72);
      ctx.closePath();
      ctx.fill();
    } else {
      // 83yo Thai grandmother (Khun Ya): soft ivory-silver silk blouse & maroon Sabai fold
      ctx.fillStyle = "#f4efe6";
      ctx.fillRect(0, 0, 256, 256);
      drawLaiThaiBorder(ctx, 214, 42, "#7f1d1d", "#fde68a");
      ctx.fillStyle = "rgba(127,29,29,0.74)";
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(80, 0);
      ctx.lineTo(256, 180);
      ctx.lineTo(256, 232);
      ctx.lineTo(0, 72);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 68);
      ctx.lineTo(256, 226);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function buildThaiWalkingCane(
  t: RigTracker,
  woodHex: number,
  heightScale = 1.0
): THREE.Group {
  const caneGroup = new THREE.Group();
  const woodMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: woodHex, roughness: 0.34, metalness: 0.08 })
  );
  const darkBandMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b2112, roughness: 0.5, metalness: 0.06 })
  );
  const brassMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe3b13c, roughness: 0.2, metalness: 0.92 })
  );
  const rubberMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.88, metalness: 0.02 })
  );

  const shaftLen = 0.93 * heightScale;
  const shaft = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.026, 0.022, shaftLen, 14)),
    woodMat
  );
  shaft.position.set(0.04, -0.34 * heightScale, 0.09);
  caneGroup.add(shaft);

  for (const frac of [0.06, -0.2, -0.46]) {
    const ring = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.0268, 0.0056, 6, 14)),
      frac === 0.06 || frac === -0.46 ? brassMat : darkBandMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0.04, frac * heightScale, 0.09);
    caneGroup.add(ring);
  }

  const handle = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.072, 0.025, 10, 20, Math.PI)),
    woodMat
  );
  handle.position.set(0.04, 0.125 * heightScale, 0.018);
  handle.rotation.y = Math.PI / 2;
  caneGroup.add(handle);

  const knob = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.027, 10, 10)), brassMat);
  knob.position.set(0.04, 0.125 * heightScale, -0.054);
  caneGroup.add(knob);

  const neckCollar = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.029, 0.028, 0.048, 12)),
    brassMat
  );
  neckCollar.position.set(0.04, 0.09 * heightScale, 0.09);
  caneGroup.add(neckCollar);

  const ferrule = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.023, 0.026, 0.064, 12)),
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
  stage: ThaiMaleLifeStageId;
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
    | "boy_crop"
    | "teen_short"
    | "young_part"
    | "adult_sweep"
    | "mid_gray"
    | "senior_silver"
    | "elder_white";
  glasses: "none" | "wire" | "round_gold";
  facialHair: "none" | "stache" | "stache_beard";
  prop: "none" | "luk_khang" | "school_strap" | "cane";
}

const MALE_CONFIGS: Record<ThaiMaleLifeStageId, MaleStageConfig> = {
  th_male_baby_8m: {
    stage: "th_male_baby_8m",
    skinHex: 0xf1c29d,
    hairHex: 0x1a1418,
    pantsHex: 0xfde68a,
    sleeveHex: 0xfde68a,
    shoeHex: 0xfffbeb,
    cheekHex: 0xf09294,
    bodyScaleY: 0.78,
    bodyScaleXZ: 1.07,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_wisps",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  th_male_boy_5y: {
    stage: "th_male_boy_5y",
    skinHex: 0xebb890,
    hairHex: 0x161317,
    pantsHex: 0xca8a04,
    sleeveHex: 0x1e40af,
    shoeHex: 0x451a03,
    cheekHex: 0xe88e8e,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.04,
    hairStyle: "boy_crop",
    glasses: "none",
    facialHair: "none",
    prop: "luk_khang",
  },
  th_male_teen_14y: {
    stage: "th_male_teen_14y",
    skinHex: 0xe6b087,
    hairHex: 0x151216,
    pantsHex: 0x1e293b,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x18181b,
    cheekHex: 0xe08c87,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.97,
    hairStyle: "teen_short",
    glasses: "none",
    facialHair: "none",
    prop: "school_strap",
  },
  th_male_young_23y: {
    stage: "th_male_young_23y",
    skinHex: 0xe1a980,
    hairHex: 0x171418,
    pantsHex: 0x1e293b,
    sleeveHex: 0x0f766e,
    shoeHex: 0x291d16,
    cheekHex: 0xda8780,
    bodyScaleY: 1.04,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "young_part",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  th_male_adult_38y: {
    stage: "th_male_adult_38y",
    skinHex: 0xdca177,
    hairHex: 0x1a1618,
    pantsHex: 0x1e3a5f,
    sleeveHex: 0xf5ecd8,
    shoeHex: 0x211914,
    cheekHex: 0xd28179,
    bodyScaleY: 1.05,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "adult_sweep",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  th_male_mid_54y: {
    stage: "th_male_mid_54y",
    skinHex: 0xd49970,
    hairHex: 0x302e32,
    templeStreakHex: 0x9ca3af,
    pantsHex: 0x1e293b,
    sleeveHex: 0x1e3a5f,
    shoeHex: 0x29211d,
    cheekHex: 0xcb7c73,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    glasses: "wire",
    facialHair: "stache",
    prop: "none",
  },
  th_male_senior_69y: {
    stage: "th_male_senior_69y",
    skinHex: 0xcd926a,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    pantsHex: 0x713f12,
    sleeveHex: 0xf7f3ea,
    shoeHex: 0x451a03,
    cheekHex: 0xc2776e,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_silver",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  th_male_elder_83y: {
    stage: "th_male_elder_83y",
    skinHex: 0xc68c65,
    hairHex: 0xf1f5f9,
    pantsHex: 0x7f1d1d,
    sleeveHex: 0xf4efe6,
    shoeHex: 0x5c3317,
    cheekHex: 0xba746a,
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
 * Builds articulated procedural Thai male characters across all 8 life stages
 * from an 8-month-old baby (`th_male_baby_8m`) to an 83-year-old grandfather (*Khun Pu*)
 * holding a carved teakwood walking cane (`th_male_elder_83y`), with lifelike breathing & stride motion.
 */
export function buildChibiThaiMaleLifeDoll(
  stage: ThaiMaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.76, metalness: 0.05 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.72, metalness: 0.05 })
  );
  const pantsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.pantsHex, roughness: 0.78, metalness: 0.04 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.44, metalness: 0.14 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "th_male_baby_8m" ? 0.56 : 0.28,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x923d42, roughness: 0.6, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.16,
      roughness: 0.24,
      metalness: 0.48,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xd97706,
      emissiveIntensity: 0.14,
      roughness: 0.26,
      metalness: 0.42,
    })
  );

  const isChongKrabenStage =
    stage === "th_male_boy_5y" ||
    stage === "th_male_adult_38y" ||
    stage === "th_male_senior_69y" ||
    stage === "th_male_elder_83y";

  if (isChongKrabenStage) {
    const chongPts = [
      new THREE.Vector2(0.36, -0.02),
      new THREE.Vector2(0.38, 0.13),
      new THREE.Vector2(0.33, 0.26),
      new THREE.Vector2(0.25, 0.35),
      new THREE.Vector2(0.0, 0.35),
    ];
    const chong = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(chongPts, 22)), pantsMat);
    chong.position.y = -0.04;
    bodyPivot.add(chong);
    const sash = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.27, 0.036, 8, 22)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: stage === "th_male_elder_83y" ? 0xf59e0b : 0xca8a04,
          roughness: 0.4,
          metalness: 0.52,
        })
      )
    );
    sash.rotation.x = Math.PI / 2;
    sash.position.y = 0.27;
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

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.16, 0.032, 8, 20)),
    stage === "th_male_baby_8m" ? skinMat : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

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

  // Checkered Pha Khao Ma back panel for 83yo Khun Pu
  if (stage === "th_male_elder_83y") {
    const scarfBack = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.46, 0.44, 0.1)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.72 }))
    );
    scarfBack.position.set(0, 0.49, -0.2);
    bodyPivot.add(scarfBack);
  }

  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "th_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "th_male_teen_14y" ? skinMat : pantsMat
    );
    leg.position.y = stage === "th_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.32);
    shoe.position.set(0, stage === "th_male_baby_8m" ? -0.25 : -0.34, 0.045);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.275, 0.62, 0);
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "th_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    if (stage === "th_male_boy_5y" || stage === "th_male_adult_38y" || stage === "th_male_senior_69y") {
      const cuff = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.076, 0.076, 0.036, 12)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.28, metalness: 0.78 }))
      );
      cuff.position.y = -0.22;
      pivot.add(cuff);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "th_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "luk_khang") {
    // Traditional Thai wooden spinning top (luk khang) for 5yo boy
    const topCone = new THREE.Mesh(
      t.trackGeo(new THREE.ConeGeometry(0.072, 0.11, 14)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.34, metalness: 0.12 }))
    );
    topCone.rotation.x = Math.PI;
    topCone.position.set(0.02, -0.02, 0.06);
    const band = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.074, 0.07, 0.028, 14)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.26, metalness: 0.45 }))
    );
    band.position.set(0.02, 0.02, 0.06);
    const pin = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.055, 8)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.2, metalness: 0.9 }))
    );
    pin.position.set(0.02, 0.055, 0.06);
    hammerPivot.add(topCone, band, pin);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildThaiWalkingCane(t, 0x733e1c, 1.0));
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
  nose.scale.set(0.95, 0.85, 1.15);
  nose.position.set(0, 0.275, 0.385);
  headPivot.add(nose);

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

    if (
      cfg.hairStyle === "boy_crop" ||
      cfg.hairStyle === "teen_short" ||
      cfg.hairStyle === "young_part" ||
      cfg.hairStyle === "adult_sweep"
    ) {
      const count = cfg.hairStyle === "adult_sweep" ? 2 : 3;
      for (let i = -count; i <= count; i += 1) {
        const len = cfg.hairStyle === "young_part" ? 0.145 : 0.115;
        const lock = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.062, len, 6)), hairMat);
        lock.position.set(i * 0.088, 0.65 - Math.abs(i) * 0.024, 0.25 - Math.abs(i) * 0.03);
        lock.rotation.x = 0.62;
        lock.rotation.z = -i * 0.18;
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

  if (stage === "th_male_senior_69y" || stage === "th_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x7c503a,
        transparent: true,
        opacity: stage === "th_male_elder_83y" ? 0.45 : 0.26,
      })
    );
    const lines = stage === "th_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.505 + i * 0.032, 0.378);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "th_male_senior_69y" || stage === "th_male_elder_83y";
  const eyeTex = t.trackTex(
    createEyeTexture(
      isElder ? "#4b382f" : "#35221a",
      isElder ? "#907f75" : "#664636",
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

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose
  ): void => {
    const breathFreq = stage === "th_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
    const breathAmp = isElder ? 0.018 : 0.014;
    const breath = Math.sin(timeSec * breathFreq);
    bodyPivot.scale.set(
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.65),
      cfg.bodyScaleY * (1 + breath * breathAmp),
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.65)
    );

    headPivot.rotation.z += Math.sin(timeSec * 0.9) * 0.018;

    if (cfg.prop === "cane") {
      const stride = pose.leftLegX;
      bodyPivot.rotation.x += 0.055;
      hammerPivot.rotation.x = Math.max(
        -0.28,
        Math.min(0.24, -pose.rightArmX * 0.35 + stride * 0.16 + Math.sin(timeSec * 2.1) * 0.03)
      );
      hammerPivot.rotation.z = Math.sin(timeSec * 1.3) * 0.03;
    } else if (cfg.prop === "luk_khang") {
      hammerPivot.rotation.y = timeSec * 4.6;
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
  stage: ThaiFemaleLifeStageId;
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
    | "braids_ribbon"
    | "ponytail"
    | "long_flower"
    | "chignon_gold"
    | "jasmine_bun"
    | "salt_pepper_bun"
    | "white_bun";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "malai" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<ThaiFemaleLifeStageId, FemaleStageConfig> = {
  th_female_baby_8m: {
    stage: "th_female_baby_8m",
    skinHex: 0xf4c8a6,
    hairHex: 0x1d161b,
    skirtHex: 0xf9a8d4,
    sleeveHex: 0xf9a8d4,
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
  th_female_girl_5y: {
    stage: "th_female_girl_5y",
    skinHex: 0xefbf98,
    hairHex: 0x19141b,
    skirtHex: 0xdb2777,
    sleeveHex: 0xec4899,
    shoeHex: 0xfacc15,
    cheekHex: 0xf0929c,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.05,
    hairStyle: "braids_ribbon",
    glasses: "none",
    prop: "malai",
  },
  th_female_teen_14y: {
    stage: "th_female_teen_14y",
    skinHex: 0xeab68e,
    hairHex: 0x16121a,
    skirtHex: 0x1e3a5f,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x18181b,
    cheekHex: 0xe88e94,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "ponytail",
    glasses: "none",
    prop: "notebook",
  },
  th_female_young_22y: {
    stage: "th_female_young_22y",
    skinHex: 0xe6b088,
    hairHex: 0x18131a,
    skirtHex: 0x0f766e,
    sleeveHex: 0x0d9488,
    shoeHex: 0xca8a04,
    cheekHex: 0xe48a8d,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.96,
    hairStyle: "long_flower",
    glasses: "none",
    prop: "none",
  },
  th_female_adult_38y: {
    stage: "th_female_adult_38y",
    skinHex: 0xe0a87e,
    hairHex: 0x1b151a,
    skirtHex: 0x9d174d,
    sleeveHex: 0xbe185d,
    shoeHex: 0x713f12,
    cheekHex: 0xdc8584,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.92,
    hairStyle: "chignon_gold",
    glasses: "none",
    prop: "none",
  },
  th_female_mid_54y: {
    stage: "th_female_mid_54y",
    skinHex: 0xd89f76,
    hairHex: 0x352e34,
    templeStreakHex: 0x9ca3af,
    skirtHex: 0x064e3b,
    sleeveHex: 0x065f46,
    shoeHex: 0x2c2422,
    cheekHex: 0xd27f7d,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.99,
    headScale: 0.96,
    eyeScale: 0.9,
    hairStyle: "jasmine_bun",
    glasses: "wire",
    prop: "none",
  },
  th_female_senior_68y: {
    stage: "th_female_senior_68y",
    skinHex: 0xd0976f,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    skirtHex: 0x4c1d45,
    sleeveHex: 0xf7f1e3,
    shoeHex: 0x5c3317,
    cheekHex: 0xc87b76,
    bodyScaleY: 0.95,
    bodyScaleXZ: 0.99,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "salt_pepper_bun",
    glasses: "round_gold",
    prop: "none",
  },
  th_female_elder_83y: {
    stage: "th_female_elder_83y",
    skinHex: 0xc99068,
    hairHex: 0xf1f5f9,
    skirtHex: 0x5b1d2e,
    sleeveHex: 0xf4efe6,
    shoeHex: 0x5c3317,
    cheekHex: 0xc07670,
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
 * Builds articulated procedural Thai female characters across all 8 life stages
 * from an 8-month-old baby (`th_female_baby_8m`) to an 83-year-old grandmother (*Khun Ya*)
 * holding a carved rosewood walking cane (`th_female_elder_83y`), with lifelike breathing & stride motion.
 */
export function buildChibiThaiFemaleLifeDoll(
  stage: ThaiFemaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.72, metalness: 0.05 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.7, metalness: 0.06 })
  );
  const skirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skirtHex, roughness: 0.76, metalness: 0.05 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.44, metalness: 0.14 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "th_female_baby_8m" ? 0.56 : 0.34,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb2455a, roughness: 0.58, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.16,
      roughness: 0.24,
      metalness: 0.52,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xd97706,
      emissiveIntensity: 0.14,
      roughness: 0.26,
      metalness: 0.42,
    })
  );

  const isPhaSinhStage =
    stage === "th_female_girl_5y" ||
    stage === "th_female_young_22y" ||
    stage === "th_female_adult_38y" ||
    stage === "th_female_mid_54y" ||
    stage === "th_female_senior_68y" ||
    stage === "th_female_elder_83y";

  if (isPhaSinhStage) {
    // Traditional wrapped Thai Pha Sinh silk tube skirt silhouette
    const sinhPts = [
      new THREE.Vector2(0.39, -0.02),
      new THREE.Vector2(0.37, 0.12),
      new THREE.Vector2(0.32, 0.25),
      new THREE.Vector2(0.24, 0.36),
      new THREE.Vector2(0.0, 0.36),
    ];
    const sinh = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(sinhPts, 24)), skirtMat);
    sinh.position.y = -0.04;
    bodyPivot.add(sinh);

    const goldHem = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.38, 0.022, 8, 24)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: stage === "th_female_elder_83y" ? 0xca8a04 : 0xfacc15,
          roughness: 0.32,
          metalness: 0.68,
        })
      )
    );
    goldHem.rotation.x = Math.PI / 2;
    goldHem.position.y = 0.0;
    bodyPivot.add(goldHem);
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
    stage === "th_female_baby_8m" ? skinMat : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  // Flowing golden silk Sabai sash behind shoulder
  if (stage === "th_female_young_22y" || stage === "th_female_adult_38y" || stage === "th_female_elder_83y") {
    const sabai = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.14, 0.5, 0.04)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: stage === "th_female_elder_83y" ? 0x7f1d1d : 0xfacc15,
          roughness: 0.42,
          metalness: stage === "th_female_elder_83y" ? 0.16 : 0.46,
        })
      )
    );
    sabai.position.set(0, -0.22, -0.06);
    sabai.rotation.z = 0.16;
    leftRibbonPivot.add(sabai);
  }

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.125, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "th_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "th_female_teen_14y"
        ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }))
        : skinMat
    );
    leg.position.y = stage === "th_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.92, 0.52, 1.28);
    shoe.position.set(0, stage === "th_female_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "th_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    if (isPhaSinhStage) {
      const bangle = new THREE.Mesh(
        t.trackGeo(new THREE.TorusGeometry(0.068, 0.011, 6, 14)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 }))
      );
      bangle.rotation.x = Math.PI / 2;
      bangle.position.y = -0.255;
      pivot.add(bangle);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "th_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "malai") {
    // Traditional Thai white jasmine & marigold flower garland (Phuang Malai)
    const ring = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.058, 0.018, 8, 16)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }))
    );
    ring.position.set(0.01, -0.02, 0.06);
    const tail = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.026, 8, 8)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 }))
    );
    tail.position.set(0.01, -0.085, 0.06);
    hammerPivot.add(ring, tail);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.16, 0.2, 0.03)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }))
    );
    book.position.set(0, -0.02, 0.06);
    const spine = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.03, 0.2, 0.034)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 }))
    );
    spine.position.set(-0.075, -0.02, 0.06);
    hammerPivot.add(book, spine);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildThaiWalkingCane(t, 0x5c3317, 0.96));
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

  if (cfg.hairStyle === "baby_bow") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.028, 0.13, 6)), hairMat);
      wisp.position.set(i * 0.052, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
    const bowMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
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

    if (cfg.hairStyle === "braids_ribbon" || cfg.hairStyle === "long_flower") {
      const len = cfg.hairStyle === "long_flower" ? 0.54 : 0.36;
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

    if (cfg.hairStyle === "braids_ribbon") {
      const ribMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 }));
      for (const s of [-1, 1] as const) {
        const rib = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.06, 0.18, 0.03)), ribMat);
        rib.position.set(s * 0.36, 0.16, 0.02);
        rib.rotation.z = s * 0.18;
        headPivot.add(rib);
      }
    }

    if (cfg.hairStyle === "ponytail") {
      const tail = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.085, 0.32, 6, 12)), hairMat);
      tail.position.set(0, 0.48, -0.44);
      tail.rotation.x = 0.35;
      headPivot.add(tail);
    }

    if (cfg.hairStyle === "long_flower") {
      // Golden Ratchaphruek hair flower accent
      const flw = new THREE.Mesh(
        t.trackGeo(new THREE.SphereGeometry(0.052, 10, 10)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 }))
      );
      flw.position.set(-0.28, 0.54, 0.24);
      headPivot.add(flw);
    }

    if (
      cfg.hairStyle === "chignon_gold" ||
      cfg.hairStyle === "jasmine_bun" ||
      cfg.hairStyle === "salt_pepper_bun" ||
      cfg.hairStyle === "white_bun"
    ) {
      const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.155, 16, 14)), hairMat);
      bun.position.set(0, 0.51, -0.39);
      headPivot.add(bun);

      if (cfg.hairStyle === "jasmine_bun") {
        const garland = new THREE.Mesh(
          t.trackGeo(new THREE.TorusGeometry(0.145, 0.026, 8, 16)),
          t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }))
        );
        garland.position.set(0, 0.51, -0.34);
        headPivot.add(garland);
      } else {
        const pin = new THREE.Mesh(
          t.trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.38, 8)),
          t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.22, metalness: 0.9 }))
        );
        pin.rotation.z = 0.78;
        pin.position.set(0.08, 0.55, -0.38);
        headPivot.add(pin);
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

  if (stage === "th_female_senior_68y" || stage === "th_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x7c503a,
        transparent: true,
        opacity: stage === "th_female_elder_83y" ? 0.42 : 0.24,
      })
    );
    const lines = stage === "th_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.5 + i * 0.03, 0.374);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "th_female_senior_68y" || stage === "th_female_elder_83y";
  const eyeTex = t.trackTex(
    createEyeTexture(
      isElder ? "#564042" : "#45292d",
      isElder ? "#978686" : "#7e4d52",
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

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose
  ): void => {
    const breathFreq = stage === "th_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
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
    } else if (cfg.prop === "malai") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.2) * 0.2;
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
