import * as THREE from "three";

export interface AnimatedStageRegistries {
  swayingPalms: Array<{ pivot: THREE.Object3D; phase: number; amp: number }>;
  swayingFoliage: Array<{ pivot: THREE.Object3D; phase: number; amp: number }>;
  riceWaves: Array<{ mesh: THREE.Object3D; baseRotZ: number; phase: number; amp: number }>;
  scrollingTextures: Array<{ tex: THREE.Texture; speedX: number; speedY: number }>;
  smokePuffs: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number; height: number }>;
  mistPuffs: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number }>;
  driftingClouds: Array<{ mesh: THREE.Object3D; baseX: number; span: number; speed: number; phase: number }>;
  flyingBirds: Array<{ root: THREE.Object3D; leftWing: THREE.Object3D; rightWing: THREE.Object3D; radius: number; baseY: number; baseZ: number; speed: number; phase: number }>;
  butterflies: Array<{ root: THREE.Object3D; leftWing: THREE.Object3D; rightWing: THREE.Object3D; baseX: number; baseY: number; baseZ: number; phase: number }>;
  rippleRings: Array<{ mesh: THREE.Mesh; phase: number; minScale: number; maxScale: number; baseOpacity: number }>;
  swayingCanopies: Array<{ pivot: THREE.Object3D; baseRotZ: number; baseRotX: number; phase: number; amp: number; bobY?: number; baseY?: number }>;
  fallingLeaves: Array<{ mesh: THREE.Object3D; baseX: number; baseY: number; baseZ: number; fallHeight: number; speed: number; swayAmp: number; phase: number }>;
  sunbeams: Array<{ mesh: THREE.Mesh; baseOpacity: number; phase: number }>;
  mountainMistBands: Array<{ mesh: THREE.Mesh; baseX: number; baseY: number; driftAmp: number; speed: number; phase: number }>;
  rainFields: Array<{
    posAttr: THREE.BufferAttribute;
    seeds: Float32Array;
    count: number;
    spanX: number;
    spanZ: number;
    topY: number;
    dropLen: number;
    windSlant: number;
    speed: number;
  }>;
  windStreaks: Array<{
    posAttr: THREE.BufferAttribute;
    seeds: Float32Array;
    count: number;
    spanX: number;
    streakLen: number;
    speed: number;
  }>;
}

export function createEmptyRegistries(): AnimatedStageRegistries {
  return {
    swayingPalms: [],
    swayingFoliage: [],
    riceWaves: [],
    scrollingTextures: [],
    smokePuffs: [],
    mistPuffs: [],
    driftingClouds: [],
    flyingBirds: [],
    butterflies: [],
    rippleRings: [],
    swayingCanopies: [],
    fallingLeaves: [],
    sunbeams: [],
    mountainMistBands: [],
    rainFields: [],
    windStreaks: [],
  };
}

export function tickAnimatedRegistries(reg: AnimatedStageRegistries, timeSec: number): void {
  for (let i = 0; i < reg.swayingPalms.length; i += 1) {
    const p = reg.swayingPalms[i];
    p.pivot.rotation.z = Math.sin(timeSec * 1.15 + p.phase) * p.amp;
    p.pivot.rotation.x = Math.cos(timeSec * 0.8 + p.phase) * (p.amp * 0.45);
  }
  for (let i = 0; i < reg.swayingFoliage.length; i += 1) {
    const f = reg.swayingFoliage[i];
    f.pivot.rotation.z = Math.sin(timeSec * 1.65 + f.phase) * f.amp;
    f.pivot.rotation.x = Math.sin(timeSec * 1.2 + f.phase * 1.3) * (f.amp * 0.4);
  }
  for (let i = 0; i < reg.riceWaves.length; i += 1) {
    const r = reg.riceWaves[i];
    r.mesh.rotation.z = r.baseRotZ + Math.sin(timeSec * 2.1 + r.phase) * r.amp;
  }
  for (let i = 0; i < reg.scrollingTextures.length; i += 1) {
    const st = reg.scrollingTextures[i];
    st.tex.offset.x = (timeSec * st.speedX) % 1;
    st.tex.offset.y = (timeSec * st.speedY) % 1;
  }
  for (let i = 0; i < reg.smokePuffs.length; i += 1) {
    const s = reg.smokePuffs[i];
    const t = (timeSec * 0.28 + s.phase) % 1;
    s.mesh.position.set(
      s.baseX + Math.sin(t * Math.PI * 2 + s.phase * 4) * 0.16 + t * 0.22,
      s.baseY + t * s.height,
      s.baseZ + Math.cos(t * Math.PI * 2) * 0.08
    );
    const sc = 0.5 + t * 1.35;
    s.mesh.scale.setScalar(sc);
    const mat = s.mesh.material as THREE.MeshBasicMaterial;
    mat.opacity = (1 - t) * 0.34;
  }
  for (let i = 0; i < reg.mistPuffs.length; i += 1) {
    const m = reg.mistPuffs[i];
    const t = (timeSec * 0.42 + m.phase) % 1;
    m.mesh.position.set(
      m.baseX + Math.sin(timeSec * 1.1 + m.phase * 6) * 0.28,
      m.baseY + t * 0.75,
      m.baseZ + t * 0.4
    );
    m.mesh.scale.setScalar(0.75 + t * 1.25);
    (m.mesh.material as THREE.MeshBasicMaterial).opacity = Math.sin(t * Math.PI) * 0.32;
  }
  for (let i = 0; i < reg.driftingClouds.length; i += 1) {
    const c = reg.driftingClouds[i];
    const offset = ((timeSec * c.speed + c.phase) % 1) * 2 - 1;
    c.mesh.position.x = c.baseX + offset * c.span;
  }
  for (let i = 0; i < reg.flyingBirds.length; i += 1) {
    const b = reg.flyingBirds[i];
    const ang = timeSec * b.speed + b.phase;
    b.root.position.set(
      Math.cos(ang) * b.radius,
      b.baseY + Math.sin(timeSec * 1.7 + b.phase) * 0.22,
      b.baseZ + Math.sin(ang) * 1.2
    );
    b.root.rotation.y = -ang + Math.PI * 0.5;
    const flap = Math.sin(timeSec * 7.5 + b.phase * 5) * 0.55;
    b.leftWing.rotation.z = flap;
    b.rightWing.rotation.z = -flap;
  }
  for (let i = 0; i < reg.butterflies.length; i += 1) {
    const bf = reg.butterflies[i];
    bf.root.position.set(
      bf.baseX + Math.sin(timeSec * 1.2 + bf.phase) * 0.45,
      bf.baseY + Math.sin(timeSec * 2.4 + bf.phase * 1.7) * 0.22,
      bf.baseZ + Math.cos(timeSec * 0.9 + bf.phase) * 0.32
    );
    bf.root.rotation.y = Math.cos(timeSec * 1.2 + bf.phase) * 0.8;
    const flap = Math.sin(timeSec * 14 + bf.phase * 3) * 0.85;
    bf.leftWing.rotation.y = flap;
    bf.rightWing.rotation.y = -flap;
  }
  for (let i = 0; i < reg.rippleRings.length; i += 1) {
    const r = reg.rippleRings[i];
    const t = (timeSec * 0.32 + r.phase) % 1;
    const sc = r.minScale + t * (r.maxScale - r.minScale);
    r.mesh.scale.setScalar(sc);
    (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * r.baseOpacity;
  }
  for (let i = 0; i < reg.swayingCanopies.length; i += 1) {
    const c = reg.swayingCanopies[i];
    c.pivot.rotation.z = c.baseRotZ + Math.sin(timeSec * 1.18 + c.phase) * c.amp;
    c.pivot.rotation.x = c.baseRotX + Math.cos(timeSec * 0.86 + c.phase * 1.2) * (c.amp * 0.55);
    if (c.bobY !== undefined && c.baseY !== undefined) {
      c.pivot.position.y = c.baseY + Math.sin(timeSec * 1.55 + c.phase) * c.bobY;
    }
  }
  for (let i = 0; i < reg.fallingLeaves.length; i += 1) {
    const lf = reg.fallingLeaves[i];
    const cycle = (timeSec * lf.speed + lf.phase) % 1;
    const y = lf.baseY - cycle * lf.fallHeight;
    lf.mesh.position.set(
      lf.baseX + Math.sin(timeSec * 1.6 + lf.phase * 6.2) * lf.swayAmp,
      y,
      lf.baseZ + Math.cos(timeSec * 1.2 + lf.phase * 4.7) * (lf.swayAmp * 0.55)
    );
    lf.mesh.rotation.x = Math.sin(timeSec * 2.8 + lf.phase * 5) * 0.85;
    lf.mesh.rotation.y = timeSec * 1.3 + lf.phase * 6.28;
    lf.mesh.rotation.z = Math.cos(timeSec * 2.4 + lf.phase * 3) * 0.65;
  }
  for (let i = 0; i < reg.sunbeams.length; i += 1) {
    const sb = reg.sunbeams[i];
    const pulse = 0.72 + 0.28 * Math.sin(timeSec * 0.75 + sb.phase);
    (sb.mesh.material as THREE.MeshBasicMaterial).opacity = sb.baseOpacity * pulse;
  }
  for (let i = 0; i < reg.mountainMistBands.length; i += 1) {
    const mm = reg.mountainMistBands[i];
    mm.mesh.position.x = mm.baseX + Math.sin(timeSec * mm.speed + mm.phase) * mm.driftAmp;
    mm.mesh.position.y = mm.baseY + Math.cos(timeSec * mm.speed * 0.7 + mm.phase) * 0.1;
  }
  for (let i = 0; i < reg.rainFields.length; i += 1) {
    const rf = reg.rainFields[i];
    const arr = rf.posAttr.array as Float32Array;
    const gust = rf.windSlant * (0.85 + 0.35 * Math.sin(timeSec * 0.95));
    for (let d = 0; d < rf.count; d += 1) {
      const sBase = d * 4;
      const sx = rf.seeds[sBase];
      const sz = rf.seeds[sBase + 1];
      const phase = rf.seeds[sBase + 2];
      const spMul = rf.seeds[sBase + 3];
      const cycle = (timeSec * rf.speed * spMul + phase) % 1;
      const yTop = rf.topY - cycle * (rf.topY + 0.4);
      const xDrift = sx + (cycle - 0.5) * gust * rf.topY;
      // Wrap smoothly inside [-spanX/2, spanX/2]
      const wrappedX = ((((xDrift + rf.spanX * 0.5) % rf.spanX) + rf.spanX) % rf.spanX) - rf.spanX * 0.5;
      const vBase = d * 6;
      arr[vBase] = wrappedX;
      arr[vBase + 1] = yTop;
      arr[vBase + 2] = sz;
      arr[vBase + 3] = wrappedX + gust * rf.dropLen;
      arr[vBase + 4] = yTop - rf.dropLen;
      arr[vBase + 5] = sz;
    }
    rf.posAttr.needsUpdate = true;
  }
  for (let i = 0; i < reg.windStreaks.length; i += 1) {
    const ws = reg.windStreaks[i];
    const arr = ws.posAttr.array as Float32Array;
    for (let k = 0; k < ws.count; k += 1) {
      const sBase = k * 4;
      const by = ws.seeds[sBase];
      const bz = ws.seeds[sBase + 1];
      const phase = ws.seeds[sBase + 2];
      const spMul = ws.seeds[sBase + 3];
      const cycle = (timeSec * ws.speed * spMul + phase) % 1;
      const xStart = -ws.spanX * 0.55 + cycle * (ws.spanX * 1.15);
      const yWave = by + Math.sin(timeSec * 2.2 + phase * 6.28) * 0.14;
      const vBase = k * 6;
      arr[vBase] = xStart;
      arr[vBase + 1] = yWave;
      arr[vBase + 2] = bz;
      arr[vBase + 3] = xStart + ws.streakLen * (0.7 + 0.35 * Math.sin(cycle * Math.PI));
      arr[vBase + 4] = yWave - 0.08;
      arr[vBase + 5] = bz;
    }
    ws.posAttr.needsUpdate = true;
  }
}

export function createFlowingWaterTexture(deepHex: string, lightHex: string, foamHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = deepHex;
    ctx.fillRect(0, 0, 256, 256);
    // Soft flowing current bands
    for (let i = 0; i < 24; i += 1) {
      const y = (i * 23) % 256;
      const x = (i * 67) % 256;
      const w = 44 + (i % 4) * 24;
      ctx.fillStyle = i % 3 === 0 ? foamHex : lightHex;
      ctx.globalAlpha = i % 3 === 0 ? 0.32 : 0.24;
      ctx.beginPath();
      ctx.roundRect(x, y, w, 6 + (i % 3) * 4, 4);
      ctx.fill();
      // Wrap around edge for seamless scrolling
      if (x + w > 256) {
        ctx.beginPath();
        ctx.roundRect(x - 256, y, w, 6 + (i % 3) * 4, 4);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createGrassGroundTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 160; i += 1) {
      const x = (i * 73 + 19) % 256;
      const y = (i * 41 + 11) % 256;
      ctx.fillStyle = i % 2 === 0 ? accentHex : "rgba(255,245,190,0.09)";
      ctx.globalAlpha = 0.22;
      ctx.fillRect(x, y, 8 + (i % 7), 3 + (i % 4));
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

export function createWoodPlankTexture(baseHex: string, lineHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    const rows = 8;
    const h = 256 / rows;
    for (let i = 0; i < rows; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,220,175,0.05)" : "rgba(0,0,0,0.08)";
      ctx.fillRect(0, i * h + 1, 256, h - 2);
      ctx.fillStyle = lineHex;
      ctx.fillRect(0, i * h, 256, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

interface PropBuilderHelpers {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex?: <T extends THREE.Texture>(t: T) => T;
  reg: AnimatedStageRegistries;
}

export function buildKhmerStiltHouse(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: {
    x: number;
    z: number;
    rotY?: number;
    scale?: number;
    roofColor?: number;
    wallMat: THREE.Material;
    woodMat: THREE.Material;
    glowMat: THREE.Material;
    goldMat: THREE.Material;
    withSmoke?: boolean;
  }
): THREE.Group {
  const { trackGeo, trackMat, reg } = h;
  const s = opts.scale ?? 1;
  const house = new THREE.Group();
  house.position.set(opts.x, 0, opts.z);
  house.rotation.y = opts.rotY ?? 0;
  house.scale.setScalar(s);

  const roofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.roofColor ?? 0xb45309,
      roughness: 0.88,
      metalness: 0.04,
    })
  );

  // Stilts + cross-bracing
  const stiltGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.075, 1.05, 6));
  for (const sx of [-0.95, 0, 0.95]) {
    for (const sz of [-0.68, 0.68]) {
      const stilt = new THREE.Mesh(stiltGeo, opts.woodMat);
      stilt.position.set(sx, 0.525, sz);
      house.add(stilt);
    }
  }
  const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 0.1, 1.75)), opts.woodMat);
  beam.position.set(0, 1.02, 0);
  house.add(beam);

  // Veranda platform + railing
  const veranda = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.42, 0.08, 0.58)), opts.woodMat);
  veranda.position.set(0, 1.07, 0.95);
  house.add(veranda);
  const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.055, 0.055)), opts.woodMat);
  rail.position.set(-0.3, 1.42, 1.2);
  house.add(rail);
  for (const px of [-1.15, -0.58, 0.0, 0.55]) {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.36, 0.055)), opts.woodMat);
    post.position.set(px, 1.25, 1.2);
    house.add(post);
  }

  // Realistic wooden staircase going cleanly down from veranda (z=1.24, y=1.11) to courtyard (z=2.04, y=0)
  const stairCX = 0.84;
  const stairHW = 0.24;
  const stairBotZ = 2.04;
  const stairTopZ = 1.24;
  const stairTopY = 1.11;
  const stairRun = stairBotZ - stairTopZ;
  const stairLen = Math.hypot(stairRun, stairTopY);
  const stairTiltX = -Math.atan2(stairRun, stairTopY);
  const stringerGeo = trackGeo(new THREE.BoxGeometry(0.055, stairLen, 0.08));
  for (const lx of [-stairHW, stairHW]) {
    const stringer = new THREE.Mesh(stringerGeo, opts.woodMat);
    stringer.position.set(stairCX + lx, stairTopY * 0.5, (stairBotZ + stairTopZ) * 0.5);
    stringer.rotation.x = stairTiltX;
    house.add(stringer);
  }
  const treadGeo = trackGeo(new THREE.BoxGeometry(stairHW * 2 + 0.04, 0.045, 0.18));
  const treadCount = 6;
  for (let step = 0; step < treadCount; step += 1) {
    const t = (step + 0.5) / treadCount;
    const tread = new THREE.Mesh(treadGeo, opts.woodMat);
    tread.position.set(stairCX, t * stairTopY, stairBotZ - t * stairRun);
    house.add(tread);
  }
  const railGeo = trackGeo(new THREE.BoxGeometry(0.042, stairLen, 0.048));
  const postBotGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.48, 0.045));
  const postTopGeo = trackGeo(new THREE.BoxGeometry(0.045, 0.42, 0.045));
  for (const side of [-1, 1] as const) {
    const rx = stairCX + side * (stairHW + 0.015);
    const botPost = new THREE.Mesh(postBotGeo, opts.woodMat);
    botPost.position.set(rx, 0.24, stairBotZ);
    house.add(botPost);
    const topPost = new THREE.Mesh(postTopGeo, opts.woodMat);
    topPost.position.set(rx, stairTopY + 0.18, stairTopZ + 0.02);
    house.add(topPost);
    const handRail = new THREE.Mesh(railGeo, opts.woodMat);
    handRail.position.set(rx, stairTopY * 0.5 + 0.42, (stairBotZ + stairTopZ) * 0.5);
    handRail.rotation.x = stairTiltX;
    house.add(handRail);
  }

  // Main wooden wall cabin
  const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 1.05, 1.38)), opts.wallMat);
  body.position.set(0, 1.6, 0);
  house.add(body);

  // Glowing warm door & shuttered windows
  const door = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.4, 0.68, 0.06)), opts.glowMat);
  door.position.set(0.5, 1.44, 0.7);
  house.add(door);
  for (const wx of [-0.62, -0.1]) {
    const win = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.3, 0.06)), opts.glowMat);
    win.position.set(wx, 1.68, 0.7);
    house.add(win);
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.05, 0.09)), opts.woodMat);
    frame.position.set(wx, 1.85, 0.71);
    house.add(frame);
  }

  // Stepped Cambodian gable roof (two pitched slopes + golden ridge finial horns)
  const lowerRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.92, 0.92, 4)), roofMat);
  lowerRoof.position.set(0, 2.52, 0);
  lowerRoof.rotation.y = Math.PI / 4;
  lowerRoof.scale.set(1.22, 1, 0.86);
  house.add(lowerRoof);

  const ridgeBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.09, 0.12)), opts.goldMat);
  ridgeBeam.position.set(0, 2.94, 0);
  house.add(ridgeBeam);

  for (const fx of [-0.9, 0.9]) {
    const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.06, 0.34, 6)), opts.goldMat);
    finial.position.set(fx, 3.06, 0);
    finial.rotation.z = fx < 0 ? 0.35 : -0.35;
    house.add(finial);
  }

  // Optional animated rising cooking smoke puffs
  if (opts.withSmoke) {
    const puffGeo = trackGeo(new THREE.SphereGeometry(0.14, 8, 8));
    for (let i = 0; i < 4; i += 1) {
      const puffMat = trackMat(
        new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.28 })
      );
      const puff = new THREE.Mesh(puffGeo, puffMat);
      house.add(puff);
      reg.smokePuffs.push({
        mesh: puff,
        baseX: -0.78,
        baseY: 2.75,
        baseZ: -0.32,
        phase: i * 0.25,
        height: 1.55,
      });
    }
  }

  parent.add(house);
  return house;
}

export function buildSugarPalmTree(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: {
    x: number;
    z: number;
    scale?: number;
    leanZ?: number;
    trunkMat: THREE.Material;
    frondMat: THREE.Material;
    fruitMat: THREE.Material;
  }
): THREE.Group {
  const { trackGeo, reg } = h;
  const s = opts.scale ?? 1;
  const tree = new THREE.Group();
  tree.position.set(opts.x, 0, opts.z);
  tree.rotation.z = opts.leanZ ?? 0;

  const height = 3.25 * s;
  const trunk = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.068 * s, 0.135 * s, height, 9)),
    opts.trunkMat
  );
  trunk.position.y = height * 0.5;
  tree.add(trunk);

  // Subtle bark rings up the sugar palm trunk
  const ringGeo = trackGeo(new THREE.TorusGeometry(0.105 * s, 0.013 * s, 5, 10));
  for (let i = 1; i <= 6; i += 1) {
    const r = new THREE.Mesh(ringGeo, opts.trunkMat);
    r.rotation.x = Math.PI / 2;
    r.position.y = (height / 7) * i;
    r.scale.setScalar(1.22 - i * 0.085);
    tree.add(r);
  }

  // Wind-swaying palm crown pivot
  const crown = new THREE.Group();
  crown.position.y = height;
  tree.add(crown);

  // Cluster of dark sugar palm fruit under crown
  const fruitGeo = trackGeo(new THREE.SphereGeometry(0.088 * s, 7, 7));
  for (let c = 0; c < 4; c += 1) {
    const a = (c / 4) * Math.PI * 2;
    const fruit = new THREE.Mesh(fruitGeo, opts.fruitMat);
    fruit.position.set(Math.cos(a) * 0.13 * s, -0.09 * s, Math.sin(a) * 0.13 * s);
    crown.add(fruit);
  }

  // 12 radial sunburst sugar palm fan fronds (Borassus flabellifer)
  const stemGeo = trackGeo(new THREE.BoxGeometry(0.032 * s, 0.028 * s, 0.58 * s));
  const fanGeo = trackGeo(new THREE.CircleGeometry(0.38 * s, 7, -Math.PI * 0.42, Math.PI * 0.84));
  const frondMatDouble = opts.frondMat;
  if (frondMatDouble instanceof THREE.MeshStandardMaterial) {
    frondMatDouble.side = THREE.DoubleSide;
  }

  for (let tier = 0; tier < 2; tier += 1) {
    const count = 6;
    const pitch = tier === 0 ? -0.34 : 0.24;
    const offsetY = tier === 0 ? 0.1 : -0.02;
    for (let f = 0; f < count; f += 1) {
      const ang = (f / count) * Math.PI * 2 + tier * (Math.PI / count);
      const frondGroup = new THREE.Group();
      frondGroup.rotation.y = ang;
      frondGroup.rotation.x = pitch;
      frondGroup.position.y = offsetY * s;

      const stem = new THREE.Mesh(stemGeo, opts.trunkMat);
      stem.position.set(0, 0, 0.3 * s);
      frondGroup.add(stem);

      const fan = new THREE.Mesh(fanGeo, opts.frondMat);
      fan.rotation.x = -Math.PI / 2 + 0.22;
      fan.rotation.z = -Math.PI / 2;
      fan.position.set(0, -0.02 * s, 0.62 * s);
      fan.scale.set(1.22, 1.05, 1);
      frondGroup.add(fan);

      crown.add(frondGroup);
    }
  }

  reg.swayingPalms.push({ pivot: crown, phase: opts.x * 0.9 + opts.z * 0.5, amp: 0.085 });
  parent.add(tree);
  return tree;
}

export function buildBananaTree(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: { x: number; z: number; scale?: number; stemMat: THREE.Material; leafMat: THREE.Material }
): void {
  const { trackGeo, reg } = h;
  const s = opts.scale ?? 1;
  const g = new THREE.Group();
  g.position.set(opts.x, 0, opts.z);
  const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055 * s, 0.095 * s, 0.82 * s, 8)), opts.stemMat);
  stem.position.y = 0.41 * s;
  g.add(stem);

  const pivot = new THREE.Group();
  pivot.position.y = 0.78 * s;
  g.add(pivot);

  const segGeo = trackGeo(new THREE.SphereGeometry(0.32 * s, 7, 5));
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2 + 0.2;
    const leafGroup = new THREE.Group();
    leafGroup.rotation.y = -ang;

    const inner = new THREE.Mesh(segGeo, opts.leafMat);
    inner.scale.set(1.15, 0.075, 0.42);
    inner.position.set(0.28 * s, 0.14 * s, 0);
    leafGroup.rotation.z = 0.36;
    leafGroup.add(inner);

    const outer = new THREE.Mesh(segGeo, opts.leafMat);
    outer.scale.set(1.05, 0.065, 0.34);
    outer.position.set(0.68 * s, -0.04 * s, 0);
    outer.rotation.z = -0.68;
    leafGroup.add(outer);

    pivot.add(leafGroup);
  }
  reg.swayingFoliage.push({ pivot, phase: opts.x * 1.3 + opts.z * 0.7, amp: 0.08 });
  parent.add(g);
}

export function buildLushBush(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: { x: number; z: number; scale?: number; foliageMat: THREE.Material; flowerMat?: THREE.Material }
): void {
  const { trackGeo, reg } = h;
  const s = opts.scale ?? 1;
  const pivot = new THREE.Group();
  pivot.position.set(opts.x, 0, opts.z);

  const blobGeo = trackGeo(new THREE.SphereGeometry(0.3 * s, 9, 7));
  for (const [bx, by, bz, bs] of [
    [0, 0.22, 0, 1.05],
    [-0.22, 0.17, 0.12, 0.78],
    [0.24, 0.19, -0.08, 0.85],
    [0.05, 0.16, 0.2, 0.7],
  ] as const) {
    const b = new THREE.Mesh(blobGeo, opts.foliageMat);
    b.position.set(bx * s, by * s, bz * s);
    b.scale.setScalar(bs);
    pivot.add(b);
  }

  if (opts.flowerMat) {
    const fGeo = trackGeo(new THREE.SphereGeometry(0.052 * s, 6, 6));
    for (const [fx, fy, fz] of [
      [-0.14, 0.38, 0.18],
      [0.16, 0.34, 0.2],
      [0.02, 0.44, -0.04],
      [-0.08, 0.32, 0.28],
    ] as const) {
      const fl = new THREE.Mesh(fGeo, opts.flowerMat);
      fl.position.set(fx * s, fy * s, fz * s);
      pivot.add(fl);
    }
  }

  reg.swayingFoliage.push({ pivot, phase: opts.x * 2.1 + opts.z, amp: 0.05 });
  parent.add(pivot);
}

export function buildMountainRange(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: { z: number; nearColor: number; farColor: number; canopyColor: number; withAnimatedMist?: boolean; snowCapColor?: number }
): void {
  const { trackGeo, trackMat, reg } = h;
  const farMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.farColor, roughness: 0.96, metalness: 0 }));
  const nearMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.nearColor, roughness: 0.92, metalness: 0 }));
  const canopyMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.canopyColor, roughness: 0.76, metalness: 0 }));
  const capMat = opts.snowCapColor !== undefined
    ? trackMat(new THREE.MeshStandardMaterial({ color: opts.snowCapColor, roughness: 0.88, metalness: 0 }))
    : null;

  // Far misty rolling mountain ridges (organic domes with optional sunlit crest caps)
  const ridgeGeo = trackGeo(new THREE.SphereGeometry(1, 16, 12));
  const farSpecs = [
    [-7.2, -0.4, 5.2, 3.8, 3.2, opts.z - 2.6],
    [-2.1, -0.2, 5.8, 4.4, 3.4, opts.z - 3.4],
    [3.8, -0.3, 5.6, 4.1, 3.3, opts.z - 2.9],
    [8.6, -0.5, 4.8, 3.4, 2.8, opts.z - 2.4],
  ] as const;
  for (let i = 0; i < farSpecs.length; i += 1) {
    const [mx, my, sx, sy, sz, mz] = farSpecs[i];
    const peak = new THREE.Mesh(ridgeGeo, farMat);
    peak.position.set(mx, my, mz);
    peak.scale.set(sx, sy, sz);
    parent.add(peak);

    if (capMat && i <= 2) {
      const cap = new THREE.Mesh(ridgeGeo, capMat);
      cap.position.set(mx, my + sy * 0.54, mz + sz * 0.08);
      cap.scale.set(sx * 0.56, sy * 0.42, sz * 0.52);
      parent.add(cap);
    }
  }

  // Optional drifting cloud/mist ribbons weaving gently across the mountain slopes
  if (opts.withAnimatedMist !== false) {
    const mistCanvas = document.createElement("canvas");
    mistCanvas.width = 256;
    mistCanvas.height = 96;
    const mctx = mistCanvas.getContext("2d");
    if (mctx) {
      const mg = mctx.createRadialGradient(128, 48, 8, 128, 48, 118);
      mg.addColorStop(0, "rgba(255, 255, 255, 0.44)");
      mg.addColorStop(0.5, "rgba(235, 248, 255, 0.18)");
      mg.addColorStop(1, "rgba(235, 248, 255, 0)");
      mctx.fillStyle = mg;
      mctx.fillRect(0, 0, 256, 96);
    }
    const mistTex = new THREE.CanvasTexture(mistCanvas);
    mistTex.colorSpace = THREE.SRGBColorSpace;
    h.trackTex?.(mistTex);
    const mistGeo = trackGeo(new THREE.PlaneGeometry(7.2, 1.85));
    const bandSpecs = [
      [-4.2, 1.65, opts.z - 1.75, 1.35, 0.11, 0.2, 0.3],
      [2.6, 2.05, opts.z - 2.05, 1.55, 0.09, 2.1, 0.26],
    ] as const;
    for (const [bx, by, bz, driftAmp, speed, phase, opacity] of bandSpecs) {
      const mMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: mistTex,
          transparent: true,
          opacity,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      const band = new THREE.Mesh(mistGeo, mMat);
      band.position.set(bx, by, bz);
      parent.add(band);
      reg.mountainMistBands.push({ mesh: band, baseX: bx, baseY: by, driftAmp, speed, phase });
    }
  }

  // Closer forested hills with wind-swaying rounded Pixar tree canopy clusters
  const canopyGeo = trackGeo(new THREE.SphereGeometry(0.62, 10, 8));
  for (const [mx, sx, sy, sz, mz] of [
    [-6.0, 4.1, 2.45, 2.4, opts.z - 0.5],
    [0.0, 4.6, 2.15, 2.6, opts.z - 1.2],
    [5.8, 4.3, 2.6, 2.5, opts.z - 0.4],
  ] as const) {
    const hill = new THREE.Mesh(ridgeGeo, nearMat);
    hill.position.set(mx, -0.25, mz);
    hill.scale.set(sx, sy, sz);
    parent.add(hill);

    // Forest canopy clusters hugging the foothills (gently swaying in breeze)
    for (let k = -3; k <= 3; k += 1) {
      const pivot = new THREE.Group();
      const baseY = 0.22 + (Math.abs(k * 2) % 3) * 0.14;
      pivot.position.set(mx + k * 0.68, baseY, mz + sz * 0.72);
      const tree = new THREE.Mesh(canopyGeo, canopyMat);
      tree.position.y = 0.14;
      tree.scale.setScalar(0.68 + ((k + 4) % 3) * 0.18);
      pivot.add(tree);
      parent.add(pivot);
      reg.swayingCanopies.push({
        pivot,
        baseRotZ: 0,
        baseRotX: 0,
        phase: mx * 0.45 + k * 0.85,
        amp: 0.045,
      });
    }
  }
}

export function buildPixarWindTree(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: {
    x: number;
    z: number;
    scale?: number;
    leanZ?: number;
    trunkColor?: number;
    leafColors?: ReadonlyArray<number>;
    blossomColor?: number;
    phaseOffset?: number;
    windAmp?: number;
  }
): THREE.Group {
  const { trackGeo, trackMat, reg } = h;
  const s = opts.scale ?? 1;
  const phase = opts.phaseOffset ?? opts.x * 0.75 + opts.z * 0.45;
  const palette = opts.leafColors ?? [0x2ea043, 0x4cc352, 0x1e7e34, 0x6dd45f];

  const root = new THREE.Group();
  root.position.set(opts.x, 0, opts.z);
  root.rotation.z = opts.leanZ ?? 0;

  const barkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.trunkColor ?? 0x6d4730,
      roughness: 0.94,
      metalness: 0.02,
    })
  );

  // Flared root buttresses sitting flush on the ground (y = 0)
  const rootGeo = trackGeo(new THREE.ConeGeometry(0.18 * s, 0.42 * s, 7));
  for (let r = 0; r < 4; r += 1) {
    const a = (r / 4) * Math.PI * 2 + phase * 0.3;
    const buttress = new THREE.Mesh(rootGeo, barkMat);
    buttress.position.set(Math.cos(a) * 0.14 * s, 0.18 * s, Math.sin(a) * 0.14 * s);
    buttress.rotation.z = -Math.cos(a) * 0.46;
    buttress.rotation.x = Math.sin(a) * 0.46;
    root.add(buttress);
  }

  // Sculpted gently curved tapered trunk
  const lowerTrunk = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.15 * s, 0.22 * s, 1.35 * s, 10)),
    barkMat
  );
  lowerTrunk.position.y = 0.67 * s;
  lowerTrunk.castShadow = true;
  lowerTrunk.receiveShadow = true;
  root.add(lowerTrunk);

  const upperTrunk = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.1 * s, 0.155 * s, 1.0 * s, 10)),
    barkMat
  );
  upperTrunk.position.set(0.05 * s, 1.66 * s, 0);
  upperTrunk.rotation.z = -0.09;
  upperTrunk.castShadow = true;
  root.add(upperTrunk);

  // Angled fork limbs giving Pixar storybook silhouette
  const limbGeo = trackGeo(new THREE.CylinderGeometry(0.048 * s, 0.088 * s, 0.92 * s, 8));
  const limbLeft = new THREE.Mesh(limbGeo, barkMat);
  limbLeft.position.set(-0.28 * s, 1.88 * s, 0.06 * s);
  limbLeft.rotation.z = 0.68;
  limbLeft.rotation.y = 0.2;
  root.add(limbLeft);

  const limbRight = new THREE.Mesh(limbGeo, barkMat);
  limbRight.position.set(0.32 * s, 1.96 * s, -0.05 * s);
  limbRight.rotation.z = -0.62;
  limbRight.rotation.y = -0.18;
  root.add(limbRight);

  // Wind-swaying crown pivot
  const crownPivot = new THREE.Group();
  crownPivot.position.set(0.03 * s, 2.02 * s, 0);
  root.add(crownPivot);

  const puffGeo = trackGeo(new THREE.SphereGeometry(0.62 * s, 14, 12));
  const leafMats = palette.map((hex, idx) =>
    trackMat(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.66 + (idx % 3) * 0.08,
        metalness: 0.02,
      })
    )
  );

  const puffSpecs = [
    [0, 0.56, 0, 1.28, 0.96, 1.18, 0],
    [-0.68, 0.22, 0.16, 0.94, 0.78, 0.88, 1],
    [0.72, 0.26, -0.12, 0.98, 0.82, 0.92, 2],
    [-0.28, 0.98, -0.18, 0.88, 0.72, 0.82, 3],
    [0.34, 0.9, 0.24, 0.84, 0.68, 0.78, 1],
    [0.06, 0.12, 0.52, 0.76, 0.62, 0.72, 2],
    [-0.14, 0.18, -0.5, 0.82, 0.68, 0.76, 0],
  ] as const;

  for (let i = 0; i < puffSpecs.length; i += 1) {
    const [px, py, pz, sx, sy, sz, matIdx] = puffSpecs[i];
    const puffPivot = new THREE.Group();
    puffPivot.position.set(px * s, py * s, pz * s);
    const puff = new THREE.Mesh(puffGeo, leafMats[matIdx % leafMats.length]);
    puff.scale.set(sx, sy, sz);
    puff.castShadow = true;
    puff.receiveShadow = true;
    puffPivot.add(puff);
    crownPivot.add(puffPivot);

    // Subtle secondary breeze wobble on outer foliage puffs
    reg.swayingCanopies.push({
      pivot: puffPivot,
      baseRotZ: 0,
      baseRotX: 0,
      phase: phase + i * 0.9,
      amp: 0.042,
      bobY: 0.028 * s,
      baseY: py * s,
    });
  }

  // Optional tiny Pixar blossom accent puffs catching sunlight
  if (opts.blossomColor !== undefined) {
    const blGeo = trackGeo(new THREE.SphereGeometry(0.11 * s, 8, 7));
    const blMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: opts.blossomColor,
        roughness: 0.56,
        metalness: 0.02,
      })
    );
    for (const [bx, by, bz] of [
      [-0.58, 0.58, 0.64],
      [0.64, 0.62, 0.52],
      [0.08, 1.18, 0.58],
      [-0.36, 1.12, 0.34],
      [0.44, 0.28, 0.68],
    ] as const) {
      const bl = new THREE.Mesh(blGeo, blMat);
      bl.position.set(bx * s, by * s, bz * s);
      crownPivot.add(bl);
    }
  }

  reg.swayingCanopies.push({
    pivot: crownPivot,
    baseRotZ: 0,
    baseRotX: 0,
    phase,
    amp: opts.windAmp ?? 0.068,
  });

  parent.add(root);
  return root;
}

export function buildPixarPineTree(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: {
    x: number;
    z: number;
    scale?: number;
    trunkColor?: number;
    needlesColor?: number;
    tipColor?: number;
    phaseOffset?: number;
  }
): THREE.Group {
  const { trackGeo, trackMat, reg } = h;
  const s = opts.scale ?? 1;
  const phase = opts.phaseOffset ?? opts.x * 0.9 + opts.z * 0.6;

  const root = new THREE.Group();
  root.position.set(opts.x, 0, opts.z);

  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.trunkColor ?? 0x5c3a28,
      roughness: 0.94,
      metalness: 0.02,
    })
  );
  const darkPineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.needlesColor ?? 0x1e5c45,
      roughness: 0.78,
      metalness: 0.02,
    })
  );
  const lightPineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: opts.tipColor ?? 0x2d8a61,
      roughness: 0.68,
      metalness: 0.02,
    })
  );

  const trunk = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.09 * s, 0.16 * s, 1.35 * s, 8)),
    trunkMat
  );
  trunk.position.y = 0.67 * s;
  trunk.castShadow = true;
  root.add(trunk);

  const tierPivot = new THREE.Group();
  tierPivot.position.y = 0.95 * s;
  root.add(tierPivot);

  const tiers = [
    [0.98, 1.15, 0.42, darkPineMat],
    [0.78, 1.05, 1.02, lightPineMat],
    [0.58, 0.96, 1.56, darkPineMat],
    [0.36, 0.85, 2.04, lightPineMat],
  ] as const;

  for (let i = 0; i < tiers.length; i += 1) {
    const [rad, height, yPos, mat] = tiers[i];
    const tPivot = new THREE.Group();
    tPivot.position.y = yPos * s;
    const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(rad * s, height * s, 10)), mat);
    cone.castShadow = true;
    cone.receiveShadow = true;
    tPivot.add(cone);
    // Soft rounded lower collar ring for Pixar plush silhouette
    const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(rad * 0.62 * s, 0.16 * s, 7, 12)), mat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -height * 0.36 * s;
    tPivot.add(rim);
    tierPivot.add(tPivot);

    reg.swayingCanopies.push({
      pivot: tPivot,
      baseRotZ: 0,
      baseRotX: 0,
      phase: phase + i * 0.55,
      amp: 0.025 + i * 0.015,
    });
  }

  reg.swayingCanopies.push({
    pivot: tierPivot,
    baseRotZ: 0,
    baseRotX: 0,
    phase,
    amp: 0.052,
  });

  parent.add(root);
  return root;
}

export function buildFallingLeafField(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts?: { count?: number; colors?: ReadonlyArray<number>; spanX?: number; spanZ?: number; topY?: number; fallHeight?: number }
): void {
  const { trackGeo, trackMat, reg } = h;
  const count = opts?.count ?? 22;
  const colors = opts?.colors ?? [0x6dd45f, 0xa3e635, 0xfbbf24, 0xf472b6, 0x34d399];
  const spanX = opts?.spanX ?? 9.5;
  const spanZ = opts?.spanZ ?? 5.5;
  const topY = opts?.topY ?? 4.6;
  const fallHeight = opts?.fallHeight ?? 4.35;

  const leafGeo = trackGeo(new THREE.CircleGeometry(0.085, 5));
  leafGeo.scale(1.45, 0.72, 1);
  const mats = colors.map((c) =>
    trackMat(new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, side: THREE.DoubleSide }))
  );

  for (let i = 0; i < count; i += 1) {
    const lf = new THREE.Mesh(leafGeo, mats[i % mats.length]);
    const fracX = ((i * 37) % 100) / 100 - 0.5;
    const fracZ = ((i * 53) % 100) / 100 - 0.5;
    const baseX = fracX * spanX;
    const baseZ = -2.2 + fracZ * spanZ;
    const baseY = topY + (i % 4) * 0.35;
    lf.position.set(baseX, baseY, baseZ);
    parent.add(lf);
    reg.fallingLeaves.push({
      mesh: lf,
      baseX,
      baseY,
      baseZ,
      fallHeight,
      speed: 0.085 + (i % 5) * 0.018,
      swayAmp: 0.38 + (i % 3) * 0.18,
      phase: (i * 0.173) % 1,
    });
  }
}

export function buildMountainSunbeamShaft(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: { x: number; y: number; z: number; width: number; height: number; rotZ: number; color?: number; opacity?: number; phase?: number }
): void {
  const { trackGeo, trackMat, reg } = h;
  const beamCanvas = document.createElement("canvas");
  beamCanvas.width = 64;
  beamCanvas.height = 256;
  const bctx = beamCanvas.getContext("2d");
  if (bctx) {
    const grad = bctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "rgba(255, 244, 196, 0.52)");
    grad.addColorStop(0.55, "rgba(255, 232, 166, 0.22)");
    grad.addColorStop(1, "rgba(255, 232, 166, 0)");
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, 64, 256);
  }
  const beamTex = new THREE.CanvasTexture(beamCanvas);
  beamTex.colorSpace = THREE.SRGBColorSpace;
  h.trackTex?.(beamTex);
  const baseOpacity = opts.opacity ?? 0.24;
  const mat = trackMat(
    new THREE.MeshBasicMaterial({
      map: beamTex,
      color: opts.color ?? 0xfff1bf,
      transparent: true,
      opacity: baseOpacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  const mesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(opts.width, opts.height)), mat);
  mesh.position.set(opts.x, opts.y, opts.z);
  mesh.rotation.z = opts.rotZ;
  parent.add(mesh);
  reg.sunbeams.push({ mesh, baseOpacity, phase: opts.phase ?? 0 });
}

export function buildStageRainField(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts?: {
    count?: number;
    spanX?: number;
    spanZ?: number;
    centerZ?: number;
    topY?: number;
    dropLen?: number;
    windSlant?: number;
    speed?: number;
    color?: number;
    opacity?: number;
  }
): void {
  const { trackGeo, trackMat, reg } = h;
  const count = opts?.count ?? 220;
  const spanX = opts?.spanX ?? 15.0;
  const spanZ = opts?.spanZ ?? 10.5;
  const centerZ = opts?.centerZ ?? -2.4;
  const topY = opts?.topY ?? 7.8;
  const dropLen = opts?.dropLen ?? 0.56;
  const windSlant = opts?.windSlant ?? 0.28;
  const speed = opts?.speed ?? 1.45;

  const positions = new Float32Array(count * 6);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    // Deterministic pseudo-random distribution so server tests & frames are consistent
    const h1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const h2 = Math.sin(i * 78.233 + 4.56) * 24634.6345;
    const h3 = Math.sin(i * 45.164 + 7.89) * 19283.7465;
    const r1 = h1 - Math.floor(h1);
    const r2 = h2 - Math.floor(h2);
    const r3 = h3 - Math.floor(h3);
    seeds[i * 4] = (r1 - 0.5) * spanX;
    seeds[i * 4 + 1] = centerZ + (r2 - 0.5) * spanZ;
    seeds[i * 4 + 2] = r3;
    seeds[i * 4 + 3] = 0.82 + (i % 5) * 0.1;
  }

  const geo = trackGeo(new THREE.BufferGeometry());
  const posAttr = new THREE.BufferAttribute(positions, 3);
  geo.setAttribute("position", posAttr);

  const mat = trackMat(
    new THREE.LineBasicMaterial({
      color: opts?.color ?? 0xcbe8ff,
      transparent: true,
      opacity: opts?.opacity ?? 0.56,
      depthWrite: false,
    })
  );
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  parent.add(lines);

  reg.rainFields.push({ posAttr, seeds, count, spanX, spanZ, topY, dropLen, windSlant, speed });
}

export function buildWindStreakField(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts?: {
    count?: number;
    spanX?: number;
    streakLen?: number;
    speed?: number;
    color?: number;
    opacity?: number;
  }
): void {
  const { trackGeo, trackMat, reg } = h;
  const count = opts?.count ?? 22;
  const spanX = opts?.spanX ?? 14.5;
  const streakLen = opts?.streakLen ?? 1.85;
  const speed = opts?.speed ?? 0.62;

  const positions = new Float32Array(count * 6);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    seeds[i * 4] = 0.55 + ((i * 37) % 100) / 28;
    seeds[i * 4 + 1] = -6.2 + ((i * 53) % 100) / 14;
    seeds[i * 4 + 2] = (i * 0.193) % 1;
    seeds[i * 4 + 3] = 0.78 + (i % 4) * 0.14;
  }

  const geo = trackGeo(new THREE.BufferGeometry());
  const posAttr = new THREE.BufferAttribute(positions, 3);
  geo.setAttribute("position", posAttr);

  const mat = trackMat(
    new THREE.LineBasicMaterial({
      color: opts?.color ?? 0xe0f2fe,
      transparent: true,
      opacity: opts?.opacity ?? 0.34,
      depthWrite: false,
    })
  );
  const streaks = new THREE.LineSegments(geo, mat);
  streaks.frustumCulled = false;
  parent.add(streaks);

  reg.windStreaks.push({ posAttr, seeds, count, spanX, streakLen, speed });
}

export function buildWetRainPuddle(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: { x: number; z: number; sx: number; sz: number; ripplePhase?: number }
): void {
  const { trackGeo, trackMat, reg } = h;
  const puddleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b5870,
      roughness: 0.08,
      metalness: 0.58,
      transparent: true,
      opacity: 0.78,
    })
  );
  const puddle = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.65, 22)), puddleMat);
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(opts.x, 0.022, opts.z);
  puddle.scale.set(opts.sx, opts.sz, 1);
  parent.add(puddle);

  const ringGeo = trackGeo(new THREE.RingGeometry(0.84, 0.94, 28));
  for (let r = 0; r < 2; r += 1) {
    const rMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xd9f2ff,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const ring = new THREE.Mesh(ringGeo, rMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(opts.x + (r === 0 ? -0.08 : 0.12), 0.026, opts.z + (r === 0 ? 0.04 : -0.06));
    parent.add(ring);
    reg.rippleRings.push({
      mesh: ring,
      phase: (opts.ripplePhase ?? 0) + r * 0.48,
      minScale: 0.08,
      maxScale: 0.42 * Math.min(opts.sx, opts.sz),
      baseOpacity: 0.52,
    });
  }
}

export function buildRicePaddyRows(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: { patches: ReadonlyArray<{ x: number; z: number; cols: number; rows: number }>; goldMat: THREE.Material; greenMat: THREE.Material }
): void {
  const { trackGeo, trackMat, reg } = h;
  const bladeGeo = trackGeo(new THREE.PlaneGeometry(0.068, 0.42));
  bladeGeo.translate(0, 0.21, 0);
  const grainGeo = trackGeo(new THREE.SphereGeometry(0.036, 5, 5));
  const bundMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c6b2d, roughness: 0.96 }));

  const goldMat = opts.goldMat as THREE.MeshStandardMaterial;
  const greenMat = opts.greenMat as THREE.MeshStandardMaterial;
  goldMat.side = THREE.DoubleSide;
  greenMat.side = THREE.DoubleSide;

  for (let pIdx = 0; pIdx < opts.patches.length; pIdx += 1) {
    const patch = opts.patches[pIdx];
    const spacingX = 0.34;
    const spacingZ = 0.34;
    const w = patch.cols * spacingX + 0.22;
    const d = patch.rows * spacingZ + 0.22;
    const padBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.04, d)), bundMat);
    padBase.position.set(
      patch.x + ((patch.cols - 1) * spacingX) * 0.5,
      0.015,
      patch.z + ((patch.rows - 1) * spacingZ) * 0.5
    );
    parent.add(padBase);

    for (let r = 0; r < patch.rows; r += 1) {
      for (let c = 0; c < patch.cols; c += 1) {
        const isMature = (r + c + pIdx) % 3 !== 0;
        const mat = isMature ? goldMat : greenMat;
        const tuft = new THREE.Group();
        const jitterX = ((r * 13 + c * 7) % 5 - 2) * 0.024;
        const jitterZ = ((r * 5 + c * 11) % 5 - 2) * 0.024;
        tuft.position.set(patch.x + c * spacingX + jitterX, 0.03, patch.z + r * spacingZ + jitterZ);
        const hScale = 0.78 + ((r * 3 + c) % 4) * 0.1;

        for (let b = 0; b < 4; b += 1) {
          const ang = (b / 4) * Math.PI * 2 + (c * 0.4);
          const blade = new THREE.Mesh(bladeGeo, b % 2 === 0 ? greenMat : mat);
          blade.rotation.y = ang;
          blade.rotation.z = 0.22 + (b % 2) * 0.16;
          blade.scale.set(1, hScale * (b % 2 === 0 ? 0.92 : 1.05), 1);
          tuft.add(blade);
          if (isMature && b % 2 === 1) {
            const grain = new THREE.Mesh(grainGeo, goldMat);
            grain.position.set(-Math.sin(ang) * 0.09, 0.36 * hScale, Math.cos(ang) * 0.09);
            grain.scale.set(0.85, 1.55, 0.85);
            tuft.add(grain);
          }
        }
        parent.add(tuft);
        reg.riceWaves.push({
          mesh: tuft,
          baseRotZ: 0.06,
          phase: patch.x * 0.6 + c * 0.45 + r * 0.35,
          amp: 0.16,
        });
      }
    }
  }
}

export function buildFloatingCloud(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: { baseX: number; y: number; z: number; scale?: number; span?: number; speed?: number; phase?: number; color?: number }
): void {
  const { trackGeo, trackMat, reg } = h;
  const s = opts.scale ?? 1;
  const cloud = new THREE.Group();
  cloud.position.set(opts.baseX, opts.y, opts.z);
  const mat = trackMat(
    new THREE.MeshBasicMaterial({ color: opts.color ?? 0xffffff, transparent: true, opacity: 0.88, fog: false })
  );
  const puffGeo = trackGeo(new THREE.SphereGeometry(0.55 * s, 10, 8));
  for (const [px, py, sx, sy] of [
    [0, 0, 1.65, 0.62],
    [-0.55, -0.06, 1.05, 0.48],
    [0.58, -0.05, 1.15, 0.5],
  ] as const) {
    const p = new THREE.Mesh(puffGeo, mat);
    p.position.set(px * s, py * s, 0);
    p.scale.set(sx, sy, 0.72);
    cloud.add(p);
  }
  parent.add(cloud);
  reg.driftingClouds.push({
    mesh: cloud,
    baseX: opts.baseX,
    span: opts.span ?? 5.5,
    speed: opts.speed ?? 0.018,
    phase: opts.phase ?? 0,
  });
}

export function buildSoaringBird(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: { radius: number; y: number; z: number; speed: number; phase: number; color?: number }
): void {
  const { trackGeo, trackMat, reg } = h;
  const root = new THREE.Group();
  const mat = trackMat(new THREE.MeshBasicMaterial({ color: opts.color ?? 0x1e293b }));
  const wingGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.025, 0.09));
  const leftWing = new THREE.Mesh(wingGeo, mat);
  leftWing.position.set(-0.14, 0, 0);
  const rightWing = new THREE.Mesh(wingGeo, mat);
  rightWing.position.set(0.14, 0, 0);
  root.add(leftWing, rightWing);
  parent.add(root);
  reg.flyingBirds.push({
    root,
    leftWing,
    rightWing,
    radius: opts.radius,
    baseY: opts.y,
    baseZ: opts.z,
    speed: opts.speed,
    phase: opts.phase,
  });
}

export function buildButterfly(
  parent: THREE.Group,
  h: PropBuilderHelpers,
  opts: { x: number; y: number; z: number; color: number; phase: number }
): void {
  const { trackGeo, trackMat, reg } = h;
  const root = new THREE.Group();
  root.position.set(opts.x, opts.y, opts.z);
  const mat = trackMat(new THREE.MeshBasicMaterial({ color: opts.color, side: THREE.DoubleSide }));
  const wGeo = trackGeo(new THREE.CircleGeometry(0.065, 6));
  const leftWing = new THREE.Mesh(wGeo, mat);
  leftWing.position.x = -0.055;
  const rightWing = new THREE.Mesh(wGeo, mat);
  rightWing.position.x = 0.055;
  root.add(leftWing, rightWing);
  parent.add(root);
  reg.butterflies.push({
    root,
    leftWing,
    rightWing,
    baseX: opts.x,
    baseY: opts.y,
    baseZ: opts.z,
    phase: opts.phase,
  });
}
