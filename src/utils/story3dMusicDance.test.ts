import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AgeSpeechStageId } from "./story3dAgeDialogue.ts";
import {
  KHMER_20_INSTRUMENT_TYPES,
  KHMER_30_INSTRUMENT_TYPES,
  ROMVONG_GESTURE_LABELS_KM,
  SARAVAN_GESTURE_LABELS_KM,
  buildKhmerEnsembleLayout,
  computeKhmerInstrumentPlayPose,
  computeMusicListenDanceOverlay,
  getAgeMusicDanceProfile,
  getKhmerInstrumentPlayStyle,
  getKhmerMusicReactionLine,
} from "./story3dMusicDance.ts";
import { STORY3D_SCENE_PROP_CATALOG } from "./story3dSceneProps.ts";
import { getStageObstacles } from "./story3dStageTerrain.ts";
import { perceiveNearbySceneObjects } from "./story3dObjectPerception.ts";

const ALL_STAGES: readonly AgeSpeechStageId[] = [
  "infant_8m",
  "child_5y",
  "teen_14y",
  "young_22_23y",
  "adult_38y",
  "mid_54y",
  "senior_68_69y",
  "elder_83y",
];

const ALL_GENDERS: readonly ("male" | "female")[] = ["male", "female"];

const ALL_16_NEW_INSTRUMENT_IDS = [
  "mnf_kong_vong",
  "mnf_roneat_thung",
  "mnf_takhe",
  "mnf_tro",
  "mnf_khim",
  "mnf_chhing",
  "mnf_skor_thom",
  "mnf_khloy",
  "mnf_drum_kit",
  "mnf_keyboard",
  "mnf_trumpet",
  "mnf_saxophone",
  "mnf_violin",
  "mnf_bass_guitar",
  "mnf_maracas",
  "mnf_conga",
] as const;

const THAI_SCRIPT_RE = /[\u0E00-\u0E7F]/;

describe("story3dMusicDance (all 8 Khmer age stages x 2 genders + 20 instruments)", () => {
  it("defines distinct dance profiles and pure-Khmer reaction lines for all 8 stages and both genders", () => {
    const childProfile = getAgeMusicDanceProfile("child_5y", "male");
    const elderProfile = getAgeMusicDanceProfile("elder_83y", "female");
    assert.ok(childProfile.bounceAmp > elderProfile.bounceAmp * 3);
    assert.ok(childProfile.armSwingAmp > elderProfile.armSwingAmp * 2);

    for (const stageId of ALL_STAGES) {
      for (const gender of ALL_GENDERS) {
        const profile = getAgeMusicDanceProfile(stageId, gender);
        assert.ok(profile.danceStyleKm.length > 0);
        assert.ok(!THAI_SCRIPT_RE.test(profile.danceStyleKm), `Thai char in ${stageId} ${gender}`);

        const line = getKhmerMusicReactionLine(stageId, gender, "royal_pinpeat", "គងវង់ធំខ្មែរ", 0);
        assert.ok(line.includes("គងវង់ធំខ្មែរ"));
        assert.ok(!THAI_SCRIPT_RE.test(line), `Thai char in reaction for ${stageId} ${gender}`);

        const overlay = computeMusicListenDanceOverlay({
          stageId,
          gender,
          trackId: "hero_drums",
          wallTimeSec: 1.25,
          actorSeed: 0.3,
          isOnDanceFloor: true,
        });
        assert.equal(overlay.active, true);
        assert.equal(overlay.bpm, 128);
        assert.equal(overlay.danceWeight, 1);
      }
    }
  });

  it("syncs dance tempo to the active track BPM and falls back to royal_pinpeat near music_nature_festival", () => {
    const calm = computeMusicListenDanceOverlay({
      stageId: "young_22_23y",
      gender: "female",
      trackId: "lotus_calm",
      wallTimeSec: 0.8,
      actorSeed: 0,
    });
    const fast = computeMusicListenDanceOverlay({
      stageId: "young_22_23y",
      gender: "female",
      trackId: "hero_drums",
      wallTimeSec: 0.8,
      actorSeed: 0,
    });
    assert.equal(calm.bpm, 68);
    assert.equal(fast.bpm, 128);

    const silentAway = computeMusicListenDanceOverlay({
      stageId: "adult_38y",
      gender: "male",
      trackId: "none",
      wallTimeSec: 1.0,
      actorSeed: 0.1,
      nearMusicStage: false,
    });
    assert.equal(silentAway.active, false);

    const nearStage = computeMusicListenDanceOverlay({
      stageId: "adult_38y",
      gender: "male",
      trackId: "none",
      wallTimeSec: 1.0,
      actorSeed: 0.1,
      nearMusicStage: true,
    });
    assert.equal(nearStage.active, true);
    assert.equal(nearStage.bpm, 84);
  });

  it("suppresses dance overlay when sleeping, crying, arguing, or eating", () => {
    const suppressed = computeMusicListenDanceOverlay({
      stageId: "teen_14y",
      gender: "male",
      trackId: "village_breeze",
      wallTimeSec: 1.5,
      actorSeed: 0.2,
      isSuppressed: true,
      isOnDanceFloor: true,
    });
    assert.equal(suppressed.active, false);
    assert.equal(suppressed.bodyOffsetY, 0);
    assert.equal(suppressed.leftArmX, 0);
  });

  it("registers all 16 new Khmer & modern instruments on music_nature_festival and perceives them as landmark with specific Khmer knowledge", () => {
    const obstacles = getStageObstacles("music_nature_festival");
    for (const instId of ALL_16_NEW_INSTRUMENT_IDS) {
      const obs = obstacles.find((o) => o.id === instId);
      assert.ok(obs, `Missing obstacle ${instId}`);

      const snap = perceiveNearbySceneObjects({
        actorId: "kh_female_young_22y",
        x: obs.x + 0.9,
        z: obs.z + 0.9,
        yaw: 0,
        stageObstacles: [obs],
        maxDistanceM: 4,
      });
      assert.equal(snap.nearby.length, 1, `Expected to perceive ${instId}`);
      const item = snap.nearby[0];
      assert.equal(item.category, "landmark", `${instId} (${obs.labelKm}) misclassified as ${item.category}`);
      assert.ok(item.whatIsKm.length > 8, `Generic/empty whatIsKm for ${instId}`);
      assert.ok(!THAI_SCRIPT_RE.test(item.whatIsKm), `Thai char in knowledge for ${instId}`);
      // Ensure specific instrument knowledge, not generic fallback text
      assert.ok(!item.whatIsKm.includes("ទីតាំងសំខាន់"), `Fallback knowledge returned for ${instId}`);
    }
  });

  it("supports the 5 new traditional Khmer stage instruments and new Romvong/Saravan/Mahaori tracks", () => {
    const obstacles = getStageObstacles("music_nature_festival");
    const addedIds = [
      "mnf_chapei",
      "mnf_sampho",
      "mnf_roneat_dek",
      "mnf_kong_vong_touch",
      "mnf_pey_pok",
    ] as const;

    for (const id of addedIds) {
      const obs = obstacles.find((o) => o.id === id);
      assert.ok(obs, `Missing obstacle ${id}`);
      const snap = perceiveNearbySceneObjects({
        actorId: "kh_female_young_22y",
        x: obs.x + 0.8,
        z: obs.z + 0.8,
        yaw: 0,
        stageObstacles: [obs],
        maxDistanceM: 4,
      });
      assert.equal(snap.nearby.length, 1, `Expected to perceive ${id}`);
      assert.equal(snap.nearby[0].category, "landmark");
      assert.ok(!snap.nearby[0].whatIsKm.includes("ទីតាំងសំខាន់"));
      assert.ok(!THAI_SCRIPT_RE.test(snap.nearby[0].whatIsKm));
    }

    const romvong = computeMusicListenDanceOverlay({
      stageId: "young_22_23y",
      gender: "female",
      trackId: "romvong_sangkran",
      wallTimeSec: 0.7,
      actorSeed: 0.2,
    });
    assert.equal(romvong.active, true);
    assert.equal(romvong.bpm, 112);
    assert.equal(romvong.danceStyleKm, "រាំវង់ប្រពៃណីខ្មែរ");

    const saravan = computeMusicListenDanceOverlay({
      stageId: "adult_38y",
      gender: "male",
      trackId: "saravan_dance",
      wallTimeSec: 0.7,
      actorSeed: 0.2,
    });
    assert.equal(saravan.active, true);
    assert.equal(saravan.bpm, 120);
    assert.equal(saravan.danceStyleKm, "រាំសារ៉ាវ៉ាន់រស់រវើក");

    const mahaori = computeMusicListenDanceOverlay({
      stageId: "senior_68_69y",
      gender: "female",
      trackId: "mahaori_classic",
      wallTimeSec: 0.7,
      actorSeed: 0.2,
    });
    assert.equal(mahaori.active, true);
    assert.equal(mahaori.bpm, 78);
    assert.equal(mahaori.danceStyleKm, "ស្តាប់ភ្លេងមហោរីស្រទន់");

    const nearProp = computeMusicListenDanceOverlay({
      stageId: "child_5y",
      gender: "female",
      trackId: "none",
      wallTimeSec: 0.9,
      actorSeed: 0.1,
      nearKhmerInstrument: true,
    });
    assert.equal(nearProp.active, true);
    assert.equal(nearProp.bpm, 112);
  });

  it("computes distinct authentic playing poses for all 20 traditional Khmer instruments across all 8 age stages x 2 genders", () => {
    assert.equal(KHMER_20_INSTRUMENT_TYPES.length, 20);
    const stylesSeen = new Set<string>();

    for (const propType of KHMER_20_INSTRUMENT_TYPES) {
      const style = getKhmerInstrumentPlayStyle(propType);
      stylesSeen.add(style);
      const nameKm = STORY3D_SCENE_PROP_CATALOG[propType].nameKm;
      assert.ok(nameKm.length > 0);
      assert.ok(!THAI_SCRIPT_RE.test(nameKm), `Thai char in catalog name for ${propType}`);

      for (const stageId of ALL_STAGES) {
        for (const gender of ALL_GENDERS) {
          const pose = computeKhmerInstrumentPlayPose({
            propType,
            stageId,
            gender,
            bpm: 112,
            wallTimeSec: 1.35,
            actorSeed: 0.22,
            weight: 1.0,
          });
          assert.equal(pose.active, true);
          assert.equal(pose.style, style);
          assert.ok(pose.styleLabelKm.length > 0);
          assert.ok(!THAI_SCRIPT_RE.test(pose.styleLabelKm));
          assert.ok(Number.isFinite(pose.leftArmX) && Number.isFinite(pose.rightArmX));
          assert.ok(Math.abs(pose.leftArmX) + Math.abs(pose.rightArmX) > 0.5);

          const line = getKhmerMusicReactionLine(stageId, gender, "romvong_sangkran", nameKm, 0);
          assert.ok(line.includes(nameKm), `Reaction missing ${nameKm} for ${stageId} ${gender}`);
          assert.ok(!THAI_SCRIPT_RE.test(line), `Thai char in reaction for ${propType} ${stageId} ${gender}`);
        }
      }
    }

    assert.deepEqual(
      [...stylesSeen].sort(),
      ["bow", "drum", "mallet", "pluck", "wind"]
    );

    const suppressed = computeKhmerInstrumentPlayPose({
      propType: "khmer_music_roneat_ek",
      stageId: "adult_38y",
      gender: "male",
      bpm: 112,
      wallTimeSec: 1.0,
      actorSeed: 0,
      weight: 0,
    });
    assert.equal(suppressed.active, false);

    // Ensure 30-instrument 3-row semicircular layout is complete & non-overlapping
    assert.equal(KHMER_30_INSTRUMENT_TYPES.length, 30);
    const slots = buildKhmerEnsembleLayout(0, -0.8);
    assert.equal(slots.length, 30);
    assert.equal(new Set(slots.map((s) => s.propType)).size, 30);
    for (let i = 0; i < slots.length; i += 1) {
      for (let j = i + 1; j < slots.length; j += 1) {
        const d = Math.hypot(slots[i].x - slots[j].x, slots[i].z - slots[j].z);
        assert.ok(
          d >= 0.85,
          `Instruments too close: ${slots[i].propType} & ${slots[j].propType} (${d.toFixed(2)}m)`
        );
      }
    }

    // Verify all 10 new traditional Khmer instruments produce valid poses & pure-Khmer reactions
    for (const propType of KHMER_30_INSTRUMENT_TYPES) {
      const nameKm = STORY3D_SCENE_PROP_CATALOG[propType].nameKm;
      assert.ok(!THAI_SCRIPT_RE.test(nameKm), `Thai char in ${propType}`);
      const pose = computeKhmerInstrumentPlayPose({
        propType,
        stageId: "elder_83y",
        gender: "female",
        bpm: 112,
        wallTimeSec: 1.5,
        actorSeed: 0.1,
        weight: 1.0,
      });
      assert.equal(pose.active, true);
      assert.ok(Math.abs(pose.leftArmX) + Math.abs(pose.rightArmX) > 0.5);
    }

    // Verify all 4 rotating Romvong and 4 rotating Saravan gesture motifs across all ages
    const romvongSeen = new Set<string>();
    const saravanSeen = new Set<string>();
    for (let bar = 0; bar < 4; bar += 1) {
      const secRomvong = (bar * 4 * 60) / 112 + 0.4;
      const rv = computeMusicListenDanceOverlay({
        stageId: "young_22_23y",
        gender: "female",
        trackId: "romvong_sangkran",
        wallTimeSec: secRomvong,
        actorSeed: 0,
      });
      romvongSeen.add(rv.activeGestureLabelKm);
      assert.ok(!THAI_SCRIPT_RE.test(rv.activeGestureLabelKm));

      const secSaravan = (bar * 4 * 60) / 120 + 0.4;
      const sv = computeMusicListenDanceOverlay({
        stageId: "adult_38y",
        gender: "male",
        trackId: "saravan_dance",
        wallTimeSec: secSaravan,
        actorSeed: 0,
      });
      saravanSeen.add(sv.activeGestureLabelKm);
      assert.ok(!THAI_SCRIPT_RE.test(sv.activeGestureLabelKm));
    }
    assert.deepEqual([...romvongSeen].sort(), [...ROMVONG_GESTURE_LABELS_KM].sort());
    assert.deepEqual([...saravanSeen].sort(), [...SARAVAN_GESTURE_LABELS_KM].sort());
  });
});


