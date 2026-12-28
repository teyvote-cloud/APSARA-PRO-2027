import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerPchumBenController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface PchumBenAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

function createVihearBannerTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 144;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 768, 144);
    grad.addColorStop(0, "#7c2d12");
    grad.addColorStop(0.5, "#b45309");
    grad.addColorStop(1, "#7c2d12");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 144);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 752, 128);
    ctx.fillStyle = "#fef9c3";
    ctx.font = "bold 46px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ពិធីបុណ្យភ្ជុំបិណ្ឌ", 384, 56);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("ឧទ្ទិសកុសលដល់បុព្វការីជន · ១៥ ថ្ងៃ (ខែភទ្របទ)", 384, 104);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createFifteenDaysBoardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fffbeb";
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 498, 370);
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 472, 344);

    ctx.fillStyle = "#92400e";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("បុណ្យភ្ជុំបិណ្ឌ · ខែភទ្របទ", 256, 62);
    ctx.fillStyle = "#b45309";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("រយៈពេល ១៥ ថ្ងៃ (១រោច - ១៥រោច)", 256, 98);

    const rows = [
      { tag: "ថ្ងៃ ១–១៤", title: "កាន់បិណ្ឌ & បោះបាយបិណ្ឌពេលព្រលឹម", col: "#b45309" },
      { tag: "ថ្ងៃទី ១៥", title: "ភ្ជុំបិណ្ឌធំ (រាប់បាត្រ & វេរចង្ហាន់)", col: "#b91c1c" },
      { tag: "កុសលផល", title: "ឧទ្ទិសកុសលដល់បុព្វការីជន", col: "#0f766e" },
    ];
    rows.forEach((r, idx) => {
      const y = 146 + idx * 72;
      ctx.fillStyle = r.col;
      ctx.fillRect(34, y - 22, 126, 48);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(r.tag, 97, y + 8);
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 19px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(r.title, 174, y + 8);
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createTempleCourtyardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#d8c8ae";
    ctx.fillRect(0, 0, 512, 512);
    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 248, col: "#92400e" },
      { r: 236, col: "#d97706" },
      { r: 222, col: "#e5d7bf" },
      { r: 150, col: "#b45309" },
      { r: 138, col: "#eadec8" },
      { r: 74, col: "#d97706" },
      { r: 62, col: "#f5e9d3" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    // Sandstone tile radial seams representing the clockwise circumambulation path (បទក្សិណ)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "rgba(120, 72, 24, 0.25)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      ctx.rotate((Math.PI * 2) / 24);
      ctx.beginPath();
      ctx.moveTo(74, 0);
      ctx.lineTo(222, 0);
      ctx.stroke();
    }
    ctx.restore();
    // Subtle aged stone grain
    for (let i = 0; i < 380; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(100, 68, 36, 0.08)" : "rgba(255, 248, 228, 0.1)";
      ctx.fillRect((i * 83) % 512, (i * 137) % 512, 3, 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createDawnGrassTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#3c6134";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 620; i += 1) {
      ctx.fillStyle = i % 3 === 0 ? "#48743d" : i % 3 === 1 ? "#31522b" : "#568247";
      ctx.fillRect((i * 47) % 256, (i * 83) % 256, 4, 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  return tex;
}

/**
 * Animated 3D Khmer Pchum Ben Festival Stage (`khmer_pchum_ben`)
 * "បុណ្យភ្ជុំបិណ្ឌ: ពិធីបុណ្យឧទ្ទិសកុសលដល់បុព្វការីជន រយៈពេល ១៥ ថ្ងៃ ក្នុងខែភទ្របទ"
 * Serene Pheaktrabot pre-dawn pagoda courtyard with Vihear temple, ancestral stupas,
 * Bay Ben rice-ball offering stations, monk alms & Num Ansom table, 15-day signboard,
 * swinging temple bell, sacred Bodhi tree, and lotus merit pond with floating lanterns.
 * Central courtyard (`x ∈ [-2.4, 2.4], z ∈ [-1.6, 1.8]`) remains wide open.
 */
export function buildKhmerPchumBenStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerPchumBenController {
  const { trackGeo, trackMat, trackTex } = helpers;
  const regTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);

  const anchors: PchumBenAnchor[] = [];
  const boosts = new Map<string, number>();
  const boost = (id: string, until: number) => boosts.set(id, until);
  const isBoosted = (id: string, t: number) => (boosts.get(id) ?? -10) > t;

  const registerAnchor = (
    id: string,
    labelKm: string,
    actionKm: string,
    kind: StageInteractiveHit["kind"],
    x: number,
    z: number,
    radius: number
  ) => {
    anchors.push({ id, labelKm, actionKm, kind, x, z, radius, onTrigger: (t) => boost(id, t + 4.2) });
  };

  // Shared PBR Materials
  const matGold = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.85 }));
  const matGoldSoft = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.36, metalness: 0.68 }));
  const matBronze = trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.34, metalness: 0.72 }));
  const matRed = trackMat(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.56 }));
  const matSaffron = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.54 }));
  const matTerracotta = trackMat(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.66 }));
  const matWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.52 }));
  const matRice = trackMat(new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.75 }));
  const matStone = trackMat(new THREE.MeshStandardMaterial({ color: 0xc2b59b, roughness: 0.85 }));
  const matWoodDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b2614, roughness: 0.68 }));
  const matWoodWarm = trackMat(new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.58 }));
  const matLeaf = trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.68 }));
  const matLeafLight = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 }));
  const matLotus = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.42 }));
  const matPondWater = trackMat(new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.14, metalness: 0.3, transparent: true, opacity: 0.86 }));
  const matHill = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.95 }));
  const matLanternGlow = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.05, roughness: 0.25 }));
  const matSanctuaryGlow = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.85 }));
  const matFlame = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const matSmoke = trackMat(new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.34 }));
  const matPetal = trackMat(new THREE.MeshBasicMaterial({ color: 0xfce7f3, side: THREE.DoubleSide }));

  // ---------------------------------------------------------------------------
  // 1. EXPANSIVE DAWN GROUND, DISTANT MISTY HILLS & WALKABLE COURTYARD PLAZA
  // ---------------------------------------------------------------------------
  const grassTex = regTex(createDawnGrassTex());
  const groundMat = trackMat(new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9 }));
  const ground = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(36, 48)), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const hillCoords: Array<[number, number, number, number]> = [
    [-16, -24, 14, 7.2],
    [0, -27, 19, 8.8],
    [16, -24, 15, 7.4],
    [-25, -14, 11, 5.5],
    [25, -14, 11, 5.5],
  ];
  hillCoords.forEach(([x, z, r, h]) => {
    const hill = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(r, h, 9)), matHill);
    hill.position.set(x, h * 0.45, z);
    hill.scale.set(1.3, 1, 0.72);
    group.add(hill);
  });

  // Circular sandstone pagoda circumambulation courtyard (wide open center!)
  const courtTex = regTex(createTempleCourtyardTex());
  const courtMat = trackMat(new THREE.MeshStandardMaterial({ map: courtTex, roughness: 0.76 }));
  const courtyard = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.5, 4.68, 0.06, 48)), courtMat);
  courtyard.position.set(0, 0.03, -0.3);
  courtyard.receiveShadow = true;
  group.add(courtyard);

  const courtRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(4.55, 0.075, 8, 48)), matGoldSoft);
  courtRim.rotation.x = Math.PI / 2;
  courtRim.position.set(0, 0.06, -0.3);
  group.add(courtRim);

  // Entry stone walkway leading straight into the pagoda courtyard
  const walk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.03, 3.8)), matStone);
  walk.position.set(0, 0.035, 4.85);
  walk.receiveShadow = true;
  group.add(walk);

  // ---------------------------------------------------------------------------
  // 2. GRAND PAGODA VIHEAR (`ព្រះវិហារវត្ត`) WITH WARM DAWN SANCTUARY LIGHT
  // ---------------------------------------------------------------------------
  const vihear = new THREE.Group();
  vihear.position.set(0, 0, -6.2);
  const vBase1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 0.46, 4.2)), matStone);
  vBase1.position.y = 0.23;
  vBase1.receiveShadow = true;
  const vBase2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.9, 0.42, 3.4)), matGoldSoft);
  vBase2.position.y = 0.65;
  const vBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.2, 2.55, 2.85)), matWhite);
  vBody.position.y = 2.1;
  vBody.castShadow = true;
  // Glowing golden inner sanctuary doorway
  const vDoorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 1.92, 0.14)), matGold);
  vDoorFrame.position.set(0, 1.82, 1.44);
  const vDoorGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 1.65, 0.08)), matSanctuaryGlow);
  vDoorGlow.position.set(0, 1.72, 1.49);
  // Decorative golden side pilasters
  for (const px of [-2.35, -1.25, 1.25, 2.35]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 2.55, 8)), matGold);
    col.position.set(px, 2.1, 1.45);
    vihear.add(col);
  }
  // Ornate multi-tier terracotta gable roof
  const vRoof1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(4.4, 1.55, 4)), matTerracotta);
  vRoof1.rotation.y = Math.PI / 4;
  vRoof1.scale.set(1.26, 1, 0.85);
  vRoof1.position.y = 4.15;
  const vRoof2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.15, 1.42, 4)), matTerracotta);
  vRoof2.rotation.y = Math.PI / 4;
  vRoof2.scale.set(1.18, 1, 0.82);
  vRoof2.position.y = 5.05;
  const vGable = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.85, 1.35, 4)), matGold);
  vGable.rotation.y = Math.PI / 4;
  vGable.scale.set(1.1, 1, 0.65);
  vGable.position.y = 5.95;
  const vSpire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.16, 1.25, 8)), matGold);
  vSpire.position.y = 7.0;
  // Banner on temple front frieze
  const bannerTex = regTex(createVihearBannerTex());
  const bannerMat = trackMat(new THREE.MeshBasicMaterial({ map: bannerTex }));
  const banner = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.6, 0.86)), bannerMat);
  banner.position.set(0, 3.28, 1.54);
  vihear.add(vBase1, vBase2, vBody, vDoorFrame, vDoorGlow, vRoof1, vRoof2, vGable, vSpire, banner);
  group.add(vihear);
  registerAnchor("pb_vihear", "ព្រះវិហារភ្ជុំបិណ្ឌ", "ចូលក្រាបថ្វាយបង្គំព្រះ និងឧទ្ទិសកុសលដល់បុព្វការីជន!", "tree", 0, -6.2, 2.1);

  // ---------------------------------------------------------------------------
  // 3. TWIN ANCESTRAL MEMORIAL STUPAS (`ចេតិយបុព្វការីជន`)
  // ---------------------------------------------------------------------------
  const buildStupa = (sx: number, sz: number, id: string) => {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.42, 1.55)), matStone);
    base.position.y = 0.21;
    base.castShadow = true;
    const tier1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.58, 0.72, 0.75, 12)), matGoldSoft);
    tier1.position.y = 0.78;
    const bell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.56, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65)), matGold);
    bell.position.y = 1.25;
    const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 1.45, 10)), matGold);
    spire.position.y = 2.38;
    // Small glowing candle offering in front of stupa
    const candle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 6)), matRice);
    candle.position.set(0, 0.52, 0.68);
    const flame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.035, 0.11, 6)), matFlame);
    flame.position.set(0, 0.68, 0.68);
    sg.add(base, tier1, bell, spire, candle, flame);
    group.add(sg);
    registerAnchor(id, "ចេតិយបុព្វការីជន", "អុជធូប-ទៀន ថ្វាយផ្កាឧទ្ទិសកុសលដល់បុព្វការីជន!", "tree", sx, sz, 1.15);
    return flame;
  };
  const stupaFlames = [
    buildStupa(-5.15, -4.25, "pb_stupa_left"),
    buildStupa(5.15, -4.25, "pb_stupa_right"),
  ];

  // ---------------------------------------------------------------------------
  // 4. 4 ANIMATED BAY BEN RICE-BALL OFFERING STATIONS (`ទីបោះបាយបិណ្ឌ`)
  // ---------------------------------------------------------------------------
  const bayBenPuffs: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; id: string; phase: number }> = [];
  const bayBenCoords: Array<[string, number, number]> = [
    ["pb_bay_ben_0", -2.35, -2.55],
    ["pb_bay_ben_1", 2.35, -2.55],
    ["pb_bay_ben_2", -2.85, -0.25],
    ["pb_bay_ben_3", 2.85, -0.25],
  ];
  bayBenCoords.forEach(([id, bx, bz], idx) => {
    const bg = new THREE.Group();
    bg.position.set(bx, 0.06, bz);
    const ped = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 0.52, 10)), matStone);
    ped.position.y = 0.26;
    const tray = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.22, 0.14, 12)), matGold);
    tray.position.y = 0.58;
    // Pyramid of white Bay Ben sticky-rice balls!
    for (let r = 0; r < 5; r += 1) {
      const a = (r / 5) * Math.PI * 2;
      const ball = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 6)), matRice);
      ball.position.set(Math.cos(a) * 0.14, 0.69, Math.sin(a) * 0.14);
      bg.add(ball);
    }
    const topBall = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 8, 6)), matRice);
    topBall.position.set(0, 0.8, 0);
    // Warm candle on edge
    const fl = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.03, 0.1, 6)), matFlame);
    fl.position.set(0.24, 0.72, 0.14);
    bg.add(ped, tray, topBall, fl);
    group.add(bg);
    registerAnchor(id, "ថាសបាយបិណ្ឌ", "បោះបាយបិណ្ឌជុំវិញព្រះវិហារពេលព្រលឹមឧទ្ទិសកុសល!", "tree", bx, bz, 0.85);

    // Floating symbolic tossed Bay Ben sparkle/ball
    const tossed = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 6, 5)), matRice);
    group.add(tossed);
    bayBenPuffs.push({ mesh: tossed, baseX: bx, baseZ: bz, id, phase: idx * 0.25 });
  });

  // ---------------------------------------------------------------------------
  // 5. 15-DAY PCHUM BEN SIGNBOARD (`ក្ដារបង្ហាញ ១៥ ថ្ងៃបុណ្យភ្ជុំបិណ្ឌ`)
  // ---------------------------------------------------------------------------
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-4.15, 0, -1.95);
  boardGroup.rotation.y = 0.52;
  for (const px of [-0.95, 0.95]) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.08, 2.3, 8)), matWoodDark);
    post.position.set(px, 1.15, 0);
    boardGroup.add(post);
  }
  const boardFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 1.56, 0.12)), matWoodWarm);
  boardFrame.position.set(0, 1.58, 0);
  const boardTex = regTex(createFifteenDaysBoardTex());
  const boardMat = trackMat(new THREE.MeshBasicMaterial({ map: boardTex }));
  const boardFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.96, 1.44)), boardMat);
  boardFace.position.set(0, 1.58, 0.07);
  const bRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.55, 0.18, 0.55)), matTerracotta);
  bRoof.position.set(0, 2.44, 0);
  const bSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.45, 4)), matGold);
  bSpire.rotation.y = Math.PI / 4;
  bSpire.position.set(0, 2.74, 0);
  boardGroup.add(boardFrame, boardFace, bRoof, bSpire);
  group.add(boardGroup);
  registerAnchor("pb_fifteen_days_board", "ក្ដារបង្ហាញ ១៥ ថ្ងៃបុណ្យភ្ជុំបិណ្ឌ", "អានអត្ថន័យកាន់បិណ្ឌ ១៤ ថ្ងៃ & ភ្ជុំបិណ្ឌធំ ថ្ងៃទី១៥!", "tree", -4.15, -1.95, 1.25);

  // ---------------------------------------------------------------------------
  // 6. MONK ALMS BOWLS, NUM ANSOM & INCENSE ALTAR (`តុរាប់បាត្រ & នំអន្សម`)
  // ---------------------------------------------------------------------------
  const almsTable = new THREE.Group();
  almsTable.position.set(3.25, 0.06, -2.05);
  almsTable.rotation.y = -0.38;
  const tblBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.62, 0.72)), matRed);
  tblBase.position.y = 0.31;
  tblBase.castShadow = true;
  const tblTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.88, 0.08, 0.82)), matGold);
  tblTop.position.y = 0.64;
  // Golden monk alms bowls (`បាត្រព្រះសង្ឃ`)
  for (const ax of [-0.55, 0.0, 0.55]) {
    const bowl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7)), matBronze);
    bowl.position.set(ax, 0.8, -0.05);
    const lid = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.45)), matGold);
    lid.position.set(ax, 0.82, -0.05);
    almsTable.add(bowl, lid);
  }
  // Banana-leaf Num Ansom cylinders (`នំអន្សម`)
  for (const nx of [-0.32, 0.32]) {
    const ansom = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.28, 8)), matLeafLight);
    ansom.rotation.z = Math.PI / 2;
    ansom.position.set(nx, 0.74, 0.22);
    almsTable.add(ansom);
  }
  almsTable.add(tblBase, tblTop);
  group.add(almsTable);
  registerAnchor("pb_alms_table", "តុរាប់បាត្រ & នំអន្សមភ្ជុំបិណ្ឌ", "រាប់បាត្រ ប្រគេនចង្ហាន់ & នំអន្សមដល់ព្រះសង្ឃ!", "tree", 3.25, -2.05, 1.15);

  // Rising incense smoke curls from the central temple courtyard
  const smokePuffs: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number }> = [];
  for (let i = 0; i < 10; i += 1) {
    const sm = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 6, 5)), matSmoke);
    const bx = i < 5 ? 0 : 3.25;
    const bz = i < 5 ? -4.1 : -2.05;
    group.add(sm);
    smokePuffs.push({ mesh: sm, baseX: bx, baseZ: bz, phase: (i % 5) / 5 });
  }

  // ---------------------------------------------------------------------------
  // 7. SWAYING BRONZE TEMPLE BELL TOWER (`ប៉មជួងវត្ត`)
  // ---------------------------------------------------------------------------
  const bellTower = new THREE.Group();
  bellTower.position.set(-3.55, 0.06, 1.55);
  for (const bx of [-0.52, 0.52]) {
    const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 2.35, 8)), matRed);
    p.position.set(bx, 1.18, 0);
    bellTower.add(p);
  }
  const bBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 0.14, 0.24)), matGold);
  bBeam.position.y = 2.35;
  const bellRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.05, 0.65, 4)), matTerracotta);
  bellRoof.rotation.y = Math.PI / 4;
  bellRoof.scale.set(1.2, 1, 0.72);
  bellRoof.position.y = 2.75;
  const bellPivot = new THREE.Group();
  bellPivot.position.y = 2.28;
  const bellMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.34, 0.68, 14)), matGold);
  bellMesh.position.y = -0.58;
  bellPivot.add(bellMesh);
  bellTower.add(bBeam, bellRoof, bellPivot);
  group.add(bellTower);
  registerAnchor("pb_temple_bell", "ប៉មជួងវត្តភ្ជុំបិណ្ឌ", "ទូងជួងវត្តបន្លឺសំឡេងឧទ្ទិសកុសលពេលព្រលឹម!", "tree", -3.55, 1.55, 1.05);

  // ---------------------------------------------------------------------------
  // 8. LOTUS MERIT POND WITH FLOATING PRATEEP CANDLE LANTERNS (`ស្រះប្រទីបផ្កាឈូក`)
  // ---------------------------------------------------------------------------
  const pondGroup = new THREE.Group();
  pondGroup.position.set(4.85, 0.02, 2.35);
  const pRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.45, 0.16, 8, 24)), matStone);
  pRim.rotation.x = Math.PI / 2;
  pRim.position.y = 0.06;
  const pWater = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.42, 24)), matPondWater);
  pWater.rotation.x = -Math.PI / 2;
  pWater.position.y = 0.08;
  pondGroup.add(pRim, pWater);
  const prateepLanterns: Array<{ group: THREE.Group; radius: number; phase: number }> = [];
  for (let i = 0; i < 5; i += 1) {
    const lg = new THREE.Group();
    const lotus = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.08, 0.08, 8)), matLotus);
    const candle = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 6, 5)), matLanternGlow);
    candle.position.y = 0.09;
    lg.add(lotus, candle);
    pondGroup.add(lg);
    prateepLanterns.push({ group: lg, radius: 0.45 + (i % 3) * 0.28, phase: (i / 5) * Math.PI * 2 });
  }
  group.add(pondGroup);
  registerAnchor("pb_merit_pond", "ស្រះប្រទីបផ្កាឈូកវត្ត", "បណ្ដែតប្រទីបផ្កាឈូកឧទ្ទិសកុសលដល់បុព្វការីជន!", "water", 4.85, 2.35, 1.65);

  // ---------------------------------------------------------------------------
  // 9. SACRED BODHI TREE (`ដើមពោធិ៍`), SALA CHHAN & DAWN HANGING LANTERNS
  // ---------------------------------------------------------------------------
  const bodhi = new THREE.Group();
  bodhi.position.set(-6.6, 0, -1.65);
  const bTrunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.56, 3.3, 9)), matWoodDark);
  bTrunk.position.y = 1.65;
  bTrunk.castShadow = true;
  const bCrown = new THREE.Group();
  bCrown.position.y = 3.5;
  ([
    [0, 0.6, 0, 1.9],
    [-1.2, 0.1, 0.4, 1.35],
    [1.15, 0.15, -0.3, 1.4],
    [0.2, 0.2, 1.1, 1.25],
  ] as Array<[number, number, number, number]>).forEach(([x, y, z, r], i) => {
    const f = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(r, 1)), i % 2 === 0 ? matLeaf : matLeafLight);
    f.position.set(x, y, z);
    bCrown.add(f);
  });
  bodhi.add(bTrunk, bCrown);
  group.add(bodhi);
  registerAnchor("pb_bodhi_tree", "ដើមពោធិ៍សក្ការៈ", "ជ្រកម្លប់ដើមពោធិ៍ និងឧទ្ទិសកុសលដោយសេចក្ដីស្ងប់!", "tree", -6.6, -1.65, 1.45);

  // Sala Chhan dining/merit hall on right edge
  const sala = new THREE.Group();
  sala.position.set(7.15, 0, -1.95);
  sala.rotation.y = -0.52;
  const sBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.42, 2.4)), matStone);
  sBase.position.y = 0.21;
  const sWalls = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.9, 1.75, 1.9)), matWhite);
  sWalls.position.y = 1.28;
  const sRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.75, 1.15, 4)), matTerracotta);
  sRoof.rotation.y = Math.PI / 4;
  sRoof.scale.set(1.15, 1, 0.8);
  sRoof.position.y = 2.65;
  const sSpire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.12, 0.75, 8)), matGold);
  sSpire.position.y = 3.55;
  sala.add(sBase, sWalls, sRoof, sSpire);
  group.add(sala);

  // Perimeter glowing oil/paper lanterns lighting the pre-dawn courtyard
  const dawnLanterns: Array<{ group: THREE.Group; phase: number }> = [];
  const lCoords: Array<[number, number]> = [
    [-4.35, -0.3],
    [4.35, -0.3],
    [-2.1, 3.8],
    [2.1, 3.8],
    [-2.95, -4.45],
    [2.95, -4.45],
  ];
  lCoords.forEach(([lx, lz], idx) => {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.06, 2.15, 7)), matWoodDark);
    post.position.set(lx, 1.08, lz);
    const lg = new THREE.Group();
    lg.position.set(lx, 2.15, lz);
    const globe = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.18, 0)), matLanternGlow);
    globe.position.y = -0.22;
    const tassel = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.05, 0.18, 6)), matSaffron);
    tassel.rotation.x = Math.PI;
    tassel.position.y = -0.44;
    lg.add(globe, tassel);
    group.add(post, lg);
    dawnLanterns.push({ group: lg, phase: idx * 0.9 });
  });

  // Gentle falling lotus petals & soaring morning doves
  const petals: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number }> = [];
  for (let i = 0; i < 18; i += 1) {
    const pm = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.1, 0.07)), matPetal);
    group.add(pm);
    petals.push({ mesh: pm, baseX: ((i * 3.1) % 9) - 4.5, baseZ: ((i * 2.7) % 7) - 3.8, phase: i * 0.55 });
  }
  const doves: Array<{ root: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; phase: number }> = [];
  for (let i = 0; i < 3; i += 1) {
    const dg = new THREE.Group();
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 6, 5)), matWhite);
    body.scale.set(0.6, 0.6, 1.5);
    const wg = trackGeo(new THREE.BoxGeometry(0.26, 0.024, 0.11));
    const wingL = new THREE.Mesh(wg, matWhite);
    wingL.position.x = -0.14;
    const wingR = new THREE.Mesh(wg, matWhite);
    wingR.position.x = 0.14;
    dg.add(body, wingL, wingR);
    group.add(dg);
    doves.push({ root: dg, wingL, wingR, phase: i * 2.1 });
  }

  // ---------------------------------------------------------------------------
  // INTERACTION & PROXIMITY
  // ---------------------------------------------------------------------------
  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    let best: PchumBenAnchor | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < anchors.length; i += 1) {
      const a = anchors[i];
      const d = Math.hypot(worldX - a.x, worldZ - a.z);
      if (d <= a.radius && d < bestDist) {
        best = a;
        bestDist = d;
      }
    }
    if (!best) return null;
    best.onTrigger(timeSec);
    return { id: best.id, labelKm: best.labelKm, actionKm: best.actionKm, kind: best.kind, x: best.x, z: best.z };
  };

  let lastProxSec = -1;
  const updateProximity = (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ): void => {
    if (humans.length === 0 || wallTimeSec - lastProxSec < 0.25) return;
    lastProxSec = wallTimeSec;
    for (let i = 0; i < humans.length; i += 1) {
      const h = humans[i];
      for (let j = 0; j < anchors.length; j += 1) {
        const a = anchors[j];
        if (Math.hypot(h.x - a.x, h.z - a.z) < a.radius + 0.55) {
          boost(a.id, wallTimeSec + 1.5);
        }
      }
    }
  };

  // ---------------------------------------------------------------------------
  // ANIMATION LOOP (zero GC allocations)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    // 1. Swinging bronze temple bell
    const bellAmp = isBoosted("pb_temple_bell", timeSec) ? 0.34 : 0.08;
    bellPivot.rotation.z = Math.sin(timeSec * (bellAmp > 0.2 ? 3.2 : 1.4)) * bellAmp;

    // 2. Flickering stupa candle flames & gentle sanctuary pulse
    for (let i = 0; i < stupaFlames.length; i += 1) {
      stupaFlames[i].scale.set(1, 0.88 + Math.sin(timeSec * 12 + i * 2) * 0.16, 1);
    }
    matSanctuaryGlow.opacity = 0.72 + Math.sin(timeSec * 2.2) * 0.14;

    // 3. Soft drifting incense smoke curls
    for (let i = 0; i < smokePuffs.length; i += 1) {
      const sm = smokePuffs[i];
      const u = (timeSec * 0.28 + sm.phase) % 1;
      sm.mesh.position.set(sm.baseX + Math.sin(timeSec * 1.4 + i) * 0.12 * u, 0.88 + u * 1.45, sm.baseZ + Math.cos(timeSec * 1.1 + i) * 0.08 * u);
      sm.mesh.scale.setScalar(0.6 + u * 1.45);
    }

    // 4. Symbolic Bay Ben rice-ball gentle arc toss when approached/tapped
    for (let i = 0; i < bayBenPuffs.length; i += 1) {
      const bp = bayBenPuffs[i];
      const active = isBoosted(bp.id, timeSec);
      const u = (timeSec * (active ? 1.1 : 0.45) + bp.phase) % 1;
      bp.mesh.visible = active || u < 0.75;
      bp.mesh.position.set(
        bp.baseX + Math.sin(u * Math.PI) * (active ? 0.55 : 0.25),
        0.72 + Math.sin(u * Math.PI) * (active ? 0.65 : 0.32),
        bp.baseZ - u * (active ? 0.65 : 0.35)
      );
    }

    // 5. Drifting Prateep lotus candle lanterns in the merit pond
    for (let i = 0; i < prateepLanterns.length; i += 1) {
      const pl = prateepLanterns[i];
      const ang = timeSec * 0.22 + pl.phase;
      pl.group.position.set(Math.cos(ang) * pl.radius, 0.1 + Math.sin(timeSec * 1.6 + i) * 0.015, Math.sin(ang) * pl.radius);
    }

    // 6. Swaying sacred Bodhi tree & hanging dawn lanterns
    bCrown.rotation.z = Math.sin(timeSec * 0.9) * 0.04;
    for (let i = 0; i < dawnLanterns.length; i += 1) {
      dawnLanterns[i].group.rotation.z = Math.sin(timeSec * 1.6 + dawnLanterns[i].phase) * 0.1;
    }

    // 7. Falling lotus petals & soaring morning doves
    for (let i = 0; i < petals.length; i += 1) {
      const p = petals[i];
      const u = (timeSec * 0.14 + p.phase) % 1;
      p.mesh.position.set(p.baseX + Math.sin(timeSec * 1.1 + p.phase) * 0.4, 4.8 - u * 4.5, p.baseZ + Math.cos(timeSec * 0.9 + p.phase) * 0.3);
      p.mesh.rotation.set(timeSec * 1.1 + i, timeSec * 1.5, 0);
    }
    for (let i = 0; i < doves.length; i += 1) {
      const d = doves[i];
      const ang = timeSec * 0.24 + d.phase;
      d.root.position.set(Math.cos(ang) * (6.2 + i), 6.4 + i * 0.55 + Math.sin(timeSec * 1.4 + i) * 0.2, -3.6 + Math.sin(ang) * 3.4);
      d.root.rotation.y = Math.atan2(-Math.sin(ang) * (6.2 + i), Math.cos(ang) * 3.4);
      const flap = Math.sin(timeSec * 7.8 + i) * 0.38;
      d.wingL.rotation.z = flap;
      d.wingR.rotation.z = -flap;
    }
  };

  const dispose = (): void => {
    // Shared geometries/materials/textures disposed centrally by buildStory3DStageSet helpers
  };

  return { update, updateProximity, interactAtWorldPoint, dispose };
}
