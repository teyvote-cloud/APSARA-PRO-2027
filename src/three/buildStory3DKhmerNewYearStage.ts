import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerNewYearSangkranController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface SangkranAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

function createGateBannerTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 144;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 768, 144);
    grad.addColorStop(0, "#7f1d1d");
    grad.addColorStop(0.5, "#b91c1c");
    grad.addColorStop(1, "#7f1d1d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 144);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 752, 128);
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 732, 108);
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 44px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("សួស្ដីឆ្នាំថ្មី · សង្ក្រាន្តខ្មែរ", 384, 58);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("បុណ្យប្រពៃណីជាតិធំៗ · ៣ ថ្ងៃ (ខែមេសា)", 384, 104);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createThreeDaysBoardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fffbeb";
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 498, 370);
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 472, 344);

    ctx.fillStyle = "#b91c15";
    ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("បុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិ", 256, 62);
    ctx.fillStyle = "#92400e";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("ខែមេសា (ខែចេត្រ ឬពិសាខ)", 256, 98);

    const rows = [
      { day: "ថ្ងៃទី ១", title: "មហាសង្ក្រាន្ត (ទទួលទេវតាឆ្នាំថ្មី)", color: "#dc2626" },
      { day: "ថ្ងៃទី ២", title: "វារៈវ័នបត (ពូនភ្នំខ្សាច់ & ល្បែង)", color: "#d97706" },
      { day: "ថ្ងៃទី ៣", title: "វារៈឡើងស័ក (ស្រង់ព្រះ & សុំពរ)", color: "#059669" },
    ];
    rows.forEach((r, idx) => {
      const y = 142 + idx * 72;
      ctx.fillStyle = r.color;
      ctx.fillRect(36, y - 22, 108, 48);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(r.day, 90, y + 8);
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 21px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(r.title, 158, y + 8);
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createPlazaTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#e7d4b5";
    ctx.fillRect(0, 0, 512, 512);
    // Concentric golden lotus festival plaza rings
    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 248, col: "#b45309" },
      { r: 234, col: "#f59e0b" },
      { r: 218, col: "#f3e5cb" },
      { r: 152, col: "#d97706" },
      { r: 142, col: "#e9d8bc" },
      { r: 78, col: "#b91c1c" },
      { r: 66, col: "#facc15" },
      { r: 52, col: "#fef3c7" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    // Lotus petals radiating from center
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 16; i += 1) {
      ctx.rotate((Math.PI * 2) / 16);
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.quadraticCurveTo(22, -104, 0, -138);
      ctx.quadraticCurveTo(-22, -104, 0, -56);
      ctx.fillStyle = i % 2 === 0 ? "#dc2626" : "#f59e0b";
      ctx.fill();
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
    // Subtle sandstone speckle
    for (let i = 0; i < 420; i += 1) {
      const px = (i * 97) % 512;
      const py = (i * 151) % 512;
      ctx.fillStyle = i % 2 === 0 ? "rgba(120, 70, 20, 0.08)" : "rgba(255, 250, 235, 0.12)";
      ctx.fillRect(px, py, 3, 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createGrassGroundTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4d7c3f";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i += 1) {
      const x = (i * 53) % 256;
      const y = (i * 89) % 256;
      ctx.fillStyle = i % 3 === 0 ? "#5a8f47" : i % 3 === 1 ? "#3f6933" : "#6ea052";
      ctx.fillRect(x, y, 4, 6);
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
 * Animated 3D Khmer Traditional New Year / Sangkran Stage (`khmer_new_year_sangkran`)
 * "បុណ្យប្រពៃណីជាតិធំៗ — បុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិ (សង្ក្រាន្តឆ្នាំថ្មី)"
 * Celebrated for 3 days in April (Chet or Pisakh).
 * Keeps center plaza (`x ∈ [-1.9, 1.9], z ∈ [-1.6, 1.8]`) wide open for Romvong dancing!
 */
export function buildKhmerNewYearSangkranStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerNewYearSangkranController {
  const { trackGeo, trackMat, trackTex } = helpers;
  const regTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);

  const anchors: SangkranAnchor[] = [];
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
    anchors.push({ id, labelKm, actionKm, kind, x, z, radius, onTrigger: (t) => boost(id, t + 4.0) });
  };

  // Shared PBR Materials (distinct roughness/metalness contrast)
  const matGold = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.85 }));
  const matGoldSoft = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.34, metalness: 0.72 }));
  const matRed = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.56, metalness: 0.08 }));
  const matRedBright = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.44 }));
  const matBlue = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.48 }));
  const matSaffron = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.52 }));
  const matWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 }));
  const matStone = trackMat(new THREE.MeshStandardMaterial({ color: 0xc8b89d, roughness: 0.84 }));
  const matSand = trackMat(new THREE.MeshStandardMaterial({ color: 0xe8c77b, roughness: 0.92 }));
  const matTerracotta = trackMat(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.68 }));
  const matWoodDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.66 }));
  const matWoodWarm = trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.56 }));
  const matBamboo = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6b86d, roughness: 0.6 }));
  const matTrunk = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.86 }));
  const matLeaf = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.68 }));
  const matLeafLight = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.62 }));
  const matCassia = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.55, emissive: 0xca8a04, emissiveIntensity: 0.14 }));
  const matPinkLotus = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45 }));
  const matMountain = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b6a7c, roughness: 0.95 }));
  const matWater = trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.25, transparent: true, opacity: 0.88 }));
  const matFlame = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const matLanternGlow = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.82, roughness: 0.3 }));
  const matSmoke = trackMat(new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.38 }));

  // ---------------------------------------------------------------------------
  // 1. VAST APRIL COURTYARD GROUND, DISTANT MOUNTAINS & LOTUS PLAZA
  // ---------------------------------------------------------------------------
  const groundTex = regTex(createGrassGroundTex());
  const groundMat = trackMat(new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.9 }));
  const ground = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(36, 48)), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  ground.receiveShadow = true;
  group.add(ground);

  // Rolling distant hills for natural horizon fade-off
  const hillCoords: Array<[number, number, number, number]> = [
    [-16, -24, 14, 7.5],
    [0, -27, 18, 9.2],
    [16, -24, 15, 7.8],
    [-25, -14, 11, 5.8],
    [25, -14, 11, 5.8],
  ];
  hillCoords.forEach(([x, z, r, h]) => {
    const hill = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(r, h, 9)), matMountain);
    hill.position.set(x, h * 0.45, z);
    hill.scale.set(1.3, 1, 0.72);
    group.add(hill);
  });

  // Circular festival sandstone plaza (walkable, wide open center!)
  const plazaTex = regTex(createPlazaTex());
  const plazaMat = trackMat(new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.74 }));
  const plaza = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(4.45, 4.6, 0.06, 48)), plazaMat);
  plaza.position.set(0, 0.03, -0.35);
  plaza.receiveShadow = true;
  group.add(plaza);

  const plazaRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(4.5, 0.08, 8, 48)), matGoldSoft);
  plazaRim.rotation.x = Math.PI / 2;
  plazaRim.position.set(0, 0.06, -0.35);
  group.add(plazaRim);

  // Front festive red runner carpet entering the Romvong plaza
  const runner = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.02, 3.8)), matRed);
  runner.position.set(0, 0.04, 4.9);
  runner.receiveShadow = true;
  group.add(runner);
  for (const side of [-0.82, 0.82]) {
    const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.025, 3.8)), matGold);
    trim.position.set(side, 0.043, 4.9);
    group.add(trim);
  }

  // ---------------------------------------------------------------------------
  // 2. GRAND ANGKOR-STYLE SANGKRAN WELCOME GATE (`ខ្លោងទ្វារសង្ក្រាន្តឆ្នាំថ្មី`)
  // ---------------------------------------------------------------------------
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -5.65);
  for (const side of [-2.45, 2.45]) {
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.48, 0.95)), matStone);
    base.position.set(side, 0.24, 0);
    base.castShadow = true;
    const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 3.45, 0.62)), matStone);
    pillar.position.set(side, 2.15, 0);
    pillar.castShadow = true;
    const band1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.14, 0.76)), matGold);
    band1.position.set(side, 1.35, 0);
    const band2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.14, 0.76)), matGold);
    band2.position.set(side, 3.65, 0);
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.55, 0.95, 4)), matGold);
    cap.rotation.y = Math.PI / 4;
    cap.position.set(side, 4.35, 0);
    gateGroup.add(base, pillar, band1, band2, cap);
  }
  // Ornate triple-tiered Khmer lintel roof
  const lintel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.1, 0.48, 0.85)), matRed);
  lintel.position.set(0, 3.92, 0);
  lintel.castShadow = true;
  const roof1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.5, 0.28, 1.25)), matTerracotta);
  roof1.position.set(0, 4.3, 0);
  const roof2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.5, 0.34, 1.05)), matTerracotta);
  roof2.position.set(0, 4.62, 0);
  const gable = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.75, 1.45, 4)), matGold);
  gable.rotation.y = Math.PI / 4;
  gable.scale.set(1.2, 1, 0.55);
  gable.position.set(0, 5.45, 0);
  const topSpire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.14, 0.9, 8)), matGold);
  topSpire.position.set(0, 6.45, 0);
  gateGroup.add(lintel, roof1, roof2, gable, topSpire);

  // Welcome banner texture
  const bannerTex = regTex(createGateBannerTex());
  const bannerMat = trackMat(new THREE.MeshBasicMaterial({ map: bannerTex }));
  const banner = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.55, 0.86)), bannerMat);
  banner.position.set(0, 3.92, 0.46);
  gateGroup.add(banner);
  // Hanging gate lanterns
  const gateLanterns: THREE.Group[] = [];
  for (const lx of [-1.45, 1.45]) {
    const lg = new THREE.Group();
    lg.position.set(lx, 3.55, 0.35);
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 6)), matGold);
    cord.position.y = -0.25;
    const bulb = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.22, 0)), matLanternGlow);
    bulb.position.y = -0.58;
    const tassel = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.06, 0.24, 6)), matRedBright);
    tassel.position.y = -0.84;
    tassel.rotation.x = Math.PI;
    lg.add(cord, bulb, tassel);
    gateGroup.add(lg);
    gateLanterns.push(lg);
  }
  group.add(gateGroup);
  registerAnchor("sny_welcome_gate", "ខ្លោងទ្វារសង្ក្រាន្តឆ្នាំថ្មី", "ស្វាគមន៍បុណ្យចូលឆ្នាំថ្មីប្រពៃណីជាតិ ៣ ថ្ងៃ!", "tree", 0, -5.65, 1.6);

  // ---------------------------------------------------------------------------
  // 3. CENTRAL SAND MOUNTAIN (`ភ្នំខ្សាច់`) & ANGEL ALTAR (`រានទទួលទេវតា`)
  // ---------------------------------------------------------------------------
  const sandGroup = new THREE.Group();
  sandGroup.position.set(0, 0.06, -2.55);
  const sandRing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.18, 1.26, 0.16, 20)), matStone);
  sandRing.position.y = 0.08;
  sandRing.receiveShadow = true;
  const sandCone1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.06, 0.92, 18)), matSand);
  sandCone1.position.y = 0.58;
  sandCone1.castShadow = true;
  const sandCone2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.62, 0.65, 16)), matSand);
  sandCone2.position.y = 1.05;
  const sandSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.68, 12)), matGold);
  sandSpire.position.y = 1.56;
  sandGroup.add(sandRing, sandCone1, sandCone2, sandSpire);

  // Four miniature corner sand mounds (classic Cambodian 5-peak Phnom Khsach!)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const peak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.52, 10)), matSand);
    peak.position.set(Math.cos(a) * 0.72, 0.36, Math.sin(a) * 0.72);
    sandGroup.add(peak);
  }
  // Paper pennants stuck into sand mountain fluttering in breeze
  const flagMeshes: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const flagCols = [matRedBright, matGold, matBlue, matWhite, matSaffron, matPinkLotus];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const rad = i % 2 === 0 ? 0.58 : 0.92;
    const stick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.58, 5)), matBamboo);
    stick.position.set(Math.cos(a) * rad, 0.72 - (rad > 0.7 ? 0.25 : 0), Math.sin(a) * rad);
    const fMat = flagCols[i % flagCols.length];
    fMat.side = THREE.DoubleSide;
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.22, 0.14)), fMat);
    flag.position.set(Math.cos(a) * rad + 0.11, stick.position.y + 0.2, Math.sin(a) * rad);
    sandGroup.add(stick, flag);
    flagMeshes.push({ mesh: flag, phase: i * 0.55 });
  }
  group.add(sandGroup);
  registerAnchor("sny_sand_mountain", "ភ្នំខ្សាច់សង្ក្រាន្ត", "ពូនភ្នំខ្សាច់បួងសួងសុំសេចក្ដីសុខសប្បាយឆ្នាំថ្មី!", "tree", 0, -2.55, 1.45);

  // Angel Welcome Altar (`រានទទួលទេវតា`) right in front of Sand Mountain edge
  const altar = new THREE.Group();
  altar.position.set(0, 0.06, -1.22);
  const altarBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.58, 0.58)), matRed);
  altarBase.position.y = 0.29;
  altarBase.castShadow = true;
  const altarTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.08, 0.68)), matGold);
  altarTop.position.y = 0.6;
  // Golden trays (Peahn) + Bai Sei banana cones
  for (const bx of [-0.42, 0.42]) {
    const tray = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.09, 0.16, 10)), matGold);
    tray.position.set(bx, 0.72, 0);
    const baisi = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.1, 0.34, 8)), matLeafLight);
    baisi.position.set(bx, 0.94, 0);
    const lotusTop = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 7, 6)), matPinkLotus);
    lotusTop.position.set(bx, 1.13, 0);
    altar.add(tray, baisi, lotusTop);
  }
  // Incense urn & flickering candles
  const urn = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.08, 0.15, 10)), matGold);
  urn.position.set(0, 0.71, 0.08);
  const flameL = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.032, 0.1, 6)), matFlame);
  flameL.position.set(-0.2, 0.76, 0.14);
  const flameR = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.032, 0.1, 6)), matFlame);
  flameR.position.set(0.2, 0.76, 0.14);
  altar.add(urn, flameL, flameR);
  group.add(altar);
  registerAnchor("sny_devata_altar", "រានទទួលទេវតាឆ្នាំថ្មី", "អុជធូបបន់ស្រន់ទទួលទេវតាឆ្នាំថ្មីប្រទានពរជ័យ!", "tree", 0, -1.22, 0.95);

  // Rising incense smoke puffs
  const smokePuffs: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  for (let i = 0; i < 6; i += 1) {
    const sm = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.06, 6, 5)), matSmoke);
    sm.position.set(0, 0.9, -1.14);
    group.add(sm);
    smokePuffs.push({ mesh: sm, phase: i / 6 });
  }

  // ---------------------------------------------------------------------------
  // 4. 3-DAY FESTIVAL SIGNBOARD (`ក្ដារបង្ហាញ ៣ ថ្ងៃនៃបុណ្យចូលឆ្នាំ`)
  // ---------------------------------------------------------------------------
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-3.75, 0, -3.55);
  boardGroup.rotation.y = 0.42;
  for (const bx of [-0.95, 0.95]) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.08, 2.35, 8)), matWoodDark);
    post.position.set(bx, 1.18, 0);
    post.castShadow = true;
    boardGroup.add(post);
  }
  const boardFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 1.56, 0.12)), matWoodWarm);
  boardFrame.position.set(0, 1.62, 0);
  const boardTex = regTex(createThreeDaysBoardTex());
  const boardMat = trackMat(new THREE.MeshBasicMaterial({ map: boardTex }));
  const boardFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.96, 1.44)), boardMat);
  boardFace.position.set(0, 1.62, 0.07);
  const bRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.55, 0.18, 0.55)), matTerracotta);
  bRoof.position.set(0, 2.48, 0);
  const bSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.48, 4)), matGold);
  bSpire.rotation.y = Math.PI / 4;
  bSpire.position.set(0, 2.78, 0);
  boardGroup.add(boardFrame, boardFace, bRoof, bSpire);
  group.add(boardGroup);
  registerAnchor("sny_three_days_board", "ក្ដារបង្ហាញ ៣ ថ្ងៃបុណ្យចូលឆ្នាំ", "អានអត្ថន័យថ្ងៃមហាសង្ក្រាន្ត វារៈវ័នបត & វារៈឡើងស័ក!", "tree", -3.75, -3.55, 1.25);

  // ---------------------------------------------------------------------------
  // 5. BACKGROUND KHMER PAGODA PAVILIONS (`សាលាឆាន់ & ព្រះវិហារ`)
  // ---------------------------------------------------------------------------
  const buildPagodaPavilion = (px: number, pz: number, rotY: number) => {
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);
    pg.rotation.y = rotY;
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.45, 2.8)), matStone);
    base.position.y = 0.22;
    const walls = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.6, 1.95, 2.2)), matWhite);
    walls.position.y = 1.42;
    walls.castShadow = true;
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 1.35, 0.08)), matGold);
    door.position.set(0, 1.12, 1.12);
    const roofLow = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.2, 1.15, 4)), matTerracotta);
    roofLow.rotation.y = Math.PI / 4;
    roofLow.scale.set(1.15, 1, 0.8);
    roofLow.position.y = 2.95;
    const roofTop = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.1, 1.05, 4)), matGoldSoft);
    roofTop.rotation.y = Math.PI / 4;
    roofTop.scale.set(1.15, 1, 0.8);
    roofTop.position.y = 3.72;
    const spire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.14, 1.1, 8)), matGold);
    spire.position.y = 4.65;
    pg.add(base, walls, door, roofLow, roofTop, spire);
    group.add(pg);
  };
  buildPagodaPavilion(-6.9, -7.8, 0.35);
  buildPagodaPavilion(6.9, -7.8, -0.35);

  // ---------------------------------------------------------------------------
  // 6. GIANT ROTATING STAR LANTERN (`ផ្កាយសង្ក្រាន្ត`) & FESTIVE BUNTING POLES
  // ---------------------------------------------------------------------------
  const starPole = new THREE.Group();
  starPole.position.set(0, 0.06, -4.1);
  const sPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.075, 5.2, 8)), matGoldSoft);
  sPole.position.y = 2.6;
  const starPivot = new THREE.Group();
  starPivot.position.y = 5.15;
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    const ray = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.78, 4)), matLanternGlow);
    ray.position.set(Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0);
    ray.rotation.z = -a;
    starPivot.add(ray);
  }
  const starCore = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 10, 8)), matRedBright);
  starPivot.add(starCore);
  starPole.add(sPole, starPivot);
  group.add(starPole);

  // Radial colorful Wat Sangkran pennant bunting lines from star pole to perimeter posts
  const buntingFlags: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const perimeterAngles = [-2.5, -1.75, -0.8, 0.8, 1.75, 2.5];
  perimeterAngles.forEach((ang, idx) => {
    const px = Math.sin(ang) * 4.75;
    const pz = -0.35 + Math.cos(ang) * 4.55;
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 3.15, 7)), matBamboo);
    post.position.set(px, 1.58, pz);
    group.add(post);
    // Hanging glowing paper lantern on each post
    const gl = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.19, 0)), matLanternGlow);
    gl.position.set(px, 3.05, pz);
    group.add(gl);

    // Pennant string back to central star pole
    const steps = 6;
    for (let s = 1; s < steps; s += 1) {
      const u = s / steps;
      const sx = px + (0 - px) * u;
      const sz = pz + (-4.1 - pz) * u;
      const sag = Math.sin(u * Math.PI) * 0.55;
      const sy = 3.08 + (4.55 - 3.08) * u - sag;
      const pen = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.12, 0.24, 3)), flagCols[(idx + s) % flagCols.length]);
      pen.rotation.x = Math.PI;
      pen.position.set(sx, sy, sz);
      group.add(pen);
      buntingFlags.push({ mesh: pen, phase: idx * 0.8 + s * 0.5 });
    }
  });

  // ---------------------------------------------------------------------------
  // 7. TRADITIONAL KHMER NEW YEAR GAMES & WATER BLESSING (INTERACTIVE!)
  // ---------------------------------------------------------------------------
  // A) Teang Prot Tug-of-War Rope (`ល្បែងទាញព្រ័ត្រ`) at (2.55, 0, 0.35)
  const ropeGroup = new THREE.Group();
  ropeGroup.position.set(2.55, 0.06, 0.35);
  ropeGroup.rotation.y = -0.35;
  for (const rz of [-0.95, 0.95]) {
    const marker = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 6)), matBamboo);
    marker.position.set(0, 0.36, rz);
    ropeGroup.add(marker);
  }
  const ropePivot = new THREE.Group();
  ropePivot.position.y = 0.42;
  const ropeMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 2.25, 8)), matSand);
  ropeMesh.rotation.x = Math.PI / 2;
  const ropeRibbon = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.34, 0.08)), matRedBright);
  ropeRibbon.position.y = -0.14;
  ropePivot.add(ropeMesh, ropeRibbon);
  ropeGroup.add(ropePivot);
  group.add(ropeGroup);
  registerAnchor("sny_tug_of_war", "ល្បែងទាញព្រ័ត្រ", "លេងល្បែងទាញព្រ័ត្របុណ្យចូលឆ្នាំខ្មែរសប្បាយរីករាយ!", "tree", 2.55, 0.35, 1.15);

  // B) Bos Angkunh Seed Game (`ល្បែងបោះអង្គញ់`) at (-2.55, 0, 0.45)
  const angkunhGroup = new THREE.Group();
  angkunhGroup.position.set(-2.55, 0.06, 0.45);
  const matWoven = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.025, 1.35)), matSaffron);
  matWoven.position.y = 0.015;
  angkunhGroup.add(matWoven);
  const seedPieces: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i += 1) {
    const seed = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 6)), matWoodDark);
    seed.scale.set(1.25, 0.55, 1.0);
    seed.position.set(-0.36 + i * 0.18, 0.075, -0.35);
    angkunhGroup.add(seed);
    seedPieces.push(seed);
  }
  const throwSeed = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 8, 6)), matRed);
  throwSeed.scale.set(1.25, 0.55, 1.0);
  throwSeed.position.set(0, 0.08, 0.42);
  angkunhGroup.add(throwSeed);
  group.add(angkunhGroup);
  registerAnchor("sny_bos_angkunh", "ល្បែងបោះអង្គញ់", "បោះគ្រាប់អង្គញ់កម្សាន្តក្នុងពិធីបុណ្យចូលឆ្នាំថ្មី!", "tree", -2.55, 0.45, 0.95);

  // C) Choul Chhoung Cloth Ball Basket (`កន្ត្រកឈូង`) at (-3.15, 0, -1.55)
  const chhoungGroup = new THREE.Group();
  chhoungGroup.position.set(-3.15, 0.06, -1.55);
  const basket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.28, 0.34, 12)), matBamboo);
  basket.position.y = 0.17;
  const chhoungBalls: Array<{ mesh: THREE.Mesh; baseY: number; phase: number }> = [];
  const ballCols = [matRedBright, matGold, matBlue, matPinkLotus];
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const b = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 8, 6)), ballCols[i]);
    b.position.set(Math.cos(a) * 0.15, 0.36, Math.sin(a) * 0.15);
    chhoungGroup.add(b);
    chhoungBalls.push({ mesh: b, baseY: 0.36, phase: i * 1.4 });
  }
  chhoungGroup.add(basket);
  group.add(chhoungGroup);
  registerAnchor("sny_choul_chhoung", "ល្បែងចោលឈូង", "ចាប់ឈូងសូត្របោះច្រៀងរាំជាមួយយុវជន-យុវតី!", "tree", -3.15, -1.55, 0.85);

  // D) Sangkran Water Blessing Basin (`ពាងទឹកប្រោះព្រំ`) at (3.35, 0, -1.65)
  const basinGroup = new THREE.Group();
  basinGroup.position.set(3.35, 0.06, -1.65);
  const basinBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.56, 0.42, 0.68, 16)), matTerracotta);
  basinBody.position.y = 0.34;
  basinBody.castShadow = true;
  const basinRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.55, 0.055, 8, 18)), matGoldSoft);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.y = 0.68;
  const basinWater = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.52, 16)), matWater);
  basinWater.rotation.x = -Math.PI / 2;
  basinWater.position.y = 0.63;
  // Silver blessing dipper bowl
  const dipper = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 10, 6, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55)), matWhite);
  dipper.position.set(0.28, 0.72, 0.12);
  basinGroup.add(basinBody, basinRim, basinWater, dipper);
  // Floating lotus flowers on water
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2;
    const fl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 6, 5)), matPinkLotus);
    fl.position.set(Math.cos(a) * 0.24, 0.65, Math.sin(a) * 0.24);
    basinGroup.add(fl);
  }
  group.add(basinGroup);
  // Animated cool splash droplets rising from water jar
  const waterDrops: Array<{ mesh: THREE.Mesh; angle: number; phase: number }> = [];
  for (let i = 0; i < 10; i += 1) {
    const dm = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.042, 6, 5)), matWater);
    group.add(dm);
    waterDrops.push({ mesh: dm, angle: (i / 10) * Math.PI * 2, phase: i * 0.1 });
  }
  registerAnchor("sny_water_basin", "ពាងទឹកប្រោះព្រំសង្ក្រាន្ត", "លេងជះទឹកប្រោះព្រំត្រជាក់ចិត្តឆ្នាំថ្មី!", "water", 3.35, -1.65, 1.05);

  // E) Traditional Royal Umbrella & Romvong Pinpeat Corner (`ក្លស់ខ្មែរ & វង់ភ្លេង`) at (3.95, 0, -3.45)
  const musicCorner = new THREE.Group();
  musicCorner.position.set(3.95, 0.06, -3.45);
  // Royal umbrella canopy
  const umbPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 2.75, 8)), matGold);
  umbPole.position.set(0.15, 1.38, -0.35);
  const umbCanopy = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.18, 0.55, 12)), matRed);
  umbCanopy.position.set(0.15, 2.78, -0.35);
  const umbTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.16, 0.04, 6, 16)), matGold);
  umbTrim.rotation.x = Math.PI / 2;
  umbTrim.position.set(0.15, 2.52, -0.35);
  musicCorner.add(umbPole, umbCanopy, umbTrim);
  // Festive Roneat Ek xylophone with animated mallets
  const ronStand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 0.36, 0.42)), matWoodWarm);
  ronStand.position.set(-0.25, 0.18, 0.28);
  const ronBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 0.06, 0.28)), matGold);
  ronBar.position.set(-0.25, 0.44, 0.28);
  const ronMalletL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 6)), matBamboo);
  ronMalletL.position.set(-0.45, 0.62, 0.28);
  const ronMalletR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 6)), matBamboo);
  ronMalletR.position.set(-0.05, 0.62, 0.28);
  // Skor Dai hand drum
  const skor = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.11, 0.56, 10)), matWoodDark);
  skor.rotation.z = 0.25;
  skor.position.set(0.58, 0.28, 0.35);
  musicCorner.add(ronStand, ronBar, ronMalletL, ronMalletR, skor);
  group.add(musicCorner);
  registerAnchor("sny_pinpeat_corner", "ក្លស់ខ្មែរ & វង់ភ្លេងរាំវង់", "គោះរនាតឯក & ស្គរដៃលេងចង្វាក់រាំវង់ឆ្នាំថ្មី!", "tree", 3.95, -3.45, 1.3);

  // ---------------------------------------------------------------------------
  // 8. KHMER SUGAR PALMS, BLOOMING APRIL GOLDEN CASSIA (`រាជព្រឹក្ស`) & MARIGOLDS
  // ---------------------------------------------------------------------------
  const swayingTrees: Array<{ crown: THREE.Group; phase: number }> = [];

  const buildSugarPalm = (tx: number, tz: number, height: number, phase: number) => {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.26, height, 8)), matTrunk);
    trunk.position.y = height * 0.5;
    trunk.castShadow = true;
    const crown = new THREE.Group();
    crown.position.y = height;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const frond = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 1.85, 4)), matLeaf);
      frond.position.set(Math.cos(a) * 0.85, -0.1, Math.sin(a) * 0.85);
      frond.rotation.z = Math.PI * 0.42;
      frond.rotation.y = -a;
      crown.add(frond);
    }
    tg.add(trunk, crown);
    group.add(tg);
    swayingTrees.push({ crown, phase });
  };
  buildSugarPalm(-6.2, -3.8, 5.8, 0.2);
  buildSugarPalm(6.4, -3.6, 6.2, 1.4);
  buildSugarPalm(-8.2, -1.2, 5.4, 2.3);
  buildSugarPalm(8.1, -1.4, 5.6, 3.1);

  const buildGoldenCassiaTree = (tx: number, tz: number, phase: number) => {
    const cg = new THREE.Group();
    cg.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 2.6, 8)), matTrunk);
    trunk.position.y = 1.3;
    trunk.castShadow = true;
    const crown = new THREE.Group();
    crown.position.y = 2.85;
    const puffs: Array<[number, number, number, number]> = [
      [0, 0.35, 0, 1.15],
      [-0.75, 0.05, 0.35, 0.82],
      [0.75, 0.1, -0.25, 0.85],
      [0.15, 0.15, 0.72, 0.78],
    ];
    puffs.forEach(([px, py, pz, r], idx) => {
      const m = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(r, 1)), idx % 2 === 0 ? matCassia : matLeafLight);
      m.position.set(px, py, pz);
      crown.add(m);
    });
    cg.add(trunk, crown);
    group.add(cg);
    swayingTrees.push({ crown, phase });
  };
  buildGoldenCassiaTree(-5.2, 1.45, 0.9);
  buildGoldenCassiaTree(5.35, 1.35, 2.1);

  // Potted golden marigolds lining the plaza entrance
  for (const [fx, fz] of [[-1.55, 3.75], [1.55, 3.75], [-2.95, 2.75], [2.95, 2.75]] as const) {
    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.18, 0.32, 10)), matTerracotta);
    pot.position.set(fx, 0.16, fz);
    const foliage = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.26, 8, 6)), matLeaf);
    foliage.position.set(fx, 0.42, fz);
    const bloom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 8, 6)), matCassia);
    bloom.position.set(fx, 0.56, fz);
    group.add(pot, foliage, bloom);
  }

  // ---------------------------------------------------------------------------
  // 9. DRIFTING GOLDEN APRIL PETALS, SKY LANTERNS & SOARING BIRDS
  // ---------------------------------------------------------------------------
  const petalMeshes: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; speed: number; phase: number }> = [];
  for (let i = 0; i < 24; i += 1) {
    const pMat = i % 3 === 0 ? matCassia : i % 3 === 1 ? matPinkLotus : matGold;
    pMat.side = THREE.DoubleSide;
    const pm = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.12, 0.08)), pMat);
    const bx = ((i * 3.7) % 10) - 5;
    const bz = ((i * 2.9) % 8) - 4.5;
    group.add(pm);
    petalMeshes.push({ mesh: pm, baseX: bx, baseZ: bz, speed: 0.42 + (i % 4) * 0.1, phase: i * 0.55 });
  }

  const skyLanterns: Array<{ mesh: THREE.Mesh; radius: number; height: number; speed: number; phase: number }> = [];
  for (let i = 0; i < 6; i += 1) {
    const sl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.11, 0.28, 8)), matLanternGlow);
    group.add(sl);
    skyLanterns.push({
      mesh: sl,
      radius: 5.2 + (i % 3) * 1.4,
      height: 5.2 + (i % 2) * 1.35,
      speed: 0.12 + (i % 3) * 0.03,
      phase: (i / 6) * Math.PI * 2,
    });
  }

  const birdEntries: Array<{ root: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; radius: number; height: number; phase: number }> = [];
  for (let i = 0; i < 4; i += 1) {
    const bg = new THREE.Group();
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 6, 5)), matWhite);
    body.scale.set(0.65, 0.6, 1.5);
    const wingGeo = trackGeo(new THREE.BoxGeometry(0.26, 0.025, 0.12));
    const wingL = new THREE.Mesh(wingGeo, matWhite);
    wingL.position.x = -0.14;
    const wingR = new THREE.Mesh(wingGeo, matWhite);
    wingR.position.x = 0.14;
    bg.add(body, wingL, wingR);
    group.add(bg);
    birdEntries.push({ root: bg, wingL, wingR, radius: 6.5 + i * 1.2, height: 6.8 + (i % 2) * 0.9, phase: i * 1.55 });
  }

  // ---------------------------------------------------------------------------
  // INTERACTION & PROXIMITY
  // ---------------------------------------------------------------------------
  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    let best: SangkranAnchor | null = null;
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
    return {
      id: best.id,
      labelKm: best.labelKm,
      actionKm: best.actionKm,
      kind: best.kind,
      x: best.x,
      z: best.z,
    };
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
    // 1. Giant star lantern spinning overhead & gate lanterns swaying
    starPivot.rotation.z = timeSec * 0.85;
    starPivot.rotation.y = Math.sin(timeSec * 0.7) * 0.35;
    for (let i = 0; i < gateLanterns.length; i += 1) {
      gateLanterns[i].rotation.z = Math.sin(timeSec * 1.9 + i * 1.6) * 0.14;
    }

    // 2. Fluttering sand-mountain flags & radial pennant bunting
    for (let i = 0; i < flagMeshes.length; i += 1) {
      const f = flagMeshes[i];
      f.mesh.rotation.y = Math.sin(timeSec * 5.2 + f.phase) * 0.28;
    }
    for (let i = 0; i < buntingFlags.length; i += 1) {
      const bf = buntingFlags[i];
      bf.mesh.rotation.z = Math.sin(timeSec * 3.6 + bf.phase) * 0.22;
    }

    // 3. Flickering altar candle flames & rising incense smoke
    const flk = 0.85 + Math.sin(timeSec * 15) * 0.18;
    flameL.scale.set(1, flk, 1);
    flameR.scale.set(1, 0.85 + Math.cos(timeSec * 13) * 0.18, 1);
    for (let i = 0; i < smokePuffs.length; i += 1) {
      const sm = smokePuffs[i];
      const u = (timeSec * 0.36 + sm.phase) % 1;
      sm.mesh.position.set(Math.sin(timeSec * 1.8 + i) * 0.08 * u, 0.88 + u * 1.15, -1.14 + Math.cos(timeSec * 1.3 + i) * 0.05 * u);
      sm.mesh.scale.setScalar(0.55 + u * 1.25);
    }

    // 4. Teang Prot tug-of-war rope tugging oscillation
    const ropeMult = isBoosted("sny_tug_of_war", timeSec) ? 2.4 : 1.0;
    ropePivot.position.z = Math.sin(timeSec * 2.6 * ropeMult) * 0.18;
    ropeRibbon.rotation.z = Math.sin(timeSec * 5.2 * ropeMult) * 0.25;

    // 5. Bos Angkunh throwing seed & Choul Chhoung cloth balls bobbing playfully
    const angActive = isBoosted("sny_bos_angkunh", timeSec);
    throwSeed.position.z = angActive ? 0.42 - Math.abs(Math.sin(timeSec * 4.5)) * 0.65 : 0.42;
    throwSeed.position.y = angActive ? 0.08 + Math.abs(Math.sin(timeSec * 4.5)) * 0.22 : 0.08;
    const chMult = isBoosted("sny_choul_chhoung", timeSec) ? 2.2 : 1.0;
    for (let i = 0; i < chhoungBalls.length; i += 1) {
      const cb = chhoungBalls[i];
      cb.mesh.position.y = cb.baseY + Math.abs(Math.sin(timeSec * 2.8 * chMult + cb.phase)) * (angActive || chMult > 1 ? 0.26 : 0.06);
    }

    // 6. Water blessing basin sparkling splash droplets
    const waterBoost = isBoosted("sny_water_basin", timeSec) ? 1.85 : 1.0;
    for (let i = 0; i < waterDrops.length; i += 1) {
      const wd = waterDrops[i];
      const u = (timeSec * 0.95 * waterBoost + wd.phase) % 1;
      const rad = 0.12 + u * 0.42;
      wd.mesh.position.set(
        3.35 + Math.cos(wd.angle + timeSec * 0.4) * rad,
        0.72 + Math.sin(u * Math.PI) * 0.56 * waterBoost,
        -1.65 + Math.sin(wd.angle + timeSec * 0.4) * rad
      );
    }

    // 7. Pinpeat Roneat Ek mallets & Skor Dai hand drum pulsing
    const mMult = isBoosted("sny_pinpeat_corner", timeSec) ? 1.9 : 1.0;
    ronMalletL.position.y = 0.6 + Math.abs(Math.sin(timeSec * 4.8 * mMult)) * 0.12;
    ronMalletR.position.y = 0.6 + Math.abs(Math.cos(timeSec * 4.8 * mMult)) * 0.12;
    skor.scale.setScalar(1 + Math.abs(Math.sin(timeSec * 3.6 * mMult)) * 0.06);

    // 8. Swaying sugar palms & golden cassia April blossoms
    for (let i = 0; i < swayingTrees.length; i += 1) {
      const st = swayingTrees[i];
      st.crown.rotation.z = Math.sin(timeSec * 1.15 + st.phase) * 0.055;
      st.crown.rotation.x = Math.cos(timeSec * 0.9 + st.phase) * 0.032;
    }

    // 9. Drifting April golden petals, rising lanterns & soaring birds
    for (let i = 0; i < petalMeshes.length; i += 1) {
      const pm = petalMeshes[i];
      const u = (timeSec * pm.speed * 0.25 + pm.phase) % 1;
      pm.mesh.position.set(
        pm.baseX + Math.sin(timeSec * 1.3 + pm.phase) * 0.45,
        5.2 - u * 4.9,
        pm.baseZ + Math.cos(timeSec * 1.1 + pm.phase) * 0.35
      );
      pm.mesh.rotation.set(timeSec * 1.4 + i, timeSec * 1.8, 0);
    }
    for (let i = 0; i < skyLanterns.length; i += 1) {
      const sl = skyLanterns[i];
      const ang = timeSec * sl.speed + sl.phase;
      sl.mesh.position.set(Math.cos(ang) * sl.radius, sl.height + Math.sin(timeSec * 1.1 + i) * 0.32, -2.5 + Math.sin(ang) * 2.2);
    }
    for (let i = 0; i < birdEntries.length; i += 1) {
      const b = birdEntries[i];
      const ang = timeSec * 0.26 + b.phase;
      b.root.position.set(Math.cos(ang) * b.radius, b.height + Math.sin(timeSec * 1.5 + i) * 0.25, -3.5 + Math.sin(ang) * 3.8);
      b.root.rotation.y = Math.atan2(-Math.sin(ang) * b.radius, Math.cos(ang) * 3.8);
      const flap = Math.sin(timeSec * 8.5 + i) * 0.42;
      b.wingL.rotation.z = flap;
      b.wingR.rotation.z = -flap;
    }
  };

  const dispose = (): void => {
    // Shared materials/geometries/textures are disposed centrally by helpers in buildStory3DStageSet.ts
  };

  return { update, updateProximity, interactAtWorldPoint, dispose };
}
