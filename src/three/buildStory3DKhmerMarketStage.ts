import * as THREE from "three";
import {
  buildBananaTree,
  buildButterfly,
  buildFloatingCloud,
  buildKhmerStiltHouse,
  buildLushBush,
  buildMountainRange,
  buildSoaringBird,
  buildSugarPalmTree,
  createWoodPlankTexture,
  type AnimatedStageRegistries,
} from "./buildStory3DKhmerProps";

export interface KhmerMarketStageHelpers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex?: <T extends THREE.Texture>(t: T) => T;
  reg: AnimatedStageRegistries;
}

export interface KhmerMarketStageController {
  update: (timeSec: number) => void;
}

interface AnimatedKhmerVillager {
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
    | "flower_vendor"
    | "cafe_guest"
    | "rice_guest"
    | "stroller";
  phase: number;
  baseY: number;
  baseYaw: number;
  minX?: number;
  maxX?: number;
  laneZ?: number;
  speed?: number;
}

interface SwayLantern {
  pivot: THREE.Group;
  phase: number;
  amp: number;
}

interface SwayFlag {
  mesh: THREE.Mesh;
  baseRotZ: number;
  baseRotX: number;
  phase: number;
}

interface SteamParticle {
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

interface SwayPendant {
  pivot: THREE.Group;
  phase: number;
  amp: number;
}

/** Exact Y-axis rotation helper placing local shop props/villagers/steam accurately in world space. */
function localToWorldXZ(
  originX: number,
  originZ: number,
  rotY: number,
  lx: number,
  lz: number
): [number, number] {
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return [originX + lx * c + lz * s, originZ - lx * s + lz * c];
}

function createKhmerCourtyardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Warm sandstone & laterite village lane base
    ctx.fillStyle = "#8a6d4f";
    ctx.fillRect(0, 0, 512, 512);

    const rows = 8;
    const cols = 6;
    const rh = 512 / rows;
    const cw = 512 / cols;
    const tones = ["#b4926c", "#a88660", "#be9d76", "#9d7d59", "#ac8963"];

    for (let r = 0; r < rows; r += 1) {
      const offset = r % 2 === 0 ? 0 : cw * 0.5;
      for (let c = -1; c <= cols; c += 1) {
        const x = c * cw + offset + 3;
        const y = r * rh + 3;
        const w = cw - 6;
        const h = rh - 6;
        const tone = tones[(r * 5 + c * 3 + 24) % tones.length];
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 8);
        ctx.fill();

        // Sunlit top bevel highlight
        ctx.fillStyle = "rgba(255, 240, 200, 0.14)";
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, w - 4, h * 0.34, 5);
        ctx.fill();

        // Subtle warm mortar recess
        ctx.fillStyle = "rgba(58, 38, 22, 0.18)";
        ctx.fillRect(x + 4, y + h - 5, w - 8, 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  return tex;
}

function createKhmerSignTexture(
  titleKm: string,
  subtitle: string,
  bgHex: string,
  borderHex: string,
  textHex: string,
  subHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 176);

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 156);

    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, 468, 132);

    // Subtle lotus corner ornaments
    ctx.fillStyle = borderHex;
    for (const [cx, cy] of [
      [34, 34],
      [478, 34],
      [34, 142],
      [478, 142],
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = textHex;
    ctx.font = "bold 54px 'Noto Sans Khmer', 'Kantumruy Pro', sans-serif";
    ctx.fillText(titleKm, 256, 74);

    ctx.fillStyle = subHex;
    ctx.font = "600 26px 'Noto Sans Khmer', 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(subtitle, 256, 126);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKramaStripeTexture(colorA: string, colorB: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = colorA;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = colorB;
    for (let i = 0; i < 128; i += 32) {
      ctx.globalAlpha = 0.72;
      ctx.fillRect(i, 0, 16, 128);
      ctx.globalAlpha = 0.55;
      ctx.fillRect(0, i, 128, 16);
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createAwningStripeTexture(colorA: string, colorB: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    for (let i = 0; i < 8; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
      ctx.fillRect(i * 32, 0, 32, 64);
    }
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    ctx.fillRect(0, 50, 256, 14);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, "rgba(28, 18, 10, 0.42)");
    grad.addColorStop(0.6, "rgba(28, 18, 10, 0.16)");
    grad.addColorStop(1, "rgba(28, 18, 10, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a lively, full-screen animated 3D Khmer Village Street Market stage:
 * - Traditional elevated Khmer wooden stilt house center-back with gilded finials & chimney smoke
 * - Khmer Coffee Shop (ហាងកាហ្វេខ្មែរ) left with iced/hot coffee counter, espresso kettle & rising steam
 * - Khmer Rice & Soup Shop (ហាងលក់បាយ) right with cauldron, bamboo steamers, trays & cooking steam
 * - Four bustling outdoor market stalls (produce, lotus flowers & krama silk, fruits, spices & hats)
 * - Overhead swaying garlands, Khmer lanterns, fluttering banners, welcome archway & sugar palms
 * - 11 articulated Khmer villagers gesturing warmly (barista, chef, vendors, diners & strolling villagers)
 */
export function buildKhmerMarketStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerMarketStageController {
  const { trackGeo, trackMat, reg } = helpers;
  const trackTex = helpers.trackTex ?? ((t: THREE.Texture) => t);

  const villagers: AnimatedKhmerVillager[] = [];
  const swayingLanterns: SwayLantern[] = [];
  const swayFlags: SwayFlag[] = [];
  const steamParticles: SteamParticle[] = [];
  const swayPendants: SwayPendant[] = [];
  const glowMats: Array<{ mat: THREE.MeshBasicMaterial; base: number; phase: number }> = [];

  // Shared PBR Materials (varied roughness & metalness across adjacent parts)
  const teakMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4024, roughness: 0.84, metalness: 0.04 }));
  const darkWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x452816, roughness: 0.88, metalness: 0.05 }));
  const bambooMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc8a363, roughness: 0.82, metalness: 0.02 }));
  const terracottaRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa23e28, roughness: 0.78, metalness: 0.06 }));
  const tileGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d6b52, roughness: 0.72, metalness: 0.08 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf0b429, roughness: 0.28, metalness: 0.86 }));
  const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd49b3e, roughness: 0.25, metalness: 0.88 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 }));
  const creamPlasterMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf2e3c6, roughness: 0.9, metalness: 0.02 }));
  const emeraldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.72, metalness: 0.06 }));
  const crimsonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.7, metalness: 0.08 }));
  const saffronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.65, metalness: 0.08 }));
  const ceramicWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.06 }));
  const clayMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9a562c, roughness: 0.82, metalness: 0.04 }));
  const palmTrunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 }));
  const palmFrondMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e6b38, roughness: 0.74 }));
  const palmFruitMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2f2f, roughness: 0.82 }));
  const bananaStemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.84 }));
  const bananaLeafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22a853, roughness: 0.62 }));
  const bushMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1c7538, roughness: 0.82 }));
  const lanternWarmMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde68a }));
  const flowerGoldMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
  const flowerPinkMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
  const shadowTex = trackTex(createContactShadowTexture());
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    })
  );
  const woodWallTex = trackTex(createWoodPlankTexture("#754829", "#422512"));
  woodWallTex.repeat.set(2, 1);
  const woodWallMat = trackMat(
    new THREE.MeshStandardMaterial({ map: woodWallTex, color: 0xffffff, roughness: 0.86, metalness: 0.03 })
  );

  const kramaRedTex = trackTex(createKramaStripeTexture("#b91c1c", "#f8fafc"));
  const kramaBlueTex = trackTex(createKramaStripeTexture("#1d4ed8", "#f8fafc"));
  const kramaGreenTex = trackTex(createKramaStripeTexture("#047857", "#fef3c7"));
  const kramaRedMat = trackMat(new THREE.MeshStandardMaterial({ map: kramaRedTex, roughness: 0.78 }));
  const kramaBlueMat = trackMat(new THREE.MeshStandardMaterial({ map: kramaBlueTex, roughness: 0.78 }));
  const kramaGreenMat = trackMat(new THREE.MeshStandardMaterial({ map: kramaGreenTex, roughness: 0.78 }));

  const awningCoffeeTex = trackTex(createAwningStripeTexture("#7c3f1c", "#f5e4c3"));
  const awningRiceTex = trackTex(createAwningStripeTexture("#b91c1c", "#fef3c7"));
  const awningMarketATex = trackTex(createAwningStripeTexture("#0f766e", "#fde68a"));
  const awningMarketBTex = trackTex(createAwningStripeTexture("#d97706", "#fff7ed"));

  // Reusable shared small geometries
  const shadowPlaneGeo = trackGeo(new THREE.PlaneGeometry(0.85, 0.85));
  const steamGeo = trackGeo(new THREE.SphereGeometry(0.14, 10, 8));

  const addShadowDisc = (parent: THREE.Object3D, x: number, z: number, scale: number): void => {
    const disc = new THREE.Mesh(shadowPlaneGeo, shadowMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(x, 0.015, z);
    disc.scale.setScalar(scale);
    parent.add(disc);
  };

  const addSteamPlume = (
    x: number,
    y: number,
    z: number,
    count: number,
    rise: number,
    driftX: number,
    speed: number,
    colorHex: number,
    baseOpacity: number,
    baseScale: number
  ): void => {
    for (let i = 0; i < count; i += 1) {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: baseOpacity,
          depthWrite: false,
        })
      );
      const mesh = new THREE.Mesh(steamGeo, mat);
      mesh.position.set(x, y, z);
      group.add(mesh);
      steamParticles.push({
        mesh,
        mat,
        baseX: x + (i % 2 === 0 ? -0.04 : 0.04),
        baseY: y,
        baseZ: z,
        rise,
        driftX,
        speed,
        phase: i / count,
        baseOpacity,
        baseScale,
      });
    }
  };

  const addKhmerLantern = (
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    bodyColor: number,
    scale = 1,
    phase = 0
  ): void => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    pivot.scale.setScalar(scale);

    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6)), goldMat);
    cord.position.y = -0.08;
    pivot.add(cord);

    const bulbMat = trackMat(new THREE.MeshBasicMaterial({ color: bodyColor }));
    glowMats.push({ mat: bulbMat, base: 1, phase });

    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 10)), bulbMat);
    body.position.y = -0.28;
    body.scale.set(0.95, 1.15, 0.95);
    pivot.add(body);

    const topCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 0.05, 10)), goldMat);
    topCap.position.y = -0.11;
    pivot.add(topCap);

    const botCap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.08, 0.05, 10)), goldMat);
    botCap.position.y = -0.45;
    pivot.add(botCap);

    const tassel = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.04, 0.18, 8)), crimsonMat);
    tassel.rotation.x = Math.PI;
    tassel.position.y = -0.56;
    pivot.add(tassel);

    parent.add(pivot);
    swayingLanterns.push({ pivot, phase, amp: 0.075 });
  };

  const addShopBanner = (
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    labelKm: string,
    bgHex: string,
    borderHex: string,
    phase: number
  ): void => {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 6)), teakMat);
    pole.rotation.z = Math.PI / 2;
    pole.position.set(x + 0.24, y, z);
    parent.add(pole);

    const flagTex = trackTex(createKhmerSignTexture(labelKm, "", bgHex, borderHex, "#fef3c7", "#fde68a"));
    const flagMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: flagTex,
        roughness: 0.72,
        side: THREE.DoubleSide,
      })
    );
    const flagMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.46, 0.85)), flagMat);
    flagMesh.position.set(x + 0.34, y - 0.44, z);
    parent.add(flagMesh);
    swayFlags.push({ mesh: flagMesh, baseRotZ: 0, baseRotX: 0, phase });
  };

  // === 1. FULL-SCREEN COURTYARD GROUND, DISTANT MOUNTAINS & ANGKOR SILHOUETTE ===
  const groundTex = trackTex(createKhmerCourtyardTexture());
  const groundMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(24, 48)),
    trackMat(new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.9, metalness: 0.04 }))
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = 0;
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Subtle decorative central brick walkway leading to Khmer stilt house
  const walkway = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.8, 18)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xa67c52, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
  );
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(0, 0.01, -3.5);
  walkway.receiveShadow = true;
  group.add(walkway);

  // Grassy village verges hugging the distant perimeter
  const vergeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b7734, roughness: 0.95 }));
  const leftVerge = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(8.5, 24)), vergeMat);
  leftVerge.rotation.x = -Math.PI / 2;
  leftVerge.position.set(-12.5, 0.008, -7.2);
  const rightVerge = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(8.5, 24)), vergeMat);
  rightVerge.rotation.x = -Math.PI / 2;
  rightVerge.position.set(12.5, 0.008, -7.2);
  group.add(leftVerge, rightVerge);

  // Distant lush forested hills
  buildMountainRange(group, helpers, {
    z: -16.8,
    nearColor: 0x2f6346,
    farColor: 0x567d8e,
    canopyColor: 0x235235,
  });

  // Soft distant silhouette of Khmer temple prasat towers on the far horizon
  const distantPrasatMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7a6556, roughness: 0.94, metalness: 0.04 })
  );
  for (const [tx, tz, sc] of [
    [-2.4, -14.6, 0.72],
    [0.0, -15.0, 1.0],
    [2.4, -14.6, 0.72],
  ] as const) {
    const tower = new THREE.Group();
    tower.position.set(tx, 0, tz);
    tower.scale.setScalar(sc);
    for (let tier = 0; tier < 4; tier += 1) {
      const r = 0.85 - tier * 0.16;
      const box = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r * 0.74, r, 0.85, 8)), distantPrasatMat);
      box.position.y = 0.45 + tier * 0.72;
      tower.add(box);
    }
    const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.95, 8)), distantPrasatMat);
    finial.position.y = 3.5;
    tower.add(finial);
    group.add(tower);
  }

  // === 2. HERO TRADITIONAL KHMER STILT HOUSE (ផ្ទះឈើខ្មែរ) CENTER-BACK ===
  buildKhmerStiltHouse(group, helpers, {
    x: 0,
    z: -8.6,
    rotY: 0,
    scale: 1.48,
    roofColor: 0xb24a2a,
    wallMat: woodWallMat,
    woodMat: teakMat,
    glowMat: lanternWarmMat,
    goldMat,
    withSmoke: true,
  });

  // Secondary flanking Khmer village stilt houses closing the street horizon
  buildKhmerStiltHouse(group, helpers, {
    x: -7.8,
    z: -9.8,
    rotY: 0.42,
    scale: 1.12,
    roofColor: 0x993e22,
    wallMat: woodWallMat,
    woodMat: teakMat,
    glowMat: lanternWarmMat,
    goldMat,
    withSmoke: false,
  });
  buildKhmerStiltHouse(group, helpers, {
    x: 7.8,
    z: -9.8,
    rotY: -0.42,
    scale: 1.12,
    roofColor: 0x8f4c24,
    wallMat: woodWallMat,
    woodMat: teakMat,
    glowMat: lanternWarmMat,
    goldMat,
    withSmoke: false,
  });

  // Traditional Khmer courtyard clay water jar (ពាងទឹក) & hanging lanterns beneath hero stilt house
  const waterJar = new THREE.Group();
  waterJar.position.set(-2.6, 0, -6.7);
  const jarBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 12, 10)), clayMat);
  jarBody.position.y = 0.34;
  jarBody.scale.set(1, 1.12, 1);
  const jarNeck = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.18, 0.04, 8, 16)), clayMat);
  jarNeck.rotation.x = Math.PI / 2;
  jarNeck.position.y = 0.65;
  const jarLid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.21, 0.04, 12)), teakMat);
  jarLid.position.y = 0.69;
  waterJar.add(jarBody, jarNeck, jarLid);
  group.add(waterJar);
  addShadowDisc(group, -2.6, -6.7, 0.9);

  // Wooden village welcome archway in front of the hero stilt house (ផ្សារភូមិខ្មែរ)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, -5.6);
  for (const px of [-2.45, 2.45]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.14, 3.6, 10)), teakMat);
    col.position.set(px, 1.8, 0);
    const colBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.28, 0.42)), clayMat);
    colBase.position.set(px, 0.14, 0);
    const colGold = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.15, 0.15, 0.14, 10)), goldMat);
    colGold.position.set(px, 3.1, 0);
    archGroup.add(col, colBase, colGold);
  }
  const archBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.22, 0.26)), darkWoodMat);
  archBeam.position.set(0, 3.55, 0);
  archGroup.add(archBeam);
  const archRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.1, 0.18, 0.92)), terracottaRoofMat);
  archRoof.position.set(0, 3.82, 0);
  archGroup.add(archRoof);
  const archRidge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.25, 0.08, 0.18)), goldMat);
  archRidge.position.set(0, 3.96, 0);
  archGroup.add(archRidge);
  const archSignTex = trackTex(
    createKhmerSignTexture("ផ្សារភូមិខ្មែរ", "KHMER VILLAGE MARKET", "#681b15", "#eab308", "#fef3c7", "#fcd34d")
  );
  const archSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.65, 0.82)),
    trackMat(new THREE.MeshStandardMaterial({ map: archSignTex, roughness: 0.55 }))
  );
  archSign.position.set(0, 3.22, 0.16);
  archGroup.add(archSign);
  addKhmerLantern(archGroup, -1.7, 3.45, 0.35, 0xfbbf24, 0.9, 0.3);
  addKhmerLantern(archGroup, 1.7, 3.45, 0.35, 0xf87171, 0.9, 1.4);
  group.add(archGroup);

  // === 3. COFFEE SHOP (ហាងកាហ្វេខ្មែរ) LEFT ===
  const cafeX = -4.95;
  const cafeZ = -4.35;
  const cafeRotY = 0.58;
  const cafeGroup = new THREE.Group();
  cafeGroup.position.set(cafeX, 0, cafeZ);
  cafeGroup.rotation.y = cafeRotY;

  // Raised wooden floor deck
  const cafeFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.7, 0.14, 2.75)), teakMat);
  cafeFloor.position.set(0, 0.07, 0);
  cafeFloor.receiveShadow = true;
  cafeGroup.add(cafeFloor);

  // Back cream-plaster wall & warm lit side lattice window
  const cafeBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.55, 2.55, 0.18)), creamPlasterMat);
  cafeBack.position.set(0, 1.4, -1.25);
  cafeGroup.add(cafeBack);
  const cafeWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.58, 0.85, 0.2)), woodWallMat);
  cafeWainscot.position.set(0, 0.55, -1.24);
  cafeGroup.add(cafeWainscot);

  // Timber corner columns
  for (const [cx, cz] of [
    [-1.7, -1.18],
    [1.7, -1.18],
    [-1.7, 1.18],
    [1.7, 1.18],
  ]) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.65, 0.14)), darkWoodMat);
    post.position.set(cx, 1.42, cz);
    cafeGroup.add(post);
  }

  // Terraced terracotta roof + striped front awning
  const cafeRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.85, 1.15, 4)), terracottaRoofMat);
  cafeRoof.rotation.y = Math.PI / 4;
  cafeRoof.scale.set(1.08, 1, 0.84);
  cafeRoof.position.set(0, 3.22, -0.05);
  cafeGroup.add(cafeRoof);
  const cafeTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.85, 0.1, 0.14)), goldMat);
  cafeTrim.position.set(0, 2.68, 1.24);
  cafeGroup.add(cafeTrim);

  const cafeAwning = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.65, 1.1)),
    trackMat(new THREE.MeshStandardMaterial({ map: awningCoffeeTex, roughness: 0.8, side: THREE.DoubleSide }))
  );
  cafeAwning.rotation.x = -Math.PI * 0.33;
  cafeAwning.position.set(0, 2.38, 1.62);
  cafeGroup.add(cafeAwning);

  // Glowing shop signboard (ហាងកាហ្វេខ្មែរ)
  const cafeSignTex = trackTex(
    createKhmerSignTexture("ហាងកាហ្វេខ្មែរ", "KHMER COFFEE", "#3e2213", "#f0b429", "#fef3c7", "#fcd34d")
  );
  const cafeSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.35, 0.78)),
    trackMat(new THREE.MeshStandardMaterial({ map: cafeSignTex, roughness: 0.45 }))
  );
  cafeSign.position.set(0, 2.75, 1.38);
  cafeGroup.add(cafeSign);

  // Wooden counter + stainless espresso machine + brass coffee kettle + iced coffee jars + cups
  const cafeCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.0, 0.92, 0.72)), woodWallMat);
  cafeCounter.position.set(0, 0.6, 0.82);
  cafeGroup.add(cafeCounter);
  const cafeTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.12, 0.08, 0.86)), teakMat);
  cafeTop.position.set(0, 1.09, 0.82);
  cafeGroup.add(cafeTop);

  // Espresso / coffee brewer machine (local x = -0.85, z = 0.78)
  const machineBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.48, 0.4)), steelMat);
  machineBody.position.set(-0.85, 1.36, 0.78);
  const machineCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.08, 0.42)), brassMat);
  machineCap.position.set(-0.85, 1.62, 0.78);
  cafeGroup.add(machineBody, machineCap);

  // Brass pour-over kettle (local x = -0.18, z = 0.84)
  const kettle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 0.24, 12)), brassMat);
  kettle.position.set(-0.18, 1.25, 0.84);
  cafeGroup.add(kettle);

  // Steaming hot ceramic cups on counter (local x = 0.28..0.85)
  for (const cx of [0.28, 0.56, 0.86]) {
    const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.042, 0.11, 10)), ceramicWhiteMat);
    cup.position.set(cx, 1.18, 0.9);
    cafeGroup.add(cup);
  }
  // Iced coffee dispenser glass jar
  const jarGlass = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.34, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x523118, roughness: 0.2, metalness: 0.2 }))
  );
  jarGlass.position.set(1.22, 1.3, 0.82);
  cafeGroup.add(jarGlass);

  // Menu board on back wall
  const menuPanel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.85, 0.06)), darkWoodMat);
  menuPanel.position.set(0.35, 1.85, -1.12);
  cafeGroup.add(menuPanel);

  // Hanging glowing coffee shop lanterns & fluttering vertical flag
  addKhmerLantern(cafeGroup, -1.35, 2.52, 1.35, 0xfde047, 0.85, 0.2);
  addKhmerLantern(cafeGroup, 1.35, 2.52, 1.35, 0xfbbf24, 0.85, 1.8);
  addShopBanner(cafeGroup, 1.8, 2.45, 1.25, "កាហ្វេ", "#4a2511", "#f0b429", 0.5);

  // Outdoor wooden café table & two stools in front of shop
  const cafeTable = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 16)), teakMat);
  cafeTable.position.set(0.75, 0.68, 2.02);
  const cafeTableLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 0.68, 8)), darkWoodMat);
  cafeTableLeg.position.set(0.75, 0.34, 2.02);
  const guestCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 8)), ceramicWhiteMat);
  guestCup.position.set(0.62, 0.77, 1.98);
  cafeGroup.add(cafeTable, cafeTableLeg, guestCup);
  for (const sx of [0.16, 1.34]) {
    const stool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 10)), bambooMat);
    stool.position.set(sx, 0.18, 2.02);
    cafeGroup.add(stool);
  }
  group.add(cafeGroup);

  // Exact world-space aromatic coffee steam rising directly from kettle & hot cups!
  const [kettleWx, kettleWz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, -0.18, 0.84);
  const [cupWx, cupWz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, 0.48, 0.9);
  addSteamPlume(kettleWx, 1.42, kettleWz, 5, 1.25, 0.18, 0.36, 0xfff8e7, 0.46, 0.62);
  addSteamPlume(cupWx, 1.3, cupWz, 4, 0.95, 0.14, 0.42, 0xfff8e7, 0.38, 0.48);

  // === 4. RICE & SOUP SHOP (ហាងលក់បាយខ្មែរ) RIGHT ===
  const riceX = 4.95;
  const riceZ = -4.35;
  const riceRotY = -0.58;
  const riceGroup = new THREE.Group();
  riceGroup.position.set(riceX, 0, riceZ);
  riceGroup.rotation.y = riceRotY;

  const riceFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.14, 2.8)), teakMat);
  riceFloor.position.set(0, 0.07, 0);
  riceFloor.receiveShadow = true;
  riceGroup.add(riceFloor);

  const riceBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.65, 2.55, 0.18)), creamPlasterMat);
  riceBack.position.set(0, 1.4, -1.25);
  riceGroup.add(riceBack);
  const riceWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.68, 0.85, 0.2)), emeraldMat);
  riceWainscot.position.set(0, 0.55, -1.24);
  riceGroup.add(riceWainscot);

  for (const [cx, cz] of [
    [-1.72, -1.18],
    [1.72, -1.18],
    [-1.72, 1.18],
    [1.72, 1.18],
  ]) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.65, 0.14)), darkWoodMat);
    post.position.set(cx, 1.42, cz);
    riceGroup.add(post);
  }

  const riceRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.9, 1.18, 4)), tileGreenMat);
  riceRoof.rotation.y = Math.PI / 4;
  riceRoof.scale.set(1.1, 1, 0.85);
  riceRoof.position.set(0, 3.24, -0.05);
  riceGroup.add(riceRoof);
  const riceTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.9, 0.1, 0.14)), goldMat);
  riceTrim.position.set(0, 2.68, 1.24);
  riceGroup.add(riceTrim);

  const riceAwning = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.75, 1.1)),
    trackMat(new THREE.MeshStandardMaterial({ map: awningRiceTex, roughness: 0.8, side: THREE.DoubleSide }))
  );
  riceAwning.rotation.x = -Math.PI * 0.33;
  riceAwning.position.set(0, 2.38, 1.62);
  riceGroup.add(riceAwning);

  const riceSignTex = trackTex(
    createKhmerSignTexture("ហាងលក់បាយ", "KHMER RICE & SOUP", "#0f4c3a", "#f0b429", "#fef3c7", "#fde68a")
  );
  const riceSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.4, 0.78)),
    trackMat(new THREE.MeshStandardMaterial({ map: riceSignTex, roughness: 0.45 }))
  );
  riceSign.position.set(0, 2.75, 1.38);
  riceGroup.add(riceSign);

  // Food serving counter
  const riceCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1, 0.92, 0.76)), emeraldMat);
  riceCounter.position.set(0, 0.6, 0.82);
  riceGroup.add(riceCounter);
  const riceTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.22, 0.08, 0.9)), steelMat);
  riceTop.position.set(0, 1.09, 0.82);
  riceGroup.add(riceTop);

  // Big steaming soup cauldron (local x = -0.82, z = 0.82)
  const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.24, 0.36, 16)), steelMat);
  pot.position.set(-0.82, 1.3, 0.82);
  const broth = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.25, 16)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b }))
  );
  broth.rotation.x = -Math.PI / 2;
  broth.position.set(-0.82, 1.49, 0.82);
  riceGroup.add(pot, broth);

  // Stacked bamboo rice steamers (local x = -0.05, z = 0.82)
  for (let s = 0; s < 3; s += 1) {
    const steamer = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14)), bambooMat);
    steamer.position.set(-0.05, 1.2 + s * 0.145, 0.82);
    riceGroup.add(steamer);
  }
  const steamerLid = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.21, 0.12, 14)), bambooMat);
  steamerLid.position.set(-0.05, 1.68, 0.82);
  riceGroup.add(steamerLid);

  // Serving trays with colorful rice dishes & bowls
  for (const [tx, c] of [
    [0.58, 0xeab308],
    [1.02, 0xd97706],
  ] as const) {
    const tray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.08, 0.42)), steelMat);
    tray.position.set(tx, 1.17, 0.84);
    const dish = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.28, 0.06, 0.32)),
      trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.72 }))
    );
    dish.position.set(tx, 1.23, 0.84);
    riceGroup.add(tray, dish);
  }

  addKhmerLantern(riceGroup, -1.4, 2.52, 1.35, 0xf87171, 0.85, 0.9);
  addKhmerLantern(riceGroup, 1.4, 2.52, 1.35, 0xfde047, 0.85, 2.4);
  addShopBanner(riceGroup, -2.25, 2.45, 1.25, "បាយ", "#991b1b", "#f0b429", 1.7);

  // Outdoor dining table & bowls in front of rice shop
  const riceTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.06, 0.78)), teakMat);
  riceTable.position.set(-0.68, 0.68, 2.02);
  for (const [lx, lz] of [
    [-1.12, 1.72],
    [-0.24, 1.72],
    [-1.12, 2.32],
    [-0.24, 2.32],
  ]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.68, 0.06)), darkWoodMat);
    leg.position.set(lx, 0.34, lz);
    riceGroup.add(leg);
  }
  const bowl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), ceramicWhiteMat);
  bowl.position.set(-0.55, 0.8, 1.98);
  const riceMound = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 6)), ceramicWhiteMat);
  riceMound.position.set(-0.55, 0.76, 1.98);
  riceGroup.add(riceTable, bowl, riceMound);
  for (const sx of [-1.25, -0.1]) {
    const stool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 10)), crimsonMat);
    stool.position.set(sx, 0.18, 2.02);
    riceGroup.add(stool);
  }
  group.add(riceGroup);

  // Exact world-space billowing cooking steam rising over cauldron & bamboo steamers!
  const [potWx, potWz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.82, 0.82);
  const [steamerWx, steamerWz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.05, 0.82);
  addSteamPlume(potWx, 1.56, potWz, 6, 1.65, -0.22, 0.34, 0xffffff, 0.5, 0.78);
  addSteamPlume(steamerWx, 1.78, steamerWz, 5, 1.45, -0.15, 0.38, 0xfffdf5, 0.45, 0.68);

  // === 5. FOUR BUSTLING KHMER MARKET STALLS (ផ្សារលក់ដូរ) ===
  const buildMarketStall = (
    x: number,
    z: number,
    rotY: number,
    awningTex: THREE.Texture,
    clothMat: THREE.Material,
    goods: Array<{ dx: number; dz: number; color: number; kind: "basket" | "fruit" | "flower" | "silk" }>
  ): void => {
    const stall = new THREE.Group();
    stall.position.set(x, 0, z);
    stall.rotation.y = rotY;

    // 4 bamboo corner poles
    for (const [px, pz] of [
      [-1.18, -0.58],
      [1.18, -0.58],
      [-1.18, 0.58],
      [1.18, 0.58],
    ]) {
      const h = pz < 0 ? 2.15 : 2.38;
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.05, h, 8)), bambooMat);
      pole.position.set(px, h * 0.5, pz);
      stall.add(pole);
    }

    // Slanted striped canopy
    const canopy = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.72, 1.65)),
      trackMat(new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.78, side: THREE.DoubleSide }))
    );
    canopy.rotation.x = Math.PI * 0.44;
    canopy.position.set(0, 2.28, 0.05);
    stall.add(canopy);

    // Table with woven krama skirt
    const tableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38, 0.07, 0.92)), teakMat);
    tableTop.position.set(0, 0.82, 0.08);
    const skirt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.32, 0.78, 0.84)), clothMat);
    skirt.position.set(0, 0.4, 0.08);
    stall.add(tableTop, skirt);

    // Stocked produce, woven baskets, flowers & rolled silk
    for (const item of goods) {
      const itemMat = trackMat(new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.68 }));
      if (item.kind === "basket") {
        const basket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.16, 0.18, 12)), bambooMat);
        basket.position.set(item.dx, 0.94, item.dz);
        stall.add(basket);
        for (let f = 0; f < 5; f += 1) {
          const ang = (f / 5) * Math.PI * 2;
          const fruit = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 8)), itemMat);
          fruit.position.set(item.dx + Math.cos(ang) * 0.09, 1.04, item.dz + Math.sin(ang) * 0.09);
          stall.add(fruit);
        }
        const topFruit = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 8, 8)), itemMat);
        topFruit.position.set(item.dx, 1.11, item.dz);
        stall.add(topFruit);
      } else if (item.kind === "flower") {
        const vase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.24, 10)), clayMat);
        vase.position.set(item.dx, 0.97, item.dz);
        stall.add(vase);
        for (let b = 0; b < 4; b += 1) {
          const ang = (b / 4) * Math.PI * 2;
          const bloom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 8)), itemMat);
          bloom.position.set(item.dx + Math.cos(ang) * 0.08, 1.18 + (b % 2) * 0.06, item.dz + Math.sin(ang) * 0.08);
          stall.add(bloom);
        }
      } else if (item.kind === "silk") {
        const roll = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.44, 10)), itemMat);
        roll.rotation.z = Math.PI / 2;
        roll.position.set(item.dx, 0.96, item.dz);
        stall.add(roll);
      } else {
        const melon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 10, 8)), itemMat);
        melon.scale.set(1.1, 0.9, 1);
        melon.position.set(item.dx, 0.96, item.dz);
        stall.add(melon);
      }
    }

    addKhmerLantern(stall, -1.0, 2.2, 0.62, 0xfde047, 0.72, x * 0.4);
    addKhmerLantern(stall, 1.0, 2.2, 0.62, 0xf59e0b, 0.72, z * 0.7);
    group.add(stall);
  };

  // Far-left produce stall
  const stallLX = -7.35;
  const stallLZ = -0.95;
  const stallLRot = 1.06;
  buildMarketStall(stallLX, stallLZ, stallLRot, awningMarketATex, kramaRedMat, [
    { dx: -0.7, dz: 0.14, color: 0xf59e0b, kind: "basket" }, // mangoes
    { dx: -0.1, dz: 0.16, color: 0x22c55e, kind: "basket" }, // green limes/coconuts
    { dx: 0.5, dz: 0.14, color: 0xef4444, kind: "basket" },  // dragonfruit / chili
    { dx: 0.92, dz: 0.18, color: 0x84cc16, kind: "fruit" },
  ]);

  // Mid-left lotus flower & silk krama stall
  const stallFLX = -5.45;
  const stallFLZ = 1.65;
  const stallFLRot = 1.24;
  buildMarketStall(stallFLX, stallFLZ, stallFLRot, awningMarketBTex, kramaBlueMat, [
    { dx: -0.72, dz: 0.12, color: 0xf472b6, kind: "flower" }, // lotus
    { dx: -0.18, dz: 0.16, color: 0xfbbf24, kind: "flower" }, // marigolds
    { dx: 0.35, dz: 0.12, color: 0xb91c1c, kind: "silk" },
    { dx: 0.85, dz: 0.14, color: 0x0f766e, kind: "silk" },
  ]);

  // Far-right tropical fruit & vegetable stall
  const stallRX = 7.35;
  const stallRZ = -0.95;
  const stallRRot = -1.06;
  buildMarketStall(stallRX, stallRZ, stallRRot, awningMarketBTex, kramaGreenMat, [
    { dx: -0.72, dz: 0.14, color: 0xfacc15, kind: "basket" }, // bananas
    { dx: -0.12, dz: 0.16, color: 0x15803d, kind: "fruit" },  // watermelons
    { dx: 0.48, dz: 0.14, color: 0xf97316, kind: "basket" },  // oranges/pumpkins
    { dx: 0.92, dz: 0.18, color: 0x4ade80, kind: "basket" },  // fresh greens
  ]);

  // Mid-right spice & snack stall
  buildMarketStall(5.45, 1.65, -1.24, awningMarketATex, kramaRedMat, [
    { dx: -0.68, dz: 0.14, color: 0xef4444, kind: "basket" },
    { dx: -0.12, dz: 0.16, color: 0xfbbf24, kind: "basket" },
    { dx: 0.45, dz: 0.12, color: 0xea580c, kind: "silk" },
    { dx: 0.88, dz: 0.15, color: 0x22c55e, kind: "fruit" },
  ]);

  // === 6. OVERHEAD SWAYING KHMER LANTERN & PENNANT GARLANDS ===
  const addGarland = (
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    sag: number,
    items: number,
    phaseOffset: number
  ): void => {
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const pts = curve.getPoints(20);
    const lineGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(pts));
    const lineMat = trackMat(new THREE.LineBasicMaterial({ color: 0x3b2314 }));
    group.add(new THREE.Line(lineGeo, lineMat));

    const colors = [0xf59e0b, 0xef4444, 0xfef08a, 0x22c55e];
    for (let i = 1; i < items; i += 1) {
      const t = i / items;
      const pt = curve.getPoint(t);
      const pivot = new THREE.Group();
      pivot.position.copy(pt);
      if (i % 2 === 0) {
        addKhmerLantern(pivot, 0, 0, 0, colors[i % colors.length], 0.56, phaseOffset + i * 0.7);
      } else {
        const pennant = new THREE.Mesh(
          trackGeo(new THREE.ConeGeometry(0.11, 0.24, 3)),
          trackMat(new THREE.MeshBasicMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide }))
        );
        pennant.rotation.x = Math.PI;
        pennant.position.y = -0.14;
        pivot.add(pennant);
      }
      group.add(pivot);
      swayPendants.push({ pivot, phase: phaseOffset + i * 0.65, amp: 0.08 });
    }
  };

  addGarland(new THREE.Vector3(-4.2, 3.0, -3.5), new THREE.Vector3(4.2, 3.0, -3.5), 0.55, 8, 0.2);
  addGarland(new THREE.Vector3(-5.8, 2.75, -0.8), new THREE.Vector3(-2.6, 3.45, -5.2), 0.42, 6, 1.3);
  addGarland(new THREE.Vector3(5.8, 2.75, -0.8), new THREE.Vector3(2.6, 3.45, -5.2), 0.42, 6, 2.4);

  // === 7. SUGAR PALMS, BANANA TREES, BUSHES, CLOUDS, BIRDS & BUTTERFLIES ===
  buildSugarPalmTree(group, helpers, { x: -5.2, z: -8.6, scale: 1.15, leanZ: 0.06, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
  buildSugarPalmTree(group, helpers, { x: 5.2, z: -8.8, scale: 1.18, leanZ: -0.06, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
  buildSugarPalmTree(group, helpers, { x: -9.8, z: -5.6, scale: 1.05, leanZ: 0.08, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
  buildSugarPalmTree(group, helpers, { x: 9.8, z: -5.6, scale: 1.05, leanZ: -0.08, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });

  buildBananaTree(group, helpers, { x: -3.7, z: -7.5, scale: 1.08, stemMat: bananaStemMat, leafMat: bananaLeafMat });
  buildBananaTree(group, helpers, { x: 3.7, z: -7.5, scale: 1.08, stemMat: bananaStemMat, leafMat: bananaLeafMat });
  buildBananaTree(group, helpers, { x: -8.6, z: -3.4, scale: 1.02, stemMat: bananaStemMat, leafMat: bananaLeafMat });
  buildBananaTree(group, helpers, { x: 8.6, z: -3.4, scale: 1.02, stemMat: bananaStemMat, leafMat: bananaLeafMat });

  buildLushBush(group, helpers, { x: -3.3, z: -6.1, scale: 0.95, foliageMat: bushMat, flowerMat: flowerGoldMat });
  buildLushBush(group, helpers, { x: 3.3, z: -6.1, scale: 0.95, foliageMat: bushMat, flowerMat: flowerPinkMat });

  buildFloatingCloud(group, helpers, { baseX: -3.4, y: 5.8, z: -15.2, scale: 1.35, color: 0xffe4b5, speed: 0.015, phase: 0.1 });
  buildFloatingCloud(group, helpers, { baseX: 4.1, y: 6.2, z: -16.0, scale: 1.25, color: 0xfff3d6, speed: 0.012, phase: 0.55 });
  buildSoaringBird(group, helpers, { radius: 6.2, y: 4.9, z: -10.5, speed: 0.34, phase: 0.3, color: 0x2e2320 });
  buildSoaringBird(group, helpers, { radius: 7.0, y: 5.4, z: -11.8, speed: 0.28, phase: 2.2, color: 0x2e2320 });
  buildButterfly(group, helpers, { x: -3.2, y: 1.4, z: -2.6, color: 0xfde047, phase: 0.4 });
  buildButterfly(group, helpers, { x: 3.3, y: 1.55, z: -2.4, color: 0xf472b6, phase: 2.1 });

  // === 8. 11 LIVELY ANIMATED KHMER VILLAGERS WITH EXPRESSIVE GESTURES ===
  const createKhmerVillager = (opts: {
    x: number;
    z: number;
    yaw: number;
    role: AnimatedKhmerVillager["role"];
    phase: number;
    shirtHex: number;
    sarongHex: number;
    skinHex?: number;
    withStrawHat?: boolean;
    withKrama?: "red" | "blue" | "green";
    carryBasket?: boolean;
    scale?: number;
    minX?: number;
    maxX?: number;
    laneZ?: number;
    speed?: number;
  }): void => {
    const root = new THREE.Group();
    root.position.set(opts.x, 0, opts.z);
    root.rotation.y = opts.yaw;
    const sc = opts.scale ?? 1.0;
    root.scale.setScalar(sc);

    addShadowDisc(root, 0, 0, 0.72);

    const body = new THREE.Group();
    root.add(body);

    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.skinHex ?? 0xd8a378, roughness: 0.62 }));
    const shirtMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.shirtHex, roughness: 0.72 }));
    const sarongMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.sarongHex, roughness: 0.78 }));
    const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x201916, roughness: 0.85 }));

    const isSeated = opts.role === "cafe_guest" || opts.role === "rice_guest";

    // Legs
    const legGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.058, isSeated ? 0.36 : 0.56, 8));
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.1, isSeated ? 0.42 : 0.56, 0);
    const lLegMesh = new THREE.Mesh(legGeo, sarongMat);
    lLegMesh.position.y = isSeated ? -0.14 : -0.28;
    leftLeg.add(lLegMesh);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.1, isSeated ? 0.42 : 0.56, 0);
    const rLegMesh = new THREE.Mesh(legGeo, sarongMat);
    rLegMesh.position.y = isSeated ? -0.14 : -0.28;
    rightLeg.add(rLegMesh);
    if (isSeated) {
      leftLeg.rotation.x = -Math.PI * 0.42;
      rightLeg.rotation.x = -Math.PI * 0.42;
    }
    body.add(leftLeg, rightLeg);

    // Torso / shirt + Khmer sampot/sarong waist
    const torsoY = isSeated ? 0.72 : 0.86;
    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.21, 0.52, 10)), shirtMat);
    torso.position.y = torsoY;
    body.add(torso);

    const waist = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.21, 0.22, 0.22, 10)), sarongMat);
    waist.position.y = torsoY - 0.26;
    body.add(waist);

    // Optional traditional Khmer Krama scarf draped around shoulders
    if (opts.withKrama) {
      const km = opts.withKrama === "blue" ? kramaBlueMat : opts.withKrama === "green" ? kramaGreenMat : kramaRedMat;
      const scarf = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.18, 0.042, 6, 14)), km);
      scarf.rotation.x = Math.PI / 2;
      scarf.position.y = torsoY + 0.2;
      body.add(scarf);
    }

    // Head
    const head = new THREE.Group();
    head.position.set(0, torsoY + 0.42, 0);
    const cranium = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.165, 12, 10)), skinMat);
    head.add(cranium);
    const hair = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.172, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      hairMat
    );
    hair.position.y = 0.02;
    head.add(hair);

    // Optional Khmer conical straw hat (មួកស្លឹកត្នោត)
    if (opts.withStrawHat) {
      const hat = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.16, 14)), bambooMat);
      hat.position.y = 0.16;
      head.add(hat);
    }
    body.add(head);

    // Articulated arms
    const armGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.042, 0.44, 8));
    const handGeo = trackGeo(new THREE.SphereGeometry(0.05, 8, 8));

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.24, torsoY + 0.18, 0);
    const lArmMesh = new THREE.Mesh(armGeo, shirtMat);
    lArmMesh.position.y = -0.2;
    const lHand = new THREE.Mesh(handGeo, skinMat);
    lHand.position.y = -0.44;
    leftArm.add(lArmMesh, lHand);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.24, torsoY + 0.18, 0);
    const rArmMesh = new THREE.Mesh(armGeo, shirtMat);
    rArmMesh.position.y = -0.2;
    const rHand = new THREE.Mesh(handGeo, skinMat);
    rHand.position.y = -0.44;
    rightArm.add(rArmMesh, rHand);

    if (opts.carryBasket) {
      const basket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.1, 0.14, 10)), bambooMat);
      basket.position.set(0, -0.5, 0.08);
      rightArm.add(basket);
    }

    body.add(leftArm, rightArm);
    group.add(root);

    villagers.push({
      root,
      body,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      role: opts.role,
      phase: opts.phase,
      baseY: 0,
      baseYaw: opts.yaw,
      minX: opts.minX,
      maxX: opts.maxX,
      laneZ: opts.laneZ,
      speed: opts.speed,
    });
  };

  // Barista standing cleanly behind the coffee counter
  {
    const [bx, bz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, -0.1, 0.12);
    createKhmerVillager({
      x: bx,
      z: bz,
      yaw: cafeRotY,
      role: "barista",
      phase: 0.3,
      shirtHex: 0x7c3f1c,
      sarongHex: 0x3b2a20,
      withKrama: "red",
    });
  }
  // Café guest seated on outer stool facing table
  {
    const [gx, gz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, 1.34, 2.02);
    createKhmerVillager({
      x: gx,
      z: gz,
      yaw: cafeRotY - Math.PI * 0.5,
      role: "cafe_guest",
      phase: 1.5,
      shirtHex: 0x2563eb,
      sarongHex: 0x1e293b,
      withKrama: "blue",
    });
  }
  // Rice shop chef standing behind steaming cauldron
  {
    const [cx, cz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.45, 0.12);
    createKhmerVillager({
      x: cx,
      z: cz,
      yaw: riceRotY,
      role: "chef",
      phase: 2.1,
      shirtHex: 0x0f766e,
      sarongHex: 0x1f2937,
      withKrama: "green",
    });
  }
  // Rice shop diner seated on outer stool
  {
    const [dx, dz] = localToWorldXZ(riceX, riceZ, riceRotY, -1.25, 2.02);
    createKhmerVillager({
      x: dx,
      z: dz,
      yaw: riceRotY + Math.PI * 0.5,
      role: "rice_guest",
      phase: 3.1,
      shirtHex: 0xea580c,
      sarongHex: 0x3b2a20,
    });
  }
  // Far-left produce market vendor (behind stall)
  {
    const [vx, vz] = localToWorldXZ(stallLX, stallLZ, stallLRot, 0, -0.68);
    createKhmerVillager({
      x: vx,
      z: vz,
      yaw: stallLRot,
      role: "vendor_left",
      phase: 0.9,
      shirtHex: 0xb91c1c,
      sarongHex: 0x1e3a5f,
      withStrawHat: true,
      withKrama: "red",
    });
  }
  // Far-right tropical fruit vendor (behind stall)
  {
    const [vx, vz] = localToWorldXZ(stallRX, stallRZ, stallRRot, 0, -0.68);
    createKhmerVillager({
      x: vx,
      z: vz,
      yaw: stallRRot,
      role: "vendor_right",
      phase: 1.8,
      shirtHex: 0x15803d,
      sarongHex: 0x7c2d12,
      withStrawHat: true,
      withKrama: "green",
    });
  }
  // Mid-left flower & silk seller
  {
    const [fx, fz] = localToWorldXZ(stallFLX, stallFLZ, stallFLRot, 0, -0.68);
    createKhmerVillager({
      x: fx,
      z: fz,
      yaw: stallFLRot,
      role: "flower_vendor",
      phase: 2.7,
      shirtHex: 0xec4899,
      sarongHex: 0x4c1d95,
      withStrawHat: true,
    });
  }
  // 4 lively strolling Khmer villagers walking back & forth along rear market lanes
  createKhmerVillager({
    x: -1.8,
    z: -4.2,
    yaw: Math.PI * 0.5,
    role: "stroller",
    phase: 0.2,
    shirtHex: 0xf59e0b,
    sarongHex: 0x1e3a8a,
    withKrama: "red",
    carryBasket: true,
    minX: -2.9,
    maxX: 2.9,
    laneZ: -4.2,
    speed: 0.34,
  });
  createKhmerVillager({
    x: 2.0,
    z: -5.1,
    yaw: -Math.PI * 0.5,
    role: "stroller",
    phase: 1.9,
    shirtHex: 0x0ea5e9,
    sarongHex: 0x3b2a20,
    withStrawHat: true,
    minX: -3.2,
    maxX: 3.2,
    laneZ: -5.1,
    speed: -0.28,
  });
  createKhmerVillager({
    x: -0.8,
    z: -6.3,
    yaw: Math.PI * 0.5,
    role: "stroller",
    phase: 3.4,
    shirtHex: 0xd946ef,
    sarongHex: 0x14532d,
    withKrama: "blue",
    carryBasket: true,
    minX: -3.8,
    maxX: 3.8,
    laneZ: -6.3,
    speed: 0.24,
  });
  createKhmerVillager({
    x: 0.4,
    z: -3.4,
    yaw: -Math.PI * 0.5,
    role: "stroller",
    phase: 4.5,
    shirtHex: 0xef4444,
    sarongHex: 0x1e293b,
    withKrama: "green",
    scale: 0.86,
    minX: -2.2,
    maxX: 2.2,
    laneZ: -3.4,
    speed: -0.38,
  });

  // === UPDATE LOOP (Zero GC allocations) ===
  const update = (timeSec: number): void => {
    for (let i = 0; i < swayingLanterns.length; i += 1) {
      const l = swayingLanterns[i];
      l.pivot.rotation.z = Math.sin(timeSec * 1.45 + l.phase) * l.amp;
      l.pivot.rotation.x = Math.cos(timeSec * 1.1 + l.phase) * (l.amp * 0.45);
    }

    for (let i = 0; i < swayPendants.length; i += 1) {
      const p = swayPendants[i];
      p.pivot.rotation.z = Math.sin(timeSec * 1.7 + p.phase) * p.amp;
    }

    for (let i = 0; i < swayFlags.length; i += 1) {
      const f = swayFlags[i];
      f.mesh.rotation.z = f.baseRotZ + Math.sin(timeSec * 2.1 + f.phase) * 0.14;
      f.mesh.rotation.x = f.baseRotX + Math.cos(timeSec * 1.6 + f.phase) * 0.08;
    }

    for (let i = 0; i < steamParticles.length; i += 1) {
      const s = steamParticles[i];
      const u = (timeSec * s.speed + s.phase) % 1;
      s.mesh.position.x = s.baseX + Math.sin(timeSec * 1.8 + s.phase * 6.28) * 0.09 + s.driftX * u;
      s.mesh.position.y = s.baseY + u * s.rise;
      s.mesh.position.z = s.baseZ + Math.cos(timeSec * 1.4 + s.phase * 5.0) * 0.06;
      const sc = s.baseScale * (0.55 + u * 1.35);
      s.mesh.scale.setScalar(sc);
      s.mat.opacity = Math.sin(u * Math.PI) * s.baseOpacity;
    }

    for (let i = 0; i < villagers.length; i += 1) {
      const v = villagers[i];
      const t = timeSec;
      const ph = v.phase;

      if (v.role === "barista") {
        // Pouring coffee & welcoming wave gesture
        v.body.position.y = Math.sin(t * 2.2 + ph) * 0.018;
        v.head.rotation.y = Math.sin(t * 1.3 + ph) * 0.24;
        v.head.rotation.x = Math.sin(t * 2.0 + ph) * 0.08;
        v.leftArm.rotation.x = -0.65 + Math.sin(t * 2.6 + ph) * 0.22;
        v.leftArm.rotation.z = 0.2;
        v.rightArm.rotation.x = -1.15 + Math.sin(t * 4.2 + ph) * 0.28;
        v.rightArm.rotation.z = -0.25 + Math.cos(t * 2.5 + ph) * 0.14;
      } else if (v.role === "chef") {
        // Ladling steaming soup pot & beckoning diners
        v.body.position.y = Math.sin(t * 2.8 + ph) * 0.022;
        v.body.rotation.y = Math.sin(t * 1.2 + ph) * 0.12;
        v.head.rotation.y = Math.sin(t * 1.6 + ph) * 0.28;
        v.leftArm.rotation.x = -0.95 + Math.sin(t * 3.8 + ph) * 0.28;
        v.leftArm.rotation.z = 0.18 + Math.cos(t * 3.8 + ph) * 0.16;
        v.rightArm.rotation.x = -1.05 + Math.sin(t * 2.9 + ph) * 0.35;
        v.rightArm.rotation.z = -0.22;
      } else if (v.role === "cafe_guest" || v.role === "rice_guest") {
        // Sipping iced coffee / enjoying rice bowl + cheerful nodding
        v.body.position.y = Math.sin(t * 1.8 + ph) * 0.012;
        v.head.rotation.x = Math.sin(t * 1.7 + ph) * 0.14;
        v.head.rotation.y = Math.sin(t * 0.9 + ph) * 0.18;
        const sip = Math.max(0, Math.sin(t * 1.25 + ph));
        v.rightArm.rotation.x = -0.55 - sip * 0.72;
        v.leftArm.rotation.x = -0.45 + Math.sin(t * 1.5 + ph) * 0.12;
      } else if (v.role === "vendor_left" || v.role === "vendor_right" || v.role === "flower_vendor") {
        // Expressive vendor waving & offering market goods warmly
        v.body.position.y = Math.abs(Math.sin(t * 2.1 + ph)) * 0.02;
        v.body.rotation.y = Math.sin(t * 1.1 + ph) * 0.14;
        v.head.rotation.y = Math.sin(t * 1.5 + ph) * 0.32;
        v.rightArm.rotation.x = -1.45 + Math.sin(t * 4.4 + ph) * 0.26;
        v.rightArm.rotation.z = -0.35 + Math.sin(t * 5.2 + ph) * 0.28;
        v.leftArm.rotation.x = -0.68 + Math.sin(t * 2.3 + ph) * 0.24;
      } else if (v.role === "stroller") {
        // Smooth patrolling back and forth with swinging limbs & occasional greeting turn
        const minX = v.minX ?? -2.5;
        const maxX = v.maxX ?? 2.5;
        const span = maxX - minX;
        const sp = Math.abs(v.speed ?? 0.3);
        const dirSign = (v.speed ?? 0.3) >= 0 ? 1 : -1;
        const raw = ((t * sp + ph * 0.5) % (span * 2));
        const forward = raw < span;
        const x = dirSign > 0
          ? (forward ? minX + raw : maxX - (raw - span))
          : (forward ? maxX - raw : minX + (raw - span));
        const movingRight = dirSign > 0 ? forward : !forward;

        v.root.position.x = x;
        v.root.position.z = v.laneZ ?? -4.5;
        v.root.rotation.y = movingRight ? Math.PI * 0.5 : -Math.PI * 0.5;

        const stride = Math.sin(t * 5.6 + ph);
        v.body.position.y = Math.abs(stride) * 0.028;
        v.head.rotation.y = Math.sin(t * 1.4 + ph) * 0.24;
        if (v.leftLeg) v.leftLeg.rotation.x = stride * 0.42;
        if (v.rightLeg) v.rightLeg.rotation.x = -stride * 0.42;
        v.leftArm.rotation.x = -stride * 0.35;
        v.rightArm.rotation.x = stride * 0.26 - 0.18;
      }
    }
  };

  // Run one initial pose tick so frame 0 looks richly alive immediately
  update(0);

  return { update };
}
