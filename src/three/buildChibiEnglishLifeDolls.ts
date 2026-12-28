import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type EnglishMaleLifeStageId =
  | "en_male_baby_8m"
  | "en_male_boy_5y"
  | "en_male_teen_14y"
  | "en_male_young_23y"
  | "en_male_adult_38y"
  | "en_male_mid_54y"
  | "en_male_senior_69y"
  | "en_male_elder_83y";

export type EnglishFemaleLifeStageId =
  | "en_female_baby_8m"
  | "en_female_girl_5y"
  | "en_female_teen_14y"
  | "en_female_young_22y"
  | "en_female_adult_38y"
  | "en_female_mid_54y"
  | "en_female_senior_68y"
  | "en_female_elder_83y";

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

function drawTudorRose(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  outerHex = "#dc2626",
  innerHex = "#f8fafc"
): void {
  // Traditional English Tudor rose (red outer petals, white inner petals, gold center)
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = outerHex;
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * rad * 0.5, Math.sin(a) * rad * 0.5, rad * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = innerHex;
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2 + Math.PI / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * rad * 0.3, Math.sin(a) * rad * 0.3, rad * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTartanPlaid(
  ctx: CanvasRenderingContext2D,
  stripeA: string,
  stripeB: string,
  accentHex: string,
  step = 44
): void {
  ctx.fillStyle = stripeA;
  for (let x = 0; x < 256; x += step) {
    ctx.fillRect(x, 0, 12, 256);
    ctx.fillRect(0, x, 256, 12);
  }
  ctx.fillStyle = stripeB;
  for (let x = step / 2; x < 256; x += step) {
    ctx.fillRect(x, 0, 6, 256);
    ctx.fillRect(0, x, 256, 6);
  }
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2;
  for (let x = 6; x < 256; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.moveTo(0, x);
    ctx.lineTo(256, x);
    ctx.stroke();
  }
}

function drawHerringbone(
  ctx: CanvasRenderingContext2D,
  lineHex: string,
  step = 20
): void {
  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, y + step);
      ctx.lineTo(x + step * 0.5, y);
      ctx.lineTo(x + step, y + step);
      ctx.stroke();
    }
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

function createMaleOutfitTexture(
  stage: EnglishMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "en_male_baby_8m") {
      // Soft powder-blue knitted baby romper with Tudor rose bib
      ctx.fillStyle = "#bfdbfe";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(59,130,246,0.16)", 24);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(76, 16, 104, 138, 30);
      ctx.fill();
      ctx.strokeStyle = "#93c5fd";
      ctx.lineWidth = 4;
      ctx.stroke();
      drawTudorRose(ctx, 128, 86, 26);
    } else if (stage === "en_male_boy_5y") {
      // Classic British navy blazer with red-gold striped tie & school crest
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 0, 256, 256);
      // White shirt V-neck
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 126);
      ctx.closePath();
      ctx.fill();
      // Red-gold striped tie
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(120, 8, 16, 104);
      ctx.fillStyle = "#facc15";
      for (let y = 26; y < 104; y += 22) {
        ctx.fillRect(120, y, 16, 5);
      }
      // Pocket crest
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(164, 80, 38, 42);
      drawTudorRose(ctx, 183, 101, 11, "#facc15", "#f8fafc");
      drawCoatButtons(ctx, "#d9a441", false);
    } else if (stage === "en_male_teen_14y") {
      // Classic British boarding-school charcoal blazer + burgundy-gold striped tie
      ctx.fillStyle = "#334155";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 134);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#881337";
      ctx.beginPath();
      ctx.moveTo(118, 8);
      ctx.lineTo(138, 8);
      ctx.lineTo(136, 136);
      ctx.lineTo(128, 152);
      ctx.lineTo(120, 136);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      for (let y = 32; y < 130; y += 28) {
        ctx.beginPath();
        ctx.moveTo(118, y);
        ctx.lineTo(138, y - 10);
        ctx.stroke();
      }
      // School crest
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.fillRect(162, 74, 42, 48);
      ctx.strokeRect(162, 74, 42, 48);
      drawTudorRose(ctx, 183, 98, 11, "#dc2626", "#f8fafc");
      drawCoatButtons(ctx, "#cbd5e1", false);
    } else if (stage === "en_male_young_23y") {
      // Savile Row warm tweed waistcoat over crisp shirt + burgundy tie
      ctx.fillStyle = "#78624b";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(245,235,215,0.22)", 18);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(164, 0);
      ctx.lineTo(128, 110);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(120, 8, 16, 94);
      drawCoatButtons(ctx, "#d4a373", false);
    } else if (stage === "en_male_adult_38y") {
      // Tailored classic British navy double-breasted coat + red pocket square
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(148,163,184,0.14)", 22);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(100, 0);
      ctx.lineTo(156, 0);
      ctx.lineTo(128, 92);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(122, 8, 12, 78);
      // Pocket square
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(162, 86);
      ctx.lineTo(192, 86);
      ctx.lineTo(177, 68);
      ctx.closePath();
      ctx.fill();
      drawCoatButtons(ctx, "#d9a441", true);
    } else if (stage === "en_male_mid_54y") {
      // Heritage forest-green British country tweed jacket + tartan waistcoat
      ctx.fillStyle = "#2d4c3b";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(214,211,209,0.18)", 20);
      ctx.fillStyle = "#7c2d12";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(160, 256);
      ctx.lineTo(96, 256);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(106, 0);
      ctx.lineTo(150, 0);
      ctx.lineTo(128, 72);
      ctx.closePath();
      ctx.fill();
      // Gold pocket watch chain
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128, 178);
      ctx.quadraticCurveTo(156, 198, 184, 172);
      ctx.stroke();
      drawCoatButtons(ctx, "#b45309", false);
    } else if (stage === "en_male_senior_69y") {
      // Warm oatmeal wool cardigan over red tartan shirt & bow tie
      ctx.fillStyle = "#c2a882";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(120,90,55,0.22)", 18);
      ctx.fillStyle = "#991b1b";
      ctx.beginPath();
      ctx.moveTo(94, 0);
      ctx.lineTo(162, 0);
      ctx.lineTo(162, 256);
      ctx.lineTo(94, 256);
      ctx.closePath();
      ctx.fill();
      // Bow tie
      ctx.fillStyle = "#1e3a8a";
      ctx.beginPath();
      ctx.moveTo(108, 14);
      ctx.lineTo(128, 26);
      ctx.lineTo(148, 14);
      ctx.lineTo(148, 38);
      ctx.lineTo(128, 26);
      ctx.lineTo(108, 38);
      ctx.closePath();
      ctx.fill();
      drawCoatButtons(ctx, "#451a03", false);
    } else {
      // Elder Grandpa Arthur 83y: Heritage brown tweed three-piece coat, burgundy vest & gold watch chain
      ctx.fillStyle = "#5c4a38";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(235,220,195,0.2)", 18);
      // Burgundy waistcoat front
      ctx.fillStyle = "#6e1f2d";
      ctx.fillRect(94, 0, 68, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(104, 0);
      ctx.lineTo(152, 0);
      ctx.lineTo(128, 72);
      ctx.closePath();
      ctx.fill();
      // Crimson bow tie
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(106, 12);
      ctx.lineTo(128, 24);
      ctx.lineTo(150, 12);
      ctx.lineTo(150, 36);
      ctx.lineTo(128, 24);
      ctx.lineTo(106, 36);
      ctx.closePath();
      ctx.fill();
      // Brass pocket watch chain
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(128, 174);
      ctx.quadraticCurveTo(156, 198, 186, 170);
      ctx.stroke();
      drawCoatButtons(ctx, "#d9a441", false);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createFemaleOutfitTexture(
  stage: EnglishFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "en_female_baby_8m") {
      // Soft rose knitted baby dress with white lace bib & Tudor rose
      ctx.fillStyle = "#fbcfe8";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(219,39,119,0.12)", 24);
      ctx.fillStyle = "#fff1f2";
      ctx.beginPath();
      ctx.roundRect(78, 16, 100, 138, 30);
      ctx.fill();
      ctx.strokeStyle = "#f472b6";
      ctx.lineWidth = 4;
      ctx.stroke();
      drawTudorRose(ctx, 128, 86, 26);
    } else if (stage === "en_female_girl_5y") {
      // Classic red British tartan pinafore over crisp white blouse
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(0, 0, 256, 256);
      drawTartanPlaid(ctx, "rgba(15,23,42,0.45)", "rgba(22,101,52,0.38)", "rgba(250,204,21,0.55)", 48);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(156, 66);
      ctx.lineTo(100, 66);
      ctx.closePath();
      ctx.fill();
      drawTudorRose(ctx, 128, 118, 18);
    } else if (stage === "en_female_teen_14y") {
      // British boarding-school cream blouse + navy cardigan + emerald-gold tie
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(94, 0);
      ctx.lineTo(162, 0);
      ctx.lineTo(128, 118);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#047857";
      ctx.fillRect(120, 8, 16, 98);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3.5;
      for (let y = 28; y < 100; y += 26) {
        ctx.beginPath();
        ctx.moveTo(120, y);
        ctx.lineTo(136, y - 9);
        ctx.stroke();
      }
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(182, 92, 11, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "en_female_young_22y") {
      // English countryside cornflower-blue floral tea dress with Tudor rose sprigs
      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 52; y < 230; y += 64) {
        for (let x = 44; x < 230; x += 68) {
          drawTudorRose(ctx, x + ((y / 64) % 2) * 24, y, 16);
        }
      }
      // Cream cardigan trim
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(0, 0, 56, 256);
      ctx.fillRect(200, 0, 56, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(128, 12, 34, 0, Math.PI);
      ctx.fill();
    } else if (stage === "en_female_adult_38y") {
      // Classic camel British trench coat dress with pearl necklace & silk scarf
      ctx.fillStyle = "#c89f72";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(120,75,35,0.16)", 22);
      // Burgundy silk scarf V
      ctx.fillStyle = "#881337";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 92);
      ctx.closePath();
      ctx.fill();
      // Waist trench belt
      ctx.fillStyle = "#855a30";
      ctx.fillRect(0, 178, 256, 22);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.strokeRect(114, 176, 28, 26);
      drawCoatButtons(ctx, "#451a03", true);
    } else if (stage === "en_female_mid_54y") {
      // Royal-plum tweed coat dress with pearl necklace & collar brooch
      ctx.fillStyle = "#6b21a8";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(243,232,255,0.2)", 20);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(128, 12, 38, 0, Math.PI);
      ctx.fill();
      // Pearl necklace arc
      ctx.fillStyle = "#fefce8";
      for (let i = -4; i <= 4; i += 1) {
        const a = Math.PI * 0.5 + i * 0.22;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 44, 14 + Math.sin(a) * 42, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCoatButtons(ctx, "#d9a441", false);
    } else if (stage === "en_female_senior_68y") {
      // Warm sage-green British cardigan twinset over rose-floral dress
      ctx.fillStyle = "#4d7c5f";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(220,252,231,0.2)", 20);
      ctx.fillStyle = "#fce7f3";
      ctx.fillRect(100, 0, 56, 256);
      drawTudorRose(ctx, 128, 92, 16);
      drawTudorRose(ctx, 128, 172, 16);
      drawCoatButtons(ctx, "#fef3c7", false);
    } else {
      // Elder Gran Eleanor 83y: Heritage lavender-rose wool coat dress + pearls & Tudor rose brooch
      ctx.fillStyle = "#7e5a7c";
      ctx.fillRect(0, 0, 256, 256);
      drawHerringbone(ctx, "rgba(245,235,248,0.2)", 20);
      // Cream lace collar
      ctx.fillStyle = "#fefce8";
      ctx.beginPath();
      ctx.arc(128, 12, 42, 0, Math.PI);
      ctx.fill();
      // Pearl necklace
      ctx.fillStyle = "#ffffff";
      for (let i = -4; i <= 4; i += 1) {
        const a = Math.PI * 0.5 + i * 0.22;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 48, 18 + Math.sin(a) * 44, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawTudorRose(ctx, 176, 86, 16);
      drawCoatButtons(ctx, "#d9a441", false);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function buildEnglishWalkingCane(
  t: RigTracker,
  woodHex = 0x4b2a14,
  scale = 1.0
): THREE.Group {
  // Classic English walnut/oak curved-handle walking cane with polished brass collar & ferrule
  const cane = new THREE.Group();
  cane.scale.setScalar(scale);

  const woodMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: woodHex,
      roughness: 0.36,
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

function addBowlerHat(
  headPivot: THREE.Group,
  t: RigTracker,
  hatHex = 0x18181b,
  bandHex = 0x7f1d1d
): void {
  // Iconic classic British Bowler hat with satin ribbon band & curled brim
  const hatMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.84, metalness: 0.04 })
  );
  const brim = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.51, 0.53, 0.035, 26)),
    hatMat
  );
  brim.scale.set(1.03, 1.0, 1.08);
  brim.position.set(0, 0.53, -0.01);
  headPivot.add(brim);

  const dome = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.39, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    hatMat
  );
  dome.scale.set(1.0, 0.92, 1.04);
  dome.position.set(0, 0.54, -0.01);
  headPivot.add(dome);

  const band = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.388, 0.02, 8, 26)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: bandHex, roughness: 0.42, metalness: 0.1 }))
  );
  band.rotation.x = Math.PI / 2;
  band.position.set(0, 0.56, -0.01);
  headPivot.add(band);
}

function addFlatCap(
  headPivot: THREE.Group,
  t: RigTracker,
  capHex = 0x5c4d3e
): void {
  // Heritage British tweed flat cap / newsboy cap
  const mat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: capHex, roughness: 0.88, metalness: 0.02 })
  );
  const crown = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.415, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.46)),
    mat
  );
  crown.scale.set(1.04, 0.68, 1.12);
  crown.position.set(0, 0.52, -0.02);
  headPivot.add(crown);

  const visor = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.34, 0.36, 0.026, 18, 1, false, -Math.PI * 0.48, Math.PI * 0.96)),
    mat
  );
  visor.position.set(0, 0.505, 0.18);
  visor.rotation.x = 0.08;
  headPivot.add(visor);
}

function addGardenSunHat(
  headPivot: THREE.Group,
  t: RigTracker,
  hatHex = 0xf5efe0,
  ribbonHex = 0x9f1239
): void {
  // Classic English wide-brim garden hat with satin ribbon & tiny rose accent
  const hatMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.82, metalness: 0.02 })
  );
  const brim = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.62, 0.64, 0.032, 28)),
    hatMat
  );
  brim.scale.set(1.02, 1.0, 1.06);
  brim.position.set(0, 0.54, -0.02);
  headPivot.add(brim);

  const crown = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.32, 0.37, 0.22, 22)),
    hatMat
  );
  crown.position.set(0, 0.64, -0.02);
  headPivot.add(crown);

  const ribbon = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.365, 0.022, 8, 24)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: ribbonHex, roughness: 0.44, metalness: 0.08 }))
  );
  ribbon.rotation.x = Math.PI / 2;
  ribbon.position.set(0, 0.575, -0.02);
  headPivot.add(ribbon);

  const rose = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.056, 10, 10)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.52 }))
  );
  rose.position.set(-0.33, 0.6, 0.16);
  headPivot.add(rose);
}

interface MaleStageConfig {
  stage: EnglishMaleLifeStageId;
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
  headwear: "none" | "flat_cap" | "bowler";
  glasses: "none" | "wire" | "round_gold";
  facialHair: "none" | "stache" | "stache_beard";
  prop: "none" | "london_bus" | "satchel" | "cane";
}

const MALE_CONFIGS: Record<EnglishMaleLifeStageId, MaleStageConfig> = {
  en_male_baby_8m: {
    stage: "en_male_baby_8m",
    skinHex: 0xfadcc8,
    hairHex: 0xd4a44f,
    irisHex: "#2b6cb0",
    irisEdgeHex: "#63b3ed",
    pantsHex: 0xbfdbfe,
    sleeveHex: 0xbfdbfe,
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
  en_male_boy_5y: {
    stage: "en_male_boy_5y",
    skinHex: 0xf6d3be,
    hairHex: 0x9e6f3b,
    irisHex: "#2c5282",
    irisEdgeHex: "#63b3ed",
    pantsHex: 0x7f1d1d,
    sleeveHex: 0x1e3a8a,
    shoeHex: 0x3b2414,
    cheekHex: 0xf294a0,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.04,
    hairStyle: "boy_crop",
    headwear: "flat_cap",
    glasses: "none",
    facialHair: "none",
    prop: "london_bus",
  },
  en_male_teen_14y: {
    stage: "en_male_teen_14y",
    skinHex: 0xf2ccb5,
    hairHex: 0x5c3e26,
    irisHex: "#3b6e5c",
    irisEdgeHex: "#68b099",
    pantsHex: 0x1e293b,
    sleeveHex: 0x334155,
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
  en_male_young_23y: {
    stage: "en_male_young_23y",
    skinHex: 0xf0c9b0,
    hairHex: 0x4f3524,
    irisHex: "#315b8c",
    irisEdgeHex: "#6695c4",
    pantsHex: 0x4b3d2f,
    sleeveHex: 0x78624b,
    shoeHex: 0x3d2211,
    cheekHex: 0xe48b92,
    bodyScaleY: 1.04,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "young_part",
    headwear: "flat_cap",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  en_male_adult_38y: {
    stage: "en_male_adult_38y",
    skinHex: 0xebc3aa,
    hairHex: 0x3b2c22,
    irisHex: "#3b5978",
    irisEdgeHex: "#6b88a8",
    pantsHex: 0x0f172a,
    sleeveHex: 0x1e293b,
    scarfHex: 0x991b1b,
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
  en_male_mid_54y: {
    stage: "en_male_mid_54y",
    skinHex: 0xe5baa0,
    hairHex: 0x4b484d,
    templeStreakHex: 0x9ca3af,
    irisHex: "#4d6473",
    irisEdgeHex: "#8298a8",
    pantsHex: 0x3f3328,
    sleeveHex: 0x2d4c3b,
    shoeHex: 0x3b2110,
    cheekHex: 0xd88288,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    headwear: "flat_cap",
    glasses: "wire",
    facialHair: "stache",
    prop: "none",
  },
  en_male_senior_69y: {
    stage: "en_male_senior_69y",
    skinHex: 0xdfb297,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    irisHex: "#4c6a80",
    irisEdgeHex: "#8da6b8",
    pantsHex: 0x4b3b2d,
    sleeveHex: 0xc2a882,
    scarfHex: 0x1e3a8a,
    shoeHex: 0x451a03,
    cheekHex: 0xd27f84,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_silver",
    headwear: "bowler",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  en_male_elder_83y: {
    stage: "en_male_elder_83y",
    skinHex: 0xd9ac91,
    hairHex: 0xf1f5f9,
    irisHex: "#557185",
    irisEdgeHex: "#9ab0c0",
    pantsHex: 0x3e3226,
    sleeveHex: 0x5c4a38,
    scarfHex: 0x7f1d1d,
    shoeHex: 0x2c1608,
    cheekHex: 0xcc7b80,
    bodyScaleY: 0.93,
    bodyScaleXZ: 0.99,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_white",
    headwear: "bowler",
    glasses: "round_gold",
    facialHair: "stache_beard",
    prop: "cane",
  },
};

/**
 * Builds articulated procedural British/English male characters across all 8 life stages
 * from an 8-month-old baby (`en_male_baby_8m`) to an 83-year-old English gentleman grandfather (*Arthur*)
 * wearing a heritage tweed three-piece coat, Bowler hat, and tartan scarf, holding a polished walnut walking cane (`en_male_elder_83y`).
 */
export function buildChibiEnglishMaleLifeDoll(
  stage: EnglishMaleLifeStageId,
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
      opacity: stage === "en_male_baby_8m" ? 0.56 : 0.32,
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
    stage === "en_male_baby_8m" ? skinMat : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  // Classic draped British scarf for coat stages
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
      t.trackGeo(new THREE.BoxGeometry(0.08, 0.28, 0.028)),
      scarfMat
    );
    scarfTail.position.set(0.09, 0.56, 0.24);
    scarfTail.rotation.z = -0.08;
    bodyPivot.add(scarfTail);
  }

  if (cfg.prop === "satchel") {
    const leatherMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x6b3f1d, roughness: 0.52, metalness: 0.08 })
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
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.22, metalness: 0.9 }))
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
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "en_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "en_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.34);
    shoe.position.set(0, stage === "en_male_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "en_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    if (
      stage === "en_male_adult_38y" ||
      stage === "en_male_mid_54y" ||
      stage === "en_male_senior_69y" ||
      stage === "en_male_elder_83y"
    ) {
      const cuff = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.032, 12)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 }))
      );
      cuff.position.y = -0.22;
      pivot.add(cuff);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "en_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "london_bus") {
    // Charming miniature red wooden London double-decker toy bus for 5yo boy
    const busBody = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.095, 0.115, 0.2)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, metalness: 0.12 }))
    );
    busBody.position.set(0.01, 0.02, 0.06);
    const windowBand = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.099, 0.028, 0.17)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.18, metalness: 0.2 }))
    );
    const winLower = windowBand.clone();
    winLower.position.set(0.01, 0.005, 0.06);
    windowBand.position.set(0.01, 0.052, 0.06);
    const wheelMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 }));
    const wheelGeo = t.trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10));
    for (const sx of [-0.048, 0.068]) {
      for (const sz of [0.0, 0.12]) {
        const w = new THREE.Mesh(wheelGeo, wheelMat);
        w.rotation.z = Math.PI / 2;
        w.position.set(sx, -0.036, sz);
        hammerPivot.add(w);
      }
    }
    hammerPivot.add(busBody, windowBand, winLower);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildEnglishWalkingCane(t, 0x4b2a14, 1.0));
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

  if (cfg.headwear === "flat_cap") {
    addFlatCap(headPivot, t, stage === "en_male_boy_5y" ? 0x1e3a8a : 0x5c4d3e);
  } else if (cfg.headwear === "bowler") {
    addBowlerHat(headPivot, t, 0x18181b, stage === "en_male_elder_83y" ? 0x7f1d1d : 0x1e3a8a);
  }

  if (cfg.facialHair === "stache" || cfg.facialHair === "stache_beard") {
    const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.032, 0.118, 6, 8));
    for (const s of [-1, 1] as const) {
      const stache = new THREE.Mesh(stacheGeo, hairMat);
      stache.rotation.z = s * -1.25;
      stache.position.set(s * 0.074, 0.225, 0.39);
      headPivot.add(stache);
    }
    if (cfg.facialHair === "stache_beard") {
      const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.108, 0.22, 10)), hairMat);
      beard.rotation.x = Math.PI;
      beard.position.set(0, 0.048, 0.365);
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

  if (stage === "en_male_senior_69y" || stage === "en_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8b6254,
        transparent: true,
        opacity: stage === "en_male_elder_83y" ? 0.4 : 0.22,
      })
    );
    const lines = stage === "en_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.495 + i * 0.028, 0.378);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "en_male_senior_69y" || stage === "en_male_elder_83y";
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
    const breathFreq = stage === "en_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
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
    } else if (cfg.prop === "london_bus") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.4) * 0.18;
      hammerPivot.rotation.x = Math.cos(timeSec * 2.2) * 0.1;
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
  stage: EnglishFemaleLifeStageId;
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
    | "beret_bob"
    | "long_rose"
    | "chignon_pearl"
    | "bun_silver"
    | "garden_hat"
    | "elder_hat_bun";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "teacup" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<EnglishFemaleLifeStageId, FemaleStageConfig> = {
  en_female_baby_8m: {
    stage: "en_female_baby_8m",
    skinHex: 0xfce0ce,
    hairHex: 0xdcb05c,
    irisHex: "#3182ce",
    irisEdgeHex: "#90cdf4",
    skirtHex: 0xfbcfe8,
    sleeveHex: 0xfbcfe8,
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
  en_female_girl_5y: {
    stage: "en_female_girl_5y",
    skinHex: 0xf8d7c3,
    hairHex: 0xb05a32,
    irisHex: "#3a7d5e",
    irisEdgeHex: "#74c29c",
    skirtHex: 0xb91c1c,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x18181b,
    cheekHex: 0xf492a0,
    isLongDress: false,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.05,
    hairStyle: "braids_ribbon",
    glasses: "none",
    prop: "teacup",
  },
  en_female_teen_14y: {
    stage: "en_female_teen_14y",
    skinHex: 0xf4d0ba,
    hairHex: 0x6b452a,
    irisHex: "#2d608e",
    irisEdgeHex: "#699ed1",
    skirtHex: 0x1e293b,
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
  en_female_young_22y: {
    stage: "en_female_young_22y",
    skinHex: 0xf2ccb5,
    hairHex: 0x8f4726,
    irisHex: "#2b6cb0",
    irisEdgeHex: "#63b3ed",
    skirtHex: 0x3b82f6,
    sleeveHex: 0xfef3c7,
    shoeHex: 0x7c2d12,
    cheekHex: 0xe68b96,
    isLongDress: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.96,
    hairStyle: "long_rose",
    glasses: "none",
    prop: "none",
  },
  en_female_adult_38y: {
    stage: "en_female_adult_38y",
    skinHex: 0xedc5ad,
    hairHex: 0x4e3524,
    irisHex: "#446e5e",
    irisEdgeHex: "#7ba896",
    skirtHex: 0xb0895c,
    sleeveHex: 0xc89f72,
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
  en_female_mid_54y: {
    stage: "en_female_mid_54y",
    skinHex: 0xe7bda4,
    hairHex: 0x62575e,
    templeStreakHex: 0xcbd5e1,
    irisHex: "#48657d",
    irisEdgeHex: "#87a3b8",
    skirtHex: 0x581c87,
    sleeveHex: 0x6b21a8,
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
  en_female_senior_68y: {
    stage: "en_female_senior_68y",
    skinHex: 0xe1b59b,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xe2e8f0,
    irisHex: "#4d6d82",
    irisEdgeHex: "#93afc2",
    skirtHex: 0x3b634a,
    sleeveHex: 0x4d7c5f,
    shoeHex: 0x3e2723,
    cheekHex: 0xd27e88,
    isLongDress: true,
    bodyScaleY: 0.95,
    bodyScaleXZ: 0.99,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "garden_hat",
    glasses: "round_gold",
    prop: "none",
  },
  en_female_elder_83y: {
    stage: "en_female_elder_83y",
    skinHex: 0xdbaf95,
    hairHex: 0xf1f5f9,
    irisHex: "#557185",
    irisEdgeHex: "#9eb4c4",
    skirtHex: 0x5e3e5c,
    sleeveHex: 0x7e5a7c,
    shoeHex: 0x3e2723,
    cheekHex: 0xcc7b85,
    isLongDress: true,
    bodyScaleY: 0.91,
    bodyScaleXZ: 0.97,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_hat_bun",
    glasses: "round_gold",
    prop: "cane",
  },
};

/**
 * Builds articulated procedural British/English female characters across all 8 life stages
 * from an 8-month-old baby (`en_female_baby_8m`) to an 83-year-old English grandmother (*Gran Eleanor*)
 * in a heritage lavender-rose wool coat dress, pearl necklace, cream garden hat & shawl, holding a carved oak walking cane (`en_female_elder_83y`).
 */
export function buildChibiEnglishFemaleLifeDoll(
  stage: EnglishFemaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ color: cfg.hairHex, roughness: 0.62, metalness: 0.05 })
  );
  const outfitTex = t.trackTex(createFemaleOutfitTexture(stage, maxAnisotropy));
  const outfitMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.8, metalness: 0.04 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.8, metalness: 0.04 })
  );
  const skirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skirtHex, roughness: 0.82, metalness: 0.03 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.4, metalness: 0.14 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "en_female_baby_8m" ? 0.56 : 0.36,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb2455a, roughness: 0.58, metalness: 0.0 })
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
      color: 0xfef08a,
      emissive: 0xb45309,
      emissiveIntensity: 0.14,
      roughness: 0.24,
      metalness: 0.5,
    })
  );

  // Flowing skirt / tea dress
  if (cfg.isLongDress) {
    const dressPts = [
      new THREE.Vector2(0.36, -0.02),
      new THREE.Vector2(0.34, 0.14),
      new THREE.Vector2(0.3, 0.26),
      new THREE.Vector2(0.24, 0.36),
      new THREE.Vector2(0.0, 0.36),
    ];
    const dress = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(dressPts, 24)), skirtMat);
    dress.position.y = -0.04;
    bodyPivot.add(dress);

    const hemTrim = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.352, 0.016, 8, 24)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.68 }))
    );
    hemTrim.rotation.x = Math.PI / 2;
    hemTrim.position.y = 0.0;
    bodyPivot.add(hemTrim);
  } else {
    const skirt = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.235, 0.325, 0.28, 22)),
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
    stage === "en_female_baby_8m"
      ? skinMat
      : stage === "en_female_elder_83y" || stage === "en_female_senior_68y"
      ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.72 }))
      : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  // Cream cashmere shawl draped across elder Gran Eleanor's shoulders
  if (stage === "en_female_elder_83y") {
    const shawlMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf5efe0, roughness: 0.86, metalness: 0.0 })
    );
    const shawl = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.275, 0.315, 0.22, 22, 1, false, Math.PI * 0.2, Math.PI * 1.6)),
      shawlMat
    );
    shawl.position.y = 0.59;
    shawl.rotation.y = Math.PI;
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "en_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "en_female_girl_5y" || stage === "en_female_teen_14y"
        ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 }))
        : skinMat
    );
    leg.position.y = stage === "en_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.92, 0.52, 1.28);
    shoe.position.set(0, stage === "en_female_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "en_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "en_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "teacup") {
    // Charming miniature English porcelain floral teacup & saucer for 5yo girl
    const porcelainMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.18, metalness: 0.08 })
    );
    const goldRimMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.22, metalness: 0.88 })
    );
    const saucer = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.095, 0.062, 0.018, 16)), porcelainMat);
    saucer.position.set(0.01, -0.02, 0.07);
    const cup = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.056, 0.04, 0.068, 14)), porcelainMat);
    cup.position.set(0.01, 0.02, 0.07);
    const rim = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.055, 0.006, 6, 16)), goldRimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0.01, 0.054, 0.07);
    const tea = new THREE.Mesh(
      t.trackGeo(new THREE.CircleGeometry(0.048, 12)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.15 }))
    );
    tea.rotation.x = -Math.PI / 2;
    tea.position.set(0.01, 0.048, 0.07);
    hammerPivot.add(saucer, cup, rim, tea);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.16, 0.2, 0.032)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.56 }))
    );
    book.position.set(0, -0.02, 0.06);
    const pages = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.145, 0.185, 0.028)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.72 }))
    );
    pages.position.set(0.01, -0.02, 0.062);
    hammerPivot.add(book, pages);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildEnglishWalkingCane(t, 0x5c361a, 0.96));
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

  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.034, 10, 8)), skinMat);
  nose.scale.set(0.9, 0.85, 1.15);
  nose.position.set(0, 0.275, 0.382);
  headPivot.add(nose);

  if (cfg.hairStyle === "baby_bow") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.028, 0.13, 6)), hairMat);
      wisp.position.set(i * 0.052, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
    const bowMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.44 }));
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

    if (cfg.hairStyle === "braids_ribbon" || cfg.hairStyle === "long_rose") {
      const len = cfg.hairStyle === "long_rose" ? 0.54 : 0.36;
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
      const ribMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.44 }));
      for (const s of [-1, 1] as const) {
        const rib = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.06, 0.18, 0.03)), ribMat);
        rib.position.set(s * 0.36, 0.16, 0.02);
        rib.rotation.z = s * 0.18;
        headPivot.add(rib);
      }
    }

    if (cfg.hairStyle === "beret_bob") {
      const beret = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.36, 0.4, 0.11, 22)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.84 }))
      );
      beret.position.set(0.05, 0.62, -0.02);
      beret.rotation.z = -0.18;
      headPivot.add(beret);
    }

    if (cfg.hairStyle === "long_rose") {
      // English Tudor rose hair clip
      const rose = new THREE.Mesh(
        t.trackGeo(new THREE.SphereGeometry(0.062, 10, 10)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }))
      );
      rose.position.set(-0.28, 0.54, 0.24);
      const center = new THREE.Mesh(
        t.trackGeo(new THREE.SphereGeometry(0.024, 8, 8)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }))
      );
      center.position.set(-0.29, 0.54, 0.285);
      headPivot.add(rose, center);
    }

    if (cfg.hairStyle === "chignon_pearl" || cfg.hairStyle === "bun_silver" || cfg.hairStyle === "elder_hat_bun") {
      const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.155, 16, 14)), hairMat);
      bun.position.set(0, 0.5, -0.39);
      headPivot.add(bun);

      if (cfg.hairStyle === "chignon_pearl") {
        const pearl = new THREE.Mesh(
          t.trackGeo(new THREE.SphereGeometry(0.036, 10, 10)),
          t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.16, metalness: 0.2 }))
        );
        pearl.position.set(0.12, 0.54, -0.35);
        headPivot.add(pearl);
      }
    }

    if (cfg.hairStyle === "garden_hat") {
      addGardenSunHat(headPivot, t, 0xf5efe0, 0x3b634a);
    } else if (cfg.hairStyle === "elder_hat_bun") {
      addGardenSunHat(headPivot, t, 0xf5efe0, 0x7e5a7c);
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

  if (stage === "en_female_senior_68y" || stage === "en_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8b6254,
        transparent: true,
        opacity: stage === "en_female_elder_83y" ? 0.38 : 0.22,
      })
    );
    const lines = stage === "en_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.495 + i * 0.028, 0.374);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "en_female_senior_68y" || stage === "en_female_elder_83y";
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
    const breathFreq = stage === "en_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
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
      bodyPivot.rotation.x += 0.048;
      hammerPivot.rotation.x = Math.max(
        -0.28,
        Math.min(0.24, -pose.rightArmX * 0.34 + stride * 0.15 + Math.sin(timeSec * 2.0) * 0.03)
      );
      hammerPivot.rotation.z = Math.sin(timeSec * 1.25) * 0.028;
    } else if (cfg.prop === "teacup") {
      hammerPivot.rotation.z = Math.sin(timeSec * 2.4) * 0.08;
      hammerPivot.rotation.x = Math.cos(timeSec * 1.8) * 0.06;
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
