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

export interface KhmerSchoolStageController {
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

interface StudentActor {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  role: "salute" | "walk" | "wave" | "chat" | "water" | "admire" | "teacher";
  phase: number;
  baseY: number;
  baseRotY: number;
  // Walk path parameters (when role === "walk")
  pathPts?: ReadonlyArray<{ x: number; z: number }>;
  walkSpeed?: number;
}

interface WaterDrop {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  origin: THREE.Vector3;
  phase: number;
  driftX: number;
  driftZ: number;
}

function createSchoolLawnTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5b923d";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 420; i += 1) {
      const h1 = Math.sin(i * 19.37 + 0.9) * 43758.5453;
      const h2 = Math.sin(i * 47.11 + 3.1) * 24634.6345;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 512;
      const rx = 12 + (i % 5) * 6;
      const ry = 6 + (i % 4) * 3;
      ctx.fillStyle = i % 3 === 0 ? "#72ab48" : i % 3 === 1 ? "#487a2f" : "#80b850";
      ctx.globalAlpha = 0.24;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, (i % 6) * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 240; i += 1) {
      const h1 = Math.sin(i * 71.3 + 1.7) * 19283.74;
      const h2 = Math.sin(i * 29.9 + 5.3) * 31874.21;
      const x = (h1 - Math.floor(h1)) * 512;
      const y = (h2 - Math.floor(h2)) * 512;
      ctx.fillStyle = "#b0dc6e";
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

function createCourtyardTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#dfd2bc";
    ctx.fillRect(0, 0, 256, 256);
    const tile = 64;
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 4; c += 1) {
        const checker = (r + c) % 2 === 0;
        ctx.fillStyle = checker ? "#e6d8c3" : "#d8c6ac";
        ctx.fillRect(c * tile + 2, r * tile + 2, tile - 4, tile - 4);
      }
    }
    ctx.strokeStyle = "#bda98d";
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

function createTerracottaRoofTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#b84422";
    ctx.fillRect(0, 0, 256, 256);
    const rows = 8;
    const cols = 12;
    const rw = 256 / cols;
    const rh = 256 / rows;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const shade = (r + c) % 3 === 0 ? "#c8522b" : (r + c) % 3 === 1 ? "#a6381a" : "#bd4923";
        ctx.fillStyle = shade;
        ctx.fillRect(c * rw + 1, r * rh + 1, rw - 2, rh - 2);
        ctx.fillStyle = "rgba(255, 220, 180, 0.14)";
        ctx.fillRect(c * rw + 2, r * rh + 2, rw * 0.35, rh - 4);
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
    // Classic Cambodian blue - red - blue horizontal bands (1:2:1)
    ctx.fillStyle = "#032ea1";
    ctx.fillRect(0, 0, 512, 80);
    ctx.fillRect(0, 240, 512, 80);
    ctx.fillStyle = "#e00025";
    ctx.fillRect(0, 80, 512, 160);

    // Crisp stylized Angkor Wat 3-tower white silhouette in center
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#1e1b2e";
    ctx.lineWidth = 2;

    // Stepped temple base
    ctx.fillRect(156, 204, 200, 18);
    ctx.fillRect(172, 190, 168, 14);
    ctx.fillRect(190, 174, 132, 16);

    // Gallery wall with columns
    ctx.fillRect(198, 154, 116, 20);
    ctx.fillStyle = "#e00025";
    for (let i = 0; i < 6; i += 1) {
      ctx.fillRect(208 + i * 17, 158, 7, 14);
    }
    ctx.fillStyle = "#ffffff";

    // Side towers (left & right)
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

/**
 * Full-screen animated Cambodian School Campus stage background featuring:
 * - Multiple classic cream-and-terracotta Cambodian school buildings (2-story main hall + left & right wings)
 * - Raised flagpole pedestal with smoothly wind-rippling Cambodian National Flag
 * - 17 lively articulated students & welcoming teacher (saluting, walking, waving, chatting, watering gardens)
 * - Grand spreading shade trees, flame-of-the-forest blossoms & swaying sugar palms
 * - Vibrant brick-bordered flower garden with fluttering butterflies
 * - Rich school vegetable garden with cabbages, carrots, tomato trellises & animated watering droplets
 * - Sunny morning sky, drifting clouds, soaring birds, sunbeams & falling blossoms
 */
export function buildKhmerSchoolStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerSchoolStageController {
  const { trackGeo, trackMat, reg } = helpers;
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    if (helpers.trackTex) return helpers.trackTex(t);
    return t;
  };

  const swayNodes: SwayNode[] = [];
  const students: StudentActor[] = [];
  const waterDrops: WaterDrop[] = [];
  const pollenMotes: Array<{
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    phase: number;
    speed: number;
  }> = [];

  // Shared pre-allocated scratch objects for zero GC inside update()
  const dummy = new THREE.Object3D();

  // ---------------------------------------------------------------------------
  // SHARED PBR MATERIALS & TEXTURES
  // ---------------------------------------------------------------------------
  const lawnTex = trackTex(createSchoolLawnTexture());
  const lawnMat = trackMat(
    new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 0.9, metalness: 0.02 })
  );
  const courtyardTex = trackTex(createCourtyardTileTexture());
  const courtyardMat = trackMat(
    new THREE.MeshStandardMaterial({ map: courtyardTex, roughness: 0.78, metalness: 0.04 })
  );
  const roofTex = trackTex(createTerracottaRoofTexture());
  const roofMat = trackMat(
    new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.72, metalness: 0.06 })
  );
  const schoolWallMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7e3ab, roughness: 0.85, metalness: 0.02 })
  );
  const trimCreamMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.74, metalness: 0.04 })
  );
  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc26e48, roughness: 0.82, metalness: 0.04 })
  );
  const shutterBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e4e79, roughness: 0.56, metalness: 0.12 })
  );
  const railBlueMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2563a6, roughness: 0.48, metalness: 0.25 })
  );
  const doorWoodMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c4623, roughness: 0.76, metalness: 0.04 })
  );
  const warmRoomMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff1c4,
      emissive: 0xffc86b,
      emissiveIntensity: 0.52,
      roughness: 0.4,
    })
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.76 })
  );
  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.24, metalness: 0.84 })
  );
  const brickBorderMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb85a3b, roughness: 0.84, metalness: 0.04 })
  );
  const soilTex = trackTex(createTilledSoilTexture());
  const soilMat = trackMat(
    new THREE.MeshStandardMaterial({ map: soilTex, roughness: 0.96, metalness: 0.01 })
  );
  const barkTex = trackTex(createBarkTexture());
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.94, metalness: 0.02 })
  );
  const palmTrunkMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b5138, roughness: 0.92 })
  );
  const palmFrondMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b8a2f, roughness: 0.72, side: THREE.DoubleSide })
  );
  const palmFruitMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2e211c, roughness: 0.65 })
  );
  const fenceIronMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.45, metalness: 0.35 })
  );
  const bambooMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb9935a, roughness: 0.8 })
  );

  // ---------------------------------------------------------------------------
  // 1. EXPANSIVE SCHOOLYARD GROUND, COURTYARD PLAZA & WALKWAYS
  // ---------------------------------------------------------------------------
  const lawnGround = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(64, 52)),
    lawnMat
  );
  lawnGround.rotation.x = -Math.PI / 2;
  lawnGround.position.set(0, -0.01, -6);
  lawnGround.receiveShadow = true;
  group.add(lawnGround);

  // Central tiled school assembly plaza (leaves foreground x:-2.8..2.8, z:-2..2.5 crisp & open)
  const mainPlaza = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.8, 0.025, 8.8)),
    courtyardMat
  );
  mainPlaza.position.set(0, 0.002, -3.5);
  mainPlaza.receiveShadow = true;
  group.add(mainPlaza);

  // Cross walkways connecting left/right school wings & garden borders
  const crossWalk = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(13.6, 0.022, 1.55)),
    courtyardMat
  );
  crossWalk.position.set(0, 0.001, -5.2);
  crossWalk.receiveShadow = true;
  group.add(crossWalk);

  // Decorative circular terracotta ring framing the flagpole assembly zone
  const ringOuter = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(1.42, 1.62, 36)),
    plinthMat
  );
  ringOuter.rotation.x = -Math.PI / 2;
  ringOuter.position.set(0, 0.018, -4.65);
  group.add(ringOuter);

  const ringInner = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.42, 36)),
    trimCreamMat
  );
  ringInner.rotation.x = -Math.PI / 2;
  ringInner.position.set(0, 0.016, -4.65);
  ringInner.receiveShadow = true;
  group.add(ringInner);

  // Low perimeter schoolyard fence running behind the garden flanks & side wings
  const buildFenceSegment = (x0: number, z0: number, x1: number, z1: number) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) return;
    const seg = new THREE.Group();
    seg.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
    seg.rotation.y = Math.atan2(dx, dz);

    const lowWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.18, 0.52, len)),
      trimCreamMat
    );
    lowWall.position.y = 0.26;
    lowWall.receiveShadow = true;
    seg.add(lowWall);

    const cap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, 0.08, len + 0.06)),
      plinthMat
    );
    cap.position.y = 0.54;
    seg.add(cap);

    const railTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.05, 0.05, len)),
      fenceIronMat
    );
    railTop.position.y = 1.02;
    seg.add(railTop);

    const railMid = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.04, 0.04, len)),
      fenceIronMat
    );
    railMid.position.y = 0.78;
    seg.add(railMid);

    const picketCount = Math.max(2, Math.floor(len / 0.28));
    const picketGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 5));
    const pickets = new THREE.InstancedMesh(picketGeo, fenceIronMat, picketCount);
    for (let i = 0; i < picketCount; i += 1) {
      const f = (i + 0.5) / picketCount - 0.5;
      dummy.position.set(0, 0.8, f * len);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      pickets.setMatrixAt(i, dummy.matrix);
    }
    pickets.computeBoundingSphere();
    seg.add(pickets);

    // Cream brick pillars at both ends
    const pillarGeo = trackGeo(new THREE.BoxGeometry(0.34, 1.24, 0.34));
    const capGeo = trackGeo(new THREE.BoxGeometry(0.42, 0.1, 0.42));
    for (const s of [-0.5, 0.5]) {
      const p = new THREE.Mesh(pillarGeo, trimCreamMat);
      p.position.set(0, 0.62, s * len);
      const pc = new THREE.Mesh(capGeo, plinthMat);
      pc.position.set(0, 1.28, s * len);
      seg.add(p, pc);
    }
    group.add(seg);
  };

  buildFenceSegment(-12.5, -10.8, -5.6, -10.8);
  buildFenceSegment(5.6, -10.8, 12.5, -10.8);
  buildFenceSegment(-12.5, -10.8, -12.5, -1.5);
  buildFenceSegment(12.5, -10.8, 12.5, -1.5);

  // ---------------------------------------------------------------------------
  // 2. SUN, DISTANT ROLLING HILLS, CLOUDS, BIRDS & SUNBEAMS
  // ---------------------------------------------------------------------------
  const sunHaloTex = trackTex(
    createSoftHaloTexture("rgba(255, 250, 215, 0.9)", "rgba(255, 224, 136, 0.34)")
  );
  const sunDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.45, 24)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfff5cc, fog: false }))
  );
  sunDisc.position.set(5.4, 6.2, -20.5);
  group.add(sunDisc);

  const sunHalo = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(7.0, 7.0)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: sunHaloTex,
        color: 0xffe49c,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      })
    )
  );
  sunHalo.position.set(5.4, 6.2, -20.2);
  group.add(sunHalo);

  buildMountainRange(group, helpers, {
    z: -18.5,
    nearColor: 0x3f8545,
    farColor: 0x76b0aa,
    canopyColor: 0x2f7438,
    withAnimatedMist: true,
  });

  buildFloatingCloud(group, helpers, { baseX: -6.5, y: 6.4, z: -16.5, scale: 1.5, span: 5.5, speed: 0.015, phase: 0.08 });
  buildFloatingCloud(group, helpers, { baseX: 2.8, y: 6.9, z: -17.2, scale: 1.4, span: 5.8, speed: 0.013, phase: 0.44 });
  buildFloatingCloud(group, helpers, { baseX: -1.8, y: 5.8, z: -15.6, scale: 1.1, span: 5.0, speed: 0.018, phase: 0.78 });

  buildSoaringBird(group, helpers, { radius: 7.4, y: 5.4, z: -11.5, speed: 0.24, phase: 0.2, color: 0x1e293b });
  buildSoaringBird(group, helpers, { radius: 8.1, y: 5.8, z: -12.4, speed: 0.2, phase: 1.8, color: 0x1e293b });
  buildSoaringBird(group, helpers, { radius: 6.6, y: 4.9, z: -10.8, speed: 0.26, phase: 3.4, color: 0x273549 });
  buildSoaringBird(group, helpers, { radius: 8.6, y: 6.1, z: -13.2, speed: 0.18, phase: 4.9, color: 0x273549 });

  buildMountainSunbeamShaft(group, helpers, { x: -1.8, y: 4.2, z: -11.6, width: 2.2, height: 8.5, rotZ: -0.24, opacity: 0.12, phase: 0.4 });
  buildMountainSunbeamShaft(group, helpers, { x: 2.4, y: 4.4, z: -12.0, width: 2.6, height: 8.8, rotZ: -0.22, opacity: 0.14, phase: 1.9 });

  // ---------------------------------------------------------------------------
  // 3. MULTIPLE CAMBODIAN SCHOOL BUILDINGS (សាលារៀនច្រើនខ្នង)
  // ---------------------------------------------------------------------------
  const buildKhmerSchoolBuilding = (opts: {
    x: number;
    z: number;
    rotY: number;
    bays: number;
    stories: 1 | 2;
    signText: string;
    roofTint?: number;
    scale?: number;
  }): void => {
    const s = opts.scale ?? 1.0;
    const root = new THREE.Group();
    root.position.set(opts.x, 0, opts.z);
    root.rotation.y = opts.rotY;
    root.scale.setScalar(s);

    const bayW = 1.48;
    const bodyW = opts.bays * bayW + 0.4;
    const bodyD = 2.65;
    const floorH = 1.78;
    const totalWallH = opts.stories * floorH;
    const verandaD = 0.92;
    const plinthH = 0.28;

    // Raised terracotta-brick base plinth
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bodyW + 0.3, plinthH, bodyD + verandaD + 0.3)),
      plinthMat
    );
    plinth.position.set(0, plinthH / 2, verandaD / 2);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    root.add(plinth);

    // Cream veranda floor slab
    const floorSlab = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bodyW + 0.22, 0.08, bodyD + verandaD + 0.22)),
      trimCreamMat
    );
    floorSlab.position.set(0, plinthH + 0.04, verandaD / 2);
    floorSlab.receiveShadow = true;
    root.add(floorSlab);

    // Entry steps leading from plaza up to center veranda
    for (let st = 0; st < 2; st += 1) {
      const step = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.75 + st * 0.26, 0.14, 0.34)),
        trimCreamMat
      );
      step.position.set(0, 0.21 - st * 0.14, bodyD / 2 + verandaD + 0.18 + st * 0.28);
      step.receiveShadow = true;
      root.add(step);
    }

    // Main school building stucco volume
    const wallMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bodyW, totalWallH, bodyD)),
      schoolWallMat
    );
    wallMesh.position.set(0, plinthH + 0.08 + totalWallH / 2, 0);
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    root.add(wallMesh);

    const colGeo = trackGeo(new THREE.BoxGeometry(0.18, totalWallH, 0.18));
    const colBaseGeo = trackGeo(new THREE.BoxGeometry(0.26, 0.16, 0.26));
    const colCount = opts.bays + 1;
    const frontColZ = bodyD / 2 + verandaD - 0.06;

    for (let c = 0; c < colCount; c += 1) {
      const cx = (c / opts.bays - 0.5) * (bodyW - 0.26);
      const col = new THREE.Mesh(colGeo, trimCreamMat);
      col.position.set(cx, plinthH + 0.08 + totalWallH / 2, frontColZ);
      col.castShadow = true;
      const base = new THREE.Mesh(colBaseGeo, plinthMat);
      base.position.set(cx, plinthH + 0.16, frontColZ);
      root.add(col, base);
    }

    // Build windows, shutters, doors, upper balcony & veranda railings per story
    for (let fl = 0; fl < opts.stories; fl += 1) {
      const fy = plinthH + 0.08 + fl * floorH;

      // Upper floor balcony slab & blue railing
      if (fl === 1) {
        const balcSlab = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(bodyW + 0.26, 0.14, verandaD + 0.24)),
          trimCreamMat
        );
        balcSlab.position.set(0, fy, bodyD / 2 + verandaD / 2);
        balcSlab.castShadow = true;
        balcSlab.receiveShadow = true;
        root.add(balcSlab);

        const topRail = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(bodyW - 0.12, 0.06, 0.08)),
          railBlueMat
        );
        topRail.position.set(0, fy + 0.62, frontColZ);
        root.add(topRail);

        const lowRail = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(bodyW - 0.12, 0.05, 0.06)),
          railBlueMat
        );
        lowRail.position.set(0, fy + 0.2, frontColZ);
        root.add(lowRail);

        const balGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 5));
        const balCount = opts.bays * 4;
        const bals = new THREE.InstancedMesh(balGeo, railBlueMat, balCount);
        for (let b = 0; b < balCount; b += 1) {
          const bf = (b + 0.5) / balCount - 0.5;
          dummy.position.set(bf * (bodyW - 0.45), fy + 0.4, frontColZ);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          bals.setMatrixAt(b, dummy.matrix);
        }
        bals.computeBoundingSphere();
        root.add(bals);
      }

      // Per-bay windows or central double classroom door
      for (let b = 0; b < opts.bays; b += 1) {
        const bx = (b + 0.5 - opts.bays / 2) * bayW;
        const isCenterDoor = fl === 0 && b === Math.floor(opts.bays / 2);
        if (isCenterDoor) {
          const doorFrame = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.96, 1.38, 0.08)),
            trimCreamMat
          );
          doorFrame.position.set(bx, fy + 0.69, bodyD / 2 + 0.02);
          const door = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.8, 1.28, 0.07)),
            doorWoodMat
          );
          door.position.set(bx, fy + 0.64, bodyD / 2 + 0.045);
          root.add(doorFrame, door);
        } else {
          const winFrame = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.86, 0.86, 0.08)),
            trimCreamMat
          );
          winFrame.position.set(bx, fy + 0.88, bodyD / 2 + 0.02);
          const pane = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.7, 0.72, 0.06)),
            warmRoomMat
          );
          pane.position.set(bx, fy + 0.88, bodyD / 2 + 0.045);
          const shutL = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.24, 0.74, 0.04)),
            shutterBlueMat
          );
          shutL.position.set(bx - 0.46, fy + 0.88, bodyD / 2 + 0.075);
          shutL.rotation.y = 0.25;
          const shutR = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.24, 0.74, 0.04)),
            shutterBlueMat
          );
          shutR.position.set(bx + 0.46, fy + 0.88, bodyD / 2 + 0.075);
          shutR.rotation.y = -0.25;
          root.add(winFrame, pane, shutL, shutR);
        }
      }
    }

    // Terracotta Khmer pitched gable roof with overhanging eaves & golden ridge finials
    const roofBaseY = plinthH + 0.08 + totalWallH;
    const roofSpanW = bodyW + 0.92;
    const roofSpanD = bodyD + verandaD + 0.92;
    const roofH = opts.stories === 2 ? 1.55 : 1.25;
    const activeRoofMat = opts.roofTint
      ? trackMat(
          new THREE.MeshStandardMaterial({
            map: roofTex,
            color: opts.roofTint,
            roughness: 0.72,
            metalness: 0.06,
          })
        )
      : roofMat;

    // Triangular prism extruded horizontally across X for authentic gabled pitched roof
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-roofSpanD / 2, 0);
    gableShape.lineTo(0, roofH);
    gableShape.lineTo(roofSpanD / 2, 0);
    gableShape.closePath();

    const roofGeo = trackGeo(
      new THREE.ExtrudeGeometry(gableShape, {
        depth: roofSpanW,
        bevelEnabled: false,
      })
    );
    roofGeo.rotateY(Math.PI / 2);
    roofGeo.translate(-roofSpanW / 2, roofBaseY, verandaD / 2);
    const roofMesh = new THREE.Mesh(roofGeo, activeRoofMat);
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    root.add(roofMesh);

    // Cream horizontal eave fascia beam
    const fascia = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(roofSpanW + 0.08, 0.16, 0.14)),
      trimCreamMat
    );
    fascia.position.set(0, roofBaseY + 0.02, verandaD / 2 + roofSpanD / 2 - 0.02);
    root.add(fascia);

    // Golden ridge beam & iconic Cambodian upturned end finials
    const ridgeBeam = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(roofSpanW + 0.14, 0.12, 0.14)),
      goldMat
    );
    ridgeBeam.position.set(0, roofBaseY + roofH + 0.02, verandaD / 2);
    root.add(ridgeBeam);

    const finialGeo = trackGeo(new THREE.ConeGeometry(0.11, 0.56, 6));
    for (const sx of [-1, 1]) {
      const fin = new THREE.Mesh(finialGeo, goldMat);
      fin.position.set(sx * (roofSpanW / 2 + 0.04), roofBaseY + roofH + 0.2, verandaD / 2);
      fin.rotation.z = -sx * 0.32;
      root.add(fin);
    }

    // Center school signboard mounted cleanly above the front eave
    const signW = opts.stories === 2 ? 3.1 : 1.7;
    const signH = opts.stories === 2 ? 0.62 : 0.44;
    const signTex = trackTex(
      createSignTexture(
        opts.signText,
        "#0c4a6e",
        "#fbbf24",
        "#fef9c3",
        512,
        opts.stories === 2 ? 112 : 128
      )
    );
    const signBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(signW, signH, 0.08)),
      [
        goldMat,
        goldMat,
        goldMat,
        goldMat,
        trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 })),
        trimCreamMat,
      ]
    );
    signBoard.position.set(
      0,
      roofBaseY + (opts.stories === 2 ? 0.38 : 0.28),
      verandaD / 2 + roofSpanD / 2 - 0.14
    );
    root.add(signBoard);

    group.add(root);
  };

  // Hero 2-story Main School Building behind the flagpole
  buildKhmerSchoolBuilding({
    x: 0,
    z: -9.75,
    rotY: 0,
    bays: 5,
    stories: 2,
    signText: "សាលាបឋមសិក្សា",
    scale: 1.0,
  });

  // Left Wing School Building ("អគារ ក")
  buildKhmerSchoolBuilding({
    x: -7.1,
    z: -6.75,
    rotY: 0.46,
    bays: 3,
    stories: 1,
    signText: "អគារ ក",
    roofTint: 0xf4ece4,
    scale: 0.94,
  });

  // Right Wing School Building ("អគារ ខ")
  buildKhmerSchoolBuilding({
    x: 7.1,
    z: -6.75,
    rotY: -0.46,
    bays: 3,
    stories: 1,
    signText: "អគារ ខ",
    roofTint: 0xffe4d4,
    scale: 0.94,
  });

  // Small covered wooden bicycle shed tucked beside the right wing
  const bikeShed = new THREE.Group();
  bikeShed.position.set(9.4, 0, -4.35);
  bikeShed.rotation.y = -0.5;
  const shedRoof = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.1, 0.1, 1.35)),
    roofMat
  );
  shedRoof.position.y = 1.48;
  shedRoof.rotation.x = 0.16;
  shedRoof.castShadow = true;
  bikeShed.add(shedRoof);
  const shedPostGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 1.48, 6));
  for (const sx of [-0.88, 0.88]) {
    for (const sz of [-0.5, 0.5]) {
      const p = new THREE.Mesh(shedPostGeo, doorWoodMat);
      p.position.set(sx, 0.74, sz);
      bikeShed.add(p);
    }
  }
  const wheelGeo = trackGeo(new THREE.TorusGeometry(0.22, 0.025, 6, 12));
  const tireMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }));
  const bikeColors = [0xef4444, 0x0ea5e9, 0x10b981];
  for (let b = 0; b < 3; b += 1) {
    const frameMat = trackMat(new THREE.MeshStandardMaterial({ color: bikeColors[b], roughness: 0.4, metalness: 0.45 }));
    const bx = (b - 1) * 0.52;
    const wF = new THREE.Mesh(wheelGeo, tireMat);
    wF.position.set(bx, 0.24, 0.24);
    wF.rotation.y = Math.PI / 2;
    const wR = new THREE.Mesh(wheelGeo, tireMat);
    wR.position.set(bx, 0.24, -0.24);
    wR.rotation.y = Math.PI / 2;
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.03, 0.03, 0.52)), frameMat);
    bar.position.set(bx, 0.44, 0);
    const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 5)), frameMat);
    stem.position.set(bx, 0.56, 0.22);
    bikeShed.add(wF, wR, bar, stem);
  }
  group.add(bikeShed);

  // Wooden courtyard benches flanking the plaza for students
  const buildBench = (x: number, z: number, rotY: number) => {
    const b = new THREE.Group();
    b.position.set(x, 0, z);
    b.rotation.y = rotY;
    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.06, 0.34)), doorWoodMat);
    seat.position.y = 0.38;
    seat.castShadow = true;
    const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.22, 0.05)), doorWoodMat);
    back.position.set(0, 0.62, -0.14);
    back.rotation.x = -0.12;
    const legGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.38, 0.28));
    const l1 = new THREE.Mesh(legGeo, trimCreamMat);
    l1.position.set(-0.44, 0.19, 0);
    const l2 = new THREE.Mesh(legGeo, trimCreamMat);
    l2.position.set(0.44, 0.19, 0);
    b.add(seat, back, l1, l2);
    group.add(b);
  };
  buildBench(-2.95, -5.0, 0.55);
  buildBench(2.95, -5.0, -0.55);

  // ---------------------------------------------------------------------------
  // 4. FLAGPOLE & WIND-RIPPLING CAMBODIAN FLAG (កន្លែងគោរពទង់ជាតិ)
  // ---------------------------------------------------------------------------
  const flagStation = new THREE.Group();
  flagStation.position.set(0, 0, -4.65);

  // Stepped octagonal pedestal grounded solidly on the courtyard circle
  const step1 = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.95, 1.05, 0.2, 8)),
    plinthMat
  );
  step1.position.y = 0.1;
  step1.castShadow = true;
  step1.receiveShadow = true;
  const step2 = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.68, 0.76, 0.2, 8)),
    trimCreamMat
  );
  step2.position.y = 0.3;
  step2.castShadow = true;
  const step3 = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.36, 0.44, 0.28, 8)),
    plinthMat
  );
  step3.position.y = 0.54;
  step3.castShadow = true;
  flagStation.add(step1, step2, step3);

  // Corner potted marigold planters guarding the flagpole pedestal
  const potGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.13, 0.24, 8));
  const potMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 }));
  const shrubGeo = trackGeo(new THREE.SphereGeometry(0.18, 9, 8));
  const shrubMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2e8536, roughness: 0.72 }));
  const marigoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55 }));
  const flowerDotGeo = trackGeo(new THREE.SphereGeometry(0.055, 6, 6));
  for (let p = 0; p < 4; p += 1) {
    const ang = (p / 4) * Math.PI * 2 + Math.PI / 4;
    const px = Math.cos(ang) * 0.92;
    const pz = Math.sin(ang) * 0.92;
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.set(px, 0.12, pz);
    const shrub = new THREE.Mesh(shrubGeo, shrubMat);
    shrub.position.set(px, 0.34, pz);
    const f1 = new THREE.Mesh(flowerDotGeo, marigoldMat);
    f1.position.set(px + 0.08, 0.44, pz + 0.04);
    const f2 = new THREE.Mesh(flowerDotGeo, marigoldMat);
    f2.position.set(px - 0.07, 0.42, pz - 0.06);
    flagStation.add(pot, shrub, f1, f2);
  }

  // Tall steel flagpole + golden finial ball
  const poleH = 4.65;
  const pole = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.036, 0.065, poleH, 10)),
    steelMat
  );
  pole.position.y = 0.64 + poleH / 2;
  pole.castShadow = true;
  const finialBall = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.12, 12, 10)),
    goldMat
  );
  finialBall.position.y = 0.64 + poleH + 0.08;
  flagStation.add(pole, finialBall);

  // Wind-rippling Cambodian National Flag mesh (vertices animated smoothly in update())
  const flagW = 1.56;
  const flagH = 0.98;
  const flagGeo = trackGeo(new THREE.PlaneGeometry(flagW, flagH, 16, 9));
  flagGeo.translate(flagW / 2, 0, 0); // pivot at left edge attached to pole
  const flagPosAttr = flagGeo.attributes.position as THREE.BufferAttribute;
  const flagBaseZ = new Float32Array(flagPosAttr.count);
  const flagBaseY = new Float32Array(flagPosAttr.count);
  for (let i = 0; i < flagPosAttr.count; i += 1) {
    flagBaseZ[i] = flagPosAttr.getZ(i);
    flagBaseY[i] = flagPosAttr.getY(i);
  }
  const flagTex = trackTex(createCambodianFlagTexture());
  const flagMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: flagTex,
      roughness: 0.6,
      metalness: 0.04,
      side: THREE.DoubleSide,
    })
  );
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0.04, 0.64 + poleH - flagH / 2 - 0.14, 0);
  flagMesh.rotation.y = 0.25;
  flagMesh.castShadow = true;
  flagStation.add(flagMesh);

  group.add(flagStation);

  // ---------------------------------------------------------------------------
  // 5. GRAND SPREADING SHADE TREES, FLAME TREES & SUGAR PALMS (ដើមឈើធំៗ)
  // ---------------------------------------------------------------------------
  const buildBigSchoolTree = (
    x: number,
    z: number,
    scale: number,
    phase: number,
    hasFlameBlossoms = false
  ): void => {
    const root = new THREE.Group();
    root.position.set(x, 0, z);

    // Flared buttress roots grounded flush at y = 0
    const rootGeo = trackGeo(new THREE.ConeGeometry(0.24 * scale, 0.68 * scale, 7));
    for (let r = 0; r < 5; r += 1) {
      const a = (r / 5) * Math.PI * 2 + phase * 0.2;
      const b = new THREE.Mesh(rootGeo, barkMat);
      b.position.set(Math.cos(a) * 0.24 * scale, 0.22 * scale, Math.sin(a) * 0.24 * scale);
      b.rotation.z = -Math.cos(a) * 0.56;
      b.rotation.x = Math.sin(a) * 0.56;
      root.add(b);
    }

    const trunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.2 * scale, 0.34 * scale, 2.2 * scale, 10)),
      barkMat
    );
    trunk.position.y = 1.08 * scale;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    root.add(trunk);

    const limbGeo = trackGeo(new THREE.CylinderGeometry(0.065 * scale, 0.12 * scale, 1.35 * scale, 7));
    for (let l = 0; l < 4; l += 1) {
      const a = (l / 4) * Math.PI * 2 + 0.4;
      const limb = new THREE.Mesh(limbGeo, barkMat);
      limb.position.set(Math.cos(a) * 0.48 * scale, 2.02 * scale, Math.sin(a) * 0.44 * scale);
      limb.rotation.z = -Math.cos(a) * 0.72;
      limb.rotation.x = Math.sin(a) * 0.72;
      root.add(limb);
    }

    const crownPivot = new THREE.Group();
    crownPivot.position.set(0, 2.38 * scale, 0);
    root.add(crownPivot);

    const deepMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e6e2b, roughness: 0.78 }));
    const midMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x319938, roughness: 0.7 }));
    const sunMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5cc447, roughness: 0.62 }));
    const flameMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.58 }));
    const puffGeo = trackGeo(new THREE.SphereGeometry(0.84 * scale, 12, 10));
    const mats = hasFlameBlossoms ? [deepMat, midMat, flameMat] : [deepMat, midMat, sunMat];

    const puffs = [
      [0, 0.58, 0, 1.5, 0.84, 1.36, 1],
      [-0.92, 0.24, 0.2, 1.15, 0.72, 1.02, 0],
      [0.95, 0.25, -0.15, 1.18, 0.72, 1.04, 1],
      [-0.45, 0.88, -0.2, 1.1, 0.66, 0.98, 2],
      [0.52, 0.84, 0.25, 1.06, 0.66, 0.96, 2],
      [0.04, 0.14, 0.7, 0.96, 0.6, 0.9, 1],
      [-0.14, 0.16, -0.68, 1.0, 0.62, 0.92, 0],
    ] as const;

    puffs.forEach(([px, py, pz, sx, sy, sz, mIdx], idx) => {
      const pPivot = new THREE.Group();
      pPivot.position.set(px * scale, py * scale, pz * scale);
      const m = new THREE.Mesh(puffGeo, mats[mIdx]);
      m.scale.set(sx, sy, sz);
      m.castShadow = true;
      m.receiveShadow = true;
      pPivot.add(m);
      crownPivot.add(pPivot);
      swayNodes.push({
        pivot: pPivot,
        baseRotZ: 0,
        baseRotX: 0,
        phase: phase + idx * 0.7,
        amp: 0.032,
        speed: 1.3,
      });
    });

    swayNodes.push({
      pivot: crownPivot,
      baseRotZ: 0,
      baseRotX: 0,
      phase,
      amp: 0.048,
      speed: 0.92,
    });

    group.add(root);
  };

  buildBigSchoolTree(-8.4, -3.55, 1.14, 0.3, true); // Flamboyant Royal Poinciana tree!
  buildBigSchoolTree(8.6, -2.95, 1.12, 1.8, false);
  buildBigSchoolTree(-5.1, -9.8, 1.18, 2.7, false);
  buildBigSchoolTree(5.2, -9.9, 1.16, 4.1, true);
  buildBigSchoolTree(-11.4, -9.2, 1.32, 0.8, false);
  buildBigSchoolTree(11.4, -9.4, 1.3, 3.2, false);

  // Iconic swaying Cambodian sugar palms rising behind the school skyline
  for (const [px, pz, sc, lean] of [
    [-9.6, -11.4, 1.24, 0.05],
    [-3.4, -12.6, 1.16, -0.04],
    [3.6, -12.5, 1.18, 0.04],
    [9.8, -11.2, 1.22, -0.05],
    [-6.6, -12.8, 1.12, 0.03],
    [6.8, -12.9, 1.14, -0.04],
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

  // Drifting leaves & orange poinciana petals across the schoolyard
  buildFallingLeafField(group, helpers, {
    count: 22,
    colors: [0x6dd45f, 0xa3e635, 0xfb923c, 0xfacc15],
    spanX: 14.5,
    spanZ: 8.5,
    topY: 5.2,
    fallHeight: 4.9,
  });

  // ---------------------------------------------------------------------------
  // 6. VIBRANT FLOWER GARDEN (សួនផ្កា) — Left Foreground/Midground
  // ---------------------------------------------------------------------------
  const flowerGardenGroup = new THREE.Group();
  const fgX = -4.95;
  const fgZ = -2.45;
  const fgW = 2.8;
  const fgD = 2.1;

  // Raised brick garden bed border
  const buildRaisedBed = (
    parent: THREE.Group,
    cx: number,
    cz: number,
    w: number,
    d: number,
    borderMat: THREE.Material
  ) => {
    const soilBed = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, 0.14, d)),
      soilMat
    );
    soilBed.position.set(cx, 0.07, cz);
    soilBed.receiveShadow = true;
    parent.add(soilBed);

    const rimThick = 0.14;
    const rimH = 0.22;
    for (const sz of [-1, 1]) {
      const r = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + rimThick * 2, rimH, rimThick)), borderMat);
      r.position.set(cx, rimH / 2, cz + sz * (d / 2 + rimThick / 2));
      r.castShadow = true;
      parent.add(r);
    }
    for (const sx of [-1, 1]) {
      const r = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rimThick, rimH, d)), borderMat);
      r.position.set(cx + sx * (w / 2 + rimThick / 2), rimH / 2, cz);
      r.castShadow = true;
      parent.add(r);
    }
  };

  buildRaisedBed(flowerGardenGroup, fgX, fgZ, fgW, fgD, brickBorderMat);

  // Small wooden Khmer sign: "សួនផ្កា"
  const buildGardenSign = (x: number, z: number, label: string, bgHex: string) => {
    const sGroup = new THREE.Group();
    sGroup.position.set(x, 0, z);
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.035, 0.72, 6)), doorWoodMat);
    post.position.y = 0.36;
    const sTex = trackTex(createSignTexture(label, bgHex, "#fde68a", "#ffffff", 256, 96));
    const board = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.84, 0.34, 0.05)),
      [
        doorWoodMat,
        doorWoodMat,
        doorWoodMat,
        doorWoodMat,
        trackMat(new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.5 })),
        doorWoodMat,
      ]
    );
    board.position.set(0, 0.68, 0.02);
    sGroup.add(post, board);
    group.add(sGroup);
  };
  buildGardenSign(fgX + 0.85, fgZ + fgD / 2 + 0.28, "សួនផ្កា", "#be185d");

  // Instanced flower stems & vivid multicolor blooms (marigolds, hibiscus, roses, daisies, lavender)
  const flowerCount = 68;
  const stemGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.02, 0.32, 5));
  stemGeo.translate(0, 0.16, 0);
  const stemMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f8536, roughness: 0.74 }));
  const bloomGeo = trackGeo(new THREE.DodecahedronGeometry(0.095, 0));
  const bloomMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.48 }));
  const stemsInst = new THREE.InstancedMesh(stemGeo, stemMat, flowerCount);
  const bloomsInst = new THREE.InstancedMesh(bloomGeo, bloomMat, flowerCount);

  const flowerPalette = [
    new THREE.Color(0xf43f5e),
    new THREE.Color(0xfacc15),
    new THREE.Color(0xec4899),
    new THREE.Color(0xf97316),
    new THREE.Color(0xa855f7),
    new THREE.Color(0xfef9c3),
  ];
  const flowerSeeds: Array<{ x: number; z: number; h: number; phase: number }> = [];
  for (let i = 0; i < flowerCount; i += 1) {
    const col = i % 10;
    const row = Math.floor(i / 10);
    const fx = fgX - fgW * 0.42 + (col / 9) * (fgW * 0.84) + Math.sin(i * 11.3) * 0.07;
    const fz = fgZ - fgD * 0.4 + (row / 6) * (fgD * 0.8) + Math.cos(i * 17.9) * 0.07;
    const h = 0.75 + ((i * 37) % 10) * 0.075;
    flowerSeeds.push({ x: fx, z: fz, h, phase: i * 0.55 });
    bloomsInst.setColorAt(i, flowerPalette[i % flowerPalette.length]);
    dummy.position.set(fx, 0.12, fz);
    dummy.rotation.set(0, i * 0.8, 0);
    dummy.scale.set(1, h, 1);
    dummy.updateMatrix();
    stemsInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(fx, 0.12 + 0.34 * h, fz);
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

  // Butterflies fluttering gracefully over the vibrant flower garden
  buildButterfly(group, helpers, { x: fgX - 0.55, y: 0.72, z: fgZ + 0.25, color: 0xfacc15, phase: 0.2 });
  buildButterfly(group, helpers, { x: fgX + 0.45, y: 0.86, z: fgZ - 0.18, color: 0xf472b6, phase: 2.1 });
  buildButterfly(group, helpers, { x: fgX + 0.1, y: 0.95, z: fgZ + 0.35, color: 0x38bdf8, phase: 4.0 });

  // ---------------------------------------------------------------------------
  // 7. LUSH SCHOOL VEGETABLE GARDEN (សួនបន្លែ) — Right Foreground/Midground
  // ---------------------------------------------------------------------------
  const vegGardenGroup = new THREE.Group();
  const vgX = 4.95;
  const vgZ = -2.45;
  const vgW = 2.8;
  const vgD = 2.1;

  buildRaisedBed(vegGardenGroup, vgX, vgZ, vgW, vgD, bambooMat);
  buildGardenSign(vgX - 0.85, vgZ + vgD / 2 + 0.28, "សួនបន្លែ", "#15803d");

  // Row 1: Lush leafy green cabbages / bok choy rosettes (InstancedMesh)
  const cabCount = 16;
  const cabGeo = trackGeo(new THREE.DodecahedronGeometry(0.16, 1));
  const cabMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.62 }));
  const cabInst = new THREE.InstancedMesh(cabGeo, cabMat, cabCount);
  const cabColors = [0x4ade80, 0x22c55e, 0x86efac];
  for (let i = 0; i < cabCount; i += 1) {
    const col = i % 8;
    const row = Math.floor(i / 8);
    dummy.position.set(
      vgX - 1.05 + col * 0.3,
      0.2,
      vgZ + 0.46 + row * 0.34
    );
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.scale.set(1.0 + (i % 3) * 0.1, 0.72, 1.0);
    dummy.updateMatrix();
    cabInst.setMatrixAt(i, dummy.matrix);
    cabInst.setColorAt(i, new THREE.Color(cabColors[i % cabColors.length]));
  }
  if (cabInst.instanceColor) cabInst.instanceColor.needsUpdate = true;
  cabInst.computeBoundingSphere();
  vegGardenGroup.add(cabInst);

  // Row 2: Bright orange carrot crowns with feathery green tops
  const carrotTopGeo = trackGeo(new THREE.ConeGeometry(0.08, 0.26, 5));
  const carrotTopMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 }));
  const carrotRootGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.042, 0.09, 7));
  const carrotMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 }));
  for (let i = 0; i < 8; i += 1) {
    const cx = vgX - 1.02 + i * 0.29;
    const cz = vgZ - 0.02;
    const rootTop = new THREE.Mesh(carrotRootGeo, carrotMat);
    rootTop.position.set(cx, 0.16, cz);
    const frondPivot = new THREE.Group();
    frondPivot.position.set(cx, 0.18, cz);
    const frond = new THREE.Mesh(carrotTopGeo, carrotTopMat);
    frond.position.y = 0.13;
    frondPivot.add(frond);
    vegGardenGroup.add(rootTop, frondPivot);
    swayNodes.push({
      pivot: frondPivot,
      baseRotZ: 0,
      baseRotX: 0,
      phase: i * 0.85,
      amp: 0.06,
      speed: 1.9,
    });
  }

  // Row 3: Tall bamboo A-frame tomato / gourd trellises with vines & bright red tomatoes
  const trellisPoleGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.028, 1.15, 6));
  const vineLeafGeo = trackGeo(new THREE.SphereGeometry(0.14, 7, 6));
  const vineMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.68 }));
  const tomatoGeo = trackGeo(new THREE.SphereGeometry(0.052, 7, 6));
  const tomatoMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.34 }));
  for (let t = 0; t < 4; t += 1) {
    const tx = vgX - 0.92 + t * 0.62;
    const tz = vgZ - 0.58;
    const pA = new THREE.Mesh(trellisPoleGeo, bambooMat);
    pA.position.set(tx - 0.08, 0.64, tz);
    pA.rotation.z = -0.14;
    const pB = new THREE.Mesh(trellisPoleGeo, bambooMat);
    pB.position.set(tx + 0.08, 0.64, tz);
    pB.rotation.z = 0.14;
    vegGardenGroup.add(pA, pB);

    for (let v = 0; v < 3; v += 1) {
      const leaf = new THREE.Mesh(vineLeafGeo, vineMat);
      leaf.position.set(tx + (v % 2 === 0 ? -0.06 : 0.06), 0.38 + v * 0.28, tz + 0.04);
      leaf.scale.set(1.25, 0.78, 0.95);
      const tom = new THREE.Mesh(tomatoGeo, tomatoMat);
      tom.position.set(tx + (v % 2 === 0 ? 0.08 : -0.08), 0.34 + v * 0.26, tz + 0.12);
      vegGardenGroup.add(leaf, tom);
    }
  }
  const topRail = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 2.35, 6)), bambooMat);
  topRail.rotation.z = Math.PI / 2;
  topRail.position.set(vgX, 1.12, vgZ - 0.58);
  vegGardenGroup.add(topRail);

  // Small blue water drum & watering droplets near vegetable garden
  const barrelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.2 }));
  const barrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.22, 0.56, 12)), barrelMat);
  barrel.position.set(vgX + vgW / 2 + 0.42, 0.28, vgZ + 0.3);
  barrel.castShadow = true;
  vegGardenGroup.add(barrel);

  group.add(vegGardenGroup);

  // ---------------------------------------------------------------------------
  // 8. MANY LIVELY ANIMATED STUDENTS & TEACHER (សិស្សជាច្រើន កាយរិកា រស់រវើក)
  // ---------------------------------------------------------------------------
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc9966e, roughness: 0.7 }));
  const whiteShirtMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 }));
  const navyUniformMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.82 }));
  const hairDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e1612, roughness: 0.88 }));
  const shoeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 }));

  const buildStudent = (opts: {
    x: number;
    z: number;
    rotY: number;
    role: StudentActor["role"];
    phase: number;
    isGirl?: boolean;
    backpackHex?: number;
    scale?: number;
    pathPts?: ReadonlyArray<{ x: number; z: number }>;
    walkSpeed?: number;
    shirtMatOverride?: THREE.Material;
    bottomMatOverride?: THREE.Material;
  }): THREE.Group => {
    const s = opts.scale ?? 0.94;
    const root = new THREE.Group();
    root.position.set(opts.x, 0, opts.z);
    root.rotation.y = opts.rotY;
    root.scale.setScalar(s);

    const legGeo = trackGeo(new THREE.CylinderGeometry(0.044, 0.04, 0.28, 7));
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.068, 0.3, 0);
    const lLegMesh = new THREE.Mesh(legGeo, skinMat);
    lLegMesh.position.y = -0.14;
    const lShoe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.055, 0.13)), shoeMat);
    lShoe.position.set(0, -0.27, 0.025);
    leftLeg.add(lLegMesh, lShoe);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.068, 0.3, 0);
    const rLegMesh = new THREE.Mesh(legGeo, skinMat);
    rLegMesh.position.y = -0.14;
    const rShoe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.055, 0.13)), shoeMat);
    rShoe.position.set(0, -0.27, 0.025);
    rightLeg.add(rLegMesh, rShoe);

    const body = new THREE.Group();
    body.position.y = 0.3;

    const bottomMat = opts.bottomMatOverride ?? navyUniformMat;
    if (opts.isGirl) {
      const skirt = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.115, 0.165, 0.22, 10)),
        bottomMat
      );
      skirt.position.y = 0.04;
      body.add(skirt);
    } else {
      const shorts = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.115, 0.125, 0.18, 9)),
        bottomMat
      );
      shorts.position.y = 0.05;
      body.add(shorts);
    }

    const shirtMat = opts.shirtMatOverride ?? whiteShirtMat;
    const torso = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.12, 0.112, 0.31, 9)),
      shirtMat
    );
    torso.position.y = 0.26;
    torso.castShadow = true;
    body.add(torso);

    // Optional colorful school backpack
    if (opts.backpackHex !== undefined) {
      const bp = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.2, 0.24, 0.11)),
        trackMat(new THREE.MeshStandardMaterial({ color: opts.backpackHex, roughness: 0.72 }))
      );
      bp.position.set(0, 0.27, -0.125);
      body.add(bp);
    }

    // Watering can prop for gardening student
    const armGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.03, 0.26, 6));
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.145, 0.36, 0);
    const lArmMesh = new THREE.Mesh(armGeo, shirtMat);
    lArmMesh.position.y = -0.11;
    leftArm.add(lArmMesh);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.145, 0.36, 0);
    const rArmMesh = new THREE.Mesh(armGeo, shirtMat);
    rArmMesh.position.y = -0.11;
    rightArm.add(rArmMesh);

    if (opts.role === "water") {
      const canMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4, metalness: 0.25 }));
      const canBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.09, 0.16, 8)), canMat);
      canBody.position.set(0, -0.26, 0.08);
      const spout = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.025, 0.18, 6)), canMat);
      spout.position.set(0, -0.22, 0.22);
      spout.rotation.x = Math.PI * 0.35;
      rightArm.add(canBody, spout);
    }

    const head = new THREE.Group();
    head.position.y = 0.54;
    const skull = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.125, 11, 9)), skinMat);
    skull.castShadow = true;
    const hair = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.13, 11, 8, 0, Math.PI * 2, 0, Math.PI * 0.58)),
      hairDarkMat
    );
    hair.position.y = 0.018;
    head.add(skull, hair);
    if (opts.isGirl) {
      const bunL = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 7, 7)), hairDarkMat);
      bunL.position.set(-0.11, -0.02, -0.05);
      const bunR = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.048, 7, 7)), hairDarkMat);
      bunR.position.set(0.11, -0.02, -0.05);
      head.add(bunL, bunR);
    }

    body.add(head, leftArm, rightArm);
    root.add(leftLeg, rightLeg, body);
    group.add(root);

    students.push({
      root,
      body,
      head,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      role: opts.role,
      phase: opts.phase,
      baseY: 0.3,
      baseRotY: opts.rotY,
      pathPts: opts.pathPts,
      walkSpeed: opts.walkSpeed,
    });
    return root;
  };

  // Group A: 6 students lined up respectfully saluting the Cambodian flag!
  buildStudent({ x: -1.15, z: -2.95, rotY: Math.PI - 0.25, role: "salute", phase: 0.0, isGirl: false, backpackHex: 0xdc2626 });
  buildStudent({ x: -0.58, z: -2.85, rotY: Math.PI - 0.14, role: "salute", phase: 0.2, isGirl: true, backpackHex: 0xec4899 });
  buildStudent({ x: 0.58, z: -2.85, rotY: Math.PI + 0.14, role: "salute", phase: 0.4, isGirl: false, backpackHex: 0x2563eb });
  buildStudent({ x: 1.15, z: -2.95, rotY: Math.PI + 0.25, role: "salute", phase: 0.6, isGirl: true, backpackHex: 0xf59e0b });
  buildStudent({ x: -1.78, z: -3.55, rotY: Math.PI - 0.45, role: "salute", phase: 0.8, isGirl: true, backpackHex: 0x10b981 });
  buildStudent({ x: 1.78, z: -3.55, rotY: Math.PI + 0.45, role: "salute", phase: 1.0, isGirl: false, backpackHex: 0x7c3aed });

  // Group B: 4 students strolling joyfully across the school courtyard walkways
  buildStudent({
    x: -2.6,
    z: -5.2,
    rotY: Math.PI / 2,
    role: "walk",
    phase: 0.3,
    isGirl: false,
    backpackHex: 0x0ea5e9,
    pathPts: [
      { x: -4.8, z: -5.2 },
      { x: -1.8, z: -5.2 },
      { x: -1.8, z: -6.4 },
      { x: -4.8, z: -6.4 },
    ],
    walkSpeed: 0.11,
  });
  buildStudent({
    x: 2.8,
    z: -5.2,
    rotY: -Math.PI / 2,
    role: "walk",
    phase: 1.9,
    isGirl: true,
    backpackHex: 0xf43f5e,
    pathPts: [
      { x: 4.8, z: -5.2 },
      { x: 1.8, z: -5.2 },
      { x: 1.8, z: -6.4 },
      { x: 4.8, z: -6.4 },
    ],
    walkSpeed: 0.1,
  });
  buildStudent({
    x: -2.4,
    z: -1.9,
    rotY: 0,
    role: "walk",
    phase: 3.1,
    isGirl: true,
    backpackHex: 0xfacc15,
    pathPts: [
      { x: -2.65, z: -1.65 },
      { x: -2.65, z: -4.4 },
      { x: -3.25, z: -4.4 },
      { x: -3.25, z: -1.65 },
    ],
    walkSpeed: 0.085,
  });
  buildStudent({
    x: 2.4,
    z: -1.9,
    rotY: 0,
    role: "walk",
    phase: 4.4,
    isGirl: false,
    backpackHex: 0x10b981,
    pathPts: [
      { x: 2.65, z: -4.4 },
      { x: 2.65, z: -1.65 },
      { x: 3.25, z: -1.65 },
      { x: 3.25, z: -4.4 },
    ],
    walkSpeed: 0.09,
  });

  // Group C: Pairs of students chatting & waving warmly beside left & right school wings
  buildStudent({ x: -4.85, z: -5.9, rotY: 1.15, role: "chat", phase: 0.7, isGirl: true, backpackHex: 0xa855f7 });
  buildStudent({ x: -4.15, z: -6.15, rotY: -1.95, role: "wave", phase: 2.1, isGirl: false, backpackHex: 0xf97316 });
  buildStudent({ x: 4.85, z: -5.9, rotY: -1.15, role: "wave", phase: 1.4, isGirl: false, backpackHex: 0x2563eb });
  buildStudent({ x: 4.15, z: -6.15, rotY: 1.95, role: "chat", phase: 3.6, isGirl: true, backpackHex: 0xec4899 });

  // Group D: Students tending the flower garden & watering the vegetable garden
  buildStudent({ x: -3.85, z: -3.55, rotY: -1.05, role: "admire", phase: 0.9, isGirl: true, backpackHex: 0xf472b6 });
  buildStudent({ x: 3.9, z: -3.15, rotY: 1.15, role: "water", phase: 1.2, isGirl: false, backpackHex: 0x22c55e });

  // Animated watering droplet beads pouring onto the vegetable bed
  const dropGeo = trackGeo(new THREE.SphereGeometry(0.026, 6, 5));
  for (let d = 0; d < 8; d += 1) {
    const dMat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.75 })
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

  // Group E: Smiling teacher standing at main school entrance waving warmly
  buildStudent({
    x: 0.95,
    z: -7.15,
    rotY: -0.22,
    role: "teacher",
    phase: 0.5,
    isGirl: true,
    scale: 1.18,
    shirtMatOverride: trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 })),
    bottomMatOverride: trackMat(new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.8 })),
  });

  // ---------------------------------------------------------------------------
  // 9. SUNLIT AMBIENT POLLEN MOTES
  // ---------------------------------------------------------------------------
  const moteGeo = trackGeo(new THREE.SphereGeometry(0.032, 6, 5));
  const moteMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  for (let i = 0; i < 16; i += 1) {
    const m = new THREE.Mesh(moteGeo, moteMat);
    const mx = ((i * 3.17) % 14) - 7;
    const my = 0.9 + ((i * 1.43) % 3.2);
    const mz = -1.2 - ((i * 2.11) % 7.5);
    m.position.set(mx, my, mz);
    group.add(m);
    pollenMotes.push({
      mesh: m,
      baseX: mx,
      baseY: my,
      baseZ: mz,
      phase: i * 0.8,
      speed: 0.65 + (i % 4) * 0.18,
    });
  }

  // ---------------------------------------------------------------------------
  // ANIMATION LOOP (Zero allocations per frame!)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    // Smooth wind wave across Cambodian National Flag vertices
    for (let i = 0; i < flagPosAttr.count; i += 1) {
      const lx = flagPosAttr.getX(i);
      const u = lx / flagW; // 0 at pole -> 1 at fluttering tip
      const wave =
        Math.sin(timeSec * 4.2 - u * 5.6) * 0.13 * u +
        Math.sin(timeSec * 6.8 - u * 9.2) * 0.045 * u;
      flagPosAttr.setZ(i, flagBaseZ[i] + wave);
      flagPosAttr.setY(i, flagBaseY[i] + Math.sin(timeSec * 3.1 - u * 3.8) * 0.03 * u);
    }
    flagPosAttr.needsUpdate = true;

    // Tree canopies & garden fronds swaying in morning breeze
    for (let i = 0; i < swayNodes.length; i += 1) {
      const sn = swayNodes[i];
      sn.pivot.rotation.z = sn.baseRotZ + Math.sin(timeSec * sn.speed + sn.phase) * sn.amp;
      sn.pivot.rotation.x = sn.baseRotX + Math.cos(timeSec * sn.speed * 0.78 + sn.phase) * (sn.amp * 0.6);
    }

    // Gentle breeze ripple through instanced flower blooms
    for (let i = 0; i < flowerSeeds.length; i += 1) {
      const fs = flowerSeeds[i];
      const sway = Math.sin(timeSec * 2.1 + fs.phase) * 0.04;
      dummy.position.set(fs.x + sway * 0.5, 0.12 + 0.34 * fs.h, fs.z);
      dummy.rotation.set(sway * 0.5, i * 0.8, sway);
      dummy.scale.setScalar(0.85 + (i % 4) * 0.12);
      dummy.updateMatrix();
      bloomsInst.setMatrixAt(i, dummy.matrix);
    }
    bloomsInst.instanceMatrix.needsUpdate = true;

    // Lively student & teacher animations
    for (let i = 0; i < students.length; i += 1) {
      const st = students[i];
      const t = timeSec + st.phase;

      if (st.role === "salute") {
        // Respectful attention posture with crisp right hand held over heart/temple salute
        st.body.position.y = st.baseY + Math.sin(t * 2.1) * 0.012;
        st.head.rotation.x = -0.14 + Math.sin(t * 1.4) * 0.04;
        st.rightArm.rotation.x = -1.95 + Math.sin(t * 1.8) * 0.04;
        st.rightArm.rotation.z = 0.25;
        st.leftArm.rotation.x = 0.04;
        st.leftArm.rotation.z = -0.05;
        st.leftLeg.rotation.x = 0;
        st.rightLeg.rotation.x = 0;
      } else if (st.role === "walk" && st.pathPts && st.pathPts.length >= 2) {
        const pts = st.pathPts;
        const speed = st.walkSpeed ?? 0.1;
        const cycle = ((timeSec * speed + st.phase * 0.15) % 1 + 1) % 1;
        const scaled = cycle * pts.length;
        const segIdx = Math.floor(scaled) % pts.length;
        const nextIdx = (segIdx + 1) % pts.length;
        const frac = scaled - Math.floor(scaled);
        const a = pts[segIdx];
        const b = pts[nextIdx];
        const px = a.x + (b.x - a.x) * frac;
        const pz = a.z + (b.z - a.z) * frac;
        st.root.position.set(px, 0, pz);
        st.root.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);

        const stride = Math.sin(timeSec * 6.8 + st.phase * 3);
        st.leftLeg.rotation.x = stride * 0.52;
        st.rightLeg.rotation.x = -stride * 0.52;
        st.leftArm.rotation.x = -stride * 0.45;
        st.rightArm.rotation.x = stride * 0.45;
        st.body.position.y = st.baseY + Math.abs(stride) * 0.032;
        st.head.rotation.y = Math.sin(t * 1.7) * 0.12;
      } else if (st.role === "wave" || st.role === "teacher") {
        const wave = Math.sin(t * 5.2);
        st.body.position.y = st.baseY + Math.sin(t * 2.4) * 0.018;
        st.rightArm.rotation.x = -2.35;
        st.rightArm.rotation.z = -0.35 + wave * 0.28;
        st.leftArm.rotation.x = -0.15;
        st.head.rotation.y = Math.sin(t * 1.5) * 0.18;
        st.head.rotation.z = Math.sin(t * 2.0) * 0.06;
      } else if (st.role === "chat") {
        const nod = Math.sin(t * 3.8);
        st.body.position.y = st.baseY + Math.sin(t * 2.2) * 0.015;
        st.leftArm.rotation.x = -0.65 + nod * 0.22;
        st.rightArm.rotation.x = -0.52 - nod * 0.24;
        st.head.rotation.x = nod * 0.08;
        st.head.rotation.y = Math.sin(t * 1.6) * 0.16;
      } else if (st.role === "water") {
        st.body.position.y = st.baseY + Math.sin(t * 2.0) * 0.014;
        st.body.rotation.x = 0.18 + Math.sin(t * 1.8) * 0.04;
        st.rightArm.rotation.x = -0.78 + Math.sin(t * 2.4) * 0.1;
        st.leftArm.rotation.x = -0.35;
        st.head.rotation.x = 0.15;
      } else if (st.role === "admire") {
        st.body.position.y = st.baseY + Math.abs(Math.sin(t * 2.5)) * 0.025;
        st.rightArm.rotation.x = -0.85 + Math.sin(t * 3.0) * 0.25;
        st.leftArm.rotation.x = -0.65 - Math.sin(t * 3.0) * 0.2;
        st.head.rotation.y = Math.sin(t * 1.4) * 0.24;
      }
    }

    // Animated watering droplets arching into the vegetable garden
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

    // Sunlit ambient pollen motes drifting softly
    for (let i = 0; i < pollenMotes.length; i += 1) {
      const pm = pollenMotes[i];
      pm.mesh.position.set(
        pm.baseX + Math.cos(timeSec * pm.speed * 0.65 + pm.phase) * 0.26,
        pm.baseY + Math.sin(timeSec * pm.speed + pm.phase) * 0.2,
        pm.baseZ
      );
    }
  };

  // Run initial frame pose so t=0 immediately shows waving flag & active students
  update(1.2);

  const dispose = (): void => {
    // All geometries, materials & textures were registered via trackGeo / trackMat / trackTex
  };

  return { update, dispose };
}
