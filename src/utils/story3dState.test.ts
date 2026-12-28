import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  STORY3D_ACTIONS,
  STORY3D_BACKGROUNDS,
  STORY3D_BACKGROUND_CATALOG,
  STORY3D_CAMERA_PRESETS,
  STORY3D_LIGHTING_PRESETS,
  STORY3D_TEMPLATES,
  computeActorPoseAtTime,
  computeCameraPose,
  computeSceneTransitionOpacity,
  computeStoryTotalDuration,
  computeSunLightPosition,
  createBlankStory3DScene,
  createDefaultStory3DProject,
  createStory3DFromTemplate,
  exportAllScenesPrompts,
  exportScenePrompt,
  exportStorySrt,
  formatStoryTime,
  isCustomStageLighting,
  normalizeStageLighting,
  parseStory3DProject,
  resolveEffectiveActorEmotion,
  resolveSceneAtTime,
  serializeStory3DProject,
} from "./story3dState.ts";
import { DOLL_CHARACTER_CATALOG, DOLL_EMOTION_CATALOG } from "./roamingDollState.ts";

describe("story3dState", () => {
  it("creates a valid 4-scene default Khmer story project", () => {
    const proj = createDefaultStory3DProject();
    assert.equal(proj.version, 1);
    assert.equal(proj.scenes.length, 4);
    for (const sc of proj.scenes) {
      assert.ok(STORY3D_BACKGROUNDS.includes(sc.backgroundId));
      assert.ok(STORY3D_CAMERA_PRESETS.includes(sc.cameraPreset));
      assert.ok(sc.actors.length > 0);
      for (const a of sc.actors) {
        assert.ok(a.characterId in DOLL_CHARACTER_CATALOG);
        assert.ok(a.emotion in DOLL_EMOTION_CATALOG);
        assert.ok(STORY3D_ACTIONS.includes(a.action));
      }
    }
  });

  it("computes total duration and resolves scenes accurately across boundaries", () => {
    const proj = createDefaultStory3DProject();
    const total = computeStoryTotalDuration(proj.scenes);
    assert.equal(total, 21);

    const start = resolveSceneAtTime(proj.scenes, 0);
    assert.equal(start.sceneIndex, 0);
    assert.equal(start.localTimeSec, 0);
    assert.equal(start.progress, 0);

    const midSecond = resolveSceneAtTime(proj.scenes, 7.75);
    assert.equal(midSecond.sceneIndex, 1);
    assert.ok(Math.abs(midSecond.localTimeSec - 2.75) < 1e-6);
    assert.ok(Math.abs(midSecond.progress - 0.5) < 1e-6);

    const beyond = resolveSceneAtTime(proj.scenes, 999);
    assert.equal(beyond.sceneIndex, 3);
    assert.equal(beyond.progress, 1);

    const empty = resolveSceneAtTime([], 3);
    assert.equal(empty.sceneIndex, -1);
    assert.equal(empty.scene, null);
  });

  it("formats time consistently", () => {
    assert.equal(formatStoryTime(0), "00:00.0");
    assert.equal(formatStoryTime(65.49), "01:05.4");
    assert.equal(formatStoryTime(-5), "00:00.0");
  });

  it("computes finite camera poses for all 5 presets and tracks speaker on closeup", () => {
    const proj = createDefaultStory3DProject();
    const sc = proj.scenes[0];
    const speaker = sc.actors.find((a) => a.isSpeaking)!;

    for (const preset of STORY3D_CAMERA_PRESETS) {
      const cam = computeCameraPose(preset, sc, 1.5, 0.35);
      for (const n of [...cam.pos, ...cam.lookAt, cam.fov]) {
        assert.ok(Number.isFinite(n), `non-finite value in ${preset}`);
      }
      assert.ok(cam.fov >= 25 && cam.fov <= 80);
    }

    const closeup = computeCameraPose("closeup_speaker", sc, 1.2, 0.4);
    assert.ok(Math.abs(closeup.lookAt[0] - speaker.x) < 1e-6);
    assert.ok(Math.abs(closeup.lookAt[2] - speaker.z) < 1e-6);
  });

  it("computes distinct expressive poses across emotions and lip-sync speaking", () => {
    const sc = createBlankStory3DScene(0);
    const happyActor = { ...sc.actors[0], emotion: "joy_happy" as const, isSpeaking: false, action: "idle" as const };
    const sadActor = { ...happyActor, emotion: "sad" as const };
    const speakingActor = { ...happyActor, isSpeaking: true, action: "talk" as const };

    const happyFrame = computeActorPoseAtTime(happyActor, 1.2, 5);
    const sadFrame = computeActorPoseAtTime(sadActor, 1.2, 5);
    const speakFrame = computeActorPoseAtTime(speakingActor, 1.2, 5);

    assert.notEqual(happyFrame.pose.leftBrowRotZ, sadFrame.pose.leftBrowRotZ);
    assert.ok(happyFrame.pose.mouthCurve > sadFrame.pose.mouthCurve);
    assert.ok(speakFrame.pose.mouthOpen >= 0);
    assert.ok(Number.isFinite(happyFrame.y));
  });

  it("exports rich scene prompt including setting, characters, emotions, action, and subtitle", () => {
    const proj = createDefaultStory3DProject();
    const prompt = exportScenePrompt(proj.scenes[0]);
    assert.match(prompt, /Angkor/i);
    assert.match(prompt, /khmer_krama_man/);
    assert.match(prompt, /smile/i);
    assert.match(prompt, /wave/i);
    assert.ok(prompt.includes(proj.scenes[0].subtitleText));
  });

  it("round-trips valid project JSON and rejects malformed payloads", () => {
    const proj = createDefaultStory3DProject();
    const raw = serializeStory3DProject(proj);
    const parsed = parseStory3DProject(raw);
    assert.ok(parsed);
    assert.equal(parsed.titleKm, proj.titleKm);
    assert.equal(parsed.scenes.length, proj.scenes.length);
    assert.equal(parsed.scenes[2].actors[0].characterId, "hanuman");
    assert.equal(parsed.scenes[2].actors[0].emotion, "angry");

    assert.equal(parseStory3DProject("not json"), null);
    assert.equal(parseStory3DProject(JSON.stringify({ scenes: [] })), null);
    assert.equal(parseStory3DProject("{}"), null);
  });

  it("loads all 22 valid story templates including highrise_market_village, asian_market_village, european_market_village, korean_market_village, khmer_market_village, chinese_market_village, rainy_temple_village, forest_mountain_breeze, youth_child_rain_watch, khmer_girl_grandma_sampeah, khmer_kite_joy, parent_baby_love, owl_snake_glow, wolf_bear_solo, muntjac_rabbit_flee, predator_hunt_stare, cub_monkey_play, eagle_mountain_soar, and wildlife_dawn_drink", () => {
    assert.equal(STORY3D_TEMPLATES.length, 22);
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "highrise_market_village"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "asian_market_village"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "european_market_village"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "korean_market_village"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "khmer_market_village"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "chinese_market_village"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "rainy_temple_village"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "forest_mountain_breeze"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "youth_child_rain_watch"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "khmer_girl_grandma_sampeah"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "khmer_kite_joy"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "parent_baby_love"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "owl_snake_glow"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "wolf_bear_solo"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "muntjac_rabbit_flee"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "predator_hunt_stare"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "cub_monkey_play"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "eagle_mountain_soar"));
    assert.ok(STORY3D_TEMPLATES.some((t) => t.id === "wildlife_dawn_drink"));
    for (const tpl of STORY3D_TEMPLATES) {
      const proj = createStory3DFromTemplate(tpl.id);
      assert.ok(proj.scenes.length >= 3);
      for (const sc of proj.scenes) {
        assert.ok(STORY3D_BACKGROUNDS.includes(sc.backgroundId));
        assert.ok(STORY3D_CAMERA_PRESETS.includes(sc.cameraPreset));
        assert.ok(sc.actors.length > 0);
      }
    }

    const hrmvProj = createStory3DFromTemplate("highrise_market_village");
    assert.equal(hrmvProj.scenes.length, 3);
    assert.ok(hrmvProj.scenes.every((sc) => sc.backgroundId === "highrise_market_street"));
    const hrmvPrompt = exportScenePrompt(hrmvProj.scenes[0]);
    assert.match(hrmvPrompt, /coffee shop/i);
    assert.match(hrmvPrompt, /rice/i);

    const asmvProj = createStory3DFromTemplate("asian_market_village");
    assert.equal(asmvProj.scenes.length, 3);
    assert.ok(asmvProj.scenes.every((sc) => sc.backgroundId === "asian_market_street"));
    const asmvPrompt = exportScenePrompt(asmvProj.scenes[0]);
    assert.match(asmvPrompt, /coffee shop/i);
    assert.match(asmvPrompt, /rice/i);

    const eumvProj = createStory3DFromTemplate("european_market_village");
    assert.equal(eumvProj.scenes.length, 3);
    assert.ok(eumvProj.scenes.every((sc) => sc.backgroundId === "european_market_street"));
    const eumvPrompt = exportScenePrompt(eumvProj.scenes[0]);
    assert.match(eumvPrompt, /cafe/i);
    assert.match(eumvPrompt, /rice/i);

    const krmvProj = createStory3DFromTemplate("korean_market_village");
    assert.equal(krmvProj.scenes.length, 3);
    assert.ok(krmvProj.scenes.every((sc) => sc.backgroundId === "korean_market_street"));
    const krmvPrompt = exportScenePrompt(krmvProj.scenes[0]);
    assert.match(krmvPrompt, /coffee shop/i);
    assert.match(krmvPrompt, /rice/i);

    const kmvProj = createStory3DFromTemplate("khmer_market_village");
    assert.equal(kmvProj.scenes.length, 3);
    assert.ok(kmvProj.scenes.every((sc) => sc.backgroundId === "khmer_market_street"));
    const kmvPrompt = exportScenePrompt(kmvProj.scenes[0]);
    assert.match(kmvPrompt, /coffee shop/i);
    assert.match(kmvPrompt, /rice/i);

    const cmvProj = createStory3DFromTemplate("chinese_market_village");
    assert.equal(cmvProj.scenes.length, 3);
    assert.ok(cmvProj.scenes.every((sc) => sc.backgroundId === "chinese_market_street"));
    const cmvPrompt = exportScenePrompt(cmvProj.scenes[0]);
    assert.match(cmvPrompt, /coffee shop/i);
    assert.match(cmvPrompt, /rice/i);

    const rainyProj = createStory3DFromTemplate("rainy_temple_village");
    assert.equal(rainyProj.scenes.length, 3);
    assert.ok(rainyProj.scenes.every((sc) => sc.backgroundId === "rainy_ancient_village"));
    const rainyPrompt = exportScenePrompt(rainyProj.scenes[0]);
    assert.match(rainyPrompt, /temple/i);
    assert.match(rainyPrompt, /rain/i);
    assert.match(rainyPrompt, /wind/i);
    assert.match(rainyPrompt, /lane/i);
    const parsedRainy = parseStory3DProject(serializeStory3DProject(rainyProj));
    assert.ok(parsedRainy);
    assert.equal(parsedRainy.scenes[0].backgroundId, "rainy_ancient_village");
    assert.deepEqual(parsedRainy.scenes[0].lighting, rainyProj.scenes[0].lighting);

    const forestProj = createStory3DFromTemplate("forest_mountain_breeze");
    assert.equal(forestProj.scenes.length, 3);
    assert.ok(forestProj.scenes.every((sc) => sc.backgroundId === "forest_mountains"));
    const forestPrompt = exportScenePrompt(forestProj.scenes[0]);
    assert.match(forestPrompt, /mountain/i);
    assert.match(forestPrompt, /trees/i);
    const parsedForest = parseStory3DProject(serializeStory3DProject(forestProj));
    assert.ok(parsedForest);
    assert.equal(parsedForest.scenes[0].backgroundId, "forest_mountains");
    assert.deepEqual(parsedForest.scenes[0].lighting, forestProj.scenes[0].lighting);

    const rainProj = createStory3DFromTemplate("youth_child_rain_watch");
    assert.equal(rainProj.scenes.length, 3);
    assert.equal(rainProj.scenes[0].actors[0].characterId, "wildlife_youth_rain");
    assert.equal(rainProj.scenes[0].actors[0].action, "hug_knees_rain");
    assert.equal(rainProj.scenes[1].actors[0].characterId, "wildlife_child_rain");
    assert.equal(rainProj.scenes[1].actors[0].action, "hug_knees_rain");
    assert.ok(rainProj.scenes[2].actors.some((a) => a.characterId === "wildlife_youth_rain"));
    assert.ok(rainProj.scenes[2].actors.some((a) => a.characterId === "wildlife_child_rain"));
    assert.ok(rainProj.scenes[2].actors.every((a) => a.action === "hug_knees_rain"));
    const rainPrompt = exportScenePrompt(rainProj.scenes[2]);
    assert.match(rainPrompt, /rain/i);
    assert.match(rainPrompt, /knees/i);
    const parsedRain = parseStory3DProject(serializeStory3DProject(rainProj));
    assert.ok(parsedRain);
    assert.equal(parsedRain.scenes[0].actors[0].characterId, "wildlife_youth_rain");
    assert.equal(parsedRain.scenes[1].actors[0].characterId, "wildlife_child_rain");
    assert.equal(parsedRain.scenes[0].actors[0].action, "hug_knees_rain");
    assert.deepEqual(parsedRain.scenes[0].lighting, rainProj.scenes[0].lighting);
    assert.deepEqual(parsedRain.scenes[2].lighting, rainProj.scenes[2].lighting);

    const sampeahProj = createStory3DFromTemplate("khmer_girl_grandma_sampeah");
    assert.equal(sampeahProj.scenes.length, 3);
    assert.equal(sampeahProj.scenes[0].actors[0].characterId, "wildlife_khmer_girl_sampeah");
    assert.equal(sampeahProj.scenes[0].actors[0].action, "sampeah_rest");
    assert.equal(sampeahProj.scenes[1].actors[0].characterId, "wildlife_grandma_child");
    assert.equal(sampeahProj.scenes[1].actors[0].action, "sampeah_rest");
    assert.ok(sampeahProj.scenes[2].actors.some((a) => a.characterId === "wildlife_khmer_girl_sampeah"));
    assert.ok(sampeahProj.scenes[2].actors.some((a) => a.characterId === "wildlife_grandma_child"));
    assert.ok(sampeahProj.scenes[2].actors.every((a) => a.action === "sampeah_rest"));
    const sampeahPrompt = exportScenePrompt(sampeahProj.scenes[2]);
    assert.match(sampeahPrompt, /sampeah/i);
    assert.match(sampeahPrompt, /grandmother/i);
    const parsedSampeah = parseStory3DProject(serializeStory3DProject(sampeahProj));
    assert.ok(parsedSampeah);
    assert.equal(parsedSampeah.scenes[0].actors[0].characterId, "wildlife_khmer_girl_sampeah");
    assert.equal(parsedSampeah.scenes[1].actors[0].characterId, "wildlife_grandma_child");
    assert.equal(parsedSampeah.scenes[0].actors[0].action, "sampeah_rest");
    assert.deepEqual(parsedSampeah.scenes[0].lighting, sampeahProj.scenes[0].lighting);
    assert.deepEqual(parsedSampeah.scenes[2].lighting, sampeahProj.scenes[2].lighting);

    const kiteProj = createStory3DFromTemplate("khmer_kite_joy");
    assert.equal(kiteProj.scenes.length, 3);
    assert.equal(kiteProj.scenes[0].actors[0].characterId, "wildlife_khmer_kite_boy");
    assert.equal(kiteProj.scenes[0].actors[0].action, "kite_run");
    assert.equal(kiteProj.scenes[1].actors[0].characterId, "wildlife_khmer_kite_boy");
    assert.equal(kiteProj.scenes[1].actors[0].action, "kite_run");
    assert.equal(kiteProj.scenes[2].actors[0].characterId, "wildlife_khmer_kite_boy");
    assert.equal(kiteProj.scenes[2].actors[0].action, "kite_run");
    const kitePrompt = exportScenePrompt(kiteProj.scenes[0]);
    assert.match(kitePrompt, /krama/i);
    assert.match(kitePrompt, /kite/i);
    const parsedKite = parseStory3DProject(serializeStory3DProject(kiteProj));
    assert.ok(parsedKite);
    assert.equal(parsedKite.scenes[0].actors[0].characterId, "wildlife_khmer_kite_boy");
    assert.equal(parsedKite.scenes[0].actors[0].action, "kite_run");
    assert.deepEqual(parsedKite.scenes[0].lighting, kiteProj.scenes[0].lighting);
    assert.deepEqual(parsedKite.scenes[2].lighting, kiteProj.scenes[2].lighting);

    const loveProj = createStory3DFromTemplate("parent_baby_love");
    assert.equal(loveProj.scenes.length, 3);
    assert.equal(loveProj.scenes[0].actors[0].characterId, "wildlife_bird_family");
    assert.equal(loveProj.scenes[0].actors[0].action, "nurture_care");
    assert.equal(loveProj.scenes[1].actors[0].characterId, "wildlife_elephant_family");
    assert.equal(loveProj.scenes[1].actors[0].action, "nurture_care");
    assert.ok(loveProj.scenes[2].actors.some((a) => a.characterId === "wildlife_bird_family"));
    assert.ok(loveProj.scenes[2].actors.some((a) => a.characterId === "wildlife_elephant_family"));
    assert.ok(loveProj.scenes[2].actors.every((a) => a.action === "nurture_care"));
    const lovePrompt = exportScenePrompt(loveProj.scenes[2]);
    assert.match(lovePrompt, /mother|bird|chick/i);
    assert.match(lovePrompt, /elephant|calf/i);
    const parsedLove = parseStory3DProject(serializeStory3DProject(loveProj));
    assert.ok(parsedLove);
    assert.equal(parsedLove.scenes[0].actors[0].characterId, "wildlife_bird_family");
    assert.equal(parsedLove.scenes[1].actors[0].characterId, "wildlife_elephant_family");
    assert.equal(parsedLove.scenes[0].actors[0].action, "nurture_care");
    assert.deepEqual(parsedLove.scenes[0].lighting, loveProj.scenes[0].lighting);
    assert.deepEqual(parsedLove.scenes[1].lighting, loveProj.scenes[1].lighting);

    const glowProj = createStory3DFromTemplate("owl_snake_glow");
    assert.equal(glowProj.scenes.length, 3);
    assert.equal(glowProj.scenes[0].actors[0].characterId, "wildlife_owl");
    assert.equal(glowProj.scenes[0].actors[0].action, "slow_turn_glow");
    assert.equal(glowProj.scenes[1].actors[0].characterId, "wildlife_snake");
    assert.equal(glowProj.scenes[1].actors[0].action, "slow_turn_glow");
    assert.ok(glowProj.scenes[2].actors.some((a) => a.characterId === "wildlife_owl"));
    assert.ok(glowProj.scenes[2].actors.some((a) => a.characterId === "wildlife_snake"));
    assert.ok(glowProj.scenes[2].actors.every((a) => a.action === "slow_turn_glow"));
    const glowPrompt = exportScenePrompt(glowProj.scenes[2]);
    assert.match(glowPrompt, /owl/i);
    assert.match(glowPrompt, /serpent|snake|cobra/i);
    assert.match(glowPrompt, /glowing/i);
    const parsedGlow = parseStory3DProject(serializeStory3DProject(glowProj));
    assert.ok(parsedGlow);
    assert.equal(parsedGlow.scenes[0].actors[0].characterId, "wildlife_owl");
    assert.equal(parsedGlow.scenes[1].actors[0].characterId, "wildlife_snake");
    assert.equal(parsedGlow.scenes[0].actors[0].action, "slow_turn_glow");
    assert.deepEqual(parsedGlow.scenes[0].lighting, glowProj.scenes[0].lighting);
    assert.deepEqual(parsedGlow.scenes[1].lighting, glowProj.scenes[1].lighting);

    const soloProj = createStory3DFromTemplate("wolf_bear_solo");
    assert.equal(soloProj.scenes.length, 3);
    assert.equal(soloProj.scenes[0].actors[0].characterId, "wildlife_wolf");
    assert.equal(soloProj.scenes[0].actors[0].action, "solo_roam_sit");
    assert.equal(soloProj.scenes[1].actors[0].characterId, "wildlife_bear");
    assert.equal(soloProj.scenes[1].actors[0].action, "solo_roam_sit");
    assert.ok(soloProj.scenes[2].actors.some((a) => a.characterId === "wildlife_wolf"));
    assert.ok(soloProj.scenes[2].actors.some((a) => a.characterId === "wildlife_bear"));
    assert.ok(soloProj.scenes[2].actors.every((a) => a.action === "solo_roam_sit"));
    const soloPrompt = exportScenePrompt(soloProj.scenes[2]);
    assert.match(soloPrompt, /wolf/i);
    assert.match(soloPrompt, /bear/i);
    const parsedSolo = parseStory3DProject(serializeStory3DProject(soloProj));
    assert.ok(parsedSolo);
    assert.equal(parsedSolo.scenes[0].actors[0].characterId, "wildlife_wolf");
    assert.equal(parsedSolo.scenes[1].actors[0].characterId, "wildlife_bear");
    assert.equal(parsedSolo.scenes[0].actors[0].action, "solo_roam_sit");
    assert.deepEqual(parsedSolo.scenes[0].lighting, soloProj.scenes[0].lighting);
    assert.deepEqual(parsedSolo.scenes[1].lighting, soloProj.scenes[1].lighting);

    const fleeProj = createStory3DFromTemplate("muntjac_rabbit_flee");
    assert.equal(fleeProj.scenes.length, 3);
    assert.ok(fleeProj.scenes[0].actors.some((a) => a.characterId === "wildlife_muntjac"));
    assert.ok(fleeProj.scenes[0].actors.some((a) => a.characterId === "wildlife_rabbit"));
    assert.ok(fleeProj.scenes[0].actors.every((a) => a.action === "alert_flee"));
    const fleePrompt = exportScenePrompt(fleeProj.scenes[0]);
    assert.match(fleePrompt, /muntjac/i);
    assert.match(fleePrompt, /rabbit/i);
    const parsedFlee = parseStory3DProject(serializeStory3DProject(fleeProj));
    assert.ok(parsedFlee);
    assert.equal(parsedFlee.scenes[0].actors[0].characterId, "wildlife_muntjac");
    assert.equal(parsedFlee.scenes[0].actors[1].characterId, "wildlife_rabbit");
    assert.equal(parsedFlee.scenes[0].actors[0].action, "alert_flee");

    const huntProj = createStory3DFromTemplate("predator_hunt_stare");
    assert.equal(huntProj.scenes.length, 3);
    assert.equal(huntProj.scenes[0].actors[0].characterId, "wildlife_tiger");
    assert.equal(huntProj.scenes[0].actors[0].action, "stalk_hunt");
    assert.equal(huntProj.scenes[1].actors[0].characterId, "wildlife_crocodile");
    assert.equal(huntProj.scenes[1].actors[0].action, "stalk_hunt");
    assert.ok(huntProj.scenes[2].actors.some((a) => a.characterId === "wildlife_tiger"));
    assert.ok(huntProj.scenes[2].actors.some((a) => a.characterId === "wildlife_crocodile"));
    const huntPrompt = exportScenePrompt(huntProj.scenes[2]);
    assert.match(huntPrompt, /tiger/i);
    assert.match(huntPrompt, /crocodile/i);
    const parsedHunt = parseStory3DProject(serializeStory3DProject(huntProj));
    assert.ok(parsedHunt);
    assert.equal(parsedHunt.scenes[0].actors[0].characterId, "wildlife_tiger");
    assert.equal(parsedHunt.scenes[1].actors[0].characterId, "wildlife_crocodile");
    assert.equal(parsedHunt.scenes[0].actors[0].action, "stalk_hunt");

    const playProj = createStory3DFromTemplate("cub_monkey_play");
    assert.equal(playProj.scenes.length, 3);
    assert.ok(playProj.scenes[0].actors.some((a) => a.characterId === "wildlife_tiger_cub"));
    assert.ok(playProj.scenes[0].actors.some((a) => a.characterId === "wildlife_monkey"));
    assert.ok(playProj.scenes[0].actors.every((a) => a.action === "play_fight"));
    const playPrompt = exportScenePrompt(playProj.scenes[0]);
    assert.match(playPrompt, /tiger cub/i);
    assert.match(playPrompt, /monkey/i);
    const parsedPlay = parseStory3DProject(serializeStory3DProject(playProj));
    assert.ok(parsedPlay);
    assert.equal(parsedPlay.scenes[0].actors[0].characterId, "wildlife_tiger_cub");
    assert.equal(parsedPlay.scenes[0].actors[1].characterId, "wildlife_monkey");

    const eagleProj = createStory3DFromTemplate("eagle_mountain_soar");
    assert.equal(eagleProj.scenes.length, 3);
    assert.equal(eagleProj.scenes[0].actors[0].characterId, "wildlife_eagle");
    assert.equal(eagleProj.scenes[0].actors[0].action, "soar_glide");
    const eaglePrompt = exportScenePrompt(eagleProj.scenes[0]);
    assert.match(eaglePrompt, /eagle/i);
    assert.match(eaglePrompt, /soaring|wings/i);
    const parsedEagle = parseStory3DProject(serializeStory3DProject(eagleProj));
    assert.ok(parsedEagle);
    assert.equal(parsedEagle.scenes[0].actors[0].characterId, "wildlife_eagle");
    assert.equal(parsedEagle.scenes[0].actors[0].action, "soar_glide");

    const wildlifeProj = createStory3DFromTemplate("wildlife_dawn_drink");
    assert.equal(wildlifeProj.scenes.length, 3);
    assert.equal(wildlifeProj.scenes[0].backgroundId, "misty_dawn_lake");
    assert.ok(wildlifeProj.scenes[0].actors.some((a) => a.characterId === "wildlife_deer"));
    assert.ok(wildlifeProj.scenes[0].actors.some((a) => a.characterId === "wildlife_elephant"));
    assert.ok(wildlifeProj.scenes[0].actors.every((a) => a.action === "walk_drink"));

    const prompt = exportScenePrompt(wildlifeProj.scenes[0]);
    assert.match(prompt, /Pixar-style 3D/i);
    assert.match(prompt, /deer|elephant/i);

    const parsed = parseStory3DProject(serializeStory3DProject(wildlifeProj));
    assert.ok(parsed);
    assert.equal(parsed.scenes[0].backgroundId, "misty_dawn_lake");
    assert.equal(parsed.scenes[0].actors[0].characterId, "wildlife_deer");
    assert.equal(parsed.scenes[0].actors[1].characterId, "wildlife_elephant");
    assert.equal(parsed.scenes[0].actors[0].action, "walk_drink");
  });

  it("computes smooth scene fade transition opacity", () => {
    assert.equal(computeSceneTransitionOpacity(0, 5, 0.4), 1);
    assert.equal(computeSceneTransitionOpacity(2.5, 5, 0.4), 0);
    assert.equal(computeSceneTransitionOpacity(5, 5, 0.4), 1);
    const midFade = computeSceneTransitionOpacity(0.2, 5, 0.4);
    assert.ok(midFade > 0.45 && midFade < 0.55);
  });

  it("exports valid SRT subtitles with Khmer speaker names and timestamps", () => {
    const proj = createDefaultStory3DProject();
    const srt = exportStorySrt(proj.scenes);
    assert.match(srt, /1\n00:00:00,000 --> 00:00:05,000\n/);
    assert.match(srt, /\[កំលោះក្រមា\]/);
    assert.ok(srt.includes(proj.scenes[3].subtitleText));
  });

  it("applies 2-step Reaction Arc transition and emits phrasing in prompt", () => {
    const sc = createBlankStory3DScene(0);
    const arcActor = {
      ...sc.actors[0],
      emotion: "angry" as const,
      emotionStart: "shy_bashful" as const,
      reactionArc: "brief_pause" as const,
    };
    const early = resolveEffectiveActorEmotion(arcActor, 0.5, 5);
    const pause = resolveEffectiveActorEmotion(arcActor, 2.0, 5);
    const late = resolveEffectiveActorEmotion(arcActor, 3.8, 5);

    assert.equal(early.emotion, "shy_bashful");
    assert.equal(early.stage, "lead_in");
    assert.equal(pause.stage, "pause");
    assert.equal(pause.isFreezeBeat, true);
    assert.equal(late.emotion, "angry");
    assert.equal(late.stage, "target");

    const prompt = exportScenePrompt({ ...sc, actors: [arcActor] });
    assert.match(prompt, /brief pause before/i);
  });

  it("applies separate camera framing phrases and locks multi-scene continuity", () => {
    const proj = createDefaultStory3DProject();
    const closeupScene = { ...proj.scenes[0], cameraFraming: "closeup_micro" as const };
    const mediumScene = { ...proj.scenes[1], cameraFraming: "medium_gesture" as const };

    const closeCam = computeCameraPose(closeupScene.cameraPreset, closeupScene, 1, 0.3);
    const medCam = computeCameraPose(mediumScene.cameraPreset, mediumScene, 1, 0.3);
    assert.ok(closeCam.fov < medCam.fov);

    const pClose = exportScenePrompt(closeupScene, { sceneIndex: 0, lockConsistency: true });
    const pMed = exportScenePrompt(mediumScene, {
      sceneIndex: 1,
      lockConsistency: true,
      previousBackgroundId: mediumScene.backgroundId,
    });
    assert.match(pClose, /close-up, subtle micro-expressions/i);
    assert.match(pClose, /continuity anchor/i);
    assert.match(pMed, /medium shot, full upper-body gesture/i);
    assert.match(pMed, /same location and lighting as previous scene/i);

    const allPrompts = exportAllScenesPrompts({ ...proj, lockConsistency: true });
    assert.match(allPrompts, /\[Scene 1:/);
    assert.match(allPrompts, /\[Scene 4:/);
  });

  it("includes all 52 animated stage backgrounds including khmer_sen_donta_housewarming, khmer_leang_neak_ta, khmer_chinese_new_year, khmer_bon_dar_lean, khmer_chrot_preah_nongkoal, khmer_phka_prak_phnom_khsach_abhisek, khmer_kathin_tean, khmer_chenh_preah_vossa, khmer_chol_preah_vossa, khmer_visak_bochea, khmer_meak_bochea, khmer_bon_om_touk, khmer_pchum_ben, khmer_new_year_sangkran, music_nature_festival, living_nature_sanctuary, kids_playground_az_popup, khmer_train_station, khmer_living_room, khmer_classroom, khmer_millionaire_mansion, ancient_temple_river, kids_playground_khmer_literacy_popup, kids_playground_khmer_numbers_popup, kids_playground_srah_popup, kids_playground_khmer_pond_popup, kids_playground_alphabet_popup, kids_playground_khmer_alphabet, kids_playground_wildlife, wildlife_river_courtyard, deep_jungle_village_lake, deep_jungle_wildlife, khmer_pagoda_garden, khmer_school_campus, khmer_lakeside_village, highrise_market_street, asian_market_street, european_market_street, korean_market_street, khmer_market_street, chinese_market_street, rainy_ancient_village, forest_mountains, and misty_dawn_lake with valid lighting and BGM defaults", () => {
    assert.equal(STORY3D_BACKGROUNDS.length, 52);
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_village"));
    assert.ok(STORY3D_BACKGROUNDS.includes("mountain_waterfall"));
    assert.ok(STORY3D_BACKGROUNDS.includes("forest_mountains"));
    assert.ok(STORY3D_BACKGROUNDS.includes("rainy_ancient_village"));
    assert.ok(STORY3D_BACKGROUNDS.includes("rice_field"));
    assert.ok(STORY3D_BACKGROUNDS.includes("misty_dawn_lake"));
    assert.ok(STORY3D_BACKGROUNDS.includes("chinese_market_street"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_market_street"));
    assert.ok(STORY3D_BACKGROUNDS.includes("korean_market_street"));
    assert.ok(STORY3D_BACKGROUNDS.includes("european_market_street"));
    assert.ok(STORY3D_BACKGROUNDS.includes("asian_market_street"));
    assert.ok(STORY3D_BACKGROUNDS.includes("highrise_market_street"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_lakeside_village"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_school_campus"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_pagoda_garden"));
    assert.ok(STORY3D_BACKGROUNDS.includes("deep_jungle_wildlife"));
    assert.ok(STORY3D_BACKGROUNDS.includes("deep_jungle_village_lake"));
    assert.ok(STORY3D_BACKGROUNDS.includes("wildlife_river_courtyard"));
    assert.ok(STORY3D_BACKGROUNDS.includes("kids_playground_wildlife"));
    assert.ok(STORY3D_BACKGROUNDS.includes("kids_playground_khmer_alphabet"));
    assert.ok(STORY3D_BACKGROUNDS.includes("kids_playground_alphabet_popup"));
    assert.ok(STORY3D_BACKGROUNDS.includes("kids_playground_khmer_pond_popup"));
    assert.ok(STORY3D_BACKGROUNDS.includes("kids_playground_srah_popup"));
    assert.ok(STORY3D_BACKGROUNDS.includes("kids_playground_khmer_numbers_popup"));
    assert.ok(STORY3D_BACKGROUNDS.includes("kids_playground_khmer_literacy_popup"));
    assert.ok(STORY3D_BACKGROUNDS.includes("kids_playground_az_popup"));
    assert.ok(STORY3D_BACKGROUNDS.includes("ancient_temple_river"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_millionaire_mansion"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_classroom"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_living_room"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_train_station"));
    assert.ok(STORY3D_BACKGROUNDS.includes("living_nature_sanctuary"));
    assert.ok(STORY3D_BACKGROUNDS.includes("music_nature_festival"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_new_year_sangkran"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_pchum_ben"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_bon_om_touk"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_meak_bochea"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_visak_bochea"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_chol_preah_vossa"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_chenh_preah_vossa"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_kathin_tean"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_phka_prak_phnom_khsach_abhisek"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_chrot_preah_nongkoal"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_bon_dar_lean"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_chinese_new_year"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_leang_neak_ta"));
    assert.ok(STORY3D_BACKGROUNDS.includes("khmer_sen_donta_housewarming"));

    for (let i = 0; i < STORY3D_BACKGROUNDS.length; i += 1) {
      const id = STORY3D_BACKGROUNDS[i];
      const meta = STORY3D_BACKGROUND_CATALOG[id];
      assert.ok(meta.labelKm.length > 0);
      assert.ok(meta.promptSettingEn.length > 10);
      assert.ok(meta.keyLightIntensity > 0);
      const sc = createBlankStory3DScene(i);
      assert.equal(sc.backgroundId, id);
      assert.ok(sc.bgm && sc.bgm.trackId !== "none");
    }
  });

  it("injects emotion location prompt only when enabled and round-trips lighting/prompt toggles", () => {
    const proj = createDefaultStory3DProject();
    const baseScene = proj.scenes[2]; // hanuman is speaking with "angry" emotion
    const withoutMood = exportScenePrompt({ ...baseScene, useEmotionLocationPrompt: false });
    const withMood = exportScenePrompt({ ...baseScene, useEmotionLocationPrompt: true });

    assert.ok(!withoutMood.includes("dim industrial alley"));
    assert.ok(withMood.includes(DOLL_EMOTION_CATALOG.angry.locationPromptEn));

    const updatedProj = {
      ...proj,
      scenes: proj.scenes.map((sc, idx) =>
        idx === 2 ? { ...sc, useEmotionLocationPrompt: true, useEmotionLighting: true } : sc
      ),
    };
    const parsed = parseStory3DProject(serializeStory3DProject(updatedProj));
    assert.ok(parsed);
    assert.equal(parsed.scenes[2].useEmotionLocationPrompt, true);
    assert.equal(parsed.scenes[2].useEmotionLighting, true);
  });

  it("emits Turn-Taking Loop, Micro-Beats, and Pacing Shift cues for conversational scenes", () => {
    const proj = createDefaultStory3DProject();
    const baseScene = proj.scenes[0];
    const convoScene = {
      ...baseScene,
      actors: baseScene.actors.map((a, idx) =>
        idx === 0 ? { ...a, emotion: "asking_probing" as const } : a
      ),
    };
    const prompt = exportScenePrompt(convoScene);
    assert.ok(prompt.includes("turn-taking loop"));
    assert.ok(prompt.includes("micro-beats"));
    assert.ok(prompt.includes("pacing shift"));
    assert.ok(prompt.includes("leaning slightly forward"));
  });

  it("normalizes stage lighting, computes spherical sun positions, emits prompt lighting, and round-trips JSON", () => {
    const baseDefault = normalizeStageLighting(undefined, "angkor_courtyard");
    const dawnDefault = normalizeStageLighting(undefined, "misty_dawn_lake");
    const forestDefault = normalizeStageLighting(undefined, "forest_mountains");
    const rainyDefault = normalizeStageLighting(undefined, "rainy_ancient_village");
    assert.equal(baseDefault.fogDensity, 0.045);
    assert.equal(dawnDefault.fogDensity, 0.036);
    assert.equal(forestDefault.fogDensity, 0.038);
    assert.equal(rainyDefault.fogDensity, 0.056);
    assert.equal(isCustomStageLighting(baseDefault, "angkor_courtyard"), false);

    const clamped = normalizeStageLighting({
      sunAzimuthDeg: 999,
      sunElevationDeg: -10,
      sunIntensity: 5,
      fogDensity: 0.9,
      rimIntensity: 0.01,
      warmth: -4,
    });
    assert.equal(clamped.sunAzimuthDeg, 180);
    assert.equal(clamped.sunElevationDeg, 5);
    assert.equal(clamped.sunIntensity, 2.2);
    assert.equal(clamped.fogDensity, 0.14);
    assert.equal(clamped.rimIntensity, 0.2);
    assert.equal(clamped.warmth, -1);

    const lowSun = computeSunLightPosition(0, 10, 10);
    const highSun = computeSunLightPosition(0, 75, 10);
    assert.ok(highSun[1] > lowSun[1]);
    assert.ok(Math.abs(Math.hypot(lowSun[0], lowSun[1], lowSun[2]) - 10) < 1e-6);
    assert.ok(Math.abs(Math.hypot(highSun[0], highSun[1], highSun[2]) - 10) < 1e-6);

    const sideEast = computeSunLightPosition(90, 30, 10);
    const sideWest = computeSunLightPosition(-90, 30, 10);
    assert.ok(sideEast[0] > 0 && sideWest[0] < 0);

    assert.ok(STORY3D_LIGHTING_PRESETS.length >= 5);
    const dusk = STORY3D_LIGHTING_PRESETS.find((p) => p.id === "dramatic_dusk")!;
    assert.ok(dusk);
    assert.equal(isCustomStageLighting(dusk.settings, "angkor_courtyard"), true);

    const proj = createDefaultStory3DProject();
    const customScene = { ...proj.scenes[0], lighting: dusk.settings };
    const prompt = exportScenePrompt(customScene);
    assert.match(prompt, /low-angle horizon sunlight/i);
    assert.match(prompt, /dense layered atmospheric fog/i);
    assert.match(prompt, /warm golden/i);

    const clearNoon = STORY3D_LIGHTING_PRESETS.find((p) => p.id === "high_noon")!;
    const noonPrompt = exportScenePrompt({ ...proj.scenes[0], lighting: clearNoon.settings });
    assert.match(noonPrompt, /midday sunlight/i);
    assert.match(noonPrompt, /crystal-clear/i);

    const saved = parseStory3DProject(
      serializeStory3DProject({
        ...proj,
        scenes: [customScene, ...proj.scenes.slice(1)],
      })
    );
    assert.ok(saved);
    assert.deepEqual(saved.scenes[0].lighting, dusk.settings);
  });

  it("persists cameraFocus, dof, and orbitSettings and emits shallow DoF orbit phrasing on wildlife templates", () => {
    const wildlife = createStory3DFromTemplate("wildlife_dawn_drink");
    assert.equal(wildlife.scenes[0].cameraFocus, "pair");
    assert.equal(wildlife.scenes[0].dof?.enabled, true);
    assert.equal(wildlife.scenes[0].orbitSettings?.autoOrbit, true);
    assert.equal(wildlife.scenes[1].cameraFocus, "deer");
    assert.equal(wildlife.scenes[2].cameraFocus, "elephant");

    const prompt0 = exportScenePrompt(wildlife.scenes[0]);
    assert.match(prompt0, /cinematic orbit/i);
    assert.match(prompt0, /depth-of-field/i);

    const custom = {
      ...wildlife,
      scenes: wildlife.scenes.map((sc, idx) =>
        idx === 1
          ? {
              ...sc,
              cameraFocus: "elephant" as const,
              dof: {
                enabled: true,
                strength: 0.9,
                autoFocus: false,
                manualFocusDist: 4.3,
              },
              orbitSettings: {
                autoOrbit: false,
                speed: -0.34,
                elevationDeg: 26,
                distanceScale: 1.25,
              },
            }
          : sc
      ),
    };

    const roundTrip = parseStory3DProject(serializeStory3DProject(custom));
    assert.ok(roundTrip);
    assert.equal(roundTrip.scenes[1].cameraFocus, "elephant");
    assert.deepEqual(roundTrip.scenes[1].dof, custom.scenes[1].dof);
    assert.deepEqual(roundTrip.scenes[1].orbitSettings, custom.scenes[1].orbitSettings);

    const prompt1 = exportScenePrompt(roundTrip.scenes[1]);
    assert.match(prompt1, /elephant drinking/i);
    assert.match(prompt1, /steady intimate lens lock/i);
  });
});
