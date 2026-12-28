import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type RussianMaleLifeStageId =
  | "ru_male_baby_8m"
  | "ru_male_boy_5y"
  | "ru_male_teen_14y"
  | "ru_male_young_23y"
  | "ru_male_adult_38y"
  | "ru_male_mid_54y"
  | "ru_male_senior_69y"
  | "ru_male_elder_83y";

export type RussianFemaleLifeStageId =
  | "ru_female_baby_8m"
  | "ru_female_girl_5y"
  | "ru_female_teen_14y"
  | "ru_female_young_22y"
  | "ru_female_adult_38y"
  | "ru_female_mid_54y"
  | "ru_female_senior_68y"
  | "ru_female_elder_83y";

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

function drawKhokhlomaFloral(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  berryHex = "#dc2626",
  goldHex = "#facc15"
): void {
  // Traditional Russian Khokhloma berry & golden leaf rosette
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = goldHex;
  for (let p = 0; p < 6; p += 1) {
    const a = (p / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(a) * rad * 0.56,
      Math.sin(a) * rad * 0.56,
      rad * 0.34,
      rad * 0.16,
      a,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.fillStyle = berryHex;
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fef9c3";
  ctx.beginPath();
  ctx.arc(-rad * 0.08, -rad * 0.08, rad * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGzhelFloral(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number
): void {
  // Traditional Gzhel cobalt-blue & white porcelain floral motif
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "#f8fafc";
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * rad * 0.5, Math.sin(a) * rad * 0.5, rad * 0.34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#1d4ed8";
  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFolkBorder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  colorHex = "#b91c1c",
  accentHex = "#facc15",
  step = 18
): void {
  ctx.fillStyle = colorHex;
  for (let px = x; px < x + width; px += step) {
    ctx.beginPath();
    ctx.moveTo(px, y + 6);
    ctx.lineTo(px + step * 0.5, y);
    ctx.lineTo(px + step, y + 6);
    ctx.lineTo(px + step * 0.5, y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(px + step * 0.5, y + 6, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colorHex;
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
  stage: RussianMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "ru_male_baby_8m") {
      // Soft powder-blue knitted baby romper with Khokhloma folk bib
      ctx.fillStyle = "#dbeafe";
      ctx.fillRect(0, 0, 256, 256);
      drawFolkBorder(ctx, 0, 208, 256, "#b91c1c", "#facc15", 20);
      ctx.fillStyle = "#fff8f1";
      ctx.beginPath();
      ctx.roundRect(76, 16, 104, 138, 30);
      ctx.fill();
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 4;
      ctx.stroke();
      drawKhokhlomaFloral(ctx, 128, 86, 26, "#dc2626", "#eab308");
    } else if (stage === "ru_male_boy_5y") {
      // Classic Russian white kosovorotka folk tunic with crimson embroidered side placket & belt
      ctx.fillStyle = "#faf6ef";
      ctx.fillRect(0, 0, 256, 256);
      // Offset side placket
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(142, 0, 18, 124);
      drawFolkBorder(ctx, 0, 178, 256, "#b91c1c", "#facc15", 16);
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(0, 198, 256, 18);
      drawFolkBorder(ctx, 0, 224, 256, "#b91c1c", "#facc15", 16);
      drawKhokhlomaFloral(ctx, 104, 96, 18, "#dc2626", "#d97706");
    } else if (stage === "ru_male_teen_14y") {
      // Navy winter wool school coat with crimson scarf V & folk trim
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#991b1b";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 114);
      ctx.closePath();
      ctx.fill();
      drawFolkBorder(ctx, 0, 200, 256, "#dc2626", "#facc15", 20);
      drawCoatButtons(ctx, "#d9a441", true);
    } else if (stage === "ru_male_young_23y") {
      // Heritage slate-blue embroidered kosovorotka tunic with crimson woven belt
      ctx.fillStyle = "#355c7d";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(144, 0, 14, 128);
      drawFolkBorder(ctx, 0, 174, 256, "#f8fafc", "#facc15", 18);
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(0, 196, 256, 18);
      drawKhokhlomaFloral(ctx, 98, 92, 18, "#f8fafc", "#facc15");
    } else if (stage === "ru_male_adult_38y") {
      // Tailored charcoal-navy Russian kaftan overcoat with burgundy scarf
      ctx.fillStyle = "#262b38";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#7f1d1d";
      ctx.beginPath();
      ctx.moveTo(98, 0);
      ctx.lineTo(158, 0);
      ctx.lineTo(128, 108);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#d9a441";
      ctx.fillRect(0, 186, 256, 10);
      drawCoatButtons(ctx, "#e2b144", true);
    } else if (stage === "ru_male_mid_54y") {
      // Forest-green winter wool coat over cream knitted vest & gold watch chain
      ctx.fillStyle = "#284436";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f5ebd6";
      ctx.fillRect(96, 0, 64, 256);
      drawFolkBorder(ctx, 96, 12, 64, "#b91c1c", "#d97706", 16);
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128, 176);
      ctx.quadraticCurveTo(156, 196, 184, 170);
      ctx.stroke();
      drawCoatButtons(ctx, "#b45309", false);
    } else if (stage === "ru_male_senior_69y") {
      // Warm chestnut wool cardigan over ivory embroidered kosovorotka
      ctx.fillStyle = "#6c4832";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#faf6ef";
      ctx.fillRect(96, 0, 64, 256);
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(136, 0, 12, 124);
      drawFolkBorder(ctx, 96, 182, 64, "#b91c1c", "#facc15", 16);
      drawCoatButtons(ctx, "#e2b144", false);
    } else {
      // Elder Grandpa Nikolai 83y: Deep burgundy-brown heritage wool coat, gold-embroidered trim & crimson scarf
      ctx.fillStyle = "#4d2326";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f5ebd6";
      ctx.beginPath();
      ctx.moveTo(100, 0);
      ctx.lineTo(156, 0);
      ctx.lineTo(128, 76);
      ctx.closePath();
      ctx.fill();
      drawFolkBorder(ctx, 0, 186, 256, "#facc15", "#dc2626", 20);
      drawKhokhlomaFloral(ctx, 180, 92, 16, "#dc2626", "#facc15");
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
  stage: RussianFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "ru_female_baby_8m") {
      // Blush-ivory knitted baby romper with Khokhloma floral bib
      ctx.fillStyle = "#fff1f2";
      ctx.fillRect(0, 0, 256, 256);
      drawFolkBorder(ctx, 0, 208, 256, "#dc2626", "#facc15", 20);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(78, 16, 100, 138, 30);
      ctx.fill();
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 4;
      ctx.stroke();
      drawKhokhlomaFloral(ctx, 128, 86, 26, "#e11d48", "#eab308");
    } else if (stage === "ru_female_girl_5y") {
      // Iconic crimson & gold Russian sarafan folk pinafore over white blouse
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#faf6ef";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(154, 62);
      ctx.lineTo(102, 62);
      ctx.closePath();
      ctx.fill();
      drawKhokhlomaFloral(ctx, 128, 128, 24, "#fef08a", "#facc15");
      drawFolkBorder(ctx, 0, 200, 256, "#facc15", "#fef9c3", 18);
    } else if (stage === "ru_female_teen_14y") {
      // Classic Russian navy-brown wool school dress with crisp white collar
      ctx.fillStyle = "#3f2e28";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(72, 0, 112, 16);
      ctx.fillRect(102, 0, 52, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(128, 14, 42, 0, Math.PI);
      ctx.fill();
      drawKhokhlomaFloral(ctx, 128, 106, 14, "#dc2626", "#facc15");
    } else if (stage === "ru_female_young_22y") {
      // Sapphire-blue sarafan folk dress with white & cobalt Gzhel porcelain floral motifs
      ctx.fillStyle = "#1e40af";
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 60; y < 220; y += 64) {
        for (let x = 44; x < 230; x += 68) {
          drawGzhelFloral(ctx, x + ((y / 64) % 2) * 24, y, 17);
        }
      }
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(128, 14, 38, 0, Math.PI);
      ctx.fill();
      drawFolkBorder(ctx, 0, 204, 256, "#f8fafc", "#facc15", 18);
    } else if (stage === "ru_female_adult_38y") {
      // Regal emerald-teal winter wool coat dress with golden border
      ctx.fillStyle = "#115e59";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 86);
      ctx.closePath();
      ctx.fill();
      drawFolkBorder(ctx, 0, 188, 256, "#facc15", "#f8fafc", 18);
      drawCoatButtons(ctx, "#e2b144", true);
    } else if (stage === "ru_female_mid_54y") {
      // Deep crimson-burgundy velvet-trimmed folk coat dress with Khokhloma embroidery & pearls
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(0, 0, 256, 256);
      drawKhokhlomaFloral(ctx, 84, 132, 20, "#facc15", "#fde68a");
      drawKhokhlomaFloral(ctx, 172, 132, 20, "#facc15", "#fde68a");
      ctx.fillStyle = "#fefce8";
      for (let i = -4; i <= 4; i += 1) {
        const a = Math.PI * 0.5 + i * 0.22;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 44, 16 + Math.sin(a) * 42, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCoatButtons(ctx, "#e2b144", false);
    } else if (stage === "ru_female_senior_68y") {
      // Warm plum cardigan twinset over ivory Gzhel-patterned dress
      ctx.fillStyle = "#5b3b5c";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f0f9ff";
      ctx.fillRect(96, 0, 64, 256);
      drawGzhelFloral(ctx, 128, 92, 16);
      drawGzhelFloral(ctx, 128, 170, 16);
      drawCoatButtons(ctx, "#fef3c7", false);
    } else {
      // Elder Babushka Tatiana 83y: Navy-plum wool coat dress + Pavlovo Posad floral border & amber brooch
      ctx.fillStyle = "#2d2a4a";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#fefce8";
      ctx.beginPath();
      ctx.arc(128, 12, 42, 0, Math.PI);
      ctx.fill();
      drawKhokhlomaFloral(ctx, 176, 86, 17, "#dc2626", "#facc15");
      drawFolkBorder(ctx, 0, 196, 256, "#dc2626", "#facc15", 18);
      drawCoatButtons(ctx, "#e2b144", false);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function buildRussianWalkingCane(
  t: RigTracker,
  woodHex = 0x4b2a16,
  scale = 1.0
): THREE.Group {
  // Classic carved Russian birch/walnut curved-handle walking cane with brass collar, ferrule & rubber tip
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

function addUshankaHat(
  headPivot: THREE.Group,
  t: RigTracker,
  crownHex = 0x3b2c25,
  furHex = 0xd6cfc7
): void {
  // Iconic cozy Russian winter fur-trimmed Ushanka hat with folded front brim & side ear flaps
  const crownMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: crownHex, roughness: 0.84, metalness: 0.02 })
  );
  const furMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: furHex, roughness: 0.94, metalness: 0.0 })
  );

  const crown = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.42, 0.43, 0.25, 22)),
    crownMat
  );
  crown.position.set(0, 0.62, -0.01);
  headPivot.add(crown);

  const frontFlap = new THREE.Mesh(
    t.trackGeo(new THREE.BoxGeometry(0.56, 0.2, 0.14)),
    furMat
  );
  frontFlap.position.set(0, 0.56, 0.36);
  frontFlap.rotation.x = -0.12;
  headPivot.add(frontFlap);

  for (const s of [-1, 1] as const) {
    const flap = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.14, 0.36, 0.24)),
      furMat
    );
    flap.position.set(s * 0.43, 0.44, 0.02);
    flap.rotation.z = s * -0.08;
    headPivot.add(flap);
  }

  const badge = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.04, 10, 10)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe2b144, roughness: 0.26, metalness: 0.88 }))
  );
  badge.position.set(0, 0.57, 0.435);
  headPivot.add(badge);
}

function addKokoshnik(
  headPivot: THREE.Group,
  t: RigTracker,
  bandHex = 0xb91c1c,
  trimHex = 0xfacc15
): void {
  // Iconic Russian crescent-shaped folk Kokoshnik headdress with gold & pearl trim
  const crest = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.46, 0.41, 0.18, 22, 1, true, -Math.PI * 0.42, Math.PI * 0.84)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: bandHex, roughness: 0.55, metalness: 0.15, side: THREE.DoubleSide }))
  );
  crest.position.set(0, 0.62, 0.04);
  crest.rotation.x = -0.2;
  headPivot.add(crest);

  const rim = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.45, 0.022, 8, 20, Math.PI * 0.88)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.28, metalness: 0.82 }))
  );
  rim.position.set(0, 0.66, 0.06);
  rim.rotation.z = Math.PI * 0.06;
  headPivot.add(rim);
}

function addPlatokScarf(
  headPivot: THREE.Group,
  t: RigTracker,
  scarfHex = 0x991b1b
): void {
  // Traditional soft Russian draped headscarf (platok) framing cheeks
  const mat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: scarfHex, roughness: 0.88, metalness: 0.02 })
  );
  const hood = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.43, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    mat
  );
  hood.scale.set(1.04, 1.0, 1.04);
  hood.position.set(0, 0.42, -0.04);
  headPivot.add(hood);

  const tie = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.28, 0.055, 8, 18)),
    mat
  );
  tie.rotation.x = Math.PI / 2;
  tie.position.set(0, 0.02, 0.02);
  headPivot.add(tie);
}

function addMatryoshkaDoll(
  hammerPivot: THREE.Group,
  t: RigTracker,
  bodyHex = 0xdc2626
): void {
  // Adorable miniature painted Russian Matryoshka nesting doll toy
  const baseMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.36, metalness: 0.06 })
  );
  const woodMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfadcc4, roughness: 0.45 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.72 })
  );

  const body = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.048, 0.06, 8, 12)), baseMat);
  body.position.set(0, 0.03, 0.05);
  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 10, 10)), woodMat);
  head.position.set(0, 0.1, 0.05);
  const apron = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.038, 10, 10)), goldMat);
  apron.scale.set(0.9, 1.0, 0.45);
  apron.position.set(0, 0.03, 0.09);
  hammerPivot.add(body, head, apron);
}

interface MaleStageConfig {
  stage: RussianMaleLifeStageId;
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
  headwear: "none" | "ushanka_brown" | "ushanka_gray" | "ushanka_dark";
  glasses: "none" | "wire" | "round_gold";
  facialHair: "none" | "stache" | "stache_beard";
  prop: "none" | "matryoshka" | "satchel" | "cane";
}

const MALE_CONFIGS: Record<RussianMaleLifeStageId, MaleStageConfig> = {
  ru_male_baby_8m: {
    stage: "ru_male_baby_8m",
    skinHex: 0xfbe0ce,
    hairHex: 0xd9b05c,
    irisHex: "#3182ce",
    irisEdgeHex: "#90cdf4",
    pantsHex: 0xbfdbfe,
    sleeveHex: 0xdbeafe,
    shoeHex: 0xfef9f0,
    cheekHex: 0xf597a6,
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
  ru_male_boy_5y: {
    stage: "ru_male_boy_5y",
    skinHex: 0xf7d6c2,
    hairHex: 0xa67c3b,
    irisHex: "#2c5d8f",
    irisEdgeHex: "#69a3d9",
    pantsHex: 0x1e293b,
    sleeveHex: 0xfaf6ef,
    shoeHex: 0x3b2414,
    cheekHex: 0xf294a0,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.04,
    hairStyle: "boy_crop",
    headwear: "ushanka_brown",
    glasses: "none",
    facialHair: "none",
    prop: "matryoshka",
  },
  ru_male_teen_14y: {
    stage: "ru_male_teen_14y",
    skinHex: 0xf4d0ba,
    hairHex: 0x6b4e2f,
    irisHex: "#3b6e78",
    irisEdgeHex: "#71aeb8",
    pantsHex: 0x0f172a,
    sleeveHex: 0x1e293b,
    scarfHex: 0x991b1b,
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
  ru_male_young_23y: {
    stage: "ru_male_young_23y",
    skinHex: 0xf1cbb3,
    hairHex: 0x5c3e26,
    irisHex: "#315f8c",
    irisEdgeHex: "#6898c9",
    pantsHex: 0x1e293b,
    sleeveHex: 0x355c7d,
    shoeHex: 0x3d2211,
    cheekHex: 0xe48b92,
    bodyScaleY: 1.04,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "young_part",
    headwear: "none",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  ru_male_adult_38y: {
    stage: "ru_male_adult_38y",
    skinHex: 0xedc6ad,
    hairHex: 0x3b2c22,
    irisHex: "#446278",
    irisEdgeHex: "#7695ab",
    pantsHex: 0x18181b,
    sleeveHex: 0x262b38,
    scarfHex: 0x7f1d1d,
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
  ru_male_mid_54y: {
    stage: "ru_male_mid_54y",
    skinHex: 0xe7bda4,
    hairHex: 0x4f4c52,
    templeStreakHex: 0x9ca3af,
    irisHex: "#4d6473",
    irisEdgeHex: "#8298a8",
    pantsHex: 0x2b332e,
    sleeveHex: 0x284436,
    shoeHex: 0x3b2110,
    cheekHex: 0xd88288,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    headwear: "ushanka_brown",
    glasses: "wire",
    facialHair: "stache",
    prop: "none",
  },
  ru_male_senior_69y: {
    stage: "ru_male_senior_69y",
    skinHex: 0xe1b59c,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    irisHex: "#4c6a80",
    irisEdgeHex: "#8da6b8",
    pantsHex: 0x3f2e24,
    sleeveHex: 0x6c4832,
    scarfHex: 0x991b1b,
    shoeHex: 0x451a03,
    cheekHex: 0xd27f84,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_silver",
    headwear: "ushanka_gray",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  ru_male_elder_83y: {
    stage: "ru_male_elder_83y",
    skinHex: 0xdbae94,
    hairHex: 0xf1f5f9,
    irisHex: "#557185",
    irisEdgeHex: "#9ab0c0",
    pantsHex: 0x271e1a,
    sleeveHex: 0x4d2326,
    scarfHex: 0xb91c1c,
    shoeHex: 0x2c1608,
    cheekHex: 0xcc7b80,
    bodyScaleY: 0.93,
    bodyScaleXZ: 0.99,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_white",
    headwear: "ushanka_dark",
    glasses: "round_gold",
    facialHair: "stache_beard",
    prop: "cane",
  },
};

/**
 * Builds articulated procedural Russian male characters across all 8 life stages
 * from an 8-month-old baby (`ru_male_baby_8m`) to an 83-year-old Russian grandfather (*Nikolai*)
 * wearing a heritage burgundy-brown wool coat, crimson scarf, and fur *ushanka* hat,
 * holding a polished Russian birch/walnut walking cane (`ru_male_elder_83y`).
 */
export function buildChibiRussianMaleLifeDoll(
  stage: RussianMaleLifeStageId,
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
      opacity: stage === "ru_male_baby_8m" ? 0.56 : 0.34,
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
    t.trackGeo(new THREE.TorusGeometry(0.165, 0.036, 8, 20)),
    stage === "ru_male_adult_38y" || stage === "ru_male_elder_83y"
      ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd6cfc7, roughness: 0.94 }))
      : stage === "ru_male_baby_8m"
      ? skinMat
      : sleeveMat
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
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "ru_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "ru_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.34);
    shoe.position.set(0, stage === "ru_male_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "ru_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    if (stage === "ru_male_adult_38y" || stage === "ru_male_elder_83y") {
      const cuff = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.078, 0.078, 0.045, 12)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd6cfc7, roughness: 0.92 }))
      );
      cuff.position.y = -0.22;
      pivot.add(cuff);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "ru_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "matryoshka") {
    addMatryoshkaDoll(hammerPivot, t, 0xdc2626);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildRussianWalkingCane(t, 0x4b2a16, 1.0));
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

  if (cfg.headwear === "ushanka_brown") {
    addUshankaHat(headPivot, t, 0x4b3222, 0xd9cfc4);
  } else if (cfg.headwear === "ushanka_gray") {
    addUshankaHat(headPivot, t, 0x475569, 0xcbd5e1);
  } else if (cfg.headwear === "ushanka_dark") {
    addUshankaHat(headPivot, t, 0x262022, 0xe2e8f0);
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
      const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.125, 0.25, 12)), hairMat);
      beard.rotation.x = Math.PI;
      beard.position.set(0, 0.045, 0.355);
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

  if (stage === "ru_male_senior_69y" || stage === "ru_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8b6254,
        transparent: true,
        opacity: stage === "ru_male_elder_83y" ? 0.4 : 0.22,
      })
    );
    const lines = stage === "ru_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.495 + i * 0.028, 0.378);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "ru_male_senior_69y" || stage === "ru_male_elder_83y";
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
    const breathFreq = stage === "ru_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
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
    } else if (cfg.prop === "matryoshka") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.1) * 0.18;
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
  stage: RussianFemaleLifeStageId;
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
    | "braids_kokoshnik"
    | "school_bob"
    | "long_kokoshnik"
    | "chignon_pearl"
    | "bun_silver"
    | "platok_senior"
    | "platok_elder";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "matryoshka" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<RussianFemaleLifeStageId, FemaleStageConfig> = {
  ru_female_baby_8m: {
    stage: "ru_female_baby_8m",
    skinHex: 0xfde2d2,
    hairHex: 0xdcb05c,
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
  ru_female_girl_5y: {
    stage: "ru_female_girl_5y",
    skinHex: 0xf9dac6,
    hairHex: 0xc29248,
    irisHex: "#2d6a9f",
    irisEdgeHex: "#69a8db",
    skirtHex: 0xb91c1c,
    sleeveHex: 0xfaf6ef,
    shoeHex: 0x7f1d1d,
    cheekHex: 0xf492a0,
    isLongDress: false,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.05,
    hairStyle: "braids_kokoshnik",
    glasses: "none",
    prop: "matryoshka",
  },
  ru_female_teen_14y: {
    stage: "ru_female_teen_14y",
    skinHex: 0xf5d2bd,
    hairHex: 0x785032,
    irisHex: "#3f6a8a",
    irisEdgeHex: "#7aa7c7",
    skirtHex: 0x3f2e28,
    sleeveHex: 0x3f2e28,
    shoeHex: 0x18181b,
    cheekHex: 0xec8e9a,
    isLongDress: false,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "school_bob",
    glasses: "none",
    prop: "notebook",
  },
  ru_female_young_22y: {
    stage: "ru_female_young_22y",
    skinHex: 0xf3ceb8,
    hairHex: 0x9e6f3b,
    irisHex: "#2b6cb0",
    irisEdgeHex: "#63b3ed",
    skirtHex: 0x1e40af,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x1e3a8a,
    cheekHex: 0xe68b96,
    isLongDress: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.96,
    hairStyle: "long_kokoshnik",
    glasses: "none",
    prop: "none",
  },
  ru_female_adult_38y: {
    stage: "ru_female_adult_38y",
    skinHex: 0xeec7b0,
    hairHex: 0x5c3e26,
    irisHex: "#3b6e68",
    irisEdgeHex: "#6fa8a1",
    skirtHex: 0x0f514c,
    sleeveHex: 0x115e59,
    shoeHex: 0x2c1f1a,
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
  ru_female_mid_54y: {
    stage: "ru_female_mid_54y",
    skinHex: 0xe8bfa7,
    hairHex: 0x62575e,
    templeStreakHex: 0xcbd5e1,
    irisHex: "#48657d",
    irisEdgeHex: "#87a3b8",
    skirtHex: 0x6b1414,
    sleeveHex: 0x7f1d1d,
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
  ru_female_senior_68y: {
    stage: "ru_female_senior_68y",
    skinHex: 0xe2b79e,
    hairHex: 0xa3b1bf,
    templeStreakHex: 0xdce3eb,
    irisHex: "#4c6a80",
    irisEdgeHex: "#8da6b8",
    skirtHex: 0x4b314c,
    sleeveHex: 0x5b3b5c,
    shoeHex: 0x2c221d,
    cheekHex: 0xd27e86,
    isLongDress: true,
    bodyScaleY: 0.95,
    bodyScaleXZ: 1.01,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "platok_senior",
    glasses: "round_gold",
    prop: "none",
  },
  ru_female_elder_83y: {
    stage: "ru_female_elder_83y",
    skinHex: 0xdcb096,
    hairHex: 0xf1f5f9,
    irisHex: "#557185",
    irisEdgeHex: "#9ab0c0",
    skirtHex: 0x23203b,
    sleeveHex: 0x2d2a4a,
    shoeHex: 0x271e1a,
    cheekHex: 0xcc7b82,
    isLongDress: true,
    bodyScaleY: 0.91,
    bodyScaleXZ: 0.98,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "platok_elder",
    glasses: "round_gold",
    prop: "cane",
  },
};

/**
 * Builds articulated procedural Russian female characters across all 8 life stages
 * from an 8-month-old baby (`ru_female_baby_8m`) to an 83-year-old Russian grandmother (*Babushka Tatiana*)
 * wearing a navy-plum wool coat dress, *Pavlovo Posad* shawl, and traditional tied *platok* headscarf,
 * holding a carved Russian walnut walking cane (`ru_female_elder_83y`).
 */
export function buildChibiRussianFemaleLifeDoll(
  stage: RussianFemaleLifeStageId,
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
      opacity: stage === "ru_female_baby_8m" ? 0.56 : 0.36,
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
    t.trackGeo(new THREE.TorusGeometry(0.16, 0.036, 8, 20)),
    stage === "ru_female_adult_38y"
      ? t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.94 }))
      : stage === "ru_female_baby_8m"
      ? skinMat
      : t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.72 }))
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.685;
  bodyPivot.add(collar);

  if (stage === "ru_female_elder_83y") {
    const shawlMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.88, metalness: 0.02 })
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "ru_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "ru_female_baby_8m" || stage === "ru_female_girl_5y" ? skinMat : skirtMat
    );
    leg.position.y = stage === "ru_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.52, 1.32);
    shoe.position.set(0, stage === "ru_female_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "ru_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    if (stage === "ru_female_adult_38y") {
      const cuff = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.074, 0.074, 0.042, 12)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.92 }))
      );
      cuff.position.y = -0.22;
      pivot.add(cuff);
    }
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "ru_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "matryoshka") {
    addMatryoshkaDoll(hammerPivot, t, 0x1d4ed8);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.14, 0.18, 0.036)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.56 }))
    );
    book.position.set(0, 0.0, 0.05);
    const band = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.025, 0.182, 0.038)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.6 }))
    );
    band.position.set(-0.042, 0.0, 0.05);
    hammerPivot.add(book, band);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildRussianWalkingCane(t, 0x5c341a, 0.98));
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
    const bowMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.48 }));
    for (const s of [-1, 1] as const) {
      const wing = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), bowMat);
      wing.scale.set(1.2, 0.65, 0.6);
      wing.position.set(s * 0.09, 0.72, 0.08);
      headPivot.add(wing);
    }
  } else if (cfg.hairStyle === "braids_kokoshnik") {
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
    addKokoshnik(headPivot, t, 0xb91c1c, 0xfacc15);
  } else if (cfg.hairStyle === "school_bob") {
    for (const s of [-1, 1] as const) {
      const bob = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.082, 0.18, 6, 10)), hairMat);
      bob.position.set(s * 0.37, 0.24, -0.02);
      headPivot.add(bob);
    }
    const bow = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.068, 10, 10)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }))
    );
    bow.position.set(0, 0.68, -0.14);
    headPivot.add(bow);
  } else if (cfg.hairStyle === "long_kokoshnik") {
    const backHair = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.68, 0.56, 0.18)),
      hairMat
    );
    backHair.position.set(0, 0.12, -0.32);
    headPivot.add(backHair);
    addKokoshnik(headPivot, t, 0x1d4ed8, 0xf8fafc);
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
  } else if (cfg.hairStyle === "platok_senior") {
    addPlatokScarf(headPivot, t, 0x5b3b5c);
  } else if (cfg.hairStyle === "platok_elder") {
    addPlatokScarf(headPivot, t, 0x991b1b);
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

  if (stage === "ru_female_senior_68y" || stage === "ru_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8b6254,
        transparent: true,
        opacity: stage === "ru_female_elder_83y" ? 0.38 : 0.2,
      })
    );
    const lines = stage === "ru_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.49 + i * 0.028, 0.376);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "ru_female_senior_68y" || stage === "ru_female_elder_83y";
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
    const breathFreq = stage === "ru_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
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
    } else if (cfg.prop === "matryoshka") {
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
