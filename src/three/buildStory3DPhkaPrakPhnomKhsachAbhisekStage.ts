import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerPhkaPrakPhnomKhsachAbhisekController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface MeritAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

function createMeritCourtyardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#8a683a";
    ctx.fillRect(0, 0, 512, 512);
    // Warm golden-amber afternoon sandstone tiles
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#f3dfba" : "#e3c591";
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }
    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 236, col: "#7f1d1d" },
      { r: 220, col: "#facc15" },
      { r: 204, col: "#fffbeb" },
      { r: 152, col: "#b45309" },
      { r: 138, col: "#fde047" },
      { r: 124, col: "#fef3c7" },
      { r: 66, col: "#d97706" },
      { r: 46, col: "#fffbeb" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    // 16-petal golden sacred lotus & consecration mandala
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 16; i += 1) {
      ctx.save();
      ctx.rotate((i / 16) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.quadraticCurveTo(16, -88, 0, -120);
      ctx.quadraticCurveTo(-16, -88, 0, -46);
      ctx.fillStyle = i % 2 === 0 ? "rgba(217, 119, 6, 0.72)" : "rgba(250, 204, 21, 0.72)";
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

function createMeritGroundTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#486b35";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i += 1) {
      const x = (i * 211) % 512;
      const y = (i * 337) % 512;
      ctx.fillStyle = i % 3 === 0 ? "#5b8242" : i % 3 === 1 ? "#3b592c" : "#6c8c4a";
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

function createSandTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#e6c37a";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i += 1) {
      const x = (i * 197) % 256;
      const y = (i * 149) % 256;
      ctx.fillStyle = i % 3 === 0 ? "#f5dfa6" : i % 3 === 1 ? "#d4ab5c" : "#c79a4a";
      ctx.fillRect(x, y, 2 + (i % 3), 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createMeritSignboardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#7c2d12");
    grad.addColorStop(1, "#3b0a0a");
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
    ctx.font = "bold 40px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("បុណ្យផ្កាប្រាក់ · ពូនភ្នំខ្សាច់", 384, 108);
    ctx.font = "bold 38px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("និងអភិសេកព្រះពុទ្ធរូប", 384, 162);

    ctx.fillStyle = "#fed7aa";
    ctx.font = "bold 26px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("ពិធីបុណ្យកុសលសាមគ្គីនៅវត្តអារាមខ្មែរ", 384, 218);

    ctx.strokeStyle = "rgba(250,204,21,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 248);
    ctx.lineTo(672, 248);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fffbeb";
    ctx.font = "bold 28px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("• ដង្ហែដើមផ្កាប្រាក់កសាងវត្តអារាម", 98, 306);
    ctx.fillText("• ពូនភ្នំខ្សាច់វាលុកចេតិយ & ទង់ពណ៌", 98, 364);
    ctx.fillText("• អភិសេកព្រះពុទ្ធរូប & ប្រោះទឹកមន្ត", 98, 422);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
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

export function buildKhmerPhkaPrakPhnomKhsachAbhisekStage(
  group: THREE.Group,
  _helpers: KhmerMarketStageHelpers
): KhmerPhkaPrakPhnomKhsachAbhisekController {
  const textures: THREE.CanvasTexture[] = [];
  const trackTex = (t: THREE.CanvasTexture): THREE.CanvasTexture => {
    textures.push(t);
    return t;
  };

  const courtyardTex = trackTex(createMeritCourtyardTex());
  const groundTex = trackTex(createMeritGroundTex());
  const sandTex = trackTex(createSandTex());
  const boardTex = trackTex(createMeritSignboardTex());
  const flagTex = trackTex(createBuddhistFlagTex());

  const anchors: MeritAnchor[] = [];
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

  // Common materials
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.25,
    metalness: 0.72,
    emissive: 0x92400e,
    emissiveIntensity: 0.28,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.52,
    metalness: 0.14,
  });
  const saffronMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.58,
    emissive: 0x9a3412,
    emissiveIntensity: 0.18,
  });
  const whiteStoneMat = new THREE.MeshStandardMaterial({
    color: 0xfdf8ee,
    roughness: 0.65,
    metalness: 0.05,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x451a03,
    roughness: 0.78,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x2f6d2c,
    roughness: 0.72,
  });
  const sandMat = new THREE.MeshStandardMaterial({
    map: sandTex,
    roughness: 0.92,
    metalness: 0.02,
  });

  // 1. Temple lawn & open golden-hour mandala courtyard
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(48, 48),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  group.add(ground);

  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.55, 0.12, 48),
    new THREE.MeshStandardMaterial({ map: courtyardTex, roughness: 0.56, metalness: 0.1 })
  );
  plaza.position.set(0, 0, -0.2);
  plaza.receiveShadow = true;
  group.add(plaza);

  const plazaRim = new THREE.Mesh(new THREE.TorusGeometry(4.42, 0.08, 12, 64), goldMat);
  plazaRim.rotation.x = Math.PI / 2;
  plazaRim.position.set(0, 0.07, -0.2);
  group.add(plazaRim);

  // 2. Radiant golden-hour ceremony sun disc with double halos
  const sunGroup = new THREE.Group();
  sunGroup.position.set(-6.8, 12.2, -26);
  const sunCore = new THREE.Mesh(
    new THREE.CircleGeometry(2.3, 36),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
  );
  sunGroup.add(sunCore);
  const sunHalo1 = new THREE.Mesh(
    new THREE.CircleGeometry(3.7, 36),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.3, depthWrite: false })
  );
  sunHalo1.position.z = -0.05;
  sunGroup.add(sunHalo1);
  const sunHalo2 = new THREE.Mesh(
    new THREE.CircleGeometry(5.6, 36),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.16, depthWrite: false })
  );
  sunHalo2.position.z = -0.1;
  sunGroup.add(sunHalo2);
  group.add(sunGroup);

  // 3. Festive Khmer Vihear sanctuary + Buddhist flags + overhead pennants
  const vihear = new THREE.Group();
  vihear.position.set(0, 0, -9.2);
  const vBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.85, 4.4), whiteStoneMat);
  vBase.position.y = 0.42;
  vBase.receiveShadow = true;
  vihear.add(vBase);
  const vStep1 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.35, 1.3), whiteStoneMat);
  vStep1.position.set(0, 0.25, 2.55);
  vihear.add(vStep1);
  const vHall = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.2, 3.5), whiteStoneMat);
  vHall.position.y = 2.4;
  vHall.castShadow = true;
  vihear.add(vHall);
  const vDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 2.25, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, emissive: 0xf59e0b, emissiveIntensity: 0.45 })
  );
  vDoor.position.set(0, 1.95, 1.76);
  vihear.add(vDoor);
  for (let i = -2; i <= 2; i += 1) {
    if (i === 0) continue;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.25, 12), goldMat);
    col.position.set(i * 1.35, 2.42, 1.98);
    vihear.add(col);
  }
  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(4.9, 2.15, 4), crimsonMat);
  roof1.rotation.y = Math.PI / 4;
  roof1.position.y = 4.95;
  roof1.scale.set(1.22, 1, 0.78);
  vihear.add(roof1);
  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.85, 4), crimsonMat);
  roof2.rotation.y = Math.PI / 4;
  roof2.position.y = 6.05;
  roof2.scale.set(1.16, 1, 0.74);
  vihear.add(roof2);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.55, 8), goldMat);
  spire.position.y = 7.8;
  vihear.add(spire);
  group.add(vihear);

  const flagMeshes: THREE.Mesh[] = [];
  const flagMat = new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.6 });
  for (const fx of [-4.6, 4.6]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 5.2, 8), goldMat);
    pole.position.set(fx, 2.6, -7.2);
    group.add(pole);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.96, 6, 1), flagMat);
    flag.position.set(fx + (fx < 0 ? 0.78 : -0.78), 4.55, -7.2);
    group.add(flag);
    flagMeshes.push(flag);
  }

  // Overhead triangular pennant garlands across the courtyard
  const pennantColors = [0xef4444, 0xfacc15, 0x3b82f6, 0x22c55e, 0xf97316, 0xec4899];
  const overheadPennants: THREE.Mesh[] = [];
  const pennantStrings: ReadonlyArray<{ x1: number; z1: number; x2: number; z2: number; y: number }> = [
    { x1: -4.6, z1: -7.2, x2: 4.6, z2: -7.2, y: 4.75 },
    { x1: -4.3, z1: -1.75, x2: 4.1, z2: -2.05, y: 4.25 },
  ];
  pennantStrings.forEach((ps, si) => {
    const count = 12;
    for (let i = 0; i < count; i += 1) {
      const u = (i + 0.5) / count;
      const x = ps.x1 + (ps.x2 - ps.x1) * u;
      const z = ps.z1 + (ps.z2 - ps.z1) * u;
      const sag = Math.sin(u * Math.PI) * 0.65;
      const pen = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.42, 3),
        new THREE.MeshStandardMaterial({
          color: pennantColors[(i + si * 2) % pennantColors.length],
          roughness: 0.55,
          side: THREE.DoubleSide,
        })
      );
      pen.rotation.x = Math.PI;
      pen.position.set(x, ps.y - sag, z);
      group.add(pen);
      overheadPennants.push(pen);
    }
  });

  const vihearGlow = new THREE.PointLight(0xffcf70, 2.2, 16);
  vihearGlow.position.set(0, 4.2, -6.2);
  group.add(vihearGlow);

  registerAnchor(
    "ppk_vihear",
    "ព្រះវិហារបុណ្យកុសល",
    "ថ្វាយបង្គំព្រះសង្ឃ និងចូលរួមពិធីបុណ្យ",
    "bridge",
    0,
    -9.2,
    3.6,
    (t) => boosts.set("ppk_vihear", t + 3.0)
  );

  // 4. Ornate Khmer Signboard
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-4.35, 0, -1.75);
  boardGroup.rotation.y = 0.52;
  for (const px of [-1.05, 1.05]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.8, 10), darkWoodMat);
    post.position.set(px, 1.4, 0);
    boardGroup.add(post);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 6), goldMat);
    cap.position.set(px, 2.94, 0);
    boardGroup.add(cap);
  }
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.56, 0.14), goldMat);
  boardFrame.position.y = 2.02;
  boardGroup.add(boardFrame);
  const boardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.16, 1.4),
    new THREE.MeshBasicMaterial({ map: boardTex })
  );
  boardFace.position.set(0, 2.02, 0.08);
  boardGroup.add(boardFace);
  const boardRoof = new THREE.Mesh(new THREE.ConeGeometry(1.78, 0.65, 4), crimsonMat);
  boardRoof.rotation.y = Math.PI / 4;
  boardRoof.scale.set(1.22, 1, 0.42);
  boardRoof.position.y = 3.08;
  boardGroup.add(boardRoof);
  group.add(boardGroup);

  registerAnchor(
    "ppk_board",
    "ក្ដារបុណ្យផ្កាប្រាក់ ពូនភ្នំខ្សាច់ & អភិសេកព្រះពុទ្ធរូប",
    "អានអត្ថន័យពិធីបុណ្យកុសលធំៗទាំង ៣",
    "rock",
    -4.35,
    -1.75,
    1.15,
    (t) => boosts.set("ppk_board", t + 3.0)
  );

  // 5. Golden Seated Buddha Statue Consecration Altar (អភិសេកព្រះពុទ្ធរូប)
  const abhisekGroup = new THREE.Group();
  abhisekGroup.position.set(4.1, 0, -2.05);
  abhisekGroup.rotation.y = -0.5;

  // Multi-tiered crimson & gold lotus throne (បល្ល័ង្ក)
  const throneBase = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.34, 12), whiteStoneMat);
  throneBase.position.y = 0.17;
  abhisekGroup.add(throneBase);
  const throneMid = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.42, 12), crimsonMat);
  throneMid.position.y = 0.55;
  abhisekGroup.add(throneMid);
  const throneRim = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.92, 0.16, 16), goldMat);
  throneRim.position.y = 0.84;
  abhisekGroup.add(throneRim);

  // Lotus petal ring around the Buddha seat
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.34, 5),
      new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.42, emissive: 0x9d174d, emissiveIntensity: 0.18 })
    );
    petal.position.set(Math.cos(a) * 0.78, 0.96, Math.sin(a) * 0.78);
    petal.rotation.z = -Math.cos(a) * 0.45;
    petal.rotation.x = Math.sin(a) * 0.45;
    abhisekGroup.add(petal);
  }

  // Radiant golden seated Buddha statue (ព្រះពុទ្ធរូប)
  const buddha = new THREE.Group();
  buddha.position.y = 0.96;
  const crossedLegs = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.24, 18), goldMat);
  crossedLegs.scale.set(1.22, 1, 0.88);
  crossedLegs.position.y = 0.12;
  buddha.add(crossedLegs);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.62, 14), goldMat);
  torso.position.y = 0.52;
  buddha.add(torso);
  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.18, 0.28), goldMat);
  shoulders.position.y = 0.76;
  buddha.add(shoulders);
  const lapHands = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), goldMat);
  lapHands.scale.set(1.4, 0.6, 0.85);
  lapHands.position.set(0, 0.28, 0.28);
  buddha.add(lapHands);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 10), goldMat);
  neck.position.y = 0.88;
  buddha.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), goldMat);
  head.scale.set(0.92, 1.08, 0.96);
  head.position.y = 1.12;
  buddha.add(head);
  const ushnisha = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 10), goldMat);
  ushnisha.position.y = 1.44;
  buddha.add(ushnisha);
  // Subtle halo arch behind Buddha
  const haloArch = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 10, 32), goldMat);
  haloArch.position.set(0, 1.05, -0.26);
  buddha.add(haloArch);
  abhisekGroup.add(buddha);

  // Two counter-rotating radiant aura rings behind the Buddha statue
  const auraRingOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.03, 10, 40),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.78 })
  );
  auraRingOuter.position.set(0, 2.02, -0.32);
  abhisekGroup.add(auraRingOuter);
  const auraRingInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.024, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.65 })
  );
  auraRingInner.position.set(0, 2.02, -0.3);
  abhisekGroup.add(auraRingInner);

  // Ceremonial 5-tier golden royal parasol (ឆត្រមាស) over the Buddha
  const parasolPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 3.85, 10), goldMat);
  parasolPole.position.set(0, 1.92, -0.62);
  abhisekGroup.add(parasolPole);
  for (let tier = 0; tier < 5; tier += 1) {
    const r = 0.74 - tier * 0.115;
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(r, 0.18, 16),
      tier % 2 === 0 ? goldMat : saffronMat
    );
    canopy.position.set(0, 3.05 + tier * 0.19, -0.15);
    abhisekGroup.add(canopy);
  }
  const parasolTip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.36, 8), goldMat);
  parasolTip.position.set(0, 4.02, -0.15);
  abhisekGroup.add(parasolTip);

  // Silver holy water consecration bowl (ផ្ដិលទឹកមន្ត) in front of altar
  const bowlPed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.42, 12), crimsonMat);
  bowlPed.position.set(0, 0.21, 1.05);
  abhisekGroup.add(bowlPed);
  const holyBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
  );
  holyBowl.position.set(0, 0.54, 1.05);
  abhisekGroup.add(holyBowl);
  const holyWater = new THREE.Mesh(
    new THREE.CircleGeometry(0.19, 16),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82 })
  );
  holyWater.rotation.x = -Math.PI / 2;
  holyWater.position.set(0, 0.55, 1.05);
  abhisekGroup.add(holyWater);

  // Golden consecration glow light
  const abhisekGlow = new THREE.PointLight(0xfde047, 2.0, 9.5);
  abhisekGlow.position.set(0, 2.4, 0.55);
  abhisekGroup.add(abhisekGlow);

  // Rising incense smoke puffs
  const incensePuffs: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  for (let i = 0; i < 6; i += 1) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7, transparent: true, opacity: 0.36, depthWrite: false })
    );
    puff.position.set(0, 0.72 + i * 0.3, 1.05);
    abhisekGroup.add(puff);
    incensePuffs.push({ mesh: puff, phase: i / 6 });
  }
  group.add(abhisekGroup);

  registerAnchor(
    "ppk_abhisek_altar",
    "ព្រះពុទ្ធរូបអភិសេក",
    "អុជធូបបួងសួង & ប្រោះទឹកមន្តអភិសេកព្រះពុទ្ធរូប",
    "rock",
    4.1,
    -2.05,
    1.25,
    (t) => boosts.set("ppk_abhisek_altar", t + 3.2)
  );

  // 6. Sacred Sand Stupa Mound Ceremony (បុណ្យពូនភ្នំខ្សាច់ / វាលុកចេតិយ)
  const sandGroup = new THREE.Group();
  sandGroup.position.set(5.85, 0, -3.05);
  const sandBase = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.48, 0.22, 24), sandMat);
  sandBase.position.y = 0.11;
  sandBase.receiveShadow = true;
  sandGroup.add(sandBase);
  const sandTier1 = new THREE.Mesh(new THREE.ConeGeometry(1.18, 1.35, 24), sandMat);
  sandTier1.position.y = 0.85;
  sandTier1.castShadow = true;
  sandGroup.add(sandTier1);
  const sandTier2 = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.92, 20), sandMat);
  sandTier2.position.y = 1.62;
  sandGroup.add(sandTier2);
  const sandTopFinial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 8), goldMat);
  sandTopFinial.position.y = 2.18;
  sandGroup.add(sandTopFinial);

  // 4 miniature corner sand stupas
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const mini = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.56, 16), sandMat);
    mini.position.set(Math.cos(a) * 1.02, 0.38, Math.sin(a) * 1.02);
    sandGroup.add(mini);
  }

  // 10 swaying colorful prayer pennants planted around the sand mountain
  const sandFlags: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.92, 6), darkWoodMat);
    stick.position.set(Math.cos(a) * 0.88, 0.72, Math.sin(a) * 0.88);
    sandGroup.add(stick);
    const tri = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.22),
      new THREE.MeshBasicMaterial({
        color: pennantColors[i % pennantColors.length],
        side: THREE.DoubleSide,
      })
    );
    tri.position.set(Math.cos(a) * 0.88 + 0.17, 1.08, Math.sin(a) * 0.88);
    sandGroup.add(tri);
    sandFlags.push(tri);
  }
  group.add(sandGroup);

  registerAnchor(
    "ppk_sand_mountain",
    "ភ្នំខ្សាច់វាលុកចេតិយ",
    "ពូនភ្នំខ្សាច់ និងដោតទង់ពណ៌បួងសួងសុំសេចក្ដីសុខ",
    "rock",
    5.85,
    -3.05,
    1.35,
    (t) => boosts.set("ppk_sand_mountain", t + 3.0)
  );

  // 7. Four Towering Swaying Money Trees (ដើមផ្កាប្រាក់)
  const moneyTreePositions: ReadonlyArray<{ x: number; z: number; scale: number }> = [
    { x: -3.15, z: -2.55, scale: 1.05 },
    { x: 3.15, z: -2.55, scale: 1.02 },
    { x: -3.35, z: 1.55, scale: 0.94 },
    { x: 2.6, z: 2.3, scale: 0.9 },
  ];
  const moneyTreeGroups: THREE.Group[] = [];
  const noteColors = [0xf59e0b, 0x10b981, 0x3b82f6, 0xec4899, 0xef4444];

  moneyTreePositions.forEach((mp, idx) => {
    const tree = new THREE.Group();
    tree.position.set(mp.x, 0, mp.z);
    tree.scale.setScalar(mp.scale);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.48, 12), crimsonMat);
    pot.position.y = 0.24;
    tree.add(pot);
    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 16), goldMat);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.48;
    tree.add(potRim);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 2.35, 10), goldMat);
    trunk.position.y = 1.6;
    tree.add(trunk);

    for (let tier = 0; tier < 3; tier += 1) {
      const y = 1.35 + tier * 0.56;
      const spread = 0.56 - tier * 0.14;
      const count = 6 - tier;
      for (let b = 0; b < count; b += 1) {
        const a = (b / count) * Math.PI * 2 + tier * 0.45 + idx * 0.3;
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, spread, 6), goldMat);
        arm.position.set(Math.cos(a) * spread * 0.5, y, Math.sin(a) * spread * 0.5);
        arm.rotation.z = Math.PI / 2;
        arm.rotation.y = -a;
        tree.add(arm);

        const rosette = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.145, 0),
          new THREE.MeshStandardMaterial({
            color: noteColors[(b + tier + idx) % noteColors.length],
            roughness: 0.35,
            metalness: 0.25,
            emissive: noteColors[(b + tier + idx) % noteColors.length],
            emissiveIntensity: 0.18,
          })
        );
        rosette.position.set(Math.cos(a) * spread, y + 0.06, Math.sin(a) * spread);
        tree.add(rosette);
      }
    }
    const topper = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldMat);
    topper.position.y = 2.95;
    tree.add(topper);
    group.add(tree);
    moneyTreeGroups.push(tree);
  });

  registerAnchor(
    "ppk_money_trees",
    "ដើមផ្កាប្រាក់",
    "ចងបច្ច័យ & ដង្ហែដើមផ្កាប្រាក់សាមគ្គីកសាងវត្ត",
    "rock",
    -3.15,
    -2.55,
    0.95,
    (t) => boosts.set("ppk_money_trees", t + 3.0)
  );

  // 8. Sacred Sunlit Bodhi Tree
  const bodhi = new THREE.Group();
  bodhi.position.set(-5.95, 0, -3.25);
  const bTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 3.3, 12), darkWoodMat);
  bTrunk.position.y = 1.65;
  bTrunk.castShadow = true;
  bodhi.add(bTrunk);
  const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.88, 12), saffronMat);
  cloth.position.y = 1.25;
  bodhi.add(cloth);
  const canopyOffsets: ReadonlyArray<[number, number, number, number]> = [
    [0, 3.9, 0, 1.85],
    [-1.15, 3.45, 0.65, 1.35],
    [1.15, 3.55, -0.55, 1.38],
    [0.25, 4.75, 0.25, 1.25],
  ];
  canopyOffsets.forEach(([ox, oy, oz, r]) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), leafMat);
    puff.position.set(ox, oy, oz);
    puff.castShadow = true;
    bodhi.add(puff);
  });
  group.add(bodhi);

  registerAnchor(
    "ppk_bodhi",
    "ដើមពោធិ៍បុណ្យកុសល",
    "ជ្រកម្លប់ និងភាវនាព្រះធម៌ក្រោមដើមពោធិ៍",
    "tree",
    -5.95,
    -3.25,
    1.15,
    (t) => boosts.set("ppk_bodhi", t + 2.8)
  );

  // 9. Sacred Consecration Lotus Pond
  const pondGroup = new THREE.Group();
  pondGroup.position.set(4.55, 0, 1.85);
  const pondRim = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.14, 12, 36), whiteStoneMat);
  pondRim.rotation.x = Math.PI / 2;
  pondRim.position.y = 0.08;
  pondGroup.add(pondRim);
  const pondWater = new THREE.Mesh(
    new THREE.CircleGeometry(1.32, 32),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.18,
      metalness: 0.42,
      emissive: 0x0369a1,
      emissiveIntensity: 0.25,
    })
  );
  pondWater.rotation.x = -Math.PI / 2;
  pondWater.position.y = 0.07;
  pondGroup.add(pondWater);

  const lotuses: Array<{ mesh: THREE.Group; phase: number; r: number }> = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const r = 0.42 + (i % 2) * 0.44;
    const lg = new THREE.Group();
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.025, 14),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 })
    );
    lg.add(pad);
    const bloom = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.14, 7),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xf9a8d4 : 0xfffbeb,
        emissive: i % 2 === 0 ? 0xbe185d : 0xfde047,
        emissiveIntensity: 0.25,
      })
    );
    bloom.rotation.x = Math.PI;
    bloom.position.y = 0.08;
    lg.add(bloom);
    lg.position.set(Math.cos(a) * r, 0.085, Math.sin(a) * r);
    pondGroup.add(lg);
    lotuses.push({ mesh: lg, phase: a, r });
  }
  group.add(pondGroup);

  registerAnchor(
    "ppk_lotus_pond",
    "ស្រះផ្កាឈូកអភិសេក",
    "គយគន់ផ្កាឈូក និងប្រោះព្រំទឹកមន្តសិរីមង្គល",
    "water",
    4.55,
    1.85,
    1.35,
    (t) => boosts.set("ppk_lotus_pond", t + 3.0)
  );

  // 10. Fluttering flower petals, rising golden motes & circling white doves
  const petals: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number; speed: number }> = [];
  const petalColors = [0xfde047, 0xf9a8d4, 0xfb923c, 0xfffbeb];
  for (let i = 0; i < 20; i += 1) {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(0.13, 0.09),
      new THREE.MeshBasicMaterial({
        color: petalColors[i % petalColors.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    const baseX = ((i * 3.17) % 14) - 7;
    const baseZ = ((i * 2.41) % 10) - 6.5;
    p.position.set(baseX, 0.8 + (i % 6) * 0.65, baseZ);
    group.add(p);
    petals.push({ mesh: p, baseX, baseZ, phase: i * 0.9, speed: 0.48 + (i % 4) * 0.14 });
  }

  const motes: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number }> = [];
  for (let i = 0; i < 14; i += 1) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.72 })
    );
    const baseX = ((i * 2.73) % 11) - 5.5;
    const baseZ = ((i * 1.93) % 7) - 4.2;
    m.position.set(baseX, 0.8 + (i % 5) * 0.5, baseZ);
    group.add(m);
    motes.push({ mesh: m, baseX, baseZ, phase: i * 1.15 });
  }

  const doves: Array<{ grp: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; r: number; h: number; phase: number }> = [];
  const doveMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  for (let i = 0; i < 4; i += 1) {
    const dg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), doveMat);
    body.scale.set(0.85, 0.7, 1.55);
    dg.add(body);
    const wingGeo = new THREE.BoxGeometry(0.32, 0.02, 0.14);
    const wingL = new THREE.Mesh(wingGeo, doveMat);
    wingL.position.set(-0.18, 0.02, 0);
    dg.add(wingL);
    const wingR = new THREE.Mesh(wingGeo, doveMat);
    wingR.position.set(0.18, 0.02, 0);
    dg.add(wingR);
    group.add(dg);
    doves.push({ grp: dg, wingL, wingR, r: 5.2 + i * 0.7, h: 6.2 + (i % 2) * 1.2, phase: (i / 4) * Math.PI * 2 });
  }

  const update = (timeSec: number): void => {
    const abhisekBoost = isBoosted("ppk_abhisek_altar", timeSec) ? 1.8 : 1.0;
    const sandBoost = isBoosted("ppk_sand_mountain", timeSec) ? 1.9 : 1.0;
    const moneyBoost = isBoosted("ppk_money_trees", timeSec) ? 1.8 : 1.0;

    // Gentle breeze on Buddhist flags & overhead pennants
    for (let i = 0; i < flagMeshes.length; i += 1) {
      flagMeshes[i].rotation.y = Math.sin(timeSec * 2.1 + i * 1.3) * 0.22;
    }
    for (let i = 0; i < overheadPennants.length; i += 1) {
      overheadPennants[i].rotation.z = Math.sin(timeSec * 2.4 + i * 0.55) * 0.16;
    }

    // Buddha statue rotating aura halos & consecration glow
    auraRingOuter.rotation.z = timeSec * 0.45 * abhisekBoost;
    auraRingInner.rotation.z = -timeSec * 0.65 * abhisekBoost;
    abhisekGlow.intensity = (1.9 + Math.sin(timeSec * 2.6) * 0.35) * abhisekBoost;

    // Rising incense puffs at consecration altar
    for (let i = 0; i < incensePuffs.length; i += 1) {
      const p = incensePuffs[i];
      const u = (timeSec * 0.24 + p.phase) % 1;
      p.mesh.position.set(
        Math.sin(timeSec * 1.8 + i) * 0.12 * u,
        0.74 + u * 2.0,
        1.05 + Math.cos(timeSec * 1.3 + i) * 0.08 * u
      );
      p.mesh.scale.setScalar(0.75 + u * 1.85);
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.36;
    }

    // Fluttering colorful pennants on the sand stupa mound
    for (let i = 0; i < sandFlags.length; i += 1) {
      sandFlags[i].rotation.y = Math.sin(timeSec * 3.1 * sandBoost + i * 0.7) * 0.32;
    }

    // Gently swaying money trees
    for (let i = 0; i < moneyTreeGroups.length; i += 1) {
      moneyTreeGroups[i].rotation.z = Math.sin(timeSec * 1.35 * moneyBoost + i * 1.4) * 0.045 * moneyBoost;
      moneyTreeGroups[i].rotation.y = Math.sin(timeSec * 0.65 + i * 0.9) * 0.06;
    }

    // Drifting lotus blossoms
    for (let i = 0; i < lotuses.length; i += 1) {
      const l = lotuses[i];
      const a = l.phase + timeSec * 0.14;
      l.mesh.position.set(
        Math.cos(a) * l.r,
        0.085 + Math.sin(timeSec * 1.6 + i) * 0.014,
        Math.sin(a) * l.r
      );
    }

    // Falling golden flower petals
    for (let i = 0; i < petals.length; i += 1) {
      const pt = petals[i];
      const fall = (timeSec * pt.speed + pt.phase) % 5.8;
      pt.mesh.position.set(
        pt.baseX + Math.sin(timeSec * 1.15 + pt.phase) * 0.65,
        5.8 - fall,
        pt.baseZ + Math.cos(timeSec * 0.9 + pt.phase) * 0.45
      );
      pt.mesh.rotation.set(timeSec * 1.7 + pt.phase, timeSec * 1.3, timeSec * 0.9);
    }

    // Floating sacred golden light motes
    for (let i = 0; i < motes.length; i += 1) {
      const mt = motes[i];
      const rise = (timeSec * 0.28 + mt.phase) % 4.2;
      mt.mesh.position.set(
        mt.baseX + Math.sin(timeSec * 1.2 + mt.phase) * 0.3,
        0.5 + rise,
        mt.baseZ + Math.cos(timeSec * 0.95 + mt.phase) * 0.25
      );
      mt.mesh.scale.setScalar(0.7 + Math.sin(timeSec * 3.0 + mt.phase) * 0.35);
    }

    // Circling white temple doves overhead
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
