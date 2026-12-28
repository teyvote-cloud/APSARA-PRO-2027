import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerCholPreahVossaController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface VossaAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

function createVossaCourtyardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#364247";
    ctx.fillRect(0, 0, 512, 512);
    // Rain-dampened cool slate & warm sandstone temple tiles
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#8e9a96" : "#7c8885";
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }
    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 232, col: "#0f766e" },
      { r: 216, col: "#facc15" },
      { r: 200, col: "#cbd5e1" },
      { r: 146, col: "#115e59" },
      { r: 132, col: "#fde68a" },
      { r: 118, col: "#e2e8f0" },
      { r: 62, col: "#d97706" },
      { r: 44, col: "#fef3c7" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    // Raindrop ripple & lotus compass motif
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "rgba(180, 83, 9, 0.7)";
    ctx.lineWidth = 6;
    for (let i = 0; i < 8; i += 1) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(44, 0);
      ctx.lineTo(118, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createVossaGroundTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#1d382a";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i += 1) {
      const x = (i * 193) % 512;
      const y = (i * 293) % 512;
      ctx.fillStyle = i % 3 === 0 ? "#244d38" : i % 3 === 1 ? "#172d22" : "#2f4940";
      ctx.fillRect(x, y, 4 + (i % 6), 3 + (i % 5));
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function createVossaSignboardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#134e4a");
    grad.addColorStop(1, "#0f172a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 512);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, 732, 476);
    ctx.strokeStyle = "#5eead4";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 696, 440);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 45px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("បុណ្យចូលព្រះវស្សា", 384, 114);

    ctx.fillStyle = "#99f6e4";
    ctx.font = "bold 34px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("ថ្ងៃ ១ រោច ខែអាសាឍ", 384, 178);

    ctx.strokeStyle = "rgba(250,204,21,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(96, 212);
    ctx.lineTo(672, 212);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fef9c3";
    ctx.font = "bold 30px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("• គង់ចាំព្រះវស្សា រយៈពេល ៣ ខែ", 88, 288);
    ctx.fillText("• ថ្វាយទៀនវស្សា និងសាដកភ្លៀង", 88, 358);
    ctx.fillText("• សិក្សាព្រះធម៌ និងភាវនាសមាធិ", 88, 428);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createRainPondTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
    g.addColorStop(0, "#246670");
    g.addColorStop(0.6, "#13424f");
    g.addColorStop(1, "#0b2833");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(204, 251, 241, 0.25)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(128, 128, 22 + i * 18, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBuddhistFlagTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext("2d");
  if (ctx) {
    const bands = ["#1d4ed8", "#facc15", "#dc2626", "#f8fafc", "#ea580c"];
    const w = 256 / 6;
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = bands[i];
      ctx.fillRect(i * w, 0, w + 1, 160);
    }
    const h = 160 / 5;
    for (let j = 0; j < 5; j += 1) {
      ctx.fillStyle = bands[j];
      ctx.fillRect(5 * w, j * h, w + 2, h + 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Animated 3D Khmer Chol Preah Vossa Stage (`khmer_chol_preah_vossa`)
 * Marks the start of the 3-month Buddhist Rainy Season Retreat (`ថ្ងៃ ១ រោច ខែអាសាឍ`).
 * Features misty monsoon rain streaks, giant ornate golden Vassa beeswax candles,
 * rain-cloth (Sadok Phlieng) & alms offering altar, illuminated Vihear shelter,
 * rain-shelter Sala pavilion, rain-rippled lotus pond, Buddhist flags, and fireflies.
 */
export function buildKhmerCholPreahVossaStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerCholPreahVossaController {
  const { trackGeo, trackMat } = helpers;
  const anchors: VossaAnchor[] = [];
  const boosts = new Map<string, number>();
  const textures: THREE.Texture[] = [];
  const trackLocalTex = (tex: THREE.CanvasTexture): THREE.CanvasTexture => {
    textures.push(tex);
    return tex;
  };

  const registerAnchor = (
    id: string,
    labelKm: string,
    actionKm: string,
    kind: StageInteractiveHit["kind"],
    x: number,
    z: number,
    radius: number
  ) => {
    anchors.push({
      id,
      labelKm,
      actionKm,
      kind,
      x,
      z,
      radius,
      onTrigger: (timeSec) => {
        boosts.set(id, timeSec + 3.0);
      },
    });
  };
  const isBoosted = (id: string, t: number) => (boosts.get(id) ?? 0) > t;

  // Materials
  const matGround = trackMat(
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createVossaGroundTex()), roughness: 0.88, metalness: 0.05 })
  );
  const matPlaza = trackMat(
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createVossaCourtyardTex()), roughness: 0.42, metalness: 0.14 })
  );
  const matStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xaab4b2, roughness: 0.62, metalness: 0.06 })
  );
  const matDarkWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3f261b, roughness: 0.62, metalness: 0.06 })
  );
  const matGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 })
  );
  const matGoldGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.05,
      roughness: 0.24,
      metalness: 0.52,
    })
  );
  const matWaxCandle = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xd97706,
      emissiveIntensity: 0.28,
      roughness: 0.42,
      metalness: 0.08,
    })
  );
  const matSaffronCloth = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.66, metalness: 0.04 })
  );
  const matRoofTeal = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x115e59, roughness: 0.42, metalness: 0.16 })
  );
  const matRoofRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.44, metalness: 0.12 })
  );
  const matWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xeff3f2, roughness: 0.58, metalness: 0.05 })
  );
  const matFlame = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const matLanternGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff7d6,
      emissive: 0xfbbf24,
      emissiveIntensity: 1.5,
      roughness: 0.28,
    })
  );
  const matSanctuaryGlow = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde68a }));
  const matLotusPink = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xbe185d,
      emissiveIntensity: 0.22,
      roughness: 0.48,
    })
  );
  const matLeafWet = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1f6438, roughness: 0.58, metalness: 0.06 })
  );
  const matLeafBright = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x35884f, roughness: 0.55, metalness: 0.06 })
  );
  const matTrunk = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b3526, roughness: 0.85, metalness: 0.04 })
  );
  const matPond = trackMat(
    new THREE.MeshStandardMaterial({
      map: trackLocalTex(createRainPondTex()),
      roughness: 0.12,
      metalness: 0.36,
      transparent: true,
      opacity: 0.92,
    })
  );
  const matFlag = trackMat(
    new THREE.MeshStandardMaterial({
      map: trackLocalTex(createBuddhistFlagTex()),
      roughness: 0.7,
      side: THREE.DoubleSide,
    })
  );
  const matSignTex = trackMat(
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createVossaSignboardTex()), roughness: 0.42, metalness: 0.1 })
  );
  const matSmoke = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.38, depthWrite: false })
  );
  const matMoon = trackMat(new THREE.MeshBasicMaterial({ color: 0xeff6ff }));
  const matMoonHalo = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x99f6e4, transparent: true, opacity: 0.14, depthWrite: false })
  );
  const matRain = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xcffafe, transparent: true, opacity: 0.46, depthWrite: false })
  );
  const matRipple = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })
  );
  const matFirefly = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));

  // 1. Rain-Dampened Ground & Open Courtyard
  const ground = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(46, 48)), matGround);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const plaza = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.4, 4.55, 0.12, 48)), matPlaza);
  plaza.position.set(0, 0.0, -0.2);
  plaza.receiveShadow = true;
  group.add(plaza);

  const plazaRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(4.45, 0.08, 8, 48)), matGold);
  plazaRim.rotation.x = Math.PI / 2;
  plazaRim.position.set(0, 0.07, -0.2);
  group.add(plazaRim);

  // 2. Waning Moon peeking through soft rain clouds (1 Roch Asath)
  const moonGroup = new THREE.Group();
  moonGroup.position.set(2.2, 12.0, -24.5);
  const moonSphere = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.1, 24, 20)), matMoon);
  const moonHalo = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(4.6, 32)), matMoonHalo);
  moonHalo.position.z = -0.15;
  moonGroup.add(moonSphere, moonHalo);
  group.add(moonGroup);

  // Soft monsoon rain-cloud bank behind sanctuary
  const matCloud = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.42, depthWrite: false })
  );
  for (let i = 0; i < 6; i += 1) {
    const cloud = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(3.2 + (i % 3) * 0.9, 12, 8)), matCloud);
    cloud.scale.set(2.2, 0.55, 0.65);
    cloud.position.set(-14 + i * 5.6, 12.8 + (i % 2) * 1.4, -22.8);
    group.add(cloud);
  }

  // 3. Illuminated Rain-Retreat Vihear Sanctuary (rear center)
  const vihear = new THREE.Group();
  vihear.position.set(0, 0, -9.8);
  const vBase1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.0, 0.75, 5.4)), matStone);
  vBase1.position.y = 0.375;
  vBase1.receiveShadow = true;
  const vBase2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.9, 0.6, 4.6)), matWhite);
  vBase2.position.y = 1.05;
  const vHall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.7, 3.2, 3.8)), matWhite);
  vHall.position.y = 2.95;
  vHall.castShadow = true;
  const vDoorGlow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.8, 2.52)), matSanctuaryGlow);
  vDoorGlow.position.set(0, 2.6, 1.92);
  const vDoorArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.3, 0.3)), matGold);
  vDoorArch.position.set(0, 3.95, 1.98);
  vihear.add(vBase1, vBase2, vHall, vDoorGlow, vDoorArch);

  for (const cx of [-2.85, -1.7, 1.7, 2.85]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 3.1, 10)), matGold);
    col.position.set(cx, 2.9, 2.1);
    col.castShadow = true;
    vihear.add(col);
  }
  const roof1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(5.75, 2.15, 4)), matRoofTeal);
  roof1.rotation.y = Math.PI / 4;
  roof1.scale.set(1.24, 1, 0.8);
  roof1.position.y = 5.45;
  roof1.castShadow = true;
  const roof2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.85, 1.8, 4)), matRoofRed);
  roof2.rotation.y = Math.PI / 4;
  roof2.scale.set(1.18, 1, 0.74);
  roof2.position.y = 6.75;
  const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.45, 2.9, 8)), matGoldGlow);
  spire.position.y = 8.68;
  vihear.add(roof1, roof2, spire);
  group.add(vihear);
  registerAnchor(
    "cpv_vihear",
    "ព្រះវិហារគង់ចាំព្រះវស្សា",
    "ថ្វាយបង្គំព្រះវិហារភ្លើងមាសក្នុងរដូវភ្លៀងបុណ្យចូលព្រះវស្សា!",
    "bridge",
    0,
    -9.2,
    3.6
  );

  // Fluttering 5-color Buddhist flags flanking the Vihear
  const flags: THREE.Mesh[] = [];
  for (const fx of [-5.3, 5.3]) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 5.2, 8)), matGold);
    pole.position.set(fx, 2.6, -5.8);
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.55, 0.96, 4, 2)), matFlag);
    flag.position.set(fx + (fx < 0 ? 0.8 : -0.8), 4.55, -5.8);
    group.add(pole, flag);
    flags.push(flag);
  }

  // 4. Four Giant Golden Vassa Candles (ទៀនវស្សា) — iconic symbol of Chol Preah Vossa
  const candleFlames: THREE.Mesh[] = [];
  const candlePositions: ReadonlyArray<[number, number]> = [
    [-3.15, -2.55],
    [3.15, -2.55],
    [-3.35, 1.55],
    [2.6, 2.3],
  ];
  candlePositions.forEach(([sx, sz], idx) => {
    const st = new THREE.Group();
    st.position.set(sx, 0.06, sz);
    const pedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.34, 0.62, 12)), matStone);
    pedestal.position.y = 0.31;
    pedestal.castShadow = true;
    const lotusHolder = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.22, 0.16, 12)), matGold);
    lotusHolder.position.y = 0.66;
    // Tall carved golden Vassa candle
    const giantCandle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.145, 0.165, 1.18, 12)), matWaxCandle);
    giantCandle.position.y = 1.32;
    giantCandle.castShadow = true;
    const goldBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.158, 0.025, 6, 14)), matGold);
    goldBand.rotation.x = Math.PI / 2;
    goldBand.position.y = 1.15;
    const flame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.085, 0.3, 8)), matFlame);
    flame.position.y = 2.04;
    st.add(pedestal, lotusHolder, giantCandle, goldBand, flame);
    group.add(st);
    candleFlames.push(flame);
    if (idx === 0) {
      registerAnchor(
        "cpv_vassa_candles",
        "ទៀនវស្សា",
        "អុជនិងថ្វាយទៀនវស្សាបំភ្លឺរយៈពេល ៣ ខែក្នុងរដូវចូលព្រះវស្សា!",
        "rock",
        sx,
        sz,
        0.95
      );
    }
  });

  // 5. Chol Preah Vossa Signboard (left-front)
  const board = new THREE.Group();
  board.position.set(-4.35, 0, -1.75);
  board.rotation.y = 0.44;
  for (const bx of [-0.95, 0.95]) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.075, 2.25, 8)), matDarkWood);
    post.position.set(bx, 1.125, 0);
    post.castShadow = true;
    board.add(post);
  }
  const panelFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.26, 1.54, 0.12)), matGold);
  panelFrame.position.set(0, 1.48, 0);
  panelFrame.castShadow = true;
  const panelFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.1, 1.4)), matSignTex);
  panelFace.position.set(0, 1.48, 0.065);
  const bRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.75, 0.55, 4)), matRoofTeal);
  bRoof.rotation.y = Math.PI / 4;
  bRoof.scale.set(1.18, 1, 0.42);
  bRoof.position.set(0, 2.52, 0);
  board.add(panelFrame, panelFace, bRoof);
  group.add(board);
  registerAnchor(
    "cpv_vassa_board",
    "ក្ដារបុណ្យចូលព្រះវស្សា ១ រោច ខែអាសាឍ",
    "អានអត្ថន័យបុណ្យចូលព្រះវស្សារយៈពេល ៣ ខែ នាថ្ងៃ ១ រោច ខែអាសាឍ!",
    "rock",
    -4.35,
    -1.75,
    1.15
  );

  // 6. Stupa & Rain-Cloth (Sadok Phlieng / សាដកភ្លៀង) Offering Altar (right-front)
  const altarGrp = new THREE.Group();
  altarGrp.position.set(4.1, 0, -2.05);
  const stBase1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.68, 0.48, 1.66)), matStone);
  stBase1.position.y = 0.24;
  stBase1.castShadow = true;
  const stBase2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.66, 0.8, 0.52, 12)), matWhite);
  stBase2.position.y = 0.72;
  const stBell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.56, 18, 14)), matGoldGlow);
  stBell.scale.set(1, 1.18, 1);
  stBell.position.y = 1.28;
  stBell.castShadow = true;
  const stSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.26, 1.55, 10)), matGold);
  stSpire.position.y = 2.48;
  // Offering table with folded saffron rain-robe, alms bowl & lotus
  const offeringTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.26, 0.65, 0.56)), matDarkWood);
  offeringTable.position.set(0, 0.325, 1.08);
  const rainRobe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.16, 0.32)), matSaffronCloth);
  rainRobe.position.set(-0.26, 0.73, 1.08);
  const almsBowl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 10)), matGold);
  almsBowl.scale.set(1.1, 0.82, 1.1);
  almsBowl.position.set(0.28, 0.76, 1.08);
  const altarCandle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.048, 0.28, 8)), matWaxCandle);
  altarCandle.position.set(0.0, 0.79, 1.16);
  const altarFlame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.045, 0.16, 6)), matFlame);
  altarFlame.position.set(0.0, 1.01, 1.16);
  candleFlames.push(altarFlame);
  altarGrp.add(stBase1, stBase2, stBell, stSpire, offeringTable, rainRobe, almsBowl, altarCandle, altarFlame);
  group.add(altarGrp);
  registerAnchor(
    "cpv_offering_altar",
    "រានបូជាសាដកភ្លៀង & ទៀនវស្សា",
    "វេរសាដកភ្លៀង ទៀនវស្សា និងបច្ច័យបួនប្រគេនព្រះសង្ឃ!",
    "rock",
    4.1,
    -2.05,
    1.25
  );

  // Rising incense smoke puffs
  const smokePuffs: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const smokeGeo = trackGeo(new THREE.SphereGeometry(0.09, 7, 6));
  for (let i = 0; i < 6; i += 1) {
    const sm = new THREE.Mesh(smokeGeo, matSmoke);
    sm.position.set(4.1, 0.86 + i * 0.2, -0.97);
    group.add(sm);
    smokePuffs.push({ mesh: sm, phase: i / 6 });
  }

  // 7. Rain-Washed Sacred Bodhi Tree (left perimeter)
  const bodhi = new THREE.Group();
  bodhi.position.set(-5.95, 0, -3.25);
  const bTrunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.56, 3.35, 10)), matTrunk);
  bTrunk.position.y = 1.675;
  bTrunk.castShadow = true;
  const cloth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.44, 0.5, 0.7, 12)), matSaffronCloth);
  cloth.position.y = 1.25;
  bodhi.add(bTrunk, cloth);
  const bOffsets: ReadonlyArray<[number, number, number, number, THREE.Material]> = [
    [0, 3.95, 0, 1.9, matLeafWet],
    [-1.18, 3.6, 0.38, 1.38, matLeafBright],
    [1.22, 3.7, -0.32, 1.32, matLeafWet],
    [0.18, 5.0, 0.14, 1.28, matLeafBright],
  ];
  bOffsets.forEach(([x, y, z, r, m]) => {
    const puff = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 1)), m);
    puff.position.set(x, y, z);
    puff.castShadow = true;
    bodhi.add(puff);
  });
  group.add(bodhi);
  registerAnchor(
    "cpv_bodhi",
    "ដើមពោធិ៍រដូវវស្សា",
    "ជ្រកម្លប់ដើមពោធិ៍សក្ការៈ និងភាវនាព្រះធម៌នារដូវភ្លៀង!",
    "tree",
    -5.95,
    -3.25,
    1.15
  );

  // 8. Rain-Shelter Sala Pavilion (right perimeter)
  const sala = new THREE.Group();
  sala.position.set(5.9, 0, -3.1);
  const saBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.35, 2.2)), matStone);
  saBase.position.y = 0.175;
  saBase.receiveShadow = true;
  sala.add(saBase);
  for (const [px, pz] of [
    [-1.05, -0.85],
    [1.05, -0.85],
    [-1.05, 0.85],
    [1.05, 0.85],
  ] as const) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.095, 2.2, 8)), matDarkWood);
    post.position.set(px, 1.45, pz);
    post.castShadow = true;
    sala.add(post);
  }
  const saRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.45, 1.3, 4)), matRoofTeal);
  saRoof.rotation.y = Math.PI / 4;
  saRoof.scale.set(1.18, 1, 0.96);
  saRoof.position.y = 3.1;
  saRoof.castShadow = true;
  const saLamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 10, 8)), matLanternGlow);
  saLamp.position.set(0, 2.28, 0);
  sala.add(saRoof, saLamp);
  group.add(sala);
  registerAnchor(
    "cpv_sala",
    "សាលាជ្រកភ្លៀងចូលព្រះវស្សា",
    "ស្នាក់ជ្រកភ្លៀង និងស្ដាប់ធម៌ទេសនាក្នុងសាលាវត្ត!",
    "bridge",
    5.9,
    -3.1,
    1.55
  );

  // 9. Rain-Rippled Lotus Pond (right-front)
  const pondGrp = new THREE.Group();
  pondGrp.position.set(4.55, 0.02, 1.85);
  const pRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.38, 0.12, 8, 28)), matStone);
  pRim.rotation.x = Math.PI / 2;
  pRim.position.y = 0.08;
  const pWater = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.32, 28)), matPond);
  pWater.rotation.x = -Math.PI / 2;
  pWater.position.y = 0.06;
  pondGrp.add(pRim, pWater);

  const pondLotuses: Array<{ grp: THREE.Group; phase: number; r: number }> = [];
  for (let i = 0; i < 5; i += 1) {
    const lg = new THREE.Group();
    const petal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 9, 7)), matLotusPink);
    petal.scale.set(1.35, 0.48, 1.35);
    const fl = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.045, 0.15, 6)), matFlame);
    fl.position.y = 0.12;
    lg.add(petal, fl);
    pondGrp.add(lg);
    pondLotuses.push({ grp: lg, phase: (i / 5) * Math.PI * 2, r: 0.42 + (i % 3) * 0.24 });
  }
  const ripples: Array<{ mesh: THREE.Mesh; cx: number; cz: number; phase: number }> = [];
  const rippleGeo = trackGeo(new THREE.RingGeometry(0.06, 0.085, 18));
  for (let i = 0; i < 5; i += 1) {
    const rp = new THREE.Mesh(rippleGeo, matRipple);
    rp.rotation.x = -Math.PI / 2;
    rp.position.y = 0.075;
    pondGrp.add(rp);
    const ang = (i / 5) * Math.PI * 2;
    ripples.push({ mesh: rp, cx: Math.cos(ang) * 0.52, cz: Math.sin(ang) * 0.52, phase: i * 0.23 });
  }
  group.add(pondGrp);
  registerAnchor(
    "cpv_lotus_pond",
    "ស្រះផ្កាឈូកទឹកភ្លៀង",
    "គយគន់តំណក់ភ្លៀង និងផ្កាឈូកក្នុងស្រះវត្តរដូវចូលព្រះវស្សា!",
    "water",
    4.55,
    1.85,
    1.35
  );

  // 10. Perimeter Glowing Lantern Posts
  for (const [lx, lz] of [
    [-4.3, 0.55],
    [-4.2, 2.7],
    [6.45, -1.3],
    [6.55, 0.95],
  ] as const) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 2.45, 8)), matDarkWood);
    post.position.set(lx, 1.225, lz);
    const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 12, 10)), matLanternGlow);
    orb.position.set(lx, 2.6, lz);
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.22, 8)), matRoofTeal);
    cap.position.set(lx, 2.86, lz);
    group.add(post, orb, cap);
  }

  // 11. Gentle Monsoon Rain Streaks (zero-GC pooled meshes)
  const rainDrops: Array<{ mesh: THREE.Mesh; x: number; z: number; phase: number; speed: number }> = [];
  const rainGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.008, 0.62, 4));
  for (let i = 0; i < 64; i += 1) {
    const m = new THREE.Mesh(rainGeo, matRain);
    m.rotation.z = 0.09;
    const rx = -10.5 + ((i * 2.77) % 21);
    const rz = -9.5 + ((i * 1.93) % 16);
    m.position.set(rx, (i * 1.1) % 12, rz);
    group.add(m);
    rainDrops.push({ mesh: m, x: rx, z: rz, phase: (i * 0.37) % 1, speed: 0.72 + (i % 4) * 0.14 });
  }

  // Soft golden fireflies sheltering near the Bodhi tree & pond
  const fireflies: Array<{ mesh: THREE.Mesh; cx: number; cz: number; phase: number }> = [];
  const ffGeo = trackGeo(new THREE.SphereGeometry(0.045, 6, 5));
  for (let i = 0; i < 8; i += 1) {
    const m = new THREE.Mesh(ffGeo, matFirefly);
    const isPond = i % 2 === 0;
    const cx = isPond ? 4.55 : -5.85;
    const cz = isPond ? 1.85 : -3.2;
    group.add(m);
    fireflies.push({ mesh: m, cx, cz, phase: i * 0.85 });
  }

  const update = (timeSec: number): void => {
    for (let i = 0; i < flags.length; i += 1) {
      flags[i].rotation.y = Math.sin(timeSec * 2.6 + i * 1.4) * 0.2;
    }
    const candleBoost = isBoosted("cpv_vassa_candles", timeSec) || isBoosted("cpv_offering_altar", timeSec) ? 1.38 : 1.0;
    for (let i = 0; i < candleFlames.length; i += 1) {
      const f = candleFlames[i];
      const sc = candleBoost * (0.9 + Math.sin(timeSec * 9.8 + i * 2.1) * 0.18);
      f.scale.set(0.95, sc, 0.95);
    }
    const bodhiAmp = isBoosted("cpv_bodhi", timeSec) ? 0.05 : 0.025;
    bodhi.rotation.z = Math.sin(timeSec * 1.15) * bodhiAmp;

    const pondSpeed = isBoosted("cpv_lotus_pond", timeSec) ? 0.42 : 0.18;
    for (let i = 0; i < pondLotuses.length; i += 1) {
      const l = pondLotuses[i];
      const a = timeSec * pondSpeed + l.phase;
      l.grp.position.set(
        Math.cos(a) * l.r,
        0.09 + Math.sin(timeSec * 2.1 + l.phase) * 0.018,
        Math.sin(a) * l.r
      );
    }
    for (let i = 0; i < ripples.length; i += 1) {
      const rp = ripples[i];
      const cyc = (timeSec * 0.75 + rp.phase) % 1;
      rp.mesh.position.set(rp.cx, 0.075, rp.cz);
      rp.mesh.scale.setScalar(0.5 + cyc * 3.8);
    }
    for (let i = 0; i < smokePuffs.length; i += 1) {
      const sm = smokePuffs[i];
      const cyc = (timeSec * 0.34 + sm.phase) % 1;
      sm.mesh.position.set(
        4.1 + Math.sin(cyc * 5 + i) * 0.14,
        0.78 + cyc * 1.85,
        -0.97 + Math.cos(cyc * 4 + i) * 0.09
      );
      sm.mesh.scale.setScalar(0.55 + cyc * 1.35);
    }
    // Monsoon rain streaks looping smoothly
    for (let i = 0; i < rainDrops.length; i += 1) {
      const rd = rainDrops[i];
      const cyc = (timeSec * rd.speed + rd.phase) % 1;
      rd.mesh.position.set(rd.x - cyc * 0.85, 11.2 - cyc * 11.4, rd.z);
    }
    for (let i = 0; i < fireflies.length; i += 1) {
      const ff = fireflies[i];
      const a = timeSec * 0.82 + ff.phase;
      ff.mesh.position.set(
        ff.cx + Math.cos(a) * 1.25,
        0.78 + Math.sin(a * 1.55) * 0.55,
        ff.cz + Math.sin(a) * 1.15
      );
      const glow = 0.5 + 0.5 * Math.sin(timeSec * 3.8 + ff.phase * 2);
      ff.mesh.scale.setScalar(0.55 + glow * 0.75);
    }
    moonHalo.scale.setScalar(1 + Math.sin(timeSec * 0.75) * 0.05);
  };

  let lastProx = -1;
  const boost = (id: string, until: number): void => {
    const prev = boosts.get(id) ?? 0;
    if (until > prev) boosts.set(id, until);
  };

  const updateProximity = (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ): void => {
    if (humans.length === 0 || wallTimeSec - lastProx < 0.28) return;
    lastProx = wallTimeSec;
    for (let h = 0; h < humans.length; h += 1) {
      const hm = humans[h];
      for (let i = 0; i < anchors.length; i += 1) {
        const a = anchors[i];
        if (Math.hypot(hm.x - a.x, hm.z - a.z) < a.radius + 0.95) {
          boost(a.id, wallTimeSec + 2.2);
        }
      }
    }
  };

  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    for (let i = 0; i < anchors.length; i += 1) {
      const a = anchors[i];
      if (Math.hypot(worldX - a.x, worldZ - a.z) <= a.radius + 0.6) {
        a.onTrigger(timeSec);
        return {
          id: a.id,
          labelKm: a.labelKm,
          actionKm: a.actionKm,
          kind: a.kind,
          x: a.x,
          z: a.z,
        };
      }
    }
    return null;
  };

  const dispose = (): void => {
    for (let i = 0; i < textures.length; i += 1) {
      textures[i].dispose();
    }
    textures.length = 0;
    anchors.length = 0;
    boosts.clear();
  };

  return { update, updateProximity, interactAtWorldPoint, dispose };
}
