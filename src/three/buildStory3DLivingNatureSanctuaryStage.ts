import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import { createStory3DWaterBuilder } from "./buildStory3DWaterProps";
import {
  buildPixarWildlifeRigById,
  type PixarWildlifeRig,
} from "./buildPixarWildlifeRigs";
import {
  computeWildlifePoseAtTime,
  type Story3DWildlifeCharacterId,
} from "../utils/story3dWildlife";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface LivingNatureSanctuaryController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

/** Smooth meandering centerline Z for the flowing river shared with story3dStageTerrain.ts. */
export function getLivingNatureRiverCenterZ(x: number): number {
  return -6.7 + Math.sin(x * 0.14) * 0.78;
}

export const LIVING_NATURE_RIVER_HALF_WIDTH = 2.15;

export const LIVING_NATURE_POND_CENTER = { x: 4.85, z: 2.85, rx: 1.95, rz: 1.15, surfaceY: 0.06 } as const;

export const LIVING_NATURE_WATERFALL_POS = { x: -7.6, z: -11.4 } as const;

export const LIVING_NATURE_STREAM_POINTS: ReadonlyArray<{ x: number; z: number; halfW: number }> = [
  { x: -7.5, z: -11.0, halfW: 1.45 },
  { x: -7.1, z: -9.8, halfW: 1.25 },
  { x: -6.65, z: -8.6, halfW: 1.2 },
  { x: -6.25, z: -7.35, halfW: 1.25 },
];

interface SwayNode {
  pivot: THREE.Object3D;
  baseRotZ: number;
  baseRotX: number;
  phase: number;
  amp: number;
  speed: number;
  worldX: number;
  worldZ: number;
  shakeUntil: number;
  shakeAmp: number;
}

interface WildlifeEntry {
  id: string;
  labelKm: string;
  actionKm: string;
  rig: PixarWildlifeRig;
  characterId: Story3DWildlifeCharacterId;
  action: string;
  cycleDur: number;
  seed: number;
  homeX: number;
  homeZ: number;
  radius: number;
  reactUntil: number;
  orbit?: { cx: number; cy: number; cz: number; rx: number; rz: number; speed: number; phase: number };
  drinkRingA?: THREE.Mesh;
  drinkRingB?: THREE.Mesh;
  drinkMatA?: THREE.MeshBasicMaterial;
  drinkMatB?: THREE.MeshBasicMaterial;
}

interface FishEntry {
  id: string;
  labelKm: string;
  actionKm: string;
  root: THREE.Group;
  tailPivot: THREE.Object3D;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  zone: "river" | "pond";
  laneZ: number;
  baseX: number;
  speed: number;
  swimDir: 1 | -1;
  leapPhase: number;
  leapInterval: number;
  forcedLeapStart: number;
  speciesRadius: number;
}

interface PlayPropEntry {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  root: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  radius: number;
  reactUntil: number;
  anim: "ball" | "basket" | "drum" | "lantern" | "rod" | "mushroom" | "flower";
  phase: number;
}

interface InteractableAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  swayNode?: SwayNode;
  wildlife?: WildlifeEntry;
  fish?: FishEntry;
  playProp?: PlayPropEntry;
  onTrigger?: (timeSec: number) => void;
}

interface ButterflyEntry {
  root: THREE.Group;
  wingL: THREE.Object3D;
  wingR: THREE.Object3D;
  cx: number;
  cy: number;
  cz: number;
  rx: number;
  rz: number;
  speed: number;
  phase: number;
}

const _drinkWorldVec = new THREE.Vector3();

function createMeadowGroundTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4d7c3f";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i += 1) {
      const x = (i * 97) % 512;
      const y = (i * 151) % 512;
      const r = 10 + (i % 24);
      ctx.fillStyle = i % 3 === 0 ? "rgba(101,163,72,0.22)" : i % 3 === 1 ? "rgba(62,107,48,0.26)" : "rgba(134,189,90,0.14)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 700; i += 1) {
      const x = (i * 53) % 512;
      const y = (i * 79) % 512;
      ctx.fillStyle = i % 2 === 0 ? "rgba(163,230,53,0.18)" : "rgba(30,72,30,0.22)";
      ctx.fillRect(x, y, 2, 7 + (i % 5));
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = 4;
  return tex;
}

function createRiverWaterTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#0e7490");
    grad.addColorStop(0.3, "#0891b2");
    grad.addColorStop(0.55, "#06b6d4");
    grad.addColorStop(0.8, "#0284c7");
    grad.addColorStop(1, "#0e7490");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 120; i += 1) {
      const x = (i * 67) % 512;
      const y = (i * 43) % 256;
      const w = 24 + (i % 52);
      ctx.fillStyle = i % 2 === 0 ? "rgba(224,242,254,0.22)" : "rgba(125,211,252,0.18)";
      ctx.fillRect(x, y, w, 3 + (i % 3));
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1.5);
  tex.anisotropy = 4;
  return tex;
}

function createFoamTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i += 1) {
      const x = (i * 37) % 256;
      const y = (i * 71) % 256;
      const r = 4 + (i % 12);
      ctx.fillStyle = `rgba(240,249,255,${0.25 + (i % 4) * 0.14})`;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 2.2, r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.anisotropy = 4;
  return tex;
}

function createBarkTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5b3a24";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 80; i += 1) {
      const x = (i * 19) % 256;
      ctx.fillStyle = i % 2 === 0 ? "rgba(42,24,14,0.38)" : "rgba(120,82,52,0.28)";
      ctx.fillRect(x, 0, 3 + (i % 5), 256);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  return tex;
}

function createSandstonePathTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#c9b38f";
    ctx.fillRect(0, 0, 512, 512);
    const step = 64;
    for (let row = 0; row < 8; row += 1) {
      for (let col = 0; col < 8; col += 1) {
        const shade = ((row * 7 + col * 11) % 5) * 6;
        ctx.fillStyle = `rgb(${204 + shade}, ${182 + shade}, ${146 + shade})`;
        ctx.fillRect(col * step + 3, row * step + 3, step - 6, step - 6);
        ctx.strokeStyle = "rgba(92,72,48,0.28)";
        ctx.lineWidth = 2;
        ctx.strokeRect(col * step + 3, row * step + 3, step - 6, step - 6);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.0);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Living Nature Sanctuary — Animated 3D Ecosystem Stage:
 * - 8 giant composite tree species (Banyan, Sugar Palm, Coconut Palm, Bamboo, Banana, Pine, Sakura, Flame)
 * - 6 waterside grass/reed/fern/hyacinth/lotus/wildflower systems swaying in wind & bending near characters
 * - 4 flowing water types (multi-tier waterfall, rushing rocky rapids, wide meandering river, bubbling lotus spring pond)
 * - 7 multi-part fish species swimming & leaping with splash rings (golden koi, kohaku, silver-blue, orange tropical, jade carp, giant Mekong catfish, minnow school)
 * - 14 articulated Pixar wildlife rigs + peacock, pink flamingos, butterflies, dragonflies & fireflies
 * - Every object recognized & interactive: rideable (bridge, pier, boat, bamboo raft, duck boat, stepping stones, log bench, rope swing),
 *   grabbable/playable (toy balls, fruit basket, wooden drum & bamboo flute, floating lotus lanterns, fishing rod & bucket),
 *   and touchable (every tree, grass clump, flower, mushroom, rock, fish, wildlife & water zone reacts to tap AND character proximity!).
 */
export function buildLivingNatureSanctuaryStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): LivingNatureSanctuaryController {
  const { trackGeo, trackMat, trackTex } = helpers;
  const regTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);
  const waterBuilder = createStory3DWaterBuilder({ trackGeo, trackMat });

  const swayNodes: SwayNode[] = [];
  const wildlifeList: WildlifeEntry[] = [];
  const fishList: FishEntry[] = [];
  const playProps: PlayPropEntry[] = [];
  const interactables: InteractableAnchor[] = [];
  const butterflies: ButterflyEntry[] = [];
  const fireflies: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number; speed: number }> = [];
  const waterMistPuffs: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number }> = [];
  const waterfallDrops: Array<{ mesh: THREE.Mesh; x: number; z: number; speed: number; phase: number; startY: number; endY: number }> = [];
  const springRings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = [];
  const floatingPetals: Array<{ mesh: THREE.Mesh; cx: number; cz: number; phase: number; speed: number; baseY: number }> = [];

  // Shared procedural textures & PBR materials
  const meadowTex = regTex(createMeadowGroundTex());
  const riverTex = regTex(createRiverWaterTex());
  const foamTex = regTex(createFoamTex());
  const rapidsTex = regTex(createRiverWaterTex());
  rapidsTex.repeat.set(1.5, 4);
  const barkTex = regTex(createBarkTex());
  const courtyardTex = regTex(createSandstonePathTex());

  const matMeadow = trackMat(new THREE.MeshStandardMaterial({ map: meadowTex, roughness: 0.92, metalness: 0.02 }));
  const matCourtyard = trackMat(new THREE.MeshStandardMaterial({ map: courtyardTex, roughness: 0.85, metalness: 0.02 }));
  const matSand = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9c29c, roughness: 0.95 }));
  const matRiver = trackMat(
    new THREE.MeshStandardMaterial({
      map: riverTex,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.92,
    })
  );
  const matRapids = trackMat(
    new THREE.MeshStandardMaterial({
      map: rapidsTex,
      color: 0xbae6fd,
      roughness: 0.18,
      metalness: 0.12,
      transparent: true,
      opacity: 0.94,
    })
  );
  const matFoam = trackMat(
    new THREE.MeshBasicMaterial({
      map: foamTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  const matBark = trackMat(new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.9, metalness: 0.02 }));
  const matBarkLight = trackMat(new THREE.MeshStandardMaterial({ color: 0x8d6e4c, roughness: 0.88 }));
  const matWoodDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.78 }));
  const matPlank = trackMat(new THREE.MeshStandardMaterial({ color: 0x8f6239, roughness: 0.74 }));
  const matBamboo = trackMat(new THREE.MeshStandardMaterial({ color: 0x6ea242, roughness: 0.56 }));
  const matBambooDry = trackMat(new THREE.MeshStandardMaterial({ color: 0xc29e52, roughness: 0.65 }));
  const matRock = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.92 }));
  const matRockMoss = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c7356, roughness: 0.94 }));
  const matLeafDeep = trackMat(new THREE.MeshStandardMaterial({ color: 0x26652c, roughness: 0.76 }));
  const matLeafBright = trackMat(new THREE.MeshStandardMaterial({ color: 0x499a3d, roughness: 0.72 }));
  const matLeafGold = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.68 }));
  const matLeafFlame = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.66 }));
  const matLeafSakura = trackMat(new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.62 }));
  const matLeafSakuraDeep = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.62 }));
  const matPine = trackMat(new THREE.MeshStandardMaterial({ color: 0x1b4d3e, roughness: 0.84 }));
  const matFern = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b8c32, roughness: 0.72, side: THREE.DoubleSide }));
  const matLotusPink = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 }));
  const matLotusWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef2f2, roughness: 0.48 }));
  const matLotusPad = trackMat(new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.66 }));
  const matHyacinth = trackMat(new THREE.MeshStandardMaterial({ color: 0x9333ea, roughness: 0.56 }));
  const matLanternGlow = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const matRope = trackMat(new THREE.MeshStandardMaterial({ color: 0xb69155, roughness: 0.88 }));

  // ---------------------------------------------------------------------------
  // 1. EXPANSIVE NATURAL TERRAIN, COURTYARD & DISTANT MISTY HILLS
  // ---------------------------------------------------------------------------
  const ground = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(68, 48)), matMeadow);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  group.add(ground);

  // Subtle sunlit sandstone garden path / courtyard center so characters stand out clearly
  const courtyard = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(8.8, 6.2)), matCourtyard);
  courtyard.rotation.x = -Math.PI / 2;
  courtyard.position.set(0, 0.006, 0.1);
  courtyard.receiveShadow = true;
  group.add(courtyard);

  // Soft pebble border strip around courtyard
  const sandStrip = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(9.6, 6.9)), matSand);
  sandStrip.rotation.x = -Math.PI / 2;
  sandStrip.position.set(0, 0.002, 0.1);
  sandStrip.receiveShadow = true;
  group.add(sandStrip);

  // Distant layered forested mountain hills (natural outdoor horizon)
  const hillMatFar = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6e52, roughness: 0.96 }));
  const hillMatMid = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f5e3e, roughness: 0.95 }));
  const hillSpecs = [
    { x: -24, z: -28, r: 15, h: 12, far: true },
    { x: -6, z: -31, r: 17, h: 14, far: true },
    { x: 14, z: -29, r: 16, h: 13, far: true },
    { x: 30, z: -24, r: 14, h: 10.5, far: true },
    { x: -16, z: -18, r: 8.5, h: 6.2, far: false },
    { x: 12, z: -19, r: 9.5, h: 6.6, far: false },
    { x: 24, z: -15, r: 8, h: 5.5, far: false },
  ];
  for (const h of hillSpecs) {
    const hill = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(h.r, h.h, 14)), h.far ? hillMatFar : hillMatMid);
    hill.position.set(h.x, h.h * 0.42, h.z);
    hill.scale.set(1.25, 1, 0.78);
    group.add(hill);
  }

  // ---------------------------------------------------------------------------
  // 2. ALL 4 FLOWING WATER SYSTEMS
  // ---------------------------------------------------------------------------
  // 2A. Wide meandering river across x: -36..36
  const riverSegsX = 64;
  const riverGeo = trackGeo(new THREE.PlaneGeometry(72, LIVING_NATURE_RIVER_HALF_WIDTH * 2.1, riverSegsX, 4));
  const riverPos = riverGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < riverPos.count; i += 1) {
    const vx = riverPos.getX(i);
    const vy = riverPos.getY(i);
    riverPos.setY(i, vy + getLivingNatureRiverCenterZ(vx));
  }
  riverGeo.computeVertexNormals();
  const riverMesh = new THREE.Mesh(riverGeo, matRiver);
  riverMesh.rotation.x = Math.PI / 2;
  riverMesh.position.y = -0.012;
  riverMesh.receiveShadow = true;
  group.add(riverMesh);

  // Sandy riverbank edges along both sides of meandering river
  for (const side of [-1, 1] as const) {
    const bankGeo = trackGeo(new THREE.PlaneGeometry(72, 1.35, riverSegsX, 1));
    const bPos = bankGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < bPos.count; i += 1) {
      const vx = bPos.getX(i);
      const vy = bPos.getY(i);
      bPos.setY(i, vy + getLivingNatureRiverCenterZ(vx) + side * (LIVING_NATURE_RIVER_HALF_WIDTH + 0.35));
    }
    bankGeo.computeVertexNormals();
    const bank = new THREE.Mesh(bankGeo, matSand);
    bank.rotation.x = Math.PI / 2;
    bank.position.y = -0.006;
    bank.receiveShadow = true;
    group.add(bank);
  }

  // Scrolling foam ribbons on river surface
  const foamStrip = new THREE.Mesh(riverGeo.clone(), matFoam);
  trackGeo(foamStrip.geometry);
  foamStrip.rotation.x = Math.PI / 2;
  foamStrip.position.y = -0.004;
  group.add(foamStrip);

  // 2B. Multi-tier Cliff Waterfall (back-left)
  const wfGroup = new THREE.Group();
  wfGroup.position.set(LIVING_NATURE_WATERFALL_POS.x, 0, LIVING_NATURE_WATERFALL_POS.z);
  const cliffMain = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(3.4, 1)), matRockMoss);
  cliffMain.position.set(0, 2.7, -1.6);
  cliffMain.scale.set(1.45, 1.35, 0.9);
  cliffMain.castShadow = true;
  cliffMain.receiveShadow = true;
  const cliffLeft = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(2.3, 1)), matRock);
  cliffLeft.position.set(-2.9, 1.9, -0.7);
  cliffLeft.scale.set(1.1, 1.25, 0.95);
  const cliffRight = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(2.1, 1)), matRockMoss);
  cliffRight.position.set(2.6, 1.65, -0.5);
  cliffRight.scale.set(1.05, 1.15, 0.9);
  wfGroup.add(cliffMain, cliffLeft, cliffRight);

  // Upper waterfall sheet
  const wfUpper = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.2, 3.2)), matRapids);
  wfUpper.position.set(0, 3.8, -0.1);
  wfUpper.rotation.x = 0.22;
  // Mid rocky ledge
  const wfLedge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.55, 1.5)), matRockMoss);
  wfLedge.position.set(0, 2.25, 0.35);
  // Lower cascading curtain
  const wfLower = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.6, 2.55)), matRapids);
  wfLower.position.set(0, 1.18, 0.95);
  wfLower.rotation.x = 0.14;
  wfGroup.add(wfUpper, wfLedge, wfLower);

  // Plunge pool
  const plungePool = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(2.4, 24)), matRapids);
  plungePool.rotation.x = -Math.PI / 2;
  plungePool.position.set(0.2, 0.015, 1.65);
  wfGroup.add(plungePool);

  // Mist puffs rising from plunge pool
  const mistMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.36, depthWrite: false }));
  for (let i = 0; i < 8; i += 1) {
    const puff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.45 + (i % 3) * 0.18, 10, 8)), mistMat);
    const bx = (i - 3.5) * 0.42;
    const by = 0.28 + (i % 3) * 0.24;
    const bz = 1.15 + (i % 2) * 0.45;
    puff.position.set(bx, by, bz);
    wfGroup.add(puff);
    waterMistPuffs.push({ mesh: puff, baseX: bx, baseY: by, baseZ: bz, phase: i * 0.9 });
  }
  // Sparkling falling water droplets
  const dropMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.8 }));
  const dropGeo = trackGeo(new THREE.SphereGeometry(0.06, 6, 5));
  for (let i = 0; i < 18; i += 1) {
    const d = new THREE.Mesh(dropGeo, dropMat);
    const x = (i / 17 - 0.5) * 2.2;
    const z = i % 2 === 0 ? 0.15 : 1.05;
    const startY = i % 2 === 0 ? 5.1 : 2.35;
    const endY = i % 2 === 0 ? 2.4 : 0.05;
    d.position.set(x, startY, z);
    wfGroup.add(d);
    waterfallDrops.push({ mesh: d, x, z, speed: 1.5 + (i % 4) * 0.35, phase: i * 0.4, startY, endY });
  }
  group.add(wfGroup);
  interactables.push({
    id: "lns_waterfall",
    labelKm: "ទឹកជ្រោះធ្លាក់ជាន់ៗ",
    actionKm: "ទឹកជ្រោះបាញ់ផ្សែងត្រជាក់!",
    kind: "water",
    x: LIVING_NATURE_WATERFALL_POS.x,
    z: LIVING_NATURE_WATERFALL_POS.z + 1.1,
    radius: 3.1,
    onTrigger: (t) => triggerTapRipple(LIVING_NATURE_WATERFALL_POS.x + 0.2, LIVING_NATURE_WATERFALL_POS.z + 1.6, t),
  });

  // 2C. Rushing Rapids / Rocky Stream linking waterfall plunge pool to main river
  const streamMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.4, 4.9)), matRapids);
  streamMesh.rotation.x = -Math.PI / 2;
  streamMesh.rotation.z = -0.3;
  streamMesh.position.set(-6.9, 0.01, -9.1);
  group.add(streamMesh);
  // Wet rapids boulders + white foam streaks
  const rapidsRocks: ReadonlyArray<[number, number, number]> = [
    [-7.95, -9.4, 0.52], [-5.9, -9.6, 0.46], [-7.55, -8.35, 0.42], [-5.55, -8.2, 0.48],
    [-8.1, -10.5, 0.56], [-5.8, -10.5, 0.52],
  ];
  for (let i = 0; i < rapidsRocks.length; i += 1) {
    const [rx, rz, rr] = rapidsRocks[i];
    const rock = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(rr, 0)), i % 2 === 0 ? matRock : matRockMoss);
    rock.position.set(rx, rr * 0.45, rz);
    rock.scale.set(1.2, 0.85, 1.0);
    rock.castShadow = true;
    group.add(rock);
    interactables.push({
      id: `lns_rapids_rock_${i}`,
      labelKm: "ថ្មជ្រោះទឹកហូរ",
      actionKm: "ប៉ះថ្មទឹកជ្រោះបែកផ្កាទឹក!",
      kind: "rock",
      x: rx,
      z: rz,
      radius: rr + 0.25,
      onTrigger: (t) => triggerTapRipple(rx, rz, t),
    });
  }

  // 2D. Foreground Bubbling Spring & Carved Lotus Pond
  const pondGroup = new THREE.Group();
  pondGroup.position.set(LIVING_NATURE_POND_CENTER.x, 0, LIVING_NATURE_POND_CENTER.z);
  const pondWater = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1, 32)), matRiver);
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.scale.set(LIVING_NATURE_POND_CENTER.rx, LIVING_NATURE_POND_CENTER.rz, 1);
  pondWater.position.y = LIVING_NATURE_POND_CENTER.surfaceY;
  pondWater.receiveShadow = true;
  pondGroup.add(pondWater);

  // Carved mossy sandstone rim around pond
  const rimCount = 22;
  for (let i = 0; i < rimCount; i += 1) {
    const ang = (i / rimCount) * Math.PI * 2;
    const rx = Math.cos(ang) * (LIVING_NATURE_POND_CENTER.rx + 0.08);
    const rz = Math.sin(ang) * (LIVING_NATURE_POND_CENTER.rz + 0.08);
    const stone = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.26, 0)), i % 3 === 0 ? matRockMoss : matSand);
    stone.position.set(rx, 0.09, rz);
    stone.scale.set(1.3, 0.68, 1.05);
    stone.rotation.y = ang;
    stone.castShadow = true;
    stone.receiveShadow = true;
    pondGroup.add(stone);
  }
  // Bubbling spring concentric rings inside pond
  for (let i = 0; i < 3; i += 1) {
    const sMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false }));
    const ring = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.12, 0.17, 24)), sMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(-0.95, LIVING_NATURE_POND_CENTER.surfaceY + 0.012, -0.35);
    pondGroup.add(ring);
    springRings.push({ mesh: ring, mat: sMat, phase: i * 0.33 });
  }
  group.add(pondGroup);

  // Global tap ripple ring
  const tapRippleMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const tapRippleMesh = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.22, 0.32, 32)), tapRippleMat);
  tapRippleMesh.rotation.x = -Math.PI / 2;
  tapRippleMesh.visible = false;
  group.add(tapRippleMesh);
  let tapRippleStart = -10;
  const triggerTapRipple = (x: number, z: number, timeSec: number) => {
    tapRippleMesh.position.set(x, z > 0 ? LIVING_NATURE_POND_CENTER.surfaceY + 0.02 : 0.02, z);
    tapRippleStart = timeSec;
  };

  // Extra animated water fountain accent near spring edge (reuses shared builder!)
  const springSpout = waterBuilder.createWaterProp("water_fountain_tier");
  if (springSpout) {
    springSpout.position.set(LIVING_NATURE_POND_CENTER.x - 1.15, 0.04, LIVING_NATURE_POND_CENTER.z - 0.55);
    springSpout.scale.setScalar(0.55);
    group.add(springSpout);
  }

  // ---------------------------------------------------------------------------
  // 3. RIDEABLE / WALKABLE STRUCTURES (Bridge, Pier, Boat, Raft, Duck Boat, Stepping Stones, Log Bench, Rope Swing)
  // ---------------------------------------------------------------------------
  // 3A. Arched Wooden River Bridge (walkable platform)
  const bridgeCenterZ = getLivingNatureRiverCenterZ(0);
  const bridgeGroup = new THREE.Group();
  const bridgeSegs = 12;
  const bridgeSpanZ = 4.6;
  for (let i = 0; i < bridgeSegs; i += 1) {
    const u = i / (bridgeSegs - 1);
    const zPos = bridgeCenterZ - bridgeSpanZ * 0.5 + u * bridgeSpanZ;
    const archY = Math.sin(u * Math.PI) * 0.34 + 0.08;
    const plank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.09, 0.38)), matPlank);
    plank.position.set(0, archY, zPos);
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);
    if (i % 2 === 0 || i === bridgeSegs - 1) {
      for (const side of [-0.88, 0.88]) {
        const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 0.78, 7)), matWoodDark);
        post.position.set(side, archY + 0.38, zPos);
        bridgeGroup.add(post);
      }
    }
  }
  for (const side of [-0.88, 0.88]) {
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.08, bridgeSpanZ + 0.2)), matPlank);
    rail.position.set(side, 0.92, bridgeCenterZ);
    bridgeGroup.add(rail);
  }
  group.add(bridgeGroup);
  interactables.push({
    id: "lns_bridge",
    labelKm: "ស្ពានឈើឆ្លងទន្លេ",
    actionKm: "ដើរឆ្លងស្ពានមើលត្រី & ទឹកជ្រោះ!",
    kind: "bridge",
    x: 0,
    z: bridgeCenterZ,
    radius: 2.1,
  });

  // 3B. Timber River Pier (walkable platform)
  const pierGroup = new THREE.Group();
  pierGroup.position.set(2.92, 0, -5.2);
  for (let i = 0; i < 6; i += 1) {
    const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 0.08, 0.28)), matPlank);
    p.position.set(0, 0.16, 0.82 - i * 0.32);
    p.castShadow = true;
    p.receiveShadow = true;
    pierGroup.add(p);
  }
  for (const sx of [-0.62, 0.62]) {
    for (const sz of [-0.82, 0.82]) {
      const pile = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.08, 0.82, 7)), matWoodDark);
      pile.position.set(sx, -0.04, sz);
      pierGroup.add(pile);
    }
  }
  group.add(pierGroup);
  interactables.push({
    id: "lns_pier",
    labelKm: "ស្ពានកំពង់ទឹកឈើ",
    actionKm: "ឈរស្ទូចត្រីលើកំពង់ទឹក!",
    kind: "bridge",
    x: 2.92,
    z: -5.2,
    radius: 1.25,
  });

  // 3C. Rideable Wooden River Boat (composite 9-part)
  const boat = new THREE.Group();
  const boatBaseZ = getLivingNatureRiverCenterZ(-2.5) + 0.25;
  boat.position.set(-2.5, 0.04, boatBaseZ);
  boat.rotation.y = 0.08;
  const hull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.24, 0.8)), matWoodDark);
  hull.position.y = 0.08;
  const bowL = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.4, 0.54, 4)), matWoodDark);
  bowL.rotation.z = Math.PI / 2;
  bowL.rotation.x = Math.PI / 4;
  bowL.position.set(-1.14, 0.13, 0);
  const bowR = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.4, 0.54, 4)), matWoodDark);
  bowR.rotation.z = -Math.PI / 2;
  bowR.rotation.x = Math.PI / 4;
  bowR.position.set(1.14, 0.13, 0);
  const bDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.68, 0.05, 0.66)), matPlank);
  bDeck.position.y = 0.19;
  const benchA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.05, 0.64)), matPlank);
  benchA.position.set(-0.36, 0.25, 0);
  const benchB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.05, 0.64)), matPlank);
  benchB.position.set(0.36, 0.25, 0);
  const paddle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6)), matBambooDry);
  paddle.rotation.z = Math.PI / 2;
  paddle.position.set(0, 0.29, 0.22);
  const bLanternPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6)), matWoodDark);
  bLanternPole.position.set(0.88, 0.29, 0);
  const bLantern = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 8, 8)), matLanternGlow);
  bLantern.position.set(0.88, 0.44, 0);
  boat.add(hull, bowL, bowR, bDeck, benchA, benchB, paddle, bLanternPole, bLantern);
  group.add(boat);
  let boatRockUntil = -10;
  interactables.push({
    id: "lns_boat",
    labelKm: "ទូកឈើលើទន្លេ",
    actionKm: "ជិះ & រំកិលទូកឈើលេង!",
    kind: "boat",
    x: -2.5,
    z: boatBaseZ,
    radius: 1.35,
    onTrigger: (t) => {
      boatRockUntil = t + 3.0;
      triggerTapRipple(-2.5, boatBaseZ, t);
    },
  });

  // 3D. Rideable Floating Bamboo Raft (right side of river)
  const raft = new THREE.Group();
  const raftBaseX = 5.55;
  const raftBaseZ = getLivingNatureRiverCenterZ(raftBaseX) + 0.15;
  raft.position.set(raftBaseX, 0.02, raftBaseZ);
  raft.rotation.y = -0.14;
  for (let i = 0; i < 8; i += 1) {
    const log = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.072, 0.076, 1.85, 8)), i % 2 === 0 ? matBamboo : matBambooDry);
    log.rotation.z = Math.PI / 2;
    log.position.set(0, 0.07, -0.52 + i * 0.15);
    raft.add(log);
  }
  for (const sx of [-0.55, 0.55]) {
    const tie = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.08, 1.24)), matWoodDark);
    tie.position.set(sx, 0.13, 0);
    raft.add(tie);
  }
  const raftPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 2.2, 6)), matBamboo);
  raftPole.rotation.z = Math.PI / 2 + 0.1;
  raftPole.position.set(0.1, 0.2, 0.36);
  raft.add(raftPole);
  group.add(raft);
  let raftRockUntil = -10;
  interactables.push({
    id: "lns_raft",
    labelKm: "ក្បូនឫស្សី",
    actionKm: "ជិះក្បូនឫស្សីបណ្ដែតទឹកទន្លេ!",
    kind: "boat",
    x: raftBaseX,
    z: raftBaseZ,
    radius: 1.25,
    onTrigger: (t) => {
      raftRockUntil = t + 3.0;
      triggerTapRipple(raftBaseX, raftBaseZ, t);
    },
  });

  // 3E. Rideable Golden Duck Boat inside foreground Lotus Pond
  const duckBoat = new THREE.Group();
  duckBoat.position.set(LIVING_NATURE_POND_CENTER.x, LIVING_NATURE_POND_CENTER.surfaceY + 0.02, LIVING_NATURE_POND_CENTER.z + 0.04);
  const matDuck = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 }));
  const matBeak = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 }));
  const dBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.46, 14, 12)), matDuck);
  dBody.scale.set(1.38, 0.52, 0.96);
  dBody.position.y = 0.1;
  const dSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.66, 0.06, 0.48)), matPlank);
  dSeat.position.set(0, 0.22, 0);
  const dNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.13, 0.46, 10)), matDuck);
  dNeck.position.set(0.46, 0.38, 0);
  dNeck.rotation.z = -0.25;
  const dHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.145, 12, 10)), matDuck);
  dHead.position.set(0.54, 0.62, 0);
  const dBeak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.065, 0.18, 8)), matBeak);
  dBeak.rotation.z = -Math.PI / 2;
  dBeak.position.set(0.7, 0.6, 0);
  const dTail = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.16, 0.28, 8)), matDuck);
  dTail.rotation.z = Math.PI / 2 - 0.5;
  dTail.position.set(-0.62, 0.24, 0);
  duckBoat.add(dBody, dSeat, dNeck, dHead, dBeak, dTail);
  group.add(duckBoat);
  let duckRockUntil = -10;
  interactables.push({
    id: "lns_duck_boat",
    labelKm: "ទូកទាស្រះឈូក",
    actionKm: "ជិះទូកទាលេងលើស្រះឈូក!",
    kind: "boat",
    x: LIVING_NATURE_POND_CENTER.x,
    z: LIVING_NATURE_POND_CENTER.z + 0.04,
    radius: 0.9,
    onTrigger: (t) => {
      duckRockUntil = t + 3.0;
      triggerTapRipple(LIVING_NATURE_POND_CENTER.x, LIVING_NATURE_POND_CENTER.z, t);
    },
  });

  // 3F. Stepping Stones across the rushing rapids stream
  const steppingStones: ReadonlyArray<[number, number, number]> = [
    [-6.95, -9.25, 0.42],
    [-6.42, -8.55, 0.44],
    [-6.05, -7.85, 0.42],
  ];
  for (let i = 0; i < steppingStones.length; i += 1) {
    const [sx, sz, sr] = steppingStones[i];
    const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(sr, sr * 1.1, 0.18, 9)), matSand);
    pad.position.set(sx, 0.03, sz);
    pad.receiveShadow = true;
    group.add(pad);
    interactables.push({
      id: `lns_stone_${i}`,
      labelKm: "ថ្មឈានឆ្លងអូរ",
      actionKm: "លោតឈានលើថ្មឆ្លងទឹកហូរ!",
      kind: "rock",
      x: sx,
      z: sz,
      radius: sr + 0.18,
      onTrigger: (t) => triggerTapRipple(sx, sz, t),
    });
  }

  // 3G. Hollow Log Bench (sittable platform on meadow left)
  const logBench = new THREE.Group();
  logBench.position.set(-3.0, 0, 1.9);
  const logTrunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.26, 0.28, 1.75, 10)), matBark);
  logTrunk.rotation.z = Math.PI / 2;
  logTrunk.position.y = 0.24;
  logTrunk.castShadow = true;
  const logTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.06, 0.4)), matPlank);
  logTop.position.y = 0.34;
  logBench.add(logTrunk, logTop);
  group.add(logBench);
  interactables.push({
    id: "lns_log_bench",
    labelKm: "គល់ឈើអង្គុយលេង",
    actionKm: "អង្គុយសម្រាកមើលសត្វព្រៃ!",
    kind: "tree",
    x: -3.0,
    z: 1.9,
    radius: 0.95,
  });

  // 3H. Interactive Tree-Branch Rope Swing (front-left)
  const swingFrame = new THREE.Group();
  swingFrame.position.set(-4.5, 0, -1.5);
  for (const sx of [-0.68, 0.68]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.5, 8)), matBark);
    leg.position.set(sx, 1.2, 0);
    leg.castShadow = true;
    swingFrame.add(leg);
  }
  const crossBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 1.75, 8)), matBark);
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.set(0, 2.38, 0);
  swingFrame.add(crossBar);
  const swingPivot = new THREE.Group();
  swingPivot.position.set(0, 2.38, 0);
  for (const sx of [-0.28, 0.28]) {
    const rope = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 1.95, 5)), matRope);
    rope.position.set(sx, -0.97, 0);
    swingPivot.add(rope);
  }
  const swingSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.72, 0.08, 0.34)), matPlank);
  swingSeat.position.set(0, -1.96, 0);
  swingSeat.castShadow = true;
  swingPivot.add(swingSeat);
  swingFrame.add(swingPivot);
  group.add(swingFrame);
  let swingBoostUntil = -10;
  interactables.push({
    id: "lns_swing",
    labelKm: "ទោងខ្សែពួរដើមឈើ",
    actionKm: "អង្គុយជិះទោងយោលលេង!",
    kind: "bridge",
    x: -4.5,
    z: -1.5,
    radius: 1.05,
    onTrigger: (t) => {
      swingBoostUntil = t + 4.0;
    },
  });

  // ---------------------------------------------------------------------------
  // 4. BIG TREES OF ALL 8 SPECIES (Composite multi-part, swaying, shake on tap/proximity)
  // ---------------------------------------------------------------------------
  const registerSway = (pivot: THREE.Object3D, worldX: number, worldZ: number, phase: number, amp = 0.032, speed = 1.05): SwayNode => {
    const node: SwayNode = {
      pivot,
      baseRotZ: pivot.rotation.z,
      baseRotX: pivot.rotation.x,
      phase,
      amp,
      speed,
      worldX,
      worldZ,
      shakeUntil: -10,
      shakeAmp: 0.11,
    };
    swayNodes.push(node);
    return node;
  };

  type TreeSpecies =
    | "banyan"
    | "sugar_palm"
    | "coconut"
    | "bamboo"
    | "banana"
    | "pine"
    | "sakura"
    | "flame"
    | "mango"
    | "raintree";

  const addTreeSpecies = (
    id: string,
    species: TreeSpecies,
    labelKm: string,
    x: number,
    z: number,
    scale: number,
    phase: number
  ) => {
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    root.scale.setScalar(scale);
    const swayPivot = new THREE.Group();
    root.add(swayPivot);

    if (species === "banyan") {
      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.56, 3.3, 9)), matBark);
      trunk.position.y = 1.65;
      trunk.castShadow = true;
      swayPivot.add(trunk);
      for (let i = 0; i < 4; i += 1) {
        const ang = (i / 4) * Math.PI * 2 + 0.3;
        const rootFin = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.3, 1.4, 5)), matBark);
        rootFin.position.set(Math.cos(ang) * 0.45, 0.65, Math.sin(ang) * 0.45);
        rootFin.rotation.z = -Math.cos(ang) * 0.32;
        rootFin.rotation.x = Math.sin(ang) * 0.32;
        swayPivot.add(rootFin);
      }
      const canopyOffsets: ReadonlyArray<[number, number, number, number]> = [
        [0, 3.8, 0, 1.65], [-1.05, 3.35, 0.35, 1.15], [1.05, 3.3, -0.28, 1.18], [0.2, 4.35, -0.35, 1.12],
      ];
      for (let i = 0; i < canopyOffsets.length; i += 1) {
        const [cx, cy, cz, cr] = canopyOffsets[i];
        const puff = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(cr, 1)), i % 2 === 0 ? matLeafDeep : matLeafBright);
        puff.position.set(cx, cy, cz);
        puff.scale.set(1.15, 0.72, 1.05);
        puff.castShadow = true;
        swayPivot.add(puff);
      }
      for (let i = 0; i < 5; i += 1) {
        const vine = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.02, 2.2, 5)), matLeafBright);
        const ang = (i / 5) * Math.PI * 2;
        vine.position.set(Math.cos(ang) * 0.95, 2.0, Math.sin(ang) * 0.95);
        swayPivot.add(vine);
      }
    } else if (species === "sugar_palm" || species === "coconut") {
      const lean = species === "coconut" ? 0.2 : 0.06;
      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.25, 5.1, 8)), matBarkLight);
      trunk.position.y = 2.55;
      trunk.rotation.z = lean;
      trunk.castShadow = true;
      swayPivot.add(trunk);
      const crown = new THREE.Group();
      crown.position.set(-Math.sin(lean) * 2.5, 4.95, 0);
      swayPivot.add(crown);
      const frondCount = species === "sugar_palm" ? 11 : 9;
      for (let i = 0; i < frondCount; i += 1) {
        const ang = (i / frondCount) * Math.PI * 2;
        const frond = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 2.1, 5)), i % 2 === 0 ? matLeafBright : matLeafDeep);
        frond.position.set(Math.cos(ang) * 0.95, Math.sin(i * 1.3) * 0.14, Math.sin(ang) * 0.95);
        frond.rotation.z = -Math.PI * 0.42;
        frond.rotation.y = -ang;
        frond.castShadow = true;
        crown.add(frond);
      }
      const fruitMat = trackMat(new THREE.MeshStandardMaterial({ color: species === "sugar_palm" ? 0x3b2314 : 0x65a30d, roughness: 0.65 }));
      for (let i = 0; i < 4; i += 1) {
        const ang = (i / 4) * Math.PI * 2;
        const fruit = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 8, 7)), fruitMat);
        fruit.position.set(Math.cos(ang) * 0.25, -0.22, Math.sin(ang) * 0.25);
        crown.add(fruit);
      }
    } else if (species === "bamboo") {
      for (let i = 0; i < 7; i += 1) {
        const bx = Math.cos((i / 7) * Math.PI * 2) * 0.34;
        const bz = Math.sin((i / 7) * Math.PI * 2) * 0.34;
        const h = 3.6 + (i % 3) * 0.85;
        const culm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.075, h, 7)), i % 2 === 0 ? matBamboo : matLeafBright);
        culm.position.set(bx, h * 0.5, bz);
        culm.rotation.z = (i - 3) * 0.03;
        culm.castShadow = true;
        swayPivot.add(culm);
        const tuft = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.45, 0)), matLeafBright);
        tuft.position.set(bx, h - 0.1, bz);
        tuft.scale.set(1.2, 0.65, 1.2);
        swayPivot.add(tuft);
      }
    } else if (species === "banana") {
      const stalk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.18, 2.0, 7)), matBamboo);
      stalk.position.y = 1.0;
      swayPivot.add(stalk);
      for (let i = 0; i < 6; i += 1) {
        const ang = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.04, 0.42)), matLeafBright);
        leaf.position.set(Math.cos(ang) * 0.78, 2.05 + (i % 2) * 0.16, Math.sin(ang) * 0.78);
        leaf.rotation.y = -ang;
        leaf.rotation.z = -0.32;
        leaf.castShadow = true;
        swayPivot.add(leaf);
      }
      const bunch = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.1, 0.45, 7)), matDuck);
      bunch.position.set(0.22, 1.65, 0.1);
      swayPivot.add(bunch);
    } else if (species === "pine") {
      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.15, 0.24, 2.4, 7)), matBark);
      trunk.position.y = 1.2;
      swayPivot.add(trunk);
      for (let tier = 0; tier < 4; tier += 1) {
        const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.38 - tier * 0.25, 1.65, 8)), matPine);
        cone.position.y = 2.05 + tier * 0.92;
        cone.castShadow = true;
        swayPivot.add(cone);
      }
    } else if (species === "mango") {
      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.42, 2.85, 9)), matBark);
      trunk.position.y = 1.42;
      trunk.castShadow = true;
      swayPivot.add(trunk);
      const canopyOffsets: ReadonlyArray<[number, number, number, number]> = [
        [0, 3.25, 0, 1.38], [-0.95, 2.95, 0.25, 0.98], [0.92, 2.9, -0.25, 1.02], [0.1, 3.85, -0.15, 0.92],
      ];
      for (let i = 0; i < canopyOffsets.length; i += 1) {
        const [cx, cy, cz, cr] = canopyOffsets[i];
        const puff = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(cr, 1)), i % 2 === 0 ? matLeafDeep : matLeafBright);
        puff.position.set(cx, cy, cz);
        puff.scale.set(1.16, 0.8, 1.08);
        puff.castShadow = true;
        swayPivot.add(puff);
      }
      const mangoMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42 }));
      for (let i = 0; i < 6; i += 1) {
        const ang = (i / 6) * Math.PI * 2;
        const mango = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 8, 7)), mangoMat);
        mango.scale.set(0.85, 1.25, 0.85);
        mango.position.set(Math.cos(ang) * 0.92, 2.28 + (i % 2) * 0.16, Math.sin(ang) * 0.92);
        swayPivot.add(mango);
      }
    } else if (species === "raintree") {
      // Iconic Cambodian giant umbrella rain tree (Samanea saman / ដើមអំពិលទឹកយក្ស)
      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.64, 3.4, 10)), matBark);
      trunk.position.y = 1.7;
      trunk.castShadow = true;
      swayPivot.add(trunk);
      for (let i = 0; i < 5; i += 1) {
        const ang = (i / 5) * Math.PI * 2 + 0.18;
        const rootFin = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 1.35, 5)), matBark);
        rootFin.position.set(Math.cos(ang) * 0.52, 0.62, Math.sin(ang) * 0.52);
        rootFin.rotation.z = -Math.cos(ang) * 0.34;
        rootFin.rotation.x = Math.sin(ang) * 0.34;
        swayPivot.add(rootFin);
      }
      const umbrellaOffsets: ReadonlyArray<[number, number, number, number]> = [
        [0, 4.15, 0, 2.1], [-1.75, 3.72, 0.45, 1.45], [1.75, 3.68, -0.35, 1.48], [0.25, 3.82, 1.35, 1.3], [-0.35, 3.78, -1.35, 1.28],
      ];
      for (let i = 0; i < umbrellaOffsets.length; i += 1) {
        const [cx, cy, cz, cr] = umbrellaOffsets[i];
        const puff = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(cr, 1)), i % 2 === 0 ? matLeafDeep : matLeafBright);
        puff.position.set(cx, cy, cz);
        puff.scale.set(1.28, 0.52, 1.22);
        puff.castShadow = true;
        swayPivot.add(puff);
      }
    } else {
      // sakura or flame
      const matA = species === "sakura" ? matLeafSakura : matLeafFlame;
      const matB = species === "sakura" ? matLeafSakuraDeep : matLeafGold;
      const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.34, 2.7, 8)), matBark);
      trunk.position.y = 1.35;
      trunk.castShadow = true;
      swayPivot.add(trunk);
      const blobs: ReadonlyArray<[number, number, number, number]> = [
        [0, 3.15, 0, 1.28], [-0.88, 2.85, 0.3, 0.92], [0.85, 2.9, -0.25, 0.95], [0.1, 3.7, -0.25, 0.85],
      ];
      for (let i = 0; i < blobs.length; i += 1) {
        const [bx, by, bz, br] = blobs[i];
        const b = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(br, 1)), i % 2 === 0 ? matA : matB);
        b.position.set(bx, by, bz);
        b.scale.set(1.12, 0.78, 1.05);
        b.castShadow = true;
        swayPivot.add(b);
      }
      // Drifting blossom petals around sakura/flame trees
      for (let i = 0; i < 4; i += 1) {
        const petal = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.11, 0.08)), i % 2 === 0 ? matA : matB);
        petal.position.set(x + (i - 1.5) * 0.65, 1.8 + i * 0.35, z + 0.4);
        group.add(petal);
        floatingPetals.push({ mesh: petal, cx: x, cz: z, phase: phase + i * 1.4, speed: 0.65 + (i % 3) * 0.2, baseY: 2.2 });
      }
    }

    group.add(root);
    const sn = registerSway(swayPivot, x, z, phase, 0.032, 0.95 + (phase % 0.4));
    interactables.push({
      id,
      labelKm,
      actionKm: "ប៉ះអង្រួនដើមឈើ & ជ្រុះស្លឹក!",
      kind: "tree",
      x,
      z,
      radius: 1.05 * scale,
      swayNode: sn,
    });
  };

  const treePlacements: ReadonlyArray<[string, TreeSpecies, string, number, number, number]> = [
    ["lns_tree_banyan_l", "banyan", "ដើមជ្រៃយក្ស", -9.2, -2.5, 1.18],
    ["lns_tree_banyan_r", "banyan", "ដើមជ្រៃយក្ស", 9.4, -3.1, 1.15],
    ["lns_tree_banyan_back", "banyan", "ដើមជ្រៃយក្ស", 2.2, -12.6, 1.24],
    ["lns_tree_palm_l", "sugar_palm", "ដើមត្នោតខ្មែរ", -7.2, 2.2, 1.05],
    ["lns_tree_palm_r", "sugar_palm", "ដើមត្នោតខ្មែរ", 8.8, 1.6, 1.02],
    ["lns_tree_palm_back", "sugar_palm", "ដើមត្នោតខ្មែរ", -3.4, -12.0, 1.08],
    ["lns_tree_coconut_l", "coconut", "ដើមដូងមាត់ទន្លេ", -5.4, -4.1, 0.96],
    ["lns_tree_coconut_r", "coconut", "ដើមដូងមាត់ទន្លេ", 6.2, -4.0, 0.98],
    ["lns_tree_bamboo_l", "bamboo", "គុម្ពឫស្សី", -8.3, 0.4, 1.05],
    ["lns_tree_bamboo_r", "bamboo", "គុម្ពឫស្សី", 7.6, -1.6, 1.02],
    ["lns_tree_banana_l", "banana", "ដើមចេក", -6.0, 0.65, 1.0],
    ["lns_tree_banana_r", "banana", "ដើមចេក", 7.1, 2.8, 0.98],
    ["lns_tree_pine_bl", "pine", "ដើមស្រល់ភ្នំ", -11.4, -9.8, 1.25],
    ["lns_tree_pine_br", "pine", "ដើមស្រល់ភ្នំ", 10.6, -10.8, 1.28],
    ["lns_tree_sakura_r", "sakura", "ដើមផ្កាសាគូរ៉ា", 5.8, 0.1, 0.96],
    ["lns_tree_sakura_bl", "sakura", "ដើមផ្កាសាគូរ៉ា", -3.2, -10.6, 1.04],
    ["lns_tree_flame_l", "flame", "ដើមក្ងោកមាស", -6.4, -1.9, 0.98],
    ["lns_tree_flame_br", "flame", "ដើមក្ងោកមាស", 7.8, -10.6, 1.12],
    ["lns_tree_mango_l", "mango", "ដើមស្វាយធំ", -4.6, 3.35, 1.04],
    ["lns_tree_raintree_br", "raintree", "ដើមអំពិលទឹកយក្ស", 10.2, -1.15, 1.12],
  ];
  treePlacements.forEach(([id, sp, lbl, x, z, sc], idx) => addTreeSpecies(id, sp, lbl, x, z, sc, idx * 0.7));

  // ---------------------------------------------------------------------------
  // 5. WATERSIDE GRASSES, REEDS, FERNS, WATER HYACINTH & LOTUSES (ALL 6 SPECIES)
  // ---------------------------------------------------------------------------
  // 5A. Instanced shoreline grass blades waving smoothly across both riverbanks & meadow
  const bladeCount = 420;
  const bladeGeo = trackGeo(new THREE.ConeGeometry(0.055, 0.42, 3));
  bladeGeo.translate(0, 0.21, 0);
  const bladeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4d9a38, roughness: 0.78 }));
  const grassInst = new THREE.InstancedMesh(bladeGeo, bladeMat, bladeCount);
  grassInst.frustumCulled = false;
  const dummy = new THREE.Object3D();
  const tintColor = new THREE.Color();
  for (let i = 0; i < bladeCount; i += 1) {
    const bankSide = i % 2 === 0 ? 1 : -1;
    const gx = ((i * 17.3) % 34) - 17;
    const gz =
      i < 300
        ? getLivingNatureRiverCenterZ(gx) + bankSide * (LIVING_NATURE_RIVER_HALF_WIDTH + 0.18 + (i % 7) * 0.18)
        : Math.cos(i * 1.1) * 8.2;
    const finalZ = i < 300 ? gz : Math.abs(gz) < 3.4 ? (gz >= 0 ? 3.55 + (i % 5) * 0.35 : -3.85 - (i % 5) * 0.2) : gz;
    dummy.position.set(gx, 0, finalZ);
    dummy.rotation.set((i % 5 - 2) * 0.08, i * 0.7, (i % 3 - 1) * 0.12);
    const sc = 0.7 + (i % 6) * 0.16;
    dummy.scale.set(sc, sc * (1 + (i % 4) * 0.18), sc);
    dummy.updateMatrix();
    grassInst.setMatrixAt(i, dummy.matrix);
    tintColor.setHSL(0.26 + (i % 5) * 0.025, 0.56, 0.34 + (i % 4) * 0.06);
    grassInst.setColorAt(i, tintColor);
  }
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  grassInst.computeBoundingSphere();
  group.add(grassInst);

  // 5B. Cattails / Bulrushes & Tall Pampas Reeds along water edges (interactive bend!)
  const matCattailHead = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.92 }));
  const matReedPlume = trackMat(new THREE.MeshStandardMaterial({ color: 0xe7d8b9, roughness: 0.85 }));
  const reedSpots: ReadonlyArray<[number, number, "cattail" | "pampas"]> = [
    [-4.3, -4.35, "cattail"], [-1.6, -4.25, "pampas"], [1.65, -4.3, "cattail"], [4.35, -4.35, "pampas"],
    [6.6, -4.65, "cattail"], [-5.2, -9.0, "cattail"], [3.6, -9.2, "pampas"], [2.85, 2.95, "cattail"],
    [6.85, 2.55, "pampas"], [3.15, 3.65, "pampas"],
  ];
  reedSpots.forEach(([rx, rz, kind], idx) => {
    const clump = new THREE.Group();
    clump.position.set(rx, 0, rz);
    for (let s = 0; s < 5; s += 1) {
      const stalk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.022, 0.85 + (s % 3) * 0.25, 5)), matLeafBright);
      const ox = (s - 2) * 0.12;
      const oz = (s % 2) * 0.12;
      stalk.position.set(ox, 0.45, oz);
      stalk.rotation.z = (s - 2) * 0.07;
      clump.add(stalk);
      const tip = new THREE.Mesh(
        trackGeo(kind === "cattail" ? new THREE.CylinderGeometry(0.04, 0.04, 0.22, 6) : new THREE.ConeGeometry(0.07, 0.28, 6)),
        kind === "cattail" ? matCattailHead : matReedPlume
      );
      tip.position.set(ox - (s - 2) * 0.04, 0.88 + (s % 3) * 0.18, oz);
      clump.add(tip);
    }
    group.add(clump);
    const sn = registerSway(clump, rx, rz, idx * 0.8, 0.09, 1.55);
    interactables.push({
      id: `lns_grass_${idx}`,
      labelKm: kind === "cattail" ? "ស្មៅកក់ & ត្រែងមាត់ទឹក" : "ស្មៅដំរី & កន្ទុយកញ្ជ្រោង",
      actionKm: "ប៉ះស្មៅមាត់ទឹកយោលតាមខ្យល់!",
      kind: "grass",
      x: rx,
      z: rz,
      radius: 0.72,
      swayNode: sn,
    });
  });

  // 5C. River Ferns around mossy boulders & trees
  const fernSpots: ReadonlyArray<[number, number]> = [
    [-5.1, 1.5], [-4.8, -3.5], [4.1, 0.9], [6.4, 1.1], [-7.2, -3.1], [1.9, 3.3],
  ];
  fernSpots.forEach(([fx, fz], idx) => {
    const fg = new THREE.Group();
    fg.position.set(fx, 0, fz);
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.72, 4)), matFern);
      frond.position.set(Math.cos(ang) * 0.28, 0.24, Math.sin(ang) * 0.28);
      frond.rotation.z = -Math.PI * 0.36;
      frond.rotation.y = -ang;
      fg.add(frond);
    }
    group.add(fg);
    const sn = registerSway(fg, fx, fz, idx * 0.65, 0.06, 1.4);
    interactables.push({
      id: `lns_fern_${idx}`,
      labelKm: "ដើមប៉្រង / ផ្សិតព្រៃ",
      actionKm: "ប៉ះស្លឹកប៉្រងបៃតងខ្ចី!",
      kind: "grass",
      x: fx,
      z: fz,
      radius: 0.6,
      swayNode: sn,
    });
  });

  // 5D. Floating Lotuses & Purple Water Hyacinths on river and pond
  const lotusSpots: ReadonlyArray<[number, number, "lotus_pink" | "lotus_white" | "hyacinth", number]> = [
    [-4.2, getLivingNatureRiverCenterZ(-4.2) + 0.6, "lotus_pink", 0],
    [-1.4, getLivingNatureRiverCenterZ(-1.4) + 1.0, "lotus_white", 0],
    [1.6, getLivingNatureRiverCenterZ(1.6) - 0.8, "hyacinth", 0],
    [4.1, getLivingNatureRiverCenterZ(4.1) + 0.9, "lotus_pink", 0],
    [-5.8, getLivingNatureRiverCenterZ(-5.8) - 0.6, "hyacinth", 0],
    [LIVING_NATURE_POND_CENTER.x - 1.1, LIVING_NATURE_POND_CENTER.z + 0.35, "lotus_pink", LIVING_NATURE_POND_CENTER.surfaceY],
    [LIVING_NATURE_POND_CENTER.x + 1.1, LIVING_NATURE_POND_CENTER.z - 0.3, "lotus_white", LIVING_NATURE_POND_CENTER.surfaceY],
    [LIVING_NATURE_POND_CENTER.x + 0.85, LIVING_NATURE_POND_CENTER.z + 0.62, "hyacinth", LIVING_NATURE_POND_CENTER.surfaceY],
  ];
  lotusSpots.forEach(([lx, lz, kind, by], idx) => {
    const lg = new THREE.Group();
    lg.position.set(lx, by + 0.015, lz);
    const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 12)), matLotusPad);
    lg.add(pad);
    const bloomMat = kind === "lotus_pink" ? matLotusPink : kind === "lotus_white" ? matLotusWhite : matHyacinth;
    const bloom = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(kind === "hyacinth" ? 0.11 : 0.14, 0)), bloomMat);
    bloom.position.set(0, 0.1, 0);
    lg.add(bloom);
    group.add(lg);
    playProps.push({
      id: `lns_lotus_${idx}`,
      labelKm: kind === "hyacinth" ? "ផ្កាកំប្លោកអណ្តែតទឹក" : "ផ្កាឈូករីកលើទឹក",
      actionKm: "ប៉ះផ្កាទឹកបង្កើតរលក!",
      kind: "grass",
      root: lg,
      baseX: lx,
      baseY: by + 0.015,
      baseZ: lz,
      radius: 0.55,
      reactUntil: -10,
      anim: "flower",
      phase: idx * 0.9,
    });
  });

  // ---------------------------------------------------------------------------
  // 6. ALL 7 FISH SPECIES (Swimming & leaping with expanding splash rings!)
  // ---------------------------------------------------------------------------
  const addFish = (
    id: string,
    labelKm: string,
    bodyHex: number,
    stripeHex: number | null,
    scale: number,
    zone: "river" | "pond",
    laneZ: number,
    baseX: number,
    speed: number,
    swimDir: 1 | -1,
    leapInterval: number,
    leapPhase: number
  ) => {
    const root = new THREE.Group();
    root.scale.setScalar(scale);
    const bodyMat = trackMat(new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.28, metalness: 0.22 }));
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 10, 8)), bodyMat);
    body.scale.set(0.65, 0.78, 1.85);
    root.add(body);
    if (stripeHex !== null) {
      const sMat = trackMat(new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.3 }));
      const stripe = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 8, 6)), sMat);
      stripe.position.set(0, 0.04, 0.06);
      stripe.scale.set(0.75, 0.7, 0.8);
      root.add(stripe);
    }
    const dorsal = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.18, 4)), bodyMat);
    dorsal.position.set(0, 0.15, -0.02);
    dorsal.rotation.x = -0.5;
    root.add(dorsal);
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.28);
    const tail = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.13, 0.24, 4)), bodyMat);
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.1;
    tail.scale.set(0.35, 1, 1.1);
    tailPivot.add(tail);
    root.add(tailPivot);
    const eyeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x111827 }));
    for (const sx of [-0.085, 0.085]) {
      const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.022, 6, 5)), eyeMat);
      eye.position.set(sx, 0.03, 0.23);
      root.add(eye);
    }
    group.add(root);

    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    const ring = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.16, 0.24, 24)), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.visible = false;
    group.add(ring);

    const fe: FishEntry = {
      id,
      labelKm,
      actionKm: "ត្រីលោតឡើងលេងបែកផ្កាទឹក!",
      root,
      tailPivot,
      ring,
      ringMat,
      zone,
      laneZ,
      baseX,
      speed,
      swimDir,
      leapPhase,
      leapInterval,
      forcedLeapStart: -10,
      speciesRadius: Math.max(0.65, scale * 0.72),
    };
    fishList.push(fe);
  };

  addFish("lns_fish_gold_koi", "ត្រីខយមាស", 0xf59e0b, 0xfef08a, 1.05, "river", -0.8, -6, 1.1, 1, 5.2, 0.4);
  addFish("lns_fish_kohaku", "ត្រីខយក្រហម-ស", 0xef4444, 0xffffff, 1.0, "river", 0.4, -2, 0.95, -1, 6.0, 2.1);
  addFish("lns_fish_silver", "ត្រីទន្លេប្រាក់-ខៀវ", 0x38bdf8, 0xe0f2fe, 0.9, "river", 0.95, 2, 1.35, 1, 4.8, 1.2);
  addFish("lns_fish_orange", "ត្រីទឹកក្រូច", 0xf97316, 0xffffff, 0.85, "river", -0.3, 6, 1.15, -1, 5.6, 3.0);
  addFish("lns_fish_jade", "ត្រីគល់រាំងបៃតង", 0x10b981, 0xa7f3d0, 1.15, "river", 0.1, -9, 0.88, 1, 6.5, 0.8);
  addFish("lns_fish_catfish", "ត្រីរាជយក្សទន្លេ", 0x64748b, 0xfbbf24, 1.55, "river", -1.1, 4, 0.72, -1, 7.8, 2.4);
  addFish("lns_fish_minnow_a", "ហ្វូងត្រីល្អិតភ្លឺ", 0x22d3ee, null, 0.55, "river", 1.25, -4, 1.65, 1, 3.9, 0.5);
  addFish("lns_fish_minnow_b", "ហ្វូងត្រីល្អិតភ្លឺ", 0xfde047, null, 0.52, "river", -1.3, 1, 1.75, -1, 4.1, 1.8);
  addFish("lns_pond_koi_a", "ត្រីខយស្រះឈូក", 0xf97316, 0xffffff, 0.72, "pond", 0.15, 0, 0.75, 1, 5.0, 0.3);
  addFish("lns_pond_koi_b", "ត្រីខយមាសស្រះឈូក", 0xfacc15, 0xfef9c3, 0.68, "pond", -0.15, 1.8, 0.68, -1, 5.5, 2.0);
  addFish("lns_pond_koi_c", "ត្រីក្រហមស្រះឈូក", 0xef4444, 0xfecaca, 0.64, "pond", 0.28, 3.5, 0.82, 1, 4.6, 1.1);

  // ---------------------------------------------------------------------------
  // 7. ALL ARTICULATED WILDLIFE SPECIES + PEACOCK, FLAMINGOS, BUTTERFLIES, FIREFLIES
  // ---------------------------------------------------------------------------
  const addWildlife = (
    id: string,
    characterId: Story3DWildlifeCharacterId,
    labelKm: string,
    actionKm: string,
    x: number,
    z: number,
    scale: number,
    rotY: number,
    action: string,
    seed: number,
    orbit?: WildlifeEntry["orbit"],
    withDrinkRing = false
  ) => {
    const rig = buildPixarWildlifeRigById(characterId, 4);
    rig.root.position.set(x, orbit ? orbit.cy : 0, z);
    rig.root.rotation.y = rotY;
    rig.root.scale.setScalar(scale);
    group.add(rig.root);

    let drinkRingA: THREE.Mesh | undefined;
    let drinkRingB: THREE.Mesh | undefined;
    let drinkMatA: THREE.MeshBasicMaterial | undefined;
    let drinkMatB: THREE.MeshBasicMaterial | undefined;
    if (withDrinkRing) {
      drinkMatA = trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      drinkMatB = trackMat(new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
      drinkRingA = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.14, 0.22, 20)), drinkMatA);
      drinkRingB = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.14, 0.22, 20)), drinkMatB);
      drinkRingA.rotation.x = -Math.PI / 2;
      drinkRingB.rotation.x = -Math.PI / 2;
      group.add(drinkRingA, drinkRingB);
    }

    const entry: WildlifeEntry = {
      id,
      labelKm,
      actionKm,
      rig,
      characterId,
      action,
      cycleDur: 9 + (seed % 5),
      seed,
      homeX: x,
      homeZ: z,
      radius: Math.max(0.85, scale * 0.9),
      reactUntil: -10,
      orbit,
      drinkRingA,
      drinkRingB,
      drinkMatA,
      drinkMatB,
    };
    wildlifeList.push(entry);
    interactables.push({
      id,
      labelKm,
      actionKm,
      kind: "wildlife",
      x,
      z,
      radius: entry.radius,
      wildlife: entry,
    });
  };

  addWildlife("lns_elephant_fam", "wildlife_elephant_family", "គ្រួសារដំរីព្រៃ", "ដំរីលើកប្រមោយស្វាគមន៍!", -6.8, -1.0, 0.92, 0.72, "walk_drink", 1, undefined, true);
  addWildlife("lns_elephant", "wildlife_elephant", "ដំរីផឹកទឹកទន្លេ", "ដំរីបាញ់ទឹកលេងសប្បាយ!", -4.6, -4.45, 0.85, 2.75, "walk_drink", 2, undefined, true);
  addWildlife("lns_deer", "wildlife_deer", "សត្វប្រើសព្រៃ", "ប្រើសលោតលេងជិតមាត់ទន្លេ!", 4.55, -3.9, 0.92, -0.55, "walk_drink", 3, undefined, true);
  addWildlife("lns_muntjac", "wildlife_muntjac", "សត្វឈ្លូស", "ឈ្លូសងាកស្វាគមន៍កក់ក្ដៅ!", 5.2, -1.9, 0.88, -1.1, "idle", 4);
  addWildlife("lns_tiger", "wildlife_tiger", "ខ្លាធំព្រៃជ្រៅ", "ខ្លាធំងាកមើល & លោតលេង!", -9.6, -6.2, 0.82, 0.6, "idle", 5);
  addWildlife("lns_tiger_cub", "wildlife_tiger_cub", "កូនខ្លាគួរស្រឡាញ់", "កូនខ្លាលោតកំសាន្ត!", -5.3, 1.9, 0.86, 0.95, "cheer_hop", 6);
  addWildlife("lns_bear", "wildlife_bear", "ខ្លាឃ្មុំព្រៃ", "ខ្លាឃ្មុំលើកដៃស្វាគមន៍!", 8.4, -5.6, 0.88, -0.9, "wave", 7);
  addWildlife("lns_wolf", "wildlife_wolf", "ចចកភ្នំ", "ចចកងាកក្បាលស្តាប់សំឡេង!", 9.8, -8.5, 0.84, -1.3, "idle", 8);
  addWildlife("lns_monkey", "wildlife_monkey", "ស្វាលេងលើមាត់ទន្លេ", "ស្វាលោតលេង & បក់ដៃ!", -5.9, -2.55, 0.95, 0.85, "cheer_hop", 9);
  addWildlife("lns_crocodile", "wildlife_crocodile", "ក្រពើទន្លេ", "ក្រពើហែលលេងលើផ្ទៃទឹក!", 3.6, getLivingNatureRiverCenterZ(3.6) - 0.5, 0.82, -1.5, "idle", 10);
  addWildlife("lns_rabbit", "wildlife_rabbit", "ទន្សាយស្លូតបូត", "ទន្សាយលោតលើស្មៅខ្ចី!", 2.55, 2.25, 0.98, -0.8, "cheer_hop", 11);
  addWildlife("lns_owl", "wildlife_owl", "ទីទុយយាមដើមជ្រៃ", "ទីទុយបក់ស្លាបស្វាគមន៍!", -8.1, -2.95, 0.92, 0.55, "idle", 12);
  addWildlife("lns_snake", "wildlife_snake", "ពស់ព្រៃបៃតង", "ពស់វៀនលេងក្រោមដើមប៉្រង!", 6.2, -1.1, 0.9, -1.2, "idle", 13);
  addWildlife("lns_eagle", "wildlife_eagle", "ឥន្ទ្រីហើរលើទឹកជ្រោះ", "ឥន្ទ្រីហោះជុំភ្នំទឹកជ្រោះ!", 0, -9, 1.0, 0, "soar_glide", 14, { cx: -2.0, cy: 5.8, cz: -8.5, rx: 8.5, rz: 4.5, speed: 0.34, phase: 0 });
  addWildlife("lns_birds", "wildlife_bird_family", "ហ្វូងបក្សីចម្រុះ", "បក្សីហើរច្រៀងលើទន្លេ!", 2, -6, 0.95, 0, "soar_glide", 15, { cx: 1.5, cy: 4.6, cz: -6.5, rx: 7.2, rz: 3.4, speed: 0.48, phase: 2.1 });

  // Procedural Fanning Peacock (right meadow)
  const peacockRoot = new THREE.Group();
  peacockRoot.position.set(4.15, 0, 0.3);
  peacockRoot.rotation.y = -0.8;
  const pBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4 }));
  const pBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 10, 8)), pBodyMat);
  pBody.position.y = 0.42;
  pBody.scale.set(0.85, 0.9, 1.3);
  const pNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.08, 0.42, 8)), trackMat(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })));
  pNeck.position.set(0, 0.7, 0.2);
  const pHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 8, 8)), trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 })));
  pHead.position.set(0, 0.92, 0.24);
  const peacockFeathers: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i += 1) {
    const f = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.11, 0.85, 6)),
      trackMat(new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x14b8a6 : 0x3b82f6, roughness: 0.45 }))
    );
    f.position.set((i - 3) * 0.14, 0.72, -0.22);
    f.rotation.z = -(i - 3) * 0.22;
    f.rotation.x = -0.28;
    peacockRoot.add(f);
    peacockFeathers.push(f);
  }
  peacockRoot.add(pBody, pNeck, pHead);
  group.add(peacockRoot);
  let peacockReactUntil = -10;
  interactables.push({
    id: "lns_peacock",
    labelKm: "សត្វក្ងោកបក់កន្ទុយ",
    actionKm: "ក្ងោកលាតកន្ទុយចម្រុះពណ៌!",
    kind: "wildlife",
    x: 4.15,
    z: 0.3,
    radius: 0.9,
    onTrigger: (t) => {
      peacockReactUntil = t + 2.4;
    },
  });

  // Procedural Pink Flamingos wading in shallow river edge
  const flamingoEntries: Array<{ root: THREE.Group; headPivot: THREE.Object3D; baseY: number; reactUntil: number }> = [];
  const matFlamingo = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5 }));
  const matLegF = trackMat(new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.6 }));
  const fPositions: ReadonlyArray<[number, number]> = [
    [1.45, getLivingNatureRiverCenterZ(1.45) + 1.5],
    [2.15, getLivingNatureRiverCenterZ(2.15) + 1.35],
  ];
  fPositions.forEach(([fx, fz], idx) => {
    const fg = new THREE.Group();
    fg.position.set(fx, 0, fz);
    for (const sx of [-0.06, 0.06]) {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 5)), matLegF);
      leg.position.set(sx, 0.31, 0);
      fg.add(leg);
    }
    const fBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 10, 8)), matFlamingo);
    fBody.position.y = 0.66;
    fBody.scale.set(0.85, 0.8, 1.25);
    const fHeadPivot = new THREE.Group();
    fHeadPivot.position.set(0, 0.72, 0.14);
    const fNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.045, 0.44, 7)), matFlamingo);
    fNeck.position.y = 0.22;
    const fHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 8)), matFlamingo);
    fHead.position.y = 0.45;
    fHeadPivot.add(fNeck, fHead);
    fg.add(fBody, fHeadPivot);
    group.add(fg);
    const fe = { root: fg, headPivot: fHeadPivot, baseY: 0, reactUntil: -10 };
    flamingoEntries.push(fe);
    interactables.push({
      id: `lns_flamingo_${idx}`,
      labelKm: "សត្វហ្លាមីងហ្គោផ្កាឈូក",
      actionKm: "ហ្លាមីងហ្គោលោតលេងទឹករាក់!",
      kind: "wildlife",
      x: fx,
      z: fz,
      radius: 0.75,
      onTrigger: (t) => {
        fe.reactUntil = t + 2.0;
        triggerTapRipple(fx, fz, t);
      },
    });
  });

  // Procedural Long-Necked Giraffe browsing canopy leaves (back-right meadow)
  const giraffeRoot = new THREE.Group();
  giraffeRoot.position.set(7.4, 0, -2.55);
  giraffeRoot.rotation.y = -0.82;
  const matGiraffe = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.62 }));
  const matGiraffeSpot = trackMat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 }));
  for (const [lx, lz] of [[-0.22, -0.32], [0.22, -0.32], [-0.22, 0.32], [0.22, 0.32]] as const) {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.055, 1.55, 7)), matGiraffe);
    leg.position.set(lx, 0.77, lz);
    leg.castShadow = true;
    giraffeRoot.add(leg);
  }
  const gBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.56, 1.12)), matGiraffe);
  gBody.position.set(0, 1.68, 0);
  gBody.castShadow = true;
  giraffeRoot.add(gBody);
  const gNeckPivot = new THREE.Group();
  gNeckPivot.position.set(0, 1.88, 0.42);
  const gNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.18, 2.05, 8)), matGiraffe);
  gNeck.position.set(0, 0.98, 0.14);
  gNeck.rotation.x = 0.16;
  gNeck.castShadow = true;
  const gHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.2, 0.42)), matGiraffe);
  gHead.position.set(0, 1.98, 0.4);
  for (const sx of [-0.07, 0.07]) {
    const horn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.025, 0.16, 5)), matGiraffeSpot);
    horn.position.set(sx, 2.14, 0.28);
    gNeckPivot.add(horn);
  }
  for (let i = 0; i < 4; i += 1) {
    const spot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.07, 6, 5)), matGiraffeSpot);
    spot.position.set(i % 2 === 0 ? 0.13 : -0.13, 0.5 + i * 0.35, 0.12 + i * 0.04);
    gNeckPivot.add(spot);
  }
  gNeckPivot.add(gNeck, gHead);
  giraffeRoot.add(gNeckPivot);
  group.add(giraffeRoot);
  let giraffeReactUntil = -10;
  interactables.push({
    id: "lns_giraffe",
    labelKm: "សត្វហ្សីរ៉ាហ្វកវែង",
    actionKm: "ហ្សីរ៉ាហ្វងាកកវែងស៊ីស្លឹកឈើ!",
    kind: "wildlife",
    x: 7.4,
    z: -2.55,
    radius: 1.05,
    onTrigger: (t) => {
      giraffeReactUntil = t + 2.4;
    },
  });

  // Procedural Colorful Toucans perched in giant trees
  const toucanEntries: Array<{ root: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; baseY: number; reactUntil: number }> = [];
  const matToucanBody = trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45 }));
  const matToucanBeak = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 }));
  const matToucanChest = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.48 }));
  const toucanSpots: ReadonlyArray<[number, number, number]> = [
    [-8.1, 3.15, -1.75],
    [8.4, 3.2, -2.15],
  ];
  toucanSpots.forEach(([tx, ty, tz], idx) => {
    const tg = new THREE.Group();
    tg.position.set(tx, ty, tz);
    tg.rotation.y = idx === 0 ? 0.9 : -0.9;
    const tb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 8, 7)), matToucanBody);
    tb.scale.set(0.85, 1.05, 1.2);
    const chest = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 7, 6)), matToucanChest);
    chest.position.set(0, -0.02, 0.11);
    const beak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.06, 0.28, 6)), matToucanBeak);
    beak.rotation.x = Math.PI * 0.5;
    beak.position.set(0, 0.06, 0.24);
    const wGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.03, 0.14));
    const wl = new THREE.Mesh(wGeo, matToucanBody);
    wl.position.set(-0.18, 0.02, -0.02);
    const wr = new THREE.Mesh(wGeo, matToucanBody);
    wr.position.set(0.18, 0.02, -0.02);
    tg.add(tb, chest, beak, wl, wr);
    group.add(tg);
    const te = { root: tg, wingL: wl, wingR: wr, baseY: ty, reactUntil: -10 };
    toucanEntries.push(te);
    interactables.push({
      id: `lns_toucan_${idx}`,
      labelKm: "សត្វទូកានចម្រុះពណ៌",
      actionKm: "ទូកានទះស្លាប & ច្រៀងសប្បាយ!",
      kind: "wildlife",
      x: tx,
      z: tz,
      radius: 1.05,
      onTrigger: (t) => {
        te.reactUntil = t + 2.0;
      },
    });
  });

  // Procedural Lotus-Pad Frogs hopping on the foreground lotus pond
  const frogEntries: Array<{ root: THREE.Group; baseX: number; baseZ: number; baseY: number; phase: number; reactUntil: number }> = [];
  const matFrog = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.42 }));
  const matFrogBelly = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9f99d, roughness: 0.5 }));
  const frogSpots: ReadonlyArray<[number, number]> = [
    [LIVING_NATURE_POND_CENTER.x - 0.78, LIVING_NATURE_POND_CENTER.z + 0.42],
    [LIVING_NATURE_POND_CENTER.x + 0.88, LIVING_NATURE_POND_CENTER.z - 0.25],
  ];
  frogSpots.forEach(([fx, fz], idx) => {
    const fg = new THREE.Group();
    const baseY = LIVING_NATURE_POND_CENTER.surfaceY + 0.04;
    fg.position.set(fx, baseY, fz);
    const fb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 8, 7)), matFrog);
    fb.scale.set(1.05, 0.68, 1.2);
    const belly = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 7, 5)), matFrogBelly);
    belly.position.set(0, -0.02, 0.04);
    for (const sx of [-0.055, 0.055]) {
      const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 6, 5)), matFrogBelly);
      eye.position.set(sx, 0.068, 0.075);
      fg.add(eye);
    }
    fg.add(fb, belly);
    group.add(fg);
    const fe = { root: fg, baseX: fx, baseZ: fz, baseY, phase: idx * 2.4, reactUntil: -10 };
    frogEntries.push(fe);
    interactables.push({
      id: `lns_frog_${idx}`,
      labelKm: "កង្កែបលើស្លឹកឈូក",
      actionKm: "កង្កែបលោតផ្លោះស្រះឈូក!",
      kind: "wildlife",
      x: fx,
      z: fz,
      radius: 0.72,
      onTrigger: (t) => {
        fe.reactUntil = t + 2.0;
        triggerTapRipple(fx, fz, t);
      },
    });
  });

  // Procedural White River Heron wading near the rapids edge
  const heronRoot = new THREE.Group();
  heronRoot.position.set(-5.85, 0, -7.2);
  heronRoot.rotation.y = 0.6;
  const matHeron = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 }));
  for (const sx of [-0.055, 0.055]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.014, 0.56, 5)), matBeak);
    leg.position.set(sx, 0.28, 0);
    heronRoot.add(leg);
  }
  const hBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 10, 8)), matHeron);
  hBody.position.y = 0.58;
  hBody.scale.set(0.8, 0.76, 1.35);
  const hNeckPivot = new THREE.Group();
  hNeckPivot.position.set(0, 0.62, 0.14);
  const hNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.04, 0.42, 6)), matHeron);
  hNeck.position.y = 0.21;
  const hHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 8, 7)), matHeron);
  hHead.position.y = 0.43;
  const hBeak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.025, 0.22, 5)), matBeak);
  hBeak.rotation.x = Math.PI * 0.5;
  hBeak.position.set(0, 0.42, 0.15);
  hNeckPivot.add(hNeck, hHead, hBeak);
  heronRoot.add(hBody, hNeckPivot);
  group.add(heronRoot);
  let heronReactUntil = -10;
  interactables.push({
    id: "lns_heron",
    labelKm: "សត្វក្រសាសមាត់ទន្លេ",
    actionKm: "ក្រសាសចាប់ត្រីនៅមាត់អូរ!",
    kind: "wildlife",
    x: -5.85,
    z: -7.2,
    radius: 0.85,
    onTrigger: (t) => {
      heronReactUntil = t + 2.0;
      triggerTapRipple(-5.85, -7.2, t);
    },
  });

  // Procedural Butterflies & Dragonflies fluttering over wildflowers & pond
  const bfColors = [0xfacc15, 0x38bdf8, 0xf472b6, 0xa855f7, 0xf97316, 0x22d3ee];
  for (let i = 0; i < 8; i += 1) {
    const bf = new THREE.Group();
    const wMat = trackMat(new THREE.MeshBasicMaterial({ color: bfColors[i % bfColors.length], side: THREE.DoubleSide }));
    const wl = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(i >= 6 ? 0.08 : 0.11, 6)), wMat);
    wl.scale.set(i >= 6 ? 2.1 : 1.0, 0.7, 1);
    wl.position.x = -0.09;
    const wr = wl.clone();
    wr.position.x = 0.09;
    const wlPivot = new THREE.Group();
    const wrPivot = new THREE.Group();
    wlPivot.add(wl);
    wrPivot.add(wr);
    bf.add(wlPivot, wrPivot);
    const cx = i >= 6 ? LIVING_NATURE_POND_CENTER.x : (i - 2.5) * 1.65;
    const cz = i >= 6 ? LIVING_NATURE_POND_CENTER.z : -1.5 + (i % 3) * 1.4;
    const cy = i >= 6 ? 1.05 : 1.55 + (i % 3) * 0.45;
    group.add(bf);
    butterflies.push({ root: bf, wingL: wlPivot, wingR: wrPivot, cx, cy, cz, rx: 1.2 + (i % 3) * 0.45, rz: 0.9 + (i % 2) * 0.4, speed: 0.9 + (i % 3) * 0.35, phase: i * 1.1 });
  }

  // Fireflies glowing gently along riverbank & banyan shade
  const ffMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const ffGeo = trackGeo(new THREE.SphereGeometry(0.036, 6, 5));
  for (let i = 0; i < 16; i += 1) {
    const ff = new THREE.Mesh(ffGeo, ffMat);
    const bx = ((i * 3.1) % 14) - 7;
    const bz = -3.8 + (i % 5) * 1.6;
    const by = 0.9 + (i % 4) * 0.45;
    ff.position.set(bx, by, bz);
    group.add(ff);
    fireflies.push({ mesh: ff, baseX: bx, baseY: by, baseZ: bz, phase: i * 0.77, speed: 0.8 + (i % 3) * 0.25 });
  }

  // ---------------------------------------------------------------------------
  // 8. GRABBABLE / PLAYABLE INTERACTIVE PROPS (Balls, Fruit Basket, Drum/Flute, Lanterns, Fishing Rod, Glowing Mushrooms)
  // ---------------------------------------------------------------------------
  const addPlayProp = (entry: Omit<PlayPropEntry, "reactUntil">) => {
    const full: PlayPropEntry = { ...entry, reactUntil: -10 };
    group.add(full.root);
    playProps.push(full);
    interactables.push({
      id: full.id,
      labelKm: full.labelKm,
      actionKm: full.actionKm,
      kind: full.kind,
      x: full.baseX,
      z: full.baseZ,
      radius: full.radius,
      playProp: full,
    });
  };

  // Colorful Bouncy Toy Balls
  const ballColors: ReadonlyArray<[string, number, number, number]> = [
    ["lns_ball_red", 0xef4444, -2.1, 2.75],
    ["lns_ball_blue", 0x3b82f6, 1.9, 2.85],
    ["lns_ball_gold", 0xfacc15, 0.35, -2.85],
  ];
  ballColors.forEach(([id, colorHex, bx, bz], idx) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0.22, bz);
    const sphere = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 14, 12)), trackMat(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.3 })));
    sphere.castShadow = true;
    const stripe = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.215, 0.02, 6, 18)), trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })));
    bg.add(sphere, stripe);
    addPlayProp({
      id,
      labelKm: "បាល់លេងមាត់ទន្លេ",
      actionKm: "ចាប់ទាត់ & បោះបាល់លេង!",
      kind: "grass",
      root: bg,
      baseX: bx,
      baseY: 0.22,
      baseZ: bz,
      radius: 0.52,
      anim: "ball",
      phase: idx * 1.4,
    });
  });

  // Woven Tropical Fruit Basket (mango, banana, orange)
  const basketG = new THREE.Group();
  basketG.position.set(-1.35, 0, -2.95);
  const bBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.22, 0.24, 10)), matBambooDry);
  bBase.position.y = 0.12;
  const bHandle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.28, 0.025, 6, 14, Math.PI)), matWoodDark);
  bHandle.position.y = 0.24;
  const fOrange = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 8, 7)), trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })));
  fOrange.position.set(-0.1, 0.28, 0.05);
  const fMango = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 8, 7)), trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })));
  fMango.scale.set(0.85, 0.9, 1.35);
  fMango.position.set(0.1, 0.28, -0.04);
  const fApple = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 7)), trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })));
  fApple.position.set(0, 0.35, 0.06);
  basketG.add(bBase, bHandle, fOrange, fMango, fApple);
  addPlayProp({
    id: "lns_fruit_basket",
    labelKm: "កន្ត្រកផ្លែឈើព្រៃ",
    actionKm: "ចាប់បេះ & ចែកផ្លែឈើញ៉ាំ!",
    kind: "grass",
    root: basketG,
    baseX: -1.35,
    baseY: 0,
    baseZ: -2.95,
    radius: 0.62,
    anim: "basket",
    phase: 0.5,
  });

  // Wooden Drum & Bamboo Xylophone Stand
  const drumG = new THREE.Group();
  drumG.position.set(2.35, 0, -2.55);
  const drumBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.2, 0.46, 12)), matWoodDark);
  drumBody.position.y = 0.23;
  const drumTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.245, 0.245, 0.04, 12)), matSand);
  drumTop.position.y = 0.46;
  const stick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6)), matBambooDry);
  stick.rotation.z = Math.PI / 2 - 0.15;
  stick.position.set(0.05, 0.5, 0);
  drumG.add(drumBody, drumTop, stick);
  addPlayProp({
    id: "lns_drum_flute",
    labelKm: "ស្គរឈើ & ខ្លុយឫស្សី",
    actionKm: "វាយស្គរលេងភ្លេងរីករាយ!",
    kind: "tree",
    root: drumG,
    baseX: 2.35,
    baseY: 0,
    baseZ: -2.55,
    radius: 0.62,
    anim: "drum",
    phase: 1.1,
  });

  // Fishing Rod & Wooden Bucket right on the Pier
  const rodG = new THREE.Group();
  rodG.position.set(3.2, 0.2, -5.65);
  const bucket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.13, 0.26, 9)), matPlank);
  bucket.position.y = 0.13;
  const rodPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.026, 1.9, 6)), matBambooDry);
  rodPole.position.set(0.22, 0.85, -0.3);
  rodPole.rotation.x = -0.68;
  rodG.add(bucket, rodPole);
  addPlayProp({
    id: "lns_fishing_rod",
    labelKm: "ដងសន្ទូច & ធុងត្រី",
    actionKm: "កាន់ដងសន្ទូចស្ទូចត្រីលេង!",
    kind: "fish",
    root: rodG,
    baseX: 3.2,
    baseY: 0.2,
    baseZ: -5.65,
    radius: 0.72,
    anim: "rod",
    phase: 0.2,
  });

  // Floating Lotus Lanterns on river & pond
  const lanternPositions: ReadonlyArray<[number, number, number]> = [
    [-0.95, 0.03, getLivingNatureRiverCenterZ(-0.95) + 1.3],
    [1.1, 0.03, getLivingNatureRiverCenterZ(1.1) + 0.9],
    [LIVING_NATURE_POND_CENTER.x - 0.6, LIVING_NATURE_POND_CENTER.surfaceY + 0.02, LIVING_NATURE_POND_CENTER.z - 0.5],
  ];
  lanternPositions.forEach(([lx, ly, lz], idx) => {
    const lg = new THREE.Group();
    lg.position.set(lx, ly, lz);
    const petalRing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.19, 0.14, 0.06, 8)), matLotusPink);
    const flame = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 8)), matLanternGlow);
    flame.position.y = 0.09;
    lg.add(petalRing, flame);
    addPlayProp({
      id: `lns_lantern_${idx}`,
      labelKm: "គោមផ្កាឈូកបណ្ដែតទឹក",
      actionKm: "បណ្ដែតគោមភ្លឺស្អាតលើទឹក!",
      kind: "water",
      root: lg,
      baseX: lx,
      baseY: ly,
      baseZ: lz,
      radius: 0.55,
      anim: "lantern",
      phase: idx * 1.7,
    });
  });

  // Glowing Forest Mushroom Cluster near left log bench
  const mushG = new THREE.Group();
  mushG.position.set(-4.15, 0, 2.35);
  const mushMatCap = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, emissive: 0x7f1d1d, emissiveIntensity: 0.25 }));
  const mushOffsets: ReadonlyArray<[number, number, number]> = [[0, 0, 1.0], [0.24, 0.1, 0.72], [-0.2, 0.16, 0.62]];
  for (const [mx, mz, sc] of mushOffsets) {
    const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045 * sc, 0.06 * sc, 0.22 * sc, 7)), matSand);
    stem.position.set(mx, 0.11 * sc, mz);
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14 * sc, 0.12 * sc, 9)), mushMatCap);
    cap.position.set(mx, 0.24 * sc, mz);
    mushG.add(stem, cap);
  }
  addPlayProp({
    id: "lns_mushrooms",
    labelKm: "ផ្សិតព្រៃពណ៌ក្រហម",
    actionKm: "ប៉ះផ្សិតព្រៃលោតរំភើប!",
    kind: "grass",
    root: mushG,
    baseX: -4.15,
    baseY: 0,
    baseZ: 2.35,
    radius: 0.58,
    anim: "mushroom",
    phase: 0.9,
  });

  // ---------------------------------------------------------------------------
  // INTERACTION API (click/tap AND character proximity awareness!)
  // ---------------------------------------------------------------------------
  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    // 1. Check all explicit interactable anchors (wildlife, trees, boats, raft, bridge, props, grasses, waterfall, stones)
    let best: InteractableAnchor | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < interactables.length; i += 1) {
      const a = interactables[i];
      const d = Math.hypot(worldX - a.x, worldZ - a.z);
      if (d <= a.radius && d < bestDist) {
        best = a;
        bestDist = d;
      }
    }
    if (best) {
      if (best.swayNode) {
        best.swayNode.shakeUntil = timeSec + 1.5;
        best.swayNode.shakeAmp = best.kind === "tree" ? 0.11 : 0.2;
      }
      if (best.wildlife) {
        best.wildlife.reactUntil = timeSec + 2.4;
      }
      if (best.playProp) {
        best.playProp.reactUntil = timeSec + 2.2;
      }
      if (best.onTrigger) {
        best.onTrigger(timeSec);
      }
      return {
        id: best.id,
        labelKm: best.labelKm,
        actionKm: best.actionKm,
        kind: best.kind,
        x: best.x,
        z: best.z,
      };
    }

    // 2. Tap foreground lotus pond -> nearest pond fish leaps!
    const pnx = (worldX - LIVING_NATURE_POND_CENTER.x) / (LIVING_NATURE_POND_CENTER.rx + 0.25);
    const pnz = (worldZ - LIVING_NATURE_POND_CENTER.z) / (LIVING_NATURE_POND_CENTER.rz + 0.25);
    if (pnx * pnx + pnz * pnz <= 1.0) {
      const pondFish = fishList.filter((f) => f.zone === "pond");
      const pick = pondFish[Math.floor(Math.abs(worldX * 5 + worldZ * 11)) % pondFish.length];
      if (pick) pick.forcedLeapStart = timeSec;
      triggerTapRipple(worldX, worldZ, timeSec);
      return {
        id: pick?.id ?? "lns_pond",
        labelKm: pick?.labelKm ?? "ស្រះឈូក & ប្រភពទឹកផុស",
        actionKm: "ត្រីលោតឡើងលេងទឹកស្រះឈូក!",
        kind: "fish",
        x: worldX,
        z: worldZ,
      };
    }

    // 3. Tap river water -> nearest river fish leaps + expanding ripple!
    const rCenter = getLivingNatureRiverCenterZ(worldX);
    if (Math.abs(worldZ - rCenter) <= LIVING_NATURE_RIVER_HALF_WIDTH + 0.25 && Math.abs(worldX) <= 32) {
      const riverFish = fishList.filter((f) => f.zone === "river");
      const pick = riverFish[Math.floor(Math.abs(worldX * 3 + worldZ * 7)) % riverFish.length];
      if (pick) pick.forcedLeapStart = timeSec;
      triggerTapRipple(worldX, worldZ, timeSec);
      return {
        id: pick?.id ?? "lns_river",
        labelKm: pick?.labelKm ?? "ទន្លេទឹកថ្លាហូរ",
        actionKm: "ទឹកទន្លេបែករលក & ត្រីលោត!",
        kind: "water",
        x: worldX,
        z: worldZ,
      };
    }

    return null;
  };

  let lastProximitySec = -1;
  const updateProximity = (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ): void => {
    if (humans.length === 0 || wallTimeSec - lastProximitySec < 0.18) return;
    lastProximitySec = wallTimeSec;
    for (let h = 0; h < humans.length; h += 1) {
      const hm = humans[h];
      // Characters passing near trees/grass/reeds make them sway & bend alive
      for (let i = 0; i < swayNodes.length; i += 1) {
        const sn = swayNodes[i];
        const dist = Math.hypot(hm.x - sn.worldX, hm.z - sn.worldZ);
        if (dist < 1.35 + hm.radius && sn.shakeUntil < wallTimeSec + 0.2) {
          sn.shakeUntil = wallTimeSec + 0.85;
          sn.shakeAmp = 0.085;
        }
      }
      // Characters walking near wildlife make animals greet & hop happily
      for (let i = 0; i < wildlifeList.length; i += 1) {
        const w = wildlifeList[i];
        if (w.orbit) continue;
        const dist = Math.hypot(hm.x - w.homeX, hm.z - w.homeZ);
        if (dist < w.radius + 1.15 && w.reactUntil < wallTimeSec + 0.3) {
          w.reactUntil = wallTimeSec + 1.6;
        }
      }
      // Characters walking near toy balls, baskets, drums, mushrooms, lanterns play with them!
      for (let i = 0; i < playProps.length; i += 1) {
        const pp = playProps[i];
        const dist = Math.hypot(hm.x - pp.baseX, hm.z - pp.baseZ);
        if (dist < pp.radius + 0.65 && pp.reactUntil < wallTimeSec + 0.25) {
          pp.reactUntil = wallTimeSec + 1.2;
        }
      }
      // Characters riding boat, raft, duck boat or swing gently boost motion
      if (Math.hypot(hm.x + 2.5, hm.z - boatBaseZ) < 1.15) boatRockUntil = wallTimeSec + 1.0;
      if (Math.hypot(hm.x - raftBaseX, hm.z - raftBaseZ) < 1.15) raftRockUntil = wallTimeSec + 1.0;
      if (Math.hypot(hm.x - LIVING_NATURE_POND_CENTER.x, hm.z - LIVING_NATURE_POND_CENTER.z) < 0.95) duckRockUntil = wallTimeSec + 1.0;
      if (Math.hypot(hm.x + 4.5, hm.z + 1.5) < 0.95) swingBoostUntil = wallTimeSec + 1.4;
      // Walking near the river or pond edge makes a fish leap & ripples appear
      if (Math.abs(hm.z - getLivingNatureRiverCenterZ(hm.x)) < LIVING_NATURE_RIVER_HALF_WIDTH + 0.55) {
        const rf = fishList[h % 8];
        if (rf && wallTimeSec - rf.forcedLeapStart > 3.2) rf.forcedLeapStart = wallTimeSec;
      }
    }
  };

  // ---------------------------------------------------------------------------
  // ANIMATION LOOP (zero GC allocations per frame)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    // Flowing water UV scroll (river, foam, waterfall & rapids)
    riverTex.offset.x = -(timeSec * 0.16) % 1;
    riverTex.offset.y = Math.sin(timeSec * 0.45) * 0.03;
    foamTex.offset.x = -(timeSec * 0.28) % 1;
    rapidsTex.offset.y = (timeSec * 0.85) % 1;

    // Expanding tap ripple ring
    const rippleDt = timeSec - tapRippleStart;
    if (rippleDt >= 0 && rippleDt < 1.1) {
      const rp = rippleDt / 1.1;
      tapRippleMesh.visible = true;
      tapRippleMesh.scale.setScalar(0.35 + rp * 4.4);
      tapRippleMat.opacity = (1 - rp) * 0.72;
    } else {
      tapRippleMesh.visible = false;
    }

    // Waterfall mist puffs & falling sparkling droplets
    for (let i = 0; i < waterMistPuffs.length; i += 1) {
      const mp = waterMistPuffs[i];
      const u = (timeSec * 0.55 + mp.phase) % 1;
      mp.mesh.position.set(mp.baseX + Math.sin(timeSec + mp.phase) * 0.14, mp.baseY + u * 0.85, mp.baseZ + u * 0.25);
      mp.mesh.scale.setScalar(0.75 + u * 0.75);
    }
    for (let i = 0; i < waterfallDrops.length; i += 1) {
      const dr = waterfallDrops[i];
      const u = (timeSec * dr.speed + dr.phase) % 1;
      dr.mesh.position.set(dr.x, dr.startY - u * (dr.startY - dr.endY), dr.z + u * 0.28);
    }

    // Bubbling spring rings inside foreground lotus pond
    for (let i = 0; i < springRings.length; i += 1) {
      const sr = springRings[i];
      const u = (timeSec * 0.65 + sr.phase) % 1;
      sr.mesh.scale.setScalar(0.35 + u * 2.6);
      sr.mat.opacity = (1 - u) * 0.68;
    }

    // Rideable boats, bamboo raft, duck boat & rope swing
    const boatBoost = timeSec < boatRockUntil ? 1 + (boatRockUntil - timeSec) * 0.6 : 1;
    boat.position.y = 0.04 + Math.sin(timeSec * 1.6) * 0.032 * boatBoost;
    boat.rotation.z = Math.sin(timeSec * 1.2 + 0.5) * 0.04 * boatBoost;

    const raftBoost = timeSec < raftRockUntil ? 1 + (raftRockUntil - timeSec) * 0.55 : 1;
    raft.position.y = 0.02 + Math.sin(timeSec * 1.35 + 1.1) * 0.028 * raftBoost;
    raft.rotation.z = Math.sin(timeSec * 1.05 + 1.4) * 0.035 * raftBoost;

    const duckBoost = timeSec < duckRockUntil ? 1 + (duckRockUntil - timeSec) * 0.7 : 1;
    duckBoat.position.y = LIVING_NATURE_POND_CENTER.surfaceY + 0.02 + Math.sin(timeSec * 1.9) * 0.026 * duckBoost;
    duckBoat.rotation.y = Math.sin(timeSec * 0.6) * 0.24;
    duckBoat.rotation.z = Math.sin(timeSec * 1.6) * 0.05 * duckBoost;

    const swingAmp = timeSec < swingBoostUntil ? 0.34 : 0.11;
    swingPivot.rotation.x = Math.sin(timeSec * 1.65) * swingAmp;

    // Trees, grasses, reeds & ferns sway + shake reaction
    for (let i = 0; i < swayNodes.length; i += 1) {
      const n = swayNodes[i];
      let shake = 0;
      if (timeSec < n.shakeUntil) {
        const rem = Math.min(1, (n.shakeUntil - timeSec) / 1.2);
        shake = Math.sin(timeSec * 18) * n.shakeAmp * rem;
      }
      n.pivot.rotation.z = n.baseRotZ + Math.sin(timeSec * n.speed + n.phase) * n.amp + shake;
      n.pivot.rotation.x = n.baseRotX + Math.cos(timeSec * n.speed * 0.7 + n.phase) * (n.amp * 0.55);
    }

    // Swimming & leaping fish (river + lotus pond)
    for (let i = 0; i < fishList.length; i += 1) {
      const f = fishList[i];
      let fx = 0;
      let fz = 0;
      let waterY = -0.05;
      if (f.zone === "river") {
        const travel = ((timeSec * f.speed + f.baseX + 12) % 24) - 12;
        fx = f.swimDir === 1 ? travel : -travel;
        fz = getLivingNatureRiverCenterZ(fx) + f.laneZ + Math.sin(timeSec * 1.8 + i) * 0.12;
      } else {
        const ang = timeSec * f.speed * 0.75 * f.swimDir + f.baseX;
        fx = LIVING_NATURE_POND_CENTER.x + Math.cos(ang) * (LIVING_NATURE_POND_CENTER.rx * 0.62);
        fz = LIVING_NATURE_POND_CENTER.z + Math.sin(ang) * (LIVING_NATURE_POND_CENTER.rz * 0.58);
        waterY = LIVING_NATURE_POND_CENTER.surfaceY - 0.025;
      }

      let leapU = -1;
      const forcedDt = timeSec - f.forcedLeapStart;
      if (forcedDt >= 0 && forcedDt < 0.92) {
        leapU = forcedDt / 0.92;
      } else {
        const mod = (timeSec + f.leapPhase) % f.leapInterval;
        if (mod < 0.92) leapU = mod / 0.92;
      }

      if (leapU >= 0) {
        const arcY = Math.sin(leapU * Math.PI) * (f.zone === "pond" ? 0.56 : 0.92);
        f.root.position.set(fx, waterY + arcY, fz);
        f.root.rotation.y = f.zone === "river" ? (f.swimDir === 1 ? Math.PI / 2 : -Math.PI / 2) : timeSec * f.speed * 0.75 * f.swimDir + f.baseX;
        f.root.rotation.x = -Math.cos(leapU * Math.PI) * 0.85;
        f.tailPivot.rotation.y = Math.sin(timeSec * 16 + i) * 0.42;
        f.ring.visible = true;
        f.ring.position.set(fx, waterY + 0.045, fz);
        const rp = Math.min(1, leapU * 1.2);
        f.ring.scale.setScalar(0.25 + rp * 1.45);
        f.ringMat.opacity = (1 - rp) * 0.68;
      } else {
        f.root.position.set(fx, waterY + Math.sin(timeSec * 3.2 + i) * 0.015, fz);
        f.root.rotation.y = f.zone === "river" ? (f.swimDir === 1 ? Math.PI / 2 : -Math.PI / 2) : timeSec * f.speed * 0.75 * f.swimDir + f.baseX;
        f.root.rotation.x = 0;
        f.tailPivot.rotation.y = Math.sin(timeSec * 11 + i) * 0.34;
        f.ring.visible = false;
      }
    }

    // Articulated Pixar wildlife rigs + drinking rings + happy hop reaction
    for (let i = 0; i < wildlifeList.length; i += 1) {
      const w = wildlifeList[i];
      const reacting = timeSec < w.reactUntil;
      const pose = computeWildlifePoseAtTime(
        w.characterId,
        (reacting ? "cheer_hop" : w.action) as never,
        timeSec,
        w.cycleDur,
        w.seed
      );
      w.rig.applyPose(pose);
      if (w.orbit) {
        const ang = timeSec * w.orbit.speed + w.orbit.phase;
        const ox = w.orbit.cx + Math.cos(ang) * w.orbit.rx;
        const oz = w.orbit.cz + Math.sin(ang) * w.orbit.rz;
        w.rig.root.position.set(ox, w.orbit.cy + Math.sin(timeSec * 1.4 + w.seed) * 0.35, oz);
        w.rig.root.rotation.y = Math.atan2(-Math.sin(ang) * w.orbit.rx, Math.cos(ang) * w.orbit.rz);
      } else {
        const baseY = w.characterId === "wildlife_crocodile" ? -0.02 : 0;
        w.rig.root.position.y = baseY + (reacting ? Math.abs(Math.sin(timeSec * 9.5)) * 0.24 : 0);
      }
      if (w.drinkRingA && w.drinkRingB && w.drinkMatA && w.drinkMatB) {
        if (pose.drinkIntensity > 0.2) {
          w.rig.getDrinkContactWorld(_drinkWorldVec);
          const pA = (timeSec * 0.9 + w.seed) % 1;
          const pB = (pA + 0.5) % 1;
          w.drinkRingA.visible = true;
          w.drinkRingA.position.set(_drinkWorldVec.x, 0.005, _drinkWorldVec.z);
          w.drinkRingA.scale.setScalar(0.18 + pA * 1.0);
          w.drinkMatA.opacity = (1 - pA) * 0.55;
          w.drinkRingB.visible = true;
          w.drinkRingB.position.set(_drinkWorldVec.x, 0.006, _drinkWorldVec.z);
          w.drinkRingB.scale.setScalar(0.18 + pB * 1.0);
          w.drinkMatB.opacity = (1 - pB) * 0.42;
        } else {
          w.drinkRingA.visible = false;
          w.drinkRingB.visible = false;
        }
      }
    }

    // Fanning peacock & bobbing pink flamingos
    const pReact = timeSec < peacockReactUntil ? (peacockReactUntil - timeSec) / 1.8 : 0;
    peacockRoot.position.y = pReact > 0 ? Math.abs(Math.sin(timeSec * 10)) * 0.22 * pReact : 0;
    for (let i = 0; i < peacockFeathers.length; i += 1) {
      peacockFeathers[i].scale.setScalar(0.95 + Math.sin(timeSec * 1.5 + i) * 0.14 + pReact * 0.3);
    }
    for (let i = 0; i < flamingoEntries.length; i += 1) {
      const fe = flamingoEntries[i];
      const fReact = timeSec < fe.reactUntil ? (fe.reactUntil - timeSec) / 1.5 : 0;
      fe.headPivot.rotation.x = Math.sin(timeSec * (fReact > 0 ? 5.0 : 1.2) + i * 2.0) * 0.32 + 0.16;
      fe.root.position.y = fe.baseY + (fReact > 0 ? Math.abs(Math.sin(timeSec * 10)) * 0.2 * fReact : 0);
    }
    // Giraffe browsing neck dip, toucans flapping, frogs hopping, heron fishing
    const gReact = timeSec < giraffeReactUntil ? (giraffeReactUntil - timeSec) / 2.4 : 0;
    gNeckPivot.rotation.x = Math.sin(timeSec * (gReact > 0 ? 4.2 : 0.75)) * (gReact > 0 ? 0.38 : 0.2) + 0.08;
    giraffeRoot.position.y = gReact > 0 ? Math.abs(Math.sin(timeSec * 7.5)) * 0.12 * gReact : 0;
    for (let i = 0; i < toucanEntries.length; i += 1) {
      const te = toucanEntries[i];
      const tReact = timeSec < te.reactUntil ? (te.reactUntil - timeSec) / 2.0 : 0;
      const flap = Math.sin(timeSec * (tReact > 0 ? 18 : 3.2) + i) * (tReact > 0 ? 0.85 : 0.12);
      te.wingL.rotation.z = flap;
      te.wingR.rotation.z = -flap;
      te.root.position.y = te.baseY + (tReact > 0 ? Math.abs(Math.sin(timeSec * 9)) * 0.22 * tReact : Math.sin(timeSec * 2 + i) * 0.03);
    }
    for (let i = 0; i < frogEntries.length; i += 1) {
      const fr = frogEntries[i];
      const frReact = timeSec < fr.reactUntil ? (fr.reactUntil - timeSec) / 2.0 : 0;
      const idleHop = Math.max(0, Math.sin(timeSec * 1.4 + fr.phase) - 0.82) * 0.7;
      fr.root.position.y = fr.baseY + (frReact > 0 ? Math.abs(Math.sin(timeSec * 12)) * 0.32 * frReact : idleHop);
    }
    const hReact = timeSec < heronReactUntil ? (heronReactUntil - timeSec) / 2.0 : 0;
    hNeckPivot.rotation.x = Math.sin(timeSec * (hReact > 0 ? 6.0 : 1.0)) * (hReact > 0 ? 0.55 : 0.25) + 0.15;
    heronRoot.position.y = hReact > 0 ? Math.abs(Math.sin(timeSec * 9)) * 0.14 * hReact : 0;

    // Butterflies, dragonflies, drifting blossom petals & fireflies
    for (let i = 0; i < butterflies.length; i += 1) {
      const b = butterflies[i];
      const ang = timeSec * b.speed + b.phase;
      b.root.position.set(b.cx + Math.cos(ang) * b.rx, b.cy + Math.sin(ang * 2.1) * 0.22, b.cz + Math.sin(ang) * b.rz);
      b.root.rotation.y = Math.atan2(-Math.sin(ang) * b.rx, Math.cos(ang) * b.rz);
      const flap = Math.sin(timeSec * 22 + b.phase) * 0.72;
      b.wingL.rotation.z = flap;
      b.wingR.rotation.z = -flap;
    }
    for (let i = 0; i < floatingPetals.length; i += 1) {
      const pt = floatingPetals[i];
      const u = (timeSec * 0.22 * pt.speed + pt.phase) % 1;
      pt.mesh.position.set(pt.cx + Math.sin(timeSec * pt.speed + pt.phase) * 1.25, pt.baseY - u * 2.05, pt.cz + Math.cos(timeSec * 0.7 + pt.phase) * 0.9);
      pt.mesh.rotation.set(timeSec * 2 + pt.phase, timeSec * 1.4, 0);
    }
    for (let i = 0; i < fireflies.length; i += 1) {
      const ff = fireflies[i];
      ff.mesh.position.set(
        ff.baseX + Math.sin(timeSec * ff.speed + ff.phase) * 0.45,
        ff.baseY + Math.cos(timeSec * 1.2 + ff.phase) * 0.28,
        ff.baseZ + Math.cos(timeSec * ff.speed * 0.8 + ff.phase) * 0.4
      );
      const s = 0.65 + (Math.sin(timeSec * 4.5 + ff.phase) + 1) * 0.45;
      ff.mesh.scale.setScalar(s);
    }

    // Interactive grabbable / playable props reactions
    for (let i = 0; i < playProps.length; i += 1) {
      const pp = playProps[i];
      const active = timeSec < pp.reactUntil;
      const rem = active ? (pp.reactUntil - timeSec) / 2.2 : 0;
      if (pp.anim === "ball") {
        pp.root.position.y = pp.baseY + (active ? Math.abs(Math.sin(timeSec * 9.5)) * 0.55 * rem : Math.abs(Math.sin(timeSec * 1.4 + pp.phase)) * 0.04);
        pp.root.rotation.x += active ? 0.14 : 0.004;
      } else if (pp.anim === "basket" || pp.anim === "drum" || pp.anim === "mushroom") {
        pp.root.position.y = pp.baseY + (active ? Math.abs(Math.sin(timeSec * 12)) * 0.16 * rem : 0);
        pp.root.rotation.z = active ? Math.sin(timeSec * 16) * 0.14 * rem : 0;
      } else if (pp.anim === "rod") {
        pp.root.rotation.x = active ? Math.sin(timeSec * 12) * 0.2 * rem : Math.sin(timeSec * 1.4) * 0.03;
      } else if (pp.anim === "lantern" || pp.anim === "flower") {
        pp.root.position.y = pp.baseY + Math.sin(timeSec * 1.7 + pp.phase) * 0.018 + (active ? Math.abs(Math.sin(timeSec * 10)) * 0.09 * rem : 0);
        pp.root.rotation.y = Math.sin(timeSec * 0.5 + pp.phase) * 0.14;
      }
    }
    if (springSpout) {
      waterBuilder.updateWaterProp(springSpout, timeSec, 0.3);
    }
  };

  const dispose = (): void => {
    // Geometries, materials, and textures are tracked via helpers and disposed by buildStory3DStageSet.
  };

  return { update, updateProximity, interactAtWorldPoint, dispose };
}
