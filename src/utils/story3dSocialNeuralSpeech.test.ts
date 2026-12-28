import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildSocialNeuralTtsPayload,
  cleanSocialNeuralSpeechText,
  createSocialNeuralSpeechController,
  isSpeakableSocialNeuralLine,
  type AudioLike,
} from "./story3dSocialNeuralSpeech.ts";

describe("story3dSocialNeuralSpeech", () => {
  it("cleans emojis/whitespace and builds gender-aware Khmer Neural TTS payloads", () => {
    assert.equal(cleanSocialNeuralSpeechText("  សួស្តី! 😊  សុខសប្បាយទេ?  "), "សួស្តី! សុខសប្បាយទេ?");
    assert.equal(isSpeakableSocialNeuralLine("..."), false);
    assert.equal(isSpeakableSocialNeuralLine("😊"), false);
    assert.equal(isSpeakableSocialNeuralLine("ជម្រាបសួរ"), true);

    const femaleMixed = buildSocialNeuralTtsPayload({
      actorId: "a1",
      characterId: "apsara",
      text: "ជម្រាបសួរ! 🌸",
      emotion: "happy",
      neuralGenderMode: "mixed",
      neuralSteadyStyle: true,
    });
    assert.ok(femaleMixed);
    assert.equal(femaleMixed.gender, "female");
    assert.equal(femaleMixed.voiceName, "Sreymom");
    assert.equal(femaleMixed.engine, "edge");
    assert.equal(femaleMixed.lang, "km");
    assert.equal(femaleMixed.text, "ជម្រាបសួរ!");

    const maleMixed = buildSocialNeuralTtsPayload({
      actorId: "a2",
      characterId: "khmer_man",
      text: "តោះជិះម៉ូតូលេង!",
      emotion: "joy_happy",
      neuralGenderMode: "mixed",
      neuralSteadyStyle: false,
    });
    assert.ok(maleMixed);
    assert.equal(maleMixed.gender, "male");
    assert.equal(maleMixed.voiceName, "Piseth");

    const forcedMale = buildSocialNeuralTtsPayload({
      actorId: "a1",
      characterId: "apsara",
      text: "សួស្តីបង!",
      neuralGenderMode: "male_only",
    });
    assert.equal(forcedMale?.gender, "male");
    assert.equal(forcedMale?.voiceName, "Piseth");

    const forcedFemale = buildSocialNeuralTtsPayload({
      actorId: "a2",
      characterId: "khmer_man",
      text: "សួស្តីប្អូន!",
      neuralGenderMode: "female_only",
    });
    assert.equal(forcedFemale?.gender, "female");
    assert.equal(forcedFemale?.voiceName, "Sreymom");
  });

  it("caches synthesized lines, enforces single-speaker abort, and cleans up URLs on dispose", async () => {
    let fetchCalls = 0;
    let urlCounter = 0;
    const revokedUrls: string[] = [];
    const createdSignals: AbortSignal[] = [];
    let now = 1000;

    const fakeAudio: AudioLike & { playedUrls: string[]; pauseCalls: number } = {
      src: "",
      volume: 1,
      paused: true,
      onended: null,
      onerror: null,
      playedUrls: [],
      pauseCalls: 0,
      play() {
        this.paused = false;
        this.playedUrls.push(this.src);
      },
      pause() {
        this.paused = true;
        this.pauseCalls += 1;
      },
    };

    const ctrl = createSocialNeuralSpeechController({
      maxCacheEntries: 8,
      minRequestGapMs: 0,
      nowMs: () => now,
      createAudio: () => fakeAudio,
      createObjectUrl: () => `blob:test-${++urlCounter}`,
      revokeObjectUrl: (url) => {
        revokedUrls.push(url);
      },
      fetchImpl: (async (_url, init) => {
        fetchCalls += 1;
        if (init?.signal) createdSignals.push(init.signal);
        return new Response(new Blob(["wav-bytes"], { type: "audio/wav" }), {
          status: 200,
          headers: { "Content-Type": "audio/wav" },
        });
      }) as typeof fetch,
    });

    // First utterance hits /api/tts/listen and starts speaking
    ctrl.speakLine({
      actorId: "a1",
      characterId: "apsara",
      text: "ជម្រាបសួរមិត្តភក្តិ!",
      neuralGenderMode: "mixed",
    });
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(fetchCalls, 1);
    assert.equal(ctrl.getSpeakingActorId(), "a1");
    assert.equal(fakeAudio.playedUrls.at(-1), "blob:test-1");

    // Finish first utterance and repeat same line -> served straight from cache (no extra fetch!)
    fakeAudio.onended?.();
    assert.equal(ctrl.getSpeakingActorId(), null);
    now += 5000;
    ctrl.speakLine({
      actorId: "a1",
      characterId: "apsara",
      text: "ជម្រាបសួរមិត្តភក្តិ!",
      neuralGenderMode: "mixed",
    });
    assert.equal(fetchCalls, 1);
    assert.equal(ctrl.getSpeakingActorId(), "a1");

    // Preempt with another speaker -> previous line stops cleanly and new speaker plays
    ctrl.speakLine({
      actorId: "a2",
      characterId: "khmer_man",
      text: "សុខសប្បាយទេ?",
      neuralGenderMode: "mixed",
    });
    // Quickly preempt again before fetch resolves -> signal from a2 aborted
    ctrl.speakLine({
      actorId: "a1",
      characterId: "apsara",
      text: "សុខសប្បាយធម្មតាទេ!",
      neuralGenderMode: "mixed",
    });
    await new Promise((r) => setTimeout(r, 25));
    assert.equal(createdSignals[1]?.aborted, true);
    assert.equal(ctrl.getSpeakingActorId(), "a1");

    // Stop & dispose revoke all cached blob URLs
    ctrl.stop();
    assert.equal(ctrl.getSpeakingActorId(), null);
    ctrl.dispose();
    assert.ok(revokedUrls.length >= 2);
  });

  it("protects active speakers with preserveCurrentSpeaker and prefetches partner replies with zero extra fetch", async () => {
    let fetchCalls = 0;
    let urlCounter = 0;
    const fakeAudio: AudioLike & { playedUrls: string[] } = {
      src: "",
      volume: 1,
      paused: true,
      currentTime: 0.8,
      duration: 3.2,
      onended: null,
      onerror: null,
      playedUrls: [],
      play() {
        this.paused = false;
        this.playedUrls.push(this.src);
      },
      pause() {
        this.paused = true;
      },
    };

    const ctrl = createSocialNeuralSpeechController({
      maxCacheEntries: 8,
      minRequestGapMs: 0,
      createAudio: () => fakeAudio,
      createObjectUrl: () => `blob:prefetch-${++urlCounter}`,
      revokeObjectUrl: () => {},
      fetchImpl: (async () => {
        fetchCalls += 1;
        await new Promise((r) => setTimeout(r, 15));
        return new Response(new Blob(["wav"], { type: "audio/wav" }), {
          status: 200,
          headers: { "Content-Type": "audio/wav" },
        });
      }) as typeof fetch,
    });

    // A starts speaking
    ctrl.speakLine({
      actorId: "a1",
      characterId: "apsara",
      text: "សួស្ដី! ថ្ងៃនេះអ្នកសុខសប្បាយទេ?",
      neuralGenderMode: "mixed",
    });
    assert.equal(ctrl.getPlaybackSnapshot().status, "loading");
    await new Promise((r) => setTimeout(r, 25));
    const snapPlaying = ctrl.getPlaybackSnapshot();
    assert.equal(snapPlaying.status, "playing");
    assert.equal(snapPlaying.actorId, "a1");
    assert.ok(Math.abs(snapPlaying.remainingSec - 2.4) < 1e-6);

    // While A is speaking, prefetch B's contextual reply without interrupting A
    ctrl.prefetchLine({
      actorId: "a2",
      characterId: "khmer_man",
      text: "ខ្ញុំសុខសប្បាយទេ! ចុះអ្នកវិញ?",
      neuralGenderMode: "mixed",
    });
    await new Promise((r) => setTimeout(r, 25));
    assert.equal(fetchCalls, 2);
    assert.equal(ctrl.getSpeakingActorId(), "a1");

    // Trying to speak B with preserveCurrentSpeaker while A is still playing must NOT interrupt A
    ctrl.speakLine({
      actorId: "a2",
      characterId: "khmer_man",
      text: "ខ្ញុំសុខសប្បាយទេ! ចុះអ្នកវិញ?",
      neuralGenderMode: "mixed",
      preserveCurrentSpeaker: true,
    });
    assert.equal(ctrl.getSpeakingActorId(), "a1");

    // Once A finishes speaking, B plays instantaneously from prefetch cache (no 3rd fetch!)
    fakeAudio.onended?.();
    assert.equal(ctrl.getPlaybackSnapshot().status, "ended");
    ctrl.speakLine({
      actorId: "a2",
      characterId: "khmer_man",
      text: "ខ្ញុំសុខសប្បាយទេ! ចុះអ្នកវិញ?",
      neuralGenderMode: "mixed",
      preserveCurrentSpeaker: true,
    });
    assert.equal(fetchCalls, 2);
    assert.equal(ctrl.getSpeakingActorId(), "a2");
    assert.equal(ctrl.getPlaybackSnapshot().status, "playing");
    ctrl.dispose();
  });

  it("never replays a finished line in frame-loop mode even after 2.4s have elapsed until a new turnKey arrives", async () => {
    let now = 1000;
    let playCount = 0;
    let urlCounter = 0;
    const fakeAudio: AudioLike = {
      src: "",
      volume: 1,
      paused: true,
      currentTime: 0,
      duration: 4.2,
      onended: null,
      onerror: null,
      play() {
        this.paused = false;
        playCount += 1;
      },
      pause() {
        this.paused = true;
      },
    };

    const ctrl = createSocialNeuralSpeechController({
      maxCacheEntries: 8,
      minRequestGapMs: 0,
      nowMs: () => now,
      createAudio: () => fakeAudio,
      createObjectUrl: () => `blob:loop-${++urlCounter}`,
      revokeObjectUrl: () => {},
      fetchImpl: (async () =>
        new Response(new Blob(["wav"], { type: "audio/wav" }), {
          status: 200,
          headers: { "Content-Type": "audio/wav" },
        })) as typeof fetch,
    });

    ctrl.speakLine({
      actorId: "a1",
      characterId: "apsara",
      text: "សួស្ដីមិត្ត! ថ្ងៃនេះអាកាសធាតុល្អណាស់មែនទេ?",
      neuralGenderMode: "mixed",
      preserveCurrentSpeaker: true,
      turnKey: "1|greeting",
    });
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(playCount, 1);

    // Line took > 2.4s to finish (e.g. 4.2s) and enters the ended breath-beat window
    now += 4200;
    fakeAudio.onended?.();
    assert.equal(ctrl.getPlaybackSnapshot().status, "ended");

    // Repeated animation-frame calls with the same turnKey must NOT replay the finished audio
    ctrl.speakLine({
      actorId: "a1",
      characterId: "apsara",
      text: "សួស្ដីមិត្ត! ថ្ងៃនេះអាកាសធាតុល្អណាស់មែនទេ?",
      neuralGenderMode: "mixed",
      preserveCurrentSpeaker: true,
      turnKey: "1|greeting",
    });
    assert.equal(playCount, 1);

    // Even without explicit turnKey, same actor+text with preserveCurrentSpeaker must NOT replay after ended
    ctrl.speakLine({
      actorId: "a1",
      characterId: "apsara",
      text: "សួស្ដីមិត្ត! ថ្ងៃនេះអាកាសធាតុល្អណាស់មែនទេ?",
      neuralGenderMode: "mixed",
      preserveCurrentSpeaker: true,
    });
    assert.equal(playCount, 1);

    // A brand-new speaking turn (new turnKey) plays immediately from cache
    ctrl.speakLine({
      actorId: "a1",
      characterId: "apsara",
      text: "សួស្ដីមិត្ត! ថ្ងៃនេះអាកាសធាតុល្អណាស់មែនទេ?",
      neuralGenderMode: "mixed",
      preserveCurrentSpeaker: true,
      turnKey: "2|greeting",
    });
    assert.equal(playCount, 2);
    ctrl.dispose();
  });

  it("enables gentle age-calibrated humorous laughter and unique cache keys for family-dinner speech", async () => {
    const { buildSocialNeuralCacheKey } = await import("./story3dSocialNeuralSpeech.ts");

    const babyPayload = buildSocialNeuralTtsPayload({
      actorId: "baby",
      characterId: "mn_male_baby_8m",
      text: "ម៉ាក់ៗ បាយល្ងាចឆ្ងាញ់ ហិហិ!",
      emotion: "happy",
      neuralGenderMode: "mixed",
      neuralSteadyStyle: true,
      dialogueVolume: 1,
    });
    const childPayload = buildSocialNeuralTtsPayload({
      actorId: "child",
      characterId: "mn_male_boy_5y",
      text: "ម៉ាក់ៗ បាយល្ងាចឆ្ងាញ់ ហិហិ!",
      emotion: "happy",
      neuralGenderMode: "mixed",
      neuralSteadyStyle: true,
      dialogueVolume: 1,
    });
    const elderPayload = buildSocialNeuralTtsPayload({
      actorId: "elder",
      characterId: "mn_female_elder_83y",
      text: "តុបាយល្ងាចជុំកូនចៅ ហាហា កំប្លែងណាស់!",
      emotion: "happy",
      neuralGenderMode: "mixed",
      neuralSteadyStyle: true,
      isFamilyDinner: true,
      dialogueVolume: 1,
    });

    assert.ok(babyPayload && childPayload && elderPayload);
    assert.equal(babyPayload.isFamilyDinnerLaugh, true);
    assert.equal(babyPayload.neuralSteadyStyle, false);
    assert.equal(babyPayload.emotion, "happy_laugh");
    assert.equal(babyPayload.breathLevel, "natural");
    assert.equal(childPayload.emotion, "comedic_funny");
    assert.ok((babyPayload.playbackVolume ?? 1) < (childPayload.playbackVolume ?? 0));
    assert.ok((elderPayload.playbackVolume ?? 1) < (babyPayload.playbackVolume ?? 0));
    assert.ok((elderPayload.volAdjust ?? 1) < (childPayload.volAdjust ?? 0));
    assert.notEqual(
      buildSocialNeuralCacheKey(babyPayload),
      buildSocialNeuralCacheKey(childPayload),
      "baby_8m and child_5y must not share the same neural cache key"
    );

    // Non-dinner steady line stays steady
    const regular = buildSocialNeuralTtsPayload({
      actorId: "a1",
      characterId: "apsara",
      text: "សួស្តីមិត្តភក្តិ!",
      emotion: "happy",
      neuralGenderMode: "mixed",
      neuralSteadyStyle: true,
    });
    assert.equal(regular?.isFamilyDinnerLaugh, undefined);
    assert.equal(regular?.emotion, "natural");
    assert.equal(regular?.neuralSteadyStyle, true);
    assert.equal(regular?.playbackVolume, 0.94);

    // Non-dinner family comedy scene triggers gentle laughter with age-calibrated volume
    const nonDinnerComedy = buildSocialNeuralTtsPayload({
      actorId: "grandpa",
      characterId: "mn_male_elder_83y",
      text: "ចៅៗកុំញ៉ោះតាទៀត ហាហា!",
      emotion: "playful_amused",
      neuralGenderMode: "mixed",
      neuralSteadyStyle: true,
      isFamilyComedy: true,
      dialogueVolume: 1,
    });
    assert.ok(nonDinnerComedy);
    assert.equal(nonDinnerComedy.isFamilyComedyLaugh, true);
    assert.equal(nonDinnerComedy.isFamilyDinnerLaugh, true);
    assert.equal(nonDinnerComedy.emotion, "happy_laugh");
    assert.equal(nonDinnerComedy.playbackVolume, 0.68);
    assert.equal(nonDinnerComedy.volAdjust, 0.84);
  });

  it("supports Gemini Live (gemini-tts / gemini_4_live) with distinct cache keys and surfaces server errors", async () => {
    const {
      buildSocialNeuralCacheKey,
      parseSocialLiveVoiceEngine,
    } = await import("./story3dSocialNeuralSpeech.ts");

    assert.equal(parseSocialLiveVoiceEngine("gemini-tts"), "gemini-tts");
    assert.equal(parseSocialLiveVoiceEngine("edge"), "edge");
    assert.equal(parseSocialLiveVoiceEngine(null), "edge");
    assert.equal(parseSocialLiveVoiceEngine("unknown"), "edge");

    const edgeRegular = buildSocialNeuralTtsPayload({
      actorId: "a1",
      characterId: "apsara",
      text: "ជម្រាបសួរ! ថ្ងៃនេះសុខសប្បាយទេ?",
      emotion: "joy_happy",
      voiceEngine: "edge",
      neuralGenderMode: "mixed",
      neuralSteadyStyle: true,
    });
    const geminiRegular = buildSocialNeuralTtsPayload({
      actorId: "a1",
      characterId: "apsara",
      text: "ជម្រាបសួរ! ថ្ងៃនេះសុខសប្បាយទេ?",
      emotion: "joy_happy",
      voiceEngine: "gemini-tts",
      neuralGenderMode: "mixed",
      neuralSteadyStyle: true,
    });
    assert.ok(edgeRegular && geminiRegular);
    assert.equal(edgeRegular.engine, "edge");
    assert.equal(edgeRegular.listenModelProfile, undefined);
    assert.equal(geminiRegular.engine, "gemini-tts");
    assert.equal(geminiRegular.listenModelProfile, "gemini_4_live");
    assert.equal(geminiRegular.geminiTtsModel, "auto");
    assert.equal(geminiRegular.neuralSteadyStyle, false);
    assert.notEqual(
      buildSocialNeuralCacheKey(edgeRegular),
      buildSocialNeuralCacheKey(geminiRegular),
      "Neural ខ្មែរ and Gemini Live must not collide in cache"
    );

    // Family-comedy gentle laughter stays intact with Gemini Live
    const geminiComedy = buildSocialNeuralTtsPayload({
      actorId: "child",
      characterId: "mn_male_boy_5y",
      text: "ប៉ាៗ កំប្លែងណាស់ ហិហិ!",
      emotion: "playful_amused",
      voiceEngine: "gemini-tts",
      isFamilyComedy: true,
      dialogueVolume: 1,
    });
    assert.ok(geminiComedy);
    assert.equal(geminiComedy.engine, "gemini-tts");
    assert.equal(geminiComedy.listenModelProfile, "gemini_4_live");
    assert.equal(geminiComedy.isFamilyComedyLaugh, true);
    assert.equal(geminiComedy.emotion, "comedic_funny");

    // Non-OK server response reports clear error message via onError without crashing
    const reportedErrors: string[] = [];
    const receivedBodies: Array<Record<string, unknown>> = [];
    const fakeAudio: AudioLike = {
      src: "",
      volume: 1,
      paused: true,
      onended: null,
      onerror: null,
      play() {
        this.paused = false;
      },
      pause() {
        this.paused = true;
      },
    };
    const ctrl = createSocialNeuralSpeechController({
      minRequestGapMs: 0,
      createAudio: () => fakeAudio,
      createObjectUrl: () => "blob:err-test",
      revokeObjectUrl: () => {},
      onError: (msg) => reportedErrors.push(msg),
      fetchImpl: (async (_url, init) => {
        receivedBodies.push(JSON.parse(String(init?.body || "{}")));
        return new Response(
          JSON.stringify({ error: "Missing GEMINI_API_KEY" }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          }
        );
      }) as typeof fetch,
    });

    ctrl.speakLine({
      actorId: "a1",
      characterId: "apsara",
      text: "សួស្តី Gemini Live!",
      voiceEngine: "gemini-tts",
      preserveCurrentSpeaker: true,
      turnKey: "g1|hello",
    });
    await new Promise((r) => setTimeout(r, 25));
    assert.equal(receivedBodies[0]?.engine, "gemini-tts");
    assert.equal(receivedBodies[0]?.listenModelProfile, "gemini_4_live");
    assert.equal(ctrl.getPlaybackSnapshot().status, "error");
    assert.deepEqual(reportedErrors, ["Missing GEMINI_API_KEY"]);
    ctrl.dispose();
  });

  it("sends fastLive: true, defers prefetch while loading, and cools down failed prefetches to stop retry storms", async () => {
    let now = 5000;
    const bodies: Array<Record<string, unknown>> = [];
    let shouldFailPrefetch = true;
    const deferred: { resolve: ((res: Response) => void) | null } = { resolve: null };
    const fakeAudio: AudioLike = {
      src: "",
      volume: 1,
      paused: true,
      onended: null,
      onerror: null,
      play() {
        this.paused = false;
      },
      pause() {
        this.paused = true;
      },
    };
    const ctrl = createSocialNeuralSpeechController({
      minRequestGapMs: 0,
      nowMs: () => now,
      createAudio: () => fakeAudio,
      createObjectUrl: () => `blob:smooth-${now}`,
      revokeObjectUrl: () => {},
      fetchImpl: (async (_url, init) => {
        const body = JSON.parse(String(init?.body || "{}"));
        bodies.push(body);
        if (String(body.text).includes("អ្នកទី១")) {
          return await new Promise<Response>((resolve) => {
            deferred.resolve = resolve;
          });
        }
        if (shouldFailPrefetch) {
          return new Response(JSON.stringify({ error: "Transient 503" }), {
            status: 503,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(new Blob(["wav-ok"], { type: "audio/wav" }), {
          status: 200,
          headers: { "Content-Type": "audio/wav" },
        });
      }) as typeof fetch,
    });

    // Active speaker starts loading
    ctrl.speakLine({
      actorId: "a1",
      characterId: "apsara",
      text: "សួស្តីអ្នកទី១!",
      neuralGenderMode: "mixed",
    });
    assert.equal(ctrl.getPlaybackSnapshot().status, "loading");

    // Prefetch during active loading must be deferred (1 total fetch so far)
    ctrl.prefetchLine({
      actorId: "a2",
      characterId: "khmer_man",
      text: "សួស្តីអ្នកទី២!",
      neuralGenderMode: "mixed",
    });
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(bodies.length, 1);
    assert.equal(bodies[0]?.fastLive, true);

    // Finish active load -> now playing, prefetch allowed and fails once
    deferred.resolve?.(
      new Response(new Blob(["wav-a1"], { type: "audio/wav" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    await new Promise((r) => setTimeout(r, 15));
    assert.equal(ctrl.getPlaybackSnapshot().status, "playing");

    ctrl.prefetchLine({
      actorId: "a2",
      characterId: "khmer_man",
      text: "សួស្តីអ្នកទី២!",
      neuralGenderMode: "mixed",
    });
    await new Promise((r) => setTimeout(r, 15));
    assert.equal(bodies.length, 2);
    assert.equal(bodies[1]?.fastLive, true);

    // Repeated animation-frame prefetch calls inside cooldown window must NOT hammer server
    now += 2000;
    ctrl.prefetchLine({
      actorId: "a2",
      characterId: "khmer_man",
      text: "សួស្តីអ្នកទី២!",
      neuralGenderMode: "mixed",
    });
    ctrl.prefetchLine({
      actorId: "a2",
      characterId: "khmer_man",
      text: "សួស្តីអ្នកទី២!",
      neuralGenderMode: "mixed",
    });
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(bodies.length, 2);

    // After cooldown expires, prefetch retries cleanly and succeeds
    shouldFailPrefetch = false;
    now += 15000;
    ctrl.prefetchLine({
      actorId: "a2",
      characterId: "khmer_man",
      text: "សួស្តីអ្នកទី២!",
      neuralGenderMode: "mixed",
    });
    await new Promise((r) => setTimeout(r, 15));
    assert.equal(bodies.length, 3);
    ctrl.dispose();
  });
});
