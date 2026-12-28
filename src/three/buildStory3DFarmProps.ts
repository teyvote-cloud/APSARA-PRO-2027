import * as THREE from "three";

export interface FarmBuilderDeps {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
}

export interface Story3DFarmBuilder {
  createFarmProp: (propType: string) => THREE.Group | null;
  updateFarmProp: (root: THREE.Group, timeSec: number, phaseOffset: number) => void;
}

/**
 * Shared procedural PBR builder & live animator for all 12 animated 3D farming,
 * agricultural tools, and crop-watering irrigation props.
 * Features composite multi-part silhouettes grounded at y=0, varied PBR finishes,
 * spinning wheels/drums/water-wheels, rocking tools, arching water droplet jets,
 * expanding ripples, mist/chaff/exhaust puffs, auto-active toggle, and touch bursts.
 */
export function createStory3DFarmBuilder(deps: FarmBuilderDeps): Story3DFarmBuilder {
  const { trackGeo, trackMat } = deps;

  // Varied PBR materials (roughness/metalness separated across adjacent parts)
  const matWoodDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.86, metalness: 0.04 })
  );
  const matWoodLight = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9c6c3b, roughness: 0.78, metalness: 0.04 })
  );
  const matBamboo = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb89b4e, roughness: 0.7, metalness: 0.05 })
  );
  const matSoil = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4f3522, roughness: 0.96, metalness: 0.02 })
  );
  const matSoilWet = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x382416, roughness: 0.62, metalness: 0.06 })
  );
  const matConcrete = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.84, metalness: 0.06 })
  );
  const matSteel = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.34, metalness: 0.82 })
  );
  const matBrightSteel = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.9 })
  );
  const matBrass = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26, metalness: 0.86 })
  );
  const matTractorRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, metalness: 0.32 })
  );
  const matFarmGreen = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.38, metalness: 0.22 })
  );
  const matTankBlue = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.36, metalness: 0.28 })
  );
  const matSolarBlue = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f2d5e, roughness: 0.16, metalness: 0.72 })
  );
  const matMachineYellow = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4, metalness: 0.25 })
  );
  const matRiceGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.76, metalness: 0.05 })
  );
  const matSproutGreen = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.68, metalness: 0.03 })
  );
  const matLeafDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.65, metalness: 0.04 })
  );
  const matPumpkin = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.62, metalness: 0.03 })
  );
  const matCabbage = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.72, metalness: 0.03 })
  );
  const matTire = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88, metalness: 0.08 })
  );
  const matPipeDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.56, metalness: 0.32 })
  );
  const matHeadlight = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  const matWaterSurface = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.2,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.82,
      clearcoat: 0.9,
    })
  );
  const matWaterDrop = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  const matChaff = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  const matSmoke = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );

  // Shared geometries
  const dropletGeo = trackGeo(new THREE.SphereGeometry(0.032, 7, 6));
  const dustGeo = trackGeo(new THREE.SphereGeometry(0.068, 7, 6));
  const clodGeo = trackGeo(new THREE.DodecahedronGeometry(0.042, 0));
  const rippleGeo = trackGeo(new THREE.RingGeometry(0.11, 0.15, 20));
  rippleGeo.rotateX(-Math.PI / 2);

  const addWaterArc = (
    parent: THREE.Object3D,
    count: number,
    originX: number,
    originY: number,
    originZ: number,
    reach: number,
    arcHeight: number,
    angleRad: number,
    speed = 1.2
  ): THREE.Group => {
    const group = new THREE.Group();
    group.userData.isFarmArc = true;
    group.userData.originX = originX;
    group.userData.originY = originY;
    group.userData.originZ = originZ;
    group.userData.reach = reach;
    group.userData.arcHeight = arcHeight;
    group.userData.angleRad = angleRad;
    for (let i = 0; i < count; i += 1) {
      const drop = new THREE.Mesh(dropletGeo, matWaterDrop);
      drop.userData.phase = i / Math.max(1, count);
      drop.userData.speed = speed;
      group.add(drop);
    }
    parent.add(group);
    return group;
  };

  const addRipples = (
    parent: THREE.Object3D,
    count: number,
    x: number,
    y: number,
    z: number,
    maxScale: number
  ): void => {
    const group = new THREE.Group();
    group.name = "farmRipplesGroup";
    for (let i = 0; i < count; i += 1) {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.65,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      const ring = new THREE.Mesh(rippleGeo, mat);
      ring.position.set(x, y, z);
      ring.userData.phase = i / Math.max(1, count);
      ring.userData.maxScale = maxScale;
      group.add(ring);
    }
    parent.add(group);
  };

  const addRisingPuffs = (
    parent: THREE.Object3D,
    name: string,
    count: number,
    mat: THREE.Material,
    baseX: number,
    baseY: number,
    baseZ: number,
    riseH: number,
    driftX: number
  ): void => {
    const group = new THREE.Group();
    group.name = name;
    for (let i = 0; i < count; i += 1) {
      const puff = new THREE.Mesh(name === "farmDustGroup" ? clodGeo : dustGeo, mat);
      puff.userData.baseX = baseX + (((i * 37) % 10) / 10 - 0.5) * 0.14;
      puff.userData.baseY = baseY;
      puff.userData.baseZ = baseZ + (((i * 53) % 10) / 10 - 0.5) * 0.14;
      puff.userData.riseH = riseH;
      puff.userData.driftX = driftX;
      puff.userData.phase = i / Math.max(1, count);
      group.add(puff);
    }
    parent.add(group);
  };

  const addSproutRow = (
    parent: THREE.Object3D,
    count: number,
    xStart: number,
    xEnd: number,
    z: number,
    baseY: number
  ): THREE.Group => {
    const row = new THREE.Group();
    for (let i = 0; i < count; i += 1) {
      const u = count === 1 ? 0.5 : i / (count - 1);
      const sx = xStart + (xEnd - xStart) * u;
      const tuft = new THREE.Group();
      tuft.position.set(sx, baseY, z);
      for (let b = 0; b < 3; b += 1) {
        const blade = new THREE.Mesh(
          trackGeo(new THREE.ConeGeometry(0.032, 0.24 + (b % 2) * 0.06, 5)),
          b === 1 ? matLeafDark : matSproutGreen
        );
        blade.position.y = 0.11;
        blade.rotation.z = (b - 1) * 0.34;
        blade.rotation.y = i * 0.7 + b * 1.1;
        blade.castShadow = true;
        tuft.add(blade);
      }
      row.add(tuft);
    }
    parent.add(row);
    return row;
  };

  const createFarmProp = (propType: string): THREE.Group | null => {
    if (!propType.startsWith("farm_")) return null;
    const root = new THREE.Group();
    root.userData.farmType = propType;
    root.userData.farmAutoActive = true;

    switch (propType) {
      case "farm_plough_ox": {
        // Furrowed soil bed base
        const bed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.12, 0.86)), matSoil);
        bed.position.y = 0.06;
        bed.receiveShadow = true;
        root.add(bed);
        for (let r = -1; r <= 1; r += 1) {
          const ridge = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.075, 0.11, 1.66, 8)),
            matSoilWet
          );
          ridge.rotation.z = Math.PI / 2;
          ridge.position.set(0, 0.12, r * 0.24);
          ridge.receiveShadow = true;
          root.add(ridge);
        }
        // Traditional wooden & steel Cambodian ox plough
        const plough = new THREE.Group();
        plough.name = "farmRockGroup";
        plough.position.set(0, 0.14, 0);
        const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.085, 0.08)), matWoodLight);
        beam.position.set(0.18, 0.42, 0);
        beam.rotation.z = 0.18;
        beam.castShadow = true;
        plough.add(beam);
        const yoke = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.96, 10)), matWoodDark);
        yoke.rotation.x = Math.PI / 2;
        yoke.position.set(0.92, 0.56, 0);
        yoke.castShadow = true;
        plough.add(yoke);
        const standard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.58, 0.09)), matWoodDark);
        standard.position.set(-0.34, 0.28, 0);
        standard.rotation.z = -0.22;
        standard.castShadow = true;
        plough.add(standard);
        const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.036, 0.62, 8)), matWoodLight);
        handle.position.set(-0.56, 0.72, 0);
        handle.rotation.z = 0.42;
        handle.castShadow = true;
        plough.add(handle);
        const share = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.12, 0.42, 4)), matBrightSteel);
        share.rotation.z = -Math.PI / 2 + 0.12;
        share.position.set(-0.18, 0.08, 0);
        share.castShadow = true;
        plough.add(share);
        root.add(plough);
        // Flying tilled soil clods
        addRisingPuffs(root, "farmDustGroup", 6, trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.95 })), -0.15, 0.14, 0, 0.34, -0.32);
        break;
      }

      case "farm_hoe_shovel": {
        // Soil mound + tool stand frame
        const mound = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 0.1, 0.82)), matSoil);
        mound.position.y = 0.05;
        mound.receiveShadow = true;
        root.add(mound);
        const rackBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.07, 0.22)), matWoodDark);
        rackBase.position.set(0, 0.12, -0.24);
        rackBase.castShadow = true;
        root.add(rackBase);
        for (const sx of [-0.52, 0.52]) {
          const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.92, 0.07)), matWoodDark);
          post.position.set(sx, 0.56, -0.24);
          post.castShadow = true;
          root.add(post);
        }
        const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.16, 0.06, 0.06)), matWoodLight);
        bar.position.set(0, 0.98, -0.24);
        bar.castShadow = true;
        root.add(bar);
        // Swinging Hoe (left)
        const hoe = new THREE.Group();
        hoe.name = "farmSwingToolA";
        hoe.position.set(-0.34, 0.92, -0.16);
        const hoeShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.028, 1.05, 8)), matWoodLight);
        hoeShaft.position.y = -0.34;
        hoeShaft.castShadow = true;
        hoe.add(hoeShaft);
        const hoeBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.035, 0.18)), matSteel);
        hoeBlade.position.set(0, -0.84, 0.08);
        hoeBlade.rotation.x = 0.35;
        hoeBlade.castShadow = true;
        hoe.add(hoeBlade);
        root.add(hoe);
        // Shovel (center)
        const shovel = new THREE.Group();
        shovel.position.set(0, 0.94, -0.18);
        const shovShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.96, 8)), matWoodLight);
        shovShaft.position.y = -0.32;
        shovShaft.castShadow = true;
        shovel.add(shovShaft);
        const shovHandle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.06, 0.016, 6, 12)), matTractorRed);
        shovHandle.position.y = 0.19;
        shovel.add(shovHandle);
        const shovScoop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.26, 0.03)), matBrightSteel);
        shovScoop.position.y = -0.82;
        shovScoop.castShadow = true;
        shovel.add(shovScoop);
        root.add(shovel);
        // Swinging Garden Rake (right)
        const rake = new THREE.Group();
        rake.name = "farmSwingToolB";
        rake.position.set(0.34, 0.92, -0.16);
        const rakeShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 1.0, 8)), matBamboo);
        rakeShaft.position.y = -0.32;
        rakeShaft.castShadow = true;
        rake.add(rakeShaft);
        const rakeBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 0.035, 0.04)), matSteel);
        rakeBar.position.y = -0.8;
        rake.add(rakeBar);
        for (let t = -2; t <= 2; t += 1) {
          const tooth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.01, 0.1, 6)), matBrightSteel);
          tooth.position.set(t * 0.072, -0.84, 0.04);
          tooth.rotation.x = Math.PI / 3;
          rake.add(tooth);
        }
        root.add(rake);
        addRisingPuffs(root, "farmDustGroup", 4, trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.95 })), -0.34, 0.12, 0.05, 0.26, 0.16);
        break;
      }

      case "farm_sickle_rice_sheaf": {
        // Woven bamboo mat base
        const matBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.72, 0.045, 22)), matBamboo);
        matBase.position.y = 0.022;
        matBase.receiveShadow = true;
        root.add(matBase);
        // Bound golden rice sheaf
        const sheaf = new THREE.Group();
        sheaf.name = "farmBobGroup";
        sheaf.position.set(-0.16, 0.045, -0.06);
        const bundleBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 0.62, 12)), matRiceGold);
        bundleBase.position.y = 0.31;
        bundleBase.castShadow = true;
        sheaf.add(bundleBase);
        const tie = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.19, 0.025, 8, 18)), matTractorRed);
        tie.rotation.x = Math.PI / 2;
        tie.position.y = 0.32;
        sheaf.add(tie);
        for (let i = 0; i < 8; i += 1) {
          const a = (i / 8) * Math.PI * 2;
          const stalk = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.06, 0.36, 6)), matRiceGold);
          stalk.position.set(Math.cos(a) * 0.13, 0.66, Math.sin(a) * 0.13);
          stalk.rotation.z = -Math.cos(a) * 0.38;
          stalk.rotation.x = Math.sin(a) * 0.38;
          stalk.castShadow = true;
          sheaf.add(stalk);
        }
        root.add(sheaf);
        // Animated curved harvest sickle
        const sickle = new THREE.Group();
        sickle.name = "farmSwingToolA";
        sickle.position.set(0.32, 0.24, 0.14);
        const sHandle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.26, 8)), matWoodDark);
        sHandle.position.y = -0.1;
        sHandle.castShadow = true;
        sickle.add(sHandle);
        const bladeArc = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(0.19, 0.022, 6, 18, Math.PI * 1.15)),
          matBrightSteel
        );
        bladeArc.position.set(-0.04, 0.16, 0);
        bladeArc.rotation.z = 0.6;
        bladeArc.castShadow = true;
        sickle.add(bladeArc);
        root.add(sickle);
        // Golden rice basket
        const basket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.18, 0.18, 14)), matWoodLight);
        basket.position.set(0.26, 0.13, -0.26);
        basket.castShadow = true;
        root.add(basket);
        const grain = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.21, 12, 8)), matRiceGold);
        grain.scale.y = 0.45;
        grain.position.set(0.26, 0.22, -0.26);
        root.add(grain);
        addRisingPuffs(root, "farmChaffGroup", 6, matChaff, -0.12, 0.65, 0, 0.32, 0.22);
        break;
      }

      case "farm_wheelbarrow_harvest": {
        const cart = new THREE.Group();
        cart.name = "farmRockGroup";
        // Tub
        const tub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.28, 0.36, 6)), matFarmGreen);
        tub.scale.set(1.25, 1, 0.9);
        tub.position.set(0.05, 0.52, 0);
        tub.castShadow = true;
        cart.add(tub);
        // Two wooden handles
        for (const hz of [-0.22, 0.22]) {
          const handle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 1.38, 8)), matWoodLight);
          handle.rotation.z = Math.PI / 2 - 0.1;
          handle.position.set(-0.08, 0.38, hz);
          handle.castShadow = true;
          cart.add(handle);
          const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.36, 0.045)), matSteel);
          leg.position.set(-0.34, 0.18, hz);
          leg.castShadow = true;
          cart.add(leg);
        }
        // Harvest vegetables inside
        const p1 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 12, 9)), matPumpkin);
        p1.scale.y = 0.78;
        p1.position.set(0.14, 0.72, -0.06);
        p1.castShadow = true;
        cart.add(p1);
        const c1 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 10, 8)), matCabbage);
        c1.position.set(-0.14, 0.71, 0.1);
        c1.castShadow = true;
        cart.add(c1);
        const c2 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.13, 10, 8)), matSproutGreen);
        c2.position.set(0.02, 0.74, 0.16);
        c2.castShadow = true;
        cart.add(c2);
        // Front spinning spoked wheel
        const wheel = new THREE.Group();
        wheel.name = "farmSpinWheel";
        wheel.position.set(0.58, 0.24, 0);
        const tire = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.2, 0.055, 8, 18)), matTire);
        tire.castShadow = true;
        wheel.add(tire);
        for (let s = 0; s < 4; s += 1) {
          const spoke = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.025, 0.025)), matBrightSteel);
          spoke.rotation.z = (s / 4) * Math.PI;
          wheel.add(spoke);
        }
        cart.add(wheel);
        root.add(cart);
        break;
      }

      case "farm_power_tiller": {
        // Authentic Cambodian diesel walk-behind power tiller (Koyun)
        const body = new THREE.Group();
        body.name = "farmVibeGroup";
        // Chassis & engine hood
        const chassis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.24, 0.44)), matSteel);
        chassis.position.set(0.05, 0.42, 0);
        chassis.castShadow = true;
        body.add(chassis);
        const engine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.36, 0.4)), matTractorRed);
        engine.position.set(0.22, 0.68, 0);
        engine.castShadow = true;
        body.add(engine);
        const hoodTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.06, 0.42)), matMachineYellow);
        hoodTop.position.set(0.22, 0.88, 0);
        body.add(hoodTop);
        // Headlight
        const lamp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 10)), matHeadlight);
        lamp.rotation.z = Math.PI / 2;
        lamp.position.set(0.58, 0.72, 0);
        body.add(lamp);
        // Exhaust stack
        const pipe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.42, 8)), matPipeDark);
        pipe.position.set(0.35, 1.08, 0.14);
        pipe.castShadow = true;
        body.add(pipe);
        // Long twin steering handles
        for (const hz of [-0.24, 0.24]) {
          const arm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.028, 1.28, 8)), matSteel);
          arm.rotation.z = Math.PI / 2 + 0.22;
          arm.position.set(-0.76, 0.72, hz);
          arm.castShadow = true;
          body.add(arm);
          const grip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.18, 8)), matTire);
          grip.rotation.z = Math.PI / 2 + 0.22;
          grip.position.set(-1.32, 0.86, hz);
          body.add(grip);
        }
        // Rear rotary tiller blades
        const tiller = new THREE.Group();
        tiller.name = "farmRotor";
        tiller.position.set(-0.56, 0.22, 0);
        const axle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8)), matBrightSteel);
        axle.rotation.x = Math.PI / 2;
        tiller.add(axle);
        for (let i = 0; i < 6; i += 1) {
          const tine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.34, 0.05)), matBrightSteel);
          tine.rotation.z = (i / 6) * Math.PI * 2;
          tine.position.z = ((i % 3) - 1) * 0.22;
          tiller.add(tine);
        }
        body.add(tiller);
        // Large iron cage traction wheels
        for (const wz of [-0.36, 0.36]) {
          const w = new THREE.Group();
          w.userData.isSpinWheel = true;
          w.position.set(0.18, 0.32, wz);
          const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.28, 0.05, 8, 16)), matTractorRed);
          rim.castShadow = true;
          w.add(rim);
          for (let s = 0; s < 6; s += 1) {
            const lug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.6, 0.04)), matSteel);
            lug.rotation.z = (s / 6) * Math.PI;
            w.add(lug);
          }
          body.add(w);
        }
        root.add(body);
        addRisingPuffs(root, "farmExhaustGroup", 6, matSmoke, 0.35, 1.32, 0.14, 0.65, -0.25);
        break;
      }

      case "farm_water_wheel_noria": {
        // Canal trench
        const trench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 0.12, 0.72)), matConcrete);
        trench.position.y = 0.06;
        trench.receiveShadow = true;
        root.add(trench);
        const water = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.1, 0.56)), matWaterSurface);
        water.position.y = 0.12;
        root.add(water);
        // A-frame bamboo/wood supports
        for (const sz of [-0.34, 0.34]) {
          for (const sx of [-0.26, 0.26]) {
            const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.048, 1.15, 8)), matWoodDark);
            leg.position.set(sx, 0.58, sz);
            leg.rotation.z = sx > 0 ? 0.22 : -0.22;
            leg.castShadow = true;
            root.add(leg);
          }
        }
        // Rotating noria water wheel with bamboo buckets
        const wheel = new THREE.Group();
        wheel.name = "farmWaterWheel";
        wheel.position.set(0, 0.94, 0);
        const hub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 0.84, 10)), matWoodDark);
        hub.rotation.x = Math.PI / 2;
        wheel.add(hub);
        for (const rz of [-0.18, 0.18]) {
          const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.76, 0.036, 8, 22)), matBamboo);
          rim.position.z = rz;
          rim.castShadow = true;
          wheel.add(rim);
        }
        for (let i = 0; i < 8; i += 1) {
          const a = (i / 8) * Math.PI * 2;
          const spoke = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 1.5, 0.04)), matWoodLight);
          spoke.rotation.z = a;
          wheel.add(spoke);
          const scoop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.12, 0.36)), matBamboo);
          scoop.position.set(Math.cos(a) * 0.78, Math.sin(a) * 0.78, 0);
          scoop.rotation.z = a;
          scoop.castShadow = true;
          wheel.add(scoop);
        }
        root.add(wheel);
        // Elevated bamboo irrigation flume chute
        const flume = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.08, 0.24)), matBamboo);
        flume.position.set(0.68, 1.18, 0.28);
        flume.rotation.z = -0.1;
        flume.castShadow = true;
        root.add(flume);
        addWaterArc(root, 10, 0.22, 1.52, 0.18, 0.86, 0.25, 0, 1.15);
        addWaterArc(root, 8, 1.24, 1.12, 0.28, 0.45, 0.08, 0, 1.45);
        addRipples(root, 3, 0, 0.18, 0, 2.2);
        break;
      }

      case "farm_sprinkler_boom": {
        // Lush planted soil row
        const bed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.12, 0.92)), matSoilWet);
        bed.position.y = 0.06;
        bed.receiveShadow = true;
        root.add(bed);
        addSproutRow(root, 7, -0.86, 0.86, -0.24, 0.12);
        addSproutRow(root, 7, -0.86, 0.86, 0.24, 0.12);
        // Galvanized tripod stand & sweeping overhead sprinkler boom
        const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.065, 1.38, 10)), matBrightSteel);
        mast.position.y = 0.72;
        mast.castShadow = true;
        root.add(mast);
        const basePlate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 12)), matSteel);
        basePlate.position.y = 0.14;
        root.add(basePlate);
        const boom = new THREE.Group();
        boom.name = "farmSweepBoom";
        boom.position.y = 1.38;
        const bar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 1.92, 10)), matBrightSteel);
        bar.rotation.z = Math.PI / 2;
        bar.castShadow = true;
        boom.add(bar);
        for (const nx of [-0.82, -0.28, 0.28, 0.82]) {
          const nozzle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.04, 0.09, 8)), matBrass);
          nozzle.position.set(nx, -0.05, 0);
          boom.add(nozzle);
          addWaterArc(boom, 6, nx, -0.08, 0, 0.62, 0.14, Math.PI / 2, 1.35);
          addWaterArc(boom, 6, nx, -0.08, 0, 0.62, 0.14, -Math.PI / 2, 1.35);
        }
        root.add(boom);
        addRipples(root, 3, 0, 0.14, 0, 2.5);
        break;
      }

      case "farm_backpack_sprayer": {
        // Wooden stand holding blue agricultural sprayer + crop sprouts beside it
        const stand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.66, 0.42, 0.56)), matWoodLight);
        stand.position.set(-0.28, 0.21, 0);
        stand.castShadow = true;
        root.add(stand);
        const tank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.58, 0.28)), matTankBlue);
        tank.position.set(-0.28, 0.71, 0);
        tank.castShadow = true;
        root.add(tank);
        const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 10)), matMachineYellow);
        cap.position.set(-0.28, 1.03, 0);
        root.add(cap);
        const pumpLever = new THREE.Group();
        pumpLever.name = "farmSwingToolA";
        pumpLever.position.set(-0.5, 0.54, 0.14);
        const leverRod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.46, 8)), matBrightSteel);
        leverRod.rotation.z = Math.PI / 2;
        leverRod.position.x = 0.22;
        pumpLever.add(leverRod);
        root.add(pumpLever);
        // Sweeping brass spray wand
        const wand = new THREE.Group();
        wand.name = "farmSweepBoom";
        wand.position.set(-0.08, 0.78, 0.08);
        const wandRod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.02, 0.78, 8)), matBrass);
        wandRod.rotation.z = -Math.PI / 3;
        wandRod.position.set(0.32, -0.14, 0);
        wand.add(wandRod);
        addWaterArc(wand, 10, 0.65, -0.32, 0, 0.75, 0.14, 0, 1.45);
        root.add(wand);
        // Planted crop bed being sprayed
        const bed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.1, 0.66)), matSoilWet);
        bed.position.set(0.58, 0.05, 0);
        bed.receiveShadow = true;
        root.add(bed);
        addSproutRow(root, 4, 0.22, 0.92, -0.14, 0.1);
        addSproutRow(root, 4, 0.22, 0.92, 0.14, 0.1);
        break;
      }

      case "farm_water_tank_solar": {
        // Steel water tower frame
        const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.12, 1.18)), matConcrete);
        pad.position.y = 0.06;
        pad.receiveShadow = true;
        root.add(pad);
        for (const lx of [-0.42, 0.42]) {
          for (const lz of [-0.42, 0.42]) {
            const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.048, 1.24, 8)), matSteel);
            leg.position.set(lx, 0.68, lz);
            leg.castShadow = true;
            root.add(leg);
          }
        }
        const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 0.08, 1.06)), matSteel);
        deck.position.y = 1.28;
        deck.castShadow = true;
        root.add(deck);
        // Cylindrical blue tank
        const tank = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.88, 20)), matTankBlue);
        tank.position.y = 1.76;
        tank.castShadow = true;
        root.add(tank);
        const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.025, 8, 20)), matBrightSteel);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 1.56;
        root.add(rim);
        // Tilted solar panel mounted atop tank
        const solar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.04, 0.56)), matSolarBlue);
        solar.position.set(0, 2.38, 0);
        solar.rotation.x = 0.34;
        solar.castShadow = true;
        root.add(solar);
        // Valve outlet pipe pouring water into crop trough
        const pipe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.56, 8)), matPipeDark);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(0.58, 1.38, 0);
        root.add(pipe);
        const trough = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.16, 0.54)), matConcrete);
        trough.position.set(0.95, 0.14, 0);
        root.add(trough);
        const tw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.14, 0.42)), matWaterSurface);
        tw.position.set(0.95, 0.19, 0);
        root.add(tw);
        addWaterArc(root, 10, 0.85, 1.36, 0, 0.18, 0.04, 0, 1.35);
        addRipples(root, 3, 0.95, 0.27, 0, 1.5);
        break;
      }

      case "farm_rice_thresher": {
        const machine = new THREE.Group();
        machine.name = "farmVibeGroup";
        // Steel frame
        for (const fx of [-0.52, 0.52]) {
          for (const fz of [-0.36, 0.36]) {
            const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.52, 0.06)), matSteel);
            leg.position.set(fx, 0.26, fz);
            leg.castShadow = true;
            machine.add(leg);
          }
        }
        // Main housing
        const housing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.62, 0.78)), matTankBlue);
        housing.position.y = 0.76;
        housing.castShadow = true;
        machine.add(housing);
        const hopper = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.46, 0.26, 0.28, 4)), matMachineYellow);
        hopper.rotation.y = Math.PI / 4;
        hopper.position.set(-0.22, 1.2, 0);
        hopper.castShadow = true;
        machine.add(hopper);
        // Spinning threshing drum visible at front
        const drum = new THREE.Group();
        drum.name = "farmRotor";
        drum.position.set(0.28, 0.82, 0.42);
        const cyl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 12)), matMachineYellow);
        cyl.rotation.x = Math.PI / 2;
        drum.add(cyl);
        for (let i = 0; i < 4; i += 1) {
          const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.04, 0.06)), matBrightSteel);
          bar.rotation.z = (i / 4) * Math.PI;
          drum.add(bar);
        }
        machine.add(drum);
        // Grain chute + golden rice pile
        const chute = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.05, 0.34)), matBrightSteel);
        chute.position.set(0.76, 0.52, 0);
        chute.rotation.z = -0.35;
        machine.add(chute);
        const pile = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.36, 0.32, 14)), matRiceGold);
        pile.position.set(0.98, 0.16, 0);
        pile.castShadow = true;
        machine.add(pile);
        root.add(machine);
        addRisingPuffs(root, "farmChaffGroup", 8, matChaff, -0.58, 0.92, 0, 0.56, -0.45);
        break;
      }

      case "farm_irrigation_pump_motor": {
        const pad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.12, 0.12, 0.86)), matConcrete);
        pad.position.y = 0.06;
        pad.receiveShadow = true;
        root.add(pad);
        const motor = new THREE.Group();
        motor.name = "farmVibeGroup";
        const engine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.44, 0.44)), matTractorRed);
        engine.position.set(-0.1, 0.34, 0);
        engine.castShadow = true;
        motor.add(engine);
        const tank = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.34, 0.16, 0.34)), matMachineYellow);
        tank.position.set(-0.12, 0.62, 0);
        motor.add(tank);
        const volute = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 14)), matBrightSteel);
        volute.rotation.z = Math.PI / 2;
        volute.position.set(0.32, 0.3, 0);
        volute.castShadow = true;
        motor.add(volute);
        const spout = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.062, 0.36, 10)), matBrass);
        spout.rotation.z = -Math.PI / 3;
        spout.position.set(0.42, 0.52, 0);
        motor.add(spout);
        root.add(motor);
        // Channel receiving water jet
        const basin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.82, 0.14, 0.68)), matConcrete);
        basin.position.set(1.06, 0.07, 0);
        root.add(basin);
        const bw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.11, 0.54)), matWaterSurface);
        bw.position.set(1.06, 0.11, 0);
        root.add(bw);
        addWaterArc(root, 12, 0.56, 0.64, 0, 0.58, 0.24, 0, 1.55);
        addRipples(root, 3, 1.06, 0.18, 0, 1.8);
        addRisingPuffs(root, "farmExhaustGroup", 5, matSmoke, -0.26, 0.72, 0.18, 0.48, -0.18);
        break;
      }

      case "farm_paddy_bed_sprouts":
      default: {
        // Lush raised crop paddy bed with twin rotating micro-sprinklers
        const border = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.96, 0.2, 1.18)), matWoodDark);
        border.position.y = 0.1;
        border.receiveShadow = true;
        root.add(border);
        const soil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.82, 0.18, 1.04)), matSoilWet);
        soil.position.y = 0.14;
        soil.receiveShadow = true;
        root.add(soil);
        addSproutRow(root, 6, -0.72, 0.72, -0.32, 0.23);
        addSproutRow(root, 6, -0.72, 0.72, 0.32, 0.23);
        const headGroup = new THREE.Group();
        headGroup.name = "farmSprinklerSpin";
        headGroup.position.set(0, 0.46, 0);
        const riser = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.042, 0.36, 8)), matSteel);
        riser.position.set(0, 0.32, 0);
        root.add(riser);
        const cross = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.46, 8)), matBrass);
        cross.rotation.z = Math.PI / 2;
        headGroup.add(cross);
        addWaterArc(headGroup, 8, 0.22, 0, 0, 0.78, 0.24, 0, 1.4);
        addWaterArc(headGroup, 8, -0.22, 0, 0, 0.78, 0.24, Math.PI, 1.4);
        root.add(headGroup);
        addRipples(root, 3, 0, 0.24, 0, 2.4);
        break;
      }
    }

    return root;
  };

  const updateFarmProp = (root: THREE.Group, timeSec: number, phaseOffset: number): void => {
    const farmType = root.userData.farmType as string | undefined;
    if (!farmType) return;
    const active = root.userData.farmAutoActive !== false;
    const burstUntil = (root.userData.farmWorkBurstUntil as number) || 0;
    const inBurst = burstUntil > timeSec;
    const run = active || inBurst;
    const speedMul = inBurst ? 2.15 : active ? 1.0 : 0;
    const t = timeSec + phaseOffset;

    // Rotating wheels (wheelbarrow, power tiller traction wheels)
    const spinWheel = root.getObjectByName("farmSpinWheel");
    if (spinWheel && run) {
      spinWheel.rotation.z = -t * 2.2 * speedMul;
    }
    for (const child of root.children) {
      if (child.name === "farmVibeGroup") {
        child.position.y = run ? Math.sin(t * 28) * (inBurst ? 0.016 : 0.008) : 0;
        for (const sub of child.children) {
          if (sub.userData.isSpinWheel && run) {
            sub.rotation.z = -t * 2.0 * speedMul;
          }
        }
      }
    }

    // Rotating rotors (power tiller tines, rice thresher drum)
    const rotor = root.getObjectByName("farmRotor") ?? root.getObjectByName("farmVibeGroup")?.getObjectByName("farmRotor");
    if (rotor && run) {
      rotor.rotation.z = -t * 5.8 * speedMul;
    }

    // Rotating noria water wheel
    const waterWheel = root.getObjectByName("farmWaterWheel");
    if (waterWheel && run) {
      waterWheel.rotation.z = -t * 1.15 * speedMul;
    }

    // Rotating paddy micro-sprinkler head
    const spHead = root.getObjectByName("farmSprinklerSpin");
    if (spHead && run) {
      spHead.rotation.y = t * 2.6 * speedMul;
    }

    // Sweeping overhead sprinkler boom / backpack sprayer wand
    const boom = root.getObjectByName("farmSweepBoom");
    if (boom && run) {
      boom.rotation.y = Math.sin(t * 1.3 * speedMul) * 0.42;
    }

    // Rocking plough / wheelbarrow bob
    const rock = root.getObjectByName("farmRockGroup");
    if (rock) {
      rock.rotation.z = run ? Math.sin(t * 2.6 * speedMul) * (inBurst ? 0.07 : 0.032) : 0;
    }
    const bob = root.getObjectByName("farmBobGroup");
    if (bob) {
      bob.rotation.z = run ? Math.sin(t * 1.9 * speedMul) * 0.045 : 0;
    }

    // Swinging hand tools (hoe, rake, sickle, pump handle)
    const toolA = root.getObjectByName("farmSwingToolA");
    if (toolA) {
      toolA.rotation.x = run ? Math.sin(t * 3.1 * speedMul) * (inBurst ? 0.36 : 0.18) : 0;
    }
    const toolB = root.getObjectByName("farmSwingToolB");
    if (toolB) {
      toolB.rotation.x = run ? -Math.sin(t * 2.7 * speedMul + 0.8) * (inBurst ? 0.32 : 0.16) : 0;
    }

    // Arching water droplet jets anywhere under root
    root.traverse((obj) => {
      if (obj.userData.isFarmArc) {
        obj.visible = run;
        if (run) {
          const ox = (obj.userData.originX as number) || 0;
          const oy = (obj.userData.originY as number) || 0;
          const oz = (obj.userData.originZ as number) || 0;
          const reach = ((obj.userData.reach as number) || 0.6) * (inBurst ? 1.24 : 1.0);
          const arcH = ((obj.userData.arcHeight as number) || 0.2) * (inBurst ? 1.3 : 1.0);
          const ang = (obj.userData.angleRad as number) || 0;
          const dx = Math.cos(ang);
          const dz = Math.sin(ang);
          for (const d of obj.children) {
            const ph = (d.userData.phase as number) || 0;
            const sp = (d.userData.speed as number) || 1.2;
            const u = ((t * sp * (inBurst ? 1.55 : 1.0) + ph) % 1 + 1) % 1;
            const yArc = 4 * u * (1 - u) * arcH - u * u * Math.max(0.28, oy * 0.85);
            d.position.set(ox + dx * u * reach, oy + yArc, oz + dz * u * reach);
            d.scale.setScalar(inBurst ? 1.32 : 1.0);
          }
        }
      }
    });

    // Expanding surface ripples
    const ripples = root.getObjectByName("farmRipplesGroup");
    if (ripples) {
      ripples.visible = run;
      if (run) {
        for (const r of ripples.children) {
          const ph = (r.userData.phase as number) || 0;
          const u = ((t * 0.58 * (inBurst ? 1.6 : 1.0) + ph) % 1 + 1) % 1;
          const maxS = ((r.userData.maxScale as number) || 2.0) * (inBurst ? 1.25 : 1.0);
          r.scale.setScalar(0.3 + u * maxS);
          const rm = r as THREE.Mesh;
          if (rm.isMesh) {
            (rm.material as THREE.MeshBasicMaterial).opacity = (1 - u) * (inBurst ? 0.82 : 0.56);
          }
        }
      }
    }

    // Rising soil clods / chaff / exhaust puffs
    for (const groupName of ["farmDustGroup", "farmChaffGroup", "farmExhaustGroup"]) {
      const grp = root.getObjectByName(groupName);
      if (!grp) continue;
      grp.visible = run;
      if (run) {
        for (const p of grp.children) {
          const ph = (p.userData.phase as number) || 0;
          const u = ((t * 0.72 * (inBurst ? 1.65 : 1.0) + ph) % 1 + 1) % 1;
          const bx = (p.userData.baseX as number) || 0;
          const by = (p.userData.baseY as number) || 0.2;
          const bz = (p.userData.baseZ as number) || 0;
          const riseH = (p.userData.riseH as number) || 0.4;
          const driftX = (p.userData.driftX as number) || 0;
          p.position.set(bx + u * driftX, by + u * riseH, bz + Math.sin(t * 2 + ph * 6) * 0.05);
          p.scale.setScalar((0.55 + u * 0.9) * (inBurst ? 1.25 : 1.0));
        }
      }
    }
  };

  return { createFarmProp, updateFarmProp };
}
