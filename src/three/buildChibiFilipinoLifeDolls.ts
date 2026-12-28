import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type FilipinoMaleLifeStageId =
  | "ph_male_baby_8m"
  | "ph_male_boy_5y"
  | "ph_male_teen_14y"
  | "ph_male_young_23y"
  | "ph_male_adult_38y"
  | "ph_male_mid_54y"
  | "ph_male_senior_69y"
  | "ph_male_elder_83y";

export type FilipinoFemaleLifeStageId =
  | "ph_female_baby_8m"
  | "ph_female_girl_5y"
  | "ph_female_teen_14y"
  | "ph_female_young_22y"
  | "ph_female_adult_38y"
  | "ph_female_mid_54y"
  | "ph_female_senior_68y"
  | "ph_female_elder_83y";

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
    const ry = Math.round((isElder ? 79 : 89) * sizeFactor);

    // Warm sclera
    ctx.fillStyle = "rgba(253,249,246,0.94)";
    ctx.beginPath();
    ctx.ellipse(128, 130, rx * 1.08, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive dark lash arc
    ctx.strokeStyle = "#171115";
    ctx.lineWidth = isElder ? 9.5 : 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 1.04, ry * 0.92, 0, Math.PI * 1.11, Math.PI * 1.89);
    ctx.stroke();

    // Warm deep-brown Filipino iris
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

function drawSampaguitaBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  petalHex = "#ffffff",
  centerHex = "#facc15"
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petalHex;
  for (let p = 0; p < 6; p += 1) {
    const a = (p / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(a) * rad * 0.54,
      Math.sin(a) * rad * 0.54,
      rad * 0.4,
      rad * 0.28,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = centerHex;
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBarongPechera(
  ctx: CanvasRenderingContext2D,
  panelHex = "rgba(255,255,255,0.6)",
  stitchHex = "#c2a15a",
  buttonHex = "#fef9c3"
): void {
  // Traditional embroidered U-shaped chest panel (pechera) on Barong Tagalog
  ctx.fillStyle = panelHex;
  ctx.beginPath();
  ctx.roundRect(76, 0, 104, 178, 16);
  ctx.fill();

  ctx.strokeStyle = stitchHex;
  ctx.lineWidth = 3;
  ctx.strokeRect(86, 8, 84, 160);

  // Callado diamond filigree lines
  ctx.lineWidth = 2;
  for (let y = 26; y <= 148; y += 28) {
    ctx.beginPath();
    ctx.moveTo(100, y);
    ctx.lineTo(112, y - 10);
    ctx.lineTo(124, y);
    ctx.lineTo(112, y + 10);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(132, y);
    ctx.lineTo(144, y - 10);
    ctx.lineTo(156, y);
    ctx.lineTo(144, y + 10);
    ctx.closePath();
    ctx.stroke();
  }

  // Center front half-placket buttons
  ctx.fillStyle = stitchHex;
  ctx.fillRect(124, 0, 8, 168);
  ctx.fillStyle = buttonHex;
  for (const y of [28, 62, 96, 130]) {
    ctx.beginPath();
    ctx.arc(128, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPinaSilkWeave(
  ctx: CanvasRenderingContext2D,
  strokeHex = "rgba(180,145,80,0.14)"
): void {
  ctx.strokeStyle = strokeHex;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 256; i += 20) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }
}

function createMaleOutfitTexture(
  stage: FilipinoMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "ph_male_baby_8m") {
      // Soft ivory-sky baby Barong romper with Sampaguita blossom bib
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(14,116,144,0.1)");
      ctx.fillStyle = "#fffdf8";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 142, 30);
      ctx.fill();
      ctx.strokeStyle = "#d4a84c";
      ctx.lineWidth = 4.5;
      ctx.stroke();
      drawSampaguitaBlossom(ctx, 128, 86, 30, "#fef3c7", "#ca8a04");
    } else if (stage === "ph_male_boy_5y") {
      // Festive golden-cream boy's Barong Tagalog
      ctx.fillStyle = "#f9f1de";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(180,83,9,0.14)");
      drawBarongPechera(ctx, "rgba(254,243,199,0.8)", "#b45309", "#fef08a");
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(0, 224, 256, 32);
    } else if (stage === "ph_male_teen_14y") {
      // Classic Philippine student uniform: crisp white polo shirt + royal-blue tie
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(118, 0, 20, 224);
      // Blue school tie
      ctx.fillStyle = "#1d4ed8";
      ctx.beginPath();
      ctx.moveTo(116, 10);
      ctx.lineTo(140, 10);
      ctx.lineTo(136, 44);
      ctx.lineTo(144, 152);
      ctx.lineTo(128, 178);
      ctx.lineTo(112, 152);
      ctx.lineTo(120, 44);
      ctx.closePath();
      ctx.fill();
      // Embroidered school crest patch
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(174, 78, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(174, 78, 6, 0, Math.PI * 2);
      ctx.fill();
      // Belt
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 222, 256, 34);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(112, 226, 32, 26);
    } else if (stage === "ph_male_young_23y") {
      // Contemporary sea-teal piña-silk Barong Tagalog
      ctx.fillStyle = "#0f766e";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(255,255,255,0.14)");
      drawBarongPechera(ctx, "rgba(204,251,241,0.28)", "#fde68a", "#fef9c3");
    } else if (stage === "ph_male_adult_38y") {
      // Classic formal champagne-ivory Barong Tagalog with gold Callado pechera
      ctx.fillStyle = "#f6efe0";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(180,140,70,0.18)");
      drawBarongPechera(ctx, "rgba(255,252,244,0.85)", "#b4832d", "#fef9c3");
      ctx.fillStyle = "#c29b48";
      ctx.fillRect(0, 232, 256, 6);
    } else if (stage === "ph_male_mid_54y") {
      // Warm terracotta-ochre linen Barong Tagalog
      ctx.fillStyle = "#b45309";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(254,243,199,0.16)");
      drawBarongPechera(ctx, "rgba(254,243,199,0.3)", "#fde68a", "#fffbeb");
    } else if (stage === "ph_male_senior_69y") {
      // Dignified warm-cream Barong Tagalog with delicate golden Sampaguita hem
      ctx.fillStyle = "#f7f3ea";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(146,64,14,0.12)");
      drawBarongPechera(ctx, "rgba(255,253,248,0.88)", "#92400e", "#fde68a");
      for (let x = 28; x < 240; x += 50) {
        drawSampaguitaBlossom(ctx, x, 224, 14, "#fef3c7", "#b45309");
      }
    } else {
      // 83yo Filipino grandfather (Lolo): luminous ivory silk Barong Tagalog with deep maroon trim
      ctx.fillStyle = "#f5f1e8";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(127,29,29,0.1)");
      drawBarongPechera(ctx, "rgba(255,253,250,0.92)", "#7f1d1d", "#fde68a");
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(0, 224, 256, 32);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 224, 256, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createFemaleOutfitTexture(
  stage: FilipinoFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "ph_female_baby_8m") {
      // Soft pearl-peach baby Maria Clara dress with Sampaguita bib
      ctx.fillStyle = "#fed7aa";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(255,255,255,0.22)");
      ctx.fillStyle = "#fffaf5";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 142, 30);
      ctx.fill();
      ctx.strokeStyle = "#ea580c";
      ctx.lineWidth = 4.5;
      ctx.stroke();
      drawSampaguitaBlossom(ctx, 128, 86, 28, "#ffffff", "#facc15");
    } else if (stage === "ph_female_girl_5y") {
      // Festive coral-rose Baro't Saya with Sampaguita floral embroidery
      ctx.fillStyle = "#f43f5e";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(255,255,255,0.16)");
      drawSampaguitaBlossom(ctx, 76, 118, 22, "#fff1f2", "#fde047");
      drawSampaguitaBlossom(ctx, 180, 126, 22, "#fff1f2", "#fde047");
      drawSampaguitaBlossom(ctx, 128, 174, 26, "#ffffff", "#facc15");
      ctx.fillStyle = "#fde047";
      ctx.fillRect(0, 218, 256, 38);
    } else if (stage === "ph_female_teen_14y") {
      // Classic Philippine student uniform: crisp white blouse + royal-blue sailor ribbon
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#1d4ed8";
      ctx.beginPath();
      ctx.moveTo(76, 0);
      ctx.lineTo(180, 0);
      ctx.lineTo(128, 76);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#1e3a8a";
      ctx.beginPath();
      ctx.moveTo(128, 72);
      ctx.lineTo(96, 112);
      ctx.lineTo(128, 94);
      ctx.lineTo(160, 112);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(128, 78, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 224, 256, 32);
    } else if (stage === "ph_female_young_22y") {
      // Graceful emerald-jade modern Filipino Terno with pearl lace
      ctx.fillStyle = "#059669";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(254,240,138,0.18)");
      drawSampaguitaBlossom(ctx, 90, 146, 24, "#ecfdf5", "#fde047");
      drawSampaguitaBlossom(ctx, 166, 146, 24, "#ecfdf5", "#fde047");
      drawSampaguitaBlossom(ctx, 128, 90, 20, "#ffffff", "#facc15");
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 220, 256, 36);
    } else if (stage === "ph_female_adult_38y") {
      // Regal royal-gold & pearl Maria Clara Terno with embroidered panuelo lace
      ctx.fillStyle = "#d97706";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(255,255,255,0.2)");
      // Embroidered triangular panuelo scarf
      ctx.fillStyle = "rgba(255,253,245,0.88)";
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(228, 0);
      ctx.lineTo(128, 134);
      ctx.closePath();
      ctx.fill();
      drawSampaguitaBlossom(ctx, 128, 56, 24, "#fef3c7", "#b45309");
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, 218, 256, 38);
    } else if (stage === "ph_female_mid_54y") {
      // Refined deep-sapphire Baro't Saya with delicate silver lace panuelo
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(255,255,255,0.16)");
      ctx.fillStyle = "rgba(241,245,249,0.85)";
      ctx.beginPath();
      ctx.moveTo(32, 0);
      ctx.lineTo(224, 0);
      ctx.lineTo(128, 124);
      ctx.closePath();
      ctx.fill();
      drawSampaguitaBlossom(ctx, 128, 54, 22, "#e0f2fe", "#ca8a04");
    } else if (stage === "ph_female_senior_68y") {
      // Serene champagne-ivory Maria Clara blouse with lace panuelo
      ctx.fillStyle = "#f7f1e3";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(180,83,9,0.12)");
      ctx.fillStyle = "rgba(180,83,9,0.18)";
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(232, 0);
      ctx.lineTo(128, 128);
      ctx.closePath();
      ctx.fill();
      drawSampaguitaBlossom(ctx, 128, 62, 22, "#ffffff", "#b45309");
    } else {
      // 83yo Filipino grandmother (Lola): soft pearl-ivory Baro't Saya & classic maroon panuelo shawl
      ctx.fillStyle = "#f4efe6";
      ctx.fillRect(0, 0, 256, 256);
      drawPinaSilkWeave(ctx, "rgba(127,29,29,0.1)");
      ctx.fillStyle = "rgba(127,29,29,0.82)";
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(234, 0);
      ctx.lineTo(128, 134);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(128, 134);
      ctx.lineTo(234, 0);
      ctx.stroke();
      drawSampaguitaBlossom(ctx, 128, 52, 20, "#fef3c7", "#7f1d1d");
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function buildFilipinoWalkingCane(
  t: RigTracker,
  woodHex: number,
  heightScale = 1.0
): THREE.Group {
  const caneGroup = new THREE.Group();
  const woodMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: woodHex, roughness: 0.3, metalness: 0.1 })
  );
  const darkBandMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b1f10, roughness: 0.48, metalness: 0.08 })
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

function addButterflySleeve(
  armPivot: THREE.Group,
  side: -1 | 1,
  t: RigTracker,
  mat: THREE.Material
): void {
  // Iconic Filipino Terno / Maria Clara sculpted butterfly sleeve (manggas)
  const wing = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.14, 14, 12)),
    mat
  );
  wing.scale.set(0.86, 1.38, 0.72);
  wing.position.set(side * 0.045, 0.04, 0.0);
  wing.rotation.z = side * -0.42;
  armPivot.add(wing);
}

interface MaleStageConfig {
  stage: FilipinoMaleLifeStageId;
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
  prop: "none" | "trumpo" | "school_strap" | "cane";
}

const MALE_CONFIGS: Record<FilipinoMaleLifeStageId, MaleStageConfig> = {
  ph_male_baby_8m: {
    stage: "ph_male_baby_8m",
    skinHex: 0xe6b08a,
    hairHex: 0x1a1416,
    pantsHex: 0xe0f2fe,
    sleeveHex: 0xe0f2fe,
    shoeHex: 0xfffbeb,
    cheekHex: 0xec8e8e,
    bodyScaleY: 0.78,
    bodyScaleXZ: 1.07,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_wisps",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  ph_male_boy_5y: {
    stage: "ph_male_boy_5y",
    skinHex: 0xdfa67f,
    hairHex: 0x161215,
    pantsHex: 0x1e3a8a,
    sleeveHex: 0xf9f1de,
    shoeHex: 0x451a03,
    cheekHex: 0xe48986,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.04,
    hairStyle: "boy_crop",
    glasses: "none",
    facialHair: "none",
    prop: "trumpo",
  },
  ph_male_teen_14y: {
    stage: "ph_male_teen_14y",
    skinHex: 0xd99f77,
    hairHex: 0x141114,
    pantsHex: 0x1e293b,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x18181b,
    cheekHex: 0xdd8580,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.97,
    hairStyle: "teen_short",
    glasses: "none",
    facialHair: "none",
    prop: "school_strap",
  },
  ph_male_young_23y: {
    stage: "ph_male_young_23y",
    skinHex: 0xd49870,
    hairHex: 0x161316,
    pantsHex: 0x18181b,
    sleeveHex: 0x0f766e,
    shoeHex: 0x1c1917,
    cheekHex: 0xd6817a,
    bodyScaleY: 1.04,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "young_part",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  ph_male_adult_38y: {
    stage: "ph_male_adult_38y",
    skinHex: 0xcf9169,
    hairHex: 0x181416,
    pantsHex: 0x1e293b,
    sleeveHex: 0xf6efe0,
    shoeHex: 0x1c1917,
    cheekHex: 0xcf7c74,
    bodyScaleY: 1.05,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "adult_sweep",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  ph_male_mid_54y: {
    stage: "ph_male_mid_54y",
    skinHex: 0xc78962,
    hairHex: 0x2e2c30,
    templeStreakHex: 0x9ca3af,
    pantsHex: 0x1e293b,
    sleeveHex: 0xb45309,
    shoeHex: 0x29211d,
    cheekHex: 0xc67870,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    glasses: "wire",
    facialHair: "stache",
    prop: "none",
  },
  ph_male_senior_69y: {
    stage: "ph_male_senior_69y",
    skinHex: 0xc0825b,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    pantsHex: 0x27272a,
    sleeveHex: 0xf7f3ea,
    shoeHex: 0x451a03,
    cheekHex: 0xbe736a,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_silver",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  ph_male_elder_83y: {
    stage: "ph_male_elder_83y",
    skinHex: 0xb97c56,
    hairHex: 0xf1f5f9,
    pantsHex: 0x1e293b,
    sleeveHex: 0xf5f1e8,
    shoeHex: 0x451a03,
    cheekHex: 0xb57068,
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
 * Builds articulated procedural Filipino male characters across all 8 life stages
 * from an 8-month-old baby (`ph_male_baby_8m`) to an 83-year-old grandfather (*Lolo*)
 * wearing an ivory silk *Barong Tagalog* and holding a carved narra walking cane (`ph_male_elder_83y`).
 */
export function buildChibiFilipinoMaleLifeDoll(
  stage: FilipinoMaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.74, metalness: 0.05 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.72, metalness: 0.05 })
  );
  const pantsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.pantsHex, roughness: 0.76, metalness: 0.04 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.42, metalness: 0.14 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "ph_male_baby_8m" ? 0.56 : 0.28,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8f3a40, roughness: 0.6, metalness: 0.0 })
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

  const hips = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.25, 0.275, 0.26, 20)),
    pantsMat
  );
  hips.position.y = 0.13;
  bodyPivot.add(hips);

  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.235, 0.268, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.16, 0.032, 8, 20)),
    stage === "ph_male_baby_8m" ? skinMat : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  if (cfg.prop === "school_strap") {
    const strapMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.68, metalness: 0.08 })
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

  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "ph_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "ph_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.32);
    shoe.position.set(0, stage === "ph_male_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "ph_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    if (stage === "ph_male_adult_38y" || stage === "ph_male_senior_69y" || stage === "ph_male_elder_83y") {
      const cuff = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.032, 12)),
        t.trackMat(
          new THREE.MeshStandardMaterial({
            color: stage === "ph_male_elder_83y" ? 0x7f1d1d : 0xca8a04,
            roughness: 0.3,
            metalness: 0.58,
          })
        )
      );
      cuff.position.y = -0.22;
      pivot.add(cuff);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "ph_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "trumpo") {
    // Traditional Filipino spinning wooden top (trumpo) for 5yo boy
    const topCone = new THREE.Mesh(
      t.trackGeo(new THREE.ConeGeometry(0.072, 0.11, 14)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.32, metalness: 0.14 }))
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
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.25, metalness: 0.6 }))
    );
    pin.position.set(0.02, 0.055, 0.06);
    hammerPivot.add(topCone, band, pin);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildFilipinoWalkingCane(t, 0x6b3818, 1.0));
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
      const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.11, 0.23, 10)), hairMat);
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

  if (stage === "ph_male_senior_69y" || stage === "ph_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x6b422d,
        transparent: true,
        opacity: stage === "ph_male_elder_83y" ? 0.44 : 0.25,
      })
    );
    const lines = stage === "ph_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.505 + i * 0.032, 0.378);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "ph_male_senior_69y" || stage === "ph_male_elder_83y";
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
    const breathFreq = stage === "ph_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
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
    } else if (cfg.prop === "trumpo") {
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
  stage: FilipinoFemaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  skirtHex: number;
  sleeveHex: number;
  shoeHex: number;
  cheekHex: number;
  hasButterflySleeves: boolean;
  bodyScaleY: number;
  bodyScaleXZ: number;
  headScale: number;
  eyeScale: number;
  hairStyle:
    | "baby_bow"
    | "braids_ribbon"
    | "ponytail"
    | "long_sampaguita"
    | "chignon_gold"
    | "pearl_bun"
    | "salt_pepper_bun"
    | "white_bun";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "abaniko" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<FilipinoFemaleLifeStageId, FemaleStageConfig> = {
  ph_female_baby_8m: {
    stage: "ph_female_baby_8m",
    skinHex: 0xeab690,
    hairHex: 0x1a1417,
    skirtHex: 0xfed7aa,
    sleeveHex: 0xfed7aa,
    shoeHex: 0xfff7ed,
    cheekHex: 0xf0929a,
    hasButterflySleeves: false,
    bodyScaleY: 0.77,
    bodyScaleXZ: 1.06,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_bow",
    glasses: "none",
    prop: "none",
  },
  ph_female_girl_5y: {
    stage: "ph_female_girl_5y",
    skinHex: 0xe3ac85,
    hairHex: 0x181318,
    skirtHex: 0xe11d48,
    sleeveHex: 0xf43f5e,
    shoeHex: 0xfacc15,
    cheekHex: 0xea8f96,
    hasButterflySleeves: true,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.05,
    hairStyle: "braids_ribbon",
    glasses: "none",
    prop: "abaniko",
  },
  ph_female_teen_14y: {
    stage: "ph_female_teen_14y",
    skinHex: 0xdda47d,
    hairHex: 0x151117,
    skirtHex: 0x1e3a8a,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x18181b,
    cheekHex: 0xe28a8e,
    hasButterflySleeves: false,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "ponytail",
    glasses: "none",
    prop: "notebook",
  },
  ph_female_young_22y: {
    stage: "ph_female_young_22y",
    skinHex: 0xd89d76,
    hairHex: 0x171217,
    skirtHex: 0x047857,
    sleeveHex: 0x059669,
    shoeHex: 0xca8a04,
    cheekHex: 0xde8688,
    hasButterflySleeves: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.96,
    hairStyle: "long_sampaguita",
    glasses: "none",
    prop: "none",
  },
  ph_female_adult_38y: {
    stage: "ph_female_adult_38y",
    skinHex: 0xd2956e,
    hairHex: 0x191418,
    skirtHex: 0x92400e,
    sleeveHex: 0xd97706,
    shoeHex: 0x713f12,
    cheekHex: 0xd68080,
    hasButterflySleeves: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.92,
    hairStyle: "chignon_gold",
    glasses: "none",
    prop: "none",
  },
  ph_female_mid_54y: {
    stage: "ph_female_mid_54y",
    skinHex: 0xca8d67,
    hairHex: 0x332c32,
    templeStreakHex: 0x9ca3af,
    skirtHex: 0x172554,
    sleeveHex: 0x1e3a8a,
    shoeHex: 0x2c2422,
    cheekHex: 0xcc7b78,
    hasButterflySleeves: true,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.99,
    headScale: 0.96,
    eyeScale: 0.9,
    hairStyle: "pearl_bun",
    glasses: "wire",
    prop: "none",
  },
  ph_female_senior_68y: {
    stage: "ph_female_senior_68y",
    skinHex: 0xc28560,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    skirtHex: 0x451a03,
    sleeveHex: 0xf7f1e3,
    shoeHex: 0x5c3317,
    cheekHex: 0xc37672,
    hasButterflySleeves: true,
    bodyScaleY: 0.95,
    bodyScaleXZ: 0.99,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "salt_pepper_bun",
    glasses: "round_gold",
    prop: "none",
  },
  ph_female_elder_83y: {
    stage: "ph_female_elder_83y",
    skinHex: 0xba7e59,
    hairHex: 0xf1f5f9,
    skirtHex: 0x5b1d2e,
    sleeveHex: 0xf4efe6,
    shoeHex: 0x451a03,
    cheekHex: 0xbb726c,
    hasButterflySleeves: true,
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
 * Builds articulated procedural Filipino female characters across all 8 life stages
 * from an 8-month-old baby (`ph_female_baby_8m`) to an 83-year-old grandmother (*Lola*)
 * in a pearl-ivory *Baro't Saya* with butterfly sleeves and *panuelo* shawl holding a
 * carved kamagong walking cane (`ph_female_elder_83y`).
 */
export function buildChibiFilipinoFemaleLifeDoll(
  stage: FilipinoFemaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.7, metalness: 0.05 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.68, metalness: 0.06 })
  );
  const skirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skirtHex, roughness: 0.75, metalness: 0.05 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.44, metalness: 0.14 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "ph_female_baby_8m" ? 0.56 : 0.34,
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

  // Full flowing Maria Clara / Baro't Saya skirt silhouette
  if (cfg.hasButterflySleeves) {
    const sayaPts = [
      new THREE.Vector2(0.41, -0.02),
      new THREE.Vector2(0.39, 0.12),
      new THREE.Vector2(0.33, 0.25),
      new THREE.Vector2(0.24, 0.36),
      new THREE.Vector2(0.0, 0.36),
    ];
    const saya = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(sayaPts, 24)), skirtMat);
    saya.position.y = -0.04;
    bodyPivot.add(saya);

    const goldHem = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.4, 0.02, 8, 24)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          roughness: 0.3,
          metalness: 0.65,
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
    stage === "ph_female_baby_8m" ? skinMat : sleeveMat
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "ph_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "ph_female_teen_14y"
        ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }))
        : skinMat
    );
    leg.position.y = stage === "ph_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.92, 0.52, 1.28);
    shoe.position.set(0, stage === "ph_female_baby_8m" ? -0.25 : -0.34, 0.045);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.26, 0.62, 0);
    if (cfg.hasButterflySleeves) {
      addButterflySleeve(pivot, side, t, sleeveMat);
    }
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "ph_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      cfg.hasButterflySleeves ? skinMat : sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "ph_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "abaniko") {
    // Traditional woven Filipino folding fan (abaniko)
    const fan = new THREE.Mesh(
      t.trackGeo(new THREE.CircleGeometry(0.115, 16, 0, Math.PI)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          roughness: 0.65,
          side: THREE.DoubleSide,
        })
      )
    );
    fan.position.set(0.01, -0.02, 0.06);
    fan.rotation.z = -0.22;
    const rib = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.022, 0.09, 0.018)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.5 }))
    );
    rib.position.set(0.01, -0.04, 0.062);
    hammerPivot.add(fan, rib);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.16, 0.2, 0.03)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }))
    );
    book.position.set(0, -0.02, 0.06);
    const spine = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.03, 0.2, 0.034)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 }))
    );
    spine.position.set(-0.075, -0.02, 0.06);
    hammerPivot.add(book, spine);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildFilipinoWalkingCane(t, 0x4f2b14, 0.96));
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
    const bowMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.4 }));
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

    if (cfg.hairStyle === "braids_ribbon" || cfg.hairStyle === "long_sampaguita") {
      const len = cfg.hairStyle === "long_sampaguita" ? 0.54 : 0.36;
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

    if (cfg.hairStyle === "long_sampaguita") {
      // White Sampaguita jasmine hair flower accent
      const flw = new THREE.Mesh(
        t.trackGeo(new THREE.SphereGeometry(0.052, 10, 10)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 }))
      );
      flw.position.set(-0.28, 0.54, 0.24);
      const center = new THREE.Mesh(
        t.trackGeo(new THREE.SphereGeometry(0.022, 8, 8)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }))
      );
      center.position.set(-0.29, 0.54, 0.28);
      headPivot.add(flw, center);
    }

    if (
      cfg.hairStyle === "chignon_gold" ||
      cfg.hairStyle === "pearl_bun" ||
      cfg.hairStyle === "salt_pepper_bun" ||
      cfg.hairStyle === "white_bun"
    ) {
      const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.155, 16, 14)), hairMat);
      bun.position.set(0, 0.51, -0.39);
      headPivot.add(bun);

      if (cfg.hairStyle === "pearl_bun") {
        const pearlMat = t.trackMat(
          new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.18, metalness: 0.12 })
        );
        for (let i = -1; i <= 1; i += 1) {
          const pearl = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.028, 10, 10)), pearlMat);
          pearl.position.set(i * 0.068, 0.57, -0.3);
          headPivot.add(pearl);
        }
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

  if (stage === "ph_female_senior_68y" || stage === "ph_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x6b422d,
        transparent: true,
        opacity: stage === "ph_female_elder_83y" ? 0.42 : 0.24,
      })
    );
    const lines = stage === "ph_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.5 + i * 0.03, 0.374);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "ph_female_senior_68y" || stage === "ph_female_elder_83y";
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
    const breathFreq = stage === "ph_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
    const breathAmp = isElder ? 0.017 : 0.013;
    const breath = Math.sin(timeSec * breathFreq);
    bodyPivot.scale.set(
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.6),
      cfg.bodyScaleY * (1 + breath * breathAmp),
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.6)
    );

    headPivot.rotation.z += Math.sin(timeSec * 0.85 + 0.5) * 0.018;

    if (cfg.prop === "cane") {
      const stride = pose.leftLegX;
      bodyPivot.rotation.x += 0.05;
      hammerPivot.rotation.x = Math.max(
        -0.28,
        Math.min(0.24, -pose.rightArmX * 0.34 + stride * 0.15 + Math.sin(timeSec * 2.0) * 0.03)
      );
      hammerPivot.rotation.z = Math.sin(timeSec * 1.25) * 0.028;
    } else if (cfg.prop === "abaniko") {
      hammerPivot.rotation.z = Math.sin(timeSec * 4.4) * 0.32;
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
