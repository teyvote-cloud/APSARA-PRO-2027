import * as THREE from "three";
import type { ChibiApsaraDollRig } from "./buildChibiApsaraDoll";
import {
  DOLL_EMOTION_CATALOG,
  normalizeDollEmotion,
  type DollEmotion,
  type DollPose,
} from "../utils/roamingDollState";
import {
  GOLDEN_KHMER_SPRITE_URLS,
  computeTurnaroundSecondaryMotion,
  selectTurnaroundPose,
  type TurnaroundPoseKey,
} from "../utils/goldenKhmerTurnaround";
import {
  deformGoldenKhmerVertices,
  resolveGoldenKhmerEmotionTint,
} from "../utils/goldenKhmerDeform";

// Module-level cache of decoded HTMLCanvasElements (safe to share across multiple WebGL renderers;
// each rig wraps them in its own THREE.CanvasTexture to avoid cross-context texture errors).
const decodedSpriteCanvases: Partial<Record<TurnaroundPoseKey, HTMLCanvasElement>> = {};
const pendingLoads: Partial<Record<TurnaroundPoseKey, Promise<HTMLCanvasElement | null>>> = {};

function loadSpriteCanvas(key: TurnaroundPoseKey): Promise<HTMLCanvasElement | null> {
  const cached = decodedSpriteCanvases[key];
  if (cached) return Promise.resolve(cached);
  const inflight = pendingLoads[key];
  if (inflight) return inflight;

  const p = new Promise<HTMLCanvasElement | null>((resolve) => {
    const img = new Image();
    img.decoding = "sync";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || 384;
      canvas.height = img.naturalHeight || 512;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        decodedSpriteCanvases[key] = canvas;
        resolve(canvas);
      } else {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = GOLDEN_KHMER_SPRITE_URLS[key];
  });
  pendingLoads[key] = p;
  return p;
}

type CueKind = "sparkle" | "note" | "exclaim" | "heart" | "none";

function createCueTexture(kind: Exclude<CueKind, "none">): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (kind === "sparkle") {
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.moveTo(32, 8);
      ctx.quadraticCurveTo(34, 30, 56, 32);
      ctx.quadraticCurveTo(34, 34, 32, 56);
      ctx.quadraticCurveTo(30, 34, 8, 32);
      ctx.quadraticCurveTo(30, 30, 32, 8);
      ctx.fill();
    } else if (kind === "note") {
      ctx.font = "bold 42px sans-serif";
      ctx.fillStyle = "#7dd3fc";
      ctx.fillText("♪", 32, 34);
    } else if (kind === "exclaim") {
      ctx.font = "bold 44px sans-serif";
      ctx.fillStyle = "#fb923c";
      ctx.fillText("!", 32, 34);
    } else if (kind === "heart") {
      ctx.font = "bold 38px sans-serif";
      ctx.fillStyle = "#f472b6";
      ctx.fillText("♥", 32, 34);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds an animated 2.5D puppet-rigged turnaround doll for the Golden Khmer 3D boy
 * (@golden_khmer_3d) using the 4 studio-cut transparent PNG views (front, 3/4, side, back).
 * Uses a subdivided 18x30 skinned mesh so his head nods/tilts/turns, arms wave & cheer,
 * legs step & swing, krama scarf ripples, and torso breathes & bows smoothly.
 */
export function buildGoldenKhmerBoyRig(maxAnisotropy = 4): ChibiApsaraDollRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0;
  root.add(bodyPivot);

  // Stub pivots to fulfill ChibiApsaraDollRig cleanly
  const headPivot = new THREE.Group();
  const leftEyePivot = new THREE.Group();
  const rightEyePivot = new THREE.Group();
  const leftArmPivot = new THREE.Group();
  const rightArmPivot = new THREE.Group();
  const hammerPivot = new THREE.Group();
  const leftLegPivot = new THREE.Group();
  const rightLegPivot = new THREE.Group();
  const leftRibbonPivot = new THREE.Group();
  const rightRibbonPivot = new THREE.Group();
  bodyPivot.add(headPivot);
  headPivot.add(leftEyePivot, rightEyePivot);
  bodyPivot.add(
    leftArmPivot,
    rightArmPivot,
    hammerPivot,
    leftLegPivot,
    rightLegPivot,
    leftRibbonPivot,
    rightRibbonPivot
  );

  const SPRITE_H = 2.28;
  const SPRITE_W = SPRITE_H * (384 / 512);
  const ORIGIN_OFFSET_Y = SPRITE_H * 0.468;
  // Subdivided puppet grid (36x40 = 1517 verts) so narrow arm-torso alpha gaps stay crisp with zero tearing
  const planeGeo = new THREE.PlaneGeometry(SPRITE_W, SPRITE_H, 36, 40);
  planeGeo.translate(0, ORIGIN_OFFSET_Y, 0);

  const posAttr = planeGeo.getAttribute("position") as THREE.BufferAttribute;
  const uvAttr = planeGeo.getAttribute("uv") as THREE.BufferAttribute;
  const basePositions = new Float32Array(posAttr.array);
  const baseUVs = new Float32Array(uvAttr.array);
  const deformCfg = {
    spriteW: SPRITE_W,
    spriteH: SPRITE_H,
    originOffsetY: ORIGIN_OFFSET_Y,
  };

  const spriteMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    side: THREE.DoubleSide,
    depthTest: true,
    depthWrite: true,
    toneMapped: false,
    fog: false,
    alphaTest: 0.04,
  });

  const spriteMesh = new THREE.Mesh(planeGeo, spriteMat);
  spriteMesh.renderOrder = 6;
  spriteMesh.frustumCulled = false;
  spriteMesh.visible = false;
  bodyPivot.add(spriteMesh);

  let disposed = false;
  let activePoseKey: TurnaroundPoseKey = "front";
  let activeFlipX = false;

  const textures: Partial<Record<TurnaroundPoseKey, THREE.CanvasTexture>> = {};

  const createTextureFromCanvas = (canvas: HTMLCanvasElement): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  };

  const ensurePoseTexture = (key: TurnaroundPoseKey): THREE.CanvasTexture | null => {
    const existing = textures[key];
    if (existing) return existing;
    const cachedCanvas = decodedSpriteCanvases[key];
    if (cachedCanvas) {
      const tex = createTextureFromCanvas(cachedCanvas);
      textures[key] = tex;
      return tex;
    }
    return null;
  };

  const applyPoseTexture = (key: TurnaroundPoseKey): void => {
    const tex = ensurePoseTexture(key);
    if (tex) {
      spriteMat.map = tex;
      spriteMat.needsUpdate = true;
      spriteMesh.visible = true;
    }
  };

  const keys: TurnaroundPoseKey[] = ["front", "threequarter", "side", "back"];
  for (const key of keys) {
    const cached = ensurePoseTexture(key);
    if (cached && key === activePoseKey) {
      spriteMat.map = cached;
      spriteMat.needsUpdate = true;
      spriteMesh.visible = true;
    } else if (!cached) {
      void loadSpriteCanvas(key).then((canvas) => {
        if (disposed || !canvas) return;
        if (!textures[key]) {
          textures[key] = createTextureFromCanvas(canvas);
        }
        if (key === activePoseKey) {
          applyPoseTexture(key);
        } else if (!spriteMesh.visible && key === "front") {
          applyPoseTexture("front");
        }
      });
    }
  }

  // Subtle golden/mood aura behind the boy for @golden_khmer_3d expressive glow
  const haloCanvas = document.createElement("canvas");
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const hctx = haloCanvas.getContext("2d");
  if (hctx) {
    const grad = hctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.72)");
    grad.addColorStop(0.55, "rgba(255, 255, 255, 0.24)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    hctx.fillStyle = grad;
    hctx.fillRect(0, 0, 128, 128);
  }
  const haloTex = new THREE.CanvasTexture(haloCanvas);
  haloTex.colorSpace = THREE.SRGBColorSpace;
  const haloGeo = new THREE.PlaneGeometry(SPRITE_W * 1.18, SPRITE_W * 1.18);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    map: haloTex,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.set(0, SPRITE_H * 0.48, -0.08);
  haloMesh.renderOrder = 1;
  bodyPivot.add(haloMesh);

  // Subtle floating expressive gesture/emotion signifier above the boy's hair
  const cueTextures: Record<Exclude<CueKind, "none">, THREE.CanvasTexture> = {
    sparkle: createCueTexture("sparkle"),
    note: createCueTexture("note"),
    exclaim: createCueTexture("exclaim"),
    heart: createCueTexture("heart"),
  };
  const cueGeo = new THREE.PlaneGeometry(0.32, 0.32);
  const cueMat = new THREE.MeshBasicMaterial({
    map: cueTextures.sparkle,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const cueMesh = new THREE.Mesh(cueGeo, cueMat);
  cueMesh.position.set(SPRITE_W * 0.36, SPRITE_H * 0.96, 0.06);
  cueMesh.renderOrder = 8;
  cueMesh.visible = false;
  bodyPivot.add(cueMesh);
  let activeCueKind: CueKind = "none";

  // Soft contact ground shadow matching procedural Chibi dolls
  const shadowGeo = new THREE.CircleGeometry(0.46, 24);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x050814,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.02;
  root.add(shadowMesh);

  const crownGemMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.5,
  });
  const wandGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.4,
  });

  const updateTurnaround = (
    facingYawRad: number,
    timeSec: number,
    pose: DollPose,
    emotion: DollEmotion,
    cameraWorldPos?: THREE.Vector3
  ): void => {
    let camYaw = 0;
    if (cameraWorldPos) {
      camYaw = Math.atan2(
        cameraWorldPos.x - root.position.x,
        cameraWorldPos.z - root.position.z
      );
    }

    const sel = selectTurnaroundPose(facingYawRad - camYaw);
    if (sel.pose !== activePoseKey || !spriteMesh.visible) {
      activePoseKey = sel.pose;
      applyPoseTexture(sel.pose);
    }
    if (sel.flipX !== activeFlipX) {
      spriteMesh.scale.x = sel.flipX ? -1 : 1;
      activeFlipX = sel.flipX;
    }

    // Apply live anatomical 2.5D skeletal puppet deformation (head, arms, legs, krama, torso!)
    deformGoldenKhmerVertices(
      basePositions,
      baseUVs,
      posAttr.array as Float32Array,
      deformCfg,
      {
        pose,
        poseKey: activePoseKey,
        flipX: activeFlipX,
        emotion,
        timeSec,
      }
    );
    posAttr.needsUpdate = true;

    const motion = computeTurnaroundSecondaryMotion({
      timeSec,
      leftLegX: pose.leftLegX,
      bodyOffsetY: pose.bodyOffsetY,
      bodyTiltZ: pose.bodyTiltZ,
      mouthOpen: pose.mouthOpen,
      crownGlow: pose.crownGlow,
      wandGlow: pose.wandGlow,
      squashX: pose.squashX,
      squashY: pose.squashY,
    });

    const tint = resolveGoldenKhmerEmotionTint(emotion);
    spriteMat.color.setHex(tint.colorHex);
    haloMat.color.setHex(tint.haloHex);
    haloMat.opacity = Math.min(0.55, motion.haloOpacity * 0.7 + tint.haloBoost * 0.48);

    // Subtle expressive floating cue across all 37 emotions
    const emoMeta = DOLL_EMOTION_CATALOG[normalizeDollEmotion(emotion)];
    const cueKind = emoMeta.cueArchetype;
    let nextCue: CueKind = "none";
    if (
      cueKind === "exclamation" ||
      cueKind === "shock_burst" ||
      cueKind === "anger_vein" ||
      cueKind === "lightning" ||
      cueKind === "question"
    ) {
      nextCue = "exclaim";
    } else if (cueKind === "heart") {
      nextCue = "heart";
    } else if (cueKind === "music_note" || (pose.wandGlow > 0.45 && Math.abs(pose.bodyTiltZ) > 0.08)) {
      nextCue = "note";
    } else if (
      cueKind === "sparkle" ||
      cueKind === "star" ||
      cueKind === "calm_lotus" ||
      cueKind === "shield" ||
      pose.crownGlow > 0.35 ||
      pose.leftArmZ > 0.9 ||
      pose.rightArmZ < -0.9
    ) {
      nextCue = "sparkle";
    }

    if (nextCue !== activeCueKind) {
      activeCueKind = nextCue;
      if (nextCue === "none") {
        cueMesh.visible = false;
      } else {
        cueMat.map = cueTextures[nextCue];
        cueMat.needsUpdate = true;
        cueMesh.visible = true;
      }
    }
    if (cueMesh.visible) {
      const pulse = 0.72 + Math.sin(timeSec * 6.5) * 0.25;
      cueMat.opacity = Math.min(0.95, pulse);
      cueMesh.position.y = SPRITE_H * 0.94 + Math.sin(timeSec * 4.5) * 0.08;
      cueMesh.scale.setScalar(0.85 + Math.sin(timeSec * 5.5) * 0.16);
      cueMesh.rotation.z = Math.sin(timeSec * 3.8) * 0.18;
    }

    const baseAirOffset = Math.max(0, bodyPivot.position.y - (0.42 + pose.bodyOffsetY));
    bodyPivot.position.y = motion.bobY + baseAirOffset;
    bodyPivot.rotation.set(0, camYaw, motion.rockZ);
    bodyPivot.scale.set(motion.scaleX, motion.scaleY, 1);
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
    crownGemMat,
    wandGlowMat,
    shadowMesh,
    isSpriteTurnaround: true,
    updateTurnaround,
    dispose: () => {
      disposed = true;
      planeGeo.dispose();
      spriteMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      haloTex.dispose();
      cueGeo.dispose();
      cueMat.dispose();
      cueTextures.sparkle.dispose();
      cueTextures.note.dispose();
      cueTextures.exclaim.dispose();
      cueTextures.heart.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      crownGemMat.dispose();
      wandGlowMat.dispose();
      for (const key of keys) {
        textures[key]?.dispose();
      }
    },
  };
}
