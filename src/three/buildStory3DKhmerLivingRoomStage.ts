import * as THREE from "three";
import { buildMountainSunbeamShaft } from "./buildStory3DKhmerProps";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";

export interface KhmerLivingRoomStageController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  dispose: () => void;
}

interface SeatIndicator {
  ring: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  x: number;
  z: number;
}

interface SteamPuff {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  baseX: number;
  baseZ: number;
  phase: number;
}

interface DustMote {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  speed: number;
}

/**
 * Generates polished warm golden teak parquet floor texture.
 */
function createParquetFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#b07d4f";
    ctx.fillRect(0, 0, 512, 512);
    const pw = 64;
    const ph = 32;
    const tones = ["#b88454", "#a67346", "#c28f5d", "#9e6b3f"];
    for (let r = 0; r < 16; r += 1) {
      const offset = (r % 2) * 32;
      for (let c = -1; c < 9; c += 1) {
        const idx = Math.abs(r * 7 + c * 13) % tones.length;
        ctx.fillStyle = tones[idx];
        ctx.fillRect(c * pw + offset + 1, r * ph + 1, pw - 2, ph - 2);
        // Subtle wood sheen line
        ctx.fillStyle = "rgba(255,244,218,0.08)";
        ctx.fillRect(c * pw + offset + 3, r * ph + 4, pw - 8, 4);
      }
    }
    ctx.strokeStyle = "rgba(65,38,16,0.22)";
    ctx.lineWidth = 1.5;
    for (let r = 0; r <= 16; r += 1) {
      ctx.beginPath();
      ctx.moveTo(0, r * ph);
      ctx.lineTo(512, r * ph);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates ornate woven Khmer silk & lotus living-room area rug texture.
 */
function createKhmerRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Rich royal burgundy base
    ctx.fillStyle = "#7c1d2a";
    ctx.fillRect(0, 0, 512, 384);
    // Cream outer border
    ctx.strokeStyle = "#f4e6c8";
    ctx.lineWidth = 18;
    ctx.strokeRect(20, 20, 472, 344);
    // Gold geometric inner border
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 6;
    ctx.strokeRect(42, 42, 428, 300);
    // Repeated diamond kbach motifs along border
    ctx.fillStyle = "#fde68a";
    for (let x = 68; x <= 444; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 54);
      ctx.lineTo(x + 7, 62);
      ctx.lineTo(x, 70);
      ctx.lineTo(x - 7, 62);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, 314);
      ctx.lineTo(x + 7, 322);
      ctx.lineTo(x, 330);
      ctx.lineTo(x - 7, 322);
      ctx.closePath();
      ctx.fill();
    }
    // Center medallion
    const cx = 256;
    const cy = 192;
    ctx.fillStyle = "#9b2335";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 118, 78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.stroke();
    // Stylized lotus petals in medallion
    ctx.fillStyle = "#fef08a";
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * 34, cy + Math.sin(a) * 26);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates warm varnished teak furniture wood texture.
 */
function createTeakTexture(base = "#8c552b", grain = "#5e3416"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = grain;
    for (let i = 0; i < 20; i += 1) {
      const y = (i / 20) * 128;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + Math.sin(i) * 5, 175, y - Math.cos(i) * 4, 256, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates serene framed Angkor sunrise painting for the living-room wall.
 */
function createAngkorPaintingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 320);
    grad.addColorStop(0, "#1d4ed8");
    grad.addColorStop(0.45, "#f59e0b");
    grad.addColorStop(0.72, "#fde68a");
    grad.addColorStop(1, "#0f766e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);
    // Warm rising sun
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.arc(256, 148, 42, 0, Math.PI * 2);
    ctx.fill();
    // Iconic Angkor 3-tower silhouette
    ctx.fillStyle = "#312018";
    ctx.fillRect(96, 198, 320, 26);
    ctx.fillRect(148, 152, 42, 48);
    ctx.fillRect(228, 114, 56, 86);
    ctx.fillRect(322, 152, 42, 48);
    ctx.beginPath();
    ctx.moveTo(148, 152); ctx.lineTo(169, 108); ctx.lineTo(190, 152); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(228, 114); ctx.lineTo(256, 62); ctx.lineTo(284, 114); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(322, 152); ctx.lineTo(343, 108); ctx.lineTo(364, 152); ctx.fill();
    // Soft pond reflection
    ctx.fillStyle = "rgba(49,32,24,0.32)";
    ctx.fillRect(148, 226, 42, 36);
    ctx.fillRect(228, 226, 56, 54);
    ctx.fillRect(322, 226, 42, 36);
    ctx.fillStyle = "rgba(254,240,138,0.45)";
    for (let y = 228; y < 305; y += 9) {
      ctx.fillRect(216 + Math.sin(y) * 14, y, 80, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates lined open notebook texture placed on the coffee table & study desk.
 */
function createNotebookTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fffef7";
    ctx.fillRect(0, 0, 128, 96);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.4;
    for (let y = 14; y < 88; y += 10) {
      ctx.beginPath(); ctx.moveTo(6, y); ctx.lineTo(58, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(70, y); ctx.lineTo(122, y); ctx.stroke();
    }
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 96); ctx.stroke();
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 1.5;
    for (let l = 0; l < 4; l += 1) {
      ctx.beginPath(); ctx.moveTo(10, 22 + l * 10); ctx.lineTo(48 - (l % 2) * 10, 22 + l * 10); ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates crisp analog wall clock texture.
 */
function createWallClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = "#fffdf7";
    ctx.beginPath();
    ctx.arc(128, 128, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#6b4226";
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 24px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let h = 1; h <= 12; h += 1) {
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(h), 128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates soothing lotus-nature smart TV screensaver texture.
 */
function createTvScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 144;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 256, 144);
    g.addColorStop(0, "#0c4a6e");
    g.addColorStop(0.55, "#0d9488");
    g.addColorStop(1, "#fef08a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 144);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath(); ctx.arc(180, 44, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#064e3b";
    ctx.beginPath();
    ctx.moveTo(0, 144);
    ctx.quadraticCurveTo(75, 86, 140, 118);
    ctx.quadraticCurveTo(205, 82, 256, 124);
    ctx.lineTo(256, 144);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Builds the 34th animated 3D stage:
 * Warm Sunlit Cambodian Family Living Room (`khmer_living_room`) featuring:
 * - Golden teak parquet floor, ornate woven Khmer lotus rug, sculpted wainscoted walls
 * - Sunlit balcony windows with billowing sheer curtains & outdoor swaying garden trees
 * - Framed Angkor sunrise painting, ticking analog clock, smart TV screensaver on teak console
 * - Spinning wooden-blade ceiling fan, gently swaying warm pendant chandelier, bookshelf
 * - Curled breathing orange cat on sunny floor cushion, swimming goldfish inside glass bowl
 * - Steaming Khmer ceramic teapot & cups on the coffee/study table, warm glowing study lamp
 * - Multiple sittable seats (topY=0.42): wide 3-seater plush sofa, 2 cozy armchairs, and a study desk chair!
 */
export function buildKhmerLivingRoomStage(
  group: THREE.Group,
  propHelpers: KhmerMarketStageHelpers
): KhmerLivingRoomStageController {
  const ownGeos: THREE.BufferGeometry[] = [];
  const ownMats: THREE.Material[] = [];
  const ownTexs: THREE.Texture[] = [];

  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownGeos.push(g);
    return g;
  };
  const regMat = <T extends THREE.Material>(m: T): T => {
    ownMats.push(m);
    return m;
  };
  const regTex = <T extends THREE.Texture>(t: T): T => {
    ownTexs.push(t);
    return t;
  };

  // Textures & PBR Materials
  const floorTex = regTex(createParquetFloorTexture());
  const rugTex = regTex(createKhmerRugTexture());
  const teakTex = regTex(createTeakTexture("#8c552b", "#5c3314"));
  const lightWoodTex = regTex(createTeakTexture("#c48f5a", "#996533"));
  const paintingTex = regTex(createAngkorPaintingTexture());
  const notebookTex = regTex(createNotebookTexture());
  const clockTex = regTex(createWallClockTexture());
  const tvTex = regTex(createTvScreenTexture());

  const matFloor = regMat(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.42, metalness: 0.08 }));
  const matRug = regMat(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.96, metalness: 0.02 }));
  const matWallCream = regMat(new THREE.MeshStandardMaterial({ color: 0xf7f1e3, roughness: 0.9, metalness: 0.02 }));
  const matWallSage = regMat(new THREE.MeshStandardMaterial({ color: 0xd6decb, roughness: 0.88 }));
  const matCeiling = regMat(new THREE.MeshStandardMaterial({ color: 0xfcf9f2, roughness: 0.92 }));
  const matTeak = regMat(new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.56, metalness: 0.06 }));
  const matLightWood = regMat(new THREE.MeshStandardMaterial({ map: lightWoodTex, roughness: 0.52, metalness: 0.04 }));
  const matGold = regMat(new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.28, metalness: 0.84 }));
  const matSofaFabric = regMat(new THREE.MeshStandardMaterial({ color: 0x3b6e68, roughness: 0.88, metalness: 0.02 }));
  const matSofaTrim = regMat(new THREE.MeshStandardMaterial({ color: 0x2c5651, roughness: 0.9 }));
  const matPillowGold = regMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.82 }));
  const matPillowCoral = regMat(new THREE.MeshStandardMaterial({ color: 0xe07a5f, roughness: 0.84 }));
  const matPillowCream = regMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.86 }));
  const matCurtain = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffaf0,
      roughness: 0.82,
      transparent: true,
      opacity: 0.84,
      side: THREE.DoubleSide,
    })
  );
  const matGlass = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.1,
      metalness: 0.18,
      transparent: true,
      opacity: 0.24,
    })
  );
  const matLampGlow = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffefc2,
      emissive: 0xffb84d,
      emissiveIntensity: 1.05,
      roughness: 0.35,
    })
  );
  const matTvGlow = regMat(
    new THREE.MeshStandardMaterial({
      map: tvTex,
      emissive: 0x0ea5e9,
      emissiveMap: tvTex,
      emissiveIntensity: 0.42,
      roughness: 0.2,
    })
  );
  const matTvBezel = regMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.32, metalness: 0.65 }));
  const matCeramic = regMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.08 }));
  const matLeafDark = regMat(new THREE.MeshStandardMaterial({ color: 0x1e6032, roughness: 0.78 }));
  const matLeafBright = regMat(new THREE.MeshStandardMaterial({ color: 0x4ca64a, roughness: 0.74 }));
  const matCatFur = regMat(new THREE.MeshStandardMaterial({ color: 0xe68a3e, roughness: 0.86 }));
  const matCatBelly = regMat(new THREE.MeshStandardMaterial({ color: 0xfbe5c8, roughness: 0.88 }));
  const matFishOrange = regMat(new THREE.MeshStandardMaterial({ color: 0xff6b2b, roughness: 0.32, emissive: 0x5c1904, emissiveIntensity: 0.25 }));
  const matWaterBowl = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      roughness: 0.1,
      transparent: true,
      opacity: 0.44,
    })
  );
  const matNotebook = regMat(new THREE.MeshStandardMaterial({ map: notebookTex, roughness: 0.85 }));
  const matPencil = regMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 }));
  const matDust = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.68,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const boxGeo = regGeo(new THREE.BoxGeometry(1, 1, 1));
  const cylGeo = regGeo(new THREE.CylinderGeometry(1, 1, 1, 14));
  const sphereGeo = regGeo(new THREE.SphereGeometry(1, 14, 10));
  const ringGeo = regGeo(new THREE.RingGeometry(0.28, 0.37, 28));
  ringGeo.rotateX(-Math.PI / 2);

  // ---------------------------------------------------------------------------
  // 1. ROOM SHELL: PARQUET FLOOR, RUG, WALLS, WINDOWS, CURTAINS & CEILING
  // ---------------------------------------------------------------------------
  const floor = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(18, 16)), matFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -0.5);
  floor.receiveShadow = true;
  group.add(floor);

  const rug = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(6.8, 4.5)), matRug);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.015, -0.65);
  rug.receiveShadow = true;
  group.add(rug);

  // Exterior garden strip outside left balcony windows
  const outsideLawn = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(10, 18)),
    regMat(new THREE.MeshStandardMaterial({ color: 0x5c9c42, roughness: 0.94 }))
  );
  outsideLawn.rotation.x = -Math.PI / 2;
  outsideLawn.position.set(-12.2, -0.05, -0.8);
  group.add(outsideLawn);

  const gardenTrees: THREE.Group[] = [];
  for (const [tx, tz, sc] of [
    [-10.1, -4.0, 1.1],
    [-10.8, -0.5, 1.25],
    [-9.8, 2.8, 1.0],
  ] as const) {
    const tr = new THREE.Group();
    tr.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(cylGeo, matTeak);
    trunk.scale.set(0.22 * sc, 2.5 * sc, 0.22 * sc);
    trunk.position.y = 1.25 * sc;
    const crown1 = new THREE.Mesh(sphereGeo, matLeafDark);
    crown1.scale.set(1.35 * sc, 1.05 * sc, 1.25 * sc);
    crown1.position.set(0, 2.9 * sc, 0);
    const crown2 = new THREE.Mesh(sphereGeo, matLeafBright);
    crown2.scale.set(0.9 * sc, 0.72 * sc, 0.85 * sc);
    crown2.position.set(0.45 * sc, 3.45 * sc, 0.15 * sc);
    tr.add(trunk, crown1, crown2);
    group.add(tr);
    gardenTrees.push(tr);
  }

  // Back wall (z = -5.6)
  const backUpper = new THREE.Mesh(boxGeo, matWallCream);
  backUpper.scale.set(15.6, 4.3, 0.24);
  backUpper.position.set(0, 3.35, -5.6);
  backUpper.receiveShadow = true;
  group.add(backUpper);

  const backLower = new THREE.Mesh(boxGeo, matWallSage);
  backLower.scale.set(15.6, 1.2, 0.26);
  backLower.position.set(0, 0.6, -5.58);
  group.add(backLower);

  const backTrim = new THREE.Mesh(boxGeo, matTeak);
  backTrim.scale.set(15.6, 0.09, 0.3);
  backTrim.position.set(0, 1.22, -5.56);
  group.add(backTrim);

  // Right wall (x = 7.6)
  const rightUpper = new THREE.Mesh(boxGeo, matWallCream);
  rightUpper.scale.set(0.24, 4.3, 14.0);
  rightUpper.position.set(7.6, 3.35, 1.2);
  rightUpper.receiveShadow = true;
  group.add(rightUpper);

  const rightLower = new THREE.Mesh(boxGeo, matWallSage);
  rightLower.scale.set(0.26, 1.2, 14.0);
  rightLower.position.set(7.58, 0.6, 1.2);
  group.add(rightLower);

  const rightTrim = new THREE.Mesh(boxGeo, matTeak);
  rightTrim.scale.set(0.3, 0.09, 14.0);
  rightTrim.position.set(7.56, 1.22, 1.2);
  group.add(rightTrim);

  // Left sunlit window wall (x = -7.6) with 2 tall panoramic windows + billowing sheer curtains
  const leftLower = new THREE.Mesh(boxGeo, matWallSage);
  leftLower.scale.set(0.26, 0.9, 14.0);
  leftLower.position.set(-7.58, 0.45, 1.2);
  group.add(leftLower);
  const leftHeader = new THREE.Mesh(boxGeo, matWallCream);
  leftHeader.scale.set(0.24, 1.35, 14.0);
  leftHeader.position.set(-7.6, 4.82, 1.2);
  group.add(leftHeader);
  for (const pz of [-5.5, -1.8, 2.0, 5.8]) {
    const pil = new THREE.Mesh(boxGeo, matWallCream);
    pil.scale.set(0.28, 3.6, 0.9);
    pil.position.set(-7.6, 2.6, pz);
    group.add(pil);
  }
  const curtains: THREE.Group[] = [];
  for (const wz of [-3.65, 0.1]) {
    const pane = new THREE.Mesh(boxGeo, matGlass);
    pane.scale.set(0.05, 3.2, 2.85);
    pane.position.set(-7.6, 2.5, wz);
    group.add(pane);
    const frameH = new THREE.Mesh(boxGeo, matTeak);
    frameH.scale.set(0.14, 0.08, 2.95);
    frameH.position.set(-7.58, 2.5, wz);
    group.add(frameH);
    const frameV = new THREE.Mesh(boxGeo, matTeak);
    frameV.scale.set(0.14, 3.25, 0.08);
    frameV.position.set(-7.58, 2.5, wz);
    group.add(frameV);
    // Curtain rod & 2 billowing sheer curtain panels
    const rod = new THREE.Mesh(cylGeo, matGold);
    rod.scale.set(0.025, 3.45, 0.025);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(-7.32, 4.25, wz);
    group.add(rod);
    for (const side of [-1, 1]) {
      const cPivot = new THREE.Group();
      cPivot.position.set(-7.32, 4.22, wz + side * 1.18);
      const cloth = new THREE.Mesh(boxGeo, matCurtain);
      cloth.scale.set(0.06, 3.65, 0.72);
      cloth.position.y = -1.825;
      cPivot.add(cloth);
      group.add(cPivot);
      curtains.push(cPivot);
    }
  }

  // Ceiling rafters, spinning wooden ceiling fan & warm pendant chandelier
  const ceiling = new THREE.Mesh(boxGeo, matCeiling);
  ceiling.scale.set(15.6, 0.14, 14.0);
  ceiling.position.set(0, 5.55, 1.2);
  group.add(ceiling);
  for (const bz of [-4.2, -1.2, 1.8, 4.8]) {
    const beam = new THREE.Mesh(boxGeo, matTeak);
    beam.scale.set(15.4, 0.2, 0.24);
    beam.position.set(0, 5.38, bz);
    group.add(beam);
  }

  const fanGroup = new THREE.Group();
  fanGroup.position.set(0, 5.42, -0.45);
  const fRod = new THREE.Mesh(cylGeo, matGold);
  fRod.scale.set(0.036, 0.56, 0.036);
  fRod.position.y = -0.28;
  const fanRotor = new THREE.Group();
  fanRotor.position.y = -0.58;
  const fHub = new THREE.Mesh(cylGeo, matGold);
  fHub.scale.set(0.18, 0.1, 0.18);
  const fLight = new THREE.Mesh(sphereGeo, matLampGlow);
  fLight.scale.set(0.16, 0.1, 0.16);
  fLight.position.y = -0.07;
  fanRotor.add(fHub, fLight);
  for (let b = 0; b < 4; b += 1) {
    const bw = new THREE.Group();
    bw.rotation.y = (b / 4) * Math.PI * 2;
    const blade = new THREE.Mesh(boxGeo, matLightWood);
    blade.scale.set(1.08, 0.03, 0.18);
    blade.position.set(0.66, 0, 0);
    bw.add(blade);
    fanRotor.add(bw);
  }
  fanGroup.add(fRod, fanRotor);
  group.add(fanGroup);

  // ---------------------------------------------------------------------------
  // 2. BACK WALL DECOR: ANGKOR PAINTING, SMART TV CONSOLE, CLOCK, BOOKSHELF
  // ---------------------------------------------------------------------------
  // Framed Angkor sunrise painting centered above the main sofa
  const pFrame = new THREE.Mesh(boxGeo, matTeak);
  pFrame.scale.set(3.2, 2.05, 0.12);
  pFrame.position.set(0, 2.95, -5.42);
  group.add(pFrame);
  const pGold = new THREE.Mesh(boxGeo, matGold);
  pGold.scale.set(2.96, 1.82, 0.13);
  pGold.position.set(0, 2.95, -5.41);
  group.add(pGold);
  const pCanvas = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(2.8, 1.66)),
    regMat(new THREE.MeshStandardMaterial({ map: paintingTex, roughness: 0.72 }))
  );
  pCanvas.position.set(0, 2.95, -5.33);
  group.add(pCanvas);

  // Teak media console + smart TV + crystal fishbowl with swimming goldfish on left back wall
  const consoleBox = new THREE.Mesh(boxGeo, matTeak);
  consoleBox.scale.set(2.9, 0.72, 0.68);
  consoleBox.position.set(-4.35, 0.36, -4.95);
  consoleBox.castShadow = true;
  consoleBox.receiveShadow = true;
  group.add(consoleBox);

  const tvFrame = new THREE.Mesh(boxGeo, matTvBezel);
  tvFrame.scale.set(2.1, 1.24, 0.09);
  tvFrame.position.set(-4.35, 1.56, -5.05);
  group.add(tvFrame);
  const tvScreen = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(1.94, 1.1)), matTvGlow);
  tvScreen.position.set(-4.35, 1.56, -4.99);
  group.add(tvScreen);

  // Crystal goldfish bowl resting on console corner!
  const bowlPos = new THREE.Vector3(-3.35, 0.72, -4.88);
  const bowlOuter = new THREE.Mesh(
    regGeo(new THREE.SphereGeometry(0.24, 16, 12, 0, Math.PI * 2, 0.28, Math.PI * 0.72)),
    matGlass
  );
  bowlOuter.position.set(bowlPos.x, bowlPos.y + 0.22, bowlPos.z);
  const bowlWater = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.2, 0.19, 0.2, 16)), matWaterBowl);
  bowlWater.position.set(bowlPos.x, bowlPos.y + 0.18, bowlPos.z);
  const fishPivot = new THREE.Group();
  fishPivot.position.set(bowlPos.x, bowlPos.y + 0.2, bowlPos.z);
  const fishBody = new THREE.Mesh(sphereGeo, matFishOrange);
  fishBody.scale.set(0.045, 0.028, 0.024);
  fishBody.position.set(0.11, 0, 0);
  const fishTail = new THREE.Mesh(boxGeo, matFishOrange);
  fishTail.scale.set(0.028, 0.036, 0.008);
  fishTail.position.set(0.07, 0, 0);
  fishPivot.add(fishBody, fishTail);
  group.add(bowlOuter, bowlWater, fishPivot);

  // Live ticking analog wall clock on right back wall
  const clockGroup = new THREE.Group();
  clockGroup.position.set(4.55, 3.35, -5.44);
  const clockFace = new THREE.Mesh(
    regGeo(new THREE.CircleGeometry(0.45, 28)),
    regMat(new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.55 }))
  );
  clockGroup.add(clockFace);
  const handMat = regMat(new THREE.MeshBasicMaterial({ color: 0x1e293b }));
  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.02;
  const hBar = new THREE.Mesh(boxGeo, handMat);
  hBar.scale.set(0.04, 0.21, 0.015);
  hBar.position.y = 0.095;
  hourPivot.add(hBar);
  const minPivot = new THREE.Group();
  minPivot.position.z = 0.028;
  const mBar = new THREE.Mesh(boxGeo, handMat);
  mBar.scale.set(0.026, 0.31, 0.015);
  mBar.position.y = 0.145;
  minPivot.add(mBar);
  const secPivot = new THREE.Group();
  secPivot.position.z = 0.036;
  const sBar = new THREE.Mesh(boxGeo, regMat(new THREE.MeshBasicMaterial({ color: 0xe11d48 })));
  sBar.scale.set(0.014, 0.34, 0.01);
  sBar.position.y = 0.15;
  secPivot.add(sBar);
  clockGroup.add(hourPivot, minPivot, secPivot);
  group.add(clockGroup);

  // Tall bookcase along right wall packed with colorful books
  const shelf = new THREE.Group();
  shelf.position.set(6.95, 0, -3.1);
  const shelfBack = new THREE.Mesh(boxGeo, matTeak);
  shelfBack.scale.set(0.08, 2.6, 2.4);
  shelfBack.position.set(0.32, 1.3, 0);
  shelf.add(shelfBack);
  for (const sy of [0.06, 0.88, 1.7, 2.52]) {
    const plank = new THREE.Mesh(boxGeo, matLightWood);
    plank.scale.set(0.68, 0.08, 2.4);
    plank.position.set(0, sy, 0);
    shelf.add(plank);
  }
  const bookColors = [0xdc2626, 0x2563eb, 0x059669, 0xd97706, 0x7c3aed, 0x0891b2];
  for (let row = 0; row < 3; row += 1) {
    for (let bi = 0; bi < 8; bi += 1) {
      const bk = new THREE.Mesh(
        boxGeo,
        regMat(new THREE.MeshStandardMaterial({ color: bookColors[(row * 3 + bi) % bookColors.length], roughness: 0.78 }))
      );
      const h = 0.42 + ((bi + row) % 3) * 0.09;
      bk.scale.set(0.36, h, 0.14);
      bk.position.set(-0.04, 0.1 + row * 0.82 + h * 0.5, -0.92 + bi * 0.26);
      shelf.add(bk);
    }
  }
  group.add(shelf);

  // Swaying indoor potted plants (monstera/palm) framing corners
  const swayPlants: THREE.Group[] = [];
  const buildPottedPlant = (px: number, pz: number, sc: number): void => {
    const potGrp = new THREE.Group();
    potGrp.position.set(px, 0, pz);
    const pot = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.32 * sc, 0.24 * sc, 0.48 * sc, 12)), matCeramic);
    pot.position.y = 0.24 * sc;
    pot.castShadow = true;
    potGrp.add(pot);
    const foliage = new THREE.Group();
    foliage.position.y = 0.46 * sc;
    for (let l = 0; l < 6; l += 1) {
      const a = (l / 6) * Math.PI * 2;
      const stem = new THREE.Mesh(cylGeo, matLeafDark);
      stem.scale.set(0.025 * sc, 0.62 * sc, 0.025 * sc);
      stem.position.set(Math.cos(a) * 0.16 * sc, 0.28 * sc, Math.sin(a) * 0.16 * sc);
      stem.rotation.z = -Math.cos(a) * 0.42;
      stem.rotation.x = Math.sin(a) * 0.42;
      const leaf = new THREE.Mesh(sphereGeo, l % 2 === 0 ? matLeafBright : matLeafDark);
      leaf.scale.set(0.26 * sc, 0.06 * sc, 0.16 * sc);
      leaf.position.set(Math.cos(a) * 0.36 * sc, 0.52 * sc, Math.sin(a) * 0.36 * sc);
      leaf.rotation.y = -a;
      foliage.add(stem, leaf);
    }
    potGrp.add(foliage);
    swayPlants.push(foliage);
    group.add(potGrp);
  };
  buildPottedPlant(-6.3, -4.45, 1.15);
  buildPottedPlant(2.85, -4.85, 0.95);
  buildPottedPlant(-6.35, 2.1, 1.05);

  // ---------------------------------------------------------------------------
  // 3. SITTABLE HERO FURNITURE: 3-SEATER SOFA, 2 ARMCHAIRS, COFFEE/STUDY TABLE & STUDY DESK
  // ---------------------------------------------------------------------------
  const seatIndicators: SeatIndicator[] = [];
  const addSeatRing = (x: number, y: number, z: number): void => {
    const rMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
      })
    );
    const ring = new THREE.Mesh(ringGeo, rMat);
    ring.position.set(x, y, z);
    group.add(ring);
    seatIndicators.push({ ring, mat: rMat, x, z });
  };

  // Main 3-Seater Plush Living Room Sofa (x=0, z=-1.65, seat topY = 0.42, facing +Z!)
  const sofa = new THREE.Group();
  sofa.position.set(0, 0, -1.65);
  // Base wooden plinth & feet
  const sBase = new THREE.Mesh(boxGeo, matTeak);
  sBase.scale.set(3.65, 0.16, 0.96);
  sBase.position.y = 0.14;
  sofa.add(sBase);
  for (const lx of [-1.68, 1.68]) {
    for (const lz of [-0.38, 0.38]) {
      const foot = new THREE.Mesh(cylGeo, matTeak);
      foot.scale.set(0.05, 0.12, 0.05);
      foot.position.set(lx, 0.06, lz);
      sofa.add(foot);
    }
  }
  // 3 Plush seat cushions (top surface y = 0.42!)
  for (const cx of [-1.06, 0, 1.06]) {
    const cush = new THREE.Mesh(boxGeo, matSofaFabric);
    cush.scale.set(1.02, 0.2, 0.86);
    cush.position.set(cx, 0.32, 0.04);
    cush.castShadow = true;
    cush.receiveShadow = true;
    sofa.add(cush);
    addSeatRing(cx, 0.428, -1.61);
  }
  // Backrest & curved armrests
  const sBack = new THREE.Mesh(boxGeo, matSofaTrim);
  sBack.scale.set(3.65, 0.68, 0.22);
  sBack.position.set(0, 0.58, -0.38);
  sBack.castShadow = true;
  sofa.add(sBack);
  for (const ax of [-1.72, 1.72]) {
    const arm = new THREE.Mesh(boxGeo, matSofaTrim);
    arm.scale.set(0.24, 0.46, 0.94);
    arm.position.set(ax, 0.44, 0);
    arm.castShadow = true;
    sofa.add(arm);
  }
  // Decorative golden & coral throw pillows
  const p1 = new THREE.Mesh(boxGeo, matPillowGold);
  p1.scale.set(0.36, 0.34, 0.14);
  p1.position.set(-1.32, 0.58, -0.18);
  p1.rotation.set(-0.22, 0.25, 0.08);
  const p2 = new THREE.Mesh(boxGeo, matPillowCoral);
  p2.scale.set(0.36, 0.34, 0.14);
  p2.position.set(1.32, 0.58, -0.18);
  p2.rotation.set(-0.22, -0.25, -0.08);
  sofa.add(p1, p2);
  group.add(sofa);

  // Two Cozy Flanking Armchairs facing inward toward the coffee/study table (seat topY = 0.42)
  const buildArmchair = (ax: number, az: number, rotY: number, pillowMat: THREE.Material): void => {
    const ac = new THREE.Group();
    ac.position.set(ax, 0, az);
    ac.rotation.y = rotY;
    const base = new THREE.Mesh(boxGeo, matTeak);
    base.scale.set(1.04, 0.15, 0.9);
    base.position.y = 0.15;
    const seat = new THREE.Mesh(boxGeo, matSofaFabric);
    seat.scale.set(0.84, 0.2, 0.8);
    seat.position.set(0, 0.32, 0.04);
    seat.castShadow = true;
    seat.receiveShadow = true;
    const back = new THREE.Mesh(boxGeo, matSofaTrim);
    back.scale.set(1.04, 0.64, 0.2);
    back.position.set(0, 0.58, -0.35);
    const armL = new THREE.Mesh(boxGeo, matSofaTrim);
    armL.scale.set(0.16, 0.44, 0.88);
    armL.position.set(-0.46, 0.44, 0);
    const armR = new THREE.Mesh(boxGeo, matSofaTrim);
    armR.scale.set(0.16, 0.44, 0.88);
    armR.position.set(0.46, 0.44, 0);
    const pil = new THREE.Mesh(boxGeo, pillowMat);
    pil.scale.set(0.32, 0.28, 0.12);
    pil.position.set(0, 0.56, -0.18);
    pil.rotation.x = -0.22;
    ac.add(base, seat, back, armL, armR, pil);
    group.add(ac);
    addSeatRing(ax, 0.428, az);
  };
  buildArmchair(-2.85, 0.05, Math.PI * 0.42, matPillowCream);
  buildArmchair(2.85, 0.05, -Math.PI * 0.42, matPillowGold);

  // Center Teak Coffee / Study Table (x=0, z=0.05, topY = 0.48) with open notebooks, teapot & steaming cups!
  const cTable = new THREE.Group();
  cTable.position.set(0, 0, 0.05);
  const ctTop = new THREE.Mesh(boxGeo, matLightWood);
  ctTop.scale.set(2.45, 0.08, 1.15);
  ctTop.position.y = 0.44;
  ctTop.castShadow = true;
  ctTop.receiveShadow = true;
  cTable.add(ctTop);
  for (const lx of [-1.05, 1.05]) {
    for (const lz of [-0.44, 0.44]) {
      const leg = new THREE.Mesh(cylGeo, matTeak);
      leg.scale.set(0.045, 0.42, 0.045);
      leg.position.set(lx, 0.21, lz);
      cTable.add(leg);
    }
  }
  // Open study notebooks + yellow pencils right on the coffee table!
  for (const [nx, nz, ry] of [
    [-0.78, -0.12, 0.08],
    [0.72, -0.1, -0.1],
  ] as const) {
    const nb = new THREE.Mesh(boxGeo, matNotebook);
    nb.scale.set(0.42, 0.02, 0.3);
    nb.position.set(nx, 0.49, nz);
    nb.rotation.y = ry;
    cTable.add(nb);
    const pen = new THREE.Mesh(cylGeo, matPencil);
    pen.scale.set(0.012, 0.18, 0.012);
    pen.rotation.z = Math.PI / 2;
    pen.rotation.y = ry + 0.4;
    pen.position.set(nx + 0.24, 0.495, nz + 0.05);
    cTable.add(pen);
  }
  // Stack of study textbooks
  for (let b = 0; b < 3; b += 1) {
    const bk = new THREE.Mesh(
      boxGeo,
      regMat(new THREE.MeshStandardMaterial({ color: bookColors[b], roughness: 0.76 }))
    );
    bk.scale.set(0.32, 0.05, 0.24);
    bk.position.set(0.02, 0.505 + b * 0.052, 0.28);
    bk.rotation.y = (b - 1) * 0.16;
    cTable.add(bk);
  }
  // Ceramic Khmer teapot + 2 steaming teacups
  const teapot = new THREE.Mesh(sphereGeo, matCeramic);
  teapot.scale.set(0.11, 0.095, 0.11);
  teapot.position.set(-0.08, 0.56, -0.14);
  const lid = new THREE.Mesh(sphereGeo, matGold);
  lid.scale.setScalar(0.032);
  lid.position.set(-0.08, 0.65, -0.14);
  cTable.add(teapot, lid);

  const steamPuffs: SteamPuff[] = [];
  for (const cx of [-0.32, 0.16]) {
    const cup = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.045, 0.038, 0.07, 10)), matCeramic);
    cup.position.set(cx, 0.515, -0.12);
    cTable.add(cup);
    for (let s = 0; s < 3; s += 1) {
      const sMat = regMat(
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34, depthWrite: false })
      );
      const puff = new THREE.Mesh(sphereGeo, sMat);
      puff.scale.setScalar(0.035);
      puff.position.set(cx, 0.58 + s * 0.08, -0.07);
      group.add(puff);
      steamPuffs.push({ mesh: puff, mat: sMat, baseX: cx, baseZ: -0.07, phase: s * 0.33 + cx });
    }
  }
  group.add(cTable);

  // Cozy Dedicated Study Desk + Chair on the right side (chair seat topY = 0.42)
  const sDesk = new THREE.Group();
  sDesk.position.set(4.65, 0, -2.55);
  const sdTop = new THREE.Mesh(boxGeo, matLightWood);
  sdTop.scale.set(1.65, 0.07, 0.85);
  sdTop.position.y = 0.72;
  sdTop.castShadow = true;
  sdTop.receiveShadow = true;
  sDesk.add(sdTop);
  for (const lx of [-0.74, 0.74]) {
    const leg = new THREE.Mesh(boxGeo, matTeak);
    leg.scale.set(0.08, 0.7, 0.72);
    leg.position.set(lx, 0.35, 0);
    sDesk.add(leg);
  }
  // Open study notebook on desk
  const dBook = new THREE.Mesh(boxGeo, matNotebook);
  dBook.scale.set(0.46, 0.02, 0.34);
  dBook.position.set(-0.08, 0.765, 0.08);
  sDesk.add(dBook);
  // Warm glowing desk lamp
  const lBase = new THREE.Mesh(cylGeo, matGold);
  lBase.scale.set(0.11, 0.03, 0.11);
  lBase.position.set(0.55, 0.77, -0.18);
  const lStem = new THREE.Mesh(cylGeo, matGold);
  lStem.scale.set(0.02, 0.42, 0.02);
  lStem.position.set(0.55, 0.98, -0.18);
  const lShade = new THREE.Mesh(regGeo(new THREE.ConeGeometry(0.16, 0.16, 12)), matLampGlow);
  lShade.position.set(0.55, 1.2, -0.18);
  sDesk.add(lBase, lStem, lShade);
  group.add(sDesk);

  // Sittable Study Chair in front of desk (facing -Z toward desk)
  const sChair = new THREE.Group();
  sChair.position.set(4.65, 0, -1.62);
  const scSeat = new THREE.Mesh(boxGeo, matLightWood);
  scSeat.scale.set(0.56, 0.06, 0.52);
  scSeat.position.y = 0.39;
  scSeat.castShadow = true;
  scSeat.receiveShadow = true;
  const scBack = new THREE.Mesh(boxGeo, matTeak);
  scBack.scale.set(0.56, 0.46, 0.06);
  scBack.position.set(0, 0.64, 0.24);
  sChair.add(scSeat, scBack);
  for (const lx of [-0.23, 0.23]) {
    for (const lz of [-0.21, 0.21]) {
      const leg = new THREE.Mesh(cylGeo, matTeak);
      leg.scale.set(0.026, 0.39, 0.026);
      leg.position.set(lx, 0.195, lz);
      sChair.add(leg);
    }
  }
  group.add(sChair);
  addSeatRing(4.65, 0.428, -1.62);

  // Cozy tall standing lamp beside left sofa edge
  const flBase = new THREE.Mesh(cylGeo, matGold);
  flBase.scale.set(0.24, 0.05, 0.24);
  flBase.position.set(-2.55, 0.025, -2.05);
  const flPole = new THREE.Mesh(cylGeo, matGold);
  flPole.scale.set(0.032, 1.85, 0.032);
  flPole.position.set(-2.55, 0.95, -2.05);
  const flShade = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.18, 0.3, 0.36, 16)), matLampGlow);
  flShade.position.set(-2.55, 1.92, -2.05);
  group.add(flBase, flPole, flShade);

  // ---------------------------------------------------------------------------
  // 4. LIVING PET ON SUNNY CUSHION: SLEEPING/BREATHING FLUFFY ORANGE CAT
  // ---------------------------------------------------------------------------
  const cushion = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.56, 0.62, 0.14, 18)), matPillowCoral);
  cushion.position.set(-4.35, 0.07, 0.95);
  cushion.receiveShadow = true;
  group.add(cushion);

  const catGroup = new THREE.Group();
  catGroup.position.set(-4.35, 0.14, 0.95);
  catGroup.rotation.y = 0.65;
  const catBody = new THREE.Mesh(sphereGeo, matCatFur);
  catBody.scale.set(0.28, 0.16, 0.2);
  catBody.position.set(0, 0.14, 0);
  const catHeadPivot = new THREE.Group();
  catHeadPivot.position.set(0.22, 0.22, 0.06);
  const catHead = new THREE.Mesh(sphereGeo, matCatFur);
  catHead.scale.setScalar(0.125);
  const catSnout = new THREE.Mesh(sphereGeo, matCatBelly);
  catSnout.scale.set(0.06, 0.045, 0.07);
  catSnout.position.set(0.08, -0.02, 0);
  for (const ez of [-0.07, 0.07]) {
    const ear = new THREE.Mesh(regGeo(new THREE.ConeGeometry(0.042, 0.08, 4)), matCatFur);
    ear.position.set(0, 0.11, ez);
    catHeadPivot.add(ear);
  }
  catHeadPivot.add(catHead, catSnout);
  const catTailPivot = new THREE.Group();
  catTailPivot.position.set(-0.24, 0.11, 0);
  const catTail = new THREE.Mesh(cylGeo, matCatFur);
  catTail.scale.set(0.032, 0.34, 0.032);
  catTail.rotation.z = Math.PI * 0.45;
  catTail.position.set(-0.14, 0.02, 0.06);
  catTailPivot.add(catTail);
  catGroup.add(catBody, catHeadPivot, catTailPivot);
  group.add(catGroup);

  // ---------------------------------------------------------------------------
  // 5. SUNLIT WINDOW SHAFTS & GOLDEN FLOATING DUST MOTES
  // ---------------------------------------------------------------------------
  for (const wz of [-3.3, 0.3]) {
    buildMountainSunbeamShaft(group, propHelpers, {
      x: -4.2,
      y: 2.25,
      z: wz,
      width: 2.4,
      height: 7.2,
      rotZ: -0.78,
      color: 0xfff3c4,
      opacity: 0.082,
      phase: wz * 0.5 + 0.4,
    });
  }

  const dustMotes: DustMote[] = [];
  for (let i = 0; i < 20; i += 1) {
    const dm = new THREE.Mesh(sphereGeo, matDust);
    const bx = -6.2 + ((i * 1.43) % 10.6);
    const by = 0.8 + ((i * 0.67) % 3.4);
    const bz = -4.0 + ((i * 1.21) % 6.2);
    dm.scale.setScalar(0.028 + (i % 3) * 0.011);
    dm.position.set(bx, by, bz);
    group.add(dm);
    dustMotes.push({
      mesh: dm,
      baseX: bx,
      baseY: by,
      baseZ: bz,
      phase: i * 0.72,
      speed: 0.4 + (i % 4) * 0.12,
    });
  }

  // Dynamic proximity tracking for warm seat-ring highlights & welcoming cat/lamp glow
  let someoneStudyingAtDesk = false;

  const updateProximity = (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    _wallTimeSec: number
  ): void => {
    let nearDesk = false;
    for (let i = 0; i < humans.length; i += 1) {
      const h = humans[i];
      if (Math.hypot(h.x - 4.65, h.z - -1.62) < 1.15) {
        nearDesk = true;
        break;
      }
    }
    someoneStudyingAtDesk = nearDesk;

    for (let s = 0; s < seatIndicators.length; s += 1) {
      const si = seatIndicators[s];
      let occupied = false;
      for (let i = 0; i < humans.length; i += 1) {
        if (Math.hypot(humans[i].x - si.x, humans[i].z - si.z) < 0.72) {
          occupied = true;
          break;
        }
      }
      si.mat.opacity = occupied ? 0.92 : 0.42;
      si.ring.scale.setScalar(occupied ? 1.12 : 0.94);
    }
  };

  const update = (timeSec: number): void => {
    // 1. Gently spinning wooden ceiling fan
    fanRotor.rotation.y = timeSec * 2.4;

    // 2. Live ticking analog wall clock
    const secA = -timeSec * 0.45;
    secPivot.rotation.z = secA;
    minPivot.rotation.z = -1.2 + secA / 60;
    hourPivot.rotation.z = -3.8 + secA / 720;

    // 3. Softly billowing window curtains & outdoor trees & indoor potted plants
    for (let i = 0; i < curtains.length; i += 1) {
      curtains[i].rotation.z = Math.sin(timeSec * 0.95 + i * 1.1) * 0.055;
      curtains[i].rotation.y = Math.cos(timeSec * 0.65 + i) * 0.04;
    }
    for (let i = 0; i < gardenTrees.length; i += 1) {
      gardenTrees[i].rotation.z = Math.sin(timeSec * 0.8 + i * 1.3) * 0.032;
    }
    for (let i = 0; i < swayPlants.length; i += 1) {
      swayPlants[i].rotation.z = Math.sin(timeSec * 1.1 + i * 1.5) * 0.04;
    }

    // 4. Steaming hot Khmer teacups on the coffee/study table
    for (let i = 0; i < steamPuffs.length; i += 1) {
      const sp = steamPuffs[i];
      const p = (timeSec * 0.42 + sp.phase) % 1;
      sp.mesh.position.y = 0.56 + p * 0.44;
      sp.mesh.position.x = sp.baseX + Math.sin(timeSec * 1.8 + sp.phase * 6) * 0.04;
      sp.mesh.position.z = sp.baseZ;
      sp.mesh.scale.setScalar(0.028 + p * 0.055);
      sp.mat.opacity = Math.sin(p * Math.PI) * 0.34;
    }

    // 5. Swimming goldfish inside glass bowl
    const fa = timeSec * 1.35;
    fishPivot.rotation.y = fa;
    fishTail.rotation.y = Math.sin(timeSec * 10.5) * 0.42;
    fishBody.position.y = Math.sin(timeSec * 2.2) * 0.02;

    // 6. Breathing cozy orange cat with lazy swaying tail
    catBody.scale.y = 0.16 + Math.sin(timeSec * 1.8) * 0.014;
    catHeadPivot.rotation.x = Math.sin(timeSec * 1.1) * 0.05 - (someoneStudyingAtDesk ? 0.12 : 0);
    catTailPivot.rotation.y = Math.sin(timeSec * (someoneStudyingAtDesk ? 3.2 : 1.5)) * 0.32;

    // 7. Smart TV ambient glow pulse & warm lamp intensity boost when studying at desk
    matTvGlow.emissiveIntensity = 0.38 + Math.sin(timeSec * 1.2) * 0.06;
    matLampGlow.emissiveIntensity = (someoneStudyingAtDesk ? 1.45 : 1.0) + Math.sin(timeSec * 2.6) * 0.05;

    // 8. Golden sunlit dust motes drifting across window shafts
    for (let i = 0; i < dustMotes.length; i += 1) {
      const dm = dustMotes[i];
      dm.mesh.position.x = dm.baseX + Math.sin(timeSec * dm.speed + dm.phase) * 0.2;
      dm.mesh.position.y = dm.baseY + Math.cos(timeSec * dm.speed * 0.8 + dm.phase) * 0.16;
    }
  };

  const dispose = (): void => {
    for (const g of ownGeos) g.dispose();
    for (const m of ownMats) m.dispose();
    for (const t of ownTexs) t.dispose();
  };

  return { update, updateProximity, dispose };
}
