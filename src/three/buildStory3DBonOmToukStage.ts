import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface KhmerBonOmToukController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface BonOmToukAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

interface RacingBoatRig {
  group: THREE.Group;
  oars: THREE.Object3D[];
  paddlers: THREE.Object3D[];
  wake: THREE.Mesh;
  laneZ: number;
  dir: 1 | -1;
  speed: number;
  phase: number;
  span: number;
}

interface PratipBargeRig {
  group: THREE.Group;
  lights: THREE.Mesh[];
  laneZ: number;
  dir: 1 | -1;
  speed: number;
  phase: number;
  span: number;
}

interface FireworkBurst {
  group: THREE.Group;
  sparks: THREE.Mesh[];
  dirs: THREE.Vector3[];
  originX: number;
  originY: number;
  originZ: number;
  cycleOffset: number;
  period: number;
  mat: THREE.MeshBasicMaterial;
}

function createPromenadeTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5c534c";
    ctx.fillRect(0, 0, 512, 512);
    // Warm Chaktomuk sandstone pavers
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        const shade = (x + y) % 2 === 0 ? "#c8b393" : "#bba483";
        ctx.fillStyle = shade;
        ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      }
    }
    // Central royal golden lotus medallion
    const cx = 256;
    const cy = 256;
    const rings = [
      { r: 228, col: "#7c2d12" },
      { r: 214, col: "#d97706" },
      { r: 198, col: "#e6d6bc" },
      { r: 136, col: "#991b1b" },
      { r: 122, col: "#f2e5cf" },
      { r: 66, col: "#f59e0b" },
      { r: 50, col: "#fff7e6" },
    ];
    rings.forEach(({ r, col }) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });
    // Subtle decorative lotus petals
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 16; i += 1) {
      ctx.rotate(Math.PI / 8);
      ctx.fillStyle = "rgba(217, 119, 6, 0.25)";
      ctx.beginPath();
      ctx.ellipse(94, 0, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createRiverWaterTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#0b223d");
    grad.addColorStop(0.5, "#103a5e");
    grad.addColorStop(1, "#0a2540");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 380; i += 1) {
      const rx = (i * 97) % 512;
      const ry = (i * 53) % 512;
      const w = 18 + (i % 44);
      ctx.fillStyle =
        i % 5 === 0
          ? "rgba(253, 224, 71, 0.16)"
          : i % 3 === 0
            ? "rgba(56, 189, 248, 0.14)"
            : "rgba(255, 255, 255, 0.08)";
      ctx.fillRect(rx, ry, w, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2.5);
  return tex;
}

function createThreeDaysBoardTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 560;
  c.height = 384;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#172554";
    ctx.fillRect(0, 0, 560, 384);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 546, 370);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 520, 344);

    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ព្រះរាជពិធីបុណ្យអុំទូក · ខែកត្តិក", 280, 62);
    ctx.fillStyle = "#bae6fd";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("ប្រារព្ធឡើងរយៈពេល ៣ ថ្ងៃ នៅមាត់ទន្លេចតុមុខ", 280, 96);

    const rows = [
      { tag: "១៤ កើត", title: "បើកពិធីអុំទូក & បណ្តែតប្រទីប", col: "#dc2626" },
      { tag: "១៥ កើត", title: "ពេញបូណ៌មី · សំពះព្រះខែ អកអំបុក", col: "#d97706" },
      { tag: "១ រោច", title: "ប្រកួតផ្ដាច់ព្រ័ត្រ & បញ្ចប់ព្រះរាជពិធី", col: "#0284c7" },
    ];
    rows.forEach((r, idx) => {
      const y = 148 + idx * 72;
      ctx.fillStyle = r.col;
      ctx.fillRect(34, y - 22, 128, 48);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(r.tag, 98, y + 9);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(r.title, 178, y + 9);
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createArchBannerTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 160;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 768, 160);
    grad.addColorStop(0, "#1e1b4b");
    grad.addColorStop(0.5, "#991b1b");
    grad.addColorStop(1, "#1e1b4b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 768, 160);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 752, 144);
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 36px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប", 384, 58);
    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("សំពះព្រះខែ អកអំបុក · ១៤-១៥កើត & ១រោច ខែកត្តិក", 384, 112);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Animated 3D Cambodian Royal Water Festival Stage (`khmer_bon_om_touk`)
 * "ព្រះរាជពិធីបុណ្យអុំទូក បណ្តែតប្រទីប និងសំពះព្រះខែ អកអំបុក:
 *  ប្រារព្ធឡើងរយៈពេល ៣ ថ្ងៃ នៅថ្ងៃ ១៤ កើត ១៥ កើត និង ១ រោច ខែកត្តិក។"
 * Grand moonlit Chaktomuk riverside promenade facing the Tonle Sap river,
 * 3 animated racing longboats (ទូកង) with synchronized oarsmen, 3 illuminated
 * royal barges (ប្រទីប), radiant 15-koeut full moon, distant Royal Palace
 * Chanchhaya pavilion, Ork Ambok & Sampeah Preah Khae altar, 3-day festival
 * signboard, lotus floating lantern pool, cheering Skor Chey drum arch, and
 * blooming golden fireworks over the water.
 */
export function buildKhmerBonOmToukStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): KhmerBonOmToukController {
  const { trackGeo, trackMat, trackTex } = helpers;
  const regTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);

  const anchors: BonOmToukAnchor[] = [];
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
    anchors.push({ id, labelKm, actionKm, kind, x, z, radius, onTrigger: (t) => boost(id, t + 4.5) });
  };

  // --- Shared PBR Material Palette ---
  const matGold = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.9 }));
  const matGoldSoft = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.34, metalness: 0.72 }));
  const matRed = trackMat(new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.5 }));
  const matCrimson = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.44 }));
  const matRoyalBlue = trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.46 }));
  const matTeal = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.44 }));
  const matWoodDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.68 }));
  const matWoodWarm = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c3a18, roughness: 0.58 }));
  const matStone = trackMat(new THREE.MeshStandardMaterial({ color: 0xc8b393, roughness: 0.82 }));
  const matStoneDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x7a6c5a, roughness: 0.86 }));
  const matWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }));
  const matAmbok = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9f99d, roughness: 0.78 }));
  const matBanana = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.56 }));
  const matCoconut = trackMat(new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.62 }));
  const matSkin = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4e3be, roughness: 0.78 }));
  const matLeaf = trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.72 }));
  const matLotus = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.42 }));
  const matLanternGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.25,
      roughness: 0.22,
    })
  );
  const matPratipCyan = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
  );
  const matPratipRose = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf9a8d4 })
  );
  const matPratipGold = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  const matWake = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.48, depthWrite: false })
  );
  const matSmoke = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.34, depthWrite: false })
  );
  const matFlame = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));

  // ---------------------------------------------------------------------------
  // 1. Promenade Ground, Lotus Plaza & Carved Riverbank Balustrade
  // ---------------------------------------------------------------------------
  const groundGrass = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(76, 30)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x264128, roughness: 0.94 }))
  );
  groundGrass.rotation.x = -Math.PI / 2;
  groundGrass.position.set(0, -0.02, 11.2);
  groundGrass.receiveShadow = true;
  group.add(groundGrass);

  const promTex = regTex(createPromenadeTex());
  const promenadePlaza = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(5.6, 5.8, 0.1, 48)),
    trackMat(new THREE.MeshStandardMaterial({ map: promTex, roughness: 0.78 }))
  );
  promenadePlaza.position.set(0, 0.01, 0.4);
  promenadePlaza.receiveShadow = true;
  group.add(promenadePlaza);

  const quayDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(58, 0.4, 7.6)),
    matStone
  );
  quayDeck.position.set(0, -0.21, 0.25);
  quayDeck.receiveShadow = true;
  group.add(quayDeck);

  // Carved sandstone riverbank railing overlooking Tonle Sap
  const railGeo = trackGeo(new THREE.BoxGeometry(48, 0.14, 0.24));
  const rail = new THREE.Mesh(railGeo, matStone);
  rail.position.set(0, 0.78, -3.42);
  rail.castShadow = true;
  group.add(rail);

  const wallBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(48, 0.42, 0.34)), matStoneDark);
  wallBase.position.set(0, 0.1, -3.42);
  wallBase.receiveShadow = true;
  group.add(wallBase);

  const postGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.95, 0.28));
  const lampOrbGeo = trackGeo(new THREE.SphereGeometry(0.14, 12, 10));
  const quayLamps: THREE.Mesh[] = [];
  for (let px = -12; px <= 12; px += 3) {
    const post = new THREE.Mesh(postGeo, matStone);
    post.position.set(px, 0.48, -3.42);
    post.castShadow = true;
    group.add(post);

    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.22, 6)), matGold);
    cap.position.set(px, 1.05, -3.42);
    group.add(cap);

    if (px % 6 === 0 || Math.abs(px) === 3) {
      const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.042, 1.35, 8)), matWoodDark);
      pole.position.set(px, 1.65, -3.42);
      const orb = new THREE.Mesh(lampOrbGeo, matLanternGlow);
      orb.position.set(px, 2.38, -3.42);
      group.add(pole, orb);
      quayLamps.push(orb);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Grand Tonle Sap River with Rippling Moonlight Reflections
  // ---------------------------------------------------------------------------
  const riverTex = regTex(createRiverWaterTex());
  const riverMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(92, 26)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: riverTex,
        color: 0x164e63,
        roughness: 0.16,
        metalness: 0.48,
      })
    )
  );
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.position.set(0, -0.32, -16.4);
  group.add(riverMesh);

  // Shimmering golden moonlight reflection path across the water
  const moonReflMat = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.28, depthWrite: false })
  );
  const moonRefl = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.2, 18)), moonReflMat);
  moonRefl.rotation.x = -Math.PI / 2;
  moonRefl.position.set(0, -0.29, -16.2);
  group.add(moonRefl);

  // ---------------------------------------------------------------------------
  // 3. Giant Glowing Full Moon (ព្រះខែពេញបូណ៌មី ១៥ កើត)
  // ---------------------------------------------------------------------------
  const moonGroup = new THREE.Group();
  moonGroup.position.set(0, 12.2, -31.5);
  const moonDisc = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(2.6, 28, 22)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfef9c3 }))
  );
  const moonHalo = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(4.8, 32)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.2, depthWrite: false }))
  );
  moonHalo.position.z = -0.3;
  moonGroup.add(moonHalo, moonDisc);
  group.add(moonGroup);

  // ---------------------------------------------------------------------------
  // 4. Distant Royal Palace Riverbank Pavilion (ព្រះទីនាំងចន្ទឆាយា)
  // ---------------------------------------------------------------------------
  const palaceGroup = new THREE.Group();
  palaceGroup.position.set(0, -0.2, -23.8);
  const bankFar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(64, 0.9, 6.5)), matStoneDark);
  bankFar.position.set(0, 0.2, 0.8);
  palaceGroup.add(bankFar);

  const pBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 1.3, 3.2)), matWhite);
  pBase.position.y = 1.15;
  const pHall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.6, 1.8, 2.6)), matLanternGlow);
  pHall.position.y = 2.65;
  const pRoof1 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(5.6, 1.65, 4)), matGoldSoft);
  pRoof1.rotation.y = Math.PI / 4;
  pRoof1.position.y = 4.35;
  const pRoof2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.4, 1.5, 4)), matGold);
  pRoof2.rotation.y = Math.PI / 4;
  pRoof2.position.y = 5.45;
  const pSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.55, 2.7, 8)), matGold);
  pSpire.position.y = 7.3;
  palaceGroup.add(pBase, pHall, pRoof1, pRoof2, pSpire);

  for (const fx of [-7.5, 7.5]) {
    const flank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 1.9, 2.4)), matWhite);
    flank.position.set(fx, 1.45, 0.2);
    const fRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(3.3, 1.45, 4)), matRed);
    fRoof.rotation.y = Math.PI / 4;
    fRoof.position.set(fx, 3.1, 0.2);
    const fSpire = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 1.3, 6)), matGold);
    fSpire.position.set(fx, 4.35, 0.2);
    palaceGroup.add(flank, fRoof, fSpire);
  }
  group.add(palaceGroup);
  registerAnchor("bot_palace", "ព្រះទីនាំងចន្ទឆាយា", "ទស្សនាព្រះបរមរាជវាំងបំភ្លឺភ្លើងមាសនារាត្រីបុណ្យអុំទូក!", "bridge", 0, -23.8, 3.2);

  // ---------------------------------------------------------------------------
  // 5. Three Animated Racing Longboats (ទូកង) with Synchronized Oarsmen
  // ---------------------------------------------------------------------------
  const racingBoats: RacingBoatRig[] = [];
  const boatConfigs = [
    { laneZ: -6.1, dir: 1 as const, speed: 1.55, hullMat: matCrimson, jerseyMat: matGold, x0: -4.2, label: "ទូកងក្រហម" },
    { laneZ: -8.35, dir: -1 as const, speed: 1.42, hullMat: matTeal, jerseyMat: matWhite, x0: 4.8, label: "ទូកងបៃតង" },
    { laneZ: -10.8, dir: 1 as const, speed: 1.3, hullMat: matRoyalBlue, jerseyMat: matCrimson, x0: -1.6, label: "ទូកងខៀវ" },
  ];

  const geoOar = trackGeo(new THREE.BoxGeometry(0.06, 0.72, 0.12));
  const geoPaddlerTorso = trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 0.34, 8));
  const geoPaddlerHead = trackGeo(new THREE.SphereGeometry(0.095, 8, 6));

  boatConfigs.forEach((cfg, idx) => {
    const bg = new THREE.Group();
    bg.position.set(cfg.x0, -0.22, cfg.laneZ);
    bg.rotation.y = cfg.dir > 0 ? 0 : Math.PI;

    // Sleek elongated Khmer racing longboat hull
    const hull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 0.28, 0.62)), cfg.hullMat);
    hull.position.y = 0.14;
    const gunwale = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.4, 0.06, 0.66)), matGold);
    gunwale.position.y = 0.27;
    bg.add(hull, gunwale);

    // Upturned ornate golden Naga prows at bow & stern
    for (const sx of [-1, 1]) {
      const prow = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 1.35, 8)), matGold);
      prow.rotation.z = sx * -0.92;
      prow.position.set(sx * 3.18, 0.56, 0);
      bg.add(prow);
    }

    // Center royal flag banner
    const flagPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.024, 1.05, 6)), matGold);
    flagPole.position.set(-2.3, 0.7, 0);
    const flag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.32, 0.02)), cfg.hullMat);
    flag.position.set(-2.58, 1.05, 0);
    bg.add(flagPole, flag);

    // Synchronized oarsmen row
    const oars: THREE.Object3D[] = [];
    const paddlers: THREE.Object3D[] = [];
    for (let p = 0; p < 7; p += 1) {
      const px = -1.8 + p * 0.6;
      for (const side of [-1, 1]) {
        const torso = new THREE.Mesh(geoPaddlerTorso, cfg.jerseyMat);
        torso.position.set(px, 0.44, side * 0.16);
        const head = new THREE.Mesh(geoPaddlerHead, matWoodWarm);
        head.position.set(px, 0.68, side * 0.16);
        const paddlerGrp = new THREE.Group();
        paddlerGrp.add(torso, head);
        bg.add(paddlerGrp);
        paddlers.push(paddlerGrp);

        const oarPivot = new THREE.Group();
        oarPivot.position.set(px, 0.36, side * 0.34);
        const oar = new THREE.Mesh(geoOar, matWoodDark);
        oar.position.set(0, -0.22, side * 0.14);
        oar.rotation.x = side * 0.45;
        oarPivot.add(oar);
        bg.add(oarPivot);
        oars.push(oarPivot);
      }
    }

    // Trailing water wake shimmer
    const wake = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.2, 0.92)), matWake);
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(-4.1, -0.05, 0);
    bg.add(wake);

    group.add(bg);
    racingBoats.push({
      group: bg,
      oars,
      paddlers,
      wake,
      laneZ: cfg.laneZ,
      dir: cfg.dir,
      speed: cfg.speed,
      phase: idx * 2.1,
      span: 16.5,
    });
  });
  registerAnchor("bot_boat_race", "ទូកងប្រណាំងទន្លេចតុមុខ", "ហ៊ោចែវទូកងប្រណាំងយ៉ាងស្វាហាប់លើទន្លេចតុមុខ!", "boat", 0, -7.8, 3.2);

  // ---------------------------------------------------------------------------
  // 6. Three Illuminated Royal Floating Barges (ប្រទីប)
  // ---------------------------------------------------------------------------
  const pratipBarges: PratipBargeRig[] = [];
  const bargeConfigs = [
    { laneZ: -13.9, dir: -1 as const, speed: 0.48, glowMat: matPratipGold, x0: 6.5 },
    { laneZ: -16.4, dir: 1 as const, speed: 0.42, glowMat: matPratipRose, x0: -7.5 },
    { laneZ: -18.8, dir: -1 as const, speed: 0.36, glowMat: matPratipCyan, x0: 1.5 },
  ];

  bargeConfigs.forEach((cfg, idx) => {
    const fg = new THREE.Group();
    fg.position.set(cfg.x0, -0.22, cfg.laneZ);
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.35, 1.35)), matWoodDark);
    base.position.y = 0.18;
    const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.18, 1.15)), matGold);
    deck.position.y = 0.42;
    const tier1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.72, 0.92)), cfg.glowMat);
    tier1.position.y = 0.88;
    const tier2 = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.35, 1.3, 4)), matGold);
    tier2.rotation.y = Math.PI / 4;
    tier2.position.y = 1.9;
    const crest = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 10, 8)), cfg.glowMat);
    crest.position.y = 2.65;
    fg.add(base, deck, tier1, tier2, crest);

    const lights: THREE.Mesh[] = [];
    for (let i = -3; i <= 3; i += 1) {
      const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 8, 6)), cfg.glowMat);
      bulb.position.set(i * 0.52, 0.56, 0.62);
      fg.add(bulb);
      lights.push(bulb);
    }
    group.add(fg);
    pratipBarges.push({
      group: fg,
      lights,
      laneZ: cfg.laneZ,
      dir: cfg.dir,
      speed: cfg.speed,
      phase: idx * 1.9,
      span: 19,
    });
  });
  registerAnchor("bot_pratip_barges", "ប្រទីបបណ្តែតលើទន្លេ", "ទស្សនាប្រទីបភ្លឺចែងចាំងបណ្តែតលើផ្ទៃទឹកខែកត្តិក!", "boat", 0, -15.5, 3.0);

  // ---------------------------------------------------------------------------
  // 7. Ork Ambok & Sampeah Preah Khae Altar (left-front)
  // ---------------------------------------------------------------------------
  const altarGroup = new THREE.Group();
  altarGroup.position.set(-3.55, 0.05, -1.15);
  altarGroup.rotation.y = 0.35;
  const aTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.65, 0.72, 0.88)), matRed);
  aTable.position.y = 0.36;
  aTable.castShadow = true;
  const aTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.76, 0.08, 0.96)), matGold);
  aTop.position.y = 0.75;
  // Bowl of green flattened Ambok rice
  const bowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.16, 0.14, 14)), matGold);
  bowl.position.set(-0.36, 0.86, 0.05);
  const ambokPile = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 12, 8)), matAmbok);
  ambokPile.scale.y = 0.55;
  ambokPile.position.set(-0.36, 0.94, 0.05);
  // Young coconuts & yellow bananas
  const coconut = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 12, 10)), matCoconut);
  coconut.position.set(0.32, 0.92, -0.05);
  const banana = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.12, 0.036, 6, 12, Math.PI * 0.9)), matBanana);
  banana.position.set(0.42, 0.92, 0.18);
  banana.rotation.z = 0.8;
  // Ceremonial Bai Sei centerpiece
  const baiSei = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.65, 8)), matGold);
  baiSei.position.set(0, 1.12, -0.18);
  // Flickering candles & rising incense smoke
  const candleFlames: THREE.Mesh[] = [];
  for (const cx of [-0.62, 0.62]) {
    const candle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.028, 0.2, 8)), matWhite);
    candle.position.set(cx, 0.89, 0.2);
    const flame = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.032, 0.09, 6)), matFlame);
    flame.position.set(cx, 1.03, 0.2);
    altarGroup.add(candle, flame);
    candleFlames.push(flame);
  }
  const smokePuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const puff = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.08, 8, 6)), matSmoke);
    puff.position.set(0, 1.25 + i * 0.22, -0.15);
    altarGroup.add(puff);
    smokePuffs.push(puff);
  }
  altarGroup.add(aTable, aTop, bowl, ambokPile, coconut, banana, baiSei);
  group.add(altarGroup);
  registerAnchor("bot_ambok_altar", "រានសំពះព្រះខែ & តុអកអំបុក", "សំពះព្រះខែ និងអកអំបុកជាមួយចេកទុំ-ដូងខ្ចី!", "tree", -3.55, -1.15, 1.05);

  // ---------------------------------------------------------------------------
  // 8. 3-Day Festival Info Signboard (១៤ កើត, ១៥ កើត, ១ រោច ខែកត្តិក)
  // ---------------------------------------------------------------------------
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-4.35, 0.05, -2.5);
  boardGroup.rotation.y = 0.28;
  for (const px of [-0.95, 0.95]) {
    const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 2.3, 8)), matWoodDark);
    p.position.set(px, 1.15, 0);
    p.castShadow = true;
    boardGroup.add(p);
  }
  const boardTex = regTex(createThreeDaysBoardTex());
  const boardPanel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.15, 1.48, 0.1)),
    [matWoodDark, matWoodDark, matWoodDark, matWoodDark, trackMat(new THREE.MeshBasicMaterial({ map: boardTex })), matWoodDark]
  );
  boardPanel.position.y = 1.62;
  boardPanel.castShadow = true;
  const boardRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.55, 0.42, 4)), matGoldSoft);
  boardRoof.rotation.y = Math.PI / 4;
  boardRoof.scale.set(1.2, 1, 0.48);
  boardRoof.position.y = 2.55;
  boardGroup.add(boardPanel, boardRoof);
  group.add(boardGroup);
  registerAnchor("bot_three_days_board", "ក្ដារបង្ហាញ ៣ ថ្ងៃបុណ្យអុំទូក", "អានអត្ថន័យថ្ងៃ ១៤ កើត ១៥ កើត និង ១ រោច ខែកត្តិក!", "tree", -4.35, -2.5, 1.2);

  // ---------------------------------------------------------------------------
  // 9. Welcome Archway & Cheering Festival Drum (right-back)
  // ---------------------------------------------------------------------------
  const archGroup = new THREE.Group();
  archGroup.position.set(3.85, 0.05, -2.25);
  archGroup.rotation.y = -0.32;
  for (const px of [-1.25, 1.25]) {
    const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 2.8, 10)), matRed);
    p.position.set(px, 1.4, 0);
    p.castShadow = true;
    const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.18, 0.34, 6)), matGold);
    cap.position.set(px, 2.95, 0);
    archGroup.add(p, cap);
  }
  const bannerTex = regTex(createArchBannerTex());
  const bannerMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.8, 0.62, 0.12)),
    [matGold, matGold, matGold, matGold, trackMat(new THREE.MeshBasicMaterial({ map: bannerTex })), matRed]
  );
  bannerMesh.position.y = 2.5;
  archGroup.add(bannerMesh);

  // Festival Skor Chey drum under arch
  const drumStand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.38, 0.44)), matWoodDark);
  drumStand.position.set(0, 0.19, 0.15);
  const skorChey = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.78, 16)), matCrimson);
  skorChey.rotation.z = Math.PI / 2;
  skorChey.position.set(0, 0.56, 0.15);
  const skorHeadL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.29, 0.29, 0.04, 16)), matSkin);
  skorHeadL.rotation.z = Math.PI / 2;
  skorHeadL.position.set(-0.39, 0.56, 0.15);
  const skorHeadR = skorHeadL.clone();
  skorHeadR.position.x = 0.39;
  archGroup.add(drumStand, skorChey, skorHeadL, skorHeadR);
  group.add(archGroup);
  registerAnchor("bot_drum_arch", "ខ្លោងទ្វារ & ស្គរជ័យបុណ្យអុំទូក", "វាយស្គរជ័យលើកទឹកចិត្តក្រុមកីឡាករអុំទូក!", "tree", 3.85, -2.25, 1.3);

  // ---------------------------------------------------------------------------
  // 10. Floating Lotus Candle Lantern Pool (right-front)
  // ---------------------------------------------------------------------------
  const poolGroup = new THREE.Group();
  poolGroup.position.set(4.15, 0.02, 1.25);
  const poolRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.22, 0.14, 10, 28)), matStone);
  poolRim.rotation.x = Math.PI / 2;
  poolRim.position.y = 0.08;
  const poolWater = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(1.2, 28)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.14, metalness: 0.36 }))
  );
  poolWater.rotation.x = -Math.PI / 2;
  poolWater.position.y = 0.09;
  poolGroup.add(poolRim, poolWater);

  const floatingLotuses: THREE.Group[] = [];
  for (let i = 0; i < 5; i += 1) {
    const lg = new THREE.Group();
    const petal = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.14, 0.09, 7)), matLotus);
    petal.rotation.x = Math.PI;
    const glow = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.055, 8, 6)), matLanternGlow);
    glow.position.y = 0.06;
    lg.add(petal, glow);
    const a = (i / 5) * Math.PI * 2;
    lg.position.set(Math.cos(a) * 0.56, 0.12, Math.sin(a) * 0.56);
    poolGroup.add(lg);
    floatingLotuses.push(lg);
  }
  group.add(poolGroup);
  registerAnchor("bot_lotus_pool", "ស្រះបណ្តែតប្រទីបផ្កាឈូក", "បណ្តែតប្រទីបផ្កាឈូកបួងសួងសុំសេចក្តីសុខ!", "water", 4.15, 1.25, 1.3);

  // ---------------------------------------------------------------------------
  // 11. Perimeter Trees & Swaying Sugar Palms
  // ---------------------------------------------------------------------------
  const palmPositions: Array<[number, number]> = [
    [-7.6, -2.5],
    [7.8, -2.3],
    [-9.2, 2.2],
    [9.4, 2.5],
  ];
  const palmCrowns: THREE.Group[] = [];
  palmPositions.forEach(([tx, tz]) => {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.22, 4.4, 8)), matWoodDark);
    trunk.position.y = 2.2;
    const crown = new THREE.Group();
    crown.position.y = 4.3;
    for (let f = 0; f < 6; f += 1) {
      const frond = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 1.85, 5)), matLeaf);
      frond.rotation.z = Math.PI * 0.36;
      frond.rotation.y = (f / 6) * Math.PI * 2;
      frond.position.set(Math.cos((f / 6) * Math.PI * 2) * 0.68, 0.12, Math.sin((f / 6) * Math.PI * 2) * 0.68);
      crown.add(frond);
    }
    tg.add(trunk, crown);
    group.add(tg);
    palmCrowns.push(crown);
  });

  // ---------------------------------------------------------------------------
  // 12. Blooming Sky Fireworks above the Tonle Sap Horizon
  // ---------------------------------------------------------------------------
  const fireworks: FireworkBurst[] = [];
  const fwSpecs = [
    { x: -7.5, y: 9.2, z: -26, col: 0xfde047, offset: 0.0, period: 4.8 },
    { x: 7.2, y: 10.4, z: -27, col: 0xf472b6, offset: 1.7, period: 5.4 },
    { x: 0.6, y: 11.4, z: -29, col: 0x38bdf8, offset: 3.1, period: 6.0 },
  ];
  const geoSpark = trackGeo(new THREE.SphereGeometry(0.13, 6, 5));
  fwSpecs.forEach((sp) => {
    const fg = new THREE.Group();
    fg.position.set(sp.x, sp.y, sp.z);
    const mat = trackMat(new THREE.MeshBasicMaterial({ color: sp.col, transparent: true, opacity: 0, depthWrite: false }));
    const sparks: THREE.Mesh[] = [];
    const dirs: THREE.Vector3[] = [];
    for (let i = 0; i < 16; i += 1) {
      const sMesh = new THREE.Mesh(geoSpark, mat);
      fg.add(sMesh);
      sparks.push(sMesh);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 16);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      dirs.push(new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)));
    }
    group.add(fg);
    fireworks.push({
      group: fg,
      sparks,
      dirs,
      originX: sp.x,
      originY: sp.y,
      originZ: sp.z,
      cycleOffset: sp.offset,
      period: sp.period,
      mat,
    });
  });

  // ---------------------------------------------------------------------------
  // Animation Loop (Zero-GC)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    // Scroll river texture smoothly downstream
    riverTex.offset.x = (timeSec * 0.04) % 1;
    riverTex.offset.y = Math.sin(timeSec * 0.25) * 0.02;
    moonReflMat.opacity = 0.22 + Math.sin(timeSec * 1.4) * 0.06;

    // Subtle moon halo pulse
    const mScale = 1 + Math.sin(timeSec * 0.8) * 0.035;
    moonHalo.scale.setScalar(mScale);

    // Quay lanterns warm shimmer
    for (let i = 0; i < quayLamps.length; i += 1) {
      const pulse = 0.96 + Math.sin(timeSec * 2.2 + i * 0.9) * 0.06;
      quayLamps[i].scale.setScalar(pulse);
    }

    // Racing longboats glide across river with synchronized oarsmen
    const raceBoost = isBoosted("bot_boat_race", timeSec) ? 1.85 : 1.0;
    for (let b = 0; b < racingBoats.length; b += 1) {
      const boat = racingBoats[b];
      const u = (((timeSec * boat.speed * raceBoost + boat.phase * 4) % (boat.span * 2)) + boat.span * 2) % (boat.span * 2);
      const bx = (u - boat.span) * boat.dir;
      boat.group.position.x = bx;
      boat.group.position.y = -0.22 + Math.sin(timeSec * 2.8 + boat.phase) * 0.035;

      const stroke = Math.sin(timeSec * 6.8 * raceBoost + boat.phase);
      for (let o = 0; o < boat.oars.length; o += 1) {
        boat.oars[o].rotation.z = stroke * 0.45;
      }
      for (let p = 0; p < boat.paddlers.length; p += 1) {
        boat.paddlers[p].rotation.z = stroke * 0.14;
      }
      boat.wake.scale.x = 0.85 + Math.abs(stroke) * 0.35;
    }

    // Illuminated royal barges (ប្រទីប) drift calmly & sparkle
    for (let f = 0; f < pratipBarges.length; f += 1) {
      const b = pratipBarges[f];
      const u = (((timeSec * b.speed + b.phase * 6) % (b.span * 2)) + b.span * 2) % (b.span * 2);
      b.group.position.x = (u - b.span) * b.dir;
      b.group.position.y = -0.22 + Math.sin(timeSec * 1.3 + b.phase) * 0.04;
      for (let l = 0; l < b.lights.length; l += 1) {
        const sc = 0.82 + Math.abs(Math.sin(timeSec * 4.5 + l * 0.65 + b.phase)) * 0.38;
        b.lights[l].scale.setScalar(sc);
      }
    }

    // Ork Ambok altar candle flicker & incense smoke
    for (let c = 0; c < candleFlames.length; c += 1) {
      const fl = 0.85 + Math.sin(timeSec * 14 + c * 2.1) * 0.18;
      candleFlames[c].scale.set(1, fl, 1);
    }
    for (let s = 0; s < smokePuffs.length; s += 1) {
      const cyc = ((timeSec * 0.42 + s * 0.25) % 1 + 1) % 1;
      smokePuffs[s].position.y = 1.18 + cyc * 1.05;
      smokePuffs[s].position.x = Math.sin(timeSec * 1.2 + s * 1.3) * 0.09;
      smokePuffs[s].scale.setScalar(0.65 + cyc * 0.9);
    }

    // Drum cheer pulse when boosted
    const drumBoost = isBoosted("bot_drum_arch", timeSec) ? 2.1 : 1.0;
    skorChey.scale.setScalar(1 + Math.abs(Math.sin(timeSec * 4.6 * drumBoost)) * 0.04 * drumBoost);

    // Floating lotus lanterns gently orbiting & bobbing
    const poolBoost = isBoosted("bot_lotus_pool", timeSec) ? 1.9 : 1.0;
    for (let i = 0; i < floatingLotuses.length; i += 1) {
      const a = (i / floatingLotuses.length) * Math.PI * 2 + timeSec * 0.22 * poolBoost;
      floatingLotuses[i].position.set(Math.cos(a) * 0.56, 0.12 + Math.sin(timeSec * 2.4 + i) * 0.025, Math.sin(a) * 0.56);
    }

    // Gentle palm crown breeze
    for (let i = 0; i < palmCrowns.length; i += 1) {
      palmCrowns[i].rotation.z = Math.sin(timeSec * 1.1 + i * 1.5) * 0.055;
    }

    // Celebratory fireworks bursting over the river
    for (let f = 0; f < fireworks.length; f += 1) {
      const fw = fireworks[f];
      const cyc = (((timeSec + fw.cycleOffset) % fw.period) + fw.period) % fw.period;
      const frac = cyc / 2.2;
      if (frac > 1) {
        fw.group.visible = false;
        continue;
      }
      fw.group.visible = true;
      const spread = 0.2 + frac * 3.1;
      const droop = frac * frac * 0.95;
      for (let i = 0; i < fw.sparks.length; i += 1) {
        const d = fw.dirs[i];
        fw.sparks[i].position.set(d.x * spread, d.y * spread - droop, d.z * spread);
      }
      fw.mat.opacity = Math.max(0, (1 - frac) * 0.92);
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
    anchors.length = 0;
    boosts.clear();
  };

  return { update, updateProximity, interactAtWorldPoint, dispose };
}
