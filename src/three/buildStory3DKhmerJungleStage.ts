import * as THREE from "three";
import {
  buildButterfly,
  buildFallingLeafField,
  buildFloatingCloud,
  buildMountainRange,
  buildMountainSunbeamShaft,
  buildSoaringBird,
  createFlowingWaterTexture,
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

export interface DeepJungleStageController {
  update: (timeSec: number) => void;
  dispose: () => void;
}

interface SwayNode {
  pivot: THREE.Object3D;
  baseRotZ: number;
  baseRotX: number;
  phase: number;
  amp: number;
  speed: number;
}

interface StageWildlifeEntry {
  rig: PixarWildlifeRig;
  characterId: Story3DWildlifeCharacterId;
  action: string;
  cycleDur: number;
  seed: number;
  orbit?: { cx: number; cy: number; cz: number; rx: number; rz: number; speed: number; phase: number };
  drinkRingA?: THREE.Mesh;
  drinkRingB?: THREE.Mesh;
  drinkMatA?: THREE.MeshBasicMaterial;
  drinkMatB?: THREE.MeshBasicMaterial;
}

interface JumpingJungleFish {
  root: THREE.Group;
  tailPivot: THREE.Object3D;
  ringA: THREE.Mesh;
  matA: THREE.MeshBasicMaterial;
  cx: number;
  cz: number;
  radius: number;
  height: number;
  speed: number;
  phase: number;
  ang: number;
}

function createJungleFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#2d5a2b";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 480; i += 1) {
      const h1 = Math.sin(i * 19.7 + 0.5) * 43758.5453;
      const h2 = Math.sin(i * 53.3 + 2.1) * 24634.6345;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 512;
      const rx = 14 + (i % 6) * 8;
      const ry = 8 + (i % 4) * 5;
      ctx.fillStyle =
        i % 4 === 0 ? "#3f7a38" : i % 4 === 1 ? "#224621" : i % 4 === 2 ? "#4e8a3d" : "#3b3a24";
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (i % 7) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fallen leaf flecks & sunlit moss speckles
    for (let i = 0; i < 240; i += 1) {
      const h1 = Math.sin(i * 73.1 + 1.3) * 19283.74;
      const h2 = Math.sin(i * 29.7 + 4.7) * 31874.21;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 512;
      ctx.fillStyle = i % 3 === 0 ? "#86c852" : i % 3 === 1 ? "#9a6c3a" : "#64a644";
      ctx.globalAlpha = 0.2;
      ctx.fillRect(x, y, 4, 3 + (i % 3));
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 8);
  tex.anisotropy = 4;
  return tex;
}

function createMossyBarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4d3524";
    ctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 48; i += 1) {
      const x = (i * 17 + 3) % 128;
      ctx.fillStyle = i % 4 === 0 ? "#3f6a34" : i % 2 === 0 ? "#3b2619" : "#634632";
      ctx.globalAlpha = i % 4 === 0 ? 0.36 : 0.45;
      ctx.fillRect(x, 0, 3 + (i % 5), 256);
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

function createGiraffeSpotTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#eab65d";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = "#854d1b";
    for (let r = 0; r < 6; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        const ox = c * 22 + ((r % 2) * 10);
        const oy = r * 22 + 6;
        ctx.beginPath();
        ctx.ellipse(ox % 128, oy % 128, 7 + ((r + c) % 3), 5 + (r % 3), 0.3 * r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftGlowTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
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

/**
 * Full-screen animated Deep Jungle & Exotic Wildlife Sanctuary stage background featuring:
 * - Towering ancient buttress rainforest trees with hanging swaying liana vines & canopy sunbeams
 * - Crystal jungle lagoon & cascading waterfall cliff with animated mist, lily pads & leaping fish
 * - Lush instanced ferns, mossy boulders, fallen logs & glowing exotic jungle mushrooms
 * - 12+ articulated Pixar wildlife species (Elephant, Deer, Tiger, Tiger Cub, Monkey, Bear,
 *   Crocodile, Muntjac, Rabbit, Eagle, Owl, Snake, Wolf) plus bespoke exotic Giraffe, Peacock,
 *   Toucan pair, Pink Flamingos, Morpho Butterflies & glowing drifting fireflies
 * Foreground center (x: -2.8..+2.8, z: -1.8..+2.4) stays flat, dry & unobstructed for Story 3D actors.
 */
export function buildDeepJungleStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): DeepJungleStageController {
  const { trackGeo, trackMat, trackTex } = helpers;
  const registerTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);

  const swayNodes: SwayNode[] = [];
  const wildlifeEntries: StageWildlifeEntry[] = [];
  const jumpingFish: JumpingJungleFish[] = [];
  const fireflies: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number; speed: number }> = [];
  const mistPuffs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; baseX: number; baseY: number; baseZ: number; phase: number }> = [];
  const floatingLotuses: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }> = [];

  // Bespoke creature animation pivots
  let giraffeNeckPivot: THREE.Group | null = null;
  let peacockTailPivot: THREE.Group | null = null;
  const toucanHeadPivots: THREE.Group[] = [];
  const flamingoHeadPivots: THREE.Group[] = [];

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  const drinkWorldVec = new THREE.Vector3();

  // Procedural textures
  const floorTex = registerTex(createJungleFloorTexture());
  const barkTex = registerTex(createMossyBarkTexture());
  const waterTex = registerTex(createFlowingWaterTexture("#0f6f68", "#28b5a8", "#d8fbff"));
  waterTex.repeat.set(3, 2);
  const giraffeTex = registerTex(createGiraffeSpotTexture());
  const sunHaloTex = registerTex(
    createSoftGlowTexture("rgba(255,250,205,0.9)", "rgba(180,240,145,0.32)")
  );

  // Materials
  const floorMat = trackMat(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.96, metalness: 0.0 }));
  const barkMat = trackMat(new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.94, metalness: 0.0 }));
  const vineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6e2f, roughness: 0.88 }));
  const rockMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c645e, roughness: 0.9, metalness: 0.04 }));
  const mossCapMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4d8c37, roughness: 0.92 }));
  const waterMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: waterTex,
      color: 0x26b2a6,
      roughness: 0.16,
      metalness: 0.24,
      transparent: true,
      opacity: 0.86,
    })
  );

  // ---------------------------------------------------------------------------
  // 1. FOREST FLOOR, MOUNTAINS, SUN, CLOUDS, LAGOON & CASCADING WATERFALL
  // ---------------------------------------------------------------------------
  const floorMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(54, 46)), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, -0.025, -4);
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Soft mossy dirt clearing footpath keeping foreground center open & readable
  const trailMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(3.4, 24)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x5a6e38, roughness: 0.95 }))
  );
  trailMesh.rotation.x = -Math.PI / 2;
  trailMesh.scale.set(1.2, 0.85, 1);
  trailMesh.position.set(0, -0.018, 0.1);
  trailMesh.receiveShadow = true;
  group.add(trailMesh);

  // Distant layered misty rainforest ridges
  buildMountainRange(group, helpers, {
    z: -20.5,
    nearColor: 0x215737,
    farColor: 0x4e8c7a,
    canopyColor: 0x1a472d,
    withAnimatedMist: true,
  });

  // Warm sun breaking through deep jungle canopy gap
  const sunDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(2.1, 24)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfff8d2, fog: false }))
  );
  sunDisc.position.set(0.8, 7.8, -21.5);
  group.add(sunDisc);

  const sunHalo = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(9.2, 9.2)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: sunHaloTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    )
  );
  sunHalo.position.set(0.8, 7.8, -21.3);
  group.add(sunHalo);

  // Dramatic diagonal canopy sunbeam shafts
  buildMountainSunbeamShaft(group, helpers, { x: -2.4, y: 4.8, z: -9.5, width: 2.3, height: 9.8, rotZ: -0.26, opacity: 0.13, phase: 0.2 });
  buildMountainSunbeamShaft(group, helpers, { x: 1.4, y: 5.0, z: -10.8, width: 2.6, height: 10.2, rotZ: -0.2, opacity: 0.15, phase: 1.7 });
  buildMountainSunbeamShaft(group, helpers, { x: 4.8, y: 4.6, z: -9.2, width: 1.9, height: 9.2, rotZ: -0.28, opacity: 0.11, phase: 3.1 });

  buildFloatingCloud(group, helpers, { baseX: -7.5, y: 7.4, z: -17.0, scale: 1.4, span: 5.2, speed: 0.014, phase: 0.1 });
  buildFloatingCloud(group, helpers, { baseX: 5.2, y: 8.1, z: -18.0, scale: 1.5, span: 5.6, speed: 0.012, phase: 0.55 });
  buildSoaringBird(group, helpers, { radius: 7.2, y: 6.4, z: -11.8, speed: 0.24, phase: 0.4, color: 0x0ea5e9 });
  buildSoaringBird(group, helpers, { radius: 8.0, y: 6.8, z: -12.6, speed: 0.2, phase: 2.1, color: 0xf43f5e });
  buildSoaringBird(group, helpers, { radius: 6.5, y: 5.9, z: -10.9, speed: 0.27, phase: 3.9, color: 0xfacc15 });

  // Crystal emerald jungle lagoon (midground behind actor center)
  const lagoon = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(5.6, 32)), waterMat);
  lagoon.rotation.x = -Math.PI / 2;
  lagoon.scale.set(1.38, 0.72, 1);
  lagoon.position.set(0.2, -0.015, -8.25);
  lagoon.receiveShadow = true;
  group.add(lagoon);

  // Far cascading jungle waterfall cliff & falling whitewater stream
  const cliffGroup = new THREE.Group();
  cliffGroup.position.set(0.3, 0, -13.6);
  const cliffMain = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(3.2, 1)), rockMat);
  cliffMain.position.set(0, 2.2, 0);
  cliffMain.scale.set(2.1, 1.35, 0.85);
  const cliffMoss = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(2.6, 1)), mossCapMat);
  cliffMoss.position.set(0, 4.9, -0.2);
  cliffMoss.scale.set(2.3, 0.48, 0.9);
  const fallTex = registerTex(createFlowingWaterTexture("#29889e", "#7dd3fc", "#f0fdff"));
  fallTex.repeat.set(1, 3);
  const fallMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: fallTex,
      color: 0xe0faff,
      transparent: true,
      opacity: 0.82,
    })
  );
  const fallRibbon = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.95, 5.1)), fallMat);
  fallRibbon.position.set(0, 2.45, 2.45);
  cliffGroup.add(cliffMain, cliffMoss, fallRibbon);
  group.add(cliffGroup);

  // Rising waterfall mist puffs
  const mistGeo = trackGeo(new THREE.SphereGeometry(0.55, 8, 6));
  for (let i = 0; i < 8; i += 1) {
    const mMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xeffeff, transparent: true, opacity: 0.28, depthWrite: false })
    );
    const puff = new THREE.Mesh(mistGeo, mMat);
    const bx = -0.9 + (i % 4) * 0.65;
    const bz = -10.8 + Math.floor(i / 4) * 0.65;
    group.add(puff);
    mistPuffs.push({ mesh: puff, mat: mMat, baseX: bx, baseY: 0.35, baseZ: bz, phase: i * 0.72 });
  }

  // Giant floating lily pads & pink lotus flowers in the jungle lagoon
  const padGeo = trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 14, 1, false, 0, Math.PI * 1.85));
  const padMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f7a3e, roughness: 0.65 }));
  const lotusMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.52 }));
  const padPositions = [
    [-2.4, -7.2],
    [-1.2, -8.5],
    [1.8, -7.9],
    [3.0, -7.1],
    [0.1, -9.2],
    [-3.1, -8.6],
  ];
  for (let i = 0; i < padPositions.length; i += 1) {
    const [px, pz] = padPositions[i];
    const padWrap = new THREE.Group();
    padWrap.position.set(px, 0.01, pz);
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.rotation.y = i * 1.1;
    pad.scale.setScalar(0.85 + (i % 3) * 0.2);
    padWrap.add(pad);
    if (i % 2 === 0) {
      const lotus = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.14, 0)), lotusMat);
      lotus.position.set(0.08, 0.1, 0.05);
      lotus.scale.set(1.2, 0.65, 1.2);
      padWrap.add(lotus);
    }
    group.add(padWrap);
    floatingLotuses.push({ mesh: padWrap, baseY: 0.01, phase: i * 0.9 });
  }

  // ---------------------------------------------------------------------------
  // 2. TOWERING ANCIENT RAINFOREST TREES (ដើមឈើធំៗ) & HANGING LIANA VINES
  // ---------------------------------------------------------------------------
  const canopyShades = [0x1b5e2b, 0x267336, 0x358c3b, 0x55a846, 0x7cb843];
  const buildGiantJungleTree = (
    x: number,
    z: number,
    scale = 1,
    phase = 0,
    withBranchAtY?: number
  ) => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);

    // Massive stout trunk
    const trunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.38 * scale, 0.62 * scale, 4.4 * scale, 10)),
      barkMat
    );
    trunk.position.y = 2.2 * scale;
    trunk.castShadow = true;
    tree.add(trunk);

    // Sweeping flared buttress roots gripping the mossy floor
    for (let r = 0; r < 5; r += 1) {
      const ang = (r / 5) * Math.PI * 2 + phase;
      const root = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.12 * scale, 0.24 * scale, 1.55 * scale, 6)),
        barkMat
      );
      root.position.set(Math.cos(ang) * 0.56 * scale, 0.42 * scale, Math.sin(ang) * 0.56 * scale);
      root.rotation.z = -Math.cos(ang) * 0.72;
      root.rotation.x = Math.sin(ang) * 0.72;
      tree.add(root);
    }

    // Optional sturdy horizontal branch for monkey / owl / toucan perch
    if (withBranchAtY !== undefined) {
      const dir = x < 0 ? 1 : -1;
      const branch = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11 * scale, 0.17 * scale, 2.35 * scale, 8)),
        barkMat
      );
      branch.position.set(dir * 1.12 * scale, withBranchAtY, 0.15 * scale);
      branch.rotation.z = -dir * 1.42;
      branch.castShadow = true;
      tree.add(branch);
    }

    // Multi-tier lush swaying canopy cluster
    const crown = new THREE.Group();
    crown.position.y = 4.15 * scale;
    const blobs = [
      { ox: 0, oy: 1.05, oz: 0, r: 1.95, c: 0 },
      { ox: -1.45, oy: 0.45, oz: 0.45, r: 1.45, c: 1 },
      { ox: 1.45, oy: 0.4, oz: -0.35, r: 1.48, c: 1 },
      { ox: -0.5, oy: 0.75, oz: -1.25, r: 1.38, c: 2 },
      { ox: 0.65, oy: 0.85, oz: 1.18, r: 1.32, c: 3 },
      { ox: 0.08, oy: 1.85, oz: 0.15, r: 1.25, c: 4 },
    ];
    for (let i = 0; i < blobs.length; i += 1) {
      const b = blobs[i];
      const mat = trackMat(new THREE.MeshStandardMaterial({ color: canopyShades[b.c], roughness: 0.88 }));
      const m = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(b.r * scale, 1)), mat);
      m.position.set(b.ox * scale, b.oy * scale, b.oz * scale);
      m.scale.set(1.22, 0.68, 1.08);
      m.castShadow = true;
      crown.add(m);
    }

    // Hanging swaying liana vines descending from canopy
    for (let v = 0; v < 3; v += 1) {
      const vPivot = new THREE.Group();
      const vx = (-1.1 + v * 1.1) * scale;
      const vz = (0.55 - (v % 2) * 0.9) * scale;
      vPivot.position.set(vx, 0.25 * scale, vz);
      const len = (1.7 + (v % 2) * 0.65) * scale;
      const vine = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.025, 0.018, len, 5)),
        vineMat
      );
      vine.position.y = -len / 2;
      vPivot.add(vine);
      crown.add(vPivot);
      swayNodes.push({ pivot: vPivot, baseRotZ: 0, baseRotX: 0, phase: phase + v * 1.3, amp: 0.08, speed: 1.25 });
    }

    tree.add(crown);
    swayNodes.push({ pivot: crown, baseRotZ: 0, baseRotX: 0, phase, amp: 0.028, speed: 0.9 });
    group.add(tree);
  };

  buildGiantJungleTree(-7.6, -4.8, 1.25, 0.3, 2.25);
  buildGiantJungleTree(7.8, -5.1, 1.22, 1.5, 2.65);
  buildGiantJungleTree(-10.8, -8.8, 1.4, 2.6);
  buildGiantJungleTree(10.8, -8.6, 1.38, 3.8);
  buildGiantJungleTree(-5.2, -11.4, 1.35, 0.9);
  buildGiantJungleTree(5.8, -11.6, 1.35, 4.2);
  buildGiantJungleTree(-11.4, -3.4, 1.18, 2.0);
  buildGiantJungleTree(11.6, -3.6, 1.18, 4.9);

  // Drifting golden/emerald jungle leaves
  buildFallingLeafField(group, helpers, {
    count: 30,
    colors: [0x6dd45f, 0xa3e635, 0xfacc15, 0x34d399],
    spanX: 16.5,
    spanZ: 10.5,
    topY: 6.2,
    fallHeight: 5.8,
  });

  // ---------------------------------------------------------------------------
  // 3. DENSE UNDERSTORY: INSTANCED FERNS, MOSSY BOULDERS & GLOWING MUSHROOMS
  // ---------------------------------------------------------------------------
  const fernCount = 48;
  const fernGeo = trackGeo(new THREE.ConeGeometry(0.18, 0.62, 5));
  const fernMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 }));
  const fernInst = new THREE.InstancedMesh(fernGeo, fernMat, fernCount);
  const fernColors = [0x15803d, 0x22c55e, 0x4ade80, 0x166534];
  for (let i = 0; i < fernCount; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const fx = side * (3.35 + ((i * 1.93) % 7.2));
    const fz = -1.6 - ((i * 1.47) % 8.4);
    const sc = 0.75 + (i % 5) * 0.16;
    dummy.position.set(fx, 0.25 * sc, fz);
    dummy.rotation.set(0.28 * ((i % 3) - 1), i * 1.1, 0.3 * side);
    dummy.scale.set(sc, sc * 1.1, sc * 0.55);
    dummy.updateMatrix();
    fernInst.setMatrixAt(i, dummy.matrix);
    tmpColor.setHex(fernColors[i % fernColors.length]);
    fernInst.setColorAt(i, tmpColor);
  }
  if (fernInst.instanceColor) fernInst.instanceColor.needsUpdate = true;
  fernInst.computeBoundingSphere();
  group.add(fernInst);

  // Mossy boulders & rocky wolf outcrop
  const buildMossyBoulder = (x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    const b = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.75, 1)), rockMat);
    b.position.set(x, y, z);
    b.scale.set(sx, sy, sz);
    b.receiveShadow = true;
    b.castShadow = true;
    const cap = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.62, 0)), mossCapMat);
    cap.position.set(x, y + sy * 0.44, z);
    cap.scale.set(sx * 0.92, sy * 0.28, sz * 0.9);
    group.add(b, cap);
  };
  buildMossyBoulder(-8.2, 0.45, -8.8, 1.8, 1.05, 1.3);
  buildMossyBoulder(-5.8, 0.15, -2.9, 0.95, 0.48, 0.85);
  buildMossyBoulder(6.1, 0.18, -3.1, 1.05, 0.52, 0.8);
  buildMossyBoulder(5.1, 0.2, -6.9, 1.15, 0.55, 0.95);

  // Glowing exotic forest mushrooms bordering clearings
  const mushPalette = [0xf43f5e, 0x2dd4bf, 0xfacc15, 0xa855f7];
  const mushCoords = [
    [-4.1, -2.35],
    [-4.35, -2.6],
    [-6.35, -3.1],
    [4.4, -2.5],
    [4.75, -2.75],
    [6.6, -2.85],
    [-3.1, -4.6],
    [3.35, -4.8],
  ];
  for (let i = 0; i < mushCoords.length; i += 1) {
    const [mx, mz] = mushCoords[i];
    const mScale = 0.72 + (i % 3) * 0.24;
    const stem = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.05 * mScale, 0.08 * mScale, 0.26 * mScale, 6)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 }))
    );
    stem.position.set(mx, 0.13 * mScale, mz);
    const cap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.16 * mScale, 9, 7, 0, Math.PI * 2, 0, Math.PI * 0.6)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: mushPalette[i % mushPalette.length],
          emissive: mushPalette[i % mushPalette.length],
          emissiveIntensity: 0.35,
          roughness: 0.42,
        })
      )
    );
    cap.position.set(mx, 0.24 * mScale, mz);
    group.add(stem, cap);
  }

  // ---------------------------------------------------------------------------
  // 4. DIVERSE ARTICULATED PIXAR WILDLIFE ROSTER (12 SPECIES!)
  // ---------------------------------------------------------------------------
  const addWildlife = (opts: {
    id: Story3DWildlifeCharacterId;
    x: number;
    y?: number;
    z: number;
    yaw: number;
    scale: number;
    action: string;
    cycleDur: number;
    seed: number;
    withDrinkRipple?: boolean;
    orbit?: StageWildlifeEntry["orbit"];
  }) => {
    const rig = buildPixarWildlifeRigById(opts.id, 4);
    rig.root.position.set(opts.x, opts.y ?? 0, opts.z);
    rig.root.rotation.y = opts.yaw;
    rig.root.scale.setScalar(opts.scale);
    group.add(rig.root);

    let drinkRingA: THREE.Mesh | undefined;
    let drinkRingB: THREE.Mesh | undefined;
    let drinkMatA: THREE.MeshBasicMaterial | undefined;
    let drinkMatB: THREE.MeshBasicMaterial | undefined;
    if (opts.withDrinkRipple) {
      const rGeo = trackGeo(new THREE.RingGeometry(0.18, 0.24, 18));
      drinkMatA = trackMat(
        new THREE.MeshBasicMaterial({ color: 0xe6faff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
      drinkMatB = trackMat(
        new THREE.MeshBasicMaterial({ color: 0xe6faff, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
      );
      drinkRingA = new THREE.Mesh(rGeo, drinkMatA);
      drinkRingA.rotation.x = -Math.PI / 2;
      drinkRingB = new THREE.Mesh(rGeo, drinkMatB);
      drinkRingB.rotation.x = -Math.PI / 2;
      group.add(drinkRingA, drinkRingB);
    }

    wildlifeEntries.push({
      rig,
      characterId: opts.id,
      action: opts.action,
      cycleDur: opts.cycleDur,
      seed: opts.seed,
      orbit: opts.orbit,
      drinkRingA,
      drinkRingB,
      drinkMatA,
      drinkMatB,
    });
  };

  addWildlife({ id: "wildlife_elephant", x: -4.2, z: -5.55, yaw: 0.65, scale: 0.92, action: "walk_drink", cycleDur: 9.5, seed: 0.2, withDrinkRipple: true });
  addWildlife({ id: "wildlife_deer", x: -1.95, z: -6.15, yaw: 0.35, scale: 0.88, action: "walk_drink", cycleDur: 8.2, seed: 1.4, withDrinkRipple: true });
  addWildlife({ id: "wildlife_tiger", x: 5.1, z: -6.1, yaw: -0.78, scale: 0.88, action: "stalk_hunt", cycleDur: 7.4, seed: 2.1 });
  addWildlife({ id: "wildlife_tiger_cub", x: 4.15, z: -5.35, yaw: -0.62, scale: 0.72, action: "cheer_hop", cycleDur: 6.2, seed: 3.3 });
  addWildlife({ id: "wildlife_monkey", x: -6.15, y: 2.28, z: -4.65, yaw: 0.55, scale: 0.78, action: "cheer_hop", cycleDur: 5.8, seed: 0.8 });
  addWildlife({ id: "wildlife_bear", x: 7.15, z: -4.35, yaw: -0.95, scale: 0.86, action: "solo_roam_sit", cycleDur: 8.8, seed: 4.1 });
  addWildlife({ id: "wildlife_crocodile", x: 1.75, y: -0.04, z: -7.1, yaw: -1.15, scale: 0.85, action: "walk_center", cycleDur: 10.5, seed: 1.9 });
  addWildlife({ id: "wildlife_muntjac", x: 5.65, z: -3.45, yaw: -0.95, scale: 0.82, action: "idle", cycleDur: 6.5, seed: 2.7 });
  addWildlife({ id: "wildlife_rabbit", x: -3.55, z: -2.6, yaw: 0.85, scale: 0.85, action: "cheer_hop", cycleDur: 5.2, seed: 5.0 });
  addWildlife({ id: "wildlife_owl", x: 6.45, y: 2.72, z: -4.95, yaw: -0.72, scale: 0.74, action: "slow_turn_glow", cycleDur: 6.8, seed: 1.1 });
  addWildlife({ id: "wildlife_snake", x: -6.25, z: -2.55, yaw: 0.95, scale: 0.78, action: "slow_turn_glow", cycleDur: 7.0, seed: 3.8 });
  addWildlife({ id: "wildlife_wolf", x: -8.15, y: 1.05, z: -8.75, yaw: 0.62, scale: 0.9, action: "idle", cycleDur: 7.6, seed: 4.6 });
  addWildlife({
    id: "wildlife_eagle",
    x: 0,
    y: 5.2,
    z: -8.5,
    yaw: 0,
    scale: 0.95,
    action: "soar_glide",
    cycleDur: 6.5,
    seed: 0.5,
    orbit: { cx: 0, cy: 5.25, cz: -8.6, rx: 6.4, rz: 3.1, speed: 0.36, phase: 0.4 },
  });

  // ---------------------------------------------------------------------------
  // 5. BESPOKE EXOTIC RARE CREATURES (សត្វប្លែកៗ): Giraffe, Peacock, Toucans, Flamingos & Fish
  // ---------------------------------------------------------------------------
  // A. Graceful Spotted Giraffe towering near the right jungle clearing
  const giraffe = new THREE.Group();
  giraffe.position.set(8.6, 0, -8.5);
  giraffe.rotation.y = -0.68;
  const gMat = trackMat(new THREE.MeshStandardMaterial({ map: giraffeTex, roughness: 0.76 }));
  const gDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5b3413, roughness: 0.8 }));
  const gBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.48, 1.35, 10)), gMat);
  gBody.rotation.z = Math.PI / 2;
  gBody.position.set(0, 1.68, 0);
  for (const [lx, lz] of [[-0.45, -0.22], [-0.45, 0.22], [0.45, -0.22], [0.45, 0.22]]) {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.095, 1.65, 8)), gMat);
    leg.position.set(lx, 0.82, lz);
    giraffe.add(leg);
  }
  const neckPivot = new THREE.Group();
  neckPivot.position.set(-0.52, 1.92, 0);
  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 2.35, 9)), gMat);
  neck.position.set(-0.18, 1.12, 0);
  neck.rotation.z = 0.16;
  const gHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.28, 0.26)), gMat);
  gHead.position.set(-0.48, 2.28, 0);
  const ossL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.03, 0.22, 6)), gDarkMat);
  ossL.position.set(-0.34, 2.48, -0.08);
  const ossR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.03, 0.22, 6)), gDarkMat);
  ossR.position.set(-0.34, 2.48, 0.08);
  neckPivot.add(neck, gHead, ossL, ossR);
  giraffe.add(gBody, neckPivot);
  giraffeNeckPivot = neckPivot;
  group.add(giraffe);

  // B. Shimmering Colorful Peacock (ក្ងោក) fanning jewel feathers near mossy clearing
  const peacock = new THREE.Group();
  peacock.position.set(-4.85, 0, -3.75);
  peacock.rotation.y = 0.82;
  const pBlueMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.36, metalness: 0.45 }));
  const pTealMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.38, metalness: 0.42 }));
  const pGoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.6 }));
  const pBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 10, 8)), pBlueMat);
  pBody.scale.set(0.95, 0.85, 1.35);
  pBody.position.y = 0.36;
  const pNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.08, 0.42, 8)), pBlueMat);
  pNeck.position.set(0, 0.62, 0.2);
  pNeck.rotation.x = 0.22;
  const pHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 8, 7)), pBlueMat);
  pHead.position.set(0, 0.82, 0.26);
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.42, -0.2);
  for (let f = -4; f <= 4; f += 1) {
    const feather = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.09, 0.92, 5)), pTealMat);
    feather.rotation.z = f * 0.22;
    feather.position.set(-Math.sin(f * 0.22) * 0.46, Math.cos(f * 0.22) * 0.46, 0);
    const eyeSpot = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.055, 8)), pGoldMat);
    eyeSpot.position.set(-Math.sin(f * 0.22) * 0.84, Math.cos(f * 0.22) * 0.84, 0.02);
    tailPivot.add(feather, eyeSpot);
  }
  peacock.add(pBody, pNeck, pHead, tailPivot);
  peacockTailPivot = tailPivot;
  group.add(peacock);

  // C. Pair of Tropical Toucans perched on sunlit vines
  const buildToucan = (x: number, y: number, z: number, yaw: number) => {
    const tGroup = new THREE.Group();
    tGroup.position.set(x, y, z);
    tGroup.rotation.y = yaw;
    const tBlackMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 }));
    const tChestMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 }));
    const tBillMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 }));
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 9, 8)), tBlackMat);
    body.scale.set(0.85, 1.2, 0.95);
    const chest = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 8, 7)), tChestMat);
    chest.position.set(0, 0.04, 0.1);
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.2, 0.04);
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 8, 7)), tBlackMat);
    const bill = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.075, 0.34, 7)), tBillMat);
    bill.rotation.x = Math.PI / 2;
    bill.position.set(0, 0.0, 0.22);
    headPivot.add(head, bill);
    tGroup.add(body, chest, headPivot);
    toucanHeadPivots.push(headPivot);
    group.add(tGroup);
  };
  buildToucan(-3.9, 3.05, -6.5, 0.55);
  buildToucan(4.45, 3.35, -7.0, -0.62);

  // D. Exotic Pink Flamingos wading gracefully in the emerald lagoon
  const buildFlamingo = (x: number, z: number, yaw: number) => {
    const fl = new THREE.Group();
    fl.position.set(x, -0.02, z);
    fl.rotation.y = yaw;
    const flMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 }));
    const legMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.65 }));
    const l1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 6)), legMat);
    l1.position.set(-0.05, 0.34, 0);
    const l2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 6)), legMat);
    l2.position.set(0.05, 0.34, 0);
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 9, 8)), flMat);
    body.scale.set(0.85, 0.72, 1.25);
    body.position.y = 0.7;
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.78, 0.22);
    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.044, 0.55, 7)), flMat);
    neck.position.set(0, 0.26, 0.06);
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 7)), flMat);
    head.position.set(0, 0.54, 0.12);
    headPivot.add(neck, head);
    fl.add(l1, l2, body, headPivot);
    flamingoHeadPivots.push(headPivot);
    group.add(fl);
  };
  buildFlamingo(0.0, -7.8, 0.45);
  buildFlamingo(0.85, -8.35, -0.35);

  // E. Playful Leaping Jungle Koi/Fish arcing across the lagoon
  const fishColors = [0xf97316, 0x38bdf8, 0xfacc15, 0xf43f5e];
  const ringGeo = trackGeo(new THREE.RingGeometry(0.14, 0.2, 14));
  for (let i = 0; i < 6; i += 1) {
    const fRoot = new THREE.Group();
    const fMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: fishColors[i % fishColors.length],
        roughness: 0.25,
        metalness: 0.4,
      })
    );
    const fBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 8, 6)), fMat);
    fBody.scale.set(0.65, 0.85, 1.6);
    const tailPivot = new THREE.Group();
    tailPivot.position.z = -0.17;
    const tail = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.14, 4)), fMat);
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -0.05;
    tailPivot.add(tail);
    fRoot.add(fBody, tailPivot);
    group.add(fRoot);

    const rMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xe6faff, transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    const ringA = new THREE.Mesh(ringGeo, rMat);
    ringA.rotation.x = -Math.PI / 2;
    group.add(ringA);

    jumpingFish.push({
      root: fRoot,
      tailPivot,
      ringA,
      matA: rMat,
      cx: -1.8 + i * 0.9,
      cz: -7.6 - (i % 2) * 1.15,
      radius: 0.85 + (i % 3) * 0.2,
      height: 0.72 + (i % 2) * 0.28,
      speed: 0.48 + (i % 3) * 0.08,
      phase: i * 0.95,
      ang: (i % 2 === 0 ? 1 : -1) * 0.4,
    });
  }

  // F. Giant Colorful Jungle Butterflies (Morpho blue, magenta, gold, emerald)
  buildButterfly(group, helpers, { x: -3.1, y: 1.25, z: -3.2, color: 0x38bdf8, phase: 0.2 });
  buildButterfly(group, helpers, { x: 2.9, y: 1.45, z: -3.8, color: 0xf472b6, phase: 1.6 });
  buildButterfly(group, helpers, { x: -1.4, y: 1.7, z: -4.8, color: 0xfacc15, phase: 3.1 });
  buildButterfly(group, helpers, { x: 3.6, y: 1.15, z: -2.4, color: 0x34d399, phase: 4.4 });

  // G. Glowing Golden Jungle Fireflies drifting through the canopy shadows
  const flyGeo = trackGeo(new THREE.SphereGeometry(0.036, 6, 5));
  const flyMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  for (let i = 0; i < 20; i += 1) {
    const m = new THREE.Mesh(flyGeo, flyMat);
    const mx = ((i * 3.13) % 15) - 7.5;
    const my = 0.85 + ((i * 1.49) % 3.6);
    const mz = -1.6 - ((i * 2.13) % 9.2);
    m.position.set(mx, my, mz);
    group.add(m);
    fireflies.push({ mesh: m, baseX: mx, baseY: my, baseZ: mz, phase: i * 0.7, speed: 0.75 + (i % 4) * 0.16 });
  }

  // ---------------------------------------------------------------------------
  // ANIMATION LOOP (Zero per-frame allocations)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    waterTex.offset.x = (timeSec * 0.08) % 1;
    waterTex.offset.y = (timeSec * 0.04) % 1;
    fallTex.offset.y = -(timeSec * 0.65) % 1;

    // Towering canopies & hanging vines swaying softly
    for (let i = 0; i < swayNodes.length; i += 1) {
      const sn = swayNodes[i];
      sn.pivot.rotation.z = sn.baseRotZ + Math.sin(timeSec * sn.speed + sn.phase) * sn.amp;
      sn.pivot.rotation.x = sn.baseRotX + Math.cos(timeSec * sn.speed * 0.78 + sn.phase) * (sn.amp * 0.6);
    }

    // Waterfall rising mist puffs
    for (let i = 0; i < mistPuffs.length; i += 1) {
      const mp = mistPuffs[i];
      const u = ((timeSec * 0.35 + mp.phase * 0.15) % 1 + 1) % 1;
      mp.mesh.position.set(
        mp.baseX + Math.sin(timeSec * 0.9 + mp.phase) * 0.35,
        mp.baseY + u * 1.55,
        mp.baseZ + u * 0.6
      );
      mp.mesh.scale.setScalar(0.7 + u * 1.4);
      mp.mat.opacity = (1 - u) * 0.3;
    }

    // Floating lotus pads gently bobbing
    for (let i = 0; i < floatingLotuses.length; i += 1) {
      const fl = floatingLotuses[i];
      fl.mesh.position.y = fl.baseY + Math.sin(timeSec * 1.6 + fl.phase) * 0.02;
    }

    // Articulated Pixar wildlife poses + water ripples + soaring eagle orbit
    for (let i = 0; i < wildlifeEntries.length; i += 1) {
      const e = wildlifeEntries[i];
      const pose = computeWildlifePoseAtTime(
        e.characterId,
        e.action,
        timeSec,
        e.cycleDur,
        e.seed
      );
      e.rig.applyPose(pose);

      if (e.orbit) {
        const th = timeSec * e.orbit.speed + e.orbit.phase;
        const px = e.orbit.cx + Math.cos(th) * e.orbit.rx;
        const pz = e.orbit.cz + Math.sin(th) * e.orbit.rz;
        const py = e.orbit.cy + Math.sin(th * 2) * 0.38;
        e.rig.root.position.set(px, py, pz);
        e.rig.root.rotation.y = Math.atan2(-Math.sin(th) * e.orbit.rx, Math.cos(th) * e.orbit.rz);
      }

      if (e.drinkRingA && e.drinkRingB && e.drinkMatA && e.drinkMatB) {
        const drinkStrength = pose.drinkIntensity;
        if (drinkStrength > 0.2) {
          e.rig.getDrinkContactWorld(drinkWorldVec);
          const pA = (timeSec * 0.9 + i * 0.33) % 1;
          const pB = (timeSec * 0.9 + i * 0.33 + 0.5) % 1;
          e.drinkRingA.visible = true;
          e.drinkRingA.position.set(drinkWorldVec.x, -0.006, drinkWorldVec.z);
          e.drinkRingA.scale.setScalar(0.18 + pA * 1.05);
          e.drinkMatA.opacity = (1 - pA) * 0.62 * Math.min(1, drinkStrength);

          e.drinkRingB.visible = true;
          e.drinkRingB.position.set(drinkWorldVec.x, -0.005, drinkWorldVec.z);
          e.drinkRingB.scale.setScalar(0.18 + pB * 1.05);
          e.drinkMatB.opacity = (1 - pB) * 0.48 * Math.min(1, drinkStrength);
        } else {
          e.drinkRingA.visible = false;
          e.drinkRingB.visible = false;
        }
      }
    }

    // Bespoke exotic animals gentle natural gestures
    if (giraffeNeckPivot) {
      giraffeNeckPivot.rotation.z = Math.sin(timeSec * 0.72) * 0.16;
      giraffeNeckPivot.rotation.y = Math.sin(timeSec * 0.45) * 0.14;
    }
    if (peacockTailPivot) {
      const fan = 0.86 + Math.sin(timeSec * 1.15) * 0.16;
      peacockTailPivot.scale.set(fan, fan, 1);
      peacockTailPivot.rotation.z = Math.sin(timeSec * 1.6) * 0.08;
    }
    for (let i = 0; i < toucanHeadPivots.length; i += 1) {
      toucanHeadPivots[i].rotation.x = Math.sin(timeSec * 2.4 + i * 1.7) * 0.18;
      toucanHeadPivots[i].rotation.y = Math.sin(timeSec * 1.3 + i * 2.2) * 0.25;
    }
    for (let i = 0; i < flamingoHeadPivots.length; i += 1) {
      flamingoHeadPivots[i].rotation.x = Math.max(0, Math.sin(timeSec * 0.85 + i * 2.1)) * 0.55;
    }

    // Leaping jungle koi fish
    for (let i = 0; i < jumpingFish.length; i += 1) {
      const jf = jumpingFish[i];
      const u = ((timeSec * jf.speed + jf.phase) % 1 + 1) % 1;
      if (u < 0.56) {
        const p = u / 0.56;
        const arc = 4 * jf.height * p * (1 - p);
        const dx = (p - 0.5) * jf.radius * 2;
        jf.root.visible = true;
        jf.root.position.set(
          jf.cx + Math.cos(jf.ang) * dx,
          -0.02 + arc,
          jf.cz + Math.sin(jf.ang) * dx
        );
        jf.root.rotation.y = jf.ang + Math.PI / 2;
        jf.root.rotation.x = -(1 - 2 * p) * 0.85;
        jf.tailPivot.rotation.y = Math.sin(timeSec * 18 + i) * 0.35;
        jf.ringA.visible = p > 0.82;
        if (jf.ringA.visible) {
          const rp = (p - 0.82) / 0.18;
          jf.ringA.position.set(jf.root.position.x, -0.008, jf.root.position.z);
          jf.ringA.scale.setScalar(0.25 + rp * 1.2);
          jf.matA.opacity = (1 - rp) * 0.7;
        }
      } else {
        jf.root.visible = false;
        jf.ringA.visible = false;
      }
    }

    // Drifting glowing golden fireflies
    for (let i = 0; i < fireflies.length; i += 1) {
      const ff = fireflies[i];
      ff.mesh.position.set(
        ff.baseX + Math.cos(timeSec * ff.speed * 0.72 + ff.phase) * 0.32,
        ff.baseY + Math.sin(timeSec * ff.speed + ff.phase) * 0.24,
        ff.baseZ + Math.sin(timeSec * ff.speed * 0.5 + ff.phase) * 0.22
      );
    }
  };

  update(1.2);

  const dispose = (): void => {
    for (let i = 0; i < wildlifeEntries.length; i += 1) {
      wildlifeEntries[i].rig.dispose();
    }
  };

  return { update, dispose };
}
