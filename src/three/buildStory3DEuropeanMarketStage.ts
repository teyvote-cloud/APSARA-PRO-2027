import * as THREE from "three";
import {
  buildFloatingCloud,
  buildMountainRange,
  buildSoaringBird,
  type AnimatedStageRegistries,
} from "./buildStory3DKhmerProps";

export interface EuropeanMarketStageHelpers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex?: <T extends THREE.Texture>(t: T) => T;
  reg: AnimatedStageRegistries;
}

export interface EuropeanMarketStageController {
  update: (timeSec: number) => void;
}

interface AnimatedEuropeanVillager {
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
  baseYaw: number;
  minX?: number;
  maxX?: number;
  laneZ?: number;
  speed?: number;
}

interface SwayLamp {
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

interface FloatingMote {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  speed: number;
  phase: number;
}

interface FountainDrop {
  mesh: THREE.Mesh;
  angle: number;
  radiusMax: number;
  heightMax: number;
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

function createEuropeanCobbleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5a534c";
    ctx.fillRect(0, 0, 512, 512);

    const rows = 10;
    const cols = 8;
    const rh = 512 / rows;
    const cw = 512 / cols;
    const tones = ["#a89e92", "#9c9286", "#b2a89c", "#8f867b", "#a39689"];

    for (let r = 0; r < rows; r += 1) {
      const offset = r % 2 === 0 ? 0 : cw * 0.5;
      for (let c = -1; c <= cols; c += 1) {
        const x = c * cw + offset + 3;
        const y = r * rh + 3;
        const w = cw - 6;
        const h = rh - 6;
        const tone = tones[(r * 7 + c * 3 + 30) % tones.length];
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 9);
        ctx.fill();

        ctx.fillStyle = "rgba(255, 248, 232, 0.16)";
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, w - 4, h * 0.34, 5);
        ctx.fill();

        ctx.fillStyle = "rgba(38, 30, 24, 0.18)";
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

function createEuropeanSignTexture(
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
    ctx.font = "bold 52px 'Playfair Display', Georgia, serif";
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
    grad.addColorStop(0, "rgba(28, 22, 18, 0.38)");
    grad.addColorStop(0.6, "rgba(28, 22, 18, 0.14)");
    grad.addColorStop(1, "rgba(28, 22, 18, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a lively, full-screen animated 3D European Old-Town Square stage:
 * - Hero pastel half-timbered European townhouse + flanking sage & rose houses with flowerboxes & slate roofs
 * - Graceful stone piazza fountain with animated arcing water jets & shimmering basin
 * - Sidewalk Café (CAFÉ BISTRO · ហាងកាហ្វេ) left with espresso machine, croissants, bistro table & rising coffee steam
 * - European Bistro & Rice eatery (BISTRO & RICE · ហាងលក់បាយ) right with copper pot, trays & billowing cooking steam
 * - Four vibrant market stalls (bakery/produce, tulips & flowers, cheese & fruit, artisan linens)
 * - Sweeping catenary warm Edison festoon lights, potted cypress trees & sunlit drifting motes
 * - 11 articulated European villagers gesturing warmly (barista, chef with toque, diners, vendors & strollers)
 */
export function buildEuropeanMarketStage(
  group: THREE.Group,
  helpers: EuropeanMarketStageHelpers
): EuropeanMarketStageController {
  const { trackGeo, trackMat } = helpers;
  const trackTex = helpers.trackTex ?? ((t: THREE.Texture) => t);

  const villagers: AnimatedEuropeanVillager[] = [];
  const swayLamps: SwayLamp[] = [];
  const swayFlags: SwayFlag[] = [];
  const steamParticles: SteamParticle[] = [];
  const motes: FloatingMote[] = [];
  const fountainDrops: FountainDrop[] = [];

  // Shared PBR Materials
  const stoneLightMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6d0c4, roughness: 0.86, metalness: 0.04 }));
  const stoneTrimMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa8a196, roughness: 0.88, metalness: 0.05 }));
  const ironMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.42, metalness: 0.78 }));
  const timberBeamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x523624, roughness: 0.85, metalness: 0.04 }));
  const slateRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b4859, roughness: 0.68, metalness: 0.14 }));
  const terracottaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb6593d, roughness: 0.78, metalness: 0.05 }));
  const hunterGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f4d3a, roughness: 0.66, metalness: 0.08 }));
  const navyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.68, metalness: 0.08 }));
  const burgundyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c2030, roughness: 0.72, metalness: 0.06 }));
  const brassMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6a44e, roughness: 0.25, metalness: 0.88 }));
  const copperMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc26e44, roughness: 0.28, metalness: 0.86 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 }));
  const marbleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4f0ea, roughness: 0.22, metalness: 0.06 }));
  const ceramicWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.04 }));
  const windowGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffe8b0 }));
  const bulbGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffe296 }));
  const foliageMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2e683b, roughness: 0.78 }));
  const waterMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4ba3c7, roughness: 0.14, metalness: 0.35 }));
  const shadowTex = trackTex(createContactShadowTexture());
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
    })
  );

  const awningCafeTex = trackTex(createAwningStripeTexture("#7c2030", "#faf3e6"));
  const awningBistroTex = trackTex(createAwningStripeTexture("#1e3a5f", "#faf3e6"));
  const awningMarketATex = trackTex(createAwningStripeTexture("#1f6e52", "#fdf6e7"));
  const awningMarketBTex = trackTex(createAwningStripeTexture("#c26434", "#fdf6e7"));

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

  const addStreetLamp = (x: number, z: number, phase = 0): void => {
    const lamp = new THREE.Group();
    lamp.position.set(x, 0, z);
    const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.2, 0.45, 10)), ironMat);
    base.position.y = 0.225;
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.065, 2.75, 8)), ironMat);
    pole.position.y = 1.8;
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 3.2, 0);
    const glass = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.11, 0.34, 6)), bulbGlowMat);
    glass.position.y = 0.14;
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.22, 0.16, 6)), ironMat);
    cap.position.y = 0.38;
    headPivot.add(glass, cap);
    lamp.add(base, pole, headPivot);
    group.add(lamp);
    addShadowDisc(group, x, z, 0.65);
    swayLamps.push({ pivot: headPivot, phase, amp: 0.02 });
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
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 6)), ironMat);
    pole.rotation.z = Math.PI / 2;
    pole.position.set(x + 0.24, y, z);
    parent.add(pole);

    const tex = trackTex(createEuropeanSignTexture(label, "", bgHex, borderHex, "#fff8eb", "#fde68a"));
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.56, 0.56)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, side: THREE.DoubleSide }))
    );
    mesh.position.set(x + 0.34, y - 0.3, z);
    parent.add(mesh);
    swayFlags.push({ mesh, phase });
  };

  const addCypressPlanter = (x: number, z: number, scale = 1): void => {
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.scale.setScalar(scale);
    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.2, 0.42, 10)), terracottaMat);
    pot.position.y = 0.21;
    const crown1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 1.35, 10)), foliageMat);
    crown1.position.y = 1.02;
    const crown2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.22, 0.9, 10)), foliageMat);
    crown2.position.y = 1.55;
    p.add(pot, crown1, crown2);
    group.add(p);
    addShadowDisc(group, x, z, 0.85 * scale);
  };

  /** Reusable European half-timbered townhouse facade with flowerboxes & pitched roof. */
  const buildEuropeanTownhouse = (
    x: number,
    z: number,
    rotY: number,
    w: number,
    h: number,
    d: number,
    wallHex: number,
    roofMat: THREE.Material,
    withClock = false
  ): void => {
    const hGroup = new THREE.Group();
    hGroup.position.set(x, 0, z);
    hGroup.rotation.y = rotY;

    const wallMat = trackMat(new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.88 }));
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), wallMat);
    body.position.y = h * 0.5;
    body.castShadow = true;
    hGroup.add(body);

    // Raised stone plinth
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.14, 0.55, d + 0.14)), stoneTrimMat);
    plinth.position.y = 0.275;
    hGroup.add(plinth);

    // Half-timber cross beams (Fachwerk accent)
    const midBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.08, 0.14, 0.12)), timberBeamMat);
    midBeam.position.set(0, h * 0.48, d * 0.5 + 0.02);
    const topBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.08, 0.16, 0.14)), timberBeamMat);
    topBeam.position.set(0, h - 0.1, d * 0.5 + 0.02);
    hGroup.add(midBeam, topBeam);
    for (const bx of [-w * 0.45, -w * 0.15, w * 0.15, w * 0.45]) {
      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, h, 0.1)), timberBeamMat);
      post.position.set(bx, h * 0.5, d * 0.5 + 0.01);
      hGroup.add(post);
    }

    // Glowing mullioned windows with wooden flowerboxes & red geraniums
    const winRows = [h * 0.3, h * 0.68];
    const winCols = [-w * 0.3, 0, w * 0.3];
    for (const wy of winRows) {
      for (const wx of winCols) {
        const winFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 1.05, 0.08)), ironMat);
        winFrame.position.set(wx, wy, d * 0.5 + 0.03);
        const glass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.62, 0.9)), windowGlowMat);
        glass.position.set(wx, wy, d * 0.5 + 0.08);
        hGroup.add(winFrame, glass);

        // Flowerbox filled with crimson geraniums
        const fbox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.78, 0.18, 0.24)), terracottaMat);
        fbox.position.set(wx, wy - 0.58, d * 0.5 + 0.12);
        const blooms = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.18, 0.18)), burgundyMat);
        blooms.position.set(wx, wy - 0.44, d * 0.5 + 0.12);
        hGroup.add(fbox, blooms);
      }
    }

    // Steep pitched roof
    const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 2.0, 4)), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set((w + 0.8) / Math.max(w, d), 1, (d + 0.7) / Math.max(w, d));
    roof.position.y = h + 0.95;
    hGroup.add(roof);

    // Optional charming clocktower gable rising above center house
    if (withClock) {
      const spire = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 2.2, 1.5)), stoneLightMat);
      spire.position.set(0, h + 1.9, -0.2);
      const clockFace = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.46, 20)), ceramicWhiteMat);
      clockFace.position.set(0, h + 2.2, 0.57);
      const clockRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.48, 0.04, 8, 24)), brassMat);
      clockRing.position.set(0, h + 2.2, 0.57);
      const spireCap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.18, 1.85, 4)), slateRoofMat);
      spireCap.rotation.y = Math.PI / 4;
      spireCap.position.set(0, h + 3.9, -0.2);
      hGroup.add(spire, clockFace, clockRing, spireCap);
    }

    group.add(hGroup);
  };

  // === 1. FULL-SCREEN COBBLESTONE PIAZZA & DISTANT HILLS ===
  const groundTex = trackTex(createEuropeanCobbleTexture());
  const groundMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(24, 48)),
    trackMat(new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.86, metalness: 0.06 }))
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = 0;
  groundMesh.receiveShadow = true;
  group.add(groundMesh);

  // Decorative circular inlaid stone ring around plaza center
  const plazaRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(3.4, 3.85, 48)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd6cfc2,
        roughness: 0.85,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    )
  );
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.set(0, 0.01, -0.8);
  group.add(plazaRing);

  buildMountainRange(group, helpers, {
    z: -17.0,
    nearColor: 0x4b6a5a,
    farColor: 0x7b95ad,
    canopyColor: 0x3b5944,
  });

  // === 2. HERO EUROPEAN TOWNHOUSE + CLOCKTOWER & FLANKING HOUSES ===
  buildEuropeanTownhouse(0, -10.0, 0, 5.8, 4.4, 3.0, 0xf2e1be, terracottaMat, true);
  buildEuropeanTownhouse(-8.4, -9.8, 0.44, 4.5, 3.9, 2.8, 0xcad6c5, slateRoofMat, false);
  buildEuropeanTownhouse(8.4, -9.8, -0.44, 4.5, 3.9, 2.8, 0xe8c8c0, terracottaMat, false);

  // Graceful stone plaza fountain (z = -6.1) with arcing animated water droplets
  const fountain = new THREE.Group();
  fountain.position.set(0, 0, -6.1);
  const fBasin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.45, 1.55, 0.46, 20)), stoneLightMat);
  fBasin.position.y = 0.23;
  const fWater = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.32, 20)), waterMat);
  fWater.rotation.x = -Math.PI / 2;
  fWater.position.y = 0.45;
  const fPedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.34, 1.05, 12)), stoneLightMat);
  fPedestal.position.y = 0.72;
  const fUpperBowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.62, 0.22, 0.24, 16)), stoneLightMat);
  fUpperBowl.position.y = 1.24;
  const fFinial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 10, 8)), stoneTrimMat);
  fFinial.position.y = 1.52;
  fountain.add(fBasin, fWater, fPedestal, fUpperBowl, fFinial);
  group.add(fountain);
  addShadowDisc(group, 0, -6.1, 2.5);

  const dropGeo = trackGeo(new THREE.SphereGeometry(0.055, 8, 6));
  const dropMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.8 }));
  for (let i = 0; i < 16; i += 1) {
    const mesh = new THREE.Mesh(dropGeo, dropMat);
    fountain.add(mesh);
    fountainDrops.push({
      mesh,
      angle: (i / 16) * Math.PI * 2,
      radiusMax: 0.95 + (i % 2) * 0.2,
      heightMax: 0.55 + (i % 3) * 0.14,
      speed: 1.05 + (i % 3) * 0.12,
      phase: i / 16,
    });
  }

  // === 3. EUROPEAN SIDEWALK CAFÉ (CAFÉ BISTRO · ហាងកាហ្វេ) LEFT ===
  const cafeX = -4.95;
  const cafeZ = -4.35;
  const cafeRotY = 0.58;
  const cafeGroup = new THREE.Group();
  cafeGroup.position.set(cafeX, 0, cafeZ);
  cafeGroup.rotation.y = cafeRotY;

  const cafeDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.7, 0.14, 2.75)), stoneTrimMat);
  cafeDeck.position.set(0, 0.07, 0);
  cafeGroup.add(cafeDeck);

  const cafeBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.55, 2.55, 0.18)), stoneLightMat);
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
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.65, 0.14)), hunterGreenMat);
    post.position.set(cx, 1.42, cz);
    cafeGroup.add(post);
  }

  const cafeRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.85, 1.15, 4)), slateRoofMat);
  cafeRoof.rotation.y = Math.PI / 4;
  cafeRoof.scale.set(1.08, 1, 0.84);
  cafeRoof.position.set(0, 3.22, -0.05);
  const cafeTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.85, 0.12, 0.14)), hunterGreenMat);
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
    createEuropeanSignTexture("CAFÉ BISTRO", "ហាងកាហ្វេអ៊ឺរ៉ុប", "#1f4d3a", "#e5be70", "#fffaf0", "#fde68a")
  );
  const cafeSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.35, 0.78)),
    trackMat(new THREE.MeshStandardMaterial({ map: cafeSignTex, roughness: 0.45 }))
  );
  cafeSign.position.set(0, 2.75, 1.38);
  cafeGroup.add(cafeSign);

  const cafeCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.0, 0.92, 0.72)), hunterGreenMat);
  cafeCounter.position.set(0, 0.6, 0.82);
  const cafeTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.12, 0.08, 0.86)), marbleMat);
  cafeTop.position.set(0, 1.09, 0.82);
  cafeGroup.add(cafeCounter, cafeTop);

  // Brass Italian espresso machine & demitasse cups
  const machine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.5, 0.42)), steelMat);
  machine.position.set(-0.85, 1.38, 0.78);
  const machineBrass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.08, 0.44)), brassMat);
  machineBrass.position.set(-0.85, 1.65, 0.78);
  const kettle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.12, 0.24, 12)), brassMat);
  kettle.position.set(-0.18, 1.25, 0.84);
  cafeGroup.add(machine, machineBrass, kettle);

  for (const cx of [0.28, 0.56, 0.86]) {
    const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.042, 0.11, 10)), ceramicWhiteMat);
    cup.position.set(cx, 1.18, 0.9);
    cafeGroup.add(cup);
  }
  addShopBanner(cafeGroup, 1.8, 2.45, 1.25, "CAFÉ", "#7c2030", "#e5be70", 0.6);

  // Round marble bistro table & wrought iron stools
  const bistroTable = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 18)), marbleMat);
  bistroTable.position.set(0.75, 0.69, 2.02);
  const bistroLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.07, 0.68, 8)), ironMat);
  bistroLeg.position.set(0.75, 0.34, 2.02);
  const guestCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.04, 0.11, 8)), ceramicWhiteMat);
  guestCup.position.set(0.62, 0.77, 1.98);
  cafeGroup.add(bistroTable, bistroLeg, guestCup);
  for (const sx of [0.16, 1.34]) {
    const stool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 10)), ironMat);
    stool.position.set(sx, 0.18, 2.02);
    cafeGroup.add(stool);
  }
  group.add(cafeGroup);

  const [kettleWx, kettleWz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, -0.18, 0.84);
  const [cupWx, cupWz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, 0.48, 0.9);
  addSteamPlume(kettleWx, 1.42, kettleWz, 5, 1.25, 0.18, 0.36, 0xfffaf0, 0.46, 0.62);
  addSteamPlume(cupWx, 1.3, cupWz, 4, 0.95, 0.14, 0.42, 0xfffaf0, 0.38, 0.48);

  // === 4. EUROPEAN BISTRO & RICE EATERY (BISTRO & RICE · ហាងលក់បាយ) RIGHT ===
  const riceX = 4.95;
  const riceZ = -4.35;
  const riceRotY = -0.58;
  const riceGroup = new THREE.Group();
  riceGroup.position.set(riceX, 0, riceZ);
  riceGroup.rotation.y = riceRotY;

  const riceDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.14, 2.8)), stoneTrimMat);
  riceDeck.position.set(0, 0.07, 0);
  riceGroup.add(riceDeck);

  const riceBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.65, 2.55, 0.18)), stoneLightMat);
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
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.65, 0.14)), navyMat);
    post.position.set(cx, 1.42, cz);
    riceGroup.add(post);
  }

  const riceRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.9, 1.18, 4)), slateRoofMat);
  riceRoof.rotation.y = Math.PI / 4;
  riceRoof.scale.set(1.1, 1, 0.85);
  riceRoof.position.set(0, 3.24, -0.05);
  const riceTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.9, 0.12, 0.14)), navyMat);
  riceTrim.position.set(0, 2.68, 1.24);
  riceGroup.add(riceRoof, riceTrim);

  const riceAwning = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.75, 1.1)),
    trackMat(new THREE.MeshStandardMaterial({ map: awningBistroTex, roughness: 0.78, side: THREE.DoubleSide }))
  );
  riceAwning.rotation.x = -Math.PI * 0.33;
  riceAwning.position.set(0, 2.38, 1.62);
  riceGroup.add(riceAwning);

  const riceSignTex = trackTex(
    createEuropeanSignTexture("BISTRO & RICE", "ហាងលក់បាយ", "#1e3a5f", "#e5be70", "#fffaf0", "#fde68a")
  );
  const riceSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.4, 0.78)),
    trackMat(new THREE.MeshStandardMaterial({ map: riceSignTex, roughness: 0.45 }))
  );
  riceSign.position.set(0, 2.75, 1.38);
  riceGroup.add(riceSign);

  const riceCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.1, 0.92, 0.76)), navyMat);
  riceCounter.position.set(0, 0.6, 0.82);
  const riceTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.22, 0.08, 0.9)), marbleMat);
  riceTop.position.set(0, 1.09, 0.82);
  riceGroup.add(riceCounter, riceTop);

  // Gleaming copper stew pot & chafing rice tray
  const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.24, 0.34, 16)), copperMat);
  pot.position.set(-0.82, 1.29, 0.82);
  const broth = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.25, 16)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b }))
  );
  broth.rotation.x = -Math.PI / 2;
  broth.position.set(-0.82, 1.47, 0.82);
  riceGroup.add(pot, broth);

  for (const [tx, c] of [
    [-0.05, 0xeab308],
    [0.58, 0xf97316],
    [1.02, 0xfef3c7],
  ] as const) {
    const tray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.08, 0.44)), steelMat);
    tray.position.set(tx, 1.17, 0.84);
    const dish = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.3, 0.06, 0.34)),
      trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.68 }))
    );
    dish.position.set(tx, 1.23, 0.84);
    riceGroup.add(tray, dish);
  }
  addShopBanner(riceGroup, -2.25, 2.45, 1.25, "BISTRO", "#1e3a5f", "#e5be70", 1.7);

  const riceTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.05, 0.78)), marbleMat);
  riceTable.position.set(-0.68, 0.69, 2.02);
  for (const [lx, lz] of [
    [-1.12, 1.72],
    [-0.24, 1.72],
    [-1.12, 2.32],
    [-0.24, 2.32],
  ]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.68, 0.05)), ironMat);
    leg.position.set(lx, 0.34, lz);
    riceGroup.add(leg);
  }
  const bowl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), ceramicWhiteMat);
  bowl.position.set(-0.55, 0.8, 1.98);
  riceGroup.add(riceTable, bowl);
  for (const sx of [-1.25, -0.1]) {
    const stool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.36, 10)), burgundyMat);
    stool.position.set(sx, 0.18, 2.02);
    riceGroup.add(stool);
  }
  group.add(riceGroup);

  const [potWx, potWz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.82, 0.82);
  const [trayWx, trayWz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.05, 0.82);
  addSteamPlume(potWx, 1.54, potWz, 6, 1.65, -0.2, 0.34, 0xffffff, 0.5, 0.78);
  addSteamPlume(trayWx, 1.38, trayWz, 5, 1.35, -0.14, 0.38, 0xfffaf0, 0.44, 0.64);

  // === 5. FOUR EUROPEAN OPEN-AIR MARKET STALLS (MARCHÉ) ===
  const buildMarketStall = (
    x: number,
    z: number,
    rotY: number,
    awningTex: THREE.Texture,
    skirtColor: number,
    goods: Array<{ dx: number; dz: number; color: number; kind: "crate" | "flower" | "cheese" | "linen" }>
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
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.045, h, 8)), ironMat);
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

    const tableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38, 0.07, 0.92)), timberBeamMat);
    tableTop.position.set(0, 0.82, 0.08);
    const skirt = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.32, 0.78, 0.84)),
      trackMat(new THREE.MeshStandardMaterial({ color: skirtColor, roughness: 0.82 }))
    );
    skirt.position.set(0, 0.4, 0.08);
    stall.add(tableTop, skirt);

    for (const item of goods) {
      const m = trackMat(new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.65 }));
      if (item.kind === "crate") {
        const crate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.16, 0.36)), timberBeamMat);
        crate.position.set(item.dx, 0.93, item.dz);
        stall.add(crate);
        for (let f = 0; f < 4; f += 1) {
          const fruit = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 8, 8)), m);
          fruit.position.set(item.dx + (f % 2 === 0 ? -0.1 : 0.1), 1.03, item.dz + (f < 2 ? -0.07 : 0.07));
          stall.add(fruit);
        }
      } else if (item.kind === "flower") {
        const bucket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 10)), steelMat);
        bucket.position.set(item.dx, 0.97, item.dz);
        stall.add(bucket);
        for (let b = 0; b < 4; b += 1) {
          const ang = (b / 4) * Math.PI * 2;
          const bloom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 8, 8)), m);
          bloom.position.set(item.dx + Math.cos(ang) * 0.08, 1.18 + (b % 2) * 0.06, item.dz + Math.sin(ang) * 0.08);
          stall.add(bloom);
        }
      } else if (item.kind === "cheese") {
        const wheel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 14)), m);
        wheel.position.set(item.dx, 0.93, item.dz);
        stall.add(wheel);
      } else {
        const fold = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.12, 0.34)), m);
        fold.position.set(item.dx, 0.92, item.dz);
        stall.add(fold);
      }
    }
    group.add(stall);
  };

  const stallLX = -7.35;
  const stallLZ = -0.95;
  const stallLRot = 1.06;
  buildMarketStall(stallLX, stallLZ, stallLRot, awningMarketATex, 0x3b4859, [
    { dx: -0.7, dz: 0.14, color: 0xd97706, kind: "crate" }, // bread/pastries
    { dx: -0.1, dz: 0.16, color: 0xef4444, kind: "crate" }, // red apples
    { dx: 0.48, dz: 0.14, color: 0xf97316, kind: "crate" }, // oranges
    { dx: 0.92, dz: 0.16, color: 0xeab308, kind: "cheese" },
  ]);

  const stallFLX = -5.45;
  const stallFLZ = 1.65;
  const stallFLRot = 1.24;
  buildMarketStall(stallFLX, stallFLZ, stallFLRot, awningMarketBTex, 0x6b2139, [
    { dx: -0.7, dz: 0.14, color: 0xef4444, kind: "flower" }, // red tulips
    { dx: -0.12, dz: 0.14, color: 0xfacc15, kind: "flower" }, // sunflowers
    { dx: 0.42, dz: 0.14, color: 0xa78bfa, kind: "flower" }, // lavender
    { dx: 0.9, dz: 0.14, color: 0xf472b6, kind: "flower" },
  ]);

  const stallRX = 7.35;
  const stallRZ = -0.95;
  const stallRRot = -1.06;
  buildMarketStall(stallRX, stallRZ, stallRRot, awningMarketBTex, 0x1f4d3a, [
    { dx: -0.72, dz: 0.14, color: 0xf5c542, kind: "cheese" },
    { dx: -0.14, dz: 0.16, color: 0x84cc16, kind: "crate" }, // green pears
    { dx: 0.48, dz: 0.14, color: 0x7c3aed, kind: "crate" }, // grapes
    { dx: 0.92, dz: 0.16, color: 0xfde047, kind: "cheese" },
  ]);

  buildMarketStall(5.45, 1.65, -1.24, awningMarketATex, 0x1e3a5f, [
    { dx: -0.68, dz: 0.14, color: 0xf8fafc, kind: "linen" },
    { dx: -0.12, dz: 0.14, color: 0x60a5fa, kind: "linen" },
    { dx: 0.46, dz: 0.14, color: 0xfda4af, kind: "linen" },
    { dx: 0.9, dz: 0.14, color: 0xfde68a, kind: "cheese" },
  ]);

  // === 6. STREET LAMPS, OVERHEAD FESTOON STRING LIGHTS & CYPRESS PLANTERS ===
  addStreetLamp(-3.0, -5.2, 0.2);
  addStreetLamp(3.0, -5.2, 1.3);
  addStreetLamp(-4.2, 0.4, 2.1);
  addStreetLamp(4.2, 0.4, 3.0);

  const addFestoon = (p1: THREE.Vector3, p2: THREE.Vector3, sag: number, bulbs: number): void => {
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    mid.y -= sag;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    group.add(new THREE.Line(trackGeo(new THREE.BufferGeometry().setFromPoints(curve.getPoints(20))), trackMat(new THREE.LineBasicMaterial({ color: 0x26292e }))));
    const bulbGeo = trackGeo(new THREE.SphereGeometry(0.065, 8, 8));
    for (let i = 1; i < bulbs; i += 1) {
      const pt = curve.getPoint(i / bulbs);
      const bulb = new THREE.Mesh(bulbGeo, bulbGlowMat);
      bulb.position.copy(pt);
      bulb.position.y -= 0.06;
      group.add(bulb);
    }
  };
  addFestoon(new THREE.Vector3(-4.2, 3.0, -3.5), new THREE.Vector3(4.2, 3.0, -3.5), 0.5, 11);
  addFestoon(new THREE.Vector3(-5.8, 2.75, -0.8), new THREE.Vector3(-3.0, 3.35, -5.2), 0.4, 8);
  addFestoon(new THREE.Vector3(5.8, 2.75, -0.8), new THREE.Vector3(3.0, 3.35, -5.2), 0.4, 8);

  addCypressPlanter(-3.5, -8.1, 1.25);
  addCypressPlanter(3.5, -8.1, 1.25);
  addCypressPlanter(-6.5, -7.2, 1.1);
  addCypressPlanter(6.5, -7.2, 1.1);
  addCypressPlanter(-2.3, -6.2, 0.85);
  addCypressPlanter(2.3, -6.2, 0.85);

  buildFloatingCloud(group, helpers, { baseX: -3.2, y: 6.2, z: -15.5, scale: 1.35, color: 0xfff5e6, speed: 0.015, phase: 0.1 });
  buildFloatingCloud(group, helpers, { baseX: 4.1, y: 6.6, z: -16.2, scale: 1.2, color: 0xffffff, speed: 0.012, phase: 0.55 });
  buildSoaringBird(group, helpers, { radius: 6.2, y: 5.2, z: -10.8, speed: 0.34, phase: 0.3, color: 0x2c3442 });
  buildSoaringBird(group, helpers, { radius: 7.0, y: 5.6, z: -12.0, speed: 0.28, phase: 2.2, color: 0x2c3442 });

  // Soft sunlit floating golden dust motes
  const moteGeo = trackGeo(new THREE.SphereGeometry(0.036, 6, 6));
  const moteMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.6 }));
  for (let i = 0; i < 24; i += 1) {
    const mesh = new THREE.Mesh(moteGeo, moteMat);
    const bx = -7.5 + ((i * 67) % 150) / 10;
    const by = 0.8 + (i % 5) * 0.55;
    const bz = -6.5 + ((i * 43) % 85) / 10;
    mesh.position.set(bx, by, bz);
    group.add(mesh);
    motes.push({ mesh, baseX: bx, baseY: by, baseZ: bz, speed: 0.65 + (i % 4) * 0.15, phase: i * 0.7 });
  }

  // === 7. 11 LIVELY ANIMATED EUROPEAN TOWNSPEOPLE ===
  const createEuropeanVillager = (opts: {
    x: number;
    z: number;
    yaw: number;
    role: AnimatedEuropeanVillager["role"];
    phase: number;
    coatHex: number;
    trouserHex: number;
    withChefHat?: boolean;
    withBeret?: number;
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

    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1ccb3, roughness: 0.6 }));
    const coatMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.coatHex, roughness: 0.74 }));
    const pantsMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.trouserHex, roughness: 0.78 }));
    const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b3322, roughness: 0.86 }));

    const isSeated = opts.role === "cafe_guest" || opts.role === "rice_guest";

    const legGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.058, isSeated ? 0.36 : 0.56, 8));
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.1, isSeated ? 0.42 : 0.56, 0);
    const lMesh = new THREE.Mesh(legGeo, pantsMat);
    lMesh.position.y = isSeated ? -0.14 : -0.28;
    leftLeg.add(lMesh);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.1, isSeated ? 0.42 : 0.56, 0);
    const rMesh = new THREE.Mesh(legGeo, pantsMat);
    rMesh.position.y = isSeated ? -0.14 : -0.28;
    rightLeg.add(rMesh);

    if (isSeated) {
      leftLeg.rotation.x = -Math.PI * 0.42;
      rightLeg.rotation.x = -Math.PI * 0.42;
    }
    body.add(leftLeg, rightLeg);

    const torsoY = isSeated ? 0.72 : 0.88;
    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.21, 0.52, 10)), coatMat);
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

    if (opts.withChefHat) {
      const band = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 12)), ceramicWhiteMat);
      band.position.y = 0.16;
      const puff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.165, 10, 8)), ceramicWhiteMat);
      puff.position.y = 0.28;
      head.add(band, puff);
    } else if (opts.withBeret !== undefined) {
      const beret = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.18, 12, 8)),
        trackMat(new THREE.MeshStandardMaterial({ color: opts.withBeret, roughness: 0.8 }))
      );
      beret.scale.set(1.12, 0.42, 1.12);
      beret.position.set(0.02, 0.15, -0.02);
      head.add(beret);
    }
    body.add(head);

    const armGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.044, 0.44, 8));
    const handGeo = trackGeo(new THREE.SphereGeometry(0.05, 8, 8));

    const leftArm = new THREE.Group();
    leftArm.position.set(-0.24, torsoY + 0.16, 0);
    const lArmMesh = new THREE.Mesh(armGeo, coatMat);
    lArmMesh.position.y = -0.2;
    const lHand = new THREE.Mesh(handGeo, skinMat);
    lHand.position.y = -0.44;
    leftArm.add(lArmMesh, lHand);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.24, torsoY + 0.16, 0);
    const rArmMesh = new THREE.Mesh(armGeo, coatMat);
    rArmMesh.position.y = -0.2;
    const rHand = new THREE.Mesh(handGeo, skinMat);
    rHand.position.y = -0.44;
    rightArm.add(rArmMesh, rHand);

    if (opts.carryBasket) {
      const basket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.1, 0.14, 10)), timberBeamMat);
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
    createEuropeanVillager({ x: bx, z: bz, yaw: cafeRotY, role: "barista", phase: 0.3, coatHex: 0x1f4d3a, trouserHex: 0x1e293b, withBeret: 0x1f4d3a });
  }
  {
    const [gx, gz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, 1.34, 2.02);
    createEuropeanVillager({ x: gx, z: gz, yaw: cafeRotY - Math.PI * 0.5, role: "cafe_guest", phase: 1.5, coatHex: 0x7c2030, trouserHex: 0x334155, withBeret: 0x7c2030 });
  }
  {
    const [cx, cz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.45, 0.12);
    createEuropeanVillager({ x: cx, z: cz, yaw: riceRotY, role: "chef", phase: 2.1, coatHex: 0xf8fafc, trouserHex: 0x1e293b, withChefHat: true });
  }
  {
    const [dx, dz] = localToWorldXZ(riceX, riceZ, riceRotY, -1.25, 2.02);
    createEuropeanVillager({ x: dx, z: dz, yaw: riceRotY + Math.PI * 0.5, role: "rice_guest", phase: 3.1, coatHex: 0x1e3a5f, trouserHex: 0x475569 });
  }
  {
    const [vx, vz] = localToWorldXZ(stallLX, stallLZ, stallLRot, 0, -0.68);
    createEuropeanVillager({ x: vx, z: vz, yaw: stallLRot, role: "vendor_left", phase: 0.9, coatHex: 0xc26434, trouserHex: 0x3b2a20, withBeret: 0x3b2a20 });
  }
  {
    const [vx, vz] = localToWorldXZ(stallRX, stallRZ, stallRRot, 0, -0.68);
    createEuropeanVillager({ x: vx, z: vz, yaw: stallRRot, role: "vendor_right", phase: 1.8, coatHex: 0x1f6e52, trouserHex: 0x1e293b });
  }
  {
    const [fx, fz] = localToWorldXZ(stallFLX, stallFLZ, stallFLRot, 0, -0.68);
    createEuropeanVillager({ x: fx, z: fz, yaw: stallFLRot, role: "flower_vendor", phase: 2.7, coatHex: 0xd97706, trouserHex: 0x4c1d95, withBeret: 0x7c2030 });
  }
  // 4 lively strolling European townspeople walking back and forth behind center stage
  createEuropeanVillager({
    x: -1.8, z: -4.2, yaw: Math.PI * 0.5, role: "stroller", phase: 0.2,
    coatHex: 0x2563eb, trouserHex: 0x1e293b, withBeret: 0x1e3a8a, carryBasket: true,
    minX: -2.9, maxX: 2.9, laneZ: -4.2, speed: 0.34,
  });
  createEuropeanVillager({
    x: 2.0, z: -4.85, yaw: -Math.PI * 0.5, role: "stroller", phase: 1.9,
    coatHex: 0xb91c1c, trouserHex: 0x334155,
    minX: -3.2, maxX: 3.2, laneZ: -4.85, speed: -0.28,
  });
  createEuropeanVillager({
    x: -0.8, z: -7.9, yaw: Math.PI * 0.5, role: "stroller", phase: 3.4,
    coatHex: 0x0f766e, trouserHex: 0x3b2a20, carryBasket: true,
    minX: -3.8, maxX: 3.8, laneZ: -7.9, speed: 0.24,
  });
  createEuropeanVillager({
    x: 0.4, z: -3.4, yaw: -Math.PI * 0.5, role: "stroller", phase: 4.5,
    coatHex: 0xf59e0b, trouserHex: 0x1e293b, withBeret: 0x7c2030, scale: 0.86,
    minX: -2.2, maxX: 2.2, laneZ: -3.4, speed: -0.38,
  });

  // === ZERO-GC UPDATE LOOP ===
  const update = (timeSec: number): void => {
    for (let i = 0; i < swayLamps.length; i += 1) {
      const l = swayLamps[i];
      l.pivot.rotation.z = Math.sin(timeSec * 1.4 + l.phase) * l.amp;
    }

    for (let i = 0; i < swayFlags.length; i += 1) {
      const f = swayFlags[i];
      f.mesh.rotation.z = Math.sin(timeSec * 2.0 + f.phase) * 0.14;
      f.mesh.rotation.x = Math.cos(timeSec * 1.5 + f.phase) * 0.08;
    }

    for (let i = 0; i < fountainDrops.length; i += 1) {
      const d = fountainDrops[i];
      const u = (timeSec * d.speed + d.phase) % 1;
      const r = 0.08 + u * d.radiusMax;
      d.mesh.position.set(
        Math.cos(d.angle) * r,
        1.48 + Math.sin(u * Math.PI) * d.heightMax - u * 0.96,
        Math.sin(d.angle) * r
      );
    }

    for (let i = 0; i < motes.length; i += 1) {
      const m = motes[i];
      m.mesh.position.y = m.baseY + Math.sin(timeSec * m.speed + m.phase) * 0.28;
      m.mesh.position.x = m.baseX + Math.cos(timeSec * m.speed * 0.6 + m.phase) * 0.22;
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
      } else if (v.role === "vendor_left" || v.role === "vendor_right" || v.role === "flower_vendor") {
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
