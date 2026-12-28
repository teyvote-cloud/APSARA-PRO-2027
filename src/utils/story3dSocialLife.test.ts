import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createSocialActorRuntime,
  ensureConversationalHook,
  resolveConversationalPace,
  stepSocialActorBehavior,
  type SocialActorRuntime,
  type SocialPeerSnapshot,
} from "./story3dSocialLife.ts";
import { getStageShopTargets } from "./story3dStageTerrain.ts";

describe("story3dSocialLife", () => {
  it("guides two characters to walk up, greet, and exchange conversational speaking/listening turns", () => {
    const a = createSocialActorRuntime("actor_a", -1.4, 0, 0.2, 0);
    const b = createSocialActorRuntime("actor_b", 1.4, 0, -0.2, 1);
    a.phaseDuration = 0.05;
    b.phaseDuration = 1.8;

    const all = new Map<string, SocialActorRuntime>([
      [a.id, a],
      [b.id, b],
    ]);

    let sawWalkToPeer = false;
    let sawGreet = false;
    let sawSpeak = false;
    let sawListen = false;
    let sawBubble = false;
    let sawFarewell = false;

    for (let i = 0; i < 440; i += 1) {
      const peers: SocialPeerSnapshot[] = [
        { id: a.id, kind: "doll", x: a.x, z: a.z, radius: 0.34, isAvailable: true },
        { id: b.id, kind: "doll", x: b.x, z: b.z, radius: 0.34, isAvailable: true },
      ];
      stepSocialActorBehavior({ rt: a, allRuntimes: all, peers, ownRadius: 0.34, dt: 0.05, wallTimeSec: i * 0.05 });
      stepSocialActorBehavior({ rt: b, allRuntimes: all, peers, ownRadius: 0.34, dt: 0.05, wallTimeSec: i * 0.05 });

      if (a.phase === "walk_to_peer" || b.phase === "walk_to_peer") sawWalkToPeer = true;
      if (a.phase === "greet" || b.phase === "greet") sawGreet = true;
      if (a.phase === "chat_speak" || b.phase === "chat_speak") sawSpeak = true;
      if (a.phase === "chat_listen" || b.phase === "chat_listen") sawListen = true;
      if (a.bubbleVisible || b.bubbleVisible) sawBubble = true;
      if (a.phase === "farewell_stroll" || b.phase === "farewell_stroll") sawFarewell = true;

      const minDist = Math.hypot(a.x - b.x, a.z - b.z);
      assert.ok(minDist >= 0.5, `Characters should never clip through each other, got dist=${minDist}`);
    }

    assert.equal(sawWalkToPeer || sawGreet, true, "Expected characters to approach and greet each other");
    assert.equal(sawGreet, true, "Expected mutual greeting phase");
    assert.equal(sawSpeak, true, "Expected conversational speaking turn");
    assert.equal(sawListen, true, "Expected attentive listening turn");
    assert.equal(sawBubble, true, "Expected mini Khmer greeting/chat bubble");
    assert.equal(sawFarewell, true, "Expected friendly farewell stroll after chatting");
  });

  it("keeps solo characters alive with human everyday activities and admiring nearby cars", () => {
    const solo = createSocialActorRuntime("solo_1", -0.8, 0, 0, 2);
    solo.phaseDuration = 0.05;
    const all = new Map<string, SocialActorRuntime>([[solo.id, solo]]);
    const peers: SocialPeerSnapshot[] = [
      { id: solo.id, kind: "doll", x: solo.x, z: solo.z, radius: 0.34, isAvailable: true },
      { id: "car_1", kind: "vehicle", x: 1.0, z: 0.2, radius: 0.58, isAvailable: false },
    ];

    let sawSoloActivity = false;
    for (let i = 0; i < 80; i += 1) {
      peers[0].x = solo.x;
      peers[0].z = solo.z;
      stepSocialActorBehavior({ rt: solo, allRuntimes: all, peers, ownRadius: 0.34, dt: 0.05, wallTimeSec: i * 0.05 });
      if (solo.phase === "solo_activity") sawSoloActivity = true;
    }

    assert.equal(sawSoloActivity, true, "Expected solo character to perform natural human activities");
  });

  it("recognizes peer emotions and responds with empathetic reactions, personal space, and Khmer lines", () => {
    const helper = createSocialActorRuntime("helper", -1.2, 0, 0, 0);
    const sadFriend = createSocialActorRuntime("sad_friend", 0.9, 0, Math.PI, 1);
    helper.phaseDuration = 0.02;
    helper.seed = 0.1; // ensure roll < 0.74 so helper approaches peer
    sadFriend.phaseDuration = 2.0;

    const all = new Map<string, SocialActorRuntime>([
      [helper.id, helper],
      [sadFriend.id, sadFriend],
    ]);
    const peers: SocialPeerSnapshot[] = [
      { id: helper.id, kind: "doll", x: helper.x, z: helper.z, radius: 0.34, isAvailable: true, emotion: "joy_happy" },
      { id: sadFriend.id, kind: "doll", x: sadFriend.x, z: sadFriend.z, radius: 0.34, isAvailable: true, emotion: "sad" },
    ];

    stepSocialActorBehavior({
      rt: helper,
      allRuntimes: all,
      peers,
      ownRadius: 0.34,
      dt: 0.05,
      wallTimeSec: 0.1,
      ownEmotion: "joy_happy",
    });

    assert.equal(helper.currentEmotion, "sympathetic_compassionate");
    assert.equal(helper.reactionTag, "comfort");
    assert.equal(helper.intentLabelKm, "លួងលោម");
    assert.equal(helper.greetStyle, "sampeah");

    // Verify angry peer causes calm de-escalation & extra personal space
    const calmer = createSocialActorRuntime("calmer", -1.2, 0, 0, 0);
    const angryPeer = createSocialActorRuntime("angry_peer", 1.1, 0, Math.PI, 2);
    calmer.phaseDuration = 0.02;
    calmer.seed = 0.1;
    const all2 = new Map<string, SocialActorRuntime>([
      [calmer.id, calmer],
      [angryPeer.id, angryPeer],
    ]);
    stepSocialActorBehavior({
      rt: calmer,
      allRuntimes: all2,
      peers: [
        { id: calmer.id, kind: "doll", x: calmer.x, z: calmer.z, radius: 0.34, isAvailable: true, emotion: "joy_happy" },
        { id: angryPeer.id, kind: "doll", x: angryPeer.x, z: angryPeer.z, radius: 0.34, isAvailable: true, emotion: "angry" },
      ],
      ownRadius: 0.34,
      dt: 0.05,
      wallTimeSec: 0.2,
      ownEmotion: "joy_happy",
    });

    assert.equal(calmer.currentEmotion, "patient");
    assert.equal(calmer.reactionTag, "calm_down");
    assert.ok(calmer.personalSpaceBonus > 0.2, "Expected wider personal space around an angry peer");
  });

  it("supports Turn-Taking hooks, Pacing Shift (banter vs reflective), and conversational micro-beats", () => {
    // 1. Flat statement gets a conversational hook question appended
    const hooked = ensureConversationalHook("បាទ ពិតជាអស្ចារ្យមែន!", 0.0);
    assert.ok(hooked.includes("?"), `Expected hook question in "${hooked}"`);
    assert.ok(hooked.includes("ហើយបងឯងធ្លាប់ជួបអ៊ីចឹងដែរទេ?"));

    // Existing question is preserved unchanged
    const alreadyHooked = "ចុះអ្នកគិតយ៉ាងម៉េចដែរ?";
    assert.equal(ensureConversationalHook(alreadyHooked, 0.5), alreadyHooked);

    // 2. Pacing Shift contrasts fast banter against slow recalling/reassuring
    const banterPace = resolveConversationalPace("quick_banter", false);
    const recallingPace = resolveConversationalPace("recalling_digressing", true);
    assert.equal(banterPace.paceMode, "banter");
    assert.equal(recallingPace.paceMode, "reflective");
    assert.ok(banterPace.baseDurationSec < recallingPace.baseDurationSec);
    assert.ok(banterPace.talkFreq > recallingPace.talkFreq);

    // Neutral emotion alternates between fast and slow turns
    assert.equal(resolveConversationalPace("asking_probing", false).paceMode, "banter");
    assert.equal(resolveConversationalPace("asking_probing", true).paceMode, "reflective");

    // 3. Live micro-beats (breath-in, micro-nod, glance-away) fire during reflective chat_speak
    const speaker = createSocialActorRuntime("speaker", -0.6, 0, 0, 0);
    const listener = createSocialActorRuntime("listener", 0.6, 0, Math.PI, 1);
    speaker.phase = "chat_speak";
    speaker.partnerId = listener.id;
    speaker.paceMode = "reflective";
    speaker.phaseDuration = 3.2;
    speaker.turnsRemaining = 2;
    speaker.baseEmotion = "recalling_digressing";
    speaker.currentEmotion = "recalling_digressing";
    listener.phase = "chat_listen";
    listener.partnerId = speaker.id;
    listener.paceMode = "reflective";
    listener.phaseDuration = 3.2;
    listener.turnsRemaining = 2;

    const all = new Map<string, SocialActorRuntime>([
      [speaker.id, speaker],
      [listener.id, listener],
    ]);
    const peers: SocialPeerSnapshot[] = [
      { id: speaker.id, kind: "doll", x: speaker.x, z: speaker.z, radius: 0.34, isAvailable: true, emotion: "recalling_digressing" },
      { id: listener.id, kind: "doll", x: listener.x, z: listener.z, radius: 0.34, isAvailable: true, emotion: "affirming_agreeing" },
    ];

    let maxBreath = 0;
    let maxGlance = 0;
    let maxMicroNod = 0;
    for (let i = 0; i < 40; i += 1) {
      stepSocialActorBehavior({
        rt: speaker,
        allRuntimes: all,
        peers,
        ownRadius: 0.34,
        dt: 0.05,
        wallTimeSec: i * 0.05,
        ownEmotion: "recalling_digressing",
      });
      stepSocialActorBehavior({
        rt: listener,
        allRuntimes: all,
        peers,
        ownRadius: 0.34,
        dt: 0.05,
        wallTimeSec: i * 0.05,
        ownEmotion: "affirming_agreeing",
      });
      maxBreath = Math.max(maxBreath, speaker.breathInAmount);
      maxGlance = Math.max(maxGlance, speaker.glanceAwayAmount);
      maxMicroNod = Math.max(maxMicroNod, listener.microNodAmount);
    }

    assert.ok(maxBreath > 0.25, `Expected breath-in micro-beat, got ${maxBreath}`);
    assert.ok(maxGlance > 0.2, `Expected glance-away micro-beat while recalling, got ${maxGlance}`);
    assert.ok(maxMicroNod > 0.25, `Expected micro-nod while listening, got ${maxMicroNod}`);
  });

  it("drives Master Auto-Life low-energy sleep recovery, open-shop buying, and autonomous daily life states", () => {
    // 1. Low-energy character automatically rests/sleeps and recharges energy
    const tiredActor = createSocialActorRuntime("tired_1", -0.5, 0, 0, 0);
    tiredActor.energy = 12;
    tiredActor.phase = "idle_look";
    tiredActor.phaseTimer = 0;
    tiredActor.phaseDuration = 0.02;
    const tiredMap = new Map<string, SocialActorRuntime>([[tiredActor.id, tiredActor]]);
    const tiredPeers: SocialPeerSnapshot[] = [
      { id: tiredActor.id, kind: "doll", x: tiredActor.x, z: tiredActor.z, radius: 0.34, isAvailable: true },
    ];

    let sawSleepOrRest = false;
    let maxSleepOrRestAmt = 0;
    for (let i = 0; i < 60; i += 1) {
      stepSocialActorBehavior({
        rt: tiredActor,
        allRuntimes: tiredMap,
        peers: tiredPeers,
        ownRadius: 0.34,
        dt: 0.05,
        wallTimeSec: i * 0.05,
        autoLife: true,
      });
      tiredPeers[0].x = tiredActor.x;
      tiredPeers[0].z = tiredActor.z;
      const tiredPhase: string = tiredActor.phase;
      if (
        tiredPhase === "solo_activity" &&
        (tiredActor.soloActivity === "sleep" || tiredActor.soloActivity === "rest")
      ) {
        sawSleepOrRest = true;
      }
      maxSleepOrRestAmt = Math.max(maxSleepOrRestAmt, tiredActor.sleepAmount, tiredActor.restAmount);
    }
    assert.equal(sawSleepOrRest, true, "Expected low-energy character to sleep or rest");
    assert.ok(maxSleepOrRestAmt > 0.3, `Expected visible sleep/rest pose weight, got ${maxSleepOrRestAmt}`);
    assert.ok(tiredActor.energy > 15, `Expected energy to recover while sleeping/resting, got ${tiredActor.energy}`);

    // 2. Character with open shop target can walk to doorway, enter, and buy goods
    const shopper = createSocialActorRuntime("shopper_1", 0, 1.2, Math.PI, 3);
    shopper.energy = 90;
    shopper.phase = "shop_walk";
    shopper.shopStage = "to_door";
    shopper.targetShopId = "shop_1";
    shopper.targetX = 0;
    shopper.targetZ = 0.6;
    shopper.phaseTimer = 0;
    shopper.phaseDuration = 10;
    const shops = [
      {
        id: "shop_1",
        propType: "shop_cafe",
        labelKm: "ហាងកាហ្វេ",
        isOpen: true,
        doorOutsideX: 0,
        doorOutsideZ: 0.6,
        counterX: 0,
        counterZ: -0.1,
        counterFaceYaw: Math.PI,
      },
    ];
    const shopMap = new Map<string, SocialActorRuntime>([[shopper.id, shopper]]);
    let sawShopBuy = false;
    let maxShopAmt = 0;
    for (let i = 0; i < 140; i += 1) {
      stepSocialActorBehavior({
        rt: shopper,
        allRuntimes: shopMap,
        peers: [{ id: shopper.id, kind: "doll", x: shopper.x, z: shopper.z, radius: 0.34, isAvailable: true }],
        ownRadius: 0.34,
        dt: 0.05,
        wallTimeSec: i * 0.05,
        autoLife: true,
        shops,
      });
      const shopperPhase: string = shopper.phase;
      if (shopperPhase === "shop_buy") sawShopBuy = true;
      maxShopAmt = Math.max(maxShopAmt, shopper.shopAmount);
    }
    assert.equal(sawShopBuy, true, "Expected shopper to reach the counter and enter shop_buy");
    assert.ok(maxShopAmt > 0.3, `Expected visible shop gesture weight, got ${maxShopAmt}`);
  });

  it("enforces strict single-speaker turn-taking so other characters wait silently until the speaker finishes", () => {
    // 4 characters forming 2 independent dialogue pairs on the same stage
    const a1 = createSocialActorRuntime("a1", -2.2, 0, 0.4, 0);
    const a2 = createSocialActorRuntime("a2", -1.2, 0, -0.4, 1);
    const b1 = createSocialActorRuntime("b1", 1.2, 0, 0.4, 2);
    const b2 = createSocialActorRuntime("b2", 2.2, 0, -0.4, 3);

    a1.partnerId = a2.id;
    a2.partnerId = a1.id;
    a1.phase = "greet";
    a2.phase = "greet";
    a1.phaseDuration = 1.1;
    a2.phaseDuration = 1.1;
    a1.turnsRemaining = 2;
    a2.turnsRemaining = 2;
    a1.chatLineKm = "សួស្ដី A2!";
    a2.chatLineKm = "ជម្រាបសួរ A1!";

    b1.partnerId = b2.id;
    b2.partnerId = b1.id;
    b1.phase = "greet";
    b2.phase = "greet";
    b1.phaseDuration = 1.1;
    b2.phaseDuration = 1.1;
    b1.turnsRemaining = 2;
    b2.turnsRemaining = 2;
    b1.chatLineKm = "សួស្ដី B2!";
    b2.chatLineKm = "ជម្រាបសួរ B1!";

    const all = new Map<string, SocialActorRuntime>([
      [a1.id, a1],
      [a2.id, a2],
      [b1.id, b1],
      [b2.id, b2],
    ]);
    const list = [a1, a2, b1, b2];
    const speakerOrder: string[] = [];
    let lastSpeakerId: string | null = null;
    const seenSpeakers = new Set<string>();

    for (let i = 0; i < 420; i += 1) {
      const peers: SocialPeerSnapshot[] = list.map((r) => ({
        id: r.id,
        kind: "doll",
        x: r.x,
        z: r.z,
        radius: 0.34,
        isAvailable: true,
        emotion: r.currentEmotion,
      }));
      for (const rt of list) {
        stepSocialActorBehavior({
          rt,
          allRuntimes: all,
          peers,
          ownRadius: 0.34,
          dt: 0.05,
          wallTimeSec: i * 0.05,
        });
      }

      const activeSpeakers = list.filter((r) => r.isTurnSpeaker);
      const visibleBubbles = list.filter((r) => r.bubbleVisible);
      assert.ok(
        activeSpeakers.length <= 1,
        `Expected at most 1 active speaker at tick ${i}, got: ${activeSpeakers.map((r) => r.id).join(",")}`
      );
      assert.ok(
        visibleBubbles.length <= 1,
        `Expected at most 1 speech bubble at tick ${i}, got: ${visibleBubbles.map((r) => r.id).join(",")}`
      );

      if (activeSpeakers.length === 1) {
        const cur = activeSpeakers[0].id;
        seenSpeakers.add(cur);
        if (cur !== lastSpeakerId) {
          speakerOrder.push(cur);
          lastSpeakerId = cur;
        }
      }
    }

    assert.ok(seenSpeakers.has(a1.id), "Expected a1 to speak");
    assert.ok(seenSpeakers.has(a2.id), "Expected a2 to wait and then reply");
    assert.equal(speakerOrder[0], a1.id, "Expected a1 to take the first turn");
    assert.equal(speakerOrder[1], a2.id, "Expected a1's partner a2 to reply right after a1 finishes");
    assert.ok(
      speakerOrder.length >= 3,
      `Expected multiple sequential turns, got ${speakerOrder.join(" -> ")}`
    );
  });

  it("alternates speaking turns during arguments so arguing characters never talk over each other", () => {
    const p1 = createSocialActorRuntime("arg_1", -0.8, 0, 0, 0);
    const p2 = createSocialActorRuntime("arg_2", 0.8, 0, Math.PI, 1);
    p1.partnerId = p2.id;
    p2.partnerId = p1.id;
    p1.phase = "argue_fight";
    p2.phase = "argue_fight";
    p1.phaseDuration = 4.2;
    p2.phaseDuration = 4.2;
    const all = new Map<string, SocialActorRuntime>([
      [p1.id, p1],
      [p2.id, p2],
    ]);
    const list = [p1, p2];
    const spoke = new Set<string>();

    for (let i = 0; i < 82; i += 1) {
      const peers: SocialPeerSnapshot[] = list.map((r) => ({
        id: r.id,
        kind: "doll",
        x: r.x,
        z: r.z,
        radius: 0.34,
        isAvailable: true,
        emotion: "angry",
      }));
      for (const rt of list) {
        stepSocialActorBehavior({
          rt,
          allRuntimes: all,
          peers,
          ownRadius: 0.34,
          dt: 0.05,
          wallTimeSec: i * 0.05,
          autoLife: true,
        });
      }
      const bubbles = list.filter((r) => r.bubbleVisible);
      assert.ok(bubbles.length <= 1, `Arguments must show at most 1 speaker bubble at tick ${i}`);
      const speakers = list.filter((r) => r.isTurnSpeaker);
      assert.ok(speakers.length <= 1, `Arguments must have at most 1 speaker at tick ${i}`);
      if (speakers[0]) spoke.add(speakers[0].id);
    }

    assert.equal(spoke.has(p1.id) && spoke.has(p2.id), true, "Expected both arguing characters to take turns");
  });

  it("walks a sleepy character to the nearest house, opens the door, sleeps inside with door closed, then opens and exits when rested", () => {
    const sleeper = createSocialActorRuntime("sleeper_1", 0, 2.2, Math.PI, 0);
    sleeper.energy = 12;
    sleeper.phase = "idle_look";
    sleeper.phaseTimer = 0;
    sleeper.phaseDuration = 0.02;

    const houses = [
      {
        id: "house_far",
        propType: "house_cottage",
        labelKm: "ផ្ទះឆ្ងាយ",
        isOpen: false,
        doorOutsideX: 6.0,
        doorOutsideZ: 0.0,
        bedX: 6.2,
        bedZ: -0.2,
        bedY: 0.22,
        doorFaceYaw: Math.PI,
      },
      {
        id: "house_near",
        propType: "house_khmer_stilt",
        labelKm: "ផ្ទះឈើខ្មែរ",
        isOpen: false,
        doorOutsideX: 0.52,
        doorOutsideZ: 1.45,
        bedX: -0.1,
        bedZ: 0.0,
        bedY: 1.09,
        doorFaceYaw: Math.PI,
      },
    ];

    const map = new Map<string, SocialActorRuntime>([[sleeper.id, sleeper]]);
    const peers: SocialPeerSnapshot[] = [
      { id: sleeper.id, kind: "doll", x: sleeper.x, z: sleeper.z, radius: 0.34, isAvailable: true },
    ];

    let sawWalkToDoor = false;
    let sawOpenedToEnter = false;
    let sawSleepingDoorClosed = false;
    let sawOpenedToExit = false;
    let sawExitedDoorClosed = false;
    let sleepingTicks = 0;

    for (let i = 0; i < 620; i += 1) {
      peers[0].x = sleeper.x;
      peers[0].z = sleeper.z;
      stepSocialActorBehavior({
        rt: sleeper,
        allRuntimes: map,
        peers,
        ownRadius: 0.34,
        dt: 0.05,
        wallTimeSec: i * 0.05,
        autoLife: true,
        houses,
      });

      const curPhase: string = sleeper.phase;
      if (curPhase === "house_walk" && sleeper.houseStage === "to_door") {
        assert.equal(sleeper.targetHouseId, "house_near", "Should pick the nearest house");
        sawWalkToDoor = true;
      }
      if (
        curPhase === "house_walk" &&
        sleeper.houseStage === "open_enter" &&
        sleeper.wantHouseDoorOpen === true
      ) {
        sawOpenedToEnter = true;
      }
      if (
        curPhase === "house_sleep" &&
        sleeper.houseStage === "sleeping" &&
        sleeper.wantHouseDoorOpen === false
      ) {
        sawSleepingDoorClosed = true;
        sleepingTicks += 1;
      }
      if (
        curPhase === "house_sleep" &&
        sleeper.houseStage === "open_exit" &&
        sleeper.wantHouseDoorOpen === true
      ) {
        sawOpenedToExit = true;
      }
      if (
        sawOpenedToExit &&
        curPhase === "farewell_stroll" &&
        sleeper.wantHouseDoorOpen === false &&
        sleeper.targetHouseId === null
      ) {
        sawExitedDoorClosed = true;
        break;
      }
    }

    assert.equal(sawWalkToDoor, true, "Expected character to walk to the nearest house door");
    assert.equal(sawOpenedToEnter, true, "Expected character to open the house door before entering");
    assert.equal(sawSleepingDoorClosed, true, "Expected door to close while sleeping inside");
    assert.ok(sleepingTicks * 0.05 >= 11.5, `Expected longer cozy sleep (>= 11.5s), got ${(sleepingTicks * 0.05).toFixed(2)}s`);
    assert.equal(sawOpenedToExit, true, "Expected character to open the door when rested");
    assert.equal(sawExitedDoorClosed, true, "Expected character to exit outside and close the door");
    assert.ok(sleeper.energy >= 92, `Expected character to wake up rested, got energy=${sleeper.energy}`);
  });

  it("redirects daily routine sleep and solo_activity sleep into the nearest house even when energy is high or autoLife is off", () => {
    const houses = [
      {
        id: "house_1",
        propType: "house_cottage",
        labelKm: "ផ្ទះតូច",
        isOpen: false,
        doorOutsideX: 1.0,
        doorOutsideZ: 1.6,
        bedX: 1.36,
        bedZ: -0.12,
        bedY: 0.22,
        doorFaceYaw: Math.PI,
      },
    ];

    // 1. Direct solo_activity sleep redirect (even with energy = 90 and autoLife = false)
    const directSleeper = createSocialActorRuntime("direct_sleep", -1.2, 2.0, 0, 1);
    directSleeper.energy = 90;
    directSleeper.phase = "solo_activity";
    directSleeper.soloActivity = "sleep";
    directSleeper.phaseTimer = 0;
    directSleeper.phaseDuration = 5.0;
    const directMap = new Map<string, SocialActorRuntime>([[directSleeper.id, directSleeper]]);
    stepSocialActorBehavior({
      rt: directSleeper,
      allRuntimes: directMap,
      peers: [{ id: directSleeper.id, kind: "doll", x: directSleeper.x, z: directSleeper.z, radius: 0.34, isAvailable: true }],
      ownRadius: 0.34,
      dt: 0.05,
      wallTimeSec: 0.05,
      autoLife: false,
      houses,
    });
    assert.equal(directSleeper.phase, "house_walk", "solo_activity sleep must redirect to house_walk");
    assert.equal(directSleeper.targetHouseId, "house_1");

    // 2. Daily routine night_wind_down (sleep step) redirect in normal socialLife mode
    const routineActor = createSocialActorRuntime("routine_sleep", -0.8, 2.1, 0, 2);
    const sleepIdx = routineActor.dailyRoutine.findIndex((s) => s.soloActivity === "sleep");
    assert.ok(sleepIdx >= 0, "Expected daily routine to contain a sleep step");
    routineActor.energy = 95;
    routineActor.dailyStepIndex = sleepIdx;
    routineActor.phase = "idle_look";
    routineActor.phaseTimer = 0;
    routineActor.phaseDuration = 0.01;
    routineActor.seed = 0.99; // ensures fallback to daily routine
    const routineMap = new Map<string, SocialActorRuntime>([[routineActor.id, routineActor]]);
    stepSocialActorBehavior({
      rt: routineActor,
      allRuntimes: routineMap,
      peers: [{ id: routineActor.id, kind: "doll", x: routineActor.x, z: routineActor.z, radius: 0.34, isAvailable: true }],
      ownRadius: 0.34,
      dt: 0.05,
      wallTimeSec: 0.1,
      autoLife: false,
      houses,
    });
    assert.equal(routineActor.phase, "house_walk", "daily routine sleep step must redirect to house_walk");
    assert.equal(routineActor.targetHouseId, "house_1");
  });

  it("climbs up stairs before opening door and climbs down stairs after closing door on stilt houses", () => {
    const climber = createSocialActorRuntime("stair_climber", 1.2, 3.2, 0, 1);
    climber.energy = 10;
    climber.phase = "idle_look";
    climber.phaseTimer = 0;
    climber.phaseDuration = 0.01;

    const stiltHouses = [
      {
        id: "stilt_1",
        propType: "house_khmer_stilt",
        labelKm: "ផ្ទះឈើខ្មែរ",
        isOpen: false,
        doorOutsideX: 0.52,
        doorOutsideZ: 2.28,
        bedX: -0.35,
        bedZ: -0.04,
        bedY: 1.09,
        doorFaceYaw: Math.PI,
        hasStairs: true,
        stairBottomX: 0.8,
        stairBottomZ: 2.28,
        stairTopX: 0.8,
        stairTopZ: 0.96,
        stairTopY: 1.12,
        doorThresholdX: 0.52,
        doorThresholdZ: 0.92,
      },
    ];

    const map = new Map<string, SocialActorRuntime>([[climber.id, climber]]);
    const peers: SocialPeerSnapshot[] = [
      { id: climber.id, kind: "doll", x: climber.x, z: climber.z, radius: 0.34, isAvailable: true },
    ];

    const visited: string[] = [];
    for (let i = 0; i < 820; i += 1) {
      peers[0].x = climber.x;
      peers[0].z = climber.z;
      stepSocialActorBehavior({
        rt: climber,
        allRuntimes: map,
        peers,
        ownRadius: 0.34,
        dt: 0.05,
        wallTimeSec: i * 0.05,
        autoLife: true,
        houses: stiltHouses,
      });
      const curPhase: string = climber.phase;
      const tag = `${curPhase}:${climber.houseStage ?? "none"}`;
      if (visited[visited.length - 1] !== tag) visited.push(tag);
      if (visited.includes("house_sleep:climb_down") && curPhase === "farewell_stroll") {
        break;
      }
    }

    const idxClimbUp = visited.indexOf("house_walk:climb_up");
    const idxOpenEnter = visited.indexOf("house_walk:open_enter");
    const idxSleeping = visited.indexOf("house_sleep:sleeping");
    const idxOpenExit = visited.indexOf("house_sleep:open_exit");
    const idxClimbDown = visited.indexOf("house_sleep:climb_down");
    const idxDone = visited.findIndex((t, idx) => idx > idxClimbDown && t.startsWith("farewell_stroll"));

    assert.ok(idxClimbUp >= 0, `Expected climb_up stage, visited=${visited.join(" -> ")}`);
    assert.ok(idxOpenEnter > idxClimbUp, "Expected climb_up before open_enter");
    assert.ok(idxSleeping > idxOpenEnter, "Expected sleeping after open_enter");
    assert.ok(idxOpenExit > idxSleeping, "Expected open_exit after sleeping");
    assert.ok(idxClimbDown > idxOpenExit, "Expected climb_down after open_exit");
    assert.ok(idxDone > idxClimbDown, "Expected character to finish descending stairs to ground");
  });

  it("recognizes built-in market stage food shops and visits them to buy food even when autoLife is off", () => {
    const stageShops = getStageShopTargets("khmer_market_street");
    assert.ok(stageShops.length >= 6, "Expected Khmer market stage to expose cafe, rice shop, and stalls");
    assert.ok(stageShops.some((s) => s.propType === "shop_rice"));
    assert.ok(stageShops.some((s) => s.propType === "shop_cafe"));

    const shopper = createSocialActorRuntime("hungry_shopper", 0, 1.0, 0, 3);
    shopper.energy = 45;
    shopper.seed = 0.05; // triggers spontaneous shop visit quickly in idle_look
    shopper.phase = "idle_look";
    shopper.phaseTimer = 0;
    shopper.phaseDuration = 0.01;

    const map = new Map<string, SocialActorRuntime>([[shopper.id, shopper]]);
    const peers: SocialPeerSnapshot[] = [
      { id: shopper.id, kind: "doll", x: shopper.x, z: shopper.z, radius: 0.34, isAvailable: true },
    ];

    let sawShopWalk = false;
    let sawShopBuy = false;
    const startEnergy = shopper.energy;
    for (let i = 0; i < 420; i += 1) {
      peers[0].x = shopper.x;
      peers[0].z = shopper.z;
      stepSocialActorBehavior({
        rt: shopper,
        allRuntimes: map,
        peers,
        ownRadius: 0.34,
        dt: 0.05,
        wallTimeSec: i * 0.05,
        autoLife: false,
        shops: stageShops,
      });
      const curPhase: string = shopper.phase;
      if (curPhase === "shop_walk") sawShopWalk = true;
      if (curPhase === "shop_buy") {
        sawShopBuy = true;
      }
      if (sawShopBuy && curPhase === "farewell_stroll") break;
    }

    assert.equal(sawShopWalk, true, "Expected character to walk toward a market food shop in Social Life mode");
    assert.equal(sawShopBuy, true, "Expected character to reach the shop counter and buy food/drinks");
    assert.ok(shopper.energy > startEnergy, `Expected energy to recharge while eating/buying, start=${startEnergy}, end=${shopper.energy}`);
  });

  it("recognizes bicycles, motorcycles, and cars to ride around, drains energy, dismounts when tired, and rests/eats/watches animals", () => {
    for (const cat of ["bike", "moto", "car"] as const) {
      const rider = createSocialActorRuntime(`rider_${cat}`, 0, 0, 0, 1);
      rider.energy = 60;
      rider.seed = 0.01;
      rider.phase = "idle_look";
      rider.phaseTimer = 0;
      rider.phaseDuration = 0.01;

      const map = new Map<string, SocialActorRuntime>([[rider.id, rider]]);
      const peers: SocialPeerSnapshot[] = [
        { id: rider.id, kind: "doll", x: 0, z: 0, radius: 0.34, isAvailable: true },
        {
          id: `veh_${cat}`,
          kind: "vehicle",
          x: 1.8,
          z: 0.4,
          radius: 0.72,
          isAvailable: true,
          vehicleCategory: cat,
          labelKm: cat === "bike" ? "កង់" : cat === "moto" ? "ម៉ូតូ" : "ឡាន",
        },
        {
          id: "dog_1",
          kind: "wildlife",
          x: -2.2,
          z: 1.2,
          radius: 0.38,
          isAvailable: true,
        },
      ];

      let sawWalk = false;
      let sawRide = false;
      let rideEnergyDrop = 0;
      let maxTraveled = 0;
      let dismountedPhase: string | null = null;
      const startEnergy = rider.energy;

      for (let i = 0; i < 650; i += 1) {
        peers[0].x = rider.x;
        peers[0].z = rider.z;
        stepSocialActorBehavior({
          rt: rider,
          allRuntimes: map,
          peers,
          ownRadius: 0.34,
          dt: 0.05,
          wallTimeSec: i * 0.05,
          autoLife: false,
          isDoll: true,
        });
        const p: string = rider.phase;
        if (p === "vehicle_walk") sawWalk = true;
        if (p === "vehicle_ride") {
          sawRide = true;
          maxTraveled = Math.max(maxTraveled, rider.rideTraveledAccum);
          rideEnergyDrop = Math.max(rideEnergyDrop, startEnergy - rider.energy);
        } else if (sawRide) {
          dismountedPhase = p;
          break;
        }
      }

      assert.equal(sawWalk, true, `${cat}: expected rider to walk toward vehicle`);
      assert.equal(sawRide, true, `${cat}: expected rider to mount and ride vehicle`);
      assert.ok(maxTraveled > 1.0, `${cat}: expected real forward riding distance, got ${maxTraveled}`);
      assert.ok(rideEnergyDrop > 5, `${cat}: expected riding to drain energy, drop=${rideEnergyDrop}`);
      assert.ok(dismountedPhase !== null, `${cat}: expected rider to dismount when tired/done`);
    }

    // Wildlife must NOT autonomously mount vehicles, and boats must NOT be selected as land rides
    const dog = createSocialActorRuntime("dog_only", 0, 0, 0, 0);
    dog.energy = 80;
    dog.seed = 0.01;
    dog.phase = "idle_look";
    dog.phaseTimer = 0;
    dog.phaseDuration = 0.01;
    const dogMap = new Map<string, SocialActorRuntime>([[dog.id, dog]]);
    const dogPeers: SocialPeerSnapshot[] = [
      { id: dog.id, kind: "wildlife", x: 0, z: 0, radius: 0.36, isAvailable: true },
      { id: "car_1", kind: "vehicle", x: 1.5, z: 0, radius: 0.8, isAvailable: true, vehicleCategory: "car" },
      { id: "boat_1", kind: "vehicle", x: 1.2, z: 0.5, radius: 0.9, isAvailable: true, vehicleCategory: "boat" },
    ];
    for (let i = 0; i < 40; i += 1) {
      stepSocialActorBehavior({
        rt: dog,
        allRuntimes: dogMap,
        peers: dogPeers,
        ownRadius: 0.36,
        dt: 0.05,
        wallTimeSec: i * 0.05,
        autoLife: false,
        isDoll: false,
      });
    }
    assert.equal(dog.targetVehicleId, null, "Wildlife must not autonomously drive land vehicles");
  });

  it("lets characters roam across the full expanded grid and keeps them inside a rotated grid zone", () => {
    // 1) Large 12x12 grid -> actor must travel past old hardcoded 7.5 / 4.8 limits
    const explorer = createSocialActorRuntime("exp_1", 0, 0, 0, 0);
    explorer.energy = 90;
    explorer.seed = 0.91;
    const expMap = new Map<string, SocialActorRuntime>([[explorer.id, explorer]]);
    const largeBounds = { minX: -12, maxX: 12, minZ: -12, maxZ: 12 };
    const largeZone = { halfWidthX: 12, halfDepthZ: 12, rotationDeg: 0 };
    let maxAbsX = 0;
    let maxAbsZ = 0;
    for (let i = 0; i < 1600; i += 1) {
      stepSocialActorBehavior({
        rt: explorer,
        allRuntimes: expMap,
        peers: [{ id: explorer.id, kind: "doll", x: explorer.x, z: explorer.z, radius: 0.34, isAvailable: true }],
        ownRadius: 0.34,
        dt: 0.05,
        wallTimeSec: i * 0.05,
        bounds: largeBounds,
        gridZone: largeZone,
        autoLife: false,
      });
      maxAbsX = Math.max(maxAbsX, Math.abs(explorer.x));
      maxAbsZ = Math.max(maxAbsZ, Math.abs(explorer.z));
      assert.ok(Math.abs(explorer.x) <= 12.01 && Math.abs(explorer.z) <= 12.01);
    }
    assert.ok(
      maxAbsX > 7.5 || maxAbsZ > 4.8,
      `Expected actor to roam beyond old hardcoded bounds on 24x24m grid (maxX=${maxAbsX.toFixed(2)}, maxZ=${maxAbsZ.toFixed(2)})`
    );

    // 2) Rotated 4x2 grid (45 deg) -> every frame stays strictly inside oriented rectangle
    const rotActor = createSocialActorRuntime("rot_1", 0, 0, 0, 0);
    rotActor.energy = 90;
    rotActor.seed = 0.88;
    const rotMap = new Map<string, SocialActorRuntime>([[rotActor.id, rotActor]]);
    const rotZone = { halfWidthX: 4, halfDepthZ: 2, rotationDeg: 45 };
    const rotRad = (45 * Math.PI) / 180;
    const c = Math.cos(rotRad);
    const s = Math.sin(rotRad);
    const maxEnv = 4 * Math.abs(c) + 2 * Math.abs(s);
    const rotBounds = { minX: -maxEnv, maxX: maxEnv, minZ: -maxEnv, maxZ: maxEnv };
    for (let i = 0; i < 600; i += 1) {
      stepSocialActorBehavior({
        rt: rotActor,
        allRuntimes: rotMap,
        peers: [{ id: rotActor.id, kind: "doll", x: rotActor.x, z: rotActor.z, radius: 0.34, isAvailable: true }],
        ownRadius: 0.34,
        dt: 0.05,
        wallTimeSec: i * 0.05,
        bounds: rotBounds,
        gridZone: rotZone,
        autoLife: false,
      });
      const localX = rotActor.x * c - rotActor.z * s;
      const localZ = rotActor.x * s + rotActor.z * c;
      assert.ok(
        Math.abs(localX) <= rotZone.halfWidthX + 0.05 && Math.abs(localZ) <= rotZone.halfDepthZ + 0.05,
        `Expected actor inside rotated 4x2 grid (localX=${localX.toFixed(2)}, localZ=${localZ.toFixed(2)})`
      );
    }
  });

  it("holds speaking floor until Neural TTS audio ends and pre-computes contextual Khmer reply for partner", () => {
    const speaker = createSocialActorRuntime("vs_a", -0.6, 0, 0, 0);
    const listener = createSocialActorRuntime("vs_b", 0.6, 0, Math.PI, 1);
    speaker.partnerId = listener.id;
    listener.partnerId = speaker.id;
    speaker.phase = "chat_speak";
    speaker.phaseDuration = 2.0;
    speaker.turnsRemaining = 3;
    speaker.chatLineKm = "សួស្ដី! ថ្ងៃនេះអ្នកសុខសប្បាយទេ?";
    listener.phase = "chat_listen";
    listener.phaseDuration = 2.0;
    listener.turnsRemaining = 3;

    const map = new Map<string, SocialActorRuntime>([
      [speaker.id, speaker],
      [listener.id, listener],
    ]);
    const peers: SocialPeerSnapshot[] = [
      { id: speaker.id, kind: "doll", x: speaker.x, z: speaker.z, radius: 0.34, isAvailable: true, emotion: "joy_happy" },
      { id: listener.id, kind: "doll", x: listener.x, z: listener.z, radius: 0.34, isAvailable: true, emotion: "calm_peaceful" },
    ];

    // Simulate A speaking longer than the fallback 2.0s phaseDuration (still playing at 4.0s!)
    for (let i = 0; i < 80; i += 1) {
      const playingVoice = {
        enabled: true,
        status: "playing" as const,
        actorId: speaker.id,
        text: speaker.chatLineKm,
        currentTimeSec: i * 0.05,
        durationSec: 4.5,
        loadingElapsedSec: 0,
      };
      stepSocialActorBehavior({ rt: speaker, allRuntimes: map, peers, ownRadius: 0.34, dt: 0.05, wallTimeSec: i * 0.05, voiceSync: playingVoice });
      stepSocialActorBehavior({ rt: listener, allRuntimes: map, peers, ownRadius: 0.34, dt: 0.05, wallTimeSec: i * 0.05, voiceSync: playingVoice });
    }

    assert.equal(speaker.phase, "chat_speak", "Speaker must NOT be cut off while live audio is still playing");
    assert.equal(speaker.isTurnSpeaker, true);
    const prefetchedReply = listener.pendingReplyLineKm;
    assert.ok(prefetchedReply.length >= 4 && /[\u1780-\u17FF]/u.test(prefetchedReply), `Expected contextual Khmer reply prefetched for listener, got: ${prefetchedReply}`);

    // Now audio finishes -> after brief breath beat, speaker yields floor and listener replies with the contextual line!
    for (let i = 0; i < 16; i += 1) {
      const endedVoice = {
        enabled: true,
        status: "ended" as const,
        actorId: speaker.id,
        text: "សួស្ដី! ថ្ងៃនេះអ្នកសុខសប្បាយទេ?",
        currentTimeSec: 4.5,
        durationSec: 4.5,
        loadingElapsedSec: 0,
      };
      stepSocialActorBehavior({ rt: speaker, allRuntimes: map, peers, ownRadius: 0.34, dt: 0.05, wallTimeSec: 4 + i * 0.05, voiceSync: endedVoice });
      stepSocialActorBehavior({ rt: listener, allRuntimes: map, peers, ownRadius: 0.34, dt: 0.05, wallTimeSec: 4 + i * 0.05, voiceSync: endedVoice });
    }

    assert.equal(speaker.phase, "chat_listen");
    assert.equal(listener.phase, "chat_speak");
    assert.equal(listener.isTurnSpeaker, true);
    assert.equal(listener.chatLineKm, prefetchedReply, `Listener should reply with the prefetched contextual Khmer line`);
  });

  it("picks fresh opening greetings on repeated encounters and increments speechTurnId on each turn", () => {
    const a = createSocialActorRuntime("rep_a", -0.6, 0, 0, 0);
    const b = createSocialActorRuntime("rep_b", 0.6, 0, Math.PI, 1);
    const map = new Map<string, SocialActorRuntime>([
      [a.id, a],
      [b.id, b],
    ]);
    const peers: SocialPeerSnapshot[] = [
      { id: a.id, kind: "doll", x: a.x, z: a.z, radius: 0.34, isAvailable: true, emotion: "joy_happy" },
      { id: b.id, kind: "doll", x: b.x, z: b.z, radius: 0.34, isAvailable: true, emotion: "joy_happy" },
    ];

    const openings: string[] = [];
    const seenTurnIds: number[] = [];

    for (let encounter = 0; encounter < 3; encounter += 1) {
      a.partnerId = b.id;
      b.partnerId = a.id;
      a.phase = "walk_to_peer";
      b.phase = "idle_look";
      a.phaseTimer = 0;
      a.phaseDuration = 0.05;
      a.hasGreeted = false;
      b.hasGreeted = false;
      a.recordedCurrentTurn = false;
      b.recordedCurrentTurn = false;
      a.x = -0.5;
      b.x = 0.5;

      // Step into greet so opening line is generated and recorded
      stepSocialActorBehavior({ rt: a, allRuntimes: map, peers, ownRadius: 0.34, dt: 0.05, wallTimeSec: encounter * 10 });
      assert.equal(a.phase, "greet");
      openings.push(a.chatLineKm);
      seenTurnIds.push(a.speechTurnId);

      // Step greet long enough for A to record its turn into pair + global history
      stepSocialActorBehavior({ rt: a, allRuntimes: map, peers, ownRadius: 0.34, dt: 0.05, wallTimeSec: encounter * 10 + 0.05 });
    }

    assert.equal(new Set(openings).size, 3, `Expected 3 distinct opening greetings across encounters, got: ${openings.join(" | ")}`);
    assert.ok(seenTurnIds[1] > seenTurnIds[0] && seenTurnIds[2] > seenTurnIds[1], `Expected speechTurnId to increase per turn, got: ${seenTurnIds.join(",")}`);
  });

  it("keeps displayNameKm metadata while speaking age-appropriate Khmer words instead of character names", () => {
    const a = createSocialActorRuntime("name_a", -0.5, 0, 0, 0, "apsara");
    const b = createSocialActorRuntime("name_b", 0.5, 0, Math.PI, 1, "hanuman");
    assert.equal(a.displayNameKm, "អប្សរា");
    assert.equal(b.displayNameKm, "ហនុមាន");

    a.partnerId = b.id;
    b.partnerId = a.id;
    a.phase = "walk_to_peer";
    b.phase = "idle_look";
    a.phaseDuration = 0.05;

    const map = new Map<string, SocialActorRuntime>([
      [a.id, a],
      [b.id, b],
    ]);
    const peers: SocialPeerSnapshot[] = [
      { id: a.id, kind: "doll", characterId: a.characterId, x: a.x, z: a.z, radius: 0.34, isAvailable: true, emotion: "joy_happy" },
      { id: b.id, kind: "doll", characterId: b.characterId, x: b.x, z: b.z, radius: 0.34, isAvailable: true, emotion: "joy_happy" },
    ];

    stepSocialActorBehavior({ rt: a, allRuntimes: map, peers, ownRadius: 0.34, dt: 0.05, wallTimeSec: 0 });
    assert.equal(a.phase, "greet");
    assert.ok(a.chatLineKm.length >= 4 && /[\u1780-\u17FF]/u.test(a.chatLineKm));
    assert.ok(b.chatLineKm.length >= 4 && /[\u1780-\u17FF]/u.test(b.chatLineKm));
    assert.equal(a.chatLineKm.includes("ហនុមាន"), false, `Expected Apsara to speak by age without Hanuman's name, got: ${a.chatLineKm}`);
    assert.equal(b.chatLineKm.includes("អប្សរា"), false, `Expected Hanuman to speak by age without Apsara's name, got: ${b.chatLineKm}`);
  });
});


