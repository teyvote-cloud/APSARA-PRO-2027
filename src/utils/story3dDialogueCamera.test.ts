import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_STORY3D_DIALOGUE_CAMERA,
  computeDialogueCameraShot,
  describeDialogueCameraPromptEn,
  normalizeDialogueCameraSettings,
  type DialogueCameraActorSnapshot,
} from "./story3dDialogueCamera.ts";
import {
  createDefaultStory3DProject,
  exportScenePrompt,
  parseStory3DProject,
  serializeStory3DProject,
} from "./story3dState.ts";

const TWO_ACTOR_DIALOGUE: DialogueCameraActorSnapshot[] = [
  { id: "alice", x: -1.1, z: 0.1, yaw: 0.55, scale: 1.0, isSpeaking: true },
  { id: "bob", x: 1.1, z: 0.15, yaw: -0.55, scale: 1.0, isSpeaking: false },
];

const THREE_ACTOR_DIALOGUE: DialogueCameraActorSnapshot[] = [
  { id: "a", x: -1.4, z: 0.1, yaw: 0.4, scale: 1.0, isSpeaking: true },
  { id: "b", x: 0.1, z: -0.25, yaw: 0.0, scale: 1.0, isSpeaking: false },
  { id: "c", x: 1.4, z: 0.2, yaw: -0.45, scale: 0.92, isSpeaking: false },
];

describe("story3dDialogueCamera", () => {
  it("normalizes and clamps dialogue camera settings safely", () => {
    const def = normalizeDialogueCameraSettings(undefined);
    assert.deepEqual(def, DEFAULT_STORY3D_DIALOGUE_CAMERA);

    const clamped = normalizeDialogueCameraSettings({
      mode: "invalid" as never,
      intensity: 99,
      pace: 0.01,
      rackFocus: false,
      followSocialChat: false,
    });
    assert.equal(clamped.mode, "off");
    assert.equal(clamped.intensity, 1.5);
    assert.equal(clamped.pace, 0.5);
    assert.equal(clamped.rackFocus, false);
    assert.equal(clamped.followSocialChat, false);
  });

  it("returns inactive shot when mode is off or no actors exist", () => {
    const offShot = computeDialogueCameraShot({
      settings: { mode: "off" },
      actors: TWO_ACTOR_DIALOGUE,
      localTimeSec: 1.5,
      progress: 0.3,
      durationSec: 5,
    });
    assert.equal(offShot.active, false);

    const emptyShot = computeDialogueCameraShot({
      settings: { mode: "auto_dialogue" },
      actors: [],
      localTimeSec: 1.5,
      progress: 0.3,
      durationSec: 5,
    });
    assert.equal(emptyShot.active, false);
  });

  it("pans and zooms smoothly through establishing, speaker closeup, OTS, and two-shot beats in auto_dialogue", () => {
    const settings = { mode: "auto_dialogue" as const, intensity: 1.0, pace: 1.0 };
    const establish = computeDialogueCameraShot({
      settings,
      actors: THREE_ACTOR_DIALOGUE,
      localTimeSec: 0.3,
      progress: 0.06,
      durationSec: 5,
    });
    const speaker = computeDialogueCameraShot({
      settings,
      actors: THREE_ACTOR_DIALOGUE,
      localTimeSec: 1.9,
      progress: 0.38,
      durationSec: 5,
    });
    const reverse = computeDialogueCameraShot({
      settings,
      actors: THREE_ACTOR_DIALOGUE,
      localTimeSec: 3.1,
      progress: 0.62,
      durationSec: 5,
    });
    const closing = computeDialogueCameraShot({
      settings,
      actors: THREE_ACTOR_DIALOGUE,
      localTimeSec: 4.5,
      progress: 0.9,
      durationSec: 5,
    });

    assert.equal(establish.active, true);
    assert.equal(establish.shotKind, "establishing");
    assert.equal(speaker.shotKind, "speaker_closeup");
    assert.equal(speaker.activeSpeakerId, "a");
    assert.equal(reverse.shotKind, "over_shoulder");
    assert.equal(closing.shotKind, "two_shot");

    // Speaker push-in must be tighter (smaller Z distance & narrower FOV) than establishing wide
    assert.ok(speaker.pos[2] < establish.pos[2]);
    assert.ok(speaker.fov < establish.fov);
    // Focus range narrows during close-up for crisp shallow DoF
    assert.ok(speaker.focusRange < establish.focusRange);
  });

  it("pans between speaking and listening actors with smooth lateral shift in pan_speaker mode", () => {
    const settings = { mode: "pan_speaker" as const, intensity: 1.0, pace: 1.0 };
    const first = computeDialogueCameraShot({
      settings,
      actors: TWO_ACTOR_DIALOGUE,
      localTimeSec: 0.5,
      progress: 0.1,
      durationSec: 5,
    });
    const second = computeDialogueCameraShot({
      settings,
      actors: TWO_ACTOR_DIALOGUE,
      localTimeSec: 3.2,
      progress: 0.64,
      durationSec: 5,
    });

    assert.equal(first.activeSpeakerId, "alice");
    assert.equal(second.activeSpeakerId, "bob");
    assert.ok(first.lookAt[0] < 0);
    assert.ok(second.lookAt[0] > 0);
    assert.ok(second.pos[0] > first.pos[0]);
  });

  it("performs dramatic dolly push-in and pull-back wave in dolly_zoom mode", () => {
    const settings = { mode: "dolly_zoom" as const, intensity: 1.0, pace: 1.0 };
    const start = computeDialogueCameraShot({
      settings,
      actors: TWO_ACTOR_DIALOGUE,
      localTimeSec: 0.05,
      progress: 0.01,
      durationSec: 6,
    });
    const peak = computeDialogueCameraShot({
      settings,
      actors: TWO_ACTOR_DIALOGUE,
      localTimeSec: 3.0,
      progress: 0.5,
      durationSec: 6,
    });
    const end = computeDialogueCameraShot({
      settings,
      actors: TWO_ACTOR_DIALOGUE,
      localTimeSec: 5.9,
      progress: 0.99,
      durationSec: 6,
    });

    assert.equal(peak.shotKind, "dolly_peak");
    assert.ok(peak.pos[2] < start.pos[2]);
    assert.ok(peak.pos[2] < end.pos[2]);
    assert.ok(peak.fov < start.fov);
  });

  it("frames over-the-shoulder shots safely behind listener and alternates partners", () => {
    const settings = { mode: "over_shoulder" as const, intensity: 1.0, pace: 1.0 };
    const otsA = computeDialogueCameraShot({
      settings,
      actors: TWO_ACTOR_DIALOGUE,
      localTimeSec: 0.8,
      progress: 0.16,
      durationSec: 8,
    });
    const otsB = computeDialogueCameraShot({
      settings,
      actors: TWO_ACTOR_DIALOGUE,
      localTimeSec: 5.0,
      progress: 0.62,
      durationSec: 8,
    });

    assert.equal(otsA.shotKind, "over_shoulder");
    assert.equal(otsA.activeSpeakerId, "alice");
    assert.equal(otsB.activeSpeakerId, "bob");
    // Camera for Alice sits on Bob's (+X) side looking toward Alice (-X), and vice versa
    assert.ok(otsA.pos[0] > 0);
    assert.ok(otsB.pos[0] < 0);
    assert.ok(otsA.pos[1] >= 0.62);
    assert.ok(otsB.pos[1] >= 0.62);
  });

  it("prioritizes live Social Life chat speaker and partner when followSocialChat is enabled", () => {
    const socialActors: DialogueCameraActorSnapshot[] = [
      { id: "alice", x: -1.1, z: 0.1, yaw: 0.55, scale: 1.0, isSpeaking: true, isSocialSpeaking: false },
      {
        id: "bob",
        x: 1.2,
        z: 0.0,
        yaw: -0.55,
        scale: 1.0,
        isSpeaking: false,
        isSocialSpeaking: true,
        socialPartnerId: "alice",
      },
    ];
    const following = computeDialogueCameraShot({
      settings: { mode: "pan_speaker", followSocialChat: true },
      actors: socialActors,
      localTimeSec: 0.4,
      progress: 0.08,
      durationSec: 5,
    });
    assert.equal(following.activeSpeakerId, "bob");
    assert.equal(following.listenerId, "alice");

    const ignoring = computeDialogueCameraShot({
      settings: { mode: "pan_speaker", followSocialChat: false },
      actors: socialActors,
      localTimeSec: 0.4,
      progress: 0.08,
      durationSec: 5,
    });
    assert.equal(ignoring.activeSpeakerId, "alice");
  });

  it("ignores vehicles when living participants exist and persists through project JSON round-trip", () => {
    const withCar: DialogueCameraActorSnapshot[] = [
      { id: "car", x: 0, z: 0, yaw: 0, scale: 1.0, isSpeaking: true, isVehicle: true },
      { id: "doll1", x: -1.0, z: 0.2, yaw: 0.3, scale: 1.0, isSpeaking: false },
      { id: "doll2", x: 1.0, z: 0.2, yaw: -0.3, scale: 1.0, isSpeaking: false },
    ];
    const shot = computeDialogueCameraShot({
      settings: { mode: "pan_speaker" },
      actors: withCar,
      localTimeSec: 0.2,
      progress: 0.04,
      durationSec: 5,
    });
    assert.notEqual(shot.activeSpeakerId, "car");

    const proj = createDefaultStory3DProject();
    proj.scenes[0] = {
      ...proj.scenes[0],
      dialogueCamera: {
        mode: "auto_dialogue",
        intensity: 1.15,
        pace: 1.2,
        rackFocus: true,
        followSocialChat: true,
      },
    };
    const prompt = exportScenePrompt(proj.scenes[0]);
    assert.match(prompt, /dialogue coverage/i);
    assert.match(prompt, /rack-focus/i);
    assert.ok(describeDialogueCameraPromptEn(proj.scenes[0]).length > 10);

    const parsed = parseStory3DProject(serializeStory3DProject(proj));
    assert.ok(parsed);
    assert.deepEqual(parsed!.scenes[0].dialogueCamera, proj.scenes[0].dialogueCamera);
  });
});
