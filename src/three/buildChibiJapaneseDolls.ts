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
 * Generates authentic procedural Japanese kimono silk patterns:
 * - seigaiha: overlapping wave arcs (men's indigo kimono)
 * - sakura: scattered 5-petal cherry blossoms & gold dust (women's furisode)
 * - asanoha: traditional geometric hemp-leaf star lattice (elder's zen kimono)
 * - shibori: cheerful matsuri festival rings & dots (kid's yukata)
 */
function createJapaneseKimonoTexture(
  baseColor: string,
  accentColor: string,
  motifColor: string,
  style: "seigaiha" | "sakura" | "asanoha" | "shibori",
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

    if (style === "seigaiha") {
      ctx.lineWidth = 2.2;
      const r = 32;
      for (let row = 0; row < 10; row += 1) {
        const offsetX = row % 2 === 0 ? 0 : r;
        const cy = row * 28;
        for (let col = -1; col < 6; col += 1) {
          const cx = col * (r * 2) + offsetX;
          for (let ring = 3; ring >= 1; ring -= 1) {
            ctx.globalAlpha = 0.25 + ring * 0.14;
            ctx.beginPath();
            ctx.arc(cx, cy, (r * ring) / 3, Math.PI, 0, false);
            ctx.stroke();
          }
        }
      }
    } else if (style === "sakura") {
      const blossoms = [
        [44, 52, 16, 0.2],
        [152, 40, 12, 0.9],
        [218, 108, 17, 0.5],
        [96, 132, 19, 1.1],
        [36, 206, 14, 0.4],
        [176, 196, 18, 0.8],
        [228, 232, 11, 1.4],
        [118, 238, 13, 0.1],
      ];
      for (const [bx, by, rad, rot] of blossoms) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(rot);
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = motifColor;
        for (let p = 0; p < 5; p += 1) {
          const a = (p / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * (rad * 0.58), Math.sin(a) * (rad * 0.58), rad * 0.44, rad * 0.3, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#fde68a";
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Subtle gold dust flecks
      ctx.fillStyle = "#fef08a";
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < 18; i += 1) {
        const dx = ((i * 53) % 240) + 8;
        const dy = ((i * 89) % 240) + 8;
        ctx.beginPath();
        ctx.arc(dx, dy, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === "asanoha") {
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.36;
      const step = 64;
      for (let gy = 0; gy <= 256; gy += step) {
        for (let gx = 0; gx <= 256; gx += step) {
          const cx = gx + step * 0.5;
          const cy = gy + step * 0.5;
          ctx.beginPath();
          for (let k = 0; k < 6; k += 1) {
            const a = (k / 6) * Math.PI * 2;
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32);
          }
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    } else {
      // Shibori matsuri festive tie-dye rings & stars
      const dots = [
        [40, 44], [128, 36], [216, 48],
        [82, 108], [176, 114],
        [44, 180], [132, 174], [216, 184],
        [84, 234], [182, 232],
      ];
      for (const [dx, dy] of dots) {
        ctx.save();
        ctx.translate(dx, dy);
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 4;
        ctx.strokeStyle = motifColor;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fef08a";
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

/**
 * Generates radial Japanese wagasa oiled-paper parasol texture.
 */
function createWagasaTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const cx = 128;
    const cy = 128;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 128);
    grad.addColorStop(0, "#fff5f7");
    grad.addColorStop(0.26, "#fecdd3");
    grad.addColorStop(0.68, "#fb7185");
    grad.addColorStop(1, "#be123c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Inner white bullseye ring (classic janome wagasa style)
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 88, 0, Math.PI * 2);
    ctx.stroke();

    // Fine radial bamboo ribs
    ctx.strokeStyle = "rgba(120, 42, 42, 0.52)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 20; i += 1) {
      const a = (i / 20) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 128, cy + Math.sin(a) * 128);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Generates expressive painted anime/chibi eyes with crisp iris gradients and soft lashes.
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
    ctx.fillStyle = "#16101a";
    ctx.beginPath();
    ctx.ellipse(128, 128, 84, 96, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#0e0a12";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(44, 100);
    ctx.quadraticCurveTo(128, 16, 212, 96);
    ctx.stroke();

    const iris = ctx.createRadialGradient(128, 118, 14, 128, 134, 74);
    iris.addColorStop(0, "#100c12");
    iris.addColorStop(0.55, irisMid);
    iris.addColorStop(0.88, irisEdge);
    iris.addColorStop(1, "#1c1314");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(128, 132, 68, 78, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0b070a";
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
      color: 0xfb7185,
      roughness: 0.78,
      metalness: 0.0,
      transparent: true,
      opacity: cheekOpacity,
    })
  );
  const cheekGeo = t.trackGeo(new THREE.SphereGeometry(0.088 * cheekScale, 12, 10));
  const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
  leftCheek.scale.set(1.25, 0.65, 0.45);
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
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0x6b1628 }))
  );
  mouthOpenMesh.position.set(0, -0.014, -0.004);
  mouthOpenMesh.visible = false;
  mouthPivot.add(mouthOpenMesh);
  headPivot.add(mouthPivot);

  return { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh };
}

/**
 * 1. Japanese Man Chibi (បុរសជប៉ុន) — Indigo Seigaiha kimono, dark charcoal haori & pleated hakama,
 * golden haori-himo tie cord, sleek chonmage topknot, wooden geta sandals, and articulated folding fan (sensu).
 */
export function buildChibiJapaneseManDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf4c7a8, roughness: 0.65, metalness: 0.0 }));
  const hairMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.58, metalness: 0.08 }));
  const kimonoTex = t.trackTex(
    createJapaneseKimonoTexture("#1e3a5f", "#274c77", "#bfdbfe", "seigaiha", maxAnisotropy)
  );
  const kimonoMat = t.trackMat(new THREE.MeshStandardMaterial({ map: kimonoTex, roughness: 0.62, metalness: 0.08 }));
  const haoriMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2433, roughness: 0.68, metalness: 0.1 }));
  const hakamaMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x262d3d, roughness: 0.72, metalness: 0.05 }));
  const whiteMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72, metalness: 0.0 }));
  const goldMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.28, metalness: 0.85 }));
  const getaWoodMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xb6895a, roughness: 0.75, metalness: 0.0 }));
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x1d4ed8, emissiveIntensity: 0.35, roughness: 0.22, metalness: 0.6 })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xd97706, emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.4 })
  );

  // Pleated hakama lower robe
  const hakamaPts = [
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.44, 0.18),
    new THREE.Vector2(0.35, 0.36),
    new THREE.Vector2(0.27, 0.45),
    new THREE.Vector2(0.0, 0.45),
  ];
  const hakama = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(hakamaPts, 20)), hakamaMat);
  hakama.position.y = -0.05;
  bodyPivot.add(hakama);

  // Front pleated accents
  const pleatGeo = t.trackGeo(new THREE.BoxGeometry(0.045, 0.38, 0.03));
  for (let i = -2; i <= 2; i += 1) {
    const pleat = new THREE.Mesh(pleatGeo, haoriMat);
    pleat.position.set(i * 0.11, 0.16, 0.36 - Math.abs(i) * 0.03);
    pleat.rotation.x = -0.22;
    bodyPivot.add(pleat);
  }

  // Legs with white tabi + wooden geta sandals
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.15, 0.0, 0.0);
  const tabiGeo = t.trackGeo(new THREE.CapsuleGeometry(0.078, 0.09, 6, 10));
  const lTabi = new THREE.Mesh(tabiGeo, whiteMat);
  lTabi.position.y = -0.14;
  leftLegPivot.add(lTabi);
  const getaDeckGeo = t.trackGeo(new THREE.BoxGeometry(0.155, 0.05, 0.23));
  const lGeta = new THREE.Mesh(getaDeckGeo, getaWoodMat);
  lGeta.position.set(0, -0.25, 0.04);
  leftLegPivot.add(lGeta);
  const hanaoGeo = t.trackGeo(new THREE.TorusGeometry(0.05, 0.014, 6, 10, Math.PI));
  const lHanao = new THREE.Mesh(hanaoGeo, kimonoMat);
  lHanao.position.set(0, -0.22, 0.06);
  leftLegPivot.add(lHanao);
  bodyPivot.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.15, 0.0, 0.0);
  const rTabi = new THREE.Mesh(tabiGeo, whiteMat);
  rTabi.position.y = -0.14;
  rightLegPivot.add(rTabi);
  const rGeta = new THREE.Mesh(getaDeckGeo, getaWoodMat);
  rGeta.position.set(0, -0.25, 0.04);
  rightLegPivot.add(rGeta);
  const rHanao = new THREE.Mesh(hanaoGeo, kimonoMat);
  rHanao.position.set(0, -0.22, 0.06);
  rightLegPivot.add(rHanao);
  bodyPivot.add(rightLegPivot);

  // Indigo kimono torso + crisp white under-collar
  const torso = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.44, 20)), kimonoMat);
  torso.position.y = 0.56;
  bodyPivot.add(torso);

  const collarGeo = t.trackGeo(new THREE.BoxGeometry(0.19, 0.045, 0.05));
  const collarL = new THREE.Mesh(collarGeo, whiteMat);
  collarL.position.set(-0.065, 0.72, 0.205);
  collarL.rotation.z = -0.58;
  bodyPivot.add(collarL);
  const collarR = new THREE.Mesh(collarGeo, whiteMat);
  collarR.position.set(0.065, 0.72, 0.205);
  collarR.rotation.z = 0.58;
  bodyPivot.add(collarR);

  // Haori side panels + golden braided haori-himo tie
  const haoriWingGeo = t.trackGeo(new THREE.BoxGeometry(0.15, 0.52, 0.34));
  const haoriL = new THREE.Mesh(haoriWingGeo, haoriMat);
  haoriL.position.set(-0.2, 0.53, -0.02);
  bodyPivot.add(haoriL);
  const haoriR = new THREE.Mesh(haoriWingGeo, haoriMat);
  haoriR.position.set(0.2, 0.53, -0.02);
  bodyPivot.add(haoriR);
  const haoriBack = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.46, 0.52, 0.14)), haoriMat);
  haoriBack.position.set(0, 0.53, -0.18);
  bodyPivot.add(haoriBack);

  // Gold crest (kamon) on back of haori
  const kamon = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.065, 0.012, 8, 18)), goldMat);
  kamon.position.set(0, 0.64, -0.255);
  bodyPivot.add(kamon);

  // Braided golden obi sash + front haori-himo knot
  const obi = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.275, 0.052, 10, 24)), kimonoMat);
  obi.rotation.x = Math.PI / 2;
  obi.position.y = 0.39;
  bodyPivot.add(obi);

  const himoTie = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 10, 10)), goldMat);
  himoTie.position.set(0, 0.57, 0.245);
  bodyPivot.add(himoTie);

  // Flowing ribbon / haori cords
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.26, 0.44, -0.04);
  const tasselL = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.02, 0.035, 0.28, 8)), goldMat);
  tasselL.position.set(-0.02, -0.14, -0.04);
  leftRibbonPivot.add(tasselL);
  bodyPivot.add(leftRibbonPivot);

  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.26, 0.44, -0.04);
  const tasselR = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.02, 0.035, 0.28, 8)), goldMat);
  tasselR.position.set(0.02, -0.14, -0.04);
  rightRibbonPivot.add(tasselR);
  bodyPivot.add(rightRibbonPivot);

  // Arms with wide indigo haori sleeves
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.29, 0.72, 0.02);
  const sleeveGeo = t.trackGeo(new THREE.BoxGeometry(0.18, 0.36, 0.26));
  const lSleeve = new THREE.Mesh(sleeveGeo, kimonoMat);
  lSleeve.position.set(-0.08, -0.16, 0.0);
  leftArmPivot.add(lSleeve);
  const handGeo = t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10));
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.set(-0.1, -0.34, 0.04);
  leftArmPivot.add(lHand);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.29, 0.72, 0.02);
  const rSleeve = new THREE.Mesh(sleeveGeo, kimonoMat);
  rSleeve.position.set(0.08, -0.16, 0.0);
  rightArmPivot.add(rSleeve);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.set(0.1, -0.34, 0.04);
  rightArmPivot.add(rHand);

  // Articulated traditional golden-crested folding fan (sensu)
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.12, -0.33, 0.08);
  const fanGroup = new THREE.Group();
  const fanShape = new THREE.Shape();
  fanShape.moveTo(0, 0);
  fanShape.absarc(0, 0, 0.32, Math.PI * 0.16, Math.PI * 0.84, false);
  fanShape.closePath();
  const fanPaperMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xb45309,
      emissiveIntensity: 0.16,
      roughness: 0.48,
      metalness: 0.12,
      side: THREE.DoubleSide,
    })
  );
  const fanPaper = new THREE.Mesh(t.trackGeo(new THREE.ShapeGeometry(fanShape, 12)), fanPaperMat);
  fanPaper.rotation.y = 0.25;
  fanGroup.add(fanPaper);
  const fanSun = new THREE.Mesh(
    t.trackGeo(new THREE.CircleGeometry(0.075, 16)),
    t.trackMat(new THREE.MeshBasicMaterial({ color: 0xdc2626, side: THREE.DoubleSide }))
  );
  fanSun.position.set(0, 0.19, 0.012);
  fanSun.rotation.y = 0.25;
  fanGroup.add(fanSun);
  const fanHandle = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 8)), haoriMat);
  fanHandle.position.y = -0.02;
  fanGroup.add(fanHandle);
  fanGroup.rotation.z = -0.35;
  hammerPivot.add(fanGroup);
  rightArmPivot.add(hammerPivot);
  bodyPivot.add(rightArmPivot);

  // Head + chonmage samurai-style topknot
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.45, 24, 20)), skinMat);
  head.position.y = 0.34;
  head.scale.set(1.06, 0.96, 0.96);
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.47, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.position.set(0, 0.36, -0.02);
  hairCap.scale.set(1.05, 0.98, 0.98);
  headPivot.add(hairCap);

  // Neat side bangs framing face
  const bangGeo = t.trackGeo(new THREE.CapsuleGeometry(0.072, 0.22, 6, 10));
  const bangL = new THREE.Mesh(bangGeo, hairMat);
  bangL.position.set(-0.34, 0.44, 0.19);
  bangL.rotation.z = 0.28;
  headPivot.add(bangL);
  const bangR = new THREE.Mesh(bangGeo, hairMat);
  bangR.position.set(0.34, 0.44, 0.19);
  bangR.rotation.z = -0.28;
  headPivot.add(bangR);

  // Topknot (chonmage) tied with gold band
  const knotStem = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.068, 0.082, 0.14, 12)), hairMat);
  knotStem.position.set(0, 0.8, -0.06);
  headPivot.add(knotStem);
  const knotBand = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.075, 0.018, 8, 16)), goldMat);
  knotBand.rotation.x = Math.PI / 2;
  knotBand.position.set(0, 0.78, -0.06);
  headPivot.add(knotBand);
  const knotTail = new THREE.Mesh(t.trackGeo(new THREE.CapsuleGeometry(0.052, 0.18, 6, 10)), hairMat);
  knotTail.position.set(0, 0.85, 0.03);
  knotTail.rotation.x = Math.PI * 0.46;
  headPivot.add(knotTail);

  const eyeTex = t.trackTex(createEyeTexture("#1e3a8a", "#60a5fa", "#dbeafe", maxAnisotropy));
  const { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh } = addStandardFaceAndMouth(
    t,
    headPivot,
    eyeTex,
    0xa13244,
    0.45
  );

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    _pose: DollPose,
    emotion: DollEmotion
  ): void => {
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const sweepSpeed = emoMeta.phaseSpeed >= 1.1 ? 4.2 : 2.1;
    fanGroup.rotation.z = -0.3 + Math.sin(timeSec * sweepSpeed) * 0.32;
    fanGroup.rotation.y = Math.cos(timeSec * 1.9) * 0.25;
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
 * 2. Japanese Woman Chibi (នារីជប៉ុន) — Sakura-blossom furisode kimono, ornate gold obi with drum bow,
 * flowing long sleeves, shimada hair updo with swaying kanzashi hairpin, and gracefully twirling wagasa parasol.
 */
export function buildChibiJapaneseWomanDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf8d4be, roughness: 0.62, metalness: 0.0 }));
  const hairMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x1b1422, roughness: 0.52, metalness: 0.1 }));
  const kimonoTex = t.trackTex(
    createJapaneseKimonoTexture("#be123c", "#e11d48", "#ffe4ec", "sakura", maxAnisotropy)
  );
  const kimonoMat = t.trackMat(new THREE.MeshStandardMaterial({ map: kimonoTex, roughness: 0.54, metalness: 0.08 }));
  const obiMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.36, metalness: 0.58 }));
  const obijimeMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.45, metalness: 0.2 }));
  const whiteMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfff7f9, roughness: 0.72, metalness: 0.0 }));
  const pinkAccentMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.5, metalness: 0.05 }));
  const bambooMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x92623a, roughness: 0.68, metalness: 0.0 }));
  const wagasaTex = t.trackTex(createWagasaTexture(maxAnisotropy));
  const wagasaMat = t.trackMat(
    new THREE.MeshStandardMaterial({ map: wagasaTex, roughness: 0.58, metalness: 0.02, side: THREE.DoubleSide })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf9a8d4, emissive: 0xdb2777, emissiveIntensity: 0.5, roughness: 0.2, metalness: 0.3 })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xe11d48, emissiveIntensity: 0.45, roughness: 0.25, metalness: 0.3 })
  );

  // Flowing column furisode skirt
  const skirtPts = [
    new THREE.Vector2(0.41, -0.05),
    new THREE.Vector2(0.4, 0.14),
    new THREE.Vector2(0.32, 0.36),
    new THREE.Vector2(0.25, 0.52),
    new THREE.Vector2(0.0, 0.52),
  ];
  const skirt = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 24)), kimonoMat);
  bodyPivot.add(skirt);

  // White tabi + zori sandals
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.12, -0.02, 0.0);
  const footGeo = t.trackGeo(new THREE.BoxGeometry(0.11, 0.045, 0.19));
  const lFoot = new THREE.Mesh(footGeo, whiteMat);
  lFoot.position.set(0, -0.18, 0.04);
  leftLegPivot.add(lFoot);
  const lStrap = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.045, 0.014, 6, 10, Math.PI)), pinkAccentMat);
  lStrap.position.set(0, -0.16, 0.07);
  leftLegPivot.add(lStrap);
  bodyPivot.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.12, -0.02, 0.0);
  const rFoot = new THREE.Mesh(footGeo, whiteMat);
  rFoot.position.set(0, -0.18, 0.04);
  rightLegPivot.add(rFoot);
  const rStrap = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.045, 0.014, 6, 10, Math.PI)), pinkAccentMat);
  rStrap.position.set(0, -0.16, 0.07);
  rightLegPivot.add(rStrap);
  bodyPivot.add(rightLegPivot);

  // Torso + ivory collar
  const torso = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.22, 0.27, 0.44, 22)), kimonoMat);
  torso.position.y = 0.56;
  bodyPivot.add(torso);

  const collarGeo = t.trackGeo(new THREE.BoxGeometry(0.18, 0.045, 0.05));
  const collarL = new THREE.Mesh(collarGeo, whiteMat);
  collarL.position.set(-0.055, 0.72, 0.19);
  collarL.rotation.z = -0.58;
  bodyPivot.add(collarL);
  const collarR = new THREE.Mesh(collarGeo, whiteMat);
  collarR.position.set(0.055, 0.72, 0.19);
  collarR.rotation.z = 0.58;
  bodyPivot.add(collarR);

  // Wide ornate golden obi + emerald obijime cord + sculptural back drum bow (taiko)
  const obi = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.268, 0.278, 0.19, 24)), obiMat);
  obi.position.y = 0.45;
  bodyPivot.add(obi);
  const obijime = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.276, 0.018, 8, 24)), obijimeMat);
  obijime.rotation.x = Math.PI / 2;
  obijime.position.y = 0.45;
  bodyPivot.add(obijime);
  const obijimeBead = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 12, 12)), crownGemMat);
  obijimeBead.position.set(0, 0.45, 0.285);
  bodyPivot.add(obijimeBead);

  const taikoBow = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.32, 0.28, 0.11)), obiMat);
  taikoBow.position.set(0, 0.46, -0.3);
  bodyPivot.add(taikoBow);
  const taikoTie = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.08, 0.3, 0.13)), pinkAccentMat);
  taikoTie.position.set(0, 0.46, -0.305);
  bodyPivot.add(taikoTie);

  // Long fluttering furisode hanging sleeves
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.34, 0.62, -0.02);
  const lHang = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.11, 0.46, 0.24)), kimonoMat);
  lHang.position.set(-0.04, -0.22, -0.01);
  leftRibbonPivot.add(lHang);
  bodyPivot.add(leftRibbonPivot);

  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.34, 0.62, -0.02);
  const rHang = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.11, 0.46, 0.24)), kimonoMat);
  rHang.position.set(0.04, -0.22, -0.01);
  rightRibbonPivot.add(rHang);
  bodyPivot.add(rightRibbonPivot);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.26, 0.72, 0.02);
  const sleeveGeo = t.trackGeo(new THREE.CylinderGeometry(0.085, 0.125, 0.34, 14));
  const lSleeve = new THREE.Mesh(sleeveGeo, kimonoMat);
  lSleeve.position.set(-0.07, -0.16, 0);
  leftArmPivot.add(lSleeve);
  const handGeo = t.trackGeo(new THREE.SphereGeometry(0.064, 12, 10));
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.set(-0.09, -0.32, 0.04);
  leftArmPivot.add(lHand);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.26, 0.72, 0.02);
  const rSleeve = new THREE.Mesh(sleeveGeo, kimonoMat);
  rSleeve.position.set(0.07, -0.16, 0);
  rightArmPivot.add(rSleeve);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.set(0.09, -0.32, 0.04);
  rightArmPivot.add(rHand);

  // Graceful twirling wagasa oiled-paper parasol!
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.12, -0.28, 0.06);
  const parasolGroup = new THREE.Group();
  const pole = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.016, 0.019, 1.32, 10)), bambooMat);
  pole.position.y = 0.56;
  parasolGroup.add(pole);

  const canopySpinGroup = new THREE.Group();
  canopySpinGroup.position.y = 1.18;
  const canopy = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.68, 0.24, 24, 1, true)), wagasaMat);
  canopy.position.y = -0.02;
  canopySpinGroup.add(canopy);
  const finial = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 10, 10)), obiMat);
  finial.position.y = 0.11;
  canopySpinGroup.add(finial);
  parasolGroup.add(canopySpinGroup);

  parasolGroup.rotation.z = -0.28;
  parasolGroup.rotation.x = -0.14;
  hammerPivot.add(parasolGroup);
  rightArmPivot.add(hammerPivot);
  bodyPivot.add(rightArmPivot);

  // Head + Shimada hairdo + swaying kanzashi sakura hairpin
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.445, 24, 20)), skinMat);
  head.position.y = 0.34;
  head.scale.set(1.06, 0.96, 0.96);
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.468, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    hairMat
  );
  hairCap.position.set(0, 0.36, -0.02);
  hairCap.scale.set(1.06, 0.99, 0.99);
  headPivot.add(hairCap);

  // Graceful side hair puffs + hime bangs
  const sidePuffGeo = t.trackGeo(new THREE.SphereGeometry(0.18, 14, 12));
  const puffL = new THREE.Mesh(sidePuffGeo, hairMat);
  puffL.position.set(-0.37, 0.35, -0.02);
  puffL.scale.set(0.8, 1.15, 0.95);
  headPivot.add(puffL);
  const puffR = puffL.clone();
  puffR.position.x = 0.37;
  headPivot.add(puffR);

  // High updo bun (shimada)
  const updo = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.21, 16, 14)), hairMat);
  updo.position.set(0, 0.74, -0.14);
  updo.scale.set(1.18, 0.9, 1.0);
  headPivot.add(updo);
  const hairRibbon = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.18, 0.032, 8, 20)), obiMat);
  hairRibbon.rotation.x = Math.PI * 0.42;
  hairRibbon.position.set(0, 0.69, -0.12);
  headPivot.add(hairRibbon);

  // Kanzashi sakura ornament + hanging petal tassels
  const kanzashiGroup = new THREE.Group();
  kanzashiGroup.position.set(-0.24, 0.64, 0.16);
  const pinStick = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8)), obiMat);
  pinStick.rotation.z = 0.72;
  kanzashiGroup.add(pinStick);
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.044, 8, 8)), pinkAccentMat);
    petal.position.set(-0.08 + Math.cos(a) * 0.06, 0.06 + Math.sin(a) * 0.06, 0.06);
    petal.scale.set(1, 1, 0.45);
    kanzashiGroup.add(petal);
  }
  const tasselPivot = new THREE.Group();
  tasselPivot.position.set(-0.1, 0.0, 0.08);
  for (let i = 0; i < 3; i += 1) {
    const bead = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.022, 8, 8)), i % 2 === 0 ? pinkAccentMat : whiteMat);
    bead.position.set((i - 1) * 0.038, -0.09 - (i % 2) * 0.04, 0);
    tasselPivot.add(bead);
  }
  kanzashiGroup.add(tasselPivot);
  headPivot.add(kanzashiGroup);

  const eyeTex = t.trackTex(createEyeTexture("#be123c", "#f472b6", "#fce7f3", maxAnisotropy));
  const { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh } = addStandardFaceAndMouth(
    t,
    headPivot,
    eyeTex,
    0xc83755,
    0.66
  );

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    _pose: DollPose,
    emotion: DollEmotion
  ): void => {
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const spinRate = emoMeta.group === "positive" || emoMeta.cueArchetype === "heart" ? 1.45 : 0.72;
    canopySpinGroup.rotation.y = timeSec * spinRate;
    parasolGroup.rotation.z = -0.26 + Math.sin(timeSec * 1.9) * 0.1;
    tasselPivot.rotation.z = Math.sin(timeSec * 4.2) * 0.18;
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
 * 3. Japanese Elder Chibi (លោកតាជប៉ុន) — Forest-olive asanoha kimono, warm brown haori vest,
 * round spectacles, silver hair & white beard, curved bamboo walking staff with swaying red omamori lantern.
 */
export function buildChibiJapaneseElderDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe6b899, roughness: 0.72, metalness: 0.0 }));
  const silverHairMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.68, metalness: 0.05 }));
  const kimonoTex = t.trackTex(
    createJapaneseKimonoTexture("#2d4739", "#3c5f4c", "#d9f99d", "asanoha", maxAnisotropy)
  );
  const kimonoMat = t.trackMat(new THREE.MeshStandardMaterial({ map: kimonoTex, roughness: 0.72, metalness: 0.05 }));
  const haoriMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.74, metalness: 0.06 }));
  const obiMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.62, metalness: 0.25 }));
  const goldMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.8 }));
  const bambooMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x7c5832, roughness: 0.76, metalness: 0.0 }));
  const whiteMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.74, metalness: 0.0 }));
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xb45309, emissiveIntensity: 0.35, roughness: 0.28, metalness: 0.5 })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfca5a5, emissive: 0xea580c, emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.1 })
  );

  // Full traditional zen kimono lower robe
  const skirtPts = [
    new THREE.Vector2(0.45, -0.05),
    new THREE.Vector2(0.43, 0.16),
    new THREE.Vector2(0.35, 0.36),
    new THREE.Vector2(0.28, 0.48),
    new THREE.Vector2(0.0, 0.48),
  ];
  bodyPivot.add(new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 20)), kimonoMat));

  // Legs with white tabi + straw sandals
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, -0.02, 0.0);
  const lFoot = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.13, 0.055, 0.21)), whiteMat);
  lFoot.position.set(0, -0.18, 0.03);
  leftLegPivot.add(lFoot);
  bodyPivot.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, -0.02, 0.0);
  const rFoot = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.13, 0.055, 0.21)), whiteMat);
  rFoot.position.set(0, -0.18, 0.03);
  rightLegPivot.add(rFoot);
  bodyPivot.add(rightLegPivot);

  // Kimono torso + brown haori jacket
  const torso = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.25, 0.3, 0.45, 20)), kimonoMat);
  torso.position.y = 0.56;
  bodyPivot.add(torso);

  const haoriWingGeo = t.trackGeo(new THREE.BoxGeometry(0.16, 0.52, 0.36));
  const haoriL = new THREE.Mesh(haoriWingGeo, haoriMat);
  haoriL.position.set(-0.21, 0.53, -0.02);
  bodyPivot.add(haoriL);
  const haoriR = new THREE.Mesh(haoriWingGeo, haoriMat);
  haoriR.position.set(0.21, 0.53, -0.02);
  bodyPivot.add(haoriR);
  const haoriBack = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.48, 0.52, 0.14)), haoriMat);
  haoriBack.position.set(0, 0.53, -0.18);
  bodyPivot.add(haoriBack);

  const obi = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.29, 0.05, 10, 22)), obiMat);
  obi.rotation.x = Math.PI / 2;
  obi.position.y = 0.4;
  bodyPivot.add(obi);

  // Prayer beads (juzu) hanging gently around shoulders
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.18, 0.46, 0.18);
  const beadCordL = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.015, 0.025, 0.24, 8)), goldMat);
  beadCordL.position.y = -0.12;
  leftRibbonPivot.add(beadCordL);
  bodyPivot.add(leftRibbonPivot);

  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.18, 0.46, 0.18);
  const beadCordR = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.015, 0.025, 0.24, 8)), goldMat);
  beadCordR.position.y = -0.12;
  rightRibbonPivot.add(beadCordR);
  bodyPivot.add(rightRibbonPivot);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.3, 0.71, 0.02);
  const sleeveGeo = t.trackGeo(new THREE.BoxGeometry(0.17, 0.34, 0.25));
  const lSleeve = new THREE.Mesh(sleeveGeo, haoriMat);
  lSleeve.position.set(-0.08, -0.15, 0);
  leftArmPivot.add(lSleeve);
  const handGeo = t.trackGeo(new THREE.SphereGeometry(0.072, 12, 10));
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.set(-0.1, -0.32, 0.04);
  leftArmPivot.add(lHand);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.3, 0.71, 0.02);
  const rSleeve = new THREE.Mesh(sleeveGeo, haoriMat);
  rSleeve.position.set(0.08, -0.15, 0);
  rightArmPivot.add(rSleeve);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.set(0.1, -0.32, 0.04);
  rightArmPivot.add(rHand);

  // Curved bamboo walking staff with glowing miniature red lantern (chochin)!
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.14, -0.28, 0.09);
  const staff = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 1.38, 10)), bambooMat);
  staff.position.y = 0.24;
  hammerPivot.add(staff);
  const staffHook = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.09, 0.024, 8, 14, Math.PI)), bambooMat);
  staffHook.position.set(0.09, 0.92, 0);
  hammerPivot.add(staffHook);

  const lanternPendulum = new THREE.Group();
  lanternPendulum.position.set(0.18, 0.92, 0);
  const cord = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6)), goldMat);
  cord.position.y = -0.07;
  lanternPendulum.add(cord);
  const lanternBulb = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.11, 14, 12)), wandGlowMat);
  lanternBulb.scale.set(0.95, 1.25, 0.95);
  lanternBulb.position.y = -0.24;
  lanternPendulum.add(lanternBulb);
  const capTop = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.068, 0.082, 0.036, 10)), haoriMat);
  capTop.position.y = -0.13;
  lanternPendulum.add(capTop);
  const capBot = capTop.clone();
  capBot.position.y = -0.35;
  lanternPendulum.add(capBot);
  hammerPivot.add(lanternPendulum);

  rightArmPivot.add(hammerPivot);
  bodyPivot.add(rightArmPivot);

  // Head + silver hair + wise white beard + round wire spectacles
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.78;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.45, 24, 20)), skinMat);
  head.position.y = 0.34;
  head.scale.set(1.06, 0.96, 0.96);
  headPivot.add(head);

  const silverCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.47, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    silverHairMat
  );
  silverCap.position.set(0, 0.36, -0.02);
  silverCap.scale.set(1.05, 0.98, 0.98);
  headPivot.add(silverCap);

  // White flowing goatee beard & mustache
  const beard = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.16, 0.32, 12)), silverHairMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 0.08, 0.39);
  headPivot.add(beard);
  const stacheGeo = t.trackGeo(new THREE.CapsuleGeometry(0.042, 0.14, 6, 8));
  const stacheL = new THREE.Mesh(stacheGeo, silverHairMat);
  stacheL.rotation.z = 1.25;
  stacheL.position.set(-0.085, 0.24, 0.42);
  headPivot.add(stacheL);
  const stacheR = new THREE.Mesh(stacheGeo, silverHairMat);
  stacheR.rotation.z = -1.25;
  stacheR.position.set(0.085, 0.24, 0.42);
  headPivot.add(stacheR);

  // Round golden spectacles
  const specMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.28, metalness: 0.88 }));
  const lensGeo = t.trackGeo(new THREE.TorusGeometry(0.115, 0.015, 8, 22));
  const lLens = new THREE.Mesh(lensGeo, specMat);
  lLens.position.set(-0.17, 0.39, 0.445);
  headPivot.add(lLens);
  const rLens = new THREE.Mesh(lensGeo, specMat);
  rLens.position.set(0.17, 0.39, 0.445);
  headPivot.add(rLens);
  const bridge = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8)), specMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.395, 0.45);
  headPivot.add(bridge);

  const eyeTex = t.trackTex(createEyeTexture("#4b5563", "#94a3b8", "#f8fafc", maxAnisotropy));
  const { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh } = addStandardFaceAndMouth(
    t,
    headPivot,
    eyeTex,
    0x8f3a44,
    0.38
  );

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    _pose: DollPose,
    _emotion: DollEmotion
  ): void => {
    lanternPendulum.rotation.z = Math.sin(timeSec * 2.5) * 0.22;
    lanternPendulum.rotation.x = Math.cos(timeSec * 1.9) * 0.12;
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
 * 4. Japanese Kid Chibi (ក្មេងជប៉ុន) — Bright teal matsuri festival yukata with shibori rings,
 * twisted crimson hachimaki headband with bouncy knot tails, and a lively spinning paper pinwheel (kazaguruma).
 */
export function buildChibiJapaneseKidDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);

  const skinMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfad2bc, roughness: 0.6, metalness: 0.0 }));
  const hairMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0x1c1926, roughness: 0.56, metalness: 0.06 }));
  const yukataTex = t.trackTex(
    createJapaneseKimonoTexture("#0d9488", "#14b8a6", "#fef08a", "shibori", maxAnisotropy)
  );
  const yukataMat = t.trackMat(new THREE.MeshStandardMaterial({ map: yukataTex, roughness: 0.58, metalness: 0.05 }));
  const crimsonMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.56, metalness: 0.06 }));
  const whiteMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65, metalness: 0.0 }));
  const goldMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.72 }));
  const bambooMat = t.trackMat(new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.72, metalness: 0.0 }));
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.3 })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5, roughness: 0.25, metalness: 0.2 })
  );

  // Cute short festival yukata body
  const skirtPts = [
    new THREE.Vector2(0.39, -0.02),
    new THREE.Vector2(0.37, 0.14),
    new THREE.Vector2(0.3, 0.32),
    new THREE.Vector2(0.24, 0.44),
    new THREE.Vector2(0.0, 0.44),
  ];
  bodyPivot.add(new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 20)), yukataMat));

  // Energetic legs + red-strapped geta sandals
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.02, 0);
  const legGeo = t.trackGeo(new THREE.CapsuleGeometry(0.072, 0.11, 6, 10));
  const lLeg = new THREE.Mesh(legGeo, skinMat);
  lLeg.position.y = -0.14;
  leftLegPivot.add(lLeg);
  const sandalGeo = t.trackGeo(new THREE.BoxGeometry(0.145, 0.048, 0.2));
  const lSandal = new THREE.Mesh(sandalGeo, bambooMat);
  lSandal.position.set(0, -0.25, 0.04);
  leftLegPivot.add(lSandal);
  bodyPivot.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.02, 0);
  const rLeg = new THREE.Mesh(legGeo, skinMat);
  rLeg.position.y = -0.14;
  rightLegPivot.add(rLeg);
  const rSandal = new THREE.Mesh(sandalGeo, bambooMat);
  rSandal.position.set(0, -0.25, 0.04);
  rightLegPivot.add(rSandal);
  bodyPivot.add(rightLegPivot);

  // Torso + crimson-gold obi belt
  const torso = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.22, 0.27, 0.4, 20)), yukataMat);
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  const obi = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.262, 0.056, 10, 22)), crimsonMat);
  obi.rotation.x = Math.PI / 2;
  obi.position.y = 0.39;
  bodyPivot.add(obi);

  // Bouncy crimson obi ribbon tails at back
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.1, 0.4, -0.28);
  const rTailL = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.08, 0.28, 0.04)), crimsonMat);
  rTailL.position.y = -0.12;
  rTailL.rotation.z = -0.24;
  leftRibbonPivot.add(rTailL);
  bodyPivot.add(leftRibbonPivot);

  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.1, 0.4, -0.28);
  const rTailR = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.08, 0.28, 0.04)), crimsonMat);
  rTailR.position.y = -0.12;
  rTailR.rotation.z = 0.24;
  rightRibbonPivot.add(rTailR);
  bodyPivot.add(rightRibbonPivot);

  // Arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.27, 0.68, 0.02);
  const sleeveGeo = t.trackGeo(new THREE.BoxGeometry(0.16, 0.28, 0.22));
  const lSleeve = new THREE.Mesh(sleeveGeo, yukataMat);
  lSleeve.position.set(-0.08, -0.13, 0);
  leftArmPivot.add(lSleeve);
  const handGeo = t.trackGeo(new THREE.SphereGeometry(0.068, 12, 10));
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.set(-0.1, -0.28, 0.04);
  leftArmPivot.add(lHand);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.27, 0.68, 0.02);
  const rSleeve = new THREE.Mesh(sleeveGeo, yukataMat);
  rSleeve.position.set(0.08, -0.13, 0);
  rightArmPivot.add(rSleeve);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.set(0.1, -0.28, 0.04);
  rightArmPivot.add(rHand);

  // Spinning Japanese paper pinwheel (kazaguruma)!
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.12, -0.26, 0.08);
  const stick = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.015, 0.018, 0.68, 8)), bambooMat);
  stick.position.y = 0.28;
  hammerPivot.add(stick);

  const pinwheelSpin = new THREE.Group();
  pinwheelSpin.position.set(0, 0.62, 0.055);
  const bladeColors = [0xf43f5e, 0xfacc15, 0x38bdf8, 0xf9a8d4];
  const bladeGeo = t.trackGeo(new THREE.ConeGeometry(0.085, 0.23, 3));
  for (let i = 0; i < 4; i += 1) {
    const bladePivot = new THREE.Group();
    bladePivot.rotation.z = (i / 4) * Math.PI * 2;
    const bMat = t.trackMat(
      new THREE.MeshStandardMaterial({ color: bladeColors[i], roughness: 0.45, metalness: 0.05, side: THREE.DoubleSide })
    );
    const blade = new THREE.Mesh(bladeGeo, bMat);
    blade.position.y = 0.115;
    blade.rotation.x = 0.32;
    bladePivot.add(blade);
    pinwheelSpin.add(bladePivot);
  }
  const hub = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.036, 10, 10)), goldMat);
  hub.position.z = 0.025;
  pinwheelSpin.add(hub);
  hammerPivot.add(pinwheelSpin);

  rightArmPivot.add(hammerPivot);
  bodyPivot.add(rightArmPivot);

  // Slightly oversized adorable chibi kid head + crimson-white twisted hachimaki headband
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.72;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.47, 24, 20)), skinMat);
  head.position.y = 0.34;
  head.scale.set(1.07, 0.96, 0.96);
  headPivot.add(head);

  const hairCap = new THREE.Mesh(
    t.trackGeo(new THREE.SphereGeometry(0.49, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
    hairMat
  );
  hairCap.position.set(0, 0.36, -0.02);
  hairCap.scale.set(1.06, 0.99, 0.99);
  headPivot.add(hairCap);

  // Playful spiky hair tufts on crown
  const tuftGeo = t.trackGeo(new THREE.ConeGeometry(0.11, 0.24, 8));
  for (let i = -1; i <= 1; i += 1) {
    const tuft = new THREE.Mesh(tuftGeo, hairMat);
    tuft.position.set(i * 0.16, 0.8, 0.04 - Math.abs(i) * 0.04);
    tuft.rotation.z = -i * 0.45;
    headPivot.add(tuft);
  }

  // Twisted crimson & white matsuri hachimaki headband
  const hachiRed = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.47, 0.044, 10, 28)), crimsonMat);
  hachiRed.rotation.x = Math.PI * 0.45;
  hachiRed.position.set(0, 0.56, 0.02);
  headPivot.add(hachiRed);
  const hachiWhite = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.474, 0.022, 8, 28)), whiteMat);
  hachiWhite.rotation.x = Math.PI * 0.45;
  hachiWhite.position.set(0, 0.59, 0.02);
  headPivot.add(hachiWhite);

  const hachiTailPivot = new THREE.Group();
  hachiTailPivot.position.set(0.44, 0.56, -0.06);
  const hTail1 = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.06, 0.24, 0.03)), crimsonMat);
  hTail1.position.set(0.06, -0.06, 0);
  hTail1.rotation.z = 0.65;
  hachiTailPivot.add(hTail1);
  const hTail2 = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.055, 0.2, 0.03)), whiteMat);
  hTail2.position.set(0.04, 0.04, 0);
  hTail2.rotation.z = 1.1;
  hachiTailPivot.add(hTail2);
  headPivot.add(hachiTailPivot);

  const eyeTex = t.trackTex(createEyeTexture("#0f766e", "#2dd4bf", "#fef08a", maxAnisotropy));
  const { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh } = addStandardFaceAndMouth(
    t,
    headPivot,
    eyeTex,
    0xc53030,
    0.76,
    1.15
  );

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose,
    emotion: DollEmotion
  ): void => {
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const spinRate = emoMeta.phaseSpeed >= 1.1 ? 7.8 : 4.2;
    pinwheelSpin.rotation.z = -timeSec * spinRate;
    hachiTailPivot.rotation.z = Math.sin(timeSec * 6.4) * 0.22 + Math.abs(pose.bodyOffsetY) * 0.9;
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
 * Generates an ethereal Japanese burial kimono (kyōkatabira) texture fading from crisp ivory
 * at the shoulders into translucent icy-cyan mist toward the hem with faint spirit wisps.
 */
function createYureiKimonoTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#f8fbff");
    grad.addColorStop(0.45, "#e6f4fa");
    grad.addColorStop(0.76, "#bae6f6");
    grad.addColorStop(1, "#7dd3fc");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle vertical woven silk seams
    ctx.strokeStyle = "rgba(100, 140, 175, 0.16)";
    ctx.lineWidth = 2;
    for (let x = 24; x < 256; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }

    // Drifting spectral mist arcs near the lower hem
    ctx.strokeStyle = "rgba(255, 255, 255, 0.58)";
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; i += 1) {
      const y = 148 + i * 18;
      ctx.globalAlpha = 0.25 + (i % 3) * 0.12;
      ctx.beginPath();
      ctx.moveTo(-10, y);
      ctx.bezierCurveTo(64, y - 16, 170, y + 18, 266, y - 6);
      ctx.stroke();
    }

    // Soft pale spirit flecks
    ctx.fillStyle = "#e0f2fe";
    ctx.globalAlpha = 0.52;
    for (let i = 0; i < 16; i += 1) {
      const dx = ((i * 59) % 236) + 10;
      const dy = 110 + ((i * 37) % 134);
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2 + (i % 3), 0, Math.PI * 2);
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
 * 5. Japanese Female Ghost Chibi (ខ្មោចជប៉ុនស្រី / Yūrei 幽霊) —
 * Porcelain pale skin, white-to-cyan kyōkatabira burial kimono fading into floating mist rings,
 * classic triangular hitaikakushi forehead headband, long swaying raven-black hair,
 * drifting long sleeves, and twin orbiting glowing Hitodama spirit flames.
 */
export function buildChibiJapaneseYureiDoll(maxAnisotropy = 4): ChibiApsaraDollRig {
  const t = createRigTracker();
  const { root, bodyPivot, shadowMesh } = createBaseRootAndShadow(t);
  // Subtle eerie float above a soft translucent shadow
  const shadowMat = shadowMesh.material as THREE.MeshBasicMaterial;
  shadowMat.opacity = 0.34;
  shadowMesh.scale.set(0.92, 0.85, 1);

  const skinMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xedf2f7,
      roughness: 0.62,
      metalness: 0.0,
      emissive: 0x94b8d8,
      emissiveIntensity: 0.06,
    })
  );
  const hairMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0c1018,
      roughness: 0.42,
      metalness: 0.16,
    })
  );
  const kimonoTex = t.trackTex(createYureiKimonoTexture(maxAnisotropy));
  const kimonoMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      map: kimonoTex,
      roughness: 0.56,
      metalness: 0.04,
      emissive: 0x7dd3fc,
      emissiveIntensity: 0.1,
      side: THREE.DoubleSide,
    })
  );
  const whiteClothMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fbff,
      roughness: 0.66,
      metalness: 0.0,
      emissive: 0xbae6fd,
      emissiveIntensity: 0.08,
      side: THREE.DoubleSide,
    })
  );
  const obiMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.65,
      metalness: 0.08,
    })
  );
  const cordMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      roughness: 0.42,
      metalness: 0.12,
    })
  );
  const mistMatA = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.34,
      transparent: true,
      opacity: 0.5,
      roughness: 0.5,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const mistMatB = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbaf2ff,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0.3,
      roughness: 0.45,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const crownGemMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.1,
    })
  );
  const wandGlowMat = t.trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf0f9ff,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.05,
      roughness: 0.18,
      metalness: 0.05,
    })
  );

  // Flowing burial kimono skirt tapering softly into a spectral tail (no solid feet)
  const skirtPts = [
    new THREE.Vector2(0.28, -0.08),
    new THREE.Vector2(0.39, 0.08),
    new THREE.Vector2(0.36, 0.28),
    new THREE.Vector2(0.29, 0.44),
    new THREE.Vector2(0.24, 0.54),
    new THREE.Vector2(0.0, 0.54),
  ];
  const skirt = new THREE.Mesh(t.trackGeo(new THREE.LatheGeometry(skirtPts, 24)), kimonoMat);
  bodyPivot.add(skirt);

  // Layered translucent ghost-tail mist rings hovering beneath the hem
  const mistGroup = new THREE.Group();
  const mistRing1 = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.31, 0.19, 0.22, 20, 1, true)), mistMatA);
  mistRing1.position.y = -0.14;
  mistGroup.add(mistRing1);
  const mistRing2 = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.21, 0.28, 18, 1, true)), mistMatB);
  mistRing2.rotation.x = Math.PI;
  mistRing2.position.y = -0.26;
  mistGroup.add(mistRing2);
  const wispGeo = t.trackGeo(new THREE.SphereGeometry(0.075, 10, 8));
  const wispPivots: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2;
    const wisp = new THREE.Mesh(wispGeo, i % 2 === 0 ? mistMatA : mistMatB);
    wisp.scale.set(1.15, 1.45, 0.72);
    wisp.position.set(Math.cos(angle) * 0.24, -0.16 - (i % 2) * 0.07, Math.sin(angle) * 0.2);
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

  // Slender torso + traditional right-over-left burial collar (hidarimae)
  const torso = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.21, 0.26, 0.44, 22)), kimonoMat);
  torso.position.y = 0.56;
  bodyPivot.add(torso);

  const collarGeo = t.trackGeo(new THREE.BoxGeometry(0.18, 0.044, 0.05));
  const collarL = new THREE.Mesh(collarGeo, whiteClothMat);
  collarL.position.set(-0.058, 0.72, 0.185);
  collarL.rotation.z = -0.56;
  bodyPivot.add(collarL);
  const collarR = new THREE.Mesh(collarGeo, whiteClothMat);
  collarR.position.set(0.052, 0.72, 0.194);
  collarR.rotation.z = 0.56;
  bodyPivot.add(collarR);

  // Slate-indigo mourning obi sash + pale cyan cord + drooping bow at back
  const obi = new THREE.Mesh(t.trackGeo(new THREE.CylinderGeometry(0.26, 0.272, 0.16, 22)), obiMat);
  obi.position.y = 0.45;
  bodyPivot.add(obi);
  const obiCord = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.268, 0.016, 8, 22)), cordMat);
  obiCord.rotation.x = Math.PI / 2;
  obiCord.position.y = 0.45;
  bodyPivot.add(obiCord);
  const obiKnot = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.032, 10, 10)), crownGemMat);
  obiKnot.position.set(0, 0.45, 0.28);
  bodyPivot.add(obiKnot);

  const backBow = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.26, 0.16, 0.09)), obiMat);
  backBow.position.set(0, 0.46, -0.285);
  bodyPivot.add(backBow);
  const backTailGeo = t.trackGeo(new THREE.BoxGeometry(0.075, 0.28, 0.035));
  const backTailL = new THREE.Mesh(backTailGeo, obiMat);
  backTailL.position.set(-0.07, 0.28, -0.285);
  backTailL.rotation.z = -0.18;
  bodyPivot.add(backTailL);
  const backTailR = new THREE.Mesh(backTailGeo, obiMat);
  backTailR.position.set(0.07, 0.28, -0.285);
  backTailR.rotation.z = 0.18;
  bodyPivot.add(backTailR);

  // Long drifting translucent spectral hanging sleeves
  const leftRibbonPivot = new THREE.Group();
  leftRibbonPivot.position.set(-0.33, 0.62, -0.02);
  const lHang = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.11, 0.5, 0.24)), kimonoMat);
  lHang.position.set(-0.04, -0.24, -0.01);
  leftRibbonPivot.add(lHang);
  const lCuffMist = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.12, 0.14, 0.22)), mistMatA);
  lCuffMist.position.set(-0.04, -0.52, -0.02);
  leftRibbonPivot.add(lCuffMist);
  bodyPivot.add(leftRibbonPivot);

  const rightRibbonPivot = new THREE.Group();
  rightRibbonPivot.position.set(0.33, 0.62, -0.02);
  const rHang = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.11, 0.5, 0.24)), kimonoMat);
  rHang.position.set(0.04, -0.24, -0.01);
  rightRibbonPivot.add(rHang);
  const rCuffMist = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.12, 0.14, 0.22)), mistMatA);
  rCuffMist.position.set(0.04, -0.52, -0.02);
  rightRibbonPivot.add(rCuffMist);
  bodyPivot.add(rightRibbonPivot);

  // Arms gently posed forward with pale hands
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.26, 0.72, 0.04);
  const sleeveGeo = t.trackGeo(new THREE.CylinderGeometry(0.085, 0.13, 0.34, 14));
  const lSleeve = new THREE.Mesh(sleeveGeo, kimonoMat);
  lSleeve.position.set(-0.06, -0.14, 0.06);
  lSleeve.rotation.x = -0.35;
  leftArmPivot.add(lSleeve);
  const handGeo = t.trackGeo(new THREE.SphereGeometry(0.064, 12, 10));
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.set(-0.08, -0.28, 0.16);
  leftArmPivot.add(lHand);
  bodyPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.26, 0.72, 0.04);
  const rSleeve = new THREE.Mesh(sleeveGeo, kimonoMat);
  rSleeve.position.set(0.06, -0.14, 0.06);
  rSleeve.rotation.x = -0.35;
  rightArmPivot.add(rSleeve);
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.set(0.08, -0.28, 0.16);
  rightArmPivot.add(rHand);

  // Helper to build an iconic teardrop Hitodama (人魂) spirit flame
  const makeHitodama = (): THREE.Group => {
    const flame = new THREE.Group();
    const core = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.082, 14, 12)), wandGlowMat);
    flame.add(core);
    const tip = new THREE.Mesh(t.trackGeo(new THREE.ConeGeometry(0.068, 0.18, 12)), wandGlowMat);
    tip.position.set(0, 0.1, -0.02);
    tip.rotation.x = -0.2;
    flame.add(tip);
    const aura = new THREE.Mesh(t.trackGeo(new THREE.SphereGeometry(0.14, 14, 12)), mistMatB);
    aura.position.y = 0.02;
    flame.add(aura);
    return flame;
  };

  // Primary Hitodama orbiting near right hand (inside hammerPivot)
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0.32, 0.12, 0.18);
  const hitodamaRight = makeHitodama();
  hammerPivot.add(hitodamaRight);
  rightArmPivot.add(hammerPivot);
  bodyPivot.add(rightArmPivot);

  // Twin Hitodama spirit flame hovering beside left shoulder
  const leftFlamePivot = new THREE.Group();
  leftFlamePivot.position.set(-0.56, 0.92, 0.12);
  const hitodamaLeft = makeHitodama();
  hitodamaLeft.scale.setScalar(0.84);
  leftFlamePivot.add(hitodamaLeft);
  bodyPivot.add(leftFlamePivot);

  // Head + long flowing raven-black hair + classic white triangular hitaikakushi headband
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

  // Long sweeping face-framing side locks
  const sideLockGeo = t.trackGeo(new THREE.BoxGeometry(0.11, 0.64, 0.14));
  const leftSideLock = new THREE.Mesh(sideLockGeo, hairMat);
  leftSideLock.position.set(-0.37, 0.18, 0.17);
  leftSideLock.rotation.z = 0.12;
  headPivot.add(leftSideLock);
  const rightSideLock = new THREE.Mesh(sideLockGeo, hairMat);
  rightSideLock.position.set(0.37, 0.18, 0.17);
  rightSideLock.rotation.z = -0.12;
  headPivot.add(rightSideLock);

  // Wispy parted forehead bangs peeking under the hitaikakushi
  const bangGeo = t.trackGeo(new THREE.ConeGeometry(0.085, 0.24, 7));
  for (let i = -2; i <= 2; i += 1) {
    const bang = new THREE.Mesh(bangGeo, hairMat);
    bang.rotation.x = Math.PI - 0.18;
    bang.rotation.z = i * 0.16;
    bang.position.set(i * 0.11, 0.56, 0.38 - Math.abs(i) * 0.032);
    headPivot.add(bang);
  }

  // Long flowing back hair drape swaying in the spectral breeze
  const hairDrapePivot = new THREE.Group();
  hairDrapePivot.position.set(0, 0.36, -0.31);
  const backSheet = new THREE.Mesh(t.trackGeo(new THREE.BoxGeometry(0.68, 0.92, 0.16)), hairMat);
  backSheet.position.set(0, -0.44, -0.02);
  hairDrapePivot.add(backSheet);
  const backTipGeo = t.trackGeo(new THREE.ConeGeometry(0.16, 0.34, 8));
  for (let i = -1; i <= 1; i += 1) {
    const tip = new THREE.Mesh(backTipGeo, hairMat);
    tip.rotation.x = Math.PI;
    tip.position.set(i * 0.2, -0.96, -0.02);
    hairDrapePivot.add(tip);
  }
  headPivot.add(hairDrapePivot);

  // Classic white hitaikakushi (額隠) cloth headband + front triangle + trailing rear tie
  const headCord = new THREE.Mesh(t.trackGeo(new THREE.TorusGeometry(0.455, 0.022, 8, 28)), whiteClothMat);
  headCord.rotation.x = Math.PI * 0.47;
  headCord.position.set(0, 0.59, 0.01);
  headPivot.add(headCord);

  const triShape = new THREE.Shape();
  triShape.moveTo(-0.155, 0);
  triShape.lineTo(0.155, 0);
  triShape.lineTo(0, 0.24);
  triShape.closePath();
  const hitaikakushi = new THREE.Mesh(
    t.trackGeo(
      new THREE.ExtrudeGeometry(triShape, {
        depth: 0.022,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      })
    ),
    whiteClothMat
  );
  hitaikakushi.position.set(0, 0.56, 0.405);
  hitaikakushi.rotation.x = -0.2;
  headPivot.add(hitaikakushi);

  const bandTailPivot = new THREE.Group();
  bandTailPivot.position.set(0, 0.58, -0.44);
  const bTailGeo = t.trackGeo(new THREE.BoxGeometry(0.048, 0.28, 0.018));
  const bTailL = new THREE.Mesh(bTailGeo, whiteClothMat);
  bTailL.position.set(-0.045, -0.12, 0);
  bTailL.rotation.z = -0.28;
  bandTailPivot.add(bTailL);
  const bTailR = new THREE.Mesh(bTailGeo, whiteClothMat);
  bTailR.position.set(0.045, -0.12, 0);
  bTailR.rotation.z = 0.28;
  bandTailPivot.add(bTailR);
  headPivot.add(bandTailPivot);

  const eyeTex = t.trackTex(createEyeTexture("#1e1b4b", "#38bdf8", "#e0f2fe", maxAnisotropy));
  const { leftEyePivot, rightEyePivot, mouthPivot, mouthOpenMesh } = addStandardFaceAndMouth(
    t,
    headPivot,
    eyeTex,
    0x6b5b7b,
    0.24,
    0.92
  );

  const updateTurnaround = (
    _facingYawRad: number,
    timeSec: number,
    pose: DollPose,
    emotion: DollEmotion
  ): void => {
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const pulse = emoMeta.phaseSpeed >= 1.1 ? 3.2 : 2.1;

    // Gentle spectral sway for long hair & headband ties
    hairDrapePivot.rotation.z = Math.sin(timeSec * 1.9) * 0.08;
    hairDrapePivot.rotation.x = 0.09 + Math.sin(timeSec * 2.3 + 0.6) * 0.04 + Math.abs(pose.bodyOffsetY) * 0.35;
    bandTailPivot.rotation.z = Math.sin(timeSec * 2.7) * 0.14;

    // Floating mist hem undulations
    mistGroup.rotation.y = timeSec * 0.45;
    mistGroup.position.y = Math.sin(timeSec * 2.2) * 0.025;
    for (let i = 0; i < wispPivots.length; i += 1) {
      wispPivots[i].position.y = -0.16 - (i % 2) * 0.07 + Math.sin(timeSec * 2.6 + i * 1.57) * 0.035;
    }

    // Orbiting twin Hitodama spirit flames
    hitodamaRight.position.set(
      Math.cos(timeSec * 1.8) * 0.08,
      Math.sin(timeSec * 2.6) * 0.09,
      Math.sin(timeSec * 1.8) * 0.08
    );
    hitodamaRight.rotation.y = timeSec * 1.2;
    leftFlamePivot.position.set(
      -0.56 + Math.sin(timeSec * 1.55) * 0.09,
      0.92 + Math.cos(timeSec * 2.2) * 0.1,
      0.1 + Math.cos(timeSec * 1.55) * 0.09
    );
    hitodamaLeft.rotation.y = -timeSec * 1.4;

    wandGlowMat.emissiveIntensity = 0.92 + Math.sin(timeSec * pulse) * 0.28;
    crownGemMat.emissiveIntensity = 0.72 + Math.cos(timeSec * pulse * 0.9) * 0.2;
    shadowMesh.scale.setScalar(0.92 + Math.sin(timeSec * 2.1) * 0.05);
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
