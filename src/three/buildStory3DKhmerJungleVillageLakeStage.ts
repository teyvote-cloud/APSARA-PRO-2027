import * as THREE from "three";
import {
  buildKhmerStiltHouse,
  buildSugarPalmTree,
  createWoodPlankTexture,
} from "./buildStory3DKhmerProps";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import {
  buildDeepJungleStage,
  type DeepJungleStageController,
} from "./buildStory3DKhmerJungleStage";

export interface DeepJungleVillageLakeStageController {
  update: (timeSec: number) => void;
  dispose: () => void;
}

interface VillageWalker {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  role: "walk" | "wave" | "chat";
  phase: number;
  baseY: number;
  pathPts?: ReadonlyArray<{ x: number; z: number }>;
  walkSpeed?: number;
}

function createLateriteVillageRoadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#b07446";
    ctx.fillRect(0, 0, 512, 256);
    // Warm compacted wheel ruts along the village dirt road
    ctx.fillStyle = "#945e36";
    ctx.fillRect(0, 48, 512, 34);
    ctx.fillRect(0, 174, 512, 34);
    // Sandy highlights & soft grass-edge speckling
    for (let i = 0; i < 360; i += 1) {
      const h1 = Math.sin(i * 23.17 + 0.7) * 43758.5453;
      const h2 = Math.sin(i * 41.91 + 1.9) * 24634.6345;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 256;
      ctx.fillStyle = i % 3 === 0 ? "#c99260" : i % 3 === 1 ? "#7e4d2c" : "#d8ae82";
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.ellipse(x, y, 4 + (i % 5) * 3, 2 + (i % 3) * 2, (i % 4) * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    // Soft grassy verge blend along top and bottom borders
    const topGrad = ctx.createLinearGradient(0, 0, 0, 34);
    topGrad.addColorStop(0, "rgba(74, 122, 53, 0.85)");
    topGrad.addColorStop(1, "rgba(74, 122, 53, 0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, 512, 34);
    const botGrad = ctx.createLinearGradient(0, 222, 0, 256);
    botGrad.addColorStop(0, "rgba(74, 122, 53, 0)");
    botGrad.addColorStop(1, "rgba(74, 122, 53, 0.85)");
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, 222, 512, 34);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(6, 1);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Full-screen animated composite stage combining:
 * - Deep Jungle & Exotic Wildlife Sanctuary (ancient trees, lianas, waterfall, emerald lagoon,
 *   glowing mushrooms, leaping fish, fireflies, giant butterflies & 17 animated wildlife species)
 * - Cambodian Village Road (red-earth laterite road, bamboo fences, glowing lanterns,
 *   wooden stilt houses with cooking smoke, glazed water jar, sugar palms & strolling villagers)
 * - Lakeside Shore (timber pier jutting into the emerald lagoon & gently bobbing wooden sampan boat)
 * Foreground center (x: -2.8..+2.8, z: -1.8..+2.4) stays flat, dry & unobstructed for Story 3D actors.
 */
export function buildDeepJungleVillageLakeStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): DeepJungleVillageLakeStageController {
  // Reuse the complete deep jungle & exotic wildlife sanctuary directly inside `group`
  const jungleCtrl: DeepJungleStageController = buildDeepJungleStage(group, helpers);

  const { trackGeo, trackMat, trackTex } = helpers;
  const registerTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);

  const swayLanterns: Array<{ pivot: THREE.Object3D; phase: number }> = [];
  const villagers: VillageWalker[] = [];

  // Shared materials for village road, stilt houses, fences, pier & boat
  const roadTex = registerTex(createLateriteVillageRoadTexture());
  const plankTex = registerTex(createWoodPlankTexture("#7d5636", "#5c3b22"));
  plankTex.repeat.set(2, 1);

  const roadMat = trackMat(new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.94, metalness: 0.0 }));
  const plankMat = trackMat(new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.84, metalness: 0.02 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.86 }));
  const bambooMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xa38748, roughness: 0.78 }));
  const wallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8a5b35, roughness: 0.84 }));
  const glowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde68a }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.3, metalness: 0.72 }));

  // ---------------------------------------------------------------------------
  // 1. WIDE RED-EARTH CAMBODIAN VILLAGE ROAD (ផ្លូវភូមិដីក្រហម)
  // ---------------------------------------------------------------------------
  const mainRoad = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(34, 3.1)), roadMat);
  mainRoad.rotation.x = -Math.PI / 2;
  mainRoad.position.set(0, -0.017, 0.25);
  mainRoad.receiveShadow = true;
  group.add(mainRoad);

  // Branch sandy footpath leading straight back to the lakeside timber pier
  const pierPath = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.15, 2.15)), roadMat);
  pierPath.rotation.x = -Math.PI / 2;
  pierPath.rotation.z = Math.PI / 2;
  pierPath.position.set(0.45, -0.016, -2.55);
  pierPath.receiveShadow = true;
  group.add(pierPath);

  // Rustic bamboo fences bordering left & right sides of the village road
  const buildBambooFence = (xStart: number, xEnd: number, z: number) => {
    const len = Math.abs(xEnd - xStart);
    const midX = (xStart + xEnd) / 2;
    const railTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, len, 6)), bambooMat);
    railTop.rotation.z = Math.PI / 2;
    railTop.position.set(midX, 0.66, z);
    const railMid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, len, 6)), bambooMat);
    railMid.rotation.z = Math.PI / 2;
    railMid.position.set(midX, 0.36, z);
    group.add(railTop, railMid);

    const posts = Math.max(2, Math.floor(len / 1.15) + 1);
    for (let i = 0; i < posts; i += 1) {
      const px = xStart + (len * i) / (posts - 1);
      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.052, 0.88, 6)), bambooMat);
      post.position.set(px, 0.44, z);
      group.add(post);
    }
  };
  buildBambooFence(-10.4, -4.4, -1.65);
  buildBambooFence(4.4, 10.4, -1.65);

  // Swaying bamboo roadside lantern posts
  const buildLanternPost = (x: number, z: number, phase: number) => {
    const postGroup = new THREE.Group();
    postGroup.position.set(x, 0, z);
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.055, 2.35, 6)), bambooMat);
    pole.position.y = 1.175;
    const arm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.028, 0.56, 5)), bambooMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(x < 0 ? 0.24 : -0.24, 2.28, 0);
    const pivot = new THREE.Group();
    pivot.position.set(x < 0 ? 0.44 : -0.44, 2.24, 0);
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.22, 4)), woodMat);
    cord.position.y = -0.11;
    const lantern = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.15, 0)), glowMat);
    lantern.position.y = -0.28;
    lantern.scale.set(0.95, 1.25, 0.95);
    pivot.add(cord, lantern);
    postGroup.add(pole, arm, pivot);
    group.add(postGroup);
    swayLanterns.push({ pivot, phase });
  };
  buildLanternPost(-4.35, -1.55, 0.2);
  buildLanternPost(4.35, -1.55, 1.6);
  buildLanternPost(-8.55, -1.6, 2.8);
  buildLanternPost(8.55, -1.6, 4.1);

  // ---------------------------------------------------------------------------
  // 2. TRADITIONAL KHMER STILT HOUSES & SUGAR PALMS ON OUTER VILLAGE EDGES
  // ---------------------------------------------------------------------------
  buildKhmerStiltHouse(group, helpers, {
    x: -9.55,
    z: -2.45,
    rotY: 0.48,
    scale: 0.9,
    roofColor: 0x9a3412,
    wallMat,
    woodMat,
    glowMat,
    goldMat,
    withSmoke: true,
  });
  buildKhmerStiltHouse(group, helpers, {
    x: 9.65,
    z: -2.55,
    rotY: -0.48,
    scale: 0.88,
    roofColor: 0x854d0e,
    wallMat,
    woodMat,
    glowMat,
    goldMat,
    withSmoke: true,
  });

  // Flanking Khmer sugar palms near the stilt houses
  const palmTrunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6c513a, roughness: 0.9 }));
  const palmFrondMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.78 }));
  const palmFruitMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2f24, roughness: 0.72 }));
  buildSugarPalmTree(group, helpers, { x: -11.1, z: -1.4, scale: 1.08, leanZ: 0.08, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
  buildSugarPalmTree(group, helpers, { x: 11.2, z: -1.5, scale: 1.05, leanZ: -0.07, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });

  // Roadside glazed Khmer water jar (ពាងទឹក) & resting bench
  const jarPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.28, 0.22),
    new THREE.Vector2(0.29, 0.42),
    new THREE.Vector2(0.21, 0.6),
    new THREE.Vector2(0.24, 0.66),
  ];
  const jarMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(jarPts, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x6b3a1f, roughness: 0.35, metalness: 0.16 }))
  );
  jarMesh.position.set(-5.25, 0, -1.95);
  group.add(jarMesh);

  const benchGroup = new THREE.Group();
  benchGroup.position.set(5.45, 0, -1.92);
  const benchSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.08, 0.38)), plankMat);
  benchSeat.position.y = 0.4;
  const bLegL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.4, 0.32)), woodMat);
  bLegL.position.set(-0.42, 0.2, 0);
  const bLegR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.4, 0.32)), woodMat);
  bLegR.position.set(0.42, 0.2, 0);
  benchGroup.add(benchSeat, bLegL, bLegR);
  group.add(benchGroup);

  // ---------------------------------------------------------------------------
  // 3. LAKESIDE TIMBER PIER (ស្ពានឈើមាត់បឹង) & BOBBING WOODEN BOAT (ទូកខ្មែរ)
  // ---------------------------------------------------------------------------
  const pierGroup = new THREE.Group();
  pierGroup.position.set(0.45, 0, -4.35);
  const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.32, 0.09, 2.25)), plankMat);
  deck.position.set(0, 0.14, -0.78);
  deck.castShadow = true;
  deck.receiveShadow = true;
  pierGroup.add(deck);
  for (const px of [-0.56, 0.56]) {
    for (const pz of [0.1, -0.82, -1.72]) {
      const piling = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 0.72, 7)), woodMat);
      piling.position.set(px, 0.14, pz);
      pierGroup.add(piling);
    }
  }
  const railL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 1.85, 6)), bambooMat);
  railL.rotation.x = Math.PI / 2;
  railL.position.set(-0.56, 0.5, -0.8);
  const railR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 1.85, 6)), bambooMat);
  railR.rotation.x = Math.PI / 2;
  railR.position.set(0.56, 0.5, -0.8);
  pierGroup.add(railL, railR);
  group.add(pierGroup);

  // Bobbing wooden Khmer sampan boat floating peacefully beside the pier
  const boatGroup = new THREE.Group();
  boatGroup.position.set(-0.55, 0.04, -6.55);
  boatGroup.rotation.y = 0.35;
  const hull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.22, 1.85)), woodMat);
  hull.position.y = 0.08;
  const bow = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.36, 0.58, 4)), woodMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.z = Math.PI / 4;
  bow.position.set(0, 0.12, 1.15);
  const stern = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.36, 0.58, 4)), woodMat);
  stern.rotation.x = -Math.PI / 2;
  stern.rotation.z = Math.PI / 4;
  stern.position.set(0, 0.12, -1.15);
  const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.05, 0.24)), plankMat);
  seat.position.set(0, 0.18, 0);
  boatGroup.add(hull, bow, stern, seat);
  group.add(boatGroup);

  // ---------------------------------------------------------------------------
  // 4. LIVELY KHMER VILLAGERS STROLLING THE ROAD & WAVING BY THE LAKE
  // ---------------------------------------------------------------------------
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcf9b72, roughness: 0.72 }));
  const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85 }));

  const buildVillager = (opts: {
    x: number;
    z: number;
    rotY: number;
    role: "walk" | "wave" | "chat";
    phase: number;
    topHex: number;
    botHex: number;
    isFemale?: boolean;
    pathPts?: ReadonlyArray<{ x: number; z: number }>;
    walkSpeed?: number;
  }) => {
    const root = new THREE.Group();
    root.position.set(opts.x, 0, opts.z);
    root.rotation.y = opts.rotY;

    const topMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.topHex, roughness: 0.76 }));
    const botMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.botHex, roughness: 0.82 }));
    const legGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.036, 0.34, 7));

    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.075, 0.34, 0);
    const lL = new THREE.Mesh(legGeo, skinMat);
    lL.position.y = -0.17;
    leftLeg.add(lL);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.075, 0.34, 0);
    const rL = new THREE.Mesh(legGeo, skinMat);
    rL.position.y = -0.17;
    rightLeg.add(rL);

    const body = new THREE.Group();
    body.position.y = 0.32;
    const bottom = new THREE.Mesh(
      trackGeo(
        opts.isFemale
          ? new THREE.CylinderGeometry(0.115, 0.17, 0.34, 9)
          : new THREE.CylinderGeometry(0.11, 0.13, 0.18, 8)
      ),
      botMat
    );
    bottom.position.y = opts.isFemale ? 0.02 : 0.06;
    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.112, 0.31, 9)), topMat);
    torso.position.y = 0.26;
    torso.castShadow = true;

    const armGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.03, 0.26, 6));
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.145, 0.36, 0);
    const lA = new THREE.Mesh(armGeo, topMat);
    lA.position.y = -0.11;
    leftArm.add(lA);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.145, 0.36, 0);
    const rA = new THREE.Mesh(armGeo, topMat);
    rA.position.y = -0.11;
    rightArm.add(rA);

    const head = new THREE.Group();
    head.position.y = 0.55;
    const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.125, 10, 8)), skinMat);
    const hair = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.13, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      hairMat
    );
    hair.position.y = 0.018;
    head.add(skull, hair);

    body.add(bottom, torso, leftArm, rightArm, head);
    root.add(leftLeg, rightLeg, body);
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
      baseY: 0.32,
      pathPts: opts.pathPts,
      walkSpeed: opts.walkSpeed,
    });
  };

  buildVillager({
    x: -5.6,
    z: 0.1,
    rotY: Math.PI / 2,
    role: "walk",
    phase: 0.2,
    topHex: 0xfef3c7,
    botHex: 0x1e3a8a,
    pathPts: [
      { x: -7.2, z: -0.2 },
      { x: -3.2, z: -0.2 },
      { x: -3.2, z: 0.7 },
      { x: -7.2, z: 0.7 },
    ],
    walkSpeed: 0.085,
  });
  buildVillager({
    x: 5.6,
    z: 0.2,
    rotY: -Math.PI / 2,
    role: "walk",
    phase: 2.1,
    topHex: 0xfce7f3,
    botHex: 0x831843,
    isFemale: true,
    pathPts: [
      { x: 7.2, z: 0.7 },
      { x: 3.3, z: 0.7 },
      { x: 3.3, z: -0.2 },
      { x: 7.2, z: -0.2 },
    ],
    walkSpeed: 0.08,
  });
  buildVillager({
    x: 0.85,
    z: -4.15,
    rotY: -0.35,
    role: "wave",
    phase: 0.9,
    topHex: 0xe0f2fe,
    botHex: 0x0f766e,
    isFemale: true,
  });
  buildVillager({
    x: -4.8,
    z: -1.35,
    rotY: 0.95,
    role: "chat",
    phase: 1.5,
    topHex: 0xf8fafc,
    botHex: 0x334155,
  });

  // ---------------------------------------------------------------------------
  // ANIMATION LOOP (Zero per-frame allocations)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    jungleCtrl.update(timeSec);

    // Gentle lakeside boat bobbing & swaying roadside lanterns
    boatGroup.position.y = 0.04 + Math.sin(timeSec * 1.45) * 0.032;
    boatGroup.rotation.z = Math.sin(timeSec * 1.15) * 0.045;
    boatGroup.rotation.x = Math.cos(timeSec * 0.95) * 0.025;

    for (let i = 0; i < swayLanterns.length; i += 1) {
      const sl = swayLanterns[i];
      sl.pivot.rotation.z = Math.sin(timeSec * 1.5 + sl.phase) * 0.085;
    }

    // Animated strolling & gesturing villagers
    for (let i = 0; i < villagers.length; i += 1) {
      const v = villagers[i];
      const t = timeSec + v.phase;
      if (v.role === "walk" && v.pathPts && v.pathPts.length >= 2) {
        const pts = v.pathPts;
        const speed = v.walkSpeed ?? 0.08;
        const cycle = ((timeSec * speed + v.phase * 0.15) % 1 + 1) % 1;
        const scaled = cycle * pts.length;
        const segIdx = Math.floor(scaled) % pts.length;
        const nextIdx = (segIdx + 1) % pts.length;
        const frac = scaled - Math.floor(scaled);
        const p0 = pts[segIdx];
        const p1 = pts[nextIdx];
        v.root.position.set(p0.x + (p1.x - p0.x) * frac, 0, p0.z + (p1.z - p0.z) * frac);
        v.root.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z);

        const stride = Math.sin(timeSec * 6.0 + v.phase * 3);
        v.leftLeg.rotation.x = stride * 0.45;
        v.rightLeg.rotation.x = -stride * 0.45;
        v.leftArm.rotation.x = -stride * 0.38;
        v.rightArm.rotation.x = stride * 0.38;
        v.body.position.y = v.baseY + Math.abs(stride) * 0.026;
      } else if (v.role === "wave") {
        v.body.position.y = v.baseY + Math.sin(t * 2.2) * 0.015;
        v.rightArm.rotation.x = -2.3;
        v.rightArm.rotation.z = -0.32 + Math.sin(t * 4.9) * 0.26;
        v.head.rotation.y = Math.sin(t * 1.4) * 0.16;
      } else {
        const nod = Math.sin(t * 3.4);
        v.body.position.y = v.baseY + Math.sin(t * 2.0) * 0.012;
        v.leftArm.rotation.x = -0.6 + nod * 0.2;
        v.rightArm.rotation.x = -0.52 - nod * 0.22;
        v.head.rotation.x = nod * 0.07;
      }
    }
  };

  update(1.2);

  const dispose = (): void => {
    jungleCtrl.dispose();
  };

  return { update, dispose };
}
