import * as THREE from "three";
import type {
  Story3DWildlifeCharacterId,
  WildlifePose,
} from "../utils/story3dWildlife";

export interface WildlifeLegJoint {
  hip: THREE.Group;
  knee: THREE.Group;
}

export interface PixarWildlifeRig {
  characterId: Story3DWildlifeCharacterId;
  root: THREE.Group;
  /** Child group shifted gently forward/back in local space during walk_drink */
  motionGroup: THREE.Group;
  /** Center body pivot handling pitch/roll/bounce */
  bodyPivot: THREE.Group;
  /** Ribcage mesh group scaled gently for breathing */
  breathGroup: THREE.Group;
  neckPivot: THREE.Group;
  headPivot: THREE.Group;
  leftEarPivot: THREE.Group;
  rightEarPivot: THREE.Group;
  leftEyePivot: THREE.Group;
  rightEyePivot: THREE.Group;
  tailPivot: THREE.Group;
  legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint];
  /** Only populated on Elephant: 4 nested trunk segments from base to tip */
  trunkPivots?: [THREE.Group, THREE.Group, THREE.Group, THREE.Group];
  /** Exact anchor point on muzzle (Deer) or trunk tip (Elephant) for water ripples */
  drinkTipAnchor: THREE.Object3D;
  shadowMesh: THREE.Mesh;
  applyPose: (pose: WildlifePose) => void;
  getDrinkContactWorld: (out: THREE.Vector3) => THREE.Vector3;
  dispose: () => void;
}

interface Tracker {
  geo: <T extends THREE.BufferGeometry>(g: T) => T;
  mat: <T extends THREE.Material>(m: T) => T;
  tex: <T extends THREE.Texture>(t: T) => T;
  dispose: () => void;
}

function createTracker(): Tracker {
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  return {
    geo: <T extends THREE.BufferGeometry>(g: T) => {
      geos.push(g);
      return g;
    },
    mat: <T extends THREE.Material>(m: T) => {
      mats.push(m);
      return m;
    },
    tex: <T extends THREE.Texture>(t: T) => {
      texs.push(t);
      return t;
    },
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
    },
  };
}

function createSoftGroundShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
    grad.addColorStop(0, "rgba(15, 22, 18, 0.52)");
    grad.addColorStop(0.58, "rgba(15, 22, 18, 0.2)");
    grad.addColorStop(1, "rgba(15, 22, 18, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPixarAnimalEyeTexture(
  irisWarmHex: string,
  irisDarkHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Rich dark sclera rim for warm Pixar look
    ctx.fillStyle = "#1a1412";
    ctx.fillRect(0, 0, 256, 256);

    const grad = ctx.createRadialGradient(128, 128, 28, 128, 128, 118);
    grad.addColorStop(0, "#120c08");
    grad.addColorStop(0.45, irisDarkHex);
    grad.addColorStop(0.78, irisWarmHex);
    grad.addColorStop(1, "#1c120d");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 116, 0, Math.PI * 2);
    ctx.fill();

    // Soft pupil
    ctx.fillStyle = "#0a0706";
    ctx.beginPath();
    ctx.ellipse(128, 126, 56, 62, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dual Pixar bright morning sky catchlights
    ctx.fillStyle = "#fff8eb";
    ctx.beginPath();
    ctx.ellipse(98, 92, 24, 28, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(154, 152, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createDeerCoatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Warm golden-honey fawn gradient (richer top, soft cream bottom)
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, "#9e6234");
    bg.addColorStop(0.42, "#c6874e");
    bg.addColorStop(0.78, "#dfa970");
    bg.addColorStop(1, "#f4e6d0");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle soft fur bristle grain
    ctx.fillStyle = "rgba(255, 240, 215, 0.12)";
    for (let i = 0; i < 650; i += 1) {
      const x = (i * 73) % 512;
      const y = (i * 41) % 256;
      ctx.fillRect(x, y, 5, 1.5);
    }

    // Charming stylized Pixar fawn dorsal spots
    const spots: Array<[number, number, number]> = [
      [110, 68, 9],
      [152, 54, 7],
      [196, 78, 10],
      [242, 60, 8],
      [288, 72, 11],
      [338, 56, 8],
      [382, 76, 9],
      [140, 104, 7],
      [218, 110, 8],
      [268, 102, 7],
      [320, 108, 9],
      [365, 102, 6],
    ];
    for (const [sx, sy, sr] of spots) {
      const spot = ctx.createRadialGradient(sx, sy, 1, sx, sy, sr * 1.45);
      spot.addColorStop(0, "rgba(255, 248, 232, 0.92)");
      spot.addColorStop(0.65, "rgba(252, 237, 210, 0.45)");
      spot.addColorStop(1, "rgba(252, 237, 210, 0)");
      ctx.fillStyle = spot;
      ctx.beginPath();
      ctx.ellipse(sx, sy, sr * 1.5, sr * 1.15, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createElephantSkinTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Warm storybook slate-taupe gradient (never harsh flat gray)
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#7c848c");
    grad.addColorStop(0.55, "#8f969e");
    grad.addColorStop(1, "#a9a6a0");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle soft wrinkle creases & warm stippling
    ctx.strokeStyle = "rgba(62, 66, 72, 0.2)";
    ctx.lineWidth = 2;
    for (let y = 24; y < 240; y += 22) {
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 32) {
        const wy = y + Math.sin(x * 0.04 + y * 0.1) * 3.5;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255, 244, 232, 0.08)";
    for (let i = 0; i < 420; i += 1) {
      const x = (i * 97) % 512;
      const y = (i * 53) % 256;
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Builds an articulated Pixar/3D style spotted young Deer Stag (`wildlife_deer`).
 * Hooves rest precisely on y = 0 at neutral standing pose; head faces local +Z.
 */
export function buildPixarDeerRig(maxAnisotropy = 4): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const coatTex = t.tex(createDeerCoatTexture(maxAnisotropy));
  const coatMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: coatTex,
      color: 0xffffff,
      roughness: 0.84,
      metalness: 0.02,
    })
  );
  const furMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xc5854b,
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const creamMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xf6ebd8,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const earInnerMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xe6b2a6,
      roughness: 0.86,
      metalness: 0.0,
    })
  );
  const antlerMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x6b4f39,
      roughness: 0.62,
      metalness: 0.04,
    })
  );
  const noseMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0x261d1a,
      roughness: 0.2,
      metalness: 0.06,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
    })
  );
  const hoofMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x2f2520,
      roughness: 0.36,
      metalness: 0.08,
    })
  );
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#9c5a25", "#3f200e", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    })
  );

  // Soft contact shadow grounded flush at y = 0.015
  const shadowTex = t.tex(createSoftGroundShadowTexture());
  const shadowMesh = new THREE.Mesh(
    t.geo(new THREE.PlaneGeometry(1.18, 1.52)),
    t.mat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.68,
      })
    )
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.018, 0.02);
  motionGroup.add(shadowMesh);

  // Body pivot centered at hip/shoulder height (0.74)
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.74, 0);
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  // Smooth rounded barrel torso
  const torso = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.32, 24, 20)), coatMat);
  torso.scale.set(0.86, 0.88, 1.58);
  torso.castShadow = true;
  torso.receiveShadow = true;
  breathGroup.add(torso);

  // Plush cream chest bib & belly
  const chest = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.24, 18, 16)), creamMat);
  chest.scale.set(0.82, 0.94, 0.95);
  chest.position.set(0, -0.02, 0.34);
  breathGroup.add(chest);

  const belly = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.24, 16, 14)), creamMat);
  belly.scale.set(0.76, 0.56, 1.38);
  belly.position.set(0, -0.15, -0.02);
  breathGroup.add(belly);

  // Rounded haunches/rump for organic silhouette
  const rump = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.26, 18, 16)), coatMat);
  rump.scale.set(0.9, 0.9, 1.0);
  rump.position.set(0, 0.04, -0.34);
  rump.castShadow = true;
  breathGroup.add(rump);

  // Cute white-underside deer tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.14, -0.54);
  const tailOuter = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.085, 0.25, 10)), furMat);
  tailOuter.rotation.x = -2.35;
  tailOuter.position.set(0, -0.06, -0.08);
  tailPivot.add(tailOuter);
  const tailWhite = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.068, 0.21, 10)), creamMat);
  tailWhite.rotation.x = -2.35;
  tailWhite.position.set(0, -0.09, -0.055);
  tailPivot.add(tailWhite);
  bodyPivot.add(tailPivot);

  // Articulated graceful neck pivot (sits at front shoulders)
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.14, 0.38);
  bodyPivot.add(neckPivot);

  const neckLower = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(0.115, 0.165, 0.48, 16)),
    furMat
  );
  neckLower.position.set(0, 0.2, 0.1);
  neckLower.rotation.x = 0.36;
  neckLower.castShadow = true;
  neckPivot.add(neckLower);

  const neckFrontFluff = new THREE.Mesh(
    t.geo(new THREE.CapsuleGeometry(0.078, 0.28, 6, 10)),
    creamMat
  );
  neckFrontFluff.position.set(0, 0.18, 0.19);
  neckFrontFluff.rotation.x = 0.34;
  neckPivot.add(neckFrontFluff);

  // Expressive rounded Pixar Deer head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.42, 0.2);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.195, 22, 18)), furMat);
  cranium.scale.set(0.92, 0.9, 1.08);
  cranium.position.set(0, 0.04, 0.05);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Soft cream cheek tufts & tapered muzzle
  const muzzle = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.088, 0.15, 8, 14)), creamMat);
  muzzle.rotation.x = Math.PI / 2 + 0.18;
  muzzle.scale.set(0.96, 1.0, 0.85);
  muzzle.position.set(0, -0.04, 0.22);
  headPivot.add(muzzle);

  const muzzleBridge = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.095, 14, 12)), furMat);
  muzzleBridge.scale.set(0.82, 0.72, 1.35);
  muzzleBridge.position.set(0, 0.015, 0.21);
  headPivot.add(muzzleBridge);

  // Glossy dark wet button nose
  const nose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.048, 14, 12)), noseMat);
  nose.scale.set(1.18, 0.82, 0.85);
  nose.position.set(0, -0.032, 0.335);
  headPivot.add(nose);

  // Water-contact anchor right under muzzle lip
  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.085, 0.34);
  headPivot.add(drinkTipAnchor);

  // Big warm glossy Pixar eyes
  const eyeGeo = t.geo(new THREE.SphereGeometry(0.052, 16, 14));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.125, 0.078, 0.145);
  leftEyePivot.rotation.y = -0.35;
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.rotation.y = -Math.PI / 2;
  leftEyePivot.add(eyeL);
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.125, 0.078, 0.145);
  rightEyePivot.rotation.y = 0.35;
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.rotation.y = -Math.PI / 2;
  rightEyePivot.add(eyeR);
  headPivot.add(rightEyePivot);

  // Tall cute leaf-shaped deer ears
  const buildEar = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.16, -0.02);
    pivot.rotation.set(-0.22, side * 0.42, side * -0.52);

    const outer = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.095, 14, 12)), furMat);
    outer.scale.set(0.56, 1.55, 0.28);
    outer.position.set(0, 0.12, 0);
    pivot.add(outer);

    const inner = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.072, 12, 10)), earInnerMat);
    inner.scale.set(0.45, 1.32, 0.18);
    inner.position.set(0, 0.11, 0.022);
    pivot.add(inner);

    headPivot.add(pivot);
    return pivot;
  };
  const leftEarPivot = buildEar(-1);
  const rightEarPivot = buildEar(1);

  // Gentle curved branching antlers (young storybook stag)
  for (const side of [-1, 1] as const) {
    const mainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.075, 0.18, 0.01),
      new THREE.Vector3(side * 0.16, 0.34, -0.03),
      new THREE.Vector3(side * 0.23, 0.49, 0.02),
      new THREE.Vector3(side * 0.19, 0.59, 0.09),
    ]);
    headPivot.add(
      new THREE.Mesh(t.geo(new THREE.TubeGeometry(mainCurve, 14, 0.019, 8, false)), antlerMat)
    );
    const tine1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.15, 0.33, -0.02),
      new THREE.Vector3(side * 0.19, 0.38, 0.12),
    ]);
    headPivot.add(
      new THREE.Mesh(t.geo(new THREE.TubeGeometry(tine1, 8, 0.013, 7, false)), antlerMat)
    );
    const tine2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.22, 0.46, 0.01),
      new THREE.Vector3(side * 0.29, 0.54, -0.05),
    ]);
    headPivot.add(
      new THREE.Mesh(t.geo(new THREE.TubeGeometry(tine2, 8, 0.012, 7, false)), antlerMat)
    );
  }

  // 4 articulated slender deer legs (hip y=0.62 -> upper 0.31 -> knee -> lower 0.27 -> hoof 0.04 => flush on y=0!)
  const buildDeerLeg = (x: number, z: number): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(x, -0.12, z);

    const upper = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(0.068, 0.048, 0.32, 12)),
      furMat
    );
    upper.position.y = -0.15;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.31, 0);
    hip.add(knee);

    const jointBall = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.046, 10, 10)), furMat);
    knee.add(jointBall);

    const lower = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(0.042, 0.032, 0.27, 10)),
      furMat
    );
    lower.position.y = -0.135;
    lower.castShadow = true;
    knee.add(lower);

    const hoof = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.036, 0.046, 0.065, 10)), hoofMat);
    hoof.position.set(0, -0.285, 0.012);
    knee.add(hoof);

    bodyPivot.add(hip);
    return { hip, knee };
  };

  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    buildDeerLeg(-0.145, 0.29),
    buildDeerLeg(0.145, 0.29),
    buildDeerLeg(-0.15, -0.31),
    buildDeerLeg(0.15, -0.31),
  ];

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, 0, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.position.y = 0.74 + pose.bodyY;
    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, 1);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    leftEarPivot.rotation.z = -0.52 + pose.earFlapL;
    rightEarPivot.rotation.z = 0.52 + pose.earFlapR;
    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;
    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);

    for (let i = 0; i < 4; i += 1) {
      legs[i].hip.rotation.x = pose.legs[i].hipPitchX;
      legs[i].knee.rotation.x = pose.legs[i].kneePitchX;
    }
  };

  const getDrinkContactWorld = (out: THREE.Vector3): THREE.Vector3 => {
    root.updateMatrixWorld(true);
    return drinkTipAnchor.getWorldPosition(out);
  };

  return {
    characterId: "wildlife_deer",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld,
    dispose: t.dispose,
  };
}

/**
 * Builds an articulated Pixar/3D style gentle Asian Elephant (`wildlife_elephant`)
 * with big floppy pink-lined ears, curved ivory tusks, and a 4-segment flexible trunk
 * that uncurls to touch water smoothly. Feet sit flush on y = 0; head faces local +Z.
 */
export function buildPixarElephantRig(maxAnisotropy = 4): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const skinTex = t.tex(createElephantSkinTexture(maxAnisotropy));
  const skinMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: skinTex,
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.03,
    })
  );
  const earInnerMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xd9a0a8,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const ivoryMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf7f1e0,
      roughness: 0.28,
      metalness: 0.04,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
    })
  );
  const nailMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xe6dfd1,
      roughness: 0.45,
      metalness: 0.02,
    })
  );
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#7a4c28", "#2d1a0d", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );

  // Grounded soft shadow
  const shadowTex = t.tex(createSoftGroundShadowTexture());
  const shadowMesh = new THREE.Mesh(
    t.geo(new THREE.PlaneGeometry(1.75, 2.0)),
    t.mat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      })
    )
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.018, 0.04);
  motionGroup.add(shadowMesh);

  // Body pivot centered at 0.86 height
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.86, 0);
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  // Plump rounded lovable Pixar elephant barrel body
  const torso = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.56, 28, 22)), skinMat);
  torso.scale.set(0.95, 0.86, 1.24);
  torso.castShadow = true;
  torso.receiveShadow = true;
  breathGroup.add(torso);

  const shoulderHump = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.42, 20, 18)), skinMat);
  shoulderHump.scale.set(1.0, 0.82, 0.92);
  shoulderHump.position.set(0, 0.14, 0.3);
  shoulderHump.castShadow = true;
  breathGroup.add(shoulderHump);

  // Swishing tufted tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.06, -0.68);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.22, -0.09),
    new THREE.Vector3(0, -0.44, -0.06),
  ]);
  tailPivot.add(
    new THREE.Mesh(t.geo(new THREE.TubeGeometry(tailCurve, 10, 0.028, 8, false)), skinMat)
  );
  const tuft = new THREE.Mesh(
    t.geo(new THREE.ConeGeometry(0.055, 0.14, 8)),
    t.mat(new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.9 }))
  );
  tuft.rotation.x = Math.PI;
  tuft.position.set(0, -0.48, -0.06);
  tailPivot.add(tuft);
  bodyPivot.add(tailPivot);

  // Short sturdy neck pivot
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.12, 0.56);
  bodyPivot.add(neckPivot);

  // Big charming Pixar elephant head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.08, 0.22);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.39, 26, 22)), skinMat);
  cranium.scale.set(1.02, 1.0, 1.04);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Soft Asian-elephant twin forehead domes
  for (const side of [-1, 1] as const) {
    const dome = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.2, 16, 14)), skinMat);
    dome.position.set(side * 0.115, 0.24, 0.04);
    dome.scale.set(1.0, 1.05, 0.92);
    headPivot.add(dome);
  }

  // Expressive soulful Pixar eyes
  const eyeGeo = t.geo(new THREE.SphereGeometry(0.066, 16, 14));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.23, 0.055, 0.295);
  leftEyePivot.rotation.y = -0.42;
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.rotation.y = -Math.PI / 2;
  leftEyePivot.add(eyeL);
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.23, 0.055, 0.295);
  rightEyePivot.rotation.y = 0.42;
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.rotation.y = -Math.PI / 2;
  rightEyePivot.add(eyeR);
  headPivot.add(rightEyePivot);

  // Big scalloped floppy ears with warm pink velvet lining
  const buildEar = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.34, 0.08, -0.02);

    const earOuter = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.36, 20, 16)), skinMat);
    earOuter.scale.set(0.88, 1.12, 0.22);
    earOuter.position.set(side * 0.22, -0.06, -0.04);
    earOuter.castShadow = true;
    pivot.add(earOuter);

    const earInner = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.28, 16, 14)), earInnerMat);
    earInner.scale.set(0.82, 1.0, 0.14);
    earInner.position.set(side * 0.22, -0.06, 0.02);
    pivot.add(earInner);

    headPivot.add(pivot);
    return pivot;
  };
  const leftEarPivot = buildEar(-1);
  const rightEarPivot = buildEar(1);

  // Graceful curved ivory tusks
  for (const side of [-1, 1] as const) {
    const tuskCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.17, -0.14, 0.28),
      new THREE.Vector3(side * 0.21, -0.22, 0.48),
      new THREE.Vector3(side * 0.19, -0.16, 0.65),
    ]);
    const tusk = new THREE.Mesh(
      t.geo(new THREE.TubeGeometry(tuskCurve, 12, 0.036, 10, false)),
      ivoryMat
    );
    tusk.castShadow = true;
    headPivot.add(tusk);
  }

  // 4-segment articulated flexible trunk! Straightens to dip smoothly into water.
  const segLengths = [0.26, 0.24, 0.22, 0.18] as const;
  const segRadiiTop = [0.145, 0.118, 0.092, 0.072] as const;
  const segRadiiBot = [0.118, 0.092, 0.072, 0.052] as const;

  const trunkPivots: THREE.Group[] = [];
  let parentForTrunk: THREE.Object3D = headPivot;

  for (let i = 0; i < 4; i += 1) {
    const piv = new THREE.Group();
    if (i === 0) {
      piv.position.set(0, -0.06, 0.34);
    } else {
      piv.position.set(0, -segLengths[i - 1] * 0.94, 0);
    }
    const segMesh = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(segRadiiTop[i], segRadiiBot[i], segLengths[i], 14)),
      skinMat
    );
    segMesh.position.set(0, -segLengths[i] * 0.5, 0);
    segMesh.castShadow = true;
    piv.add(segMesh);

    const joint = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(segRadiiBot[i] * 1.02, 12, 10)),
      skinMat
    );
    joint.position.set(0, -segLengths[i] * 0.94, 0);
    piv.add(joint);

    parentForTrunk.add(piv);
    trunkPivots.push(piv);
    parentForTrunk = piv;
  }

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -segLengths[3] * 1.05, 0.02);
  trunkPivots[3].add(drinkTipAnchor);

  // 4 sturdy rounded pillar legs (bodyPivot y=0.86 -> hip y=-0.26 => world y=0.60 -> upper 0.30 -> knee -> lower 0.30 => flush on y=0!)
  const buildElephantLeg = (x: number, z: number): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(x, -0.26, z);

    const upper = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(0.165, 0.145, 0.32, 16)),
      skinMat
    );
    upper.position.y = -0.15;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.3, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.142, 12, 10)), skinMat);
    knee.add(kneeCap);

    const lower = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(0.142, 0.168, 0.3, 16)),
      skinMat
    );
    lower.position.y = -0.15;
    lower.castShadow = true;
    knee.add(lower);

    // 3 cute pale toenails on the front edge of each foot
    for (const nx of [-0.075, 0, 0.075]) {
      const nail = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.036, 8, 8)), nailMat);
      nail.scale.set(0.9, 0.72, 0.6);
      nail.position.set(nx, -0.268, 0.148);
      knee.add(nail);
    }

    bodyPivot.add(hip);
    return { hip, knee };
  };

  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    buildElephantLeg(-0.26, 0.32),
    buildElephantLeg(0.26, 0.32),
    buildElephantLeg(-0.27, -0.33),
    buildElephantLeg(0.27, -0.33),
  ];

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, 0, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.position.y = 0.86 + pose.bodyY;
    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, 1);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    leftEarPivot.rotation.y = -0.25 + pose.earFlapL;
    rightEarPivot.rotation.y = 0.25 + pose.earFlapR;
    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;
    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);

    for (let i = 0; i < 4; i += 1) {
      legs[i].hip.rotation.x = pose.legs[i].hipPitchX;
      legs[i].knee.rotation.x = pose.legs[i].kneePitchX;
    }

    // Negative X rotation swings cylinder tip forward (+Z) & curls upward gracefully
    for (let i = 0; i < 4; i += 1) {
      trunkPivots[i].rotation.x = -pose.trunkSegPitchX[i];
      trunkPivots[i].rotation.z = i === 0 ? pose.trunkSwayZ : pose.trunkSwayZ * 0.45;
    }
  };

  const getDrinkContactWorld = (out: THREE.Vector3): THREE.Vector3 => {
    root.updateMatrixWorld(true);
    return drinkTipAnchor.getWorldPosition(out);
  };

  return {
    characterId: "wildlife_elephant",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    trunkPivots: trunkPivots as [THREE.Group, THREE.Group, THREE.Group, THREE.Group],
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld,
    dispose: t.dispose,
  };
}

function createEaglePlumageTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Rich warm chocolate-mahogany body gradient
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, "#2f1c12");
    bg.addColorStop(0.5, "#4a2c1c");
    bg.addColorStop(1, "#663f26");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    // Soft overlapping scalloped feather rows for Pixar storybook richness
    for (let row = 0; row < 12; row += 1) {
      const y = row * 22;
      const offset = (row % 2) * 18;
      for (let col = -1; col < 16; col += 1) {
        const x = col * 36 + offset;
        ctx.fillStyle = row % 2 === 0 ? "rgba(116, 74, 46, 0.28)" : "rgba(30, 16, 10, 0.24)";
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI, false);
        ctx.fill();
        ctx.strokeStyle = "rgba(176, 126, 82, 0.16)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 19, 0.15, Math.PI - 0.15, false);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createEagleWingFeatherTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, "#5c3923");
    grad.addColorStop(0.55, "#3a2215");
    grad.addColorStop(1, "#1b120e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);

    // Subtle central feather shaft (rachis)
    ctx.strokeStyle = "rgba(220, 192, 152, 0.34)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 64);
    ctx.lineTo(244, 64);
    ctx.stroke();

    // Soft barb striations
    ctx.strokeStyle = "rgba(255, 224, 185, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 10; x < 245; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 64);
      ctx.lineTo(x + 14, 18);
      ctx.moveTo(x, 64);
      ctx.lineTo(x + 14, 110);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Builds an articulated Pixar/3D style majestic bald eagle (`wildlife_eagle`)
 * with wide 2-stage layered feather wings, fanning white tail, curved golden beak,
 * expressive amber eyes, tucked golden talons, and altitude-scaled soft ground shadow.
 */
export function buildPixarEagleRig(maxAnisotropy = 4): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_eagle_root";

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: t.tex(createSoftGroundShadowTexture()),
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  const shadowMesh = new THREE.Mesh(
    t.geo(new THREE.PlaneGeometry(2.35, 1.4)),
    shadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.016;
  root.add(shadowMesh);

  // Materials
  const bodyTex = t.tex(createEaglePlumageTexture(maxAnisotropy));
  const bodyMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: bodyTex,
      roughness: 0.72,
      metalness: 0.05,
    })
  );
  const featherTex = t.tex(createEagleWingFeatherTexture(maxAnisotropy));
  const featherMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: featherTex,
      roughness: 0.68,
      metalness: 0.04,
      side: THREE.DoubleSide,
    })
  );
  const covertMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x5c3822,
      roughness: 0.7,
      metalness: 0.04,
    })
  );
  const whitePlumeMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xf6f3ed,
      roughness: 0.64,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const beakMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xf5b324,
      roughness: 0.3,
      metalness: 0.14,
    })
  );
  const beakTipMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x5a4020,
      roughness: 0.36,
      metalness: 0.1,
    })
  );
  const legGoldMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xeba826,
      roughness: 0.42,
      metalness: 0.08,
    })
  );
  const talonMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x241d18,
      roughness: 0.25,
      metalness: 0.22,
    })
  );
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#f0a82e", "#5b320b", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    })
  );

  // Body Pivot & breathing torso (facing +Z)
  const bodyPivot = new THREE.Group();
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  const torsoGeo = t.geo(new THREE.SphereGeometry(0.32, 24, 18));
  const torso = new THREE.Mesh(torsoGeo, bodyMat);
  torso.scale.set(0.88, 0.78, 1.48);
  torso.castShadow = true;
  breathGroup.add(torso);

  // Plump layered chest ruff blending espresso torso into snowy-white neck
  const chestRuff = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.24, 20, 16)),
    whitePlumeMat
  );
  chestRuff.scale.set(0.92, 0.85, 0.78);
  chestRuff.position.set(0, 0.06, 0.36);
  breathGroup.add(chestRuff);

  // Feathered scalloping points around white collar
  const ruffTuftGeo = t.geo(new THREE.ConeGeometry(0.068, 0.16, 7));
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const tuft = new THREE.Mesh(ruffTuftGeo, whitePlumeMat);
    tuft.position.set(Math.cos(a) * 0.18, 0.06 + Math.sin(a) * 0.16, 0.3);
    tuft.rotation.x = -Math.PI * 0.55;
    tuft.rotation.z = -a * 0.25;
    breathGroup.add(tuft);
  }

  // Neck & Head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.12, 0.38);
  bodyPivot.add(neckPivot);

  const neckMesh = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(0.145, 0.19, 0.22, 16)),
    whitePlumeMat
  );
  neckMesh.rotation.x = Math.PI * 0.38;
  neckMesh.position.set(0, 0.04, 0.06);
  neckPivot.add(neckMesh);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.1, 0.16);
  neckPivot.add(headPivot);

  const skull = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.185, 22, 18)),
    whitePlumeMat
  );
  skull.scale.set(0.96, 0.9, 1.12);
  skull.castShadow = true;
  headPivot.add(skull);

  // Expressive proud Pixar brow ridges (slightly angled forward for heroic eagle gaze)
  const browGeo = t.geo(new THREE.CapsuleGeometry(0.028, 0.095, 5, 8));
  for (const side of [-1, 1] as const) {
    const brow = new THREE.Mesh(browGeo, whitePlumeMat);
    brow.position.set(side * 0.095, 0.075, 0.135);
    brow.rotation.z = side * 1.28;
    brow.rotation.y = side * 0.24;
    brow.rotation.x = -0.25;
    headPivot.add(brow);
  }

  // Big glossy Pixar golden-amber eyes
  const eyeGeo = t.geo(new THREE.SphereGeometry(0.056, 16, 14));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(0.118, 0.025, 0.125);
  leftEyePivot.rotation.y = 0.42;
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEyePivot.add(leftEye);
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(-0.118, 0.025, 0.125);
  rightEyePivot.rotation.y = -0.42;
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEyePivot.add(rightEye);
  headPivot.add(rightEyePivot);

  // Curved golden hooked beak
  const beakBase = new THREE.Mesh(
    t.geo(new THREE.ConeGeometry(0.088, 0.22, 12)),
    beakMat
  );
  beakBase.rotation.x = Math.PI * 0.56;
  beakBase.scale.set(0.76, 1.0, 1.08);
  beakBase.position.set(0, -0.012, 0.245);
  headPivot.add(beakBase);

  const beakCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.008, 0.29),
    new THREE.Vector3(0, -0.015, 0.355),
    new THREE.Vector3(0, -0.072, 0.372),
  ]);
  const beakHook = new THREE.Mesh(
    t.geo(new THREE.TubeGeometry(beakCurve, 10, 0.024, 8, false)),
    beakTipMat
  );
  headPivot.add(beakHook);

  const lowerBeak = new THREE.Mesh(
    t.geo(new THREE.ConeGeometry(0.052, 0.13, 10)),
    beakMat
  );
  lowerBeak.rotation.x = Math.PI * 0.52;
  lowerBeak.scale.set(0.75, 1.0, 0.65);
  lowerBeak.position.set(0, -0.052, 0.215);
  headPivot.add(lowerBeak);

  // Unused ear placeholders to satisfy PixarWildlifeRig interface
  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();

  // Reusable tapered feather blade geometry (oriented extending along -Z trailing behind wing edge)
  const makeFeatherBladeGeo = (width: number, length: number): THREE.BufferGeometry => {
    const s = new THREE.Shape();
    s.moveTo(-width * 0.38, 0);
    s.quadraticCurveTo(-width * 0.55, -length * 0.52, -width * 0.18, -length * 0.94);
    s.quadraticCurveTo(0, -length * 1.02, width * 0.18, -length * 0.94);
    s.quadraticCurveTo(width * 0.55, -length * 0.52, width * 0.38, 0);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.018,
      bevelEnabled: false,
      steps: 1,
    });
    g.rotateX(Math.PI / 2);
    return t.geo(g);
  };

  const secondaryFeatherGeo = makeFeatherBladeGeo(0.155, 0.58);
  const covertFeatherGeo = makeFeatherBladeGeo(0.135, 0.32);
  const primaryFeatherGeo = makeFeatherBladeGeo(0.118, 0.72);
  const tailFeatherGeo = makeFeatherBladeGeo(0.145, 0.58);

  // Build 2-stage articulated feathered wing for each side (total wingspan ≈ 3.1 units!)
  const buildWing = (side: 1 | -1) => {
    const inner = new THREE.Group();
    inner.position.set(side * 0.21, 0.09, 0.08);
    bodyPivot.add(inner);

    // Muscular rounded feathered wing arm along X axis
    const arm = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.088, 0.58, 6, 12)),
      covertMat
    );
    arm.rotation.z = Math.PI / 2;
    arm.position.set(side * 0.34, 0.01, 0.06);
    arm.scale.set(0.75, 1.0, 1.35);
    arm.castShadow = true;
    inner.add(arm);

    // Lush row of overlapping secondary flight feathers
    for (let i = 0; i < 6; i += 1) {
      const u = i / 5;
      const blade = new THREE.Mesh(secondaryFeatherGeo, featherMat);
      blade.position.set(side * (0.09 + u * 0.56), 0.01 - u * 0.01, 0.04);
      blade.rotation.y = -side * (0.04 + u * 0.12);
      blade.rotation.x = 0.04;
      blade.scale.set(1.0, 1.0, 0.94 + Math.sin(u * Math.PI) * 0.22);
      blade.castShadow = true;
      inner.add(blade);
    }

    // Top covert feathers layered cleanly over wing arm
    for (let i = 0; i < 5; i += 1) {
      const u = i / 4;
      const cov = new THREE.Mesh(covertFeatherGeo, covertMat);
      cov.position.set(side * (0.08 + u * 0.52), 0.045, 0.07);
      cov.rotation.y = -side * 0.08;
      cov.rotation.x = 0.08;
      inner.add(cov);
    }

    // Outer wrist wing segment (lags cleanly during wingbeats & fans primary fingers!)
    const outer = new THREE.Group();
    outer.position.set(side * 0.68, 0.015, 0.02);
    inner.add(outer);

    const outerLeading = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.056, 0.42, 6, 10)),
      covertMat
    );
    outerLeading.rotation.z = Math.PI / 2;
    outerLeading.position.set(side * 0.22, 0.01, -0.02);
    outerLeading.scale.set(0.7, 1.0, 1.25);
    outer.add(outerLeading);

    // 7 fanned primary flight feathers ("finger tips" silhouette of a giant soaring eagle)
    for (let i = 0; i < 7; i += 1) {
      const u = i / 6;
      const pBlade = new THREE.Mesh(primaryFeatherGeo, featherMat);
      const fanAngle = -side * (0.14 + u * 1.16);
      pBlade.position.set(side * (0.06 + u * 0.34), 0.012 + u * 0.02, 0.02 - u * 0.04);
      pBlade.rotation.y = fanAngle;
      // Subtle upward wingtip curl for majestic soaring silhouette
      pBlade.rotation.z = side * (0.04 + u * 0.14);
      const lenScale = 0.78 + Math.sin(u * Math.PI * 0.85) * 0.38;
      pBlade.scale.set(0.92, 1.0, lenScale);
      pBlade.castShadow = true;
      outer.add(pBlade);
    }

    return { inner, outer };
  };

  const leftWing = buildWing(1);
  const rightWing = buildWing(-1);

  // Fanning snowy-white tail (7 overlapping plumes)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.015, -0.4);
  bodyPivot.add(tailPivot);

  for (let i = -3; i <= 3; i += 1) {
    const f = new THREE.Mesh(tailFeatherGeo, whitePlumeMat);
    const angle = -i * 0.145;
    f.position.set(i * 0.048, -Math.abs(i) * 0.006, 0.04);
    f.rotation.y = angle;
    f.rotation.x = 0.04;
    const lenScale = 1.06 - Math.abs(i) * 0.065;
    f.scale.set(0.95, 1.0, lenScale);
    f.castShadow = true;
    tailPivot.add(f);
  }

  // Two tucked golden legs & dark curved talons
  const makeEagleLeg = (side: 1 | -1): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.135, -0.17, -0.12);
    bodyPivot.add(hip);

    const thigh = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.088, 12, 10)),
      bodyMat
    );
    thigh.scale.set(0.85, 1.25, 0.95);
    thigh.position.set(0, -0.05, 0);
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.12, 0.01);
    hip.add(knee);

    const shin = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(0.026, 0.022, 0.14, 8)),
      legGoldMat
    );
    shin.position.set(0, -0.06, 0);
    knee.add(shin);

    // Three tucked golden toes with dark curved claws
    for (let c = -1; c <= 1; c += 1) {
      const toe = new THREE.Mesh(
        t.geo(new THREE.CapsuleGeometry(0.012, 0.045, 4, 6)),
        legGoldMat
      );
      toe.position.set(c * 0.026, -0.13, 0.025);
      toe.rotation.x = Math.PI * 0.36;
      toe.rotation.z = c * 0.25;
      knee.add(toe);

      const claw = new THREE.Mesh(
        t.geo(new THREE.ConeGeometry(0.011, 0.042, 6)),
        talonMat
      );
      claw.position.set(c * 0.032, -0.155, 0.052);
      claw.rotation.x = Math.PI * 0.85;
      knee.add(claw);
    }

    return { hip, knee };
  };

  const legL = makeEagleLeg(1);
  const legR = makeEagleLeg(-1);
  const dummyLeg: WildlifeLegJoint = {
    hip: new THREE.Group(),
    knee: new THREE.Group(),
  };

  // Anchor at beak tip (unused for water ripples, kept for interface parity)
  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.06, 0.37);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(
      pose.breathScaleXZ,
      pose.breathScaleY,
      pose.breathScaleXZ
    );

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;

    // 2-stage wing articulation (inner shoulder + outer wrist whip/dihedral)
    leftWing.inner.rotation.set(
      0,
      pose.wingSweepL ?? 0,
      pose.wingFlapL ?? 0.12
    );
    rightWing.inner.rotation.set(
      0,
      pose.wingSweepR ?? 0,
      pose.wingFlapR ?? -0.12
    );
    leftWing.outer.rotation.set(0, 0, pose.wingFoldL ?? 0.06);
    rightWing.outer.rotation.set(0, 0, pose.wingFoldR ?? -0.06);

    // Fanning tail feathers
    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);
    tailPivot.scale.set(pose.tailFanScale ?? 1.12, 1, 1);

    // Tucked golden talons
    legL.hip.rotation.x = pose.legs[0].hipPitchX;
    legL.knee.rotation.x = pose.legs[0].kneePitchX;
    legR.hip.rotation.x = pose.legs[1].hipPitchX;
    legR.knee.rotation.x = pose.legs[1].kneePitchX;

    // Ground shadow tracks eagle position cleanly & shrinks/fades with altitude
    const sScale = pose.shadowScale ?? 0.85;
    shadowMesh.position.set(pose.sideOffset, 0.016, pose.forwardOffset);
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.42 * sScale;
  };

  const getDrinkContactWorld = (out: THREE.Vector3): THREE.Vector3 => {
    return drinkTipAnchor.getWorldPosition(out);
  };

  return {
    characterId: "wildlife_eagle",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs: [legL, legR, dummyLeg, dummyLeg],
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld,
    dispose: t.dispose,
  };
}

function createTigerStripeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#d8741e");
    grad.addColorStop(0.55, "#f09332");
    grad.addColorStop(0.86, "#f8c982");
    grad.addColorStop(1, "#fff1d6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Painted dark-espresso storybook tiger stripes
    ctx.fillStyle = "#2b190d";
    for (let i = 0; i < 11; i += 1) {
      const x = 24 + i * 44;
      const len = 85 + (i % 3) * 28;
      ctx.beginPath();
      ctx.moveTo(x - 10, 0);
      ctx.quadraticCurveTo(x + 12, len * 0.5, x + 2, len);
      ctx.quadraticCurveTo(x - 4, len * 0.55, x - 18, 0);
      ctx.closePath();
      ctx.fill();
    }
    // Soft plush fur flecks
    ctx.fillStyle = "rgba(255, 240, 210, 0.14)";
    for (let i = 0; i < 500; i += 1) {
      ctx.fillRect((i * 79) % 512, (i * 47) % 256, 4, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createMonkeyFurTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#684227");
    grad.addColorStop(0.55, "#875633");
    grad.addColorStop(1, "#a67048");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = "rgba(255, 224, 188, 0.1)";
    for (let i = 0; i < 420; i += 1) {
      ctx.fillRect((i * 61) % 256, (i * 37) % 256, 4, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Builds an adorable articulated Pixar/3D baby Tiger Cub (`wildlife_tiger_cub`)
 * with warm golden-orange striped coat, fluffy cream chest, cute oversized paws
 * with pink toe beans, big emerald-amber eyes, whiskers, and bouncy striped tail.
 */
export function buildPixarTigerCubRig(maxAnisotropy = 4): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_tiger_cub_root";

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: t.tex(createSoftGroundShadowTexture()),
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
  );
  const shadowMesh = new THREE.Mesh(
    t.geo(new THREE.PlaneGeometry(1.45, 1.15)),
    shadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const coatTex = t.tex(createTigerStripeTexture(maxAnisotropy));
  const coatMat = t.mat(
    new THREE.MeshStandardMaterial({ map: coatTex, roughness: 0.78, metalness: 0.02 })
  );
  const orangeMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xea8b2e, roughness: 0.76, metalness: 0.02 })
  );
  const creamMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xfff0d4, roughness: 0.82, metalness: 0.01 })
  );
  const stripeMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0x2b190d, roughness: 0.84, metalness: 0.02 })
  );
  const pinkMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xf08ea0, roughness: 0.48, metalness: 0.04 })
  );
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#4f9e66", "#1d4226", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.06,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    })
  );
  const whiskerMat = t.mat(
    new THREE.MeshBasicMaterial({ color: 0xfff6e5 })
  );

  // Body pivot sits at y = 0.42 so paws land cleanly flush at y = 0.00!
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.42;
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  const torso = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.27, 24, 18)),
    coatMat
  );
  torso.scale.set(0.95, 0.88, 1.38);
  torso.castShadow = true;
  breathGroup.add(torso);

  const belly = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.2, 18, 14)),
    creamMat
  );
  belly.scale.set(0.9, 0.65, 1.32);
  belly.position.set(0, -0.11, 0.03);
  breathGroup.add(belly);

  const chestFluff = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.18, 18, 14)),
    creamMat
  );
  chestFluff.scale.set(0.95, 1.0, 0.72);
  chestFluff.position.set(0, -0.02, 0.29);
  breathGroup.add(chestFluff);

  // Neck & adorable oversized Pixar cub head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.14, 0.28);
  bodyPivot.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.13, 0.08);
  neckPivot.add(headPivot);

  const headMesh = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.245, 24, 20)),
    orangeMat
  );
  headMesh.scale.set(1.12, 0.96, 0.98);
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  // Cute fluffy cream cheeks
  for (const side of [-1, 1] as const) {
    const cheek = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.12, 14, 12)),
      creamMat
    );
    cheek.scale.set(1.15, 0.82, 0.88);
    cheek.position.set(side * 0.16, -0.06, 0.11);
    headPivot.add(cheek);
  }

  // Cute forehead tiger stripes
  const fStripeGeo = t.geo(new THREE.CapsuleGeometry(0.018, 0.085, 4, 6));
  for (const [sx, sy, sz, rz] of [
    [0, 0.19, 0.14, 0],
    [0.085, 0.165, 0.15, -0.45],
    [-0.085, 0.165, 0.15, 0.45],
  ] as const) {
    const st = new THREE.Mesh(fStripeGeo, stripeMat);
    st.position.set(sx, sy, sz);
    st.rotation.z = rz;
    st.rotation.x = 0.55;
    headPivot.add(st);
  }

  // Cream muzzle + cute pink nose
  const muzzle = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.1, 14, 12)),
    creamMat
  );
  muzzle.scale.set(1.18, 0.78, 0.95);
  muzzle.position.set(0, -0.065, 0.21);
  headPivot.add(muzzle);

  const nose = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.036, 12, 10)),
    pinkMat
  );
  nose.scale.set(1.2, 0.85, 0.9);
  nose.position.set(0, -0.038, 0.295);
  headPivot.add(nose);

  // Whiskers
  const whiskGeo = t.geo(new THREE.CylinderGeometry(0.003, 0.002, 0.14, 4));
  whiskGeo.rotateZ(Math.PI / 2);
  for (const side of [-1, 1] as const) {
    for (const ang of [-0.14, 0.1]) {
      const w = new THREE.Mesh(whiskGeo, whiskerMat);
      w.position.set(side * 0.14, -0.06 + ang * 0.08, 0.24);
      w.rotation.z = side * ang;
      w.rotation.y = -side * 0.25;
      headPivot.add(w);
    }
  }

  // Big glossy Pixar emerald-amber eyes
  const eyeGeo = t.geo(new THREE.SphereGeometry(0.068, 18, 14));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(0.105, 0.04, 0.195);
  leftEyePivot.rotation.y = 0.26;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(-0.105, 0.04, 0.195);
  rightEyePivot.rotation.y = -0.26;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  // Cute round kitten/cub ears with dark rims & pink inner ear
  const buildCubEar = (side: 1 | -1) => {
    const ear = new THREE.Group();
    ear.position.set(side * 0.185, 0.185, 0.02);
    ear.rotation.z = -side * 0.28;
    const outer = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.085, 14, 12)),
      orangeMat
    );
    outer.scale.set(0.92, 1.0, 0.56);
    ear.add(outer);
    const rim = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.072, 12, 10)),
      stripeMat
    );
    rim.scale.set(0.9, 0.9, 0.45);
    rim.position.set(0, 0.015, -0.022);
    ear.add(rim);
    const inner = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.056, 12, 10)),
      pinkMat
    );
    inner.scale.set(0.85, 0.88, 0.35);
    inner.position.set(0, -0.005, 0.032);
    ear.add(inner);
    headPivot.add(ear);
    return ear;
  };
  const leftEarPivot = buildCubEar(1);
  const rightEarPivot = buildCubEar(-1);

  // Bouncy striped curved tiger tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.06, -0.35);
  bodyPivot.add(tailPivot);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.12, -0.18),
    new THREE.Vector3(0, 0.28, -0.26),
    new THREE.Vector3(0, 0.36, -0.18),
  ]);
  const tailTube = new THREE.Mesh(
    t.geo(new THREE.TubeGeometry(tailCurve, 16, 0.044, 10, false)),
    orangeMat
  );
  tailTube.castShadow = true;
  tailPivot.add(tailTube);

  const tailRingGeo = t.geo(new THREE.TorusGeometry(0.045, 0.012, 6, 12));
  for (const frac of [0.28, 0.52, 0.74, 0.92]) {
    const pt = tailCurve.getPoint(frac);
    const ring = new THREE.Mesh(tailRingGeo, stripeMat);
    ring.position.copy(pt);
    ring.rotation.x = Math.PI * 0.4;
    tailPivot.add(ring);
  }

  // 4 cute chunky cub legs flush with y = 0.00!
  const makeCubLeg = (x: number, z: number): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(x, -0.1, z);
    bodyPivot.add(hip);

    const upper = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.068, 0.1, 6, 12)),
      orangeMat
    );
    upper.position.y = -0.075;
    upper.castShadow = true;
    hip.add(upper);

    const band = new THREE.Mesh(
      t.geo(new THREE.TorusGeometry(0.066, 0.012, 6, 12)),
      stripeMat
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.08;
    hip.add(band);

    const knee = new THREE.Group();
    knee.position.set(0, -0.14, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.062, 0.08, 6, 12)),
      creamMat
    );
    lower.position.y = -0.06;
    lower.castShadow = true;
    knee.add(lower);

    const paw = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.068, 12, 10)),
      creamMat
    );
    paw.scale.set(1.08, 0.88, 1.25);
    paw.position.set(0, -0.12, 0.028);
    paw.castShadow = true;
    knee.add(paw);

    // Pink toe bean pad beneath paw (shows nicely during pounce!)
    const pad = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.042, 8, 6)),
      pinkMat
    );
    pad.scale.set(1.0, 0.35, 0.9);
    pad.position.set(0, -0.165, 0.032);
    knee.add(pad);

    return { hip, knee };
  };

  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeCubLeg(0.16, 0.21),
    makeCubLeg(-0.16, 0.21),
    makeCubLeg(0.16, -0.2),
    makeCubLeg(-0.16, -0.2),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.04, 0.29);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    leftEarPivot.rotation.z = -0.28 + pose.earFlapL;
    rightEarPivot.rotation.z = 0.28 + pose.earFlapR;
    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;

    tailPivot.rotation.set(pose.tailLiftX * 0.65, pose.tailSwingY, 0);

    legs[0].hip.rotation.set(pose.legs[0].hipPitchX, 0, pose.armRollL ?? 0);
    legs[0].knee.rotation.x = pose.legs[0].kneePitchX;
    legs[1].hip.rotation.set(pose.legs[1].hipPitchX, 0, pose.armRollR ?? 0);
    legs[1].knee.rotation.x = pose.legs[1].kneePitchX;
    legs[2].hip.rotation.x = pose.legs[2].hipPitchX;
    legs[2].knee.rotation.x = pose.legs[2].kneePitchX;
    legs[3].hip.rotation.x = pose.legs[3].hipPitchX;
    legs[3].knee.rotation.x = pose.legs[3].kneePitchX;

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.position.set(pose.sideOffset, 0.015, pose.forwardOffset);
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.62 * sScale;
  };

  return {
    characterId: "wildlife_tiger_cub",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

/**
 * Builds an adorable articulated Pixar/3D playful baby Monkey (`wildlife_monkey`)
 * with cinnamon-brown plush fur, soft peach heart-shaped face mask, big round ears,
 * fluffy forehead tuft, waving articulated arms, and long curled S-curve tail.
 */
export function buildPixarMonkeyRig(maxAnisotropy = 4): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_monkey_root";

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: t.tex(createSoftGroundShadowTexture()),
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
  );
  const shadowMesh = new THREE.Mesh(
    t.geo(new THREE.PlaneGeometry(1.25, 1.05)),
    shadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const furTex = t.tex(createMonkeyFurTexture(maxAnisotropy));
  const furMat = t.mat(
    new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.8, metalness: 0.02 })
  );
  const darkFurMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0x56361f, roughness: 0.82, metalness: 0.02 })
  );
  const peachMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xf2c8a2, roughness: 0.72, metalness: 0.02 })
  );
  const noseMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0x4b2f21, roughness: 0.42, metalness: 0.06 })
  );
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#9a5b28", "#3d1e0a", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.06,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    })
  );

  // Upright toddler monkey body pivot at y = 0.46 so feet rest cleanly flush at y = 0.00!
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.46;
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  const torso = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.22, 22, 18)),
    furMat
  );
  torso.scale.set(0.95, 1.15, 0.86);
  torso.castShadow = true;
  breathGroup.add(torso);

  const tummy = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.165, 16, 14)),
    peachMat
  );
  tummy.scale.set(0.92, 1.12, 0.56);
  tummy.position.set(0, -0.02, 0.125);
  breathGroup.add(tummy);

  // Neck & adorable round Pixar monkey head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.24, 0.02);
  bodyPivot.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.17, 0.02);
  neckPivot.add(headPivot);

  const skull = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.24, 24, 20)),
    furMat
  );
  skull.scale.set(1.06, 0.98, 0.98);
  skull.castShadow = true;
  headPivot.add(skull);

  // Cute fluffy forehead tuft
  const tuft = new THREE.Mesh(
    t.geo(new THREE.ConeGeometry(0.068, 0.14, 8)),
    darkFurMat
  );
  tuft.position.set(0, 0.255, 0.06);
  tuft.rotation.x = 0.28;
  headPivot.add(tuft);

  // Heart-shaped peach face mask
  for (const side of [-1, 1] as const) {
    const browPad = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.11, 14, 12)),
      peachMat
    );
    browPad.scale.set(0.92, 0.88, 0.5);
    browPad.position.set(side * 0.072, 0.045, 0.185);
    headPivot.add(browPad);
  }
  const muzzle = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.135, 16, 14)),
    peachMat
  );
  muzzle.scale.set(1.18, 0.82, 0.65);
  muzzle.position.set(0, -0.055, 0.195);
  headPivot.add(muzzle);

  // Little cute smiling nose & happy mouth arc
  const nose = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.03, 10, 8)),
    noseMat
  );
  nose.scale.set(1.3, 0.8, 0.75);
  nose.position.set(0, -0.025, 0.278);
  headPivot.add(nose);

  const smile = new THREE.Mesh(
    t.geo(new THREE.TorusGeometry(0.048, 0.008, 6, 14, Math.PI)),
    noseMat
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.072, 0.268);
  headPivot.add(smile);

  // Big glossy Pixar chestnut eyes
  const eyeGeo = t.geo(new THREE.SphereGeometry(0.062, 18, 14));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(0.088, 0.048, 0.215);
  leftEyePivot.rotation.y = 0.22;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(-0.088, 0.048, 0.215);
  rightEyePivot.rotation.y = -0.22;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  // Big iconic round monkey ears
  const buildMonkeyEar = (side: 1 | -1) => {
    const ear = new THREE.Group();
    ear.position.set(side * 0.255, 0.03, 0.0);
    const outer = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.105, 16, 14)),
      furMat
    );
    outer.scale.set(0.95, 1.0, 0.42);
    ear.add(outer);
    const inner = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.076, 14, 12)),
      peachMat
    );
    inner.scale.set(0.88, 0.9, 0.36);
    inner.position.set(side * 0.005, 0, 0.025);
    ear.add(inner);
    headPivot.add(ear);
    return ear;
  };
  const leftEarPivot = buildMonkeyEar(1);
  const rightEarPivot = buildMonkeyEar(-1);

  // Long playful curled S-curve monkey tail!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.1, -0.17);
  bodyPivot.add(tailPivot);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.04, 0.08, -0.24),
    new THREE.Vector3(-0.05, 0.3, -0.34),
    new THREE.Vector3(0.02, 0.46, -0.22),
    new THREE.Vector3(0.08, 0.4, -0.14),
  ]);
  const tailTube = new THREE.Mesh(
    t.geo(new THREE.TubeGeometry(tailCurve, 22, 0.032, 10, false)),
    darkFurMat
  );
  tailTube.castShadow = true;
  tailPivot.add(tailTube);

  // Nimble waving arms (mapped to legs[0] / legs[1])
  const makeMonkeyArm = (side: 1 | -1): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.21, 0.13, 0.02);
    bodyPivot.add(hip);

    const upper = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.048, 0.14, 6, 10)),
      furMat
    );
    upper.position.y = -0.09;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.17, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.044, 0.12, 6, 10)),
      darkFurMat
    );
    lower.position.y = -0.075;
    knee.add(lower);

    const hand = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.052, 10, 8)),
      peachMat
    );
    hand.scale.set(0.95, 1.0, 1.15);
    hand.position.set(0, -0.155, 0.015);
    knee.add(hand);

    return { hip, knee };
  };

  // Sturdy legs resting cleanly flush at y = 0.00! (mapped to legs[2] / legs[3])
  const makeMonkeyLeg = (side: 1 | -1): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.115, -0.14, 0);
    bodyPivot.add(hip);

    const thigh = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.058, 0.08, 6, 10)),
      furMat
    );
    thigh.position.y = -0.065;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.13, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.048, 0.08, 6, 10)),
      darkFurMat
    );
    shin.position.y = -0.065;
    knee.add(shin);

    const foot = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.058, 12, 10)),
      peachMat
    );
    foot.scale.set(0.95, 0.86, 1.48);
    foot.position.set(0, -0.14, 0.045);
    foot.castShadow = true;
    knee.add(foot);

    return { hip, knee };
  };

  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeMonkeyArm(1),
    makeMonkeyArm(-1),
    makeMonkeyLeg(1),
    makeMonkeyLeg(-1),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.04, 0.27);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    leftEarPivot.rotation.z = pose.earFlapL;
    rightEarPivot.rotation.z = pose.earFlapR;
    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;

    tailPivot.rotation.set(pose.tailLiftX * 0.45, pose.tailSwingY, 0);

    legs[0].hip.rotation.set(pose.legs[0].hipPitchX, 0, pose.armRollL ?? 0.25);
    legs[0].knee.rotation.x = pose.legs[0].kneePitchX;
    legs[1].hip.rotation.set(pose.legs[1].hipPitchX, 0, pose.armRollR ?? -0.25);
    legs[1].knee.rotation.x = pose.legs[1].kneePitchX;
    legs[2].hip.rotation.x = pose.legs[2].hipPitchX;
    legs[2].knee.rotation.x = pose.legs[2].kneePitchX;
    legs[3].hip.rotation.x = pose.legs[3].hipPitchX;
    legs[3].knee.rotation.x = pose.legs[3].kneePitchX;

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.position.set(pose.sideOffset, 0.015, pose.forwardOffset);
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.6 * sScale;
  };

  return {
    characterId: "wildlife_monkey",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

function createPredatorEyeTexture(
  irisOuterHex: string,
  irisInnerHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Clean dark rim framing a glowing intense predator iris centered at u=0.5, v=0.5
    ctx.fillStyle = "#18120c";
    ctx.fillRect(0, 0, 256, 256);

    // Subtle warm ivory sclera corner edge
    ctx.fillStyle = "#d9c9a2";
    ctx.beginPath();
    ctx.arc(128, 128, 72, 0, Math.PI * 2);
    ctx.fill();

    // Intense radial golden-amber predator iris
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 64);
    grad.addColorStop(0, irisInnerHex);
    grad.addColorStop(0.55, irisOuterHex);
    grad.addColorStop(0.88, "#6c3908");
    grad.addColorStop(1, "#180f07");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 64, 0, Math.PI * 2);
    ctx.fill();

    // Crisp radial iris fiber flecks for piercing Pixar close-up readability
    ctx.strokeStyle = "rgba(255, 240, 175, 0.25)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * 20, 128 + Math.sin(a) * 20);
      ctx.lineTo(128 + Math.cos(a) * 58, 128 + Math.sin(a) * 58);
      ctx.stroke();
    }

    // Razor-sharp vertical-slit predator pupil
    ctx.fillStyle = "#080504";
    ctx.beginPath();
    ctx.ellipse(128, 128, 14, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bright dual Pixar catchlights so the intense gaze pops dramatically
    ctx.fillStyle = "#fffaf0";
    ctx.beginPath();
    ctx.ellipse(106, 102, 13, 16, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(146, 148, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createAdultTigerCoatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Deeper, richer golden-burnt-orange adult Bengal tiger coat
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#b84e12");
    grad.addColorStop(0.45, "#df741c");
    grad.addColorStop(0.78, "#f2ab55");
    grad.addColorStop(1, "#f9ead0");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Bold organic double-tapered Bengal tiger stripes
    ctx.fillStyle = "#1c1008";
    for (let i = 0; i < 15; i += 1) {
      const x = 14 + i * 34;
      const len = 105 + (i % 4) * 26;
      const curve = (i % 2 === 0 ? 1 : -1) * 14;
      ctx.beginPath();
      ctx.moveTo(x - 6, 0);
      ctx.quadraticCurveTo(x + curve, len * 0.45, x + 2, len);
      ctx.quadraticCurveTo(x + curve - 12, len * 0.5, x - 14, 0);
      ctx.closePath();
      ctx.fill();
    }
    // Lower flank counter-stripes
    for (let i = 0; i < 8; i += 1) {
      const x = 36 + i * 62;
      ctx.beginPath();
      ctx.moveTo(x, 128);
      ctx.quadraticCurveTo(x + 12, 165, x + 4, 198);
      ctx.quadraticCurveTo(x - 4, 165, x - 9, 128);
      ctx.closePath();
      ctx.fill();
    }
    // Fine directional fur sheen strokes
    ctx.fillStyle = "rgba(255, 232, 192, 0.14)";
    for (let i = 0; i < 720; i += 1) {
      ctx.fillRect((i * 73) % 512, (i * 41) % 256, 5, 1.3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createCrocodileScaleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Deep mossy-olive / river-jade reptile skin fading to pale ochre belly
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#1f351e");
    grad.addColorStop(0.5, "#325229");
    grad.addColorStop(0.82, "#596e3b");
    grad.addColorStop(1, "#c8be8d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Armored diamond/rectangular scute rows
    for (let row = 0; row < 12; row += 1) {
      const y = row * 22;
      const h = 18;
      const w = 28;
      const offset = (row % 2) * (w * 0.5);
      for (let col = -1; col < 20; col += 1) {
        const x = col * w + offset;
        ctx.fillStyle =
          (row + col) % 3 === 0
            ? "rgba(18, 32, 16, 0.34)"
            : "rgba(116, 148, 72, 0.18)";
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, w - 4, h - 3, 4);
        ctx.fill();
        ctx.strokeStyle = "rgba(12, 24, 12, 0.42)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Builds a fierce yet iconic Pixar/3D style adult Bengal Tiger (`wildlife_tiger`)
 * crouching in a stalking ambush stance with intense forward-staring vertical-slit
 * amber eyes, furrowed brow ridges, hinged jaw with ivory canine fangs, white ear
 * spots, heavy striped paws resting flush on y = 0, and a sinuous 2-stage tail.
 */
export function buildPixarTigerRig(maxAnisotropy = 4): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_tiger_root";

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: t.tex(createSoftGroundShadowTexture()),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  const shadowMesh = new THREE.Mesh(
    t.geo(new THREE.PlaneGeometry(1.75, 2.2)),
    shadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.016;
  root.add(shadowMesh);

  const coatTex = t.tex(createAdultTigerCoatTexture(maxAnisotropy));
  const coatMat = t.mat(
    new THREE.MeshStandardMaterial({ map: coatTex, roughness: 0.78, metalness: 0.03 })
  );
  const orangeMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xdd711b, roughness: 0.76, metalness: 0.03 })
  );
  const creamMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xf6ebd6, roughness: 0.84, metalness: 0.01 })
  );
  const stripeMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0x1b1008, roughness: 0.82, metalness: 0.03 })
  );
  const noseMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0x241512,
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16,
    })
  );
  const tongueMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xd96172, roughness: 0.42, metalness: 0.04 })
  );
  const fangMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xfcf6e8, roughness: 0.24, metalness: 0.08 })
  );
  const mouthDarkMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0x2b1214, roughness: 0.9, metalness: 0.0 })
  );
  const whiskerMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xfdf5e6 }));

  const eyeTex = t.tex(createPredatorEyeTexture("#f59e0b", "#ffe382", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      emissive: 0x452103,
      emissiveIntensity: 0.35,
    })
  );

  // Body pivot at y = 0.58 so heavy tiger paws sit precisely flush at y = 0.00!
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.58;
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  const torso = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.35, 26, 20)),
    coatMat
  );
  torso.scale.set(0.92, 0.84, 1.62);
  torso.castShadow = true;
  torso.receiveShadow = true;
  breathGroup.add(torso);

  // Broad muscular shoulder hump for stalking power
  const shoulders = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.29, 20, 16)),
    coatMat
  );
  shoulders.scale.set(0.98, 0.86, 0.86);
  shoulders.position.set(0, 0.06, 0.34);
  shoulders.castShadow = true;
  breathGroup.add(shoulders);

  const haunch = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.27, 20, 16)),
    coatMat
  );
  haunch.scale.set(0.96, 0.86, 0.92);
  haunch.position.set(0, 0.02, -0.36);
  haunch.castShadow = true;
  breathGroup.add(haunch);

  const chestBib = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.24, 18, 14)),
    creamMat
  );
  chestBib.scale.set(0.88, 0.94, 0.72);
  chestBib.position.set(0, -0.05, 0.44);
  breathGroup.add(chestBib);

  const belly = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.26, 16, 14)),
    creamMat
  );
  belly.scale.set(0.82, 0.56, 1.46);
  belly.position.set(0, -0.15, -0.02);
  breathGroup.add(belly);

  // Neck & iconic powerful Pixar adult Tiger head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.12, 0.44);
  bodyPivot.add(neckPivot);

  const neckThick = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(0.19, 0.23, 0.34, 18)),
    coatMat
  );
  neckThick.rotation.x = Math.PI * 0.38;
  neckThick.position.set(0, 0.05, 0.11);
  neckThick.castShadow = true;
  neckPivot.add(neckThick);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.08, 0.22);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.26, 26, 22)),
    orangeMat
  );
  cranium.scale.set(1.16, 0.92, 1.04);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Fluffy broad cheek ruffs with dark stripe accents
  for (const side of [-1, 1] as const) {
    const ruff = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.145, 16, 14)),
      creamMat
    );
    ruff.scale.set(1.18, 0.78, 0.88);
    ruff.position.set(side * 0.19, -0.075, 0.08);
    headPivot.add(ruff);

    const cheekStripe = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.018, 0.12, 4, 6)),
      stripeMat
    );
    cheekStripe.position.set(side * 0.22, -0.02, 0.16);
    cheekStripe.rotation.z = side * 1.15;
    cheekStripe.rotation.y = side * 0.4;
    headPivot.add(cheekStripe);

    const cheekStripe2 = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.014, 0.1, 4, 6)),
      stripeMat
    );
    cheekStripe2.position.set(side * 0.21, -0.09, 0.15);
    cheekStripe2.rotation.z = side * 1.32;
    cheekStripe2.rotation.y = side * 0.35;
    headPivot.add(cheekStripe2);
  }

  // Iconic bold forehead Bengal stripes
  const fStripeGeo = t.geo(new THREE.CapsuleGeometry(0.018, 0.11, 4, 6));
  for (const [sx, sy, sz, rz] of [
    [0, 0.21, 0.13, 0],
    [0.09, 0.185, 0.14, -0.45],
    [-0.09, 0.185, 0.14, 0.45],
    [0.16, 0.145, 0.11, -0.82],
    [-0.16, 0.145, 0.11, 0.82],
  ] as const) {
    const s = new THREE.Mesh(fStripeGeo, stripeMat);
    s.position.set(sx, sy, sz);
    s.rotation.set(0.65, 0, rz);
    headPivot.add(s);
  }

  // Sculpted upper muzzle bridge & fleshy whisker pads
  const muzzleBridge = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.115, 16, 14)),
    orangeMat
  );
  muzzleBridge.scale.set(0.92, 0.68, 1.48);
  muzzleBridge.position.set(0, -0.01, 0.24);
  headPivot.add(muzzleBridge);

  for (const side of [-1, 1] as const) {
    const pad = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.072, 12, 10)),
      creamMat
    );
    pad.scale.set(1.05, 0.82, 1.15);
    pad.position.set(side * 0.068, -0.068, 0.265);
    headPivot.add(pad);
  }

  // Glossy black feline nose
  const nose = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.048, 14, 12)),
    noseMat
  );
  nose.scale.set(1.25, 0.8, 0.86);
  nose.position.set(0, -0.032, 0.355);
  headPivot.add(nose);

  // Inner mouth roof & upper sharp ivory canine fangs
  const upperMouth = new THREE.Mesh(
    t.geo(new THREE.BoxGeometry(0.12, 0.04, 0.16)),
    mouthDarkMat
  );
  upperMouth.position.set(0, -0.105, 0.22);
  headPivot.add(upperMouth);

  const fangGeo = t.geo(new THREE.ConeGeometry(0.014, 0.056, 8));
  for (const side of [-1, 1] as const) {
    const uFang = new THREE.Mesh(fangGeo, fangMat);
    uFang.rotation.x = Math.PI;
    uFang.position.set(side * 0.052, -0.115, 0.285);
    headPivot.add(uFang);
  }

  // Hinged lower jaw pivot for fierce snarl/lunge!
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.105, 0.15);
  headPivot.add(jawPivot);

  const lowerJaw = new THREE.Mesh(
    t.geo(new THREE.CapsuleGeometry(0.068, 0.12, 6, 12)),
    creamMat
  );
  lowerJaw.rotation.x = Math.PI / 2;
  lowerJaw.scale.set(1.12, 1.0, 0.62);
  lowerJaw.position.set(0, -0.02, 0.11);
  jawPivot.add(lowerJaw);

  const tongue = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.048, 10, 8)),
    tongueMat
  );
  tongue.scale.set(0.95, 0.35, 1.45);
  tongue.position.set(0, 0.012, 0.12);
  jawPivot.add(tongue);

  for (const side of [-1, 1] as const) {
    const lFang = new THREE.Mesh(fangGeo, fangMat);
    lFang.scale.setScalar(0.76);
    lFang.position.set(side * 0.042, 0.02, 0.145);
    jawPivot.add(lFang);
  }

  // Crisp whiskers
  const whiskGeo = t.geo(new THREE.CylinderGeometry(0.003, 0.0018, 0.22, 4));
  whiskGeo.rotateZ(Math.PI / 2);
  for (const side of [-1, 1] as const) {
    for (const [dy, ang] of [
      [0.012, -0.08],
      [-0.006, 0.04],
      [-0.024, 0.16],
    ] as const) {
      const w = new THREE.Mesh(whiskGeo, whiskerMat);
      w.position.set(side * 0.17, -0.068 + dy, 0.28);
      w.rotation.z = side * ang;
      w.rotation.y = -side * 0.22;
      headPivot.add(w);
    }
  }

  // INTENSE forward-staring glowing amber vertical-slit eyes (rotated -PI/2 so pupil faces +Z!)
  const eyeGeo = t.geo(new THREE.SphereGeometry(0.062, 20, 16));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(0.118, 0.052, 0.205);
  leftEyePivot.rotation.y = 0.08;
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.rotation.y = -Math.PI / 2;
  leftEyePivot.add(eyeL);
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(-0.118, 0.052, 0.205);
  rightEyePivot.rotation.y = -0.08;
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.rotation.y = -Math.PI / 2;
  rightEyePivot.add(eyeR);
  headPivot.add(rightEyePivot);

  // Heavy furrowed Pixar brow ridges (animated by pose.browIntensity!)
  const buildBrow = (side: 1 | -1) => {
    const brow = new THREE.Group();
    brow.position.set(side * 0.115, 0.115, 0.225);
    const bar = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.026, 0.095, 5, 10)),
      stripeMat
    );
    bar.rotation.z = Math.PI / 2;
    bar.scale.set(0.9, 1.0, 0.72);
    brow.add(bar);
    headPivot.add(brow);
    return brow;
  };
  const leftBrow = buildBrow(1);
  const rightBrow = buildBrow(-1);

  // Rounded tiger ears with authentic black back & crisp white eye-spots
  const buildTigerEar = (side: 1 | -1) => {
    const ear = new THREE.Group();
    ear.position.set(side * 0.205, 0.185, -0.01);
    ear.rotation.z = -side * 0.34;
    const outer = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.082, 14, 12)),
      orangeMat
    );
    outer.scale.set(0.95, 1.0, 0.54);
    ear.add(outer);

    const blackBack = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.075, 12, 10)),
      stripeMat
    );
    blackBack.scale.set(0.92, 0.96, 0.44);
    blackBack.position.set(0, 0.012, -0.026);
    ear.add(blackBack);

    const whiteSpot = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.036, 10, 8)),
      creamMat
    );
    whiteSpot.scale.set(1.0, 0.85, 0.35);
    whiteSpot.position.set(0, 0.018, -0.056);
    ear.add(whiteSpot);

    const inner = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.055, 12, 10)),
      creamMat
    );
    inner.scale.set(0.84, 0.86, 0.32);
    inner.position.set(0, -0.005, 0.032);
    ear.add(inner);

    headPivot.add(ear);
    return ear;
  };
  const leftEarPivot = buildTigerEar(1);
  const rightEarPivot = buildTigerEar(-1);

  // Long sinuous 2-stage striped black-tipped tiger tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.04, -0.56);
  bodyPivot.add(tailPivot);

  const tailSeg1 = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(0.042, 0.052, 0.42, 10)),
    orangeMat
  );
  tailSeg1.rotation.x = Math.PI / 2;
  tailSeg1.position.set(0, 0, -0.2);
  tailSeg1.castShadow = true;
  tailPivot.add(tailSeg1);

  for (const tz of [-0.1, -0.24, -0.36]) {
    const band = new THREE.Mesh(
      t.geo(new THREE.TorusGeometry(0.046, 0.011, 6, 12)),
      stripeMat
    );
    band.position.set(0, 0, tz);
    tailPivot.add(band);
  }

  const tailTipPivot = new THREE.Group();
  tailTipPivot.position.set(0, 0, -0.4);
  tailPivot.add(tailTipPivot);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.06, -0.22),
    new THREE.Vector3(0, 0.22, -0.38),
  ]);
  tailTipPivot.add(
    new THREE.Mesh(t.geo(new THREE.TubeGeometry(tailCurve, 12, 0.038, 10, false)), orangeMat)
  );
  const tailTip = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.042, 10, 8)),
    stripeMat
  );
  tailTip.scale.set(0.95, 0.95, 1.45);
  tailTip.position.set(0, 0.22, -0.39);
  tailTipPivot.add(tailTip);

  // 4 heavy muscular tiger legs flush precisely at y = 0.00!
  // bodyPivot(0.58) + hip(-0.12) + knee(-0.22) + paw(-0.183 - 0.057) = 0.000
  const makeTigerLeg = (x: number, z: number): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(x, -0.12, z);
    bodyPivot.add(hip);

    const upper = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.095, 0.12, 6, 12)),
      orangeMat
    );
    upper.position.y = -0.1;
    upper.castShadow = true;
    hip.add(upper);

    const band = new THREE.Mesh(
      t.geo(new THREE.TorusGeometry(0.092, 0.015, 6, 12)),
      stripeMat
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.11;
    hip.add(band);

    const knee = new THREE.Group();
    knee.position.set(0, -0.22, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.075, 0.11, 6, 12)),
      orangeMat
    );
    lower.position.y = -0.095;
    lower.castShadow = true;
    knee.add(lower);

    const band2 = new THREE.Mesh(
      t.geo(new THREE.TorusGeometry(0.073, 0.012, 6, 12)),
      stripeMat
    );
    band2.rotation.x = Math.PI / 2;
    band2.position.y = -0.09;
    knee.add(band2);

    const paw = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.092, 14, 12)),
      creamMat
    );
    paw.scale.set(1.12, 0.62, 1.32);
    paw.position.set(0, -0.183, 0.042);
    paw.castShadow = true;
    knee.add(paw);

    // Subtle dark retracted-claw toe accents
    for (const tx of [-0.05, 0, 0.05]) {
      const toe = new THREE.Mesh(
        t.geo(new THREE.ConeGeometry(0.014, 0.045, 6)),
        stripeMat
      );
      toe.rotation.x = Math.PI * 0.56;
      toe.position.set(tx, -0.215, 0.155);
      knee.add(toe);
    }

    return { hip, knee };
  };

  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeTigerLeg(0.22, 0.34),
    makeTigerLeg(-0.22, 0.34),
    makeTigerLeg(0.21, -0.34),
    makeTigerLeg(-0.21, -0.34),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.08, 0.36);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, 1);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    const brow = pose.browIntensity ?? 0.85;
    leftBrow.position.y = 0.12 - brow * 0.032;
    leftBrow.rotation.z = -0.18 - brow * 0.28;
    rightBrow.position.y = 0.12 - brow * 0.032;
    rightBrow.rotation.z = 0.18 + brow * 0.28;

    jawPivot.rotation.x = pose.jawOpen ?? 0.04;

    leftEarPivot.rotation.z = -0.34 + pose.earFlapL;
    rightEarPivot.rotation.z = 0.34 + pose.earFlapR;
    leftEyePivot.scale.set(pose.pupilScaleX ?? 1, pose.blinkScale, 1);
    rightEyePivot.scale.set(pose.pupilScaleX ?? 1, pose.blinkScale, 1);

    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);
    tailTipPivot.rotation.y = pose.tailTipSwingY ?? 0;

    for (let i = 0; i < 4; i += 1) {
      legs[i].hip.rotation.x = pose.legs[i].hipPitchX;
      legs[i].knee.rotation.x = pose.legs[i].kneePitchX;
    }

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.position.set(pose.sideOffset, 0.016, pose.forwardOffset);
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.68 * sScale;
  };

  return {
    characterId: "wildlife_tiger",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

/**
 * Builds an iconic stylized Pixar/3D ambush Crocodile (`wildlife_crocodile`)
 * with mossy-olive armored scale texture, raised dorsal scute ridge rows,
 * intense forward-staring hooded golden vertical-slit eyes, broad beveled snout
 * with interlocking ivory teeth, hinged lower jaw, splayed clawed legs flush on y = 0,
 * and a 2-stage sinuous paddle tail.
 */
export function buildPixarCrocodileRig(maxAnisotropy = 4): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_crocodile_root";

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: t.tex(createSoftGroundShadowTexture()),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  const shadowMesh = new THREE.Mesh(
    t.geo(new THREE.PlaneGeometry(1.75, 2.75)),
    shadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, 0.014, -0.15);
  root.add(shadowMesh);

  const scaleTex = t.tex(createCrocodileScaleTexture(maxAnisotropy));
  const skinMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: scaleTex,
      roughness: 0.56,
      metalness: 0.08,
    })
  );
  const scuteMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x1b3019,
      roughness: 0.42,
      metalness: 0.14,
    })
  );
  const bellyMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xcbc08c,
      roughness: 0.72,
      metalness: 0.02,
    })
  );
  const toothMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xf9f3e3,
      roughness: 0.25,
      metalness: 0.06,
    })
  );
  const mouthMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xc96b6b,
      roughness: 0.58,
      metalness: 0.02,
    })
  );
  const clawMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x2a241d,
      roughness: 0.34,
      metalness: 0.12,
    })
  );
  const eyeTex = t.tex(createPredatorEyeTexture("#facc15", "#fef08a", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.05,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      emissive: 0x3b3004,
      emissiveIntensity: 0.4,
    })
  );

  // Ultra-low armored ambush stance: bodyPivot at y = 0.27
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.27;
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  const torso = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.32, 24, 18)),
    skinMat
  );
  torso.scale.set(1.18, 0.62, 1.85);
  torso.castShadow = true;
  torso.receiveShadow = true;
  breathGroup.add(torso);

  const belly = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.28, 18, 14)),
    bellyMat
  );
  belly.scale.set(1.12, 0.44, 1.8);
  belly.position.set(0, -0.09, 0.0);
  breathGroup.add(belly);

  // Twin parallel rows of iconic raised armored dorsal osteoderm scutes
  const scuteGeo = t.geo(new THREE.ConeGeometry(0.058, 0.11, 5));
  for (let i = 0; i < 6; i += 1) {
    const z = 0.36 - i * 0.145;
    const hScale = 0.85 + Math.sin((i / 5) * Math.PI) * 0.38;
    for (const side of [-1, 1] as const) {
      const sc = new THREE.Mesh(scuteGeo, scuteMat);
      sc.scale.set(0.82, hScale, 1.35);
      sc.position.set(side * 0.125, 0.165, z);
      sc.castShadow = true;
      breathGroup.add(sc);
    }
  }

  // Thick armored neck & wide fierce Pixar crocodile skull
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.02, 0.5);
  bodyPivot.add(neckPivot);

  const neckPlate = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.22, 16, 12)),
    skinMat
  );
  neckPlate.scale.set(1.22, 0.64, 0.92);
  neckPlate.position.set(0, 0.01, 0.06);
  neckPlate.castShadow = true;
  neckPivot.add(neckPlate);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.01, 0.16);
  neckPivot.add(headPivot);

  // Broad armored cranium deck
  const skull = new THREE.Mesh(
    t.geo(new THREE.BoxGeometry(0.46, 0.17, 0.36)),
    skinMat
  );
  skull.position.set(0, 0.03, 0.1);
  skull.castShadow = true;
  headPivot.add(skull);

  // Long tapered beveled upper snout (ExtrudeGeometry silhouette)
  const snoutShape = new THREE.Shape();
  snoutShape.moveTo(-0.22, 0);
  snoutShape.lineTo(-0.15, 0.42);
  snoutShape.quadraticCurveTo(0, 0.56, 0.15, 0.42);
  snoutShape.lineTo(0.22, 0);
  snoutShape.closePath();
  const snoutGeo = t.geo(
    new THREE.ExtrudeGeometry(snoutShape, {
      depth: 0.095,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 2,
    })
  );
  snoutGeo.rotateX(Math.PI / 2);
  const upperSnout = new THREE.Mesh(snoutGeo, skinMat);
  upperSnout.position.set(0, 0.075, 0.22);
  upperSnout.castShadow = true;
  headPivot.add(upperSnout);

  // Iconic raised nostril bumps at tip of snout
  for (const side of [-1, 1] as const) {
    const nostrilBump = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.044, 10, 8)),
      scuteMat
    );
    nostrilBump.scale.set(1.0, 0.72, 1.15);
    nostrilBump.position.set(side * 0.068, 0.088, 0.66);
    headPivot.add(nostrilBump);
  }

  // Row of pearly interlocking ivory upper teeth pointing down
  const toothGeo = t.geo(new THREE.ConeGeometry(0.017, 0.056, 6));
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 6; i += 1) {
      const z = 0.28 + i * 0.07;
      const x = side * (0.18 - i * 0.014);
      const tMesh = new THREE.Mesh(toothGeo, toothMat);
      tMesh.rotation.x = Math.PI;
      tMesh.scale.setScalar(i === 2 ? 1.25 : 0.92);
      tMesh.position.set(x, -0.042, z);
      headPivot.add(tMesh);
    }
  }

  // Articulated hinged lower jaw with interlocking ivory lower teeth & coral tongue!
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.032, 0.14);
  headPivot.add(jawPivot);

  const lJawGeo = t.geo(
    new THREE.ExtrudeGeometry(snoutShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.014,
      bevelSegments: 2,
    })
  );
  lJawGeo.rotateX(Math.PI / 2);
  const lowerJaw = new THREE.Mesh(lJawGeo, bellyMat);
  lowerJaw.scale.set(0.92, 0.92, 0.96);
  lowerJaw.position.set(0, 0.012, 0.08);
  jawPivot.add(lowerJaw);

  const tongue = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.11, 12, 10)),
    mouthMat
  );
  tongue.scale.set(0.9, 0.22, 2.1);
  tongue.position.set(0, 0.018, 0.28);
  jawPivot.add(tongue);

  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 5; i += 1) {
      const z = 0.18 + i * 0.072;
      const x = side * (0.155 - i * 0.012);
      const lt = new THREE.Mesh(toothGeo, toothMat);
      lt.scale.setScalar(i === 3 ? 1.2 : 0.85);
      lt.position.set(x, 0.038, z);
      jawPivot.add(lt);
    }
  }

  // Raised armored eye turrets with hooded fierce brows staring dead straight forward!
  const eyeGeo = t.geo(new THREE.SphereGeometry(0.062, 18, 14));
  const buildCrocEye = (side: 1 | -1) => {
    const turret = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.088, 14, 12)),
      scuteMat
    );
    turret.scale.set(0.95, 0.9, 1.35);
    turret.position.set(side * 0.155, 0.132, 0.15);
    headPivot.add(turret);

    const eyePivot = new THREE.Group();
    eyePivot.position.set(side * 0.155, 0.136, 0.205);
    eyePivot.rotation.y = side * 0.04;
    const eyeMesh = new THREE.Mesh(eyeGeo, eyeMat);
    eyeMesh.rotation.y = -Math.PI / 2;
    eyePivot.add(eyeMesh);
    headPivot.add(eyePivot);

    const brow = new THREE.Group();
    brow.position.set(side * 0.155, 0.195, 0.215);
    const bar = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.024, 0.095, 4, 8)),
      scuteMat
    );
    bar.rotation.z = Math.PI / 2;
    bar.scale.set(0.85, 1.0, 0.95);
    brow.add(bar);
    headPivot.add(brow);

    return { eyePivot, brow };
  };
  const leftCrocEye = buildCrocEye(1);
  const rightCrocEye = buildCrocEye(-1);
  const leftEyePivot = leftCrocEye.eyePivot;
  const rightEyePivot = rightCrocEye.eyePivot;
  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();

  // Long 2-stage muscular serrated paddle tail!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.01, -0.52);
  bodyPivot.add(tailPivot);

  const tailBase = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(0.145, 0.24, 0.62, 12)),
    skinMat
  );
  tailBase.rotation.x = Math.PI / 2;
  tailBase.scale.set(1.0, 1.0, 0.66);
  tailBase.position.set(0, 0, -0.28);
  tailBase.castShadow = true;
  tailPivot.add(tailBase);

  for (let i = 0; i < 3; i += 1) {
    const fin = new THREE.Mesh(scuteGeo, scuteMat);
    fin.scale.set(0.65, 1.0, 1.5);
    fin.position.set(0, 0.14 - i * 0.018, -0.14 - i * 0.18);
    tailPivot.add(fin);
  }

  const tailTipPivot = new THREE.Group();
  tailTipPivot.position.set(0, -0.01, -0.56);
  tailPivot.add(tailTipPivot);

  const tailBlade = new THREE.Mesh(
    t.geo(new THREE.ConeGeometry(0.135, 0.85, 10)),
    skinMat
  );
  tailBlade.rotation.x = -Math.PI / 2;
  tailBlade.scale.set(0.55, 1.0, 0.92);
  tailBlade.position.set(0, 0, -0.4);
  tailBlade.castShadow = true;
  tailTipPivot.add(tailBlade);

  for (let i = 0; i < 4; i += 1) {
    const crest = new THREE.Mesh(scuteGeo, scuteMat);
    crest.scale.set(0.45, 1.0 - i * 0.14, 1.35);
    crest.position.set(0, 0.11 - i * 0.018, -0.12 - i * 0.18);
    tailTipPivot.add(crest);
  }

  // 4 splayed armored reptile legs grounded precisely flush at y = 0.00!
  // bodyPivot(0.27) + hip(-0.05) + knee(-0.06) + foot(-0.118 - 0.042) = 0.000
  const makeCrocLeg = (side: 1 | -1, z: number): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.3, -0.05, z);
    bodyPivot.add(hip);

    const upper = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.072, 0.1, 6, 10)),
      skinMat
    );
    upper.rotation.z = side * 1.15;
    upper.position.set(side * 0.065, -0.025, 0);
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(side * 0.11, -0.06, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.062, 0.08, 6, 10)),
      skinMat
    );
    lower.rotation.z = side * 0.25;
    lower.position.set(side * 0.022, -0.055, 0);
    lower.castShadow = true;
    knee.add(lower);

    const foot = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.095, 12, 10)),
      scuteMat
    );
    foot.scale.set(1.25, 0.45, 1.45);
    foot.position.set(side * 0.04, -0.118, 0.032);
    foot.castShadow = true;
    knee.add(foot);

    for (let c = -1; c <= 1; c += 1) {
      const claw = new THREE.Mesh(
        t.geo(new THREE.ConeGeometry(0.014, 0.052, 6)),
        clawMat
      );
      claw.rotation.x = Math.PI * 0.56;
      claw.position.set(side * 0.04 + c * 0.045, -0.14, 0.155);
      knee.add(claw);
    }

    return { hip, knee };
  };

  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeCrocLeg(1, 0.34),
    makeCrocLeg(-1, 0.34),
    makeCrocLeg(1, -0.34),
    makeCrocLeg(-1, -0.34),
  ];

  // Anchor near front snout tip for ambient ambush water ripples
  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.08, 0.66);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, 1);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    const brow = pose.browIntensity ?? 0.9;
    leftCrocEye.brow.position.y = 0.2 - brow * 0.025;
    leftCrocEye.brow.rotation.z = -0.16 - brow * 0.24;
    rightCrocEye.brow.position.y = 0.2 - brow * 0.025;
    rightCrocEye.brow.rotation.z = 0.16 + brow * 0.24;

    jawPivot.rotation.x = pose.jawOpen ?? 0.04;

    leftEyePivot.scale.set(pose.pupilScaleX ?? 1, pose.blinkScale, 1);
    rightEyePivot.scale.set(pose.pupilScaleX ?? 1, pose.blinkScale, 1);

    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);
    tailTipPivot.rotation.y = pose.tailTipSwingY ?? 0;

    for (let i = 0; i < 4; i += 1) {
      legs[i].hip.rotation.x = pose.legs[i].hipPitchX;
      legs[i].knee.rotation.x = pose.legs[i].kneePitchX;
    }

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.position.set(pose.sideOffset, 0.014, pose.forwardOffset - 0.15);
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.68 * sScale;
  };

  return {
    characterId: "wildlife_crocodile",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

function createMuntjacCoatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Rich warm reddish-chestnut forest barking deer (ឈ្លូស) coat fading to cream belly
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#7c2d12");
    grad.addColorStop(0.45, "#b44a22");
    grad.addColorStop(0.78, "#d97b48");
    grad.addColorStop(1, "#f7e8d2");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle fine silky fur sheen flecks
    ctx.fillStyle = "rgba(255, 232, 204, 0.14)";
    for (let i = 0; i < 640; i += 1) {
      ctx.fillRect((i * 71) % 512, (i * 43) % 256, 4.5, 1.3);
    }
    // Delicate dorsal spine darkening
    const spine = ctx.createLinearGradient(0, 0, 0, 42);
    spine.addColorStop(0, "rgba(48, 18, 8, 0.45)");
    spine.addColorStop(1, "rgba(48, 18, 8, 0)");
    ctx.fillStyle = spine;
    ctx.fillRect(0, 0, 512, 42);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createRabbitFurTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Earthy wild forest hare speckled agouti coat
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#8f6948");
    grad.addColorStop(0.5, "#b88e64");
    grad.addColorStop(0.84, "#dcc09b");
    grad.addColorStop(1, "#f8efe2");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Soft agouti fur speckle ticks
    for (let i = 0; i < 880; i += 1) {
      const x = (i * 83) % 512;
      const y = (i * 37) % 220;
      ctx.fillStyle =
        i % 3 === 0 ? "rgba(62, 42, 26, 0.22)" : "rgba(255, 244, 224, 0.2)";
      ctx.fillRect(x, y, 4, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Builds an expressive Pixar/3D style forest barking deer / muntjac (`wildlife_muntjac`, ឈ្លូស)
 * with russet-chestnut coat, dark V-shaped forehead markings, compact curved antlers,
 * independently swiveling large pink-lined ears, white-underside alarm tail, and hooves flush on y = 0.
 */
export function buildPixarMuntjacRig(maxAnisotropy = 4): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_muntjac_root";

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: t.tex(createSoftGroundShadowTexture()),
      transparent: true,
      opacity: 0.66,
      depthWrite: false,
    })
  );
  const shadowMesh = new THREE.Mesh(
    t.geo(new THREE.PlaneGeometry(1.15, 1.48)),
    shadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.016;
  root.add(shadowMesh);

  const coatTex = t.tex(createMuntjacCoatTexture(maxAnisotropy));
  const coatMat = t.mat(
    new THREE.MeshStandardMaterial({ map: coatTex, roughness: 0.82, metalness: 0.02 })
  );
  const russetMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xb44c22, roughness: 0.8, metalness: 0.02 })
  );
  const darkMarkMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0x2c160c, roughness: 0.82, metalness: 0.02 })
  );
  const creamMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xf9efe0, roughness: 0.86, metalness: 0.0 })
  );
  const earInnerMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xeba9a0, roughness: 0.84, metalness: 0.0 })
  );
  const noseMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0x241916,
      roughness: 0.18,
      metalness: 0.06,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
    })
  );
  const hoofMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0x261d19, roughness: 0.36, metalness: 0.08 })
  );
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#7c4319", "#2c1406", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.07,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    })
  );

  // Sleek body pivot at y = 0.62 -> hooves land flush at y = 0.000!
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.62;
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  const torso = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.26, 22, 18)),
    coatMat
  );
  torso.scale.set(0.84, 0.86, 1.54);
  torso.castShadow = true;
  breathGroup.add(torso);

  const chest = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.18, 16, 14)),
    creamMat
  );
  chest.scale.set(0.82, 0.94, 0.86);
  chest.position.set(0, -0.02, 0.28);
  breathGroup.add(chest);

  const belly = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.2, 14, 12)),
    creamMat
  );
  belly.scale.set(0.76, 0.56, 1.32);
  belly.position.set(0, -0.12, 0);
  breathGroup.add(belly);

  // Cute short white-underside alarm flag tail (pops upright when fleeing!)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.1, -0.39);
  bodyPivot.add(tailPivot);

  const tailOuter = new THREE.Mesh(
    t.geo(new THREE.ConeGeometry(0.068, 0.22, 10)),
    russetMat
  );
  tailOuter.rotation.x = -Math.PI * 0.62;
  tailOuter.position.set(0, -0.04, -0.08);
  tailPivot.add(tailOuter);

  const tailWhite = new THREE.Mesh(
    t.geo(new THREE.ConeGeometry(0.056, 0.19, 10)),
    creamMat
  );
  tailWhite.rotation.x = -Math.PI * 0.62;
  tailWhite.position.set(0, -0.065, -0.06);
  tailPivot.add(tailWhite);

  // Graceful alert neck & head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.12, 0.31);
  bodyPivot.add(neckPivot);

  const neckMesh = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(0.095, 0.135, 0.38, 14)),
    russetMat
  );
  neckMesh.position.set(0, 0.16, 0.08);
  neckMesh.rotation.x = 0.34;
  neckMesh.castShadow = true;
  neckPivot.add(neckMesh);

  const neckCream = new THREE.Mesh(
    t.geo(new THREE.CapsuleGeometry(0.06, 0.22, 6, 10)),
    creamMat
  );
  neckCream.position.set(0, 0.15, 0.155);
  neckCream.rotation.x = 0.32;
  neckPivot.add(neckCream);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.34, 0.15);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.165, 20, 16)),
    russetMat
  );
  cranium.scale.set(0.92, 0.9, 1.08);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Authentic dark V-shaped muntjac facial rib markings!
  for (const side of [-1, 1] as const) {
    const vStripe = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.015, 0.11, 4, 6)),
      darkMarkMat
    );
    vStripe.position.set(side * 0.055, 0.095, 0.13);
    vStripe.rotation.z = -side * 0.36;
    vStripe.rotation.x = 0.72;
    headPivot.add(vStripe);
  }

  const muzzle = new THREE.Mesh(
    t.geo(new THREE.CapsuleGeometry(0.072, 0.13, 6, 12)),
    russetMat
  );
  muzzle.rotation.x = Math.PI / 2 + 0.16;
  muzzle.scale.set(0.9, 1.0, 0.85);
  muzzle.position.set(0, -0.02, 0.18);
  headPivot.add(muzzle);

  const muzzleChin = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.062, 12, 10)),
    creamMat
  );
  muzzleChin.position.set(0, -0.058, 0.19);
  headPivot.add(muzzleChin);

  const nosePivot = new THREE.Group();
  nosePivot.position.set(0, -0.022, 0.275);
  const nose = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.04, 12, 10)),
    noseMat
  );
  nose.scale.set(1.18, 0.82, 0.88);
  nosePivot.add(nose);
  headPivot.add(nosePivot);

  // Big bright alert Pixar eyes (rotated -PI/2 so pupils lock forward along +Z!)
  const eyeGeo = t.geo(new THREE.SphereGeometry(0.048, 16, 14));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(0.105, 0.06, 0.115);
  leftEyePivot.rotation.y = 0.34;
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.rotation.y = -Math.PI / 2;
  leftEyePivot.add(eyeL);
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(-0.105, 0.06, 0.115);
  rightEyePivot.rotation.y = -0.34;
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.rotation.y = -Math.PI / 2;
  rightEyePivot.add(eyeR);
  headPivot.add(rightEyePivot);

  // Large expressive swiveling muntjac ears!
  const buildMuntjacEar = (side: 1 | -1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.115, 0.135, -0.02);
    const outer = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.088, 14, 12)),
      russetMat
    );
    outer.scale.set(0.56, 1.55, 0.28);
    outer.position.set(0, 0.11, 0);
    pivot.add(outer);
    const inner = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.065, 12, 10)),
      earInnerMat
    );
    inner.scale.set(0.45, 1.32, 0.18);
    inner.position.set(0, 0.105, 0.022);
    pivot.add(inner);
    headPivot.add(pivot);
    return pivot;
  };
  const leftEarPivot = buildMuntjacEar(1);
  const rightEarPivot = buildMuntjacEar(-1);

  // Signature short compact curved barking-deer antlers
  for (const side of [-1, 1] as const) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.056, 0.145, 0.02),
      new THREE.Vector3(side * 0.082, 0.245, 0.0),
      new THREE.Vector3(side * 0.068, 0.305, -0.03),
    ]);
    headPivot.add(
      new THREE.Mesh(
        t.geo(new THREE.TubeGeometry(curve, 10, 0.014, 7, false)),
        darkMarkMat
      )
    );
  }

  // 4 slender legs flush at y = 0.000! (0.62 - 0.10 - 0.26 - 0.26 = 0.000)
  const buildMuntjacLeg = (x: number, z: number): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(x, -0.1, z);
    bodyPivot.add(hip);

    const upper = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(0.058, 0.04, 0.27, 10)),
      russetMat
    );
    upper.position.y = -0.13;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.26, 0);
    hip.add(knee);

    const jointBall = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.038, 10, 8)),
      russetMat
    );
    knee.add(jointBall);

    const lower = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(0.036, 0.028, 0.22, 10)),
      russetMat
    );
    lower.position.y = -0.11;
    lower.castShadow = true;
    knee.add(lower);

    const hoof = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(0.032, 0.04, 0.06, 10)),
      hoofMat
    );
    hoof.position.set(0, -0.23, 0.012);
    knee.add(hoof);

    return { hip, knee };
  };

  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    buildMuntjacLeg(0.125, 0.25),
    buildMuntjacLeg(-0.125, 0.25),
    buildMuntjacLeg(0.13, -0.26),
    buildMuntjacLeg(-0.13, -0.26),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.06, 0.27);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, 1);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    leftEarPivot.rotation.set(pose.earPitchL ?? 0.25, 0, -0.34 + pose.earFlapL);
    rightEarPivot.rotation.set(pose.earPitchR ?? 0.25, 0, 0.34 + pose.earFlapR);
    nosePivot.position.y = -0.022 + (pose.noseTwitch ?? 0);

    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;
    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);

    for (let i = 0; i < 4; i += 1) {
      legs[i].hip.rotation.x = pose.legs[i].hipPitchX;
      legs[i].knee.rotation.x = pose.legs[i].kneePitchX;
    }

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.position.set(pose.sideOffset, 0.016, pose.forwardOffset);
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.62 * sScale;
  };

  return {
    characterId: "wildlife_muntjac",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

/**
 * Builds an adorable articulated Pixar/3D wild forest Rabbit (`wildlife_rabbit`, ទន្សាយព្រៃ)
 * with speckled golden-cinnamon agouti coat, ultra-long pink-lined ears that perk bolt upright
 * or stream flat back while hopping away, twitching pink button nose, oversized hind feet
 * flush on y = 0, and fluffy white cotton-puff tail.
 */
export function buildPixarRabbitRig(maxAnisotropy = 4): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_rabbit_root";

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: t.tex(createSoftGroundShadowTexture()),
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    })
  );
  const shadowMesh = new THREE.Mesh(
    t.geo(new THREE.PlaneGeometry(1.05, 1.25)),
    shadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const furTex = t.tex(createRabbitFurTexture(maxAnisotropy));
  const furMat = t.mat(
    new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.86, metalness: 0.01 })
  );
  const warmMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xb98e62, roughness: 0.84, metalness: 0.01 })
  );
  const creamMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xfbf4ea, roughness: 0.9, metalness: 0.0 })
  );
  const pinkMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xf0a6b2, roughness: 0.56, metalness: 0.02 })
  );
  const whiskerMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xfdf7ef }));
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#5c3518", "#1d0f07", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.06,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    })
  );

  // Body pivot at y = 0.36 so front paws & oversized hind feet land flush at y = 0.000!
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.36;
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  const torso = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.24, 22, 18)),
    furMat
  );
  torso.scale.set(0.96, 0.92, 1.3);
  torso.castShadow = true;
  breathGroup.add(torso);

  const rump = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.22, 18, 16)),
    furMat
  );
  rump.scale.set(1.02, 0.98, 1.0);
  rump.position.set(0, -0.02, -0.15);
  rump.castShadow = true;
  breathGroup.add(rump);

  const chestFluff = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.175, 16, 14)),
    creamMat
  );
  chestFluff.scale.set(0.95, 0.92, 0.72);
  chestFluff.position.set(0, -0.02, 0.22);
  breathGroup.add(chestFluff);

  // Fluffy snow-white cotton-puff tail!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.02, -0.34);
  const puff = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.115, 14, 12)),
    creamMat
  );
  puff.position.set(0, 0.03, -0.05);
  puff.castShadow = true;
  tailPivot.add(puff);
  bodyPivot.add(tailPivot);

  // Neck & adorable chubby-cheeked Pixar rabbit head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.12, 0.2);
  bodyPivot.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.1, 0.06);
  neckPivot.add(headPivot);

  const skull = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.2, 22, 18)),
    warmMat
  );
  skull.scale.set(1.04, 0.95, 1.08);
  skull.castShadow = true;
  headPivot.add(skull);

  for (const side of [-1, 1] as const) {
    const cheek = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.1, 14, 12)),
      creamMat
    );
    cheek.scale.set(1.08, 0.84, 0.92);
    cheek.position.set(side * 0.115, -0.045, 0.11);
    headPivot.add(cheek);
  }

  const muzzle = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.082, 14, 12)),
    creamMat
  );
  muzzle.scale.set(1.12, 0.8, 0.95);
  muzzle.position.set(0, -0.04, 0.19);
  headPivot.add(muzzle);

  // Cute twitching pink button nose!
  const nosePivot = new THREE.Group();
  nosePivot.position.set(0, -0.015, 0.265);
  const nose = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.03, 12, 10)),
    pinkMat
  );
  nose.scale.set(1.25, 0.85, 0.82);
  nosePivot.add(nose);
  headPivot.add(nosePivot);

  // Whiskers
  const whiskGeo = t.geo(new THREE.CylinderGeometry(0.0025, 0.0015, 0.16, 4));
  whiskGeo.rotateZ(Math.PI / 2);
  for (const side of [-1, 1] as const) {
    for (const ang of [-0.14, 0.06]) {
      const w = new THREE.Mesh(whiskGeo, whiskerMat);
      w.position.set(side * 0.13, -0.035 + ang * 0.08, 0.22);
      w.rotation.z = side * ang;
      w.rotation.y = -side * 0.24;
      headPivot.add(w);
    }
  }

  // Big bright curious Pixar eyes (rotated -PI/2 so pupils face forward +Z!)
  const eyeGeo = t.geo(new THREE.SphereGeometry(0.056, 18, 14));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(0.112, 0.048, 0.155);
  leftEyePivot.rotation.y = 0.28;
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.rotation.y = -Math.PI / 2;
  leftEyePivot.add(eyeL);
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(-0.112, 0.048, 0.155);
  rightEyePivot.rotation.y = -0.28;
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.rotation.y = -Math.PI / 2;
  rightEyePivot.add(eyeR);
  headPivot.add(rightEyePivot);

  // Iconic ULTRA-LONG velvety pink-lined rabbit ears (perk straight up or stream flat back!)
  const buildRabbitEar = (side: 1 | -1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.088, 0.145, -0.02);
    const outer = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.092, 16, 14)),
      warmMat
    );
    outer.scale.set(0.58, 2.38, 0.28);
    outer.position.set(0, 0.215, 0);
    outer.castShadow = true;
    pivot.add(outer);
    const inner = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.068, 14, 12)),
      pinkMat
    );
    inner.scale.set(0.46, 2.0, 0.16);
    inner.position.set(0, 0.205, 0.022);
    pivot.add(inner);
    headPivot.add(pivot);
    return pivot;
  };
  const leftEarPivot = buildRabbitEar(1);
  const rightEarPivot = buildRabbitEar(-1);

  // Front delicate paws (0.36 - 0.06 - 0.14 - 0.16 = 0.000!)
  const makeFrontPaw = (x: number): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(x, -0.06, 0.17);
    bodyPivot.add(hip);

    const upper = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.048, 0.09, 6, 10)),
      warmMat
    );
    upper.position.y = -0.065;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.14, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.04, 0.07, 6, 10)),
      creamMat
    );
    lower.position.y = -0.055;
    knee.add(lower);

    const paw = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.055, 10, 8)),
      creamMat
    );
    paw.scale.set(1.05, 0.72, 1.35);
    paw.position.set(0, -0.12, 0.025);
    paw.castShadow = true;
    knee.add(paw);

    return { hip, knee };
  };

  // Oversized powerful hind bunny feet (0.36 - 0.06 - 0.16 - 0.14 = 0.000!)
  const makeHindLeg = (x: number): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(x, -0.06, -0.14);
    bodyPivot.add(hip);

    const thigh = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.115, 14, 12)),
      warmMat
    );
    thigh.scale.set(0.82, 1.08, 1.25);
    thigh.position.set(0, -0.05, -0.01);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.16, 0);
    hip.add(knee);

    const longFoot = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.065, 12, 10)),
      creamMat
    );
    longFoot.scale.set(1.0, 0.55, 2.3);
    longFoot.position.set(0, -0.104, 0.085);
    longFoot.castShadow = true;
    knee.add(longFoot);

    return { hip, knee };
  };

  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeFrontPaw(0.11),
    makeFrontPaw(-0.11),
    makeHindLeg(0.155),
    makeHindLeg(-0.155),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.03, 0.26);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    leftEarPivot.rotation.set(pose.earPitchL ?? 0.3, 0, -0.16 + pose.earFlapL);
    rightEarPivot.rotation.set(pose.earPitchR ?? 0.3, 0, 0.16 + pose.earFlapR);
    nosePivot.position.y = -0.015 + (pose.noseTwitch ?? 0);

    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;
    tailPivot.rotation.set(pose.tailLiftX * 0.4, pose.tailSwingY, 0);

    for (let i = 0; i < 4; i += 1) {
      legs[i].hip.rotation.x = pose.legs[i].hipPitchX;
      legs[i].knee.rotation.x = pose.legs[i].kneePitchX;
    }

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.position.set(pose.sideOffset, 0.015, pose.forwardOffset);
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.58 * sScale;
  };

  return {
    characterId: "wildlife_rabbit",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

function createWolfCoatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Sleek silver-slate back blending into misty cream-white belly
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#334155");
    grad.addColorStop(0.28, "#64748b");
    grad.addColorStop(0.62, "#94a3b8");
    grad.addColorStop(0.84, "#cbd5e1");
    grad.addColorStop(1, "#f1f5f9");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle layered silver & charcoal fur strokes
    for (let i = 0; i < 820; i += 1) {
      const x = (i * 89) % 512;
      const y = (i * 53) % 256;
      ctx.fillStyle =
        i % 3 === 0 ? "rgba(30,41,59,0.22)" : "rgba(241,245,249,0.2)";
      ctx.fillRect(x, y, 7, 1.8);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createBearFurTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Rich warm cocoa-chestnut grizzly fur with golden highlights
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#3e2214");
    grad.addColorStop(0.38, "#5c331c");
    grad.addColorStop(0.75, "#7c4727");
    grad.addColorStop(1, "#9a603a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Plush curly fur mottling strokes
    for (let i = 0; i < 900; i += 1) {
      const x = (i * 73) % 512;
      const y = (i * 41) % 256;
      ctx.fillStyle =
        i % 4 === 0
          ? "rgba(217,155,82,0.16)"
          : "rgba(34,16,8,0.24)";
      ctx.fillRect(x, y, 6, 2.2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Expressive Pixar-style 3D Lone Grey Wolf rig.
 * Grounded paws flush at y = 0.000 (bodyPivot y = 0.68), bushy two-segment tail,
 * silver-white chest ruff, pointed ears, glowing amber-gold forward-facing eyes,
 * and hinged lower jaw for quiet contemplative howl-sighs.
 */
function buildPixarWolfRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const shadowTex = t.tex(createSoftGroundShadowTexture());
  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
    })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.55, 1.95)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const coatTex = t.tex(createWolfCoatTexture(maxAnisotropy));
  const coatMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: coatTex,
      roughness: 0.84,
      metalness: 0.04,
    })
  );
  const slateMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.82,
      metalness: 0.04,
    })
  );
  const ruffMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  const noseMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.25,
      metalness: 0.12,
    })
  );
  const innerEarMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xd6d3d1,
      roughness: 0.88,
    })
  );
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#f59e0b", "#78350f", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: eyeTex,
      roughness: 0.1,
      metalness: 0.05,
    })
  );
  const tongueMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xd97782,
      roughness: 0.52,
    })
  );

  // Body pivot centered cleanly above grounded paws (y = 0.68)
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.68, 0);
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  // Sleek wolf barrel torso
  const torso = new THREE.Mesh(
    t.geo(new THREE.CapsuleGeometry(0.24, 0.62, 10, 18)),
    coatMat
  );
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(0.96, 1.0, 1.04);
  torso.position.set(0, 0.03, -0.02);
  torso.castShadow = true;
  breathGroup.add(torso);

  // Fluffy cream-silver chest ruff mane
  const chestRuff = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.24, 16, 14)),
    ruffMat
  );
  chestRuff.scale.set(0.98, 1.15, 0.96);
  chestRuff.position.set(0, 0.04, 0.34);
  chestRuff.castShadow = true;
  breathGroup.add(chestRuff);

  // Neck & head hierarchy
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.14, 0.34);
  bodyPivot.add(neckPivot);

  const neck = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(0.145, 0.19, 0.34, 14)),
    coatMat
  );
  neck.position.set(0, 0.14, 0.07);
  neck.rotation.x = 0.36;
  neck.castShadow = true;
  neckPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.28, 0.14);
  neckPivot.add(headPivot);

  // Angular lupine cranium
  const cranium = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.185, 18, 16)),
    slateMat
  );
  cranium.scale.set(1.04, 0.94, 1.14);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Fluffy silver cheek ruffs framing wolf face
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.1, 10, 8)),
      ruffMat
    );
    cheek.scale.set(1.0, 0.72, 1.15);
    cheek.position.set(side * 0.16, -0.04, 0.04);
    cheek.rotation.z = side * -0.25;
    headPivot.add(cheek);
  }

  // Slender sculpted snout
  const snout = new THREE.Mesh(
    t.geo(new THREE.CapsuleGeometry(0.085, 0.19, 8, 12)),
    ruffMat
  );
  snout.rotation.x = Math.PI / 2;
  snout.scale.set(0.95, 1.0, 0.85);
  snout.position.set(0, -0.025, 0.22);
  snout.castShadow = true;
  headPivot.add(snout);

  const snoutBridge = new THREE.Mesh(
    t.geo(new THREE.BoxGeometry(0.1, 0.05, 0.19)),
    slateMat
  );
  snoutBridge.position.set(0, 0.032, 0.21);
  snoutBridge.rotation.x = 0.08;
  headPivot.add(snoutBridge);

  const nose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.046, 12, 10)), noseMat);
  nose.scale.set(1.15, 0.85, 0.95);
  nose.position.set(0, 0.005, 0.34);
  headPivot.add(nose);

  // Hinged lower jaw for gentle howl-sighs
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.072, 0.12);
  headPivot.add(jawPivot);
  const lowerJaw = new THREE.Mesh(
    t.geo(new THREE.CapsuleGeometry(0.056, 0.16, 6, 10)),
    ruffMat
  );
  lowerJaw.rotation.x = Math.PI / 2;
  lowerJaw.position.set(0, -0.015, 0.09);
  jawPivot.add(lowerJaw);
  const tongue = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.036, 8, 8)), tongueMat);
  tongue.scale.set(0.95, 0.35, 1.6);
  tongue.position.set(0, 0.01, 0.1);
  jawPivot.add(tongue);

  // Expressive forward-facing glowing amber eyes (rotated -PI/2 so pupil faces +Z)
  const makeEye = (x: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.052, 0.162);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.046, 14, 12)), eyeMat);
    eye.rotation.y = -Math.PI / 2;
    pivot.add(eye);
    headPivot.add(pivot);
    return pivot;
  };
  const leftEyePivot = makeEye(0.082);
  const rightEyePivot = makeEye(-0.082);

  // Pointed alert ears with fluffy cream inner fur
  const makeEar = (side: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.115, 0.14, 0.01);
    const outer = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.068, 0.21, 10)), slateMat);
    outer.position.y = 0.095;
    outer.castShadow = true;
    const inner = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.04, 0.14, 8)), innerEarMat);
    inner.position.set(0, 0.08, 0.03);
    pivot.add(outer, inner);
    headPivot.add(pivot);
    return pivot;
  };
  const leftEarPivot = makeEar(1);
  const rightEarPivot = makeEar(-1);

  // Bushy two-segment wolf tail with silver-white tip
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.08, -0.44);
  bodyPivot.add(tailPivot);
  const tailBase = new THREE.Mesh(
    t.geo(new THREE.CapsuleGeometry(0.085, 0.3, 8, 12)),
    slateMat
  );
  tailBase.rotation.x = Math.PI / 2 + 0.35;
  tailBase.position.set(0, -0.05, -0.17);
  tailBase.castShadow = true;
  tailPivot.add(tailBase);

  const tailTipPivot = new THREE.Group();
  tailTipPivot.position.set(0, -0.1, -0.34);
  tailPivot.add(tailTipPivot);
  const tailTip = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.09, 12, 10)),
    ruffMat
  );
  tailTip.scale.set(0.95, 0.95, 1.9);
  tailTip.position.set(0, -0.03, -0.14);
  tailTip.castShadow = true;
  tailTipPivot.add(tailTip);

  // Slender articulated wolf legs (0.68 - 0.04 - 0.32 - 0.32 = 0.000!)
  const makeLeg = (x: number, z: number, isBack: boolean): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(x, -0.04, z);
    bodyPivot.add(hip);

    const upper = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(isBack ? 0.082 : 0.068, 0.21, 8, 12)),
      coatMat
    );
    upper.position.y = -0.14;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.32, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.05, 0.21, 8, 10)),
      ruffMat
    );
    lower.position.y = -0.14;
    lower.castShadow = true;
    knee.add(lower);

    const paw = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.065, 10, 8)),
      ruffMat
    );
    paw.scale.set(1.0, 0.62, 1.38);
    paw.position.set(0, -0.28, 0.035);
    paw.castShadow = true;
    knee.add(paw);

    return { hip, knee };
  };

  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeLeg(0.14, 0.29, false),
    makeLeg(-0.14, 0.29, false),
    makeLeg(0.15, -0.31, true),
    makeLeg(-0.15, -0.31, true),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.02, 0.34);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);
    jawPivot.rotation.x = pose.jawOpen ?? 0.02;

    leftEarPivot.rotation.set(pose.earPitchL ?? 0.08, 0, -0.16 + pose.earFlapL);
    rightEarPivot.rotation.set(pose.earPitchR ?? 0.08, 0, 0.16 + pose.earFlapR);

    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;

    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);
    tailTipPivot.rotation.y = pose.tailTipSwingY ?? 0;

    for (let i = 0; i < 4; i += 1) {
      legs[i].hip.rotation.x = pose.legs[i].hipPitchX;
      legs[i].knee.rotation.x = pose.legs[i].kneePitchX;
    }

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.position.set(pose.sideOffset, 0.015, pose.forwardOffset);
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.62 * sScale;
  };

  return {
    characterId: "wildlife_wolf",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

/**
 * Lovable Pixar-style 3D Solitary Grizzly Bear rig.
 * Grounded thick paws flush at y = 0.000 (bodyPivot y = 0.72), plush rounded torso,
 * warm honey-tan muzzle, cup ears, soulful dark-chestnut eyes, ivory claws & stubby pom-tail.
 */
function buildPixarBearRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const shadowTex = t.tex(createSoftGroundShadowTexture());
  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.66,
    })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.9, 2.2)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const furTex = t.tex(createBearFurTexture(maxAnisotropy));
  const furMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: furTex,
      roughness: 0.9,
      metalness: 0.03,
    })
  );
  const darkFurMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x452616,
      roughness: 0.9,
      metalness: 0.03,
    })
  );
  const muzzleMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xd9a773,
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const noseMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0x1a1412,
      roughness: 0.28,
      metalness: 0.1,
    })
  );
  const clawMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xe7dec8,
      roughness: 0.45,
      metalness: 0.08,
    })
  );
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#92400e", "#2b1306", maxAnisotropy));
  const eyeMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: eyeTex,
      roughness: 0.1,
      metalness: 0.04,
    })
  );

  // Plump grounded bear body pivot (y = 0.72)
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.72, 0);
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  // Cozy broad grizzly barrel torso
  const torso = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.46, 20, 18)),
    furMat
  );
  torso.scale.set(1.06, 0.95, 1.32);
  torso.position.set(0, 0.06, -0.02);
  torso.castShadow = true;
  breathGroup.add(torso);

  // Characteristic grizzly shoulder hump
  const hump = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.32, 16, 14)),
    darkFurMat
  );
  hump.scale.set(1.08, 0.76, 1.0);
  hump.position.set(0, 0.34, 0.24);
  hump.castShadow = true;
  breathGroup.add(hump);

  // Warm soft belly patch
  const belly = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.34, 16, 14)),
    muzzleMat
  );
  belly.scale.set(0.95, 0.65, 1.25);
  belly.position.set(0, -0.14, 0.06);
  breathGroup.add(belly);

  // Stout neck & big lovable round bear head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.18, 0.42);
  bodyPivot.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.14, 0.14);
  neckPivot.add(headPivot);

  const head = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.28, 20, 18)),
    furMat
  );
  head.scale.set(1.12, 0.98, 1.05);
  head.castShadow = true;
  headPivot.add(head);

  // Chubby cheeks
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.135, 12, 10)),
      darkFurMat
    );
    cheek.scale.set(1.0, 0.78, 0.9);
    cheek.position.set(side * 0.22, -0.055, 0.07);
    headPivot.add(cheek);
  }

  // Broad warm honey-tan muzzle
  const muzzle = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.155, 16, 14)),
    muzzleMat
  );
  muzzle.scale.set(1.08, 0.85, 1.15);
  muzzle.position.set(0, -0.065, 0.24);
  muzzle.castShadow = true;
  headPivot.add(muzzle);

  // Chunky dark button nose
  const nose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.064, 12, 10)), noseMat);
  nose.scale.set(1.25, 0.85, 0.92);
  nose.position.set(0, -0.015, 0.39);
  headPivot.add(nose);

  // Subtle hinged lower chin
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.145, 0.14);
  headPivot.add(jawPivot);
  const chin = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.095, 12, 10)),
    muzzleMat
  );
  chin.scale.set(1.05, 0.52, 1.15);
  chin.position.set(0, -0.01, 0.08);
  jawPivot.add(chin);

  // Soulful warm dark-chestnut forward-facing eyes (rotated -PI/2 so pupil faces +Z)
  const makeEye = (x: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.068, 0.246);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.052, 14, 12)), eyeMat);
    eye.rotation.y = -Math.PI / 2;
    pivot.add(eye);
    headPivot.add(pivot);
    return pivot;
  };
  const leftEyePivot = makeEye(0.105);
  const rightEyePivot = makeEye(-0.105);

  // Small round furry cup ears
  const makeEar = (side: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.215, 0.22, -0.02);
    const outer = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.09, 12, 10)), darkFurMat);
    outer.scale.set(1.0, 1.0, 0.58);
    outer.castShadow = true;
    const inner = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.054, 10, 8)), muzzleMat);
    inner.scale.set(1.0, 1.0, 0.4);
    inner.position.set(0, 0, 0.036);
    pivot.add(outer, inner);
    headPivot.add(pivot);
    return pivot;
  };
  const leftEarPivot = makeEar(1);
  const rightEarPivot = makeEar(-1);

  // Adorable round stubby pom-tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.05, -0.58);
  bodyPivot.add(tailPivot);
  const pomTail = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.1, 12, 10)), darkFurMat);
  pomTail.castShadow = true;
  tailPivot.add(pomTail);

  // Stout thick cushioned bear legs with ivory claws (0.72 - 0.10 - 0.31 - 0.31 = 0.000!)
  const makeLeg = (x: number, z: number): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(x, -0.1, z);
    bodyPivot.add(hip);

    const upper = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.135, 0.2, 8, 12)),
      furMat
    );
    upper.position.y = -0.14;
    upper.castShadow = true;
    hip.add(upper);

    const knee = new THREE.Group();
    knee.position.set(0, -0.31, 0);
    hip.add(knee);

    const lower = new THREE.Mesh(
      t.geo(new THREE.CapsuleGeometry(0.118, 0.16, 8, 12)),
      darkFurMat
    );
    lower.position.y = -0.11;
    lower.castShadow = true;
    knee.add(lower);

    const paw = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.125, 12, 10)),
      darkFurMat
    );
    paw.scale.set(1.06, 0.62, 1.32);
    paw.position.set(0, -0.232, 0.045);
    paw.castShadow = true;
    knee.add(paw);

    // 3 cute rounded ivory claws
    for (const cx of [-0.055, 0, 0.055]) {
      const claw = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.016, 0.055, 6)), clawMat);
      claw.rotation.x = Math.PI / 2 + 0.25;
      claw.position.set(cx, -0.26, 0.195);
      knee.add(claw);
    }

    return { hip, knee };
  };

  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeLeg(0.27, 0.28),
    makeLeg(-0.27, 0.28),
    makeLeg(0.28, -0.28),
    makeLeg(-0.28, -0.28),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.05, 0.39);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);
    jawPivot.rotation.x = pose.jawOpen ?? 0.02;

    leftEarPivot.rotation.set(pose.earPitchL ?? 0.06, 0, -0.08 + pose.earFlapL);
    rightEarPivot.rotation.set(pose.earPitchR ?? 0.06, 0, 0.08 + pose.earFlapR);

    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;
    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);

    for (let i = 0; i < 4; i += 1) {
      legs[i].hip.rotation.x = pose.legs[i].hipPitchX;
      legs[i].knee.rotation.x = pose.legs[i].kneePitchX;
    }

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.position.set(pose.sideOffset, 0.015, pose.forwardOffset);
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.66 * sScale;
  };

  return {
    characterId: "wildlife_bear",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

function createGlowingAnimalEyeTexture(
  outerGlowHex: string,
  irisMidHex: string,
  pupilMode: "round" | "slit",
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Dark feathered/scaled rim around glowing eye
    ctx.fillStyle = "#16110e";
    ctx.fillRect(0, 0, 256, 256);

    const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 118);
    grad.addColorStop(0, "#fffce6");
    grad.addColorStop(0.28, outerGlowHex);
    grad.addColorStop(0.72, irisMidHex);
    grad.addColorStop(0.92, "#241908");
    grad.addColorStop(1, "#0d0907");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 116, 0, Math.PI * 2);
    ctx.fill();

    // Subtle radiant iris fibers
    ctx.strokeStyle = "rgba(255, 248, 210, 0.35)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 28; i += 1) {
      const ang = (i / 28) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(ang) * 44, 128 + Math.sin(ang) * 44);
      ctx.lineTo(128 + Math.cos(ang) * 100, 128 + Math.sin(ang) * 100);
      ctx.stroke();
    }

    // Pupil silhouette
    ctx.fillStyle = "#080606";
    ctx.beginPath();
    if (pupilMode === "slit") {
      ctx.ellipse(128, 128, 22, 92, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(128, 126, 48, 52, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // Dual Pixar luminous catchlights
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(98, 92, 18, 14, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(154, 152, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createEyeHaloTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.42, midRgba);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOwlPlumageTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#4a3326");
    grad.addColorStop(0.45, "#6c4d3a");
    grad.addColorStop(1, "#dfc6a8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Layered scalloped feather chevrons
    for (let row = 0; row < 18; row += 1) {
      const y = row * 28 + 14;
      const isBelly = row > 7;
      for (let col = -1; col < 14; col += 1) {
        const x = col * 42 + (row % 2 === 0 ? 0 : 21);
        ctx.fillStyle = isBelly
          ? row % 2 === 0
            ? "#ead9be"
            : "#d7bfa0"
          : row % 2 === 0
            ? "#5a3d2d"
            : "#432d21";
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI, false);
        ctx.fill();

        ctx.strokeStyle = isBelly ? "rgba(74, 49, 34, 0.52)" : "rgba(229, 198, 160, 0.25)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, 20, 0.15, Math.PI - 0.15, false);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSnakeScaleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#125c39");
    grad.addColorStop(0.5, "#197c4c");
    grad.addColorStop(1, "#0d462c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Repeating diamond emerald-jade serpent scales with subtle gold highlights
    const stepX = 32;
    const stepY = 24;
    for (let row = -1; row < 24; row += 1) {
      for (let col = -1; col < 18; col += 1) {
        const cx = col * stepX + (row % 2 === 0 ? 0 : stepX * 0.5);
        const cy = row * stepY;
        const isDorsal = (row + col) % 5 === 0;
        ctx.fillStyle = isDorsal ? "#29a868" : (row + col) % 3 === 0 ? "#166b43" : "#1f8c56";
        ctx.beginPath();
        ctx.moveTo(cx, cy - stepY * 0.56);
        ctx.lineTo(cx + stepX * 0.5, cy);
        ctx.lineTo(cx, cy + stepY * 0.56);
        ctx.lineTo(cx - stepX * 0.5, cy);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = isDorsal ? "rgba(182, 240, 140, 0.42)" : "rgba(6, 36, 22, 0.45)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Subtle warm golden dorsal chevron stripe accent
    ctx.fillStyle = "rgba(218, 224, 128, 0.22)";
    for (let i = 0; i < 9; i += 1) {
      const y = i * 64 + 16;
      ctx.beginPath();
      ctx.moveTo(256, y);
      ctx.lineTo(300, y + 26);
      ctx.lineTo(256, y + 52);
      ctx.lineTo(212, y + 26);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildPixarOwlRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_owl";

  const featherTex = t.tex(createOwlPlumageTexture(maxAnisotropy));
  const eyeTex = t.tex(createGlowingAnimalEyeTexture("#ffdc4a", "#f59e0b", "round", maxAnisotropy));
  const haloTex = t.tex(createEyeHaloTexture("rgba(255, 226, 102, 0.92)", "rgba(245, 158, 11, 0.36)"));
  const shadowTex = t.tex(createSoftGroundShadowTexture());

  const plumageMat = t.mat(new THREE.MeshStandardMaterial({ map: featherTex, roughness: 0.78, metalness: 0.02 }));
  const wingDarkMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x3b271c, roughness: 0.82, metalness: 0.02 }));
  const facialDiscMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf4e4c8, roughness: 0.86 }));
  const discRimMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x3a2417, roughness: 0.84 }));
  const beakMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x2c221d, roughness: 0.28, metalness: 0.14 }));
  const talonMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xc28a36, roughness: 0.45, metalness: 0.06 }));
  const barkMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x4b3628, roughness: 0.92 }));
  const mossMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x466d32, roughness: 0.9 }));

  const eyeGlowMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: eyeTex,
      emissive: new THREE.Color(0xffb703),
      emissiveMap: eyeTex,
      emissiveIntensity: 1.05,
      roughness: 0.08,
      metalness: 0.05,
    })
  );
  const haloMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  // Soft ground contact shadow under the perch stump
  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.68, depthWrite: false })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.55, 1.55)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  // Grounded mossy wooden perch stump (flush at y = 0.000)
  const stump = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.32, 0.44, 0.46, 16)), barkMat);
  stump.position.y = 0.23;
  stump.castShadow = true;
  stump.receiveShadow = true;
  root.add(stump);

  const stumpTop = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.31, 0.32, 0.04, 16)), mossMat);
  stumpTop.position.y = 0.46;
  stumpTop.receiveShadow = true;
  root.add(stumpTop);

  // Flared root knots & side moss cushions for organic silhouette
  for (let i = 0; i < 4; i += 1) {
    const ang = i * (Math.PI * 0.5) + 0.4;
    const rootNode = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.16, 10, 8)), barkMat);
    rootNode.scale.set(1.2, 0.75, 1.0);
    rootNode.position.set(Math.cos(ang) * 0.34, 0.08, Math.sin(ang) * 0.34);
    rootNode.castShadow = true;
    root.add(rootNode);
  }
  const mossPuff = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.15, 10, 8)), mossMat);
  mossPuff.scale.set(1.3, 0.55, 0.9);
  mossPuff.position.set(-0.24, 0.45, 0.14);
  root.add(mossPuff);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.48, 0);
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  breathGroup.position.set(0, 0.38, 0);
  bodyPivot.add(breathGroup);

  // Plump rounded owl torso
  const torso = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.35, 22, 18)), plumageMat);
  torso.scale.set(0.95, 1.16, 0.88);
  torso.castShadow = true;
  torso.receiveShadow = true;
  breathGroup.add(torso);

  // Creamy scalloped breast front puff
  const breast = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.28, 18, 14)), facialDiscMat);
  breast.scale.set(0.92, 1.05, 0.55);
  breast.position.set(0, -0.02, 0.18);
  breathGroup.add(breast);

  // Folded layered wings flanking torso
  const makeWing = (side: 1 | -1): THREE.Group => {
    const wp = new THREE.Group();
    wp.position.set(side * 0.27, 0.12, -0.02);
    const upper = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.24, 16, 12)), wingDarkMat);
    upper.scale.set(0.46, 1.48, 0.94);
    upper.position.set(side * 0.05, -0.15, -0.03);
    upper.rotation.z = side * -0.12;
    upper.castShadow = true;
    wp.add(upper);
    for (let f = 0; f < 3; f += 1) {
      const tip = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.085, 10, 8)), plumageMat);
      tip.scale.set(0.55, 1.5, 0.8);
      tip.position.set(side * (0.04 - f * 0.02), -0.44 + f * 0.03, -0.06 - f * 0.07);
      tip.rotation.x = 0.24;
      wp.add(tip);
    }
    breathGroup.add(wp);
    return wp;
  };
  const wingL = makeWing(1);
  const wingR = makeWing(-1);

  // Tail feather fan extending downward behind the stump
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.16, -0.22);
  bodyPivot.add(tailPivot);
  for (let i = -1; i <= 1; i += 1) {
    const tf = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.11, 0.34, 0.035)), wingDarkMat);
    tf.position.set(i * 0.085, -0.14, -0.08);
    tf.rotation.set(0.48, i * 0.1, i * -0.12);
    tf.castShadow = true;
    tailPivot.add(tf);
  }

  // Gripping golden-ochre owl talons wrapping the stump lip
  const makeTalonFoot = (side: 1 | -1) => {
    const foot = new THREE.Group();
    foot.position.set(side * 0.14, 0.02, 0.18);
    for (let toe = -1; toe <= 1; toe += 1) {
      const claw = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.026, 0.09, 6, 8)), talonMat);
      claw.rotation.set(Math.PI * 0.42, toe * 0.28, 0);
      claw.position.set(toe * 0.04, -0.02, 0.04);
      foot.add(claw);
    }
    bodyPivot.add(foot);
  };
  makeTalonFoot(1);
  makeTalonFoot(-1);

  // Independent owl swivel neck & oversized expressive head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.72, 0.02);
  bodyPivot.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.16, 0.01);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.32, 24, 20)), plumageMat);
  cranium.scale.set(1.12, 0.94, 0.96);
  cranium.castShadow = true;
  cranium.receiveShadow = true;
  headPivot.add(cranium);

  // Heart-shaped creamy facial disc framed by dark espresso rims
  const makeDiscSide = (side: 1 | -1) => {
    const rim = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.148, 0.028, 10, 22)), discRimMat);
    rim.position.set(side * 0.128, 0.02, 0.238);
    rim.rotation.y = side * -0.14;
    headPivot.add(rim);

    const disc = new THREE.Mesh(t.geo(new THREE.CircleGeometry(0.142, 20)), facialDiscMat);
    disc.position.set(side * 0.126, 0.02, 0.232);
    disc.rotation.y = side * -0.14;
    headPivot.add(disc);
  };
  makeDiscSide(1);
  makeDiscSide(-1);

  // Sculpted curved dark beak tucked between eyes
  const beak = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.055, 0.14, 12)), beakMat);
  beak.rotation.x = Math.PI * 0.62;
  beak.position.set(0, -0.055, 0.305);
  headPivot.add(beak);

  // Expressive feathered ear tufts (plumicorns)
  const makeEarTuft = (side: 1 | -1): THREE.Group => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.21, 0.24, 0.03);
    const tuft = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.08, 0.28, 10)), wingDarkMat);
    tuft.position.set(side * 0.04, 0.1, 0);
    tuft.rotation.z = side * -0.45;
    tuft.rotation.x = -0.12;
    tuft.castShadow = true;
    ep.add(tuft);
    const inner = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.04, 0.18, 8)), facialDiscMat);
    inner.position.set(side * 0.03, 0.08, 0.035);
    inner.rotation.z = side * -0.45;
    ep.add(inner);
    headPivot.add(ep);
    return ep;
  };
  const leftEarPivot = makeEarTuft(1);
  const rightEarPivot = makeEarTuft(-1);

  // HUGE luminous glowing amber-gold Pixar owl eyes + soft additive halo discs!
  const makeOwlEye = (side: 1 | -1): { pivot: THREE.Group; halo: THREE.Mesh } => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.126, 0.03, 0.238);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.106, 20, 16)), eyeGlowMat);
    eye.scale.set(1.0, 1.0, 0.72);
    // UV (0.5, 0.5) faces +X on SphereGeometry, rotate -90° around Y to look straight forward (+Z)!
    eye.rotation.y = -Math.PI / 2;
    ep.add(eye);

    const halo = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(0.38, 0.38)), haloMat);
    halo.position.set(0, 0, 0.095);
    ep.add(halo);

    headPivot.add(ep);
    return { pivot: ep, halo };
  };
  const eyeL = makeOwlEye(1);
  const eyeR = makeOwlEye(-1);
  const leftEyePivot = eyeL.pivot;
  const rightEyePivot = eyeR.pivot;

  // Dummy leg joints to satisfy shared PixarWildlifeRig contract cleanly
  const makeDummyLeg = (): WildlifeLegJoint => ({
    hip: new THREE.Group(),
    knee: new THREE.Group(),
  });
  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeDummyLeg(),
    makeDummyLeg(),
    makeDummyLeg(),
    makeDummyLeg(),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.05, 0.34);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);

    const wingPuff = pose.wingTuckBreath ?? 0;
    wingL.rotation.z = -wingPuff;
    wingR.rotation.z = wingPuff;

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    leftEarPivot.rotation.set(pose.earPitchL ?? 0.08, 0, pose.earFlapL);
    rightEarPivot.rotation.set(pose.earPitchR ?? 0.08, 0, pose.earFlapR);

    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;

    const glow = Math.max(0.25, Math.min(1.65, pose.eyeGlow ?? 1.0));
    eyeGlowMat.emissiveIntensity = 0.55 + glow * 0.95;
    haloMat.opacity = Math.max(0.12, Math.min(0.95, 0.25 + glow * 0.48)) * (pose.blinkScale > 0.3 ? 1 : 0.15);
    const haloScale = 0.85 + glow * 0.22;
    eyeL.halo.scale.setScalar(haloScale);
    eyeR.halo.scale.setScalar(haloScale);

    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.68 * sScale;
  };

  return {
    characterId: "wildlife_owl",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

function buildPixarSnakeRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_snake";

  const scaleTex = t.tex(createSnakeScaleTexture(maxAnisotropy));
  scaleTex.repeat.set(3, 1.5);
  const eyeTex = t.tex(createGlowingAnimalEyeTexture("#c6ff00", "#16a34a", "slit", maxAnisotropy));
  const haloTex = t.tex(createEyeHaloTexture("rgba(155, 255, 85, 0.92)", "rgba(34, 197, 94, 0.38)"));
  const shadowTex = t.tex(createSoftGroundShadowTexture());

  const scaleMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      map: scaleTex,
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.42,
      clearcoatRoughness: 0.26,
    })
  );
  const bellyMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe6d9a2, roughness: 0.62 }));
  const hoodTrimMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xd4b24e, roughness: 0.44 }));
  const tongueMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35, emissive: 0x450a18, emissiveIntensity: 0.35 }));

  const eyeGlowMat = t.mat(
    new THREE.MeshStandardMaterial({
      map: eyeTex,
      emissive: new THREE.Color(0x4ade80),
      emissiveMap: eyeTex,
      emissiveIntensity: 1.15,
      roughness: 0.08,
      metalness: 0.04,
    })
  );
  const haloMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  // Soft contact shadow directly under coils
  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.68, depthWrite: false })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.9, 1.9)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  // Multi-tier coiled emerald serpent base sitting flush at y = 0.000
  const baseCoil = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.46, 0.145, 16, 36)), scaleMat);
  baseCoil.rotation.x = Math.PI / 2;
  baseCoil.position.y = 0.145;
  baseCoil.castShadow = true;
  baseCoil.receiveShadow = true;
  breathGroup.add(baseCoil);

  const midCoil = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.32, 0.125, 16, 32)), scaleMat);
  midCoil.rotation.x = Math.PI / 2;
  midCoil.position.y = 0.295;
  midCoil.castShadow = true;
  midCoil.receiveShadow = true;
  breathGroup.add(midCoil);

  // Subtle cream belly ring peeks inside the coil silhouette
  const bellyRing = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.46, 0.085, 10, 28)), bellyMat);
  bellyRing.rotation.x = Math.PI / 2;
  bellyRing.position.y = 0.095;
  breathGroup.add(bellyRing);

  // Curled tapered tail tip resting on ground outside the coils
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.46, 0.09, 0.05);
  bodyPivot.add(tailPivot);
  const tailSeg = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.11, 0.56, 12)), scaleMat);
  tailSeg.rotation.set(Math.PI / 2, 0, -0.58);
  tailSeg.position.set(-0.18, 0.0, 0.22);
  tailSeg.castShadow = true;
  tailPivot.add(tailSeg);

  // 4-segment articulated rising S-curve serpentine spine/neck chain
  const spineSegs: THREE.Group[] = [];
  const segConfigs = [
    { y: 0.34, z: 0.16, rTop: 0.11, rBot: 0.125, h: 0.26, rx: -0.18 },
    { y: 0.23, z: -0.02, rTop: 0.098, rBot: 0.11, h: 0.25, rx: 0.08 },
    { y: 0.22, z: 0.02, rTop: 0.09, rBot: 0.098, h: 0.24, rx: 0.12 },
    { y: 0.21, z: 0.03, rTop: 0.082, rBot: 0.09, h: 0.22, rx: -0.06 },
  ];
  let parentNode: THREE.Object3D = bodyPivot;
  for (let i = 0; i < segConfigs.length; i += 1) {
    const cfg = segConfigs[i];
    const seg = new THREE.Group();
    seg.position.set(0, cfg.y, cfg.z);
    seg.rotation.x = cfg.rx;
    const cyl = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(cfg.rTop, cfg.rBot, cfg.h, 16)),
      scaleMat
    );
    cyl.position.y = cfg.h * 0.5;
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    seg.add(cyl);

    const jointCap = new THREE.Mesh(t.geo(new THREE.SphereGeometry(cfg.rTop * 1.02, 14, 12)), scaleMat);
    jointCap.position.y = cfg.h;
    seg.add(jointCap);

    // Warm cream belly strip facing forward (+Z)
    const bellyStrip = new THREE.Mesh(
      t.geo(new THREE.BoxGeometry(cfg.rTop * 1.15, cfg.h * 0.92, cfg.rTop * 0.55)),
      bellyMat
    );
    bellyStrip.position.set(0, cfg.h * 0.5, cfg.rTop * 0.65);
    seg.add(bellyStrip);

    // Flared Pixar cobra-style hood on the upper neck segment (index 3)
    if (i === 3) {
      const hood = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.21, 18, 14)), scaleMat);
      hood.scale.set(1.18, 1.06, 0.32);
      hood.position.set(0, cfg.h * 0.36, -0.04);
      hood.castShadow = true;
      seg.add(hood);

      const hoodTrim = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.195, 0.022, 8, 22)), hoodTrimMat);
      hoodTrim.scale.set(1.16, 1.04, 0.45);
      hoodTrim.position.set(0, cfg.h * 0.36, -0.02);
      seg.add(hoodTrim);
    }

    parentNode.add(seg);
    spineSegs.push(seg);
    parentNode = seg;
  }

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.21, 0.02);
  parentNode.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.06, 0.04);
  neckPivot.add(headPivot);

  // Expressive sculpted triangular Pixar serpent head
  const cranium = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.165, 20, 16)), scaleMat);
  cranium.scale.set(1.18, 0.78, 1.38);
  cranium.position.set(0, 0.02, 0.06);
  cranium.castShadow = true;
  headPivot.add(cranium);

  const snout = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.22, 0.11, 0.24)), scaleMat);
  snout.position.set(0, -0.005, 0.22);
  snout.castShadow = true;
  headPivot.add(snout);

  const lowerJaw = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.19, 0.055, 0.22)), bellyMat);
  lowerJaw.position.set(0, -0.068, 0.19);
  headPivot.add(lowerJaw);

  // Raised expressive brow ridges giving focused mystical Pixar look
  for (const side of [1, -1] as const) {
    const brow = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.032, 0.11, 6, 8)), scaleMat);
    brow.rotation.set(Math.PI / 2, 0, side * 0.18);
    brow.position.set(side * 0.115, 0.095, 0.13);
    headPivot.add(brow);
  }

  // Animated forked crimson tongue darting out smoothly along +Z
  const tongueGroup = new THREE.Group();
  tongueGroup.position.set(0, -0.042, 0.25);
  tongueGroup.visible = false;
  const tongueStem = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.011, 0.013, 0.22, 8)), tongueMat);
  tongueStem.rotation.x = Math.PI / 2;
  tongueStem.position.z = 0.11;
  tongueGroup.add(tongueStem);
  for (const side of [1, -1] as const) {
    const fork = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.005, 0.01, 0.09, 6)), tongueMat);
    fork.rotation.set(Math.PI / 2, 0, side * -0.45);
    fork.position.set(side * 0.024, 0, 0.24);
    tongueGroup.add(fork);
  }
  headPivot.add(tongueGroup);

  // Glowing chartreuse-emerald vertical-slit serpent eyes + additive halo discs!
  const makeSnakeEye = (side: 1 | -1): { pivot: THREE.Group; halo: THREE.Mesh } => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.118, 0.052, 0.165);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.068, 18, 14)), eyeGlowMat);
    eye.scale.set(0.95, 1.0, 0.85);
    // Align UV (0.5, 0.5) to look forward (+Z)
    eye.rotation.y = -Math.PI / 2;
    ep.add(eye);

    const halo = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(0.28, 0.28)), haloMat);
    halo.position.set(side * 0.018, 0, 0.072);
    ep.add(halo);

    headPivot.add(ep);
    return { pivot: ep, halo };
  };
  const eyeL = makeSnakeEye(1);
  const eyeR = makeSnakeEye(-1);
  const leftEyePivot = eyeL.pivot;
  const rightEyePivot = eyeR.pivot;
  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();

  const makeDummyLeg = (): WildlifeLegJoint => ({
    hip: new THREE.Group(),
    knee: new THREE.Group(),
  });
  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeDummyLeg(),
    makeDummyLeg(),
    makeDummyLeg(),
    makeDummyLeg(),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.04, 0.36);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);

    const waves = pose.spineWaves ?? [0, 0, 0, 0];
    for (let i = 0; i < 4; i += 1) {
      spineSegs[i].rotation.y = waves[i];
      spineSegs[i].rotation.z = waves[i] * -0.35;
    }

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    const glow = Math.max(0.25, Math.min(1.65, pose.eyeGlow ?? 1.05));
    eyeGlowMat.emissiveIntensity = 0.65 + glow * 1.1;
    haloMat.opacity = Math.max(0.18, Math.min(0.96, 0.3 + glow * 0.5));
    const haloScale = 0.85 + glow * 0.25;
    eyeL.halo.scale.setScalar(haloScale);
    eyeR.halo.scale.setScalar(haloScale);

    const tOut = pose.tongueOut ?? 0;
    tongueGroup.visible = tOut > 0.04;
    if (tongueGroup.visible) {
      tongueGroup.scale.set(1, 1, 0.35 + tOut * 0.85);
      tongueGroup.rotation.x = Math.sin(tOut * Math.PI * 5) * 0.14;
    }

    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.68 * sScale;
  };

  return {
    characterId: "wildlife_snake",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

function createSongbirdPlumageTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#315b86");
    grad.addColorStop(0.55, "#4273a3");
    grad.addColorStop(1, "#f2b88b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Soft overlapping songbird feathers
    for (let row = 0; row < 16; row += 1) {
      const y = row * 32 + 16;
      const isBelly = row > 9;
      for (let col = -1; col < 13; col += 1) {
        const x = col * 46 + (row % 2 === 0 ? 0 : 23);
        ctx.fillStyle = isBelly
          ? row % 2 === 0
            ? "#f8cfa8"
            : "#e8a57a"
          : row % 2 === 0
            ? "#3f70a1"
            : "#2e547b";
        ctx.beginPath();
        ctx.arc(x, y, 24, 0, Math.PI, false);
        ctx.fill();
        ctx.strokeStyle = isBelly ? "rgba(255, 245, 232, 0.28)" : "rgba(182, 214, 242, 0.22)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(x, y, 21, 0.2, Math.PI - 0.2, false);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildPixarBirdFamilyRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_bird_family";

  const featherTex = t.tex(createSongbirdPlumageTexture(maxAnisotropy));
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#c08438", "#3d220a", maxAnisotropy));
  const shadowTex = t.tex(createSoftGroundShadowTexture());

  const plumageMat = t.mat(new THREE.MeshStandardMaterial({ map: featherTex, roughness: 0.72, metalness: 0.02 }));
  const breastMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf4b586, roughness: 0.8 }));
  const wingBlueMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x2c527a, roughness: 0.76 }));
  const chickDownMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfbe5a4, roughness: 0.88 }));
  const chickTuftMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf5cc7a, roughness: 0.86 }));
  const beakMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.05 }));
  const beakInnerMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.55 }));
  const berryMat = t.mat(new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.18, clearcoat: 0.85 }));
  const twigMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x6f4b2b, roughness: 0.94 }));
  const nestLiningMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xc2a16d, roughness: 0.92 }));
  const barkMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x4f3928, roughness: 0.92 }));
  const leafMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x4d8b3f, roughness: 0.72 }));
  const blushMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xf9a8d4, transparent: true, opacity: 0.45 }));
  const eyeMat = t.mat(new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.12, metalness: 0.05 }));

  // Soft contact shadow directly under branch stump
  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.9, 1.9)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  // Grounded mossy wooden branch base supporting the woven nest (flush at y = 0.000)
  const stump = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.46, 0.54, 0.34, 18)), barkMat);
  stump.position.y = 0.17;
  stump.castShadow = true;
  stump.receiveShadow = true;
  root.add(stump);

  // Interwoven twig nest bowl sitting on top of the stump
  const nestGroup = new THREE.Group();
  nestGroup.position.set(0.06, 0.36, 0.12);
  root.add(nestGroup);

  const nestBase = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.56, 0.42, 0.18, 22)), twigMat);
  nestBase.castShadow = true;
  nestBase.receiveShadow = true;
  nestGroup.add(nestBase);

  const nestLining = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.44, 0.36, 0.08, 20)), nestLiningMat);
  nestLining.position.y = 0.08;
  nestGroup.add(nestLining);

  for (let r = 0; r < 3; r += 1) {
    const rim = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.48 + r * 0.028, 0.058, 10, 28)), twigMat);
    rim.rotation.x = Math.PI / 2 + (r % 2 === 0 ? 0.06 : -0.05);
    rim.position.y = 0.08 + r * 0.048;
    rim.castShadow = true;
    nestGroup.add(rim);
  }
  // Decorative side leaf sprigs emerging from nest
  for (const side of [1, -1] as const) {
    const leaf = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.11, 10, 8)), leafMat);
    leaf.scale.set(1.6, 0.25, 0.72);
    leaf.position.set(side * 0.56, 0.08, side * 0.12);
    leaf.rotation.set(0.15, side * 0.5, side * -0.25);
    nestGroup.add(leaf);
  }

  // --- MOTHER SONGBIRD perched on back-left rim of the nest facing chicks ---
  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(-0.24, 0.68, -0.18);
  bodyPivot.rotation.y = 0.58; // turn lovingly inward toward baby chicks!
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  breathGroup.position.set(0, 0.24, 0);
  bodyPivot.add(breathGroup);

  const momTorso = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.28, 22, 18)), plumageMat);
  momTorso.scale.set(0.96, 1.06, 1.18);
  momTorso.castShadow = true;
  breathGroup.add(momTorso);

  const momBreast = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.22, 16, 14)), breastMat);
  momBreast.scale.set(0.92, 0.94, 0.68);
  momBreast.position.set(0, -0.02, 0.16);
  breathGroup.add(momBreast);

  const makeMomWing = (side: 1 | -1): THREE.Group => {
    const wp = new THREE.Group();
    wp.position.set(side * 0.24, 0.06, -0.02);
    const wing = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.18, 14, 12)), wingBlueMat);
    wing.scale.set(0.4, 0.85, 1.65);
    wing.position.set(side * 0.04, -0.04, -0.08);
    wing.castShadow = true;
    wp.add(wing);
    breathGroup.add(wp);
    return wp;
  };
  const momWingL = makeMomWing(1);
  const momWingR = makeMomWing(-1);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.2, -0.26);
  bodyPivot.add(tailPivot);
  for (let i = -1; i <= 1; i += 1) {
    const tf = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.08, 0.028, 0.34)), wingBlueMat);
    tf.position.set(i * 0.06, 0.04, -0.14);
    tf.rotation.set(0.28, i * -0.12, 0);
    tf.castShadow = true;
    tailPivot.add(tf);
  }

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.44, 0.14);
  bodyPivot.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.1, 0.06);
  neckPivot.add(headPivot);

  const momHead = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.23, 22, 18)), plumageMat);
  momHead.scale.set(1.04, 0.96, 1.04);
  momHead.castShadow = true;
  headPivot.add(momHead);

  // Cute rosy cheek patches
  for (const side of [1, -1] as const) {
    const blush = new THREE.Mesh(t.geo(new THREE.CircleGeometry(0.055, 14)), blushMat);
    blush.position.set(side * 0.15, -0.02, 0.175);
    blush.rotation.y = side * 0.6;
    headPivot.add(blush);
  }

  // Forward-facing Pixar eyes on mother bird
  const makeBirdEye = (parent: THREE.Object3D, x: number, y: number, z: number, r: number): THREE.Group => {
    const ep = new THREE.Group();
    ep.position.set(x, y, z);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(r, 16, 14)), eyeMat);
    eye.rotation.y = -Math.PI / 2;
    ep.add(eye);
    parent.add(ep);
    return ep;
  };
  const leftEyePivot = makeBirdEye(headPivot, 0.115, 0.05, 0.185, 0.056);
  const rightEyePivot = makeBirdEye(headPivot, -0.115, 0.05, 0.185, 0.056);
  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();

  // Hinged golden upper & lower beak holding a glossy red berry morsel!
  const upperBeak = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.055, 0.18, 12)), beakMat);
  upperBeak.rotation.x = Math.PI * 0.56;
  upperBeak.position.set(0, -0.015, 0.27);
  headPivot.add(upperBeak);

  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.035, 0.2);
  headPivot.add(jawPivot);
  const lowerBeak = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.044, 0.15, 12)), beakMat);
  lowerBeak.rotation.x = Math.PI * 0.5;
  lowerBeak.position.set(0, -0.015, 0.068);
  jawPivot.add(lowerBeak);

  const berry = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.048, 14, 12)), berryMat);
  berry.position.set(0, -0.042, 0.34);
  headPivot.add(berry);

  // --- TWO FLUFFY BABY CHICKS inside front-right of the nest ---
  interface ChickHandle {
    root: THREE.Group;
    head: THREE.Group;
    jaw: THREE.Group;
    wingL: THREE.Group;
    wingR: THREE.Group;
    eyeL: THREE.Group;
    eyeR: THREE.Group;
  }

  const makeChick = (x: number, y: number, z: number, yaw: number, scale: number): ChickHandle => {
    const cr = new THREE.Group();
    cr.position.set(x, y, z);
    cr.rotation.y = yaw;
    cr.scale.setScalar(scale);
    nestGroup.add(cr);

    const cBody = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.15, 16, 14)), chickDownMat);
    cBody.scale.set(1.0, 0.96, 1.04);
    cBody.castShadow = true;
    cr.add(cBody);

    const makeStubWing = (side: 1 | -1) => {
      const wp = new THREE.Group();
      wp.position.set(side * 0.135, 0.02, 0);
      const stub = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.068, 10, 8)), chickTuftMat);
      stub.scale.set(0.45, 0.85, 1.25);
      stub.position.set(side * 0.02, 0, -0.02);
      wp.add(stub);
      cr.add(wp);
      return wp;
    };
    const wL = makeStubWing(1);
    const wR = makeStubWing(-1);

    const cHead = new THREE.Group();
    cHead.position.set(0, 0.16, 0.02);
    cr.add(cHead);

    const skull = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.138, 18, 14)), chickDownMat);
    skull.castShadow = true;
    cHead.add(skull);

    // Cute spiky down tuft on crown
    const tuft = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.036, 0.09, 8)), chickTuftMat);
    tuft.position.set(0, 0.15, -0.02);
    tuft.rotation.x = -0.3;
    cHead.add(tuft);

    const eL = makeBirdEye(cHead, 0.068, 0.03, 0.115, 0.036);
    const eR = makeBirdEye(cHead, -0.068, 0.03, 0.115, 0.036);

    const cUpper = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.048, 0.12, 10)), beakMat);
    cUpper.rotation.x = Math.PI * 0.34;
    cUpper.position.set(0, 0.025, 0.145);
    cHead.add(cUpper);

    const cMouthInterior = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.042, 10, 8)), beakInnerMat);
    cMouthInterior.position.set(0, 0.0, 0.125);
    cHead.add(cMouthInterior);

    const cJaw = new THREE.Group();
    cJaw.position.set(0, -0.015, 0.115);
    cHead.add(cJaw);
    const cLower = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.04, 0.11, 10)), beakMat);
    cLower.rotation.x = Math.PI * 0.56;
    cLower.position.set(0, -0.015, 0.048);
    cJaw.add(cLower);

    return { root: cr, head: cHead, jaw: cJaw, wingL: wL, wingR: wR, eyeL: eL, eyeR: eR };
  };

  // Primary chick directly in line with mother's beak arc; second cozy sibling right beside it
  const chickA = makeChick(0.06, 0.22, 0.16, -2.55, 1.0);
  const chickB = makeChick(0.28, 0.2, 0.04, -2.25, 0.86);

  const makeDummyLeg = (): WildlifeLegJoint => ({
    hip: new THREE.Group(),
    knee: new THREE.Group(),
  });
  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeDummyLeg(),
    makeDummyLeg(),
    makeDummyLeg(),
    makeDummyLeg(),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.04, 0.35);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0.58, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);

    const wFlap = pose.wingTuckBreath ?? 0;
    momWingL.rotation.z = -wFlap;
    momWingR.rotation.z = wFlap;

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);
    jawPivot.rotation.x = pose.jawOpen ?? 0.04;

    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;
    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);

    const mVis = pose.morselMix ?? 1;
    berry.visible = mVis > 0.08;
    if (berry.visible) {
      berry.scale.setScalar(0.55 + mVis * 0.45);
    }

    const cPitch = pose.babyPitchX ?? -0.22;
    const cOpen = pose.babyMouthOpen ?? 0.35;
    const cHop = pose.babyHopY ?? 0;
    const cFlap = pose.babyEarFlap ?? 0;
    const cBlink = pose.babyBlinkScale ?? 1;

    chickA.root.position.y = 0.22 + cHop;
    chickA.head.rotation.set(cPitch, pose.babyYawY ?? 0, 0);
    chickA.jaw.rotation.x = cOpen * 0.72;
    chickA.wingL.rotation.z = -cFlap;
    chickA.wingR.rotation.z = cFlap;
    chickA.eyeL.scale.y = cBlink;
    chickA.eyeR.scale.y = cBlink;

    // Sibling chick echoes eagerly with gentle timing offset
    chickB.root.position.y = 0.2 + cHop * 0.72;
    chickB.head.rotation.set(cPitch * 0.86, (pose.babyYawY ?? 0) * 0.5 + 0.12, 0.08);
    chickB.jaw.rotation.x = cOpen * 0.56;
    chickB.wingL.rotation.z = -cFlap * 0.8;
    chickB.wingR.rotation.z = cFlap * 0.8;
    chickB.eyeL.scale.y = cBlink;
    chickB.eyeR.scale.y = cBlink;

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.65 * sScale;
  };

  return {
    characterId: "wildlife_bird_family",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

function buildPixarElephantFamilyRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_elephant_family";

  const skinMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x8b95a3, roughness: 0.74, metalness: 0.02 }));
  const calfSkinMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x9aa4b2, roughness: 0.72, metalness: 0.02 }));
  const earPinkMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe6a5b0, roughness: 0.82 }));
  const tuskMat = t.mat(new THREE.MeshPhysicalMaterial({ color: 0xfff8e7, roughness: 0.25, clearcoat: 0.45 }));
  const nailMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.48 }));
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#7c5332", "#1c120b", maxAnisotropy));
  const eyeMat = t.mat(new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.12, metalness: 0.05 }));
  const shadowTex = t.tex(createSoftGroundShadowTexture());

  // Wide soft contact shadow under both elephants
  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.68, depthWrite: false })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(3.1, 2.5)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0.05, 0.015, 0.08);
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  // --- MOTHER ELEPHANT (slightly left-back, turned affectionately toward calf) ---
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(-0.34, 0.86, -0.14);
  bodyPivot.rotation.y = 0.52;
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  const momTorso = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.56, 24, 18)), skinMat);
  momTorso.scale.set(0.95, 0.92, 1.24);
  momTorso.castShadow = true;
  momTorso.receiveShadow = true;
  breathGroup.add(momTorso);

  const makeElephantLeg = (
    parent: THREE.Object3D,
    mat: THREE.Material,
    x: number,
    z: number,
    r: number,
    h: number
  ) => {
    const leg = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(r * 1.05, r * 0.92, h, 14)), mat);
    leg.position.set(x, -h * 0.5 - 0.12, z);
    leg.castShadow = true;
    parent.add(leg);
    // Cute ivory toenails facing forward (+Z)
    for (let n = -1; n <= 1; n += 1) {
      const nail = new THREE.Mesh(t.geo(new THREE.SphereGeometry(r * 0.24, 8, 6)), nailMat);
      nail.scale.set(0.9, 0.75, 0.5);
      nail.position.set(x + n * r * 0.42, -h - 0.08, z + r * 0.76);
      parent.add(nail);
    }
  };
  makeElephantLeg(bodyPivot, skinMat, 0.29, 0.36, 0.145, 0.74);
  makeElephantLeg(bodyPivot, skinMat, -0.29, 0.36, 0.145, 0.74);
  makeElephantLeg(bodyPivot, skinMat, 0.29, -0.34, 0.15, 0.74);
  makeElephantLeg(bodyPivot, skinMat, -0.29, -0.34, 0.15, 0.74);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.06, -0.66);
  bodyPivot.add(tailPivot);
  const momTail = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.032, 0.46, 6, 8)), skinMat);
  momTail.position.set(0, -0.22, -0.06);
  momTail.rotation.x = 0.22;
  tailPivot.add(momTail);

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.22, 0.54);
  bodyPivot.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.08, 0.18);
  neckPivot.add(headPivot);

  const momHead = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.4, 24, 18)), skinMat);
  momHead.scale.set(1.04, 1.06, 0.98);
  momHead.castShadow = true;
  headPivot.add(momHead);

  // Big soft pink-lined floppy ears
  const makeElephantEar = (
    parent: THREE.Object3D,
    mat: THREE.Material,
    side: 1 | -1,
    x: number,
    y: number,
    z: number,
    scale: number
  ): THREE.Group => {
    const ep = new THREE.Group();
    ep.position.set(x, y, z);
    const outer = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.36 * scale, 16, 14)), mat);
    outer.scale.set(0.24, 1.05, 0.85);
    outer.position.set(side * 0.12 * scale, -0.04 * scale, -0.06 * scale);
    outer.rotation.y = side * -0.58;
    outer.castShadow = true;
    ep.add(outer);

    const inner = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.26 * scale, 14, 12)), earPinkMat);
    inner.scale.set(0.16, 0.92, 0.72);
    inner.position.set(side * 0.1 * scale, -0.04 * scale, 0.01 * scale);
    inner.rotation.y = side * -0.58;
    ep.add(inner);

    parent.add(ep);
    return ep;
  };
  const leftEarPivot = makeElephantEar(headPivot, skinMat, 1, 0.36, 0.06, -0.06, 1.0);
  const rightEarPivot = makeElephantEar(headPivot, skinMat, -1, -0.36, 0.06, -0.06, 1.0);

  // Curved ivory tusks framing mother's mouth
  for (const side of [1, -1] as const) {
    const tusk = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.052, 0.34, 12)), tuskMat);
    tusk.rotation.set(Math.PI * 0.62, side * 0.14, 0);
    tusk.position.set(side * 0.19, -0.18, 0.34);
    tusk.castShadow = true;
    headPivot.add(tusk);
  }

  // Forward-facing soulful Pixar eyes
  const makeElEye = (parent: THREE.Object3D, x: number, y: number, z: number, r: number): THREE.Group => {
    const ep = new THREE.Group();
    ep.position.set(x, y, z);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(r, 16, 14)), eyeMat);
    eye.rotation.y = -Math.PI / 2;
    ep.add(eye);
    parent.add(ep);
    return ep;
  };
  const leftEyePivot = makeElEye(headPivot, 0.21, 0.08, 0.33, 0.064);
  const rightEyePivot = makeElEye(headPivot, -0.21, 0.08, 0.33, 0.064);

  // 4-segment articulated mother trunk reaching smoothly across to caress baby calf!
  const trunkPivots: THREE.Group[] = [];
  let tParent: THREE.Object3D = headPivot;
  const segLens = [0.28, 0.26, 0.24, 0.22];
  const segRadii: [number, number][] = [
    [0.14, 0.115],
    [0.115, 0.095],
    [0.095, 0.075],
    [0.075, 0.055],
  ];
  for (let i = 0; i < 4; i += 1) {
    const tp = new THREE.Group();
    if (i === 0) tp.position.set(0, -0.06, 0.34);
    else tp.position.set(0, -segLens[i - 1], 0.01);
    const cyl = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(segRadii[i][0], segRadii[i][1], segLens[i], 14)),
      skinMat
    );
    cyl.position.y = -segLens[i] * 0.5;
    cyl.castShadow = true;
    tp.add(cyl);
    tParent.add(tp);
    trunkPivots.push(tp);
    tParent = tp;
  }

  // --- BABY ELEPHANT CALF standing warmly right-front beside mom! ---
  const calfRoot = new THREE.Group();
  calfRoot.position.set(0.56, 0.48, 0.42);
  calfRoot.rotation.y = -0.62;
  motionGroup.add(calfRoot);

  const calfTorso = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.32, 20, 16)), calfSkinMat);
  calfTorso.scale.set(0.95, 0.96, 1.18);
  calfTorso.castShadow = true;
  calfTorso.receiveShadow = true;
  calfRoot.add(calfTorso);

  makeElephantLeg(calfRoot, calfSkinMat, 0.17, 0.2, 0.088, 0.36);
  makeElephantLeg(calfRoot, calfSkinMat, -0.17, 0.2, 0.088, 0.36);
  makeElephantLeg(calfRoot, calfSkinMat, 0.17, -0.18, 0.09, 0.36);
  makeElephantLeg(calfRoot, calfSkinMat, -0.17, -0.18, 0.09, 0.36);

  const calfHeadPivot = new THREE.Group();
  calfHeadPivot.position.set(0, 0.18, 0.32);
  calfRoot.add(calfHeadPivot);

  const calfSkull = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.28, 20, 16)), calfSkinMat);
  calfSkull.scale.set(1.06, 1.04, 1.0);
  calfSkull.castShadow = true;
  calfHeadPivot.add(calfSkull);

  const calfEarL = makeElephantEar(calfHeadPivot, calfSkinMat, 1, 0.25, 0.04, -0.04, 0.64);
  const calfEarR = makeElephantEar(calfHeadPivot, calfSkinMat, -1, -0.25, 0.04, -0.04, 0.64);

  const calfEyeL = makeElEye(calfHeadPivot, 0.145, 0.06, 0.23, 0.05);
  const calfEyeR = makeElEye(calfHeadPivot, -0.145, 0.06, 0.23, 0.05);

  // Cute stubby baby calf trunk curled cheerfully forward
  const calfTrunk = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.056, 0.22, 8, 12)), calfSkinMat);
  calfTrunk.rotation.x = 0.55;
  calfTrunk.position.set(0, -0.09, 0.26);
  calfTrunk.castShadow = true;
  calfHeadPivot.add(calfTrunk);

  const makeDummyLeg = (): WildlifeLegJoint => ({
    hip: new THREE.Group(),
    knee: new THREE.Group(),
  });
  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    makeDummyLeg(),
    makeDummyLeg(),
    makeDummyLeg(),
    makeDummyLeg(),
  ];

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, -0.22, 0.02);
  trunkPivots[3].add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0.52, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);

    neckPivot.rotation.set(pose.neckPitchX, pose.neckYawY, 0);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);

    leftEarPivot.rotation.y = pose.earFlapL;
    rightEarPivot.rotation.y = pose.earFlapR;

    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;
    tailPivot.rotation.set(pose.tailLiftX, pose.tailSwingY, 0);

    for (let i = 0; i < 4; i += 1) {
      trunkPivots[i].rotation.x = pose.trunkSegPitchX[i];
    }
    trunkPivots[0].rotation.z = pose.trunkSwayZ;
    trunkPivots[2].rotation.z = (pose.careSway ?? 0) * 0.24;

    // Adorable baby calf leaning affectionately into mama's trunk caress
    const cHop = pose.babyHopY ?? 0;
    const cEar = pose.babyEarFlap ?? 0;
    const cBlink = pose.babyBlinkScale ?? 1;
    calfRoot.position.y = 0.48 + cHop;
    calfHeadPivot.rotation.set(pose.babyPitchX ?? 0, pose.babyYawY ?? 0, (pose.careSway ?? 0) * 0.09);
    calfEarL.rotation.y = cEar;
    calfEarR.rotation.y = -cEar;
    calfEyeL.scale.y = cBlink;
    calfEyeR.scale.y = cBlink;

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.68 * sScale;
  };

  return {
    characterId: "wildlife_elephant_family",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    trunkPivots: trunkPivots as [THREE.Group, THREE.Group, THREE.Group, THREE.Group],
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

function createKhmerKramaTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Classic Cambodian crimson-red & ivory-cream woven krama checkerboard
    const cell = 32;
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        const evenX = x % 2 === 0;
        const evenY = y % 2 === 0;
        ctx.fillStyle = evenX && evenY
          ? "#b91c1c"
          : !evenX && !evenY
            ? "#f8f0df"
            : "#d95b52";
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
    // Fine woven thread cross-hatch texture
    ctx.strokeStyle = "rgba(60, 12, 12, 0.14)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 256; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    // Subtle dark-indigo border stripe accents
    ctx.fillStyle = "rgba(30, 41, 74, 0.35)";
    ctx.fillRect(0, 0, 256, 8);
    ctx.fillRect(0, 248, 256, 8);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCambodianKiteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Vibrant saffron-gold, crimson, and turquoise diamond panels
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(128, 0);
    ctx.lineTo(128, 128);
    ctx.lineTo(0, 128);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(256, 128);
    ctx.lineTo(256, 256);
    ctx.lineTo(128, 256);
    ctx.closePath();
    ctx.fill();

    // Central Khmer golden sunburst star
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(128, 128, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Bamboo cross-spar lines
    ctx.strokeStyle = "#5c3415";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 256);
    ctx.moveTo(0, 128);
    ctx.lineTo(256, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildPixarKiteBoyRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_khmer_kite_boy";

  const kramaTex = t.tex(createKhmerKramaTexture(maxAnisotropy));
  kramaTex.repeat.set(2.2, 1.0);
  const kiteTex = t.tex(createCambodianKiteTexture(maxAnisotropy));
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#7c4f2b", "#1c1109", maxAnisotropy));
  const shadowTex = t.tex(createSoftGroundShadowTexture());

  const skinMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xdca47a, roughness: 0.54, metalness: 0.02 }));
  const shirtMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfaf5eb, roughness: 0.86 }));
  const shortsMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.88 }));
  const kramaMat = t.mat(new THREE.MeshStandardMaterial({ map: kramaTex, roughness: 0.84, side: THREE.DoubleSide }));
  const hairMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1f1916, roughness: 0.44 }));
  const sandalMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x6b3e21, roughness: 0.72 }));
  const spoolMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.58 }));
  const eyeMat = t.mat(new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.1, metalness: 0.05 }));
  const blushMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.44 }));
  const smileTeethMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xfffaf0 }));
  const mouthDarkMat = t.mat(new THREE.MeshBasicMaterial({ color: 0x881337 }));
  const kiteMat = t.mat(new THREE.MeshStandardMaterial({ map: kiteTex, roughness: 0.45, side: THREE.DoubleSide }));
  const bambooMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x92612d, roughness: 0.74 }));

  // Soft contact shadow directly under the running boy
  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.35, 1.35)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.58, 0);
  motionGroup.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  // Cream short-sleeve village shirt torso
  const torso = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.19, 0.28, 8, 16)), shirtMat);
  torso.scale.set(1.06, 1.0, 0.86);
  torso.castShadow = true;
  breathGroup.add(torso);

  // Navy shorts hips
  const pelvis = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.195, 0.2, 0.19, 16)), shortsMat);
  pelvis.position.y = -0.18;
  pelvis.castShadow = true;
  breathGroup.add(pelvis);

  // Iconic woven Khmer Krama scarf draped around neck + 2 fluttering tails!
  const kramaCollar = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.175, 0.056, 12, 24)), kramaMat);
  kramaCollar.rotation.x = Math.PI / 2 + 0.12;
  kramaCollar.position.set(0, 0.2, 0.01);
  kramaCollar.castShadow = true;
  breathGroup.add(kramaCollar);

  const kramaTailL = new THREE.Group();
  kramaTailL.position.set(0.12, 0.18, -0.11);
  const kMeshL = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.11, 0.44, 0.025)), kramaMat);
  kMeshL.position.set(0.02, -0.2, -0.06);
  kMeshL.rotation.set(0.55, 0.2, 0.12);
  kMeshL.castShadow = true;
  kramaTailL.add(kMeshL);
  breathGroup.add(kramaTailL);

  const kramaTailR = new THREE.Group();
  kramaTailR.position.set(-0.1, 0.18, -0.11);
  const kMeshR = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.095, 0.36, 0.025)), kramaMat);
  kMeshR.position.set(-0.02, -0.16, -0.05);
  kMeshR.rotation.set(0.5, -0.15, -0.1);
  kMeshR.castShadow = true;
  kramaTailR.add(kMeshR);
  breathGroup.add(kramaTailR);

  // Joyful running boy legs (flush sandals at y = 0.000 in standing pose)
  const makeBoyLeg = (x: number): WildlifeLegJoint => {
    const hip = new THREE.Group();
    hip.position.set(x, -0.22, 0);
    const shortLeg = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.088, 0.078, 0.16, 12)), shortsMat);
    shortLeg.position.y = -0.06;
    shortLeg.castShadow = true;
    hip.add(shortLeg);

    const knee = new THREE.Group();
    knee.position.set(0, -0.14, 0);
    hip.add(knee);

    const shin = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.056, 0.14, 6, 10)), skinMat);
    shin.position.y = -0.11;
    shin.castShadow = true;
    knee.add(shin);

    const shoe = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.11, 0.06, 0.18)), sandalMat);
    shoe.position.set(0, -0.2, 0.03);
    shoe.castShadow = true;
    knee.add(shoe);

    bodyPivot.add(hip);
    return { hip, knee };
  };
  const legL = makeBoyLeg(0.1);
  const legR = makeBoyLeg(-0.1);
  const dummyLeg = (): WildlifeLegJoint => ({ hip: new THREE.Group(), knee: new THREE.Group() });
  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    legL,
    legR,
    dummyLeg(),
    dummyLeg(),
  ];

  // Expressive arms: Right holds wooden kite spool, Left swings joyfully!
  const makeArm = (side: 1 | -1): THREE.Group => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.24, 0.14, 0);
    const sleeve = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.068, 0.076, 0.14, 12)), shirtMat);
    sleeve.position.y = -0.05;
    sleeve.rotation.z = side * 0.22;
    shoulder.add(sleeve);

    const forearm = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.048, 0.22, 6, 10)), skinMat);
    forearm.position.set(side * 0.04, -0.22, 0.06);
    forearm.rotation.x = -0.45;
    forearm.castShadow = true;
    shoulder.add(forearm);

    const hand = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.056, 12, 10)), skinMat);
    hand.position.set(side * 0.04, -0.34, 0.14);
    shoulder.add(hand);

    bodyPivot.add(shoulder);
    return shoulder;
  };
  const armL = makeArm(1);
  const armR = makeArm(-1);

  // Wooden kite spool attached cleanly in right hand
  const spool = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 12)), spoolMat);
  spool.rotation.z = Math.PI / 2;
  spool.position.set(-0.04, -0.35, 0.2);
  armR.add(spool);
  const spoolAnchor = new THREE.Object3D();
  spoolAnchor.position.set(-0.04, -0.35, 0.22);
  armR.add(spoolAnchor);

  // Pixar oversized joyful Khmer boy head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.22, 0);
  bodyPivot.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.18, 0.01);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.24, 24, 18)), skinMat);
  cranium.scale.set(1.04, 1.0, 0.98);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Glossy dark hair cap with cute breezy front fringe tufts
  const hairCap = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.248, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.position.set(0, 0.02, -0.02);
  hairCap.rotation.x = -0.18;
  hairCap.castShadow = true;
  headPivot.add(hairCap);
  const hairTuft = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.075, 0.18, 10)), hairMat);
  hairTuft.position.set(0.04, 0.25, 0.1);
  hairTuft.rotation.set(0.55, 0, -0.25);
  headPivot.add(hairTuft);

  // Cute round ears flanking head
  for (const side of [1, -1] as const) {
    const ear = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.056, 12, 10)), skinMat);
    ear.position.set(side * 0.24, -0.01, -0.01);
    headPivot.add(ear);
  }
  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();
  const tailPivot = new THREE.Group();

  // Rosy cheeks + happy raised brows + big bright Pixar forward eyes
  const makeBoyEye = (side: 1 | -1): THREE.Group => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.095, 0.03, 0.2);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.058, 16, 14)), eyeMat);
    eye.rotation.y = -Math.PI / 2;
    ep.add(eye);
    headPivot.add(ep);

    const brow = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.014, 0.075, 6, 8)), hairMat);
    brow.rotation.z = Math.PI / 2 + side * -0.16;
    brow.position.set(side * 0.095, 0.115, 0.205);
    headPivot.add(brow);

    const blush = new THREE.Mesh(t.geo(new THREE.CircleGeometry(0.05, 14)), blushMat);
    blush.position.set(side * 0.145, -0.042, 0.185);
    blush.rotation.y = side * 0.52;
    headPivot.add(blush);
    return ep;
  };
  const leftEyePivot = makeBoyEye(1);
  const rightEyePivot = makeBoyEye(-1);

  // Cute button nose
  const nose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.03, 12, 10)), skinMat);
  nose.position.set(0, -0.025, 0.24);
  headPivot.add(nose);

  // HUGE joyful beaming Pixar open smile!
  const smileBack = new THREE.Mesh(
    t.geo(new THREE.CircleGeometry(0.088, 20, Math.PI, Math.PI)),
    mouthDarkMat
  );
  smileBack.position.set(0, -0.068, 0.222);
  headPivot.add(smileBack);
  const teethArc = new THREE.Mesh(
    t.geo(new THREE.BoxGeometry(0.145, 0.026, 0.018)),
    smileTeethMat
  );
  teethArc.position.set(0, -0.074, 0.228);
  headPivot.add(teethArc);

  // --- SOARING TRADITIONAL CAMBODIAN DIAMOND KITE ---
  const kiteGroup = new THREE.Group();
  kiteGroup.position.set(-0.35, 2.35, -0.45);
  root.add(kiteGroup);

  const diamond = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(0.84, 0.84)), kiteMat);
  diamond.rotation.z = Math.PI / 4;
  diamond.castShadow = true;
  kiteGroup.add(diamond);

  // Decorative bamboo cross-bars slightly proud of kite face
  const spineBar = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.012, 0.012, 1.18, 6)), bambooMat);
  spineBar.position.z = 0.012;
  kiteGroup.add(spineBar);
  const crossBar = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.012, 0.012, 1.16, 6)), bambooMat);
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.z = 0.012;
  kiteGroup.add(crossBar);

  const kiteAnchor = new THREE.Object3D();
  kiteAnchor.position.set(0, -0.04, 0.04);
  kiteGroup.add(kiteAnchor);

  // Colorful undulating ribbon streamers trailing from bottom & wingtips!
  const ribbonColors = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6];
  const ribbons: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const rMat = t.mat(new THREE.MeshBasicMaterial({ color: ribbonColors[i], side: THREE.DoubleSide }));
    const rib = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(0.075, 0.42)), rMat);
    rib.position.set((i === 1 ? -0.52 : i === 2 ? 0.52 : (i - 1.5) * 0.08), -0.62 - (i % 2) * 0.14, 0);
    kiteGroup.add(rib);
    ribbons.push(rib);
  }

  // Dynamic taut 3D kite string connecting spool hand -> soaring diamond kite!
  const stringPositions = new Float32Array(6);
  const stringGeo = t.geo(new THREE.BufferGeometry());
  stringGeo.setAttribute("position", new THREE.BufferAttribute(stringPositions, 3));
  const stringMat = t.mat(new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85 }));
  const kiteString = new THREE.Line(stringGeo, stringMat);
  kiteString.frustumCulled = false;
  root.add(kiteString);

  // Reusable local vectors (zero GC in render loop!)
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();

  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, 0, 0.25);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    motionGroup.position.set(pose.sideOffset, pose.bodyY, pose.forwardOffset);
    motionGroup.rotation.y = pose.yawOffset;

    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);

    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);
    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;

    armR.rotation.x = pose.armSwingR ?? -0.85;
    armL.rotation.x = pose.armSwingL ?? 0.35;

    const kw = pose.kramaWave ?? 0;
    kramaTailL.rotation.x = 0.25 + Math.abs(kw);
    kramaTailL.rotation.z = kw * 0.65;
    kramaTailR.rotation.x = 0.2 + Math.abs(kw) * 0.85;
    kramaTailR.rotation.z = -kw * 0.55;

    legL.hip.rotation.x = pose.legs[0].hipPitchX;
    legL.knee.rotation.x = pose.legs[0].kneePitchX;
    legR.hip.rotation.x = pose.legs[1].hipPitchX;
    legR.knee.rotation.x = pose.legs[1].kneePitchX;

    // Position soaring kite high above boy with graceful wind swoop
    const kAlt = pose.kiteAlt ?? 2.3;
    const kSway = pose.kiteSwayX ?? 0.25;
    const kRoll = pose.kiteRoll ?? 0;
    kiteGroup.position.set(pose.sideOffset * 0.45 + kSway, kAlt, -0.58);
    kiteGroup.rotation.set(0.28, Math.sin(pose.cycleProgress * Math.PI * 2) * 0.28, kRoll);

    for (let i = 0; i < ribbons.length; i += 1) {
      ribbons[i].rotation.z = Math.sin(pose.cycleProgress * Math.PI * 8 + i * 1.1) * 0.38;
      ribbons[i].rotation.x = 0.18 + Math.cos(pose.cycleProgress * Math.PI * 6 + i) * 0.18;
    }

    // Update taut kite string endpoints directly in root's local space (zero GC)
    root.updateMatrixWorld(true);
    spoolAnchor.getWorldPosition(tmpA);
    kiteAnchor.getWorldPosition(tmpB);
    root.worldToLocal(tmpA);
    root.worldToLocal(tmpB);
    stringPositions[0] = tmpA.x;
    stringPositions[1] = tmpA.y;
    stringPositions[2] = tmpA.z;
    stringPositions[3] = tmpB.x;
    stringPositions[4] = tmpB.y;
    stringPositions[5] = tmpB.z;
    stringGeo.attributes.position.needsUpdate = true;

    const sScale = pose.shadowScale ?? 1.0;
    shadowMesh.position.set(pose.sideOffset, 0.015, pose.forwardOffset);
    shadowMesh.scale.setScalar(sScale);
    shadowMat.opacity = 0.65 * sScale;
  };

  return {
    characterId: "wildlife_khmer_kite_boy",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

function createWovenReedMatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Warm golden-straw woven Cambodian kanteal reed mat
    ctx.fillStyle = "#c99f5c";
    ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? "rgba(154, 108, 42, 0.34)" : "rgba(242, 214, 148, 0.28)";
      ctx.fillRect(0, y, 512, 4);
    }
    for (let x = 0; x < 512; x += 12) {
      ctx.fillStyle = x % 24 === 0 ? "rgba(120, 82, 30, 0.22)" : "rgba(255, 232, 175, 0.18)";
      ctx.fillRect(x, 0, 5, 512);
    }
    // Traditional crimson & emerald border bands
    ctx.strokeStyle = "#991b1b";
    ctx.lineWidth = 22;
    ctx.strokeRect(20, 20, 472, 472);
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 36, 440, 440);
    // Subtle diamond weave center motifs
    ctx.strokeStyle = "rgba(124, 45, 18, 0.25)";
    ctx.lineWidth = 3;
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        const cx = 112 + col * 96;
        const cy = 112 + row * 96;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 22);
        ctx.lineTo(cx + 22, cy);
        ctx.lineTo(cx, cy + 22);
        ctx.lineTo(cx - 22, cy);
        ctx.closePath();
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createSampotPhamuongTexture(
  maxAnisotropy: number,
  baseHex: string,
  diamondHex: string,
  trimHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = diamondHex;
    for (let y = 16; y < 256; y += 32) {
      for (let x = 16; x < 256; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, y - 9);
        ctx.lineTo(x + 9, y);
        ctx.lineTo(x, y + 9);
        ctx.lineTo(x - 9, y);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, 224, 256, 18);
    ctx.fillRect(0, 246, 256, 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Helper to place a Pixar seated arm pair that smoothly transitions from
 * resting on the lap (`mix = 0`) into a graceful palms-together Khmer Sampeah (`mix = 1`).
 */
function applySampeahArms(
  armL: THREE.Group,
  armR: THREE.Group,
  foreL: THREE.Group,
  foreR: THREE.Group,
  mix: number,
  baseWidth = 0.21
): void {
  const m = Math.max(0, Math.min(1, mix));
  // Smooth sweep inward & upward so palms meet cleanly in front of chest/chin
  armL.position.x = baseWidth;
  armR.position.x = -baseWidth;
  armL.rotation.set(-0.22 - m * 0.72, 0.08 + m * 0.42, 0.14 + m * 0.16);
  armR.rotation.set(-0.22 - m * 0.72, -0.08 - m * 0.42, -0.14 - m * 0.16);
  foreL.rotation.set(-0.62 - m * 0.78, 0.08 + m * 0.34, -0.12 - m * 0.48);
  foreR.rotation.set(-0.62 - m * 0.78, -0.08 - m * 0.34, 0.12 + m * 0.48);
}

/**
 * Builds a graceful Pixar/3D young Cambodian girl (`wildlife_khmer_girl_sampeah`)
 * seated respectfully in `bot cheung` posture on a woven reed mat (`kanteal`),
 * performing the serene Khmer Sampeah palms-together greeting and resting peacefully.
 */
function buildPixarKhmerGirlSampeahRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_khmer_girl_sampeah";

  const matTex = t.tex(createWovenReedMatTexture(maxAnisotropy));
  const sampotTex = t.tex(
    createSampotPhamuongTexture(maxAnisotropy, "#6d28d9", "#c084fc", "#f59e0b")
  );
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#6b3f22", "#1c1008", maxAnisotropy));
  const shadowTex = t.tex(createSoftGroundShadowTexture());

  const skinMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe3b18a, roughness: 0.52, metalness: 0.02 }));
  const blouseMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.78 }));
  const sampotMat = t.mat(new THREE.MeshStandardMaterial({ map: sampotTex, roughness: 0.84 }));
  const hairMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1c1614, roughness: 0.42 }));
  const goldMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.78 }));
  const flowerMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.65 }));
  const matMat = t.mat(new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.92 }));
  const eyeMat = t.mat(new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.08, metalness: 0.04 }));
  const blushMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.36 }));
  const smileMat = t.mat(new THREE.MeshBasicMaterial({ color: 0x9f1239 }));

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.56, depthWrite: false })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.55, 1.35)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.004;
  root.add(shadowMesh);

  // Traditional woven Cambodian straw mat flush on stage ground
  const reedMat = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.38, 0.02, 1.18)), matMat);
  reedMat.position.y = 0.01;
  reedMat.receiveShadow = true;
  root.add(reedMat);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  // Seated base pivot flush on top of mat (y = 0.02)
  const seatBase = new THREE.Group();
  seatBase.position.y = 0.02;
  motionGroup.add(seatBase);

  // Folded skirt / side-tucked legs (`bot cheung`) resting neatly on mat
  const skirtBase = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.24, 0.36, 0.24, 20)), sampotMat);
  skirtBase.position.set(0, 0.12, 0.02);
  skirtBase.scale.set(1.18, 1.0, 1.08);
  skirtBase.castShadow = true;
  skirtBase.receiveShadow = true;
  seatBase.add(skirtBase);

  const foldedLeg = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.088, 0.3, 8, 14)), sampotMat);
  foldedLeg.rotation.z = Math.PI / 2;
  foldedLeg.rotation.y = 0.24;
  foldedLeg.position.set(0.08, 0.09, 0.18);
  foldedLeg.castShadow = true;
  seatBase.add(foldedLeg);

  const footR = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.068, 12, 10)), skinMat);
  footR.scale.set(0.88, 0.65, 1.25);
  footR.position.set(-0.22, 0.06, -0.02);
  seatBase.add(footR);

  // Upper body pivot bends gracefully forward during Sampeah bow
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.24, 0.02);
  seatBase.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  // Soft coral-rose Khmer silk blouse torso with gold belt sash
  const belt = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.205, 0.028, 10, 22)), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.02;
  breathGroup.add(belt);

  const torso = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.18, 0.26, 8, 16)), blouseMat);
  torso.scale.set(1.04, 1.0, 0.85);
  torso.position.y = 0.19;
  torso.castShadow = true;
  breathGroup.add(torso);

  // Golden collar trim necklace accent
  const collar = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.125, 0.02, 10, 20)), goldMat);
  collar.rotation.x = Math.PI / 2 + 0.14;
  collar.position.set(0, 0.34, 0.02);
  breathGroup.add(collar);

  // Articulated arms for smooth Sampeah palms-together greeting
  const makeArm = (side: 1 | -1) => {
    const upper = new THREE.Group();
    upper.position.set(side * 0.21, 0.31, 0.0);
    const puff = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.088, 12, 10)), blouseMat);
    puff.scale.set(1.0, 0.9, 0.95);
    puff.castShadow = true;
    upper.add(puff);

    const upperArm = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.048, 0.16, 6, 10)), skinMat);
    upperArm.position.y = -0.11;
    upperArm.castShadow = true;
    upper.add(upperArm);

    const fore = new THREE.Group();
    fore.position.set(0, -0.21, 0.01);
    const foreMesh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.042, 0.15, 6, 10)), skinMat);
    foreMesh.position.y = -0.095;
    foreMesh.castShadow = true;
    fore.add(foreMesh);

    // Graceful tapered flat palm for crisp lotus-bud Sampeah
    const palm = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.052, 12, 10)), skinMat);
    palm.scale.set(0.46, 1.32, 0.86);
    palm.position.set(0, -0.22, 0);
    fore.add(palm);

    upper.add(fore);
    breathGroup.add(upper);
    return { upper, fore };
  };
  const armL = makeArm(1);
  const armR = makeArm(-1);

  // Neck & adorable Pixar Khmer girl head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.36, 0.0);
  breathGroup.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.17, 0.01);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.225, 24, 18)), skinMat);
  cranium.scale.set(1.03, 1.0, 0.98);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Glossy dark hair cap + neat bun + golden jasmine hairpin
  const hairCap = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.236, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    hairMat
  );
  hairCap.position.set(0, 0.02, -0.02);
  hairCap.rotation.x = -0.22;
  hairCap.castShadow = true;
  headPivot.add(hairCap);

  const hairBun = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.115, 16, 12)), hairMat);
  hairBun.position.set(0, 0.12, -0.21);
  hairBun.castShadow = true;
  headPivot.add(hairBun);

  const pinBand = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.11, 0.014, 8, 18)), goldMat);
  pinBand.position.set(0, 0.12, -0.17);
  headPivot.add(pinBand);

  const blossom = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.044, 10, 8)), flowerMat);
  blossom.position.set(0.095, 0.15, -0.15);
  headPivot.add(blossom);

  for (const side of [1, -1] as const) {
    const ear = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.048, 12, 10)), skinMat);
    ear.position.set(side * 0.225, -0.01, -0.01);
    headPivot.add(ear);
    const earring = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.018, 8, 8)), goldMat);
    earring.position.set(side * 0.228, -0.06, -0.005);
    headPivot.add(earring);
  }

  // Forward-facing warm Pixar eyes (-PI/2 UV alignment) + rosy cheeks
  const makeEye = (side: 1 | -1): THREE.Group => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.088, 0.025, 0.19);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.052, 16, 14)), eyeMat);
    eye.rotation.y = -Math.PI / 2;
    ep.add(eye);
    headPivot.add(ep);

    const brow = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.011, 0.065, 6, 8)), hairMat);
    brow.rotation.z = Math.PI / 2 + side * -0.1;
    brow.position.set(side * 0.088, 0.102, 0.194);
    headPivot.add(brow);

    const blush = new THREE.Mesh(t.geo(new THREE.CircleGeometry(0.044, 12)), blushMat);
    blush.position.set(side * 0.132, -0.036, 0.175);
    blush.rotation.y = side * 0.48;
    headPivot.add(blush);
    return ep;
  };
  const leftEyePivot = makeEye(1);
  const rightEyePivot = makeEye(-1);

  const nose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.026, 10, 8)), skinMat);
  nose.position.set(0, -0.024, 0.226);
  headPivot.add(nose);

  const smile = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.056, 0.011, 8, 16, Math.PI)), smileMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.064, 0.205);
  headPivot.add(smile);

  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();
  const tailPivot = new THREE.Group();
  const dummyLeg = (): WildlifeLegJoint => ({ hip: new THREE.Group(), knee: new THREE.Group() });
  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    dummyLeg(),
    dummyLeg(),
    dummyLeg(),
    dummyLeg(),
  ];
  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, 0, 0.25);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    const sMix = pose.sampeahMix ?? 0;
    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);
    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;

    applySampeahArms(armL.upper, armR.upper, armL.fore, armR.fore, sMix, 0.21);
  };

  return {
    characterId: "wildlife_khmer_girl_sampeah",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

/**
 * Builds a heartwarming Pixar/3D Cambodian Grandmother & Grandchild duo (`wildlife_grandma_child`)
 * seated together on a traditional woven straw mat (`kanteal`), exchanging respectful Khmer Sampeah
 * greetings, loving blessing nods, and serene shared rest.
 */
function buildPixarGrandmaChildRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_grandma_child";

  const matTex = t.tex(createWovenReedMatTexture(maxAnisotropy));
  const kramaTex = t.tex(createKhmerKramaTexture(maxAnisotropy));
  kramaTex.repeat.set(2.0, 1.0);
  const grandmaSampotTex = t.tex(
    createSampotPhamuongTexture(maxAnisotropy, "#1e3a5f", "#64748b", "#d97706")
  );
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#5c3a21", "#1a1008", maxAnisotropy));
  const shadowTex = t.tex(createSoftGroundShadowTexture());

  const matMat = t.mat(new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.92 }));
  const skinGrandmaMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xd49f77, roughness: 0.56 }));
  const skinChildMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe3b189, roughness: 0.52 }));
  const ivoryBlouseMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfef8ec, roughness: 0.86 }));
  const grandmaSkirtMat = t.mat(new THREE.MeshStandardMaterial({ map: grandmaSampotTex, roughness: 0.86 }));
  const kramaMat = t.mat(new THREE.MeshStandardMaterial({ map: kramaTex, roughness: 0.84, side: THREE.DoubleSide }));
  const silverHairMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.56 }));
  const childHairMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1c1614, roughness: 0.44 }));
  const childShirtMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.82 }));
  const childShortMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 }));
  const goldMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.78 }));
  const flowerMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.65 }));
  const eyeMat = t.mat(new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.08, metalness: 0.04 }));
  const blushMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.36 }));
  const smileMat = t.mat(new THREE.MeshBasicMaterial({ color: 0x881337 }));

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.6, depthWrite: false })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(2.15, 1.48)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.004;
  root.add(shadowMesh);

  // Larger woven straw mat hosting both grandmother and grandchild
  const reedMat = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.96, 0.022, 1.28)), matMat);
  reedMat.position.y = 0.011;
  reedMat.receiveShadow = true;
  root.add(reedMat);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  // --- GRANDMOTHER (Left side, gently angled toward grandchild) ---
  const grandmaSeat = new THREE.Group();
  grandmaSeat.position.set(-0.42, 0.022, 0.02);
  grandmaSeat.rotation.y = 0.24;
  motionGroup.add(grandmaSeat);

  const gSkirt = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.27, 0.4, 0.26, 20)), grandmaSkirtMat);
  gSkirt.position.y = 0.13;
  gSkirt.scale.set(1.12, 1.0, 1.06);
  gSkirt.castShadow = true;
  grandmaSeat.add(gSkirt);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.26, 0);
  grandmaSeat.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  const gTorso = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.205, 0.3, 8, 16)), ivoryBlouseMat);
  gTorso.scale.set(1.06, 1.0, 0.88);
  gTorso.position.y = 0.22;
  gTorso.castShadow = true;
  breathGroup.add(gTorso);

  // Draped crimson-and-white Khmer krama shawl across grandma's shoulder
  const gShawl = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.21, 0.052, 10, 22)), kramaMat);
  gShawl.rotation.set(Math.PI / 2 + 0.36, 0.22, -0.35);
  gShawl.position.set(0.02, 0.33, 0.02);
  breathGroup.add(gShawl);

  const makeGrandmaArm = (side: 1 | -1) => {
    const upper = new THREE.Group();
    upper.position.set(side * 0.23, 0.34, 0);
    const sleeve = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.088, 12, 10)), ivoryBlouseMat);
    upper.add(sleeve);
    const uMesh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.052, 0.18, 6, 10)), skinGrandmaMat);
    uMesh.position.y = -0.12;
    uMesh.castShadow = true;
    upper.add(uMesh);

    const fore = new THREE.Group();
    fore.position.set(0, -0.22, 0.01);
    const fMesh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.044, 0.16, 6, 10)), skinGrandmaMat);
    fMesh.position.y = -0.1;
    fMesh.castShadow = true;
    fore.add(fMesh);
    const palm = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.054, 12, 10)), skinGrandmaMat);
    palm.scale.set(0.46, 1.3, 0.85);
    palm.position.y = -0.22;
    fore.add(palm);

    upper.add(fore);
    breathGroup.add(upper);
    return { upper, fore };
  };
  const gArmL = makeGrandmaArm(1);
  const gArmR = makeGrandmaArm(-1);

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.4, 0);
  breathGroup.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.18, 0.01);
  neckPivot.add(headPivot);

  const gHead = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.235, 24, 18)), skinGrandmaMat);
  gHead.scale.set(1.03, 1.0, 0.98);
  gHead.castShadow = true;
  headPivot.add(gHead);

  const gHair = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.244, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    silverHairMat
  );
  gHair.position.set(0, 0.025, -0.02);
  gHair.rotation.x = -0.2;
  headPivot.add(gHair);

  const gBun = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.11, 14, 12)), silverHairMat);
  gBun.position.set(0, 0.13, -0.22);
  headPivot.add(gBun);

  const gFlower = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.04, 10, 8)), flowerMat);
  gFlower.position.set(0.085, 0.15, -0.17);
  headPivot.add(gFlower);

  const makeGrandmaEye = (side: 1 | -1): THREE.Group => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.088, 0.025, 0.198);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.048, 14, 12)), eyeMat);
    eye.rotation.y = -Math.PI / 2;
    ep.add(eye);
    headPivot.add(ep);

    // Delicate round golden glasses rim
    const rim = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.06, 0.008, 8, 18)), goldMat);
    rim.position.set(side * 0.088, 0.025, 0.222);
    headPivot.add(rim);

    const brow = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.011, 0.064, 6, 8)), silverHairMat);
    brow.rotation.z = Math.PI / 2 + side * -0.08;
    brow.position.set(side * 0.088, 0.105, 0.2);
    headPivot.add(brow);
    return ep;
  };
  const leftEyePivot = makeGrandmaEye(1);
  const rightEyePivot = makeGrandmaEye(-1);
  const gBridge = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.055, 0.01, 0.01)), goldMat);
  gBridge.position.set(0, 0.028, 0.225);
  headPivot.add(gBridge);

  const gNose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.028, 10, 8)), skinGrandmaMat);
  gNose.position.set(0, -0.024, 0.236);
  headPivot.add(gNose);

  const gSmile = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.058, 0.011, 8, 16, Math.PI)), smileMat);
  gSmile.rotation.z = Math.PI;
  gSmile.position.set(0, -0.068, 0.215);
  headPivot.add(gSmile);

  // --- GRANDCHILD (Right side, facing slightly toward grandmother) ---
  const childSeat = new THREE.Group();
  childSeat.position.set(0.44, 0.022, 0.08);
  childSeat.rotation.y = -0.34;
  motionGroup.add(childSeat);

  const cBottom = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.2, 0.28, 0.18, 18)), childShortMat);
  cBottom.position.y = 0.09;
  cBottom.scale.set(1.12, 1.0, 1.06);
  cBottom.castShadow = true;
  childSeat.add(cBottom);

  const childBody = new THREE.Group();
  childBody.position.set(0, 0.18, 0);
  childSeat.add(childBody);

  const cTorso = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.155, 0.22, 8, 16)), childShirtMat);
  cTorso.scale.set(1.04, 1.0, 0.86);
  cTorso.position.y = 0.16;
  cTorso.castShadow = true;
  childBody.add(cTorso);

  const cKrama = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.145, 0.036, 10, 20)), kramaMat);
  cKrama.rotation.x = Math.PI / 2 + 0.1;
  cKrama.position.set(0, 0.29, 0.01);
  childBody.add(cKrama);

  const makeChildArm = (side: 1 | -1) => {
    const upper = new THREE.Group();
    upper.position.set(side * 0.18, 0.26, 0);
    const uMesh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.04, 0.13, 6, 10)), skinChildMat);
    uMesh.position.y = -0.09;
    uMesh.castShadow = true;
    upper.add(uMesh);

    const fore = new THREE.Group();
    fore.position.set(0, -0.17, 0.01);
    const fMesh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.036, 0.13, 6, 10)), skinChildMat);
    fMesh.position.y = -0.085;
    fore.add(fMesh);
    const palm = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.044, 10, 8)), skinChildMat);
    palm.scale.set(0.46, 1.3, 0.86);
    palm.position.y = -0.18;
    fore.add(palm);

    upper.add(fore);
    childBody.add(upper);
    return { upper, fore };
  };
  const cArmL = makeChildArm(1);
  const cArmR = makeChildArm(-1);

  const childHead = new THREE.Group();
  childHead.position.set(0, 0.44, 0.01);
  childBody.add(childHead);

  const cCranium = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.195, 22, 16)), skinChildMat);
  cCranium.scale.set(1.03, 1.0, 0.98);
  cCranium.castShadow = true;
  childHead.add(cCranium);

  const cHair = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.205, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    childHairMat
  );
  cHair.position.set(0, 0.02, -0.018);
  cHair.rotation.x = -0.18;
  childHead.add(cHair);

  const cEyeL = new THREE.Group();
  const cEyeR = new THREE.Group();
  for (const [side, ep] of [[1, cEyeL], [-1, cEyeR]] as const) {
    ep.position.set(side * 0.075, 0.024, 0.165);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.044, 14, 12)), eyeMat);
    eye.rotation.y = -Math.PI / 2;
    ep.add(eye);
    childHead.add(ep);

    const blush = new THREE.Mesh(t.geo(new THREE.CircleGeometry(0.038, 12)), blushMat);
    blush.position.set(side * 0.115, -0.032, 0.152);
    blush.rotation.y = side * 0.48;
    childHead.add(blush);
  }
  const cSmile = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.048, 0.01, 8, 16, Math.PI)), smileMat);
  cSmile.rotation.z = Math.PI;
  cSmile.position.set(0, -0.056, 0.178);
  childHead.add(cSmile);

  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();
  const tailPivot = new THREE.Group();
  const dummyLeg = (): WildlifeLegJoint => ({ hip: new THREE.Group(), knee: new THREE.Group() });
  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    dummyLeg(),
    dummyLeg(),
    dummyLeg(),
    dummyLeg(),
  ];
  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, 0, 0.25);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    const sMix = pose.sampeahMix ?? 0;
    const bless = pose.grandmaBless ?? sMix * 0.85;

    // Grandmother beams, gently bows, and returns a loving blessing Sampeah
    bodyPivot.rotation.set(pose.bodyPitchX * 0.55, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);
    headPivot.rotation.set(pose.headPitchX * 0.65, pose.headYawY, pose.headRollZ);
    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;
    applySampeahArms(gArmL.upper, gArmR.upper, gArmL.fore, gArmR.fore, bless, 0.23);

    // Grandchild raises palms respectfully in deep Khmer Sampeah toward grandma
    childBody.rotation.set((pose.babyPitchX ?? pose.bodyPitchX) * 0.95, pose.babyYawY ?? 0, -pose.bodyRollZ);
    childHead.rotation.set((pose.babyPitchX ?? pose.headPitchX) * 0.72, 0, 0);
    const cBlink = pose.babyBlinkScale ?? pose.blinkScale;
    cEyeL.scale.y = cBlink;
    cEyeR.scale.y = cBlink;
    applySampeahArms(cArmL.upper, cArmR.upper, cArmL.fore, cArmR.fore, sMix, 0.18);
  };

  return {
    characterId: "wildlife_grandma_child",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

interface RainEffectHandle {
  group: THREE.Group;
  update: (rainPhase: number) => void;
}

/**
 * Shared procedural 3D rain streaks (`LineSegments`) + wet puddle + expanding ripple rings.
 * Updates vertices strictly in-place (zero GC per frame).
 */
function createLocalRainEffect(
  t: ReturnType<typeof createTracker>,
  dropCount: number,
  radiusX: number,
  height: number,
  puddleZ: number,
  puddleRadius: number
): RainEffectHandle {
  const group = new THREE.Group();

  // Precomputed deterministic drop seeds (no Math.random jitter across reloads)
  const seeds = new Float32Array(dropCount * 4);
  for (let i = 0; i < dropCount; i += 1) {
    const h1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const h2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
    const h3 = Math.sin(i * 39.425 + 7.89) * 43758.5453;
    const h4 = Math.sin(i * 51.123 + 2.34) * 43758.5453;
    seeds[i * 4 + 0] = (h1 - Math.floor(h1) - 0.5) * radiusX * 2;
    seeds[i * 4 + 1] = h2 - Math.floor(h2);
    seeds[i * 4 + 2] = (h3 - Math.floor(h3) - 0.4) * 1.8;
    seeds[i * 4 + 3] = 0.75 + (h4 - Math.floor(h4)) * 0.55;
  }

  const posArray = new Float32Array(dropCount * 2 * 3);
  const rainGeo = t.geo(new THREE.BufferGeometry());
  rainGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
  const rainMat = t.mat(
    new THREE.LineBasicMaterial({
      color: 0xcbe8ff,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    })
  );
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  group.add(rainLines);

  // Shimmering reflective rain puddle directly in front of seated figure
  const puddleMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b6990,
      roughness: 0.08,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.72,
    })
  );
  const puddle = new THREE.Mesh(
    t.geo(new THREE.CircleGeometry(puddleRadius, 28)),
    puddleMat
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(0.08, 0.012, puddleZ);
  group.add(puddle);

  // 3 expanding concentric puddle ripple rings
  const rippleRings: THREE.Mesh[] = [];
  const rippleMats: THREE.MeshBasicMaterial[] = [];
  const ringGeo = t.geo(new THREE.RingGeometry(0.84, 1.0, 24));
  for (let i = 0; i < 3; i += 1) {
    const rMat = t.mat(
      new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const ring = new THREE.Mesh(ringGeo, rMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(
      (i - 1) * puddleRadius * 0.42,
      0.018,
      puddleZ + ((i % 2) * 2 - 1) * puddleRadius * 0.2
    );
    group.add(ring);
    rippleRings.push(ring);
    rippleMats.push(rMat);
  }

  const update = (rainPhase: number): void => {
    const streakLen = 0.26;
    const slantX = -0.055;
    for (let i = 0; i < dropCount; i += 1) {
      const bx = seeds[i * 4 + 0];
      const offset = seeds[i * 4 + 1];
      const bz = seeds[i * 4 + 2];
      const speed = seeds[i * 4 + 3];
      const frac = (offset + rainPhase * speed) % 1;
      const yTop = height * (1 - frac) + 0.1;
      const yBot = Math.max(0.02, yTop - streakLen);
      const xTop = bx - frac * 0.24;
      const base = i * 6;
      posArray[base + 0] = xTop;
      posArray[base + 1] = yTop;
      posArray[base + 2] = bz;
      posArray[base + 3] = xTop + slantX;
      posArray[base + 4] = yBot;
      posArray[base + 5] = bz;
    }
    rainGeo.attributes.position.needsUpdate = true;

    for (let i = 0; i < rippleRings.length; i += 1) {
      const p = (rainPhase + i / rippleRings.length) % 1;
      const rScale = 0.06 + p * (puddleRadius * 0.46);
      rippleRings[i].scale.setScalar(rScale);
      rippleMats[i].opacity = (1 - p) * 0.56;
    }
  };

  return { group, update };
}

/**
 * Helper to smoothly wrap seated arms forward around drawn-up knees (`hugMix: 0..1`).
 */
function applyKneeHugArms(
  armL: THREE.Group,
  armR: THREE.Group,
  foreL: THREE.Group,
  foreR: THREE.Group,
  hugMix: number
): void {
  const m = Math.max(0, Math.min(1, hugMix));
  armL.rotation.set(-0.55 - m * 0.58, 0.12 + m * 0.28, 0.1 + m * 0.14);
  armR.rotation.set(-0.55 - m * 0.58, -0.12 - m * 0.28, -0.1 - m * 0.14);
  foreL.rotation.set(-0.35 - m * 0.42, 0.22 + m * 0.62, -0.35 - m * 0.55);
  foreR.rotation.set(-0.35 - m * 0.42, -0.22 - m * 0.62, 0.35 + m * 0.55);
}

/**
 * Builds a poetic Pixar/3D Cambodian Youth (`wildlife_youth_rain`) sitting on a weathered
 * wooden porch bench, hugging both knees while watching falling 3D rain streaks and puddle ripples.
 */
function buildPixarYouthRainRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_youth_rain";

  const kramaTex = t.tex(createKhmerKramaTexture(maxAnisotropy));
  kramaTex.repeat.set(2.0, 1.0);
  const eyeTex = t.tex(createPixarAnimalEyeTexture("#4b6b8a", "#141d26", maxAnisotropy));
  const shadowTex = t.tex(createSoftGroundShadowTexture());

  const skinMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xdca57c, roughness: 0.52, metalness: 0.02 }));
  const shirtMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x3b6088, roughness: 0.84 }));
  const pantsMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 }));
  const hairMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1a1514, roughness: 0.42 }));
  const woodMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.86 }));
  const sandalMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x5c361c, roughness: 0.72 }));
  const kramaMat = t.mat(new THREE.MeshStandardMaterial({ map: kramaTex, roughness: 0.85, side: THREE.DoubleSide }));
  const eyeMat = t.mat(new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.08, metalness: 0.05 }));
  const mouthMat = t.mat(new THREE.MeshBasicMaterial({ color: 0x7c2d3a }));

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.62, depthWrite: false })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.75, 1.6)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.004;
  root.add(shadowMesh);

  // Weathered wooden porch step flush on ground
  const benchTop = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.08, 0.08, 0.54)), woodMat);
  benchTop.position.set(0, 0.14, -0.06);
  benchTop.castShadow = true;
  benchTop.receiveShadow = true;
  root.add(benchTop);
  for (const sx of [-0.42, 0.42]) {
    const leg = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.12, 0.14, 0.44)), woodMat);
    leg.position.set(sx, 0.07, -0.06);
    root.add(leg);
  }

  // Animated 3D falling rain streaks & reflective rippling puddle
  const rain = createLocalRainEffect(t, 42, 1.15, 2.55, 0.66, 0.58);
  root.add(rain.group);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const seatBase = new THREE.Group();
  seatBase.position.set(0, 0.18, -0.02);
  motionGroup.add(seatBase);

  // Seated pelvis & drawn-up bent knees flush on bench/ground
  const hips = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.195, 0.215, 0.16, 16)), pantsMat);
  hips.position.set(0, 0.08, 0);
  hips.castShadow = true;
  seatBase.add(hips);

  for (const side of [1, -1] as const) {
    // Thigh angled upward toward bent knee
    const thigh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.082, 0.24, 6, 12)), pantsMat);
    thigh.position.set(side * 0.115, 0.2, 0.15);
    thigh.rotation.x = Math.PI * 0.34;
    thigh.castShadow = true;
    seatBase.add(thigh);

    // Shin descending gently back toward bench front edge
    const shin = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.068, 0.25, 6, 12)), pantsMat);
    shin.position.set(side * 0.115, 0.13, 0.29);
    shin.rotation.x = -0.18;
    shin.castShadow = true;
    seatBase.add(shin);

    const sandal = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.11, 0.055, 0.18)), sandalMat);
    sandal.position.set(side * 0.115, 0.025, 0.34);
    sandal.castShadow = true;
    seatBase.add(sandal);
  }

  // Torso pivots gently forward toward knees
  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.16, -0.02);
  seatBase.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  const torso = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.19, 0.3, 8, 16)), shirtMat);
  torso.scale.set(1.06, 1.0, 0.88);
  torso.position.y = 0.22;
  torso.castShadow = true;
  breathGroup.add(torso);

  // Draped pale krama scarf collar
  const scarf = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.175, 0.045, 10, 22)), kramaMat);
  scarf.rotation.x = Math.PI / 2 + 0.14;
  scarf.position.set(0, 0.38, 0.01);
  breathGroup.add(scarf);

  // Articulated knee-hugging arms
  const makeArm = (side: 1 | -1) => {
    const upper = new THREE.Group();
    upper.position.set(side * 0.225, 0.34, 0.01);
    const sleeve = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.084, 12, 10)), shirtMat);
    upper.add(sleeve);
    const uMesh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.052, 0.18, 6, 10)), shirtMat);
    uMesh.position.y = -0.12;
    uMesh.castShadow = true;
    upper.add(uMesh);

    const fore = new THREE.Group();
    fore.position.set(0, -0.22, 0.01);
    const fMesh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.045, 0.18, 6, 10)), skinMat);
    fMesh.position.y = -0.11;
    fMesh.castShadow = true;
    fore.add(fMesh);
    const hand = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.052, 10, 8)), skinMat);
    hand.position.y = -0.23;
    fore.add(hand);

    upper.add(fore);
    breathGroup.add(upper);
    return { upper, fore };
  };
  const armL = makeArm(1);
  const armR = makeArm(-1);

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.41, 0.01);
  breathGroup.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.18, 0.02);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.23, 24, 18)), skinMat);
  cranium.scale.set(1.02, 1.02, 0.98);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Tousled glossy dark hair cap + side tufts
  const hairCap = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.24, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    hairMat
  );
  hairCap.position.set(0, 0.025, -0.02);
  hairCap.rotation.x = -0.2;
  headPivot.add(hairCap);
  const hairFringe = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.08, 0.18, 10)), hairMat);
  hairFringe.position.set(-0.04, 0.22, 0.13);
  hairFringe.rotation.set(0.68, 0, 0.22);
  headPivot.add(hairFringe);

  // Soulful forward-facing eyes (-PI/2 UV alignment)
  const makeEye = (side: 1 | -1): THREE.Group => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.09, 0.024, 0.195);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.052, 16, 14)), eyeMat);
    eye.rotation.y = -Math.PI / 2;
    ep.add(eye);
    headPivot.add(ep);

    const brow = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.012, 0.072, 6, 8)), hairMat);
    brow.rotation.z = Math.PI / 2 + side * 0.14;
    brow.position.set(side * 0.09, 0.105, 0.198);
    headPivot.add(brow);
    return ep;
  };
  const leftEyePivot = makeEye(1);
  const rightEyePivot = makeEye(-1);

  const nose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.028, 10, 8)), skinMat);
  nose.position.set(0, -0.025, 0.232);
  headPivot.add(nose);

  // Soft wistful curved mouth
  const mouth = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.048, 0.009, 8, 16, Math.PI)), mouthMat);
  mouth.position.set(0, -0.085, 0.208);
  headPivot.add(mouth);

  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();
  const tailPivot = new THREE.Group();
  const dummyLeg = (): WildlifeLegJoint => ({ hip: new THREE.Group(), knee: new THREE.Group() });
  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    dummyLeg(),
    dummyLeg(),
    dummyLeg(),
    dummyLeg(),
  ];
  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, 0, 0.25);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);
    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;
    applyKneeHugArms(armL.upper, armR.upper, armL.fore, armR.fore, pose.hugMix ?? 0.9);
    rain.update(pose.rainPhase ?? pose.cycleProgress);
  };

  return {
    characterId: "wildlife_youth_rain",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

/**
 * Builds an adorable wistful Pixar/3D Cambodian Child (`wildlife_child_rain`) hugging knees
 * tightly on a mossy garden stone step beside a glowing rain puddle with a floating paper boat.
 */
function buildPixarChildRainRig(maxAnisotropy: number): PixarWildlifeRig {
  const t = createTracker();
  const root = new THREE.Group();
  root.name = "pixar_child_rain";

  const eyeTex = t.tex(createPixarAnimalEyeTexture("#6b4423", "#1c1008", maxAnisotropy));
  const shadowTex = t.tex(createSoftGroundShadowTexture());

  const skinMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe3b189, roughness: 0.52, metalness: 0.02 }));
  const sweaterMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.88 }));
  const shortsMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.86 }));
  const hairMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1c1614, roughness: 0.44 }));
  const stoneMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 }));
  const mossMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.94 }));
  const boatMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.65 }));
  const eyeMat = t.mat(new THREE.MeshStandardMaterial({ map: eyeTex, roughness: 0.08, metalness: 0.04 }));
  const blushMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.34 }));
  const mouthMat = t.mat(new THREE.MeshBasicMaterial({ color: 0x9f1239 }));

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.58, depthWrite: false })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.55, 1.48)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.004;
  root.add(shadowMesh);

  // Mossy garden stone step flush on ground
  const stoneStep = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.92, 0.14, 0.52)), stoneMat);
  stoneStep.position.set(0, 0.07, -0.04);
  stoneStep.castShadow = true;
  stoneStep.receiveShadow = true;
  root.add(stoneStep);

  const mossPatch = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.18, 12, 8)), mossMat);
  mossPatch.scale.set(1.3, 0.22, 0.85);
  mossPatch.position.set(-0.32, 0.135, 0.14);
  root.add(mossPatch);

  // Falling 3D rain streaks & glowing rain puddle
  const rain = createLocalRainEffect(t, 38, 1.0, 2.35, 0.62, 0.52);
  root.add(rain.group);

  // Cute tiny folded yellow paper boat floating on the rain puddle!
  const paperBoat = new THREE.Group();
  paperBoat.position.set(0.12, 0.028, 0.62);
  const boatHull = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.085, 0.045, 0.055, 6)), boatMat);
  boatHull.scale.set(1.45, 1.0, 0.78);
  paperBoat.add(boatHull);
  const boatSail = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.052, 0.1, 4)), boatMat);
  boatSail.position.y = 0.068;
  boatSail.scale.set(0.65, 1.0, 1.2);
  paperBoat.add(boatSail);
  root.add(paperBoat);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const seatBase = new THREE.Group();
  seatBase.position.set(0, 0.14, -0.02);
  motionGroup.add(seatBase);

  const pelvis = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.165, 0.185, 0.13, 16)), shortsMat);
  pelvis.position.y = 0.065;
  seatBase.add(pelvis);

  // Cozy drawn-up bent legs tucked close
  for (const side of [1, -1] as const) {
    const thigh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.072, 0.18, 6, 10)), shortsMat);
    thigh.position.set(side * 0.1, 0.17, 0.13);
    thigh.rotation.x = Math.PI * 0.36;
    thigh.castShadow = true;
    seatBase.add(thigh);

    const shin = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.052, 0.18, 6, 10)), skinMat);
    shin.position.set(side * 0.1, 0.11, 0.25);
    shin.rotation.x = -0.2;
    shin.castShadow = true;
    seatBase.add(shin);

    const foot = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.062, 10, 8)), skinMat);
    foot.scale.set(0.95, 0.65, 1.35);
    foot.position.set(side * 0.1, 0.03, 0.29);
    seatBase.add(foot);
  }

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.13, -0.02);
  seatBase.add(bodyPivot);

  const breathGroup = new THREE.Group();
  bodyPivot.add(breathGroup);

  // Warm cozy mustard-amber sweater torso
  const torso = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.165, 0.23, 8, 16)), sweaterMat);
  torso.scale.set(1.06, 1.0, 0.88);
  torso.position.y = 0.18;
  torso.castShadow = true;
  breathGroup.add(torso);

  // Articulated knee-hugging arms
  const makeArm = (side: 1 | -1) => {
    const upper = new THREE.Group();
    upper.position.set(side * 0.19, 0.27, 0.01);
    const uMesh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.048, 0.14, 6, 10)), sweaterMat);
    uMesh.position.y = -0.095;
    uMesh.castShadow = true;
    upper.add(uMesh);

    const fore = new THREE.Group();
    fore.position.set(0, -0.175, 0.01);
    const fMesh = new THREE.Mesh(t.geo(new THREE.CapsuleGeometry(0.04, 0.14, 6, 10)), sweaterMat);
    fMesh.position.y = -0.088;
    fore.add(fMesh);
    const hand = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.046, 10, 8)), skinMat);
    hand.position.y = -0.18;
    fore.add(hand);

    upper.add(fore);
    breathGroup.add(upper);
    return { upper, fore };
  };
  const armL = makeArm(1);
  const armR = makeArm(-1);

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.34, 0.01);
  breathGroup.add(neckPivot);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.17, 0.02);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.22, 24, 18)), skinMat);
  cranium.scale.set(1.04, 1.0, 0.98);
  cranium.castShadow = true;
  headPivot.add(cranium);

  const hairCap = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.23, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.position.set(0, 0.02, -0.02);
  hairCap.rotation.x = -0.18;
  headPivot.add(hairCap);

  // Big bright wonder-filled forward-facing eyes (-PI/2 UV alignment)
  const makeEye = (side: 1 | -1): THREE.Group => {
    const ep = new THREE.Group();
    ep.position.set(side * 0.086, 0.024, 0.188);
    const eye = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.056, 16, 14)), eyeMat);
    eye.rotation.y = -Math.PI / 2;
    ep.add(eye);
    headPivot.add(ep);

    const blush = new THREE.Mesh(t.geo(new THREE.CircleGeometry(0.042, 12)), blushMat);
    blush.position.set(side * 0.13, -0.036, 0.17);
    blush.rotation.y = side * 0.48;
    headPivot.add(blush);
    return ep;
  };
  const leftEyePivot = makeEye(1);
  const rightEyePivot = makeEye(-1);

  const nose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.026, 10, 8)), skinMat);
  nose.position.set(0, -0.026, 0.224);
  headPivot.add(nose);

  const mouth = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.042, 0.009, 8, 16, Math.PI)), mouthMat);
  mouth.position.set(0, -0.08, 0.198);
  headPivot.add(mouth);

  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();
  const tailPivot = new THREE.Group();
  const dummyLeg = (): WildlifeLegJoint => ({ hip: new THREE.Group(), knee: new THREE.Group() });
  const legs: [WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint, WildlifeLegJoint] = [
    dummyLeg(),
    dummyLeg(),
    dummyLeg(),
    dummyLeg(),
  ];
  const drinkTipAnchor = new THREE.Object3D();
  drinkTipAnchor.position.set(0, 0, 0.25);
  headPivot.add(drinkTipAnchor);

  const applyPose = (pose: WildlifePose): void => {
    bodyPivot.rotation.set(pose.bodyPitchX, 0, pose.bodyRollZ);
    breathGroup.scale.set(pose.breathScaleXZ, pose.breathScaleY, pose.breathScaleXZ);
    headPivot.rotation.set(pose.headPitchX, pose.headYawY, pose.headRollZ);
    leftEyePivot.scale.y = pose.blinkScale;
    rightEyePivot.scale.y = pose.blinkScale;
    applyKneeHugArms(armL.upper, armR.upper, armL.fore, armR.fore, pose.hugMix ?? 0.94);

    const rp = pose.rainPhase ?? pose.cycleProgress;
    rain.update(rp);
    // Paper boat gently bobs on the rippling puddle
    paperBoat.position.y = 0.028 + Math.sin(pose.cycleProgress * Math.PI * 6) * 0.008;
    paperBoat.rotation.z = Math.sin(pose.cycleProgress * Math.PI * 4) * 0.09;
    paperBoat.rotation.y = Math.sin(pose.cycleProgress * Math.PI * 2) * 0.22;
  };

  return {
    characterId: "wildlife_child_rain",
    root,
    motionGroup,
    bodyPivot,
    breathGroup,
    neckPivot,
    headPivot,
    leftEarPivot,
    rightEarPivot,
    leftEyePivot,
    rightEyePivot,
    tailPivot,
    legs,
    drinkTipAnchor,
    shadowMesh,
    applyPose,
    getDrinkContactWorld: (out) => drinkTipAnchor.getWorldPosition(out),
    dispose: t.dispose,
  };
}

export function buildPixarWildlifeRigById(
  id: Story3DWildlifeCharacterId,
  maxAnisotropy = 4
): PixarWildlifeRig {
  if (id === "wildlife_elephant") {
    return buildPixarElephantRig(maxAnisotropy);
  }
  if (id === "wildlife_eagle") {
    return buildPixarEagleRig(maxAnisotropy);
  }
  if (id === "wildlife_tiger_cub") {
    return buildPixarTigerCubRig(maxAnisotropy);
  }
  if (id === "wildlife_monkey") {
    return buildPixarMonkeyRig(maxAnisotropy);
  }
  if (id === "wildlife_tiger") {
    return buildPixarTigerRig(maxAnisotropy);
  }
  if (id === "wildlife_crocodile") {
    return buildPixarCrocodileRig(maxAnisotropy);
  }
  if (id === "wildlife_muntjac") {
    return buildPixarMuntjacRig(maxAnisotropy);
  }
  if (id === "wildlife_rabbit") {
    return buildPixarRabbitRig(maxAnisotropy);
  }
  if (id === "wildlife_wolf") {
    return buildPixarWolfRig(maxAnisotropy);
  }
  if (id === "wildlife_bear") {
    return buildPixarBearRig(maxAnisotropy);
  }
  if (id === "wildlife_owl") {
    return buildPixarOwlRig(maxAnisotropy);
  }
  if (id === "wildlife_snake") {
    return buildPixarSnakeRig(maxAnisotropy);
  }
  if (id === "wildlife_bird_family") {
    return buildPixarBirdFamilyRig(maxAnisotropy);
  }
  if (id === "wildlife_elephant_family") {
    return buildPixarElephantFamilyRig(maxAnisotropy);
  }
  if (id === "wildlife_khmer_kite_boy") {
    return buildPixarKiteBoyRig(maxAnisotropy);
  }
  if (id === "wildlife_khmer_girl_sampeah") {
    return buildPixarKhmerGirlSampeahRig(maxAnisotropy);
  }
  if (id === "wildlife_grandma_child") {
    return buildPixarGrandmaChildRig(maxAnisotropy);
  }
  if (id === "wildlife_youth_rain") {
    return buildPixarYouthRainRig(maxAnisotropy);
  }
  if (id === "wildlife_child_rain") {
    return buildPixarChildRainRig(maxAnisotropy);
  }
  return buildPixarDeerRig(maxAnisotropy);
}
