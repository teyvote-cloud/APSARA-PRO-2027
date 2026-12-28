import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type VietnameseMaleLifeStageId =
  | "vn_male_baby_8m"
  | "vn_male_boy_5y"
  | "vn_male_teen_14y"
  | "vn_male_young_23y"
  | "vn_male_adult_38y"
  | "vn_male_mid_54y"
  | "vn_male_senior_69y"
  | "vn_male_elder_83y";

export type VietnameseFemaleLifeStageId =
  | "vn_female_baby_8m"
  | "vn_female_girl_5y"
  | "vn_female_teen_14y"
  | "vn_female_young_22y"
  | "vn_female_adult_38y"
  | "vn_female_mid_54y"
  | "vn_female_senior_68y"
  | "vn_female_elder_83y";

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

    // Warm sclera
    ctx.fillStyle = "rgba(253,249,246,0.94)";
    ctx.beginPath();
    ctx.ellipse(128, 130, rx * 1.08, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Expressive Vietnamese dark lash arc
    ctx.strokeStyle = "#161216";
    ctx.lineWidth = isElder ? 9.5 : 13.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 1.04, ry * 0.92, 0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Deep warm espresso iris
    const iris = ctx.createRadialGradient(128, 122, 12, 128, 134, ry * 0.82);
    iris.addColorStop(0, "#0f0a0b");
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

function drawDongSonStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color = "rgba(253,224,71,0.85)"
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  const rays = 12;
  ctx.beginPath();
  for (let i = 0; i < rays * 2; i += 1) {
    const r = i % 2 === 0 ? radius * 0.65 : radius * 0.28;
    const a = (i / (rays * 2)) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLotusBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rad: number,
  petalHex = "#f472b6",
  centerHex = "#fde047"
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petalHex;
  for (let p = -2; p <= 2; p += 1) {
    ctx.save();
    ctx.rotate(p * 0.44);
    ctx.beginPath();
    ctx.ellipse(0, -rad * 0.48, rad * 0.24, rad * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = centerHex;
  ctx.beginPath();
  ctx.ellipse(0, -rad * 0.08, rad * 0.24, rad * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAoDaiFastening(
  ctx: CanvasRenderingContext2D,
  trimHex = "#fde047",
  buttonHex = "#facc15"
): void {
  // Traditional side-closing diagonal collar seam of Vietnamese Ao Dai
  ctx.strokeStyle = trimHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(108, 6);
  ctx.lineTo(176, 52);
  ctx.lineTo(176, 224);
  ctx.stroke();
  ctx.fillStyle = buttonHex;
  for (const [bx, by] of [
    [138, 26],
    [164, 44],
    [176, 86],
    [176, 134],
    [176, 182],
  ]) {
    ctx.beginPath();
    ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSilkSheenGrid(
  ctx: CanvasRenderingContext2D,
  strokeHex = "rgba(255,255,255,0.12)"
): void {
  ctx.strokeStyle = strokeHex;
  ctx.lineWidth = 1.6;
  for (let i = -256; i < 512; i += 28) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }
}

function createMaleOutfitTexture(
  stage: VietnameseMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "vn_male_baby_8m") {
      // Soft powder-blue silk baby Ao Dai romper with golden lotus bib
      ctx.fillStyle = "#93c5fd";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(255,255,255,0.18)");
      ctx.fillStyle = "#fffdf7";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 142, 30);
      ctx.fill();
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 4.5;
      ctx.stroke();
      drawLotusBlossom(ctx, 128, 114, 42, "#fb7185", "#facc15");
    } else if (stage === "vn_male_boy_5y") {
      // Festive Tet crimson-red Ao Dai with golden Dong Son drum star
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(253,224,71,0.18)");
      drawDongSonStar(ctx, 128, 124, 52, "rgba(253,224,71,0.88)");
      drawAoDaiFastening(ctx, "#fde047", "#facc15");
    } else if (stage === "vn_male_teen_14y") {
      // Classic Vietnamese school uniform: crisp white shirt + iconic red Young Pioneer scarf (Khan Quang Do)
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(118, 0, 20, 224);
      ctx.fillStyle = "#334155";
      for (const y of [68, 114, 160]) {
        ctx.beginPath();
        ctx.arc(128, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Red Young Pioneer neckerchief triangle
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(64, 0);
      ctx.lineTo(192, 0);
      ctx.lineTo(128, 96);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(118, 52);
      ctx.lineTo(106, 152);
      ctx.lineTo(128, 134);
      ctx.lineTo(150, 152);
      ctx.lineTo(138, 52);
      ctx.closePath();
      ctx.fill();
      // Dark belt
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 222, 256, 34);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(114, 226, 28, 26);
    } else if (stage === "vn_male_young_23y") {
      // Contemporary jade-teal silk Ao Dai with subtle Dong Son motif
      ctx.fillStyle = "#0f766e";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(204,251,241,0.16)");
      drawDongSonStar(ctx, 128, 132, 48, "rgba(253,224,71,0.72)");
      drawAoDaiFastening(ctx, "#fef08a", "#facc15");
    } else if (stage === "vn_male_adult_38y") {
      // Dignified royal-navy silk Ao Dai with golden Dong Son medallion
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(253,224,71,0.16)");
      drawDongSonStar(ctx, 128, 128, 56, "rgba(250,204,21,0.88)");
      drawAoDaiFastening(ctx, "#facc15", "#fef08a");
    } else if (stage === "vn_male_mid_54y") {
      // Warm earthy chestnut-brown Ao Ba Ba traditional tunic with twin front pockets
      ctx.fillStyle = "#78350f";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(254,243,199,0.1)");
      ctx.fillStyle = "#451a03";
      ctx.fillRect(118, 0, 20, 256);
      ctx.fillStyle = "#fef3c7";
      for (let y = 32; y <= 204; y += 42) {
        ctx.beginPath();
        ctx.arc(128, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(254,243,199,0.38)";
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 146, 52, 54);
      ctx.strokeRect(168, 146, 52, 54);
    } else if (stage === "vn_male_senior_69y") {
      // Serene champagne-gold ceremonial silk Ao Dai with subtle lotus crest
      ctx.fillStyle = "#f5ecd8";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(180,83,9,0.14)");
      drawDongSonStar(ctx, 128, 128, 50, "rgba(180,83,9,0.58)");
      drawAoDaiFastening(ctx, "#b45309", "#ca8a04");
    } else {
      // 83yo Vietnamese grandfather (Ong Noi): serene ivory-silver silk Ao Dai & gold crest
      ctx.fillStyle = "#f4f1ea";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(127,29,29,0.12)");
      drawDongSonStar(ctx, 128, 128, 48, "rgba(180,83,9,0.52)");
      drawAoDaiFastening(ctx, "#7f1d1d", "#ca8a04");
      // Dignified maroon hem band
      ctx.fillStyle = "#7f1d1d";
      ctx.fillRect(0, 224, 256, 32);
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(0, 224, 256, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createFemaleOutfitTexture(
  stage: VietnameseFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "vn_female_baby_8m") {
      // Soft lotus-pink baby silk Ao Dai dress with golden lotus bib
      ctx.fillStyle = "#fbcfe8";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(255,255,255,0.22)");
      ctx.fillStyle = "#fff8fb";
      ctx.beginPath();
      ctx.roundRect(74, 14, 108, 142, 30);
      ctx.fill();
      ctx.strokeStyle = "#db2777";
      ctx.lineWidth = 4.5;
      ctx.stroke();
      drawLotusBlossom(ctx, 128, 114, 42, "#ec4899", "#facc15");
    } else if (stage === "vn_female_girl_5y") {
      // Festive peach-pink Ao Dai with hand-painted lotus blossoms
      ctx.fillStyle = "#fb7185";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(254,240,138,0.2)");
      drawLotusBlossom(ctx, 116, 152, 48, "#fce7f3", "#fde047");
      drawAoDaiFastening(ctx, "#fde68a", "#facc15");
    } else if (stage === "vn_female_teen_14y") {
      // Iconic pure-white Vietnamese schoolgirl Ao Dai with pearl sheen
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(148,163,184,0.16)");
      drawAoDaiFastening(ctx, "#cbd5e1", "#e2e8f0");
      drawLotusBlossom(ctx, 124, 168, 28, "rgba(244,114,182,0.55)", "#fde047");
    } else if (stage === "vn_female_young_22y") {
      // Graceful lotus-rose silk Ao Dai with golden trim
      ctx.fillStyle = "#e11d48";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(254,240,138,0.2)");
      drawLotusBlossom(ctx, 112, 146, 54, "#fbcfe8", "#fde047");
      drawLotusBlossom(ctx, 64, 184, 28, "#f9a8d4", "#facc15");
      drawAoDaiFastening(ctx, "#fde047", "#facc15");
    } else if (stage === "vn_female_adult_38y") {
      // Regal jade-emerald silk Ao Dai with gold Dong Son hem & lotus spray
      ctx.fillStyle = "#047857";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(253,224,71,0.18)");
      drawLotusBlossom(ctx, 118, 150, 50, "#fef3c7", "#f59e0b");
      drawAoDaiFastening(ctx, "#facc15", "#fef08a");
    } else if (stage === "vn_female_mid_54y") {
      // Refined deep-plum silk Ao Dai with subtle pearl & gold trim
      ctx.fillStyle = "#6b21a8";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(253,224,71,0.16)");
      drawLotusBlossom(ctx, 120, 148, 46, "#f3e8ff", "#fde047");
      drawAoDaiFastening(ctx, "#e9d5ff", "#facc15");
    } else if (stage === "vn_female_senior_68y") {
      // Gentle warm-amber & subtle silver silk Ao Dai with checkered Khan Ran scarf drape
      ctx.fillStyle = "#f5efe2";
      ctx.fillRect(0, 0, 256, 256);
      drawAoDaiFastening(ctx, "#92400e", "#ca8a04");
      // Subtle checkered Khan Ran accent borders on shoulders
      ctx.fillStyle = "#1f2937";
      for (let x = 0; x < 54; x += 18) {
        for (let y = 0; y < 256; y += 18) {
          if (((x + y) / 18) % 2 === 0) {
            ctx.fillRect(x, y, 18, 18);
            ctx.fillRect(202 + x, y, 18, 18);
          }
        }
      }
      ctx.fillStyle = "rgba(248,250,252,0.55)";
      ctx.fillRect(0, 0, 54, 256);
      ctx.fillRect(202, 0, 54, 256);
    } else {
      // 83yo Vietnamese grandmother (Ba Noi): warm velvet-brown Ao Dai with golden lotus border
      ctx.fillStyle = "#6d3b2b";
      ctx.fillRect(0, 0, 256, 256);
      drawSilkSheenGrid(ctx, "rgba(254,243,199,0.12)");
      drawLotusBlossom(ctx, 124, 152, 42, "#fde68a", "#d97706");
      drawAoDaiFastening(ctx, "#f59e0b", "#fde68a");
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(0, 224, 256, 5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function buildVietnameseWalkingCane(
  t: RigTracker,
  woodHex: number,
  heightScale = 1.0,
  bambooNodes = false
): THREE.Group {
  const caneGroup = new THREE.Group();
  const woodMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: woodHex, roughness: 0.34, metalness: 0.08 })
  );
  const darkBandMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b2112, roughness: 0.48, metalness: 0.06 })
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

  const nodeFracs = bambooNodes ? [0.04, -0.14, -0.32, -0.5, -0.66] : [0.06, -0.2, -0.46];
  for (const frac of nodeFracs) {
    const ring = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.0272, bambooNodes ? 0.0068 : 0.0056, 6, 14)),
      frac === nodeFracs[0] || frac === nodeFracs[nodeFracs.length - 1] ? brassMat : darkBandMat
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

function buildNonLaHat(t: RigTracker): THREE.Group {
  const hatGroup = new THREE.Group();
  const strawCanvas = document.createElement("canvas");
  strawCanvas.width = 256;
  strawCanvas.height = 256;
  const ctx = strawCanvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#e8cf95";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(161,115,45,0.42)";
    ctx.lineWidth = 3;
    for (let y = 10; y < 256; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(196,152,72,0.3)";
    ctx.lineWidth = 2;
    for (let x = 0; x < 256; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
  }
  const strawTex = t.trackTex(new THREE.CanvasTexture(strawCanvas));
  strawTex.colorSpace = THREE.SRGBColorSpace;
  const coneMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      map: strawTex,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const cone = new THREE.Mesh(
    t.trackGeo(new THREE.ConeGeometry(0.62, 0.34, 28, 1, true)),
    coneMat
  );
  cone.position.y = 0.08;
  hatGroup.add(cone);

  const rim = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.618, 0.014, 8, 28)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xb88c42, roughness: 0.65 }))
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.09;
  hatGroup.add(rim);

  // Iconic silk chin ribbon accent
  const ribMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.5 })
  );
  for (const s of [-1, 1] as const) {
    const strap = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.026, 0.34, 0.016)), ribMat);
    strap.position.set(s * 0.34, -0.22, 0.14);
    strap.rotation.z = s * 0.28;
    hatGroup.add(strap);
  }
  return hatGroup;
}

function addAoDaiPanels(
  bodyPivot: THREE.Group,
  t: RigTracker,
  mat: THREE.Material,
  hemHex: number
): void {
  const hemMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: hemHex, roughness: 0.38, metalness: 0.45 })
  );
  // Front & back split silk flaps hanging over Quan Lua trousers
  for (const zDir of [1, -1] as const) {
    const flap = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.42, 0.34, 0.036)), mat);
    flap.position.set(0, 0.1, zDir * 0.235);
    flap.rotation.x = zDir * -0.14;
    bodyPivot.add(flap);

    const hem = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.43, 0.028, 0.042)), hemMat);
    hem.position.set(0, -0.068, zDir * 0.258);
    bodyPivot.add(hem);
  }
}

interface MaleStageConfig {
  stage: VietnameseMaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  pantsHex: number;
  sleeveHex: number;
  shoeHex: number;
  cheekHex: number;
  aoDaiHemHex?: number;
  khanDongHex?: number;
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
  prop: "none" | "con_quay" | "school_strap" | "cane";
}

const MALE_CONFIGS: Record<VietnameseMaleLifeStageId, MaleStageConfig> = {
  vn_male_baby_8m: {
    stage: "vn_male_baby_8m",
    skinHex: 0xf4ccb0,
    hairHex: 0x181316,
    pantsHex: 0xf8fafc,
    sleeveHex: 0x93c5fd,
    shoeHex: 0xfffbeb,
    cheekHex: 0xf0969a,
    bodyScaleY: 0.78,
    bodyScaleXZ: 1.07,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_wisps",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  vn_male_boy_5y: {
    stage: "vn_male_boy_5y",
    skinHex: 0xefc2a2,
    hairHex: 0x161216,
    pantsHex: 0xf8fafc,
    sleeveHex: 0xb91c1c,
    shoeHex: 0x451a03,
    cheekHex: 0xeb9292,
    aoDaiHemHex: 0xfacc15,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.04,
    hairStyle: "boy_crop",
    glasses: "none",
    facialHair: "none",
    prop: "con_quay",
  },
  vn_male_teen_14y: {
    stage: "vn_male_teen_14y",
    skinHex: 0xeaba96,
    hairHex: 0x151216,
    pantsHex: 0x1e3a5f,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x18181b,
    cheekHex: 0xe4908b,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.97,
    hairStyle: "teen_short",
    glasses: "none",
    facialHair: "none",
    prop: "school_strap",
  },
  vn_male_young_23y: {
    stage: "vn_male_young_23y",
    skinHex: 0xe5b38f,
    hairHex: 0x161317,
    pantsHex: 0xf8fafc,
    sleeveHex: 0x0f766e,
    shoeHex: 0x291d16,
    cheekHex: 0xde8b84,
    aoDaiHemHex: 0xfde047,
    bodyScaleY: 1.04,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "young_part",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  vn_male_adult_38y: {
    stage: "vn_male_adult_38y",
    skinHex: 0xdfa984,
    hairHex: 0x191518,
    pantsHex: 0xf8fafc,
    sleeveHex: 0x1e3a8a,
    shoeHex: 0x1c1917,
    cheekHex: 0xd6857d,
    aoDaiHemHex: 0xfacc15,
    khanDongHex: 0x1e3a8a,
    bodyScaleY: 1.05,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "adult_sweep",
    glasses: "none",
    facialHair: "none",
    prop: "none",
  },
  vn_male_mid_54y: {
    stage: "vn_male_mid_54y",
    skinHex: 0xd7a07c,
    hairHex: 0x302e32,
    templeStreakHex: 0x9ca3af,
    pantsHex: 0x27272a,
    sleeveHex: 0x78350f,
    shoeHex: 0x29211d,
    cheekHex: 0xcf7f76,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    glasses: "wire",
    facialHair: "stache",
    prop: "none",
  },
  vn_male_senior_69y: {
    stage: "vn_male_senior_69y",
    skinHex: 0xd09874,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    pantsHex: 0xf8fafc,
    sleeveHex: 0xf5ecd8,
    shoeHex: 0x451a03,
    cheekHex: 0xc67a72,
    aoDaiHemHex: 0xb45309,
    khanDongHex: 0x92400e,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_silver",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  vn_male_elder_83y: {
    stage: "vn_male_elder_83y",
    skinHex: 0xc8916d,
    hairHex: 0xf1f5f9,
    pantsHex: 0xf8fafc,
    sleeveHex: 0xf4f1ea,
    shoeHex: 0x5c3317,
    cheekHex: 0xbe776e,
    aoDaiHemHex: 0x7f1d1d,
    khanDongHex: 0x7f1d1d,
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
 * Builds articulated procedural Vietnamese male characters across all 8 life stages
 * from an 8-month-old baby (`vn_male_baby_8m`) to an 83-year-old grandfather (*Ông nội*)
 * wearing an ivory silk *áo dài* & *khăn đóng* turban and holding a bamboo walking cane (`vn_male_elder_83y`).
 */
export function buildChibiVietnameseMaleLifeDoll(
  stage: VietnameseMaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.44, metalness: 0.14 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "vn_male_baby_8m" ? 0.56 : 0.28,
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

  const hips = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.25, 0.275, 0.26, 20)),
    pantsMat
  );
  hips.position.y = 0.13;
  bodyPivot.add(hips);

  if (cfg.aoDaiHemHex !== undefined) {
    addAoDaiPanels(bodyPivot, t, sleeveMat, cfg.aoDaiHemHex);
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
    stage === "vn_male_baby_8m" ? skinMat : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  if (cfg.prop === "school_strap") {
    const strapMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.68, metalness: 0.08 })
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
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "vn_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "vn_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.32);
    shoe.position.set(0, stage === "vn_male_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "vn_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    if (cfg.aoDaiHemHex !== undefined) {
      const cuff = new THREE.Mesh(
        t.trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 12)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: cfg.aoDaiHemHex, roughness: 0.34, metalness: 0.55 }))
      );
      cuff.position.y = -0.22;
      pivot.add(cuff);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "vn_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "con_quay") {
    // Traditional Vietnamese wooden spinning top (con quay) for 5yo boy
    const topCone = new THREE.Mesh(
      t.trackGeo(new THREE.ConeGeometry(0.072, 0.11, 14)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.34, metalness: 0.12 }))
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
    hammerPivot.add(buildVietnameseWalkingCane(t, 0x9a6b35, 1.0, true));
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

  // Traditional Vietnamese pleated silk turban (Khan Dong) for adult/senior/elder men
  if (cfg.khanDongHex !== undefined) {
    const turbanMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: cfg.khanDongHex, roughness: 0.56, metalness: 0.1 })
    );
    const goldBandMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.65 })
    );
    const baseRing = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.355, 0.055, 10, 26)), turbanMat);
    baseRing.rotation.x = Math.PI / 2 - 0.16;
    baseRing.position.set(0, 0.57, 0.01);
    const upperRing = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.325, 0.045, 10, 26)), turbanMat);
    upperRing.rotation.x = Math.PI / 2 - 0.16;
    upperRing.position.set(0, 0.64, -0.01);
    const accent = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.362, 0.01, 6, 26)), goldBandMat);
    accent.rotation.x = Math.PI / 2 - 0.16;
    accent.position.set(0, 0.54, 0.015);
    headPivot.add(baseRing, upperRing, accent);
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
      const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.115, 0.25, 10)), hairMat);
      beard.rotation.x = Math.PI;
      beard.position.set(0, 0.04, 0.365);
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

  if (stage === "vn_male_senior_69y" || stage === "vn_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x7c503a,
        transparent: true,
        opacity: stage === "vn_male_elder_83y" ? 0.44 : 0.25,
      })
    );
    const lines = stage === "vn_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.505 + i * 0.032, 0.378);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "vn_male_senior_69y" || stage === "vn_male_elder_83y";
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
    const breathFreq = stage === "vn_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
    const breathAmp = isElder ? 0.018 : 0.014;
    const breath = Math.sin(timeSec * breathFreq);
    bodyPivot.scale.set(
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.65),
      cfg.bodyScaleY * (1 + breath * breathAmp),
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.65)
    );

    headPivot.rotation.z += Math.sin(timeSec * 0.92) * 0.018;

    if (cfg.prop === "cane") {
      const stride = pose.leftLegX;
      bodyPivot.rotation.x += 0.055;
      hammerPivot.rotation.x = Math.max(
        -0.28,
        Math.min(0.24, -pose.rightArmX * 0.35 + stride * 0.16 + Math.sin(timeSec * 2.1) * 0.03)
      );
      hammerPivot.rotation.z = Math.sin(timeSec * 1.3) * 0.03;
    } else if (cfg.prop === "con_quay") {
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
  stage: VietnameseFemaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  pantsHex: number;
  sleeveHex: number;
  shoeHex: number;
  cheekHex: number;
  aoDaiHemHex?: number;
  khanVanHex?: number;
  hasNonLa?: boolean;
  bodyScaleY: number;
  bodyScaleXZ: number;
  headScale: number;
  eyeScale: number;
  hairStyle:
    | "baby_bow"
    | "braids_ribbon"
    | "ponytail"
    | "long_nonla"
    | "chignon_gold"
    | "pearl_bun"
    | "salt_pepper_bun"
    | "white_bun";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "lotus_lantern" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<VietnameseFemaleLifeStageId, FemaleStageConfig> = {
  vn_female_baby_8m: {
    stage: "vn_female_baby_8m",
    skinHex: 0xf7d1b6,
    hairHex: 0x1b151a,
    pantsHex: 0xfff1f2,
    sleeveHex: 0xfbcfe8,
    shoeHex: 0xfff1f2,
    cheekHex: 0xf492b3,
    bodyScaleY: 0.77,
    bodyScaleXZ: 1.06,
    headScale: 1.13,
    eyeScale: 1.1,
    hairStyle: "baby_bow",
    glasses: "none",
    prop: "none",
  },
  vn_female_girl_5y: {
    stage: "vn_female_girl_5y",
    skinHex: 0xf2c8a9,
    hairHex: 0x19141a,
    pantsHex: 0xf8fafc,
    sleeveHex: 0xfb7185,
    shoeHex: 0xfacc15,
    cheekHex: 0xf0929e,
    aoDaiHemHex: 0xfde047,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.05,
    hairStyle: "braids_ribbon",
    glasses: "none",
    prop: "lotus_lantern",
  },
  vn_female_teen_14y: {
    stage: "vn_female_teen_14y",
    skinHex: 0xeec09f,
    hairHex: 0x16121a,
    pantsHex: 0xf8fafc,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x334155,
    cheekHex: 0xe88e96,
    aoDaiHemHex: 0xe2e8f0,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "ponytail",
    glasses: "none",
    prop: "notebook",
  },
  vn_female_young_22y: {
    stage: "vn_female_young_22y",
    skinHex: 0xeab996,
    hairHex: 0x171219,
    pantsHex: 0xf8fafc,
    sleeveHex: 0xe11d48,
    shoeHex: 0xca8a04,
    cheekHex: 0xe48a90,
    aoDaiHemHex: 0xfacc15,
    hasNonLa: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.96,
    hairStyle: "long_nonla",
    glasses: "none",
    prop: "none",
  },
  vn_female_adult_38y: {
    stage: "vn_female_adult_38y",
    skinHex: 0xe3af8a,
    hairHex: 0x1b151a,
    pantsHex: 0xf8fafc,
    sleeveHex: 0x047857,
    shoeHex: 0x713f12,
    cheekHex: 0xdc8586,
    aoDaiHemHex: 0xfacc15,
    khanVanHex: 0x047857,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.92,
    hairStyle: "chignon_gold",
    glasses: "none",
    prop: "none",
  },
  vn_female_mid_54y: {
    stage: "vn_female_mid_54y",
    skinHex: 0xdba681,
    hairHex: 0x352e34,
    templeStreakHex: 0x9ca3af,
    pantsHex: 0xf8fafc,
    sleeveHex: 0x6b21a8,
    shoeHex: 0x2c2422,
    cheekHex: 0xd27f7f,
    aoDaiHemHex: 0xe9d5ff,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.99,
    headScale: 0.96,
    eyeScale: 0.9,
    hairStyle: "pearl_bun",
    glasses: "wire",
    prop: "none",
  },
  vn_female_senior_68y: {
    stage: "vn_female_senior_68y",
    skinHex: 0xd29c77,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    pantsHex: 0x1f2937,
    sleeveHex: 0xf5efe2,
    shoeHex: 0x5c3317,
    cheekHex: 0xc87b78,
    aoDaiHemHex: 0x92400e,
    bodyScaleY: 0.95,
    bodyScaleXZ: 0.99,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "salt_pepper_bun",
    glasses: "round_gold",
    prop: "none",
  },
  vn_female_elder_83y: {
    stage: "vn_female_elder_83y",
    skinHex: 0xcb9470,
    hairHex: 0xf1f5f9,
    pantsHex: 0x1e293b,
    sleeveHex: 0x6d3b2b,
    shoeHex: 0x5c3317,
    cheekHex: 0xc07672,
    aoDaiHemHex: 0xf59e0b,
    khanVanHex: 0x3b1e16,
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
 * Builds articulated procedural Vietnamese female characters across all 8 life stages
 * from an 8-month-old baby (`vn_female_baby_8m`) to an 83-year-old grandmother (*Bà nội*)
 * in a brown silk *áo dài* & *khăn vấn* velvet headband holding a rosewood walking cane (`vn_female_elder_83y`),
 * including iconic white schoolgirl *áo dài* (14y) and lotus-rose *áo dài* with conical *Nón Lá* hat (22y).
 */
export function buildChibiVietnameseFemaleLifeDoll(
  stage: VietnameseFemaleLifeStageId,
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
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.7, metalness: 0.06 })
  );
  const pantsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.pantsHex, roughness: 0.74, metalness: 0.05 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.44, metalness: 0.14 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.86,
      transparent: true,
      opacity: stage === "vn_female_baby_8m" ? 0.56 : 0.34,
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

  // Flowing Quan Lua wide silk trousers base
  const trousers = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.235, 0.315, 0.27, 22)),
    pantsMat
  );
  trousers.position.y = 0.13;
  bodyPivot.add(trousers);

  if (cfg.aoDaiHemHex !== undefined) {
    addAoDaiPanels(bodyPivot, t, sleeveMat, cfg.aoDaiHemHex);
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
    stage === "vn_female_baby_8m" ? skinMat : sleeveMat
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "vn_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "vn_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.92, 0.52, 1.28);
    shoe.position.set(0, stage === "vn_female_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "vn_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);

    if (stage === "vn_female_young_22y" || stage === "vn_female_adult_38y" || stage === "vn_female_mid_54y") {
      const bangle = new THREE.Mesh(
        t.trackGeo(new THREE.TorusGeometry(0.068, 0.011, 6, 14)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 }))
      );
      bangle.rotation.x = Math.PI / 2;
      bangle.position.y = -0.255;
      pivot.add(bangle);
    }

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "vn_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "lotus_lantern") {
    // Glowing miniature Vietnamese lotus lantern (den hoa dang)
    const petalMat = t.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf472b6,
        emissive: 0xdb2777,
        emissiveIntensity: 0.24,
        roughness: 0.5,
      })
    );
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.036, 0.095, 6)), petalMat);
      petal.position.set(Math.cos(a) * 0.044, -0.02, 0.06 + Math.sin(a) * 0.044);
      petal.rotation.z = -Math.cos(a) * 0.45;
      petal.rotation.x = Math.sin(a) * 0.45;
      hammerPivot.add(petal);
    }
    const core = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.03, 10, 10)),
      t.trackMat(
        new THREE.MeshBasicMaterial({ color: 0xfef08a })
      )
    );
    core.position.set(0, -0.025, 0.06);
    hammerPivot.add(core);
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
    hammerPivot.add(buildVietnameseWalkingCane(t, 0x5c3317, 0.96, false));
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
    const bowMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.4 }));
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

    if (cfg.hairStyle === "braids_ribbon" || cfg.hairStyle === "long_nonla") {
      const len = cfg.hairStyle === "long_nonla" ? 0.56 : 0.36;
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
      const ribMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.42 }));
      for (const s of [-1, 1] as const) {
        const rib = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.06, 0.18, 0.03)), ribMat);
        rib.position.set(s * 0.36, 0.16, 0.02);
        rib.rotation.z = s * 0.18;
        headPivot.add(rib);
      }
    }

    if (cfg.hairStyle === "ponytail") {
      const tail = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.085, 0.34, 6, 12)), hairMat);
      tail.position.set(0, 0.48, -0.44);
      tail.rotation.x = 0.35;
      headPivot.add(tail);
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

  // Iconic woven bamboo conical hat (Non La) for 22yo young woman
  if (cfg.hasNonLa) {
    const nonLa = buildNonLaHat(t);
    nonLa.position.set(0, 0.74, -0.01);
    nonLa.rotation.x = -0.08;
    headPivot.add(nonLa);
  }

  // Traditional velvet/silk halo headband (Khan Van) for 38yo woman & 83yo Ba Noi
  if (cfg.khanVanHex !== undefined) {
    const bandMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: cfg.khanVanHex, roughness: 0.58, metalness: 0.08 })
    );
    const halo = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.37, 0.048, 10, 26)), bandMat);
    halo.rotation.x = Math.PI / 2 - 0.18;
    halo.position.set(0, 0.57, 0.0);
    headPivot.add(halo);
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

  if (stage === "vn_female_senior_68y" || stage === "vn_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x7c503a,
        transparent: true,
        opacity: stage === "vn_female_elder_83y" ? 0.42 : 0.24,
      })
    );
    const lines = stage === "vn_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.5 + i * 0.03, 0.374);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "vn_female_senior_68y" || stage === "vn_female_elder_83y";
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
    const breathFreq = stage === "vn_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
    const breathAmp = isElder ? 0.017 : 0.013;
    const breath = Math.sin(timeSec * breathFreq);
    bodyPivot.scale.set(
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.6),
      cfg.bodyScaleY * (1 + breath * breathAmp),
      cfg.bodyScaleXZ * (1 + breath * breathAmp * 0.6)
    );

    headPivot.rotation.z += Math.sin(timeSec * 0.86 + 0.5) * 0.018;

    if (cfg.prop === "cane") {
      const stride = pose.leftLegX;
      bodyPivot.rotation.x += 0.05;
      hammerPivot.rotation.x = Math.max(
        -0.28,
        Math.min(0.24, -pose.rightArmX * 0.34 + stride * 0.15 + Math.sin(timeSec * 2.0) * 0.03)
      );
      hammerPivot.rotation.z = Math.sin(timeSec * 1.25) * 0.028;
    } else if (cfg.prop === "lotus_lantern") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.0) * 0.16;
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
