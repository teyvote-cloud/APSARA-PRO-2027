import * as THREE from "three";
import type { DollEmotion, DollPose } from "../utils/roamingDollState";

export interface ChibiApsaraDollRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headPivot: THREE.Group;
  leftEyePivot: THREE.Group;
  rightEyePivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  hammerPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftRibbonPivot: THREE.Group;
  rightRibbonPivot: THREE.Group;
  mouthPivot?: THREE.Group;
  mouthOpenMesh?: THREE.Mesh;
  trunkPivot?: THREE.Group;
  crownGemMat: THREE.MeshStandardMaterial;
  wandGlowMat: THREE.MeshStandardMaterial;
  shadowMesh: THREE.Mesh;
  isSpriteTurnaround?: boolean;
  updateTurnaround?: (
    facingYawRad: number,
    timeSec: number,
    pose: DollPose,
    emotion: DollEmotion,
    cameraWorldPos?: THREE.Vector3
  ) => void;
  dispose: () => void;
}

function createEyeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    // Outer lash outline
    ctx.fillStyle = "#141016";
    ctx.beginPath();
    ctx.ellipse(128, 128, 86, 98, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich warm amber-espresso iris gradient
    const iris = ctx.createRadialGradient(128, 118, 18, 128, 134, 76);
    iris.addColorStop(0, "#1c120d");
    iris.addColorStop(0.55, "#4b2814");
    iris.addColorStop(0.85, "#b56c24");
    iris.addColorStop(1, "#3a1e10");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, 72, 82, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = "#0e0a0c";
    ctx.beginPath();
    ctx.ellipse(128, 124, 42, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big sparkling highlight
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(100, 92, 22, 26, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Secondary lower star highlight
    ctx.fillStyle = "#ffe8b3";
    ctx.beginPath();
    ctx.arc(154, 158, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.55)");
    grad.addColorStop(0.55, "rgba(0, 0, 0, 0.24)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a composite, articulated 3D Chibi Apsara doll (~20+ distinct procedural parts)
 * with Khmer royal gold crown, pleated silk sampot skirt, flowing curved ribbons,
 * sparkling eyes, blushing cheeks, and a playful golden lotus mallet for tapping app buttons.
 * Pivoted at bottom-center (y = 0 at slippers).
 */
export function buildChibiApsaraDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // PBR Material Library with rich sculptural 3D contrast
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4c2a1,
      roughness: 0.68,
      metalness: 0.0,
    })
  );
  const cheekMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf06d87,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: 0.68,
    })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16111e,
      roughness: 0.36,
      metalness: 0.16,
    })
  );
  const goldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.28,
      metalness: 0.88,
    })
  );
  const silkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.76,
      metalness: 0.08,
    })
  );
  const skirtMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb91c3c,
      roughness: 0.72,
      metalness: 0.12,
    })
  );
  const ribbonMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.45,
      metalness: 0.28,
      emissive: 0x451a03,
      emissiveIntensity: 0.28,
      side: THREE.DoubleSide,
    })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x881337,
      roughness: 0.45,
      metalness: 0.18,
    })
  );
  const crownGemMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      roughness: 0.16,
      metalness: 0.25,
    })
  );
  const wandGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.45,
    })
  );
  const mouthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb83350,
      roughness: 0.58,
      metalness: 0.0,
    })
  );

  const eyeTex = createEyeTexture(maxAnisotropy);
  textures.push(eyeTex);
  const eyeMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: eyeTex,
      transparent: true,
    })
  );

  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );

  const root = new THREE.Group();
  // Keep contact shadow slightly flattened in screen plane so it stays clearly visible in orthographic front view
  const shadowMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.18, 0.3)),
    shadowMat
  );
  shadowMesh.position.set(0, -0.02, -0.6);
  root.add(shadowMesh);

  // Body pivot centered slightly above feet so squash/stretch feels lively
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.42;
  root.add(bodyPivot);

  // 1. Pleated Khmer silk sampot skirt (LatheGeometry)
  const skirtPoints = [
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.42, 0.12),
    new THREE.Vector2(0.32, 0.28),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.0, 0.42),
  ];
  const skirt = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(skirtPoints, 24)), skirtMat);
  skirt.position.y = -0.04;
  skirt.castShadow = true;
  bodyPivot.add(skirt);

  // Gold skirt hem ring + royal waist belt
  const skirtTrim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.445, 0.032, 10, 28)),
    goldMat
  );
  skirtTrim.rotation.x = Math.PI / 2;
  skirtTrim.position.y = -0.01;
  bodyPivot.add(skirtTrim);

  const belt = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.255, 0.042, 12, 24)),
    goldMat
  );
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.35;
  bodyPivot.add(belt);

  const beltBuckle = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.068, 0)),
    crownGemMat
  );
  beltBuckle.position.set(0, 0.35, 0.27);
  bodyPivot.add(beltBuckle);

  // 2. Royal silk bodice / torso
  const torso = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.21, 0.25, 0.36, 18)),
    silkMat
  );
  torso.position.y = 0.54;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Ornate Khmer collar (Srang Kor)
  const collar = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.215, 0.044, 12, 24)),
    goldMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.72;
  bodyPivot.add(collar);

  const chestGem = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.052, 0)),
    wandGlowMat
  );
  chestGem.position.set(0, 0.69, 0.22);
  bodyPivot.add(chestGem);

  // 3. Flowing silk sashes / ribbons (TubeGeometry)
  const buildRibbon = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.22, 0.64, -0.08);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.26, -0.1, -0.14),
      new THREE.Vector3(side * 0.42, -0.42, -0.08),
      new THREE.Vector3(side * 0.3, -0.78, 0.04),
    ]);
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, 16, 0.036, 8, false)),
      ribbonMat
    );
    pivot.add(mesh);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftRibbonPivot = buildRibbon(-1);
  const rightRibbonPivot = buildRibbon(1);

  // 4. Articulated Legs + slippers + golden anklets
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.02, 0);

    const leg = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.085, 0.18, 6, 12)),
      skinMat
    );
    leg.position.y = -0.18;
    pivot.add(leg);

    const anklet = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.09, 0.02, 8, 16)),
      goldMat
    );
    anklet.rotation.x = Math.PI / 2;
    anklet.position.y = -0.28;
    pivot.add(anklet);

    const shoe = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.11, 12, 10)),
      shoeMat
    );
    shoe.scale.set(0.95, 0.62, 1.35);
    shoe.position.set(0, -0.34, 0.04);
    pivot.add(shoe);

    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 5. Articulated Arms + golden bracelets
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.25, 0.66, 0);

    const shoulderCap = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.105, 0.12, 12)),
      goldMat
    );
    shoulderCap.rotation.z = side * -0.9;
    shoulderCap.position.set(side * 0.04, 0.03, 0);
    pivot.add(shoulderCap);

    const arm = new THREE.Mesh(
      trackGeo(new THREE.CapsuleGeometry(0.068, 0.25, 6, 12)),
      skinMat
    );
    arm.position.y = -0.17;
    pivot.add(arm);

    const bangle = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.072, 0.018, 8, 14)),
      goldMat
    );
    bangle.rotation.x = Math.PI / 2;
    bangle.position.y = -0.28;
    pivot.add(bangle);

    const hand = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.082, 12, 10)),
      skinMat
    );
    hand.position.y = -0.35;
    pivot.add(hand);

    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 6. Playful Golden Lotus Toy Mallet held in right hand (swings to boop buttons!)
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.36, 0.06);
  const handle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.025, 0.022, 0.42, 10)),
    goldMat
  );
  handle.rotation.x = Math.PI / 2;
  handle.position.z = 0.18;
  hammerPivot.add(handle);

  const malletHead = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.135, 0.135, 0.24, 16)),
    wandGlowMat
  );
  malletHead.rotation.z = Math.PI / 2;
  malletHead.position.set(0, 0.02, 0.36);
  hammerPivot.add(malletHead);

  const malletRimL = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.13, 0.022, 8, 18)),
    skirtMat
  );
  malletRimL.rotation.y = Math.PI / 2;
  malletRimL.position.set(-0.11, 0.02, 0.36);
  hammerPivot.add(malletRimL);

  const malletRimR = malletRimL.clone();
  malletRimR.position.x = 0.11;
  hammerPivot.add(malletRimR);
  rightArmPivot.add(hammerPivot);

  // 7. Big Cute Chibi Head + Hair + Ornate Khmer Apsara Gold Crown (Mekut)
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.42, 26, 22)),
    skinMat
  );
  head.scale.set(1.06, 0.96, 0.98);
  head.position.y = 0.36;
  head.castShadow = true;
  headPivot.add(head);

  // Cute ears + tiny gold earrings
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.085, 10, 10)),
      skinMat
    );
    ear.position.set(side * 0.43, 0.34, -0.02);
    headPivot.add(ear);

    const earring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.042, 0.012, 8, 14)),
      goldMat
    );
    earring.position.set(side * 0.46, 0.25, -0.02);
    headPivot.add(earring);
  }

  // Glossy hair dome + side bangs + bun
  const hairCap = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.44, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.position.set(0, 0.44, -0.05);
  hairCap.rotation.x = -0.34;
  headPivot.add(hairCap);

  const backHair = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.39, 18, 14)),
    hairMat
  );
  backHair.scale.set(1.0, 1.15, 0.78);
  backHair.position.set(0, 0.26, -0.22);
  headPivot.add(backHair);

  // Rosy blush cheeks
  const cheekGeo = trackGeo(new THREE.CircleGeometry(0.085, 16));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.24, 0.24, 0.355);
  cheekL.rotation.y = -0.52;
  headPivot.add(cheekL);

  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.24, 0.24, 0.355);
  cheekR.rotation.y = 0.52;
  headPivot.add(cheekR);

  // Sparkling animated eyes
  const eyeGeo = trackGeo(new THREE.PlaneGeometry(0.22, 0.24));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.155, 0.36, 0.388);
  leftEyePivot.rotation.y = -0.24;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.155, 0.36, 0.388);
  rightEyePivot.rotation.y = 0.24;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  // Cheerful smiling mouth arc with inner speaking oval for live lip-sync
  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.225, 0.398);
  const mouth = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.068, 0.017, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x6b1628 }));
  const mouthOpenMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.056, 12)),
    mouthOpenMat
  );
  mouthOpenMesh.position.set(0, -0.012, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  // Iconic tiered Khmer Apsara Gold Crown (Mekut)
  const crownBand = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.36, 0.048, 12, 26)),
    goldMat
  );
  crownBand.rotation.x = Math.PI / 2;
  crownBand.position.set(0, 0.68, -0.02);
  headPivot.add(crownBand);

  const crownPoints = [
    new THREE.Vector2(0.33, 0.0),
    new THREE.Vector2(0.29, 0.11),
    new THREE.Vector2(0.21, 0.22),
    new THREE.Vector2(0.18, 0.26),
    new THREE.Vector2(0.11, 0.42),
    new THREE.Vector2(0.05, 0.56),
    new THREE.Vector2(0.0, 0.72),
  ];
  const crownSpire = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(crownPoints, 18)),
    goldMat
  );
  crownSpire.position.set(0, 0.68, -0.02);
  headPivot.add(crownSpire);

  // Side flame-like Apsara crown winglets
  for (const side of [-1, 1] as const) {
    const wing = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.08, 0.28, 6)),
      goldMat
    );
    wing.position.set(side * 0.35, 0.84, -0.01);
    wing.rotation.z = side * -0.42;
    headPivot.add(wing);
  }

  // Front lotus gem on crown
  const crownGem = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.075, 0)),
    crownGemMat
  );
  crownGem.position.set(0, 0.79, 0.32);
  headPivot.add(crownGem);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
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
    dispose,
  };
}
