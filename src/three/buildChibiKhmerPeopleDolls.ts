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
 * Generates an authentic woven Khmer Krama checkered scarf CanvasTexture (zero external files).
 */
function createKramaTexture(
  stripeColor: string,
  baseColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = stripeColor;
    const step = 16;
    for (let i = 0; i < 128; i += step * 2) {
      ctx.globalAlpha = 0.78;
      ctx.fillRect(i, 0, step, 128);
      ctx.globalAlpha = 0.56;
      ctx.fillRect(0, i, 128, step);
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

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
    ctx.fillStyle = "#141016";
    ctx.beginPath();
    ctx.ellipse(128, 128, 84, 96, 0, 0, Math.PI * 2);
    ctx.fill();

    const iris = ctx.createRadialGradient(128, 118, 16, 128, 134, 74);
    iris.addColorStop(0, "#120f12");
    iris.addColorStop(0.58, irisMid);
    iris.addColorStop(0.88, irisEdge);
    iris.addColorStop(1, "#1e1612");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, 70, 80, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0b080a";
    ctx.beginPath();
    ctx.ellipse(128, 124, 40, 46, 0, 0, Math.PI * 2);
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

/**
 * Khmer Woman Chibi (នារីខ្មែរ) — royal-violet silk sampot hol, cream Av Pak blouse,
 * red-and-white checkered Krama sash, glossy black hair bun with white Romduol blossom,
 * and a playful woven golden-bamboo palm fan!
 */
export function buildChibiKhmerWomanDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xefc09e, roughness: 0.68, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: 0.62,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x18131d, roughness: 0.36, metalness: 0.14 })
  );
  const blouseMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.74, metalness: 0.04 })
  );
  const sampotMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7e22ce, roughness: 0.66, metalness: 0.16 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.28, metalness: 0.86 })
  );
  const kramaTex = t.trackTex(createKramaTexture("#dc2626", "#f8fafc", maxAnisotropy));
  const kramaMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: kramaTex, roughness: 0.82, metalness: 0.0 })
  );
  const flowerMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.6, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.4,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.55,
      metalness: 0.12,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc23b56, roughness: 0.55, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#4a2511", "#92400e", "#fef3c7", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Long violet silk Sampot Hol skirt
  const skirtPts = [
    new THREE.Vector2(0.41, 0.0),
    new THREE.Vector2(0.38, 0.14),
    new THREE.Vector2(0.31, 0.3),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.0, 0.42),
  ];
  const skirt = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 24)), sampotMat);
  skirt.position.y = -0.04;
  bodyPivot.add(skirt);

  const hem = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.4, 0.03, 10, 26)), goldMat);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = -0.02;
  bodyPivot.add(hem);

  // 2. Cream traditional Av Pak blouse + golden belt
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.21, 0.25, 0.37, 18)),
    blouseMat
  );
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  const belt = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.255, 0.036, 10, 24)), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.35;
  bodyPivot.add(belt);

  // Draped authentic red-white checkered Krama sash
  const kramaSash = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.23, 0.042, 8, 22)),
    kramaMat
  );
  kramaSash.position.set(0, 0.54, 0.02);
  kramaSash.rotation.set(0.35, 0, -0.62);
  bodyPivot.add(kramaSash);

  // Ribbon tails (trailing Krama ends)
  const buildTail = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.21, 0.6, -0.1);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.22, -0.14, -0.1),
      new THREE.Vector3(side * 0.3, -0.52, -0.04),
    ]);
    pivot.add(
      new THREE.Mesh(t.trackGeo(new THREE.TubeGeometry(curve, 12, 0.034, 8, false)), kramaMat)
    );
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftRibbonPivot = buildTail(-1);
  const rightRibbonPivot = buildTail(1);

  // 3. Legs + sandals
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.02, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.08, 0.18, 6, 12)), skinMat);
    leg.position.y = -0.18;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), sampotMat);
    shoe.scale.set(0.95, 0.6, 1.3);
    shoe.position.set(0, -0.34, 0.04);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.245, 0.66, 0);
    const sleeve = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)),
      blouseMat
    );
    sleeve.position.y = -0.02;
    pivot.add(sleeve);
    const arm = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.068, 0.23, 6, 12)), skinMat);
    arm.position.y = -0.17;
    pivot.add(arm);
    const bangle = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.072, 0.016, 8, 14)), goldMat);
    bangle.rotation.x = Math.PI / 2;
    bangle.position.y = -0.28;
    pivot.add(bangle);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.08, 12, 10)), skinMat);
    hand.position.y = -0.35;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Woven Khmer bamboo hand fan in right hand
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.35, 0.06);
  const handle = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.022, 0.02, 0.34, 8)),
    goldMat
  );
  handle.rotation.x = Math.PI / 2;
  handle.position.z = 0.14;
  hammerPivot.add(handle);

  const fanBlade = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.19, 16, 0, Math.PI * 1.15)),
    wandGlowMat
  );
  fanBlade.position.set(0, 0.04, 0.31);
  fanBlade.rotation.z = -0.1;
  hammerPivot.add(fanBlade);
  rightArmPivot.add(hammerPivot);

  // 6. Head + classic low glossy hair bun + white Romduol flower
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.415, 24, 20)), skinMat);
  head.scale.set(1.05, 0.96, 0.98);
  head.position.y = 0.36;
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.44, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    hairMat
  );
  hairCap.position.set(0, 0.48, -0.06);
  hairCap.rotation.x = -0.44;
  headPivot.add(hairCap);

  const backHair = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.24, 16, 14)), hairMat);
  backHair.position.set(0, 0.38, -0.4);
  headPivot.add(backHair);

  // White Romduol / Jasmine flower tucked gracefully beside the hair bun
  const flowerCenter = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.055, 10, 10)),
    crownGemMat
  );
  flowerCenter.position.set(-0.28, 0.65, 0.14);
  headPivot.add(flowerCenter);
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.058, 8, 8)), flowerMat);
    petal.position.set(-0.28 + Math.cos(a) * 0.08, 0.65 + Math.sin(a) * 0.08, 0.13);
    headPivot.add(petal);
  }

  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.08, 16));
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
  mouthPivot.position.set(0, 0.225, 0.4);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.068, 0.017, 8, 16, Math.PI)),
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
    dispose: t.dispose,
  };
}

/**
 * Khmer Man Chibi (បុរសខ្មែរ) — warm-hearted villager in indigo tunic,
 * woven conical palm hat (Duon), red-white checkered Krama scarf around neck,
 * and playful bamboo percussion stick!
 */
export function buildChibiKhmerManDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdf9f74, roughness: 0.72, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xea6d7b,
      roughness: 0.8,
      metalness: 0.0,
      transparent: true,
      opacity: 0.48,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e1920, roughness: 0.44, metalness: 0.1 })
  );
  const indigoMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.74, metalness: 0.08 })
  );
  const pantsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8, metalness: 0.05 })
  );
  const strawMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9a85b, roughness: 0.86, metalness: 0.0 })
  );
  const kramaTex = t.trackTex(createKramaTexture("#1e3a8a", "#f8fafc", maxAnisotropy));
  const kramaMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: kramaTex, roughness: 0.84, metalness: 0.0 })
  );
  const bambooMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.56, metalness: 0.12 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.2,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xca8a04,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.25,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9f2c3c, roughness: 0.58, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#3b2010", "#7c3f1d", "#fef9c3", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Sturdy dark trousers / short sampot
  const shorts = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 0.34, 18)),
    pantsMat
  );
  shorts.position.y = 0.16;
  bodyPivot.add(shorts);

  // 2. Crisp Khmer indigo shirt + wrapped Krama neck scarf
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.23, 0.27, 0.4, 18)),
    indigoMat
  );
  torso.position.y = 0.53;
  bodyPivot.add(torso);

  const scarf = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.235, 0.055, 10, 24)), kramaMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.72;
  bodyPivot.add(scarf);

  const belt = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.275, 0.04, 10, 24)), kramaMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.33;
  bodyPivot.add(belt);

  const buildScarfTail = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.2, 0.68, -0.1);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.16, -0.14, -0.12),
      new THREE.Vector3(side * 0.22, -0.44, -0.06),
    ]);
    pivot.add(
      new THREE.Mesh(t.trackGeo(new THREE.TubeGeometry(curve, 12, 0.036, 8, false)), kramaMat)
    );
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftRibbonPivot = buildScarfTail(-1);
  const rightRibbonPivot = buildScarfTail(1);

  // 3. Legs + flip-flops
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.145, 0.04, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.088, 0.18, 6, 12)), skinMat);
    leg.position.y = -0.18;
    pivot.add(leg);
    const sandal = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.11, 12, 10)), pantsMat);
    sandal.scale.set(0.98, 0.56, 1.32);
    sandal.position.set(0, -0.34, 0.04);
    pivot.add(sandal);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.265, 0.65, 0);
    const arm = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.075, 0.23, 6, 12)), skinMat);
    arm.position.y = -0.17;
    pivot.add(arm);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.085, 12, 10)), skinMat);
    hand.position.y = -0.35;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Playful bamboo drum stick mallet
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.35, 0.07);
  const stick = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.025, 0.022, 0.44, 10)),
    bambooMat
  );
  stick.rotation.x = Math.PI / 2;
  stick.position.z = 0.2;
  hammerPivot.add(stick);

  const headMallet = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.095, 12, 10)),
    wandGlowMat
  );
  headMallet.position.set(0, 0, 0.44);
  hammerPivot.add(headMallet);
  rightArmPivot.add(hammerPivot);

  // 6. Cheerful head + woven wide conical Khmer palm hat (Duon)
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.415, 24, 20)), skinMat);
  head.scale.set(1.06, 0.95, 0.98);
  head.position.y = 0.35;
  headPivot.add(head);

  const hair = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.43, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    hairMat
  );
  hair.position.set(0, 0.42, -0.04);
  hair.rotation.x = -0.32;
  headPivot.add(hair);

  // Iconic wide conical Khmer palm hat sitting high so face & eyes stay wide open
  const hat = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.68, 0.36, 20)), strawMat);
  hat.position.set(0, 0.84, -0.02);
  hat.rotation.x = -0.14;
  headPivot.add(hat);

  const hatBand = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.32, 0.025, 8, 22)), crownGemMat);
  hatBand.rotation.x = Math.PI / 2 - 0.14;
  hatBand.position.set(0, 0.78, 0);
  headPivot.add(hatBand);

  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.072, 14));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.24, 0.24, 0.355);
  cheekL.rotation.y = -0.5;
  headPivot.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.24, 0.24, 0.355);
  cheekR.rotation.y = 0.5;
  headPivot.add(cheekR);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.21, 0.225));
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
  mouthPivot.position.set(0, 0.215, 0.4);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.076, 0.018, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.06, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x6b1628 }))
  );
  mouthOpenMesh.position.set(0, -0.013, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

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
    dispose: t.dispose,
  };
}

/**
 * Khmer Grandfather / Elder Chibi (លោកតាខ្មែរ) — warm silver-haired elder wearing
 * cream traditional tunic, dark silk sampot, green-white checkered Krama sash,
 * round golden spectacles, fluffy white mustache, and playful wooden walking cane!
 */
export function buildChibiKhmerElderDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6b490, roughness: 0.72, metalness: 0.0 })
  );
  const silverHairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65, metalness: 0.06 })
  );
  const shirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.78, metalness: 0.0 })
  );
  const sampotMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78, metalness: 0.06 })
  );
  const kramaTex = t.trackTex(createKramaTexture("#15803d", "#f8fafc", maxAnisotropy));
  const kramaMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: kramaTex, roughness: 0.84, metalness: 0.0 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.85 })
  );
  const caneWoodMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.52, metalness: 0.08 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xca8a04,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.5,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x86efac,
      emissive: 0x15803d,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.2,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9c3a44, roughness: 0.6, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#4b2e19", "#92400e", "#f8fafc", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Dark slate traditional elder sampot
  const skirt = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.28, 0.38, 0.42, 20)),
    sampotMat
  );
  skirt.position.y = 0.16;
  bodyPivot.add(skirt);

  // 2. Soft cream linen shirt + green-white checkered Krama draped cross-body
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.38, 18)),
    shirtMat
  );
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  const sash = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.25, 0.048, 8, 22)), kramaMat);
  sash.position.set(0, 0.54, 0.02);
  sash.rotation.set(0.32, 0, 0.58);
  bodyPivot.add(sash);

  const buildTail = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.22, 0.58, -0.1);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.16, -0.14, -0.1),
      new THREE.Vector3(side * 0.22, -0.46, -0.04),
    ]);
    pivot.add(
      new THREE.Mesh(t.trackGeo(new THREE.TubeGeometry(curve, 10, 0.032, 8, false)), kramaMat)
    );
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftRibbonPivot = buildTail(-1);
  const rightRibbonPivot = buildTail(1);

  // 3. Legs + brown sandals
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.02, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.082, 0.17, 6, 12)), skinMat);
    leg.position.y = -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.108, 12, 10)), caneWoodMat);
    shoe.scale.set(0.98, 0.58, 1.32);
    shoe.position.set(0, -0.34, 0.04);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.26, 0.64, 0);
    const arm = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.072, 0.22, 6, 12)), shirtMat);
    arm.position.y = -0.15;
    pivot.add(arm);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.082, 12, 10)), skinMat);
    hand.position.y = -0.33;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Classic polished wooden walking cane with curved golden tip
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.34, 0.07);
  const caneShaft = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.024, 0.02, 0.58, 10)),
    caneWoodMat
  );
  caneShaft.rotation.x = Math.PI / 2;
  caneShaft.position.z = 0.26;
  hammerPivot.add(caneShaft);

  const caneHook = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.07, 0.022, 8, 14, Math.PI)),
    goldMat
  );
  caneHook.position.set(0, 0.05, 0.52);
  caneHook.rotation.y = Math.PI / 2;
  hammerPivot.add(caneHook);
  rightArmPivot.add(hammerPivot);

  // 6. Kind silver-haired elder head + round gold glasses + white mustache
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.415, 24, 20)), skinMat);
  head.scale.set(1.06, 0.96, 0.98);
  head.position.y = 0.35;
  headPivot.add(head);

  const hair = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.435, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.48)),
    silverHairMat
  );
  hair.position.set(0, 0.46, -0.06);
  hair.rotation.x = -0.4;
  headPivot.add(hair);

  // Cute round gold spectacles frames
  const frameGeo = t.trackGeo(new THREE.TorusGeometry(0.115, 0.015, 8, 18));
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

  // Kind fluffy white mustache
  const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.036, 0.08, 6, 8));
  const stacheL = new THREE.Mesh(stacheGeo, silverHairMat);
  stacheL.position.set(-0.075, 0.255, 0.415);
  stacheL.rotation.z = 1.25;
  headPivot.add(stacheL);
  const stacheR = new THREE.Mesh(stacheGeo, silverHairMat);
  stacheR.position.set(0.075, 0.255, 0.415);
  stacheR.rotation.z = -1.25;
  headPivot.add(stacheR);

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
    t.trackGeo(new THREE.TorusGeometry(0.06, 0.016, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.05, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x5c1926 }))
  );
  mouthOpenMesh.position.set(0, -0.01, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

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
    dispose: t.dispose,
  };
}

/**
 * Khmer Child Chibi (ក្មេងខ្មែរ) — joyful school/village kid in crisp white shirt,
 * navy skirt/shorts, sky-blue scarf, cute mini orange backpack, bouncy twin hair tufts,
 * and a bright colorful lotus pinwheel wand!
 */
export function buildChibiKhmerKidDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7cbb0, roughness: 0.66, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: 0.7,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16121b, roughness: 0.36, metalness: 0.12 })
  );
  const shirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.76, metalness: 0.0 })
  );
  const navyMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.76, metalness: 0.08 })
  );
  const packMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.64, metalness: 0.06 })
  );
  const scarfMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.62, metalness: 0.1 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.5,
      roughness: 0.22,
      metalness: 0.2,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.3,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc23b56, roughness: 0.55, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#2d1b12", "#d97706", "#ffffff", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Navy pleated school shorts/skirt
  const skirt = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.24, 0.38, 0.34, 18)),
    navyMat
  );
  skirt.position.y = 0.18;
  bodyPivot.add(skirt);

  // 2. White school shirt + bright sky-blue scarf + cute orange backpack
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.22, 0.25, 0.36, 18)),
    shirtMat
  );
  torso.position.y = 0.52;
  bodyPivot.add(torso);

  const neckScarf = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.21, 0.04, 10, 22)),
    scarfMat
  );
  neckScarf.rotation.x = Math.PI / 2;
  neckScarf.position.y = 0.7;
  bodyPivot.add(neckScarf);

  const backpack = new THREE.Mesh(
    t.trackGeo(new THREE.BoxGeometry(0.32, 0.34, 0.2)),
    packMat
  );
  backpack.position.set(0, 0.52, -0.26);
  bodyPivot.add(backpack);

  const buildRibbon = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.16, 0.66, -0.06);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.18, -0.08, -0.1),
      new THREE.Vector3(side * 0.26, -0.34, -0.06),
    ]);
    pivot.add(
      new THREE.Mesh(t.trackGeo(new THREE.TubeGeometry(curve, 10, 0.028, 8, false)), scarfMat)
    );
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftRibbonPivot = buildRibbon(-1);
  const rightRibbonPivot = buildRibbon(1);

  // 3. Cute lively legs + sneakers
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.04, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.08, 0.16, 6, 12)), skinMat);
    leg.position.y = -0.16;
    pivot.add(leg);
    const sneaker = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), packMat);
    sneaker.scale.set(0.96, 0.6, 1.32);
    sneaker.position.set(0, -0.32, 0.04);
    pivot.add(sneaker);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.245, 0.63, 0);
    const arm = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.068, 0.2, 6, 12)), skinMat);
    arm.position.y = -0.15;
    pivot.add(arm);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.08, 12, 10)), skinMat);
    hand.position.y = -0.31;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Playful star/pinwheel toy wand in right hand
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.31, 0.06);
  const stick = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.02, 0.018, 0.4, 8)),
    shirtMat
  );
  stick.rotation.x = Math.PI / 2;
  stick.position.z = 0.18;
  hammerPivot.add(stick);

  const pinwheelCenter = new THREE.Mesh(
    t.trackGeo(new THREE.OctahedronGeometry(0.125, 0)),
    wandGlowMat
  );
  pinwheelCenter.position.set(0, 0, 0.4);
  hammerPivot.add(pinwheelCenter);
  rightArmPivot.add(hammerPivot);

  // 6. Extra-big cute kid head + twin bouncy hair puffs + rosy cheeks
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

  // Joyful twin hair puffs with red ribbons
  for (const side of [-1, 1] as const) {
    const puff = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.16, 12, 12)), hairMat);
    puff.position.set(side * 0.44, 0.64, -0.02);
    headPivot.add(puff);
    const bow = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.065, 0.024, 8, 12)), crownGemMat);
    bow.position.set(side * 0.36, 0.6, 0.07);
    headPivot.add(bow);
  }

  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.09, 16));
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
    t.trackGeo(new THREE.TorusGeometry(0.08, 0.02, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.064, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x6b1628 }))
  );
  mouthOpenMesh.position.set(0, -0.014, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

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
    dispose: t.dispose,
  };
}

/**
 * Generates an ethereal Khmer folklore silk sampot texture fading from antique ivory-sage
 * into deep moonlit banana-leaf emerald with subtle diamond Hol weaving motifs.
 */
function createKhmerGhostSilkTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#115e59");
    grad.addColorStop(0.45, "#0f766e");
    grad.addColorStop(0.76, "#14b8a6");
    grad.addColorStop(1, "#99f6e4");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Traditional Khmer Hol diamond lattice motif
    ctx.strokeStyle = "rgba(236, 253, 245, 0.28)";
    ctx.lineWidth = 2;
    const step = 32;
    for (let y = 0; y <= 256; y += step) {
      for (let x = 0; x <= 256; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y - step * 0.5);
        ctx.lineTo(x + step * 0.5, y);
        ctx.lineTo(x, y + step * 0.5);
        ctx.lineTo(x - step * 0.5, y);
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Subtle tattered vertical mist fades along the lower hem
    ctx.fillStyle = "rgba(204, 251, 241, 0.34)";
    for (let i = 0; i < 8; i += 1) {
      const mx = i * 32 + 6;
      const mh = 42 + ((i * 23) % 38);
      ctx.fillRect(mx, 256 - mh, 18, mh);
    }

    // Soft glowing moonlight flecks
    ctx.fillStyle = "#ecfdf5";
    ctx.globalAlpha = 0.42;
    for (let i = 0; i < 14; i += 1) {
      const dx = ((i * 61) % 236) + 10;
      const dy = 118 + ((i * 41) % 126);
      ctx.beginPath();
      ctx.arc(dx, dy, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Khmer Female Ghost Chibi (ខ្មោចខ្មែរស្រី / នាងក្រមុំខ្មោចដើមចេក) —
 * Pale moonlit alabaster-sage skin, vintage ivory Av Pak blouse & emerald Hol silk sampot
 * fading into floating mist rings, drifting translucent sbai sash, long swaying raven-black hair
 * adorned with white Romduol blossoms, and twin orbiting emerald Khmer spirit flames (ភ្លើងខ្មោច).
 */
export function buildChibiKhmerGhostWomanDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);
  const shadowMat = shadowMesh.material as THREE.MeshBasicMaterial;
  shadowMat.opacity = 0.34;
  shadowMesh.scale.set(0.92, 0.85, 1);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xdbe2db,
      roughness: 0.64,
      metalness: 0.0,
      emissive: 0x34d399,
      emissiveIntensity: 0.05,
    })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa5b4fc,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: 0.24,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0c0f12,
      roughness: 0.4,
      metalness: 0.14,
    })
  );
  const blouseMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe5e7df,
      roughness: 0.72,
      metalness: 0.04,
      emissive: 0x6ee7b7,
      emissiveIntensity: 0.06,
      side: THREE.DoubleSide,
    })
  );
  const sampotTex = t.trackTex(createKhmerGhostSilkTexture(maxAnisotropy));
  const sampotMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      map: sampotTex,
      roughness: 0.58,
      metalness: 0.1,
      emissive: 0x10b981,
      emissiveIntensity: 0.1,
      side: THREE.DoubleSide,
    })
  );
  const sbaiMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9f99d,
      emissive: 0x34d399,
      emissiveIntensity: 0.16,
      transparent: true,
      opacity: 0.68,
      roughness: 0.55,
      side: THREE.DoubleSide,
    })
  );
  const mistMatA = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa7f3d0,
      emissive: 0x10b981,
      emissiveIntensity: 0.36,
      transparent: true,
      opacity: 0.46,
      roughness: 0.5,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const mistMatB = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd1fae5,
      emissive: 0x34d399,
      emissiveIntensity: 0.44,
      transparent: true,
      opacity: 0.28,
      roughness: 0.45,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const flowerMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xa7f3d0,
      emissiveIntensity: 0.18,
      roughness: 0.55,
      metalness: 0.0,
    })
  );
  const tarnishedGoldMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb7a96f,
      roughness: 0.42,
      metalness: 0.68,
    })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa7f3d0,
      emissive: 0x10b981,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.15,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xecfdf5,
      emissive: 0x10b981,
      emissiveIntensity: 1.05,
      roughness: 0.18,
      metalness: 0.06,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c5468, roughness: 0.58, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#064e3b", "#34d399", "#ecfdf5", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Floating spectral Khmer Hol sampot skirt tapering into mist (no solid feet)
  const skirtPts = [
    new THREE.Vector2(0.27, -0.08),
    new THREE.Vector2(0.39, 0.07),
    new THREE.Vector2(0.35, 0.25),
    new THREE.Vector2(0.28, 0.4),
    new THREE.Vector2(0.23, 0.46),
    new THREE.Vector2(0.0, 0.46),
  ];
  const skirt = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 24)), sampotMat);
  bodyPivot.add(skirt);

  // Subtle floating emerald-jade mist tail beneath the sampot
  const mistGroup = new THREE.Group();
  const mistRing1 = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.3, 0.18, 0.22, 20, 1, true)),
    mistMatA
  );
  mistRing1.position.y = -0.14;
  mistGroup.add(mistRing1);
  const mistRing2 = new THREE.Mesh(
    t.trackGeo(new THREE.ConeGeometry(0.2, 0.28, 18, 1, true)),
    mistMatB
  );
  mistRing2.rotation.x = Math.PI;
  mistRing2.position.y = -0.26;
  mistGroup.add(mistRing2);
  const wispGeo = t.trackGeo(new THREE.SphereGeometry(0.072, 10, 8));
  const wispPivots: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const wisp = new THREE.Mesh(wispGeo, i % 2 === 0 ? mistMatA : mistMatB);
    wisp.scale.set(1.15, 1.48, 0.7);
    wisp.position.set(Math.cos(a) * 0.23, -0.16 - (i % 2) * 0.07, Math.sin(a) * 0.19);
    mistGroup.add(wisp);
    wispPivots.push(wisp);
  }
  bodyPivot.add(mistGroup);

  // Hidden leg pivots inside the skirt for full ChibiApsaraDollRig compatibility
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.09, -0.02, 0);
  bodyPivot.add(leftLegPivot);
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.09, -0.02, 0);
  bodyPivot.add(rightLegPivot);

  // 2. Vintage ivory Khmer Av Pak blouse + antique tarnished gold belt + diagonal spectral Sbai sash
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.21, 0.25, 0.4, 20)),
    blouseMat
  );
  torso.position.y = 0.56;
  bodyPivot.add(torso);

  const belt = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.255, 0.032, 10, 24)),
    tarnishedGoldMat
  );
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.38;
  bodyPivot.add(belt);
  const beltGem = new THREE.Mesh(t.trackGeo(new THREE.OctahedronGeometry(0.044, 0)), crownGemMat);
  beltGem.position.set(0, 0.38, 0.27);
  bodyPivot.add(beltGem);

  // Diagonal Khmer Sbai (ស្បៃ) draped across left shoulder
  const sbaiFront = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.14, 0.46, 0.04)), sbaiMat);
  sbaiFront.position.set(0.0, 0.57, 0.21);
  sbaiFront.rotation.z = -0.58;
  bodyPivot.add(sbaiFront);
  const sbaiShoulder = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.14, 0.05, 0.36)), sbaiMat);
  sbaiShoulder.position.set(-0.18, 0.74, 0.0);
  sbaiShoulder.rotation.z = 0.16;
  bodyPivot.add(sbaiShoulder);

  // Drifting translucent Sbai & sleeve ribbon tails floating behind
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.23, 0.72, -0.18);
  const sbaiTailL = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.13, 0.68, 0.032)), sbaiMat);
  sbaiTailL.position.set(-0.04, -0.32, -0.06);
  sbaiTailL.rotation.x = 0.16;
  leftRibbonPivot.add(sbaiTailL);
  bodyPivot.add(leftRibbonPivot);

  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.24, 0.68, -0.16);
  const sbaiTailR = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.1, 0.52, 0.028)), mistMatA);
  sbaiTailR.position.set(0.04, -0.24, -0.06);
  sbaiTailR.rotation.x = 0.14;
  rightRibbonPivot.add(sbaiTailR);
  bodyPivot.add(rightRibbonPivot);

  // 3. Arms posed delicately forward with pale hands
  const sleeveGeo = t.trackGeo(new THREE.CylinderGeometry(0.074, 0.092, 0.32, 14));
  const handGeo = t.trackGeo(new THREE.SphereGeometry(0.064, 12, 10));
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.25, 0.7, 0.04);
  const lSleeve = new THREE.Mesh(sleeveGeo, blouseMat);
  lSleeve.position.set(-0.06, -0.13, 0.06);
  lSleeve.rotation.x = -0.36;
  leftArmPivot.add(lSleeve);
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.set(-0.08, -0.27, 0.15);
  leftArmPivot.add(lHand);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.25, 0.7, 0.04);
  const rSleeve = new THREE.Mesh(sleeveGeo, blouseMat);
  rSleeve.position.set(0.06, -0.13, 0.06);
  rSleeve.rotation.x = -0.36;
  rightArmPivot.add(rSleeve);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.set(0.08, -0.27, 0.15);
  rightArmPivot.add(rHand);

  // Helper to build an iconic emerald Khmer folklore spirit flame (ភ្លើងខ្មោចពណ៌បៃតង)
  const makeEmeraldFlame = (): THREE.Group => {
    const flame = new THREE.Group();
    const core = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.08, 14, 12)), wandGlowMat);
    flame.add(core);
    const tip = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.066, 0.19, 12)), wandGlowMat);
    tip.position.set(0, 0.11, -0.02);
    tip.rotation.x = -0.18;
    flame.add(tip);
    const aura = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.14, 14, 12)), mistMatB);
    aura.position.y = 0.02;
    flame.add(aura);
    return flame;
  };

  // Primary emerald ghost-flame hovering near right hand
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.32, 0.12, 0.18);
  const rightFlame = makeEmeraldFlame();
  hammerPivot.add(rightFlame);
  rightArmPivot.add(hammerPivot);
  bodyPivot.add(rightArmPivot);

  // Companion floating emerald flame orbiting left shoulder
  const leftFlamePivot = new THREE.Group();
  leftFlamePivot.position.set(-0.56, 0.9, 0.12);
  const leftFlame = makeEmeraldFlame();
  leftFlame.scale.setScalar(0.8);
  leftFlamePivot.add(leftFlame);
  bodyPivot.add(leftFlamePivot);

  // 4. Head + long flowing raven-black hair + white Khmer Romduol blossom wreath
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.45, 24, 20)), skinMat);
  head.position.y = 0.34;
  head.scale.set(1.06, 0.97, 0.95);
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.476, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.position.set(0, 0.36, -0.025);
  hairCap.scale.set(1.07, 1.0, 1.01);
  headPivot.add(hairCap);

  // Sweeping side locks framing pale face
  const sideLockGeo = t.trackGeo(new THREE.BoxGeometry(0.11, 0.68, 0.14));
  const leftSideLock = new THREE.Mesh(sideLockGeo, hairMat);
  leftSideLock.position.set(-0.37, 0.16, 0.17);
  leftSideLock.rotation.z = 0.12;
  headPivot.add(leftSideLock);
  const rightSideLock = new THREE.Mesh(sideLockGeo, hairMat);
  rightSideLock.position.set(0.37, 0.16, 0.17);
  rightSideLock.rotation.z = -0.12;
  headPivot.add(rightSideLock);

  // Long wild parted forehead strands
  const bangGeo = t.trackGeo(new THREE.ConeGeometry(0.088, 0.28, 7));
  for (let i = -2; i <= 2; i += 1) {
    const bang = new THREE.Mesh(bangGeo, hairMat);
    bang.rotation.x = Math.PI - 0.18;
    bang.rotation.z = i * 0.17;
    bang.position.set(i * 0.115, 0.56, 0.385 - Math.abs(i) * 0.032);
    headPivot.add(bang);
  }

  // Long flowing back hair drape reaching past the waist
  const hairDrapePivot = new THREE.Group();
  hairDrapePivot.position.set(0, 0.36, -0.31);
  const backSheet = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.7, 0.98, 0.16)), hairMat);
  backSheet.position.set(0, -0.46, -0.02);
  hairDrapePivot.add(backSheet);
  const backTipGeo = t.trackGeo(new THREE.ConeGeometry(0.16, 0.36, 8));
  for (let i = -1; i <= 1; i += 1) {
    const tip = new THREE.Mesh(backTipGeo, hairMat);
    tip.rotation.x = Math.PI;
    tip.position.set(i * 0.21, -1.0, -0.02);
    hairDrapePivot.add(tip);
  }
  headPivot.add(hairDrapePivot);

  // Classic Khmer Romduol / jasmine blossom cluster tucked above the left ear (unmistakably Cambodian!)
  const makeRomduolBlossom = (scale: number): THREE.Group => {
    const flower = new THREE.Group();
    const petalGeo = t.trackGeo(new THREE.SphereGeometry(0.048 * scale, 10, 8));
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      const petal = new THREE.Mesh(petalGeo, flowerMat);
      petal.scale.set(1.25, 0.55, 0.9);
      petal.position.set(Math.cos(a) * 0.056 * scale, Math.sin(a) * 0.056 * scale, 0);
      flower.add(petal);
    }
    const core = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.03 * scale, 10, 8)),
      crownGemMat
    );
    core.position.z = 0.015 * scale;
    flower.add(core);
    return flower;
  };
  const mainFlower = makeRomduolBlossom(1.15);
  mainFlower.position.set(-0.34, 0.62, 0.24);
  mainFlower.rotation.set(-0.22, -0.68, 0.25);
  headPivot.add(mainFlower);
  const smallFlower = makeRomduolBlossom(0.75);
  smallFlower.position.set(-0.42, 0.52, 0.14);
  smallFlower.rotation.set(-0.15, -0.95, 0.18);
  headPivot.add(smallFlower);

  // Face: pale lavender-cool cheeks, emerald luminous eyes, subtle haunting smile
  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.082, 16));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.25, 0.255, 0.375);
  cheekL.rotation.y = -0.48;
  headPivot.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.25, 0.255, 0.375);
  cheekR.rotation.y = 0.48;
  headPivot.add(cheekR);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.235, 0.255));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.165, 0.385, 0.415);
  leftEyePivot.rotation.y = -0.22;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.165, 0.385, 0.415);
  rightEyePivot.rotation.y = 0.22;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.235, 0.424);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.072, 0.017, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.058, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x3b2a4a }))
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
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const pulse = emoMeta.phaseSpeed >= 1.1 ? 3.2 : 2.1;

    // Gentle spectral sway of hair drape
    hairDrapePivot.rotation.z = Math.sin(timeSec * 1.8) * 0.09;
    hairDrapePivot.rotation.x =
      0.1 + Math.sin(timeSec * 2.25 + 0.7) * 0.045 + Math.abs(pose.bodyOffsetY) * 0.35;

    // Mist hem rotation & undulations
    mistGroup.rotation.y = timeSec * 0.42;
    mistGroup.position.y = Math.sin(timeSec * 2.1) * 0.025;
    for (let i = 0; i < wispPivots.length; i += 1) {
      wispPivots[i].position.y =
        -0.16 - (i % 2) * 0.07 + Math.sin(timeSec * 2.5 + i * 1.57) * 0.036;
    }

    // Twin orbiting emerald Khmer spirit flames (ភ្លើងខ្មោច)
    rightFlame.position.set(
      Math.cos(timeSec * 1.75) * 0.08,
      Math.sin(timeSec * 2.55) * 0.09,
      Math.sin(timeSec * 1.75) * 0.08
    );
    rightFlame.rotation.y = timeSec * 1.25;
    leftFlamePivot.position.set(
      -0.56 + Math.sin(timeSec * 1.5) * 0.09,
      0.9 + Math.cos(timeSec * 2.15) * 0.1,
      0.1 + Math.cos(timeSec * 1.5) * 0.09
    );
    leftFlame.rotation.y = -timeSec * 1.35;

    wandGlowMat.emissiveIntensity = 0.92 + Math.sin(timeSec * pulse) * 0.28;
    crownGemMat.emissiveIntensity = 0.74 + Math.cos(timeSec * pulse * 0.9) * 0.2;
    shadowMesh.scale.setScalar(0.92 + Math.sin(timeSec * 2.05) * 0.05);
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
