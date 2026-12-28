import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerKathinTeanController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface KathinAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

function createKathinCourtyardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#8f6f46";
    ctx.fillRect(0, 0, 512, 512);
    // Warm golden sunlit temple tiles
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#edd7ad" : "#dfc390";
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }
    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 234, col: "#9a3412" },
      { r: 218, col: "#facc15" },
      { r: 202, col: "#fffbeb" },
      { r: 150, col: "#c2410c" },
      { r: 136, col: "#fde047" },
      { r: 122, col: "#fef3c7" },
      { r: 64, col: "#ea580c" },
      { r: 44, col: "#fff7ed" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    // Festive 12-petal saffron & gold Kathin rosette
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 12; i += 1) {
      ctx.save();
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.quadraticCurveTo(20, -88, 0, -120);
      ctx.quadraticCurveTo(-20, -88, 0, -46);
      ctx.fillStyle = i % 2 === 0 ? "rgba(234, 88, 12, 0.65)" : "rgba(250, 204, 21, 0.65)";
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

function createKathinGroundTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4d7c3f";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i += 1) {
      const x = (i * 223) % 512;
      const y = (i * 311) % 512;
      ctx.fillStyle = i % 3 === 0 ? "#5f914e" : i % 3 === 1 ? "#3f6a34" : "#6f8e4d";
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

function createKathinSignboardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#7c2d12");
    grad.addColorStop(1, "#431407");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 512);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, 732, 476);
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 696, 440);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 46px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("បុណ្យកឋិនទាន", 384, 114);

    ctx.fillStyle = "#fed7aa";
    ctx.font = "bold 30px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("១ រោច ខែអស្សុជ – ១៥ កើត ខែកត្តិក", 384, 178);

    ctx.strokeStyle = "rgba(250,204,21,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(86, 212);
    ctx.lineTo(682, 212);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fef9c3";
    ctx.font = "bold 29px 'Noto Sans Khmer', 'Khmer OS', sans-serif";
    ctx.fillText("• ដង្ហែអង្គកឋិន និងត្រៃចីវរ", 88, 288);
    ctx.fillText("• ដើមផ្កាប្រាក់ និងស្គរឆៃយ៉ាំ", 88, 358);
    ctx.fillText("• វេរចីវរកឋិនប្រគេនព្រះសង្ឃ", 88, 428);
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
    g.addColorStop(0, "#38bdf8");
    g.addColorStop(0.58, "#0284c7");
    g.addColorStop(1, "#0c4a6e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(254, 249, 195, 0.35)";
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
 * Animated 3D Khmer Bon Kathin Tean Stage (`khmer_kathin_tean`)
 * Celebrated for 29 days from 1 Roch Assoj to 15 Koeut Kadeuk.
 * Bright golden daytime temple procession atmosphere featuring an open rosette courtyard,
 * Khmer Vihear, 4 iconic money trees (ដើមផ្កាប្រាក់), stacked saffron Kathin robes altar,
 * Chhaiyam procession drum stand, Buddhist flags, sunlit lotus pond, and circling temple doves.
 */
export function buildKhmerKathinTeanStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerKathinTeanController {
  const { trackGeo, trackMat } = helpers;
  const anchors: KathinAnchor[] = [];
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
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createKathinGroundTex()), roughness: 0.92, metalness: 0.02 })
  );
  const matPlaza = trackMat(
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createKathinCourtyardTex()), roughness: 0.62, metalness: 0.08 })
  );
  const matStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9c7aa, roughness: 0.72, metalness: 0.04 })
  );
  const matDarkWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c2f1a, roughness: 0.65, metalness: 0.05 })
  );
  const matGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 })
  );
  const matGoldGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      roughness: 0.24,
      metalness: 0.6,
    })
  );
  const matSaffron = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.58, metalness: 0.05 })
  );
  const matRoofCrimson = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.42, metalness: 0.14 })
  );
  const matRoofGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.42, metalness: 0.16 })
  );
  const matWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: 0.62, metalness: 0.04 })
  );
  const matLotusPink = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.48 })
  );
  const matLeaf = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2f8540, roughness: 0.78, metalness: 0.02 })
  );
  const matLeafBright = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4da84c, roughness: 0.74, metalness: 0.02 })
  );
  const matTrunk = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x63442c, roughness: 0.88, metalness: 0.02 })
  );
  const matPond = trackMat(
    new THREE.MeshStandardMaterial({
      map: trackLocalTex(createPondWaterTex()),
      roughness: 0.14,
      metalness: 0.34,
      transparent: true,
      opacity: 0.92,
    })
  );
  const matFlag = trackMat(
    new THREE.MeshStandardMaterial({
      map: trackLocalTex(createBuddhistFlagTex()),
      roughness: 0.68,
      side: THREE.DoubleSide,
    })
  );
  const matSignTex = trackMat(
    new THREE.MeshStandardMaterial({ map: trackLocalTex(createKathinSignboardTex()), roughness: 0.45, metalness: 0.08 })
  );
  const matSmoke = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.36, depthWrite: false })
  );
  const matMoneyColors = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.42 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.42 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.42 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 })),
  ];
  const matPetalGold = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  const matPetalPink = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf9a8d4, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
  );
  const matDove = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }));

  // 1. Ground & Open Sunlit Kathin Procession Courtyard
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

  // 2. Radiant Golden Morning Sun Disc in Background
  const sunDisc = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(2.3, 24, 20)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfff7cc }))
  );
  sunDisc.position.set(6.5, 13.8, -26);
  group.add(sunDisc);

  // 3. Festive Khmer Vihear Sanctuary (rear center)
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
  const vDoor = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.85, 2.55)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.25 }))
  );
  vDoor.position.set(0, 2.6, 1.92);
  const vDoorArch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.25, 0.3, 0.3)), matGold);
  vDoorArch.position.set(0, 3.96, 1.98);
  vihear.add(vBase1, vBase2, vHall, vDoor, vDoorArch);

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
  const roof2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.9, 1.75, 4)), matRoofGold);
  roof2.rotation.y = Math.PI / 4;
  roof2.scale.set(1.18, 1, 0.74);
  roof2.position.y = 6.72;
  const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.46, 2.95, 8)), matGoldGlow);
  spire.position.y = 8.72;
  vihear.add(roof1, roof2, spire);
  group.add(vihear);
  registerAnchor(
    "kt_vihear",
    "ព្រះវិហារបុណ្យកឋិនទាន",
    "ដង្ហែអង្គកឋិនប្រទក្សិណព្រះវិហារ ៣ ជុំដោយសេចក្ដីសោមនស្ស!",
    "bridge",
    0,
    -9.2,
    3.6
  );

  // Fluttering 5-color Buddhist flags flanking the Vihear
  const flags: THREE.Mesh[] = [];
  for (const fx of [-5.35, 5.35]) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 5.25, 8)), matGold);
    pole.position.set(fx, 2.625, -5.8);
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.55, 0.96, 4, 2)), matFlag);
    flag.position.set(fx + (fx < 0 ? 0.8 : -0.8), 4.58, -5.8);
    group.add(pole, flag);
    flags.push(flag);
  }

  // Overhead festive pennant string behind courtyard
  const pennantGeo = trackGeo(new THREE.ConeGeometry(0.14, 0.28, 3));
  for (let i = 0; i < 11; i += 1) {
    const p = new THREE.Mesh(pennantGeo, matMoneyColors[i % matMoneyColors.length]);
    const t = i / 10;
    const px = -5.0 + t * 10.0;
    const py = 4.65 - Math.sin(t * Math.PI) * 0.65;
    p.rotation.x = Math.PI;
    p.position.set(px, py, -5.8);
    group.add(p);
  }

  // 4. Four Iconic Kathin Money Trees (ដើមផ្កាប្រាក់) outside inner r=3.4 plaza
  const moneyTrees: THREE.Group[] = [];
  const leafGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.34, 0.03));
  const treePositions: ReadonlyArray<[number, number]> = [
    [-3.15, -2.55],
    [3.15, -2.55],
    [-3.35, 1.55],
    [2.6, 2.3],
  ];
  treePositions.forEach(([sx, sz], idx) => {
    const mt = new THREE.Group();
    mt.position.set(sx, 0.06, sz);
    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.2, 0.48, 12)), matGold);
    pot.position.y = 0.24;
    pot.castShadow = true;
    const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.045, 1.55, 8)), matDarkWood);
    stem.position.y = 1.05;
    mt.add(pot, stem);

    for (let tier = 0; tier < 3; tier += 1) {
      const tierY = 0.92 + tier * 0.34;
      const tierR = 0.42 - tier * 0.09;
      const count = 6 - tier;
      for (let b = 0; b < count; b += 1) {
        const ang = (b / count) * Math.PI * 2 + tier * 0.4;
        const note = new THREE.Mesh(leafGeo, matMoneyColors[(b + tier + idx) % matMoneyColors.length]);
        note.position.set(Math.cos(ang) * tierR, tierY, Math.sin(ang) * tierR);
        note.rotation.y = -ang;
        note.rotation.z = 0.32;
        mt.add(note);
      }
    }
    const crownStar = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.14)), matGoldGlow);
    crownStar.position.y = 1.92;
    mt.add(crownStar);
    group.add(mt);
    moneyTrees.push(mt);
    if (idx === 0) {
      registerAnchor(
        "kt_money_trees",
        "ដើមផ្កាប្រាក់កឋិនទាន",
        "ដោតផ្កាប្រាក់ចូលបុណ្យកឋិនទានឧទ្ទិសកសាងវត្តអារាម!",
        "rock",
        sx,
        sz,
        0.95
      );
    }
  });

  // 5. Kathin Tean Signboard (left-front)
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
    "kt_board",
    "ក្ដារបុណ្យកឋិនទាន ១ រោច អស្សុជ–១៥ កើត កត្តិក",
    "អានអត្ថន័យ និងកាលបរិច្ឆេទបុណ្យកឋិនទានប្រពៃណីខ្មែរ!",
    "rock",
    -4.35,
    -1.75,
    1.15
  );

  // 6. Golden Stupa, Stacked Saffron Kathin Robes & Golden Parasol Altar (right-front)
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
  // Robe offering table with golden pedestal tray & stacked saffron Trai Chivor
  const offeringTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 0.65, 0.58)), matDarkWood);
  offeringTable.position.set(0, 0.325, 1.08);
  const trayStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.2, 0.22, 10)), matGold);
  trayStem.position.set(0, 0.75, 1.08);
  const robeBundle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.24, 0.38)), matSaffron);
  robeBundle.position.set(0, 0.96, 1.08);
  const parasolPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.035, 1.75, 6)), matGold);
  parasolPole.position.set(-0.46, 1.52, 1.02);
  const parasolCap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.45, 0.28, 10)), matGold);
  parasolCap.position.set(-0.46, 2.38, 1.02);
  altarGrp.add(stBase1, stBase2, stBell, stSpire, offeringTable, trayStem, robeBundle, parasolPole, parasolCap);
  group.add(altarGrp);
  registerAnchor(
    "kt_robe_altar",
    "រានវេរត្រៃចីវរកឋិនទាន & ឆ័ត្រមាស",
    "វេរត្រៃចីវរកឋិនទាន និងបរិក្ខារបួនប្រគេនព្រះសង្ឃ!",
    "rock",
    4.1,
    -2.05,
    1.25
  );

  // Incense smoke puffs
  const smokePuffs: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const smokeGeo = trackGeo(new THREE.SphereGeometry(0.09, 7, 6));
  for (let i = 0; i < 6; i += 1) {
    const sm = new THREE.Mesh(smokeGeo, matSmoke);
    sm.position.set(4.1, 0.86 + i * 0.2, -0.97);
    group.add(sm);
    smokePuffs.push({ mesh: sm, phase: i / 6 });
  }

  // 7. Sunlit Sacred Bodhi Tree (left perimeter)
  const bodhi = new THREE.Group();
  bodhi.position.set(-5.95, 0, -3.25);
  const bTrunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.56, 3.35, 10)), matTrunk);
  bTrunk.position.y = 1.675;
  bTrunk.castShadow = true;
  const cloth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.44, 0.5, 0.7, 12)), matSaffron);
  cloth.position.y = 1.25;
  bodhi.add(bTrunk, cloth);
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
    "kt_bodhi",
    "ដើមពោធិ៍កឋិនទាន",
    "ជ្រកម្លប់ដើមពោធិ៍សក្ការៈ និងចែករំលែកបុណ្យកុសល!",
    "tree",
    -5.95,
    -3.25,
    1.15
  );

  // 8. Festive Chhaiyam Drum Stand (right perimeter)
  const drumStand = new THREE.Group();
  drumStand.position.set(5.85, 0, -3.05);
  const dBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.32, 1.15)), matStone);
  dBase.position.y = 0.16;
  const dStandL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.075, 1.25, 8)), matDarkWood);
  dStandL.position.set(-0.48, 0.85, 0);
  const dStandR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.075, 1.25, 8)), matDarkWood);
  dStandR.position.set(0.48, 0.85, 0);
  const chhaiyamDrum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.18, 1.05, 12)), matRoofCrimson);
  chhaiyamDrum.rotation.z = Math.PI / 2;
  chhaiyamDrum.position.set(0, 1.12, 0);
  const drumHead = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.27, 12)), matWhite);
  drumHead.rotation.y = Math.PI / 2;
  drumHead.position.set(0.53, 1.12, 0);
  drumStand.add(dBase, dStandL, dStandR, chhaiyamDrum, drumHead);
  group.add(drumStand);
  registerAnchor(
    "kt_chhaiyam_corner",
    "ស្គរឆៃយ៉ាំដង្ហែកឋិន",
    "ទូងស្គរឆៃយ៉ាំរាំលេងអបអរក្បួនដង្ហែអង្គកឋិនទាន!",
    "rock",
    5.85,
    -3.05,
    1.15
  );

  // 9. Sunlit Golden Lotus Pond (right-front)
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
    const petal = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 9, 7)), matLotusPink);
    petal.scale.set(1.35, 0.52, 1.35);
    const pad = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.24, 12)), matLeafBright);
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = -0.02;
    lg.add(pad, petal);
    pondGrp.add(lg);
    pondLotuses.push({ grp: lg, phase: (i / 6) * Math.PI * 2, r: 0.38 + (i % 3) * 0.24 });
  }
  group.add(pondGrp);
  registerAnchor(
    "kt_lotus_pond",
    "ស្រះផ្កាឈូកកឋិនទាន",
    "គយគន់ផ្កាឈូករីកស្គុះស្គាយក្រោមពន្លឺព្រះអាទិត្យកឋិនទាន!",
    "water",
    4.55,
    1.85,
    1.35
  );

  // 10. Drifting Festive Flower Confetti Petals & Circling Temple Doves
  const petals: Array<{ mesh: THREE.Mesh; x: number; z: number; phase: number }> = [];
  const petalGeo = trackGeo(new THREE.PlaneGeometry(0.14, 0.09));
  for (let i = 0; i < 20; i += 1) {
    const p = new THREE.Mesh(petalGeo, i % 2 === 0 ? matPetalGold : matPetalPink);
    const px = -6.2 + ((i * 2.15) % 12.4);
    const pz = -4.2 + ((i * 1.65) % 7.4);
    p.position.set(px, 1 + (i % 5) * 0.9, pz);
    group.add(p);
    petals.push({ mesh: p, x: px, z: pz, phase: i * 0.85 });
  }

  const doves: Array<{ grp: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; phase: number; r: number; h: number }> = [];
  const bodyGeo = trackGeo(new THREE.SphereGeometry(0.11, 8, 6));
  const wingGeo = trackGeo(new THREE.PlaneGeometry(0.32, 0.14));
  for (let i = 0; i < 4; i += 1) {
    const d = new THREE.Group();
    const b = new THREE.Mesh(bodyGeo, matDove);
    b.scale.set(1, 0.65, 1.55);
    const wL = new THREE.Mesh(wingGeo, matDove);
    wL.position.x = -0.18;
    const wR = new THREE.Mesh(wingGeo, matDove);
    wR.position.x = 0.18;
    d.add(b, wL, wR);
    group.add(d);
    doves.push({ grp: d, wingL: wL, wingR: wR, phase: (i / 4) * Math.PI * 2, r: 5.8 + i * 0.8, h: 6.4 + (i % 2) * 1.2 });
  }

  const update = (timeSec: number): void => {
    for (let i = 0; i < flags.length; i += 1) {
      flags[i].rotation.y = Math.sin(timeSec * 2.2 + i * 1.4) * 0.18;
    }
    const moneySway = isBoosted("kt_money_trees", timeSec) ? 0.08 : 0.025;
    for (let i = 0; i < moneyTrees.length; i += 1) {
      moneyTrees[i].rotation.y = Math.sin(timeSec * 0.7 + i * 1.3) * 0.12;
      moneyTrees[i].rotation.z = Math.sin(timeSec * 1.5 + i * 0.9) * moneySway;
    }
    const drumPulse = isBoosted("kt_chhaiyam_corner", timeSec) ? 1.12 : 1.0;
    chhaiyamDrum.scale.set(1, drumPulse, drumPulse);

    const bodhiAmp = isBoosted("kt_bodhi", timeSec) ? 0.05 : 0.02;
    bodhi.rotation.z = Math.sin(timeSec * 0.85) * bodhiAmp;

    const pondSpeed = isBoosted("kt_lotus_pond", timeSec) ? 0.42 : 0.18;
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
    for (let i = 0; i < doves.length; i += 1) {
      const dv = doves[i];
      const a = timeSec * 0.42 + dv.phase;
      dv.grp.position.set(
        Math.cos(a) * dv.r,
        dv.h + Math.sin(timeSec * 1.4 + dv.phase) * 0.35,
        -4.5 + Math.sin(a) * (dv.r * 0.55)
      );
      dv.grp.rotation.y = -a + Math.PI;
      const flap = Math.sin(timeSec * 8.5 + dv.phase * 2) * 0.52;
      dv.wingL.rotation.z = flap;
      dv.wingR.rotation.z = -flap;
    }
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
