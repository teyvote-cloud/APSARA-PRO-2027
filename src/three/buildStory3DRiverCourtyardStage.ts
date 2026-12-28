import * as THREE from "three";
import {
  buildButterfly,
  buildFallingLeafField,
  buildFloatingCloud,
  buildMountainRange,
  buildMountainSunbeamShaft,
  buildSoaringBird,
  buildSugarPalmTree,
  createEmptyRegistries,
  createFlowingWaterTexture,
  createWoodPlankTexture,
  tickAnimatedRegistries,
} from "./buildStory3DKhmerProps";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import {
  buildPixarWildlifeRigById,
  type PixarWildlifeRig,
} from "./buildPixarWildlifeRigs";
import {
  computeWildlifePoseAtTime,
  type Story3DWildlifeCharacterId,
} from "../utils/story3dWildlife";

export interface StageInteractiveHit {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: "tree" | "wildlife" | "fish" | "boat" | "bridge" | "water" | "rock" | "grass";
  x: number;
  z: number;
}

export interface RiverCourtyardStageController {
  update: (timeSec: number) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface SwayNode {
  pivot: THREE.Object3D;
  baseRotZ: number;
  baseRotX: number;
  phase: number;
  amp: number;
  speed: number;
  shakeUntil?: number;
  shakeAmp?: number;
}

interface StageWildlifeEntry {
  id: string;
  labelKm: string;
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

interface RiverFishEntry {
  id: string;
  labelKm: string;
  root: THREE.Group;
  tailPivot: THREE.Object3D;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  laneZ: number;
  baseX: number;
  speed: number;
  swimDir: 1 | -1;
  leapPhase: number;
  leapInterval: number;
  forcedLeapStart: number;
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
  wildlife?: StageWildlifeEntry;
  fish?: RiverFishEntry;
  onTrigger?: (timeSec: number) => void;
}

function createCourtyardStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Warm sunlit sandstone courtyard tiles with mossy seams
    ctx.fillStyle = "#c9b894";
    ctx.fillRect(0, 0, 512, 512);
    const tile = 64;
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const hash = Math.sin(r * 31.7 + c * 57.3) * 43758.5453;
        const n = hash - Math.floor(hash);
        const shade = Math.round((n - 0.5) * 20);
        const rr = Math.min(255, Math.max(0, 200 + shade));
        const gg = Math.min(255, Math.max(0, 184 + shade));
        const bb = Math.min(255, Math.max(0, 146 + shade));
        ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
        ctx.fillRect(c * tile + 2, r * tile + 2, tile - 4, tile - 4);
        // Subtle sandstone grain
        ctx.fillStyle = n > 0.5 ? "rgba(255,248,225,0.16)" : "rgba(105,88,60,0.12)";
        ctx.fillRect(c * tile + 6, r * tile + 6, tile - 12, 4);
        ctx.fillRect(c * tile + 6, r * tile + tile - 10, tile - 12, 3);
      }
    }
    // Delicate mossy seams between courtyard tiles
    ctx.strokeStyle = "rgba(82, 118, 60, 0.36)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= 8; i += 1) {
      const p = i * tile;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(512, p);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 2.1);
  tex.anisotropy = 4;
  return tex;
}

function createLushMeadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#487f35";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 650; i += 1) {
      const h1 = Math.sin(i * 17.31 + 0.4) * 43758.5453;
      const h2 = Math.sin(i * 49.17 + 1.8) * 24634.6345;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 512;
      const rx = 10 + (i % 6) * 8;
      const ry = 6 + (i % 4) * 5;
      ctx.fillStyle =
        i % 4 === 0 ? "#5a9a40" : i % 4 === 1 ? "#3a692b" : i % 4 === 2 ? "#6eb149" : "#447333";
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (i % 5) * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.anisotropy = 4;
  return tex;
}

function createBarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#563b28";
    ctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 44; i += 1) {
      const x = (i * 19 + 5) % 128;
      ctx.fillStyle = i % 5 === 0 ? "#466c36" : i % 2 === 0 ? "#3f2a1b" : "#6c4b34";
      ctx.globalAlpha = i % 5 === 0 ? 0.34 : 0.48;
      ctx.fillRect(x, 0, 3 + (i % 4), 256);
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

/** Smooth meandering centerline Z for the flowing river behind the grid courtyard. */
export function getRiverCourtyardCenterZ(x: number): number {
  return -6.7 + Math.sin(x * 0.16) * 0.72;
}

export const RIVER_COURTYARD_HALF_WIDTH = 2.05;

/**
 * Full-screen animated 3D Courtyard & Flowing River Sanctuary stage:
 * - Open flat sandstone grid courtyard in the center (x: -6.2..+6.2, z: -3.9..+3.9)
 * - Giant composite buttress/banyan/palm trees surrounding the courtyard perimeter
 * - Flowing animated river with scrolling water texture, foam streaks & river boulders
 * - Instanced lush riverbank grass blades, swaying reeds, cattails & blooming lotuses
 * - Wooden arched footbridge, timber pier & bobbing rideable wooden boat
 * - Swimming & leaping multi-part koi/river fish with expanding splash rings
 * - Diverse animated Pixar wildlife (elephant, deer, tiger, cub, monkey, bear, crocodile,
 *   muntjac, rabbit, wolf, owl, snake, giraffe, fanning peacock, flamingos & soaring eagle)
 * - Butterflies, fireflies, falling leaves & live click/touch reactions for every object.
 */
export function buildRiverCourtyardStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): RiverCourtyardStageController {
  const { trackGeo, trackMat, trackTex } = helpers;
  const registerTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);
  const localReg = createEmptyRegistries();
  const propHelpers = { trackGeo, trackMat, trackTex, reg: localReg };
  const drinkWorldVec = new THREE.Vector3();

  const swayNodes: SwayNode[] = [];
  const wildlifeList: StageWildlifeEntry[] = [];
  const fishList: RiverFishEntry[] = [];
  const interactables: InteractableAnchor[] = [];
  const fireflies: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number; speed: number }> = [];
  const floatingLotuses: Array<{
    mesh: THREE.Object3D;
    baseY: number;
    phase: number;
    reactUntil: number;
  }> = [];
  const peacockFeathers: THREE.Group[] = [];
  let peacockRoot: THREE.Group | null = null;
  let peacockReactUntil = -1;
  const flamingoEntries: Array<{
    root: THREE.Group;
    headPivot: THREE.Group;
    baseY: number;
    reactUntil: number;
  }> = [];
  let giraffeRoot: THREE.Group | null = null;
  let giraffeNeckPivot: THREE.Group | null = null;
  let giraffeReactUntil = -1;
  const grassWindUniform = { value: 0 };

  let boatRoot: THREE.Group | null = null;
  let boatRockUntil = 0;

  // Shared procedural textures & PBR materials (varied roughness/metalness per threejs skill)
  const meadowTex = registerTex(createLushMeadowTexture());
  const courtyardTex = registerTex(createCourtyardStoneTexture());
  const barkTex = registerTex(createBarkTexture());
  const riverWaterTex = registerTex(createFlowingWaterTexture("#0ea5e9", "#38bdf8", "#e0f2fe"));
  riverWaterTex.repeat.set(9, 2.2);
  const riverFoamTex = registerTex(createFlowingWaterTexture("#38bdf8", "#7dd3fc", "#f0f9ff"));
  riverFoamTex.repeat.set(14, 1.5);
  const plankTex = registerTex(createWoodPlankTexture("#825937", "#5a3920"));
  plankTex.repeat.set(2, 1);

  const matMeadow = trackMat(new THREE.MeshStandardMaterial({ map: meadowTex, roughness: 0.94, metalness: 0.0 }));
  const matCourtyard = trackMat(new THREE.MeshStandardMaterial({ map: courtyardTex, roughness: 0.78, metalness: 0.03 }));
  const matBorderStone = trackMat(new THREE.MeshStandardMaterial({ color: 0x8f856e, roughness: 0.86, metalness: 0.04 }));
  const matRiverbed = trackMat(new THREE.MeshStandardMaterial({ color: 0x2c4f43, roughness: 0.96, metalness: 0.0 }));
  const matRiverWater = trackMat(
    new THREE.MeshStandardMaterial({
      map: riverWaterTex,
      color: 0x38bdf8,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.82,
    })
  );
  const matRiverFoam = trackMat(
    new THREE.MeshBasicMaterial({
      map: riverFoamTex,
      color: 0xe6fbff,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  const matBark = trackMat(new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92, metalness: 0.02 }));
  const matLeafDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x2a6130, roughness: 0.72, metalness: 0.02 }));
  const matLeafMid = trackMat(new THREE.MeshStandardMaterial({ color: 0x3e8238, roughness: 0.68, metalness: 0.02 }));
  const matLeafBright = trackMat(new THREE.MeshStandardMaterial({ color: 0x62ab44, roughness: 0.62, metalness: 0.02 }));
  const matVine = trackMat(new THREE.MeshStandardMaterial({ color: 0x456b2e, roughness: 0.82, metalness: 0.0 }));
  const matRock = trackMat(new THREE.MeshStandardMaterial({ color: 0x6a726c, roughness: 0.88, metalness: 0.05 }));
  const matMoss = trackMat(new THREE.MeshStandardMaterial({ color: 0x4c7c3b, roughness: 0.86, metalness: 0.0 }));
  const matPlank = trackMat(new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.8, metalness: 0.04 }));
  const matWoodDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3c22, roughness: 0.88, metalness: 0.02 }));
  const matGold = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.32, metalness: 0.72 }));
  const matLanternGlow = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde68a }));
  const matReedStem = trackMat(new THREE.MeshStandardMaterial({ color: 0x528f3d, roughness: 0.72, metalness: 0.0 }));
  const matCattail = trackMat(new THREE.MeshStandardMaterial({ color: 0x5b371e, roughness: 0.86, metalness: 0.0 }));
  const matLotusPad = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f7d42, roughness: 0.56, metalness: 0.02 }));
  const matLotusPetal = trackMat(new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.45, metalness: 0.02 }));

  // ---------------------------------------------------------------------------
  // 1. EXTENDED MEADOW GROUND & OPEN FLAT GRID COURTYARD
  // ---------------------------------------------------------------------------
  const meadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(150, 150)), matMeadow);
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.set(0, -0.02, -4);
  meadow.receiveShadow = true;
  group.add(meadow);

  // Subtle flat sandstone courtyard matching the editable grid area (leaves center wide open!)
  const courtyard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.8, 0.04, 8.2)), matCourtyard);
  courtyard.position.set(0, -0.02, 0.0);
  courtyard.receiveShadow = true;
  group.add(courtyard);

  // Beveled carved stone border curbing around the grid courtyard
  const curbNS = trackGeo(new THREE.BoxGeometry(13.1, 0.1, 0.24));
  const curbEW = trackGeo(new THREE.BoxGeometry(0.24, 0.1, 8.4));
  const curbS = new THREE.Mesh(curbNS, matBorderStone);
  curbS.position.set(0, 0.01, 4.15);
  curbS.receiveShadow = true;
  group.add(curbS);
  const curbNL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.1, 0.1, 0.24)), matBorderStone);
  curbNL.position.set(-4.0, 0.01, -4.15);
  curbNL.receiveShadow = true;
  group.add(curbNL);
  const curbNR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.1, 0.1, 0.24)), matBorderStone);
  curbNR.position.set(4.0, 0.01, -4.15);
  curbNR.receiveShadow = true;
  group.add(curbNR);
  const curbW = new THREE.Mesh(curbEW, matBorderStone);
  curbW.position.set(-6.45, 0.01, 0.0);
  curbW.receiveShadow = true;
  group.add(curbW);
  const curbE = new THREE.Mesh(curbEW, matBorderStone);
  curbE.position.set(6.45, 0.01, 0.0);
  curbE.receiveShadow = true;
  group.add(curbE);

  // Corner carved stone courtyard lanterns
  const lanternCoords: ReadonlyArray<[number, number]> = [
    [-6.3, 4.0],
    [6.3, 4.0],
    [-6.3, -4.0],
    [6.3, -4.0],
  ];
  for (let i = 0; i < lanternCoords.length; i += 1) {
    const [lx, lz] = lanternCoords[i];
    const post = new THREE.Group();
    post.position.set(lx, 0, lz);
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.24, 0.46)), matBorderStone);
    plinth.position.y = 0.12;
    const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.15, 0.85, 8)), matBorderStone);
    shaft.position.y = 0.66;
    const lanternCore = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.28, 0.24)), matLanternGlow);
    lanternCore.position.y = 1.22;
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.22, 4)), matBorderStone);
    cap.position.y = 1.46;
    cap.rotation.y = Math.PI / 4;
    post.add(plinth, shaft, lanternCore, cap);
    post.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    group.add(post);
  }

  // Distant mountain horizon & drifting clouds + golden sunbeam shafts
  buildMountainRange(group, propHelpers, {
    z: -24,
    nearColor: 0x2f5e42,
    farColor: 0x5d8b7d,
    canopyColor: 0x3b7a40,
    withAnimatedMist: true,
  });

  for (let i = 0; i < 6; i += 1) {
    buildFloatingCloud(group, propHelpers, {
      baseX: -20 + i * 8.2,
      y: 12.2 + (i % 2) * 2.1,
      z: -25 - (i % 3) * 3.8,
      scale: 0.95 + (i % 3) * 0.25,
      span: 6.5,
      speed: 0.015 + (i % 3) * 0.006,
      phase: i * 0.17,
    });
  }

  for (let i = 0; i < 3; i += 1) {
    buildMountainSunbeamShaft(group, propHelpers, {
      x: -6 + i * 6,
      y: 7.2,
      z: -10.5 - i * 0.6,
      width: 1.8 + i * 0.25,
      height: 15,
      rotZ: -0.34,
      opacity: 0.18,
      phase: i * 1.4,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. FLOWING ANIMATED RIVER BEHIND COURTYARD + BRIDGE, PIER & BOAT
  // ---------------------------------------------------------------------------
  const riverSegments = 48;
  const riverShape = new THREE.Shape();
  for (let i = 0; i <= riverSegments; i += 1) {
    const x = -34 + (i / riverSegments) * 68;
    const zNear = getRiverCourtyardCenterZ(x) + RIVER_COURTYARD_HALF_WIDTH;
    // Shape uses XY, then rotated -PI/2 on X so Y maps to -Z
    if (i === 0) riverShape.moveTo(x, -zNear);
    else riverShape.lineTo(x, -zNear);
  }
  for (let i = riverSegments; i >= 0; i -= 1) {
    const x = -34 + (i / riverSegments) * 68;
    const zFar = getRiverCourtyardCenterZ(x) - RIVER_COURTYARD_HALF_WIDTH;
    riverShape.lineTo(x, -zFar);
  }
  riverShape.closePath();

  const riverGeo = trackGeo(new THREE.ShapeGeometry(riverShape, 12));
  // Normalize UVs smoothly along world X so water texture scrolls uniformly
  const posAttr = riverGeo.getAttribute("position");
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i += 1) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    uvArr[i * 2] = (vx + 34) / 68;
    uvArr[i * 2 + 1] = (vy - 4) / 8;
  }
  riverGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));

  const riverbed = new THREE.Mesh(riverGeo, matRiverbed);
  riverbed.rotation.x = -Math.PI / 2;
  riverbed.position.y = -0.14;
  group.add(riverbed);

  const riverWater = new THREE.Mesh(riverGeo, matRiverWater);
  riverWater.rotation.x = -Math.PI / 2;
  riverWater.position.y = -0.012;
  riverWater.receiveShadow = true;
  group.add(riverWater);

  const riverFoam = new THREE.Mesh(riverGeo, matRiverFoam);
  riverFoam.rotation.x = -Math.PI / 2;
  riverFoam.position.y = -0.008;
  group.add(riverFoam);

  // Sandy footpath connecting courtyard curb to arched wooden bridge
  const bridgePath = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 0.045, 1.3)), matBorderStone);
  bridgePath.position.set(0, -0.012, -4.35);
  bridgePath.receiveShadow = true;
  group.add(bridgePath);

  // Arched Wooden Footbridge spanning the flowing river (walkable platform in story3dStageTerrain.ts!)
  const bridgeGroup = new THREE.Group();
  const bridgeCenterZ = getRiverCourtyardCenterZ(0);
  bridgeGroup.position.set(0, 0, bridgeCenterZ);
  for (let i = 0; i < 11; i += 1) {
    const t = i / 10 - 0.5;
    const zPos = t * 4.4;
    const yArch = 0.08 + Math.cos(t * Math.PI) * 0.34;
    const plank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.85, 0.08, 0.34)), matPlank);
    plank.position.set(0, yArch, zPos);
    plank.rotation.x = Math.sin(t * Math.PI) * 0.24;
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);
  }
  for (const side of [-0.9, 0.9]) {
    for (let i = 0; i < 5; i += 1) {
      const t = i / 4 - 0.5;
      const zPos = t * 4.2;
      const yArch = 0.08 + Math.cos(t * Math.PI) * 0.34;
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 0.92, 6)), matWoodDark);
      post.position.set(side, yArch + 0.42, zPos);
      post.castShadow = true;
      bridgeGroup.add(post);
      if (i < 4) {
        const nextT = (i + 1) / 4 - 0.5;
        const nextZ = nextT * 4.2;
        const nextY = 0.08 + Math.cos(nextT * Math.PI) * 0.34;
        const railLen = Math.hypot(nextZ - zPos, nextY - yArch);
        const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.07, railLen + 0.08)), matPlank);
        rail.position.set(side, (yArch + nextY) * 0.5 + 0.72, (zPos + nextZ) * 0.5);
        rail.rotation.x = -Math.atan2(nextY - yArch, nextZ - zPos);
        bridgeGroup.add(rail);
      }
    }
  }
  group.add(bridgeGroup);
  interactables.push({
    id: "rc_bridge",
    labelKm: "ស្ពានឈើឆ្លងទឹកទន្លេ",
    actionKm: "ដើរឆ្លងស្ពានមើលត្រី",
    kind: "bridge",
    x: 0,
    z: bridgeCenterZ,
    radius: 2.0,
  });

  // Timber Lakeside Pier (walkable platform!)
  const pierGroup = new THREE.Group();
  pierGroup.position.set(2.9, 0, -5.25);
  for (let i = 0; i < 6; i += 1) {
    const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.35, 0.08, 0.28)), matPlank);
    p.position.set(0, 0.16, 0.8 - i * 0.32);
    p.castShadow = true;
    p.receiveShadow = true;
    pierGroup.add(p);
  }
  for (const sx of [-0.58, 0.58]) {
    for (const sz of [-0.82, 0.8]) {
      const pile = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.08, 0.78, 7)), matWoodDark);
      pile.position.set(sx, -0.04, sz);
      pierGroup.add(pile);
    }
  }
  group.add(pierGroup);

  // Gently Bobbing Rideable Wooden River Boat (composite 8-part boat)
  const boat = new THREE.Group();
  const boatBaseZ = getRiverCourtyardCenterZ(-2.5) + 0.35;
  boat.position.set(-2.5, 0.04, boatBaseZ);
  boat.rotation.y = 0.08;
  const hull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.24, 0.78)), matWoodDark);
  hull.position.y = 0.08;
  hull.castShadow = true;
  const bowL = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.39, 0.52, 4)), matWoodDark);
  bowL.rotation.z = Math.PI / 2;
  bowL.rotation.x = Math.PI / 4;
  bowL.position.set(-1.14, 0.13, 0);
  const bowR = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.39, 0.52, 4)), matWoodDark);
  bowR.rotation.z = -Math.PI / 2;
  bowR.rotation.x = Math.PI / 4;
  bowR.position.set(1.14, 0.13, 0);
  const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.65, 0.05, 0.64)), matPlank);
  deck.position.y = 0.19;
  const benchA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.05, 0.62)), matPlank);
  benchA.position.set(-0.35, 0.25, 0);
  const benchB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.05, 0.62)), matPlank);
  benchB.position.set(0.35, 0.25, 0);
  const paddleShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 1.45, 6)), matPlank);
  paddleShaft.rotation.z = Math.PI / 2;
  paddleShaft.position.set(0, 0.29, 0.2);
  const lantern = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 8)), matLanternGlow);
  lantern.position.set(0.88, 0.42, 0);
  const lPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 6)), matWoodDark);
  lPole.position.set(0.88, 0.28, 0);
  boat.add(hull, bowL, bowR, deck, benchA, benchB, paddleShaft, lantern, lPole);
  group.add(boat);
  boatRoot = boat;
  interactables.push({
    id: "rc_boat",
    labelKm: "ទូកឈើលើទឹកទន្លេ",
    actionKm: "ជិះ & រំកិលទូកឈើលេង",
    kind: "boat",
    x: -2.5,
    z: boatBaseZ,
    radius: 1.35,
    onTrigger: (t) => {
      boatRockUntil = t + 3.0;
      triggerTapRipple(-2.5, boatBaseZ, t);
    },
  });

  // ---------------------------------------------------------------------------
  // 3. GIANT COMPOSITE TREES SURROUNDING THE GRID COURTYARD
  // ---------------------------------------------------------------------------
  const buildGiantCourtyardTree = (
    id: string,
    labelKm: string,
    x: number,
    z: number,
    scale: number,
    hasVines = true
  ) => {
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    root.scale.setScalar(scale);

    // Flared buttress roots grounding the giant trunk flush onto terrain
    for (let r = 0; r < 5; r += 1) {
      const ang = (r / 5) * Math.PI * 2 + x * 0.2;
      const buttress = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.36, 1.55, 6)), matBark);
      buttress.position.set(Math.cos(ang) * 0.36, 0.62, Math.sin(ang) * 0.36);
      buttress.rotation.z = -Math.cos(ang) * 0.32;
      buttress.rotation.x = Math.sin(ang) * 0.32;
      buttress.castShadow = true;
      buttress.receiveShadow = true;
      root.add(buttress);
    }

    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.56, 3.3, 9)), matBark);
    trunk.position.y = 1.65;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    root.add(trunk);

    // Swaying multi-tiered spreading canopy (6+ layered foliage clusters + hanging vines)
    const canopyPivot = new THREE.Group();
    canopyPivot.position.y = 3.0;
    root.add(canopyPivot);

    const branchGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.16, 1.6, 6));
    const leafGeo = trackGeo(new THREE.DodecahedronGeometry(1.0, 1));
    const branchSpecs: ReadonlyArray<[number, number, number, number]> = [
      [0.85, 0.45, 0.25, -0.58],
      [-0.85, 0.42, -0.22, 0.6],
      [0.12, 0.55, 0.85, 0.52],
      [-0.18, 0.52, -0.82, -0.55],
    ];
    for (const [bx, by, bz, rz] of branchSpecs) {
      const br = new THREE.Mesh(branchGeo, matBark);
      br.position.set(bx * 0.55, by, bz * 0.55);
      br.rotation.z = rz;
      br.rotation.x = bz * 0.52;
      br.castShadow = true;
      canopyPivot.add(br);
    }

    const puffs: ReadonlyArray<[number, number, number, number, number, number, THREE.Material]> = [
      [0, 1.35, 0, 1.85, 1.05, 1.75, matLeafDark],
      [-1.15, 0.95, 0.35, 1.35, 0.82, 1.25, matLeafMid],
      [1.18, 0.92, -0.28, 1.38, 0.85, 1.3, matLeafMid],
      [0.2, 1.75, 0.4, 1.28, 0.78, 1.15, matLeafBright],
      [-0.35, 1.62, -0.55, 1.18, 0.74, 1.12, matLeafBright],
      [0.95, 1.48, 0.68, 0.95, 0.62, 0.92, matLeafBright],
    ];
    for (const [px, py, pz, sx, sy, sz, mat] of puffs) {
      const p = new THREE.Mesh(leafGeo, mat);
      p.position.set(px, py, pz);
      p.scale.set(sx, sy, sz);
      p.castShadow = true;
      p.receiveShadow = true;
      canopyPivot.add(p);
    }

    if (hasVines) {
      for (let v = 0; v < 4; v += 1) {
        const ang = (v / 4) * Math.PI * 2 + 0.4;
        const vine = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.015, 1.9, 5)), matVine);
        vine.position.set(Math.cos(ang) * 1.15, 0.15, Math.sin(ang) * 1.05);
        canopyPivot.add(vine);
      }
    }

    group.add(root);
    const node: SwayNode = {
      pivot: canopyPivot,
      baseRotZ: 0,
      baseRotX: 0,
      phase: x * 0.47 + z * 0.31,
      amp: 0.032,
      speed: 0.92 + (Math.abs(x) % 3) * 0.14,
    };
    swayNodes.push(node);
    interactables.push({
      id,
      labelKm,
      actionKm: "អង្រួនដើមឈើធំ ឱ្យស្លឹកជ្រុះ",
      kind: "tree",
      x,
      z,
      radius: 1.05 * scale,
      swayNode: node,
    });
  };

  // Surround the courtyard grid perimeter cleanly without blocking the front camera!
  buildGiantCourtyardTree("rc_tree_fl", "ដើមជ្រៃធំ", -8.3, 1.4, 1.05);
  buildGiantCourtyardTree("rc_tree_fr", "ដើមជ្រៃធំ", 8.4, 1.2, 1.08);
  buildGiantCourtyardTree("rc_tree_ml", "ដើមឈើធំមាត់ទឹក", -8.6, -3.8, 1.22);
  buildGiantCourtyardTree("rc_tree_mr", "ដើមឈើធំមាត់ទឹក", 8.7, -3.6, 1.18);
  buildGiantCourtyardTree("rc_tree_bl", "ដើមពោធិ៍ធំ", -6.2, -10.8, 1.32);
  buildGiantCourtyardTree("rc_tree_bc", "ដើមជ្រៃបុរាណ", 0.5, -11.9, 1.38);
  buildGiantCourtyardTree("rc_tree_br", "ដើមពោធិ៍ធំ", 6.8, -10.9, 1.28);
  buildGiantCourtyardTree("rc_tree_far_l", "ដើមឈើព្រៃធំ", -12.8, -8.5, 1.42, false);
  buildGiantCourtyardTree("rc_tree_far_r", "ដើមឈើព្រៃធំ", 12.9, -8.2, 1.4, false);

  // Tall Cambodian sugar palms framing left & right banks
  const matPalmFruit = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4c28, roughness: 0.82 }));
  const palmPositions: ReadonlyArray<[number, number, number, number]> = [
    [-7.1, -9.8, 1.06, 0.06],
    [4.4, -10.2, 1.0, -0.05],
    [-10.2, -1.6, 0.96, 0.08],
    [10.4, -1.8, 0.98, -0.07],
  ];
  for (let i = 0; i < palmPositions.length; i += 1) {
    const [px, pz, ps, leanZ] = palmPositions[i];
    const palmGroup = buildSugarPalmTree(group, propHelpers, {
      x: px,
      z: pz,
      scale: ps,
      leanZ,
      trunkMat: matBark,
      frondMat: matLeafMid,
      fruitMat: matPalmFruit,
    });
    const palmNode: SwayNode = {
      pivot: palmGroup,
      baseRotZ: leanZ,
      baseRotX: 0,
      phase: px * 0.41 + pz * 0.27,
      amp: 0.018,
      speed: 1.05,
    };
    swayNodes.push(palmNode);
    interactables.push({
      id: `rc_palm_${i}`,
      labelKm: "ដើមត្នោតខ្ពស់",
      actionKm: "ប៉ះដើមត្នោតញ័រយោលតាមខ្យល់",
      kind: "tree",
      x: px,
      z: pz,
      radius: 1.05,
      swayNode: palmNode,
    });
  }

  // ---------------------------------------------------------------------------
  // 4. INSTANCED LUSH RIVERBANK GRASS, SWAYING REEDS, ROCKS & LOTUS FLOWERS
  // ---------------------------------------------------------------------------
  const grassBladeGeo = trackGeo(new THREE.ConeGeometry(0.065, 0.52, 4));
  grassBladeGeo.translate(0, 0.26, 0);
  const grassBladeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.02,
    })
  );
  // GPU breeze wave across all 240 instanced riverbank grass blades (zero CPU per-frame loop cost)
  grassBladeMat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = grassWindUniform;
    shader.vertexShader = `uniform float uWindTime;\n${shader.vertexShader}`.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      float swayH = clamp(position.y * 1.9, 0.0, 1.0);
      float instPhase = 0.0;
      #ifdef USE_INSTANCING
        instPhase = instanceMatrix[3][0] * 0.55 + instanceMatrix[3][2] * 0.35;
      #endif
      transformed.x += sin(uWindTime * 1.9 + instPhase) * 0.085 * swayH * swayH;
      transformed.z += cos(uWindTime * 1.4 + instPhase * 0.7) * 0.032 * swayH * swayH;`
    );
  };
  const grassCount = 240;
  const grassInst = new THREE.InstancedMesh(grassBladeGeo, grassBladeMat, grassCount);
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();
  const grassPalette = [0x4c9a3d, 0x62b446, 0x3b7d31, 0x86c149, 0x568d3a];
  let gIdx = 0;
  for (let i = 0; i < grassCount; i += 1) {
    const h1 = Math.sin(i * 19.73 + 0.5) * 43758.5453;
    const h2 = Math.sin(i * 41.29 + 1.7) * 24634.6345;
    const u = h1 - Math.floor(h1);
    const v = h2 - Math.floor(h2);
    const gx = -16 + u * 32;
    const riverZ = getRiverCourtyardCenterZ(gx);
    const isNearBank = i % 2 === 0;
    const gz = isNearBank
      ? riverZ + RIVER_COURTYARD_HALF_WIDTH + 0.1 + v * 0.95
      : riverZ - RIVER_COURTYARD_HALF_WIDTH - 0.1 - v * 1.1;
    // Leave clear gap for the arched bridge footpath
    if (isNearBank && Math.abs(gx) < 1.35) {
      dummy.position.set(gx + (gx >= 0 ? 1.8 : -1.8), -0.02, gz);
    } else {
      dummy.position.set(gx, -0.02, gz);
    }
    const sy = 0.7 + v * 0.95;
    dummy.scale.set(0.85 + u * 0.45, sy, 0.85 + u * 0.45);
    dummy.rotation.set((v - 0.5) * 0.25, u * Math.PI * 2, (u - 0.5) * 0.25);
    dummy.updateMatrix();
    grassInst.setMatrixAt(gIdx, dummy.matrix);
    colorTmp.setHex(grassPalette[i % grassPalette.length]);
    grassInst.setColorAt(gIdx, colorTmp);
    gIdx += 1;
  }
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  grassInst.computeBoundingSphere();
  grassInst.receiveShadow = true;
  group.add(grassInst);

  // Swaying reed & cattail tufts right along the water's edge
  const reedPositions: ReadonlyArray<[number, number]> = [
    [-5.6, getRiverCourtyardCenterZ(-5.6) + 1.88],
    [-3.8, getRiverCourtyardCenterZ(-3.8) + 1.92],
    [1.8, getRiverCourtyardCenterZ(1.8) + 1.9],
    [4.4, getRiverCourtyardCenterZ(4.4) + 1.92],
    [6.1, getRiverCourtyardCenterZ(6.1) + 1.9],
    [-4.8, getRiverCourtyardCenterZ(-4.8) - 1.88],
    [-1.6, getRiverCourtyardCenterZ(-1.6) - 1.9],
    [2.6, getRiverCourtyardCenterZ(2.6) - 1.88],
    [5.3, getRiverCourtyardCenterZ(5.3) - 1.9],
  ];
  for (let i = 0; i < reedPositions.length; i += 1) {
    const [rx, rz] = reedPositions[i];
    const clump = new THREE.Group();
    clump.position.set(rx, -0.02, rz);
    for (let s = 0; s < 5; s += 1) {
      const ang = (s / 5) * Math.PI * 2 + i * 0.6;
      const stalkPivot = new THREE.Group();
      stalkPivot.position.set(Math.cos(ang) * 0.16, 0, Math.sin(ang) * 0.16);
      const h = 0.72 + (s % 3) * 0.18;
      const stalk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.022, h, 5)), matReedStem);
      stalk.position.y = h * 0.5;
      stalkPivot.add(stalk);
      if (s % 2 === 0) {
        const head = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.18, 6)), matCattail);
        head.position.y = h - 0.1;
        stalkPivot.add(head);
      }
      clump.add(stalkPivot);
    }
    group.add(clump);
    const node: SwayNode = {
      pivot: clump,
      baseRotZ: 0,
      baseRotX: 0,
      phase: i * 0.9,
      amp: 0.085,
      speed: 1.45,
    };
    swayNodes.push(node);
    interactables.push({
      id: `rc_reed_${i}`,
      labelKm: "ស្មៅមាត់ទឹក & កក់",
      actionKm: "ប៉ះស្មៅមាត់ទឹកបក់លេង",
      kind: "grass",
      x: rx,
      z: rz,
      radius: 0.6,
      swayNode: node,
    });
  }

  // Mossy river boulders bordering the shoreline
  const boulderCoords: ReadonlyArray<[number, number, number]> = [
    [-4.6, getRiverCourtyardCenterZ(-4.6) + 2.0, 0.62],
    [4.9, getRiverCourtyardCenterZ(4.9) + 1.98, 0.68],
    [-6.8, getRiverCourtyardCenterZ(-6.8) - 1.95, 0.74],
    [3.8, getRiverCourtyardCenterZ(3.8) - 1.92, 0.58],
    [-7.1, 2.9, 0.55],
    [7.2, 2.7, 0.52],
  ];
  for (let i = 0; i < boulderCoords.length; i += 1) {
    const [bx, bz, bs] = boulderCoords[i];
    const rock = new THREE.Group();
    rock.position.set(bx, 0, bz);
    const main = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.55 * bs, 1)), matRock);
    main.scale.set(1.25, 0.65, 1.0);
    main.position.y = 0.22 * bs;
    main.castShadow = true;
    main.receiveShadow = true;
    const mossCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.36 * bs, 8, 6)), matMoss);
    mossCap.scale.set(1.15, 0.35, 0.95);
    mossCap.position.set(0.06 * bs, 0.45 * bs, -0.04 * bs);
    rock.add(main, mossCap);
    group.add(rock);
    interactables.push({
      id: `rc_rock_${i}`,
      labelKm: "ថ្មស្លែមាត់ទឹក",
      actionKm: "ប៉ះថ្មស្លែមាត់ទឹក",
      kind: "rock",
      x: bx,
      z: bz,
      radius: 0.65 * bs,
    });
  }

  // Floating lotus pads & blooming pink lotuses along calm river margins
  const lotusCoords: ReadonlyArray<[number, number]> = [
    [-5.1, getRiverCourtyardCenterZ(-5.1) + 1.2],
    [-4.3, getRiverCourtyardCenterZ(-4.3) + 1.0],
    [4.2, getRiverCourtyardCenterZ(4.2) + 1.15],
    [5.4, getRiverCourtyardCenterZ(5.4) + 1.25],
    [1.6, getRiverCourtyardCenterZ(1.6) - 1.2],
    [-3.1, getRiverCourtyardCenterZ(-3.1) - 1.3],
    [6.3, getRiverCourtyardCenterZ(6.3) - 1.15],
  ];
  for (let i = 0; i < lotusCoords.length; i += 1) {
    const [lx, lz] = lotusCoords[i];
    const lotus = new THREE.Group();
    lotus.position.set(lx, 0.014, lz);
    const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.025, 14)), matLotusPad);
    lotus.add(pad);
    if (i % 2 === 0) {
      for (let p = 0; p < 6; p += 1) {
        const ang = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.2, 5)), matLotusPetal);
        petal.position.set(Math.cos(ang) * 0.09, 0.09, Math.sin(ang) * 0.09);
        petal.rotation.z = -Math.cos(ang) * 0.65;
        petal.rotation.x = Math.sin(ang) * 0.65;
        lotus.add(petal);
      }
      const center = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 7, 6)), matGold);
      center.position.y = 0.07;
      lotus.add(center);
    }
    group.add(lotus);
    const lotusEntry = { mesh: lotus, baseY: 0.014, phase: i * 1.1, reactUntil: -1 };
    floatingLotuses.push(lotusEntry);
    interactables.push({
      id: `rc_lotus_${i}`,
      labelKm: i % 2 === 0 ? "ផ្កាឈូកលើទឹក" : "ស្លឹកឈូកលើទឹក",
      actionKm: "ប៉ះផ្កាឈូករលកទឹក",
      kind: "water",
      x: lx,
      z: lz,
      radius: 0.55,
      onTrigger: (t) => {
        lotusEntry.reactUntil = t + 1.4;
        triggerTapRipple(lx, lz, t);
      },
    });
  }

  // Dedicated expanding splash ripple ring for immediate feedback on water/boat/lotus tap
  const tapRippleGeo = trackGeo(new THREE.RingGeometry(0.14, 0.24, 24));
  const tapRippleMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xe6fbff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const tapRippleMesh = new THREE.Mesh(tapRippleGeo, tapRippleMat);
  tapRippleMesh.rotation.x = -Math.PI / 2;
  tapRippleMesh.visible = false;
  group.add(tapRippleMesh);
  let tapRippleStart = -100;
  const triggerTapRipple = (rx: number, rz: number, t: number) => {
    tapRippleStart = t;
    tapRippleMesh.position.set(rx, -0.002, rz);
    tapRippleMesh.visible = true;
  };

  // ---------------------------------------------------------------------------
  // 5. SWIMMING & LEAPING MULTI-PART RIVER FISH (12 koi / golden / silver fish)
  // ---------------------------------------------------------------------------
  const fishPalette = [0xf97316, 0xfacc15, 0x38bdf8, 0xf43f5e, 0xe2e8f0, 0xfb923c];
  const splashGeo = trackGeo(new THREE.RingGeometry(0.12, 0.19, 16));
  for (let i = 0; i < 12; i += 1) {
    const fRoot = new THREE.Group();
    const fColor = fishPalette[i % fishPalette.length];
    const fMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: fColor,
        roughness: 0.22,
        metalness: 0.42,
      })
    );
    const finMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.35,
        metalness: 0.15,
        transparent: true,
        opacity: 0.85,
      })
    );
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 9, 7)), fMat);
    body.scale.set(0.62, 0.82, 1.85);
    const dorsal = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.05, 0.16, 4)), finMat);
    dorsal.position.set(0, 0.11, 0);
    dorsal.rotation.x = -0.35;
    const finL = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.04, 0.12, 4)), finMat);
    finL.position.set(-0.08, -0.02, 0.05);
    finL.rotation.z = Math.PI * 0.58;
    const finR = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.04, 0.12, 4)), finMat);
    finR.position.set(0.08, -0.02, 0.05);
    finR.rotation.z = -Math.PI * 0.58;
    const tailPivot = new THREE.Group();
    tailPivot.position.z = -0.19;
    const tail = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.085, 0.17, 4)), fMat);
    tail.rotation.x = Math.PI / 2;
    tail.scale.set(0.32, 1, 1);
    tail.position.z = -0.06;
    tailPivot.add(tail);
    fRoot.add(body, dorsal, finL, finR, tailPivot);
    group.add(fRoot);

    const ringMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe8fbff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const ring = new THREE.Mesh(splashGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.visible = false;
    group.add(ring);

    const laneOffset = ((i % 5) - 2) * 0.62;
    const baseX = -9.5 + (i / 11) * 19;
    const fishEntry: RiverFishEntry = {
      id: `rc_fish_${i}`,
      labelKm: i % 3 === 0 ? "ត្រីក្រហមខយ" : i % 3 === 1 ? "ត្រីមាស" : "ត្រីទន្លេ",
      root: fRoot,
      tailPivot,
      ring,
      ringMat,
      laneZ: laneOffset,
      baseX,
      speed: 0.72 + (i % 4) * 0.24,
      swimDir: i % 2 === 0 ? 1 : -1,
      leapPhase: i * 1.15,
      leapInterval: 4.5 + (i % 4) * 1.35,
      forcedLeapStart: -100,
    };
    fishList.push(fishEntry);
    interactables.push({
      id: fishEntry.id,
      labelKm: fishEntry.labelKm,
      actionKm: "ចាប់/លេងជាមួយត្រីឱ្យលោតទឹក",
      kind: "fish",
      x: baseX,
      z: getRiverCourtyardCenterZ(baseX) + laneOffset,
      radius: 0.9,
      fish: fishEntry,
    });
  }

  // ---------------------------------------------------------------------------
  // 6. DIVERSE ANIMATED WILDLIFE ALL AROUND THE COURTYARD & RIVERBANK
  // ---------------------------------------------------------------------------
  const addWildlife = (
    id: string,
    labelKm: string,
    characterId: Story3DWildlifeCharacterId,
    x: number,
    y: number,
    z: number,
    yaw: number,
    scale: number,
    action: string,
    cycleDur: number,
    seed: number,
    opts?: {
      drinkRipple?: boolean;
      orbit?: StageWildlifeEntry["orbit"];
    }
  ) => {
    const rig = buildPixarWildlifeRigById(characterId, 4);
    rig.root.position.set(x, y, z);
    rig.root.rotation.y = yaw;
    rig.root.scale.setScalar(scale);
    group.add(rig.root);

    let drinkRingA: THREE.Mesh | undefined;
    let drinkRingB: THREE.Mesh | undefined;
    let drinkMatA: THREE.MeshBasicMaterial | undefined;
    let drinkMatB: THREE.MeshBasicMaterial | undefined;
    if (opts?.drinkRipple) {
      drinkMatA = trackMat(new THREE.MeshBasicMaterial({ color: 0xe6faff, transparent: true, opacity: 0, side: THREE.DoubleSide }));
      drinkMatB = trackMat(new THREE.MeshBasicMaterial({ color: 0xe6faff, transparent: true, opacity: 0, side: THREE.DoubleSide }));
      drinkRingA = new THREE.Mesh(splashGeo, drinkMatA);
      drinkRingB = new THREE.Mesh(splashGeo, drinkMatB);
      drinkRingA.rotation.x = -Math.PI / 2;
      drinkRingB.rotation.x = -Math.PI / 2;
      drinkRingA.position.set(x + Math.sin(yaw) * 0.9, -0.005, z + Math.cos(yaw) * 0.9);
      drinkRingB.position.copy(drinkRingA.position);
      group.add(drinkRingA, drinkRingB);
    }

    const entry: StageWildlifeEntry = {
      id,
      labelKm,
      rig,
      characterId,
      action,
      cycleDur,
      seed,
      homeX: x,
      homeZ: z,
      radius: 0.72 * Math.max(0.75, scale),
      reactUntil: -1,
      orbit: opts?.orbit,
      drinkRingA,
      drinkRingB,
      drinkMatA,
      drinkMatB,
    };
    wildlifeList.push(entry);
    interactables.push({
      id,
      labelKm,
      actionKm:
        characterId === "wildlife_elephant" || characterId === "wildlife_deer"
          ? "ជិះ / ប៉ះ & លេងជាមួយសត្វ"
          : "ប៉ះ / ចាប់ & លេងជាមួយសត្វ",
      kind: "wildlife",
      x,
      z,
      radius: entry.radius + 0.35,
      wildlife: entry,
    });
  };

  // Near-riverbank drinking & strolling wildlife
  addWildlife("rc_wl_elephant", "ដំរីព្រៃ", "wildlife_elephant", -5.2, 0, -4.75, 2.75, 0.92, "walk_drink", 8.0, 0.4, { drinkRipple: true });
  addWildlife("rc_wl_deer", "ប្រើសព្រៃ", "wildlife_deer", 4.15, 0, -4.45, -2.55, 0.92, "walk_drink", 6.8, 1.3, { drinkRipple: true });
  addWildlife("rc_wl_rabbit", "ទន្សាយ", "wildlife_rabbit", -3.45, 0, -4.3, 0.45, 1.0, "cheer_hop", 4.2, 2.1);
  addWildlife("rc_wl_muntjac", "ឈ្លូស", "wildlife_muntjac", 5.85, 0, -4.2, -1.9, 0.94, "idle", 5.4, 2.9);
  // Crocodile swimming/gliding along the river edge!
  addWildlife("rc_wl_croc", "ក្រពើទឹកសាប", "wildlife_crocodile", 1.7, -0.02, getRiverCourtyardCenterZ(1.7) + 0.95, 1.55, 0.92, "stalk_hunt", 6.2, 3.3);
  // Far bank exotic wildlife framing the courtyard vista
  addWildlife("rc_wl_tiger", "ខ្លាធំ", "wildlife_tiger", -4.5, 0, -9.85, 0.35, 0.95, "stalk_hunt", 7.0, 1.8);
  addWildlife("rc_wl_cub", "កូនខ្លា", "wildlife_tiger_cub", -3.4, 0, -9.5, 0.65, 0.95, "play_fight", 4.8, 2.5);
  addWildlife("rc_wl_bear", "ខ្លាឃ្មុំ", "wildlife_bear", 3.1, 0, -10.1, -0.45, 0.92, "idle", 6.2, 4.1);
  addWildlife("rc_wl_wolf", "ចចកព្រៃ", "wildlife_wolf", 5.4, 0, -9.6, -0.7, 0.9, "talk", 5.8, 5.2);
  addWildlife("rc_wl_monkey", "ស្វា", "wildlife_monkey", -7.2, 0, -2.5, 1.35, 0.95, "cheer_hop", 4.5, 0.9);
  addWildlife("rc_wl_owl", "ទីទុយ", "wildlife_owl", 7.35, 0, -2.6, -1.25, 0.92, "idle", 5.0, 3.7);
  addWildlife("rc_wl_snake", "ពស់ថ្លាន់", "wildlife_snake", -7.5, 0, 2.4, 1.85, 0.88, "stalk_hunt", 5.6, 4.4);
  addWildlife("rc_wl_eagle", "ឥន្ទ្រីហោះ", "wildlife_eagle", 0, 5.2, -6.5, 0, 0.92, "soar_glide", 6.0, 0.2, {
    orbit: { cx: 0, cy: 5.1, cz: -6.2, rx: 7.4, rz: 4.1, speed: 0.44, phase: 0 },
  });

  // Procedural Fanning Peacock on the right courtyard flank (grounded legs, crest & beak)
  const peacock = new THREE.Group();
  peacock.position.set(7.1, 0, 1.2);
  peacock.rotation.y = -1.35;
  const pBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42, metalness: 0.35 }));
  const pBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.4 }));
  const pLegMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 }));
  const pLegGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.018, 0.36, 6));
  const pLegL = new THREE.Mesh(pLegGeo, pLegMat);
  pLegL.position.set(-0.08, 0.18, 0.02);
  const pLegR = new THREE.Mesh(pLegGeo, pLegMat);
  pLegR.position.set(0.08, 0.18, 0.02);
  const pBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 10, 8)), pBodyMat);
  pBody.scale.set(0.85, 0.78, 1.25);
  pBody.position.y = 0.48;
  pBody.castShadow = true;
  const pNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.09, 0.42, 7)), pBlueMat);
  pNeck.position.set(0, 0.74, 0.24);
  const pHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 8, 7)), pBlueMat);
  pHead.position.set(0, 0.95, 0.28);
  const pBeak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.028, 0.095, 5)), pLegMat);
  pBeak.rotation.x = Math.PI / 2;
  pBeak.position.set(0, 0.94, 0.39);
  for (let cr = -1; cr <= 1; cr += 1) {
    const crest = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 4)), matGold);
    crest.position.set(cr * 0.028, 1.07, 0.27);
    crest.rotation.z = -cr * 0.28;
    peacock.add(crest);
  }
  const tailFan = new THREE.Group();
  tailFan.position.set(0, 0.56, -0.22);
  for (let f = -4; f <= 4; f += 1) {
    const feather = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.92, 0.02)), pBodyMat);
    feather.rotation.z = f * 0.22;
    feather.position.set(-Math.sin(f * 0.22) * 0.42, Math.cos(f * 0.22) * 0.42, 0);
    const eye = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.052, 8)), matGold);
    eye.position.set(-Math.sin(f * 0.22) * 0.78, Math.cos(f * 0.22) * 0.78, 0.02);
    tailFan.add(feather, eye);
  }
  peacock.add(pLegL, pLegR, pBody, pNeck, pHead, pBeak, tailFan);
  group.add(peacock);
  peacockRoot = peacock;
  peacockFeathers.push(tailFan);
  interactables.push({
    id: "rc_wl_peacock",
    labelKm: "សត្វក្ងោកបញ្ចេញកន្ទុយ",
    actionKm: "ប៉ះក្ងោកលោត & បញ្ចេញកន្ទុយស្អាត",
    kind: "wildlife",
    x: 7.1,
    z: 1.2,
    radius: 0.95,
    onTrigger: (t) => {
      peacockReactUntil = t + 1.8;
    },
  });

  // Pair of Pink Flamingos wading in the flowing river (interactive!)
  const flamingoMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.52 }));
  const flamLegMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.65 }));
  const flamTipMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
  const flamingoCoords: ReadonlyArray<[number, number, number]> = [
    [5.0, getRiverCourtyardCenterZ(5.0) - 0.55, -0.8],
    [5.95, getRiverCourtyardCenterZ(5.95) - 0.85, -1.2],
  ];
  for (let i = 0; i < flamingoCoords.length; i += 1) {
    const [fx, fz, fyaw] = flamingoCoords[i];
    const fl = new THREE.Group();
    fl.position.set(fx, -0.02, fz);
    fl.rotation.y = fyaw;
    const l1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.66, 6)), flamLegMat);
    l1.position.set(-0.05, 0.33, 0);
    const l2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.66, 6)), flamLegMat);
    l2.position.set(0.05, 0.33, 0);
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 9, 8)), flamingoMat);
    body.scale.set(0.84, 0.72, 1.25);
    body.position.y = 0.68;
    body.castShadow = true;
    const wingTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 7, 6)), flamTipMat);
    wingTip.scale.set(1.15, 0.52, 0.9);
    wingTip.position.set(0, 0.68, -0.18);
    const hp = new THREE.Group();
    hp.position.set(0, 0.76, 0.2);
    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 7)), flamingoMat);
    neck.position.set(0, 0.24, 0.06);
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.072, 8, 7)), flamingoMat);
    head.position.set(0, 0.5, 0.12);
    const beak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.03, 0.11, 5)), flamTipMat);
    beak.rotation.x = Math.PI * 0.72;
    beak.position.set(0, 0.46, 0.21);
    hp.add(neck, head, beak);
    fl.add(l1, l2, body, wingTip, hp);
    group.add(fl);
    const fEntry = { root: fl, headPivot: hp, baseY: -0.02, reactUntil: -1 };
    flamingoEntries.push(fEntry);
    interactables.push({
      id: `rc_wl_flamingo_${i}`,
      labelKm: "សត្វហ្វ្លាមីងហ្គោ",
      actionKm: "ប៉ះហ្វ្លាមីងហ្គោលោតលេងក្នុងទឹក",
      kind: "wildlife",
      x: fx,
      z: fz,
      radius: 0.75,
      onTrigger: (t) => {
        fEntry.reactUntil = t + 1.5;
        triggerTapRipple(fx, fz, t);
      },
    });
  }

  // Spotted Giraffe near right far bank (ears, snout, hooves, tail tuft & tap hop!)
  const giraffe = new THREE.Group();
  giraffe.position.set(8.6, 0, -9.2);
  giraffe.rotation.y = -0.82;
  const gMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6b865, roughness: 0.78 }));
  const gSpotMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b3c17, roughness: 0.86 }));
  const gBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.4, 0.46, 1.32, 10)), gMat);
  gBody.rotation.z = Math.PI / 2;
  gBody.position.set(0, 1.65, 0);
  gBody.castShadow = true;
  const gBodySpot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 7, 6)), gSpotMat);
  gBodySpot.scale.set(1.2, 0.8, 0.5);
  gBodySpot.position.set(0.1, 1.72, 0.36);
  const gTail = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.028, 0.65, 5)), gSpotMat);
  gTail.position.set(0.76, 1.35, 0);
  gTail.rotation.z = 0.25;
  for (const [lx, lz] of [[-0.42, -0.2], [-0.42, 0.2], [0.42, -0.2], [0.42, 0.2]] as const) {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.072, 0.09, 1.62, 8)), gMat);
    leg.position.set(lx, 0.81, lz);
    leg.castShadow = true;
    const hoof = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.092, 0.1, 0.1, 7)), gSpotMat);
    hoof.position.set(lx, 0.05, lz);
    giraffe.add(leg, hoof);
  }
  const neckPivot = new THREE.Group();
  neckPivot.position.set(-0.5, 1.9, 0);
  const gNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.22, 2.25, 9)), gMat);
  gNeck.position.set(-0.18, 1.08, 0);
  gNeck.rotation.z = 0.16;
  const gSpotA = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.12, 6, 6)), gSpotMat);
  gSpotA.position.set(-0.12, 0.85, 0.14);
  const gSpotB = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 6, 6)), gSpotMat);
  gSpotB.position.set(-0.24, 1.45, -0.11);
  const gHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.26, 0.24)), gMat);
  gHead.position.set(-0.46, 2.22, 0);
  const gSnout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.16, 0.18)), gSpotMat);
  gSnout.position.set(-0.74, 2.18, 0);
  const earL = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.06, 0.2, 5)), gMat);
  earL.rotation.x = -0.8;
  earL.position.set(-0.25, 2.32, -0.18);
  const earR = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.06, 0.2, 5)), gMat);
  earR.rotation.x = 0.8;
  earR.position.set(-0.25, 2.32, 0.18);
  const ossL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 6)), gSpotMat);
  ossL.position.set(-0.34, 2.42, -0.08);
  const ossR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 6)), gSpotMat);
  ossR.position.set(-0.34, 2.42, 0.08);
  neckPivot.add(gNeck, gSpotA, gSpotB, gHead, gSnout, earL, earR, ossL, ossR);
  giraffe.add(gBody, gBodySpot, gTail, neckPivot);
  giraffeRoot = giraffe;
  giraffeNeckPivot = neckPivot;
  group.add(giraffe);
  interactables.push({
    id: "rc_wl_giraffe",
    labelKm: "សត្វហ្សីរ៉ាហ្វកវែង",
    actionKm: "ប៉ះហ្សីរ៉ាហ្វលោតលេង",
    kind: "wildlife",
    x: 8.6,
    z: -9.2,
    radius: 1.25,
    onTrigger: (t) => {
      giraffeReactUntil = t + 1.6;
    },
  });

  // Soaring Birds circling high above the river & courtyard
  for (let i = 0; i < 6; i += 1) {
    buildSoaringBird(group, propHelpers, {
      radius: 8.5 + (i % 3) * 2.2,
      y: 7.4 + (i % 3) * 1.1,
      z: -6.5,
      speed: 0.34 + (i % 3) * 0.09,
      phase: i * 1.05,
    });
  }

  // Colorful Butterflies fluttering above courtyard grass & riverside blooms
  const bfColors = [0xfef08a, 0x38bdf8, 0xf9a8d4, 0xfb923c, 0xc4b5fd, 0x86efac];
  for (let i = 0; i < 8; i += 1) {
    buildButterfly(group, propHelpers, {
      x: -5.5 + (i % 4) * 3.6,
      y: 1.05 + (i % 3) * 0.38,
      z: i < 4 ? -3.6 : 1.9,
      color: bfColors[i % bfColors.length],
      phase: i * 0.85,
    });
  }

  // Glowing Fireflies & Gently Falling Leaves/Petals
  const ffGeo = trackGeo(new THREE.SphereGeometry(0.048, 6, 6));
  const ffMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  for (let i = 0; i < 16; i += 1) {
    const mesh = new THREE.Mesh(ffGeo, ffMat);
    const fx = -9 + (i / 15) * 18;
    const fy = 0.85 + (i % 4) * 0.52;
    const fz = getRiverCourtyardCenterZ(fx) + ((i % 3) - 1) * 1.65;
    mesh.position.set(fx, fy, fz);
    group.add(mesh);
    fireflies.push({ mesh, baseX: fx, baseY: fy, baseZ: fz, phase: i * 0.72, speed: 1.15 + (i % 3) * 0.28 });
  }

  buildFallingLeafField(group, propHelpers, {
    count: 26,
    colors: [0x86efac, 0x4ade80, 0xfef08a, 0xfbbf24, 0xf9a8d4],
    spanX: 16,
    spanZ: 10,
    topY: 5.4,
    fallHeight: 5.2,
  });

  // ---------------------------------------------------------------------------
  // INTERACTIVE HIT TEST (Click / Tap / Touch / Play / Ride!)
  // ---------------------------------------------------------------------------
  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    let best: InteractableAnchor | null = null;
    let bestDist = Infinity;

    for (let i = 0; i < interactables.length; i += 1) {
      const item = interactables[i];
      const cx = item.fish ? item.fish.root.position.x : item.wildlife ? item.wildlife.rig.root.position.x : item.x;
      const cz = item.fish ? item.fish.root.position.z : item.wildlife ? item.wildlife.rig.root.position.z : item.z;
      const d = Math.hypot(worldX - cx, worldZ - cz);
      if (d <= item.radius && d < bestDist) {
        best = item;
        bestDist = d;
      }
    }

    if (best) {
      if (best.swayNode) {
        best.swayNode.shakeUntil = timeSec + 1.4;
        best.swayNode.shakeAmp = 0.14;
      }
      if (best.wildlife) {
        best.wildlife.reactUntil = timeSec + 1.6;
      }
      if (best.fish) {
        best.fish.forcedLeapStart = timeSec;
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

    // Clicking anywhere on the flowing river makes the nearest fish jump & splash!
    const rz = getRiverCourtyardCenterZ(worldX);
    if (Math.abs(worldZ - rz) <= RIVER_COURTYARD_HALF_WIDTH && Math.abs(worldX) <= 18) {
      let nearestFish = fishList[0];
      let minFd = Infinity;
      for (let i = 0; i < fishList.length; i += 1) {
        const d = Math.abs(fishList[i].root.position.x - worldX);
        if (d < minFd) {
          minFd = d;
          nearestFish = fishList[i];
        }
      }
      if (nearestFish) nearestFish.forcedLeapStart = timeSec;
      triggerTapRipple(worldX, worldZ, timeSec);
      return {
        id: "rc_river_water",
        labelKm: "ទឹកទន្លេហូរ",
        actionKm: "ប៉ះទឹកទន្លេហូរ ឱ្យត្រីលោត",
        kind: "water",
        x: worldX,
        z: worldZ,
      };
    }

    return null;
  };

  // ---------------------------------------------------------------------------
  // ANIMATION LOOP (called every frame while stage is visible)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    // 1. Flowing river current UV scrolling + GPU grass breeze wave
    riverWaterTex.offset.x = -(timeSec * 0.14) % 1;
    riverWaterTex.offset.y = Math.sin(timeSec * 0.4) * 0.03;
    riverFoamTex.offset.x = -(timeSec * 0.24) % 1;
    grassWindUniform.value = timeSec;

    // 1b. Expanding splash ripple right where user tapped water/lotus/flamingo
    const rippleDt = timeSec - tapRippleStart;
    if (rippleDt >= 0 && rippleDt < 1.1) {
      const rp = rippleDt / 1.1;
      tapRippleMesh.visible = true;
      tapRippleMesh.scale.setScalar(0.35 + rp * 4.2);
      tapRippleMat.opacity = (1 - rp) * 0.72;
    } else {
      tapRippleMesh.visible = false;
    }

    // 2. Bobbing wooden boat (extra rock when tapped/ridden!)
    if (boatRoot) {
      const rockBoost = timeSec < boatRockUntil ? 1 + (boatRockUntil - timeSec) * 0.65 : 1;
      boatRoot.position.y = 0.04 + Math.sin(timeSec * 1.65) * 0.032 * rockBoost;
      boatRoot.rotation.z = Math.sin(timeSec * 1.25 + 0.6) * 0.042 * rockBoost;
      boatRoot.rotation.x = Math.cos(timeSec * 1.1) * 0.025 * rockBoost;
    }

    // 3. Swaying giant trees, sugar palms & riverbank reeds (with shake reaction!)
    for (let i = 0; i < swayNodes.length; i += 1) {
      const n = swayNodes[i];
      let shake = 0;
      if (n.shakeUntil && timeSec < n.shakeUntil) {
        const rem = Math.min(1, (n.shakeUntil - timeSec) / 1.4);
        shake = Math.sin(timeSec * 18) * (n.shakeAmp ?? 0.12) * rem;
      }
      n.pivot.rotation.z = n.baseRotZ + Math.sin(timeSec * n.speed + n.phase) * n.amp + shake;
      n.pivot.rotation.x = n.baseRotX + Math.cos(timeSec * n.speed * 0.7 + n.phase) * (n.amp * 0.55);
    }

    // 4. Swimming & leaping river fish + splash ripple rings
    for (let i = 0; i < fishList.length; i += 1) {
      const f = fishList[i];
      const travel = ((timeSec * f.speed + f.baseX + 12) % 24) - 12;
      const fx = f.swimDir === 1 ? travel : -travel;
      const fz = getRiverCourtyardCenterZ(fx) + f.laneZ + Math.sin(timeSec * 1.8 + i) * 0.12;

      // Forced leap on tap/click OR natural periodic leap arc
      let leapU = -1;
      const forcedDt = timeSec - f.forcedLeapStart;
      if (forcedDt >= 0 && forcedDt < 0.95) {
        leapU = forcedDt / 0.95;
      } else {
        const mod = (timeSec + f.leapPhase) % f.leapInterval;
        if (mod < 0.95) {
          leapU = mod / 0.95;
        }
      }

      if (leapU >= 0) {
        const arcY = Math.sin(leapU * Math.PI) * 0.88;
        f.root.visible = true;
        f.root.position.set(fx, -0.04 + arcY, fz);
        f.root.rotation.y = f.swimDir === 1 ? Math.PI / 2 : -Math.PI / 2;
        f.root.rotation.x = -Math.cos(leapU * Math.PI) * 0.85;
        f.tailPivot.rotation.y = Math.sin(timeSec * 16 + i) * 0.42;
        f.ring.visible = true;
        f.ring.position.set(fx, -0.004, fz);
        const rp = Math.min(1, leapU * 1.2);
        f.ring.scale.setScalar(0.25 + rp * 1.45);
        f.ringMat.opacity = (1 - rp) * 0.65;
      } else {
        f.root.visible = true;
        f.root.position.set(fx, -0.055 + Math.sin(timeSec * 3.2 + i) * 0.014, fz);
        f.root.rotation.y = f.swimDir === 1 ? Math.PI / 2 : -Math.PI / 2;
        f.root.rotation.x = 0;
        f.tailPivot.rotation.y = Math.sin(timeSec * 11 + i) * 0.34;
        f.ring.visible = false;
      }
    }

    // 5. Floating lotuses (gentle bounce when tapped!)
    for (let i = 0; i < floatingLotuses.length; i += 1) {
      const l = floatingLotuses[i];
      const bounceBoost = timeSec < l.reactUntil ? Math.sin(timeSec * 16) * 0.065 * ((l.reactUntil - timeSec) / 1.4) : 0;
      l.mesh.position.y = l.baseY + Math.sin(timeSec * 1.6 + l.phase) * 0.014 + bounceBoost;
      l.mesh.rotation.y = Math.sin(timeSec * 0.45 + l.phase) * 0.08;
    }

    // 6. Articulated Pixar wildlife animations (plus happy hop on touch!)
    for (let i = 0; i < wildlifeList.length; i += 1) {
      const w = wildlifeList[i];
      const reacting = timeSec < w.reactUntil;
      const effectiveAction = reacting ? "cheer_hop" : w.action;
      const pose = computeWildlifePoseAtTime(
        w.characterId,
        effectiveAction as never,
        timeSec,
        w.cycleDur,
        w.seed
      );
      w.rig.applyPose(pose);

      if (w.orbit) {
        const ang = timeSec * w.orbit.speed + w.orbit.phase;
        const ox = w.orbit.cx + Math.cos(ang) * w.orbit.rx;
        const oz = w.orbit.cz + Math.sin(ang) * w.orbit.rz;
        const dx = -Math.sin(ang) * w.orbit.rx;
        const dz = Math.cos(ang) * w.orbit.rz;
        w.rig.root.position.set(ox, w.orbit.cy + Math.sin(timeSec * 1.4 + w.seed) * 0.32, oz);
        w.rig.root.rotation.y = Math.atan2(dx, dz);
      } else {
        const hopY = reacting ? Math.abs(Math.sin(timeSec * 9.5)) * 0.24 : 0;
        const baseY = w.characterId === "wildlife_crocodile" ? -0.02 : 0;
        w.rig.root.position.y = baseY + hopY;
      }

      if (w.drinkRingA && w.drinkRingB && w.drinkMatA && w.drinkMatB) {
        const drinkStrength = pose.drinkIntensity;
        if (drinkStrength > 0.2) {
          w.rig.getDrinkContactWorld(drinkWorldVec);
          const pA = (timeSec * 0.9 + w.seed) % 1;
          const pB = (pA + 0.5) % 1;
          w.drinkRingA.visible = true;
          w.drinkRingA.position.set(drinkWorldVec.x, -0.004, drinkWorldVec.z);
          w.drinkRingA.scale.setScalar(0.18 + pA * 1.05);
          w.drinkMatA.opacity = (1 - pA) * 0.58 * Math.min(1, drinkStrength);

          w.drinkRingB.visible = true;
          w.drinkRingB.position.set(drinkWorldVec.x, -0.003, drinkWorldVec.z);
          w.drinkRingB.scale.setScalar(0.18 + pB * 1.05);
          w.drinkMatB.opacity = (1 - pB) * 0.44 * Math.min(1, drinkStrength);
        } else {
          w.drinkRingA.visible = false;
          w.drinkRingB.visible = false;
        }
      }
    }

    // 7. Fanning peacock, swaying giraffe neck & bobbing pink flamingos (with tap hop & flare!)
    if (giraffeNeckPivot) {
      const gReact = timeSec < giraffeReactUntil ? (giraffeReactUntil - timeSec) / 1.6 : 0;
      giraffeNeckPivot.rotation.z = Math.sin(timeSec * (gReact > 0 ? 4.5 : 0.72)) * (0.14 + gReact * 0.18);
      giraffeNeckPivot.rotation.y = Math.sin(timeSec * (gReact > 0 ? 5.2 : 0.45)) * (0.12 + gReact * 0.16);
      if (giraffeRoot) {
        giraffeRoot.position.y = gReact > 0 ? Math.abs(Math.sin(timeSec * 9.0)) * 0.24 * gReact : 0;
      }
    }
    const pReact = timeSec < peacockReactUntil ? (peacockReactUntil - timeSec) / 1.8 : 0;
    if (peacockRoot) {
      peacockRoot.position.y = pReact > 0 ? Math.abs(Math.sin(timeSec * 10.0)) * 0.24 * pReact : 0;
    }
    for (let i = 0; i < peacockFeathers.length; i += 1) {
      const fan = peacockFeathers[i];
      fan.scale.setScalar(0.92 + Math.sin(timeSec * 1.4 + i) * 0.14 + pReact * 0.28);
      fan.rotation.z = Math.sin(timeSec * (pReact > 0 ? 6.5 : 0.9)) * (0.06 + pReact * 0.12);
    }
    for (let i = 0; i < flamingoEntries.length; i += 1) {
      const fe = flamingoEntries[i];
      const fReact = timeSec < fe.reactUntil ? (fe.reactUntil - timeSec) / 1.5 : 0;
      fe.headPivot.rotation.x = Math.sin(timeSec * (fReact > 0 ? 5.0 : 1.2) + i * 2.1) * (0.32 + fReact * 0.2) + 0.18;
      fe.root.position.y = fe.baseY + (fReact > 0 ? Math.abs(Math.sin(timeSec * 10.5)) * 0.2 * fReact : 0);
    }

    // 8. Fireflies + shared stage registries (clouds, sunbeams, birds, butterflies, palms, falling leaves)
    for (let i = 0; i < fireflies.length; i += 1) {
      const f = fireflies[i];
      f.mesh.position.set(
        f.baseX + Math.sin(timeSec * f.speed * 0.6 + f.phase) * 0.55,
        f.baseY + Math.sin(timeSec * f.speed + f.phase) * 0.26,
        f.baseZ + Math.cos(timeSec * f.speed * 0.5 + f.phase) * 0.45
      );
    }

    tickAnimatedRegistries(localReg, timeSec);
  };

  update(1.2);

  const dispose = (): void => {
    for (let i = 0; i < wildlifeList.length; i += 1) {
      wildlifeList[i].rig.dispose();
    }
  };

  return { update, interactAtWorldPoint, dispose };
}
