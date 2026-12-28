import * as THREE from "three";

export interface ConstructionBuilderDeps {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
}

export interface Story3DConstructionBuilder {
  createConstructionProp: (propType: string) => THREE.Group | null;
  updateConstructionProp: (root: THREE.Group, timeSec: number, phaseOffset: number) => void;
}

/**
 * Shared procedural PBR builder & live animator for 12 animated 3D house construction
 * tools & heavy equipment props.
 * Each model is a composite multi-part THREE.Group grounded flush at y = 0 with varied
 * PBR roughness/metalness contrast (painted safety yellow steel, brushed steel blades,
 * matte timber, rough concrete/bricks, rubber tires, amber warning beacons, welding arcs),
 * continuous lively animation, auto-active toggle, and touch/proximity work-burst acceleration.
 */
export function createStory3DConstructionBuilder(
  deps: ConstructionBuilderDeps
): Story3DConstructionBuilder {
  const { trackGeo, trackMat } = deps;

  // --- Shared PBR Materials (distinct roughness/metalness across adjacent parts) ---
  const matSafetyYellow = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.34, metalness: 0.28 })
  );
  const matSafetyOrange = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.36, metalness: 0.22 })
  );
  const matToolRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.36 })
  );
  const matWelderBlue = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.34, metalness: 0.34 })
  );
  const matSteelDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.78 })
  );
  const matSteelBright = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.92 })
  );
  const matGalvanized = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.38, metalness: 0.72 })
  );
  const matBrass = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.24, metalness: 0.88 })
  );
  const matRubber = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92, metalness: 0.05 })
  );
  const matWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.8, metalness: 0.03 })
  );
  const matWoodLight = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.76, metalness: 0.03 })
  );
  const matBrick = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.9, metalness: 0.02 })
  );
  const matBrickRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.88, metalness: 0.02 })
  );
  const matConcrete = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.92, metalness: 0.03 })
  );
  const matConcreteWet = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.48, metalness: 0.08 })
  );
  const matCementBag = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.94, metalness: 0.02 })
  );
  const matSoil = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.96, metalness: 0.02 })
  );
  const matWallCream = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.86, metalness: 0.02 })
  );
  const matPaintTeal = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.34, metalness: 0.08 })
  );
  const matGlassCab = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      roughness: 0.1,
      metalness: 0.25,
      transparent: true,
      opacity: 0.56,
    })
  );
  const matAmberBeacon = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      roughness: 0.22,
    })
  );
  const matFloodGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfde047,
      emissiveIntensity: 1.6,
      roughness: 0.18,
    })
  );
  const matWeldArc = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    })
  );
  const matSpark = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    })
  );
  const matSawdust = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  const matDust = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xd6d3d1,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
    })
  );
  const matSmoke = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );

  // --- Shared Particle Geometries ---
  const sparkGeo = trackGeo(new THREE.OctahedronGeometry(0.028, 0));
  const puffGeo = trackGeo(new THREE.SphereGeometry(0.062, 7, 6));
  const clodGeo = trackGeo(new THREE.DodecahedronGeometry(0.044, 0));
  const boxGeo1 = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const cylGeo1 = trackGeo(new THREE.CylinderGeometry(1, 1, 1, 10));

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx = 1,
    sy = 1,
    sz = 1,
    rx = 0,
    ry = 0,
    rz = 0,
    castShadow = true
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const addParticles = (
    parent: THREE.Object3D,
    name: string,
    count: number,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    baseX: number,
    baseY: number,
    baseZ: number,
    riseH: number,
    driftX: number,
    spread = 0.14
  ): void => {
    const grp = new THREE.Group();
    grp.name = name;
    for (let i = 0; i < count; i += 1) {
      const p = new THREE.Mesh(geo, mat);
      p.userData.baseX = baseX + (((i * 37) % 10) / 10 - 0.5) * spread;
      p.userData.baseY = baseY;
      p.userData.baseZ = baseZ + (((i * 53) % 10) / 10 - 0.5) * spread;
      p.userData.riseH = riseH;
      p.userData.driftX = driftX + (((i * 19) % 10) / 10 - 0.5) * 0.24;
      p.userData.phase = i / Math.max(1, count);
      grp.add(p);
    }
    parent.add(grp);
  };

  const addWheel = (parent: THREE.Object3D, x: number, y: number, z: number, radius = 0.16): THREE.Group => {
    const w = new THREE.Group();
    w.userData.isBuildWheel = true;
    w.position.set(x, y, z);
    const tire = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(radius, radius * 0.28, 8, 16)), matRubber);
    tire.castShadow = true;
    w.add(tire);
    const hub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, radius * 0.34, 10)), matSteelBright);
    hub.rotation.x = Math.PI / 2;
    w.add(hub);
    parent.add(w);
    return w;
  };

  const createConstructionProp = (propType: string): THREE.Group | null => {
    if (!propType.startsWith("build_")) return null;
    const root = new THREE.Group();
    root.userData.constructionType = propType;
    root.userData.constructionAutoActive = true;

    switch (propType) {
      case "build_concrete_mixer": {
        // Steel chassis frame grounded on two pneumatic wheels + front stand leg
        addMesh(root, boxGeo1, matSteelDark, 0, 0.24, 0, 1.18, 0.08, 0.62);
        addWheel(root, -0.36, 0.2, -0.36, 0.16);
        addWheel(root, -0.36, 0.2, 0.36, 0.16);
        addMesh(root, boxGeo1, matSteelDark, 0.44, 0.14, 0, 0.08, 0.24, 0.38);
        // Side A-frame yoke supports
        for (const sz of [-0.32, 0.32]) {
          addMesh(root, boxGeo1, matSteelDark, -0.04, 0.58, sz, 0.09, 0.68, 0.08);
        }
        // Motor housing box
        const motor = new THREE.Group();
        motor.name = "buildVibeGroup";
        addMesh(motor, boxGeo1, matSafetyOrange, -0.46, 0.56, 0, 0.38, 0.42, 0.44);
        addMesh(motor, boxGeo1, matSteelDark, -0.46, 0.78, 0, 0.34, 0.05, 0.4);
        root.add(motor);
        // Tilted spinning concrete mixing drum
        const drumTilt = new THREE.Group();
        drumTilt.position.set(0.08, 0.88, 0);
        drumTilt.rotation.z = -0.52;
        const drum = new THREE.Group();
        drum.name = "buildSpinDrum";
        const drumLower = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.28, 0.42, 16)), matSafetyOrange);
        drumLower.position.y = -0.16;
        drumLower.castShadow = true;
        drum.add(drumLower);
        const drumUpper = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.42, 0.4, 16)), matSafetyOrange);
        drumUpper.position.y = 0.25;
        drumUpper.castShadow = true;
        drum.add(drumUpper);
        const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.425, 0.03, 8, 18)), matSteelDark);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.05;
        drum.add(ring);
        const wetMix = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.21, 0.21, 0.06, 14)), matConcreteWet);
        wetMix.position.y = 0.42;
        drum.add(wetMix);
        for (let b = 0; b < 4; b += 1) {
          const a = (b / 4) * Math.PI * 2;
          addMesh(drum, boxGeo1, matSteelBright, Math.cos(a) * 0.28, 0.08, Math.sin(a) * 0.28, 0.05, 0.4, 0.04, 0, a, 0, false);
        }
        drumTilt.add(drum);
        root.add(drumTilt);
        // Hand tip wheel
        const tipWheel = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.22, 0.025, 8, 18)), matSafetyYellow);
        tipWheel.position.set(0.02, 0.84, 0.48);
        root.add(tipWheel);
        // Fresh concrete pile on ground beside chute
        const pile = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.42, 0.24, 14)), matConcreteWet);
        pile.position.set(0.68, 0.12, 0);
        pile.receiveShadow = true;
        root.add(pile);
        addParticles(root, "buildDustGroup", 6, puffGeo, matDust, 0.38, 1.04, 0, 0.45, 0.22, 0.22);
        break;
      }

      case "build_excavator_mini": {
        // Rubber crawler tracks & undercarriage
        for (const tz of [-0.4, 0.4]) {
          addMesh(root, boxGeo1, matRubber, 0, 0.18, tz, 1.32, 0.26, 0.24);
          for (const wx of [-0.56, 0.56]) {
            const sprocket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 0.26, 12)), matSteelDark);
            sprocket.rotation.x = Math.PI / 2;
            sprocket.position.set(wx, 0.18, tz);
            root.add(sprocket);
          }
        }
        addMesh(root, boxGeo1, matSteelDark, 0, 0.26, 0, 0.86, 0.18, 0.62);
        // Front dozer blade
        addMesh(root, boxGeo1, matSafetyYellow, 0.78, 0.16, 0, 0.1, 0.24, 1.04);
        // Rotating upper cab & boom assembly
        const turret = new THREE.Group();
        turret.name = "buildTurretYaw";
        turret.position.set(0, 0.42, 0);
        addMesh(turret, boxGeo1, matSafetyYellow, -0.14, 0.22, 0, 0.92, 0.38, 0.78);
        addMesh(turret, boxGeo1, matSteelDark, -0.58, 0.22, 0, 0.14, 0.32, 0.72);
        // Cab frame + glass windows
        addMesh(turret, boxGeo1, matGlassCab, -0.02, 0.68, 0, 0.56, 0.56, 0.58, 0, 0, 0, false);
        addMesh(turret, boxGeo1, matSteelDark, -0.02, 0.98, 0, 0.64, 0.06, 0.64);
        for (const px of [-0.28, 0.24]) {
          for (const pz of [-0.27, 0.27]) {
            addMesh(turret, boxGeo1, matSteelDark, px, 0.68, pz, 0.05, 0.56, 0.05);
          }
        }
        // Flashing amber warning beacon on roof
        const beacon = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 0.11, 10)), matAmberBeacon);
        beacon.name = "buildBeacon";
        beacon.position.set(-0.18, 1.06, 0);
        turret.add(beacon);
        // Articulated digging boom
        const boom = new THREE.Group();
        boom.name = "buildArmPivot";
        boom.position.set(0.32, 0.36, 0);
        addMesh(boom, boxGeo1, matSafetyYellow, 0.36, 0.38, 0, 0.92, 0.14, 0.16, 0, 0, 0.62);
        addMesh(boom, boxGeo1, matSteelBright, 0.3, 0.2, 0, 0.58, 0.045, 0.045, 0, 0, 0.72);
        // Forearm stick + steel bucket
        const stick = new THREE.Group();
        stick.name = "buildStickPivot";
        stick.position.set(0.76, 0.66, 0);
        addMesh(stick, boxGeo1, matSafetyYellow, 0.22, -0.28, 0, 0.12, 0.78, 0.13, 0, 0, 0.44);
        const bucket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.16, 0.36, 5)), matSteelDark);
        bucket.rotation.x = Math.PI / 2;
        bucket.position.set(0.42, -0.62, 0);
        bucket.castShadow = true;
        stick.add(bucket);
        for (let t = -1; t <= 1; t += 1) {
          addMesh(stick, boxGeo1, matSteelBright, 0.58, -0.68, t * 0.12, 0.1, 0.03, 0.03);
        }
        boom.add(stick);
        turret.add(boom);
        root.add(turret);
        // Earth mound + flying soil clods
        const mound = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.55, 0.34, 12)), matSoil);
        mound.position.set(1.22, 0.17, 0.12);
        mound.receiveShadow = true;
        root.add(mound);
        addParticles(root, "buildDustGroup", 6, clodGeo, matSoil, 1.15, 0.26, 0.12, 0.46, -0.25, 0.26);
        break;
      }

      case "build_table_saw": {
        // Steel frame legs
        for (const lx of [-0.52, 0.52]) {
          for (const lz of [-0.34, 0.34]) {
            addMesh(root, boxGeo1, matSteelDark, lx, 0.36, lz, 0.06, 0.72, 0.06);
          }
        }
        // Main motor cabinet
        const cabinet = new THREE.Group();
        cabinet.name = "buildVibeGroup";
        addMesh(cabinet, boxGeo1, matToolRed, 0, 0.52, 0, 0.78, 0.42, 0.52);
        // Cast-iron work table top
        addMesh(cabinet, boxGeo1, matSteelBright, 0, 0.76, 0, 1.24, 0.06, 0.84);
        // Guide rip fence
        addMesh(cabinet, boxGeo1, matSafetyYellow, 0.26, 0.84, 0, 0.06, 0.12, 0.82);
        // Spinning circular toothed blade
        const blade = new THREE.Group();
        blade.name = "buildSpinBlade";
        blade.position.set(0, 0.82, 0);
        const disc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 22)), matSteelBright);
        disc.rotation.x = Math.PI / 2;
        blade.add(disc);
        for (let i = 0; i < 8; i += 1) {
          const a = (i / 8) * Math.PI * 2;
          const tooth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.05, 0.022)), matBrass);
          tooth.position.set(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0);
          tooth.rotation.z = a + 0.4;
          blade.add(tooth);
        }
        cabinet.add(blade);
        // Timber plank sliding gently across table
        const plank = new THREE.Group();
        plank.name = "buildSlidePlank";
        addMesh(plank, boxGeo1, matWoodLight, -0.02, 0.83, 0, 0.24, 0.06, 1.12);
        cabinet.add(plank);
        root.add(cabinet);
        addParticles(root, "buildSawdustGroup", 8, sparkGeo, matSawdust, 0, 0.94, 0.18, 0.42, 0.22, 0.18);
        break;
      }

      case "build_hammer_toolbox": {
        // Sturdy carpenter workbench
        for (const lx of [-0.62, 0.62]) {
          for (const lz of [-0.32, 0.32]) {
            addMesh(root, boxGeo1, matWood, lx, 0.36, lz, 0.08, 0.72, 0.08);
          }
        }
        addMesh(root, boxGeo1, matWood, 0, 0.22, 0, 1.24, 0.04, 0.56);
        addMesh(root, boxGeo1, matWoodLight, 0, 0.74, 0, 1.44, 0.08, 0.8);
        // Open red steel toolbox on left
        addMesh(root, boxGeo1, matToolRed, -0.4, 0.89, -0.1, 0.46, 0.22, 0.28);
        addMesh(root, boxGeo1, matToolRed, -0.4, 1.07, -0.22, 0.46, 0.16, 0.04, -0.4, 0, 0);
        addMesh(root, boxGeo1, matSteelBright, -0.4, 1.03, -0.1, 0.3, 0.03, 0.03);
        // Timber beam with shiny nails on right
        addMesh(root, boxGeo1, matWood, 0.34, 0.83, 0.1, 0.58, 0.1, 0.2);
        for (const nx of [0.22, 0.36, 0.48]) {
          addMesh(root, cylGeo1, matSteelBright, nx, 0.92, 0.1, 0.012, 0.1, 0.012);
        }
        // Yellow spirit level & tape measure accent
        addMesh(root, boxGeo1, matSafetyYellow, 0.18, 0.81, -0.24, 0.52, 0.05, 0.06);
        addMesh(root, boxGeo1, matSafetyOrange, -0.1, 0.83, 0.24, 0.12, 0.1, 0.1);
        // Animated swinging claw hammer striking nails
        const hammer = new THREE.Group();
        hammer.name = "buildSwingToolA";
        hammer.position.set(0.32, 1.26, 0.1);
        addMesh(hammer, cylGeo1, matWoodLight, -0.16, -0.12, 0, 0.022, 0.42, 0.022, 0, 0, 1.2);
        addMesh(hammer, boxGeo1, matSteelDark, 0.06, -0.22, 0, 0.1, 0.07, 0.24, 0, Math.PI / 2, 0.2);
        root.add(hammer);
        addParticles(root, "buildSparkGroup", 6, sparkGeo, matSpark, 0.36, 0.92, 0.1, 0.32, 0.08, 0.12);
        break;
      }

      case "build_drill_driver": {
        // Wooden framing post on steel base plate
        addMesh(root, boxGeo1, matSteelDark, 0, 0.05, 0, 1.18, 0.1, 0.78);
        addMesh(root, boxGeo1, matWood, 0.22, 0.52, 0, 0.24, 0.88, 0.24);
        addMesh(root, boxGeo1, matWoodLight, 0.22, 0.98, 0, 0.58, 0.12, 0.22);
        // Side stand holding tool charger battery pack
        addMesh(root, boxGeo1, matSteelDark, -0.4, 0.22, -0.18, 0.28, 0.34, 0.26);
        addMesh(root, boxGeo1, matSafetyYellow, -0.4, 0.43, -0.18, 0.18, 0.09, 0.16);
        // Animated cordless power drill reciprocating horizontally into beam
        const drill = new THREE.Group();
        drill.name = "buildSlideDrill";
        drill.position.set(-0.22, 0.68, 0);
        addMesh(drill, boxGeo1, matSafetyYellow, 0, 0.04, 0, 0.36, 0.14, 0.13);
        addMesh(drill, boxGeo1, matRubber, -0.06, -0.14, 0, 0.1, 0.24, 0.11, 0, 0, -0.2);
        addMesh(drill, boxGeo1, matRubber, -0.09, -0.28, 0, 0.16, 0.08, 0.14);
        // Chuck & spinning drill bit
        const bit = new THREE.Group();
        bit.name = "buildSpinBit";
        bit.position.set(0.24, 0.04, 0);
        const chuck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.052, 0.046, 0.1, 10)), matSteelDark);
        chuck.rotation.z = Math.PI / 2;
        bit.add(chuck);
        const rod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.018, 0.24, 8)), matSteelBright);
        rod.rotation.z = Math.PI / 2;
        rod.position.x = 0.16;
        bit.add(rod);
        drill.add(bit);
        // LED work light
        addMesh(drill, boxGeo1, matFloodGlow, 0.14, -0.04, 0, 0.04, 0.03, 0.05, 0, 0, 0, false);
        root.add(drill);
        addParticles(root, "buildSawdustGroup", 6, sparkGeo, matSawdust, 0.12, 0.66, 0.08, 0.28, -0.14, 0.12);
        break;
      }

      case "build_welder_station": {
        // Steel welding cart with wheels
        addMesh(root, boxGeo1, matSteelDark, -0.28, 0.09, 0, 0.72, 0.08, 0.56);
        addWheel(root, -0.52, 0.16, -0.32, 0.14);
        addWheel(root, -0.52, 0.16, 0.32, 0.14);
        // Blue electric arc welder unit
        addMesh(root, boxGeo1, matWelderBlue, -0.26, 0.38, 0, 0.44, 0.5, 0.42);
        addMesh(root, boxGeo1, matSteelDark, -0.03, 0.42, 0, 0.04, 0.32, 0.32);
        addMesh(root, boxGeo1, matFloodGlow, -0.01, 0.48, 0.08, 0.03, 0.06, 0.1, 0, 0, 0, false);
        // Tall shielding gas cylinder at back
        addMesh(root, cylGeo1, matGalvanized, -0.52, 0.58, -0.12, 0.1, 0.9, 0.1);
        addMesh(root, cylGeo1, matBrass, -0.52, 1.07, -0.12, 0.045, 0.1, 0.045);
        // Steel truss workpiece on sawhorse
        addMesh(root, boxGeo1, matSteelDark, 0.42, 0.34, 0, 0.68, 0.68, 0.08);
        addMesh(root, boxGeo1, matSteelBright, 0.42, 0.7, 0, 0.78, 0.08, 0.36);
        addMesh(root, boxGeo1, matSteelBright, 0.42, 0.92, 0, 0.08, 0.38, 0.32);
        // Glowing electric-blue pulsing welding arc
        const arc = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.11, 1)), matWeldArc);
        arc.name = "buildWeldArc";
        arc.position.set(0.36, 0.78, 0.08);
        root.add(arc);
        addParticles(root, "buildSparkGroup", 10, sparkGeo, matSpark, 0.36, 0.78, 0.08, 0.58, 0.28, 0.18);
        addParticles(root, "buildSmokeGroup", 5, puffGeo, matSmoke, 0.36, 0.9, 0.08, 0.62, -0.16, 0.16);
        break;
      }

      case "build_scaffolding_tower": {
        // 4 sturdy galvanized steel corner poles
        for (const px of [-0.66, 0.66]) {
          for (const pz of [-0.46, 0.46]) {
            addMesh(root, cylGeo1, matGalvanized, px, 1.15, pz, 0.042, 2.3, 0.042);
            addMesh(root, boxGeo1, matSteelDark, px, 0.03, pz, 0.18, 0.06, 0.18);
          }
        }
        // Two wooden plank deck tiers
        for (const dy of [1.04, 1.98]) {
          addMesh(root, boxGeo1, matWoodLight, 0, dy, 0, 1.38, 0.08, 0.96);
          addMesh(root, boxGeo1, matSafetyYellow, 0, dy + 0.38, -0.46, 1.36, 0.05, 0.05);
        }
        // Side cross X-braces
        for (const sideZ of [-0.46, 0.46]) {
          addMesh(root, boxGeo1, matGalvanized, 0, 0.54, sideZ, 1.62, 0.035, 0.035, 0, 0, 0.64);
          addMesh(root, boxGeo1, matGalvanized, 0, 0.54, sideZ, 1.62, 0.035, 0.035, 0, 0, -0.64);
        }
        // Top pulley boom arm
        addMesh(root, boxGeo1, matSafetyYellow, 0.86, 2.26, 0, 0.62, 0.07, 0.07);
        const beacon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 10, 8)), matAmberBeacon);
        beacon.name = "buildBeacon";
        beacon.position.set(-0.66, 2.38, 0.46);
        root.add(beacon);
        // Animated hoisting brick bundle rising and lowering on pulley rope
        const hoist = new THREE.Group();
        hoist.name = "buildHoistGroup";
        hoist.position.set(1.06, 1.25, 0);
        addMesh(hoist, cylGeo1, matSteelDark, 0, 0.52, 0, 0.015, 1.0, 0.015, 0, 0, 0, false);
        addMesh(hoist, boxGeo1, matWood, 0, 0, 0, 0.42, 0.05, 0.34);
        addMesh(hoist, boxGeo1, matBrickRed, -0.09, 0.1, 0, 0.18, 0.14, 0.24);
        addMesh(hoist, boxGeo1, matBrick, 0.1, 0.1, 0, 0.16, 0.14, 0.24);
        addMesh(hoist, boxGeo1, matBrickRed, 0, 0.24, 0, 0.22, 0.12, 0.22);
        root.add(hoist);
        break;
      }

      case "build_wheelbarrow_brick": {
        const cart = new THREE.Group();
        cart.name = "buildRockGroup";
        // Heavy yellow steel tray
        const tub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.28, 0.34, 6)), matSafetyYellow);
        tub.scale.set(1.22, 1, 0.88);
        tub.position.set(0.04, 0.5, 0);
        tub.castShadow = true;
        cart.add(tub);
        // Twin wooden handles & rear legs
        for (const hz of [-0.22, 0.22]) {
          addMesh(cart, cylGeo1, matWood, -0.1, 0.36, hz, 0.025, 1.38, 0.025, 0, 0, Math.PI / 2 - 0.08);
          addMesh(cart, boxGeo1, matSteelDark, -0.34, 0.18, hz, 0.045, 0.36, 0.045);
        }
        // Stacked red clay bricks & grey cement sack
        addMesh(cart, boxGeo1, matCementBag, -0.14, 0.68, 0, 0.38, 0.16, 0.36, 0, 0.12, 0);
        addMesh(cart, boxGeo1, matBrickRed, 0.16, 0.68, -0.09, 0.24, 0.14, 0.16);
        addMesh(cart, boxGeo1, matBrick, 0.18, 0.68, 0.1, 0.22, 0.14, 0.16);
        addMesh(cart, boxGeo1, matBrickRed, 0.16, 0.82, 0, 0.22, 0.12, 0.18);
        // Spinning front pneumatic wheel
        addWheel(cart, 0.58, 0.23, 0, 0.2);
        root.add(cart);
        break;
      }

      case "build_brick_wall_trowel": {
        // Concrete foundation strip footing
        addMesh(root, boxGeo1, matConcrete, 0, 0.07, 0, 1.56, 0.14, 0.56);
        // Staggered red brick courses being laid
        const rows = 5;
        for (let r = 0; r < rows; r += 1) {
          const count = r === rows - 1 ? 3 : 4;
          for (let c = 0; c < count; c += 1) {
            const bx = -0.5 + c * 0.34 + (r % 2 === 0 ? 0 : 0.11);
            addMesh(root, boxGeo1, (r + c) % 2 === 0 ? matBrickRed : matBrick, bx, 0.22 + r * 0.18, 0, 0.3, 0.15, 0.26);
          }
        }
        // Wet mortar bucket in front
        addMesh(root, cylGeo1, matSteelDark, -0.56, 0.2, 0.42, 0.18, 0.34, 0.18);
        addMesh(root, cylGeo1, matConcreteWet, -0.56, 0.36, 0.42, 0.16, 0.04, 0.16);
        // Animated mason trowel spreading mortar atop the wall
        const trowel = new THREE.Group();
        trowel.name = "buildSwingToolA";
        trowel.position.set(0.18, 1.12, 0.04);
        addMesh(trowel, boxGeo1, matSteelBright, 0, -0.02, 0, 0.24, 0.02, 0.14);
        addMesh(trowel, cylGeo1, matWood, -0.18, 0.04, 0, 0.022, 0.18, 0.022, 0, 0, 1.15);
        root.add(trowel);
        addParticles(root, "buildDustGroup", 5, puffGeo, matDust, 0.18, 1.1, 0.04, 0.36, 0.14, 0.24);
        break;
      }

      case "build_ladder_paint_roller": {
        // Painted wall section panel
        addMesh(root, boxGeo1, matWallCream, -0.44, 0.92, -0.18, 1.12, 1.84, 0.14);
        // Wet fresh teal painted stripe on wall
        addMesh(root, boxGeo1, matPaintTeal, -0.28, 0.88, -0.1, 0.48, 1.24, 0.02);
        // Paint roller tray on ground
        addMesh(root, boxGeo1, matSteelDark, -0.66, 0.05, 0.34, 0.38, 0.08, 0.28);
        addMesh(root, boxGeo1, matPaintTeal, -0.66, 0.08, 0.34, 0.32, 0.03, 0.22);
        // Aluminum A-frame step ladder
        for (const side of [-1, 1]) {
          addMesh(root, boxGeo1, matSteelBright, 0.42 + side * 0.22, 0.84, 0.24, 0.05, 1.72, 0.06, -0.18, 0, 0);
          addMesh(root, boxGeo1, matSteelBright, 0.42 + side * 0.22, 0.84, -0.24, 0.05, 1.72, 0.06, 0.18, 0, 0);
        }
        for (let s = 0; s < 4; s += 1) {
          const sy = 0.32 + s * 0.34;
          addMesh(root, boxGeo1, matSafetyYellow, 0.42, sy, 0.38 - s * 0.06, 0.46, 0.04, 0.11);
        }
        // Animated paint roller moving up and down along the wall
        const roller = new THREE.Group();
        roller.name = "buildBobPaint";
        roller.position.set(-0.28, 0.96, -0.02);
        addMesh(roller, cylGeo1, matPaintTeal, 0, 0, 0, 0.06, 0.34, 0.06, 0, 0, Math.PI / 2);
        addMesh(roller, cylGeo1, matWoodLight, 0, -0.28, 0.06, 0.018, 0.56, 0.018, 0.15, 0, 0);
        root.add(roller);
        break;
      }

      case "build_generator_light": {
        // Steel protective roll cage generator on rubber wheels
        addMesh(root, boxGeo1, matSteelDark, -0.22, 0.16, 0, 0.86, 0.08, 0.6);
        addWheel(root, -0.52, 0.16, -0.34, 0.15);
        addWheel(root, -0.52, 0.16, 0.34, 0.15);
        const gen = new THREE.Group();
        gen.name = "buildVibeGroup";
        addMesh(gen, boxGeo1, matSafetyYellow, -0.22, 0.44, 0, 0.72, 0.44, 0.48);
        addMesh(gen, boxGeo1, matSteelDark, 0.15, 0.44, 0, 0.04, 0.36, 0.4);
        // Spinning cooling fan on side
        const fan = new THREE.Group();
        fan.name = "buildSpinBlade";
        fan.position.set(-0.22, 0.44, 0.27);
        for (let f = 0; f < 4; f += 1) {
          addMesh(fan, boxGeo1, matSteelBright, 0, 0, 0, 0.06, 0.26, 0.02, 0, 0, (f / 4) * Math.PI);
        }
        gen.add(fan);
        root.add(gen);
        // Tall telescoping tripod floodlight tower
        addMesh(root, cylGeo1, matGalvanized, 0.52, 1.05, 0, 0.036, 2.08, 0.036);
        addMesh(root, boxGeo1, matSteelDark, 0.52, 0.08, 0, 0.56, 0.06, 0.56);
        const lampHead = new THREE.Group();
        lampHead.name = "buildBeacon";
        lampHead.position.set(0.52, 2.1, 0);
        addMesh(lampHead, boxGeo1, matSteelDark, 0, 0, 0, 0.62, 0.08, 0.12);
        for (const lx of [-0.2, 0.2]) {
          addMesh(lampHead, boxGeo1, matSteelDark, lx, 0.1, 0.03, 0.22, 0.18, 0.14);
          addMesh(lampHead, boxGeo1, matFloodGlow, lx, 0.1, 0.11, 0.18, 0.14, 0.03, 0, 0, 0, false);
        }
        root.add(lampHead);
        addParticles(root, "buildSmokeGroup", 5, puffGeo, matSmoke, -0.46, 0.72, -0.14, 0.54, -0.22, 0.14);
        break;
      }

      case "build_tower_crane": {
        // Ballast concrete base pad
        addMesh(root, boxGeo1, matConcrete, 0, 0.1, 0, 1.38, 0.2, 1.38);
        addMesh(root, boxGeo1, matSteelDark, 0, 0.24, 0, 0.72, 0.08, 0.72);
        // Lattice steel mast tower (4 corner chords + cross bracing)
        for (const cx of [-0.18, 0.18]) {
          for (const cz of [-0.18, 0.18]) {
            addMesh(root, cylGeo1, matSafetyYellow, cx, 1.56, cz, 0.032, 2.66, 0.032);
          }
        }
        for (let lv = 0; lv < 5; lv += 1) {
          const ly = 0.52 + lv * 0.52;
          addMesh(root, boxGeo1, matSafetyYellow, 0, ly, 0.18, 0.4, 0.032, 0.032);
          addMesh(root, boxGeo1, matSafetyYellow, 0, ly, -0.18, 0.4, 0.032, 0.032);
          addMesh(root, boxGeo1, matSafetyYellow, 0.18, ly, 0, 0.032, 0.032, 0.4);
          addMesh(root, boxGeo1, matSafetyYellow, -0.18, ly, 0, 0.032, 0.032, 0.4);
        }
        // Rotating slewing turret, cab, jib & counter-jib
        const turret = new THREE.Group();
        turret.name = "buildTurretYaw";
        turret.position.set(0, 2.9, 0);
        // Operator glass cab
        addMesh(turret, boxGeo1, matSafetyYellow, 0.24, 0.08, 0.22, 0.36, 0.36, 0.32);
        addMesh(turret, boxGeo1, matGlassCab, 0.36, 0.1, 0.22, 0.16, 0.24, 0.26, 0, 0, 0, false);
        // Apex tower peak & flashing aviation beacon
        addMesh(turret, cylGeo1, matSafetyYellow, 0, 0.52, 0, 0.06, 0.72, 0.06);
        const beacon = addMesh(turret, puffGeo, matAmberBeacon, 0, 0.94, 0, 1.5, 1.5, 1.5, 0, 0, 0, false);
        beacon.name = "buildBeacon";
        // Forward jib & counterweight rear jib
        addMesh(turret, boxGeo1, matSafetyYellow, 0.78, 0.26, 0, 2.2, 0.12, 0.22);
        addMesh(turret, boxGeo1, matSafetyYellow, -0.58, 0.26, 0, 0.88, 0.12, 0.22);
        addMesh(turret, boxGeo1, matConcrete, -0.88, 0.14, 0, 0.42, 0.28, 0.38);
        // Stay cables
        addMesh(turret, cylGeo1, matSteelDark, 0.56, 0.55, 0, 0.014, 1.32, 0.014, 0, 0, 1.05);
        addMesh(turret, cylGeo1, matSteelDark, -0.44, 0.55, 0, 0.014, 0.98, 0.014, 0, 0, -0.96);
        // Sliding trolley with hoisting steel beam hook
        const trolley = new THREE.Group();
        trolley.name = "buildCraneTrolley";
        trolley.position.set(1.1, 0.16, 0);
        addMesh(trolley, boxGeo1, matSteelDark, 0, 0, 0, 0.22, 0.08, 0.28);
        const hook = new THREE.Group();
        hook.name = "buildCraneHook";
        hook.position.set(0, -0.5, 0);
        addMesh(hook, cylGeo1, matSteelDark, 0, 0.25, 0, 0.012, 1.0, 0.012);
        addMesh(hook, boxGeo1, matSafetyOrange, 0, -0.25, 0, 0.16, 0.12, 0.12);
        // Suspended construction steel I-beam
        addMesh(hook, boxGeo1, matSteelBright, 0, -0.42, 0, 0.92, 0.1, 0.14);
        trolley.add(hook);
        turret.add(trolley);
        root.add(turret);
        break;
      }

      case "build_road_roller": {
        // Rear pneumatic wheels
        addWheel(root, -0.56, 0.28, -0.46, 0.28);
        addWheel(root, -0.56, 0.28, 0.46, 0.28);
        // Heavy vibrating yellow chassis & cab
        const vibe = new THREE.Group();
        vibe.name = "buildVibeGroup";
        addMesh(vibe, boxGeo1, matSafetyYellow, -0.34, 0.52, 0, 1.08, 0.42, 0.72);
        addMesh(vibe, boxGeo1, matSteelDark, 0.22, 0.36, 0, 0.88, 0.12, 0.84);
        // Open canopy roof with 4 steel posts
        for (const px of [-0.62, -0.1]) {
          for (const pz of [-0.28, 0.28]) {
            addMesh(vibe, cylGeo1, matSteelDark, px, 1.08, pz, 0.024, 0.76, 0.024);
          }
        }
        addMesh(vibe, boxGeo1, matSafetyOrange, -0.36, 1.48, 0, 0.68, 0.08, 0.68);
        const beacon = addMesh(vibe, puffGeo, matAmberBeacon, -0.36, 1.6, 0, 1.25, 1.25, 1.25, 0, 0, 0, false);
        beacon.name = "buildBeacon";
        // Heavy front steel compacting roller drum
        const drum = new THREE.Group();
        drum.name = "buildRollerDrum";
        drum.position.set(0.62, 0.34, 0);
        addMesh(drum, cylGeo1, matSteelBright, 0, 0, 0, 0.34, 0.96, 0.34, Math.PI / 2, 0, 0);
        addMesh(drum, boxGeo1, matSteelDark, 0, 0.22, 0, 0.08, 0.12, 1.0, 0, 0, 0);
        vibe.add(drum);
        root.add(vibe);
        addParticles(root, "buildSmokeGroup", 5, puffGeo, matSmoke, -0.78, 0.82, 0.14, 0.56, -0.26, 0.12);
        addParticles(root, "buildDustGroup", 6, puffGeo, matDust, 0.62, 0.1, 0, 0.3, 0.34, 0.42);
        break;
      }

      case "build_jackhammer_station": {
        // Cracked concrete slab base
        addMesh(root, boxGeo1, matConcrete, 0, 0.09, 0, 1.48, 0.18, 0.96);
        addMesh(root, boxGeo1, matConcreteWet, 0.24, 0.19, 0.02, 0.48, 0.03, 0.44, 0, 0.28, 0);
        // Yellow portable air compressor unit
        addMesh(root, boxGeo1, matSafetyYellow, -0.46, 0.34, 0, 0.48, 0.34, 0.42);
        addMesh(root, cylGeo1, matSteelDark, -0.46, 0.56, 0, 0.09, 0.22, 0.09, 0, 0, Math.PI / 2);
        addWheel(root, -0.62, 0.18, -0.24, 0.12);
        addWheel(root, -0.62, 0.18, 0.24, 0.12);
        // Orange hose linking compressor to jackhammer
        addMesh(root, cylGeo1, matSafetyOrange, -0.06, 0.26, 0, 0.022, 0.54, 0.022, 0, 0, Math.PI / 2.2);
        // Reciprocating pneumatic jackhammer chisel
        const jack = new THREE.Group();
        jack.name = "buildJackPiston";
        jack.position.set(0.28, 0.68, 0);
        addMesh(jack, boxGeo1, matSteelDark, 0, 0.1, 0, 0.18, 0.44, 0.16);
        addMesh(jack, boxGeo1, matSafetyOrange, 0, 0.36, 0, 0.44, 0.06, 0.08);
        addMesh(jack, cylGeo1, matSteelBright, 0, -0.28, 0, 0.032, 0.44, 0.032);
        root.add(jack);
        addParticles(root, "buildDustGroup", 6, puffGeo, matDust, 0.28, 0.22, 0, 0.42, 0.18, 0.24);
        addParticles(root, "buildSparkGroup", 6, clodGeo, matConcrete, 0.28, 0.22, 0, 0.46, 0.26, 0.28);
        break;
      }

      case "build_safety_barricade": {
        // Steel A-frame barricade legs
        for (const bx of [-0.62, 0.62]) {
          addMesh(root, boxGeo1, matSteelDark, bx, 0.52, -0.14, 0.06, 1.02, 0.06, 0.24, 0, 0);
          addMesh(root, boxGeo1, matSteelDark, bx, 0.52, 0.14, 0.06, 1.02, 0.06, -0.24, 0, 0);
        }
        // Alternating orange & cream reflective hazard rails
        for (const ry of [0.46, 0.78]) {
          addMesh(root, boxGeo1, matSafetyOrange, 0, ry, 0, 1.48, 0.16, 0.08);
          for (const sx of [-0.46, 0, 0.46]) {
            addMesh(root, boxGeo1, matWallCream, sx, ry, 0.045, 0.2, 0.14, 0.02);
            addMesh(root, boxGeo1, matWallCream, sx, ry, -0.045, 0.2, 0.14, 0.02);
          }
        }
        // Flashing strobe warning lamp on top
        const beacon = addMesh(root, puffGeo, matAmberBeacon, 0, 0.96, 0, 1.35, 1.35, 1.35, 0, 0, 0, false);
        beacon.name = "buildBeacon";
        // Two flanking orange traffic cones with reflective white collars
        for (const cx of [-0.94, 0.94]) {
          addMesh(root, boxGeo1, matRubber, cx, 0.03, 0.28, 0.28, 0.06, 0.28);
          addMesh(root, cylGeo1, matSafetyOrange, cx, 0.24, 0.28, 0.04, 0.38, 0.04);
          addMesh(root, cylGeo1, matWallCream, cx, 0.28, 0.28, 0.068, 0.08, 0.068);
        }
        break;
      }

      case "build_roof_truss_frame": {
        // Two timber wall base beams & corner posts
        addMesh(root, boxGeo1, matWood, 0, 0.08, -0.46, 1.72, 0.16, 0.16);
        addMesh(root, boxGeo1, matWood, 0, 0.08, 0.46, 1.72, 0.16, 0.16);
        for (const px of [-0.74, 0.74]) {
          for (const pz of [-0.46, 0.46]) {
            addMesh(root, boxGeo1, matWood, px, 0.46, pz, 0.12, 0.76, 0.12);
          }
        }
        // Three A-frame sloping timber trusses
        for (const tz of [-0.44, 0, 0.44]) {
          addMesh(root, boxGeo1, matWoodLight, 0, 0.86, tz, 1.72, 0.1, 0.08);
          addMesh(root, boxGeo1, matWoodLight, -0.44, 1.24, tz, 1.08, 0.09, 0.08, 0, 0, 0.68);
          addMesh(root, boxGeo1, matWoodLight, 0.44, 1.24, tz, 1.08, 0.09, 0.08, 0, 0, -0.68);
          addMesh(root, boxGeo1, matGalvanized, 0, 1.54, tz, 0.18, 0.14, 0.1);
        }
        // Ridge beam running along peak
        addMesh(root, boxGeo1, matWood, 0, 1.62, 0, 0.1, 0.1, 1.18);
        // Swinging carpenter mallet hammering truss joint
        const mallet = new THREE.Group();
        mallet.name = "buildSwingToolA";
        mallet.position.set(0.24, 1.14, 0.56);
        addMesh(mallet, cylGeo1, matWood, 0, 0.16, 0, 0.022, 0.36, 0.022);
        addMesh(mallet, boxGeo1, matToolRed, 0, 0.34, 0, 0.18, 0.11, 0.11);
        root.add(mallet);
        addParticles(root, "buildSawdustGroup", 6, puffGeo, matSawdust, 0.12, 0.96, 0.46, 0.36, 0.18, 0.2);
        break;
      }

      case "build_tile_cutter_bench": {
        // Steel folding legs & water basin table
        for (const lx of [-0.54, 0.54]) {
          for (const lz of [-0.28, 0.28]) {
            addMesh(root, cylGeo1, matSteelDark, lx, 0.38, lz, 0.028, 0.76, 0.028);
          }
        }
        addMesh(root, boxGeo1, matSteelDark, 0, 0.76, 0, 1.24, 0.1, 0.7);
        addMesh(root, boxGeo1, matPaintTeal, 0, 0.82, 0, 1.14, 0.05, 0.58);
        // Spinning diamond wet saw blade
        const blade = new THREE.Group();
        blade.name = "buildSpinBlade";
        blade.position.set(0, 0.94, 0);
        addMesh(blade, cylGeo1, matSteelBright, 0, 0, 0, 0.19, 0.022, 0.19, Math.PI / 2, 0, 0);
        addMesh(blade, boxGeo1, matSafetyOrange, 0, 0, 0, 0.34, 0.03, 0.03);
        root.add(blade);
        // Red protective guard hood
        addMesh(root, boxGeo1, matToolRed, 0, 1.06, -0.06, 0.42, 0.12, 0.14);
        // Sliding cream ceramic tile
        const tile = new THREE.Group();
        tile.name = "buildSlidePlank";
        tile.position.set(-0.08, 0.87, 0);
        addMesh(tile, boxGeo1, matWallCream, 0, 0, 0, 0.46, 0.036, 0.42);
        root.add(tile);
        addParticles(root, "buildDustGroup", 6, puffGeo, matSmoke, 0, 0.9, 0.06, 0.38, 0.14, 0.18);
        break;
      }

      case "build_site_office_cabin": {
        // Drafting workbench table
        for (const lx of [-0.62, 0.62]) {
          for (const lz of [-0.32, 0.32]) {
            addMesh(root, boxGeo1, matWood, lx, 0.4, lz, 0.07, 0.8, 0.07);
          }
        }
        addMesh(root, boxGeo1, matWoodLight, 0, 0.82, 0, 1.44, 0.08, 0.82);
        // Blue architectural floorplan sheet & rolled blueprint tube
        addMesh(root, boxGeo1, matWelderBlue, -0.14, 0.87, 0, 0.78, 0.015, 0.52, 0, 0.06, 0);
        addMesh(root, boxGeo1, matWallCream, -0.14, 0.882, 0, 0.66, 0.008, 0.36, 0, 0.06, 0);
        addMesh(root, cylGeo1, matWallCream, 0.38, 0.9, -0.14, 0.045, 0.52, 0.045, Math.PI / 2, 0.25, 0);
        // Yellow & white safety hard hats on desk
        addMesh(root, puffGeo, matSafetyYellow, 0.44, 0.91, 0.2, 2.1, 1.5, 2.1);
        addMesh(root, puffGeo, matWallCream, -0.52, 0.91, 0.22, 1.9, 1.4, 1.9);
        // Pole with waving orange construction pennant flag
        addMesh(root, cylGeo1, matGalvanized, -0.66, 1.24, -0.34, 0.024, 1.52, 0.024);
        const flag = new THREE.Group();
        flag.name = "buildFlagWave";
        flag.position.set(-0.66, 1.88, -0.34);
        addMesh(flag, boxGeo1, matSafetyOrange, 0.24, 0, 0, 0.48, 0.26, 0.025);
        root.add(flag);
        break;
      }

      case "build_concrete_pillar_form": {
        // Square concrete footing base
        addMesh(root, boxGeo1, matConcrete, 0, 0.1, 0, 1.26, 0.2, 1.26);
        // Vertical timber formwork shutter panels
        for (const side of [-0.34, 0.34]) {
          addMesh(root, boxGeo1, matWoodLight, side, 0.92, 0, 0.08, 1.44, 0.72);
          addMesh(root, boxGeo1, matWoodLight, 0, 0.92, side, 0.72, 1.44, 0.08);
        }
        // Dark steel clamp collars around pillar formwork
        for (const cy of [0.44, 0.92, 1.4]) {
          addMesh(root, boxGeo1, matSteelDark, 0, cy, 0, 0.82, 0.06, 0.82);
        }
        // Rising wet concrete mortar cap inside top of pillar
        const mortar = addMesh(root, boxGeo1, matConcreteWet, 0, 1.54, 0, 0.6, 0.16, 0.6);
        mortar.name = "buildMortarLevel";
        // Protruding steel rebar cage rods rising out of pillar top
        for (const rx of [-0.18, 0.18]) {
          for (const rz of [-0.18, 0.18]) {
            addMesh(root, cylGeo1, matSteelDark, rx, 1.94, rz, 0.024, 0.78, 0.024);
          }
        }
        addParticles(root, "buildDustGroup", 5, puffGeo, matDust, 0, 1.66, 0, 0.38, 0.1, 0.26);
        break;
      }

      case "build_pile_wood_rebar":
      default: {
        // Wooden pallet base
        addMesh(root, boxGeo1, matWood, 0, 0.07, 0, 1.56, 0.12, 1.12);
        // Stacked grey cement bags
        for (let i = 0; i < 3; i += 1) {
          addMesh(root, boxGeo1, matCementBag, -0.38, 0.2 + i * 0.14, -0.22, 0.62, 0.13, 0.44, 0, i * 0.06, 0);
        }
        // Stacked construction timber planks
        for (let j = 0; j < 3; j += 1) {
          addMesh(root, boxGeo1, j % 2 === 0 ? matWoodLight : matWood, 0.34, 0.19 + j * 0.11, -0.26, 0.78, 0.09, 0.38);
        }
        // Bundle of steel rebar rods
        for (let r = 0; r < 5; r += 1) {
          addMesh(root, cylGeo1, matSteelDark, -0.18, 0.18 + (r % 2) * 0.05, 0.28 + (r - 2) * 0.06, 0.022, 1.38, 0.022, 0, 0, Math.PI / 2);
        }
        // Animated steel rebar cutter/bender arm pulsing on right side
        const arm = new THREE.Group();
        arm.name = "buildSwingToolA";
        arm.position.set(0.46, 0.34, 0.3);
        addMesh(arm, boxGeo1, matSafetyOrange, 0, 0.06, 0, 0.18, 0.22, 0.2);
        addMesh(arm, cylGeo1, matSteelBright, 0, 0.28, 0, 0.022, 0.42, 0.022, 0, 0, -0.36);
        root.add(arm);
        addParticles(root, "buildSparkGroup", 6, sparkGeo, matSpark, 0.38, 0.28, 0.3, 0.34, -0.14, 0.14);
        break;
      }
    }

    return root;
  };

  const updateConstructionProp = (
    root: THREE.Group,
    timeSec: number,
    phaseOffset: number
  ): void => {
    const buildType = root.userData.constructionType as string | undefined;
    if (!buildType) return;
    const active = root.userData.constructionAutoActive !== false;
    const burstUntil = (root.userData.constructionWorkBurstUntil as number) || 0;
    const inBurst = burstUntil > timeSec;
    const run = active || inBurst;
    const speedMul = inBurst ? 2.15 : active ? 1.0 : 0;
    const t = timeSec + phaseOffset;

    // Spinning concrete mixer drum
    const drum = root.getObjectByName("buildSpinDrum");
    if (drum && run) {
      drum.rotation.y = t * 2.2 * speedMul;
    }

    // Spinning saw blade / cooling fan / drill bit
    root.traverse((obj) => {
      if (obj.name === "buildSpinBlade" && run) {
        obj.rotation.z = -t * 7.8 * speedMul;
      }
      if (obj.name === "buildSpinBit" && run) {
        obj.rotation.x = t * 14.0 * speedMul;
      }
      if (obj.userData.isBuildWheel && run) {
        obj.rotation.z = -t * 1.9 * speedMul;
      }
      if (obj.name === "buildVibeGroup") {
        obj.position.y = run ? Math.sin(t * 26) * (inBurst ? 0.016 : 0.007) : 0;
      }
    });

    // Excavator rotating turret & articulating boom/stick
    const turret = root.getObjectByName("buildTurretYaw");
    if (turret && run) {
      turret.rotation.y = Math.sin(t * 0.7 * speedMul) * 0.42;
    }
    const arm = root.getObjectByName("buildArmPivot");
    if (arm && run) {
      arm.rotation.z = Math.sin(t * 1.35 * speedMul) * (inBurst ? 0.24 : 0.14);
    }
    const stick = root.getObjectByName("buildStickPivot");
    if (stick && run) {
      stick.rotation.z = Math.cos(t * 1.65 * speedMul) * (inBurst ? 0.34 : 0.2);
    }

    // Sliding wood plank on table saw
    const plank = root.getObjectByName("buildSlidePlank");
    if (plank && run) {
      plank.position.z = Math.sin(t * 1.45 * speedMul) * 0.26;
    }

    // Reciprocating cordless power drill
    const drill = root.getObjectByName("buildSlideDrill");
    if (drill && run) {
      drill.position.x = -0.22 + Math.sin(t * 2.4 * speedMul) * (inBurst ? 0.11 : 0.06);
    }

    // Swinging hammer / mason trowel / rebar cutter lever
    const toolA = root.getObjectByName("buildSwingToolA");
    if (toolA) {
      toolA.rotation.z = run ? Math.sin(t * 3.8 * speedMul) * (inBurst ? 0.56 : 0.3) : 0;
    }

    // Rocking brick wheelbarrow
    const rock = root.getObjectByName("buildRockGroup");
    if (rock) {
      rock.rotation.z = run ? Math.sin(t * 2.3 * speedMul) * (inBurst ? 0.065 : 0.028) : 0;
    }

    // Hoisting brick bundle on scaffolding pulley
    const hoist = root.getObjectByName("buildHoistGroup");
    if (hoist && run) {
      hoist.position.y = 1.15 + Math.sin(t * 1.1 * speedMul) * 0.45;
    }

    // Tower crane trolley slide & hanging steel beam hoist
    const trolley = root.getObjectByName("buildCraneTrolley");
    if (trolley && run) {
      trolley.position.x = 1.0 + Math.sin(t * 0.55 * speedMul) * 0.58;
    }
    const hook = root.getObjectByName("buildCraneHook");
    if (hook && run) {
      hook.position.y = -0.68 + Math.cos(t * 0.85 * speedMul) * 0.34;
    }

    // Road roller drum rotation
    const rollerDrum = root.getObjectByName("buildRollerDrum");
    if (rollerDrum && run) {
      rollerDrum.rotation.z = -t * 3.1 * speedMul;
    }

    // Pneumatic jackhammer piston reciprocation
    const jack = root.getObjectByName("buildJackPiston");
    if (jack && run) {
      jack.position.y = 0.66 - Math.abs(Math.sin(t * 18.0 * speedMul)) * (inBurst ? 0.14 : 0.08);
    }

    // Site office waving safety pennant flag
    const flag = root.getObjectByName("buildFlagWave");
    if (flag && run) {
      flag.rotation.y = Math.sin(t * 4.2 * speedMul) * (inBurst ? 0.48 : 0.26);
    }

    // Concrete pillar rising wet mortar level
    const mortar = root.getObjectByName("buildMortarLevel");
    if (mortar && run) {
      mortar.position.y = 1.5 + Math.sin(t * 1.2 * speedMul) * 0.08;
    }

    // Paint roller rolling smoothly up & down wall
    const roller = root.getObjectByName("buildBobPaint");
    if (roller && run) {
      roller.position.y = 0.92 + Math.sin(t * 1.85 * speedMul) * 0.42;
      roller.position.x = -0.28 + Math.cos(t * 0.7 * speedMul) * 0.12;
    }

    // Electric welding arc flash
    const arc = root.getObjectByName("buildWeldArc") as THREE.Mesh | undefined;
    if (arc && arc.isMesh) {
      arc.visible = run;
      if (run) {
        const pulse = 0.65 + Math.abs(Math.sin(t * 22 * speedMul)) * (inBurst ? 1.4 : 0.8);
        arc.scale.setScalar(pulse);
      }
    }

    // Flashing amber safety beacons / generator light head subtle sway
    const beacon = root.getObjectByName("buildBeacon");
    if (beacon) {
      if (buildType === "build_generator_light") {
        beacon.rotation.y = run ? Math.sin(t * 0.8 * speedMul) * 0.28 : 0;
      } else {
        beacon.scale.setScalar(run ? 0.92 + Math.sin(t * 7.5 * speedMul) * 0.18 : 1);
      }
    }

    // Rising dust / sawdust / sparks / exhaust smoke particles
    for (const groupName of [
      "buildDustGroup",
      "buildSawdustGroup",
      "buildSparkGroup",
      "buildSmokeGroup",
    ]) {
      const grp = root.getObjectByName(groupName);
      if (!grp) continue;
      grp.visible = run;
      if (run) {
        for (const p of grp.children) {
          const ph = (p.userData.phase as number) || 0;
          const u = ((t * (groupName === "buildSparkGroup" ? 1.6 : 0.78) * (inBurst ? 1.6 : 1.0) + ph) % 1 + 1) % 1;
          const bx = (p.userData.baseX as number) || 0;
          const by = (p.userData.baseY as number) || 0.2;
          const bz = (p.userData.baseZ as number) || 0;
          const riseH = (p.userData.riseH as number) || 0.4;
          const driftX = (p.userData.driftX as number) || 0;
          p.position.set(
            bx + u * driftX,
            by + u * riseH - (groupName === "buildSparkGroup" ? u * u * 0.35 : 0),
            bz + Math.sin(t * 3 + ph * 8) * 0.05
          );
          p.scale.setScalar((0.55 + u * 0.85) * (inBurst ? 1.25 : 1.0));
        }
      }
    }
  };

  return { createConstructionProp, updateConstructionProp };
}
