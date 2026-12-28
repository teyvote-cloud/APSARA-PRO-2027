import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerSenDontaHousewarmingController {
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

interface VillageGuest {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  head: THREE.Group;
  baseY: number;
  phase: number;
  gesture: "sampeah" | "dance" | "cheer" | "clap" | "wave" | "offering";
  onPorch: boolean;
}

interface StrollingGuest {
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

function createCelebrationPlazaTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#78350f";
    ctx.fillRect(0, 0, 512, 512);

    // Warm cream & terracotta Khmer village courtyard paving
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#fef3c7" : "#ecc892";
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }

    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 242, col: "#9a3412" },
      { r: 226, col: "#facc15" },
      { r: 208, col: "#fffbeb" },
      { r: 162, col: "#b45309" },
      { r: 148, col: "#fde047" },
      { r: 132, col: "#fef3c7" },
      { r: 80, col: "#dc2626" },
      { r: 64, col: "#facc15" },
      { r: 50, col: "#fff7ed" },
    ];
    for (let i = 0; i < rings.length; i += 1) {
      const { r, col } = rings[i];
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }

    // 16 golden Romduol blessing petals
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 16; i += 1) {
      ctx.save();
      ctx.rotate((i / 16) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -80);
      ctx.quadraticCurveTo(16, -106, 0, -130);
      ctx.quadraticCurveTo(-16, -106, 0, -80);
      ctx.fillStyle = i % 2 === 0 ? "rgba(217, 119, 6, 0.8)" : "rgba(250, 204, 21, 0.88)";
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = "#b91c1c";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createVillageGrassTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4d7835";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1900; i += 1) {
      const x = (i * 211) % 512;
      const y = (i * 337) % 512;
      ctx.fillStyle = i % 3 === 0 ? "#609142" : i % 3 === 1 ? "#3e622b" : "#789e46";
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

function createTeakPlankTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#7c4a24";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? "#8a5329" : "#6b3e1d";
      ctx.fillRect(0, y + 2, 256, 28);
      ctx.fillStyle = "#45240e";
      ctx.fillRect(0, y, 256, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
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
    grad.addColorStop(0, "#92400e");
    grad.addColorStop(0.55, "#78350f");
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
    ctx.font = "bold 38px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("បុណ្យសែនដូនតា / បុណ្យឡើងផ្ទះ", 384, 102);
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 32px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("បុណ្យកាត់សក់បង្កក់សិរី", 384, 156);

    ctx.strokeStyle = "rgba(250,204,21,0.58)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(92, 192);
    ctx.lineTo(676, 192);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fffbeb";
    ctx.font = "bold 25px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("• ផ្ទះខ្មែរជាច្រើនខ្នង រៀបចំរានសែន & បាយសី", 88, 256);
    ctx.fillText("• រោងកាត់សក់បង្កក់សិរី ផ្តិលទឹកមន្ត & ឆត្ររួត", 88, 318);
    ctx.fillText("• ញាតិមិត្តជួបជុំក្រោមដើមឈើធំៗ ប្រកបដោយសិរី", 88, 380);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fcd34d";
    ctx.font = "bold 26px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("សុខចម្រើន · ត្រជាក់ត្រជុំ · សិរីសួស្ដី", 384, 446);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildKhmerSenDontaHousewarmingStage(
  group: THREE.Group,
  _helpers: KhmerMarketStageHelpers
): KhmerSenDontaHousewarmingController {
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

  const plazaTex = trackTex(createCelebrationPlazaTex());
  const groundTex = trackTex(createVillageGrassTex());
  const teakTex = trackTex(createTeakPlankTex());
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
  const silverMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.2,
      metalness: 0.86,
    })
  );
  const redLacquerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.4,
      metalness: 0.14,
      emissive: 0x450a0a,
      emissiveIntensity: 0.12,
    })
  );
  const saffronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.56,
      emissive: 0x92400e,
      emissiveIntensity: 0.12,
    })
  );
  const teakWallMat = trackMat(new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.78 }));
  const darkTeakMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.84 }));
  const roofTerracottaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.56 }));
  const roofCrimsonMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.58 }));
  const whiteStoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfdf8ee, roughness: 0.68 }));
  const barkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4e342e, roughness: 0.92 }));
  const lanternGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.62,
      roughness: 0.36,
    })
  );
  const lanternRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.64,
      roughness: 0.38,
    })
  );
  const windowGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.62,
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
  const whiteClothMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.68 }));
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdcb086, roughness: 0.6 }));
  const skinWarmMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc68e60, roughness: 0.62 }));

  // 1. Sunlit emerald village ground, rolling hills, golden sun & drifting clouds
  const ground = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(46, 64)),
    trackMat(new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.92 }))
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const hillMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6331, roughness: 0.94 }));
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    const dist = 29.5 + (i % 3) * 3.5;
    const hill = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(6.6 + (i % 4) * 1.4, 14, 10)),
      hillMat
    );
    hill.scale.set(1.6, 0.36 + (i % 3) * 0.12, 1.1);
    hill.position.set(Math.cos(a) * dist, -0.35, Math.sin(a) * dist - 3.6);
    group.add(hill);
  }

  // Morning golden blessing sun & soft halo
  const sunDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(2.65, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfffbeb }))
  );
  sunDisc.position.set(10.2, 14.0, -28);
  group.add(sunDisc);

  const sunHalo = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(5.1, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.34 }))
  );
  sunHalo.position.set(10.2, 14.0, -28.2);
  group.add(sunHalo);

  // Soft drifting morning clouds
  const clouds: Array<{ grp: THREE.Group; baseX: number; speed: number; phase: number }> = [];
  const cloudMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 })
  );
  const cloudGeo = trackGeo(new THREE.SphereGeometry(1.0, 10, 8));
  for (let i = 0; i < 5; i += 1) {
    const cg = new THREE.Group();
    const baseX = -15 + i * 7.8;
    cg.position.set(baseX, 11.4 + (i % 2) * 1.8, -22 - (i % 3) * 2.5);
    for (let p = 0; p < 3; p += 1) {
      const m = new THREE.Mesh(cloudGeo, cloudMat);
      m.position.set((p - 1) * 1.25, p === 1 ? 0.38 : 0, 0);
      m.scale.set(p === 1 ? 1.7 : 1.25, p === 1 ? 0.78 : 0.56, 0.9);
      cg.add(m);
    }
    group.add(cg);
    clouds.push({ grp: cg, baseX, speed: 0.24 + (i % 3) * 0.08, phase: i * 1.3 });
  }

  // 2. Open Circular Celebration Courtyard Plaza at (0, -0.2), topY = 0.06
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

  // Red-and-gold ceremonial runner leading toward the main housewarming Khmer house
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

  // Reusable Helpers: Swaying Lanterns & Khmer Baysei Conical Offerings
  const lanterns: Array<{ grp: THREE.Group; phase: number }> = [];
  const lBulbGeo = trackGeo(new THREE.SphereGeometry(0.2, 12, 10));
  const lCapGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 0.055, 10));
  const lTasselGeo = trackGeo(new THREE.CylinderGeometry(0.026, 0.042, 0.22, 6));
  const lCordGeo = trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.24, 4));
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
    cord.position.y = -0.12;
    const bulb = new THREE.Mesh(lBulbGeo, isGold ? lanternGoldMat : lanternRedMat);
    bulb.scale.set(1.04, 0.9, 1.04);
    bulb.position.y = -0.38;
    const capTop = new THREE.Mesh(lCapGeo, goldMat);
    capTop.position.y = -0.2;
    const capBot = new THREE.Mesh(lCapGeo, goldMat);
    capBot.position.y = -0.56;
    const tassel = new THREE.Mesh(lTasselGeo, isGold ? redLacquerMat : goldMat);
    tassel.position.y = -0.68;
    lg.add(cord, bulb, capTop, capBot, tassel);
    parent.add(lg);
    lanterns.push({ grp: lg, phase });
    return lg;
  };

  const bPhanGeo = trackGeo(new THREE.CylinderGeometry(0.23, 0.13, 0.17, 12));
  const bT1Geo = trackGeo(new THREE.ConeGeometry(0.23, 0.34, 8));
  const bT2Geo = trackGeo(new THREE.ConeGeometry(0.17, 0.3, 8));
  const bT3Geo = trackGeo(new THREE.ConeGeometry(0.1, 0.26, 8));
  const bTopGeo = trackGeo(new THREE.SphereGeometry(0.06, 8, 8));
  const buildBaysei = (x: number, y: number, z: number, scale = 1, parent: THREE.Object3D = group): void => {
    const bg = new THREE.Group();
    bg.position.set(x, y, z);
    bg.scale.setScalar(scale);
    const phan = new THREE.Mesh(bPhanGeo, goldMat);
    phan.position.y = 0.085;
    const tier1 = new THREE.Mesh(bT1Geo, leafMidMat);
    tier1.position.y = 0.32;
    const tier2 = new THREE.Mesh(bT2Geo, leafSunMat);
    tier2.position.y = 0.55;
    const tier3 = new THREE.Mesh(bT3Geo, goldMat);
    tier3.position.y = 0.76;
    const topFlower = new THREE.Mesh(bTopGeo, blossomPinkMat);
    topFlower.position.y = 0.92;
    bg.add(phan, tier1, tier2, tier3, topFlower);
    parent.add(bg);
  };

  // Helper: Authentic Elevated Traditional Khmer Wooden Stilt House (ផ្ទះខ្មែរ)
  const buildKhmerStiltHouse = (
    x: number,
    z: number,
    rotY: number,
    scale: number,
    roofMat: THREE.Material,
    id: string,
    isHero = false
  ): THREE.Group => {
    const hg = new THREE.Group();
    hg.position.set(x, 0, z);
    hg.rotation.y = rotY;
    hg.scale.setScalar(scale);

    // Timber stilts grounded cleanly on meadow
    const stiltGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.14, 1.55, 8));
    const sxPositions = isHero ? [-3.4, -1.7, 1.7, 3.4] : [-2.1, 0, 2.1];
    const szPositions = isHero ? [-1.5, 1.5] : [-1.2, 1.2];
    for (let xi = 0; xi < sxPositions.length; xi += 1) {
      for (let zi = 0; zi < szPositions.length; zi += 1) {
        const stilt = new THREE.Mesh(stiltGeo, darkTeakMat);
        stilt.position.set(sxPositions[xi], 0.77, szPositions[zi]);
        stilt.castShadow = true;
        hg.add(stilt);
      }
    }

    // Elevated wooden deck & veranda floor
    const w = isHero ? 8.2 : 5.2;
    const d = isHero ? 4.4 : 3.6;
    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.22, d)), teakWallMat);
    deck.position.y = 1.55;
    deck.receiveShadow = true;
    deck.castShadow = true;
    hg.add(deck);

    // Wooden railing along front porch
    const railL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w * 0.34, 0.08, 0.08)), goldMat);
    railL.position.set(-w * 0.31, 2.15, d * 0.48);
    const railR = railL.clone();
    railR.position.x = w * 0.31;
    hg.add(railL, railR);

    // Ascending wooden front staircase with golden handrails
    const stepCount = 5;
    for (let s = 0; s < stepCount; s += 1) {
      const step = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(isHero ? 2.1 : 1.35, 0.14, 0.36)),
        teakWallMat
      );
      step.position.set(0, 0.18 + s * 0.31, d * 0.5 + 1.45 - s * 0.34);
      hg.add(step);
    }
    if (isHero) {
      for (const nx of [-1.2, 1.2]) {
        const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.18, 2.15)), goldMat);
        rail.position.set(nx, 1.05, d * 0.5 + 0.85);
        rail.rotation.x = -0.62;
        hg.add(rail);
      }
    }

    // Warm golden-teak house cabin body
    const bodyW = isHero ? 7.2 : 4.4;
    const bodyD = isHero ? 2.9 : 2.4;
    const bodyH = isHero ? 2.5 : 2.1;
    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bodyW, bodyH, bodyD)), teakWallMat);
    body.position.set(0, 1.66 + bodyH * 0.5, -0.4);
    body.castShadow = true;
    body.receiveShadow = true;
    hg.add(body);

    // Glowing carved Khmer doorway & amber windows
    const doorW = isHero ? 1.55 : 1.0;
    const doorH = isHero ? 1.95 : 1.55;
    const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(doorW, doorH, 0.12)), redLacquerMat);
    door.position.set(0, 1.66 + doorH * 0.5, -0.4 + bodyD * 0.5 + 0.04);
    const doorTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(doorW + 0.18, doorH + 0.14, 0.1)), goldMat);
    doorTrim.position.set(0, 1.66 + doorH * 0.5, -0.4 + bodyD * 0.5 + 0.02);
    hg.add(doorTrim, door);

    const winOffset = isHero ? 2.35 : 1.38;
    for (const wx of [-winOffset, winOffset]) {
      const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 1.02, 0.12)), windowGlowMat);
      win.position.set(wx, 1.66 + bodyH * 0.55, -0.4 + bodyD * 0.5 + 0.04);
      const shutter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 0.12, 0.18)), goldMat);
      shutter.position.set(wx, 1.66 + bodyH * 0.55 + 0.56, -0.4 + bodyD * 0.5 + 0.08);
      hg.add(win, shutter);
    }

    // Sweeping Khmer pitched tiered roof with gilded ridge beam & upturned Chofah horns!
    const roofH = isHero ? 2.15 : 1.75;
    const roofLower = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(isHero ? 5.9 : 3.9, roofH, 4)),
      roofMat
    );
    roofLower.rotation.y = Math.PI / 4;
    roofLower.scale.set(isHero ? 1.22 : 1.15, 1, 0.78);
    roofLower.position.set(0, 1.66 + bodyH + roofH * 0.42, -0.35);
    roofLower.castShadow = true;
    hg.add(roofLower);

    const ridge = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.09, 0.09, isHero ? 5.4 : 3.2, 8)),
      goldMat
    );
    ridge.rotation.z = Math.PI / 2;
    ridge.position.set(0, 1.66 + bodyH + roofH * 0.88, -0.35);
    hg.add(ridge);

    for (const rx of isHero ? [-2.85, 2.85] : [-1.72, 1.72]) {
      const chofah = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.78, 6)), goldMat);
      chofah.position.set(rx, 1.66 + bodyH + roofH * 0.96, -0.35);
      chofah.rotation.z = rx < 0 ? 0.52 : -0.52;
      hg.add(chofah);
    }

    // Glowing hanging lanterns under front eaves
    const lxSpan = isHero ? [-3.2, -1.6, 1.6, 3.2] : [-1.75, 1.75];
    for (let i = 0; i < lxSpan.length; i += 1) {
      buildLantern(lxSpan[i], 1.66 + bodyH - 0.15, d * 0.48, isHero ? 0.92 : 0.78, hg, x * 0.1 + i * 0.9, i % 2 === 1);
    }

    group.add(hg);
    registerAnchor(
      id,
      isHero ? "ផ្ទះខ្មែរធំឡើងផ្ទះ & រានសែនដូនតា" : "ផ្ទះឈើបុរាណខ្មែរ",
      isHero ? "សែនដូនតា & អបអរសាទរពិធីឡើងផ្ទះថ្មី" : "ផ្ទះខ្មែរក្នុងភូមិចូលរួមបុណ្យជុំគ្នា",
      "bridge",
      x,
      z,
      isHero ? 2.8 : 2.1,
      (t) => boost(id, t + 3.0)
    );
    return hg;
  };

  // 3. FIVE AUTHENTIC TRADITIONAL KHMER STILT HOUSES (ផ្ទះខ្មែរជាច្រើនខ្នង — 1 Grand Hero + 4 Village Houses!)
  const mainHouse = buildKhmerStiltHouse(0, -9.2, 0, 1.04, roofTerracottaMat, "sdh_main_house", true);

  // Sen Donta Ancestral Offering Table (រានសែនដូនតា) in front of the hero house stairs
  const altar = new THREE.Group();
  altar.position.set(0, 0, -5.65);
  const aBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 0.78, 0.95)), redLacquerMat);
  aBase.position.y = 0.39;
  const aTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.42, 0.08, 1.05)), goldMat);
  aTop.position.y = 0.8;
  const burner = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.14, 0.2, 12)), goldMat);
  burner.position.set(0, 0.94, 0);
  altar.add(aBase, aTop, burner);
  buildBaysei(-0.82, 0.84, 0, 0.85, altar);
  buildBaysei(0.82, 0.84, 0, 0.85, altar);

  const candleFlames: THREE.Mesh[] = [];
  const cStemGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 8));
  const cFlameGeo = trackGeo(new THREE.SphereGeometry(0.045, 8, 8));
  for (const cx of [-0.42, 0.42]) {
    const stem = new THREE.Mesh(cStemGeo, blossomCreamMat);
    stem.position.set(cx, 0.96, 0.08);
    const flame = new THREE.Mesh(cFlameGeo, lanternGoldMat);
    flame.position.set(cx, 1.12, 0.08);
    altar.add(stem, flame);
    candleFlames.push(flame);
  }
  const altarLight = new THREE.PointLight(0xfbbf24, 1.9, 10);
  altarLight.position.set(0, 2.2, 0.5);
  altar.add(altarLight);

  const incensePuffs: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const smokeGeo = trackGeo(new THREE.SphereGeometry(0.11, 7, 7));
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
    altar.add(sm);
    incensePuffs.push({ mesh: sm, phase: i / 6 });
  }
  group.add(altar);

  // Add golden light inside hero porch as well
  const mainPorchLight = new THREE.PointLight(0xfcd34d, 1.6, 9);
  mainPorchLight.position.set(0, 3.2, 2.2);
  mainHouse.add(mainPorchLight);

  // 4 Flanking Khmer village stilt houses framing left and right!
  buildKhmerStiltHouse(-9.6, -5.8, 0.52, 0.94, roofCrimsonMat, "sdh_house_l1");
  buildKhmerStiltHouse(-8.8, -12.6, 0.28, 0.88, roofTerracottaMat, "sdh_house_l2");
  buildKhmerStiltHouse(9.7, -5.8, -0.52, 0.94, roofTerracottaMat, "sdh_house_r1");
  buildKhmerStiltHouse(8.9, -12.6, -0.28, 0.88, roofCrimsonMat, "sdh_house_r2");

  // 4. Hair-Cutting & Blessing Dais (រោងកាត់សក់បង្កក់សិរី & ផ្តិលទឹកមន្ត) at (3.95, 0, -2.05)
  const daisGroup = new THREE.Group();
  daisGroup.position.set(3.95, 0, -2.05);
  daisGroup.rotation.y = -0.5;

  const daisBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.25, 1.38, 0.22, 28)), whiteStoneMat);
  daisBase.position.y = 0.11;
  daisBase.receiveShadow = true;
  const daisCarpet = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.08, 1.08, 0.04, 24)), redLacquerMat);
  daisCarpet.position.y = 0.23;
  const daisTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.26, 0.05, 8, 32)), goldMat);
  daisTrim.rotation.x = Math.PI / 2;
  daisTrim.position.y = 0.22;
  daisGroup.add(daisBase, daisCarpet, daisTrim);

  // Two golden ceremonial chairs for bride/groom or elders receiving blessing
  for (const cx of [-0.42, 0.42]) {
    const chairSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.08, 0.42)), goldMat);
    chairSeat.position.set(cx, 0.56, -0.15);
    const chairBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.55, 0.08)), redLacquerMat);
    chairBack.position.set(cx, 0.86, -0.34);
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 6)), goldMat);
    leg.position.set(cx, 0.38, -0.15);
    daisGroup.add(chairSeat, chairBack, leg);
  }

  // Silver water blessing bowl (ផ្តិលទឹកមន្ត) on small front stand
  const bowlStand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.14, 0.42, 10)), goldMat);
  bowlStand.position.set(0, 0.44, 0.48);
  const silverBowl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58)), silverMat);
  silverBowl.position.set(0, 0.72, 0.48);
  daisGroup.add(bowlStand, silverBowl);

  // Tiered golden ceremonial umbrella (ឆត្ររួត)
  const uPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 2.38, 8)), goldMat);
  uPole.position.set(0, 1.38, -0.62);
  daisGroup.add(uPole);
  for (let t = 0; t < 3; t += 1) {
    const disc = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.56 - t * 0.13, 0.24, 12)),
      t % 2 === 0 ? whiteClothMat : goldMat
    );
    disc.position.set(0, 2.1 + t * 0.28, -0.62);
    daisGroup.add(disc);
  }
  buildBaysei(-0.88, 0.24, 0.32, 0.72, daisGroup);
  buildBaysei(0.88, 0.24, 0.32, 0.72, daisGroup);
  group.add(daisGroup);

  registerAnchor(
    "sdh_blessing_dais",
    "រោងកាត់សក់បង្កក់សិរី & ផ្តិលទឹកមន្ត",
    "ប្រោះទឹកមន្ត និងកាត់សក់បង្កក់សិរីជូនពរសុខសប្បាយ",
    "wildlife",
    3.95,
    -2.05,
    1.35,
    (t) => boost("sdh_blessing_dais", t + 3.4)
  );

  // 5. Ornate Khmer Ceremony Signboard at (-4.35, 0, -1.75)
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
  const boardRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.9, 0.56, 4)), roofTerracottaMat);
  boardRoof.rotation.y = Math.PI / 4;
  boardRoof.scale.set(1.22, 1, 0.48);
  boardRoof.position.set(0, 2.94, 0);
  boardGroup.add(boardFrame, boardFace, boardRoof);
  group.add(boardGroup);

  registerAnchor(
    "sdh_board",
    "ក្ដារបុណ្យសែនដូនតា / ឡើងផ្ទះ / កាត់សក់",
    "អានអត្ថន័យពិធីមង្គលទាំង ៣ របស់គ្រួសារខ្មែរ",
    "rock",
    -4.35,
    -1.75,
    1.15,
    (t) => boost("sdh_board", t + 2.8)
  );

  // 6. COLOSSAL ANCIENT SHADE TREES (ដើមឈើធំៗ — 6 giant trees + 4 tall sugar palms + 2 blossom trees!)
  const giantCanopies: Array<{ grp: THREE.Group; phase: number }> = [];
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.48, 0.92, 5.25, 12));
  const rootGeo = trackGeo(new THREE.BoxGeometry(0.34, 1.24, 1.15));
  const canopyPuffGeo = trackGeo(new THREE.DodecahedronGeometry(1.0, 1));
  const sashGeo = trackGeo(new THREE.TorusGeometry(0.68, 0.1, 8, 20));

  const buildGiantShadeTree = (x: number, z: number, scale = 1, phase = 0, withSash = false): void => {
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
      sash.position.y = 1.62;
      tg.add(sash);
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

    buildLantern(-2.0, 0.08, 1.2, 0.86, canopyGrp, phase + 0.4, false);
    buildLantern(2.0, 0.14, 1.15, 0.86, canopyGrp, phase + 1.5, true);

    tg.add(canopyGrp);
    giantCanopies.push({ grp: canopyGrp, phase });
    group.add(tg);
  };

  buildGiantShadeTree(-11.4, -1.2, 1.14, 0.2, true);
  buildGiantShadeTree(11.5, -1.0, 1.14, 1.4, true);
  buildGiantShadeTree(-10.8, 4.6, 1.05, 2.3, false);
  buildGiantShadeTree(11.0, 4.8, 1.05, 3.2, false);
  buildGiantShadeTree(-5.9, -15.4, 1.25, 4.0, false);
  buildGiantShadeTree(6.1, -15.2, 1.22, 5.1, false);

  // Iconic tall Cambodian sugar palm trees along the distant village skyline
  const palmTrunkGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 7.6, 8));
  const palmFrondGeo = trackGeo(new THREE.ConeGeometry(0.45, 2.6, 5));
  const buildSugarPalm = (x: number, z: number, lean: number): void => {
    const pg = new THREE.Group();
    pg.position.set(x, 0, z);
    pg.rotation.z = lean;
    const tr = new THREE.Mesh(palmTrunkGeo, barkMat);
    tr.position.y = 3.8;
    pg.add(tr);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const frond = new THREE.Mesh(palmFrondGeo, i % 2 === 0 ? leafMidMat : leafDarkMat);
      frond.position.set(Math.cos(a) * 0.9, 7.45, Math.sin(a) * 0.9);
      frond.rotation.z = -Math.cos(a) * 1.12;
      frond.rotation.x = Math.sin(a) * 1.12;
      pg.add(frond);
    }
    group.add(pg);
  };
  buildSugarPalm(-13.8, -11.5, 0.06);
  buildSugarPalm(-11.2, -16.8, -0.05);
  buildSugarPalm(11.8, -16.5, 0.05);
  buildSugarPalm(14.0, -11.2, -0.06);

  // Two fragrant blooming village trees flanking the courtyard
  const buildBlossomTree = (x: number, z: number, mat: THREE.Material, phase: number): void => {
    const bg = new THREE.Group();
    bg.position.set(x, 0, z);
    const tr = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 2.45, 8)), barkMat);
    tr.position.y = 1.22;
    tr.castShadow = true;
    bg.add(tr);
    const puffs: ReadonlyArray<[number, number, number, number]> = [
      [0, 2.75, 0, 1.12],
      [-0.8, 2.48, 0.32, 0.78],
      [0.8, 2.55, -0.24, 0.82],
      [0.14, 3.35, 0.1, 0.72],
    ];
    for (let i = 0; i < puffs.length; i += 1) {
      const [ox, oy, oz, r] = puffs[i];
      const m = new THREE.Mesh(canopyPuffGeo, mat);
      m.position.set(ox, oy, oz);
      m.scale.setScalar(r);
      bg.add(m);
    }
    buildLantern(0.66, 2.25, 0.56, 0.64, bg, phase, true);
    group.add(bg);
  };
  buildBlossomTree(-5.25, -4.35, blossomCreamMat, 0.6);
  buildBlossomTree(5.25, -4.35, blossomPinkMat, 1.8);

  registerAnchor(
    "sdh_tree_l",
    "ដើមឈើធំបរមបុរាណ",
    "ជ្រកម្លប់ក្រោមដើមឈើធំក្នុងភូមិខ្មែរ",
    "tree",
    -11.4,
    -1.2,
    1.8,
    (t) => boost("sdh_tree_l", t + 2.8)
  );
  registerAnchor(
    "sdh_tree_r",
    "ដើមឈើធំបរមបុរាណ",
    "ជ្រកម្លប់ក្រោមដើមឈើធំក្នុងភូមិខ្មែរ",
    "tree",
    11.5,
    -1.0,
    1.8,
    (t) => boost("sdh_tree_r", t + 2.8)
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
    "sdh_lotus_pond",
    "ស្រះឈូកមង្គល",
    "គយគន់ផ្កាឈូកក្នុងពិធីមង្គលគ្រួសារ",
    "water",
    4.55,
    1.85,
    1.35,
    (t) => boost("sdh_lotus_pond", t + 3.0)
  );

  // 8. LARGE LIVELY ANIMATED CROWD (72+ gesturing family/villagers + 6 smoothly strolling guests!)
  const guests: VillageGuest[] = [];
  const shirtPalette = [
    0xfff7ed, 0xfacc15, 0xec4899, 0x0f766e, 0xdc2626,
    0xf59e0b, 0x2563eb, 0xfef3c7, 0xbe123c, 0x16a34a,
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

  const gestures: ReadonlyArray<VillageGuest["gesture"]> = [
    "sampeah",
    "dance",
    "cheer",
    "clap",
    "wave",
    "offering",
  ];

  const spawnGuest = (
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

    const topMat = onPorch && idx % 3 === 0 ? saffronMat : shirtMats[(idx * 3) % shirtMats.length];
    const botMat = onPorch && idx % 3 === 0 ? saffronMat : sampotMats[idx % sampotMats.length];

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
    guests.push({ group: gg, bodyPivot, armL, armR, head, baseY: y, phase: idx * 0.58, gesture, onPorch });
  };

  let gIdx = 0;
  // Left crowd gathered between left Khmer houses, signboard & giant tree
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 9; i += 1) {
      const z = -3.8 + i * 0.92 + (row % 2) * 0.22;
      const x = -5.8 - row * 0.86 - Math.sin(i * 1.3) * 0.14;
      if (Math.hypot(x - -4.35, z - -1.75) < 1.3) continue;
      const yaw = Math.PI * 0.5 + Math.atan2(-2.05 - z, -x) * 0.38;
      spawnGuest(x, 0, z, yaw, gIdx, false, i % 5 === 0 ? 0.72 : 0.94 + (gIdx % 3) * 0.04);
      gIdx += 1;
    }
  }

  // Right crowd gathered around the hair-cutting blessing dais & right Khmer houses
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 9; i += 1) {
      const z = -3.8 + i * 0.94 + (row % 2) * 0.22;
      const x = 6.05 + row * 0.86 + Math.cos(i * 1.2) * 0.14;
      if (Math.hypot(x - 4.55, z - 1.85) < 1.85) continue;
      if (Math.hypot(x - 3.95, z - -2.05) < 1.55) continue;
      const yaw = -Math.PI * 0.5 - Math.atan2(-2.05 - z, x) * 0.36;
      spawnGuest(x, 0, z, yaw, gIdx, false, i % 6 === 1 ? 0.74 : 0.95 + (gIdx % 3) * 0.04);
      gIdx += 1;
    }
  }

  // Rear crowd framing the main Khmer stilt house & village lanes
  for (let i = 0; i < 16; i += 1) {
    const leftSide = i < 8;
    const li = leftSide ? i : i - 8;
    const x = leftSide ? -5.6 - li * 0.58 : 5.6 + li * 0.58;
    const z = -6.7 - (li % 2) * 0.65;
    if (Math.hypot(x - -9.6, z - -5.8) < 2.3) continue;
    if (Math.hypot(x - 9.7, z - -5.8) < 2.3) continue;
    spawnGuest(x, 0, z, leftSide ? 0.45 : -0.45, gIdx, false, 0.96);
    gIdx += 1;
  }

  // Family elders & monks blessing on the elevated main Khmer house porch!
  [-3.15, -2.1, 2.1, 3.15].forEach((px, pi) => {
    spawnGuest(px, 1.66, -7.75 + (pi % 2) * 0.15, 0, gIdx, true, 0.95);
    gIdx += 1;
  });

  // 6 lively strolling guests circling gracefully around the courtyard perimeter
  const strollers: StrollingGuest[] = [];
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

  spawnStroller(-2.1, -4.45, 1.05, 0.72, 0.42, 0.0, 1);
  spawnStroller(2.1, -4.45, 1.05, 0.72, -0.38, 1.8, 2);
  spawnStroller(-4.2, 2.35, 0.95, 0.7, 0.36, 0.7, 3);
  spawnStroller(0, 3.65, 2.1, 0.45, 0.32, 2.4, 4);
  spawnStroller(-5.0, -5.8, 0.7, 0.5, -0.35, 3.5, 5);
  spawnStroller(5.0, -5.8, 0.7, 0.5, 0.35, 4.9, 6);

  registerAnchor(
    "sdh_crowd",
    "ញាតិមិត្ត & អ្នកភូមិចូលរួមយ៉ាងរស់រវើក",
    "មនុស្សម្នាជាច្រើនសំពះ រាំវង់ ទះដៃ លើកបាយសី & ដើរជូនពរគ្នា",
    "wildlife",
    -6.8,
    0.2,
    2.2,
    (t) => boost("sdh_crowd", t + 3.8)
  );

  // 9. Fluttering golden-pink petals & circling white doves
  const petals: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number; speed: number }> = [];
  const petalCols = [0xfacc15, 0xf9a8d4, 0xfef3c7, 0xfb923c];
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
      radius: 5.6 + (i % 3) * 2.1,
      y: 7.5 + (i % 2) * 1.1,
      speed: 0.42 + (i % 3) * 0.08,
      phase: (i / 6) * Math.PI * 2,
    });
  }

  const update = (timeSec: number): void => {
    const crowdBoost = isBoosted("sdh_crowd", timeSec) ? 1.85 : 1.0;
    const altarBoost = isBoosted("sdh_main_house", timeSec) ? 1.65 : 1.0;

    for (let i = 0; i < clouds.length; i += 1) {
      const cl = clouds[i];
      cl.grp.position.x = cl.baseX + Math.sin(timeSec * cl.speed * 0.35 + cl.phase) * 2.4;
    }

    for (let i = 0; i < giantCanopies.length; i += 1) {
      const gc = giantCanopies[i];
      gc.grp.rotation.z = Math.sin(timeSec * 0.88 + gc.phase) * 0.026;
      gc.grp.rotation.x = Math.cos(timeSec * 0.7 + gc.phase) * 0.015;
    }

    for (let i = 0; i < lanterns.length; i += 1) {
      lanterns[i].grp.rotation.z = Math.sin(timeSec * 1.85 + lanterns[i].phase) * 0.095;
    }

    altarLight.intensity = (1.9 + Math.sin(timeSec * 2.6) * 0.28) * altarBoost;
    for (let i = 0; i < candleFlames.length; i += 1) {
      const s = 0.88 + Math.sin(timeSec * 9.5 + i * 2.1) * 0.16;
      candleFlames[i].scale.set(s, 1.0 + Math.cos(timeSec * 11 + i) * 0.2, s);
    }
    for (let i = 0; i < incensePuffs.length; i += 1) {
      const sm = incensePuffs[i];
      const u = (timeSec * 0.24 + sm.phase) % 1;
      sm.mesh.position.set(
        Math.sin(timeSec * 1.5 + i) * 0.14 * u,
        1.08 + u * 2.0,
        Math.cos(timeSec * 1.3 + i) * 0.08 * u
      );
      sm.mesh.scale.setScalar(0.7 + u * 1.85);
      (sm.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.36;
    }

    for (let i = 0; i < guests.length; i += 1) {
      const g = guests[i];
      const t = timeSec * (g.onPorch ? 1.2 : 2.35 * crowdBoost) + g.phase;
      if (g.gesture === "sampeah") {
        g.armL.rotation.x = -1.32;
        g.armR.rotation.x = -1.32;
        g.armL.rotation.z = -0.36;
        g.armR.rotation.z = 0.36;
        g.bodyPivot.rotation.x = 0.08 + Math.sin(t * 0.95) * 0.07;
        g.head.rotation.x = 0.12 + Math.sin(t * 0.95) * 0.08;
      } else if (g.gesture === "dance") {
        g.bodyPivot.rotation.z = Math.sin(t * 1.65) * 0.07;
        g.group.position.y = g.baseY + Math.abs(Math.sin(t * 1.65)) * 0.045;
        g.armL.rotation.x = -1.45 + Math.sin(t * 1.65) * 0.38;
        g.armR.rotation.x = -1.45 - Math.sin(t * 1.65) * 0.38;
        g.armL.rotation.z = -0.42 + Math.cos(t * 1.65) * 0.22;
        g.armR.rotation.z = 0.42 + Math.cos(t * 1.65) * 0.22;
        g.head.rotation.y = Math.sin(t * 1.1) * 0.22;
      } else if (g.gesture === "cheer") {
        g.armR.rotation.x = -2.1 + Math.sin(t * 2.3) * 0.38;
        g.armL.rotation.x = -0.45 + Math.cos(t * 1.8) * 0.22;
        g.group.position.y = g.baseY + Math.max(0, Math.sin(t * 2.4)) * 0.06;
        g.head.rotation.y = Math.sin(t * 1.2) * 0.18;
      } else if (g.gesture === "clap") {
        g.armL.rotation.x = -1.12;
        g.armR.rotation.x = -1.12;
        g.armL.rotation.z = -0.24 + Math.sin(t * 3.8) * 0.18;
        g.armR.rotation.z = 0.24 - Math.sin(t * 3.8) * 0.18;
        g.bodyPivot.rotation.x = Math.sin(t * 1.9) * 0.04;
      } else if (g.gesture === "wave") {
        g.armR.rotation.x = -2.15;
        g.armR.rotation.z = 0.35 + Math.sin(t * 3.1) * 0.34;
        g.armL.rotation.x = -0.22;
        g.head.rotation.y = Math.sin(t * 1.0) * 0.26;
      } else {
        g.armL.rotation.x = -1.1 + Math.sin(t * 1.2) * 0.08;
        g.armR.rotation.x = -1.1 + Math.sin(t * 1.2) * 0.08;
        g.armL.rotation.z = -0.18;
        g.armR.rotation.z = 0.18;
        g.bodyPivot.rotation.x = 0.06 + Math.sin(t * 1.1) * 0.05;
      }
    }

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

    for (let i = 0; i < lotuses.length; i += 1) {
      const l = lotuses[i];
      const a = l.phase + timeSec * 0.14;
      l.mesh.position.set(
        Math.cos(a) * l.r,
        0.085 + Math.sin(timeSec * 1.6 + i) * 0.014,
        Math.sin(a) * l.r
      );
    }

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
