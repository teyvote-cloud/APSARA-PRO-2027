import * as THREE from "three";
import type { Story3DVehicleCharacterId, VehiclePose } from "../utils/story3dVehicles";
import { isAircraftVehicleId } from "../utils/story3dVehicles";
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
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, "rgba(10, 14, 20, 0.56)");
    grad.addColorStop(0.58, "rgba(10, 14, 20, 0.25)");
    grad.addColorStop(1, "rgba(10, 14, 20, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBalloonStripeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const colors = ["#ef4444", "#f59e0b", "#fef08a", "#14b8a6", "#3b82f6", "#a855f7", "#ec4899", "#fb923c"];
    const w = canvas.width / colors.length;
    colors.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.fillRect(idx * w, 0, w + 1, canvas.height);
    });
    // Decorative gold horizontal belt bands
    ctx.fillStyle = "#fde047";
    ctx.fillRect(0, 108, canvas.width, 14);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 124, canvas.width, 8);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(0, 134, canvas.width, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

function createWickerTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#92400e";
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 12) {
      for (let x = 0; x < 128; x += 16) {
        ctx.fillStyle = (Math.floor(x / 16) + Math.floor(y / 12)) % 2 === 0 ? "#b45309" : "#78350f";
        ctx.fillRect(x + 1, y + 1, 14, 10);
        ctx.fillStyle = "rgba(253, 224, 71, 0.14)";
        ctx.fillRect(x + 2, y + 2, 12, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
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
    for (let r = 36; r <= 122; r += 26) {
      ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - r / 138) * 0.65})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(128, 128, r * 0.92, r * 0.96, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLandingWheel(t: Tracker, radius = 0.11, width = 0.06): THREE.Group {
  const g = new THREE.Group();
  const tireMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85 }));
  const rimMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.72, roughness: 0.25 }));
  const tire = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(radius, radius, width, 16)), tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  g.add(tire);
  const rim = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.01, 12)), rimMat);
  rim.rotation.z = Math.PI / 2;
  g.add(rim);
  return g;
}

function createNavLight(t: Tracker, color: number, radius = 0.045): { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial } {
  const mat = t.mat(
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.4,
      roughness: 0.18,
    })
  );
  const mesh = new THREE.Mesh(t.geo(new THREE.SphereGeometry(radius, 10, 10)), mat);
  return { mesh, mat };
}

function createPropeller(
  t: Tracker,
  bladeRadius: number,
  blades: number,
  bladeColor: number,
  tipColor: number,
  spinnerColor: number
): THREE.Group {
  const g = new THREE.Group();
  const bladeMat = t.mat(new THREE.MeshStandardMaterial({ color: bladeColor, roughness: 0.35, metalness: 0.35 }));
  const tipMat = t.mat(new THREE.MeshStandardMaterial({ color: tipColor, roughness: 0.3 }));
  const spinnerMat = t.mat(new THREE.MeshPhysicalMaterial({ color: spinnerColor, roughness: 0.22, metalness: 0.65, clearcoat: 0.6 }));

  const hub = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.085, 0.22, 16)), spinnerMat);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.08;
  g.add(hub);

  for (let i = 0; i < blades; i += 1) {
    const angle = (i / blades) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.z = angle;
    const blade = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.08, bladeRadius, 0.018)), bladeMat);
    blade.position.y = bladeRadius * 0.52;
    blade.rotation.y = 0.18;
    pivot.add(blade);
    const tip = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.082, bladeRadius * 0.16, 0.02)), tipMat);
    tip.position.y = bladeRadius * 0.94;
    tip.rotation.y = 0.18;
    pivot.add(tip);
    g.add(pivot);
  }

  // Translucent spin-blur disc
  const blurMat = t.mat(
    new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const blur = new THREE.Mesh(t.geo(new THREE.CircleGeometry(bladeRadius * 0.98, 24)), blurMat);
  g.add(blur);

  return g;
}

function createFlightYoke(t: Tracker, color = 0x1e293b): THREE.Group {
  const g = new THREE.Group();
  const mat = t.mat(new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.3 }));
  const stem = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.02, 0.024, 0.22, 8)), mat);
  stem.position.y = -0.09;
  g.add(stem);
  const bar = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.28, 0.036, 0.036)), mat);
  g.add(bar);
  const gripL = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8)), mat);
  gripL.position.set(-0.13, 0.05, 0);
  g.add(gripL);
  const gripR = gripL.clone();
  gripR.position.x = 0.13;
  g.add(gripR);
  return g;
}

function updateAircraftShadow(
  shadowMesh: THREE.Mesh,
  shadowMat: THREE.MeshBasicMaterial,
  baseScale: number,
  bodyYOffset: number
): void {
  const alt = Math.max(0, bodyYOffset);
  const spread = 1 + alt * 0.22;
  shadowMesh.scale.setScalar(baseScale * spread);
  shadowMat.opacity = Math.max(0.18, 0.72 - alt * 0.26);
}

/**
 * Builds stylized Pixar-quality composite 3D aircraft rigs with spinning propellers/rotors/turbines,
 * blinking navigation lights, glowing afterburners/burners, hinged doors/canopies/ramps, and airborne shadow fading.
 */
export function buildPixarAircraftRigById(
  id: Story3DVehicleCharacterId,
  maxAnisotropy = 4
): PixarCarRig {
  if (!isAircraftVehicleId(id)) {
    throw new Error(`Expected aircraft vehicle id, got: ${id}`);
  }

  const t = createTracker();
  const root = new THREE.Group();
  const shadowTex = t.tex(createOvalShadowTexture());
  const shadowMat = t.mat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  const shadowW = id === "plane_cargo_green" || id === "plane_passenger_white" ? 3.2 : 2.5;
  const shadowL = id === "plane_cargo_green" || id === "plane_passenger_white" ? 3.1 : 2.7;
  const shadowMesh = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(shadowW, shadowL)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  const motionGroup = new THREE.Group();
  root.add(motionGroup);

  const bodyPivot = new THREE.Group();
  const chassisBaseY = id === "balloon_hot_air" ? 0.04 : id === "plane_seaplane_yellow" ? 0.44 : id === "drone_evtol_cyan" ? 0.34 : 0.42;
  bodyPivot.position.y = chassisBaseY;
  motionGroup.add(bodyPivot);

  const seatAnchor = new THREE.Group();
  bodyPivot.add(seatAnchor);

  // Common materials
  const glassMat = t.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      clearcoat: 1.0,
    })
  );
  const darkMetalMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.65 }));
  const silverMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.78 }));
  const seatMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.72 }));

  const spinners: THREE.Object3D[] = [];
  const spinAxes: Array<"x" | "y" | "z"> = [];
  const burnCones: THREE.Mesh[] = [];
  const beaconMats: THREE.MeshStandardMaterial[] = [];
  const navMats: THREE.MeshStandardMaterial[] = [];
  const landingLampMats: THREE.MeshStandardMaterial[] = [];
  let tailRotor: THREE.Object3D | null = null;
  let rippleRing: THREE.Mesh | null = null;
  let leftDoorPivot: THREE.Group | null = null;
  let rightDoorPivot: THREE.Group | null = null;
  let canopyPivot: THREE.Group | null = null;
  let rampPivot: THREE.Group | null = null;
  let steeringWheelPivot: THREE.Group | null = null;

  const addSpinner = (obj: THREE.Object3D, axis: "x" | "y" | "z") => {
    spinners.push(obj);
    spinAxes.push(axis);
  };

  if (id === "plane_passenger_white" || id === "plane_private_gold") {
    const isPrivate = id === "plane_private_gold";
    const bodyCol = isPrivate ? 0xf5e1a4 : 0xf8fafc;
    const accentCol = isPrivate ? 0x1e293b : 0x1d4ed8;
    const trimCol = isPrivate ? 0xd97706 : 0xfacc15;
    const fuselageMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: bodyCol, roughness: 0.2, metalness: isPrivate ? 0.35 : 0.1, clearcoat: 0.85 })
    );
    const accentMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: accentCol, roughness: 0.28, metalness: 0.22, clearcoat: 0.75 })
    );
    const trimMat = t.mat(new THREE.MeshStandardMaterial({ color: trimCol, roughness: 0.26, metalness: 0.65 }));

    const fLen = isPrivate ? 2.45 : 2.85;
    const fRad = isPrivate ? 0.36 : 0.44;
    const hull = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(fRad, fRad * 0.94, fLen, 24)), fuselageMat);
    hull.rotation.x = Math.PI / 2;
    hull.position.set(0, 0.38, -0.08);
    hull.castShadow = true;
    bodyPivot.add(hull);

    // Rounded aerodynamic nose cone & tail cone
    const nose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(fRad, 22, 16)), fuselageMat);
    nose.scale.set(1, 0.96, 1.48);
    nose.position.set(0, 0.36, fLen * 0.5 - 0.08);
    nose.castShadow = true;
    bodyPivot.add(nose);

    const tailCone = new THREE.Mesh(t.geo(new THREE.ConeGeometry(fRad * 0.94, 0.92, 22)), fuselageMat);
    tailCone.rotation.x = -Math.PI / 2;
    tailCone.position.set(0, 0.44, -fLen * 0.5 - 0.5);
    tailCone.castShadow = true;
    bodyPivot.add(tailCone);

    // Cheatline stripes
    const stripe = new THREE.Mesh(t.geo(new THREE.BoxGeometry(fRad * 2 + 0.02, 0.06, fLen)), accentMat);
    stripe.position.set(0, 0.32, -0.08);
    bodyPivot.add(stripe);
    const goldLine = new THREE.Mesh(t.geo(new THREE.BoxGeometry(fRad * 2 + 0.03, 0.025, fLen)), trimMat);
    goldLine.position.set(0, 0.365, -0.08);
    bodyPivot.add(goldLine);

    // Panoramic cockpit windshield
    const cockpitGlass = new THREE.Mesh(t.geo(new THREE.BoxGeometry(fRad * 1.48, 0.24, 0.46)), glassMat);
    cockpitGlass.position.set(0, 0.58, fLen * 0.5 - 0.05);
    cockpitGlass.rotation.x = 0.38;
    bodyPivot.add(cockpitGlass);

    // Pilot yoke & seats
    steeringWheelPivot = createFlightYoke(t);
    steeringWheelPivot.position.set(-0.18, 0.44, 0.72);
    bodyPivot.add(steeringWheelPivot);
    const pSeatL = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.24, 0.28, 0.24)), seatMat);
    pSeatL.position.set(-0.18, 0.28, 0.32);
    bodyPivot.add(pSeatL);
    const pSeatR = pSeatL.clone();
    pSeatR.position.x = 0.18;
    bodyPivot.add(pSeatR);

    // Warm glowing cabin windows
    const winMat = t.mat(
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.75, roughness: 0.2 })
    );
    const winCount = isPrivate ? 4 : 6;
    for (let i = 0; i < winCount; i += 1) {
      const wz = 0.65 - i * 0.32;
      for (const side of [-1, 1]) {
        const win = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 12)), winMat);
        win.rotation.z = Math.PI / 2;
        win.position.set(side * (fRad + 0.005), 0.44, wz);
        bodyPivot.add(win);
      }
    }

    // Swept wings with upturned winglets
    const wingSpan = isPrivate ? 1.6 : 2.15;
    for (const side of [-1, 1]) {
      const wingGroup = new THREE.Group();
      wingGroup.position.set(side * fRad * 0.85, 0.24, 0.05);
      wingGroup.rotation.y = side * -0.26;
      const wing = new THREE.Mesh(t.geo(new THREE.BoxGeometry(wingSpan, 0.07, 0.62)), fuselageMat);
      wing.position.set(side * wingSpan * 0.5, 0, -0.15);
      wing.castShadow = true;
      wingGroup.add(wing);

      const winglet = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.05, 0.36, 0.28)), accentMat);
      winglet.position.set(side * wingSpan, 0.16, -0.24);
      winglet.rotation.z = side * -0.22;
      wingGroup.add(winglet);

      const nav = createNavLight(t, side < 0 ? 0xef4444 : 0x22c55e, 0.05);
      nav.mesh.position.set(side * (wingSpan + 0.03), 0.02, -0.1);
      wingGroup.add(nav.mesh);
      navMats.push(nav.mat);
      bodyPivot.add(wingGroup);

      // Turbofan engines (under-wing for airliner, rear fuselage for private jet)
      const eng = new THREE.Group();
      if (isPrivate) {
        eng.position.set(side * 0.5, 0.56, -0.95);
      } else {
        eng.position.set(side * 0.98, 0.08, 0.2);
      }
      const nacelle = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.18, 0.16, 0.62, 18)), accentMat);
      nacelle.rotation.x = Math.PI / 2;
      nacelle.castShadow = true;
      eng.add(nacelle);
      const fan = createPropeller(t, 0.145, 6, 0x94a3b8, 0xe2e8f0, 0x1e293b);
      fan.position.z = 0.26;
      eng.add(fan);
      addSpinner(fan, "z");

      const jetConeMat = t.mat(
        new THREE.MeshBasicMaterial({ color: isPrivate ? 0xfde047 : 0x38bdf8, transparent: true, opacity: 0.55, depthWrite: false })
      );
      const cone = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.11, 0.68, 12)), jetConeMat);
      cone.rotation.x = -Math.PI / 2;
      cone.position.z = -0.58;
      eng.add(cone);
      burnCones.push(cone);
      bodyPivot.add(eng);
    }

    // Tall vertical tail fin & horizontal stabilizers
    const tailFin = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.08, 0.88, 0.68)), accentMat);
    tailFin.position.set(0, 0.98, -fLen * 0.5 - 0.35);
    tailFin.rotation.x = -0.28;
    tailFin.castShadow = true;
    bodyPivot.add(tailFin);
    const tailLogo = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.14, 0.14, 0.095, 14)), trimMat);
    tailLogo.rotation.z = Math.PI / 2;
    tailLogo.position.set(0, 1.0, -fLen * 0.5 - 0.38);
    bodyPivot.add(tailLogo);

    const hStab = new THREE.Mesh(t.geo(new THREE.BoxGeometry(isPrivate ? 1.15 : 1.38, 0.055, 0.36)), fuselageMat);
    hStab.position.set(0, isPrivate ? 1.32 : 0.64, -fLen * 0.5 - 0.48);
    bodyPivot.add(hStab);

    // Top strobe beacon + nose landing light
    const beacon = createNavLight(t, 0xef4444, 0.052);
    beacon.mesh.position.set(0, 0.84, 0.18);
    bodyPivot.add(beacon.mesh);
    beaconMats.push(beacon.mat);

    const landLamp = createNavLight(t, 0xfef9c3, 0.06);
    landLamp.mesh.position.set(0, 0.14, fLen * 0.5 + 0.36);
    bodyPivot.add(landLamp.mesh);
    landingLampMats.push(landLamp.mat);

    // Hinged boarding doors
    leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-fRad - 0.01, 0.24, 0.62);
    const doorMeshL = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.05, 0.44, 0.34)), accentMat);
    doorMeshL.position.set(0, 0.12, -0.17);
    leftDoorPivot.add(doorMeshL);
    bodyPivot.add(leftDoorPivot);

    rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(fRad + 0.01, 0.24, 0.62);
    const doorMeshR = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.05, 0.44, 0.34)), accentMat);
    doorMeshR.position.set(0, 0.12, -0.17);
    rightDoorPivot.add(doorMeshR);
    bodyPivot.add(rightDoorPivot);

    // Tricycle landing gear touching ground at y = 0
    const noseWheel = createLandingWheel(t, 0.11, 0.06);
    noseWheel.position.set(0, -chassisBaseY + 0.11, fLen * 0.38);
    bodyPivot.add(noseWheel);
    const noseStrut = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.028, 0.028, 0.32, 8)), silverMat);
    noseStrut.position.set(0, -0.16, fLen * 0.38);
    bodyPivot.add(noseStrut);
    for (const side of [-1, 1]) {
      const mw = createLandingWheel(t, 0.13, 0.08);
      mw.position.set(side * 0.56, -chassisBaseY + 0.13, -0.12);
      bodyPivot.add(mw);
      const strut = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.032, 0.032, 0.38, 8)), silverMat);
      strut.position.set(side * 0.56, -0.12, -0.12);
      bodyPivot.add(strut);
    }
  } else if (id === "plane_jet_fighter") {
    const slateMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: 0x3b4d66, roughness: 0.28, metalness: 0.58, clearcoat: 0.55 })
    );
    const orangeMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: 0xf97316, roughness: 0.3, metalness: 0.18, clearcoat: 0.7 })
    );

    // Sleek sculpted fuselage
    const hull = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.76, 0.42, 2.2)), slateMat);
    hull.position.set(0, 0.26, -0.12);
    hull.castShadow = true;
    bodyPivot.add(hull);

    const noseCone = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.38, 1.18, 18)), slateMat);
    noseCone.rotation.x = Math.PI / 2;
    noseCone.position.set(0, 0.24, 1.56);
    noseCone.castShadow = true;
    bodyPivot.add(noseCone);

    const noseTip = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.11, 0.32, 12)), orangeMat);
    noseTip.rotation.x = Math.PI / 2;
    noseTip.position.set(0, 0.24, 2.08);
    bodyPivot.add(noseTip);

    // Twin side air intakes
    for (const side of [-1, 1]) {
      const intake = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.24, 0.26, 0.92)), darkMetalMat);
      intake.position.set(side * 0.46, 0.22, 0.32);
      bodyPivot.add(intake);
    }

    // Delta swept wings + wingtip orange rails
    const deltaShape = new THREE.Shape();
    deltaShape.moveTo(0, 0.45);
    deltaShape.lineTo(1.75, -0.78);
    deltaShape.lineTo(1.75, -1.04);
    deltaShape.lineTo(0, -0.96);
    deltaShape.closePath();
    const wingGeo = t.geo(new THREE.ExtrudeGeometry(deltaShape, { depth: 0.06, bevelEnabled: false }));
    wingGeo.rotateX(Math.PI / 2);

    const rightWing = new THREE.Mesh(wingGeo, slateMat);
    rightWing.position.set(0, 0.26, -0.05);
    rightWing.castShadow = true;
    bodyPivot.add(rightWing);
    const leftWing = rightWing.clone();
    leftWing.scale.x = -1;
    bodyPivot.add(leftWing);

    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 10)), orangeMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(side * 1.76, 0.22, -0.75);
      bodyPivot.add(rail);
      const nav = createNavLight(t, side < 0 ? 0xef4444 : 0x22c55e, 0.042);
      nav.mesh.position.set(side * 1.78, 0.23, -0.38);
      bodyPivot.add(nav.mesh);
      navMats.push(nav.mat);

      // Twin angled vertical stabilizers
      const fin = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.06, 0.68, 0.64)), orangeMat);
      fin.position.set(side * 0.34, 0.72, -1.05);
      fin.rotation.z = side * -0.26;
      fin.rotation.x = -0.24;
      fin.castShadow = true;
      bodyPivot.add(fin);
    }

    // Opening bubble glass canopy!
    canopyPivot = new THREE.Group();
    canopyPivot.position.set(0, 0.48, 0.85);
    const canopy = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.32, 18, 14)), glassMat);
    canopy.scale.set(0.95, 0.82, 2.0);
    canopy.position.set(0, 0.06, -0.45);
    canopyPivot.add(canopy);
    bodyPivot.add(canopyPivot);

    // Control stick & pilot seat
    steeringWheelPivot = createFlightYoke(t, 0x0f172a);
    steeringWheelPivot.position.set(0, 0.36, 0.56);
    bodyPivot.add(steeringWheelPivot);
    const pSeat = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.32, 0.34, 0.28)), seatMat);
    pSeat.position.set(0, 0.26, 0.14);
    bodyPivot.add(pSeat);

    // Twin glowing afterburners!
    for (const side of [-1, 1]) {
      const nozzle = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.15, 0.17, 0.34, 14)), darkMetalMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(side * 0.19, 0.24, -1.32);
      bodyPivot.add(nozzle);

      const abMat = t.mat(
        new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.82, depthWrite: false })
      );
      const abCone = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.13, 0.96, 14)), abMat);
      abCone.rotation.x = -Math.PI / 2;
      abCone.position.set(side * 0.19, 0.24, -1.85);
      bodyPivot.add(abCone);
      burnCones.push(abCone);
    }

    const landLamp = createNavLight(t, 0xfef9c3, 0.048);
    landLamp.mesh.position.set(0, 0.04, 1.32);
    bodyPivot.add(landLamp.mesh);
    landingLampMats.push(landLamp.mat);

    const beacon = createNavLight(t, 0xef4444, 0.045);
    beacon.mesh.position.set(0, 0.54, -0.68);
    bodyPivot.add(beacon.mesh);
    beaconMats.push(beacon.mat);

    // Landing wheels
    const nw = createLandingWheel(t, 0.1, 0.055);
    nw.position.set(0, -chassisBaseY + 0.1, 0.96);
    bodyPivot.add(nw);
    for (const side of [-1, 1]) {
      const mw = createLandingWheel(t, 0.12, 0.07);
      mw.position.set(side * 0.48, -chassisBaseY + 0.12, -0.25);
      bodyPivot.add(mw);
    }
  } else if (id === "plane_propeller_red") {
    const redMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.26, metalness: 0.16, clearcoat: 0.78 })
    );
    const goldMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.65 }));
    const woodMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65 }));

    const hull = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.32, 0.2, 2.05, 18)), redMat);
    hull.rotation.x = Math.PI / 2;
    hull.position.set(0, 0.28, -0.05);
    hull.castShadow = true;
    bodyPivot.add(hull);

    // Classic radial nose cowl
    const cowl = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.34, 0.32, 0.28, 18)), goldMat);
    cowl.rotation.x = Math.PI / 2;
    cowl.position.set(0, 0.28, 0.96);
    bodyPivot.add(cowl);

    // Spinning front propeller
    const prop = createPropeller(t, 0.62, 2, 0x78350f, 0xfacc15, 0xfef08a);
    prop.position.set(0, 0.28, 1.16);
    bodyPivot.add(prop);
    addSpinner(prop, "z");

    // Biplane upper & lower wings with wooden struts!
    const lowWing = new THREE.Mesh(t.geo(new THREE.BoxGeometry(2.75, 0.06, 0.56)), redMat);
    lowWing.position.set(0, 0.18, 0.3);
    lowWing.castShadow = true;
    bodyPivot.add(lowWing);

    const highWing = new THREE.Mesh(t.geo(new THREE.BoxGeometry(2.95, 0.06, 0.58)), goldMat);
    highWing.position.set(0, 0.88, 0.36);
    highWing.castShadow = true;
    bodyPivot.add(highWing);

    for (const side of [-1, 1]) {
      for (const sx of [0.35, 1.05]) {
        const strut = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8)), woodMat);
        strut.position.set(side * sx, 0.53, 0.33);
        bodyPivot.add(strut);
      }
      const nav = createNavLight(t, side < 0 ? 0xef4444 : 0x22c55e, 0.042);
      nav.mesh.position.set(side * 1.48, 0.88, 0.42);
      bodyPivot.add(nav.mesh);
      navMats.push(nav.mat);
    }

    // Open leather cockpit rim & windshield
    const screen = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.42, 0.2, 0.04)), glassMat);
    screen.position.set(0, 0.62, 0.24);
    screen.rotation.x = -0.35;
    bodyPivot.add(screen);

    steeringWheelPivot = createFlightYoke(t, 0x78350f);
    steeringWheelPivot.position.set(0, 0.44, 0.14);
    bodyPivot.add(steeringWheelPivot);

    // Tail fin & stabilizer
    const fin = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.06, 0.56, 0.48)), redMat);
    fin.position.set(0, 0.54, -1.04);
    bodyPivot.add(fin);
    const hStab = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.12, 0.05, 0.32)), goldMat);
    hStab.position.set(0, 0.32, -1.04);
    bodyPivot.add(hStab);

    // Rear smoke puff plume
    const smokeMat = t.mat(new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.45, depthWrite: false }));
    const smoke = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.14, 10, 10)), smokeMat);
    smoke.position.set(0, 0.16, -1.35);
    bodyPivot.add(smoke);
    burnCones.push(smoke);

    // Vintage hinged side cockpit door
    leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-0.32, 0.26, 0.14);
    const door = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.04, 0.28, 0.34)), goldMat);
    door.position.set(0, 0.05, -0.17);
    leftDoorPivot.add(door);
    bodyPivot.add(leftDoorPivot);

    // Landing gear + tail wheel
    for (const side of [-1, 1]) {
      const mw = createLandingWheel(t, 0.15, 0.07);
      mw.position.set(side * 0.44, -chassisBaseY + 0.15, 0.5);
      bodyPivot.add(mw);
      const strut = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.028, 0.028, 0.48, 8)), darkMetalMat);
      strut.position.set(side * 0.32, -0.08, 0.5);
      strut.rotation.z = side * 0.35;
      bodyPivot.add(strut);
    }
    const tw = createLandingWheel(t, 0.07, 0.04);
    tw.position.set(0, -chassisBaseY + 0.07, -0.96);
    bodyPivot.add(tw);
  } else if (id === "plane_seaplane_yellow") {
    const yellowMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.12, clearcoat: 0.8 })
    );
    const tealMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: 0x0d9488, roughness: 0.28, metalness: 0.2, clearcoat: 0.7 })
    );

    const hull = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.86, 0.62, 1.95)), yellowMat);
    hull.position.set(0, 0.34, 0.02);
    hull.castShadow = true;
    bodyPivot.add(hull);
    const nose = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.28, 0.34, 0.42, 16)), tealMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.3, 1.15);
    bodyPivot.add(nose);
    const tailBoom = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.32, 1.15, 14)), yellowMat);
    tailBoom.rotation.x = -Math.PI / 2;
    tailBoom.position.set(0, 0.38, -1.48);
    bodyPivot.add(tailBoom);

    // High wing & struts
    const wing = new THREE.Mesh(t.geo(new THREE.BoxGeometry(3.2, 0.08, 0.66)), yellowMat);
    wing.position.set(0, 0.82, 0.14);
    wing.castShadow = true;
    bodyPivot.add(wing);

    for (const side of [-1, 1]) {
      const strut = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.026, 0.026, 0.78, 8)), silverMat);
      strut.position.set(side * 0.68, 0.48, 0.18);
      strut.rotation.z = side * -0.58;
      bodyPivot.add(strut);

      const nav = createNavLight(t, side < 0 ? 0xef4444 : 0x22c55e, 0.046);
      nav.mesh.position.set(side * 1.62, 0.84, 0.22);
      bodyPivot.add(nav.mesh);
      navMats.push(nav.mat);

      // Twin buoyant pontoon floats touching y = 0!
      const float = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.24, 0.2, 2.05)), tealMat);
      float.position.set(side * 0.56, -chassisBaseY + 0.11, 0.1);
      float.castShadow = true;
      bodyPivot.add(float);
      const floatTip = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.13, 0.38, 10)), yellowMat);
      floatTip.rotation.x = Math.PI / 2;
      floatTip.position.set(side * 0.56, -chassisBaseY + 0.12, 1.24);
      bodyPivot.add(floatTip);
      const fStrut = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.024, 0.024, 0.46, 8)), silverMat);
      fStrut.position.set(side * 0.48, -0.14, 0.26);
      fStrut.rotation.z = side * 0.26;
      bodyPivot.add(fStrut);
    }

    // Water ripple halo beneath floats
    const rippleTex = t.tex(createWaterRippleTexture());
    const rippleMat = t.mat(
      new THREE.MeshBasicMaterial({ map: rippleTex, transparent: true, opacity: 0.72, depthWrite: false })
    );
    rippleRing = new THREE.Mesh(t.geo(new THREE.PlaneGeometry(2.6, 2.6)), rippleMat);
    rippleRing.rotation.x = -Math.PI / 2;
    rippleRing.position.y = 0.02;
    root.add(rippleRing);

    const glass = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.76, 0.32, 0.5)), glassMat);
    glass.position.set(0, 0.58, 0.8);
    glass.rotation.x = 0.28;
    bodyPivot.add(glass);

    const prop = createPropeller(t, 0.58, 3, 0x1e293b, 0xfef08a, 0xeab308);
    prop.position.set(0, 0.3, 1.38);
    bodyPivot.add(prop);
    addSpinner(prop, "z");

    steeringWheelPivot = createFlightYoke(t);
    steeringWheelPivot.position.set(-0.18, 0.42, 0.62);
    bodyPivot.add(steeringWheelPivot);

    // Side cabin hinged doors
    leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-0.44, 0.26, 0.38);
    const doorL = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.04, 0.42, 0.42)), tealMat);
    doorL.position.set(0, 0.1, -0.21);
    leftDoorPivot.add(doorL);
    bodyPivot.add(leftDoorPivot);

    rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(0.44, 0.26, 0.38);
    const doorR = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.04, 0.42, 0.42)), tealMat);
    doorR.position.set(0, 0.1, -0.21);
    rightDoorPivot.add(doorR);
    bodyPivot.add(rightDoorPivot);

    const fin = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.07, 0.72, 0.58)), tealMat);
    fin.position.set(0, 0.68, -1.78);
    bodyPivot.add(fin);
    const hStab = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.18, 0.055, 0.34)), yellowMat);
    hStab.position.set(0, 0.42, -1.78);
    bodyPivot.add(hStab);

    const lamp = createNavLight(t, 0xfef9c3, 0.055);
    lamp.mesh.position.set(0, 0.08, 1.05);
    bodyPivot.add(lamp.mesh);
    landingLampMats.push(lamp.mat);
  } else if (id === "plane_cargo_green") {
    const oliveMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: 0x3f6212, roughness: 0.46, metalness: 0.18, clearcoat: 0.35 })
    );
    const slateMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.38 }));

    const hull = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.18, 0.86, 2.55)), oliveMat);
    hull.position.set(0, 0.42, 0.02);
    hull.castShadow = true;
    bodyPivot.add(hull);
    const nose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.52, 18, 14)), oliveMat);
    nose.scale.set(1.08, 0.82, 1.15);
    nose.position.set(0, 0.34, 1.32);
    nose.castShadow = true;
    bodyPivot.add(nose);

    // Wide high swept wing with 4 turboprop engines!
    const wing = new THREE.Mesh(t.geo(new THREE.BoxGeometry(3.85, 0.1, 0.72)), oliveMat);
    wing.position.set(0, 0.9, 0.18);
    wing.castShadow = true;
    bodyPivot.add(wing);

    for (const side of [-1, 1]) {
      for (const ex of [0.85, 1.48]) {
        const nac = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.14, 0.13, 0.56, 12)), slateMat);
        nac.rotation.x = Math.PI / 2;
        nac.position.set(side * ex, 0.82, 0.44);
        bodyPivot.add(nac);
        const prop = createPropeller(t, 0.34, 4, 0x1e293b, 0xfacc15, 0x94a3b8);
        prop.position.set(side * ex, 0.82, 0.74);
        bodyPivot.add(prop);
        addSpinner(prop, "z");
      }
      const nav = createNavLight(t, side < 0 ? 0xef4444 : 0x22c55e, 0.052);
      nav.mesh.position.set(side * 1.94, 0.92, 0.25);
      bodyPivot.add(nav.mesh);
      navMats.push(nav.mat);
    }

    // Tall T-tail
    const fin = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.1, 1.1, 0.76)), oliveMat);
    fin.position.set(0, 1.12, -1.32);
    fin.rotation.x = -0.22;
    fin.castShadow = true;
    bodyPivot.add(fin);
    const tTail = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.56, 0.07, 0.42)), slateMat);
    tTail.position.set(0, 1.66, -1.52);
    bodyPivot.add(tTail);

    // Hinged rear cargo ramp door!
    rampPivot = new THREE.Group();
    rampPivot.position.set(0, 0.04, -1.25);
    const ramp = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.06, 0.68, 0.08)), slateMat);
    ramp.position.set(0, 0.34, -0.04);
    rampPivot.add(ramp);
    bodyPivot.add(rampPivot);

    const glass = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.92, 0.28, 0.42)), glassMat);
    glass.position.set(0, 0.64, 1.28);
    glass.rotation.x = 0.28;
    bodyPivot.add(glass);

    steeringWheelPivot = createFlightYoke(t);
    steeringWheelPivot.position.set(-0.24, 0.42, 0.88);
    bodyPivot.add(steeringWheelPivot);

    const beacon = createNavLight(t, 0xf59e0b, 0.055);
    beacon.mesh.position.set(0, 0.98, 0.16);
    bodyPivot.add(beacon.mesh);
    beaconMats.push(beacon.mat);

    const lamp = createNavLight(t, 0xfef9c3, 0.06);
    lamp.mesh.position.set(0, 0.16, 1.82);
    bodyPivot.add(lamp.mesh);
    landingLampMats.push(lamp.mat);

    // Heavy landing wheels
    const nw = createLandingWheel(t, 0.12, 0.08);
    nw.position.set(0, -chassisBaseY + 0.12, 1.05);
    bodyPivot.add(nw);
    for (const side of [-1, 1]) {
      for (const wz of [-0.15, -0.45]) {
        const mw = createLandingWheel(t, 0.14, 0.09);
        mw.position.set(side * 0.66, -chassisBaseY + 0.14, wz);
        bodyPivot.add(mw);
      }
    }
  } else if (id === "heli_rescue_red") {
    const redMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: 0xef4444, roughness: 0.22, metalness: 0.14, clearcoat: 0.85 })
    );
    const whiteMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.26, metalness: 0.08, clearcoat: 0.72 })
    );

    // Rounded rescue cabin pod
    const pod = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.12, 0.78, 1.65)), redMat);
    pod.position.set(0, 0.42, 0.18);
    pod.castShadow = true;
    bodyPivot.add(pod);
    const nose = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.56, 20, 16)), glassMat);
    nose.scale.set(0.98, 0.72, 0.92);
    nose.position.set(0, 0.42, 0.94);
    bodyPivot.add(nose);

    const stripe = new THREE.Mesh(t.geo(new THREE.BoxGeometry(1.15, 0.16, 1.66)), whiteMat);
    stripe.position.set(0, 0.34, 0.18);
    bodyPivot.add(stripe);

    // White rescue cross on sides
    for (const side of [-1, 1]) {
      const cv = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.03, 0.28, 0.08)), whiteMat);
      cv.position.set(side * 0.58, 0.54, -0.18);
      bodyPivot.add(cv);
      const ch = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.03, 0.08, 0.28)), whiteMat);
      ch.position.set(side * 0.58, 0.54, -0.18);
      bodyPivot.add(ch);
    }

    // Tail boom & tail fin
    const boom = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.16, 0.1, 1.65, 14)), redMat);
    boom.rotation.x = Math.PI / 2;
    boom.position.set(0, 0.54, -1.35);
    boom.castShadow = true;
    bodyPivot.add(boom);
    const tailFin = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.06, 0.62, 0.38)), whiteMat);
    tailFin.position.set(0, 0.76, -2.05);
    tailFin.rotation.x = -0.22;
    bodyPivot.add(tailFin);

    // Spinning 4-blade main rotor!
    const mast = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.06, 0.08, 0.38, 12)), darkMetalMat);
    mast.position.set(0, 0.96, 0.14);
    bodyPivot.add(mast);
    const mainRotor = new THREE.Group();
    mainRotor.position.set(0, 1.15, 0.14);
    const bladeMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.45 }));
    const tipMat = t.mat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 }));
    for (let i = 0; i < 4; i += 1) {
      const bp = new THREE.Group();
      bp.rotation.y = (i / 4) * Math.PI * 2;
      const b = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.12, 0.025, 1.75)), bladeMat);
      b.position.z = 0.88;
      bp.add(b);
      const tp = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.125, 0.028, 0.18)), tipMat);
      tp.position.z = 1.66;
      bp.add(tp);
      mainRotor.add(bp);
    }
    const rotorBlur = new THREE.Mesh(
      t.geo(new THREE.CircleGeometry(1.72, 28)),
      t.mat(new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }))
    );
    rotorBlur.rotation.x = -Math.PI / 2;
    mainRotor.add(rotorBlur);
    bodyPivot.add(mainRotor);
    addSpinner(mainRotor, "y");

    // Spinning tail rotor!
    const tr = new THREE.Group();
    tr.position.set(0.08, 0.68, -2.14);
    for (let i = 0; i < 2; i += 1) {
      const tb = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.02, 0.54, 0.06)), bladeMat);
      tb.rotation.x = (i * Math.PI) / 2;
      tr.add(tb);
    }
    bodyPivot.add(tr);
    tailRotor = tr;

    // Tubular landing skids resting cleanly at y = 0
    for (const side of [-1, 1]) {
      const skid = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.04, 0.04, 2.05, 10)), silverMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(side * 0.62, -chassisBaseY + 0.04, 0.16);
      bodyPivot.add(skid);
      for (const sz of [-0.32, 0.62]) {
        const leg = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.03, 0.03, 0.44, 8)), silverMat);
        leg.position.set(side * 0.54, -0.18, sz);
        leg.rotation.z = side * 0.25;
        bodyPivot.add(leg);
      }
      const nav = createNavLight(t, side < 0 ? 0xef4444 : 0x22c55e, 0.045);
      nav.mesh.position.set(side * 0.64, 0.18, 0.62);
      bodyPivot.add(nav.mesh);
      navMats.push(nav.mat);
    }

    // Cyclic flight stick & opening sliding cabin doors
    steeringWheelPivot = createFlightYoke(t, 0x0f172a);
    steeringWheelPivot.position.set(-0.22, 0.42, 0.66);
    bodyPivot.add(steeringWheelPivot);

    leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-0.57, 0.36, 0.56);
    const doorL = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.05, 0.5, 0.56)), whiteMat);
    doorL.position.set(0, 0.05, -0.28);
    leftDoorPivot.add(doorL);
    bodyPivot.add(leftDoorPivot);

    rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(0.57, 0.36, 0.56);
    const doorR = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.05, 0.5, 0.56)), whiteMat);
    doorR.position.set(0, 0.05, -0.28);
    rightDoorPivot.add(doorR);
    bodyPivot.add(rightDoorPivot);

    const beacon = createNavLight(t, 0xf43f5e, 0.062);
    beacon.mesh.position.set(0, 0.85, -0.58);
    bodyPivot.add(beacon.mesh);
    beaconMats.push(beacon.mat);

    const searchLamp = createNavLight(t, 0xfef9c3, 0.07);
    searchLamp.mesh.position.set(0, 0.08, 1.05);
    bodyPivot.add(searchLamp.mesh);
    landingLampMats.push(searchLamp.mat);
  } else if (id === "drone_evtol_cyan") {
    const whiteMat = t.mat(
      new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.16, metalness: 0.15, clearcoat: 0.9 })
    );
    const cyanMat = t.mat(
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.85, roughness: 0.25 })
    );

    // Sleek futuristic passenger egg pod
    const podBase = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.72, 24, 18)), whiteMat);
    podBase.scale.set(0.95, 0.62, 1.24);
    podBase.position.set(0, 0.32, 0.02);
    podBase.castShadow = true;
    bodyPivot.add(podBase);

    // Opening bubble pod canopy!
    canopyPivot = new THREE.Group();
    canopyPivot.position.set(0, 0.54, 0.68);
    const podGlass = new THREE.Mesh(t.geo(new THREE.SphereGeometry(0.66, 22, 16)), glassMat);
    podGlass.scale.set(0.92, 0.65, 1.15);
    podGlass.position.set(0, 0.06, -0.64);
    canopyPivot.add(podGlass);
    bodyPivot.add(canopyPivot);

    // 4 shrouded eVTOL lift rotors with glowing cyan LED rings!
    const corners: Array<[number, number]> = [
      [-1.12, 0.88],
      [1.12, 0.88],
      [-1.12, -0.88],
      [1.12, -0.88],
    ];
    for (const [cx, cz] of corners) {
      const arm = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.12, 0.08, 1.38)), darkMetalMat);
      arm.position.set(cx * 0.52, 0.36, cz * 0.52);
      arm.rotation.y = Math.atan2(cx, cz);
      bodyPivot.add(arm);

      const shroud = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.42, 0.05, 10, 24)), whiteMat);
      shroud.rotation.x = Math.PI / 2;
      shroud.position.set(cx, 0.38, cz);
      shroud.castShadow = true;
      bodyPivot.add(shroud);

      const ledRing = new THREE.Mesh(t.geo(new THREE.TorusGeometry(0.42, 0.022, 8, 24)), cyanMat);
      ledRing.rotation.x = Math.PI / 2;
      ledRing.position.set(cx, 0.33, cz);
      bodyPivot.add(ledRing);
      beaconMats.push(cyanMat);

      const rotor = new THREE.Group();
      rotor.position.set(cx, 0.38, cz);
      for (let i = 0; i < 3; i += 1) {
        const bp = new THREE.Group();
        bp.rotation.y = (i / 3) * Math.PI * 2;
        const b = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.08, 0.018, 0.36)), darkMetalMat);
        b.position.z = 0.18;
        bp.add(b);
        rotor.add(bp);
      }
      bodyPivot.add(rotor);
      addSpinner(rotor, "y");
    }

    // Twin sleek landing skids
    for (const side of [-1, 1]) {
      const skid = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.12, 0.07, 1.6)), darkMetalMat);
      skid.position.set(side * 0.5, -chassisBaseY + 0.035, 0);
      bodyPivot.add(skid);
      const leg = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8)), silverMat);
      leg.position.set(side * 0.48, -0.14, 0);
      bodyPivot.add(leg);
    }

    steeringWheelPivot = createFlightYoke(t, 0x06b6d4);
    steeringWheelPivot.position.set(0, 0.38, 0.46);
    bodyPivot.add(steeringWheelPivot);

    const lamp = createNavLight(t, 0x67e8f9, 0.06);
    lamp.mesh.position.set(0, 0.24, 0.86);
    bodyPivot.add(lamp.mesh);
    landingLampMats.push(lamp.mat);
  } else {
    // balloon_hot_air: colorful striped envelope, suspension ropes, woven wicker basket & flickering gas burner!
    const stripeTex = t.tex(createBalloonStripeTexture(maxAnisotropy));
    const envelopeMat = t.mat(
      new THREE.MeshPhysicalMaterial({ map: stripeTex, roughness: 0.46, metalness: 0.04, clearcoat: 0.22 })
    );
    const wickerTex = t.tex(createWickerTexture(maxAnisotropy));
    const basketMat = t.mat(new THREE.MeshStandardMaterial({ map: wickerTex, roughness: 0.86 }));
    const ropeMat = t.mat(new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }));

    // Woven wicker basket grounded near y = 0
    const basketFloor = new THREE.Mesh(t.geo(new THREE.BoxGeometry(0.96, 0.1, 0.96)), basketMat);
    basketFloor.position.set(0, 0.05, 0);
    basketFloor.castShadow = true;
    bodyPivot.add(basketFloor);
    for (const [bx, bz, bw, bd] of [
      [0, 0.46, 0.96, 0.08],
      [0, -0.46, 0.96, 0.08],
      [-0.46, 0, 0.08, 0.92],
      [0.46, 0, 0.08, 0.92],
    ] as Array<[number, number, number, number]>) {
      const wall = new THREE.Mesh(t.geo(new THREE.BoxGeometry(bw, 0.56, bd)), basketMat);
      wall.position.set(bx, 0.34, bz);
      wall.castShadow = true;
      bodyPivot.add(wall);
    }

    // 4 corner suspension ropes
    for (const rx of [-0.42, 0.42]) {
      for (const rz of [-0.42, 0.42]) {
        const rope = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.016, 0.016, 1.38, 6)), ropeMat);
        rope.position.set(rx, 1.24, rz);
        bodyPivot.add(rope);
      }
    }

    // Gas burner rig & warm flickering amber flame!
    const burner = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.14, 0.18, 0.16, 12)), darkMetalMat);
    burner.position.set(0, 1.48, 0);
    bodyPivot.add(burner);

    const flameMat = t.mat(
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9, depthWrite: false })
    );
    const flame = new THREE.Mesh(t.geo(new THREE.ConeGeometry(0.16, 0.48, 12)), flameMat);
    flame.position.set(0, 1.78, 0);
    bodyPivot.add(flame);
    burnCones.push(flame);

    // Big vibrant balloon envelope
    const envelope = new THREE.Mesh(t.geo(new THREE.SphereGeometry(1.18, 28, 22)), envelopeMat);
    envelope.scale.set(1, 1.18, 1);
    envelope.position.set(0, 2.95, 0);
    envelope.castShadow = true;
    bodyPivot.add(envelope);

    const skirt = new THREE.Mesh(t.geo(new THREE.CylinderGeometry(0.62, 0.44, 0.42, 22)), envelopeMat);
    skirt.position.set(0, 1.9, 0);
    bodyPivot.add(skirt);

    const lantern = createNavLight(t, 0xfde047, 0.065);
    lantern.mesh.position.set(0, 1.56, 0.22);
    bodyPivot.add(lantern.mesh);
    landingLampMats.push(lantern.mat);
  }

  const applyPose = (pose: VehiclePose): void => {
    motionGroup.position.z = pose.forwardOffset;
    bodyPivot.position.y = chassisBaseY + pose.bodyYOffset;
    bodyPivot.rotation.set(pose.bodyPitchX, pose.bodyYawY, pose.bodyRollZ);
    bodyPivot.scale.set(pose.squashX, pose.squashY, pose.squashX);

    // Spin propellers, main helicopter rotor, turbofans & quad eVTOL rotors
    for (let i = 0; i < spinners.length; i += 1) {
      const obj = spinners[i];
      const axis = spinAxes[i];
      if (axis === "z") obj.rotation.z = pose.wheelSpinX;
      else if (axis === "y") obj.rotation.y = pose.wheelSpinX;
      else obj.rotation.x = pose.wheelSpinX;
    }
    if (tailRotor) {
      tailRotor.rotation.x = pose.wheelSpinX * 2.1;
    }

    // Afterburner cones / smoke plumes / gas burner flame pulse
    for (let i = 0; i < burnCones.length; i += 1) {
      const cone = burnCones[i];
      const sc = 0.35 + pose.exhaustPulse * 1.1;
      cone.scale.set(0.85 + pose.exhaustPulse * 0.25, sc, 0.85 + pose.exhaustPulse * 0.25);
    }

    // Strobe beacons & navigation lights
    const strobeOn = pose.sirenPhase > 0;
    for (let i = 0; i < beaconMats.length; i += 1) {
      beaconMats[i].emissiveIntensity = strobeOn ? 2.2 : 0.25;
    }
    for (let i = 0; i < navMats.length; i += 1) {
      navMats[i].emissiveIntensity = 1.0 + pose.headlightGlow * 0.55;
    }
    for (let i = 0; i < landingLampMats.length; i += 1) {
      landingLampMats[i].emissiveIntensity = pose.headlightGlow * (i === 0 ? pose.leftWink : 1);
    }

    if (steeringWheelPivot) {
      steeringWheelPivot.rotation.z = -pose.steerY * 1.4;
    }

    // Seaplane water ripple halo fades smoothly when lifting off the water!
    if (rippleRing) {
      const rMat = rippleRing.material as THREE.MeshBasicMaterial;
      const alt = Math.max(0, pose.bodyYOffset);
      rMat.opacity = Math.max(0, 0.72 - alt * 0.9);
      rippleRing.scale.setScalar(1 + Math.sin(pose.wheelSpinX * 0.1) * 0.08);
    }

    // Ground contact shadow softens & expands realistically as the aircraft climbs
    updateAircraftShadow(shadowMesh, shadowMat, 1.0, pose.bodyYOffset);
  };

  const setDoorAngles = (leftOpen01: number, rightOpen01: number): void => {
    const l = Math.max(0, Math.min(1, leftOpen01));
    const r = Math.max(0, Math.min(1, rightOpen01));
    if (leftDoorPivot) leftDoorPivot.rotation.y = l * 1.25;
    if (rightDoorPivot) rightDoorPivot.rotation.y = -r * 1.25;
    if (canopyPivot) canopyPivot.rotation.x = -Math.max(l, r) * 0.92; // Canopy tilts upward
    if (rampPivot) rampPivot.rotation.x = Math.max(l, r) * 1.38; // Rear cargo ramp lowers to ground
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
