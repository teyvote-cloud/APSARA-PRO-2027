import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type AmericanMaleLifeStageId =
  | "us_male_baby_8m"
  | "us_male_boy_5y"
  | "us_male_teen_14y"
  | "us_male_young_23y"
  | "us_male_adult_38y"
  | "us_male_mid_54y"
  | "us_male_senior_69y"
  | "us_male_elder_83y";

export type AmericanFemaleLifeStageId =
  | "us_female_baby_8m"
  | "us_female_girl_5y"
  | "us_female_teen_14y"
  | "us_female_young_22y"
  | "us_female_adult_38y"
  | "us_female_mid_54y"
  | "us_female_senior_68y"
  | "us_female_elder_83y";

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

function drawStarEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  fillHex = "#facc15"
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fillHex;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : outerR * 0.44;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAmericanaPlaid(
  ctx: CanvasRenderingContext2D,
  baseHex: string,
  stripeA: string,
  stripeB: string,
  accentHex: string
): void {
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = stripeA;
  for (let i = 0; i < 256; i += 48) {
    ctx.fillRect(i, 0, 18, 256);
    ctx.fillRect(0, i, 256, 18);
  }
  ctx.fillStyle = stripeB;
  for (let i = 26; i < 256; i += 48) {
    ctx.fillRect(i, 0, 8, 256);
    ctx.fillRect(0, i, 256, 8);
  }
  ctx.fillStyle = accentHex;
  for (let i = 10; i < 256; i += 48) {
    ctx.fillRect(i, 0, 2, 256);
    ctx.fillRect(0, i, 256, 2);
  }
}

function drawVarsityStripes(
  ctx: CanvasRenderingContext2D,
  y: number,
  colorA = "#b91c1c",
  colorB = "#f8fafc"
): void {
  ctx.fillStyle = colorB;
  ctx.fillRect(0, y, 256, 20);
  ctx.fillStyle = colorA;
  ctx.fillRect(0, y + 4, 256, 12);
}

function drawPatchworkQuiltBorder(
  ctx: CanvasRenderingContext2D,
  y: number,
  height = 28
): void {
  const colors = ["#991b1b", "#1e3a8a", "#f8fafc", "#ca8a04"];
  const step = 24;
  for (let x = 0, idx = 0; x < 256; x += step, idx += 1) {
    ctx.fillStyle = colors[idx % colors.length];
    ctx.beginPath();
    ctx.moveTo(x, y + height * 0.5);
    ctx.lineTo(x + step * 0.5, y);
    ctx.lineTo(x + step, y + height * 0.5);
    ctx.lineTo(x + step * 0.5, y + height);
    ctx.closePath();
    ctx.fill();
    drawStarEmblem(ctx, x + step * 0.5, y + height * 0.5, 4, "#fef9c3");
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
  stage: AmericanMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "us_male_baby_8m") {
      // Soft blue denim overalls baby romper over cream tee with star bib
      ctx.fillStyle = "#4b79a1";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#fef9f0";
      ctx.fillRect(0, 0, 256, 68);
      ctx.fillStyle = "#4b79a1";
      ctx.fillRect(80, 0, 20, 68);
      ctx.fillRect(156, 0, 20, 68);
      ctx.fillStyle = "#3b5f80";
      ctx.beginPath();
      ctx.roundRect(72, 46, 112, 92, 16);
      ctx.fill();
      drawStarEmblem(ctx, 128, 92, 22, "#f8fafc");
      drawVarsityStripes(ctx, 212, "#b91c1c", "#f8fafc");
    } else if (stage === "us_male_boy_5y") {
      // Classic Americana red & navy varsity t-shirt with gold star emblem
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 0, 256, 256);
      drawVarsityStripes(ctx, 174, "#dc2626", "#f8fafc");
      drawStarEmblem(ctx, 128, 102, 34, "#facc15");
      drawStarEmblem(ctx, 128, 102, 18, "#dc2626");
    } else if (stage === "us_male_teen_14y") {
      // High-school navy & crimson varsity letterman jacket
      ctx.fillStyle = "#172554";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(102, 0, 52, 256);
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(72, 74, 24, 28);
      drawStarEmblem(ctx, 84, 88, 9, "#fef08a");
      drawVarsityStripes(ctx, 204, "#b91c1c", "#f8fafc");
      drawCoatButtons(ctx, "#f8fafc", false);
    } else if (stage === "us_male_young_23y") {
      // Heritage Americana red & navy lumberjack flannel plaid shirt
      drawAmericanaPlaid(
        ctx,
        "#7f1d1d",
        "rgba(30,58,138,0.52)",
        "rgba(248,250,252,0.22)",
        "rgba(250,204,21,0.3)"
      );
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(106, 0, 44, 186);
      drawCoatButtons(ctx, "#e2e8f0", false);
    } else if (stage === "us_male_adult_38y") {
      // Classic navy tailored blazer over crisp oxford shirt & red-striped tie
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(164, 0);
      ctx.lineTo(128, 126);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(118, 16, 20, 118);
      drawCoatButtons(ctx, "#d9a441", true);
    } else if (stage === "us_male_mid_54y") {
      // Warm camel-tweed American sport coat over forest vest & gold watch chain
      ctx.fillStyle = "#7c5c3e";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#224034";
      ctx.fillRect(94, 0, 68, 256);
      ctx.fillStyle = "#f5efe6";
      ctx.beginPath();
      ctx.moveTo(106, 0);
      ctx.lineTo(150, 0);
      ctx.lineTo(128, 72);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(128, 178);
      ctx.quadraticCurveTo(158, 198, 184, 172);
      ctx.stroke();
      drawCoatButtons(ctx, "#d9a441", false);
    } else if (stage === "us_male_senior_69y") {
      // Cozy burgundy-navy plaid flannel cardigan over ivory shirt
      drawAmericanaPlaid(
        ctx,
        "#58222a",
        "rgba(24,42,66,0.45)",
        "rgba(235,216,184,0.22)",
        "rgba(217,164,65,0.28)"
      );
      ctx.fillStyle = "#f5efe6";
      ctx.fillRect(100, 0, 56, 256);
      drawCoatButtons(ctx, "#e2b144", false);
    } else {
      // Elder Grandpa Arthur 83y: Heritage navy-charcoal ranch tweed coat, crimson bandana V & brass star pin
      ctx.fillStyle = "#233044";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#991b1b";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 86);
      ctx.closePath();
      ctx.fill();
      drawPatchworkQuiltBorder(ctx, 188, 26);
      drawStarEmblem(ctx, 178, 88, 14, "#facc15");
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
  stage: AmericanFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "us_female_baby_8m") {
      // Blush-ivory star-printed baby romper with red bow trim
      ctx.fillStyle = "#fff1f2";
      ctx.fillRect(0, 0, 256, 256);
      drawVarsityStripes(ctx, 210, "#e11d48", "#f8fafc");
      drawStarEmblem(ctx, 128, 92, 24, "#1d4ed8");
      drawStarEmblem(ctx, 128, 92, 12, "#facc15");
    } else if (stage === "us_female_girl_5y") {
      // Classic denim pinafore over white & crimson polka-dot blouse
      ctx.fillStyle = "#3b6e9c";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#fef9f0";
      ctx.beginPath();
      ctx.moveTo(82, 0);
      ctx.lineTo(174, 0);
      ctx.lineTo(154, 64);
      ctx.lineTo(102, 64);
      ctx.closePath();
      ctx.fill();
      drawStarEmblem(ctx, 128, 126, 22, "#facc15");
      drawVarsityStripes(ctx, 202, "#dc2626", "#f8fafc");
    } else if (stage === "us_female_teen_14y") {
      // Crimson & cream American varsity sweater with crisp collar
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(128, 12, 42, 0, Math.PI);
      ctx.fill();
      drawVarsityStripes(ctx, 198, "#1e3a8a", "#f8fafc");
      drawStarEmblem(ctx, 128, 108, 26, "#f8fafc");
      drawStarEmblem(ctx, 128, 108, 14, "#1e3a8a");
    } else if (stage === "us_female_young_22y") {
      // Sky-blue denim jacket over ivory Americana sundress
      ctx.fillStyle = "#487aa1";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#fffdf7";
      ctx.fillRect(88, 0, 80, 256);
      drawPatchworkQuiltBorder(ctx, 198, 24);
      drawCoatButtons(ctx, "#e2b144", false);
    } else if (stage === "us_female_adult_38y") {
      // Tailored burgundy-navy blazer dress with brass buttons & pearl arc
      ctx.fillStyle = "#1e3a5f";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#991b1b";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 86);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fefce8";
      for (let i = -4; i <= 4; i += 1) {
        const a = Math.PI * 0.5 + i * 0.22;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(a) * 44, 16 + Math.sin(a) * 42, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCoatButtons(ctx, "#e2b144", true);
    } else if (stage === "us_female_mid_54y") {
      // Sage-green floral dress under cream knitted cardigan
      ctx.fillStyle = "#3f6250";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f5efe6";
      ctx.fillRect(0, 0, 72, 256);
      ctx.fillRect(184, 0, 72, 256);
      drawStarEmblem(ctx, 128, 92, 12, "#fef3c7");
      drawStarEmblem(ctx, 128, 164, 12, "#fef3c7");
      drawCoatButtons(ctx, "#b45309", false);
    } else if (stage === "us_female_senior_68y") {
      // Plum cardigan over ivory heirloom patchwork Americana dress
      ctx.fillStyle = "#5c3453";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#fefaf2";
      ctx.fillRect(92, 0, 72, 256);
      drawPatchworkQuiltBorder(ctx, 174, 28);
      drawCoatButtons(ctx, "#fef3c7", false);
    } else {
      // Elder Grandma Eleanor 83y: Navy-cream heirloom quilt-trimmed coat dress & pearl brooch
      ctx.fillStyle = "#26324d";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#fefce8";
      ctx.beginPath();
      ctx.arc(128, 12, 42, 0, Math.PI);
      ctx.fill();
      drawPatchworkQuiltBorder(ctx, 192, 28);
      drawStarEmblem(ctx, 178, 86, 15, "#facc15");
      drawCoatButtons(ctx, "#e2b144", false);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function buildAmericanWalkingCane(
  t: RigTracker,
  woodHex = 0x5c361a,
  scale = 1.0
): THREE.Group {
  // Classic carved American hickory/maple curved-handle walking cane with brass collar, ferrule & rubber tip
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

function addBaseballCap(
  headPivot: THREE.Group,
  t: RigTracker,
  capHex = 0xb91c1c,
  visorHex = 0x1e3a8a
): void {
  const capMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: capHex, roughness: 0.78, metalness: 0.02 })
  );
  const visorMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: visorHex, roughness: 0.76, metalness: 0.02 })
  );
  const dome = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.418, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    capMat
  );
  dome.position.set(0, 0.43, -0.015);
  headPivot.add(dome);

  const visor = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.32, 0.34, 0.036, 18, 1, false, -Math.PI * 0.42, Math.PI * 0.84)),
    visorMat
  );
  visor.position.set(0, 0.5, 0.25);
  visor.rotation.x = 0.08;
  headPivot.add(visor);

  const emblem = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.042, 10, 10)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.72 }))
  );
  emblem.position.set(0, 0.61, 0.365);
  headPivot.add(emblem);
}

function addRancherHat(
  headPivot: THREE.Group,
  t: RigTracker,
  feltHex = 0x5c3e26,
  bandHex = 0x1e293b
): void {
  // Classic American heritage felt rancher/fedora hat with leather band & brass star pin
  const feltMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: feltHex, roughness: 0.84, metalness: 0.02 })
  );
  const bandMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: bandHex, roughness: 0.56, metalness: 0.08 })
  );
  const brim = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.58, 0.58, 0.038, 26)),
    feltMat
  );
  brim.scale.set(1.06, 1.0, 0.94);
  brim.position.set(0, 0.58, 0);
  headPivot.add(brim);

  const crown = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.34, 0.39, 0.25, 22)),
    feltMat
  );
  crown.position.set(0, 0.71, -0.01);
  headPivot.add(crown);

  const band = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.393, 0.396, 0.055, 22)),
    bandMat
  );
  band.position.set(0, 0.615, -0.01);
  headPivot.add(band);

  const starPin = new THREE.Mesh(
    t.trackGeo(new THREE.OctahedronGeometry(0.04, 0)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.9 }))
  );
  starPin.position.set(0, 0.625, 0.39);
  headPivot.add(starPin);
}

function addBaseballProp(hammerPivot: THREE.Group, t: RigTracker): void {
  const ball = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.072, 14, 12)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.45 }))
  );
  ball.position.set(0, 0.04, 0.06);
  const seam = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.072, 0.008, 6, 18)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 }))
  );
  seam.position.copy(ball.position);
  seam.rotation.y = 0.6;
  hammerPivot.add(ball, seam);
}

function addStarWandProp(hammerPivot: THREE.Group, t: RigTracker): void {
  const stick = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.014, 0.012, 0.24, 8)),
    t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.4 }))
  );
  stick.position.set(0, 0.08, 0.05);
  const star = new THREE.Mesh(
    t.trackGeo(new THREE.OctahedronGeometry(0.062, 0)),
    t.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.24,
        roughness: 0.24,
        metalness: 0.72,
      })
    )
  );
  star.position.set(0, 0.21, 0.05);
  hammerPivot.add(stick, star);
}

interface MaleStageConfig {
  stage: AmericanMaleLifeStageId;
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
  headwear: "none" | "cap_red" | "cap_navy" | "rancher_brown";
  glasses: "none" | "wire" | "round_gold";
  facialHair: "none" | "stache" | "stache_beard";
  prop: "none" | "baseball" | "satchel" | "cane";
}

const MALE_CONFIGS: Record<AmericanMaleLifeStageId, MaleStageConfig> = {
  us_male_baby_8m: {
    stage: "us_male_baby_8m",
    skinHex: 0xfbe0ce,
    hairHex: 0xc99652,
    irisHex: "#2f74b5",
    irisEdgeHex: "#82bff2",
    pantsHex: 0x4b79a1,
    sleeveHex: 0xfef9f0,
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
  us_male_boy_5y: {
    stage: "us_male_boy_5y",
    skinHex: 0xf7d6c2,
    hairHex: 0x8f6234,
    irisHex: "#2b6cb0",
    irisEdgeHex: "#63b3ed",
    pantsHex: 0x3b6e9c,
    sleeveHex: 0xdc2626,
    shoeHex: 0x1e3a8a,
    cheekHex: 0xf294a0,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.04,
    hairStyle: "boy_crop",
    headwear: "cap_red",
    glasses: "none",
    facialHair: "none",
    prop: "baseball",
  },
  us_male_teen_14y: {
    stage: "us_male_teen_14y",
    skinHex: 0xf3cfb9,
    hairHex: 0x5c3e26,
    irisHex: "#3b6e78",
    irisEdgeHex: "#71aeb8",
    pantsHex: 0x1e3a5f,
    sleeveHex: 0xf8fafc,
    shoeHex: 0xb91c1c,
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
  us_male_young_23y: {
    stage: "us_male_young_23y",
    skinHex: 0xf0cab2,
    hairHex: 0x4b321e,
    irisHex: "#3b5998",
    irisEdgeHex: "#7899d4",
    pantsHex: 0x2c4a6e,
    sleeveHex: 0x7f1d1d,
    shoeHex: 0x4a2a14,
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
  us_male_adult_38y: {
    stage: "us_male_adult_38y",
    skinHex: 0xedc6ad,
    hairHex: 0x3b2c22,
    irisHex: "#446278",
    irisEdgeHex: "#7695ab",
    pantsHex: 0x9c8b75,
    sleeveHex: 0x1e293b,
    shoeHex: 0x2c1a0e,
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
  us_male_mid_54y: {
    stage: "us_male_mid_54y",
    skinHex: 0xe7bda4,
    hairHex: 0x524f54,
    templeStreakHex: 0x9ca3af,
    irisHex: "#4d6473",
    irisEdgeHex: "#8298a8",
    pantsHex: 0x333c36,
    sleeveHex: 0x7c5c3e,
    shoeHex: 0x3b2110,
    cheekHex: 0xd88288,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    headwear: "none",
    glasses: "wire",
    facialHair: "stache",
    prop: "none",
  },
  us_male_senior_69y: {
    stage: "us_male_senior_69y",
    skinHex: 0xe1b59c,
    hairHex: 0x94a3b8,
    templeStreakHex: 0xd1d5db,
    irisHex: "#4c6a80",
    irisEdgeHex: "#8da6b8",
    pantsHex: 0x334155,
    sleeveHex: 0x58222a,
    shoeHex: 0x3b2110,
    cheekHex: 0xd27f84,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_silver",
    headwear: "cap_navy",
    glasses: "round_gold",
    facialHair: "stache",
    prop: "none",
  },
  us_male_elder_83y: {
    stage: "us_male_elder_83y",
    skinHex: 0xdbae94,
    hairHex: 0xf1f5f9,
    irisHex: "#557185",
    irisEdgeHex: "#9ab0c0",
    pantsHex: 0x2a3140,
    sleeveHex: 0x233044,
    scarfHex: 0x991b1b,
    shoeHex: 0x2c1608,
    cheekHex: 0xcc7b80,
    bodyScaleY: 0.93,
    bodyScaleXZ: 0.99,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_white",
    headwear: "rancher_brown",
    glasses: "round_gold",
    facialHair: "stache_beard",
    prop: "cane",
  },
};

export function buildChibiAmericanMaleLifeDoll(
  stage: AmericanMaleLifeStageId,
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
      opacity: stage === "us_male_baby_8m" ? 0.56 : 0.34,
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
    stage === "us_male_baby_8m" ? skinMat : sleeveMat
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
      t.trackGeo(new THREE.ConeGeometry(0.072, 0.22, 4)),
      scarfMat
    );
    scarfTail.rotation.x = Math.PI;
    scarfTail.position.set(0, 0.56, 0.24);
    bodyPivot.add(scarfTail);
  }

  if (cfg.prop === "satchel") {
    const packMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.62, metalness: 0.06 })
    );
    for (const s of [-1, 1] as const) {
      const strap = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.048, 0.42, 0.036)), packMat);
      strap.position.set(s * 0.17, 0.5, 0.21);
      bodyPivot.add(strap);
    }
    const pack = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.32, 0.28, 0.14)), packMat);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "us_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "us_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.34);
    shoe.position.set(0, stage === "us_male_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "us_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "us_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "baseball") {
    addBaseballProp(hammerPivot, t);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildAmericanWalkingCane(t, 0x5c361a, 1.0));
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

  if (cfg.headwear === "cap_red") {
    addBaseballCap(headPivot, t, 0xb91c1c, 0x1e3a8a);
  } else if (cfg.headwear === "cap_navy") {
    addBaseballCap(headPivot, t, 0x1e3a5f, 0x1e293b);
  } else if (cfg.headwear === "rancher_brown") {
    addRancherHat(headPivot, t, 0x5c3e26, 0x1e293b);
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
      const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.125, 0.24, 12)), hairMat);
      beard.rotation.x = Math.PI;
      beard.position.set(0, 0.048, 0.355);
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

  if (stage === "us_male_senior_69y" || stage === "us_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8b6254,
        transparent: true,
        opacity: stage === "us_male_elder_83y" ? 0.4 : 0.22,
      })
    );
    const lines = stage === "us_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.495 + i * 0.028, 0.378);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "us_male_senior_69y" || stage === "us_male_elder_83y";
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
    const breathFreq = stage === "us_male_baby_8m" ? 3.2 : isElder ? 1.55 : 2.15;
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
    } else if (cfg.prop === "baseball") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.4) * 0.2;
      hammerPivot.rotation.x = Math.cos(timeSec * 2.5) * 0.12;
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
  stage: AmericanFemaleLifeStageId;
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
    | "pigtails_star"
    | "school_bob"
    | "long_rancher"
    | "chignon_pearl"
    | "bun_silver"
    | "senior_curls"
    | "elder_bonnet_curls";
  glasses: "none" | "wire" | "round_gold";
  prop: "none" | "star_wand" | "notebook" | "cane";
}

const FEMALE_CONFIGS: Record<AmericanFemaleLifeStageId, FemaleStageConfig> = {
  us_female_baby_8m: {
    stage: "us_female_baby_8m",
    skinHex: 0xfde2d2,
    hairHex: 0xd9b05c,
    irisHex: "#2f74b5",
    irisEdgeHex: "#82bff2",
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
  us_female_girl_5y: {
    stage: "us_female_girl_5y",
    skinHex: 0xf9dac6,
    hairHex: 0xb07c3e,
    irisHex: "#2d6a9f",
    irisEdgeHex: "#69a8db",
    skirtHex: 0x3b6e9c,
    sleeveHex: 0xfef9f0,
    shoeHex: 0xb91c1c,
    cheekHex: 0xf492a0,
    isLongDress: false,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.05,
    hairStyle: "pigtails_star",
    glasses: "none",
    prop: "star_wand",
  },
  us_female_teen_14y: {
    stage: "us_female_teen_14y",
    skinHex: 0xf5d2bd,
    hairHex: 0x6b4628,
    irisHex: "#3f6a8a",
    irisEdgeHex: "#7aa7c7",
    skirtHex: 0x1e3a5f,
    sleeveHex: 0x991b1b,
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
  us_female_young_22y: {
    stage: "us_female_young_22y",
    skinHex: 0xf3ceb8,
    hairHex: 0x9e6f3b,
    irisHex: "#2b6cb0",
    irisEdgeHex: "#63b3ed",
    skirtHex: 0xfffdf7,
    sleeveHex: 0x487aa1,
    shoeHex: 0x5c341a,
    cheekHex: 0xe68b96,
    isLongDress: true,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.96,
    hairStyle: "long_rancher",
    glasses: "none",
    prop: "none",
  },
  us_female_adult_38y: {
    stage: "us_female_adult_38y",
    skinHex: 0xeec7b0,
    hairHex: 0x523620,
    irisHex: "#3b6e68",
    irisEdgeHex: "#6fa8a1",
    skirtHex: 0x1e3a5f,
    sleeveHex: 0x1e3a5f,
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
  us_female_mid_54y: {
    stage: "us_female_mid_54y",
    skinHex: 0xe8bfa7,
    hairHex: 0x62575e,
    templeStreakHex: 0xcbd5e1,
    irisHex: "#48657d",
    irisEdgeHex: "#87a3b8",
    skirtHex: 0x3f6250,
    sleeveHex: 0xf5efe6,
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
  us_female_senior_68y: {
    stage: "us_female_senior_68y",
    skinHex: 0xe2b79e,
    hairHex: 0xa3b1bf,
    templeStreakHex: 0xdce3eb,
    irisHex: "#4c6a80",
    irisEdgeHex: "#8da6b8",
    skirtHex: 0x5c3453,
    sleeveHex: 0x5c3453,
    shoeHex: 0x2c221d,
    cheekHex: 0xd27e86,
    isLongDress: true,
    bodyScaleY: 0.95,
    bodyScaleXZ: 1.01,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_curls",
    glasses: "round_gold",
    prop: "none",
  },
  us_female_elder_83y: {
    stage: "us_female_elder_83y",
    skinHex: 0xdcb096,
    hairHex: 0xf1f5f9,
    irisHex: "#557185",
    irisEdgeHex: "#9ab0c0",
    skirtHex: 0x1f2a42,
    sleeveHex: 0x26324d,
    shoeHex: 0x271e1a,
    cheekHex: 0xcc7b82,
    isLongDress: true,
    bodyScaleY: 0.91,
    bodyScaleXZ: 0.98,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_bonnet_curls",
    glasses: "round_gold",
    prop: "cane",
  },
};

export function buildChibiAmericanFemaleLifeDoll(
  stage: AmericanFemaleLifeStageId,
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
      opacity: stage === "us_female_baby_8m" ? 0.56 : 0.36,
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
    stage === "us_female_baby_8m"
      ? skinMat
      : t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.72 }))
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.685;
  bodyPivot.add(collar);

  if (stage === "us_female_elder_83y") {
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
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "us_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      stage === "us_female_baby_8m" || stage === "us_female_girl_5y" ? skinMat : skirtMat
    );
    leg.position.y = stage === "us_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.52, 1.32);
    shoe.position.set(0, stage === "us_female_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "us_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "us_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "star_wand") {
    addStarWandProp(hammerPivot, t);
  } else if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.14, 0.18, 0.036)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.56 }))
    );
    book.position.set(0, 0.0, 0.05);
    const band = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.025, 0.182, 0.038)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.6 }))
    );
    band.position.set(-0.042, 0.0, 0.05);
    hammerPivot.add(book, band);
  } else if (cfg.prop === "cane") {
    hammerPivot.add(buildAmericanWalkingCane(t, 0x6b3f20, 0.98));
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
  } else if (cfg.hairStyle === "pigtails_star") {
    const ribbonMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }));
    for (const s of [-1, 1] as const) {
      const tail = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.058, 0.2, 6, 10)), hairMat);
      tail.position.set(s * 0.4, 0.26, -0.04);
      tail.rotation.z = s * -0.25;
      headPivot.add(tail);
      const rib = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.046, 8, 8)), ribbonMat);
      rib.position.set(s * 0.39, 0.37, 0.0);
      headPivot.add(rib);
    }
  } else if (cfg.hairStyle === "school_bob") {
    for (const s of [-1, 1] as const) {
      const bob = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.082, 0.18, 6, 10)), hairMat);
      bob.position.set(s * 0.37, 0.24, -0.02);
      headPivot.add(bob);
    }
    const bow = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.066, 10, 10)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }))
    );
    bow.position.set(0, 0.68, -0.14);
    headPivot.add(bow);
  } else if (cfg.hairStyle === "long_rancher") {
    const backHair = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.68, 0.54, 0.18)),
      hairMat
    );
    backHair.position.set(0, 0.12, -0.32);
    headPivot.add(backHair);
    addRancherHat(headPivot, t, 0xc29e74, 0x991b1b);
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
  } else if (cfg.hairStyle === "senior_curls" || cfg.hairStyle === "elder_bonnet_curls") {
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 3; i += 1) {
        const curl = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.088, 10, 10)), hairMat);
        curl.position.set(s * 0.36, 0.36 - i * 0.11, -0.06 - i * 0.04);
        headPivot.add(curl);
      }
    }
    const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.17, 14, 12)), hairMat);
    bun.position.set(0, 0.4, -0.39);
    headPivot.add(bun);
    if (cfg.hairStyle === "elder_bonnet_curls") {
      // Soft cream heirloom sun hat with crimson ribbon
      addRancherHat(headPivot, t, 0xf3e8d2, 0x991b1b);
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

  if (stage === "us_female_senior_68y" || stage === "us_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8b6254,
        transparent: true,
        opacity: stage === "us_female_elder_83y" ? 0.38 : 0.2,
      })
    );
    const lines = stage === "us_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.49 + i * 0.028, 0.376);
      headPivot.add(crease);
    }
  }

  const isElder = stage === "us_female_senior_68y" || stage === "us_female_elder_83y";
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
    const breathFreq = stage === "us_female_baby_8m" ? 3.2 : isElder ? 1.55 : 2.1;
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
    } else if (cfg.prop === "star_wand") {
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
