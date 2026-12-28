import * as THREE from "three";
import { buildMountainSunbeamShaft } from "./buildStory3DKhmerProps";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";

export interface KhmerClassroomStageController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  dispose: () => void;
}

interface ClassroomStudentRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  pencilPivot?: THREE.Group;
  bookPivot?: THREE.Group;
  role: "write" | "read" | "raise_hand" | "listen" | "whisper_buddy";
  phase: number;
  baseYaw: number;
  x: number;
  z: number;
  greetTargetBlend: number;
  buddySide?: -1 | 1;
}

interface DustMote {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  speed: number;
}

interface HeroSeatIndicator {
  ring: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  x: number;
  z: number;
}

/**
 * Generates warm cream/sage Cambodian classroom ceramic tile texture.
 */
function createClassroomTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#e8dfd0";
    ctx.fillRect(0, 0, 512, 512);
    const tile = 64;
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const even = (r + c) % 2 === 0;
        ctx.fillStyle = even ? "#eee5d5" : "#dce0cf";
        ctx.fillRect(c * tile + 2, r * tile + 2, tile - 4, tile - 4);
        ctx.fillStyle = even ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.12)";
        ctx.fillRect(c * tile + 6, r * tile + 6, tile - 20, 6);
      }
    }
    ctx.strokeStyle = "#b8b09e";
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
  tex.repeat.set(6, 5);
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates warm varnished teak classroom desk wood texture.
 */
function createDeskWoodTexture(base = "#b5743c", grain = "#8b5224"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = grain;
    for (let i = 0; i < 24; i += 1) {
      const y = (i / 24) * 128;
      ctx.globalAlpha = 0.16 + (i % 3) * 0.08;
      ctx.lineWidth = 1.5 + (i % 2);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + Math.sin(i) * 6, 170, y - Math.cos(i) * 5, 256, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates authentic Khmer classroom green chalkboard texture with chalk lessons.
 */
function createChalkboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 420);
    grad.addColorStop(0, "#1d4638");
    grad.addColorStop(0.55, "#235342");
    grad.addColorStop(1, "#1b3f33");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 420);

    // Subtle chalk eraser smudge dust clouds
    for (let i = 0; i < 18; i += 1) {
      const gx = 90 + ((i * 173) % 860);
      const gy = 60 + ((i * 97) % 300);
      const rg = ctx.createRadialGradient(gx, gy, 8, gx, gy, 68);
      rg.addColorStop(0, "rgba(255,255,255,0.06)");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(gx - 70, gy - 70, 140, 140);
    }

    // Ruled chalk borders & decorative corners
    ctx.strokeStyle = "rgba(255,248,220,0.48)";
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 22, 972, 376);

    // Title in crisp chalk
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 44px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("មេរៀនភាសាខ្មែរ & គណិតវិទ្យា", 512, 88);

    // Underline
    ctx.strokeStyle = "#fde68a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(220, 108);
    ctx.lineTo(804, 108);
    ctx.stroke();

    // Left column: Khmer consonants
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 36px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("ព្យញ្ជនៈ ៖", 76, 174);
    ctx.fillStyle = "#a7f3d0";
    ctx.font = "bold 48px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("ក   ខ   គ   ឃ   ង", 76, 240);
    ctx.fillStyle = "#e2f7ea";
    ctx.font = "30px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("• ក ៖ កុក · កូន · ក្តារ", 76, 300);
    ctx.fillText("• ខ ៖ ខែ · ខ្លា · ខ្យល់", 76, 348);

    // Vertical divider
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(560, 134);
    ctx.lineTo(560, 368);
    ctx.stroke();

    // Right column: Math + chalk drawing
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 34px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("លំហាត់គណិត ៖", 600, 174);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 42px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("២ + ៣ = ៥", 600, 238);
    ctx.fillStyle = "#bae6fd";
    ctx.fillText("៤ + ៤ = ៨", 600, 298);
    ctx.fillStyle = "#fbcfe8";
    ctx.font = "30px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("១០ − ៣ = ៧", 600, 352);

    // Cute chalk sun & lotus doodle at top right
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(918, 86, 24, 0, Math.PI * 2);
    ctx.stroke();
    for (let r = 0; r < 8; r += 1) {
      const a = (r / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(918 + Math.cos(a) * 30, 86 + Math.sin(a) * 30);
      ctx.lineTo(918 + Math.cos(a) * 40, 86 + Math.sin(a) * 40);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates golden Khmer classroom motto banner above chalkboard.
 */
function createBannerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#881337";
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 502, 86);
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 36px 'Noto Sans Khmer', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("វិជ្ជាជាស្ពានជីវិត", 256, 50);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates colorful Khmer alphabet poster / educational wall chart texture.
 */
function createAlphabetPosterTexture(mode: "khmer" | "world" | "clock"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = mode === "clock" ? 256 : 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (mode === "clock") {
      ctx.clearRect(0, 0, 256, 256);
      ctx.fillStyle = "#fffdf5";
      ctx.beginPath();
      ctx.arc(128, 128, 118, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let h = 1; h <= 12; h += 1) {
        const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.fillText(String(h), 128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
      }
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(128, 128, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (mode === "khmer") {
      ctx.fillStyle = "#fffbeb";
      ctx.fillRect(0, 0, 256, 320);
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(0, 0, 256, 52);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px 'Noto Sans Khmer', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("អក្សរខ្មែរ ក–អ", 128, 34);
      const chars = ["ក", "ខ", "គ", "ឃ", "ង", "ច", "ឆ", "ជ", "ឈ", "ញ", "ដ", "ឋ", "ឌ", "ឍ", "ណ", "ត"];
      const colors = ["#e11d48", "#2563eb", "#059669", "#d97706"];
      ctx.font = "bold 30px 'Noto Sans Khmer', sans-serif";
      for (let i = 0; i < chars.length; i += 1) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const cx = 36 + col * 62;
        const cy = 96 + row * 56;
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(cx - 22, cy - 24, 44, 44);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillText(chars[i], cx, cy + 8);
      }
    } else {
      ctx.fillStyle = "#f0f9ff";
      ctx.fillRect(0, 0, 256, 320);
      ctx.fillStyle = "#0f766e";
      ctx.fillRect(0, 0, 256, 52);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px 'Noto Sans Khmer', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ផែនទី & វិទ្យាសាស្ត្រ", 128, 34);
      // Stylized solar system / earth diagram
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(16, 66, 224, 236);
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(128, 184, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(186,230,253,0.4)";
      ctx.lineWidth = 2;
      for (const rad of [48, 72, 96]) {
        ctx.beginPath();
        ctx.arc(128, 184, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(128 + 48, 184 - 12, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4ade80";
      ctx.beginPath();
      ctx.arc(128 - 66, 184 + 28, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.arc(128 + 30, 184 + 90, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates lined open notebook texture placed on study desks.
 */
function createNotebookTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fffef7";
    ctx.fillRect(0, 0, 128, 96);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    for (let y = 14; y < 88; y += 10) {
      ctx.beginPath();
      ctx.moveTo(6, y);
      ctx.lineTo(58, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(70, y);
      ctx.lineTo(122, y);
      ctx.stroke();
    }
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 0);
    ctx.lineTo(64, 96);
    ctx.stroke();
    // Little handwriting strokes
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 1.5;
    for (let l = 0; l < 4; l += 1) {
      ctx.beginPath();
      ctx.moveTo(10, 22 + l * 10);
      ctx.lineTo(44 - (l % 2) * 8, 22 + l * 10);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates a realistic Cambodian classroom flag texture.
 */
function createCambodiaFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#032ea1";
    ctx.fillRect(0, 0, 192, 32);
    ctx.fillRect(0, 96, 192, 32);
    ctx.fillStyle = "#e00025";
    ctx.fillRect(0, 32, 192, 64);
    ctx.fillStyle = "#ffffff";
    // Simplified iconic 3-tower Angkor Wat silhouette
    ctx.fillRect(68, 76, 56, 10);
    ctx.fillRect(74, 62, 10, 14);
    ctx.fillRect(91, 52, 10, 24);
    ctx.fillRect(108, 62, 10, 14);
    ctx.fillRect(76, 56, 6, 6);
    ctx.fillRect(93, 44, 6, 8);
    ctx.fillRect(110, 56, 6, 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Builds the 33rd animated 3D stage:
 * Lively Sunlit Cambodian Classroom (`khmer_classroom`) featuring:
 * - Warm checkered tile floor, sunlit wooden louver windows, green courtyard view outside
 * - Detailed Khmer chalkboard lesson, golden school motto banner, waving Cambodian flag
 * - 3 spinning ceiling fans, ticking wall clock, slowly rotating classroom globe, bookcase
 * - 18 articulated smiling students actively studying (writing, reading, raising hands, listening, whispering)
 * - 1 welcoming expressive teacher pointing at the board and nodding toward students
 * - 2 wide-open FRONT HERO double desks with bench seats (topY=0.36) where the user's characters can sit right down and study!
 */
export function buildKhmerClassroomStage(
  group: THREE.Group,
  propHelpers: KhmerMarketStageHelpers
): KhmerClassroomStageController {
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

  // Textures & PBR Materials
  const tileTex = regTex(createClassroomTileTexture());
  const deskWoodTex = regTex(createDeskWoodTexture("#b8753b", "#8a4f20"));
  const darkWoodTex = regTex(createDeskWoodTexture("#6b3f1e", "#472811"));
  const chalkboardTex = regTex(createChalkboardTexture());
  const bannerTex = regTex(createBannerTexture());
  const posterKhmerTex = regTex(createAlphabetPosterTexture("khmer"));
  const posterWorldTex = regTex(createAlphabetPosterTexture("world"));
  const clockTex = regTex(createAlphabetPosterTexture("clock"));
  const notebookTex = regTex(createNotebookTexture());
  const flagTex = regTex(createCambodiaFlagTexture());

  const matFloor = regMat(new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.48, metalness: 0.04 }));
  const matWallCream = regMat(new THREE.MeshStandardMaterial({ color: 0xf4ecd8, roughness: 0.9, metalness: 0.02 }));
  const matWallLower = regMat(new THREE.MeshStandardMaterial({ color: 0x9cb39e, roughness: 0.86, metalness: 0.02 }));
  const matCeiling = regMat(new THREE.MeshStandardMaterial({ color: 0xfaf6ec, roughness: 0.92 }));
  const matDeskWood = regMat(new THREE.MeshStandardMaterial({ map: deskWoodTex, roughness: 0.56, metalness: 0.05 }));
  const matDarkWood = regMat(new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.62, metalness: 0.06 }));
  const matSteel = regMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.36, metalness: 0.72 }));
  const matBrass = regMat(new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.28, metalness: 0.85 }));
  const matChalkboard = regMat(new THREE.MeshStandardMaterial({ map: chalkboardTex, roughness: 0.88, metalness: 0.02 }));
  const matBanner = regMat(new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.72 }));
  const matPosterKhmer = regMat(new THREE.MeshStandardMaterial({ map: posterKhmerTex, roughness: 0.78 }));
  const matPosterWorld = regMat(new THREE.MeshStandardMaterial({ map: posterWorldTex, roughness: 0.78 }));
  const matClockFace = regMat(new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.55 }));
  const matNotebook = regMat(new THREE.MeshStandardMaterial({ map: notebookTex, roughness: 0.85 }));
  const matFlag = regMat(
    new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.76, side: THREE.DoubleSide })
  );
  const matGlass = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.26,
    })
  );
  const matUniformWhite = regMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.82 }));
  const matUniformNavy = regMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.86 }));
  const matTeacherBlue = regMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.78 }));
  const matSkinWarm = regMat(new THREE.MeshStandardMaterial({ color: 0xf0c29e, roughness: 0.68 }));
  const matSkinTan = regMat(new THREE.MeshStandardMaterial({ color: 0xdba076, roughness: 0.68 }));
  const matHairDark = regMat(new THREE.MeshStandardMaterial({ color: 0x1c1411, roughness: 0.88 }));
  const matEyeDark = regMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.22 }));
  const matShoe = regMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 }));
  const matPencil = regMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 }));
  const matOutdoorTree = regMat(new THREE.MeshStandardMaterial({ color: 0x2f7e3a, roughness: 0.86 }));
  const matOutdoorLeaf = regMat(new THREE.MeshStandardMaterial({ color: 0x5ab049, roughness: 0.82 }));
  const matDust = regMat(
    new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const matWhiteChalk = regMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.9 }));

  const boxGeo = regGeo(new THREE.BoxGeometry(1, 1, 1));
  const cylGeo = regGeo(new THREE.CylinderGeometry(1, 1, 1, 12));
  const sphereGeo = regGeo(new THREE.SphereGeometry(1, 12, 10));
  const ringGeo = regGeo(new THREE.RingGeometry(0.28, 0.37, 28));
  ringGeo.rotateX(-Math.PI / 2);

  // ---------------------------------------------------------------------------
  // 1. ROOM SHELL: TILE FLOOR, WALLS, WINDOWS, CEILING BEAMS & OUTDOOR VIEW
  // ---------------------------------------------------------------------------
  const floor = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(18, 16)), matFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -0.5);
  floor.receiveShadow = true;
  group.add(floor);

  // Subtle exterior schoolyard strip outside the left sunlit windows
  const outsideGround = new THREE.Mesh(
    regGeo(new THREE.PlaneGeometry(10, 18)),
    regMat(new THREE.MeshStandardMaterial({ color: 0x5b9a3d, roughness: 0.94 }))
  );
  outsideGround.rotation.x = -Math.PI / 2;
  outsideGround.position.set(-12.6, -0.04, -1);
  group.add(outsideGround);

  const outsideTrees: THREE.Group[] = [];
  for (const [tx, tz, sc] of [
    [-10.4, -4.2, 1.15],
    [-11.1, -0.8, 1.3],
    [-10.2, 2.5, 1.05],
  ] as const) {
    const tr = new THREE.Group();
    tr.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(cylGeo, matDarkWood);
    trunk.scale.set(0.24 * sc, 2.6 * sc, 0.24 * sc);
    trunk.position.y = 1.3 * sc;
    const c1 = new THREE.Mesh(sphereGeo, matOutdoorTree);
    c1.scale.set(1.4 * sc, 1.05 * sc, 1.3 * sc);
    c1.position.set(0, 3.0 * sc, 0);
    const c2 = new THREE.Mesh(sphereGeo, matOutdoorLeaf);
    c2.scale.set(0.95 * sc, 0.78 * sc, 0.9 * sc);
    c2.position.set(0.5 * sc, 3.55 * sc, 0.2 * sc);
    tr.add(trunk, c1, c2);
    group.add(tr);
    outsideTrees.push(tr);
  }

  // Front chalkboard wall (z = -5.85)
  const backUpper = new THREE.Mesh(boxGeo, matWallCream);
  backUpper.scale.set(16.2, 4.4, 0.24);
  backUpper.position.set(0, 3.4, -5.85);
  backUpper.receiveShadow = true;
  group.add(backUpper);

  const backLower = new THREE.Mesh(boxGeo, matWallLower);
  backLower.scale.set(16.2, 1.25, 0.26);
  backLower.position.set(0, 0.625, -5.84);
  backLower.receiveShadow = true;
  group.add(backLower);

  const wainscotTrim = new THREE.Mesh(boxGeo, matDarkWood);
  wainscotTrim.scale.set(16.2, 0.1, 0.3);
  wainscotTrim.position.set(0, 1.26, -5.82);
  group.add(wainscotTrim);

  // Right classroom wall (x = 7.9)
  const rightUpper = new THREE.Mesh(boxGeo, matWallCream);
  rightUpper.scale.set(0.24, 4.4, 14.5);
  rightUpper.position.set(7.9, 3.4, 1.2);
  rightUpper.receiveShadow = true;
  group.add(rightUpper);

  const rightLower = new THREE.Mesh(boxGeo, matWallLower);
  rightLower.scale.set(0.26, 1.25, 14.5);
  rightLower.position.set(7.89, 0.625, 1.2);
  group.add(rightLower);

  const rightTrim = new THREE.Mesh(boxGeo, matDarkWood);
  rightTrim.scale.set(0.3, 0.1, 14.5);
  rightTrim.position.set(7.87, 1.26, 1.2);
  group.add(rightTrim);

  // Left sunlit window wall (x = -7.9) with 3 large bright Cambodian louvered windows
  const leftLower = new THREE.Mesh(boxGeo, matWallLower);
  leftLower.scale.set(0.26, 1.25, 14.5);
  leftLower.position.set(-7.89, 0.625, 1.2);
  group.add(leftLower);

  const leftTopHeader = new THREE.Mesh(boxGeo, matWallCream);
  leftTopHeader.scale.set(0.24, 1.55, 14.5);
  leftTopHeader.position.set(-7.9, 4.82, 1.2);
  group.add(leftTopHeader);

  const windowSill = new THREE.Mesh(boxGeo, matDarkWood);
  windowSill.scale.set(0.38, 0.1, 14.5);
  windowSill.position.set(-7.84, 1.26, 1.2);
  group.add(windowSill);

  for (const pillarZ of [-5.8, -2.5, 0.9, 4.3, 7.6]) {
    const pil = new THREE.Mesh(boxGeo, matWallCream);
    pil.scale.set(0.28, 3.2, 0.92);
    pil.position.set(-7.9, 2.75, pillarZ);
    group.add(pil);
  }
  // Louvered wooden window frames & soft panes
  for (const wz of [-4.15, -0.8, 2.6]) {
    const pane = new THREE.Mesh(boxGeo, matGlass);
    pane.scale.set(0.05, 2.65, 2.48);
    pane.position.set(-7.9, 2.65, wz);
    group.add(pane);
    const midBar = new THREE.Mesh(boxGeo, matDarkWood);
    midBar.scale.set(0.14, 2.7, 0.08);
    midBar.position.set(-7.88, 2.65, wz);
    group.add(midBar);
    const crossBar = new THREE.Mesh(boxGeo, matDarkWood);
    crossBar.scale.set(0.14, 0.08, 2.52);
    crossBar.position.set(-7.88, 2.65, wz);
    group.add(crossBar);
    // Open louvered wooden shutters flanking outside
    for (const sSide of [-1, 1]) {
      const shutter = new THREE.Mesh(boxGeo, matDeskWood);
      shutter.scale.set(0.06, 2.62, 0.42);
      shutter.position.set(-8.12, 2.65, wz + sSide * 1.28);
      shutter.rotation.y = sSide * 0.55;
      group.add(shutter);
    }
  }

  // Ceiling rafters & 3 spinning ceiling fans (no low wall blocking camera!)
  for (const bz of [-4.5, -1.5, 1.5, 4.5]) {
    const beam = new THREE.Mesh(boxGeo, matDarkWood);
    beam.scale.set(16.0, 0.22, 0.26);
    beam.position.set(0, 5.45, bz);
    group.add(beam);
  }
  const ceilingCap = new THREE.Mesh(boxGeo, matCeiling);
  ceilingCap.scale.set(16.2, 0.14, 14.5);
  ceilingCap.position.set(0, 5.64, 1.2);
  group.add(ceilingCap);

  const fanRotors: THREE.Group[] = [];
  for (const [fx, fz] of [
    [-3.1, -1.5],
    [3.1, -1.5],
    [0, 1.5],
  ] as const) {
    const fanBase = new THREE.Group();
    fanBase.position.set(fx, 5.55, fz);
    const rod = new THREE.Mesh(cylGeo, matSteel);
    rod.scale.set(0.04, 0.58, 0.04);
    rod.position.y = -0.29;
    const rotor = new THREE.Group();
    rotor.position.y = -0.6;
    const hub = new THREE.Mesh(cylGeo, matWhiteChalk);
    hub.scale.set(0.18, 0.11, 0.18);
    rotor.add(hub);
    for (let b = 0; b < 3; b += 1) {
      const ang = (b / 3) * Math.PI * 2;
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.y = ang;
      const blade = new THREE.Mesh(boxGeo, matWhiteChalk);
      blade.scale.set(1.05, 0.03, 0.16);
      blade.position.set(0.62, 0, 0);
      bladeWrap.add(blade);
      rotor.add(bladeWrap);
    }
    fanBase.add(rod, rotor);
    group.add(fanBase);
    fanRotors.push(rotor);
  }

  // ---------------------------------------------------------------------------
  // 2. FRONT TEACHING STAGE: RAISED DAIS, CHALKBOARD, BANNER, FLAG, POSTERS & CLOCK
  // ---------------------------------------------------------------------------
  // Exact match to story3dStageTerrain platform: x∈[-4.4,4.4], z∈[-5.6,-4.0], topY=0.22
  const dais = new THREE.Mesh(boxGeo, matDeskWood);
  dais.scale.set(8.8, 0.22, 1.6);
  dais.position.set(0, 0.11, -4.8);
  dais.receiveShadow = true;
  dais.castShadow = true;
  group.add(dais);

  // Giant Khmer Chalkboard + hardwood frame + chalk tray
  const boardFrame = new THREE.Mesh(boxGeo, matDarkWood);
  boardFrame.scale.set(6.55, 2.75, 0.12);
  boardFrame.position.set(0, 2.75, -5.68);
  group.add(boardFrame);

  const boardFace = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(6.2, 2.46)), matChalkboard);
  boardFace.position.set(0, 2.75, -5.61);
  group.add(boardFace);

  const chalkTray = new THREE.Mesh(boxGeo, matDarkWood);
  chalkTray.scale.set(6.4, 0.08, 0.24);
  chalkTray.position.set(0, 1.4, -5.54);
  group.add(chalkTray);

  // Eraser & colored chalk sticks
  const eraser = new THREE.Mesh(boxGeo, matSteel);
  eraser.scale.set(0.24, 0.07, 0.1);
  eraser.position.set(-0.9, 1.47, -5.52);
  group.add(eraser);
  for (const [cx, col] of [
    [-0.35, 0xffffff],
    [-0.18, 0xfef08a],
    [0.0, 0x93c5fd],
    [0.18, 0xf9a8d4],
  ] as const) {
    const chalk = new THREE.Mesh(cylGeo, regMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.9 })));
    chalk.scale.set(0.015, 0.12, 0.015);
    chalk.rotation.z = Math.PI / 2;
    chalk.position.set(cx, 1.455, -5.5);
    group.add(chalk);
  }

  // Golden Khmer Motto Banner above Chalkboard
  const banner = new THREE.Mesh(boxGeo, matBanner);
  banner.scale.set(3.4, 0.62, 0.08);
  banner.position.set(0, 4.55, -5.68);
  group.add(banner);

  // Wall educational posters flanking the chalkboard
  const posterL = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(1.5, 1.9)), matPosterKhmer);
  posterL.position.set(-4.85, 2.85, -5.7);
  group.add(posterL);
  const posterR = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(1.5, 1.9)), matPosterWorld);
  posterR.position.set(4.85, 2.85, -5.7);
  group.add(posterR);

  // Live animated classroom wall clock above right poster
  const clockGroup = new THREE.Group();
  clockGroup.position.set(6.55, 3.9, -5.68);
  const clockDisc = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.42, 24)), matClockFace);
  clockGroup.add(clockDisc);
  const hourHandPivot = new THREE.Group();
  hourHandPivot.position.z = 0.02;
  const hourHand = new THREE.Mesh(boxGeo, matEyeDark);
  hourHand.scale.set(0.04, 0.2, 0.015);
  hourHand.position.y = 0.09;
  hourHandPivot.add(hourHand);
  const minHandPivot = new THREE.Group();
  minHandPivot.position.z = 0.028;
  const minHand = new THREE.Mesh(boxGeo, matEyeDark);
  minHand.scale.set(0.028, 0.3, 0.015);
  minHand.position.y = 0.14;
  minHandPivot.add(minHand);
  const secHandPivot = new THREE.Group();
  secHandPivot.position.z = 0.036;
  const secHand = new THREE.Mesh(boxGeo, regMat(new THREE.MeshBasicMaterial({ color: 0xe11d48 })));
  secHand.scale.set(0.014, 0.32, 0.01);
  secHand.position.y = 0.14;
  secHandPivot.add(secHand);
  clockGroup.add(hourHandPivot, minHandPivot, secHandPivot);
  group.add(clockGroup);

  // Cambodian national flag stand (gently waving)
  const flagStand = new THREE.Group();
  flagStand.position.set(-5.95, 0, -4.9);
  const fBase = new THREE.Mesh(cylGeo, matBrass);
  fBase.scale.set(0.28, 0.08, 0.28);
  fBase.position.y = 0.04;
  const fPole = new THREE.Mesh(cylGeo, matBrass);
  fPole.scale.set(0.032, 3.15, 0.032);
  fPole.position.y = 1.58;
  const fFinial = new THREE.Mesh(sphereGeo, matBrass);
  fFinial.scale.setScalar(0.07);
  fFinial.position.y = 3.2;
  const flagPivot = new THREE.Group();
  flagPivot.position.set(0.03, 2.75, 0);
  const flagCloth = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(1.12, 0.72, 6, 3)), matFlag);
  flagCloth.position.set(0.56, 0, 0);
  flagPivot.add(flagCloth);
  flagStand.add(fBase, fPole, fFinial, flagPivot);
  group.add(flagStand);

  // Bookshelf along right wall packed with colorful textbooks
  const shelf = new THREE.Group();
  shelf.position.set(7.25, 0, -2.5);
  const sBack = new THREE.Mesh(boxGeo, matDarkWood);
  sBack.scale.set(0.08, 2.45, 2.4);
  sBack.position.set(0.32, 1.225, 0);
  shelf.add(sBack);
  for (const sy of [0.06, 0.84, 1.62, 2.4]) {
    const plank = new THREE.Mesh(boxGeo, matDeskWood);
    plank.scale.set(0.68, 0.08, 2.4);
    plank.position.set(0, sy, 0);
    shelf.add(plank);
  }
  const bookColors = [0xdc2626, 0x2563eb, 0x059669, 0xd97706, 0x7c3aed, 0x0891b2];
  for (let row = 0; row < 3; row += 1) {
    for (let bi = 0; bi < 8; bi += 1) {
      const bm = regMat(
        new THREE.MeshStandardMaterial({ color: bookColors[(row * 5 + bi) % bookColors.length], roughness: 0.76 })
      );
      const bk = new THREE.Mesh(boxGeo, bm);
      const h = 0.42 + ((bi + row) % 3) * 0.08;
      bk.scale.set(0.36, h, 0.14);
      bk.position.set(-0.04, 0.1 + row * 0.78 + h * 0.5, -0.95 + bi * 0.26);
      shelf.add(bk);
    }
  }
  group.add(shelf);

  // Teacher's Desk on raised dais (x=-2.25, z=-4.65) with spinning globe & stacked books
  const tDesk = new THREE.Group();
  tDesk.position.set(-2.25, 0.22, -4.65);
  const tdTop = new THREE.Mesh(boxGeo, matDeskWood);
  tdTop.scale.set(1.65, 0.08, 0.78);
  tdTop.position.y = 0.78;
  tdTop.castShadow = true;
  tdTop.receiveShadow = true;
  const tdFront = new THREE.Mesh(boxGeo, matDarkWood);
  tdFront.scale.set(1.52, 0.72, 0.08);
  tdFront.position.set(0, 0.38, 0.32);
  tDesk.add(tdTop, tdFront);
  for (const sx of [-0.74, 0.74]) {
    const leg = new THREE.Mesh(boxGeo, matDarkWood);
    leg.scale.set(0.1, 0.76, 0.72);
    leg.position.set(sx, 0.38, 0);
    tDesk.add(leg);
  }
  // Stacked books on teacher desk
  for (let b = 0; b < 3; b += 1) {
    const bk = new THREE.Mesh(
      boxGeo,
      regMat(new THREE.MeshStandardMaterial({ color: bookColors[b], roughness: 0.75 }))
    );
    bk.scale.set(0.32, 0.06, 0.24);
    bk.position.set(0.45, 0.85 + b * 0.062, -0.05);
    bk.rotation.y = (b - 1) * 0.14;
    tDesk.add(bk);
  }
  // Spinning globe on brass stand
  const globeBase = new THREE.Mesh(cylGeo, matBrass);
  globeBase.scale.set(0.12, 0.04, 0.12);
  globeBase.position.set(-0.5, 0.84, 0.04);
  const globeStem = new THREE.Mesh(cylGeo, matBrass);
  globeStem.scale.set(0.025, 0.2, 0.025);
  globeStem.position.set(-0.5, 0.94, 0.04);
  const globeBall = new THREE.Mesh(
    sphereGeo,
    regMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.12 }))
  );
  globeBall.scale.setScalar(0.17);
  globeBall.position.set(-0.5, 1.12, 0.04);
  const globeLand = new THREE.Mesh(
    sphereGeo,
    regMat(new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.7 }))
  );
  globeLand.scale.set(0.1, 0.08, 0.05);
  globeLand.position.set(0.12, 0.04, 0.06);
  globeBall.add(globeLand);
  tDesk.add(globeBase, globeStem, globeBall);
  group.add(tDesk);

  // ---------------------------------------------------------------------------
  // 3. HELPER: BUILD AUTHENTIC SCHOOL DOUBLE DESK + BENCH + OPEN NOTEBOOKS
  // ---------------------------------------------------------------------------
  const heroSeatIndicators: HeroSeatIndicator[] = [];

  const buildStudyDesk = (
    x: number,
    z: number,
    isHeroOpenDesk: boolean,
    withNotebooks = true
  ): THREE.Group => {
    const desk = new THREE.Group();
    desk.position.set(x, 0, z);

    // Tabletop facing front (-Z toward chalkboard)
    const top = new THREE.Mesh(boxGeo, matDeskWood);
    top.scale.set(1.78, 0.065, 0.56);
    top.position.set(0, 0.64, -0.2);
    top.castShadow = true;
    top.receiveShadow = true;
    desk.add(top);

    // Under-desk book shelf cubby
    const shelf = new THREE.Mesh(boxGeo, matDarkWood);
    shelf.scale.set(1.62, 0.04, 0.42);
    shelf.position.set(0, 0.44, -0.2);
    desk.add(shelf);

    // Steel tubular legs
    for (const lx of [-0.78, 0.78]) {
      for (const lz of [-0.42, 0.02]) {
        const leg = new THREE.Mesh(cylGeo, matSteel);
        leg.scale.set(0.026, 0.63, 0.026);
        leg.position.set(lx, 0.315, lz);
        desk.add(leg);
      }
      // Side tie bar
      const bar = new THREE.Mesh(boxGeo, matSteel);
      bar.scale.set(0.03, 0.03, 0.88);
      bar.position.set(lx, 0.14, 0.04);
      desk.add(bar);
    }

    // Matching attached wooden bench seat behind desk (topY = 0.38! Perfect for sitting dolls & students)
    const bench = new THREE.Mesh(boxGeo, matDeskWood);
    bench.scale.set(1.74, 0.055, 0.34);
    bench.position.set(0, 0.352, 0.42);
    bench.castShadow = true;
    bench.receiveShadow = true;
    desk.add(bench);

    for (const bx of [-0.78, 0.78]) {
      const bLeg = new THREE.Mesh(cylGeo, matSteel);
      bLeg.scale.set(0.026, 0.34, 0.026);
      bLeg.position.set(bx, 0.17, 0.42);
      desk.add(bLeg);
    }

    if (withNotebooks) {
      for (const nx of [-0.45, 0.45]) {
        const nb = new THREE.Mesh(boxGeo, matNotebook);
        nb.scale.set(0.36, 0.018, 0.26);
        nb.position.set(nx, 0.682, -0.18);
        nb.rotation.y = (nx < 0 ? 1 : -1) * 0.05;
        desk.add(nb);
        // Resting yellow pencil next to notebook
        const pen = new THREE.Mesh(cylGeo, matPencil);
        pen.scale.set(0.012, 0.18, 0.012);
        pen.rotation.z = Math.PI / 2;
        pen.rotation.y = nx < 0 ? -0.35 : 0.35;
        pen.position.set(nx + (nx < 0 ? 0.22 : -0.22), 0.688, -0.16);
        desk.add(pen);
      }
    }

    // Subtle warm golden seat-spot indicator on the TWO FRONT OPEN HERO DESKS so users see where characters can sit!
    if (isHeroOpenDesk) {
      for (const sx of [-0.45, 0.45]) {
        const rMat = regMat(
          new THREE.MeshBasicMaterial({
            color: 0xfde047,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
          })
        );
        const ring = new THREE.Mesh(ringGeo, rMat);
        ring.position.set(sx, 0.39, 0.42);
        desk.add(ring);
        heroSeatIndicators.push({ ring, mat: rMat, x: x + sx, z: z + 0.42 });
      }
    }

    group.add(desk);
    return desk;
  };

  // ---------------------------------------------------------------------------
  // 4. HELPER: BUILD LIFELIKE ARTICULATED SEATED STUDENT & TEACHER
  // ---------------------------------------------------------------------------
  const students: ClassroomStudentRig[] = [];
  const backpackColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xec4899, 0x8b5cf6];

  const buildSeatedStudent = (opts: {
    x: number;
    z: number;
    role: ClassroomStudentRig["role"];
    phase: number;
    isGirl: boolean;
    skinTan?: boolean;
    backpackIdx: number;
    buddySide?: -1 | 1;
  }): void => {
    const root = new THREE.Group();
    root.position.set(opts.x, 0.38, opts.z);
    // Face chalkboard (-Z)
    const baseYaw = Math.PI;
    root.rotation.y = baseYaw;

    const skinMat = opts.skinTan ? matSkinTan : matSkinWarm;

    // Seated legs bent forward resting under the desk
    for (const lx of [-0.075, 0.075]) {
      const thigh = new THREE.Mesh(cylGeo, matUniformNavy);
      thigh.scale.set(0.048, 0.24, 0.048);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(lx, 0.055, 0.12);
      const shin = new THREE.Mesh(cylGeo, skinMat);
      shin.scale.set(0.038, 0.26, 0.038);
      shin.position.set(lx, -0.07, 0.23);
      const shoe = new THREE.Mesh(boxGeo, matShoe);
      shoe.scale.set(0.085, 0.055, 0.13);
      shoe.position.set(lx, -0.2, 0.26);
      root.add(thigh, shin, shoe);
    }

    const body = new THREE.Group();
    body.position.y = 0.06;

    // Uniform skirt/shorts + crisp white Khmer school shirt
    const lower = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.115, opts.isGirl ? 0.155 : 0.12, 0.14, 10)),
      matUniformNavy
    );
    lower.position.y = 0.04;
    const torso = new THREE.Mesh(
      regGeo(new THREE.CylinderGeometry(0.12, 0.11, 0.31, 10)),
      matUniformWhite
    );
    torso.position.y = 0.24;
    torso.castShadow = true;
    body.add(lower, torso);

    // Colorful backpack hanging behind chair back
    const bp = new THREE.Mesh(
      boxGeo,
      regMat(
        new THREE.MeshStandardMaterial({
          color: backpackColors[opts.backpackIdx % backpackColors.length],
          roughness: 0.72,
        })
      )
    );
    bp.scale.set(0.2, 0.24, 0.09);
    bp.position.set(0, 0.23, -0.14);
    body.add(bp);

    // Articulated arms
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.15, 0.35, 0);
    const lSleeve = new THREE.Mesh(cylGeo, matUniformWhite);
    lSleeve.scale.set(0.036, 0.22, 0.036);
    lSleeve.position.y = -0.11;
    const lHand = new THREE.Mesh(sphereGeo, skinMat);
    lHand.scale.setScalar(0.036);
    lHand.position.y = -0.22;
    leftArm.add(lSleeve, lHand);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.15, 0.35, 0);
    const rSleeve = new THREE.Mesh(cylGeo, matUniformWhite);
    rSleeve.scale.set(0.036, 0.22, 0.036);
    rSleeve.position.y = -0.11;
    const rHand = new THREE.Mesh(sphereGeo, skinMat);
    rHand.scale.setScalar(0.036);
    rHand.position.y = -0.22;
    rightArm.add(rSleeve, rHand);

    let pencilPivot: THREE.Group | undefined;
    if (opts.role === "write") {
      pencilPivot = new THREE.Group();
      pencilPivot.position.set(0, -0.22, 0.03);
      const pencil = new THREE.Mesh(cylGeo, matPencil);
      pencil.scale.set(0.011, 0.16, 0.011);
      pencil.rotation.x = Math.PI * 0.32;
      pencilPivot.add(pencil);
      rightArm.add(pencilPivot);
    }

    let bookPivot: THREE.Group | undefined;
    if (opts.role === "read") {
      bookPivot = new THREE.Group();
      bookPivot.position.set(0, 0.26, 0.24);
      const cover = new THREE.Mesh(boxGeo, regMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.7 })));
      cover.scale.set(0.28, 0.2, 0.025);
      const page = new THREE.Mesh(boxGeo, matNotebook);
      page.scale.set(0.25, 0.17, 0.028);
      page.position.z = 0.008;
      bookPivot.rotation.x = -0.32;
      bookPivot.add(cover, page);
      body.add(bookPivot);
    }

    // Expressive head with blinking eyes & cute hair buns for girls
    const head = new THREE.Group();
    head.position.y = 0.52;
    const skull = new THREE.Mesh(sphereGeo, skinMat);
    skull.scale.setScalar(0.135);
    skull.castShadow = true;
    const hair = new THREE.Mesh(
      regGeo(new THREE.SphereGeometry(0.142, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.6)),
      matHairDark
    );
    hair.position.y = 0.018;
    const leftEye = new THREE.Mesh(sphereGeo, matEyeDark);
    leftEye.scale.setScalar(0.019);
    leftEye.position.set(-0.045, 0.01, 0.122);
    const rightEye = new THREE.Mesh(sphereGeo, matEyeDark);
    rightEye.scale.setScalar(0.019);
    rightEye.position.set(0.045, 0.01, 0.122);
    head.add(skull, hair, leftEye, rightEye);

    if (opts.isGirl) {
      const bunL = new THREE.Mesh(sphereGeo, matHairDark);
      bunL.scale.setScalar(0.052);
      bunL.position.set(-0.12, -0.02, -0.05);
      const bunR = new THREE.Mesh(sphereGeo, matHairDark);
      bunR.scale.setScalar(0.052);
      bunR.position.set(0.12, -0.02, -0.05);
      head.add(bunL, bunR);
    }

    body.add(leftArm, rightArm, head);
    root.add(body);
    group.add(root);

    students.push({
      root,
      body,
      head,
      leftArm,
      rightArm,
      leftEye,
      rightEye,
      pencilPivot,
      bookPivot,
      role: opts.role,
      phase: opts.phase,
      baseYaw,
      x: opts.x,
      z: opts.z,
      greetTargetBlend: 0,
      buddySide: opts.buddySide,
    });
  };

  // Build 3 Rows of Classroom Desks!
  // Row 1 (Back, z = -2.75): 4 double desks — ALL 8 seats filled with studying students
  const backX = [-4.6, -1.65, 1.65, 4.6];
  const roleCycle: ClassroomStudentRig["role"][] = ["write", "read", "raise_hand", "listen", "whisper_buddy"];
  let sIdx = 0;
  for (const dx of backX) {
    buildStudyDesk(dx, -2.75, false, true);
    for (const side of [-0.45, 0.45] as const) {
      const role = roleCycle[sIdx % roleCycle.length];
      buildSeatedStudent({
        x: dx + side,
        z: -2.75 + 0.42,
        role,
        phase: sIdx * 0.91,
        isGirl: sIdx % 2 === 1,
        skinTan: sIdx % 3 === 0,
        backpackIdx: sIdx,
        buddySide: side < 0 ? 1 : -1,
      });
      sIdx += 1;
    }
  }

  // Row 2 (Middle, z = -0.65): 4 double desks — 6 students studying (inner-center seats stay visually breathable)
  const midX = [-4.6, -1.65, 1.65, 4.6];
  for (let i = 0; i < midX.length; i += 1) {
    const dx = midX[i];
    buildStudyDesk(dx, -0.65, false, true);
    for (const side of [-0.45, 0.45] as const) {
      const role = roleCycle[(sIdx + 1) % roleCycle.length];
      buildSeatedStudent({
        x: dx + side,
        z: -0.65 + 0.42,
        role,
        phase: sIdx * 1.13,
        isGirl: sIdx % 2 === 0,
        skinTan: sIdx % 4 === 1,
        backpackIdx: sIdx + 2,
        buddySide: side < 0 ? 1 : -1,
      });
      sIdx += 1;
    }
  }

  // Row 3 (Front, z = 1.45):
  // - Outer desks (-4.6, 4.6) occupied by 4 studying students (total = 20 students? Wait: 8+8+4 = 20!)
  // - Center-left (-1.65) and Center-right (1.65) are WIDE OPEN HERO DESKS where the user's characters sit and study!
  for (const dx of [-4.6, 4.6]) {
    buildStudyDesk(dx, 1.45, false, true);
    buildSeatedStudent({
      x: dx - 0.45,
      z: 1.45 + 0.42,
      role: dx < 0 ? "write" : "raise_hand",
      phase: sIdx * 0.77,
      isGirl: dx < 0,
      backpackIdx: sIdx,
    });
    sIdx += 1;
    buildSeatedStudent({
      x: dx + 0.45,
      z: 1.45 + 0.42,
      role: dx < 0 ? "read" : "listen",
      phase: sIdx * 0.85,
      isGirl: dx > 0,
      backpackIdx: sIdx + 1,
    });
    sIdx += 1;
  }

  // HERO OPEN STUDY DESKS (front center, clear golden seat rings!)
  buildStudyDesk(-1.65, 1.45, true, true);
  buildStudyDesk(1.65, 1.45, true, true);

  // Welcoming Expressive Teacher standing on the raised dais near chalkboard
  const teacherRoot = new THREE.Group();
  teacherRoot.position.set(0.75, 0.22, -4.7);
  const teacherBody = new THREE.Group();
  teacherBody.position.y = 0.62;
  const tSkirt = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.16, 0.22, 0.62, 12)),
    matUniformNavy
  );
  tSkirt.position.y = -0.25;
  const tTorso = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.17, 0.14, 0.46, 12)),
    matTeacherBlue
  );
  tTorso.position.y = 0.26;
  tTorso.castShadow = true;
  teacherBody.add(tSkirt, tTorso);

  const tLeftArm = new THREE.Group();
  tLeftArm.position.set(-0.21, 0.42, 0);
  const tlMesh = new THREE.Mesh(cylGeo, matTeacherBlue);
  tlMesh.scale.set(0.044, 0.34, 0.044);
  tlMesh.position.y = -0.17;
  const tlHand = new THREE.Mesh(sphereGeo, matSkinWarm);
  tlHand.scale.setScalar(0.042);
  tlHand.position.y = -0.34;
  // Lesson textbook in teacher's left hand
  const tBook = new THREE.Mesh(boxGeo, regMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.72 })));
  tBook.scale.set(0.24, 0.3, 0.04);
  tBook.position.set(-0.04, -0.3, 0.09);
  tBook.rotation.x = 0.5;
  tLeftArm.add(tlMesh, tlHand, tBook);

  const tRightArm = new THREE.Group();
  tRightArm.position.set(0.21, 0.42, 0);
  const trMesh = new THREE.Mesh(cylGeo, matTeacherBlue);
  trMesh.scale.set(0.044, 0.34, 0.044);
  trMesh.position.y = -0.17;
  const trHand = new THREE.Mesh(sphereGeo, matSkinWarm);
  trHand.scale.setScalar(0.042);
  trHand.position.y = -0.34;
  // Wooden chalkboard pointer stick!
  const pointer = new THREE.Mesh(cylGeo, matBrass);
  pointer.scale.set(0.012, 0.56, 0.012);
  pointer.position.set(0, -0.58, 0.14);
  pointer.rotation.x = -0.55;
  tRightArm.add(trMesh, trHand, pointer);

  const tHead = new THREE.Group();
  tHead.position.y = 0.68;
  const tSkull = new THREE.Mesh(sphereGeo, matSkinWarm);
  tSkull.scale.setScalar(0.175);
  tSkull.castShadow = true;
  const tHair = new THREE.Mesh(
    regGeo(new THREE.SphereGeometry(0.184, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    matHairDark
  );
  tHair.position.y = 0.025;
  const tBun = new THREE.Mesh(sphereGeo, matHairDark);
  tBun.scale.setScalar(0.08);
  tBun.position.set(0, 0.04, -0.17);
  const tEyeL = new THREE.Mesh(sphereGeo, matEyeDark);
  tEyeL.scale.setScalar(0.022);
  tEyeL.position.set(-0.056, 0.014, 0.16);
  const tEyeR = new THREE.Mesh(sphereGeo, matEyeDark);
  tEyeR.scale.setScalar(0.022);
  tEyeR.position.set(0.056, 0.014, 0.16);
  tHead.add(tSkull, tHair, tBun, tEyeL, tEyeR);

  teacherBody.add(tLeftArm, tRightArm, tHead);
  teacherRoot.add(teacherBody);
  group.add(teacherRoot);

  // ---------------------------------------------------------------------------
  // 5. SUNLIT ATMOSPHERE: DIAGONAL WINDOW SUNBEAMS & FLOATING CHALK DUST MOTES
  // ---------------------------------------------------------------------------
  for (const wz of [-4.0, -0.8, 2.4]) {
    buildMountainSunbeamShaft(group, propHelpers, {
      x: -4.4,
      y: 2.35,
      z: wz,
      width: 2.2,
      height: 7.4,
      rotZ: -0.78,
      color: 0xfff3c4,
      opacity: 0.085,
      phase: wz * 0.4 + 0.5,
    });
  }

  const dustMotes: DustMote[] = [];
  for (let i = 0; i < 24; i += 1) {
    const dm = new THREE.Mesh(sphereGeo, matDust);
    const bx = -6.8 + ((i * 1.37) % 10.2);
    const by = 0.9 + ((i * 0.71) % 3.4);
    const bz = -4.2 + ((i * 1.19) % 6.8);
    dm.scale.setScalar(0.028 + (i % 3) * 0.012);
    dm.position.set(bx, by, bz);
    group.add(dm);
    dustMotes.push({
      mesh: dm,
      baseX: bx,
      baseY: by,
      baseZ: bz,
      phase: i * 0.63,
      speed: 0.42 + (i % 4) * 0.12,
    });
  }

  // Dynamic proximity state (detects when user characters sit at the front desks!)
  let frontSeatOccupied = false;
  let nearestHumanX = 0;

  const updateProximity = (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    _wallTimeSec: number
  ): void => {
    let anyNearFront = false;
    let bestDist = Infinity;
    for (let i = 0; i < humans.length; i += 1) {
      const h = humans[i];
      if (Math.abs(h.x) <= 3.0 && h.z >= 0.9 && h.z <= 2.9) {
        anyNearFront = true;
        const d = Math.hypot(h.x, h.z - 1.85);
        if (d < bestDist) {
          bestDist = d;
          nearestHumanX = h.x;
        }
      }
    }
    frontSeatOccupied = anyNearFront;

    // Brighten the golden open-seat indicator rings softly when a character walks toward them
    for (let s = 0; s < heroSeatIndicators.length; s += 1) {
      const hs = heroSeatIndicators[s];
      let close = false;
      for (let i = 0; i < humans.length; i += 1) {
        const h = humans[i];
        if (Math.hypot(h.x - hs.x, h.z - hs.z) < 0.72) {
          close = true;
          break;
        }
      }
      hs.mat.opacity = close ? 0.92 : 0.42;
      hs.ring.scale.setScalar(close ? 1.12 : 0.95);
    }
  };

  const update = (timeSec: number): void => {
    // 1. Spinning ceiling fans
    for (let i = 0; i < fanRotors.length; i += 1) {
      fanRotors[i].rotation.y = timeSec * (5.2 + i * 0.45);
    }

    // 2. Live analog classroom clock hands
    const secAngle = -timeSec * 0.45;
    secHandPivot.rotation.z = secAngle;
    minHandPivot.rotation.z = -1.1 + secAngle / 60;
    hourHandPivot.rotation.z = -4.2 + secAngle / 720;

    // 3. Slowly rotating globe & gently waving Cambodian flag & outdoor trees
    globeBall.rotation.y = timeSec * 0.35;
    flagPivot.rotation.y = Math.sin(timeSec * 2.1) * 0.14;
    flagCloth.rotation.y = Math.sin(timeSec * 3.1 + 0.6) * 0.08;
    for (let i = 0; i < outsideTrees.length; i += 1) {
      outsideTrees[i].rotation.z = Math.sin(timeSec * 0.85 + i * 1.4) * 0.032;
    }

    // 4. Floating sunlit chalk dust motes
    for (let i = 0; i < dustMotes.length; i += 1) {
      const dm = dustMotes[i];
      dm.mesh.position.x = dm.baseX + Math.sin(timeSec * dm.speed + dm.phase) * 0.22;
      dm.mesh.position.y = dm.baseY + Math.cos(timeSec * dm.speed * 0.78 + dm.phase) * 0.18;
    }

    // 5. Expressive Teacher pointing at chalkboard & warmly acknowledging seated students
    const teachWalk = Math.sin(timeSec * 0.34) * 0.72;
    teacherRoot.position.x = 0.65 + teachWalk;
    const lookAtFront = frontSeatOccupied ? Math.max(-0.5, Math.min(0.5, (nearestHumanX - teacherRoot.position.x) * 0.14)) : Math.sin(timeSec * 0.55) * 0.38;
    teacherRoot.rotation.y = lookAtFront;
    teacherBody.position.y = 0.62 + Math.sin(timeSec * 2.1) * 0.014;
    tHead.rotation.x = Math.sin(timeSec * 1.35) * 0.09;
    tHead.rotation.y = Math.sin(timeSec * 0.8) * 0.16;
    tRightArm.rotation.x = -1.35 + Math.sin(timeSec * 1.9) * 0.28;
    tRightArm.rotation.z = -0.25 + Math.cos(timeSec * 1.4) * 0.22;
    tLeftArm.rotation.x = -0.58 + Math.sin(timeSec * 1.2) * 0.08;
    tLeftArm.rotation.z = 0.22;

    // 6. All 20 seated studying students with lifelike individualized study motions!
    for (let i = 0; i < students.length; i += 1) {
      const st = students[i];
      const t = timeSec + st.phase;

      // Subtle breathing bob
      st.body.position.y = 0.06 + Math.sin(t * 2.0) * 0.009;

      // Natural blinking every ~4 seconds
      const blinkCycle = (t * 0.28 + (i % 5) * 0.17) % 1;
      const eyeScaleY = blinkCycle > 0.94 ? 0.15 : 1.0;
      st.leftEye.scale.y = 0.019 * eyeScaleY;
      st.rightEye.scale.y = 0.019 * eyeScaleY;

      if (st.role === "write") {
        const scribble = Math.sin(t * 7.2);
        const lookUp = Math.sin(t * 0.65) > 0.65;
        st.body.rotation.x = lookUp ? 0.06 : 0.24;
        st.head.rotation.x = lookUp ? -0.14 : 0.34;
        st.head.rotation.y = Math.sin(t * 0.8) * 0.08;
        st.leftArm.rotation.x = -0.82;
        st.leftArm.rotation.z = 0.22;
        st.rightArm.rotation.x = -0.92 + scribble * 0.06;
        st.rightArm.rotation.z = -0.18 + Math.cos(t * 5.8) * 0.1;
        if (st.pencilPivot) {
          st.pencilPivot.rotation.z = scribble * 0.14;
        }
      } else if (st.role === "read") {
        st.body.rotation.x = 0.12 + Math.sin(t * 1.1) * 0.03;
        st.head.rotation.x = 0.18 + Math.sin(t * 1.6) * 0.06;
        st.head.rotation.y = Math.sin(t * 1.05) * 0.18;
        st.leftArm.rotation.x = -1.05;
        st.leftArm.rotation.z = 0.28;
        st.rightArm.rotation.x = -1.05;
        st.rightArm.rotation.z = -0.28;
        if (st.bookPivot) {
          st.bookPivot.rotation.z = Math.sin(t * 0.9) * 0.04;
        }
      } else if (st.role === "raise_hand") {
        const handUpWave = Math.sin(t * 0.55);
        const raising = handUpWave > -0.15;
        st.body.rotation.x = raising ? -0.02 + Math.sin(t * 4.2) * 0.02 : 0.14;
        st.head.rotation.x = raising ? -0.12 : 0.15;
        st.head.rotation.y = Math.sin(t * 0.7) * 0.12;
        st.leftArm.rotation.x = -0.78;
        st.leftArm.rotation.z = 0.16;
        if (raising) {
          st.rightArm.rotation.x = -2.85 + Math.sin(t * 5.5) * 0.08;
          st.rightArm.rotation.z = -0.18;
        } else {
          st.rightArm.rotation.x = -0.88 + Math.sin(t * 5.2) * 0.05;
          st.rightArm.rotation.z = -0.16;
        }
      } else if (st.role === "whisper_buddy") {
        const turnWave = Math.sin(t * 0.62);
        const chatting = turnWave > 0.35;
        const dir = st.buddySide ?? 1;
        st.body.rotation.x = 0.1;
        st.head.rotation.y = chatting ? dir * 0.62 : Math.sin(t * 0.75) * 0.1;
        st.head.rotation.x = chatting ? 0.08 + Math.sin(t * 6.0) * 0.04 : 0.12;
        st.leftArm.rotation.x = -0.78;
        st.leftArm.rotation.z = 0.2;
        st.rightArm.rotation.x = chatting ? -1.45 : -0.85;
        st.rightArm.rotation.z = -0.18;
      } else {
        // Attentive listener nodding along with teacher
        st.body.rotation.x = 0.06;
        st.head.rotation.x = Math.sin(t * 2.2) * 0.09 - 0.04;
        st.head.rotation.y = Math.sin(t * 0.62) * 0.16;
        st.leftArm.rotation.x = -0.72;
        st.leftArm.rotation.z = 0.2;
        st.rightArm.rotation.x = -0.72;
        st.rightArm.rotation.z = -0.2;
      }
    }
  };

  const dispose = (): void => {
    for (const g of ownGeos) g.dispose();
    for (const m of ownMats) m.dispose();
    for (const t of ownTexs) t.dispose();
  };

  return { update, updateProximity, dispose };
}
