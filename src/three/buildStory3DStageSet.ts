import * as THREE from "three";
import {
  STORY3D_BACKGROUNDS,
  STORY3D_BACKGROUND_CATALOG,
  type Story3DBackgroundId,
} from "../utils/story3dState";
import {
  buildBananaTree,
  buildButterfly,
  buildFallingLeafField,
  buildFloatingCloud,
  buildKhmerStiltHouse,
  buildLushBush,
  buildMountainRange,
  buildMountainSunbeamShaft,
  buildPixarPineTree,
  buildPixarWindTree,
  buildRicePaddyRows,
  buildSoaringBird,
  buildStageRainField,
  buildSugarPalmTree,
  buildWetRainPuddle,
  buildWindStreakField,
  createEmptyRegistries,
  createFlowingWaterTexture,
  createGrassGroundTexture,
  createWoodPlankTexture,
  tickAnimatedRegistries,
} from "./buildStory3DKhmerProps";
import { buildChineseMarketStage } from "./buildStory3DChineseMarketStage";
import { buildKhmerMarketStage } from "./buildStory3DKhmerMarketStage";
import { buildKoreanMarketStage } from "./buildStory3DKoreanMarketStage";
import { buildEuropeanMarketStage } from "./buildStory3DEuropeanMarketStage";
import { buildAsianMarketStage } from "./buildStory3DAsianMarketStage";
import { buildHighriseMarketStage } from "./buildStory3DHighriseMarketStage";
import { buildKhmerLakesideStage } from "./buildStory3DKhmerLakesideStage";
import { buildKhmerSchoolStage } from "./buildStory3DKhmerSchoolStage";
import { buildKhmerPagodaStage } from "./buildStory3DKhmerPagodaStage";
import { buildDeepJungleStage } from "./buildStory3DKhmerJungleStage";
import { buildDeepJungleVillageLakeStage } from "./buildStory3DKhmerJungleVillageLakeStage";
import {
  buildRiverCourtyardStage,
  type StageInteractiveHit,
} from "./buildStory3DRiverCourtyardStage";
import { buildPlaygroundWildlifeStage } from "./buildStory3DPlaygroundWildlifeStage";
import { buildKhmerAlphabetPlaygroundStage } from "./buildStory3DKhmerAlphabetStage";
import { buildKhmerAlphabetPopupPlaygroundStage } from "./buildStory3DKhmerAlphabetPopupStage";
import { buildKhmerPondPopupPlaygroundStage } from "./buildStory3DKhmerPondPopupStage";
import { buildKhmerSrahPopupPlaygroundStage } from "./buildStory3DKhmerSrahPopupStage";
import { buildKhmerNumbersPopupPlaygroundStage } from "./buildStory3DKhmerNumbersPopupStage";
import { buildKhmerLiteracyPopupPlaygroundStage } from "./buildStory3DKhmerLiteracyPopupStage";
import { buildAZPopupPlaygroundStage } from "./buildStory3DAZPopupStage";
import { buildAncientTempleRiverStage } from "./buildStory3DAncientTempleRiverStage";
import { buildKhmerMillionaireMansionStage } from "./buildStory3DKhmerMillionaireMansionStage";
import { buildKhmerNewYearSangkranStage } from "./buildStory3DKhmerNewYearStage";
import { buildKhmerPchumBenStage } from "./buildStory3DPchumBenStage";
import { buildKhmerBonOmToukStage } from "./buildStory3DBonOmToukStage";
import { buildKhmerMeakBocheaStage } from "./buildStory3DMeakBocheaStage";
import { buildKhmerVisakBocheaStage } from "./buildStory3DVisakBocheaStage";
import { buildKhmerCholPreahVossaStage } from "./buildStory3DCholPreahVossaStage";
import { buildKhmerChenhPreahVossaStage } from "./buildStory3DChenhPreahVossaStage";
import { buildKhmerKathinTeanStage } from "./buildStory3DKathinTeanStage";
import { buildKhmerPhkaPrakPhnomKhsachAbhisekStage } from "./buildStory3DPhkaPrakPhnomKhsachAbhisekStage";
import { buildKhmerRoyalPloughingStage } from "./buildStory3DRoyalPloughingStage";
import { buildKhmerBonDarLeanStage } from "./buildStory3DBonDarLeanStage";
import { buildKhmerChineseNewYearStage } from "./buildStory3DChineseNewYearStage";
import { buildKhmerLeangNeakTaStage } from "./buildStory3DLeangNeakTaStage";
import { buildKhmerSenDontaHousewarmingStage } from "./buildStory3DSenDontaHousewarmingStage";
import { buildKhmerClassroomStage } from "./buildStory3DKhmerClassroomStage";
import { buildKhmerLivingRoomStage } from "./buildStory3DKhmerLivingRoomStage";
import { buildKhmerTrainStationStage } from "./buildStory3DKhmerTrainStationStage";
import { buildLivingNatureSanctuaryStage } from "./buildStory3DLivingNatureSanctuaryStage";
import { buildMusicNatureFestivalStage } from "./buildStory3DMusicNatureStage";

export interface Story3DStageSet {
  group: THREE.Group;
  setBackground: (id: Story3DBackgroundId) => {
    fogColor: number;
    keyLightColor: number;
    keyLightIntensity: number;
    rimLightColor: number;
    hemiSky: number;
    hemiGround: number;
  };
  setDrinkRipples?: (contacts: ReadonlyArray<{ x: number; z: number; strength: number }>) => void;
  setAtmosphere?: (params: { fogDensity: number; sunAzimuthDeg: number; sunElevationDeg: number }) => void;
  updateProximity?: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint?: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  update: (timeSec: number) => void;
  dispose: () => void;
}

function createSkyGradientTexture(top: string, mid: string, bottom: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, top);
    grad.addColorStop(0.54, mid);
    grad.addColorStop(1, bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 4, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTileFloorTexture(baseHex: string, lineHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 4;
    for (let i = 0; i <= 4; i += 1) {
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
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        if ((r + c) % 2 === 0) ctx.fillRect(c * 64 + 4, r * 64 + 4, 56, 56);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

/**
 * Builds stylized procedural animated 3D Khmer backdrop stages for all 11 Story3DBackgroundIds.
 * Each environment is mounted into its own group so switching scenes toggles visibility cleanly
 * with zero geometry rebuilds and full GPU disposal on unmount.
 */
export function buildStory3DStageSet(): Story3DStageSet {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const reg = createEmptyRegistries();
  const helpers = { trackGeo, trackMat, trackTex, reg };

  // Shared curved sky backdrop sphere
  const skyGeo = trackGeo(new THREE.SphereGeometry(28, 24, 16));
  const skyTextures: Record<Story3DBackgroundId, THREE.CanvasTexture> = {} as Record<
    Story3DBackgroundId,
    THREE.CanvasTexture
  >;
  for (const id of STORY3D_BACKGROUNDS) {
    const meta = STORY3D_BACKGROUND_CATALOG[id];
    skyTextures[id] = trackTex(createSkyGradientTexture(meta.skyTop, meta.skyMid, meta.skyBottom));
  }
  const skyMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: skyTextures.angkor_courtyard,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
  group.add(new THREE.Mesh(skyGeo, skyMat));

  // Shared circular stage ground plane + textures
  const floorGeo = trackGeo(new THREE.CircleGeometry(15, 48));
  const stoneTex = trackTex(createTileFloorTexture("#6e6253", "#493e33"));
  const palaceTex = trackTex(createTileFloorTexture("#581c28", "#a16207"));
  const studioTex = trackTex(createTileFloorTexture("#1c2435", "#2d3a54"));
  const riceGroundTex = trackTex(createGrassGroundTexture("#6f9931", "#4d7222"));
  const villageGroundTex = trackTex(createGrassGroundTexture("#7a8a43", "#9b8155"));
  const forestGroundTex = trackTex(createGrassGroundTexture("#2d6340", "#1e472d"));
  const meadowGroundTex = trackTex(createGrassGroundTexture("#5da340", "#3d7a2b"));
  const rainyGroundTex = trackTex(createGrassGroundTexture("#3d573a", "#4e4637"));
  const woodDeckTex = trackTex(createWoodPlankTexture("#7a4e2d", "#412714"));
  woodDeckTex.repeat.set(2, 2);
  const woodWallTex = trackTex(createWoodPlankTexture("#6d4426", "#3d2312"));
  woodWallTex.repeat.set(2, 1);

  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.08,
      map: stoneTex,
    })
  );
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0;
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  const stageGroups: Record<Story3DBackgroundId, THREE.Group> = {} as Record<
    Story3DBackgroundId,
    THREE.Group
  >;
  const swayingLanterns: THREE.Object3D[] = [];
  const floatingLotuses: THREE.Object3D[] = [];
  const swayingBamboo: Array<{ pivot: THREE.Object3D; phase: number; baseZ: number }> = [];
  const fireflies: Array<{ mesh: THREE.Object3D; baseY: number; phase: number; radius: number }> = [];
  const pulsingMeshes: Array<{ mesh: THREE.Mesh; baseScale: number; phase: number }> = [];
  const driftingMistLayers: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    baseOpacity: number;
    baseX: number;
    baseY: number;
    baseZ: number;
    speed: number;
    driftAmp: number;
    phase: number;
  }> = [];
  let dawnSunDiscMesh: THREE.Mesh | null = null;
  let dawnSunHaloMesh: THREE.Mesh | null = null;
  let forestSunDiscMesh: THREE.Mesh | null = null;
  let forestSunHaloMesh: THREE.Mesh | null = null;
  const dawnDustMotes: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
  }> = [];
  const swayingReeds: Array<{ pivot: THREE.Object3D; baseZ: number; phase: number }> = [];
  const drinkRippleSlots: Array<{
    ringA: THREE.Mesh;
    matA: THREE.MeshBasicMaterial;
    ringB: THREE.Mesh;
    matB: THREE.MeshBasicMaterial;
    x: number;
    z: number;
    strength: number;
  }> = [];

  // Shared materials
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.3, metalness: 0.85 }));
  const sandstoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8e7962, roughness: 0.92, metalness: 0.04 }));
  const darkRockMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.95, metalness: 0.04 }));
  const lanternGlowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047 }));
  const redSilkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72, metalness: 0.1 }));
  const bambooMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f7d4c, roughness: 0.72, metalness: 0.04 }));
  const lotusPetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55, metalness: 0.05 }));
  const lilyPadMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78, metalness: 0.05 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.86, metalness: 0.04 }));
  const woodWallMat = trackMat(new THREE.MeshStandardMaterial({ map: woodWallTex, color: 0xffffff, roughness: 0.86 }));
  const palmTrunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.92 }));
  const palmFrondMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.78 }));
  const palmFruitMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2f2f, roughness: 0.82 }));
  const bananaStemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.82 }));
  const bananaLeafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.62 }));
  const bushMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.84 }));
  const flowerYellowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047 }));
  const flowerPinkMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
  const riceGoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.88 }));
  const riceGreenMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.85 }));
  const clayMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.75 }));

  const addLantern = (parent: THREE.Group, x: number, y: number, z: number): void => {
    const holder = new THREE.Group();
    holder.position.set(x, y, z);
    const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.11, 0.28, 10)), lanternGlowMat);
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.1, 10)), redSilkMat);
    cap.position.y = 0.17;
    holder.add(body, cap);
    parent.add(holder);
    swayingLanterns.push(holder);
  };

  const buildPrangTower = (parent: THREE.Group, x: number, z: number, heightScale: number): void => {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.9, 1.75)), sandstoneMat);
    base.position.y = 0.45;
    t.add(base);
    const baseTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.14, 1.9)), goldMat);
    baseTrim.position.y = 0.88;
    t.add(baseTrim);
    const levels = 4;
    for (let i = 0; i < levels; i += 1) {
      const s = (1.28 - i * 0.22) * heightScale;
      const tierY = 1.0 + i * 0.62 * heightScale;
      const tier = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(s * 0.72, s * 0.96, 0.56 * heightScale, 8)),
        sandstoneMat
      );
      tier.position.y = tierY;
      t.add(tier);
      const cornice = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(s * 0.88, s * 0.78, 0.11 * heightScale, 8)),
        i % 2 === 0 ? sandstoneMat : goldMat
      );
      cornice.position.y = tierY + 0.3 * heightScale;
      t.add(cornice);
    }
    const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28 * heightScale, 0.95 * heightScale, 8)), goldMat);
    spire.position.y = 1.0 + levels * 0.62 * heightScale + 0.2;
    t.add(spire);
    parent.add(t);
  };

  // 1. ANGKOR COURTYARD (Upgraded with animated sugar palms, tropical shrubs & birds)
  {
    const g = new THREE.Group();
    buildPrangTower(g, 0, -5.6, 1.45);
    buildPrangTower(g, -2.9, -6.1, 1.05);
    buildPrangTower(g, 2.9, -6.1, 1.05);
    const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 0.58, 0.42)), sandstoneMat);
    wall.position.set(0, 0.29, -3.2);
    g.add(wall);
    const wallCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.65, 0.08, 0.52)), goldMat);
    wallCap.position.set(0, 0.61, -3.2);
    g.add(wallCap);
    for (const bx of [-2.8, 2.8]) {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 2.65, 8)), woodMat);
      pole.position.set(bx, 1.32, -1.6);
      g.add(pole);
      const arm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.06, 0.38)), goldMat);
      arm.position.set(bx, 2.5, -1.44);
      g.add(arm);
      addLantern(g, bx, 2.28, -1.32);
    }
    buildSugarPalmTree(g, helpers, { x: -4.8, z: -5.4, scale: 1.05, leanZ: 0.06, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
    buildSugarPalmTree(g, helpers, { x: 4.9, z: -5.1, scale: 1.12, leanZ: -0.05, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
    buildLushBush(g, helpers, { x: -3.9, z: -2.6, scale: 1.1, foliageMat: bushMat, flowerMat: flowerYellowMat });
    buildLushBush(g, helpers, { x: 3.9, z: -2.6, scale: 1.1, foliageMat: bushMat, flowerMat: flowerPinkMat });
    buildFloatingCloud(g, helpers, { baseX: -3.2, y: 4.8, z: -11, scale: 1.05, color: 0xfde68a, speed: 0.012, phase: 0.2 });
    buildSoaringBird(g, helpers, { radius: 4.5, y: 3.9, z: -7.5, speed: 0.32, phase: 0.4, color: 0x2e2330 });
    buildSoaringBird(g, helpers, { radius: 5.2, y: 4.3, z: -8.2, speed: 0.28, phase: 2.1, color: 0x2e2330 });
    stageGroups.angkor_courtyard = g;
    group.add(g);
  }

  // 2. LOTUS POND (Animated flowing shimmer water, expanding ripples, swaying plants & butterflies)
  {
    const g = new THREE.Group();
    const pondTex = trackTex(createFlowingWaterTexture("#0b6478", "#1f8ba0", "#99f6e4"));
    pondTex.repeat.set(3, 3);
    reg.scrollingTextures.push({ tex: pondTex, speedX: 0.035, speedY: 0.018 });

    const waterDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(13, 48)),
      trackMat(new THREE.MeshStandardMaterial({ map: pondTex, color: 0xffffff, roughness: 0.16, metalness: 0.42 }))
    );
    waterDisc.rotation.x = -Math.PI / 2;
    waterDisc.position.y = 0.01;
    g.add(waterDisc);

    // Expanding animated concentric ripple rings
    for (let i = 0; i < 3; i += 1) {
      const ripple = new THREE.Mesh(
        trackGeo(new THREE.RingGeometry(0.95, 1.02, 48)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.3, side: THREE.DoubleSide }))
      );
      ripple.rotation.x = -Math.PI / 2;
      ripple.position.y = 0.022;
      g.add(ripple);
      reg.rippleRings.push({ mesh: ripple, phase: i * 0.33, minScale: 3.4, maxScale: 6.2, baseOpacity: 0.32 });
    }

    const deckMat = trackMat(new THREE.MeshStandardMaterial({ map: woodDeckTex, color: 0xffffff, roughness: 0.82, metalness: 0.05 }));
    const deck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.45, 3.65, 0.14, 36)), deckMat);
    deck.position.set(0, -0.02, 0);
    g.add(deck);
    const deckRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.48, 0.07, 8, 48)), woodMat);
    deckRim.rotation.x = Math.PI / 2;
    deckRim.position.y = 0.04;
    g.add(deckRim);

    const bridgeGroup = new THREE.Group();
    bridgeGroup.position.set(0, -0.15, -4.6);
    bridgeGroup.add(new THREE.Mesh(trackGeo(new THREE.TorusGeometry(2.65, 0.16, 8, 28, Math.PI)), woodMat));
    const handRail = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(2.65, 0.065, 8, 28, Math.PI)), redSilkMat);
    handRail.position.y = 0.52;
    bridgeGroup.add(handRail);
    for (let i = 0; i <= 8; i += 1) {
      const ang = (i / 8) * Math.PI;
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 0.56, 6)), woodMat);
      post.position.set(Math.cos(ang) * 2.65, Math.sin(ang) * 2.65 + 0.28, 0);
      bridgeGroup.add(post);
    }
    g.add(bridgeGroup);

    const petalGeo = trackGeo(new THREE.SphereGeometry(0.13, 8, 8));
    for (const [lx, lz] of [
      [-2.75, -1.65],
      [-1.95, -2.95],
      [2.25, -2.65],
      [3.1, -1.35],
      [-3.55, 0.65],
      [3.45, 0.85],
      [0.35, -3.25],
    ]) {
      const lotGroup = new THREE.Group();
      lotGroup.position.set(lx, 0.045, lz);
      lotGroup.add(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 16)), lilyPadMat));
      for (let p = 0; p < 6; p += 1) {
        const a = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(petalGeo, lotusPetalMat);
        petal.scale.set(0.65, 1.35, 0.42);
        petal.position.set(Math.cos(a) * 0.14, 0.12, Math.sin(a) * 0.14);
        petal.rotation.y = -a;
        petal.rotation.z = 0.52;
        lotGroup.add(petal);
      }
      const core = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 8)), lanternGlowMat);
      core.position.y = 0.14;
      lotGroup.add(core);
      g.add(lotGroup);
      floatingLotuses.push(lotGroup);
    }
    for (const lx of [-2.45, 2.45]) {
      const lp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 1.65, 8)), woodMat);
      lp.position.set(lx, 0.82, -2.7);
      g.add(lp);
      addLantern(g, lx, 1.62, -2.7);
    }
    buildBananaTree(g, helpers, { x: -4.4, z: -3.8, scale: 1.15, stemMat: bananaStemMat, leafMat: bananaLeafMat });
    buildBananaTree(g, helpers, { x: 4.5, z: -3.6, scale: 1.05, stemMat: bananaStemMat, leafMat: bananaLeafMat });
    buildMountainRange(g, helpers, { z: -9.5, nearColor: 0x1e4f5c, farColor: 0x153548, canopyColor: 0x1a5f58 });
    buildButterfly(g, helpers, { x: -2.1, y: 1.3, z: -1.8, color: 0xf472b6, phase: 0.2 });
    buildButterfly(g, helpers, { x: 2.3, y: 1.5, z: -1.4, color: 0xfde047, phase: 1.9 });
    stageGroups.lotus_pond = g;
    group.add(g);
  }

  // 3. PALACE SUNSET (Upgraded with drifting sunset clouds & swaying royal palms)
  {
    const g = new THREE.Group();
    const carpet = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.6, 8.8)), redSilkMat);
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.02, 0);
    g.add(carpet);
    for (const px of [-3.1, -1.8, 1.8, 3.1]) {
      const pillar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.21, 4.4, 14)), goldMat);
      pillar.position.set(px, 2.2, -3.2);
      g.add(pillar);
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.28, 0.56)), redSilkMat);
      plinth.position.set(px, 0.14, -3.2);
      g.add(plinth);
      const capital = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.22, 0.58)), goldMat);
      capital.position.set(px, 3.65, -3.2);
      g.add(capital);
      const bracket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.06, 0.42)), goldMat);
      bracket.position.set(px, 2.75, -2.96);
      g.add(bracket);
      addLantern(g, px, 2.55, -2.75);
    }
    const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.6, 0.35, 0.55)), goldMat);
    beam.position.set(0, 3.85, -3.2);
    g.add(beam);
    const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.4, 0.32, 1.2)), redSilkMat);
    roof.position.set(0, 4.2, -3.2);
    g.add(roof);
    buildSugarPalmTree(g, helpers, { x: -4.9, z: -4.8, scale: 1.0, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
    buildSugarPalmTree(g, helpers, { x: 4.9, z: -4.8, scale: 1.05, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
    buildFloatingCloud(g, helpers, { baseX: 0, y: 5.0, z: -10.5, scale: 1.2, color: 0xfdba74, speed: 0.015 });
    stageGroups.palace_sunset = g;
    group.add(g);
  }

  // 4. BAMBOO MOON (Upgraded with wind-swaying bamboo stalks, mountain silhouette & fireflies)
  {
    const g = new THREE.Group();
    const moon = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.65, 32)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfef3c7, fog: false }))
    );
    moon.position.set(0.4, 3.3, -9.5);
    g.add(moon);
    const moonHalo = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(1.68, 2.35, 32)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.16, fog: false }))
    );
    moonHalo.position.set(0.4, 3.3, -9.55);
    g.add(moonHalo);

    buildMountainRange(g, helpers, { z: -10.5, nearColor: 0x0f2a2b, farColor: 0x0a1e26, canopyColor: 0x164234 });

    const bambooCoords = [-4.2, -3.5, -2.9, -2.3, 2.4, 3.0, 3.7, 4.3];
    const nodeGeo = trackGeo(new THREE.TorusGeometry(0.095, 0.018, 6, 12));
    const nodeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e5631, roughness: 0.7 }));
    for (let i = 0; i < bambooCoords.length; i += 1) {
      const bx = bambooCoords[i];
      const h = 4.6 + (i % 3) * 0.9;
      const stalkGroup = new THREE.Group();
      stalkGroup.position.set(bx, 0, -2.2 - (i % 3) * 0.8);
      const baseZ = (i % 2 === 0 ? 1 : -1) * 0.04;
      stalkGroup.rotation.z = baseZ;
      const stalk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.078, 0.098, h, 8)), bambooMat);
      stalk.position.y = h * 0.5;
      stalkGroup.add(stalk);
      for (let n = 1; n <= 4; n += 1) {
        const ring = new THREE.Mesh(nodeGeo, nodeMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = n * 0.95;
        stalkGroup.add(ring);
      }
      g.add(stalkGroup);
      swayingBamboo.push({ pivot: stalkGroup, phase: i * 0.75, baseZ });
    }
    buildLushBush(g, helpers, { x: -3.2, z: -2.0, scale: 1.0, foliageMat: bushMat });
    buildLushBush(g, helpers, { x: 3.3, z: -2.0, scale: 1.0, foliageMat: bushMat });

    const ffGeo = trackGeo(new THREE.SphereGeometry(0.048, 8, 8));
    const ffMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    for (let i = 0; i < 16; i += 1) {
      const ff = new THREE.Mesh(ffGeo, ffMat);
      const radius = 1.8 + (i % 4) * 0.95;
      const baseY = 0.65 + (i % 5) * 0.42;
      ff.position.set(Math.cos(i) * radius, baseY, -1.2 + Math.sin(i) * 1.4);
      g.add(ff);
      fireflies.push({ mesh: ff, baseY, phase: i * 0.85, radius });
    }
    stageGroups.bamboo_moon = g;
    group.add(g);
  }

  // 5. RICE FIELD (Complete animated Cambodian countryside: rice waves, stilt house + smoke, palms, stream, mountains, clouds, birds, butterflies)
  {
    const g = new THREE.Group();

    // Layered forested mountain range along horizon
    buildMountainRange(g, helpers, { z: -9.8, nearColor: 0x3b7250, farColor: 0x5c8ba0, canopyColor: 0x2f6838 });

    // Flowing irrigation stream curving behind the actors
    const streamTex = trackTex(createFlowingWaterTexture("#0ea5e9", "#7dd3fc", "#f0f9ff"));
    streamTex.repeat.set(6, 1);
    reg.scrollingTextures.push({ tex: streamTex, speedX: 0.24, speedY: 0 });
    const streamMat = trackMat(
      new THREE.MeshStandardMaterial({ map: streamTex, color: 0xffffff, roughness: 0.2, metalness: 0.35 })
    );
    const stream = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(18, 1.35)), streamMat);
    stream.rotation.x = -Math.PI / 2;
    stream.position.set(0, 0.025, -3.1);
    g.add(stream);

    // Small wooden footbridge spanning the irrigation stream
    const plank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.12, 1.65)), woodMat);
    plank.position.set(1.55, 0.12, -3.1);
    g.add(plank);
    for (const bx of [0.8, 2.3]) {
      const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.08, 1.65)), woodMat);
      rail.position.set(bx, 0.56, -3.1);
      g.add(rail);
      for (const bz of [-3.75, -2.45]) {
        const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.52, 0.07)), woodMat);
        post.position.set(bx, 0.32, bz);
        g.add(post);
      }
    }

    // Swaying golden-emerald rice paddy fields left and right
    buildRicePaddyRows(g, helpers, {
      patches: [
        { x: -5.2, z: -2.0, cols: 7, rows: 5 },
        { x: 2.3, z: -2.0, cols: 8, rows: 5 },
        { x: -4.8, z: -5.6, cols: 6, rows: 4 },
        { x: 2.6, z: -5.8, cols: 6, rows: 4 },
      ],
      goldMat: riceGoldMat,
      greenMat: riceGreenMat,
    });

    // Authentic Khmer wooden stilt house slightly left-back so Apsara crown has clean sky silhouette
    buildKhmerStiltHouse(g, helpers, {
      x: -2.05,
      z: -6.1,
      rotY: 0.28,
      scale: 0.98,
      roofColor: 0xb78846,
      wallMat: woodWallMat,
      woodMat,
      glowMat: lanternGlowMat,
      goldMat,
      withSmoke: true,
    });

    // 4 Swaying Sugar Palm Trees with full visible sunburst crowns
    for (const [px, pz, s, lean] of [
      [-4.1, -5.0, 0.96, 0.06],
      [-0.25, -6.9, 0.88, -0.04],
      [2.85, -5.6, 1.0, -0.06],
      [4.65, -4.6, 0.88, 0.05],
    ] as const) {
      buildSugarPalmTree(g, helpers, {
        x: px,
        z: pz,
        scale: s,
        leanZ: lean,
        trunkMat: palmTrunkMat,
        frondMat: palmFrondMat,
        fruitMat: palmFruitMat,
      });
    }

    // Banana trees & flowering bushes placed wide to frame the actors cleanly
    buildBananaTree(g, helpers, { x: -4.2, z: -4.2, scale: 1.05, stemMat: bananaStemMat, leafMat: bananaLeafMat });
    buildBananaTree(g, helpers, { x: 3.9, z: -4.0, scale: 0.98, stemMat: bananaStemMat, leafMat: bananaLeafMat });
    buildLushBush(g, helpers, { x: -2.85, z: -2.15, scale: 0.95, foliageMat: bushMat, flowerMat: flowerYellowMat });
    buildLushBush(g, helpers, { x: 2.95, z: -2.15, scale: 1.0, foliageMat: bushMat, flowerMat: flowerPinkMat });

    // Drifting clouds, soaring birds & butterflies
    buildFloatingCloud(g, helpers, { baseX: -2.5, y: 4.5, z: -10.5, scale: 1.1, speed: 0.018, phase: 0.1 });
    buildFloatingCloud(g, helpers, { baseX: 2.8, y: 4.9, z: -11.5, scale: 1.25, speed: 0.014, phase: 0.55 });
    buildSoaringBird(g, helpers, { radius: 4.8, y: 3.7, z: -7.2, speed: 0.35, phase: 0.2 });
    buildSoaringBird(g, helpers, { radius: 5.5, y: 4.1, z: -7.8, speed: 0.3, phase: 2.0 });
    buildSoaringBird(g, helpers, { radius: 4.2, y: 3.5, z: -6.8, speed: 0.38, phase: 4.1 });
    buildButterfly(g, helpers, { x: -1.8, y: 1.1, z: -1.4, color: 0xfacc15, phase: 0.5 });
    buildButterfly(g, helpers, { x: 2.1, y: 1.35, z: -1.3, color: 0xfb7185, phase: 2.2 });

    stageGroups.rice_field = g;
    group.add(g);
  }

  // 6. KHMER VILLAGE (NEW: Two wooden stilt houses, smoke, flowing creek, sugar palms, banana trees, rice corner, mountains, birds)
  {
    const g = new THREE.Group();

    buildMountainRange(g, helpers, { z: -10.2, nearColor: 0x2f6845, farColor: 0x4f7d99, canopyColor: 0x245937 });

    // Two detailed elevated Khmer wooden stilt houses framing the village lane
    buildKhmerStiltHouse(g, helpers, {
      x: -2.75,
      z: -5.4,
      rotY: 0.36,
      scale: 1.08,
      roofColor: 0xb45309,
      wallMat: woodWallMat,
      woodMat,
      glowMat: lanternGlowMat,
      goldMat,
      withSmoke: true,
    });
    buildKhmerStiltHouse(g, helpers, {
      x: 2.85,
      z: -5.9,
      rotY: -0.34,
      scale: 0.96,
      roofColor: 0x9a3412,
      wallMat: woodWallMat,
      woodMat,
      glowMat: lanternGlowMat,
      goldMat,
      withSmoke: false,
    });

    // Dirt courtyard village path
    const path = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(3.2, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xb08f62, roughness: 0.96 }))
    );
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.012, -1.5);
    g.add(path);

    // Traditional Cambodian clay water jar (ពាងទឹក) beside the left house
    const jar = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 12, 10)), clayMat);
    jar.position.set(-1.35, 0.28, -3.55);
    jar.scale.set(1, 1.15, 1);
    g.add(jar);
    const jarRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.16, 0.035, 8, 16)), clayMat);
    jarRim.rotation.x = Math.PI / 2;
    jarRim.position.set(-1.35, 0.56, -3.55);
    g.add(jarRim);

    // Flowing village stream winding along the rear right edge
    const creekTex = trackTex(createFlowingWaterTexture("#0284c7", "#38bdf8", "#e0f2fe"));
    creekTex.repeat.set(5, 1);
    reg.scrollingTextures.push({ tex: creekTex, speedX: 0.22, speedY: 0 });
    const creek = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(16, 1.25)),
      trackMat(new THREE.MeshStandardMaterial({ map: creekTex, color: 0xffffff, roughness: 0.18, metalness: 0.35 }))
    );
    creek.rotation.x = -Math.PI / 2;
    creek.position.set(0, 0.022, -3.2);
    g.add(creek);

    // Bamboo/wooden courtyard fence rails
    for (const side of [-1, 1]) {
      const fx = side * 3.2;
      const railTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.06, 0.06)), woodMat);
      railTop.position.set(fx, 0.55, -2.25);
      const railBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.06, 0.06)), woodMat);
      railBot.position.set(fx, 0.28, -2.25);
      g.add(railTop, railBot);
      for (const px of [-1.1, 0, 1.1]) {
        const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.05, 0.72, 6)), woodMat);
        post.position.set(fx + px, 0.36, -2.25);
        g.add(post);
      }
      addLantern(g, side * 1.9, 0.92, -2.25);
    }

    // Swaying sugar palms, banana trees, flowering bushes & patch of rice
    buildSugarPalmTree(g, helpers, { x: -4.8, z: -4.5, scale: 0.96, leanZ: 0.06, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
    buildSugarPalmTree(g, helpers, { x: 0.15, z: -6.9, scale: 0.92, leanZ: -0.04, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
    buildSugarPalmTree(g, helpers, { x: 4.85, z: -4.4, scale: 0.94, leanZ: -0.06, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
    buildBananaTree(g, helpers, { x: -4.35, z: -3.9, scale: 1.02, stemMat: bananaStemMat, leafMat: bananaLeafMat });
    buildBananaTree(g, helpers, { x: 4.35, z: -3.8, scale: 0.98, stemMat: bananaStemMat, leafMat: bananaLeafMat });
    buildLushBush(g, helpers, { x: -2.15, z: -2.0, scale: 1.0, foliageMat: bushMat, flowerMat: flowerPinkMat });
    buildLushBush(g, helpers, { x: 2.25, z: -2.0, scale: 1.0, foliageMat: bushMat, flowerMat: flowerYellowMat });
    buildRicePaddyRows(g, helpers, {
      patches: [{ x: 3.05, z: -1.6, cols: 5, rows: 3 }, { x: -4.75, z: -1.6, cols: 5, rows: 3 }],
      goldMat: riceGoldMat,
      greenMat: riceGreenMat,
    });

    buildFloatingCloud(g, helpers, { baseX: -1.5, y: 4.8, z: -11, scale: 1.15, speed: 0.016, phase: 0.1 });
    buildFloatingCloud(g, helpers, { baseX: 3.4, y: 4.5, z: -10.5, scale: 0.95, speed: 0.02, phase: 0.65 });
    buildSoaringBird(g, helpers, { radius: 5.2, y: 4.0, z: -7.5, speed: 0.34, phase: 0.8 });
    buildSoaringBird(g, helpers, { radius: 4.6, y: 4.3, z: -8.0, speed: 0.3, phase: 3.2 });
    buildButterfly(g, helpers, { x: -1.5, y: 1.15, z: -1.5, color: 0xfef08a, phase: 0.9 });
    buildButterfly(g, helpers, { x: 1.7, y: 1.25, z: -1.3, color: 0xf472b6, phase: 2.8 });

    stageGroups.khmer_village = g;
    group.add(g);
  }

  // 7. MOUNTAIN & WATERFALL (NEW: Forested Kulen mountains, animated cascading waterfall, flowing river, mist spray, tropical foliage, bridge & butterflies)
  {
    const g = new THREE.Group();

    // Lush forested mountains wrapping the horizon
    buildMountainRange(g, helpers, { z: -8.6, nearColor: 0x1e5c40, farColor: 0x3b6e78, canopyColor: 0x174f32 });

    // Organic stacked sandstone cliff & mossy boulders flanking the waterfall
    const mossyRockMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b5949, roughness: 0.96, metalness: 0.02 }));
    const cliffRockGeo = trackGeo(new THREE.DodecahedronGeometry(1, 1));
    for (const [cx, cy, cz, sx, sy, sz, isMoss] of [
      [0, 1.9, -6.5, 2.35, 2.2, 1.35, false],
      [-1.75, 2.1, -5.8, 1.25, 2.1, 1.25, false],
      [1.75, 2.05, -5.8, 1.3, 2.05, 1.25, false],
      [-1.85, 3.65, -5.9, 1.15, 0.55, 1.0, true],
      [1.85, 3.6, -5.9, 1.2, 0.55, 1.0, true],
      [-2.8, 0.75, -4.6, 1.1, 0.85, 0.95, true],
      [2.85, 0.8, -4.6, 1.15, 0.9, 0.95, true],
      [-1.4, 0.55, -4.8, 0.78, 0.55, 0.75, false],
      [1.45, 0.55, -4.8, 0.82, 0.6, 0.75, false],
    ] as const) {
      const rock = new THREE.Mesh(cliffRockGeo, isMoss ? mossyRockMat : darkRockMat);
      rock.position.set(cx, cy, cz);
      rock.scale.set(sx, sy, sz);
      g.add(rock);
    }

    // Animated cascading waterfall sheet (scrolling downward Y!)
    const fallTex = trackTex(createFlowingWaterTexture("#0284c7", "#67e8f9", "#ffffff"));
    fallTex.repeat.set(1, 3);
    reg.scrollingTextures.push({ tex: fallTex, speedX: 0, speedY: 1.35 });
    const fallMat = trackMat(
      new THREE.MeshBasicMaterial({ map: fallTex, color: 0xffffff, transparent: true, opacity: 0.9 })
    );
    const waterfall = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.78, 3.85)), fallMat);
    waterfall.position.set(0, 1.9, -5.18);
    g.add(waterfall);

    // Frothy white crest along the waterfall lip
    const crestGeo = trackGeo(new THREE.SphereGeometry(0.28, 8, 7));
    const crestMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.85 }));
    for (let i = -2; i <= 2; i += 1) {
      const crest = new THREE.Mesh(crestGeo, crestMat);
      crest.position.set(i * 0.34, 3.72, -5.15);
      crest.scale.set(1.15, 0.65, 0.85);
      g.add(crest);
    }

    // Animated rising mist spray puffs at waterfall plunge pool
    const mistGeo = trackGeo(new THREE.SphereGeometry(0.42, 8, 8));
    for (let i = 0; i < 6; i += 1) {
      const mistMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.28 }));
      const mist = new THREE.Mesh(mistGeo, mistMat);
      g.add(mist);
      reg.mistPuffs.push({
        mesh: mist,
        baseX: (i - 2.5) * 0.42,
        baseY: 0.14,
        baseZ: -4.72,
        phase: i * 0.17,
      });
    }

    // Flowing turquoise river flowing forward beneath the cliff
    const riverTex = trackTex(createFlowingWaterTexture("#0f766e", "#2dd4bf", "#ecfeff"));
    riverTex.repeat.set(4, 2);
    reg.scrollingTextures.push({ tex: riverTex, speedX: 0, speedY: -0.35 });
    const river = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(16, 4.2)),
      trackMat(new THREE.MeshStandardMaterial({ map: riverTex, color: 0xffffff, roughness: 0.14, metalness: 0.4 }))
    );
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, 0.02, -3.5);
    g.add(river);

    // Riverside wooden viewing deck so actors stay firmly grounded
    const deck = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.55, 3.75, 0.14, 36)),
      trackMat(new THREE.MeshStandardMaterial({ map: woodDeckTex, color: 0xffffff, roughness: 0.85 }))
    );
    deck.position.set(0, -0.02, 0.2);
    g.add(deck);

    // Expanding plunge ripples
    for (let i = 0; i < 2; i += 1) {
      const ring = new THREE.Mesh(
        trackGeo(new THREE.RingGeometry(0.65, 0.72, 32)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0x99f6e4, transparent: true, opacity: 0.4, side: THREE.DoubleSide }))
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.032, -4.45);
      g.add(ring);
      reg.rippleRings.push({ mesh: ring, phase: i * 0.5, minScale: 1.0, maxScale: 3.1, baseOpacity: 0.42 });
    }

    // Lush swaying tropical plants, sugar palms, banana trees & flowers framing left and right
    buildSugarPalmTree(g, helpers, { x: -4.25, z: -4.8, scale: 0.94, leanZ: 0.08, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
    buildSugarPalmTree(g, helpers, { x: 4.25, z: -4.7, scale: 0.96, leanZ: -0.08, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
    buildBananaTree(g, helpers, { x: -3.65, z: -2.6, scale: 1.08, stemMat: bananaStemMat, leafMat: bananaLeafMat });
    buildBananaTree(g, helpers, { x: 3.7, z: -2.5, scale: 1.05, stemMat: bananaStemMat, leafMat: bananaLeafMat });
    buildLushBush(g, helpers, { x: -3.45, z: -1.65, scale: 1.1, foliageMat: bushMat, flowerMat: flowerPinkMat });
    buildLushBush(g, helpers, { x: 3.45, z: -1.7, scale: 1.1, foliageMat: bushMat, flowerMat: flowerYellowMat });
    buildLushBush(g, helpers, { x: -2.05, z: 3.78 - 0.1, scale: 0.85, foliageMat: bushMat });
    buildLushBush(g, helpers, { x: 2.05, z: 3.75 - 0.1, scale: 0.85, foliageMat: bushMat });

    buildFloatingCloud(g, helpers, { baseX: -2.2, y: 4.9, z: -10.5, scale: 1.2, speed: 0.015, phase: 0.25 });
    buildSoaringBird(g, helpers, { radius: 4.8, y: 4.2, z: -7.6, speed: 0.32, phase: 0.6 });
    buildButterfly(g, helpers, { x: -1.8, y: 1.15, z: -1.7, color: 0x38bdf8, phase: 0.3 });
    buildButterfly(g, helpers, { x: 1.9, y: 1.4, z: -1.5, color: 0xfde047, phase: 1.8 });
    buildButterfly(g, helpers, { x: 0.3, y: 1.6, z: -2.2, color: 0xf472b6, phase: 3.4 });

    stageGroups.mountain_waterfall = g;
    group.add(g);
  }

  // 8. STUDIO NIGHT (Subtle animated pulsing rings)
  {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.2, 0.055, 10, 64)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b }))
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.025;
    g.add(ring);
    pulsingMeshes.push({ mesh: ring, baseScale: 1, phase: 0 });

    const outerRing = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(4.3, 0.032, 10, 64)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
    );
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 0.02;
    g.add(outerRing);
    pulsingMeshes.push({ mesh: outerRing, baseScale: 1, phase: 1.6 });

    const backdropArch = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.9, 0.06, 10, 48, Math.PI)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.72 }))
    );
    backdropArch.position.set(0, 0, -3.5);
    g.add(backdropArch);

    const centerGlow = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(2.15, 36)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.09 }))
    );
    centerGlow.rotation.x = -Math.PI / 2;
    centerGlow.position.y = 0.015;
    g.add(centerGlow);

    stageGroups.studio_night = g;
    group.add(g);
  }

  // 9. MISTY DAWN LAKE (Pixar-style golden morning shoreline for wildlife walk & drink scenes)
  {
    const g = new THREE.Group();

    // Soft radial golden mist sprite texture (reusable for morning fog layers & sun halo)
    const mistCanvas = document.createElement("canvas");
    mistCanvas.width = 256;
    mistCanvas.height = 128;
    const mctx = mistCanvas.getContext("2d");
    if (mctx) {
      mctx.clearRect(0, 0, 256, 128);
      const mg = mctx.createRadialGradient(128, 64, 12, 128, 64, 118);
      mg.addColorStop(0, "rgba(255, 240, 206, 0.56)");
      mg.addColorStop(0.45, "rgba(252, 224, 178, 0.28)");
      mg.addColorStop(1, "rgba(255, 232, 194, 0)");
      mctx.fillStyle = mg;
      mctx.fillRect(0, 0, 256, 128);
    }
    const mistTex = trackTex(new THREE.CanvasTexture(mistCanvas));
    mistTex.colorSpace = THREE.SRGBColorSpace;

    // Warm golden sunrise glow & sun disc resting low above distant mountains
    const sunHalo = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(14, 7.5)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: mistTex,
          color: 0xffd79a,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          fog: false,
        })
      )
    );
    sunHalo.position.set(0.6, 2.35, -14.8);
    dawnSunHaloMesh = sunHalo;
    g.add(sunHalo);

    const sunDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.55, 40)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false }))
    );
    sunDisc.position.set(0.6, 2.25, -14.9);
    dawnSunDiscMesh = sunDisc;
    g.add(sunDisc);

    // Distant hazy golden-blue mountain silhouettes framing the morning lake
    buildMountainRange(g, helpers, {
      z: -12.6,
      nearColor: 0x5c7279,
      farColor: 0x8b95a0,
      canopyColor: 0x4b6a58,
    });

    // Wide calm reflective lake water surface sitting just beneath the grassy bank (y = -0.025)
    const lakeWaterTex = trackTex(createFlowingWaterTexture("#336f82", "#5fa3b2", "#fde9be"));
    lakeWaterTex.repeat.set(5, 5);
    reg.scrollingTextures.push({ tex: lakeWaterTex, speedX: 0.012, speedY: 0.008 });

    const lakeWaterMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: lakeWaterTex,
        color: 0xfff6e5,
        roughness: 0.14,
        metalness: 0.48,
      })
    );
    const lakeWater = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(24, 64)), lakeWaterMat);
    lakeWater.rotation.x = -Math.PI / 2;
    lakeWater.position.y = -0.025;
    lakeWater.receiveShadow = true;
    g.add(lakeWater);

    // Warm golden sunrise reflection shimmer path stretched across the distant water
    const shimmerCanvas = document.createElement("canvas");
    shimmerCanvas.width = 128;
    shimmerCanvas.height = 256;
    const sctx = shimmerCanvas.getContext("2d");
    if (sctx) {
      sctx.clearRect(0, 0, 128, 256);
      const sg = sctx.createLinearGradient(0, 0, 0, 256);
      sg.addColorStop(0, "rgba(255, 224, 150, 0.55)");
      sg.addColorStop(0.55, "rgba(255, 210, 130, 0.22)");
      sg.addColorStop(1, "rgba(255, 210, 130, 0)");
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 128, 256);
      sctx.fillStyle = "rgba(255, 245, 210, 0.35)";
      for (let i = 0; i < 24; i += 1) {
        const y = 8 + i * 10;
        const w = 18 + ((i * 37) % 72);
        const x = 64 - w * 0.5 + Math.sin(i * 1.9) * 14;
        sctx.fillRect(x, y, w, 2.5);
      }
    }
    const shimmerTex = trackTex(new THREE.CanvasTexture(shimmerCanvas));
    shimmerTex.colorSpace = THREE.SRGBColorSpace;
    const sunShimmer = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(5.6, 11.5)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: shimmerTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      )
    );
    sunShimmer.rotation.x = -Math.PI / 2;
    sunShimmer.position.set(0.6, -0.015, -7.8);
    g.add(sunShimmer);

    // Sculpted mossy shoreline bank peninsula (y = 0 flush for hooves; curved water edge at z ≈ 0.62)
    const bankShape = new THREE.Shape();
    bankShape.moveTo(-6.8, -4.4);
    bankShape.quadraticCurveTo(-5.8, -1.7, -4.2, -0.35);
    bankShape.quadraticCurveTo(-2.6, 0.52, 0, 0.36);
    bankShape.quadraticCurveTo(2.7, 0.5, 4.3, -0.32);
    bankShape.quadraticCurveTo(5.9, -1.65, 6.8, -4.4);
    bankShape.quadraticCurveTo(0, -5.2, -6.8, -4.4);

    const bankGeo = trackGeo(
      new THREE.ExtrudeGeometry(bankShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.16,
        bevelThickness: 0.05,
      })
    );
    // Rotate so shape X stays X, shape Y maps to world +Z, top beveled face sits flush at y = 0.0!
    bankGeo.rotateX(Math.PI / 2);
    bankGeo.translate(0, -0.05, 0);

    const wetShoreGeo = trackGeo(
      new THREE.ExtrudeGeometry(bankShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.28,
        bevelThickness: 0.04,
      })
    );
    wetShoreGeo.rotateX(Math.PI / 2);
    wetShoreGeo.translate(0, -0.045, 0);

    const dawnBankTex = trackTex(createGrassGroundTexture("#5f8342", "#7c6b43"));
    dawnBankTex.repeat.set(0.35, 0.35);
    const bankMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: dawnBankTex,
        color: 0xe6e0c2,
        roughness: 0.9,
        metalness: 0.03,
      })
    );
    const wetShoreMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6b5c43,
        roughness: 0.42,
        metalness: 0.08,
      })
    );
    const bankMesh = new THREE.Mesh(bankGeo, bankMat);
    bankMesh.receiveShadow = true;
    // Note: bankShape had positive Y ≈ 0.6 where water meets bank, and rotateX(+PI/2) flips Y -> +Z!
    // So animals walking from z ≈ -0.9 toward z ≈ 0.05–0.12 stay on the bank, while drink tip reaches z ≈ 0.72–1.2 over water!
    g.add(bankMesh);

    const wetShoreMesh = new THREE.Mesh(wetShoreGeo, wetShoreMat);
    wetShoreMesh.receiveShadow = true;
    g.add(wetShoreMesh);

    // Smooth mossy shoreline stones flanking left/right edge (kept clear of center drinking zone!)
    const shoreStoneGeo = trackGeo(new THREE.DodecahedronGeometry(0.28, 1));
    const shoreStoneMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x6c726b, roughness: 0.76, metalness: 0.06 })
    );
    const wetStoneMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x4b584d, roughness: 0.38, metalness: 0.12 })
    );
    for (const [sx, sy, sz, scx, scy, scz, wet] of [
      [-2.55, 0.02, 0.56, 1.35, 0.52, 0.95, true],
      [-3.15, 0.08, 0.25, 1.05, 0.68, 0.9, false],
      [-2.05, -0.01, 0.74, 0.75, 0.35, 0.65, true],
      [2.6, 0.03, 0.54, 1.4, 0.55, 1.0, true],
      [3.22, 0.1, 0.22, 1.15, 0.72, 0.9, false],
      [2.05, -0.01, 0.78, 0.82, 0.36, 0.7, true],
      [-3.85, 0.05, -0.35, 1.5, 0.65, 1.1, false],
      [3.95, 0.06, -0.4, 1.45, 0.68, 1.05, false],
    ] as const) {
      const rock = new THREE.Mesh(shoreStoneGeo, wet ? wetStoneMat : shoreStoneMat);
      rock.position.set(sx, sy, sz);
      rock.scale.set(scx, scy, scz);
      rock.rotation.set(sx * 0.4, sz * 0.8, 0.1);
      g.add(rock);
    }

    // Gentle swaying shoreline reeds & cattails framing both edges
    const reedStemGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.026, 0.95, 6));
    const cattailHeadGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.22, 8));
    const reedStemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4c7c3e, roughness: 0.78 }));
    const cattailMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.92 }));
    const reedClusters: Array<[number, number, number]> = [
      [-2.9, 0.52, 1.05],
      [-3.45, 0.18, 0.95],
      [-2.38, 0.66, 0.82],
      [2.95, 0.48, 1.02],
      [3.52, 0.14, 0.92],
      [2.42, 0.65, 0.78],
      [-4.2, -0.6, 1.1],
      [4.25, -0.65, 1.12],
    ];
    reedClusters.forEach(([rx, rz, scale], ci) => {
      const cluster = new THREE.Group();
      cluster.position.set(rx, -0.02, rz);
      for (let r = 0; r < 5; r += 1) {
        const pivot = new THREE.Group();
        const angle = (r / 5) * Math.PI * 2 + ci;
        pivot.position.set(Math.cos(angle) * 0.14, 0, Math.sin(angle) * 0.14);
        const hScale = (0.78 + (r % 3) * 0.18) * scale;
        const baseZ = (r - 2) * 0.075;
        pivot.rotation.z = baseZ;
        const stem = new THREE.Mesh(reedStemGeo, reedStemMat);
        stem.scale.y = hScale;
        stem.position.y = 0.475 * hScale;
        pivot.add(stem);
        if (r % 2 === 0) {
          const head = new THREE.Mesh(cattailHeadGeo, cattailMat);
          head.position.y = 0.84 * hScale;
          pivot.add(head);
        }
        cluster.add(pivot);
        swayingReeds.push({ pivot, baseZ, phase: ci * 1.1 + r * 0.6 });
      }
      g.add(cluster);
    });

    // Floating pink lotus pads in the foreground & far corners of the misty lake
    const dawnPetalGeo = trackGeo(new THREE.SphereGeometry(0.11, 8, 8));
    for (const [lx, lz, hasFlower] of [
      [-2.15, 1.45, true],
      [-2.65, 1.9, false],
      [2.25, 1.38, true],
      [2.85, 1.82, false],
      [-1.55, 2.25, false],
      [1.6, 2.15, true],
      [-3.55, -2.6, true],
      [3.65, -2.8, false],
    ] as const) {
      const lot = new THREE.Group();
      lot.position.set(lx, 0.004, lz);
      lot.add(new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.024, 16)), lilyPadMat));
      if (hasFlower) {
        for (let p = 0; p < 6; p += 1) {
          const a = (p / 6) * Math.PI * 2;
          const petal = new THREE.Mesh(dawnPetalGeo, lotusPetalMat);
          petal.scale.set(0.62, 1.25, 0.4);
          petal.position.set(Math.cos(a) * 0.11, 0.1, Math.sin(a) * 0.11);
          petal.rotation.y = -a;
          petal.rotation.z = 0.5;
          lot.add(petal);
        }
        const core = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 8, 8)), lanternGlowMat);
        core.position.y = 0.11;
        lot.add(core);
      }
      g.add(lot);
      floatingLotuses.push(lot);
    }

    // Soft distant trees framing the misty golden horizon
    buildSugarPalmTree(g, helpers, {
      x: -4.85,
      z: -3.2,
      scale: 0.92,
      leanZ: 0.07,
      trunkMat: palmTrunkMat,
      frondMat: palmFrondMat,
      fruitMat: palmFruitMat,
    });
    buildSugarPalmTree(g, helpers, {
      x: 4.95,
      z: -3.1,
      scale: 0.98,
      leanZ: -0.06,
      trunkMat: palmTrunkMat,
      frondMat: palmFrondMat,
      fruitMat: palmFruitMat,
    });
    buildBananaTree(g, helpers, { x: -4.35, z: -2.1, scale: 0.95, stemMat: bananaStemMat, leafMat: bananaLeafMat });
    buildBananaTree(g, helpers, { x: 4.4, z: -2.15, scale: 0.92, stemMat: bananaStemMat, leafMat: bananaLeafMat });
    buildLushBush(g, helpers, { x: -3.7, z: -1.45, scale: 1.05, foliageMat: bushMat, flowerMat: flowerYellowMat });
    buildLushBush(g, helpers, { x: 3.75, z: -1.5, scale: 1.08, foliageMat: bushMat, flowerMat: flowerPinkMat });

    // Layered drifting golden morning mist ribbons hovering above the lake
    const mistPlaneGeo = trackGeo(new THREE.PlaneGeometry(6.8, 2.2));
    const mistSpecs: Array<[number, number, number, number, number, number]> = [
      [-3.4, 0.55, -5.2, 0.18, 1.35, 0.0],
      [2.6, 0.65, -6.4, 0.14, 1.6, 1.4],
      [-0.4, 0.42, -3.9, 0.12, 1.25, 2.8],
      [-2.8, 0.28, 1.85, 0.16, 0.85, 0.7],
      [3.1, 0.3, 1.75, 0.15, 0.9, 3.6],
      [0.2, 0.95, -8.5, 0.09, 2.1, 2.1],
    ];
    mistSpecs.forEach(([mx, my, mz, speed, driftAmp, phase], i) => {
      const baseOpacity = i >= 3 ? 0.34 : 0.46;
      const mMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: mistTex,
          color: 0xffeed0,
          transparent: true,
          opacity: baseOpacity,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      const mMesh = new THREE.Mesh(mistPlaneGeo, mMat);
      mMesh.position.set(mx, my, mz);
      mMesh.scale.set(i >= 3 ? 0.8 : 1.25, i >= 3 ? 0.65 : 1.0, 1);
      g.add(mMesh);
      driftingMistLayers.push({ mesh: mMesh, mat: mMat, baseOpacity, baseX: mx, baseY: my, baseZ: mz, speed, driftAmp, phase });
    });

    // Subtle sunlit golden dust motes / morning pollen drifting through the rays
    const dustGeo = trackGeo(new THREE.SphereGeometry(0.028, 6, 6));
    const dustMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffe8a3,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      })
    );
    for (let i = 0; i < 20; i += 1) {
      const dm = new THREE.Mesh(dustGeo, dustMat);
      const bx = ((i * 1.73) % 7.2) - 3.6;
      const by = 0.55 + ((i * 0.47) % 2.1);
      const bz = -2.2 + ((i * 0.83) % 3.6);
      dm.position.set(bx, by, bz);
      g.add(dm);
      dawnDustMotes.push({ mesh: dm, baseX: bx, baseY: by, baseZ: bz, phase: i * 0.9, speed: 0.45 + (i % 4) * 0.14 });
    }

    // Gentle distant ambient birds soaring across the golden dawn sky
    buildSoaringBird(g, helpers, { radius: 5.4, y: 4.1, z: -8.6, speed: 0.24, phase: 0.5, color: 0x45353a });
    buildSoaringBird(g, helpers, { radius: 6.2, y: 4.45, z: -9.4, speed: 0.21, phase: 2.3, color: 0x45353a });

    // Dynamic drinking ripple pool (up to 3 simultaneous contact points × 2 staggered concentric rings)
    const drinkRingGeo = trackGeo(new THREE.RingGeometry(0.72, 0.84, 40));
    for (let i = 0; i < 3; i += 1) {
      const matA = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xfff3d1,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const matB = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xbff0f5,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      const ringA = new THREE.Mesh(drinkRingGeo, matA);
      ringA.rotation.x = -Math.PI / 2;
      ringA.position.y = -0.012;
      ringA.visible = false;
      const ringB = new THREE.Mesh(drinkRingGeo, matB);
      ringB.rotation.x = -Math.PI / 2;
      ringB.position.y = -0.011;
      ringB.visible = false;
      g.add(ringA, ringB);
      drinkRippleSlots.push({ ringA, matA, ringB, matB, x: 0, z: 0.9, strength: 0 });
    }

    stageGroups.misty_dawn_lake = g;
    group.add(g);
  }

  // 10. FOREST MOUNTAINS (Pixar-style animated layered mountains, mist ribbons, wind-swaying broadleaf & pine trees, sunbeams & falling leaves)
  {
    const g = new THREE.Group();

    // Warm sunlit halo & sun disc peaking above distant mountain ridges
    const sunCanvas = document.createElement("canvas");
    sunCanvas.width = 256;
    sunCanvas.height = 256;
    const sctx = sunCanvas.getContext("2d");
    if (sctx) {
      const sg = sctx.createRadialGradient(128, 128, 12, 128, 128, 124);
      sg.addColorStop(0, "rgba(255, 250, 224, 0.72)");
      sg.addColorStop(0.45, "rgba(255, 226, 152, 0.28)");
      sg.addColorStop(1, "rgba(255, 214, 128, 0)");
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 256, 256);
    }
    const sunHaloTex = trackTex(new THREE.CanvasTexture(sunCanvas));
    sunHaloTex.colorSpace = THREE.SRGBColorSpace;

    const sunHalo = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(11.5, 11.5)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: sunHaloTex,
          color: 0xffeba8,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
          fog: false,
        })
      )
    );
    sunHalo.position.set(1.8, 3.8, -14.8);
    forestSunHaloMesh = sunHalo;
    g.add(sunHalo);

    const sunDisc = new THREE.Mesh(
      trackGeo(new THREE.CircleGeometry(1.38, 36)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfff8d6, fog: false }))
    );
    sunDisc.position.set(1.8, 3.8, -14.9);
    forestSunDiscMesh = sunDisc;
    g.add(sunDisc);

    // Three-tier Pixar rolling mountain range with sunlit mist caps & drifting valley mist
    buildMountainRange(g, helpers, {
      z: -10.4,
      nearColor: 0x2d7453,
      farColor: 0x5c84a8,
      canopyColor: 0x246b42,
      snowCapColor: 0xdff2fa,
      withAnimatedMist: true,
    });

    // Soft winding dirt clearing path & mossy stepping stones (flush with meadow floor)
    const trailMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb69163, roughness: 0.96, metalness: 0.02 })
    );
    const trailDiscGeo = trackGeo(new THREE.CircleGeometry(1.45, 24));
    for (const [tx, tz, sx, sz] of [
      [0.0, 0.2, 1.85, 1.45],
      [0.25, -1.6, 1.15, 1.15],
      [-0.35, -3.2, 0.95, 1.05],
      [0.15, -4.6, 0.85, 0.95],
      [-0.1, 2.0, 1.25, 1.0],
    ] as const) {
      const pad = new THREE.Mesh(trailDiscGeo, trailMat);
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(tx, 0.012, tz);
      pad.scale.set(sx, sz, 1);
      pad.receiveShadow = true;
      g.add(pad);
    }

    const stoneGeo = trackGeo(new THREE.DodecahedronGeometry(0.28, 1));
    const mossStoneMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x6b7c6e, roughness: 0.88, metalness: 0.04 })
    );
    for (const [bx, by, bz, sx, sy, sz] of [
      [-2.85, 0.14, -1.1, 1.35, 0.72, 1.0],
      [-3.35, 0.2, -2.5, 1.6, 0.92, 1.15],
      [2.95, 0.15, -1.0, 1.4, 0.78, 1.05],
      [3.55, 0.22, -2.6, 1.55, 0.88, 1.2],
      [-1.75, 0.08, -3.9, 0.95, 0.48, 0.82],
      [1.85, 0.09, -4.2, 1.05, 0.52, 0.85],
    ] as const) {
      const stone = new THREE.Mesh(stoneGeo, mossStoneMat);
      stone.position.set(bx, by, bz);
      stone.scale.set(sx, sy, sz);
      stone.rotation.set(bx * 0.2, bz * 0.5, 0.08);
      stone.receiveShadow = true;
      g.add(stone);
    }

    // Hero composite Pixar broadleaf wind-swaying trees framing left & right (center stays clean!)
    buildPixarWindTree(g, helpers, {
      x: -4.15,
      z: -2.25,
      scale: 1.08,
      leanZ: 0.04,
      leafColors: [0x2ea043, 0x4cc352, 0x1e7e34, 0x86ef5d],
      blossomColor: 0xfde047,
      phaseOffset: 0.2,
    });
    buildPixarWindTree(g, helpers, {
      x: 4.25,
      z: -2.4,
      scale: 1.12,
      leanZ: -0.05,
      leafColors: [0x259640, 0x4ade80, 0x166534, 0xa3e635],
      blossomColor: 0xf9a8d4,
      phaseOffset: 1.4,
    });
    buildPixarWindTree(g, helpers, {
      x: -2.85,
      z: -5.45,
      scale: 0.96,
      leanZ: 0.03,
      leafColors: [0x38a169, 0x68d391, 0x276749, 0x9ae6b4],
      phaseOffset: 2.3,
    });
    buildPixarWindTree(g, helpers, {
      x: 3.15,
      z: -5.65,
      scale: 1.02,
      leanZ: -0.03,
      leafColors: [0x2f855a, 0x4fd18b, 0x22543d, 0xfbbf24],
      phaseOffset: 3.1,
    });
    buildPixarWindTree(g, helpers, {
      x: -5.65,
      z: -4.6,
      scale: 1.16,
      leanZ: 0.06,
      leafColors: [0x15803d, 0x4ade80, 0x14532d, 0x86efac],
      phaseOffset: 4.0,
    });

    // Layered swaying mountain pine conifers along midground ridge line
    buildPixarPineTree(g, helpers, { x: -4.95, z: -6.2, scale: 1.15, phaseOffset: 0.5 });
    buildPixarPineTree(g, helpers, { x: -1.45, z: -7.1, scale: 0.96, needlesColor: 0x1d6352, tipColor: 0x2b9374, phaseOffset: 1.3 });
    buildPixarPineTree(g, helpers, { x: 0.95, z: -7.45, scale: 0.92, needlesColor: 0x1f5f4d, tipColor: 0x35966f, phaseOffset: 2.1 });
    buildPixarPineTree(g, helpers, { x: 2.15, z: -6.8, scale: 1.02, phaseOffset: 2.9 });
    buildPixarPineTree(g, helpers, { x: 5.05, z: -5.9, scale: 1.18, needlesColor: 0x195740, tipColor: 0x2b8a5f, phaseOffset: 3.7 });
    buildPixarPineTree(g, helpers, { x: 5.85, z: -3.5, scale: 0.95, phaseOffset: 4.5 });

    // Swaying flowering meadow bushes framing the clearing edges
    buildLushBush(g, helpers, { x: -2.45, z: -1.55, scale: 1.02, foliageMat: bushMat, flowerMat: flowerYellowMat });
    buildLushBush(g, helpers, { x: 2.55, z: -1.48, scale: 1.06, foliageMat: bushMat, flowerMat: flowerPinkMat });
    buildLushBush(g, helpers, { x: -3.65, z: -3.5, scale: 1.15, foliageMat: bushMat, flowerMat: flowerPinkMat });
    buildLushBush(g, helpers, { x: 3.75, z: -3.65, scale: 1.12, foliageMat: bushMat, flowerMat: flowerYellowMat });

    // Gentle sunlit crepuscular rays slanting through the mountain trees
    buildMountainSunbeamShaft(g, helpers, { x: -1.1, y: 2.9, z: -4.2, width: 2.2, height: 6.4, rotZ: -0.34, opacity: 0.16, phase: 0.2 });
    buildMountainSunbeamShaft(g, helpers, { x: 1.5, y: 3.1, z: -4.9, width: 2.6, height: 6.8, rotZ: -0.3, opacity: 0.2, phase: 1.6 });
    buildMountainSunbeamShaft(g, helpers, { x: 3.2, y: 2.8, z: -3.8, width: 1.9, height: 6.0, rotZ: -0.36, opacity: 0.14, phase: 2.9 });

    // Drifting fluffy clouds across high & mid valley skies
    buildFloatingCloud(g, helpers, { baseX: -3.6, y: 4.9, z: -11.4, scale: 1.25, span: 6.5, speed: 0.015, phase: 0.1, color: 0xfffdf5 });
    buildFloatingCloud(g, helpers, { baseX: 2.4, y: 5.3, z: -12.6, scale: 1.4, span: 7.0, speed: 0.012, phase: 0.48, color: 0xeef8ff });
    buildFloatingCloud(g, helpers, { baseX: 0.2, y: 4.35, z: -10.8, scale: 0.92, span: 5.8, speed: 0.019, phase: 0.78, color: 0xfff7e6 });

    // Animated falling fluttering leaves drifting across the clearing
    buildFallingLeafField(g, helpers, {
      count: 26,
      colors: [0x6dd45f, 0xa3e635, 0xfbbf24, 0xf9a8d4, 0x34d399],
      spanX: 9.8,
      spanZ: 5.6,
      topY: 4.8,
      fallHeight: 4.65,
    });

    // Soaring valley birds & meadow butterflies
    buildSoaringBird(g, helpers, { radius: 5.4, y: 4.15, z: -7.6, speed: 0.3, phase: 0.3, color: 0x263447 });
    buildSoaringBird(g, helpers, { radius: 6.1, y: 4.55, z: -8.4, speed: 0.26, phase: 2.2, color: 0x263447 });
    buildSoaringBird(g, helpers, { radius: 4.8, y: 3.9, z: -7.2, speed: 0.34, phase: 4.4, color: 0x263447 });
    buildButterfly(g, helpers, { x: -1.9, y: 1.15, z: -1.35, color: 0xfde047, phase: 0.4 });
    buildButterfly(g, helpers, { x: 2.05, y: 1.38, z: -1.55, color: 0xf472b6, phase: 2.0 });
    buildButterfly(g, helpers, { x: 0.25, y: 1.55, z: -2.3, color: 0x7dd3fc, phase: 3.6 });

    stageGroups.forest_mountains = g;
    group.add(g);
  }

  // 11. RAINY ANCIENT VILLAGE (Pixar-style ancient stilt house, sandstone temple, wind-blown trees, curved wet dirt lane, puddles, wind streaks & slanted rain)
  {
    const g = new THREE.Group();

    // Moody misty mountain silhouette behind temple & trees
    buildMountainRange(g, helpers, {
      z: -11.4,
      nearColor: 0x263f47,
      farColor: 0x354d63,
      canopyColor: 0x1d3b32,
      withAnimatedMist: true,
    });

    // Dark layered rain clouds drifting swiftly overhead
    buildFloatingCloud(g, helpers, { baseX: -3.2, y: 5.1, z: -10.5, scale: 1.45, span: 6.5, speed: 0.032, phase: 0.1, color: 0x52657a });
    buildFloatingCloud(g, helpers, { baseX: 2.2, y: 5.45, z: -11.6, scale: 1.6, span: 7.0, speed: 0.028, phase: 0.45, color: 0x47596e });
    buildFloatingCloud(g, helpers, { baseX: -0.4, y: 4.7, z: -9.8, scale: 1.28, span: 6.0, speed: 0.036, phase: 0.78, color: 0x5c7085 });

    // Ancient Khmer Sandstone Temple (ប្រាសាទ) rising behind the trees on right-center
    buildPrangTower(g, 1.95, -6.7, 1.52);
    buildPrangTower(g, 4.15, -7.15, 0.96);
    const templeWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.56, 0.42)), sandstoneMat);
    templeWall.position.set(2.5, 0.28, -4.65);
    g.add(templeWall);
    const templeWallCap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.75, 0.09, 0.52)), darkRockMat);
    templeWallCap.position.set(2.5, 0.6, -4.65);
    g.add(templeWallCap);
    // Glowing warm sanctuary doorway contrast inside the cool rain
    const sanctGlow = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.62, 0.92, 0.08)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfcd34d }))
    );
    sanctGlow.position.set(1.95, 0.5, -5.8);
    g.add(sanctGlow);
    // Temple lantern posts framing the entrance
    for (const lx of [0.85, 3.05]) {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 8)), woodMat);
      pole.position.set(lx, 1.1, -4.25);
      g.add(pole);
      addLantern(g, lx, 2.02, -4.15);
    }

    // Ancient Wooden Khmer Stilt House (ផ្ទះបុរាណ) on left-midground with warm lit windows & rising hearth smoke
    buildKhmerStiltHouse(g, helpers, {
      x: -2.85,
      z: -4.85,
      rotY: 0.42,
      scale: 1.08,
      roofColor: 0x7c3f1d,
      wallMat: woodWallMat,
      woodMat,
      glowMat: lanternGlowMat,
      goldMat,
      withSmoke: true,
    });
    // Hanging warm porch lantern swaying gently in the storm breeze
    const porchPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 2.05, 8)), woodMat);
    porchPost.position.set(-1.55, 1.02, -3.55);
    g.add(porchPost);
    addLantern(g, -1.55, 1.92, -3.38);

    // Curved wet earthen dirt lane (ផ្លូវលំ) winding from foreground center toward house & temple
    const laneMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6b5640,
        roughness: 0.46,
        metalness: 0.14,
      })
    );
    const laneGeo = trackGeo(new THREE.CircleGeometry(1.18, 22));
    for (const [lx, lz, sx, sz] of [
      [-0.08, 2.8, 1.35, 1.15],
      [0.02, 1.35, 1.38, 1.2],
      [0.12, -0.05, 1.32, 1.22],
      [0.05, -1.45, 1.22, 1.18],
      [-0.18, -2.75, 1.12, 1.15],
      [0.52, -3.85, 1.08, 1.08],
      [1.35, -4.65, 1.02, 1.02],
      [1.82, -5.35, 0.92, 0.95],
    ] as const) {
      const seg = new THREE.Mesh(laneGeo, laneMat);
      seg.rotation.x = -Math.PI / 2;
      seg.position.set(lx, 0.012, lz);
      seg.scale.set(sx, sz, 1);
      seg.receiveShadow = true;
      g.add(seg);
    }

    // Wet reflective rain puddles with expanding concentric ripple rings along the dirt lane
    buildWetRainPuddle(g, helpers, { x: -0.35, z: 0.95, sx: 1.05, sz: 0.68, ripplePhase: 0.0 });
    buildWetRainPuddle(g, helpers, { x: 0.55, z: -0.55, sx: 0.92, sz: 0.58, ripplePhase: 0.34 });
    buildWetRainPuddle(g, helpers, { x: -0.25, z: -2.25, sx: 0.85, sz: 0.55, ripplePhase: 0.67 });
    buildWetRainPuddle(g, helpers, { x: 1.05, z: -3.55, sx: 0.88, sz: 0.56, ripplePhase: 0.18 });

    // Rustic weathered wooden lane fence posts lining the village road
    for (const [fx, fz, rotY] of [
      [-1.78, -0.9, 0.25],
      [-2.15, -2.1, 0.32],
      [1.92, -1.2, -0.22],
      [2.28, -2.55, -0.28],
    ] as const) {
      const fg = new THREE.Group();
      fg.position.set(fx, 0, fz);
      fg.rotation.y = rotY;
      for (const px of [-0.55, 0.55]) {
        const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 6)), woodMat);
        post.position.set(px, 0.36, 0);
        fg.add(post);
      }
      const railTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.06, 0.06)), woodMat);
      railTop.position.set(0, 0.56, 0);
      const railBot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.06, 0.06)), woodMat);
      railBot.position.set(0, 0.3, 0);
      fg.add(railTop, railBot);
      g.add(fg);
    }

    // Wind-blown composite Pixar broadleaf trees & swaying sugar palms framing the lane
    buildPixarWindTree(g, helpers, {
      x: -4.25,
      z: -2.15,
      scale: 1.08,
      leanZ: -0.06,
      leafColors: [0x246b48, 0x2f855a, 0x1a4731, 0x3f8f63],
      phaseOffset: 0.3,
      windAmp: 0.135,
    });
    buildPixarWindTree(g, helpers, {
      x: 4.15,
      z: -2.35,
      scale: 1.12,
      leanZ: -0.08,
      leafColors: [0x1f5f42, 0x2e7d54, 0x16422d, 0x3b8c60],
      phaseOffset: 1.5,
      windAmp: 0.145,
    });
    buildPixarWindTree(g, helpers, {
      x: -0.45,
      z: -6.3,
      scale: 0.98,
      leanZ: -0.05,
      leafColors: [0x1f543d, 0x2d6f50, 0x163829, 0x397a5b],
      phaseOffset: 2.4,
      windAmp: 0.12,
    });
    buildSugarPalmTree(g, helpers, { x: -4.95, z: -4.75, scale: 1.02, leanZ: -0.09, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
    buildSugarPalmTree(g, helpers, { x: 4.9, z: -4.95, scale: 1.04, leanZ: -0.1, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });

    buildLushBush(g, helpers, { x: -2.2, z: -0.65, scale: 1.02, foliageMat: bushMat });
    buildLushBush(g, helpers, { x: 2.35, z: -0.75, scale: 1.05, foliageMat: bushMat });
    buildLushBush(g, helpers, { x: -3.25, z: -3.05, scale: 1.15, foliageMat: bushMat });
    buildLushBush(g, helpers, { x: 3.35, z: -3.55, scale: 1.12, foliageMat: bushMat });

    // Wind-driven slanted rain curtain (ទឹកភ្លៀង) + sweeping breeze streaks (ខ្យល់) + blown leaves
    buildStageRainField(g, helpers, {
      count: 260,
      spanX: 15.2,
      spanZ: 10.5,
      centerZ: -2.4,
      topY: 7.8,
      dropLen: 0.58,
      windSlant: 0.34,
      speed: 1.65,
      color: 0xcbe8ff,
      opacity: 0.58,
    });
    buildWindStreakField(g, helpers, {
      count: 24,
      spanX: 14.5,
      streakLen: 2.1,
      speed: 0.68,
      color: 0xe0f2fe,
      opacity: 0.36,
    });
    buildFallingLeafField(g, helpers, {
      count: 16,
      colors: [0x4d8a5a, 0x6ea665, 0xa1864d, 0x3b724c],
      spanX: 10.2,
      spanZ: 5.5,
      topY: 4.9,
      fallHeight: 4.7,
    });

    stageGroups.rainy_ancient_village = g;
    group.add(g);
  }

  type LazyStageController = {
    update: (timeSec: number) => void;
    interactAtWorldPoint?: (
      worldX: number,
      worldZ: number,
      timeSec: number
    ) => StageInteractiveHit | null;
    updateProximity?: (
      humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
      wallTimeSec: number
    ) => void;
    dispose?: () => void;
  };
  type LazyStageBuilder = (g: THREE.Group, h: typeof helpers) => LazyStageController;
  type LazyStageEntry = {
    group: THREE.Group;
    build: LazyStageBuilder;
    ctrl: LazyStageController | null;
  };

  // Build heavy multi-rig 3D stages lazily on first selection so startup never
  // exhausts WebGL memory/context limits across all 38 backgrounds at once.
  const lazyStageBuilders: Partial<Record<Story3DBackgroundId, LazyStageBuilder>> = {
    chinese_market_street: buildChineseMarketStage,
    khmer_market_street: buildKhmerMarketStage,
    korean_market_street: buildKoreanMarketStage,
    european_market_street: buildEuropeanMarketStage,
    asian_market_street: buildAsianMarketStage,
    highrise_market_street: buildHighriseMarketStage,
    khmer_lakeside_village: buildKhmerLakesideStage,
    khmer_school_campus: buildKhmerSchoolStage,
    khmer_pagoda_garden: buildKhmerPagodaStage,
    deep_jungle_wildlife: buildDeepJungleStage,
    deep_jungle_village_lake: buildDeepJungleVillageLakeStage,
    wildlife_river_courtyard: buildRiverCourtyardStage,
    kids_playground_wildlife: buildPlaygroundWildlifeStage,
    kids_playground_khmer_alphabet: buildKhmerAlphabetPlaygroundStage,
    kids_playground_alphabet_popup: buildKhmerAlphabetPopupPlaygroundStage,
    kids_playground_khmer_pond_popup: buildKhmerPondPopupPlaygroundStage,
    kids_playground_srah_popup: buildKhmerSrahPopupPlaygroundStage,
    kids_playground_khmer_numbers_popup: buildKhmerNumbersPopupPlaygroundStage,
    kids_playground_khmer_literacy_popup: buildKhmerLiteracyPopupPlaygroundStage,
    ancient_temple_river: buildAncientTempleRiverStage,
    khmer_millionaire_mansion: buildKhmerMillionaireMansionStage,
    khmer_classroom: buildKhmerClassroomStage,
    khmer_living_room: buildKhmerLivingRoomStage,
    khmer_train_station: buildKhmerTrainStationStage,
    kids_playground_az_popup: buildAZPopupPlaygroundStage,
    living_nature_sanctuary: buildLivingNatureSanctuaryStage,
    music_nature_festival: buildMusicNatureFestivalStage,
    khmer_new_year_sangkran: buildKhmerNewYearSangkranStage,
    khmer_pchum_ben: buildKhmerPchumBenStage,
    khmer_bon_om_touk: buildKhmerBonOmToukStage,
    khmer_meak_bochea: buildKhmerMeakBocheaStage,
    khmer_visak_bochea: buildKhmerVisakBocheaStage,
    khmer_chol_preah_vossa: buildKhmerCholPreahVossaStage,
    khmer_chenh_preah_vossa: buildKhmerChenhPreahVossaStage,
    khmer_kathin_tean: buildKhmerKathinTeanStage,
    khmer_phka_prak_phnom_khsach_abhisek: buildKhmerPhkaPrakPhnomKhsachAbhisekStage,
    khmer_chrot_preah_nongkoal: buildKhmerRoyalPloughingStage,
    khmer_bon_dar_lean: buildKhmerBonDarLeanStage,
    khmer_chinese_new_year: buildKhmerChineseNewYearStage,
    khmer_leang_neak_ta: buildKhmerLeangNeakTaStage,
    khmer_sen_donta_housewarming: buildKhmerSenDontaHousewarmingStage,
  };

  const lazyStages: Partial<Record<Story3DBackgroundId, LazyStageEntry>> = {};
  for (const [key, builder] of Object.entries(lazyStageBuilders) as Array<
    [Story3DBackgroundId, LazyStageBuilder]
  >) {
    const g = new THREE.Group();
    g.visible = false;
    stageGroups[key] = g;
    group.add(g);
    lazyStages[key] = { group: g, build: builder, ctrl: null };
  }

  const ensureLazyStageBuilt = (id: Story3DBackgroundId): LazyStageController | null => {
    const entry = lazyStages[id];
    if (!entry) return null;
    if (!entry.ctrl) {
      entry.ctrl = entry.build(entry.group, helpers);
    }
    return entry.ctrl;
  };

  const lazyStageEntries = Object.values(lazyStages) as LazyStageEntry[];

  const setBackground = (id: Story3DBackgroundId) => {
    ensureLazyStageBuilt(id);
    const meta = STORY3D_BACKGROUND_CATALOG[id];
    skyMat.map = skyTextures[id];
    skyMat.needsUpdate = true;

    for (const key of STORY3D_BACKGROUNDS) {
      stageGroups[key].visible = key === id;
    }

    if (
      id === "misty_dawn_lake" ||
      id === "chinese_market_street" ||
      id === "khmer_market_street" ||
      id === "korean_market_street" ||
      id === "european_market_street" ||
      id === "asian_market_street" ||
      id === "highrise_market_street" ||
      id === "khmer_lakeside_village" ||
      id === "khmer_school_campus" ||
      id === "khmer_pagoda_garden" ||
      id === "deep_jungle_wildlife" ||
      id === "deep_jungle_village_lake" ||
      id === "wildlife_river_courtyard" ||
      id === "kids_playground_wildlife" ||
      id === "kids_playground_khmer_alphabet" ||
      id === "kids_playground_alphabet_popup" ||
      id === "kids_playground_khmer_pond_popup" ||
      id === "kids_playground_srah_popup" ||
      id === "kids_playground_khmer_numbers_popup" ||
      id === "kids_playground_khmer_literacy_popup" ||
      id === "kids_playground_az_popup" ||
      id === "ancient_temple_river" ||
      id === "khmer_millionaire_mansion" ||
      id === "khmer_classroom" ||
      id === "khmer_living_room" ||
      id === "khmer_train_station" ||
      id === "living_nature_sanctuary" ||
      id === "music_nature_festival" ||
      id === "khmer_new_year_sangkran" ||
      id === "khmer_pchum_ben" ||
      id === "khmer_bon_om_touk" ||
      id === "khmer_meak_bochea" ||
      id === "khmer_visak_bochea" ||
      id === "khmer_chol_preah_vossa" ||
      id === "khmer_chenh_preah_vossa" ||
      id === "khmer_kathin_tean" ||
      id === "khmer_phka_prak_phnom_khsach_abhisek" ||
      id === "khmer_chrot_preah_nongkoal" ||
      id === "khmer_bon_dar_lean" ||
      id === "khmer_chinese_new_year" ||
      id === "khmer_leang_neak_ta" ||
      id === "khmer_sen_donta_housewarming"
    ) {
      floorMesh.visible = false;
    } else {
      floorMesh.visible = true;
      if (id === "palace_sunset") {
        floorMat.map = palaceTex;
        floorMat.color.setHex(0xffffff);
      } else if (id === "studio_night") {
        floorMat.map = studioTex;
        floorMat.color.setHex(0xffffff);
      } else if (id === "angkor_courtyard") {
        floorMat.map = stoneTex;
        floorMat.color.setHex(0xffffff);
      } else if (id === "rice_field") {
        floorMat.map = riceGroundTex;
        floorMat.color.setHex(0xffffff);
      } else if (id === "khmer_village") {
        floorMat.map = villageGroundTex;
        floorMat.color.setHex(0xffffff);
      } else if (id === "mountain_waterfall") {
        floorMat.map = forestGroundTex;
        floorMat.color.setHex(0xffffff);
      } else if (id === "forest_mountains") {
        floorMat.map = meadowGroundTex;
        floorMat.color.setHex(0xffffff);
      } else if (id === "rainy_ancient_village") {
        floorMat.map = rainyGroundTex;
        floorMat.color.setHex(0xffffff);
      } else {
        floorMat.map = null;
        floorMat.color.setHex(meta.groundColor);
      }
      floorMat.needsUpdate = true;
    }

    return {
      fogColor: meta.fogColor,
      keyLightColor: meta.keyLightColor,
      keyLightIntensity: meta.keyLightIntensity,
      rimLightColor: meta.rimLightColor,
      hemiSky: meta.hemiSky,
      hemiGround: meta.hemiGround,
    };
  };

  setBackground("angkor_courtyard");

  const setDrinkRipples = (
    contacts: ReadonlyArray<{ x: number; z: number; strength: number }>
  ): void => {
    for (let i = 0; i < drinkRippleSlots.length; i += 1) {
      const slot = drinkRippleSlots[i];
      if (i < contacts.length && contacts[i].strength > 0.25) {
        slot.x = contacts[i].x;
        slot.z = contacts[i].z;
        slot.strength = Math.min(1, contacts[i].strength);
      } else {
        slot.strength = 0;
      }
    }
  };

  const update = (timeSec: number): void => {
    for (let i = 0; i < swayingLanterns.length; i += 1) {
      swayingLanterns[i].rotation.z = Math.sin(timeSec * 1.4 + i * 1.1) * 0.08;
    }
    for (let i = 0; i < floatingLotuses.length; i += 1) {
      floatingLotuses[i].position.y = 0.014 + Math.sin(timeSec * 1.8 + i * 0.9) * 0.018;
      floatingLotuses[i].rotation.y = Math.sin(timeSec * 0.55 + i) * 0.08;
    }
    for (let i = 0; i < swayingBamboo.length; i += 1) {
      const b = swayingBamboo[i];
      b.pivot.rotation.z = b.baseZ + Math.sin(timeSec * 1.15 + b.phase) * 0.045;
    }
    for (let i = 0; i < fireflies.length; i += 1) {
      const f = fireflies[i];
      f.mesh.position.y = f.baseY + Math.sin(timeSec * 1.9 + f.phase) * 0.22;
      f.mesh.position.x = Math.cos(timeSec * 0.55 + f.phase) * f.radius;
    }
    for (let i = 0; i < pulsingMeshes.length; i += 1) {
      const p = pulsingMeshes[i];
      p.mesh.scale.setScalar(p.baseScale + Math.sin(timeSec * 1.6 + p.phase) * 0.022);
    }
    for (let i = 0; i < driftingMistLayers.length; i += 1) {
      const m = driftingMistLayers[i];
      m.mesh.position.x = m.baseX + Math.sin(timeSec * m.speed + m.phase) * m.driftAmp;
      m.mesh.position.y = m.baseY + Math.cos(timeSec * m.speed * 0.8 + m.phase) * 0.08;
    }
    for (let i = 0; i < dawnDustMotes.length; i += 1) {
      const d = dawnDustMotes[i];
      d.mesh.position.y = d.baseY + Math.sin(timeSec * d.speed + d.phase) * 0.22;
      d.mesh.position.x = d.baseX + Math.cos(timeSec * d.speed * 0.65 + d.phase) * 0.18;
    }
    for (let i = 0; i < swayingReeds.length; i += 1) {
      const r = swayingReeds[i];
      r.pivot.rotation.z = r.baseZ + Math.sin(timeSec * 1.35 + r.phase) * 0.065;
    }
    for (let i = 0; i < drinkRippleSlots.length; i += 1) {
      const slot = drinkRippleSlots[i];
      if (slot.strength <= 0.25) {
        slot.ringA.visible = false;
        slot.ringB.visible = false;
        slot.matA.opacity = 0;
        slot.matB.opacity = 0;
      } else {
        const pA = (timeSec * 0.85 + i * 0.37) % 1;
        const pB = (timeSec * 0.85 + i * 0.37 + 0.5) % 1;
        slot.ringA.visible = true;
        slot.ringA.position.set(slot.x, -0.012, slot.z);
        slot.ringA.scale.setScalar(0.14 + pA * 0.72);
        slot.matA.opacity = (1 - pA) * 0.58 * slot.strength;

        slot.ringB.visible = true;
        slot.ringB.position.set(slot.x, -0.011, slot.z);
        slot.ringB.scale.setScalar(0.14 + pB * 0.72);
        slot.matB.opacity = (1 - pB) * 0.48 * slot.strength;
      }
    }
    for (let i = 0; i < lazyStageEntries.length; i += 1) {
      const entry = lazyStageEntries[i];
      if (entry.group.visible && entry.ctrl) {
        entry.ctrl.update(timeSec);
      }
    }
    tickAnimatedRegistries(reg, timeSec);
  };

  const setAtmosphere = (params: {
    fogDensity: number;
    sunAzimuthDeg: number;
    sunElevationDeg: number;
  }): void => {
    const mistScale = Math.max(0, Math.min(1.85, params.fogDensity / 0.036));
    for (let i = 0; i < driftingMistLayers.length; i += 1) {
      const m = driftingMistLayers[i];
      m.mat.opacity = Math.min(0.88, m.baseOpacity * mistScale);
      m.mesh.visible = m.mat.opacity > 0.01;
    }
    if (dawnSunDiscMesh && dawnSunHaloMesh) {
      const xShift = Math.max(-7.5, Math.min(7.5, (params.sunAzimuthDeg / 90) * 6.5));
      const yShift = Math.max(1.1, Math.min(6.2, 0.85 + (params.sunElevationDeg / 85) * 5.2));
      dawnSunDiscMesh.position.x = xShift;
      dawnSunDiscMesh.position.y = yShift;
      dawnSunHaloMesh.position.x = xShift;
      dawnSunHaloMesh.position.y = yShift + 0.1;
    }
    if (forestSunDiscMesh && forestSunHaloMesh) {
      const xShift = Math.max(-7.5, Math.min(7.5, (params.sunAzimuthDeg / 90) * 6.5));
      const yShift = Math.max(1.5, Math.min(6.4, 1.1 + (params.sunElevationDeg / 85) * 5.1));
      forestSunDiscMesh.position.x = xShift;
      forestSunDiscMesh.position.y = yShift;
      forestSunHaloMesh.position.x = xShift;
      forestSunHaloMesh.position.y = yShift;
    }
    for (let i = 0; i < reg.mountainMistBands.length; i += 1) {
      const mm = reg.mountainMistBands[i];
      const baseOp = i % 2 === 0 ? 0.3 : 0.26;
      const mat = mm.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.min(0.75, baseOp * mistScale);
      mm.mesh.visible = mat.opacity > 0.01;
    }
  };

  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    for (let i = 0; i < lazyStageEntries.length; i += 1) {
      const entry = lazyStageEntries[i];
      if (entry.group.visible && entry.ctrl?.interactAtWorldPoint) {
        return entry.ctrl.interactAtWorldPoint(worldX, worldZ, timeSec);
      }
    }
    return null;
  };

  const updateProximity = (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ): void => {
    for (let i = 0; i < lazyStageEntries.length; i += 1) {
      const entry = lazyStageEntries[i];
      if (entry.group.visible && entry.ctrl?.updateProximity) {
        entry.ctrl.updateProximity(humans, wallTimeSec);
      }
    }
  };

  const dispose = (): void => {
    for (let i = 0; i < lazyStageEntries.length; i += 1) {
      lazyStageEntries[i].ctrl?.dispose?.();
    }
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const t of textures) t.dispose();
  };

  return { group, setBackground, setDrinkRipples, setAtmosphere, updateProximity, interactAtWorldPoint, update, dispose };
}
