import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type MongolianMaleLifeStageId =
  | "mn_male_baby_8m"
  | "mn_male_boy_5y"
  | "mn_male_teen_14y"
  | "mn_male_young_23y"
  | "mn_male_adult_38y"
  | "mn_male_mid_54y"
  | "mn_male_senior_69y"
  | "mn_male_elder_83y";

export type MongolianFemaleLifeStageId =
  | "mn_female_baby_8m"
  | "mn_female_girl_5y"
  | "mn_female_teen_14y"
  | "mn_female_young_22y"
  | "mn_female_adult_38y"
  | "mn_female_mid_54y"
  | "mn_female_senior_68y"
  | "mn_female_elder_83y";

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
    const ry = Math.round((isElder ? 74 : 84) * sizeFactor);

    ctx.fillStyle = "rgba(253,250,248,0.95)";
    ctx.beginPath();
    ctx.ellipse(128, 130, rx * 1.08, ry * 0.94, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#191314";
    ctx.lineWidth = isElder ? 9.5 : 13.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 1.04, ry * 0.9, 0, Math.PI * 1.11, Math.PI * 1.89);
    ctx.stroke();

    const iris = ctx.createRadialGradient(128, 122, 12, 128, 134, ry * 0.8);
    iris.addColorStop(0, "#120c0a");
    iris.addColorStop(0.55, irisColor);
    iris.addColorStop(0.88, edgeColor);
    iris.addColorStop(1, "#181312");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, rx * 0.78, ry * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#070607";
    ctx.beginPath();
    ctx.ellipse(128, 128, rx * 0.42, ry * 0.42, 0, 0, Math.PI * 2);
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

function drawUlziiEndlessKnot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  goldHex = "#facc15"
): void {
  // Traditional Mongolian Ulzii endless-knot emblem symbolizing harmony & longevity
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = goldHex;
  ctx.lineWidth = Math.max(2, size * 0.14);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const r = size * 0.45;
  for (let i = 0; i < 4; i += 1) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.strokeRect(-r * 0.52, -r * 0.92, r * 1.04, r * 0.76);
    ctx.restore();
  }
  ctx.restore();
}

function drawAlkhanHeeBorder(
  ctx: CanvasRenderingContext2D,
  y: number,
  colorHex = "#facc15",
  bgHex = "#991b1b"
): void {
  // Classic Mongolian stepped key meander border ("Alkhan Hee")
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, y, 256, 20);
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 3;
  for (let x = 0; x < 256; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 16);
    ctx.lineTo(x + 2, y + 4);
    ctx.lineTo(x + 18, y + 4);
    ctx.lineTo(x + 18, y + 14);
    ctx.lineTo(x + 10, y + 14);
    ctx.lineTo(x + 10, y + 9);
    ctx.stroke();
  }
}

function drawDeelLapelAndSash(
  ctx: CanvasRenderingContext2D,
  trimHex: string,
  sashHex: string,
  buttonHex = "#e2b144"
): void {
  // Traditional asymmetric crossed Mongolian Deel lapel fastened to the right
  ctx.strokeStyle = trimHex;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(108, 0);
  ctx.lineTo(156, 48);
  ctx.lineTo(164, 152);
  ctx.stroke();

  // Knot frog buttons along collar & side seam
  ctx.fillStyle = buttonHex;
  for (const [bx, by] of [
    [130, 22],
    [156, 52],
    [164, 96],
    [164, 134],
  ] as const) {
    ctx.beginPath();
    ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vibrant woven silk Büs waist sash
  ctx.fillStyle = sashHex;
  ctx.fillRect(0, 156, 256, 26);
  ctx.strokeStyle = trimHex;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 158);
  ctx.lineTo(256, 158);
  ctx.moveTo(0, 180);
  ctx.lineTo(256, 180);
  ctx.stroke();
}

function createMaleOutfitTexture(
  stage: MongolianMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "mn_male_baby_8m") {
      // Soft sky-blue baby silk Deel romper with gold Ulzii medallion & red sash
      ctx.fillStyle = "#60a5fa";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#facc15", "#dc2626");
      drawUlziiEndlessKnot(ctx, 110, 96, 28, "#fef08a");
      drawAlkhanHeeBorder(ctx, 212, "#fef08a", "#1d4ed8");
    } else if (stage === "mn_male_boy_5y") {
      // Bright crimson festival Deel tunic with golden belt sash
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#facc15", "#f59e0b");
      drawUlziiEndlessKnot(ctx, 106, 98, 26, "#fef08a");
      drawAlkhanHeeBorder(ctx, 206, "#facc15", "#7f1d1d");
    } else if (stage === "mn_male_teen_14y") {
      // Royal cobalt-blue youth Deel with silver-gold trim & orange sash
      ctx.fillStyle = "#1e40af";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#e2e8f0", "#d97706");
      drawUlziiEndlessKnot(ctx, 108, 92, 24, "#facc15");
      drawAlkhanHeeBorder(ctx, 208, "#e2e8f0", "#172554");
    } else if (stage === "mn_male_young_23y") {
      // Emerald steppe horseman silk Deel with ornate gold sash
      ctx.fillStyle = "#0f5132";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#facc15", "#b45309");
      drawUlziiEndlessKnot(ctx, 108, 94, 28, "#facc15");
      drawAlkhanHeeBorder(ctx, 206, "#facc15", "#064e3b");
    } else if (stage === "mn_male_adult_38y") {
      // Deep maroon heritage cashmere Deel with burnt-amber silk sash
      ctx.fillStyle = "#6b1d2f";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#e2b144", "#c2410c");
      drawUlziiEndlessKnot(ctx, 108, 92, 26, "#facc15");
      drawAlkhanHeeBorder(ctx, 208, "#e2b144", "#450a0a");
    } else if (stage === "mn_male_mid_54y") {
      // Distinguished slate-teal wool Deel with bronze-gold brocade
      ctx.fillStyle = "#1e4e5f";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#e2b144", "#ca8a04");
      drawUlziiEndlessKnot(ctx, 108, 92, 26, "#fef08a");
      drawAlkhanHeeBorder(ctx, 208, "#e2b144", "#163a47");
    } else if (stage === "mn_male_senior_69y") {
      // Warm bronze-ochre wool elder Deel with burgundy silk sash
      ctx.fillStyle = "#7c5328";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#facc15", "#7f1d1d");
      drawUlziiEndlessKnot(ctx, 108, 92, 26, "#fef08a");
      drawAlkhanHeeBorder(ctx, 208, "#facc15", "#4a3016");
    } else {
      // Elder Grandpa Batbold 83y: Regal midnight-indigo brocade Deel with gold Ulzii & crimson sash
      ctx.fillStyle = "#1e294a";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#facc15", "#991b1b");
      drawUlziiEndlessKnot(ctx, 108, 92, 30, "#facc15");
      drawAlkhanHeeBorder(ctx, 204, "#facc15", "#172554");
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createFemaleOutfitTexture(
  stage: MongolianFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "mn_female_baby_8m") {
      // Soft rose-pink baby silk Deel romper with gold Ulzii motif
      ctx.fillStyle = "#f472b6";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#fef08a", "#facc15");
      drawUlziiEndlessKnot(ctx, 108, 96, 26, "#fef9c3");
      drawAlkhanHeeBorder(ctx, 212, "#fef08a", "#be185d");
    } else if (stage === "mn_female_girl_5y") {
      // Coral-red festive silk Deel with turquoise sash & gold key trim
      ctx.fillStyle = "#e11d48";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#fef08a", "#0d9488");
      drawUlziiEndlessKnot(ctx, 106, 98, 26, "#fef08a");
      drawAlkhanHeeBorder(ctx, 206, "#fef08a", "#9f1239");
    } else if (stage === "mn_female_teen_14y") {
      // Sky-turquoise youth Deel with silver-pink embroidered sash
      ctx.fillStyle = "#0e7490";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#fde68a", "#e11d48");
      drawUlziiEndlessKnot(ctx, 108, 94, 24, "#fef9c3");
      drawAlkhanHeeBorder(ctx, 208, "#fde68a", "#155e75");
    } else if (stage === "mn_female_young_22y") {
      // Regal sapphire-crimson brocade Mongolian ceremonial Deel
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#facc15", "#dc2626");
      drawUlziiEndlessKnot(ctx, 108, 94, 28, "#facc15");
      drawAlkhanHeeBorder(ctx, 204, "#facc15", "#991b1b");
    } else if (stage === "mn_female_adult_38y") {
      // Deep jade-teal cashmere Deel with gold trim & crimson silk sash
      ctx.fillStyle = "#115e59";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#facc15", "#991b1b");
      drawUlziiEndlessKnot(ctx, 108, 94, 26, "#facc15");
      drawAlkhanHeeBorder(ctx, 206, "#facc15", "#042f2e");
    } else if (stage === "mn_female_mid_54y") {
      // Royal plum silk Deel with bronze-gold brocade sash
      ctx.fillStyle = "#6b2152";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#facc15", "#ca8a04");
      drawUlziiEndlessKnot(ctx, 108, 92, 26, "#fef08a");
      drawAlkhanHeeBorder(ctx, 206, "#facc15", "#4a1238");
    } else if (stage === "mn_female_senior_68y") {
      // Warm burgundy-amber silk elder Deel with gold Ulzii pattern
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#fde68a", "#b45309");
      drawUlziiEndlessKnot(ctx, 108, 92, 26, "#fde68a");
      drawAlkhanHeeBorder(ctx, 206, "#fde68a", "#450a0a");
    } else {
      // Elder Grandma Altangerel 83y: Deep sapphire-plum heirloom brocade Deel & golden Ulzii
      ctx.fillStyle = "#2d2a54";
      ctx.fillRect(0, 0, 256, 256);
      drawDeelLapelAndSash(ctx, "#facc15", "#b91c1c");
      drawUlziiEndlessKnot(ctx, 108, 92, 30, "#facc15");
      drawAlkhanHeeBorder(ctx, 204, "#facc15", "#1e1b4b");
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function buildMongolianWalkingCane(
  t: RigTracker,
  woodHex = 0x5c341a,
  scale = 1.0
): THREE.Group {
  // Carved Mongolian cedar/birch curved-handle walking cane with golden brass collar, ferrule & rubber tip
  const cane = new THREE.Group();
  cane.scale.setScalar(scale);

  const woodMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: woodHex,
      roughness: 0.34,
      metalness: 0.1,
    })
  );
  const brassMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2b144,
      roughness: 0.2,
      metalness: 0.92,
    })
  );
  const rubberTipMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e2024,
      roughness: 0.88,
      metalness: 0.0,
    })
  );

  const shaft = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.025, 0.021, 0.85, 12)),
    woodMat
  );
  shaft.position.set(0, -0.335, 0.02);
  cane.add(shaft);

  const ferrule = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.022, 0.018, 0.075, 12)),
    brassMat
  );
  ferrule.position.set(0, -0.745, 0.02);
  cane.add(ferrule);

  const rubberTip = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.02, 0.022, 0.032, 10)),
    rubberTipMat
  );
  rubberTip.position.set(0, -0.79, 0.02);
  cane.add(rubberTip);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.033, 0.028, 0.05, 12)),
    brassMat
  );
  collar.position.set(0, 0.072, 0.02);
  cane.add(collar);

  const handle = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.072, 0.024, 10, 20, Math.PI)),
    woodMat
  );
  handle.position.set(0, 0.092, -0.052);
  handle.rotation.y = Math.PI / 2;
  cane.add(handle);

  const tip = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.025, 10, 10)),
    brassMat
  );
  tip.position.set(0, 0.092, -0.124);
  cane.add(tip);

  return cane;
}

function addLoovuuzHat(
  headPivot: THREE.Group,
  t: RigTracker,
  crownHex = 0x991b1b,
  furHex = 0x3b2a22
): void {
  // Iconic Mongolian conical fur-trimmed Loovuuz/Malgai hat with golden finial & twin back ribbons
  const furMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: furHex, roughness: 0.94, metalness: 0.0 })
  );
  const silkMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: crownHex, roughness: 0.56, metalness: 0.14 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.85 })
  );

  const brim = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.415, 0.095, 10, 24)),
    furMat
  );
  brim.rotation.x = Math.PI / 2;
  brim.position.set(0, 0.55, 0);
  headPivot.add(brim);

  const cone = new THREE.Mesh(
    t.trackGeo(new THREE.ConeGeometry(0.39, 0.34, 20)),
    silkMat
  );
  cone.position.set(0, 0.72, -0.01);
  headPivot.add(cone);

  const finial = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.048, 10, 10)),
    goldMat
  );
  finial.position.set(0, 0.9, -0.01);
  headPivot.add(finial);

  const ribbonMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
  );
  for (const s of [-1, 1] as const) {
    const rib = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.048, 0.28, 0.016)), ribbonMat);
    rib.position.set(s * 0.08, 0.56, -0.42);
    rib.rotation.z = s * 0.16;
    headPivot.add(rib);
  }
}

function addSilkHeadscarf(
  headPivot: THREE.Group,
  t: RigTracker,
  scarfHex = 0x7f1d1d
): void {
  const mat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: scarfHex, roughness: 0.72, metalness: 0.08 })
  );
  const hood = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.43, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    mat
  );
  hood.scale.set(1.04, 1.0, 1.04);
  hood.position.set(0, 0.42, -0.04);
  headPivot.add(hood);

  const goldBand = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.415, 0.02, 8, 22)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.8 }))
  );
  goldBand.rotation.x = Math.PI / 2;
  goldBand.position.set(0, 0.53, 0);
  headPivot.add(goldBand);
}

function addWoodenSteppeHorseToy(
  hammerPivot: THREE.Group,
  t: RigTracker,
  bodyHex = 0xd97706
): void {
  // Charming miniature painted Mongolian wooden horse toy
  const mat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.5, metalness: 0.06 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.6 })
  );
  const body = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.036, 0.075, 6, 10)), mat);
  body.rotation.z = Math.PI / 2;
  body.position.set(0, 0.05, 0.05);
  const neck = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.022, 0.028, 0.08, 8)), mat);
  neck.position.set(0.055, 0.095, 0.05);
  neck.rotation.z = -0.35;
  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.028, 8, 8)), goldMat);
  head.scale.set(1.25, 0.85, 0.85);
  head.position.set(0.082, 0.132, 0.05);
  hammerPivot.add(body, neck, head);
}

interface MaleStageConfig {
  stage: MongolianMaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  irisHex: string;
  irisEdgeHex: string;
  pantsHex: number;
  sleeveHex: number;
  scarfHex?: number;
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
  headwear: "none" | "loovuuz_red" | "loovuuz_gold" | "loovuuz_navy";
  glasses: "none" | "wire" | "round_gold";
  facialHair: "none" | "stache" | "stache_beard";
  prop: "none" | "horse_toy" | "satchel" | "cane";
}

const MALE_CONFIGS: Record<MongolianMaleLifeStageId, MaleStageConfig> = {
  mn_male_baby_8m: {
    stage: "mn_male_baby_8m",
    skinHex: 0xf4cfb0,
    hairHex: 0x1c1917,
    irisHex: "#3d2614",
    irisEdgeHex: "#6b4528",
    pantsHex: 0x1d4ed8,
    sleeveHex: 0x60a5fa,
    shoeHex: 0x451a03,
    cheekHex: 0xf08c96,
    bodyScaleY: 0.78,
    bodyScaleXZ: 1.07,
    headScale: 1.13,
    eyeScale: 1.08,
    hairStyle: "baby_wisps",
    headwear: "none",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  mn_male_boy_5y: {
    stage: "mn_male_boy_5y",
    skinHex: 0xf0c5a2,
    hairHex: 0x1c1917,
    irisHex: "#3d2614",
    irisEdgeHex: "#6b4528",
    pantsHex: 0x1e293b,
    sleeveHex: 0xb91c1c,
    shoeHex: 0x3b2110,
    cheekHex: 0xea858e,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.03,
    hairStyle: "boy_crop",
    headwear: "loovuuz_red",
    glasses: "none",
    facialHair: "none",
    prop: "horse_toy",
  },
  mn_male_teen_14y: {
    stage: "mn_male_teen_14y",
    skinHex: 0xecbe99,
    hairHex: 0x181617,
    irisHex: "#3a2515",
    irisEdgeHex: "#64432a",
    pantsHex: 0x172554,
    sleeveHex: 0x1e40af,
    shoeHex: 0x261a14,
    cheekHex: 0xe48086,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.96,
    hairStyle: "teen_short",
    headwear: "none",
    glasses: "none",
    facialHair: "none",
    prop: "satchel",
  },
  mn_male_young_23y: {
    stage: "mn_male_young_23y",
    skinHex: 0xe8b690,
    hairHex: 0x181617,
    irisHex: "#362212",
    irisEdgeHex: "#5c3c22",
    pantsHex: 0x064e3b,
    sleeveHex: 0x0f5132,
    shoeHex: 0x3b2110,
    cheekHex: 0xdc7a80,
    bodyScaleY: 1.04,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.93,
    hairStyle: "young_part",
    headwear: "none",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  mn_male_adult_38y: {
    stage: "mn_male_adult_38y",
    skinHex: 0xe3af88,
    hairHex: 0x1f1c1c,
    irisHex: "#332012",
    irisEdgeHex: "#593b24",
    pantsHex: 0x3b151e,
    sleeveHex: 0x6b1d2f,
    shoeHex: 0x2c1608,
    cheekHex: 0xd4767c,
    bodyScaleY: 1.05,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.9,
    hairStyle: "adult_sweep",
    headwear: "none",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  mn_male_mid_54y: {
    stage: "mn_male_mid_54y",
    skinHex: 0xdda780,
    hairHex: 0x3b383d,
    templeStreakHex: 0x9ca3af,
    irisHex: "#3b2616",
    irisEdgeHex: "#694a30",
    pantsHex: 0x163a47,
    sleeveHex: 0x1e4e5f,
    shoeHex: 0x2c1608,
    cheekHex: 0xce7378,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.88,
    hairStyle: "mid_gray",
    headwear: "none",
    glasses: "wire",
    facialHair: "stache",
    prop: "none",
  },
  mn_male_senior_69y: {
    stage: "mn_male_senior_69y",
    skinHex: 0xd69f78,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    irisHex: "#422d1d",
    irisEdgeHex: "#73543d",
    pantsHex: 0x452b14,
    sleeveHex: 0x7c5328,
    shoeHex: 0x3b2110,
    cheekHex: 0xc87076,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.86,
    hairStyle: "senior_silver",
    headwear: "loovuuz_gold",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  mn_male_elder_83y: {
    stage: "mn_male_elder_83y",
    skinHex: 0xcf9770,
    hairHex: 0xf1f5f9,
    irisHex: "#473324",
    irisEdgeHex: "#7d604a",
    pantsHex: 0x172038,
    sleeveHex: 0x1e294a,
    scarfHex: 0x991b1b,
    shoeHex: 0x2c1608,
    cheekHex: 0xc06d72,
    bodyScaleY: 0.93,
    bodyScaleXZ: 0.99,
    headScale: 1.0,
    eyeScale: 0.83,
    hairStyle: "elder_white",
    headwear: "loovuuz_navy",
    glasses: "round_gold",
    facialHair: "stache_beard",
    prop: "cane",
  },
};

export function buildChibiMongolianMaleLifeDoll(
  stage: MongolianMaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ color: cfg.hairHex, roughness: 0.62, metalness: 0.05 })
  );
  const outfitTex = t.trackTex(createMaleOutfitTexture(stage, maxAnisotropy));
  const outfitMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.72, metalness: 0.08 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.72, metalness: 0.08 })
  );
  const pantsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.pantsHex, roughness: 0.8, metalness: 0.04 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.38, metalness: 0.16 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "mn_male_baby_8m" ? 0.56 : 0.34,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9b3f47, roughness: 0.6, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.16,
      roughness: 0.22,
      metalness: 0.66,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xb45309,
      emissiveIntensity: 0.14,
      roughness: 0.24,
      metalness: 0.52,
    })
  );

  // Deel robe lower skirt flap for authentic silhouette
  const hips = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.25, 0.31, 0.34, 22)),
    stage === "mn_male_baby_8m" ? pantsMat : sleeveMat
  );
  hips.position.y = 0.09;
  bodyPivot.add(hips);

  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.235, 0.268, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.165, 0.036, 8, 20)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36, metalness: 0.62 }))
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  if (cfg.scarfHex !== undefined) {
    const scarfMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: cfg.scarfHex, roughness: 0.72, metalness: 0.06 })
    );
    const scarfRing = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.175, 0.036, 10, 22)),
      scarfMat
    );
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.y = 0.685;
    bodyPivot.add(scarfRing);
  }

  if (cfg.prop === "satchel") {
    const leatherMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5c341a, roughness: 0.56, metalness: 0.08 })
    );
    for (const s of [-1, 1] as const) {
      const strap = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.048, 0.42, 0.036)), leatherMat);
      strap.position.set(s * 0.17, 0.5, 0.21);
      bodyPivot.add(strap);
    }
    const pack = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.32, 0.28, 0.14)), leatherMat);
    pack.position.set(0, 0.48, -0.27);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "mn_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "mn_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    // Gutul-style upturned boot silhouette
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.56, 1.38);
    shoe.position.set(0, stage === "mn_male_baby_8m" ? -0.25 : -0.34, 0.048);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.074, stage === "mn_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const cuff = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.042, 12)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36, metalness: 0.55 }))
    );
    cuff.position.y = -0.22;
    pivot.add(cuff);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "mn_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "horse_toy") {
    addWoodenSteppeHorseToy(hammerPivot, t, 0xd97706);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildMongolianWalkingCane(t, 0x5c341a, 1.0));
  }

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.72, 0);
  headPivot.scale.setScalar(cfg.headScale);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.39, 26, 22)), skinMat);
  head.scale.set(1.05, 0.96, 0.97);
  head.position.y = 0.34;
  headPivot.add(head);

  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), skinMat);
    ear.scale.set(0.58, 0.98, 0.65);
    ear.position.set(s * 0.395, 0.31, -0.02);
    headPivot.add(ear);
  }

  for (const s of [-1, 1] as const) {
    const cheek = new THREE.Mesh(t.trackGeo(new THREE.CircleGeometry(0.08, 12)), cheekMat);
    cheek.position.set(s * 0.225, 0.24, 0.352);
    cheek.rotation.y = s * 0.38;
    headPivot.add(cheek);
  }

  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 10, 8)), skinMat);
  nose.scale.set(0.96, 0.84, 1.12);
  nose.position.set(0, 0.275, 0.384);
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

  if (cfg.headwear === "loovuuz_red") {
    addLoovuuzHat(headPivot, t, 0xb91c1c, 0x3b2a22);
  } else if (cfg.headwear === "loovuuz_gold") {
    addLoovuuzHat(headPivot, t, 0xca8a04, 0x45352d);
  } else if (cfg.headwear === "loovuuz_navy") {
    addLoovuuzHat(headPivot, t, 0x1e294a, 0xd6cfc7);
  }

  if (cfg.facialHair === "stache" || cfg.facialHair === "stache_beard") {
    const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.032, 0.13, 6, 8));
    for (const s of [-1, 1] as const) {
      const stache = new THREE.Mesh(stacheGeo, hairMat);
      stache.rotation.z = s * -1.2;
      stache.position.set(s * 0.08, 0.228, 0.39);
      headPivot.add(stache);
    }
    if (cfg.facialHair === "stache_beard") {
      const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.115, 0.24, 12)), hairMat);
      beard.rotation.x = Math.PI;
      beard.position.set(0, 0.048, 0.352);
      headPivot.add(beard);
    }
  }

  if (cfg.glasses !== "none") {
    const specMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.glasses === "round_gold" ? 0xca8a04 : 0x64748b,
        roughness: 0.22,
        metalness: 0.92,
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

  if (stage === "mn_male_senior_69y" || stage === "mn_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x7c5442,
        transparent: true,
        opacity: stage === "mn_male_elder_83y" ? 0.4 : 0.22,
      })
    );
    const lines = stage === "mn_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.495 + i * 0.028, 0.376);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "mn_male_senior_69y" || stage === "mn_male_elder_83y";
  const eyeTex = t.trackTex(
    createEyeTexture(cfg.irisHex, cfg.irisEdgeHex, maxAnisotropy, cfg.eyeScale, isElder)
  );
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));
  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.18, 0.19));

  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.155, 0.355, 0.388);
  leftEyePivot.rotation.y = -0.18;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.155, 0.355, 0.388);
  rightEyePivot.rotation.y = 0.18;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.185, 0.394);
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
    const breathFreq = stage === "mn_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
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
      bodyPivot.rotation.x += 0.052;
      hammerPivot.rotation.x = Math.max(
        -0.28,
        Math.min(0.24, -pose.rightArmX * 0.35 + stride * 0.16 + Math.sin(timeSec * 2.1) * 0.03)
      );
      hammerPivot.rotation.z = Math.sin(timeSec * 1.3) * 0.03;
    } else if (cfg.prop === "horse_toy") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.3) * 0.2;
      hammerPivot.rotation.x = Math.cos(timeSec * 2.4) * 0.12;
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
  stage: MongolianFemaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  irisHex: string;
  irisEdgeHex: string;
  skirtHex: number;
  sleeveHex: number;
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
    | "school_braids"
    | "young_loovuuz"
    | "chignon_pearl"
    | "bun_silver"
    | "scarf_senior"
    | "scarf_elder";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "horse_toy" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<MongolianFemaleLifeStageId, FemaleStageConfig> = {
  mn_female_baby_8m: {
    stage: "mn_female_baby_8m",
    skinHex: 0xf6d3b6,
    hairHex: 0x1c1917,
    irisHex: "#3d2614",
    irisEdgeHex: "#6b4528",
    skirtHex: 0xf472b6,
    sleeveHex: 0xf472b6,
    shoeHex: 0x9d174d,
    cheekHex: 0xf48a98,
    isLongDress: false,
    bodyScaleY: 0.77,
    bodyScaleXZ: 1.06,
    headScale: 1.13,
    eyeScale: 1.08,
    hairStyle: "baby_bow",
    glasses: "none",
    prop: "none",
  },
  mn_female_girl_5y: {
    stage: "mn_female_girl_5y",
    skinHex: 0xf2c9a8,
    hairHex: 0x1c1917,
    irisHex: "#3d2614",
    irisEdgeHex: "#6b4528",
    skirtHex: 0xe11d48,
    sleeveHex: 0xe11d48,
    shoeHex: 0x881337,
    cheekHex: 0xec8692,
    isLongDress: false,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.03,
    hairStyle: "braids_ribbon",
    glasses: "none",
    prop: "horse_toy",
  },
  mn_female_teen_14y: {
    stage: "mn_female_teen_14y",
    skinHex: 0xeec29f,
    hairHex: 0x181617,
    irisHex: "#3a2515",
    irisEdgeHex: "#64432a",
    skirtHex: 0x0e7490,
    sleeveHex: 0x0e7490,
    shoeHex: 0x164e63,
    cheekHex: 0xe6808a,
    isLongDress: true,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.97,
    hairStyle: "school_braids",
    glasses: "none",
    prop: "notebook",
  },
  mn_female_young_22y: {
    stage: "mn_female_young_22y",
    skinHex: 0xeaba96,
    hairHex: 0x181617,
    irisHex: "#362212",
    irisEdgeHex: "#5c3c22",
    skirtHex: 0x1d4ed8,
    sleeveHex: 0x1d4ed8,
    shoeHex: 0x1e3a8a,
    cheekHex: 0xe07c86,
    isLongDress: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "young_loovuuz",
    glasses: "none",
    prop: "none",
  },
  mn_female_adult_38y: {
    stage: "mn_female_adult_38y",
    skinHex: 0xe5b38d,
    hairHex: 0x1f1c1c,
    irisHex: "#332012",
    irisEdgeHex: "#593b24",
    skirtHex: 0x0f4d48,
    sleeveHex: 0x115e59,
    shoeHex: 0x2c1f1a,
    cheekHex: 0xd87680,
    isLongDress: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "chignon_pearl",
    glasses: "none",
    prop: "none",
  },
  mn_female_mid_54y: {
    stage: "mn_female_mid_54y",
    skinHex: 0xdfaa84,
    hairHex: 0x453e42,
    templeStreakHex: 0xcbd5e1,
    irisHex: "#3b2616",
    irisEdgeHex: "#694a30",
    skirtHex: 0x571a43,
    sleeveHex: 0x6b2152,
    shoeHex: 0x2e1f2d,
    cheekHex: 0xd2727c,
    isLongDress: true,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.99,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "bun_silver",
    glasses: "wire",
    prop: "none",
  },
  mn_female_senior_68y: {
    stage: "mn_female_senior_68y",
    skinHex: 0xd8a27b,
    hairHex: 0xa3b1bf,
    templeStreakHex: 0xdce3eb,
    irisHex: "#422d1d",
    irisEdgeHex: "#73543d",
    skirtHex: 0x5e1616,
    sleeveHex: 0x7f1d1d,
    shoeHex: 0x2c221d,
    cheekHex: 0xca6f78,
    isLongDress: true,
    bodyScaleY: 0.95,
    bodyScaleXZ: 1.01,
    headScale: 0.98,
    eyeScale: 0.86,
    hairStyle: "scarf_senior",
    glasses: "round_gold",
    prop: "none",
  },
  mn_female_elder_83y: {
    stage: "mn_female_elder_83y",
    skinHex: 0xd19a73,
    hairHex: 0xf1f5f9,
    irisHex: "#473324",
    irisEdgeHex: "#7d604a",
    skirtHex: 0x232042,
    sleeveHex: 0x2d2a54,
    shoeHex: 0x271e1a,
    cheekHex: 0xc26c74,
    isLongDress: true,
    bodyScaleY: 0.91,
    bodyScaleXZ: 0.98,
    headScale: 1.0,
    eyeScale: 0.83,
    hairStyle: "scarf_elder",
    glasses: "round_gold",
    prop: "cane",
  },
};

export function buildChibiMongolianFemaleLifeDoll(
  stage: MongolianFemaleLifeStageId,
  maxAnisotropy = 4
): ChibiApsaraDollRig {
  const cfg = FEMALE_CONFIGS[stage];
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
    new THREE.MeshStandardMaterial({ color: cfg.hairHex, roughness: 0.62, metalness: 0.05 })
  );
  const outfitTex = t.trackTex(createFemaleOutfitTexture(stage, maxAnisotropy));
  const outfitMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.7, metalness: 0.08 })
  );
  const skirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skirtHex, roughness: 0.74, metalness: 0.06 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.72, metalness: 0.08 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.38, metalness: 0.16 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "mn_female_baby_8m" ? 0.56 : 0.36,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb84a5b, roughness: 0.56, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.16,
      roughness: 0.22,
      metalness: 0.66,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xb45309,
      emissiveIntensity: 0.14,
      roughness: 0.24,
      metalness: 0.52,
    })
  );

  if (cfg.isLongDress) {
    const skirt = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.24, 0.36, 0.44, 24)),
      skirtMat
    );
    skirt.position.y = 0.04;
    bodyPivot.add(skirt);
  } else {
    const skirt = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.24, 0.33, 0.28, 22)),
      skirtMat
    );
    skirt.position.y = 0.14;
    bodyPivot.add(skirt);
  }

  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.22, 0.255, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.16, 0.036, 8, 20)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.64 }))
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.685;
  bodyPivot.add(collar);

  if (stage === "mn_female_elder_83y") {
    const shawlMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.72, metalness: 0.06 })
    );
    const shawl = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.248, 0.056, 10, 24)),
      shawlMat
    );
    shawl.rotation.x = Math.PI / 2;
    shawl.position.y = 0.635;
    bodyPivot.add(shawl);
  }

  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.125, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "mn_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "mn_female_baby_8m" || stage === "mn_female_girl_5y" ? skinMat : skirtMat
    );
    leg.position.y = stage === "mn_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.52, 1.36);
    shoe.position.set(0, stage === "mn_female_baby_8m" ? -0.25 : -0.34, 0.045);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.265, 0.62, 0);
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.07, stage === "mn_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const cuff = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.076, 0.076, 0.04, 12)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.6 }))
    );
    cuff.position.y = -0.22;
    pivot.add(cuff);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "mn_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "horse_toy") {
    addWoodenSteppeHorseToy(hammerPivot, t, 0xe11d48);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.14, 0.18, 0.036)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.56 }))
    );
    book.position.set(0, 0.0, 0.05);
    const band = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.025, 0.182, 0.038)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.6 }))
    );
    band.position.set(-0.042, 0.0, 0.05);
    hammerPivot.add(book, band);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildMongolianWalkingCane(t, 0x6b3f20, 0.98));
  }

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.72, 0);
  headPivot.scale.setScalar(cfg.headScale);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.385, 26, 22)), skinMat);
  head.scale.set(1.05, 0.96, 0.97);
  head.position.y = 0.34;
  headPivot.add(head);

  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 10, 10)), skinMat);
    ear.scale.set(0.56, 0.94, 0.62);
    ear.position.set(s * 0.39, 0.31, -0.02);
    headPivot.add(ear);
  }

  for (const s of [-1, 1] as const) {
    const cheek = new THREE.Mesh(t.trackGeo(new THREE.CircleGeometry(0.08, 12)), cheekMat);
    cheek.position.set(s * 0.22, 0.24, 0.348);
    cheek.rotation.y = s * 0.38;
    headPivot.add(cheek);
  }

  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.035, 10, 8)), skinMat);
  nose.scale.set(0.92, 0.82, 1.1);
  nose.position.set(0, 0.275, 0.38);
  headPivot.add(nose);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.4, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.position.set(0, 0.4, -0.025);
  headPivot.add(hairCap);

  if (cfg.templeStreakHex) {
    const streakMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: cfg.templeStreakHex, roughness: 0.64 })
    );
    for (const s of [-1, 1] as const) {
      const lock = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.072, 0.2, 0.14)), streakMat);
      lock.position.set(s * 0.35, 0.42, 0.05);
      headPivot.add(lock);
    }
  }

  if (cfg.hairStyle === "baby_bow") {
    const bowMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
    for (const s of [-1, 1] as const) {
      const wing = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), bowMat);
      wing.scale.set(1.2, 0.65, 0.6);
      wing.position.set(s * 0.09, 0.72, 0.08);
      headPivot.add(wing);
    }
  } else if (cfg.hairStyle === "braids_ribbon" || cfg.hairStyle === "school_braids") {
    const ribbonMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.hairStyle === "braids_ribbon" ? 0xfacc15 : 0xe11d48,
        roughness: 0.45,
      })
    );
    for (const s of [-1, 1] as const) {
      const braid = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.058, 0.24, 6, 10)), hairMat);
      braid.position.set(s * 0.39, 0.15, 0.02);
      braid.rotation.z = s * 0.12;
      headPivot.add(braid);
      const rib = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.048, 8, 8)), ribbonMat);
      rib.position.set(s * 0.4, 0.02, 0.04);
      headPivot.add(rib);
    }
  } else if (cfg.hairStyle === "young_loovuuz") {
    const backHair = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.68, 0.56, 0.18)),
      hairMat
    );
    backHair.position.set(0, 0.12, -0.32);
    headPivot.add(backHair);
    addLoovuuzHat(headPivot, t, 0x1d4ed8, 0xd6cfc7);
  } else if (cfg.hairStyle === "chignon_pearl" || cfg.hairStyle === "bun_silver") {
    const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.165, 16, 14)), hairMat);
    bun.position.set(0, 0.38, -0.4);
    headPivot.add(bun);
    const goldPin = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.015, 0.01, 0.42, 8)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 }))
    );
    goldPin.rotation.z = 1.25;
    goldPin.position.set(0, 0.46, -0.38);
    headPivot.add(goldPin);
  } else if (cfg.hairStyle === "scarf_senior") {
    addSilkHeadscarf(headPivot, t, 0x7f1d1d);
  } else if (cfg.hairStyle === "scarf_elder") {
    addSilkHeadscarf(headPivot, t, 0x2d2a54);
  }

  if (cfg.glasses !== "none") {
    const specMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: cfg.glasses === "round_gold" ? 0xca8a04 : 0x64748b,
        roughness: 0.22,
        metalness: 0.92,
      })
    );
    const lensGeo = t.trackGeo(
      new THREE.TorusGeometry(cfg.glasses === "round_gold" ? 0.095 : 0.086, 0.013, 8, 22)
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

  if (stage === "mn_female_senior_68y" || stage === "mn_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x7c5442,
        transparent: true,
        opacity: stage === "mn_female_elder_83y" ? 0.38 : 0.2,
      })
    );
    const lines = stage === "mn_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.49 + i * 0.028, 0.374);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "mn_female_senior_68y" || stage === "mn_female_elder_83y";
  const eyeTex = t.trackTex(
    createEyeTexture(cfg.irisHex, cfg.irisEdgeHex, maxAnisotropy, cfg.eyeScale, isElder)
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
  mouthPivot.position.set(0, 0.188, 0.39);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.054, 0.014, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.044, 12)),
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
    const breathFreq = stage === "mn_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
    const breathAmp = isElder ? 0.018 : 0.014;
    const breath = Math.sin(timeSec * breathFreq);
    bodyPivot.scale.set(
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.65),
      cfg.bodyScaleY * (1 + breath * breathAmp),
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.65)
    );

    headPivot.rotation.z += Math.sin(timeSec * 0.85) * 0.018;

    if (cfg.prop === "cane") {
      const stride = pose.leftLegX;
      bodyPivot.rotation.x += 0.048;
      hammerPivot.rotation.x = Math.max(
        -0.28,
        Math.min(0.24, -pose.rightArmX * 0.35 + stride * 0.16 + Math.sin(timeSec * 2.0) * 0.03)
      );
      hammerPivot.rotation.z = Math.sin(timeSec * 1.25) * 0.03;
    } else if (cfg.prop === "horse_toy") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.1) * 0.16;
      hammerPivot.rotation.x = Math.cos(timeSec * 2.3) * 0.1;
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
