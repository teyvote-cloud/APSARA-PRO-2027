import * as THREE from "three";
import {
  buildButterfly,
  buildFallingLeafField,
  buildFloatingCloud,
  buildLushBush,
  buildMountainRange,
  buildMountainSunbeamShaft,
  buildSoaringBird,
  createFlowingWaterTexture,
  createGrassGroundTexture,
} from "./buildStory3DKhmerProps";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import {
  buildPixarDeerRig,
  buildPixarElephantRig,
  buildPixarMuntjacRig,
  buildPixarWildlifeRigById,
  type PixarWildlifeRig,
} from "./buildPixarWildlifeRigs";
import {
  applyWalkGaitToWildlifePose,
  computeWildlifePoseAtTime,
  type Story3DWildlifeCharacterId,
} from "../utils/story3dWildlife";

export interface AncientTempleRiverStageController {
  update: (timeSec: number) => void;
  dispose: () => void;
}

interface SwayNode {
  pivot: THREE.Object3D;
  baseRotZ: number;
  baseRotX: number;
  speed: number;
  amp: number;
  phase: number;
}

interface JumpingFish {
  root: THREE.Group;
  tailPivot: THREE.Group;
  leftFin: THREE.Object3D;
  rightFin: THREE.Object3D;
  originX: number;
  originZ: number;
  leapDirX: number;
  leapDirZ: number;
  leapDist: number;
  arcHeight: number;
  cycleSec: number;
  airFrac: number;
  phaseOffset: number;
  splashRingA: THREE.Mesh;
  splashRingB: THREE.Mesh;
  splashMatA: THREE.MeshBasicMaterial;
  splashMatB: THREE.MeshBasicMaterial;
  droplets: THREE.Mesh[];
  dropletMat: THREE.MeshBasicMaterial;
}

interface DrinkingAnimalActor {
  characterId: Story3DWildlifeCharacterId;
  rig: PixarWildlifeRig;
  baseScale: number;
  restX: number;
  restZ: number;
  drinkX: number;
  drinkZ: number;
  cycleSec: number;
  phaseOffset: number;
  rippleRingA: THREE.Mesh;
  rippleRingB: THREE.Mesh;
  rippleMatA: THREE.MeshBasicMaterial;
  rippleMatB: THREE.MeshBasicMaterial;
  drinkSplashDrops: THREE.Mesh[];
  drinkDropMat: THREE.MeshBasicMaterial;
  worldContact: THREE.Vector3;
}

interface MistPuff {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  speed: number;
  phase: number;
  driftX: number;
}

interface IncenseWisp {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  baseX: number;
  baseZ: number;
  phase: number;
  speed: number;
}

interface FoamRibbon {
  mesh: THREE.Mesh;
  startX: number;
  spanX: number;
  speed: number;
  baseZ: number;
  phase: number;
}

function createAncientSandstoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#8a7d67";
    ctx.fillRect(0, 0, 512, 512);

    const rows = 12;
    const rowH = 512 / rows;
    for (let r = 0; r < rows; r += 1) {
      const y = r * rowH;
      const cols = 4 + (r % 2);
      const colW = 512 / cols;
      const offset = (r % 2) * (colW * 0.45);
      for (let c = -1; c <= cols; c += 1) {
        const x = c * colW + offset;
        const shade = ((r * 37 + c * 53) & 31) - 15;
        const cr = Math.min(220, Math.max(85, 138 + shade));
        const cg = Math.min(205, Math.max(78, 124 + shade));
        const cb = Math.min(180, Math.max(60, 100 + shade));
        ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
        ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

        // Subtle mossy weathering on lower edges and pockets
        if ((r * 19 + c * 11) % 3 === 0) {
          ctx.fillStyle = "rgba(74, 104, 58, 0.34)";
          ctx.fillRect(x + 3, y + rowH - 12, colW - 6, 10);
        }
        // Subtle carved sandstone line relief
        if (r % 3 === 0) {
          ctx.fillStyle = "rgba(58, 48, 36, 0.25)";
          ctx.fillRect(x + 6, y + rowH * 0.5 - 1, colW - 12, 2);
        }
      }
      ctx.fillStyle = "rgba(42, 34, 24, 0.48)";
      ctx.fillRect(0, y, 512, 2.5);
    }

    // Fine grain speckle
    for (let i = 0; i < 650; i += 1) {
      const gx = (i * 97) % 512;
      const gy = (i * 151) % 512;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,245,220,0.06)" : "rgba(30,24,16,0.09)";
      ctx.fillRect(gx, gy, 3, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createAncientBarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4d3828";
    ctx.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 28; i += 1) {
      const x = (i * 17) % 256;
      const w = 6 + (i % 5) * 4;
      ctx.fillStyle = i % 3 === 0 ? "rgba(32, 22, 14, 0.45)" : "rgba(96, 72, 48, 0.35)";
      ctx.fillRect(x, 0, w, 512);
    }
    // Moss streaks climbing trunk
    for (let i = 0; i < 18; i += 1) {
      const mx = (i * 41) % 256;
      const my = (i * 73) % 460;
      ctx.fillStyle = "rgba(68, 108, 52, 0.38)";
      ctx.fillRect(mx, my, 12 + (i % 8), 38 + (i % 34));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createCarvedFlagstoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#7a705b";
    ctx.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 6; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        const x = c * 85;
        const y = r * 85;
        const v = ((r * 23 + c * 41) & 15) - 7;
        ctx.fillStyle = `rgb(${128 + v},${118 + v},${96 + v})`;
        ctx.fillRect(x + 3, y + 3, 79, 79);
        if ((r + c) % 4 === 0) {
          ctx.fillStyle = "rgba(72, 110, 58, 0.25)";
          ctx.fillRect(x + 4, y + 4, 24, 18);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

/**
 * Full-screen living 3D stage background:
 * Ancient mossy sandstone Khmer temple, giant buttress-root banyan trees,
 * cliffside cascade waterfall, crystal-clear flowing river, jumping golden carp/koi,
 * soaring birds, drifting incense & golden sunbeams, and real articulated large animals
 * (elephants, elephant family, stag deer, muntjac deer) walking down to drink water!
 */
export function buildAncientTempleRiverStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): AncientTempleRiverStageController {
  const { trackGeo, trackMat, trackTex, reg } = helpers;
  const ownGeos: THREE.BufferGeometry[] = [];
  const ownMats: THREE.Material[] = [];
  const ownTexs: THREE.Texture[] = [];
  const localDisposables: Array<() => void> = [];

  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownGeos.push(g);
    return trackGeo(g);
  };
  const regMat = <T extends THREE.Material>(m: T): T => {
    ownMats.push(m);
    return trackMat(m);
  };
  const regTex = <T extends THREE.Texture>(t: T): T => {
    ownTexs.push(t);
    if (trackTex) trackTex(t);
    return t;
  };

  const swayNodes: SwayNode[] = [];
  const jumpingFishList: JumpingFish[] = [];
  const drinkingAnimals: DrinkingAnimalActor[] = [];
  const mistPuffs: MistPuff[] = [];
  const incenseWisps: IncenseWisp[] = [];
  const foamRibbons: FoamRibbon[] = [];
  const floatingLotuses: THREE.Group[] = [];
  const pollenMotes: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
  }> = [];

  // Shared high-craft textures & PBR materials
  const grassTex = regTex(createGrassGroundTexture("#3d6e35", "#659c4d"));
  grassTex.repeat.set(6, 4);
  const sandstoneTex = regTex(createAncientSandstoneTexture());
  const barkTex = regTex(createAncientBarkTexture());
  const flagstoneTex = regTex(createCarvedFlagstoneTexture());
  const riverWaterTex = regTex(createFlowingWaterTexture("#0a5d73", "#1490a3", "#d6f7ff"));
  riverWaterTex.repeat.set(4, 2);
  const waterfallTex = regTex(createFlowingWaterTexture("#1b89a2", "#49c4d4", "#f2fdff"));
  waterfallTex.repeat.set(1, 3);
  const propHelpers = { trackGeo, trackMat, reg };

  const matGrass = regMat(
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.92,
      metalness: 0.0,
    })
  );
  const matMossyBank = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x4c7c3e,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  const matSandyShore = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xc8a974,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const matSandstone = regMat(
    new THREE.MeshStandardMaterial({
      map: sandstoneTex,
      roughness: 0.86,
      metalness: 0.04,
    })
  );
  const matSandstoneDark = regMat(
    new THREE.MeshStandardMaterial({
      map: sandstoneTex,
      color: 0x6f6554,
      roughness: 0.9,
      metalness: 0.04,
    })
  );
  const matMossStone = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x526b46,
      roughness: 0.95,
      metalness: 0.0,
    })
  );
  const matFlagstone = regMat(
    new THREE.MeshStandardMaterial({
      map: flagstoneTex,
      roughness: 0.86,
      metalness: 0.04,
    })
  );
  const matBark = regMat(
    new THREE.MeshStandardMaterial({
      map: barkTex,
      roughness: 0.95,
      metalness: 0.0,
    })
  );
  const matFoliageDeep = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e5c2c,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const matFoliageMid = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f7d3a,
      roughness: 0.84,
      metalness: 0.0,
    })
  );
  const matFoliageBright = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x56a64c,
      roughness: 0.8,
      metalness: 0.0,
    })
  );
  const matVine = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x3f6e34,
      roughness: 0.9,
      metalness: 0.0,
    })
  );
  const matRock = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x666a63,
      roughness: 0.92,
      metalness: 0.04,
    })
  );
  const matReed = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b8738,
      roughness: 0.82,
      metalness: 0.0,
    })
  );
  const matLotusPad = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x2e7d47,
      roughness: 0.65,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const matLotusPetal = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xf48fb1,
      emissive: 0x3d1424,
      emissiveIntensity: 0.2,
      roughness: 0.55,
      side: THREE.DoubleSide,
    })
  );
  const matLotusCore = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.5,
    })
  );
  const matRiverBed = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e4a52,
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  const matRiverWater = regMat(
    new THREE.MeshStandardMaterial({
      map: riverWaterTex,
      color: 0x58cde0,
      transparent: true,
      opacity: 0.84,
      roughness: 0.16,
      metalness: 0.28,
    })
  );
  const matWaterfall = regMat(
    new THREE.MeshStandardMaterial({
      map: waterfallTex,
      color: 0xdffbff,
      transparent: true,
      opacity: 0.86,
      roughness: 0.18,
      metalness: 0.1,
      side: THREE.DoubleSide,
    })
  );
  const matSanctuaryGlow = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffc86b,
      emissive: 0xff9f2e,
      emissiveIntensity: 1.6,
      roughness: 0.35,
    })
  );
  const matGoldTrim = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9a84e,
      roughness: 0.36,
      metalness: 0.72,
    })
  );
  const matSunbeam = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xffe9a8,
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const matFoam = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xe6fbff,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
  const matMist = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xeaf8fb,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  const matPollen = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xffe596,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  // Shared primitive geometries
  const boxGeo = regGeo(new THREE.BoxGeometry(1, 1, 1));
  const cylGeo = regGeo(new THREE.CylinderGeometry(1, 1, 1, 12));
  const coneGeo = regGeo(new THREE.ConeGeometry(1, 1, 10));
  const sphereGeo = regGeo(new THREE.SphereGeometry(1, 14, 10));
  const dodecGeo = regGeo(new THREE.DodecahedronGeometry(1, 1));
  const ringGeo = regGeo(new THREE.RingGeometry(0.76, 1.0, 28));
  ringGeo.rotateX(-Math.PI / 2);

  // ---------------------------------------------------------------------------
  // 1. TERRAIN, RIVERBED & FLOWING CRYSTAL RIVER
  // ---------------------------------------------------------------------------
  // Distant sunlit mountain backdrop framing the ancient temple valley
  buildMountainRange(group, propHelpers, {
    z: -23.5,
    farColor: 0x3b636b,
    nearColor: 0x295246,
    canopyColor: 0x1e5c2c,
    withAnimatedMist: true,
  });

  // Floating sunlit clouds
  const cloudSpots: Array<[number, number, number, number]> = [
    [-11, 11.2, -20.5, 1.35],
    [0.5, 12.1, -21.2, 1.6],
    [11.5, 10.6, -19.8, 1.2],
  ];
  for (let ci = 0; ci < cloudSpots.length; ci += 1) {
    const [cx, cy, cz, sc] = cloudSpots[ci];
    buildFloatingCloud(group, propHelpers, {
      baseX: cx,
      y: cy,
      z: cz,
      scale: sc,
      color: 0xfff6e5,
      speed: 0.14 + sc * 0.04,
      span: 1.6,
      phase: ci * 1.4,
    });
  }

  // Sunlit foreground grassy bank (y = 0, clean open area for actors & props!)
  const frontBank = new THREE.Mesh(boxGeo, matGrass);
  frontBank.scale.set(34, 0.8, 9.6);
  frontBank.position.set(0, -0.4, 3.6);
  frontBank.receiveShadow = true;
  group.add(frontBank);

  // Soft sandy shoreline edge sloping down into the river (z = -1.2..-1.7)
  const frontShore = new THREE.Mesh(boxGeo, matSandyShore);
  frontShore.scale.set(34, 0.55, 1.45);
  frontShore.position.set(0, -0.34, -1.28);
  frontShore.rotation.x = -0.18;
  frontShore.receiveShadow = true;
  group.add(frontShore);

  // Carved ancient sandstone pathway leading from foreground toward the river overlook
  const flagPath = new THREE.Mesh(boxGeo, matFlagstone);
  flagPath.scale.set(4.6, 0.06, 6.2);
  flagPath.position.set(0, 0.005, 1.85);
  flagPath.receiveShadow = true;
  group.add(flagPath);

  // Deep riverbed under the flowing river
  const riverBed = new THREE.Mesh(boxGeo, matRiverBed);
  riverBed.scale.set(38, 0.4, 5.8);
  riverBed.position.set(0, -0.58, -3.5);
  riverBed.receiveShadow = true;
  group.add(riverBed);

  // Flowing turquoise-emerald river surface (z ∈ [-5.45, -1.25], y = -0.14)
  const riverPlaneGeo = regGeo(new THREE.PlaneGeometry(38, 4.45, 24, 6));
  riverPlaneGeo.rotateX(-Math.PI / 2);
  const riverWater = new THREE.Mesh(riverPlaneGeo, matRiverWater);
  riverWater.position.set(0, -0.14, -3.35);
  riverWater.receiveShadow = true;
  group.add(riverWater);

  // Animated white current foam ribbons gliding downstream (left -> right)
  for (let i = 0; i < 14; i += 1) {
    const rw = 1.1 + (i % 4) * 0.45;
    const ribbon = new THREE.Mesh(boxGeo, matFoam);
    ribbon.scale.set(rw, 0.014, 0.09 + (i % 3) * 0.035);
    const bz = -4.9 + ((i * 0.63) % 3.15);
    ribbon.position.set(-14 + i * 2.1, -0.128, bz);
    group.add(ribbon);
    foamRibbons.push({
      mesh: ribbon,
      startX: -16,
      spanX: 32,
      speed: 1.55 + (i % 3) * 0.45,
      baseZ: bz,
      phase: i * 1.3,
    });
  }

  // Far riverbank behind the river (supports the giant ancient temple & drinking animal edge!)
  const farShore = new THREE.Mesh(boxGeo, matSandyShore);
  farShore.scale.set(36, 0.62, 1.55);
  farShore.position.set(0, -0.32, -5.52);
  farShore.rotation.x = 0.16;
  farShore.receiveShadow = true;
  group.add(farShore);

  const farBank = new THREE.Mesh(boxGeo, matMossyBank);
  farBank.scale.set(42, 1.2, 15.0);
  farBank.position.set(0, -0.58, -13.1);
  farBank.receiveShadow = true;
  group.add(farBank);

  // Slightly raised ancient temple plateau
  const templeHill = new THREE.Mesh(boxGeo, matMossyBank);
  templeHill.scale.set(16.0, 0.65, 8.2);
  templeHill.position.set(0, 0.25, -10.8);
  templeHill.receiveShadow = true;
  group.add(templeHill);

  // ---------------------------------------------------------------------------
  // 2. CLIFFSIDE CASCADE WATERFALL (LEFT RIVERBANK, FEEDING THE FLOWING RIVER)
  // ---------------------------------------------------------------------------
  const cliffGroup = new THREE.Group();
  cliffGroup.position.set(-9.6, 0, -4.1);
  const cliffBlocks: Array<[number, number, number, number, number, number]> = [
    [0, 1.6, -1.6, 4.2, 3.6, 3.2],
    [-2.4, 2.2, -1.2, 3.0, 4.8, 3.4],
    [2.1, 1.1, -1.8, 2.4, 2.4, 2.4],
    [-1.4, 0.35, 0.8, 2.0, 0.9, 1.6],
    [1.8, 0.3, 0.5, 1.6, 0.8, 1.3],
  ];
  for (const [bx, by, bz, sx, sy, sz] of cliffBlocks) {
    const r = new THREE.Mesh(dodecGeo, matRock);
    r.position.set(bx, by, bz);
    r.scale.set(sx * 0.58, sy * 0.56, sz * 0.56);
    r.castShadow = true;
    r.receiveShadow = true;
    cliffGroup.add(r);
  }
  const mossCap = new THREE.Mesh(dodecGeo, matMossStone);
  mossCap.position.set(-0.2, 3.35, -1.3);
  mossCap.scale.set(2.5, 0.65, 1.85);
  cliffGroup.add(mossCap);

  // Cascading animated waterfall sheet pouring into the river
  const wfSheet = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(2.35, 3.65)),
    matWaterfall
  );
  wfSheet.position.set(0.35, 1.65, -0.05);
  wfSheet.rotation.x = -0.22;
  wfSheet.rotation.y = 0.28;
  cliffGroup.add(wfSheet);

  const wfSheetBack = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(1.75, 3.55)),
    matWaterfall
  );
  wfSheetBack.position.set(-0.35, 1.55, 0.12);
  wfSheetBack.rotation.x = -0.28;
  wfSheetBack.rotation.y = 0.42;
  cliffGroup.add(wfSheetBack);

  // Rising mist puffs at base of waterfall
  for (let i = 0; i < 6; i += 1) {
    const puff = new THREE.Mesh(sphereGeo, matMist);
    const px = 0.1 + (i - 2.5) * 0.48;
    const py = 0.05 + (i % 3) * 0.24;
    const pz = 0.85 + (i % 2) * 0.35;
    puff.position.set(px, py, pz);
    puff.scale.setScalar(0.55 + (i % 3) * 0.22);
    cliffGroup.add(puff);
    mistPuffs.push({
      mesh: puff,
      baseX: px,
      baseY: py,
      baseZ: pz,
      speed: 0.72 + (i % 3) * 0.22,
      phase: i * 1.15,
      driftX: 0.32,
    });
  }
  group.add(cliffGroup);

  // ---------------------------------------------------------------------------
  // 3. ANCIENT KHMER SANDSTONE TEMPLE (HERO CENTERPIECE AT z = -10.5)
  // ---------------------------------------------------------------------------
  const templeGroup = new THREE.Group();
  templeGroup.position.set(0, 0.56, -10.5);

  // Three-tiered carved base terrace
  const tierSizes: Array<[number, number, number, number]> = [
    [11.8, 0.55, 6.2, 0.275],
    [9.4, 0.52, 4.8, 0.8],
    [7.2, 0.45, 3.6, 1.28],
  ];
  for (const [w, h, d, cy] of tierSizes) {
    const tier = new THREE.Mesh(boxGeo, matSandstone);
    tier.scale.set(w, h, d);
    tier.position.y = cy;
    tier.castShadow = true;
    tier.receiveShadow = true;
    templeGroup.add(tier);

    // Dark cornice molding
    const cornice = new THREE.Mesh(boxGeo, matSandstoneDark);
    cornice.scale.set(w + 0.18, 0.11, d + 0.18);
    cornice.position.y = cy + h * 0.48;
    templeGroup.add(cornice);
  }

  // Grand stone front staircase descending toward the river
  for (let s = 0; s < 6; s += 1) {
    const step = new THREE.Mesh(boxGeo, matSandstoneDark);
    step.scale.set(2.35, 0.24, 0.48);
    step.position.set(0, 0.12 + s * 0.22, 3.15 - s * 0.36);
    step.castShadow = true;
    step.receiveShadow = true;
    templeGroup.add(step);
  }
  // Guardian Naga balustrades flanking the stairs
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(boxGeo, matSandstone);
    rail.scale.set(0.32, 0.38, 2.55);
    rail.position.set(side * 1.32, 0.72, 2.35);
    rail.rotation.x = 0.46;
    rail.castShadow = true;
    templeGroup.add(rail);

    const nagaHood = new THREE.Mesh(sphereGeo, matSandstone);
    nagaHood.scale.set(0.34, 0.56, 0.22);
    nagaHood.position.set(side * 1.32, 0.62, 3.55);
    nagaHood.castShadow = true;
    templeGroup.add(nagaHood);

    const nagaCrest = new THREE.Mesh(coneGeo, matGoldTrim);
    nagaCrest.scale.set(0.14, 0.3, 0.14);
    nagaCrest.position.set(side * 1.32, 1.18, 3.55);
    templeGroup.add(nagaCrest);
  }

  // Helper: authentic Angkorian lotus-bud prang tower
  const buildPrangTower = (
    parent: THREE.Group,
    tx: number,
    tz: number,
    scale: number,
    isMain: boolean
  ): void => {
    const t = new THREE.Group();
    t.position.set(tx, 1.5, tz);
    t.scale.setScalar(scale);

    // Lower shrine body
    const body = new THREE.Mesh(boxGeo, matSandstone);
    body.scale.set(2.35, 2.2, 2.35);
    body.position.y = 1.1;
    body.castShadow = true;
    body.receiveShadow = true;
    t.add(body);

    // Corner pilasters
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const pil = new THREE.Mesh(boxGeo, matSandstoneDark);
        pil.scale.set(0.38, 2.26, 0.38);
        pil.position.set(sx * 1.06, 1.1, sz * 1.06);
        t.add(pil);
      }
    }

    // Carved false pediment & glowing sanctuary doorway facing +Z
    const archFrame = new THREE.Mesh(boxGeo, matSandstoneDark);
    archFrame.scale.set(1.22, 1.62, 0.36);
    archFrame.position.set(0, 0.85, 1.18);
    t.add(archFrame);

    const pediment = new THREE.Mesh(coneGeo, matSandstone);
    pediment.scale.set(0.95, 0.72, 0.32);
    pediment.position.set(0, 1.98, 1.2);
    t.add(pediment);

    if (isMain) {
      const doorGlow = new THREE.Mesh(boxGeo, matSanctuaryGlow);
      doorGlow.scale.set(0.68, 1.25, 0.14);
      doorGlow.position.set(0, 0.65, 1.32);
      t.add(doorGlow);

      // Rising warm incense wisps from the sanctuary doorway
      for (let w = 0; w < 3; w += 1) {
        const wMat = regMat(
          new THREE.MeshBasicMaterial({
            color: 0xffe8c2,
            transparent: true,
            opacity: 0.32,
            depthWrite: false,
          })
        );
        const wisp = new THREE.Mesh(sphereGeo, wMat);
        const wx = (w - 1) * 0.28;
        const wz = 1.65 + (w % 2) * 0.18;
        wisp.position.set(wx, 0.9, wz);
        wisp.scale.set(0.18, 0.24, 0.18);
        t.add(wisp);
        incenseWisps.push({
          mesh: wisp,
          mat: wMat,
          baseX: wx,
          baseZ: wz,
          phase: w * 1.9,
          speed: 0.55 + w * 0.12,
        });
      }
    } else {
      const doorRecess = new THREE.Mesh(boxGeo, matSandstoneDark);
      doorRecess.scale.set(0.56, 1.1, 0.16);
      doorRecess.position.set(0, 0.6, 1.28);
      t.add(doorRecess);
    }

    // Tiered lotus-bud Angkorian spire
    const tiers = [
      { w: 2.05, h: 0.65, y: 2.52 },
      { w: 1.65, h: 0.62, y: 3.12 },
      { w: 1.26, h: 0.58, y: 3.68 },
      { w: 0.88, h: 0.54, y: 4.18 },
      { w: 0.56, h: 0.48, y: 4.62 },
    ];
    for (let i = 0; i < tiers.length; i += 1) {
      const tr = tiers[i];
      const seg = new THREE.Mesh(boxGeo, i % 2 === 0 ? matSandstone : matSandstoneDark);
      seg.scale.set(tr.w, tr.h, tr.w);
      seg.position.y = tr.y;
      seg.castShadow = true;
      t.add(seg);

      // Corner lotus antefixes
      const cOff = tr.w * 0.49;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const bud = new THREE.Mesh(coneGeo, matMossStone);
          bud.scale.set(0.16 * (1 - i * 0.1), 0.34 * (1 - i * 0.08), 0.16 * (1 - i * 0.1));
          bud.position.set(sx * cOff, tr.y + tr.h * 0.42, sz * cOff);
          t.add(bud);
        }
      }
    }

    // Crown lotus finial
    const finial = new THREE.Mesh(coneGeo, matGoldTrim);
    finial.scale.set(0.24, 0.82, 0.24);
    finial.position.y = 5.22;
    finial.castShadow = true;
    t.add(finial);

    parent.add(t);
  };

  buildPrangTower(templeGroup, 0, -0.3, 1.18, true);
  buildPrangTower(templeGroup, -3.4, -0.45, 0.84, false);
  buildPrangTower(templeGroup, 3.4, -0.45, 0.84, false);

  // Mossy ancient gallery columns & fallen carved stone ruins flanking the temple
  for (const side of [-1, 1]) {
    for (let c = 0; c < 3; c += 1) {
      const col = new THREE.Mesh(boxGeo, matSandstone);
      const h = 1.65 - (c === 2 ? 0.45 : 0);
      col.scale.set(0.42, h, 0.42);
      col.position.set(side * (4.9 + c * 1.15), 0.55 + h * 0.5, 1.35 + (c % 2) * 0.4);
      col.castShadow = true;
      templeGroup.add(col);
    }
    const fallenBlock = new THREE.Mesh(boxGeo, matMossStone);
    fallenBlock.scale.set(1.05, 0.52, 0.65);
    fallenBlock.position.set(side * 5.6, 0.3, 2.75);
    fallenBlock.rotation.set(0.12, side * 0.45, side * 0.14);
    templeGroup.add(fallenBlock);
  }

  // Organic Ta Prohm-style ancient tree roots cascading over left temple wing
  for (let r = 0; r < 5; r += 1) {
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.1 + r * 0.22, 3.4, -0.2),
      new THREE.Vector3(-4.3 + r * 0.26, 2.2, 0.95),
      new THREE.Vector3(-4.0 + r * 0.3, 1.2, 1.65),
      new THREE.Vector3(-4.15 + r * 0.34, 0.15, 2.45),
    ]);
    const rootGeo = regGeo(new THREE.TubeGeometry(rootCurve, 12, 0.11 - (r % 2) * 0.02, 7, false));
    const rootMesh = new THREE.Mesh(rootGeo, matBark);
    rootMesh.castShadow = true;
    templeGroup.add(rootMesh);
  }

  group.add(templeGroup);

  // ---------------------------------------------------------------------------
  // 4. GIANT ANCIENT BANYAN / KAPOK TREES (SWAYING CANOPIES & HANGING VINES)
  // ---------------------------------------------------------------------------
  const buildGiantAncientTree = (
    x: number,
    y: number,
    z: number,
    scale: number,
    phase: number
  ): void => {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);
    tree.scale.setScalar(scale);

    // Flared buttress roots gripping mossy soil
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2 + phase * 0.3;
      const root = new THREE.Mesh(coneGeo, matBark);
      root.scale.set(0.46, 1.55, 0.28);
      root.position.set(Math.cos(ang) * 0.62, 0.56, Math.sin(ang) * 0.62);
      root.rotation.z = -Math.cos(ang) * 0.62;
      root.rotation.x = Math.sin(ang) * 0.62;
      root.castShadow = true;
      tree.add(root);
    }

    // Thick gnarled trunk
    const trunk = new THREE.Mesh(cylGeo, matBark);
    trunk.scale.set(0.68, 4.4, 0.68);
    trunk.position.y = 2.2;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    // Swaying crown group with spreading limbs, lush layered leaf clusters & hanging aerial vines
    const crownPivot = new THREE.Group();
    crownPivot.position.set(0, 3.8, 0);

    const limbs: Array<[number, number, number, number, number]> = [
      [-1.4, 0.7, 0.2, 0.26, 0.85],
      [1.45, 0.85, -0.15, 0.24, -0.82],
      [0.15, 0.9, -1.25, 0.22, 0.15],
      [-0.4, 1.1, 1.15, 0.22, -0.25],
    ];
    for (const [lx, ly, lz, rad, rz] of limbs) {
      const limb = new THREE.Mesh(cylGeo, matBark);
      limb.scale.set(rad, 2.35, rad);
      limb.position.set(lx * 0.55, ly, lz * 0.55);
      limb.rotation.z = rz;
      limb.rotation.x = lz * 0.35;
      limb.castShadow = true;
      crownPivot.add(limb);
    }

    const clusters: Array<[number, number, number, number, number, number, THREE.Material]> = [
      [0, 1.65, 0, 2.45, 1.35, 2.15, matFoliageDeep],
      [-1.85, 1.15, 0.35, 1.78, 1.08, 1.65, matFoliageMid],
      [1.92, 1.25, -0.2, 1.82, 1.1, 1.68, matFoliageMid],
      [0.2, 1.95, -1.25, 1.72, 1.04, 1.55, matFoliageDeep],
      [-0.6, 2.18, 0.72, 1.48, 0.88, 1.42, matFoliageBright],
      [0.85, 2.25, 0.58, 1.42, 0.86, 1.36, matFoliageBright],
      [-1.25, 1.7, -0.75, 1.35, 0.82, 1.3, matFoliageBright],
    ];
    for (const [cx, cy, cz, sx, sy, sz, mat] of clusters) {
      const puff = new THREE.Mesh(dodecGeo, mat);
      puff.position.set(cx, cy, cz);
      puff.scale.set(sx, sy, sz);
      puff.castShadow = true;
      puff.receiveShadow = true;
      crownPivot.add(puff);
    }

    // Swaying hanging aerial roots / vines
    for (let v = 0; v < 5; v += 1) {
      const vPivot = new THREE.Group();
      const vx = -1.7 + v * 0.85;
      const vz = (v % 2 === 0 ? 0.85 : -0.65);
      vPivot.position.set(vx, 0.55, vz);
      const len = 1.65 + (v % 3) * 0.55;
      const vine = new THREE.Mesh(cylGeo, matVine);
      vine.scale.set(0.045, len, 0.045);
      vine.position.y = -len * 0.5;
      vPivot.add(vine);
      crownPivot.add(vPivot);
      swayNodes.push({
        pivot: vPivot,
        baseRotZ: 0,
        baseRotX: 0,
        speed: 1.15 + v * 0.16,
        amp: 0.09,
        phase: phase + v * 0.9,
      });
    }

    tree.add(crownPivot);
    swayNodes.push({
      pivot: crownPivot,
      baseRotZ: 0,
      baseRotX: 0,
      speed: 0.82,
      amp: 0.032,
      phase,
    });

    group.add(tree);
  };

  buildGiantAncientTree(-7.6, -0.05, -8.8, 1.24, 0.4);
  buildGiantAncientTree(7.8, -0.05, -8.6, 1.3, 1.6);
  buildGiantAncientTree(-10.8, 0, 1.2, 1.12, 2.5);
  buildGiantAncientTree(10.6, 0, 0.8, 1.18, 3.8);
  buildGiantAncientTree(-4.8, 0.15, -14.2, 1.16, 4.9);
  buildGiantAncientTree(5.2, 0.15, -14.0, 1.12, 5.7);

  // Foreground/bank mossy boulders, swaying reeds & lush bushes
  const boulderSpots: Array<[number, number, number, number]> = [
    [-6.2, -0.02, -1.25, 0.62],
    [-5.45, -0.08, -1.55, 0.42],
    [5.8, -0.04, -1.35, 0.58],
    [6.5, -0.08, -1.58, 0.4],
    [-3.2, -0.1, -5.3, 0.52],
    [3.8, -0.08, -5.4, 0.55],
    [8.2, -0.06, -4.8, 0.68],
  ];
  for (const [bx, by, bz, sc] of boulderSpots) {
    const rock = new THREE.Mesh(dodecGeo, matRock);
    rock.position.set(bx, by + sc * 0.28, bz);
    rock.scale.set(sc * 1.15, sc * 0.68, sc * 0.92);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }

  const bushSpots: Array<[number, number, number]> = [
    [-6.4, 0.8, 1.05],
    [-8.1, -1.1, 1.18],
    [6.8, 0.9, 1.12],
    [8.2, -1.2, 1.1],
    [-6.8, -6.5, 1.25],
    [6.9, -6.6, 1.2],
  ];
  for (const [bx, bz, sc] of bushSpots) {
    buildLushBush(group, propHelpers, {
      x: bx,
      z: bz,
      scale: sc,
      foliageMat: matFoliageMid,
      flowerMat: matLotusPetal,
    });
  }

  // Swaying reeds along both edges of the flowing river
  const reedSpots: Array<[number, number]> = [
    [-5.2, -1.42],
    [-4.6, -1.48],
    [4.4, -1.45],
    [5.1, -1.4],
    [-7.1, -5.05],
    [-6.4, -5.18],
    [6.2, -5.12],
    [7.0, -5.02],
  ];
  for (let i = 0; i < reedSpots.length; i += 1) {
    const [rx, rz] = reedSpots[i];
    const clump = new THREE.Group();
    clump.position.set(rx, -0.14, rz);
    for (let s = 0; s < 5; s += 1) {
      const blade = new THREE.Mesh(coneGeo, matReed);
      const h = 0.68 + (s % 3) * 0.22;
      blade.scale.set(0.055, h, 0.055);
      blade.position.set((s - 2) * 0.11, h * 0.45, ((s % 2) - 0.5) * 0.1);
      blade.rotation.z = (s - 2) * 0.08;
      clump.add(blade);
    }
    group.add(clump);
    swayNodes.push({
      pivot: clump,
      baseRotZ: 0,
      baseRotX: 0,
      speed: 1.5 + (i % 3) * 0.22,
      amp: 0.085,
      phase: i * 0.72,
    });
  }

  // Floating blooming pink lotus pads bobbing on the river surface
  const lotusSpots: Array<[number, number, number]> = [
    [-3.6, -2.15, 0.92],
    [2.6, -2.0, 1.0],
    [-1.4, -4.65, 0.85],
    [4.8, -4.45, 0.95],
    [-5.8, -2.75, 0.88],
  ];
  for (const [lx, lz, sc] of lotusSpots) {
    const lg = new THREE.Group();
    lg.position.set(lx, -0.125, lz);
    lg.scale.setScalar(sc);
    const pad = new THREE.Mesh(cylGeo, matLotusPad);
    pad.scale.set(0.42, 0.02, 0.42);
    lg.add(pad);
    for (let p = 0; p < 6; p += 1) {
      const ang = (p / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(sphereGeo, matLotusPetal);
      petal.scale.set(0.09, 0.14, 0.04);
      petal.position.set(Math.cos(ang) * 0.09, 0.08, Math.sin(ang) * 0.09);
      petal.rotation.y = -ang;
      petal.rotation.x = 0.55;
      lg.add(petal);
    }
    const core = new THREE.Mesh(sphereGeo, matLotusCore);
    core.scale.setScalar(0.065);
    core.position.y = 0.09;
    lg.add(core);
    group.add(lg);
    floatingLotuses.push(lg);
  }

  // ---------------------------------------------------------------------------
  // 5. JUMPING FISH (7 LIVELY CARP/KOI WITH SPLASH RINGS & WATER DROPLETS)
  // ---------------------------------------------------------------------------
  const matFishOrange = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xff7b29,
      roughness: 0.25,
      metalness: 0.32,
      emissive: 0x3b1804,
      emissiveIntensity: 0.2,
    })
  );
  const matFishSilver = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbe9f2,
      roughness: 0.2,
      metalness: 0.6,
    })
  );
  const matFishGold = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffcb3c,
      roughness: 0.22,
      metalness: 0.45,
    })
  );
  const fishMats = [matFishOrange, matFishSilver, matFishGold];

  const fishConfigs: Array<{
    x: number;
    z: number;
    dirX: number;
    dirZ: number;
    dist: number;
    h: number;
    cycle: number;
    offset: number;
    scale: number;
  }> = [
    { x: -4.2, z: -2.85, dirX: 1, dirZ: 0.12, dist: 2.1, h: 1.05, cycle: 3.8, offset: 0.0, scale: 1.05 },
    { x: -1.4, z: -3.55, dirX: 1, dirZ: -0.1, dist: 2.2, h: 1.18, cycle: 4.3, offset: 1.2, scale: 1.12 },
    { x: 1.5, z: -2.75, dirX: 0.96, dirZ: 0.24, dist: 1.9, h: 0.96, cycle: 3.6, offset: 2.1, scale: 0.95 },
    { x: 3.4, z: -3.75, dirX: -0.96, dirZ: 0.18, dist: 2.0, h: 1.1, cycle: 4.5, offset: 0.65, scale: 1.0 },
    { x: -0.2, z: -2.4, dirX: 1, dirZ: 0.0, dist: 1.8, h: 0.92, cycle: 4.1, offset: 3.0, scale: 0.9 },
    { x: -5.8, z: -3.7, dirX: 0.98, dirZ: -0.15, dist: 1.85, h: 1.0, cycle: 4.0, offset: 1.85, scale: 0.98 },
    { x: 5.1, z: -3.15, dirX: -1, dirZ: 0.1, dist: 1.95, h: 1.04, cycle: 4.2, offset: 2.75, scale: 0.96 },
  ];

  for (let i = 0; i < fishConfigs.length; i += 1) {
    const cfg = fishConfigs[i];
    const bodyMat = fishMats[i % fishMats.length];
    const fRoot = new THREE.Group();
    fRoot.scale.setScalar(cfg.scale);

    // Sculpted fish body pointing +X
    const fBody = new THREE.Mesh(sphereGeo, bodyMat);
    fBody.scale.set(0.32, 0.13, 0.095);
    fRoot.add(fBody);

    // Dorsal fin
    const dorsal = new THREE.Mesh(coneGeo, bodyMat);
    dorsal.scale.set(0.09, 0.16, 0.025);
    dorsal.position.set(0.0, 0.14, 0);
    dorsal.rotation.z = 0.45;
    fRoot.add(dorsal);

    // Pectoral fins
    const leftFin = new THREE.Mesh(coneGeo, bodyMat);
    leftFin.scale.set(0.07, 0.13, 0.02);
    leftFin.position.set(0.08, -0.04, 0.09);
    leftFin.rotation.x = 0.9;
    fRoot.add(leftFin);

    const rightFin = new THREE.Mesh(coneGeo, bodyMat);
    rightFin.scale.set(0.07, 0.13, 0.02);
    rightFin.position.set(0.08, -0.04, -0.09);
    rightFin.rotation.x = -0.9;
    fRoot.add(rightFin);

    // Articulated tail pivot
    const tailPivot = new THREE.Group();
    tailPivot.position.set(-0.28, 0, 0);
    const tailFin = new THREE.Mesh(coneGeo, bodyMat);
    tailFin.scale.set(0.09, 0.24, 0.025);
    tailFin.rotation.z = -Math.PI / 2;
    tailFin.position.set(-0.08, 0, 0);
    tailPivot.add(tailFin);
    fRoot.add(tailPivot);

    fRoot.visible = false;
    group.add(fRoot);

    // Splash rings at river surface
    const splashMatA = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xe6fbff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const splashMatB = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const splashRingA = new THREE.Mesh(ringGeo, splashMatA);
    splashRingA.position.y = -0.125;
    splashRingA.visible = false;
    group.add(splashRingA);
    const splashRingB = new THREE.Mesh(ringGeo, splashMatB);
    splashRingB.position.y = -0.124;
    splashRingB.visible = false;
    group.add(splashRingB);

    // Airborne sparkling splash droplets
    const dropletMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xeafcff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const droplets: THREE.Mesh[] = [];
    for (let d = 0; d < 5; d += 1) {
      const dm = new THREE.Mesh(sphereGeo, dropletMat);
      dm.scale.setScalar(0.036);
      dm.visible = false;
      group.add(dm);
      droplets.push(dm);
    }

    const dirLen = Math.hypot(cfg.dirX, cfg.dirZ) || 1;
    jumpingFishList.push({
      root: fRoot,
      tailPivot,
      leftFin,
      rightFin,
      originX: cfg.x,
      originZ: cfg.z,
      leapDirX: cfg.dirX / dirLen,
      leapDirZ: cfg.dirZ / dirLen,
      leapDist: cfg.dist,
      arcHeight: cfg.h,
      cycleSec: cfg.cycle,
      airFrac: 0.44,
      phaseOffset: cfg.offset,
      splashRingA,
      splashRingB,
      splashMatA,
      splashMatB,
      droplets,
      dropletMat,
    });
  }

  // ---------------------------------------------------------------------------
  // 6. LARGE ARTICULATED ANIMALS WALKING DOWN TO THE RIVER TO DRINK WATER!
  // ---------------------------------------------------------------------------
  const addDrinkingAnimal = (
    characterId: Story3DWildlifeCharacterId,
    rig: PixarWildlifeRig,
    baseScale: number,
    restX: number,
    restZ: number,
    drinkX: number,
    drinkZ: number,
    cycleSec: number,
    phaseOffset: number
  ): void => {
    rig.root.scale.setScalar(baseScale);
    rig.root.position.set(restX, 0, restZ);
    group.add(rig.root);
    localDisposables.push(() => rig.dispose());

    const rippleMatA = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xe4faff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const rippleMatB = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const rippleRingA = new THREE.Mesh(ringGeo, rippleMatA);
    rippleRingA.position.y = -0.12;
    rippleRingA.visible = false;
    group.add(rippleRingA);
    const rippleRingB = new THREE.Mesh(ringGeo, rippleMatB);
    rippleRingB.position.y = -0.118;
    rippleRingB.visible = false;
    group.add(rippleRingB);

    const drinkDropMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xeafcff,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const drinkSplashDrops: THREE.Mesh[] = [];
    for (let d = 0; d < 4; d += 1) {
      const dm = new THREE.Mesh(sphereGeo, drinkDropMat);
      dm.scale.setScalar(0.035);
      dm.visible = false;
      group.add(dm);
      drinkSplashDrops.push(dm);
    }

    drinkingAnimals.push({
      characterId,
      rig,
      baseScale,
      restX,
      restZ,
      drinkX,
      drinkZ,
      cycleSec,
      phaseOffset,
      rippleRingA,
      rippleRingB,
      rippleMatA,
      rippleMatB,
      drinkSplashDrops,
      drinkDropMat,
      worldContact: new THREE.Vector3(),
    });
  };

  // Hero Giant Asian Elephant (far left-center bank walking straight down to sip river water!)
  addDrinkingAnimal(
    "wildlife_elephant",
    buildPixarElephantRig(4),
    1.18,
    -2.95,
    -7.85,
    -2.85,
    -5.55,
    18.0,
    0.0
  );
  // Grand Stag Deer (right-center bank walking down to drink under the ancient temple!)
  addDrinkingAnimal(
    "wildlife_deer",
    buildPixarDeerRig(4),
    1.08,
    2.65,
    -7.65,
    2.55,
    -5.45,
    15.5,
    5.4
  );
  // Elephant Family (Mother & Baby walking together to drink on the right riverbank!)
  addDrinkingAnimal(
    "wildlife_elephant_family",
    buildPixarWildlifeRigById("wildlife_elephant_family", 4),
    0.92,
    5.45,
    -7.95,
    5.15,
    -5.6,
    20.5,
    9.2
  );
  // Forest Muntjac Deer (left bank near waterfall stones drinking peacefully!)
  addDrinkingAnimal(
    "wildlife_muntjac",
    buildPixarMuntjacRig(4),
    0.98,
    -5.75,
    -7.35,
    -5.35,
    -5.45,
    14.0,
    3.1
  );

  // ---------------------------------------------------------------------------
  // 7. LIVING ATMOSPHERE: SUNBEAMS, SOARING BIRDS, BUTTERFLIES, LEAVES & FIREFLIES
  // ---------------------------------------------------------------------------
  const beamSpots: Array<[number, number, number, number, number]> = [
    [-3.2, 5.2, -9.2, 2.2, 0.24],
    [1.8, 5.8, -9.6, 2.8, -0.18],
    [5.6, 4.9, -7.8, 2.0, -0.26],
  ];
  for (let bi = 0; bi < beamSpots.length; bi += 1) {
    const [bx, by, bz, bw, rotZ] = beamSpots[bi];
    buildMountainSunbeamShaft(group, propHelpers, {
      x: bx,
      y: by,
      z: bz,
      width: bw,
      height: 11.5,
      rotZ,
      color: 0xffe9a8,
      opacity: 0.085,
      phase: bi * 1.1,
    });
  }

  for (let i = 0; i < 4; i += 1) {
    buildSoaringBird(group, propHelpers, {
      radius: 6.2 + i * 1.4,
      y: 7.4 + (i % 2) * 1.4,
      z: -9.8 - i * 0.9,
      speed: 0.34 + i * 0.06,
      phase: i * 1.55,
      color: 0xfefce8,
    });
  }

  for (let i = 0; i < 4; i += 1) {
    buildButterfly(group, propHelpers, {
      x: -4.2 + i * 2.8,
      y: 1.05 + (i % 2) * 0.35,
      z: -0.4 - (i % 2) * 0.75,
      color: i % 2 === 0 ? 0xfbbf24 : 0xf472b6,
      phase: i * 1.7,
    });
  }

  const leavesGroup = new THREE.Group();
  leavesGroup.position.set(0, 0, -4.5);
  buildFallingLeafField(leavesGroup, propHelpers, {
    count: 20,
    spanX: 18,
    spanZ: 12,
    topY: 7.2,
    fallHeight: 6.9,
    colors: [0x65a30d, 0x22c55e, 0xeab308, 0x84cc16],
  });
  group.add(leavesGroup);

  // Subtle sunlit golden pollen / firefly motes hovering near trees & temple
  for (let i = 0; i < 18; i += 1) {
    const m = new THREE.Mesh(sphereGeo, matPollen);
    const bx = -7.8 + ((i * 1.93) % 15.6);
    const by = 0.65 + ((i * 0.77) % 3.6);
    const bz = -9.4 + ((i * 1.31) % 8.4);
    m.scale.setScalar(0.045 + (i % 3) * 0.015);
    m.position.set(bx, by, bz);
    group.add(m);
    pollenMotes.push({
      mesh: m,
      baseX: bx,
      baseY: by,
      baseZ: bz,
      phase: i * 0.85,
      speed: 0.55 + (i % 4) * 0.14,
    });
  }

  // Silence unused matSunbeam lint warning while keeping warm shader slot ready
  void matSunbeam;

  // ---------------------------------------------------------------------------
  // ANIMATION LOOP (Zero allocations per frame!)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    // 1. Flowing crystal river & waterfall cascade UV scrolling
    riverWaterTex.offset.x = -(timeSec * 0.24) % 1;
    riverWaterTex.offset.y = Math.sin(timeSec * 0.45) * 0.04;
    waterfallTex.offset.y = (timeSec * 1.15) % 1;

    // 2. White current foam ribbons gliding downstream
    for (let i = 0; i < foamRibbons.length; i += 1) {
      const fr = foamRibbons[i];
      const travel = ((timeSec * fr.speed + fr.phase * 2.1) % fr.spanX);
      fr.mesh.position.x = fr.startX + travel;
      fr.mesh.position.z = fr.baseZ + Math.sin(timeSec * 1.2 + fr.phase) * 0.08;
    }

    // 3. Waterfall mist puffs billowing softly upward
    for (let i = 0; i < mistPuffs.length; i += 1) {
      const mp = mistPuffs[i];
      const c = (timeSec * mp.speed * 0.42 + mp.phase) % 1;
      mp.mesh.position.set(
        mp.baseX + c * mp.driftX + Math.sin(timeSec * 1.4 + mp.phase) * 0.12,
        mp.baseY + c * 0.65,
        mp.baseZ + Math.cos(timeSec * 1.1 + mp.phase) * 0.1
      );
      mp.mesh.scale.setScalar(0.45 + c * 0.62);
    }

    // 4. Temple sanctuary incense wisps drifting upward
    for (let i = 0; i < incenseWisps.length; i += 1) {
      const iw = incenseWisps[i];
      const c = (timeSec * iw.speed * 0.45 + iw.phase) % 1;
      iw.mesh.position.set(
        iw.baseX + Math.sin(timeSec * 1.8 + iw.phase) * 0.14,
        0.7 + c * 1.65,
        iw.baseZ + Math.cos(timeSec * 1.4 + iw.phase) * 0.08
      );
      iw.mesh.scale.setScalar(0.14 + c * 0.28);
      iw.mat.opacity = (1 - c) * 0.34;
    }

    // 5. Swaying giant tree canopies, hanging aerial vines & river reeds
    for (let i = 0; i < swayNodes.length; i += 1) {
      const sn = swayNodes[i];
      sn.pivot.rotation.z = sn.baseRotZ + Math.sin(timeSec * sn.speed + sn.phase) * sn.amp;
      sn.pivot.rotation.x = sn.baseRotX + Math.cos(timeSec * (sn.speed * 0.78) + sn.phase) * (sn.amp * 0.48);
    }

    // 6. Floating lotus blossoms gently bobbing on the river
    for (let i = 0; i < floatingLotuses.length; i += 1) {
      const lf = floatingLotuses[i];
      lf.position.y = -0.125 + Math.sin(timeSec * 1.7 + i * 1.1) * 0.018;
      lf.rotation.y = Math.sin(timeSec * 0.55 + i) * 0.09;
    }

    // 7. Sunlit golden pollen / firefly motes
    for (let i = 0; i < pollenMotes.length; i += 1) {
      const pm = pollenMotes[i];
      pm.mesh.position.x = pm.baseX + Math.cos(timeSec * pm.speed * 0.7 + pm.phase) * 0.28;
      pm.mesh.position.y = pm.baseY + Math.sin(timeSec * pm.speed + pm.phase) * 0.3;
      pm.mesh.position.z = pm.baseZ + Math.sin(timeSec * pm.speed * 0.55 + pm.phase) * 0.2;
    }

    // 8. Jumping fish with parabolic arcs, pitching bodies, wagging tails, splash rings & droplets!
    for (let i = 0; i < jumpingFishList.length; i += 1) {
      const f = jumpingFishList[i];
      const u = ((timeSec + f.phaseOffset) % f.cycleSec) / f.cycleSec;
      const yaw = Math.atan2(-f.leapDirZ, f.leapDirX);
      if (u < f.airFrac) {
        const p = u / f.airFrac; // 0..1 airborne arc
        const dist = p * f.leapDist;
        const arcY = -0.16 + Math.sin(p * Math.PI) * f.arcHeight;
        const fx = f.originX + f.leapDirX * dist;
        const fz = f.originZ + f.leapDirZ * dist;
        f.root.visible = true;
        f.root.position.set(fx, arcY, fz);
        f.root.rotation.set(0, yaw, Math.cos(p * Math.PI) * 0.85);
        f.tailPivot.rotation.y = Math.sin(timeSec * 22 + i) * 0.55;
        f.leftFin.rotation.z = Math.sin(timeSec * 16 + i) * 0.3;
        f.rightFin.rotation.z = -Math.sin(timeSec * 16 + i) * 0.3;

        // Entry/exit splash rings & sparkling droplets
        const isLaunch = p < 0.38;
        const isSplash = p > 0.68;
        if (isLaunch) {
          const sp = p / 0.38;
          f.splashRingA.visible = true;
          f.splashRingA.position.set(f.originX, -0.125, f.originZ);
          f.splashRingA.scale.setScalar(0.18 + sp * 0.72);
          f.splashMatA.opacity = (1 - sp) * 0.7;
          f.splashRingB.visible = false;
          for (let d = 0; d < f.droplets.length; d += 1) {
            const ang = (d / f.droplets.length) * Math.PI * 2 + i;
            const dm = f.droplets[d];
            dm.visible = true;
            dm.position.set(
              f.originX + Math.cos(ang) * sp * 0.42,
              -0.12 + Math.sin(sp * Math.PI) * 0.48,
              f.originZ + Math.sin(ang) * sp * 0.42
            );
          }
          f.dropletMat.opacity = (1 - sp) * 0.85;
        } else if (isSplash) {
          const sp = (p - 0.68) / 0.32;
          const endX = f.originX + f.leapDirX * f.leapDist;
          const endZ = f.originZ + f.leapDirZ * f.leapDist;
          f.splashRingA.visible = true;
          f.splashRingA.position.set(endX, -0.125, endZ);
          f.splashRingA.scale.setScalar(0.2 + sp * 0.85);
          f.splashMatA.opacity = (1 - sp) * 0.8;
          f.splashRingB.visible = true;
          f.splashRingB.position.set(endX, -0.124, endZ);
          f.splashRingB.scale.setScalar(0.1 + sp * 0.55);
          f.splashMatB.opacity = (1 - sp) * 0.65;
          for (let d = 0; d < f.droplets.length; d += 1) {
            const ang = (d / f.droplets.length) * Math.PI * 2 + i + 0.5;
            const dm = f.droplets[d];
            dm.visible = true;
            dm.position.set(
              endX + Math.cos(ang) * sp * 0.48,
              -0.12 + Math.sin(sp * Math.PI) * 0.55,
              endZ + Math.sin(ang) * sp * 0.48
            );
          }
          f.dropletMat.opacity = (1 - sp) * 0.9;
        } else {
          f.splashRingA.visible = false;
          f.splashRingB.visible = false;
          for (let d = 0; d < f.droplets.length; d += 1) f.droplets[d].visible = false;
        }
      } else {
        f.root.visible = false;
        // Fade expanding splash ripple after entry
        const post = (u - f.airFrac) / (1 - f.airFrac);
        if (post < 0.35) {
          const sp = post / 0.35;
          const endX = f.originX + f.leapDirX * f.leapDist;
          const endZ = f.originZ + f.leapDirZ * f.leapDist;
          f.splashRingA.visible = true;
          f.splashRingA.position.set(endX, -0.125, endZ);
          f.splashRingA.scale.setScalar(0.85 + sp * 0.55);
          f.splashMatA.opacity = (1 - sp) * 0.35;
        } else {
          f.splashRingA.visible = false;
        }
        f.splashRingB.visible = false;
        for (let d = 0; d < f.droplets.length; d += 1) f.droplets[d].visible = false;
      }
    }

    // 9. Large animals walking smoothly down to the river to drink water with live concentric ripples!
    for (let i = 0; i < drinkingAnimals.length; i += 1) {
      const da = drinkingAnimals[i];
      const u = ((timeSec + da.phaseOffset) % da.cycleSec) / da.cycleSec;
      const toRiverYaw = Math.atan2(da.drinkX - da.restX, da.drinkZ - da.restZ);
      const toTreesYaw = Math.atan2(da.restX - da.drinkX, da.restZ - da.drinkZ);

      let ax = da.restX;
      let az = da.restZ;
      let ayaw = toRiverYaw;
      let isWalking = false;
      let drinkStrength = 0;
      let traveled = 0;
      const distTotal = Math.hypot(da.drinkX - da.restX, da.drinkZ - da.restZ);

      if (u < 0.28) {
        // Walk from ancient temple bank down to river's edge
        const p = u / 0.28;
        const smooth = p * p * (3 - 2 * p);
        ax = da.restX + (da.drinkX - da.restX) * smooth;
        az = da.restZ + (da.drinkZ - da.restZ) * smooth;
        ayaw = toRiverYaw;
        isWalking = true;
        traveled = smooth * distTotal;
      } else if (u < 0.62) {
        // Dip head / curl trunk down to drink flowing river water!
        ax = da.drinkX;
        az = da.drinkZ;
        ayaw = toRiverYaw;
        const dp = (u - 0.28) / 0.34;
        drinkStrength = Math.sin(dp * Math.PI);
      } else if (u < 0.72) {
        // Turn gently back toward the giant banyan trees
        ax = da.drinkX;
        az = da.drinkZ;
        const tp = (u - 0.62) / 0.1;
        ayaw = toRiverYaw + Math.PI * (tp * tp * (3 - 2 * tp));
        isWalking = true;
      } else if (u < 0.96) {
        // Stroll peacefully back toward the tree-lined temple terrace
        const p = (u - 0.72) / 0.24;
        const smooth = p * p * (3 - 2 * p);
        ax = da.drinkX + (da.restX - da.drinkX) * smooth;
        az = da.drinkZ + (da.restZ - da.drinkZ) * smooth;
        ayaw = toTreesYaw;
        isWalking = true;
        traveled = smooth * distTotal;
      } else {
        // Turn gently back toward the river to repeat cycle
        ax = da.restX;
        az = da.restZ;
        const tp = (u - 0.96) / 0.04;
        ayaw = toTreesYaw + Math.PI * (tp * tp * (3 - 2 * tp));
      }

      // Compute authentic Pixar wildlife pose + walk stride or drinking dip
      const pose = computeWildlifePoseAtTime(
        da.characterId,
        "walk_drink",
        drinkStrength > 0.12 ? 4.8 + drinkStrength * 2.5 : timeSec * 0.45,
        10.0,
        i * 1.15
      );
      if (isWalking) {
        applyWalkGaitToWildlifePose(da.characterId, pose, {
          traveledAccum: traveled * 1.8,
          facingSpeed: 0.78,
          steerAngle: 0,
          turning: false,
          timeSec,
          phaseOffset: i * 0.85,
        });
      }
      // Guarantee visible deep drinking bow/trunk dip whenever drinkStrength is high
      if (drinkStrength > 0.05) {
        pose.drinkIntensity = Math.max(pose.drinkIntensity, drinkStrength);
        pose.neckPitchX = Math.max(pose.neckPitchX, drinkStrength * 0.62);
        pose.trunkSegPitchX[0] = Math.max(pose.trunkSegPitchX[0], drinkStrength * 0.38);
        pose.trunkSegPitchX[1] = Math.max(pose.trunkSegPitchX[1], drinkStrength * 0.32);
        pose.trunkSegPitchX[2] = Math.max(pose.trunkSegPitchX[2], drinkStrength * 0.22);
        pose.trunkSegPitchX[3] = Math.max(pose.trunkSegPitchX[3], drinkStrength * 0.14);
      }

      da.rig.root.position.set(ax, -0.02, az);
      da.rig.root.rotation.set(0, ayaw, 0);
      da.rig.applyPose(pose);

      // Expanding concentric water ripples right at the animal's drinking point!
      if (drinkStrength > 0.22) {
        const contactX = ax + Math.sin(toRiverYaw) * 1.15;
        const contactZ = az + Math.cos(toRiverYaw) * 1.15;
        const pA = (timeSec * 0.95 + i * 0.37) % 1;
        const pB = (timeSec * 0.95 + i * 0.37 + 0.5) % 1;
        da.rippleRingA.visible = true;
        da.rippleRingA.position.set(contactX, -0.118, contactZ);
        da.rippleRingA.scale.setScalar(0.18 + pA * 0.82);
        da.rippleMatA.opacity = (1 - pA) * 0.68 * drinkStrength;

        da.rippleRingB.visible = true;
        da.rippleRingB.position.set(contactX, -0.116, contactZ);
        da.rippleRingB.scale.setScalar(0.18 + pB * 0.82);
        da.rippleMatB.opacity = (1 - pB) * 0.56 * drinkStrength;

        for (let d = 0; d < da.drinkSplashDrops.length; d += 1) {
          const dp = (timeSec * 1.45 + d * 0.27 + i) % 1;
          const ang = (d / da.drinkSplashDrops.length) * Math.PI * 2 + timeSec;
          const dm = da.drinkSplashDrops[d];
          dm.visible = true;
          dm.position.set(
            contactX + Math.cos(ang) * dp * 0.28,
            -0.12 + Math.sin(dp * Math.PI) * 0.24 * drinkStrength,
            contactZ + Math.sin(ang) * dp * 0.28
          );
        }
        da.drinkDropMat.opacity = 0.72 * drinkStrength;
      } else {
        da.rippleRingA.visible = false;
        da.rippleRingB.visible = false;
        for (let d = 0; d < da.drinkSplashDrops.length; d += 1) {
          da.drinkSplashDrops[d].visible = false;
        }
      }
    }
  };

  const dispose = (): void => {
    for (const fn of localDisposables) fn();
    for (const g of ownGeos) g.dispose();
    for (const m of ownMats) m.dispose();
    for (const t of ownTexs) t.dispose();
  };

  return { update, dispose };
}
