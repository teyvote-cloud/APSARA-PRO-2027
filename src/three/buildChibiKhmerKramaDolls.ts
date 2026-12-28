import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";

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
 * Generates an authentic woven Cambodian Krama checkered CanvasTexture
 * with intersecting warp/weft thread grain and thin accent borders.
 */
function createWovenKramaTexture(
  primaryColor: string,
  baseColor: string,
  accentLineColor: string,
  maxAnisotropy: number,
  repeatX = 4,
  repeatY = 1
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Base cotton weave fill
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, size, size);

    const cell = 32;
    // Vertical warp bands
    for (let x = 0; x < size; x += cell * 2) {
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = primaryColor;
      ctx.fillRect(x, 0, cell, size);
      // Thin decorative accent thread inside white gap
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = accentLineColor;
      ctx.fillRect(x + cell + Math.floor(cell * 0.45), 0, 3, size);
    }

    // Horizontal weft bands (creates classic deep-crossed intersections)
    for (let y = 0; y < size; y += cell * 2) {
      ctx.globalAlpha = 0.68;
      ctx.fillStyle = primaryColor;
      ctx.fillRect(0, y, size, cell);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = accentLineColor;
      ctx.fillRect(0, y + cell + Math.floor(cell * 0.45), size, 3);
    }

    // Subtle diagonal cotton twill micro-weave lines for tactile realism
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#0f0a0a";
    for (let i = 0; i < size; i += 6) {
      ctx.fillRect(i, 0, 1, size);
      ctx.fillRect(0, i, size, 1);
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Generates a subtle woven Khmer silk Sampot Hol horizontal pattern texture.
 */
function createSampotSilkTexture(
  baseHex: string,
  bandHex: string,
  goldHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    // Subtle horizontal ikat diamond motifs
    ctx.fillStyle = bandHex;
    ctx.globalAlpha = 0.42;
    for (let y = 16; y < size; y += 44) {
      ctx.fillRect(0, y, size, 12);
    }

    ctx.fillStyle = goldHex;
    ctx.globalAlpha = 0.72;
    for (let y = 22; y < size; y += 44) {
      for (let x = 0; x < size; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x + 16, y - 5);
        ctx.lineTo(x + 24, y + 1);
        ctx.lineTo(x + 16, y + 7);
        ctx.lineTo(x + 8, y + 1);
        ctx.closePath();
        ctx.fill();
      }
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

function addFringedKramaTail(
  tracker: RigTracker,
  parent: THREE.Group,
  side: -1 | 1,
  anchorY: number,
  anchorZ: number,
  lengthY: number,
  kramaMat: THREE.Material,
  fringeMat: THREE.Material
): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.set(side * 0.21, anchorY, anchorZ);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.19, -lengthY * 0.3, -0.1),
    new THREE.Vector3(side * 0.26, -lengthY, -0.03),
  ]);
  pivot.add(
    new THREE.Mesh(tracker.trackGeo(new THREE.TubeGeometry(curve, 12, 0.04, 8, false)), kramaMat)
  );
  // Three delicate white woven fringe tassels at the Krama tip
  const fringeGeo = tracker.trackGeo(new THREE.CylinderGeometry(0.011, 0.006, 0.09, 6));
  for (let i = -1; i <= 1; i += 1) {
    const tassel = new THREE.Mesh(fringeGeo, fringeMat);
    tassel.position.set(side * 0.26 + i * 0.024, -lengthY - 0.048, -0.03);
    pivot.add(tassel);
  }
  parent.add(pivot);
  return pivot;
}

function addKramaFrontKnot(
  tracker: RigTracker,
  parent: THREE.Group,
  y: number,
  z: number,
  kramaMat: THREE.Material,
  fringeMat: THREE.Material
): void {
  const knot = new THREE.Mesh(tracker.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), kramaMat);
  knot.scale.set(1.15, 0.85, 0.85);
  knot.position.set(0, y, z);
  parent.add(knot);

  const dropGeo = tracker.trackGeo(new THREE.BoxGeometry(0.068, 0.19, 0.028));
  for (const side of [-1, 1] as const) {
    const drop = new THREE.Mesh(dropGeo, kramaMat);
    drop.position.set(side * 0.045, y - 0.11, z + 0.012);
    drop.rotation.z = side * 0.22;
    parent.add(drop);
    const tip = new THREE.Mesh(
      tracker.trackGeo(new THREE.BoxGeometry(0.072, 0.03, 0.03)),
      fringeMat
    );
    tip.position.set(side * 0.066, y - 0.21, z + 0.014);
    tip.rotation.z = side * 0.22;
    parent.add(tip);
  }
}

/**
 * Khmer Krama Young Man Chibi (កំលោះក្រមា) — festive cream stand-collar Khmer shirt
 * with golden buttons, deep crimson silk Sampot Chong Kben, bold classic red-and-white
 * woven checkered Krama wrapped around waist with front knot, draped over shoulder,
 * AND tied as a headband, holding a traditional bamboo Khmer flute (Khloy)!
 */
export function buildChibiKhmerKramaManDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe3a77e, roughness: 0.68, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xea6d7b,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: 0.45,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x171217, roughness: 0.36, metalness: 0.12 })
  );
  const shirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.78, metalness: 0.02 })
  );
  const sampotTex = t.trackTex(
    createSampotSilkTexture("#7f1d1d", "#991b1b", "#f59e0b", maxAnisotropy)
  );
  const sampotMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: sampotTex,
      roughness: 0.58,
      metalness: 0.18,
    })
  );
  const kramaTex = t.trackTex(
    createWovenKramaTexture("#dc2626", "#f8fafc", "#f59e0b", maxAnisotropy, 4, 1)
  );
  const kramaMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: kramaTex,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const fringeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0.0 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.88 })
  );
  const bambooMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc28a38, roughness: 0.52, metalness: 0.08 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xd97706,
      emissiveIntensity: 0.42,
      roughness: 0.22,
      metalness: 0.45,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.32,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9f2c3c, roughness: 0.58, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#3b2010", "#9a3412", "#fef9c3", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Traditional crimson silk Sampot Chong Kben with golden hem
  const sampot = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.28, 0.36, 0.38, 20)),
    sampotMat
  );
  sampot.position.y = 0.16;
  bodyPivot.add(sampot);

  const hemGold = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.355, 0.024, 8, 22)),
    goldMat
  );
  hemGold.rotation.x = Math.PI / 2;
  hemGold.position.y = -0.02;
  bodyPivot.add(hemGold);

  // 2. Crisp traditional stand-collar Khmer shirt + golden buttons
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.225, 0.265, 0.4, 18)),
    shirtMat
  );
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.19, 0.22, 0.07, 16)),
    shirtMat
  );
  collar.position.y = 0.74;
  bodyPivot.add(collar);

  const btnGeo = t.trackGeo(new THREE.SphereGeometry(0.022, 8, 8));
  for (let i = 0; i < 3; i += 1) {
    const btn = new THREE.Mesh(btnGeo, goldMat);
    btn.position.set(0, 0.65 - i * 0.1, 0.245);
    bodyPivot.add(btn);
  }

  // Signature classic red-white checkered Krama wrapped snugly at waist + front knot!
  const waistKrama = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.275, 0.056, 10, 24)),
    kramaMat
  );
  waistKrama.rotation.x = Math.PI / 2;
  waistKrama.position.y = 0.34;
  bodyPivot.add(waistKrama);
  addKramaFrontKnot(t, bodyPivot, 0.34, 0.3, kramaMat, fringeMat);

  // Draped cross-shoulder Krama sash for unmistakable silhouette
  const shoulderKrama = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.265, 0.064, 10, 24)),
    kramaMat
  );
  shoulderKrama.position.set(0, 0.56, 0.025);
  shoulderKrama.rotation.set(0.32, 0, -0.58);
  bodyPivot.add(shoulderKrama);

  // Fringed animated trailing Krama ends
  const leftRibbonPivot = addFringedKramaTail(t, bodyPivot, -1, 0.64, -0.1, 0.5, kramaMat, fringeMat);
  const rightRibbonPivot = addFringedKramaTail(t, bodyPivot, 1, 0.64, -0.1, 0.5, kramaMat, fringeMat);

  // 3. Legs + dark leather sandals
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.145, 0.03, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.086, 0.18, 6, 10)), skinMat);
    leg.position.y = -0.18;
    pivot.add(leg);
    const sandal = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.11, 10, 8)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x3f2314, roughness: 0.72, metalness: 0.04 }))
    );
    sandal.scale.set(0.98, 0.56, 1.32);
    sandal.position.set(0, -0.34, 0.04);
    pivot.add(sandal);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Arms with rolled white shirt cuffs
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.265, 0.65, 0);
    const sleeve = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 10, 8)), shirtMat);
    sleeve.position.y = -0.02;
    pivot.add(sleeve);
    const arm = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.072, 0.23, 6, 10)), skinMat);
    arm.position.y = -0.17;
    pivot.add(arm);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.084, 10, 8)), skinMat);
    hand.position.y = -0.35;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Traditional Khmer bamboo flute (Khloy) with golden mouth ring
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.35, 0.07);
  const flute = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.026, 0.024, 0.54, 10)),
    bambooMat
  );
  flute.rotation.x = Math.PI / 2;
  flute.position.z = 0.24;
  hammerPivot.add(flute);

  const fluteRing = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.032, 0.012, 8, 12)),
    wandGlowMat
  );
  fluteRing.position.set(0, 0, 0.44);
  hammerPivot.add(fluteRing);
  const fluteTip = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.038, 10, 8)), crownGemMat);
  fluteTip.position.set(0, 0, 0.52);
  hammerPivot.add(fluteTip);
  rightArmPivot.add(hammerPivot);

  // 6. Handsome chibi head + swept dark hair + rolled red-white Krama headband!
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.415, 22, 18)), skinMat);
  head.scale.set(1.05, 0.96, 0.98);
  head.position.y = 0.35;
  headPivot.add(head);

  const hair = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.44, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    hairMat
  );
  hair.position.set(0, 0.46, -0.04);
  hair.rotation.x = -0.34;
  headPivot.add(hair);

  // Rolled festive Khmer Krama headband with cute side knot!
  const headBand = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.41, 0.056, 10, 24)),
    kramaMat
  );
  headBand.rotation.x = Math.PI / 2 - 0.12;
  headBand.position.set(0, 0.59, 0.0);
  headPivot.add(headBand);

  const sideKnot = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 10, 8)), kramaMat);
  sideKnot.position.set(0.38, 0.62, 0.12);
  headPivot.add(sideKnot);
  const earTieA = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.06, 0.16, 0.025)), kramaMat);
  earTieA.position.set(0.43, 0.72, 0.09);
  earTieA.rotation.z = -0.4;
  headPivot.add(earTieA);
  const earTieB = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.06, 0.14, 0.025)), kramaMat);
  earTieB.position.set(0.45, 0.6, 0.14);
  earTieB.rotation.z = -1.1;
  headPivot.add(earTieB);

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
    t.trackGeo(new THREE.TorusGeometry(0.074, 0.018, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.058, 12)),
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
 * Kind Khmer Grandmother / Elder Chibi (លោកយាយក្រមា) — gentle silver-bunned elder
 * in ivory traditional blouse, plum-burgundy woven silk Sampot skirt, classic
 * purple-and-white checkered Krama draped cross-body with fringed tails,
 * antique-gold round spectacles, golden blossom hair pin, and bamboo palm fan!
 */
export function buildChibiKhmerGrandmaDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xeac0a1, roughness: 0.72, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      roughness: 0.8,
      metalness: 0.0,
      transparent: true,
      opacity: 0.44,
    })
  );
  const silverHairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.74, metalness: 0.04 })
  );
  const blouseMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfdf8ee, roughness: 0.78, metalness: 0.02 })
  );
  const sampotTex = t.trackTex(
    createSampotSilkTexture("#4a1d4f", "#581c87", "#eab308", maxAnisotropy)
  );
  const sampotMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: sampotTex,
      roughness: 0.6,
      metalness: 0.16,
    })
  );
  const kramaTex = t.trackTex(
    createWovenKramaTexture("#7e22ce", "#faf5ff", "#db2777", maxAnisotropy, 4, 1)
  );
  const kramaMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: kramaTex,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const fringeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfaf5ff, roughness: 0.9, metalness: 0.0 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.86 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xd97706,
      emissiveIntensity: 0.42,
      roughness: 0.22,
      metalness: 0.42,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8b4fe,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.32,
      roughness: 0.56,
      metalness: 0.1,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9c3a44, roughness: 0.58, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#4b2e19", "#92400e", "#fdf4ff", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Long traditional plum silk Sampot skirt with golden hem
  const skirtPts = [
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.39, 0.15),
    new THREE.Vector2(0.32, 0.31),
    new THREE.Vector2(0.25, 0.42),
    new THREE.Vector2(0.0, 0.42),
  ];
  const skirt = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 22)), sampotMat);
  skirt.position.y = -0.04;
  bodyPivot.add(skirt);

  const hem = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.41, 0.026, 8, 24)), goldMat);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = -0.02;
  bodyPivot.add(hem);

  // 2. Soft cream blouse + golden belt + purple-white checkered Krama draped cross-body
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.225, 0.265, 0.38, 18)),
    blouseMat
  );
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  const belt = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.265, 0.036, 8, 22)), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.35;
  bodyPivot.add(belt);

  const kramaWrap = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.245, 0.052, 10, 22)),
    kramaMat
  );
  kramaWrap.position.set(0, 0.55, 0.02);
  kramaWrap.rotation.set(0.34, 0, 0.56);
  bodyPivot.add(kramaWrap);

  const neckDrape = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.215, 0.042, 8, 22)),
    kramaMat
  );
  neckDrape.rotation.x = Math.PI / 2;
  neckDrape.position.y = 0.72;
  bodyPivot.add(neckDrape);

  const leftRibbonPivot = addFringedKramaTail(t, bodyPivot, -1, 0.62, -0.1, 0.48, kramaMat, fringeMat);
  const rightRibbonPivot = addFringedKramaTail(t, bodyPivot, 1, 0.62, -0.1, 0.48, kramaMat, fringeMat);

  // 3. Legs + soft slippers
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.02, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.08, 0.17, 6, 10)), skinMat);
    leg.position.y = -0.17;
    pivot.add(leg);
    const shoe = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.105, 10, 8)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.7, metalness: 0.08 }))
    );
    shoe.scale.set(0.96, 0.58, 1.3);
    shoe.position.set(0, -0.34, 0.04);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Arms with warm blouse sleeves
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.255, 0.64, 0);
    const arm = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.072, 0.22, 6, 10)), blouseMat);
    arm.position.y = -0.15;
    pivot.add(arm);
    const bangle = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.07, 0.016, 8, 12)), goldMat);
    bangle.rotation.x = Math.PI / 2;
    bangle.position.y = -0.27;
    pivot.add(bangle);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.08, 10, 8)), skinMat);
    hand.position.y = -0.34;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Traditional woven Khmer palm fan in right hand
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.34, 0.06);
  const handle = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.022, 0.02, 0.36, 8)),
    goldMat
  );
  handle.rotation.x = Math.PI / 2;
  handle.position.z = 0.16;
  hammerPivot.add(handle);

  const fanBlade = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.2, 16, 0, Math.PI * 1.15)),
    wandGlowMat
  );
  fanBlade.position.set(0, 0.04, 0.34);
  fanBlade.rotation.z = -0.1;
  hammerPivot.add(fanBlade);
  rightArmPivot.add(hammerPivot);

  // 6. Kind grandmother head + silver hair bun + golden jasmine pin + round gold spectacles
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.415, 22, 18)), skinMat);
  head.scale.set(1.06, 0.96, 0.98);
  head.position.y = 0.35;
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.438, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    silverHairMat
  );
  hairCap.position.set(0, 0.47, -0.06);
  hairCap.rotation.x = -0.4;
  headPivot.add(hairCap);

  const hairBun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.23, 14, 12)), silverHairMat);
  hairBun.position.set(0, 0.4, -0.4);
  headPivot.add(hairBun);

  // Golden Romduol pin beside the silver bun
  const pinGem = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.056, 10, 8)), crownGemMat);
  pinGem.position.set(-0.27, 0.62, 0.14);
  headPivot.add(pinGem);

  // Antique gold round spectacles
  const frameGeo = t.trackGeo(new THREE.TorusGeometry(0.114, 0.021, 8, 18));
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

  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.072, 14));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.24, 0.235, 0.355);
  cheekL.rotation.y = -0.5;
  headPivot.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.24, 0.235, 0.355);
  cheekR.rotation.y = 0.5;
  headPivot.add(cheekR);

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
  mouthPivot.position.set(0, 0.215, 0.4);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.064, 0.016, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.052, 12)),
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
 * Cheerful Khmer Village Boy Chibi (កុមារាក្រមា) — joyful little Khmer boy wearing
 * warm cream-saffron cotton shirt, dark indigo village shorts, vibrant red-gold
 * checkered Krama scarf around the neck AND waist belt with front knot,
 * short spiky dark hair tied with a blue-white Krama headband, and a bright
 * spinning golden-star village pinwheel toy!
 */
export function buildChibiKhmerKramaBoyDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1bfa0, roughness: 0.66, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: 0.65,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16121a, roughness: 0.36, metalness: 0.12 })
  );
  const shirtMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78, metalness: 0.0 })
  );
  const shortsMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8, metalness: 0.05 })
  );
  const neckKramaTex = t.trackTex(
    createWovenKramaTexture("#dc2626", "#fef9c3", "#d97706", maxAnisotropy, 4, 1)
  );
  const neckKramaMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: neckKramaTex,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const headKramaTex = t.trackTex(
    createWovenKramaTexture("#2563eb", "#f8fafc", "#0ea5e9", maxAnisotropy, 4, 1)
  );
  const headKramaMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: headKramaTex,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const fringeMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.9, metalness: 0.0 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.48,
      roughness: 0.24,
      metalness: 0.2,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.3,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb92b45, roughness: 0.55, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createEyeTexture("#2d1b12", "#d97706", "#ffffff", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Dark indigo Khmer village shorts
  const shorts = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.25, 0.35, 0.33, 18)),
    shortsMat
  );
  shorts.position.y = 0.17;
  bodyPivot.add(shorts);

  // 2. Warm cream cotton shirt + red-gold checkered Krama neck scarf & waist belt!
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.22, 0.255, 0.37, 18)),
    shirtMat
  );
  torso.position.y = 0.52;
  bodyPivot.add(torso);

  const neckKrama = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.235, 0.068, 10, 22)),
    neckKramaMat
  );
  neckKrama.rotation.x = Math.PI / 2;
  neckKrama.position.y = 0.7;
  bodyPivot.add(neckKrama);

  const waistKrama = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.268, 0.054, 8, 22)),
    neckKramaMat
  );
  waistKrama.rotation.x = Math.PI / 2;
  waistKrama.position.y = 0.33;
  bodyPivot.add(waistKrama);
  addKramaFrontKnot(t, bodyPivot, 0.33, 0.28, neckKramaMat, fringeMat);

  const leftRibbonPivot = addFringedKramaTail(
    t,
    bodyPivot,
    -1,
    0.66,
    -0.08,
    0.38,
    neckKramaMat,
    fringeMat
  );
  const rightRibbonPivot = addFringedKramaTail(
    t,
    bodyPivot,
    1,
    0.66,
    -0.08,
    0.38,
    neckKramaMat,
    fringeMat
  );

  // 3. Cute lively boy legs + sandals
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.04, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.082, 0.16, 6, 10)), skinMat);
    leg.position.y = -0.16;
    pivot.add(leg);
    const sandal = new THREE.Mesh(
      t.trackGeo(new THREE.SphereGeometry(0.105, 10, 8)),
      t.trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.76, metalness: 0.02 }))
    );
    sandal.scale.set(0.96, 0.56, 1.32);
    sandal.position.set(0, -0.32, 0.04);
    pivot.add(sandal);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.245, 0.63, 0);
    const sleeve = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.095, 10, 8)), shirtMat);
    sleeve.position.y = -0.02;
    pivot.add(sleeve);
    const arm = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.068, 0.2, 6, 10)), skinMat);
    arm.position.y = -0.15;
    pivot.add(arm);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.08, 10, 8)), skinMat);
    hand.position.y = -0.31;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Cheerful village star-pinwheel wand in right hand
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.31, 0.06);
  const stick = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.02, 0.018, 0.42, 8)),
    shirtMat
  );
  stick.rotation.x = Math.PI / 2;
  stick.position.z = 0.19;
  hammerPivot.add(stick);

  const hub = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.056, 10, 8)), crownGemMat);
  hub.position.set(0, 0, 0.42);
  hammerPivot.add(hub);

  const vaneGeo = t.trackGeo(new THREE.ConeGeometry(0.06, 0.16, 4));
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2;
    const vane = new THREE.Mesh(vaneGeo, i % 2 === 0 ? wandGlowMat : crownGemMat);
    vane.position.set(Math.cos(angle) * 0.095, Math.sin(angle) * 0.095, 0.42);
    vane.rotation.z = angle - Math.PI / 2;
    hammerPivot.add(vane);
  }
  rightArmPivot.add(hammerPivot);

  // 6. Extra-big joyful boy head + spiky hair + blue-white checkered Krama headband!
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.74;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.438, 22, 18)), skinMat);
  head.scale.set(1.07, 0.96, 0.99);
  head.position.y = 0.37;
  headPivot.add(head);

  const hair = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.456, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    hairMat
  );
  hair.position.set(0, 0.47, -0.05);
  hair.rotation.x = -0.36;
  headPivot.add(hair);

  // Playful little hair tufts sticking up above the boy's Krama headband
  const tuftGeo = t.trackGeo(new THREE.ConeGeometry(0.088, 0.22, 6));
  const tufts: Array<[number, number, number, number]> = [
    [-0.14, 0.85, 0.08, 0.28],
    [0.0, 0.89, 0.06, -0.08],
    [0.16, 0.84, 0.05, -0.35],
  ];
  for (const [tx, ty, tz, rz] of tufts) {
    const tuft = new THREE.Mesh(tuftGeo, hairMat);
    tuft.position.set(tx, ty, tz);
    tuft.rotation.z = rz;
    headPivot.add(tuft);
  }

  // Blue-white checkered Krama headband tied around forehead
  const headKrama = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.43, 0.052, 10, 24)),
    headKramaMat
  );
  headKrama.rotation.x = Math.PI / 2 - 0.14;
  headKrama.position.set(0, 0.62, 0.0);
  headPivot.add(headKrama);

  const knotL = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.06, 10, 8)), headKramaMat);
  knotL.position.set(-0.4, 0.65, 0.1);
  headPivot.add(knotL);

  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.086, 14));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.26, 0.25, 0.375);
  cheekL.rotation.y = -0.5;
  headPivot.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.26, 0.25, 0.375);
  cheekR.rotation.y = 0.5;
  headPivot.add(cheekR);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.23, 0.245));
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
    t.trackGeo(new THREE.TorusGeometry(0.078, 0.02, 8, 16, Math.PI)),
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
