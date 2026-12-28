import * as THREE from "three";
import {
  buildButterfly,
  buildFallingLeafField,
  buildFloatingCloud,
  buildMountainRange,
  buildMountainSunbeamShaft,
  buildSoaringBird,
  buildSugarPalmTree,
} from "./buildStory3DKhmerProps";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";

export interface KhmerPagodaStageController {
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

type PagodaActorRole =
  | "salute"
  | "sampeah"
  | "walk"
  | "wave"
  | "chat"
  | "water"
  | "admire";

interface PagodaActor {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  role: PagodaActorRole;
  phase: number;
  baseY: number;
  pathPts?: ReadonlyArray<{ x: number; z: number }>;
  walkSpeed?: number;
}

interface SmokePuff {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  speed: number;
  driftX: number;
}

interface WaterDrop {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  origin: THREE.Vector3;
  phase: number;
  driftX: number;
  driftZ: number;
}

function createPagodaLawnTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#568a39";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i += 1) {
      const h1 = Math.sin(i * 17.31 + 1.1) * 43758.5453;
      const h2 = Math.sin(i * 43.17 + 2.7) * 24634.6345;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 512;
      const rx = 12 + (i % 5) * 7;
      const ry = 6 + (i % 4) * 3;
      ctx.fillStyle = i % 3 === 0 ? "#6ea446" : i % 3 === 1 ? "#44732c" : "#7eb34e";
      ctx.globalAlpha = 0.23;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (i % 6) * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 260; i += 1) {
      const h1 = Math.sin(i * 61.9 + 0.4) * 19283.74;
      const h2 = Math.sin(i * 33.1 + 4.9) * 31874.21;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 512;
      ctx.fillStyle = "#b8df72";
      ctx.globalAlpha = 0.16;
      ctx.fillRect(x, y, 2, 6 + (i % 4));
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

function createSandstoneTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#e8d7b6";
    ctx.fillRect(0, 0, 256, 256);
    const tile = 64;
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const checker = (r + c) % 2 === 0;
        ctx.fillStyle = checker ? "#efe0c2" : "#dfd0af";
        ctx.fillRect(c * tile + 2, r * tile + 2, tile - 4, tile - 4);
      }
    }
    ctx.strokeStyle = "#bfa882";
    ctx.lineWidth = 2;
    for (let i = 0; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * tile, 0);
      ctx.lineTo(i * tile, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * tile);
      ctx.lineTo(256, i * tile);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.anisotropy = 4;
  return tex;
}

function createGlazedPagodaRoofTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#b45309";
    ctx.fillRect(0, 0, 256, 256);
    const rows = 10;
    const cols = 12;
    const rw = 256 / cols;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const pick = (r + c) % 3;
        ctx.fillStyle = pick === 0 ? "#d97706" : pick === 1 ? "#b91c1c" : "#c2410c";
        ctx.fillRect(c * rw + 1, r * rh + 1, rw - 2, rh - 2);
        ctx.fillStyle = "rgba(254, 240, 138, 0.22)";
        ctx.fillRect(c * rw + 2, r * rh + 2, rw * 0.4, rh - 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.5);
  tex.anisotropy = 4;
  return tex;
}

function createTilledSoilTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5a3a22";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 22) {
      ctx.fillStyle = "#3f2614";
      ctx.fillRect(0, y, 256, 9);
      ctx.fillStyle = "#6e482b";
      ctx.fillRect(0, y + 9, 256, 8);
    }
    for (let i = 0; i < 140; i += 1) {
      const h1 = Math.sin(i * 31.7) * 43758.5;
      const h2 = Math.sin(i * 67.3) * 19283.7;
      ctx.fillStyle = i % 2 === 0 ? "#855c3c" : "#2f1b0e";
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc((h1 - Math.floor(h1)) * 256, (h2 - Math.floor(h2)) * 256, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = 4;
  return tex;
}

function createSignTexture(
  textKm: string,
  bgHex: string,
  borderHex: string,
  textHex: string,
  width = 512,
  height = 128
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, width - 16, height - 16);
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, width - 40, height - 40);
    ctx.fillStyle = textHex;
    ctx.font = `bold ${Math.round(height * 0.42)}px "Kantumruy Pro", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(textKm, width / 2, height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createCambodianFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#032ea1";
    ctx.fillRect(0, 0, 512, 80);
    ctx.fillRect(0, 240, 512, 80);
    ctx.fillStyle = "#e00025";
    ctx.fillRect(0, 80, 512, 160);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(156, 204, 200, 18);
    ctx.fillRect(172, 190, 168, 14);
    ctx.fillRect(190, 174, 132, 16);
    ctx.fillRect(198, 154, 116, 20);
    ctx.fillStyle = "#e00025";
    for (let i = 0; i < 6; i += 1) {
      ctx.fillRect(208 + i * 17, 158, 7, 14);
    }
    ctx.fillStyle = "#ffffff";
    const drawTower = (cx: number, baseY: number, w: number, h: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - w / 2, baseY);
      ctx.lineTo(cx - w * 0.44, baseY - h * 0.45);
      ctx.lineTo(cx - w * 0.3, baseY - h * 0.72);
      ctx.lineTo(cx, baseY - h);
      ctx.lineTo(cx + w * 0.3, baseY - h * 0.72);
      ctx.lineTo(cx + w * 0.44, baseY - h * 0.45);
      ctx.lineTo(cx + w / 2, baseY);
      ctx.closePath();
      ctx.fill();
    };
    drawTower(214, 156, 30, 44);
    drawTower(298, 156, 30, 44);
    drawTower(256, 156, 38, 60);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createBuddhistFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const stripes = ["#0033a0", "#ffcc00", "#d91a2a", "#ffffff", "#ff6600"];
    const w = 512 / 6;
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = stripes[i];
      ctx.fillRect(i * w, 0, w + 1, 320);
    }
    const h = 320 / 5;
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = stripes[i];
      ctx.fillRect(5 * w, i * h, w + 1, h + 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSoftHaloTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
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
    ctx.fillStyle = "#5c3f2a";
    ctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 42; i += 1) {
      const x = (i * 19 + 5) % 128;
      ctx.fillStyle = i % 2 === 0 ? "#442c1c" : "#735139";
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

function createStupaLatheGeometry(radiusScale: number, heightScale: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.05 * radiusScale, 0.0),
    new THREE.Vector2(1.05 * radiusScale, 0.22 * heightScale),
    new THREE.Vector2(0.86 * radiusScale, 0.36 * heightScale),
    new THREE.Vector2(0.76 * radiusScale, 0.5 * heightScale),
    new THREE.Vector2(0.82 * radiusScale, 0.6 * heightScale),
    new THREE.Vector2(0.68 * radiusScale, 0.85 * heightScale),
    new THREE.Vector2(0.62 * radiusScale, 1.15 * heightScale),
    new THREE.Vector2(0.45 * radiusScale, 1.52 * heightScale),
    new THREE.Vector2(0.28 * radiusScale, 1.72 * heightScale),
    new THREE.Vector2(0.32 * radiusScale, 1.84 * heightScale),
    new THREE.Vector2(0.22 * radiusScale, 1.98 * heightScale),
    new THREE.Vector2(0.18 * radiusScale, 2.38 * heightScale),
    new THREE.Vector2(0.11 * radiusScale, 2.75 * heightScale),
    new THREE.Vector2(0.06 * radiusScale, 3.1 * heightScale),
    new THREE.Vector2(0.015 * radiusScale, 3.45 * heightScale),
    new THREE.Vector2(0.0, 3.5 * heightScale),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

/**
 * Full-screen animated Cambodian Buddhist Pagoda (វត្តខ្មែរ) stage background featuring:
 * - Grand ornate multi-tiered Vihear (ព្រះវិហារ) with golden Chofah spires, Naga rails & incense urn with rising smoke
 * - Flanking golden stupas (ចេតិយ), monks' living hall (កុដិព្រះសង្ឃ) & open Sala Chhan pavilion (សាលាឆាន់)
 * - Ceremonial flagpole pedestal with wind-rippling Cambodian National Flag & Buddhist Flag
 * - Towering sacred Bodhi/Banyan trees with wrapped saffron sashes, swaying canopies & drifting leaves
 * - Vibrant brick-bordered flower garden (សួនផ្កា) with instanced swaying blooms & fluttering butterflies
 * - Lush bamboo-bordered vegetable garden (សួនបន្លែ) with cabbages, herbs, tomato trellises, water jar & watering arc
 * - Lively animated monks & villagers performing sampeah, flag salute, strolling, chatting, waving & gardening
 * Foreground center (x: -2.8..+2.8, z: -1.8..+2.4) stays flat, dry & unobstructed for Story 3D actors.
 */
export function buildKhmerPagodaStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerPagodaStageController {
  const { trackGeo, trackMat, trackTex } = helpers;
  const swayNodes: SwayNode[] = [];
  const actors: PagodaActor[] = [];
  const smokePuffs: SmokePuff[] = [];
  const waterDrops: WaterDrop[] = [];
  const pollenMotes: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
  }> = [];

  const registerTex = (tex: THREE.CanvasTexture): THREE.CanvasTexture =>
    trackTex ? trackTex(tex) : tex;

  // Shared procedural textures
  const lawnTex = registerTex(createPagodaLawnTexture());
  const tileTex = registerTex(createSandstoneTileTexture());
  const roofTex = registerTex(createGlazedPagodaRoofTexture());
  const soilTex = registerTex(createTilledSoilTexture());
  const barkTex = registerTex(createBarkTexture());
  const khmerFlagTex = registerTex(createCambodianFlagTexture());
  const buddhistFlagTex = registerTex(createBuddhistFlagTexture());
  const sunHaloTex = registerTex(
    createSoftHaloTexture("rgba(255,248,200,0.9)", "rgba(255,205,110,0.34)")
  );

  // Shared PBR materials (varied roughness/metalness for strong separation)
  const lawnMat = trackMat(
    new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.96, metalness: 0.0 })
  );
  const tileMat = trackMat(
    new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.84, metalness: 0.02 })
  );
  const roofMat = trackMat(
    new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.56, metalness: 0.14 })
  );
  const stuccoWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbf4e4, roughness: 0.78, metalness: 0.0 })
  );
  const stuccoCreamMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf3e4c3, roughness: 0.82, metalness: 0.0 })
  );
  const crimsonMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8f1d1d, roughness: 0.68, metalness: 0.04 })
  );
  const darkTeakMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.76, metalness: 0.04 })
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.28, metalness: 0.78 })
  );
  const bronzeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.36, metalness: 0.68 })
  );
  const saffronMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.76, metalness: 0.0 })
  );
  const deepSaffronMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.78, metalness: 0.0 })
  );
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.94, metalness: 0.0 })
  );
  const bambooMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa38748, roughness: 0.72, metalness: 0.02 })
  );
  const brickBorderMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb95c3f, roughness: 0.86, metalness: 0.0 })
  );
  const soilMat = trackMat(
    new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.96, metalness: 0.0 })
  );

  // ---------------------------------------------------------------------------
  // 1. EXPANSIVE GROUND, SACRED COURTYARD, SKY, SUN, CLOUDS & MOUNTAINS
  // ---------------------------------------------------------------------------
  const lawnMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(52, 44)), lawnMat);
  lawnMesh.rotation.x = -Math.PI / 2;
  lawnMesh.position.set(0, -0.025, -4);
  lawnMesh.receiveShadow = true;
  group.add(lawnMesh);

  // Main sandstone courtyard under flagpole & in front of Vihear
  const mainPlaza = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.6, 0.04, 6.2)), tileMat);
  mainPlaza.position.set(0, -0.015, -6.9);
  mainPlaza.receiveShadow = true;
  group.add(mainPlaza);

  // Foreground walkway leading cleanly through the open stage center toward flagpole
  const frontPath = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.036, 7.6)), tileMat);
  frontPath.position.set(0, -0.016, -0.4);
  frontPath.receiveShadow = true;
  group.add(frontPath);

  // Cross sandstone paths connecting to the flower garden & vegetable garden
  const crossPath = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.8, 0.034, 1.35)), tileMat);
  crossPath.position.set(0, -0.017, -4.55);
  crossPath.receiveShadow = true;
  group.add(crossPath);

  // Subtle golden curb stones edging central walkway
  const curbGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.08, 7.6));
  const curbL = new THREE.Mesh(curbGeo, stuccoCreamMat);
  curbL.position.set(-1.66, 0.015, -0.4);
  const curbR = new THREE.Mesh(curbGeo, stuccoCreamMat);
  curbR.position.set(1.66, 0.015, -0.4);
  group.add(curbL, curbR);

  // Distant Cambodian hills & soft golden morning sun
  buildMountainRange(group, helpers, {
    z: -19.5,
    nearColor: 0x3f8545,
    farColor: 0x76b0aa,
    canopyColor: 0x2f7438,
    withAnimatedMist: true,
  });

  const sunDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(2.15, 24)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfff8d6, fog: false }))
  );
  sunDisc.position.set(8.2, 7.6, -21.5);
  group.add(sunDisc);

  const sunHalo = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(8.5, 8.5)),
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
  sunHalo.position.set(8.2, 7.6, -21.3);
  group.add(sunHalo);

  // Sunbeam shafts slanting gracefully down toward the pagoda roofs
  buildMountainSunbeamShaft(group, helpers, { x: 4.4, y: 4.6, z: -12.6, width: 2.3, height: 8.8, rotZ: -0.24, opacity: 0.13, phase: 0.4 });
  buildMountainSunbeamShaft(group, helpers, { x: -1.8, y: 4.8, z: -13.0, width: 2.1, height: 9.0, rotZ: -0.21, opacity: 0.11, phase: 1.9 });

  // Drifting sunny clouds & gliding white doves
  buildFloatingCloud(group, helpers, { baseX: -7.5, y: 7.2, z: -16.5, scale: 1.45, span: 5.5, speed: 0.015, phase: 0.1 });
  buildFloatingCloud(group, helpers, { baseX: 2.2, y: 7.9, z: -17.8, scale: 1.5, span: 5.8, speed: 0.013, phase: 0.46 });
  buildFloatingCloud(group, helpers, { baseX: 9.6, y: 6.9, z: -15.6, scale: 1.15, span: 5.0, speed: 0.018, phase: 0.8 });
  buildSoaringBird(group, helpers, { radius: 7.6, y: 6.1, z: -11.8, speed: 0.22, phase: 0.2, color: 0xf8fafc });
  buildSoaringBird(group, helpers, { radius: 8.4, y: 6.6, z: -12.8, speed: 0.19, phase: 1.9, color: 0xf1f5f9 });
  buildSoaringBird(group, helpers, { radius: 6.8, y: 5.7, z: -10.9, speed: 0.25, phase: 3.7, color: 0xf8fafc });

  // Distant low ornamental temple wall with golden lotus caps framing far horizon
  const buildFarBalustrade = (x: number, z: number, len: number) => {
    const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(len, 0.68, 0.24)), stuccoWhiteMat);
    wall.position.set(x, 0.34, z);
    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(len + 0.12, 0.1, 0.34)), goldMat);
    cap.position.set(x, 0.72, z);
    group.add(wall, cap);
    const postCount = Math.max(2, Math.floor(len / 2.2) + 1);
    for (let i = 0; i < postCount; i += 1) {
      const px = x - len / 2 + (len * i) / (postCount - 1);
      const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.96, 0.34)), stuccoWhiteMat);
      post.position.set(px, 0.48, z);
      const lotus = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.16, 0)), goldMat);
      lotus.position.set(px, 1.06, z);
      lotus.scale.set(0.85, 1.35, 0.85);
      group.add(post, lotus);
    }
  };
  buildFarBalustrade(-10.5, -13.2, 8.8);
  buildFarBalustrade(10.5, -13.2, 8.8);

  // Helper: Khmer sign plaque mounted cleanly on buildings or garden posts
  const buildSignPlaque = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    textKm: string,
    bgHex: string,
    borderHex: string,
    textHex: string,
    rotY = 0
  ) => {
    const tex = registerTex(createSignTexture(textKm, bgHex, borderHex, textHex));
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(w, h)),
      trackMat(new THREE.MeshBasicMaterial({ map: tex }))
    );
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    parent.add(mesh);
  };

  // Helper: Gilded Chofah roof spire fin (curving upward sky-tassel)
  const buildChofah = (parent: THREE.Object3D, x: number, y: number, z: number, scale = 1) => {
    const fin = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11 * scale, 0.72 * scale, 6)), goldMat);
    fin.position.set(x, y + 0.3 * scale, z);
    fin.rotation.x = 0.22;
    const tip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065 * scale, 6, 5)), goldMat);
    tip.position.set(x, y + 0.66 * scale, z + 0.08 * scale);
    parent.add(fin, tip);
  };

  // Helper: Sloped multi-tier Khmer pagoda roof slab pair
  const buildRoofTier = (
    parent: THREE.Object3D,
    w: number,
    d: number,
    y: number,
    riseH: number,
    slopeRad: number,
    withChofah = false
  ) => {
    const tierGroup = new THREE.Group();
    tierGroup.position.y = y;

    const slabW = w + 0.75;
    const slopeD = d * 0.62;
    const slabGeo = trackGeo(new THREE.BoxGeometry(slabW, 0.14, slopeD));
    const frontSlope = new THREE.Mesh(slabGeo, roofMat);
    frontSlope.position.set(0, riseH * 0.42, slopeD * 0.42);
    frontSlope.rotation.x = slopeRad;
    frontSlope.castShadow = true;
    frontSlope.receiveShadow = true;

    const backSlope = new THREE.Mesh(slabGeo, roofMat);
    backSlope.position.set(0, riseH * 0.42, -slopeD * 0.42);
    backSlope.rotation.x = -slopeRad;
    backSlope.castShadow = true;

    // Golden gable trim bands at left & right eaves
    const trimGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.18, slopeD + 0.08));
    const trimLF = new THREE.Mesh(trimGeo, goldMat);
    trimLF.position.set(-slabW / 2, riseH * 0.44, slopeD * 0.42);
    trimLF.rotation.x = slopeRad;
    const trimRF = new THREE.Mesh(trimGeo, goldMat);
    trimRF.position.set(slabW / 2, riseH * 0.44, slopeD * 0.42);
    trimRF.rotation.x = slopeRad;
    const trimLB = new THREE.Mesh(trimGeo, goldMat);
    trimLB.position.set(-slabW / 2, riseH * 0.44, -slopeD * 0.42);
    trimLB.rotation.x = -slopeRad;
    const trimRB = new THREE.Mesh(trimGeo, goldMat);
    trimRB.position.set(slabW / 2, riseH * 0.44, -slopeD * 0.42);
    trimRB.rotation.x = -slopeRad;

    // Horizontal ridge beam
    const ridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(slabW + 0.12, 0.18, 0.22)), goldMat);
    ridge.position.y = riseH;

    // Corner upturned Naga horns
    const hornGeo = trackGeo(new THREE.ConeGeometry(0.085, 0.42, 5));
    const corners = [
      [-slabW / 2, slopeD * 0.85, -1, 1],
      [slabW / 2, slopeD * 0.85, 1, 1],
      [-slabW / 2, -slopeD * 0.85, -1, -1],
      [slabW / 2, -slopeD * 0.85, 1, -1],
    ];
    for (let i = 0; i < corners.length; i += 1) {
      const [cx, cz, sx, sz] = corners[i];
      const horn = new THREE.Mesh(hornGeo, goldMat);
      horn.position.set(cx, 0.12, cz);
      horn.rotation.z = -sx * 0.36;
      horn.rotation.x = sz * 0.28;
      tierGroup.add(horn);
    }

    tierGroup.add(frontSlope, backSlope, trimLF, trimRF, trimLB, trimRB, ridge);
    if (withChofah) {
      buildChofah(tierGroup, -slabW / 2, riseH, 0, 1.05);
      buildChofah(tierGroup, slabW / 2, riseH, 0, 1.05);
      buildChofah(tierGroup, 0, riseH + 0.05, 0, 1.35);
    }
    parent.add(tierGroup);
  };

  // ---------------------------------------------------------------------------
  // 2. HERO CAMBODIAN PAGODA COMPLEX (ព្រះវិហារ, ចេតិយ, កុដិ, សាលាឆាន់)
  // ---------------------------------------------------------------------------
  const vihear = new THREE.Group();
  vihear.position.set(0, 0, -10.55);

  // Two-tier stepped white-and-gold marble foundation plinth
  const plinth1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.9, 0.46, 5.2)), stuccoWhiteMat);
  plinth1.position.y = 0.23;
  plinth1.receiveShadow = true;
  const plinth1Gold = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.02, 0.08, 5.32)), goldMat);
  plinth1Gold.position.y = 0.46;

  const plinth2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 0.56, 4.35)), stuccoCreamMat);
  plinth2.position.y = 0.74;
  plinth2.receiveShadow = true;
  const plinth2Gold = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.92, 0.08, 4.46)), goldMat);
  plinth2Gold.position.y = 1.02;
  vihear.add(plinth1, plinth1Gold, plinth2, plinth2Gold);

  // Front ceremonial staircase with twin sculpted Naga-tail balustrade rails
  for (let s = 0; s < 5; s += 1) {
    const step = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.35, 0.2, 0.34)),
      stuccoWhiteMat
    );
    step.position.set(0, 0.1 + s * 0.2, 3.35 - s * 0.28);
    step.receiveShadow = true;
    vihear.add(step);
  }
  const nagaRailGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.38, 1.55));
  for (const sx of [-1, 1]) {
    const rail = new THREE.Mesh(nagaRailGeo, goldMat);
    rail.position.set(sx * 1.24, 0.56, 2.75);
    rail.rotation.x = -0.58;
    vihear.add(rail);
    // Naga flared hood rising at the bottom of the stairs
    const hood = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.65, 6)), goldMat);
    hood.position.set(sx * 1.24, 0.52, 3.48);
    hood.rotation.x = 0.18;
    const crest = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.12, 8, 6)), crimsonMat);
    crest.position.set(sx * 1.24, 0.58, 3.6);
    vihear.add(hood, crest);
  }

  // Main sanctuary body (cream walls with crimson & gold trim)
  const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.9, 2.65, 2.95)), stuccoWhiteMat);
  hall.position.y = 2.34;
  hall.castShadow = true;
  hall.receiveShadow = true;
  const hallBaseTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.05, 0.16, 3.1)), crimsonMat);
  hallBaseTrim.position.y = 1.1;
  const hallTopTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.12, 0.2, 3.18)), goldMat);
  hallTopTrim.position.y = 3.62;
  vihear.add(hall, hallBaseTrim, hallTopTrim);

  // Ornate golden sanctuary double doors & pediment lintel
  const doorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.52, 2.02, 0.14)), crimsonMat);
  doorFrame.position.set(0, 2.04, 1.48);
  const doorInner = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.2, 1.82, 0.16)), goldMat);
  doorInner.position.set(0, 2.0, 1.49);
  const doorSeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 1.82, 0.18)), crimsonMat);
  doorSeam.position.set(0, 2.0, 1.5);
  const lintel = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.95, 0.65, 4)), goldMat);
  lintel.position.set(0, 3.22, 1.52);
  lintel.rotation.y = Math.PI / 4;
  lintel.scale.set(1.2, 0.9, 0.18);
  vihear.add(doorFrame, doorInner, doorSeam, lintel);

  // Flanking sanctuary arched gold-framed windows
  for (const wx of [-1.62, 1.62]) {
    const wf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 1.18, 0.12)), crimsonMat);
    wf.position.set(wx, 2.28, 1.48);
    const wi = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.98, 0.14)), goldMat);
    wi.position.set(wx, 2.28, 1.49);
    vihear.add(wf, wi);
  }

  // Wrap-around colonnade of 10 tall gilded-capital pillars
  const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.165, 2.66, 10));
  const capGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.15, 0.24, 10));
  const pillarXs = [-3.05, -1.55, 0, 1.55, 3.05];
  for (const px of pillarXs) {
    if (px !== 0) {
      const pF = new THREE.Mesh(pillarGeo, stuccoWhiteMat);
      pF.position.set(px, 2.35, 1.98);
      pF.castShadow = true;
      const cF = new THREE.Mesh(capGeo, goldMat);
      cF.position.set(px, 3.6, 1.98);
      const bF = new THREE.Mesh(capGeo, crimsonMat);
      bF.position.set(px, 1.14, 1.98);
      bF.rotation.x = Math.PI;
      vihear.add(pF, cF, bF);
    }
    const pB = new THREE.Mesh(pillarGeo, stuccoWhiteMat);
    pB.position.set(px, 2.35, -1.98);
    const cB = new THREE.Mesh(capGeo, goldMat);
    cB.position.set(px, 3.6, -1.98);
    vihear.add(pB, cB);
  }

  // Three-tier soaring Khmer Pagoda roof with golden Chofah spires
  buildRoofTier(vihear, 6.9, 4.4, 3.72, 1.18, 0.56, false);
  buildRoofTier(vihear, 5.4, 3.3, 4.58, 1.15, 0.64, false);
  buildRoofTier(vihear, 3.9, 2.25, 5.42, 1.05, 0.72, true);

  // Central golden rooftop mondop spire
  const spireBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.42, 0.68, 8)), goldMat);
  spireBase.position.y = 6.72;
  const spireNeedle = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 1.55, 8)), goldMat);
  spireNeedle.position.y = 7.75;
  vihear.add(spireBase, spireNeedle);

  // Khmer Vihear plaque above entrance
  buildSignPlaque(vihear, 0, 3.66, 2.15, 2.35, 0.56, "ព្រះវិហារ", "#7f1d1d", "#facc15", "#fef08a");

  group.add(vihear);

  // Flanking Golden Stupas (ចេតិយ) left & right behind courtyard
  const buildGoldenStupa = (x: number, z: number, scale = 1) => {
    const stupa = new THREE.Group();
    stupa.position.set(x, 0, z);
    const base = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.75 * scale, 0.36 * scale, 1.75 * scale)),
      stuccoWhiteMat
    );
    base.position.y = 0.18 * scale;
    const base2 = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.38 * scale, 0.28 * scale, 1.38 * scale)),
      stuccoCreamMat
    );
    base2.position.y = 0.5 * scale;
    const lathe = new THREE.Mesh(
      trackGeo(createStupaLatheGeometry(0.68 * scale, 1.05 * scale)),
      goldMat
    );
    lathe.position.y = 0.62 * scale;
    lathe.castShadow = true;
    stupa.add(base, base2, lathe);
    group.add(stupa);
  };
  buildGoldenStupa(-5.7, -9.85, 1.05);
  buildGoldenStupa(5.7, -9.85, 1.05);

  // Ceremonial Incense Urn (ជើងធូប) directly before the Vihear steps with rising smoke!
  const urnGroup = new THREE.Group();
  urnGroup.position.set(0, 0, -7.25);
  const urnPed = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.48, 0.32, 8)), stuccoWhiteMat);
  urnPed.position.y = 0.16;
  const urnBowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.34, 0.22, 0.38, 12)), bronzeMat);
  urnBowl.position.y = 0.5;
  const urnRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.33, 0.045, 8, 16)), goldMat);
  urnRim.rotation.x = Math.PI / 2;
  urnRim.position.y = 0.68;
  const ashBed = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.28, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2f2f, roughness: 0.96 }))
  );
  ashBed.rotation.x = -Math.PI / 2;
  ashBed.position.y = 0.66;
  urnGroup.add(urnPed, urnBowl, urnRim, ashBed);

  // Red incense sticks with glowing amber ember tips
  const stickGeo = trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 5));
  const stickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.8 }));
  const emberMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfb923c }));
  for (let i = 0; i < 7; i += 1) {
    const angle = (i / 7) * Math.PI * 2;
    const rad = i === 0 ? 0 : 0.08 + (i % 2) * 0.04;
    const st = new THREE.Mesh(stickGeo, stickMat);
    st.position.set(Math.cos(angle) * rad, 0.8, Math.sin(angle) * rad);
    st.rotation.z = (i % 3 - 1) * 0.12;
    const tip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.016, 5, 4)), emberMat);
    tip.position.set(Math.cos(angle) * rad, 0.97, Math.sin(angle) * rad);
    urnGroup.add(st, tip);
  }
  group.add(urnGroup);

  // Rising incense smoke puffs
  const smokeGeo = trackGeo(new THREE.SphereGeometry(0.11, 8, 6));
  for (let i = 0; i < 9; i += 1) {
    const sMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf8fafc,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    const mesh = new THREE.Mesh(smokeGeo, sMat);
    group.add(mesh);
    smokePuffs.push({
      mesh,
      mat: sMat,
      baseX: 0,
      baseY: 1.02,
      baseZ: -7.25,
      phase: i / 9,
      speed: 0.28 + (i % 3) * 0.04,
      driftX: 0.18 + ((i % 4) - 1.5) * 0.08,
    });
  }

  // Left Wing: Monks' Living Hall / Kuti (កុដិព្រះសង្ឃ)
  const buildKutiHall = () => {
    const kuti = new THREE.Group();
    kuti.position.set(-7.65, 0, -6.9);
    kuti.rotation.y = 0.28;

    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.45, 2.6)), stuccoCreamMat);
    base.position.y = 0.225;
    base.receiveShadow = true;
    const walls = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.25, 2.0, 2.1)), stuccoWhiteMat);
    walls.position.y = 1.45;
    walls.castShadow = true;
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 1.42, 0.1)), darkTeakMat);
    door.position.set(0, 1.16, 1.06);
    for (const wx of [-1.05, 1.05]) {
      const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.85, 0.1)), darkTeakMat);
      win.position.set(wx, 1.5, 1.06);
      kuti.add(win);
    }
    for (const px of [-1.62, -0.56, 0.56, 1.62]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.1, 2.0, 8)), crimsonMat);
      col.position.set(px, 1.45, 1.22);
      kuti.add(col);
    }
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.08, 0.08)), goldMat);
    rail.position.set(0, 0.92, 1.24);
    buildRoofTier(kuti, 3.8, 2.7, 2.48, 0.82, 0.54, false);
    buildRoofTier(kuti, 2.85, 1.85, 3.12, 0.72, 0.62, true);
    buildSignPlaque(kuti, 0, 2.42, 1.38, 1.85, 0.42, "កុដិព្រះសង្ឃ", "#7f1d1d", "#facc15", "#fef08a");

    kuti.add(base, walls, door, rail);
    group.add(kuti);
  };
  buildKutiHall();

  // Right Wing: Open Sala Chhan / Dhamma Pavilion (សាលាឆាន់)
  const buildSalaChhan = () => {
    const sala = new THREE.Group();
    sala.position.set(7.65, 0, -6.9);
    sala.rotation.y = -0.28;

    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.9, 0.42, 2.7)), stuccoCreamMat);
    base.position.y = 0.21;
    base.receiveShadow = true;
    const goldEdge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.0, 0.06, 2.8)), goldMat);
    goldEdge.position.y = 0.42;
    sala.add(base, goldEdge);

    // Open-air pavilion pillars
    for (const px of [-1.62, 0, 1.62]) {
      for (const pz of [-1.05, 1.05]) {
        const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.11, 2.15, 8)), crimsonMat);
        col.position.set(px, 1.48, pz);
        col.castShadow = true;
        const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.15, 0.1, 0.16, 8)), goldMat);
        cap.position.set(px, 2.5, pz);
        sala.add(col, cap);
      }
    }

    // Back low painted screen wall & long wooden alms table inside
    const backRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.3, 0.72, 0.14)), stuccoWhiteMat);
    backRail.position.set(0, 0.78, -1.04);
    const tableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.08, 0.75)), darkTeakMat);
    tableTop.position.set(0, 0.86, 0);
    const tableLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.7, 0.42, 0.45)), darkTeakMat);
    tableLeg.position.set(0, 0.62, 0);
    sala.add(backRail, tableTop, tableLeg);

    // Hanging golden lantern gently swaying
    const lanternPivot = new THREE.Group();
    lanternPivot.position.set(0, 2.55, 0.35);
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 5)), goldMat);
    cord.position.y = -0.18;
    const bulb = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.16, 0)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047 }))
    );
    bulb.position.y = -0.4;
    lanternPivot.add(cord, bulb);
    sala.add(lanternPivot);
    swayNodes.push({ pivot: lanternPivot, baseRotZ: 0, baseRotX: 0, phase: 1.4, amp: 0.09, speed: 1.4 });

    buildRoofTier(sala, 3.9, 2.8, 2.56, 0.82, 0.54, false);
    buildRoofTier(sala, 2.95, 1.95, 3.18, 0.74, 0.62, true);
    buildSignPlaque(sala, 0, 2.48, 1.42, 1.75, 0.42, "សាលាឆាន់", "#14532d", "#facc15", "#fef08a");

    group.add(sala);
  };
  buildSalaChhan();

  // ---------------------------------------------------------------------------
  // 3. CEREMONIAL FLAGPOLE & FLAG-SALUTE AREA (កន្លែងគោរពទង់ជាតិ)
  // ---------------------------------------------------------------------------
  const flagPedestal = new THREE.Group();
  flagPedestal.position.set(0, 0, -4.65);

  const step1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.05, 1.15, 0.22, 8)), stuccoWhiteMat);
  step1.position.y = 0.11;
  step1.receiveShadow = true;
  const step1Rim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.08, 1.08, 0.05, 8)), goldMat);
  step1Rim.position.y = 0.22;
  const step2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.78, 0.28, 8)), stuccoCreamMat);
  step2.position.y = 0.36;
  const step2Rim = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.71, 0.71, 0.05, 8)), goldMat);
  step2Rim.position.y = 0.5;
  flagPedestal.add(step1, step1Rim, step2, step2Rim);

  // Decorative marigold pots on four diagonal corners of pedestal base
  const potGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.1, 0.16, 8));
  const potBloomGeo = trackGeo(new THREE.DodecahedronGeometry(0.13, 0));
  const potMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.72 }));
  const marigoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 }));
  for (let i = 0; i < 4; i += 1) {
    const ang = Math.PI / 4 + (i * Math.PI) / 2;
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.set(Math.cos(ang) * 0.88, 0.3, Math.sin(ang) * 0.88);
    const bloom = new THREE.Mesh(potBloomGeo, marigoldMat);
    bloom.position.set(Math.cos(ang) * 0.88, 0.44, Math.sin(ang) * 0.88);
    flagPedestal.add(pot, bloom);
  }

  // Primary Flagpole + Wind-Rippling Cambodian National Flag
  const poleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.45 }));
  const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.055, 4.6, 10)), poleMat);
  pole.position.y = 2.75;
  pole.castShadow = true;
  const finial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 10, 8)), goldMat);
  finial.position.y = 5.08;
  flagPedestal.add(pole, finial);

  const flagW = 1.65;
  const flagH = 1.04;
  const flagGeo = trackGeo(new THREE.PlaneGeometry(flagW, flagH, 16, 8));
  flagGeo.translate(flagW / 2, 0, 0);
  const flagPosAttr = flagGeo.attributes.position as THREE.BufferAttribute;
  const flagBaseZ = new Float32Array(flagPosAttr.count);
  const flagBaseY = new Float32Array(flagPosAttr.count);
  for (let i = 0; i < flagPosAttr.count; i += 1) {
    flagBaseZ[i] = flagPosAttr.getZ(i);
    flagBaseY[i] = flagPosAttr.getY(i);
  }
  const khmerFlagMesh = new THREE.Mesh(
    flagGeo,
    trackMat(
      new THREE.MeshStandardMaterial({
        map: khmerFlagTex,
        side: THREE.DoubleSide,
        roughness: 0.65,
      })
    )
  );
  khmerFlagMesh.position.set(0.04, 4.42, 0);
  khmerFlagMesh.castShadow = true;
  flagPedestal.add(khmerFlagMesh);
  group.add(flagPedestal);

  // Secondary Buddhist Flag (ទង់ពុទ្ធសាសនា) beside flagpole pedestal
  const bPoleGroup = new THREE.Group();
  bPoleGroup.position.set(1.65, 0, -5.25);
  const bBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 0.24, 8)), stuccoWhiteMat);
  bBase.position.y = 0.12;
  const bPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.04, 3.85, 8)), poleMat);
  bPole.position.y = 2.05;
  const bFinial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 8, 6)), goldMat);
  bFinial.position.y = 4.02;
  bPoleGroup.add(bBase, bPole, bFinial);

  const bFlagW = 1.25;
  const bFlagH = 0.78;
  const bFlagGeo = trackGeo(new THREE.PlaneGeometry(bFlagW, bFlagH, 14, 6));
  bFlagGeo.translate(bFlagW / 2, 0, 0);
  const bFlagPos = bFlagGeo.attributes.position as THREE.BufferAttribute;
  const bFlagBaseZ = new Float32Array(bFlagPos.count);
  for (let i = 0; i < bFlagPos.count; i += 1) {
    bFlagBaseZ[i] = bFlagPos.getZ(i);
  }
  const bFlagMesh = new THREE.Mesh(
    bFlagGeo,
    trackMat(
      new THREE.MeshStandardMaterial({
        map: buddhistFlagTex,
        side: THREE.DoubleSide,
        roughness: 0.65,
      })
    )
  );
  bFlagMesh.position.set(0.03, 3.52, 0);
  bPoleGroup.add(bFlagMesh);
  group.add(bPoleGroup);

  // Courtyard stone benches flanking the flag-salute area
  const buildBench = (x: number, z: number, rotY = 0) => {
    const bench = new THREE.Group();
    bench.position.set(x, 0, z);
    bench.rotation.y = rotY;
    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.09, 0.42)), stuccoCreamMat);
    seat.position.y = 0.42;
    const legL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.42, 0.36)), stuccoWhiteMat);
    legL.position.set(-0.42, 0.21, 0);
    const legR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.42, 0.36)), stuccoWhiteMat);
    legR.position.set(0.42, 0.21, 0);
    bench.add(seat, legL, legR);
    group.add(bench);
  };
  buildBench(-3.05, -5.05, 0.12);
  buildBench(3.05, -5.05, -0.12);

  // ---------------------------------------------------------------------------
  // 4. BIG SACRED BODHI / BANYAN TREES (ដើមពោធិ៍ធំៗ) & SUGAR PALMS
  // ---------------------------------------------------------------------------
  const canopyPalette = [0x2f7a2d, 0x3f9136, 0x52a33d, 0x7cb342];
  const buildSacredBodhiTree = (
    x: number,
    z: number,
    scale = 1,
    phase = 0,
    withSacredSash = false
  ) => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);

    // Gnarled buttress roots & stout trunk
    const trunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.28 * scale, 0.44 * scale, 2.7 * scale, 10)),
      barkMat
    );
    trunk.position.y = 1.35 * scale;
    trunk.castShadow = true;
    tree.add(trunk);

    for (let r = 0; r < 4; r += 1) {
      const ang = (r / 4) * Math.PI * 2 + phase;
      const root = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.1 * scale, 0.18 * scale, 0.9 * scale, 6)),
        barkMat
      );
      root.position.set(Math.cos(ang) * 0.36 * scale, 0.26 * scale, Math.sin(ang) * 0.36 * scale);
      root.rotation.z = -Math.cos(ang) * 0.65;
      root.rotation.x = Math.sin(ang) * 0.65;
      tree.add(root);
    }

    // Traditional golden saffron cloth sash wrapped around sacred Bodhi trunk
    if (withSacredSash) {
      const sash = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.355 * scale, 0.37 * scale, 0.34 * scale, 10)),
        saffronMat
      );
      sash.position.y = 1.25 * scale;
      tree.add(sash);
      const sashRibbon = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.12 * scale, 0.52 * scale, 0.04 * scale)),
        goldMat
      );
      sashRibbon.position.set(0.12 * scale, 1.0 * scale, 0.36 * scale);
      tree.add(sashRibbon);
    }

    // Spreading layered swaying canopy cluster
    const crownPivot = new THREE.Group();
    crownPivot.position.y = 2.55 * scale;
    const blobs = [
      { ox: 0, oy: 0.95, oz: 0, r: 1.55, c: 0 },
      { ox: -1.15, oy: 0.45, oz: 0.35, r: 1.15, c: 1 },
      { ox: 1.18, oy: 0.42, oz: -0.22, r: 1.18, c: 1 },
      { ox: -0.42, oy: 0.62, oz: -0.95, r: 1.08, c: 2 },
      { ox: 0.55, oy: 0.68, oz: 0.92, r: 1.05, c: 2 },
      { ox: 0.15, oy: 1.55, oz: 0.25, r: 0.95, c: 3 },
    ];
    for (let i = 0; i < blobs.length; i += 1) {
      const b = blobs[i];
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: canopyPalette[b.c],
          roughness: 0.86,
        })
      );
      const mesh = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(b.r * scale, 1)), mat);
      mesh.position.set(b.ox * scale, b.oy * scale, b.oz * scale);
      mesh.scale.set(1.15, 0.72, 1.05);
      mesh.castShadow = true;
      crownPivot.add(mesh);
    }
    tree.add(crownPivot);
    swayNodes.push({ pivot: crownPivot, baseRotZ: 0, baseRotX: 0, phase, amp: 0.032, speed: 0.95 });

    group.add(tree);
  };

  // Hero flanking sacred Bodhi trees with golden saffron sashes + framing background giants
  buildSacredBodhiTree(-8.75, -3.35, 1.18, 0.2, true);
  buildSacredBodhiTree(8.85, -3.05, 1.15, 1.6, true);
  buildSacredBodhiTree(-5.15, -11.0, 1.28, 2.8, false);
  buildSacredBodhiTree(5.25, -11.0, 1.28, 4.1, false);
  buildSacredBodhiTree(-11.8, -9.2, 1.32, 0.9, false);
  buildSacredBodhiTree(11.8, -9.4, 1.32, 3.4, false);

  // Outer Khmer Sugar Palms
  const palmTrunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6c513a, roughness: 0.9 }));
  const palmFrondMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.78 }));
  const palmFruitMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b2f24, roughness: 0.72 }));
  buildSugarPalmTree(group, helpers, { x: -10.8, z: -5.6, scale: 1.12, leanZ: 0.08, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
  buildSugarPalmTree(group, helpers, { x: -12.6, z: -3.2, scale: 1.05, leanZ: 0.06, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
  buildSugarPalmTree(group, helpers, { x: 10.9, z: -5.4, scale: 1.15, leanZ: -0.07, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });
  buildSugarPalmTree(group, helpers, { x: 12.8, z: -3.1, scale: 1.02, leanZ: -0.05, trunkMat: palmTrunkMat, frondMat: palmFrondMat, fruitMat: palmFruitMat });

  // Falling golden Bodhi leaves drifting peacefully down
  buildFallingLeafField(group, helpers, {
    count: 26,
    colors: [0xfacc15, 0xf59e0b, 0xa3e635, 0x6dd45f],
    spanX: 15.0,
    spanZ: 9.0,
    topY: 5.4,
    fallHeight: 5.1,
  });

  // ---------------------------------------------------------------------------
  // 5. VIBRANT FLOWER GARDEN (សួនផ្កា) — Left Foreground/Midground
  // ---------------------------------------------------------------------------
  const fgX = -4.95;
  const fgZ = -2.45;
  const fgW = 2.8;
  const fgD = 2.1;

  const buildRaisedBed = (
    parent: THREE.Group,
    cx: number,
    cz: number,
    w: number,
    d: number,
    borderMat: THREE.Material
  ) => {
    const soil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 0.16, 0.18, d - 0.16)), soilMat);
    soil.position.set(cx, 0.09, cz);
    soil.receiveShadow = true;
    const fWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.24, 0.14)), borderMat);
    fWall.position.set(cx, 0.12, cz + d / 2);
    const bWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.24, 0.14)), borderMat);
    bWall.position.set(cx, 0.12, cz - d / 2);
    const lWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.24, d + 0.12)), borderMat);
    lWall.position.set(cx - w / 2, 0.12, cz);
    const rWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.24, d + 0.12)), borderMat);
    rWall.position.set(cx + w / 2, 0.12, cz);
    parent.add(soil, fWall, bWall, lWall, rWall);
  };

  const buildGardenSign = (x: number, z: number, textKm: string, accentHex: string) => {
    const signGroup = new THREE.Group();
    signGroup.position.set(x, 0, z);
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.038, 0.72, 6)), darkTeakMat);
    post.position.y = 0.36;
    const board = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.95, 0.32, 0.05)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 }))
    );
    board.position.y = 0.72;
    const tex = registerTex(createSignTexture(textKm, "#fef9c3", accentHex, accentHex, 384, 128));
    const face = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.9, 0.28)),
      trackMat(new THREE.MeshBasicMaterial({ map: tex }))
    );
    face.position.set(0, 0.72, 0.028);
    signGroup.add(post, board, face);
    group.add(signGroup);
  };

  const flowerGardenGroup = new THREE.Group();
  buildRaisedBed(flowerGardenGroup, fgX, fgZ, fgW, fgD, brickBorderMat);
  buildGardenSign(fgX + 0.85, fgZ + fgD / 2 + 0.26, "សួនផ្កា", "#be123c");

  // 72 instanced swaying blooms (marigolds, pink lotuses, jasmine whites, reds, saffron)
  const flowerCount = 72;
  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.018, 0.34, 5));
  const stemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 }));
  const bloomGeo = trackGeo(new THREE.DodecahedronGeometry(0.088, 0));
  const bloomMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.52 }));
  const stemsInst = new THREE.InstancedMesh(stemGeo, stemMat, flowerCount);
  const bloomsInst = new THREE.InstancedMesh(bloomGeo, bloomMat, flowerCount);
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  const bloomPalette = [0xf59e0b, 0xfacc15, 0xec4899, 0xf8fafc, 0xf43f5e, 0xfb923c];
  const flowerSeeds: Array<{ x: number; z: number; h: number; phase: number }> = [];

  for (let i = 0; i < flowerCount; i += 1) {
    const col = i % 12;
    const row = Math.floor(i / 12);
    const fx = fgX - fgW * 0.42 + (col / 11) * fgW * 0.84 + Math.sin(i * 5.7) * 0.05;
    const fz = fgZ - fgD * 0.38 + (row / 5) * fgD * 0.76 + Math.cos(i * 3.9) * 0.05;
    const h = 0.78 + (i % 4) * 0.14;
    const phase = i * 0.45;
    flowerSeeds.push({ x: fx, z: fz, h, phase });

    tmpColor.setHex(bloomPalette[(i + row) % bloomPalette.length]);
    bloomsInst.setColorAt(i, tmpColor);

    dummy.position.set(fx, 0.18 + 0.17 * h, fz);
    dummy.rotation.set(0, i * 0.8, 0);
    dummy.scale.set(1, h, 1);
    dummy.updateMatrix();
    stemsInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(fx, 0.18 + 0.34 * h, fz);
    dummy.scale.setScalar(0.85 + (i % 4) * 0.12);
    dummy.updateMatrix();
    bloomsInst.setMatrixAt(i, dummy.matrix);
  }
  stemsInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  bloomsInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  if (bloomsInst.instanceColor) bloomsInst.instanceColor.needsUpdate = true;
  stemsInst.computeBoundingSphere();
  bloomsInst.computeBoundingSphere();
  flowerGardenGroup.add(stemsInst, bloomsInst);
  group.add(flowerGardenGroup);

  // Small stone lotus garden lantern beside the flower bed
  const stoneLantern = new THREE.Group();
  stoneLantern.position.set(fgX - fgW / 2 - 0.38, 0, fgZ + 0.45);
  const slBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.18, 6)), stuccoCreamMat);
  slBase.position.y = 0.09;
  const slStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 0.42, 6)), stuccoWhiteMat);
  slStem.position.y = 0.38;
  const slLamp = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, 0.22, 0.22)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047 }))
  );
  slLamp.position.y = 0.68;
  const slCap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.26, 0.2, 6)), stuccoCreamMat);
  slCap.position.y = 0.88;
  stoneLantern.add(slBase, slStem, slLamp, slCap);
  group.add(stoneLantern);

  // Butterflies fluttering gracefully above the flower garden
  buildButterfly(group, helpers, { x: fgX - 0.55, y: 0.72, z: fgZ + 0.25, color: 0xfacc15, phase: 0.3 });
  buildButterfly(group, helpers, { x: fgX + 0.45, y: 0.86, z: fgZ - 0.18, color: 0xf472b6, phase: 2.0 });
  buildButterfly(group, helpers, { x: fgX + 0.12, y: 0.94, z: fgZ + 0.34, color: 0x38bdf8, phase: 3.9 });

  // ---------------------------------------------------------------------------
  // 6. LUSH MONASTIC VEGETABLE GARDEN (សួនបន្លែ) — Right Foreground/Midground
  // ---------------------------------------------------------------------------
  const vgX = 4.95;
  const vgZ = -2.45;
  const vgW = 2.8;
  const vgD = 2.1;

  const vegGardenGroup = new THREE.Group();
  buildRaisedBed(vegGardenGroup, vgX, vgZ, vgW, vgD, bambooMat);
  buildGardenSign(vgX - 0.85, vgZ + vgD / 2 + 0.26, "សួនបន្លែ", "#15803d");

  // Row 1: Lush leafy green cabbages / bok choy rosettes (InstancedMesh)
  const cabCount = 16;
  const cabGeo = trackGeo(new THREE.DodecahedronGeometry(0.16, 1));
  const cabMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.62 }));
  const cabInst = new THREE.InstancedMesh(cabGeo, cabMat, cabCount);
  const cabColors = [0x4ade80, 0x22c55e, 0x86efac];
  for (let i = 0; i < cabCount; i += 1) {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const cx = vgX - 1.05 + col * 0.3;
    const cz = vgZ + 0.56 - row * 0.38;
    dummy.position.set(cx, 0.24, cz);
    dummy.rotation.set(0, i * 0.7, 0);
    const sc = 0.85 + (i % 3) * 0.14;
    dummy.scale.set(sc, sc * 0.72, sc);
    dummy.updateMatrix();
    cabInst.setMatrixAt(i, dummy.matrix);
    tmpColor.setHex(cabColors[i % cabColors.length]);
    cabInst.setColorAt(i, tmpColor);
  }
  if (cabInst.instanceColor) cabInst.instanceColor.needsUpdate = true;
  cabInst.computeBoundingSphere();
  vegGardenGroup.add(cabInst);

  // Row 2: Swaying leafy carrot / morning glory herb fronds
  const herbGeo = trackGeo(new THREE.ConeGeometry(0.09, 0.34, 5));
  const herbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 }));
  for (let i = 0; i < 8; i += 1) {
    const pivot = new THREE.Group();
    pivot.position.set(vgX - 1.0 + i * 0.28, 0.18, vgZ - 0.15);
    const frond = new THREE.Mesh(herbGeo, herbMat);
    frond.position.y = 0.17;
    pivot.add(frond);
    vegGardenGroup.add(pivot);
    swayNodes.push({ pivot, baseRotZ: 0, baseRotX: 0, phase: i * 0.7, amp: 0.08, speed: 2.1 });
  }

  // Row 3: Bamboo A-frame tomato trellises with ripe red tomatoes
  const tomGeo = trackGeo(new THREE.SphereGeometry(0.055, 7, 6));
  const tomMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36 }));
  for (let t = 0; t < 3; t += 1) {
    const tx = vgX - 0.82 + t * 0.82;
    const tz = vgZ - 0.62;
    const p1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.025, 0.95, 5)), bambooMat);
    p1.position.set(tx - 0.18, 0.56, tz);
    p1.rotation.z = -0.2;
    const p2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.025, 0.95, 5)), bambooMat);
    p2.position.set(tx + 0.18, 0.56, tz);
    p2.rotation.z = 0.2;
    const vine = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.24, 0)), herbMat);
    vine.position.set(tx, 0.56, tz);
    vine.scale.set(1.1, 1.35, 0.7);
    vegGardenGroup.add(p1, p2, vine);
    for (let k = 0; k < 3; k += 1) {
      const tom = new THREE.Mesh(tomGeo, tomMat);
      tom.position.set(tx + (k - 1) * 0.11, 0.42 + (k % 2) * 0.22, tz + 0.16);
      vegGardenGroup.add(tom);
    }
  }
  group.add(vegGardenGroup);

  // Traditional Khmer Glazed Water Jar (ពាងទឹក) beside the vegetable garden
  const jarGroup = new THREE.Group();
  jarGroup.position.set(6.75, 0, -2.15);
  const jarPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.22, 0),
    new THREE.Vector2(0.32, 0.24),
    new THREE.Vector2(0.34, 0.46),
    new THREE.Vector2(0.25, 0.68),
    new THREE.Vector2(0.27, 0.74),
    new THREE.Vector2(0.21, 0.74),
  ];
  const jarMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(jarPts, 14)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x6b3a1f, roughness: 0.34, metalness: 0.18 }))
  );
  jarMesh.castShadow = true;
  const jarWater = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.22, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.32 }))
  );
  jarWater.rotation.x = -Math.PI / 2;
  jarWater.position.y = 0.69;
  jarGroup.add(jarMesh, jarWater);
  group.add(jarGroup);

  // ---------------------------------------------------------------------------
  // 7. LIVELY ARTICULATED MONKS, VILLAGERS & CHILDREN
  // ---------------------------------------------------------------------------
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcf9b72, roughness: 0.72 }));
  const hairDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85 }));
  const whiteBlouseMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.74 }));
  const navyBottomMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.82 }));

  const buildPagodaActor = (opts: {
    x: number;
    z: number;
    rotY: number;
    role: PagodaActorRole;
    phase: number;
    isMonk?: boolean;
    isFemale?: boolean;
    scale?: number;
    topHex?: number;
    bottomHex?: number;
    pathPts?: ReadonlyArray<{ x: number; z: number }>;
    walkSpeed?: number;
  }) => {
    const sc = opts.scale ?? 1;
    const root = new THREE.Group();
    root.position.set(opts.x, 0, opts.z);
    root.rotation.y = opts.rotY;
    root.scale.setScalar(sc);

    const topMat = opts.isMonk
      ? saffronMat
      : opts.topHex !== undefined
        ? trackMat(new THREE.MeshStandardMaterial({ color: opts.topHex, roughness: 0.76 }))
        : whiteBlouseMat;
    const botMat = opts.isMonk
      ? deepSaffronMat
      : opts.bottomHex !== undefined
        ? trackMat(new THREE.MeshStandardMaterial({ color: opts.bottomHex, roughness: 0.82 }))
        : navyBottomMat;

    const legGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.036, 0.34, 7));
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.075, 0.34, 0);
    const lLegMesh = new THREE.Mesh(legGeo, opts.isMonk ? deepSaffronMat : skinMat);
    lLegMesh.position.y = -0.17;
    leftLeg.add(lLegMesh);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.075, 0.34, 0);
    const rLegMesh = new THREE.Mesh(legGeo, opts.isMonk ? deepSaffronMat : skinMat);
    rLegMesh.position.y = -0.17;
    rightLeg.add(rLegMesh);

    const body = new THREE.Group();
    body.position.y = 0.32;

    if (opts.isMonk || opts.isFemale) {
      const robe = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.115, 0.175, 0.34, 10)),
        botMat
      );
      robe.position.y = 0.02;
      body.add(robe);
    } else {
      const pants = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.18, 8)),
        botMat
      );
      pants.position.y = 0.06;
      body.add(pants);
    }

    const torso = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.125, 0.115, 0.32, 9)),
      topMat
    );
    torso.position.y = 0.27;
    torso.castShadow = true;
    body.add(torso);

    // Traditional folded sash across monk's shoulder
    if (opts.isMonk) {
      const sash = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.29, 0.08, 0.23)),
        deepSaffronMat
      );
      sash.position.set(0, 0.32, 0.01);
      sash.rotation.z = -0.58;
      body.add(sash);
    }

    const armGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.03, 0.26, 6));
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.145, 0.37, 0);
    const lArmMesh = new THREE.Mesh(armGeo, opts.isMonk ? saffronMat : topMat);
    lArmMesh.position.y = -0.11;
    leftArm.add(lArmMesh);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.145, 0.37, 0);
    const rArmMesh = new THREE.Mesh(armGeo, opts.isMonk ? saffronMat : topMat);
    rArmMesh.position.y = -0.11;
    rightArm.add(rArmMesh);

    // Watering can prop for vegetable gardener
    if (opts.role === "water") {
      const canMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4, metalness: 0.25 })
      );
      const canBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.09, 0.16, 8)), canMat);
      canBody.position.set(0, -0.26, 0.08);
      const spout = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.025, 0.18, 6)), canMat);
      spout.position.set(0, -0.22, 0.22);
      spout.rotation.x = Math.PI * 0.35;
      rightArm.add(canBody, spout);
    }

    const head = new THREE.Group();
    head.position.y = 0.56;
    const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.125, 11, 9)), skinMat);
    skull.castShadow = true;
    head.add(skull);

    if (!opts.isMonk) {
      const hair = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.13, 11, 8, 0, Math.PI * 2, 0, Math.PI * 0.58)),
        hairDarkMat
      );
      hair.position.y = 0.018;
      head.add(hair);
      if (opts.isFemale) {
        const bun = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.056, 7, 7)), hairDarkMat);
        bun.position.set(0, -0.01, -0.115);
        head.add(bun);
      }
    }

    body.add(head, leftArm, rightArm);
    root.add(leftLeg, rightLeg, body);
    group.add(root);

    actors.push({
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

  // Group A: 4 Buddhist monks in saffron robes (praying near Vihear steps, strolling & welcoming)
  buildPagodaActor({ x: -1.15, z: -6.95, rotY: 0.18, role: "sampeah", phase: 0.0, isMonk: true, scale: 1.12 });
  buildPagodaActor({ x: 1.15, z: -6.95, rotY: -0.18, role: "sampeah", phase: 0.7, isMonk: true, scale: 1.12 });
  buildPagodaActor({
    x: -4.6,
    z: -6.2,
    rotY: Math.PI / 2,
    role: "walk",
    phase: 0.4,
    isMonk: true,
    scale: 1.1,
    pathPts: [
      { x: -5.4, z: -5.75 },
      { x: -2.35, z: -5.75 },
      { x: -2.35, z: -6.85 },
      { x: -5.4, z: -6.85 },
    ],
    walkSpeed: 0.075,
  });
  buildPagodaActor({ x: 6.15, z: -6.05, rotY: -0.65, role: "wave", phase: 1.4, isMonk: true, scale: 1.12 });

  // Group B: 6 respectful villagers & children lined up saluting the Cambodian Flag!
  buildPagodaActor({ x: -1.18, z: -2.95, rotY: Math.PI - 0.25, role: "salute", phase: 0.0, bottomHex: 0x1e3a8a });
  buildPagodaActor({ x: -0.6, z: -2.85, rotY: Math.PI - 0.12, role: "sampeah", phase: 0.3, isFemale: true, topHex: 0xfef3c7, bottomHex: 0x9d174d });
  buildPagodaActor({ x: 0.6, z: -2.85, rotY: Math.PI + 0.12, role: "sampeah", phase: 0.6, isFemale: true, topHex: 0xe0f2fe, bottomHex: 0x0f766e });
  buildPagodaActor({ x: 1.18, z: -2.95, rotY: Math.PI + 0.25, role: "salute", phase: 0.9, bottomHex: 0x334155 });
  buildPagodaActor({ x: -1.78, z: -3.55, rotY: Math.PI - 0.45, role: "salute", phase: 1.1, scale: 0.88, bottomHex: 0x1d4ed8 });
  buildPagodaActor({ x: 1.78, z: -3.55, rotY: Math.PI + 0.45, role: "sampeah", phase: 1.5, scale: 0.88, isFemale: true, topHex: 0xffffff, bottomHex: 0x7c2d12 });

  // Group C: Villagers strolling along courtyard walkways & chatting near Sala Chhan
  buildPagodaActor({
    x: -2.65,
    z: -1.9,
    rotY: 0,
    role: "walk",
    phase: 2.2,
    isFemale: true,
    topHex: 0xfef9c3,
    bottomHex: 0x7f1d1d,
    pathPts: [
      { x: -2.65, z: -1.65 },
      { x: -2.65, z: -4.25 },
      { x: -3.25, z: -4.25 },
      { x: -3.25, z: -1.65 },
    ],
    walkSpeed: 0.08,
  });
  buildPagodaActor({
    x: 2.65,
    z: -2.1,
    rotY: 0,
    role: "walk",
    phase: 3.7,
    topHex: 0xf8fafc,
    bottomHex: 0x1e293b,
    pathPts: [
      { x: 2.65, z: -4.25 },
      { x: 2.65, z: -1.65 },
      { x: 3.25, z: -1.65 },
      { x: 3.25, z: -4.25 },
    ],
    walkSpeed: 0.085,
  });
  buildPagodaActor({ x: 4.55, z: -5.9, rotY: -1.1, role: "chat", phase: 0.8, isFemale: true, topHex: 0xfce7f3, bottomHex: 0x831843 });
  buildPagodaActor({ x: 3.85, z: -6.15, rotY: 1.85, role: "chat", phase: 2.3, topHex: 0xf1f5f9, bottomHex: 0x0f172a });

  // Group D: Young helpers admiring flowers & watering the monastic vegetable garden
  buildPagodaActor({ x: -3.85, z: -3.55, rotY: -1.05, role: "admire", phase: 0.9, isFemale: true, scale: 0.92, topHex: 0xfef3c7, bottomHex: 0xbe123c });
  buildPagodaActor({ x: 3.9, z: -3.15, rotY: 1.15, role: "water", phase: 1.2, scale: 0.92, topHex: 0xf8fafc, bottomHex: 0x15803d });

  // Animated watering droplet arc over the vegetable garden
  const dropGeo = trackGeo(new THREE.SphereGeometry(0.026, 6, 5));
  for (let d = 0; d < 8; d += 1) {
    const dMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 })
    );
    const mesh = new THREE.Mesh(dropGeo, dMat);
    group.add(mesh);
    waterDrops.push({
      mesh,
      mat: dMat,
      origin: new THREE.Vector3(4.24, 0.56, -2.9),
      phase: d / 8,
      driftX: 0.28 + (d % 3) * 0.08,
      driftZ: 0.12 + ((d % 4) - 1.5) * 0.07,
    });
  }

  // ---------------------------------------------------------------------------
  // 8. SUNLIT GOLDEN POLLEN MOTES
  // ---------------------------------------------------------------------------
  const moteGeo = trackGeo(new THREE.SphereGeometry(0.032, 6, 5));
  const moteMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  for (let i = 0; i < 16; i += 1) {
    const m = new THREE.Mesh(moteGeo, moteMat);
    const mx = ((i * 3.29) % 14) - 7;
    const my = 0.95 + ((i * 1.51) % 3.3);
    const mz = -1.2 - ((i * 2.17) % 8.2);
    m.position.set(mx, my, mz);
    group.add(m);
    pollenMotes.push({
      mesh: m,
      baseX: mx,
      baseY: my,
      baseZ: mz,
      phase: i * 0.85,
      speed: 0.6 + (i % 4) * 0.16,
    });
  }

  // ---------------------------------------------------------------------------
  // ANIMATION LOOP (Zero per-frame allocations)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    // Wind ripples across Cambodian National Flag
    for (let i = 0; i < flagPosAttr.count; i += 1) {
      const lx = flagPosAttr.getX(i);
      const u = lx / flagW;
      const wave =
        Math.sin(timeSec * 4.1 - u * 5.4) * 0.13 * u +
        Math.sin(timeSec * 6.5 - u * 8.9) * 0.045 * u;
      flagPosAttr.setZ(i, flagBaseZ[i] + wave);
      flagPosAttr.setY(i, flagBaseY[i] + Math.sin(timeSec * 3.0 - u * 3.8) * 0.03 * u);
    }
    flagPosAttr.needsUpdate = true;

    // Wind ripples across 5-color Buddhist Flag
    for (let i = 0; i < bFlagPos.count; i += 1) {
      const lx = bFlagPos.getX(i);
      const u = lx / bFlagW;
      const wave = Math.sin(timeSec * 4.4 - u * 5.8 + 1.1) * 0.11 * u;
      bFlagPos.setZ(i, bFlagBaseZ[i] + wave);
    }
    bFlagPos.needsUpdate = true;

    // Swaying Bodhi trees, herb fronds & hanging pavilion lantern
    for (let i = 0; i < swayNodes.length; i += 1) {
      const sn = swayNodes[i];
      sn.pivot.rotation.z = sn.baseRotZ + Math.sin(timeSec * sn.speed + sn.phase) * sn.amp;
      sn.pivot.rotation.x = sn.baseRotX + Math.cos(timeSec * sn.speed * 0.78 + sn.phase) * (sn.amp * 0.6);
    }

    // Swaying instanced flowers in breeze
    for (let i = 0; i < flowerSeeds.length; i += 1) {
      const fs = flowerSeeds[i];
      const sway = Math.sin(timeSec * 2.0 + fs.phase) * 0.04;
      dummy.position.set(fs.x + sway * 0.5, 0.18 + 0.34 * fs.h, fs.z);
      dummy.rotation.set(sway * 0.5, i * 0.8, sway);
      dummy.scale.setScalar(0.85 + (i % 4) * 0.12);
      dummy.updateMatrix();
      bloomsInst.setMatrixAt(i, dummy.matrix);
    }
    bloomsInst.instanceMatrix.needsUpdate = true;

    // Rising incense smoke curls above the bronze urn
    for (let i = 0; i < smokePuffs.length; i += 1) {
      const sp = smokePuffs[i];
      const u = ((timeSec * sp.speed + sp.phase) % 1 + 1) % 1;
      sp.mesh.position.set(
        sp.baseX + Math.sin(timeSec * 1.4 + sp.phase * 6) * 0.12 + sp.driftX * u,
        sp.baseY + u * 2.25,
        sp.baseZ + Math.cos(timeSec * 1.1 + sp.phase * 5) * 0.08
      );
      sp.mesh.scale.setScalar(0.65 + u * 1.55);
      sp.mat.opacity = (1 - u) * 0.38;
    }

    // Articulated monks, villagers & children animations
    for (let i = 0; i < actors.length; i += 1) {
      const a = actors[i];
      const t = timeSec + a.phase;

      if (a.role === "sampeah") {
        // Respectful Khmer palms-pressed bow gesture
        const bow = Math.max(0, Math.sin(t * 1.65)) * 0.18;
        a.body.position.y = a.baseY + Math.sin(t * 1.8) * 0.01;
        a.body.rotation.x = bow;
        a.head.rotation.x = bow * 0.65;
        a.leftArm.rotation.x = -1.25;
        a.leftArm.rotation.z = 0.42;
        a.rightArm.rotation.x = -1.25;
        a.rightArm.rotation.z = -0.42;
      } else if (a.role === "salute") {
        a.body.position.y = a.baseY + Math.sin(t * 2.0) * 0.01;
        a.head.rotation.x = -0.14 + Math.sin(t * 1.4) * 0.03;
        a.rightArm.rotation.x = -1.95 + Math.sin(t * 1.8) * 0.04;
        a.rightArm.rotation.z = 0.24;
        a.leftArm.rotation.x = 0.04;
        a.leftArm.rotation.z = -0.05;
      } else if (a.role === "walk" && a.pathPts && a.pathPts.length >= 2) {
        const pts = a.pathPts;
        const speed = a.walkSpeed ?? 0.08;
        const cycle = ((timeSec * speed + a.phase * 0.15) % 1 + 1) % 1;
        const scaled = cycle * pts.length;
        const segIdx = Math.floor(scaled) % pts.length;
        const nextIdx = (segIdx + 1) % pts.length;
        const frac = scaled - Math.floor(scaled);
        const p0 = pts[segIdx];
        const p1 = pts[nextIdx];
        a.root.position.set(p0.x + (p1.x - p0.x) * frac, 0, p0.z + (p1.z - p0.z) * frac);
        a.root.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z);

        const stride = Math.sin(timeSec * 5.8 + a.phase * 3);
        a.leftLeg.rotation.x = stride * 0.45;
        a.rightLeg.rotation.x = -stride * 0.45;
        a.leftArm.rotation.x = -stride * 0.38;
        a.rightArm.rotation.x = stride * 0.38;
        a.body.position.y = a.baseY + Math.abs(stride) * 0.026;
      } else if (a.role === "wave") {
        const wave = Math.sin(t * 4.8);
        a.body.position.y = a.baseY + Math.sin(t * 2.1) * 0.014;
        a.rightArm.rotation.x = -2.3;
        a.rightArm.rotation.z = -0.32 + wave * 0.26;
        a.leftArm.rotation.x = -0.15;
        a.head.rotation.y = Math.sin(t * 1.4) * 0.16;
      } else if (a.role === "chat") {
        const nod = Math.sin(t * 3.6);
        a.body.position.y = a.baseY + Math.sin(t * 2.0) * 0.012;
        a.leftArm.rotation.x = -0.62 + nod * 0.2;
        a.rightArm.rotation.x = -0.5 - nod * 0.22;
        a.head.rotation.x = nod * 0.07;
        a.head.rotation.y = Math.sin(t * 1.5) * 0.15;
      } else if (a.role === "water") {
        a.body.position.y = a.baseY + Math.sin(t * 2.0) * 0.012;
        a.body.rotation.x = 0.18 + Math.sin(t * 1.8) * 0.04;
        a.rightArm.rotation.x = -0.78 + Math.sin(t * 2.3) * 0.1;
        a.leftArm.rotation.x = -0.34;
        a.head.rotation.x = 0.15;
      } else if (a.role === "admire") {
        a.body.position.y = a.baseY + Math.abs(Math.sin(t * 2.3)) * 0.022;
        a.rightArm.rotation.x = -0.85 + Math.sin(t * 2.8) * 0.22;
        a.leftArm.rotation.x = -0.62 - Math.sin(t * 2.8) * 0.18;
        a.head.rotation.y = Math.sin(t * 1.35) * 0.22;
      }
    }

    // Watering droplets arching into the vegetable bed
    for (let i = 0; i < waterDrops.length; i += 1) {
      const wd = waterDrops[i];
      const u = ((timeSec * 1.25 + wd.phase) % 1 + 1) % 1;
      wd.mesh.position.set(
        wd.origin.x + wd.driftX * u,
        wd.origin.y + 0.06 * u - 0.56 * u * u,
        wd.origin.z + wd.driftZ * u
      );
      wd.mat.opacity = (1 - u) * 0.78;
    }

    // Floating sunlit pollen motes
    for (let i = 0; i < pollenMotes.length; i += 1) {
      const pm = pollenMotes[i];
      pm.mesh.position.set(
        pm.baseX + Math.cos(timeSec * pm.speed * 0.65 + pm.phase) * 0.25,
        pm.baseY + Math.sin(timeSec * pm.speed + pm.phase) * 0.2,
        pm.baseZ
      );
    }
  };

  // Run initial frame pose so t=0 immediately displays waving flags, smoke & gestures
  update(1.2);

  const dispose = (): void => {
    // All geometries, materials & textures are tracked via trackGeo / trackMat / trackTex
  };

  return { update, dispose };
}
