import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import {
  buildRiverCourtyardStage,
  type RiverCourtyardStageController,
  type StageInteractiveHit,
} from "./buildStory3DRiverCourtyardStage";

export interface PlaygroundWildlifeStageController {
  update: (timeSec: number) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

interface PlaygroundInteractable {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

function createPlayBallTexture(primary: string, accent: string, stripe: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const colors = [primary, "#f8fafc", accent, "#f8fafc", stripe, "#f8fafc"];
    const bandW = 256 / colors.length;
    for (let i = 0; i < colors.length; i += 1) {
      ctx.fillStyle = colors[i];
      ctx.fillRect(i * bandW, 0, bandW + 1, 128);
    }
    ctx.fillStyle = "#facc15";
    ctx.fillRect(0, 0, 256, 12);
    ctx.fillRect(0, 116, 256, 12);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * New 3D Stage: «សួនកុមារ & សត្វព្រៃ» (Kids Playground & Wildlife Sanctuary)
 *
 * Built on top of the complete courtyard & flowing river wildlife sanctuary:
 * - Open flat sandstone courtyard in the center (x: -3.6..+3.6, z: -2.4..+2.8) for easy fence/prop placement
 * - Giant trees, sugar palms, GPU wind-swaying riverbank grass & 9 reeds
 * - Flowing river with blooming lotuses, arched wooden bridge, timber pier & bobbing rideable wooden boat
 * - 12 swimming/leaping fish with tap splash ripples
 * - All 16 diverse wildlife species + soaring birds, butterflies, fireflies & falling leaves
 * - PLUS animated interactive Kids Playground framing the courtyard perimeter:
 *   colorful rainbow bridge archway with bunting, double swingset, slide tower with canopy,
 *   teeter-totter seesaw, spinning merry-go-round, park benches & bouncy striped toy balls!
 */
export function buildPlaygroundWildlifeStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): PlaygroundWildlifeStageController {
  // Reuse the complete animated courtyard, flowing river, boat, bridge, trees, fish & all wildlife
  const baseCtrl: RiverCourtyardStageController = buildRiverCourtyardStage(group, helpers);
  const { trackGeo, trackMat, trackTex } = helpers;
  const registerTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);

  const pgInteractables: PlaygroundInteractable[] = [];
  const buntingFlags: Array<{ mesh: THREE.Mesh; phase: number }> = [];

  // Playground animation timers
  let archWaveUntil = -1;
  let swingBoostUntil = -1;
  let slideBounceUntil = -1;
  let seesawBoostUntil = -1;
  let carouselBoostUntil = -1;
  let carouselAngle = 0;
  let lastCarouselTime = 0;
  const ballStates: Array<{
    mesh: THREE.Mesh;
    baseY: number;
    phase: number;
    bounceUntil: number;
  }> = [];

  // PBR playground materials (clear roughness/metalness contrast per threejs directive)
  const matSteel = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.34, metalness: 0.78 }));
  const matSteelLight = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 }));
  const matConcrete = trackMat(new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9, metalness: 0.02 }));
  const matWoodWarm = trackMat(new THREE.MeshStandardMaterial({ color: 0xb47b45, roughness: 0.78, metalness: 0.02 }));
  const matRope = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.9, metalness: 0.05 }));
  const matCoral = trackMat(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.32, metalness: 0.08 }));
  const matSky = trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.32, metalness: 0.08 }));
  const matYellow = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.1 }));
  const matEmerald = trackMat(new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.34, metalness: 0.08 }));
  const matViolet = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.34, metalness: 0.08 }));
  const matOrange = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.08 }));
  const matSafetyPad = trackMat(new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.86, metalness: 0.0 }));
  const matSafetyBorder = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.82, metalness: 0.0 }));
  const matGold = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.28, metalness: 0.78 }));

  // Helper to place a soft rounded rubber safety pad beneath playground equipment (prevents z-fighting with +0.015 offset)
  const addSafetyPad = (x: number, z: number, rx: number, rz: number, rotY = 0) => {
    const pad = new THREE.Group();
    pad.position.set(x, 0.008, z);
    pad.rotation.y = rotY;
    const outer = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rx + 0.18, 0.016, rz + 0.18)), matSafetyBorder);
    outer.receiveShadow = true;
    const inner = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(rx, 0.022, rz)), matSafetyPad);
    inner.position.y = 0.004;
    inner.receiveShadow = true;
    pad.add(outer, inner);
    group.add(pad);
  };

  // ---------------------------------------------------------------------------
  // 1. RAINBOW WELCOME ARCHWAY (ខ្លោងទ្វារសួនកុមារ) framing bridge entry
  // ---------------------------------------------------------------------------
  const archGroup = new THREE.Group();
  archGroup.position.set(0, 0, -4.05);
  const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 2.35, 10));
  const footingGeo = trackGeo(new THREE.CylinderGeometry(0.2, 0.24, 0.22, 10));
  for (const sx of [-1.48, 1.48]) {
    const foot = new THREE.Mesh(footingGeo, matConcrete);
    foot.position.set(sx, 0.11, 0);
    foot.castShadow = true;
    foot.receiveShadow = true;
    const pil = new THREE.Mesh(pillarGeo, sx < 0 ? matCoral : matSky);
    pil.position.set(sx, 1.25, 0);
    pil.castShadow = true;
    const cap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 10, 8)), matYellow);
    cap.position.set(sx, 2.46, 0);
    archGroup.add(foot, pil, cap);
  }
  const rainbowMats = [matCoral, matOrange, matYellow, matEmerald, matSky, matViolet];
  for (let i = 0; i < rainbowMats.length; i += 1) {
    const seg = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.48, 0.095, 8, 8, Math.PI / rainbowMats.length + 0.04)),
      rainbowMats[i]
    );
    seg.position.set(0, 2.35, 0);
    seg.rotation.z = (i / rainbowMats.length) * Math.PI;
    seg.castShadow = true;
    archGroup.add(seg);
  }
  // Swaying colorful pennant bunting hanging along the archway span
  const flagGeo = trackGeo(new THREE.ConeGeometry(0.12, 0.28, 3));
  for (let f = 0; f < 7; f += 1) {
    const u = (f / 6 - 0.5) * 2.25;
    const flag = new THREE.Mesh(flagGeo, rainbowMats[f % rainbowMats.length]);
    flag.rotation.x = Math.PI;
    flag.position.set(u, 2.24 - Math.cos(u * 0.6) * 0.06, 0.04);
    archGroup.add(flag);
    buntingFlags.push({ mesh: flag, phase: f * 0.8 });
  }
  group.add(archGroup);
  pgInteractables.push({
    id: "pg_arch",
    labelKm: "ខ្លោងទ្វារសួនកុមារ",
    actionKm: "ដើរឆ្លងខ្លោងទ្វារទៅស្ពានឈើ",
    kind: "bridge",
    x: 0,
    z: -4.05,
    radius: 1.6,
    onTrigger: (t) => {
      archWaveUntil = t + 2.4;
    },
  });

  // ---------------------------------------------------------------------------
  // 2. DOUBLE SWINGSET (ទោងកុមារ) on left courtyard perimeter
  // ---------------------------------------------------------------------------
  const swingX = -5.05;
  const swingZ = -1.25;
  const swingRot = 0.38;
  addSafetyPad(swingX, swingZ, 2.55, 1.85, swingRot);
  const swingGroup = new THREE.Group();
  swingGroup.position.set(swingX, 0, swingZ);
  swingGroup.rotation.y = swingRot;

  const legGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.058, 2.48, 8));
  for (const sx of [-1.08, 1.08]) {
    for (const sz of [-0.55, 0.55]) {
      const foot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 8)), matConcrete);
      foot.position.set(sx, 0.05, sz * 1.18);
      const leg = new THREE.Mesh(legGeo, matSky);
      leg.position.set(sx, 1.18, sz * 0.58);
      leg.rotation.x = sz > 0 ? 0.28 : -0.28;
      leg.castShadow = true;
      swingGroup.add(foot, leg);
    }
    const brace = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.96, 6)), matYellow);
    brace.rotation.x = Math.PI / 2;
    brace.position.set(sx, 0.95, 0);
    swingGroup.add(brace);
  }
  const topBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.068, 2.46, 10)), matCoral);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = 2.32;
  topBar.castShadow = true;
  swingGroup.add(topBar);

  const swingPivots: THREE.Group[] = [];
  const ropeGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 1.62, 5));
  const seatGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.055, 0.24));
  for (let i = 0; i < 2; i += 1) {
    const px = i === 0 ? -0.46 : 0.46;
    const pivot = new THREE.Group();
    pivot.position.set(px, 2.28, 0);
    const ropeL = new THREE.Mesh(ropeGeo, matRope);
    ropeL.position.set(-0.19, -0.81, 0);
    const ropeR = new THREE.Mesh(ropeGeo, matRope);
    ropeR.position.set(0.19, -0.81, 0);
    const seat = new THREE.Mesh(seatGeo, i === 0 ? matYellow : matCoral);
    seat.position.set(0, -1.62, 0);
    seat.castShadow = true;
    pivot.add(ropeL, ropeR, seat);
    swingGroup.add(pivot);
    swingPivots.push(pivot);
  }
  group.add(swingGroup);
  pgInteractables.push({
    id: "pg_swing",
    labelKm: "ទោងកុមារ",
    actionKm: "យោលទោងលេងយ៉ាងសប្បាយ!",
    kind: "bridge",
    x: swingX,
    z: swingZ,
    radius: 1.35,
    onTrigger: (t) => {
      swingBoostUntil = t + 3.4;
    },
  });

  // ---------------------------------------------------------------------------
  // 3. PLAY SLIDE TOWER (ស្លាយកុមារ) on right courtyard perimeter
  // ---------------------------------------------------------------------------
  const slideX = 5.05;
  const slideZ = -1.35;
  const slideRot = -0.42;
  addSafetyPad(slideX, slideZ, 2.2, 2.65, slideRot);
  const slideGroup = new THREE.Group();
  slideGroup.position.set(slideX, 0, slideZ);
  slideGroup.rotation.y = slideRot;

  // 4 grounded tower posts
  const tPostGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.075, 2.42, 8));
  for (const [px, pz] of [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]] as const) {
    const footing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.1, 8)), matConcrete);
    footing.position.set(px, 0.05, pz);
    const post = new THREE.Mesh(tPostGeo, matWoodWarm);
    post.position.set(px, 1.21, pz);
    post.castShadow = true;
    slideGroup.add(footing, post);
  }
  // Raised wooden platform deck + side safety rails
  const platDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.32, 0.12, 1.32)), matWoodWarm);
  platDeck.position.y = 1.22;
  platDeck.castShadow = true;
  platDeck.receiveShadow = true;
  slideGroup.add(platDeck);

  for (const side of [-0.58, 0.58]) {
    const railTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.08, 1.24)), matEmerald);
    railTop.position.set(side, 1.72, 0);
    const railMid = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.06, 1.24)), matYellow);
    railMid.position.set(side, 1.48, 0);
    slideGroup.add(railTop, railMid);
  }
  // Vibrant hipped canopy roof + gold finial
  const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.18, 0.85, 4)), matCoral);
  roof.position.y = 2.82;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  const finial = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 10, 8)), matGold);
  finial.position.y = 3.28;
  slideGroup.add(roof, finial);

  // Back climbing ladder (2 stringers + 4 steps)
  const ladStrGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 1.52, 6));
  for (const lx of [-0.28, 0.28]) {
    const str = new THREE.Mesh(ladStrGeo, matSky);
    str.position.set(lx, 0.62, -0.94);
    str.rotation.x = 0.42;
    str.castShadow = true;
    slideGroup.add(str);
  }
  for (let s = 0; s < 4; s += 1) {
    const rung = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 6)), matYellow);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, 0.26 + s * 0.28, -1.16 + s * 0.14);
    slideGroup.add(rung);
  }

  // Glossy angled yellow slide chute + raised side guards descending to ground
  const chutePivot = new THREE.Group();
  chutePivot.position.set(0, 1.18, 0.62);
  chutePivot.rotation.x = 0.62;
  const chuteBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.08, 1.98)), matYellow);
  chuteBase.position.set(0, 0, 0.96);
  chuteBase.castShadow = true;
  chuteBase.receiveShadow = true;
  const guardL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.22, 1.98)), matOrange);
  guardL.position.set(-0.34, 0.09, 0.96);
  const guardR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.22, 1.98)), matOrange);
  guardR.position.set(0.34, 0.09, 0.96);
  chutePivot.add(chuteBase, guardL, guardR);
  slideGroup.add(chutePivot);

  group.add(slideGroup);
  pgInteractables.push({
    id: "pg_slide",
    labelKm: "ស្លាយកុមារ",
    actionKm: "ឡើងជណ្តើរ & រអិលស្លាយសប្បាយ!",
    kind: "bridge",
    x: slideX,
    z: slideZ,
    radius: 1.45,
    onTrigger: (t) => {
      slideBounceUntil = t + 1.5;
    },
  });

  // ---------------------------------------------------------------------------
  // 4. TEETER-TOTTER SEESAW (ក្តារយោលកុមារ) on front-left corner
  // ---------------------------------------------------------------------------
  const seesawX = -4.85;
  const seesawZ = 2.25;
  const seesawRot = 0.45;
  addSafetyPad(seesawX, seesawZ, 2.75, 0.95, seesawRot);
  const seesawGroup = new THREE.Group();
  seesawGroup.position.set(seesawX, 0, seesawZ);
  seesawGroup.rotation.y = seesawRot;

  const fulcrumBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.08, 0.56)), matConcrete);
  fulcrumBase.position.y = 0.04;
  const fulcrumStand = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.28, 0.46, 4)), matSteel);
  fulcrumStand.position.y = 0.26;
  fulcrumStand.rotation.y = Math.PI / 4;
  const fulcrumAxle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.44, 8)), matSteelLight);
  fulcrumAxle.rotation.x = Math.PI / 2;
  fulcrumAxle.position.y = 0.46;
  seesawGroup.add(fulcrumBase, fulcrumStand, fulcrumAxle);

  const seesawBeamPivot = new THREE.Group();
  seesawBeamPivot.position.y = 0.48;
  const beam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.58, 0.085, 0.3)), matWoodWarm);
  beam.castShadow = true;
  seesawBeamPivot.add(beam);
  for (const sx of [-1.05, 1.05]) {
    const padSeat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.38, 0.08, 0.34)),
      sx < 0 ? matOrange : matSky
    );
    padSeat.position.set(sx, 0.08, 0);
    const hStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 6)), matSteelLight);
    hStem.position.set(sx * 0.72, 0.16, 0);
    const hBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 6)), matYellow);
    hBar.rotation.x = Math.PI / 2;
    hBar.position.set(sx * 0.72, 0.28, 0);
    seesawBeamPivot.add(padSeat, hStem, hBar);
  }
  seesawGroup.add(seesawBeamPivot);
  group.add(seesawGroup);
  pgInteractables.push({
    id: "pg_seesaw",
    labelKm: "ក្តារយោលកុមារ",
    actionKm: "យោលឡើងចុះលេងជាមួយមិត្តភក្តិ!",
    kind: "bridge",
    x: seesawX,
    z: seesawZ,
    radius: 1.35,
    onTrigger: (t) => {
      seesawBoostUntil = t + 2.8;
    },
  });

  // ---------------------------------------------------------------------------
  // 5. SPINNING MERRY-GO-ROUND (រង្វង់វិលកុមារ) on front-right corner
  // ---------------------------------------------------------------------------
  const carouselX = 4.85;
  const carouselZ = 2.3;
  addSafetyPad(carouselX, carouselZ, 2.25, 2.25, 0);
  const carouselGroup = new THREE.Group();
  carouselGroup.position.set(carouselX, 0, carouselZ);

  const cBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.5, 0.12, 16)), matSteel);
  cBase.position.y = 0.06;
  carouselGroup.add(cBase);

  const carouselSpin = new THREE.Group();
  carouselSpin.position.y = 0.14;
  const deckColors = [matCoral, matYellow, matSky, matEmerald, matOrange, matViolet];
  for (let w = 0; w < 6; w += 1) {
    const wedge = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 6, 1, false, (w / 6) * Math.PI * 2, (Math.PI * 2) / 6)),
      deckColors[w]
    );
    wedge.castShadow = true;
    wedge.receiveShadow = true;
    carouselSpin.add(wedge);
  }
  const cHub = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.96, 10)), matSteelLight);
  cHub.position.y = 0.48;
  const cCap = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 10, 8)), matGold);
  cCap.position.y = 0.96;
  carouselSpin.add(cHub, cCap);

  // 3 curved tubular grab handrails
  for (let h = 0; h < 3; h += 1) {
    const ang = (h / 3) * Math.PI * 2;
    const railGroup = new THREE.Group();
    railGroup.rotation.y = ang;
    const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 6)), matSteelLight);
    post.position.set(0.76, 0.36, 0);
    const arm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 6)), matSteelLight);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(0.4, 0.68, 0);
    railGroup.add(post, arm);
    carouselSpin.add(railGroup);
  }
  carouselGroup.add(carouselSpin);
  group.add(carouselGroup);
  pgInteractables.push({
    id: "pg_carousel",
    labelKm: "រង្វង់វិលកុមារ",
    actionKm: "បង្វិលរង្វង់វិលលឿនៗ!",
    kind: "bridge",
    x: carouselX,
    z: carouselZ,
    radius: 1.2,
    onTrigger: (t) => {
      carouselBoostUntil = t + 3.2;
    },
  });

  // ---------------------------------------------------------------------------
  // 6. COLORFUL PARK BENCHES (បង់អង្គុយសួនកុមារ) on foreground outer edges
  // ---------------------------------------------------------------------------
  const addParkBench = (id: string, x: number, z: number, colorMat: THREE.Material) => {
    const bench = new THREE.Group();
    bench.position.set(x, 0, z);
    bench.rotation.y = Math.PI; // facing courtyard center (-Z)
    for (const lx of [-0.54, 0.54]) {
      const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.42, 0.42)), matSteel);
      leg.position.set(lx, 0.21, 0);
      leg.castShadow = true;
      const backSup = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.44, 0.06)), matSteel);
      backSup.position.set(lx, 0.6, -0.18);
      backSup.rotation.x = -0.18;
      bench.add(leg, backSup);
    }
    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 0.065, 0.4)), colorMat);
    seat.position.set(0, 0.42, 0.02);
    seat.castShadow = true;
    const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.36, 0.3, 0.06)), matYellow);
    back.position.set(0, 0.66, -0.18);
    back.rotation.x = -0.18;
    back.castShadow = true;
    bench.add(seat, back);
    group.add(bench);
    pgInteractables.push({
      id,
      labelKm: "បង់អង្គុយសួនកុមារ",
      actionKm: "អង្គុយសម្រាកមើលសត្វព្រៃ",
      kind: "rock",
      x,
      z,
      radius: 0.78,
      onTrigger: () => {},
    });
  };
  addParkBench("pg_bench_l", -2.7, 3.55, matSky);
  addParkBench("pg_bench_r", 2.7, 3.55, matCoral);

  // ---------------------------------------------------------------------------
  // 7. BOUNCY STRIPED PLAYGROUND BALLS (បាល់លេងកុមារ)
  // ---------------------------------------------------------------------------
  const ballConfigs: ReadonlyArray<{ id: string; x: number; z: number; colors: [string, string, string]; phase: number }> = [
    { id: "pg_ball_l", x: -2.85, z: -2.95, colors: ["#f43f5e", "#0ea5e9", "#facc15"], phase: 0.4 },
    { id: "pg_ball_r", x: 2.85, z: -2.95, colors: ["#10b981", "#f97316", "#8b5cf6"], phase: 2.2 },
  ];
  for (const cfg of ballConfigs) {
    const tex = registerTex(createPlayBallTexture(cfg.colors[0], cfg.colors[1], cfg.colors[2]));
    const ballMat = trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, metalness: 0.06 }));
    const r = 0.24;
    const mesh = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(r, 16, 14)), ballMat);
    mesh.position.set(cfg.x, r, cfg.z);
    mesh.castShadow = true;
    group.add(mesh);
    const entry = { mesh, baseY: r, phase: cfg.phase, bounceUntil: -1 };
    ballStates.push(entry);
    pgInteractables.push({
      id: cfg.id,
      labelKm: "បាល់លេងកុមារ",
      actionKm: "ទាត់បាល់លោតលេង!",
      kind: "wildlife",
      x: cfg.x,
      z: cfg.z,
      radius: 0.55,
      onTrigger: (t) => {
        entry.bounceUntil = t + 2.0;
      },
    });
  }

  // ---------------------------------------------------------------------------
  // COMBINED INTERACTION HANDLER (playground first, then river/trees/wildlife)
  // ---------------------------------------------------------------------------
  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    let best: PlaygroundInteractable | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < pgInteractables.length; i += 1) {
      const item = pgInteractables[i];
      const d = Math.hypot(worldX - item.x, worldZ - item.z);
      if (d <= item.radius && d < bestDist) {
        best = item;
        bestDist = d;
      }
    }
    if (best) {
      best.onTrigger(timeSec);
      return {
        id: best.id,
        labelKm: best.labelKm,
        actionKm: best.actionKm,
        kind: best.kind,
        x: best.x,
        z: best.z,
      };
    }
    return baseCtrl.interactAtWorldPoint(worldX, worldZ, timeSec);
  };

  // ---------------------------------------------------------------------------
  // COMBINED ANIMATION LOOP
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    baseCtrl.update(timeSec);

    // Rainbow arch bunting sway (waves briskly on tap)
    const archRem = timeSec < archWaveUntil ? (archWaveUntil - timeSec) / 2.4 : 0;
    for (let i = 0; i < buntingFlags.length; i += 1) {
      const bf = buntingFlags[i];
      bf.mesh.rotation.z = Math.sin(timeSec * (2.2 + archRem * 8.0) + bf.phase) * (0.14 + archRem * 0.34);
    }

    // Swingset motion (gentle breeze sway + joyful high swing on tap)
    const swingRem = timeSec < swingBoostUntil ? (swingBoostUntil - timeSec) / 3.4 : 0;
    for (let i = 0; i < swingPivots.length; i += 1) {
      const amp = 0.14 + swingRem * 0.48;
      const spd = 2.0 + swingRem * 1.4;
      swingPivots[i].rotation.x = Math.sin(timeSec * spd + i * 1.45) * amp;
    }

    // Slide bounce squash/stretch on tap
    const slideRem = timeSec < slideBounceUntil ? (slideBounceUntil - timeSec) / 1.5 : 0;
    if (slideRem > 0) {
      const s = 1 + Math.sin(timeSec * 18) * 0.035 * slideRem;
      slideGroup.scale.set(1, s, 1);
    } else {
      slideGroup.scale.set(1, 1, 1);
    }

    // Seesaw teeter-totter motion
    const seesawRem = timeSec < seesawBoostUntil ? (seesawBoostUntil - timeSec) / 2.8 : 0;
    seesawBeamPivot.rotation.z = Math.sin(timeSec * (1.25 + seesawRem * 2.4)) * (0.14 + seesawRem * 0.16);

    // Merry-go-round continuous spin (accelerates joyfully on tap)
    const dt = lastCarouselTime > 0 ? Math.min(0.1, Math.max(0, timeSec - lastCarouselTime)) : 0.016;
    lastCarouselTime = timeSec;
    const carRem = timeSec < carouselBoostUntil ? (carouselBoostUntil - timeSec) / 3.2 : 0;
    carouselAngle += dt * (0.48 + carRem * 2.8);
    carouselSpin.rotation.y = carouselAngle;

    // Bouncy toy balls
    for (let i = 0; i < ballStates.length; i += 1) {
      const b = ballStates[i];
      const rem = timeSec < b.bounceUntil ? (b.bounceUntil - timeSec) / 2.0 : 0;
      const hop = rem > 0 ? Math.abs(Math.sin(timeSec * 10.5)) * 0.56 * rem : Math.abs(Math.sin(timeSec * 1.5 + b.phase)) * 0.02;
      b.mesh.position.y = b.baseY + hop;
      b.mesh.rotation.x += dt * (0.2 + rem * 4.2);
      b.mesh.rotation.z += dt * (0.1 + rem * 2.4);
    }
  };

  update(1.2);

  const dispose = (): void => {
    baseCtrl.dispose();
  };

  return { update, interactAtWorldPoint, dispose };
}
