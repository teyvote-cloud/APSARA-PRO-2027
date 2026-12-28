import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type ChineseMaleLifeStageId =
  | "cn_male_baby_8m"
  | "cn_male_boy_5y"
  | "cn_male_teen_14y"
  | "cn_male_young_23y"
  | "cn_male_adult_38y"
  | "cn_male_mid_54y"
  | "cn_male_senior_69y"
  | "cn_male_elder_83y";

interface RigTracker {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex: <T extends THREE.Texture>(t: T) => T;
  dispose: () => void;
}

function createRigTracker(): RigTracker {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  return {
    trackGeo: <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    },
    trackMat: <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    },
    trackTex: <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function createEyeTexture(
  irisColor: string,
  edgeColor: string,
  maxAnisotropy: number,
  sizeFactor = 1.0
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const rx = Math.round(78 * sizeFactor);
    const ry = Math.round(90 * sizeFactor);
    ctx.fillStyle = "#161114";
    ctx.beginPath();
    ctx.ellipse(128, 128, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    const iris = ctx.createRadialGradient(128, 120, 14, 128, 134, ry * 0.8);
    iris.addColorStop(0, "#100d0d");
    iris.addColorStop(0.55, irisColor);
    iris.addColorStop(0.88, edgeColor);
    iris.addColorStop(1, "#181316");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, rx * 0.82, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0a0809";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 0.45, ry * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm candid eye catchlights
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(104, 96, 17 * sizeFactor, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(154, 152, 8 * sizeFactor, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createStageOutfitTexture(
  stage: ChineseMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "cn_male_baby_8m") {
      // Blue romper base
      ctx.fillStyle = "#3f72a8";
      ctx.fillRect(0, 0, 256, 256);
      // Soft cotton weave lines
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      for (let y = 0; y < 256; y += 8) ctx.fillRect(0, y, 256, 2);
      // Cream traditional tiger baby bib centered front (uv wraps around cylinder: front = ~128)
      ctx.fillStyle = "#f4efe2";
      ctx.beginPath();
      ctx.roundRect(74, 16, 108, 150, 28);
      ctx.fill();
      ctx.strokeStyle = "#d99b43";
      ctx.lineWidth = 6;
      ctx.stroke();
      // Cute tiger head motif
      ctx.fillStyle = "#e68a24";
      ctx.beginPath();
      ctx.arc(128, 92, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(102, 64, 11, 0, Math.PI * 2);
      ctx.arc(154, 64, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1f1a17";
      ctx.fillRect(120, 62, 16, 6);
      ctx.fillRect(114, 72, 28, 5);
      ctx.beginPath();
      ctx.arc(114, 90, 5, 0, Math.PI * 2);
      ctx.arc(142, 90, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.ellipse(128, 106, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#c2410c";
      ctx.beginPath();
      ctx.arc(128, 102, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "cn_male_boy_5y") {
      // Cheerful striped knit shirt (cream, navy, brown, teal)
      const stripes = ["#e8e2d5", "#273b54", "#8b6344", "#517b8e", "#e8e2d5", "#312e38"];
      for (let y = 0; y < 256; y += 22) {
        ctx.fillStyle = stripes[Math.floor(y / 22) % stripes.length];
        ctx.fillRect(0, y, 256, 22);
      }
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      for (let x = 0; x < 256; x += 6) ctx.fillRect(x, 0, 1, 256);
    } else if (stage === "cn_male_teen_14y") {
      // Iconic blue-and-white Chinese school tracksuit jacket
      ctx.fillStyle = "#1d63b8";
      ctx.fillRect(0, 0, 256, 256);
      // White V chevron chest panel
      ctx.fillStyle = "#f4f7fb";
      ctx.beginPath();
      ctx.moveTo(44, 0);
      ctx.lineTo(212, 0);
      ctx.lineTo(128, 148);
      ctx.closePath();
      ctx.fill();
      // Center zipper line
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 0);
      ctx.lineTo(128, 256);
      ctx.stroke();
      // Small school emblem circle
      ctx.strokeStyle = "#1d63b8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(158, 72, 12, 0, Math.PI * 2);
      ctx.stroke();
    } else if (stage === "cn_male_young_23y") {
      // Denim jacket over white t-shirt
      ctx.fillStyle = "#3f658e";
      ctx.fillRect(0, 0, 256, 256);
      // Denim twill texture
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.lineWidth = 1;
      for (let i = -256; i < 512; i += 6) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 256, 256);
        ctx.stroke();
      }
      // White inner tee V-opening
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(98, 0, 60, 256);
      // Jacket stitch lines & brass buttons
      ctx.strokeStyle = "#d4a359";
      ctx.lineWidth = 2;
      ctx.strokeRect(58, 76, 32, 34);
      ctx.strokeRect(166, 76, 32, 34);
      ctx.fillStyle = "#d9b46c";
      for (let y = 44; y <= 204; y += 52) {
        ctx.beginPath();
        ctx.arc(92, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage === "cn_male_adult_38y") {
      // Muted olive-gray work button-down shirt
      ctx.fillStyle = "#6c6f64";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(0,0,0,0.06)";
      for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 256, 1);
      // Center placket & buttons
      ctx.fillStyle = "#5c5f55";
      ctx.fillRect(118, 0, 20, 256);
      ctx.fillStyle = "#d6d3c9";
      for (let y = 32; y <= 220; y += 46) {
        ctx.beginPath();
        ctx.arc(128, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Chest pocket
      ctx.strokeStyle = "#4c4f46";
      ctx.lineWidth = 2;
      ctx.strokeRect(150, 74, 42, 46);
    } else if (stage === "cn_male_mid_54y") {
      // Dark charcoal zip jacket over deep navy knit sweater
      ctx.fillStyle = "#2b3035";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#16263d";
      ctx.fillRect(92, 0, 72, 256);
      // Knit ribs on inner sweater
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      for (let x = 96; x < 164; x += 8) ctx.fillRect(x, 0, 2, 256);
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(92, 256);
      ctx.moveTo(164, 0);
      ctx.lineTo(164, 256);
      ctx.stroke();
    } else if (stage === "cn_male_senior_69y") {
      // Dark traditional quilted padded vest over collared gray shirt
      ctx.fillStyle = "#242c38";
      ctx.fillRect(0, 0, 256, 256);
      // Quilted horizontal & vertical padding lines
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = 3;
      for (let y = 24; y < 256; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      // Inner light gray collared shirt V
      ctx.fillStyle = "#8a929e";
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 72);
      ctx.closePath();
      ctx.fill();
      // Chinese frog buttons (pankou)
      ctx.fillStyle = "#111827";
      for (let y = 94; y <= 200; y += 36) {
        ctx.fillRect(108, y, 40, 6);
        ctx.beginPath();
        ctx.arc(128, y + 3, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // 83y elder: dark traditional padded cotton tang jacket
      ctx.fillStyle = "#1c222a";
      ctx.fillRect(0, 0, 256, 256);
      // Subtle diamond quilting
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 2;
      for (let i = -256; i < 512; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 256, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i + 256, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
      }
      // Traditional knot frog buttons down center
      ctx.fillStyle = "#0f1419";
      for (let y = 44; y <= 212; y += 42) {
        ctx.fillRect(104, y, 48, 7);
        ctx.beginPath();
        ctx.arc(128, y + 3.5, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

interface StageVisualConfig {
  stage: ChineseMaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  pantsHex: number;
  sleeveHex: number;
  shoeHex: number;
  cheekHex: number;
  bodyScaleY: number;
  bodyScaleXZ: number;
  headScale: number;
  eyeScale: number;
  hairStyle: "baby_wisps" | "crew_cut" | "teen_messy" | "modern_neat" | "adult_short" | "mid_gray" | "senior_receding" | "elder_thin";
  prop: "none" | "toy" | "backpack_strap" | "cane";
}

const STAGE_VISUALS: Record<ChineseMaleLifeStageId, StageVisualConfig> = {
  cn_male_baby_8m: {
    stage: "cn_male_baby_8m",
    skinHex: 0xf8d4c0,
    hairHex: 0x231a18,
    pantsHex: 0x3b6ca4,
    sleeveHex: 0x3f72a8,
    shoeHex: 0xf1f5f9,
    cheekHex: 0xf4a09e,
    bodyScaleY: 0.78,
    bodyScaleXZ: 1.06,
    headScale: 1.12,
    eyeScale: 1.08,
    hairStyle: "baby_wisps",
    prop: "none",
  },
  cn_male_boy_5y: {
    stage: "cn_male_boy_5y",
    skinHex: 0xf3c8ae,
    hairHex: 0x1b1616,
    pantsHex: 0x1e2530,
    sleeveHex: 0x273b54,
    shoeHex: 0x334155,
    cheekHex: 0xf0a69c,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.02,
    hairStyle: "crew_cut",
    prop: "toy",
  },
  cn_male_teen_14y: {
    stage: "cn_male_teen_14y",
    skinHex: 0xefc0a2,
    hairHex: 0x141216,
    pantsHex: 0x1d4d91,
    sleeveHex: 0x1d63b8,
    shoeHex: 0xe2e8f0,
    cheekHex: 0xe8a596,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.96,
    hairStyle: "teen_messy",
    prop: "backpack_strap",
  },
  cn_male_young_23y: {
    stage: "cn_male_young_23y",
    skinHex: 0xedbba0,
    hairHex: 0x151317,
    pantsHex: 0x181d26,
    sleeveHex: 0x3f658e,
    shoeHex: 0x262930,
    cheekHex: 0xe49f90,
    bodyScaleY: 1.03,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "modern_neat",
    prop: "none",
  },
  cn_male_adult_38y: {
    stage: "cn_male_adult_38y",
    skinHex: 0xe6b18f,
    hairHex: 0x1c1a1c,
    pantsHex: 0x2f343a,
    sleeveHex: 0x6c6f64,
    shoeHex: 0x201d1b,
    cheekHex: 0xdc9984,
    bodyScaleY: 1.04,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "adult_short",
    prop: "none",
  },
  cn_male_mid_54y: {
    stage: "cn_male_mid_54y",
    skinHex: 0xe0ab89,
    hairHex: 0x25272b,
    templeStreakHex: 0x94a3b8,
    pantsHex: 0x1f2733,
    sleeveHex: 0x2b3035,
    shoeHex: 0x1a191a,
    cheekHex: 0xd69682,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    prop: "none",
  },
  cn_male_senior_69y: {
    stage: "cn_male_senior_69y",
    skinHex: 0xd8a381,
    hairHex: 0x8d959f,
    templeStreakHex: 0xcbd5e1,
    pantsHex: 0x1b2029,
    sleeveHex: 0x242c38,
    shoeHex: 0x181a1f,
    cheekHex: 0xcf917f,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_receding",
    prop: "none",
  },
  cn_male_elder_83y: {
    stage: "cn_male_elder_83y",
    skinHex: 0xd4a182,
    hairHex: 0xe6e8ec,
    pantsHex: 0x151920,
    sleeveHex: 0x1c222a,
    shoeHex: 0x151517,
    cheekHex: 0xc78f7d,
    bodyScaleY: 0.93,
    bodyScaleXZ: 0.98,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_thin",
    prop: "cane",
  },
};

export function buildChibiChineseMaleLifeDoll(
  stage: ChineseMaleLifeStageId,
  maxAnisotropy = 4
): ChibiApsaraDollRig {
  const cfg = STAGE_VISUALS[stage];
  const t = createRigTracker();

  const root = new THREE.Group();
  const shadowMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.46, 20)),
    t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x090b10,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    )
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.01;
  root.add(shadowMesh);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.42;
  bodyPivot.scale.set(cfg.bodyScaleXZ, cfg.bodyScaleY, cfg.bodyScaleXZ);
  root.add(bodyPivot);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skinHex, roughness: 0.72, metalness: 0.0 })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.hairHex, roughness: 0.68, metalness: 0.04 })
  );
  const outfitTex = t.trackTex(createStageOutfitTexture(stage, maxAnisotropy));
  const outfitMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.74, metalness: 0.04 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.72, metalness: 0.04 })
  );
  const pantsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.pantsHex, roughness: 0.76, metalness: 0.04 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.6, metalness: 0.08 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.85,
      transparent: true,
      opacity: stage === "cn_male_baby_8m" ? 0.55 : 0.28,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8e3b3f, roughness: 0.62, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.12,
      roughness: 0.35,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0x78350f,
      emissiveIntensity: 0.1,
      roughness: 0.35,
    })
  );

  // Lower pants/hips
  const hips = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.25, 0.27, 0.26, 18)),
    pantsMat
  );
  hips.position.y = 0.13;
  bodyPivot.add(hips);

  // Torso jacket / shirt
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.235, 0.265, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  // Rotate so uv center (0.5) faces forward +Z
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  // Subtle shoulder collar ring
  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.16, 0.032, 8, 20)),
    stage === "cn_male_baby_8m" ? skinMat : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  // Backpack strap accent for 14y teenager
  if (cfg.prop === "backpack_strap") {
    const strapMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 })
    );
    for (const s of [-1, 1] as const) {
      const strap = new THREE.Mesh(
        t.trackGeo(new THREE.BoxGeometry(0.055, 0.42, 0.04)),
        strapMat
      );
      strap.position.set(s * 0.17, 0.5, 0.21);
      bodyPivot.add(strap);
    }
  }

  // Hidden neutral ribbon pivots so standard rig contract works cleanly
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  // Legs
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.078, stage === "cn_male_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "cn_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.32);
    shoe.position.set(0, stage === "cn_male_baby_8m" ? -0.25 : -0.34, 0.045);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.275, 0.62, 0);
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "cn_male_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "cn_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // Right-hand prop pivot (`hammerPivot` standard socket)
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "toy") {
    // Colorful small toy block/bot for the 5-year-old boy
    const toyBody = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.11, 0.12, 0.09)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.42 }))
    );
    toyBody.position.set(0, -0.02, 0.05);
    const toyTop = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.048, 10, 10)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 }))
    );
    toyTop.position.set(0, 0.065, 0.05);
    hammerPivot.add(toyBody, toyTop);
  } else if (cfg.prop === "cane") {
    // Polished wooden walking cane with curved J-handle & brass tip for 83yo elder
    const woodMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x6b3a17, roughness: 0.42, metalness: 0.08 })
    );
    const brassMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.3, metalness: 0.85 })
    );
    const shaft = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.026, 0.022, 0.92, 12)),
      woodMat
    );
    shaft.position.set(0.04, -0.34, 0.09);
    const handle = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.068, 0.025, 10, 18, Math.PI)),
      woodMat
    );
    handle.position.set(0.04, 0.12, 0.022);
    handle.rotation.y = Math.PI / 2;
    const tip = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.024, 0.026, 0.07, 10)),
      brassMat
    );
    tip.position.set(0.04, -0.8, 0.09);
    hammerPivot.add(shaft, handle, tip);
  }

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.72, 0);
  headPivot.scale.setScalar(cfg.headScale);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.39, 26, 22)), skinMat);
  head.scale.set(1.03, 0.97, 0.98);
  head.position.y = 0.34;
  headPivot.add(head);

  // Ears
  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), skinMat);
    ear.scale.set(0.58, 0.98, 0.65);
    ear.position.set(s * 0.39, 0.31, -0.02);
    headPivot.add(ear);
  }

  // Soft cheeks
  for (const s of [-1, 1] as const) {
    const cheek = new THREE.Mesh(t.trackGeo(new THREE.CircleGeometry(0.075, 12)), cheekMat);
    cheek.position.set(s * 0.22, 0.24, 0.355);
    cheek.rotation.y = s * 0.38;
    headPivot.add(cheek);
  }

  // Distinct nose bridge
  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 10, 8)), skinMat);
  nose.scale.set(0.95, 0.85, 1.15);
  nose.position.set(0, 0.275, 0.385);
  headPivot.add(nose);

  // Stage-specific hair progression
  if (cfg.hairStyle === "baby_wisps") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(
        t.trackGeo(new THREE.ConeGeometry(0.032, 0.14, 6)),
        hairMat
      );
      wisp.position.set(i * 0.055, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
  } else {
    const capY = cfg.hairStyle === "senior_receding" || cfg.hairStyle === "elder_thin" ? 0.44 : 0.4;
    const capRadius = cfg.hairStyle === "elder_thin" ? 0.385 : 0.405;
    const cap = new THREE.Mesh(
      t.trackGeo(
        new THREE.SphereGeometry(capRadius, 22, 16, 0, Math.PI * 2, 0, Math.PI * (cfg.hairStyle === "elder_thin" ? 0.46 : 0.56))
      ),
      hairMat
    );
    cap.position.set(0, capY, -0.025);
    headPivot.add(cap);

    if (cfg.hairStyle === "teen_messy" || cfg.hairStyle === "modern_neat") {
      for (let i = -3; i <= 3; i += 1) {
        const spike = new THREE.Mesh(
          t.trackGeo(new THREE.ConeGeometry(0.065, cfg.hairStyle === "teen_messy" ? 0.16 : 0.13, 6)),
          hairMat
        );
        spike.position.set(i * 0.085, 0.65 - Math.abs(i) * 0.025, 0.24 - Math.abs(i) * 0.03);
        spike.rotation.x = 0.62;
        spike.rotation.z = -i * 0.14;
        headPivot.add(spike);
      }
    }

    if (cfg.templeStreakHex) {
      const streakMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: cfg.templeStreakHex, roughness: 0.64 })
      );
      for (const s of [-1, 1] as const) {
        const sideLock = new THREE.Mesh(
          t.trackGeo(new THREE.BoxGeometry(0.075, 0.2, 0.14)),
          streakMat
        );
        sideLock.position.set(s * 0.355, 0.42, 0.05);
        headPivot.add(sideLock);
      }
    }
  }

  // Subtle wisdom lines for 69y & 83y elders
  if (stage === "cn_male_senior_69y" || stage === "cn_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8f6249,
        transparent: true,
        opacity: stage === "cn_male_elder_83y" ? 0.45 : 0.26,
      })
    );
    const lines = stage === "cn_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)), lineMat);
      crease.position.set(0, 0.505 + i * 0.032, 0.378);
      headPivot.add(crease);
    }
  }

  // Eyes
  const eyeTex = t.trackTex(createEyeTexture("#463022", "#6e4b36", maxAnisotropy, cfg.eyeScale));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));
  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.18, 0.19));

  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.155, 0.355, 0.39);
  leftEyePivot.rotation.y = -0.18;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.155, 0.355, 0.39);
  rightEyePivot.rotation.y = 0.18;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  // Mouth (5yo boy shows cute missing-tooth mischievous grin!)
  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.185, 0.395);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.056, 0.014, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  if (stage === "cn_male_boy_5y") {
    const toothMat = t.trackMat(new THREE.MeshBasicMaterial({ color: 0xfefefe }));
    const toothL = new THREE.Mesh(t.trackGeo(new THREE.PlaneGeometry(0.025, 0.022)), toothMat);
    toothL.position.set(-0.018, -0.008, 0.004);
    mouthPivot.add(toothL);
  }
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.046, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x5c1926 }))
  );
  mouthOpenMesh.position.set(0, -0.01, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose
  ): void => {
    if (cfg.prop === "cane") {
      hammerPivot.rotation.x = Math.max(-0.22, Math.min(0.22, Math.sin(timeSec * 2.2) * 0.04 - pose.rightArmX * 0.15));
    } else if (cfg.prop === "toy") {
      hammerPivot.rotation.z = Math.sin(timeSec * 3.8) * 0.18;
    }
  };

  return {
    root,
    bodyPivot,
    headPivot,
    leftEyePivot,
    rightEyePivot,
    leftArmPivot,
    rightArmPivot,
    hammerPivot,
    leftLegPivot,
    rightLegPivot,
    leftRibbonPivot,
    rightRibbonPivot,
    mouthPivot,
    mouthOpenMesh,
    crownGemMat,
    wandGlowMat,
    shadowMesh,
    updateTurnaround,
    dispose: t.dispose,
  };
}

export type ChineseFemaleLifeStageId =
  | "cn_female_baby_8m"
  | "cn_female_girl_5y"
  | "cn_female_teen_14y"
  | "cn_female_young_22y"
  | "cn_female_adult_38y"
  | "cn_female_mid_54y"
  | "cn_female_senior_68y"
  | "cn_female_elder_83y";

function createFemaleStageOutfitTexture(
  stage: ChineseFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "cn_female_baby_8m") {
      // Traditional red quilted cotton vest with diamond stitches + cute tiger bib accent
      ctx.fillStyle = "#c82333";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(0,0,0,0.22)";
      ctx.lineWidth = 2;
      for (let i = -256; i < 512; i += 28) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 256, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i + 256, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
      }
      // Cream tiger-pattern bib patch on front chest
      ctx.fillStyle = "#f7f1e3";
      ctx.beginPath();
      ctx.roundRect(82, 18, 92, 128, 24);
      ctx.fill();
      ctx.strokeStyle = "#e67e22";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.fillStyle = "#ea8623";
      ctx.beginPath();
      ctx.arc(128, 84, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(106, 62, 9, 0, Math.PI * 2);
      ctx.arc(150, 62, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1f1a17";
      ctx.fillRect(120, 62, 16, 5);
      ctx.beginPath();
      ctx.arc(117, 83, 4.5, 0, Math.PI * 2);
      ctx.arc(139, 83, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "cn_female_girl_5y") {
      // Colorful childhood rainbow knit sweater
      const bands = ["#ec4899", "#fbbf24", "#38bdf8", "#a855f7", "#34d399", "#f43f5e"];
      for (let y = 0; y < 256; y += 22) {
        ctx.fillStyle = bands[Math.floor(y / 22) % bands.length];
        ctx.fillRect(0, y, 256, 22);
      }
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      for (let x = 0; x < 256; x += 10) ctx.fillRect(x, 0, 2, 256);
    } else if (stage === "cn_female_teen_14y") {
      // Blue-and-white Chinese school tracksuit uniform
      ctx.fillStyle = "#1e6ec7";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(48, 0);
      ctx.lineTo(208, 0);
      ctx.lineTo(128, 152);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 0);
      ctx.lineTo(128, 256);
      ctx.stroke();
    } else if (stage === "cn_female_young_22y") {
      // Soft cream linen blouse + subtle green jade pendant
      ctx.fillStyle = "#f1ede4";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(180,165,140,0.15)";
      for (let y = 0; y < 256; y += 8) ctx.fillRect(0, y, 256, 2);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(128, 92);
      ctx.lineTo(160, 0);
      ctx.stroke();
      // Jade pendant
      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.ellipse(128, 102, 10, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "cn_female_adult_38y") {
      // Soft warm cream-rose cardigan over ivory inner blouse
      ctx.fillStyle = "#e6d8d3";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f6f2eb";
      ctx.fillRect(94, 0, 68, 256);
      ctx.fillStyle = "rgba(148,120,110,0.18)";
      for (let x = 0; x < 94; x += 12) ctx.fillRect(x, 0, 3, 256);
      for (let x = 162; x < 256; x += 12) ctx.fillRect(x, 0, 3, 256);
    } else if (stage === "cn_female_mid_54y") {
      // Patterned warm knit cardigan over taupe top
      ctx.fillStyle = "#d8ccc0";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#7c6a60";
      ctx.fillRect(92, 0, 72, 256);
      // Diamond knit motifs on outer cardigan panels
      ctx.fillStyle = "#4b423c";
      for (let y = 24; y < 240; y += 36) {
        for (const x of [36, 68, 188, 220]) {
          ctx.beginPath();
          ctx.moveTo(x, y - 10);
          ctx.lineTo(x + 10, y);
          ctx.lineTo(x, y + 10);
          ctx.lineTo(x - 10, y);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (stage === "cn_female_senior_68y") {
      // Traditional navy padded vest with Chinese frog knots + eyeglasses cord
      ctx.fillStyle = "#22344d";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(0,0,0,0.32)";
      ctx.lineWidth = 3;
      for (let y = 28; y < 256; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
      }
      // Frog knots down center
      ctx.fillStyle = "#0f172a";
      for (let y = 78; y <= 198; y += 40) {
        ctx.fillRect(108, y, 40, 6);
        ctx.beginPath();
        ctx.arc(128, y + 3, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle hanging glasses chain + rim
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(100, 0);
      ctx.lineTo(106, 134);
      ctx.moveTo(156, 0);
      ctx.lineTo(150, 134);
      ctx.stroke();
      ctx.strokeRect(102, 134, 22, 12);
      ctx.strokeRect(132, 134, 22, 12);
    } else {
      // 83y elder grandmother: dark traditional padded cotton jacket with diamond quilting
      ctx.fillStyle = "#1f2329";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 2;
      for (let i = -256; i < 512; i += 30) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 256, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i + 256, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
      }
      ctx.fillStyle = "#0f1216";
      for (let y = 44; y <= 212; y += 42) {
        ctx.fillRect(106, y, 44, 6);
        ctx.beginPath();
        ctx.arc(128, y + 3, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

interface FemaleStageVisualConfig {
  stage: ChineseFemaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  pantsHex: number;
  sleeveHex: number;
  shoeHex: number;
  cheekHex: number;
  bodyScaleY: number;
  bodyScaleXZ: number;
  headScale: number;
  eyeScale: number;
  hairStyle: "baby_wisps" | "bob_bangs" | "ponytail" | "shoulder" | "pinned_bun" | "short_perm" | "salt_pepper_bun" | "white_bun";
  prop: "none" | "notebook" | "cane";
}

const FEMALE_STAGE_VISUALS: Record<ChineseFemaleLifeStageId, FemaleStageVisualConfig> = {
  cn_female_baby_8m: {
    stage: "cn_female_baby_8m",
    skinHex: 0xfad7c5,
    hairHex: 0x231918,
    pantsHex: 0x3b3d4a,
    sleeveHex: 0xc82333,
    shoeHex: 0xf8fafc,
    cheekHex: 0xf48c95,
    bodyScaleY: 0.77,
    bodyScaleXZ: 1.05,
    headScale: 1.12,
    eyeScale: 1.09,
    hairStyle: "baby_wisps",
    prop: "none",
  },
  cn_female_girl_5y: {
    stage: "cn_female_girl_5y",
    skinHex: 0xf6cfb8,
    hairHex: 0x1b1516,
    pantsHex: 0x1e2530,
    sleeveHex: 0xec4899,
    shoeHex: 0xf472b6,
    cheekHex: 0xf29da3,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.04,
    hairStyle: "bob_bangs",
    prop: "none",
  },
  cn_female_teen_14y: {
    stage: "cn_female_teen_14y",
    skinHex: 0xf3c6ac,
    hairHex: 0x171216,
    pantsHex: 0x1e5ca6,
    sleeveHex: 0x1e6ec7,
    shoeHex: 0xf1f5f9,
    cheekHex: 0xeca09a,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "ponytail",
    prop: "notebook",
  },
  cn_female_young_22y: {
    stage: "cn_female_young_22y",
    skinHex: 0xf5c8ae,
    hairHex: 0x161116,
    pantsHex: 0x9ca3af,
    sleeveHex: 0xf1ede4,
    shoeHex: 0xd6cfc5,
    cheekHex: 0xec9d95,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.95,
    hairStyle: "shoulder",
    prop: "none",
  },
  cn_female_adult_38y: {
    stage: "cn_female_adult_38y",
    skinHex: 0xefc0a4,
    hairHex: 0x1b1518,
    pantsHex: 0x2d3038,
    sleeveHex: 0xe6d8d3,
    shoeHex: 0x3b3532,
    cheekHex: 0xe2978d,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.92,
    hairStyle: "pinned_bun",
    prop: "none",
  },
  cn_female_mid_54y: {
    stage: "cn_female_mid_54y",
    skinHex: 0xe7b698,
    hairHex: 0x3a2f2e,
    templeStreakHex: 0x94a3b8,
    pantsHex: 0x23262e,
    sleeveHex: 0xd8ccc0,
    shoeHex: 0x2c2725,
    cheekHex: 0xd99287,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.99,
    headScale: 0.96,
    eyeScale: 0.9,
    hairStyle: "short_perm",
    prop: "none",
  },
  cn_female_senior_68y: {
    stage: "cn_female_senior_68y",
    skinHex: 0xdfae90,
    hairHex: 0x7b838e,
    templeStreakHex: 0xcbd5e1,
    pantsHex: 0x1c222b,
    sleeveHex: 0x4b5563,
    shoeHex: 0x1e1f24,
    cheekHex: 0xd08e84,
    bodyScaleY: 0.95,
    bodyScaleXZ: 0.99,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "salt_pepper_bun",
    prop: "none",
  },
  cn_female_elder_83y: {
    stage: "cn_female_elder_83y",
    skinHex: 0xd9a88b,
    hairHex: 0xe9ecf0,
    pantsHex: 0x171a20,
    sleeveHex: 0x1f2329,
    shoeHex: 0x17171a,
    cheekHex: 0xc98a80,
    bodyScaleY: 0.91,
    bodyScaleXZ: 0.96,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "white_bun",
    prop: "cane",
  },
};

export function buildChibiChineseFemaleLifeDoll(
  stage: ChineseFemaleLifeStageId,
  maxAnisotropy = 4
): ChibiApsaraDollRig {
  const cfg = FEMALE_STAGE_VISUALS[stage];
  const t = createRigTracker();

  const root = new THREE.Group();
  const shadowMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.45, 20)),
    t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x090b10,
        transparent: true,
        opacity: 0.33,
        depthWrite: false,
      })
    )
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.01;
  root.add(shadowMesh);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.42;
  bodyPivot.scale.set(cfg.bodyScaleXZ, cfg.bodyScaleY, cfg.bodyScaleXZ);
  root.add(bodyPivot);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skinHex, roughness: 0.72, metalness: 0.0 })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.hairHex, roughness: 0.66, metalness: 0.04 })
  );
  const outfitTex = t.trackTex(createFemaleStageOutfitTexture(stage, maxAnisotropy));
  const outfitMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.74, metalness: 0.04 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.72, metalness: 0.04 })
  );
  const pantsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.pantsHex, roughness: 0.76, metalness: 0.04 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.6, metalness: 0.08 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.85,
      transparent: true,
      opacity: stage === "cn_female_baby_8m" ? 0.58 : 0.32,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9f454d, roughness: 0.62, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0x9d174d,
      emissiveIntensity: 0.12,
      roughness: 0.35,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x065f46,
      emissiveIntensity: 0.1,
      roughness: 0.35,
    })
  );

  // Lower skirt/pants
  const hips = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.24, 0.3, 0.27, 20)),
    pantsMat
  );
  hips.position.y = 0.13;
  bodyPivot.add(hips);

  // Torso jacket / blouse / cardigan
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.225, 0.26, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.155, 0.03, 8, 20)),
    stage === "cn_female_baby_8m" ? skinMat : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.125, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.072, stage === "cn_female_baby_8m" ? 0.11 : 0.18, 6, 12)),
      pantsMat
    );
    leg.position.y = stage === "cn_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.92, 0.52, 1.28);
    shoe.position.set(0, stage === "cn_female_baby_8m" ? -0.25 : -0.34, 0.045);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.26, 0.62, 0);
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.068, stage === "cn_female_baby_8m" ? 0.14 : 0.2, 6, 12)),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "cn_female_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "notebook") {
    const book = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.16, 0.2, 0.03)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }))
    );
    book.position.set(0, -0.02, 0.06);
    const spine = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.03, 0.2, 0.034)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.5 }))
    );
    spine.position.set(-0.075, -0.02, 0.06);
    hammerPivot.add(book, spine);
  } else if (cfg.prop === "cane") {
    const woodMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x6b3a17, roughness: 0.44, metalness: 0.08 })
    );
    const brassMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.3, metalness: 0.85 })
    );
    const shaft = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.024, 0.02, 0.9, 12)),
      woodMat
    );
    shaft.position.set(0.04, -0.33, 0.09);
    const handle = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.064, 0.023, 10, 18, Math.PI)),
      woodMat
    );
    handle.position.set(0.04, 0.12, 0.025);
    handle.rotation.y = Math.PI / 2;
    const tip = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.022, 0.024, 0.068, 10)),
      brassMat
    );
    tip.position.set(0.04, -0.78, 0.09);
    hammerPivot.add(shaft, handle, tip);
  }

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.72, 0);
  headPivot.scale.setScalar(cfg.headScale);
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.385, 26, 22)), skinMat);
  head.scale.set(1.01, 0.97, 0.97);
  head.position.y = 0.34;
  headPivot.add(head);

  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.07, 10, 10)), skinMat);
    ear.scale.set(0.56, 0.95, 0.62);
    ear.position.set(s * 0.38, 0.31, -0.02);
    headPivot.add(ear);
  }

  for (const s of [-1, 1] as const) {
    const cheek = new THREE.Mesh(t.trackGeo(new THREE.CircleGeometry(0.076, 12)), cheekMat);
    cheek.position.set(s * 0.215, 0.24, 0.352);
    cheek.rotation.y = s * 0.38;
    headPivot.add(cheek);
  }

  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.032, 10, 8)), skinMat);
  nose.scale.set(0.92, 0.84, 1.12);
  nose.position.set(0, 0.275, 0.38);
  headPivot.add(nose);

  // Stage-specific female hair styles
  if (cfg.hairStyle === "baby_wisps") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.028, 0.13, 6)), hairMat);
      wisp.position.set(i * 0.052, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
  } else {
    const cap = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.405, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      hairMat
    );
    cap.position.set(0, 0.4, -0.02);
    headPivot.add(cap);

    if (cfg.hairStyle === "bob_bangs" || cfg.hairStyle === "shoulder") {
      const len = cfg.hairStyle === "shoulder" ? 0.52 : 0.34;
      for (const s of [-1, 1] as const) {
        const sideHair = new THREE.Mesh(
          t.trackGeo(new THREE.BoxGeometry(0.11, len, 0.26)),
          hairMat
        );
        sideHair.position.set(s * 0.355, 0.3 - (len - 0.34) * 0.35, -0.03);
        headPivot.add(sideHair);
      }
      const backHair = new THREE.Mesh(
        t.trackGeo(new THREE.BoxGeometry(0.68, len, 0.16)),
        hairMat
      );
      backHair.position.set(0, 0.28 - (len - 0.34) * 0.35, -0.31);
      headPivot.add(backHair);
    }

    if (cfg.hairStyle === "bob_bangs" || cfg.hairStyle === "ponytail") {
      const bangs = new THREE.Mesh(
        t.trackGeo(new THREE.BoxGeometry(0.48, 0.11, 0.08)),
        hairMat
      );
      bangs.position.set(0, 0.56, 0.33);
      headPivot.add(bangs);
    }

    if (cfg.hairStyle === "ponytail") {
      const tail = new THREE.Mesh(
        t.trackGeo(new THREE.CapsuleGeometry(0.085, 0.32, 6, 12)),
        hairMat
      );
      tail.position.set(0, 0.48, -0.44);
      tail.rotation.x = 0.35;
      headPivot.add(tail);
    }

    if (
      cfg.hairStyle === "pinned_bun" ||
      cfg.hairStyle === "salt_pepper_bun" ||
      cfg.hairStyle === "white_bun"
    ) {
      const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.155, 16, 14)), hairMat);
      bun.position.set(0, 0.52, -0.39);
      headPivot.add(bun);
    }

    if (cfg.hairStyle === "short_perm") {
      for (const s of [-1, 1] as const) {
        const curl = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.18, 12, 12)), hairMat);
        curl.position.set(s * 0.33, 0.42, -0.05);
        headPivot.add(curl);
      }
    }

    if (cfg.templeStreakHex) {
      const streakMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: cfg.templeStreakHex, roughness: 0.64 })
      );
      for (const s of [-1, 1] as const) {
        const streak = new THREE.Mesh(
          t.trackGeo(new THREE.BoxGeometry(0.07, 0.18, 0.12)),
          streakMat
        );
        streak.position.set(s * 0.35, 0.42, 0.05);
        headPivot.add(streak);
      }
    }
  }

  // Subtle wisdom lines for 68y & 83y elders
  if (stage === "cn_female_senior_68y" || stage === "cn_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x8f6249,
        transparent: true,
        opacity: stage === "cn_female_elder_83y" ? 0.42 : 0.24,
      })
    );
    const lines = stage === "cn_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)), lineMat);
      crease.position.set(0, 0.5 + i * 0.03, 0.374);
      headPivot.add(crease);
    }
  }

  const eyeTex = t.trackTex(createEyeTexture("#4b2e1f", "#734b35", maxAnisotropy, cfg.eyeScale));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));
  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.18, 0.19));

  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.15, 0.355, 0.386);
  leftEyePivot.rotation.y = -0.18;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.15, 0.355, 0.386);
  rightEyePivot.rotation.y = 0.18;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.185, 0.39);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.052, 0.013, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.044, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x5c1926 }))
  );
  mouthOpenMesh.position.set(0, -0.01, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose
  ): void => {
    if (cfg.prop === "cane") {
      hammerPivot.rotation.x = Math.max(-0.22, Math.min(0.22, Math.sin(timeSec * 2.2) * 0.04 - pose.rightArmX * 0.15));
    }
  };

  return {
    root,
    bodyPivot,
    headPivot,
    leftEyePivot,
    rightEyePivot,
    leftArmPivot,
    rightArmPivot,
    hammerPivot,
    leftLegPivot,
    rightLegPivot,
    leftRibbonPivot,
    rightRibbonPivot,
    mouthPivot,
    mouthOpenMesh,
    crownGemMat,
    wandGlowMat,
    shadowMesh,
    updateTurnaround,
    dispose: t.dispose,
  };
}

