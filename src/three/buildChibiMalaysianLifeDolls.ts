import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type MalaysianMaleLifeStageId =
  | "my_male_baby_8m"
  | "my_male_boy_5y"
  | "my_male_teen_14y"
  | "my_male_young_23y"
  | "my_male_adult_38y"
  | "my_male_mid_54y"
  | "my_male_senior_69y"
  | "my_male_elder_83y";

export type MalaysianFemaleLifeStageId =
  | "my_female_baby_8m"
  | "my_female_girl_5y"
  | "my_female_teen_14y"
  | "my_female_young_22y"
  | "my_female_adult_38y"
  | "my_female_mid_54y"
  | "my_female_senior_68y"
  | "my_female_elder_83y";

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

    ctx.fillStyle = "rgba(253,249,246,0.94)";
    ctx.beginPath();
    ctx.ellipse(128, 130, rx * 1.08, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#171115";
    ctx.lineWidth = isElder ? 9.5 : 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 1.04, ry * 0.92, 0, Math.PI * 1.11, Math.PI * 1.89);
    ctx.stroke();

    const iris = ctx.createRadialGradient(128, 122, 12, 128, 134, ry * 0.82);
    iris.addColorStop(0, "#100b0c");
    iris.addColorStop(0.55, irisColor);
    iris.addColorStop(0.88, edgeColor);
    iris.addColorStop(1, "#181014");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, rx * 0.78, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#070508";
    ctx.beginPath();
    ctx.ellipse(128, 128, rx * 0.42, ry * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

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

function drawBungaRaya(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  petalHex = "#e11d48",
  centerHex = "#facc15"
): void {
  // Malaysian national flower: 5-petal hibiscus (Bunga Raya)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petalHex;
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(a) * rad * 0.5,
      Math.sin(a) * rad * 0.5,
      rad * 0.48,
      rad * 0.36,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = "#9f1239";
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = centerHex;
  ctx.beginPath();
  ctx.arc(0, -rad * 0.08, rad * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSongketWeave(
  ctx: CanvasRenderingContext2D,
  goldHex = "rgba(250,204,21,0.34)",
  step = 32
): void {
  ctx.strokeStyle = goldHex;
  ctx.lineWidth = 2;
  for (let y = step / 2; y < 256; y += step) {
    for (let x = step / 2; x < 256; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, y - step * 0.36);
      ctx.lineTo(x + step * 0.36, y);
      ctx.lineTo(x, y + step * 0.36);
      ctx.lineTo(x - step * 0.36, y);
      ctx.closePath();
      ctx.stroke();
    }
  }
}

function drawBajuMelayuPlacket(
  ctx: CanvasRenderingContext2D,
  trimHex = "#facc15",
  buttons = 4
): void {
  // Traditional Cekak Musang gold neckline & vertical button placket
  ctx.strokeStyle = trimHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 8, 30, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 38);
  ctx.lineTo(128, 128);
  ctx.stroke();
  ctx.fillStyle = trimHex;
  for (let i = 0; i < buttons; i += 1) {
    ctx.beginPath();
    ctx.arc(128, 42 + i * 24, 5.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBatikBorder(
  ctx: CanvasRenderingContext2D,
  yTop: number,
  bgHex: string,
  motifHex: string
): void {
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, yTop, 256, 256 - yTop);
  for (let x = 24; x < 256; x += 48) {
    drawBungaRaya(ctx, x, yTop + 26, 14, motifHex, "#fef08a");
  }
}

function createMaleOutfitTexture(
  stage: MalaysianMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "my_male_baby_8m") {
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(2,132,199,0.16)", 36);
      ctx.fillStyle = "#f0f9ff";
      ctx.beginPath();
      ctx.roundRect(76, 16, 104, 138, 28);
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.stroke();
      drawBungaRaya(ctx, 128, 86, 28, "#e11d48", "#fde047");
    } else if (stage === "my_male_boy_5y") {
      // Festive emerald Baju Melayu
      ctx.fillStyle = "#047857";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(253,224,71,0.25)", 32);
      drawBajuMelayuPlacket(ctx, "#fde047", 4);
      ctx.fillStyle = "#ca8a04";
      ctx.fillRect(0, 212, 256, 44);
      drawSongketWeave(ctx, "rgba(254,249,195,0.45)", 24);
    } else if (stage === "my_male_teen_14y") {
      // Malaysian secondary school uniform: crisp white shirt + royal-blue tie + pocket badge
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(118, 0, 20, 224);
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
      // Gold stripe on tie
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(116, 126);
      ctx.lineTo(140, 114);
      ctx.stroke();
      // School crest pocket
      ctx.fillStyle = "#f1f5f9";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.fillRect(160, 72, 46, 52);
      ctx.strokeRect(160, 72, 46, 52);
      ctx.fillStyle = "#15803d";
      ctx.beginPath();
      ctx.arc(183, 98, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#14532d";
      ctx.fillRect(0, 226, 256, 30);
    } else if (stage === "my_male_young_23y") {
      // Royal teal Baju Melayu Teluk Belanga
      ctx.fillStyle = "#0f766e";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(250,204,21,0.22)", 28);
      drawBajuMelayuPlacket(ctx, "#facc15", 3);
      drawBatikBorder(ctx, 206, "#115e59", "#fbbf24");
    } else if (stage === "my_male_adult_38y") {
      // Deep navy Baju Melayu Cekak Musang with gold buttons
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(250,204,21,0.24)", 30);
      drawBajuMelayuPlacket(ctx, "#facc15", 5);
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(0, 206, 256, 50);
      drawSongketWeave(ctx, "rgba(253,224,71,0.42)", 22);
    } else if (stage === "my_male_mid_54y") {
      // Rich maroon Baju Melayu with gold songket trim
      ctx.fillStyle = "#881337";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(253,224,71,0.28)", 32);
      drawBajuMelayuPlacket(ctx, "#fde047", 4);
      ctx.fillStyle = "#a16207";
      ctx.fillRect(0, 210, 256, 46);
    } else if (stage === "my_male_senior_69y") {
      // Cream-gold silk Baju Melayu
      ctx.fillStyle = "#f5efe0";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(180,83,9,0.22)", 28);
      drawBajuMelayuPlacket(ctx, "#b45309", 4);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(0, 208, 256, 48);
    } else {
      // Elder Datuk 83y: Heritage ivory silk Baju Melayu with emerald-gold songket border
      ctx.fillStyle = "#f3efe5";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(161,98,7,0.22)", 28);
      drawBajuMelayuPlacket(ctx, "#b45309", 5);
      drawBatikBorder(ctx, 206, "#065f46", "#facc15");
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createFemaleOutfitTexture(
  stage: MalaysianFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "my_female_baby_8m") {
      ctx.fillStyle = "#fce7f3";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(219,39,119,0.14)", 36);
      ctx.fillStyle = "#fff1f2";
      ctx.beginPath();
      ctx.roundRect(78, 16, 100, 138, 28);
      ctx.fill();
      ctx.strokeStyle = "#f472b6";
      ctx.lineWidth = 4;
      ctx.stroke();
      drawBungaRaya(ctx, 128, 86, 28, "#e11d48", "#fde047");
    } else if (stage === "my_female_girl_5y") {
      // Bright hibiscus-pink Baju Kurung
      ctx.fillStyle = "#ec4899";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(254,240,138,0.28)", 30);
      drawBungaRaya(ctx, 90, 96, 20, "#fdf2f8", "#facc15");
      drawBungaRaya(ctx, 166, 96, 20, "#fdf2f8", "#facc15");
      drawBatikBorder(ctx, 200, "#be185d", "#fde047");
    } else if (stage === "my_female_teen_14y") {
      // Classic Malaysian school uniform: crisp white Baju Kurung top over turquoise Kain
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(0, 212, 256, 44);
      // Small round collar & button
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(128, 10, 28, 0, Math.PI);
      ctx.stroke();
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.arc(128, 42, 6, 0, Math.PI * 2);
      ctx.fill();
      // Name tag & badge
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(156, 76, 46, 18);
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(179, 114, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "my_female_young_22y") {
      // Crimson-rose Baju Kebaya with triple gold Kerongsang brooches
      ctx.fillStyle = "#be123c";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(253,224,71,0.24)", 28);
      // Kebaya front gold lapel trim
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(98, 0);
      ctx.lineTo(128, 200);
      ctx.lineTo(158, 0);
      ctx.stroke();
      // Triple Kerongsang brooches
      ctx.fillStyle = "#facc15";
      for (const y of [68, 104, 140]) {
        drawBungaRaya(ctx, 128, y, 10, "#facc15", "#ffffff");
      }
      drawBatikBorder(ctx, 204, "#881337", "#fbbf24");
    } else if (stage === "my_female_adult_38y") {
      // Emerald-gold Baju Kurung Songket
      ctx.fillStyle = "#047857";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(253,224,71,0.3)", 26);
      drawBajuMelayuPlacket(ctx, "#fde047", 2);
      drawBatikBorder(ctx, 202, "#064e3b", "#fde047");
    } else if (stage === "my_female_mid_54y") {
      // Royal-plum Baju Kurung with batik floral hem
      ctx.fillStyle = "#6b21a8";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(253,224,71,0.24)", 30);
      drawBungaRaya(ctx, 128, 102, 18, "#facc15", "#fdf2f8");
      drawBatikBorder(ctx, 202, "#4c1d95", "#fbbf24");
    } else if (stage === "my_female_senior_68y") {
      // Warm gold-amber Baju Kurung
      ctx.fillStyle = "#b45309";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(254,249,195,0.28)", 28);
      drawBajuMelayuPlacket(ctx, "#fef08a", 3);
      drawBatikBorder(ctx, 202, "#78350f", "#fde047");
    } else {
      // Elder Nenek 83y: Heritage brown-gold Baju Kebaya Labuh
      ctx.fillStyle = "#5c3422";
      ctx.fillRect(0, 0, 256, 256);
      drawSongketWeave(ctx, "rgba(253,224,71,0.24)", 28);
      ctx.strokeStyle = "#fde68a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(104, 0);
      ctx.lineTo(128, 198);
      ctx.lineTo(152, 0);
      ctx.stroke();
      for (const y of [70, 110, 148]) {
        drawBungaRaya(ctx, 128, y, 9, "#facc15", "#fef9c3");
      }
      drawBatikBorder(ctx, 204, "#3e2214", "#facc15");
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function buildMalaysianWalkingCane(
  t: RigTracker,
  woodHex = 0x5c2e14,
  scale = 1.0
): THREE.Group {
  // Traditional carved Malaysian hardwood (cengal/merbau) cane with brass ferrule & collar
  const cane = new THREE.Group();
  cane.scale.setScalar(scale);

  const woodMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: woodHex,
      roughness: 0.34,
      metalness: 0.14,
    })
  );
  const brassMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9a441,
      roughness: 0.22,
      metalness: 0.88,
    })
  );

  const shaft = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.025, 0.021, 0.86, 12)),
    woodMat
  );
  shaft.position.set(0, -0.34, 0.02);
  cane.add(shaft);

  const ferrule = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.022, 0.017, 0.08, 12)),
    brassMat
  );
  ferrule.position.set(0, -0.76, 0.02);
  cane.add(ferrule);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.032, 0.027, 0.048, 12)),
    brassMat
  );
  collar.position.set(0, 0.075, 0.02);
  cane.add(collar);

  const handle = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.068, 0.024, 10, 18, Math.PI)),
    woodMat
  );
  handle.position.set(0, 0.095, -0.048);
  handle.rotation.y = Math.PI / 2;
  cane.add(handle);

  const tip = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.025, 10, 10)),
    brassMat
  );
  tip.position.set(0, 0.095, -0.116);
  cane.add(tip);

  return cane;
}

function addSongkokCap(
  headPivot: THREE.Group,
  t: RigTracker,
  colorHex: number,
  height = 0.24,
  isKopiah = false
): void {
  const mat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: isKopiah ? 0.62 : 0.86,
      metalness: 0.04,
    })
  );
  const cap = new THREE.Mesh(
    t.trackGeo(
      isKopiah
        ? new THREE.SphereGeometry(0.415, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.42)
        : new THREE.CylinderGeometry(0.37, 0.405, height, 22)
    ),
    mat
  );
  cap.scale.set(1.04, 1.0, 0.99);
  cap.position.set(0, isKopiah ? 0.46 : 0.62, -0.01);
  headPivot.add(cap);

  const trim = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.398, 0.012, 8, 24)),
    t.trackMat(
      new THREE.MeshStandardMaterial({
        color: isKopiah ? 0xd9a441 : 0xfacc15,
        roughness: 0.35,
        metalness: 0.6,
      })
    )
  );
  trim.rotation.x = Math.PI / 2;
  trim.scale.set(1.02, 0.99, 1);
  trim.position.set(0, isKopiah ? 0.565 : 0.515, -0.01);
  headPivot.add(trim);
}

interface MaleStageConfig {
  stage: MalaysianMaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  pantsHex: number;
  sleeveHex: number;
  sampingHex?: number;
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
  headwear: "none" | "songkok" | "kopiah";
  glasses: "none" | "wire" | "round_gold";
  facialHair: "none" | "stache" | "stache_beard";
  prop: "none" | "gasing" | "school_strap" | "cane";
}

const MALE_CONFIGS: Record<MalaysianMaleLifeStageId, MaleStageConfig> = {
  my_male_baby_8m: {
    stage: "my_male_baby_8m",
    skinHex: 0xe8b28d,
    hairHex: 0x1a1416,
    pantsHex: 0xbae6fd,
    sleeveHex: 0xbae6fd,
    shoeHex: 0xfffbeb,
    cheekHex: 0xec8e8e,
    bodyScaleY: 0.78,
    bodyScaleXZ: 1.07,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_wisps",
    headwear: "none",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  my_male_boy_5y: {
    stage: "my_male_boy_5y",
    skinHex: 0xe0a781,
    hairHex: 0x161215,
    pantsHex: 0x065f46,
    sleeveHex: 0x047857,
    sampingHex: 0xca8a04,
    shoeHex: 0x451a03,
    cheekHex: 0xe48986,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.04,
    hairStyle: "boy_crop",
    headwear: "songkok",
    glasses: "none",
    facialHair: "none",
    prop: "gasing",
  },
  my_male_teen_14y: {
    stage: "my_male_teen_14y",
    skinHex: 0xd99f77,
    hairHex: 0x141114,
    pantsHex: 0x14532d,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x18181b,
    cheekHex: 0xdd8580,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.97,
    hairStyle: "teen_short",
    headwear: "songkok",
    glasses: "none",
    facialHair: "none",
    prop: "school_strap",
  },
  my_male_young_23y: {
    stage: "my_male_young_23y",
    skinHex: 0xd49870,
    hairHex: 0x161316,
    pantsHex: 0x0f766e,
    sleeveHex: 0x0f766e,
    sampingHex: 0xd97706,
    shoeHex: 0x1c1917,
    cheekHex: 0xd6817a,
    bodyScaleY: 1.04,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "young_part",
    headwear: "songkok",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  my_male_adult_38y: {
    stage: "my_male_adult_38y",
    skinHex: 0xcf9169,
    hairHex: 0x181416,
    pantsHex: 0x1e3a8a,
    sleeveHex: 0x1e3a8a,
    sampingHex: 0x7f1d1d,
    shoeHex: 0x1c1917,
    cheekHex: 0xcf7c74,
    bodyScaleY: 1.05,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "adult_sweep",
    headwear: "songkok",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  my_male_mid_54y: {
    stage: "my_male_mid_54y",
    skinHex: 0xc78962,
    hairHex: 0x2e2c30,
    templeStreakHex: 0x9ca3af,
    pantsHex: 0x881337,
    sleeveHex: 0x881337,
    sampingHex: 0xa16207,
    shoeHex: 0x29211d,
    cheekHex: 0xc67870,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    headwear: "songkok",
    glasses: "wire",
    facialHair: "stache",
    prop: "none",
  },
  my_male_senior_69y: {
    stage: "my_male_senior_69y",
    skinHex: 0xc0825b,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    pantsHex: 0x78350f,
    sleeveHex: 0xf5efe0,
    sampingHex: 0x92400e,
    shoeHex: 0x451a03,
    cheekHex: 0xbe736a,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_silver",
    headwear: "kopiah",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  my_male_elder_83y: {
    stage: "my_male_elder_83y",
    skinHex: 0xb97c56,
    hairHex: 0xf1f5f9,
    pantsHex: 0x064e3b,
    sleeveHex: 0xf3efe5,
    sampingHex: 0x065f46,
    shoeHex: 0x451a03,
    cheekHex: 0xb57068,
    bodyScaleY: 0.93,
    bodyScaleXZ: 0.99,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_white",
    headwear: "kopiah",
    glasses: "round_gold",
    facialHair: "stache_beard",
    prop: "cane",
  },
};

/**
 * Builds articulated procedural Malaysian male characters across all 8 life stages
 * from an 8-month-old baby (`my_male_baby_8m`) to an 83-year-old grandfather (*Datuk*)
 * wearing a silk *Baju Melayu* with *Kopiah* and *Samping*, holding a carved cengal walking cane (`my_male_elder_83y`).
 */
export function buildChibiMalaysianMaleLifeDoll(
  stage: MalaysianMaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.72, metalness: 0.05 })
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
      opacity: stage === "my_male_baby_8m" ? 0.56 : 0.28,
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

  // Traditional woven Samping waist cloth over Baju Melayu trousers
  if (cfg.sampingHex !== undefined) {
    const samping = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.275, 0.305, 0.24, 22)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: cfg.sampingHex,
          roughness: 0.56,
          metalness: 0.18,
        })
      )
    );
    samping.position.y = 0.19;
    bodyPivot.add(samping);

    const goldBand = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.295, 0.015, 8, 22)),
      t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.65 })
      )
    );
    goldBand.rotation.x = Math.PI / 2;
    goldBand.position.y = 0.085;
    bodyPivot.add(goldBand);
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
    stage === "my_male_baby_8m" ? skinMat : sleeveMat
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
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "my_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "my_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.32);
    shoe.position.set(0, stage === "my_male_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "my_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    if (stage === "my_male_adult_38y" || stage === "my_male_senior_69y" || stage === "my_male_elder_83y") {
      const cuff = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.032, 12)),
        t.trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfacc15,
            roughness: 0.3,
            metalness: 0.62,
          })
        )
      );
      cuff.position.y = -0.22;
      pivot.add(cuff);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "my_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "gasing") {
    // Traditional Malaysian spinning top (Gasing) for 5yo boy
    const gasingBody = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.088, 0.03, 0.065, 16)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.38, metalness: 0.15 }))
    );
    gasingBody.position.set(0.02, 0.0, 0.06);
    const rim = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.084, 0.012, 8, 16)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.68 }))
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0.02, 0.025, 0.06);
    const pin = new THREE.Mesh(
      t.trackGeo(new THREE.ConeGeometry(0.018, 0.055, 10)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.22, metalness: 0.85 }))
    );
    pin.rotation.x = Math.PI;
    pin.position.set(0.02, -0.055, 0.06);
    hammerPivot.add(gasingBody, rim, pin);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildMalaysianWalkingCane(t, 0x5e2d12, 1.0));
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
    const cap = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.405, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      hairMat
    );
    cap.position.set(0, 0.4, -0.025);
    headPivot.add(cap);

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

  if (cfg.headwear === "songkok") {
    addSongkokCap(headPivot, t, 0x111827, 0.22, false);
  } else if (cfg.headwear === "kopiah") {
    addSongkokCap(headPivot, t, 0xf8fafc, 0.2, true);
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

  if (stage === "my_male_senior_69y" || stage === "my_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x6b422d,
        transparent: true,
        opacity: stage === "my_male_elder_83y" ? 0.44 : 0.25,
      })
    );
    const lines = stage === "my_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.5 + i * 0.03, 0.378);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "my_male_senior_69y" || stage === "my_male_elder_83y";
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
    const breathFreq = stage === "my_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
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
    } else if (cfg.prop === "gasing") {
      hammerPivot.rotation.y = timeSec * 5.2;
      hammerPivot.rotation.z = Math.sin(timeSec * 3.6) * 0.16;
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
  stage: MalaysianFemaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  skirtHex: number;
  sleeveHex: number;
  tudungHex?: number;
  shoeHex: number;
  cheekHex: number;
  isLongDress: boolean;
  bodyScaleY: number;
  bodyScaleXZ: number;
  headScale: number;
  eyeScale: number;
  hairStyle:
    | "baby_bow"
    | "braids_ribbon"
    | "tudung"
    | "long_hibiscus"
    | "chignon_gold"
    | "tudung_brooch"
    | "tudung_cream"
    | "white_bun";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "wau" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<MalaysianFemaleLifeStageId, FemaleStageConfig> = {
  my_female_baby_8m: {
    stage: "my_female_baby_8m",
    skinHex: 0xecb792,
    hairHex: 0x1a1417,
    skirtHex: 0xfce7f3,
    sleeveHex: 0xfce7f3,
    shoeHex: 0xfff7ed,
    cheekHex: 0xf0929a,
    isLongDress: false,
    bodyScaleY: 0.77,
    bodyScaleXZ: 1.06,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_bow",
    glasses: "none",
    prop: "none",
  },
  my_female_girl_5y: {
    stage: "my_female_girl_5y",
    skinHex: 0xe3ac85,
    hairHex: 0x181318,
    skirtHex: 0xbe185d,
    sleeveHex: 0xec4899,
    shoeHex: 0xfacc15,
    cheekHex: 0xea8f96,
    isLongDress: true,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.05,
    hairStyle: "braids_ribbon",
    glasses: "none",
    prop: "wau",
  },
  my_female_teen_14y: {
    stage: "my_female_teen_14y",
    skinHex: 0xdda47d,
    hairHex: 0x151117,
    skirtHex: 0x0ea5e9,
    sleeveHex: 0xf8fafc,
    tudungHex: 0xf8fafc,
    shoeHex: 0x18181b,
    cheekHex: 0xe28a8e,
    isLongDress: true,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "tudung",
    glasses: "none",
    prop: "notebook",
  },
  my_female_young_22y: {
    stage: "my_female_young_22y",
    skinHex: 0xd89d76,
    hairHex: 0x171217,
    skirtHex: 0x881337,
    sleeveHex: 0xbe123c,
    shoeHex: 0xca8a04,
    cheekHex: 0xde8688,
    isLongDress: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.96,
    hairStyle: "long_hibiscus",
    glasses: "none",
    prop: "none",
  },
  my_female_adult_38y: {
    stage: "my_female_adult_38y",
    skinHex: 0xd2956e,
    hairHex: 0x191418,
    skirtHex: 0x064e3b,
    sleeveHex: 0x047857,
    shoeHex: 0x713f12,
    cheekHex: 0xd68080,
    isLongDress: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.92,
    hairStyle: "chignon_gold",
    glasses: "none",
    prop: "none",
  },
  my_female_mid_54y: {
    stage: "my_female_mid_54y",
    skinHex: 0xca8d67,
    hairHex: 0x332c32,
    templeStreakHex: 0x9ca3af,
    skirtHex: 0x4c1d95,
    sleeveHex: 0x6b21a8,
    tudungHex: 0x7e22ce,
    shoeHex: 0x2c2422,
    cheekHex: 0xcc7b78,
    isLongDress: true,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.99,
    headScale: 0.96,
    eyeScale: 0.9,
    hairStyle: "tudung_brooch",
    glasses: "wire",
    prop: "none",
  },
  my_female_senior_68y: {
    stage: "my_female_senior_68y",
    skinHex: 0xc28560,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    skirtHex: 0x78350f,
    sleeveHex: 0xb45309,
    tudungHex: 0xfef3c7,
    shoeHex: 0x5c3317,
    cheekHex: 0xc37672,
    isLongDress: true,
    bodyScaleY: 0.95,
    bodyScaleXZ: 0.99,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "tudung_cream",
    glasses: "round_gold",
    prop: "none",
  },
  my_female_elder_83y: {
    stage: "my_female_elder_83y",
    skinHex: 0xba7e59,
    hairHex: 0xf1f5f9,
    skirtHex: 0x3e2214,
    sleeveHex: 0x5c3422,
    tudungHex: 0xf5efe0,
    shoeHex: 0x451a03,
    cheekHex: 0xbb726c,
    isLongDress: true,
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
 * Builds articulated procedural Malaysian female characters across all 8 life stages
 * from an 8-month-old baby (`my_female_baby_8m`) to an 83-year-old grandmother (*Nenek*)
 * in a heritage *Baju Kebaya Labuh* with draped *Selendang* shawl holding a carved hardwood cane (`my_female_elder_83y`).
 */
export function buildChibiMalaysianFemaleLifeDoll(
  stage: MalaysianFemaleLifeStageId,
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
      opacity: stage === "my_female_baby_8m" ? 0.56 : 0.34,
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

  // Flowing Batik / Songket Kain Sarong skirt
  if (cfg.isLongDress) {
    const kainPts = [
      new THREE.Vector2(0.35, -0.02),
      new THREE.Vector2(0.34, 0.14),
      new THREE.Vector2(0.3, 0.26),
      new THREE.Vector2(0.24, 0.36),
      new THREE.Vector2(0.0, 0.36),
    ];
    const kain = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(kainPts, 24)), skirtMat);
    kain.position.y = -0.04;
    bodyPivot.add(kain);

    const goldHem = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.345, 0.018, 8, 24)),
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
    stage === "my_female_baby_8m" ? skinMat : sleeveMat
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "my_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "my_female_teen_14y"
        ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }))
        : skinMat
    );
    leg.position.y = stage === "my_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.92, 0.52, 1.28);
    shoe.position.set(0, stage === "my_female_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "my_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "my_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "wau") {
    // Traditional miniature Malaysian Wau Bulan (moon kite) wand for 5yo girl
    const stick = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 }))
    );
    stick.position.set(0.01, -0.02, 0.06);
    const wings = new THREE.Mesh(
      t.trackGeo(new THREE.OctahedronGeometry(0.115, 0)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          roughness: 0.38,
          metalness: 0.22,
        })
      )
    );
    wings.scale.set(1.35, 0.72, 0.18);
    wings.position.set(0.01, 0.1, 0.06);
    const crescent = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.088, 0.022, 8, 18, Math.PI)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 }))
    );
    crescent.rotation.z = Math.PI;
    crescent.position.set(0.01, 0.03, 0.065);
    hammerPivot.add(stick, wings, crescent);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.16, 0.2, 0.03)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }))
    );
    book.position.set(0, -0.02, 0.06);
    const spine = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.03, 0.2, 0.034)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 }))
    );
    spine.position.set(-0.075, -0.02, 0.06);
    hammerPivot.add(book, spine);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildMalaysianWalkingCane(t, 0x4c2410, 0.96));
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

  if (
    cfg.hairStyle === "tudung" ||
    cfg.hairStyle === "tudung_brooch" ||
    cfg.hairStyle === "tudung_cream"
  ) {
    // Graceful sculpted Malaysian Tudung headscarf
    const tudungMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.tudungHex ?? 0xf8fafc,
        roughness: 0.68,
        metalness: 0.04,
      })
    );
    const dome = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.422, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.68)),
      tudungMat
    );
    dome.position.set(0, 0.385, -0.04);
    headPivot.add(dome);

    const drape = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.32, 0.39, 0.38, 22, 1, false, Math.PI * 0.45, Math.PI * 1.1)),
      tudungMat
    );
    drape.position.set(0, 0.14, -0.06);
    headPivot.add(drape);

    const rim = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.36, 0.028, 8, 22)),
      tudungMat
    );
    rim.position.set(0, 0.32, 0.15);
    rim.scale.set(1.02, 1.05, 0.72);
    headPivot.add(rim);

    if (cfg.hairStyle === "tudung_brooch") {
      const brooch = new THREE.Mesh(
        t.trackGeo(new THREE.SphereGeometry(0.036, 10, 10)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.85 }))
      );
      brooch.position.set(0.22, 0.15, 0.31);
      headPivot.add(brooch);
    }
  } else if (cfg.hairStyle === "baby_bow") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.028, 0.13, 6)), hairMat);
      wisp.position.set(i * 0.052, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
    const bowMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.4 }));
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

    if (cfg.hairStyle === "braids_ribbon" || cfg.hairStyle === "long_hibiscus") {
      const len = cfg.hairStyle === "long_hibiscus" ? 0.54 : 0.36;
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

    if (cfg.hairStyle === "long_hibiscus") {
      // Red Bunga Raya hibiscus hair accent
      const flw = new THREE.Mesh(
        t.trackGeo(new THREE.SphereGeometry(0.062, 10, 10)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.48 }))
      );
      flw.position.set(-0.28, 0.54, 0.24);
      const center = new THREE.Mesh(
        t.trackGeo(new THREE.SphereGeometry(0.024, 8, 8)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }))
      );
      center.position.set(-0.29, 0.54, 0.285);
      headPivot.add(flw, center);
    }

    if (cfg.hairStyle === "chignon_gold" || cfg.hairStyle === "white_bun") {
      const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.155, 16, 14)), hairMat);
      bun.position.set(0, 0.51, -0.39);
      headPivot.add(bun);

      const pin = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.38, 8)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.22, metalness: 0.9 }))
      );
      pin.rotation.z = 0.78;
      pin.position.set(0.08, 0.55, -0.38);
      headPivot.add(pin);
    }

    // Draped Selendang shawl over elder Nenek's crown
    if (stage === "my_female_elder_83y") {
      const selendang = new THREE.Mesh(
        t.trackGeo(new THREE.SphereGeometry(0.415, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.42)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf5efe0, roughness: 0.72 }))
      );
      selendang.position.set(0, 0.44, -0.05);
      headPivot.add(selendang);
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

  if (stage === "my_female_senior_68y" || stage === "my_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x6b422d,
        transparent: true,
        opacity: stage === "my_female_elder_83y" ? 0.42 : 0.24,
      })
    );
    const lines = stage === "my_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.5 + i * 0.03, 0.374);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "my_female_senior_68y" || stage === "my_female_elder_83y";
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
    const breathFreq = stage === "my_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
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
    } else if (cfg.prop === "wau") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.1) * 0.24;
      hammerPivot.rotation.y = Math.sin(timeSec * 1.8) * 0.16;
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
