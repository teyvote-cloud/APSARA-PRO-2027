import test from "node:test";
import assert from "node:assert/strict";
import {
  createDiningAudioTrackerState,
  playDiningSound,
  resetDiningAudioTrackerState,
  stepDiningAudioCueTracker,
} from "./story3dDiningAudio.ts";

test("dining audio tracker emits happy_start, periodic chew sounds, and happy_finish for meals", () => {
  const tracker = createDiningAudioTrackerState();
  const events: string[] = [];

  for (let i = 0; i < 60; i += 1) {
    const t = i * 0.1;
    const phase = i < 2 ? "dining_walk" : i < 32 ? "dining_eat" : "idle_look";
    const biteProgress = phase === "dining_eat" ? (i - 2) / 30 : 0;
    const batch = stepDiningAudioCueTracker(
      tracker,
      [
        {
          actorId: "actor-1",
          phase,
          diningIsDrink: false,
          diningBiteProgress: biteProgress,
          seed: 1,
        },
      ],
      t
    );
    for (const ev of batch) events.push(ev.kind);
  }

  assert.equal(events[0], "happy_start", "Should chime happily when sitting down to eat");
  const chewCount = events.filter((e) => e === "chew").length;
  assert.ok(chewCount >= 4, `Expected >= 4 rhythmic chew sounds, got ${chewCount} (${events.join(",")})`);
  assert.equal(events[events.length - 1], "happy_finish", "Should play joyful finish chime after eating");
});

test("dining audio tracker emits sip sounds for drinks and omits chewing for standalone chairs", () => {
  const tracker = createDiningAudioTrackerState();
  const drinkEvents: string[] = [];
  for (let i = 0; i < 40; i += 1) {
    const t = i * 0.1;
    const phase = i < 32 ? "dining_eat" : "idle_look";
    const batch = stepDiningAudioCueTracker(
      tracker,
      [
        {
          actorId: "drinker-1",
          phase,
          diningIsDrink: true,
          diningBiteProgress: phase === "dining_eat" ? i / 32 : 0,
          seed: 2,
        },
      ],
      t
    );
    for (const ev of batch) drinkEvents.push(ev.kind);
  }
  assert.equal(drinkEvents[0], "happy_start");
  assert.ok(drinkEvents.filter((e) => e === "sip").length >= 2, "Expected sipping sounds for drink");
  assert.equal(drinkEvents.filter((e) => e === "chew").length, 0, "Should not chew while drinking");
  assert.equal(drinkEvents[drinkEvents.length - 1], "happy_finish");

  resetDiningAudioTrackerState(tracker);
  const chairEvents: string[] = [];
  for (let i = 0; i < 30; i += 1) {
    const t = i * 0.1;
    const phase = i < 22 ? "dining_eat" : "idle_look";
    const batch = stepDiningAudioCueTracker(
      tracker,
      [
        {
          actorId: "sitter-1",
          phase,
          diningIsDrink: false,
          diningBiteProgress: phase === "dining_eat" ? i / 22 : 0,
          seed: 3,
          isChairOnly: true,
        },
      ],
      t
    );
    for (const ev of batch) chairEvents.push(ev.kind);
  }
  assert.deepEqual(chairEvents, ["happy_start", "happy_finish"], "Chair should play happy chimes without chewing");
});

test("playDiningSound safely no-ops in Node environment without crashing", () => {
  assert.equal(playDiningSound("chew"), false);
  assert.equal(playDiningSound("sip"), false);
  assert.equal(playDiningSound("happy_start"), false);
  assert.equal(playDiningSound("happy_finish"), false);
  assert.equal(playDiningSound("gentle_laugh"), false);
});

test("dining audio tracker emits age-calibrated gentle_laugh cues during family dinner", () => {
  const tracker = createDiningAudioTrackerState();
  const babyEvents = [];
  const elderEvents = [];

  for (let i = 0; i < 45; i += 1) {
    const t = i * 0.1;
    const phase = i < 2 ? "dining_walk" : i < 36 ? "dining_eat" : "idle_look";
    const prog = phase === "dining_eat" ? (i - 2) / 34 : 0;
    const batch = stepDiningAudioCueTracker(
      tracker,
      [
        {
          actorId: "baby",
          characterId: "mn_male_baby_8m",
          phase,
          diningIsDrink: false,
          diningBiteProgress: prog,
          seed: 1,
          isFamilyDinner: true,
          isLaughing: true,
        },
        {
          actorId: "elder",
          characterId: "mn_female_elder_83y",
          phase,
          diningIsDrink: false,
          diningBiteProgress: prog,
          seed: 2,
          isFamilyDinner: true,
          isLaughing: true,
        },
      ],
      t
    );
    for (const ev of batch) {
      if (ev.actorId === "baby") babyEvents.push(ev);
      if (ev.actorId === "elder") elderEvents.push(ev);
    }
  }

  const babyLaugh = babyEvents.find((e) => e.kind === "gentle_laugh");
  const elderLaugh = elderEvents.find((e) => e.kind === "gentle_laugh");
  assert.ok(babyLaugh, "expected gentle_laugh for baby during family dinner");
  assert.ok(elderLaugh, "expected gentle_laugh for elder during family dinner");
  assert.ok(babyLaugh.pitchVariant > elderLaugh.pitchVariant);
  assert.ok(elderLaugh.volumeScale <= 0.65);
  assert.equal(babyLaugh.stageId, "infant_8m");
  assert.equal(elderLaugh.stageId, "elder_83y");
});
