import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import {
  DOLL_EMOTION_CATALOG,
  normalizeDollEmotion,
  type DollEmotion,
  type DollPose,
} from "../utils/roamingDollState";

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

/**
 * Generates an ornate Chinese silk brocade CanvasTexture with auspicious golden cloud/medallion
 * motifs (100% procedural, SRGBColorSpace, anisotropic).
 */
function createChineseSilkTexture(
  baseColor: string,
  accentColor: string,
  motifColor: string,
  style: "cloud" | "floral" | "medallion" | "coin",
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Rich silk sheen gradient
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(0.5, accentColor);
    grad.addColorStop(1, baseColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle diagonal satin weave lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.lineWidth = 1;
    for (let i = -256; i < 512; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();
    }

    ctx.strokeStyle = motifColor;
    ctx.fillStyle = motifColor;
    ctx.lineWidth = 2.6;

    const cells = [
      [64, 64],
      [192, 64],
      [128, 128],
      [64, 192],
      [192, 192],
    ];

    for (const [cx, cy] of cells) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = 0.62;
      if (style === "cloud") {
        // Stylized ruyi cloud swirl
        ctx.beginPath();
        ctx.arc(-14, 4, 11, Math.PI * 0.6, Math.PI * 2.1);
        ctx.arc(0, -6, 13, Math.PI * 0.9, Math.PI * 2.2);
        ctx.arc(16, 4, 10, Math.PI * 1.1, Math.PI * 2.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-22, 14);
        ctx.quadraticCurveTo(0, 20, 24, 12);
        ctx.stroke();
      } else if (style === "floral") {
        // Peony/plum blossom 5-petal embroidery
        for (let p = 0; p < 5; p += 1) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 14, Math.sin(a) * 14, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = "#fff7d6";
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = motifColor;
      } else if (style === "medallion") {
        // Imperial longevity medallion ring
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillRect(-8, -2, 16, 4);
        ctx.fillRect(-2, -8, 4, 16);
      } else {
        // Auspicious lucky coin motif
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeRect(-7, -7, 14, 14);
        ctx.beginPath();
        ctx.arc(0, 0, 25, 0, Math.PI * 2);
        ctx.globalAlpha = 0.3;
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Generates expressive painted anime/chibi eyes with crisp iris gradients and sparkles.
 */
function createEyeTexture(
  irisMid: string,
  irisEdge: string,
  sparkleHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    ctx.fillStyle = "#160f14";
    ctx.beginPath();
    ctx.ellipse(128, 128, 84, 96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle upper lash flick for Chinese classical elegance
    ctx.strokeStyle = "#120c10";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(46, 98);
    ctx.quadraticCurveTo(128, 18, 210, 92);
    ctx.stroke();

    const iris = ctx.createRadialGradient(128, 118, 14, 128, 134, 74);
    iris.addColorStop(0, "#100c10");
    iris.addColorStop(0.55, irisMid);
    iris.addColorStop(0.88, irisEdge);
    iris.addColorStop(1, "#1c1310");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, 68, 78, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0b0709";
    ctx.beginPath();
    ctx.ellipse(128, 124, 38, 45, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(100, 92, 22, 26, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = sparkleHex;
    ctx.beginPath();
    ctx.arc(154, 158, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Generates a ribbed red-gold silk lantern texture for the Chinese woman's glowing lantern.
 */
function createLanternTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, "#b91c1c");
    grad.addColorStop(0.35, "#f97316");
    grad.addColorStop(0.65, "#fbbf24");
    grad.addColorStop(1, "#b91c1c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);

    // Bamboo rib stripes
    ctx.strokeStyle = "rgba(120, 20, 16, 0.55)";
    ctx.lineWidth = 3;
    for (let x = 0; x <= 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
    // Decorative golden center band
    ctx.fillStyle = "rgba(254, 240, 138, 0.45)";
    ctx.fillRect(0, 54, 256, 20);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createOvalShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.56)");
    grad.addColorStop(0.55, "rgba(0, 0, 0, 0.24)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBaseRootAndShadow(tracker: RigTracker): {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  shadowMesh: THREE.Mesh;
} {
  const root = new THREE.Group();
  const shadowTex = tracker.trackTex(createOvalShadowTexture());
  const shadowMat = tracker.trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  const shadowMesh = new THREE.Mesh(
    tracker.trackGeo(new THREE.PlaneGeometry(1.16, 0.29)),
    shadowMat
  );
  shadowMesh.position.set(0, -0.02, -0.6);
  root.add(shadowMesh);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.42;
  root.add(bodyPivot);
  return { root, bodyPivot, shadowMesh };
}

function buildFlowingRibbonPair(
  t: RigTracker,
  parent: THREE.Group,
  mat: THREE.Material,
  originY: number,
  radius: number,
  spreadX: number,
  dropY: number
): { leftRibbonPivot: THREE.Group; rightRibbonPivot: THREE.Group } {
  const buildTail = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * (spreadX * 0.65), originY, -0.1);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * spreadX * 0.8, -dropY * 0.28, -0.12),
      new THREE.Vector3(side * spreadX * 1.15, -dropY * 0.72, -0.08),
      new THREE.Vector3(side * spreadX * 0.92, -dropY, -0.02),
    ]);
    pivot.add(
      new THREE.Mesh(t.trackGeo(new THREE.TubeGeometry(curve, 16, radius, 8, false)), mat)
    );
    parent.add(pivot);
    return pivot;
  };
  return {
    leftRibbonPivot: buildTail(-1),
    rightRibbonPivot: buildTail(1),
  };
}

/**
 * Chinese Man Chibi (បុរសចិន / Hanfu Scholar) — sapphire-blue silk Changshan robe with
 * golden cloud brocade, crimson cross-collar trim, jade belt pendant with swinging tassel,
 * black silk scholar Guan cap with gold hairpin, and an animated pleated folding fan!
 */
export function buildChibiChineseManDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1c29f, roughness: 0.68, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      roughness: 0.82,
      metalness: 0.0,
      transparent: true,
      opacity: 0.4,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x151218, roughness: 0.34, metalness: 0.16 })
  );
  const robeTex = t.trackTex(
    createChineseSilkTexture("#1e3a8a", "#1d4ed8", "#fbbf24", "cloud", maxAnisotropy)
  );
  const robeMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      map: robeTex,
      roughness: 0.56,
      metalness: 0.14,
      sheen: 0.7,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color(0x93c5fd),
    })
  );
  const innerWhiteMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.74, metalness: 0.0 })
  );
  const crimsonMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.54, metalness: 0.14 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.88 })
  );
  const jadeMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
    })
  );
  const bootMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.08 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.42,
      roughness: 0.2,
      metalness: 0.35,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.45,
      roughness: 0.38,
      metalness: 0.22,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa62c43, roughness: 0.56, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#26354d", "#64748b", "#e0f2fe", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Long flowing sapphire Hanfu lower robe with golden hem
  const robePts = [
    new THREE.Vector2(0.41, 0.0),
    new THREE.Vector2(0.39, 0.14),
    new THREE.Vector2(0.33, 0.28),
    new THREE.Vector2(0.27, 0.44),
    new THREE.Vector2(0.0, 0.44),
  ];
  const lowerRobe = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(robePts, 24)), robeMat);
  lowerRobe.position.y = -0.05;
  bodyPivot.add(lowerRobe);

  const hemGold = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.402, 0.026, 8, 28)), goldMat);
  hemGold.rotation.x = Math.PI / 2;
  hemGold.position.y = -0.025;
  bodyPivot.add(hemGold);

  // 2. Torso + iconic Y-shaped Hanfu cross-collar (Jiaoling) + wide belt
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.23, 0.275, 0.4, 20)),
    robeMat
  );
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  // Layered white inner collar and red outer lapel crossing right over left
  const collarRing = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.215, 0.032, 8, 22)),
    innerWhiteMat
  );
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = 0.725;
  bodyPivot.add(collarRing);

  const lapelL = new THREE.Mesh(
    t.trackGeo(new THREE.BoxGeometry(0.052, 0.34, 0.04)),
    crimsonMat
  );
  lapelL.position.set(-0.07, 0.58, 0.22);
  lapelL.rotation.z = -0.44;
  lapelL.rotation.x = -0.08;
  bodyPivot.add(lapelL);

  const lapelR = new THREE.Mesh(
    t.trackGeo(new THREE.BoxGeometry(0.052, 0.34, 0.04)),
    goldMat
  );
  lapelR.position.set(0.07, 0.58, 0.225);
  lapelR.rotation.z = 0.44;
  lapelR.rotation.x = -0.08;
  bodyPivot.add(lapelR);

  // Silk waist sash + jade disc pendant + swinging crimson tassel
  const belt = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.278, 0.044, 10, 24)), crimsonMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.35;
  bodyPivot.add(belt);

  const beltClasp = new THREE.Mesh(t.trackGeo(new THREE.OctahedronGeometry(0.058, 0)), goldMat);
  beltClasp.position.set(0, 0.35, 0.29);
  bodyPivot.add(beltClasp);

  const tasselPivot = new THREE.Group();
  tasselPivot.position.set(-0.16, 0.34, 0.26);
  const jadeDisc = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.052, 0.018, 8, 16)), jadeMat);
  jadeDisc.position.y = -0.055;
  tasselPivot.add(jadeDisc);
  const tasselCord = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.022, 0.04, 0.14, 10)),
    crimsonMat
  );
  tasselCord.position.y = -0.17;
  tasselPivot.add(tasselCord);
  bodyPivot.add(tasselPivot);

  const { leftRibbonPivot, rightRibbonPivot } = buildFlowingRibbonPair(
    t,
    bodyPivot,
    crimsonMat,
    0.62,
    0.032,
    0.26,
    0.58
  );

  // 3. Legs + embroidered black cloth boots with white soles
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.02, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.082, 0.17, 6, 12)), bootMat);
    leg.position.y = -0.17;
    pivot.add(leg);
    const boot = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.112, 12, 10)), bootMat);
    boot.scale.set(0.98, 0.56, 1.36);
    boot.position.set(0, -0.33, 0.045);
    pivot.add(boot);
    const sole = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.105, 0.108, 0.03, 12)), innerWhiteMat);
    sole.scale.set(0.96, 1, 1.32);
    sole.position.set(0, -0.38, 0.045);
    pivot.add(sole);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Flowing Hanfu wide sleeves
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.255, 0.65, 0);
    const sleeveUpper = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.088, 0.14, 0.31, 14)),
      robeMat
    );
    sleeveUpper.position.y = -0.15;
    pivot.add(sleeveUpper);
    const cuff = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.138, 0.022, 8, 18)),
      goldMat
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.3;
    pivot.add(cuff);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.078, 12, 10)), skinMat);
    hand.position.y = -0.34;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Folding Silk Scholar Fan (animated!)
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.34, 0.08);
  const fanGroup = new THREE.Group();
  const fanStick = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.018, 0.016, 0.28, 8)),
    goldMat
  );
  fanStick.rotation.x = Math.PI / 2;
  fanStick.position.z = 0.12;
  fanGroup.add(fanStick);

  const fanPaperMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0x92400e,
      emissiveIntensity: 0.22,
      roughness: 0.65,
      side: THREE.DoubleSide,
    })
  );
  const fanShape = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.24, 18, Math.PI * 0.08, Math.PI * 0.84)),
    fanPaperMat
  );
  fanShape.position.set(0, 0.02, 0.24);
  fanShape.rotation.x = -0.25;
  fanGroup.add(fanShape);

  const fanTrim = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.24, 0.016, 8, 20, Math.PI * 0.84)),
    crimsonMat
  );
  fanTrim.rotation.z = Math.PI * 0.08;
  fanTrim.position.set(0, 0.02, 0.24);
  fanTrim.rotation.x = -0.25;
  fanGroup.add(fanTrim);
  hammerPivot.add(fanGroup);
  rightArmPivot.add(hammerPivot);

  // 6. Head + topknot + traditional black silk scholar Guan cap with jade gem & gold pin
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.415, 24, 20)), skinMat);
  head.scale.set(1.05, 0.96, 0.98);
  head.position.y = 0.35;
  headPivot.add(head);

  const hair = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.435, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    hairMat
  );
  hair.position.set(0, 0.45, -0.05);
  hair.rotation.x = -0.38;
  headPivot.add(hair);

  // Long sleek hair tail hanging down the back
  const backHair = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.44, 14)),
    hairMat
  );
  backHair.position.set(0, 0.16, -0.34);
  backHair.rotation.x = 0.18;
  headPivot.add(backHair);

  // Scholar topknot + gold Guan crown + jade front jewel + horizontal hairpin
  const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.15, 14, 12)), hairMat);
  bun.position.set(0, 0.78, -0.02);
  headPivot.add(bun);

  const guanCrown = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.15, 0.175, 0.17, 16)),
    goldMat
  );
  guanCrown.position.set(0, 0.84, -0.02);
  headPivot.add(guanCrown);

  const guanGem = new THREE.Mesh(
    t.trackGeo(new THREE.OctahedronGeometry(0.055, 0)),
    crownGemMat
  );
  guanGem.position.set(0, 0.83, 0.15);
  headPivot.add(guanGem);

  const hairpin = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.016, 0.014, 0.52, 8)),
    goldMat
  );
  hairpin.rotation.z = Math.PI / 2;
  hairpin.position.set(0, 0.86, -0.02);
  headPivot.add(hairpin);

  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.072, 14));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.24, 0.24, 0.355);
  cheekL.rotation.y = -0.5;
  headPivot.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.24, 0.24, 0.355);
  cheekR.rotation.y = 0.5;
  headPivot.add(cheekR);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.21, 0.228));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.155, 0.36, 0.39);
  leftEyePivot.rotation.y = -0.22;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.155, 0.36, 0.39);
  rightEyePivot.rotation.y = 0.22;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.22, 0.4);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.07, 0.017, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.056, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x6b1628 }))
  );
  mouthOpenMesh.position.set(0, -0.012, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose,
    emotion: DollEmotion
  ): void => {
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const energy = emoMeta.group === "positive" ? 1.35 : 0.85;
    // Lively fluttering scholar fan & swinging jade waist tassel
    fanGroup.rotation.y = Math.sin(timeSec * 5.2) * (0.28 + Math.abs(pose.hammerSwing) * 0.25) * energy;
    fanGroup.rotation.z = Math.sin(timeSec * 2.9) * 0.16 * energy;
    tasselPivot.rotation.z = Math.sin(timeSec * 3.8 + 0.5) * 0.24 + pose.bodyTiltZ * -0.9;
    tasselPivot.rotation.x = Math.cos(timeSec * 3.2) * 0.12;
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

/**
 * Chinese Woman Chibi (នារីចិន / Hanfu Palace Maiden) — flowing crimson-rose & ivory
 * Ruqun skirt with golden peony embroidery, jade-teal Pibo floating shawl ribbons,
 * twin looped palace buns with Buyao golden hairpin + pearl dangles, and a glowing
 * traditional red-gold Chinese silk lantern!
 */
export function buildChibiChineseWomanDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7cbb0, roughness: 0.65, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: 0.62,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16111c, roughness: 0.3, metalness: 0.18 })
  );
  const skirtTex = t.trackTex(
    createChineseSilkTexture("#be123c", "#e11d48", "#fde68a", "floral", maxAnisotropy)
  );
  const skirtMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      map: skirtTex,
      roughness: 0.52,
      metalness: 0.12,
      sheen: 0.85,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color(0xfda4af),
    })
  );
  const ivorySilkMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.68, metalness: 0.04 })
  );
  const tealRibbonMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.52, metalness: 0.14 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.9 })
  );
  const lanternTex = t.trackTex(createLanternTexture(maxAnisotropy));
  const lanternMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      map: lanternTex,
      emissive: 0xf97316,
      emissiveIntensity: 0.68,
      roughness: 0.48,
      metalness: 0.08,
    })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfda4af,
      emissive: 0xe11d48,
      emissiveIntensity: 0.48,
      roughness: 0.18,
      metalness: 0.35,
    })
  );
  const wandGlowMat = lanternMat;
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd12c56, roughness: 0.52, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#4c1d3d", "#be123c", "#fef9c3", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Flared pleated crimson-rose Ruqun Hanfu skirt
  const skirtPts = [
    new THREE.Vector2(0.45, 0.0),
    new THREE.Vector2(0.42, 0.14),
    new THREE.Vector2(0.35, 0.3),
    new THREE.Vector2(0.25, 0.48),
    new THREE.Vector2(0.0, 0.48),
  ];
  const skirt = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 28)), skirtMat);
  skirt.position.y = -0.05;
  bodyPivot.add(skirt);

  const hemGold = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.44, 0.025, 8, 28)), goldMat);
  hemGold.rotation.x = Math.PI / 2;
  hemGold.position.y = -0.025;
  bodyPivot.add(hemGold);

  // 2. High-waisted ivory Ruqun blouse + embroidered crimson chest sash
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.205, 0.25, 0.32, 18)),
    ivorySilkMat
  );
  torso.position.y = 0.56;
  bodyPivot.add(torso);

  const chestBand = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.242, 0.044, 10, 24)),
    goldMat
  );
  chestBand.rotation.x = Math.PI / 2;
  chestBand.position.y = 0.44;
  bodyPivot.add(chestBand);

  const neckTrim = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.19, 0.026, 8, 20)),
    tealRibbonMat
  );
  neckTrim.rotation.x = Math.PI / 2;
  neckTrim.position.y = 0.72;
  bodyPivot.add(neckTrim);

  // Floating Jade-Teal Pibo shawl ribbons
  const { leftRibbonPivot, rightRibbonPivot } = buildFlowingRibbonPair(
    t,
    bodyPivot,
    tealRibbonMat,
    0.66,
    0.036,
    0.34,
    0.68
  );

  // 3. Legs + embroidered crimson silk shoes
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.13, 0.02, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.075, 0.17, 6, 12)), skinMat);
    leg.position.y = -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.104, 12, 10)), skirtMat);
    shoe.scale.set(0.92, 0.56, 1.32);
    shoe.position.set(0, -0.34, 0.04);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Graceful billowing palace sleeves
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.245, 0.65, 0);
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.082, 0.155, 0.34, 16)),
      ivorySilkMat
    );
    sleeve.position.y = -0.16;
    pivot.add(sleeve);
    const sleeveTrim = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.15, 0.02, 8, 18)),
      tealRibbonMat
    );
    sleeveTrim.rotation.x = Math.PI / 2;
    sleeveTrim.position.y = -0.32;
    pivot.add(sleeveTrim);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.074, 12, 10)), skinMat);
    hand.position.y = -0.35;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Glowing Chinese Silk Lantern carried on a curved golden pole
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.34, 0.07);
  const pole = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.42, 8)),
    goldMat
  );
  pole.rotation.x = Math.PI / 2;
  pole.position.z = 0.19;
  hammerPivot.add(pole);

  const lanternSwing = new THREE.Group();
  lanternSwing.position.set(0, -0.02, 0.38);
  const cord = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.14, 6)),
    goldMat
  );
  cord.position.y = -0.07;
  lanternSwing.add(cord);

  const lanternPts = [
    new THREE.Vector2(0.055, -0.14),
    new THREE.Vector2(0.14, -0.09),
    new THREE.Vector2(0.165, 0.0),
    new THREE.Vector2(0.14, 0.09),
    new THREE.Vector2(0.055, 0.14),
  ];
  const lanternBody = new THREE.Mesh(
    t.trackGeo(new THREE.LatheGeometry(lanternPts, 18)),
    lanternMat
  );
  lanternBody.position.y = -0.27;
  lanternSwing.add(lanternBody);

  const capTop = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.068, 0.076, 0.036, 14)),
    goldMat
  );
  capTop.position.y = -0.135;
  lanternSwing.add(capTop);

  const capBot = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.072, 0.062, 0.036, 14)),
    goldMat
  );
  capBot.position.y = -0.405;
  lanternSwing.add(capBot);

  const lanternTassel = new THREE.Mesh(
    t.trackGeo(new THREE.ConeGeometry(0.038, 0.15, 10)),
    skirtMat
  );
  lanternTassel.position.y = -0.49;
  lanternSwing.add(lanternTassel);
  hammerPivot.add(lanternSwing);
  rightArmPivot.add(hammerPivot);

  // 6. Head + classic twin looped palace buns + golden Buyao phoenix hairpin & pearl dangles
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.41, 24, 20)), skinMat);
  head.scale.set(1.05, 0.96, 0.98);
  head.position.y = 0.35;
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.435, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    hairMat
  );
  hairCap.position.set(0, 0.46, -0.05);
  hairCap.rotation.x = -0.42;
  headPivot.add(hairCap);

  // Twin graceful palace loop buns
  for (const side of [-1, 1] as const) {
    const bunLoop = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.145, 0.078, 12, 18)),
      hairMat
    );
    bunLoop.position.set(side * 0.34, 0.72, -0.02);
    bunLoop.rotation.set(0.25, side * 0.25, side * 0.42);
    headPivot.add(bunLoop);

    const flower = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.065, 10, 10)),
      crownGemMat
    );
    flower.position.set(side * 0.32, 0.62, 0.14);
    headPivot.add(flower);
  }

  // Buyao center golden crown comb + animated dangling pearl strands
  const comb = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.15, 0.026, 8, 16, Math.PI)),
    goldMat
  );
  comb.position.set(0, 0.78, 0.11);
  headPivot.add(comb);

  const pearlDanglePivot = new THREE.Group();
  pearlDanglePivot.position.set(-0.34, 0.58, 0.12);
  const pearlStrand = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6)),
    goldMat
  );
  pearlStrand.position.y = -0.09;
  pearlDanglePivot.add(pearlStrand);
  const pearlBead = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.036, 10, 10)),
    ivorySilkMat
  );
  pearlBead.position.y = -0.19;
  pearlDanglePivot.add(pearlBead);
  headPivot.add(pearlDanglePivot);

  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.082, 16));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.24, 0.24, 0.355);
  cheekL.rotation.y = -0.5;
  headPivot.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.24, 0.24, 0.355);
  cheekR.rotation.y = 0.5;
  headPivot.add(cheekR);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.215, 0.235));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.155, 0.36, 0.39);
  leftEyePivot.rotation.y = -0.22;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.155, 0.36, 0.39);
  rightEyePivot.rotation.y = 0.22;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.22, 0.4);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.064, 0.017, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.052, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x6b1628 }))
  );
  mouthOpenMesh.position.set(0, -0.012, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose,
    emotion: DollEmotion
  ): void => {
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const danceBoost = emoMeta.phaseSpeed >= 1.1 ? 1.3 : 0.9;
    // Soft swinging silk lantern + warm gentle flicker + dangling Buyao pearl
    lanternSwing.rotation.z = Math.sin(timeSec * 3.1) * 0.22 * danceBoost - pose.bodyTiltZ * 1.1;
    lanternSwing.rotation.x = Math.cos(timeSec * 2.4) * 0.14 + pose.rightArmX * -0.45;
    lanternMat.emissiveIntensity = 0.56 + Math.sin(timeSec * 4.4) * 0.16;
    pearlDanglePivot.rotation.z = Math.sin(timeSec * 4.2 + 0.8) * 0.28 - pose.headTiltZ * 0.8;
    skirt.rotation.y = Math.sin(timeSec * 2.2) * 0.08 * danceBoost;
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

/**
 * Chinese Elder Chibi (លោកតាចិន / Wise Elder) — imperial burgundy-gold Tangzhuang silk
 * robe with longevity medallions, frog buttons, black Guapi Mao skullcap with crimson knot,
 * round gold spectacles, long swaying silver-white scholar beard, and a darkwood staff
 * carrying a glowing lucky jade gourd!
 */
export function buildChibiChineseElderDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6b490, roughness: 0.72, metalness: 0.0 })
  );
  const silverHairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.62, metalness: 0.06 })
  );
  const robeTex = t.trackTex(
    createChineseSilkTexture("#7f1d1d", "#991b1b", "#f59e0b", "medallion", maxAnisotropy)
  );
  const robeMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      map: robeTex,
      roughness: 0.58,
      metalness: 0.14,
      sheen: 0.65,
      sheenRoughness: 0.48,
      sheenColor: new THREE.Color(0xfde68a),
    })
  );
  const capMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.1 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.88 })
  );
  const crimsonMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5, metalness: 0.08 })
  );
  const woodMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c2d0c, roughness: 0.5, metalness: 0.08 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf87171,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.4,
      roughness: 0.25,
      metalness: 0.3,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.12,
      clearcoat: 0.85,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9c3a44, roughness: 0.6, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#4b2e19", "#92400e", "#fef9c3", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Long burgundy silk Tangzhuang robe skirt
  const lowerRobe = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.285, 0.39, 0.43, 22)),
    robeMat
  );
  lowerRobe.position.y = 0.16;
  bodyPivot.add(lowerRobe);

  const hemGold = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.388, 0.024, 8, 24)), goldMat);
  hemGold.rotation.x = Math.PI / 2;
  hemGold.position.y = -0.04;
  bodyPivot.add(hemGold);

  // 2. Quilted torso + Mandarin collar + golden frog buttons (pankou)
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.245, 0.285, 0.39, 20)),
    robeMat
  );
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.22, 0.036, 8, 22)), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.73;
  bodyPivot.add(collar);

  for (let i = 0; i < 3; i += 1) {
    const frog = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.085, 0.022, 0.035)),
      goldMat
    );
    frog.position.set(0, 0.64 - i * 0.1, 0.265);
    bodyPivot.add(frog);
  }

  const belt = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.285, 0.042, 10, 24)), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.35;
  bodyPivot.add(belt);

  const { leftRibbonPivot, rightRibbonPivot } = buildFlowingRibbonPair(
    t,
    bodyPivot,
    goldMat,
    0.58,
    0.026,
    0.24,
    0.46
  );

  // 3. Legs + dark cloth elder shoes
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.02, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.082, 0.17, 6, 12)), capMat);
    leg.position.y = -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.11, 12, 10)), capMat);
    shoe.scale.set(0.98, 0.56, 1.32);
    shoe.position.set(0, -0.34, 0.04);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Wide sleeved arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.265, 0.64, 0);
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.085, 0.132, 0.3, 14)),
      robeMat
    );
    sleeve.position.y = -0.14;
    pivot.add(sleeve);
    const cuff = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.13, 0.02, 8, 16)), goldMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.285;
    pivot.add(cuff);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.08, 12, 10)), skinMat);
    hand.position.y = -0.33;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Wise carved wooden staff with glowing jade gourd (Hulu)
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.33, 0.07);
  const shaft = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.024, 0.02, 0.62, 10)),
    woodMat
  );
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.28;
  hammerPivot.add(shaft);

  const gourdPivot = new THREE.Group();
  gourdPivot.position.set(0, 0.04, 0.56);
  const gourdBot = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.085, 14, 12)), wandGlowMat);
  gourdBot.position.y = -0.09;
  gourdPivot.add(gourdBot);
  const gourdTop = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.056, 12, 10)), wandGlowMat);
  gourdTop.position.y = 0.015;
  gourdPivot.add(gourdTop);
  const gourdRibbon = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.046, 0.014, 8, 14)),
    crimsonMat
  );
  gourdRibbon.rotation.x = Math.PI / 2;
  gourdRibbon.position.y = -0.025;
  gourdPivot.add(gourdRibbon);
  hammerPivot.add(gourdPivot);
  rightArmPivot.add(hammerPivot);

  // 6. Head + black Guapi Mao skullcap + crimson top button + glasses + swaying beard
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.415, 24, 20)), skinMat);
  head.scale.set(1.06, 0.96, 0.98);
  head.position.y = 0.35;
  headPivot.add(head);

  const cap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.438, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.44)),
    capMat
  );
  cap.position.set(0, 0.45, -0.02);
  headPivot.add(cap);

  const capRim = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.425, 0.03, 8, 28)), goldMat);
  capRim.rotation.x = Math.PI / 2;
  capRim.position.set(0, 0.52, -0.01);
  headPivot.add(capRim);

  const capButton = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10)), crownGemMat);
  capButton.position.set(0, 0.89, -0.02);
  headPivot.add(capButton);

  // Round gold spectacles
  const frameGeo = t.trackGeo(new THREE.TorusGeometry(0.114, 0.015, 8, 18));
  const glassL = new THREE.Mesh(frameGeo, goldMat);
  glassL.position.set(-0.155, 0.36, 0.415);
  glassL.rotation.y = -0.18;
  headPivot.add(glassL);

  const glassR = new THREE.Mesh(frameGeo, goldMat);
  glassR.position.set(0.155, 0.36, 0.415);
  glassR.rotation.y = 0.18;
  headPivot.add(glassR);

  const bridge = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 6)),
    goldMat
  );
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.37, 0.43);
  headPivot.add(bridge);

  // Drooping scholar mustache
  const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.034, 0.12, 6, 8));
  const stacheL = new THREE.Mesh(stacheGeo, silverHairMat);
  stacheL.position.set(-0.085, 0.23, 0.415);
  stacheL.rotation.z = 0.9;
  headPivot.add(stacheL);
  const stacheR = new THREE.Mesh(stacheGeo, silverHairMat);
  stacheR.position.set(0.085, 0.23, 0.415);
  stacheR.rotation.z = -0.9;
  headPivot.add(stacheR);

  // Long swaying silver-white goatee beard
  const beardPivot = new THREE.Group();
  beardPivot.position.set(0, 0.15, 0.39);
  const beardMesh = new THREE.Mesh(
    t.trackGeo(new THREE.ConeGeometry(0.105, 0.34, 14)),
    silverHairMat
  );
  beardMesh.rotation.x = Math.PI;
  beardMesh.position.y = -0.16;
  beardPivot.add(beardMesh);
  headPivot.add(beardPivot);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.18, 0.19));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.155, 0.36, 0.395);
  leftEyePivot.rotation.y = -0.18;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.155, 0.36, 0.395);
  rightEyePivot.rotation.y = 0.18;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.19, 0.4);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.056, 0.015, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.048, 12)),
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
    // Wise elder flowing beard sway + swinging jade gourd charm
    beardPivot.rotation.z = Math.sin(timeSec * 2.6) * 0.14 - pose.headTiltZ * 0.7;
    beardPivot.rotation.x = Math.abs(Math.sin(timeSec * 5.2)) * pose.mouthOpen * 0.18;
    gourdPivot.rotation.z = Math.sin(timeSec * 3.4 + 0.4) * 0.24;
    gourdPivot.rotation.x = Math.cos(timeSec * 2.7) * 0.12;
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

/**
 * Chinese Child Chibi (ក្មេងចិន / Festive Kid) — lucky crimson-red & gold padded Tang
 * jacket with auspicious coin embroidery, teal silk pants, twin bouncy topknot buns wrapped
 * in red ribbons & gold bells, and a spinning traditional Bolanggu rattle drum!
 */
export function buildChibiChineseKidDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8d2ba, roughness: 0.64, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: 0.72,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16111a, roughness: 0.34, metalness: 0.14 })
  );
  const jacketTex = t.trackTex(
    createChineseSilkTexture("#dc2626", "#ef4444", "#fde047", "coin", maxAnisotropy)
  );
  const jacketMat = t.trackMat(
    new THREE.MeshPhysicalMaterial({
      map: jacketTex,
      roughness: 0.56,
      metalness: 0.1,
      sheen: 0.7,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color(0xfef08a),
    })
  );
  const tealMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.66, metalness: 0.08 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.88 })
  );
  const ivoryMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.72, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.52,
      roughness: 0.2,
      metalness: 0.6,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xd97706,
      emissiveIntensity: 0.42,
      roughness: 0.35,
      metalness: 0.22,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc23b56, roughness: 0.54, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#3b1d12", "#d97706", "#ffffff", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Teal festive silk trousers
  const pants = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.245, 0.36, 0.34, 18)),
    tealMat
  );
  pants.position.y = 0.18;
  bodyPivot.add(pants);

  // 2. Lucky crimson padded Tang jacket + golden collar & frog buttons
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.23, 0.275, 0.37, 18)),
    jacketMat
  );
  torso.position.y = 0.52;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.215, 0.036, 8, 20)), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.7;
  bodyPivot.add(collar);

  const waistTrim = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.276, 0.032, 8, 22)), goldMat);
  waistTrim.rotation.x = Math.PI / 2;
  waistTrim.position.y = 0.34;
  bodyPivot.add(waistTrim);

  for (let i = 0; i < 3; i += 1) {
    const frog = new THREE.Mesh(
      t.trackGeo(new THREE.BoxGeometry(0.08, 0.022, 0.036)),
      goldMat
    );
    frog.position.set(0, 0.61 - i * 0.095, 0.255);
    bodyPivot.add(frog);
  }

  const { leftRibbonPivot, rightRibbonPivot } = buildFlowingRibbonPair(
    t,
    bodyPivot,
    goldMat,
    0.66,
    0.028,
    0.22,
    0.36
  );

  // 3. Cute energetic legs + lucky crimson tiger shoes
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.04, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.082, 0.16, 6, 12)), tealMat);
    leg.position.y = -0.16;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.11, 12, 10)), jacketMat);
    shoe.scale.set(0.98, 0.6, 1.32);
    shoe.position.set(0, -0.32, 0.04);
    pivot.add(shoe);
    const shoeEye = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.032, 8, 8)), goldMat);
    shoeEye.position.set(0, -0.3, 0.145);
    pivot.add(shoeEye);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Arms with festive yellow cuffs
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.25, 0.63, 0);
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.CapsuleGeometry(0.072, 0.2, 6, 12)),
      jacketMat
    );
    sleeve.position.y = -0.15;
    pivot.add(sleeve);
    const cuff = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.076, 0.022, 8, 14)), goldMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.26;
    pivot.add(cuff);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.08, 12, 10)), skinMat);
    hand.position.y = -0.31;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Traditional spinning Bolanggu rattle drum toy!
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.31, 0.06);
  const rattleStick = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 8)),
    goldMat
  );
  rattleStick.rotation.x = Math.PI / 2;
  rattleStick.position.z = 0.16;
  hammerPivot.add(rattleStick);

  const drumSpinGroup = new THREE.Group();
  drumSpinGroup.position.set(0, 0, 0.36);
  const drumBody = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.085, 18)),
    jacketMat
  );
  drumBody.rotation.x = Math.PI / 2;
  drumSpinGroup.add(drumBody);
  const drumFace = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 0.092, 18)),
    ivoryMat
  );
  drumFace.rotation.x = Math.PI / 2;
  drumSpinGroup.add(drumFace);
  for (const side of [-1, 1] as const) {
    const cord = new THREE.Mesh(
      t.trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6)),
      goldMat
    );
    cord.rotation.z = Math.PI / 2;
    cord.position.set(side * 0.16, 0, 0);
    drumSpinGroup.add(cord);
    const bead = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.036, 10, 10)),
      wandGlowMat
    );
    bead.position.set(side * 0.22, 0, 0);
    drumSpinGroup.add(bead);
  }
  hammerPivot.add(drumSpinGroup);
  rightArmPivot.add(hammerPivot);

  // 6. Big joyful kid head + iconic twin topknot buns with red ribbons & gold bells
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.74;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.44, 24, 20)), skinMat);
  head.scale.set(1.07, 0.96, 0.99);
  head.position.y = 0.37;
  headPivot.add(head);

  const hair = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.46, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    hairMat
  );
  hair.position.set(0, 0.49, -0.06);
  hair.rotation.x = -0.44;
  headPivot.add(hair);

  // Iconic twin round Chinese buns with gold bells & red ribbon bows
  const bunPivots: THREE.Group[] = [];
  for (const side of [-1, 1] as const) {
    const bunPivot = new THREE.Group();
    bunPivot.position.set(side * 0.38, 0.68, -0.02);
    const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.165, 14, 12)), hairMat);
    bunPivot.add(bun);
    const band = new THREE.Mesh(
      t.trackGeo(new THREE.TorusGeometry(0.132, 0.032, 8, 16)),
      jacketMat
    );
    band.position.set(-side * 0.06, -0.08, 0.03);
    band.rotation.x = Math.PI / 2;
    bunPivot.add(band);
    const bell = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.056, 10, 10)), crownGemMat);
    bell.position.set(-side * 0.14, -0.05, 0.1);
    bunPivot.add(bell);
    headPivot.add(bunPivot);
    bunPivots.push(bunPivot);
  }

  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.092, 16));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.26, 0.25, 0.375);
  cheekL.rotation.y = -0.5;
  headPivot.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.26, 0.25, 0.375);
  cheekR.rotation.y = 0.5;
  headPivot.add(cheekR);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.235, 0.25));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.165, 0.38, 0.415);
  leftEyePivot.rotation.y = -0.22;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.165, 0.38, 0.415);
  rightEyePivot.rotation.y = 0.22;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.235, 0.425);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.082, 0.02, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.066, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x6b1628 }))
  );
  mouthOpenMesh.position.set(0, -0.014, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose,
    emotion: DollEmotion
  ): void => {
    // Energetic twisting Bolanggu rattle drum + bouncy twin buns!
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const speed = emoMeta.phaseSpeed >= 1.1 ? 11.5 : 6.5;
    drumSpinGroup.rotation.z = Math.sin(timeSec * speed) * 0.85;
    const bounce = Math.sin(timeSec * 5.8 + 0.3) * 0.025 + Math.abs(pose.bodyOffsetY) * 0.14;
    if (bunPivots[0]) bunPivots[0].position.y = 0.68 + bounce;
    if (bunPivots[1]) bunPivots[1].position.y = 0.68 + bounce;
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
