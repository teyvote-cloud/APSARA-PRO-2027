import * as THREE from "three";
import {
  buildFloatingCloud,
  buildLushBush,
  buildMountainRange,
  buildSoaringBird,
  type AnimatedStageRegistries,
} from "./buildStory3DKhmerProps";

export interface AsianMarketStageHelpers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex?: <T extends THREE.Texture>(t: T) => T;
  reg: AnimatedStageRegistries;
}

export interface AsianMarketStageController {
  update: (timeSec: number) => void;
}

interface AnimatedAsianVillager {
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
    | "lantern_vendor"
    | "cafe_guest"
    | "rice_guest"
    | "stroller";
  phase: number;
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

interface SwayBamboo {
  pivot: THREE.Group;
  baseZ: number;
  phase: number;
}

interface FloatingFirefly {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  speed: number;
  phase: number;
}

/** Exact Y-axis rotation helper placing rotated shop/stall props, steam & villagers accurately in world space. */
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

function createAsianHerringboneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5a4636";
    ctx.fillRect(0, 0, 512, 512);

    const rows = 8;
    const cols = 6;
    const rh = 512 / rows;
    const cw = 512 / cols;
    const tones = ["#a87b56", "#9a6f4b", "#b58963", "#8d6545", "#a3744e"];

    for (let r = 0; r < rows; r += 1) {
      const offset = r % 2 === 0 ? 0 : cw * 0.5;
      for (let c = -1; c <= cols; c += 1) {
        const x = c * cw + offset + 3;
        const y = r * rh + 3;
        const w = cw - 6;
        const h = rh - 6;
        ctx.fillStyle = tones[(r * 5 + c * 3 + 24) % tones.length];
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 8);
        ctx.fill();

        ctx.fillStyle = "rgba(255, 238, 200, 0.14)";
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, w - 4, h * 0.34, 5);
        ctx.fill();

        ctx.fillStyle = "rgba(42, 26, 16, 0.2)";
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

function createAsianSignTexture(
  titleTop: string,
  subtitleKm: string,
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

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = textHex;
    ctx.font = "bold 50px 'Plus Jakarta Sans', 'Noto Sans Khmer', sans-serif";
    ctx.fillText(titleTop, 256, subtitleKm ? 68 : 88);

    if (subtitleKm) {
      ctx.fillStyle = subHex;
      ctx.font = "600 28px 'Noto Sans Khmer', 'Kantumruy Pro', sans-serif";
      ctx.fillText(subtitleKm, 256, 126);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
    grad.addColorStop(0, "rgba(26, 20, 14, 0.4)");
    grad.addColorStop(0.6, "rgba(26, 20, 14, 0.16)");
    grad.addColorStop(1, "rgba(26, 20, 14, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a lively, full-screen animated 3D Pan-Asian Heritage Lantern Market stage:
 * - Saffron-ochre & turquoise-shuttered Asian heritage shophouse & flanking courtyard houses
 * - Asian Tea & Coffee House (ASIAN CAFÉ · ហាងកាហ្វេអាស៊ី) left with brass drip brewer & rising steam
 * - Asian Rice & Wok Kitchen (ASIAN RICE · ហាងលក់បាយអាស៊ី) right with broth pot, bamboo steamers & steam
 * - Four bustling outdoor market stalls (tropical fruit, silk lanterns, spices/tea, lotus flowers & snacks)
 * - Overhead catenary jewel-toned silk lantern garlands, swaying bamboo groves, bougainvillea & fireflies
 * - 11 articulated Asian villagers gesturing warmly (barista, chef, vendors, diners & strolling villagers)
 */
export function buildAsianMarketStage(
  group: THREE.Group,
  helpers: AsianMarketStageHelpers
): AsianMarketStageController {
  const { trackGeo, trackMat } = helpers;
  const trackTex = helpers.trackTex ?? ((t: THREE.Texture) => t);

  const villagers: AnimatedAsianVillager[] = [];
  const swayingLanterns: SwayLantern[] = [];
  const swayFlags: SwayFlag[] = [];
  const steamParticles: SteamParticle[] = [];
  const swayingBamboo: SwayBamboo[] = [];
  const fireflies: FloatingFirefly[] = [];

  // Shared PBR Materials
  const ochreWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe3a84f, roughness: 0.86, metalness: 0.03 }));
  const jadeWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b8c7d, roughness: 0.84, metalness: 0.04 }));
  const coralWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97d5e, roughness: 0.86, metalness: 0.03 }));
  const turquoiseMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16787e, roughness: 0.68, metalness: 0.08 }));
  const teakMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x613a20, roughness: 0.84, metalness: 0.04 }));
  const darkWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.88, metalness: 0.04 }));
  const tileBronzeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4c372f, roughness: 0.72, metalness: 0.14 }));
  const clayRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa6442d, roughness: 0.78, metalness: 0.05 }));
  const bambooMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc8a363, roughness: 0.8, metalness: 0.02 }));
  const bambooGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2c7d4b, roughness: 0.72, metalness: 0.04 }));
  const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6a44e, roughness: 0.25, metalness: 0.88 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 }));
  const castIronMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x25282e, roughness: 0.56, metalness: 0.65 }));
  const lacquerRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.42, metalness: 0.14 }));
  const ceramicWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.04 }));
  const bougainvilleaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.72 }));
  const bushMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1b6e3c, roughness: 0.84 }));
  const windowGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffe8a8 }));
  const lotusMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
  const shadowTex = trackTex(createContactShadowTexture());
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
    })
  );

  const awningCafeTex = trackTex(createAwningStripeTexture("#16787e", "#fdf3dd"));
  const awningRiceTex = trackTex(createAwningStripeTexture("#b91c1c", "#fde68a"));
  const awningMarketATex = trackTex(createAwningStripeTexture("#d97706", "#fff8eb"));
  const awningMarketBTex = trackTex(createAwningStripeTexture("#0f766e", "#fef3c7"));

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

  /** Jewel-toned Hoi An style silk lantern (gold, coral, jade, pink, turquoise). */
  const addSilkLantern = (
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    colorHex: number,
    scale = 1,
    phase = 0,
    shape: "oval" | "diamond" = "oval"
  ): void => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    pivot.scale.setScalar(scale);

    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6)), brassMat);
    cord.position.y = -0.08;
    pivot.add(cord);

    const bulbMat = trackMat(new THREE.MeshBasicMaterial({ color: colorHex }));
    const body = shape === "oval"
      ? new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 12, 10)), bulbMat)
      : new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.17, 0)), bulbMat);
    body.position.y = -0.3;
    body.scale.set(0.95, 1.25, 0.95);
    pivot.add(body);

    const capTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.09, 0.045, 10)), darkWoodMat);
    capTop.position.y = -0.11;
    const capBot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.06, 0.045, 10)), darkWoodMat);
    capBot.position.y = -0.49;
    const tassel = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.036, 0.16, 8)), brassMat);
    tassel.rotation.x = Math.PI;
    tassel.position.y = -0.59;
    pivot.add(capTop, capBot, tassel);

    parent.add(pivot);
    swayingLanterns.push({ pivot, phase, amp: 0.08 });
  };

  const addShopBanner = (
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    label: string,
    bgHex: string,
    borderHex: string,
    phase: number
  ): void => {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 6)), teakMat);
    pole.rotation.z = Math.PI / 2;
    pole.position.set(x + 0.24, y, z);
    parent.add(pole);

    const tex = trackTex(createAsianSignTexture(label, "", bgHex, borderHex, "#fff8eb", "#fde68a"));
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.52, 0.8)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65, side: THREE.DoubleSide }))
    );
    mesh.position.set(x + 0.34, y - 0.42, z);
    parent.add(mesh);
    swayFlags.push({ mesh, phase });
  };

  const addBambooCluster = (x: number, z: number, count: number, phaseOffset: number): void => {
    const nodeGeo = trackGeo(new THREE.TorusGeometry(0.08, 0.015, 6, 10));
    for (let i = 0; i < count; i += 1) {
      const h = 3.8 + (i % 3) * 0.85;
      const pivot = new THREE.Group();
      pivot.position.set(x + ((i % 2) - 0.5) * 0.45, 0, z + Math.floor(i / 2) * 0.35);
      const baseZ = (i % 2 === 0 ? 1 : -1) * 0.04;
      pivot.rotation.z = baseZ;
      const stalk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, h, 8)), bambooGreenMat);
      stalk.position.y = h * 0.5;
      pivot.add(stalk);
      for (let n = 1; n <= 3; n += 1) {
        const ring = new THREE.Mesh(nodeGeo, bambooMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = n * 1.05;
        pivot.add(ring);
      }
      group.add(pivot);
      swayingBamboo.push({ pivot, baseZ, phase: phaseOffset + i * 0.7 });
    }
  };

  /** Reusable heritage Pan-Asian shophouse with louvered shutters, balcony & cascading bougainvillea. */
  const buildAsianShophouse = (
    x: number,
    z: number,
    rotY: number,
    w: number,
    h: number,
    d: number,
    wallMat: THREE.Material,
    roofMat: THREE.Material,
    withBougainvillea = false
  ): void => {
    const hg = new THREE.Group();
    hg.position.set(x, 0, z);
    hg.rotation.y = rotY;

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), wallMat);
    body.position.y = h * 0.5;
    hg.add(body);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.14, 0.42, d + 0.14)), teakMat);
    plinth.position.y = 0.21;
    hg.add(plinth);

    // Upper carved teak balcony railing
    const balDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.88, 0.12, 0.56)), teakMat);
    balDeck.position.set(0, h * 0.5, d * 0.5 + 0.24);
    const balRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.88, 0.08, 0.08)), darkWoodMat);
    balRail.position.set(0, h * 0.5 + 0.58, d * 0.5 + 0.48);
    hg.add(balDeck, balRail);
    for (let i = -3; i <= 3; i += 1) {
      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.55, 0.06)), teakMat);
      post.position.set(i * (w * 0.13), h * 0.5 + 0.3, d * 0.5 + 0.48);
      hg.add(post);
    }

    // Glowing doors & louvered turquoise shutters
    for (const wy of [h * 0.26, h * 0.72]) {
      for (const wx of [-w * 0.28, 0, w * 0.28]) {
        const glass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.66, 0.96)), windowGlowMat);
        glass.position.set(wx, wy, d * 0.5 + 0.03);
        const sL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.0, 0.06)), turquoiseMat);
        sL.position.set(wx - 0.44, wy, d * 0.5 + 0.04);
        const sR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 1.0, 0.06)), turquoiseMat);
        sR.position.set(wx + 0.44, wy, d * 0.5 + 0.04);
        hg.add(glass, sL, sR);
      }
    }

    // Sweeping sloped tiled roof + brass ridge finials
    const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 1.55, 4)), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set((w + 1.05) / Math.max(w, d), 1, (d + 0.95) / Math.max(w, d));
    roof.position.y = h + 0.78;
    const ridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.85, 0.16, 0.22)), brassMat);
    ridge.position.y = h + 1.48;
    hg.add(roof, ridge);

    if (withBougainvillea) {
      for (const [bx, by, r] of [
        [-w * 0.44, h * 0.62, 0.56],
        [-w * 0.34, h * 0.42, 0.42],
        [w * 0.44, h * 0.64, 0.54],
        [w * 0.36, h * 0.44, 0.4],
      ] as const) {
        const bush = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 1)), bougainvilleaMat);
        bush.position.set(bx, by, d * 0.5 + 0.28);
        hg.add(bush);
      }
    }

    // Hanging jewel-toned silk lanterns under balcony
    addSilkLantern(hg, -w * 0.36, h * 0.48, d * 0.5 + 0.42, 0xfbbf24, 0.78, x * 0.3, "oval");
    addSilkLantern(hg, 0, h * 0.48, d * 0.5 + 0.42, 0xf472b6, 0.78, x * 0.3 + 1.1, "diamond");
    addSilkLantern(hg, w * 0.36, h * 0.48, d * 0.5 + 0.42, 0x34d399, 0.78, x * 0.3 + 2.2, "oval");

    group.add(hg);
  };

  // === 1. FULL-SCREEN COURTYARD, LOTUS CANAL & DISTANT ASIAN STUPA HILLS ===
  const groundTex = trackTex(createAsianHerringboneTexture());
  const groundMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(24, 48)),
    trackMat(new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.88, metalness: 0.05 }))
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = 0;
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Serene reflecting turquoise stone trough/canal behind welcome gate
  const canal = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(16, 1.15)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1e7a82, roughness: 0.14, metalness: 0.42 }))
  );
  canal.rotation.x = -Math.PI / 2;
  canal.position.set(0, 0.014, -6.55);
  group.add(canal);
  for (const lx of [-2.8, -1.2, 1.4, 3.0]) {
    const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 12)), bushMat);
    pad.position.set(lx, 0.025, -6.55);
    const bloom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 8, 8)), lotusMat);
    bloom.position.set(lx, 0.09, -6.55);
    group.add(pad, bloom);
  }

  buildMountainRange(group, helpers, {
    z: -16.8,
    nearColor: 0x265c59,
    farColor: 0x4d7e8a,
    canopyColor: 0x1d4d48,
  });

  // Distant tiered golden pavilion/stupa silhouette on the horizon
  const stupaGroup = new THREE.Group();
  stupaGroup.position.set(0, 0, -15.2);
  for (let tier = 0; tier < 4; tier += 1) {
    const r = 1.0 - tier * 0.2;
    const tMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r * 0.72, r, 0.9, 8)), brassMat);
    tMesh.position.y = 0.5 + tier * 0.8;
    stupaGroup.add(tMesh);
  }
  const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 1.25, 8)), brassMat);
  spire.position.y = 4.05;
  stupaGroup.add(spire);
  group.add(stupaGroup);

  // === 2. HERO SAFFRON-OCHRE HERITAGE ASIAN HOUSE & FLANKING SHOPHOUSES ===
  buildAsianShophouse(0, -9.8, 0, 5.8, 4.1, 3.0, ochreWallMat, tileBronzeMat, true);
  buildAsianShophouse(-8.4, -9.8, 0.44, 4.5, 3.6, 2.8, jadeWallMat, clayRoofMat, false);
  buildAsianShophouse(8.4, -9.8, -0.44, 4.5, 3.6, 2.8, coralWallMat, tileBronzeMat, true);

  // Ornamental Asian lantern welcome gate (ផ្សារបែបអាស៊ី)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -5.6);
  for (const px of [-2.45, 2.45]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.14, 3.65, 10)), lacquerRedMat);
    col.position.set(px, 1.82, 0);
    const colBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.3, 0.42)), teakMat);
    colBase.position.set(px, 0.15, 0);
    gateGroup.add(col, colBase);
  }
  const gateBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.22, 0.28)), turquoiseMat);
  gateBeam.position.set(0, 3.56, 0);
  const gateRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 0.2, 1.0)), tileBronzeMat);
  gateRoof.position.set(0, 3.84, 0);
  const gateSignTex = trackTex(
    createAsianSignTexture("ASIAN MARKET", "ផ្សារភូមិបែបអាស៊ី", "#7c2d12", "#f5c542", "#fff8eb", "#fde68a")
  );
  const gateSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.65, 0.82)),
    trackMat(new THREE.MeshStandardMaterial({ map: gateSignTex, roughness: 0.48 }))
  );
  gateSign.position.set(0, 3.22, 0.16);
  gateGroup.add(gateBeam, gateRoof, gateSign);
  addSilkLantern(gateGroup, -1.75, 3.46, 0.35, 0xfbbf24, 0.86, 0.2, "oval");
  addSilkLantern(gateGroup, 1.75, 3.46, 0.35, 0xf43f5e, 0.86, 1.5, "diamond");
  group.add(gateGroup);

  // === 3. ASIAN TEA & COFFEE SHOP (ASIAN CAFÉ · ហាងកាហ្វេអាស៊ី) LEFT ===
  const cafeX = -4.95;
  const cafeZ = -4.35;
  const cafeRotY = 0.58;
  const cafeGroup = new THREE.Group();
  cafeGroup.position.set(cafeX, 0, cafeZ);
  cafeGroup.rotation.y = cafeRotY;

  const cafeDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.7, 0.14, 2.75)), teakMat);
  cafeDeck.position.set(0, 0.07, 0);
  cafeGroup.add(cafeDeck);

  const cafeBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.55, 2.55, 0.18)), ochreWallMat);
  cafeBack.position.set(0, 1.4, -1.25);
  const cafeWin = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 1.3)), windowGlowMat);
  cafeWin.position.set(0, 1.72, -1.14);
  cafeGroup.add(cafeBack, cafeWin);

  for (const [cx, cz] of [
    [-1.7, -1.18],
    [1.7, -1.18],
    [-1.7, 1.18],
    [1.7, 1.18],
  ]) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.65, 0.14)), turquoiseMat);
    post.position.set(cx, 1.42, cz);
    cafeGroup.add(post);
  }

  const cafeRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.85, 1.15, 4)), tileBronzeMat);
  cafeRoof.rotation.y = Math.PI / 4;
  cafeRoof.scale.set(1.08, 1, 0.84);
  cafeRoof.position.set(0, 3.22, -0.05);
  const cafeTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.85, 0.12, 0.14)), brassMat);
  cafeTrim.position.set(0, 2.68, 1.24);
  cafeGroup.add(cafeRoof, cafeTrim);

  const cafeAwning = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.65, 1.1)),
    trackMat(new THREE.MeshStandardMaterial({ map: awningCafeTex, roughness: 0.78, side: THREE.DoubleSide }))
  );
  cafeAwning.rotation.x = -Math.PI * 0.33;
  cafeAwning.position.set(0, 2.38, 1.62);
  cafeGroup.add(cafeAwning);

  const cafeSignTex = trackTex(
    createAsianSignTexture("ASIAN CAFÉ", "ហាងកាហ្វេអាស៊ី", "#16787e", "#f5c542", "#fffaf0", "#fde68a")
  );
  const cafeSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.35, 0.78)),
    trackMat(new THREE.MeshStandardMaterial({ map: cafeSignTex, roughness: 0.45 }))
  );
  cafeSign.position.set(0, 2.75, 1.38);
  cafeGroup.add(cafeSign);

  const cafeCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.0, 0.92, 0.72)), turquoiseMat);
  cafeCounter.position.set(0, 0.6, 0.82);
  const cafeTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.12, 0.08, 0.86)), teakMat);
  cafeTop.position.set(0, 1.09, 0.82);
  cafeGroup.add(cafeCounter, cafeTop);

  // Brass drip coffee brewer & teapot
  const machine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.48, 0.4)), steelMat);
  machine.position.set(-0.85, 1.36, 0.78);
  const kettle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 0.24, 12)), brassMat);
  kettle.position.set(-0.18, 1.25, 0.84);
  cafeGroup.add(machine, kettle);
  for (const cx of [0.28, 0.56, 0.86]) {
    const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.042, 0.11, 10)), ceramicWhiteMat);
    cup.position.set(cx, 1.18, 0.9);
    cafeGroup.add(cup);
  }
  addSilkLantern(cafeGroup, -1.35, 2.52, 1.35, 0xfbbf24, 0.82, 0.3, "oval");
  addSilkLantern(cafeGroup, 1.35, 2.52, 1.35, 0xf472b6, 0.82, 1.8, "diamond");
  addShopBanner(cafeGroup, 1.8, 2.45, 1.25, "CAFÉ", "#16787e", "#f5c542", 0.6);

  const cafeTable = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 16)), bambooMat);
  cafeTable.position.set(0.75, 0.68, 2.02);
  const cafeLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 0.68, 8)), teakMat);
  cafeLeg.position.set(0.75, 0.34, 2.02);
  const guestCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 8)), ceramicWhiteMat);
  guestCup.position.set(0.62, 0.77, 1.98);
  cafeGroup.add(cafeTable, cafeLeg, guestCup);
  for (const sx of [0.16, 1.34]) {
    const stool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 10)), bambooMat);
    stool.position.set(sx, 0.18, 2.02);
    cafeGroup.add(stool);
  }
  group.add(cafeGroup);

  const [kettleWx, kettleWz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, -0.18, 0.84);
  const [cupWx, cupWz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, 0.48, 0.9);
  addSteamPlume(kettleWx, 1.42, kettleWz, 5, 1.25, 0.18, 0.36, 0xfffaf0, 0.46, 0.62);
  addSteamPlume(cupWx, 1.3, cupWz, 4, 0.95, 0.14, 0.42, 0xfffaf0, 0.38, 0.48);

  // === 4. ASIAN RICE & WOK KITCHEN (ASIAN RICE · ហាងលក់បាយអាស៊ី) RIGHT ===
  const riceX = 4.95;
  const riceZ = -4.35;
  const riceRotY = -0.58;
  const riceGroup = new THREE.Group();
  riceGroup.position.set(riceX, 0, riceZ);
  riceGroup.rotation.y = riceRotY;

  const riceDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.14, 2.8)), teakMat);
  riceDeck.position.set(0, 0.07, 0);
  riceGroup.add(riceDeck);

  const riceBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.65, 2.55, 0.18)), jadeWallMat);
  riceBack.position.set(0, 1.4, -1.25);
  const riceWin = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 1.3)), windowGlowMat);
  riceWin.position.set(0, 1.72, -1.14);
  riceGroup.add(riceBack, riceWin);

  for (const [cx, cz] of [
    [-1.72, -1.18],
    [1.72, -1.18],
    [-1.72, 1.18],
    [1.72, 1.18],
  ]) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.65, 0.14)), lacquerRedMat);
    post.position.set(cx, 1.42, cz);
    riceGroup.add(post);
  }

  const riceRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.9, 1.18, 4)), clayRoofMat);
  riceRoof.rotation.y = Math.PI / 4;
  riceRoof.scale.set(1.1, 1, 0.85);
  riceRoof.position.set(0, 3.24, -0.05);
  const riceTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.9, 0.12, 0.14)), brassMat);
  riceTrim.position.set(0, 2.68, 1.24);
  riceGroup.add(riceRoof, riceTrim);

  const riceAwning = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.75, 1.1)),
    trackMat(new THREE.MeshStandardMaterial({ map: awningRiceTex, roughness: 0.78, side: THREE.DoubleSide }))
  );
  riceAwning.rotation.x = -Math.PI * 0.33;
  riceAwning.position.set(0, 2.38, 1.62);
  riceGroup.add(riceAwning);

  const riceSignTex = trackTex(
    createAsianSignTexture("ASIAN RICE", "ហាងលក់បាយអាស៊ី", "#991b1b", "#f5c542", "#fffaf0", "#fde68a")
  );
  const riceSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.4, 0.78)),
    trackMat(new THREE.MeshStandardMaterial({ map: riceSignTex, roughness: 0.45 }))
  );
  riceSign.position.set(0, 2.75, 1.38);
  riceGroup.add(riceSign);

  const riceCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1, 0.92, 0.76)), lacquerRedMat);
  riceCounter.position.set(0, 0.6, 0.82);
  const riceTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.22, 0.08, 0.9)), steelMat);
  riceTop.position.set(0, 1.09, 0.82);
  riceGroup.add(riceCounter, riceTop);

  // Brass broth cauldron & cast-iron wok
  const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.24, 0.34, 16)), brassMat);
  pot.position.set(-0.82, 1.29, 0.82);
  const broth = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.25, 16)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b }))
  );
  broth.rotation.x = -Math.PI / 2;
  broth.position.set(-0.82, 1.47, 0.82);
  const wok = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), castIronMat);
  wok.position.set(0.75, 1.31, 0.82);
  riceGroup.add(pot, broth, wok);

  for (let s = 0; s < 3; s += 1) {
    const steamer = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14)), bambooMat);
    steamer.position.set(-0.05, 1.2 + s * 0.145, 0.82);
    riceGroup.add(steamer);
  }
  addSilkLantern(riceGroup, -1.4, 2.52, 1.35, 0x34d399, 0.82, 0.9, "oval");
  addSilkLantern(riceGroup, 1.4, 2.52, 1.35, 0xfbbf24, 0.82, 2.2, "diamond");
  addShopBanner(riceGroup, -2.25, 2.45, 1.25, "RICE", "#991b1b", "#f5c542", 1.7);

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
  const bowl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), ceramicWhiteMat);
  bowl.position.set(-0.55, 0.8, 1.98);
  riceGroup.add(riceTable, bowl);
  for (const sx of [-1.25, -0.1]) {
    const stool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 10)), lacquerRedMat);
    stool.position.set(sx, 0.18, 2.02);
    riceGroup.add(stool);
  }
  group.add(riceGroup);

  const [potWx, potWz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.82, 0.82);
  const [steamerWx, steamerWz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.05, 0.82);
  addSteamPlume(potWx, 1.54, potWz, 6, 1.65, -0.2, 0.34, 0xffffff, 0.5, 0.78);
  addSteamPlume(steamerWx, 1.74, steamerWz, 5, 1.4, -0.14, 0.38, 0xfffaf0, 0.44, 0.68);

  // === 5. FOUR BUSTLING PAN-ASIAN MARKET STALLS ===
  const buildMarketStall = (
    x: number,
    z: number,
    rotY: number,
    awningTex: THREE.Texture,
    skirtColor: number,
    goods: Array<{ dx: number; dz: number; color: number; kind: "basket" | "lantern" | "flower" | "silk" }>
  ): void => {
    const stall = new THREE.Group();
    stall.position.set(x, 0, z);
    stall.rotation.y = rotY;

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

    const canopy = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.72, 1.65)),
      trackMat(new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.78, side: THREE.DoubleSide }))
    );
    canopy.rotation.x = Math.PI * 0.44;
    canopy.position.set(0, 2.28, 0.05);
    stall.add(canopy);

    const tableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38, 0.07, 0.92)), teakMat);
    tableTop.position.set(0, 0.82, 0.08);
    const skirt = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.32, 0.78, 0.84)),
      trackMat(new THREE.MeshStandardMaterial({ color: skirtColor, roughness: 0.8 }))
    );
    skirt.position.set(0, 0.4, 0.08);
    stall.add(tableTop, skirt);

    for (const item of goods) {
      const m = trackMat(new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.65 }));
      if (item.kind === "basket") {
        const basket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.16, 0.16, 12)), bambooMat);
        basket.position.set(item.dx, 0.93, item.dz);
        stall.add(basket);
        for (let f = 0; f < 5; f += 1) {
          const ang = (f / 5) * Math.PI * 2;
          const fruit = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 8)), m);
          fruit.position.set(item.dx + Math.cos(ang) * 0.09, 1.03, item.dz + Math.sin(ang) * 0.09);
          stall.add(fruit);
        }
      } else if (item.kind === "lantern") {
        const glow = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.14, 10, 8)),
          trackMat(new THREE.MeshBasicMaterial({ color: item.color }))
        );
        glow.scale.set(0.95, 1.25, 0.95);
        glow.position.set(item.dx, 1.05, item.dz);
        stall.add(glow);
      } else if (item.kind === "flower") {
        const vase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 10)), teakMat);
        vase.position.set(item.dx, 0.97, item.dz);
        stall.add(vase);
        for (let b = 0; b < 4; b += 1) {
          const ang = (b / 4) * Math.PI * 2;
          const bloom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 8)), m);
          bloom.position.set(item.dx + Math.cos(ang) * 0.08, 1.18 + (b % 2) * 0.06, item.dz + Math.sin(ang) * 0.08);
          stall.add(bloom);
        }
      } else {
        const roll = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.44, 10)), m);
        roll.rotation.z = Math.PI / 2;
        roll.position.set(item.dx, 0.96, item.dz);
        stall.add(roll);
      }
    }
    addSilkLantern(stall, -1.0, 2.2, 0.62, 0xfbbf24, 0.7, x * 0.4, "oval");
    addSilkLantern(stall, 1.0, 2.2, 0.62, 0x2dd4bf, 0.7, z * 0.7, "diamond");
    group.add(stall);
  };

  const stallLX = -7.35;
  const stallLZ = -0.95;
  const stallLRot = 1.06;
  buildMarketStall(stallLX, stallLZ, stallLRot, awningMarketATex, 0x991b1b, [
    { dx: -0.7, dz: 0.14, color: 0xf59e0b, kind: "basket" }, // mangoes
    { dx: -0.1, dz: 0.16, color: 0xef4444, kind: "basket" }, // lychees/dragonfruit
    { dx: 0.48, dz: 0.14, color: 0x84cc16, kind: "basket" }, // starfruit/limes
    { dx: 0.92, dz: 0.16, color: 0x22c55e, kind: "basket" },
  ]);

  const stallFLX = -5.45;
  const stallFLZ = 1.65;
  const stallFLRot = 1.24;
  buildMarketStall(stallFLX, stallFLZ, stallFLRot, awningMarketBTex, 0x0f766e, [
    { dx: -0.7, dz: 0.14, color: 0xfbbf24, kind: "lantern" },
    { dx: -0.14, dz: 0.14, color: 0xf472b6, kind: "lantern" },
    { dx: 0.42, dz: 0.12, color: 0x34d399, kind: "silk" },
    { dx: 0.88, dz: 0.14, color: 0xfb7185, kind: "silk" },
  ]);

  const stallRX = 7.35;
  const stallRZ = -0.95;
  const stallRRot = -1.06;
  buildMarketStall(stallRX, stallRZ, stallRRot, awningMarketBTex, 0x7c2d12, [
    { dx: -0.72, dz: 0.14, color: 0xeab308, kind: "basket" }, // turmeric
    { dx: -0.14, dz: 0.16, color: 0xdc2626, kind: "basket" }, // red spices
    { dx: 0.48, dz: 0.14, color: 0x16a34a, kind: "basket" }, // green tea
    { dx: 0.92, dz: 0.16, color: 0xf97316, kind: "basket" },
  ]);

  buildMarketStall(5.45, 1.65, -1.24, awningMarketATex, 0x1e3a5f, [
    { dx: -0.68, dz: 0.14, color: 0xf472b6, kind: "flower" }, // lotus
    { dx: -0.12, dz: 0.14, color: 0xfde047, kind: "flower" },
    { dx: 0.46, dz: 0.12, color: 0x2dd4bf, kind: "lantern" },
    { dx: 0.9, dz: 0.14, color: 0xf59e0b, kind: "lantern" },
  ]);

  // === 6. JEWEL-TONED SILK LANTERN GARLANDS, BAMBOO, CLOUDS, BIRDS & FIREFLIES ===
  const addLanternGarland = (
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    sag: number,
    items: number,
    phaseOffset: number
  ): void => {
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    group.add(new THREE.Line(trackGeo(new THREE.BufferGeometry().setFromPoints(curve.getPoints(20))), trackMat(new THREE.LineBasicMaterial({ color: 0x3b2314 }))));
    const palette = [0xfbbf24, 0x2dd4bf, 0xf472b6, 0xef4444, 0x34d399];
    for (let i = 1; i < items; i += 1) {
      const pt = curve.getPoint(i / items);
      addSilkLantern(group, pt.x, pt.y, pt.z, palette[i % palette.length], 0.58, phaseOffset + i * 0.7, i % 2 === 0 ? "oval" : "diamond");
    }
  };
  addLanternGarland(new THREE.Vector3(-4.2, 3.0, -3.5), new THREE.Vector3(4.2, 3.0, -3.5), 0.52, 8, 0.2);
  addLanternGarland(new THREE.Vector3(-5.8, 2.75, -0.8), new THREE.Vector3(-2.6, 3.45, -5.2), 0.42, 6, 1.3);
  addLanternGarland(new THREE.Vector3(5.8, 2.75, -0.8), new THREE.Vector3(2.6, 3.45, -5.2), 0.42, 6, 2.4);

  addBambooCluster(-5.4, -7.8, 4, 0.2);
  addBambooCluster(5.4, -7.8, 4, 1.7);
  addBambooCluster(-9.6, -4.6, 3, 2.9);
  addBambooCluster(9.6, -4.6, 3, 4.1);
  buildLushBush(group, helpers, { x: -3.2, z: -6.1, scale: 0.95, foliageMat: bushMat, flowerMat: lotusMat });
  buildLushBush(group, helpers, { x: 3.2, z: -6.1, scale: 0.95, foliageMat: bushMat, flowerMat: lotusMat });

  buildFloatingCloud(group, helpers, { baseX: -3.2, y: 6.0, z: -15.4, scale: 1.3, color: 0xffe4b5, speed: 0.015, phase: 0.1 });
  buildFloatingCloud(group, helpers, { baseX: 4.0, y: 6.3, z: -16.0, scale: 1.2, color: 0xfde68a, speed: 0.012, phase: 0.55 });
  buildSoaringBird(group, helpers, { radius: 6.0, y: 5.0, z: -10.5, speed: 0.34, phase: 0.3, color: 0x262930 });
  buildSoaringBird(group, helpers, { radius: 6.8, y: 5.4, z: -11.8, speed: 0.28, phase: 2.2, color: 0x262930 });

  const ffGeo = trackGeo(new THREE.SphereGeometry(0.044, 6, 6));
  const ffMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  for (let i = 0; i < 20; i += 1) {
    const mesh = new THREE.Mesh(ffGeo, ffMat);
    const bx = -7.5 + ((i * 67) % 150) / 10;
    const by = 0.9 + (i % 5) * 0.55;
    const bz = -6.5 + ((i * 43) % 85) / 10;
    mesh.position.set(bx, by, bz);
    group.add(mesh);
    fireflies.push({ mesh, baseX: bx, baseY: by, baseZ: bz, speed: 0.9 + (i % 4) * 0.2, phase: i * 0.75 });
  }

  // === 7. 11 LIVELY ANIMATED ASIAN VILLAGERS ===
  const createAsianVillager = (opts: {
    x: number;
    z: number;
    yaw: number;
    role: AnimatedAsianVillager["role"];
    phase: number;
    tunicHex: number;
    pantHex: number;
    withConicalHat?: boolean;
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
    root.scale.setScalar(opts.scale ?? 1.0);

    addShadowDisc(root, 0, 0, 0.72);
    const body = new THREE.Group();
    root.add(body);

    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6b992, roughness: 0.6 }));
    const tunicMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.tunicHex, roughness: 0.72 }));
    const pantMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.pantHex, roughness: 0.78 }));
    const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1c1715, roughness: 0.85 }));

    const isSeated = opts.role === "cafe_guest" || opts.role === "rice_guest";

    const legGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.058, isSeated ? 0.36 : 0.56, 8));
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.1, isSeated ? 0.42 : 0.56, 0);
    const lMesh = new THREE.Mesh(legGeo, pantMat);
    lMesh.position.y = isSeated ? -0.14 : -0.28;
    leftLeg.add(lMesh);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.1, isSeated ? 0.42 : 0.56, 0);
    const rMesh = new THREE.Mesh(legGeo, pantMat);
    rMesh.position.y = isSeated ? -0.14 : -0.28;
    rightLeg.add(rMesh);

    if (isSeated) {
      leftLeg.rotation.x = -Math.PI * 0.42;
      rightLeg.rotation.x = -Math.PI * 0.42;
    }
    body.add(leftLeg, rightLeg);

    const torsoY = isSeated ? 0.72 : 0.88;
    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.21, 0.52, 10)), tunicMat);
    torso.position.y = torsoY;
    body.add(torso);

    const head = new THREE.Group();
    head.position.set(0, torsoY + 0.42, 0);
    head.add(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.165, 12, 10)), skinMat));
    const hair = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.172, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      hairMat
    );
    hair.position.y = 0.02;
    head.add(hair);

    if (opts.withConicalHat) {
      const hat = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.16, 14)), bambooMat);
      hat.position.y = 0.16;
      head.add(hat);
    }
    body.add(head);

    const armGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.044, 0.44, 8));
    const handGeo = trackGeo(new THREE.SphereGeometry(0.05, 8, 8));

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.24, torsoY + 0.16, 0);
    const lArmMesh = new THREE.Mesh(armGeo, tunicMat);
    lArmMesh.position.y = -0.2;
    const lHand = new THREE.Mesh(handGeo, skinMat);
    lHand.position.y = -0.44;
    leftArm.add(lArmMesh, lHand);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.24, torsoY + 0.16, 0);
    const rArmMesh = new THREE.Mesh(armGeo, tunicMat);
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
      baseYaw: opts.yaw,
      minX: opts.minX,
      maxX: opts.maxX,
      laneZ: opts.laneZ,
      speed: opts.speed,
    });
  };

  {
    const [bx, bz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, -0.1, 0.12);
    createAsianVillager({ x: bx, z: bz, yaw: cafeRotY, role: "barista", phase: 0.3, tunicHex: 0x16787e, pantHex: 0x1e293b });
  }
  {
    const [gx, gz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, 1.34, 2.02);
    createAsianVillager({ x: gx, z: gz, yaw: cafeRotY - Math.PI * 0.5, role: "cafe_guest", phase: 1.5, tunicHex: 0xf59e0b, pantHex: 0x3b2a20 });
  }
  {
    const [cx, cz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.45, 0.12);
    createAsianVillager({ x: cx, z: cz, yaw: riceRotY, role: "chef", phase: 2.1, tunicHex: 0x991b1b, pantHex: 0x1f2937 });
  }
  {
    const [dx, dz] = localToWorldXZ(riceX, riceZ, riceRotY, -1.25, 2.02);
    createAsianVillager({ x: dx, z: dz, yaw: riceRotY + Math.PI * 0.5, role: "rice_guest", phase: 3.1, tunicHex: 0x0ea5e9, pantHex: 0x334155 });
  }
  {
    const [vx, vz] = localToWorldXZ(stallLX, stallLZ, stallLRot, 0, -0.68);
    createAsianVillager({ x: vx, z: vz, yaw: stallLRot, role: "vendor_left", phase: 0.9, tunicHex: 0xd97706, pantHex: 0x3b2a20, withConicalHat: true });
  }
  {
    const [vx, vz] = localToWorldXZ(stallRX, stallRZ, stallRRot, 0, -0.68);
    createAsianVillager({ x: vx, z: vz, yaw: stallRRot, role: "vendor_right", phase: 1.8, tunicHex: 0x0f766e, pantHex: 0x1e293b, withConicalHat: true });
  }
  {
    const [fx, fz] = localToWorldXZ(stallFLX, stallFLZ, stallFLRot, 0, -0.68);
    createAsianVillager({ x: fx, z: fz, yaw: stallFLRot, role: "lantern_vendor", phase: 2.7, tunicHex: 0xdb2777, pantHex: 0x3b2a20, withConicalHat: true });
  }
  // 4 lively strolling villagers patrolling behind center stage
  createAsianVillager({
    x: -1.8, z: -4.2, yaw: Math.PI * 0.5, role: "stroller", phase: 0.2,
    tunicHex: 0xf59e0b, pantHex: 0x1e3a8a, carryBasket: true,
    minX: -2.9, maxX: 2.9, laneZ: -4.2, speed: 0.34,
  });
  createAsianVillager({
    x: 2.0, z: -5.0, yaw: -Math.PI * 0.5, role: "stroller", phase: 1.9,
    tunicHex: 0x2dd4bf, pantHex: 0x334155, withConicalHat: true,
    minX: -3.2, maxX: 3.2, laneZ: -5.0, speed: -0.28,
  });
  createAsianVillager({
    x: -0.8, z: -7.75, yaw: Math.PI * 0.5, role: "stroller", phase: 3.4,
    tunicHex: 0xf472b6, pantHex: 0x14532d, carryBasket: true,
    minX: -3.8, maxX: 3.8, laneZ: -7.75, speed: 0.24,
  });
  createAsianVillager({
    x: 0.4, z: -3.4, yaw: -Math.PI * 0.5, role: "stroller", phase: 4.5,
    tunicHex: 0xef4444, pantHex: 0x1e293b, scale: 0.86,
    minX: -2.2, maxX: 2.2, laneZ: -3.4, speed: -0.38,
  });

  // === ZERO-GC UPDATE LOOP ===
  const update = (timeSec: number): void => {
    for (let i = 0; i < swayingLanterns.length; i += 1) {
      const l = swayingLanterns[i];
      l.pivot.rotation.z = Math.sin(timeSec * 1.45 + l.phase) * l.amp;
      l.pivot.rotation.x = Math.cos(timeSec * 1.1 + l.phase) * (l.amp * 0.42);
    }

    for (let i = 0; i < swayFlags.length; i += 1) {
      const f = swayFlags[i];
      f.mesh.rotation.z = Math.sin(timeSec * 2.1 + f.phase) * 0.14;
      f.mesh.rotation.x = Math.cos(timeSec * 1.6 + f.phase) * 0.08;
    }

    for (let i = 0; i < swayingBamboo.length; i += 1) {
      const b = swayingBamboo[i];
      b.pivot.rotation.z = b.baseZ + Math.sin(timeSec * 1.15 + b.phase) * 0.045;
    }

    for (let i = 0; i < fireflies.length; i += 1) {
      const f = fireflies[i];
      f.mesh.position.y = f.baseY + Math.sin(timeSec * f.speed + f.phase) * 0.26;
      f.mesh.position.x = f.baseX + Math.cos(timeSec * f.speed * 0.6 + f.phase) * 0.22;
    }

    for (let i = 0; i < steamParticles.length; i += 1) {
      const s = steamParticles[i];
      const u = (timeSec * s.speed + s.phase) % 1;
      s.mesh.position.x = s.baseX + Math.sin(timeSec * 1.8 + s.phase * 6.28) * 0.09 + s.driftX * u;
      s.mesh.position.y = s.baseY + u * s.rise;
      s.mesh.position.z = s.baseZ + Math.cos(timeSec * 1.4 + s.phase * 5.0) * 0.06;
      s.mesh.scale.setScalar(s.baseScale * (0.55 + u * 1.35));
      s.mat.opacity = Math.sin(u * Math.PI) * s.baseOpacity;
    }

    for (let i = 0; i < villagers.length; i += 1) {
      const v = villagers[i];
      const t = timeSec;
      const ph = v.phase;

      if (v.role === "barista") {
        v.body.position.y = Math.sin(t * 2.2 + ph) * 0.018;
        v.head.rotation.y = Math.sin(t * 1.3 + ph) * 0.24;
        v.leftArm.rotation.x = -0.65 + Math.sin(t * 2.6 + ph) * 0.22;
        v.rightArm.rotation.x = -1.15 + Math.sin(t * 4.2 + ph) * 0.28;
        v.rightArm.rotation.z = -0.25 + Math.cos(t * 2.5 + ph) * 0.14;
      } else if (v.role === "chef") {
        v.body.position.y = Math.sin(t * 2.8 + ph) * 0.022;
        v.body.rotation.y = Math.sin(t * 1.2 + ph) * 0.12;
        v.head.rotation.y = Math.sin(t * 1.6 + ph) * 0.28;
        v.leftArm.rotation.x = -0.95 + Math.sin(t * 3.8 + ph) * 0.28;
        v.rightArm.rotation.x = -1.05 + Math.sin(t * 2.9 + ph) * 0.35;
      } else if (v.role === "cafe_guest" || v.role === "rice_guest") {
        v.body.position.y = Math.sin(t * 1.8 + ph) * 0.012;
        v.head.rotation.x = Math.sin(t * 1.7 + ph) * 0.14;
        v.head.rotation.y = Math.sin(t * 0.9 + ph) * 0.18;
        const sip = Math.max(0, Math.sin(t * 1.25 + ph));
        v.rightArm.rotation.x = -0.55 - sip * 0.72;
        v.leftArm.rotation.x = -0.45 + Math.sin(t * 1.5 + ph) * 0.12;
      } else if (v.role === "vendor_left" || v.role === "vendor_right" || v.role === "lantern_vendor") {
        v.body.position.y = Math.abs(Math.sin(t * 2.1 + ph)) * 0.02;
        v.body.rotation.y = Math.sin(t * 1.1 + ph) * 0.14;
        v.head.rotation.y = Math.sin(t * 1.5 + ph) * 0.32;
        v.rightArm.rotation.x = -1.45 + Math.sin(t * 4.4 + ph) * 0.26;
        v.rightArm.rotation.z = -0.35 + Math.sin(t * 5.2 + ph) * 0.28;
        v.leftArm.rotation.x = -0.68 + Math.sin(t * 2.3 + ph) * 0.24;
      } else if (v.role === "stroller") {
        const minX = v.minX ?? -2.5;
        const maxX = v.maxX ?? 2.5;
        const span = maxX - minX;
        const sp = Math.abs(v.speed ?? 0.3);
        const dirSign = (v.speed ?? 0.3) >= 0 ? 1 : -1;
        const raw = (t * sp + ph * 0.5) % (span * 2);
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

  update(0);
  return { update };
}
