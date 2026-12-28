import * as THREE from "three";

export interface FireBuilderDeps {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
}

export interface Story3DFireBuilder {
  createFireProp: (propType: string) => THREE.Group | null;
  updateFireProp: (root: THREE.Group, timeSec: number, phaseOffset: number) => void;
}

interface FlameClusterConfig {
  x: number;
  y: number;
  z: number;
  radius: number;
  height: number;
  colorOuter: number;
  colorMid: number;
  colorCore: number;
  phase: number;
}

/**
 * Shared procedural PBR builder & live animator for all 12 lively, animated 3D fire & flame props.
 * Features multi-layered flickering flame tongues, helical rising glowing embers, drifting soft
 * smoke puffs, pulsing additive ground glow halos (no expensive PointLight shader bloat),
 * continuous auto-active burning (toggleable to calm low embers), and roaring flare-up bursts
 * on touch/click.
 */
export function createStory3DFireBuilder(deps: FireBuilderDeps): Story3DFireBuilder {
  const { trackGeo, trackMat } = deps;

  const matLog = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x452613, roughness: 0.9, metalness: 0.04 })
  );
  const matCharred = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1c1411,
      roughness: 0.94,
      metalness: 0.06,
      emissive: 0x5c1905,
      emissiveIntensity: 0.25,
    })
  );
  const matStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.86, metalness: 0.08 })
  );
  const matDarkStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82, metalness: 0.16 })
  );
  const matBronze = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.32, metalness: 0.8 })
  );
  const matBrass = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.24, metalness: 0.86 })
  );
  const matSteel = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.78 })
  );
  const matRustDrum = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b2c1a, roughness: 0.72, metalness: 0.54 })
  );
  const matBamboo = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9b7e3c, roughness: 0.72, metalness: 0.06 })
  );
  const matRope = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.88, metalness: 0.04 })
  );
  const matWax = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45, metalness: 0.02 })
  );
  const matGlass = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.05,
      depthWrite: false,
    })
  );
  const matCrystal = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.9,
      roughness: 0.12,
      metalness: 0.2,
    })
  );
  const matWoodPlank = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b3a1d, roughness: 0.85, metalness: 0.05 })
  );
  const matRoofTile = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.78, metalness: 0.08 })
  );
  const matLeafDry = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88, metalness: 0.04 })
  );

  // Shared geometries for flames, embers & smoke to minimize allocations
  const flameConeGeo = trackGeo(new THREE.ConeGeometry(1, 1, 7));
  flameConeGeo.translate(0, 0.5, 0); // pivot at base for realistic bottom-anchored stretch
  const emberGeo = trackGeo(new THREE.SphereGeometry(0.032, 6, 5));
  const smokeGeo = trackGeo(new THREE.DodecahedronGeometry(0.18, 0));
  const glowDiscGeo = trackGeo(new THREE.CircleGeometry(1, 24));
  glowDiscGeo.rotateX(-Math.PI / 2);

  const makeFlameMat = (color: number, opacity: number): THREE.MeshBasicMaterial =>
    trackMat(
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );

  const addFlameCluster = (
    parent: THREE.Object3D,
    cfg: FlameClusterConfig
  ): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(cfg.x, cfg.y, cfg.z);
    g.userData.isFireFlame = true;
    g.userData.baseRadius = cfg.radius;
    g.userData.baseHeight = cfg.height;
    g.userData.baseY = cfg.y;
    g.userData.flamePhase = cfg.phase;

    const outer = new THREE.Mesh(flameConeGeo, makeFlameMat(cfg.colorOuter, 0.8));
    outer.scale.set(cfg.radius, cfg.height, cfg.radius);
    outer.name = "flameOuter";
    g.add(outer);

    const mid = new THREE.Mesh(flameConeGeo, makeFlameMat(cfg.colorMid, 0.88));
    mid.scale.set(cfg.radius * 0.72, cfg.height * 0.78, cfg.radius * 0.72);
    mid.position.y = cfg.height * 0.04;
    mid.name = "flameMid";
    g.add(mid);

    const core = new THREE.Mesh(flameConeGeo, makeFlameMat(cfg.colorCore, 0.96));
    core.scale.set(cfg.radius * 0.42, cfg.height * 0.46, cfg.radius * 0.42);
    core.position.y = cfg.height * 0.06;
    core.name = "flameCore";
    g.add(core);

    parent.add(g);
    return g;
  };

  const addGroundGlow = (
    root: THREE.Group,
    radius: number,
    color: number,
    baseOpacity = 0.34,
    y = 0.03
  ): void => {
    const mat = trackMat(
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const disc = new THREE.Mesh(glowDiscGeo, mat);
    disc.scale.set(radius, 1, radius);
    disc.position.y = y;
    disc.name = "fireGroundGlow";
    disc.userData.baseRadius = radius;
    disc.userData.baseOpacity = baseOpacity;
    root.add(disc);
  };

  const addEmbers = (
    root: THREE.Group,
    count: number,
    baseY: number,
    spread: number,
    riseHeight: number,
    color: number
  ): void => {
    const mat = trackMat(
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const group = new THREE.Group();
    group.name = "fireEmbersGroup";
    for (let i = 0; i < count; i += 1) {
      const m = new THREE.Mesh(emberGeo, mat);
      const ang = (i / Math.max(1, count)) * Math.PI * 2;
      const r = spread * (0.35 + ((i * 37) % 10) / 14);
      m.userData.baseAngle = ang;
      m.userData.spreadR = r;
      m.userData.baseY = baseY;
      m.userData.riseH = riseHeight * (0.75 + ((i * 19) % 7) / 14);
      m.userData.speed = 0.55 + ((i * 13) % 7) * 0.09;
      m.userData.phase = i * 0.63;
      m.userData.baseScale = 0.65 + ((i * 17) % 5) * 0.16;
      group.add(m);
    }
    root.add(group);
  };

  const addSmokePuffs = (
    root: THREE.Group,
    count: number,
    baseY: number,
    spread: number,
    riseHeight: number,
    color = 0x475569,
    maxScale = 1.65
  ): void => {
    const group = new THREE.Group();
    group.name = "fireSmokeGroup";
    for (let i = 0; i < count; i += 1) {
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.98,
          metalness: 0,
          transparent: true,
          opacity: 0.36,
          depthWrite: false,
        })
      );
      const puff = new THREE.Mesh(smokeGeo, mat);
      puff.userData.baseAngle = (i / Math.max(1, count)) * Math.PI * 2;
      puff.userData.spreadR = spread;
      puff.userData.baseY = baseY;
      puff.userData.riseH = riseHeight;
      puff.userData.speed = 0.24 + (i % 3) * 0.05;
      puff.userData.phase = (i / Math.max(1, count)) * 2.0;
      puff.userData.maxScale = maxScale * (0.82 + (i % 3) * 0.18);
      group.add(puff);
    }
    root.add(group);
  };

  const addEmberBed = (
    parent: THREE.Object3D,
    radius: number,
    y: number,
    color = 0xf97316
  ): void => {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x3b0f03,
        emissive: color,
        emissiveIntensity: 1.5,
        roughness: 0.85,
      })
    );
    const bed = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius, radius * 1.15, 0.09, 12)),
      mat
    );
    bed.position.y = y;
    bed.name = "fireCoalBed";
    bed.userData.baseEmissive = 1.5;
    parent.add(bed);
  };

  const createFireProp = (propType: string): THREE.Group | null => {
    if (!propType.startsWith("fire_")) return null;
    const root = new THREE.Group();
    const flames = new THREE.Group();
    flames.name = "fireFlamesGroup";
    root.add(flames);

    switch (propType) {
      case "fire_campfire": {
        addGroundGlow(root, 1.35, 0xff7a1a, 0.36);
        // Stone ring
        for (let i = 0; i < 10; i += 1) {
          const a = (i / 10) * Math.PI * 2;
          const stone = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.11, 0)), matStone);
          stone.position.set(Math.cos(a) * 0.46, 0.075, Math.sin(a) * 0.46);
          stone.scale.set(1.15, 0.72, 0.95);
          stone.rotation.y = a;
          stone.castShadow = true;
          stone.receiveShadow = true;
          root.add(stone);
        }
        addEmberBed(root, 0.36, 0.045, 0xea580c);
        // Crossed wooden logs
        for (let i = 0; i < 4; i += 1) {
          const a = (i / 4) * Math.PI * 2 + 0.35;
          const log = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.06, 0.075, 0.72, 7)),
            matLog
          );
          log.rotation.z = Math.PI / 2 - 0.36;
          log.rotation.y = a;
          log.position.set(Math.cos(a) * 0.14, 0.14, Math.sin(a) * 0.14);
          log.castShadow = true;
          root.add(log);
        }
        addFlameCluster(flames, { x: 0, y: 0.12, z: 0, radius: 0.28, height: 0.78, colorOuter: 0xef4444, colorMid: 0xf97316, colorCore: 0xfef08a, phase: 0 });
        addFlameCluster(flames, { x: 0.13, y: 0.12, z: 0.08, radius: 0.18, height: 0.56, colorOuter: 0xea580c, colorMid: 0xfbbf24, colorCore: 0xffffff, phase: 1.4 });
        addFlameCluster(flames, { x: -0.14, y: 0.12, z: -0.07, radius: 0.17, height: 0.52, colorOuter: 0xef4444, colorMid: 0xf59e0b, colorCore: 0xfef08a, phase: 2.7 });
        addEmbers(root, 8, 0.3, 0.36, 1.35, 0xfbbf24);
        addSmokePuffs(root, 4, 0.85, 0.18, 1.25, 0x64748b, 1.2);
        break;
      }
      case "fire_bonfire_giant": {
        addGroundGlow(root, 2.2, 0xff6a00, 0.42);
        for (let i = 0; i < 12; i += 1) {
          const a = (i / 12) * Math.PI * 2;
          const stone = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.14, 0)), matStone);
          stone.position.set(Math.cos(a) * 0.82, 0.09, Math.sin(a) * 0.82);
          stone.scale.set(1.2, 0.75, 0.9);
          stone.castShadow = true;
          root.add(stone);
        }
        addEmberBed(root, 0.68, 0.05, 0xf97316);
        // Stacked teepee timber logs
        for (let i = 0; i < 7; i += 1) {
          const a = (i / 7) * Math.PI * 2;
          const log = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.065, 0.095, 1.35, 7)),
            i % 2 === 0 ? matLog : matCharred
          );
          log.position.set(Math.cos(a) * 0.38, 0.48, Math.sin(a) * 0.38);
          log.rotation.order = "YXZ";
          log.rotation.y = -a + Math.PI / 2;
          log.rotation.x = -0.46;
          log.castShadow = true;
          root.add(log);
        }
        addFlameCluster(flames, { x: 0, y: 0.25, z: 0, radius: 0.56, height: 1.85, colorOuter: 0xdc2626, colorMid: 0xf97316, colorCore: 0xfef08a, phase: 0.2 });
        addFlameCluster(flames, { x: 0.26, y: 0.22, z: 0.14, radius: 0.32, height: 1.28, colorOuter: 0xef4444, colorMid: 0xfbbf24, colorCore: 0xffffff, phase: 1.5 });
        addFlameCluster(flames, { x: -0.25, y: 0.22, z: -0.16, radius: 0.34, height: 1.35, colorOuter: 0xea580c, colorMid: 0xf59e0b, colorCore: 0xfef9c3, phase: 3.1 });
        addFlameCluster(flames, { x: 0.05, y: 0.22, z: -0.28, radius: 0.28, height: 1.15, colorOuter: 0xef4444, colorMid: 0xf97316, colorCore: 0xfde047, phase: 4.2 });
        addEmbers(root, 12, 0.55, 0.65, 2.25, 0xfde047);
        addSmokePuffs(root, 6, 1.85, 0.42, 2.1, 0x475569, 2.1);
        break;
      }
      case "fire_torch_bamboo": {
        addGroundGlow(root, 0.82, 0xff8c1a, 0.28);
        const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.12, 10)), matStone);
        base.position.y = 0.06;
        base.castShadow = true;
        root.add(base);
        const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.058, 1.35, 10)), matBamboo);
        pole.position.y = 0.78;
        pole.castShadow = true;
        root.add(pole);
        const wrap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.072, 0.24, 10)), matRope);
        wrap.position.y = 1.38;
        wrap.castShadow = true;
        root.add(wrap);
        addEmberBed(root, 0.085, 1.5, 0xf97316);
        addFlameCluster(flames, { x: 0, y: 1.48, z: 0, radius: 0.14, height: 0.52, colorOuter: 0xef4444, colorMid: 0xf97316, colorCore: 0xfef08a, phase: 0.4 });
        addFlameCluster(flames, { x: 0.04, y: 1.48, z: -0.03, radius: 0.09, height: 0.36, colorOuter: 0xea580c, colorMid: 0xfbbf24, colorCore: 0xffffff, phase: 2.0 });
        addEmbers(root, 5, 1.62, 0.16, 0.9, 0xfbbf24);
        break;
      }
      case "fire_brazier_khmer": {
        addGroundGlow(root, 1.25, 0xff9500, 0.34);
        // Ornate tiered stone pedestal
        const plinth = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.44, 0.16, 8)), matStone);
        plinth.position.y = 0.08;
        plinth.castShadow = true;
        root.add(plinth);
        const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.26, 0.52, 8)), matStone);
        stem.position.y = 0.42;
        stem.castShadow = true;
        root.add(stem);
        const bowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.24, 0.24, 12)), matBronze);
        bowl.position.y = 0.78;
        bowl.castShadow = true;
        root.add(bowl);
        const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.42, 0.035, 8, 18)), matBrass);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.9;
        root.add(rim);
        addEmberBed(root, 0.34, 0.88, 0xf59e0b);
        addFlameCluster(flames, { x: 0, y: 0.88, z: 0, radius: 0.28, height: 0.76, colorOuter: 0xea580c, colorMid: 0xf59e0b, colorCore: 0xfef08a, phase: 0.1 });
        addFlameCluster(flames, { x: 0.12, y: 0.88, z: 0.09, radius: 0.16, height: 0.5, colorOuter: 0xef4444, colorMid: 0xfbbf24, colorCore: 0xffffff, phase: 1.7 });
        addFlameCluster(flames, { x: -0.12, y: 0.88, z: -0.08, radius: 0.16, height: 0.48, colorOuter: 0xea580c, colorMid: 0xfde047, colorCore: 0xffffff, phase: 3.3 });
        addEmbers(root, 7, 1.05, 0.28, 1.15, 0xfde047);
        break;
      }
      case "fire_candle_cluster": {
        addGroundGlow(root, 0.78, 0xfbbf24, 0.28);
        const dish = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.22, 0.06, 16)), matBrass);
        dish.position.y = 0.03;
        dish.castShadow = true;
        root.add(dish);
        const candles = [
          { x: -0.08, z: -0.04, r: 0.055, h: 0.42, p: 0 },
          { x: 0.09, z: 0.02, r: 0.05, h: 0.31, p: 1.8 },
          { x: -0.01, z: 0.11, r: 0.044, h: 0.22, p: 3.4 },
        ];
        for (const c of candles) {
          const wax = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(c.r, c.r * 1.04, c.h, 12)), matWax);
          wax.position.set(c.x, 0.06 + c.h * 0.5, c.z);
          wax.castShadow = true;
          root.add(wax);
          addFlameCluster(flames, {
            x: c.x,
            y: 0.06 + c.h,
            z: c.z,
            radius: 0.036,
            height: 0.14,
            colorOuter: 0xf97316,
            colorMid: 0xfde047,
            colorCore: 0xffffff,
            phase: c.p,
          });
        }
        break;
      }
      case "fire_oil_lantern": {
        addGroundGlow(root, 0.92, 0xf59e0b, 0.3);
        const baseBlock = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.24, 0.16, 10)), matStone);
        baseBlock.position.y = 0.08;
        baseBlock.castShadow = true;
        root.add(baseBlock);
        const oilTank = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.14, 14)), matBrass);
        oilTank.position.y = 0.23;
        oilTank.castShadow = true;
        root.add(oilTank);
        const glass = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.125, 0.28, 14)), matGlass);
        glass.position.y = 0.44;
        root.add(glass);
        // Side brass guard bars
        [-0.145, 0.145].forEach((x) => {
          const bar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 6)), matBrass);
          bar.position.set(x, 0.44, 0);
          root.add(bar);
        });
        const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.16, 0.1, 14)), matBrass);
        cap.position.y = 0.63;
        cap.castShadow = true;
        root.add(cap);
        const handle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.13, 0.012, 6, 14, Math.PI)), matBronze);
        handle.position.y = 0.66;
        root.add(handle);
        addFlameCluster(flames, { x: 0, y: 0.31, z: 0, radius: 0.068, height: 0.2, colorOuter: 0xf97316, colorMid: 0xfbbf24, colorCore: 0xffffff, phase: 0.6 });
        break;
      }
      case "fire_house_blaze": {
        addGroundGlow(root, 2.55, 0xff4500, 0.44);
        // Stylized burning wooden shed frame (cartoon/non-graphic storytelling blaze)
        const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.9, 0.1, 1.55)), matCharred);
        floor.position.y = 0.05;
        floor.receiveShadow = true;
        root.add(floor);
        // Corner pillars
        [
          [-0.85, -0.68],
          [0.85, -0.68],
          [-0.85, 0.68],
          [0.85, 0.68],
        ].forEach(([x, z]) => {
          const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 1.25, 0.12)), matCharred);
          post.position.set(x, 0.68, z);
          post.castShadow = true;
          root.add(post);
        });
        // Partially charred walls
        const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.82, 1.15, 0.1)), matWoodPlank);
        backWall.position.set(0, 0.62, -0.66);
        backWall.castShadow = true;
        root.add(backWall);
        const sideL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 1.15, 1.38)), matWoodPlank);
        sideL.position.set(-0.84, 0.62, 0);
        sideL.castShadow = true;
        root.add(sideL);
        const sideR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.85, 1.38)), matCharred);
        sideR.position.set(0.84, 0.48, 0);
        sideR.castShadow = true;
        root.add(sideR);
        // Tilted pitched roof slats
        const roofL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.25, 0.09, 1.7)), matRoofTile);
        roofL.position.set(-0.48, 1.48, 0);
        roofL.rotation.z = 0.48;
        roofL.castShadow = true;
        root.add(roofL);
        const roofR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.09, 1.65)), matCharred);
        roofR.position.set(0.45, 1.36, 0.04);
        roofR.rotation.z = -0.58;
        roofR.castShadow = true;
        root.add(roofR);
        addEmberBed(root, 0.72, 0.12, 0xef4444);
        // Roaring multi-point house flames
        addFlameCluster(flames, { x: 0, y: 0.25, z: 0.12, radius: 0.54, height: 1.9, colorOuter: 0xdc2626, colorMid: 0xf97316, colorCore: 0xfef08a, phase: 0 });
        addFlameCluster(flames, { x: -0.52, y: 0.95, z: 0.18, radius: 0.36, height: 1.25, colorOuter: 0xef4444, colorMid: 0xf97316, colorCore: 0xfde047, phase: 1.2 });
        addFlameCluster(flames, { x: 0.5, y: 0.82, z: -0.1, radius: 0.42, height: 1.48, colorOuter: 0xdc2626, colorMid: 0xfbbf24, colorCore: 0xffffff, phase: 2.5 });
        addFlameCluster(flames, { x: 0.06, y: 1.38, z: -0.25, radius: 0.44, height: 1.42, colorOuter: 0xea580c, colorMid: 0xf59e0b, colorCore: 0xfef9c3, phase: 3.7 });
        addEmbers(root, 14, 0.9, 0.95, 2.35, 0xfbbf24);
        addSmokePuffs(root, 7, 1.95, 0.65, 2.6, 0x334155, 2.45);
        break;
      }
      case "fire_forest_wildfire": {
        addGroundGlow(root, 2.35, 0xff5a00, 0.42);
        addEmberBed(root, 0.92, 0.04, 0xea580c);
        // Fallen charred logs & burning dry brush patches
        const trunkA = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 1.65, 8)), matCharred);
        trunkA.rotation.z = Math.PI / 2;
        trunkA.rotation.y = 0.25;
        trunkA.position.set(0, 0.12, 0.12);
        trunkA.castShadow = true;
        root.add(trunkA);
        const trunkB = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.12, 1.25, 8)), matLog);
        trunkB.rotation.z = Math.PI / 2;
        trunkB.rotation.y = -0.68;
        trunkB.position.set(-0.22, 0.18, -0.26);
        trunkB.castShadow = true;
        root.add(trunkB);
        // Burning dry bush mounds
        [
          [-0.62, 0.2, 0.28],
          [0.58, 0.2, -0.22],
          [0.12, 0.22, -0.58],
        ].forEach(([x, y, z]) => {
          const bush = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.32, 0)), matLeafDry);
          bush.position.set(x, y, z);
          bush.scale.set(1.2, 0.78, 1.1);
          bush.castShadow = true;
          root.add(bush);
        });
        addFlameCluster(flames, { x: 0, y: 0.15, z: 0.05, radius: 0.46, height: 1.55, colorOuter: 0xdc2626, colorMid: 0xf97316, colorCore: 0xfef08a, phase: 0.3 });
        addFlameCluster(flames, { x: -0.62, y: 0.28, z: 0.28, radius: 0.34, height: 1.18, colorOuter: 0xef4444, colorMid: 0xf59e0b, colorCore: 0xfef08a, phase: 1.6 });
        addFlameCluster(flames, { x: 0.58, y: 0.28, z: -0.22, radius: 0.36, height: 1.22, colorOuter: 0xea580c, colorMid: 0xfbbf24, colorCore: 0xffffff, phase: 2.9 });
        addFlameCluster(flames, { x: 0.12, y: 0.26, z: -0.56, radius: 0.3, height: 1.02, colorOuter: 0xdc2626, colorMid: 0xf97316, colorCore: 0xfde047, phase: 4.1 });
        addEmbers(root, 12, 0.55, 0.9, 2.1, 0xfde047);
        addSmokePuffs(root, 6, 1.45, 0.6, 2.25, 0x475569, 2.15);
        break;
      }
      case "fire_barrel_drum": {
        addGroundGlow(root, 1.15, 0xff7000, 0.34);
        const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.88, 16)), matRustDrum);
        drum.position.y = 0.44;
        drum.castShadow = true;
        drum.receiveShadow = true;
        root.add(drum);
        // Steel reinforcement ribs
        [0.18, 0.58, 0.86].forEach((y) => {
          const rib = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.325, 0.018, 6, 18)), matSteel);
          rib.rotation.x = Math.PI / 2;
          rib.position.y = y;
          root.add(rib);
        });
        // Glowing side air vents
        const ventMat = trackMat(
          new THREE.MeshBasicMaterial({ color: 0xf97316 })
        );
        for (let i = 0; i < 6; i += 1) {
          const a = (i / 6) * Math.PI * 2;
          const vent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.12, 0.04)), ventMat);
          vent.position.set(Math.cos(a) * 0.315, 0.72, Math.sin(a) * 0.315);
          vent.rotation.y = -a + Math.PI / 2;
          root.add(vent);
        }
        addEmberBed(root, 0.28, 0.85, 0xf97316);
        addFlameCluster(flames, { x: 0, y: 0.84, z: 0, radius: 0.28, height: 0.92, colorOuter: 0xef4444, colorMid: 0xf97316, colorCore: 0xfef08a, phase: 0.5 });
        addFlameCluster(flames, { x: 0.08, y: 0.84, z: -0.06, radius: 0.16, height: 0.62, colorOuter: 0xea580c, colorMid: 0xfbbf24, colorCore: 0xffffff, phase: 2.2 });
        addEmbers(root, 7, 1.05, 0.26, 1.35, 0xfbbf24);
        addSmokePuffs(root, 4, 1.48, 0.2, 1.35, 0x475569, 1.25);
        break;
      }
      case "fire_lava_fissure": {
        addGroundGlow(root, 1.95, 0xff4500, 0.45);
        // Cracked obsidian volcanic mound
        for (let i = 0; i < 8; i += 1) {
          const a = (i / 8) * Math.PI * 2;
          const r = 0.46 + (i % 2) * 0.14;
          const rock = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.28, 0)), matDarkStone);
          rock.position.set(Math.cos(a) * r, 0.18 + (i % 2) * 0.08, Math.sin(a) * r);
          rock.scale.set(1.15, 0.85 + (i % 3) * 0.18, 1.05);
          rock.rotation.set(i * 0.4, a, i * 0.2);
          rock.castShadow = true;
          root.add(rock);
        }
        addEmberBed(root, 0.54, 0.14, 0xff3d00);
        // Pulsing molten magma bubble dome
        const magmaMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xff5500,
            emissive: 0xff4500,
            emissiveIntensity: 1.9,
            roughness: 0.22,
          })
        );
        const dome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 12, 8)), magmaMat);
        dome.scale.set(1.15, 0.48, 1.15);
        dome.position.y = 0.18;
        dome.name = "fireMagmaDome";
        root.add(dome);
        addFlameCluster(flames, { x: 0, y: 0.22, z: 0, radius: 0.34, height: 1.05, colorOuter: 0xb91c1c, colorMid: 0xff5500, colorCore: 0xfde047, phase: 0.8 });
        addFlameCluster(flames, { x: 0.22, y: 0.2, z: -0.14, radius: 0.18, height: 0.65, colorOuter: 0xdc2626, colorMid: 0xf97316, colorCore: 0xfef08a, phase: 2.3 });
        addEmbers(root, 10, 0.32, 0.52, 1.65, 0xff7700);
        addSmokePuffs(root, 4, 1.05, 0.28, 1.6, 0x334155, 1.5);
        break;
      }
      case "fire_gas_flamethrower": {
        addGroundGlow(root, 1.15, 0xff8c00, 0.36);
        const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.34, 0.58)), matSteel);
        box.position.y = 0.17;
        box.castShadow = true;
        root.add(box);
        const hazard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.08, 0.6)), matBrass);
        hazard.position.y = 0.28;
        root.add(hazard);
        const nozzle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.24, 12)), matBronze);
        nozzle.position.y = 0.44;
        nozzle.castShadow = true;
        root.add(nozzle);
        // Side gas pressure bottle
        const tank = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.42, 12)), matRoofTile);
        tank.position.set(0.24, 0.22, 0.14);
        root.add(tank);
        addFlameCluster(flames, { x: 0, y: 0.54, z: 0, radius: 0.2, height: 1.85, colorOuter: 0xef4444, colorMid: 0xf97316, colorCore: 0xffffff, phase: 0 });
        addFlameCluster(flames, { x: 0, y: 0.54, z: 0, radius: 0.28, height: 0.72, colorOuter: 0xea580c, colorMid: 0xfde047, colorCore: 0xffffff, phase: 1.5 });
        addEmbers(root, 6, 0.9, 0.14, 1.85, 0xfde047);
        break;
      }
      case "fire_magic_blue": {
        addGroundGlow(root, 1.48, 0x0ea5e9, 0.42);
        const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.48, 0.14, 6)), matDarkStone);
        base.position.y = 0.07;
        base.castShadow = true;
        root.add(base);
        const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.022, 8, 24)), matCrystal);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.22;
        ring.name = "fireMagicRing";
        root.add(ring);
        const basin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.34, 0.18, 0.34, 6)), matSteel);
        basin.position.y = 0.42;
        basin.castShadow = true;
        root.add(basin);
        const crystal = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.18, 0)), matCrystal);
        crystal.position.y = 0.72;
        crystal.name = "fireMagicCrystal";
        root.add(crystal);
        addFlameCluster(flames, { x: 0, y: 0.58, z: 0, radius: 0.34, height: 1.18, colorOuter: 0x2563eb, colorMid: 0x06b6d4, colorCore: 0xe0f2fe, phase: 0 });
        addFlameCluster(flames, { x: 0.14, y: 0.58, z: 0.1, radius: 0.2, height: 0.78, colorOuter: 0x1d4ed8, colorMid: 0x38bdf8, colorCore: 0xffffff, phase: 1.6 });
        addFlameCluster(flames, { x: -0.14, y: 0.58, z: -0.09, radius: 0.2, height: 0.74, colorOuter: 0x0284c7, colorMid: 0x67e8f9, colorCore: 0xffffff, phase: 3.1 });
        addEmbers(root, 10, 0.78, 0.44, 1.55, 0x38bdf8);
        break;
      }
      default:
        return null;
    }

    root.userData.fireType = propType;
    root.userData.fireAutoActive = true;
    return root;
  };

  const updateFireProp = (root: THREE.Group, timeSec: number, phaseOffset: number): void => {
    const fireType = root.userData.fireType as string | undefined;
    if (!fireType) return;

    const autoActive = root.userData.fireAutoActive !== false;
    const burstUntil =
      typeof root.userData.fireFlareBurstUntil === "number"
        ? root.userData.fireFlareBurstUntil
        : 0;
    const inBurst = burstUntil > timeSec;
    const burstPulse = inBurst
      ? 0.55 + Math.max(0, Math.sin((burstUntil - timeSec) * 18)) * 0.45
      : 0;
    const t = timeSec + phaseOffset;

    // Gas flamethrower fires dramatic rhythmic vertical jets automatically when active
    const jetMul =
      fireType === "fire_gas_flamethrower"
        ? autoActive
          ? 0.35 + Math.max(0, Math.sin(t * 2.4)) * 1.05
          : 0.18
        : autoActive
          ? 1.0
          : 0.24;
    const intensity = Math.max(0.18, jetMul + (inBurst ? 0.65 * burstPulse + 0.35 : 0));

    // Animate multi-layered flickering flame tongues
    const flamesGroup = root.getObjectByName("fireFlamesGroup");
    if (flamesGroup) {
      for (const child of flamesGroup.children) {
        if (!child.userData.isFireFlame) continue;
        const p = (child.userData.flamePhase as number) || 0;
        const baseR = (child.userData.baseRadius as number) || 0.25;
        const baseH = (child.userData.baseHeight as number) || 0.8;
        const flickerH =
          0.84 +
          Math.sin(t * 14.5 + p * 2.1) * 0.16 +
          Math.cos(t * 23.0 + p * 3.7) * 0.09;
        const flickerW =
          0.9 + Math.sin(t * 11.2 + p * 1.7) * 0.12 + (inBurst ? 0.18 : 0);
        const swayX = Math.sin(t * 6.8 + p) * (0.12 + (inBurst ? 0.1 : 0));
        const swayZ = Math.cos(t * 5.9 + p * 1.3) * (0.1 + (inBurst ? 0.08 : 0));
        child.scale.set(
          Math.max(0.35, flickerW * (0.55 + intensity * 0.45)),
          Math.max(0.22, flickerH * intensity),
          Math.max(0.35, flickerW * (0.55 + intensity * 0.45))
        );
        child.rotation.set(swayX, t * (fireType === "fire_magic_blue" ? 2.6 : 0.65) + p, swayZ);
        // Subtle base lift when roaring strongly
        const baseY = (child.userData.baseY as number) || 0;
        child.position.y = baseY + Math.sin(t * 18 + p) * baseH * 0.015 * Math.min(1, intensity);
        // Keep baseR referenced cleanly for subtle outer wobble
        const outer = child.getObjectByName("flameOuter");
        if (outer) {
          outer.scale.set(baseR * (0.94 + Math.sin(t * 16 + p) * 0.08), baseH, baseR);
        }
      }
    }

    // Pulse ground glow halo
    const glow = root.getObjectByName("fireGroundGlow") as THREE.Mesh | undefined;
    if (glow && glow.isMesh) {
      const gMat = glow.material as THREE.MeshBasicMaterial;
      const baseOp = (glow.userData.baseOpacity as number) || 0.34;
      const baseRad = (glow.userData.baseRadius as number) || 1.2;
      const flick = 0.88 + Math.sin(t * 12.5) * 0.1 + Math.cos(t * 19.0) * 0.06;
      gMat.opacity = Math.min(0.75, baseOp * flick * (0.35 + intensity * 0.65));
      const rScale = baseRad * (0.94 + flick * 0.08) * (inBurst ? 1.18 : 1);
      glow.scale.set(rScale, 1, rScale);
    }

    // Pulse coal bed / magma dome
    const coal = root.getObjectByName("fireCoalBed") as THREE.Mesh | undefined;
    if (coal && coal.isMesh) {
      const cMat = coal.material as THREE.MeshStandardMaterial;
      cMat.emissiveIntensity = (0.55 + intensity * 1.1) * (0.9 + Math.sin(t * 7.5) * 0.18);
    }
    const magma = root.getObjectByName("fireMagmaDome") as THREE.Mesh | undefined;
    if (magma && magma.isMesh) {
      const s = 1 + Math.sin(t * 4.2) * 0.08 * intensity;
      magma.scale.set(1.15 * s, 0.48 * (0.9 + Math.sin(t * 6.5) * 0.16), 1.15 * s);
      const mMat = magma.material as THREE.MeshStandardMaterial;
      mMat.emissiveIntensity = 1.2 + intensity * 1.1 + Math.sin(t * 8) * 0.35;
    }

    // Float & spin magic crystal / ring
    const crystal = root.getObjectByName("fireMagicCrystal");
    if (crystal) {
      crystal.position.y = 0.72 + Math.sin(t * 2.8) * 0.08;
      crystal.rotation.y = t * (inBurst ? 4.8 : autoActive ? 2.1 : 0.4);
      crystal.rotation.x = Math.sin(t * 1.6) * 0.2;
    }
    const mRing = root.getObjectByName("fireMagicRing");
    if (mRing) {
      mRing.position.y = 0.26 + Math.sin(t * 2.2) * 0.04;
      mRing.rotation.z = t * (autoActive ? 1.6 : 0.25);
    }

    // Rising glowing ember sparks
    const embers = root.getObjectByName("fireEmbersGroup");
    if (embers) {
      embers.visible = autoActive || inBurst;
      if (embers.visible) {
        const speedMul = inBurst ? 1.75 : 1.0;
        for (const e of embers.children) {
          const sp = (e.userData.speed as number) || 0.7;
          const ph = (e.userData.phase as number) || 0;
          const u = ((t * sp * speedMul + ph) % 1 + 1) % 1;
          const ang = ((e.userData.baseAngle as number) || 0) + u * 2.4 + Math.sin(t * 3 + ph) * 0.3;
          const rad = ((e.userData.spreadR as number) || 0.3) * (0.65 + u * 0.9);
          const baseY = (e.userData.baseY as number) || 0.4;
          const riseH = (e.userData.riseH as number) || 1.2;
          e.position.set(Math.cos(ang) * rad, baseY + u * riseH, Math.sin(ang) * rad);
          const sc = ((e.userData.baseScale as number) || 0.8) * (1 - u * 0.75) * (inBurst ? 1.3 : 1);
          e.scale.setScalar(Math.max(0.05, sc));
        }
      }
    }

    // Rising soft smoke puffs
    const smoke = root.getObjectByName("fireSmokeGroup");
    if (smoke) {
      smoke.visible = autoActive || inBurst;
      if (smoke.visible) {
        for (const p of smoke.children) {
          const sp = (p.userData.speed as number) || 0.26;
          const ph = (p.userData.phase as number) || 0;
          const u = ((t * sp + ph) % 1 + 1) % 1;
          const ang = ((p.userData.baseAngle as number) || 0) + u * 1.1;
          const rad = ((p.userData.spreadR as number) || 0.25) * u;
          const baseY = (p.userData.baseY as number) || 1.2;
          const riseH = (p.userData.riseH as number) || 1.6;
          p.position.set(
            Math.cos(ang) * rad + u * 0.35,
            baseY + u * riseH,
            Math.sin(ang) * rad
          );
          p.rotation.set(t * 0.4 + ph, t * 0.35, 0);
          const maxSc = (p.userData.maxScale as number) || 1.4;
          const sc = (0.45 + u * 0.95) * maxSc;
          p.scale.setScalar(sc);
          const smMesh = p as THREE.Mesh;
          if (smMesh.isMesh) {
            const smMat = smMesh.material as THREE.MeshStandardMaterial;
            smMat.opacity = Math.sin(u * Math.PI) * (inBurst ? 0.5 : 0.36);
          }
        }
      }
    }
  };

  return { createFireProp, updateFireProp };
}
