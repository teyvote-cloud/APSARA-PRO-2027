import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type IndianMaleLifeStageId =
  | "in_male_baby_8m"
  | "in_male_boy_5y"
  | "in_male_teen_14y"
  | "in_male_young_23y"
  | "in_male_adult_38y"
  | "in_male_mid_54y"
  | "in_male_senior_69y"
  | "in_male_elder_83y";

export type IndianFemaleLifeStageId =
  | "in_female_baby_8m"
  | "in_female_girl_5y"
  | "in_female_teen_14y"
  | "in_female_young_22y"
  | "in_female_adult_38y"
  | "in_female_mid_54y"
  | "in_female_senior_68y"
  | "in_female_elder_83y";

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
    const rx = Math.round(80 * sizeFactor);
    const ry = Math.round((isElder ? 80 : 90) * sizeFactor);

    // Warm sclera
    ctx.fillStyle = "rgba(253,249,244,0.94)";
    ctx.beginPath();
    ctx.ellipse(128, 130, rx * 1.09, ry * 0.97, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive dark kohl-lined upper lash arc
    ctx.strokeStyle = "#161016";
    ctx.lineWidth = isElder ? 10 : 15;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 1.05, ry * 0.93, 0, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Deep warm-brown iris
    const iris = ctx.createRadialGradient(128, 122, 12, 128, 134, ry * 0.82);
    iris.addColorStop(0, "#0f090a");
    iris.addColorStop(0.55, irisColor);
    iris.addColorStop(0.88, edgeColor);
    iris.addColorStop(1, "#180f12");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, rx * 0.79, ry * 0.83, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = "#060408";
    ctx.beginPath();
    ctx.ellipse(128, 128, rx * 0.43, ry * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dual warm catchlights for lifelike presence
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(104, 98, (isElder ? 13 : 18) * sizeFactor, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(152, 152, (isElder ? 6 : 8.5) * sizeFactor, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function drawZariGoldBorder(
  ctx: CanvasRenderingContext2D,
  yStart: number,
  height: number,
  accentHex = "#f59e0b",
  diamondHex = "#fef08a"
): void {
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, yStart, 256, height);
  ctx.fillStyle = "#78350f";
  ctx.fillRect(0, yStart + 3, 256, 3);
  ctx.fillRect(0, yStart + height - 6, 256, 3);
  ctx.fillStyle = diamondHex;
  const cy = yStart + height * 0.5;
  for (let x = 16; x < 256; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, cy - 8);
    ctx.lineTo(x + 9, cy);
    ctx.lineTo(x, cy + 8);
    ctx.lineTo(x - 9, cy);
    ctx.closePath();
    ctx.fill();
  }
}

function drawMarigoldLotus(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  petalHex = "#fb923c",
  centerHex = "#fef08a"
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petalHex;
  for (let p = 0; p < 8; p += 1) {
    const a = (p / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(a) * rad * 0.56,
      Math.sin(a) * rad * 0.56,
      rad * 0.42,
      rad * 0.24,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = centerHex;
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKurtaPlacket(
  ctx: CanvasRenderingContext2D,
  placketHex: string,
  buttonHex = "#fbbf24"
): void {
  // Mandarin collar neckline opening
  ctx.fillStyle = placketHex;
  ctx.fillRect(114, 0, 28, 126);
  ctx.strokeStyle = "#d97706";
  ctx.lineWidth = 3;
  ctx.strokeRect(114, 0, 28, 126);
  ctx.fillStyle = buttonHex;
  for (let y = 26; y <= 110; y += 28) {
    ctx.beginPath();
    ctx.arc(128, y, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPaisleyDotGrid(
  ctx: CanvasRenderingContext2D,
  color: string,
  yMax = 210
): void {
  ctx.fillStyle = color;
  for (let y = 34; y < yMax; y += 44) {
    const xOff = (Math.floor(y / 44) % 2) * 24;
    for (let x = 22 + xOff; x < 248; x += 48) {
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 8, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 3, y - 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function createMaleOutfitTexture(
  stage: IndianMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "in_male_baby_8m") {
      // Soft saffron-cream cotton baby kurta romper with marigold bib
      ctx.fillStyle = "#fdba74";
      ctx.fillRect(0, 0, 256, 256);
      drawZariGoldBorder(ctx, 212, 44, "#d97706", "#fef9c3");
      ctx.fillStyle = "#fffbeb";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 144, 30);
      ctx.fill();
      ctx.strokeStyle = "#ea580c";
      ctx.lineWidth = 5;
      ctx.stroke();
      drawMarigoldLotus(ctx, 128, 86, 30, "#f97316", "#fef08a");
    } else if (stage === "in_male_boy_5y") {
      // Festive royal-teal silk kurta with gold zari border
      ctx.fillStyle = "#0f766e";
      ctx.fillRect(0, 0, 256, 256);
      drawPaisleyDotGrid(ctx, "rgba(253,224,71,0.34)", 202);
      drawZariGoldBorder(ctx, 212, 44, "#d97706", "#fef08a");
      drawKurtaPlacket(ctx, "#115e59", "#fde047");
    } else if (stage === "in_male_teen_14y") {
      // Classic Indian school uniform navy blazer/vest over white shirt & maroon-gold tie
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(128, 148);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#881337";
      ctx.beginPath();
      ctx.moveTo(118, 6);
      ctx.lineTo(138, 6);
      ctx.lineTo(142, 134);
      ctx.lineTo(128, 154);
      ctx.lineTo(114, 134);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      for (let y = 30; y < 138; y += 28) {
        ctx.beginPath();
        ctx.moveTo(115, y);
        ctx.lineTo(141, y + 12);
        ctx.stroke();
      }
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.roundRect(156, 72, 24, 28, 6);
      ctx.fill();
    } else if (stage === "in_male_young_23y") {
      // Royal-blue festive kurta with subtle silver-gold embroidery
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(0, 0, 256, 256);
      drawPaisleyDotGrid(ctx, "rgba(254,240,138,0.28)", 204);
      drawZariGoldBorder(ctx, 218, 38, "#ca8a04", "#fef9c3");
      drawKurtaPlacket(ctx, "#1e3a8a", "#facc15");
    } else if (stage === "in_male_adult_38y") {
      // Dignified burgundy Nehru jacket over ivory kurta
      ctx.fillStyle = "#6b1d2f";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#fefce8";
      ctx.fillRect(108, 0, 40, 256);
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(108, 0);
      ctx.lineTo(108, 256);
      ctx.moveTo(148, 0);
      ctx.lineTo(148, 256);
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      for (let y = 36; y <= 204; y += 42) {
        ctx.beginPath();
        ctx.arc(100, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Golden pocket square
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(162, 86);
      ctx.lineTo(188, 72);
      ctx.lineTo(192, 90);
      ctx.closePath();
      ctx.fill();
    } else if (stage === "in_male_mid_54y") {
      // Warm mustard-ochre embroidered kurta with brown woven border
      ctx.fillStyle = "#b45309";
      ctx.fillRect(0, 0, 256, 256);
      drawPaisleyDotGrid(ctx, "rgba(255,251,235,0.22)", 202);
      drawZariGoldBorder(ctx, 214, 42, "#78350f", "#fde68a");
      drawKurtaPlacket(ctx, "#92400e", "#fef08a");
    } else if (stage === "in_male_senior_69y") {
      // Dignified ivory silk kurta with saffron-gold angavastram drape
      ctx.fillStyle = "#f7f1e3";
      ctx.fillRect(0, 0, 256, 256);
      drawZariGoldBorder(ctx, 216, 40, "#d97706", "#fef08a");
      drawKurtaPlacket(ctx, "#ebe0c9", "#d97706");
      // Diagonal saffron silk shoulder shawl
      ctx.fillStyle = "rgba(234,88,12,0.82)";
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(74, 0);
      ctx.lineTo(256, 178);
      ctx.lineTo(256, 232);
      ctx.lineTo(0, 68);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 64);
      ctx.lineTo(256, 224);
      ctx.stroke();
    } else {
      // 83yo Indian grandfather (dadaji): warm cream cotton kurta & maroon-gold woven shawl
      ctx.fillStyle = "#f5efe6";
      ctx.fillRect(0, 0, 256, 256);
      drawZariGoldBorder(ctx, 216, 40, "#b45309", "#fef3c7");
      drawKurtaPlacket(ctx, "#e7dfd1", "#b45309");
      // Maroon woven shawl draped across shoulders
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(0, 0, 68, 256);
      ctx.fillRect(188, 0, 68, 256);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(62, 0);
      ctx.lineTo(62, 256);
      ctx.moveTo(194, 0);
      ctx.lineTo(194, 256);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createFemaleOutfitTexture(
  stage: IndianFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "in_female_baby_8m") {
      // Soft coral-pink baby lehenga top with gold trim & marigold lotus bib
      ctx.fillStyle = "#fb7185";
      ctx.fillRect(0, 0, 256, 256);
      drawZariGoldBorder(ctx, 210, 46, "#eab308", "#fef9c3");
      ctx.fillStyle = "#fff1f2";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 142, 30);
      ctx.fill();
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 5;
      ctx.stroke();
      drawMarigoldLotus(ctx, 128, 86, 29, "#f43f5e", "#fde047");
    } else if (stage === "in_female_girl_5y") {
      // Bright festive magenta-gold pattu pavadai / lehenga choli
      ctx.fillStyle = "#c026d3";
      ctx.fillRect(0, 0, 256, 256);
      drawPaisleyDotGrid(ctx, "rgba(253,224,71,0.42)", 198);
      drawZariGoldBorder(ctx, 208, 48, "#ea580c", "#fef08a");
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(128, 22, 36, 0, Math.PI);
      ctx.stroke();
    } else if (stage === "in_female_teen_14y") {
      // Neat Indian school uniform navy tunic over white collared shirt & crimson ribbon
      ctx.fillStyle = "#1e3a5f";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(128, 134);
      ctx.closePath();
      ctx.fill();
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
    } else if (stage === "in_female_young_22y") {
      // Emerald-teal salwar kameez with shimmering gold dupatta drape
      ctx.fillStyle = "#047857";
      ctx.fillRect(0, 0, 256, 256);
      drawPaisleyDotGrid(ctx, "rgba(253,224,71,0.34)", 202);
      drawZariGoldBorder(ctx, 214, 42, "#ca8a04", "#fef9c3");
      // Gold embroidered neckline medallion
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(128, 24, 38, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = "rgba(251,191,36,0.68)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(56, 0);
      ctx.lineTo(128, 256);
      ctx.lineTo(74, 256);
      ctx.closePath();
      ctx.fill();
    } else if (stage === "in_female_adult_38y") {
      // Regal crimson silk saree with diagonal gold-bordered pallu
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(0, 0, 256, 256);
      drawPaisleyDotGrid(ctx, "rgba(253,224,71,0.3)", 204);
      drawZariGoldBorder(ctx, 214, 42, "#d97706", "#fef08a");
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(96, 0);
      ctx.lineTo(256, 178);
      ctx.lineTo(256, 244);
      ctx.lineTo(0, 82);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, 78);
      ctx.lineTo(256, 238);
      ctx.moveTo(92, 0);
      ctx.lineTo(256, 182);
      ctx.stroke();
    } else if (stage === "in_female_mid_54y") {
      // Rich peacock-purple Kanjivaram saree with ornate gold zari pallu
      ctx.fillStyle = "#581c87";
      ctx.fillRect(0, 0, 256, 256);
      drawPaisleyDotGrid(ctx, "rgba(251,191,36,0.28)", 204);
      drawZariGoldBorder(ctx, 214, 42, "#b45309", "#fde68a");
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, 80);
      ctx.lineTo(256, 236);
      ctx.stroke();
    } else if (stage === "in_female_senior_68y") {
      // Serene warm-ivory & marigold-gold silk saree
      ctx.fillStyle = "#f6efe4";
      ctx.fillRect(0, 0, 256, 256);
      drawZariGoldBorder(ctx, 214, 42, "#d97706", "#fef08a");
      ctx.fillStyle = "rgba(217,119,6,0.75)";
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(78, 0);
      ctx.lineTo(256, 186);
      ctx.lineTo(256, 236);
      ctx.lineTo(0, 74);
      ctx.closePath();
      ctx.fill();
    } else {
      // 83yo Indian grandmother (dadiji): ivory cotton saree with graceful maroon-gold border
      ctx.fillStyle = "#f5efe6";
      ctx.fillRect(0, 0, 256, 256);
      drawZariGoldBorder(ctx, 212, 44, "#7f1d1d", "#fde68a");
      ctx.fillStyle = "rgba(127,29,29,0.76)";
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(80, 0);
      ctx.lineTo(256, 180);
      ctx.lineTo(256, 232);
      ctx.lineTo(0, 72);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f59e0b";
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

function buildIndianWalkingCane(
  t: RigTracker,
  woodHex: number,
  heightScale = 1.0
): THREE.Group {
  const caneGroup = new THREE.Group();
  const woodMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: woodHex, roughness: 0.34, metalness: 0.08 })
  );
  const carvedRingMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3a1f10, roughness: 0.48, metalness: 0.06 })
  );
  const brassMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe0a938, roughness: 0.2, metalness: 0.92 })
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

  // Brass inlay rings inspired by traditional Indian rosewood walking sticks
  for (const frac of [0.06, -0.18, -0.44]) {
    const ring = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.0268, 0.0058, 6, 14)),
      frac === 0.06 || frac === -0.44 ? brassMat : carvedRingMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0.04, frac * heightScale, 0.09);
    caneGroup.add(ring);
  }

  // Ergonomic curved J-handle
  const handle = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.072, 0.025, 10, 20, Math.PI)),
    woodMat
  );
  handle.position.set(0.04, 0.125 * heightScale, 0.018);
  handle.rotation.y = Math.PI / 2;
  caneGroup.add(handle);

  // Brass knob cap at handle end
  const knob = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.028, 10, 10)), brassMat);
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
  stage: IndianMaleLifeStageId;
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
    | "teen_wave"
    | "young_part"
    | "adult_sweep"
    | "mid_gray"
    | "senior_silver"
    | "elder_white";
  glasses: "none" | "wire" | "round_gold";
  facialHair: "none" | "stache" | "stache_beard";
  prop: "none" | "lattu" | "school_strap" | "cane";
}

const MALE_CONFIGS: Record<IndianMaleLifeStageId, MaleStageConfig> = {
  in_male_baby_8m: {
    stage: "in_male_baby_8m",
    skinHex: 0xdca078,
    hairHex: 0x161114,
    pantsHex: 0xfdba74,
    sleeveHex: 0xfdba74,
    shoeHex: 0xfffbeb,
    cheekHex: 0xe68478,
    bodyScaleY: 0.78,
    bodyScaleXZ: 1.07,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_wisps",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  in_male_boy_5y: {
    stage: "in_male_boy_5y",
    skinHex: 0xd4966e,
    hairHex: 0x141013,
    pantsHex: 0xfef3c7,
    sleeveHex: 0x0f766e,
    shoeHex: 0x78350f,
    cheekHex: 0xe08074,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.04,
    hairStyle: "boy_crop",
    glasses: "none",
    facialHair: "none",
    prop: "lattu",
  },
  in_male_teen_14y: {
    stage: "in_male_teen_14y",
    skinHex: 0xcf9168,
    hairHex: 0x130f13,
    pantsHex: 0x1f2937,
    sleeveHex: 0x1e293b,
    shoeHex: 0x1c1917,
    cheekHex: 0xd67e70,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.97,
    hairStyle: "teen_wave",
    glasses: "none",
    facialHair: "none",
    prop: "school_strap",
  },
  in_male_young_23y: {
    stage: "in_male_young_23y",
    skinHex: 0xca8b63,
    hairHex: 0x151115,
    pantsHex: 0xf8fafc,
    sleeveHex: 0x1d4ed8,
    shoeHex: 0x451a03,
    cheekHex: 0xd07c6d,
    bodyScaleY: 1.04,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "young_part",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  in_male_adult_38y: {
    stage: "in_male_adult_38y",
    skinHex: 0xc4855d,
    hairHex: 0x181316,
    pantsHex: 0xfefce8,
    sleeveHex: 0x6b1d2f,
    shoeHex: 0x291a12,
    cheekHex: 0xc87767,
    bodyScaleY: 1.05,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "adult_sweep",
    glasses: "none",
    facialHair: "stache",
    prop: "none",
  },
  in_male_mid_54y: {
    stage: "in_male_mid_54y",
    skinHex: 0xbd7f58,
    hairHex: 0x2c292b,
    templeStreakHex: 0x9ca3af,
    pantsHex: 0xf5efe6,
    sleeveHex: 0xb45309,
    shoeHex: 0x3b2314,
    cheekHex: 0xc17464,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    glasses: "wire",
    facialHair: "stache",
    prop: "none",
  },
  in_male_senior_69y: {
    stage: "in_male_senior_69y",
    skinHex: 0xb67954,
    hairHex: 0x9ca3af,
    templeStreakHex: 0xd1d5db,
    pantsHex: 0xf5efe6,
    sleeveHex: 0xea580c,
    shoeHex: 0x78350f,
    cheekHex: 0xb87061,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_silver",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  in_male_elder_83y: {
    stage: "in_male_elder_83y",
    skinHex: 0xb07550,
    hairHex: 0xf1f5f9,
    pantsHex: 0xf5efe6,
    sleeveHex: 0x7f1d1d,
    shoeHex: 0x5c3317,
    cheekHex: 0xb06d5e,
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
 * Builds articulated procedural Indian male characters across all 8 life stages
 * from an 8-month-old baby (`in_male_baby_8m`) to an 83-year-old grandfather (*dadaji*)
 * holding a carved rosewood walking cane (`in_male_elder_83y`), with lifelike breathing & stride motion.
 */
export function buildChibiIndianMaleLifeDoll(
  stage: IndianMaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ color: cfg.pantsHex, roughness: 0.78, metalness: 0.03 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.44, metalness: 0.14 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "in_male_baby_8m" ? 0.54 : 0.28,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8b3a3a, roughness: 0.6, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.15,
      roughness: 0.26,
      metalness: 0.45,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.14,
      roughness: 0.28,
      metalness: 0.42,
    })
  );

  const isDhotiStage = stage === "in_male_senior_69y" || stage === "in_male_elder_83y";

  if (isDhotiStage) {
    // Flowing traditional Indian dhoti drape
    const dhotiPts = [
      new THREE.Vector2(0.4, -0.02),
      new THREE.Vector2(0.38, 0.14),
      new THREE.Vector2(0.32, 0.28),
      new THREE.Vector2(0.25, 0.35),
      new THREE.Vector2(0.0, 0.35),
    ];
    const dhoti = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(dhotiPts, 22)), pantsMat);
    dhoti.position.y = -0.04;
    bodyPivot.add(dhoti);
    const goldTrim = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.39, 0.018, 8, 22)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: stage === "in_male_elder_83y" ? 0x7f1d1d : 0xd97706,
          roughness: 0.42,
          metalness: 0.48,
        })
      )
    );
    goldTrim.rotation.x = Math.PI / 2;
    goldTrim.position.y = 0.0;
    bodyPivot.add(goldTrim);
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
    stage === "in_male_baby_8m"
      ? skinMat
      : stage === "in_male_teen_14y"
      ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.66 }))
      : sleeveMat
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

  // Draped woven shawl across back for 83yo dadaji
  if (stage === "in_male_elder_83y") {
    const shawlBack = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.47, 0.44, 0.1)), sleeveMat);
    shawlBack.position.set(0, 0.49, -0.2);
    bodyPivot.add(shawlBack);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "in_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "in_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    // Jutti / mojari curved leather shoe tip for traditional stages
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.32);
    shoe.position.set(0, stage === "in_male_baby_8m" ? -0.25 : -0.34, 0.045);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.275, 0.62, 0);
    const sleeveColorMat =
      isDhotiStage
        ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.72 }))
        : sleeveMat;
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "in_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveColorMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    // Subtle gold zari cuff on festive kurtas
    if (stage === "in_male_boy_5y" || stage === "in_male_young_23y") {
      const cuff = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.076, 0.076, 0.036, 12)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.3, metalness: 0.75 }))
      );
      cuff.position.y = -0.22;
      pivot.add(cuff);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "in_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "lattu") {
    // Traditional colorful Indian wooden spinning top (lattu)
    const topCone = new THREE.Mesh(
      t.trackGeo(new THREE.ConeGeometry(0.072, 0.115, 14)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.32, metalness: 0.12 }))
    );
    topCone.rotation.x = Math.PI;
    topCone.position.set(0.02, -0.02, 0.06);
    const band = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.075, 0.07, 0.028, 14)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.28 }))
    );
    band.position.set(0.02, 0.022, 0.06);
    const pin = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.055, 8)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.2, metalness: 0.9 }))
    );
    pin.position.set(0.02, 0.055, 0.06);
    hammerPivot.add(topCone, band, pin);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildIndianWalkingCane(t, 0x6b341a, 1.0));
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
  nose.scale.set(0.95, 0.86, 1.15);
  nose.position.set(0, 0.275, 0.385);
  headPivot.add(nose);

  // Protective tiny black kala tika for 8-month-old baby
  if (stage === "in_male_baby_8m") {
    const tika = new THREE.Mesh(
      t.trackGeo(new THREE.CircleGeometry(0.02, 10)),
      t.trackMat(new THREE.MeshBasicMaterial({ color: 0x111111 }))
    );
    tika.position.set(0.18, 0.44, 0.36);
    tika.rotation.y = 0.38;
    headPivot.add(tika);
  }

  // Subtle vermilion tilak on forehead for senior & elder grandfather
  if (stage === "in_male_senior_69y" || stage === "in_male_elder_83y") {
    const tilak = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.024, 0.068, 0.01)),
      t.trackMat(new THREE.MeshBasicMaterial({ color: 0xdc2626 }))
    );
    tilak.position.set(0, 0.475, 0.382);
    headPivot.add(tilak);
  }

  // Hair styles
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
      cfg.hairStyle === "teen_wave" ||
      cfg.hairStyle === "young_part" ||
      cfg.hairStyle === "adult_sweep"
    ) {
      const count = cfg.hairStyle === "adult_sweep" ? 2 : 3;
      for (let i = -count; i <= count; i += 1) {
        const len = cfg.hairStyle === "teen_wave" ? 0.155 : 0.125;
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

  // Facial hair
  if (cfg.facialHair === "stache" || cfg.facialHair === "stache_beard") {
    const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.031, 0.115, 6, 8));
    for (const s of [-1, 1] as const) {
      const stache = new THREE.Mesh(stacheGeo, hairMat);
      stache.rotation.z = s * -1.26;
      stache.position.set(s * 0.074, 0.225, 0.388);
      headPivot.add(stache);
    }
    if (cfg.facialHair === "stache_beard") {
      const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.122, 0.25, 10)), hairMat);
      beard.rotation.x = Math.PI;
      beard.position.set(0, 0.04, 0.362);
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

  // Gentle forehead wisdom lines for 69yo & 83yo
  if (stage === "in_male_senior_69y" || stage === "in_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x6d422d,
        transparent: true,
        opacity: stage === "in_male_elder_83y" ? 0.45 : 0.26,
      })
    );
    const lines = stage === "in_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.525 + i * 0.03, 0.376);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "in_male_senior_69y" || stage === "in_male_elder_83y";
  const eyeTex = t.trackTex(
    createEyeTexture(
      isElder ? "#4a3328" : "#2e1b13",
      isElder ? "#8c7468" : "#5e3b2b",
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
    const breathFreq = stage === "in_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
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
    } else if (cfg.prop === "lattu") {
      hammerPivot.rotation.y = timeSec * 4.8;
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
  stage: IndianFemaleLifeStageId;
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
    | "long_wavy"
    | "gajra_bun"
    | "mid_bun"
    | "salt_pepper_bun"
    | "white_bun";
  glasses: "none" | "wire" | "round_gold";
  bindiHex?: number;
  prop: "none" | "marigold_diya" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<IndianFemaleLifeStageId, FemaleStageConfig> = {
  in_female_baby_8m: {
    stage: "in_female_baby_8m",
    skinHex: 0xe2a882,
    hairHex: 0x181216,
    skirtHex: 0xfb7185,
    sleeveHex: 0xfb7185,
    shoeHex: 0xfff1f2,
    cheekHex: 0xec8688,
    bodyScaleY: 0.77,
    bodyScaleXZ: 1.06,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_bow",
    glasses: "none",
    bindiHex: 0xe11d48,
    prop: "none",
  },
  in_female_girl_5y: {
    stage: "in_female_girl_5y",
    skinHex: 0xd99d76,
    hairHex: 0x151015,
    skirtHex: 0xea580c,
    sleeveHex: 0xc026d3,
    shoeHex: 0xfacc15,
    cheekHex: 0xe68482,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.05,
    hairStyle: "braids_ribbon",
    glasses: "none",
    bindiHex: 0xdc2626,
    prop: "marigold_diya",
  },
  in_female_teen_14y: {
    stage: "in_female_teen_14y",
    skinHex: 0xd4966f,
    hairHex: 0x140f15,
    skirtHex: 0x1e3a5f,
    sleeveHex: 0x1e3a5f,
    shoeHex: 0x1f1b1a,
    cheekHex: 0xde817d,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "ponytail",
    glasses: "none",
    bindiHex: 0xb91c1c,
    prop: "notebook",
  },
  in_female_young_22y: {
    stage: "in_female_young_22y",
    skinHex: 0xd2936c,
    hairHex: 0x151016,
    skirtHex: 0x059669,
    sleeveHex: 0x047857,
    shoeHex: 0xca8a04,
    cheekHex: 0xdc7f7a,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.96,
    hairStyle: "long_wavy",
    glasses: "none",
    bindiHex: 0xdc2626,
    prop: "none",
  },
  in_female_adult_38y: {
    stage: "in_female_adult_38y",
    skinHex: 0xc98a64,
    hairHex: 0x181217,
    skirtHex: 0x991b1b,
    sleeveHex: 0xb91c1c,
    shoeHex: 0x78350f,
    cheekHex: 0xd47972,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.92,
    hairStyle: "gajra_bun",
    glasses: "none",
    bindiHex: 0xdc2626,
    prop: "none",
  },
  in_female_mid_54y: {
    stage: "in_female_mid_54y",
    skinHex: 0xc2835e,
    hairHex: 0x2f282e,
    templeStreakHex: 0x9ca3af,
    skirtHex: 0x581c87,
    sleeveHex: 0x6b21a8,
    shoeHex: 0x3b2314,
    cheekHex: 0xcc746c,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.99,
    headScale: 0.96,
    eyeScale: 0.9,
    hairStyle: "mid_bun",
    glasses: "wire",
    bindiHex: 0x991b1b,
    prop: "none",
  },
  in_female_senior_68y: {
    stage: "in_female_senior_68y",
    skinHex: 0xbb7d58,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    skirtHex: 0xf6efe4,
    sleeveHex: 0xd97706,
    shoeHex: 0x78350f,
    cheekHex: 0xc27067,
    bodyScaleY: 0.95,
    bodyScaleXZ: 0.99,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "salt_pepper_bun",
    glasses: "round_gold",
    bindiHex: 0xb91c1c,
    prop: "none",
  },
  in_female_elder_83y: {
    stage: "in_female_elder_83y",
    skinHex: 0xb47754,
    hairHex: 0xf1f5f9,
    skirtHex: 0xf5efe6,
    sleeveHex: 0x7f1d1d,
    shoeHex: 0x5c3317,
    cheekHex: 0xba6c63,
    bodyScaleY: 0.91,
    bodyScaleXZ: 0.97,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "white_bun",
    glasses: "round_gold",
    bindiHex: 0x991b1b,
    prop: "cane",
  },
};

/**
 * Builds articulated procedural Indian female characters across all 8 life stages
 * from an 8-month-old baby (`in_female_baby_8m`) to an 83-year-old grandmother (*dadiji*)
 * holding a carved sandalwood walking cane (`in_female_elder_83y`), with lifelike breathing & stride motion.
 */
export function buildChibiIndianFemaleLifeDoll(
  stage: IndianFemaleLifeStageId,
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
      opacity: stage === "in_female_baby_8m" ? 0.56 : 0.34,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa23c4e, roughness: 0.58, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.16,
      roughness: 0.24,
      metalness: 0.52,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.14,
      roughness: 0.26,
      metalness: 0.42,
    })
  );

  const isSareeOrLehenga =
    stage === "in_female_girl_5y" ||
    stage === "in_female_young_22y" ||
    stage === "in_female_adult_38y" ||
    stage === "in_female_mid_54y" ||
    stage === "in_female_senior_68y" ||
    stage === "in_female_elder_83y";

  if (isSareeOrLehenga) {
    const skirtPts = [
      new THREE.Vector2(stage === "in_female_girl_5y" ? 0.44 : 0.4, -0.02),
      new THREE.Vector2(stage === "in_female_girl_5y" ? 0.41 : 0.37, 0.12),
      new THREE.Vector2(0.32, 0.25),
      new THREE.Vector2(0.24, 0.36),
      new THREE.Vector2(0.0, 0.36),
    ];
    const skirt = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 24)), skirtMat);
    skirt.position.y = -0.04;
    bodyPivot.add(skirt);

    // Ornate gold zari hem ring
    const hemHex =
      stage === "in_female_elder_83y"
        ? 0x7f1d1d
        : 0xd97706;
    const hem = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(stage === "in_female_girl_5y" ? 0.43 : 0.39, 0.022, 8, 24)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: hemHex, roughness: 0.36, metalness: 0.62 }))
    );
    hem.rotation.x = Math.PI / 2;
    hem.position.y = 0.0;
    bodyPivot.add(hem);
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
    stage === "in_female_baby_8m"
      ? skinMat
      : stage === "in_female_teen_14y"
      ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.66 }))
      : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  // Subtle flowing gold-trimmed dupatta/pallu ribbon across shoulder for women
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  if (stage === "in_female_young_22y" || stage === "in_female_adult_38y" || stage === "in_female_elder_83y") {
    const pallu = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.14, 0.52, 0.04)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: stage === "in_female_young_22y" ? 0xfbbf24 : cfg.sleeveHex,
          roughness: 0.52,
          metalness: stage === "in_female_young_22y" ? 0.36 : 0.16,
        })
      )
    );
    pallu.position.set(0, -0.22, -0.06);
    pallu.rotation.z = 0.16;
    leftRibbonPivot.add(pallu);
  }

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.125, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "in_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "in_female_teen_14y"
        ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }))
        : skinMat
    );
    leg.position.y = stage === "in_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.92, 0.52, 1.28);
    shoe.position.set(0, stage === "in_female_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "in_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    // Traditional golden bangles on wrists for women & girl
    if (isSareeOrLehenga) {
      const bangle = new THREE.Mesh(
        t.trackGeo(new THREE.TorusGeometry(0.068, 0.011, 6, 14)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 }))
      );
      bangle.rotation.x = Math.PI / 2;
      bangle.position.y = -0.255;
      pivot.add(bangle);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "in_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "marigold_diya") {
    // Festive small clay diya lamp with warm marigold glow for 5yo girl
    const dish = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.072, 0.044, 0.036, 14)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.72 }))
    );
    dish.position.set(0.01, -0.02, 0.06);
    const flame = new THREE.Mesh(
      t.trackGeo(new THREE.ConeGeometry(0.024, 0.065, 10)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      )
    );
    flame.position.set(0.01, 0.03, 0.06);
    hammerPivot.add(dish, flame);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.16, 0.2, 0.03)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }))
    );
    book.position.set(0, -0.02, 0.06);
    const spine = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.03, 0.2, 0.034)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.5 }))
    );
    spine.position.set(-0.075, -0.02, 0.06);
    hammerPivot.add(book, spine);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildIndianWalkingCane(t, 0x5c3317, 0.96));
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

    // Traditional gold jhumka bell earrings for adult & young women
    if (isSareeOrLehenga && stage !== "in_female_girl_5y") {
      const jhumka = new THREE.Mesh(
        t.trackGeo(new THREE.ConeGeometry(0.032, 0.065, 10)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.9 }))
      );
      jhumka.position.set(s * 0.39, 0.22, -0.01);
      headPivot.add(jhumka);
    }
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

  // Classic small forehead bindi dot
  if (cfg.bindiHex) {
    const bindi = new THREE.Mesh(
      t.trackGeo(new THREE.CircleGeometry(stage === "in_female_baby_8m" ? 0.019 : 0.024, 12)),
      t.trackMat(new THREE.MeshBasicMaterial({ color: cfg.bindiHex }))
    );
    bindi.position.set(0, 0.455, 0.383);
    headPivot.add(bindi);
  }

  // Hair styles
  if (cfg.hairStyle === "baby_bow") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.028, 0.13, 6)), hairMat);
      wisp.position.set(i * 0.052, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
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

    if (cfg.hairStyle === "braids_ribbon" || cfg.hairStyle === "long_wavy") {
      const len = cfg.hairStyle === "long_wavy" ? 0.54 : 0.36;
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

    if (
      cfg.hairStyle === "gajra_bun" ||
      cfg.hairStyle === "mid_bun" ||
      cfg.hairStyle === "salt_pepper_bun" ||
      cfg.hairStyle === "white_bun"
    ) {
      const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.155, 16, 14)), hairMat);
      bun.position.set(0, 0.51, -0.39);
      headPivot.add(bun);

      // White jasmine gajra garland around chignon for adult & mid women
      if (cfg.hairStyle === "gajra_bun" || cfg.hairStyle === "mid_bun") {
        const gajra = new THREE.Mesh(
          t.trackGeo(new THREE.TorusGeometry(0.145, 0.028, 8, 16)),
          t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }))
        );
        gajra.position.set(0, 0.51, -0.34);
        headPivot.add(gajra);
      } else {
        const pin = new THREE.Mesh(
          t.trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.38, 8)),
          t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.24, metalness: 0.88 }))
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

  // Gentle wisdom lines for 68yo & 83yo grandmothers
  if (stage === "in_female_senior_68y" || stage === "in_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x6d422d,
        transparent: true,
        opacity: stage === "in_female_elder_83y" ? 0.42 : 0.24,
      })
    );
    const lines = stage === "in_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.51 + i * 0.028, 0.374);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "in_female_senior_68y" || stage === "in_female_elder_83y";
  const eyeTex = t.trackTex(
    createEyeTexture(
      isElder ? "#4f372e" : "#3a211b",
      isElder ? "#8f7a72" : "#6e4234",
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
    const breathFreq = stage === "in_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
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
    } else if (cfg.prop === "marigold_diya") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.0) * 0.12;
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
