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
 * Generates authentic procedural Indian silk/cotton brocade CanvasTextures:
 * - paisley: gold paisley/tear-drop motifs on rich saffron silk (men's sherwani)
 * - mandala: lotus-mandala gold zari motifs on royal magenta saree (women's saree)
 * - diamond: warm block-print lattice & saffron trim (elder's kurta)
 * - rangoli: festive peacock-teal dots & floral stars (kid's kurta)
 */
function createIndianTextileTexture(
  baseColor: string,
  accentColor: string,
  motifColor: string,
  style: "paisley" | "mandala" | "diamond" | "rangoli",
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(0.5, accentColor);
    grad.addColorStop(1, baseColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = motifColor;
    ctx.fillStyle = motifColor;

    if (style === "paisley") {
      const cells = [
        [56, 60, -0.3],
        [188, 66, 0.35],
        [124, 134, -0.2],
        [52, 204, 0.25],
        [194, 198, -0.4],
      ];
      for (const [cx, cy, rot] of cells) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.bezierCurveTo(22, -16, 22, 18, 0, 24);
        ctx.bezierCurveTo(-18, 18, -14, -10, 0, -24);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(2, 6, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (style === "mandala") {
      // Rich gold zari horizontal hem band + lotus medallions
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = motifColor;
      ctx.fillRect(0, 214, 256, 12);
      ctx.fillRect(0, 234, 256, 6);

      const centers = [
        [64, 72],
        [192, 72],
        [128, 152],
      ];
      for (const [cx, cy] of centers) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = 0.74;
        ctx.lineWidth = 2;
        for (let p = 0; p < 8; p += 1) {
          const a = (p / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 17, Math.sin(a) * 17, 10, 5.5, a, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (style === "diamond") {
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.42;
      for (let y = 0; y <= 256; y += 64) {
        for (let x = 0; x <= 256; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x + 32, y + 6);
          ctx.lineTo(x + 58, y + 32);
          ctx.lineTo(x + 32, y + 58);
          ctx.lineTo(x + 6, y + 32);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x + 32, y + 32, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 0.8;
      ctx.fillRect(0, 224, 256, 12);
    } else {
      // Festive rangoli floral stars
      const spots = [
        [44, 48], [132, 40], [216, 52],
        [86, 118], [180, 122],
        [46, 192], [134, 186], [214, 198],
        [88, 240], [184, 240],
      ];
      for (const [sx, sy] of spots) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = motifColor;
        for (let p = 0; p < 6; p += 1) {
          const a = (p / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * 11, Math.sin(a) * 11, 5.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#fff7ed";
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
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
    ctx.fillStyle = "#160d12";
    ctx.beginPath();
    ctx.ellipse(128, 128, 86, 98, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich expressive kohl-lined upper lash
    ctx.strokeStyle = "#0e070c";
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(40, 102);
    ctx.quadraticCurveTo(128, 12, 218, 94);
    ctx.stroke();

    const iris = ctx.createRadialGradient(128, 118, 14, 128, 134, 74);
    iris.addColorStop(0, "#0f0908");
    iris.addColorStop(0.55, irisMid);
    iris.addColorStop(0.88, irisEdge);
    iris.addColorStop(1, "#1e120d");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, 68, 78, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0a0608";
    ctx.beginPath();
    ctx.ellipse(128, 124, 38, 45, 0, 0, Math.PI * 2);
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

function addStandardFaceAndMouth(
  t: RigTracker,
  headPivot: THREE.Group,
  eyeTex: THREE.CanvasTexture,
  mouthColor: number,
  cheekOpacity: number,
  cheekScale = 1
): {
  leftEyePivot: THREE.Group;
  rightEyePivot: THREE.Group;
  mouthPivot: THREE.Group;
  mouthOpenMesh: THREE.Mesh;
} {
  const cheekMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: cheekOpacity,
    })
  );
  const cheekGeo = t.trackGeo(new THREE.SphereGeometry(0.088 * cheekScale, 12, 10));
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
  leftCheek.scale.set(1.22, 0.64, 0.45);
  leftCheek.position.set(-0.24, 0.285, 0.375);
  headPivot.add(leftCheek);
  const rightCheek = leftCheek.clone();
  rightCheek.position.x = 0.24;
  headPivot.add(rightCheek);

  const eyeGeo = t.trackGeo(new THREE.PlaneGeometry(0.24, 0.275));
  const eyeMat = t.trackMat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));
  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(-0.17, 0.39, 0.415);
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(0.17, 0.39, 0.415);
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  headPivot.add(rightEyePivot);

  const mouthMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: mouthColor, roughness: 0.55, metalness: 0.0 })
  );
  const mouthPivot = new THREE.Group();
  mouthPivot.position.set(0, 0.245, 0.422);
  const mouth = new THREE.Mesh(
    t.trackGeo(new THREE.TorusGeometry(0.072, 0.017, 8, 16, Math.PI)),
    mouthMat
  );
  mouth.rotation.z = Math.PI;
  mouthPivot.add(mouth);
  const mouthOpenMesh = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.058, 12)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x5c1122 }))
  );
  mouthOpenMesh.position.set(0, -0.014, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  return { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh };
}

/**
 * 1. Indian Man Chibi (បុរសឥណ្ឌា) — Saffron paisley Sherwani Kurta, cream dhoti trousers,
 * crimson royal Pagdi turban with golden kalgi feather brooch, flowing dupatta stole,
 * curved gold jutti slippers, and animated golden bansuri flute with swaying tassel.
 */
export function buildChibiIndianManDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xc98c63, roughness: 0.66, metalness: 0.0 }));
  const hairMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x161114, roughness: 0.58, metalness: 0.08 }));
  const sherwaniTex = t.trackTex(
    createIndianTextileTexture("#d97706", "#f59e0b", "#fef08a", "paisley", maxAnisotropy)
  );
  const sherwaniMat = t.trackMat(new THREE.MeshStandardMaterial({ map: sherwaniTex, roughness: 0.52, metalness: 0.16 }));
  const crimsonMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.56, metalness: 0.12 }));
  const creamMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72, metalness: 0.04 }));
  const goldMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.88 }));
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.65, roughness: 0.18, metalness: 0.3 })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.5, roughness: 0.25, metalness: 0.6 })
  );

  // Cream dhoti / churidar lower garment
  const dhotiPts = [
    new THREE.Vector2(0.43, -0.02),
    new THREE.Vector2(0.41, 0.16),
    new THREE.Vector2(0.32, 0.36),
    new THREE.Vector2(0.26, 0.46),
    new THREE.Vector2(0.0, 0.46),
  ];
  bodyPivot.add(new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(dhotiPts, 20)), creamMat));

  // Long Sherwani tunic flare overlapping dhoti
  const tunic = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.24, 0.36, 0.52, 22)), sherwaniMat);
  tunic.position.y = 0.48;
  bodyPivot.add(tunic);

  // Front gold buttons placket
  const btnGeo = t.trackGeo(new THREE.SphereGeometry(0.026, 8, 8));
  for (let i = 0; i < 4; i += 1) {
    const b = new THREE.Mesh(btnGeo, goldMat);
    b.position.set(0, 0.68 - i * 0.085, 0.265 + i * 0.015);
    bodyPivot.add(b);
  }

  // Legs with golden mojdi jutti slippers
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, -0.02, 0);
  const legGeo = t.trackGeo(new THREE.CapsuleGeometry(0.072, 0.1, 6, 10));
  const lLeg = new THREE.Mesh(legGeo, creamMat);
  lLeg.position.y = -0.14;
  leftLegPivot.add(lLeg);
  const lShoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.095, 10, 8)), goldMat);
  lShoe.scale.set(0.85, 0.52, 1.35);
  lShoe.position.set(0, -0.24, 0.05);
  leftLegPivot.add(lShoe);
  bodyPivot.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, -0.02, 0);
  const rLeg = new THREE.Mesh(legGeo, creamMat);
  rLeg.position.y = -0.14;
  rightLegPivot.add(rLeg);
  const rShoe = lShoe.clone();
  rightLegPivot.add(rShoe);
  bodyPivot.add(rightLegPivot);

  // Crimson-gold waist sash + Mandarin collar
  const waistSash = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.28, 0.048, 10, 24)), crimsonMat);
  waistSash.rotation.x = Math.PI / 2;
  waistSash.position.y = 0.42;
  bodyPivot.add(waistSash);
  const collar = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.18, 0.032, 8, 20)), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.74;
  bodyPivot.add(collar);

  // Flowing crimson silk dupatta stole tails
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.22, 0.66, 0.08);
  const stoleL = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.11, 0.54, 0.04)), crimsonMat);
  stoleL.position.set(-0.04, -0.26, 0.08);
  leftRibbonPivot.add(stoleL);
  const trimL = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.12, 0.045, 0.048)), goldMat);
  trimL.position.set(-0.04, -0.52, 0.08);
  leftRibbonPivot.add(trimL);
  bodyPivot.add(leftRibbonPivot);

  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.22, 0.66, 0.08);
  const stoleR = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.11, 0.54, 0.04)), crimsonMat);
  stoleR.position.set(0.04, -0.26, 0.08);
  rightRibbonPivot.add(stoleR);
  const trimR = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.12, 0.045, 0.048)), goldMat);
  trimR.position.set(0.04, -0.52, 0.08);
  rightRibbonPivot.add(trimR);
  bodyPivot.add(rightRibbonPivot);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.28, 0.71, 0.02);
  const sleeveGeo = t.trackGeo(new THREE.CapsuleGeometry(0.082, 0.24, 6, 12));
  const lArm = new THREE.Mesh(sleeveGeo, sherwaniMat);
  lArm.position.set(-0.08, -0.16, 0);
  leftArmPivot.add(lArm);
  const handGeo = t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10));
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.set(-0.09, -0.32, 0.04);
  leftArmPivot.add(lHand);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.28, 0.71, 0.02);
  const rArm = new THREE.Mesh(sleeveGeo, sherwaniMat);
  rArm.position.set(0.08, -0.16, 0);
  rightArmPivot.add(rArm);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.set(0.09, -0.32, 0.04);
  rightArmPivot.add(rHand);

  // Golden Bansuri flute with swaying silk tassel!
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.11, -0.31, 0.08);
  const fluteGroup = new THREE.Group();
  const fluteTube = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.02, 0.022, 0.66, 10)), goldMat);
  fluteTube.rotation.z = Math.PI * 0.42;
  fluteTube.position.set(0.12, 0.06, 0.04);
  fluteGroup.add(fluteTube);

  const fluteBandGeo = t.trackGeo(new THREE.TorusGeometry(0.024, 0.006, 6, 12));
  for (let i = -1; i <= 1; i += 1) {
    const band = new THREE.Mesh(fluteBandGeo, crimsonMat);
    band.position.set(0.12 + i * 0.16, 0.06 + i * 0.04, 0.04);
    band.rotation.y = Math.PI / 2;
    fluteGroup.add(band);
  }
  const tasselPivot = new THREE.Group();
  tasselPivot.position.set(0.38, 0.12, 0.04);
  const tasselCord = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.008, 0.028, 0.2, 8)), crimsonMat);
  tasselCord.position.y = -0.1;
  tasselPivot.add(tasselCord);
  fluteGroup.add(tasselPivot);
  hammerPivot.add(fluteGroup);
  rightArmPivot.add(hammerPivot);
  bodyPivot.add(rightArmPivot);

  // Head + neat mustache + royal crimson Pagdi turban with emerald kalgi jewel!
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.445, 24, 20)), skinMat);
  head.position.y = 0.34;
  head.scale.set(1.06, 0.96, 0.96);
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.46, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.48)),
    hairMat
  );
  hairCap.position.set(0, 0.36, -0.02);
  headPivot.add(hairCap);

  // Royal layered crimson & gold Pagdi turban
  const turbanBase = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.415, 0.13, 14, 28)), crimsonMat);
  turbanBase.rotation.x = Math.PI * 0.46;
  turbanBase.position.set(0, 0.62, 0.0);
  headPivot.add(turbanBase);
  const turbanTop = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.42, 20, 14)), crimsonMat);
  turbanTop.scale.set(1.04, 0.56, 1.02);
  turbanTop.position.set(0, 0.73, -0.02);
  headPivot.add(turbanTop);
  const turbanBand = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.43, 0.032, 8, 28)), goldMat);
  turbanBand.rotation.x = Math.PI * 0.46;
  turbanBand.rotation.y = 0.25;
  turbanBand.position.set(0, 0.62, 0.02);
  headPivot.add(turbanBand);

  // Sparkling emerald kalgi brooch & peacock feather crest
  const kalgi = new THREE.Mesh(t.trackGeo(new THREE.OctahedronGeometry(0.068, 0)), crownGemMat);
  kalgi.position.set(0.0, 0.68, 0.46);
  headPivot.add(kalgi);
  const feather = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.055, 0.26, 8)), goldMat);
  feather.position.set(0.0, 0.85, 0.42);
  feather.rotation.x = -0.25;
  headPivot.add(feather);

  // Charming royal mustache
  const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.024, 0.09, 6, 8));
  const stacheL = new THREE.Mesh(stacheGeo, hairMat);
  stacheL.rotation.z = 1.32;
  stacheL.position.set(-0.072, 0.265, 0.425);
  headPivot.add(stacheL);
  const stacheR = new THREE.Mesh(stacheGeo, hairMat);
  stacheR.rotation.z = -1.32;
  stacheR.position.set(0.072, 0.265, 0.425);
  headPivot.add(stacheR);

  const eyeTex = t.trackTex(createEyeTexture("#7c2d12", "#f59e0b", "#fef3c7", maxAnisotropy));
  const { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh } = addStandardFaceAndMouth(
    t,
    headPivot,
    eyeTex,
    0x9f2a3d,
    0.4
  );

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    _pose: DollPose,
    emotion: DollEmotion
  ): void => {
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const rate = emoMeta.phaseSpeed >= 1.1 ? 4.4 : 2.2;
    fluteGroup.rotation.z = Math.sin(timeSec * rate) * 0.14;
    tasselPivot.rotation.z = Math.sin(timeSec * (rate + 1.4)) * 0.26;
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
 * 2. Indian Woman Chibi (នារីឥណ្ឌា) — Royal magenta & gold Kanjeevaram silk saree with draped pallu,
 * sparkling bindi & maang tikka, swaying gold jhumka earrings, stacked bangles, jasmine gajra hair braid,
 * and a softly flickering glowing brass diya oil lamp.
 */
export function buildChibiIndianWomanDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd4956b, roughness: 0.62, metalness: 0.0 }));
  const hairMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x160f16, roughness: 0.5, metalness: 0.1 }));
  const sareeTex = t.trackTex(
    createIndianTextileTexture("#a21caf", "#db2777", "#fde047", "mandala", maxAnisotropy)
  );
  const sareeMat = t.trackMat(new THREE.MeshStandardMaterial({ map: sareeTex, roughness: 0.48, metalness: 0.14 }));
  const goldMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.9 }));
  const rubyMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.3, metalness: 0.3 }));
  const whiteMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.72, metalness: 0.0 }));
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.6, roughness: 0.18, metalness: 0.5 })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf97316, emissiveIntensity: 1.35, roughness: 0.18, metalness: 0.1 })
  );

  // Flowing pleated Kanjeevaram saree lower skirt
  const skirtPts = [
    new THREE.Vector2(0.43, -0.05),
    new THREE.Vector2(0.41, 0.14),
    new THREE.Vector2(0.32, 0.36),
    new THREE.Vector2(0.25, 0.5),
    new THREE.Vector2(0.0, 0.5),
  ];
  bodyPivot.add(new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 24)), sareeMat));

  // Legs with golden anklets (payal)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.12, -0.02, 0);
  const footGeo = t.trackGeo(new THREE.SphereGeometry(0.075, 10, 8));
  const lFoot = new THREE.Mesh(footGeo, skinMat);
  lFoot.scale.set(0.85, 0.52, 1.3);
  lFoot.position.set(0, -0.2, 0.05);
  leftLegPivot.add(lFoot);
  const lPayal = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.068, 0.012, 6, 14)), goldMat);
  lPayal.rotation.x = Math.PI / 2;
  lPayal.position.set(0, -0.15, 0.02);
  leftLegPivot.add(lPayal);
  bodyPivot.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.12, -0.02, 0);
  const rFoot = lFoot.clone();
  rightLegPivot.add(rFoot);
  const rPayal = lPayal.clone();
  rightLegPivot.add(rPayal);
  bodyPivot.add(rightLegPivot);

  // Fitted golden-trimmed choli blouse torso + draped diagonal saree pallu sash
  const torso = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.21, 0.25, 0.4, 20)), rubyMat);
  torso.position.y = 0.55;
  bodyPivot.add(torso);
  const palluSash = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.18, 0.58, 0.28)), sareeMat);
  palluSash.position.set(-0.08, 0.56, 0.02);
  palluSash.rotation.z = -0.58;
  bodyPivot.add(palluSash);

  // Golden kamarbandh waist belt
  const belt = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.265, 0.036, 10, 24)), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.43;
  bodyPivot.add(belt);

  // Flowing saree pallu drapery tails
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.28, 0.62, -0.1);
  const palluTail = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.24, 0.56, 0.045)), sareeMat);
  palluTail.position.set(-0.04, -0.26, -0.04);
  leftRibbonPivot.add(palluTail);
  bodyPivot.add(leftRibbonPivot);

  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.26, 0.44, -0.1);
  const sideBorder = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.08, 0.36, 0.04)), goldMat);
  sideBorder.position.set(0.02, -0.18, -0.02);
  rightRibbonPivot.add(sideBorder);
  bodyPivot.add(rightRibbonPivot);

  // Arms with stacked golden bangles (chudiyan)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.26, 0.71, 0.02);
  const armGeo = t.trackGeo(new THREE.CapsuleGeometry(0.068, 0.24, 6, 12));
  const lArm = new THREE.Mesh(armGeo, skinMat);
  lArm.position.set(-0.07, -0.16, 0);
  leftArmPivot.add(lArm);
  const bangleGeo = t.trackGeo(new THREE.TorusGeometry(0.072, 0.015, 6, 16));
  const lBangle = new THREE.Mesh(bangleGeo, goldMat);
  lBangle.rotation.x = Math.PI / 2;
  lBangle.position.set(-0.07, -0.24, 0.02);
  leftArmPivot.add(lBangle);
  const lHand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.06, 10, 10)), skinMat);
  lHand.position.set(-0.08, -0.32, 0.04);
  leftArmPivot.add(lHand);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.26, 0.71, 0.02);
  const rArm = new THREE.Mesh(armGeo, skinMat);
  rArm.position.set(0.07, -0.16, 0);
  rightArmPivot.add(rArm);
  const rBangle = new THREE.Mesh(bangleGeo, goldMat);
  rBangle.rotation.x = Math.PI / 2;
  rBangle.position.set(0.07, -0.24, 0.02);
  rightArmPivot.add(rBangle);
  const rHand = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.06, 10, 10)), skinMat);
  rHand.position.set(0.08, -0.32, 0.04);
  rightArmPivot.add(rHand);

  // Glowing golden brass Diya oil lamp plate with flickering animated flame!
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.11, -0.28, 0.14);
  const plate = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.15, 0.11, 0.032, 18)), goldMat);
  hammerPivot.add(plate);
  const diyaBowl = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.078, 0.042, 0.052, 14)), rubyMat);
  diyaBowl.position.y = 0.036;
  hammerPivot.add(diyaBowl);
  const flameMesh = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.044, 0.125, 10)), wandGlowMat);
  flameMesh.position.y = 0.125;
  hammerPivot.add(flameMesh);
  rightArmPivot.add(hammerPivot);
  bodyPivot.add(rightArmPivot);

  // Head + red bindi + golden maang tikka + jasmine gajra bun + swaying jhumka earrings
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.44, 24, 20)), skinMat);
  head.position.y = 0.34;
  head.scale.set(1.05, 0.96, 0.96);
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.464, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.position.set(0, 0.36, -0.02);
  hairCap.scale.set(1.05, 0.99, 0.99);
  headPivot.add(hairCap);

  // Low rear bun circled with white jasmine gajra garland
  const bun = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.19, 14, 12)), hairMat);
  bun.position.set(0, 0.32, -0.42);
  headPivot.add(bun);
  const gajra = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.16, 0.042, 8, 16)), whiteMat);
  gajra.position.set(0, 0.32, -0.35);
  headPivot.add(gajra);

  // Sparkling red bindi & golden maang tikka forehead pendant
  const bindi = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.028, 10, 10)), rubyMat);
  bindi.position.set(0, 0.525, 0.422);
  headPivot.add(bindi);
  const tikkaDrop = new THREE.Mesh(t.trackGeo(new THREE.OctahedronGeometry(0.042, 0)), crownGemMat);
  tikkaDrop.position.set(0, 0.6, 0.41);
  headPivot.add(tikkaDrop);

  // Swaying golden jhumka bell earrings
  const jhumkaL = new THREE.Group();
  jhumkaL.position.set(-0.44, 0.3, 0.05);
  const bellGeo = t.trackGeo(new THREE.ConeGeometry(0.058, 0.1, 10));
  const jBellL = new THREE.Mesh(bellGeo, goldMat);
  jBellL.position.y = -0.08;
  jhumkaL.add(jBellL);
  headPivot.add(jhumkaL);

  const jhumkaR = new THREE.Group();
  jhumkaR.position.set(0.44, 0.3, 0.05);
  const jBellR = new THREE.Mesh(bellGeo, goldMat);
  jBellR.position.y = -0.08;
  jhumkaR.add(jBellR);
  headPivot.add(jhumkaR);

  const eyeTex = t.trackTex(createEyeTexture("#831843", "#f472b6", "#fef08a", maxAnisotropy));
  const { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh } = addStandardFaceAndMouth(
    t,
    headPivot,
    eyeTex,
    0xbe185d,
    0.6
  );

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    _pose: DollPose,
    _emotion: DollEmotion
  ): void => {
    const flicker = 0.88 + Math.sin(timeSec * 14.5) * 0.14 + Math.cos(timeSec * 9.3) * 0.08;
    flameMesh.scale.set(1, flicker, 1);
    wandGlowMat.emissiveIntensity = 1.15 + Math.sin(timeSec * 11.2) * 0.35;
    const sway = Math.sin(timeSec * 3.8) * 0.18;
    jhumkaL.rotation.z = sway;
    jhumkaR.rotation.z = -sway;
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
 * 3. Indian Elder Chibi (លោកតាឥណ្ឌា) — Cream block-printed kurta with saffron angavastram shawl,
 * crisp white turban, round golden spectacles, flowing silver beard & mustache, and teakwood walking staff
 * with a gently swaying golden brass temple bell.
 */
export function buildChibiIndianElderDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xb97c54, roughness: 0.72, metalness: 0.0 }));
  const silverHairMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.68, metalness: 0.04 }));
  const kurtaTex = t.trackTex(
    createIndianTextileTexture("#fef3c7", "#fde68a", "#d97706", "diamond", maxAnisotropy)
  );
  const kurtaMat = t.trackMat(new THREE.MeshStandardMaterial({ map: kurtaTex, roughness: 0.7, metalness: 0.04 }));
  const saffronMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.64, metalness: 0.08 }));
  const whiteMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.74, metalness: 0.0 }));
  const goldMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.28, metalness: 0.86 }));
  const woodMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.78, metalness: 0.0 }));
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xd97706, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.4 })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.6, roughness: 0.25, metalness: 0.85 })
  );

  // Full dhoti wrap
  const dhotiPts = [
    new THREE.Vector2(0.45, -0.04),
    new THREE.Vector2(0.43, 0.16),
    new THREE.Vector2(0.35, 0.36),
    new THREE.Vector2(0.28, 0.48),
    new THREE.Vector2(0.0, 0.48),
  ];
  bodyPivot.add(new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(dhotiPts, 20)), whiteMat));

  // Cream kurta tunic
  const torso = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.24, 0.34, 0.5, 20)), kurtaMat);
  torso.position.y = 0.51;
  bodyPivot.add(torso);

  // Legs with simple sandals
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, -0.02, 0);
  const lFoot = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.13, 0.055, 0.2)), woodMat);
  lFoot.position.set(0, -0.2, 0.04);
  leftLegPivot.add(lFoot);
  bodyPivot.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, -0.02, 0);
  const rFoot = lFoot.clone();
  rightLegPivot.add(rFoot);
  bodyPivot.add(rightLegPivot);

  // Draped saffron angavastram shawl
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.24, 0.68, 0.06);
  const shawlL = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.14, 0.5, 0.045)), saffronMat);
  shawlL.position.set(-0.02, -0.24, 0.08);
  leftRibbonPivot.add(shawlL);
  bodyPivot.add(leftRibbonPivot);

  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.24, 0.68, 0.06);
  const shawlR = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.14, 0.5, 0.045)), saffronMat);
  shawlR.position.set(0.02, -0.24, 0.08);
  rightRibbonPivot.add(shawlR);
  bodyPivot.add(rightRibbonPivot);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.29, 0.71, 0.02);
  const sleeveGeo = t.trackGeo(new THREE.CapsuleGeometry(0.08, 0.22, 6, 12));
  const lArm = new THREE.Mesh(sleeveGeo, kurtaMat);
  lArm.position.set(-0.08, -0.15, 0);
  leftArmPivot.add(lArm);
  const handGeo = t.trackGeo(new THREE.SphereGeometry(0.07, 12, 10));
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.set(-0.09, -0.3, 0.04);
  leftArmPivot.add(lHand);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.29, 0.71, 0.02);
  const rArm = new THREE.Mesh(sleeveGeo, kurtaMat);
  rArm.position.set(0.08, -0.15, 0);
  rightArmPivot.add(rArm);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.set(0.09, -0.3, 0.04);
  rightArmPivot.add(rHand);

  // Teakwood walking staff with gently swaying brass temple bell!
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.14, -0.28, 0.09);
  const staff = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 1.36, 10)), woodMat);
  staff.position.y = 0.24;
  hammerPivot.add(staff);
  const bellPendulum = new THREE.Group();
  bellPendulum.position.set(0.05, 0.86, 0.02);
  const cord = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6)), saffronMat);
  cord.position.y = -0.07;
  bellPendulum.add(cord);
  const bell = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.072, 0.11, 12)), wandGlowMat);
  bell.position.y = -0.18;
  bellPendulum.add(bell);
  hammerPivot.add(bellPendulum);
  rightArmPivot.add(hammerPivot);
  bodyPivot.add(rightArmPivot);

  // Head + white turban + flowing silver beard + golden spectacles
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.45, 24, 20)), skinMat);
  head.position.y = 0.34;
  head.scale.set(1.06, 0.96, 0.96);
  headPivot.add(head);

  const turban = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.41, 0.125, 14, 28)), whiteMat);
  turban.rotation.x = Math.PI * 0.46;
  turban.position.set(0, 0.63, 0);
  headPivot.add(turban);
  const turbanCrown = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.41, 20, 14)), whiteMat);
  turbanCrown.scale.set(1.04, 0.54, 1.02);
  turbanCrown.position.set(0, 0.74, -0.02);
  headPivot.add(turbanCrown);
  const turbanBand = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.425, 0.028, 8, 28)), saffronMat);
  turbanBand.rotation.x = Math.PI * 0.46;
  turbanBand.position.set(0, 0.62, 0.02);
  headPivot.add(turbanBand);

  // Flowing white beard & mustache
  const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.18, 0.34, 12)), silverHairMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 0.08, 0.39);
  headPivot.add(beard);
  const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.04, 0.13, 6, 8));
  const stacheL = new THREE.Mesh(stacheGeo, silverHairMat);
  stacheL.rotation.z = 1.25;
  stacheL.position.set(-0.08, 0.24, 0.425);
  headPivot.add(stacheL);
  const stacheR = new THREE.Mesh(stacheGeo, silverHairMat);
  stacheR.rotation.z = -1.25;
  stacheR.position.set(0.08, 0.24, 0.425);
  headPivot.add(stacheR);

  // Golden round spectacles
  const lensGeo = t.trackGeo(new THREE.TorusGeometry(0.115, 0.015, 8, 22));
  const lLens = new THREE.Mesh(lensGeo, goldMat);
  lLens.position.set(-0.17, 0.39, 0.445);
  headPivot.add(lLens);
  const rLens = new THREE.Mesh(lensGeo, goldMat);
  rLens.position.set(0.17, 0.39, 0.445);
  headPivot.add(rLens);
  const bridge = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8)), goldMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.395, 0.45);
  headPivot.add(bridge);

  const eyeTex = t.trackTex(createEyeTexture("#57534e", "#a8a29e", "#f8fafc", maxAnisotropy));
  const { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh } = addStandardFaceAndMouth(
    t,
    headPivot,
    eyeTex,
    0x8f3a44,
    0.34
  );

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    _pose: DollPose,
    _emotion: DollEmotion
  ): void => {
    bellPendulum.rotation.z = Math.sin(timeSec * 3.1) * 0.24;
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
 * 4. Indian Kid Chibi (ក្មេងឥណ្ឌា) — Festive peacock-teal rangoli kurta with bright marigold waistcoat,
 * cheerful forehead tilak dot, and a lively spinning colorful miniature damaru drum!
 */
export function buildChibiIndianKidDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd09268, roughness: 0.62, metalness: 0.0 }));
  const hairMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x17111a, roughness: 0.56, metalness: 0.06 }));
  const kurtaTex = t.trackTex(
    createIndianTextileTexture("#0284c7", "#0d9488", "#fde047", "rangoli", maxAnisotropy)
  );
  const kurtaMat = t.trackMat(new THREE.MeshStandardMaterial({ map: kurtaTex, roughness: 0.54, metalness: 0.08 }));
  const vestMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.52, metalness: 0.1 }));
  const whiteMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.72, metalness: 0.0 }));
  const redMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55, metalness: 0.05 }));
  const goldMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.85 }));
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.55, roughness: 0.22, metalness: 0.35 })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xea580c, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.3 })
  );

  // Cute festive kurta-pajama lower body
  const skirtPts = [
    new THREE.Vector2(0.38, -0.02),
    new THREE.Vector2(0.36, 0.15),
    new THREE.Vector2(0.29, 0.34),
    new THREE.Vector2(0.23, 0.45),
    new THREE.Vector2(0.0, 0.45),
  ];
  bodyPivot.add(new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 20)), kurtaMat));

  // Energetic legs + yellow pajama + red mojdi shoes
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.02, 0);
  const legGeo = t.trackGeo(new THREE.CapsuleGeometry(0.07, 0.11, 6, 10));
  const lLeg = new THREE.Mesh(legGeo, whiteMat);
  lLeg.position.y = -0.14;
  leftLegPivot.add(lLeg);
  const lShoe = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.088, 10, 8)), redMat);
  lShoe.scale.set(0.85, 0.5, 1.32);
  lShoe.position.set(0, -0.24, 0.045);
  leftLegPivot.add(lShoe);
  bodyPivot.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.02, 0);
  const rLeg = new THREE.Mesh(legGeo, whiteMat);
  rLeg.position.y = -0.14;
  rightLegPivot.add(rLeg);
  const rShoe = lShoe.clone();
  rightLegPivot.add(rShoe);
  bodyPivot.add(rightLegPivot);

  // Bright marigold Nehru waistcoat over kurta
  const torso = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.225, 0.275, 0.4, 20)), vestMat);
  torso.position.y = 0.54;
  bodyPivot.add(torso);
  for (let i = 0; i < 3; i += 1) {
    const btn = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.024, 8, 8)), goldMat);
    btn.position.set(0, 0.65 - i * 0.09, 0.255);
    bodyPivot.add(btn);
  }

  // Cheerful gold-trimmed waist ribbon tails
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.18, 0.41, -0.22);
  const tailL = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.075, 0.24, 0.036)), goldMat);
  tailL.position.y = -0.1;
  tailL.rotation.z = -0.24;
  leftRibbonPivot.add(tailL);
  bodyPivot.add(leftRibbonPivot);

  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.18, 0.41, -0.22);
  const tailR = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.075, 0.24, 0.036)), goldMat);
  tailR.position.y = -0.1;
  tailR.rotation.z = 0.24;
  rightRibbonPivot.add(tailR);
  bodyPivot.add(rightRibbonPivot);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.27, 0.68, 0.02);
  const sleeveGeo = t.trackGeo(new THREE.CapsuleGeometry(0.074, 0.2, 6, 12));
  const lArm = new THREE.Mesh(sleeveGeo, kurtaMat);
  lArm.position.set(-0.08, -0.13, 0);
  leftArmPivot.add(lArm);
  const handGeo = t.trackGeo(new THREE.SphereGeometry(0.065, 10, 10));
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.set(-0.09, -0.28, 0.04);
  leftArmPivot.add(lHand);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.27, 0.68, 0.02);
  const rArm = new THREE.Mesh(sleeveGeo, kurtaMat);
  rArm.position.set(0.08, -0.13, 0);
  rightArmPivot.add(rArm);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.set(0.09, -0.28, 0.04);
  rightArmPivot.add(rHand);

  // Colorful twisting Damaru hourglass drum!
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.11, -0.26, 0.09);
  const damaruSpin = new THREE.Group();
  const topCone = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.105, 0.036, 0.12, 14)), redMat);
  topCone.position.y = 0.06;
  damaruSpin.add(topCone);
  const botCone = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.036, 0.105, 0.12, 14)), vestMat);
  botCone.position.y = -0.06;
  damaruSpin.add(botCone);
  const waistBand = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.042, 0.015, 6, 14)), goldMat);
  waistBand.rotation.x = Math.PI / 2;
  damaruSpin.add(waistBand);
  // Striker beads
  const beadL = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.028, 8, 8)), goldMat);
  beadL.position.set(-0.14, 0, 0);
  damaruSpin.add(beadL);
  const beadR = beadL.clone();
  beadR.position.x = 0.14;
  damaruSpin.add(beadR);
  damaruSpin.rotation.x = 0.28;
  hammerPivot.add(damaruSpin);
  rightArmPivot.add(hammerPivot);
  bodyPivot.add(rightArmPivot);

  // Head + curly playful hair + bright saffron tilak mark
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.72;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.468, 24, 20)), skinMat);
  head.position.y = 0.34;
  head.scale.set(1.07, 0.96, 0.96);
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.488, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.position.set(0, 0.36, -0.02);
  hairCap.scale.set(1.06, 0.99, 0.99);
  headPivot.add(hairCap);

  // Cute forehead tilak mark
  const tilak = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.028, 10, 10)), redMat);
  tilak.scale.set(0.75, 1.35, 0.45);
  tilak.position.set(0, 0.54, 0.455);
  headPivot.add(tilak);

  // Playful little crown hair puffs
  const tuftGeo = t.trackGeo(new THREE.SphereGeometry(0.12, 10, 10));
  for (let i = -1; i <= 1; i += 1) {
    const tuft = new THREE.Mesh(tuftGeo, hairMat);
    tuft.position.set(i * 0.16, 0.79, 0.04 - Math.abs(i) * 0.04);
    headPivot.add(tuft);
  }

  const eyeTex = t.trackTex(createEyeTexture("#78350f", "#f59e0b", "#fef08a", maxAnisotropy));
  const { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh } = addStandardFaceAndMouth(
    t,
    headPivot,
    eyeTex,
    0xc53030,
    0.72,
    1.15
  );

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    _pose: DollPose,
    emotion: DollEmotion
  ): void => {
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const speed = emoMeta.phaseSpeed >= 1.1 ? 11.2 : 6.2;
    damaruSpin.rotation.y = Math.sin(timeSec * speed) * 1.1;
    damaruSpin.rotation.z = Math.cos(timeSec * speed) * 0.32;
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
