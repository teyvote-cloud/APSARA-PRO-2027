import * as THREE from "three";
import {
  buildButterfly,
  buildFloatingCloud,
  buildLushBush,
  buildMountainRange,
  buildMountainSunbeamShaft,
  buildSoaringBird,
  buildSugarPalmTree,
} from "./buildStory3DKhmerProps";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerTrainStationStageController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (
    worldX: number,
    worldZ: number,
    timeSec: number
  ) => StageInteractiveHit | null;
  dispose: () => void;
}

interface SeatIndicator {
  ring: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  x: number;
  z: number;
}

interface SteamPuff {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  phase: number;
  speed: number;
  driftX: number;
  driftZ: number;
  startX: number;
  startY: number;
  startZ: number;
}

interface SwayItem {
  pivot: THREE.Object3D;
  baseRotZ: number;
  phase: number;
  speed: number;
  amp: number;
}

interface DustMote {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  speed: number;
}

function createStationTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#dfd4be";
    ctx.fillRect(0, 0, 512, 512);
    const tile = 64;
    const tones = ["#e3d9c6", "#d8ccb5", "#e8dfcd", "#d3c6ad"];
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        ctx.fillStyle = tones[(r * 3 + c * 5) % tones.length];
        ctx.fillRect(c * tile + 2, r * tile + 2, tile - 4, tile - 4);
      }
    }
    ctx.strokeStyle = "rgba(92,76,54,0.22)";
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
  tex.repeat.set(9, 2.6);
  tex.anisotropy = 4;
  return tex;
}

function createBallastTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#6c675f";
    ctx.fillRect(0, 0, 512, 256);
    const shades = ["#5a554e", "#79746c", "#8c867d", "#4d4942", "#9c9487"];
    for (let i = 0; i < 1800; i += 1) {
      const x = (i * 73) % 512;
      const y = (i * 41 + Math.floor(i / 7) * 19) % 256;
      const r = 2 + (i % 4);
      ctx.fillStyle = shades[i % shades.length];
      ctx.fillRect(x, y, r, r - (i % 2));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 2);
  return tex;
}

function createKhmerSeatTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0f5b55";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(234,179,8,0.38)";
    ctx.lineWidth = 3;
    for (let y = 16; y < 256; y += 32) {
      for (let x = 16; x < 256; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, y - 9);
        ctx.lineTo(x + 9, y);
        ctx.lineTo(x, y + 9);
        ctx.lineTo(x - 9, y);
        ctx.closePath();
        ctx.stroke();
      }
    }
    ctx.fillStyle = "rgba(254,243,199,0.22)";
    for (let y = 32; y < 256; y += 64) {
      ctx.fillRect(0, y, 256, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createCarriageFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#8c5b32";
    ctx.fillRect(0, 0, 512, 256);
    const tones = ["#966338", "#80522c", "#a06d42", "#744825"];
    for (let r = 0; r < 8; r += 1) {
      ctx.fillStyle = tones[r % tones.length];
      ctx.fillRect(0, r * 32 + 1, 512, 30);
      ctx.fillStyle = "rgba(45,24,8,0.3)";
      ctx.fillRect(0, r * 32, 512, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.5);
  return tex;
}

function createStationSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0f3d4c";
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.strokeStyle = "#fef3c7";
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 476, 92);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 40px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ស្ថានីយ៍រថភ្លើងខ្មែរ", 256, 52);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "600 18px sans-serif";
    ctx.fillText("KHMER EXPRESS RAILWAY STATION", 256, 92);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClockFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fffdf5";
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0f3d4c";
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#1e293b";
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const r1 = i % 3 === 0 ? 80 : 88;
      const r2 = 100;
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = i % 3 === 0 ? 7 : 4;
      ctx.beginPath();
      ctx.moveTo(128 + Math.sin(a) * r1, 128 - Math.cos(a) * r1);
      ctx.lineTo(128 + Math.sin(a) * r2, 128 - Math.cos(a) * r2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 35th 3D Stage Background: `khmer_train_station`
 * Sunlit Cambodian express railway station with gleaming twin tracks, working crossing gate,
 * classic steam/diesel locomotive with puffing steam & spinning spoked wheels, open-front
 * boardable passenger coach with auto-opening & click-toggle sliding double doors,
 * retractable boarding step, 4 spacious sittable plush seats (topY = 0.42), trailing coach
 * with synced doors, ticking station clock, swaying palm trees, and a miniature distant
 * express train gliding continuously along a horizon viaduct!
 */
export function buildKhmerTrainStationStage(
  group: THREE.Group,
  propHelpers: KhmerMarketStageHelpers
): KhmerTrainStationStageController {
  const ownGeos: THREE.BufferGeometry[] = [];
  const ownMats: THREE.Material[] = [];
  const ownTexs: THREE.Texture[] = [];
  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownGeos.push(g);
    return g;
  };
  const regMat = <T extends THREE.Material>(m: T): T => {
    ownMats.push(m);
    return m;
  };
  const regTex = <T extends THREE.Texture>(t: T): T => {
    ownTexs.push(t);
    return t;
  };

  // Shared unit primitives
  const boxGeo = regGeo(new THREE.BoxGeometry(1, 1, 1));
  const cylGeo = regGeo(new THREE.CylinderGeometry(1, 1, 1, 16));
  const sphereGeo = regGeo(new THREE.SphereGeometry(1, 16, 12));
  const wheelGeo = regGeo(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 18));
  const ringGeo = regGeo(new THREE.RingGeometry(0.24, 0.32, 24));
  ringGeo.rotateX(-Math.PI / 2);

  // Textures
  const tileTex = regTex(createStationTileTexture());
  const ballastTex = regTex(createBallastTexture());
  const seatTex = regTex(createKhmerSeatTexture());
  const cabinFloorTex = regTex(createCarriageFloorTexture());
  const signTex = regTex(createStationSignTexture());
  const clockTex = regTex(createClockFaceTexture());

  // Materials (PBR roughness/metalness calibrated for warm sunlit daylight)
  const matPlatform = regMat(new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.82 }));
  const matSafetyYellow = regMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.55 }));
  const matBallast = regMat(new THREE.MeshStandardMaterial({ map: ballastTex, roughness: 0.96 }));
  const matSleeper = regMat(new THREE.MeshStandardMaterial({ color: 0x453121, roughness: 0.92 }));
  const matRailSteel = regMat(new THREE.MeshStandardMaterial({ color: 0xb8c2cc, metalness: 0.86, roughness: 0.25 }));
  const matGrass = regMat(new THREE.MeshStandardMaterial({ color: 0x4f8a3e, roughness: 0.95 }));
  const matDirt = regMat(new THREE.MeshStandardMaterial({ color: 0x8e7251, roughness: 0.95 }));

  const matTrainTeal = regMat(new THREE.MeshStandardMaterial({ color: 0x0f4c5c, roughness: 0.38, metalness: 0.28 }));
  const matTrainCream = regMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45, metalness: 0.1 }));
  const matTrainCrimson = regMat(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45, metalness: 0.22 }));
  const matTrainRoof = regMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.62, metalness: 0.35 }));
  const matIron = regMat(new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.52, metalness: 0.68 }));
  const matBrass = regMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.26, metalness: 0.85 }));
  const matWoodDark = regMat(new THREE.MeshStandardMaterial({ color: 0x5c3820, roughness: 0.72 }));
  const matWoodWarm = regMat(new THREE.MeshStandardMaterial({ map: cabinFloorTex, roughness: 0.62 }));
  const matSeatFabric = regMat(new THREE.MeshStandardMaterial({ map: seatTex, roughness: 0.82 }));
  const matPillowGold = regMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.8 }));
  const matGlass = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.15,
      depthWrite: false,
    })
  );
  const matHeadlight = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff8d6,
      emissive: 0xfde047,
      emissiveIntensity: 1.85,
      roughness: 0.2,
    })
  );
  const matBeam = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xfff6c2,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  const matCabinLight = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfde68a,
      emissiveIntensity: 1.05,
      roughness: 0.3,
    })
  );
  const matDoorChime = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 0.4,
      roughness: 0.3,
    })
  );
  const matSignalRedA = regMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.3 })
  );
  const matSignalRedB = regMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.1 })
  );
  const matLampGlobe = regMat(
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, emissive: 0xfde68a, emissiveIntensity: 1.15 })
  );
  const matLeafDark = regMat(new THREE.MeshStandardMaterial({ color: 0x2e6f31, roughness: 0.85 }));
  const matLeafBright = regMat(new THREE.MeshStandardMaterial({ color: 0x4ca647, roughness: 0.82 }));
  const matFlowerPink = regMat(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.72 }));
  const matFlowerGold = regMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.72 }));
  const matConcrete = regMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 }));
  const matPalmTrunk = regMat(new THREE.MeshStandardMaterial({ color: 0x6b533b, roughness: 0.9 }));
  const matPalmFrond = regMat(new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.84 }));
  const matPalmFruit = regMat(new THREE.MeshStandardMaterial({ color: 0x4a311e, roughness: 0.78 }));
  const matDust = regMat(
    new THREE.MeshBasicMaterial({ color: 0xfff4cf, transparent: true, opacity: 0.42, depthWrite: false })
  );

  const swayItems: SwayItem[] = [];

  // ---------------------------------------------------------------------------
  // 1. FOREGROUND STATION PLATFORM (y = 0, z ∈ [0.1, 4.8]) & BACK COUNTRYSIDE
  // ---------------------------------------------------------------------------
  const platform = new THREE.Mesh(regGeo(new THREE.BoxGeometry(30, 0.3, 4.7)), matPlatform);
  platform.position.set(0, -0.15, 2.45);
  platform.receiveShadow = true;
  group.add(platform);

  // Tactile golden yellow safety strip along edge facing train
  const safetyLine = new THREE.Mesh(boxGeo, matSafetyYellow);
  safetyLine.scale.set(30, 0.012, 0.2);
  safetyLine.position.set(0, 0.006, 0.28);
  group.add(safetyLine);

  // Stone curb lip along z = 0.1
  const curbLip = new THREE.Mesh(boxGeo, matConcrete);
  curbLip.scale.set(30, 0.14, 0.14);
  curbLip.position.set(0, -0.07, 0.1);
  group.add(curbLip);

  // Countryside rolling ground behind railway tracks
  const backGround = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(76, 42)), matGrass);
  backGround.rotation.x = -Math.PI / 2;
  backGround.position.set(0, -0.22, -23.5);
  backGround.receiveShadow = true;
  group.add(backGround);

  // Foreground grass strip beyond far platform edges
  const fgGrass = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(76, 20)), matGrass);
  fgGrass.rotation.x = -Math.PI / 2;
  fgGrass.position.set(0, -0.24, 10.5);
  group.add(fgGrass);

  // ---------------------------------------------------------------------------
  // 2. RAILWAY TRACK BED, SLEEPERS, STEEL RAILS, CATENARY POLES & CROSSING GATE
  // ---------------------------------------------------------------------------
  const ballast = new THREE.Mesh(regGeo(new THREE.BoxGeometry(52, 0.22, 3.15)), matBallast);
  ballast.position.set(0, -0.21, -1.75);
  ballast.receiveShadow = true;
  group.add(ballast);

  // Timber sleepers spaced cleanly along X
  const sleeperGeo = regGeo(new THREE.BoxGeometry(0.18, 0.07, 2.05));
  for (let sx = -20; sx <= 20; sx += 0.62) {
    const sleeper = new THREE.Mesh(sleeperGeo, matSleeper);
    sleeper.position.set(sx, -0.085, -1.75);
    sleeper.receiveShadow = true;
    group.add(sleeper);
  }

  // Twin gleaming steel rails (top y = 0.0)
  for (const rz of [-1.12, -2.38]) {
    const rail = new THREE.Mesh(regGeo(new THREE.BoxGeometry(52, 0.08, 0.09)), matRailSteel);
    rail.position.set(0, -0.025, rz);
    rail.receiveShadow = true;
    group.add(rail);
  }

  // Overhead utility / catenary poles behind the tracks
  const poleXs = [-11, -3.5, 4.0, 11.5];
  for (let i = 0; i < poleXs.length; i += 1) {
    const px = poleXs[i];
    const pole = new THREE.Mesh(cylGeo, matIron);
    pole.scale.set(0.08, 5.4, 0.08);
    pole.position.set(px, 2.5, -3.55);
    pole.castShadow = true;
    group.add(pole);

    const arm = new THREE.Mesh(boxGeo, matIron);
    arm.scale.set(0.1, 0.08, 2.1);
    arm.position.set(px, 4.95, -2.55);
    group.add(arm);

    const brace = new THREE.Mesh(boxGeo, matIron);
    brace.scale.set(0.06, 0.06, 1.5);
    brace.position.set(px, 4.5, -2.95);
    brace.rotation.x = -0.58;
    group.add(brace);
  }
  // Overhead contact wire
  const wire = new THREE.Mesh(regGeo(new THREE.BoxGeometry(44, 0.024, 0.024)), matIron);
  wire.position.set(0, 4.88, -1.75);
  group.add(wire);

  // Railway crossing signal post & animated red/white striped gate on the right side (x=6.9, z=0.45)
  const sigGroup = new THREE.Group();
  sigGroup.position.set(6.9, 0, 0.55);
  const sigBase = new THREE.Mesh(cylGeo, matConcrete);
  sigBase.scale.set(0.24, 0.22, 0.24);
  sigBase.position.y = 0.11;
  const sigPole = new THREE.Mesh(cylGeo, matIron);
  sigPole.scale.set(0.06, 2.95, 0.06);
  sigPole.position.y = 1.55;
  // Crossbuck sign
  for (const ang of [0.7, -0.7]) {
    const xb = new THREE.Mesh(boxGeo, matTrainCream);
    xb.scale.set(0.86, 0.12, 0.04);
    xb.position.set(0, 2.65, 0.08);
    xb.rotation.z = ang;
    sigGroup.add(xb);
  }
  const lampL = new THREE.Mesh(sphereGeo, matSignalRedA);
  lampL.scale.setScalar(0.11);
  lampL.position.set(-0.22, 2.1, 0.1);
  const lampR = new THREE.Mesh(sphereGeo, matSignalRedB);
  lampR.scale.setScalar(0.11);
  lampR.position.set(0.22, 2.1, 0.1);
  const gatePivot = new THREE.Group();
  gatePivot.position.set(0, 1.02, 0.12);
  for (let s = 0; s < 5; s += 1) {
    const seg = new THREE.Mesh(boxGeo, s % 2 === 0 ? matTrainCrimson : matTrainCream);
    seg.scale.set(0.46, 0.09, 0.06);
    seg.position.set(-0.28 - s * 0.46, 0, 0);
    gatePivot.add(seg);
  }
  sigGroup.add(sigBase, sigPole, lampL, lampR, gatePivot);
  group.add(sigGroup);

  // ---------------------------------------------------------------------------
  // 3. STATION ARCHITECTURE: KHMER SIGNBOARD, TICKING CLOCK, LAMPS, BENCH & PLANTERS
  // ---------------------------------------------------------------------------
  // Left station shelter pillar + hanging Khmer signboard (high enough not to block the train!)
  for (const sx of [-9.4, -4.6]) {
    const post = new THREE.Mesh(boxGeo, matWoodDark);
    post.scale.set(0.22, 4.35, 0.22);
    post.position.set(sx, 2.175, 2.95);
    post.castShadow = true;
    group.add(post);
  }
  const signRoof = new THREE.Mesh(boxGeo, matTrainTeal);
  signRoof.scale.set(6.2, 0.22, 1.9);
  signRoof.position.set(-7.0, 4.45, 2.95);
  const signTrim = new THREE.Mesh(boxGeo, matBrass);
  signTrim.scale.set(6.3, 0.08, 1.96);
  signTrim.position.set(-7.0, 4.32, 2.95);
  const signBoard = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(4.6, 1.08)),
    regMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }))
  );
  signBoard.position.set(-7.0, 3.72, 2.95);
  const signBack = new THREE.Mesh(boxGeo, matWoodDark);
  signBack.scale.set(4.7, 1.16, 0.08);
  signBack.position.set(-7.0, 3.72, 2.9);
  group.add(signRoof, signTrim, signBack, signBoard);

  // Right station clock tower pillar with live ticking analog clock!
  const clockPost = new THREE.Mesh(cylGeo, matIron);
  clockPost.scale.set(0.08, 3.6, 0.08);
  clockPost.position.set(8.65, 1.8, 2.45);
  const clockRim = new THREE.Mesh(cylGeo, matBrass);
  clockRim.scale.set(0.46, 0.14, 0.46);
  clockRim.rotation.x = Math.PI / 2;
  clockRim.position.set(8.65, 3.65, 2.45);
  const clockFace = new THREE.Mesh(
    regGeo(new THREE.CircleGeometry(0.42, 28)),
    regMat(new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.5 }))
  );
  clockFace.position.set(8.65, 3.65, 2.53);
  const handMat = regMat(new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  const hourPivot = new THREE.Group();
  hourPivot.position.set(8.65, 3.65, 2.55);
  const hBar = new THREE.Mesh(boxGeo, handMat);
  hBar.scale.set(0.036, 0.2, 0.015);
  hBar.position.y = 0.09;
  hourPivot.add(hBar);
  const minPivot = new THREE.Group();
  minPivot.position.set(8.65, 3.65, 2.56);
  const mBar = new THREE.Mesh(boxGeo, handMat);
  mBar.scale.set(0.024, 0.29, 0.015);
  mBar.position.y = 0.135;
  minPivot.add(mBar);
  const secPivot = new THREE.Group();
  secPivot.position.set(8.65, 3.65, 2.57);
  const sBar = new THREE.Mesh(boxGeo, regMat(new THREE.MeshBasicMaterial({ color: 0xe11d48 })));
  sBar.scale.set(0.012, 0.32, 0.01);
  sBar.position.y = 0.145;
  secPivot.add(sBar);
  group.add(clockPost, clockRim, clockFace, hourPivot, minPivot, secPivot);

  // Vintage glowing station lampposts
  for (const lx of [-5.2, 5.4]) {
    const lp = new THREE.Mesh(cylGeo, matIron);
    lp.scale.set(0.055, 3.2, 0.055);
    lp.position.set(lx, 1.6, 2.75);
    const globe = new THREE.Mesh(sphereGeo, matLampGlobe);
    globe.scale.setScalar(0.2);
    globe.position.set(lx, 3.3, 2.75);
    const cap = new THREE.Mesh(regGeo(new THREE.ConeGeometry(0.24, 0.18, 10)), matIron);
    cap.position.set(lx, 3.5, 2.75);
    group.add(lp, globe, cap);
  }

  // Fluttering Cambodian-inspired gold & crimson station flags on the canopy roof
  const flags: THREE.Mesh[] = [];
  for (const [fx, fColor] of [
    [-9.5, 0xdc2626],
    [-4.5, 0x2563eb],
  ] as const) {
    const fp = new THREE.Mesh(cylGeo, matBrass);
    fp.scale.set(0.025, 1.1, 0.025);
    fp.position.set(fx, 5.05, 2.95);
    const flag = new THREE.Mesh(
      boxGeo,
      regMat(new THREE.MeshStandardMaterial({ color: fColor, roughness: 0.72 }))
    );
    flag.scale.set(0.65, 0.38, 0.03);
    flag.position.set(fx + 0.34, 5.4, 2.95);
    group.add(fp, flag);
    flags.push(flag);
  }

  // Wooden station waiting bench on far left platform
  const bench = new THREE.Group();
  bench.position.set(-7.0, 0, 2.55);
  const bSeat = new THREE.Mesh(boxGeo, matWoodDark);
  bSeat.scale.set(1.9, 0.07, 0.56);
  bSeat.position.y = 0.4;
  const bBack = new THREE.Mesh(boxGeo, matWoodDark);
  bBack.scale.set(1.9, 0.44, 0.06);
  bBack.position.set(0, 0.68, 0.25);
  for (const lx of [-0.78, 0.78]) {
    const leg = new THREE.Mesh(boxGeo, matIron);
    leg.scale.set(0.07, 0.4, 0.5);
    leg.position.set(lx, 0.2, 0);
    bench.add(leg);
  }
  bench.add(bSeat, bBack);
  group.add(bench);

  // Flowering station platform planters
  for (const [px, pz] of [
    [-10.4, 2.3],
    [10.2, 2.2],
  ] as const) {
    const planter = new THREE.Mesh(boxGeo, matConcrete);
    planter.scale.set(1.35, 0.46, 0.9);
    planter.position.set(px, 0.23, pz);
    const dirt = new THREE.Mesh(boxGeo, matDirt);
    dirt.scale.set(1.22, 0.06, 0.78);
    dirt.position.set(px, 0.44, pz);
    const foliage = new THREE.Group();
    foliage.position.set(px, 0.52, pz);
    for (let f = 0; f < 5; f += 1) {
      const puff = new THREE.Mesh(sphereGeo, f % 2 === 0 ? matLeafBright : matLeafDark);
      puff.scale.setScalar(0.28 + (f % 2) * 0.08);
      puff.position.set(-0.35 + f * 0.18, 0.14 + (f % 2) * 0.1, ((f % 3) - 1) * 0.12);
      const blossom = new THREE.Mesh(sphereGeo, f % 2 === 0 ? matFlowerPink : matFlowerGold);
      blossom.scale.setScalar(0.085);
      blossom.position.set(-0.35 + f * 0.18, 0.36 + (f % 2) * 0.08, 0.14);
      foliage.add(puff, blossom);
    }
    swayItems.push({ pivot: foliage, baseRotZ: 0, phase: px, speed: 1.2, amp: 0.04 });
    group.add(planter, dirt, foliage);
  }

  // ---------------------------------------------------------------------------
  // 4. HERO EXPRESS TRAIN (STOPPED AT PLATFORM ALONG z = -1.75)
  // ---------------------------------------------------------------------------
  const rotatingWheels: THREE.Object3D[] = [];
  const couplingRods: THREE.Object3D[] = [];

  const addWheelPair = (parent: THREE.Group, wx: number, radiusScale = 1): void => {
    for (const wz of [-0.66, 0.66]) {
      const wheelGrp = new THREE.Group();
      wheelGrp.position.set(wx, 0.36 * radiusScale, wz);
      const tire = new THREE.Mesh(wheelGeo, matIron);
      tire.rotation.x = Math.PI / 2;
      tire.scale.set(radiusScale, 1, radiusScale);
      const hub = new THREE.Mesh(cylGeo, matBrass);
      hub.rotation.x = Math.PI / 2;
      hub.scale.set(0.11 * radiusScale, 0.17, 0.11 * radiusScale);
      const spoke = new THREE.Mesh(boxGeo, matTrainCrimson);
      spoke.scale.set(0.58 * radiusScale, 0.07, 0.16);
      wheelGrp.add(tire, hub, spoke);
      parent.add(wheelGrp);
      rotatingWheels.push(wheelGrp);
    }
  };

  // --- 4A. CLASSIC LOCOMOTIVE (x ∈ [-7.4, -2.6], facing -X) ---
  const loco = new THREE.Group();
  loco.position.set(-5.0, 0, -1.75);
  // Chassis frame
  const locoChassis = new THREE.Mesh(boxGeo, matIron);
  locoChassis.scale.set(4.6, 0.32, 1.92);
  locoChassis.position.set(0, 0.56, 0);
  locoChassis.castShadow = true;
  loco.add(locoChassis);

  // Crimson cowcatcher pilot on front (-X)
  const pilot = new THREE.Mesh(regGeo(new THREE.ConeGeometry(0.95, 0.72, 4)), matTrainCrimson);
  pilot.rotation.z = Math.PI / 2;
  pilot.rotation.x = Math.PI / 4;
  pilot.position.set(-2.55, 0.38, 0);
  loco.add(pilot);

  // Royal teal & brass cylindrical boiler
  const boiler = new THREE.Mesh(cylGeo, matTrainTeal);
  boiler.rotation.z = Math.PI / 2;
  boiler.scale.set(0.76, 2.85, 0.76);
  boiler.position.set(-0.75, 1.48, 0);
  boiler.castShadow = true;
  loco.add(boiler);
  // Brass boiler bands
  for (const bx of [-1.75, -0.75, 0.25]) {
    const band = new THREE.Mesh(cylGeo, matBrass);
    band.rotation.z = Math.PI / 2;
    band.scale.set(0.785, 0.07, 0.785);
    band.position.set(bx, 1.48, 0);
    loco.add(band);
  }
  // Smokebox face & glowing headlight + volumetric cone beam pointing -X
  const smokeFront = new THREE.Mesh(cylGeo, matIron);
  smokeFront.rotation.z = Math.PI / 2;
  smokeFront.scale.set(0.72, 0.16, 0.72);
  smokeFront.position.set(-2.22, 1.48, 0);
  const hLamp = new THREE.Mesh(sphereGeo, matHeadlight);
  hLamp.scale.setScalar(0.2);
  hLamp.position.set(-2.34, 1.56, 0);
  const beam = new THREE.Mesh(regGeo(new THREE.ConeGeometry(1.15, 4.8, 16, 1, true)), matBeam);
  beam.rotation.z = -Math.PI / 2;
  beam.position.set(-4.75, 1.48, 0);
  loco.add(smokeFront, hLamp, beam);

  // Tall brass-crowned smokestack funnel
  const stack = new THREE.Mesh(cylGeo, matIron);
  stack.scale.set(0.22, 0.95, 0.22);
  stack.position.set(-1.68, 2.45, 0);
  const stackRim = new THREE.Mesh(cylGeo, matBrass);
  stackRim.scale.set(0.28, 0.12, 0.28);
  stackRim.position.set(-1.68, 2.94, 0);
  loco.add(stack, stackRim);

  // Brass steam dome
  const dome = new THREE.Mesh(sphereGeo, matBrass);
  dome.scale.set(0.32, 0.42, 0.32);
  dome.position.set(-0.45, 2.25, 0);
  loco.add(dome);

  // Engineer Cab (rear of locomotive)
  const cab = new THREE.Mesh(boxGeo, matTrainTeal);
  cab.scale.set(1.65, 2.1, 2.02);
  cab.position.set(1.38, 1.72, 0);
  cab.castShadow = true;
  const cabStripe = new THREE.Mesh(boxGeo, matTrainCream);
  cabStripe.scale.set(1.68, 0.26, 2.04);
  cabStripe.position.set(1.38, 1.15, 0);
  const cabRoof = new THREE.Mesh(boxGeo, matTrainRoof);
  cabRoof.scale.set(1.92, 0.16, 2.24);
  cabRoof.position.set(1.38, 2.84, 0);
  const cabWin = new THREE.Mesh(boxGeo, matCabinLight);
  cabWin.scale.set(0.85, 0.65, 2.06);
  cabWin.position.set(1.38, 2.05, 0);
  loco.add(cab, cabStripe, cabRoof, cabWin);

  // 3 pairs of spoked wheels + reciprocating silver coupling rod
  for (const wx of [-1.45, -0.35, 0.85]) {
    addWheelPair(loco, wx, 1.0);
  }
  const rodFront = new THREE.Mesh(boxGeo, matRailSteel);
  rodFront.scale.set(2.5, 0.08, 0.05);
  rodFront.position.set(-0.3, 0.36, 0.77);
  loco.add(rodFront);
  couplingRods.push(rodFront);
  group.add(loco);

  // Animated puffing chimney steam trail from funnel (x=-6.68, y=3.02, z=-1.75)
  const steamPuffs: SteamPuff[] = [];
  for (let i = 0; i < 12; i += 1) {
    const sMat = regMat(
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.45, depthWrite: false })
    );
    const puff = new THREE.Mesh(sphereGeo, sMat);
    puff.scale.setScalar(0.18);
    group.add(puff);
    steamPuffs.push({
      mesh: puff,
      mat: sMat,
      phase: i / 12,
      speed: 0.34,
      driftX: 1.55 + (i % 3) * 0.25,
      driftZ: ((i % 3) - 1) * 0.18,
      startX: -6.68,
      startY: 3.02,
      startZ: -1.75,
    });
  }

  // Coupler between locomotive & hero passenger coach
  const couplerA = new THREE.Mesh(boxGeo, matIron);
  couplerA.scale.set(0.45, 0.16, 0.42);
  couplerA.position.set(-2.48, 0.56, -1.75);
  group.add(couplerA);

  // --- 4B. HERO OPEN-FRONT BOARDABLE PASSENGER COACH (x ∈ [-2.35, 3.65], z = -1.75) ---
  // Center X = 0.65, width = 6.0, depth = 2.15 (z ∈ [-2.825, -0.675])
  const coach = new THREE.Group();
  coach.position.set(0.65, 0, -1.75);

  // Bogie wheels tucked cleanly at ends so central doorway looks wide and welcoming
  for (const wx of [-2.45, -1.75, 1.75, 2.45]) {
    addWheelPair(coach, wx, 0.75);
  }

  // Warm polished teak walkable interior floor (world topY = 0.08 — effortless step from platform y=0!)
  const cFloor = new THREE.Mesh(boxGeo, matWoodWarm);
  cFloor.scale.set(5.96, 0.16, 2.08);
  cFloor.position.set(0, 0.0, 0);
  cFloor.receiveShadow = true;
  coach.add(cFloor);

  // Thin exterior steel undercarriage skirt below the floor
  const cSkirt = new THREE.Mesh(boxGeo, matTrainCrimson);
  cSkirt.scale.set(6.02, 0.08, 2.14);
  cSkirt.position.set(0, -0.05, 0);
  coach.add(cSkirt);

  // Interior Back Wall (z_local = -0.98, world z = -2.73) with 4 panoramic glass windows!
  const bWallLow = new THREE.Mesh(boxGeo, matTrainTeal);
  bWallLow.scale.set(6.0, 0.88, 0.12);
  bWallLow.position.set(0, 0.5, -0.98);
  const bWallTop = new THREE.Mesh(boxGeo, matTrainTeal);
  bWallTop.scale.set(6.0, 0.42, 0.12);
  bWallTop.position.set(0, 2.44, -0.98);
  const bTrim = new THREE.Mesh(boxGeo, matTrainCream);
  bTrim.scale.set(6.02, 0.12, 0.14);
  bTrim.position.set(0, 0.94, -0.98);
  coach.add(bWallLow, bWallTop, bTrim);
  for (const px of [-2.94, -1.48, 0, 1.48, 2.94]) {
    const mullion = new THREE.Mesh(boxGeo, matTrainCream);
    mullion.scale.set(0.14, 1.42, 0.14);
    mullion.position.set(px, 1.62, -0.98);
    coach.add(mullion);
  }
  const backGlass = new THREE.Mesh(boxGeo, matGlass);
  backGlass.scale.set(5.82, 1.32, 0.04);
  backGlass.position.set(0, 1.62, -0.98);
  coach.add(backGlass);

  // Solid End Walls (left & right ends of coach)
  for (const ex of [-2.94, 2.94]) {
    const eWall = new THREE.Mesh(boxGeo, matTrainTeal);
    eWall.scale.set(0.12, 2.6, 2.1);
    eWall.position.set(ex, 1.36, 0);
    const eStripe = new THREE.Mesh(boxGeo, matTrainCream);
    eStripe.scale.set(0.14, 0.24, 2.12);
    eStripe.position.set(ex, 0.85, 0);
    coach.add(eWall, eStripe);
  }

  // Front Flanking Walls (leaving wide open doorway in the middle: x_local ∈ [-1.3, 1.3], world x ∈ [-0.65, 1.95]!)
  for (const sx of [-2.15, 2.15]) {
    const fwLow = new THREE.Mesh(boxGeo, matTrainTeal);
    fwLow.scale.set(1.7, 0.92, 0.1);
    fwLow.position.set(sx, 0.52, 1.02);
    const fwCream = new THREE.Mesh(boxGeo, matTrainCream);
    fwCream.scale.set(1.7, 0.14, 0.12);
    fwCream.position.set(sx, 0.98, 1.02);
    const fwTop = new THREE.Mesh(boxGeo, matTrainTeal);
    fwTop.scale.set(1.7, 0.42, 0.1);
    fwTop.position.set(sx, 2.44, 1.02);
    const fwWin = new THREE.Mesh(boxGeo, matGlass);
    fwWin.scale.set(1.42, 1.24, 0.04);
    fwWin.position.set(sx, 1.62, 1.02);
    const fwPillar = new THREE.Mesh(boxGeo, matBrass);
    fwPillar.scale.set(0.08, 2.52, 0.12);
    fwPillar.position.set(sx < 0 ? -1.32 : 1.32, 1.34, 1.02);
    coach.add(fwLow, fwCream, fwTop, fwWin, fwPillar);
  }

  // Header beam above the automatic double doors + green boarding chime indicator light!
  const doorHeader = new THREE.Mesh(boxGeo, matTrainTeal);
  doorHeader.scale.set(2.74, 0.44, 0.14);
  doorHeader.position.set(0, 2.44, 1.02);
  const doorChime = new THREE.Mesh(boxGeo, matDoorChime);
  doorChime.scale.set(0.46, 0.1, 0.16);
  doorChime.position.set(0, 2.34, 1.06);
  coach.add(doorHeader, doorChime);

  // Curved Coach Roof (slightly translucent rim glow + brass luggage racks + warm interior light strips!)
  const cRoof = new THREE.Mesh(boxGeo, matTrainRoof);
  cRoof.scale.set(6.14, 0.18, 2.26);
  cRoof.position.set(0, 2.74, 0);
  cRoof.castShadow = true;
  const cRoofCap = new THREE.Mesh(boxGeo, matBrass);
  cRoofCap.scale.set(6.18, 0.06, 2.3);
  cRoofCap.position.set(0, 2.64, 0);
  coach.add(cRoof, cRoofCap);

  // Warm interior overhead ceiling light bars
  for (const lx of [-1.7, 0, 1.7]) {
    const strip = new THREE.Mesh(boxGeo, matCabinLight);
    strip.scale.set(1.1, 0.06, 0.24);
    strip.position.set(lx, 2.54, -0.15);
    coach.add(strip);
  }
  // Wooden overhead luggage rack + vintage travel suitcases inside!
  const lugRack = new THREE.Mesh(boxGeo, matBrass);
  lugRack.scale.set(4.8, 0.04, 0.42);
  lugRack.position.set(0, 2.08, -0.74);
  coach.add(lugRack);
  const caseColors = [0x92400e, 0x991b1b, 0x1e40af];
  for (let i = 0; i < 3; i += 1) {
    const bag = new THREE.Mesh(
      boxGeo,
      regMat(new THREE.MeshStandardMaterial({ color: caseColors[i], roughness: 0.65 }))
    );
    bag.scale.set(0.56, 0.28, 0.34);
    bag.position.set(-1.6 + i * 1.65, 2.24, -0.74);
    coach.add(bag);
  }

  // --- AUTO-OPENING SLIDING DOUBLE DOORS (platform side, z_local = 1.07) ---
  const buildSlidingDoor = (isLeft: boolean): THREE.Group => {
    const door = new THREE.Group();
    const closedX = isLeft ? -0.65 : 0.65;
    door.position.set(closedX, 1.15, 1.09);
    const frame = new THREE.Mesh(boxGeo, matTrainCream);
    frame.scale.set(1.26, 2.1, 0.07);
    const lowerPanel = new THREE.Mesh(boxGeo, matTrainTeal);
    lowerPanel.scale.set(1.16, 0.88, 0.085);
    lowerPanel.position.y = -0.56;
    const upperGlass = new THREE.Mesh(boxGeo, matGlass);
    upperGlass.scale.set(0.92, 0.94, 0.09);
    upperGlass.position.y = 0.42;
    const stripe = new THREE.Mesh(boxGeo, matBrass);
    stripe.scale.set(1.22, 0.08, 0.09);
    stripe.position.y = -0.1;
    const handle = new THREE.Mesh(cylGeo, matBrass);
    handle.scale.set(0.025, 0.42, 0.025);
    handle.position.set(isLeft ? 0.5 : -0.5, -0.1, 0.07);
    door.add(frame, lowerPanel, upperGlass, stripe, handle);
    coach.add(door);
    return door;
  };
  const heroDoorL = buildSlidingDoor(true);
  const heroDoorR = buildSlidingDoor(false);

  // Retractable golden boarding step bridging the gap to the station platform!
  const boardingStep = new THREE.Mesh(boxGeo, matBrass);
  boardingStep.scale.set(2.52, 0.07, 0.48);
  boardingStep.position.set(0, 0.03, 1.18);
  coach.add(boardingStep);

  // --- 4 SPACIOUS SITTABLE PLUSH TRAIN SEATS (world topY = 0.42!) ---
  const seatIndicators: SeatIndicator[] = [];
  const seatLocalXs = [-2.0, -0.55, 0.7, 1.95]; // world Xs: -1.35, 0.1, 1.35, 2.6
  for (let i = 0; i < seatLocalXs.length; i += 1) {
    const sx = seatLocalXs[i];
    const seatGrp = new THREE.Group();
    seatGrp.position.set(sx, 0, -0.3); // world z = -2.05

    // Wood pedestal base resting on cabin floor (y = 0.08)
    const base = new THREE.Mesh(boxGeo, matWoodDark);
    base.scale.set(0.96, 0.18, 0.62);
    base.position.set(0, 0.17, 0);
    // Plush seat cushion (top surface world y = 0.42!)
    const cushion = new THREE.Mesh(boxGeo, matSeatFabric);
    cushion.scale.set(1.0, 0.16, 0.68);
    cushion.position.set(0, 0.34, 0.02);
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    // Tall angled backrest against back window
    const back = new THREE.Mesh(boxGeo, matSeatFabric);
    back.scale.set(1.0, 0.68, 0.16);
    back.position.set(0, 0.72, -0.28);
    back.rotation.x = -0.1;
    // Brass headrest trim
    const headTrim = new THREE.Mesh(boxGeo, matTrainCream);
    headTrim.scale.set(0.76, 0.22, 0.04);
    headTrim.position.set(0, 0.92, -0.19);
    // Curved wooden armrests
    for (const ax of [-0.5, 0.5]) {
      const arm = new THREE.Mesh(boxGeo, matWoodDark);
      arm.scale.set(0.08, 0.28, 0.62);
      arm.position.set(ax, 0.46, 0.02);
      seatGrp.add(arm);
    }
    // Small golden accent pillow on outer window seats
    if (i === 0 || i === 3) {
      const pil = new THREE.Mesh(boxGeo, matPillowGold);
      pil.scale.set(0.32, 0.24, 0.1);
      pil.position.set(i === 0 ? -0.22 : 0.22, 0.52, -0.12);
      pil.rotation.z = i === 0 ? 0.18 : -0.18;
      seatGrp.add(pil);
    }
    seatGrp.add(base, cushion, back, headTrim);
    coach.add(seatGrp);

    // Pulsing golden seat-indicator ring right on top of cushion
    const rMat = regMat(
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      })
    );
    const ring = new THREE.Mesh(ringGeo, rMat);
    ring.position.set(0.65 + sx, 0.428, -2.05);
    group.add(ring);
    seatIndicators.push({ ring, mat: rMat, x: 0.65 + sx, z: -2.05 });
  }
  group.add(coach);

  // Accordion rubber gangway connector between Hero Coach & Trailing Coach
  const gangway = new THREE.Mesh(boxGeo, matIron);
  gangway.scale.set(0.36, 2.25, 1.56);
  gangway.position.set(3.82, 1.25, -1.75);
  group.add(gangway);

  // --- 4C. TRAILING PASSENGER COACH (x ∈ [4.0, 9.2], z = -1.75) WITH SYNCED SLIDING DOORS ---
  const coach2 = new THREE.Group();
  coach2.position.set(6.6, 0, -1.75);
  for (const wx of [-1.85, -1.15, 1.15, 1.85]) {
    addWheelPair(coach2, wx, 0.75);
  }
  const c2Body = new THREE.Mesh(boxGeo, matTrainTeal);
  c2Body.scale.set(5.1, 2.48, 2.08);
  c2Body.position.set(0, 1.36, 0);
  c2Body.castShadow = true;
  const c2Stripe = new THREE.Mesh(boxGeo, matTrainCream);
  c2Stripe.scale.set(5.12, 0.24, 2.1);
  c2Stripe.position.set(0, 0.88, 0);
  const c2Roof = new THREE.Mesh(boxGeo, matTrainRoof);
  c2Roof.scale.set(5.24, 0.18, 2.22);
  c2Roof.position.set(0, 2.68, 0);
  coach2.add(c2Body, c2Stripe, c2Roof);
  for (const wx of [-1.65, 1.65]) {
    const win = new THREE.Mesh(boxGeo, matCabinLight);
    win.scale.set(1.12, 0.86, 2.12);
    win.position.set(wx, 1.68, 0);
    coach2.add(win);
  }
  // Trailing coach synced sliding double doors
  const c2DoorL = new THREE.Mesh(boxGeo, matTrainCream);
  c2DoorL.scale.set(0.66, 1.95, 0.08);
  c2DoorL.position.set(-0.34, 1.14, 1.08);
  const c2DoorR = new THREE.Mesh(boxGeo, matTrainCream);
  c2DoorR.scale.set(0.66, 1.95, 0.08);
  c2DoorR.position.set(0.34, 1.14, 1.08);
  coach2.add(c2DoorL, c2DoorR);
  group.add(coach2);

  // ---------------------------------------------------------------------------
  // 5. BACKGROUND: DISTANT VIADUCT WITH MOVING EXPRESS TRAIN, MOUNTAINS, PALMS & SKY LIFE
  // ---------------------------------------------------------------------------
  const viaductDeck = new THREE.Mesh(boxGeo, matConcrete);
  viaductDeck.scale.set(56, 0.42, 1.3);
  viaductDeck.position.set(0, 2.85, -14.5);
  group.add(viaductDeck);
  for (let vx = -22; vx <= 22; vx += 5.5) {
    const pier = new THREE.Mesh(boxGeo, matConcrete);
    pier.scale.set(0.7, 3.2, 1.1);
    pier.position.set(vx, 1.25, -14.5);
    group.add(pier);
  }

  // Miniature distant scenic express train gliding continuously along the horizon viaduct!
  const distantTrain = new THREE.Group();
  distantTrain.position.set(-18, 3.16, -14.5);
  for (let c = 0; c < 4; c += 1) {
    const car = new THREE.Mesh(boxGeo, c === 0 ? matTrainCrimson : matTrainTeal);
    car.scale.set(2.4, 0.72, 0.68);
    car.position.set(-c * 2.65, 0.36, 0);
    const carStripe = new THREE.Mesh(boxGeo, matTrainCream);
    carStripe.scale.set(2.42, 0.14, 0.7);
    carStripe.position.set(-c * 2.65, 0.24, 0);
    distantTrain.add(car, carStripe);
  }
  group.add(distantTrain);

  // Distant blue-green mountains, swaying sugar palms, lush bushes, clouds, birds & butterflies
  buildMountainRange(group, propHelpers, {
    z: -26.5,
    nearColor: 0x3b6e5c,
    farColor: 0x6ba892,
    canopyColor: 0x2f5e42,
    withAnimatedMist: true,
  });

  for (const [px, pz, sc, lean] of [
    [-11.8, -6.4, 1.08, 0.08],
    [-6.2, -7.8, 0.96, -0.06],
    [1.8, -8.4, 1.12, 0.05],
    [9.4, -7.1, 1.02, -0.07],
    [14.2, -6.0, 0.94, 0.09],
  ] as const) {
    buildSugarPalmTree(group, propHelpers, {
      x: px,
      z: pz,
      scale: sc,
      leanZ: lean,
      trunkMat: matPalmTrunk,
      frondMat: matPalmFrond,
      fruitMat: matPalmFruit,
    });
  }
  for (const [bx, bz, sc] of [
    [-9.2, -4.6, 1.1],
    [-2.8, -5.2, 0.95],
    [5.2, -4.8, 1.05],
    [11.6, -4.5, 1.15],
  ] as const) {
    buildLushBush(group, propHelpers, {
      x: bx,
      z: bz,
      scale: sc,
      foliageMat: matLeafDark,
      flowerMat: bx > 0 ? matFlowerGold : matFlowerPink,
    });
  }
  for (const [cx, cy, cz, sc] of [
    [-10, 9.2, -20, 1.25],
    [0, 10.4, -22, 1.4],
    [11, 8.8, -19, 1.15],
  ] as const) {
    buildFloatingCloud(group, propHelpers, { baseX: cx, y: cy, z: cz, scale: sc, phase: cx * 0.2 });
  }
  for (let i = 0; i < 4; i += 1) {
    buildSoaringBird(group, propHelpers, {
      radius: 5.5 + i * 0.8,
      y: 6.4 + (i % 2) * 1.3,
      z: -11 - i * 1.5,
      speed: 0.28 + i * 0.06,
      phase: i * 1.7,
    });
  }
  for (let i = 0; i < 4; i += 1) {
    buildButterfly(group, propHelpers, {
      x: -4 + i * 3.0,
      y: 1.4 + (i % 2) * 0.6,
      z: 0.6 + (i % 2) * 1.2,
      color: i % 2 === 0 ? 0xfacc15 : 0xf472b6,
      phase: i * 1.4,
    });
  }

  // Golden diagonal sunlight shafts + drifting dust motes
  for (const sx of [-4.2, 3.2]) {
    buildMountainSunbeamShaft(group, propHelpers, {
      x: sx,
      y: 3.8,
      z: -1.2,
      width: 2.6,
      height: 8.6,
      rotZ: -0.45,
      color: 0xfff3c4,
      opacity: 0.062,
      phase: sx * 0.3,
    });
  }
  const dustMotes: DustMote[] = [];
  for (let i = 0; i < 18; i += 1) {
    const dm = new THREE.Mesh(sphereGeo, matDust);
    const bx = -7.5 + ((i * 1.73) % 15.0);
    const by = 0.7 + ((i * 0.61) % 3.2);
    const bz = -2.2 + ((i * 0.91) % 4.6);
    dm.scale.setScalar(0.025 + (i % 3) * 0.01);
    dm.position.set(bx, by, bz);
    group.add(dm);
    dustMotes.push({
      mesh: dm,
      baseX: bx,
      baseY: by,
      baseZ: bz,
      phase: i * 0.85,
      speed: 0.42 + (i % 4) * 0.1,
    });
  }

  // ---------------------------------------------------------------------------
  // 6. AUTO-OPENING DOOR STATE, PROXIMITY & CLICK-TO-TOGGLE INTERACTIVITY
  // ---------------------------------------------------------------------------
  let doorOpenAmt = 0.85; // Start open/welcoming so user immediately sees inside seats!
  let manualDoorLatch: boolean | null = null;
  let someoneNearOrInside = false;

  const updateProximity = (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    _wallTimeSec: number
  ): void => {
    let near = false;
    for (let i = 0; i < humans.length; i += 1) {
      const h = humans[i];
      if (Math.abs(h.x - 0.65) < 3.6 && h.z >= -2.9 && h.z <= 2.35) {
        near = true;
        break;
      }
    }
    someoneNearOrInside = near;

    for (let s = 0; s < seatIndicators.length; s += 1) {
      const si = seatIndicators[s];
      let occupied = false;
      for (let i = 0; i < humans.length; i += 1) {
        if (Math.hypot(humans[i].x - si.x, humans[i].z - si.z) < 0.72) {
          occupied = true;
          break;
        }
      }
      si.mat.opacity = occupied ? 0.95 : 0.45;
      si.ring.scale.setScalar(occupied ? 1.14 : 0.94);
    }
  };

  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    _timeSec: number
  ): StageInteractiveHit | null => {
    // Clicking near hero train doors toggles them open/closed!
    if (Math.abs(worldX - 0.65) < 3.2 && worldZ >= -2.8 && worldZ <= 0.6) {
      manualDoorLatch = manualDoorLatch === null ? doorOpenAmt < 0.5 : !manualDoorLatch;
      return {
        id: "train_hero_doors",
        labelKm: "ទ្វាររថភ្លើង",
        actionKm: manualDoorLatch ? "បើកទ្វាររថភ្លើង" : "បិទទ្វាររថភ្លើង",
        kind: "bridge",
        x: 0.65,
        z: -0.68,
      };
    }
    return null;
  };

  const update = (timeSec: number): void => {
    // 1. Sliding double doors: stay open if character near/inside, follow manual tap, or gently cycle open/close when idle!
    let targetDoor: number;
    if (someoneNearOrInside) {
      targetDoor = 1.0;
    } else if (manualDoorLatch !== null) {
      targetDoor = manualDoorLatch ? 1.0 : 0.0;
    } else {
      // Gentle living showcase cycle: open 60% of the time, close smoothly 40% of the time
      const cyc = (timeSec % 10.5) / 10.5;
      targetDoor = cyc < 0.62 ? 1.0 : 0.0;
    }
    doorOpenAmt += (targetDoor - doorOpenAmt) * 0.075;

    // Slide hero double doors smoothly outward
    const slideOffset = doorOpenAmt * 1.12;
    heroDoorL.position.x = -0.65 - slideOffset;
    heroDoorR.position.x = 0.65 + slideOffset;
    // Slide trailing coach double doors in sync
    c2DoorL.position.x = -0.34 - doorOpenAmt * 0.62;
    c2DoorR.position.x = 0.34 + doorOpenAmt * 0.62;
    // Extend golden boarding step smoothly when doors open
    boardingStep.position.z = 0.96 + doorOpenAmt * 0.32;
    // Door chime green indicator brightens while doors open
    matDoorChime.emissiveIntensity = 0.2 + doorOpenAmt * 1.45;

    // 2. Subtle living locomotive idle bounce & rotating wheels + coupling rod
    loco.position.y = Math.sin(timeSec * 8.5) * 0.008;
    const wheelAng = timeSec * 1.25;
    for (let i = 0; i < rotatingWheels.length; i += 1) {
      rotatingWheels[i].rotation.z = wheelAng;
    }
    for (let i = 0; i < couplingRods.length; i += 1) {
      couplingRods[i].position.x = -0.3 + Math.cos(wheelAng) * 0.16;
      couplingRods[i].position.y = 0.36 + Math.sin(wheelAng) * 0.12;
    }

    // 3. Puffing locomotive chimney steam trail
    for (let i = 0; i < steamPuffs.length; i += 1) {
      const sp = steamPuffs[i];
      const p = (timeSec * sp.speed + sp.phase) % 1;
      sp.mesh.position.x = sp.startX + p * sp.driftX + Math.sin(timeSec * 1.5 + sp.phase * 8) * 0.12;
      sp.mesh.position.y = sp.startY + p * 2.65;
      sp.mesh.position.z = sp.startZ + p * sp.driftZ;
      sp.mesh.scale.setScalar(0.18 + p * 0.56);
      sp.mat.opacity = Math.sin(p * Math.PI) * 0.48;
    }

    // 4. Railway crossing gate gently raises when doors are open & alternates red warning lamps
    gatePivot.rotation.z = -0.15 - (1 - doorOpenAmt) * 0.42 + Math.sin(timeSec * 0.8) * 0.03;
    const blinkA = Math.sin(timeSec * 6.5) > 0;
    matSignalRedA.emissiveIntensity = blinkA ? 1.75 : 0.12;
    matSignalRedB.emissiveIntensity = blinkA ? 0.12 : 1.75;

    // 5. Distant horizon express train gliding steadily across the viaduct
    distantTrain.position.x = -24 + ((timeSec * 3.8) % 56);

    // 6. Live ticking station clock
    const secA = -timeSec * 0.45;
    secPivot.rotation.z = secA;
    minPivot.rotation.z = -0.9 + secA / 60;
    hourPivot.rotation.z = -2.8 + secA / 720;

    // 7. Fluttering canopy flags & swaying planters
    for (let i = 0; i < flags.length; i += 1) {
      flags[i].rotation.y = Math.sin(timeSec * 3.8 + i * 1.2) * 0.18;
      flags[i].rotation.z = Math.cos(timeSec * 2.9 + i) * 0.05;
    }
    for (let i = 0; i < swayItems.length; i += 1) {
      const si = swayItems[i];
      si.pivot.rotation.z = si.baseRotZ + Math.sin(timeSec * si.speed + si.phase) * si.amp;
    }

    // 8. Golden sunlit dust motes drifting across the platform
    for (let i = 0; i < dustMotes.length; i += 1) {
      const dm = dustMotes[i];
      dm.mesh.position.x = dm.baseX + Math.sin(timeSec * dm.speed + dm.phase) * 0.22;
      dm.mesh.position.y = dm.baseY + Math.cos(timeSec * dm.speed * 0.8 + dm.phase) * 0.16;
    }
  };

  const dispose = (): void => {
    for (const g of ownGeos) g.dispose();
    for (const m of ownMats) m.dispose();
    for (const t of ownTexs) t.dispose();
  };

  return { update, updateProximity, interactAtWorldPoint, dispose };
}
