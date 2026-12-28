import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerChenhPreahVossaController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface ChenhVossaAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

function createChenhCourtyardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4d3e30";
    ctx.fillRect(0, 0, 512, 512);
    // Warm sunlit golden sandstone tiles after monsoon clears
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#d9bc8c" : "#c9aa78";
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }
    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 234, col: "#78350f" },
      { r: 218, col: "#fbbf24" },
      { r: 202, col: "#f7ebd2" },
      { r: 148, col: "#b45309" },
      { r: 134, col: "#fef3c7" },
      { r: 120, col: "#f9eed7" },
      { r: 64, col: "#d97706" },
      { r: 44, col: "#fffbeb" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    // 16 radiant sun-rays celebrating clear post-rain full moon
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 16; i += 1) {
      ctx.save();
      ctx.rotate((i / 16) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(46, -4);
      ctx.lineTo(120, 0);
      ctx.lineTo(46, 4);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? "rgba(217, 119, 6, 0.55)" : "rgba(251, 191, 36, 0.45)";
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createChenhGroundTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#2b4228";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i += 1) {
      const x = (i * 199) % 512;
      const y = (i * 317) % 512;
      ctx.fillStyle = i % 3 === 0 ? "#385734" : i % 3 === 1 ? "#243822" : "#4d4530";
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

function createChenhSignboardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#4c1d3d");
    grad.addColorStop(1, "#1e1b2e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 512);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, 732, 476);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 696, 440);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 45px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("បុណ្យចេញព្រះវស្សា", 384, 114);

    ctx.fillStyle = "#fed7aa";
    ctx.font = "bold 32px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("ថ្ងៃ ១៥ កើត ខែអស្សុជ (ពេញបូណ៌មី)", 384, 178);

    ctx.strokeStyle = "rgba(250,204,21,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(92, 212);
    ctx.lineTo(676, 212);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fef9c3";
    ctx.font = "bold 29px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("• បញ្ចប់ការគង់ចាំព្រះវស្សា ៣ ខែ", 88, 288);
    ctx.fillText("• ពិធីបវារណា និងរាប់បាត្រទេវោ", 88, 358);
    ctx.fillText("• បើករដូវបុណ្យកឋិនទានប្រពៃណី", 88, 428);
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
    g.addColorStop(0, "#2f5f8f");
    g.addColorStop(0.58, "#183c63");
    g.addColorStop(1, "#0f2340");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(254, 243, 199, 0.28)";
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
 * Animated 3D Khmer Chenh Preah Vossa Stage (`khmer_chenh_preah_vossa`)
 * Celebrates the joyful end of the 3-month Buddhist Rainy Season Retreat (`ថ្ងៃ ១៥ កើត ខែអស្សុជ`).
 * Features a clearing golden harvest full moon sky, sunlit sandstone courtyard,
 * Vihear with ceremonial stairway (Tak Bat Devo), Tak Bat Devo silver alms bowls table,
 * swinging bronze temple bell tower, signboard, candle-lantern stations, Bodhi tree,
 * lotus offering pond, rising sky lanterns, and drifting golden-pink petals.
 */
export function buildKhmerChenhPreahVossaStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerChenhPreahVossaController {
  const { trackGeo, trackMat } = helpers;
  const anchors: ChenhVossaAnchor[] = [];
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
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createChenhGroundTex()), roughness: 0.92, metalness: 0.03 })
  );
  const matPlaza = trackMat(
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createChenhCourtyardTex()), roughness: 0.62, metalness: 0.1 })
  );
  const matStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbb692, roughness: 0.72, metalness: 0.05 })
  );
  const matDarkWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4f2c1b, roughness: 0.66, metalness: 0.05 })
  );
  const matGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 })
  );
  const matSilver = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 })
  );
  const matBronze = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.3, metalness: 0.82 })
  );
  const matGoldGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.05,
      roughness: 0.24,
      metalness: 0.56,
    })
  );
  const matSaffronCloth = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.64, metalness: 0.04 })
  );
  const matRoofOrange = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.42, metalness: 0.18 })
  );
  const matRoofCrimson = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.44, metalness: 0.14 })
  );
  const matWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.62, metalness: 0.04 })
  );
  const matFlame = trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047 }));
  const matLanternGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff8d6,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.48,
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
  const matLeaf = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x357a38, roughness: 0.8, metalness: 0.03 })
  );
  const matLeafGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5ca342, roughness: 0.76, metalness: 0.03 })
  );
  const matTrunk = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5b3f29, roughness: 0.88, metalness: 0.02 })
  );
  const matPond = trackMat(
    new THREE.MeshStandardMaterial({
      map: trackLocalTex(createPondWaterTex()),
      roughness: 0.14,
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
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createChenhSignboardTex()), roughness: 0.42, metalness: 0.1 })
  );
  const matSmoke = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.4, depthWrite: false })
  );
  const matMoon = trackMat(new THREE.MeshBasicMaterial({ color: 0xfff8dc }));
  const matMoonHalo = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfcd34d, transparent: true, opacity: 0.18, depthWrite: false })
  );
  const matPetalGold = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
  );
  const matPetalPink = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfbcfe8, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
  );
  const matFirefly = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));

  // 1. Ground & Open Sun-Lotus Sandstone Courtyard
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

  // 2. Radiant Harvest Full Moon of Assoj (15 Koeut Assoj)
  const moonGroup = new THREE.Group();
  moonGroup.position.set(0, 12.6, -24.5);
  const moonSphere = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(2.65, 28, 22)), matMoon);
  const moonHalo1 = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(4.4, 32)), matMoonHalo);
  moonHalo1.position.z = -0.12;
  const moonHalo2 = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(6.7, 32)), matMoonHalo);
  moonHalo2.position.z = -0.24;
  moonGroup.add(moonSphere, moonHalo1, moonHalo2);
  group.add(moonGroup);

  const starGeo = trackGeo(new THREE.SphereGeometry(0.08, 6, 5));
  for (let s = 0; s < 34; s += 1) {
    const star = new THREE.Mesh(starGeo, matMoon);
    const ang = (s / 34) * Math.PI * 2 + (s % 5) * 0.2;
    const rad = 16 + (s % 7) * 2.4;
    star.position.set(
      Math.cos(ang) * rad,
      8.8 + (s % 7) * 1.4,
      -20 - Math.abs(Math.sin(ang)) * 10
    );
    group.add(star);
  }

  // 3. Illuminated Vihear Sanctuary with Ceremonial Tak Bat Devo Stairway (rear center)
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

  // Ceremonial Tak Bat Devo stepped stairway descending forward
  for (let s = 0; s < 4; s += 1) {
    const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.5, 0.22, 0.45)), matStone);
    step.position.set(0, 0.11 + (3 - s) * 0.22, 2.65 + s * 0.42);
    vihear.add(step);
  }
  for (const railX of [-1.3, 1.3]) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.8, 8)), matGold);
    post.position.set(railX, 0.4, 3.85);
    vihear.add(post);
  }

  for (const cx of [-2.85, -1.7, 1.7, 2.85]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 3.1, 10)), matGold);
    col.position.set(cx, 2.9, 2.1);
    col.castShadow = true;
    vihear.add(col);
  }
  const roof1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(5.8, 2.1, 4)), matRoofCrimson);
  roof1.rotation.y = Math.PI / 4;
  roof1.scale.set(1.24, 1, 0.8);
  roof1.position.y = 5.45;
  roof1.castShadow = true;
  const roof2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.9, 1.75, 4)), matRoofOrange);
  roof2.rotation.y = Math.PI / 4;
  roof2.scale.set(1.18, 1, 0.74);
  roof2.position.y = 6.72;
  const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.46, 2.95, 8)), matGoldGlow);
  spire.position.y = 8.72;
  vihear.add(roof1, roof2, spire);
  group.add(vihear);
  registerAnchor(
    "cnp_vihear",
    "ព្រះវិហារបុណ្យចេញព្រះវស្សា",
    "ថ្វាយបង្គំព្រះវិហារភ្លើងមាស និងជណ្ដើរពិធីបវារណា រាប់បាត្រទេវោ!",
    "bridge",
    0,
    -9.2,
    3.6
  );

  // Festive fluttering 5-color Buddhist flags
  const flags: THREE.Mesh[] = [];
  for (const fx of [-5.35, 5.35]) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 5.2, 8)), matGold);
    pole.position.set(fx, 2.6, -5.8);
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.55, 0.96, 4, 2)), matFlag);
    flag.position.set(fx + (fx < 0 ? 0.8 : -0.8), 4.55, -5.8);
    group.add(pole, flag);
    flags.push(flag);
  }

  // 4. Four Golden Candle & Lantern Stations (outside inner r=3.4 plaza)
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
    const stand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.25, 0.82, 10)), matStone);
    stand.position.y = 0.41;
    stand.castShadow = true;
    const tray = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.22, 0.12, 12)), matGold);
    tray.position.y = 0.88;
    const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 10)), matLanternGlow);
    orb.position.y = 1.09;
    const flame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.052, 0.18, 7)), matFlame);
    flame.position.y = 1.34;
    st.add(stand, tray, orb, flame);
    group.add(st);
    candleFlames.push(flame);
    if (idx === 0) {
      registerAnchor(
        "cnp_lanterns",
        "គោមទៀនបុណ្យចេញព្រះវស្សា",
        "បំភ្លឺគោមទៀនអបអរការបញ្ចប់ការគង់ចាំព្រះវស្សា ៣ ខែ!",
        "rock",
        sx,
        sz,
        0.95
      );
    }
  });

  // 5. Chenh Preah Vossa Signboard (left-front)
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
  const bRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.75, 0.55, 4)), matRoofOrange);
  bRoof.rotation.y = Math.PI / 4;
  bRoof.scale.set(1.18, 1, 0.42);
  bRoof.position.set(0, 2.52, 0);
  board.add(panelFrame, panelFace, bRoof);
  group.add(board);
  registerAnchor(
    "cnp_board",
    "ក្ដារបុណ្យចេញព្រះវស្សា ១៥ កើត ខែអស្សុជ",
    "អានអត្ថន័យបុណ្យចេញព្រះវស្សា ពិធីបវារណា និងរដូវកឋិនទាន!",
    "rock",
    -4.35,
    -1.75,
    1.15
  );

  // 6. Golden Stupa & Tak Bat Devo Alms-Offering Table (right-front)
  const altarGrp = new THREE.Group();
  altarGrp.position.set(4.1, 0, -2.05);
  const stBase1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.7, 0.48, 1.66)), matStone);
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
  // Alms offering table with 3 glistening silver-gold bowls & folded saffron Kathin robe
  const offeringTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 0.65, 0.58)), matDarkWood);
  offeringTable.position.set(0, 0.325, 1.08);
  for (let i = 0; i < 3; i += 1) {
    const bowl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 12, 10)), i === 1 ? matGold : matSilver);
    bowl.scale.set(1.08, 0.82, 1.08);
    bowl.position.set(-0.38 + i * 0.38, 0.76, 1.02);
    altarGrp.add(bowl);
  }
  const kathinRobe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.14, 0.24)), matSaffronCloth);
  kathinRobe.position.set(0, 0.72, 1.24);
  altarGrp.add(stBase1, stBase2, stBell, stSpire, offeringTable, kathinRobe);
  group.add(altarGrp);
  registerAnchor(
    "cnp_alms_table",
    "តុរាប់បាត្រទេវោ & ព្រះចេតិយ",
    "រាប់បាត្រទេវោ និងវេរភត្តាហារប្រគេនព្រះសង្ឃនាថ្ងៃចេញព្រះវស្សា!",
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

  // 7. Post-Monsoon Sacred Bodhi Tree (left perimeter)
  const bodhi = new THREE.Group();
  bodhi.position.set(-5.95, 0, -3.25);
  const bTrunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.56, 3.35, 10)), matTrunk);
  bTrunk.position.y = 1.675;
  bTrunk.castShadow = true;
  const cloth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.44, 0.5, 0.7, 12)), matSaffronCloth);
  cloth.position.y = 1.25;
  bodhi.add(bTrunk, cloth);
  const bOffsets: ReadonlyArray<[number, number, number, number, THREE.Material]> = [
    [0, 3.95, 0, 1.9, matLeaf],
    [-1.18, 3.6, 0.38, 1.38, matLeafGold],
    [1.22, 3.7, -0.32, 1.32, matLeaf],
    [0.18, 5.0, 0.14, 1.28, matLeafGold],
  ];
  bOffsets.forEach(([x, y, z, r, m]) => {
    const puff = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 1)), m);
    puff.position.set(x, y, z);
    puff.castShadow = true;
    bodhi.add(puff);
  });
  group.add(bodhi);
  registerAnchor(
    "cnp_bodhi",
    "ដើមពោធិ៍ចេញព្រះវស្សា",
    "ជ្រកម្លប់ដើមពោធិ៍សក្ការៈ និងភាវនាព្រះធម៌ក្រោមពន្លឺព្រះខែ!",
    "tree",
    -5.95,
    -3.25,
    1.15
  );

  // 8. Swinging Bronze Temple Bell Tower (right perimeter)
  const bellTower = new THREE.Group();
  bellTower.position.set(5.85, 0, -3.05);
  const btBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.35, 1.75)), matStone);
  btBase.position.y = 0.175;
  bellTower.add(btBase);
  for (const [px, pz] of [
    [-0.68, -0.68],
    [0.68, -0.68],
    [-0.68, 0.68],
    [0.68, 0.68],
  ] as const) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.085, 2.55, 8)), matDarkWood);
    post.position.set(px, 1.6, pz);
    post.castShadow = true;
    bellTower.add(post);
  }
  const btRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.65, 1.15, 4)), matRoofCrimson);
  btRoof.rotation.y = Math.PI / 4;
  btRoof.position.y = 3.35;
  btRoof.castShadow = true;
  const bellPivot = new THREE.Group();
  bellPivot.position.set(0, 2.55, 0);
  const bellBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.36, 0.72, 14)), matBronze);
  bellBody.position.y = -0.58;
  const bellRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.36, 0.04, 6, 16)), matGold);
  bellRim.rotation.x = Math.PI / 2;
  bellRim.position.y = -0.92;
  bellPivot.add(bellBody, bellRim);
  bellTower.add(btRoof, bellPivot);
  group.add(bellTower);
  registerAnchor(
    "cnp_bell_tower",
    "ប៉មជួងវត្តចេញព្រះវស្សា",
    "ទូងជួងវត្តលាន់រំពងអបអរថ្ងៃបញ្ចប់បុណ្យចូលព្រះវស្សា!",
    "rock",
    5.85,
    -3.05,
    1.25
  );

  // 9. Starlit Lotus Offering Pond (right-front)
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
    const petal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 9, 7)), matLotusPink);
    petal.scale.set(1.35, 0.48, 1.35);
    const fl = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.045, 0.15, 6)), matFlame);
    fl.position.y = 0.12;
    lg.add(petal, fl);
    pondGrp.add(lg);
    pondLotuses.push({ grp: lg, phase: (i / 6) * Math.PI * 2, r: 0.38 + (i % 3) * 0.24 });
  }
  group.add(pondGrp);
  registerAnchor(
    "cnp_lotus_pond",
    "ស្រះផ្កាឈូកចេញព្រះវស្សា",
    "បណ្ដែតប្រទីបផ្កាឈូកអរគុណដល់ធម្មជាតិក្រោយរដូវភ្លៀង!",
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
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.22, 8)), matRoofOrange);
    cap.position.set(lx, 2.86, lz);
    group.add(post, orb, cap);
  }

  // 11. Floating Sky Lanterns & Falling Golden-Pink Petals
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
  for (let i = 0; i < 18; i += 1) {
    const p = new THREE.Mesh(petalGeo, i % 2 === 0 ? matPetalGold : matPetalPink);
    const px = -6.2 + ((i * 2.2) % 12.4);
    const pz = -4.0 + ((i * 1.7) % 7.2);
    p.position.set(px, 1 + (i % 5) * 0.9, pz);
    group.add(p);
    petals.push({ mesh: p, x: px, z: pz, phase: i * 0.85 });
  }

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
      flags[i].rotation.y = Math.sin(timeSec * 2.0 + i * 1.4) * 0.16;
    }
    const candleBoost = isBoosted("cnp_lanterns", timeSec) || isBoosted("cnp_alms_table", timeSec) ? 1.38 : 1.0;
    for (let i = 0; i < candleFlames.length; i += 1) {
      const f = candleFlames[i];
      const sc = candleBoost * (0.9 + Math.sin(timeSec * 9.5 + i * 2.1) * 0.16);
      f.scale.set(0.95, sc, 0.95);
    }
    const bellAmp = isBoosted("cnp_bell_tower", timeSec) ? 0.34 : 0.1;
    bellPivot.rotation.z = Math.sin(timeSec * (isBoosted("cnp_bell_tower", timeSec) ? 4.2 : 1.5)) * bellAmp;

    const bodhiAmp = isBoosted("cnp_bodhi", timeSec) ? 0.05 : 0.02;
    bodhi.rotation.z = Math.sin(timeSec * 0.85) * bodhiAmp;

    const pondSpeed = isBoosted("cnp_lotus_pond", timeSec) ? 0.45 : 0.22;
    for (let i = 0; i < pondLotuses.length; i += 1) {
      const l = pondLotuses[i];
      const a = timeSec * pondSpeed + l.phase;
      l.grp.position.set(
        Math.cos(a) * l.r,
        0.09 + Math.sin(timeSec * 1.8 + l.phase) * 0.015,
        Math.sin(a) * l.r
      );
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
      const cyc = (timeSec * 0.16 + pt.phase) % 1;
      pt.mesh.position.set(
        pt.x + Math.sin(timeSec * 0.9 + pt.phase) * 0.55,
        5.2 - cyc * 5.05,
        pt.z + Math.cos(timeSec * 0.7 + pt.phase) * 0.35
      );
      pt.mesh.rotation.set(timeSec * 0.8 + pt.phase, timeSec * 1.1, pt.phase);
    }
    for (let i = 0; i < fireflies.length; i += 1) {
      const ff = fireflies[i];
      const a = timeSec * 0.85 + ff.phase;
      ff.mesh.position.set(
        ff.cx + Math.cos(a) * 1.25,
        0.78 + Math.sin(a * 1.55) * 0.55,
        ff.cz + Math.sin(a) * 1.15
      );
      const glow = 0.5 + 0.5 * Math.sin(timeSec * 3.8 + ff.phase * 2);
      ff.mesh.scale.setScalar(0.55 + glow * 0.75);
    }
    moonHalo1.scale.setScalar(1 + Math.sin(timeSec * 0.9) * 0.045);
    moonHalo2.scale.setScalar(1 + Math.cos(timeSec * 0.65) * 0.055);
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
