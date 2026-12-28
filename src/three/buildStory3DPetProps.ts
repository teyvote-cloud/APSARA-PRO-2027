import * as THREE from "three";

export interface PetBuilderDeps {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
}

export interface Story3DPetBuilder {
  createPetProp: (propType: string) => THREE.Group | null;
  updatePetProp: (root: THREE.Group, timeSec: number, phaseOffset: number) => void;
}

/**
 * Shared procedural PBR builder & live animator for 16 lively animated 3D pet &
 * domesticated animal props.
 * Each model is a composite multi-part THREE.Group grounded flush at y = 0 with varied
 * PBR roughness/metalness contrast (matte fur/wool, glossy eyes/noses, brass collar bells,
 * natural wood stands, translucent aquarium glass), continuous idle/play motion,
 * auto-active toggle, and touch/proximity joyful play burst + floating hearts.
 */
export function createStory3DPetBuilder(deps: PetBuilderDeps): Story3DPetBuilder {
  const { trackGeo, trackMat } = deps;

  // --- Shared PBR Materials (clear roughness/metalness contrast between parts) ---
  const matGoldenFur = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe3a857, roughness: 0.88, metalness: 0.02 })
  );
  const matGoldenLight = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf6d89e, roughness: 0.9, metalness: 0.02 })
  );
  const matTanFur = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc28550, roughness: 0.9, metalness: 0.02 })
  );
  const matOrangeTabby = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea7a28, roughness: 0.86, metalness: 0.02 })
  );
  const matOrangeStripe = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb44b12, roughness: 0.88, metalness: 0.02 })
  );
  const matCreamWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0.02 })
  );
  const matWoolCloud = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.96, metalness: 0.01 })
  );
  const matSoftPink = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf9a8b8, roughness: 0.72, metalness: 0.02 })
  );
  const matPinkDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xec6d88, roughness: 0.62, metalness: 0.02 })
  );
  const matChestnut = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.76, metalness: 0.04 })
  );
  const matDarkMane = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2c1b12, roughness: 0.86, metalness: 0.03 })
  );
  const matCowBrown = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa46636, roughness: 0.84, metalness: 0.02 })
  );
  const matBuffaloSlate = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3f4652, roughness: 0.78, metalness: 0.05 })
  );
  const matHornIvory = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdfd3bc, roughness: 0.42, metalness: 0.06 })
  );
  const matHornDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.4, metalness: 0.08 })
  );
  const matHoof = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.44, metalness: 0.1 })
  );
  const matEyeGloss = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.08, metalness: 0.15 })
  );
  const matEyeGlint = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  const matNoseWet = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1f1b18, roughness: 0.12, metalness: 0.14 })
  );
  const matCollarRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.12 })
  );
  const matCollarBlue = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42, metalness: 0.12 })
  );
  const matCollarCyan = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.42, metalness: 0.12 })
  );
  const matBrass = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.92 })
  );
  const matSteelBowl = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.88 })
  );
  const matKibble = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b3f1e, roughness: 0.92, metalness: 0.02 })
  );
  const matCombRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.56, metalness: 0.04 })
  );
  const matBeakOrange = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.36, metalness: 0.06 })
  );
  const matChickYellow = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.9, metalness: 0.01 })
  );
  const matFeatherGreen = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.52, metalness: 0.08 })
  );
  const matFeatherTeal = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.34, metalness: 0.28 })
  );
  const matFeatherBlue = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.48, metalness: 0.12 })
  );
  const matHenBrown = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.86, metalness: 0.02 })
  );
  const matWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.78, metalness: 0.03 })
  );
  const matStraw = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9a84e, roughness: 0.94, metalness: 0.01 })
  );
  const matGrassPad = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.94, metalness: 0.01 })
  );
  const matClover = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.9, metalness: 0.01 })
  );
  const matCarrot = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.68, metalness: 0.02 })
  );
  const matWaterPuddle = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.08,
      metalness: 0.18,
      transparent: true,
      opacity: 0.76,
    })
  );
  const matAquariumWater = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      roughness: 0.08,
      metalness: 0.12,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  const matGlassBowl = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.08,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      clearcoat: 1.0,
    })
  );
  const matGoldfish = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xff6b00,
      emissive: 0x7c2d12,
      emissiveIntensity: 0.25,
      roughness: 0.26,
      metalness: 0.18,
    })
  );
  const matGoldfishWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      roughness: 0.28,
      metalness: 0.16,
    })
  );
  const matBubble = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  const matYarn = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.92, metalness: 0.02 })
  );
  const matCushion = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.88, metalness: 0.02 })
  );
  const matHeart = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
  );
  const matPebble = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.86, metalness: 0.04 })
  );
  const matMud = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.96, metalness: 0.01 })
  );
  const matTrough = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.82, metalness: 0.04 })
  );

  // --- Shared Geometries ---
  const sphereGeo = trackGeo(new THREE.SphereGeometry(1, 16, 12));
  const sphereLowGeo = trackGeo(new THREE.SphereGeometry(1, 10, 8));
  const cylGeo = trackGeo(new THREE.CylinderGeometry(1, 1, 1, 14));
  const coneGeo = trackGeo(new THREE.ConeGeometry(1, 1, 10));
  const boxGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const torusGeo = trackGeo(new THREE.TorusGeometry(1, 0.2, 8, 20));
  const capsuleGeo = trackGeo(new THREE.CapsuleGeometry(0.5, 1, 6, 12));
  const domeGeo = trackGeo(new THREE.SphereGeometry(1, 18, 14, 0, Math.PI * 2, 0.22, Math.PI - 0.22));

  const makeMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    sx = 1,
    sy = 1,
    sz = 1,
    castShadow = true
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(sx, sy, sz);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    return m;
  };

  /** Adds expressive dark eyes with white catchlight glints to a head group facing +Z */
  const addCuteEyes = (
    head: THREE.Group,
    spreadX: number,
    y: number,
    z: number,
    radius = 0.032
  ): void => {
    for (const side of [-1, 1]) {
      const eye = makeMesh(sphereLowGeo, matEyeGloss, radius, radius * 1.08, radius * 0.72, false);
      eye.position.set(side * spreadX, y, z);
      head.add(eye);
      const glint = makeMesh(
        sphereLowGeo,
        matEyeGlint,
        radius * 0.34,
        radius * 0.34,
        radius * 0.25,
        false
      );
      glint.position.set(side * spreadX + radius * 0.25, y + radius * 0.26, z + radius * 0.56);
      head.add(glint);
    }
  };

  /** Soft rounded turf or base disk grounded strictly at y = 0 */
  const addBasePad = (root: THREE.Group, radius: number, mat: THREE.Material): void => {
    const pad = makeMesh(cylGeo, mat, radius, 0.036, radius, false);
    pad.position.y = 0.018;
    root.add(pad);
  };

  /** Adds 3 floating heart-bubbles that pop up during joyful play burst (touch or character near) */
  const addJoyHearts = (root: THREE.Group, baseY: number): THREE.Group => {
    const group = new THREE.Group();
    group.name = "petJoyHearts";
    group.position.y = baseY;
    for (let i = 0; i < 3; i += 1) {
      const h = new THREE.Group();
      const l = makeMesh(sphereLowGeo, matHeart, 0.055, 0.055, 0.04, false);
      l.position.set(-0.034, 0.02, 0);
      const r = makeMesh(sphereLowGeo, matHeart, 0.055, 0.055, 0.04, false);
      r.position.set(0.034, 0.02, 0);
      const tip = makeMesh(coneGeo, matHeart, 0.072, 0.095, 0.04, false);
      tip.rotation.z = Math.PI;
      tip.position.set(0, -0.032, 0);
      h.add(l, r, tip);
      h.name = `heart_${i}`;
      h.visible = false;
      group.add(h);
    }
    root.add(group);
    return group;
  };

  /** Adds a stainless steel food bowl filled with kibble beside a pet */
  const addFoodBowl = (root: THREE.Group, x: number, z: number, radius = 0.16): void => {
    const bowl = makeMesh(cylGeo, matSteelBowl, radius, 0.075, radius);
    bowl.position.set(x, 0.055, z);
    root.add(bowl);
    const rim = makeMesh(torusGeo, matSteelBowl, radius * 0.94, radius * 0.94, 0.1);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, 0.092, z);
    root.add(rim);
    const food = makeMesh(sphereLowGeo, matKibble, radius * 0.82, 0.045, radius * 0.82, false);
    food.position.set(x, 0.09, z);
    root.add(food);
  };

  /** Helper for articulated 4-legged pets facing +Z */
  const makeLeg = (
    x: number,
    topY: number,
    z: number,
    rad: number,
    height: number,
    furMat: THREE.Material,
    pawMat: THREE.Material,
    name: string
  ): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.name = name;
    pivot.position.set(x, topY, z);
    const shaft = makeMesh(cylGeo, furMat, rad, height, rad);
    shaft.position.y = -height * 0.5;
    pivot.add(shaft);
    const paw = makeMesh(sphereLowGeo, pawMat, rad * 1.18, rad * 0.72, rad * 1.38);
    paw.position.set(0, -height + rad * 0.35, rad * 0.22);
    pivot.add(paw);
    return pivot;
  };

  // --- 1. Golden Dog ---
  const buildDogGolden = (root: THREE.Group): void => {
    addBasePad(root, 0.78, matGrassPad);
    addFoodBowl(root, 0.36, 0.42, 0.16);
    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const torso = makeMesh(capsuleGeo, matGoldenFur, 0.46, 0.48, 0.48);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(-0.04, 0.47, 0);
    bodyRig.add(torso);
    const chest = makeMesh(sphereGeo, matGoldenLight, 0.24, 0.25, 0.22);
    chest.position.set(-0.04, 0.47, 0.36);
    bodyRig.add(chest);

    bodyRig.add(
      makeLeg(-0.18, 0.38, 0.28, 0.072, 0.38, matGoldenFur, matGoldenLight, "legFL"),
      makeLeg(0.1, 0.38, 0.28, 0.072, 0.38, matGoldenFur, matGoldenLight, "legFR"),
      makeLeg(-0.18, 0.38, -0.26, 0.078, 0.38, matGoldenFur, matGoldenLight, "legBL"),
      makeLeg(0.1, 0.38, -0.26, 0.078, 0.38, matGoldenFur, matGoldenLight, "legBR")
    );

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(-0.04, 0.68, 0.42);
    const skull = makeMesh(sphereGeo, matGoldenFur, 0.22, 0.2, 0.22);
    head.add(skull);
    const muzzle = makeMesh(sphereGeo, matGoldenLight, 0.11, 0.088, 0.14);
    muzzle.position.set(0, -0.055, 0.2);
    head.add(muzzle);
    const nose = makeMesh(sphereLowGeo, matNoseWet, 0.052, 0.04, 0.044, false);
    nose.position.set(0, -0.025, 0.32);
    head.add(nose);
    const tongue = makeMesh(boxGeo, matPinkDark, 0.055, 0.018, 0.085, false);
    tongue.rotation.x = 0.45;
    tongue.position.set(0, -0.115, 0.25);
    head.add(tongue);
    addCuteEyes(head, 0.095, 0.055, 0.185, 0.03);
    for (const side of [-1, 1]) {
      const ear = makeMesh(sphereGeo, matTanFur, 0.068, 0.135, 0.095);
      ear.rotation.z = side * 0.34;
      ear.position.set(side * 0.2, -0.02, 0.02);
      ear.name = side < 0 ? "earL" : "earR";
      head.add(ear);
    }
    const collar = makeMesh(torusGeo, matCollarRed, 0.175, 0.175, 0.14);
    collar.rotation.x = Math.PI / 2 - 0.25;
    collar.position.set(0, -0.155, -0.02);
    head.add(collar);
    const bell = makeMesh(sphereLowGeo, matBrass, 0.04, 0.04, 0.04);
    bell.position.set(0, -0.22, 0.145);
    head.add(bell);
    bodyRig.add(head);

    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(-0.04, 0.56, -0.44);
    const tailMain = makeMesh(capsuleGeo, matGoldenFur, 0.11, 0.34, 0.11);
    tailMain.rotation.x = -0.82;
    tailMain.position.set(0, 0.16, -0.18);
    tail.add(tailMain);
    bodyRig.add(tail);

    addJoyHearts(root, 1.05);
  };

  // --- 2. Cute Khmer Puppy ---
  const buildDogPuppy = (root: THREE.Group): void => {
    addBasePad(root, 0.64, matGrassPad);
    // Cute white bone toy beside puppy
    const bone = new THREE.Group();
    bone.position.set(0.28, 0.075, 0.26);
    bone.rotation.y = 0.55;
    bone.add(makeMesh(cylGeo, matCreamWhite, 0.028, 0.22, 0.028));
    for (const end of [-0.11, 0.11]) {
      for (const s of [-0.032, 0.032]) {
        const knob = makeMesh(sphereLowGeo, matCreamWhite, 0.038, 0.034, 0.038);
        knob.position.set(s, end, 0);
        bone.add(knob);
      }
    }
    bone.rotation.z = Math.PI / 2;
    root.add(bone);

    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const torso = makeMesh(capsuleGeo, matTanFur, 0.34, 0.3, 0.36);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(-0.06, 0.3, 0);
    bodyRig.add(torso);
    const belly = makeMesh(sphereGeo, matCreamWhite, 0.16, 0.12, 0.22);
    belly.position.set(-0.06, 0.24, 0.06);
    bodyRig.add(belly);

    bodyRig.add(
      makeLeg(-0.17, 0.22, 0.16, 0.056, 0.22, matTanFur, matCreamWhite, "legFL"),
      makeLeg(0.05, 0.22, 0.16, 0.056, 0.22, matTanFur, matCreamWhite, "legFR"),
      makeLeg(-0.17, 0.22, -0.16, 0.058, 0.22, matTanFur, matCreamWhite, "legBL"),
      makeLeg(0.05, 0.22, -0.16, 0.058, 0.22, matTanFur, matCreamWhite, "legBR")
    );

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(-0.06, 0.46, 0.26);
    head.add(makeMesh(sphereGeo, matTanFur, 0.19, 0.18, 0.185));
    const blaze = makeMesh(sphereGeo, matCreamWhite, 0.075, 0.11, 0.09);
    blaze.position.set(0, -0.025, 0.155);
    head.add(blaze);
    const nose = makeMesh(sphereLowGeo, matNoseWet, 0.042, 0.032, 0.036, false);
    nose.position.set(0, -0.02, 0.235);
    head.add(nose);
    addCuteEyes(head, 0.082, 0.045, 0.16, 0.03);
    for (const side of [-1, 1]) {
      const ear = makeMesh(coneGeo, matDarkMane, 0.075, 0.13, 0.05);
      ear.rotation.z = side * 0.62;
      ear.position.set(side * 0.17, 0.11, 0.0);
      ear.name = side < 0 ? "earL" : "earR";
      head.add(ear);
    }
    const collar = makeMesh(torusGeo, matCollarBlue, 0.145, 0.145, 0.14);
    collar.rotation.x = Math.PI / 2 - 0.2;
    collar.position.set(0, -0.135, -0.01);
    head.add(collar);
    bodyRig.add(head);

    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(-0.06, 0.36, -0.26);
    const tSeg = makeMesh(capsuleGeo, matCreamWhite, 0.08, 0.2, 0.08);
    tSeg.rotation.x = -0.5;
    tSeg.position.set(0, 0.11, -0.08);
    tail.add(tSeg);
    bodyRig.add(tail);

    addJoyHearts(root, 0.85);
  };

  // --- 3. Orange Tabby Cat ---
  const buildCatOrange = (root: THREE.Group): void => {
    const cushion = makeMesh(cylGeo, matCushion, 0.56, 0.08, 0.52);
    cushion.position.y = 0.04;
    root.add(cushion);
    const rim = makeMesh(torusGeo, matCushion, 0.5, 0.5, 0.26);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.082;
    root.add(rim);

    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.08;
    root.add(bodyRig);

    const torso = makeMesh(capsuleGeo, matOrangeTabby, 0.34, 0.36, 0.38);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.28, -0.02);
    bodyRig.add(torso);
    for (const sz of [-0.14, 0, 0.14]) {
      const stripe = makeMesh(torusGeo, matOrangeStripe, 0.165, 0.145, 0.08);
      stripe.position.set(0, 0.3, sz);
      stripe.scale.z = 0.28;
      bodyRig.add(stripe);
    }

    bodyRig.add(
      makeLeg(-0.12, 0.22, 0.18, 0.048, 0.22, matOrangeTabby, matCreamWhite, "legFL"),
      makeLeg(0.12, 0.22, 0.18, 0.048, 0.22, matOrangeTabby, matCreamWhite, "legFR"),
      makeLeg(-0.12, 0.22, -0.18, 0.052, 0.22, matOrangeTabby, matCreamWhite, "legBL"),
      makeLeg(0.12, 0.22, -0.18, 0.052, 0.22, matOrangeTabby, matCreamWhite, "legBR")
    );

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(0, 0.45, 0.26);
    head.add(makeMesh(sphereGeo, matOrangeTabby, 0.165, 0.15, 0.155));
    const muzzle = makeMesh(sphereGeo, matCreamWhite, 0.085, 0.062, 0.085);
    muzzle.position.set(0, -0.042, 0.13);
    head.add(muzzle);
    const nose = makeMesh(sphereLowGeo, matPinkDark, 0.028, 0.022, 0.026, false);
    nose.position.set(0, -0.015, 0.198);
    head.add(nose);
    addCuteEyes(head, 0.072, 0.036, 0.14, 0.028);
    for (const side of [-1, 1]) {
      const ear = makeMesh(coneGeo, matOrangeTabby, 0.062, 0.12, 0.048);
      ear.rotation.z = -side * 0.24;
      ear.position.set(side * 0.115, 0.145, 0.0);
      ear.name = side < 0 ? "earL" : "earR";
      head.add(ear);
      const inner = makeMesh(coneGeo, matSoftPink, 0.032, 0.075, 0.02, false);
      inner.rotation.z = -side * 0.24;
      inner.position.set(side * 0.115, 0.14, 0.025);
      head.add(inner);
      // Whiskers
      for (const wy of [-0.03, -0.052]) {
        const w = makeMesh(cylGeo, matCreamWhite, 0.004, 0.13, 0.004, false);
        w.rotation.z = Math.PI / 2 + side * (wy === -0.03 ? 0.08 : -0.1);
        w.position.set(side * 0.12, wy, 0.155);
        head.add(w);
      }
    }
    bodyRig.add(head);

    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(0, 0.34, -0.32);
    const tBase = makeMesh(capsuleGeo, matOrangeTabby, 0.065, 0.32, 0.065);
    tBase.rotation.x = -0.35;
    tBase.position.set(0, 0.19, -0.08);
    const tTip = makeMesh(capsuleGeo, matOrangeStripe, 0.06, 0.18, 0.06);
    tTip.rotation.x = 0.28;
    tTip.position.set(0, 0.4, -0.09);
    tail.add(tBase, tTip);
    bodyRig.add(tail);

    addJoyHearts(root, 0.92);
  };

  // --- 4. White Fluffy Kitten with Rolling Yarn Ball ---
  const buildCatWhiteKitten = (root: THREE.Group): void => {
    addBasePad(root, 0.62, matGrassPad);
    // Rolling yarn ball toy
    const yarn = new THREE.Group();
    yarn.name = "petToy";
    yarn.position.set(0.28, 0.11, 0.22);
    yarn.add(makeMesh(sphereGeo, matYarn, 0.095, 0.095, 0.095));
    const wrap = makeMesh(torusGeo, matPinkDark, 0.09, 0.09, 0.07, false);
    yarn.add(wrap);
    root.add(yarn);

    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const torso = makeMesh(capsuleGeo, matCreamWhite, 0.28, 0.28, 0.3);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(-0.08, 0.24, -0.02);
    bodyRig.add(torso);
    bodyRig.add(
      makeLeg(-0.17, 0.18, 0.12, 0.04, 0.18, matCreamWhite, matSoftPink, "legFL"),
      makeLeg(0.01, 0.18, 0.12, 0.04, 0.18, matCreamWhite, matSoftPink, "legFR"),
      makeLeg(-0.17, 0.18, -0.16, 0.042, 0.18, matCreamWhite, matSoftPink, "legBL"),
      makeLeg(0.01, 0.18, -0.16, 0.042, 0.18, matCreamWhite, matSoftPink, "legBR")
    );

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(-0.08, 0.4, 0.19);
    head.add(makeMesh(sphereGeo, matCreamWhite, 0.155, 0.145, 0.145));
    const nose = makeMesh(sphereLowGeo, matSoftPink, 0.024, 0.02, 0.022, false);
    nose.position.set(0, -0.02, 0.145);
    head.add(nose);
    addCuteEyes(head, 0.068, 0.028, 0.13, 0.028);
    for (const side of [-1, 1]) {
      const ear = makeMesh(coneGeo, matCreamWhite, 0.056, 0.11, 0.045);
      ear.rotation.z = -side * 0.22;
      ear.position.set(side * 0.105, 0.135, 0.0);
      ear.name = side < 0 ? "earL" : "earR";
      head.add(ear);
    }
    const collar = makeMesh(torusGeo, matCollarCyan, 0.12, 0.12, 0.12);
    collar.rotation.x = Math.PI / 2 - 0.18;
    collar.position.set(0, -0.115, 0);
    head.add(collar);
    const bell = makeMesh(sphereLowGeo, matBrass, 0.028, 0.028, 0.028);
    bell.position.set(0, -0.155, 0.11);
    head.add(bell);
    bodyRig.add(head);

    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(-0.08, 0.29, -0.25);
    const tSeg = makeMesh(capsuleGeo, matCreamWhite, 0.055, 0.26, 0.055);
    tSeg.rotation.x = -0.3;
    tSeg.position.set(0, 0.16, -0.05);
    tail.add(tSeg);
    bodyRig.add(tail);

    addJoyHearts(root, 0.78);
  };

  // --- 5. Floppy-Eared White Rabbit with Carrot ---
  const buildRabbitFloppy = (root: THREE.Group): void => {
    addBasePad(root, 0.58, matClover);
    // Bright orange carrot
    const carrot = new THREE.Group();
    carrot.position.set(0.26, 0.068, 0.22);
    carrot.rotation.set(0.1, 0.6, Math.PI / 2);
    carrot.add(makeMesh(coneGeo, matCarrot, 0.048, 0.24, 0.048));
    const leaf = makeMesh(coneGeo, matFeatherGreen, 0.04, 0.1, 0.04, false);
    leaf.position.y = -0.15;
    leaf.rotation.z = Math.PI;
    carrot.add(leaf);
    root.add(carrot);

    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const body = makeMesh(sphereGeo, matCreamWhite, 0.2, 0.18, 0.24);
    body.position.set(-0.06, 0.2, -0.04);
    bodyRig.add(body);
    const cottontail = makeMesh(sphereLowGeo, matCreamWhite, 0.075, 0.072, 0.072);
    cottontail.position.set(-0.06, 0.18, -0.27);
    cottontail.name = "petTail";
    bodyRig.add(cottontail);
    for (const side of [-1, 1]) {
      const hind = makeMesh(sphereGeo, matCreamWhite, 0.078, 0.062, 0.14);
      hind.position.set(-0.06 + side * 0.15, 0.075, -0.02);
      bodyRig.add(hind);
      const front = makeMesh(sphereLowGeo, matCreamWhite, 0.046, 0.072, 0.062);
      front.position.set(-0.06 + side * 0.09, 0.07, 0.18);
      bodyRig.add(front);
    }

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(-0.06, 0.36, 0.16);
    head.add(makeMesh(sphereGeo, matCreamWhite, 0.15, 0.14, 0.15));
    const nose = makeMesh(sphereLowGeo, matSoftPink, 0.026, 0.02, 0.022, false);
    nose.position.set(0, -0.015, 0.15);
    head.add(nose);
    addCuteEyes(head, 0.072, 0.025, 0.125, 0.026);
    for (const side of [-1, 1]) {
      const ear = makeMesh(capsuleGeo, matCreamWhite, 0.088, 0.26, 0.042);
      ear.position.set(side * 0.085, 0.24, -0.02);
      ear.rotation.z = side * 0.16;
      ear.rotation.x = -0.18;
      ear.name = side < 0 ? "earL" : "earR";
      head.add(ear);
      const inner = makeMesh(capsuleGeo, matSoftPink, 0.052, 0.18, 0.018, false);
      inner.position.set(side * 0.085, 0.24, 0.012);
      inner.rotation.z = side * 0.16;
      inner.rotation.x = -0.18;
      head.add(inner);
    }
    bodyRig.add(head);

    addJoyHearts(root, 0.88);
  };

  // --- 6. Khmer Rooster ---
  const buildRooster = (root: THREE.Group): void => {
    addBasePad(root, 0.56, matStraw);
    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    for (const side of [-1, 1]) {
      const leg = makeMesh(cylGeo, matBeakOrange, 0.02, 0.22, 0.02);
      leg.position.set(side * 0.085, 0.11, 0);
      bodyRig.add(leg);
      const foot = makeMesh(boxGeo, matBeakOrange, 0.075, 0.022, 0.11);
      foot.position.set(side * 0.085, 0.012, 0.028);
      bodyRig.add(foot);
    }
    const chest = makeMesh(sphereGeo, matGoldenFur, 0.18, 0.19, 0.22);
    chest.position.set(0, 0.32, 0.02);
    bodyRig.add(chest);
    for (const side of [-1, 1]) {
      const wing = makeMesh(sphereGeo, matHenBrown, 0.055, 0.12, 0.16);
      wing.position.set(side * 0.175, 0.33, -0.02);
      wing.name = side < 0 ? "wingL" : "wingR";
      bodyRig.add(wing);
    }

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(0, 0.5, 0.14);
    head.add(makeMesh(cylGeo, matCombRed, 0.078, 0.18, 0.078));
    head.add(makeMesh(sphereGeo, matGoldenFur, 0.092, 0.095, 0.098));
    const beak = makeMesh(coneGeo, matBeakOrange, 0.038, 0.09, 0.038);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0, 0.12);
    head.add(beak);
    const comb = makeMesh(sphereGeo, matCombRed, 0.032, 0.068, 0.088);
    comb.position.set(0, 0.11, 0.01);
    head.add(comb);
    const wattle = makeMesh(sphereLowGeo, matCombRed, 0.028, 0.045, 0.03);
    wattle.position.set(0, -0.062, 0.085);
    head.add(wattle);
    addCuteEyes(head, 0.065, 0.024, 0.068, 0.018);
    bodyRig.add(head);

    // Vivid teal arched rooster tail plumes
    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(0, 0.4, -0.18);
    for (let i = -1; i <= 1; i += 1) {
      const plume = makeMesh(capsuleGeo, i === 0 ? matFeatherTeal : matFeatherGreen, 0.065, 0.34, 0.04);
      plume.rotation.x = -0.68;
      plume.rotation.z = i * 0.28;
      plume.position.set(i * 0.07, 0.16, -0.12);
      tail.add(plume);
    }
    bodyRig.add(tail);

    addJoyHearts(root, 0.92);
  };

  // --- 7. Mother Hen & 3 Chicks ---
  const buildHenChicks = (root: THREE.Group): void => {
    addBasePad(root, 0.72, matStraw);
    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const hen = makeMesh(sphereGeo, matHenBrown, 0.2, 0.18, 0.23);
    hen.position.set(0, 0.22, 0);
    bodyRig.add(hen);
    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(0, 0.38, 0.15);
    head.add(makeMesh(sphereGeo, matHenBrown, 0.095, 0.095, 0.098));
    const beak = makeMesh(coneGeo, matBeakOrange, 0.034, 0.075, 0.034);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.01, 0.11);
    head.add(beak);
    const comb = makeMesh(sphereGeo, matCombRed, 0.025, 0.042, 0.062);
    comb.position.set(0, 0.095, 0.01);
    head.add(comb);
    addCuteEyes(head, 0.06, 0.022, 0.072, 0.016);
    bodyRig.add(head);

    // 3 orbiting golden baby chicks
    const chicksGroup = new THREE.Group();
    chicksGroup.name = "petBabies";
    for (let i = 0; i < 3; i += 1) {
      const ang = (i * Math.PI * 2) / 3;
      const chick = new THREE.Group();
      chick.name = `baby_${i}`;
      chick.position.set(Math.cos(ang) * 0.44, 0.036, Math.sin(ang) * 0.44);
      chick.add(makeMesh(sphereLowGeo, matChickYellow, 0.088, 0.082, 0.096));
      const ch = makeMesh(sphereLowGeo, matChickYellow, 0.065, 0.065, 0.065);
      ch.position.set(0, 0.075, 0.055);
      chick.add(ch);
      const cb = makeMesh(coneGeo, matBeakOrange, 0.02, 0.042, 0.02);
      cb.rotation.x = Math.PI / 2;
      cb.position.set(0, 0.072, 0.12);
      chick.add(cb);
      chicksGroup.add(chick);
    }
    root.add(chicksGroup);

    addJoyHearts(root, 0.85);
  };

  // --- 8. Duck & Ducklings on Puddle ---
  const buildDuckFamily = (root: THREE.Group): void => {
    addBasePad(root, 0.74, matWaterPuddle);
    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const torso = makeMesh(sphereGeo, matCreamWhite, 0.19, 0.15, 0.27);
    torso.position.set(0, 0.16, 0);
    bodyRig.add(torso);
    for (const side of [-1, 1]) {
      const wing = makeMesh(sphereGeo, matCreamWhite, 0.048, 0.095, 0.17);
      wing.position.set(side * 0.175, 0.19, -0.02);
      wing.name = side < 0 ? "wingL" : "wingR";
      bodyRig.add(wing);
    }
    const tail = makeMesh(coneGeo, matCreamWhite, 0.08, 0.13, 0.08);
    tail.rotation.x = -0.8;
    tail.position.set(0, 0.24, -0.26);
    tail.name = "petTail";
    bodyRig.add(tail);

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(0, 0.34, 0.19);
    head.add(makeMesh(sphereGeo, matCreamWhite, 0.105, 0.1, 0.108));
    const bill = makeMesh(boxGeo, matBeakOrange, 0.088, 0.034, 0.125);
    bill.position.set(0, -0.025, 0.13);
    head.add(bill);
    addCuteEyes(head, 0.068, 0.022, 0.08, 0.018);
    bodyRig.add(head);

    const ducklings = new THREE.Group();
    ducklings.name = "petBabies";
    for (let i = 0; i < 2; i += 1) {
      const d = new THREE.Group();
      d.name = `baby_${i}`;
      d.position.set((i === 0 ? -1 : 1) * 0.36, 0.04, -0.24 - i * 0.12);
      d.add(makeMesh(sphereLowGeo, matChickYellow, 0.09, 0.072, 0.12));
      const dh = makeMesh(sphereLowGeo, matChickYellow, 0.058, 0.058, 0.058);
      dh.position.set(0, 0.08, 0.07);
      d.add(dh);
      const db = makeMesh(boxGeo, matBeakOrange, 0.044, 0.018, 0.055);
      db.position.set(0, 0.065, 0.125);
      d.add(db);
      ducklings.add(d);
    }
    root.add(ducklings);

    addJoyHearts(root, 0.78);
  };

  // --- 9. Chubby Pink Pig ---
  const buildPigPink = (root: THREE.Group): void => {
    addBasePad(root, 0.78, matGrassPad);
    // Wooden feed trough
    const trough = makeMesh(boxGeo, matTrough, 0.44, 0.12, 0.22);
    trough.position.set(0.32, 0.08, 0.42);
    root.add(trough);

    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const torso = makeMesh(capsuleGeo, matSoftPink, 0.48, 0.5, 0.48);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(-0.04, 0.38, 0);
    bodyRig.add(torso);
    bodyRig.add(
      makeLeg(-0.18, 0.26, 0.24, 0.062, 0.26, matSoftPink, matHoof, "legFL"),
      makeLeg(0.1, 0.26, 0.24, 0.062, 0.26, matSoftPink, matHoof, "legFR"),
      makeLeg(-0.18, 0.26, -0.24, 0.065, 0.26, matSoftPink, matHoof, "legBL"),
      makeLeg(0.1, 0.26, -0.24, 0.065, 0.26, matSoftPink, matHoof, "legBR")
    );

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(-0.04, 0.46, 0.42);
    head.add(makeMesh(sphereGeo, matSoftPink, 0.21, 0.19, 0.2));
    const snout = makeMesh(cylGeo, matPinkDark, 0.095, 0.09, 0.072);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.045, 0.2);
    head.add(snout);
    for (const s of [-0.032, 0.032]) {
      const nostril = makeMesh(sphereLowGeo, matDarkMane, 0.014, 0.02, 0.01, false);
      nostril.position.set(s, -0.045, 0.245);
      head.add(nostril);
    }
    addCuteEyes(head, 0.09, 0.055, 0.17, 0.026);
    for (const side of [-1, 1]) {
      const ear = makeMesh(coneGeo, matPinkDark, 0.075, 0.12, 0.055);
      ear.rotation.z = side * 0.65;
      ear.rotation.x = 0.3;
      ear.position.set(side * 0.16, 0.145, 0.03);
      ear.name = side < 0 ? "earL" : "earR";
      head.add(ear);
    }
    bodyRig.add(head);

    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(-0.04, 0.42, -0.44);
    const curl = makeMesh(torusGeo, matPinkDark, 0.06, 0.06, 0.08);
    curl.position.z = -0.06;
    tail.add(curl);
    bodyRig.add(tail);

    addJoyHearts(root, 0.92);
  };

  // --- 10. Khmer Cow ---
  const buildCowKhmer = (root: THREE.Group): void => {
    addBasePad(root, 1.02, matGrassPad);
    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const torso = makeMesh(capsuleGeo, matCowBrown, 0.64, 0.88, 0.66);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.84, 0);
    bodyRig.add(torso);
    const hump = makeMesh(sphereGeo, matCowBrown, 0.18, 0.2, 0.2);
    hump.position.set(0, 1.14, 0.34);
    bodyRig.add(hump);

    bodyRig.add(
      makeLeg(-0.22, 0.68, 0.42, 0.082, 0.68, matCowBrown, matHoof, "legFL"),
      makeLeg(0.22, 0.68, 0.42, 0.082, 0.68, matCowBrown, matHoof, "legFR"),
      makeLeg(-0.22, 0.68, -0.44, 0.088, 0.68, matCowBrown, matHoof, "legBL"),
      makeLeg(0.22, 0.68, -0.44, 0.088, 0.68, matCowBrown, matHoof, "legBR")
    );

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(0, 1.08, 0.72);
    head.add(makeMesh(boxGeo, matCowBrown, 0.3, 0.28, 0.42));
    const muzzle = makeMesh(boxGeo, matCreamWhite, 0.24, 0.16, 0.14);
    muzzle.position.set(0, -0.06, 0.22);
    head.add(muzzle);
    const nose = makeMesh(boxGeo, matNoseWet, 0.18, 0.06, 0.06, false);
    nose.position.set(0, -0.04, 0.29);
    head.add(nose);
    addCuteEyes(head, 0.12, 0.06, 0.19, 0.03);
    for (const side of [-1, 1]) {
      const horn = makeMesh(coneGeo, matHornIvory, 0.036, 0.24, 0.036);
      horn.rotation.z = -side * 0.62;
      horn.position.set(side * 0.18, 0.18, -0.02);
      head.add(horn);
      const ear = makeMesh(sphereGeo, matCowBrown, 0.11, 0.055, 0.06);
      ear.position.set(side * 0.22, 0.08, -0.05);
      ear.name = side < 0 ? "earL" : "earR";
      head.add(ear);
    }
    const bell = makeMesh(cylGeo, matBrass, 0.055, 0.095, 0.055);
    bell.position.set(0, -0.24, -0.08);
    head.add(bell);
    bodyRig.add(head);

    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(0, 0.94, -0.74);
    tail.add(makeMesh(cylGeo, matCowBrown, 0.032, 0.56, 0.032));
    const tuft = makeMesh(sphereLowGeo, matDarkMane, 0.058, 0.11, 0.058);
    tuft.position.y = -0.32;
    tail.add(tuft);
    bodyRig.add(tail);

    addJoyHearts(root, 1.56);
  };

  // --- 11. Cambodian Water Buffalo ---
  const buildBuffaloWater = (root: THREE.Group): void => {
    addBasePad(root, 1.08, matMud);
    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const torso = makeMesh(capsuleGeo, matBuffaloSlate, 0.72, 0.94, 0.72);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.82, 0);
    bodyRig.add(torso);
    bodyRig.add(
      makeLeg(-0.26, 0.62, 0.44, 0.105, 0.62, matBuffaloSlate, matHoof, "legFL"),
      makeLeg(0.26, 0.62, 0.44, 0.105, 0.62, matBuffaloSlate, matHoof, "legFR"),
      makeLeg(-0.26, 0.62, -0.46, 0.11, 0.62, matBuffaloSlate, matHoof, "legBL"),
      makeLeg(0.26, 0.62, -0.46, 0.11, 0.62, matBuffaloSlate, matHoof, "legBR")
    );

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(0, 0.98, 0.78);
    head.add(makeMesh(boxGeo, matBuffaloSlate, 0.34, 0.3, 0.44));
    const nose = makeMesh(boxGeo, matNoseWet, 0.22, 0.11, 0.08, false);
    nose.position.set(0, -0.06, 0.24);
    head.add(nose);
    addCuteEyes(head, 0.135, 0.06, 0.19, 0.03);
    // Iconic wide sweeping crescent buffalo horns
    const hornArc = makeMesh(torusGeo, matHornDark, 0.38, 0.26, 0.18);
    hornArc.rotation.x = Math.PI * 0.42;
    hornArc.position.set(0, 0.22, -0.06);
    head.add(hornArc);
    bodyRig.add(head);

    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(0, 0.88, -0.78);
    tail.add(makeMesh(cylGeo, matBuffaloSlate, 0.038, 0.56, 0.038));
    const tuft = makeMesh(sphereLowGeo, matHornDark, 0.068, 0.12, 0.068);
    tuft.position.y = -0.32;
    tail.add(tuft);
    bodyRig.add(tail);

    addJoyHearts(root, 1.56);
  };

  // --- 12. White Farm Goat ---
  const buildGoatWhite = (root: THREE.Group): void => {
    addBasePad(root, 0.76, matGrassPad);
    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const torso = makeMesh(capsuleGeo, matCreamWhite, 0.42, 0.56, 0.44);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.58, 0);
    bodyRig.add(torso);
    bodyRig.add(
      makeLeg(-0.14, 0.48, 0.26, 0.056, 0.48, matCreamWhite, matHoof, "legFL"),
      makeLeg(0.14, 0.48, 0.26, 0.056, 0.48, matCreamWhite, matHoof, "legFR"),
      makeLeg(-0.14, 0.48, -0.26, 0.06, 0.48, matCreamWhite, matHoof, "legBL"),
      makeLeg(0.14, 0.48, -0.26, 0.06, 0.48, matCreamWhite, matHoof, "legBR")
    );

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(0, 0.82, 0.46);
    head.add(makeMesh(sphereGeo, matCreamWhite, 0.16, 0.15, 0.22));
    const beard = makeMesh(coneGeo, matCreamWhite, 0.055, 0.14, 0.055);
    beard.rotation.z = Math.PI;
    beard.position.set(0, -0.17, 0.12);
    head.add(beard);
    addCuteEyes(head, 0.088, 0.04, 0.16, 0.024);
    for (const side of [-1, 1]) {
      const horn = makeMesh(coneGeo, matHornIvory, 0.028, 0.2, 0.028);
      horn.rotation.x = -0.5;
      horn.rotation.z = -side * 0.2;
      horn.position.set(side * 0.075, 0.16, -0.02);
      head.add(horn);
      const ear = makeMesh(sphereGeo, matCreamWhite, 0.085, 0.04, 0.042);
      ear.position.set(side * 0.16, 0.05, -0.02);
      head.add(ear);
    }
    const collar = makeMesh(torusGeo, matCollarRed, 0.13, 0.13, 0.12);
    collar.rotation.x = Math.PI / 2 - 0.3;
    collar.position.set(0, -0.14, -0.08);
    head.add(collar);
    bodyRig.add(head);

    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(0, 0.68, -0.44);
    const tSeg = makeMesh(coneGeo, matCreamWhite, 0.058, 0.16, 0.058);
    tSeg.rotation.x = -0.4;
    tSeg.position.y = 0.08;
    tail.add(tSeg);
    bodyRig.add(tail);

    addJoyHearts(root, 1.24);
  };

  // --- 13. Fluffy Wool Sheep ---
  const buildSheepFluffy = (root: THREE.Group): void => {
    addBasePad(root, 0.78, matGrassPad);
    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    // Multi-puff wool cloud fleece
    const puffCoords: readonly [number, number, number, number][] = [
      [0, 0.56, 0, 0.34],
      [-0.16, 0.54, 0.18, 0.24],
      [0.16, 0.54, 0.18, 0.24],
      [-0.16, 0.54, -0.18, 0.25],
      [0.16, 0.54, -0.18, 0.25],
      [0, 0.7, 0.06, 0.24],
      [0, 0.68, -0.16, 0.22],
    ];
    for (const [px, py, pz, r] of puffCoords) {
      const puff = makeMesh(sphereGeo, matWoolCloud, r, r * 0.92, r);
      puff.position.set(px, py, pz);
      bodyRig.add(puff);
    }

    bodyRig.add(
      makeLeg(-0.15, 0.38, 0.2, 0.054, 0.38, matDarkMane, matHoof, "legFL"),
      makeLeg(0.15, 0.38, 0.2, 0.054, 0.38, matDarkMane, matHoof, "legFR"),
      makeLeg(-0.15, 0.38, -0.22, 0.056, 0.38, matDarkMane, matHoof, "legBL"),
      makeLeg(0.15, 0.38, -0.22, 0.056, 0.38, matDarkMane, matHoof, "legBR")
    );

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(0, 0.64, 0.44);
    head.add(makeMesh(sphereGeo, matDarkMane, 0.155, 0.16, 0.19));
    const cap = makeMesh(sphereGeo, matWoolCloud, 0.145, 0.1, 0.12);
    cap.position.set(0, 0.12, -0.02);
    head.add(cap);
    addCuteEyes(head, 0.08, 0.025, 0.14, 0.024);
    for (const side of [-1, 1]) {
      const ear = makeMesh(sphereGeo, matDarkMane, 0.085, 0.042, 0.042);
      ear.position.set(side * 0.16, 0.03, -0.02);
      head.add(ear);
    }
    bodyRig.add(head);

    const tail = makeMesh(sphereLowGeo, matWoolCloud, 0.085, 0.085, 0.09);
    tail.position.set(0, 0.56, -0.44);
    tail.name = "petTail";
    bodyRig.add(tail);

    addJoyHearts(root, 1.12);
  };

  // --- 14. Chestnut Pony / Horse ---
  const buildHorsePony = (root: THREE.Group): void => {
    addBasePad(root, 0.98, matGrassPad);
    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.y = 0.036;
    root.add(bodyRig);

    const torso = makeMesh(capsuleGeo, matChestnut, 0.5, 0.78, 0.54);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.78, 0);
    bodyRig.add(torso);
    bodyRig.add(
      makeLeg(-0.17, 0.64, 0.36, 0.068, 0.64, matChestnut, matHoof, "legFL"),
      makeLeg(0.17, 0.64, 0.36, 0.068, 0.64, matChestnut, matHoof, "legFR"),
      makeLeg(-0.17, 0.64, -0.38, 0.072, 0.64, matChestnut, matHoof, "legBL"),
      makeLeg(0.17, 0.64, -0.38, 0.072, 0.64, matChestnut, matHoof, "legBR")
    );

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(0, 0.94, 0.52);
    const neck = makeMesh(capsuleGeo, matChestnut, 0.24, 0.38, 0.28);
    neck.rotation.x = 0.52;
    neck.position.set(0, 0.16, 0.1);
    head.add(neck);
    const mane = makeMesh(boxGeo, matDarkMane, 0.065, 0.42, 0.12);
    mane.rotation.x = 0.52;
    mane.position.set(0, 0.22, -0.02);
    head.add(mane);
    const skull = makeMesh(boxGeo, matChestnut, 0.21, 0.2, 0.38);
    skull.rotation.x = 0.4;
    skull.position.set(0, 0.32, 0.3);
    head.add(skull);
    const bridle = makeMesh(torusGeo, matBrass, 0.125, 0.125, 0.06);
    bridle.rotation.x = 0.4;
    bridle.position.set(0, 0.25, 0.4);
    head.add(bridle);
    addCuteEyes(head, 0.105, 0.36, 0.28, 0.026);
    for (const side of [-1, 1]) {
      const ear = makeMesh(coneGeo, matChestnut, 0.036, 0.13, 0.036);
      ear.position.set(side * 0.072, 0.47, 0.16);
      head.add(ear);
    }
    bodyRig.add(head);

    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(0, 0.86, -0.62);
    const tPlume = makeMesh(capsuleGeo, matDarkMane, 0.12, 0.52, 0.12);
    tPlume.rotation.x = -0.22;
    tPlume.position.set(0, -0.28, -0.1);
    tail.add(tPlume);
    bodyRig.add(tail);

    addJoyHearts(root, 1.56);
  };

  // --- 15. Colorful Parrot on Wooden Perch ---
  const buildParrotMacaw = (root: THREE.Group): void => {
    const base = makeMesh(cylGeo, matWood, 0.36, 0.06, 0.36);
    base.position.y = 0.03;
    root.add(base);
    const pole = makeMesh(cylGeo, matWood, 0.038, 1.05, 0.038);
    pole.position.y = 0.56;
    root.add(pole);
    const bar = makeMesh(cylGeo, matWood, 0.034, 0.56, 0.034);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = 1.06;
    root.add(bar);
    const cup = makeMesh(cylGeo, matSteelBowl, 0.072, 0.065, 0.072);
    cup.position.set(0.24, 1.08, 0);
    root.add(cup);

    const bodyRig = new THREE.Group();
    bodyRig.name = "petBody";
    bodyRig.position.set(-0.02, 1.09, 0);
    root.add(bodyRig);

    const torso = makeMesh(capsuleGeo, matFeatherGreen, 0.18, 0.24, 0.18);
    torso.position.set(0, 0.18, 0);
    bodyRig.add(torso);
    const belly = makeMesh(sphereGeo, matCombRed, 0.09, 0.13, 0.09);
    belly.position.set(0, 0.16, 0.07);
    bodyRig.add(belly);

    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.name = side < 0 ? "wingL" : "wingR";
      wing.position.set(side * 0.105, 0.22, -0.02);
      const featherTop = makeMesh(capsuleGeo, matFeatherBlue, 0.055, 0.22, 0.09);
      featherTop.position.set(side * 0.04, -0.08, -0.03);
      wing.add(featherTop);
      bodyRig.add(wing);
    }

    const head = new THREE.Group();
    head.name = "petHead";
    head.position.set(0, 0.38, 0.04);
    head.add(makeMesh(sphereGeo, matCombRed, 0.105, 0.1, 0.105));
    const beak = makeMesh(coneGeo, matHornIvory, 0.036, 0.085, 0.042);
    beak.rotation.x = Math.PI * 0.62;
    beak.position.set(0, -0.018, 0.115);
    head.add(beak);
    addCuteEyes(head, 0.075, 0.024, 0.068, 0.018);
    bodyRig.add(head);

    const tail = new THREE.Group();
    tail.name = "petTail";
    tail.position.set(0, 0.06, -0.1);
    const plume = makeMesh(capsuleGeo, matFeatherBlue, 0.062, 0.42, 0.04);
    plume.rotation.x = 0.22;
    plume.position.y = -0.22;
    tail.add(plume);
    bodyRig.add(tail);

    addJoyHearts(root, 1.66);
  };

  // --- 16. Goldfish Aquarium Bowl ---
  const buildGoldfishBowl = (root: THREE.Group): void => {
    const stand = makeMesh(cylGeo, matWood, 0.42, 0.12, 0.42);
    stand.position.y = 0.06;
    root.add(stand);
    const rimWood = makeMesh(torusGeo, matBrass, 0.34, 0.34, 0.12);
    rimWood.rotation.x = Math.PI / 2;
    rimWood.position.y = 0.125;
    root.add(rimWood);

    // Pebbles & mini aquatic plants inside bowl
    for (let i = 0; i < 6; i += 1) {
      const ang = (i * Math.PI * 2) / 6;
      const peb = makeMesh(sphereLowGeo, matPebble, 0.075, 0.042, 0.068, false);
      peb.position.set(Math.cos(ang) * 0.16, 0.2, Math.sin(ang) * 0.16);
      root.add(peb);
    }
    for (const s of [-0.14, 0.12]) {
      const stem = makeMesh(coneGeo, matFeatherGreen, 0.045, 0.32, 0.025, false);
      stem.position.set(s, 0.35, -0.1);
      stem.rotation.z = s * 0.9;
      root.add(stem);
    }

    // Orbiting goldfish group
    const fishGroup = new THREE.Group();
    fishGroup.name = "petSwimmers";
    fishGroup.position.y = 0.46;
    for (let i = 0; i < 3; i += 1) {
      const fish = new THREE.Group();
      fish.name = `fish_${i}`;
      const fMat = i === 1 ? matGoldfishWhite : matGoldfish;
      fish.add(makeMesh(sphereGeo, fMat, 0.046, 0.056, 0.095, false));
      const fTail = makeMesh(coneGeo, fMat, 0.018, 0.072, 0.062, false);
      fTail.rotation.x = -Math.PI / 2;
      fTail.position.z = -0.105;
      fish.add(fTail);
      fishGroup.add(fish);
    }
    root.add(fishGroup);

    // Rising bubbles
    const bubbles = new THREE.Group();
    bubbles.name = "petBubbles";
    for (let i = 0; i < 4; i += 1) {
      const b = makeMesh(sphereLowGeo, matBubble, 0.022, 0.022, 0.022, false);
      b.name = `bubble_${i}`;
      bubbles.add(b);
    }
    root.add(bubbles);

    // Translucent water core & outer physical glass dome
    const water = makeMesh(sphereGeo, matAquariumWater, 0.42, 0.36, 0.42, false);
    water.position.y = 0.46;
    water.renderOrder = 2;
    root.add(water);
    const glass = makeMesh(domeGeo, matGlassBowl, 0.46, 0.42, 0.46, false);
    glass.position.y = 0.48;
    glass.rotation.x = Math.PI;
    glass.renderOrder = 3;
    root.add(glass);

    addJoyHearts(root, 1.02);
  };

  const createPetProp = (propType: string): THREE.Group | null => {
    const root = new THREE.Group();
    root.userData.petType = propType;
    root.userData.petAutoActive = true;
    root.userData.petPlayBurstUntil = 0;

    switch (propType) {
      case "pet_dog_golden":
        buildDogGolden(root);
        return root;
      case "pet_dog_puppy":
        buildDogPuppy(root);
        return root;
      case "pet_cat_orange":
        buildCatOrange(root);
        return root;
      case "pet_cat_white_kitten":
        buildCatWhiteKitten(root);
        return root;
      case "pet_rabbit_floppy":
        buildRabbitFloppy(root);
        return root;
      case "pet_chicken_rooster":
        buildRooster(root);
        return root;
      case "pet_hen_chicks":
        buildHenChicks(root);
        return root;
      case "pet_duck_family":
        buildDuckFamily(root);
        return root;
      case "pet_pig_pink":
        buildPigPink(root);
        return root;
      case "pet_cow_khmer":
        buildCowKhmer(root);
        return root;
      case "pet_buffalo_water":
        buildBuffaloWater(root);
        return root;
      case "pet_goat_white":
        buildGoatWhite(root);
        return root;
      case "pet_sheep_fluffy":
        buildSheepFluffy(root);
        return root;
      case "pet_horse_pony":
        buildHorsePony(root);
        return root;
      case "pet_parrot_macaw":
        buildParrotMacaw(root);
        return root;
      case "pet_goldfish_bowl":
        buildGoldfishBowl(root);
        return root;
      default:
        return null;
    }
  };

  const updatePetProp = (root: THREE.Group, timeSec: number, phaseOffset: number): void => {
    const petType = root.userData.petType;
    if (typeof petType !== "string") return;

    const autoActive = root.userData.petAutoActive !== false;
    const burstUntil = Number(root.userData.petPlayBurstUntil ?? 0);
    const isGreeting = root.userData.petGreeting === true;
    const isBurst = burstUntil > timeSec;
    const isExcited = isBurst || isGreeting;
    const moveSpeed = Math.max(0, Number(root.userData.petMoveSpeed ?? 0));
    const isWalking = moveSpeed > 0.08;
    const localX = Number(root.userData.petLocalX ?? 0);
    const localZ = Number(root.userData.petLocalZ ?? 0);
    const localFlyY = Math.max(0, Number(root.userData.petLocalFlyY ?? 0));
    const hasRoamYaw = typeof root.userData.petLocalYaw === "number";
    const localYaw = hasRoamYaw ? (root.userData.petLocalYaw as number) : 0;
    const lookAtLocalYaw =
      typeof root.userData.petLookAtLocalYaw === "number"
        ? (root.userData.petLookAtLocalYaw as number)
        : null;
    const speed = isExcited
      ? 2.25
      : isWalking
        ? Math.min(2.1, 1.0 + moveSpeed * 0.65)
        : autoActive
          ? 1.0
          : 0.08;
    const t = timeSec * speed + phaseOffset;

    const body = root.getObjectByName("petBody");
    const head = root.getObjectByName("petHead");
    const tail = root.getObjectByName("petTail");
    const earL = root.getObjectByName("earL");
    const earR = root.getObjectByName("earR");
    const wingL = root.getObjectByName("wingL");
    const wingR = root.getObjectByName("wingR");
    const legFL = root.getObjectByName("legFL");
    const legFR = root.getObjectByName("legFR");
    const legBL = root.getObjectByName("legBL");
    const legBR = root.getObjectByName("legBR");
    const toy = root.getObjectByName("petToy");
    const babies = root.getObjectByName("petBabies");
    const swimmers = root.getObjectByName("petSwimmers");
    const bubbles = root.getObjectByName("petBubbles");
    const hearts = root.getObjectByName("petJoyHearts");

    // 1. Happy bounce / breathing / yard-roaming / flying body motion (base pad/bowl/perch stays anchored at 0,0)
    if (body) {
      if (petType === "pet_parrot_macaw") {
        const isAirborne = localFlyY > 0.08 || isWalking;
        body.position.x = localX;
        body.position.z = localZ;
        body.position.y =
          1.09 +
          localFlyY +
          (isAirborne
            ? Math.sin(t * 7.2) * 0.065
            : isExcited
              ? Math.abs(Math.sin(t * 5.2)) * 0.08
              : Math.sin(t * 2.2) * 0.014);
        body.rotation.x = isAirborne ? 0.2 : 0;
        body.rotation.y = isAirborne && hasRoamYaw
          ? localYaw
          : lookAtLocalYaw !== null
            ? lookAtLocalYaw + Math.sin(t * 2.2) * 0.14
            : hasRoamYaw
              ? localYaw
              : Math.sin(t * 1.1) * (isExcited ? 0.35 : 0.16);
      } else if (petType === "pet_rabbit_floppy") {
        const hopAmp = isWalking ? 0.2 : isExcited ? 0.24 : 0.08;
        const hopRate = isWalking ? 5.8 : isExcited ? 4.5 : 2.4;
        const hop = isExcited || isWalking
          ? Math.abs(Math.sin(t * hopRate)) * hopAmp
          : Math.max(0, Math.sin(t * hopRate)) * hopAmp;
        body.position.x = localX;
        body.position.z = localZ;
        body.position.y = 0.036 + hop;
        body.rotation.x = -hop * 0.65;
        body.rotation.y = hasRoamYaw ? localYaw : 0;
      } else if (petType === "pet_dog_puppy" || petType === "pet_cat_white_kitten") {
        const hopAmp = isExcited ? 0.18 : isWalking ? 0.09 : 0.04;
        const hopRate = isExcited ? 5.0 : isWalking ? 5.6 : 2.2;
        const hop = isExcited || isWalking
          ? Math.abs(Math.sin(t * hopRate)) * hopAmp
          : Math.max(0, Math.sin(t * hopRate)) * hopAmp;
        body.position.x = localX;
        body.position.z = localZ;
        body.position.y = 0.036 + hop;
        body.rotation.y = hasRoamYaw
          ? localYaw + Math.sin(t * 1.4) * (isExcited && !isWalking ? 0.22 : 0.05)
          : Math.sin(t * 1.4) * (isExcited ? 0.28 : 0.08);
      } else {
        const breath = Math.sin(t * 2.4) * 0.016;
        const walkBob = isWalking ? Math.abs(Math.sin(t * 5.2)) * 0.042 : 0;
        const joyHop = isExcited ? Math.abs(Math.sin(t * 4.8)) * 0.11 : 0;
        body.position.x = localX;
        body.position.z = localZ;
        body.position.y = 0.036 + breath + walkBob + joyHop;
        body.rotation.z = Math.sin(t * (isWalking ? 5.2 : 1.8)) * (isExcited ? 0.06 : isWalking ? 0.04 : 0.018);
        body.rotation.y = hasRoamYaw ? localYaw : 0;
      }
    }

    // 2. Expressive head nods & tilts
    if (head) {
      if (petType === "pet_chicken_rooster" || petType === "pet_hen_chicks") {
        const peck = !isWalking && Math.max(0, Math.sin(t * 2.2)) > 0.72 ? 0.45 : 0;
        head.rotation.x = peck + Math.sin(t * (isWalking ? 6.0 : 4.4)) * (isWalking ? 0.14 : 0.08);
        head.rotation.y = Math.sin(t * 1.3) * 0.26;
      } else if (petType === "pet_cow_khmer" || petType === "pet_buffalo_water" || petType === "pet_sheep_fluffy") {
        head.rotation.x = 0.08 + Math.sin(t * 1.5) * (isExcited ? 0.24 : 0.16);
        head.rotation.y = Math.sin(t * 0.9) * 0.18;
      } else {
        head.rotation.x = Math.sin(t * 2.1) * (isExcited ? 0.22 : 0.09);
        head.rotation.z = Math.sin(t * 1.6) * (isExcited ? 0.2 : 0.08);
        head.rotation.y = Math.sin(t * 1.1) * (isExcited ? 0.3 : 0.14);
      }
    }

    // 3. Lively tail wag / sway
    if (tail) {
      if (petType === "pet_dog_golden" || petType === "pet_dog_puppy" || petType === "pet_goat_white" || petType === "pet_pig_pink") {
        tail.rotation.y = Math.sin(t * (isExcited ? 11.5 : 6.8)) * (isExcited ? 0.62 : 0.4);
      } else if (petType === "pet_cat_orange" || petType === "pet_cat_white_kitten") {
        tail.rotation.z = Math.sin(t * 2.4) * (isExcited ? 0.5 : 0.36);
        tail.rotation.x = Math.cos(t * 1.8) * 0.18;
      } else if (petType === "pet_parrot_macaw" || petType === "pet_chicken_rooster") {
        tail.rotation.x = Math.sin(t * 3.0) * 0.18;
      } else {
        tail.rotation.z = Math.sin(t * 2.8) * (isExcited ? 0.42 : 0.22);
      }
    }

    // 4. Ear twitches
    if (earL && earR) {
      const twitch = Math.sin(t * 3.8) * (isExcited ? 0.22 : 0.09);
      earL.rotation.x = twitch;
      earR.rotation.x = -twitch * 0.8;
    }

    // 5. Wing flaps (rooster, duck, flying parrot)
    if (wingL && wingR) {
      const isParrotFlying = petType === "pet_parrot_macaw" && (localFlyY > 0.08 || isWalking);
      const flap = isParrotFlying
        ? 0.35 + Math.sin(t * 13.5) * 0.62
        : isExcited
          ? 0.42 + Math.sin(t * 12) * 0.38
          : Math.max(0, Math.sin(t * 1.6)) * (isWalking ? 0.24 : 0.14);
      wingL.rotation.z = -flap;
      wingR.rotation.z = flap;
    }

    // 6. Walking / trotting legs driven by actual yard movement speed
    if (legFL && legFR && legBL && legBR) {
      const stride = isWalking
        ? Math.min(0.55, 0.26 + moveSpeed * 0.16)
        : isExcited
          ? 0.34
          : autoActive
            ? 0.05
            : 0;
      const freq = isWalking ? 7.6 + moveSpeed * 2.1 : isExcited ? 8.2 : 2.6;
      const swing = Math.sin(t * freq) * stride;
      legFL.rotation.x = swing;
      legBR.rotation.x = swing;
      legFR.rotation.x = -swing;
      legBL.rotation.x = -swing;
    }

    // 7. Rolling yarn toy for white kitten (stays near home cushion)
    if (toy) {
      toy.rotation.x = t * 2.4;
      toy.rotation.z = t * 1.7;
      toy.position.x = 0.28 + Math.sin(t * 1.8) * (isExcited ? 0.1 : 0.04);
      toy.position.z = 0.22 + Math.cos(t * 1.8) * (isExcited ? 0.1 : 0.04);
    }

    // 8. Orbiting baby chicks & ducklings follow their roaming mother
    if (babies) {
      babies.position.x = localX;
      babies.position.z = localZ;
      for (let i = 0; i < babies.children.length; i += 1) {
        const b = babies.children[i];
        const baseAng = (i * Math.PI * 2) / Math.max(1, babies.children.length) + t * (isExcited ? 1.5 : isWalking ? 1.05 : 0.55);
        const rad = petType === "pet_duck_family" ? 0.42 : 0.46;
        b.position.x = Math.cos(baseAng) * rad;
        b.position.z = Math.sin(baseAng) * rad;
        b.position.y = 0.036 + Math.abs(Math.sin(t * 5.2 + i * 2.1)) * (isExcited ? 0.09 : isWalking ? 0.06 : 0.03);
        b.rotation.y = -baseAng;
      }
    }

    // 9. Swimming goldfish & rising bubbles (lively back-and-forth figure-8 across the full glass bowl!)
    if (swimmers) {
      const swimBoost = isExcited ? 2.1 : 1.45;
      for (let i = 0; i < swimmers.children.length; i += 1) {
        const f = swimmers.children[i];
        const ang = t * (1.35 + i * 0.26) * swimBoost + (i * Math.PI * 2) / 3;
        const r = 0.18 + i * 0.055;
        const fx = Math.cos(ang) * r;
        const fz = Math.sin(ang * (i % 2 === 0 ? 1 : 2)) * r;
        f.position.set(fx, Math.sin(t * 2.0 * swimBoost + i * 2) * 0.11, fz);
        f.rotation.y = -ang + Math.PI / 2;
      }
    }
    if (bubbles) {
      for (let i = 0; i < bubbles.children.length; i += 1) {
        const b = bubbles.children[i];
        const cycle = (t * 0.55 + i * 0.27) % 1;
        b.position.set(
          Math.sin(i * 2.3 + t * 2.4) * 0.14,
          0.24 + cycle * 0.46,
          Math.cos(i * 1.9 + t * 2.1) * 0.14
        );
        b.scale.setScalar(0.6 + cycle * 0.8);
      }
    }

    // 10. Floating joy hearts follow the roaming/flying pet when touched or greeting owner/human!
    if (hearts) {
      hearts.position.x = petType === "pet_goldfish_bowl" ? 0 : localX;
      hearts.position.z = petType === "pet_goldfish_bowl" ? 0 : localZ;
      hearts.position.y = petType === "pet_parrot_macaw" ? 1.48 + localFlyY : hearts.position.y;
      for (let i = 0; i < hearts.children.length; i += 1) {
        const h = hearts.children[i];
        if (!isExcited) {
          h.visible = false;
        } else {
          h.visible = true;
          const p = (timeSec * 1.15 + i * 0.34) % 1;
          h.position.set(
            Math.sin(timeSec * 3.5 + i * 2.1) * 0.22 + (i - 1) * 0.16,
            p * 0.58,
            Math.cos(timeSec * 2.8 + i * 1.7) * 0.12
          );
          const sc = (1 - p * 0.35) * (0.7 + Math.sin(p * Math.PI) * 0.45);
          h.scale.setScalar(sc);
        }
      }
    }
  };

  return {
    createPetProp,
    updatePetProp,
  };
}
