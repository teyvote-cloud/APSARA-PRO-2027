import * as THREE from "three";
import {
  isAircraftVehicleId,
  isMilitaryVehicleId,
  type Story3DVehicleCharacterId,
  type VehiclePose,
} from "../utils/story3dVehicles";
import { CAR_CABIN_DIMENSIONS, CAR_MAX_DOOR_OPEN_RAD } from "../utils/story3dCarBoarding";
import { buildPixarRideRigById, isRideVehicleId, type RideVehicleId } from "./buildPixarRideRigs";
import { buildPixarAircraftRigById } from "./buildPixarAircraftRigs";
import { buildPixarMilitaryRigById } from "./buildPixarMilitaryRigs";

export interface PixarCarRig {
  characterId: Story3DVehicleCharacterId;
  root: THREE.Group;
  motionGroup: THREE.Group;
  bodyPivot: THREE.Group;
  seatAnchor: THREE.Group;
  steeringWheelPivot: THREE.Group | null;
  shadowMesh: THREE.Mesh;
  applyPose: (pose: VehiclePose) => void;
  setDoorAngles: (leftOpen01: number, rightOpen01: number) => void;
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

function createOvalShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, "rgba(10, 14, 20, 0.56)");
    grad.addColorStop(0.6, "rgba(10, 14, 20, 0.24)");
    grad.addColorStop(1, "rgba(10, 14, 20, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTaxiCheckerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const cell = 32;
    for (let y = 0; y < 2; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#111827" : "#f8fafc";
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createCarEyeTexture(irisHex: string, edgeHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    // Crisp dark rim
    ctx.fillStyle = "#182030";
    ctx.beginPath();
    ctx.ellipse(128, 128, 88, 96, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich glossy iris
    const grad = ctx.createRadialGradient(128, 124, 14, 128, 134, 78);
    grad.addColorStop(0, "#10131a");
    grad.addColorStop(0.55, irisHex);
    grad.addColorStop(0.9, edgeHex);
    grad.addColorStop(1, "#0f172a");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(128, 130, 74, 82, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = "#090b10";
    ctx.beginPath();
    ctx.ellipse(128, 126, 40, 46, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bright cartoon sparkles
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(98, 92, 24, 28, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(158, 158, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createTaxiSignTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 88);
    ctx.fillStyle = "#111827";
    ctx.font = "900 54px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TAXI", 128, 52);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createWheelAssembly(
  t: Tracker,
  radius: number,
  width: number,
  rimColor: number,
  tireColor = 0x181c24
): { steerPivot: THREE.Group; spinPivot: THREE.Group } {
  const steerPivot = new THREE.Group();
  const spinPivot = new THREE.Group();
  steerPivot.add(spinPivot);

  const tireMat = t.mat(new THREE.MeshStandardMaterial({ color: tireColor, roughness: 0.88, metalness: 0.05 }));
  const rimMat = t.mat(new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.25, metalness: 0.86 }));
  const spokeMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.82 }));

  const tire = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(radius, radius, width, 20)),
    tireMat
  );
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  spinPivot.add(tire);

  const rim = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.024, 16)),
    rimMat
  );
  rim.rotation.z = Math.PI / 2;
  spinPivot.add(rim);

  // Visible spoke bar so spinning motion reads crystal clear
  const spokeGeo = t.geo(new THREE.BoxGeometry(width + 0.036, radius * 0.96, radius * 0.17));
  const spokeA = new THREE.Mesh(spokeGeo, spokeMat);
  spinPivot.add(spokeA);
  const spokeB = new THREE.Mesh(spokeGeo, spokeMat);
  spokeB.rotation.x = Math.PI / 2;
  spinPivot.add(spokeB);

  const hub = new THREE.Mesh(
    t.geo(new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, width + 0.045, 10)),
    rimMat
  );
  hub.rotation.z = Math.PI / 2;
  spinPivot.add(hub);

  return { steerPivot, spinPivot };
}

function addWindshieldEyes(
  t: Tracker,
  parent: THREE.Object3D,
  y: number,
  z: number,
  tiltX: number,
  irisHex: string,
  edgeHex: string,
  maxAnisotropy: number,
  scale = 1
): { leftEyePivot: THREE.Group; rightEyePivot: THREE.Group; leftEyeBaseX: number; rightEyeBaseX: number } {
  const eyeTex = t.tex(createCarEyeTexture(irisHex, edgeHex, maxAnisotropy));
  const eyeMat = t.mat(new THREE.MeshBasicMaterial({ map: eyeTex, transparent: true }));
  const scleraMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.05 }));

  const scleraGeo = t.geo(new THREE.PlaneGeometry(0.46 * scale, 0.26 * scale));
  const sclera = new THREE.Mesh(scleraGeo, scleraMat);
  sclera.position.set(0, y, z);
  sclera.rotation.x = tiltX;
  parent.add(sclera);

  const eyeGeo = t.geo(new THREE.PlaneGeometry(0.24 * scale, 0.24 * scale));
  const leftEyeBaseX = -0.17 * scale;
  const rightEyeBaseX = 0.17 * scale;

  const leftEyePivot = new THREE.Group();
  leftEyePivot.position.set(leftEyeBaseX, y, z + 0.016);
  leftEyePivot.rotation.x = tiltX;
  leftEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  parent.add(leftEyePivot);

  const rightEyePivot = new THREE.Group();
  rightEyePivot.position.set(rightEyeBaseX, y, z + 0.016);
  rightEyePivot.rotation.x = tiltX;
  rightEyePivot.add(new THREE.Mesh(eyeGeo, eyeMat));
  parent.add(rightEyePivot);

  return { leftEyePivot, rightEyePivot, leftEyeBaseX, rightEyeBaseX };
}

function addBumperMouth(
  t: Tracker,
  parent: THREE.Object3D,
  y: number,
  z: number,
  widthScale = 1
): { mouthOpenMesh: THREE.Mesh } {
  const smileMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 }));
  const smile = new THREE.Mesh(
    t.geo(new THREE.TorusGeometry(0.14 * widthScale, 0.022, 8, 18, Math.PI)),
    smileMat
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, y + 0.02, z);
  parent.add(smile);

  const mouthOpenMesh = new THREE.Mesh(
    t.geo(new THREE.CircleGeometry(0.11 * widthScale, 14)),
    t.mat(new THREE.MeshBasicMaterial({ color: 0x3b121e }))
  );
  mouthOpenMesh.position.set(0, y - 0.01, z + 0.004);
  mouthOpenMesh.scale.set(1.3, 0.15, 1);
  mouthOpenMesh.visible = false;
  parent.add(mouthOpenMesh);

  return { mouthOpenMesh };
}

interface CarStyleSpec {
  bodyColor: number;
  cabinColor?: number;
  bumperColor: number;
  trimColor: number;
  irisHex: string;
  edgeHex: string;
  bodyW: number;
  bodyH: number;
  bodyL: number;
  cabinW: number;
  cabinH: number;
  cabinL: number;
  cabinZ: number;
  wheelR: number;
  wheelW: number;
  wheelX: number;
  wheelFZ: number;
  wheelRZ: number;
  clearcoat?: number;
}

type AircraftVehicleId =
  | "plane_passenger_white"
  | "plane_jet_fighter"
  | "plane_propeller_red"
  | "plane_seaplane_yellow"
  | "plane_cargo_green"
  | "heli_rescue_red"
  | "plane_private_gold"
  | "drone_evtol_cyan"
  | "balloon_hot_air";

type MilitaryVehicleId =
  | "tank_battle_green"
  | "apc_armored_olive"
  | "jeep_military_4x4"
  | "artillery_howitzer"
  | "missile_launcher_truck"
  | "radar_defense_truck"
  | "patrol_gunboat_navy"
  | "mech_walker_armor";

const STYLE_SPECS: Record<
  Exclude<
    Story3DVehicleCharacterId,
    "car_tuktuk_khmer" | RideVehicleId | AircraftVehicleId | MilitaryVehicleId
  >,
  CarStyleSpec
> = {
  car_sports_red: {
    bodyColor: 0xdc2626,
    cabinColor: 0xb91c1c,
    bumperColor: 0x1f2937,
    trimColor: 0xf8fafc,
    irisHex: "#1d4ed8",
    edgeHex: "#60a5fa",
    bodyW: 1.18,
    bodyH: 0.36,
    bodyL: 2.04,
    cabinW: 0.94,
    cabinH: 0.34,
    cabinL: 0.96,
    cabinZ: -0.1,
    wheelR: 0.25,
    wheelW: 0.18,
    wheelX: 0.62,
    wheelFZ: 0.64,
    wheelRZ: -0.64,
    clearcoat: 0.85,
  },
  car_suv_blue: {
    bodyColor: 0x2563eb,
    cabinColor: 0x1d4ed8,
    bumperColor: 0x1f2937,
    trimColor: 0xcbd5e1,
    irisHex: "#0f766e",
    edgeHex: "#2dd4bf",
    bodyW: 1.24,
    bodyH: 0.48,
    bodyL: 2.02,
    cabinW: 1.12,
    cabinH: 0.52,
    cabinL: 1.4,
    cabinZ: -0.18,
    wheelR: 0.31,
    wheelW: 0.21,
    wheelX: 0.66,
    wheelFZ: 0.62,
    wheelRZ: -0.64,
    clearcoat: 0.6,
  },
  car_police: {
    bodyColor: 0x111827,
    cabinColor: 0xf8fafc,
    bumperColor: 0x334155,
    trimColor: 0xfacc15,
    irisHex: "#1e3a8a",
    edgeHex: "#38bdf8",
    bodyW: 1.18,
    bodyH: 0.4,
    bodyL: 2.04,
    cabinW: 1.0,
    cabinH: 0.4,
    cabinL: 1.06,
    cabinZ: -0.06,
    wheelR: 0.26,
    wheelW: 0.18,
    wheelX: 0.62,
    wheelFZ: 0.64,
    wheelRZ: -0.64,
    clearcoat: 0.72,
  },
  car_firetruck: {
    bodyColor: 0xdc2626,
    cabinColor: 0xef4444,
    bumperColor: 0xe2e8f0,
    trimColor: 0xfacc15,
    irisHex: "#92400e",
    edgeHex: "#f59e0b",
    bodyW: 1.28,
    bodyH: 0.64,
    bodyL: 2.38,
    cabinW: 1.18,
    cabinH: 0.54,
    cabinL: 0.92,
    cabinZ: 0.62,
    wheelR: 0.31,
    wheelW: 0.22,
    wheelX: 0.67,
    wheelFZ: 0.76,
    wheelRZ: -0.76,
    clearcoat: 0.55,
  },
  car_ambulance: {
    bodyColor: 0xf8fafc,
    cabinColor: 0xf1f5f9,
    bumperColor: 0x475569,
    trimColor: 0xe11d48,
    irisHex: "#be123c",
    edgeHex: "#fb7185",
    bodyW: 1.26,
    bodyH: 0.52,
    bodyL: 2.26,
    cabinW: 1.18,
    cabinH: 0.64,
    cabinL: 1.66,
    cabinZ: -0.2,
    wheelR: 0.29,
    wheelW: 0.2,
    wheelX: 0.66,
    wheelFZ: 0.72,
    wheelRZ: -0.72,
    clearcoat: 0.5,
  },
  car_taxi_yellow: {
    bodyColor: 0xfacc15,
    cabinColor: 0xeab308,
    bumperColor: 0x1e293b,
    trimColor: 0x111827,
    irisHex: "#78350f",
    edgeHex: "#f59e0b",
    bodyW: 1.18,
    bodyH: 0.42,
    bodyL: 2.0,
    cabinW: 1.0,
    cabinH: 0.4,
    cabinL: 1.08,
    cabinZ: -0.06,
    wheelR: 0.26,
    wheelW: 0.18,
    wheelX: 0.62,
    wheelFZ: 0.62,
    wheelRZ: -0.62,
    clearcoat: 0.68,
  },
  car_vintage_mint: {
    bodyColor: 0x2dd4bf,
    cabinColor: 0xfef3c7,
    bumperColor: 0xe2e8f0,
    trimColor: 0xfef3c7,
    irisHex: "#0f766e",
    edgeHex: "#5eead4",
    bodyW: 1.18,
    bodyH: 0.42,
    bodyL: 2.08,
    cabinW: 0.96,
    cabinH: 0.22,
    cabinL: 0.96,
    cabinZ: -0.1,
    wheelR: 0.27,
    wheelW: 0.17,
    wheelX: 0.62,
    wheelFZ: 0.66,
    wheelRZ: -0.66,
    clearcoat: 0.78,
  },
  car_pickup_orange: {
    bodyColor: 0xf97316,
    cabinColor: 0xea580c,
    bumperColor: 0x1f2937,
    trimColor: 0xcbd5e1,
    irisHex: "#7c2d12",
    edgeHex: "#fb923c",
    bodyW: 1.24,
    bodyH: 0.48,
    bodyL: 2.24,
    cabinW: 1.08,
    cabinH: 0.46,
    cabinL: 0.88,
    cabinZ: 0.26,
    wheelR: 0.32,
    wheelW: 0.22,
    wheelX: 0.66,
    wheelFZ: 0.72,
    wheelRZ: -0.72,
    clearcoat: 0.58,
  },
  car_bus_school: {
    bodyColor: 0xf59e0b,
    cabinColor: 0xfbbf24,
    bumperColor: 0x1e293b,
    trimColor: 0x111827,
    irisHex: "#1d4ed8",
    edgeHex: "#38bdf8",
    bodyW: 1.28,
    bodyH: 0.54,
    bodyL: 2.48,
    cabinW: 1.22,
    cabinH: 0.66,
    cabinL: 2.16,
    cabinZ: -0.06,
    wheelR: 0.29,
    wheelW: 0.2,
    wheelX: 0.66,
    wheelFZ: 0.82,
    wheelRZ: -0.82,
    clearcoat: 0.55,
  },
};

function buildStandardCarRig(
  id: Exclude<Story3DVehicleCharacterId, "car_tuktuk_khmer" | RideVehicleId | AircraftVehicleId | MilitaryVehicleId>,
  maxAnisotropy: number
): PixarCarRig {
  const t = createTracker();
  const spec = STYLE_SPECS[id];

  const root = new THREE.Group();
  const shadowTex = t.tex(createOvalShadowTexture());
  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 })
  );
  const shadowMesh = new THREE.Mesh(
    t.geo(new THREE.PlaneGeometry(spec.bodyW * 1.45, spec.bodyL * 1.25)),
    shadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  const chassisBaseY = spec.wheelR + 0.06;
  bodyPivot.position.y = chassisBaseY;
  motionGroup.add(bodyPivot);

  const paintMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      color: spec.bodyColor,
      roughness: 0.28,
      metalness: 0.18,
      clearcoat: spec.clearcoat ?? 0.65,
      clearcoatRoughness: 0.18,
    })
  );
  const cabinMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      color: spec.cabinColor ?? spec.bodyColor,
      roughness: 0.3,
      metalness: 0.14,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
    })
  );
  const bumperMat = t.mat(new THREE.MeshStandardMaterial({ color: spec.bumperColor, roughness: 0.48, metalness: 0.35 }));
  const trimMat = t.mat(new THREE.MeshStandardMaterial({ color: spec.trimColor, roughness: 0.32, metalness: 0.45 }));
  const leftLampMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 0.85, roughness: 0.15 })
  );
  const rightLampMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 0.85, roughness: 0.15 })
  );
  const tailLampMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xfca5a5, emissive: 0xdc2626, emissiveIntensity: 0.75, roughness: 0.2 })
  );

  // Note: bodyMesh is replaced below with recessed hollow hood/rear/floor/sills so dolls can sit inside.


  const dim = CAR_CABIN_DIMENSIONS[id];
  const seatAnchor = new THREE.Group();
  bodyPivot.add(seatAnchor);

  const interiorMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85, metalness: 0.05 }));
  const seatMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: id === "car_vintage_mint" ? 0x92400e : 0x334155,
      roughness: 0.72,
      metalness: 0.04,
    })
  );
  const headrestMat = t.mat(
    new THREE.MeshStandardMaterial({
      color: id === "car_vintage_mint" ? 0xb45309 : 0x475569,
      roughness: 0.7,
    })
  );
  const clearGlassMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const handleMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.86 }));

  // Hollow sculpted lower body: recessed cabin floor + front hood + rear deck + low side sills
  const doorFrontZ = dim.doorFrontZ;
  const doorBackZ = doorFrontZ - dim.doorLen;
  const bodyHalfL = spec.bodyL * 0.5;
  const hoodLen = Math.max(0.18, bodyHalfL - doorFrontZ);
  const rearLen = Math.max(0.18, doorBackZ + bodyHalfL);

  const cabinFloor = new THREE.Mesh(
    t.geo(new THREE.BoxGeometry(spec.bodyW - 0.06, 0.08, spec.bodyL - 0.08)),
    interiorMat
  );
  cabinFloor.position.set(0, dim.floorY - 0.02, 0);
  cabinFloor.castShadow = true;
  cabinFloor.receiveShadow = true;
  bodyPivot.add(cabinFloor);

  // Front hood block
  const hoodMesh = new THREE.Mesh(
    t.geo(new THREE.BoxGeometry(spec.bodyW, spec.bodyH, hoodLen)),
    paintMat
  );
  hoodMesh.position.set(0, spec.bodyH * 0.5, doorFrontZ + hoodLen * 0.5);
  hoodMesh.castShadow = true;
  bodyPivot.add(hoodMesh);

  // Rear deck/trunk block
  const rearMesh = new THREE.Mesh(
    t.geo(new THREE.BoxGeometry(spec.bodyW, spec.bodyH, rearLen)),
    paintMat
  );
  rearMesh.position.set(0, spec.bodyH * 0.5, -bodyHalfL + rearLen * 0.5);
  rearMesh.castShadow = true;
  bodyPivot.add(rearMesh);

  // Low left/right door sills so characters are clearly seated inside the tub
  const sillH = Math.max(0.1, dim.floorY + 0.05);
  const sillGeo = t.geo(new THREE.BoxGeometry(0.08, sillH, dim.doorLen + 0.02));
  const leftSill = new THREE.Mesh(sillGeo, paintMat);
  leftSill.position.set(-spec.bodyW * 0.5 + 0.04, sillH * 0.5, doorBackZ + dim.doorLen * 0.5);
  bodyPivot.add(leftSill);
  const rightSill = leftSill.clone();
  rightSill.position.x = spec.bodyW * 0.5 - 0.04;
  bodyPivot.add(rightSill);

  // Side rear/front quarter cheeks bridging bodyW to cabinW slightly
  const bodySideCapH = Math.max(0.08, spec.bodyH - sillH);
  if (id === "car_ambulance" || id === "car_bus_school") {
    // Full enclosed rear cabin walls behind doors
    const rearWallLen = Math.max(0.2, doorBackZ - (dim.cabinZ - dim.cabinL * 0.5));
    if (rearWallLen > 0.16) {
      const sidePanelGeo = t.geo(new THREE.BoxGeometry(0.07, dim.cabinH * 0.45, rearWallLen));
      for (const sx of [-1, 1]) {
        const panel = new THREE.Mesh(sidePanelGeo, cabinMat);
        panel.position.set(
          sx * (dim.cabinW * 0.5 - 0.035),
          spec.bodyH + dim.cabinH * 0.22,
          doorBackZ - rearWallLen * 0.5
        );
        bodyPivot.add(panel);
      }
      const rearGlassGeo = t.geo(new THREE.BoxGeometry(0.02, dim.cabinH * 0.42, rearWallLen * 0.85));
      for (const sx of [-1, 1]) {
        const rg = new THREE.Mesh(rearGlassGeo, clearGlassMat);
        rg.position.set(
          sx * (dim.cabinW * 0.5 - 0.02),
          spec.bodyH + dim.cabinH * 0.68,
          doorBackZ - rearWallLen * 0.5
        );
        bodyPivot.add(rg);
      }
    }
  } else if (bodySideCapH > 0.05) {
    // Compact rear pillar cheek fillers
    const cheekGeo = t.geo(new THREE.BoxGeometry(0.09, bodySideCapH, 0.08));
    for (const sx of [-1, 1]) {
      const frontCheek = new THREE.Mesh(cheekGeo, paintMat);
      frontCheek.position.set(sx * (spec.bodyW * 0.5 - 0.045), sillH + bodySideCapH * 0.5, doorFrontZ + 0.02);
      bodyPivot.add(frontCheek);
      const backCheek = new THREE.Mesh(cheekGeo, paintMat);
      backCheek.position.set(sx * (spec.bodyW * 0.5 - 0.045), sillH + bodySideCapH * 0.5, doorBackZ - 0.02);
      bodyPivot.add(backCheek);
    }
  }

  // Interior bucket seats (driver left -X, passenger right +X)
  const cushionGeo = t.geo(new THREE.BoxGeometry(0.32, 0.08, 0.3));
  const backGeo = t.geo(new THREE.BoxGeometry(0.32, 0.34, 0.07));
  const headGeo = t.geo(new THREE.BoxGeometry(0.18, 0.12, 0.06));
  for (const sx of [-1, 1]) {
    const seatGroup = new THREE.Group();
    seatGroup.position.set(sx * dim.seatOffsetX, dim.seatY - 0.04, dim.seatZ);
    const cushion = new THREE.Mesh(cushionGeo, seatMat);
    seatGroup.add(cushion);
    const backrest = new THREE.Mesh(backGeo, seatMat);
    backrest.position.set(0, 0.18, -0.13);
    backrest.rotation.x = -0.16;
    seatGroup.add(backrest);
    const headrest = new THREE.Mesh(headGeo, headrestMat);
    headrest.position.set(0, 0.38, -0.16);
    seatGroup.add(headrest);
    bodyPivot.add(seatGroup);
  }

  // Sculpted Dashboard + Articulated Steering Wheel (driver side -X)
  const dash = new THREE.Mesh(
    t.geo(new THREE.BoxGeometry(dim.cabinW - 0.08, 0.16, 0.18)),
    interiorMat
  );
  dash.position.set(0, spec.bodyH - 0.02, doorFrontZ - 0.04);
  bodyPivot.add(dash);

  const steeringWheelPivot = new THREE.Group();
  steeringWheelPivot.position.set(-dim.seatOffsetX, dim.steeringY, dim.steeringZ);
  steeringWheelPivot.rotation.x = -0.45;
  const wheelRim = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.1, 0.018, 8, 18)), interiorMat);
  steeringWheelPivot.add(wheelRim);
  const wheelBar = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.19, 0.022, 0.02)), handleMat);
  steeringWheelPivot.add(wheelBar);
  const wheelSpoke = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.024, 0.1, 0.02)), handleMat);
  wheelSpoke.position.y = -0.05;
  steeringWheelPivot.add(wheelSpoke);
  const wheelHub = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10)), handleMat);
  wheelHub.rotation.x = Math.PI / 2;
  steeringWheelPivot.add(wheelHub);
  bodyPivot.add(steeringWheelPivot);

  // Steering column shaft into dashboard
  const steerCol = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 8)), interiorMat);
  steerCol.position.set(-dim.seatOffsetX, dim.steeringY - 0.05, dim.steeringZ + 0.1);
  steerCol.rotation.x = Math.PI * 0.36;
  bodyPivot.add(steerCol);

  // Front & rear bumpers
  const frontBumper = new THREE.Mesh(
    t.geo(new THREE.BoxGeometry(spec.bodyW + 0.06, 0.14, 0.16)),
    bumperMat
  );
  frontBumper.position.set(0, 0.12, spec.bodyL * 0.5 + 0.02);
  bodyPivot.add(frontBumper);
  const rearBumper = frontBumper.clone();
  rearBumper.position.z = -spec.bodyL * 0.5 - 0.02;
  bodyPivot.add(rearBumper);

  // Articulated Left & Right Hinged Doors (pivot at front door hinge so they swing outward naturally)
  const buildDoor = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    const doorX = side * (spec.bodyW * 0.5 - 0.03);
    pivot.position.set(doorX, sillH, doorFrontZ);

    const lowerH = Math.max(0.18, spec.bodyH - sillH);
    const panel = new THREE.Mesh(
      t.geo(new THREE.BoxGeometry(0.06, lowerH, dim.doorLen)),
      paintMat
    );
    panel.position.set(0, lowerH * 0.5, -dim.doorLen * 0.5);
    panel.castShadow = true;
    pivot.add(panel);

    // Chrome door handle on outer face near rear edge
    const handle = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.035, 0.032, 0.12)), handleMat);
    handle.position.set(side * 0.04, lowerH * 0.68, -dim.doorLen * 0.76);
    pivot.add(handle);

    // Cute side-view mirror near front hinge
    const mirror = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.09, 0.075, 0.07)), trimMat);
    mirror.position.set(side * 0.065, lowerH + 0.03, -0.1);
    pivot.add(mirror);

    // Framed semi-transparent upper door window (omitted on open-top vintage convertible)
    if (!dim.openTop) {
      const winH = dim.cabinH - 0.09;
      const winGlass = new THREE.Mesh(
        t.geo(new THREE.BoxGeometry(0.02, winH, dim.doorLen - 0.12)),
        clearGlassMat
      );
      winGlass.position.set(0, lowerH + winH * 0.5, -dim.doorLen * 0.5);
      pivot.add(winGlass);

      const topFrame = new THREE.Mesh(
        t.geo(new THREE.BoxGeometry(0.05, 0.05, dim.doorLen)),
        cabinMat
      );
      topFrame.position.set(0, lowerH + winH + 0.02, -dim.doorLen * 0.5);
      pivot.add(topFrame);

      const bPillar = new THREE.Mesh(
        t.geo(new THREE.BoxGeometry(0.05, winH + 0.02, 0.055)),
        cabinMat
      );
      bPillar.position.set(0, lowerH + winH * 0.5, -dim.doorLen + 0.03);
      pivot.add(bPillar);
    }

    bodyPivot.add(pivot);
    return pivot;
  };

  const leftDoorPivot = buildDoor(-1);
  const rightDoorPivot = buildDoor(1);

  // Cabin Pillars, Roof, Transparent Windshield & Visor Eyes (keeps seated dolls 100% visible!)
  let eyeY = spec.bodyH + dim.cabinH - 0.09;
  let eyeZ = doorFrontZ + 0.01;
  let eyeTiltX = -0.14;
  const roofTopY = spec.bodyH + dim.cabinH;

  if (id === "car_vintage_mint") {
    // Open-top convertible chrome windshield frame + clear glass
    const sidePostGeo = t.geo(new THREE.BoxGeometry(0.05, 0.34, 0.055));
    for (const sx of [-1, 1]) {
      const post = new THREE.Mesh(sidePostGeo, trimMat);
      post.position.set(sx * (dim.cabinW * 0.5), spec.bodyH + 0.16, doorFrontZ + 0.02);
      post.rotation.x = -0.22;
      bodyPivot.add(post);
    }
    const topBar = new THREE.Mesh(t.geo(new THREE.BoxGeometry(dim.cabinW + 0.05, 0.06, 0.06)), trimMat);
    topBar.position.set(0, spec.bodyH + 0.31, doorFrontZ - 0.02);
    topBar.rotation.x = -0.22;
    bodyPivot.add(topBar);
    const windGlass = new THREE.Mesh(
      t.geo(new THREE.PlaneGeometry(dim.cabinW - 0.04, 0.28)),
      clearGlassMat
    );
    windGlass.position.set(0, spec.bodyH + 0.16, doorFrontZ + 0.01);
    windGlass.rotation.x = -0.22;
    bodyPivot.add(windGlass);

    eyeY = spec.bodyH + 0.34;
    eyeZ = doorFrontZ + 0.02;
    eyeTiltX = -0.22;
  } else {
    const cabinBackZ = dim.cabinZ - dim.cabinL * 0.5;
    const cabinFrontZ = doorFrontZ;
    const roofLen = Math.max(dim.cabinL, cabinFrontZ - cabinBackZ + 0.08);
    const roofCenterZ = (cabinFrontZ + cabinBackZ) * 0.5;

    // Roof panel
    const roof = new THREE.Mesh(
      t.geo(new THREE.BoxGeometry(dim.cabinW, 0.075, roofLen)),
      cabinMat
    );
    roof.position.set(0, roofTopY - 0.035, roofCenterZ);
    roof.castShadow = true;
    bodyPivot.add(roof);

    // Thin A-pillars (front corners) & C-pillars (rear corners) framing clear cabin windows
    const pillarGeo = t.geo(new THREE.BoxGeometry(0.065, dim.cabinH, 0.07));
    for (const sx of [-1, 1]) {
      const aPillar = new THREE.Mesh(pillarGeo, cabinMat);
      aPillar.position.set(sx * (dim.cabinW * 0.5 - 0.03), spec.bodyH + dim.cabinH * 0.5, cabinFrontZ - 0.02);
      bodyPivot.add(aPillar);
      const cPillar = new THREE.Mesh(pillarGeo, cabinMat);
      cPillar.position.set(sx * (dim.cabinW * 0.5 - 0.03), spec.bodyH + dim.cabinH * 0.5, cabinBackZ + 0.03);
      bodyPivot.add(cPillar);
    }

    // Clear front windshield + clear rear window
    const frontGlass = new THREE.Mesh(
      t.geo(new THREE.PlaneGeometry(dim.cabinW - 0.1, dim.cabinH - 0.1)),
      clearGlassMat
    );
    frontGlass.position.set(0, spec.bodyH + dim.cabinH * 0.48, cabinFrontZ + 0.01);
    bodyPivot.add(frontGlass);

    const rearGlass = new THREE.Mesh(
      t.geo(new THREE.PlaneGeometry(dim.cabinW - 0.1, dim.cabinH - 0.1)),
      clearGlassMat
    );
    rearGlass.position.set(0, spec.bodyH + dim.cabinH * 0.48, cabinBackZ - 0.005);
    rearGlass.rotation.y = Math.PI;
    bodyPivot.add(rearGlass);

    // Visor brow header bar holding cute Pixar windshield eyes high so the driver is fully visible below!
    const visorBar = new THREE.Mesh(
      t.geo(new THREE.BoxGeometry(dim.cabinW + 0.01, 0.14, 0.08)),
      cabinMat
    );
    visorBar.position.set(0, roofTopY - 0.09, cabinFrontZ + 0.015);
    bodyPivot.add(visorBar);

    eyeY = roofTopY - 0.08;
    eyeZ = cabinFrontZ + 0.06;
    eyeTiltX = 0;
  }

  const { leftEyePivot, rightEyePivot, leftEyeBaseX, rightEyeBaseX } = addWindshieldEyes(
    t,
    bodyPivot,
    eyeY,
    eyeZ,
    eyeTiltX,
    spec.irisHex,
    spec.edgeHex,
    maxAnisotropy,
    dim.cabinW * 0.54
  );

  // Expressive smiling & talking front bumper mouth
  const { mouthOpenMesh } = addBumperMouth(t, bodyPivot, 0.12, spec.bodyL * 0.5 + 0.11, spec.bodyW * 0.78);

  // Headlights & Taillights
  const lampGeo = t.geo(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14));
  const lLamp = new THREE.Mesh(lampGeo, leftLampMat);
  lLamp.rotation.x = Math.PI / 2;
  lLamp.position.set(-spec.bodyW * 0.34, spec.bodyH * 0.58, spec.bodyL * 0.5 + 0.02);
  bodyPivot.add(lLamp);
  const rLamp = new THREE.Mesh(lampGeo, rightLampMat);
  rLamp.rotation.x = Math.PI / 2;
  rLamp.position.set(spec.bodyW * 0.34, spec.bodyH * 0.58, spec.bodyL * 0.5 + 0.02);
  bodyPivot.add(rLamp);

  const tailGeo = t.geo(new THREE.BoxGeometry(0.22, 0.1, 0.06));
  const lTail = new THREE.Mesh(tailGeo, tailLampMat);
  lTail.position.set(-spec.bodyW * 0.34, spec.bodyH * 0.55, -spec.bodyL * 0.5 - 0.01);
  bodyPivot.add(lTail);
  const rTail = new THREE.Mesh(tailGeo, tailLampMat);
  rTail.position.set(spec.bodyW * 0.34, spec.bodyH * 0.55, -spec.bodyL * 0.5 - 0.01);
  bodyPivot.add(rTail);

  // Signature Accessories & Dynamic Parts per car style
  let redBeaconMat: THREE.MeshStandardMaterial | null = null;
  let blueBeaconMat: THREE.MeshStandardMaterial | null = null;
  let ladderPivot: THREE.Group | null = null;
  let stopArmPivot: THREE.Group | null = null;
  let exhaustPuffs: THREE.Mesh[] = [];

  if (id === "car_sports_red") {
    // Racing stripes
    const stripeGeo = t.geo(new THREE.BoxGeometry(0.11, 0.015, spec.bodyL + 0.01));
    const sL = new THREE.Mesh(stripeGeo, trimMat);
    sL.position.set(-0.14, spec.bodyH + 0.005, 0);
    bodyPivot.add(sL);
    const sR = new THREE.Mesh(stripeGeo, trimMat);
    sR.position.set(0.14, spec.bodyH + 0.005, 0);
    bodyPivot.add(sR);

    // Rear GT wing spoiler
    const wing = new THREE.Mesh(t.geo(new THREE.BoxGeometry(spec.bodyW + 0.08, 0.06, 0.24)), bumperMat);
    wing.position.set(0, spec.bodyH + 0.32, -spec.bodyL * 0.44);
    bodyPivot.add(wing);
    const strutGeo = t.geo(new THREE.BoxGeometry(0.06, 0.32, 0.08));
    const strutL = new THREE.Mesh(strutGeo, bumperMat);
    strutL.position.set(-0.32, spec.bodyH + 0.16, -spec.bodyL * 0.44);
    bodyPivot.add(strutL);
    const strutR = strutL.clone();
    strutR.position.x = 0.32;
    bodyPivot.add(strutR);

    // Exhaust pipes + animated puffs
    const pipeGeo = t.geo(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10));
    const puffMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.45 }));
    const puffGeo = t.geo(new THREE.SphereGeometry(0.09, 10, 8));
    for (const px of [-0.28, 0.28]) {
      const pipe = new THREE.Mesh(pipeGeo, trimMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(px, 0.08, -spec.bodyL * 0.5 - 0.05);
      bodyPivot.add(pipe);

      const puff = new THREE.Mesh(puffGeo, puffMat);
      puff.position.set(px, 0.12, -spec.bodyL * 0.5 - 0.25);
      bodyPivot.add(puff);
      exhaustPuffs.push(puff);
    }
  } else if (id === "car_suv_blue") {
    // Roof luggage rack + rear spare wheel
    const rackGeo = t.geo(new THREE.BoxGeometry(0.05, 0.08, dim.cabinL * 0.85));
    const rL = new THREE.Mesh(rackGeo, trimMat);
    rL.position.set(-0.42, roofTopY + 0.04, dim.cabinZ);
    bodyPivot.add(rL);
    const rR = rL.clone();
    rR.position.x = 0.42;
    bodyPivot.add(rR);

    const spare = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16)), bumperMat);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0, spec.bodyH * 0.8, -spec.bodyL * 0.5 - 0.08);
    bodyPivot.add(spare);
  } else if (id === "car_police" || id === "car_ambulance") {
    // Flashing alternating Red & Blue emergency lightbar
    const barY = roofTopY + 0.04;
    const barZ = id === "car_police" ? dim.cabinZ : dim.cabinZ + 0.55;
    redBeaconMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 1.0 }));
    blueBeaconMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x60a5fa, emissive: 0x2563eb, emissiveIntensity: 1.0 }));

    const baseBar = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.76, 0.06, 0.18)), bumperMat);
    baseBar.position.set(0, barY - 0.02, barZ);
    bodyPivot.add(baseBar);
    const redPod = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.28, 0.1, 0.16)), redBeaconMat);
    redPod.position.set(-0.2, barY + 0.04, barZ);
    bodyPivot.add(redPod);
    const bluePod = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.28, 0.1, 0.16)), blueBeaconMat);
    bluePod.position.set(0.2, barY + 0.04, barZ);
    bodyPivot.add(bluePod);

    if (id === "car_police") {
      // Gold star door badges
      const starGeo = t.geo(new THREE.OctahedronGeometry(0.09, 0));
      for (const sx of [-1, 1]) {
        const star = new THREE.Mesh(starGeo, trimMat);
        star.position.set(sx * (spec.bodyW * 0.5 + 0.02), spec.bodyH * 0.58, 0);
        bodyPivot.add(star);
      }
    } else {
      // Red cross medical emblems on both sides
      const crossVGeo = t.geo(new THREE.BoxGeometry(0.02, 0.34, 0.11));
      const crossHGeo = t.geo(new THREE.BoxGeometry(0.02, 0.11, 0.34));
      for (const sx of [-1, 1]) {
        const cx = sx * (spec.cabinW * 0.5 + 0.02);
        const cv = new THREE.Mesh(crossVGeo, trimMat);
        cv.position.set(cx, spec.bodyH + spec.cabinH * 0.5, -0.3);
        bodyPivot.add(cv);
        const ch = new THREE.Mesh(crossHGeo, trimMat);
        ch.position.set(cx, spec.bodyH + spec.cabinH * 0.5, -0.3);
        bodyPivot.add(ch);
      }
      // Red waist stripe
      const stripe = new THREE.Mesh(t.geo(new THREE.BoxGeometry(spec.bodyW + 0.02, 0.09, spec.bodyL + 0.01)), trimMat);
      stripe.position.set(0, spec.bodyH * 0.55, 0);
      bodyPivot.add(stripe);
    }
  } else if (id === "car_firetruck") {
    // Articulated silver roof rescue ladder + flashing amber/red beacons
    ladderPivot = new THREE.Group();
    ladderPivot.position.set(0, spec.bodyH + 0.08, -0.9);
    const railGeo = t.geo(new THREE.BoxGeometry(0.06, 0.07, 1.56));
    const railL = new THREE.Mesh(railGeo, bumperMat);
    railL.position.set(-0.2, 0, 0.78);
    ladderPivot.add(railL);
    const railR = railL.clone();
    railR.position.x = 0.2;
    ladderPivot.add(railR);
    const rungGeo = t.geo(new THREE.BoxGeometry(0.4, 0.04, 0.05));
    for (let r = 0; r < 6; r += 1) {
      const rung = new THREE.Mesh(rungGeo, bumperMat);
      rung.position.set(0, 0, 0.16 + r * 0.25);
      ladderPivot.add(rung);
    }
    bodyPivot.add(ladderPivot);

    redBeaconMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xdc2626, emissiveIntensity: 1.0 }));
    blueBeaconMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xd97706, emissiveIntensity: 1.0 }));
    const bL = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 12)), redBeaconMat);
    bL.position.set(-0.34, roofTopY + 0.05, dim.cabinZ + 0.15);
    bodyPivot.add(bL);
    const bR = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.09, 0.11, 0.14, 12)), blueBeaconMat);
    bR.position.set(0.34, roofTopY + 0.05, dim.cabinZ + 0.15);
    bodyPivot.add(bR);
  } else if (id === "car_taxi_yellow") {
    // Checkered taxi stripe texture along sides
    const checkerTex = t.tex(createTaxiCheckerTexture(maxAnisotropy));
    const checkerMat = t.mat(new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.45 }));
    const stripeGeo = t.geo(new THREE.BoxGeometry(spec.bodyW + 0.02, 0.1, spec.bodyL * 0.92));
    const stripe = new THREE.Mesh(stripeGeo, checkerMat);
    stripe.position.set(0, spec.bodyH * 0.62, 0);
    bodyPivot.add(stripe);

    // Glowing roof TAXI sign box
    const signTex = t.tex(createTaxiSignTexture(maxAnisotropy));
    const signMat = t.mat(
      new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xfde047, emissiveIntensity: 0.35, roughness: 0.3 })
    );
    const taxiBox = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.46, 0.16, 0.22)), signMat);
    taxiBox.position.set(0, roofTopY + 0.07, dim.cabinZ + 0.08);
    bodyPivot.add(taxiBox);
  } else if (id === "car_pickup_orange") {
    // Chrome roll bar with dual roof floodlamps
    const barGeo = t.geo(new THREE.CylinderGeometry(0.036, 0.036, 0.44, 10));
    const barL = new THREE.Mesh(barGeo, trimMat);
    barL.position.set(-0.46, spec.bodyH + 0.22, -0.22);
    bodyPivot.add(barL);
    const barR = barL.clone();
    barR.position.x = 0.46;
    bodyPivot.add(barR);
    const topBar = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.036, 0.036, 0.96, 10)), trimMat);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.set(0, spec.bodyH + 0.44, -0.22);
    bodyPivot.add(topBar);
    // Open cargo bed inner dark floor
    const bedFloor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(spec.bodyW - 0.14, 0.06, 0.88)), bumperMat);
    bedFloor.position.set(0, spec.bodyH + 0.01, -0.62);
    bodyPivot.add(bedFloor);
  } else if (id === "car_bus_school") {
    // Black safety stripe + swinging red STOP sign arm!
    const stripe = new THREE.Mesh(t.geo(new THREE.BoxGeometry(spec.bodyW + 0.02, 0.07, spec.bodyL + 0.01)), trimMat);
    stripe.position.set(0, spec.bodyH * 0.65, 0);
    bodyPivot.add(stripe);

    stopArmPivot = new THREE.Group();
    stopArmPivot.position.set(-spec.bodyW * 0.5 - 0.01, spec.bodyH + 0.08, 0.65);
    const armMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 }));
    const oct = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 8)), armMat);
    oct.rotation.z = Math.PI / 2;
    oct.position.set(-0.08, 0, -0.14);
    stopArmPivot.add(oct);
    bodyPivot.add(stopArmPivot);
  }

  // 4 Articulated Wheels (Front steering + spin)
  const frontLeft = createWheelAssembly(t, spec.wheelR, spec.wheelW, 0xe2e8f0);
  frontLeft.steerPivot.position.set(-spec.wheelX, spec.wheelR, spec.wheelFZ);
  motionGroup.add(frontLeft.steerPivot);

  const frontRight = createWheelAssembly(t, spec.wheelR, spec.wheelW, 0xe2e8f0);
  frontRight.steerPivot.position.set(spec.wheelX, spec.wheelR, spec.wheelFZ);
  motionGroup.add(frontRight.steerPivot);

  const rearLeft = createWheelAssembly(t, spec.wheelR, spec.wheelW, 0xe2e8f0);
  rearLeft.steerPivot.position.set(-spec.wheelX, spec.wheelR, spec.wheelRZ);
  motionGroup.add(rearLeft.steerPivot);

  const rearRight = createWheelAssembly(t, spec.wheelR, spec.wheelW, 0xe2e8f0);
  rearRight.steerPivot.position.set(spec.wheelX, spec.wheelR, spec.wheelRZ);
  motionGroup.add(rearRight.steerPivot);

  const applyPose = (pose: VehiclePose): void => {
    motionGroup.position.z = pose.forwardOffset;
    bodyPivot.position.y = chassisBaseY + pose.bodyYOffset;
    bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
    bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);

    frontLeft.steerPivot.rotation.y = pose.steerY;
    frontRight.steerPivot.rotation.y = pose.steerY;
    frontLeft.spinPivot.rotation.x = pose.wheelSpinX;
    frontRight.spinPivot.rotation.x = pose.wheelSpinX;
    rearLeft.spinPivot.rotation.x = pose.wheelSpinX;
    rearRight.spinPivot.rotation.x = pose.wheelSpinX;

    leftEyePivot.scale.y = pose.eyeScaleY;
    rightEyePivot.scale.y = pose.eyeScaleY;
    leftEyePivot.position.x = leftEyeBaseX + pose.eyeLookX;
    rightEyePivot.position.x = rightEyeBaseX + pose.eyeLookX;

    mouthOpenMesh.visible = pose.mouthOpen > 0.08;
    mouthOpenMesh.scale.y = Math.max(0.15, pose.mouthOpen * 1.1);

    leftLampMat.emissiveIntensity = pose.headlightGlow * pose.leftWink;
    rightLampMat.emissiveIntensity = pose.headlightGlow;

    if (steeringWheelPivot) {
      steeringWheelPivot.rotation.z = -pose.steerY * 1.9;
    }
    if (redBeaconMat && blueBeaconMat) {
      redBeaconMat.emissiveIntensity = pose.sirenPhase > 0 ? 1.8 : 0.15;
      blueBeaconMat.emissiveIntensity = pose.sirenPhase <= 0 ? 1.8 : 0.15;
    }
    if (ladderPivot) {
      ladderPivot.rotation.x = pose.ladderPitchX;
    }
    if (stopArmPivot) {
      stopArmPivot.rotation.y = pose.stopArmYawY;
    }
    for (let i = 0; i < exhaustPuffs.length; i += 1) {
      const puff = exhaustPuffs[i];
      const sc = 0.25 + pose.exhaustPulse * 1.1;
      puff.scale.setScalar(sc);
      puff.position.z = -spec.bodyL * 0.5 - 0.18 - pose.exhaustPulse * 0.28;
    }
  };

  const setDoorAngles = (leftOpen01: number, rightOpen01: number): void => {
    const lClamped = Math.max(0, Math.min(1, leftOpen01));
    const rClamped = Math.max(0, Math.min(1, rightOpen01));
    leftDoorPivot.rotation.y = lClamped * CAR_MAX_DOOR_OPEN_RAD;
    rightDoorPivot.rotation.y = -rClamped * CAR_MAX_DOOR_OPEN_RAD;
  };

  return {
    characterId: id,
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot,
    shadowMesh,
    applyPose,
    setDoorAngles,
    dispose: t.dispose,
  };
}

/**
 * 10. Iconic Cambodian Motorized Tuk-Tuk (កង់បីខ្មែរ) — emerald-green & gold fringed awning canopy,
 * steerable single front wheel fork + round glowing lamp, twin rear wheels, and swinging gold curtains.
 */
function buildKhmerTukTukRig(maxAnisotropy: number): PixarCarRig {
  const t = createTracker();
  const root = new THREE.Group();
  const shadowTex = t.tex(createOvalShadowTexture());
  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.55, 2.15)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  const chassisBaseY = 0.25;
  bodyPivot.position.y = chassisBaseY;
  motionGroup.add(bodyPivot);

  const emeraldMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0x059669, roughness: 0.34, metalness: 0.16, clearcoat: 0.62 })
  );
  const goldMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.32, metalness: 0.7 }));
  const crimsonMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.58 }));
  const seatMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72 }));
  const lampMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 1.0, roughness: 0.15 })
  );

  const seatAnchor = new THREE.Group();
  bodyPivot.add(seatAnchor);

  // Lower cab tub recessed so driver & passenger sit inside comfortably
  const floorBase = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.96, 0.18, 1.56)), emeraldMat);
  floorBase.position.set(0, 0.09, -0.08);
  floorBase.castShadow = true;
  bodyPivot.add(floorBase);
  const frontCowling = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.96, 0.42, 0.28)), emeraldMat);
  frontCowling.position.set(0, 0.21, 0.56);
  frontCowling.castShadow = true;
  bodyPivot.add(frontCowling);
  const rearWall = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.96, 0.46, 0.16)), emeraldMat);
  rearWall.position.set(0, 0.23, -0.78);
  bodyPivot.add(rearWall);

  // Driver front saddle seat & rear passenger plush bench
  const driverSeat = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.36, 0.18, 0.28)), seatMat);
  driverSeat.position.set(0, 0.24, 0.18);
  bodyPivot.add(driverSeat);
  const rearSeat = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.84, 0.26, 0.46)), seatMat);
  rearSeat.position.set(0, 0.28, -0.44);
  bodyPivot.add(rearSeat);
  const rearBackrest = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.84, 0.34, 0.08)), seatMat);
  rearBackrest.position.set(0, 0.48, -0.66);
  rearBackrest.rotation.x = -0.14;
  bodyPivot.add(rearBackrest);

  // Articulated gold-tipped steering handlebar column for Tuk-Tuk driver
  const steeringWheelPivot = new THREE.Group();
  steeringWheelPivot.position.set(0, 0.58, 0.44);
  const stem = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.024, 0.028, 0.34, 8)), goldMat);
  stem.position.set(0, -0.14, 0.04);
  stem.rotation.x = 0.25;
  steeringWheelPivot.add(stem);
  const handleBar = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 8)), goldMat);
  handleBar.rotation.z = Math.PI / 2;
  steeringWheelPivot.add(handleBar);
  const gripGeo = t.geo(new THREE.CylinderGeometry(0.028, 0.028, 0.1, 8));
  const gripL = new THREE.Mesh(gripGeo, crimsonMat);
  gripL.rotation.z = Math.PI / 2;
  gripL.position.x = -0.22;
  steeringWheelPivot.add(gripL);
  const gripR = gripL.clone();
  gripR.position.x = 0.22;
  steeringWheelPivot.add(gripR);
  bodyPivot.add(steeringWheelPivot);

  // Hinged side safety rails / boarding gates on Tuk-Tuk
  const leftGatePivot = new THREE.Group();
  leftGatePivot.position.set(-0.47, 0.18, 0.32);
  const gateBarGeo = t.geo(new THREE.BoxGeometry(0.045, 0.22, 0.58));
  const leftGateMesh = new THREE.Mesh(gateBarGeo, emeraldMat);
  leftGateMesh.position.set(0, 0.12, -0.29);
  leftGatePivot.add(leftGateMesh);
  const leftRail = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.055, 0.045, 0.58)), goldMat);
  leftRail.position.set(0, 0.24, -0.29);
  leftGatePivot.add(leftRail);
  bodyPivot.add(leftGatePivot);

  const rightGatePivot = new THREE.Group();
  rightGatePivot.position.set(0.47, 0.18, 0.32);
  const rightGateMesh = new THREE.Mesh(gateBarGeo, emeraldMat);
  rightGateMesh.position.set(0, 0.12, -0.29);
  rightGatePivot.add(rightGateMesh);
  const rightRail = leftRail.clone();
  rightGatePivot.add(rightRail);
  bodyPivot.add(rightGatePivot);

  // Gold front bumper guard + expressive mouth
  const guard = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.82, 0.1, 0.12)), goldMat);
  guard.position.set(0, 0.12, 0.72);
  bodyPivot.add(guard);
  const { mouthOpenMesh } = addBumperMouth(t, bodyPivot, 0.12, 0.79, 0.78);

  // Bright single round center headlight
  const headlamp = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16)), lampMat);
  headlamp.rotation.x = Math.PI / 2;
  headlamp.position.set(0, 0.32, 0.72);
  bodyPivot.add(headlamp);

  // 4 thin gold canopy posts supporting arched canopy roof
  const postGeo = t.geo(new THREE.CylinderGeometry(0.028, 0.028, 0.78, 8));
  const posts: [number, number][] = [
    [-0.44, 0.54],
    [0.44, 0.54],
    [-0.44, -0.78],
    [0.44, -0.78],
  ];
  for (const [px, pz] of posts) {
    const p = new THREE.Mesh(postGeo, goldMat);
    p.position.set(px, 0.82, pz);
    bodyPivot.add(p);
  }

  // Sculpted green & gold canopy awning
  const canopy = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.12, 0.18, 1.62)), emeraldMat);
  canopy.position.set(0, 1.24, -0.1);
  canopy.castShadow = true;
  bodyPivot.add(canopy);
  const crest = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.16, 0.06, 1.66)), goldMat);
  crest.position.set(0, 1.32, -0.1);
  bodyPivot.add(crest);

  // Swaying crimson-gold side curtains
  const curtainGeo = t.geo(new THREE.BoxGeometry(0.04, 0.24, 1.26));
  const leftCurtain = new THREE.Mesh(curtainGeo, crimsonMat);
  leftCurtain.position.set(-0.52, 1.04, -0.12);
  bodyPivot.add(leftCurtain);
  const rightCurtain = new THREE.Mesh(curtainGeo, crimsonMat);
  rightCurtain.position.set(0.52, 1.04, -0.12);
  bodyPivot.add(rightCurtain);

  // Expressive windshield frame + eyes
  const shield = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.88, 0.44, 0.06)), emeraldMat);
  shield.position.set(0, 0.64, 0.62);
  bodyPivot.add(shield);
  const { leftEyePivot, rightEyePivot, leftEyeBaseX, rightEyeBaseX } = addWindshieldEyes(
    t,
    bodyPivot,
    0.66,
    0.665,
    0,
    "#047857",
    "#34d399",
    maxAnisotropy,
    0.88
  );

  // 3 Articulated Wheels: steerable single front wheel + twin rear wheels
  const frontWheel = createWheelAssembly(t, 0.23, 0.16, 0xfacc15);
  frontWheel.steerPivot.position.set(0, 0.23, 0.72);
  motionGroup.add(frontWheel.steerPivot);

  const rearLeft = createWheelAssembly(t, 0.24, 0.18, 0xfacc15);
  rearLeft.steerPivot.position.set(-0.52, 0.24, -0.58);
  motionGroup.add(rearLeft.steerPivot);

  const rearRight = createWheelAssembly(t, 0.24, 0.18, 0xfacc15);
  rearRight.steerPivot.position.set(0.52, 0.24, -0.58);
  motionGroup.add(rearRight.steerPivot);

  const applyPose = (pose: VehiclePose): void => {
    motionGroup.position.z = pose.forwardOffset;
    bodyPivot.position.y = chassisBaseY + pose.bodyYOffset;
    bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ * 1.2);
    bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);

    frontWheel.steerPivot.rotation.y = pose.steerY * 1.25;
    steeringWheelPivot.rotation.y = pose.steerY * 1.15;
    frontWheel.spinPivot.rotation.x = pose.wheelSpinX;
    rearLeft.spinPivot.rotation.x = pose.wheelSpinX;
    rearRight.spinPivot.rotation.x = pose.wheelSpinX;

    leftEyePivot.scale.y = pose.eyeScaleY;
    rightEyePivot.scale.y = pose.eyeScaleY;
    leftEyePivot.position.x = leftEyeBaseX + pose.eyeLookX;
    rightEyePivot.position.x = rightEyeBaseX + pose.eyeLookX;

    mouthOpenMesh.visible = pose.mouthOpen > 0.08;
    mouthOpenMesh.scale.y = Math.max(0.15, pose.mouthOpen * 1.1);
    lampMat.emissiveIntensity = pose.headlightGlow;

    leftCurtain.rotation.z = pose.accessorySway;
    rightCurtain.rotation.z = -pose.accessorySway;
  };

  const setDoorAngles = (leftOpen01: number, rightOpen01: number): void => {
    const lClamped = Math.max(0, Math.min(1, leftOpen01));
    const rClamped = Math.max(0, Math.min(1, rightOpen01));
    leftGatePivot.rotation.y = lClamped * CAR_MAX_DOOR_OPEN_RAD;
    rightGatePivot.rotation.y = -rClamped * CAR_MAX_DOOR_OPEN_RAD;
  };

  return {
    characterId: "car_tuktuk_khmer",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot,
    shadowMesh,
    applyPose,
    setDoorAngles,
    dispose: t.dispose,
  };
}

export function buildPixarCarRigById(
  id: Story3DVehicleCharacterId,
  maxAnisotropy = 4
): PixarCarRig {
  if (isMilitaryVehicleId(id)) {
    return buildPixarMilitaryRigById(id, maxAnisotropy);
  }
  if (isAircraftVehicleId(id)) {
    return buildPixarAircraftRigById(id, maxAnisotropy);
  }
  if (isRideVehicleId(id)) {
    return buildPixarRideRigById(id);
  }
  if (id === "car_tuktuk_khmer") {
    return buildKhmerTukTukRig(maxAnisotropy);
  }
  return buildStandardCarRig(id, maxAnisotropy);
}
