import * as THREE from "three";
import {
  buildFloatingCloud,
  buildMountainRange,
  buildSoaringBird,
  type AnimatedStageRegistries,
} from "./buildStory3DKhmerProps";

export interface KoreanMarketStageHelpers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex?: <T extends THREE.Texture>(t: T) => T;
  reg: AnimatedStageRegistries;
}

export interface KoreanMarketStageController {
  update: (timeSec: number) => void;
}

interface AnimatedKoreanVillager {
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
    | "silk_vendor"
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

interface BlossomPetal {
  mesh: THREE.Mesh;
  baseX: number;
  baseZ: number;
  speed: number;
  swayAmp: number;
  phase: number;
  topY: number;
}

interface SwayBranch {
  pivot: THREE.Group;
  phase: number;
  amp: number;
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

function createKoreanFlagstoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Pale warm Korean granite courtyard base (박석)
    ctx.fillStyle = "#5b5f66";
    ctx.fillRect(0, 0, 512, 512);

    const rows = 8;
    const cols = 6;
    const rh = 512 / rows;
    const cw = 512 / cols;
    const tones = ["#8e9299", "#83878e", "#999ca2", "#7b7f86", "#8c8982"];

    for (let r = 0; r < rows; r += 1) {
      const offset = r % 2 === 0 ? 0 : cw * 0.48;
      for (let c = -1; c <= cols; c += 1) {
        const x = c * cw + offset + 3;
        const y = r * rh + 3;
        const w = cw - 6;
        const h = rh - 6;
        const tone = tones[(r * 7 + c * 5 + 24) % tones.length];
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 7);
        ctx.fill();

        ctx.fillStyle = "rgba(255, 248, 238, 0.14)";
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, w - 4, h * 0.34, 5);
        ctx.fill();

        ctx.fillStyle = "rgba(30, 34, 42, 0.18)";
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

function createKoreanSignTexture(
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
    ctx.font = "bold 56px 'Noto Sans KR', 'Apple SD Gothic Neo', 'Noto Sans Khmer', sans-serif";
    ctx.fillText(titleTop, 256, subtitleKm ? 70 : 88);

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

function createHanjiWindowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#fff2cf");
    g.addColorStop(1, "#f7d493");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = "#6e4b2c";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 248);

    ctx.lineWidth = 5;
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
    grad.addColorStop(0, "rgba(24, 22, 32, 0.38)");
    grad.addColorStop(0.6, "rgba(24, 22, 32, 0.14)");
    grad.addColorStop(1, "rgba(24, 22, 32, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a lively, full-screen animated 3D Korean Hanok Street Market stage:
 * - Hero traditional Hanok courtyard house (한옥) center-back with dark giwa clay roof, dancheong trim, hanji doors & onggi jars
 * - Hanok Coffee Shop (한옥 카페) left with espresso bar, ceramic latte cups & rising steam
 * - Korean Rice & Soup Eatery (한식 밥집) right with dolsot cauldron, bowls & billowing cooking steam
 * - Four bustling traditional market stalls (kimchi/produce, hanbok silk & celadon pottery, pears/fruits, street snacks)
 * - Iconic red-blue Cheongsachorong silk lanterns, welcome gate, cherry blossom & ginkgo trees, drifting petals
 * - 11 articulated villagers in hanbok-inspired attire gesturing warmly
 */
export function buildKoreanMarketStage(
  group: THREE.Group,
  helpers: KoreanMarketStageHelpers
): KoreanMarketStageController {
  const { trackGeo, trackMat } = helpers;
  const trackTex = helpers.trackTex ?? ((t: THREE.Texture) => t);

  const villagers: AnimatedKoreanVillager[] = [];
  const swayingLanterns: SwayLantern[] = [];
  const swayFlags: SwayFlag[] = [];
  const steamParticles: SteamParticle[] = [];
  const blossomPetals: BlossomPetal[] = [];
  const swayBranches: SwayBranch[] = [];

  // Shared PBR materials
  const pineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa46d3d, roughness: 0.82, metalness: 0.04 }));
  const darkTimberMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.86, metalness: 0.04 }));
  const giwaTileMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2e3540, roughness: 0.68, metalness: 0.14 }));
  const stoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.9, metalness: 0.04 }));
  const limeWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4eee2, roughness: 0.9, metalness: 0.02 }));
  const dancheongGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2d7a69, roughness: 0.72, metalness: 0.06 }));
  const dancheongRedMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb93832, roughness: 0.7, metalness: 0.08 }));
  const onggiMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b2a1c, roughness: 0.34, metalness: 0.18 }));
  const celadonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x80b3a4, roughness: 0.25, metalness: 0.12 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 }));
  const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd4a44a, roughness: 0.26, metalness: 0.88 }));
  const ceramicWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.05 }));
  const blossomPinkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.74 }));
  const blossomLightMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.7 }));
  const ginkgoGoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf5c542, roughness: 0.72 }));
  const hanjiTex = trackTex(createHanjiWindowTexture());
  const hanjiGlowMat = trackMat(new THREE.MeshBasicMaterial({ map: hanjiTex }));
  const shadowTex = trackTex(createContactShadowTexture());
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
    })
  );

  const awningCafeTex = trackTex(createAwningStripeTexture("#e7dcc9", "#6f4e37"));
  const awningRiceTex = trackTex(createAwningStripeTexture("#a82c2c", "#f6efe1"));
  const awningMarketATex = trackTex(createAwningStripeTexture("#2d6a6a", "#f8eedc"));
  const awningMarketBTex = trackTex(createAwningStripeTexture("#c26d48", "#fcf6ec"));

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

  /** Iconic Korean red-and-blue silk Cheongsachorong (청사초롱) lantern. */
  const addCheongsachorong = (
    parent: THREE.Group,
    x: number,
    y: number,
    z: number,
    scale = 1,
    phase = 0,
    style: "classic" | "paper" = "classic"
  ): void => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    pivot.scale.setScalar(scale);

    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6)), darkTimberMat);
    cord.position.y = -0.08;
    pivot.add(cord);

    if (style === "classic") {
      const topBlue = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 12)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0x3b82f6 }))
      );
      topBlue.position.y = -0.24;
      const botRed = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 12)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xef4444 }))
      );
      botRed.position.y = -0.42;
      const band = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.118, 0.118, 0.03, 12)),
        brassMat
      );
      band.position.y = -0.33;
      const glow = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 8)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xfef3c7 }))
      );
      glow.position.y = -0.33;
      const capTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 12)), darkTimberMat);
      capTop.position.y = -0.14;
      const capBot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 12)), darkTimberMat);
      capBot.position.y = -0.52;
      pivot.add(topBlue, botRed, band, glow, capTop, capBot);
    } else {
      const body = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.12, 0.1, 0.34, 10)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xfff1c9 }))
      );
      body.position.y = -0.32;
      const rimT = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 10)), darkTimberMat);
      rimT.position.y = -0.14;
      const rimB = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 10)), darkTimberMat);
      rimB.position.y = -0.5;
      pivot.add(body, rimT, rimB);
    }

    parent.add(pivot);
    swayingLanterns.push({ pivot, phase, amp: 0.07 });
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
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 6)), darkTimberMat);
    pole.rotation.z = Math.PI / 2;
    pole.position.set(x + 0.24, y, z);
    parent.add(pole);

    const tex = trackTex(createKoreanSignTexture(label, "", bgHex, borderHex, "#fff7ed", "#fde68a"));
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.46, 0.85)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, side: THREE.DoubleSide }))
    );
    mesh.position.set(x + 0.34, y - 0.44, z);
    parent.add(mesh);
    swayFlags.push({ mesh, phase });
  };

  const buildBlossomTree = (
    x: number,
    z: number,
    scale: number,
    kind: "cherry" | "ginkgo",
    phase: number
  ): void => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.18, 1.9, 8)), darkTimberMat);
    trunk.position.y = 0.95;
    trunk.rotation.z = kind === "cherry" ? 0.08 : -0.04;
    tree.add(trunk);

    const canopyPivot = new THREE.Group();
    canopyPivot.position.set(kind === "cherry" ? 0.08 : -0.04, 1.85, 0);
    const primaryMat = kind === "cherry" ? blossomPinkMat : ginkgoGoldMat;
    const secondaryMat = kind === "cherry" ? blossomLightMat : ginkgoGoldMat;
    const blobs: Array<[number, number, number, number, THREE.Material]> = [
      [0, 0.55, 0, 0.72, primaryMat],
      [-0.58, 0.25, 0.18, 0.54, secondaryMat],
      [0.56, 0.32, -0.14, 0.56, primaryMat],
      [0.12, 0.9, 0.25, 0.48, secondaryMat],
      [-0.25, 0.75, -0.32, 0.5, primaryMat],
    ];
    for (const [bx, by, bz, r, m] of blobs) {
      const b = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(r, 12, 10)), m);
      b.position.set(bx, by, bz);
      b.scale.set(1.15, 0.85, 1.0);
      canopyPivot.add(b);
    }
    tree.add(canopyPivot);
    group.add(tree);
    addShadowDisc(group, x, z, 1.65 * scale);
    swayBranches.push({ pivot: canopyPivot, phase, amp: 0.042 });
  };

  /** Reusable curved-roof Korean Hanok building helper. */
  const buildHanokPavilion = (
    x: number,
    z: number,
    rotY: number,
    w: number,
    d: number,
    h: number,
    withOnggi = false
  ): THREE.Group => {
    const hanok = new THREE.Group();
    hanok.position.set(x, 0, z);
    hanok.rotation.y = rotY;

    // Raised granite plinth (기단)
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.45, 0.34, d + 0.45)), stoneMat);
    plinth.position.y = 0.17;
    plinth.receiveShadow = true;
    hanok.add(plinth);

    // Front wooden veranda deck (대청마루)
    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.15, 0.12, 0.72)), pineMat);
    deck.position.set(0, 0.38, d * 0.5 - 0.1);
    hanok.add(deck);

    // Stone entry step (디딤돌)
    const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.18, 0.42)), stoneMat);
    step.position.set(0, 0.09, d * 0.5 + 0.38);
    hanok.add(step);

    // Cream lime-plaster body + dark base dado
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d - 0.35)), limeWallMat);
    body.position.set(0, 0.34 + h * 0.5, -0.15);
    hanok.add(body);

    // Glowing hanji lattice sliding doors across front
    for (const dx of [-w * 0.28, 0, w * 0.28]) {
      const door = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(w * 0.24, h * 0.68)), hanjiGlowMat);
      door.position.set(dx, 0.34 + h * 0.44, d * 0.5 - 0.32);
      hanok.add(door);
    }

    // Pine corner & veranda pillars
    for (const px of [-w * 0.48, -w * 0.16, w * 0.16, w * 0.48]) {
      const pillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.12, h + 0.14, 10)), pineMat);
      pillar.position.set(px, 0.34 + h * 0.5, d * 0.5 - 0.1);
      hanok.add(pillar);
    }

    // Dancheong painted eave beam (celadon green + vermilion red accent bands)
    const eaveBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.55, 0.16, d + 0.55)), dancheongGreenMat);
    eaveBand.position.set(0, 0.34 + h + 0.06, -0.05);
    const eaveAccent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.48, 0.08, d + 0.58)), dancheongRedMat);
    eaveAccent.position.set(0, 0.34 + h - 0.03, -0.05);
    hanok.add(eaveBand, eaveAccent);

    // Curved dark giwa clay tile roof (팔작지붕)
    const roofBase = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 1.48, 4)), giwaTileMat);
    roofBase.rotation.y = Math.PI / 4;
    roofBase.scale.set((w + 1.1) / Math.max(w, d), 1, (d + 1.0) / Math.max(w, d));
    roofBase.position.set(0, 0.34 + h + 0.85, -0.05);
    hanok.add(roofBase);

    const ridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.76, 0.18, 0.24)), giwaTileMat);
    ridge.position.set(0, 0.34 + h + 1.5, -0.05);
    hanok.add(ridge);

    // Optional stone courtyard wall & traditional glazed onggi kimchi jars
    if (withOnggi) {
      for (const [jx, jz, sc] of [
        [-w * 0.62, 0.6, 1.0],
        [-w * 0.72, 0.35, 0.82],
        [-w * 0.54, 0.28, 0.76],
      ] as const) {
        const jar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16 * sc, 0.19 * sc, 0.44 * sc, 12)), onggiMat);
        jar.position.set(jx, 0.22 * sc, jz);
        const lid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.19 * sc, 0.2 * sc, 0.06 * sc, 12)), onggiMat);
        lid.position.set(jx, 0.46 * sc, jz);
        hanok.add(jar, lid);
      }
    }

    addCheongsachorong(hanok, -w * 0.38, 0.34 + h - 0.08, d * 0.5 + 0.16, 0.82, x * 0.3 + 0.4);
    addCheongsachorong(hanok, w * 0.38, 0.34 + h - 0.08, d * 0.5 + 0.16, 0.82, x * 0.3 + 1.7);

    group.add(hanok);
    return hanok;
  };

  // === 1. FULL-SCREEN KOREAN FLAGSTONE COURTYARD & DISTANT MOUNTAINS ===
  const groundTex = trackTex(createKoreanFlagstoneTexture());
  const groundMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(24, 48)),
    trackMat(new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.88, metalness: 0.05 }))
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = 0;
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Subtle darker slate center runner lane
  const centerLane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.8, 18)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6f737a,
        roughness: 0.86,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    )
  );
  centerLane.rotation.x = -Math.PI / 2;
  centerLane.position.set(0, 0.01, -3.5);
  centerLane.receiveShadow = true;
  group.add(centerLane);

  // Misty Korean mountain range (Bukhansan-inspired blue-slate silhouettes)
  buildMountainRange(group, helpers, {
    z: -16.8,
    nearColor: 0x3b4d68,
    farColor: 0x7a7e9e,
    canopyColor: 0x2f435a,
  });

  // === 2. HERO HANOK HOUSE (한옥) CENTER-BACK & FLANKING HANOKS ===
  buildHanokPavilion(0, -8.8, 0, 5.4, 3.2, 2.35, true);
  buildHanokPavilion(-8.2, -9.8, 0.42, 4.1, 2.6, 2.05, false);
  buildHanokPavilion(8.2, -9.8, -0.42, 4.1, 2.6, 2.05, false);

  // Korean courtyard welcome gate (전통시장 · ផ្សារកូរ៉េ) in front of hero hanok
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -5.65);
  for (const px of [-2.45, 2.45]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.14, 3.65, 10)), dancheongRedMat);
    col.position.set(px, 1.82, 0);
    const colBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.3, 0.42)), stoneMat);
    colBase.position.set(px, 0.15, 0);
    gateGroup.add(col, colBase);
  }
  const gateBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.22, 0.28)), dancheongGreenMat);
  gateBeam.position.set(0, 3.56, 0);
  const gateRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 0.2, 1.0)), giwaTileMat);
  gateRoof.position.set(0, 3.84, 0);
  const gateSignTex = trackTex(
    createKoreanSignTexture("한옥 전통시장", "ផ្សារភូមិកូរ៉េ", "#283044", "#e6b85c", "#fff7ed", "#fde68a")
  );
  const gateSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.65, 0.82)),
    trackMat(new THREE.MeshStandardMaterial({ map: gateSignTex, roughness: 0.5 }))
  );
  gateSign.position.set(0, 3.22, 0.16);
  gateGroup.add(gateBeam, gateRoof, gateSign);
  addCheongsachorong(gateGroup, -1.75, 3.46, 0.35, 0.88, 0.2);
  addCheongsachorong(gateGroup, 1.75, 3.46, 0.35, 0.88, 1.4);
  group.add(gateGroup);

  // === 3. KOREAN COFFEE SHOP (한옥 카페 · ហាងកាហ្វេកូរ៉េ) LEFT ===
  const cafeX = -4.95;
  const cafeZ = -4.35;
  const cafeRotY = 0.58;
  const cafeGroup = new THREE.Group();
  cafeGroup.position.set(cafeX, 0, cafeZ);
  cafeGroup.rotation.y = cafeRotY;

  const cafeFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.7, 0.14, 2.75)), pineMat);
  cafeFloor.position.set(0, 0.07, 0);
  cafeFloor.receiveShadow = true;
  cafeGroup.add(cafeFloor);

  const cafeBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.55, 2.55, 0.18)), limeWallMat);
  cafeBack.position.set(0, 1.4, -1.25);
  cafeGroup.add(cafeBack);
  const cafeWindow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 1.35)), hanjiGlowMat);
  cafeWindow.position.set(0, 1.75, -1.14);
  cafeGroup.add(cafeWindow);

  for (const [cx, cz] of [
    [-1.7, -1.18],
    [1.7, -1.18],
    [-1.7, 1.18],
    [1.7, 1.18],
  ]) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.65, 0.14)), darkTimberMat);
    post.position.set(cx, 1.42, cz);
    cafeGroup.add(post);
  }

  const cafeRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.85, 1.15, 4)), giwaTileMat);
  cafeRoof.rotation.y = Math.PI / 4;
  cafeRoof.scale.set(1.08, 1, 0.84);
  cafeRoof.position.set(0, 3.22, -0.05);
  cafeGroup.add(cafeRoof);
  const cafeTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.85, 0.1, 0.14)), dancheongGreenMat);
  cafeTrim.position.set(0, 2.68, 1.24);
  cafeGroup.add(cafeTrim);

  const cafeAwning = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.65, 1.1)),
    trackMat(new THREE.MeshStandardMaterial({ map: awningCafeTex, roughness: 0.8, side: THREE.DoubleSide }))
  );
  cafeAwning.rotation.x = -Math.PI * 0.33;
  cafeAwning.position.set(0, 2.38, 1.62);
  cafeGroup.add(cafeAwning);

  const cafeSignTex = trackTex(
    createKoreanSignTexture("한옥 카페", "ហាងកាហ្វេកូរ៉េ", "#3f2e24", "#e5c17d", "#fffaf0", "#fde68a")
  );
  const cafeSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.35, 0.78)),
    trackMat(new THREE.MeshStandardMaterial({ map: cafeSignTex, roughness: 0.45 }))
  );
  cafeSign.position.set(0, 2.75, 1.38);
  cafeGroup.add(cafeSign);

  const cafeCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.0, 0.92, 0.72)), pineMat);
  cafeCounter.position.set(0, 0.6, 0.82);
  const cafeTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.12, 0.08, 0.86)), ceramicWhiteMat);
  cafeTop.position.set(0, 1.09, 0.82);
  cafeGroup.add(cafeCounter, cafeTop);

  // Espresso machine & latte cups
  const machineBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.54, 0.48, 0.4)), steelMat);
  machineBody.position.set(-0.85, 1.36, 0.78);
  const kettle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 0.24, 12)), brassMat);
  kettle.position.set(-0.18, 1.25, 0.84);
  cafeGroup.add(machineBody, kettle);

  for (const cx of [0.28, 0.56, 0.86]) {
    const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.042, 0.11, 10)), ceramicWhiteMat);
    cup.position.set(cx, 1.18, 0.9);
    cafeGroup.add(cup);
  }
  addCheongsachorong(cafeGroup, -1.35, 2.52, 1.35, 0.82, 0.3, "paper");
  addCheongsachorong(cafeGroup, 1.35, 2.52, 1.35, 0.82, 1.8, "classic");
  addShopBanner(cafeGroup, 1.8, 2.45, 1.25, "커피", "#4a3527", "#e5c17d", 0.6);

  const cafeTable = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 16)), pineMat);
  cafeTable.position.set(0.75, 0.68, 2.02);
  const cafeTableLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 0.68, 8)), darkTimberMat);
  cafeTableLeg.position.set(0.75, 0.34, 2.02);
  const guestCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 8)), ceramicWhiteMat);
  guestCup.position.set(0.62, 0.77, 1.98);
  cafeGroup.add(cafeTable, cafeTableLeg, guestCup);
  for (const sx of [0.16, 1.34]) {
    const stool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 10)), darkTimberMat);
    stool.position.set(sx, 0.18, 2.02);
    cafeGroup.add(stool);
  }
  group.add(cafeGroup);

  const [kettleWx, kettleWz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, -0.18, 0.84);
  const [cupWx, cupWz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, 0.48, 0.9);
  addSteamPlume(kettleWx, 1.42, kettleWz, 5, 1.25, 0.18, 0.36, 0xfffaf0, 0.46, 0.62);
  addSteamPlume(cupWx, 1.3, cupWz, 4, 0.95, 0.14, 0.42, 0xfffaf0, 0.38, 0.48);

  // === 4. KOREAN RICE & SOUP EATERY (한식 밥집 · ហាងលក់បាយ) RIGHT ===
  const riceX = 4.95;
  const riceZ = -4.35;
  const riceRotY = -0.58;
  const riceGroup = new THREE.Group();
  riceGroup.position.set(riceX, 0, riceZ);
  riceGroup.rotation.y = riceRotY;

  const riceFloor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.14, 2.8)), pineMat);
  riceFloor.position.set(0, 0.07, 0);
  riceFloor.receiveShadow = true;
  riceGroup.add(riceFloor);

  const riceBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.65, 2.55, 0.18)), limeWallMat);
  riceBack.position.set(0, 1.4, -1.25);
  const riceWindow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 1.35)), hanjiGlowMat);
  riceWindow.position.set(0, 1.75, -1.14);
  riceGroup.add(riceBack, riceWindow);

  for (const [cx, cz] of [
    [-1.72, -1.18],
    [1.72, -1.18],
    [-1.72, 1.18],
    [1.72, 1.18],
  ]) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.65, 0.14)), darkTimberMat);
    post.position.set(cx, 1.42, cz);
    riceGroup.add(post);
  }

  const riceRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.9, 1.18, 4)), giwaTileMat);
  riceRoof.rotation.y = Math.PI / 4;
  riceRoof.scale.set(1.1, 1, 0.85);
  riceRoof.position.set(0, 3.24, -0.05);
  riceGroup.add(riceRoof);
  const riceTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.9, 0.1, 0.14)), dancheongRedMat);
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
    createKoreanSignTexture("한식 밥집", "ហាងលក់បាយ", "#7f2323", "#eab308", "#fffaf0", "#fde68a")
  );
  const riceSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.4, 0.78)),
    trackMat(new THREE.MeshStandardMaterial({ map: riceSignTex, roughness: 0.45 }))
  );
  riceSign.position.set(0, 2.75, 1.38);
  riceGroup.add(riceSign);

  const riceCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1, 0.92, 0.76)), dancheongRedMat);
  riceCounter.position.set(0, 0.6, 0.82);
  const riceTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.22, 0.08, 0.9)), steelMat);
  riceTop.position.set(0, 1.09, 0.82);
  riceGroup.add(riceCounter, riceTop);

  // Bubbling dolsot/tteokbokki soup cauldron (local x = -0.82, z = 0.82)
  const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.24, 0.34, 16)), onggiMat);
  pot.position.set(-0.82, 1.29, 0.82);
  const broth = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.25, 16)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xea580c }))
  );
  broth.rotation.x = -Math.PI / 2;
  broth.position.set(-0.82, 1.47, 0.82);
  riceGroup.add(pot, broth);

  // Stacked wooden Korean rice steamers
  for (let s = 0; s < 3; s += 1) {
    const steamer = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14)), pineMat);
    steamer.position.set(-0.05, 1.2 + s * 0.145, 0.82);
    riceGroup.add(steamer);
  }
  // Serving trays with banchan / bibimbap bowls
  for (const [tx, c] of [
    [0.58, 0xef4444],
    [1.02, 0xf59e0b],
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

  addCheongsachorong(riceGroup, -1.4, 2.52, 1.35, 0.82, 0.9, "classic");
  addCheongsachorong(riceGroup, 1.4, 2.52, 1.35, 0.82, 2.2, "paper");
  addShopBanner(riceGroup, -2.25, 2.45, 1.25, "밥집", "#7f2323", "#f0b429", 1.7);

  const riceTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.06, 0.78)), pineMat);
  riceTable.position.set(-0.68, 0.68, 2.02);
  for (const [lx, lz] of [
    [-1.12, 1.72],
    [-0.24, 1.72],
    [-1.12, 2.32],
    [-0.24, 2.32],
  ]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.68, 0.06)), darkTimberMat);
    leg.position.set(lx, 0.34, lz);
    riceGroup.add(leg);
  }
  const bowl = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)),
    onggiMat
  );
  bowl.position.set(-0.55, 0.8, 1.98);
  riceGroup.add(riceTable, bowl);
  for (const sx of [-1.25, -0.1]) {
    const stool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 10)), dancheongRedMat);
    stool.position.set(sx, 0.18, 2.02);
    riceGroup.add(stool);
  }
  group.add(riceGroup);

  const [potWx, potWz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.82, 0.82);
  const [steamerWx, steamerWz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.05, 0.82);
  addSteamPlume(potWx, 1.54, potWz, 6, 1.65, -0.2, 0.34, 0xffffff, 0.5, 0.78);
  addSteamPlume(steamerWx, 1.74, steamerWz, 5, 1.4, -0.14, 0.38, 0xfffaf0, 0.44, 0.68);

  // === 5. FOUR BUSTLING KOREAN MARKET STALLS (전통시장) ===
  const buildMarketStall = (
    x: number,
    z: number,
    rotY: number,
    awningTex: THREE.Texture,
    skirtColor: number,
    goods: Array<{ dx: number; dz: number; color: number; kind: "jar" | "silk" | "basket" | "celadon" }>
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
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.05, h, 8)), darkTimberMat);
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

    const tableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38, 0.07, 0.92)), pineMat);
    tableTop.position.set(0, 0.82, 0.08);
    const skirt = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.32, 0.78, 0.84)),
      trackMat(new THREE.MeshStandardMaterial({ color: skirtColor, roughness: 0.8 }))
    );
    skirt.position.set(0, 0.4, 0.08);
    stall.add(tableTop, skirt);

    for (const item of goods) {
      if (item.kind === "jar") {
        const jar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.28, 12)), onggiMat);
        jar.position.set(item.dx, 0.99, item.dz);
        stall.add(jar);
      } else if (item.kind === "celadon") {
        const vase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.13, 0.34, 12)), celadonMat);
        vase.position.set(item.dx, 1.02, item.dz);
        stall.add(vase);
      } else if (item.kind === "silk") {
        const roll = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.44, 10)),
          trackMat(new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.68 }))
        );
        roll.rotation.z = Math.PI / 2;
        roll.position.set(item.dx, 0.96, item.dz);
        stall.add(roll);
      } else {
        const basket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.16, 0.16, 12)), pineMat);
        basket.position.set(item.dx, 0.93, item.dz);
        stall.add(basket);
        const fMat = trackMat(new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.62 }));
        for (let f = 0; f < 5; f += 1) {
          const ang = (f / 5) * Math.PI * 2;
          const fruit = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 8)), fMat);
          fruit.position.set(item.dx + Math.cos(ang) * 0.09, 1.03, item.dz + Math.sin(ang) * 0.09);
          stall.add(fruit);
        }
      }
    }

    addCheongsachorong(stall, -1.0, 2.2, 0.62, 0.68, x * 0.4, "classic");
    addCheongsachorong(stall, 1.0, 2.2, 0.62, 0.68, z * 0.7, "paper");
    group.add(stall);
  };

  const stallLX = -7.35;
  const stallLZ = -0.95;
  const stallLRot = 1.06;
  buildMarketStall(stallLX, stallLZ, stallLRot, awningMarketATex, 0x334155, [
    { dx: -0.72, dz: 0.14, color: 0x4b2a1c, kind: "jar" },
    { dx: -0.18, dz: 0.16, color: 0x4b2a1c, kind: "jar" },
    { dx: 0.42, dz: 0.14, color: 0xef4444, kind: "basket" }, // red chili/kimchi
    { dx: 0.92, dz: 0.18, color: 0x84cc16, kind: "basket" }, // napa cabbage
  ]);

  const stallFLX = -5.45;
  const stallFLZ = 1.65;
  const stallFLRot = 1.24;
  buildMarketStall(stallFLX, stallFLZ, stallFLRot, awningMarketBTex, 0x6b2139, [
    { dx: -0.72, dz: 0.12, color: 0xf472b6, kind: "silk" },
    { dx: -0.18, dz: 0.14, color: 0x38bdf8, kind: "silk" },
    { dx: 0.36, dz: 0.12, color: 0x80b3a4, kind: "celadon" },
    { dx: 0.84, dz: 0.14, color: 0x80b3a4, kind: "celadon" },
  ]);

  const stallRX = 7.35;
  const stallRZ = -0.95;
  const stallRRot = -1.06;
  buildMarketStall(stallRX, stallRZ, stallRRot, awningMarketBTex, 0x1e3a5f, [
    { dx: -0.72, dz: 0.14, color: 0xfacc15, kind: "basket" }, // Korean pears
    { dx: -0.14, dz: 0.16, color: 0xef4444, kind: "basket" }, // apples
    { dx: 0.46, dz: 0.14, color: 0xf97316, kind: "basket" }, // persimmons
    { dx: 0.92, dz: 0.18, color: 0x22c55e, kind: "basket" },
  ]);

  buildMarketStall(5.45, 1.65, -1.24, awningMarketATex, 0x2d6a6a, [
    { dx: -0.68, dz: 0.14, color: 0x4b2a1c, kind: "jar" },
    { dx: -0.12, dz: 0.16, color: 0xf59e0b, kind: "basket" },
    { dx: 0.45, dz: 0.12, color: 0xf43f5e, kind: "silk" },
    { dx: 0.88, dz: 0.15, color: 0x80b3a4, kind: "celadon" },
  ]);

  // === 6. OVERHEAD CHEONGSACHORONG LANTERN GARLANDS ===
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
    group.add(new THREE.Line(trackGeo(new THREE.BufferGeometry().setFromPoints(pts)), trackMat(new THREE.LineBasicMaterial({ color: 0x3b2d26 }))));

    for (let i = 1; i < items; i += 1) {
      const pt = curve.getPoint(i / items);
      addCheongsachorong(group, pt.x, pt.y, pt.z, 0.56, phaseOffset + i * 0.7, i % 2 === 0 ? "classic" : "paper");
    }
  };
  addGarland(new THREE.Vector3(-4.2, 3.0, -3.5), new THREE.Vector3(4.2, 3.0, -3.5), 0.52, 8, 0.2);
  addGarland(new THREE.Vector3(-5.8, 2.75, -0.8), new THREE.Vector3(-2.6, 3.45, -5.2), 0.42, 6, 1.3);
  addGarland(new THREE.Vector3(5.8, 2.75, -0.8), new THREE.Vector3(2.6, 3.45, -5.2), 0.42, 6, 2.4);

  // === 7. BLOOMING CHERRY BLOSSOM & GINKGO TREES + CLOUDS, BIRDS & DRIFTING PETALS ===
  buildBlossomTree(-5.2, -8.5, 1.25, "cherry", 0.2);
  buildBlossomTree(5.2, -8.5, 1.22, "ginkgo", 1.5);
  buildBlossomTree(-9.2, -4.6, 1.15, "cherry", 2.4);
  buildBlossomTree(9.2, -4.6, 1.18, "cherry", 3.6);
  buildBlossomTree(-3.4, -6.5, 0.85, "cherry", 0.9);
  buildBlossomTree(3.4, -6.5, 0.85, "ginkgo", 2.8);

  buildFloatingCloud(group, helpers, { baseX: -3.2, y: 5.9, z: -15.2, scale: 1.3, color: 0xfce7f3, speed: 0.015, phase: 0.1 });
  buildFloatingCloud(group, helpers, { baseX: 4.0, y: 6.2, z: -16.0, scale: 1.2, color: 0xfff0f6, speed: 0.012, phase: 0.55 });
  buildSoaringBird(group, helpers, { radius: 6.0, y: 4.9, z: -10.5, speed: 0.34, phase: 0.3, color: 0x2d2c38 });
  buildSoaringBird(group, helpers, { radius: 6.8, y: 5.3, z: -11.8, speed: 0.28, phase: 2.2, color: 0x2d2c38 });

  // 36 gently drifting cherry blossom petals across the full screen
  const petalGeo = trackGeo(new THREE.PlaneGeometry(0.085, 0.055));
  const petalMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfbcfe8, side: THREE.DoubleSide, transparent: true, opacity: 0.86 }));
  for (let i = 0; i < 36; i += 1) {
    const mesh = new THREE.Mesh(petalGeo, petalMat);
    const baseX = -8.5 + ((i * 73) % 170) / 10;
    const baseZ = -8.0 + ((i * 41) % 100) / 10;
    mesh.position.set(baseX, 2.0 + (i % 5) * 0.7, baseZ);
    group.add(mesh);
    blossomPetals.push({
      mesh,
      baseX,
      baseZ,
      speed: 0.14 + (i % 4) * 0.04,
      swayAmp: 0.35 + (i % 3) * 0.18,
      phase: i * 0.53,
      topY: 4.8 + (i % 3) * 0.6,
    });
  }

  // === 8. 11 LIVELY ANIMATED KOREAN VILLAGERS (HANBOK-INSPIRED ATTIRE) ===
  const createKoreanVillager = (opts: {
    x: number;
    z: number;
    yaw: number;
    role: AnimatedKoreanVillager["role"];
    phase: number;
    jeogoriHex: number;
    chimaHex: number;
    skinHex?: number;
    isChima?: boolean;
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

    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.skinHex ?? 0xf0cbb0, roughness: 0.6 }));
    const topMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.jeogoriHex, roughness: 0.72 }));
    const botMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.chimaHex, roughness: 0.76 }));
    const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d181a, roughness: 0.85 }));

    const isSeated = opts.role === "cafe_guest" || opts.role === "rice_guest";

    const legGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.058, isSeated ? 0.36 : 0.56, 8));
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.1, isSeated ? 0.42 : 0.56, 0);
    const lMesh = new THREE.Mesh(legGeo, botMat);
    lMesh.position.y = isSeated ? -0.14 : -0.28;
    leftLeg.add(lMesh);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.1, isSeated ? 0.42 : 0.56, 0);
    const rMesh = new THREE.Mesh(legGeo, botMat);
    rMesh.position.y = isSeated ? -0.14 : -0.28;
    rightLeg.add(rMesh);

    if (isSeated) {
      leftLeg.rotation.x = -Math.PI * 0.42;
      rightLeg.rotation.x = -Math.PI * 0.42;
    }
    body.add(leftLeg, rightLeg);

    const torsoY = isSeated ? 0.72 : 0.88;
    if (opts.isChima && !isSeated) {
      // Bell-shaped hanbok skirt silhouette (치마)
      const skirt = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.66, 14)), botMat);
      skirt.position.y = 0.54;
      body.add(skirt);
    }
    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.21, 0.46, 10)), topMat);
    torso.position.y = torsoY;
    body.add(torso);

    // Traditional white collar & ribbon tie (고름)
    const collar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.14, 0.028, 6, 12)), ceramicWhiteMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = torsoY + 0.22;
    body.add(collar);

    const head = new THREE.Group();
    head.position.set(0, torsoY + 0.41, 0);
    head.add(new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.165, 12, 10)), skinMat));
    const hair = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.172, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      hairMat
    );
    hair.position.y = 0.02;
    head.add(hair);
    body.add(head);

    const armGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.044, 0.44, 8));
    const handGeo = trackGeo(new THREE.SphereGeometry(0.05, 8, 8));

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.24, torsoY + 0.16, 0);
    const lArmMesh = new THREE.Mesh(armGeo, topMat);
    lArmMesh.position.y = -0.2;
    const lHand = new THREE.Mesh(handGeo, skinMat);
    lHand.position.y = -0.44;
    leftArm.add(lArmMesh, lHand);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.24, torsoY + 0.16, 0);
    const rArmMesh = new THREE.Mesh(armGeo, topMat);
    rArmMesh.position.y = -0.2;
    const rHand = new THREE.Mesh(handGeo, skinMat);
    rHand.position.y = -0.44;
    rightArm.add(rArmMesh, rHand);

    if (opts.carryBasket) {
      const basket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.1, 0.14, 10)), pineMat);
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
    createKoreanVillager({ x: bx, z: bz, yaw: cafeRotY, role: "barista", phase: 0.3, jeogoriHex: 0xf8fafc, chimaHex: 0x3f2e24 });
  }
  {
    const [gx, gz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, 1.34, 2.02);
    createKoreanVillager({ x: gx, z: gz, yaw: cafeRotY - Math.PI * 0.5, role: "cafe_guest", phase: 1.5, jeogoriHex: 0xf9a8d4, chimaHex: 0x1e3a5f });
  }
  {
    const [cx, cz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.45, 0.12);
    createKoreanVillager({ x: cx, z: cz, yaw: riceRotY, role: "chef", phase: 2.1, jeogoriHex: 0x2d7a69, chimaHex: 0x1f2937 });
  }
  {
    const [dx, dz] = localToWorldXZ(riceX, riceZ, riceRotY, -1.25, 2.02);
    createKoreanVillager({ x: dx, z: dz, yaw: riceRotY + Math.PI * 0.5, role: "rice_guest", phase: 3.1, jeogoriHex: 0xfbbf24, chimaHex: 0x334155 });
  }
  {
    const [vx, vz] = localToWorldXZ(stallLX, stallLZ, stallLRot, 0, -0.68);
    createKoreanVillager({ x: vx, z: vz, yaw: stallLRot, role: "vendor_left", phase: 0.9, jeogoriHex: 0xe11d48, chimaHex: 0x1e293b, isChima: true });
  }
  {
    const [vx, vz] = localToWorldXZ(stallRX, stallRZ, stallRRot, 0, -0.68);
    createKoreanVillager({ x: vx, z: vz, yaw: stallRRot, role: "vendor_right", phase: 1.8, jeogoriHex: 0x0ea5e9, chimaHex: 0x3b2a20 });
  }
  {
    const [fx, fz] = localToWorldXZ(stallFLX, stallFLZ, stallFLRot, 0, -0.68);
    createKoreanVillager({ x: fx, z: fz, yaw: stallFLRot, role: "silk_vendor", phase: 2.7, jeogoriHex: 0xfce7f3, chimaHex: 0xec4899, isChima: true });
  }
  // 4 strolling villagers in pastel hanbok palettes walking across the hanok market lane
  createKoreanVillager({
    x: -1.8, z: -4.2, yaw: Math.PI * 0.5, role: "stroller", phase: 0.2,
    jeogoriHex: 0xfde68a, chimaHex: 0x2563eb, isChima: true, carryBasket: true,
    minX: -2.9, maxX: 2.9, laneZ: -4.2, speed: 0.34,
  });
  createKoreanVillager({
    x: 2.0, z: -5.1, yaw: -Math.PI * 0.5, role: "stroller", phase: 1.9,
    jeogoriHex: 0x67e8f9, chimaHex: 0x334155,
    minX: -3.2, maxX: 3.2, laneZ: -5.1, speed: -0.28,
  });
  createKoreanVillager({
    x: -0.8, z: -6.3, yaw: Math.PI * 0.5, role: "stroller", phase: 3.4,
    jeogoriHex: 0xfbcfe8, chimaHex: 0x0f766e, isChima: true, carryBasket: true,
    minX: -3.8, maxX: 3.8, laneZ: -6.3, speed: 0.24,
  });
  createKoreanVillager({
    x: 0.4, z: -3.4, yaw: -Math.PI * 0.5, role: "stroller", phase: 4.5,
    jeogoriHex: 0xa7f3d0, chimaHex: 0xbe123c, scale: 0.86,
    minX: -2.2, maxX: 2.2, laneZ: -3.4, speed: -0.38,
  });

  // === ZERO-GC UPDATE LOOP ===
  const update = (timeSec: number): void => {
    for (let i = 0; i < swayingLanterns.length; i += 1) {
      const l = swayingLanterns[i];
      l.pivot.rotation.z = Math.sin(timeSec * 1.4 + l.phase) * l.amp;
      l.pivot.rotation.x = Math.cos(timeSec * 1.05 + l.phase) * (l.amp * 0.4);
    }

    for (let i = 0; i < swayFlags.length; i += 1) {
      const f = swayFlags[i];
      f.mesh.rotation.z = Math.sin(timeSec * 2.1 + f.phase) * 0.14;
      f.mesh.rotation.x = Math.cos(timeSec * 1.6 + f.phase) * 0.08;
    }

    for (let i = 0; i < swayBranches.length; i += 1) {
      const b = swayBranches[i];
      b.pivot.rotation.z = Math.sin(timeSec * 1.05 + b.phase) * b.amp;
      b.pivot.rotation.x = Math.cos(timeSec * 0.8 + b.phase) * (b.amp * 0.5);
    }

    for (let i = 0; i < blossomPetals.length; i += 1) {
      const p = blossomPetals[i];
      const u = (timeSec * p.speed + p.phase) % 1;
      p.mesh.position.y = p.topY * (1 - u) + 0.12;
      p.mesh.position.x = p.baseX + Math.sin(timeSec * 1.5 + p.phase * 4.0) * p.swayAmp + u * 0.85;
      p.mesh.position.z = p.baseZ + Math.cos(timeSec * 1.2 + p.phase * 3.0) * 0.25;
      p.mesh.rotation.x = timeSec * 1.8 + p.phase;
      p.mesh.rotation.y = timeSec * 1.4 + p.phase;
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
      } else if (v.role === "vendor_left" || v.role === "vendor_right" || v.role === "silk_vendor") {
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
