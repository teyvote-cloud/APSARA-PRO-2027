import * as THREE from "three";
import type { KhmerInstrumentSoundFamily } from "../utils/story3dAudio";

export interface KhmerMusicBuilderDeps {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
}

export interface Story3DKhmerMusicBuilder {
  createKhmerMusicProp: (propType: string) => THREE.Group | null;
  updateKhmerMusicProp: (root: THREE.Group, timeSec: number, phaseOffset: number) => void;
}

interface MusicNoteOrb {
  group: THREE.Group;
  baseY: number;
  orbitR: number;
  orbitSpeed: number;
  phase: number;
}

interface PulseRing {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  baseY: number;
  phase: number;
  maxScale: number;
}

interface InstrumentRig {
  kind: string;
  soundFamily: KhmerInstrumentSoundFamily;
  notes: MusicNoteOrb[];
  rings: PulseRing[];
  mallets?: THREE.Object3D[];
  gongs?: THREE.Mesh[];
  bars?: THREE.Mesh[];
  bows?: THREE.Object3D[];
  pick?: THREE.Object3D;
  drumBodies?: THREE.Object3D[];
  drumHeads?: THREE.Mesh[];
  cymbals?: THREE.Object3D[];
  pipes?: THREE.Object3D[];
  hangPivot?: THREE.Object3D;
  bodyPivot?: THREE.Object3D;
  stringMeshes?: THREE.Mesh[];
  baseYMap: WeakMap<THREE.Object3D, number>;
  baseXMap: WeakMap<THREE.Object3D, number>;
  baseZMap: WeakMap<THREE.Object3D, number>;
  baseRotZMap: WeakMap<THREE.Object3D, number>;
  baseRotXMap: WeakMap<THREE.Object3D, number>;
}

/**
 * Shared procedural PBR builder & live animator for 20 traditional Khmer musical
 * instruments covering all 4 classical families: Mallet/Gong, String, Wind, and
 * Drum/Rhythm. Grounded flush at y = 0 with authentic roughness/metalness contrast,
 * BPM-synced animated gestures, and glowing musical pulse rings + note orbs.
 */
export function createStory3DKhmerMusicBuilder(
  deps: KhmerMusicBuilderDeps
): Story3DKhmerMusicBuilder {
  const { trackGeo, trackMat } = deps;

  // --- Shared PBR Material Palette (distinct roughness & metalness contrast) ---
  const matRosewood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b1f14, roughness: 0.56, metalness: 0.06 })
  );
  const matTeak = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c3a1a, roughness: 0.58, metalness: 0.05 })
  );
  const matWarmWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa6531c, roughness: 0.52, metalness: 0.04 })
  );
  const matAmberWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc97b2c, roughness: 0.44, metalness: 0.06 })
  );
  const matBamboo = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9be74, roughness: 0.62, metalness: 0.02 })
  );
  const matBambooDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb08b46, roughness: 0.66, metalness: 0.02 })
  );
  const matCoconut = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b2216, roughness: 0.72, metalness: 0.03 })
  );
  const matLacquerRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.28, metalness: 0.14 })
  );
  const matSilkRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.82, metalness: 0.04 })
  );
  const matSilkGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.72, metalness: 0.18 })
  );
  const matSkin = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4e3be, roughness: 0.78, metalness: 0.01 })
  );
  const matSkinEdge = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9a6b3e, roughness: 0.7, metalness: 0.03 })
  );
  const matGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.19, metalness: 0.92 })
  );
  const matBronze = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd49b2a, roughness: 0.24, metalness: 0.88 })
  );
  const matDarkBronze = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c5a18, roughness: 0.34, metalness: 0.82 })
  );
  const matIron = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.32, metalness: 0.88 })
  );
  const matSteelString = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 })
  );
  const matIvory = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7f2e7, roughness: 0.36, metalness: 0.04 })
  );
  const matHornDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.38, metalness: 0.1 })
  );
  const matClay = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.74, metalness: 0.03 })
  );
  const matJade = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.34, metalness: 0.16 })
  );
  const matNoteGold = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
      roughness: 0.22,
      metalness: 0.7,
    })
  );
  const matNoteAqua = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.5,
    })
  );
  const matNotePink = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf9a8d4,
      emissive: 0xec4899,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.5,
    })
  );

  // --- Reusable Geometry Primitives ---
  const geoNoteHead = trackGeo(new THREE.SphereGeometry(0.036, 8, 6));
  const geoNoteStem = trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 5));
  const geoNoteFlag = trackGeo(new THREE.BoxGeometry(0.055, 0.022, 0.01));
  const geoPulseRing = trackGeo(new THREE.TorusGeometry(0.42, 0.018, 6, 28));
  const geoSmallLeg = trackGeo(new THREE.CylinderGeometry(0.024, 0.02, 0.26, 6));
  const geoStandShaft = trackGeo(new THREE.CylinderGeometry(0.02, 0.028, 0.68, 8));
  const geoStandBase = trackGeo(new THREE.CylinderGeometry(0.2, 0.24, 0.05, 12));
  const geoMalletTip = trackGeo(new THREE.SphereGeometry(0.034, 8, 6));
  const geoMalletStick = trackGeo(new THREE.CylinderGeometry(0.01, 0.012, 0.34, 6));

  function makeNoteOrb(mat: THREE.Material): THREE.Group {
    const g = new THREE.Group();
    const head = new THREE.Mesh(geoNoteHead, mat);
    head.scale.set(1.25, 0.9, 0.72);
    head.rotation.z = 0.28;
    const stem = new THREE.Mesh(geoNoteStem, mat);
    stem.position.set(0.034, 0.055, 0);
    const flag = new THREE.Mesh(geoNoteFlag, mat);
    flag.position.set(0.06, 0.095, 0);
    flag.rotation.z = -0.25;
    g.add(head, stem, flag);
    return g;
  }

  function makeRig(
    kind: string,
    soundFamily: KhmerInstrumentSoundFamily,
    root: THREE.Group,
    noteHeight = 0.95,
    ringRadius = 1.0
  ): InstrumentRig {
    const noteMats = [matNoteGold, matNoteAqua, matNotePink];
    const notes: MusicNoteOrb[] = [];
    for (let i = 0; i < 3; i += 1) {
      const g = makeNoteOrb(noteMats[i % noteMats.length]);
      g.visible = false;
      root.add(g);
      notes.push({
        group: g,
        baseY: noteHeight + i * 0.14,
        orbitR: 0.28 + i * 0.11,
        orbitSpeed: 1.45 + i * 0.35,
        phase: i * ((Math.PI * 2) / 3),
      });
    }

    const rings: PulseRing[] = [];
    for (let i = 0; i < 2; i += 1) {
      const rMat = trackMat(
        new THREE.MeshBasicMaterial({
          color: i === 0 ? 0xfbbf24 : 0x38bdf8,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      const mesh = new THREE.Mesh(geoPulseRing, rMat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.y = 0.04;
      mesh.scale.setScalar(ringRadius);
      mesh.visible = false;
      root.add(mesh);
      rings.push({ mesh, mat: rMat, baseY: 0.05, phase: i * 0.5, maxScale: ringRadius * 1.9 });
    }

    return {
      kind,
      soundFamily,
      notes,
      rings,
      baseYMap: new WeakMap(),
      baseXMap: new WeakMap(),
      baseZMap: new WeakMap(),
      baseRotZMap: new WeakMap(),
      baseRotXMap: new WeakMap(),
    };
  }

  function recordBase(rig: InstrumentRig, obj: THREE.Object3D): void {
    rig.baseXMap.set(obj, obj.position.x);
    rig.baseYMap.set(obj, obj.position.y);
    rig.baseZMap.set(obj, obj.position.z);
    rig.baseRotXMap.set(obj, obj.rotation.x);
    rig.baseRotZMap.set(obj, obj.rotation.z);
  }

  function makeMallet(stickMat: THREE.Material, tipMat: THREE.Material): THREE.Group {
    const g = new THREE.Group();
    const stick = new THREE.Mesh(geoMalletStick, stickMat);
    stick.position.set(0, 0, -0.14);
    stick.rotation.x = Math.PI * 0.5;
    const tip = new THREE.Mesh(geoMalletTip, tipMat);
    tip.position.set(0, 0, 0.03);
    g.add(stick, tip);
    return g;
  }

  function makeBasePlinth(width: number, depth: number): THREE.Mesh {
    const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(width, 0.05, depth)), matRosewood);
    m.position.y = 0.025;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function addStandDecor(root: THREE.Group, baseY: number, height: number): THREE.Group {
    const g = new THREE.Group();
    const base = new THREE.Mesh(geoStandBase, matRosewood);
    base.position.y = baseY + 0.025;
    base.castShadow = true;
    base.receiveShadow = true;
    const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.085, 0.05, 10)), matGold);
    collar.position.y = baseY + 0.06;
    const shaft = new THREE.Mesh(geoStandShaft, matTeak);
    shaft.scale.y = height / 0.68;
    shaft.position.y = baseY + height * 0.5;
    shaft.castShadow = true;
    g.add(base, collar, shaft);
    root.add(g);
    return g;
  }

  // Helper to build Khmer curved Roneat xylophone (Ek / Thung / Dek)
  function buildRoneat(
    root: THREE.Group,
    kind: string,
    variant: "ek" | "thung" | "dek"
  ): InstrumentRig {
    const rig = makeRig(kind, "xylophone", root, variant === "ek" ? 0.92 : 0.78, 1.15);
    const isEk = variant === "ek";
    const isDek = variant === "dek";
    const width = isEk ? 1.12 : variant === "thung" ? 1.24 : 1.02;
    const bodyH = isEk ? 0.3 : 0.24;

    // Pedestal base
    const foot = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isEk ? 0.54 : 0.78, 0.08, 0.34)),
      matRosewood
    );
    foot.position.y = 0.04;
    foot.castShadow = true;
    foot.receiveShadow = true;
    root.add(foot);

    // Carved gold lotus trim on pedestal
    const trim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isEk ? 0.58 : 0.82, 0.025, 0.36)),
      matGold
    );
    trim.position.y = 0.085;
    root.add(trim);

    // Pedestal pillar
    if (isEk) {
      const ped = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.19, 0.24, 12)), matLacquerRed);
      ped.position.y = 0.2;
      ped.castShadow = true;
      root.add(ped);
    } else {
      for (const sx of [-0.28, 0.28]) {
        const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.18, 0.26)), matRosewood);
        leg.position.set(sx, 0.17, 0);
        leg.castShadow = true;
        root.add(leg);
      }
    }

    // Resonator boat trough
    const troughY = isEk ? 0.36 : 0.3;
    const trough = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width, bodyH, 0.3)),
      isDek ? matRosewood : matLacquerRed
    );
    trough.position.y = troughY;
    trough.castShadow = true;
    root.add(trough);

    // Decorative gold edge strips
    for (const sz of [-0.155, 0.155]) {
      const rail = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(width * 0.98, 0.032, 0.018)),
        matGold
      );
      rail.position.set(0, troughY + bodyH * 0.42, sz);
      root.add(rail);
    }

    // Curved upturned prows (Khmer khon-pheak boat ends)
    for (const side of [-1, 1]) {
      const prow = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.14, isEk ? 0.38 : 0.22, 0.31)),
        isDek ? matGold : matAmberWood
      );
      prow.position.set(side * (width * 0.52), troughY + (isEk ? 0.15 : 0.08), 0);
      prow.rotation.z = side * (isEk ? -0.38 : -0.2);
      prow.castShadow = true;
      root.add(prow);

      const cap = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.18, 6)), matGold);
      cap.position.set(side * (width * 0.57), troughY + (isEk ? 0.34 : 0.2), 0);
      cap.rotation.z = side * -0.45;
      root.add(cap);
    }

    // Suspended bars
    const barCount = isEk ? 13 : variant === "thung" ? 11 : 12;
    const barMat = isDek ? matIron : variant === "thung" ? matBambooDark : matBamboo;
    const bars: THREE.Mesh[] = [];
    for (let i = 0; i < barCount; i += 1) {
      const t = i / (barCount - 1);
      const x = (t - 0.5) * (width * 0.88);
      const curveLift = isEk ? Math.pow((t - 0.5) * 2, 2) * 0.11 : Math.pow((t - 0.5) * 2, 2) * 0.03;
      const barLen = isEk ? 0.29 - t * 0.07 : variant === "thung" ? 0.32 - t * 0.05 : 0.27 - t * 0.06;
      const bar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry((width * 0.78) / barCount, isDek ? 0.024 : 0.036, barLen)),
        barMat
      );
      bar.position.set(x, troughY + bodyH * 0.56 + curveLift, 0);
      bar.rotation.z = isEk ? (t - 0.5) * 0.36 : (t - 0.5) * 0.1;
      bar.castShadow = true;
      recordBase(rig, bar);
      root.add(bar);
      bars.push(bar);
    }
    rig.bars = bars;

    // Pair of playing mallets
    const mallets: THREE.Object3D[] = [];
    for (const side of [-1, 1]) {
      const m = makeMallet(
        isDek ? matTeak : matAmberWood,
        isDek ? matBronze : variant === "thung" ? matSilkGold : matSilkRed
      );
      m.position.set(side * 0.24, troughY + bodyH * 0.95 + 0.06, 0.22);
      m.rotation.set(0.35, 0, side * 0.2);
      recordBase(rig, m);
      root.add(m);
      mallets.push(m);
    }
    rig.mallets = mallets;

    return rig;
  }

  // Helper to build circular Khmer gong chime (Kong Vong Thom / Touch)
  function buildKongVong(
    root: THREE.Group,
    kind: string,
    isLarge: boolean
  ): InstrumentRig {
    const r = isLarge ? 0.58 : 0.44;
    const h = isLarge ? 0.36 : 0.31;
    const gongCount = isLarge ? 14 : 12;
    const rig = makeRig(kind, "gong", root, 0.85, isLarge ? 1.2 : 0.95);

    // Circular wooden rattan frame (inner + outer arcs)
    const arcLen = Math.PI * 1.54;
    for (const rr of [r - 0.075, r + 0.075]) {
      const ring = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(rr, isLarge ? 0.026 : 0.02, 8, 28, arcLen)),
        matTeak
      );
      ring.rotation.x = Math.PI / 2;
      ring.rotation.z = -Math.PI * 0.27;
      ring.position.y = h;
      ring.castShadow = true;
      root.add(ring);
    }

    // Silk cords & decorative base skirt
    const skirt = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(r + 0.06, r + 0.09, h * 0.58, 20, 1, true, -0.8, arcLen)),
      matLacquerRed
    );
    skirt.position.y = h * 0.34;
    root.add(skirt);

    // Gold base feet along arc
    for (let i = 0; i < 6; i += 1) {
      const a = -0.35 + (i / 5) * arcLen;
      const leg = new THREE.Mesh(geoSmallLeg, matRosewood);
      leg.scale.set(0.9, h / 0.26, 0.9);
      leg.position.set(Math.cos(a) * r, h * 0.5, Math.sin(a) * r);
      leg.castShadow = true;
      root.add(leg);
    }

    // Individual suspended brass bossed gongs
    const gongs: THREE.Mesh[] = [];
    for (let i = 0; i < gongCount; i += 1) {
      const t = i / (gongCount - 1);
      const a = -0.34 + t * (arcLen - 0.12);
      const gr = (isLarge ? 0.088 : 0.066) * (1 - t * 0.22);
      const gongGrp = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(gr * 0.9, gr, 0.036, 12)),
        i % 2 === 0 ? matGold : matBronze
      );
      gongGrp.position.set(Math.cos(a) * r, h + 0.025, Math.sin(a) * r);
      gongGrp.castShadow = true;
      recordBase(rig, gongGrp);
      root.add(gongGrp);
      gongs.push(gongGrp);

      // Center raised boss knob
      const boss = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(gr * 0.34, 8, 6)), matGold);
      boss.scale.y = 0.65;
      boss.position.y = 0.02;
      gongGrp.add(boss);
    }
    rig.gongs = gongs;

    // Pair of gong mallets resting inside circle
    const mallets: THREE.Object3D[] = [];
    for (const side of [-1, 1]) {
      const m = makeMallet(matAmberWood, matSilkGold);
      m.position.set(side * (r * 0.42), h + 0.13, 0.04);
      m.rotation.set(0.28, side * 0.55, 0);
      recordBase(rig, m);
      root.add(m);
      mallets.push(m);
    }
    rig.mallets = mallets;

    // Floor cushion inside open player gap
    const cushion = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 0.06, 12)),
      matSilkRed
    );
    cushion.position.set(0, 0.03, r * 0.05);
    cushion.receiveShadow = true;
    root.add(cushion);

    return rig;
  }

  // Helper to build Khmer upright two/three-string fiddle (Tro)
  function buildTro(
    root: THREE.Group,
    kind: string,
    variant: "ou" | "sau" | "khmer"
  ): InstrumentRig {
    const rig = makeRig(kind, "string_bow", root, 1.05, 0.85);
    addStandDecor(root, 0, 0.36);

    const pivot = new THREE.Group();
    pivot.position.y = 0.36;
    recordBase(rig, pivot);
    root.add(pivot);
    rig.bodyPivot = pivot;

    // Resonator body
    if (variant === "ou") {
      const shell = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.135, 14, 10)), matCoconut);
      shell.scale.set(0.95, 1.02, 0.82);
      shell.position.y = 0.09;
      shell.castShadow = true;
      pivot.add(shell);
      const face = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.105, 14)), matSkin);
      face.position.set(0, 0.09, 0.108);
      pivot.add(face);
    } else if (variant === "sau") {
      const cyl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.088, 0.096, 0.17, 14)), matAmberWood);
      cyl.rotation.x = Math.PI / 2;
      cyl.position.y = 0.09;
      cyl.castShadow = true;
      pivot.add(cyl);
      const face = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.082, 12)), matSkin);
      face.position.set(0, 0.09, 0.087);
      pivot.add(face);
    } else {
      // Royal 3-string Tro Khmer spike fiddle
      const spike = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.018, 0.14, 8)), matGold);
      spike.position.y = -0.02;
      pivot.add(spike);
      const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.125, 14, 10)), matLacquerRed);
      body.scale.set(1.05, 0.92, 0.65);
      body.position.y = 0.11;
      body.castShadow = true;
      pivot.add(body);
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.105, 0.012, 6, 16)), matGold);
      ring.position.set(0, 0.11, 0.075);
      pivot.add(ring);
      const face = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.1, 14)), matSkin);
      face.position.set(0, 0.11, 0.082);
      pivot.add(face);
    }

    // Long slender neck
    const neckH = variant === "khmer" ? 0.86 : 0.78;
    const neck = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.016, 0.021, neckH, 8)),
      variant === "sau" ? matBambooDark : matRosewood
    );
    neck.position.y = 0.15 + neckH * 0.5;
    neck.castShadow = true;
    pivot.add(neck);

    // Ornamental finial & tuning pegs
    const finial = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.032, variant === "khmer" ? 0.18 : 0.1, 8)),
      matGold
    );
    finial.position.y = 0.15 + neckH + (variant === "khmer" ? 0.08 : 0.04);
    pivot.add(finial);

    const pegCount = variant === "khmer" ? 3 : 2;
    for (let i = 0; i < pegCount; i += 1) {
      const peg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 6)), matIvory);
      peg.rotation.z = Math.PI / 2;
      peg.position.set(0.055 * (i % 2 === 0 ? 1 : -1), 0.15 + neckH - 0.1 - i * 0.055, 0);
      pivot.add(peg);
    }

    // Strings
    const strCount = variant === "khmer" ? 3 : 2;
    const stringMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < strCount; i += 1) {
      const sx = (i - (strCount - 1) * 0.5) * 0.014;
      const st = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.003, 0.003, neckH - 0.06, 4)),
        matSteelString
      );
      st.position.set(sx, 0.15 + neckH * 0.45, 0.085);
      pivot.add(st);
      stringMeshes.push(st);
    }
    rig.stringMeshes = stringMeshes;

    // Animated horsehair bow
    const bowGrp = new THREE.Group();
    const bowStick = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 6)),
      matBamboo
    );
    bowStick.rotation.z = Math.PI / 2 - 0.1;
    const bowHair = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.58, 4)),
      matIvory
    );
    bowHair.rotation.z = Math.PI / 2 - 0.1;
    bowHair.position.y = -0.024;
    bowGrp.add(bowStick, bowHair);
    bowGrp.position.set(0, 0.24, 0.115);
    recordBase(rig, bowGrp);
    pivot.add(bowGrp);
    rig.bows = [bowGrp];

    return rig;
  }

  function createKhmerMusicProp(propType: string): THREE.Group | null {
    if (!propType.startsWith("khmer_music_")) return null;

    const root = new THREE.Group();
    root.name = propType;
    let rig: InstrumentRig;

    switch (propType) {
      // ===================== MALLET & GONG (6) =====================
      case "khmer_music_roneat_ek":
        rig = buildRoneat(root, propType, "ek");
        break;
      case "khmer_music_roneat_thung":
        rig = buildRoneat(root, propType, "thung");
        break;
      case "khmer_music_roneat_dek":
        rig = buildRoneat(root, propType, "dek");
        break;
      case "khmer_music_kong_vong_thom":
        rig = buildKongVong(root, propType, true);
        break;
      case "khmer_music_kong_vong_touch":
        rig = buildKongVong(root, propType, false);
        break;
      case "khmer_music_kong_chhmol": {
        // Large hanging bronze gong on carved gilded teak arch frame
        rig = makeRig(propType, "gong", root, 1.38, 1.25);
        root.add(makeBasePlinth(1.18, 0.42));
        for (const sx of [-0.5, 0.5]) {
          const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 1.48, 0.085)), matRosewood);
          post.position.set(sx, 0.78, 0);
          post.castShadow = true;
          root.add(post);
          const goldBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.05, 0.11)), matGold);
          goldBand.position.set(sx, 1.32, 0);
          root.add(goldBand);
        }
        const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.26, 0.1, 0.11)), matLacquerRed);
        beam.position.y = 1.5;
        beam.castShadow = true;
        root.add(beam);
        const crest = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.12, 0.24, 6)), matGold);
        crest.position.y = 1.66;
        root.add(crest);

        const hangPivot = new THREE.Group();
        hangPivot.position.set(0, 1.46, 0);
        for (const sx of [-0.18, 0.18]) {
          const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 5)), matSilkRed);
          cord.position.set(sx, -0.17, 0);
          hangPivot.add(cord);
        }
        const gongDisc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.44, 0.085, 28)), matBronze);
        gongDisc.rotation.x = Math.PI / 2;
        gongDisc.position.y = -0.68;
        gongDisc.castShadow = true;
        const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.42, 0.025, 8, 28)), matDarkBronze);
        rim.position.set(0, -0.68, 0.04);
        const boss = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 14, 10)), matGold);
        boss.scale.z = 0.6;
        boss.position.set(0, -0.68, 0.06);
        hangPivot.add(gongDisc, rim, boss);
        recordBase(rig, hangPivot);
        root.add(hangPivot);
        rig.hangPivot = hangPivot;

        const mallet = makeMallet(matAmberWood, matSilkRed);
        mallet.scale.setScalar(1.3);
        mallet.position.set(0.32, 0.78, 0.3);
        mallet.rotation.set(0.35, -0.5, 0);
        recordBase(rig, mallet);
        root.add(mallet);
        rig.mallets = [mallet];
        break;
      }

      // ===================== STRING (6) =====================
      case "khmer_music_takhe": {
        // 3-string Khmer crocodile floor zither
        rig = makeRig(propType, "string_pluck", root, 0.76, 1.15);
        const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.16, 0.12, 0.28)), matTeak);
        body.position.y = 0.19;
        body.castShadow = true;
        const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 0.025, 0.23)), matGold);
        deck.position.y = 0.26;
        const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 12, 8)), matAmberWood);
        head.scale.set(1.2, 0.7, 1.05);
        head.position.set(-0.56, 0.19, 0);
        head.castShadow = true;
        const tail = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.09, 0.36, 8)), matRosewood);
        tail.rotation.z = -Math.PI / 2;
        tail.position.set(0.72, 0.2, 0);
        root.add(body, deck, head, tail);
        for (const [lx, lz] of [
          [-0.4, -0.09],
          [-0.4, 0.09],
          [0.34, -0.09],
          [0.34, 0.09],
          [0.52, 0],
        ] as const) {
          const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.022, 0.14, 8)), matRosewood);
          leg.position.set(lx, 0.07, lz);
          leg.castShadow = true;
          root.add(leg);
        }
        // High wooden frets & 3 taut strings
        for (let f = 0; f < 9; f += 1) {
          const fret = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.018, 0.03, 0.19)), matIvory);
          fret.position.set(-0.38 + f * 0.09, 0.28, 0);
          root.add(fret);
        }
        const strings: THREE.Mesh[] = [];
        for (let s = 0; s < 3; s += 1) {
          const st = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 1.04, 4)),
            matSteelString
          );
          st.rotation.z = Math.PI / 2;
          st.position.set(0, 0.3, (s - 1) * 0.055);
          root.add(st);
          strings.push(st);
        }
        rig.stringMeshes = strings;
        const pick = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.026, 0.095, 6)), matIvory);
        pick.rotation.x = Math.PI * 0.72;
        pick.position.set(0.05, 0.34, 0.03);
        recordBase(rig, pick);
        root.add(pick);
        rig.pick = pick;
        break;
      }

      case "khmer_music_chapei": {
        // Long-necked Cambodian lute (Chapei Dang Veng) on ornamental wooden stand
        rig = makeRig(propType, "string_pluck", root, 1.32, 0.92);
        addStandDecor(root, 0, 0.26);
        const pivot = new THREE.Group();
        pivot.position.set(0, 0.26, 0);
        pivot.rotation.z = -0.14;
        recordBase(rig, pivot);
        root.add(pivot);
        rig.bodyPivot = pivot;

        // Large teardrop/pear wooden soundbox
        const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.26, 0.1, 18)), matAmberWood);
        body.rotation.x = Math.PI / 2;
        body.scale.set(0.95, 1.15, 1);
        body.position.y = 0.2;
        body.castShadow = true;
        const face = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.21, 18)), matBamboo);
        face.scale.set(0.95, 1.12, 1);
        face.position.set(0, 0.2, 0.053);
        const rosette = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.055, 0.01, 6, 14)), matGold);
        rosette.position.set(0, 0.22, 0.057);
        const neck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 1.08, 0.036)), matRosewood);
        neck.position.y = 0.86;
        neck.castShadow = true;
        const scroll = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.06, 0.02, 8, 12, Math.PI * 1.4)), matGold);
        scroll.position.set(0.03, 1.43, 0);
        scroll.rotation.z = 0.8;
        pivot.add(body, face, rosette, neck, scroll);

        for (let f = 0; f < 10; f += 1) {
          const fret = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.012, 0.015)), matIvory);
          fret.position.set(0, 0.5 + f * 0.08, 0.026);
          pivot.add(fret);
        }
        const strings: THREE.Mesh[] = [];
        for (const sx of [-0.014, 0.014]) {
          const st = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.004, 0.004, 1.24, 4)), matSteelString);
          st.position.set(sx, 0.72, 0.062);
          pivot.add(st);
          strings.push(st);
        }
        rig.stringMeshes = strings;
        const pick = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.026, 0.085, 6)), matSilkRed);
        pick.position.set(0.04, 0.24, 0.095);
        recordBase(rig, pick);
        pivot.add(pick);
        rig.pick = pick;
        break;
      }

      case "khmer_music_tro_ou":
        rig = buildTro(root, propType, "ou");
        break;
      case "khmer_music_tro_sau":
        rig = buildTro(root, propType, "sau");
        break;
      case "khmer_music_tro_khmer":
        rig = buildTro(root, propType, "khmer");
        break;

      case "khmer_music_khim": {
        // Trapezoid Khmer hammered dulcimer on turned legs
        rig = makeRig(propType, "string_pluck", root, 0.96, 1.05);
        for (const [lx, lz] of [
          [-0.4, -0.17],
          [0.4, -0.17],
          [-0.4, 0.17],
          [0.4, 0.17],
        ] as const) {
          const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.02, 0.48, 8)), matRosewood);
          leg.position.set(lx, 0.24, lz);
          leg.castShadow = true;
          root.add(leg);
        }
        const caseBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.96, 0.11, 0.48)), matLacquerRed);
        caseBox.position.y = 0.52;
        caseBox.castShadow = true;
        const topBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.88, 0.025, 0.4)), matWarmWood);
        topBoard.position.y = 0.585;
        const bridgeL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.028, 0.042, 0.34)), matGold);
        bridgeL.position.set(-0.22, 0.61, 0);
        const bridgeR = bridgeL.clone();
        bridgeR.position.x = 0.22;
        root.add(caseBox, topBoard, bridgeL, bridgeR);

        const strings: THREE.Mesh[] = [];
        for (let i = 0; i < 8; i += 1) {
          const st = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.003, 0.003, 0.82, 4)), matSteelString);
          st.rotation.z = Math.PI / 2;
          st.position.set(0, 0.618, -0.14 + i * 0.04);
          root.add(st);
          strings.push(st);
        }
        rig.stringMeshes = strings;

        const mallets: THREE.Object3D[] = [];
        for (const side of [-1, 1]) {
          const stick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 5)), matBamboo);
          stick.rotation.x = Math.PI * 0.46;
          stick.position.set(side * 0.2, 0.69, 0.12);
          recordBase(rig, stick);
          root.add(stick);
          mallets.push(stick);
        }
        rig.mallets = mallets;
        break;
      }

      // ===================== WIND (4) =====================
      case "khmer_music_khloy": {
        // Bamboo duct flute on carved wooden stand
        rig = makeRig(propType, "wind", root, 1.05, 0.78);
        addStandDecor(root, 0, 0.38);
        const pipeGrp = new THREE.Group();
        pipeGrp.position.set(0, 0.74, 0);
        pipeGrp.rotation.z = 0.24;
        const tube = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 0.76, 12)), matBamboo);
        tube.castShadow = true;
        pipeGrp.add(tube);
        for (const y of [-0.28, 0.0, 0.28]) {
          const node = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.028, 0.006, 6, 12)), matBambooDark);
          node.rotation.x = Math.PI / 2;
          node.position.y = y;
          pipeGrp.add(node);
        }
        for (let h = 0; h < 6; h += 1) {
          const hole = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.009, 8)), matHornDark);
          hole.position.set(0, -0.22 + h * 0.068, 0.027);
          pipeGrp.add(hole);
        }
        const tassel = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.024, 0.09, 6)), matSilkRed);
        tassel.position.set(0, -0.43, 0);
        pipeGrp.add(tassel);
        recordBase(rig, pipeGrp);
        root.add(pipeGrp);
        rig.pipes = [pipeGrp];
        break;
      }

      case "khmer_music_sralai": {
        // Quadruple-reed Khmer hardwood oboe with flared bronze/gold bell
        rig = makeRig(propType, "wind", root, 1.05, 0.78);
        addStandDecor(root, 0, 0.38);
        const pipeGrp = new THREE.Group();
        pipeGrp.position.set(0, 0.74, 0);
        pipeGrp.rotation.z = -0.22;
        const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.044, 0.62, 12)), matRosewood);
        body.castShadow = true;
        const bell = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.044, 0.088, 0.14, 14)), matGold);
        bell.position.y = -0.35;
        const reed = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.014, 0.1, 8)), matIvory);
        reed.position.y = 0.35;
        pipeGrp.add(body, bell, reed);
        for (const y of [-0.18, 0, 0.18]) {
          const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.036 - y * 0.03, 0.006, 6, 12)), matGold);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = y;
          pipeGrp.add(ring);
        }
        recordBase(rig, pipeGrp);
        root.add(pipeGrp);
        rig.pipes = [pipeGrp];
        break;
      }

      case "khmer_music_pey_pok": {
        // Free-reed bamboo mouth pipe (Pey Pok / Ploy)
        rig = makeRig(propType, "wind", root, 1.0, 0.8);
        addStandDecor(root, 0, 0.36);
        const pipeGrp = new THREE.Group();
        pipeGrp.position.set(0, 0.68, 0);
        // Gourd wind chamber
        const gourd = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 12, 10)), matAmberWood);
        gourd.scale.set(1.15, 0.85, 0.9);
        gourd.castShadow = true;
        pipeGrp.add(gourd);
        const spout = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.024, 0.18, 8)), matBambooDark);
        spout.rotation.z = Math.PI / 2 - 0.3;
        spout.position.set(-0.14, -0.02, 0);
        pipeGrp.add(spout);
        // Fan of 5 bamboo pipes of graded heights
        const heights = [0.62, 0.54, 0.46, 0.39, 0.34];
        for (let i = 0; i < heights.length; i += 1) {
          const p = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.018, 0.018, heights[i], 8)),
            i % 2 === 0 ? matBamboo : matBambooDark
          );
          p.position.set((i - 2) * 0.042, heights[i] * 0.48, (i % 2) * 0.016);
          p.castShadow = true;
          pipeGrp.add(p);
        }
        recordBase(rig, pipeGrp);
        root.add(pipeGrp);
        rig.pipes = [pipeGrp];
        break;
      }

      case "khmer_music_snao": {
        // Traditional curved buffalo horn (Sneng) & short reed pipe (Khsier) pair
        rig = makeRig(propType, "wind", root, 1.0, 0.88);
        addStandDecor(root, 0, 0.34);
        const cross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.04, 0.04)), matTeak);
        cross.position.y = 0.68;
        root.add(cross);

        // Curved Sneng buffalo horn
        const hornPivot = new THREE.Group();
        hornPivot.position.set(-0.12, 0.72, 0);
        const hornGeo = trackGeo(new THREE.TorusGeometry(0.2, 0.045, 10, 18, Math.PI * 0.85));
        const horn = new THREE.Mesh(hornGeo, matHornDark);
        horn.rotation.z = 0.85;
        horn.castShadow = true;
        const hornTip = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.052, 0.06, 10)), matGold);
        hornTip.position.set(-0.12, 0.16, 0);
        hornTip.rotation.z = 0.6;
        hornPivot.add(horn, hornTip);
        recordBase(rig, hornPivot);
        root.add(hornPivot);

        // Short bamboo Khsier reed pipe
        const khsierPivot = new THREE.Group();
        khsierPivot.position.set(0.14, 0.74, 0);
        khsierPivot.rotation.z = -0.18;
        const kTube = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.028, 0.42, 10)), matBamboo);
        const kRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.03, 0.008, 6, 12)), matJade);
        kRing.rotation.x = Math.PI / 2;
        kRing.position.y = 0.08;
        khsierPivot.add(kTube, kRing);
        recordBase(rig, khsierPivot);
        root.add(khsierPivot);

        rig.pipes = [hornPivot, khsierPivot];
        break;
      }

      // ===================== DRUM & RHYTHM (4) =====================
      case "khmer_music_skor_thom": {
        // Giant Khmer festival barrel drum on carved wooden stand
        rig = makeRig(propType, "drum", root, 1.24, 1.25);
        root.add(makeBasePlinth(0.92, 0.56));
        for (const sx of [-0.36, 0.36]) {
          const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.095, 0.76, 0.46)), matRosewood);
          leg.position.set(sx, 0.42, 0);
          leg.castShadow = true;
          root.add(leg);
        }
        const barrelGrp = new THREE.Group();
        barrelGrp.position.y = 0.7;
        const barrel = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 22)),
          matLacquerRed
        );
        barrel.rotation.z = Math.PI / 2;
        barrel.castShadow = true;
        const centerBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.328, 0.024, 8, 24)), matGold);
        centerBand.rotation.y = Math.PI / 2;
        barrelGrp.add(barrel, centerBand);
        const heads: THREE.Mesh[] = [];
        for (const side of [-1, 1]) {
          const head = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.33, 0.33, 0.04, 22)), matSkin);
          head.rotation.z = Math.PI / 2;
          head.position.x = side * 0.465;
          const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.33, 0.018, 6, 22)), matSkinEdge);
          rim.rotation.y = Math.PI / 2;
          rim.position.x = side * 0.455;
          barrelGrp.add(head, rim);
          heads.push(head);
        }
        recordBase(rig, barrelGrp);
        root.add(barrelGrp);
        rig.drumBodies = [barrelGrp];
        rig.drumHeads = heads;

        const mallets: THREE.Object3D[] = [];
        for (const side of [-1, 1]) {
          const m = makeMallet(matAmberWood, matSilkGold);
          m.scale.setScalar(1.2);
          m.position.set(side * 0.56, 0.85, 0.14);
          m.rotation.set(0.35, side * -1.2, 0);
          recordBase(rig, m);
          root.add(m);
          mallets.push(m);
        }
        rig.mallets = mallets;
        break;
      }

      case "khmer_music_sampho": {
        // Sacred Pinpeat double-headed Sampho barrel drum on gilded cradle stand
        rig = makeRig(propType, "drum", root, 0.92, 1.0);
        const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.06, 0.38)), matRosewood);
        foot.position.y = 0.03;
        foot.castShadow = true;
        root.add(foot);
        for (const sx of [-0.22, 0.22]) {
          const cradle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.34, 0.32)), matGold);
          cradle.position.set(sx, 0.2, 0);
          cradle.castShadow = true;
          root.add(cradle);
        }
        const barrelGrp = new THREE.Group();
        barrelGrp.position.y = 0.42;
        const barrel = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.21, 0.25, 0.64, 18)),
          matTeak
        );
        barrel.rotation.z = Math.PI / 2;
        barrel.castShadow = true;
        barrelGrp.add(barrel);
        // Tension leather straps wrapping barrel
        for (let i = -2; i <= 2; i += 1) {
          const strap = new THREE.Mesh(
            trackGeo(new THREE.TorusGeometry(0.232 + (i === 0 ? 0.015 : 0), 0.011, 6, 18)),
            matSkinEdge
          );
          strap.rotation.y = Math.PI / 2;
          strap.position.x = i * 0.11;
          barrelGrp.add(strap);
        }
        const heads: THREE.Mesh[] = [];
        for (const side of [-1, 1]) {
          const rHead = side < 0 ? 0.215 : 0.252;
          const head = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(rHead, rHead, 0.036, 18)),
            matSkin
          );
          head.rotation.z = Math.PI / 2;
          head.position.x = side * 0.325;
          barrelGrp.add(head);
          heads.push(head);
        }
        recordBase(rig, barrelGrp);
        root.add(barrelGrp);
        rig.drumBodies = [barrelGrp];
        rig.drumHeads = heads;
        break;
      }

      case "khmer_music_skor_dai": {
        // Pair of Khmer goblet hand drums (Skor Dai) for Romvong
        rig = makeRig(propType, "drum", root, 0.88, 0.9);
        const bodies: THREE.Object3D[] = [];
        const heads: THREE.Mesh[] = [];
        for (const [ox, sc, tilt] of [
          [-0.22, 1.0, 0.06],
          [0.22, 0.88, -0.06],
        ] as const) {
          const dGrp = new THREE.Group();
          dGrp.position.set(ox, 0, 0);
          dGrp.rotation.z = tilt;
          dGrp.scale.setScalar(sc);
          const base = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.145, 0.34, 14)), matClay);
          base.position.y = 0.17;
          base.castShadow = true;
          const waist = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.125, 0.095, 0.12, 14)), matGold);
          waist.position.y = 0.37;
          const bowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.195, 0.125, 0.24, 16)), matAmberWood);
          bowl.position.y = 0.54;
          bowl.castShadow = true;
          const head = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.032, 16)), matSkin);
          head.position.y = 0.665;
          dGrp.add(base, waist, bowl, head);
          recordBase(rig, dGrp);
          root.add(dGrp);
          bodies.push(dGrp);
          heads.push(head);
        }
        rig.drumBodies = bodies;
        rig.drumHeads = heads;
        break;
      }

      case "khmer_music_chhing_krap": {
        // Hanging bronze Chhing finger cymbals & Krap hardwood clappers
        rig = makeRig(propType, "cymbal", root, 1.15, 0.9);
        addStandDecor(root, 0, 0.92);
        const cross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.56, 0.045, 0.045)), matTeak);
        cross.position.y = 0.92;
        root.add(cross);
        const goldCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.04, 10, 8)), matGold);
        goldCap.position.y = 0.97;
        root.add(goldCap);

        // Chhing bronze cups (left side)
        const cupL = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.085, 16)), matGold);
        cupL.rotation.z = -Math.PI / 2;
        cupL.position.set(-0.2, 0.72, 0);
        cupL.castShadow = true;
        const cupR = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.085, 16)), matBronze);
        cupR.rotation.z = Math.PI / 2;
        cupR.position.set(-0.04, 0.72, 0);
        cupR.castShadow = true;
        recordBase(rig, cupL);
        recordBase(rig, cupR);
        root.add(cupL, cupR);

        // Krap hardwood clappers (right side)
        const krapL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.28, 0.065)), matRosewood);
        krapL.position.set(0.14, 0.72, 0);
        const krapR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.035, 0.28, 0.065)), matAmberWood);
        krapR.position.set(0.22, 0.72, 0);
        recordBase(rig, krapL);
        recordBase(rig, krapR);
        root.add(krapL, krapR);

        rig.cymbals = [cupL, cupR, krapL, krapR];
        break;
      }

      // ===================== 10 ADDITIONAL TRADITIONAL KHMER INSTRUMENTS =====================
      case "khmer_music_skor_reang": {
        // Long waisted Khmer dance drum Skor Reang (ស្គររាំង) on ornate cradle stand with silk ribbons
        rig = makeRig(propType, "drum", root, 1.12, 1.05);
        root.add(makeBasePlinth(0.86, 0.42));
        for (const sx of [-0.26, 0.26]) {
          const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.055, 0.62, 0.055)), matRosewood);
          leg.position.set(sx, 0.34, 0);
          leg.castShadow = true;
          root.add(leg);
        }
        const drumGrp = new THREE.Group();
        drumGrp.position.set(0, 0.68, 0);
        drumGrp.rotation.z = Math.PI / 2 - 0.14;
        const shellMain = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.11, 0.56, 16)), matLacquerRed);
        shellMain.position.y = 0.2;
        shellMain.castShadow = true;
        const waistRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.12, 0.022, 8, 18)), matGold);
        waistRing.rotation.x = Math.PI / 2;
        waistRing.position.y = -0.06;
        const tailFlared = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.2, 0.46, 16)), matAmberWood);
        tailFlared.position.y = -0.3;
        tailFlared.castShadow = true;
        const headFront = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.185, 0.185, 0.032, 16)), matSkin);
        headFront.position.y = 0.485;
        const laceRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.185, 0.016, 6, 18)), matGold);
        laceRim.rotation.x = Math.PI / 2;
        laceRim.position.y = 0.47;
        const ribbonA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.24, 0.015)), matSilkGold);
        ribbonA.position.set(0.16, 0.34, 0.06);
        const ribbonB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.032, 0.22, 0.015)), matSilkRed);
        ribbonB.position.set(-0.16, 0.32, -0.06);
        drumGrp.add(shellMain, waistRing, tailFlared, headFront, laceRim, ribbonA, ribbonB);
        recordBase(rig, drumGrp);
        root.add(drumGrp);
        rig.drumBodies = [drumGrp];
        rig.drumHeads = [headFront];
        break;
      }

      case "khmer_music_skor_dai_arak": {
        // Ceremonial slender single clay goblet drum Skor Dai Arak (ស្គរដៃអារក្ស)
        rig = makeRig(propType, "drum", root, 0.96, 0.85);
        root.add(makeBasePlinth(0.56, 0.56));
        const dGrp = new THREE.Group();
        dGrp.position.set(0, 0.06, 0);
        const foot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.165, 0.34, 16)), matClay);
        foot.position.y = 0.17;
        foot.castShadow = true;
        const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.078, 0.22, 14)), matGold);
        neck.position.y = 0.43;
        const bowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.19, 0.105, 0.26, 18)), matLacquerRed);
        bowl.position.y = 0.65;
        bowl.castShadow = true;
        const head = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.195, 0.195, 0.032, 18)), matSkin);
        head.position.y = 0.785;
        const trim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.192, 0.014, 6, 20)), matSilkGold);
        trim.rotation.x = Math.PI / 2;
        trim.position.y = 0.77;
        dGrp.add(foot, neck, bowl, head, trim);
        recordBase(rig, dGrp);
        root.add(dGrp);
        rig.drumBodies = [dGrp];
        rig.drumHeads = [head];
        break;
      }

      case "khmer_music_chhing_meas": {
        // Gleaming royal golden finger cymbals Chhing Meas (ឈឹងមាសប្រពៃណី) on silk tassel stand
        rig = makeRig(propType, "cymbal", root, 1.12, 0.88);
        addStandDecor(root, 0, 0.96);
        const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.04, 0.04)), matTeak);
        bar.position.y = 0.96;
        const crest = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.055, 0.11, 8)), matGold);
        crest.position.y = 1.03;
        root.add(bar, crest);
        const cordL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6)), matSilkRed);
        cordL.position.set(-0.085, 0.84, 0);
        const cordR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 6)), matSilkRed);
        cordR.position.set(0.085, 0.84, 0);
        root.add(cordL, cordR);
        const cupL = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.125, 0.095, 18)), matGold);
        cupL.rotation.z = -Math.PI / 2;
        cupL.position.set(-0.095, 0.72, 0);
        cupL.castShadow = true;
        const cupR = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.125, 0.095, 18)), matGold);
        cupR.rotation.z = Math.PI / 2;
        cupR.position.set(0.095, 0.72, 0);
        cupR.castShadow = true;
        recordBase(rig, cupL);
        recordBase(rig, cupR);
        root.add(cupL, cupR);
        rig.cymbals = [cupL, cupR];
        break;
      }

      case "khmer_music_skor_yike": {
        // Large round Yike theater frame drum (ស្គរយីកេ) tilted upright on carved wooden cradle
        rig = makeRig(propType, "drum", root, 1.18, 1.12);
        root.add(makeBasePlinth(0.92, 0.44));
        const body = new THREE.Group();
        body.position.set(0, 0.62, 0);
        body.rotation.x = 0.22;
        const hoop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 24)), matLacquerRed);
        hoop.rotation.x = Math.PI / 2;
        hoop.castShadow = true;
        const goldRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.425, 0.022, 8, 28)), matGold);
        goldRim.position.z = 0.09;
        const head = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.4, 0.4, 0.032, 24)), matSkin);
        head.rotation.x = Math.PI / 2;
        head.position.z = 0.095;
        body.add(hoop, goldRim, head);
        recordBase(rig, body);
        root.add(body);
        const mallet = new THREE.Mesh(geoMalletStick, matBambooDark);
        mallet.position.set(0.28, 0.56, 0.24);
        mallet.rotation.z = 0.55;
        const tip = new THREE.Mesh(geoMalletTip, matSilkRed);
        tip.position.y = 0.16;
        mallet.add(tip);
        recordBase(rig, mallet);
        root.add(mallet);
        rig.drumBodies = [body];
        rig.drumHeads = [head];
        rig.mallets = [mallet];
        break;
      }

      case "khmer_music_krap_thom": {
        // Large hardwood ceremonial clappers Krap Thom (ក្រាប់ធំខ្មែរ) on gilded stand
        rig = makeRig(propType, "cymbal", root, 1.02, 0.85);
        addStandDecor(root, 0, 0.88);
        const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.04, 0.045)), matRosewood);
        beam.position.y = 0.88;
        root.add(beam);
        const clapperL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.048, 0.36, 0.088)), matRosewood);
        clapperL.position.set(-0.085, 0.68, 0);
        clapperL.castShadow = true;
        const clapperR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.048, 0.36, 0.088)), matAmberWood);
        clapperR.position.set(0.085, 0.68, 0);
        clapperR.castShadow = true;
        const trimL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.04, 0.092)), matGold);
        trimL.position.y = 0.12;
        const trimR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.052, 0.04, 0.092)), matGold);
        trimR.position.y = 0.12;
        clapperL.add(trimL);
        clapperR.add(trimR);
        recordBase(rig, clapperL);
        recordBase(rig, clapperR);
        root.add(clapperL, clapperR);
        rig.cymbals = [clapperL, clapperR];
        break;
      }

      case "khmer_music_pin_angkor": {
        // Ancient Angkorian arched royal harp Pin Angkor (ពិណអង្គរខ្មែរ) with shimmering golden strings
        rig = makeRig(propType, "string_pluck", root, 1.28, 1.02);
        root.add(makeBasePlinth(0.84, 0.44));
        const pivot = new THREE.Group();
        pivot.position.set(0, 0.08, 0);
        const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.58, 0.2, 0.24)), matLacquerRed);
        box.position.set(-0.08, 0.14, 0);
        box.castShadow = true;
        const boxTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.6, 0.04, 0.26)), matGold);
        boxTrim.position.set(-0.08, 0.24, 0);
        const neck = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.042, 8, 20, Math.PI * 0.92)), matGold);
        neck.position.set(0.14, 0.46, 0);
        neck.rotation.z = -Math.PI * 0.36;
        neck.castShadow = true;
        const finial = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.06, 0.18, 8)), matGold);
        finial.position.set(-0.04, 0.98, 0);
        finial.rotation.z = 0.45;
        pivot.add(box, boxTrim, neck, finial);

        const strings: THREE.Mesh[] = [];
        for (let s = 0; s < 6; s += 1) {
          const sx = -0.22 + s * 0.085;
          const h = 0.34 + s * 0.095;
          const st = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.005, 0.005, h, 4)), matSteelString);
          st.position.set(sx, 0.24 + h * 0.5, 0.01);
          pivot.add(st);
          strings.push(st);
        }
        const pick = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.025, 0.07, 6)), matIvory);
        pick.position.set(0.02, 0.48, 0.06);
        pick.rotation.x = Math.PI / 2;
        recordBase(rig, pick);
        pivot.add(pick);
        recordBase(rig, pivot);
        root.add(pivot);
        rig.bodyPivot = pivot;
        rig.stringMeshes = strings;
        rig.pick = pick;
        break;
      }

      case "khmer_music_chapey_touch": {
        // Ancient sacred Khmer chest-resonated monocord lute Sadiev (ចាប៉ីតូច / សាដៀវ)
        rig = makeRig(propType, "string_pluck", root, 1.22, 0.9);
        addStandDecor(root, 0, 0.72);
        const pivot = new THREE.Group();
        pivot.position.set(0, 0.2, 0.06);
        const gourd = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58)), matCoconut);
        gourd.rotation.x = Math.PI / 2;
        gourd.position.set(0, 0.22, 0);
        gourd.castShadow = true;
        const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.175, 0.015, 6, 18)), matGold);
        rim.position.set(0, 0.22, 0.01);
        const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.028, 1.05, 8)), matRosewood);
        shaft.position.set(0, 0.54, -0.02);
        shaft.castShadow = true;
        const scroll = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.048, 0.14, 8)), matGold);
        scroll.position.set(0, 1.12, -0.02);
        const stringMesh = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.88, 4)), matSteelString);
        stringMesh.position.set(0, 0.56, 0.045);
        const pick = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.025, 0.02)), matGold);
        pick.position.set(0.02, 0.36, 0.075);
        recordBase(rig, pick);
        pivot.add(gourd, rim, shaft, scroll, stringMesh, pick);
        recordBase(rig, pivot);
        root.add(pivot);
        rig.bodyPivot = pivot;
        rig.stringMeshes = [stringMesh];
        rig.pick = pick;
        break;
      }

      case "khmer_music_kong_skor": {
        // Ceremonial hanging mother bronze gong Kong Skor / Kong Me (គងស្គរ / គងមេ)
        rig = makeRig(propType, "gong", root, 1.32, 1.18);
        root.add(makeBasePlinth(1.04, 0.4));
        for (const sx of [-0.42, 0.42]) {
          const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.048, 1.34, 8)), matTeak);
          post.position.set(sx, 0.72, 0);
          post.castShadow = true;
          root.add(post);
        }
        const topBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 0.08, 0.12)), matLacquerRed);
        topBeam.position.y = 1.38;
        const beamGold = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.08, 0.025, 0.13)), matGold);
        beamGold.position.y = 1.43;
        root.add(topBeam, beamGold);

        const hangPivot = new THREE.Group();
        hangPivot.position.set(0, 1.34, 0);
        const gongDisc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.075, 22)), matBronze);
        gongDisc.rotation.x = Math.PI / 2;
        gongDisc.position.y = -0.58;
        gongDisc.castShadow = true;
        const boss = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 14, 10)), matGold);
        boss.position.set(0, -0.58, 0.045);
        for (const rx of [-0.14, 0.14]) {
          const rope = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6)), matSilkGold);
          rope.position.set(rx, -0.16, 0);
          hangPivot.add(rope);
        }
        hangPivot.add(gongDisc, boss);
        recordBase(rig, hangPivot);
        root.add(hangPivot);
        rig.hangPivot = hangPivot;
        rig.gongs = [gongDisc];

        const mallet = new THREE.Mesh(geoMalletStick, matRosewood);
        mallet.position.set(0.28, 0.76, 0.24);
        mallet.rotation.z = 0.42;
        const tip = new THREE.Mesh(geoMalletTip, matSilkGold);
        tip.position.y = 0.16;
        mallet.add(tip);
        recordBase(rig, mallet);
        root.add(mallet);
        rig.mallets = [mallet];
        break;
      }

      case "khmer_music_pey_prabauh": {
        // Double-reed bamboo oboe with flared horn bell Pey Prabauh (ប៉ីប្រប៉ោះ)
        rig = makeRig(propType, "wind", root, 1.02, 0.85);
        addStandDecor(root, 0, 0.56);
        const pipeGrp = new THREE.Group();
        pipeGrp.position.set(0, 0.58, 0.02);
        pipeGrp.rotation.z = 0.28;
        const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.036, 0.62, 10)), matBamboo);
        body.castShadow = true;
        const bandA = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.03, 0.008, 6, 12)), matGold);
        bandA.rotation.x = Math.PI / 2;
        bandA.position.y = 0.12;
        const bandB = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.034, 0.008, 6, 12)), matGold);
        bandB.rotation.x = Math.PI / 2;
        bandB.position.y = -0.14;
        const bell = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.095, 0.16, 14)), matHornDark);
        bell.position.y = -0.34;
        bell.rotation.x = Math.PI;
        const tassel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.028, 0.12, 6)), matSilkRed);
        tassel.position.set(0.05, 0.18, 0);
        pipeGrp.add(body, bandA, bandB, bell, tassel);
        recordBase(rig, pipeGrp);
        root.add(pipeGrp);
        rig.pipes = [pipeGrp];
        break;
      }

      case "khmer_music_skor_chhayam": {
        // Festive Cambodian long-tailed Chhayam dance drum (ស្គរឆៃយ៉ាំ) with vibrant silk banner
        rig = makeRig(propType, "drum", root, 1.24, 1.08);
        root.add(makeBasePlinth(0.88, 0.44));
        const dGrp = new THREE.Group();
        dGrp.position.set(0, 0.62, 0);
        dGrp.rotation.z = Math.PI / 2 - 0.34;
        const drumTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.21, 0.11, 0.52, 18)), matLacquerRed);
        drumTop.position.y = 0.24;
        drumTop.castShadow = true;
        const goldBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.14, 0.024, 8, 18)), matGold);
        goldBand.rotation.x = Math.PI / 2;
        goldBand.position.y = 0.06;
        const longTail = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.105, 0.19, 0.62, 16)), matJade);
        longTail.position.y = -0.3;
        longTail.castShadow = true;
        const tailSkirt = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.18, 14)), matSilkGold);
        tailSkirt.position.y = -0.62;
        const head = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.215, 0.215, 0.035, 18)), matSkin);
        head.position.y = 0.505;
        dGrp.add(drumTop, goldBand, longTail, tailSkirt, head);
        recordBase(rig, dGrp);
        root.add(dGrp);
        rig.drumBodies = [dGrp];
        rig.drumHeads = [head];
        break;
      }

      default:
        return null;
    }

    root.userData.khmerMusicType = propType;
    root.userData.khmerMusicSoundFamily = rig.soundFamily;
    root.userData.khmerMusicAutoActive = true;
    root.userData.khmerMusicBpm = 0;
    root.userData.khmerMusicBurstUntil = 0;
    root.userData.khmerMusicRig = rig;
    return root;
  }

  function updateKhmerMusicProp(root: THREE.Group, timeSec: number, phaseOffset: number): void {
    const rig = root.userData.khmerMusicRig as InstrumentRig | undefined;
    if (!rig) return;

    const autoActive = root.userData.khmerMusicAutoActive !== false;
    const bpm = typeof root.userData.khmerMusicBpm === "number" ? root.userData.khmerMusicBpm : 0;
    const burstUntil =
      typeof root.userData.khmerMusicBurstUntil === "number"
        ? root.userData.khmerMusicBurstUntil
        : 0;
    const isBurst = burstUntil > timeSec;
    const isPlaying = bpm > 0 || isBurst;

    if (!autoActive && !isBurst) {
      for (let i = 0; i < rig.notes.length; i += 1) rig.notes[i].group.visible = false;
      for (let i = 0; i < rig.rings.length; i += 1) {
        rig.rings[i].mesh.visible = false;
        rig.rings[i].mat.opacity = 0;
      }
      return;
    }

    const effectiveBpm = isBurst ? Math.max(bpm, 118) : bpm > 0 ? bpm : 60;
    const omega = (effectiveBpm / 60) * Math.PI * 2;
    const t = timeSec * (omega / Math.PI) + phaseOffset * 3.1;
    const amp = isBurst ? 1.85 : isPlaying ? 1.0 : 0.28;

    // Subtle harmonic life on xylophone bars
    if (rig.bars) {
      for (let i = 0; i < rig.bars.length; i += 1) {
        const b = rig.bars[i];
        const by = rig.baseYMap.get(b) ?? b.position.y;
        const hit = Math.max(0, Math.sin(t * 2.1 - i * 0.72));
        b.position.y = by - hit * 0.012 * amp;
      }
    }

    // Alternating mallets striking cleanly
    if (rig.mallets) {
      for (let i = 0; i < rig.mallets.length; i += 1) {
        const m = rig.mallets[i];
        const by = rig.baseYMap.get(m) ?? m.position.y;
        const bx = rig.baseXMap.get(m) ?? m.position.x;
        const brx = rig.baseRotXMap.get(m) ?? m.rotation.x;
        const phase = t * 2.2 + i * Math.PI;
        m.position.y = by + Math.abs(Math.sin(phase)) * 0.085 * amp;
        m.position.x = bx + Math.sin(t * 0.7 + i * 1.4) * (rig.bars ? 0.16 : 0.06) * Math.min(1.2, amp);
        m.rotation.x = brx + Math.sin(phase) * 0.28 * amp;
      }
    }

    // Circular gong shimmer waves
    if (rig.gongs) {
      for (let i = 0; i < rig.gongs.length; i += 1) {
        const g = rig.gongs[i];
        const by = rig.baseYMap.get(g) ?? g.position.y;
        g.position.y = by + Math.abs(Math.sin(t * 1.8 + i * 0.55)) * 0.022 * amp;
      }
    }

    // Hanging giant gong pendulum swing
    if (rig.hangPivot) {
      rig.hangPivot.rotation.x = Math.sin(t * 1.05) * 0.085 * amp;
    }

    // Gliding violin/tro bow motion
    if (rig.bows) {
      for (let i = 0; i < rig.bows.length; i += 1) {
        const bow = rig.bows[i];
        const bx = rig.baseXMap.get(bow) ?? bow.position.x;
        bow.position.x = bx + Math.sin(t * 1.45) * 0.13 * amp;
      }
    }

    // Gentle expressive sway on upright string instruments
    if (rig.bodyPivot) {
      const brz = rig.baseRotZMap.get(rig.bodyPivot) ?? rig.bodyPivot.rotation.z;
      rig.bodyPivot.rotation.z = brz + Math.sin(t * 0.85) * 0.045 * amp;
    }

    // Plucked string micro-vibration
    if (rig.stringMeshes) {
      for (let i = 0; i < rig.stringMeshes.length; i += 1) {
        const st = rig.stringMeshes[i];
        st.scale.x = 1 + Math.abs(Math.sin(t * 6.5 + i * 1.7)) * 0.55 * amp;
      }
    }

    // Gliding pick along Takhe / Chapei strings
    if (rig.pick) {
      const bx = rig.baseXMap.get(rig.pick) ?? rig.pick.position.x;
      const by = rig.baseYMap.get(rig.pick) ?? rig.pick.position.y;
      rig.pick.position.x = bx + Math.sin(t * 1.2) * (rig.kind === "khmer_music_takhe" ? 0.28 : 0.04) * amp;
      rig.pick.position.y = by + Math.abs(Math.sin(t * 3.8)) * 0.032 * amp;
    }

    // Wind pipe breathing sway
    if (rig.pipes) {
      for (let i = 0; i < rig.pipes.length; i += 1) {
        const p = rig.pipes[i];
        const brz = rig.baseRotZMap.get(p) ?? p.rotation.z;
        p.rotation.z = brz + Math.sin(t * 0.95 + i * 1.3) * 0.08 * amp;
      }
    }

    // Drum body & skin pulse
    if (rig.drumBodies) {
      for (let i = 0; i < rig.drumBodies.length; i += 1) {
        const d = rig.drumBodies[i];
        const beat = Math.abs(Math.sin(t * 2.0 + i * Math.PI * 0.5));
        const s = 1 + beat * 0.042 * amp;
        d.scale.set(s, 1 + beat * 0.035 * amp, s);
      }
    }
    if (rig.drumHeads) {
      for (let i = 0; i < rig.drumHeads.length; i += 1) {
        const h = rig.drumHeads[i];
        const s = 1 + Math.abs(Math.sin(t * 4.2 + i * 1.1)) * 0.032 * amp;
        h.scale.set(s, 1, s);
      }
    }

    // Chhing & Krap rhythmic clashing (supports both 2-piece and 4-piece sets)
    if (rig.cymbals && rig.cymbals.length >= 2) {
      const clashA = Math.abs(Math.sin(t * 1.65));
      const baseX0 = rig.baseXMap.get(rig.cymbals[0]) ?? -0.095;
      const baseX1 = rig.baseXMap.get(rig.cymbals[1]) ?? 0.095;
      rig.cymbals[0].position.x = baseX0 + (1 - clashA) * 0.042 * amp;
      rig.cymbals[1].position.x = baseX1 - (1 - clashA) * 0.042 * amp;
      if (rig.cymbals.length >= 4) {
        const clashB = Math.abs(Math.cos(t * 1.65));
        rig.cymbals[2].position.x = (rig.baseXMap.get(rig.cymbals[2]) ?? 0.14) + (1 - clashB) * 0.024 * amp;
        rig.cymbals[3].position.x = (rig.baseXMap.get(rig.cymbals[3]) ?? 0.22) - (1 - clashB) * 0.024 * amp;
      }
    }

    // Floating musical note orbs when music is active or burst
    const showFx = isPlaying;
    for (let i = 0; i < rig.notes.length; i += 1) {
      const n = rig.notes[i];
      n.group.visible = showFx;
      if (!showFx) continue;
      const cycle = ((timeSec * 0.55 + n.phase * 0.2) % 1 + 1) % 1;
      const angle = timeSec * n.orbitSpeed + n.phase;
      n.group.position.set(
        Math.cos(angle) * n.orbitR,
        n.baseY + cycle * (isBurst ? 0.58 : 0.36),
        Math.sin(angle) * n.orbitR
      );
      n.group.rotation.y = -angle;
      const popScale = Math.sin(cycle * Math.PI) * (isBurst ? 1.25 : 0.85);
      n.group.scale.setScalar(Math.max(0.01, popScale));
    }

    // Expanding ground acoustic pulse rings
    for (let i = 0; i < rig.rings.length; i += 1) {
      const r = rig.rings[i];
      r.mesh.visible = showFx;
      if (!showFx) continue;
      const cycle = ((timeSec * (isBurst ? 0.9 : 0.5) + r.phase) % 1 + 1) % 1;
      const sc = 0.5 + cycle * r.maxScale;
      r.mesh.scale.setScalar(sc);
      r.mesh.position.y = r.baseY + cycle * 0.06;
      r.mat.opacity = (1 - cycle) * (isBurst ? 0.72 : 0.32);
    }
  }

  return { createKhmerMusicProp, updateKhmerMusicProp };
}
