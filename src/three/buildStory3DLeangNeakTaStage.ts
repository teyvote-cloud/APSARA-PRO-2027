import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerLeangNeakTaController {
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

interface CommunityActor {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  head: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  baseYaw: number;
  phase: number;
  gesture: "sampeah" | "dance" | "cheer" | "clap" | "wave" | "offering";
  onPorch: boolean;
}

interface StrollingVillager {
  group: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Mesh;
  legR: THREE.Mesh;
  head: THREE.Group;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
}

function createSacredPlazaTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#7c2d12";
    ctx.fillRect(0, 0, 512, 512);

    // Warm sandstone & cream courtyard paving grid
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#f7ebd2" : "#e9d2a6";
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }

    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 242, col: "#991b1b" },
      { r: 226, col: "#facc15" },
      { r: 208, col: "#fff7ed" },
      { r: 162, col: "#0f766e" },
      { r: 148, col: "#fde047" },
      { r: 132, col: "#fef3c7" },
      { r: 82, col: "#b91c1c" },
      { r: 66, col: "#facc15" },
      { r: 52, col: "#fffbeb" },
    ];
    for (let i = 0; i < rings.length; i += 1) {
      const { r, col } = rings[i];
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }

    // 16 sacred Khmer lotus / Naga flame petals
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 16; i += 1) {
      ctx.save();
      ctx.rotate((i / 16) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -82);
      ctx.quadraticCurveTo(16, -108, 0, -130);
      ctx.quadraticCurveTo(-16, -108, 0, -82);
      ctx.fillStyle = i % 2 === 0 ? "rgba(185, 28, 28, 0.78)" : "rgba(250, 204, 21, 0.86)";
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Central Khmer auspicious sun-lotus mark
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fillStyle = "#b45309";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createMeadowGroundTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#486e34";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1800; i += 1) {
      const x = (i * 199) % 512;
      const y = (i * 313) % 512;
      ctx.fillStyle = i % 3 === 0 ? "#5a8640" : i % 3 === 1 ? "#3a5c2a" : "#6c8e45";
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

function createHousePlaqueTex(textKm: string, subKm: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(0, 0, 512, 144);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 496, 128);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 40px 'Noto Sans Khmer', sans-serif";
    ctx.fillText(textKm, 256, 68);
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 22px 'Noto Sans Khmer', sans-serif";
    ctx.fillText(subKm, 256, 112);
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
    grad.addColorStop(0, "#9a3412");
    grad.addColorStop(0.55, "#7c2d12");
    grad.addColorStop(1, "#451a03");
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
    ctx.font = "bold 42px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("បុណ្យឡើងអ្នកតា / បុណ្យបំបួសនាគ", 384, 108);

    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 26px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("(ប្រារព្ធដោយភាពសង្រួម · តាមទំនៀមសហគមន៍)", 384, 162);

    ctx.strokeStyle = "rgba(250,204,21,0.58)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(92, 198);
    ctx.lineTo(676, 198);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fffbeb";
    ctx.font = "bold 25px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("• ខ្ទមអ្នកតា បាយសី រានសែន & ផ្សែងធូប", 88, 260);
    ctx.fillText("• រោងបំបួសនាគ ឆត្ររួត & គ្រឿងសក្ការៈ", 88, 322);
    ctx.fillText("• ផ្ទះចិនកាត់ខ្មែរ គោមក្រហម & ដើមឈើធំៗ", 88, 384);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fcd34d";
    ctx.font = "bold 26px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("សុខសាន្ត · សាមគ្គីភាព · សិរីសួស្ដីភូមិស្រុក", 384, 448);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildKhmerLeangNeakTaStage(
  group: THREE.Group,
  _helpers: KhmerMarketStageHelpers
): KhmerLeangNeakTaController {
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

  const plazaTex = trackTex(createSacredPlazaTex());
  const groundTex = trackTex(createMeadowGroundTex());
  const leftPlaqueTex = trackTex(createHousePlaqueTex("សុខសួស្ដី · 福祥", "ផ្ទះចិនកាត់ខ្មែរ"));
  const rightPlaqueTex = trackTex(createHousePlaqueTex("មង្គលសហគមន៍ · 平安", "ផ្ទះចិនកាត់ខ្មែរ"));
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
      metalness: 0.78,
      emissive: 0x92400e,
      emissiveIntensity: 0.22,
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
  const saffronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.58,
      emissive: 0x92400e,
      emissiveIntensity: 0.12,
    })
  );
  const creamWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 }));
  const ochreWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.74 }));
  const jadeRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.36,
      metalness: 0.28,
    })
  );
  const nagaScaleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.3,
      metalness: 0.42,
      emissive: 0x065f46,
      emissiveIntensity: 0.22,
    })
  );
  const terracottaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.6 }));
  const darkWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.84 }));
  const barkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.92 }));
  const whiteStoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfdf8ee, roughness: 0.68 }));
  const lanternRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.68,
      roughness: 0.38,
    })
  );
  const lanternGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.62,
      roughness: 0.36,
    })
  );
  const windowGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.6,
      roughness: 0.32,
    })
  );
  const leafDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f5e2c, roughness: 0.82 }));
  const leafMidMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.78 }));
  const leafSunMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.72 }));
  const blossomCreamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfde68a,
      emissiveIntensity: 0.14,
      roughness: 0.64,
    })
  );
  const blossomPinkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf9a8d4,
      emissive: 0xbe185d,
      emissiveIntensity: 0.15,
      roughness: 0.65,
    })
  );
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdcb086, roughness: 0.6 }));
  const skinWarmMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc68e60, roughness: 0.62 }));
  const whiteClothMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.68 }));

  // 1. Lush village meadow, rolling hills, golden sun & drifting clouds
  const ground = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(46, 64)),
    trackMat(new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.92 }))
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const hillMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6032, roughness: 0.94 }));
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    const dist = 29 + (i % 3) * 3.5;
    const hill = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(6.6 + (i % 4) * 1.4, 14, 10)),
      hillMat
    );
    hill.scale.set(1.6, 0.36 + (i % 3) * 0.12, 1.1);
    hill.position.set(Math.cos(a) * dist, -0.35, Math.sin(a) * dist - 3.6);
    group.add(hill);
  }

  // Warm late-afternoon golden sun & soft halo
  const sunDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(2.7, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfffbeb }))
  );
  sunDisc.position.set(-9.5, 13.8, -28);
  group.add(sunDisc);

  const sunHalo = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(5.1, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfcd34d, transparent: true, opacity: 0.3 }))
  );
  sunHalo.position.set(-9.5, 13.8, -28.2);
  group.add(sunHalo);

  // Soft drifting clouds
  const clouds: Array<{ grp: THREE.Group; baseX: number; speed: number; phase: number }> = [];
  const cloudMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfff7ed, transparent: true, opacity: 0.72 })
  );
  const cloudGeo = trackGeo(new THREE.SphereGeometry(1.0, 10, 8));
  for (let i = 0; i < 5; i += 1) {
    const cg = new THREE.Group();
    const baseX = -15 + i * 7.8;
    cg.position.set(baseX, 11.2 + (i % 2) * 1.8, -22 - (i % 3) * 2.5);
    for (let p = 0; p < 3; p += 1) {
      const m = new THREE.Mesh(cloudGeo, cloudMat);
      m.position.set((p - 1) * 1.25, p === 1 ? 0.38 : 0, 0);
      m.scale.set(p === 1 ? 1.7 : 1.25, p === 1 ? 0.78 : 0.56, 0.9);
      cg.add(m);
    }
    group.add(cg);
    clouds.push({ grp: cg, baseX, speed: 0.25 + (i % 3) * 0.08, phase: i * 1.4 });
  }

  // 2. Open Circular Sacred Courtyard Plaza (ទីធ្លាបុណ្យឡើងអ្នកតា) at (0, -0.2), topY = 0.06
  const plaza = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.45, 3.65, 0.06, 48)),
    trackMat(new THREE.MeshStandardMaterial({ map: plazaTex, roughness: 0.64 }))
  );
  plaza.position.set(0, 0.03, -0.2);
  plaza.receiveShadow = true;
  group.add(plaza);

  const plazaTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.48, 0.055, 10, 56)), goldMat);
  plazaTrim.rotation.x = Math.PI / 2;
  plazaTrim.position.set(0, 0.058, -0.2);
  group.add(plazaTrim);

  // Red-and-gold ceremonial walkway connecting plaza to the central Neak Ta Shrine
  const runner = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.35, 5.4)), redLacquerMat);
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.024, -5.85);
  runner.receiveShadow = true;
  group.add(runner);
  for (const sx of [-1.18, 1.18]) {
    const trim = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.14, 5.4)), goldMat);
    trim.rotation.x = -Math.PI / 2;
    trim.position.set(sx, 0.028, -5.85);
    group.add(trim);
  }

  // Reusable Helpers: Swaying Silk Lanterns & Kumquat Pots & Baysei Conical Offerings
  const lanterns: Array<{ grp: THREE.Group; phase: number }> = [];
  const lBulbGeo = trackGeo(new THREE.SphereGeometry(0.21, 12, 10));
  const lCapGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.115, 0.06, 10));
  const lTasselGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.044, 0.22, 6));
  const lCordGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.25, 4));
  const buildLantern = (
    x: number,
    y: number,
    z: number,
    scale = 1,
    parent: THREE.Object3D = group,
    phase = 0,
    isGold = false
  ): THREE.Group => {
    const lg = new THREE.Group();
    lg.position.set(x, y, z);
    lg.scale.setScalar(scale);
    const cord = new THREE.Mesh(lCordGeo, goldMat);
    cord.position.y = -0.125;
    const bulb = new THREE.Mesh(lBulbGeo, isGold ? lanternGoldMat : lanternRedMat);
    bulb.scale.set(1.04, 0.9, 1.04);
    bulb.position.y = -0.39;
    const capTop = new THREE.Mesh(lCapGeo, goldMat);
    capTop.position.y = -0.21;
    const capBot = new THREE.Mesh(lCapGeo, goldMat);
    capBot.position.y = -0.57;
    const tassel = new THREE.Mesh(lTasselGeo, isGold ? redLacquerMat : goldMat);
    tassel.position.y = -0.7;
    lg.add(cord, bulb, capTop, capBot, tassel);
    parent.add(lg);
    lanterns.push({ grp: lg, phase });
    return lg;
  };

  const potGeo = trackGeo(new THREE.CylinderGeometry(0.26, 0.19, 0.32, 12));
  const potRimGeo = trackGeo(new THREE.TorusGeometry(0.26, 0.028, 6, 14));
  const potTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.04, 0.06, 0.48, 6));
  const potCrownGeo = trackGeo(new THREE.DodecahedronGeometry(0.34, 1));
  const fruitGeo = trackGeo(new THREE.SphereGeometry(0.06, 8, 8));
  const fruitMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xc2410c, emissiveIntensity: 0.22 })
  );
  const buildKumquatPot = (x: number, y: number, z: number, parent: THREE.Object3D = group): void => {
    const kg = new THREE.Group();
    kg.position.set(x, y, z);
    const pot = new THREE.Mesh(potGeo, redLacquerMat);
    pot.position.y = 0.16;
    const rim = new THREE.Mesh(potRimGeo, goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.32;
    const trunk = new THREE.Mesh(potTrunkGeo, barkMat);
    trunk.position.y = 0.54;
    const crown = new THREE.Mesh(potCrownGeo, leafMidMat);
    crown.position.y = 0.88;
    kg.add(pot, rim, trunk, crown);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const orb = new THREE.Mesh(fruitGeo, fruitMat);
      orb.position.set(Math.cos(a) * 0.26, 0.84 + (i % 2) * 0.15, Math.sin(a) * 0.26);
      kg.add(orb);
    }
    parent.add(kg);
  };

  // Helper: Khmer Traditional Baysei Conical Offering (បាយសី)
  const buildBaysei = (x: number, y: number, z: number, scale = 1, parent: THREE.Object3D = group): void => {
    const bg = new THREE.Group();
    bg.position.set(x, y, z);
    bg.scale.setScalar(scale);
    const phan = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.14, 0.18, 12)), goldMat);
    phan.position.y = 0.09;
    const tier1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.36, 8)), leafMidMat);
    tier1.position.y = 0.34;
    const tier2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.32, 8)), leafSunMat);
    tier2.position.y = 0.58;
    const tier3 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.28, 8)), goldMat);
    tier3.position.y = 0.8;
    const topFlower = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.065, 8, 8)), blossomPinkMat);
    topFlower.position.y = 0.96;
    bg.add(phan, tier1, tier2, tier3, topFlower);
    parent.add(bg);
  };

  // 3. GRAND CENTRAL NEAK TA SHRINE & ORDINATION HALL (ខ្ទមអ្នកតាធំ & រោងបុណ្យ) at (0, 0, -9.2)
  const shrine = new THREE.Group();
  shrine.position.set(0, 0, -9.2);

  const sPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6, 0.54, 4.8)), whiteStoneMat);
  sPlinth.position.y = 0.27;
  sPlinth.receiveShadow = true;
  sPlinth.castShadow = true;
  shrine.add(sPlinth);

  // Front stone steps + twin golden Naga handrail posts
  for (let s = 0; s < 3; s += 1) {
    const st = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.7, 0.18, 0.5)), whiteStoneMat);
    st.position.set(0, 0.09 + s * 0.18, 2.75 - s * 0.36);
    shrine.add(st);
  }
  for (const nx of [-1.52, 1.52]) {
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.42, 1.65)), goldMat);
    rail.position.set(nx, 0.48, 2.5);
    const nagaHead = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.65, 6)), nagaScaleMat);
    nagaHead.position.set(nx, 0.92, 3.2);
    nagaHead.rotation.x = 0.32;
    shrine.add(rail, nagaHead);
  }

  // Open sacred sanctuary backdrop wall + warm inner alcove
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.8, 3.05, 0.42)), creamWallMat);
  backWall.position.set(0, 2.06, -1.65);
  backWall.castShadow = true;
  shrine.add(backWall);

  const backTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.9, 0.72, 0.48)), darkRedMat);
  backTrim.position.set(0, 0.9, -1.65);
  shrine.add(backTrim);

  // Inner spirit house pedestal (ខ្ទមអ្នកតា) glowing softly
  const spiritPedestal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.92, 1.35)), redLacquerMat);
  spiritPedestal.position.set(0, 1.0, -0.5);
  const spiritTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.38, 0.1, 1.48)), goldMat);
  spiritTop.position.set(0, 1.48, -0.5);
  const spiritHouse = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 1.15, 0.92)), goldMat);
  spiritHouse.position.set(0, 2.08, -0.62);
  const spiritRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.25, 0.85, 4)), redLacquerMat);
  spiritRoof.rotation.y = Math.PI / 4;
  spiritRoof.position.set(0, 3.05, -0.62);
  const spiritGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.72, 0.12)), windowGlowMat);
  spiritGlow.position.set(0, 2.02, -0.14);
  shrine.add(spiritPedestal, spiritTop, spiritHouse, spiritRoof, spiritGlow);

  // Red lacquered columns supporting the tiered Khmer ceremonial roof
  for (const px of [-4.05, -1.95, 1.95, 4.05]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 3.25, 10)), redLacquerMat);
    col.position.set(px, 2.15, 1.85);
    col.castShadow = true;
    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.16, 0.2, 10)), goldMat);
    cap.position.set(px, 3.66, 1.85);
    shrine.add(col, cap);
  }
  for (const px of [-4.05, 4.05]) {
    const colB = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 3.25, 10)), redLacquerMat);
    colB.position.set(px, 2.15, -1.45);
    shrine.add(colB);
  }

  // Tiered terracotta & crimson Khmer ceremonial roof with upturned golden Chofah finials
  const sRoofLower = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(6.9, 1.8, 4)), terracottaMat);
  sRoofLower.rotation.y = Math.PI / 4;
  sRoofLower.scale.set(1.16, 1, 0.72);
  sRoofLower.position.y = 4.55;
  sRoofLower.castShadow = true;
  shrine.add(sRoofLower);

  const sRoofUpper = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(4.2, 1.65, 4)), darkRedMat);
  sRoofUpper.rotation.y = Math.PI / 4;
  sRoofUpper.scale.set(1.12, 1, 0.68);
  sRoofUpper.position.y = 5.65;
  sRoofUpper.castShadow = true;
  shrine.add(sRoofUpper);

  const sRidge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 4.9, 8)), goldMat);
  sRidge.rotation.z = Math.PI / 2;
  sRidge.position.y = 6.32;
  shrine.add(sRidge);
  for (const rx of [-2.6, 2.6]) {
    const chofah = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.13, 0.85, 6)), goldMat);
    chofah.position.set(rx, 6.55, 0);
    chofah.rotation.z = rx < 0 ? 0.52 : -0.52;
    shrine.add(chofah);
  }

  // Hanging red & gold lanterns beneath shrine eaves
  for (let i = -3; i <= 3; i += 1) {
    if (i === 0) continue;
    buildLantern(i * 1.25, 3.68, 2.02, 0.96, shrine, i * 0.8, Math.abs(i) === 2);
  }

  // Front offering table with Baysei, golden incense burner & flickering candles
  const altarTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.72, 0.78)), redLacquerMat);
  altarTable.position.set(0, 0.9, 1.25);
  const altarTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.5, 0.08, 0.86)), goldMat);
  altarTop.position.set(0, 1.28, 1.25);
  const burner = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.14, 0.2, 12)), goldMat);
  burner.position.set(0, 1.42, 1.25);
  shrine.add(altarTable, altarTop, burner);

  buildBaysei(-0.82, 1.32, 1.22, 0.88, shrine);
  buildBaysei(0.82, 1.32, 1.22, 0.88, shrine);
  buildBaysei(-2.45, 0.54, 1.65, 1.0, shrine);
  buildBaysei(2.45, 0.54, 1.65, 1.0, shrine);

  const candleFlames: THREE.Mesh[] = [];
  const candleStemGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8));
  const candleFlameGeo = trackGeo(new THREE.SphereGeometry(0.048, 8, 8));
  for (const cx of [-0.42, 0.42]) {
    const stem = new THREE.Mesh(candleStemGeo, blossomCreamMat);
    stem.position.set(cx, 1.45, 1.32);
    const flame = new THREE.Mesh(candleFlameGeo, lanternGoldMat);
    flame.position.set(cx, 1.62, 1.32);
    shrine.add(stem, flame);
    candleFlames.push(flame);
  }

  const shrineLight = new THREE.PointLight(0xfbbf24, 2.1, 12);
  shrineLight.position.set(0, 2.9, 2.4);
  shrine.add(shrineLight);

  // Rising sacred incense smoke puffs
  const incensePuffs: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const smokeGeo = trackGeo(new THREE.SphereGeometry(0.12, 7, 7));
  for (let i = 0; i < 6; i += 1) {
    const sm = new THREE.Mesh(
      smokeGeo,
      trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xfef3c7,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
        })
      )
    );
    shrine.add(sm);
    incensePuffs.push({ mesh: sm, phase: i / 6 });
  }

  // Rippling community & saffron flags flanking the shrine
  const flags: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const flagPoleGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 4.2, 8));
  const flagGeo = trackGeo(new THREE.PlaneGeometry(1.15, 0.68, 6, 2));
  for (let i = 0; i < 2; i += 1) {
    const fx = i === 0 ? -5.15 : 5.15;
    const pole = new THREE.Mesh(flagPoleGeo, goldMat);
    pole.position.set(fx, 2.1, 1.45);
    const flagMesh = new THREE.Mesh(
      flagGeo,
      trackMat(
        new THREE.MeshStandardMaterial({
          color: i === 0 ? 0xdc2626 : 0xf59e0b,
          side: THREE.DoubleSide,
          roughness: 0.6,
        })
      )
    );
    flagMesh.position.set(fx + (i === 0 ? 0.58 : -0.58), 3.72, 1.45);
    shrine.add(pole, flagMesh);
    flags.push({ mesh: flagMesh, phase: i * 1.9 });
  }

  group.add(shrine);

  registerAnchor(
    "lnt_shrine",
    "ខ្ទមអ្នកតាធំ & រានសែន",
    "អុជធូបបួងសួងសុំសេចក្ដីសុខសាន្តក្នុងសហគមន៍",
    "bridge",
    0,
    -9.2,
    2.6,
    (t) => boost("lnt_shrine", t + 3.4)
  );

  // 4. TWO ORNATE SINO-KHMER HERITAGE HOUSES (ផ្ទះចិនកាត់ខ្មែរ) flanking the ceremonial courtyard
  const buildSinoKhmerHouse = (
    x: number,
    z: number,
    rotY: number,
    wallMat: THREE.Material,
    plaqueTex: THREE.CanvasTexture,
    id: string
  ): void => {
    const hg = new THREE.Group();
    hg.position.set(x, 0, z);
    hg.rotation.y = rotY;

    // Elevated whitewashed stone porch & front steps
    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.8, 0.44, 4.1)), whiteStoneMat);
    plinth.position.y = 0.22;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    const step = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.22, 0.56)), whiteStoneMat);
    step.position.set(0, 0.11, 2.28);

    // Cream/Ochre plaster facade with crimson lower wainscoting
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.1, 3.0, 3.1)), wallMat);
    body.position.set(0, 1.94, -0.35);
    body.castShadow = true;
    body.receiveShadow = true;
    const wainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.18, 0.78, 3.18)), darkRedMat);
    wainscot.position.set(0, 0.83, -0.35);

    // Grand double crimson doors with golden knockers & spring couplets
    const doorFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.56, 2.15, 0.16)), goldMat);
    doorFrame.position.set(0, 1.52, 1.2);
    const doorLeaves = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 2.0, 0.18)), redLacquerMat);
    doorLeaves.position.set(0, 1.48, 1.21);
    hg.add(plinth, step, body, wainscot, doorFrame, doorLeaves);

    for (const dx of [-0.2, 0.2]) {
      const knocker = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.08, 0.02, 6, 12)), goldMat);
      knocker.position.set(dx, 1.44, 1.32);
      hg.add(knocker);
    }
    for (const cx of [-1.0, 1.0]) {
      const couplet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 1.75, 0.05)), redLacquerMat);
      couplet.position.set(cx, 1.56, 1.24);
      hg.add(couplet);
    }

    // Horizontal golden plaque above door
    const pFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.5, 0.7, 0.12)), goldMat);
    pFrame.position.set(0, 2.86, 1.24);
    const pFace = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.3, 0.56)),
      trackMat(new THREE.MeshBasicMaterial({ map: plaqueTex }))
    );
    pFace.position.set(0, 2.86, 1.31);
    hg.add(pFrame, pFace);

    // Glowing heritage windows with jade-teal louvered shutters
    for (const wx of [-1.72, 1.72]) {
      const wFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 1.2, 0.12)), darkWoodMat);
      wFrame.position.set(wx, 1.86, 1.22);
      const wGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.98, 0.14)), windowGlowMat);
      wGlass.position.set(wx, 1.86, 1.22);
      const shut = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 1.1, 0.07)), jadeRoofMat);
      shut.position.set(wx - 0.62, 1.86, 1.26);
      const shutR = shut.clone();
      shutR.position.x = wx + 0.62;
      hg.add(wFrame, wGlass, shut, shutR);
    }

    // Porch red lacquered columns
    for (const px of [-2.45, -1.2, 1.2, 2.45]) {
      const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 2.95, 8)), redLacquerMat);
      col.position.set(px, 1.9, 1.82);
      col.castShadow = true;
      hg.add(col);
    }

    // Curved glazed jade-teal tiled roof with golden ridge beam & upturned horns
    const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(4.45, 1.68, 4)), jadeRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.18, 1, 0.85);
    roof.position.y = 4.22;
    roof.castShadow = true;
    const roofBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.85, 0.15, 4.15)), goldMat);
    roofBand.position.y = 3.42;
    const ridge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 3.2, 8)), goldMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.position.y = 4.96;
    hg.add(roof, roofBand, ridge);
    for (const hx of [-1.72, 1.72]) {
      const horn = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.1, 0.58, 6)), goldMat);
      horn.position.set(hx, 5.14, 0);
      horn.rotation.z = hx < 0 ? 0.52 : -0.52;
      hg.add(horn);
    }

    buildLantern(-2.15, 3.36, 1.92, 0.88, hg, x * 0.1 + 0.3);
    buildLantern(0, 3.36, 1.92, 0.88, hg, x * 0.1 + 1.1, true);
    buildLantern(2.15, 3.36, 1.92, 0.88, hg, x * 0.1 + 1.9);
    buildKumquatPot(-1.65, 0.44, 1.72, hg);
    buildKumquatPot(1.65, 0.44, 1.72, hg);

    group.add(hg);
    registerAnchor(
      id,
      "ផ្ទះចិនកាត់ខ្មែរ",
      "គយគន់ផ្ទះចិនកាត់ខ្មែរតុបតែងគោមក្រហម & ក្រូចហេងៗ",
      "rock",
      x,
      z,
      2.3,
      (t) => boost(id, t + 2.8)
    );
  };

  buildSinoKhmerHouse(-9.5, -5.6, 0.55, ochreWallMat, leftPlaqueTex, "lnt_house_left");
  buildSinoKhmerHouse(9.6, -5.6, -0.55, creamWallMat, rightPlaqueTex, "lnt_house_right");

  // 5. Ceremonial Naga Ordination Dais (រោងបំបួសនាគ & ឆត្ររួត) at (3.95, 0, -2.1)
  const nagaGroup = new THREE.Group();
  nagaGroup.position.set(3.95, 0, -2.1);
  nagaGroup.rotation.y = -0.52;

  const nagaDais = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.24, 1.38, 0.22, 28)),
    whiteStoneMat
  );
  nagaDais.position.y = 0.11;
  nagaDais.receiveShadow = true;
  const nagaTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.26, 0.055, 8, 32)), goldMat);
  nagaTrim.rotation.x = Math.PI / 2;
  nagaTrim.position.y = 0.22;
  nagaGroup.add(nagaDais, nagaTrim);

  // Stylized multi-part animated emerald-and-gold Naga sculpture
  const nagaRig = new THREE.Group();
  nagaRig.position.set(0, 0.22, 0);
  const nagaCoil1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.16, 10, 22)), nagaScaleMat);
  nagaCoil1.rotation.x = Math.PI / 2;
  nagaCoil1.position.y = 0.16;
  const nagaNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 0.96, 10)), nagaScaleMat);
  nagaNeck.position.set(0, 0.68, 0.12);
  nagaNeck.rotation.x = -0.18;
  const nagaHood = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.54, 16)), goldMat);
  nagaHood.position.set(0, 1.24, 0.18);
  const nagaHoodInner = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.42, 14)), redLacquerMat);
  nagaHoodInner.position.set(0, 1.24, 0.2);
  const nagaCrest = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.44, 6)), goldMat);
  nagaCrest.position.set(0, 1.88, 0.18);
  nagaRig.add(nagaCoil1, nagaNeck, nagaHood, nagaHoodInner, nagaCrest);
  // 5-headed Naga ray tips around hood
  for (let i = -2; i <= 2; i += 1) {
    const a = i * 0.42;
    const tip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.34, 6)), goldMat);
    tip.position.set(Math.sin(a) * 0.56, 1.24 + Math.cos(a) * 0.52, 0.18);
    tip.rotation.z = -a;
    nagaRig.add(tip);
  }
  nagaGroup.add(nagaRig);

  // Sacred golden tiered ceremonial umbrella (ឆត្ររួត) beside the Naga dais
  const umbrellaPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 2.35, 8)), goldMat);
  umbrellaPole.position.set(-0.78, 1.25, -0.35);
  nagaGroup.add(umbrellaPole);
  for (let t = 0; t < 3; t += 1) {
    const disc = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.52 - t * 0.12, 0.24, 12)),
      t % 2 === 0 ? whiteClothMat : goldMat
    );
    disc.position.set(-0.78, 2.02 + t * 0.28, -0.35);
    nagaGroup.add(disc);
  }

  buildBaysei(0.75, 0.22, 0.45, 0.72, nagaGroup);
  group.add(nagaGroup);

  registerAnchor(
    "lnt_naga_altar",
    "រោងបំបួសនាគ & ឆត្ររួត",
    "ទស្សនារោងបំបួសនាគ ឆត្ររួត & បាយសីមង្គល",
    "wildlife",
    3.95,
    -2.1,
    1.35,
    (t) => boost("lnt_naga_altar", t + 3.4)
  );

  // 6. Ornate Khmer Ceremony Signboard at (-4.35, 0, -1.75)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-4.35, 0, -1.75);
  boardGroup.rotation.y = 0.42;

  for (const px of [-1.06, 1.06]) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.75, 10)), redLacquerMat);
    post.position.set(px, 1.38, 0);
    post.castShadow = true;
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.32, 8)), goldMat);
    cap.position.set(px, 2.86, 0);
    boardGroup.add(post, cap);
  }
  const boardFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 1.72, 0.14)), goldMat);
  boardFrame.position.set(0, 1.78, 0);
  const boardFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.4, 1.54)),
    trackMat(new THREE.MeshBasicMaterial({ map: boardTex }))
  );
  boardFace.position.set(0, 1.78, 0.08);
  const boardRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.9, 0.56, 4)), jadeRoofMat);
  boardRoof.rotation.y = Math.PI / 4;
  boardRoof.scale.set(1.22, 1, 0.48);
  boardRoof.position.set(0, 2.94, 0);
  boardGroup.add(boardFrame, boardFace, boardRoof);
  group.add(boardGroup);

  registerAnchor(
    "lnt_board",
    "ក្ដារបុណ្យឡើងអ្នកតា / បំបួសនាគ",
    "អានអត្ថន័យបុណ្យឡើងអ្នកតា និងបុណ្យបំបួសនាគ",
    "rock",
    -4.35,
    -1.75,
    1.15,
    (t) => boost("lnt_board", t + 2.8)
  );

  // 7. COLOSSAL ANCIENT SACRED SHADE TREES (ដើមឈើធំៗ — 6 giant trees + 2 blooming plumeria trees!)
  const giantCanopies: Array<{ grp: THREE.Group; phase: number }> = [];
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.48, 0.92, 5.25, 12));
  const rootGeo = trackGeo(new THREE.BoxGeometry(0.34, 1.24, 1.15));
  const canopyPuffGeo = trackGeo(new THREE.DodecahedronGeometry(1.0, 1));
  const sashGeo = trackGeo(new THREE.TorusGeometry(0.68, 0.11, 8, 20));

  const buildGiantSacredTree = (
    x: number,
    z: number,
    scale = 1,
    phase = 0,
    withSash = false
  ): void => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.scale.setScalar(scale);

    const trunk = new THREE.Mesh(trunkGeo, barkMat);
    trunk.position.y = 2.62;
    trunk.castShadow = true;
    tg.add(trunk);

    for (let r = 0; r < 5; r += 1) {
      const a = (r / 5) * Math.PI * 2;
      const root = new THREE.Mesh(rootGeo, barkMat);
      root.position.set(Math.cos(a) * 0.72, 0.44, Math.sin(a) * 0.72);
      root.rotation.y = -a + Math.PI * 0.5;
      root.rotation.x = -0.35;
      tg.add(root);
    }

    if (withSash) {
      const sash = new THREE.Mesh(sashGeo, saffronMat);
      sash.rotation.x = Math.PI / 2;
      sash.position.y = 1.65;
      const sashRed = new THREE.Mesh(sashGeo, redLacquerMat);
      sashRed.rotation.x = Math.PI / 2;
      sashRed.position.y = 1.44;
      sashRed.scale.setScalar(1.04);
      tg.add(sash, sashRed);
    }

    const canopyGrp = new THREE.Group();
    canopyGrp.position.y = 5.45;
    const puffs: ReadonlyArray<[number, number, number, number, THREE.Material]> = [
      [0, 1.05, 0, 2.75, leafDarkMat],
      [-2.1, 0.45, 0.85, 2.05, leafMidMat],
      [2.1, 0.55, 0.75, 2.08, leafMidMat],
      [-1.5, 0.65, -1.55, 1.95, leafDarkMat],
      [1.55, 0.7, -1.5, 1.92, leafDarkMat],
      [0, 2.4, 0.2, 1.95, leafSunMat],
    ];
    for (let p = 0; p < puffs.length; p += 1) {
      const [ox, oy, oz, rad, mat] = puffs[p];
      const m = new THREE.Mesh(canopyPuffGeo, mat);
      m.position.set(ox, oy, oz);
      m.scale.set(rad * 1.12, rad * 0.78, rad * 1.05);
      m.castShadow = true;
      canopyGrp.add(m);
    }

    buildLantern(-2.0, 0.08, 1.22, 0.9, canopyGrp, phase + 0.4, false);
    buildLantern(2.0, 0.14, 1.18, 0.9, canopyGrp, phase + 1.6, true);
    buildLantern(0, -0.25, 2.15, 0.94, canopyGrp, phase + 2.8, false);

    tg.add(canopyGrp);
    giantCanopies.push({ grp: canopyGrp, phase });
    group.add(tg);
  };

  buildGiantSacredTree(-11.4, -1.2, 1.15, 0.2, true);
  buildGiantSacredTree(11.5, -1.0, 1.15, 1.4, true);
  buildGiantSacredTree(-10.8, 4.5, 1.05, 2.4, false);
  buildGiantSacredTree(11.0, 4.7, 1.05, 3.2, false);
  buildGiantSacredTree(-6.7, -12.6, 1.22, 4.1, false);
  buildGiantSacredTree(6.8, -12.5, 1.2, 5.2, false);

  // Two fragrant blooming temple trees framing the courtyard
  const buildBlossomTree = (x: number, z: number, mat: THREE.Material, phase: number): void => {
    const bg = new THREE.Group();
    bg.position.set(x, 0, z);
    const tr = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 2.5, 8)), barkMat);
    tr.position.y = 1.25;
    tr.castShadow = true;
    bg.add(tr);
    const puffs: ReadonlyArray<[number, number, number, number]> = [
      [0, 2.8, 0, 1.12],
      [-0.8, 2.5, 0.32, 0.8],
      [0.8, 2.58, -0.24, 0.84],
      [0.14, 3.4, 0.1, 0.72],
    ];
    for (let i = 0; i < puffs.length; i += 1) {
      const [ox, oy, oz, r] = puffs[i];
      const m = new THREE.Mesh(canopyPuffGeo, mat);
      m.position.set(ox, oy, oz);
      m.scale.setScalar(r);
      bg.add(m);
    }
    buildLantern(0.68, 2.28, 0.56, 0.65, bg, phase, true);
    group.add(bg);
  };
  buildBlossomTree(-5.25, -4.35, blossomCreamMat, 0.6);
  buildBlossomTree(5.25, -4.35, blossomPinkMat, 1.8);

  registerAnchor(
    "lnt_tree_l",
    "ដើមឈើធំបរមបុរាណ",
    "ជ្រកម្លប់ក្រោមដើមឈើធំចងក្រណាត់សាភីន & គោម",
    "tree",
    -11.4,
    -1.2,
    1.8,
    (t) => boost("lnt_tree_l", t + 2.8)
  );
  registerAnchor(
    "lnt_tree_r",
    "ដើមឈើធំបរមបុរាណ",
    "ជ្រកម្លប់ក្រោមដើមឈើធំចងក្រណាត់សាភីន & គោម",
    "tree",
    11.5,
    -1.0,
    1.8,
    (t) => boost("lnt_tree_r", t + 2.8)
  );

  // 8. Lotus Pond at (4.55, 0, 1.85) — matching terrain resolver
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
        emissiveIntensity: 0.24,
      })
    )
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.y = 0.07;
  pondGroup.add(pondRim, pondWater);

  const lotuses: Array<{ mesh: THREE.Group; phase: number; r: number }> = [];
  const padGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 14));
  const bloomGeo = trackGeo(new THREE.ConeGeometry(0.12, 0.14, 7));
  const bloomMatPink = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf9a8d4, emissive: 0xbe185d, emissiveIntensity: 0.24 })
  );
  const bloomMatGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.24 })
  );
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const r = 0.42 + (i % 2) * 0.44;
    const lg = new THREE.Group();
    const pad = new THREE.Mesh(padGeo, leafMidMat);
    const bloom = new THREE.Mesh(bloomGeo, i % 2 === 0 ? bloomMatPink : bloomMatGold);
    bloom.rotation.x = Math.PI;
    bloom.position.y = 0.08;
    lg.add(pad, bloom);
    lg.position.set(Math.cos(a) * r, 0.085, Math.sin(a) * r);
    pondGroup.add(lg);
    lotuses.push({ mesh: lg, phase: a, r });
  }
  group.add(pondGroup);

  registerAnchor(
    "lnt_lotus_pond",
    "ស្រះឈូកមង្គល",
    "គយគន់ផ្កាឈូកក្នុងបុណ្យឡើងអ្នកតា",
    "water",
    4.55,
    1.85,
    1.35,
    (t) => boost("lnt_lotus_pond", t + 3.0)
  );

  // 9. LARGE LIVELY ANIMATED CROWD (72+ static-spot gesturing community villagers + 6 strolling villagers!)
  const actors: CommunityActor[] = [];
  const shirtPalette = [
    0xfff7ed, 0xdc2626, 0xfacc15, 0x0f766e, 0xf59e0b,
    0xec4899, 0xb91c1c, 0x2563eb, 0xfef3c7, 0xea580c,
  ];
  const sampotPalette = [0x1e293b, 0x7f1d1d, 0x065f46, 0x1e3a8a, 0x701a75, 0x92400e];
  const shirtMats = shirtPalette.map((c) => trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.56 })));
  const sampotMats = sampotPalette.map((c) => trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })));
  const hairDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 }));

  const gTorsoGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.135, 0.44, 7));
  const gSkirtGeo = trackGeo(new THREE.CylinderGeometry(0.15, 0.19, 0.56, 7));
  const gHeadGeo = trackGeo(new THREE.SphereGeometry(0.138, 8, 8));
  const gHairGeo = trackGeo(new THREE.SphereGeometry(0.142, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58));
  const gArmGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.034, 0.36, 6));
  const gLegGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.042, 0.5, 6));
  const gTrayGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.14, 0.05, 10));
  const gLotusMiniGeo = trackGeo(new THREE.SphereGeometry(0.065, 7, 7));
  const gFanGeo = trackGeo(new THREE.CircleGeometry(0.14, 8, 0, Math.PI));

  const gestures: ReadonlyArray<CommunityActor["gesture"]> = [
    "sampeah",
    "dance",
    "cheer",
    "clap",
    "wave",
    "offering",
  ];

  const spawnActor = (
    x: number,
    y: number,
    z: number,
    yaw: number,
    idx: number,
    onPorch = false,
    scale = 1
  ): void => {
    const gg = new THREE.Group();
    gg.position.set(x, y, z);
    gg.rotation.y = yaw;
    gg.scale.setScalar(scale);

    const bodyPivot = new THREE.Group();
    gg.add(bodyPivot);

    const topMat = shirtMats[(idx * 3) % shirtMats.length];
    const botMat = sampotMats[idx % sampotMats.length];

    const skirt = new THREE.Mesh(gSkirtGeo, botMat);
    skirt.position.y = 0.28;
    const torso = new THREE.Mesh(gTorsoGeo, topMat);
    torso.position.y = 0.72;
    torso.castShadow = idx % 3 === 0;

    const head = new THREE.Group();
    head.position.set(0, 1.08, 0);
    const headMesh = new THREE.Mesh(gHeadGeo, idx % 2 === 0 ? skinMat : skinWarmMat);
    const hair = new THREE.Mesh(gHairGeo, hairDarkMat);
    hair.position.y = 0.02;
    head.add(headMesh, hair);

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

    const gesture = onPorch && idx % 2 === 0 ? "sampeah" : gestures[idx % gestures.length];
    if (gesture === "offering") {
      const tray = new THREE.Mesh(gTrayGeo, goldMat);
      tray.position.set(-0.12, -0.3, 0.2);
      const lotus = new THREE.Mesh(gLotusMiniGeo, bloomMatPink);
      lotus.position.set(-0.12, -0.24, 0.2);
      armR.add(tray, lotus);
    } else if (gesture === "cheer" && idx % 2 === 1) {
      const fan = new THREE.Mesh(gFanGeo, idx % 3 === 0 ? lanternRedMat : lanternGoldMat);
      fan.position.set(0, -0.32, 0.12);
      armR.add(fan);
    }

    bodyPivot.add(skirt, torso, head, armL, armR);
    group.add(gg);
    actors.push({
      group: gg,
      bodyPivot,
      armL,
      armR,
      head,
      baseX: x,
      baseY: y,
      baseZ: z,
      baseYaw: yaw,
      phase: idx * 0.58,
      gesture,
      onPorch,
    });
  };

  let aIdx = 0;
  // Left crowd gathered between left Sino-Khmer villa, giant sacred tree & signboard
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 9; i += 1) {
      const z = -3.8 + i * 0.92 + (row % 2) * 0.22;
      const x = -5.8 - row * 0.86 - Math.sin(i * 1.3) * 0.14;
      if (Math.hypot(x - -4.35, z - -1.75) < 1.3) continue;
      const yaw = Math.PI * 0.5 + Math.atan2(-2.1 - z, -x) * 0.38;
      spawnActor(x, 0, z, yaw, aIdx, false, i % 5 === 0 ? 0.72 : 0.94 + (aIdx % 3) * 0.04);
      aIdx += 1;
    }
  }

  // Right crowd gathered near the Naga Ordination Dais & right Sino-Khmer house
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 9; i += 1) {
      const z = -3.8 + i * 0.94 + (row % 2) * 0.22;
      const x = 6.05 + row * 0.86 + Math.cos(i * 1.2) * 0.14;
      if (Math.hypot(x - 4.55, z - 1.85) < 1.85) continue;
      if (Math.hypot(x - 3.95, z - -2.1) < 1.55) continue;
      const yaw = -Math.PI * 0.5 - Math.atan2(-2.1 - z, x) * 0.36;
      spawnActor(x, 0, z, yaw, aIdx, false, i % 6 === 1 ? 0.74 : 0.95 + (aIdx % 3) * 0.04);
      aIdx += 1;
    }
  }

  // Rear crowd framing both sides of the Neak Ta Shrine
  for (let i = 0; i < 16; i += 1) {
    const leftSide = i < 8;
    const li = leftSide ? i : i - 8;
    const x = leftSide ? -5.6 - li * 0.58 : 5.6 + li * 0.58;
    const z = -6.75 - (li % 2) * 0.68;
    if (Math.hypot(x - -9.5, z - -5.6) < 2.2) continue;
    if (Math.hypot(x - 9.6, z - -5.6) < 2.2) continue;
    spawnActor(x, 0, z, leftSide ? 0.45 : -0.45, aIdx, false, 0.96);
    aIdx += 1;
  }

  // Elders & devotees kneeling/praying on the Neak Ta Shrine porch
  [-3.25, -2.15, -1.35, 1.35, 2.15, 3.25].forEach((px, pi) => {
    spawnActor(px, 0.54, -7.85 + (pi % 2) * 0.18, 0, aIdx, true, 0.96);
    aIdx += 1;
  });

  // 6 lively strolling villagers gracefully circling the outer courtyard perimeter
  const strollers: StrollingVillager[] = [];
  const spawnStroller = (
    cx: number,
    cz: number,
    rx: number,
    rz: number,
    speed: number,
    phase: number,
    idx: number
  ): void => {
    const gg = new THREE.Group();
    const topMat = shirtMats[(idx * 2 + 1) % shirtMats.length];
    const botMat = sampotMats[(idx * 3) % sampotMats.length];

    const legL = new THREE.Mesh(gLegGeo, botMat);
    legL.position.set(-0.08, 0.25, 0);
    const legR = new THREE.Mesh(gLegGeo, botMat);
    legR.position.set(0.08, 0.25, 0);
    const torso = new THREE.Mesh(gTorsoGeo, topMat);
    torso.position.y = 0.72;
    torso.castShadow = true;

    const head = new THREE.Group();
    head.position.set(0, 1.08, 0);
    const hm = new THREE.Mesh(gHeadGeo, idx % 2 === 0 ? skinMat : skinWarmMat);
    const hr = new THREE.Mesh(gHairGeo, hairDarkMat);
    hr.position.y = 0.02;
    head.add(hm, hr);

    const armL = new THREE.Group();
    armL.position.set(-0.19, 0.89, 0);
    const alM = new THREE.Mesh(gArmGeo, topMat);
    alM.position.y = -0.17;
    armL.add(alM);

    const armR = new THREE.Group();
    armR.position.set(0.19, 0.89, 0);
    const arM = new THREE.Mesh(gArmGeo, topMat);
    arM.position.y = -0.17;
    armR.add(arM);

    gg.add(legL, legR, torso, head, armL, armR);
    group.add(gg);
    strollers.push({ group: gg, armL, armR, legL, legR, head, centerX: cx, centerZ: cz, radiusX: rx, radiusZ: rz, speed, phase });
  };

  spawnStroller(-2.1, -4.5, 1.1, 0.75, 0.42, 0.0, 1);
  spawnStroller(2.1, -4.5, 1.1, 0.75, -0.38, 1.8, 2);
  spawnStroller(-4.2, 2.35, 0.95, 0.7, 0.36, 0.7, 3);
  spawnStroller(0, 3.65, 2.1, 0.45, 0.32, 2.4, 4);
  spawnStroller(-5.0, -5.8, 0.7, 0.5, -0.35, 3.5, 5);
  spawnStroller(5.0, -5.8, 0.7, 0.5, 0.35, 4.9, 6);

  registerAnchor(
    "lnt_crowd",
    "មហាជនរាំ & បួងសួងយ៉ាងរស់រវើក",
    "អ្នកភូមិជាច្រើនសំពះ រាំវង់ ទះដៃ លើកបាយសី & ដើរលេងជុំវិញទីលាន",
    "wildlife",
    -6.8,
    0.2,
    2.2,
    (t) => boost("lnt_crowd", t + 3.8)
  );

  // 10. Fluttering petals, butterflies & circling white doves
  const petals: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number; speed: number }> = [];
  const petalCols = [0xfacc15, 0xf9a8d4, 0xef4444, 0xfffbeb];
  const petalGeo = trackGeo(new THREE.PlaneGeometry(0.115, 0.08));
  for (let i = 0; i < 24; i += 1) {
    const p = new THREE.Mesh(
      petalGeo,
      trackMat(
        new THREE.MeshBasicMaterial({
          color: petalCols[i % petalCols.length],
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
        })
      )
    );
    const bx = ((i * 3.1) % 14) - 7;
    const bz = ((i * 2.3) % 10) - 6.5;
    p.position.set(bx, 1.2 + (i % 6) * 0.65, bz);
    group.add(p);
    petals.push({ mesh: p, baseX: bx, baseZ: bz, phase: i * 0.9, speed: 0.44 + (i % 4) * 0.13 });
  }

  const doves: Array<{ grp: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; radius: number; y: number; speed: number; phase: number }> = [];
  const doveBodyGeo = trackGeo(new THREE.ConeGeometry(0.08, 0.34, 6));
  doveBodyGeo.rotateX(Math.PI / 2);
  const doveWingGeo = trackGeo(new THREE.PlaneGeometry(0.32, 0.14));
  const doveMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfffbeb, side: THREE.DoubleSide }));
  for (let i = 0; i < 6; i += 1) {
    const dg = new THREE.Group();
    const body = new THREE.Mesh(doveBodyGeo, doveMat);
    const wingL = new THREE.Mesh(doveWingGeo, doveMat);
    wingL.position.set(-0.18, 0, 0);
    const wingR = new THREE.Mesh(doveWingGeo, doveMat);
    wingR.position.set(0.18, 0, 0);
    dg.add(body, wingL, wingR);
    group.add(dg);
    doves.push({
      grp: dg,
      wingL,
      wingR,
      radius: 5.5 + (i % 3) * 2.1,
      y: 7.4 + (i % 2) * 1.1,
      speed: 0.42 + (i % 3) * 0.08,
      phase: (i / 6) * Math.PI * 2,
    });
  }

  const update = (timeSec: number): void => {
    const crowdBoost = isBoosted("lnt_crowd", timeSec) ? 1.85 : 1.0;
    const shrineBoost = isBoosted("lnt_shrine", timeSec) ? 1.65 : 1.0;
    const nagaBoost = isBoosted("lnt_naga_altar", timeSec) ? 1.85 : 1.0;

    // Gentle drifting clouds
    for (let i = 0; i < clouds.length; i += 1) {
      const cl = clouds[i];
      cl.grp.position.x = cl.baseX + Math.sin(timeSec * cl.speed * 0.35 + cl.phase) * 2.4;
    }

    // Swaying giant sacred shade trees
    for (let i = 0; i < giantCanopies.length; i += 1) {
      const gc = giantCanopies[i];
      gc.grp.rotation.z = Math.sin(timeSec * 0.88 + gc.phase) * 0.026;
      gc.grp.rotation.x = Math.cos(timeSec * 0.7 + gc.phase) * 0.015;
    }

    // Swaying red & gold silk lanterns
    for (let i = 0; i < lanterns.length; i += 1) {
      lanterns[i].grp.rotation.z = Math.sin(timeSec * 1.85 + lanterns[i].phase) * 0.095;
    }

    // Shrine warm glow, flickering candles & rising incense smoke
    shrineLight.intensity = (2.1 + Math.sin(timeSec * 2.6) * 0.28) * shrineBoost;
    for (let i = 0; i < candleFlames.length; i += 1) {
      const s = 0.88 + Math.sin(timeSec * 9.5 + i * 2.1) * 0.16;
      candleFlames[i].scale.set(s, 1.0 + Math.cos(timeSec * 11 + i) * 0.2, s);
    }
    for (let i = 0; i < incensePuffs.length; i += 1) {
      const sm = incensePuffs[i];
      const u = (timeSec * 0.24 + sm.phase) % 1;
      sm.mesh.position.set(
        Math.sin(timeSec * 1.5 + i) * 0.14 * u,
        1.52 + u * 2.0,
        1.25 + Math.cos(timeSec * 1.3 + i) * 0.08 * u
      );
      sm.mesh.scale.setScalar(0.7 + u * 1.85);
      (sm.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.36;
    }

    // Gentle rippling flags
    for (let i = 0; i < flags.length; i += 1) {
      flags[i].mesh.rotation.y = Math.sin(timeSec * 2.6 + flags[i].phase) * 0.24;
    }

    // Naga sacred hood undulating gently
    nagaRig.position.y = 0.22 + Math.sin(timeSec * 2.4 * nagaBoost) * 0.06;
    nagaRig.rotation.y = Math.sin(timeSec * 1.2 * nagaBoost) * 0.14;

    // 70+ expressive animated villagers with 6 distinct lively gestures!
    for (let i = 0; i < actors.length; i += 1) {
      const a = actors[i];
      const t = timeSec * (a.onPorch ? 1.25 : 2.35 * crowdBoost) + a.phase;
      if (a.gesture === "sampeah") {
        a.armL.rotation.x = -1.32;
        a.armR.rotation.x = -1.32;
        a.armL.rotation.z = -0.36;
        a.armR.rotation.z = 0.36;
        a.bodyPivot.rotation.x = 0.08 + Math.sin(t * 0.95) * 0.07;
        a.head.rotation.x = 0.12 + Math.sin(t * 0.95) * 0.08;
      } else if (a.gesture === "dance") {
        a.bodyPivot.rotation.z = Math.sin(t * 1.65) * 0.07;
        a.group.position.y = a.baseY + Math.abs(Math.sin(t * 1.65)) * 0.045;
        a.armL.rotation.x = -1.45 + Math.sin(t * 1.65) * 0.38;
        a.armR.rotation.x = -1.45 - Math.sin(t * 1.65) * 0.38;
        a.armL.rotation.z = -0.42 + Math.cos(t * 1.65) * 0.22;
        a.armR.rotation.z = 0.42 + Math.cos(t * 1.65) * 0.22;
        a.head.rotation.y = Math.sin(t * 1.1) * 0.22;
      } else if (a.gesture === "cheer") {
        a.armR.rotation.x = -2.1 + Math.sin(t * 2.3) * 0.38;
        a.armL.rotation.x = -0.45 + Math.cos(t * 1.8) * 0.22;
        a.group.position.y = a.baseY + Math.max(0, Math.sin(t * 2.4)) * 0.06;
        a.head.rotation.y = Math.sin(t * 1.2) * 0.18;
      } else if (a.gesture === "clap") {
        a.armL.rotation.x = -1.12;
        a.armR.rotation.x = -1.12;
        a.armL.rotation.z = -0.24 + Math.sin(t * 3.8) * 0.18;
        a.armR.rotation.z = 0.24 - Math.sin(t * 3.8) * 0.18;
        a.bodyPivot.rotation.x = Math.sin(t * 1.9) * 0.04;
      } else if (a.gesture === "wave") {
        a.armR.rotation.x = -2.15;
        a.armR.rotation.z = 0.35 + Math.sin(t * 3.1) * 0.34;
        a.armL.rotation.x = -0.22;
        a.head.rotation.y = Math.sin(t * 1.0) * 0.26;
      } else {
        // Offering pose holding golden Baysei lotus tray forward
        a.armL.rotation.x = -1.1 + Math.sin(t * 1.2) * 0.08;
        a.armR.rotation.x = -1.1 + Math.sin(t * 1.2) * 0.08;
        a.armL.rotation.z = -0.18;
        a.armR.rotation.z = 0.18;
        a.bodyPivot.rotation.x = 0.06 + Math.sin(t * 1.1) * 0.05;
      }
    }

    // 6 smoothly strolling villagers around the perimeter
    for (let i = 0; i < strollers.length; i += 1) {
      const s = strollers[i];
      const ang = timeSec * s.speed * crowdBoost + s.phase;
      const nx = s.centerX + Math.cos(ang) * s.radiusX;
      const nz = s.centerZ + Math.sin(ang) * s.radiusZ;
      const dx = -Math.sin(ang) * s.radiusX * s.speed;
      const dz = Math.cos(ang) * s.radiusZ * s.speed;
      s.group.position.set(nx, Math.abs(Math.sin(timeSec * 5.2 + s.phase)) * 0.035, nz);
      s.group.rotation.y = Math.atan2(dx, dz);
      const stride = Math.sin(timeSec * 5.2 + s.phase);
      s.legL.rotation.x = stride * 0.34;
      s.legR.rotation.x = -stride * 0.34;
      s.armL.rotation.x = -stride * 0.3;
      s.armR.rotation.x = stride * 0.3;
      s.head.rotation.y = Math.sin(timeSec * 1.4 + s.phase) * 0.18;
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

    // Falling golden-crimson blossom petals
    for (let i = 0; i < petals.length; i += 1) {
      const pt = petals[i];
      const fall = (timeSec * pt.speed + pt.phase) % 5.8;
      pt.mesh.position.set(
        pt.baseX + Math.sin(timeSec * 1.1 + pt.phase) * 0.65,
        6.2 - fall,
        pt.baseZ + Math.cos(timeSec * 0.9 + pt.phase) * 0.45
      );
      pt.mesh.rotation.set(timeSec * 1.5 + pt.phase, timeSec * 1.1, timeSec * 0.7);
    }

    // Circling white doves overhead
    for (let i = 0; i < doves.length; i += 1) {
      const d = doves[i];
      const a = timeSec * d.speed + d.phase;
      d.grp.position.set(
        Math.cos(a) * d.radius,
        d.y + Math.sin(timeSec * 2.0 + d.phase) * 0.35,
        -4.0 + Math.sin(a) * d.radius * 0.68
      );
      d.grp.rotation.y = -a;
      const flap = Math.sin(timeSec * 9.5 + d.phase) * 0.55;
      d.wingL.rotation.z = flap;
      d.wingR.rotation.z = -flap;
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
