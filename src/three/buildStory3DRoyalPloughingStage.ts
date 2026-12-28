import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerRoyalPloughingController {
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

interface CrowdSpectator {
  group: THREE.Group;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  head: THREE.Object3D;
  flag: THREE.Mesh | null;
  baseY: number;
  phase: number;
  cheerStyle: number;
  side: "left" | "right" | "back" | "pavilion";
}

interface OxRig {
  group: THREE.Group;
  legs: THREE.Object3D[];
  tail: THREE.Object3D;
  head: THREE.Object3D;
  phase: number;
}

interface WalkingOfficiant {
  group: THREE.Group;
  legL: THREE.Object3D;
  legR: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  phase: number;
  role: "king_meak" | "queen_mehua" | "attendant";
}

function createRoyalPlazaTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#927038";
    ctx.fillRect(0, 0, 512, 512);

    // Warm ivory-and-sandstone checkerboard ceremonial tiles
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#f8ebd2" : "#e7ce9c";
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }

    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 238, col: "#7f1d1d" },
      { r: 222, col: "#facc15" },
      { r: 206, col: "#fffbeb" },
      { r: 158, col: "#1e3a8a" },
      { r: 146, col: "#f59e0b" },
      { r: 132, col: "#fef3c7" },
      { r: 68, col: "#b45309" },
      { r: 48, col: "#fffbeb" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    // 12-ray royal harvest sun & golden rice motif
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 12; i += 1) {
      ctx.save();
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.quadraticCurveTo(18, -90, 0, -128);
      ctx.quadraticCurveTo(-18, -90, 0, -48);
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

function createPisakLawnTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#3f7a38";
    ctx.fillRect(0, 0, 512, 512);
    // Subtle mowed royal field stripes
    for (let y = 0; y < 8; y += 1) {
      ctx.fillStyle = y % 2 === 0 ? "rgba(134, 194, 92, 0.16)" : "rgba(25, 70, 30, 0.12)";
      ctx.fillRect(0, y * 64, 512, 64);
    }
    for (let i = 0; i < 1800; i += 1) {
      const x = (i * 197) % 512;
      const y = (i * 331) % 512;
      ctx.fillStyle = i % 3 === 0 ? "#5a9a46" : i % 3 === 1 ? "#33672e" : "#74ad52";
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

function createTilledFurrowTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#6e4726";
    ctx.fillRect(0, 0, 512, 256);
    for (let row = 0; row < 12; row += 1) {
      const y = row * (256 / 12);
      const grad = ctx.createLinearGradient(0, y, 0, y + 256 / 12);
      grad.addColorStop(0, "#4a2c14");
      grad.addColorStop(0.45, "#8b5d33");
      grad.addColorStop(0.7, "#a3703f");
      grad.addColorStop(1, "#432510");
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, 512, 256 / 12 + 1);
    }
    for (let i = 0; i < 1200; i += 1) {
      const x = (i * 173) % 512;
      const y = (i * 109) % 256;
      ctx.fillStyle = i % 2 === 0 ? "rgba(58, 34, 15, 0.45)" : "rgba(186, 136, 80, 0.3)";
      ctx.fillRect(x, y, 3 + (i % 4), 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1);
  tex.anisotropy = 4;
  return tex;
}

function createCambodiaFlagTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#032ea1";
    ctx.fillRect(0, 0, 256, 42);
    ctx.fillRect(0, 118, 256, 42);
    ctx.fillStyle = "#e00025";
    ctx.fillRect(0, 42, 256, 76);

    // Simplified crisp white Angkor Wat emblem
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(88, 92, 80, 12);
    ctx.fillRect(96, 82, 64, 10);
    // 3 towers
    ctx.fillRect(102, 68, 12, 16);
    ctx.beginPath();
    ctx.moveTo(102, 68);
    ctx.lineTo(108, 56);
    ctx.lineTo(114, 68);
    ctx.fill();

    ctx.fillRect(121, 62, 14, 22);
    ctx.beginPath();
    ctx.moveTo(121, 62);
    ctx.lineTo(128, 48);
    ctx.lineTo(135, 62);
    ctx.fill();

    ctx.fillRect(142, 68, 12, 16);
    ctx.beginPath();
    ctx.moveTo(142, 68);
    ctx.lineTo(148, 56);
    ctx.lineTo(154, 68);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createPloughingSignboardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#1e3a8a");
    grad.addColorStop(0.55, "#7f1d1d");
    grad.addColorStop(1, "#3b0a0a");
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
    ctx.font = "bold 46px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល", 384, 118);

    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 30px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("ប្រារព្ធនៅខែពិសាខ (៤ រោច ខែពិសាខ)", 384, 178);

    ctx.strokeStyle = "rgba(250,204,21,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 212);
    ctx.lineTo(672, 212);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#fffbeb";
    ctx.font = "bold 28px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("• ប្រកាសចូលរដូវភ្ជួររាស់ដាំដុះ", 96, 274);
    ctx.fillText("• ផ្សងប្រផ្នូលដោយគោឧសភរាជ & ពានទាំង ៧", 96, 336);
    ctx.fillText("• មហាជន និងភ្ញៀវចូលរួមទស្សនាយ៉ាងកុះករ", 96, 398);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fcd34d";
    ctx.font = "bold 24px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("វាលព្រះមេរុ · ព្រះរាជាណាចក្រកម្ពុជា", 384, 456);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createTraysPlaqueTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5c1414";
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 172);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 32px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("ពានសោយមង្គល ទាំង ៧", 256, 68);
    ctx.fillStyle = "#fffbeb";
    ctx.font = "bold 22px 'Noto Sans Khmer', sans-serif";
    ctx.fillText("ស្រូវ · ពោត · សណ្ដែក · ល្ង", 256, 114);
    ctx.fillText("ស្មៅស្រស់ · ទឹក · ស្រា", 256, 152);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function buildKhmerRoyalPloughingStage(
  group: THREE.Group,
  _helpers: KhmerMarketStageHelpers
): KhmerRoyalPloughingController {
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

  const plazaTex = trackTex(createRoyalPlazaTex());
  const lawnTex = trackTex(createPisakLawnTex());
  const furrowTex = trackTex(createTilledFurrowTex());
  const flagTex = trackTex(createCambodiaFlagTex());
  const boardTex = trackTex(createPloughingSignboardTex());
  const traysPlaqueTex = trackTex(createTraysPlaqueTex());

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

  // Shared PBR Materials (varied roughness & metalness)
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.24,
      metalness: 0.78,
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
  const royalBlueMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      roughness: 0.52,
      metalness: 0.12,
    })
  );
  const whiteStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfdf8ee,
      roughness: 0.68,
      metalness: 0.04,
    })
  );
  const darkWoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x451a03,
      roughness: 0.82,
      metalness: 0.02,
    })
  );
  const silkCreamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff7ed,
      roughness: 0.64,
      metalness: 0.05,
    })
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.28,
      metalness: 0.74,
    })
  );
  const silverMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.22,
      metalness: 0.85,
    })
  );
  const leafMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f7d32,
      roughness: 0.78,
    })
  );
  const leafBrightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4caf50,
      roughness: 0.75,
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
  const ropeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.58,
      metalness: 0.05,
    })
  );

  // 1. Expansive sunlit Pisak emerald royal lawn + distant horizon hills
  const ground = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(46, 64)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: lawnTex,
        roughness: 0.9,
        metalness: 0.02,
      })
    )
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Distant rolling tropical hills ring so horizon feels expansive and natural
  const hillMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4c7c48,
      roughness: 0.92,
    })
  );
  for (let i = 0; i < 14; i += 1) {
    const angle = (i / 14) * Math.PI * 2;
    const dist = 29 + (i % 3) * 3.5;
    const hill = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(6.5 + (i % 4) * 1.4, 14, 10)),
      hillMat
    );
    hill.scale.set(1.6, 0.36 + (i % 3) * 0.12, 1.1);
    hill.position.set(Math.cos(angle) * dist, -0.3, Math.sin(angle) * dist - 3.5);
    group.add(hill);
  }

  // Radiant Pisak morning sun disc & soft halo
  const sunDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(2.6, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfffbeb }))
  );
  sunDisc.position.set(11.5, 13.8, -28);
  group.add(sunDisc);

  const sunHalo = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(4.6, 32)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.28,
      })
    )
  );
  sunHalo.position.set(11.5, 13.8, -28.2);
  group.add(sunHalo);

  // Drifting sunlit cumulus clouds
  const clouds: Array<{ grp: THREE.Group; baseX: number; speed: number; phase: number }> = [];
  const cloudMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      emissive: 0xe0f2fe,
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
    cg.position.set(bx, 11.2 + (i % 3) * 1.4, -22 - (i % 2) * 4);
    group.add(cg);
    clouds.push({ grp: cg, baseX: bx, speed: 0.22 + (i % 3) * 0.08, phase: i * 1.7 });
  }

  // 2. Open Circular Hero Plaza (clear unobstructed stage floor at (0, -0.2), topY = 0.06)
  const plaza = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.45, 3.62, 0.06, 48)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: plazaTex,
        roughness: 0.62,
        metalness: 0.08,
      })
    )
  );
  plaza.position.set(0, 0.03, -0.2);
  plaza.receiveShadow = true;
  group.add(plaza);

  const plazaTrim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(3.48, 0.055, 10, 56)),
    goldMat
  );
  plazaTrim.rotation.x = Math.PI / 2;
  plazaTrim.position.set(0, 0.058, -0.2);
  group.add(plazaTrim);

  // Red ceremonial walkway carpet linking plaza to the Royal Pavilion
  const carpet = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.15, 5.2)),
    crimsonMat
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, 0.024, -5.85);
  carpet.receiveShadow = true;
  group.add(carpet);
  const carpetBorderL = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.14, 5.2)), goldMat);
  carpetBorderL.rotation.x = -Math.PI / 2;
  carpetBorderL.position.set(-1.08, 0.028, -5.85);
  group.add(carpetBorderL);
  const carpetBorderR = carpetBorderL.clone();
  carpetBorderR.position.x = 1.08;
  group.add(carpetBorderR);

  // 3. Curved Tilled Sacred Ploughing Track (ព្រះរាជស្រែច្រត់) wrapping the midground behind the plaza
  const furrowCurvePts = [
    new THREE.Vector3(-4.9, 0.02, -4.6),
    new THREE.Vector3(-3.3, 0.02, -5.45),
    new THREE.Vector3(0, 0.02, -5.75),
    new THREE.Vector3(3.3, 0.02, -5.45),
    new THREE.Vector3(4.9, 0.02, -4.6),
  ];
  const trackCurve = new THREE.CatmullRomCurve3(furrowCurvePts);

  const soilStrip = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(10.8, 1.55, 24, 2)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: furrowTex,
        roughness: 0.96,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    )
  );
  soilStrip.rotation.x = -Math.PI / 2;
  soilStrip.position.set(0, 0.032, -5.3);
  soilStrip.receiveShadow = true;
  group.add(soilStrip);

  // Raised earth furrow ridges along the sacred ploughing field
  const ridgeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7c4d25,
      roughness: 0.95,
    })
  );
  for (let r = -2; r <= 2; r += 1) {
    const ridge = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06, 0.11, 10.6, 8)),
      ridgeMat
    );
    ridge.rotation.z = Math.PI / 2;
    ridge.scale.set(1, 1, 0.65);
    ridge.position.set(0, 0.03, -5.3 + r * 0.28);
    ridge.receiveShadow = true;
    group.add(ridge);
  }

  // Ceremonial golden-post & red-rope crowd barricades flanking left, right, and rear viewing lines
  const buildRopeFenceLine = (pts: ReadonlyArray<[number, number]>): void => {
    for (let i = 0; i < pts.length; i += 1) {
      const [px, pz] = pts[i];
      const post = new THREE.Group();
      post.position.set(px, 0, pz);
      const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.12, 0.08, 10)), brassMat);
      base.position.y = 0.04;
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.045, 0.82, 8)), goldMat);
      pole.position.y = 0.45;
      const finial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 10, 10)), crimsonMat);
      finial.position.y = 0.9;
      post.add(base, pole, finial);
      group.add(post);

      if (i < pts.length - 1) {
        const [nx, nz] = pts[i + 1];
        const midX = (px + nx) * 0.5;
        const midZ = (pz + nz) * 0.5;
        const ropeCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(px, 0.72, pz),
          new THREE.Vector3(midX, 0.56, midZ),
          new THREE.Vector3(nx, 0.72, nz),
        ]);
        const rope = new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(ropeCurve, 10, 0.024, 6, false)),
          ropeMat
        );
        group.add(rope);
      }
    }
  };

  buildRopeFenceLine([
    [-5.8, -4.1],
    [-5.4, -2.5],
    [-5.2, -0.7],
    [-5.3, 1.1],
    [-5.6, 2.8],
  ]);
  buildRopeFenceLine([
    [5.8, -4.1],
    [5.4, -2.5],
    [5.2, -0.7],
    [5.3, 1.1],
    [5.6, 2.8],
  ]);

  // 4. Grand Royal Ploughing Pavilion (ព្រះពន្លាជ័យ) at (0, 0, -9.2)
  const pavilion = new THREE.Group();
  pavilion.position.set(0, 0, -9.2);

  // Elevated stepped sandstone terrace
  const plinthA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.6, 0.42, 4.8)), whiteStoneMat);
  plinthA.position.y = 0.21;
  plinthA.receiveShadow = true;
  plinthA.castShadow = true;
  pavilion.add(plinthA);

  const plinthB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.8, 0.34, 4.1)), whiteStoneMat);
  plinthB.position.y = 0.59;
  plinthB.receiveShadow = true;
  pavilion.add(plinthB);

  const plinthTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.92, 0.08, 4.22)), goldMat);
  plinthTrim.position.y = 0.74;
  pavilion.add(plinthTrim);

  // Front royal stairway with golden Naga-style balustrades
  for (let s = 0; s < 3; s += 1) {
    const step = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.6, 0.22, 0.55)),
      whiteStoneMat
    );
    step.position.set(0, 0.11 + s * 0.22, 2.75 - s * 0.38);
    step.receiveShadow = true;
    pavilion.add(step);
  }
  for (const sx of [-1.42, 1.42]) {
    const bal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.42, 1.6)), goldMat);
    bal.position.set(sx, 0.42, 2.5);
    bal.rotation.x = 0.26;
    pavilion.add(bal);
  }

  // Crimson back screen wall with golden royal crest
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.6, 2.7, 0.24)), crimsonMat);
  backWall.position.set(0, 2.1, -1.5);
  backWall.castShadow = true;
  pavilion.add(backWall);

  const crestOuter = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.68, 0.85, 24)), goldMat);
  crestOuter.position.set(0, 2.45, -1.36);
  pavilion.add(crestOuter);
  const crestCore = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.55, 20)), royalBlueMat);
  crestCore.position.set(0, 2.45, -1.365);
  pavilion.add(crestCore);
  const crestStar = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.32, 0)), goldMat);
  crestStar.position.set(0, 2.45, -1.33);
  pavilion.add(crestStar);

  // Ornate red-and-gold columns
  const colPositions: ReadonlyArray<[number, number]> = [
    [-4.1, 1.45],
    [-2.05, 1.45],
    [2.05, 1.45],
    [4.1, 1.45],
    [-4.1, -1.1],
    [-2.05, -1.1],
    [2.05, -1.1],
    [4.1, -1.1],
  ];
  colPositions.forEach(([cx, cz]) => {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 2.75, 12)), crimsonMat);
    col.position.set(cx, 2.14, cz);
    col.castShadow = true;
    pavilion.add(col);
    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.15, 0.22, 12)), goldMat);
    cap.position.set(cx, 3.45, cz);
    pavilion.add(cap);
    const foot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.18, 12)), goldMat);
    foot.position.set(cx, 0.85, cz);
    pavilion.add(foot);
  });

  // Crimson royal drapery bunting along the pavilion front eave
  for (let i = -3; i <= 3; i += 1) {
    const drape = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.58, 0.56, 4)), i % 2 === 0 ? crimsonMat : goldMat);
    drape.rotation.x = Math.PI;
    drape.rotation.y = Math.PI / 4;
    drape.scale.set(1.2, 0.85, 0.25);
    drape.position.set(i * 1.15, 3.35, 1.52);
    pavilion.add(drape);
  }

  // Tiered golden-orange Khmer roof with central soaring spire (Prasat)
  const roofTileMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.34,
      metalness: 0.38,
    })
  );
  const roofGreenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.42,
      metalness: 0.25,
    })
  );

  const roofTier1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(6.9, 1.65, 4)), roofTileMat);
  roofTier1.rotation.y = Math.PI / 4;
  roofTier1.scale.set(1.16, 1, 0.65);
  roofTier1.position.y = 4.35;
  roofTier1.castShadow = true;
  pavilion.add(roofTier1);

  const roofTrim1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.4, 0.14, 4.35)), goldMat);
  roofTrim1.position.y = 3.56;
  pavilion.add(roofTrim1);

  const roofTier2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(4.4, 1.55, 4)), roofGreenMat);
  roofTier2.rotation.y = Math.PI / 4;
  roofTier2.scale.set(1.1, 1, 0.68);
  roofTier2.position.y = 5.45;
  roofTier2.castShadow = true;
  pavilion.add(roofTier2);

  const roofSpireBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.92, 0.95, 8)), goldMat);
  roofSpireBase.position.y = 6.35;
  pavilion.add(roofSpireBase);

  const roofSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.42, 2.25, 10)), goldMat);
  roofSpire.position.y = 7.75;
  roofSpire.castShadow = true;
  pavilion.add(roofSpire);

  // Flanking Khmer rooftop horns (Chofah)
  for (const sx of [-4.55, 4.55]) {
    const horn = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.9, 6)), goldMat);
    horn.position.set(sx, 3.92, 1.98);
    horn.rotation.z = sx < 0 ? 0.35 : -0.35;
    pavilion.add(horn);
  }

  // Pair of 7-tier royal golden parasols (ឆត្ររាជ) flanking the pavilion steps
  const buildRoyalParasol = (x: number, y: number, z: number, scale = 1): THREE.Group => {
    const pg = new THREE.Group();
    pg.position.set(x, y, z);
    pg.scale.setScalar(scale);
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.055, 3.2, 8)), goldMat);
    pole.position.y = 1.6;
    pg.add(pole);
    for (let t = 0; t < 5; t += 1) {
      const r = 0.68 - t * 0.1;
      const tier = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(r * 0.85, r, 0.14, 16)),
        t % 2 === 0 ? goldMat : silkCreamMat
      );
      tier.position.y = 1.65 + t * 0.28;
      tier.castShadow = true;
      pg.add(tier);
    }
    const topTip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.1, 0.42, 8)), goldMat);
    topTip.position.y = 3.2;
    pg.add(topTip);
    return pg;
  };
  pavilion.add(buildRoyalParasol(-2.55, 0.76, 1.9, 0.95));
  pavilion.add(buildRoyalParasol(2.55, 0.76, 1.9, 0.95));

  // Royal throne bench inside the pavilion
  const throne = new THREE.Group();
  throne.position.set(0, 0.76, -0.35);
  const throneBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.42, 1.05)), goldMat);
  throneBase.position.y = 0.21;
  const throneCushion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.18, 0.88)), crimsonMat);
  throneCushion.position.y = 0.5;
  const throneBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.85, 1.05, 0.18)), goldMat);
  throneBack.position.set(0, 0.95, -0.4);
  throne.add(throneBase, throneCushion, throneBack);
  pavilion.add(throne);

  // Flanking Cambodian national flags on tall golden poles
  const flagMeshes: THREE.Mesh[] = [];
  for (const fx of [-5.8, -4.85, 4.85, 5.8]) {
    const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.06, 5.2, 8)), goldMat);
    pole.position.set(fx, 2.6, 1.6);
    pavilion.add(pole);
    const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 10, 10)), goldMat);
    orb.position.set(fx, 5.25, 1.6);
    pavilion.add(orb);
    const flag = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.45, 0.92, 6, 2)), flagMat);
    flag.position.set(fx + (fx < 0 ? -0.74 : 0.74), 4.65, 1.6);
    pavilion.add(flag);
    flagMeshes.push(flag);
  }

  group.add(pavilion);

  registerAnchor(
    "cpn_pavilion",
    "ព្រះពន្លាជ័យព្រះរាជពិធី",
    "ថ្វាយបង្គំព្រះពន្លាជ័យ & ទង់ជាតិកម្ពុជា",
    "bridge",
    0,
    -9.2,
    2.4,
    (t) => boost("cpn_pavilion", t + 3.0)
  );

  // 5. Animated Sacred Oxen Team + Golden Plough + King Meak + Queen Mehua Procession!
  const processionPivot = new THREE.Group();
  const oxenMatWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8f5ee,
      roughness: 0.62,
      metalness: 0.04,
    })
  );
  const hoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2d241e,
      roughness: 0.85,
    })
  );
  const garlandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      roughness: 0.72,
      emissive: 0xd97706,
      emissiveIntensity: 0.14,
    })
  );

  const buildSacredOx = (offsetX: number, phase: number): OxRig => {
    const ox = new THREE.Group();
    ox.position.set(offsetX, 0, 0.48);

    // Body (primary silhouette)
    const torso = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.28, 0.72, 8, 14)), oxenMatWhite);
    torso.rotation.x = Math.PI / 2;
    torso.position.y = 0.76;
    torso.castShadow = true;
    ox.add(torso);

    // Zebu sacred hump
    const hump = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 12, 10)), oxenMatWhite);
    hump.scale.set(0.85, 1.05, 1.0);
    hump.position.set(0, 1.02, 0.28);
    ox.add(hump);

    // Crimson & gold brocade ceremonial royal blanket
    const blanket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.305, 0.305, 0.62, 14, 1, false, 0, Math.PI * 1.15)), crimsonMat);
    blanket.rotation.z = Math.PI / 2;
    blanket.rotation.y = Math.PI / 2;
    blanket.rotation.x = -Math.PI * 0.08;
    blanket.position.set(0, 0.77, -0.04);
    ox.add(blanket);

    const blanketTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.61, 0.06, 0.66)), goldMat);
    blanketTrim.position.set(0, 0.78, -0.04);
    ox.add(blanketTrim);

    // Neck & head pivot
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.88, 0.56);
    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.23, 0.38, 10)), oxenMatWhite);
    neck.rotation.x = 0.75;
    neck.position.set(0, 0.04, 0.14);
    headPivot.add(neck);

    const skull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.28, 0.42)), oxenMatWhite);
    skull.position.set(0, 0.1, 0.36);
    skull.castShadow = true;
    headPivot.add(skull);

    const snout = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.21, 0.17, 0.2)), hoofMat);
    snout.position.set(0, 0.04, 0.56);
    headPivot.add(snout);

    // Golden-capped sacred horns
    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.036, 0.28, 8)), goldMat);
      horn.position.set(sx * 0.14, 0.29, 0.26);
      horn.rotation.z = -sx * 0.55;
      horn.rotation.x = 0.25;
      headPivot.add(horn);

      const ear = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.06, 0.08)), oxenMatWhite);
      ear.position.set(sx * 0.18, 0.18, 0.22);
      ear.rotation.z = -sx * 0.3;
      headPivot.add(ear);
    }

    // Golden floral neck garland
    const garland = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.22, 0.048, 8, 16)), garlandMat);
    garland.position.set(0, 0.02, 0.08);
    garland.rotation.x = 0.52;
    headPivot.add(garland);

    ox.add(headPivot);

    // 4 articulated legs
    const legCoords: ReadonlyArray<[number, number]> = [
      [-0.15, 0.3],
      [0.15, 0.3],
      [-0.15, -0.32],
      [0.15, -0.32],
    ];
    const legs: THREE.Object3D[] = [];
    legCoords.forEach(([lx, lz]) => {
      const lp = new THREE.Group();
      lp.position.set(lx, 0.56, lz);
      const legMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.052, 0.52, 8)), oxenMatWhite);
      legMesh.position.y = -0.26;
      legMesh.castShadow = true;
      const hoof = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.056, 0.062, 0.09, 8)), hoofMat);
      hoof.position.y = -0.52;
      lp.add(legMesh, hoof);
      ox.add(lp);
      legs.push(lp);
    });

    // Swinging tail
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.84, -0.58);
    const tailShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.018, 0.52, 6)), oxenMatWhite);
    tailShaft.position.y = -0.26;
    const tuft = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.045, 0.14, 6)), hoofMat);
    tuft.rotation.x = Math.PI;
    tuft.position.y = -0.54;
    tailPivot.add(tailShaft, tuft);
    ox.add(tailPivot);

    return { group: ox, legs, tail: tailPivot, head: headPivot, phase };
  };

  const oxLeft = buildSacredOx(-0.46, 0);
  const oxRight = buildSacredOx(0.46, Math.PI * 0.5);
  processionPivot.add(oxLeft.group, oxRight.group);

  // Gilded wooden yoke (នឹមមាស) bridging the two oxen
  const yoke = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.38, 10)), goldMat);
  yoke.rotation.z = Math.PI / 2;
  yoke.position.set(0, 1.02, 0.8);
  processionPivot.add(yoke);
  for (const sx of [-0.66, 0.66]) {
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.22, 8)), crimsonMat);
    cap.rotation.z = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    cap.position.set(sx * 1.06, 1.02, 0.8);
    processionPivot.add(cap);
  }

  // Golden Ceremonial Plough (ព្រះនង្គ័លមាស) trailing behind yoke
  const ploughGroup = new THREE.Group();
  const beamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.0, 0.8),
    new THREE.Vector3(0, 0.68, -0.15),
    new THREE.Vector3(0, 0.42, -0.82),
  ]);
  const beam = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(beamCurve, 12, 0.045, 8, false)), goldMat);
  beam.castShadow = true;
  ploughGroup.add(beam);

  const stiltCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.1, -0.95),
    new THREE.Vector3(0, 0.55, -0.92),
    new THREE.Vector3(0, 1.02, -1.08),
  ]);
  const stilt = new THREE.Mesh(trackGeo(new THREE.TubeGeometry(stiltCurve, 10, 0.042, 8, false)), crimsonMat);
  ploughGroup.add(stilt);

  const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.46, 8)), goldMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 1.02, -1.1);
  ploughGroup.add(handle);

  const blade = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.42, 4)), silverMat);
  blade.rotation.x = Math.PI * 0.62;
  blade.scale.set(0.7, 1, 1.3);
  blade.position.set(0, 0.14, -0.78);
  ploughGroup.add(blade);

  const ploughRibbon = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.14, 0.45)), crimsonMat);
  ploughRibbon.position.set(0.09, 0.86, -0.96);
  ploughGroup.add(ploughRibbon);
  processionPivot.add(ploughGroup);

  // Articulated helper for royal officiants (King Meak, Queen Mehua, attendants)
  const buildOfficiant = (
    offsetX: number,
    offsetZ: number,
    role: WalkingOfficiant["role"],
    outfitHex: number,
    sampotHex: number,
    phase: number
  ): WalkingOfficiant => {
    const og = new THREE.Group();
    og.position.set(offsetX, 0, offsetZ);
    const bodyMat = trackMat(new THREE.MeshStandardMaterial({ color: outfitHex, roughness: 0.5 }));
    const skirtMat = trackMat(new THREE.MeshStandardMaterial({ color: sampotHex, roughness: 0.54 }));

    const legL = new THREE.Group();
    legL.position.set(-0.09, 0.52, 0);
    const legLMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.052, 0.48, 8)), skirtMat);
    legLMesh.position.y = -0.24;
    legL.add(legLMesh);

    const legR = new THREE.Group();
    legR.position.set(0.09, 0.52, 0);
    const legRMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.052, 0.48, 8)), skirtMat);
    legRMesh.position.y = -0.24;
    legR.add(legRMesh);

    const hips = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.17, 0.21, 0.34, 10)), skirtMat);
    hips.position.y = 0.62;
    hips.castShadow = true;

    const torso = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.145, 0.48, 10)), bodyMat);
    torso.position.y = 0.98;
    torso.castShadow = true;

    const sash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.48, 0.31)), goldMat);
    sash.position.set(0, 0.98, 0);
    sash.rotation.z = 0.42;

    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.155, 12, 10)), skinMat);
    head.position.y = 1.38;
    head.castShadow = true;

    // Royal golden headdress (Mokot) for King Meak & Queen Mehua
    if (role === "king_meak" || role === "queen_mehua") {
      const crown = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, role === "king_meak" ? 0.38 : 0.28, 8)), goldMat);
      crown.position.y = 1.62;
      og.add(crown);
    } else {
      const hat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.12, 10)), silkCreamMat);
      hat.position.y = 1.54;
      og.add(hat);
    }

    const armL = new THREE.Group();
    armL.position.set(-0.22, 1.15, 0);
    const aL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.04, 0.4, 8)), bodyMat);
    aL.position.y = -0.18;
    armL.add(aL);

    const armR = new THREE.Group();
    armR.position.set(0.22, 1.15, 0);
    const aR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.04, 0.4, 8)), bodyMat);
    aR.position.y = -0.18;
    armR.add(aR);

    // Golden paddy seed tray held by Queen Mehua
    if (role === "queen_mehua") {
      const tray = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.21, 0.12, 0.08, 12)), goldMat);
      tray.position.set(0, -0.32, 0.2);
      const seeds = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 10, 8)), garlandMat);
      seeds.scale.set(1, 0.45, 1);
      seeds.position.set(0, -0.27, 0.2);
      armL.add(tray, seeds);
    }

    og.add(legL, legR, hips, torso, sash, head, armL, armR);
    return { group: og, legL, legR, armL, armR, phase, role };
  };

  const kingMeak = buildOfficiant(0, -1.32, "king_meak", 0xfff7ed, 0x991b1b, 0.2);
  const queenMehua = buildOfficiant(0.95, -1.55, "queen_mehua", 0x991b1b, 0xfacc15, 1.3);
  const attendant = buildOfficiant(-0.98, -0.55, "attendant", 0xfffbeb, 0x1e3a8a, 2.2);
  processionPivot.add(kingMeak.group, queenMehua.group, attendant.group);

  // Shade parasol carried beside King Meak
  const escortParasol = buildRoyalParasol(-0.98, 0.65, -0.38, 0.68);
  processionPivot.add(escortParasol);

  group.add(processionPivot);

  registerAnchor(
    "cpn_oxen",
    "គោឧសភរាជ & ព្រះនង្គ័លមាស",
    "ទស្សនាក្បួនភ្ជួរព្រះរាជស្រែដោយគោឧសភរាជ",
    "wildlife",
    0,
    -5.4,
    1.85,
    (t) => boost("cpn_oxen", t + 3.4)
  );

  // 6. Seven Auspicious Royal Feeding Trays Platform (ពានសោយមង្គល ទាំង ៧) at (4.1, 0, -2.05)
  const traysGroup = new THREE.Group();
  traysGroup.position.set(4.1, 0, -2.05);
  traysGroup.rotation.y = -0.38;

  const altarBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.5, 0.42, 1.6)), whiteStoneMat);
  altarBase.position.y = 0.21;
  altarBase.castShadow = true;
  altarBase.receiveShadow = true;
  traysGroup.add(altarBase);

  const altarCloth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.58, 0.14, 1.68)), crimsonMat);
  altarCloth.position.y = 0.46;
  traysGroup.add(altarCloth);

  const altarTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.62, 0.05, 1.72)), goldMat);
  altarTrim.position.y = 0.54;
  traysGroup.add(altarTrim);

  // 7 auspicious tray contents (Rice, Corn, Beans, Sesame, Grass, Water, Wine)
  const trayOfferings: ReadonlyArray<{ col: number; x: number; z: number; h: number }> = [
    { col: 0xfacc15, x: -0.9, z: -0.25, h: 0.16 }, // Paddy rice
    { col: 0xeab308, x: -0.3, z: -0.25, h: 0.15 }, // Corn
    { col: 0x15803d, x: 0.3, z: -0.25, h: 0.14 },  // Beans
    { col: 0x334155, x: 0.9, z: -0.25, h: 0.13 },  // Sesame
    { col: 0x22c55e, x: -0.6, z: 0.3, h: 0.18 },  // Fresh grass
    { col: 0x38bdf8, x: 0, z: 0.3, h: 0.09 },     // Water
    { col: 0xfef3c7, x: 0.6, z: 0.3, h: 0.09 },   // Rice wine
  ];

  const trayGlowMeshes: THREE.Mesh[] = [];
  trayOfferings.forEach((tr) => {
    const pedestal = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.1, 0.24, 12)), goldMat);
    pedestal.position.set(tr.x, 0.68, tr.z);
    traysGroup.add(pedestal);
    const dish = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.16, 0.07, 14)), silverMat);
    dish.position.set(tr.x, 0.82, tr.z);
    traysGroup.add(dish);
    const mound = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.19, tr.h, 12)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: tr.col,
          roughness: tr.col === 0x38bdf8 || tr.col === 0xfef3c7 ? 0.15 : 0.72,
          emissive: tr.col,
          emissiveIntensity: 0.14,
        })
      )
    );
    mound.position.set(tr.x, 0.86 + tr.h * 0.42, tr.z);
    traysGroup.add(mound);
    trayGlowMeshes.push(mound);
  });

  // Front Khmer plaque explaining the 7 trays
  const plaqueFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.68, 0.08)), goldMat);
  plaqueFrame.position.set(0, 0.36, 0.86);
  const plaqueFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.62, 0.58)),
    trackMat(new THREE.MeshBasicMaterial({ map: traysPlaqueTex }))
  );
  plaqueFace.position.set(0, 0.36, 0.905);
  traysGroup.add(plaqueFrame, plaqueFace);

  const trayParasol = buildRoyalParasol(0, 0.54, -0.58, 0.72);
  traysGroup.add(trayParasol);
  group.add(traysGroup);

  registerAnchor(
    "cpn_trays",
    "ពានសោយមង្គល ទាំង ៧",
    "ទស្សនាពានផ្សងប្រផ្នូល: ស្រូវ ពោត សណ្ដែក ល្ង ស្មៅ ទឹក ស្រា",
    "rock",
    4.1,
    -2.05,
    1.25,
    (t) => boost("cpn_trays", t + 3.2)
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
  boardGroup.add(boardFrame);

  const boardFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.38, 1.54)),
    trackMat(new THREE.MeshBasicMaterial({ map: boardTex }))
  );
  boardFace.position.set(0, 1.78, 0.08);
  boardGroup.add(boardFace);

  const boardRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.9, 0.56, 4)), roofTileMat);
  boardRoof.rotation.y = Math.PI / 4;
  boardRoof.scale.set(1.2, 1, 0.48);
  boardRoof.position.set(0, 2.94, 0);
  boardGroup.add(boardRoof);
  group.add(boardGroup);

  registerAnchor(
    "cpn_board",
    "ក្ដារព្រះរាជពិធីច្រត់ព្រះនង្គ័ល",
    "អានអត្ថន័យព្រះរាជពិធីខែពិសាខ",
    "rock",
    -4.35,
    -1.75,
    1.15,
    (t) => boost("cpn_board", t + 2.8)
  );

  // 8. Pinpeat Music Ensemble Canopy at (5.9, 0, -3.5)
  const musicCanopy = new THREE.Group();
  musicCanopy.position.set(5.9, 0, -3.5);
  musicCanopy.rotation.y = -0.5;
  const mcDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.7, 0.16, 2.1)), darkWoodMat);
  mcDeck.position.y = 0.08;
  musicCanopy.add(mcDeck);
  for (const [cx, cz] of [
    [-1.2, -0.9],
    [1.2, -0.9],
    [-1.2, 0.9],
    [1.2, 0.9],
  ] as ReadonlyArray<[number, number]>) {
    const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 2.3, 8)), goldMat);
    p.position.set(cx, 1.23, cz);
    musicCanopy.add(p);
  }
  const mcRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.2, 0.85, 4)), crimsonMat);
  mcRoof.rotation.y = Math.PI / 4;
  mcRoof.scale.set(1.12, 1, 0.92);
  mcRoof.position.y = 2.75;
  mcRoof.castShadow = true;
  musicCanopy.add(mcRoof);

  // Roneat xylophone & Kong Vong ring inside music tent
  const roneat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.42, 0.42)), goldMat);
  roneat.position.set(-0.55, 0.37, 0.2);
  const kongVong = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.45, 0.075, 8, 20, Math.PI * 1.45)), brassMat);
  kongVong.rotation.x = Math.PI / 2;
  kongVong.position.set(0.55, 0.35, 0.05);
  const samphor = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.52, 10)), crimsonMat);
  samphor.rotation.z = Math.PI / 2;
  samphor.position.set(0, 0.34, -0.45);
  musicCanopy.add(roneat, kongVong, samphor);
  group.add(musicCanopy);

  registerAnchor(
    "cpn_pinpeat",
    "រោងភ្លេងពិណពាទ្យ",
    "ស្ដាប់សំឡេងរនាត & គងវង់ប្រគំថ្វាយព្រះរាជពិធី",
    "grass",
    5.9,
    -3.5,
    1.25,
    (t) => boost("cpn_pinpeat", t + 3.0)
  );

  // 9. Sacred Lotus Water Pond at (4.55, 0, 1.85) — matching terrain resolver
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
        metalness: 0.44,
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
    const pad = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.025, 14)),
      leafBrightMat
    );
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
    "cpn_lotus_pond",
    "ស្រះឈូកមង្គល",
    "គយគន់ផ្កាឈូករីកក្នុងខែពិសាខ",
    "water",
    4.55,
    1.85,
    1.35,
    (t) => boost("cpn_lotus_pond", t + 3.0)
  );

  // 10. Crowd Viewing Canopies / Tents (រោងទស្សនាមហាជន) on Left & Right flanks
  const buildSpectatorTent = (x: number, z: number, rotY: number, colorHex: number): void => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.rotation.y = rotY;
    const tentMat = trackMat(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.62 }));
    for (const [px, pz] of [
      [-1.7, -1.0],
      [1.7, -1.0],
      [-1.7, 1.0],
      [1.7, 1.0],
    ] as ReadonlyArray<[number, number]>) {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.045, 2.55, 6)), whiteStoneMat);
      pole.position.set(px, 1.28, pz);
      tg.add(pole);
    }
    const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(2.65, 0.92, 4)), tentMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.12, 1, 0.72);
    roof.position.y = 2.95;
    roof.castShadow = true;
    tg.add(roof);
    group.add(tg);
  };

  buildSpectatorTent(-8.2, -1.8, 0.25, 0x1e40af);
  buildSpectatorTent(-8.6, 2.2, 0.35, 0x991b1b);
  buildSpectatorTent(8.5, -1.2, -0.28, 0x1e40af);
  buildSpectatorTent(8.9, 2.8, -0.32, 0x991b1b);

  // 11. LARGE, LIVELY, COLORFUL CROWD OF SPECTATORS (មនុស្សម្នាជាច្រើន — 70+ figures!)
  const crowd: CrowdSpectator[] = [];
  const shirtPalette = [
    0xfff7ed, 0x0284c7, 0xdc2626, 0xf59e0b, 0x10b981,
    0xec4899, 0x6366f1, 0xfef08a, 0x0d9488, 0x7c3aed,
  ];
  const sampotPalette = [
    0x1e293b, 0x7f1d1d, 0x1e3a8a, 0x065f46, 0x701a75,
    0x92400e, 0x334155,
  ];
  const umbrellaPalette = [0xef4444, 0xfacc15, 0x0ea5e9, 0xec4899, 0xf97316, 0x22c55e];

  const shirtMats = shirtPalette.map((c) => trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 })));
  const sampotMats = sampotPalette.map((c) => trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.72 })));
  const umbrellaMats = umbrellaPalette.map((c) =>
    trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.52, side: THREE.DoubleSide }))
  );

  // Shared geometries for fast instancing-like performance across 70+ people
  const spTorsoGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.135, 0.44, 7));
  const spSkirtGeo = trackGeo(new THREE.CylinderGeometry(0.15, 0.19, 0.56, 7));
  const spHeadGeo = trackGeo(new THREE.SphereGeometry(0.138, 8, 8));
  const spHairGeo = trackGeo(new THREE.SphereGeometry(0.142, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58));
  const spArmGeo = trackGeo(new THREE.CylinderGeometry(0.038, 0.034, 0.36, 6));
  const spFlagGeo = trackGeo(new THREE.PlaneGeometry(0.32, 0.2));
  const spPoleGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.46, 4));
  const spUmbGeo = trackGeo(new THREE.ConeGeometry(0.46, 0.19, 8));
  const hairDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.85 }));

  const spawnSpectator = (
    x: number,
    y: number,
    z: number,
    yaw: number,
    idx: number,
    side: CrowdSpectator["side"],
    scale = 1,
    hasFlag = false,
    hasUmbrella = false
  ): void => {
    const sg = new THREE.Group();
    sg.position.set(x, y, z);
    sg.rotation.y = yaw;
    sg.scale.setScalar(scale);

    const skirt = new THREE.Mesh(spSkirtGeo, sampotMats[idx % sampotMats.length]);
    skirt.position.y = 0.28;
    const torso = new THREE.Mesh(spTorsoGeo, shirtMats[(idx * 3) % shirtMats.length]);
    torso.position.y = 0.72;
    torso.castShadow = idx % 3 === 0;

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.08, 0);
    const head = new THREE.Mesh(spHeadGeo, idx % 2 === 0 ? skinMat : skinDarkMat);
    const hair = new THREE.Mesh(spHairGeo, hairDarkMat);
    hair.position.y = 0.02;
    headPivot.add(head, hair);

    const armL = new THREE.Group();
    armL.position.set(-0.19, 0.89, 0);
    const aL = new THREE.Mesh(spArmGeo, shirtMats[(idx * 3) % shirtMats.length]);
    aL.position.y = -0.17;
    armL.add(aL);

    const armR = new THREE.Group();
    armR.position.set(0.19, 0.89, 0);
    const aR = new THREE.Mesh(spArmGeo, shirtMats[(idx * 3) % shirtMats.length]);
    aR.position.y = -0.17;
    armR.add(aR);

    let flagMesh: THREE.Mesh | null = null;
    if (hasFlag) {
      const pole = new THREE.Mesh(spPoleGeo, goldMat);
      pole.position.set(0, -0.25, 0.16);
      pole.rotation.x = 0.65;
      flagMesh = new THREE.Mesh(spFlagGeo, flagMat);
      flagMesh.position.set(0.16, -0.12, 0.3);
      armR.add(pole, flagMesh);
    }

    if (hasUmbrella) {
      const stick = new THREE.Mesh(spPoleGeo, darkWoodMat);
      stick.scale.set(1, 1.8, 1);
      stick.position.set(0, 0.14, 0.12);
      const canopy = new THREE.Mesh(spUmbGeo, umbrellaMats[idx % umbrellaMats.length]);
      canopy.position.set(0, 0.56, 0.12);
      armL.add(stick, canopy);
    }

    sg.add(skirt, torso, headPivot, armL, armR);
    group.add(sg);

    crowd.push({
      group: sg,
      armL,
      armR,
      head: headPivot,
      flag: flagMesh,
      baseY: y,
      phase: idx * 0.67,
      cheerStyle: idx % 4,
      side,
    });
  };

  let sIdx = 0;
  // Left side crowd: 3 dense staggered rows behind the left fence facing center ploughing field
  for (let row = 0; row < 3; row += 1) {
    const count = 9;
    for (let i = 0; i < count; i += 1) {
      const z = -4.2 + i * 0.92 + (row % 2) * 0.25;
      const x = -6.2 - row * 0.85 - (Math.sin(i * 1.4) * 0.16);
      const yaw = Math.PI * 0.5 + Math.atan2(-4.5 - z, -x) * 0.42;
      const scale = i % 5 === 0 ? 0.72 : 0.94 + (sIdx % 3) * 0.05;
      spawnSpectator(x, 0, z, yaw, sIdx, "left", scale, sIdx % 4 === 0, row >= 1 && sIdx % 5 === 1);
      sIdx += 1;
    }
  }

  // Right side crowd: 3 dense staggered rows behind the right fence (avoiding pond & pinpeat)
  for (let row = 0; row < 3; row += 1) {
    const count = 8;
    for (let i = 0; i < count; i += 1) {
      const z = -4.0 + i * 0.98 + (row % 2) * 0.22;
      const x = 6.3 + row * 0.86 + (Math.cos(i * 1.2) * 0.15);
      // Avoid overlapping directly on top of the lotus pond center
      if (Math.hypot(x - 4.55, z - 1.85) < 1.85) continue;
      // Avoid overlapping Pinpeat canopy
      if (Math.hypot(x - 5.9, z - -3.5) < 1.6) continue;
      const yaw = -Math.PI * 0.5 - Math.atan2(-4.5 - z, x) * 0.35;
      const scale = i % 6 === 1 ? 0.74 : 0.95 + (sIdx % 3) * 0.04;
      spawnSpectator(x, 0, z, yaw, sIdx, "right", scale, sIdx % 4 === 2, row >= 1 && sIdx % 5 === 2);
      sIdx += 1;
    }
  }

  // North background crowd framing both flanks of the Royal Pavilion
  for (let i = 0; i < 16; i += 1) {
    const leftSide = i < 8;
    const localI = leftSide ? i : i - 8;
    const x = leftSide ? -6.2 - localI * 0.68 : 6.2 + localI * 0.68;
    const z = -6.9 - (localI % 2) * 0.75;
    const yaw = leftSide ? 0.42 : -0.42;
    spawnSpectator(x, 0, z, yaw, sIdx, "back", 0.96, localI % 3 === 0, localI % 4 === 1);
    sIdx += 1;
  }

  // Royal guests & elders seated/standing on the Pavilion terrace!
  const pavilionGuestX = [-3.4, -2.6, -1.6, 1.6, 2.6, 3.4];
  pavilionGuestX.forEach((gx, gi) => {
    spawnSpectator(gx, 0.76, -9.15 + (gi % 2) * 0.25, 0, sIdx, "pavilion", 0.96, false, false);
    sIdx += 1;
  });

  registerAnchor(
    "cpn_crowd",
    "មហាជនទស្សនាយ៉ាងកុះករ",
    "មនុស្សម្នាជាច្រើនទះដៃ លើកទង់ជាតិ & អបអរសាទរ",
    "wildlife",
    -6.8,
    -0.5,
    2.2,
    (t) => boost("cpn_crowd", t + 3.8)
  );

  // 12. Tropical Cambodian Sugar Palm Trees & Broadleaf Trees framing the perimeter
  const buildSugarPalm = (x: number, z: number, height = 7.4, rot = 0): void => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.rotation.y = rot;
    const trunk = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.14, 0.24, height, 8)),
      darkWoodMat
    );
    trunk.position.y = height * 0.5;
    trunk.rotation.z = 0.04;
    trunk.castShadow = true;
    tg.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(-0.15, height, 0);
    for (let f = 0; f < 10; f += 1) {
      const a = (f / 10) * Math.PI * 2;
      const frond = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.45, 2.25, 5)), f % 2 === 0 ? leafMat : leafBrightMat);
      frond.position.set(Math.cos(a) * 0.85, -0.1 + (f % 2) * 0.25, Math.sin(a) * 0.85);
      frond.rotation.z = -Math.PI * 0.36;
      frond.rotation.y = -a;
      crown.add(frond);
    }
    tg.add(crown);
    group.add(tg);
  };

  const palmPositions: ReadonlyArray<[number, number, number]> = [
    [-11.2, -9.8, 8.2],
    [-8.6, -12.4, 9.0],
    [8.8, -12.2, 8.8],
    [11.6, -9.6, 8.0],
    [-12.8, -2.5, 7.6],
    [12.8, -1.8, 7.9],
    [-12.5, 5.2, 7.4],
    [12.6, 5.4, 7.2],
  ];
  palmPositions.forEach(([px, pz, h], i) => buildSugarPalm(px, pz, h, i * 0.8));

  const buildShadeTree = (x: number, z: number, scale = 1): void => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    tg.scale.setScalar(scale);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.26, 0.38, 2.8, 9)), darkWoodMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    tg.add(trunk);
    const offsets: ReadonlyArray<[number, number, number, number]> = [
      [0, 3.2, 0, 1.5],
      [-0.95, 2.85, 0.45, 1.05],
      [0.95, 2.95, -0.4, 1.08],
      [0.15, 3.85, 0.2, 0.98],
    ];
    offsets.forEach(([ox, oy, oz, r], i) => {
      const puff = new THREE.Mesh(
        trackGeo(new THREE.DodecahedronGeometry(r, 1)),
        i % 2 === 0 ? leafMat : leafBrightMat
      );
      puff.position.set(ox, oy, oz);
      puff.castShadow = true;
      tg.add(puff);
    });
    group.add(tg);
  };

  buildShadeTree(-10.8, -5.8, 1.05);
  buildShadeTree(10.8, -5.6, 1.08);
  buildShadeTree(-11.2, 2.2, 0.95);
  buildShadeTree(11.4, 2.6, 0.98);

  // 13. Floating golden harvest petals, sunlit dust motes & circling white doves
  const petals: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number; speed: number }> = [];
  const petalCols = [0xfde047, 0xfef3c7, 0xf9a8d4, 0xfb923c];
  for (let i = 0; i < 20; i += 1) {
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
    petals.push({ mesh: p, baseX: bx, baseZ: bz, phase: i * 0.92, speed: 0.44 + (i % 4) * 0.12 });
  }

  const dustPuffs: Array<{ mesh: THREE.Mesh; phase: number }> = [];
  const dustMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xd6b98b,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    })
  );
  const dustGeo = trackGeo(new THREE.SphereGeometry(0.18, 7, 7));
  for (let i = 0; i < 8; i += 1) {
    const dm = new THREE.Mesh(dustGeo, dustMat);
    processionPivot.add(dm);
    dustPuffs.push({ mesh: dm, phase: i / 8 });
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
    doves.push({ grp: dg, wingL, wingR, r: 5.8 + i * 0.75, h: 6.5 + (i % 3) * 0.9, phase: (i / 5) * Math.PI * 2 });
  }

  // Pre-allocated animation helper vectors (zero GC in loop)
  const _pos = new THREE.Vector3();
  const _tan = new THREE.Vector3();

  const update = (timeSec: number): void => {
    const oxenBoost = isBoosted("cpn_oxen", timeSec) ? 1.65 : 1.0;
    const crowdBoost = isBoosted("cpn_crowd", timeSec) ? 1.9 : 1.0;
    const traysBoost = isBoosted("cpn_trays", timeSec) ? 1.8 : 1.0;
    const pavBoost = isBoosted("cpn_pavilion", timeSec) ? 1.5 : 1.0;

    // 1. Sacred Oxen & Plough procession gliding gracefully back and forth along the curved furrow track
    const cycle = (timeSec * 0.068 * oxenBoost) % 2;
    const pingPong = cycle <= 1 ? cycle : 2 - cycle;
    const easedU = 0.06 + (0.5 - 0.5 * Math.cos(pingPong * Math.PI)) * 0.88;
    const goingRight = cycle <= 1;

    trackCurve.getPointAt(easedU, _pos);
    trackCurve.getTangentAt(easedU, _tan);
    processionPivot.position.set(_pos.x, 0, _pos.z);
    const heading = Math.atan2(_tan.x, _tan.z) + (goingRight ? 0 : Math.PI);
    processionPivot.rotation.y = heading;

    // Animate oxen walking legs, head bob & tail sway
    const stepFreq = 3.2 * oxenBoost;
    [oxLeft, oxRight].forEach((ox) => {
      const s = timeSec * stepFreq + ox.phase;
      ox.legs[0].rotation.x = Math.sin(s) * 0.34;
      ox.legs[1].rotation.x = -Math.sin(s) * 0.34;
      ox.legs[2].rotation.x = -Math.sin(s) * 0.32;
      ox.legs[3].rotation.x = Math.sin(s) * 0.32;
      ox.head.rotation.x = Math.sin(s * 0.5) * 0.08;
      ox.tail.rotation.z = Math.sin(timeSec * 3.1 + ox.phase) * 0.25;
      ox.group.position.y = Math.abs(Math.sin(s)) * 0.025;
    });

    // Animate plough ribbon & tilled soil dust puffs
    ploughRibbon.rotation.z = Math.sin(timeSec * 4.2) * 0.25;
    for (let i = 0; i < dustPuffs.length; i += 1) {
      const dp = dustPuffs[i];
      const u = (timeSec * 0.65 * oxenBoost + dp.phase) % 1;
      dp.mesh.position.set(
        Math.sin(timeSec * 3 + i) * 0.16 * u,
        0.08 + u * 0.42,
        -0.85 - u * 0.9
      );
      dp.mesh.scale.setScalar(0.6 + u * 1.45);
    }

    // Animate King Meak, Queen Mehua & attendant walking behind the plough
    [kingMeak, queenMehua, attendant].forEach((of) => {
      const s = timeSec * stepFreq + of.phase;
      of.legL.rotation.x = Math.sin(s) * 0.35;
      of.legR.rotation.x = -Math.sin(s) * 0.35;
      if (of.role === "queen_mehua") {
        // Gentle seed-scattering sweep with right arm
        of.armR.rotation.x = -0.55 + Math.sin(timeSec * 2.8) * 0.35;
        of.armR.rotation.z = -0.25 + Math.cos(timeSec * 2.8) * 0.22;
        of.armL.rotation.x = -0.35;
      } else if (of.role === "king_meak") {
        of.armL.rotation.x = -0.68 + Math.sin(s) * 0.06;
        of.armR.rotation.x = -0.68 - Math.sin(s) * 0.06;
      } else {
        of.armL.rotation.x = -0.4;
        of.armR.rotation.x = Math.sin(s) * 0.25;
      }
      of.group.position.y = Math.abs(Math.sin(s)) * 0.028;
    });

    // 2. Cambodian flags fluttering in the warm Pisak breeze
    for (let i = 0; i < flagMeshes.length; i += 1) {
      flagMeshes[i].rotation.y = Math.sin(timeSec * 2.4 * pavBoost + i * 1.1) * 0.22;
    }

    // 3. Auspicious 7 feeding trays subtle shimmer
    for (let i = 0; i < trayGlowMeshes.length; i += 1) {
      const m = trayGlowMeshes[i].material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = (0.14 + Math.sin(timeSec * 2.2 + i * 0.7) * 0.08) * traysBoost;
    }

    // 4. Lively cheering crowd (70+ spectators)
    for (let i = 0; i < crowd.length; i += 1) {
      const sp = crowd[i];
      const t = timeSec * (sp.side === "pavilion" ? 1.1 : 2.3 * crowdBoost) + sp.phase;
      if (sp.cheerStyle === 0) {
        // Enthusiastic cheering & flag waving
        sp.armR.rotation.x = -2.1 + Math.sin(t * 2.1) * 0.35;
        sp.armL.rotation.x = -0.35 + Math.cos(t * 1.4) * 0.16;
        sp.group.position.y = sp.baseY + Math.max(0, Math.sin(t * 2.4)) * (sp.side === "pavilion" ? 0.01 : 0.06 * (crowdBoost > 1 ? 1.5 : 1));
      } else if (sp.cheerStyle === 1) {
        // Clapping/applauding in front
        sp.armL.rotation.x = -1.1;
        sp.armR.rotation.x = -1.1;
        sp.armL.rotation.z = -0.25 + Math.sin(t * 3.8) * 0.18;
        sp.armR.rotation.z = 0.25 - Math.sin(t * 3.8) * 0.18;
      } else if (sp.cheerStyle === 2) {
        // Calm viewing with gentle head sway
        sp.armL.rotation.x = -0.22;
        sp.armR.rotation.x = -0.18 + Math.sin(t) * 0.12;
        sp.head.rotation.y = Math.sin(t * 0.8) * 0.24;
      } else {
        // Holding shade umbrella or gently cheering
        sp.armL.rotation.x = -0.55;
        sp.armR.rotation.x = -1.45 + Math.sin(t * 1.6) * 0.28;
        sp.head.rotation.x = Math.sin(t * 1.1) * 0.08;
      }
      if (sp.flag) {
        sp.flag.rotation.y = Math.sin(t * 3.2) * 0.35;
      }
    }

    // 5. Drifting clouds
    for (let i = 0; i < clouds.length; i += 1) {
      const cl = clouds[i];
      cl.grp.position.x = cl.baseX + Math.sin(timeSec * cl.speed * 0.35 + cl.phase) * 3.2;
    }

    // 6. Drifting pond lotuses
    for (let i = 0; i < lotuses.length; i += 1) {
      const l = lotuses[i];
      const a = l.phase + timeSec * 0.14;
      l.mesh.position.set(
        Math.cos(a) * l.r,
        0.085 + Math.sin(timeSec * 1.6 + i) * 0.014,
        Math.sin(a) * l.r
      );
    }

    // 7. Falling sunlit blossom petals
    for (let i = 0; i < petals.length; i += 1) {
      const pt = petals[i];
      const fall = (timeSec * pt.speed + pt.phase) % 5.8;
      pt.mesh.position.set(
        pt.baseX + Math.sin(timeSec * 1.1 + pt.phase) * 0.65,
        6.0 - fall,
        pt.baseZ + Math.cos(timeSec * 0.9 + pt.phase) * 0.45
      );
      pt.mesh.rotation.set(timeSec * 1.6 + pt.phase, timeSec * 1.2, timeSec * 0.8);
    }

    // 8. Circling white doves overhead
    for (let i = 0; i < doves.length; i += 1) {
      const dv = doves[i];
      const a = timeSec * 0.4 + dv.phase;
      dv.grp.position.set(
        Math.cos(a) * dv.r,
        dv.h + Math.sin(timeSec * 1.3 + dv.phase) * 0.35,
        -4.5 + Math.sin(a) * (dv.r * 0.55)
      );
      dv.grp.rotation.y = -a + Math.PI;
      const flap = Math.sin(timeSec * 8.4 + dv.phase * 2) * 0.5;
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
