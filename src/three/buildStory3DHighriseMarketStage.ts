import * as THREE from "three";
import {
  buildFloatingCloud,
  buildLushBush,
  buildSoaringBird,
  type AnimatedStageRegistries,
} from "./buildStory3DKhmerProps";

export interface HighriseMarketStageHelpers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex?: <T extends THREE.Texture>(t: T) => T;
  reg: AnimatedStageRegistries;
}

export interface HighriseMarketStageController {
  update: (timeSec: number) => void;
}

interface AnimatedCityPerson {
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
    | "apparel_vendor"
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

interface SwayPendant {
  pivot: THREE.Group;
  phase: number;
  amp: number;
}

interface SwayBladeSign {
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

interface BlinkingBeacon {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  phase: number;
  speed: number;
}

interface BoulevardCar {
  group: THREE.Group;
  dir: 1 | -1;
  minX: number;
  maxX: number;
  speed: number;
  startX: number;
  z: number;
}

interface PulseNeon {
  mat: THREE.MeshBasicMaterial;
  baseColor: THREE.Color;
  phase: number;
  speed: number;
}

/** Exact Y-axis rotation helper placing rotated shop/stall props, steam & pedestrians accurately in world space. */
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

function createUrbanPlazaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#2b3342";
    ctx.fillRect(0, 0, 512, 512);

    const rows = 8;
    const cols = 8;
    const rh = 512 / rows;
    const cw = 512 / cols;
    const tones = ["#3f4859", "#485266", "#394152", "#4d586d", "#434c5e"];

    for (let r = 0; r < rows; r += 1) {
      const offset = r % 2 === 0 ? 0 : cw * 0.5;
      for (let c = -1; c <= cols; c += 1) {
        const x = c * cw + offset + 2;
        const y = r * rh + 2;
        const w = cw - 4;
        const h = rh - 4;
        ctx.fillStyle = tones[(r * 7 + c * 3 + 32) % tones.length];
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 4);
        ctx.fill();

        ctx.fillStyle = "rgba(186, 230, 253, 0.08)";
        ctx.fillRect(x + 2, y + 2, w - 4, h * 0.25);

        ctx.fillStyle = "rgba(10, 15, 28, 0.28)";
        ctx.fillRect(x + 2, y + h - 4, w - 4, 3);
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

function createSkyscraperFacadeTexture(
  baseHex: string,
  mullionHex: string,
  litColors: string[],
  cols: number,
  rows: number,
  seed: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 512);

    const padX = 6;
    const padY = 5;
    const cellW = 256 / cols;
    const cellH = 512 / rows;

    let rng = seed * 9301 + 49297;
    const nextRand = () => {
      rng = (rng * 16807) % 2147483647;
      return rng / 2147483647;
    };

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = c * cellW + padX * 0.5;
        const y = r * cellH + padY * 0.5;
        const w = cellW - padX;
        const h = cellH - padY;

        const chance = nextRand();
        if (chance < 0.42) {
          ctx.fillStyle = litColors[Math.floor(nextRand() * litColors.length)];
          ctx.fillRect(x, y, w, h);
          ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
          ctx.fillRect(x, y, w, h * 0.35);
        } else {
          ctx.fillStyle = mullionHex;
          ctx.fillRect(x, y, w, h);
        }
      }
      // Subtle floor spandrel line
      ctx.fillStyle = "rgba(10, 14, 24, 0.55)";
      ctx.fillRect(0, r * cellH, 256, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createCitySignTexture(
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

    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 464, 128);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = textHex;
    ctx.font = "800 50px 'Plus Jakarta Sans', 'Noto Sans Khmer', sans-serif";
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
    ctx.fillStyle = "rgba(0,0,0,0.1)";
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
    grad.addColorStop(0, "rgba(10, 14, 24, 0.45)");
    grad.addColorStop(0.6, "rgba(10, 14, 24, 0.18)");
    grad.addColorStop(1, "rgba(10, 14, 24, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a lively, full-screen animated 3D Modern High-Rise City Market & Street Plaza stage:
 * - Dramatic metropolitan skyline with 9 illuminated glass skyscrapers, rooftop spires, LED crowns & aviation beacons
 * - Bustling boulevard behind the plaza with glowing moving cars/shuttles & crosswalk
 * - Modern street-market archway (CITY MARKET · ផ្សារក្រុងទំនើប) with neon trim & pendant lights
 * - Left glass-and-walnut espresso bar (SKY CAFÉ · ហាងកាហ្វេទំនើប) with stainless machine & rising coffee steam
 * - Right urban rice & wok eatery (CITY RICE · ហាងលក់បាយទំនើប) with glowing menu band, broth pot, steamers & steam
 * - Four modern pop-up street market booths (fruit/smoothies, urban apparel, spices/boba, plants & lamps)
 * - Overhead Edison festoon string lights, streetlamps, planter boxes & 11 articulated gesturing city pedestrians
 */
export function buildHighriseMarketStage(
  group: THREE.Group,
  helpers: HighriseMarketStageHelpers
): HighriseMarketStageController {
  const { trackGeo, trackMat } = helpers;
  const trackTex = helpers.trackTex ?? ((t: THREE.Texture) => t);

  const people: AnimatedCityPerson[] = [];
  const pendants: SwayPendant[] = [];
  const bladeSigns: SwayBladeSign[] = [];
  const steamParticles: SteamParticle[] = [];
  const beacons: BlinkingBeacon[] = [];
  const cars: BoulevardCar[] = [];
  const pulseNeons: PulseNeon[] = [];

  // Shared PBR Materials
  const concreteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, metalness: 0.08 }));
  const darkSlateMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.25 }));
  const steelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.86 }));
  const darkSteelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.78 }));
  const walnutMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5b3a24, roughness: 0.74, metalness: 0.08 }));
  const copperMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97745, roughness: 0.28, metalness: 0.84 }));
  const ceramicWhiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.04 }));
  const glassRailMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.14,
      metalness: 0.2,
      transparent: true,
      opacity: 0.42,
    })
  );
  const warmGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffe4b5 }));
  const cyanGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  const amberGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));

  const plazaTex = trackTex(createUrbanPlazaTexture());
  const shadowTex = trackTex(createContactShadowTexture());
  const awningCafeTex = trackTex(createAwningStripeTexture("#0f172a", "#0284c7"));
  const awningRiceTex = trackTex(createAwningStripeTexture("#b91c1c", "#fef3c7"));
  const awningMarketATex = trackTex(createAwningStripeTexture("#0d9488", "#f8fafc"));
  const awningMarketBTex = trackTex(createAwningStripeTexture("#f59e0b", "#1e293b"));

  const facadeBlueTex = trackTex(
    createSkyscraperFacadeTexture("#16233b", "#101a2e", ["#fef3c7", "#bae6fd", "#fde68a", "#7dd3fc"], 6, 18, 11)
  );
  const facadeWarmTex = trackTex(
    createSkyscraperFacadeTexture("#242938", "#181d2a", ["#fde68a", "#fed7aa", "#fef9c3", "#93c5fd"], 5, 16, 23)
  );
  const facadeTealTex = trackTex(
    createSkyscraperFacadeTexture("#132b38", "#0d1f29", ["#99f6e4", "#e0f2fe", "#fef08a", "#38bdf8"], 7, 20, 37)
  );
  const facadeGraphiteTex = trackTex(
    createSkyscraperFacadeTexture("#1d202b", "#12151d", ["#fca5a5", "#fde68a", "#c4b5fd", "#bae6fd"], 6, 15, 51)
  );

  // Helpers
  const addContactShadow = (parent: THREE.Object3D, x: number, z: number, radius: number): void => {
    const s = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(radius * 2, radius * 2)),
      trackMat(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }))
    );
    s.rotation.x = -Math.PI / 2;
    s.position.set(x, 0.012, z);
    parent.add(s);
  };

  const addPendant = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    colorHex: number,
    scale = 1,
    phase = 0
  ): void => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);

    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.34, 6)), darkSteelMat);
    cord.position.set(0, -0.17, 0);
    pivot.add(cord);

    const shade = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.16 * scale, 0.12 * scale, 10)), darkSteelMat);
    shade.position.set(0, -0.34, 0);
    pivot.add(shade);

    const bulb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.095 * scale, 10, 8)),
      trackMat(new THREE.MeshBasicMaterial({ color: colorHex }))
    );
    bulb.position.set(0, -0.4, 0);
    pivot.add(bulb);

    parent.add(pivot);
    pendants.push({ pivot, phase, amp: 0.045 });
  };

  const addBladeSign = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    text: string,
    bgHex: string,
    borderHex: string,
    phase: number
  ): void => {
    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.05, 0.05)), darkSteelMat);
    arm.position.set(x, y + 0.34, z);
    parent.add(arm);

    const canvas = document.createElement("canvas");
    canvas.width = 144;
    canvas.height = 360;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, 144, 360);
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, 128, 344);
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 44px 'Plus Jakarta Sans', sans-serif";
      const chars = text.split("");
      chars.forEach((ch, idx) => {
        ctx.fillText(ch, 72, 68 + idx * (224 / Math.max(1, chars.length - 1)));
      });
    }
    const tex = trackTex(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.42, 1.05, 0.07)),
      trackMat(new THREE.MeshBasicMaterial({ map: tex }))
    );
    sign.position.set(x, y - 0.16, z);
    parent.add(sign);
    bladeSigns.push({ mesh: sign, phase });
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
    opacity: number,
    baseScale: number
  ): void => {
    for (let i = 0; i < count; i += 1) {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity,
          depthWrite: false,
        })
      );
      const mesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 8, 8)), mat);
      mesh.position.set(x, y, z);
      group.add(mesh);
      steamParticles.push({
        mesh,
        mat,
        baseX: x,
        baseY: y,
        baseZ: z,
        rise,
        driftX,
        speed,
        phase: (i / count) * 1.0,
        baseOpacity: opacity,
        baseScale,
      });
    }
  };

  const buildSkyscraper = (opts: {
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    facadeTex: THREE.Texture;
    accentHex: number;
    hasSpire?: boolean;
    hasSetback?: boolean;
    hasCrownBand?: boolean;
    phase: number;
  }): void => {
    const tower = new THREE.Group();
    tower.position.set(opts.x, 0, opts.z);

    const bodyMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: opts.facadeTex,
        emissiveMap: opts.facadeTex,
        emissive: new THREE.Color(0xdbeafe),
        emissiveIntensity: 0.42,
        roughness: 0.32,
        metalness: 0.58,
      })
    );
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(opts.w, opts.h, opts.d)), bodyMat);
    body.position.set(0, opts.h * 0.5, 0);
    tower.add(body);

    // Sleek steel corner pilasters
    for (const [cx, cz] of [
      [-opts.w * 0.5, opts.d * 0.5],
      [opts.w * 0.5, opts.d * 0.5],
    ]) {
      const fin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, opts.h + 0.15, 0.16)), darkSteelMat);
      fin.position.set(cx, opts.h * 0.5, cz);
      tower.add(fin);
    }

    // Ground podium lobby
    const podium = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(opts.w + 0.4, 2.2, opts.d + 0.35)),
      darkSlateMat
    );
    podium.position.set(0, 1.1, 0.1);
    const lobbyGlass = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(opts.w * 0.85, 1.45)), warmGlowMat);
    lobbyGlass.position.set(0, 0.98, opts.d * 0.5 + 0.29);
    tower.add(podium, lobbyGlass);

    let topY = opts.h;

    if (opts.hasSetback) {
      const sbH = opts.h * 0.22;
      const sb = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(opts.w * 0.68, sbH, opts.d * 0.68)),
        bodyMat
      );
      sb.position.set(0, topY + sbH * 0.5, 0);
      tower.add(sb);
      topY += sbH;
    }

    if (opts.hasCrownBand) {
      const neonMat = trackMat(new THREE.MeshBasicMaterial({ color: opts.accentHex }));
      const crown = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(opts.w * (opts.hasSetback ? 0.72 : 1.03), 0.24, opts.d * (opts.hasSetback ? 0.72 : 1.03))),
        neonMat
      );
      crown.position.set(0, topY + 0.08, 0);
      tower.add(crown);
      pulseNeons.push({
        mat: neonMat,
        baseColor: new THREE.Color(opts.accentHex),
        phase: opts.phase,
        speed: 1.4 + (opts.phase % 1) * 0.6,
      });
    }

    // Rooftop mechanical unit
    const mech = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(opts.w * 0.4, 0.75, opts.d * 0.4)),
      concreteMat
    );
    mech.position.set(0, topY + 0.375, 0);
    tower.add(mech);

    if (opts.hasSpire) {
      const spireH = 3.2;
      const spire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.14, spireH, 8)), steelMat);
      spire.position.set(0, topY + 0.75 + spireH * 0.5, 0);
      tower.add(spire);

      const beaconMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      const beacon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 8, 8)), beaconMat);
      beacon.position.set(0, topY + 0.75 + spireH + 0.08, 0);
      tower.add(beacon);
      beacons.push({ mesh: beacon, mat: beaconMat, phase: opts.phase, speed: 2.8 });
    }

    group.add(tower);
  };

  // === 1. GROUND PLAZA, BOULEVARD & SKYLINE SKYSCRAPERS ===
  const plazaFloor = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(28, 48)),
    trackMat(new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.76, metalness: 0.12 }))
  );
  plazaFloor.rotation.x = -Math.PI / 2;
  plazaFloor.position.set(0, 0, 0);
  plazaFloor.receiveShadow = true;
  group.add(plazaFloor);

  // Subtle lighter pedestrian promenade leading to the city market arch
  const walkway = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(4.6, 12.2)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82, metalness: 0.06 }))
  );
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(0, 0.008, -0.4);
  group.add(walkway);

  // Crosswalk stripes at plaza back edge
  for (let i = -3; i <= 3; i += 1) {
    const stripe = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.42, 1.35)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }))
    );
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(i * 0.72, 0.015, -7.2);
    group.add(stripe);
  }

  // City boulevard asphalt strip behind the market arch
  const road = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(44, 3.6)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.88, metalness: 0.05 }))
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.011, -7.9);
  group.add(road);

  // Center dashed lane line
  for (let lx = -16; lx <= 16; lx += 2.2) {
    const dash = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.1, 0.1)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfacc15 }))
    );
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(lx, 0.016, -7.9);
    group.add(dash);
  }

  // Nine majestic skyscrapers forming an iconic metropolitan skyline
  const towers = [
    { x: 0, z: -16.8, w: 5.2, d: 3.8, h: 21.5, tex: facadeTealTex, accent: 0x38bdf8, hasSpire: true, hasSetback: true, hasCrownBand: true, phase: 0.2 },
    { x: -5.8, z: -15.2, w: 4.1, d: 3.4, h: 17.2, tex: facadeBlueTex, accent: 0xfbbf24, hasSpire: false, hasSetback: true, hasCrownBand: true, phase: 1.1 },
    { x: 5.9, z: -15.4, w: 4.3, d: 3.5, h: 18.6, tex: facadeWarmTex, accent: 0xf472b6, hasSpire: true, hasSetback: false, hasCrownBand: true, phase: 2.0 },
    { x: -10.8, z: -13.2, w: 3.8, d: 3.2, h: 14.2, tex: facadeGraphiteTex, accent: 0x2dd4bf, hasSpire: false, hasSetback: false, hasCrownBand: true, phase: 2.8 },
    { x: 11.2, z: -13.4, w: 4.0, d: 3.2, h: 15.0, tex: facadeBlueTex, accent: 0x38bdf8, hasSpire: false, hasSetback: true, hasCrownBand: true, phase: 3.5 },
    { x: -15.4, z: -10.2, w: 3.8, d: 3.4, h: 11.8, tex: facadeWarmTex, accent: 0xf59e0b, hasSpire: true, hasSetback: false, hasCrownBand: true, phase: 4.2 },
    { x: 15.6, z: -10.0, w: 3.8, d: 3.4, h: 12.6, tex: facadeTealTex, accent: 0xa78bfa, hasSpire: false, hasSetback: false, hasCrownBand: true, phase: 5.0 },
    // Flanking closer mid-rise towers framing the street canyon
    { x: -10.9, z: -4.8, w: 3.3, d: 3.8, h: 9.8, tex: facadeBlueTex, accent: 0x38bdf8, hasSpire: false, hasSetback: false, hasCrownBand: true, phase: 0.9 },
    { x: 10.9, z: -4.8, w: 3.3, d: 3.8, h: 10.4, tex: facadeGraphiteTex, accent: 0xfbbf24, hasSpire: false, hasSetback: false, hasCrownBand: true, phase: 1.7 },
  ];
  for (const t of towers) {
    buildSkyscraper({
      x: t.x,
      z: t.z,
      w: t.w,
      d: t.d,
      h: t.h,
      facadeTex: t.tex,
      accentHex: t.accent,
      hasSpire: t.hasSpire,
      hasSetback: t.hasSetback,
      hasCrownBand: t.hasCrownBand,
      phase: t.phase,
    });
  }

  // Animated boulevard cars / sleek glowing shuttles
  const buildCar = (
    bodyColor: number,
    dir: 1 | -1,
    z: number,
    startX: number,
    speed: number
  ): void => {
    const car = new THREE.Group();
    const chassis = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.55, 0.42, 0.78)),
      trackMat(new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.25, metalness: 0.65 }))
    );
    chassis.position.set(0, 0.34, 0);
    const cabin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.32, 0.68)), glassRailMat);
    cabin.position.set(-0.08 * dir, 0.68, 0);
    const headL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.1, 0.22)), warmGlowMat);
    headL.position.set(0.79 * dir, 0.34, 0.22);
    const headR = headL.clone();
    headR.position.z = -0.22;
    const tailMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    const tailL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.08, 0.22)), tailMat);
    tailL.position.set(-0.79 * dir, 0.36, 0.22);
    const tailR = tailL.clone();
    tailR.position.z = -0.22;

    for (const [wx, wz] of [
      [-0.48, 0.38],
      [0.48, 0.38],
      [-0.48, -0.38],
      [0.48, -0.38],
    ]) {
      const wheel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 10)), darkSteelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, 0.16, wz);
      car.add(wheel);
    }

    car.add(chassis, cabin, headL, headR, tailL, tailR);
    car.position.set(startX, 0, z);
    group.add(car);
    cars.push({ group: car, dir, minX: -18, maxX: 18, speed, startX, z });
  };
  buildCar(0xf8fafc, 1, -7.25, -8, 3.2);
  buildCar(0x38bdf8, 1, -7.25, 6, 3.2);
  buildCar(0xf97316, -1, -8.55, 11, 2.7);
  buildCar(0xe2e8f0, -1, -8.55, -5, 2.7);

  // === 2. MODERN CITY MARKET OVERPASS ARCH (z = -5.65) ===
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -5.65);
  for (const gx of [-2.55, 2.55]) {
    const col = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 3.9, 0.34)), darkSteelMat);
    col.position.set(gx, 1.95, 0);
    const strip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 3.4, 0.06)), cyanGlowMat);
    strip.position.set(gx + (gx < 0 ? 0.16 : -0.16), 1.9, 0.16);
    gateGroup.add(col, strip);
  }
  const gateBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.34, 0.44)), darkSteelMat);
  gateBeam.position.set(0, 3.85, 0);
  const gateGlowStrip = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.4, 0.06, 0.08)), amberGlowMat);
  gateGlowStrip.position.set(0, 3.66, 0.22);
  const gateSignTex = trackTex(
    createCitySignTexture("CITY MARKET", "ផ្សារក្រុងទំនើប", "#0f172a", "#38bdf8", "#f8fafc", "#bae6fd")
  );
  const gateSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.8, 0.86)),
    trackMat(new THREE.MeshBasicMaterial({ map: gateSignTex }))
  );
  gateSign.position.set(0, 3.42, 0.24);
  gateGroup.add(gateBeam, gateGlowStrip, gateSign);
  addPendant(gateGroup, -1.85, 3.65, 0.28, 0xfde68a, 0.9, 0.2);
  addPendant(gateGroup, 1.85, 3.65, 0.28, 0x7dd3fc, 0.9, 1.4);
  group.add(gateGroup);

  // === 3. MODERN GLASS COFFEE SHOP (SKY CAFÉ · ហាងកាហ្វេទំនើប) LEFT ===
  const cafeX = -4.95;
  const cafeZ = -4.35;
  const cafeRotY = 0.58;
  const cafeGroup = new THREE.Group();
  cafeGroup.position.set(cafeX, 0, cafeZ);
  cafeGroup.rotation.y = cafeRotY;

  const cafeDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.14, 2.8)), walnutMat);
  cafeDeck.position.set(0, 0.07, 0);
  cafeGroup.add(cafeDeck);

  const cafeBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.65, 2.7, 0.2)), darkSlateMat);
  cafeBack.position.set(0, 1.48, -1.26);
  const cafeWin = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.1, 1.4)), warmGlowMat);
  cafeWin.position.set(0, 1.72, -1.14);
  cafeGroup.add(cafeBack, cafeWin);

  for (const [cx, cz] of [
    [-1.72, -1.18],
    [1.72, -1.18],
    [-1.72, 1.18],
    [1.72, 1.18],
  ]) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.75, 0.14)), darkSteelMat);
    post.position.set(cx, 1.48, cz);
    cafeGroup.add(post);
  }

  const cafeRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.0, 0.24, 3.0)), darkSteelMat);
  cafeRoof.position.set(0, 2.9, 0.02);
  const cafeRoofTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.02, 0.06, 0.08)), cyanGlowMat);
  cafeRoofTrim.position.set(0, 2.78, 1.52);
  cafeGroup.add(cafeRoof, cafeRoofTrim);

  const cafeAwning = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.75, 1.08)),
    trackMat(new THREE.MeshStandardMaterial({ map: awningCafeTex, roughness: 0.72, side: THREE.DoubleSide }))
  );
  cafeAwning.rotation.x = -Math.PI * 0.34;
  cafeAwning.position.set(0, 2.42, 1.65);
  cafeGroup.add(cafeAwning);

  const cafeSignTex = trackTex(
    createCitySignTexture("SKY CAFÉ", "ហាងកាហ្វេទំនើប", "#0f172a", "#38bdf8", "#f8fafc", "#fde68a")
  );
  const cafeSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.45, 0.8)),
    trackMat(new THREE.MeshBasicMaterial({ map: cafeSignTex }))
  );
  cafeSign.position.set(0, 2.92, 1.55);
  cafeGroup.add(cafeSign);

  const cafeCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.05, 0.92, 0.74)), walnutMat);
  cafeCounter.position.set(0, 0.6, 0.82);
  const cafeTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.18, 0.08, 0.88)), ceramicWhiteMat);
  cafeTop.position.set(0, 1.09, 0.82);
  cafeGroup.add(cafeCounter, cafeTop);

  // Stainless dual-group espresso machine & kettle
  const espresso = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.5, 0.42)), steelMat);
  espresso.position.set(-0.82, 1.38, 0.78);
  const kettle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.12, 0.25, 12)), copperMat);
  kettle.position.set(-0.14, 1.26, 0.84);
  cafeGroup.add(espresso, kettle);
  for (const cx of [0.28, 0.58, 0.88]) {
    const cup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.042, 0.12, 10)), ceramicWhiteMat);
    cup.position.set(cx, 1.19, 0.9);
    cafeGroup.add(cup);
  }

  addPendant(cafeGroup, -1.2, 2.74, 1.3, 0xfde68a, 0.82, 0.4);
  addPendant(cafeGroup, 1.2, 2.74, 1.3, 0x7dd3fc, 0.82, 1.9);
  addBladeSign(cafeGroup, 2.02, 2.38, 1.2, "CAFÉ", "#0c4a6e", "#38bdf8", 0.5);

  const cafeTable = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 16)), walnutMat);
  cafeTable.position.set(0.75, 0.72, 2.04);
  const cafeLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.16, 0.72, 10)), darkSteelMat);
  cafeLeg.position.set(0.75, 0.36, 2.04);
  const guestCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 8)), ceramicWhiteMat);
  guestCup.position.set(0.62, 0.81, 2.0);
  cafeGroup.add(cafeTable, cafeLeg, guestCup);
  for (const sx of [0.16, 1.34]) {
    const stool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.38, 10)), darkSteelMat);
    stool.position.set(sx, 0.19, 2.04);
    cafeGroup.add(stool);
  }
  group.add(cafeGroup);

  const [kettleWx, kettleWz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, -0.14, 0.84);
  const [cupWx, cupWz] = localToWorldXZ(cafeX, cafeZ, cafeRotY, 0.52, 0.9);
  addSteamPlume(kettleWx, 1.44, kettleWz, 5, 1.25, 0.16, 0.36, 0xfffaf0, 0.46, 0.62);
  addSteamPlume(cupWx, 1.32, cupWz, 4, 0.95, 0.14, 0.42, 0xfffaf0, 0.38, 0.48);

  // === 4. URBAN RICE & BENTO KITCHEN (CITY RICE · ហាងលក់បាយទំនើប) RIGHT ===
  const riceX = 4.95;
  const riceZ = -4.35;
  const riceRotY = -0.58;
  const riceGroup = new THREE.Group();
  riceGroup.position.set(riceX, 0, riceZ);
  riceGroup.rotation.y = riceRotY;

  const riceDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.85, 0.14, 2.82)), darkSlateMat);
  riceDeck.position.set(0, 0.07, 0);
  riceGroup.add(riceDeck);

  const riceBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.7, 2.7, 0.2)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.2 }))
  );
  riceBack.position.set(0, 1.48, -1.26);
  const riceWin = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.15, 1.4)), warmGlowMat);
  riceWin.position.set(0, 1.72, -1.14);
  riceGroup.add(riceBack, riceWin);

  for (const [cx, cz] of [
    [-1.74, -1.18],
    [1.74, -1.18],
    [-1.74, 1.18],
    [1.74, 1.18],
  ]) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 2.75, 0.14)), darkSteelMat);
    post.position.set(cx, 1.48, cz);
    riceGroup.add(post);
  }

  const riceRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.05, 0.24, 3.02)), darkSteelMat);
  riceRoof.position.set(0, 2.9, 0.02);
  const riceRoofTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.07, 0.06, 0.08)), amberGlowMat);
  riceRoofTrim.position.set(0, 2.78, 1.53);
  riceGroup.add(riceRoof, riceRoofTrim);

  const riceAwning = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.8, 1.08)),
    trackMat(new THREE.MeshStandardMaterial({ map: awningRiceTex, roughness: 0.72, side: THREE.DoubleSide }))
  );
  riceAwning.rotation.x = -Math.PI * 0.34;
  riceAwning.position.set(0, 2.42, 1.65);
  riceGroup.add(riceAwning);

  const riceSignTex = trackTex(
    createCitySignTexture("CITY RICE", "ហាងលក់បាយទំនើប", "#7f1d1d", "#fbbf24", "#ffffff", "#fde68a")
  );
  const riceSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.48, 0.8)),
    trackMat(new THREE.MeshBasicMaterial({ map: riceSignTex }))
  );
  riceSign.position.set(0, 2.92, 1.55);
  riceGroup.add(riceSign);

  const riceCounter = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.15, 0.92, 0.76)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.56, metalness: 0.14 }))
  );
  riceCounter.position.set(0, 0.6, 0.82);
  const riceTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.26, 0.08, 0.9)), steelMat);
  riceTop.position.set(0, 1.09, 0.82);
  riceGroup.add(riceCounter, riceTop);

  // Copper broth pot & commercial rice cooker
  const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.24, 0.34, 16)), copperMat);
  pot.position.set(-0.82, 1.29, 0.82);
  const broth = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.25, 16)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b }))
  );
  broth.rotation.x = -Math.PI / 2;
  broth.position.set(-0.82, 1.47, 0.82);
  const cooker = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.32, 14)), steelMat);
  cooker.position.set(0.75, 1.29, 0.82);
  const steamerStack = new THREE.Group();
  steamerStack.position.set(-0.05, 1.13, 0.82);
  for (let s = 0; s < 3; s += 1) {
    const tier = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14)), steelMat);
    tier.position.set(0, 0.07 + s * 0.145, 0);
    steamerStack.add(tier);
  }
  riceGroup.add(pot, broth, cooker, steamerStack);

  addPendant(riceGroup, -1.25, 2.74, 1.3, 0xfbbf24, 0.82, 0.9);
  addPendant(riceGroup, 1.25, 2.74, 1.3, 0xf87171, 0.82, 2.3);
  addBladeSign(riceGroup, -2.02, 2.38, 1.2, "RICE", "#7f1d1d", "#fbbf24", 1.7);

  const riceTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.12, 0.06, 0.78)), walnutMat);
  riceTable.position.set(-0.68, 0.72, 2.04);
  for (const [lx, lz] of [
    [-1.12, 1.74],
    [-0.24, 1.74],
    [-1.12, 2.34],
    [-0.24, 2.34],
  ]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.72, 0.05)), darkSteelMat);
    leg.position.set(lx, 0.36, lz);
    riceGroup.add(leg);
  }
  const bowl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), ceramicWhiteMat);
  bowl.position.set(-0.55, 0.84, 2.0);
  riceGroup.add(riceTable, bowl);
  for (const sx of [-1.25, -0.1]) {
    const stool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.38, 10)), darkSteelMat);
    stool.position.set(sx, 0.19, 2.04);
    riceGroup.add(stool);
  }
  group.add(riceGroup);

  const [potWx, potWz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.82, 0.82);
  const [steamerWx, steamerWz] = localToWorldXZ(riceX, riceZ, riceRotY, -0.05, 0.82);
  addSteamPlume(potWx, 1.54, potWz, 6, 1.65, -0.2, 0.34, 0xffffff, 0.5, 0.78);
  addSteamPlume(steamerWx, 1.74, steamerWz, 5, 1.4, -0.14, 0.38, 0xfffaf0, 0.44, 0.68);

  // === 5. FOUR MODERN URBAN POP-UP MARKET BOOTHS ===
  const buildMarketBooth = (
    x: number,
    z: number,
    rotY: number,
    awningTex: THREE.Texture,
    skirtColor: number,
    goods: Array<{ dx: number; dz: number; color: number; kind: "crate" | "lamp" | "plant" | "apparel" }>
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
      const h = pz < 0 ? 2.2 : 2.42;
      const pole = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, h, 0.065)), steelMat);
      pole.position.set(px, h * 0.5, pz);
      stall.add(pole);
    }

    const canopy = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.74, 1.68)),
      trackMat(new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.72, side: THREE.DoubleSide }))
    );
    canopy.rotation.x = Math.PI * 0.44;
    canopy.position.set(0, 2.34, 0.04);
    stall.add(canopy);

    const tableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38, 0.07, 0.92)), ceramicWhiteMat);
    tableTop.position.set(0, 0.84, 0.08);
    const skirt = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.32, 0.8, 0.84)),
      trackMat(new THREE.MeshStandardMaterial({ color: skirtColor, roughness: 0.72 }))
    );
    skirt.position.set(0, 0.4, 0.08);
    stall.add(tableTop, skirt);

    for (const item of goods) {
      const m = trackMat(new THREE.MeshStandardMaterial({ color: item.color, roughness: 0.58 }));
      if (item.kind === "crate") {
        const crate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.14, 0.34)), walnutMat);
        crate.position.set(item.dx, 0.94, item.dz);
        stall.add(crate);
        for (let f = 0; f < 4; f += 1) {
          const piece = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 8)), m);
          piece.position.set(item.dx + (f % 2 === 0 ? -0.1 : 0.1), 1.04, item.dz + (f < 2 ? -0.06 : 0.06));
          stall.add(piece);
        }
      } else if (item.kind === "lamp") {
        const globe = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.14, 10, 8)),
          trackMat(new THREE.MeshBasicMaterial({ color: item.color }))
        );
        globe.position.set(item.dx, 1.05, item.dz);
        stall.add(globe);
      } else if (item.kind === "plant") {
        const potMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.09, 0.22, 10)), concreteMat);
        potMesh.position.set(item.dx, 0.98, item.dz);
        const foliage = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 8, 8)), m);
        foliage.position.set(item.dx, 1.2, item.dz);
        stall.add(potMesh, foliage);
      } else {
        const stack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.18, 0.28)), m);
        stack.position.set(item.dx, 0.97, item.dz);
        stall.add(stack);
      }
    }
    addPendant(stall, -0.95, 2.26, 0.62, 0xfde68a, 0.68, x * 0.35);
    addPendant(stall, 0.95, 2.26, 0.62, 0x7dd3fc, 0.68, z * 0.6);
    group.add(stall);
  };

  const stallLX = -7.35;
  const stallLZ = -0.95;
  const stallLRot = 1.06;
  buildMarketBooth(stallLX, stallLZ, stallLRot, awningMarketATex, 0x0f766e, [
    { dx: -0.7, dz: 0.14, color: 0xf59e0b, kind: "crate" },
    { dx: -0.1, dz: 0.16, color: 0xef4444, kind: "crate" },
    { dx: 0.48, dz: 0.14, color: 0x84cc16, kind: "crate" },
    { dx: 0.92, dz: 0.16, color: 0x38bdf8, kind: "lamp" },
  ]);

  const stallFLX = -5.45;
  const stallFLZ = 1.65;
  const stallFLRot = 1.24;
  buildMarketBooth(stallFLX, stallFLZ, stallFLRot, awningMarketBTex, 0x1e293b, [
    { dx: -0.7, dz: 0.14, color: 0x38bdf8, kind: "apparel" },
    { dx: -0.14, dz: 0.14, color: 0xf472b6, kind: "apparel" },
    { dx: 0.42, dz: 0.12, color: 0xfacc15, kind: "apparel" },
    { dx: 0.88, dz: 0.14, color: 0xfde68a, kind: "lamp" },
  ]);

  const stallRX = 7.35;
  const stallRZ = -0.95;
  const stallRRot = -1.06;
  buildMarketBooth(stallRX, stallRZ, stallRRot, awningMarketBTex, 0x9a3412, [
    { dx: -0.72, dz: 0.14, color: 0xeab308, kind: "crate" },
    { dx: -0.14, dz: 0.16, color: 0xdc2626, kind: "crate" },
    { dx: 0.48, dz: 0.14, color: 0x22c55e, kind: "crate" },
    { dx: 0.92, dz: 0.16, color: 0xf97316, kind: "crate" },
  ]);

  buildMarketBooth(5.45, 1.65, -1.24, awningMarketATex, 0x1e3a5f, [
    { dx: -0.68, dz: 0.14, color: 0x16a34a, kind: "plant" },
    { dx: -0.12, dz: 0.14, color: 0x22c55e, kind: "plant" },
    { dx: 0.46, dz: 0.12, color: 0xf472b6, kind: "lamp" },
    { dx: 0.9, dz: 0.14, color: 0x2dd4bf, kind: "lamp" },
  ]);

  // === 6. OVERHEAD FESTOON LIGHTS, STREETLAMPS & URBAN PLANTERS ===
  const addFestoon = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, bulbs: number): void => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i += 1) {
      const t = i / 14;
      pts.push(
        new THREE.Vector3(
          x1 + (x2 - x1) * t,
          y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * 0.55,
          z1 + (z2 - z1) * t
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    group.add(new THREE.Mesh(trackGeo(new THREE.TubeGeometry(curve, 16, 0.015, 6, false)), darkSteelMat));
    for (let i = 1; i < bulbs; i += 1) {
      const p = curve.getPoint(i / bulbs);
      const colorHex = i % 2 === 0 ? 0xfde68a : 0x7dd3fc;
      addPendant(group, p.x, p.y, p.z, colorHex, 0.48, i * 0.7 + x1);
    }
  };
  addFestoon(-5.2, 4.3, -2.5, 5.2, 4.3, -2.5, 7);
  addFestoon(-6.2, 4.2, 0.25, 6.2, 4.2, 0.25, 8);

  // Sleek modern streetlamps
  for (const [lx, lz] of [
    [-3.1, -6.1],
    [3.1, -6.1],
    [-8.6, 2.2],
    [8.6, 2.2],
  ]) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.08, 4.4, 8)), darkSteelMat);
    pole.position.set(lx, 2.2, lz);
    const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.08, 0.1)), darkSteelMat);
    arm.position.set(lx + (lx < 0 ? 0.35 : -0.35), 4.36, lz);
    const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.07, 0.22)), warmGlowMat);
    head.position.set(lx + (lx < 0 ? 0.62 : -0.62), 4.3, lz);
    group.add(pole, arm, head);
  }

  // Urban concrete planter boxes with lush shrubs
  const bushMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.78 }));
  const bushFlowerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.6 }));
  for (const [px, pz] of [
    [-3.45, -1.65],
    [3.45, -1.65],
    [-7.95, 2.8],
    [7.95, 2.8],
  ]) {
    const planter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.48, 0.95)), concreteMat);
    planter.position.set(px, 0.24, pz);
    group.add(planter);
    const bushHolder = new THREE.Group();
    bushHolder.position.set(px, 0.44, pz);
    group.add(bushHolder);
    buildLushBush(bushHolder, helpers, {
      x: 0,
      z: 0,
      scale: 0.65,
      foliageMat: bushMat,
      flowerMat: bushFlowerMat,
    });
  }

  // Clouds & birds high between skyscraper tops
  buildFloatingCloud(group, helpers, { baseX: -10.5, y: 12.8, z: -22, scale: 1.5, color: 0xfecdd3, speed: 0.014, phase: 0.2 });
  buildFloatingCloud(group, helpers, { baseX: 10.2, y: 14.2, z: -24, scale: 1.7, color: 0xfde68a, speed: 0.012, phase: 0.6 });
  buildSoaringBird(group, helpers, { radius: 8.5, y: 11.4, z: -12.5, speed: 0.34, phase: 0.5, color: 0x1e293b });
  buildSoaringBird(group, helpers, { radius: 7.4, y: 12.2, z: -14.0, speed: 0.28, phase: 2.9, color: 0x1e293b });

  // === 7. 11 ARTICULATED CITY PEDESTRIANS WITH EXPRESSIVE GESTURES ===
  const buildCityPerson = (opts: {
    x: number;
    z: number;
    yaw: number;
    coatColor: number;
    pantsColor: number;
    skinColor: number;
    hairColor: number;
    role: AnimatedCityPerson["role"];
    phase: number;
    scale?: number;
    hasBag?: boolean;
    hasApron?: boolean;
    minX?: number;
    maxX?: number;
    laneZ?: number;
    speed?: number;
  }): void => {
    const sc = opts.scale ?? 1.0;
    const root = new THREE.Group();
    root.position.set(opts.x, 0, opts.z);
    root.rotation.y = opts.yaw;
    root.scale.setScalar(sc);

    addContactShadow(root, 0, 0, 0.34);

    const body = new THREE.Group();
    body.position.set(0, 0.62, 0);
    root.add(body);

    const coatMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.coatColor, roughness: 0.72 }));
    const pantsMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.pantsColor, roughness: 0.8 }));
    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.skinColor, roughness: 0.6 }));
    const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.hairColor, roughness: 0.72 }));

    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.19, 0.56, 10)), coatMat);
    torso.position.set(0, 0.28, 0);
    body.add(torso);

    if (opts.hasApron) {
      const apron = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.28, 0.44, 0.04)),
        darkSteelMat
      );
      apron.position.set(0, 0.22, 0.17);
      body.add(apron);
    }

    const head = new THREE.Group();
    head.position.set(0, 0.72, 0);
    const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.145, 12, 10)), skinMat);
    const hair = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)), hairMat);
    hair.position.set(0, 0.03, -0.02);
    head.add(skull, hair);
    body.add(head);

    const makeArm = (side: -1 | 1): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.2, 0.48, 0);
      const sleeve = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.045, 0.42, 8)), coatMat);
      sleeve.position.set(0, -0.2, 0);
      const hand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 8, 8)), skinMat);
      hand.position.set(0, -0.42, 0);
      pivot.add(sleeve, hand);
      body.add(pivot);
      return pivot;
    };
    const leftArm = makeArm(-1);
    const rightArm = makeArm(1);

    if (opts.hasBag) {
      const bag = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.18, 0.24, 0.1)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 }))
      );
      bag.position.set(0, -0.52, 0.04);
      rightArm.add(bag);
    }

    const makeLeg = (side: -1 | 1): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.085, 0.62, 0);
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.055, 0.58, 8)), pantsMat);
      leg.position.set(0, -0.29, 0);
      const shoe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.08, 0.18)), darkSteelMat);
      shoe.position.set(0, -0.58, 0.03);
      pivot.add(leg, shoe);
      root.add(pivot);
      return pivot;
    };
    const leftLeg = makeLeg(-1);
    const rightLeg = makeLeg(1);

    group.add(root);
    people.push({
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

  // Shop staff & diners positioned cleanly via localToWorldXZ
  const [baristaX, baristaZ] = localToWorldXZ(cafeX, cafeZ, cafeRotY, -0.15, 0.05);
  buildCityPerson({
    x: baristaX,
    z: baristaZ,
    yaw: cafeRotY,
    coatColor: 0x0284c7,
    pantsColor: 0x1e293b,
    skinColor: 0xe6b891,
    hairColor: 0x18181b,
    role: "barista",
    phase: 0.2,
    hasApron: true,
  });

  const [cafeGuestX, cafeGuestZ] = localToWorldXZ(cafeX, cafeZ, cafeRotY, 0.16, 2.04);
  buildCityPerson({
    x: cafeGuestX,
    z: cafeGuestZ,
    yaw: cafeRotY + 1.45,
    coatColor: 0xf472b6,
    pantsColor: 0x334155,
    skinColor: 0xf1c6a2,
    hairColor: 0x271c19,
    role: "cafe_guest",
    phase: 1.1,
    scale: 0.94,
  });

  const [chefX, chefZ] = localToWorldXZ(riceX, riceZ, riceRotY, -0.15, 0.05);
  buildCityPerson({
    x: chefX,
    z: chefZ,
    yaw: riceRotY,
    coatColor: 0xf8fafc,
    pantsColor: 0x0f172a,
    skinColor: 0xe0ac82,
    hairColor: 0x111827,
    role: "chef",
    phase: 0.6,
    hasApron: true,
  });

  const [riceGuestX, riceGuestZ] = localToWorldXZ(riceX, riceZ, riceRotY, -0.1, 2.04);
  buildCityPerson({
    x: riceGuestX,
    z: riceGuestZ,
    yaw: riceRotY - 1.4,
    coatColor: 0x38bdf8,
    pantsColor: 0x1e293b,
    skinColor: 0xecc09a,
    hairColor: 0x1c1917,
    role: "rice_guest",
    phase: 2.1,
    scale: 0.94,
  });

  // Stall vendors
  const [vlX, vlZ] = localToWorldXZ(stallLX, stallLZ, stallLRot, 0, -0.62);
  buildCityPerson({
    x: vlX,
    z: vlZ,
    yaw: stallLRot,
    coatColor: 0x0d9488,
    pantsColor: 0x1f2937,
    skinColor: 0xe7bc98,
    hairColor: 0x1c1917,
    role: "vendor_left",
    phase: 1.4,
    hasApron: true,
  });

  const [vaX, vaZ] = localToWorldXZ(stallFLX, stallFLZ, stallFLRot, 0, -0.62);
  buildCityPerson({
    x: vaX,
    z: vaZ,
    yaw: stallFLRot,
    coatColor: 0xf59e0b,
    pantsColor: 0x0f172a,
    skinColor: 0xf0c5a0,
    hairColor: 0x262626,
    role: "apparel_vendor",
    phase: 2.6,
  });

  const [vrX, vrZ] = localToWorldXZ(stallRX, stallRZ, stallRRot, 0, -0.62);
  buildCityPerson({
    x: vrX,
    z: vrZ,
    yaw: stallRRot,
    coatColor: 0xdc2626,
    pantsColor: 0x1f2937,
    skinColor: 0xdfb18b,
    hairColor: 0x171717,
    role: "vendor_right",
    phase: 3.1,
    hasApron: true,
  });

  // 4 lively strolling shoppers crossing the urban plaza
  buildCityPerson({
    x: -2.2,
    z: -3.2,
    yaw: Math.PI / 2,
    coatColor: 0xa78bfa,
    pantsColor: 0x1e293b,
    skinColor: 0xecc19c,
    hairColor: 0x1c1917,
    role: "stroller",
    phase: 0.3,
    hasBag: true,
    minX: -3.4,
    maxX: 3.4,
    laneZ: -3.2,
    speed: 0.72,
  });
  buildCityPerson({
    x: 2.4,
    z: -2.15,
    yaw: -Math.PI / 2,
    coatColor: 0x22c55e,
    pantsColor: 0x334155,
    skinColor: 0xe5b790,
    hairColor: 0x27272a,
    role: "stroller",
    phase: 1.9,
    minX: -3.6,
    maxX: 3.6,
    laneZ: -2.15,
    speed: -0.64,
  });
  buildCityPerson({
    x: -1.1,
    z: -4.85,
    yaw: Math.PI / 2,
    coatColor: 0xf43f5e,
    pantsColor: 0x0f172a,
    skinColor: 0xf1c7a4,
    hairColor: 0x1c1917,
    role: "stroller",
    phase: 3.4,
    scale: 0.9,
    minX: -2.6,
    maxX: 2.6,
    laneZ: -4.85,
    speed: 0.56,
  });
  buildCityPerson({
    x: 3.1,
    z: 1.25,
    yaw: -Math.PI / 2,
    coatColor: 0x38bdf8,
    pantsColor: 0x1f2937,
    skinColor: 0xe4b58e,
    hairColor: 0x18181b,
    role: "stroller",
    phase: 4.5,
    hasBag: true,
    minX: -3.8,
    maxX: 3.8,
    laneZ: 1.25,
    speed: -0.58,
  });

  // === 8. PER-FRAME ANIMATION ===
  const update = (timeSec: number): void => {
    // Swaying overhead pendant lights
    for (let i = 0; i < pendants.length; i += 1) {
      const p = pendants[i];
      p.pivot.rotation.z = Math.sin(timeSec * 1.45 + p.phase) * p.amp;
      p.pivot.rotation.x = Math.cos(timeSec * 1.1 + p.phase * 0.8) * (p.amp * 0.5);
    }

    // Subtle wind sway on vertical neon blade signs
    for (let i = 0; i < bladeSigns.length; i += 1) {
      const b = bladeSigns[i];
      b.mesh.rotation.y = Math.sin(timeSec * 1.3 + b.phase) * 0.08;
    }

    // Rising coffee & cooking steam
    for (let i = 0; i < steamParticles.length; i += 1) {
      const sp = steamParticles[i];
      const u = (timeSec * sp.speed + sp.phase) % 1;
      sp.mesh.position.set(
        sp.baseX + Math.sin(timeSec * 1.8 + sp.phase * 6) * 0.1 + sp.driftX * u,
        sp.baseY + u * sp.rise,
        sp.baseZ + Math.cos(timeSec * 1.4 + sp.phase * 5) * 0.06
      );
      sp.mesh.scale.setScalar(sp.baseScale * (0.65 + u * 1.35));
      sp.mat.opacity = sp.baseOpacity * Math.sin(u * Math.PI);
    }

    // Blinking rooftop aviation beacons
    for (let i = 0; i < beacons.length; i += 1) {
      const b = beacons[i];
      const on = Math.sin(timeSec * b.speed + b.phase) > 0.2;
      b.mesh.visible = on;
    }

    // Subtle pulsing skyscraper crown neon bands
    for (let i = 0; i < pulseNeons.length; i += 1) {
      const n = pulseNeons[i];
      const k = 0.78 + Math.sin(timeSec * n.speed + n.phase) * 0.22;
      n.mat.color.copy(n.baseColor).multiplyScalar(k);
    }

    // Gliding city boulevard cars
    for (let i = 0; i < cars.length; i += 1) {
      const c = cars[i];
      const span = c.maxX - c.minX;
      const raw = ((c.startX - c.minX) + timeSec * c.speed * c.dir) % span;
      const wrapped = raw < 0 ? raw + span : raw;
      c.group.position.x = c.minX + wrapped;
    }

    // Expressive gestures & strolling city pedestrians
    for (let i = 0; i < people.length; i += 1) {
      const p = people[i];
      const t = timeSec + p.phase;
      p.body.position.y = 0.62 + Math.sin(t * 2.6) * 0.018;
      p.head.rotation.y = Math.sin(t * 1.15) * 0.22;
      p.head.rotation.x = Math.sin(t * 1.8) * 0.06;

      if (p.role === "barista") {
        p.rightArm.rotation.x = -0.85 + Math.sin(t * 2.8) * 0.3;
        p.leftArm.rotation.x = -0.5 + Math.cos(t * 2.2) * 0.22;
      } else if (p.role === "chef") {
        p.rightArm.rotation.x = -0.95 + Math.sin(t * 4.2) * 0.35;
        p.leftArm.rotation.x = -0.65 + Math.cos(t * 2.4) * 0.16;
      } else if (p.role === "vendor_left" || p.role === "vendor_right" || p.role === "apparel_vendor") {
        p.rightArm.rotation.z = 0.55 + Math.sin(t * 3.1) * 0.42;
        p.rightArm.rotation.x = -0.55 + Math.cos(t * 2.2) * 0.18;
        p.leftArm.rotation.x = -0.35 + Math.sin(t * 1.8) * 0.14;
      } else if (p.role === "cafe_guest" || p.role === "rice_guest") {
        p.rightArm.rotation.x = -0.75 + Math.sin(t * 1.5) * 0.28;
        p.leftArm.rotation.x = -0.25 + Math.cos(t * 1.3) * 0.1;
      } else if (p.role === "stroller" && p.minX !== undefined && p.maxX !== undefined && p.speed !== undefined) {
        const span = p.maxX - p.minX;
        const dist = Math.abs(p.speed) * timeSec + p.phase * 1.7;
        const cycle = (dist % (span * 2)) / span;
        const goingRight = cycle <= 1;
        const u = goingRight ? cycle : 2 - cycle;
        p.root.position.x = p.minX + u * span;
        p.root.position.z = p.laneZ ?? p.root.position.z;
        p.root.rotation.y = goingRight ? Math.PI / 2 : -Math.PI / 2;

        const stride = Math.sin(timeSec * 5.2 + p.phase) * 0.42;
        p.leftArm.rotation.x = -stride * 0.7;
        p.rightArm.rotation.x = stride * 0.7;
        if (p.leftLeg && p.rightLeg) {
          p.leftLeg.rotation.x = stride;
          p.rightLeg.rotation.x = -stride;
        }
      }
    }
  };

  return { update };
}
