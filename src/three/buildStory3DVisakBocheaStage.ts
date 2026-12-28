import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerVisakBocheaController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface VisakBocheaAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

function createVisakCourtyardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4d3f3c";
    ctx.fillRect(0, 0, 512, 512);
    // Warm ivory-rose sandstone tiles
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#d2c0ad" : "#c4b09b";
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }
    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 234, col: "#7c2d12" },
      { r: 218, col: "#f59e0b" },
      { r: 202, col: "#f5ebe0" },
      { r: 152, col: "#be185d" },
      { r: 140, col: "#fde68a" },
      { r: 128, col: "#fdf2f8" },
      { r: 64, col: "#d97706" },
      { r: 46, col: "#fffbeb" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    // 12-petal sacred lotus mandala radiating from the center
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 12; i += 1) {
      ctx.save();
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.quadraticCurveTo(22, -90, 0, -124);
      ctx.quadraticCurveTo(-22, -90, 0, -48);
      ctx.fillStyle = i % 2 === 0 ? "rgba(244, 114, 182, 0.55)" : "rgba(251, 191, 36, 0.5)";
      ctx.fill();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createVisakGroundTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#223322";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i += 1) {
      const x = (i * 211) % 512;
      const y = (i * 307) % 512;
      ctx.fillStyle =
        i % 4 === 0 ? "#2f4730" : i % 4 === 1 ? "#1c2b1c" : i % 4 === 2 ? "#3d332d" : "#4b2c3b";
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

function createVisakSignboardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#4a1932");
    grad.addColorStop(1, "#23121c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 512);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, 732, 476);
    ctx.strokeStyle = "#f472b6";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 696, 440);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 46px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("បុណ្យវិសាខបូជា", 384, 114);

    ctx.fillStyle = "#fbcfe8";
    ctx.font = "bold 33px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("ថ្ងៃ ១៥ កើត ខែពិសាខ (ពេញបូណ៌មី)", 384, 178);

    ctx.strokeStyle = "rgba(250,204,21,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(96, 212);
    ctx.lineTo(672, 212);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fef9c3";
    ctx.font = "bold 30px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("• ប្រសូតិ · នាសួនលុម្ពិនី", 96, 286);
    ctx.fillText("• ត្រាស់ដឹង · ក្រោមដើមពោធិ៍", 96, 356);
    ctx.fillText("• បរិនិព្វាន · ក្រោមដើមសាលព្រឹក្ស", 96, 426);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createLotusPondTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
    g.addColorStop(0, "#2b5e82");
    g.addColorStop(0.58, "#183b5c");
    g.addColorStop(1, "#0f243d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(251, 207, 232, 0.25)";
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
 * Animated 3D Khmer Visak Bochea (Vesak) Festival Stage (`khmer_visak_bochea`)
 * Celebrated on the 15th waxing full moon of Pisak month (`ថ្ងៃ ១៥ កើត ខែពិសាខ`).
 * Commemorates the three sacred events: Birth, Enlightenment, and Parinirvana.
 */
export function buildKhmerVisakBocheaStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerVisakBocheaController {
  const { trackGeo, trackMat } = helpers;
  const anchors: VisakBocheaAnchor[] = [];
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
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createVisakGroundTex()), roughness: 0.94, metalness: 0.02 })
  );
  const matPlaza = trackMat(
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createVisakCourtyardTex()), roughness: 0.64, metalness: 0.09 })
  );
  const matStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcab9a6, roughness: 0.76, metalness: 0.04 })
  );
  const matDarkWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4d2822, roughness: 0.68, metalness: 0.05 })
  );
  const matGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 })
  );
  const matGoldGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.0,
      roughness: 0.24,
      metalness: 0.56,
    })
  );
  const matSaffronCloth = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.65, metalness: 0.04 })
  );
  const matRoofCrimson = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.44, metalness: 0.14 })
  );
  const matWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbf7f2, roughness: 0.62, metalness: 0.04 })
  );
  const matFlame = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047 }));
  const matLanternGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff1f2,
      emissive: 0xfb923c,
      emissiveIntensity: 1.4,
      roughness: 0.3,
    })
  );
  const matSanctuaryGlow = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde68a }));
  const matLotusPink = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xbe185d,
      emissiveIntensity: 0.26,
      roughness: 0.48,
    })
  );
  const matLotusWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff1f2,
      emissive: 0xfbcfe8,
      emissiveIntensity: 0.18,
      roughness: 0.46,
    })
  );
  const matWaterBowl = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.28, transparent: true, opacity: 0.85 })
  );
  const matLeaf = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2e6f38, roughness: 0.82, metalness: 0.02 })
  );
  const matLeafBright = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b9450, roughness: 0.78, metalness: 0.02 })
  );
  const matSalaBlossom = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf9a8d4,
      emissive: 0xec4899,
      emissiveIntensity: 0.14,
      roughness: 0.65,
    })
  );
  const matSalaCream = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffe4e6, roughness: 0.68, metalness: 0.02 })
  );
  const matTrunk = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.9, metalness: 0.02 })
  );
  const matPond = trackMat(
    new THREE.MeshStandardMaterial({
      map: trackLocalTex(createLotusPondTex()),
      roughness: 0.16,
      metalness: 0.34,
      transparent: true,
      opacity: 0.92,
    })
  );
  const matFlag = trackMat(
    new THREE.MeshStandardMaterial({
      map: trackLocalTex(createBuddhistFlagTex()),
      roughness: 0.72,
      side: THREE.DoubleSide,
    })
  );
  const matSignTex = trackMat(
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createVisakSignboardTex()), roughness: 0.45, metalness: 0.08 })
  );
  const matSmoke = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.4, depthWrite: false })
  );
  const matMoon = trackMat(new THREE.MeshBasicMaterial({ color: 0xfff5dc }));
  const matMoonHalo = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfdc8a4, transparent: true, opacity: 0.17, depthWrite: false })
  );
  const matMoonHaloOuter = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf9a8d4, transparent: true, opacity: 0.11, depthWrite: false })
  );
  const matPetal = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfbcfe8, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  const matPetalCream = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfef3c7, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
  );
  const matFirefly = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const matAuraRing = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );

  // 1. Ground & Open Sacred Lotus Mandala Courtyard
  const ground = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(46, 48)), matGround);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const plaza = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.4, 4.55, 0.12, 48)), matPlaza);
  plaza.position.set(0, 0.0, -0.2);
  plaza.receiveShadow = true;
  group.add(plaza);

  const plazaRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(4.45, 0.085, 8, 48)), matGold);
  plazaRim.rotation.x = Math.PI / 2;
  plazaRim.position.set(0, 0.07, -0.2);
  group.add(plazaRim);

  // 2. Luminous Rose-Gold Full Moon of Pisak Month (15 Koeut Pisak)
  const moonGroup = new THREE.Group();
  moonGroup.position.set(0, 12.2, -24.5);
  const moonSphere = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.65, 28, 22)), matMoon);
  const moonHalo1 = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(4.35, 32)), matMoonHalo);
  moonHalo1.position.z = -0.1;
  const moonHalo2 = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(6.8, 32)), matMoonHaloOuter);
  moonHalo2.position.z = -0.2;
  moonGroup.add(moonSphere, moonHalo1, moonHalo2);
  group.add(moonGroup);

  // Twinkling twilight stars
  const starGeo = trackGeo(new THREE.SphereGeometry(0.08, 6, 5));
  for (let s = 0; s < 32; s += 1) {
    const star = new THREE.Mesh(starGeo, matMoon);
    const ang = (s / 32) * Math.PI * 2 + (s % 5) * 0.22;
    const rad = 16 + (s % 6) * 2.5;
    star.position.set(
      Math.cos(ang) * rad,
      8.8 + (s % 7) * 1.4,
      -20 - Math.abs(Math.sin(ang)) * 10
    );
    group.add(star);
  }

  // 3. Grand Triple-Spire Sacred Khmer Sanctuary (rear center — symbolizes Birth, Enlightenment, Parinirvana)
  const vihear = new THREE.Group();
  vihear.position.set(0, 0, -9.8);
  const vBase1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.2, 0.75, 5.4)), matStone);
  vBase1.position.y = 0.375;
  vBase1.receiveShadow = true;
  const vBase2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.0, 0.6, 4.6)), matWhite);
  vBase2.position.y = 1.05;
  const vHall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 3.2, 3.8)), matWhite);
  vHall.position.y = 2.95;
  vHall.castShadow = true;
  const vDoorGlow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.85, 2.55)), matSanctuaryGlow);
  vDoorGlow.position.set(0, 2.6, 1.92);
  const vDoorArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.25, 0.3, 0.3)), matGold);
  vDoorArch.position.set(0, 3.96, 1.98);
  vihear.add(vBase1, vBase2, vHall, vDoorGlow, vDoorArch);

  for (const cx of [-2.85, -1.7, 1.7, 2.85]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 3.1, 10)), matGold);
    col.position.set(cx, 2.9, 2.1);
    col.castShadow = true;
    vihear.add(col);
  }

  const roof1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(5.8, 2.1, 4)), matRoofCrimson);
  roof1.rotation.y = Math.PI / 4;
  roof1.scale.set(1.24, 1, 0.78);
  roof1.position.y = 5.45;
  roof1.castShadow = true;
  const roof2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.9, 1.75, 4)), matRoofCrimson);
  roof2.rotation.y = Math.PI / 4;
  roof2.scale.set(1.18, 1, 0.74);
  roof2.position.y = 6.72;
  // Triple golden spires representing the 3 sacred events of Visak Bochea
  const mainSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.46, 3.0, 8)), matGoldGlow);
  mainSpire.position.y = 8.75;
  const sideSpireGeo = trackGeo(new THREE.ConeGeometry(0.3, 2.1, 8));
  const spireL = new THREE.Mesh(sideSpireGeo, matGold);
  spireL.position.set(-2.3, 7.25, 0);
  const spireR = new THREE.Mesh(sideSpireGeo, matGold);
  spireR.position.set(2.3, 7.25, 0);
  vihear.add(roof1, roof2, mainSpire, spireL, spireR);
  group.add(vihear);
  registerAnchor(
    "vb_vihear",
    "ព្រះវិហារបុណ្យវិសាខបូជា",
    "សំពះព្រះវិហារកំពូលបី រំឭកប្រសូតិ ត្រាស់ដឹង និងបរិនិព្វាន!",
    "bridge",
    0,
    -9.2,
    3.6
  );

  // Fluttering 5-color Buddhist flags flanking the Vihear
  const flags: THREE.Mesh[] = [];
  for (const fx of [-5.4, 5.4]) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 5.25, 8)), matGold);
    pole.position.set(fx, 2.625, -5.85);
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.55, 0.96, 4, 2)), matFlag);
    flag.position.set(fx + (fx < 0 ? 0.8 : -0.8), 4.58, -5.85);
    group.add(pole, flag);
    flags.push(flag);
  }

  // 4. Four Lotus Candle-Lit Circumambulation Stations (outside inner r=3.4 courtyard)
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
    const stand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.25, 0.86, 10)), matStone);
    stand.position.y = 0.43;
    stand.castShadow = true;
    const lotusTray = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.2, 0.14, 12)), matLotusPink);
    lotusTray.position.y = 0.91;
    const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.34, 0.035, 6, 16)), matGold);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.97;
    const candle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.072, 0.36, 8)), matWhite);
    candle.position.y = 1.15;
    const flame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.055, 0.19, 7)), matFlame);
    flame.position.y = 1.42;
    st.add(stand, lotusTray, rim, candle, flame);
    group.add(st);
    candleFlames.push(flame);
    if (idx === 0) {
      registerAnchor(
        "vb_candles",
        "ទៀនធូបផ្កាឈូកវិសាខបូជា",
        "អុជទៀនធូបកាន់ផ្កាឈូកដើរប្រទក្សិណ ៣ ជុំបុណ្យវិសាខបូជា!",
        "rock",
        sx,
        sz,
        0.95
      );
    }
  });

  // 5. Three Sacred Events Signboard (left-front)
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
  const bRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.75, 0.55, 4)), matRoofCrimson);
  bRoof.rotation.y = Math.PI / 4;
  bRoof.scale.set(1.18, 1, 0.42);
  bRoof.position.set(0, 2.52, 0);
  board.add(panelFrame, panelFace, bRoof);
  group.add(board);
  registerAnchor(
    "vb_triple_board",
    "ក្ដារអភិលក្ខិតសម័យទាំង ៣ វិសាខបូជា",
    "អានអត្ថន័យបុណ្យវិសាខបូជា៖ ប្រសូតិ ត្រាស់ដឹង និងបរិនិព្វាន នាថ្ងៃ ១៥ កើត ខែពិសាខ!",
    "rock",
    -4.35,
    -1.75,
    1.15
  );

  // 6. Golden Stupa, Bathing-Water Blessing Basin & Lotus Offering Altar (right-front)
  const altarGrp = new THREE.Group();
  altarGrp.position.set(4.1, 0, -2.05);
  const stBase1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.72, 0.48, 1.68)), matStone);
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
  // Offering table with sacred water-blessing bowl & lotus blossoms
  const offeringTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 0.65, 0.54)), matDarkWood);
  offeringTable.position.set(0, 0.325, 1.08);
  const bowlOuter = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.2, 0.16, 14)), matGold);
  bowlOuter.position.set(0, 0.72, 1.08);
  const bowlWater = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.24, 14)), matWaterBowl);
  bowlWater.rotation.x = -Math.PI / 2;
  bowlWater.position.set(0, 0.805, 1.08);
  const altarCandle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.048, 0.24, 8)), matWhite);
  altarCandle.position.set(-0.42, 0.76, 1.08);
  const altarFlame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.045, 0.14, 6)), matFlame);
  altarFlame.position.set(-0.42, 0.96, 1.08);
  candleFlames.push(altarFlame);
  const altarLotus = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 10, 8)), matLotusPink);
  altarLotus.scale.set(1.25, 0.58, 1.25);
  altarLotus.position.set(0.42, 0.72, 1.08);
  altarGrp.add(stBase1, stBase2, stBell, stSpire, offeringTable, bowlOuter, bowlWater, altarCandle, altarFlame, altarLotus);
  group.add(altarGrp);
  registerAnchor(
    "vb_offering_altar",
    "ព្រះចេតិយ & រានបូជាទឹកអប់ផ្កាឈូក",
    "ស្រង់ព្រះ ថ្វាយផ្កាឈូក ទៀនធូប និងបួងសួងសុំសេចក្ដីសុខសន្តិភាព!",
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

  // 7. Sacred Bodhi Tree with Saffron Cloth & Enlightenment Halo (left perimeter)
  const bodhi = new THREE.Group();
  bodhi.position.set(-5.95, 0, -3.25);
  const bTrunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.58, 3.35, 10)), matTrunk);
  bTrunk.position.y = 1.675;
  bTrunk.castShadow = true;
  const cloth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.44, 0.5, 0.7, 12)), matSaffronCloth);
  cloth.position.y = 1.25;
  const bodhiAura = new THREE.Mesh(trackGeo(new THREE.RingGeometry(1.05, 1.22, 28)), matAuraRing);
  bodhiAura.rotation.x = -Math.PI / 2;
  bodhiAura.position.y = 0.08;
  bodhi.add(bTrunk, cloth, bodhiAura);
  const bOffsets: ReadonlyArray<[number, number, number, number, THREE.Material]> = [
    [0, 3.95, 0, 1.9, matLeaf],
    [-1.18, 3.6, 0.38, 1.38, matLeafBright],
    [1.22, 3.7, -0.32, 1.32, matLeaf],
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
    "vb_bodhi",
    "ដើមពោធិ៍ត្រាស់ដឹង",
    "សមាធិក្រោមដើមពោធិ៍សក្ការៈ រំឭកថ្ងៃត្រាស់ដឹងនៃព្រះសម្មាសម្ពុទ្ធ!",
    "tree",
    -5.95,
    -3.25,
    1.15
  );

  // 8. Flowering Sala Tree (right perimeter — Lumbini Birth & Kusinara Parinirvana)
  const sala = new THREE.Group();
  sala.position.set(5.85, 0, -3.05);
  const sTrunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.26, 0.44, 3.15, 10)), matTrunk);
  sTrunk.position.y = 1.575;
  sTrunk.castShadow = true;
  sala.add(sTrunk);
  const sOffsets: ReadonlyArray<[number, number, number, number, THREE.Material]> = [
    [0, 3.75, 0, 1.55, matSalaBlossom],
    [-1.05, 3.35, 0.35, 1.15, matSalaCream],
    [1.08, 3.45, -0.25, 1.12, matSalaBlossom],
    [0.1, 4.7, 0.1, 1.05, matSalaCream],
  ];
  sOffsets.forEach(([x, y, z, r, m]) => {
    const puff = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 1)), m);
    puff.position.set(x, y, z);
    puff.castShadow = true;
    sala.add(puff);
  });
  group.add(sala);
  registerAnchor(
    "vb_sala_tree",
    "ដើមសាលព្រឹក្សវិសាខបូជា",
    "គយគន់ផ្កាសាលព្រឹក្ស រំឭកព្រះពុទ្ធប្រសូតិ និងបរិនិព្វាន!",
    "tree",
    5.85,
    -3.05,
    1.15
  );

  // 9. Lumbini Glowing Lotus Candle Pond (right-front)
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
  for (let i = 0; i < 6; i += 1) {
    const lg = new THREE.Group();
    const petal = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.14, 9, 7)),
      i % 2 === 0 ? matLotusPink : matLotusWhite
    );
    petal.scale.set(1.35, 0.48, 1.35);
    const fl = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.045, 0.15, 6)), matFlame);
    fl.position.y = 0.12;
    lg.add(petal, fl);
    pondGrp.add(lg);
    pondLotuses.push({ grp: lg, phase: (i / 6) * Math.PI * 2, r: 0.38 + (i % 3) * 0.25 });
  }
  group.add(pondGrp);
  registerAnchor(
    "vb_lotus_pond",
    "ស្រះផ្កាឈូកលុម្ពិនី",
    "បណ្ដែតប្រទីបផ្កាឈូកឧទ្ទិសដល់ព្រះរតនត្រ័យនាថ្ងៃវិសាខបូជា!",
    "water",
    4.55,
    1.85,
    1.35
  );

  // 10. Perimeter Glowing Lantern Posts
  for (const [lx, lz] of [
    [-4.3, 0.55],
    [-4.2, 2.7],
    [6.45, -1.4],
    [6.55, 0.95],
  ] as const) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 2.45, 8)), matDarkWood);
    post.position.set(lx, 1.225, lz);
    const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 12, 10)), matLanternGlow);
    orb.position.set(lx, 2.6, lz);
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.22, 8)), matRoofCrimson);
    cap.position.set(lx, 2.86, lz);
    group.add(post, orb, cap);
  }

  // 11. Floating Sky Lanterns & Gently Falling Sala/Lotus Petals
  const skyLanterns: Array<{ mesh: THREE.Group; baseX: number; baseZ: number; phase: number; speed: number }> = [];
  const slGeo = trackGeo(new THREE.CylinderGeometry(0.2, 0.14, 0.42, 8));
  for (let i = 0; i < 12; i += 1) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(slGeo, matLanternGlow);
    g.add(body);
    const bx = -9.0 + ((i * 3.4) % 18);
    const bz = -6.2 - (i % 5) * 2.8;
    g.position.set(bx, 3.0 + (i % 4) * 2.1, bz);
    group.add(g);
    skyLanterns.push({ mesh: g, baseX: bx, baseZ: bz, phase: i * 1.05, speed: 0.26 + (i % 3) * 0.08 });
  }

  const petals: Array<{ mesh: THREE.Mesh; x: number; z: number; phase: number }> = [];
  const petalGeo = trackGeo(new THREE.PlaneGeometry(0.14, 0.09));
  for (let i = 0; i < 22; i += 1) {
    const p = new THREE.Mesh(petalGeo, i % 2 === 0 ? matPetal : matPetalCream);
    const px = -6.5 + ((i * 2.1) % 13);
    const pz = -4.2 + ((i * 1.65) % 7.5);
    p.position.set(px, 1 + (i % 5) * 0.9, pz);
    group.add(p);
    petals.push({ mesh: p, x: px, z: pz, phase: i * 0.85 });
  }

  // Soft fireflies gently orbiting around the Bodhi tree, Sala tree, and lotus pond
  const fireflies: Array<{ mesh: THREE.Mesh; cx: number; cz: number; phase: number }> = [];
  const ffGeo = trackGeo(new THREE.SphereGeometry(0.045, 6, 5));
  for (let i = 0; i < 10; i += 1) {
    const m = new THREE.Mesh(ffGeo, matFirefly);
    const groupIdx = i % 3;
    const cx = groupIdx === 0 ? 4.55 : groupIdx === 1 ? -5.85 : 5.75;
    const cz = groupIdx === 0 ? 1.85 : groupIdx === 1 ? -3.2 : -3.0;
    group.add(m);
    fireflies.push({ mesh: m, cx, cz, phase: i * 0.78 });
  }

  const update = (timeSec: number): void => {
    for (let i = 0; i < flags.length; i += 1) {
      flags[i].rotation.y = Math.sin(timeSec * 2.0 + i * 1.5) * 0.16;
    }
    const candleBoost = isBoosted("vb_candles", timeSec) || isBoosted("vb_offering_altar", timeSec) ? 1.38 : 1.0;
    for (let i = 0; i < candleFlames.length; i += 1) {
      const f = candleFlames[i];
      const sc = candleBoost * (0.9 + Math.sin(timeSec * 9.2 + i * 2.0) * 0.16);
      f.scale.set(0.95, sc, 0.95);
    }
    // Gentle breeze sway for Bodhi and Sala trees
    const bodhiAmp = isBoosted("vb_bodhi", timeSec) ? 0.05 : 0.02;
    bodhi.rotation.z = Math.sin(timeSec * 0.8) * bodhiAmp;
    const auraPulse = 1 + Math.sin(timeSec * 1.6) * 0.06;
    bodhiAura.scale.setScalar(auraPulse);

    const salaAmp = isBoosted("vb_sala_tree", timeSec) ? 0.055 : 0.022;
    sala.rotation.z = Math.cos(timeSec * 0.9) * salaAmp;

    const pondSpeed = isBoosted("vb_lotus_pond", timeSec) ? 0.45 : 0.2;
    for (let i = 0; i < pondLotuses.length; i += 1) {
      const l = pondLotuses[i];
      const a = timeSec * pondSpeed + l.phase;
      l.grp.position.set(
        Math.cos(a) * l.r,
        0.09 + Math.sin(timeSec * 1.85 + l.phase) * 0.015,
        Math.sin(a) * l.r
      );
    }

    for (let i = 0; i < smokePuffs.length; i += 1) {
      const sm = smokePuffs[i];
      const cyc = (timeSec * 0.34 + sm.phase) % 1;
      sm.mesh.position.set(
        4.1 + Math.sin(cyc * 5 + i) * 0.14,
        0.78 + cyc * 1.9,
        -0.97 + Math.cos(cyc * 4 + i) * 0.09
      );
      sm.mesh.scale.setScalar(0.55 + cyc * 1.35);
    }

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

    for (let i = 0; i < petals.length; i += 1) {
      const pt = petals[i];
      const cyc = (timeSec * 0.15 + pt.phase) % 1;
      pt.mesh.position.set(
        pt.x + Math.sin(timeSec * 0.85 + pt.phase) * 0.6,
        5.3 - cyc * 5.15,
        pt.z + Math.cos(timeSec * 0.72 + pt.phase) * 0.38
      );
      pt.mesh.rotation.set(timeSec * 0.75 + pt.phase, timeSec * 1.05, pt.phase);
    }

    for (let i = 0; i < fireflies.length; i += 1) {
      const ff = fireflies[i];
      const a = timeSec * 0.82 + ff.phase;
      ff.mesh.position.set(
        ff.cx + Math.cos(a) * 1.28,
        0.78 + Math.sin(a * 1.55) * 0.55,
        ff.cz + Math.sin(a) * 1.15
      );
      const glow = 0.5 + 0.5 * Math.sin(timeSec * 3.6 + ff.phase * 2);
      ff.mesh.scale.setScalar(0.55 + glow * 0.75);
    }

    moonHalo1.scale.setScalar(1 + Math.sin(timeSec * 0.85) * 0.045);
    moonHalo2.scale.setScalar(1 + Math.cos(timeSec * 0.6) * 0.06);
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
