import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import type { DollPose } from "../utils/roamingDollState";

export type KhmerFemaleLifeStageId =
  | "kh_female_baby_8m"
  | "kh_female_girl_5y"
  | "kh_female_teen_14y"
  | "kh_female_teen_15y"
  | "kh_female_young_22y"
  | "kh_female_adult_38y"
  | "kh_female_mid_54y"
  | "kh_female_senior_68y"
  | "kh_female_elder_83y";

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

function createKhmerEyeTexture(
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
    const rx = Math.round(79 * sizeFactor);
    const ry = Math.round(90 * sizeFactor);
    ctx.fillStyle = "#161012";
    ctx.beginPath();
    ctx.ellipse(128, 128, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    const iris = ctx.createRadialGradient(128, 120, 14, 128, 134, ry * 0.8);
    iris.addColorStop(0, "#100c0b");
    iris.addColorStop(0.55, irisColor);
    iris.addColorStop(0.88, edgeColor);
    iris.addColorStop(1, "#181113");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, rx * 0.82, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0a0708";
    ctx.beginPath();
    ctx.ellipse(128, 126, rx * 0.46, ry * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();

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

function drawCheckeredKramaBand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  primary: string,
  light: string
): void {
  const step = 10;
  for (let py = y; py < y + h; py += step) {
    for (let px = x; px < x + w; px += step) {
      const ix = Math.floor((px - x) / step);
      const iy = Math.floor((py - y) / step);
      ctx.fillStyle = (ix + iy) % 2 === 0 ? primary : light;
      ctx.fillRect(px, py, Math.min(step, x + w - px), Math.min(step, y + h - py));
    }
  }
}

function createKhmerFemaleOutfitTexture(
  stage: KhmerFemaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "kh_female_baby_8m") {
      // Warm crimson quilted Khmer baby vest with gold trim + cute tiger-pattern bib on front
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(253,224,71,0.28)";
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
      // Cream traditional tiger bib centered on front (+Z)
      ctx.fillStyle = "#fbf4e2";
      ctx.beginPath();
      ctx.roundRect(78, 16, 100, 138, 26);
      ctx.fill();
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 5;
      ctx.stroke();
      // Tiger face motif
      ctx.fillStyle = "#ea8623";
      ctx.beginPath();
      ctx.arc(128, 86, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(104, 62, 10, 0, Math.PI * 2);
      ctx.arc(152, 62, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1f1a17";
      ctx.fillRect(119, 60, 18, 5);
      ctx.fillRect(114, 69, 28, 4);
      ctx.beginPath();
      ctx.arc(116, 84, 4.8, 0, Math.PI * 2);
      ctx.arc(140, 84, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.ellipse(128, 99, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#9a3412";
      ctx.beginPath();
      ctx.arc(128, 95, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "kh_female_girl_5y") {
      // Bright coral-saffron village cotton top with small white jasmine blossoms
      ctx.fillStyle = "#ec6c54";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(0, 218, 256, 18);
      ctx.fillStyle = "#f8fafc";
      const flowers = [
        [44, 66], [96, 128], [156, 58], [210, 142],
        [68, 178], [134, 168], [188, 96], [122, 86],
      ];
      for (const [fx, fy] of flowers) {
        for (let a = 0; a < 5; a += 1) {
          const ang = (a * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(ang) * 7, fy + Math.sin(ang) * 7, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(fx, fy, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
      }
    } else if (stage === "kh_female_teen_15y") {
      // Lively casual 15y teen girl: pastel coral cardigan over cream tee + gold pin buttons
      ctx.fillStyle = "#fef3e7";
      ctx.fillRect(0, 0, 256, 256);
      // Coral-rose cardigan side panels
      ctx.fillStyle = "#fb7185";
      ctx.fillRect(0, 0, 88, 256);
      ctx.fillRect(168, 0, 88, 256);
      // Soft knit ribbing
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      for (let x = 8; x < 256; x += 14) {
        if (x < 86 || x > 170) ctx.fillRect(x, 0, 3, 256);
      }
      // Subtle gold accent trim along cardigan edges
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(86, 0, 4, 256);
      ctx.fillRect(166, 0, 4, 256);
      // Small heart/star emblem on cream chest
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.arc(128, 86, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "kh_female_teen_14y") {
      // Cambodian high school uniform: crisp white blouse, navy tie ribbon & subtle name badge
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#1e3a8a";
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(128, 72);
      ctx.lineTo(170, 0);
      ctx.lineTo(156, 0);
      ctx.lineTo(128, 48);
      ctx.lineTo(100, 0);
      ctx.closePath();
      ctx.fill();
      // Small blue center ribbon & buttons
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.moveTo(118, 56);
      ctx.lineTo(138, 56);
      ctx.lineTo(134, 120);
      ctx.lineTo(128, 134);
      ctx.lineTo(122, 120);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      for (let y = 148; y <= 228; y += 36) {
        ctx.beginPath();
        ctx.arc(128, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Red/gold school name tag on left chest
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(156, 78, 38, 12);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(160, 82, 30, 4);
    } else if (stage === "kh_female_young_22y") {
      // Graceful cream-gold Khmer silk blouse (av pak) with gold lace collar & pendant
      ctx.fillStyle = "#f6efe0";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(217,164,65,0.4)";
      ctx.lineWidth = 3;
      for (let x = 16; x < 256; x += 28) {
        for (let y = 24; y < 240; y += 34) {
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = "#d9a441";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(128, 0, 48, 0.15, Math.PI - 0.15);
      ctx.stroke();
      // Delicate gold rumduol pendant
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(96, 26);
      ctx.lineTo(128, 92);
      ctx.lineTo(160, 26);
      ctx.stroke();
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.arc(128, 96, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "kh_female_adult_38y") {
      // Warm rose-terracotta silk blouse with diagonal red-and-white checkered Khmer krama sash
      ctx.fillStyle = "#c86d6b";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      for (let y = 0; y < 256; y += 10) ctx.fillRect(0, y, 256, 2);
      ctx.save();
      ctx.translate(128, 128);
      ctx.rotate(-0.42);
      drawCheckeredKramaBand(ctx, -180, -24, 360, 48, "#b91c1c", "#fef2f2");
      ctx.restore();
      ctx.fillStyle = "#f5d0a9";
      for (let y = 34; y <= 214; y += 44) {
        ctx.beginPath();
        ctx.arc(128, y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage === "kh_female_mid_54y") {
      // Traditional deep teal Khmer floral blouse with subtle golden woven diamond trim
      ctx.fillStyle = "#1f6a6f";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#d9a441";
      for (let y = 32; y < 224; y += 38) {
        for (let x = 24; x < 240; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, y - 9);
          ctx.lineTo(x + 9, y);
          ctx.lineTo(x, y + 9);
          ctx.lineTo(x - 9, y);
          ctx.closePath();
          ctx.fill();
        }
      }
      // Subtle center placket with pearl buttons
      ctx.fillStyle = "#164e52";
      ctx.fillRect(114, 0, 28, 256);
      ctx.fillStyle = "#f1f5f9";
      for (let y = 36; y <= 220; y += 42) {
        ctx.beginPath();
        ctx.arc(128, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage === "kh_female_senior_68y") {
      // Classic Khmer temple white/cream av phea blouse with purple checkered sbai/krama + hanging glasses
      ctx.fillStyle = "#f5f1e8";
      ctx.fillRect(0, 0, 256, 256);
      ctx.save();
      ctx.translate(128, 118);
      ctx.rotate(-0.46);
      drawCheckeredKramaBand(ctx, -180, -22, 360, 44, "#7e22ce", "#faf5ff");
      ctx.restore();
      // Hanging gold reading glasses on chest
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(98, 0);
      ctx.lineTo(106, 134);
      ctx.moveTo(158, 0);
      ctx.lineTo(150, 134);
      ctx.stroke();
      ctx.strokeRect(102, 134, 22, 12);
      ctx.strokeRect(132, 134, 22, 12);
    } else {
      // 83yo Khmer grandmother: crisp white cotton temple blouse with frog knots & muted indigo-white krama shawl
      ctx.fillStyle = "#ece9e2";
      ctx.fillRect(0, 0, 256, 256);
      ctx.save();
      ctx.translate(128, 108);
      ctx.rotate(0.38);
      drawCheckeredKramaBand(ctx, -180, -24, 360, 48, "#334155", "#f8fafc");
      ctx.restore();
      // Traditional cloth knot buttons down front
      ctx.fillStyle = "#64748b";
      for (let y = 52; y <= 212; y += 40) {
        ctx.fillRect(108, y, 40, 5);
        ctx.beginPath();
        ctx.arc(128, y + 2.5, 4.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

interface KhmerFemaleStageVisualConfig {
  stage: KhmerFemaleLifeStageId;
  skinHex: number;
  hairHex: number;
  templeStreakHex?: number;
  skirtHex: number;
  skirtTrimHex?: number;
  sleeveHex: number;
  shoeHex: number;
  cheekHex: number;
  bodyScaleY: number;
  bodyScaleXZ: number;
  headScale: number;
  eyeScale: number;
  hairStyle:
    | "baby_wisps"
    | "bob_clip"
    | "ponytail"
    | "shoulder_flower"
    | "pinned_bun"
    | "short_wave"
    | "salt_pepper_bun"
    | "white_bun";
  prop: "none" | "notebook" | "cane";
}

const KHMER_FEMALE_STAGE_VISUALS: Record<KhmerFemaleLifeStageId, KhmerFemaleStageVisualConfig> = {
  kh_female_baby_8m: {
    stage: "kh_female_baby_8m",
    skinHex: 0xefbe9c,
    hairHex: 0x1d1412,
    skirtHex: 0x7f1d1d,
    skirtTrimHex: 0xfbbf24,
    sleeveHex: 0xb91c1c,
    shoeHex: 0xfef3c7,
    cheekHex: 0xf08c8e,
    bodyScaleY: 0.77,
    bodyScaleXZ: 1.05,
    headScale: 1.12,
    eyeScale: 1.09,
    hairStyle: "baby_wisps",
    prop: "none",
  },
  kh_female_girl_5y: {
    stage: "kh_female_girl_5y",
    skinHex: 0xeab592,
    hairHex: 0x191213,
    skirtHex: 0x1e3a5f,
    skirtTrimHex: 0xfbbf24,
    sleeveHex: 0xec6c54,
    shoeHex: 0xf472b6,
    cheekHex: 0xec9294,
    bodyScaleY: 0.87,
    bodyScaleXZ: 0.94,
    headScale: 1.04,
    eyeScale: 1.04,
    hairStyle: "bob_clip",
    prop: "none",
  },
  kh_female_teen_14y: {
    stage: "kh_female_teen_14y",
    skinHex: 0xe6af8a,
    hairHex: 0x161113,
    skirtHex: 0x172b54,
    skirtTrimHex: 0x2563eb,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x1f2937,
    cheekHex: 0xe5908b,
    bodyScaleY: 0.96,
    bodyScaleXZ: 0.9,
    headScale: 0.98,
    eyeScale: 0.98,
    hairStyle: "ponytail",
    prop: "notebook",
  },
  kh_female_teen_15y: {
    stage: "kh_female_teen_15y",
    skinHex: 0xe8b28d,
    hairHex: 0x1a1316,
    skirtHex: 0x334155,
    skirtTrimHex: 0xfb7185,
    sleeveHex: 0xfda4af,
    shoeHex: 0xf1f5f9,
    cheekHex: 0xf472b6,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.91,
    headScale: 0.97,
    eyeScale: 0.97,
    hairStyle: "ponytail",
    prop: "notebook",
  },
  kh_female_young_22y: {
    stage: "kh_female_young_22y",
    skinHex: 0xeab48e,
    hairHex: 0x151013,
    skirtHex: 0x7e2255,
    skirtTrimHex: 0xd9a441,
    sleeveHex: 0xf6efe0,
    shoeHex: 0xd6b888,
    cheekHex: 0xe69188,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.92,
    headScale: 0.96,
    eyeScale: 0.95,
    hairStyle: "shoulder_flower",
    prop: "none",
  },
  kh_female_adult_38y: {
    stage: "kh_female_adult_38y",
    skinHex: 0xdfaa83,
    hairHex: 0x1b1416,
    skirtHex: 0x5c1d32,
    skirtTrimHex: 0xc29243,
    sleeveHex: 0xc86d6b,
    shoeHex: 0x452b22,
    cheekHex: 0xd8887c,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.96,
    headScale: 0.95,
    eyeScale: 0.92,
    hairStyle: "pinned_bun",
    prop: "none",
  },
  kh_female_mid_54y: {
    stage: "kh_female_mid_54y",
    skinHex: 0xd8a17a,
    hairHex: 0x352c2b,
    templeStreakHex: 0x94a3b8,
    skirtHex: 0x1f2a44,
    skirtTrimHex: 0xd9a441,
    sleeveHex: 0x1f6a6f,
    shoeHex: 0x2c2420,
    cheekHex: 0xcf8476,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.99,
    headScale: 0.96,
    eyeScale: 0.9,
    hairStyle: "short_wave",
    prop: "none",
  },
  kh_female_senior_68y: {
    stage: "kh_female_senior_68y",
    skinHex: 0xcf9972,
    hairHex: 0x7a828d,
    templeStreakHex: 0xcbd5e1,
    skirtHex: 0x1e202b,
    skirtTrimHex: 0x7e22ce,
    sleeveHex: 0xf5f1e8,
    shoeHex: 0x1f1e22,
    cheekHex: 0xc47f72,
    bodyScaleY: 0.95,
    bodyScaleXZ: 0.99,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "salt_pepper_bun",
    prop: "none",
  },
  kh_female_elder_83y: {
    stage: "kh_female_elder_83y",
    skinHex: 0xc9946f,
    hairHex: 0xe6eaf0,
    skirtHex: 0x171a22,
    skirtTrimHex: 0x64748b,
    sleeveHex: 0xece9e2,
    shoeHex: 0x181719,
    cheekHex: 0xbc7c6f,
    bodyScaleY: 0.91,
    bodyScaleXZ: 0.96,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "white_bun",
    prop: "cane",
  },
};

export function buildChibiKhmerFemaleLifeDoll(
  stage: KhmerFemaleLifeStageId,
  maxAnisotropy = 4
): ChibiApsaraDollRig {
  const cfg = KHMER_FEMALE_STAGE_VISUALS[stage];
  const t = createRigTracker();

  const root = new THREE.Group();
  const shadowMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.45, 20)),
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
    new THREE.MeshStandardMaterial({ color: cfg.hairHex, roughness: 0.66, metalness: 0.04 })
  );
  const outfitTex = t.trackTex(createKhmerFemaleOutfitTexture(stage, maxAnisotropy));
  const outfitMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: outfitTex, roughness: 0.74, metalness: 0.04 })
  );
  const sleeveMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.sleeveHex, roughness: 0.72, metalness: 0.04 })
  );
  const skirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.skirtHex, roughness: 0.68, metalness: 0.06 })
  );
  const shoeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: cfg.shoeHex, roughness: 0.58, metalness: 0.08 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: cfg.cheekHex,
      roughness: 0.85,
      transparent: true,
      opacity: stage === "kh_female_baby_8m" ? 0.56 : 0.3,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9b4248, roughness: 0.62, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0x92400e,
      emissiveIntensity: 0.14,
      roughness: 0.32,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0x86198f,
      emissiveIntensity: 0.1,
      roughness: 0.35,
    })
  );

  // Lower sampot / skirt / baby shorts
  const hips = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.24, 0.31, 0.28, 22)),
    skirtMat
  );
  hips.position.y = 0.13;
  bodyPivot.add(hips);

  if (cfg.skirtTrimHex) {
    const hemTrim = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.305, 0.022, 8, 22)),
      t.trackMat(
        new THREE.MeshStandardMaterial({
          color: cfg.skirtTrimHex,
          roughness: 0.42,
          metalness: stage === "kh_female_young_22y" ? 0.55 : 0.12,
        })
      )
    );
    hemTrim.rotation.x = Math.PI / 2;
    hemTrim.position.y = 0.01;
    bodyPivot.add(hemTrim);
  }

  // Torso blouse / vest / krama sash
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.225, 0.26, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.155, 0.03, 8, 20)),
    stage === "kh_female_baby_8m" ? skinMat : sleeveMat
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
      t.trackGeo(
        new THREE.CapsuleGeometry(0.072, stage === "kh_female_baby_8m" ? 0.11 : 0.18, 6, 12)
      ),
      skinMat
    );
    leg.position.y = stage === "kh_female_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.098, 12, 10)), shoeMat);
    shoe.scale.set(0.92, 0.52, 1.28);
    shoe.position.set(0, stage === "kh_female_baby_8m" ? -0.25 : -0.34, 0.045);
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
      t.trackGeo(
        new THREE.CapsuleGeometry(0.068, stage === "kh_female_baby_8m" ? 0.14 : 0.2, 6, 12)
      ),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
    hand.position.y = stage === "kh_female_baby_8m" ? -0.25 : -0.3;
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
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5 }))
    );
    spine.position.set(-0.075, -0.02, 0.06);
    hammerPivot.add(book, spine);
  } else if (cfg.prop === "cane") {
    const woodMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x6b3a17, roughness: 0.44, metalness: 0.08 })
    );
    const brassMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.28, metalness: 0.86 })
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

  // Stage-specific Khmer female hair progression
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

    if (cfg.hairStyle === "bob_clip" || cfg.hairStyle === "shoulder_flower") {
      const len = cfg.hairStyle === "shoulder_flower" ? 0.54 : 0.34;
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

    if (cfg.hairStyle === "bob_clip") {
      const bangs = new THREE.Mesh(
        t.trackGeo(new THREE.BoxGeometry(0.48, 0.11, 0.08)),
        hairMat
      );
      bangs.position.set(0, 0.56, 0.33);
      headPivot.add(bangs);
      // Cute pink hair clip accent
      const clip = new THREE.Mesh(
        t.trackGeo(new THREE.BoxGeometry(0.12, 0.05, 0.05)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35 }))
      );
      clip.position.set(0.24, 0.56, 0.31);
      clip.rotation.z = -0.25;
      headPivot.add(clip);
    }

    if (cfg.hairStyle === "shoulder_flower") {
      // Fragrant white-gold rumduol/jasmine blossom tucked behind ear
      const flowerMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 })
      );
      const centerMat = t.trackMat(
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
      );
      const flower = new THREE.Mesh(t.trackGeo(new THREE.DodecahedronGeometry(0.085, 0)), flowerMat);
      flower.position.set(0.36, 0.49, 0.12);
      const core = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 8, 8)), centerMat);
      core.position.set(0.4, 0.49, 0.15);
      headPivot.add(flower, core);
    }

    if (cfg.hairStyle === "ponytail") {
      const bangs = new THREE.Mesh(
        t.trackGeo(new THREE.BoxGeometry(0.48, 0.11, 0.08)),
        hairMat
      );
      bangs.position.set(0, 0.56, 0.33);
      headPivot.add(bangs);
      const tail = new THREE.Mesh(
        t.trackGeo(new THREE.CapsuleGeometry(0.085, 0.32, 6, 12)),
        hairMat
      );
      tail.position.set(0, 0.48, -0.44);
      tail.rotation.x = 0.35;
      const tie = new THREE.Mesh(
        t.trackGeo(new THREE.TorusGeometry(0.082, 0.02, 8, 14)),
        t.trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 }))
      );
      tie.position.set(0, 0.56, -0.36);
      headPivot.add(tail, tie);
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

    if (cfg.hairStyle === "short_wave") {
      for (const s of [-1, 1] as const) {
        const wave = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.175, 12, 12)), hairMat);
        wave.position.set(s * 0.33, 0.41, -0.05);
        headPivot.add(wave);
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
  if (stage === "kh_female_senior_68y" || stage === "kh_female_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x7c503a,
        transparent: true,
        opacity: stage === "kh_female_elder_83y" ? 0.44 : 0.24,
      })
    );
    const lines = stage === "kh_female_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.22 - i * 0.03, 0.011)),
        lineMat
      );
      crease.position.set(0, 0.5 + i * 0.03, 0.374);
      headPivot.add(crease);
    }
  }

  const eyeTex = t.trackTex(
    createKhmerEyeTexture("#3d2316", "#663f2b", maxAnisotropy, cfg.eyeScale)
  );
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
      hammerPivot.rotation.x = Math.max(
        -0.22,
        Math.min(0.22, Math.sin(timeSec * 2.2) * 0.04 - pose.rightArmX * 0.15)
      );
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

export type KhmerMaleLifeStageId =
  | "kh_male_baby_8m"
  | "kh_male_boy_5y"
  | "kh_male_teen_14y"
  | "kh_male_teen_15y"
  | "kh_male_young_23y"
  | "kh_male_adult_38y"
  | "kh_male_mid_54y"
  | "kh_male_senior_69y"
  | "kh_male_elder_83y";

function createKhmerMaleOutfitTexture(
  stage: KhmerMaleLifeStageId,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (stage === "kh_male_baby_8m") {
      // Soft sky-indigo Khmer cotton romper with golden hem + cute tiger bib on front
      ctx.fillStyle = "#3568a2";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      for (let y = 0; y < 256; y += 8) ctx.fillRect(0, y, 256, 2);
      ctx.fillStyle = "#fbf4e2";
      ctx.beginPath();
      ctx.roundRect(76, 16, 104, 144, 28);
      ctx.fill();
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = "#ea8623";
      ctx.beginPath();
      ctx.arc(128, 90, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(103, 64, 10, 0, Math.PI * 2);
      ctx.arc(153, 64, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1f1a17";
      ctx.fillRect(119, 62, 18, 5);
      ctx.fillRect(114, 71, 28, 4);
      ctx.beginPath();
      ctx.arc(115, 89, 5, 0, Math.PI * 2);
      ctx.arc(141, 89, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.ellipse(128, 104, 15, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#9a3412";
      ctx.beginPath();
      ctx.arc(128, 100, 4.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === "kh_male_boy_5y") {
      // Cheerful striped village cotton shirt + small red-white checkered krama neck band
      const stripes = ["#f4ebd9", "#c2410c", "#1e3a5f", "#f59e0b", "#f4ebd9", "#0f766e"];
      for (let y = 0; y < 256; y += 22) {
        ctx.fillStyle = stripes[Math.floor(y / 22) % stripes.length];
        ctx.fillRect(0, y, 256, 22);
      }
      drawCheckeredKramaBand(ctx, 0, 0, 256, 30, "#b91c1c", "#fef2f2");
    } else if (stage === "kh_male_teen_15y") {
      // Sporty casual 15y teen boy: teal athletic hoodie jacket + crisp white chest stripe & gold trim
      ctx.fillStyle = "#0f766e";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 96, 256, 36);
      ctx.fillStyle = "#fbbf24";
      ctx.fillRect(0, 132, 256, 8);
      // Zipper line
      ctx.fillStyle = "#0d9488";
      ctx.fillRect(123, 0, 10, 256);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(126, 0, 4, 256);
      // Small sporty badge
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.roundRect(156, 52, 42, 32, 8);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText("15", 166, 74);
    } else if (stage === "kh_male_teen_14y") {
      // Cambodian schoolboy uniform: crisp white shirt, navy collar trim, buttons & name badge
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 0, 256, 18);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(118, 18, 20, 238);
      ctx.fillStyle = "#94a3b8";
      for (let y = 44; y <= 224; y += 44) {
        ctx.beginPath();
        ctx.arc(128, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Small navy school emblem pocket
      ctx.strokeStyle = "#1e3a8a";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(154, 72, 40, 44);
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(158, 76, 32, 10);
      ctx.fillStyle = "#fde047";
      ctx.fillRect(162, 80, 24, 3);
    } else if (stage === "kh_male_young_23y") {
      // Indigo denim button shirt over white tee + subtle checkered krama scarf accent
      ctx.fillStyle = "#365c87";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      for (let i = -256; i < 512; i += 6) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 256, 256);
        ctx.stroke();
      }
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(98, 0, 60, 256);
      drawCheckeredKramaBand(ctx, 84, 0, 88, 26, "#b91c1c", "#fef2f2");
      ctx.fillStyle = "#d9b46c";
      for (let y = 48; y <= 204; y += 50) {
        ctx.beginPath();
        ctx.arc(92, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stage === "kh_male_adult_38y") {
      // Warm olive-khaki Khmer button shirt with classic red-and-white checkered krama sash
      ctx.fillStyle = "#6c7356";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "rgba(0,0,0,0.06)";
      for (let y = 0; y < 256; y += 6) ctx.fillRect(0, y, 256, 1);
      ctx.fillStyle = "#d6d3c9";
      for (let y = 36; y <= 216; y += 44) {
        ctx.beginPath();
        ctx.arc(128, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(128, 128);
      ctx.rotate(-0.42);
      drawCheckeredKramaBand(ctx, -180, -24, 360, 48, "#b91c1c", "#fef2f2");
      ctx.restore();
    } else if (stage === "kh_male_mid_54y") {
      // Dignified deep indigo-charcoal Khmer jacket over cream shirt
      ctx.fillStyle = "#26303d";
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#efe9dc";
      ctx.fillRect(92, 0, 72, 256);
      ctx.fillStyle = "#b45309";
      for (let y = 46; y <= 210; y += 52) {
        ctx.beginPath();
        ctx.arc(84, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(92, 0);
      ctx.lineTo(92, 256);
      ctx.moveTo(164, 0);
      ctx.lineTo(164, 256);
      ctx.stroke();
    } else if (stage === "kh_male_senior_69y") {
      // Classic Cambodian temple elder: ivory button shirt, green-white checkered krama sash & hanging glasses
      ctx.fillStyle = "#f4efe4";
      ctx.fillRect(0, 0, 256, 256);
      ctx.save();
      ctx.translate(128, 118);
      ctx.rotate(-0.44);
      drawCheckeredKramaBand(ctx, -180, -22, 360, 44, "#15803d", "#f0fdf4");
      ctx.restore();
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(98, 0);
      ctx.lineTo(106, 134);
      ctx.moveTo(158, 0);
      ctx.lineTo(150, 134);
      ctx.stroke();
      ctx.strokeRect(102, 134, 22, 12);
      ctx.strokeRect(132, 134, 22, 12);
    } else {
      // 83yo Khmer grandfather: clean white traditional shirt with cloth frog buttons & indigo-white krama shawl
      ctx.fillStyle = "#ebe8e0";
      ctx.fillRect(0, 0, 256, 256);
      ctx.save();
      ctx.translate(128, 108);
      ctx.rotate(0.4);
      drawCheckeredKramaBand(ctx, -180, -24, 360, 48, "#1e3a5f", "#f8fafc");
      ctx.restore();
      ctx.fillStyle = "#475569";
      for (let y = 52; y <= 212; y += 40) {
        ctx.fillRect(106, y, 44, 5.5);
        ctx.beginPath();
        ctx.arc(128, y + 2.75, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

interface KhmerMaleStageVisualConfig {
  stage: KhmerMaleLifeStageId;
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
  hairStyle:
    | "baby_wisps"
    | "crew_cut"
    | "teen_messy"
    | "modern_neat"
    | "adult_short"
    | "mid_gray"
    | "senior_receding"
    | "elder_thin";
  prop: "none" | "toy" | "backpack_strap" | "cane";
}

const KHMER_MALE_STAGE_VISUALS: Record<KhmerMaleLifeStageId, KhmerMaleStageVisualConfig> = {
  kh_male_baby_8m: {
    stage: "kh_male_baby_8m",
    skinHex: 0xecba96,
    hairHex: 0x1d1412,
    pantsHex: 0x2f5f94,
    sleeveHex: 0x3568a2,
    shoeHex: 0xfef3c7,
    cheekHex: 0xee9290,
    bodyScaleY: 0.78,
    bodyScaleXZ: 1.06,
    headScale: 1.12,
    eyeScale: 1.08,
    hairStyle: "baby_wisps",
    prop: "none",
  },
  kh_male_boy_5y: {
    stage: "kh_male_boy_5y",
    skinHex: 0xe6b18b,
    hairHex: 0x191213,
    pantsHex: 0x1e2530,
    sleeveHex: 0xc2410c,
    shoeHex: 0x334155,
    cheekHex: 0xea968c,
    bodyScaleY: 0.88,
    bodyScaleXZ: 0.96,
    headScale: 1.05,
    eyeScale: 1.02,
    hairStyle: "crew_cut",
    prop: "toy",
  },
  kh_male_teen_14y: {
    stage: "kh_male_teen_14y",
    skinHex: 0xe2ab84,
    hairHex: 0x141013,
    pantsHex: 0x172b54,
    sleeveHex: 0xf8fafc,
    shoeHex: 0x1f2937,
    cheekHex: 0xe29284,
    bodyScaleY: 0.98,
    bodyScaleXZ: 0.92,
    headScale: 0.99,
    eyeScale: 0.96,
    hairStyle: "teen_messy",
    prop: "backpack_strap",
  },
  kh_male_teen_15y: {
    stage: "kh_male_teen_15y",
    skinHex: 0xe0a982,
    hairHex: 0x151215,
    pantsHex: 0x1e293b,
    sleeveHex: 0x0f766e,
    shoeHex: 0xf8fafc,
    cheekHex: 0xe49282,
    bodyScaleY: 1.0,
    bodyScaleXZ: 0.94,
    headScale: 0.98,
    eyeScale: 0.95,
    hairStyle: "teen_messy",
    prop: "backpack_strap",
  },
  kh_male_young_23y: {
    stage: "kh_male_young_23y",
    skinHex: 0xdfa67e,
    hairHex: 0x141014,
    pantsHex: 0x181d26,
    sleeveHex: 0x365c87,
    shoeHex: 0x262930,
    cheekHex: 0xdd8d7e,
    bodyScaleY: 1.03,
    bodyScaleXZ: 0.96,
    headScale: 0.96,
    eyeScale: 0.94,
    hairStyle: "modern_neat",
    prop: "none",
  },
  kh_male_adult_38y: {
    stage: "kh_male_adult_38y",
    skinHex: 0xd99e75,
    hairHex: 0x1a1617,
    pantsHex: 0x2b3036,
    sleeveHex: 0x6c7356,
    shoeHex: 0x201c18,
    cheekHex: 0xd48776,
    bodyScaleY: 1.04,
    bodyScaleXZ: 1.02,
    headScale: 0.95,
    eyeScale: 0.91,
    hairStyle: "adult_short",
    prop: "none",
  },
  kh_male_mid_54y: {
    stage: "kh_male_mid_54y",
    skinHex: 0xd2976f,
    hairHex: 0x28292d,
    templeStreakHex: 0x94a3b8,
    pantsHex: 0x1d232d,
    sleeveHex: 0x26303d,
    shoeHex: 0x1a1919,
    cheekHex: 0xcd8372,
    bodyScaleY: 1.02,
    bodyScaleXZ: 1.05,
    headScale: 0.96,
    eyeScale: 0.89,
    hairStyle: "mid_gray",
    prop: "none",
  },
  kh_male_senior_69y: {
    stage: "kh_male_senior_69y",
    skinHex: 0xca9068,
    hairHex: 0x8b939d,
    templeStreakHex: 0xcbd5e1,
    pantsHex: 0x1b2029,
    sleeveHex: 0xf4efe4,
    shoeHex: 0x191b1f,
    cheekHex: 0xc47e6d,
    bodyScaleY: 0.98,
    bodyScaleXZ: 1.03,
    headScale: 0.98,
    eyeScale: 0.87,
    hairStyle: "senior_receding",
    prop: "none",
  },
  kh_male_elder_83y: {
    stage: "kh_male_elder_83y",
    skinHex: 0xc48b64,
    hairHex: 0xe6e9ee,
    pantsHex: 0x151920,
    sleeveHex: 0xebe8e0,
    shoeHex: 0x151517,
    cheekHex: 0xbc7a69,
    bodyScaleY: 0.93,
    bodyScaleXZ: 0.98,
    headScale: 1.0,
    eyeScale: 0.84,
    hairStyle: "elder_thin",
    prop: "cane",
  },
};

export function buildChibiKhmerMaleLifeDoll(
  stage: KhmerMaleLifeStageId,
  maxAnisotropy = 4
): ChibiApsaraDollRig {
  const cfg = KHMER_MALE_STAGE_VISUALS[stage];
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
  const outfitTex = t.trackTex(createKhmerMaleOutfitTexture(stage, maxAnisotropy));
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
      opacity: stage === "kh_male_baby_8m" ? 0.54 : 0.26,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8a3a3e, roughness: 0.62, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0369a1,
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

  // Torso shirt / krama sash / jacket
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.235, 0.265, 0.44, 22)),
    outfitMat
  );
  torso.position.y = 0.47;
  torso.rotation.y = -Math.PI / 2;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.16, 0.032, 8, 20)),
    stage === "kh_male_baby_8m" ? skinMat : sleeveMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.69;
  bodyPivot.add(collar);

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

  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.56, -0.14);
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.56, -0.14);
  bodyPivot.add(leftRibbonPivot, rightRibbonPivot);

  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.04, 0);
    const leg = new THREE.Mesh(
      t.trackGeo(
        new THREE.CapsuleGeometry(0.078, stage === "kh_male_baby_8m" ? 0.11 : 0.18, 6, 12)
      ),
      pantsMat
    );
    leg.position.y = stage === "kh_male_baby_8m" ? -0.12 : -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), shoeMat);
    shoe.scale.set(0.95, 0.55, 1.32);
    shoe.position.set(0, stage === "kh_male_baby_8m" ? -0.25 : -0.34, 0.045);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.275, 0.62, 0);
    const sleeve = new THREE.Mesh(
      t.trackGeo(
        new THREE.CapsuleGeometry(0.072, stage === "kh_male_baby_8m" ? 0.14 : 0.2, 6, 12)
      ),
      sleeveMat
    );
    sleeve.position.y = -0.12;
    pivot.add(sleeve);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), skinMat);
    hand.position.y = stage === "kh_male_baby_8m" ? -0.25 : -0.3;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.3, 0.06);
  rightArmPivot.add(hammerPivot);

  if (cfg.prop === "toy") {
    const toyBody = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.11, 0.12, 0.09)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.42 }))
    );
    toyBody.position.set(0, -0.02, 0.05);
    const toyTop = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.048, 10, 10)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 }))
    );
    toyTop.position.set(0, 0.065, 0.05);
    hammerPivot.add(toyBody, toyTop);
  } else if (cfg.prop === "cane") {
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

  for (const s of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.075, 10, 10)), skinMat);
    ear.scale.set(0.58, 0.98, 0.65);
    ear.position.set(s * 0.39, 0.31, -0.02);
    headPivot.add(ear);
  }

  for (const s of [-1, 1] as const) {
    const cheek = new THREE.Mesh(t.trackGeo(new THREE.CircleGeometry(0.075, 12)), cheekMat);
    cheek.position.set(s * 0.22, 0.24, 0.355);
    cheek.rotation.y = s * 0.38;
    headPivot.add(cheek);
  }

  const nose = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 10, 8)), skinMat);
  nose.scale.set(0.95, 0.85, 1.15);
  nose.position.set(0, 0.275, 0.385);
  headPivot.add(nose);

  if (cfg.hairStyle === "baby_wisps") {
    for (let i = -2; i <= 2; i += 1) {
      const wisp = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.032, 0.14, 6)), hairMat);
      wisp.position.set(i * 0.055, 0.71, 0.06 - Math.abs(i) * 0.02);
      wisp.rotation.z = i * 0.22;
      headPivot.add(wisp);
    }
  } else {
    const capY = cfg.hairStyle === "senior_receding" || cfg.hairStyle === "elder_thin" ? 0.44 : 0.4;
    const capRadius = cfg.hairStyle === "elder_thin" ? 0.385 : 0.405;
    const cap = new THREE.Mesh(
      t.trackGeo(
        new THREE.SphereGeometry(
          capRadius,
          22,
          16,
          0,
          Math.PI * 2,
          0,
          Math.PI * (cfg.hairStyle === "elder_thin" ? 0.46 : 0.56)
        )
      ),
      hairMat
    );
    cap.position.set(0, capY, -0.025);
    headPivot.add(cap);

    if (cfg.hairStyle === "teen_messy" || cfg.hairStyle === "modern_neat") {
      for (let i = -3; i <= 3; i += 1) {
        const spike = new THREE.Mesh(
          t.trackGeo(
            new THREE.ConeGeometry(0.065, cfg.hairStyle === "teen_messy" ? 0.16 : 0.13, 6)
          ),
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

  if (stage === "kh_male_senior_69y" || stage === "kh_male_elder_83y") {
    const lineMat = t.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x7c503a,
        transparent: true,
        opacity: stage === "kh_male_elder_83y" ? 0.45 : 0.26,
      })
    );
    const lines = stage === "kh_male_elder_83y" ? 3 : 2;
    for (let i = 0; i < lines; i += 1) {
      const crease = new THREE.Mesh(
        t.trackGeo(new THREE.PlaneGeometry(0.24 - i * 0.03, 0.012)),
        lineMat
      );
      crease.position.set(0, 0.505 + i * 0.032, 0.378);
      headPivot.add(crease);
    }
  }

  const eyeTex = t.trackTex(
    createKhmerEyeTexture("#3a2215", "#613c27", maxAnisotropy, cfg.eyeScale)
  );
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

  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.185, 0.395);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.056, 0.014, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  if (stage === "kh_male_boy_5y") {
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
      hammerPivot.rotation.x = Math.max(
        -0.22,
        Math.min(0.22, Math.sin(timeSec * 2.2) * 0.04 - pose.rightArmX * 0.15)
      );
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
