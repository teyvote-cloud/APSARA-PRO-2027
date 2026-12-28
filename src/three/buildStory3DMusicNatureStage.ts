import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";
import {
  buildLivingNatureSanctuaryStage,
  getLivingNatureRiverCenterZ,
  LIVING_NATURE_POND_CENTER,
  type LivingNatureSanctuaryController,
} from "./buildStory3DLivingNatureSanctuaryStage";
import { buildMusicInstrumentsEnsemble } from "./buildStory3DMusicInstruments";

export interface MusicNatureFestivalController {
  update: (timeSec: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
  interactAtWorldPoint: (worldX: number, worldZ: number, timeSec: number) => StageInteractiveHit | null;
  dispose: () => void;
}

export const MUSIC_STAGE_CENTER = { x: 0, z: -0.35, width: 5.2, depth: 3.2, topY: 0.09 } as const;
export const MUSIC_FOUNTAIN_POS = { x: -3.75, z: 0.35 } as const;
export const MUSIC_PONY_POS = { x: 3.35, z: 1.15 } as const;
export const MUSIC_DJ_POS = { x: 0, z: -1.55 } as const;

interface MusicInteractableAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

function createStageBannerTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 96);
    grad.addColorStop(0, "#1e1b4b");
    grad.addColorStop(0.5, "#7e22ce");
    grad.addColorStop(1, "#0f172a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 88);
    ctx.fillStyle = "#fef08a";
    ctx.font = "bold 38px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("♪ ឆាកតន្ត្រីរាំលេង ♪", 256, 48);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createLaptopWaveTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 256, 128);
    const colors = ["#38bdf8", "#a855f7", "#f472b6", "#facc15", "#34d399"];
    for (let i = 0; i < 20; i += 1) {
      const h = 24 + ((i * 37) % 72);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(14 + i * 11.5, 112 - h, 8, h);
    }
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DJ MIX LIVE", 128, 22);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMirrorBallTex(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 16) {
      for (let x = 0; x < 256; x += 16) {
        const bright = ((x * 7 + y * 13) % 5) * 18;
        const v = Math.min(255, 170 + bright);
        ctx.fillStyle = `rgb(${v}, ${Math.min(255, v + 8)}, 255)`;
        ctx.fillRect(x + 1, y + 1, 14, 14);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const _tmpColor = new THREE.Color();

/**
 * Animated Music & Nature Festival Stage (`music_nature_festival`):
 * Composes the complete Living Nature Sanctuary (10 giant swaying tree species, 6 waterside grass/reed/lotus/hyacinth systems,
 * 4 flowing water types, 7+ leaping fish species, 15+ articulated wildlife rigs, boat, bamboo raft, duck boat, bridge, pier, swing,
 * log bench, stepping stones, balls, fruit basket, fishing rod, lotus lanterns, mushrooms)
 * AND adds a vibrant animated Music & Dance Pavilion centerpiece:
 * - Walkable LED dance floor with 24 pulsing color-wave tiles & expanding beat ring
 * - Aluminum overhead truss arch with Khmer banner, sweeping colorful spotlights, string lights & spinning disco mirror ball
 * - DJ turntable & mixer console with spinning vinyl platters & waveform display
 * - Twin giant speaker towers with pumping subwoofer cones & dancing rainbow LED equalizer columns
 * - Interactive instruments: golden microphone stand, electric guitar, Khmer Roneat Ek xylophone with bouncing mallets, Skor Dai hand drum
 * - Floating 3D animated musical notes spiraling up from the stage
 * - Animated Musical Dancing Water Fountain with 16 beat-synced arcing water jets
 * - Rideable Musical Rocking Pony on brass carousel pedestal
 * - Extra dancing parrots on the truss arch, graceful white river swans & extra tropical clownfish/blue tang fish
 * - Every single object registered for perception, interaction, grabbing, playing, riding & touching!
 */
export function buildMusicNatureFestivalStage(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers
): MusicNatureFestivalController {
  // 1. Mount full living nature sanctuary (trees, grasses, water, fish, wildlife, boat, raft, duck boat, swing, props)
  const baseCtrl: LivingNatureSanctuaryController = buildLivingNatureSanctuaryStage(group, helpers);
  const { trackGeo, trackMat, trackTex } = helpers;
  const regTex = <T extends THREE.Texture>(t: T): T => (trackTex ? trackTex(t) : t);

  const stageAnchors: MusicInteractableAnchor[] = [];
  const partyBoostUntil = { value: -10 };
  const djBoostUntil = { value: -10 };
  const micGlowUntil = { value: -10 };
  const guitarBoostUntil = { value: -10 };
  const roneatBoostUntil = { value: -10 };
  const skorBoostUntil = { value: -10 };
  const fountainBoostUntil = { value: -10 };
  const ponyBoostUntil = { value: -10 };

  // Shared PBR materials
  const matDeckDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.35 }));
  const matTruss = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.32, metalness: 0.72 }));
  const matGold = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.78 }));
  const matCabinet = trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.62, metalness: 0.18 }));
  const matCone = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.25 }));
  const matWoodWarm = trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.52, metalness: 0.08 }));
  const matWoodLight = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.48, metalness: 0.05 }));
  const matWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38 }));
  const matRed = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.34, metalness: 0.2 }));
  const matStone = trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.76 }));
  const matWaterJet = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 })
  );

  // ---------------------------------------------------------------------------
  // 2. WALKABLE LED MUSIC & DANCE FLOOR (`ឆាករាំ LED តន្ត្រី`)
  // ---------------------------------------------------------------------------
  const danceStage = new THREE.Group();
  danceStage.position.set(MUSIC_STAGE_CENTER.x, 0, MUSIC_STAGE_CENTER.z);

  const stageBase = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(MUSIC_STAGE_CENTER.width + 0.34, MUSIC_STAGE_CENTER.topY, MUSIC_STAGE_CENTER.depth + 0.34)),
    matDeckDark
  );
  stageBase.position.y = MUSIC_STAGE_CENTER.topY * 0.5;
  stageBase.receiveShadow = true;
  stageBase.castShadow = true;
  danceStage.add(stageBase);

  // Golden border trim strips around dance floor
  const trimFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(MUSIC_STAGE_CENTER.width + 0.38, 0.035, 0.06)), matGold);
  trimFront.position.set(0, MUSIC_STAGE_CENTER.topY - 0.012, MUSIC_STAGE_CENTER.depth * 0.5 + 0.17);
  const trimBack = trimFront.clone();
  trimBack.position.z = -(MUSIC_STAGE_CENTER.depth * 0.5 + 0.17);
  const trimLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.035, MUSIC_STAGE_CENTER.depth + 0.38)), matGold);
  trimLeft.position.set(-(MUSIC_STAGE_CENTER.width * 0.5 + 0.17), MUSIC_STAGE_CENTER.topY - 0.012, 0);
  const trimRight = trimLeft.clone();
  trimRight.position.x = MUSIC_STAGE_CENTER.width * 0.5 + 0.17;
  danceStage.add(trimFront, trimBack, trimLeft, trimRight);

  // 24 animated LED tiles (6 cols × 4 rows) pulsing in rainbow waves
  const tileMats: Array<{ mat: THREE.MeshStandardMaterial; col: number; row: number }> = [];
  const tileGeo = trackGeo(new THREE.BoxGeometry(0.76, 0.02, 0.68));
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.75,
          roughness: 0.25,
          metalness: 0.15,
        })
      );
      const tile = new THREE.Mesh(tileGeo, mat);
      tile.position.set((col - 2.5) * 0.84, MUSIC_STAGE_CENTER.topY + 0.008, (row - 1.5) * 0.76);
      tile.receiveShadow = true;
      danceStage.add(tile);
      tileMats.push({ mat, col, row });
    }
  }

  // Front entrance wooden step ramp so characters walk seamlessly onto dance floor
  const ramp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.1, 0.055, 0.32)), matWoodLight);
  ramp.position.set(0, 0.028, MUSIC_STAGE_CENTER.depth * 0.5 + 0.26);
  ramp.receiveShadow = true;
  danceStage.add(ramp);

  // Expanding beat pulse ring right on the floor center
  const beatRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf472b6,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  const beatRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.32, 0.42, 32)), beatRingMat);
  beatRing.rotation.x = -Math.PI / 2;
  beatRing.position.set(0, MUSIC_STAGE_CENTER.topY + 0.022, 0.2);
  danceStage.add(beatRing);

  group.add(danceStage);
  stageAnchors.push({
    id: "mnf_dance_floor",
    labelKm: "ឆាករាំ LED តន្ត្រី",
    actionKm: "ឡើងរាំលេងលើឆាកភ្លើងតន្ត្រីចម្រុះពណ៌!",
    kind: "bridge",
    x: MUSIC_STAGE_CENTER.x,
    z: MUSIC_STAGE_CENTER.z + 0.2,
    radius: 2.35,
    onTrigger: (t) => {
      partyBoostUntil.value = t + 4.0;
    },
  });

  // ---------------------------------------------------------------------------
  // 3. OVERHEAD CONCERT TRUSS ARCH, BANNER, SPOTLIGHTS & DISCO MIRROR BALL
  // ---------------------------------------------------------------------------
  const trussGroup = new THREE.Group();
  const trussZ = -2.05;
  const trussHalfW = 2.95;
  const trussH = 3.75;

  for (const sx of [-trussHalfW, trussHalfW]) {
    const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.085, 0.1, trussH, 8)), matTruss);
    col.position.set(sx, trussH * 0.5, trussZ);
    col.castShadow = true;
    trussGroup.add(col);
    const foot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.12, 0.46)), matDeckDark);
    foot.position.set(sx, 0.06, trussZ);
    trussGroup.add(foot);
  }
  const topBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(trussHalfW * 2 + 0.35, 0.18, 0.18)), matTruss);
  topBar.position.set(0, trussH, trussZ);
  trussGroup.add(topBar);
  const sideBeamL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.12, 2.2)), matTruss);
  sideBeamL.position.set(-trussHalfW, trussH - 0.1, trussZ + 1.1);
  const sideBeamR = sideBeamL.clone();
  sideBeamR.position.x = trussHalfW;
  trussGroup.add(sideBeamL, sideBeamR);

  // Khmer stage banner across overhead truss
  const bannerTex = regTex(createStageBannerTex());
  const banner = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.5, 0.66)),
    trackMat(new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide }))
  );
  banner.position.set(0, trussH + 0.44, trussZ + 0.06);
  trussGroup.add(banner);

  // Overhead festive string lights connecting truss legs
  const bulbColors = [0xfacc15, 0xf472b6, 0x38bdf8, 0x34d399, 0xa855f7];
  const bulbGeo = trackGeo(new THREE.SphereGeometry(0.065, 7, 6));
  const stringBulbs: THREE.Mesh[] = [];
  for (let i = 0; i < 11; i += 1) {
    const u = i / 10;
    const bx = (u - 0.5) * trussHalfW * 1.9;
    const sag = Math.sin(u * Math.PI) * 0.28;
    const bulbMat = trackMat(new THREE.MeshBasicMaterial({ color: bulbColors[i % bulbColors.length] }));
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(bx, trussH - 0.18 - sag, trussZ + 1.85);
    trussGroup.add(bulb);
    stringBulbs.push(bulb);
  }

  // 4 Sweeping Stage Spotlight Heads + Translucent Light Cones
  const spotPivots: Array<{ pivot: THREE.Group; phase: number }> = [];
  const spotColors = [0x38bdf8, 0xf472b6, 0xfacc15, 0x34d399];
  for (let i = 0; i < 4; i += 1) {
    const sp = new THREE.Group();
    sp.position.set((i - 1.5) * 1.55, trussH - 0.14, trussZ + 0.15);
    const housing = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 0.24, 8)), matDeckDark);
    housing.rotation.x = Math.PI * 0.32;
    sp.add(housing);
    const coneMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: spotColors[i],
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const beam = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.75, 4.1, 14, 1, true)), coneMat);
    beam.position.set(0, -1.95, 0.92);
    beam.rotation.x = -0.44;
    sp.add(beam);
    trussGroup.add(sp);
    spotPivots.push({ pivot: sp, phase: i * 1.45 });
  }

  // Spinning faceted Disco Mirror Ball hung above dance floor
  const mirrorBallTex = regTex(createMirrorBallTex());
  const discoCable = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.72, 5)), matTruss);
  discoCable.position.set(0, trussH - 0.36, -0.55);
  const discoBall = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.28, 18, 14)),
    trackMat(new THREE.MeshStandardMaterial({ map: mirrorBallTex, metalness: 0.88, roughness: 0.18 }))
  );
  discoBall.position.set(0, trussH - 0.76, -0.55);
  trussGroup.add(discoCable, discoBall);

  group.add(trussGroup);
  stageAnchors.push({
    id: "mnf_disco_ball",
    labelKm: "បាល់កញ្ចក់ភ្លឺឆាក",
    actionKm: "បង្វិលបាល់កញ្ចក់បញ្ចេញភ្លើងរាំលេង!",
    kind: "bridge",
    x: 0,
    z: -0.55,
    radius: 0.85,
    onTrigger: (t) => {
      partyBoostUntil.value = t + 4.5;
    },
  });

  // ---------------------------------------------------------------------------
  // 4. DJ TURNTABLE & MIXER CONSOLE (`តុចាក់ភ្លេង DJ`)
  // ---------------------------------------------------------------------------
  const djGroup = new THREE.Group();
  djGroup.position.set(MUSIC_DJ_POS.x, MUSIC_STAGE_CENTER.topY, MUSIC_DJ_POS.z);

  const djCabinet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.78, 0.66)), matDeckDark);
  djCabinet.position.y = 0.39;
  djCabinet.castShadow = true;
  djGroup.add(djCabinet);

  const djTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.88, 0.06, 0.74)), matGold);
  djTop.position.y = 0.8;
  djGroup.add(djTop);

  // Dual spinning vinyl turntable platters
  const vinylDiscs: THREE.Group[] = [];
  for (const sx of [-0.52, 0.52]) {
    const platter = new THREE.Group();
    platter.position.set(sx, 0.84, 0.02);
    const disc = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.025, 18)), matCabinet);
    const label = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.028, 12)), sx < 0 ? matRed : trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })));
    const cueMark = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.032, 0.025)), matGold);
    cueMark.position.x = 0.1;
    platter.add(disc, label, cueMark);
    djGroup.add(platter);
    vinylDiscs.push(platter);
  }

  // Center mixer faders & glowing waveform laptop
  const mixerPad = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.03, 0.36)), matCabinet);
  mixerPad.position.set(0, 0.84, 0.04);
  djGroup.add(mixerPad);

  const laptopTex = regTex(createLaptopWaveTex());
  const laptopScreen = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.46, 0.26)),
    trackMat(new THREE.MeshBasicMaterial({ map: laptopTex, side: THREE.DoubleSide }))
  );
  laptopScreen.position.set(0, 1.0, -0.18);
  laptopScreen.rotation.x = -0.25;
  djGroup.add(laptopScreen);

  // Front LED strip bars across DJ booth
  const djFrontBars: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i += 1) {
    const bMat = trackMat(new THREE.MeshBasicMaterial({ color: bulbColors[i % bulbColors.length] }));
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.28, 0.03)), bMat);
    bar.position.set((i - 3.5) * 0.19, 0.38, 0.34);
    djGroup.add(bar);
    djFrontBars.push(bar);
  }

  group.add(djGroup);
  stageAnchors.push({
    id: "mnf_dj_booth",
    labelKm: "តុចាក់ភ្លេង DJ",
    actionKm: "ចាក់ភ្លេង DJ បង្កើនចង្វាក់រាំសប្បាយ!",
    kind: "bridge",
    x: MUSIC_DJ_POS.x,
    z: MUSIC_DJ_POS.z,
    radius: 1.15,
    onTrigger: (t) => {
      djBoostUntil.value = t + 4.5;
      partyBoostUntil.value = t + 4.5;
    },
  });

  // ---------------------------------------------------------------------------
  // 5. TWIN GIANT SPEAKER TOWERS, PULSING SUBWOOFERS & EQUALIZER BARS
  // ---------------------------------------------------------------------------
  const wooferCones: THREE.Mesh[] = [];
  const eqBars: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number; baseH: number }> = [];

  for (const side of [-1, 1] as const) {
    const sx = side * 2.95;
    const spk = new THREE.Group();
    spk.position.set(sx, 0, -1.55);
    spk.rotation.y = side * -0.24;

    const cab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 2.05, 0.68)), matCabinet);
    cab.position.y = 1.025;
    cab.castShadow = true;
    spk.add(cab);

    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.08, 0.72)), matGold);
    frame.position.y = 2.06;
    spk.add(frame);

    for (const wy of [0.5, 1.12, 1.68]) {
      const r = wy > 1.5 ? 0.16 : 0.27;
      const ring = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(r, 0.025, 6, 16)), matGold);
      ring.position.set(0, wy, 0.345);
      spk.add(ring);
      const cone = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(r * 0.88, r * 0.32, 0.08, 14)), matCone);
      cone.rotation.x = Math.PI / 2;
      cone.position.set(0, wy, 0.34);
      spk.add(cone);
      wooferCones.push(cone);
    }

    // 5-bar dancing rainbow equalizer column on outer edge of speaker
    for (let e = 0; e < 5; e += 1) {
      const eMat = trackMat(new THREE.MeshBasicMaterial({ color: bulbColors[(e + (side > 0 ? 2 : 0)) % bulbColors.length] }));
      const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.085, 0.42, 0.085)), eMat);
      bar.position.set(side * (0.56 + e * 0.015), 0.25 + e * 0.35, 0.12);
      spk.add(bar);
      eqBars.push({ mesh: bar, mat: eMat, phase: e * 0.8 + (side > 0 ? 1.5 : 0), baseH: 0.42 });
    }

    group.add(spk);
    stageAnchors.push({
      id: side < 0 ? "mnf_speaker_left" : "mnf_speaker_right",
      labelKm: "ធុងបាសយក្ស & រលកសំឡេង",
      actionKm: "ប៉ះធុងបាសលាន់ឮចង្វាក់ភ្លេងរាំ!",
      kind: "tree",
      x: sx,
      z: -1.55,
      radius: 0.85,
      onTrigger: (t) => {
        partyBoostUntil.value = t + 4.0;
      },
    });
  }

  // ---------------------------------------------------------------------------
  // 6. INTERACTIVE STAGE INSTRUMENTS (Mic, Guitar, Khmer Roneat Ek, Skor Dai)
  // ---------------------------------------------------------------------------
  // 6A. Golden Microphone Stand
  const micGroup = new THREE.Group();
  micGroup.position.set(-1.35, MUSIC_STAGE_CENTER.topY, -0.65);
  const micBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 12)), matDeckDark);
  micBase.position.y = 0.02;
  const micPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.022, 1.18, 7)), matTruss);
  micPole.position.y = 0.6;
  const micHeadMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.3, roughness: 0.22, metalness: 0.82 }));
  const micHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.075, 10, 8)), micHeadMat);
  micHead.position.set(0, 1.24, 0.04);
  micGroup.add(micBase, micPole, micHead);
  group.add(micGroup);
  stageAnchors.push({
    id: "mnf_microphone",
    labelKm: "មីក្រូហ្វូនច្រៀង",
    actionKm: "ចាប់មីក្រូហ្វូនច្រៀងបទរីករាយលើឆាក!",
    kind: "tree",
    x: -1.35,
    z: -0.65,
    radius: 0.55,
    onTrigger: (t) => {
      micGlowUntil.value = t + 3.5;
    },
  });

  // 6B. Electric Guitar on Stand
  const guitarGroup = new THREE.Group();
  guitarGroup.position.set(1.55, MUSIC_STAGE_CENTER.topY, -0.75);
  guitarGroup.rotation.y = -0.35;
  const gStand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.2, 0.04, 8)), matDeckDark);
  gStand.position.y = 0.02;
  const gPivot = new THREE.Group();
  gPivot.position.set(0, 0.06, 0);
  const gBodyLow = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 10, 8)), matRed);
  gBodyLow.scale.set(1.0, 1.05, 0.3);
  gBodyLow.position.y = 0.28;
  const gBodyTop = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 10, 8)), matRed);
  gBodyTop.scale.set(1.0, 0.9, 0.3);
  gBodyTop.position.y = 0.52;
  const gNeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, 0.62, 0.04)), matWoodLight);
  gNeck.position.y = 0.88;
  const gHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.11, 0.14, 0.045)), matGold);
  gHead.position.y = 1.24;
  gPivot.add(gBodyLow, gBodyTop, gNeck, gHead);
  guitarGroup.add(gStand, gPivot);
  group.add(guitarGroup);
  stageAnchors.push({
    id: "mnf_guitar",
    labelKm: "ហ្គីតាអគ្គិសនី",
    actionKm: "ចាប់ដេញហ្គីតាលេងភ្លេងរ៉ករីករាយ!",
    kind: "tree",
    x: 1.55,
    z: -0.75,
    radius: 0.62,
    onTrigger: (t) => {
      guitarBoostUntil.value = t + 3.5;
    },
  });

  // 6C. Khmer Traditional Roneat Ek Xylophone (`រនាតឯកខ្មែរ`)
  const roneatGroup = new THREE.Group();
  roneatGroup.position.set(-1.85, MUSIC_STAGE_CENTER.topY, 0.55);
  roneatGroup.rotation.y = 0.38;
  const rPedestal = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.22, 0.28)), matWoodWarm);
  rPedestal.position.y = 0.11;
  const rBoat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.18, 0.34)), matGold);
  rBoat.position.y = 0.3;
  roneatGroup.add(rPedestal, rBoat);
  for (let i = 0; i < 9; i += 1) {
    const u = i - 4;
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.04, 0.28 - Math.abs(u) * 0.015)), matWoodLight);
    bar.position.set(u * 0.115, 0.42 + Math.abs(u) * 0.016, 0);
    roneatGroup.add(bar);
  }
  const malletL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6)), matWhite);
  malletL.rotation.x = Math.PI * 0.42;
  malletL.position.set(-0.22, 0.56, 0.12);
  const malletR = malletL.clone();
  malletR.position.set(0.22, 0.56, 0.12);
  roneatGroup.add(malletL, malletR);
  group.add(roneatGroup);
  stageAnchors.push({
    id: "mnf_roneat_ek",
    labelKm: "រនាតឯកខ្មែរ",
    actionKm: "ចាប់គោះរនាតឯកលេងភ្លេងពិណពាទ្យ!",
    kind: "tree",
    x: -1.85,
    z: 0.55,
    radius: 0.72,
    onTrigger: (t) => {
      roneatBoostUntil.value = t + 3.5;
    },
  });

  // 6D. Khmer Skor Dai Hand Drum (`ស្គរដៃរាំវង់`)
  const skorGroup = new THREE.Group();
  skorGroup.position.set(1.95, MUSIC_STAGE_CENTER.topY, 0.55);
  const skorBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.26, 0.16, 0.52, 12)), matWoodWarm);
  skorBody.position.y = 0.26;
  const skorHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.265, 0.265, 0.035, 12)), matWhite);
  skorHead.position.y = 0.52;
  const skorRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.265, 0.02, 6, 14)), matGold);
  skorRim.rotation.x = Math.PI / 2;
  skorRim.position.y = 0.53;
  skorGroup.add(skorBody, skorHead, skorRim);
  group.add(skorGroup);
  stageAnchors.push({
    id: "mnf_skor_dai",
    labelKm: "ស្គរដៃរាំវង់",
    actionKm: "ទះស្គរដៃរាំវង់លេងចង្វាក់ខ្មែរ!",
    kind: "tree",
    x: 1.95,
    z: 0.55,
    radius: 0.65,
    onTrigger: (t) => {
      skorBoostUntil.value = t + 3.5;
    },
  });

  // ---------------------------------------------------------------------------
  // 7. FLOATING ANIMATED 3D MUSICAL NOTES (`កំណត់ចំណាំតន្ត្រីហោះ`)
  // ---------------------------------------------------------------------------
  const noteEntries: Array<{ mesh: THREE.Group; baseX: number; baseY: number; baseZ: number; phase: number; speed: number }> = [];
  for (let i = 0; i < 10; i += 1) {
    const ng = new THREE.Group();
    const nMat = trackMat(new THREE.MeshBasicMaterial({ color: bulbColors[i % bulbColors.length] }));
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 7)), nMat);
    head.scale.set(1.25, 0.85, 0.7);
    const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 5)), nMat);
    stem.position.set(0.085, 0.16, 0);
    const flag = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.045, 0.03)), nMat);
    flag.position.set(0.145, 0.31, 0);
    flag.rotation.z = -0.35;
    ng.add(head, stem, flag);
    const bx = i % 2 === 0 ? -2.7 + (i % 3) * 0.45 : 2.7 - (i % 3) * 0.45;
    const bz = -1.35 + (i % 4) * 0.52;
    const by = 1.65 + (i % 3) * 0.55;
    ng.position.set(bx, by, bz);
    group.add(ng);
    noteEntries.push({ mesh: ng, baseX: bx, baseY: by, baseZ: bz, phase: i * 0.72, speed: 0.72 + (i % 3) * 0.22 });
  }

  // ---------------------------------------------------------------------------
  // 8. MUSICAL DANCING WATER FOUNTAIN (`ទឹកបាញ់តន្ត្រី`)
  // ---------------------------------------------------------------------------
  const fGroup = new THREE.Group();
  fGroup.position.set(MUSIC_FOUNTAIN_POS.x, 0, MUSIC_FOUNTAIN_POS.z);
  const fBasin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.88, 0.96, 0.26, 20)), matStone);
  fBasin.position.y = 0.13;
  fBasin.castShadow = true;
  fBasin.receiveShadow = true;
  const fWater = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.8, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.14, metalness: 0.22 }))
  );
  fWater.rotation.x = -Math.PI / 2;
  fWater.position.y = 0.265;
  const fTier = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.18, 0.48, 12)), matStone);
  fTier.position.y = 0.42;
  fGroup.add(fBasin, fWater, fTier);

  const jetDrops: Array<{ mesh: THREE.Mesh; angle: number; phase: number; center: boolean }> = [];
  const jetGeo = trackGeo(new THREE.SphereGeometry(0.055, 6, 5));
  for (let i = 0; i < 16; i += 1) {
    const drop = new THREE.Mesh(jetGeo, matWaterJet);
    fGroup.add(drop);
    jetDrops.push({ mesh: drop, angle: (i / 12) * Math.PI * 2, phase: (i % 4) * 0.25, center: i >= 12 });
  }
  group.add(fGroup);
  stageAnchors.push({
    id: "mnf_music_fountain",
    labelKm: "ទឹកបាញ់តន្ត្រី",
    actionKm: "ប៉ះទឹកបាញ់តន្ត្រីបាញ់ខ្ពស់តាមចង្វាក់ភ្លេង!",
    kind: "water",
    x: MUSIC_FOUNTAIN_POS.x,
    z: MUSIC_FOUNTAIN_POS.z,
    radius: 1.05,
    onTrigger: (t) => {
      fountainBoostUntil.value = t + 4.0;
    },
  });

  // ---------------------------------------------------------------------------
  // 9. RIDEABLE MUSICAL ROCKING PONY (`សេះយោលតន្ត្រី`)
  // ---------------------------------------------------------------------------
  const ponyBase = new THREE.Group();
  ponyBase.position.set(MUSIC_PONY_POS.x, 0, MUSIC_PONY_POS.z);
  ponyBase.rotation.y = -0.65;
  const ped = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.56, 0.62, 0.1, 16)), matGold);
  ped.position.y = 0.05;
  const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 1.45, 8)), matGold);
  pole.position.set(0, 0.78, 0);
  ponyBase.add(ped, pole);

  const ponyPivot = new THREE.Group();
  ponyPivot.position.set(0, 0.56, 0);
  const pBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 12, 10)), matWhite);
  pBody.scale.set(0.85, 0.82, 1.55);
  const pSaddle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.08, 0.34)), matRed);
  pSaddle.position.set(0, 0.21, 0);
  const pNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.15, 0.42, 8)), matWhite);
  pNeck.position.set(0, 0.28, 0.36);
  pNeck.rotation.x = 0.38;
  const pHead = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.2, 0.34)), matWhite);
  pHead.position.set(0, 0.48, 0.5);
  const pMane = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.34, 0.12)), matGold);
  pMane.position.set(0, 0.4, 0.28);
  const pTail = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.09, 0.38, 6)), matGold);
  pTail.position.set(0, 0.02, -0.46);
  pTail.rotation.x = -0.5;
  ponyPivot.add(pBody, pSaddle, pNeck, pHead, pMane, pTail);
  ponyBase.add(ponyPivot);
  group.add(ponyBase);
  stageAnchors.push({
    id: "mnf_music_pony",
    labelKm: "សេះយោលតន្ត្រី",
    actionKm: "ឡើងជិះសេះយោលតន្ត្រីលោតតាមភ្លេង!",
    kind: "boat",
    x: MUSIC_PONY_POS.x,
    z: MUSIC_PONY_POS.z,
    radius: 0.9,
    onTrigger: (t) => {
      ponyBoostUntil.value = t + 4.0;
    },
  });

  // ---------------------------------------------------------------------------
  // 10. EXTRA DANCING PARROTS, GRACEFUL WHITE SWANS & TROPICAL FISH
  // ---------------------------------------------------------------------------
  const parrotNodes: Array<{ root: THREE.Group; wingL: THREE.Mesh; wingR: THREE.Mesh; baseY: number; reactUntil: number }> = [];
  const matParrotGreen = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 }));
  const matParrotRed = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }));
  ([-2.75, 2.75] as const).forEach((px, idx) => {
    const pg = new THREE.Group();
    pg.position.set(px, trussH + 0.12, trussZ);
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 8, 7)), idx === 0 ? matParrotGreen : matParrotRed);
    body.scale.set(0.85, 1.1, 1.1);
    const beak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.045, 0.12, 5)), matGold);
    beak.rotation.x = Math.PI * 0.5;
    beak.position.set(0, 0.04, 0.15);
    const wl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.03, 0.12)), matGold);
    wl.position.set(-0.16, 0.02, 0);
    const wr = wl.clone();
    wr.position.x = 0.16;
    pg.add(body, beak, wl, wr);
    group.add(pg);
    const pe = { root: pg, wingL: wl, wingR: wr, baseY: trussH + 0.12, reactUntil: -10 };
    parrotNodes.push(pe);
    stageAnchors.push({
      id: `mnf_parrot_${idx}`,
      labelKm: "សេកចម្រុះពណ៌រាំតន្ត្រី",
      actionKm: "សេកទះស្លាបរាំតាមចង្វាក់ភ្លេង!",
      kind: "wildlife",
      x: px,
      z: trussZ,
      radius: 0.85,
      onTrigger: (t) => {
        pe.reactUntil = t + 3.0;
      },
    });
  });

  // Two graceful White Swans gliding on river & lotus pond
  const swanEntries: Array<{ root: THREE.Group; zone: "river" | "pond"; phase: number; speed: number; reactUntil: number }> = [];
  for (let i = 0; i < 2; i += 1) {
    const sg = new THREE.Group();
    const sBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.22, 10, 8)), matWhite);
    sBody.scale.set(0.85, 0.65, 1.4);
    sBody.position.y = 0.12;
    const sNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.05, 0.36, 7)), matWhite);
    sNeck.position.set(0, 0.3, 0.24);
    sNeck.rotation.x = 0.18;
    const sHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.068, 8, 7)), matWhite);
    sHead.position.set(0, 0.48, 0.3);
    const sBeak = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.025, 0.1, 5)), trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })));
    sBeak.rotation.x = Math.PI * 0.5;
    sBeak.position.set(0, 0.46, 0.38);
    sg.add(sBody, sNeck, sHead, sBeak);
    group.add(sg);
    const zone: "river" | "pond" = i === 0 ? "river" : "pond";
    const se = { root: sg, zone, phase: i * 2.2, speed: i === 0 ? 0.42 : 0.65, reactUntil: -10 };
    swanEntries.push(se);
    stageAnchors.push({
      id: `mnf_swan_${i}`,
      labelKm: "សត្វហង្សសលើទឹក",
      actionKm: "ហង្សសហែលទឹករាំលេងយ៉ាងស្រស់ស្អាត!",
      kind: "wildlife",
      x: zone === "pond" ? LIVING_NATURE_POND_CENTER.x : -1.5,
      z: zone === "pond" ? LIVING_NATURE_POND_CENTER.z : getLivingNatureRiverCenterZ(-1.5),
      radius: 0.8,
      onTrigger: (t) => {
        se.reactUntil = t + 2.5;
      },
    });
  }

  // Extra Tropical Clownfish & Blue Tang fish swimming smoothly in river
  const extraFish: Array<{ root: THREE.Group; tail: THREE.Object3D; baseX: number; laneZ: number; dir: 1 | -1; speed: number; leapPhase: number }> = [];
  const fishSpecs: ReadonlyArray<[number, number, number, number, 1 | -1, number]> = [
    [0xf97316, 0xffffff, -5.0, -0.6, 1, 0.4],
    [0x2563eb, 0xfacc15, 3.0, 0.65, -1, 1.9],
    [0xec4899, 0xfef08a, 7.0, -0.2, -1, 3.1],
  ];
  fishSpecs.forEach(([bodyHex, stripeHex, bx, laneZ, dir, phase]) => {
    const fg = new THREE.Group();
    const bMat = trackMat(new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.28, metalness: 0.2 }));
    const sMat = trackMat(new THREE.MeshStandardMaterial({ color: stripeHex, roughness: 0.3 }));
    const body = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 9, 7)), bMat);
    body.scale.set(0.6, 0.85, 1.7);
    const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.22, 0.08)), sMat);
    const tailPivot = new THREE.Group();
    tailPivot.position.z = -0.24;
    const tail = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.2, 4)), bMat);
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.09;
    tail.scale.set(0.32, 1, 1);
    tailPivot.add(tail);
    fg.add(body, stripe, tailPivot);
    group.add(fg);
    extraFish.push({ root: fg, tail: tailPivot, baseX: bx, laneZ, dir, speed: 1.05 + phase * 0.12, leapPhase: phase });
  });

  // ---------------------------------------------------------------------------
  // 12. FULL KHMER & MODERN ANIMATED MUSICAL INSTRUMENTS ENSEMBLE (16 instruments)
  // ---------------------------------------------------------------------------
  const instrumentsCtrl = buildMusicInstrumentsEnsemble(group, helpers, stageAnchors);

  // ---------------------------------------------------------------------------
  // INTERACTION & PROXIMITY
  // ---------------------------------------------------------------------------
  const interactAtWorldPoint = (
    worldX: number,
    worldZ: number,
    timeSec: number
  ): StageInteractiveHit | null => {
    let best: MusicInteractableAnchor | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < stageAnchors.length; i += 1) {
      const a = stageAnchors[i];
      const d = Math.hypot(worldX - a.x, worldZ - a.z);
      if (d <= a.radius && d < bestDist) {
        best = a;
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

  let lastProxSec = -1;
  const updateProximity = (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ): void => {
    baseCtrl.updateProximity(humans, wallTimeSec);
    instrumentsCtrl.updateProximity(humans, wallTimeSec);
    if (humans.length === 0 || wallTimeSec - lastProxSec < 0.2) return;
    lastProxSec = wallTimeSec;
    for (let i = 0; i < humans.length; i += 1) {
      const h = humans[i];
      // Characters stepping onto dance floor keep the music & lights energized!
      if (
        Math.abs(h.x - MUSIC_STAGE_CENTER.x) < MUSIC_STAGE_CENTER.width * 0.55 &&
        Math.abs(h.z - MUSIC_STAGE_CENTER.z) < MUSIC_STAGE_CENTER.depth * 0.55
      ) {
        partyBoostUntil.value = wallTimeSec + 1.5;
      }
      if (Math.hypot(h.x - MUSIC_DJ_POS.x, h.z - MUSIC_DJ_POS.z) < 1.25) djBoostUntil.value = wallTimeSec + 1.5;
      if (Math.hypot(h.x + 1.35, h.z + 0.65) < 0.85) micGlowUntil.value = wallTimeSec + 1.5;
      if (Math.hypot(h.x - 1.55, h.z + 0.75) < 0.9) guitarBoostUntil.value = wallTimeSec + 1.5;
      if (Math.hypot(h.x + 1.85, h.z - 0.55) < 0.95) roneatBoostUntil.value = wallTimeSec + 1.5;
      if (Math.hypot(h.x - 1.95, h.z - 0.55) < 0.9) skorBoostUntil.value = wallTimeSec + 1.5;
      if (Math.hypot(h.x - MUSIC_FOUNTAIN_POS.x, h.z - MUSIC_FOUNTAIN_POS.z) < 1.45) fountainBoostUntil.value = wallTimeSec + 1.5;
      if (Math.hypot(h.x - MUSIC_PONY_POS.x, h.z - MUSIC_PONY_POS.z) < 1.15) ponyBoostUntil.value = wallTimeSec + 1.5;
    }
  };

  // ---------------------------------------------------------------------------
  // ANIMATION LOOP (zero GC allocations)
  // ---------------------------------------------------------------------------
  const update = (timeSec: number): void => {
    baseCtrl.update(timeSec);

    const partyMult = timeSec < partyBoostUntil.value ? 1.85 : 1.0;
    const beat = 0.5 + 0.5 * Math.sin(timeSec * 6.2 * partyMult);

    // 1. LED Dance floor rainbow wave tiles
    for (let i = 0; i < tileMats.length; i += 1) {
      const t = tileMats[i];
      const wave = Math.sin(timeSec * 2.8 * partyMult + t.col * 0.65 + t.row * 0.55);
      const hue = (timeSec * 0.14 * partyMult + t.col * 0.08 + t.row * 0.06) % 1;
      _tmpColor.setHSL(hue, 0.9, 0.52 + wave * 0.12);
      t.mat.color.copy(_tmpColor);
      t.mat.emissive.copy(_tmpColor);
      t.mat.emissiveIntensity = 0.55 + (wave * 0.5 + 0.5) * 0.72 * partyMult;
    }

    // Beat pulse ring on dance floor
    const brPhase = (timeSec * 0.85 * partyMult) % 1;
    beatRing.scale.setScalar(0.55 + brPhase * 3.8);
    beatRingMat.opacity = (1 - brPhase) * 0.55;

    // 2. Sweeping overhead spotlights, disco mirror ball & string bulbs
    for (let i = 0; i < spotPivots.length; i += 1) {
      const sp = spotPivots[i];
      sp.pivot.rotation.y = Math.sin(timeSec * 1.15 * partyMult + sp.phase) * 0.52;
      sp.pivot.rotation.z = Math.cos(timeSec * 0.9 * partyMult + sp.phase) * 0.24;
    }
    discoBall.rotation.y = timeSec * (1.25 * partyMult);
    for (let i = 0; i < stringBulbs.length; i += 1) {
      const pulse = 0.85 + 0.35 * Math.sin(timeSec * 4.5 * partyMult + i * 0.7);
      stringBulbs[i].scale.setScalar(pulse);
    }

    // 3. DJ vinyl platters & front equalizer strip
    const djSpin = timeSec < djBoostUntil.value ? 5.2 : 2.1;
    vinylDiscs[0].rotation.y = timeSec * djSpin;
    vinylDiscs[1].rotation.y = -timeSec * (djSpin * 0.92);
    for (let i = 0; i < djFrontBars.length; i += 1) {
      const h = 0.35 + 0.95 * (0.5 + 0.5 * Math.sin(timeSec * 7.5 * partyMult + i * 0.85));
      djFrontBars[i].scale.y = h;
    }

    // 4. Giant Speaker subwoofers & equalizer columns
    const pump = 1 + beat * 0.22 * partyMult;
    for (let i = 0; i < wooferCones.length; i += 1) {
      wooferCones[i].scale.set(pump, 1, pump);
    }
    for (let i = 0; i < eqBars.length; i += 1) {
      const eb = eqBars[i];
      eb.mesh.scale.x = 0.55 + 1.15 * (0.5 + 0.5 * Math.sin(timeSec * 8.2 * partyMult + eb.phase));
    }

    // 5. Stage Instruments (Mic, Guitar, Khmer Roneat Ek, Skor Dai)
    const micActive = timeSec < micGlowUntil.value;
    micHeadMat.emissiveIntensity = micActive ? 1.35 : 0.35 + beat * 0.25;
    micGroup.rotation.z = micActive ? Math.sin(timeSec * 12) * 0.08 : 0;

    const gActive = timeSec < guitarBoostUntil.value;
    gPivot.rotation.z = gActive ? Math.sin(timeSec * 16) * 0.14 : Math.sin(timeSec * 1.8) * 0.025;

    const rActive = timeSec < roneatBoostUntil.value;
    const rSpeed = rActive ? 14 : 4.2;
    malletL.position.y = 0.56 + Math.abs(Math.sin(timeSec * rSpeed)) * 0.1;
    malletR.position.y = 0.56 + Math.abs(Math.cos(timeSec * rSpeed)) * 0.1;

    const sActive = timeSec < skorBoostUntil.value;
    skorGroup.scale.setScalar(sActive ? 1 + Math.abs(Math.sin(timeSec * 15)) * 0.14 : 1 + beat * 0.025);

    // 5b. Full 16-instrument Khmer & modern orchestra animations
    instrumentsCtrl.update(timeSec, partyMult);

    // 6. Floating 3D Musical Notes spiraling upward
    for (let i = 0; i < noteEntries.length; i += 1) {
      const ne = noteEntries[i];
      const u = (timeSec * 0.35 * ne.speed * partyMult + ne.phase) % 1;
      ne.mesh.position.set(
        ne.baseX + Math.sin(timeSec * 1.8 + ne.phase) * 0.35,
        ne.baseY + u * 2.1,
        ne.baseZ + Math.cos(timeSec * 1.4 + ne.phase) * 0.28
      );
      ne.mesh.rotation.y = timeSec * 1.6 + ne.phase;
    }

    // 7. Musical Dancing Water Fountain arcing jets
    const fMult = timeSec < fountainBoostUntil.value ? 1.55 : 1.0;
    for (let i = 0; i < jetDrops.length; i += 1) {
      const jd = jetDrops[i];
      const u = (timeSec * 1.15 * fMult + jd.phase) % 1;
      if (jd.center) {
        jd.mesh.position.set(
          Math.sin(i * 2.1 + timeSec) * 0.08,
          0.66 + Math.sin(u * Math.PI) * 0.92 * fMult,
          Math.cos(i * 2.1 + timeSec) * 0.08
        );
      } else {
        const rad = 0.18 + u * 0.58;
        const arcH = 0.58 + Math.sin(u * Math.PI) * (0.58 + beat * 0.35) * fMult;
        jd.mesh.position.set(Math.cos(jd.angle) * rad, arcH, Math.sin(jd.angle) * rad);
      }
    }

    // 8. Rideable Musical Rocking Pony
    const pMult = timeSec < ponyBoostUntil.value ? 2.1 : 1.0;
    ponyPivot.position.y = 0.56 + Math.sin(timeSec * 3.1 * pMult) * 0.11;
    ponyPivot.rotation.x = Math.sin(timeSec * 2.6 * pMult) * 0.14;

    // 9. Extra dancing parrots on truss
    for (let i = 0; i < parrotNodes.length; i += 1) {
      const p = parrotNodes[i];
      const pr = timeSec < p.reactUntil ? 1.8 : 1.0;
      const flap = Math.sin(timeSec * 10 * pr + i) * 0.42;
      p.wingL.rotation.z = flap;
      p.wingR.rotation.z = -flap;
      p.root.position.y = p.baseY + Math.abs(Math.sin(timeSec * 4.2 * pr + i)) * 0.09;
    }

    // 10. Graceful White Swans gliding on river & lotus pond
    for (let i = 0; i < swanEntries.length; i += 1) {
      const sw = swanEntries[i];
      const sBoost = timeSec < sw.reactUntil ? 1.65 : 1.0;
      const ang = timeSec * sw.speed * sBoost + sw.phase;
      if (sw.zone === "river") {
        const x = Math.sin(ang) * 4.6;
        const z = getLivingNatureRiverCenterZ(x) + Math.cos(ang * 2) * 0.45;
        sw.root.position.set(x, -0.02 + Math.sin(timeSec * 2 + i) * 0.015, z);
        sw.root.rotation.y = Math.atan2(Math.cos(ang) * 4.6, -Math.sin(ang * 2) * 0.9);
      } else {
        const x = LIVING_NATURE_POND_CENTER.x + Math.cos(ang) * 0.95;
        const z = LIVING_NATURE_POND_CENTER.z + Math.sin(ang) * 0.56;
        sw.root.position.set(x, LIVING_NATURE_POND_CENTER.surfaceY - 0.01, z);
        sw.root.rotation.y = Math.atan2(-Math.sin(ang) * 0.95, Math.cos(ang) * 0.56);
      }
    }

    // 11. Extra colorful tropical fish swimming & leaping in river
    for (let i = 0; i < extraFish.length; i += 1) {
      const f = extraFish[i];
      const travel = ((timeSec * f.speed + f.baseX + 11) % 22) - 11;
      const fx = f.dir === 1 ? travel : -travel;
      const fz = getLivingNatureRiverCenterZ(fx) + f.laneZ + Math.sin(timeSec * 2.1 + i) * 0.14;
      const mod = (timeSec + f.leapPhase) % 5.2;
      const leapU = mod < 0.85 ? mod / 0.85 : -1;
      if (leapU >= 0) {
        f.root.position.set(fx, -0.04 + Math.sin(leapU * Math.PI) * 0.86, fz);
        f.root.rotation.x = -Math.cos(leapU * Math.PI) * 0.78;
      } else {
        f.root.position.set(fx, -0.04 + Math.sin(timeSec * 3.4 + i) * 0.02, fz);
        f.root.rotation.x = 0;
      }
      f.root.rotation.y = f.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      f.tail.rotation.y = Math.sin(timeSec * 12 + i) * 0.36;
    }
  };

  const dispose = (): void => {
    baseCtrl.dispose();
  };

  return { update, updateProximity, interactAtWorldPoint, dispose };
}
