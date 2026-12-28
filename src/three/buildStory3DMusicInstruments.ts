import * as THREE from "three";
import type { KhmerMarketStageHelpers } from "./buildStory3DKhmerMarketStage";
import type { StageInteractiveHit } from "./buildStory3DRiverCourtyardStage";

export interface MusicInstrumentAnchor {
  id: string;
  labelKm: string;
  actionKm: string;
  kind: StageInteractiveHit["kind"];
  x: number;
  z: number;
  radius: number;
  onTrigger: (timeSec: number) => void;
}

export interface MusicInstrumentsEnsembleController {
  update: (timeSec: number, partyMult: number) => void;
  updateProximity: (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ) => void;
}

/**
 * Builds 21 lively animated 3D traditional Khmer & modern concert musical instruments
 * around the `music_nature_festival` LED dance floor, leaving the center floor
 * (`x ∈ [-1.05, 1.05], z ∈ [-0.95, 1.3]`) and front entrance wide open for dancing!
 */
export function buildMusicInstrumentsEnsemble(
  group: THREE.Group,
  helpers: KhmerMarketStageHelpers,
  anchors: MusicInstrumentAnchor[]
): MusicInstrumentsEnsembleController {
  const { trackGeo, trackMat } = helpers;

  const matWoodDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c2d16, roughness: 0.62, metalness: 0.06 }));
  const matWoodWarm = trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.54, metalness: 0.06 }));
  const matWoodLight = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.46, metalness: 0.05 }));
  const matBamboo = trackMat(new THREE.MeshStandardMaterial({ color: 0xd6b86d, roughness: 0.58 }));
  const matGold = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.24, metalness: 0.84 }));
  const matBrass = trackMat(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.28, metalness: 0.82 }));
  const matSilver = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.86 }));
  const matBlack = trackMat(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.44, metalness: 0.25 }));
  const matWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
  const matRed = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.34, metalness: 0.22 }));
  const matBlue = trackMat(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.34, metalness: 0.28 }));
  const matCyan = trackMat(new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.36 }));
  const matPink = trackMat(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.36 }));
  const matSkin = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 }));

  // Per-instrument reactive boost timers
  const boosts = new Map<string, number>();
  const boost = (id: string, until: number) => {
    boosts.set(id, until);
  };
  const isBoosted = (id: string, t: number) => (boosts.get(id) ?? -10) > t;

  const proxZones: Array<{ id: string; x: number; z: number; r: number }> = [];
  const register = (
    id: string,
    labelKm: string,
    actionKm: string,
    x: number,
    z: number,
    radius: number
  ) => {
    proxZones.push({ id, x, z, r: radius + 0.55 });
    anchors.push({
      id,
      labelKm,
      actionKm,
      kind: "tree",
      x,
      z,
      radius,
      onTrigger: (t) => boost(id, t + 4.0),
    });
  };

  // ---------------------------------------------------------------------------
  // 1. គងវង់ធំ (Kong Vong Thom — Circular Khmer Gong Chime)
  // ---------------------------------------------------------------------------
  const kongGroup = new THREE.Group();
  kongGroup.position.set(-2.35, 0.09, -0.35);
  kongGroup.rotation.y = 0.62;
  const kongRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.46, 0.045, 7, 22, Math.PI * 1.45)), matWoodWarm);
  kongRing.rotation.x = Math.PI / 2;
  kongRing.rotation.z = -Math.PI * 0.22;
  kongRing.position.y = 0.32;
  kongGroup.add(kongRing);
  const gongNodes: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i += 1) {
    const a = -0.3 + (i / 8) * (Math.PI * 1.38);
    const gong = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.075, 0.035, 10)), matGold);
    gong.position.set(Math.cos(a) * 0.45, 0.35, Math.sin(a) * 0.45);
    kongGroup.add(gong);
    gongNodes.push(gong);
  }
  const kongLegGeo = trackGeo(new THREE.CylinderGeometry(0.025, 0.032, 0.32, 6));
  for (const [lx, lz] of [[-0.4, 0.2], [0.4, 0.2], [0, -0.45]] as const) {
    const leg = new THREE.Mesh(kongLegGeo, matWoodDark);
    leg.position.set(lx, 0.16, lz);
    kongGroup.add(leg);
  }
  group.add(kongGroup);
  register("mnf_kong_vong", "គងវង់ធំខ្មែរ", "គោះគងវង់ធំលេងភ្លេងពិណពាទ្យរណ្ដំ!", -2.35, -0.35, 0.68);

  // ---------------------------------------------------------------------------
  // 2. រនាតធំ (Roneat Thung — Deep Bass Bamboo Xylophone)
  // ---------------------------------------------------------------------------
  const rtGroup = new THREE.Group();
  rtGroup.position.set(-1.35, 0.09, 1.05);
  rtGroup.rotation.y = 0.18;
  const rtBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.24, 0.34)), matWoodDark);
  rtBase.position.y = 0.12;
  rtGroup.add(rtBase);
  for (let i = 0; i < 8; i += 1) {
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.088, 0.042, 0.28)), matBamboo);
    bar.position.set((i - 3.5) * 0.105, 0.28, 0);
    rtGroup.add(bar);
  }
  const rtMalletL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.32, 6)), matRed);
  rtMalletL.rotation.x = Math.PI * 0.44;
  rtMalletL.position.set(-0.22, 0.4, 0.1);
  const rtMalletR = rtMalletL.clone();
  rtMalletR.position.set(0.22, 0.4, 0.1);
  rtGroup.add(rtMalletL, rtMalletR);
  group.add(rtGroup);
  register("mnf_roneat_thung", "រនាតធំខ្មែរ", "គោះរនាតធំបញ្ចេញសំឡេងបាសធ្ងន់ពីរោះ!", -1.35, 1.05, 0.62);

  // ---------------------------------------------------------------------------
  // 3. តាខេ (Takhe — Khmer Crocodile 3-String Floor Zither)
  // ---------------------------------------------------------------------------
  const takheGroup = new THREE.Group();
  takheGroup.position.set(1.25, 0.09, 1.05);
  takheGroup.rotation.y = -0.22;
  const tkBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.06, 0.11, 0.24)), matWoodWarm);
  tkBody.position.y = 0.15;
  const tkHead = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.14, 9, 7)), matGold);
  tkHead.scale.set(1.1, 0.72, 1.15);
  tkHead.position.set(-0.5, 0.16, 0);
  const tkTail = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.3, 6)), matWoodDark);
  tkTail.rotation.z = -Math.PI / 2;
  tkTail.position.set(0.64, 0.15, 0);
  takheGroup.add(tkBody, tkHead, tkTail);
  for (let i = 0; i < 4; i += 1) {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.02, 0.12, 6)), matWoodDark);
    leg.position.set(i < 2 ? -0.36 : 0.36, 0.06, i % 2 === 0 ? -0.08 : 0.08);
    takheGroup.add(leg);
  }
  const tkPick = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.032, 6, 5)), matRed);
  tkPick.position.set(0, 0.24, 0);
  takheGroup.add(tkPick);
  group.add(takheGroup);
  register("mnf_takhe", "តាខេខ្មែរ", "ដេញខ្សែតាខេបញ្ចេញសំនៀងមហោរីផ្អែមល្ហែម!", 1.25, 1.05, 0.62);

  // ---------------------------------------------------------------------------
  // 4. ទ្រអ៊ូ & ទ្រសោ (Tro Ou & Tro Sau — Khmer Two-String Fiddles)
  // ---------------------------------------------------------------------------
  const troGroup = new THREE.Group();
  troGroup.position.set(-3.85, 0, -0.55);
  troGroup.rotation.y = 0.52;
  const troStand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.06, 0.3)), matWoodDark);
  troStand.position.y = 0.03;
  troGroup.add(troStand);
  const troBows: THREE.Mesh[] = [];
  ([-0.16, 0.16] as const).forEach((ox, idx) => {
    const bowl = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 9, 8)), idx === 0 ? matWoodDark : matBamboo);
    bowl.position.set(ox, 0.26, 0);
    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.018, 0.72, 6)), matWoodWarm);
    neck.position.set(ox, 0.62, 0);
    const bow = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.58, 5)), matWhite);
    bow.rotation.z = Math.PI / 2 - 0.15;
    bow.position.set(ox, 0.32, 0.11);
    troGroup.add(bowl, neck, bow);
    troBows.push(bow);
  });
  group.add(troGroup);
  register("mnf_tro", "ទ្រអ៊ូ & ទ្រសោ", "កូតទ្រអ៊ូ-ទ្រសោបញ្ចេញសំនៀងស្រទន់អណ្ដែតអណ្ដូង!", -3.85, -0.55, 0.68);

  // ---------------------------------------------------------------------------
  // 5. ឃឹម (Khim — Khmer Hammered Dulcimer)
  // ---------------------------------------------------------------------------
  const khimGroup = new THREE.Group();
  khimGroup.position.set(-0.95, 0, 2.25);
  khimGroup.rotation.y = 0.25;
  const kLeg = trackGeo(new THREE.CylinderGeometry(0.025, 0.02, 0.45, 6));
  for (const [lx, lz] of [[-0.36, -0.14], [0.36, -0.14], [-0.36, 0.14], [0.36, 0.14]] as const) {
    const l = new THREE.Mesh(kLeg, matWoodDark);
    l.position.set(lx, 0.22, lz);
    khimGroup.add(l);
  }
  const kBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.1, 0.44)), matWoodWarm);
  kBox.position.y = 0.48;
  const kBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.02, 0.36)), matGold);
  kBoard.position.y = 0.54;
  const kStickL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 5)), matBamboo);
  kStickL.rotation.x = Math.PI * 0.42;
  kStickL.position.set(-0.18, 0.62, 0.08);
  const kStickR = kStickL.clone();
  kStickR.position.set(0.18, 0.62, 0.08);
  khimGroup.add(kBox, kBoard, kStickL, kStickR);
  group.add(khimGroup);
  register("mnf_khim", "ឃឹមខ្មែរ", "គោះខ្សែឃឹមលេងភ្លេងការ & មហោរីភ្លឺថ្លា!", -0.95, 2.25, 0.64);

  // ---------------------------------------------------------------------------
  // 6. ឈិង (Chhing — Hanging Golden Bronze Finger Cymbals)
  // ---------------------------------------------------------------------------
  const chhingGroup = new THREE.Group();
  chhingGroup.position.set(0.95, 0, 2.25);
  const chStand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.032, 1.0, 6)), matWoodDark);
  chStand.position.y = 0.5;
  const chBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.05, 10)), matWoodWarm);
  chBase.position.y = 0.025;
  const chCross = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.04, 0.04)), matWoodWarm);
  chCross.position.y = 0.98;
  const chCupL = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.09, 12)), matGold);
  chCupL.rotation.z = -Math.PI / 2;
  chCupL.position.set(-0.08, 0.82, 0);
  const chCupR = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.11, 0.09, 12)), matGold);
  chCupR.rotation.z = Math.PI / 2;
  chCupR.position.set(0.08, 0.82, 0);
  chhingGroup.add(chStand, chBase, chCross, chCupL, chCupR);
  group.add(chhingGroup);
  register("mnf_chhing", "ឈិងមាសខ្មែរ", "គោះឈិងឱ្យចង្វាក់ភ្លេងរាំវង់-ពិណពាទ្យ!", 0.95, 2.25, 0.56);

  // ---------------------------------------------------------------------------
  // 7. ស្គរធំ (Skor Thom — Giant Khmer Festival Barrel Drum)
  // ---------------------------------------------------------------------------
  const stGroup = new THREE.Group();
  stGroup.position.set(3.95, 0, -0.95);
  stGroup.rotation.y = -0.78;
  const stStandL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.72, 0.56)), matWoodDark);
  stStandL.position.set(-0.38, 0.36, 0);
  const stStandR = stStandL.clone();
  stStandR.position.x = 0.38;
  const stBarrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.34, 0.34, 0.92, 16)), matRed);
  stBarrel.rotation.z = Math.PI / 2;
  stBarrel.position.y = 0.62;
  const stHeadL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.345, 0.345, 0.04, 16)), matSkin);
  stHeadL.rotation.z = Math.PI / 2;
  stHeadL.position.set(-0.46, 0.62, 0);
  const stHeadR = stHeadL.clone();
  stHeadR.position.x = 0.46;
  const stBand = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.35, 0.025, 6, 16)), matGold);
  stBand.rotation.y = Math.PI / 2;
  stBand.position.y = 0.62;
  stGroup.add(stStandL, stStandR, stBarrel, stHeadL, stHeadR, stBand);
  group.add(stGroup);
  register("mnf_skor_thom", "ស្គរធំខ្មែរ", "វាយស្គរធំលាន់ឮរំពងពេញព្រៃធម្មជាតិ!", 3.95, -0.95, 0.78);

  // ---------------------------------------------------------------------------
  // 8. ខ្លុយឫស្សី & ស្រឡៃ (Khloy & Sralai — Khmer Bamboo Flute & Oboe)
  // ---------------------------------------------------------------------------
  const khloyGroup = new THREE.Group();
  khloyGroup.position.set(-2.9, 0, 0.25);
  const klBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.26, 0.06, 10)), matWoodDark);
  klBase.position.y = 0.03;
  const klRack = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.03, 0.78, 6)), matWoodWarm);
  klRack.position.y = 0.42;
  const khloyFlute = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.026, 0.68, 8)), matBamboo);
  khloyFlute.rotation.z = 0.28;
  khloyFlute.position.set(-0.08, 0.72, 0.05);
  const sralaiOboe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.048, 0.62, 8)), matWoodLight);
  sralaiOboe.rotation.z = -0.28;
  sralaiOboe.position.set(0.08, 0.72, -0.05);
  khloyGroup.add(klBase, klRack, khloyFlute, sralaiOboe);
  group.add(khloyGroup);
  register("mnf_khloy", "ខ្លុយឫស្សី & ស្រឡៃ", "ផ្លុំខ្លុយឫស្សី-ស្រឡៃបញ្ចេញសំនៀងជនបទខ្មែរ!", -2.9, 0.25, 0.56);

  // ---------------------------------------------------------------------------
  // 9. ស្គរឈុត (Modern Drum Kit with shimmering crash cymbal)
  // ---------------------------------------------------------------------------
  const dkGroup = new THREE.Group();
  dkGroup.position.set(2.15, 0.09, -0.15);
  dkGroup.rotation.y = -0.45;
  const kick = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.32, 0.34, 14)), matBlue);
  kick.rotation.x = Math.PI / 2;
  kick.position.set(0, 0.32, 0);
  const kickHead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.31, 0.31, 0.03, 14)), matWhite);
  kickHead.rotation.x = Math.PI / 2;
  kickHead.position.set(0, 0.32, 0.175);
  const snare = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12)), matSilver);
  snare.position.set(-0.34, 0.56, 0.18);
  const tomL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.15, 10)), matBlue);
  tomL.position.set(-0.14, 0.74, 0.02);
  const tomR = tomL.clone();
  tomR.position.x = 0.14;
  const cymStand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.02, 1.05, 5)), matSilver);
  cymStand.position.set(0.42, 0.52, -0.05);
  const crashCymbal = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.24, 0.04, 14)), matGold);
  crashCymbal.position.set(0.42, 1.06, -0.05);
  dkGroup.add(kick, kickHead, snare, tomL, tomR, cymStand, crashCymbal);
  group.add(dkGroup);
  register("mnf_drum_kit", "ស្គរឈុតសម័យ", "វាយស្គរឈុតកន្ត្រាក់ចង្វាក់រាំសប្បាយ!", 2.15, -0.15, 0.68);

  // ---------------------------------------------------------------------------
  // 10. ព្យាណូ / ឃីបត (Electric Keyboard / Piano with wave-animated keys)
  // ---------------------------------------------------------------------------
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-2.05, 0, -2.55);
  kbGroup.rotation.y = 0.32;
  const kbLegGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.68, 0.42));
  const kbLegL = new THREE.Mesh(kbLegGeo, matBlack);
  kbLegL.position.set(-0.48, 0.34, 0);
  const kbLegR = kbLegL.clone();
  kbLegR.position.x = 0.48;
  const kbBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.14, 0.46)), matBlack);
  kbBody.position.y = 0.72;
  kbGroup.add(kbLegL, kbLegR, kbBody);
  const kbKeys: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i += 1) {
    const key = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.088, 0.036, 0.22)), matWhite);
    key.position.set((i - 4.5) * 0.102, 0.81, 0.09);
    kbGroup.add(key);
    kbKeys.push(key);
    if (i % 7 !== 2 && i % 7 !== 6 && i < 9) {
      const bKey = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 0.045, 0.13)), matBlack);
      bKey.position.set((i - 4) * 0.102, 0.835, 0.04);
      kbGroup.add(bKey);
    }
  }
  group.add(kbGroup);
  register("mnf_keyboard", "ព្យាណូ / ឃីបត", "ចុចឃីបតលេងបទភ្លេងពីរោះរណ្តំចិត្ត!", -2.05, -2.55, 0.72);

  // ---------------------------------------------------------------------------
  // 11. ត្រាំប៉េត (Brass Trumpet on Stand)
  // ---------------------------------------------------------------------------
  const trGroup = new THREE.Group();
  trGroup.position.set(3.05, 0, -0.15);
  trGroup.rotation.y = -0.6;
  const trStand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.026, 0.72, 6)), matBlack);
  trStand.position.y = 0.36;
  const trPivot = new THREE.Group();
  trPivot.position.set(0, 0.78, 0);
  const trTube = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.022, 0.56, 8)), matBrass);
  trTube.rotation.x = Math.PI / 2;
  const trBell = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.13, 0.22, 12)), matGold);
  trBell.rotation.x = -Math.PI / 2;
  trBell.position.z = 0.3;
  trPivot.add(trTube, trBell);
  trGroup.add(trStand, trPivot);
  group.add(trGroup);
  register("mnf_trumpet", "ត្រាំប៉េតមាស", "ផ្លុំត្រាំប៉េតបញ្ចេញចង្វាក់ភ្លេងកក្រើក!", 3.05, -0.15, 0.56);

  // ---------------------------------------------------------------------------
  // 12. សាក់សូហ្វូន (Golden Saxophone)
  // ---------------------------------------------------------------------------
  const saxGroup = new THREE.Group();
  saxGroup.position.set(1.05, 0, -2.65);
  saxGroup.rotation.y = -0.25;
  const saxBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.2, 0.04, 10)), matBlack);
  saxBase.position.y = 0.02;
  const saxPivot = new THREE.Group();
  saxPivot.position.y = 0.14;
  const saxStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.055, 0.72, 8)), matGold);
  saxStem.position.y = 0.36;
  saxStem.rotation.z = 0.15;
  const saxBell = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.12, 0.22, 12)), matGold);
  saxBell.position.set(0.16, 0.18, 0.04);
  saxBell.rotation.z = -0.5;
  saxPivot.add(saxStem, saxBell);
  saxGroup.add(saxBase, saxPivot);
  group.add(saxGroup);
  register("mnf_saxophone", "សាក់សូហ្វូនមាស", "ផ្លុំសាក់សូហ្វូនបញ្ចេញបទរ៉ូមែនទិក & រាំលេង!", 1.05, -2.65, 0.56);

  // ---------------------------------------------------------------------------
  // 13. វីយូឡុង (Classical Violin with animated bow)
  // ---------------------------------------------------------------------------
  const vnGroup = new THREE.Group();
  vnGroup.position.set(-3.95, 0, 1.65);
  vnGroup.rotation.y = 0.65;
  const vnStand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.026, 0.62, 6)), matBlack);
  vnStand.position.y = 0.31;
  const vnBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.16, 9, 8)), matWoodWarm);
  vnBody.scale.set(0.88, 1.25, 0.36);
  vnBody.position.y = 0.72;
  const vnNeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.042, 0.38, 0.03)), matWoodDark);
  vnNeck.position.y = 1.02;
  const vnBow = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.56, 5)), matWhite);
  vnBow.rotation.z = Math.PI / 2 - 0.12;
  vnBow.position.set(0, 0.72, 0.08);
  vnGroup.add(vnStand, vnBody, vnNeck, vnBow);
  group.add(vnGroup);
  register("mnf_violin", "វីយូឡុង", "កូតវីយូឡុងបញ្ចេញភ្លេងស្រទន់ផ្អែមល្ហែម!", -3.95, 1.65, 0.56);

  // ---------------------------------------------------------------------------
  // 14. ហ្គីតាបាស (Blue Electric Bass Guitar)
  // ---------------------------------------------------------------------------
  const bgGroup = new THREE.Group();
  bgGroup.position.set(3.95, 0, -2.15);
  bgGroup.rotation.y = -0.62;
  const bgBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.15, 0.18, 0.04, 8)), matBlack);
  bgBase.position.y = 0.02;
  const bgPivot = new THREE.Group();
  bgPivot.position.y = 0.08;
  const bgBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.2, 10, 8)), matBlue);
  bgBody.scale.set(0.95, 1.15, 0.28);
  bgBody.position.y = 0.3;
  const bgNeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.72, 0.038)), matWoodLight);
  bgNeck.position.y = 0.88;
  bgPivot.add(bgBody, bgNeck);
  bgGroup.add(bgBase, bgPivot);
  group.add(bgGroup);
  register("mnf_bass_guitar", "ហ្គីតាបាស", "ដេញហ្គីតាបាសបង្កើតចង្វាក់បាសរាំធ្ងន់!", 3.95, -2.15, 0.58);

  // ---------------------------------------------------------------------------
  // 15. គូរ៉ុង / ម៉ារ៉ាកាស & តាំប៊ូរីន (Maracas & Tambourine Table)
  // ---------------------------------------------------------------------------
  const mcGroup = new THREE.Group();
  mcGroup.position.set(-2.05, 0, 1.95);
  const mcTable = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.28, 0.42, 10)), matWoodWarm);
  mcTable.position.y = 0.21;
  const mcTop = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 12)), matGold);
  mcTop.position.y = 0.43;
  const maracaL = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 7)), matPink);
  maracaL.position.set(-0.12, 0.55, 0.05);
  const maracaR = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 8, 7)), matCyan);
  maracaR.position.set(0.12, 0.55, -0.04);
  const tamb = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.11, 0.022, 6, 12)), matRed);
  tamb.rotation.x = Math.PI / 2;
  tamb.position.set(0, 0.48, 0.14);
  mcGroup.add(mcTable, mcTop, maracaL, maracaR, tamb);
  group.add(mcGroup);
  register("mnf_maracas", "ម៉ារ៉ាកាស & តាំប៊ូរីន", "ក្រឡុកម៉ារ៉ាកាស & គោះតាំប៊ូរីនរាំលេងសប្បាយ!", -2.05, 1.95, 0.58);

  // ---------------------------------------------------------------------------
  // 16. ធុងស្គរខងហ្គា (Twin Wooden Conga / Bongo Drums)
  // ---------------------------------------------------------------------------
  const cgGroup = new THREE.Group();
  cgGroup.position.set(3.15, 0, -2.95);
  cgGroup.rotation.y = -0.35;
  const congaNodes: THREE.Group[] = [];
  ([-0.19, 0.19] as const).forEach((ox, idx) => {
    const cg = new THREE.Group();
    cg.position.set(ox, 0, 0);
    const h = idx === 0 ? 0.68 : 0.6;
    const body = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.15, 0.11, h, 12)), matWoodLight);
    body.position.y = h * 0.5;
    const head = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.155, 0.155, 0.03, 12)), matSkin);
    head.position.y = h;
    cg.add(body, head);
    cgGroup.add(cg);
    congaNodes.push(cg);
  });
  group.add(cgGroup);
  register("mnf_conga", "ស្គរខងហ្គា", "ទះស្គរខងហ្គាបង្កើតចង្វាក់រាំកក្រើក!", 3.15, -2.95, 0.58);

  // ---------------------------------------------------------------------------
  // 17. ចាប៉ីដងវែង (Chapei Dang Veng — Long-Necked Khmer Lute)
  // ---------------------------------------------------------------------------
  const cpGroup = new THREE.Group();
  cpGroup.position.set(-3.25, 0, -2.25);
  cpGroup.rotation.y = 0.55;
  const cpBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.2, 0.05, 10)), matWoodDark);
  cpBase.position.y = 0.025;
  const cpPivot = new THREE.Group();
  cpPivot.position.y = 0.12;
  cpPivot.rotation.z = -0.16;
  const cpBody = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.24, 0.09, 14)), matWoodLight);
  cpBody.rotation.x = Math.PI / 2;
  cpBody.scale.set(0.92, 1.12, 1);
  cpBody.position.y = 0.22;
  const cpNeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 1.0, 0.032)), matWoodDark);
  cpNeck.position.y = 0.84;
  const cpScroll = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.055, 0.018, 6, 12, Math.PI * 1.4)), matGold);
  cpScroll.position.set(0.03, 1.36, 0);
  const cpPick = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.024, 0.075, 6)), matRed);
  cpPick.position.set(0.04, 0.26, 0.085);
  cpPivot.add(cpBody, cpNeck, cpScroll, cpPick);
  cpGroup.add(cpBase, cpPivot);
  group.add(cpGroup);
  register("mnf_chapei", "ចាប៉ីដងវែងខ្មែរ", "ដេញចាប៉ីដងវែងបញ្ចេញសំនៀងបេតិកភណ្ឌខ្មែរ!", -3.25, -2.25, 0.56);

  // ---------------------------------------------------------------------------
  // 18. សំភោរ (Sampho — Sacred Pinpeat Double-Headed Barrel Drum)
  // ---------------------------------------------------------------------------
  const smGroup = new THREE.Group();
  smGroup.position.set(2.55, 0, 1.85);
  smGroup.rotation.y = -0.42;
  const smBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.06, 0.34)), matWoodDark);
  smBase.position.y = 0.03;
  for (const sx of [-0.2, 0.2] as const) {
    const cradle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 0.28, 0.28)), matGold);
    cradle.position.set(sx, 0.18, 0);
    smGroup.add(cradle);
  }
  const smBarrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.19, 0.22, 0.58, 14)), matWoodWarm);
  smBarrel.rotation.z = Math.PI / 2;
  smBarrel.position.y = 0.38;
  const smHeadL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.195, 0.195, 0.03, 14)), matSkin);
  smHeadL.rotation.z = Math.PI / 2;
  smHeadL.position.set(-0.295, 0.38, 0);
  const smHeadR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.225, 0.225, 0.03, 14)), matSkin);
  smHeadR.rotation.z = Math.PI / 2;
  smHeadR.position.set(0.295, 0.38, 0);
  smGroup.add(smBase, smBarrel, smHeadL, smHeadR);
  group.add(smGroup);
  register("mnf_sampho", "សំភោរខ្មែរ", "វាយសំភោរដឹកនាំចង្វាក់ភ្លេងពិណពាទ្យ!", 2.55, 1.85, 0.56);

  // ---------------------------------------------------------------------------
  // 19. រនាតដែក (Roneat Dek — Khmer Iron Metallophone Xylophone)
  // ---------------------------------------------------------------------------
  const rdGroup = new THREE.Group();
  rdGroup.position.set(-2.85, 0, 2.55);
  rdGroup.rotation.y = 0.45;
  const rdBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.94, 0.24, 0.32)), matWoodDark);
  rdBox.position.y = 0.12;
  rdGroup.add(rdBox);
  const rdBars: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i += 1) {
    const bar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.024, 0.26)), matSilver);
    bar.position.set((i - 4) * 0.095, 0.26, 0);
    rdGroup.add(bar);
    rdBars.push(bar);
  }
  const rdMalletL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 6)), matBrass);
  rdMalletL.rotation.x = Math.PI * 0.44;
  rdMalletL.position.set(-0.2, 0.38, 0.1);
  const rdMalletR = rdMalletL.clone();
  rdMalletR.position.set(0.2, 0.38, 0.1);
  rdGroup.add(rdMalletL, rdMalletR);
  group.add(rdGroup);
  register("mnf_roneat_dek", "រនាតដែកខ្មែរ", "គោះរនាតដែកបញ្ចេញសំឡេងថ្លាពិរោះរណ្តំ!", -2.85, 2.55, 0.58);

  // ---------------------------------------------------------------------------
  // 20. គងវង់តូច (Kong Vong Touch — Small High-Pitched Circular Gong Chime)
  // ---------------------------------------------------------------------------
  const kvtGroup = new THREE.Group();
  kvtGroup.position.set(2.85, 0, -2.05);
  kvtGroup.rotation.y = -0.68;
  const kvtRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.36, 0.036, 7, 20, Math.PI * 1.48)), matWoodWarm);
  kvtRing.rotation.x = Math.PI / 2;
  kvtRing.rotation.z = -Math.PI * 0.24;
  kvtRing.position.y = 0.28;
  kvtGroup.add(kvtRing);
  const kvtGongs: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i += 1) {
    const a = -0.3 + (i / 8) * (Math.PI * 1.42);
    const gong = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.052, 0.058, 0.03, 10)), matBrass);
    gong.position.set(Math.cos(a) * 0.35, 0.31, Math.sin(a) * 0.35);
    kvtGroup.add(gong);
    kvtGongs.push(gong);
  }
  for (const [lx, lz] of [[-0.3, 0.16], [0.3, 0.16], [0, -0.35]] as const) {
    const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.026, 0.28, 6)), matWoodDark);
    leg.position.set(lx, 0.14, lz);
    kvtGroup.add(leg);
  }
  group.add(kvtGroup);
  register("mnf_kong_vong_touch", "គងវង់តូចខ្មែរ", "គោះគងវង់តូចលេងសំនៀងខ្ពស់ស្រួយពីរោះ!", 2.85, -2.05, 0.56);

  // ---------------------------------------------------------------------------
  // 21. ប៉ីពក / ភ្លុយ (Pey Pok — Free-Reed Bamboo Mouth Pipe)
  // ---------------------------------------------------------------------------
  const ppGroup = new THREE.Group();
  ppGroup.position.set(-0.95, 0, -2.85);
  const ppBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.05, 10)), matWoodDark);
  ppBase.position.y = 0.025;
  const ppStand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.028, 0.64, 6)), matWoodWarm);
  ppStand.position.y = 0.34;
  const ppPivot = new THREE.Group();
  ppPivot.position.y = 0.66;
  const ppGourd = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 10, 8)), matWoodLight);
  ppGourd.scale.set(1.15, 0.85, 0.9);
  ppPivot.add(ppGourd);
  for (let i = 0; i < 5; i += 1) {
    const ph = 0.56 - i * 0.06;
    const pipe = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.015, ph, 7)), matBamboo);
    pipe.position.set((i - 2) * 0.036, ph * 0.45, (i % 2) * 0.014);
    ppPivot.add(pipe);
  }
  ppGroup.add(ppBase, ppStand, ppPivot);
  group.add(ppGroup);
  register("mnf_pey_pok", "ប៉ីពក / ភ្លុយខ្មែរ", "ផ្លុំប៉ីពកបញ្ចេញសំនៀងប្រជាប្រិយខ្មែរ!", -0.95, -2.85, 0.52);

  // Subtle glowing golden rings that pulse under boosted instruments
  const boostRings: Array<{ id: string; mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }> = [];
  const boostRingGeo = trackGeo(new THREE.TorusGeometry(0.55, 0.028, 6, 24));
  for (let i = 0; i < proxZones.length; i += 1) {
    const z = proxZones[i];
    const mat = trackMat(
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0, depthWrite: false })
    );
    const mesh = new THREE.Mesh(boostRingGeo, mat);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(z.x, 0.06, z.z);
    mesh.visible = false;
    group.add(mesh);
    boostRings.push({ id: z.id, mesh, mat });
  }


  let lastProx = -1;
  const updateProximity = (
    humans: ReadonlyArray<{ id: string; x: number; z: number; radius: number }>,
    wallTimeSec: number
  ): void => {
    if (humans.length === 0 || wallTimeSec - lastProx < 0.22) return;
    lastProx = wallTimeSec;
    for (let h = 0; h < humans.length; h += 1) {
      const hm = humans[h];
      for (let i = 0; i < proxZones.length; i += 1) {
        const z = proxZones[i];
        if (Math.hypot(hm.x - z.x, hm.z - z.z) < z.r) {
          boost(z.id, wallTimeSec + 1.5);
        }
      }
    }
  };

  const update = (timeSec: number, partyMult: number): void => {
    const rate = partyMult;

    // 1. Kong Vong Thom gongs shimmer & bounce
    const kvB = isBoosted("mnf_kong_vong", timeSec) ? 2.0 : 1.0;
    for (let i = 0; i < gongNodes.length; i += 1) {
      gongNodes[i].position.y = 0.35 + Math.abs(Math.sin(timeSec * 4.8 * rate * kvB + i * 0.7)) * 0.025 * kvB;
    }
    // 2. Roneat Thung mallets
    const rtB = isBoosted("mnf_roneat_thung", timeSec) ? 2.2 : 1.0;
    rtMalletL.position.y = 0.4 + Math.abs(Math.sin(timeSec * 5.2 * rate * rtB)) * 0.1;
    rtMalletR.position.y = 0.4 + Math.abs(Math.cos(timeSec * 5.2 * rate * rtB)) * 0.1;
    // 3. Takhe pick gliding along strings
    const tkB = isBoosted("mnf_takhe", timeSec) ? 2.0 : 1.0;
    tkPick.position.x = Math.sin(timeSec * 3.8 * rate * tkB) * 0.32;
    tkPick.position.y = 0.24 + Math.abs(Math.sin(timeSec * 9.0 * tkB)) * 0.04;
    // 4. Tro Ou / Tro Sau bows sliding back & forth
    const trB = isBoosted("mnf_tro", timeSec) ? 1.85 : 1.0;
    troBows[0].position.x = -0.16 + Math.sin(timeSec * 3.4 * rate * trB) * 0.1;
    troBows[1].position.x = 0.16 + Math.cos(timeSec * 3.2 * rate * trB) * 0.1;
    // 5. Khim rapid bamboo strikers
    const khB = isBoosted("mnf_khim", timeSec) ? 2.1 : 1.0;
    kStickL.position.y = 0.62 + Math.abs(Math.sin(timeSec * 8.4 * rate * khB)) * 0.07;
    kStickR.position.y = 0.62 + Math.abs(Math.cos(timeSec * 8.4 * rate * khB)) * 0.07;
    // 6. Chhing bronze cymbals clashing gently
    const chB = isBoosted("mnf_chhing", timeSec) ? 2.0 : 1.0;
    const clash = Math.abs(Math.sin(timeSec * 3.6 * rate * chB));
    chCupL.position.x = -0.055 - clash * 0.04;
    chCupR.position.x = 0.055 + clash * 0.04;
    // 7. Skor Thom giant barrel drum pump
    const stB = isBoosted("mnf_skor_thom", timeSec) ? 2.0 : 1.0;
    stBarrel.scale.setScalar(1 + Math.abs(Math.sin(timeSec * 3.2 * rate * stB)) * 0.045 * stB);
    // 8. Khloy & Sralai gentle sway
    const klB = isBoosted("mnf_khloy", timeSec) ? 1.9 : 1.0;
    khloyFlute.rotation.z = 0.28 + Math.sin(timeSec * 2.6 * rate * klB) * 0.08 * klB;
    sralaiOboe.rotation.z = -0.28 + Math.cos(timeSec * 2.6 * rate * klB) * 0.08 * klB;
    // 9. Drum Kit crash cymbal tilt & kick pulse
    const dkB = isBoosted("mnf_drum_kit", timeSec) ? 2.0 : 1.0;
    crashCymbal.rotation.z = Math.sin(timeSec * 8.0 * rate * dkB) * 0.16 * dkB;
    kick.scale.setScalar(1 + Math.abs(Math.sin(timeSec * 6.2 * rate * dkB)) * 0.06);
    // 10. Keyboard pressing keys wave
    const kbB = isBoosted("mnf_keyboard", timeSec) ? 2.0 : 1.0;
    for (let i = 0; i < kbKeys.length; i += 1) {
      const press = Math.max(0, Math.sin(timeSec * 6.5 * rate * kbB - i * 0.65));
      kbKeys[i].position.y = 0.81 - press * 0.022;
    }
    // 11. Trumpet pulse & tilt
    const tpB = isBoosted("mnf_trumpet", timeSec) ? 2.0 : 1.0;
    trPivot.rotation.z = Math.sin(timeSec * 3.6 * rate * tpB) * 0.09 * tpB;
    trBell.scale.setScalar(1 + Math.abs(Math.sin(timeSec * 6.2 * rate * tpB)) * 0.08);
    // 12. Saxophone smooth sway
    const sxB = isBoosted("mnf_saxophone", timeSec) ? 2.0 : 1.0;
    saxPivot.rotation.z = Math.sin(timeSec * 2.5 * rate * sxB) * 0.1 * sxB;
    // 13. Violin bow gliding
    const vnB = isBoosted("mnf_violin", timeSec) ? 2.0 : 1.0;
    vnBow.position.x = Math.sin(timeSec * 3.8 * rate * vnB) * 0.14;
    // 14. Bass Guitar groove rock
    const bgB = isBoosted("mnf_bass_guitar", timeSec) ? 2.0 : 1.0;
    bgPivot.rotation.z = Math.sin(timeSec * 4.4 * rate * bgB) * 0.08 * bgB;
    // 15. Maracas & Tambourine shake
    const mcB = isBoosted("mnf_maracas", timeSec) ? 2.2 : 1.0;
    maracaL.position.y = 0.55 + Math.abs(Math.sin(timeSec * 9.5 * rate * mcB)) * 0.08;
    maracaR.position.y = 0.55 + Math.abs(Math.cos(timeSec * 9.5 * rate * mcB)) * 0.08;
    tamb.rotation.z = Math.sin(timeSec * 10 * rate * mcB) * 0.16;
    // 16. Twin Conga Drums bounce
    const cgB = isBoosted("mnf_conga", timeSec) ? 2.1 : 1.0;
    congaNodes[0].scale.y = 1 + Math.abs(Math.sin(timeSec * 6.0 * rate * cgB)) * 0.06;
    congaNodes[1].scale.y = 1 + Math.abs(Math.cos(timeSec * 6.0 * rate * cgB)) * 0.06;
    // 17. Chapei Dang Veng sway & pluck
    const cpB = isBoosted("mnf_chapei", timeSec) ? 2.0 : 1.0;
    cpPivot.rotation.z = -0.16 + Math.sin(timeSec * 3.1 * rate * cpB) * 0.06 * cpB;
    cpPick.position.y = 0.26 + Math.abs(Math.sin(timeSec * 8.2 * cpB)) * 0.035;
    // 18. Sampho sacred barrel drum pulse
    const smB = isBoosted("mnf_sampho", timeSec) ? 2.1 : 1.0;
    smBarrel.scale.setScalar(1 + Math.abs(Math.sin(timeSec * 4.8 * rate * smB)) * 0.055 * smB);
    // 19. Roneat Dek iron bars wave & mallets
    const rdB = isBoosted("mnf_roneat_dek", timeSec) ? 2.2 : 1.0;
    rdMalletL.position.y = 0.38 + Math.abs(Math.sin(timeSec * 5.6 * rate * rdB)) * 0.095;
    rdMalletR.position.y = 0.38 + Math.abs(Math.cos(timeSec * 5.6 * rate * rdB)) * 0.095;
    for (let i = 0; i < rdBars.length; i += 1) {
      rdBars[i].position.y = 0.26 - Math.max(0, Math.sin(timeSec * 6.5 * rate * rdB - i * 0.7)) * 0.014;
    }
    // 20. Kong Vong Touch shimmer wave
    const kvtB = isBoosted("mnf_kong_vong_touch", timeSec) ? 2.0 : 1.0;
    for (let i = 0; i < kvtGongs.length; i += 1) {
      kvtGongs[i].position.y = 0.31 + Math.abs(Math.sin(timeSec * 5.6 * rate * kvtB + i * 0.65)) * 0.022 * kvtB;
    }
    // 21. Pey Pok gentle breath sway
    const ppB = isBoosted("mnf_pey_pok", timeSec) ? 1.9 : 1.0;
    ppPivot.rotation.z = Math.sin(timeSec * 2.8 * rate * ppB) * 0.09 * ppB;
    // Expanding golden pulse ring under any boosted instrument
    for (let i = 0; i < boostRings.length; i += 1) {
      const br = boostRings[i];
      const active = isBoosted(br.id, timeSec);
      br.mesh.visible = active;
      if (active) {
        const cyc = ((timeSec * 1.1 + i * 0.17) % 1 + 1) % 1;
        br.mesh.scale.setScalar(0.85 + cyc * 0.75);
        br.mat.opacity = (1 - cyc) * 0.55;
      }
    }
  };

  return { update, updateProximity };
}
