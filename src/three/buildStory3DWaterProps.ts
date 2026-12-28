import * as THREE from "three";

export interface WaterBuilderDeps {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
}

export interface Story3DWaterBuilder {
  createWaterProp: (propType: string) => THREE.Group | null;
  updateWaterProp: (root: THREE.Group, timeSec: number, phaseOffset: number) => void;
}

/**
 * Shared procedural PBR builder & live animator for all 12 lively, animated 3D water,
 * rainstorm, waterfall, pond, fountain, and crop irrigation/sprinkler props.
 * Features translucent rippling water surfaces, expanding splash rings, falling raindrop
 * streaks, lightning flashes, rotating 360° sprinklers, pouring streams, mist puffs,
 * continuous auto-active animation (toggleable), and splash bursts on touch/click.
 */
export function createStory3DWaterBuilder(deps: WaterBuilderDeps): Story3DWaterBuilder {
  const { trackGeo, trackMat } = deps;

  const matStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.8, metalness: 0.08 })
  );
  const matMossStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x576b5a, roughness: 0.88, metalness: 0.05 })
  );
  const matDarkRock = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.86, metalness: 0.08 })
  );
  const matSoil = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.96, metalness: 0.02 })
  );
  const matWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.82, metalness: 0.05 })
  );
  const matBamboo = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9b8345, roughness: 0.72, metalness: 0.05 })
  );
  const matBrass = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.86 })
  );
  const matSteel = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.8 })
  );
  const matPumpBlue = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.38, metalness: 0.42 })
  );
  const matCanGreen = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.36, metalness: 0.24 })
  );
  const matLeaf = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65, metalness: 0.04 })
  );
  const matLilyPad = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6, metalness: 0.04 })
  );
  const matLotusPink = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.45, metalness: 0.02 })
  );
  const matCloud = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.92, metalness: 0.02 })
  );
  const matStormCloud = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.94, metalness: 0.04 })
  );
  const matPipe = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6, metalness: 0.3 })
  );
  const matWaterSurface = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.22,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.82,
      clearcoat: 0.9,
    })
  );
  const matWaterStream = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  const matRainStreak = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  const matFoam = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0.66,
      depthWrite: false,
    })
  );

  // Shared geometries
  const dropletGeo = trackGeo(new THREE.SphereGeometry(0.036, 7, 6));
  const rainStreakGeo = trackGeo(new THREE.CylinderGeometry(0.008, 0.014, 0.34, 5));
  const rippleGeo = trackGeo(new THREE.RingGeometry(0.14, 0.185, 22));
  rippleGeo.rotateX(-Math.PI / 2);
  const mistGeo = trackGeo(new THREE.SphereGeometry(0.11, 7, 6));

  const addRipples = (
    parent: THREE.Object3D,
    count: number,
    y: number,
    maxScale: number,
    x = 0,
    z = 0
  ): void => {
    const group = new THREE.Group();
    group.name = "waterRipplesGroup";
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
      ring.userData.speed = 0.52;
      group.add(ring);
    }
    parent.add(group);
  };

  const addDropletArc = (
    parent: THREE.Object3D,
    count: number,
    originX: number,
    originY: number,
    originZ: number,
    reach: number,
    arcHeight: number,
    angleRad: number
  ): void => {
    const group = new THREE.Group();
    group.userData.isWaterArc = true;
    group.userData.originX = originX;
    group.userData.originY = originY;
    group.userData.originZ = originZ;
    group.userData.reach = reach;
    group.userData.arcHeight = arcHeight;
    group.userData.angleRad = angleRad;
    for (let i = 0; i < count; i += 1) {
      const drop = new THREE.Mesh(dropletGeo, matWaterStream);
      drop.userData.phase = i / Math.max(1, count);
      drop.userData.speed = 1.15;
      group.add(drop);
    }
    parent.add(group);
  };

  const addFallingDrops = (
    parent: THREE.Object3D,
    count: number,
    startY: number,
    fallHeight: number,
    spreadX: number,
    spreadZ: number,
    useRainStreak = false,
    slant = 0
  ): void => {
    const group = new THREE.Group();
    group.name = useRainStreak ? "waterRainGroup" : "waterFallDropsGroup";
    for (let i = 0; i < count; i += 1) {
      const m = new THREE.Mesh(
        useRainStreak ? rainStreakGeo : dropletGeo,
        useRainStreak ? matRainStreak : matWaterStream
      );
      if (slant !== 0) m.rotation.z = slant;
      const rx = (((i * 73) % 100) / 100 - 0.5) * spreadX;
      const rz = (((i * 41) % 100) / 100 - 0.5) * spreadZ;
      m.userData.baseX = rx;
      m.userData.baseZ = rz;
      m.userData.startY = startY;
      m.userData.fallHeight = fallHeight;
      m.userData.phase = ((i * 29) % 100) / 100;
      m.userData.speed = useRainStreak ? 1.5 + (i % 5) * 0.16 : 0.95 + (i % 4) * 0.12;
      m.userData.slant = slant;
      group.add(m);
    }
    parent.add(group);
  };

  const addMistPuffs = (
    parent: THREE.Object3D,
    count: number,
    baseY: number,
    spreadX: number,
    spreadZ: number
  ): void => {
    const group = new THREE.Group();
    group.name = "waterMistGroup";
    for (let i = 0; i < count; i += 1) {
      const mat = trackMat(
        new THREE.MeshBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        })
      );
      const puff = new THREE.Mesh(mistGeo, mat);
      puff.userData.baseX = (((i * 53) % 10) / 10 - 0.5) * spreadX;
      puff.userData.baseZ = (((i * 31) % 10) / 10 - 0.5) * spreadZ;
      puff.userData.baseY = baseY;
      puff.userData.phase = i / Math.max(1, count);
      group.add(puff);
    }
    parent.add(group);
  };

  const createWaterProp = (propType: string): THREE.Group | null => {
    if (!propType.startsWith("water_")) return null;
    const root = new THREE.Group();

    switch (propType) {
      case "water_pond_lotus": {
        // Stone-rimmed shimmering lotus pond
        const water = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(1.08, 1.08, 0.08, 24)),
          matWaterSurface
        );
        water.position.y = 0.04;
        water.receiveShadow = true;
        water.name = "waterSurfaceMesh";
        root.add(water);
        for (let i = 0; i < 14; i += 1) {
          const a = (i / 14) * Math.PI * 2;
          const st = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.14, 0)), matMossStone);
          st.position.set(Math.cos(a) * 1.08, 0.09, Math.sin(a) * 1.08);
          st.scale.set(1.2, 0.62, 0.92);
          st.rotation.y = a;
          st.castShadow = true;
          root.add(st);
        }
        // Floating lily pads & pink lotus blossoms
        [
          { x: -0.36, z: 0.22, lotus: true },
          { x: 0.4, z: -0.25, lotus: true },
          { x: -0.1, z: -0.45, lotus: false },
          { x: 0.28, z: 0.42, lotus: false },
        ].forEach((p, idx) => {
          const padGroup = new THREE.Group();
          padGroup.position.set(p.x, 0.1, p.z);
          padGroup.userData.isFloatingPad = true;
          padGroup.userData.phase = idx * 1.5;
          const pad = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16, 1, false, 0, Math.PI * 1.82)),
            matLilyPad
          );
          padGroup.add(pad);
          if (p.lotus) {
            const flower = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.1, 0.14, 7)), matLotusPink);
            flower.rotation.x = Math.PI;
            flower.position.y = 0.08;
            padGroup.add(flower);
          }
          root.add(padGroup);
        });
        addRipples(root, 3, 0.09, 3.8, 0, 0);
        break;
      }
      case "water_fountain_tier": {
        const basin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.95, 1.02, 0.34, 20)), matStone);
        basin.position.y = 0.17;
        basin.castShadow = true;
        basin.receiveShadow = true;
        root.add(basin);
        const pool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.84, 0.84, 0.06, 20)), matWaterSurface);
        pool.position.y = 0.32;
        pool.name = "waterSurfaceMesh";
        root.add(pool);
        const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.24, 0.72, 12)), matStone);
        col.position.y = 0.66;
        col.castShadow = true;
        root.add(col);
        const bowlMid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.54, 0.24, 0.16, 18)), matStone);
        bowlMid.position.y = 1.04;
        bowlMid.castShadow = true;
        root.add(bowlMid);
        const topSpout = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.14, 0.44, 10)), matStone);
        topSpout.position.y = 1.3;
        topSpout.castShadow = true;
        root.add(topSpout);
        // 4 arching water spray jets from top spout
        for (let i = 0; i < 4; i += 1) {
          addDropletArc(root, 6, 0, 1.54, 0, 0.68, 0.44, (i / 4) * Math.PI * 2);
        }
        addFallingDrops(root, 12, 1.04, 0.7, 0.92, 0.92, false, 0);
        addRipples(root, 3, 0.36, 3.2, 0, 0);
        break;
      }
      case "water_waterfall_cliff": {
        const pool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.96, 0.96, 0.08, 20)), matWaterSurface);
        pool.position.set(0, 0.04, 0.38);
        pool.name = "waterSurfaceMesh";
        root.add(pool);
        // Layered rocky cliff behind pool
        [
          { x: 0, y: 0.95, z: -0.58, sx: 1.5, sy: 1.95, sz: 0.82 },
          { x: -0.78, y: 0.62, z: -0.35, sx: 0.75, sy: 1.35, sz: 0.72 },
          { x: 0.78, y: 0.58, z: -0.32, sx: 0.72, sy: 1.25, sz: 0.7 },
        ].forEach((b) => {
          const rock = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.55, 0)), matDarkRock);
          rock.position.set(b.x, b.y, b.z);
          rock.scale.set(b.sx, b.sy, b.sz);
          rock.castShadow = true;
          rock.receiveShadow = true;
          root.add(rock);
        });
        // Falling translucent water sheet
        const curtain = new THREE.Mesh(
          trackGeo(new THREE.PlaneGeometry(0.82, 1.72, 1, 6)),
          matWaterStream
        );
        curtain.position.set(0, 0.92, -0.02);
        curtain.rotation.x = -0.14;
        curtain.name = "waterCurtain";
        root.add(curtain);
        addFallingDrops(root, 14, 1.75, 1.65, 0.72, 0.25, false, 0);
        addMistPuffs(root, 6, 0.22, 0.95, 0.45);
        addRipples(root, 3, 0.09, 3.6, 0, 0.32);
        break;
      }
      case "water_river_stream": {
        const bed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.06, 1.05)), matMossStone);
        bed.position.y = 0.03;
        bed.receiveShadow = true;
        root.add(bed);
        const water = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.55, 0.055, 0.82)), matWaterSurface);
        water.position.y = 0.065;
        water.name = "waterSurfaceMesh";
        root.add(water);
        // Animated flowing white current streaks
        const flowGroup = new THREE.Group();
        flowGroup.name = "waterFlowStreaks";
        for (let i = 0; i < 8; i += 1) {
          const st = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.015, 0.06)), matFoam);
          st.position.set(-1.1 + i * 0.32, 0.1, ((i % 3) - 1) * 0.22);
          st.userData.laneZ = ((i % 3) - 1) * 0.22;
          st.userData.phase = i / 8;
          flowGroup.add(st);
        }
        root.add(flowGroup);
        // Smooth bank pebbles
        [-0.48, 0.48].forEach((z) => {
          for (let i = 0; i < 6; i += 1) {
            const pebble = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.11, 0)), matStone);
            pebble.position.set(-1.05 + i * 0.42, 0.09, z);
            pebble.scale.set(1.2, 0.6, 0.9);
            pebble.castShadow = true;
            root.add(pebble);
          }
        });
        break;
      }
      case "water_rain_cloud": {
        const cloudGroup = new THREE.Group();
        cloudGroup.name = "waterCloudGroup";
        cloudGroup.position.y = 2.65;
        [
          { x: 0, y: 0.12, z: 0, r: 0.56 },
          { x: -0.48, y: 0.02, z: 0.1, r: 0.42 },
          { x: 0.5, y: 0.04, z: -0.06, r: 0.44 },
          { x: 0.12, y: -0.02, z: 0.32, r: 0.38 },
        ].forEach((p) => {
          const puff = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(p.r, 1)), matCloud);
          puff.position.set(p.x, p.y, p.z);
          puff.castShadow = true;
          cloudGroup.add(puff);
        });
        root.add(cloudGroup);
        // Ground puddle + ripples
        const puddle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.95, 0.95, 0.03, 20)), matWaterSurface);
        puddle.position.y = 0.015;
        puddle.name = "waterSurfaceMesh";
        root.add(puddle);
        addFallingDrops(root, 26, 2.48, 2.45, 1.55, 1.2, true, 0.08);
        addRipples(root, 4, 0.04, 3.0, 0, 0);
        break;
      }
      case "water_rain_heavy_storm": {
        const cloudGroup = new THREE.Group();
        cloudGroup.name = "waterCloudGroup";
        cloudGroup.position.y = 2.8;
        [
          { x: 0, y: 0.16, z: 0, r: 0.72 },
          { x: -0.68, y: 0.02, z: 0.16, r: 0.54 },
          { x: 0.68, y: 0.05, z: -0.1, r: 0.56 },
          { x: -0.2, y: 0.0, z: -0.42, r: 0.48 },
          { x: 0.25, y: 0.02, z: 0.42, r: 0.46 },
        ].forEach((p) => {
          const puff = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(p.r, 1)), matStormCloud);
          puff.position.set(p.x, p.y, p.z);
          puff.castShadow = true;
          cloudGroup.add(puff);
        });
        root.add(cloudGroup);
        // Stylized flashing lightning bolt
        const boltMat = trackMat(
          new THREE.MeshBasicMaterial({
            color: 0xfef08a,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          })
        );
        const bolt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 2.1, 0.08)), boltMat);
        bolt.position.set(0.12, 1.5, 0);
        bolt.rotation.z = 0.18;
        bolt.name = "waterLightningBolt";
        root.add(bolt);
        const puddle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.3, 1.3, 0.035, 22)), matWaterSurface);
        puddle.position.y = 0.018;
        puddle.name = "waterSurfaceMesh";
        root.add(puddle);
        addFallingDrops(root, 40, 2.65, 2.6, 2.2, 1.8, true, 0.16);
        addRipples(root, 5, 0.045, 3.8, 0, 0);
        break;
      }
      case "water_sprinkler_lawn": {
        const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 0.1, 14)), matCanGreen);
        base.position.y = 0.05;
        base.castShadow = true;
        root.add(base);
        const riser = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 10)), matBrass);
        riser.position.y = 0.25;
        riser.castShadow = true;
        root.add(riser);
        // Spinning sprinkler arm assembly
        const rotor = new THREE.Group();
        rotor.name = "waterSprinklerRotor";
        rotor.position.y = 0.44;
        const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.05, 0.05)), matBrass);
        bar.castShadow = true;
        rotor.add(bar);
        addDropletArc(rotor, 9, 0.26, 0.02, 0, 1.45, 0.72, 0);
        addDropletArc(rotor, 9, -0.26, 0.02, 0, 1.45, 0.72, Math.PI);
        root.add(rotor);
        addMistPuffs(root, 5, 0.35, 1.4, 1.4);
        break;
      }
      case "water_drip_irrigation": {
        // Raised garden bed with black drip line, lush sprouts & dripping droplets
        const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.7, 0.28, 0.92)), matWood);
        box.position.y = 0.14;
        box.castShadow = true;
        box.receiveShadow = true;
        root.add(box);
        const soil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.58, 0.08, 0.8)), matSoil);
        soil.position.y = 0.26;
        soil.receiveShadow = true;
        root.add(soil);
        // Drip pipe elevated above crops
        const pipe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 1.56, 10)), matPipe);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(0, 0.68, 0);
        root.add(pipe);
        [-0.72, 0.72].forEach((x) => {
          const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.48, 8)), matSteel);
          post.position.set(x, 0.48, 0);
          root.add(post);
        });
        // Row of green vegetable sprouts
        for (let i = 0; i < 4; i += 1) {
          const sx = -0.54 + i * 0.36;
          const sprout = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.11, 0)), matLeaf);
          sprout.position.set(sx, 0.36, 0.18);
          sprout.scale.set(1.1, 0.9, 1.1);
          sprout.castShadow = true;
          root.add(sprout);
          const sprout2 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.11, 0)), matLeaf);
          sprout2.position.set(sx, 0.36, -0.18);
          sprout2.scale.set(1.1, 0.9, 1.1);
          sprout2.castShadow = true;
          root.add(sprout2);
        }
        addFallingDrops(root, 12, 0.66, 0.38, 1.25, 0.08, false, 0);
        addRipples(root, 2, 0.31, 1.4, 0, 0);
        break;
      }
      case "water_watering_can": {
        // Flower patch beneath hovering tilted watering can
        const soil = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.54, 0.6, 0.12, 16)), matSoil);
        soil.position.set(0.28, 0.06, 0);
        soil.receiveShadow = true;
        root.add(soil);
        for (let i = 0; i < 5; i += 1) {
          const a = (i / 5) * Math.PI * 2;
          const plant = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.1, 0)), matLeaf);
          plant.position.set(0.28 + Math.cos(a) * 0.24, 0.18, Math.sin(a) * 0.24);
          root.add(plant);
          const bloom = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.06, 8, 8)), matLotusPink);
          bloom.position.set(0.28 + Math.cos(a) * 0.24, 0.28, Math.sin(a) * 0.24);
          root.add(bloom);
        }
        const stand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.06, 0.85, 8)), matSteel);
        stand.position.set(-0.34, 0.42, 0);
        root.add(stand);
        // Animated tilted watering can pivot
        const canPivot = new THREE.Group();
        canPivot.name = "waterCanPivot";
        canPivot.position.set(-0.32, 0.92, 0);
        const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 0.32, 14)), matCanGreen);
        body.castShadow = true;
        canPivot.add(body);
        const spout = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.05, 0.34, 10)), matBrass);
        spout.rotation.z = -1.0;
        spout.position.set(0.22, 0.04, 0);
        canPivot.add(spout);
        const handle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.13, 0.02, 6, 12, Math.PI)), matBrass);
        handle.rotation.z = Math.PI / 2;
        handle.position.set(-0.18, 0.02, 0);
        canPivot.add(handle);
        canPivot.rotation.z = -0.45;
        root.add(canPivot);
        addDropletArc(root, 12, 0.02, 0.92, 0, 0.56, 0.16, 0);
        break;
      }
      case "water_well_bucket": {
        const ring = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.68, 0.72, 0.56, 16)), matStone);
        ring.position.y = 0.28;
        ring.castShadow = true;
        ring.receiveShadow = true;
        root.add(ring);
        const water = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 16)), matWaterSurface);
        water.position.y = 0.48;
        water.name = "waterSurfaceMesh";
        root.add(water);
        // Roof support posts
        [-0.58, 0.58].forEach((x) => {
          const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.065, 1.38, 8)), matWood);
          post.position.set(x, 1.15, 0);
          post.castShadow = true;
          root.add(post);
        });
        const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.06, 0.58, 4)), matBamboo);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = 2.02;
        roof.castShadow = true;
        root.add(roof);
        // Animated rope bucket bobbing up & down
        const bucketGroup = new THREE.Group();
        bucketGroup.name = "waterWellBucket";
        bucketGroup.position.y = 1.05;
        const rope = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.65, 6)), matBamboo);
        rope.position.y = 0.34;
        bucketGroup.add(rope);
        const bucket = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.11, 0.22, 10)), matWood);
        bucket.castShadow = true;
        bucketGroup.add(bucket);
        root.add(bucketGroup);
        addRipples(root, 2, 0.52, 2.2, 0, 0);
        break;
      }
      case "water_pump_hand": {
        const slab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.14, 0.92)), matStone);
        slab.position.y = 0.07;
        slab.receiveShadow = true;
        root.add(slab);
        const pool = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 14)), matWaterSurface);
        pool.position.set(0.22, 0.16, 0);
        pool.name = "waterSurfaceMesh";
        root.add(pool);
        const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.88, 12)), matPumpBlue);
        body.position.set(-0.18, 0.56, 0);
        body.castShadow = true;
        root.add(body);
        const spout = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.05, 0.28, 10)), matSteel);
        spout.rotation.z = Math.PI / 2 - 0.18;
        spout.position.set(0.02, 0.62, 0);
        root.add(spout);
        const lever = new THREE.Group();
        lever.name = "waterPumpLever";
        lever.position.set(-0.22, 0.86, 0);
        const arm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.56, 8)), matSteel);
        arm.rotation.z = 1.2;
        arm.position.set(-0.22, 0.08, 0);
        lever.add(arm);
        root.add(lever);
        addDropletArc(root, 10, 0.14, 0.6, 0, 0.32, 0.06, 0);
        addRipples(root, 2, 0.2, 1.5, 0.22, 0);
        break;
      }
      case "water_spray_mist_arch": {
        const arch = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(0.95, 0.055, 10, 26, Math.PI)),
          matSteel
        );
        arch.position.y = 0.24;
        arch.castShadow = true;
        root.add(arch);
        [-0.95, 0.95].forEach((x) => {
          const foot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.28, 10)), matStone);
          foot.position.set(x, 0.14, 0);
          foot.castShadow = true;
          root.add(foot);
        });
        addFallingDrops(root, 18, 1.15, 1.12, 1.45, 0.28, false, 0);
        addMistPuffs(root, 7, 0.55, 1.55, 0.45);
        addRipples(root, 3, 0.03, 2.8, 0, 0);
        break;
      }
      default:
        return null;
    }

    root.userData.waterType = propType;
    root.userData.waterAutoActive = true;
    return root;
  };

  const updateWaterProp = (root: THREE.Group, timeSec: number, phaseOffset: number): void => {
    const waterType = root.userData.waterType as string | undefined;
    if (!waterType) return;

    const autoActive = root.userData.waterAutoActive !== false;
    const burstUntil =
      typeof root.userData.waterSplashBurstUntil === "number"
        ? root.userData.waterSplashBurstUntil
        : 0;
    const inBurst = burstUntil > timeSec;
    const active = autoActive || inBurst;
    const speedMul = inBurst ? 2.1 : autoActive ? 1.0 : 0.0;
    const t = timeSec + phaseOffset;

    // Spin 360° lawn sprinkler rotor
    const rotor = root.getObjectByName("waterSprinklerRotor");
    if (rotor && active) {
      rotor.rotation.y = t * (inBurst ? 5.2 : 2.3);
    }

    // Animate droplet arcs (fountain jets, sprinkler spray, watering can, hand pump)
    root.traverse((obj) => {
      if (obj.userData.isWaterArc) {
        obj.visible = active;
        if (!active) return;
        const ox = (obj.userData.originX as number) || 0;
        const oy = (obj.userData.originY as number) || 0.5;
        const oz = (obj.userData.originZ as number) || 0;
        const reach = ((obj.userData.reach as number) || 0.8) * (inBurst ? 1.32 : 1.0);
        const arcH = ((obj.userData.arcHeight as number) || 0.4) * (inBurst ? 1.35 : 1.0);
        const ang = (obj.userData.angleRad as number) || 0;
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);
        for (const drop of obj.children) {
          const sp = (drop.userData.speed as number) || 1.1;
          const ph = (drop.userData.phase as number) || 0;
          const u = ((t * sp * (inBurst ? 1.65 : 1.0) + ph) % 1 + 1) % 1;
          const r = u * reach;
          const y = oy + Math.sin(u * Math.PI) * arcH - u * u * oy * 0.85;
          drop.position.set(ox + cosA * r, Math.max(0.04, y), oz + sinA * r);
          const sc = (0.75 + Math.sin(u * Math.PI) * 0.5) * (inBurst ? 1.25 : 1.0);
          drop.scale.setScalar(sc);
        }
      }
      if (obj.userData.isFloatingPad) {
        const p = (obj.userData.phase as number) || 0;
        obj.position.y = 0.1 + Math.sin(t * 2.2 + p) * 0.018;
        obj.rotation.y = Math.sin(t * 0.8 + p) * 0.12;
      }
    });

    // Falling rain streaks or waterfall/drip/mist drops
    const rainGroup = root.getObjectByName("waterRainGroup");
    if (rainGroup) {
      rainGroup.visible = active;
      if (active) {
        for (const d of rainGroup.children) {
          const sp = (d.userData.speed as number) || 1.6;
          const ph = (d.userData.phase as number) || 0;
          const u = ((t * sp * (inBurst ? 1.7 : 1.0) + ph) % 1 + 1) % 1;
          const fallH = (d.userData.fallHeight as number) || 2.4;
          const startY = (d.userData.startY as number) || 2.5;
          const slant = (d.userData.slant as number) || 0;
          d.position.set(
            ((d.userData.baseX as number) || 0) - u * fallH * slant,
            startY - u * fallH,
            (d.userData.baseZ as number) || 0
          );
          d.scale.set(inBurst ? 1.35 : 1, inBurst ? 1.35 : 1, inBurst ? 1.35 : 1);
        }
      }
    }

    const fallGroup = root.getObjectByName("waterFallDropsGroup");
    if (fallGroup) {
      fallGroup.visible = active;
      if (active) {
        for (const d of fallGroup.children) {
          const sp = (d.userData.speed as number) || 1.0;
          const ph = (d.userData.phase as number) || 0;
          const u = ((t * sp * (inBurst ? 1.6 : 1.0) + ph) % 1 + 1) % 1;
          const fallH = (d.userData.fallHeight as number) || 1.0;
          const startY = (d.userData.startY as number) || 1.2;
          d.position.set(
            (d.userData.baseX as number) || 0,
            startY - u * fallH,
            (d.userData.baseZ as number) || 0
          );
          d.scale.setScalar(inBurst ? 1.3 : 1.0);
        }
      }
    }

    // Expanding surface ripples
    const ripples = root.getObjectByName("waterRipplesGroup");
    if (ripples) {
      ripples.visible = active;
      if (active) {
        for (const r of ripples.children) {
          const sp = (r.userData.speed as number) || 0.55;
          const ph = (r.userData.phase as number) || 0;
          const u = ((t * sp * (inBurst ? 1.75 : 1.0) + ph) % 1 + 1) % 1;
          const maxS = ((r.userData.maxScale as number) || 3.0) * (inBurst ? 1.25 : 1.0);
          r.scale.setScalar(0.35 + u * maxS);
          const rm = r as THREE.Mesh;
          if (rm.isMesh) {
            const mat = rm.material as THREE.MeshBasicMaterial;
            mat.opacity = (1 - u) * (inBurst ? 0.85 : 0.58);
          }
        }
      }
    }

    // Rising translucent mist puffs
    const mist = root.getObjectByName("waterMistGroup");
    if (mist) {
      mist.visible = active;
      if (active) {
        for (const p of mist.children) {
          const ph = (p.userData.phase as number) || 0;
          const u = ((t * 0.45 * (inBurst ? 1.5 : 1.0) + ph) % 1 + 1) % 1;
          p.position.set(
            ((p.userData.baseX as number) || 0) + Math.sin(t * 1.4 + ph * 6) * 0.14,
            ((p.userData.baseY as number) || 0.25) + u * 0.48,
            ((p.userData.baseZ as number) || 0) + Math.cos(t * 1.2 + ph * 6) * 0.12
          );
          p.scale.setScalar(0.7 + u * (inBurst ? 1.3 : 0.9));
          const pm = p as THREE.Mesh;
          if (pm.isMesh) {
            const mat = pm.material as THREE.MeshBasicMaterial;
            mat.opacity = Math.sin(u * Math.PI) * (inBurst ? 0.52 : 0.34);
          }
        }
      }
    }

    // Shimmering waterfall sheet & river flow streaks
    const curtain = root.getObjectByName("waterCurtain") as THREE.Mesh | undefined;
    if (curtain && curtain.isMesh) {
      curtain.visible = active;
      curtain.scale.x = 1 + Math.sin(t * 8) * 0.05 * (inBurst ? 1.8 : 1);
    }
    const flowStreaks = root.getObjectByName("waterFlowStreaks");
    if (flowStreaks && active) {
      for (const st of flowStreaks.children) {
        const ph = (st.userData.phase as number) || 0;
        const u = ((t * 0.55 * (inBurst ? 1.9 : 1.0) + ph) % 1 + 1) % 1;
        st.position.x = -1.15 + u * 2.3;
      }
    }

    // Gentle storm cloud drift + periodic lightning flash
    const cloud = root.getObjectByName("waterCloudGroup");
    if (cloud) {
      cloud.position.x = Math.sin(t * 0.7) * 0.14;
      cloud.position.y = (waterType === "water_rain_heavy_storm" ? 2.8 : 2.65) + Math.sin(t * 1.3) * 0.06;
    }
    const bolt = root.getObjectByName("waterLightningBolt") as THREE.Mesh | undefined;
    if (bolt && bolt.isMesh) {
      const bMat = bolt.material as THREE.MeshBasicMaterial;
      const cycle = (t * 0.65) % 1;
      bMat.opacity = inBurst || (active && cycle > 0.93) ? 0.95 : 0;
    }

    // Tilting watering can, hand pump lever & bobbing well bucket
    const can = root.getObjectByName("waterCanPivot");
    if (can) {
      can.rotation.z = active ? -0.52 + Math.sin(t * 2.6) * 0.1 : -0.18;
    }
    const lever = root.getObjectByName("waterPumpLever");
    if (lever) {
      lever.rotation.z = active ? Math.sin(t * 3.8 * (inBurst ? 1.6 : 1)) * 0.34 : 0;
    }
    const bucket = root.getObjectByName("waterWellBucket");
    if (bucket) {
      bucket.position.y = 0.98 + Math.sin(t * 1.4 * speedMul) * 0.28;
    }
  };

  return { createWaterProp, updateWaterProp };
}
