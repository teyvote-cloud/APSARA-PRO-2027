import * as THREE from "three";
import {
  isMilitaryVehicleId,
  type Story3DVehicleCharacterId,
  type VehiclePose,
} from "../utils/story3dVehicles";
import type { PixarCarRig } from "./buildPixarCarRigs";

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

function createOvalShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
    grad.addColorStop(0, "rgba(10, 14, 20, 0.58)");
    grad.addColorStop(0.62, "rgba(10, 14, 20, 0.28)");
    grad.addColorStop(1, "rgba(10, 14, 20, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCamoTexture(
  palette: [string, string, string, string],
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = palette[0];
    ctx.fillRect(0, 0, 256, 256);
    const block = 16;
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let y = 0; y < 256; y += block) {
      for (let x = 0; x < 256; x += block) {
        const r = rand();
        if (r > 0.72) ctx.fillStyle = palette[1];
        else if (r > 0.48) ctx.fillStyle = palette[2];
        else if (r > 0.34) ctx.fillStyle = palette[3];
        else continue;
        const w = rand() > 0.5 ? block * 2 : block;
        const h = rand() > 0.5 ? block : block * 2;
        ctx.fillRect(x, y, w, h);
      }
    }
    // Subtle panel rivets
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    for (let y = 8; y < 256; y += 64) {
      for (let x = 8; x < 256; x += 64) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createWaterRippleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    for (let r = 34; r <= 122; r += 26) {
      ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - r / 138) * 0.65})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(128, 128, r * 0.68, r * 0.98, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTacticalWheel(
  t: Tracker,
  radius: number,
  width: number,
  rimColor = 0x4b5320
): THREE.Group {
  const g = new THREE.Group();
  const tireMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x161a1d, roughness: 0.92, metalness: 0.05 }));
  const rimMat = t.mat(new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.45, metalness: 0.42 }));
  const boltMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.8 }));

  const tire = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(radius, radius, width, 18)), tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  tire.receiveShadow = true;
  g.add(tire);

  const rim = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.014, 12)),
    rimMat
  );
  rim.rotation.z = Math.PI / 2;
  g.add(rim);

  const hub = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(radius * 0.24, radius * 0.24, width + 0.04, 10)),
    boltMat
  );
  hub.rotation.z = Math.PI / 2;
  g.add(hub);

  return g;
}

function createBeacon(
  t: Tracker,
  color = 0xf59e0b,
  radius = 0.055
): { group: THREE.Group; mat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const baseMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.6 }));
  const base = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(radius * 0.9, radius * 1.1, 0.05, 10)), baseMat);
  group.add(base);
  const mat = t.mat(
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.4,
      roughness: 0.16,
      metalness: 0.1,
    })
  );
  const dome = new THREE.Mesh(t.geo(new THREE.SphereGeometry(radius, 12, 10)), mat);
  dome.position.y = 0.04;
  group.add(dome);
  return { group, mat };
}

function createMuzzleFlash(t: Tracker, radius = 0.13, length = 0.42): THREE.Mesh {
  const mat = t.mat(
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const cone = new THREE.Mesh(t.geo(new THREE.ConeGeometry(radius, length, 10)), mat);
  cone.rotation.x = Math.PI / 2;
  cone.position.z = length * 0.5;
  return cone;
}

function createCaterpillarTrackSide(
  t: Tracker,
  sideX: number,
  length: number,
  height: number,
  wheelCount: number,
  wheelColor: number
): { group: THREE.Group; wheels: THREE.Group[] } {
  const group = new THREE.Group();
  group.position.x = sideX;
  const trackMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.92, metalness: 0.08 }));
  const skirtMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x4b5c34, roughness: 0.62, metalness: 0.25 }));

  const belt = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.32, height * 0.85, length)), trackMat);
  belt.position.y = height * 0.44;
  belt.castShadow = true;
  belt.receiveShadow = true;
  group.add(belt);

  // Rounded front & rear sprocket bumpers
  const endR = height * 0.42;
  const frontEnd = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(endR, endR, 0.32, 14)), trackMat);
  frontEnd.rotation.z = Math.PI / 2;
  frontEnd.position.set(0, endR + 0.02, length * 0.5);
  group.add(frontEnd);

  const rearEnd = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(endR, endR, 0.32, 14)), trackMat);
  rearEnd.rotation.z = Math.PI / 2;
  rearEnd.position.set(0, endR + 0.02, -length * 0.5);
  group.add(rearEnd);

  // Armored side skirt
  const skirt = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.36, height * 0.34, length * 0.94)), skirtMat);
  skirt.position.set(0, height * 0.78, 0);
  skirt.castShadow = true;
  group.add(skirt);

  // Spinning road wheels
  const wheels: THREE.Group[] = [];
  for (let i = 0; i < wheelCount; i += 1) {
    const frac = wheelCount === 1 ? 0.5 : i / (wheelCount - 1);
    const z = -length * 0.44 + frac * length * 0.88;
    const w = createTacticalWheel(t, height * 0.34, 0.35, wheelColor);
    w.position.set(0, height * 0.36, z);
    group.add(w);
    wheels.push(w);
  }

  return { group, wheels };
}

function createHeadlightPair(
  t: Tracker,
  xSpread: number,
  y: number,
  z: number,
  radius = 0.075
): THREE.MeshStandardMaterial {
  const mat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfef08a,
      emissiveIntensity: 1.2,
      roughness: 0.16,
    })
  );
  [-xSpread, xSpread].forEach((x) => {
    const lamp = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(radius, radius, 0.05, 12)), mat);
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(x, y, z);
    // caller attaches via returned mat isn't needed — wait: attach helper below
  });
  return mat;
}

function addHeadlights(
  t: Tracker,
  parent: THREE.Object3D,
  xSpread: number,
  y: number,
  z: number,
  radius = 0.075
): THREE.MeshStandardMaterial {
  const mat = t.mat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfef08a,
      emissiveIntensity: 1.2,
      roughness: 0.16,
    })
  );
  const bezelMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 }));
  [-xSpread, xSpread].forEach((x) => {
    const bezel = new THREE.Mesh(
      t.geo(new THREE.CylinderGeometry(radius * 1.18, radius * 1.18, 0.045, 12)),
      bezelMat
    );
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(x, y, z);
    parent.add(bezel);
    const lens = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(radius, radius, 0.052, 12)), mat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, y, z + 0.01);
    parent.add(lens);
  });
  return mat;
}

// Unused helper guard removed cleanly
void createHeadlightPair;

function createBaseRig(t: Tracker, id: Story3DVehicleCharacterId) {
  const root = new THREE.Group();
  root.name = `military_root_${id}`;

  const motionGroup = new THREE.Group();
  motionGroup.name = `military_motion_${id}`;
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  bodyPivot.name = `military_body_${id}`;
  motionGroup.add(bodyPivot);

  const seatAnchor = new THREE.Group();
  seatAnchor.name = `military_seat_${id}`;
  bodyPivot.add(seatAnchor);

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: t.tex(createOvalShadowTexture()),
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(2.6, 3.0)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  return { root, motionGroup, bodyPivot, seatAnchor, shadowMesh };
}

function buildTankRig(t: Tracker, maxAnisotropy: number): PixarCarRig {
  const { root, motionGroup, bodyPivot, seatAnchor, shadowMesh } = createBaseRig(t, "tank_battle_green");
  const camo = t.tex(createCamoTexture(["#4d5d2f", "#3a4a20", "#65743f", "#2f3b19"], maxAnisotropy));
  const armorMat = t.mat(new THREE.MeshStandardMaterial({ map: camo, roughness: 0.62, metalness: 0.25 }));
  const steelMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.82 }));
  const accentMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.3 }));

  const leftTrack = createCaterpillarTrackSide(t, -0.78, 2.25, 0.46, 5, 0x4d5d2f);
  const rightTrack = createCaterpillarTrackSide(t, 0.78, 2.25, 0.46, 5, 0x4d5d2f);
  bodyPivot.add(leftTrack.group, rightTrack.group);

  // Armored sloped hull
  const hull = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.36, 0.44, 2.22)), armorMat);
  hull.position.set(0, 0.42, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  bodyPivot.add(hull);

  const glacis = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.32, 0.28, 0.56)), armorMat);
  glacis.position.set(0, 0.36, 1.12);
  glacis.rotation.x = 0.42;
  glacis.castShadow = true;
  bodyPivot.add(glacis);

  // Rear engine deck & exhaust vents
  const engineDeck = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.18, 0.14, 0.68)), steelMat);
  engineDeck.position.set(0, 0.66, -0.74);
  bodyPivot.add(engineDeck);

  // Headlights
  const hlMat = addHeadlights(t, bodyPivot, 0.52, 0.54, 1.15, 0.068);

  // Rotating turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 0.66, 0.06);
  bodyPivot.add(turretPivot);

  const turretBase = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.62, 0.7, 0.36, 8)), armorMat);
  turretBase.position.y = 0.18;
  turretBase.rotation.y = Math.PI / 8;
  turretBase.castShadow = true;
  turretPivot.add(turretBase);

  const bustle = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.92, 0.32, 0.62)), armorMat);
  bustle.position.set(0, 0.18, -0.44);
  bustle.castShadow = true;
  turretPivot.add(bustle);

  const stripe = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.96, 0.06, 0.16)), accentMat);
  stripe.position.set(0, 0.3, -0.62);
  turretPivot.add(stripe);

  // Elevating cannon barrel + recoil muzzle flash
  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 0.2, 0.52);
  turretPivot.add(barrelPivot);

  const mantlet = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.36, 0.22, 0.28)), steelMat);
  barrelPivot.add(mantlet);

  const barrel = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.055, 0.072, 1.55, 14)), steelMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = 0.78;
  barrel.castShadow = true;
  barrelPivot.add(barrel);

  const muzzleBrake = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.14, 0.14, 0.22)), steelMat);
  muzzleBrake.position.z = 1.54;
  barrelPivot.add(muzzleBrake);

  const flash = createMuzzleFlash(t, 0.2, 0.58);
  flash.position.z = 1.72;
  barrelPivot.add(flash);

  // Hinged commander cupola hatches
  const leftHatchPivot = new THREE.Group();
  leftHatchPivot.position.set(-0.28, 0.37, 0.02);
  const leftHatch = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.18, 0.19, 0.06, 12)), steelMat);
  leftHatch.position.x = 0.14;
  leftHatchPivot.add(leftHatch);
  turretPivot.add(leftHatchPivot);

  const rightHatchPivot = new THREE.Group();
  rightHatchPivot.position.set(0.28, 0.37, 0.02);
  const rightHatch = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.18, 0.19, 0.06, 12)), steelMat);
  rightHatch.position.x = -0.14;
  rightHatchPivot.add(rightHatch);
  turretPivot.add(rightHatchPivot);

  const beacon = createBeacon(t, 0xf59e0b, 0.05);
  beacon.group.position.set(-0.34, 0.36, -0.58);
  turretPivot.add(beacon.group);

  // Whip antenna
  const antenna = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.012, 0.018, 0.92, 6)), steelMat);
  antenna.position.set(0.36, 0.78, -0.62);
  turretPivot.add(antenna);

  const allWheels = [...leftTrack.wheels, ...rightTrack.wheels];
  const flashMat = flash.material as THREE.MeshBasicMaterial;

  return {
    characterId: "tank_battle_green",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot: null,
    shadowMesh,
    applyPose: (pose: VehiclePose) => {
      motionGroup.position.z = pose.forwardOffset;
      bodyPivot.position.y = pose.bodyYOffset;
      bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
      bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
      allWheels.forEach((w) => {
        w.rotation.x = pose.wheelSpinX;
      });
      turretPivot.rotation.y = pose.stopArmYawY;
      barrelPivot.rotation.x = Math.max(-0.55, Math.min(0.18, pose.ladderPitchX));
      hlMat.emissiveIntensity = 0.7 + pose.headlightGlow * 0.9;
      beacon.mat.emissiveIntensity = pose.sirenPhase > 0 ? 2.4 : 0.3;
      flashMat.opacity = pose.exhaustPulse > 0.65 ? (pose.exhaustPulse - 0.65) * 2.6 : 0;
      antenna.rotation.z = pose.accessorySway * 0.35;
    },
    setDoorAngles: (l: number, r: number) => {
      leftHatchPivot.rotation.z = Math.max(0, Math.min(1, l)) * 1.45;
      rightHatchPivot.rotation.z = -Math.max(0, Math.min(1, r)) * 1.45;
    },
    dispose: t.dispose,
  };
}

function buildApcRig(t: Tracker, maxAnisotropy: number): PixarCarRig {
  const { root, motionGroup, bodyPivot, seatAnchor, shadowMesh } = createBaseRig(t, "apc_armored_olive");
  const camo = t.tex(createCamoTexture(["#6b7444", "#555f33", "#848d57", "#3f4623"], maxAnisotropy));
  const armorMat = t.mat(new THREE.MeshStandardMaterial({ map: camo, roughness: 0.6, metalness: 0.28 }));
  const steelMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.32, metalness: 0.8 }));
  const visorMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.14, metalness: 0.2, clearcoat: 1.0, emissive: 0x0369a1, emissiveIntensity: 0.35 })
  );

  // 8 chunky armored wheels
  const wheelXs = [-0.74, 0.74];
  const wheelZs = [0.92, 0.3, -0.32, -0.92];
  const wheels: THREE.Group[] = [];
  wheelZs.forEach((z) => {
    wheelXs.forEach((x) => {
      const w = createTacticalWheel(t, 0.26, 0.2, 0x555f33);
      w.position.set(x, 0.26, z);
      bodyPivot.add(w);
      wheels.push(w);
    });
  });

  // Lower sloped armored hull + upper cabin
  const hull = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.36, 0.62, 2.48)), armorMat);
  hull.position.set(0, 0.62, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  bodyPivot.add(hull);

  const nose = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.3, 0.44, 0.56)), armorMat);
  nose.position.set(0, 0.5, 1.32);
  nose.rotation.x = 0.52;
  nose.castShadow = true;
  bodyPivot.add(nose);

  // Armored vision slits
  const visor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.96, 0.13, 0.08)), visorMat);
  visor.position.set(0, 0.84, 1.24);
  bodyPivot.add(visor);

  const hlMat = addHeadlights(t, bodyPivot, 0.48, 0.52, 1.48, 0.068);

  // Roof RWS remote turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 0.96, 0.15);
  bodyPivot.add(turretPivot);

  const rwsBase = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.28, 0.34, 0.2, 10)), steelMat);
  rwsBase.position.y = 0.1;
  turretPivot.add(rwsBase);

  const gunPivot = new THREE.Group();
  gunPivot.position.set(0, 0.22, 0.18);
  turretPivot.add(gunPivot);

  const gunBody = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.18, 0.16, 0.36)), steelMat);
  gunPivot.add(gunBody);
  const gunBarrel = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.032, 0.04, 0.72, 10)), steelMat);
  gunBarrel.rotation.x = Math.PI / 2;
  gunBarrel.position.z = 0.45;
  gunPivot.add(gunBarrel);

  const flash = createMuzzleFlash(t, 0.1, 0.32);
  flash.position.z = 0.88;
  gunPivot.add(flash);
  const flashMat = flash.material as THREE.MeshBasicMaterial;

  // Rear troop ramp door (opens downward on setDoorAngles)
  const rearRampPivot = new THREE.Group();
  rearRampPivot.position.set(0, 0.32, -1.24);
  const rearRamp = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.96, 0.56, 0.08)), armorMat);
  rearRamp.position.set(0, 0.28, 0);
  rearRampPivot.add(rearRamp);
  bodyPivot.add(rearRampPivot);

  const roofHatchPivot = new THREE.Group();
  roofHatchPivot.position.set(-0.34, 0.94, 0.62);
  const roofHatch = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.36, 0.06, 0.34)), steelMat);
  roofHatch.position.x = 0.18;
  roofHatchPivot.add(roofHatch);
  bodyPivot.add(roofHatchPivot);

  const beacon = createBeacon(t, 0xf59e0b, 0.055);
  beacon.group.position.set(0.42, 0.95, -0.82);
  bodyPivot.add(beacon.group);

  return {
    characterId: "apc_armored_olive",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot: null,
    shadowMesh,
    applyPose: (pose: VehiclePose) => {
      motionGroup.position.z = pose.forwardOffset;
      bodyPivot.position.y = pose.bodyYOffset;
      bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
      bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
      wheels.forEach((w, idx) => {
        w.rotation.x = pose.wheelSpinX;
        if (idx < 2) w.rotation.y = pose.steerY * 0.7;
      });
      turretPivot.rotation.y = pose.stopArmYawY;
      gunPivot.rotation.x = Math.max(-0.45, Math.min(0.2, pose.ladderPitchX));
      hlMat.emissiveIntensity = 0.7 + pose.headlightGlow * 0.9;
      beacon.mat.emissiveIntensity = pose.sirenPhase > 0 ? 2.4 : 0.3;
      flashMat.opacity = pose.exhaustPulse > 0.65 ? (pose.exhaustPulse - 0.65) * 2.5 : 0;
    },
    setDoorAngles: (l: number, r: number) => {
      roofHatchPivot.rotation.z = Math.max(0, Math.min(1, l)) * 1.4;
      rearRampPivot.rotation.x = -Math.max(0, Math.min(1, r)) * 1.38;
    },
    dispose: t.dispose,
  };
}

function buildJeepRig(t: Tracker): PixarCarRig {
  const { root, motionGroup, bodyPivot, seatAnchor, shadowMesh } = createBaseRig(t, "jeep_military_4x4");
  const oliveMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x4d6b2b, roughness: 0.58, metalness: 0.22 }));
  const darkMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.65 }));
  const seatMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.78 }));
  const glassMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.38, depthWrite: false, roughness: 0.08, clearcoat: 1.0 })
  );

  // 4 rugged wheels + spare
  const wheelCoords: [number, number][] = [
    [-0.64, 0.74],
    [0.64, 0.74],
    [-0.64, -0.72],
    [0.64, -0.72],
  ];
  const wheels: THREE.Group[] = [];
  wheelCoords.forEach(([x, z]) => {
    const w = createTacticalWheel(t, 0.27, 0.2, 0x3b4f22);
    w.position.set(x, 0.27, z);
    bodyPivot.add(w);
    wheels.push(w);
  });

  const spare = createTacticalWheel(t, 0.24, 0.16, 0x3b4f22);
  spare.rotation.y = Math.PI / 2;
  spare.position.set(0, 0.64, -1.16);
  bodyPivot.add(spare);

  // Lower tub & hood
  const chassis = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.16, 0.38, 2.08)), oliveMat);
  chassis.position.set(0, 0.42, 0);
  chassis.castShadow = true;
  bodyPivot.add(chassis);

  const hood = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.06, 0.22, 0.78)), oliveMat);
  hood.position.set(0, 0.64, 0.68);
  hood.castShadow = true;
  bodyPivot.add(hood);

  // Brush guard bumper
  const bumper = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.24, 0.16, 0.12)), darkMat);
  bumper.position.set(0, 0.34, 1.1);
  bodyPivot.add(bumper);

  // Windshield frame
  const ws = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.08, 0.46, 0.05)), glassMat);
  ws.position.set(0, 0.94, 0.32);
  ws.rotation.x = -0.18;
  bodyPivot.add(ws);

  const wsFrame = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.14, 0.06, 0.07)), oliveMat);
  wsFrame.position.set(0, 1.16, 0.28);
  bodyPivot.add(wsFrame);

  // Seats inside open cab
  [-0.24, 0.24].forEach((x) => {
    const cushion = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.36, 0.1, 0.38)), seatMat);
    cushion.position.set(x, 0.56, -0.12);
    bodyPivot.add(cushion);
    const back = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.36, 0.36, 0.08)), seatMat);
    back.position.set(x, 0.76, -0.3);
    bodyPivot.add(back);
  });

  // Steering wheel
  const steeringWheelPivot = new THREE.Group();
  steeringWheelPivot.position.set(-0.24, 0.74, 0.26);
  const swRing = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.11, 0.02, 8, 16)), darkMat);
  swRing.rotation.x = 0.75;
  steeringWheelPivot.add(swRing);
  bodyPivot.add(steeringWheelPivot);

  // Rollbar cage + swiveling pintle turret
  [-0.48, 0.48].forEach((x) => {
    const post = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.032, 0.032, 0.68, 8)), darkMat);
    post.position.set(x, 0.92, -0.45);
    bodyPivot.add(post);
  });
  const topBar = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.032, 0.032, 1.0, 8)), darkMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(0, 1.24, -0.45);
  bodyPivot.add(topBar);

  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 1.28, -0.45);
  bodyPivot.add(turretPivot);
  const gun = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.12, 0.1, 0.38)), darkMat);
  gun.position.set(0, 0.08, 0.08);
  turretPivot.add(gun);
  const barrel = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.022, 0.026, 0.54, 8)), darkMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.08, 0.46);
  turretPivot.add(barrel);
  const flash = createMuzzleFlash(t, 0.08, 0.24);
  flash.position.set(0, 0.08, 0.78);
  turretPivot.add(flash);
  const flashMat = flash.material as THREE.MeshBasicMaterial;

  const hlMat = addHeadlights(t, bodyPivot, 0.38, 0.56, 1.08, 0.072);

  return {
    characterId: "jeep_military_4x4",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot,
    shadowMesh,
    applyPose: (pose: VehiclePose) => {
      motionGroup.position.z = pose.forwardOffset;
      bodyPivot.position.y = pose.bodyYOffset;
      bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
      bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
      wheels.forEach((w, idx) => {
        w.rotation.x = pose.wheelSpinX;
        if (idx < 2) w.rotation.y = pose.steerY;
      });
      steeringWheelPivot.rotation.z = -pose.steerY * 1.4;
      turretPivot.rotation.y = pose.stopArmYawY;
      hlMat.emissiveIntensity = 0.7 + pose.headlightGlow * 0.9;
      flashMat.opacity = pose.exhaustPulse > 0.65 ? (pose.exhaustPulse - 0.65) * 2.4 : 0;
    },
    setDoorAngles: () => {
      // Open-top tactical jeep has no doors
    },
    dispose: t.dispose,
  };
}

function buildHowitzerRig(t: Tracker, maxAnisotropy: number): PixarCarRig {
  const { root, motionGroup, bodyPivot, seatAnchor, shadowMesh } = createBaseRig(t, "artillery_howitzer");
  const camo = t.tex(createCamoTexture(["#9b8757", "#7c6d42", "#b5a06b", "#5c5331"], maxAnisotropy));
  const armorMat = t.mat(new THREE.MeshStandardMaterial({ map: camo, roughness: 0.66, metalness: 0.22 }));
  const steelMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.85 }));

  const leftTrack = createCaterpillarTrackSide(t, -0.8, 2.45, 0.48, 6, 0x7c6d42);
  const rightTrack = createCaterpillarTrackSide(t, 0.8, 2.45, 0.48, 6, 0x7c6d42);
  bodyPivot.add(leftTrack.group, rightTrack.group);

  const hull = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.4, 0.46, 2.4)), armorMat);
  hull.position.set(0, 0.44, 0);
  hull.castShadow = true;
  bodyPivot.add(hull);

  // Rear recoil stabilizer spades
  [-0.48, 0.48].forEach((x) => {
    const spade = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.28, 0.36, 0.14)), steelMat);
    spade.position.set(x, 0.22, -1.28);
    spade.rotation.x = -0.3;
    bodyPivot.add(spade);
  });

  const hlMat = addHeadlights(t, bodyPivot, 0.5, 0.52, 1.24, 0.068);

  // Tall rear armored casemate turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 0.68, -0.22);
  bodyPivot.add(turretPivot);

  const casemate = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.36, 0.66, 1.48)), armorMat);
  casemate.position.y = 0.34;
  casemate.castShadow = true;
  turretPivot.add(casemate);

  // Long heavy elevating howitzer barrel
  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 0.42, 0.68);
  turretPivot.add(barrelPivot);

  const cradle = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.32, 0.28, 0.48)), steelMat);
  barrelPivot.add(cradle);

  const barrel = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.068, 0.095, 2.1, 14)), steelMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = 1.05;
  barrel.castShadow = true;
  barrelPivot.add(barrel);

  const muzzle = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.18, 0.18, 0.26)), steelMat);
  muzzle.position.z = 2.08;
  barrelPivot.add(muzzle);

  const flash = createMuzzleFlash(t, 0.24, 0.72);
  flash.position.z = 2.28;
  barrelPivot.add(flash);
  const flashMat = flash.material as THREE.MeshBasicMaterial;

  // Rear access hatch
  const rearHatchPivot = new THREE.Group();
  rearHatchPivot.position.set(0, 0.06, -0.74);
  const rearHatch = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.64, 0.52, 0.06)), steelMat);
  rearHatch.position.y = 0.26;
  rearHatchPivot.add(rearHatch);
  turretPivot.add(rearHatchPivot);

  const beacon = createBeacon(t, 0xeab308, 0.058);
  beacon.group.position.set(0.46, 0.7, -0.45);
  turretPivot.add(beacon.group);

  const allWheels = [...leftTrack.wheels, ...rightTrack.wheels];

  return {
    characterId: "artillery_howitzer",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot: null,
    shadowMesh,
    applyPose: (pose: VehiclePose) => {
      motionGroup.position.z = pose.forwardOffset;
      bodyPivot.position.y = pose.bodyYOffset;
      bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
      bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
      allWheels.forEach((w) => {
        w.rotation.x = pose.wheelSpinX;
      });
      turretPivot.rotation.y = pose.stopArmYawY;
      barrelPivot.rotation.x = Math.max(-0.92, Math.min(0.05, pose.ladderPitchX));
      hlMat.emissiveIntensity = 0.7 + pose.headlightGlow * 0.85;
      beacon.mat.emissiveIntensity = pose.sirenPhase > 0 ? 2.5 : 0.3;
      flashMat.opacity = pose.exhaustPulse > 0.6 ? (pose.exhaustPulse - 0.6) * 2.4 : 0;
    },
    setDoorAngles: (l: number) => {
      rearHatchPivot.rotation.x = -Math.max(0, Math.min(1, l)) * 1.4;
    },
    dispose: t.dispose,
  };
}

function buildMissileTruckRig(t: Tracker): PixarCarRig {
  const { root, motionGroup, bodyPivot, seatAnchor, shadowMesh } = createBaseRig(t, "missile_launcher_truck");
  const greenMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.6, metalness: 0.24 }));
  const steelMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.34, metalness: 0.78 }));
  const whiteMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.2 }));
  const orangeMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.32, metalness: 0.25 }));

  const wheels: THREE.Group[] = [];
  [0.98, -0.22, -0.96].forEach((z) => {
    [-0.76, 0.76].forEach((x) => {
      const w = createTacticalWheel(t, 0.3, 0.22, 0x365314);
      w.position.set(x, 0.3, z);
      bodyPivot.add(w);
      wheels.push(w);
    });
  });

  // Heavy flatbed frame
  const deck = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.42, 0.22, 2.75)), steelMat);
  deck.position.set(0, 0.44, -0.05);
  deck.castShadow = true;
  bodyPivot.add(deck);

  // Armored forward cab
  const cab = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.36, 0.72, 0.96)), greenMat);
  cab.position.set(0, 0.9, 0.86);
  cab.castShadow = true;
  bodyPivot.add(cab);

  const glass = new THREE.Mesh(
    t.geo(new THREE.BoxGeometry(1.18, 0.28, 0.06)),
    t.mat(new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, roughness: 0.14, clearcoat: 1.0, transparent: true, opacity: 0.65, depthWrite: false }))
  );
  glass.position.set(0, 1.0, 1.33);
  bodyPivot.add(glass);

  const hlMat = addHeadlights(t, bodyPivot, 0.48, 0.62, 1.36, 0.072);

  // Elevating Quad-Tube Missile Pod
  const podTurret = new THREE.Group();
  podTurret.position.set(0, 0.56, -0.64);
  bodyPivot.add(podTurret);

  const podPivot = new THREE.Group();
  podPivot.position.set(0, 0.24, -0.3);
  podTurret.add(podPivot);

  const podBox = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.12, 0.68, 1.36)), greenMat);
  podBox.position.set(0, 0.3, 0.58);
  podBox.castShadow = true;
  podPivot.add(podBox);

  // 4 visible rocket nose cones peeking from front tubes
  const missileCoords: [number, number][] = [
    [-0.26, 0.44],
    [0.26, 0.44],
    [-0.26, 0.16],
    [0.26, 0.16],
  ];
  const vents: THREE.MeshBasicMaterial[] = [];
  missileCoords.forEach(([x, y]) => {
    const tube = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.11, 0.11, 1.4, 12)), steelMat);
    tube.rotation.x = Math.PI / 2;
    tube.position.set(x, y, 0.58);
    podPivot.add(tube);

    const body = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.085, 0.085, 0.28, 10)), whiteMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(x, y, 1.2);
    podPivot.add(body);

    const tip = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.085, 0.22, 10)), orangeMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(x, y, 1.44);
    podPivot.add(tip);

    // Exhaust glow cone at rear of tube
    const ventMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.25, depthWrite: false }));
    const vent = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.11, 0.42, 8)), ventMat);
    vent.rotation.x = -Math.PI / 2;
    vent.position.set(x, y, -0.32);
    podPivot.add(vent);
    vents.push(ventMat);
  });

  // Side cab doors for boarding
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-0.69, 0.88, 1.26);
  const leftDoor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.06, 0.58, 0.54)), greenMat);
  leftDoor.position.z = -0.27;
  leftDoorPivot.add(leftDoor);
  bodyPivot.add(leftDoorPivot);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(0.69, 0.88, 1.26);
  const rightDoor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.06, 0.58, 0.54)), greenMat);
  rightDoor.position.z = -0.27;
  rightDoorPivot.add(rightDoor);
  bodyPivot.add(rightDoorPivot);

  const beacon = createBeacon(t, 0xef4444, 0.058);
  beacon.group.position.set(0, 1.28, 0.92);
  bodyPivot.add(beacon.group);

  return {
    characterId: "missile_launcher_truck",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot: null,
    shadowMesh,
    applyPose: (pose: VehiclePose) => {
      motionGroup.position.z = pose.forwardOffset;
      bodyPivot.position.y = pose.bodyYOffset;
      bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
      bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
      wheels.forEach((w, idx) => {
        w.rotation.x = pose.wheelSpinX;
        if (idx < 2) w.rotation.y = pose.steerY * 0.7;
      });
      podTurret.rotation.y = Math.max(-0.5, Math.min(0.5, pose.stopArmYawY * 0.6));
      podPivot.rotation.x = Math.max(-0.88, Math.min(-0.18, pose.ladderPitchX));
      hlMat.emissiveIntensity = 0.7 + pose.headlightGlow * 0.9;
      beacon.mat.emissiveIntensity = pose.sirenPhase > 0 ? 2.6 : 0.3;
      vents.forEach((v) => {
        v.opacity = pose.exhaustPulse * 0.85;
      });
    },
    setDoorAngles: (l: number, r: number) => {
      leftDoorPivot.rotation.y = Math.max(0, Math.min(1, l)) * 1.15;
      rightDoorPivot.rotation.y = -Math.max(0, Math.min(1, r)) * 1.15;
    },
    dispose: t.dispose,
  };
}

function buildRadarTruckRig(t: Tracker): PixarCarRig {
  const { root, motionGroup, bodyPivot, seatAnchor, shadowMesh } = createBaseRig(t, "radar_defense_truck");
  const bodyMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.56, metalness: 0.32 }));
  const greenTrim = t.mat(new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.48, metalness: 0.35 }));
  const darkMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.78 }));
  const scanMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.8, roughness: 0.15 })
  );

  const wheels: THREE.Group[] = [];
  [0.95, -0.22, -0.95].forEach((z) => {
    [-0.75, 0.75].forEach((x) => {
      const w = createTacticalWheel(t, 0.28, 0.21, 0x334155);
      w.position.set(x, 0.28, z);
      bodyPivot.add(w);
      wheels.push(w);
    });
  });

  const chassis = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.38, 0.22, 2.65)), darkMat);
  chassis.position.set(0, 0.42, 0);
  bodyPivot.add(chassis);

  const cab = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.32, 0.72, 0.92)), bodyMat);
  cab.position.set(0, 0.88, 0.86);
  cab.castShadow = true;
  bodyPivot.add(cab);

  const shelter = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.34, 0.86, 1.5)), bodyMat);
  shelter.position.set(0, 0.94, -0.52);
  shelter.castShadow = true;
  bodyPivot.add(shelter);

  const stripe = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.37, 0.1, 1.52)), greenTrim);
  stripe.position.set(0, 0.92, -0.52);
  bodyPivot.add(stripe);

  const hlMat = addHeadlights(t, bodyPivot, 0.46, 0.62, 1.34, 0.068);

  // Rotating Radar Dish Assembly
  const radarPivot = new THREE.Group();
  radarPivot.position.set(0, 1.4, -0.52);
  bodyPivot.add(radarPivot);

  const mast = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.14, 0.2, 0.48, 10)), darkMat);
  mast.position.y = 0.22;
  radarPivot.add(mast);

  const dish = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.22, 0.56, 0.12)), darkMat);
  dish.position.set(0, 0.64, 0);
  dish.rotation.x = -0.25;
  dish.castShadow = true;
  radarPivot.add(dish);

  const scanBar = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.12, 0.1, 0.05)), scanMat);
  scanBar.position.set(0, 0.64, 0.08);
  scanBar.rotation.x = -0.25;
  radarPivot.add(scanBar);

  // Top beacon on dish
  const beacon = createBeacon(t, 0x10b981, 0.052);
  beacon.group.position.set(0, 0.96, 0);
  radarPivot.add(beacon.group);

  // Cab doors
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-0.67, 0.88, 1.24);
  const leftDoor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.06, 0.56, 0.52)), bodyMat);
  leftDoor.position.z = -0.26;
  leftDoorPivot.add(leftDoor);
  bodyPivot.add(leftDoorPivot);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(0.67, 0.88, 1.24);
  const rightDoor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.06, 0.56, 0.52)), bodyMat);
  rightDoor.position.z = -0.26;
  rightDoorPivot.add(rightDoor);
  bodyPivot.add(rightDoorPivot);

  return {
    characterId: "radar_defense_truck",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot: null,
    shadowMesh,
    applyPose: (pose: VehiclePose) => {
      motionGroup.position.z = pose.forwardOffset;
      bodyPivot.position.y = pose.bodyYOffset;
      bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
      bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
      wheels.forEach((w, idx) => {
        w.rotation.x = pose.wheelSpinX;
        if (idx < 2) w.rotation.y = pose.steerY * 0.7;
      });
      radarPivot.rotation.y = pose.stopArmYawY;
      scanMat.emissiveIntensity = 1.0 + pose.headlightGlow * 0.85;
      beacon.mat.emissiveIntensity = pose.sirenPhase > 0 ? 2.6 : 0.4;
      hlMat.emissiveIntensity = 0.7 + pose.headlightGlow * 0.7;
    },
    setDoorAngles: (l: number, r: number) => {
      leftDoorPivot.rotation.y = Math.max(0, Math.min(1, l)) * 1.15;
      rightDoorPivot.rotation.y = -Math.max(0, Math.min(1, r)) * 1.15;
    },
    dispose: t.dispose,
  };
}

function buildGunboatRig(t: Tracker): PixarCarRig {
  const { root, motionGroup, bodyPivot, seatAnchor, shadowMesh } = createBaseRig(t, "patrol_gunboat_navy");
  const hullMat = t.mat(new THREE.MeshPhysicalMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.48, clearcoat: 0.35 }));
  const deckMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.65, metalness: 0.25 }));
  const whiteMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.2 }));
  const glassMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.12, metalness: 0.3, clearcoat: 1.0, emissive: 0x0284c7, emissiveIntensity: 0.3 })
  );

  // Shimmering water ripple ring at waterline
  const rippleMat = t.mat(
    new THREE.MeshBasicMaterial({ map: t.tex(createWaterRippleTexture()), transparent: true, depthWrite: false, opacity: 0.75 })
  );
  const ripple = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(2.6, 3.8)), rippleMat);
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = 0.03;
  motionGroup.add(ripple);

  // Sleek steel hull
  const hull = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.18, 0.42, 2.65)), hullMat);
  hull.position.set(0, 0.22, -0.05);
  hull.castShadow = true;
  bodyPivot.add(hull);

  // Pointed bow prow
  const bow = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.68, 0.92, 4)), hullMat);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 0.24, 1.56);
  bow.scale.set(1.22, 1.0, 0.48);
  bodyPivot.add(bow);

  const deck = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.06, 0.06, 2.35)), deckMat);
  deck.position.set(0, 0.44, -0.05);
  bodyPivot.add(deck);

  // Armored command bridge
  const bridge = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.86, 0.56, 1.08)), whiteMat);
  bridge.position.set(0, 0.74, -0.25);
  bridge.castShadow = true;
  bodyPivot.add(bridge);

  const bridgeWin = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.76, 0.18, 0.06)), glassMat);
  bridgeWin.position.set(0, 0.84, 0.28);
  bodyPivot.add(bridgeWin);

  // Spinning bridge radar mast
  const mast = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.035, 0.05, 0.52, 8)), deckMat);
  mast.position.set(0, 1.24, -0.35);
  bodyPivot.add(mast);

  const radarBarPivot = new THREE.Group();
  radarBarPivot.position.set(0, 1.5, -0.35);
  const radarBar = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.62, 0.07, 0.08)), whiteMat);
  radarBarPivot.add(radarBar);
  bodyPivot.add(radarBarPivot);

  // Bow deck rotating cannon turret
  const turretPivot = new THREE.Group();
  turretPivot.position.set(0, 0.48, 0.88);
  bodyPivot.add(turretPivot);

  const turretCap = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 10)), hullMat);
  turretCap.position.y = 0.11;
  turretPivot.add(turretCap);

  const barrelPivot = new THREE.Group();
  barrelPivot.position.set(0, 0.14, 0.22);
  turretPivot.add(barrelPivot);
  const barrel = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.032, 0.042, 0.68, 10)), deckMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = 0.34;
  barrelPivot.add(barrel);

  const flash = createMuzzleFlash(t, 0.12, 0.36);
  flash.position.z = 0.72;
  barrelPivot.add(flash);
  const flashMat = flash.material as THREE.MeshBasicMaterial;

  // Rear prop spinner
  const prop = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.28, 0.04, 0.04)), whiteMat);
  prop.position.set(0, 0.08, -1.42);
  bodyPivot.add(prop);

  const beacon = createBeacon(t, 0x38bdf8, 0.05);
  beacon.group.position.set(0, 1.58, -0.35);
  bodyPivot.add(beacon.group);

  return {
    characterId: "patrol_gunboat_navy",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot: null,
    shadowMesh,
    applyPose: (pose: VehiclePose) => {
      motionGroup.position.z = pose.forwardOffset;
      bodyPivot.position.y = pose.bodyYOffset;
      bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
      bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
      radarBarPivot.rotation.y = pose.wheelSpinX * 0.55;
      prop.rotation.z = pose.wheelSpinX * 2.0;
      turretPivot.rotation.y = pose.stopArmYawY;
      barrelPivot.rotation.x = Math.max(-0.45, Math.min(0.1, pose.ladderPitchX));
      beacon.mat.emissiveIntensity = pose.sirenPhase > 0 ? 2.5 : 0.4;
      flashMat.opacity = pose.exhaustPulse > 0.65 ? (pose.exhaustPulse - 0.65) * 2.5 : 0;
      const rs = 1.0 + Math.sin(pose.wheelSpinX * 0.25) * 0.06;
      ripple.scale.set(rs, rs, 1);
    },
    setDoorAngles: () => {
      // Open deck patrol boat
    },
    dispose: t.dispose,
  };
}

function buildMechWalkerRig(t: Tracker): PixarCarRig {
  const { root, motionGroup, bodyPivot, seatAnchor, shadowMesh } = createBaseRig(t, "mech_walker_armor");
  const armorMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0x334155, roughness: 0.36, metalness: 0.68, clearcoat: 0.45 })
  );
  const goldMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.72 })
  );
  const steelMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.8 }));
  const visorMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.0,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      roughness: 0.08,
      clearcoat: 1.0,
    })
  );
  const flameMat = t.mat(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, depthWrite: false }));

  // Articulated legs (left & right)
  const makeLeg = (x: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, 0.76, 0);
    const thigh = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.28, 0.42, 0.32)), armorMat);
    thigh.position.y = -0.2;
    thigh.castShadow = true;
    legPivot.add(thigh);
    const shin = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.24, 0.42, 0.28)), steelMat);
    shin.position.set(0, -0.52, -0.04);
    shin.castShadow = true;
    legPivot.add(shin);
    const foot = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.36, 0.14, 0.56)), goldMat);
    foot.position.set(0, -0.7, 0.08);
    foot.castShadow = true;
    legPivot.add(foot);
    return legPivot;
  };
  const leftLeg = makeLeg(-0.42);
  const rightLeg = makeLeg(0.42);
  bodyPivot.add(leftLeg, rightLeg);

  // Pelvis block
  const pelvis = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.92, 0.24, 0.58)), steelMat);
  pelvis.position.set(0, 0.84, 0);
  bodyPivot.add(pelvis);

  // Rotating Upper Torso
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.96, 0);
  bodyPivot.add(torsoPivot);

  const chest = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.16, 0.74, 0.94)), armorMat);
  chest.position.set(0, 0.4, 0);
  chest.castShadow = true;
  torsoPivot.add(chest);

  const goldTrim = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.2, 0.12, 0.98)), goldMat);
  goldTrim.position.set(0, 0.68, 0);
  torsoPivot.add(goldTrim);

  // Opening cockpit bubble visor canopy
  const canopyPivot = new THREE.Group();
  canopyPivot.position.set(0, 0.74, 0.42);
  const canopy = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.36, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6)), visorMat);
  canopy.rotation.x = Math.PI * 0.48;
  canopy.position.set(0, -0.24, 0.04);
  canopyPivot.add(canopy);
  torsoPivot.add(canopyPivot);

  // Twin shoulder missile pods
  [-0.58, 0.58].forEach((x) => {
    const pod = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.32, 0.34, 0.44)), goldMat);
    pod.position.set(x, 0.9, -0.1);
    pod.castShadow = true;
    torsoPivot.add(pod);
  });

  // Twin arm rotary autocannons
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.74, 0.46, 0.08);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.74, 0.46, 0.08);
  const gunSpinners: THREE.Mesh[] = [];
  const flashes: THREE.MeshBasicMaterial[] = [];
  [leftArm, rightArm].forEach((arm) => {
    const housing = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.24, 0.24, 0.54)), steelMat);
    housing.position.z = 0.2;
    arm.add(housing);
    const barrel = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.06, 0.06, 0.66, 6)), goldMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.z = 0.66;
    arm.add(barrel);
    gunSpinners.push(barrel);
    const fl = createMuzzleFlash(t, 0.1, 0.32);
    fl.position.z = 1.04;
    arm.add(fl);
    flashes.push(fl.material as THREE.MeshBasicMaterial);
    torsoPivot.add(arm);
  });

  // Rear jump-jet thruster pack
  const jetPack = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.72, 0.48, 0.28)), steelMat);
  jetPack.position.set(0, 0.42, -0.58);
  torsoPivot.add(jetPack);
  const flames: THREE.Mesh[] = [];
  [-0.22, 0.22].forEach((x) => {
    const fl = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.11, 0.52, 8)), flameMat);
    fl.rotation.x = Math.PI;
    fl.position.set(x, -0.02, -0.6);
    torsoPivot.add(fl);
    flames.push(fl);
  });

  return {
    characterId: "mech_walker_armor",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot: null,
    shadowMesh,
    applyPose: (pose: VehiclePose) => {
      motionGroup.position.z = pose.forwardOffset;
      bodyPivot.position.y = pose.bodyYOffset;
      bodyPivot.rotation.set(pose.bodyPitchX * 0.5, pose.bodyYawY, pose.bodyRollZ);
      bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
      leftLeg.rotation.x = pose.accessorySway;
      rightLeg.rotation.x = -pose.accessorySway;
      torsoPivot.rotation.y = pose.stopArmYawY;
      leftArm.rotation.x = pose.ladderPitchX;
      rightArm.rotation.x = pose.ladderPitchX;
      gunSpinners.forEach((g) => {
        g.rotation.y = pose.wheelSpinX;
      });
      visorMat.emissiveIntensity = 0.7 + pose.headlightGlow * 0.75;
      flashes.forEach((f) => {
        f.opacity = pose.exhaustPulse > 0.68 ? (pose.exhaustPulse - 0.68) * 2.5 : 0;
      });
      const fScale = 0.4 + pose.exhaustPulse * 1.1;
      flames.forEach((fl) => {
        fl.scale.set(1, fScale, 1);
      });
      flameMat.opacity = 0.2 + pose.exhaustPulse * 0.7;
    },
    setDoorAngles: (l: number, r: number) => {
      const open = Math.max(l, r);
      canopyPivot.rotation.x = -Math.max(0, Math.min(1, open)) * 1.35;
    },
    dispose: t.dispose,
  };
}

export function buildPixarMilitaryRigById(
  id: Story3DVehicleCharacterId,
  maxAnisotropy = 4
): PixarCarRig {
  if (!isMilitaryVehicleId(id)) {
    throw new Error(`Expected military vehicle ID, received: ${id}`);
  }
  const t = createTracker();
  switch (id) {
    case "tank_battle_green":
      return buildTankRig(t, maxAnisotropy);
    case "apc_armored_olive":
      return buildApcRig(t, maxAnisotropy);
    case "jeep_military_4x4":
      return buildJeepRig(t);
    case "artillery_howitzer":
      return buildHowitzerRig(t, maxAnisotropy);
    case "missile_launcher_truck":
      return buildMissileTruckRig(t);
    case "radar_defense_truck":
      return buildRadarTruckRig(t);
    case "patrol_gunboat_navy":
      return buildGunboatRig(t);
    case "mech_walker_armor":
      return buildMechWalkerRig(t);
  }
  throw new Error(`Unhandled military vehicle ID: ${id}`);
}
