import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerBonDarLeanController {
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

interface VillagerRig {
  group: THREE.Group;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  head: THREE.Object3D;
  baseY: number;
  phase: number;
  pose: "sampeah" | "cheer" | "clap" | "hold_rice";
  inPavilion: boolean;
}

function createThreshingPlazaTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    // Warm sunlit packed harvest earth base
    ctx.fillStyle = "#b8894d";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle woven bamboo-mat crosshatch across the plaza
    for (let y = 0; y < 512; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? "rgba(234, 194, 120, 0.25)" : "rgba(128, 86, 36, 0.16)";
      ctx.fillRect(0, y, 512, 8);
    }
    for (let x = 0; x < 512; x += 16) {
      ctx.fillStyle = x % 32 === 0 ? "rgba(245, 212, 140, 0.22)" : "rgba(110, 72, 28, 0.14)";
      ctx.fillRect(x, 0, 8, 512);
    }

    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 238, col: "#7c2d12" },
      { r: 222, col: "#facc15" },
      { r: 204, col: "#fef3c7" },
      { r: 158, col: "#b45309" },
      { r: 144, col: "#fde047" },
      { r: 130, col: "#fffbeb" },
      { r: 66, col: "#d97706" },
      { r: 44, col: "#fef3c7" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    // 16 golden rice-sheaf / lotus gratitude petals
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 16; i += 1) {
      ctx.save();
      ctx.rotate((i / 16) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.quadraticCurveTo(15, -88, 0, -126);
      ctx.quadraticCurveTo(-15, -88, 0, -46);
      ctx.fillStyle = i % 2 === 0 ? "rgba(217, 119, 6, 0.78)" : "rgba(250, 204, 21, 0.78)";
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

function createHarvestFieldTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    // Rich warm emerald-and-golden harvested meadow blend
    ctx.fillStyle = "#5c7d36";
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 8; y += 1) {
      ctx.fillStyle = y % 2 === 0 ? "rgba(217, 179, 82, 0.24)" : "rgba(56, 94, 34, 0.16)";
      ctx.fillRect(0, y * 64, 512, 64);
    }
    for (let i = 0; i < 1900; i += 1) {
      const x = (i * 197) % 512;
      const y = (i * 331) % 512;
      ctx.fillStyle =
        i % 4 === 0
          ? "#c7a347"
          : i % 4 === 1
            ? "#4e752f"
            : i % 4 === 2
              ? "#dfb959"
              : "#6e913e";
      ctx.fillRect(x, y, 4 + (i % 5), 2 + (i % 4));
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

function createPaddyGrainTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#d9a536";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1800; i += 1) {
      const x = (i * 151) % 256;
      const y = (i * 193) % 256;
      ctx.fillStyle = i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#b47b1a" : "#f5c451";
      ctx.fillRect(x, y, 3, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createBuddhistFlagTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext("2d");
  if (ctx) {
    const stripes = ["#2563eb", "#facc15", "#dc2626", "#f8fafc", "#f97316"];
    const w = 256 / 6;
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = stripes[i];
      ctx.fillRect(i * w, 0, w + 1, 160);
    }
    const h = 160 / 5;
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = stripes[i];
      ctx.fillRect(5 * w, i * h, w + 1, h + 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBonDarLeanBoardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#7c2d12");
    grad.addColorStop(0.55, "#92400e");
    grad.addColorStop(1, "#451a03");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 512);

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, 732, 476);
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 696, 440);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 54px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("បុណ្យដារលាន", 384, 118);

    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 32px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("(បុណ្យបញ្ចប់ការប្រមូលផលស្រូវ)", 384, 178);

    ctx.strokeStyle = "rgba(250,204,21,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 212);
    ctx.lineTo(672, 212);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fffbeb";
    ctx.font = "bold 28px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("• ធ្វើឡើងបន្ទាប់ពីច្រូតកាត់ស្រូវរួច", 96, 274);
    ctx.fillText("• សម្ដែងការដឹងគុណព្រះមេ & អាទិទេព", 96, 336);
    ctx.fillText("• ជួបជុំអ្នកភូមិក្រោមម្លប់ដើមឈើធំៗ", 96, 398);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fcd34d";
    ctx.font = "bold 24px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("សាមគ្គីភូមិខ្មែរ · ភោគផលសម្បូរសប្បាយ", 384, 456);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildKhmerBonDarLeanStage(
  group: THREE.Group,
  _helpers: KhmerMarketStageHelpers
): KhmerBonDarLeanController {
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

  const plazaTex = trackTex(createThreshingPlazaTex());
  const fieldTex = trackTex(createHarvestFieldTex());
  const paddyTex = trackTex(createPaddyGrainTex());
  const flagTex = trackTex(createBuddhistFlagTex());
  const boardTex = trackTex(createBonDarLeanBoardTex());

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
      roughness: 0.25,
      metalness: 0.72,
      emissive: 0x92400e,
      emissiveIntensity: 0.22,
    })
  );
  const crimsonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.54,
      metalness: 0.08,
    })
  );
  const saffronMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.58,
      emissive: 0x9a3412,
      emissiveIntensity: 0.16,
    })
  );
  const whiteStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfcf6e8,
      roughness: 0.68,
    })
  );
  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4e342e,
      roughness: 0.9,
    })
  );
  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c3417,
      roughness: 0.82,
    })
  );
  const bambooMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc8a45c,
      roughness: 0.76,
    })
  );
  const paddyMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: paddyTex,
      roughness: 0.88,
      metalness: 0.04,
      emissive: 0x713f12,
      emissiveIntensity: 0.08,
    })
  );
  const strawMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe5b84b,
      roughness: 0.82,
    })
  );
  const leafDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1f5e2c,
      roughness: 0.8,
    })
  );
  const leafMidMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f7d32,
      roughness: 0.76,
    })
  );
  const leafSunMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5b9e38,
      roughness: 0.72,
    })
  );
  const leafWarmMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x84a832,
      roughness: 0.74,
    })
  );
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd49a6a,
      roughness: 0.62,
    })
  );
  const skinDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb7794a,
      roughness: 0.64,
    })
  );
  const flagMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: flagTex,
      side: THREE.DoubleSide,
      roughness: 0.62,
    })
  );

  // 1. Expansive sunlit golden-green harvested meadow + distant rolling hills
  const ground = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(46, 64)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: fieldTex,
        roughness: 0.92,
      })
    )
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const hillMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x56783d, roughness: 0.94 }));
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    const dist = 29 + (i % 3) * 3.5;
    const hill = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(6.8 + (i % 4) * 1.4, 14, 10)), hillMat);
    hill.scale.set(1.6, 0.35 + (i % 3) * 0.12, 1.1);
    hill.position.set(Math.cos(a) * dist, -0.3, Math.sin(a) * dist - 3.5);
    group.add(hill);
  }

  // Radiant golden afternoon harvest sun & double halos
  const sunDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(2.7, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfffbeb }))
  );
  sunDisc.position.set(-10.8, 12.6, -28);
  group.add(sunDisc);

  const sunHalo = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(5.1, 32)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfcd34d,
        transparent: true,
        opacity: 0.28,
      })
    )
  );
  sunHalo.position.set(-10.8, 12.6, -28.2);
  group.add(sunHalo);

  // Soft drifting sunlit clouds
  const clouds: Array<{ grp: THREE.Group; baseX: number; speed: number; phase: number }> = [];
  const cloudMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff7ed,
      roughness: 0.95,
      emissive: 0xfde68a,
      emissiveIntensity: 0.12,
    })
  );
  for (let i = 0; i < 6; i += 1) {
    const cg = new THREE.Group();
    const puffs = 3 + (i % 2);
    for (let p = 0; p < puffs; p += 1) {
      const m = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(1.15 + (p % 2) * 0.45, 12, 10)), cloudMat);
      m.position.set((p - 1.2) * 1.15, (p % 2) * 0.25, 0);
      m.scale.set(1.25, 0.72, 0.85);
      cg.add(m);
    }
    const bx = -16 + i * 6.5;
    cg.position.set(bx, 11.4 + (i % 3) * 1.2, -22 - (i % 2) * 4);
    group.add(cg);
    clouds.push({ grp: cg, baseX: bx, speed: 0.2 + (i % 3) * 0.08, phase: i * 1.5 });
  }

  // 2. Open Circular Threshing-Floor Plaza (លានបុណ្យដារលាន) at (0, -0.2), topY = 0.06
  const plaza = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.45, 3.65, 0.06, 48)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: plazaTex,
        roughness: 0.72,
      })
    )
  );
  plaza.position.set(0, 0.03, -0.2);
  plaza.receiveShadow = true;
  group.add(plaza);

  const plazaTrim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(3.48, 0.055, 10, 56)), goldMat);
  plazaTrim.rotation.x = Math.PI / 2;
  plazaTrim.position.set(0, 0.058, -0.2);
  group.add(plazaTrim);

  // Woven walkway linking plaza to the offering pavilion
  const walkway = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.2, 5.4)), crimsonMat);
  walkway.rotation.x = -Math.PI / 2;
  walkway.position.set(0, 0.025, -5.85);
  walkway.receiveShadow = true;
  group.add(walkway);
  for (const sx of [-1.1, 1.1]) {
    const border = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.14, 5.4)), goldMat);
    border.rotation.x = -Math.PI / 2;
    border.position.set(sx, 0.029, -5.85);
    group.add(border);
  }

  // 3. GRAND TOWERING MAJESTIC TREES (ដើមឈើធំៗ — 6 colossal ancient shade trees + 10 sugar palms!)
  const giantCanopies: Array<{ grp: THREE.Group; phase: number }> = [];
  const buildGiantAncientTree = (
    x: number,
    z: number,
    scale = 1,
    hasSaffronWrap = false,
    phase = 0
  ): THREE.Group => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.scale.setScalar(scale);

    // Massive buttressed trunk with roots spreading firmly into ground
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.88, 5.2, 12)), barkMat);
    trunk.position.y = 2.6;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tg.add(trunk);

    for (let r = 0; r < 5; r += 1) {
      const a = (r / 5) * Math.PI * 2;
      const root = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 1.25, 1.15)), barkMat);
      root.position.set(Math.cos(a) * 0.68, 0.45, Math.sin(a) * 0.68);
      root.rotation.y = -a + Math.PI * 0.5;
      root.rotation.x = -0.35;
      root.castShadow = true;
      tg.add(root);
    }

    // Thick sweeping upper boughs
    for (let b = 0; b < 4; b += 1) {
      const a = (b / 4) * Math.PI * 2 + 0.35;
      const branch = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.32, 2.8, 8)), barkMat);
      branch.position.set(Math.cos(a) * 0.95, 4.95, Math.sin(a) * 0.95);
      branch.rotation.z = -Math.cos(a) * 0.62;
      branch.rotation.x = Math.sin(a) * 0.62;
      branch.castShadow = true;
      tg.add(branch);
    }

    // Sacred saffron ceremonial cloth & golden ribbon around holy tree trunk
    if (hasSaffronWrap) {
      const cloth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.62, 0.72, 1.15, 14)), saffronMat);
      cloth.position.y = 1.65;
      tg.add(cloth);
      const sash = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.66, 0.055, 8, 22)), goldMat);
      sash.rotation.x = Math.PI / 2;
      sash.position.y = 2.05;
      tg.add(sash);
      // Small incense offerings at foot of sacred tree
      const offering = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.2, 0.14, 10)), goldMat);
      offering.position.set(0.6, 0.08, 0.85);
      tg.add(offering);
    }

    // Colossal layered multi-puff canopy (primary + secondary + sunlit top highlights)
    const canopyGrp = new THREE.Group();
    canopyGrp.position.y = 5.4;
    const puffs: ReadonlyArray<[number, number, number, number, THREE.Material]> = [
      [0, 1.1, 0, 2.7, leafDarkMat],
      [-2.1, 0.45, 0.8, 2.05, leafMidMat],
      [2.1, 0.55, 0.7, 2.1, leafMidMat],
      [-1.5, 0.65, -1.6, 1.95, leafDarkMat],
      [1.6, 0.7, -1.5, 1.9, leafDarkMat],
      [0, 2.45, 0.2, 1.95, leafSunMat],
      [-1.4, 1.85, 0.9, 1.45, leafSunMat],
      [1.55, 1.95, -0.2, 1.5, leafWarmMat],
    ];
    puffs.forEach(([ox, oy, oz, rad, mat]) => {
      const m = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(rad, 1)), mat);
      m.position.set(ox, oy, oz);
      m.scale.set(1.12, 0.78, 1.05);
      m.castShadow = true;
      m.receiveShadow = true;
      canopyGrp.add(m);
    });
    tg.add(canopyGrp);
    giantCanopies.push({ grp: canopyGrp, phase });

    group.add(tg);
    return tg;
  };

  // Place 6 colossal majestic trees framing the harvest ceremony clearing
  buildGiantAncientTree(-8.4, -5.8, 1.18, true, 0.0); // Hero Sacred Bodhi / Banyan Tree!
  buildGiantAncientTree(8.6, -5.9, 1.15, false, 1.2);
  buildGiantAncientTree(-11.4, 0.8, 1.08, false, 2.1);
  buildGiantAncientTree(11.6, 1.2, 1.06, false, 3.0);
  buildGiantAncientTree(-6.2, -13.5, 1.22, false, 4.1);
  buildGiantAncientTree(6.4, -13.4, 1.2, false, 5.2);

  registerAnchor(
    "bdl_sacred_tree",
    "ដើមឈើធំបរមបុរាណ",
    "ជ្រកម្លប់ និងបួងសួងដឹងគុណព្រះមេក្រោមដើមឈើធំ",
    "tree",
    -8.4,
    -5.8,
    1.5,
    (t) => boost("bdl_sacred_tree", t + 3.0)
  );

  // Towering Cambodian Sugar Palm trees behind the harvested fields
  const buildSugarPalm = (x: number, z: number, height = 8.4, rot = 0): void => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.rotation.y = rot;
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.26, height, 8)), barkMat);
    trunk.position.y = height * 0.5;
    trunk.rotation.z = 0.04;
    trunk.castShadow = true;
    tg.add(trunk);
    const crown = new THREE.Group();
    crown.position.set(-0.16, height, 0);
    for (let f = 0; f < 10; f += 1) {
      const a = (f / 10) * Math.PI * 2;
      const frond = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.46, 2.35, 5)),
        f % 2 === 0 ? leafMidMat : leafSunMat
      );
      frond.position.set(Math.cos(a) * 0.9, -0.08 + (f % 2) * 0.24, Math.sin(a) * 0.9);
      frond.rotation.z = -Math.PI * 0.36;
      frond.rotation.y = -a;
      crown.add(frond);
    }
    tg.add(crown);
    group.add(tg);
  };

  const palms: ReadonlyArray<[number, number, number]> = [
    [-12.8, -10.8, 9.2],
    [-10.1, -14.2, 10.0],
    [-2.5, -15.6, 9.6],
    [2.8, -15.4, 9.8],
    [10.2, -13.9, 9.5],
    [13.1, -10.2, 8.9],
    [-14.5, -3.5, 8.6],
    [14.6, -3.1, 8.8],
    [-13.8, 5.5, 8.2],
    [13.9, 5.8, 8.0],
  ];
  palms.forEach(([px, pz, h], i) => buildSugarPalm(px, pz, h, i * 0.7));

  // 4. Thanksgiving Merit Pavilion (រោងបុណ្យដារលាន & រានថ្វាយព្រះមេ) at (0, 0, -9.2)
  const sala = new THREE.Group();
  sala.position.set(0, 0, -9.2);

  const sPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.6, 0.44, 4.4)), whiteStoneMat);
  sPlinth.position.y = 0.22;
  sPlinth.receiveShadow = true;
  sPlinth.castShadow = true;
  sala.add(sPlinth);

  const sTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.74, 0.08, 4.54)), goldMat);
  sTrim.position.y = 0.42;
  sala.add(sTrim);

  // Front steps
  for (let s = 0; s < 2; s += 1) {
    const st = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.22, 0.55)), whiteStoneMat);
    st.position.set(0, 0.11 + s * 0.22, 2.55 - s * 0.4);
    sala.add(st);
  }

  // Carved wooden columns with crimson ribbons
  const colPts: ReadonlyArray<[number, number]> = [
    [-3.9, 1.35],
    [-1.95, 1.35],
    [1.95, 1.35],
    [3.9, 1.35],
    [-3.9, -1.25],
    [-1.95, -1.25],
    [1.95, -1.25],
    [3.9, -1.25],
  ];
  colPts.forEach(([cx, cz]) => {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 2.85, 10)), crimsonMat);
    col.position.set(cx, 1.86, cz);
    col.castShadow = true;
    sala.add(col);
    const ring = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.16, 0.22, 10)), goldMat);
    ring.position.set(cx, 3.2, cz);
    sala.add(ring);
  });

  // Back shrine wall & Golden Rice Goddess / Preah Mae Offering Altar
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.6, 2.3, 0.22)), crimsonMat);
  backWall.position.set(0, 1.6, -1.35);
  sala.add(backWall);

  const altarBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.72, 1.15)), goldMat);
  altarBase.position.set(0, 0.8, -0.55);
  sala.add(altarBase);

  const lotusSeat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.34, 0.22, 14)), trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.55 })));
  lotusSeat.position.set(0, 1.26, -0.55);
  sala.add(lotusSeat);

  // Golden Statue of Gratitude (Preah Mae / Buddha emblem)
  const statueBody = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.36, 0.92, 12)), goldMat);
  statueBody.position.set(0, 1.75, -0.55);
  const statueHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 12, 10)), goldMat);
  statueHead.position.set(0, 2.28, -0.55);
  const statueAura = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.58, 0.045, 8, 28)), goldMat);
  statueAura.position.set(0, 1.95, -0.78);
  sala.add(statueBody, statueHead, statueAura);

  // Glowing altar candlelight
  const altarLight = new THREE.PointLight(0xfde047, 1.6, 8);
  altarLight.position.set(0, 2.0, 0.35);
  sala.add(altarLight);

  // Offering bowls of fresh paddy, bananas & incense
  for (const bx of [-0.95, 0.95]) {
    const bowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.14, 0.18, 12)), goldMat);
    bowl.position.set(bx, 1.24, -0.45);
    const riceMound = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.18, 10)), paddyMat);
    riceMound.position.set(bx, 1.38, -0.45);
    sala.add(bowl, riceMound);
  }

  // Tiered golden-orange Khmer roof
  const roofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.38, metalness: 0.25 }));
  const r1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(6.5, 1.55, 4)), roofMat);
  r1.rotation.y = Math.PI / 4;
  r1.scale.set(1.18, 1, 0.65);
  r1.position.y = 4.08;
  r1.castShadow = true;
  sala.add(r1);
  const r2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(4.1, 1.45, 4)), goldMat);
  r2.rotation.y = Math.PI / 4;
  r2.scale.set(1.12, 1, 0.68);
  r2.position.y = 5.15;
  r2.castShadow = true;
  sala.add(r2);
  const spire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.36, 1.85, 8)), goldMat);
  spire.position.y = 6.55;
  sala.add(spire);

  // Swaying golden lanterns hung from pavilion eaves
  const lanterns: THREE.Group[] = [];
  for (let i = -3; i <= 3; i += 2) {
    const lg = new THREE.Group();
    lg.position.set(i * 1.15, 3.22, 1.48);
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 4)), darkWoodMat);
    cord.position.y = -0.16;
    const bulb = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.18, 10, 10)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.65,
          roughness: 0.35,
        })
      )
    );
    bulb.scale.set(0.95, 1.25, 0.95);
    bulb.position.y = -0.45;
    lg.add(cord, bulb);
    sala.add(lg);
    lanterns.push(lg);
  }

  // Flanking Buddhist flags
  const flagMeshes: THREE.Mesh[] = [];
  for (const fx of [-5.2, 5.2]) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 4.9, 8)), goldMat);
    pole.position.set(fx, 2.45, 1.4);
    const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 8, 8)), goldMat);
    orb.position.set(fx, 4.95, 1.4);
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.38, 0.88, 5, 2)), flagMat);
    flag.position.set(fx + (fx < 0 ? -0.7 : 0.7), 4.35, 1.4);
    sala.add(pole, orb, flag);
    flagMeshes.push(flag);
  }

  // Rising incense smoke puffs from altar
  const incensePuffs: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const smokeGeo = trackGeo(new THREE.SphereGeometry(0.14, 7, 7));
  for (let i = 0; i < 6; i += 1) {
    const sm = new THREE.Mesh(
      smokeGeo,
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.32, depthWrite: false }))
    );
    sala.add(sm);
    incensePuffs.push({ mesh: sm, phase: i / 6 });
  }

  group.add(sala);

  registerAnchor(
    "bdl_sala",
    "រោងបុណ្យដារលាន & រានថ្វាយព្រះមេ",
    "ថ្វាយបង្គំដឹងគុណព្រះមេ & អាទិទេព",
    "bridge",
    0,
    -9.2,
    2.4,
    (t) => boost("bdl_sala", t + 3.2)
  );

  // 5. Towering Golden Harvest Paddy Rice Heaps (ភ្នំស្រូវទើបច្រូតកាត់) & Rice Sheaves
  const buildRiceHeap = (x: number, z: number, scale = 1, id: string): void => {
    const hg = new THREE.Group();
    hg.position.set(x, 0, z);
    hg.scale.setScalar(scale);

    // Woven bamboo mat beneath the paddy heap
    const mat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.68, 1.72, 0.04, 24)), bambooMat);
    mat.position.y = 0.02;
    mat.receiveShadow = true;
    hg.add(mat);

    // Mound of glistening golden harvested rice grain
    const heap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.42, 1.55, 22)), paddyMat);
    heap.position.y = 0.8;
    heap.castShadow = true;
    heap.receiveShadow = true;
    hg.add(heap);

    // Mini auspicious pennant stuck proudly into peak of rice mound
    const pStick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.025, 0.85, 6)), goldMat);
    pStick.position.y = 1.82;
    const pFlag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.45, 0.28)), crimsonMat);
    pFlag.position.set(0.24, 2.05, 0);
    hg.add(pStick, pFlag);
    flagMeshes.push(pFlag);

    // Tied rice sacks & winnowing basket next to mound
    for (let s = 0; s < 3; s += 1) {
      const sack = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.2, 0.34, 6, 10)), bambooMat);
      sack.position.set(-1.15 + s * 0.42, 0.36, 1.15 - (s % 2) * 0.18);
      sack.rotation.z = s === 2 ? 0.35 : 0.08;
      sack.castShadow = true;
      hg.add(sack);
    }

    const basket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.26, 0.12, 14)), bambooMat);
    basket.position.set(1.18, 0.08, 0.85);
    hg.add(basket);
    const bGrain = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.12, 12)), paddyMat);
    bGrain.position.set(1.18, 0.16, 0.85);
    hg.add(bGrain);

    group.add(hg);
    registerAnchor(
      id,
      "ភ្នំស្រូវបញ្ចប់ការប្រមូលផល",
      "គយគន់ភោគផលស្រូវមាសដ៏បរិបូរណ៍",
      "grass",
      x,
      z,
      1.45,
      (t) => boost(id, t + 2.8)
    );
  };

  buildRiceHeap(-3.9, -4.8, 1.05, "bdl_rice_heap_l");
  buildRiceHeap(3.9, -4.8, 1.0, "bdl_rice_heap_r");

  // 6. Traditional Khmer Wooden Harvest Ox-Cart (រទេះគោដឹកស្រូវ) at (4.45, 0, -2.05)
  const cartGroup = new THREE.Group();
  cartGroup.position.set(4.45, 0, -2.05);
  cartGroup.rotation.y = -0.58;

  const wheelGeo = trackGeo(new THREE.TorusGeometry(0.54, 0.06, 8, 20));
  for (const wx of [-0.72, 0.72]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.56, 0);
    const rim = new THREE.Mesh(wheelGeo, darkWoodMat);
    rim.rotation.y = Math.PI / 2;
    rim.castShadow = true;
    wg.add(rim);
    const hub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 10)), goldMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    for (let sp = 0; sp < 8; sp += 1) {
      const spoke = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 1.04, 6)), bambooMat);
      spoke.rotation.x = (sp / 8) * Math.PI;
      wg.add(spoke);
    }
    cartGroup.add(wg);
  }
  const bed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.22, 0.14, 2.05)), darkWoodMat);
  bed.position.y = 0.64;
  bed.castShadow = true;
  cartGroup.add(bed);
  // Side wooden rails
  for (const sx of [-0.58, 0.58]) {
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.48, 1.95)), bambooMat);
    rail.position.set(sx, 0.9, 0);
    cartGroup.add(rail);
  }
  // Golden rice sheaves piled proudly in the ox-cart!
  for (let i = 0; i < 6; i += 1) {
    const sheaf = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.18, 0.72, 6, 8)), strawMat);
    sheaf.rotation.x = Math.PI * 0.5;
    sheaf.position.set(-0.28 + (i % 3) * 0.28, 0.98 + Math.floor(i / 3) * 0.22, -0.1 + (i % 2) * 0.16);
    cartGroup.add(sheaf);
  }
  // Curved forward cart shafts
  for (const sx of [-0.36, 0.36]) {
    const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 1.65, 6)), darkWoodMat);
    shaft.rotation.x = Math.PI * 0.44;
    shaft.position.set(sx, 0.48, 1.55);
    cartGroup.add(shaft);
  }
  group.add(cartGroup);

  registerAnchor(
    "bdl_ox_cart",
    "រទេះគោដឹកស្រូវ",
    "រទេះគោបុរាណខ្មែរដឹកកណ្ដាប់ស្រូវពេញៗ",
    "rock",
    4.45,
    -2.05,
    1.35,
    (t) => boost("bdl_ox_cart", t + 2.8)
  );

  // 7. Ornate Khmer Ceremony Signboard at (-4.35, 0, -1.75)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-4.35, 0, -1.75);
  boardGroup.rotation.y = 0.42;

  for (const px of [-1.05, 1.05]) {
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.75, 10)), crimsonMat);
    post.position.set(px, 1.38, 0);
    post.castShadow = true;
    boardGroup.add(post);
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.32, 8)), goldMat);
    cap.position.set(px, 2.86, 0);
    boardGroup.add(cap);
  }
  const boardFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.58, 1.72, 0.14)), goldMat);
  boardFrame.position.set(0, 1.78, 0);
  boardFrame.castShadow = true;
  const boardFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.38, 1.54)),
    trackMat(new THREE.MeshBasicMaterial({ map: boardTex }))
  );
  boardFace.position.set(0, 1.78, 0.08);
  const boardRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.9, 0.56, 4)), roofMat);
  boardRoof.rotation.y = Math.PI / 4;
  boardRoof.scale.set(1.2, 1, 0.48);
  boardRoof.position.set(0, 2.94, 0);
  boardGroup.add(boardFrame, boardFace, boardRoof);
  group.add(boardGroup);

  registerAnchor(
    "bdl_board",
    "ក្ដារបុណ្យដារលាន",
    "អានអត្ថន័យបុណ្យបញ្ចប់ការប្រមូលផល",
    "rock",
    -4.35,
    -1.75,
    1.15,
    (t) => boost("bdl_board", t + 2.8)
  );

  // 8. Lotus Blessing Pond at (4.55, 0, 1.85) — matching terrain resolver
  const pondGroup = new THREE.Group();
  pondGroup.position.set(4.55, 0, 1.85);
  const pondRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.36, 0.14, 12, 36)), whiteStoneMat);
  pondRim.rotation.x = Math.PI / 2;
  pondRim.position.y = 0.08;
  pondGroup.add(pondRim);

  const pondWater = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.32, 32)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        roughness: 0.16,
        metalness: 0.42,
        emissive: 0x0369a1,
        emissiveIntensity: 0.22,
      })
    )
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.y = 0.07;
  pondGroup.add(pondWater);

  const lotuses: Array<{ mesh: THREE.Group; phase: number; r: number }> = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const r = 0.42 + (i % 2) * 0.44;
    const lg = new THREE.Group();
    const pad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 14)), leafSunMat);
    const bloom = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.12, 0.14, 7)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0xf9a8d4 : 0xfffbeb,
          emissive: i % 2 === 0 ? 0xbe185d : 0xfde047,
          emissiveIntensity: 0.22,
        })
      )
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
    "bdl_lotus_pond",
    "ស្រះឈូកមង្គល",
    "គយគន់ផ្កាឈូកក្នុងពិធីបុណ្យដារលាន",
    "water",
    4.55,
    1.85,
    1.35,
    (t) => boost("bdl_lotus_pond", t + 3.0)
  );

  // 9. LARGE LIVELY CROWD OF VILLAGERS & SPECTATORS (មនុស្សម្នាជាច្រើន — 74+ figures!)
  const villagers: VillagerRig[] = [];
  const shirtPalette = [
    0xfff7ed, 0xfef3c7, 0xdc2626, 0xea580c, 0x0284c7,
    0x10b981, 0xec4899, 0x7c3aed, 0xf59e0b, 0x0d9488,
  ];
  const sampotPalette = [
    0x1e293b, 0x7f1d1d, 0x1e3a8a, 0x065f46, 0x701a75,
    0x92400e, 0x334155,
  ];
  const shirtMats = shirtPalette.map((c) => trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 })));
  const sampotMats = sampotPalette.map((c) => trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.72 })));
  const hairDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 }));

  const vTorsoGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.135, 0.44, 7));
  const vSkirtGeo = trackGeo(new THREE.CylinderGeometry(0.15, 0.19, 0.56, 7));
  const vHeadGeo = trackGeo(new THREE.SphereGeometry(0.138, 8, 8));
  const vHairGeo = trackGeo(new THREE.SphereGeometry(0.142, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58));
  const vArmGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.034, 0.36, 6));
  const vSheafGeo = trackGeo(new THREE.CapsuleGeometry(0.055, 0.28, 5, 6));

  const poses: ReadonlyArray<VillagerRig["pose"]> = ["sampeah", "cheer", "clap", "hold_rice"];

  const spawnVillager = (
    x: number,
    y: number,
    z: number,
    yaw: number,
    idx: number,
    inPavilion = false,
    scale = 1,
    isMonk = false
  ): void => {
    const vg = new THREE.Group();
    vg.position.set(x, y, z);
    vg.rotation.y = yaw;
    vg.scale.setScalar(scale);

    const topMat = isMonk ? saffronMat : shirtMats[(idx * 3) % shirtMats.length];
    const botMat = isMonk ? saffronMat : sampotMats[idx % sampotMats.length];

    const skirt = new THREE.Mesh(vSkirtGeo, botMat);
    skirt.position.y = 0.28;
    const torso = new THREE.Mesh(vTorsoGeo, topMat);
    torso.position.y = 0.72;
    torso.castShadow = idx % 3 === 0;

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.08, 0);
    const head = new THREE.Mesh(vHeadGeo, idx % 2 === 0 ? skinMat : skinDarkMat);
    headPivot.add(head);
    if (!isMonk) {
      const hair = new THREE.Mesh(vHairGeo, hairDarkMat);
      hair.position.y = 0.02;
      headPivot.add(hair);
    }

    const armL = new THREE.Group();
    armL.position.set(-0.19, 0.89, 0);
    const aL = new THREE.Mesh(vArmGeo, topMat);
    aL.position.y = -0.17;
    armL.add(aL);

    const armR = new THREE.Group();
    armR.position.set(0.19, 0.89, 0);
    const aR = new THREE.Mesh(vArmGeo, topMat);
    aR.position.y = -0.17;
    armR.add(aR);

    const pose = isMonk ? "sampeah" : poses[idx % poses.length];
    if (pose === "hold_rice") {
      const rice = new THREE.Mesh(vSheafGeo, strawMat);
      rice.position.set(0, -0.25, 0.14);
      rice.rotation.x = 0.3;
      armR.add(rice);
    }

    vg.add(skirt, torso, headPivot, armL, armR);
    group.add(vg);

    villagers.push({
      group: vg,
      armL,
      armR,
      head: headPivot,
      baseY: y,
      phase: idx * 0.63,
      pose,
      inPavilion,
    });
  };

  let vIdx = 0;
  // Left crowd gathered under the giant sacred tree & beside left rice heap (3 staggered rows)
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 9; i += 1) {
      const z = -3.8 + i * 0.92 + (row % 2) * 0.22;
      const x = -5.85 - row * 0.88 - Math.sin(i * 1.3) * 0.15;
      if (Math.hypot(x - -8.4, z - -5.8) < 1.3) continue;
      if (Math.hypot(x - -4.35, z - -1.75) < 1.25) continue;
      const yaw = Math.PI * 0.5 + Math.atan2(-2.2 - z, -x) * 0.38;
      const scale = i % 5 === 0 ? 0.72 : 0.94 + (vIdx % 3) * 0.05;
      spawnVillager(x, 0, z, yaw, vIdx, false, scale, false);
      vIdx += 1;
    }
  }

  // Right crowd gathered near the ox-cart, right rice heap & pond edge (3 staggered rows)
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 9; i += 1) {
      const z = -3.8 + i * 0.94 + (row % 2) * 0.22;
      const x = 6.05 + row * 0.88 + Math.cos(i * 1.2) * 0.15;
      if (Math.hypot(x - 4.55, z - 1.85) < 1.85) continue;
      if (Math.hypot(x - 4.45, z - -2.05) < 1.55) continue;
      const yaw = -Math.PI * 0.5 - Math.atan2(-2.2 - z, x) * 0.36;
      const scale = i % 6 === 1 ? 0.74 : 0.95 + (vIdx % 3) * 0.04;
      spawnVillager(x, 0, z, yaw, vIdx, false, scale, false);
      vIdx += 1;
    }
  }

  // Back flank villagers gathered beneath both rear giant trees
  for (let i = 0; i < 16; i += 1) {
    const leftSide = i < 8;
    const li = leftSide ? i : i - 8;
    const x = leftSide ? -5.8 - li * 0.65 : 5.8 + li * 0.65;
    const z = -7.0 - (li % 2) * 0.75;
    if (Math.hypot(x - -8.4, z - -5.8) < 1.35) continue;
    if (Math.hypot(x - 8.6, z - -5.9) < 1.35) continue;
    spawnVillager(x, 0, z, leftSide ? 0.45 : -0.45, vIdx, false, 0.96, false);
    vIdx += 1;
  }

  // Monks & respected elders gathered on the Merit Pavilion terrace!
  const monkXs = [-3.3, -2.55, -1.75, 1.75, 2.55, 3.3];
  monkXs.forEach((mx, mi) => {
    spawnVillager(mx, 0.44, -9.15 + (mi % 2) * 0.25, 0, vIdx, true, 0.96, mi < 4);
    vIdx += 1;
  });

  registerAnchor(
    "bdl_crowd",
    "អ្នកភូមិ & មហាជនកុះករ",
    "មនុស្សម្នាជាច្រើនជួបជុំថ្វាយបង្គំ & អបអរផលស្រូវ",
    "wildlife",
    -6.8,
    0.2,
    2.2,
    (t) => boost("bdl_crowd", t + 3.8)
  );

  // 10. Floating golden harvest chaff motes, drifting blossom petals & white doves
  const petals: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number; speed: number }> = [];
  const petalCols = [0xfde047, 0xfef3c7, 0xfb923c, 0xf9a8d4];
  for (let i = 0; i < 22; i += 1) {
    const p = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.12, 0.085)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: petalCols[i % petalCols.length],
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
      )
    );
    const bx = ((i * 3.1) % 14) - 7;
    const bz = ((i * 2.3) % 10) - 6.5;
    p.position.set(bx, 1.2 + (i % 6) * 0.65, bz);
    group.add(p);
    petals.push({ mesh: p, baseX: bx, baseZ: bz, phase: i * 0.88, speed: 0.42 + (i % 4) * 0.12 });
  }

  const doves: Array<{ grp: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; r: number; h: number; phase: number }> = [];
  const doveMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }));
  const doveBodyGeo = trackGeo(new THREE.SphereGeometry(0.11, 8, 8));
  const doveWingGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.02, 0.14));
  for (let i = 0; i < 5; i += 1) {
    const dg = new THREE.Group();
    const body = new THREE.Mesh(doveBodyGeo, doveMat);
    body.scale.set(0.85, 0.7, 1.55);
    const wingL = new THREE.Mesh(doveWingGeo, doveMat);
    wingL.position.set(-0.18, 0.02, 0);
    const wingR = new THREE.Mesh(doveWingGeo, doveMat);
    wingR.position.set(0.18, 0.02, 0);
    dg.add(body, wingL, wingR);
    group.add(dg);
    doves.push({ grp: dg, wingL, wingR, r: 6.2 + i * 0.75, h: 7.4 + (i % 3) * 0.9, phase: (i / 5) * Math.PI * 2 });
  }

  const update = (timeSec: number): void => {
    const salaBoost = isBoosted("bdl_sala", timeSec) ? 1.8 : 1.0;
    const crowdBoost = isBoosted("bdl_crowd", timeSec) ? 1.9 : 1.0;
    const treeBoost = isBoosted("bdl_sacred_tree", timeSec) ? 1.6 : 1.0;

    // Gentle breeze swaying giant tree canopies
    for (let i = 0; i < giantCanopies.length; i += 1) {
      const gc = giantCanopies[i];
      gc.grp.rotation.z = Math.sin(timeSec * 0.95 * treeBoost + gc.phase) * 0.026 * treeBoost;
      gc.grp.rotation.x = Math.cos(timeSec * 0.72 + gc.phase) * 0.018;
    }

    // Aura rotation & warm altar glow
    statueAura.rotation.z = timeSec * 0.4 * salaBoost;
    altarLight.intensity = (1.6 + Math.sin(timeSec * 2.5) * 0.3) * salaBoost;

    // Swaying lanterns & flags
    for (let i = 0; i < lanterns.length; i += 1) {
      lanterns[i].rotation.z = Math.sin(timeSec * 1.8 + i * 1.1) * 0.1;
    }
    for (let i = 0; i < flagMeshes.length; i += 1) {
      flagMeshes[i].rotation.y = Math.sin(timeSec * 2.3 + i * 1.2) * 0.24;
    }

    // Rising incense smoke
    for (let i = 0; i < incensePuffs.length; i += 1) {
      const sm = incensePuffs[i];
      const u = (timeSec * 0.25 + sm.phase) % 1;
      sm.mesh.position.set(
        Math.sin(timeSec * 1.6 + i) * 0.14 * u,
        1.25 + u * 1.9,
        -0.35 + Math.cos(timeSec * 1.3 + i) * 0.08 * u
      );
      sm.mesh.scale.setScalar(0.7 + u * 1.8);
      (sm.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.34;
    }

    // Animated crowd of 70+ joyful villagers & monks
    for (let i = 0; i < villagers.length; i += 1) {
      const v = villagers[i];
      const t = timeSec * (v.inPavilion ? 1.1 : 2.1 * crowdBoost) + v.phase;
      if (v.pose === "sampeah") {
        v.armL.rotation.x = -1.25;
        v.armR.rotation.x = -1.25;
        v.armL.rotation.z = -0.35;
        v.armR.rotation.z = 0.35;
        v.head.rotation.x = 0.08 + Math.sin(t * 0.9) * 0.12;
      } else if (v.pose === "cheer") {
        v.armR.rotation.x = -2.05 + Math.sin(t * 2.0) * 0.32;
        v.armL.rotation.x = -0.35 + Math.cos(t * 1.4) * 0.15;
        v.group.position.y = v.baseY + Math.max(0, Math.sin(t * 2.2)) * 0.055;
      } else if (v.pose === "clap") {
        v.armL.rotation.x = -1.05;
        v.armR.rotation.x = -1.05;
        v.armL.rotation.z = -0.24 + Math.sin(t * 3.6) * 0.16;
        v.armR.rotation.z = 0.24 - Math.sin(t * 3.6) * 0.16;
      } else {
        v.armR.rotation.x = -0.62 + Math.sin(t * 1.1) * 0.14;
        v.armL.rotation.x = -0.25;
        v.head.rotation.y = Math.sin(t * 0.7) * 0.2;
      }
    }

    // Drifting clouds
    for (let i = 0; i < clouds.length; i += 1) {
      const cl = clouds[i];
      cl.grp.position.x = cl.baseX + Math.sin(timeSec * cl.speed * 0.35 + cl.phase) * 3.2;
    }

    // Drifting lotuses
    for (let i = 0; i < lotuses.length; i += 1) {
      const l = lotuses[i];
      const a = l.phase + timeSec * 0.14;
      l.mesh.position.set(
        Math.cos(a) * l.r,
        0.085 + Math.sin(timeSec * 1.6 + i) * 0.014,
        Math.sin(a) * l.r
      );
    }

    // Falling golden blossom petals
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

    // Circling white doves overhead
    for (let i = 0; i < doves.length; i += 1) {
      const dv = doves[i];
      const a = timeSec * 0.38 + dv.phase;
      dv.grp.position.set(
        Math.cos(a) * dv.r,
        dv.h + Math.sin(timeSec * 1.3 + dv.phase) * 0.35,
        -4.5 + Math.sin(a) * (dv.r * 0.55)
      );
      dv.grp.rotation.y = -a + Math.PI;
      const flap = Math.sin(timeSec * 8.2 + dv.phase * 2) * 0.5;
      dv.wingL.rotation.z = flap;
      dv.wingR.rotation.z = -flap;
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
