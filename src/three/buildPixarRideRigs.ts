import * as THREE from "three";
import type { Story3DVehicleCharacterId, VehiclePose } from "../utils/story3dVehicles";
import type { PixarCarRig } from "./buildPixarCarRigs";

export type RideVehicleId =
  | "moto_scooter_mint"
  | "moto_sport_red"
  | "bike_city_amber"
  | "boat_khmer_wooden"
  | "boat_speedboat_blue";

export function isRideVehicleId(id: Story3DVehicleCharacterId): id is RideVehicleId {
  return (
    id === "moto_scooter_mint" ||
    id === "moto_sport_red" ||
    id === "bike_city_amber" ||
    id === "boat_khmer_wooden" ||
    id === "boat_speedboat_blue"
  );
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

function createShadowTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
    grad.addColorStop(0, "rgba(10, 14, 20, 0.52)");
    grad.addColorStop(0.6, "rgba(10, 14, 20, 0.2)");
    grad.addColorStop(1, "rgba(10, 14, 20, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWaterRippleTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
    grad.addColorStop(0, "rgba(14, 165, 233, 0.34)");
    grad.addColorStop(0.55, "rgba(56, 189, 248, 0.16)");
    grad.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(224, 242, 254, 0.65)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(128, 128, 72, 102, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(186, 230, 253, 0.42)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(128, 128, 92, 118, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildSpokedWheel(
  t: Tracker,
  radius: number,
  tube: number,
  rimColor: number,
  tireColor = 0x1a1e26,
  spokeCount = 6
): THREE.Group {
  const spin = new THREE.Group();
  const tireMat = t.mat(new THREE.MeshStandardMaterial({ color: tireColor, roughness: 0.88, metalness: 0.04 }));
  const rimMat = t.mat(new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.22, metalness: 0.88 }));

  const tire = new THREE.Mesh(t.geo(new THREE.TorusGeometry(radius, tube, 10, 24)), tireMat);
  tire.rotation.y = Math.PI / 2;
  tire.castShadow = true;
  spin.add(tire);

  const rim = new THREE.Mesh(t.geo(new THREE.TorusGeometry(radius - tube * 0.62, tube * 0.3, 8, 22)), rimMat);
  rim.rotation.y = Math.PI / 2;
  spin.add(rim);

  const spokeGeo = t.geo(new THREE.CylinderGeometry(0.011, 0.011, radius * 1.82, 6));
  for (let i = 0; i < spokeCount; i += 1) {
    const spoke = new THREE.Mesh(spokeGeo, rimMat);
    spoke.rotation.x = (i / spokeCount) * Math.PI;
    spin.add(spoke);
  }

  const hub = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.055, 0.055, tube * 1.9, 10)), rimMat);
  hub.rotation.z = Math.PI / 2;
  spin.add(hub);

  return spin;
}

function buildScooterMotoRig(): PixarCarRig {
  const t = createTracker();
  const root = new THREE.Group();

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: t.tex(createShadowTex()), transparent: true, depthWrite: false, opacity: 0.7 })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(0.95, 1.9)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  const wheelR = 0.23;
  bodyPivot.position.y = 0.02;
  motionGroup.add(bodyPivot);

  const seatAnchor = new THREE.Group();
  bodyPivot.add(seatAnchor);

  const mintMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0x2dd4bf, roughness: 0.28, metalness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.16 })
  );
  const creamMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0xfef3c7, roughness: 0.35, metalness: 0.08, clearcoat: 0.45 })
  );
  const chromeMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 }));
  const seatMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.72, metalness: 0.04 }));
  const darkMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.78 }));
  const lampMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 1.0, roughness: 0.12 })
  );
  const tailMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xfca5a5, emissive: 0xdc2626, emissiveIntensity: 0.85, roughness: 0.2 })
  );

  // Rear sculpted scooter body shell + floorboard
  const rearShell = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.46, 0.3, 0.78)), mintMat);
  rearShell.position.set(0, 0.4, -0.32);
  rearShell.castShadow = true;
  bodyPivot.add(rearShell);

  const sidePodGeo = t.geo(new THREE.SphereGeometry(0.18, 12, 10));
  for (const sx of [-1, 1]) {
    const pod = new THREE.Mesh(sidePodGeo, mintMat);
    pod.scale.set(0.68, 0.85, 1.9);
    pod.position.set(sx * 0.19, 0.4, -0.32);
    pod.castShadow = true;
    bodyPivot.add(pod);
  }

  const floorBoard = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.36, 0.06, 0.56)), darkMat);
  floorBoard.position.set(0, 0.25, 0.16);
  bodyPivot.add(floorBoard);

  // Dual tan leather scooter saddle seat (driver + passenger)
  const saddle = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.34, 0.12, 0.82)), seatMat);
  saddle.position.set(0, 0.56, -0.26);
  saddle.castShadow = true;
  bodyPivot.add(saddle);

  // Tail brake light + chrome exhaust muffler
  const tail = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.16, 0.08, 0.05)), tailMat);
  tail.position.set(0, 0.44, -0.73);
  bodyPivot.add(tail);

  const exhaust = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.04, 0.046, 0.48, 10)), chromeMat);
  exhaust.rotation.x = Math.PI / 2 - 0.14;
  exhaust.position.set(0.24, 0.26, -0.46);
  bodyPivot.add(exhaust);

  // Cream front apron shield + mudguard
  const apron = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.38, 0.52, 0.16)), creamMat);
  apron.position.set(0, 0.5, 0.4);
  apron.rotation.x = -0.2;
  apron.castShadow = true;
  bodyPivot.add(apron);

  // Steering Fork + Handlebar + Headlight + Mirrors + Woven Flower Basket
  const steerPivot = new THREE.Group();
  steerPivot.position.set(0, 0.46, 0.46);
  bodyPivot.add(steerPivot);

  const forkStem = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.032, 0.038, 0.46, 10)), chromeMat);
  forkStem.position.set(0, 0.18, -0.02);
  forkStem.rotation.x = -0.18;
  steerPivot.add(forkStem);

  const steeringWheelPivot = new THREE.Group();
  steeringWheelPivot.position.set(0, 0.36, -0.06);
  steerPivot.add(steeringWheelPivot);

  const hBar = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.022, 0.022, 0.58, 10)), chromeMat);
  hBar.rotation.z = Math.PI / 2;
  steeringWheelPivot.add(hBar);

  const gripMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.72 }));
  const gripGeo = t.geo(new THREE.CylinderGeometry(0.029, 0.029, 0.11, 8));
  for (const sx of [-1, 1]) {
    const grip = new THREE.Mesh(gripGeo, gripMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.x = sx * 0.27;
    steeringWheelPivot.add(grip);

    // Side mirror stalk + mirror disc
    const stalk = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 6)), chromeMat);
    stalk.position.set(sx * 0.2, 0.08, 0);
    stalk.rotation.z = -sx * 0.25;
    steeringWheelPivot.add(stalk);
    const mirror = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.045, 0.045, 0.018, 12)), chromeMat);
    mirror.rotation.x = Math.PI / 2;
    mirror.position.set(sx * 0.23, 0.16, 0);
    steeringWheelPivot.add(mirror);
  }

  // Round glowing headlight
  const headlamp = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.095, 0.095, 0.09, 16)), lampMat);
  headlamp.rotation.x = Math.PI / 2;
  headlamp.position.set(0, 0.02, 0.09);
  steeringWheelPivot.add(headlamp);

  // Cute front woven basket with colorful blossoms
  const basketMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 }));
  const basket = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.28, 0.18, 0.2)), basketMat);
  basket.position.set(0, -0.14, 0.16);
  steeringWheelPivot.add(basket);
  const flowerColors = [0xf43f5e, 0xfbbf24, 0xf472b6, 0xfef08a];
  for (let i = 0; i < 4; i += 1) {
    const fl = new THREE.Mesh(
      t.geo(new THREE.SphereGeometry(0.042, 8, 8)),
      t.mat(new THREE.MeshStandardMaterial({ color: flowerColors[i], roughness: 0.6 }))
    );
    fl.position.set(-0.08 + i * 0.055, -0.04, 0.15 + (i % 2) * 0.03);
    steeringWheelPivot.add(fl);
  }

  // Front & rear spinning wheels
  const frontWheel = buildSpokedWheel(t, wheelR, 0.068, 0xe2e8f0);
  frontWheel.position.set(0, wheelR - 0.46, 0.08);
  steerPivot.add(frontWheel);

  const rearWheel = buildSpokedWheel(t, wheelR, 0.072, 0xe2e8f0);
  rearWheel.position.set(0, wheelR, -0.52);
  bodyPivot.add(rearWheel);

  const applyPose = (pose: VehiclePose): void => {
    motionGroup.position.z = pose.forwardOffset;
    bodyPivot.position.y = 0.02 + pose.bodyYOffset;
    bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
    bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
    steerPivot.rotation.y = pose.steerY * 1.15;
    frontWheel.rotation.x = pose.wheelSpinX;
    rearWheel.rotation.x = pose.wheelSpinX;
    lampMat.emissiveIntensity = pose.headlightGlow;
  };

  return {
    characterId: "moto_scooter_mint",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot,
    shadowMesh,
    applyPose,
    setDoorAngles: () => {},
    dispose: t.dispose,
  };
}

function buildSportMotoRig(): PixarCarRig {
  const t = createTracker();
  const root = new THREE.Group();

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: t.tex(createShadowTex()), transparent: true, depthWrite: false, opacity: 0.72 })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(0.95, 2.0)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.02;
  motionGroup.add(bodyPivot);

  const seatAnchor = new THREE.Group();
  bodyPivot.add(seatAnchor);

  const redMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.22, clearcoat: 0.92, clearcoatRoughness: 0.12 })
  );
  const carbonMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.52, metalness: 0.35 }));
  const goldMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.86 }));
  const visorMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.45, clearcoat: 1.0 })
  );
  const lampMat = t.mat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x93c5fd, emissiveIntensity: 1.25, roughness: 0.1 })
  );
  const puffMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.4 }));

  const wheelR = 0.25;

  // Sculpted sport chassis + fuel tank + aerodynamic fairing
  const chassis = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.32, 0.26, 0.86)), carbonMat);
  chassis.position.set(0, 0.36, -0.05);
  chassis.castShadow = true;
  bodyPivot.add(chassis);

  const tank = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.22, 14, 12)), redMat);
  tank.scale.set(0.92, 0.65, 1.35);
  tank.position.set(0, 0.56, 0.14);
  tank.castShadow = true;
  bodyPivot.add(tank);

  const frontCowl = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.38, 0.26, 0.38)), redMat);
  frontCowl.position.set(0, 0.58, 0.44);
  frontCowl.rotation.x = 0.22;
  frontCowl.castShadow = true;
  bodyPivot.add(frontCowl);

  const visor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.32, 0.18, 0.04)), visorMat);
  visor.position.set(0, 0.74, 0.44);
  visor.rotation.x = -0.58;
  bodyPivot.add(visor);

  // Twin aggressive LED headlights
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.11, 0.06, 0.05)), lampMat);
    eye.position.set(sx * 0.11, 0.58, 0.64);
    bodyPivot.add(eye);
  }

  // Stepped dual sport saddle (driver + elevated pillion)
  const riderSeat = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.26, 0.08, 0.38)), carbonMat);
  riderSeat.position.set(0, 0.58, -0.14);
  bodyPivot.add(riderSeat);
  const pillionTail = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.28, 0.12, 0.42)), redMat);
  pillionTail.position.set(0, 0.64, -0.48);
  pillionTail.rotation.x = -0.16;
  pillionTail.castShadow = true;
  bodyPivot.add(pillionTail);

  // Upturned racing exhaust pipe + animated puff
  const pipe = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.038, 0.048, 0.58, 10)), goldMat);
  pipe.rotation.x = Math.PI / 2 - 0.38;
  pipe.position.set(0.22, 0.34, -0.46);
  bodyPivot.add(pipe);
  const puff = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.08, 10, 8)), puffMat);
  puff.position.set(0.22, 0.44, -0.82);
  bodyPivot.add(puff);

  // Gold USD front fork + clip-on handlebars
  const steerPivot = new THREE.Group();
  steerPivot.position.set(0, 0.5, 0.48);
  bodyPivot.add(steerPivot);

  for (const sx of [-1, 1]) {
    const fork = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.025, 0.022, 0.48, 10)), goldMat);
    fork.position.set(sx * 0.11, -0.06, 0.04);
    fork.rotation.x = -0.32;
    steerPivot.add(fork);
  }

  const steeringWheelPivot = new THREE.Group();
  steeringWheelPivot.position.set(0, 0.28, -0.06);
  steerPivot.add(steeringWheelPivot);
  const bar = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8)), carbonMat);
  bar.rotation.z = Math.PI / 2;
  steeringWheelPivot.add(bar);

  const frontWheel = buildSpokedWheel(t, wheelR, 0.082, 0xfacc15, 0x111827, 5);
  frontWheel.position.set(0, wheelR - 0.5, 0.13);
  steerPivot.add(frontWheel);

  const rearWheel = buildSpokedWheel(t, wheelR, 0.095, 0xfacc15, 0x111827, 5);
  rearWheel.position.set(0, wheelR, -0.58);
  bodyPivot.add(rearWheel);

  const applyPose = (pose: VehiclePose): void => {
    motionGroup.position.z = pose.forwardOffset;
    bodyPivot.position.y = 0.02 + pose.bodyYOffset;
    bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
    bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
    steerPivot.rotation.y = pose.steerY * 1.1;
    frontWheel.rotation.x = pose.wheelSpinX;
    rearWheel.rotation.x = pose.wheelSpinX;
    lampMat.emissiveIntensity = pose.headlightGlow * 1.15;
    const sc = 0.2 + pose.exhaustPulse * 1.05;
    puff.scale.setScalar(sc);
    puff.position.z = -0.78 - pose.exhaustPulse * 0.25;
  };

  return {
    characterId: "moto_sport_red",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot,
    shadowMesh,
    applyPose,
    setDoorAngles: () => {},
    dispose: t.dispose,
  };
}

function buildCityBikeRig(): PixarCarRig {
  const t = createTracker();
  const root = new THREE.Group();

  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({ map: t.tex(createShadowTex()), transparent: true, depthWrite: false, opacity: 0.62 })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(0.76, 1.8)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.02;
  motionGroup.add(bodyPivot);

  const seatAnchor = new THREE.Group();
  bodyPivot.add(seatAnchor);

  const amberMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.2, clearcoat: 0.8 })
  );
  const chromeMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 }));
  const leatherMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 }));
  const basketMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.86 }));
  const bellMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.88 }));

  const wheelR = 0.28;
  const frontZ = 0.56;
  const rearZ = -0.54;

  // Classic tubular diamond frame
  const addTube = (a: [number, number, number], b: [number, number, number], r: number, mat: THREE.Material) => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = new THREE.Vector3().subVectors(vb, va);
    const len = dir.length();
    const mesh = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(r, r, len, 8)), mat);
    mesh.position.copy(va).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    bodyPivot.add(mesh);
  };

  const bb: [number, number, number] = [0, 0.28, -0.04];
  const seatTop: [number, number, number] = [0, 0.62, -0.16];
  const headBot: [number, number, number] = [0, 0.52, 0.38];
  const headTop: [number, number, number] = [0, 0.68, 0.34];

  addTube(bb, seatTop, 0.022, amberMat); // seat tube
  addTube(bb, headBot, 0.024, amberMat); // down tube
  addTube(seatTop, headTop, 0.02, amberMat); // top tube
  addTube(headBot, headTop, 0.026, amberMat); // head tube
  addTube(bb, [-0.06, wheelR, rearZ], 0.014, amberMat); // chainstays
  addTube(bb, [0.06, wheelR, rearZ], 0.014, amberMat);
  addTube(seatTop, [-0.06, wheelR, rearZ], 0.014, amberMat); // seatstays
  addTube(seatTop, [0.06, wheelR, rearZ], 0.014, amberMat);

  // Leather spring saddle + rear cargo rack cushion (passenger seat)
  const saddle = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.18, 0.06, 0.26)), leatherMat);
  saddle.position.set(0, 0.65, -0.16);
  saddle.castShadow = true;
  bodyPivot.add(saddle);

  const rearRack = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.22, 0.045, 0.38)), chromeMat);
  rearRack.position.set(0, 0.55, -0.56);
  bodyPivot.add(rearRack);
  const rackPad = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.2, 0.05, 0.3)), leatherMat);
  rackPad.position.set(0, 0.59, -0.56);
  bodyPivot.add(rackPad);

  // Spinning crankset & horizontal counter-rotated pedals!
  const crankPivot = new THREE.Group();
  crankPivot.position.set(0, 0.28, -0.04);
  bodyPivot.add(crankPivot);
  const chainring = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.085, 0.085, 0.015, 16)), chromeMat);
  chainring.rotation.z = Math.PI / 2;
  chainring.position.x = 0.06;
  crankPivot.add(chainring);

  const crankArmGeo = t.geo(new THREE.BoxGeometry(0.016, 0.14, 0.025));
  const pedalGeo = t.geo(new THREE.BoxGeometry(0.09, 0.024, 0.06));
  const darkMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 }));

  const leftCrank = new THREE.Mesh(crankArmGeo, chromeMat);
  leftCrank.position.set(-0.08, 0.06, 0);
  crankPivot.add(leftCrank);
  const leftPedal = new THREE.Mesh(pedalGeo, darkMat);
  leftPedal.position.set(-0.12, 0.12, 0);
  crankPivot.add(leftPedal);

  const rightCrank = new THREE.Mesh(crankArmGeo, chromeMat);
  rightCrank.position.set(0.08, -0.06, 0);
  crankPivot.add(rightCrank);
  const rightPedal = new THREE.Mesh(pedalGeo, darkMat);
  rightPedal.position.set(0.12, -0.12, 0);
  crankPivot.add(rightPedal);

  // Steering fork + curved handlebars + brass bell + wicker flower basket
  const steerPivot = new THREE.Group();
  steerPivot.position.set(0, 0.56, 0.37);
  bodyPivot.add(steerPivot);

  const stem = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.018, 0.02, 0.34, 8)), chromeMat);
  stem.position.set(0, 0.14, -0.02);
  stem.rotation.x = -0.2;
  steerPivot.add(stem);

  for (const sx of [-1, 1]) {
    const fork = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.013, 0.011, 0.36, 8)), amberMat);
    fork.position.set(sx * 0.055, -0.14, 0.09);
    fork.rotation.x = -0.5;
    steerPivot.add(fork);
  }

  const steeringWheelPivot = new THREE.Group();
  steeringWheelPivot.position.set(0, 0.3, -0.05);
  steerPivot.add(steeringWheelPivot);

  const bar = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.016, 0.016, 0.54, 8)), chromeMat);
  bar.rotation.z = Math.PI / 2;
  steeringWheelPivot.add(bar);
  const bell = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.032, 10, 8)), bellMat);
  bell.position.set(-0.14, 0.035, 0);
  steeringWheelPivot.add(bell);

  const basket = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.24, 0.16, 0.18)), basketMat);
  basket.position.set(0, -0.14, 0.16);
  steeringWheelPivot.add(basket);
  const blossom = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.05, 8, 8)),
    t.mat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.6 }))
  );
  blossom.position.set(-0.04, -0.04, 0.16);
  steeringWheelPivot.add(blossom);
  const blossom2 = new THREE.Mesh(
    t.geo(new THREE.SphereGeometry(0.046, 8, 8)),
    t.mat(new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.6 }))
  );
  blossom2.position.set(0.05, -0.04, 0.15);
  steeringWheelPivot.add(blossom2);

  // Thin spoked vintage bicycle wheels
  const frontWheel = buildSpokedWheel(t, wheelR, 0.032, 0xfef3c7, 0x262930, 8);
  frontWheel.position.set(0, wheelR - 0.56, frontZ - 0.37);
  steerPivot.add(frontWheel);

  const rearWheel = buildSpokedWheel(t, wheelR, 0.032, 0xfef3c7, 0x262930, 8);
  rearWheel.position.set(0, wheelR, rearZ);
  bodyPivot.add(rearWheel);

  const applyPose = (pose: VehiclePose): void => {
    motionGroup.position.z = pose.forwardOffset;
    bodyPivot.position.y = 0.02 + pose.bodyYOffset;
    bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
    bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
    steerPivot.rotation.y = pose.steerY * 1.15;
    frontWheel.rotation.x = pose.wheelSpinX;
    rearWheel.rotation.x = pose.wheelSpinX;
    crankPivot.rotation.x = pose.wheelSpinX;
    leftPedal.rotation.x = -pose.wheelSpinX;
    rightPedal.rotation.x = -pose.wheelSpinX;
  };

  return {
    characterId: "bike_city_amber",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot,
    shadowMesh,
    applyPose,
    setDoorAngles: () => {},
    dispose: t.dispose,
  };
}

function buildKhmerWoodenBoatRig(): PixarCarRig {
  const t = createTracker();
  const root = new THREE.Group();

  // Animated water ripple halo right beneath the wooden boat
  const rippleMat = t.mat(
    new THREE.MeshBasicMaterial({ map: t.tex(createWaterRippleTex()), transparent: true, depthWrite: false, opacity: 0.85 })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.75, 3.0)), rippleMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.018;
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.04;
  motionGroup.add(bodyPivot);

  const seatAnchor = new THREE.Group();
  bodyPivot.add(seatAnchor);

  const teakMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.68, metalness: 0.05 }));
  const darkWoodMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.78 }));
  const goldMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.82 }));
  const redTrimMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 }));
  const oarMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.6 }));

  // Hollow wooden hull: flat planked floor + flared gunwale side walls + curved bow & stern
  const hullFloor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.68, 0.08, 1.84)), darkWoodMat);
  hullFloor.position.set(0, 0.06, 0);
  hullFloor.receiveShadow = true;
  hullFloor.castShadow = true;
  bodyPivot.add(hullFloor);

  const sideGeo = t.geo(new THREE.BoxGeometry(0.08, 0.28, 1.82));
  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(sideGeo, teakMat);
    sideWall.position.set(sx * 0.38, 0.18, 0);
    sideWall.rotation.z = -sx * 0.26;
    sideWall.castShadow = true;
    bodyPivot.add(sideWall);

    // Painted crimson-gold top gunwale stripe
    const trim = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.095, 0.05, 1.86)), redTrimMat);
    trim.position.set(sx * 0.415, 0.32, 0);
    bodyPivot.add(trim);
  }

  // Sculpted gracefully upturned Khmer prow (front +Z) & stern (back -Z)
  const buildEnd = (zSign: 1 | -1) => {
    const end = new THREE.Group();
    end.position.set(0, 0.1, zSign * 0.9);
    const nose = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.42, 0.56, 4)), teakMat);
    nose.rotation.y = Math.PI / 4;
    nose.rotation.x = zSign * (Math.PI / 2 - 0.35);
    nose.position.set(0, 0.12, zSign * 0.18);
    nose.castShadow = true;
    end.add(nose);
    const finial = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.065, 0.28, 8)), goldMat);
    finial.position.set(0, 0.42, zSign * 0.42);
    finial.rotation.x = zSign * 0.28;
    end.add(finial);
    bodyPivot.add(end);
  };
  buildEnd(1);
  buildEnd(-1);

  // Two interior wooden thwart benches (center rower + forward bow passenger)
  const benchGeo = t.geo(new THREE.BoxGeometry(0.76, 0.06, 0.28));
  const centerBench = new THREE.Mesh(benchGeo, teakMat);
  centerBench.position.set(0, 0.22, -0.1);
  bodyPivot.add(centerBench);
  const bowBench = new THREE.Mesh(benchGeo, teakMat);
  bowBench.position.set(0, 0.22, 0.5);
  bodyPivot.add(bowBench);

  // Articulated Twin Wooden Oars/Paddles anchored at oarlocks
  const buildOar = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.44, 0.34, 0.02);
    const lock = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 8)), goldMat);
    pivot.add(lock);

    const shaft = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.02, 0.022, 1.05, 8)), oarMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(side * 0.28, -0.06, 0);
    shaft.rotation.y = side * 0.1;
    pivot.add(shaft);

    const blade = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.32, 0.022, 0.13)), redTrimMat);
    blade.position.set(side * 0.72, -0.14, 0);
    blade.rotation.z = -side * 0.35;
    pivot.add(blade);
    bodyPivot.add(pivot);
    return pivot;
  };

  const leftOarPivot = buildOar(-1);
  const rightOarPivot = buildOar(1);

  const applyPose = (pose: VehiclePose): void => {
    motionGroup.position.z = pose.forwardOffset;
    bodyPivot.position.y = 0.04 + pose.bodyYOffset;
    bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
    bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);

    // Smooth figure-8 rowing sweep!
    const sweep = pose.accessorySway;
    const dip = Math.cos(sweep * 2.2) * 0.22;
    leftOarPivot.rotation.y = -sweep * 0.85;
    leftOarPivot.rotation.z = 0.22 + dip;
    rightOarPivot.rotation.y = sweep * 0.85;
    rightOarPivot.rotation.z = -0.22 - dip;

    const rippleScale = 0.96 + pose.exhaustPulse * 0.12;
    shadowMesh.scale.set(rippleScale, rippleScale, 1);
    rippleMat.opacity = 0.62 + pose.exhaustPulse * 0.26;
  };

  return {
    characterId: "boat_khmer_wooden",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot: null,
    shadowMesh,
    applyPose,
    setDoorAngles: () => {},
    dispose: t.dispose,
  };
}

function buildSpeedboatRig(): PixarCarRig {
  const t = createTracker();
  const root = new THREE.Group();

  const rippleMat = t.mat(
    new THREE.MeshBasicMaterial({ map: t.tex(createWaterRippleTex()), transparent: true, depthWrite: false, opacity: 0.9 })
  );
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(1.9, 3.1)), rippleMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.018;
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.04;
  motionGroup.add(bodyPivot);

  const seatAnchor = new THREE.Group();
  bodyPivot.add(seatAnchor);

  const blueMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0x0284c7, roughness: 0.22, metalness: 0.18, clearcoat: 0.9, clearcoatRoughness: 0.12 })
  );
  const whiteMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.1, clearcoat: 0.8 })
  );
  const creamSeatMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 }));
  const darkMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.35 }));
  const glassMat = t.mat(
    new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.36, clearcoat: 1.0, depthWrite: false, side: THREE.DoubleSide })
  );
  const foamMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.65 }));

  // Sleek V-hull base + white deck + tapered bow nose
  const hullFloor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.96, 0.22, 1.88)), blueMat);
  hullFloor.position.set(0, 0.12, -0.08);
  hullFloor.castShadow = true;
  bodyPivot.add(hullFloor);

  const bow = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.68, 0.74, 4)), blueMat);
  bow.rotation.y = Math.PI / 4;
  bow.rotation.x = Math.PI / 2;
  bow.scale.set(1, 1, 0.42);
  bow.position.set(0, 0.18, 1.18);
  bow.castShadow = true;
  bodyPivot.add(bow);

  const sideGeo = t.geo(new THREE.BoxGeometry(0.1, 0.26, 1.72));
  for (const sx of [-1, 1]) {
    const gunwale = new THREE.Mesh(sideGeo, whiteMat);
    gunwale.position.set(sx * 0.47, 0.28, -0.1);
    gunwale.castShadow = true;
    bodyPivot.add(gunwale);
  }
  const bowDeck = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.94, 0.08, 0.56)), whiteMat);
  bowDeck.position.set(0, 0.32, 0.66);
  bodyPivot.add(bowDeck);

  // Wrap-around clear sport windshield
  const windshield = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.88, 0.26, 0.05)), glassMat);
  windshield.position.set(0, 0.46, 0.44);
  windshield.rotation.x = -0.36;
  bodyPivot.add(windshield);

  // Captain & passenger leather seats
  for (const sx of [-1, 1]) {
    const seat = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.32, 0.12, 0.32)), creamSeatMat);
    seat.position.set(sx * 0.24, 0.26, 0.04);
    bodyPivot.add(seat);
    const back = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.32, 0.3, 0.08)), creamSeatMat);
    back.position.set(sx * 0.24, 0.42, -0.1);
    back.rotation.x = -0.14;
    bodyPivot.add(back);
  }

  // Captain steering wheel
  const steeringWheelPivot = new THREE.Group();
  steeringWheelPivot.position.set(-0.24, 0.44, 0.36);
  steeringWheelPivot.rotation.x = -0.45;
  steeringWheelPivot.add(new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.095, 0.018, 8, 16)), darkMat));
  steeringWheelPivot.add(new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.18, 0.02, 0.02)), whiteMat));
  bodyPivot.add(steeringWheelPivot);

  // Outboard motor & spinning 3-blade propeller at stern
  const motor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.24, 0.34, 0.24)), darkMat);
  motor.position.set(0, 0.34, -1.12);
  bodyPivot.add(motor);
  const propPivot = new THREE.Group();
  propPivot.position.set(0, 0.1, -1.24);
  const bladeGeo = t.geo(new THREE.BoxGeometry(0.18, 0.04, 0.02));
  const b1 = new THREE.Mesh(bladeGeo, whiteMat);
  propPivot.add(b1);
  const b2 = b1.clone();
  b2.rotation.z = Math.PI / 2;
  propPivot.add(b2);
  bodyPivot.add(propPivot);

  // Foamy white wake trail spheres
  const foamPuffs: THREE.Mesh[] = [];
  const foamGeo = t.geo(new THREE.SphereGeometry(0.11, 8, 8));
  for (const fx of [-0.22, 0, 0.22]) {
    const puff = new THREE.Mesh(foamGeo, foamMat);
    puff.position.set(fx, 0.04, -1.32);
    bodyPivot.add(puff);
    foamPuffs.push(puff);
  }

  const applyPose = (pose: VehiclePose): void => {
    motionGroup.position.z = pose.forwardOffset;
    bodyPivot.position.y = 0.04 + pose.bodyYOffset;
    bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
    bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);
    steeringWheelPivot.rotation.z = -pose.steerY * 1.85;
    propPivot.rotation.z = pose.wheelSpinX;
    for (let i = 0; i < foamPuffs.length; i += 1) {
      const p = foamPuffs[i];
      const sc = 0.55 + pose.exhaustPulse * 0.85;
      p.scale.set(sc, sc * 0.45, sc * 1.4);
      p.position.z = -1.28 - pose.exhaustPulse * 0.28;
    }
  };

  return {
    characterId: "boat_speedboat_blue",
    root,
    motionGroup,
    bodyPivot,
    seatAnchor,
    steeringWheelPivot,
    shadowMesh,
    applyPose,
    setDoorAngles: () => {},
    dispose: t.dispose,
  };
}

export function buildPixarRideRigById(id: RideVehicleId): PixarCarRig {
  switch (id) {
    case "moto_scooter_mint":
      return buildScooterMotoRig();
    case "moto_sport_red":
      return buildSportMotoRig();
    case "bike_city_amber":
      return buildCityBikeRig();
    case "boat_khmer_wooden":
      return buildKhmerWoodenBoatRig();
    case "boat_speedboat_blue":
      return buildSpeedboatRig();
  }
}
