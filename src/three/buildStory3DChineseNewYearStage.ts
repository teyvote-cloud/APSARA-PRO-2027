import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerChineseNewYearController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (
    worldX: number,
    worldZ: number,
    timeSec: number
  ) => StageInteractiveHit | null;
  dispose: () => void;
}

interface CeremonyAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

interface CrowdGuest {
  group: THREE.Group;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  head: THREE.Object3D;
  baseY: number;
  phase: number;
  pose: "cheer" | "clap" | "bow" | "hongbao";
  onPorch: boolean;
}

function createProsperityPlazaTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#8a2c1c";
    ctx.fillRect(0, 0, 512, 512);

    // Warm cream & terracotta Sino-Khmer courtyard tiles
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#faebd7" : "#eccda3";
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }

    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 238, col: "#991b1b" },
      { r: 222, col: "#facc15" },
      { r: 204, col: "#fff7ed" },
      { r: 156, col: "#b91c1c" },
      { r: 142, col: "#fde047" },
      { r: 128, col: "#fef3c7" },
      { r: 74, col: "#dc2626" },
      { r: 58, col: "#facc15" },
      { r: 46, col: "#991b1b" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    // 12 golden peony / prosperity petals
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 12; i += 1) {
      ctx.save();
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -74);
      ctx.quadraticCurveTo(18, -102, 0, -126);
      ctx.quadraticCurveTo(-18, -102, 0, -74);
      ctx.fillStyle = i % 2 === 0 ? "rgba(220, 38, 38, 0.72)" : "rgba(250, 204, 21, 0.8)";
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Central golden Fortune emblem (福)
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 54px 'Noto Sans Khmer', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("福", cx, cy + 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createHeritageGroundTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#486b3a";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1800; i += 1) {
      const x = (i * 211) % 512;
      const y = (i * 331) % 512;
      ctx.fillStyle = i % 3 === 0 ? "#5a8244" : i % 3 === 1 ? "#3a5a2f" : "#6c8c4a";
      ctx.fillRect(x, y, 4 + (i % 5), 3 + (i % 4));
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.anisotropy = 4;
  return tex;
}

function createDoorPlaqueTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 140);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 44px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("សិរីសួស្ដីឆ្នាំថ្មី · 新年快乐", 256, 78);
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 24px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("ហេងៗ · សុខសប្បាយ · លាភសំណាង", 256, 124);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSignboardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#991b1b");
    grad.addColorStop(0.55, "#7f1d1d");
    grad.addColorStop(1, "#450a0a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 512);

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, 732, 476);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 696, 440);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 50px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("បុណ្យចូលឆ្នាំចិន", 384, 114);

    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 27px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("(ខ្មែរកាត់ចិន & ប្រជាជនទូទៅមួយចំនួន)", 384, 168);

    ctx.strokeStyle = "rgba(250,204,21,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 202);
    ctx.lineTo(672, 202);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fffbeb";
    ctx.font = "bold 27px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("• ប្រារព្ធតាមប្រតិទិនចន្ទគតិ", 96, 266);
    ctx.fillText("• ផ្ទះចិនកាត់ខ្មែរ គោមក្រហម & រានសែន", 96, 328);
    ctx.fillText("• មហាជនជួបជុំក្រោមដើមឈើធំៗ", 96, 390);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fcd34d";
    ctx.font = "bold 26px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("恭贺新禧 · សួស្ដីឆ្នាំថ្មីហេងៗ", 384, 452);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildKhmerChineseNewYearStage(
  group: THREE.Group,
  _helpers: KhmerMarketStageHelpers
): KhmerChineseNewYearController {
  const textures: THREE.CanvasTexture[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackTex = (t: THREE.CanvasTexture): THREE.CanvasTexture => {
    textures.push(t);
    return t;
  };
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const plazaTex = trackTex(createProsperityPlazaTex());
  const groundTex = trackTex(createHeritageGroundTex());
  const plaqueTex = trackTex(createDoorPlaqueTex());
  const boardTex = trackTex(createSignboardTex());

  const anchors: CeremonyAnchor[] = [];
  const boosts = new Map<string, number>();

  const registerAnchor = (
    id: string,
    labelKm: string,
    actionKm: string,
    kind: StageInteractiveHit["kind"],
    x: number,
    z: number,
    radius: number,
    onTrigger: (timeSec: number) => void
  ): void => {
    anchors.push({ id, labelKm, actionKm, kind, x, z, radius, onTrigger });
  };

  const isBoosted = (id: string, t: number): boolean => (boosts.get(id) ?? 0) > t;
  const boost = (id: string, until: number): void => {
    const prev = boosts.get(id) ?? 0;
    if (until > prev) boosts.set(id, until);
  };

  // Shared PBR Materials
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.24,
      metalness: 0.76,
      emissive: 0x92400e,
      emissiveIntensity: 0.24,
    })
  );
  const redLacquerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.38,
      metalness: 0.14,
      emissive: 0x450a0a,
      emissiveIntensity: 0.14,
    })
  );
  const darkRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      roughness: 0.56,
    })
  );
  const creamWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.72,
    })
  );
  const ochreWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      roughness: 0.74,
    })
  );
  const jadeRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.36,
      metalness: 0.28,
    })
  );
  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x451a03,
      roughness: 0.82,
    })
  );
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4e342e,
      roughness: 0.9,
    })
  );
  const whiteStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfdf8ee,
      roughness: 0.66,
    })
  );
  const lanternRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.72,
      roughness: 0.4,
    })
  );
  const windowGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.65,
      roughness: 0.32,
    })
  );
  const leafDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f5e2c, roughness: 0.8 }));
  const leafMidMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.76 }));
  const leafSunMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5b9e38, roughness: 0.72 }));
  const blossomPinkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf9a8d4,
      emissive: 0x9d174d,
      emissiveIntensity: 0.16,
      roughness: 0.65,
    })
  );
  const blossomGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xb45309,
      emissiveIntensity: 0.18,
      roughness: 0.62,
    })
  );
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdcb086, roughness: 0.6 }));
  const skinWarmMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc89265, roughness: 0.62 }));

  // 1. Expansive lush courtyard garden ground & distant hills
  const ground = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(46, 64)),
    trackMat(new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.92 }))
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const hillMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b5932, roughness: 0.94 }));
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    const dist = 29 + (i % 3) * 3.5;
    const hill = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(6.5 + (i % 4) * 1.4, 14, 10)), hillMat);
    hill.scale.set(1.6, 0.36 + (i % 3) * 0.12, 1.1);
    hill.position.set(Math.cos(a) * dist, -0.3, Math.sin(a) * dist - 3.5);
    group.add(hill);
  }

  // Luminous Lunar Calendar Golden Full Moon & Soft Double Halo
  const moonDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(2.55, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfffbeb }))
  );
  moonDisc.position.set(10.8, 13.5, -28);
  group.add(moonDisc);

  const moonHalo = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(4.8, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.28 }))
  );
  moonHalo.position.set(10.8, 13.5, -28.2);
  group.add(moonHalo);

  // Twinkling evening stars in upper sky
  const stars: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const starGeo = trackGeo(new THREE.SphereGeometry(0.09, 6, 6));
  const starMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
  for (let i = 0; i < 20; i += 1) {
    const s = new THREE.Mesh(starGeo, starMat);
    s.position.set(-18 + ((i * 7.3) % 36), 10.5 + (i % 5) * 1.35, -26 - (i % 3) * 2);
    group.add(s);
    stars.push({ mesh: s, phase: i * 1.1 });
  }

  // 2. Open Circular Prosperity Plaza (ទីធ្លាបុណ្យចូលឆ្នាំចិន) at (0, -0.2), topY = 0.06
  const plaza = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.45, 3.65, 0.06, 48)),
    trackMat(new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.62 }))
  );
  plaza.position.set(0, 0.03, -0.2);
  plaza.receiveShadow = true;
  group.add(plaza);

  const plazaTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.48, 0.055, 10, 56)), goldMat);
  plazaTrim.rotation.x = Math.PI / 2;
  plazaTrim.position.set(0, 0.058, -0.2);
  group.add(plazaTrim);

  // Red ceremonial walkway linking plaza to the main Sino-Khmer ancestral mansion
  const carpet = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.3, 5.4)), redLacquerMat);
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.024, -5.85);
  carpet.receiveShadow = true;
  group.add(carpet);
  for (const sx of [-1.15, 1.15]) {
    const trim = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.14, 5.4)), goldMat);
    trim.rotation.x = -Math.PI / 2;
    trim.position.set(sx, 0.028, -5.85);
    group.add(trim);
  }

  // Helper: Swaying Red Silk Lunar Lantern with gold caps & tassel
  const lanterns: Array<{ grp: THREE.Group; phase: number }> = [];
  const lBulbGeo = trackGeo(new THREE.SphereGeometry(0.22, 12, 10));
  const lCapGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 0.06, 10));
  const lTasselGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.045, 0.24, 6));
  const buildRedLantern = (x: number, y: number, z: number, scale = 1, parent: THREE.Object3D = group, phase = 0): THREE.Group => {
    const lg = new THREE.Group();
    lg.position.set(x, y, z);
    lg.scale.setScalar(scale);
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.26, 4)), goldMat);
    cord.position.y = -0.13;
    const bulb = new THREE.Mesh(lBulbGeo, lanternRedMat);
    bulb.scale.set(1.05, 0.9, 1.05);
    bulb.position.y = -0.4;
    const capTop = new THREE.Mesh(lCapGeo, goldMat);
    capTop.position.y = -0.22;
    const capBot = new THREE.Mesh(lCapGeo, goldMat);
    capBot.position.y = -0.58;
    const tassel = new THREE.Mesh(lTasselGeo, goldMat);
    tassel.position.y = -0.72;
    lg.add(cord, bulb, capTop, capBot, tassel);
    parent.add(lg);
    lanterns.push({ grp: lg, phase });
    return lg;
  };

  // Helper: Potted Kumquat / Mandarin Lucky Tree (ដើមក្រូចឆ្មារហេងៗ)
  const buildKumquatPot = (x: number, y: number, z: number, parent: THREE.Object3D = group): void => {
    const kg = new THREE.Group();
    kg.position.set(x, y, z);
    const pot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.2, 0.34, 12)), redLacquerMat);
    pot.position.y = 0.17;
    const potRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.28, 0.03, 6, 14)), goldMat);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.34;
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.06, 0.52, 6)), barkMat);
    trunk.position.y = 0.56;
    const crown = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.36, 1)), leafMidMat);
    crown.position.y = 0.92;
    kg.add(pot, potRim, trunk, crown);
    const fruitMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.25 }));
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 8, 8)), fruitMat);
      orb.position.set(Math.cos(a) * 0.28, 0.88 + (i % 2) * 0.16, Math.sin(a) * 0.28);
      kg.add(orb);
    }
    parent.add(kg);
  };

  // 3. SINO-KHMER HERITAGE HOUSES (ផ្ទះចិនកាត់ខ្មែរ — 1 Grand Main Mansion + 2 Flanking Shophouse Villas!)
  const mainHouse = new THREE.Group();
  mainHouse.position.set(0, 0, -9.2);

  // Elevated whitewashed stone porch
  const mPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.8, 0.52, 4.8)), whiteStoneMat);
  mPlinth.position.y = 0.26;
  mPlinth.receiveShadow = true;
  mPlinth.castShadow = true;
  mainHouse.add(mPlinth);

  // Front stone stairs
  for (let s = 0; s < 3; s += 1) {
    const st = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.18, 0.52)), whiteStoneMat);
    st.position.set(0, 0.09 + s * 0.18, 2.75 - s * 0.36);
    mainHouse.add(st);
  }

  // Main Sino-Khmer cream plaster body + lower crimson wainscoting
  const mBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6, 3.2, 3.2)), creamWallMat);
  mBody.position.set(0, 2.12, -0.5);
  mBody.castShadow = true;
  mBody.receiveShadow = true;
  mainHouse.add(mBody);

  const mWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.68, 0.82, 3.28)), darkRedMat);
  mWainscot.position.set(0, 0.92, -0.5);
  mainHouse.add(mWainscot);

  // Grand double crimson heritage doors with golden door knockers
  const doorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 2.55, 0.2)), goldMat);
  doorFrame.position.set(0, 1.78, 1.08);
  const doorLeaves = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.02, 2.38, 0.22)), redLacquerMat);
  doorLeaves.position.set(0, 1.72, 1.09);
  for (const dx of [-0.28, 0.28]) {
    const knocker = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.11, 0.025, 6, 14)), goldMat);
    knocker.position.set(dx, 1.65, 1.22);
    mainHouse.add(knocker);
  }
  mainHouse.add(doorFrame, doorLeaves);

  // Spring Festival red vertical couplets flanking the front door
  for (const cx of [-1.42, 1.42]) {
    const couplet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 2.1, 0.06)), redLacquerMat);
    couplet.position.set(cx, 1.82, 1.12);
    const cBorder = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 2.16, 0.04)), goldMat);
    cBorder.position.set(cx, 1.82, 1.11);
    mainHouse.add(cBorder, couplet);
  }

  // Horizontal golden signboard above door
  const plaqueFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.96, 0.14)), goldMat);
  plaqueFrame.position.set(0, 3.22, 1.18);
  const plaqueFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.16, 0.78)),
    trackMat(new THREE.MeshBasicMaterial({ map: plaqueTex }))
  );
  plaqueFace.position.set(0, 3.22, 1.26);
  mainHouse.add(plaqueFrame, plaqueFace);

  // Arched glowing heritage windows flanking the doorway
  for (const wx of [-3.25, 3.25]) {
    const wFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 1.55, 0.14)), darkWoodMat);
    wFrame.position.set(wx, 2.15, 1.1);
    const wGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.24, 1.28, 0.16)), windowGlowMat);
    wGlass.position.set(wx, 2.15, 1.1);
    const wShutL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 1.4, 0.08)), jadeRoofMat);
    wShutL.position.set(wx - 0.85, 2.15, 1.15);
    const wShutR = wShutL.clone();
    wShutR.position.x = wx + 0.85;
    mainHouse.add(wFrame, wGlass, wShutL, wShutR);
  }

  // Front porch red lacquered columns
  for (const px of [-4.4, -2.15, 2.15, 4.4]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 3.1, 10)), redLacquerMat);
    col.position.set(px, 2.05, 1.95);
    col.castShadow = true;
    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.16, 0.2, 10)), goldMat);
    cap.position.set(px, 3.5, 1.95);
    mainHouse.add(col, cap);
  }

  // Ornate tiered Sino-Khmer curved roof (glazed jade-teal tiles + golden ridges & upturned eaves!)
  const roofLower = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(7.2, 1.75, 4)), jadeRoofMat);
  roofLower.rotation.y = Math.PI / 4;
  roofLower.scale.set(1.18, 1, 0.68);
  roofLower.position.y = 4.55;
  roofLower.castShadow = true;
  mainHouse.add(roofLower);

  const roofUpper = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(4.5, 1.65, 4)), darkRedMat);
  roofUpper.rotation.y = Math.PI / 4;
  roofUpper.scale.set(1.15, 1, 0.66);
  roofUpper.position.y = 5.65;
  roofUpper.castShadow = true;
  mainHouse.add(roofUpper);

  const ridgeBeam = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 5.2, 8)), goldMat);
  ridgeBeam.rotation.z = Math.PI / 2;
  ridgeBeam.position.y = 6.32;
  mainHouse.add(ridgeBeam);
  for (const rx of [-2.75, 2.75]) {
    const horn = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.78, 6)), goldMat);
    horn.position.set(rx, 6.52, 0);
    horn.rotation.z = rx < 0 ? 0.52 : -0.52;
    mainHouse.add(horn);
  }

  // Glowing red lanterns hung beneath the mansion front eaves
  for (let i = -3; i <= 3; i += 1) {
    if (i === 0) continue;
    buildRedLantern(i * 1.35, 3.68, 2.08, 1.0, mainHouse, i * 0.7);
  }

  // Kumquat lucky pots flanking the entrance steps
  buildKumquatPot(-1.95, 0.52, 2.05, mainHouse);
  buildKumquatPot(1.95, 0.52, 2.05, mainHouse);

  // Ancestral Offering Table (រានសែនជីដូនជីតា) centered on porch in front of doors
  const altar = new THREE.Group();
  altar.position.set(0, 0.52, 1.72);
  const aTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.85, 0.74, 0.76)), redLacquerMat);
  aTable.position.y = 0.37;
  const aTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.95, 0.08, 0.84)), goldMat);
  aTop.position.y = 0.76;
  const burner = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.14, 0.2, 12)), goldMat);
  burner.position.set(0, 0.9, 0);
  altar.add(aTable, aTop, burner);
  for (const fx of [-0.55, 0.55]) {
    const plate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.19, 0.12, 0.06, 10)), goldMat);
    plate.position.set(fx, 0.84, 0.05);
    const fruit = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 8, 8)), blossomGoldMat);
    fruit.position.set(fx, 0.94, 0.05);
    altar.add(plate, fruit);
  }
  mainHouse.add(altar);

  const mansionLight = new THREE.PointLight(0xfbbf24, 1.9, 11);
  mansionLight.position.set(0, 2.8, 2.6);
  mainHouse.add(mansionLight);

  // Rising incense smoke puffs from ancestral offering table
  const incensePuffs: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const smokeGeo = trackGeo(new THREE.SphereGeometry(0.12, 7, 7));
  for (let i = 0; i < 6; i += 1) {
    const sm = new THREE.Mesh(
      smokeGeo,
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.32, depthWrite: false }))
    );
    mainHouse.add(sm);
    incensePuffs.push({ mesh: sm, phase: i / 6 });
  }

  group.add(mainHouse);

  registerAnchor(
    "cny_main_house",
    "ផ្ទះចិនកាត់ខ្មែរធំ & រានសែន",
    "សែនជីដូនជីតា & បួងសួងសិរីសួស្ដីឆ្នាំថ្មី",
    "bridge",
    0,
    -9.2,
    2.6,
    (t) => boost("cny_main_house", t + 3.2)
  );

  // Helper: Flanking Sino-Khmer Heritage Shophouse Villas
  const buildSideHeritageHouse = (x: number, z: number, rotY: number, wallMat: THREE.Material, id: string): void => {
    const hg = new THREE.Group();
    hg.position.set(x, 0, z);
    hg.rotation.y = rotY;
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 0.36, 3.2)), whiteStoneMat);
    base.position.y = 0.18;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 2.65, 2.8)), wallMat);
    body.position.y = 1.68;
    body.castShadow = true;
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 1.95, 0.12)), redLacquerMat);
    door.position.set(0, 1.32, 1.42);
    for (const wx of [-1.28, 1.28]) {
      const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.85, 1.05, 0.12)), windowGlowMat);
      win.position.set(wx, 1.68, 1.42);
      hg.add(win);
    }
    const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.6, 1.45, 4)), jadeRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.12, 1, 0.82);
    roof.position.y = 3.7;
    roof.castShadow = true;
    const roofTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 0.14, 3.2)), goldMat);
    roofTrim.position.y = 3.04;
    hg.add(base, body, door, roof, roofTrim);
    buildRedLantern(-1.45, 2.95, 1.55, 0.85, hg, 0.3);
    buildRedLantern(1.45, 2.95, 1.55, 0.85, hg, 1.4);
    buildKumquatPot(-1.35, 0.36, 1.62, hg);
    group.add(hg);
    registerAnchor(id, "ផ្ទះចិនកាត់ខ្មែរ", "គយគន់ផ្ទះចិនកាត់ខ្មែរបុរាណតុបតែងគោមក្រហម", "rock", x, z, 2.0, (t) => boost(id, t + 2.8));
  };

  buildSideHeritageHouse(-9.4, -5.8, 0.56, ochreWallMat, "cny_house_left");
  buildSideHeritageHouse(9.5, -5.8, -0.56, creamWallMat, "cny_house_right");

  // 4. GRAND TOWERING MAJESTIC TREES (ដើមឈើធំៗ — 6 colossal shade trees draped in red lanterns + 2 blossom trees!)
  const giantCanopies: Array<{ grp: THREE.Group; phase: number }> = [];
  const buildGiantLuckyTree = (x: number, z: number, scale = 1, phase = 0): void => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.scale.setScalar(scale);

    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.88, 5.1, 12)), barkMat);
    trunk.position.y = 2.55;
    trunk.castShadow = true;
    tg.add(trunk);

    for (let r = 0; r < 5; r += 1) {
      const a = (r / 5) * Math.PI * 2;
      const root = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 1.2, 1.12)), barkMat);
      root.position.set(Math.cos(a) * 0.68, 0.42, Math.sin(a) * 0.68);
      root.rotation.y = -a + Math.PI * 0.5;
      root.rotation.x = -0.35;
      tg.add(root);
    }

    const canopyGrp = new THREE.Group();
    canopyGrp.position.y = 5.3;
    const puffs: ReadonlyArray<[number, number, number, number, THREE.Material]> = [
      [0, 1.05, 0, 2.65, leafDarkMat],
      [-2.05, 0.45, 0.8, 2.0, leafMidMat],
      [2.05, 0.55, 0.7, 2.05, leafMidMat],
      [-1.45, 0.65, -1.55, 1.9, leafDarkMat],
      [1.55, 0.68, -1.45, 1.88, leafDarkMat],
      [0, 2.35, 0.2, 1.9, leafSunMat],
    ];
    puffs.forEach(([ox, oy, oz, rad, mat]) => {
      const m = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(rad, 1)), mat);
      m.position.set(ox, oy, oz);
      m.scale.set(1.12, 0.78, 1.05);
      m.castShadow = true;
      canopyGrp.add(m);
    });

    // Glowing red lucky lanterns hung straight from the giant tree branches!
    buildRedLantern(-1.95, 0.1, 1.2, 0.9, canopyGrp, phase + 0.5);
    buildRedLantern(1.95, 0.15, 1.15, 0.9, canopyGrp, phase + 1.8);
    buildRedLantern(0, -0.25, 2.1, 0.95, canopyGrp, phase + 2.9);

    tg.add(canopyGrp);
    giantCanopies.push({ grp: canopyGrp, phase });
    group.add(tg);
  };

  buildGiantLuckyTree(-11.8, -1.6, 1.12, 0.2);
  buildGiantLuckyTree(11.9, -1.4, 1.12, 1.3);
  buildGiantLuckyTree(-10.8, 4.4, 1.05, 2.4);
  buildGiantLuckyTree(11.0, 4.6, 1.05, 3.1);
  buildGiantLuckyTree(-6.8, -12.6, 1.2, 4.0);
  buildGiantLuckyTree(6.9, -12.5, 1.18, 5.1);

  // Two blooming Lunar New Year Apricot/Peach blossom trees flanking the central plaza courtyard
  const buildBlossomTree = (x: number, z: number, mat: THREE.Material, phase: number): void => {
    const bg = new THREE.Group();
    bg.position.set(x, 0, z);
    const tr = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 2.45, 8)), barkMat);
    tr.position.y = 1.22;
    tr.castShadow = true;
    bg.add(tr);
    const puffs: ReadonlyArray<[number, number, number, number]> = [
      [0, 2.75, 0, 1.1],
      [-0.78, 2.45, 0.35, 0.78],
      [0.78, 2.55, -0.25, 0.82],
      [0.12, 3.35, 0.1, 0.72],
    ];
    puffs.forEach(([ox, oy, oz, r]) => {
      const m = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(r, 1)), mat);
      m.position.set(ox, oy, oz);
      bg.add(m);
    });
    buildRedLantern(0.68, 2.25, 0.55, 0.65, bg, phase);
    group.add(bg);
  };
  buildBlossomTree(-5.25, -4.35, blossomPinkMat, 0.7);
  buildBlossomTree(5.25, -4.35, blossomGoldMat, 1.9);

  // 5. Animated Lion Dance Puppet (ម៉ុងសាយ) & Crimson Drum Stand at (3.95, 0, -2.05)
  const lionGroup = new THREE.Group();
  lionGroup.position.set(3.95, 0, -2.05);
  lionGroup.rotation.y = -0.58;

  const lionStage = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.18, 1.28, 0.14, 24)), whiteStoneMat);
  lionStage.position.y = 0.07;
  lionGroup.add(lionStage);

  const lionRig = new THREE.Group();
  lionRig.position.set(0, 0.14, 0);
  const lBody = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.32, 0.62, 8, 12)), redLacquerMat);
  lBody.rotation.x = Math.PI / 2;
  lBody.position.set(0, 0.62, -0.15);
  lBody.castShadow = true;
  const lTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.34, 0.055, 8, 16)), goldMat);
  lTrim.position.set(0, 0.62, 0.2);
  const lHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.52, 0.52)), goldMat);
  lHead.position.set(0, 0.78, 0.44);
  lHead.castShadow = true;
  const lMane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.66, 0.6, 0.22)), redLacquerMat);
  lMane.position.set(0, 0.8, 0.22);
  const lHorn = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.28, 6)), goldMat);
  lHorn.position.set(0, 1.15, 0.46);
  for (const ex of [-0.16, 0.16]) {
    const eye = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 8, 8)), trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff })));
    eye.position.set(ex, 0.86, 0.7);
    lionRig.add(eye);
  }
  lionRig.add(lBody, lTrim, lHead, lMane, lHorn);
  lionGroup.add(lionRig);

  // Lucky drum beside the lion
  const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.36, 14)), redLacquerMat);
  drum.rotation.z = Math.PI / 2;
  drum.position.set(-0.78, 0.52, 0.25);
  lionGroup.add(drum);
  group.add(lionGroup);

  registerAnchor(
    "cny_lion_dance",
    "រាំម៉ុងសាយ & ស្គរសំណាង",
    "ទស្សនាក្បាច់រាំម៉ុងសាយហេងៗទទួលឆ្នាំថ្មី",
    "wildlife",
    3.95,
    -2.05,
    1.35,
    (t) => boost("cny_lion_dance", t + 3.4)
  );

  // 6. Ornate Khmer Ceremony Signboard at (-4.35, 0, -1.75)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-4.35, 0, -1.75);
  boardGroup.rotation.y = 0.42;

  for (const px of [-1.05, 1.05]) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.75, 10)), redLacquerMat);
    post.position.set(px, 1.38, 0);
    post.castShadow = true;
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.32, 8)), goldMat);
    cap.position.set(px, 2.86, 0);
    boardGroup.add(post, cap);
  }
  const boardFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.58, 1.72, 0.14)), goldMat);
  boardFrame.position.set(0, 1.78, 0);
  const boardFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.38, 1.54)),
    trackMat(new THREE.MeshBasicMaterial({ map: boardTex }))
  );
  boardFace.position.set(0, 1.78, 0.08);
  const boardRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.9, 0.56, 4)), jadeRoofMat);
  boardRoof.rotation.y = Math.PI / 4;
  boardRoof.scale.set(1.2, 1, 0.48);
  boardRoof.position.set(0, 2.94, 0);
  boardGroup.add(boardFrame, boardFace, boardRoof);
  group.add(boardGroup);

  registerAnchor(
    "cny_board",
    "ក្ដារបុណ្យចូលឆ្នាំចិន",
    "អានអត្ថន័យបុណ្យចូលឆ្នាំចិនតាមប្រតិទិនចន្ទគតិ",
    "rock",
    -4.35,
    -1.75,
    1.15,
    (t) => boost("cny_board", t + 2.8)
  );

  // 7. Lotus Pond at (4.55, 0, 1.85) — matching terrain resolver
  const pondGroup = new THREE.Group();
  pondGroup.position.set(4.55, 0, 1.85);
  const pondRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.36, 0.14, 12, 36)), whiteStoneMat);
  pondRim.rotation.x = Math.PI / 2;
  pondRim.position.y = 0.08;
  const pondWater = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.32, 32)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.16,
        metalness: 0.44,
        emissive: 0x0369a1,
        emissiveIntensity: 0.25,
      })
    )
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.y = 0.07;
  pondGroup.add(pondRim, pondWater);

  const lotuses: Array<{ mesh: THREE.Group; phase: number; r: number }> = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const r = 0.42 + (i % 2) * 0.44;
    const lg = new THREE.Group();
    const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 14)), leafMidMat);
    const bloom = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.12, 0.14, 7)),
      trackMat(new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf9a8d4 : 0xfde047, emissive: i % 2 === 0 ? 0xbe185d : 0xd97706, emissiveIntensity: 0.26 }))
    );
    bloom.rotation.x = Math.PI;
    bloom.position.y = 0.08;
    lg.add(pad, bloom);
    lg.position.set(Math.cos(a) * r, 0.085, Math.sin(a) * r);
    pondGroup.add(lg);
    lotuses.push({ mesh: lg, phase: a, r });
  }
  group.add(pondGroup);

  registerAnchor(
    "cny_lotus_pond",
    "ស្រះឈូកមង្គល",
    "គយគន់ផ្កាឈូកក្នុងបុណ្យចូលឆ្នាំចិន",
    "water",
    4.55,
    1.85,
    1.35,
    (t) => boost("cny_lotus_pond", t + 3.0)
  );

  // 8. LARGE LIVELY CROWD OF SINO-KHMER FAMILIES & GUESTS (មនុស្សម្នាជាច្រើន — 74+ figures!)
  const guests: CrowdGuest[] = [];
  const shirtPalette = [
    0xdc2626, 0xfacc15, 0xb91c1c, 0xfff7ed, 0xec4899,
    0xf59e0b, 0x0f766e, 0xea580c, 0xbe123c, 0xfef3c7,
  ];
  const sampotPalette = [0x1e293b, 0x7f1d1d, 0x1e3a8a, 0x065f46, 0x701a75, 0x92400e];
  const shirtMats = shirtPalette.map((c) => trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.56 })));
  const sampotMats = sampotPalette.map((c) => trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })));
  const hairDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 }));

  const gTorsoGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.135, 0.44, 7));
  const gSkirtGeo = trackGeo(new THREE.CylinderGeometry(0.15, 0.19, 0.56, 7));
  const gHeadGeo = trackGeo(new THREE.SphereGeometry(0.138, 8, 8));
  const gHairGeo = trackGeo(new THREE.SphereGeometry(0.142, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58));
  const gArmGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.034, 0.36, 6));
  const gHongbaoGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.18, 0.02));
  const poses: ReadonlyArray<CrowdGuest["pose"]> = ["cheer", "clap", "bow", "hongbao"];

  const spawnGuest = (x: number, y: number, z: number, yaw: number, idx: number, onPorch = false, scale = 1): void => {
    const gg = new THREE.Group();
    gg.position.set(x, y, z);
    gg.rotation.y = yaw;
    gg.scale.setScalar(scale);

    const topMat = shirtMats[(idx * 3) % shirtMats.length];
    const botMat = sampotMats[idx % sampotMats.length];

    const skirt = new THREE.Mesh(gSkirtGeo, botMat);
    skirt.position.y = 0.28;
    const torso = new THREE.Mesh(gTorsoGeo, topMat);
    torso.position.y = 0.72;
    torso.castShadow = idx % 3 === 0;

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.08, 0);
    const head = new THREE.Mesh(gHeadGeo, idx % 2 === 0 ? skinMat : skinWarmMat);
    const hair = new THREE.Mesh(gHairGeo, hairDarkMat);
    hair.position.y = 0.02;
    headPivot.add(head, hair);

    const armL = new THREE.Group();
    armL.position.set(-0.19, 0.89, 0);
    const aL = new THREE.Mesh(gArmGeo, topMat);
    aL.position.y = -0.17;
    armL.add(aL);

    const armR = new THREE.Group();
    armR.position.set(0.19, 0.89, 0);
    const aR = new THREE.Mesh(gArmGeo, topMat);
    aR.position.y = -0.17;
    armR.add(aR);

    const pose = poses[idx % poses.length];
    if (pose === "hongbao") {
      const env = new THREE.Mesh(gHongbaoGeo, lanternRedMat);
      env.position.set(0, -0.22, 0.16);
      armR.add(env);
    }

    gg.add(skirt, torso, headPivot, armL, armR);
    group.add(gg);
    guests.push({ group: gg, armL, armR, head: headPivot, baseY: y, phase: idx * 0.61, pose, onPorch });
  };

  let gIdx = 0;
  // Left crowd gathered outside the left Sino-Khmer villa & under giant lucky tree
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 9; i += 1) {
      const z = -3.8 + i * 0.92 + (row % 2) * 0.22;
      const x = -5.85 - row * 0.86 - Math.sin(i * 1.3) * 0.14;
      if (Math.hypot(x - -4.35, z - -1.75) < 1.25) continue;
      const yaw = Math.PI * 0.5 + Math.atan2(-2.2 - z, -x) * 0.38;
      spawnGuest(x, 0, z, yaw, gIdx, false, i % 5 === 0 ? 0.72 : 0.94 + (gIdx % 3) * 0.04);
      gIdx += 1;
    }
  }

  // Right crowd watching the Lion Dance & gathered outside the right villa
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 9; i += 1) {
      const z = -3.8 + i * 0.94 + (row % 2) * 0.22;
      const x = 6.05 + row * 0.86 + Math.cos(i * 1.2) * 0.14;
      if (Math.hypot(x - 4.55, z - 1.85) < 1.85) continue;
      if (Math.hypot(x - 3.95, z - -2.05) < 1.45) continue;
      const yaw = -Math.PI * 0.5 - Math.atan2(-2.2 - z, x) * 0.36;
      spawnGuest(x, 0, z, yaw, gIdx, false, i % 6 === 1 ? 0.74 : 0.95 + (gIdx % 3) * 0.04);
      gIdx += 1;
    }
  }

  // Rear courtyard crowd framing both sides of the ancestral Sino-Khmer mansion
  for (let i = 0; i < 16; i += 1) {
    const leftSide = i < 8;
    const li = leftSide ? i : i - 8;
    const x = leftSide ? -5.8 - li * 0.62 : 5.8 + li * 0.62;
    const z = -6.8 - (li % 2) * 0.7;
    if (Math.hypot(x - -9.4, z - -5.8) < 1.65) continue;
    if (Math.hypot(x - 9.5, z - -5.8) < 1.65) continue;
    spawnGuest(x, 0, z, leftSide ? 0.45 : -0.45, gIdx, false, 0.96);
    gIdx += 1;
  }

  // Family elders & guests greeting on the mansion porch!
  [-3.4, -2.55, -1.6, 1.6, 2.55, 3.4].forEach((px, pi) => {
    spawnGuest(px, 0.52, -7.75 + (pi % 2) * 0.2, 0, gIdx, true, 0.95);
    gIdx += 1;
  });

  registerAnchor(
    "cny_crowd",
    "មហាជនអបអរសាទរឆ្នាំថ្មី",
    "មនុស្សម្នាជាច្រើនចែកអាំងប៉ាវ ទះដៃ & ជូនពរហេងៗ",
    "wildlife",
    -6.8,
    0.2,
    2.2,
    (t) => boost("cny_crowd", t + 3.8)
  );

  // 9. Fluttering red-gold blossom petals & rising lucky lantern sparks
  const petals: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number; speed: number }> = [];
  const petalCols = [0xef4444, 0xfacc15, 0xf9a8d4, 0xfef3c7];
  for (let i = 0; i < 24; i += 1) {
    const p = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.12, 0.085)),
      trackMat(new THREE.MeshBasicMaterial({ color: petalCols[i % petalCols.length], side: THREE.DoubleSide, transparent: true, opacity: 0.88 }))
    );
    const bx = ((i * 3.1) % 14) - 7;
    const bz = ((i * 2.3) % 10) - 6.5;
    p.position.set(bx, 1.2 + (i % 6) * 0.65, bz);
    group.add(p);
    petals.push({ mesh: p, baseX: bx, baseZ: bz, phase: i * 0.9, speed: 0.45 + (i % 4) * 0.13 });
  }

  const update = (timeSec: number): void => {
    const lionBoost = isBoosted("cny_lion_dance", timeSec) ? 1.85 : 1.0;
    const crowdBoost = isBoosted("cny_crowd", timeSec) ? 1.9 : 1.0;
    const houseBoost = isBoosted("cny_main_house", timeSec) ? 1.7 : 1.0;

    // Gentle twinkle on lunar night stars
    for (let i = 0; i < stars.length; i += 1) {
      stars[i].mesh.scale.setScalar(0.75 + Math.sin(timeSec * 2.4 + stars[i].phase) * 0.35);
    }

    // Swaying giant lucky trees
    for (let i = 0; i < giantCanopies.length; i += 1) {
      const gc = giantCanopies[i];
      gc.grp.rotation.z = Math.sin(timeSec * 0.9 + gc.phase) * 0.025;
      gc.grp.rotation.x = Math.cos(timeSec * 0.7 + gc.phase) * 0.015;
    }

    // Swaying red silk lanterns
    for (let i = 0; i < lanterns.length; i += 1) {
      lanterns[i].grp.rotation.z = Math.sin(timeSec * 1.9 + lanterns[i].phase) * 0.1;
    }

    // Mansion warm glow & rising ancestral incense smoke
    mansionLight.intensity = (1.9 + Math.sin(timeSec * 2.5) * 0.32) * houseBoost;
    for (let i = 0; i < incensePuffs.length; i += 1) {
      const sm = incensePuffs[i];
      const u = (timeSec * 0.24 + sm.phase) % 1;
      sm.mesh.position.set(
        Math.sin(timeSec * 1.6 + i) * 0.14 * u,
        1.4 + u * 1.9,
        1.72 + Math.cos(timeSec * 1.3 + i) * 0.08 * u
      );
      sm.mesh.scale.setScalar(0.7 + u * 1.8);
      (sm.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.34;
    }

    // Playful bouncing Lion Dance puppet!
    const lPhase = timeSec * 4.2 * lionBoost;
    lionRig.position.y = 0.14 + Math.abs(Math.sin(lPhase)) * 0.24;
    lHead.rotation.y = Math.sin(lPhase * 0.5) * 0.36;
    lHead.rotation.x = Math.sin(lPhase) * 0.16;

    // Animated crowd of 70+ joyful guests
    for (let i = 0; i < guests.length; i += 1) {
      const g = guests[i];
      const t = timeSec * (g.onPorch ? 1.1 : 2.2 * crowdBoost) + g.phase;
      if (g.pose === "cheer") {
        g.armR.rotation.x = -2.05 + Math.sin(t * 2.1) * 0.34;
        g.armL.rotation.x = -0.35 + Math.cos(t * 1.4) * 0.15;
        g.group.position.y = g.baseY + Math.max(0, Math.sin(t * 2.3)) * 0.055;
      } else if (g.pose === "clap") {
        g.armL.rotation.x = -1.08;
        g.armR.rotation.x = -1.08;
        g.armL.rotation.z = -0.25 + Math.sin(t * 3.7) * 0.16;
        g.armR.rotation.z = 0.25 - Math.sin(t * 3.7) * 0.16;
      } else if (g.pose === "bow") {
        g.armL.rotation.x = -1.25;
        g.armR.rotation.x = -1.25;
        g.armL.rotation.z = -0.35;
        g.armR.rotation.z = 0.35;
        g.head.rotation.x = 0.1 + Math.sin(t * 0.9) * 0.12;
      } else {
        g.armR.rotation.x = -0.85 + Math.sin(t * 1.8) * 0.22;
        g.armL.rotation.x = -0.3;
        g.head.rotation.y = Math.sin(t * 0.8) * 0.2;
      }
    }

    // Drifting pond lotuses
    for (let i = 0; i < lotuses.length; i += 1) {
      const l = lotuses[i];
      const a = l.phase + timeSec * 0.14;
      l.mesh.position.set(
        Math.cos(a) * l.r,
        0.085 + Math.sin(timeSec * 1.6 + i) * 0.014,
        Math.sin(a) * l.r
      );
    }

    // Falling festive red-gold petals
    for (let i = 0; i < petals.length; i += 1) {
      const pt = petals[i];
      const fall = (timeSec * pt.speed + pt.phase) % 5.8;
      pt.mesh.position.set(
        pt.baseX + Math.sin(timeSec * 1.1 + pt.phase) * 0.65,
        6.2 - fall,
        pt.baseZ + Math.cos(timeSec * 0.9 + pt.phase) * 0.45
      );
      pt.mesh.rotation.set(timeSec * 1.6 + pt.phase, timeSec * 1.2, timeSec * 0.8);
    }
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

  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    for (let i = 0; i < anchors.length; i += 1) {
      const a = anchors[i];
      if (Math.hypot(worldX - a.x, worldZ - a.z) <= a.radius + 0.65) {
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
    for (let i = 0; i < textures.length; i += 1) textures[i].dispose();
    for (let i = 0; i < geometries.length; i += 1) geometries[i].dispose();
    for (let i = 0; i < materials.length; i += 1) materials[i].dispose();
    textures.length = 0;
    geometries.length = 0;
    materials.length = 0;
    anchors.length = 0;
    boosts.clear();
  };

  return { update, updateProximity, interactAtWorldPoint, dispose };
}
