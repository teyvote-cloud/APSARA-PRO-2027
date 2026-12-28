import * as THREE from "three";
import {
  buildBananaTree,
  buildButterfly,
  buildFallingLeafField,
  buildFloatingCloud,
  buildKhmerStiltHouse,
  buildLushBush,
  buildMountainRange,
  buildMountainSunbeamShaft,
  buildRicePaddyRows,
  buildSoaringBird,
  buildSugarPalmTree,
  createFlowingWaterTexture,
  createGrassGroundTexture,
  createWoodPlankTexture,
} from "./buildStory3DKhmerProps";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import {
  buildPixarDeerRig,
  buildPixarElephantRig,
  buildPixarMuntjacRig,
  buildPixarRabbitRig,
  type PixarWildlifeRig,
} from "./buildPixarWildlifeRigs";
import {
  computeWildlifePoseAtTime,
  type Story3DWildlifeCharacterId,
} from "../utils/story3dWildlife";

export interface KhmerLakesideStageController {
  update: (timeSec: number) => void;
  dispose: () => void;
}

interface JumpingFish {
  root: THREE.Group;
  tailPivot: THREE.Group;
  leftFin: THREE.Object3D;
  rightFin: THREE.Object3D;
  originX: number;
  originZ: number;
  leapDist: number;
  leapDirX: number;
  leapDirZ: number;
  leapYaw: number;
  peakHeight: number;
  speed: number;
  phase: number;
  activeFrac: number;
  launchRing: THREE.Mesh;
  launchRingMat: THREE.MeshBasicMaterial;
  landRing: THREE.Mesh;
  landRingMat: THREE.MeshBasicMaterial;
  droplets: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    ang: number;
    speed: number;
    height: number;
    isLand: boolean;
  }>;
}

interface InstancedRiceStalk {
  x: number;
  y: number;
  z: number;
  scaleX: number;
  scaleY: number;
  baseRotY: number;
  baseRotZ: number;
  phase: number;
}

interface DrinkingAnimalEntry {
  rig: PixarWildlifeRig;
  characterId: Story3DWildlifeCharacterId;
  seed: number;
  cycleDur: number;
  ringA: THREE.Mesh;
  ringB: THREE.Mesh;
  matA: THREE.MeshBasicMaterial;
  matB: THREE.MeshBasicMaterial;
}

interface LakesideVillager {
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  role: "wave" | "basket" | "chat" | "beckon";
  phase: number;
  baseY: number;
}

interface SwayNode {
  pivot: THREE.Object3D;
  baseRotZ: number;
  baseRotX: number;
  phase: number;
  amp: number;
  speed: number;
}

function createLakeMeadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#558238";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i += 1) {
      const h1 = Math.sin(i * 19.37 + 1.1) * 43758.5453;
      const h2 = Math.sin(i * 47.11 + 2.7) * 24634.6345;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 512;
      const rx = 10 + (i % 6) * 5;
      const ry = 5 + (i % 4) * 3;
      ctx.fillStyle =
        i % 3 === 0 ? "#6ea043" : i % 3 === 1 ? "#3f6a29" : "#7e9647";
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (i % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle sunlit blades
    for (let i = 0; i < 280; i += 1) {
      const h1 = Math.sin(i * 73.1 + 4.3) * 19283.74;
      const h2 = Math.sin(i * 13.7 + 9.1) * 31874.21;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 512;
      ctx.fillStyle = "#a3cb62";
      ctx.globalAlpha = 0.16;
      ctx.fillRect(x, y, 2, 7 + (i % 5));
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.35, 0.35);
  return tex;
}

function createLakeSparkleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i += 1) {
      const x = (i * 53 + 17) % 256;
      const y = (i * 37 + 11) % 256;
      const w = 14 + (i % 4) * 10;
      const grad = ctx.createRadialGradient(x, y, 1, x, y, w * 0.6);
      grad.addColorStop(0, "rgba(255, 250, 210, 0.72)");
      grad.addColorStop(0.5, "rgba(186, 244, 255, 0.28)");
      grad.addColorStop(1, "rgba(186, 244, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(x, y, w * 0.65, 3 + (i % 2) * 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}

function createSoftHaloTexture(
  innerColor: string,
  midColor: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.45, midColor);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5a3c28";
    ctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 42; i += 1) {
      const x = (i * 19 + 5) % 128;
      ctx.fillStyle = i % 2 === 0 ? "#432a1a" : "#704d35";
      ctx.globalAlpha = 0.45;
      ctx.fillRect(x, 0, 3 + (i % 4), 256);
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createSoftDirtPathTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    // Layered soft organic dirt clearing blending seamlessly into meadow grass
    const grad = ctx.createRadialGradient(256, 256, 48, 256, 256, 248);
    grad.addColorStop(0, "rgba(182, 148, 102, 0.88)");
    grad.addColorStop(0.45, "rgba(164, 134, 90, 0.72)");
    grad.addColorStop(0.76, "rgba(130, 122, 74, 0.28)");
    grad.addColorStop(1, "rgba(95, 130, 56, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(256, 256, 248, 0, Math.PI * 2);
    ctx.fill();

    // Subtle organic pebbles & dappled sunlight spots
    for (let i = 0; i < 190; i += 1) {
      const h1 = Math.sin(i * 19.3 + 2.1) * 43758.54;
      const h2 = Math.sin(i * 51.7 + 4.9) * 24634.63;
      const ang = (h1 - Math.floor(h1)) * Math.PI * 2;
      const rad = Math.sqrt(h2 - Math.floor(h2)) * 205;
      const px = 256 + Math.cos(ang) * rad;
      const py = 256 + Math.sin(ang) * rad;
      const fade = Math.max(0, 1 - rad / 215);
      ctx.fillStyle =
        i % 3 === 0 ? "#ccb186" : i % 3 === 1 ? "#8c7048" : "#718b42";
      ctx.globalAlpha = 0.28 * fade;
      ctx.beginPath();
      ctx.ellipse(px, py, 4 + (i % 6) * 2.2, 2.5 + (i % 4) * 1.4, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Full-screen animated traditional Cambodian lakeside village stage featuring:
 * - Khmer wooden stilt houses with cooking smoke, pier, boat & gesturing villagers
 * - Grand spreading banyan / rain trees with swaying aerial roots & sugar palms
 * - Terraced emerald & golden rice paddies bordering an expansive shimmering lake
 * - 16 stylized multi-part fish leaping across the lake with splash rings & droplets
 * - Articulated wildlife (deer, elephant, muntjac, rabbit) walking down to drink water
 */
export function buildKhmerLakesideStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerLakesideStageController {
  const { trackGeo, trackMat, reg } = helpers;
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    if (helpers.trackTex) return helpers.trackTex(t);
    return t;
  };

  const wildlifeRigs: PixarWildlifeRig[] = [];
  const drinkingAnimals: DrinkingAnimalEntry[] = [];
  const jumpingFish: JumpingFish[] = [];
  const swayNodes: SwayNode[] = [];
  const floatingLotuses: THREE.Object3D[] = [];
  const villagers: LakesideVillager[] = [];
  const pollenMotes: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
  }> = [];

  // Pre-allocated scratch objects for zero per-frame GC
  const dummy = new THREE.Object3D();
  const drinkWorldVec = new THREE.Vector3();

  // Shared PBR materials
  const grassTex = trackTex(createLakeMeadowTexture());
  grassTex.anisotropy = 4;
  const bankGrassMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: grassTex,
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.02,
    })
  );
  const mudShoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7a6544,
      roughness: 0.56,
      metalness: 0.06,
    })
  );
  const barkTex = trackTex(createBarkTexture());
  barkTex.anisotropy = 4;
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: barkTex,
      roughness: 0.95,
      metalness: 0.02,
    })
  );
  const woodWallTex = trackTex(createWoodPlankTexture("#754827", "#3f2411"));
  woodWallTex.repeat.set(2, 1);
  const woodDeckTex = trackTex(createWoodPlankTexture("#875933", "#492c17"));
  woodDeckTex.repeat.set(2, 2);
  const houseWallMat = trackMat(
    new THREE.MeshStandardMaterial({ map: woodWallTex, roughness: 0.88 })
  );
  const houseWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ map: woodDeckTex, roughness: 0.84 })
  );
  const warmGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd584,
      emissive: 0xff9f3b,
      emissiveIntensity: 0.92,
      roughness: 0.3,
    })
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.36,
      metalness: 0.58,
    })
  );
  const palmTrunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b5138, roughness: 0.92 })
  );
  const palmFrondMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b8a2f,
      roughness: 0.72,
      side: THREE.DoubleSide,
    })
  );
  const palmFruitMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2e211c, roughness: 0.65 })
  );
  const bananaStemMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4f7d32, roughness: 0.85 })
  );
  const bananaLeafMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5ab035,
      roughness: 0.66,
      side: THREE.DoubleSide,
    })
  );
  const bushMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.78 })
  );
  const flowerYellowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 })
  );
  const flowerPinkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 })
  );
  const riceGreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x52a82e,
      roughness: 0.68,
      side: THREE.DoubleSide,
    })
  );
  const riceGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdca529,
      roughness: 0.64,
      side: THREE.DoubleSide,
    })
  );

  // ---------------------------------------------------------------------------
  // 1. HORIZON GROUND, EXPANSIVE SHIMMERING LAKE & SCULPTED SHORELINES
  // ---------------------------------------------------------------------------
  const farGroundBase = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(60, 48)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x486e30,
        roughness: 0.96,
      })
    )
  );
  farGroundBase.rotation.x = -Math.PI / 2;
  farGroundBase.position.set(0, -0.22, -6);
  group.add(farGroundBase);

  // Expansive turquoise-emerald lake spanning full viewport width & horizon
  const lakeWaterTex = trackTex(
    createFlowingWaterTexture("#146b78", "#2fa0ab", "#d4f7ff")
  );
  lakeWaterTex.repeat.set(6, 4);
  lakeWaterTex.anisotropy = 4;
  reg.scrollingTextures.push({ tex: lakeWaterTex, speedX: 0.022, speedY: 0.008 });

  const lakeMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: lakeWaterTex,
      color: 0xcff8ff,
      roughness: 0.16,
      metalness: 0.42,
    })
  );
  const lakeMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(54, 24)),
    lakeMat
  );
  lakeMesh.rotation.x = -Math.PI / 2;
  lakeMesh.position.set(0, -0.05, -7.2);
  lakeMesh.receiveShadow = true;
  group.add(lakeMesh);

  // Shimmering animated glint layer scrolling softly across the lake surface
  const sparkleTex = trackTex(createLakeSparkleTexture());
  reg.scrollingTextures.push({ tex: sparkleTex, speedX: -0.032, speedY: 0.015 });
  const sparkleMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(36, 15)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: sparkleTex,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
  );
  sparkleMesh.rotation.x = -Math.PI / 2;
  sparkleMesh.position.set(0, -0.042, -5.8);
  group.add(sparkleMesh);

  // Warm morning sun reflection path over the water
  const sunHaloTex = trackTex(
    createSoftHaloTexture("rgba(255, 248, 210, 0.9)", "rgba(255, 216, 130, 0.34)")
  );
  const sunReflection = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(4.2, 11.5)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: sunHaloTex,
        color: 0xffe9aa,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
  );
  sunReflection.rotation.x = -Math.PI / 2;
  sunReflection.position.set(0.55, -0.038, -7.2);
  group.add(sunReflection);

  // Foreground curved grassy bank wrapping left & right village arms
  // Note: ExtrudeGeometry rotated +PI/2 around X maps shape(x, y) -> world(x, 0, +y) with top flush at y=0
  const nearBankShape = new THREE.Shape();
  nearBankShape.moveTo(-18, 8.5);
  nearBankShape.lineTo(18, 8.5);
  nearBankShape.lineTo(18, -7.8);
  nearBankShape.quadraticCurveTo(10.8, -7.5, 6.4, -5.85);
  nearBankShape.quadraticCurveTo(4.6, -4.6, 4.35, -3.1);
  nearBankShape.quadraticCurveTo(4.2, -1.75, 3.15, -1.45);
  nearBankShape.quadraticCurveTo(1.8, -1.02, 0.0, -1.06);
  nearBankShape.quadraticCurveTo(-1.8, -1.02, -3.15, -1.42);
  nearBankShape.quadraticCurveTo(-4.2, -1.75, -4.35, -3.1);
  nearBankShape.quadraticCurveTo(-4.6, -4.6, -6.4, -5.85);
  nearBankShape.quadraticCurveTo(-10.8, -7.5, -18, -7.8);
  nearBankShape.closePath();

  const nearBankGeo = trackGeo(
    new THREE.ExtrudeGeometry(nearBankShape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.12,
      bevelThickness: 0.04,
    })
  );
  nearBankGeo.rotateX(Math.PI / 2);
  nearBankGeo.translate(0, -0.04, 0);
  const nearBankMesh = new THREE.Mesh(nearBankGeo, bankGrassMat);
  nearBankMesh.receiveShadow = true;
  group.add(nearBankMesh);

  // Subtle wet sandy shoreline lip just outside the near bank at y = -0.028
  const nearShoreLipGeo = trackGeo(
    new THREE.ExtrudeGeometry(nearBankShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.34,
      bevelThickness: 0.03,
    })
  );
  nearShoreLipGeo.rotateX(Math.PI / 2);
  nearShoreLipGeo.translate(0, -0.055, 0);
  const nearShoreLip = new THREE.Mesh(nearShoreLipGeo, mudShoreMat);
  nearShoreLip.receiveShadow = true;
  group.add(nearShoreLip);

  // Soft feathered earthen village footpath blending naturally into meadow grass
  const softPathTex = trackTex(createSoftDirtPathTexture());
  softPathTex.anisotropy = 4;
  const pathDisc = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(7.2, 3.1)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: softPathTex,
        transparent: true,
        roughness: 0.92,
        metalness: 0.02,
        depthWrite: false,
      })
    )
  );
  pathDisc.rotation.x = -Math.PI / 2;
  pathDisc.position.set(0, 0.008, 0.36);
  pathDisc.receiveShadow = true;
  group.add(pathDisc);

  // Far opposite shore bank hosting rice terrace fields, distant Khmer houses & giant trees
  const farBankShape = new THREE.Shape();
  farBankShape.moveTo(-22, -18.5);
  farBankShape.lineTo(22, -18.5);
  farBankShape.lineTo(22, -8.3);
  farBankShape.quadraticCurveTo(13, -7.8, 7.6, -8.8);
  farBankShape.quadraticCurveTo(3.4, -9.4, 0.0, -8.7);
  farBankShape.quadraticCurveTo(-3.4, -7.9, -7.8, -8.6);
  farBankShape.quadraticCurveTo(-13.5, -9.4, -22, -8.4);
  farBankShape.closePath();

  const farBankGeo = trackGeo(
    new THREE.ExtrudeGeometry(farBankShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.16,
      bevelThickness: 0.05,
    })
  );
  farBankGeo.rotateX(Math.PI / 2);
  farBankGeo.translate(0, -0.04, 0);
  const farBankMesh = new THREE.Mesh(farBankGeo, bankGrassMat);
  farBankMesh.receiveShadow = true;
  group.add(farBankMesh);

  const farShoreLipGeo = trackGeo(
    new THREE.ExtrudeGeometry(farBankShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.38,
      bevelThickness: 0.03,
    })
  );
  farShoreLipGeo.rotateX(Math.PI / 2);
  farShoreLipGeo.translate(0, -0.056, 0);
  group.add(new THREE.Mesh(farShoreLipGeo, mudShoreMat));

  // Smooth lakeside rocks bordering edges (kept clear of center & animal sip spots)
  const stoneGeo = trackGeo(new THREE.DodecahedronGeometry(0.24, 1));
  const dryStoneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x73786e, roughness: 0.78 })
  );
  const wetStoneMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x505a4d, roughness: 0.35, metalness: 0.12 })
  );
  for (const [rx, ry, rz, sx, sy, sz, wet] of [
    [-3.45, 0.02, -2.05, 1.25, 0.55, 0.9, true],
    [-3.82, 0.08, -2.42, 0.95, 0.62, 0.85, false],
    [3.55, 0.02, -2.18, 1.35, 0.52, 0.95, true],
    [3.95, 0.07, -2.6, 1.0, 0.6, 0.88, false],
    [-0.55, -0.01, -1.38, 0.72, 0.32, 0.55, true],
    [0.65, -0.01, -1.42, 0.65, 0.3, 0.5, true],
    [-4.9, 0.02, -8.35, 1.4, 0.58, 0.92, true],
    [4.4, 0.03, -8.95, 1.55, 0.56, 1.0, true],
  ] as const) {
    const st = new THREE.Mesh(stoneGeo, wet ? wetStoneMat : dryStoneMat);
    st.position.set(rx, ry, rz);
    st.scale.set(sx, sy, sz);
    group.add(st);
  }

  // ---------------------------------------------------------------------------
  // 2. SUN, ROLLING HILLS, CLOUDS, BIRDS & SUNBEAMS
  // ---------------------------------------------------------------------------
  const sunDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.5, 24)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false }))
  );
  sunDisc.position.set(1.2, 5.2, -20.5);
  group.add(sunDisc);

  const sunHalo = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(7.2, 7.2)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: sunHaloTex,
        color: 0xffdf9a,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    )
  );
  sunHalo.position.set(1.2, 5.2, -20.2);
  group.add(sunHalo);

  buildMountainRange(group, helpers, {
    z: -16.8,
    nearColor: 0x3b7a44,
    farColor: 0x6ea09e,
    canopyColor: 0x2f6d37,
    withAnimatedMist: true,
  });

  buildFloatingCloud(group, helpers, { baseX: -6.2, y: 5.9, z: -15.5, scale: 1.45, span: 5.0, speed: 0.016, phase: 0.1 });
  buildFloatingCloud(group, helpers, { baseX: 3.4, y: 6.4, z: -16.5, scale: 1.35, span: 5.4, speed: 0.014, phase: 0.46 });
  buildFloatingCloud(group, helpers, { baseX: -1.5, y: 5.4, z: -14.8, scale: 1.05, span: 4.8, speed: 0.019, phase: 0.78 });

  buildSoaringBird(group, helpers, { radius: 6.8, y: 4.5, z: -10.5, speed: 0.24, phase: 0.2, color: 0x24303f });
  buildSoaringBird(group, helpers, { radius: 7.4, y: 4.9, z: -11.4, speed: 0.21, phase: 1.9, color: 0x24303f });
  buildSoaringBird(group, helpers, { radius: 5.9, y: 4.1, z: -9.8, speed: 0.26, phase: 3.6, color: 0x24303f });
  buildSoaringBird(group, helpers, { radius: 8.2, y: 5.2, z: -12.6, speed: 0.19, phase: 4.9, color: 0x2c3b4c });

  buildMountainSunbeamShaft(group, helpers, { x: -1.4, y: 3.6, z: -10.8, width: 2.2, height: 8.2, rotZ: -0.26, opacity: 0.14, phase: 0.3 });
  buildMountainSunbeamShaft(group, helpers, { x: 2.2, y: 3.8, z: -11.2, width: 2.5, height: 8.6, rotZ: -0.22, opacity: 0.16, phase: 1.8 });

  // ---------------------------------------------------------------------------
  // 3. GRAND SPREADING BIG TREES (BANYAN / RAIN TREES), SUGAR PALMS & BUSHES
  // ---------------------------------------------------------------------------
  const buildGiantBanyanTree = (
    x: number,
    z: number,
    scale: number,
    phase: number,
    leanZ = 0
  ): void => {
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    root.rotation.z = leanZ;

    // Wide flared root buttresses grounded at y = 0
    const rootGeo = trackGeo(new THREE.ConeGeometry(0.24 * scale, 0.72 * scale, 7));
    for (let r = 0; r < 6; r += 1) {
      const a = (r / 6) * Math.PI * 2 + phase * 0.25;
      const butt = new THREE.Mesh(rootGeo, barkMat);
      butt.position.set(
        Math.cos(a) * 0.24 * scale,
        0.26 * scale,
        Math.sin(a) * 0.24 * scale
      );
      butt.rotation.z = -Math.cos(a) * 0.56;
      butt.rotation.x = Math.sin(a) * 0.56;
      root.add(butt);
    }

    // Thick gnarled trunk
    const lowerTrunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.22 * scale, 0.34 * scale, 1.55 * scale, 10)),
      barkMat
    );
    lowerTrunk.position.y = 0.76 * scale;
    lowerTrunk.castShadow = true;
    lowerTrunk.receiveShadow = true;
    root.add(lowerTrunk);

    const upperTrunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.16 * scale, 0.23 * scale, 1.15 * scale, 9)),
      barkMat
    );
    upperTrunk.position.set(0.05 * scale, 1.85 * scale, 0);
    upperTrunk.rotation.z = -0.06;
    upperTrunk.castShadow = true;
    root.add(upperTrunk);

    // Sweeping wide umbrella limbs
    const limbGeo = trackGeo(new THREE.CylinderGeometry(0.065 * scale, 0.13 * scale, 1.45 * scale, 8));
    for (let l = 0; l < 5; l += 1) {
      const ang = (l / 5) * Math.PI * 2 + 0.3;
      const limb = new THREE.Mesh(limbGeo, barkMat);
      limb.position.set(
        Math.cos(ang) * 0.48 * scale,
        2.12 * scale + (l % 2) * 0.14 * scale,
        Math.sin(ang) * 0.42 * scale
      );
      limb.rotation.z = -Math.cos(ang) * 0.78;
      limb.rotation.x = Math.sin(ang) * 0.78;
      root.add(limb);
    }

    // Hanging swaying aerial banyan roots
    const vineGeo = trackGeo(new THREE.CylinderGeometry(0.016 * scale, 0.011 * scale, 1.55 * scale, 5));
    const vineMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5c462e, roughness: 0.92 })
    );
    for (let v = 0; v < 5; v += 1) {
      const ang = (v / 5) * Math.PI * 2 + 0.6;
      const vPivot = new THREE.Group();
      vPivot.position.set(
        Math.cos(ang) * 0.92 * scale,
        2.15 * scale,
        Math.sin(ang) * 0.85 * scale
      );
      const vine = new THREE.Mesh(vineGeo, vineMat);
      vine.position.y = -0.78 * scale;
      vPivot.add(vine);
      root.add(vPivot);
      swayNodes.push({
        pivot: vPivot,
        baseRotZ: 0,
        baseRotX: 0,
        phase: phase + v * 1.1,
        amp: 0.055,
        speed: 1.45,
      });
    }

    // Lush wide multi-tiered swaying canopy
    const crownPivot = new THREE.Group();
    crownPivot.position.set(0, 2.38 * scale, 0);
    root.add(crownPivot);

    const canopyDeepMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e6b2b, roughness: 0.78 })
    );
    const canopyMidMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2f9436, roughness: 0.7 })
    );
    const canopySunMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x58bf42, roughness: 0.64 })
    );
    const puffGeo = trackGeo(new THREE.SphereGeometry(0.85 * scale, 13, 11));
    const mats = [canopyDeepMat, canopyMidMat, canopySunMat];

    const puffs = [
      [0, 0.56, 0, 1.55, 0.84, 1.38, 1],
      [-0.95, 0.24, 0.2, 1.18, 0.72, 1.05, 0],
      [0.98, 0.26, -0.15, 1.22, 0.72, 1.08, 1],
      [-0.48, 0.88, -0.22, 1.12, 0.68, 1.02, 2],
      [0.54, 0.84, 0.26, 1.08, 0.66, 0.98, 2],
      [0.05, 0.14, 0.72, 0.98, 0.62, 0.92, 1],
      [-0.18, 0.18, -0.7, 1.02, 0.64, 0.94, 0],
      [-1.38, 0.08, -0.28, 0.82, 0.52, 0.78, 2],
      [1.42, 0.12, 0.25, 0.84, 0.52, 0.8, 2],
    ] as const;

    puffs.forEach(([px, py, pz, sx, sy, sz, mIdx], idx) => {
      const pPivot = new THREE.Group();
      pPivot.position.set(px * scale, py * scale, pz * scale);
      const mesh = new THREE.Mesh(puffGeo, mats[mIdx]);
      mesh.scale.set(sx, sy, sz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      pPivot.add(mesh);
      crownPivot.add(pPivot);
      swayNodes.push({
        pivot: pPivot,
        baseRotZ: 0,
        baseRotX: 0,
        phase: phase + idx * 0.75,
        amp: 0.036,
        speed: 1.32,
      });
    });

    swayNodes.push({
      pivot: crownPivot,
      baseRotZ: 0,
      baseRotX: 0,
      phase,
      amp: 0.052,
      speed: 0.96,
    });

    group.add(root);
  };

  // Hero flanking giant trees + tall distant canopy trees framed cleanly inside viewport
  buildGiantBanyanTree(-6.85, -4.45, 1.05, 0.4, 0.04);
  buildGiantBanyanTree(6.95, -4.55, 1.04, 1.9, -0.04);
  buildGiantBanyanTree(-3.5, -10.2, 1.15, 3.1, 0.02);
  buildGiantBanyanTree(3.7, -10.4, 1.14, 4.4, -0.02);
  buildGiantBanyanTree(-10.8, -10.6, 1.35, 0.9, 0.03);
  buildGiantBanyanTree(10.6, -10.8, 1.34, 2.7, -0.03);

  // Iconic swaying Cambodian sugar palm trees (ដើមត្នោត)
  for (const [px, pz, sc, lean] of [
    [-7.8, -5.6, 1.18, 0.06],
    [-5.8, -7.2, 1.04, -0.04],
    [7.7, -5.8, 1.16, -0.05],
    [5.9, -7.4, 1.05, 0.04],
    [-1.4, -11.4, 1.12, 0.05],
    [1.8, -11.6, 1.08, -0.05],
  ] as const) {
    buildSugarPalmTree(group, helpers, {
      x: px,
      z: pz,
      scale: sc,
      leanZ: lean,
      trunkMat: palmTrunkMat,
      frondMat: palmFrondMat,
      fruitMat: palmFruitMat,
    });
  }

  // Banana trees & flowering lush bushes around village houses
  buildBananaTree(group, helpers, { x: -3.55, z: -2.4, scale: 0.92, stemMat: bananaStemMat, leafMat: bananaLeafMat });
  buildBananaTree(group, helpers, { x: -5.65, z: -4.1, scale: 0.98, stemMat: bananaStemMat, leafMat: bananaLeafMat });
  buildBananaTree(group, helpers, { x: 3.65, z: -2.55, scale: 0.9, stemMat: bananaStemMat, leafMat: bananaLeafMat });
  buildBananaTree(group, helpers, { x: 5.75, z: -4.2, scale: 0.96, stemMat: bananaStemMat, leafMat: bananaLeafMat });

  buildLushBush(group, helpers, { x: -3.9, z: -1.75, scale: 0.95, foliageMat: bushMat, flowerMat: flowerYellowMat });
  buildLushBush(group, helpers, { x: -5.3, z: -2.5, scale: 1.15, foliageMat: bushMat, flowerMat: flowerPinkMat });
  buildLushBush(group, helpers, { x: 3.95, z: -1.85, scale: 0.98, foliageMat: bushMat, flowerMat: flowerPinkMat });
  buildLushBush(group, helpers, { x: 5.4, z: -2.55, scale: 1.12, foliageMat: bushMat, flowerMat: flowerYellowMat });
  buildLushBush(group, helpers, { x: -2.3, z: -8.6, scale: 1.05, foliageMat: bushMat, flowerMat: flowerYellowMat });
  buildLushBush(group, helpers, { x: 2.1, z: -8.9, scale: 1.05, foliageMat: bushMat, flowerMat: flowerPinkMat });

  // Drifting leaves falling softly across the village canopy
  buildFallingLeafField(group, helpers, {
    count: 20,
    colors: [0x6dd45f, 0xa3e635, 0xfbbf24, 0x34d399],
    spanX: 13.5,
    spanZ: 7.5,
    topY: 4.8,
    fallHeight: 4.5,
  });

  // ---------------------------------------------------------------------------
  // 4. TERRACED RICE FIELDS BY THE LAKE (វាលស្រែមាត់បឹង)
  // ---------------------------------------------------------------------------
  const bundMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c6630, roughness: 0.92 })
  );
  const paddyWaterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5ba39c,
      roughness: 0.14,
      metalness: 0.36,
      transparent: true,
      opacity: 0.78,
    })
  );

  interface PaddyPlot {
    cx: number;
    cz: number;
    w: number;
    d: number;
    y: number;
    goldenRatio: number;
  }

  const paddyPlots: PaddyPlot[] = [
    // Prominent lakeside rice terraces clearly visible bordering left & right shorelines
    { cx: -4.45, cz: -2.85, w: 2.35, d: 1.55, y: 0.02, goldenRatio: 0.62 },
    { cx: -5.45, cz: -4.75, w: 3.1, d: 2.1, y: 0.04, goldenRatio: 0.48 },
    { cx: -8.3, cz: -6.1, w: 3.4, d: 2.3, y: 0.07, goldenRatio: 0.72 },
    { cx: 4.5, cz: -2.9, w: 2.35, d: 1.55, y: 0.02, goldenRatio: 0.58 },
    { cx: 5.5, cz: -4.85, w: 3.1, d: 2.1, y: 0.04, goldenRatio: 0.66 },
    { cx: 8.4, cz: -6.2, w: 3.4, d: 2.3, y: 0.07, goldenRatio: 0.42 },
    // Expansive golden-emerald far lakeside rice terraces across the water
    { cx: -4.8, cz: -9.15, w: 4.6, d: 2.1, y: 0.03, goldenRatio: 0.68 },
    { cx: 0.1, cz: -9.45, w: 5.4, d: 2.2, y: 0.04, goldenRatio: 0.52 },
    { cx: 5.0, cz: -9.25, w: 4.6, d: 2.1, y: 0.03, goldenRatio: 0.76 },
  ];

  const greenStalks: InstancedRiceStalk[] = [];
  const goldStalks: InstancedRiceStalk[] = [];

  for (let pIdx = 0; pIdx < paddyPlots.length; pIdx += 1) {
    const plot = paddyPlots[pIdx];
    // Raised earthen bund frame surrounding shimmering shallow paddy pool
    const baseFrame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(plot.w + 0.32, 0.08, plot.d + 0.32)),
      bundMat
    );
    baseFrame.position.set(plot.cx, plot.y - 0.015, plot.cz);
    group.add(baseFrame);

    const waterPool = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(plot.w, plot.d)),
      paddyWaterMat
    );
    waterPool.rotation.x = -Math.PI / 2;
    waterPool.position.set(plot.cx, plot.y + 0.032, plot.cz);
    group.add(waterPool);

    const cols = Math.max(6, Math.round(plot.w / 0.42));
    const rows = Math.max(4, Math.round(plot.d / 0.42));
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const fx = (c + 0.5) / cols - 0.5;
        const fz = (r + 0.5) / rows - 0.5;
        const jx = Math.sin(pIdx * 17 + r * 7 + c * 11) * 0.08;
        const jz = Math.cos(pIdx * 23 + r * 13 + c * 5) * 0.08;
        const sx = plot.cx + fx * (plot.w - 0.24) + jx;
        const sz = plot.cz + fz * (plot.d - 0.24) + jz;
        const hash = Math.abs(Math.sin(sx * 12.9 + sz * 78.2) * 43758.5) % 1;
        const stalk: InstancedRiceStalk = {
          x: sx,
          y: plot.y + 0.03,
          z: sz,
          scaleX: 0.85 + hash * 0.38,
          scaleY: 0.82 + ((r * 3 + c * 5 + pIdx) % 5) * 0.1,
          baseRotY: hash * Math.PI,
          baseRotZ: (hash - 0.5) * 0.22,
          phase: sx * 0.55 + sz * 0.45,
        };
        if (hash < plot.goldenRatio) {
          goldStalks.push(stalk);
        } else {
          greenStalks.push(stalk);
        }
      }
    }
  }

  // Tapered rice blade cluster geometry (crossed double-blade tuft for crisp 360° silhouette)
  const makeRiceTuftGeo = (): THREE.BufferGeometry => {
    const g = new THREE.ConeGeometry(0.11, 0.54, 5, 1, true);
    g.scale(1.0, 1.0, 0.55);
    g.translate(0, 0.27, 0);
    return trackGeo(g);
  };
  const riceTuftGeo = makeRiceTuftGeo();

  const greenRiceInst = new THREE.InstancedMesh(
    riceTuftGeo,
    riceGreenMat,
    Math.max(1, greenStalks.length)
  );
  const goldRiceInst = new THREE.InstancedMesh(
    riceTuftGeo,
    riceGoldMat,
    Math.max(1, goldStalks.length)
  );
  greenRiceInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  goldRiceInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(greenRiceInst, goldRiceInst);

  // Foreground close-up rice tufts edging left & right lakeside slopes
  buildRicePaddyRows(group, helpers, {
    patches: [
      { x: -4.8, z: -2.15, cols: 4, rows: 3 },
      { x: 3.55, z: -2.2, cols: 4, rows: 3 },
      { x: -4.55, z: -3.75, cols: 4, rows: 2 },
      { x: 3.4, z: -3.85, cols: 4, rows: 2 },
    ],
    goldMat: riceGoldMat,
    greenMat: riceGreenMat,
  });

  // ---------------------------------------------------------------------------
  // 5. KHMER VILLAGER HOUSES (ផ្ទះអ្នកភូមិខ្មែរ), PIER, BOAT & VILLAGERS
  // ---------------------------------------------------------------------------
  buildKhmerStiltHouse(group, helpers, {
    x: -5.45,
    z: -4.55,
    rotY: 0.56,
    scale: 0.84,
    roofColor: 0xb45309,
    wallMat: houseWallMat,
    woodMat: houseWoodMat,
    glowMat: warmGlowMat,
    goldMat,
    withSmoke: true,
  });
  buildKhmerStiltHouse(group, helpers, {
    x: 5.5,
    z: -4.65,
    rotY: -0.56,
    scale: 0.82,
    roofColor: 0xc2610c,
    wallMat: houseWallMat,
    woodMat: houseWoodMat,
    glowMat: warmGlowMat,
    goldMat,
    withSmoke: true,
  });
  buildKhmerStiltHouse(group, helpers, {
    x: -7.5,
    z: -9.8,
    rotY: 0.34,
    scale: 0.94,
    roofColor: 0x9a3412,
    wallMat: houseWallMat,
    woodMat: houseWoodMat,
    glowMat: warmGlowMat,
    goldMat,
    withSmoke: true,
  });
  buildKhmerStiltHouse(group, helpers, {
    x: 7.45,
    z: -10.1,
    rotY: -0.36,
    scale: 0.92,
    roofColor: 0xb45309,
    wallMat: houseWallMat,
    woodMat: houseWoodMat,
    glowMat: warmGlowMat,
    goldMat,
    withSmoke: true,
  });

  // Clay village water jars & bamboo baskets beneath/beside hero houses
  const jarMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8b4d2b, roughness: 0.68 })
  );
  const basketMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc89b54, roughness: 0.86 })
  );
  const jarGeo = trackGeo(new THREE.SphereGeometry(0.16, 10, 8));
  const basketGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.12, 0.18, 9));
  for (const [px, pz, isJar] of [
    [-3.85, -2.65, true],
    [-4.12, -2.42, true],
    [-3.92, -3.1, false],
    [3.92, -2.72, true],
    [4.18, -2.52, false],
    [4.02, -3.22, true],
  ] as const) {
    const prop = new THREE.Mesh(isJar ? jarGeo : basketGeo, isJar ? jarMat : basketMat);
    prop.position.set(px, isJar ? 0.14 : 0.09, pz);
    if (isJar) prop.scale.set(0.95, 1.12, 0.95);
    group.add(prop);
  }

  // Hanging warm village lanterns swaying gently outside both hero houses
  const lanternBodyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.05,
      roughness: 0.4,
    })
  );
  const lanternPostGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.04, 1.85, 6));
  const lanternArmGeo = trackGeo(new THREE.BoxGeometry(0.38, 0.035, 0.035));
  const lanternGeo = trackGeo(new THREE.SphereGeometry(0.11, 10, 8));
  for (const [lx, lz, armSign] of [
    [-3.65, -2.15, 1],
    [3.72, -2.25, -1],
  ] as const) {
    const post = new THREE.Mesh(lanternPostGeo, houseWoodMat);
    post.position.set(lx, 0.925, lz);
    group.add(post);
    const arm = new THREE.Mesh(lanternArmGeo, houseWoodMat);
    arm.position.set(lx + armSign * 0.16, 1.82, lz);
    group.add(arm);
    const lPivot = new THREE.Group();
    lPivot.position.set(lx + armSign * 0.32, 1.8, lz);
    const bulb = new THREE.Mesh(lanternGeo, lanternBodyMat);
    bulb.position.y = -0.18;
    bulb.scale.set(0.85, 1.25, 0.85);
    lPivot.add(bulb);
    group.add(lPivot);
    swayNodes.push({
      pivot: lPivot,
      baseRotZ: 0,
      baseRotX: 0,
      phase: lx * 0.7,
      amp: 0.085,
      speed: 1.55,
    });
  }

  // Timber lakeside pier extending from the far bank into the lake
  const pierGroup = new THREE.Group();
  pierGroup.position.set(0.95, 0, -8.55);
  const pierDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.1, 0.08, 2.3)),
    houseWoodMat
  );
  pierDeck.position.set(0, 0.18, 0.95);
  pierGroup.add(pierDeck);
  const pierPostGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.055, 0.72, 6));
  for (const sx of [-0.46, 0.46]) {
    for (const sz of [0.15, 1.05, 1.95]) {
      const p = new THREE.Mesh(pierPostGeo, houseWoodMat);
      p.position.set(sx, 0.08, sz);
      pierGroup.add(p);
    }
  }
  group.add(pierGroup);

  // Gently bobbing traditional wooden Khmer fishing boat (ទូកឈើ) on the lake
  const boatPivot = new THREE.Group();
  boatPivot.position.set(-0.85, -0.02, -4.95);
  boatPivot.rotation.y = 0.28;
  const boatWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6f4324, roughness: 0.82 })
  );
  const boatTrimMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 })
  );
  const hullGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.18, 1.65, 10));
  hullGeo.rotateZ(Math.PI / 2);
  hullGeo.scale(1.0, 0.56, 0.88);
  const hull = new THREE.Mesh(hullGeo, boatWoodMat);
  hull.position.y = 0.08;
  boatPivot.add(hull);
  const bowGeo = trackGeo(new THREE.ConeGeometry(0.18, 0.48, 7));
  const bowLeft = new THREE.Mesh(bowGeo, boatTrimMat);
  bowLeft.position.set(-0.92, 0.2, 0);
  bowLeft.rotation.z = Math.PI * 0.34;
  const bowRight = new THREE.Mesh(bowGeo, boatTrimMat);
  bowRight.position.set(0.92, 0.2, 0);
  bowRight.rotation.z = -Math.PI * 0.34;
  const bench = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.2, 0.04, 0.44)),
    houseWoodMat
  );
  bench.position.set(0, 0.16, 0);
  // Subtle roofed sampan canopy
  const canopyArc = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.62, 10, 1, true, 0, Math.PI)),
    basketMat
  );
  canopyArc.rotation.z = Math.PI / 2;
  canopyArc.rotation.y = Math.PI / 2;
  canopyArc.position.set(0.18, 0.26, 0);
  boatPivot.add(bowLeft, bowRight, bench, canopyArc);
  const boatPaddlePivot = new THREE.Group();
  boatPaddlePivot.position.set(-0.28, 0.22, 0.22);
  const paddleShaft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.68, 5)),
    houseWoodMat
  );
  paddleShaft.position.y = -0.18;
  paddleShaft.rotation.x = 0.6;
  boatPaddlePivot.add(paddleShaft);
  boatPivot.add(boatPaddlePivot);
  group.add(boatPivot);

  // Boat wake ripple ring
  const boatWakeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xe6fbff,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const boatWakeRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.75, 0.86, 28)),
    boatWakeMat
  );
  boatWakeRing.rotation.x = -Math.PI / 2;
  boatWakeRing.position.set(-0.85, -0.036, -4.95);
  boatWakeRing.scale.set(1.25, 0.62, 1);
  group.add(boatWakeRing);

  // Animated compact Khmer villagers outside the hero houses
  const buildVillager = (opts: {
    x: number;
    z: number;
    rotY: number;
    shirtHex: number;
    sampotHex: number;
    kramaHex: number;
    role: LakesideVillager["role"];
    phase: number;
  }): void => {
    const root = new THREE.Group();
    root.position.set(opts.x, 0, opts.z);
    root.rotation.y = opts.rotY;

    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc8956c, roughness: 0.72 })
    );
    const shirtMat = trackMat(
      new THREE.MeshStandardMaterial({ color: opts.shirtHex, roughness: 0.82 })
    );
    const sampotMat = trackMat(
      new THREE.MeshStandardMaterial({ color: opts.sampotHex, roughness: 0.85 })
    );
    const kramaMat = trackMat(
      new THREE.MeshStandardMaterial({ color: opts.kramaHex, roughness: 0.78 })
    );
    const hairMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e1815, roughness: 0.9 })
    );

    const legs = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.36, 8)),
      sampotMat
    );
    legs.position.y = 0.18;
    root.add(legs);

    const body = new THREE.Group();
    body.position.y = 0.34;
    const torso = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.12, 0.11, 0.32, 9)),
      shirtMat
    );
    torso.position.y = 0.16;
    body.add(torso);

    const krama = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.1, 0.032, 6, 12)),
      kramaMat
    );
    krama.rotation.x = Math.PI / 2;
    krama.position.y = 0.3;
    body.add(krama);

    const head = new THREE.Group();
    head.position.y = 0.42;
    const skull = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.115, 10, 9)),
      skinMat
    );
    const hair = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.118, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      hairMat
    );
    hair.position.y = 0.015;
    head.add(skull, hair);
    body.add(head);

    const armGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.034, 0.24, 6));
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.14, 0.28, 0);
    const lMesh = new THREE.Mesh(armGeo, shirtMat);
    lMesh.position.y = -0.1;
    leftArm.add(lMesh);
    const rightArm = new THREE.Group();
    rightArm.position.set(0.14, 0.28, 0);
    const rMesh = new THREE.Mesh(armGeo, shirtMat);
    rMesh.position.y = -0.1;
    rightArm.add(rMesh);

    body.add(leftArm, rightArm);
    root.add(body);
    group.add(root);

    villagers.push({
      body,
      head,
      leftArm,
      rightArm,
      role: opts.role,
      phase: opts.phase,
      baseY: 0.34,
    });
  };

  buildVillager({ x: -4.35, z: -3.6, rotY: 0.72, shirtHex: 0xf8fafc, sampotHex: 0x0f766e, kramaHex: 0xdc2626, role: "wave", phase: 0.2 });
  buildVillager({ x: -4.85, z: -3.95, rotY: 0.95, shirtHex: 0xfbbf24, sampotHex: 0x7c2d12, kramaHex: 0xffffff, role: "basket", phase: 1.5 });
  buildVillager({ x: 4.42, z: -3.68, rotY: -0.78, shirtHex: 0xf43f5e, sampotHex: 0x1e3a5f, kramaHex: 0xfef08a, role: "beckon", phase: 2.8 });
  buildVillager({ x: 4.92, z: -4.05, rotY: -0.92, shirtHex: 0x38bdf8, sampotHex: 0x713f12, kramaHex: 0xf97316, role: "chat", phase: 4.1 });

  // ---------------------------------------------------------------------------
  // 6. FLOATING LOTUSES, LILY PADS & SWAYING LAKESIDE REEDS
  // ---------------------------------------------------------------------------
  const padMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2f8541, roughness: 0.62 })
  );
  const lotusPetalMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.45 })
  );
  const lotusWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff1f2, roughness: 0.44 })
  );
  const padGeo = trackGeo(new THREE.CircleGeometry(0.24, 14, 0.16, Math.PI * 1.88));
  const petalGeo = trackGeo(new THREE.ConeGeometry(0.055, 0.14, 5));
  for (const [lx, lz, sc, isWhite] of [
    [-1.4, -2.5, 1.0, false],
    [1.65, -2.85, 0.92, true],
    [-2.5, -4.1, 1.08, false],
    [2.35, -4.45, 0.96, false],
    [-0.1, -6.2, 1.12, true],
    [3.15, -6.4, 0.95, false],
    [-3.1, -6.5, 1.05, true],
  ] as const) {
    const lotusGroup = new THREE.Group();
    lotusGroup.position.set(lx, -0.028, lz);
    lotusGroup.scale.setScalar(sc);
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.rotation.x = -Math.PI / 2;
    pad.rotation.z = lx * 0.7;
    lotusGroup.add(pad);
    const mat = isWhite ? lotusWhiteMat : lotusPetalMat;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      const pet = new THREE.Mesh(petalGeo, mat);
      pet.position.set(Math.cos(a) * 0.055, 0.055, Math.sin(a) * 0.055);
      pet.rotation.z = -Math.cos(a) * 0.65;
      pet.rotation.x = Math.sin(a) * 0.65;
      lotusGroup.add(pet);
    }
    group.add(lotusGroup);
    floatingLotuses.push(lotusGroup);
  }

  // Swaying reeds/cattails bordering shoreline corners
  const reedStemMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.85 })
  );
  const cattailMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.92 })
  );
  const reedGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.022, 0.92, 5));
  const cattailGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.22, 6));
  for (const [rx, rz] of [
    [-3.25, -1.78],
    [-3.55, -2.15],
    [-3.82, -2.65],
    [3.35, -1.88],
    [3.68, -2.3],
    [3.92, -2.75],
    [-4.35, -7.8],
    [4.2, -8.3],
  ] as const) {
    for (let k = 0; k < 3; k += 1) {
      const rPivot = new THREE.Group();
      rPivot.position.set(rx + (k - 1) * 0.14, -0.02, rz + (k % 2) * 0.1);
      const stem = new THREE.Mesh(reedGeo, reedStemMat);
      stem.position.y = 0.42;
      rPivot.add(stem);
      if (k === 1) {
        const top = new THREE.Mesh(cattailGeo, cattailMat);
        top.position.y = 0.8;
        rPivot.add(top);
      }
      group.add(rPivot);
      swayNodes.push({
        pivot: rPivot,
        baseRotZ: (k - 1) * 0.08,
        baseRotX: 0,
        phase: rx * 1.1 + k * 0.9,
        amp: 0.085,
        speed: 1.45,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 7. FISH JUMPING ALL OVER THE LAKE (ត្រីលោតពេញបឹង)
  // ---------------------------------------------------------------------------
  const fishBodyGeo = trackGeo(new THREE.SphereGeometry(0.14, 12, 9));
  const fishTailGeo = trackGeo(new THREE.ConeGeometry(0.095, 0.18, 4));
  const fishDorsalGeo = trackGeo(new THREE.ConeGeometry(0.045, 0.13, 4));
  const fishFinGeo = trackGeo(new THREE.BoxGeometry(0.02, 0.06, 0.11));
  const fishEyeGeo = trackGeo(new THREE.SphereGeometry(0.018, 6, 6));
  const fishEyeMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  const fishBellyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.22,
      metalness: 0.35,
    })
  );
  const splashRingGeo = trackGeo(new THREE.RingGeometry(0.62, 0.78, 22));
  const dropletGeo = trackGeo(new THREE.SphereGeometry(0.032, 6, 6));

  const fishPalettes = [
    0x38bdf8, // bright aqua-silver
    0xf59e0b, // golden carp
    0xfb7185, // coral koi
    0x93c5fd, // pearlescent blue-silver
    0xfbbf24, // sunlit gold
    0x5eead4, // jade-silver
  ] as const;

  const fishSpecs: Array<{
    x: number;
    z: number;
    dist: number;
    ang: number;
    peak: number;
    scale: number;
    speed: number;
    colorIdx: number;
  }> = [
    // Prominent near-mid lake fish so leaps read unmistakably on frame 1
    { x: -1.15, z: -2.45, dist: 1.05, ang: 0.22, peak: 0.78, scale: 1.18, speed: 0.42, colorIdx: 1 },
    { x: 0.95, z: -2.75, dist: 1.1, ang: Math.PI - 0.18, peak: 0.85, scale: 1.22, speed: 0.4, colorIdx: 0 },
    { x: -0.05, z: -3.25, dist: 0.98, ang: 0.08, peak: 0.72, scale: 1.14, speed: 0.45, colorIdx: 2 },
    { x: -2.45, z: -3.5, dist: 1.08, ang: -0.15, peak: 0.8, scale: 1.12, speed: 0.38, colorIdx: 3 },
    { x: 2.35, z: -3.65, dist: 1.12, ang: Math.PI + 0.24, peak: 0.82, scale: 1.15, speed: 0.43, colorIdx: 4 },
    // Mid lake spread wide left-to-right
    { x: -1.65, z: -4.25, dist: 1.18, ang: 0.32, peak: 0.88, scale: 1.2, speed: 0.37, colorIdx: 5 },
    { x: 1.45, z: -4.55, dist: 1.22, ang: Math.PI - 0.35, peak: 0.92, scale: 1.24, speed: 0.39, colorIdx: 1 },
    { x: 0.28, z: -4.9, dist: 1.06, ang: 0.14, peak: 0.84, scale: 1.16, speed: 0.44, colorIdx: 0 },
    { x: -2.95, z: -5.2, dist: 1.15, ang: 0.1, peak: 0.9, scale: 1.26, speed: 0.36, colorIdx: 2 },
    { x: 3.1, z: -5.55, dist: 1.2, ang: Math.PI - 0.12, peak: 0.94, scale: 1.26, speed: 0.41, colorIdx: 4 },
    // Mid-far lake across the horizon vista
    { x: -0.75, z: -6.15, dist: 1.25, ang: Math.PI - 0.2, peak: 0.98, scale: 1.32, speed: 0.35, colorIdx: 3 },
    { x: 1.95, z: -6.45, dist: 1.28, ang: 0.18, peak: 1.02, scale: 1.34, speed: 0.37, colorIdx: 1 },
    { x: -2.25, z: -6.95, dist: 1.24, ang: 0.28, peak: 0.96, scale: 1.36, speed: 0.34, colorIdx: 5 },
    { x: 0.65, z: -7.25, dist: 1.3, ang: Math.PI + 0.16, peak: 1.05, scale: 1.38, speed: 0.36, colorIdx: 2 },
    { x: 3.65, z: -7.35, dist: 1.2, ang: Math.PI - 0.25, peak: 0.96, scale: 1.35, speed: 0.38, colorIdx: 0 },
    { x: -4.1, z: -7.1, dist: 1.18, ang: 0.22, peak: 0.92, scale: 1.32, speed: 0.4, colorIdx: 4 },
  ];

  fishSpecs.forEach((spec, idx) => {
    const fishMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: fishPalettes[spec.colorIdx % fishPalettes.length],
        roughness: 0.22,
        metalness: 0.44,
        emissive: fishPalettes[spec.colorIdx % fishPalettes.length],
        emissiveIntensity: 0.12,
      })
    );
    const fishRoot = new THREE.Group();
    fishRoot.scale.setScalar(spec.scale);

    // Sculpted fusiform fish body (forward along +X)
    const body = new THREE.Mesh(fishBodyGeo, fishMat);
    body.scale.set(1.85, 0.78, 0.56);
    fishRoot.add(body);

    const belly = new THREE.Mesh(fishBodyGeo, fishBellyMat);
    belly.position.set(0.01, -0.04, 0);
    belly.scale.set(1.48, 0.48, 0.52);
    fishRoot.add(belly);

    // Dorsal ridge fin
    const dorsal = new THREE.Mesh(fishDorsalGeo, fishMat);
    dorsal.position.set(-0.02, 0.12, 0);
    dorsal.rotation.z = 0.45;
    dorsal.scale.set(1.6, 1.0, 0.25);
    fishRoot.add(dorsal);

    // Paired side pectoral fins
    const leftFin = new THREE.Mesh(fishFinGeo, fishMat);
    leftFin.position.set(0.06, -0.03, 0.085);
    leftFin.rotation.y = -0.5;
    const rightFin = new THREE.Mesh(fishFinGeo, fishMat);
    rightFin.position.set(0.06, -0.03, -0.085);
    rightFin.rotation.y = 0.5;
    fishRoot.add(leftFin, rightFin);

    // Animated forked wagging tail fin
    const tailPivot = new THREE.Group();
    tailPivot.position.set(-0.22, 0, 0);
    const tailUpper = new THREE.Mesh(fishTailGeo, fishMat);
    tailUpper.position.set(-0.08, 0.04, 0);
    tailUpper.rotation.z = -Math.PI * 0.62;
    tailUpper.scale.set(0.95, 1.0, 0.22);
    const tailLower = new THREE.Mesh(fishTailGeo, fishMat);
    tailLower.position.set(-0.08, -0.04, 0);
    tailLower.rotation.z = -Math.PI * 0.38;
    tailLower.scale.set(0.95, 1.0, 0.22);
    tailPivot.add(tailUpper, tailLower);
    fishRoot.add(tailPivot);

    // Gleaming eyes
    const eyeL = new THREE.Mesh(fishEyeGeo, fishEyeMat);
    eyeL.position.set(0.18, 0.025, 0.056);
    const eyeR = new THREE.Mesh(fishEyeGeo, fishEyeMat);
    eyeR.position.set(0.18, 0.025, -0.056);
    fishRoot.add(eyeL, eyeR);

    group.add(fishRoot);

    const leapDirX = Math.cos(spec.ang);
    const leapDirZ = Math.sin(spec.ang);
    const launchX = spec.x - leapDirX * (spec.dist * 0.5);
    const launchZ = spec.z - leapDirZ * (spec.dist * 0.5);
    const landX = spec.x + leapDirX * (spec.dist * 0.5);
    const landZ = spec.z + leapDirZ * (spec.dist * 0.5);

    const launchRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe6fbff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const launchRing = new THREE.Mesh(splashRingGeo, launchRingMat);
    launchRing.rotation.x = -Math.PI / 2;
    launchRing.position.set(launchX, -0.036, launchZ);
    group.add(launchRing);

    const landRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe6fbff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const landRing = new THREE.Mesh(splashRingGeo, landRingMat);
    landRing.rotation.x = -Math.PI / 2;
    landRing.position.set(landX, -0.036, landZ);
    group.add(landRing);

    const droplets: JumpingFish["droplets"] = [];
    for (let d = 0; d < 6; d += 1) {
      const isLand = d >= 3;
      const dMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xf0fbff,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      const dm = new THREE.Mesh(dropletGeo, dMat);
      group.add(dm);
      droplets.push({
        mesh: dm,
        mat: dMat,
        ang: (d % 3) * ((Math.PI * 2) / 3) + idx * 0.6,
        speed: 0.42 + (d % 2) * 0.18,
        height: 0.28 + (d % 3) * 0.08,
        isLand,
      });
    }

    jumpingFish.push({
      root: fishRoot,
      tailPivot,
      leftFin,
      rightFin,
      originX: spec.x,
      originZ: spec.z,
      leapDist: spec.dist,
      leapDirX,
      leapDirZ,
      leapYaw: -spec.ang,
      peakHeight: spec.peak,
      speed: spec.speed,
      phase: (idx / fishSpecs.length + 0.11) % 1,
      activeFrac: 0.68,
      launchRing,
      launchRingMat,
      landRing,
      landRingMat,
      droplets,
    });
  });

  // ---------------------------------------------------------------------------
  // 8. ARTICULATED WILDLIFE COMING DOWN TO DRINK WATER (សត្វព្រៃចុះផឹកទឹក)
  // ---------------------------------------------------------------------------
  const drinkRingGeo = trackGeo(new THREE.RingGeometry(0.45, 0.56, 26));
  const addDrinkingAnimal = (
    rig: PixarWildlifeRig,
    characterId: Story3DWildlifeCharacterId,
    opts: {
      x: number;
      z: number;
      yaw: number;
      scale: number;
      seed: number;
      cycleDur: number;
    }
  ): void => {
    rig.root.position.set(opts.x, 0, opts.z);
    rig.root.rotation.y = opts.yaw;
    rig.root.scale.setScalar(opts.scale);
    group.add(rig.root);
    wildlifeRigs.push(rig);

    const matA = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe6faff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const matB = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe6faff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const ringA = new THREE.Mesh(drinkRingGeo, matA);
    ringA.rotation.x = -Math.PI / 2;
    ringA.position.y = -0.036;
    const ringB = new THREE.Mesh(drinkRingGeo, matB);
    ringB.rotation.x = -Math.PI / 2;
    ringB.position.y = -0.035;
    group.add(ringA, ringB);

    drinkingAnimals.push({
      rig,
      characterId,
      seed: opts.seed,
      cycleDur: opts.cycleDur,
      ringA,
      ringB,
      matA,
      matB,
    });
  };

  // Deer on left lakeside bank facing right-back directly over open water (unobstructed!)
  addDrinkingAnimal(buildPixarDeerRig(4), "wildlife_deer", {
    x: -3.15,
    z: -1.18,
    yaw: Math.PI * 0.62,
    scale: 0.96,
    seed: 0.52,
    cycleDur: 9.2,
  });

  // Elephant on right lakeside bank facing left-back, uncurling trunk cleanly into open water
  addDrinkingAnimal(buildPixarElephantRig(4), "wildlife_elephant", {
    x: 3.45,
    z: -1.32,
    yaw: -Math.PI * 0.58,
    scale: 0.78,
    seed: 0.36,
    cycleDur: 10.6,
  });

  // Muntjac (barking deer) on far-left lakeside grassy shore facing into lake
  addDrinkingAnimal(buildPixarMuntjacRig(4), "wildlife_muntjac", {
    x: -3.75,
    z: -8.35,
    yaw: 0.52,
    scale: 1.05,
    seed: 0.14,
    cycleDur: 8.8,
  });

  // Cute rabbit near the clear right-center mossy shoreline sipping peacefully
  addDrinkingAnimal(buildPixarRabbitRig(4), "wildlife_rabbit", {
    x: 2.15,
    z: -1.02,
    yaw: -Math.PI * 0.78,
    scale: 0.98,
    seed: 0.68,
    cycleDur: 8.4,
  });

  // ---------------------------------------------------------------------------
  // 9. BUTTERFLIES & GOLDEN MORNING POLLEN MOTES
  // ---------------------------------------------------------------------------
  buildButterfly(group, helpers, { x: -3.1, y: 1.15, z: -1.6, color: 0xfacc15, phase: 0.4 });
  buildButterfly(group, helpers, { x: 3.25, y: 1.28, z: -1.8, color: 0xf472b6, phase: 1.7 });
  buildButterfly(group, helpers, { x: -1.2, y: 1.05, z: -1.35, color: 0x38bdf8, phase: 2.9 });
  buildButterfly(group, helpers, { x: 1.4, y: 1.18, z: -1.45, color: 0xfb923c, phase: 4.1 });

  const moteGeo = trackGeo(new THREE.SphereGeometry(0.025, 5, 5));
  const moteMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfff3b8,
      transparent: true,
      opacity: 0.66,
      depthWrite: false,
    })
  );
  for (let i = 0; i < 20; i += 1) {
    const m = new THREE.Mesh(moteGeo, moteMat);
    const bx = ((i * 2.13) % 10.6) - 5.3;
    const by = 0.55 + ((i * 0.47) % 2.4);
    const bz = -6.5 + ((i * 1.17) % 5.6);
    m.position.set(bx, by, bz);
    group.add(m);
    pollenMotes.push({
      mesh: m,
      baseX: bx,
      baseY: by,
      baseZ: bz,
      phase: i * 0.85,
      speed: 0.52 + (i % 4) * 0.14,
    });
  }

  // ---------------------------------------------------------------------------
  // ANIMATION LOOP
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    // Swaying banyan crowns, hanging aerial roots, reeds & village lanterns
    for (let i = 0; i < swayNodes.length; i += 1) {
      const sn = swayNodes[i];
      sn.pivot.rotation.z =
        sn.baseRotZ + Math.sin(timeSec * sn.speed + sn.phase) * sn.amp;
      sn.pivot.rotation.x =
        sn.baseRotX + Math.cos(timeSec * (sn.speed * 0.78) + sn.phase) * (sn.amp * 0.5);
    }

    // Wind ripples sweeping continuously across InstancedMesh rice paddies
    for (let i = 0; i < greenStalks.length; i += 1) {
      const st = greenStalks[i];
      const sway = Math.sin(timeSec * 2.2 + st.phase) * 0.18;
      dummy.position.set(st.x, st.y, st.z);
      dummy.rotation.set(0, st.baseRotY, st.baseRotZ + sway);
      dummy.scale.set(st.scaleX, st.scaleY, st.scaleX);
      dummy.updateMatrix();
      greenRiceInst.setMatrixAt(i, dummy.matrix);
    }
    greenRiceInst.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < goldStalks.length; i += 1) {
      const st = goldStalks[i];
      const sway = Math.sin(timeSec * 2.05 + st.phase + 0.5) * 0.21;
      dummy.position.set(st.x, st.y, st.z);
      dummy.rotation.set(0, st.baseRotY, st.baseRotZ + sway);
      dummy.scale.set(st.scaleX, st.scaleY, st.scaleX);
      dummy.updateMatrix();
      goldRiceInst.setMatrixAt(i, dummy.matrix);
    }
    goldRiceInst.instanceMatrix.needsUpdate = true;

    // Gentle lake boat bobbing + paddle sway + wake ring
    boatPivot.position.y = -0.02 + Math.sin(timeSec * 1.45) * 0.026;
    boatPivot.rotation.z = Math.sin(timeSec * 1.1) * 0.045;
    boatPivot.rotation.x = Math.cos(timeSec * 0.9) * 0.025;
    boatPaddlePivot.rotation.z = Math.sin(timeSec * 1.9) * 0.22;
    const wakePhase = (timeSec * 0.42) % 1;
    boatWakeRing.scale.set(1.05 + wakePhase * 0.65, 0.52 + wakePhase * 0.34, 1);
    boatWakeMat.opacity = (1 - wakePhase) * 0.32;

    // Floating lotuses gently riding the water ripples
    for (let i = 0; i < floatingLotuses.length; i += 1) {
      const lf = floatingLotuses[i];
      lf.position.y = -0.028 + Math.sin(timeSec * 1.7 + i * 1.1) * 0.016;
      lf.rotation.y = Math.sin(timeSec * 0.55 + i) * 0.08;
    }

    // Lively Khmer villagers gesturing & talking by the houses
    for (let i = 0; i < villagers.length; i += 1) {
      const v = villagers[i];
      const wave = Math.sin(timeSec * 2.4 + v.phase);
      v.body.position.y = v.baseY + Math.abs(Math.sin(timeSec * 1.7 + v.phase)) * 0.022;
      v.head.rotation.y = Math.sin(timeSec * 1.3 + v.phase) * 0.22;
      v.head.rotation.x = Math.sin(timeSec * 2.1 + v.phase) * 0.06;
      if (v.role === "wave" || v.role === "beckon") {
        v.rightArm.rotation.z = -2.15 + Math.sin(timeSec * 5.2 + v.phase) * 0.38;
        v.rightArm.rotation.x = -0.35;
        v.leftArm.rotation.z = 0.22 + wave * 0.1;
      } else if (v.role === "basket") {
        v.leftArm.rotation.x = -0.68 + wave * 0.18;
        v.rightArm.rotation.x = -0.68 - wave * 0.18;
        v.body.rotation.x = 0.16 + Math.abs(wave) * 0.06;
      } else {
        v.rightArm.rotation.x = -0.62 + wave * 0.35;
        v.rightArm.rotation.z = -0.25 + wave * 0.18;
        v.leftArm.rotation.x = -0.45 - wave * 0.28;
      }
    }

    // 16 jumping fish arching across the lake with splash rings & droplets
    for (let i = 0; i < jumpingFish.length; i += 1) {
      const f = jumpingFish[i];
      const cycle = ((timeSec * f.speed + f.phase) % 1 + 1) % 1;
      const launchX = f.originX - f.leapDirX * (f.leapDist * 0.5);
      const launchZ = f.originZ - f.leapDirZ * (f.leapDist * 0.5);
      const landX = f.originX + f.leapDirX * (f.leapDist * 0.5);
      const landZ = f.originZ + f.leapDirZ * (f.leapDist * 0.5);

      if (cycle < f.activeFrac) {
        const u = cycle / f.activeFrac;
        f.root.visible = true;
        const arcH = 4 * f.peakHeight * u * (1 - u);
        const y = -0.07 + arcH;
        const px = launchX + (landX - launchX) * u;
        const pz = launchZ + (landZ - launchZ) * u;
        f.root.position.set(px, y, pz);

        // Pitch smoothly along parabolic tangent vector
        const vy = 4 * f.peakHeight * (1 - 2 * u);
        const pitchZ = Math.atan2(vy, f.leapDist * 1.15);
        f.root.rotation.set(0, f.leapYaw, pitchZ);

        // Vigorous tail wag & fin flutter mid-air
        f.tailPivot.rotation.y = Math.sin(timeSec * 22 + i * 1.7) * 0.52;
        const finFlap = Math.sin(timeSec * 16 + i) * 0.25;
        f.leftFin.rotation.x = finFlap;
        f.rightFin.rotation.x = -finFlap;
      } else {
        f.root.visible = false;
      }

      // Launch splash ring right after exit (cycle 0 .. 0.36)
      if (cycle < 0.36) {
        const lp = cycle / 0.36;
        f.launchRing.visible = true;
        f.launchRing.scale.setScalar(0.18 + lp * 1.15);
        f.launchRingMat.opacity = (1 - lp) * 0.68;
      } else {
        f.launchRing.visible = false;
      }

      // Landing splash ring right after re-entry (cycle activeFrac .. activeFrac + 0.32)
      const landAge = cycle - f.activeFrac;
      if (landAge >= 0 && landAge < 0.34) {
        const dp = landAge / 0.34;
        f.landRing.visible = true;
        f.landRing.scale.setScalar(0.2 + dp * 1.32);
        f.landRingMat.opacity = (1 - dp) * 0.78;
      } else {
        f.landRing.visible = false;
      }

      // Radial water splash droplets arcing upward on exit and dive
      for (let d = 0; d < f.droplets.length; d += 1) {
        const dr = f.droplets[d];
        const age = dr.isLand ? cycle - f.activeFrac : cycle;
        if (age >= 0 && age < 0.22) {
          const dp = age / 0.22;
          const bx = dr.isLand ? landX : launchX;
          const bz = dr.isLand ? landZ : launchZ;
          const rad = dp * dr.speed;
          dr.mesh.visible = true;
          dr.mesh.position.set(
            bx + Math.cos(dr.ang) * rad,
            -0.02 + 4 * dr.height * dp * (1 - dp),
            bz + Math.sin(dr.ang) * rad
          );
          dr.mat.opacity = (1 - dp) * 0.85;
        } else {
          dr.mesh.visible = false;
        }
      }
    }

    // Articulated wildlife smoothly walking down to drink with expanding water ripples
    for (let i = 0; i < drinkingAnimals.length; i += 1) {
      const entry = drinkingAnimals[i];
      const pose = computeWildlifePoseAtTime(
        entry.characterId,
        "walk_drink",
        timeSec,
        entry.cycleDur,
        entry.seed
      );
      entry.rig.applyPose(pose);

      const drinkStrength = pose.drinkIntensity;
      if (drinkStrength > 0.2) {
        entry.rig.getDrinkContactWorld(drinkWorldVec);
        const pA = (timeSec * 0.9 + i * 0.33) % 1;
        const pB = (timeSec * 0.9 + i * 0.33 + 0.5) % 1;
        entry.ringA.visible = true;
        entry.ringA.position.set(drinkWorldVec.x, -0.036, drinkWorldVec.z);
        entry.ringA.scale.setScalar(0.18 + pA * 1.12);
        entry.matA.opacity = (1 - pA) * 0.65 * Math.min(1, drinkStrength);

        entry.ringB.visible = true;
        entry.ringB.position.set(drinkWorldVec.x, -0.035, drinkWorldVec.z);
        entry.ringB.scale.setScalar(0.18 + pB * 1.12);
        entry.matB.opacity = (1 - pB) * 0.52 * Math.min(1, drinkStrength);
      } else {
        entry.ringA.visible = false;
        entry.ringB.visible = false;
      }
    }

    // Ambient sunlit pollen motes drifting softly above the lake
    for (let i = 0; i < pollenMotes.length; i += 1) {
      const pm = pollenMotes[i];
      pm.mesh.position.set(
        pm.baseX + Math.cos(timeSec * pm.speed * 0.7 + pm.phase) * 0.24,
        pm.baseY + Math.sin(timeSec * pm.speed + pm.phase) * 0.2,
        pm.baseZ
      );
    }
  };

  // Run one initial pose pass so t = 0 shows jumping fish, drinking wildlife, swaying rice immediately
  update(1.4);

  const dispose = (): void => {
    for (let i = 0; i < wildlifeRigs.length; i += 1) {
      wildlifeRigs[i].dispose();
    }
  };

  return { update, dispose };
}
