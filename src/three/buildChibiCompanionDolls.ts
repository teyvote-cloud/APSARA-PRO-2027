import * as THREE from "three";
import type { DollCharacterId } from "../utils/roamingDollState";
import { buildChibiApsaraDoll, type ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import {
  buildChibiKhmerElderDoll,
  buildChibiKhmerGhostWomanDoll,
  buildChibiKhmerKidDoll,
  buildChibiKhmerManDoll,
  buildChibiKhmerWomanDoll,
} from "./buildChibiKhmerPeopleDolls";
import {
  buildChibiKhmerGrandmaDoll,
  buildChibiKhmerKramaBoyDoll,
  buildChibiKhmerKramaManDoll,
} from "./buildChibiKhmerKramaDolls";
import { buildGoldenKhmerBoyRig } from "./buildGoldenKhmerBoyRig";
import {
  buildChibiChineseElderDoll,
  buildChibiChineseKidDoll,
  buildChibiChineseManDoll,
  buildChibiChineseWomanDoll,
} from "./buildChibiChineseDolls";
import {
  buildChibiChineseFemaleLifeDoll,
  buildChibiChineseMaleLifeDoll,
} from "./buildChibiChineseLifeDolls";
import {
  buildChibiKhmerFemaleLifeDoll,
  buildChibiKhmerMaleLifeDoll,
} from "./buildChibiKhmerLifeDolls";
import {
  buildChibiJapaneseElderDoll,
  buildChibiJapaneseKidDoll,
  buildChibiJapaneseManDoll,
  buildChibiJapaneseWomanDoll,
  buildChibiJapaneseYureiDoll,
} from "./buildChibiJapaneseDolls";
import {
  buildChibiJapaneseFemaleLifeDoll,
  buildChibiJapaneseMaleLifeDoll,
} from "./buildChibiJapaneseLifeDolls";
import {
  buildChibiKoreanFemaleLifeDoll,
  buildChibiKoreanMaleLifeDoll,
} from "./buildChibiKoreanLifeDolls";
import {
  buildChibiIndianElderDoll,
  buildChibiIndianKidDoll,
  buildChibiIndianManDoll,
  buildChibiIndianWomanDoll,
} from "./buildChibiIndianDolls";
import {
  buildChibiIndianFemaleLifeDoll,
  buildChibiIndianMaleLifeDoll,
} from "./buildChibiIndianLifeDolls";
import {
  buildChibiThaiFemaleLifeDoll,
  buildChibiThaiMaleLifeDoll,
} from "./buildChibiThaiLifeDolls";
import {
  buildChibiVietnameseFemaleLifeDoll,
  buildChibiVietnameseMaleLifeDoll,
} from "./buildChibiVietnameseLifeDolls";
import {
  buildChibiFilipinoFemaleLifeDoll,
  buildChibiFilipinoMaleLifeDoll,
} from "./buildChibiFilipinoLifeDolls";
import {
  buildChibiMalaysianFemaleLifeDoll,
  buildChibiMalaysianMaleLifeDoll,
} from "./buildChibiMalaysianLifeDolls";
import {
  buildChibiEnglishFemaleLifeDoll,
  buildChibiEnglishMaleLifeDoll,
} from "./buildChibiEnglishLifeDolls";
import {
  buildChibiFrenchFemaleLifeDoll,
  buildChibiFrenchMaleLifeDoll,
} from "./buildChibiFrenchLifeDolls";
import {
  buildChibiRussianFemaleLifeDoll,
  buildChibiRussianMaleLifeDoll,
} from "./buildChibiRussianLifeDolls";
import {
  buildChibiAmericanFemaleLifeDoll,
  buildChibiAmericanMaleLifeDoll,
} from "./buildChibiAmericanLifeDolls";
import {
  buildChibiMongolianFemaleLifeDoll,
  buildChibiMongolianMaleLifeDoll,
} from "./buildChibiMongolianLifeDolls";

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

function createTintedEyeTexture(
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
    ctx.fillStyle = "#120e16";
    ctx.beginPath();
    ctx.ellipse(128, 128, 86, 98, 0, 0, Math.PI * 2);
    ctx.fill();

    const iris = ctx.createRadialGradient(128, 118, 18, 128, 134, 76);
    iris.addColorStop(0, "#101418");
    iris.addColorStop(0.56, irisMid);
    iris.addColorStop(0.86, irisEdge);
    iris.addColorStop(1, "#18121a");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, 72, 82, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0c090e";
    ctx.beginPath();
    ctx.ellipse(128, 124, 41, 47, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(100, 92, 23, 27, -0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = sparkleHex;
    ctx.beginPath();
    ctx.arc(154, 158, 12, 0, Math.PI * 2);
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
  // Upright flattened oval stays clearly visible in orthographic front view
  const shadowMesh = new THREE.Mesh(
    tracker.trackGeo(new THREE.PlaneGeometry(1.18, 0.3)),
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
 * Hanuman Warrior Chibi (ហនុមាន) — pearl-white monkey prince with emerald-and-gold
 * Khmer armor, curved tail, golden headband crest, and playful double-ended golden staff.
 */
export function buildChibiHanumanDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const furMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.78, metalness: 0.0 })
  );
  const faceMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf3cfb6, roughness: 0.68, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: 0.62,
    })
  );
  const emeraldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.66, metalness: 0.14 })
  );
  const armorDarkMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.62, metalness: 0.18 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.25, metalness: 0.9 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.7,
      roughness: 0.15,
      metalness: 0.25,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xd97706,
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.55,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createTintedEyeTexture("#0f766e", "#f59e0b", "#d1fae5", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Warrior sampot-chong-kben dhoti
  const skirtPoints = [
    new THREE.Vector2(0.41, 0.0),
    new THREE.Vector2(0.39, 0.14),
    new THREE.Vector2(0.3, 0.3),
    new THREE.Vector2(0.24, 0.41),
    new THREE.Vector2(0.0, 0.41),
  ];
  const dhoti = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPoints, 22)), emeraldMat);
  dhoti.position.y = -0.02;
  bodyPivot.add(dhoti);

  const belt = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.26, 0.044, 12, 24)), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.34;
  bodyPivot.add(belt);

  const beltGem = new THREE.Mesh(t.trackGeo(new THREE.OctahedronGeometry(0.068, 0)), crownGemMat);
  beltGem.position.set(0, 0.34, 0.28);
  bodyPivot.add(beltGem);

  // 2. Torso + crossed golden armor straps
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.22, 0.25, 0.37, 18)),
    armorDarkMat
  );
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.22, 0.045, 10, 24)), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.72;
  bodyPivot.add(collar);

  // 3. Playful curved white monkey tail (leftRibbonPivot swings it dynamically!)
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(0, 0.24, -0.22);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.24, -0.04, -0.26),
    new THREE.Vector3(-0.46, 0.26, -0.18),
    new THREE.Vector3(-0.34, 0.58, -0.06),
  ]);
  leftRibbonPivot.add(
    new THREE.Mesh(t.trackGeo(new THREE.TubeGeometry(tailCurve, 18, 0.045, 8, false)), furMat)
  );
  const tailTip = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 10, 10)), goldMat);
  tailTip.position.set(-0.34, 0.58, -0.06);
  leftRibbonPivot.add(tailTip);
  bodyPivot.add(leftRibbonPivot);

  // Right golden battle scarf ribbon
  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.21, 0.64, -0.1);
  const scarfCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.26, -0.06, -0.12),
    new THREE.Vector3(0.42, -0.34, -0.06),
    new THREE.Vector3(0.32, -0.66, 0.04),
  ]);
  rightRibbonPivot.add(
    new THREE.Mesh(t.trackGeo(new THREE.TubeGeometry(scarfCurve, 14, 0.036, 8, false)), goldMat)
  );
  bodyPivot.add(rightRibbonPivot);

  // 4. Legs
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.02, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.088, 0.18, 6, 12)), furMat);
    leg.position.y = -0.18;
    pivot.add(leg);

    const anklet = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.092, 0.022, 8, 16)), goldMat);
    anklet.rotation.x = Math.PI / 2;
    anklet.position.y = -0.28;
    pivot.add(anklet);

    const foot = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.11, 12, 10)), emeraldMat);
    foot.scale.set(0.96, 0.62, 1.32);
    foot.position.set(0, -0.34, 0.04);
    pivot.add(foot);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 5. Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.255, 0.66, 0);
    const cap = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.11, 0.14, 12)), goldMat);
    cap.rotation.z = side * -0.85;
    cap.position.set(side * 0.05, 0.04, 0);
    pivot.add(cap);

    const arm = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.072, 0.24, 6, 12)), furMat);
    arm.position.y = -0.17;
    pivot.add(arm);

    const band = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.075, 0.02, 8, 14)), goldMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.28;
    pivot.add(band);

    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.086, 12, 10)), furMat);
    hand.position.y = -0.35;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 6. Golden playful warrior staff (Dambang) in right hand
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.36, 0.08);
  const shaft = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 10)),
    goldMat
  );
  shaft.rotation.x = Math.PI / 2;
  shaft.position.z = 0.2;
  hammerPivot.add(shaft);

  const orbFront = new THREE.Mesh(t.trackGeo(new THREE.OctahedronGeometry(0.11, 0)), wandGlowMat);
  orbFront.position.set(0, 0, 0.56);
  hammerPivot.add(orbFront);

  const orbBack = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 10, 10)), crownGemMat);
  orbBack.position.set(0, 0, -0.16);
  hammerPivot.add(orbBack);
  rightArmPivot.add(hammerPivot);

  // 7. Big cute Hanuman head
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.42, 24, 20)), furMat);
  head.scale.set(1.08, 0.94, 0.98);
  head.position.y = 0.36;
  headPivot.add(head);

  // Soft peach face mask patch
  const muzzle = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.32, 20, 16)), faceMat);
  muzzle.scale.set(1.12, 0.85, 0.58);
  muzzle.position.set(0, 0.3, 0.26);
  headPivot.add(muzzle);

  // Cute round monkey ears
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.145, 14, 12)), furMat);
    ear.position.set(side * 0.45, 0.38, -0.02);
    headPivot.add(ear);
    const inner = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.09, 10, 10)), faceMat);
    inner.scale.set(0.85, 0.9, 0.45);
    inner.position.set(side * 0.45, 0.38, 0.08);
    headPivot.add(inner);
  }

  // Cheeks + eyes + smile
  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.078, 16));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.22, 0.25, 0.42);
  cheekL.rotation.y = -0.35;
  headPivot.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.22, 0.25, 0.42);
  cheekR.rotation.y = 0.35;
  headPivot.add(cheekR);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.22, 0.23));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.155, 0.37, 0.428);
  leftEyePivot.rotation.y = -0.18;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.155, 0.37, 0.428);
  rightEyePivot.rotation.y = 0.18;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.225, 0.445);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.078, 0.018, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.062, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x6b1628 }))
  );
  mouthOpenMesh.position.set(0, -0.014, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  // Golden warrior headband + upright flame crest
  const bandHead = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.39, 0.052, 12, 26)),
    goldMat
  );
  bandHead.rotation.x = Math.PI / 2;
  bandHead.position.set(0, 0.65, -0.01);
  headPivot.add(bandHead);

  const crest = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.19, 0.56, 8)), goldMat);
  crest.position.set(0, 0.94, 0.02);
  headPivot.add(crest);

  const crownGem = new THREE.Mesh(t.trackGeo(new THREE.OctahedronGeometry(0.088, 0)), crownGemMat);
  crownGem.position.set(0, 0.72, 0.37);
  headPivot.add(crownGem);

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
 * Sovannmaccha / Royal Lotus Spirit Chibi (សុវណ្ណមច្ឆា) — turquoise & coral-gold
 * pleated lotus skirt, scalloped sea-lotus crown, flowing coral ribbons, and pearl bubble wand.
 */
export function buildChibiLotusDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7cfbc, roughness: 0.65, metalness: 0.0 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      roughness: 0.75,
      metalness: 0.0,
      transparent: true,
      opacity: 0.66,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f2a3d, roughness: 0.34, metalness: 0.22 })
  );
  const aquaMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.56, metalness: 0.16 })
  );
  const coralMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.62, metalness: 0.12 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.26, metalness: 0.88 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0xdb2777,
      emissiveIntensity: 0.65,
      roughness: 0.14,
      metalness: 0.22,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x0891b2,
      emissiveIntensity: 0.7,
      roughness: 0.16,
      metalness: 0.35,
    })
  );
  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xbe185d, roughness: 0.55, metalness: 0.0 })
  );
  const eyeTex = t.trackTex(createTintedEyeTexture("#0284c7", "#38bdf8", "#fce7f3", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Shimmering layered lotus-fin skirt
  const skirtPoints = [
    new THREE.Vector2(0.49, 0.0),
    new THREE.Vector2(0.43, 0.13),
    new THREE.Vector2(0.32, 0.29),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.0, 0.42),
  ];
  const skirt = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPoints, 24)), aquaMat);
  skirt.position.y = -0.04;
  bodyPivot.add(skirt);

  const hem = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.47, 0.036, 10, 28)), coralMat);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = -0.02;
  bodyPivot.add(hem);

  const belt = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.255, 0.04, 10, 24)), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.35;
  bodyPivot.add(belt);

  // 2. Coral-gold pearl bodice
  const torso = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.21, 0.245, 0.36, 18)),
    coralMat
  );
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.21, 0.04, 10, 22)), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.72;
  bodyPivot.add(collar);

  // 3. Flowing translucent coral-gold sea ribbons
  const buildRibbon = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.22, 0.63, -0.08);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.3, -0.08, -0.14),
      new THREE.Vector3(side * 0.45, -0.4, -0.08),
      new THREE.Vector3(side * 0.32, -0.76, 0.04),
    ]);
    pivot.add(
      new THREE.Mesh(
        t.trackGeo(new THREE.TubeGeometry(curve, 16, 0.038, 8, false)),
        side === -1 ? wandGlowMat : goldMat
      )
    );
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftRibbonPivot = buildRibbon(-1);
  const rightRibbonPivot = buildRibbon(1);

  // 4. Legs + coral slippers
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.135, 0.02, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.082, 0.18, 6, 12)), skinMat);
    leg.position.y = -0.18;
    pivot.add(leg);
    const shoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.105, 12, 10)), aquaMat);
    shoe.scale.set(0.95, 0.62, 1.32);
    shoe.position.set(0, -0.34, 0.04);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 5. Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.245, 0.66, 0);
    const arm = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.068, 0.24, 6, 12)), skinMat);
    arm.position.y = -0.17;
    pivot.add(arm);
    const cuff = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.072, 0.018, 8, 14)), goldMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.28;
    pivot.add(cuff);
    const hand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.082, 12, 10)), skinMat);
    hand.position.y = -0.35;
    pivot.add(hand);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 6. Glowing pearl lotus bubble wand in right hand
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.36, 0.06);
  const stem = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.022, 0.02, 0.44, 10)),
    goldMat
  );
  stem.rotation.x = Math.PI / 2;
  stem.position.z = 0.2;
  hammerPivot.add(stem);

  const ring = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.14, 0.026, 10, 20)), goldMat);
  ring.position.set(0, 0, 0.46);
  hammerPivot.add(ring);

  const pearl = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.095, 14, 12)), wandGlowMat);
  pearl.position.set(0, 0, 0.46);
  hammerPivot.add(pearl);
  rightArmPivot.add(hammerPivot);

  // 7. Cute head + side fin ears + lotus tiara crown
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.415, 24, 20)), skinMat);
  head.scale.set(1.06, 0.96, 0.98);
  head.position.y = 0.36;
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.44, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.position.set(0, 0.44, -0.05);
  hairCap.rotation.x = -0.34;
  headPivot.add(hairCap);

  // Cute golden aquatic fin ears
  for (const side of [-1, 1] as const) {
    const fin = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.12, 0.34, 6)), aquaMat);
    fin.scale.set(0.45, 1.0, 1.1);
    fin.position.set(side * 0.46, 0.38, -0.04);
    fin.rotation.z = side * -1.05;
    headPivot.add(fin);
  }

  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.082, 16));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.24, 0.24, 0.355);
  cheekL.rotation.y = -0.5;
  headPivot.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.24, 0.24, 0.355);
  cheekR.rotation.y = 0.5;
  headPivot.add(cheekR);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.22, 0.24));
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

  // Scalloped lotus petal tiara crown
  const crownBand = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.37, 0.044, 12, 26)),
    goldMat
  );
  crownBand.rotation.x = Math.PI / 2;
  crownBand.position.set(0, 0.68, -0.02);
  headPivot.add(crownBand);

  for (let i = -2; i <= 2; i += 1) {
    const petal = new THREE.Mesh(
      t.trackGeo(new THREE.ConeGeometry(0.09, i === 0 ? 0.36 : 0.24, 6)),
      i % 2 === 0 ? coralMat : goldMat
    );
    const angle = i * 0.4;
    petal.position.set(Math.sin(angle) * 0.31, 0.78 + (i === 0 ? 0.08 : 0.02), Math.cos(angle) * 0.22);
    petal.rotation.z = -angle * 0.8;
    headPivot.add(petal);
  }

  const crownGem = new THREE.Mesh(t.trackGeo(new THREE.OctahedronGeometry(0.075, 0)), crownGemMat);
  crownGem.position.set(0, 0.78, 0.33);
  headPivot.add(crownGem);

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
 * Baby Golden Elephant Chibi (កូនដំរីមាស) — adorable soft slate-ivory royal elephant
 * standing playfully with big floppy ears, curled trunk, tiny ivory tusks, crimson-gold
 * temple skirt, and a glowing golden lotus bell mallet.
 */
export function buildChibiElephantDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72, metalness: 0.04 })
  );
  const innerEarMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.8, metalness: 0.0 })
  );
  const ivoryMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.36, metalness: 0.06 })
  );
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: 0.58,
    })
  );
  const crimsonMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.68, metalness: 0.12 })
  );
  const goldMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.9 })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xd97706,
      emissiveIntensity: 0.68,
      roughness: 0.15,
      metalness: 0.35,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfca5a5,
      emissive: 0xe11d48,
      emissiveIntensity: 0.58,
      roughness: 0.2,
      metalness: 0.4,
    })
  );
  const eyeTex = t.trackTex(createTintedEyeTexture("#451a03", "#d97706", "#fef3c7", maxAnisotropy));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));

  // 1. Royal crimson temple skirt / blanket
  const skirtPoints = [
    new THREE.Vector2(0.45, 0.0),
    new THREE.Vector2(0.42, 0.14),
    new THREE.Vector2(0.35, 0.28),
    new THREE.Vector2(0.28, 0.42),
    new THREE.Vector2(0.0, 0.42),
  ];
  const skirt = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPoints, 22)), crimsonMat);
  skirt.position.y = -0.02;
  bodyPivot.add(skirt);

  const hem = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.44, 0.036, 10, 26)), goldMat);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.0;
  bodyPivot.add(hem);

  // 2. Plump cute torso + golden bell collar
  const torso = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.3, 18, 16)), skinMat);
  torso.scale.set(1.02, 0.92, 0.96);
  torso.position.y = 0.5;
  bodyPivot.add(torso);

  const collar = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.26, 0.04, 10, 22)), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.68;
  bodyPivot.add(collar);

  const bell = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10)), crownGemMat);
  bell.position.set(0, 0.6, 0.28);
  bodyPivot.add(bell);

  // Floppy ribbons / tiny temple ear-tassels animated by ribbon pivots
  const buildTassel = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.24, 0.6, -0.14);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.22, -0.12, -0.1),
      new THREE.Vector3(side * 0.34, -0.4, -0.04),
    ]);
    pivot.add(
      new THREE.Mesh(t.trackGeo(new THREE.TubeGeometry(curve, 12, 0.032, 8, false)), goldMat)
    );
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftRibbonPivot = buildTassel(-1);
  const rightRibbonPivot = buildTassel(1);

  // 3. Cute chunky elephant legs + golden anklets
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.16, 0.04, 0);
    const leg = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.115, 0.13, 0.32, 14)), skinMat);
    leg.position.y = -0.16;
    pivot.add(leg);
    const anklet = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.12, 0.024, 8, 16)), goldMat);
    anklet.rotation.x = Math.PI / 2;
    anklet.position.y = -0.26;
    pivot.add(anklet);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // 4. Arms
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.28, 0.6, 0);
    const arm = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.088, 0.2, 6, 12)), skinMat);
    arm.position.y = -0.15;
    pivot.add(arm);
    const cuff = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.086, 0.022, 8, 14)), goldMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.25;
    pivot.add(cuff);
    bodyPivot.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // 5. Playful golden temple chime mallet
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, -0.32, 0.08);
  const handle = new THREE.Mesh(
    t.trackGeo(new THREE.CylinderGeometry(0.024, 0.022, 0.42, 10)),
    goldMat
  );
  handle.rotation.x = Math.PI / 2;
  handle.position.z = 0.2;
  hammerPivot.add(handle);

  const chime = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.125, 14, 12)), wandGlowMat);
  chime.position.set(0, 0, 0.42);
  hammerPivot.add(chime);
  rightArmPivot.add(hammerPivot);

  // 6. Adorable elephant head with big floppy ears, curled trunk, tiny tusks & gold tiara
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.43, 24, 20)), skinMat);
  head.scale.set(1.08, 0.96, 1.0);
  head.position.y = 0.34;
  headPivot.add(head);

  // Big cute floppy ears
  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.28, 16, 14)), skinMat);
    ear.scale.set(0.95, 1.15, 0.28);
    ear.position.set(side * 0.48, 0.35, -0.05);
    ear.rotation.y = side * -0.25;
    headPivot.add(ear);

    const earInner = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.2, 14, 12)), innerEarMat);
    earInner.scale.set(0.88, 1.05, 0.16);
    earInner.position.set(side * 0.48, 0.35, 0.02);
    earInner.rotation.y = side * -0.25;
    headPivot.add(earInner);
  }

  // Cheerful curled trunk on a base pivot so it bobs expressively while speaking
  const trunkPivot = new THREE.Group();
  trunkPivot.position.set(0, 0.26, 0.38);
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.14, 0.18),
    new THREE.Vector3(0, -0.27, 0.14),
    new THREE.Vector3(0, -0.19, 0.27),
  ]);
  trunkPivot.add(
    new THREE.Mesh(t.trackGeo(new THREE.TubeGeometry(trunkCurve, 18, 0.076, 10, false)), skinMat)
  );
  headPivot.add(trunkPivot);

  // Tiny ivory tusks
  for (const side of [-1, 1] as const) {
    const tusk = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.036, 0.18, 8)), ivoryMat);
    tusk.position.set(side * 0.14, 0.19, 0.44);
    tusk.rotation.x = 1.08;
    tusk.rotation.z = side * -0.26;
    headPivot.add(tusk);
  }

  const cheekGeo = t.trackGeo(new THREE.CircleGeometry(0.078, 16));
  const cheekL = new THREE.Mesh(cheekGeo, cheekMat);
  cheekL.position.set(-0.26, 0.23, 0.36);
  cheekL.rotation.y = -0.5;
  headPivot.add(cheekL);
  const cheekR = new THREE.Mesh(cheekGeo, cheekMat);
  cheekR.position.set(0.26, 0.23, 0.36);
  cheekR.rotation.y = 0.5;
  headPivot.add(cheekR);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.21, 0.22));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.175, 0.39, 0.398);
  leftEyePivot.rotation.y = -0.24;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.175, 0.39, 0.398);
  rightEyePivot.rotation.y = 0.24;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  // Royal golden temple headdress
  const cap = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.14, 0.28, 0.22, 12)), crimsonMat);
  cap.position.set(0, 0.74, 0.02);
  headPivot.add(cap);

  const rim = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.28, 0.04, 10, 22)), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 0.65, 0.02);
  headPivot.add(rim);

  const spire = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.11, 0.3, 8)), goldMat);
  spire.position.set(0, 0.96, 0.02);
  headPivot.add(spire);

  const crownGem = new THREE.Mesh(t.trackGeo(new THREE.OctahedronGeometry(0.078, 0)), crownGemMat);
  crownGem.position.set(0, 0.7, 0.31);
  headPivot.add(crownGem);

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
    trunkPivot,
    crownGemMat,
    wandGlowMat,
    shadowMesh,
    dispose: t.dispose,
  };
}

export function buildChibiDollById(
  id: DollCharacterId,
  maxAnisotropy = 4
): ChibiApsaraDollRig {
  switch (id) {
    case "hanuman":
      return buildChibiHanumanDoll(maxAnisotropy);
    case "lotus":
      return buildChibiLotusDoll(maxAnisotropy);
    case "elephant":
      return buildChibiElephantDoll(maxAnisotropy);
    case "khmer_woman":
      return buildChibiKhmerWomanDoll(maxAnisotropy);
    case "khmer_man":
      return buildChibiKhmerManDoll(maxAnisotropy);
    case "khmer_elder":
      return buildChibiKhmerElderDoll(maxAnisotropy);
    case "khmer_kid":
      return buildChibiKhmerKidDoll(maxAnisotropy);
    case "khmer_krama_man":
      return buildChibiKhmerKramaManDoll(maxAnisotropy);
    case "khmer_grandma":
      return buildChibiKhmerGrandmaDoll(maxAnisotropy);
    case "khmer_krama_boy":
      return buildChibiKhmerKramaBoyDoll(maxAnisotropy);
    case "golden_khmer_boy":
      return buildGoldenKhmerBoyRig(maxAnisotropy);
    case "khmer_ghost_woman":
      return buildChibiKhmerGhostWomanDoll(maxAnisotropy);
    case "chinese_man":
      return buildChibiChineseManDoll(maxAnisotropy);
    case "chinese_woman":
      return buildChibiChineseWomanDoll(maxAnisotropy);
    case "chinese_elder":
      return buildChibiChineseElderDoll(maxAnisotropy);
    case "chinese_kid":
      return buildChibiChineseKidDoll(maxAnisotropy);
    case "cn_male_baby_8m":
    case "cn_male_boy_5y":
    case "cn_male_teen_14y":
    case "cn_male_young_23y":
    case "cn_male_adult_38y":
    case "cn_male_mid_54y":
    case "cn_male_senior_69y":
    case "cn_male_elder_83y":
      return buildChibiChineseMaleLifeDoll(id, maxAnisotropy);
    case "cn_female_baby_8m":
    case "cn_female_girl_5y":
    case "cn_female_teen_14y":
    case "cn_female_young_22y":
    case "cn_female_adult_38y":
    case "cn_female_mid_54y":
    case "cn_female_senior_68y":
    case "cn_female_elder_83y":
      return buildChibiChineseFemaleLifeDoll(id, maxAnisotropy);
    case "kh_female_baby_8m":
    case "kh_female_girl_5y":
    case "kh_female_teen_14y":
    case "kh_female_teen_15y":
    case "kh_female_young_22y":
    case "kh_female_adult_38y":
    case "kh_female_mid_54y":
    case "kh_female_senior_68y":
    case "kh_female_elder_83y":
      return buildChibiKhmerFemaleLifeDoll(id, maxAnisotropy);
    case "kh_male_baby_8m":
    case "kh_male_boy_5y":
    case "kh_male_teen_14y":
    case "kh_male_teen_15y":
    case "kh_male_young_23y":
    case "kh_male_adult_38y":
    case "kh_male_mid_54y":
    case "kh_male_senior_69y":
    case "kh_male_elder_83y":
      return buildChibiKhmerMaleLifeDoll(id, maxAnisotropy);
    case "japanese_man":
      return buildChibiJapaneseManDoll(maxAnisotropy);
    case "japanese_woman":
      return buildChibiJapaneseWomanDoll(maxAnisotropy);
    case "japanese_elder":
      return buildChibiJapaneseElderDoll(maxAnisotropy);
    case "japanese_kid":
      return buildChibiJapaneseKidDoll(maxAnisotropy);
    case "japanese_yurei":
      return buildChibiJapaneseYureiDoll(maxAnisotropy);
    case "jp_male_baby_8m":
    case "jp_male_boy_5y":
    case "jp_male_teen_14y":
    case "jp_male_young_23y":
    case "jp_male_adult_38y":
    case "jp_male_mid_54y":
    case "jp_male_senior_69y":
    case "jp_male_elder_83y":
      return buildChibiJapaneseMaleLifeDoll(id, maxAnisotropy);
    case "jp_female_baby_8m":
    case "jp_female_girl_5y":
    case "jp_female_teen_14y":
    case "jp_female_young_22y":
    case "jp_female_adult_38y":
    case "jp_female_mid_54y":
    case "jp_female_senior_68y":
    case "jp_female_elder_83y":
      return buildChibiJapaneseFemaleLifeDoll(id, maxAnisotropy);
    case "kr_male_baby_8m":
    case "kr_male_boy_5y":
    case "kr_male_teen_14y":
    case "kr_male_young_23y":
    case "kr_male_adult_38y":
    case "kr_male_mid_54y":
    case "kr_male_senior_69y":
    case "kr_male_elder_83y":
      return buildChibiKoreanMaleLifeDoll(id, maxAnisotropy);
    case "kr_female_baby_8m":
    case "kr_female_girl_5y":
    case "kr_female_teen_14y":
    case "kr_female_young_22y":
    case "kr_female_adult_38y":
    case "kr_female_mid_54y":
    case "kr_female_senior_68y":
    case "kr_female_elder_83y":
      return buildChibiKoreanFemaleLifeDoll(id, maxAnisotropy);
    case "indian_man":
      return buildChibiIndianManDoll(maxAnisotropy);
    case "indian_woman":
      return buildChibiIndianWomanDoll(maxAnisotropy);
    case "indian_elder":
      return buildChibiIndianElderDoll(maxAnisotropy);
    case "indian_kid":
      return buildChibiIndianKidDoll(maxAnisotropy);
    case "in_male_baby_8m":
    case "in_male_boy_5y":
    case "in_male_teen_14y":
    case "in_male_young_23y":
    case "in_male_adult_38y":
    case "in_male_mid_54y":
    case "in_male_senior_69y":
    case "in_male_elder_83y":
      return buildChibiIndianMaleLifeDoll(id, maxAnisotropy);
    case "in_female_baby_8m":
    case "in_female_girl_5y":
    case "in_female_teen_14y":
    case "in_female_young_22y":
    case "in_female_adult_38y":
    case "in_female_mid_54y":
    case "in_female_senior_68y":
    case "in_female_elder_83y":
      return buildChibiIndianFemaleLifeDoll(id, maxAnisotropy);
    case "th_male_baby_8m":
    case "th_male_boy_5y":
    case "th_male_teen_14y":
    case "th_male_young_23y":
    case "th_male_adult_38y":
    case "th_male_mid_54y":
    case "th_male_senior_69y":
    case "th_male_elder_83y":
      return buildChibiThaiMaleLifeDoll(id, maxAnisotropy);
    case "th_female_baby_8m":
    case "th_female_girl_5y":
    case "th_female_teen_14y":
    case "th_female_young_22y":
    case "th_female_adult_38y":
    case "th_female_mid_54y":
    case "th_female_senior_68y":
    case "th_female_elder_83y":
      return buildChibiThaiFemaleLifeDoll(id, maxAnisotropy);
    case "vn_male_baby_8m":
    case "vn_male_boy_5y":
    case "vn_male_teen_14y":
    case "vn_male_young_23y":
    case "vn_male_adult_38y":
    case "vn_male_mid_54y":
    case "vn_male_senior_69y":
    case "vn_male_elder_83y":
      return buildChibiVietnameseMaleLifeDoll(id, maxAnisotropy);
    case "vn_female_baby_8m":
    case "vn_female_girl_5y":
    case "vn_female_teen_14y":
    case "vn_female_young_22y":
    case "vn_female_adult_38y":
    case "vn_female_mid_54y":
    case "vn_female_senior_68y":
    case "vn_female_elder_83y":
      return buildChibiVietnameseFemaleLifeDoll(id, maxAnisotropy);
    case "ph_male_baby_8m":
    case "ph_male_boy_5y":
    case "ph_male_teen_14y":
    case "ph_male_young_23y":
    case "ph_male_adult_38y":
    case "ph_male_mid_54y":
    case "ph_male_senior_69y":
    case "ph_male_elder_83y":
      return buildChibiFilipinoMaleLifeDoll(id, maxAnisotropy);
    case "ph_female_baby_8m":
    case "ph_female_girl_5y":
    case "ph_female_teen_14y":
    case "ph_female_young_22y":
    case "ph_female_adult_38y":
    case "ph_female_mid_54y":
    case "ph_female_senior_68y":
    case "ph_female_elder_83y":
      return buildChibiFilipinoFemaleLifeDoll(id, maxAnisotropy);
    case "my_male_baby_8m":
    case "my_male_boy_5y":
    case "my_male_teen_14y":
    case "my_male_young_23y":
    case "my_male_adult_38y":
    case "my_male_mid_54y":
    case "my_male_senior_69y":
    case "my_male_elder_83y":
      return buildChibiMalaysianMaleLifeDoll(id, maxAnisotropy);
    case "my_female_baby_8m":
    case "my_female_girl_5y":
    case "my_female_teen_14y":
    case "my_female_young_22y":
    case "my_female_adult_38y":
    case "my_female_mid_54y":
    case "my_female_senior_68y":
    case "my_female_elder_83y":
      return buildChibiMalaysianFemaleLifeDoll(id, maxAnisotropy);
    case "en_male_baby_8m":
    case "en_male_boy_5y":
    case "en_male_teen_14y":
    case "en_male_young_23y":
    case "en_male_adult_38y":
    case "en_male_mid_54y":
    case "en_male_senior_69y":
    case "en_male_elder_83y":
      return buildChibiEnglishMaleLifeDoll(id, maxAnisotropy);
    case "en_female_baby_8m":
    case "en_female_girl_5y":
    case "en_female_teen_14y":
    case "en_female_young_22y":
    case "en_female_adult_38y":
    case "en_female_mid_54y":
    case "en_female_senior_68y":
    case "en_female_elder_83y":
      return buildChibiEnglishFemaleLifeDoll(id, maxAnisotropy);
    case "fr_male_baby_8m":
    case "fr_male_boy_5y":
    case "fr_male_teen_14y":
    case "fr_male_young_23y":
    case "fr_male_adult_38y":
    case "fr_male_mid_54y":
    case "fr_male_senior_69y":
    case "fr_male_elder_83y":
      return buildChibiFrenchMaleLifeDoll(id, maxAnisotropy);
    case "fr_female_baby_8m":
    case "fr_female_girl_5y":
    case "fr_female_teen_14y":
    case "fr_female_young_22y":
    case "fr_female_adult_38y":
    case "fr_female_mid_54y":
    case "fr_female_senior_68y":
    case "fr_female_elder_83y":
      return buildChibiFrenchFemaleLifeDoll(id, maxAnisotropy);
    case "ru_male_baby_8m":
    case "ru_male_boy_5y":
    case "ru_male_teen_14y":
    case "ru_male_young_23y":
    case "ru_male_adult_38y":
    case "ru_male_mid_54y":
    case "ru_male_senior_69y":
    case "ru_male_elder_83y":
      return buildChibiRussianMaleLifeDoll(id, maxAnisotropy);
    case "ru_female_baby_8m":
    case "ru_female_girl_5y":
    case "ru_female_teen_14y":
    case "ru_female_young_22y":
    case "ru_female_adult_38y":
    case "ru_female_mid_54y":
    case "ru_female_senior_68y":
    case "ru_female_elder_83y":
      return buildChibiRussianFemaleLifeDoll(id, maxAnisotropy);
    case "us_male_baby_8m":
    case "us_male_boy_5y":
    case "us_male_teen_14y":
    case "us_male_young_23y":
    case "us_male_adult_38y":
    case "us_male_mid_54y":
    case "us_male_senior_69y":
    case "us_male_elder_83y":
      return buildChibiAmericanMaleLifeDoll(id, maxAnisotropy);
    case "us_female_baby_8m":
    case "us_female_girl_5y":
    case "us_female_teen_14y":
    case "us_female_young_22y":
    case "us_female_adult_38y":
    case "us_female_mid_54y":
    case "us_female_senior_68y":
    case "us_female_elder_83y":
      return buildChibiAmericanFemaleLifeDoll(id, maxAnisotropy);
    case "mn_male_baby_8m":
    case "mn_male_boy_5y":
    case "mn_male_teen_14y":
    case "mn_male_young_23y":
    case "mn_male_adult_38y":
    case "mn_male_mid_54y":
    case "mn_male_senior_69y":
    case "mn_male_elder_83y":
      return buildChibiMongolianMaleLifeDoll(id, maxAnisotropy);
    case "mn_female_baby_8m":
    case "mn_female_girl_5y":
    case "mn_female_teen_14y":
    case "mn_female_young_22y":
    case "mn_female_adult_38y":
    case "mn_female_mid_54y":
    case "mn_female_senior_68y":
    case "mn_female_elder_83y":
      return buildChibiMongolianFemaleLifeDoll(id, maxAnisotropy);
    case "apsara":
    default:
      return buildChibiApsaraDoll(maxAnisotropy);
  }
}
