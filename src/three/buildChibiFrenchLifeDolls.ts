import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type FrenchMaleLifeStageId =
  | "fr_male_baby_8m"
  | "fr_male_boy_5y"
  | "fr_male_teen_14y"
  | "fr_male_young_23y"
  | "fr_male_adult_38y"
  | "fr_male_mid_54y"
  | "fr_male_senior_69y"
  | "fr_male_elder_83y";

export type FrenchFemaleLifeStageId =
  | "fr_female_baby_8m"
  | "fr_female_girl_5y"
  | "fr_female_teen_14y"
  | "fr_female_young_22y"
  | "fr_female_adult_38y"
  | "fr_female_mid_54y"
  | "fr_female_senior_68y"
  | "fr_female_elder_83y";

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

    ctx.fillStyle = "rgba(253,250,248,0.95)";
    ctx.beginPath();
    ctx.ellipse(128, 130, rx * 1.08, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1b161a";
    ctx.lineWidth = isElder ? 9.5 : 13.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 1.04, ry * 0.92, 0, Math.PI * 1.11, Math.PI * 1.89);
    ctx.stroke();

    const iris = ctx.createRadialGradient(128, 122, 12, 128, 134, ry * 0.82);
    iris.addColorStop(0, "#10141c");
    iris.addColorStop(0.55, irisColor);
    iris.addColorStop(0.88, edgeColor);
    iris.addColorStop(1, "#161922");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, rx * 0.78, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#07090e";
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

function drawFleurDeLis(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  fillHex = "#facc15"
): void {
  // Stylized French royal lily (fleur-de-lis) emblem
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fillHex;
  // Center petal
  ctx.beginPath();
  ctx.moveTo(0, -rad);
  ctx.quadraticCurveTo(rad * 0.42, -rad * 0.25, rad * 0.14, rad * 0.35);
  ctx.lineTo(-rad * 0.14, rad * 0.35);
  ctx.quadraticCurveTo(-rad * 0.42, -rad * 0.25, 0, -rad);
  ctx.fill();
  // Side petals
  for (const s of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(s * rad * 0.08, rad * 0.32);
    ctx.quadraticCurveTo(s * rad * 0.95, -rad * 0.38, s * rad * 0.72, rad * 0.22);
    ctx.quadraticCurveTo(s * rad * 0.5, rad * 0.45, s * rad * 0.16, rad * 0.38);
    ctx.fill();
  }
  // Collar band
  ctx.fillRect(-rad * 0.44, rad * 0.22, rad * 0.88, rad * 0.14);
  // Base tail
  ctx.beginPath();
  ctx.moveTo(-rad * 0.2, rad * 0.36);
  ctx.lineTo(rad * 0.2, rad * 0.36);
  ctx.lineTo(0, rad * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBretonStripes(
  ctx: CanvasRenderingContext2D,
  stripeHex: string,
  stripeHeight = 14,
  step = 34
): void {
  ctx.fillStyle = stripeHex;
  for (let y = 0; y < 256; y += step) {
    ctx.fillRect(0, y, 256, stripeHeight);
  }
}

function drawTweedWeave(
  ctx: CanvasRenderingContext2D,
  lineHex: string,
  step = 18
): void {
  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 1.6;
  for (let y = 0; y < 256; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x < 256; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
}

function drawCoatButtons(
  ctx: CanvasRenderingContext2D,
  colorHex = "#d9a441",
  doubleBreasted = false
): void {
  ctx.fillStyle = colorHex;
  if (doubleBreasted) {
    for (let y = 78; y <= 178; y += 34) {
      for (const x of [104, 152]) {
        ctx.beginPath();
        ctx.arc(x, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    for (let y = 72; y <= 174; y += 34) {
      ctx.beginPath();
      ctx.arc(128, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTricolorPin(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w = 24,
  h = 10
): void {
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(cx - w / 2, cy - h / 2, w / 3, h);
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(cx - w / 6, cy - h / 2, w / 3, h);
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(cx + w / 6, cy - h / 2, w / 3, h);
}

function createMaleOutfitTexture(
  stage: FrenchMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "fr_male_baby_8m") {
      // Ivory & sky-blue Breton-striped baby romper with fleur-de-lis bib
      ctx.fillStyle = "#f0f9ff";
      ctx.fillRect(0, 0, 256, 256);
      drawBretonStripes(ctx, "#60a5fa", 12, 32);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(76, 16, 104, 138, 30);
      ctx.fill();
      ctx.strokeStyle = "#3b82f6";
      ctx.lineWidth = 4;
      ctx.stroke();
      drawFleurDeLis(ctx, 128, 84, 28, "#d97706");
    } else if (stage === "fr_male_boy_5y") {
      // Classic Parisian marinière navy-and-white striped shirt + crimson neckerchief
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      drawBretonStripes(ctx, "#1e3a8a", 15, 34);
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(128, 72);
      ctx.closePath();
      ctx.fill();
      drawFleurDeLis(ctx, 178, 132, 16, "#eab308");
    } else if (stage === "fr_male_teen_14y") {
      // Parisian lycéen charcoal jacket over Breton striped tee
      ctx.fillStyle = "#334155";
      ctx.fillRect(0, 0, 256, 256);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(164, 0);
      ctx.lineTo(154, 256);
      ctx.lineTo(102, 256);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(88, 0, 80, 256);
      drawBretonStripes(ctx, "#1e3a8a", 12, 28);
      ctx.restore();
      drawTricolorPin(ctx, 178, 92, 24, 10);
      drawCoatButtons(ctx, "#cbd5e1", false);
    } else if (stage === "fr_male_young_23y") {
      // Montmartre artist classic Breton marinière sweater + ochre scarf trim
      ctx.fillStyle = "#faf8f5";
      ctx.fillRect(0, 0, 256, 256);
      drawBretonStripes(ctx, "#172554", 16, 36);
      ctx.fillStyle = "#b45309";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 90);
      ctx.closePath();
      ctx.fill();
      drawTricolorPin(ctx, 180, 126, 22, 9);
    } else if (stage === "fr_male_adult_38y") {
      // Tailored Parisian slate-blue suit jacket + burgundy silk cravat & tricolor pin
      ctx.fillStyle = "#274060";
      ctx.fillRect(0, 0, 256, 256);
      drawTweedWeave(ctx, "rgba(186,214,245,0.14)", 20);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(98, 0);
      ctx.lineTo(158, 0);
      ctx.lineTo(128, 118);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#881337";
      ctx.beginPath();
      ctx.moveTo(116, 8);
      ctx.lineTo(140, 8);
      ctx.lineTo(128, 92);
      ctx.closePath();
      ctx.fill();
      drawTricolorPin(ctx, 178, 88, 24, 10);
      drawCoatButtons(ctx, "#e2b144", true);
    } else if (stage === "fr_male_mid_54y") {
      // Classic Provence olive-charcoal tweed jacket + cream waistcoat & gold watch chain
      ctx.fillStyle = "#3f4f44";
      ctx.fillRect(0, 0, 256, 256);
      drawTweedWeave(ctx, "rgba(235,230,215,0.16)", 18);
      ctx.fillStyle = "#f5ebd6";
      ctx.fillRect(96, 0, 64, 256);
      ctx.fillStyle = "#7c2d12";
      ctx.beginPath();
      ctx.moveTo(114, 10);
      ctx.lineTo(142, 10);
      ctx.lineTo(128, 76);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128, 176);
      ctx.quadraticCurveTo(156, 196, 184, 170);
      ctx.stroke();
      drawCoatButtons(ctx, "#92400e", false);
    } else if (stage === "fr_male_senior_69y") {
      // Warm burgundy wool cardigan over sky-blue striped shirt & silk cravat
      ctx.fillStyle = "#6e1f2d";
      ctx.fillRect(0, 0, 256, 256);
      drawTweedWeave(ctx, "rgba(255,228,230,0.15)", 20);
      ctx.save();
      ctx.beginPath();
      ctx.rect(96, 0, 64, 256);
      ctx.clip();
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(96, 0, 64, 256);
      drawBretonStripes(ctx, "#60a5fa", 6, 18);
      ctx.restore();
      ctx.fillStyle = "#1e3a8a";
      ctx.beginPath();
      ctx.moveTo(112, 8);
      ctx.lineTo(144, 8);
      ctx.lineTo(128, 62);
      ctx.closePath();
      ctx.fill();
      drawCoatButtons(ctx, "#f5deb3", false);
    } else {
      // Elder Grandpa Henri 83y: Heritage midnight-navy French wool overcoat, burgundy vest & gold fleur-de-lis pin
      ctx.fillStyle = "#1e2942";
      ctx.fillRect(0, 0, 256, 256);
      drawTweedWeave(ctx, "rgba(203,213,225,0.14)", 18);
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(94, 0, 68, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(104, 0);
      ctx.lineTo(152, 0);
      ctx.lineTo(128, 72);
      ctx.closePath();
      ctx.fill();
      drawFleurDeLis(ctx, 180, 92, 16, "#facc15");
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(128, 174);
      ctx.quadraticCurveTo(156, 198, 186, 170);
      ctx.stroke();
      drawCoatButtons(ctx, "#e2b144", false);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createFemaleOutfitTexture(
  stage: FrenchFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "fr_female_baby_8m") {
      // Soft rose & ivory Breton-striped knitted baby romper with lace bib & fleur-de-lis
      ctx.fillStyle = "#fff1f2";
      ctx.fillRect(0, 0, 256, 256);
      drawBretonStripes(ctx, "#f472b6", 12, 32);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(78, 16, 100, 138, 30);
      ctx.fill();
      ctx.strokeStyle = "#ec4899";
      ctx.lineWidth = 4;
      ctx.stroke();
      drawFleurDeLis(ctx, 128, 84, 28, "#d97706");
    } else if (stage === "fr_female_girl_5y") {
      // Classic Parisian crimson-and-white Breton striped pinafore
      ctx.fillStyle = "#fff1f2";
      ctx.fillRect(0, 0, 256, 256);
      drawBretonStripes(ctx, "#dc2626", 14, 34);
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 184, 256, 72);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(156, 62);
      ctx.lineTo(100, 62);
      ctx.closePath();
      ctx.fill();
      drawFleurDeLis(ctx, 128, 118, 18, "#facc15");
    } else if (stage === "fr_female_teen_14y") {
      // Parisian student navy cardigan over ivory blouse & crimson neck ribbon
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(164, 0);
      ctx.lineTo(128, 118);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(114, 16);
      ctx.lineTo(128, 30);
      ctx.lineTo(142, 16);
      ctx.lineTo(136, 56);
      ctx.lineTo(120, 56);
      ctx.closePath();
      ctx.fill();
      drawTricolorPin(ctx, 182, 92, 22, 9);
    } else if (stage === "fr_female_young_22y") {
      // Rive Gauche lavender & cornflower floral dress with cream cardigan trim
      ctx.fillStyle = "#818cf8";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 52; y < 230; y += 64) {
        for (let x = 44; x < 230; x += 68) {
          drawFleurDeLis(ctx, x + ((y / 64) % 2) * 24, y, 16, "#fef08a");
        }
      }
      ctx.fillStyle = "#fef9c3";
      ctx.fillRect(0, 0, 54, 256);
      ctx.fillRect(202, 0, 54, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(128, 12, 34, 0, Math.PI);
      ctx.fill();
    } else if (stage === "fr_female_adult_38y") {
      // Iconic Parisian camel trench coat dress with crimson silk foulard scarf
      ctx.fillStyle = "#c9a374";
      ctx.fillRect(0, 0, 256, 256);
      drawTweedWeave(ctx, "rgba(120,75,35,0.12)", 22);
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 96);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#8a6134";
      ctx.fillRect(0, 178, 256, 22);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.strokeRect(114, 176, 28, 26);
      drawCoatButtons(ctx, "#3f240b", true);
    } else if (stage === "fr_female_mid_54y") {
      // Elegant Bordeaux-plum bouclé jacket dress with cream trim & pearl necklace
      ctx.fillStyle = "#701a3c";
      ctx.fillRect(0, 0, 256, 256);
      drawTweedWeave(ctx, "rgba(255,228,230,0.22)", 16);
      ctx.fillStyle = "#fef9f0";
      ctx.fillRect(116, 0, 24, 256);
      ctx.fillRect(0, 184, 256, 12);
      ctx.fillStyle = "#fefce8";
      for (let i = -4; i <= 4; i += 1) {
        const a = Math.PI * 0.5 + i * 0.22;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 44, 16 + Math.sin(a) * 42, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCoatButtons(ctx, "#e2b144", false);
    } else if (stage === "fr_female_senior_68y") {
      // Cornflower-slate knitted twinset over soft lavender fleur-de-lis dress
      ctx.fillStyle = "#476c9b";
      ctx.fillRect(0, 0, 256, 256);
      drawTweedWeave(ctx, "rgba(224,242,254,0.18)", 18);
      ctx.fillStyle = "#ede9fe";
      ctx.fillRect(98, 0, 60, 256);
      drawFleurDeLis(ctx, 128, 92, 16, "#7c3aed");
      drawFleurDeLis(ctx, 128, 172, 16, "#7c3aed");
      drawCoatButtons(ctx, "#fef3c7", false);
    } else {
      // Elder Gran Colette 83y: Heritage indigo-plum French wool coat dress + lace collar, pearls & golden fleur-de-lis brooch
      ctx.fillStyle = "#4c3563";
      ctx.fillRect(0, 0, 256, 256);
      drawTweedWeave(ctx, "rgba(243,232,255,0.18)", 18);
      ctx.fillStyle = "#fefce8";
      ctx.beginPath();
      ctx.arc(128, 12, 42, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      for (let i = -4; i <= 4; i += 1) {
        const a = Math.PI * 0.5 + i * 0.22;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 48, 18 + Math.sin(a) * 44, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawFleurDeLis(ctx, 176, 86, 17, "#facc15");
      drawCoatButtons(ctx, "#e2b144", false);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function buildFrenchWalkingCane(
  t: RigTracker,
  woodHex = 0x432312,
  scale = 1.0
): THREE.Group {
  // Classic French walnut/chestnut curved-handle walking cane with brass collar, ferrule & rubber tip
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

function addFrenchBeret(
  headPivot: THREE.Group,
  t: RigTracker,
  beretHex = 0x1e293b,
  tiltSign = 1
): void {
  // Iconic soft tilted French wool beret with tiny top stem (cabillou)
  const mat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: beretHex, roughness: 0.88, metalness: 0.02 })
  );
  const group = new THREE.Group();
  group.position.set(tiltSign * 0.04, 0.59, -0.01);
  group.rotation.z = -tiltSign * 0.16;

  const band = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.39, 0.37, 0.06, 24)),
    mat
  );
  group.add(band);

  const crown = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.47, 24, 14)),
    mat
  );
  crown.scale.set(1.06, 0.28, 1.06);
  crown.position.y = 0.07;
  group.add(crown);

  const stem = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.018, 0.022, 0.075, 8)),
    mat
  );
  stem.position.set(0, 0.205, 0);
  stem.rotation.z = tiltSign * 0.18;
  group.add(stem);

  headPivot.add(group);
}

function addClocheHat(
  headPivot: THREE.Group,
  t: RigTracker,
  hatHex = 0x4c3563,
  ribbonHex = 0xeab308
): void {
  // Elegant Parisian felt cloche hat with satin band & tiny rose accent
  const hatMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.84, metalness: 0.02 })
  );
  const dome = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.425, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55)),
    hatMat
  );
  dome.scale.set(1.02, 0.88, 1.05);
  dome.position.set(0, 0.49, -0.02);
  headPivot.add(dome);

  const brim = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.45, 0.56, 0.12, 26, 1, true)),
    hatMat
  );
  brim.scale.set(1.02, 1.0, 1.08);
  brim.position.set(0, 0.51, -0.01);
  headPivot.add(brim);

  const ribbon = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.425, 0.022, 8, 26)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: ribbonHex, roughness: 0.4, metalness: 0.12 }))
  );
  ribbon.rotation.x = Math.PI / 2;
  ribbon.position.set(0, 0.55, -0.015);
  headPivot.add(ribbon);

  const rose = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.056, 10, 10)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5 }))
  );
  rose.position.set(-0.37, 0.57, 0.16);
  headPivot.add(rose);
}

interface MaleStageConfig {
  stage: FrenchMaleLifeStageId;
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
  headwear: "none" | "beret_navy" | "beret_black" | "beret_charcoal";
  glasses: "none" | "wire" | "round_gold";
  facialHair: "none" | "stache" | "stache_beard";
  prop: "none" | "eiffel" | "satchel" | "cane";
}

const MALE_CONFIGS: Record<FrenchMaleLifeStageId, MaleStageConfig> = {
  fr_male_baby_8m: {
    stage: "fr_male_baby_8m",
    skinHex: 0xfadcc8,
    hairHex: 0xc9964c,
    irisHex: "#2d6a9f",
    irisEdgeHex: "#69a8db",
    pantsHex: 0x93c5fd,
    sleeveHex: 0xf0f9ff,
    shoeHex: 0xfef9f0,
    cheekHex: 0xf497a3,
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
  fr_male_boy_5y: {
    stage: "fr_male_boy_5y",
    skinHex: 0xf6d3be,
    hairHex: 0x6b472b,
    irisHex: "#3a5f8a",
    irisEdgeHex: "#6e9bc9",
    pantsHex: 0x1e3a8a,
    sleeveHex: 0xf8fafc,
    scarfHex: 0xdc2626,
    shoeHex: 0x3b2414,
    cheekHex: 0xf294a0,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.04,
    hairStyle: "boy_crop",
    headwear: "beret_navy",
    glasses: "none",
    facialHair: "none",
    prop: "eiffel",
  },
  fr_male_teen_14y: {
    stage: "fr_male_teen_14y",
    skinHex: 0xf2ccb5,
    hairHex: 0x452d1d,
    irisHex: "#4d5d4e",
    irisEdgeHex: "#7e947f",
    pantsHex: 0x1e293b,
    sleeveHex: 0x334155,
    scarfHex: 0x881337,
    shoeHex: 0x18181b,
    cheekHex: 0xea8f98,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.97,
    hairStyle: "teen_short",
    headwear: "none",
    glasses: "none",
    facialHair: "none",
    prop: "satchel",
  },
  fr_male_young_23y: {
    stage: "fr_male_young_23y",
    skinHex: 0xf0c9b0,
    hairHex: 0x3e2a1e,
    irisHex: "#4a5d73",
    irisEdgeHex: "#7f96ad",
    pantsHex: 0x334155,
    sleeveHex: 0xfaf8f5,
    scarfHex: 0xb45309,
    shoeHex: 0x3d2211,
    cheekHex: 0xe48b92,
    bodyScaleY: 1.04,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "young_part",
    headwear: "beret_black",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  fr_male_adult_38y: {
    stage: "fr_male_adult_38y",
    skinHex: 0xebc3aa,
    hairHex: 0x2f241d,
    irisHex: "#3b5978",
    irisEdgeHex: "#6b88a8",
    pantsHex: 0x1e293b,
    sleeveHex: 0x274060,
    scarfHex: 0x881337,
    shoeHex: 0x1c1917,
    cheekHex: 0xdd858c,
    bodyScaleY: 1.05,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "adult_sweep",
    headwear: "none",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  fr_male_mid_54y: {
    stage: "fr_male_mid_54y",
    skinHex: 0xe5baa0,
    hairHex: 0x4b484d,
    templeStreakHex: 0x9ca3af,
    irisHex: "#4d6473",
    irisEdgeHex: "#8298a8",
    pantsHex: 0x2f3b33,
    sleeveHex: 0x3f4f44,
    shoeHex: 0x3b2110,
    cheekHex: 0xd88288,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    headwear: "beret_charcoal",
    glasses: "wire",
    facialHair: "stache",
    prop: "none",
  },
  fr_male_senior_69y: {
    stage: "fr_male_senior_69y",
    skinHex: 0xdfb297,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    irisHex: "#4c6a80",
    irisEdgeHex: "#8da6b8",
    pantsHex: 0x334155,
    sleeveHex: 0x6e1f2d,
    scarfHex: 0x1e3a8a,
    shoeHex: 0x451a03,
    cheekHex: 0xd27f84,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_silver",
    headwear: "beret_charcoal",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  fr_male_elder_83y: {
    stage: "fr_male_elder_83y",
    skinHex: 0xd9ac91,
    hairHex: 0xf1f5f9,
    irisHex: "#557185",
    irisEdgeHex: "#9ab0c0",
    pantsHex: 0x1e293b,
    sleeveHex: 0x1e2942,
    scarfHex: 0x991b1b,
    shoeHex: 0x2c1608,
    cheekHex: 0xcc7b80,
    bodyScaleY: 0.93,
    bodyScaleXZ: 0.99,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_white",
    headwear: "beret_black",
    glasses: "round_gold",
    facialHair: "stache_beard",
    prop: "cane",
  },
};

/**
 * Builds articulated procedural French male characters across all 8 life stages
 * from an 8-month-old baby (`fr_male_baby_8m`) to an 83-year-old French grandfather (*Henri*)
 * wearing a midnight-navy wool overcoat, burgundy silk scarf, and classic French beret,
 * holding a polished French walnut walking cane (`fr_male_elder_83y`).
 */
export function buildChibiFrenchMaleLifeDoll(
  stage: FrenchMaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.82, metalness: 0.04 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.82, metalness: 0.04 })
  );
  const pantsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.pantsHex, roughness: 0.84, metalness: 0.03 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.38, metalness: 0.16 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "fr_male_baby_8m" ? 0.56 : 0.32,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa1444c, roughness: 0.6, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.14,
      roughness: 0.22,
      metalness: 0.62,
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
    stage === "fr_male_baby_8m" ? skinMat : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  if (cfg.scarfHex !== undefined) {
    const scarfMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: cfg.scarfHex, roughness: 0.86, metalness: 0.02 })
    );
    const scarfRing = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.175, 0.038, 10, 22)),
      scarfMat
    );
    scarfRing.rotation.x = Math.PI / 2;
    scarfRing.position.y = 0.685;
    bodyPivot.add(scarfRing);

    const scarfTail = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.08, 0.27, 0.028)),
      scarfMat
    );
    scarfTail.position.set(0.09, 0.56, 0.24);
    scarfTail.rotation.z = -0.1;
    bodyPivot.add(scarfTail);
  }

  if (cfg.prop === "satchel") {
    const leatherMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5c341a, roughness: 0.52, metalness: 0.08 })
    );
    for (const s of [-1, 1] as const) {
      const strap = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.048, 0.42, 0.036)), leatherMat);
      strap.position.set(s * 0.17, 0.5, 0.21);
      bodyPivot.add(strap);
    }
    const pack = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.32, 0.28, 0.14)), leatherMat);
    pack.position.set(0, 0.48, -0.27);
    bodyPivot.add(pack);
    const clasp = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.06, 0.04, 0.03)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe2b144, roughness: 0.22, metalness: 0.9 }))
    );
    clasp.position.set(0, 0.49, -0.345);
    bodyPivot.add(clasp);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "fr_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "fr_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.34);
    shoe.position.set(0, stage === "fr_male_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "fr_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    if (
      stage === "fr_male_adult_38y" ||
      stage === "fr_male_mid_54y" ||
      stage === "fr_male_senior_69y" ||
      stage === "fr_male_elder_83y"
    ) {
      const cuff = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.032, 12)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 }))
      );
      cuff.position.y = -0.22;
      pivot.add(cuff);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "fr_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "eiffel") {
    // Charming miniature brass Eiffel Tower souvenir for 5yo French boy
    const towerMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd4a44a, roughness: 0.26, metalness: 0.85 })
    );
    const base = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.095, 0.02, 0.095)), towerMat);
    base.position.set(0, -0.02, 0.04);
    const body = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.048, 0.16, 4)), towerMat);
    body.position.set(0, 0.068, 0.04);
    body.rotation.y = Math.PI / 4;
    const deck = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.062, 0.016, 0.062)), towerMat);
    deck.position.set(0, 0.045, 0.04);
    const spire = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.005, 0.01, 0.055, 6)), towerMat);
    spire.position.set(0, 0.172, 0.04);
    hammerPivot.add(base, body, deck, spire);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildFrenchWalkingCane(t, 0x432312, 1.0));
  }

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

  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.038, 10, 8)), skinMat);
  nose.scale.set(0.92, 0.86, 1.2);
  nose.position.set(0, 0.275, 0.388);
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

  if (cfg.headwear === "beret_navy") {
    addFrenchBeret(headPivot, t, 0x1e3a8a, 1);
  } else if (cfg.headwear === "beret_black") {
    addFrenchBeret(headPivot, t, 0x18181b, -1);
  } else if (cfg.headwear === "beret_charcoal") {
    addFrenchBeret(headPivot, t, 0x334155, 1);
  }

  if (cfg.facialHair === "stache" || cfg.facialHair === "stache_beard") {
    const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.032, 0.125, 6, 8));
    for (const s of [-1, 1] as const) {
      const stache = new THREE.Mesh(stacheGeo, hairMat);
      stache.rotation.z = s * -1.2;
      stache.position.set(s * 0.078, 0.228, 0.39);
      headPivot.add(stache);
    }
    if (cfg.facialHair === "stache_beard") {
      const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.095, 0.2, 10)), hairMat);
      beard.rotation.x = Math.PI;
      beard.position.set(0, 0.056, 0.365);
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

  if (stage === "fr_male_senior_69y" || stage === "fr_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8b6254,
        transparent: true,
        opacity: stage === "fr_male_elder_83y" ? 0.4 : 0.22,
      })
    );
    const lines = stage === "fr_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.495 + i * 0.028, 0.378);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "fr_male_senior_69y" || stage === "fr_male_elder_83y";
  const eyeTex = t.trackTex(
    createEyeTexture(cfg.irisHex, cfg.irisEdgeHex, maxAnisotropy, cfg.eyeScale, isElder)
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
    const breathFreq = stage === "fr_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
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
    } else if (cfg.prop === "eiffel") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.1) * 0.16;
      hammerPivot.rotation.y = Math.cos(timeSec * 1.8) * 0.25;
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
  stage: FrenchFemaleLifeStageId;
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
    | "braids_beret"
    | "beret_bob"
    | "long_fleur"
    | "chignon_pearl"
    | "bun_silver"
    | "cloche_hat"
    | "elder_cloche_bun";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "croissant" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<FrenchFemaleLifeStageId, FemaleStageConfig> = {
  fr_female_baby_8m: {
    stage: "fr_female_baby_8m",
    skinHex: 0xfce0ce,
    hairHex: 0xd19f52,
    irisHex: "#3182ce",
    irisEdgeHex: "#90cdf4",
    skirtHex: 0xfbcfe8,
    sleeveHex: 0xfff1f2,
    shoeHex: 0xfff7ed,
    cheekHex: 0xf796a8,
    isLongDress: false,
    bodyScaleY: 0.77,
    bodyScaleXZ: 1.06,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_bow",
    glasses: "none",
    prop: "none",
  },
  fr_female_girl_5y: {
    stage: "fr_female_girl_5y",
    skinHex: 0xf8d7c3,
    hairHex: 0x7c4829,
    irisHex: "#3f6a8a",
    irisEdgeHex: "#7aa7c7",
    skirtHex: 0x1e3a8a,
    sleeveHex: 0xfff1f2,
    shoeHex: 0x18181b,
    cheekHex: 0xf492a0,
    isLongDress: false,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.05,
    hairStyle: "braids_beret",
    glasses: "none",
    prop: "croissant",
  },
  fr_female_teen_14y: {
    stage: "fr_female_teen_14y",
    skinHex: 0xf4d0ba,
    hairHex: 0x4f3422,
    irisHex: "#446e5e",
    irisEdgeHex: "#7ba896",
    skirtHex: 0x334155,
    sleeveHex: 0x1e3a8a,
    shoeHex: 0x18181b,
    cheekHex: 0xec8e9a,
    isLongDress: false,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "beret_bob",
    glasses: "none",
    prop: "notebook",
  },
  fr_female_young_22y: {
    stage: "fr_female_young_22y",
    skinHex: 0xf2ccb5,
    hairHex: 0x6b3c23,
    irisHex: "#3b5978",
    irisEdgeHex: "#6f93b5",
    skirtHex: 0x6366f1,
    sleeveHex: 0xfef9c3,
    shoeHex: 0x7c2d12,
    cheekHex: 0xe68b96,
    isLongDress: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.96,
    hairStyle: "long_fleur",
    glasses: "none",
    prop: "none",
  },
  fr_female_adult_38y: {
    stage: "fr_female_adult_38y",
    skinHex: 0xedc5ad,
    hairHex: 0x3b2619,
    irisHex: "#3a5f78",
    irisEdgeHex: "#6e97b3",
    skirtHex: 0xb08a5c,
    sleeveHex: 0xc9a374,
    shoeHex: 0x451a03,
    cheekHex: 0xdf8690,
    isLongDress: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.92,
    hairStyle: "chignon_pearl",
    glasses: "none",
    prop: "none",
  },
  fr_female_mid_54y: {
    stage: "fr_female_mid_54y",
    skinHex: 0xe7bda4,
    hairHex: 0x5c4f58,
    templeStreakHex: 0xcbd5e1,
    irisHex: "#48657d",
    irisEdgeHex: "#87a3b8",
    skirtHex: 0x5e1632,
    sleeveHex: 0x701a3c,
    shoeHex: 0x2e1f2d,
    cheekHex: 0xd8818c,
    isLongDress: true,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.99,
    headScale: 0.96,
    eyeScale: 0.9,
    hairStyle: "bun_silver",
    glasses: "wire",
    prop: "none",
  },
  fr_female_senior_68y: {
    stage: "fr_female_senior_68y",
    skinHex: 0xe1b59c,
    hairHex: 0xa3b1bf,
    templeStreakHex: 0xdce3eb,
    irisHex: "#4c6a80",
    irisEdgeHex: "#8da6b8",
    skirtHex: 0x3b5984,
    sleeveHex: 0x476c9b,
    shoeHex: 0x2c221d,
    cheekHex: 0xd27e86,
    isLongDress: true,
    bodyScaleY: 0.95,
    bodyScaleXZ: 1.01,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "cloche_hat",
    glasses: "round_gold",
    prop: "none",
  },
  fr_female_elder_83y: {
    stage: "fr_female_elder_83y",
    skinHex: 0xdbae94,
    hairHex: 0xf1f5f9,
    irisHex: "#557185",
    irisEdgeHex: "#9ab0c0",
    skirtHex: 0x3f2c52,
    sleeveHex: 0x4c3563,
    shoeHex: 0x271e1a,
    cheekHex: 0xcc7b82,
    isLongDress: true,
    bodyScaleY: 0.91,
    bodyScaleXZ: 0.98,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_cloche_bun",
    glasses: "round_gold",
    prop: "cane",
  },
};

/**
 * Builds articulated procedural French female characters across all 8 life stages
 * from an 8-month-old baby (`fr_female_baby_8m`) to an 83-year-old French grandmother (*Colette*)
 * wearing an indigo-plum wool coat dress, ivory lace collar, cashmere shawl, pearls, and Parisian cloche hat,
 * holding a carved French chestnut walking cane (`fr_female_elder_83y`).
 */
export function buildChibiFrenchFemaleLifeDoll(
  stage: FrenchFemaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.82, metalness: 0.04 })
  );
  const skirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skirtHex, roughness: 0.84, metalness: 0.04 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.82, metalness: 0.04 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.38, metalness: 0.16 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "fr_female_baby_8m" ? 0.56 : 0.36,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb84a5b, roughness: 0.56, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xca8a04,
      emissiveIntensity: 0.14,
      roughness: 0.22,
      metalness: 0.62,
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
    t.trackGeo(new THREE.TorusGeometry(0.155, 0.032, 8, 20)),
    stage === "fr_female_baby_8m"
      ? skinMat
      : t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.72 }))
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.685;
  bodyPivot.add(collar);

  if (stage === "fr_female_elder_83y") {
    const shawlMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf5ebd6, roughness: 0.88, metalness: 0.02 })
    );
    const shawl = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.245, 0.056, 10, 24)),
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "fr_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "fr_female_baby_8m" || stage === "fr_female_girl_5y" ? skinMat : skirtMat
    );
    leg.position.y = stage === "fr_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.52, 1.32);
    shoe.position.set(0, stage === "fr_female_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "fr_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "fr_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "croissant") {
    // Charming golden French crescent croissant for 5yo girl
    const pastryMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd98a2b, roughness: 0.62, metalness: 0.04 })
    );
    const crescent = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.072, 0.03, 10, 18, Math.PI * 1.15)),
      pastryMat
    );
    crescent.position.set(0, 0.02, 0.05);
    crescent.rotation.set(0.35, 0, Math.PI * 0.42);
    hammerPivot.add(crescent);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.14, 0.18, 0.036)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.56 }))
    );
    book.position.set(0, 0.0, 0.05);
    const stripe = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.028, 0.182, 0.038)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.56 }))
    );
    stripe.position.set(-0.042, 0.0, 0.05);
    hammerPivot.add(book, stripe);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildFrenchWalkingCane(t, 0x5c341a, 0.98));
  }

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.72, 0);
  headPivot.scale.setScalar(cfg.headScale);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.385, 26, 22)), skinMat);
  head.scale.set(1.03, 0.97, 0.98);
  head.position.y = 0.34;
  headPivot.add(head);

  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 10, 10)), skinMat);
    ear.scale.set(0.56, 0.94, 0.62);
    ear.position.set(s * 0.385, 0.31, -0.02);
    headPivot.add(ear);
  }

  for (const s of [-1, 1] as const) {
    const cheek = new THREE.Mesh(t.trackGeo(new THREE.CircleGeometry(0.078, 12)), cheekMat);
    cheek.position.set(s * 0.215, 0.24, 0.35);
    cheek.rotation.y = s * 0.38;
    headPivot.add(cheek);
  }

  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 10, 8)), skinMat);
  nose.scale.set(0.9, 0.84, 1.18);
  nose.position.set(0, 0.275, 0.384);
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
    const bowMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.48 }));
    for (const s of [-1, 1] as const) {
      const wing = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), bowMat);
      wing.scale.set(1.2, 0.65, 0.6);
      wing.position.set(s * 0.09, 0.72, 0.08);
      headPivot.add(wing);
    }
  } else if (cfg.hairStyle === "braids_beret") {
    const ribbonMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }));
    for (const s of [-1, 1] as const) {
      const braid = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.058, 0.22, 6, 10)), hairMat);
      braid.position.set(s * 0.39, 0.16, 0.02);
      braid.rotation.z = s * 0.14;
      headPivot.add(braid);
      const rib = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.048, 8, 8)), ribbonMat);
      rib.position.set(s * 0.4, 0.04, 0.04);
      headPivot.add(rib);
    }
    addFrenchBeret(headPivot, t, 0xdc2626, -1);
  } else if (cfg.hairStyle === "beret_bob") {
    for (const s of [-1, 1] as const) {
      const bob = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.082, 0.18, 6, 10)), hairMat);
      bob.position.set(s * 0.37, 0.24, -0.02);
      headPivot.add(bob);
    }
    addFrenchBeret(headPivot, t, 0x1e3a8a, 1);
  } else if (cfg.hairStyle === "long_fleur") {
    const backHair = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.68, 0.56, 0.18)),
      hairMat
    );
    backHair.position.set(0, 0.12, -0.32);
    headPivot.add(backHair);
    const clip = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.068, 10, 10)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.72 }))
    );
    clip.position.set(-0.34, 0.54, 0.14);
    headPivot.add(clip);
  } else if (cfg.hairStyle === "chignon_pearl" || cfg.hairStyle === "bun_silver") {
    const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.165, 16, 14)), hairMat);
    bun.position.set(0, 0.38, -0.4);
    headPivot.add(bun);
    const pearlMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.18, metalness: 0.25 })
    );
    for (let i = -2; i <= 2; i += 1) {
      const p = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.026, 8, 8)), pearlMat);
      p.position.set(i * 0.045, 0.52, -0.32);
      headPivot.add(p);
    }
  } else if (cfg.hairStyle === "cloche_hat") {
    const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.14, 14, 12)), hairMat);
    bun.position.set(0, 0.34, -0.4);
    headPivot.add(bun);
    addClocheHat(headPivot, t, 0x3b5984, 0xfef3c7);
  } else if (cfg.hairStyle === "elder_cloche_bun") {
    const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.145, 14, 12)), hairMat);
    bun.position.set(0, 0.32, -0.4);
    headPivot.add(bun);
    addClocheHat(headPivot, t, 0x4c3563, 0xeab308);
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

  if (stage === "fr_female_senior_68y" || stage === "fr_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8b6254,
        transparent: true,
        opacity: stage === "fr_female_elder_83y" ? 0.38 : 0.2,
      })
    );
    const lines = stage === "fr_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.49 + i * 0.028, 0.376);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "fr_female_senior_68y" || stage === "fr_female_elder_83y";
  const eyeTex = t.trackTex(
    createEyeTexture(cfg.irisHex, cfg.irisEdgeHex, maxAnisotropy, cfg.eyeScale, isElder)
  );
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));
  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.18, 0.19));

  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.15, 0.355, 0.388);
  leftEyePivot.rotation.y = -0.18;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.15, 0.355, 0.388);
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
    const breathFreq = stage === "fr_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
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
    } else if (cfg.prop === "croissant") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.0) * 0.14;
      hammerPivot.rotation.x = Math.cos(timeSec * 2.2) * 0.09;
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
