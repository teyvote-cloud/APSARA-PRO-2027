import test from "node:test";
import assert from "node:assert/strict";
import {
  DOLL_AUTO_STYLE_INTERVAL_MS,
  DOLL_CHARACTER_CATALOG,
  DOLL_CHARACTER_IDS,
  DOLL_CHINESE_IDS,
  DOLL_CHINESE_LIFE_IDS,
  DOLL_CHINESE_FEMALE_LIFE_IDS,
  DOLL_KHMER_FEMALE_LIFE_IDS,
  DOLL_KHMER_MALE_LIFE_IDS,
  DOLL_EMOTIONS,
  DOLL_EMOTION_CATALOG,
  DOLL_GESTURES,
  DOLL_INDIAN_IDS,
  DOLL_JAPANESE_IDS,
  DOLL_JAPANESE_MALE_LIFE_IDS,
  DOLL_JAPANESE_FEMALE_LIFE_IDS,
  DOLL_KOREAN_MALE_LIFE_IDS,
  DOLL_KOREAN_FEMALE_LIFE_IDS,
  DOLL_INDIAN_MALE_LIFE_IDS,
  DOLL_INDIAN_FEMALE_LIFE_IDS,
  DOLL_THAI_MALE_LIFE_IDS,
  DOLL_THAI_FEMALE_LIFE_IDS,
  DOLL_VIETNAMESE_MALE_LIFE_IDS,
  DOLL_VIETNAMESE_FEMALE_LIFE_IDS,
  DOLL_FILIPINO_MALE_LIFE_IDS,
  DOLL_FILIPINO_FEMALE_LIFE_IDS,
  DOLL_MALAYSIAN_MALE_LIFE_IDS,
  DOLL_MALAYSIAN_FEMALE_LIFE_IDS,
  DOLL_ENGLISH_MALE_LIFE_IDS,
  DOLL_ENGLISH_FEMALE_LIFE_IDS,
  DOLL_FRENCH_MALE_LIFE_IDS,
  DOLL_FRENCH_FEMALE_LIFE_IDS,
  DOLL_RUSSIAN_MALE_LIFE_IDS,
  DOLL_RUSSIAN_FEMALE_LIFE_IDS,
  DOLL_AMERICAN_MALE_LIFE_IDS,
  DOLL_AMERICAN_FEMALE_LIFE_IDS,
  DOLL_MONGOLIAN_MALE_LIFE_IDS,
  DOLL_MONGOLIAN_FEMALE_LIFE_IDS,
  DOLL_KRAMA_IDS,
  DOLL_MYTHIC_IDS,
  DOLL_PEOPLE_IDS,
  DOLL_PLAY_STYLES,
  DOLL_PLAY_STYLE_CATALOG,
  EMOTION_GROUPS,
  buildCombinedEmotionPrompt,
  computeDollPose,
  computeSpeechEnvelope,
  createInitialDollState,
  createLogoSleepController,
  getEmotionsByGroup,
  getLogoDoorVisualState,
  isTopBarButtonRect,
  normalizeDollEmotion,
  pickDollIndexForSpeaker,
  pickNextButtonTarget,
  pickNextEmotion,
  pickNextGesture,
  pickNextPlayStyle,
  resolveEmotionLightingProfile,
  resolveSmartSocialReaction,
  stepDollState,
  stepLogoSleepController,
  type ButtonTargetRect,
} from "./roamingDollState.ts";

const SAMPLE_BUTTONS: ButtonTargetRect[] = [
  { key: "btn-play", label: "ចាក់មើល", left: 180, top: 420, width: 88, height: 34 },
  { key: "btn-dub", label: "បង្កើតសំឡេង", left: 680, top: 120, width: 120, height: 36 },
  { key: "btn-export", label: "នាំចេញ", left: 960, top: 520, width: 96, height: 34 },
  { key: "btn-tiny", label: "x", left: 100, top: 100, width: 10, height: 10 },
];

const HEADER_BUTTONS: ButtonTargetRect[] = [
  { key: "hdr-settings", label: "ការកំណត់", left: 920, top: 10, width: 34, height: 34 },
  { key: "hdr-3d", label: "3D", left: 1180, top: 10, width: 34, height: 34 },
];

test("pickNextGesture always picks a different gesture for varied animations", () => {
  for (const current of DOLL_GESTURES) {
    const next = pickNextGesture(current, () => 0.42);
    assert.notEqual(next, current);
    assert.ok(DOLL_GESTURES.includes(next));
  }
});

test("pickNextPlayStyle always selects a different valid style with a 60s default interval", () => {
  assert.equal(DOLL_AUTO_STYLE_INTERVAL_MS, 60_000);
  for (const current of DOLL_PLAY_STYLES) {
    for (const r of [0, 0.33, 0.66, 0.99]) {
      const next = pickNextPlayStyle(current, () => r);
      assert.notEqual(next, current);
      assert.ok(DOLL_PLAY_STYLES.includes(next));
    }
  }
});

test("pickNextButtonTarget filters tiny/offscreen buttons and avoids repeating immediately", () => {
  const target = pickNextButtonTarget(
    SAMPLE_BUTTONS,
    180,
    460,
    "btn-play",
    1440,
    900,
    () => 0.25
  );
  assert.ok(target !== null);
  assert.notEqual(target?.key, "btn-play");
  assert.notEqual(target?.key, "btn-tiny");
});

test("pickNextButtonTarget avoids buttons reserved by other active dolls", () => {
  const target = pickNextButtonTarget(
    SAMPLE_BUTTONS,
    600,
    400,
    null,
    1440,
    900,
    () => 0.1,
    ["btn-play", "btn-dub"]
  );
  assert.equal(target?.key, "btn-export");
});

test("dolls target top header buttons and reach arms straight overhead to bonk them", () => {
  assert.equal(isTopBarButtonRect(HEADER_BUTTONS[0]), true);
  assert.equal(isTopBarButtonRect(SAMPLE_BUTTONS[0]), false);

  const picked = pickNextButtonTarget(HEADER_BUTTONS, 920, 200, null, 1440, 900, () => 0.1);
  assert.ok(picked !== null && isTopBarButtonRect(picked));

  let state = createInitialDollState(1440, 900, {
    startXRatio: 0.64,
    startYRatio: 0.22,
    initialBehaviorTimer: 0.05,
  });

  let sawHeaderBonk = false;
  let reachedOverhead = false;
  for (let i = 0; i < 180; i++) {
    const res = stepDollState(state, 0.05, HEADER_BUTTONS, 1440, 900, () => 0.15);
    state = res.state;
    if (state.behavior === "bonk_button" && state.isHeaderTarget) {
      const pose = computeDollPose(state);
      assert.ok(pose.rightArmX < -2.4, "Arm should reach high overhead toward top bar");
      assert.ok(pose.headTiltX < -0.2, "Head should tilt upward looking at top bar");
      assert.ok(state.y >= 160, "Doll should stand far enough below top bar that crown never clips");
      reachedOverhead = true;
    }
    if (res.bonkEvent && res.bonkEvent.y < 60) {
      sawHeaderBonk = true;
    }
    // Never clipped above the viewport
    assert.ok(state.y >= 90);
  }

  assert.equal(reachedOverhead, true, "Doll should enter overhead reach pose for top-bar buttons");
  assert.equal(sawHeaderBonk, true, "Doll should fire bonk event at header button coordinates");
});

test("gather style pulls dolls inward around gatherCenter and emits heart sparkles", () => {
  assert.equal(DOLL_PLAY_STYLES.length, 6);
  assert.ok(DOLL_PLAY_STYLE_CATALOG.gather.labelKm.length > 0);
  assert.ok(DOLL_PLAY_STYLE_CATALOG.dialogue.labelKm.length > 0);
  assert.ok(DOLL_PLAY_STYLE_CATALOG.logo_sleep.labelKm.length > 0);
  const center = { x: 720, y: 500 };
  let state = createInitialDollState(1440, 900, { startXRatio: 0.15, startYRatio: 0.65 });
  let sawGatherChat = false;
  let sawHeart = false;
  for (let i = 0; i < 180; i++) {
    const res = stepDollState(state, 0.05, SAMPLE_BUTTONS, 1440, 900, () => 0.3, [], "gather", {
      index: 0,
      count: 4,
      gatherCenter: center,
    });
    state = res.state;
    if (state.behavior === "gather_chat") sawGatherChat = true;
    if (res.sparkleEvent?.kind === "heart") sawHeart = true;
  }
  assert.equal(sawGatherChat, true, "Doll should gather near shared center");
  assert.ok(Math.hypot(state.x - center.x, state.y - center.y) < 160);
  assert.equal(sawHeart, true, "Gathered friends should emit sparkles");
});

test("sit_buttons style perches doll on a button with bent swinging legs", () => {
  let state = createInitialDollState(1440, 900, { startXRatio: 0.25, startYRatio: 0.6 });
  let sawSit = false;
  for (let i = 0; i < 140; i++) {
    const res = stepDollState(state, 0.05, SAMPLE_BUTTONS, 1440, 900, () => 0.2, [], "sit_buttons");
    state = res.state;
    if (state.behavior === "sit_on_button") {
      const pose = computeDollPose(state);
      assert.ok(pose.leftLegX < -1.0 && pose.rightLegX < -1.0, "Seated doll legs should bend forward");
      sawSit = true;
    }
  }
  assert.equal(sawSit, true, "Doll should sit on a button");
});

test("play_fight style brings paired dolls face-to-face with clash sparkles and comic swings", () => {
  let a = createInitialDollState(1440, 900, { startXRatio: 0.28, startYRatio: 0.5 });
  let b = createInitialDollState(1440, 900, { startXRatio: 0.72, startYRatio: 0.5 });
  let sawFight = false;
  let sawClash = false;
  for (let i = 0; i < 160; i++) {
    const ra = stepDollState(a, 0.05, [], 1440, 900, () => 0.15, [], "play_fight", {
      index: 0,
      count: 2,
      gatherCenter: { x: 720, y: 450 },
      rivalX: b.x,
      rivalY: b.y,
    });
    const rb = stepDollState(b, 0.05, [], 1440, 900, () => 0.15, [], "play_fight", {
      index: 1,
      count: 2,
      gatherCenter: { x: 720, y: 450 },
      rivalX: a.x,
      rivalY: a.y,
    });
    a = ra.state;
    b = rb.state;
    if (a.behavior === "play_fight" || b.behavior === "play_fight") sawFight = true;
    if (ra.sparkleEvent?.kind === "clash" || rb.sparkleEvent?.kind === "clash") sawClash = true;
  }
  assert.equal(sawFight, true, "Paired dolls should enter play_fight");
  assert.equal(sawClash, true, "Play-fighting dolls should emit clash sparkles");
});

test("dialogue style maps Khmer speakers to matching dolls and animates speaking mouth vs attentive listening", () => {
  const elderIdx = pickDollIndexForSpeaker("លោកតា", DOLL_CHARACTER_IDS, "char_elder");
  assert.equal(DOLL_CHARACTER_IDS[elderIdx], "khmer_elder");

  const grandmaIdx = pickDollIndexForSpeaker("លោកយាយ", DOLL_CHARACTER_IDS, "char_grandma");
  assert.equal(DOLL_CHARACTER_IDS[grandmaIdx], "khmer_grandma");

  const kidIdx = pickDollIndexForSpeaker("ក្មេងតូច", DOLL_CHARACTER_IDS, "char_kid");
  assert.ok(["khmer_kid", "khmer_krama_boy"].includes(DOLL_CHARACTER_IDS[kidIdx]));

  const boyIdx = pickDollIndexForSpeaker("កុមារា", DOLL_CHARACTER_IDS, "char_boy");
  assert.equal(DOLL_CHARACTER_IDS[boyIdx], "khmer_krama_boy");

  const womanIdx = pickDollIndexForSpeaker("នារីខ្មែរ", DOLL_CHARACTER_IDS, "char_woman");
  assert.ok(["khmer_woman", "apsara", "lotus", "khmer_grandma"].includes(DOLL_CHARACTER_IDS[womanIdx]));

  const manIdx = pickDollIndexForSpeaker("តួប្រុស ១", DOLL_CHARACTER_IDS, "char_man");
  assert.ok(["khmer_man", "khmer_krama_man", "hanuman", "khmer_elder"].includes(DOLL_CHARACTER_IDS[manIdx]));

  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("បុរសចិន", DOLL_CHARACTER_IDS, "cn_m")], "chinese_man");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("នារីចិន", DOLL_CHARACTER_IDS, "cn_f")], "chinese_woman");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាចិន", DOLL_CHARACTER_IDS, "cn_e")], "chinese_elder");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ក្មេងចិន", DOLL_CHARACTER_IDS, "cn_k")], "chinese_kid");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("បុរសជប៉ុន", DOLL_CHARACTER_IDS, "jp_m")], "japanese_man");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("នារីជប៉ុន", DOLL_CHARACTER_IDS, "jp_f")], "japanese_woman");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាជប៉ុន", DOLL_CHARACTER_IDS, "jp_e")], "japanese_elder");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ក្មេងជប៉ុន", DOLL_CHARACTER_IDS, "jp_k")], "japanese_kid");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ខ្មោចជប៉ុនស្រី", DOLL_CHARACTER_IDS, "jp_y")], "japanese_yurei");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ខ្មោចខ្មែរស្រី", DOLL_CHARACTER_IDS, "kh_g")], "khmer_ghost_woman");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ខ្លោច ខ្មែរ ស្រី", DOLL_CHARACTER_IDS, "kh_g2")], "khmer_ghost_woman");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("បុរសឥណ្ឌា", DOLL_CHARACTER_IDS, "in_m")], "indian_man");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("នារីឥណ្ឌា", DOLL_CHARACTER_IDS, "in_f")], "indian_woman");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាឥណ្ឌា", DOLL_CHARACTER_IDS, "in_e")], "indian_elder");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ក្មេងឥណ្ឌា", DOLL_CHARACTER_IDS, "in_k")], "indian_kid");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាកូរ៉េ 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "kr_e")], "kr_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយកូរ៉េ 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "kr_gm")], "kr_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារកកូរ៉េ 8 ខែ", DOLL_CHARACTER_IDS, "kr_b")], "kr_male_baby_8m");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាឥណ្ឌា 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "in_e83")], "in_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយឥណ្ណា 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "in_gm83")], "in_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារកឥណ្ឌា 8 ខែ", DOLL_CHARACTER_IDS, "in_b8m")], "in_male_baby_8m");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាថៃ 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "th_e83")], "th_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយថៃ 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "th_gm83")], "th_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារកថៃ 8 ខែ", DOLL_CHARACTER_IDS, "th_b8m")], "th_male_baby_8m");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាវៀតណាម 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "vn_e83")], "vn_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយវៀតណាម 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "vn_gm83")], "vn_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារកវៀតណាម 8 ខែ", DOLL_CHARACTER_IDS, "vn_b8m")], "vn_male_baby_8m");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាហ្វីលីពីន 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "ph_e83")], "ph_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយហ្វីលីពីន 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "ph_gm83")], "ph_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារកហ្វីលីពីន 8 ខែ", DOLL_CHARACTER_IDS, "ph_b8m")], "ph_male_baby_8m");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាម៉ាឡេស៊ី 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "my_e83")], "my_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយម៉ាឡេស៊ី 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "my_gm83")], "my_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារកម៉ាឡេស៊ី 8 ខែ", DOLL_CHARACTER_IDS, "my_b8m")], "my_male_baby_8m");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាអង់គ្លេស 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "en_e83")], "en_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយអង់គ្លេស 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "en_gm83")], "en_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារកអង់គ្លេស 8 ខែ", DOLL_CHARACTER_IDS, "en_b8m")], "en_male_baby_8m");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាបារាំង 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "fr_e83")], "fr_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយបារាំង 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "fr_gm83")], "fr_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារកបារាំង 8 ខែ", DOLL_CHARACTER_IDS, "fr_b8m")], "fr_male_baby_8m");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតារុស្ស៊ី 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "ru_e83")], "ru_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយរុស្ស៊ី 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "ru_gm83")], "ru_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារករុស្ស៊ី 8 ខែ", DOLL_CHARACTER_IDS, "ru_b8m")], "ru_male_baby_8m");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាអាមេរិក 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "us_e83")], "us_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយអាមេរិក 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "us_gm83")], "us_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារកអាមេរិក 8 ខែ", DOLL_CHARACTER_IDS, "us_b8m")], "us_male_baby_8m");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកតាម៉ុងគោល 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "mn_e83")], "mn_male_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("លោកយាយម៉ុងគោល 83 ឆ្នាំ", DOLL_CHARACTER_IDS, "mn_gm83")], "mn_female_elder_83y");
  assert.equal(DOLL_CHARACTER_IDS[pickDollIndexForSpeaker("ទារកម៉ុងគោល 8 ខែ", DOLL_CHARACTER_IDS, "mn_b8m")], "mn_male_baby_8m");

  const env = computeSpeechEnvelope(1.23, 0.4);
  assert.ok(env >= 0 && env <= 1);

  let speaker = createInitialDollState(1440, 900, { startXRatio: 0.3, startYRatio: 0.56 });
  let listener = createInitialDollState(1440, 900, { startXRatio: 0.6, startYRatio: 0.56 });
  let sawSpeak = false;
  let sawListen = false;

  for (let i = 0; i < 160; i += 1) {
    const energy = computeSpeechEnvelope(i * 0.05, 0);
    const rs = stepDollState(speaker, 0.05, [], 1440, 900, () => 0.2, [], "dialogue", {
      index: 0,
      count: 2,
      gatherCenter: { x: 720, y: 500 },
      speakerIndex: 0,
      speakerX: speaker.x,
      speakerY: speaker.y,
      speechEnergy: energy,
      isAudioActive: true,
    });
    const rl = stepDollState(listener, 0.05, [], 1440, 900, () => 0.2, [], "dialogue", {
      index: 1,
      count: 2,
      gatherCenter: { x: 720, y: 500 },
      speakerIndex: 0,
      speakerX: speaker.x,
      speakerY: speaker.y,
      speechEnergy: 0,
      isAudioActive: true,
    });
    speaker = rs.state;
    listener = rl.state;

    if (speaker.behavior === "dialogue_speak") {
      const spPose = computeDollPose(speaker);
      assert.ok(spPose.mouthOpen > 0, "Speaking doll mouth should open");
      sawSpeak = true;
    }
    if (listener.behavior === "dialogue_listen") {
      const lsPose = computeDollPose(listener);
      assert.equal(lsPose.mouthOpen, 0, "Listening doll mouth should remain closed");
      sawListen = true;
    }
  }

  assert.equal(sawSpeak, true, "Active speaker should enter dialogue_speak");
  assert.equal(sawListen, true, "Non-speaker should enter dialogue_listen");
});

test("logo_sleep cycles through walking to Logo, opening door, entering to sleep, reopening, and waking up outside", () => {
  let ctrl = createLogoSleepController(2.0, 2.0);
  const visitedPhases = new Set<string>([ctrl.phase]);
  let lead = createInitialDollState(1440, 900, { startXRatio: 0.45, startYRatio: 0.58 });
  let sawDoorOpen = false;
  let sawSleepingHidden = false;
  let sawExitStretch = false;
  let sawWakeFullScale = false;

  for (let i = 0; i < 420; i += 1) {
    ctrl = stepLogoSleepController(ctrl, 0.05, 4);
    visitedPhases.add(ctrl.phase);
    const doorVis = getLogoDoorVisualState(ctrl.phase);
    if (doorVis === "open") sawDoorOpen = true;

    const res = stepDollState(lead, 0.05, [], 1440, 900, () => 0.25, [], "logo_sleep", {
      index: 0,
      count: 4,
      gatherCenter: { x: 720, y: 500 },
      logoDoor: { x: 52, y: 48, phase: ctrl.phase, phaseElapsed: ctrl.timer },
    });
    lead = res.state;
    const pose = computeDollPose(lead);
    assert.ok(Number.isFinite(pose.bodyOffsetY) && Number.isFinite(pose.mouthOpen));

    if (ctrl.phase === "sleep" && lead.doorScale === 0) {
      sawSleepingHidden = true;
    }
    if (ctrl.phase === "exit" && lead.behavior === "logo_exit_door") {
      sawExitStretch = true;
    }
    if (ctrl.phase === "awake_play" && lead.doorScale > 0.95) {
      sawWakeFullScale = true;
    }
  }

  for (const expected of ["walk_in", "open_in", "enter", "sleep", "open_out", "exit", "awake_play"]) {
    assert.ok(visitedPhases.has(expected), `Expected logo_sleep phase: ${expected}`);
  }
  assert.equal(sawDoorOpen, true);
  assert.equal(sawSleepingHidden, true);
  assert.equal(sawExitStretch, true);
  assert.equal(sawWakeFullScale, true);
});

test("multi-doll catalog defines 252 distinct staggered mythic, Khmer, Khmer male & female life stages, Chinese Hanfu, Chinese male & female life stages, Japanese Kimono & Yūrei & Japanese male & female life stages, Korean Hanbok & modern male & female life stages, Indian traditional & male & female life stages, Thai silk & traditional male & female life stages, Vietnamese Ao Dai male & female life stages, Filipino Barong & Terno male & female life stages, Malaysian Baju Melayu & Kurung male & female life stages, British/English Tweed & Tudor rose male & female life stages, French Breton & Beret male & female life stages, Russian Ushanka & Sarafan male & female life stages, American Varsity & Rancher male & female life stages, and Mongolian Deel & Loovuuz male & female life stages", () => {
  assert.equal(DOLL_CHARACTER_IDS.length, 252);
  assert.equal(DOLL_MYTHIC_IDS.length, 4);
  assert.equal(DOLL_KRAMA_IDS.length, 4);
  assert.equal(DOLL_PEOPLE_IDS.length, 9);
  assert.equal(DOLL_KHMER_FEMALE_LIFE_IDS.length, 9);
  assert.equal(DOLL_KHMER_MALE_LIFE_IDS.length, 9);
  assert.equal(DOLL_CHINESE_IDS.length, 4);
  assert.equal(DOLL_CHINESE_LIFE_IDS.length, 8);
  assert.equal(DOLL_CHINESE_FEMALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_JAPANESE_IDS.length, 5);
  assert.equal(DOLL_JAPANESE_MALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_JAPANESE_FEMALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_KOREAN_MALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_KOREAN_FEMALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_INDIAN_IDS.length, 4);
  assert.equal(DOLL_INDIAN_MALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_INDIAN_FEMALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_THAI_MALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_THAI_FEMALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_VIETNAMESE_MALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_VIETNAMESE_FEMALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_FILIPINO_MALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_FILIPINO_FEMALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_MALAYSIAN_MALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_MALAYSIAN_FEMALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_ENGLISH_MALE_LIFE_IDS.length, 8);
  assert.equal(DOLL_ENGLISH_FEMALE_LIFE_IDS.length, 8);
  assert.deepEqual(
    [
      ...DOLL_MYTHIC_IDS,
      ...DOLL_PEOPLE_IDS,
      ...DOLL_KHMER_FEMALE_LIFE_IDS,
      ...DOLL_KHMER_MALE_LIFE_IDS,
      ...DOLL_CHINESE_IDS,
      ...DOLL_CHINESE_LIFE_IDS,
      ...DOLL_CHINESE_FEMALE_LIFE_IDS,
      ...DOLL_JAPANESE_IDS,
      ...DOLL_JAPANESE_MALE_LIFE_IDS,
      ...DOLL_JAPANESE_FEMALE_LIFE_IDS,
      ...DOLL_KOREAN_MALE_LIFE_IDS,
      ...DOLL_KOREAN_FEMALE_LIFE_IDS,
      ...DOLL_INDIAN_IDS,
      ...DOLL_INDIAN_MALE_LIFE_IDS,
      ...DOLL_INDIAN_FEMALE_LIFE_IDS,
      ...DOLL_THAI_MALE_LIFE_IDS,
      ...DOLL_THAI_FEMALE_LIFE_IDS,
      ...DOLL_VIETNAMESE_MALE_LIFE_IDS,
      ...DOLL_VIETNAMESE_FEMALE_LIFE_IDS,
      ...DOLL_FILIPINO_MALE_LIFE_IDS,
      ...DOLL_FILIPINO_FEMALE_LIFE_IDS,
      ...DOLL_MALAYSIAN_MALE_LIFE_IDS,
      ...DOLL_MALAYSIAN_FEMALE_LIFE_IDS,
      ...DOLL_ENGLISH_MALE_LIFE_IDS,
      ...DOLL_ENGLISH_FEMALE_LIFE_IDS,
      ...DOLL_FRENCH_MALE_LIFE_IDS,
      ...DOLL_FRENCH_FEMALE_LIFE_IDS,
      ...DOLL_RUSSIAN_MALE_LIFE_IDS,
      ...DOLL_RUSSIAN_FEMALE_LIFE_IDS,
      ...DOLL_AMERICAN_MALE_LIFE_IDS,
      ...DOLL_AMERICAN_FEMALE_LIFE_IDS,
      ...DOLL_MONGOLIAN_MALE_LIFE_IDS,
      ...DOLL_MONGOLIAN_FEMALE_LIFE_IDS,
    ],
    [...DOLL_CHARACTER_IDS]
  );
  for (const id of DOLL_KRAMA_IDS) {
    assert.ok(DOLL_PEOPLE_IDS.includes(id));
    assert.ok(DOLL_CHARACTER_CATALOG[id].descKm.includes("ក្រមា"));
  }

  const spawns = DOLL_CHARACTER_IDS.map((id) => {
    const cfg = DOLL_CHARACTER_CATALOG[id];
    assert.ok(cfg.nameKm.length > 0);
    return {
      id,
      nameKm: cfg.nameKm,
      group: cfg.group,
      state: createInitialDollState(1440, 900, {
        startXRatio: cfg.startXRatio,
        startYRatio: cfg.startYRatio,
        initialGesture: cfg.initialGesture,
        initialPhase: cfg.initialPhase,
      }),
    };
  });

  // Verify group tagging and distinct Khmer names
  for (const id of DOLL_MYTHIC_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "mythic");
  }
  for (const id of DOLL_PEOPLE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "people");
  }
  for (const id of DOLL_CHINESE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "chinese");
  }
  for (const id of DOLL_JAPANESE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "japanese");
  }
  for (const id of DOLL_JAPANESE_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "japanese");
  }
  for (const id of DOLL_JAPANESE_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "japanese");
  }
  for (const id of DOLL_KOREAN_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "korean");
  }
  for (const id of DOLL_KOREAN_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "korean");
  }
  for (const id of DOLL_INDIAN_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "indian");
  }
  for (const id of DOLL_INDIAN_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "indian");
  }
  for (const id of DOLL_INDIAN_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "indian");
  }
  for (const id of DOLL_THAI_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "thai");
  }
  for (const id of DOLL_THAI_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "thai");
  }
  for (const id of DOLL_VIETNAMESE_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "vietnamese");
  }
  for (const id of DOLL_VIETNAMESE_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "vietnamese");
  }
  for (const id of DOLL_FILIPINO_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "filipino");
  }
  for (const id of DOLL_FILIPINO_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "filipino");
  }
  for (const id of DOLL_MALAYSIAN_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "malaysian");
  }
  for (const id of DOLL_MALAYSIAN_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "malaysian");
  }
  for (const id of DOLL_ENGLISH_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "english");
  }
  for (const id of DOLL_ENGLISH_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "english");
  }
  for (const id of DOLL_FRENCH_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "french");
  }
  for (const id of DOLL_FRENCH_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "french");
  }
  for (const id of DOLL_RUSSIAN_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "russian");
  }
  for (const id of DOLL_RUSSIAN_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "russian");
  }
  for (const id of DOLL_AMERICAN_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "american");
  }
  for (const id of DOLL_AMERICAN_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "american");
  }
  for (const id of DOLL_MONGOLIAN_MALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "mongolian");
  }
  for (const id of DOLL_MONGOLIAN_FEMALE_LIFE_IDS) {
    assert.equal(DOLL_CHARACTER_CATALOG[id].group, "mongolian");
  }
  assert.equal(new Set(spawns.map((s) => s.nameKm)).size, 252);

  // Verify well-separated 2D spawn positions across all 252 dolls
  for (let i = 0; i < spawns.length; i += 1) {
    for (let j = i + 1; j < spawns.length; j += 1) {
      const dist = Math.hypot(
        spawns[i].state.x - spawns[j].state.x,
        spawns[i].state.y - spawns[j].state.y
      );
      assert.ok(
        dist >= 50,
        `${spawns[i].id} and ${spawns[j].id} too close (${dist.toFixed(1)}px)`
      );
    }
  }
  // Verify mythic, krama, chinese, japanese, and indian dolls each start with varied gestures
  const mythicGestures = new Set(DOLL_MYTHIC_IDS.map((id) => DOLL_CHARACTER_CATALOG[id].initialGesture));
  const kramaGestures = new Set(DOLL_KRAMA_IDS.map((id) => DOLL_CHARACTER_CATALOG[id].initialGesture));
  const chineseGestures = new Set(DOLL_CHINESE_IDS.map((id) => DOLL_CHARACTER_CATALOG[id].initialGesture));
  const japaneseGestures = new Set(DOLL_JAPANESE_IDS.map((id) => DOLL_CHARACTER_CATALOG[id].initialGesture));
  const indianGestures = new Set(DOLL_INDIAN_IDS.map((id) => DOLL_CHARACTER_CATALOG[id].initialGesture));
  assert.equal(mythicGestures.size, 4);
  assert.equal(kramaGestures.size, 4);
  assert.equal(chineseGestures.size, 4);
  assert.equal(japaneseGestures.size, 5);
  assert.equal(indianGestures.size, 4);
});

test("stepDollState transitions from roam to approach, jump_up, bonk_button, and emits bonk event", () => {
  let state = createInitialDollState(1440, 900);
  let sawJump = false;
  let sawBonk = false;
  let sawCelebrate = false;
  let totalBonkEvents = 0;

  // Deterministic stepping for ~10 simulated seconds
  const rngSeq = [0.2, 0.3, 0.7, 0.1, 0.5, 0.4, 0.25, 0.8];
  let rngIdx = 0;
  const rng = () => rngSeq[rngIdx++ % rngSeq.length];

  for (let i = 0; i < 240; i++) {
    const res = stepDollState(state, 0.05, SAMPLE_BUTTONS, 1440, 900, rng);
    state = res.state;
    if (state.behavior === "jump_up") sawJump = true;
    if (state.behavior === "bonk_button") sawBonk = true;
    if (state.behavior === "celebrate") sawCelebrate = true;
    if (res.bonkEvent) {
      totalBonkEvents += 1;
      assert.ok(res.bonkEvent.x > 0 && res.bonkEvent.y > 0);
    }
    // Always stays clamped inside viewport
    assert.ok(state.x >= 64 && state.x <= 1440 - 64);
    assert.ok(state.y >= 90 && state.y <= 900 - 44);
  }

  assert.equal(sawJump, true, "Doll should jump up toward buttons");
  assert.equal(sawBonk, true, "Doll should playfully bonk/tap buttons");
  assert.equal(sawCelebrate, true, "Doll should celebrate after hitting a button");
  assert.ok(totalBonkEvents >= 1, "At least one bonk event should fire");
});

test("computeDollPose returns distinct, finite joint poses across gestures and bonk state", () => {
  const base = createInitialDollState(1440, 900);
  const wavePose = computeDollPose({ ...base, gesture: "wave", phase: 1.2 });
  const bowPose = computeDollPose({ ...base, gesture: "bow", phase: 1.2 });
  const bonkPose = computeDollPose({
    ...base,
    behavior: "bonk_button",
    phase: 2.0,
  });

  assert.notEqual(wavePose.rightArmX, bowPose.rightArmX);
  assert.ok(bonkPose.hammerSwing !== 0);
  assert.ok(Number.isFinite(bonkPose.bodyOffsetY));
  assert.ok(Number.isFinite(bonkPose.squashY));
});

test("emotion catalog defines all 47 canonical human emotions across 5 groups with legacy alias migration", () => {
  assert.equal(DOLL_EMOTIONS.length, 47);
  assert.deepEqual(
    [...EMOTION_GROUPS],
    ["positive", "negative", "reactive", "social", "conversational"]
  );
  assert.equal(getEmotionsByGroup("positive").length, 10);
  assert.equal(getEmotionsByGroup("negative").length, 10);
  assert.equal(getEmotionsByGroup("reactive").length, 7);
  assert.equal(getEmotionsByGroup("social").length, 10);
  assert.equal(getEmotionsByGroup("conversational").length, 10);
  assert.equal(getEmotionsByGroup("all").length, 47);

  // Backward compatibility for the 5 renamed legacy short IDs
  assert.equal(normalizeDollEmotion("happy"), "joy_happy");
  assert.equal(normalizeDollEmotion("fear"), "scared_fearful");
  assert.equal(normalizeDollEmotion("surprise"), "surprised");
  assert.equal(normalizeDollEmotion("disgust"), "disgusted");
  assert.equal(normalizeDollEmotion("shy"), "shy_bashful");
  assert.equal(normalizeDollEmotion("unknown_value"), "joy_happy");

  const prompts = new Set<string>();
  const labels = new Set<string>();
  for (const id of DOLL_EMOTIONS) {
    const meta = DOLL_EMOTION_CATALOG[id];
    assert.ok(meta.labelKm.length > 0);
    assert.ok(meta.labelEn.length > 0);
    assert.ok(meta.summaryKm.length > 0);
    assert.ok(meta.pacingKm.length > 0);
    assert.ok(meta.promptEn.startsWith("[Subject], "));
    assert.ok(meta.phaseSpeed > 0 && meta.moveSpeedMultiplier > 0);
    prompts.add(meta.promptEn);
    labels.add(meta.labelKm);
    const next = pickNextEmotion(id, () => 0.37);
    assert.notEqual(next, id);
    assert.ok(DOLL_EMOTIONS.includes(next));
  }
  assert.equal(prompts.size, 47);
  assert.equal(labels.size, 47);
});

test("emotion catalog includes unique best location, lighting & color, copyable location prompts, and valid 3D lighting profiles for all 47 emotions", () => {
  const locations = new Set<string>();
  const lightings = new Set<string>();
  const locationPrompts = new Set<string>();

  for (const id of DOLL_EMOTIONS) {
    const meta = DOLL_EMOTION_CATALOG[id];
    assert.ok(meta.bestLocationsKm.trim().length > 0);
    assert.ok(meta.lightingColorKm.trim().length > 0);
    assert.ok(meta.locationPromptEn.trim().length > 15);
    locations.add(meta.bestLocationsKm);
    lightings.add(meta.lightingColorKm);
    locationPrompts.add(meta.locationPromptEn);

    const combined = buildCombinedEmotionPrompt(id);
    assert.ok(combined.includes(meta.promptEn));
    assert.ok(combined.includes(meta.locationPromptEn));

    const lighting = resolveEmotionLightingProfile(id);
    assert.ok(Number.isFinite(lighting.keyLightIntensity) && lighting.keyLightIntensity > 0);
    assert.ok(lighting.fogColor >= 0 && lighting.keyLightColor >= 0 && lighting.rimLightColor >= 0);
  }

  assert.equal(locations.size, 47);
  assert.equal(lightings.size, 47);
  assert.equal(locationPrompts.size, 47);
  assert.equal(
    DOLL_EMOTION_CATALOG.joy_happy.locationPromptEn,
    "sunlit outdoor cafe terrace, morning golden rays, vibrant warm palette, soft bokeh background"
  );
  assert.equal(
    DOLL_EMOTION_CATALOG.bored.locationPromptEn,
    "empty late-night office cubicle, pale fluorescent glow, flat monotonous tones, quiet claustrophobic mood"
  );
});

test("computeDollPose differentiates facial expressions and body language across all 47 emotions", () => {
  const base = createInitialDollState(1440, 900);
  const poses = Object.fromEntries(
    DOLL_EMOTIONS.map((emotion) => [
      emotion,
      computeDollPose({ ...base, behavior: "roam", gesture: "walk", emotion, phase: 1.5 }),
    ])
  );

  for (const id of DOLL_EMOTIONS) {
    const p = poses[id];
    assert.ok(Number.isFinite(p.leftBrowY) && Number.isFinite(p.rightBrowY));
    assert.ok(Number.isFinite(p.leftBrowRotZ) && Number.isFinite(p.rightBrowRotZ));
    assert.ok(Number.isFinite(p.eyeScaleX) && Number.isFinite(p.eyeScaleY));
    assert.ok(Number.isFinite(p.mouthCurve) && Number.isFinite(p.mouthScaleX));
    assert.ok(Number.isFinite(p.blushBoost) && Number.isFinite(p.noseCrinkle));
  }

  // Joyful smiles brightly; sad droops brows and frowns with downcast eyes
  assert.ok(poses.joy_happy.mouthCurve > 0.7);
  assert.ok(poses.sad.mouthCurve < -0.7);
  assert.ok(poses.sad.eyeOffsetY < 0);
  assert.ok(poses.sad.leftBrowRotZ > 0.3);

  // Angry slants brows sharply inward; surprised/shocked raise brows high with wide eyes & parted mouth
  assert.ok(poses.angry.leftBrowRotZ < -0.4);
  assert.ok(poses.surprised.leftBrowY > 0.04);
  assert.ok(poses.surprised.eyeScaleY > 1.2);
  assert.ok(poses.surprised.mouthOpen > 0.45);
  assert.ok(poses.shocked.eyeScaleY > 1.25);

  // Fear opens eyes wide; disgusted crinkles nose & curls mouth asymmetrically
  assert.ok(poses.scared_fearful.eyeScaleX > 1.15 && poses.scared_fearful.eyeScaleY > 1.2);
  assert.ok(poses.disgusted.noseCrinkle > 0.8);
  assert.ok(Math.abs(poses.disgusted.mouthRotZ) > 0.15);

  // Shy blushes warmly and tucks chin; proud stands upright with chin lifted; bored droops eyelids with cheek-on-palm arm
  assert.ok(poses.shy_bashful.blushBoost > 0.8);
  assert.ok(poses.shy_bashful.headTiltX > 0.2);
  assert.ok(poses.proud.headTiltX < -0.1 && poses.proud.bodyTiltX < -0.05);
  assert.ok(poses.bored.eyeScaleY < 0.55);
  assert.ok(poses.bored.rightArmX < -1.5);
  assert.ok(poses.exhausted_tired.eyeScaleY < 0.5);
});

test("stepDollState locks manual emotion mode, triggers surprised/shocked freeze beat, and reacts intelligently to peers", () => {
  let state = createInitialDollState(1440, 900, { initialEmotion: "joy_happy" });

  // Switch manually to surprised -> triggers brief freeze frame beat
  const rSurprise = stepDollState(state, 0.05, [], 1440, 900, () => 0.4, [], "roam", undefined, "surprised");
  assert.equal(rSurprise.state.emotion, "surprised");
  assert.ok(rSurprise.state.emotionFreezeTimer > 0, "Surprised should start with a brief freeze-frame beat");

  // Shocked also triggers freeze beat
  const rShock = stepDollState(state, 0.05, [], 1440, 900, () => 0.4, [], "roam", undefined, "shocked");
  assert.equal(rShock.state.emotion, "shocked");
  assert.ok(rShock.state.emotionFreezeTimer > 0, "Shocked should start with a brief freeze-frame beat");

  // Lock manually to sad -> stays sad and moves slower than joy_happy
  const happyMove = stepDollState(
    createInitialDollState(1440, 900, { initialEmotion: "joy_happy", startXRatio: 0.2, startYRatio: 0.5 }),
    0.05,
    [],
    1440,
    900,
    () => 0.4,
    [],
    "roam",
    undefined,
    "joy_happy"
  );
  const sadMove = stepDollState(
    createInitialDollState(1440, 900, { initialEmotion: "sad", startXRatio: 0.2, startYRatio: 0.5 }),
    0.05,
    [],
    1440,
    900,
    () => 0.4,
    [],
    "roam",
    undefined,
    "sad"
  );
  assert.ok(
    Math.hypot(happyMove.state.x - 1440 * 0.2, happyMove.state.y - 900 * 0.5) >
      Math.hypot(sadMove.state.x - 1440 * 0.2, sadMove.state.y - 900 * 0.5),
    "Happy pacing should move faster than heavy sad pacing"
  );

  // Auto mode in gather style reacts empathetically to a sad peer
  const gatheringState = {
    ...createInitialDollState(1440, 900, { initialEmotion: "joy_happy" }),
    behavior: "gather_chat" as const,
    emotionTimer: 0.01,
  };
  const reacted = stepDollState(
    gatheringState,
    0.05,
    [],
    1440,
    900,
    () => 0.1,
    [],
    "gather",
    { index: 0, count: 2, gatherCenter: { x: 720, y: 450 }, peerEmotion: "sad" },
    "auto"
  );
  assert.equal(reacted.state.emotion, "sympathetic_compassionate");

  // Direct peer reaction engine verification
  assert.equal(resolveSmartSocialReaction("joy_happy", "angry", "doll").relationshipTag, "calm_down");
  assert.equal(resolveSmartSocialReaction("joy_happy", "scared_fearful", "doll").relationshipTag, "protect");
  assert.equal(resolveSmartSocialReaction("joy_happy", "bored", "doll").relationshipTag, "playful_tease");

  // Auto mode cycles through multiple emotions over simulated time
  state = createInitialDollState(1440, 900, { initialEmotion: "joy_happy" });
  const visited = new Set<string>([state.emotion]);
  for (let i = 0; i < 240; i += 1) {
    const res = stepDollState(state, 0.08, SAMPLE_BUTTONS, 1440, 900, () => (i * 0.17) % 1, [], "roam", undefined, "auto");
    state = res.state;
    visited.add(state.emotion);
  }
  assert.ok(visited.size >= 3, "Auto mode should cycle through multiple emotions naturally");
});

