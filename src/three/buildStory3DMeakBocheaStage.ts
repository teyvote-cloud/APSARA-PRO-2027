import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerMeakBocheaController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface MeakBocheaAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

function createMeakCourtyardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#52463b";
    ctx.fillRect(0, 0, 512, 512);
    // Warm sandstone temple tiles
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#b8a07e" : "#aa906e";
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }
    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 230, col: "#78350f" },
      { r: 214, col: "#f59e0b" },
      { r: 198, col: "#e7d5b5" },
      { r: 140, col: "#92400e" },
      { r: 124, col: "#f2e4c7" },
      { r: 62, col: "#d97706" },
      { r: 44, col: "#fef3c7" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    // 8-spoked Golden Dharmachakra (Wheel of Dharma)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 10;
    for (let i = 0; i < 8; i += 1) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(42, 0);
      ctx.lineTo(124, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createMeakGroundTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#1f3021";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i += 1) {
      const x = (i * 197) % 512;
      const y = (i * 313) % 512;
      ctx.fillStyle = i % 3 === 0 ? "#29402b" : i % 3 === 1 ? "#1a281b" : "#3a352a";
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

function createMeakSignboardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#451a03");
    grad.addColorStop(1, "#1c1917");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 512);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, 732, 476);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 696, 440);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 46px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("បុណ្យមាឃបូជា", 384, 118);

    ctx.fillStyle = "#fed7aa";
    ctx.font = "bold 34px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("ថ្ងៃ ១៥ កើត ខែមាឃ (ពេញបូណ៌មី)", 384, 182);

    ctx.strokeStyle = "rgba(250,204,21,0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(100, 214);
    ctx.lineTo(668, 214);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fef9c3";
    ctx.font = "bold 31px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("• វៀរចាកអំពើអាក្រក់ទាំងពួង", 92, 290);
    ctx.fillText("• ប្រព្រឹត្តតែអំពើល្អប្រពៃ", 92, 360);
    ctx.fillText("• ជម្រះចិត្តឱ្យបរិសុទ្ធផូរផង់", 92, 430);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createPondWaterTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 128);
    g.addColorStop(0, "#1d4f7a");
    g.addColorStop(0.6, "#103253");
    g.addColorStop(1, "#0a2038");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(254, 240, 138, 0.2)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(128, 128, 24 + i * 18, 0, Math.PI * 2);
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
 * Animated 3D Khmer Meak Bochea Festival Stage (`khmer_meak_bochea`)
 * Celebrated on the 15th waxing full moon of Meak month (`ថ្ងៃ ១៥ កើត ខែមាឃ`).
 * Features an open Dharmachakra moonlit sandstone courtyard, illuminated Khmer Vihear,
 * radiant full moon, Buddha relic stupa & lotus offering altar, sacred Bodhi tree,
 * 3-principle Ovada Patimokkha signboard, 4 circumambulation candle stations,
 * Buddhist flags, glowing lotus pond, rising incense smoke & sky lanterns.
 */
export function buildKhmerMeakBocheaStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerMeakBocheaController {
  const { trackGeo, trackMat } = helpers;
  const anchors: MeakBocheaAnchor[] = [];
  const boosts = new Map<string, number>();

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
    new THREE.MeshStandardMaterial({ map: createMeakGroundTex(), roughness: 0.94, metalness: 0.02 })
  );
  const matPlaza = trackMat(
    new THREE.MeshStandardMaterial({ map: createMeakCourtyardTex(), roughness: 0.68, metalness: 0.08 })
  );
  const matStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xbda889, roughness: 0.78, metalness: 0.04 })
  );
  const matDarkWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b2a19, roughness: 0.7, metalness: 0.05 })
  );
  const matGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 })
  );
  const matGoldGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.55,
    })
  );
  const matRoofRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.45, metalness: 0.14 })
  );
  const matWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8f3ea, roughness: 0.65, metalness: 0.04 })
  );
  const matFlame = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  const matLanternGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff7cc,
      emissive: 0xfbbf24,
      emissiveIntensity: 1.45,
      roughness: 0.3,
    })
  );
  const matSanctuaryGlow = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfde68a })
  );
  const matLotusPink = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xbe185d,
      emissiveIntensity: 0.22,
      roughness: 0.5,
    })
  );
  const matLeaf = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2f6b36, roughness: 0.84, metalness: 0.02 })
  );
  const matLeafBright = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x438748, roughness: 0.8, metalness: 0.02 })
  );
  const matTrunk = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5b402a, roughness: 0.9, metalness: 0.02 })
  );
  const matPond = trackMat(
    new THREE.MeshStandardMaterial({
      map: createPondWaterTex(),
      roughness: 0.16,
      metalness: 0.32,
      transparent: true,
      opacity: 0.92,
    })
  );
  const matFlag = trackMat(
    new THREE.MeshStandardMaterial({
      map: createBuddhistFlagTex(),
      roughness: 0.72,
      side: THREE.DoubleSide,
    })
  );
  const matSignTex = trackMat(
    new THREE.MeshStandardMaterial({ map: createMeakSignboardTex(), roughness: 0.45, metalness: 0.08 })
  );
  const matSmoke = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.42, depthWrite: false })
  );
  const matMoon = trackMat(new THREE.MeshBasicMaterial({ color: 0xfff8d6 }));
  const matMoonHalo = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.16, depthWrite: false })
  );
  const matPetal = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfbcfe8, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
  );
  const matFirefly = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );

  // 1. Ground & Open Dharmachakra Sandstone Courtyard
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

  // 2. Radiant Full Moon of Meak Month (15 Koeut Meak)
  const moonGroup = new THREE.Group();
  moonGroup.position.set(0, 12.6, -24.5);
  const moonSphere = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.55, 28, 22)), matMoon);
  const moonHalo1 = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(4.2, 32)), matMoonHalo);
  moonHalo1.position.z = -0.1;
  const moonHalo2 = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(6.4, 32)), matMoonHalo);
  moonHalo2.position.z = -0.2;
  moonGroup.add(moonSphere, moonHalo1, moonHalo2);
  group.add(moonGroup);

  // Twinkling stars
  const starGeo = trackGeo(new THREE.SphereGeometry(0.08, 6, 5));
  for (let s = 0; s < 36; s += 1) {
    const star = new THREE.Mesh(starGeo, matMoon);
    const ang = (s / 36) * Math.PI * 2 + (s % 5) * 0.2;
    const rad = 16 + (s % 7) * 2.4;
    star.position.set(
      Math.cos(ang) * rad,
      8.5 + (s % 8) * 1.4,
      -20 - Math.abs(Math.sin(ang)) * 10
    );
    group.add(star);
  }

  // 3. Grand Illuminated Khmer Vihear Sanctuary (rear center)
  const vihear = new THREE.Group();
  vihear.position.set(0, 0, -9.8);
  const vBase1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.8, 0.75, 5.4)), matStone);
  vBase1.position.y = 0.375;
  vBase1.receiveShadow = true;
  const vBase2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.8, 0.6, 4.6)), matWhite);
  vBase2.position.y = 1.05;
  const vHall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.6, 3.2, 3.8)), matWhite);
  vHall.position.y = 2.95;
  vHall.castShadow = true;
  const vDoorGlow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.75, 2.5)), matSanctuaryGlow);
  vDoorGlow.position.set(0, 2.6, 1.92);
  const vDoorArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 0.28, 0.3)), matGold);
  vDoorArch.position.set(0, 3.95, 1.98);
  vihear.add(vBase1, vBase2, vHall, vDoorGlow, vDoorArch);

  // Columns along facade
  for (const cx of [-2.8, -1.65, 1.65, 2.8]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 3.1, 10)), matGold);
    col.position.set(cx, 2.9, 2.1);
    col.castShadow = true;
    vihear.add(col);
  }
  // Multi-tiered red-gold Khmer roof
  const roof1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(5.6, 2.1, 4)), matRoofRed);
  roof1.rotation.y = Math.PI / 4;
  roof1.scale.set(1.22, 1, 0.78);
  roof1.position.y = 5.45;
  roof1.castShadow = true;
  const roof2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.8, 1.8, 4)), matRoofRed);
  roof2.rotation.y = Math.PI / 4;
  roof2.scale.set(1.18, 1, 0.74);
  roof2.position.y = 6.75;
  const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.45, 2.85, 8)), matGoldGlow);
  spire.position.y = 8.65;
  vihear.add(roof1, roof2, spire);
  group.add(vihear);
  registerAnchor(
    "mb_vihear",
    "ព្រះវិហារបុណ្យមាឃបូជា",
    "សំពះព្រះវិហារបំភ្លឺភ្លើងមាសក្នុងរាត្រី ១៥ កើត ខែមាឃ!",
    "bridge",
    0,
    -9.2,
    3.6
  );

  // Fluttering Buddhist 5-color flags flanking the Vihear
  const flags: THREE.Mesh[] = [];
  for (const fx of [-5.2, 5.2]) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 5.2, 8)), matGold);
    pole.position.set(fx, 2.6, -5.8);
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.55, 0.96, 4, 2)), matFlag);
    flag.position.set(fx + (fx < 0 ? 0.8 : -0.8), 4.55, -5.8);
    group.add(pole, flag);
    flags.push(flag);
  }

  // 4. Four Candle-Lit Circumambulation (Wian Tian / ប្រទក្សិណ) Stations
  const candleFlames: THREE.Mesh[] = [];
  const stationPositions: ReadonlyArray<[number, number]> = [
    [-3.15, -2.55],
    [3.15, -2.55],
    [-3.35, 1.55],
    [2.6, 2.3],
  ];
  stationPositions.forEach(([sx, sz], idx) => {
    const st = new THREE.Group();
    st.position.set(sx, 0.06, sz);
    const stand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.86, 10)), matStone);
    stand.position.y = 0.43;
    stand.castShadow = true;
    const tray = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.22, 0.1, 12)), matGold);
    tray.position.y = 0.9;
    const candle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.07, 0.34, 8)), matWhite);
    candle.position.y = 1.12;
    const flame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.055, 0.18, 7)), matFlame);
    flame.position.y = 1.38;
    const lotus = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 8, 6)), matLotusPink);
    lotus.scale.set(1.25, 0.55, 1.25);
    lotus.position.set(0.14, 0.98, 0.12);
    st.add(stand, tray, candle, flame, lotus);
    group.add(st);
    candleFlames.push(flame);
    if (idx === 0) {
      registerAnchor(
        "mb_candles",
        "ទៀនធូបប្រទក្សិណ",
        "អុជទៀនធូបកាន់ផ្កាឈូកដើរប្រទក្សិណ ៣ ជុំបុណ្យមាឃបូជា!",
        "rock",
        sx,
        sz,
        0.95
      );
    }
  });

  // 5. Three Principles of Ovada Patimokkha Signboard (left-front)
  const board = new THREE.Group();
  board.position.set(-4.45, 0, -1.95);
  board.rotation.y = 0.42;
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
  const bRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.75, 0.55, 4)), matRoofRed);
  bRoof.rotation.y = Math.PI / 4;
  bRoof.scale.set(1.18, 1, 0.42);
  bRoof.position.set(0, 2.52, 0);
  board.add(panelFrame, panelFace, bRoof);
  group.add(board);
  registerAnchor(
    "mb_ovada_board",
    "ក្ដារឱវាទបាតិមោក្ខ ១៥ កើត ខែមាឃ",
    "អានឱវាទបាតិមោក្ខទាំង ៣ ប្រការរបស់ព្រះពុទ្ធនាថ្ងៃបុណ្យមាឃបូជា!",
    "rock",
    -4.45,
    -1.95,
    1.15
  );

  // 6. Golden Stupa & Lotus Offering Altar (right-front)
  const stupaGrp = new THREE.Group();
  stupaGrp.position.set(4.15, 0, -2.15);
  const stBase1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.65, 0.48, 1.65)), matStone);
  stBase1.position.y = 0.24;
  stBase1.castShadow = true;
  const stBase2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.8, 0.52, 12)), matWhite);
  stBase2.position.y = 0.72;
  const stBell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.56, 18, 14)), matGoldGlow);
  stBell.scale.set(1, 1.18, 1);
  stBell.position.y = 1.28;
  stBell.castShadow = true;
  const stSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.26, 1.55, 10)), matGold);
  stSpire.position.y = 2.48;
  const offeringTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.65, 0.5)), matDarkWood);
  offeringTable.position.set(0, 0.325, 1.05);
  const altarCandle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.05, 0.24, 8)), matWhite);
  altarCandle.position.set(-0.22, 0.76, 1.05);
  const altarFlame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.045, 0.14, 6)), matFlame);
  altarFlame.position.set(-0.22, 0.96, 1.05);
  candleFlames.push(altarFlame);
  const altarLotus = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 10, 8)), matLotusPink);
  altarLotus.scale.set(1.2, 0.6, 1.2);
  altarLotus.position.set(0.22, 0.73, 1.05);
  stupaGrp.add(stBase1, stBase2, stBell, stSpire, offeringTable, altarCandle, altarFlame, altarLotus);
  group.add(stupaGrp);
  registerAnchor(
    "mb_stupa_altar",
    "ព្រះចេតិយ & រានបូជាផ្កាឈូក",
    "ថ្វាយផ្កាឈូក ទៀនធូប និងបួងសួងសុំសេចក្ដីសុខសន្តិភាព!",
    "rock",
    4.15,
    -2.15,
    1.25
  );

  // Rising incense smoke puffs
  const smokePuffs: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const smokeGeo = trackGeo(new THREE.SphereGeometry(0.09, 7, 6));
  for (let i = 0; i < 6; i += 1) {
    const sm = new THREE.Mesh(smokeGeo, matSmoke);
    sm.position.set(4.15, 0.85 + i * 0.2, -1.1);
    group.add(sm);
    smokePuffs.push({ mesh: sm, phase: i / 6 });
  }

  // 7. Sacred Bodhi Tree (left perimeter)
  const bodhi = new THREE.Group();
  bodhi.position.set(-6.2, 0, -3.5);
  const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.56, 3.3, 10)), matTrunk);
  trunk.position.y = 1.65;
  trunk.castShadow = true;
  bodhi.add(trunk);
  const canopyOffsets: ReadonlyArray<[number, number, number, number, THREE.Material]> = [
    [0, 3.9, 0, 1.85, matLeaf],
    [-1.15, 3.55, 0.4, 1.35, matLeafBright],
    [1.2, 3.65, -0.35, 1.3, matLeaf],
    [0.2, 4.95, 0.15, 1.25, matLeafBright],
  ];
  canopyOffsets.forEach(([x, y, z, r, m]) => {
    const puff = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 1)), m);
    puff.position.set(x, y, z);
    puff.castShadow = true;
    bodhi.add(puff);
  });
  group.add(bodhi);
  registerAnchor(
    "mb_bodhi",
    "ដើមពោធិ៍មាឃបូជា",
    "ជ្រកម្លប់ដើមពោធិ៍សក្ការៈ និងភាវនារំឭកព្រះធម៌!",
    "tree",
    -6.2,
    -3.5,
    1.15
  );

  // 8. Glowing Lotus Candle Pond (right-front)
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
  group.add(pondGrp);
  registerAnchor(
    "mb_lotus_pond",
    "ស្រះទៀនផ្កាឈូកមាឃបូជា",
    "បណ្ដែតប្រទីបផ្កាឈូកឧទ្ទិសដល់ព្រះរតនត្រ័យ!",
    "water",
    4.55,
    1.85,
    1.35
  );

  // 9. Perimeter Glowing Lantern Posts
  const lanternOrbs: THREE.Mesh[] = [];
  for (const [lx, lz] of [
    [-4.3, 0.55],
    [-4.2, 2.7],
    [6.35, -1.6],
    [6.5, 0.9],
  ] as const) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 2.45, 8)), matDarkWood);
    post.position.set(lx, 1.225, lz);
    const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 12, 10)), matLanternGlow);
    orb.position.set(lx, 2.6, lz);
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.22, 8)), matRoofRed);
    cap.position.set(lx, 2.86, lz);
    group.add(post, orb, cap);
    lanternOrbs.push(orb);
  }

  // 10. Floating Sky Lanterns & Gently Falling Sacred Lotus Petals
  const skyLanterns: Array<{ mesh: THREE.Group; baseX: number; baseZ: number; phase: number; speed: number }> = [];
  const slGeo = trackGeo(new THREE.CylinderGeometry(0.2, 0.14, 0.42, 8));
  for (let i = 0; i < 10; i += 1) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(slGeo, matLanternGlow);
    g.add(body);
    const bx = -8.5 + ((i * 3.7) % 17);
    const bz = -6.5 - (i % 5) * 2.8;
    g.position.set(bx, 3.2 + (i % 4) * 2.0, bz);
    group.add(g);
    skyLanterns.push({ mesh: g, baseX: bx, baseZ: bz, phase: i * 1.15, speed: 0.28 + (i % 3) * 0.08 });
  }

  const petals: Array<{ mesh: THREE.Mesh; x: number; z: number; phase: number }> = [];
  const petalGeo = trackGeo(new THREE.PlaneGeometry(0.14, 0.09));
  for (let i = 0; i < 18; i += 1) {
    const p = new THREE.Mesh(petalGeo, matPetal);
    const px = -6 + ((i * 2.3) % 12);
    const pz = -4 + ((i * 1.7) % 7);
    p.position.set(px, 1 + (i % 5) * 0.9, pz);
    group.add(p);
    petals.push({ mesh: p, x: px, z: pz, phase: i * 0.9 });
  }

  // Fireflies gently twinkling near Bodhi tree & pond
  const fireflies: Array<{ mesh: THREE.Mesh; cx: number; cz: number; phase: number }> = [];
  const ffGeo = trackGeo(new THREE.SphereGeometry(0.045, 6, 5));
  for (let i = 0; i < 8; i += 1) {
    const m = new THREE.Mesh(ffGeo, matFirefly);
    const isPond = i % 2 === 0;
    const cx = isPond ? 4.55 : -5.8;
    const cz = isPond ? 1.85 : -3.2;
    group.add(m);
    fireflies.push({ mesh: m, cx, cz, phase: i * 0.85 });
  }

  const update = (timeSec: number): void => {
    // Gentle Buddhist flag ripple
    for (let i = 0; i < flags.length; i += 1) {
      flags[i].rotation.y = Math.sin(timeSec * 2.1 + i * 1.4) * 0.16;
    }
    // Candle flame flicker (boosted on interaction)
    const candleBoost = isBoosted("mb_candles", timeSec) || isBoosted("mb_stupa_altar", timeSec) ? 1.35 : 1.0;
    for (let i = 0; i < candleFlames.length; i += 1) {
      const f = candleFlames[i];
      const sc = candleBoost * (0.9 + Math.sin(timeSec * 9.5 + i * 2.1) * 0.16);
      f.scale.set(0.95, sc, 0.95);
    }
    // Bodhi gentle sacred breeze sway
    const bodhiAmp = isBoosted("mb_bodhi", timeSec) ? 0.05 : 0.02;
    bodhi.rotation.z = Math.sin(timeSec * 0.85) * bodhiAmp;

    // Pond floating lotus candle boats slowly orbiting
    const pondSpeed = isBoosted("mb_lotus_pond", timeSec) ? 0.45 : 0.22;
    for (let i = 0; i < pondLotuses.length; i += 1) {
      const l = pondLotuses[i];
      const a = timeSec * pondSpeed + l.phase;
      l.grp.position.set(
        Math.cos(a) * l.r,
        0.09 + Math.sin(timeSec * 1.8 + l.phase) * 0.015,
        Math.sin(a) * l.r
      );
    }
    // Incense smoke rising cleanly
    for (let i = 0; i < smokePuffs.length; i += 1) {
      const sm = smokePuffs[i];
      const cyc = (timeSec * 0.34 + sm.phase) % 1;
      sm.mesh.position.set(
        4.15 + Math.sin(cyc * 5 + i) * 0.14,
        0.78 + cyc * 1.85,
        -1.1 + Math.cos(cyc * 4 + i) * 0.09
      );
      sm.mesh.scale.setScalar(0.55 + cyc * 1.35);
    }
    // Sky lanterns drifting upward gently in loop
    for (let i = 0; i < skyLanterns.length; i += 1) {
      const sl = skyLanterns[i];
      const cyc = (timeSec * sl.speed * 0.2 + sl.phase) % 1;
      sl.mesh.position.set(
        sl.baseX + Math.sin(timeSec * 0.55 + sl.phase) * 0.65,
        2.6 + cyc * 11.5,
        sl.baseZ
      );
      sl.mesh.rotation.y = timeSec * 0.3 + sl.phase;
    }
    // Drifting lotus petals
    for (let i = 0; i < petals.length; i += 1) {
      const pt = petals[i];
      const cyc = (timeSec * 0.16 + pt.phase) % 1;
      pt.mesh.position.set(
        pt.x + Math.sin(timeSec * 0.9 + pt.phase) * 0.55,
        5.2 - cyc * 5.05,
        pt.z + Math.cos(timeSec * 0.7 + pt.phase) * 0.35
      );
      pt.mesh.rotation.set(timeSec * 0.8 + pt.phase, timeSec * 1.1, pt.phase);
    }
    // Soft golden fireflies
    for (let i = 0; i < fireflies.length; i += 1) {
      const ff = fireflies[i];
      const a = timeSec * 0.85 + ff.phase;
      ff.mesh.position.set(
        ff.cx + Math.cos(a) * 1.25,
        0.75 + Math.sin(a * 1.6) * 0.55,
        ff.cz + Math.sin(a) * 1.15
      );
      const glow = 0.5 + 0.5 * Math.sin(timeSec * 3.8 + ff.phase * 2);
      ff.mesh.scale.setScalar(0.55 + glow * 0.75);
    }
    // Gentle moon halo pulse
    const haloScale = 1 + Math.sin(timeSec * 0.9) * 0.045;
    moonHalo1.scale.setScalar(haloScale);
    moonHalo2.scale.setScalar(1 + Math.cos(timeSec * 0.65) * 0.055);
  };

  let lastProx = -1;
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

  const boost = (id: string, until: number): void => {
    const prev = boosts.get(id) ?? 0;
    if (until > prev) boosts.set(id, until);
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
    anchors.length = 0;
    boosts.clear();
  };

  return { update, updateProximity, interactAtWorldPoint, dispose };
}
