import * as THREE from "three";
import {
  buildFloatingCloud,
  buildSoaringBird,
  type AnimatedStageRegistries,
} from "./buildStory3DKhmerProps";

export interface StagePropHelpers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex?: <T extends THREE.Texture>(t: T) => T;
  reg: AnimatedStageRegistries;
}

export interface ChineseMarketStageController {
  update: (timeSec: number) => void;
}

interface AnimatedVillager {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg?: THREE.Group;
  rightLeg?: THREE.Group;
  role:
    | "barista"
    | "chef"
    | "vendor_left"
    | "vendor_right"
    | "cafe_guest"
    | "rice_guest"
    | "stroller";
  phase: number;
  baseY: number;
  baseYaw: number;
  // Stroller path parameters
  minX?: number;
  maxX?: number;
  laneZ?: number;
  speed?: number;
}

interface SwayingTasselLantern {
  pivot: THREE.Group;
  phase: number;
  amp: number;
}

interface FlutterBanner {
  mesh: THREE.Mesh;
  baseRotZ: number;
  baseRotX: number;
  phase: number;
}

interface SteamPlume {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  baseX: number;
  baseY: number;
  baseZ: number;
  rise: number;
  driftX: number;
  speed: number;
  phase: number;
  baseOpacity: number;
  baseScale: number;
}

interface GlowPool {
  mat: THREE.MeshBasicMaterial;
  baseOpacity: number;
  phase: number;
}

interface SwayBranch {
  pivot: THREE.Group;
  phase: number;
  amp: number;
}

function createCobblestoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#48423d";
    ctx.fillRect(0, 0, 512, 512);

    const rows = 8;
    const cols = 6;
    const rh = 512 / rows;
    const cw = 512 / cols;
    const tones = ["#6d655e", "#635b54", "#766d65", "#5c554f", "#70665d"];

    for (let r = 0; r < rows; r += 1) {
      const offset = r % 2 === 0 ? 0 : cw * 0.5;
      for (let c = -1; c <= cols; c += 1) {
        const x = c * cw + offset + 3;
        const y = r * rh + 3;
        const w = cw - 6;
        const h = rh - 6;
        const tone = tones[(r * 7 + c * 3 + 20) % tones.length];
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 8);
        ctx.fill();

        // Warm subtle top bevel sheen
        ctx.fillStyle = "rgba(255, 238, 210, 0.08)";
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, w - 4, h * 0.36, 5);
        ctx.fill();

        // Soft recessed bottom shadow
        ctx.fillStyle = "rgba(20, 14, 10, 0.16)";
        ctx.fillRect(x + 4, y + h - 5, w - 8, 4);
      }
    }

    // Subtle stone grain speckles
    for (let i = 0; i < 420; i += 1) {
      const gx = (i * 97 + 13) % 512;
      const gy = (i * 61 + 29) % 512;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,245,225,0.06)" : "rgba(0,0,0,0.09)";
      ctx.fillRect(gx, gy, 3 + (i % 4), 2 + (i % 3));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  return tex;
}

function createRoofTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#262b33";
    ctx.fillRect(0, 0, 256, 256);
    const cols = 8;
    const rows = 8;
    const cw = 256 / cols;
    const rh = 256 / rows;
    for (let c = 0; c < cols; c += 1) {
      const grad = ctx.createLinearGradient(c * cw, 0, (c + 1) * cw, 0);
      grad.addColorStop(0, "#1d2229");
      grad.addColorStop(0.45, "#3d4654");
      grad.addColorStop(0.7, "#2c3440");
      grad.addColorStop(1, "#181c22");
      ctx.fillStyle = grad;
      ctx.fillRect(c * cw, 0, cw, 256);
    }
    ctx.strokeStyle = "rgba(10, 12, 16, 0.52)";
    ctx.lineWidth = 3;
    for (let r = 0; r <= rows; r += 1) {
      ctx.beginPath();
      ctx.moveTo(0, r * rh);
      ctx.lineTo(256, r * rh);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createAwningTexture(stripeA: string, stripeB: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const count = 8;
    const sw = 256 / count;
    for (let i = 0; i < count; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? stripeA : stripeB;
      ctx.fillRect(i * sw, 0, sw + 1, 128);
    }
    // Subtle woven fabric shading
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, "rgba(0,0,0,0.22)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.06)");
    grad.addColorStop(1, "rgba(0,0,0,0.26)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLatticeWindowTexture(glowHex = "#ffdd96"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 20, 128, 128, 175);
    grad.addColorStop(0, "#fff4d2");
    grad.addColorStop(0.55, glowHex);
    grad.addColorStop(1, "#c47d3b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = "#4d2817";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 242, 242);

    ctx.lineWidth = 8;
    for (let i = 1; i < 4; i += 1) {
      const p = i * 64;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(256, p);
      ctx.stroke();
    }
    // Traditional inner diamond lattice accent
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(128, 64);
    ctx.lineTo(192, 128);
    ctx.lineTo(128, 192);
    ctx.lineTo(64, 128);
    ctx.closePath();
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShopSignTexture(opts: {
  bgHex: string;
  borderHex: string;
  titleText: string;
  subText: string;
  textColor: string;
  icon: "coffee" | "rice" | "market" | "house";
}): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = opts.bgHex;
    ctx.fillRect(0, 0, 512, 176);

    ctx.strokeStyle = opts.borderHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 156);
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, 468, 132);

    // Corner decorative squares
    ctx.fillStyle = opts.borderHex;
    for (const [cx, cy] of [
      [18, 18],
      [482, 18],
      [18, 146],
      [482, 146],
    ]) {
      ctx.fillRect(cx, cy, 12, 12);
    }

    // Crisp icon emblem on left side
    ctx.save();
    ctx.translate(78, 88);
    ctx.fillStyle = opts.borderHex;
    ctx.strokeStyle = opts.borderHex;
    ctx.lineWidth = 5;
    if (opts.icon === "coffee") {
      // Coffee cup + saucer + steam curls
      ctx.fillRect(-24, 16, 48, 7);
      ctx.beginPath();
      ctx.roundRect(-20, -14, 34, 30, [2, 2, 10, 10]);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(16, -2, 9, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      for (const sx of [-10, 2]) {
        ctx.beginPath();
        ctx.moveTo(sx, -22);
        ctx.quadraticCurveTo(sx - 6, -32, sx + 2, -40);
        ctx.stroke();
      }
    } else if (opts.icon === "rice") {
      // Rice bowl + chopsticks + steam
      ctx.beginPath();
      ctx.arc(0, 4, 24, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-14, 28, 28, 6);
      ctx.beginPath();
      ctx.arc(0, 2, 19, Math.PI, 0);
      ctx.fillStyle = "#fff8eb";
      ctx.fill();
      ctx.strokeStyle = opts.borderHex;
      ctx.beginPath();
      ctx.moveTo(8, -14);
      ctx.lineTo(28, -32);
      ctx.moveTo(14, -8);
      ctx.lineTo(32, -22);
      ctx.stroke();
    } else if (opts.icon === "market") {
      // Market awning + lantern silhouette
      ctx.beginPath();
      ctx.moveTo(-26, -6);
      ctx.lineTo(-18, -24);
      ctx.lineTo(18, -24);
      ctx.lineTo(26, -6);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-20, -2, 40, 24);
      ctx.fillStyle = opts.bgHex;
      ctx.fillRect(-8, 4, 16, 18);
    } else {
      // Traditional lantern crest
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-10, -28, 20, 6);
      ctx.fillRect(-10, 22, 20, 6);
    }
    ctx.restore();

    ctx.fillStyle = opts.textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 46px 'Noto Sans Khmer', 'Hanuman', 'Segoe UI', sans-serif";
    ctx.fillText(opts.titleText, 290, 74);

    ctx.fillStyle = opts.borderHex;
    ctx.font = "bold 28px 'PingFang SC', 'Noto Sans SC', sans-serif";
    ctx.fillText(opts.subText, 290, 124);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVerticalFlagTexture(bgHex: string, goldHex: string, chars: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 320);
    ctx.strokeStyle = goldHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 112, 304);
    ctx.fillStyle = goldHex;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 62px 'PingFang SC', 'Noto Sans SC', serif";
    const list = chars.split("");
    list.forEach((ch, idx) => {
      ctx.fillText(ch, 64, 78 + idx * 82);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftGlowTexture(innerHex: string, outerRgba: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, innerHex);
    g.addColorStop(0.5, outerRgba);
    g.addColorStop(1, "rgba(255, 190, 90, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSteamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
    g.addColorStop(0, "rgba(255, 250, 240, 0.78)");
    g.addColorStop(0.55, "rgba(255, 244, 224, 0.34)");
    g.addColorStop(1, "rgba(255, 244, 224, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildChineseRoof(
  h: StagePropHelpers,
  width: number,
  depth: number,
  height: number,
  tileMat: THREE.Material,
  ridgeMat: THREE.Material,
  trimMat: THREE.Material,
  goldMat: THREE.Material
): THREE.Group {
  const { trackGeo } = h;
  const roof = new THREE.Group();

  // Gently flared lower eave slab for authentic upturned Chinese silhouette
  const lowerEave = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width + 0.72, 0.14, depth + 0.68)),
    trimMat
  );
  lowerEave.position.y = 0.07;
  lowerEave.castShadow = true;
  roof.add(lowerEave);

  // Curved main sloped roof built with ExtrudeGeometry profile along X
  const shape = new THREE.Shape();
  const halfD = depth * 0.5 + 0.38;
  shape.moveTo(-halfD, 0.08);
  shape.quadraticCurveTo(-halfD * 0.45, height * 0.25, 0, height);
  shape.quadraticCurveTo(halfD * 0.45, height * 0.25, halfD, 0.08);
  shape.lineTo(halfD * 0.88, 0.0);
  shape.lineTo(-halfD * 0.88, 0.0);
  shape.closePath();

  const roofGeo = trackGeo(
    new THREE.ExtrudeGeometry(shape, {
      depth: width + 0.54,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
    })
  );
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-(width + 0.54) * 0.5, 0, 0);
  const body = new THREE.Mesh(roofGeo, tileMat);
  body.castShadow = true;
  body.receiveShadow = true;
  roof.add(body);

  // Main ridge beam & upturned golden finials
  const ridge = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width + 0.68, 0.14, 0.18)),
    ridgeMat
  );
  ridge.position.y = height + 0.06;
  roof.add(ridge);

  for (const sx of [-1, 1]) {
    const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.085, 0.36, 6)), goldMat);
    finial.position.set(sx * (width * 0.5 + 0.34), height + 0.18, 0);
    finial.rotation.z = sx < 0 ? 0.5 : -0.5;
    roof.add(finial);
  }

  // Upturned flying corner eaves (4 corners)
  const hornGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.48, 5));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const horn = new THREE.Mesh(hornGeo, ridgeMat);
      horn.position.set(sx * (width * 0.5 + 0.36), 0.18, sz * (depth * 0.5 + 0.34));
      horn.rotation.z = sx < 0 ? 0.92 : -0.92;
      horn.rotation.x = sz < 0 ? -0.45 : 0.45;
      roof.add(horn);
    }
  }

  return roof;
}

/**
 * Builds the complete animated, full-screen Chinese Village Market Street stage:
 * - Traditional curved-roof Chinese house (center-back) + distant pagoda tower
 * - Cozy coffee shop ("ហាងកាហ្វេ · 咖啡") with espresso bar, outdoor seating & rising coffee steam
 * - Bustling rice & noodle shop ("ហាងលក់បាយ · 饭馆") with steamers, stools & rising cooking steam
 * - Colorful outdoor market stalls ("ផ្សារលក់ដូរ") stocked with produce baskets
 * - Swaying overhead red silk lantern garlands, fluttering shop banners, birds, clouds & blossom branches
 * - Lively animated shopkeepers, barista, chef, diners & strolling villagers with expressive gestures
 */
export function buildChineseMarketStage(
  parent: THREE.Group,
  h: StagePropHelpers
): ChineseMarketStageController {
  const { trackGeo, trackMat, reg } = h;
  const trackTex = h.trackTex ?? ((t) => t);

  const villagers: AnimatedVillager[] = [];
  const lanterns: SwayingTasselLantern[] = [];
  const banners: FlutterBanner[] = [];
  const steamPlumes: SteamPlume[] = [];
  const glowPools: GlowPool[] = [];
  const branches: SwayBranch[] = [];
  const dustMotes: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
  }> = [];

  // Procedural PBR textures
  const cobbleTex = trackTex(createCobblestoneTexture());
  const roofTileTex = trackTex(createRoofTileTexture());
  const coffeeAwningTex = trackTex(createAwningTexture("#991b1b", "#fef3c7"));
  const riceAwningTex = trackTex(createAwningTexture("#b45309", "#fffbeb"));
  const stallTealTex = trackTex(createAwningTexture("#0f766e", "#f0fdfa"));
  const stallGoldTex = trackTex(createAwningTexture("#c2410c", "#ffedd5"));
  const stallRedTex = trackTex(createAwningTexture("#be123c", "#ffe4e6"));
  const stallBlueTex = trackTex(createAwningTexture("#1d4ed8", "#eff6ff"));
  const windowWarmTex = trackTex(createLatticeWindowTexture("#ffd479"));
  const windowAmberTex = trackTex(createLatticeWindowTexture("#fbbf24"));
  const coffeeSignTex = trackTex(
    createShopSignTexture({
      bgHex: "#3b1d12",
      borderHex: "#fbbf24",
      titleText: "ហាងកាហ្វេ",
      subText: "咖啡馆",
      textColor: "#fef3c7",
      icon: "coffee",
    })
  );
  const riceSignTex = trackTex(
    createShopSignTexture({
      bgHex: "#7f1d1d",
      borderHex: "#fde047",
      titleText: "ហាងលក់បាយ",
      subText: "香米饭馆",
      textColor: "#fef9c3",
      icon: "rice",
    })
  );
  const marketSignTex = trackTex(
    createShopSignTexture({
      bgHex: "#134e4a",
      borderHex: "#fcd34d",
      titleText: "ផ្សារលក់ដូរ",
      subText: "老街集市",
      textColor: "#fefce8",
      icon: "market",
    })
  );
  const houseSignTex = trackTex(
    createShopSignTexture({
      bgHex: "#450a0a",
      borderHex: "#f59e0b",
      titleText: "ផ្ទះបែបចិន",
      subText: "吉祥人家",
      textColor: "#fef3c7",
      icon: "house",
    })
  );
  const flagCoffeeTex = trackTex(createVerticalFlagTexture("#7c2d12", "#fde68a", "咖啡"));
  const flagRiceTex = trackTex(createVerticalFlagTexture("#991b1b", "#fde047", "饭馆"));
  const flagMarketTex = trackTex(createVerticalFlagTexture("#0f766e", "#fef08a", "集市"));
  const flagTeaTex = trackTex(createVerticalFlagTexture("#9a3412", "#fde68a", "茶香"));
  const glowTex = trackTex(createSoftGlowTexture("rgba(255, 224, 130, 0.72)", "rgba(255, 168, 66, 0.25)"));
  const steamTex = trackTex(createSteamTexture());

  // Shared materials (varied roughness/metalness for crisp PBR reads)
  const plasterMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xefe3ce, roughness: 0.9, metalness: 0.02 }));
  const plasterWarmMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6d3b3, roughness: 0.88, metalness: 0.02 }));
  const stoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b645c, roughness: 0.94, metalness: 0.04 }));
  const curbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c746a, roughness: 0.86, metalness: 0.05 }));
  const darkWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b2c1d, roughness: 0.82, metalness: 0.04 }));
  const vermilionMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa61e1e, roughness: 0.62, metalness: 0.08 }));
  const roofTileMat = trackMat(new THREE.MeshStandardMaterial({ map: roofTileTex, color: 0xffffff, roughness: 0.74, metalness: 0.14 }));
  const ridgeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.52, metalness: 0.18 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.28, metalness: 0.82 }));
  const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a043, roughness: 0.26, metalness: 0.86 }));
  const jadeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.58, metalness: 0.1 }));
  const lanternSilkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe11d2a,
      emissive: 0xc22810,
      emissiveIntensity: 0.85,
      roughness: 0.48,
      metalness: 0.04,
    })
  );
  const lanternCoreMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfff0a6 }));
  const winWarmMat = trackMat(new THREE.MeshBasicMaterial({ map: windowWarmTex }));
  const winAmberMat = trackMat(new THREE.MeshBasicMaterial({ map: windowAmberTex }));
  const bambooPotMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8 }));
  const foliageMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f7d45, roughness: 0.76, metalness: 0.02 }));
  const blossomMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.6, metalness: 0.02 }));
  const shadowContactMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x0f0906, transparent: true, opacity: 0.34, depthWrite: false })
  );

  // Helper: Swaying red silk Chinese lantern with golden caps & hanging tassel
  const addRedLantern = (
    target: THREE.Group,
    x: number,
    y: number,
    z: number,
    scale = 1,
    phase = 0
  ): void => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);

    const cord = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.012 * scale, 0.012 * scale, 0.18 * scale, 5)),
      goldMat
    );
    cord.position.y = -0.09 * scale;
    pivot.add(cord);

    const body = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.18 * scale, 12, 10)),
      lanternSilkMat
    );
    body.scale.set(1.08, 0.92, 1.08);
    body.position.y = -0.32 * scale;
    pivot.add(body);

    const innerBand = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.19 * scale, 0.19 * scale, 0.05 * scale, 12)),
      lanternCoreMat
    );
    innerBand.position.y = -0.32 * scale;
    pivot.add(innerBand);

    const topCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08 * scale, 0.1 * scale, 0.06 * scale, 10)),
      goldMat
    );
    topCap.position.y = -0.17 * scale;
    const botCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.1 * scale, 0.08 * scale, 0.06 * scale, 10)),
      goldMat
    );
    botCap.position.y = -0.47 * scale;
    pivot.add(topCap, botCap);

    const tassel = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.035 * scale, 0.22 * scale, 6)),
      goldMat
    );
    tassel.position.y = -0.6 * scale;
    tassel.rotation.x = Math.PI;
    pivot.add(tassel);

    target.add(pivot);
    lanterns.push({ pivot, phase, amp: 0.075 + (scale * 0.015) });
  };

  // Helper: Soft ground glow pool under shopfronts & lantern lines
  const addWarmGlowPool = (x: number, z: number, radius: number, opacity: number, phase: number): void => {
    const mat = trackMat(
      new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(radius * 2, radius * 2)), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.025, z);
    parent.add(mesh);
    glowPools.push({ mat, baseOpacity: opacity, phase });
  };

  // Helper: Rising steam / coffee aroma plume
  const addSteamEmitter = (
    x: number,
    y: number,
    z: number,
    count: number,
    rise: number,
    baseScale: number,
    baseOpacity: number,
    phaseOffset: number
  ): void => {
    const geo = trackGeo(new THREE.PlaneGeometry(0.45, 0.45));
    for (let i = 0; i < count; i += 1) {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          map: steamTex,
          color: 0xfff5e4,
          transparent: true,
          opacity: baseOpacity,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      steamPlumes.push({
        mesh,
        mat,
        baseX: x,
        baseY: y,
        baseZ: z,
        rise,
        driftX: 0.18 + (i % 2) * 0.08,
        speed: 0.34 + (i % 3) * 0.07,
        phase: (phaseOffset + i / count) % 1,
        baseOpacity,
        baseScale,
      });
    }
  };

  // Helper: Hanging vertical shop banner flag
  const addShopFlag = (x: number, y: number, z: number, tex: THREE.Texture, phase: number): void => {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 6)), darkWoodMat);
    pole.rotation.z = Math.PI / 2;
    pole.position.set(x, y + 0.36, z);
    parent.add(pole);

    const flagMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.78,
        metalness: 0.04,
        side: THREE.DoubleSide,
      })
    );
    const flagGeo = trackGeo(new THREE.PlaneGeometry(0.44, 1.1));
    flagGeo.translate(0, -0.55, 0);
    const flag = new THREE.Mesh(flagGeo, flagMat);
    flag.position.set(x, y + 0.34, z);
    parent.add(flag);
    banners.push({ mesh: flag, baseRotZ: 0.04, baseRotX: 0.05, phase });
  };

  // Helper: Composite animated stylized Chinese village character (grounded at y = 0)
  const buildVillager = (opts: {
    x: number;
    y?: number;
    z: number;
    yaw: number;
    scale?: number;
    tunicColor: number;
    apronColor?: number;
    skinColor?: number;
    hairColor?: number;
    hatKind?: "none" | "bamboo" | "chef" | "cap";
    prop?: "none" | "cup" | "ladle" | "basket" | "lantern";
    role: AnimatedVillager["role"];
    phase: number;
    minX?: number;
    maxX?: number;
    laneZ?: number;
    speed?: number;
  }): AnimatedVillager => {
    const s = opts.scale ?? 1;
    const root = new THREE.Group();
    root.position.set(opts.x, opts.y ?? 0, opts.z);
    root.rotation.y = opts.yaw;
    root.scale.setScalar(s);

    // Contact shadow disk for firm grounding
    const shadow = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.28, 12)), shadowContactMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.014;
    root.add(shadow);

    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({ color: opts.skinColor ?? 0xf3c9a4, roughness: 0.65, metalness: 0.02 })
    );
    const tunicMat = trackMat(
      new THREE.MeshStandardMaterial({ color: opts.tunicColor, roughness: 0.78, metalness: 0.04 })
    );
    const pantsMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2c3440, roughness: 0.85, metalness: 0.04 })
    );
    const hairMat = trackMat(
      new THREE.MeshStandardMaterial({ color: opts.hairColor ?? 0x1e1815, roughness: 0.84, metalness: 0.04 })
    );

    const legGeo = trackGeo(new THREE.CapsuleGeometry(0.068, 0.22, 4, 8));
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.095, 0.34, 0);
    const llMesh = new THREE.Mesh(legGeo, pantsMat);
    llMesh.position.y = -0.17;
    leftLeg.add(llMesh);
    root.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.095, 0.34, 0);
    const rlMesh = new THREE.Mesh(legGeo, pantsMat);
    rlMesh.position.y = -0.17;
    rightLeg.add(rlMesh);
    root.add(rightLeg);

    const body = new THREE.Group();
    body.position.y = 0.34;
    root.add(body);

    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.21, 0.44, 10)), tunicMat);
    torso.position.y = 0.22;
    torso.castShadow = true;
    body.add(torso);

    if (opts.apronColor !== undefined) {
      const apronMat = trackMat(
        new THREE.MeshStandardMaterial({ color: opts.apronColor, roughness: 0.76, metalness: 0.03 })
      );
      const apron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.38, 0.06)), apronMat);
      apron.position.set(0, 0.16, 0.155);
      body.add(apron);
    }

    // Head + eyes + hair/hat
    const head = new THREE.Group();
    head.position.y = 0.56;
    body.add(head);

    const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 12, 10)), skinMat);
    skull.position.y = 0.08;
    skull.castShadow = true;
    head.add(skull);

    const eyeGeo = trackGeo(new THREE.SphereGeometry(0.02, 6, 6));
    const eyeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x1b1512 }));
    for (const ex of [-0.058, 0.058]) {
      const eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(ex, 0.095, 0.156);
      head.add(eye);
    }

    // Soft blush dots for lively storybook charm
    const blushGeo = trackGeo(new THREE.CircleGeometry(0.028, 6));
    const blushMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf48c8c, transparent: true, opacity: 0.55 }));
    for (const bx of [-0.1, 0.1]) {
      const bl = new THREE.Mesh(blushGeo, blushMat);
      bl.position.set(bx, 0.05, 0.152);
      bl.rotation.y = bx < 0 ? -0.35 : 0.35;
      head.add(bl);
    }

    const hairCap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.19, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      hairMat
    );
    hairCap.position.y = 0.095;
    head.add(hairCap);

    if (opts.hatKind === "bamboo") {
      const hatMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd4a95d, roughness: 0.88 }));
      const hat = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.15, 12)), hatMat);
      hat.position.y = 0.25;
      head.add(hat);
    } else if (opts.hatKind === "chef") {
      const chefMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfdfcf8, roughness: 0.8 }));
      const brim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.09, 10)), chefMat);
      brim.position.y = 0.24;
      const puff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.19, 10, 8)), chefMat);
      puff.scale.set(1, 0.72, 1);
      puff.position.y = 0.31;
      head.add(brim, puff);
    } else if (opts.hatKind === "cap") {
      const capMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.76 }));
      const crown = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.185, 0.09, 10)), capMat);
      crown.position.y = 0.23;
      const visor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.025, 0.16)), capMat);
      visor.position.set(0, 0.2, 0.16);
      head.add(crown, visor);
    }

    // Articulated arms pivoted at shoulders
    const armGeo = trackGeo(new THREE.CapsuleGeometry(0.052, 0.22, 4, 8));
    const handGeo = trackGeo(new THREE.SphereGeometry(0.05, 8, 8));

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.22, 0.38, 0);
    const laMesh = new THREE.Mesh(armGeo, tunicMat);
    laMesh.position.y = -0.14;
    const lhMesh = new THREE.Mesh(handGeo, skinMat);
    lhMesh.position.y = -0.27;
    leftArm.add(laMesh, lhMesh);
    body.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.22, 0.38, 0);
    const raMesh = new THREE.Mesh(armGeo, tunicMat);
    raMesh.position.y = -0.14;
    const rhMesh = new THREE.Mesh(handGeo, skinMat);
    rhMesh.position.y = -0.27;
    rightArm.add(raMesh, rhMesh);
    body.add(rightArm);

    if (opts.prop === "cup") {
      const cup = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.045, 0.036, 0.09, 8)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 }))
      );
      cup.position.set(0, -0.31, 0.06);
      rightArm.add(cup);
    } else if (opts.prop === "ladle") {
      const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6)), darkWoodMat);
      handle.position.set(0, -0.3, 0.14);
      handle.rotation.x = Math.PI * 0.4;
      const scoop = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.05, 8, 8)), brassMat);
      scoop.position.set(0, -0.35, 0.28);
      rightArm.add(handle, scoop);
    } else if (opts.prop === "basket") {
      const basket = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.085, 0.14, 8)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xb78440, roughness: 0.9 }))
      );
      basket.position.set(0, -0.35, 0.04);
      const apple = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.04, 6, 6)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 }))
      );
      apple.position.set(0.03, -0.27, 0.04);
      leftArm.add(basket, apple);
    } else if (opts.prop === "lantern") {
      const stick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 5)), darkWoodMat);
      stick.position.set(0, -0.28, 0.12);
      stick.rotation.x = Math.PI * 0.42;
      const miniLantern = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 8)), lanternSilkMat);
      miniLantern.position.set(0, -0.38, 0.24);
      rightArm.add(stick, miniLantern);
    }

    parent.add(root);
    const villager: AnimatedVillager = {
      root,
      body,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      role: opts.role,
      phase: opts.phase,
      baseY: opts.y ?? 0,
      baseYaw: opts.yaw,
      minX: opts.minX,
      maxX: opts.maxX,
      laneZ: opts.laneZ,
      speed: opts.speed,
    };
    villagers.push(villager);
    return villager;
  };

  // Helper: Produce basket filled with colorful fruit/vegetables for market stalls
  const addProduceBasket = (
    target: THREE.Group,
    x: number,
    y: number,
    z: number,
    fruitColor: number
  ): void => {
    const basketMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa6733b, roughness: 0.92 }));
    const fruitMat = trackMat(new THREE.MeshStandardMaterial({ color: fruitColor, roughness: 0.46, metalness: 0.04 }));
    const basket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.18, 0.16, 10)), basketMat);
    basket.position.set(x, y + 0.08, z);
    target.add(basket);
    const fGeo = trackGeo(new THREE.SphereGeometry(0.068, 7, 6));
    for (const [fx, fy, fz] of [
      [0, 0.18, 0],
      [-0.1, 0.15, 0.05],
      [0.1, 0.15, 0.04],
      [-0.04, 0.15, -0.1],
      [0.06, 0.15, -0.09],
      [0.02, 0.23, 0.02],
    ] as const) {
      const fruit = new THREE.Mesh(fGeo, fruitMat);
      fruit.position.set(x + fx, y + fy, z + fz);
      target.add(fruit);
    }
  };

  // Helper: Market stall with striped canopy awning & stocked produce baskets
  const buildMarketStall = (opts: {
    x: number;
    z: number;
    rotY: number;
    awningTex: THREE.Texture;
    fruits: [number, number, number];
    lanternPhase: number;
  }): void => {
    const stall = new THREE.Group();
    stall.position.set(opts.x, 0, opts.z);
    stall.rotation.y = opts.rotY;

    // 4 wooden corner posts
    const postGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.055, 2.2, 6));
    for (const px of [-0.96, 0.96]) {
      for (const pz of [-0.52, 0.52]) {
        const post = new THREE.Mesh(postGeo, darkWoodMat);
        post.position.set(px, 1.1, pz);
        post.castShadow = true;
        stall.add(post);
      }
    }

    // Slanted colorful striped canopy awning
    const awningMat = trackMat(
      new THREE.MeshStandardMaterial({ map: opts.awningTex, roughness: 0.78, metalness: 0.02, side: THREE.DoubleSide })
    );
    const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.26, 0.08, 1.56)), awningMat);
    canopy.position.set(0, 2.24, 0.06);
    canopy.rotation.x = 0.2;
    canopy.castShadow = true;
    stall.add(canopy);

    // Front scalloped cloth valance
    const valance = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.26, 0.22)), awningMat);
    valance.position.set(0, 2.02, 0.82);
    stall.add(valance);

    // Wooden counter & base skirt
    const tableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.05, 0.09, 0.92)), darkWoodMat);
    tableTop.position.set(0, 0.84, 0.14);
    tableTop.receiveShadow = true;
    const skirt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.94, 0.8, 0.78)), plasterWarmMat);
    skirt.position.set(0, 0.4, 0.1);
    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.98, 0.1, 0.82)), vermilionMat);
    trim.position.set(0, 0.72, 0.1);
    stall.add(tableTop, skirt, trim);

    // Vibrant stocked produce baskets
    addProduceBasket(stall, -0.62, 0.88, 0.2, opts.fruits[0]);
    addProduceBasket(stall, 0, 0.88, 0.2, opts.fruits[1]);
    addProduceBasket(stall, 0.62, 0.88, 0.2, opts.fruits[2]);

    addRedLantern(stall, -0.96, 2.06, 0.76, 0.62, opts.lanternPhase);
    addRedLantern(stall, 0.96, 2.06, 0.76, 0.62, opts.lanternPhase + 1.3);

    parent.add(stall);
  };

  // Helper: Potted blossoming plum/peach tree or courtyard bamboo planter
  const buildPottedBlossom = (x: number, z: number, scale: number, phase: number): void => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);

    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.2, 0.36, 10)), bambooPotMat);
    pot.position.y = 0.18;
    const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.28, 0.032, 6, 14)), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.35;
    g.add(pot, rim);

    const pivot = new THREE.Group();
    pivot.position.y = 0.35;
    g.add(pivot);

    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.06, 1.05, 6)), darkWoodMat);
    trunk.position.y = 0.52;
    trunk.rotation.z = 0.09;
    pivot.add(trunk);

    const puffGeo = trackGeo(new THREE.SphereGeometry(0.26, 8, 7));
    for (const [bx, by, bz, sc, isPink] of [
      [-0.08, 1.08, 0, 1.08, true],
      [-0.32, 0.92, 0.1, 0.85, false],
      [0.24, 0.98, -0.08, 0.92, true],
      [0.02, 1.28, 0.12, 0.78, true],
    ] as const) {
      const p = new THREE.Mesh(puffGeo, isPink ? blossomMat : foliageMat);
      p.position.set(bx, by, bz);
      p.scale.setScalar(sc);
      pivot.add(p);
    }

    branches.push({ pivot, phase, amp: 0.065 });
    parent.add(g);
  };

  // =========================================================================
  // 1. FULL-SCREEN COBBLESTONE STREET & SIDEWALKS
  // =========================================================================
  const streetGround = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(24, 48)),
    trackMat(new THREE.MeshStandardMaterial({ map: cobbleTex, color: 0xffffff, roughness: 0.76, metalness: 0.08 }))
  );
  streetGround.rotation.x = -Math.PI / 2;
  streetGround.position.y = 0;
  streetGround.receiveShadow = true;
  parent.add(streetGround);

  // Subtle decorative central street runner stones framing the main actor area
  const walkway = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(5.6, 14)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x7b7268, roughness: 0.72, metalness: 0.08, transparent: true, opacity: 0.45 }))
  );
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(0, 0.012, 0.2);
  walkway.receiveShadow = true;
  parent.add(walkway);

  // Raised sidewalk curbs lining the back & flank storefronts
  const backSidewalk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 0.12, 3.6)), curbMat);
  backSidewalk.position.set(0, 0.06, -6.3);
  backSidewalk.receiveShadow = true;
  parent.add(backSidewalk);

  const leftSidewalk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.12, 14)), curbMat);
  leftSidewalk.position.set(-6.4, 0.06, -1.0);
  leftSidewalk.receiveShadow = true;
  parent.add(leftSidewalk);

  const rightSidewalk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.12, 14)), curbMat);
  rightSidewalk.position.set(6.4, 0.06, -1.0);
  rightSidewalk.receiveShadow = true;
  parent.add(rightSidewalk);

  // Distant twilight hills so horizon never clips sharply on wide orbit
  const hillGeo = trackGeo(new THREE.SphereGeometry(1, 16, 12));
  const hillMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2c3448, roughness: 0.96, metalness: 0 }));
  for (const [hx, hy, sx, sy, sz, hz] of [
    [-11.5, -0.8, 8.2, 4.4, 5.2, -16.5],
    [-2.5, -0.6, 9.5, 4.8, 5.5, -18.2],
    [7.8, -0.5, 9.0, 5.1, 5.5, -17.4],
    [15.0, -0.8, 7.6, 4.0, 4.8, -15.5],
  ] as const) {
    const hill = new THREE.Mesh(hillGeo, hillMat);
    hill.position.set(hx, hy, hz);
    hill.scale.set(sx, sy, sz);
    parent.add(hill);
  }

  // Distant glowing tiered Chinese pagoda rising over the sunset horizon
  {
    const pagoda = new THREE.Group();
    pagoda.position.set(2.3, 0, -12.6);
    for (let i = 0; i < 4; i += 1) {
      const s = 1 - i * 0.16;
      const y = i * 1.48;
      const core = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.1 * s, 1.15, 2.1 * s)),
        i % 2 === 0 ? plasterWarmMat : vermilionMat
      );
      core.position.y = y + 0.58;
      pagoda.add(core);
      const glowWin = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.42 * s, 0.55, 2.14 * s)),
        lanternCoreMat
      );
      glowWin.position.y = y + 0.58;
      pagoda.add(glowWin);
      const tierRoof = buildChineseRoof(h, 2.4 * s, 2.3 * s, 0.56, roofTileMat, ridgeMat, darkWoodMat, goldMat);
      tierRoof.position.y = y + 1.08;
      pagoda.add(tierRoof);
    }
    const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.16, 1.35, 8)), goldMat);
    spire.position.y = 6.75;
    pagoda.add(spire);
    parent.add(pagoda);
  }

  // =========================================================================
  // 2. HERO TRADITIONAL CHINESE HOUSE (ផ្ទះបែបចិន) — Center-back focal anchor
  // =========================================================================
  {
    const house = new THREE.Group();
    house.position.set(0, 0.12, -6.95);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.32, 3.2)), stoneMat);
    plinth.position.y = 0.16;
    plinth.receiveShadow = true;
    house.add(plinth);

    // Ground floor body & glowing red doorway with brass knockers
    const groundFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.1, 2.3, 2.7)), plasterMat);
    groundFloor.position.y = 1.46;
    groundFloor.castShadow = true;
    groundFloor.receiveShadow = true;
    house.add(groundFloor);

    // Vermilion structural columns
    const colGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 4.6, 10));
    for (const cx of [-2.45, -1.05, 1.05, 2.45]) {
      const col = new THREE.Mesh(colGeo, vermilionMat);
      col.position.set(cx, 2.52, 1.34);
      house.add(col);
    }

    // Grand double red wooden doors + golden knockers
    const doorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.52, 1.88, 0.14)), darkWoodMat);
    doorFrame.position.set(0, 1.24, 1.37);
    const doorLeaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.26, 1.72, 0.08)), vermilionMat);
    doorLeaf.position.set(0, 1.18, 1.42);
    for (const kx of [-0.22, 0.22]) {
      const knocker = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.06, 0.015, 6, 12)), goldMat);
      knocker.position.set(kx, 1.2, 1.48);
      house.add(knocker);
    }
    house.add(doorFrame, doorLeaf);

    // Ground floor warm glowing lattice windows flanking the entrance
    for (const wx of [-1.75, 1.75]) {
      const win = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.95, 1.05)), winWarmMat);
      win.position.set(wx, 1.56, 1.37);
      house.add(win);
    }

    // Mid-floor decorative Chinese eave belt
    const midEave = buildChineseRoof(h, 5.2, 2.8, 0.42, roofTileMat, ridgeMat, darkWoodMat, goldMat);
    midEave.position.y = 2.5;
    house.add(midEave);

    // Plaque signboard: ផ្ទះបែបចិន · 吉祥人家
    const plaque = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.95, 0.62, 0.08)),
      trackMat(new THREE.MeshStandardMaterial({ map: houseSignTex, roughness: 0.45, metalness: 0.18 }))
    );
    plaque.position.set(0, 2.38, 1.58);
    house.add(plaque);

    // Upper story living pavilion with warm windows & carved wooden balcony railing
    const upperFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.5, 1.95, 2.35)), plasterWarmMat);
    upperFloor.position.y = 3.72;
    upperFloor.castShadow = true;
    house.add(upperFloor);

    for (const wx of [-1.45, 0, 1.45]) {
      const uw = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.88, 0.92)), winAmberMat);
      uw.position.set(wx, 3.82, 1.2);
      house.add(uw);
    }

    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 0.08, 0.08)), vermilionMat);
    rail.position.set(0, 3.22, 1.42);
    house.add(rail);
    for (let i = -4; i <= 4; i += 1) {
      const bal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.44, 0.06)), darkWoodMat);
      bal.position.set(i * 0.52, 2.98, 1.42);
      house.add(bal);
    }

    // Grand curved upper tiled roof
    const topRoof = buildChineseRoof(h, 4.9, 2.7, 1.28, roofTileMat, ridgeMat, darkWoodMat, goldMat);
    topRoof.position.y = 4.65;
    house.add(topRoof);

    // Glowing hanging eaves lanterns
    for (const lx of [-2.25, -0.95, 0.95, 2.25]) {
      addRedLantern(house, lx, 2.48, 1.88, 0.85, lx * 0.6);
    }
    for (const lx of [-1.95, 1.95]) {
      addRedLantern(house, lx, 4.62, 1.65, 0.72, lx * 0.9 + 1.0);
    }

    parent.add(house);
    addWarmGlowPool(0, -4.7, 3.1, 0.24, 0.5);
  }

  // =========================================================================
  // 3. COZY COFFEE SHOP (ហាងកាហ្វេ · 咖啡馆) — Left foreground/midground
  // =========================================================================
  {
    const cafe = new THREE.Group();
    cafe.position.set(-5.05, 0.12, -3.55);
    cafe.rotation.y = 0.58;

    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 2.6, 2.6)), plasterWarmMat);
    base.position.y = 1.3;
    base.castShadow = true;
    base.receiveShadow = true;
    cafe.add(base);

    const upper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 1.85, 2.4)), plasterMat);
    upper.position.y = 3.52;
    upper.castShadow = true;
    cafe.add(upper);

    // Warm dark wood storefront trim & open espresso service window
    const shopTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.85, 1.95, 0.12)), darkWoodMat);
    shopTrim.position.set(0, 1.05, 1.31);
    const serviceWin = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.35, 1.18)), winWarmMat);
    serviceWin.position.set(-0.25, 1.32, 1.38);
    cafe.add(shopTrim, serviceWin);

    // Upper glowing lattice windows
    for (const wx of [-1.15, 1.15]) {
      const uw = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.95, 0.88)), winAmberMat);
      uw.position.set(wx, 3.55, 1.22);
      cafe.add(uw);
    }

    // Coffee Shop counter bar + gleaming brass espresso machine
    const counter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.65, 0.92, 0.62)), darkWoodMat);
    counter.position.set(-0.25, 0.46, 1.62);
    const counterTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.75, 0.08, 0.72)), brassMat);
    counterTop.position.set(-0.25, 0.94, 1.62);
    cafe.add(counter, counterTop);

    const espressoBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.42, 0.36)), brassMat);
    espressoBody.position.set(-0.85, 1.18, 1.6);
    const espressoCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 10)), vermilionMat);
    espressoCap.position.set(-0.85, 1.44, 1.6);
    cafe.add(espressoBody, espressoCap);

    // Ceramic coffee cups lined along the counter
    const cupMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.3 }));
    for (const cx of [-0.15, 0.08, 0.34]) {
      const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.042, 0.11, 8)), cupMat);
      cup.position.set(cx, 1.04, 1.72);
      cafe.add(cup);
    }

    // Striped red & cream awning projecting out over counter
    const awningMat = trackMat(
      new THREE.MeshStandardMaterial({ map: coffeeAwningTex, roughness: 0.78, side: THREE.DoubleSide })
    );
    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.1, 0.08, 1.38)), awningMat);
    awning.position.set(0, 2.28, 1.88);
    awning.rotation.x = 0.28;
    awning.castShadow = true;
    cafe.add(awning);

    // Custom high-res coffee shop signboard
    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.65, 0.88, 0.1)),
      trackMat(new THREE.MeshStandardMaterial({ map: coffeeSignTex, roughness: 0.42, metalness: 0.16 }))
    );
    signBoard.position.set(0, 2.86, 1.36);
    cafe.add(signBoard);

    // Curved Chinese tiled roof
    const cafeRoof = buildChineseRoof(h, 4.4, 2.65, 1.06, roofTileMat, ridgeMat, darkWoodMat, goldMat);
    cafeRoof.position.y = 4.42;
    cafe.add(cafeRoof);

    // Sidewalk bistro table + stools + steaming cup
    const bistroTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14)), darkWoodMat);
    bistroTop.position.set(1.48, 0.68, 2.02);
    const bistroLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.12, 0.66, 8)), brassMat);
    bistroLeg.position.set(1.48, 0.34, 2.02);
    const guestCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.042, 0.11, 8)), cupMat);
    guestCup.position.set(1.38, 0.76, 1.98);
    cafe.add(bistroTop, bistroLeg, guestCup);

    addRedLantern(cafe, -1.9, 2.2, 2.42, 0.78, 0.3);
    addRedLantern(cafe, 1.9, 2.2, 2.42, 0.78, 1.4);

    parent.add(cafe);
    addWarmGlowPool(-3.65, -2.0, 2.75, 0.28, 1.2);

    // Rising warm coffee steam plumes aligned exactly over espresso machine & bistro cup
    addSteamEmitter(-4.88, 1.62, -1.74, 4, 1.35, 0.72, 0.38, 0.0);
    addSteamEmitter(-2.81, 1.02, -2.65, 3, 0.95, 0.54, 0.3, 0.4);
  }

  // Hanging vertical coffee flag along the left facade edge
  addShopFlag(-3.2, 3.05, -2.4, flagCoffeeTex, 0.2);

  // =========================================================================
  // 4. BUSTLING RICE & NOODLE SHOP (ហាងលក់បាយ · 香米饭馆) — Right foreground/midground
  // =========================================================================
  {
    const riceShop = new THREE.Group();
    riceShop.position.set(5.05, 0.12, -3.55);
    riceShop.rotation.y = -0.58;

    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 2.6, 2.6)), plasterMat);
    base.position.y = 1.3;
    base.castShadow = true;
    base.receiveShadow = true;
    riceShop.add(base);

    const upper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 1.85, 2.4)), plasterWarmMat);
    upper.position.y = 3.52;
    upper.castShadow = true;
    riceShop.add(upper);

    // Vermilion framed open kitchen window
    const shopTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.85, 1.95, 0.12)), vermilionMat);
    shopTrim.position.set(0, 1.05, 1.31);
    const serviceWin = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.45, 1.18)), winAmberMat);
    serviceWin.position.set(0.25, 1.32, 1.38);
    riceShop.add(shopTrim, serviceWin);

    for (const wx of [-1.15, 1.15]) {
      const uw = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.95, 0.88)), winWarmMat);
      uw.position.set(wx, 3.55, 1.22);
      riceShop.add(uw);
    }

    // Rice shop serving counter + copper soup pot + stacked bamboo dim-sum steamers
    const counter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.75, 0.92, 0.64)), darkWoodMat);
    counter.position.set(0.25, 0.46, 1.62);
    const counterTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.85, 0.08, 0.72)), stoneMat);
    counterTop.position.set(0.25, 0.94, 1.62);
    riceShop.add(counter, counterTop);

    const soupPot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.26, 0.24, 0.34, 12)), brassMat);
    soupPot.position.set(0.68, 1.15, 1.6);
    const steamerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc99a56, roughness: 0.88 }));
    for (let t = 0; t < 3; t += 1) {
      const tier = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 10)), steamerMat);
      tier.position.set(-0.22, 1.03 + t * 0.11, 1.62);
      riceShop.add(tier);
    }
    const lid = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.19, 0.09, 10)), steamerMat);
    lid.position.set(-0.22, 1.38, 1.62);
    riceShop.add(soupPot, lid);

    // Rice bowls ready on counter
    const bowlMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }));
    for (const bx of [-0.72, -0.48]) {
      const bowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.052, 0.09, 10)), bowlMat);
      bowl.position.set(bx, 1.02, 1.72);
      riceShop.add(bowl);
    }

    // Warm golden-amber striped awning
    const awningMat = trackMat(
      new THREE.MeshStandardMaterial({ map: riceAwningTex, roughness: 0.78, side: THREE.DoubleSide })
    );
    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.1, 0.08, 1.38)), awningMat);
    awning.position.set(0, 2.28, 1.88);
    awning.rotation.x = 0.28;
    awning.castShadow = true;
    riceShop.add(awning);

    // Custom high-res rice shop signboard
    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.65, 0.88, 0.1)),
      trackMat(new THREE.MeshStandardMaterial({ map: riceSignTex, roughness: 0.42, metalness: 0.16 }))
    );
    signBoard.position.set(0, 2.86, 1.36);
    riceShop.add(signBoard);

    const shopRoof = buildChineseRoof(h, 4.4, 2.65, 1.06, roofTileMat, ridgeMat, darkWoodMat, goldMat);
    shopRoof.position.y = 4.42;
    riceShop.add(shopRoof);

    // Red wooden dining stools lined along front of rice shop
    for (const sx of [-1.25, -0.45, 0.35]) {
      const seat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 10)), vermilionMat);
      seat.position.set(sx, 0.48, 2.34);
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.08, 0.46, 6)), darkWoodMat);
      leg.position.set(sx, 0.23, 2.34);
      riceShop.add(seat, leg);
    }

    addRedLantern(riceShop, -1.9, 2.2, 2.42, 0.78, 2.1);
    addRedLantern(riceShop, 1.9, 2.2, 2.42, 0.78, 3.2);

    parent.add(riceShop);
    addWarmGlowPool(3.65, -2.0, 2.75, 0.28, 2.4);

    // Billowing warm cooking steam aligned exactly over copper soup pot & bamboo steamer
    addSteamEmitter(4.74, 1.56, -1.84, 5, 1.85, 0.92, 0.4, 0.15);
    addSteamEmitter(3.98, 1.58, -2.32, 4, 1.55, 0.78, 0.34, 0.65);
  }

  addShopFlag(3.2, 3.05, -2.4, flagRiceTex, 1.4);

  // =========================================================================
  // 5. BUSTLING OUTDOOR MARKET STALLS (ផ្សារលក់ដូរ) & FLANKING TOWNHOUSES
  // =========================================================================
  // Main market overhead signboard on left-back lane
  {
    const gate = new THREE.Group();
    gate.position.set(-4.35, 0, -6.5);
    gate.rotation.y = 0.22;
    for (const px of [-1.45, 1.45]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.1, 3.2, 8)), vermilionMat);
      col.position.set(px, 1.6, 0);
      gate.add(col);
    }
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.18, 0.18)), darkWoodMat);
    bar.position.y = 3.08;
    const sign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.35, 0.74, 0.1)),
      trackMat(new THREE.MeshStandardMaterial({ map: marketSignTex, roughness: 0.45 }))
    );
    sign.position.set(0, 3.08, 0.1);
    const roof = buildChineseRoof(h, 3.1, 0.85, 0.48, roofTileMat, ridgeMat, darkWoodMat, goldMat);
    roof.position.y = 3.45;
    gate.add(bar, sign, roof);
    parent.add(gate);
  }

  // Right-back decorative tea house archway
  {
    const gateR = new THREE.Group();
    gateR.position.set(4.55, 0, -6.5);
    gateR.rotation.y = -0.22;
    for (const px of [-1.45, 1.45]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.1, 3.2, 8)), vermilionMat);
      col.position.set(px, 1.6, 0);
      gateR.add(col);
    }
    const roof = buildChineseRoof(h, 3.1, 0.85, 0.48, roofTileMat, ridgeMat, darkWoodMat, goldMat);
    roof.position.y = 3.2;
    gateR.add(roof);
    addRedLantern(gateR, -0.75, 2.86, 0.25, 0.65, 0.8);
    addRedLantern(gateR, 0.75, 2.86, 0.25, 0.65, 1.9);
    parent.add(gateR);
  }

  // 4 Vibrant Market Stalls lining left and right flanks so frame is full edge-to-edge
  buildMarketStall({
    x: -6.1,
    z: 0.45,
    rotY: 1.05,
    awningTex: stallTealTex,
    fruits: [0xf97316, 0x22c55e, 0xef4444],
    lanternPhase: 0.2,
  });
  buildMarketStall({
    x: -7.25,
    z: -4.95,
    rotY: 0.45,
    awningTex: stallGoldTex,
    fruits: [0xfacc15, 0xf43f5e, 0x84cc16],
    lanternPhase: 1.1,
  });
  buildMarketStall({
    x: 6.1,
    z: 0.45,
    rotY: -1.05,
    awningTex: stallRedTex,
    fruits: [0xec4899, 0xfacc15, 0xef4444],
    lanternPhase: 2.3,
  });
  buildMarketStall({
    x: 7.25,
    z: -4.95,
    rotY: -0.45,
    awningTex: stallBlueTex,
    fruits: [0x22c55e, 0xf97316, 0xa855f7],
    lanternPhase: 3.1,
  });

  // Extra distant flanking shopfronts closing side horizons smoothly
  for (const [bx, bz, rotY, colorHex] of [
    [-8.9, -7.8, 0.26, 0xddd0bb],
    [8.9, -7.8, -0.26, 0xe2d5be],
    [-9.8, -1.6, 1.32, 0xd9cbb4],
    [9.8, -1.6, -1.32, 0xd9cbb4],
  ] as const) {
    const flank = new THREE.Group();
    flank.position.set(bx, 0, bz);
    flank.rotation.y = rotY;
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(4.2, 4.1, 2.5)),
      trackMat(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.9 }))
    );
    body.position.y = 2.05;
    flank.add(body);
    const w = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.1, 0.95)), winAmberMat);
    w.position.set(0, 2.85, 1.28);
    flank.add(w);
    const rf = buildChineseRoof(h, 4.4, 2.7, 0.95, roofTileMat, ridgeMat, darkWoodMat, goldMat);
    rf.position.y = 4.08;
    flank.add(rf);
    parent.add(flank);
  }

  addShopFlag(-5.2, 2.75, 0.0, flagMarketTex, 2.2);
  addShopFlag(5.2, 2.75, 0.0, flagTeaTex, 3.4);

  // =========================================================================
  // 6. OVERHEAD SWAYING RED SILK LANTERN GARLANDS SPANNING THE STREET
  // =========================================================================
  const buildLanternGarland = (
    p0: THREE.Vector3,
    p1: THREE.Vector3,
    sag: number,
    count: number,
    phaseOffset: number
  ): void => {
    const curvePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i += 1) {
      const t = i / 12;
      const pt = new THREE.Vector3().lerpVectors(p0, p1, t);
      pt.y -= Math.sin(t * Math.PI) * sag;
      curvePts.push(pt);
    }
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const cable = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, 16, 0.02, 5, false)),
      darkWoodMat
    );
    parent.add(cable);

    for (let i = 1; i <= count; i += 1) {
      const t = i / (count + 1);
      const pos = curve.getPoint(t);
      addRedLantern(parent, pos.x, pos.y, pos.z, 0.68, phaseOffset + i * 0.65);
    }
  };

  buildLanternGarland(
    new THREE.Vector3(-4.2, 4.35, -2.2),
    new THREE.Vector3(4.2, 4.35, -2.2),
    0.58,
    7,
    0.0
  );
  buildLanternGarland(
    new THREE.Vector3(-3.8, 4.05, -4.4),
    new THREE.Vector3(3.8, 4.05, -4.4),
    0.42,
    6,
    1.8
  );

  // Potted blossoming peach/plum trees framing corners
  buildPottedBlossom(-3.15, -4.65, 1.15, 0.3);
  buildPottedBlossom(3.15, -4.65, 1.18, 1.5);
  buildPottedBlossom(-4.95, 1.75, 1.0, 2.7);
  buildPottedBlossom(4.95, 1.75, 1.05, 3.8);

  // =========================================================================
  // 7. LIVELY ANIMATED SHOPKEEPERS, BARISTA, CHEF, CUSTOMERS & STROLLERS
  // =========================================================================
  // Barista greeting & pouring coffee right in front of the Coffee Shop counter
  buildVillager({
    x: -4.12,
    y: 0.12,
    z: -1.67,
    yaw: 0.72,
    scale: 0.96,
    tunicColor: 0x3b2314,
    apronColor: 0x16a34a,
    hatKind: "cap",
    prop: "cup",
    role: "barista",
    phase: 0.2,
  });

  // Cafe guest enjoying warm coffee beside the outdoor bistro table
  buildVillager({
    x: -2.48,
    y: 0.0,
    z: -2.18,
    yaw: -2.2,
    scale: 0.92,
    tunicColor: 0x2563eb,
    hatKind: "none",
    prop: "cup",
    role: "cafe_guest",
    phase: 1.4,
  });

  // Chef tossing ladle right in front of the Rice Shop counter
  buildVillager({
    x: 4.08,
    y: 0.12,
    z: -1.61,
    yaw: -0.72,
    scale: 0.96,
    tunicColor: 0xfefefe,
    apronColor: 0xb91c1c,
    hatKind: "chef",
    prop: "ladle",
    role: "chef",
    phase: 0.8,
  });

  // Diner happily eating beside the Rice Shop stools
  buildVillager({
    x: 2.52,
    y: 0.0,
    z: -1.94,
    yaw: 2.2,
    scale: 0.92,
    tunicColor: 0xd97706,
    hatKind: "none",
    prop: "cup",
    role: "rice_guest",
    phase: 2.6,
  });

  // Market vendors standing behind left & right produce stalls waving warmly
  buildVillager({
    x: -6.58,
    y: 0.12,
    z: 0.18,
    yaw: 1.05,
    scale: 1.08,
    tunicColor: 0x0f766e,
    apronColor: 0xfef3c7,
    hatKind: "bamboo",
    role: "vendor_left",
    phase: 0.5,
  });
  buildVillager({
    x: 6.58,
    y: 0.12,
    z: 0.18,
    yaw: -1.05,
    scale: 1.08,
    tunicColor: 0xbe123c,
    apronColor: 0xfde68a,
    hatKind: "bamboo",
    role: "vendor_right",
    phase: 1.9,
  });

  // 4 Strolling villagers walking briskly along background street lanes behind hero stage
  buildVillager({
    x: -1.8,
    y: 0.12,
    z: -4.15,
    yaw: Math.PI / 2,
    scale: 0.84,
    tunicColor: 0x7c3aed,
    prop: "basket",
    role: "stroller",
    phase: 0.0,
    minX: -3.4,
    maxX: 3.4,
    laneZ: -4.15,
    speed: 0.62,
  });
  buildVillager({
    x: 1.5,
    y: 0.12,
    z: -4.75,
    yaw: -Math.PI / 2,
    scale: 0.82,
    tunicColor: 0x0284c7,
    prop: "lantern",
    role: "stroller",
    phase: 2.1,
    minX: -3.5,
    maxX: 3.5,
    laneZ: -4.75,
    speed: -0.54,
  });
  buildVillager({
    x: -0.6,
    y: 0.12,
    z: -5.25,
    yaw: Math.PI / 2,
    scale: 0.78,
    tunicColor: 0xe11d48,
    role: "stroller",
    phase: 4.0,
    minX: -3.2,
    maxX: 3.2,
    laneZ: -5.25,
    speed: 0.48,
  });
  buildVillager({
    x: 2.4,
    y: 0.0,
    z: -3.15,
    yaw: -Math.PI / 2,
    scale: 0.84,
    tunicColor: 0x15803d,
    prop: "basket",
    role: "stroller",
    phase: 1.1,
    minX: -2.95,
    maxX: 2.95,
    laneZ: -3.15,
    speed: -0.45,
  });

  // =========================================================================
  // 8. SKY LIFE: CLOUDS, BIRDS & WARM FLOATING DUSK MOTES
  // =========================================================================
  buildFloatingCloud(parent, h, {
    baseX: -3.6,
    y: 6.2,
    z: -14.8,
    scale: 1.35,
    span: 7.5,
    speed: 0.014,
    phase: 0.15,
    color: 0xffd1a9,
  });
  buildFloatingCloud(parent, h, {
    baseX: 3.2,
    y: 6.7,
    z: -16.2,
    scale: 1.5,
    span: 8.2,
    speed: 0.011,
    phase: 0.58,
    color: 0xfcc9b9,
  });
  buildSoaringBird(parent, h, { radius: 6.4, y: 5.5, z: -11.5, speed: 0.28, phase: 0.4, color: 0x2a1d24 });
  buildSoaringBird(parent, h, { radius: 7.2, y: 5.9, z: -12.8, speed: 0.24, phase: 2.4, color: 0x2a1d24 });

  // Warm shimmering golden motes floating along the lantern-lit street
  const moteGeo = trackGeo(new THREE.SphereGeometry(0.032, 6, 6));
  const moteMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.72, depthWrite: false })
  );
  for (let i = 0; i < 24; i += 1) {
    const m = new THREE.Mesh(moteGeo, moteMat);
    const bx = (((i * 2.13) % 12) - 6);
    const by = 0.8 + ((i * 0.67) % 3.4);
    const bz = -5.2 + ((i * 0.91) % 6.2);
    m.position.set(bx, by, bz);
    parent.add(m);
    dustMotes.push({
      mesh: m,
      baseX: bx,
      baseY: by,
      baseZ: bz,
      phase: i * 0.77,
      speed: 0.55 + (i % 4) * 0.16,
    });
  }

  // Subtle decorative jade accent ring around a street lantern post for extra visual richness
  const accentRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.16, 0.02, 6, 12)),
    jadeMat
  );
  accentRing.rotation.x = Math.PI / 2;
  accentRing.position.set(-3.15, 0.36, -4.65);
  parent.add(accentRing);

  const update = (timeSec: number): void => {
    // 1. Swaying red silk lanterns with lively breeze
    for (let i = 0; i < lanterns.length; i += 1) {
      const l = lanterns[i];
      l.pivot.rotation.z = Math.sin(timeSec * 1.65 + l.phase) * l.amp;
      l.pivot.rotation.x = Math.cos(timeSec * 1.15 + l.phase * 1.3) * (l.amp * 0.55);
    }

    // 2. Rippling shop flags
    for (let i = 0; i < banners.length; i += 1) {
      const b = banners[i];
      b.mesh.rotation.z = b.baseRotZ + Math.sin(timeSec * 2.2 + b.phase) * 0.085;
      b.mesh.rotation.x = b.baseRotX + Math.sin(timeSec * 3.1 + b.phase * 1.4) * 0.11;
    }

    // 3. Gently swaying blossom branches
    for (let i = 0; i < branches.length; i += 1) {
      const br = branches[i];
      br.pivot.rotation.z = Math.sin(timeSec * 1.4 + br.phase) * br.amp;
      br.pivot.rotation.x = Math.cos(timeSec * 1.05 + br.phase) * (br.amp * 0.5);
    }

    // 4. Rising coffee & rice cooker steam plumes
    for (let i = 0; i < steamPlumes.length; i += 1) {
      const sp = steamPlumes[i];
      const t = (timeSec * sp.speed + sp.phase) % 1;
      sp.mesh.position.set(
        sp.baseX + Math.sin(t * Math.PI * 2 + sp.phase * 6) * sp.driftX,
        sp.baseY + t * sp.rise,
        sp.baseZ + Math.cos(t * Math.PI * 2 + sp.phase * 4) * 0.08
      );
      sp.mesh.scale.setScalar(sp.baseScale * (0.55 + t * 1.55));
      sp.mat.opacity = Math.sin(t * Math.PI) * sp.baseOpacity;
    }

    // 5. Candlelight warm shimmer pools
    for (let i = 0; i < glowPools.length; i += 1) {
      const gp = glowPools[i];
      gp.mat.opacity = gp.baseOpacity * (0.86 + 0.14 * Math.sin(timeSec * 2.4 + gp.phase));
    }

    // 6. Floating dusk lantern motes
    for (let i = 0; i < dustMotes.length; i += 1) {
      const dm = dustMotes[i];
      dm.mesh.position.set(
        dm.baseX + Math.sin(timeSec * dm.speed * 0.65 + dm.phase) * 0.28,
        dm.baseY + Math.cos(timeSec * dm.speed + dm.phase) * 0.24,
        dm.baseZ + Math.sin(timeSec * dm.speed * 0.5 + dm.phase * 1.4) * 0.18
      );
    }

    // 7. Expressive animated background characters
    for (let i = 0; i < villagers.length; i += 1) {
      const v = villagers[i];
      const p = v.phase;
      if (v.role === "barista") {
        // Cheerful coffee pouring & waving gesture
        v.body.rotation.y = Math.sin(timeSec * 1.2 + p) * 0.16;
        v.body.position.y = 0.34 + Math.sin(timeSec * 2.8 + p) * 0.022;
        v.head.rotation.x = Math.sin(timeSec * 2.2 + p) * 0.09;
        v.head.rotation.y = Math.sin(timeSec * 0.9 + p) * 0.25;
        v.rightArm.rotation.x = -0.85 + Math.sin(timeSec * 2.6 + p) * 0.28;
        v.rightArm.rotation.z = -0.25 + Math.sin(timeSec * 3.2 + p) * 0.18;
        v.leftArm.rotation.x = -0.45 + Math.sin(timeSec * 1.9 + p) * 0.22;
        v.leftArm.rotation.z = 0.35 + Math.sin(timeSec * 4.2 + p) * 0.25;
      } else if (v.role === "chef") {
        // Energetic wok-tossing / ladle stirring & welcoming nod
        v.body.rotation.y = Math.sin(timeSec * 1.5 + p) * 0.22;
        v.body.position.y = 0.34 + Math.abs(Math.sin(timeSec * 3.4 + p)) * 0.032;
        v.head.rotation.x = 0.08 + Math.sin(timeSec * 3.0 + p) * 0.1;
        v.head.rotation.y = Math.sin(timeSec * 1.3 + p) * 0.22;
        v.rightArm.rotation.x = -1.05 + Math.sin(timeSec * 4.8 + p) * 0.35;
        v.rightArm.rotation.z = -0.18 + Math.cos(timeSec * 4.8 + p) * 0.22;
        v.leftArm.rotation.x = -0.5 + Math.cos(timeSec * 2.5 + p) * 0.22;
      } else if (v.role === "vendor_left" || v.role === "vendor_right") {
        // Enthusiastic beckoning wave & presenting market produce
        v.body.position.y = 0.34 + Math.sin(timeSec * 2.4 + p) * 0.025;
        v.head.rotation.y = Math.sin(timeSec * 1.15 + p) * 0.3;
        v.head.rotation.x = Math.sin(timeSec * 2.4 + p) * 0.07;
        v.rightArm.rotation.z = -2.05 + Math.sin(timeSec * 5.2 + p) * 0.42;
        v.rightArm.rotation.x = -0.2;
        v.leftArm.rotation.x = -0.55 + Math.sin(timeSec * 2.1 + p) * 0.25;
        v.leftArm.rotation.z = 0.22;
      } else if (v.role === "cafe_guest" || v.role === "rice_guest") {
        // Sipping warm drink / enjoying meal with happy nod
        const sip = Math.max(0, Math.sin(timeSec * 1.05 + p));
        v.body.position.y = 0.34 + Math.sin(timeSec * 1.8 + p) * 0.015;
        v.head.rotation.x = -0.05 + sip * 0.14;
        v.head.rotation.y = Math.sin(timeSec * 0.8 + p) * 0.24;
        v.rightArm.rotation.x = -0.55 - sip * 0.95;
        v.rightArm.rotation.z = -0.12;
        v.leftArm.rotation.x = -0.3 + Math.sin(timeSec * 1.6 + p) * 0.12;
      } else if (v.role === "stroller") {
        // Smooth looping street promenade with lively walk cycle
        const minX = v.minX ?? -3.2;
        const maxX = v.maxX ?? 3.2;
        const span = maxX - minX;
        const speed = v.speed ?? 0.55;
        const dir = speed >= 0 ? 1 : -1;
        const absSp = Math.abs(speed);
        const travel = (((timeSec * absSp + (p * 1.7)) % (span * 2)) + span * 2) % (span * 2);
        const forward = travel < span;
        const x = forward
          ? dir > 0 ? minX + travel : maxX - travel
          : dir > 0 ? maxX - (travel - span) : minX + (travel - span);
        const moveSign = (forward ? 1 : -1) * dir;
        v.root.position.x = x;
        v.root.position.z = (v.laneZ ?? -4.4) + Math.sin(timeSec * 1.1 + p) * 0.14;
        v.root.rotation.y = moveSign >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;

        const stride = timeSec * 5.6 + p * 3.0;
        const swing = Math.sin(stride) * 0.48;
        if (v.leftLeg && v.rightLeg) {
          v.leftLeg.rotation.x = swing;
          v.rightLeg.rotation.x = -swing;
        }
        v.leftArm.rotation.x = -swing * 0.72;
        v.rightArm.rotation.x = swing * 0.65;
        v.body.position.y = 0.34 + Math.abs(Math.sin(stride)) * 0.045;
        v.head.rotation.y = Math.sin(timeSec * 1.2 + p) * 0.25;
      }
    }
  };

  // Run initial frame so static thumbnails/pause look alive immediately
  update(0.35);

  return { update };
}
