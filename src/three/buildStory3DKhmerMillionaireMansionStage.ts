import * as THREE from "three";
import {
  buildButterfly,
  buildFallingLeafField,
  buildFloatingCloud,
  buildLushBush,
  buildMountainRange,
  buildMountainSunbeamShaft,
  buildSoaringBird,
  buildSugarPalmTree,
  createGrassGroundTexture,
  createWoodPlankTexture,
} from "./buildStory3DKhmerProps";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import { createStory3DPetBuilder } from "./buildStory3DPetProps";
import {
  createPetRoamRuntime,
  stepPetRoamRuntime,
  type PetRoamHumanSnapshot,
  type PetRoamObstacle,
  type PetRoamRuntime,
} from "../utils/story3dPetRoam";

export interface KhmerMillionaireMansionController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: readonly PetRoamHumanSnapshot[],
    wallTimeSec: number
  ) => void;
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

interface StagePetNode {
  root: THREE.Group;
  rt: PetRoamRuntime;
  phase: number;
}

function createTeakPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#6e3f1f";
    ctx.fillRect(0, 0, 512, 512);
    // Warm vertical carved wood boards with subtle gold-toned grain highlights
    const planks = 8;
    const pw = 512 / planks;
    for (let i = 0; i < planks; i += 1) {
      const x = i * pw;
      const shade = ((i * 29) & 15) - 7;
      ctx.fillStyle = `rgb(${112 + shade},${64 + shade},${32 + Math.floor(shade * 0.5)})`;
      ctx.fillRect(x + 2, 0, pw - 4, 512);
      ctx.fillStyle = "rgba(42, 20, 8, 0.45)";
      ctx.fillRect(x, 0, 3, 512);
      // Carved recessed frame panel motif
      ctx.strokeStyle = "rgba(218, 174, 88, 0.25)";
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 9, 28, pw - 18, 200);
      ctx.strokeRect(x + 9, 268, pw - 18, 210);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createKhmerTileRoofTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#8a2c1c";
    ctx.fillRect(0, 0, 512, 512);
    const rows = 14;
    const cols = 16;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = c * cw + ((r % 2) * cw) * 0.5 - cw * 0.25;
        const y = r * rh;
        const v = ((r * 17 + c * 31) & 15) - 7;
        ctx.fillStyle = `rgb(${156 + v},${54 + Math.floor(v * 0.6)},${30 + Math.floor(v * 0.4)})`;
        ctx.fillRect(x + 1, y + 1, cw - 2, rh - 3);
        ctx.fillStyle = "rgba(255, 205, 130, 0.14)";
        ctx.fillRect(x + 3, y + 2, cw - 6, 4);
      }
      ctx.fillStyle = "rgba(40, 12, 8, 0.45)";
      ctx.fillRect(0, r * rh + rh - 3, 512, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createCourtyardStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#b8a686";
    ctx.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 6; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        const x = c * 85;
        const y = r * 85;
        const v = ((r * 23 + c * 37) & 15) - 7;
        ctx.fillStyle = `rgb(${188 + v},${170 + v},${136 + v})`;
        ctx.fillRect(x + 3, y + 3, 79, 79);
      }
    }
    // Decorative warm border trim
    ctx.strokeStyle = "rgba(180, 128, 48, 0.25)";
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 488, 488);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Full-screen living 3D stage background:
 * Grand Ancient Khmer Millionaire's Stilt Mansion with carved teak double doors (auto-open!),
 * wide walkable staircase (y=0 -> y=1.65 exact match to resolveStageTerrain),
 * raised golden teak veranda (y=1.65), shaded lounge beneath stilts,
 * 6 giant swaying ancient shade trees surrounding the estate, lotus fountain basins,
 * fluttering silk banners, glowing courtyard lanterns, soaring birds, falling leaves,
 * and 13 diverse living animated pets roaming freely across the entire mansion yard!
 */
export function buildKhmerMillionaireMansionStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerMillionaireMansionController {
  const { trackGeo, trackMat, trackTex, reg } = helpers;
  const ownGeos: THREE.BufferGeometry[] = [];
  const ownMats: THREE.Material[] = [];
  const ownTexs: THREE.Texture[] = [];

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

  const propHelpers = { trackGeo, trackMat, reg };
  const petBuilder = createStory3DPetBuilder({ trackGeo: regGeo, trackMat: regMat });

  const swayNodes: SwayNode[] = [];
  const petNodes: StagePetNode[] = [];
  const fountainRipples: Array<{ ring: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = [];
  const lanternGlows: THREE.Mesh[] = [];
  const pollenMotes: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
  }> = [];

  // Shared high-craft textures & PBR materials
  const grassTex = regTex(createGrassGroundTexture("#3f7537", "#6fb052"));
  grassTex.repeat.set(8, 6);
  const deckWoodTex = regTex(createWoodPlankTexture("#8e562b", "#5c3314"));
  deckWoodTex.repeat.set(4, 2);
  const teakWallTex = regTex(createTeakPanelTexture());
  const roofTileTex = regTex(createKhmerTileRoofTexture());
  const stoneTex = regTex(createCourtyardStoneTexture());

  const matGrass = regMat(new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 }));
  const matStone = regMat(new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.82 }));
  const matStoneDark = regMat(new THREE.MeshStandardMaterial({ color: 0x7c705c, roughness: 0.9 }));
  const matTeakDeck = regMat(new THREE.MeshStandardMaterial({ map: deckWoodTex, roughness: 0.62, metalness: 0.06 }));
  const matTeakWall = regMat(new THREE.MeshStandardMaterial({ map: teakWallTex, roughness: 0.68, metalness: 0.05 }));
  const matTeakDark = regMat(new THREE.MeshStandardMaterial({ color: 0x4b2812, roughness: 0.72, metalness: 0.05 }));
  const matGold = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6b44c,
      roughness: 0.3,
      metalness: 0.82,
      emissive: 0x3a2404,
      emissiveIntensity: 0.16,
    })
  );
  const matRoofTile = regMat(new THREE.MeshStandardMaterial({ map: roofTileTex, roughness: 0.56, metalness: 0.1 }));
  const matSilkRed = regMat(
    new THREE.MeshStandardMaterial({ color: 0xc22b2b, roughness: 0.76, side: THREE.DoubleSide })
  );
  const matSilkGold = regMat(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.68, side: THREE.DoubleSide })
  );
  const matWindowGlow = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffdf99,
      emissive: 0xffa838,
      emissiveIntensity: 1.35,
      roughness: 0.25,
    })
  );
  const matInteriorFloor = regMat(new THREE.MeshStandardMaterial({ color: 0x9b2d22, roughness: 0.85 }));
  const matBark = regMat(new THREE.MeshStandardMaterial({ color: 0x4e3726, roughness: 0.95 }));
  const matFoliageDeep = regMat(new THREE.MeshStandardMaterial({ color: 0x1e5c2c, roughness: 0.88 }));
  const matFoliageMid = regMat(new THREE.MeshStandardMaterial({ color: 0x2f7e3a, roughness: 0.84 }));
  const matFoliageBright = regMat(new THREE.MeshStandardMaterial({ color: 0x5fb04c, roughness: 0.8 }));
  const matVine = regMat(new THREE.MeshStandardMaterial({ color: 0x417034, roughness: 0.9 }));
  const matWater = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x3ec6de,
      roughness: 0.14,
      metalness: 0.28,
      transparent: true,
      opacity: 0.86,
    })
  );
  const matLotusPink = regMat(new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.55 }));
  const matLotusPad = regMat(new THREE.MeshStandardMaterial({ color: 0x2e7d47, roughness: 0.65 }));
  const matPollen = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xffe596,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const boxGeo = regGeo(new THREE.BoxGeometry(1, 1, 1));
  const cylGeo = regGeo(new THREE.CylinderGeometry(1, 1, 1, 14));
  const coneGeo = regGeo(new THREE.ConeGeometry(1, 1, 10));
  const sphereGeo = regGeo(new THREE.SphereGeometry(1, 14, 10));
  const dodecGeo = regGeo(new THREE.DodecahedronGeometry(1, 1));
  const ringGeo = regGeo(new THREE.RingGeometry(0.75, 1.0, 26));
  ringGeo.rotateX(-Math.PI / 2);

  // ---------------------------------------------------------------------------
  // 1. ESTATE LANDSCAPE, COURTYARD, MOUNTAINS & CLOUDS
  // ---------------------------------------------------------------------------
  buildMountainRange(group, propHelpers, {
    z: -24.5,
    farColor: 0x406c70,
    nearColor: 0x2c5c43,
    canopyColor: 0x1e5c2c,
    withAnimatedMist: true,
  });

  const cloudSpots: Array<[number, number, number, number]> = [
    [-12, 11.4, -21.5, 1.4],
    [0, 12.2, -22.2, 1.65],
    [12, 10.9, -20.8, 1.25],
  ];
  for (let ci = 0; ci < cloudSpots.length; ci += 1) {
    const [cx, cy, cz, sc] = cloudSpots[ci];
    buildFloatingCloud(group, propHelpers, {
      baseX: cx,
      y: cy,
      z: cz,
      scale: sc,
      color: 0xfff8ea,
      speed: 0.14 + sc * 0.04,
      span: 1.8,
      phase: ci * 1.4,
    });
  }

  // Expansive lush manicured mansion lawn (grounded flush at y = 0!)
  const lawn = new THREE.Mesh(boxGeo, matGrass);
  lawn.scale.set(44, 0.8, 36);
  lawn.position.set(0, -0.4, -2.5);
  lawn.receiveShadow = true;
  group.add(lawn);

  // Carved sandstone grand front courtyard & walkway leading straight to the mansion stairs
  const walkway = new THREE.Mesh(boxGeo, matStone);
  walkway.scale.set(4.6, 0.06, 10.5);
  walkway.position.set(0, 0.005, 5.2);
  walkway.receiveShadow = true;
  group.add(walkway);

  const underHousePad = new THREE.Mesh(boxGeo, matStone);
  underHousePad.scale.set(12.2, 0.07, 7.6);
  underHousePad.position.set(0, 0.006, -4.6);
  underHousePad.receiveShadow = true;
  group.add(underHousePad);

  // Ornate back estate low wall with gilded corner finials (far z = -12.8)
  const backWall = new THREE.Mesh(boxGeo, matStone);
  backWall.scale.set(30, 1.25, 0.48);
  backWall.position.set(0, 0.625, -13.2);
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  group.add(backWall);

  for (let px = -14; px <= 14; px += 7) {
    const pillar = new THREE.Mesh(boxGeo, matStoneDark);
    pillar.scale.set(0.75, 2.0, 0.75);
    pillar.position.set(px, 1.0, -13.2);
    pillar.castShadow = true;
    group.add(pillar);

    const cap = new THREE.Mesh(coneGeo, matGold);
    cap.scale.set(0.46, 0.65, 0.46);
    cap.position.set(px, 2.32, -13.2);
    group.add(cap);
  }

  // Twin sparkling lotus fountain basins flanking the grand staircase
  for (const side of [-1, 1]) {
    const fx = side * 3.85;
    const fz = -0.35;
    const rim = new THREE.Mesh(cylGeo, matStone);
    rim.scale.set(1.12, 0.42, 1.12);
    rim.position.set(fx, 0.21, fz);
    rim.castShadow = true;
    rim.receiveShadow = true;
    group.add(rim);

    const water = new THREE.Mesh(cylGeo, matWater);
    water.scale.set(0.95, 0.06, 0.95);
    water.position.set(fx, 0.39, fz);
    group.add(water);

    const pad = new THREE.Mesh(cylGeo, matLotusPad);
    pad.scale.set(0.28, 0.02, 0.28);
    pad.position.set(fx + side * 0.36, 0.425, fz + 0.16);
    group.add(pad);

    const bloom = new THREE.Mesh(sphereGeo, matLotusPink);
    bloom.scale.set(0.11, 0.09, 0.11);
    bloom.position.set(fx + side * 0.36, 0.47, fz + 0.16);
    group.add(bloom);

    const spout = new THREE.Mesh(cylGeo, matGold);
    spout.scale.set(0.12, 0.56, 0.12);
    spout.position.set(fx, 0.56, fz);
    group.add(spout);

    const rMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xe6fbff,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    );
    const rip = new THREE.Mesh(ringGeo, rMat);
    rip.position.set(fx, 0.428, fz);
    group.add(rip);
    fountainRipples.push({ ring: rip, mat: rMat, phase: side > 0 ? 0.5 : 0 });
  }

  // Golden Khmer Courtyard Lanterns lining the front stone path
  const lanternCoords: Array<[number, number]> = [
    [-2.55, 2.2],
    [2.55, 2.2],
    [-2.55, 5.4],
    [2.55, 5.4],
  ];
  for (const [lx, lz] of lanternCoords) {
    const post = new THREE.Mesh(cylGeo, matTeakDark);
    post.scale.set(0.09, 1.55, 0.09);
    post.position.set(lx, 0.775, lz);
    post.castShadow = true;
    group.add(post);

    const base = new THREE.Mesh(boxGeo, matStoneDark);
    base.scale.set(0.36, 0.24, 0.36);
    base.position.set(lx, 0.12, lz);
    group.add(base);

    const globe = new THREE.Mesh(sphereGeo, matWindowGlow);
    globe.scale.setScalar(0.18);
    globe.position.set(lx, 1.68, lz);
    group.add(globe);
    lanternGlows.push(globe);

    const hat = new THREE.Mesh(coneGeo, matGold);
    hat.scale.set(0.3, 0.24, 0.3);
    hat.position.set(lx, 1.92, lz);
    group.add(hat);
  }

  // ---------------------------------------------------------------------------
  // 2. GRAND ANCIENT KHMER MILLIONAIRE STILT MANSION (x=0, VERANDA y=1.65)
  // ---------------------------------------------------------------------------
  const mansion = new THREE.Group();
  const floorY = 1.65;

  // Massive carved teak stilts grounded on sculpted stone lotus plinths (15 columns)
  const stiltXs = [-5.0, -2.5, 0, 2.5, 5.0];
  const stiltZs = [-2.65, -4.65, -6.55];
  for (const sx of stiltXs) {
    for (const sz of stiltZs) {
      // Keep the very center under-stair path clean while supporting corners strongly
      const plinth = new THREE.Mesh(cylGeo, matStone);
      plinth.scale.set(0.34, 0.28, 0.34);
      plinth.position.set(sx, 0.14, sz);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      mansion.add(plinth);

      const goldRing = new THREE.Mesh(cylGeo, matGold);
      goldRing.scale.set(0.28, 0.08, 0.28);
      goldRing.position.set(sx, 0.3, sz);
      mansion.add(goldRing);

      const col = new THREE.Mesh(cylGeo, matTeakDark);
      col.scale.set(0.22, floorY - 0.12, 0.22);
      col.position.set(sx, (floorY - 0.12) * 0.5 + 0.12, sz);
      col.castShadow = true;
      col.receiveShadow = true;
      mansion.add(col);
    }
  }

  // Shaded ground-level lounge bench (krae) with golden silk cushions underneath the stilts
  const krae = new THREE.Mesh(boxGeo, matTeakDeck);
  krae.scale.set(2.4, 0.16, 1.35);
  krae.position.set(-3.4, 0.48, -3.7);
  krae.castShadow = true;
  mansion.add(krae);
  for (const [lx, lz] of [
    [-4.35, -4.2],
    [-2.45, -4.2],
    [-4.35, -3.2],
    [-2.45, -3.2],
  ]) {
    const leg = new THREE.Mesh(boxGeo, matTeakDark);
    leg.scale.set(0.12, 0.44, 0.12);
    leg.position.set(lx, 0.22, lz);
    mansion.add(leg);
  }
  const pillow = new THREE.Mesh(boxGeo, matSilkRed);
  pillow.scale.set(0.45, 0.16, 0.72);
  pillow.position.set(-4.2, 0.62, -3.7);
  mansion.add(pillow);

  // Grand raised golden teak veranda deck (EXACT MATCH to resolveStageTerrain: x∈[-5.6,5.6], z∈[-6.8,-2.35], topY=1.65)
  const veranda = new THREE.Mesh(boxGeo, matTeakDeck);
  veranda.scale.set(11.3, 0.24, 4.5);
  veranda.position.set(0, floorY - 0.12, -4.575);
  veranda.castShadow = true;
  veranda.receiveShadow = true;
  mansion.add(veranda);

  // Golden fascia beam edging around the entire veranda deck
  const frontBeam = new THREE.Mesh(boxGeo, matGold);
  frontBeam.scale.set(11.36, 0.1, 0.12);
  frontBeam.position.set(0, floorY - 0.08, -2.32);
  mansion.add(frontBeam);

  // Carved teak railings along the front veranda — leaving wide stair opening x∈[-1.45, 1.45]!
  const buildRailing = (cx: number, cz: number, lengthX: number, lengthZ: number): void => {
    const topRail = new THREE.Mesh(boxGeo, matTeakDark);
    topRail.scale.set(lengthX || 0.12, 0.1, lengthZ || 0.12);
    topRail.position.set(cx, floorY + 0.86, cz);
    topRail.castShadow = true;
    mansion.add(topRail);

    const lowRail = new THREE.Mesh(boxGeo, matGold);
    lowRail.scale.set(lengthX || 0.09, 0.07, lengthZ || 0.09);
    lowRail.position.set(cx, floorY + 0.26, cz);
    mansion.add(lowRail);

    const count = Math.max(3, Math.floor((lengthX || lengthZ) / 0.55));
    for (let i = 0; i <= count; i += 1) {
      const f = count === 0 ? 0 : i / count - 0.5;
      const post = new THREE.Mesh(boxGeo, matTeakDeck);
      post.scale.set(0.08, 0.86, 0.08);
      post.position.set(
        cx + (lengthX > 0 ? f * lengthX : 0),
        floorY + 0.43,
        cz + (lengthZ > 0 ? f * lengthZ : 0)
      );
      mansion.add(post);
    }
  };
  buildRailing(-3.55, -2.38, 4.05, 0);
  buildRailing(3.55, -2.38, 4.05, 0);
  buildRailing(-5.55, -4.58, 0, 4.4);
  buildRailing(5.55, -4.58, 0, 4.4);

  // Corner golden lotus newel posts flanking the stair opening
  for (const side of [-1, 1]) {
    const newel = new THREE.Mesh(boxGeo, matTeakDark);
    newel.scale.set(0.24, 1.15, 0.24);
    newel.position.set(side * 1.56, floorY + 0.56, -2.36);
    mansion.add(newel);

    const finial = new THREE.Mesh(coneGeo, matGold);
    finial.scale.set(0.18, 0.36, 0.18);
    finial.position.set(side * 1.56, floorY + 1.3, -2.36);
    mansion.add(finial);
  }

  // Grand Walkable Carved Staircase (EXACT MATCH to resolveStageTerrain: x∈[-1.45,1.45], z∈[-2.35, 0.25], y=1.65->0)
  const stairSteps = 11;
  const zTop = -2.35;
  const zBot = 0.25;
  for (let s = 0; s < stairSteps; s += 1) {
    const t = (s + 0.5) / stairSteps;
    const stepTopY = (s + 1) * (floorY / stairSteps);
    const sz = zBot + (zTop - zBot) * t;
    const step = new THREE.Mesh(boxGeo, matTeakDeck);
    step.scale.set(2.94, 0.16, 0.32);
    step.position.set(0, stepTopY - 0.08, sz);
    step.castShadow = true;
    step.receiveShadow = true;
    mansion.add(step);

    // Subtle golden nosing lip on each step for clear luxury craftsmanship
    const lip = new THREE.Mesh(boxGeo, matGold);
    lip.scale.set(2.92, 0.03, 0.04);
    lip.position.set(0, stepTopY - 0.015, sz + 0.15);
    mansion.add(lip);
  }

  // Sloped stringers & sculpted golden Naga handrails on left/right edges of the staircase
  const stairLen = Math.hypot(zBot - zTop, floorY);
  const stairPitch = Math.atan2(floorY, zBot - zTop);
  for (const side of [-1, 1]) {
    const stringer = new THREE.Mesh(boxGeo, matTeakDark);
    stringer.scale.set(0.22, 0.28, stairLen + 0.25);
    stringer.position.set(side * 1.56, floorY * 0.48, (zTop + zBot) * 0.5);
    stringer.rotation.x = stairPitch;
    stringer.castShadow = true;
    mansion.add(stringer);

    const rail = new THREE.Mesh(boxGeo, matGold);
    rail.scale.set(0.14, 0.1, stairLen + 0.2);
    rail.position.set(side * 1.56, floorY * 0.48 + 0.85, (zTop + zBot) * 0.5);
    rail.rotation.x = stairPitch;
    rail.castShadow = true;
    mansion.add(rail);

    const botPost = new THREE.Mesh(boxGeo, matStoneDark);
    botPost.scale.set(0.32, 1.05, 0.32);
    botPost.position.set(side * 1.56, 0.525, zBot + 0.08);
    botPost.castShadow = true;
    mansion.add(botPost);

    const botFinial = new THREE.Mesh(coneGeo, matGold);
    botFinial.scale.set(0.2, 0.42, 0.2);
    botFinial.position.set(side * 1.56, 1.24, zBot + 0.08);
    mansion.add(botFinial);
  }

  // Upper Mansion Main Hall Structure (z ∈ [-7.8, -4.65], y ∈ [1.65, 5.15])
  const hallW = 9.8;
  const hallH = 3.5;
  const hallCenterZ = -6.22;
  const hallFrontZ = -4.62;

  // Interior warm golden hall floor & glowing back backdrop visible when double doors swing open!
  const innerRug = new THREE.Mesh(boxGeo, matInteriorFloor);
  innerRug.scale.set(4.2, 0.04, 2.8);
  innerRug.position.set(0, floorY + 0.02, -5.9);
  mansion.add(innerRug);

  const innerBackGlow = new THREE.Mesh(boxGeo, matWindowGlow);
  innerBackGlow.scale.set(3.2, 2.5, 0.12);
  innerBackGlow.position.set(0, floorY + 1.35, -7.25);
  mansion.add(innerBackGlow);

  // Back wall, side walls & left/right front walls leaving central double-doorway x∈[-1.08, 1.08]
  const backHall = new THREE.Mesh(boxGeo, matTeakWall);
  backHall.scale.set(hallW, hallH, 0.28);
  backHall.position.set(0, floorY + hallH * 0.5, -7.72);
  backHall.castShadow = true;
  mansion.add(backHall);

  for (const side of [-1, 1]) {
    const sideHall = new THREE.Mesh(boxGeo, matTeakWall);
    sideHall.scale.set(0.28, hallH, 3.12);
    sideHall.position.set(side * (hallW * 0.5), floorY + hallH * 0.5, hallCenterZ);
    sideHall.castShadow = true;
    mansion.add(sideHall);

    const frontWallSeg = new THREE.Mesh(boxGeo, matTeakWall);
    frontWallSeg.scale.set(3.8, hallH, 0.28);
    frontWallSeg.position.set(side * 3.0, floorY + hallH * 0.5, hallFrontZ);
    frontWallSeg.castShadow = true;
    frontWallSeg.receiveShadow = true;
    mansion.add(frontWallSeg);

    // Ornate golden-framed glowing upper windows on each wing
    const winFrame = new THREE.Mesh(boxGeo, matGold);
    winFrame.scale.set(1.56, 1.66, 0.36);
    winFrame.position.set(side * 3.05, floorY + 1.75, hallFrontZ + 0.04);
    mansion.add(winFrame);

    const winPane = new THREE.Mesh(boxGeo, matWindowGlow);
    winPane.scale.set(1.32, 1.4, 0.38);
    winPane.position.set(side * 3.05, floorY + 1.75, hallFrontZ + 0.04);
    mansion.add(winPane);

    // Tall veranda support pillars carrying the overhanging carved roof eaves
    const vCol = new THREE.Mesh(cylGeo, matTeakDark);
    vCol.scale.set(0.18, 3.48, 0.18);
    vCol.position.set(side * 4.85, floorY + 1.74, -2.55);
    vCol.castShadow = true;
    mansion.add(vCol);

    const vColIn = new THREE.Mesh(cylGeo, matTeakDark);
    vColIn.scale.set(0.18, 3.48, 0.18);
    vColIn.position.set(side * 1.56, floorY + 1.74, -2.55);
    vColIn.castShadow = true;
    mansion.add(vColIn);

    // Gently swaying royal crimson & gold silk porch banners
    const bannerPivot = new THREE.Group();
    bannerPivot.position.set(side * 1.56, floorY + 3.25, -2.35);
    const banner = new THREE.Mesh(boxGeo, side < 0 ? matSilkRed : matSilkGold);
    banner.scale.set(0.38, 1.35, 0.04);
    banner.position.y = -0.68;
    bannerPivot.add(banner);
    mansion.add(bannerPivot);
    swayNodes.push({
      pivot: bannerPivot,
      baseRotZ: 0,
      baseRotX: 0,
      speed: 1.45,
      amp: 0.09,
      phase: side > 0 ? 1.1 : 0,
    });

    // Hanging golden porch lanterns
    const lPivot = new THREE.Group();
    lPivot.position.set(side * 3.25, floorY + 3.35, -2.6);
    const chain = new THREE.Mesh(cylGeo, matGold);
    chain.scale.set(0.025, 0.45, 0.025);
    chain.position.y = -0.22;
    lPivot.add(chain);
    const lBulb = new THREE.Mesh(sphereGeo, matWindowGlow);
    lBulb.scale.set(0.18, 0.24, 0.18);
    lBulb.position.y = -0.58;
    lPivot.add(lBulb);
    lanternGlows.push(lBulb);
    mansion.add(lPivot);
    swayNodes.push({
      pivot: lPivot,
      baseRotZ: 0,
      baseRotX: 0,
      speed: 1.15,
      amp: 0.075,
      phase: side > 0 ? 0.6 : 2.1,
    });
  }

  // Lintel beam & carved golden pediment above central double doorway
  const lintel = new THREE.Mesh(boxGeo, matTeakWall);
  lintel.scale.set(2.28, 1.02, 0.3);
  lintel.position.set(0, floorY + 2.99, hallFrontZ);
  mansion.add(lintel);

  const doorPediment = new THREE.Mesh(coneGeo, matGold);
  doorPediment.scale.set(1.55, 0.92, 0.26);
  doorPediment.position.set(0, floorY + 2.98, hallFrontZ + 0.18);
  mansion.add(doorPediment);

  // Articulated Auto-Opening Carved Teak Double Doors!
  const doorLeftPivot = new THREE.Group();
  doorLeftPivot.position.set(-1.08, floorY + 1.24, hallFrontZ + 0.05);
  const doorLeft = new THREE.Mesh(boxGeo, matTeakDark);
  doorLeft.scale.set(1.06, 2.48, 0.14);
  doorLeft.position.set(0.53, 0, 0);
  doorLeftPivot.add(doorLeft);
  const doorGoldL = new THREE.Mesh(boxGeo, matGold);
  doorGoldL.scale.set(0.76, 1.9, 0.16);
  doorGoldL.position.set(0.53, 0, 0);
  doorLeftPivot.add(doorGoldL);
  mansion.add(doorLeftPivot);

  const doorRightPivot = new THREE.Group();
  doorRightPivot.position.set(1.08, floorY + 1.24, hallFrontZ + 0.05);
  const doorRight = new THREE.Mesh(boxGeo, matTeakDark);
  doorRight.scale.set(1.06, 2.48, 0.14);
  doorRight.position.set(-0.53, 0, 0);
  doorRightPivot.add(doorRight);
  const doorGoldR = new THREE.Mesh(boxGeo, matGold);
  doorGoldR.scale.set(0.76, 1.9, 0.16);
  doorGoldR.position.set(-0.53, 0, 0);
  doorRightPivot.add(doorGoldR);
  mansion.add(doorRightPivot);

  // Multi-tiered Traditional Curved Khmer Mansion Roof with Golden Chofah Spires!
  const roofY = floorY + hallH;
  const roofTiers = [
    { w: 12.6, d: 6.4, h: 1.45, y: roofY + 0.65 },
    { w: 9.8, d: 4.8, h: 1.38, y: roofY + 1.95 },
    { w: 6.8, d: 3.3, h: 1.25, y: roofY + 3.05 },
  ];
  for (let i = 0; i < roofTiers.length; i += 1) {
    const rt = roofTiers[i];
    const slope = new THREE.Mesh(coneGeo, matRoofTile);
    slope.scale.set(rt.w * 0.72, rt.h, rt.d * 0.72);
    slope.position.set(0, rt.y, -5.2);
    slope.rotation.y = Math.PI / 4;
    slope.castShadow = true;
    slope.receiveShadow = true;
    mansion.add(slope);

    // Golden ridge & eave trim
    const trim = new THREE.Mesh(boxGeo, matGold);
    trim.scale.set(rt.w * 0.96, 0.12, rt.d * 0.96);
    trim.position.set(0, rt.y - rt.h * 0.45, -5.2);
    mansion.add(trim);
  }
  // Soaring golden central roof spire finial (chofah crown)
  const spireBase = new THREE.Mesh(cylGeo, matGold);
  spireBase.scale.set(0.28, 0.52, 0.28);
  spireBase.position.set(0, roofY + 3.85, -5.2);
  mansion.add(spireBase);
  const spire = new THREE.Mesh(coneGeo, matGold);
  spire.scale.set(0.22, 1.85, 0.22);
  spire.position.set(0, roofY + 4.95, -5.2);
  mansion.add(spire);

  // Ornamental golden front gable portico over the grand staircase opening
  const porticoRoof = new THREE.Mesh(coneGeo, matRoofTile);
  porticoRoof.scale.set(2.85, 1.32, 2.2);
  porticoRoof.position.set(0, floorY + 3.9, -2.95);
  porticoRoof.rotation.y = Math.PI / 4;
  porticoRoof.castShadow = true;
  mansion.add(porticoRoof);
  const porticoFinial = new THREE.Mesh(coneGeo, matGold);
  porticoFinial.scale.set(0.14, 0.65, 0.14);
  porticoFinial.position.set(0, floorY + 4.78, -2.95);
  mansion.add(porticoFinial);

  group.add(mansion);

  // ---------------------------------------------------------------------------
  // 3. GIANT ANCIENT SHADE TREES SURROUNDING THE MANSION (6 MASSIVE TREES + PALMS)
  // ---------------------------------------------------------------------------
  const buildGiantEstateTree = (x: number, z: number, scale: number, phase: number): void => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2 + phase * 0.25;
      const root = new THREE.Mesh(coneGeo, matBark);
      root.scale.set(0.42, 1.4, 0.26);
      root.position.set(Math.cos(ang) * 0.56, 0.52, Math.sin(ang) * 0.56);
      root.rotation.z = -Math.cos(ang) * 0.58;
      root.rotation.x = Math.sin(ang) * 0.58;
      root.castShadow = true;
      tree.add(root);
    }

    const trunk = new THREE.Mesh(cylGeo, matBark);
    trunk.scale.set(0.62, 4.2, 0.62);
    trunk.position.y = 2.1;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(0, 3.65, 0);

    const clusters: Array<[number, number, number, number, number, number, THREE.Material]> = [
      [0, 1.55, 0, 2.35, 1.3, 2.1, matFoliageDeep],
      [-1.72, 1.1, 0.3, 1.7, 1.05, 1.6, matFoliageMid],
      [1.76, 1.18, -0.18, 1.72, 1.05, 1.6, matFoliageMid],
      [-0.55, 2.08, 0.65, 1.45, 0.88, 1.38, matFoliageBright],
      [0.78, 2.15, 0.5, 1.38, 0.85, 1.32, matFoliageBright],
    ];
    for (const [cx, cy, cz, sx, sy, sz, mat] of clusters) {
      const puff = new THREE.Mesh(dodecGeo, mat);
      puff.position.set(cx, cy, cz);
      puff.scale.set(sx, sy, sz);
      puff.castShadow = true;
      crown.add(puff);
    }

    for (let v = 0; v < 4; v += 1) {
      const vp = new THREE.Group();
      vp.position.set(-1.35 + v * 0.9, 0.45, v % 2 === 0 ? 0.8 : -0.65);
      const vLen = 1.45 + (v % 3) * 0.45;
      const vine = new THREE.Mesh(cylGeo, matVine);
      vine.scale.set(0.04, vLen, 0.04);
      vine.position.y = -vLen * 0.5;
      vp.add(vine);
      crown.add(vp);
      swayNodes.push({
        pivot: vp,
        baseRotZ: 0,
        baseRotX: 0,
        speed: 1.1 + v * 0.16,
        amp: 0.085,
        phase: phase + v * 0.8,
      });
    }

    tree.add(crown);
    swayNodes.push({
      pivot: crown,
      baseRotZ: 0,
      baseRotX: 0,
      speed: 0.78,
      amp: 0.032,
      phase,
    });
    group.add(tree);
  };

  buildGiantEstateTree(-9.2, -7.2, 1.28, 0.2);
  buildGiantEstateTree(9.4, -7.0, 1.32, 1.4);
  buildGiantEstateTree(-11.2, -0.8, 1.14, 2.3);
  buildGiantEstateTree(11.4, -0.5, 1.18, 3.6);
  buildGiantEstateTree(-7.6, -11.6, 1.2, 4.7);
  buildGiantEstateTree(7.8, -11.4, 1.22, 5.5);

  // Towering Cambodian sugar palms behind the estate wall
  for (const [px, pz, sc, lean] of [
    [-12.6, -11.8, 1.05, 0.05],
    [12.8, -11.6, 1.1, -0.05],
    [-4.2, -13.9, 0.96, 0.04],
    [4.4, -14.1, 1.02, -0.04],
  ]) {
    buildSugarPalmTree(group, propHelpers, {
      x: px,
      z: pz,
      scale: sc,
      leanZ: lean,
      trunkMat: matBark,
      frondMat: matFoliageMid,
      fruitMat: matTeakDark,
    });
  }

  // Lush blooming shrubs framing the mansion lawn
  for (const [bx, bz, sc] of [
    [-6.2, -1.8, 1.18],
    [6.3, -1.9, 1.16],
    [-7.8, 2.4, 1.22],
    [7.9, 2.2, 1.2],
  ]) {
    buildLushBush(group, propHelpers, {
      x: bx,
      z: bz,
      scale: sc,
      foliageMat: matFoliageMid,
      flowerMat: matLotusPink,
    });
  }

  // ---------------------------------------------------------------------------
  // 4. 13 LIVING ANIMATED PETS ROAMING BACK & FORTH ACROSS THE ENTIRE ESTATE!
  // ---------------------------------------------------------------------------
  const petPlacements: Array<{ type: string; x: number; z: number; scale: number }> = [
    { type: "pet_dog_golden", x: -3.2, z: 3.1, scale: 1.08 },
    { type: "pet_dog_puppy", x: 2.8, z: 3.6, scale: 1.0 },
    { type: "pet_cat_orange", x: -4.8, z: 1.8, scale: 1.02 },
    { type: "pet_cat_white_kitten", x: 4.9, z: 1.6, scale: 1.0 },
    { type: "pet_rabbit_floppy", x: -1.8, z: 4.8, scale: 1.0 },
    { type: "pet_chicken_rooster", x: 6.2, z: 3.2, scale: 1.04 },
    { type: "pet_hen_chicks", x: -6.4, z: 3.4, scale: 1.02 },
    { type: "pet_duck_family", x: 3.8, z: 1.4, scale: 1.0 },
    { type: "pet_pig_pink", x: -7.2, z: 0.4, scale: 1.0 },
    { type: "pet_goat_white", x: 7.4, z: 0.6, scale: 1.04 },
    { type: "pet_sheep_fluffy", x: -5.4, z: 5.2, scale: 1.02 },
    { type: "pet_horse_pony", x: 8.6, z: -2.8, scale: 1.06 },
    { type: "pet_parrot_macaw", x: -2.4, z: 1.2, scale: 1.05 },
  ];

  // Static obstacle list so pets walk gracefully around the mansion stilts, fountains & giant trees
  const estatePetObstacles: PetRoamObstacle[] = [
    { x: 0, z: -4.8, radius: 3.6, halfWidthX: 5.8, halfDepthZ: 2.9 },
    { x: -3.85, z: -0.35, radius: 1.28 },
    { x: 3.85, z: -0.35, radius: 1.28 },
    { x: -9.2, z: -7.2, radius: 1.2 },
    { x: 9.4, z: -7.0, radius: 1.2 },
    { x: -11.2, z: -0.8, radius: 1.1 },
    { x: 11.4, z: -0.5, radius: 1.1 },
  ];

  const estateYardBounds = { minX: -10.5, maxX: 10.5, minZ: -1.6, maxZ: 7.8 };

  for (let i = 0; i < petPlacements.length; i += 1) {
    const pp = petPlacements[i];
    const petRoot = petBuilder.createPetProp(pp.type);
    if (!petRoot) continue;
    petRoot.scale.setScalar(pp.scale);
    petRoot.position.set(pp.x, 0, pp.z);
    petRoot.userData.petAutoActive = true;
    // Hide the static ground pad/bowl child on stage-embedded roaming pets so animals glide seamlessly on the estate lawn!
    for (const child of petRoot.children) {
      if (
        child.name !== "petBody" &&
        child.name !== "petBabies" &&
        child.name !== "petJoyHearts"
      ) {
        child.visible = false;
      }
    }
    group.add(petRoot);
    const rt = createPetRoamRuntime(`mansion_pet_${i}`, pp.type, pp.x, pp.z, i * 0.8);
    petNodes.push({ root: petRoot, rt, phase: i * 1.17 });
  }

  // ---------------------------------------------------------------------------
  // 5. LIVING ATMOSPHERE: SUNBEAMS, SOARING BIRDS, BUTTERFLIES, LEAVES & POLLEN
  // ---------------------------------------------------------------------------
  for (let bi = 0; bi < 3; bi += 1) {
    buildMountainSunbeamShaft(group, propHelpers, {
      x: -4.2 + bi * 4.2,
      y: 5.8,
      z: -6.8,
      width: 2.3,
      height: 11.8,
      rotZ: -0.18 + bi * 0.14,
      color: 0xffebb0,
      opacity: 0.075,
      phase: bi * 1.25,
    });
  }

  for (let i = 0; i < 4; i += 1) {
    buildSoaringBird(group, propHelpers, {
      radius: 7.4 + i * 1.3,
      y: 9.8 + (i % 2) * 1.4,
      z: -8.5 - i * 1.2,
      speed: 0.32 + i * 0.06,
      phase: i * 1.6,
      color: 0xfefce8,
    });
  }

  for (let i = 0; i < 5; i += 1) {
    buildButterfly(group, propHelpers, {
      x: -5.2 + i * 2.6,
      y: 1.05 + (i % 2) * 0.4,
      z: 1.2 - (i % 3) * 0.9,
      color: i % 2 === 0 ? 0xfbbf24 : 0xf472b6,
      phase: i * 1.4,
    });
  }

  const leavesGroup = new THREE.Group();
  leavesGroup.position.set(0, 0, -2.5);
  buildFallingLeafField(leavesGroup, propHelpers, {
    count: 20,
    spanX: 20,
    spanZ: 14,
    topY: 7.5,
    fallHeight: 7.2,
    colors: [0x65a30d, 0x22c55e, 0xeab308, 0x84cc16],
  });
  group.add(leavesGroup);

  for (let i = 0; i < 16; i += 1) {
    const m = new THREE.Mesh(sphereGeo, matPollen);
    const bx = -9.0 + ((i * 2.13) % 18.0);
    const by = 0.8 + ((i * 0.87) % 3.8);
    const bz = -6.0 + ((i * 1.41) % 11.0);
    m.scale.setScalar(0.045 + (i % 3) * 0.015);
    m.position.set(bx, by, bz);
    group.add(m);
    pollenMotes.push({
      mesh: m,
      baseX: bx,
      baseY: by,
      baseZ: bz,
      phase: i * 0.82,
      speed: 0.5 + (i % 4) * 0.14,
    });
  }

  // Dynamic state updated from Story3DViewport
  let lastWallTimeSec = 0;
  let doorOpenAmt = 0.35; // Slightly ajar welcomingly by default, swings wide when someone walks up!
  let cachedHumans: readonly PetRoamHumanSnapshot[] = [];

  const updateProximity = (
    humans: readonly PetRoamHumanSnapshot[],
    wallTimeSec: number
  ): void => {
    cachedHumans = humans;
    let someoneNearVeranda = false;
    for (let i = 0; i < humans.length; i += 1) {
      const h = humans[i];
      if (Math.abs(h.x) <= 2.6 && h.z >= -6.4 && h.z <= -1.2) {
        someoneNearVeranda = true;
        break;
      }
    }
    const targetDoor = someoneNearVeranda ? 1.0 : 0.22;
    doorOpenAmt += (targetDoor - doorOpenAmt) * 0.08;
    void wallTimeSec;
  };

  const update = (timeSec: number): void => {
    const dt = lastWallTimeSec > 0 ? Math.min(0.08, Math.max(0.008, timeSec - lastWallTimeSec)) : 0.016;
    lastWallTimeSec = timeSec;

    // 1. Gently swing carved teak double doors open when a character climbs up onto the veranda!
    const swingAngle = doorOpenAmt * 1.42 + Math.sin(timeSec * 0.65) * 0.02;
    doorLeftPivot.rotation.y = -swingAngle;
    doorRightPivot.rotation.y = swingAngle;

    // 2. Swaying giant tree canopies, hanging aerial vines, silk banners & porch lanterns
    for (let i = 0; i < swayNodes.length; i += 1) {
      const sn = swayNodes[i];
      sn.pivot.rotation.z = sn.baseRotZ + Math.sin(timeSec * sn.speed + sn.phase) * sn.amp;
      sn.pivot.rotation.x = sn.baseRotX + Math.cos(timeSec * (sn.speed * 0.78) + sn.phase) * (sn.amp * 0.45);
    }

    // 3. Fountain expanding water ripples
    for (let i = 0; i < fountainRipples.length; i += 1) {
      const fr = fountainRipples[i];
      const p = (timeSec * 0.85 + fr.phase) % 1;
      fr.ring.scale.setScalar(0.18 + p * 0.72);
      fr.mat.opacity = (1 - p) * 0.65;
    }

    // 4. Warm flickering golden lantern glow
    for (let i = 0; i < lanternGlows.length; i += 1) {
      lanternGlows[i].scale.setScalar(1.0 + Math.sin(timeSec * 2.8 + i * 1.4) * 0.06);
    }

    // 5. Golden sunlit pollen motes
    for (let i = 0; i < pollenMotes.length; i += 1) {
      const pm = pollenMotes[i];
      pm.mesh.position.x = pm.baseX + Math.cos(timeSec * pm.speed * 0.7 + pm.phase) * 0.28;
      pm.mesh.position.y = pm.baseY + Math.sin(timeSec * pm.speed + pm.phase) * 0.3;
      pm.mesh.position.z = pm.baseZ + Math.sin(timeSec * pm.speed * 0.55 + pm.phase) * 0.2;
    }

    // 6. All 13 living pets walk/hop/fly back and forth across the entire millionaire mansion yard & recognize people!
    for (let i = 0; i < petNodes.length; i += 1) {
      const pn = petNodes[i];
      stepPetRoamRuntime(pn.rt, {
        dt,
        wallTimeSec: timeSec,
        homeX: pn.rt.homeX,
        homeZ: pn.rt.homeZ,
        autoActive: true,
        humans: cachedHumans,
        obstacles: estatePetObstacles,
        yardBounds: estateYardBounds,
      });
      const sc = pn.root.scale.x || 1;
      pn.root.userData.petLocalX = (pn.rt.x - pn.rt.homeX) / sc;
      pn.root.userData.petLocalZ = (pn.rt.z - pn.rt.homeZ) / sc;
      pn.root.userData.petLocalYaw = pn.rt.yaw;
      pn.root.userData.petLocalFlyY = pn.rt.flyY / sc;
      pn.root.userData.petMoveSpeed = pn.rt.speedRatio;
      pn.root.userData.petGreeting = pn.rt.isGreeting;
      pn.root.userData.petLookAtLocalYaw = pn.rt.lookAtWorldYaw;
      petBuilder.updatePetProp(pn.root, timeSec, pn.phase);
    }
  };

  const dispose = (): void => {
    for (const g of ownGeos) g.dispose();
    for (const m of ownMats) m.dispose();
    for (const t of ownTexs) t.dispose();
  };

  return { update, updateProximity, dispose };
}
