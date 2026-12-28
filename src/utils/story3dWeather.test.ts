import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DOLL_EMOTION_CATALOG, isValidDollEmotion } from "./emotionCatalog.ts";
import {
  DEFAULT_STORY3D_WEATHER,
  STORY3D_WEATHER_PRESETS,
  WEATHER_ENUM_ORDER,
  WEATHER_MOOD_PIPELINE,
  WeatherEnum,
  computeWeatherBeatCueAtTime,
  computeWeatherParticleBudgets,
  describeWeatherMoodPipelinePromptEn,
  describeWeatherPromptEn,
  formatWeatherSummaryKm,
  isWeatherActive,
  isWeatherMoodLinkEnabled,
  normalizeStageWeather,
  resolveActiveWeatherPresetId,
  resolveWeatherEnum,
  resolveWeatherMoodLink,
} from "./story3dWeather.ts";
import { createDefaultStory3DProject, exportScenePrompt } from "./story3dState.ts";

describe("story3dWeather", () => {
  it("normalizes missing or out-of-range weather settings safely", () => {
    assert.deepEqual(normalizeStageWeather(undefined), DEFAULT_STORY3D_WEATHER);
    assert.deepEqual(normalizeStageWeather(null), DEFAULT_STORY3D_WEATHER);

    const clamped = normalizeStageWeather({
      rainEnabled: true,
      petalsEnabled: false,
      firefliesEnabled: true,
      intensity: 9.5,
      wind: -4.2,
      linkMoodPipeline: true,
    });
    assert.equal(clamped.rainEnabled, true);
    assert.equal(clamped.petalsEnabled, false);
    assert.equal(clamped.firefliesEnabled, true);
    assert.equal(clamped.intensity, 1.5);
    assert.equal(clamped.wind, -1);
    assert.equal(clamped.linkMoodPipeline, true);

    const low = normalizeStageWeather({ intensity: -2, wind: Number.NaN });
    assert.equal(low.intensity, 0.1);
    assert.equal(low.wind, DEFAULT_STORY3D_WEATHER.wind);
    assert.equal("linkMoodPipeline" in low, false);
  });

  it("detects active state and resolves preset IDs accurately", () => {
    assert.equal(isWeatherActive(undefined), false);
    assert.equal(isWeatherActive(DEFAULT_STORY3D_WEATHER), false);
    assert.equal(isWeatherActive({ rainEnabled: true }), true);
    assert.equal(isWeatherActive({ petalsEnabled: true }), true);
    assert.equal(isWeatherActive({ firefliesEnabled: true }), true);

    for (const preset of STORY3D_WEATHER_PRESETS) {
      assert.equal(resolveActiveWeatherPresetId(preset.settings), preset.id);
    }

    assert.equal(
      resolveActiveWeatherPresetId({
        rainEnabled: true,
        petalsEnabled: true,
        firefliesEnabled: false,
        intensity: 0.8,
        wind: 0.2,
      }),
      null
    );
  });

  it("scales particle budgets cleanly for intensity and software WebGL", () => {
    const off = computeWeatherParticleBudgets(DEFAULT_STORY3D_WEATHER, false);
    assert.deepEqual(off, { rainStreaks: 0, rainSplashes: 0, petals: 0, fireflies: 0 });

    const hwFull = computeWeatherParticleBudgets(
      { rainEnabled: true, petalsEnabled: true, firefliesEnabled: true, intensity: 1.5, wind: 0 },
      false
    );
    const swFull = computeWeatherParticleBudgets(
      { rainEnabled: true, petalsEnabled: true, firefliesEnabled: true, intensity: 1.5, wind: 0 },
      true
    );

    assert.ok(hwFull.rainStreaks > swFull.rainStreaks);
    assert.ok(hwFull.petals > swFull.petals);
    assert.ok(hwFull.fireflies > swFull.fireflies);
    assert.ok(hwFull.rainSplashes > swFull.rainSplashes);

    const low = computeWeatherParticleBudgets(
      { rainEnabled: true, petalsEnabled: true, firefliesEnabled: true, intensity: 0.1, wind: 0 },
      false
    );
    assert.ok(low.rainStreaks > 0 && low.rainStreaks < hwFull.rainStreaks);
    assert.ok(low.petals > 0 && low.petals < hwFull.petals);
    assert.ok(low.fireflies > 0 && low.fireflies < hwFull.fireflies);
  });

  it("formats Khmer summaries and English prompt descriptions", () => {
    assert.equal(formatWeatherSummaryKm(DEFAULT_STORY3D_WEATHER), "គ្មាន");
    assert.equal(
      formatWeatherSummaryKm({ rainEnabled: true, firefliesEnabled: true }),
      "ភ្លៀង + អំពិលអំពែក"
    );

    assert.equal(describeWeatherPromptEn(DEFAULT_STORY3D_WEATHER), "");
    const prompt = describeWeatherPromptEn({
      rainEnabled: true,
      petalsEnabled: true,
      firefliesEnabled: true,
      intensity: 1.3,
      wind: -0.75,
    });
    assert.match(prompt, /heavy falling rain/i);
    assert.match(prompt, /cherry blossom petals/i);
    assert.match(prompt, /golden fireflies/i);
    assert.match(prompt, /to the left/i);
  });

  it("maps WeatherEnum -> Lighting Preset -> Emotion Bias -> Beat Cue completely", () => {
    assert.equal(resolveWeatherEnum(undefined), WeatherEnum.Clear);
    assert.equal(resolveWeatherEnum({ rainEnabled: true }), WeatherEnum.Rain);
    assert.equal(resolveWeatherEnum({ petalsEnabled: true }), WeatherEnum.Petals);
    assert.equal(resolveWeatherEnum({ firefliesEnabled: true }), WeatherEnum.Fireflies);
    assert.equal(
      resolveWeatherEnum({ petalsEnabled: true, firefliesEnabled: true }),
      WeatherEnum.Enchanted
    );
    // Rain takes atmospheric priority when combined
    assert.equal(
      resolveWeatherEnum({ rainEnabled: true, petalsEnabled: true }),
      WeatherEnum.Rain
    );

    assert.equal(isWeatherMoodLinkEnabled(undefined), false);
    assert.equal(isWeatherMoodLinkEnabled({ linkMoodPipeline: false }), false);
    assert.equal(isWeatherMoodLinkEnabled({ linkMoodPipeline: true }), true);

    for (const wEnum of WEATHER_ENUM_ORDER) {
      const spec = WEATHER_MOOD_PIPELINE[wEnum];
      assert.equal(spec.weather, wEnum);
      assert.ok(spec.lightingLabelKm.length > 0);
      assert.ok(spec.emotionBias.length >= 3);
      for (const emo of spec.emotionBias) {
        assert.equal(isValidDollEmotion(emo), true, `Invalid emotion: ${emo}`);
        assert.ok(DOLL_EMOTION_CATALOG[emo].labelKm.length > 0);
      }
      assert.ok(spec.beatCue.strideRate > 0.6 && spec.beatCue.strideRate < 1.3);
      assert.ok(spec.beatCue.breathRate > 0.7 && spec.beatCue.breathRate < 1.3);
      assert.ok(spec.beatCue.pauseFactor > 0.8 && spec.beatCue.pauseFactor < 1.6);
      assert.equal(resolveWeatherMoodLink(spec.weatherSettings).weather, wEnum);
    }
  });

  it("computes distinct live Beat Cue rhythm values for linked weather states", () => {
    const idleBeat = computeWeatherBeatCueAtTime(DEFAULT_STORY3D_WEATHER, 1.5, 0);
    assert.equal(idleBeat.breathScale, 0);
    assert.equal(idleBeat.headSwayX, 0);
    assert.equal(idleBeat.headSwayZ, 0);
    assert.equal(idleBeat.pacingRate, 1);

    const rainLinked = computeWeatherBeatCueAtTime(
      { rainEnabled: true, intensity: 1.0, linkMoodPipeline: true },
      1.2,
      0.3
    );
    const clearLinked = computeWeatherBeatCueAtTime(
      { rainEnabled: false, petalsEnabled: false, firefliesEnabled: false, intensity: 1.0, linkMoodPipeline: true },
      1.2,
      0.3
    );
    assert.ok(rainLinked.pacingRate < 0.9, "Rain beat cue should slow pacing");
    assert.ok(clearLinked.pacingRate > 1.0, "Clear beat cue should quicken pacing");
    assert.ok(rainLinked.pacingRate < clearLinked.pacingRate);
  });

  it("includes Weather -> Lighting -> Emotion -> Beat Cue metadata in exported scene prompts", () => {
    assert.equal(describeWeatherMoodPipelinePromptEn(DEFAULT_STORY3D_WEATHER), "");
    const pipelinePrompt = describeWeatherMoodPipelinePromptEn({
      rainEnabled: true,
      linkMoodPipeline: true,
    });
    assert.match(pipelinePrompt, /mood pipeline \(Rain -> moonlit_mist\)/);
    assert.match(pipelinePrompt, /emotion bias \[sad, lonely, nostalgic\]/);
    assert.match(pipelinePrompt, /beat cue:/);

    const project = createDefaultStory3DProject();
    const scene = {
      ...project.scenes[0],
      weather: {
        rainEnabled: true,
        petalsEnabled: false,
        firefliesEnabled: false,
        intensity: 0.95,
        wind: 0.3,
        linkMoodPipeline: true,
      },
    };
    const exported = exportScenePrompt(scene, { sceneIndex: 0 });
    assert.match(exported, /mood pipeline \(Rain -> moonlit_mist\)/);
    assert.match(exported, /falling rain/i);
  });
});

