import * as THREE from "three";
import {
  WEATHER_MAX_COUNTS,
  computeWeatherParticleBudgets,
  normalizeStageWeather,
  type Story3DWeatherSettings,
} from "../utils/story3dWeather";

export interface Story3DWeatherSystem {
  group: THREE.Group;
  setBreezeImpulse: (vx: number, vz: number) => void;
  update: (dtSec: number, timeSec: number, rawSettings?: Partial<Story3DWeatherSettings> | null) => void;
  dispose: () => void;
}

const BOUNDS_X = 5.6;
const BOUNDS_Z_MIN = -4.2;
const BOUNDS_Z_MAX = 3.6;
const RAIN_TOP_Y = 6.2;
const PETAL_TOP_Y = 5.6;

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createSakuraPetalGeometry(): THREE.BufferGeometry {
  // Subtle cupped heart-notched sakura petal
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.055);
  shape.bezierCurveTo(0.052, -0.042, 0.068, 0.025, 0.028, 0.062);
  shape.bezierCurveTo(0.014, 0.072, 0.006, 0.054, 0, 0.046);
  shape.bezierCurveTo(-0.006, 0.054, -0.014, 0.072, -0.028, 0.062);
  shape.bezierCurveTo(-0.068, 0.025, -0.052, -0.042, 0, -0.055);

  const geo = new THREE.ShapeGeometry(shape, 5);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Gentle organic spoon curl so tumbling catches rim and key light
    const curlZ = (x * x * 5.2) + (y * y * 1.8) - 0.006;
    pos.setZ(i, curlZ);
  }
  pos.needsUpdate = true;

  // Normalize UVs cleanly into [0,1] for the procedural petal texture
  const uv = geo.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x + 0.072) / 0.144, (y + 0.06) / 0.138);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createSakuraPetalTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0, "#ffe4ec");
    grad.addColorStop(0.35, "#fbcfe8");
    grad.addColorStop(0.75, "#f9a8d4");
    grad.addColorStop(1, "#f472b6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle petal veins radiating from base
    ctx.strokeStyle = "rgba(244, 114, 182, 0.35)";
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.96);
      ctx.quadraticCurveTo(size * (0.5 + i * 0.08), size * 0.5, size * (0.5 + i * 0.18), size * 0.12);
      ctx.stroke();
    }

    // Soft bright inner highlight near base
    const baseGlow = ctx.createRadialGradient(size * 0.5, size * 0.85, 4, size * 0.5, size * 0.85, size * 0.38);
    baseGlow.addColorStop(0, "rgba(255, 255, 255, 0.72)");
    baseGlow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = baseGlow;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFireflyGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const cx = size * 0.5;
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grad.addColorStop(0, "rgba(255, 252, 224, 1)");
    grad.addColorStop(0.18, "rgba(253, 224, 71, 0.95)");
    grad.addColorStop(0.45, "rgba(245, 158, 11, 0.42)");
    grad.addColorStop(0.76, "rgba(217, 119, 6, 0.10)");
    grad.addColorStop(1, "rgba(217, 119, 6, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createStory3DWeatherSystem(isSoftwareGl = false): Story3DWeatherSystem {
  const group = new THREE.Group();
  group.name = "story3d_weather_system";

  const rand = createSeededRandom(20261224);

  const maxRain = isSoftwareGl ? WEATHER_MAX_COUNTS.rainStreaksSoftware : WEATHER_MAX_COUNTS.rainStreaks;
  const maxSplashes = isSoftwareGl ? WEATHER_MAX_COUNTS.rainSplashesSoftware : WEATHER_MAX_COUNTS.rainSplashes;
  const maxPetals = isSoftwareGl ? WEATHER_MAX_COUNTS.petalsSoftware : WEATHER_MAX_COUNTS.petals;
  const maxFireflies = isSoftwareGl ? WEATHER_MAX_COUNTS.firefliesSoftware : WEATHER_MAX_COUNTS.fireflies;

  // Interactive pointer breeze velocity (decays smoothly back to zero)
  let breezeX = 0;
  let breezeZ = 0;

  // ── 1. Falling Rain Streaks + Ground Splash Ripples ──
  const rainPositions = new Float32Array(maxRain * 2 * 3);
  const rainColors = new Float32Array(maxRain * 2 * 3);
  const rainX = new Float32Array(maxRain);
  const rainY = new Float32Array(maxRain);
  const rainZ = new Float32Array(maxRain);
  const rainSpeed = new Float32Array(maxRain);
  const rainLength = new Float32Array(maxRain);

  for (let i = 0; i < maxRain; i += 1) {
    rainX[i] = (rand() * 2 - 1) * BOUNDS_X;
    rainY[i] = rand() * RAIN_TOP_Y;
    rainZ[i] = BOUNDS_Z_MIN + rand() * (BOUNDS_Z_MAX - BOUNDS_Z_MIN);
    rainSpeed[i] = 7.4 + rand() * 3.6;
    rainLength[i] = 0.28 + rand() * 0.26;

    // Subtle sky-blue translucent tail -> crisp bright head
    const cBase = i * 6;
    rainColors[cBase] = 0.56;
    rainColors[cBase + 1] = 0.78;
    rainColors[cBase + 2] = 0.96;
    rainColors[cBase + 3] = 0.9;
    rainColors[cBase + 4] = 0.96;
    rainColors[cBase + 5] = 1.0;
  }

  const rainGeo = new THREE.BufferGeometry();
  const rainPosAttr = new THREE.BufferAttribute(rainPositions, 3);
  rainPosAttr.setUsage(THREE.DynamicDrawUsage);
  rainGeo.setAttribute("position", rainPosAttr);
  rainGeo.setAttribute("color", new THREE.BufferAttribute(rainColors, 3));
  rainGeo.setDrawRange(0, 0);

  const rainMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  rainLines.renderOrder = 14;
  rainLines.visible = false;
  group.add(rainLines);

  // Ground splash ripples
  const splashGeo = new THREE.RingGeometry(0.055, 0.088, 16);
  splashGeo.rotateX(-Math.PI / 2);
  const splashMat = new THREE.MeshBasicMaterial({
    color: 0xcbe9ff,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const splashMesh = new THREE.InstancedMesh(splashGeo, splashMat, maxSplashes);
  splashMesh.frustumCulled = false;
  splashMesh.renderOrder = 13;
  splashMesh.visible = false;
  splashMesh.count = 0;

  const splashX = new Float32Array(maxSplashes);
  const splashZ = new Float32Array(maxSplashes);
  const splashAge = new Float32Array(maxSplashes);
  const splashLife = new Float32Array(maxSplashes);
  for (let i = 0; i < maxSplashes; i += 1) {
    splashX[i] = (rand() * 2 - 1) * (BOUNDS_X * 0.8);
    splashZ[i] = BOUNDS_Z_MIN + 0.6 + rand() * (BOUNDS_Z_MAX - BOUNDS_Z_MIN - 1.0);
    splashLife[i] = 0.34 + rand() * 0.24;
    splashAge[i] = rand() * splashLife[i];
  }
  let nextSplashCursor = 0;
  group.add(splashMesh);

  // ── 2. Cherry Blossom Petals ──
  const petalGeo = createSakuraPetalGeometry();
  const petalTex = createSakuraPetalTexture();
  const petalMat = new THREE.MeshStandardMaterial({
    map: petalTex,
    roughness: 0.62,
    metalness: 0.02,
    emissive: new THREE.Color(0x521d36),
    emissiveIntensity: 0.22,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.94,
  });
  const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, maxPetals);
  petalMesh.frustumCulled = false;
  petalMesh.renderOrder = 15;
  petalMesh.visible = false;
  petalMesh.count = 0;

  const petalX = new Float32Array(maxPetals);
  const petalY = new Float32Array(maxPetals);
  const petalZ = new Float32Array(maxPetals);
  const petalFall = new Float32Array(maxPetals);
  const petalSwayAmp = new Float32Array(maxPetals);
  const petalSwayFreq = new Float32Array(maxPetals);
  const petalPhase = new Float32Array(maxPetals);
  const petalRotX = new Float32Array(maxPetals);
  const petalRotY = new Float32Array(maxPetals);
  const petalRotZ = new Float32Array(maxPetals);
  const petalSpinX = new Float32Array(maxPetals);
  const petalSpinY = new Float32Array(maxPetals);
  const petalSpinZ = new Float32Array(maxPetals);
  const petalScale = new Float32Array(maxPetals);

  const petalPalette = [
    new THREE.Color(0xffeff5),
    new THREE.Color(0xffd1e3),
    new THREE.Color(0xfbb6d0),
    new THREE.Color(0xf9a8d4),
    new THREE.Color(0xffe4ea),
  ];

  for (let i = 0; i < maxPetals; i += 1) {
    petalX[i] = (rand() * 2 - 1) * BOUNDS_X;
    petalY[i] = 0.25 + rand() * (PETAL_TOP_Y - 0.25);
    petalZ[i] = BOUNDS_Z_MIN + rand() * (BOUNDS_Z_MAX - BOUNDS_Z_MIN);
    petalFall[i] = 0.58 + rand() * 0.58;
    petalSwayAmp[i] = 0.32 + rand() * 0.55;
    petalSwayFreq[i] = 0.75 + rand() * 1.1;
    petalPhase[i] = rand() * Math.PI * 2;
    petalRotX[i] = rand() * Math.PI * 2;
    petalRotY[i] = rand() * Math.PI * 2;
    petalRotZ[i] = rand() * Math.PI * 2;
    petalSpinX[i] = (rand() * 2 - 1) * 2.2;
    petalSpinY[i] = (rand() * 2 - 1) * 1.8;
    petalSpinZ[i] = (rand() * 2 - 1) * 2.1;
    petalScale[i] = 0.8 + rand() * 0.65;
    petalMesh.setColorAt(i, petalPalette[Math.floor(rand() * petalPalette.length)]);
  }
  if (petalMesh.instanceColor) {
    petalMesh.instanceColor.needsUpdate = true;
  }
  group.add(petalMesh);

  // ── 3. Golden Fireflies (Soft Additive Halo Orbs + Crisp Core Dots) ──
  const fireflyTex = createFireflyGlowTexture();
  const ffPositions = new Float32Array(maxFireflies * 3);
  const ffColors = new Float32Array(maxFireflies * 3);
  const ffCoreColors = new Float32Array(maxFireflies * 3);
  const ffAnchorX = new Float32Array(maxFireflies);
  const ffAnchorY = new Float32Array(maxFireflies);
  const ffAnchorZ = new Float32Array(maxFireflies);
  const ffOffsetX = new Float32Array(maxFireflies);
  const ffOffsetZ = new Float32Array(maxFireflies);
  const ffPhase = new Float32Array(maxFireflies);
  const ffBlinkFreq = new Float32Array(maxFireflies);
  const ffDriftFreq = new Float32Array(maxFireflies);
  const ffOrbitR = new Float32Array(maxFireflies);
  const ffTint = new Float32Array(maxFireflies); // 0 = warm amber, 1 = bright lemon-gold

  for (let i = 0; i < maxFireflies; i += 1) {
    ffAnchorX[i] = (rand() * 2 - 1) * 4.4;
    ffAnchorY[i] = 0.42 + rand() * 2.55;
    ffAnchorZ[i] = -3.4 + rand() * 6.0;
    ffPhase[i] = rand() * Math.PI * 2;
    ffBlinkFreq[i] = 0.6 + rand() * 1.15;
    ffDriftFreq[i] = 0.25 + rand() * 0.45;
    ffOrbitR[i] = 0.25 + rand() * 0.52;
    ffTint[i] = rand();
  }

  const ffHaloGeo = new THREE.BufferGeometry();
  const ffPosAttr = new THREE.BufferAttribute(ffPositions, 3);
  ffPosAttr.setUsage(THREE.DynamicDrawUsage);
  const ffHaloColorAttr = new THREE.BufferAttribute(ffColors, 3);
  ffHaloColorAttr.setUsage(THREE.DynamicDrawUsage);
  ffHaloGeo.setAttribute("position", ffPosAttr);
  ffHaloGeo.setAttribute("color", ffHaloColorAttr);
  ffHaloGeo.setDrawRange(0, 0);

  const ffHaloMat = new THREE.PointsMaterial({
    size: 0.42,
    sizeAttenuation: true,
    map: fireflyTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const ffHaloPoints = new THREE.Points(ffHaloGeo, ffHaloMat);
  ffHaloPoints.frustumCulled = false;
  ffHaloPoints.renderOrder = 16;
  ffHaloPoints.visible = false;
  group.add(ffHaloPoints);

  const ffCoreGeo = new THREE.BufferGeometry();
  const ffCoreColorAttr = new THREE.BufferAttribute(ffCoreColors, 3);
  ffCoreColorAttr.setUsage(THREE.DynamicDrawUsage);
  ffCoreGeo.setAttribute("position", ffPosAttr);
  ffCoreGeo.setAttribute("color", ffCoreColorAttr);
  ffCoreGeo.setDrawRange(0, 0);

  const ffCoreMat = new THREE.PointsMaterial({
    size: 0.11,
    sizeAttenuation: true,
    map: fireflyTex,
    vertexColors: true,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const ffCorePoints = new THREE.Points(ffCoreGeo, ffCoreMat);
  ffCorePoints.frustumCulled = false;
  ffCorePoints.renderOrder = 17;
  ffCorePoints.visible = false;
  group.add(ffCorePoints);

  // Pre-allocated scratch math objects (zero allocations in render loop)
  const _dummyPos = new THREE.Vector3();
  const _dummyQuat = new THREE.Quaternion();
  const _dummyEuler = new THREE.Euler();
  const _dummyScale = new THREE.Vector3();
  const _dummyMat = new THREE.Matrix4();

  const setBreezeImpulse = (vx: number, vz: number): void => {
    const clampedVx = Math.max(-2.6, Math.min(2.6, vx));
    const clampedVz = Math.max(-1.8, Math.min(1.8, vz));
    breezeX = Math.max(-2.8, Math.min(2.8, breezeX * 0.72 + clampedVx * 0.52));
    breezeZ = Math.max(-1.9, Math.min(1.9, breezeZ * 0.72 + clampedVz * 0.42));
  };

  const update = (
    dtSec: number,
    timeSec: number,
    rawSettings?: Partial<Story3DWeatherSettings> | null
  ): void => {
    const dt = Math.min(0.08, Math.max(0.001, dtSec));
    const cfg = normalizeStageWeather(rawSettings);
    const budgets = computeWeatherParticleBudgets(cfg, isSoftwareGl);

    // Smoothly decay interactive cursor breeze back to baseline wind
    const breezeDecay = Math.exp(-2.8 * dt);
    breezeX *= breezeDecay;
    breezeZ *= breezeDecay;

    const totalWindX = cfg.wind * 2.1 + breezeX * 0.85;
    const totalWindZ = breezeZ * 0.55;

    // ── Update Falling Rain ──
    if (budgets.rainStreaks > 0) {
      rainLines.visible = true;
      splashMesh.visible = true;
      const rainCount = Math.min(maxRain, budgets.rainStreaks);
      const splashCount = Math.min(maxSplashes, budgets.rainSplashes);
      rainMat.opacity = Math.min(0.78, 0.4 + cfg.intensity * 0.25);

      const rainTiltX = totalWindX * 0.085;
      const rainTiltZ = totalWindZ * 0.06;

      for (let i = 0; i < rainCount; i += 1) {
        const sp = rainSpeed[i];
        const len = rainLength[i];
        rainX[i] += totalWindX * 0.92 * dt;
        rainY[i] -= sp * dt;
        rainZ[i] += totalWindZ * 0.45 * dt;

        if (rainY[i] <= 0) {
          // Spawn a splash ring at impact spot
          if (splashCount > 0) {
            const si = nextSplashCursor % splashCount;
            nextSplashCursor = (nextSplashCursor + 1) % splashCount;
            splashX[si] = rainX[i];
            splashZ[si] = rainZ[i];
            splashAge[si] = 0;
          }
          rainY[i] = RAIN_TOP_Y - Math.random() * 0.55;
          rainX[i] = (Math.random() * 2 - 1) * BOUNDS_X;
          rainZ[i] = BOUNDS_Z_MIN + Math.random() * (BOUNDS_Z_MAX - BOUNDS_Z_MIN);
        }

        if (rainX[i] > BOUNDS_X) rainX[i] -= BOUNDS_X * 2;
        else if (rainX[i] < -BOUNDS_X) rainX[i] += BOUNDS_X * 2;
        if (rainZ[i] > BOUNDS_Z_MAX) rainZ[i] -= BOUNDS_Z_MAX - BOUNDS_Z_MIN;
        else if (rainZ[i] < BOUNDS_Z_MIN) rainZ[i] += BOUNDS_Z_MAX - BOUNDS_Z_MIN;

        const base = i * 6;
        const x = rainX[i];
        const y = rainY[i];
        const z = rainZ[i];
        // Tail (upper)
        rainPositions[base] = x - rainTiltX * (len * 3.1);
        rainPositions[base + 1] = y + len;
        rainPositions[base + 2] = z - rainTiltZ * (len * 3.1);
        // Head (lower)
        rainPositions[base + 3] = x;
        rainPositions[base + 4] = y;
        rainPositions[base + 5] = z;
      }
      rainPosAttr.needsUpdate = true;
      rainGeo.setDrawRange(0, rainCount * 2);

      // Update expanding ground splash rings
      for (let i = 0; i < splashCount; i += 1) {
        splashAge[i] += dt;
        const t = splashAge[i] / splashLife[i];
        if (t >= 1) {
          _dummyScale.setScalar(0.0001);
          _dummyPos.set(splashX[i], -5, splashZ[i]);
          _dummyQuat.identity();
        } else {
          const easeOut = 1 - (1 - t) * (1 - t);
          const s = 0.35 + easeOut * 1.95 * (1 - t * 0.25);
          _dummyPos.set(splashX[i], 0.028, splashZ[i]);
          _dummyQuat.identity();
          _dummyScale.set(s, 1, s);
        }
        _dummyMat.compose(_dummyPos, _dummyQuat, _dummyScale);
        splashMesh.setMatrixAt(i, _dummyMat);
      }
      splashMesh.count = splashCount;
      splashMesh.instanceMatrix.needsUpdate = true;
    } else {
      rainLines.visible = false;
      splashMesh.visible = false;
    }

    // ── Update Cherry Blossom Petals ──
    if (budgets.petals > 0) {
      petalMesh.visible = true;
      const petalCount = Math.min(maxPetals, budgets.petals);

      for (let i = 0; i < petalCount; i += 1) {
        const freq = petalSwayFreq[i];
        const ph = petalPhase[i];
        const swayX = Math.sin(timeSec * freq + ph) * petalSwayAmp[i];
        const swayZ = Math.cos(timeSec * freq * 0.78 + ph * 1.3) * (petalSwayAmp[i] * 0.55);

        petalX[i] += (totalWindX * 0.48 + swayX * 0.42) * dt;
        petalY[i] -= petalFall[i] * (0.82 + 0.18 * Math.sin(timeSec * 1.6 + ph)) * dt;
        petalZ[i] += (totalWindZ * 0.45 + swayZ * 0.38) * dt;

        petalRotX[i] += (petalSpinX[i] + breezeX * 0.65) * dt;
        petalRotY[i] += petalSpinY[i] * dt;
        petalRotZ[i] += (petalSpinZ[i] + cfg.wind * 1.1) * dt;

        if (petalY[i] < 0.06) {
          petalY[i] = PETAL_TOP_Y - Math.random() * 0.45;
          petalX[i] = (Math.random() * 2 - 1) * BOUNDS_X;
          petalZ[i] = BOUNDS_Z_MIN + Math.random() * (BOUNDS_Z_MAX - BOUNDS_Z_MIN);
        }
        if (petalX[i] > BOUNDS_X) petalX[i] -= BOUNDS_X * 2;
        else if (petalX[i] < -BOUNDS_X) petalX[i] += BOUNDS_X * 2;
        if (petalZ[i] > BOUNDS_Z_MAX) petalZ[i] -= BOUNDS_Z_MAX - BOUNDS_Z_MIN;
        else if (petalZ[i] < BOUNDS_Z_MIN) petalZ[i] += BOUNDS_Z_MAX - BOUNDS_Z_MIN;

        _dummyPos.set(petalX[i], petalY[i], petalZ[i]);
        _dummyEuler.set(petalRotX[i], petalRotY[i], petalRotZ[i]);
        _dummyQuat.setFromEuler(_dummyEuler);
        const sc = petalScale[i];
        _dummyScale.set(sc, sc, sc);
        _dummyMat.compose(_dummyPos, _dummyQuat, _dummyScale);
        petalMesh.setMatrixAt(i, _dummyMat);
      }

      petalMesh.count = petalCount;
      petalMesh.instanceMatrix.needsUpdate = true;
    } else {
      petalMesh.visible = false;
    }

    // ── Update Golden Fireflies ──
    if (budgets.fireflies > 0) {
      ffHaloPoints.visible = true;
      ffCorePoints.visible = true;
      const ffCount = Math.min(maxFireflies, budgets.fireflies);

      for (let i = 0; i < ffCount; i += 1) {
        const ph = ffPhase[i];
        const df = ffDriftFreq[i];
        const rad = ffOrbitR[i];

        // Gentle spring-damped response to pointer breeze & steady breeze
        const targetOffX = cfg.wind * 0.35 + breezeX * 0.42;
        const targetOffZ = breezeZ * 0.32;
        const lerpAmt = 1 - Math.exp(-2.1 * dt);
        ffOffsetX[i] += (targetOffX - ffOffsetX[i]) * lerpAmt;
        ffOffsetZ[i] += (targetOffZ - ffOffsetZ[i]) * lerpAmt;

        const x = ffAnchorX[i] + ffOffsetX[i] + Math.sin(timeSec * df + ph) * rad;
        const y =
          ffAnchorY[i] +
          Math.sin(timeSec * df * 1.45 + ph * 1.7) * (rad * 0.46) +
          Math.cos(timeSec * 0.35 + ph) * 0.14;
        const z = ffAnchorZ[i] + ffOffsetZ[i] + Math.cos(timeSec * df * 0.88 + ph * 0.9) * rad;

        const pBase = i * 3;
        ffPositions[pBase] = x;
        ffPositions[pBase + 1] = Math.max(0.22, y);
        ffPositions[pBase + 2] = z;

        // Realistic warm blinking firefly envelope (dark rest -> bright golden bloom)
        const wave = 0.5 + 0.5 * Math.sin(timeSec * ffBlinkFreq[i] + ph * 2.1);
        const pulse = 0.16 + Math.pow(wave, 2.35) * 0.96;
        const tint = ffTint[i];

        const r = 1.0 * pulse;
        const g = (0.68 + tint * 0.22) * pulse;
        const b = (0.14 + tint * 0.22) * pulse;

        ffColors[pBase] = r;
        ffColors[pBase + 1] = g;
        ffColors[pBase + 2] = b;

        const corePulse = Math.min(1, 0.28 + Math.pow(wave, 2.0) * 0.95);
        ffCoreColors[pBase] = corePulse;
        ffCoreColors[pBase + 1] = corePulse * 0.94;
        ffCoreColors[pBase + 2] = corePulse * 0.58;
      }

      ffPosAttr.needsUpdate = true;
      ffHaloColorAttr.needsUpdate = true;
      ffCoreColorAttr.needsUpdate = true;
      ffHaloGeo.setDrawRange(0, ffCount);
      ffCoreGeo.setDrawRange(0, ffCount);
    } else {
      ffHaloPoints.visible = false;
      ffCorePoints.visible = false;
    }
  };

  const dispose = (): void => {
    rainGeo.dispose();
    rainMat.dispose();
    splashGeo.dispose();
    splashMat.dispose();
    petalGeo.dispose();
    petalTex.dispose();
    petalMat.dispose();
    ffHaloGeo.dispose();
    ffHaloMat.dispose();
    ffCoreGeo.dispose();
    ffCoreMat.dispose();
    fireflyTex.dispose();
  };

  return {
    group,
    setBreezeImpulse,
    update,
    dispose,
  };
}
