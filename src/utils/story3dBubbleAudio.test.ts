import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeCloudBubbleAnchorLayout,
  pickShortSubtitlePhrase,
  pickSingleSubtitleWord,
  resolveActorBubbleAnchorY,
  resolveStory3DSubtitleTiming,
  splitSubtitleIntoShortPhrases,
  splitSubtitleIntoWords,
} from "./story3dBubbleAudio.ts";

describe("story3dBubbleAudio", () => {
  it("resolves appropriate bubble anchor heights by actor kind", () => {
    assert.ok(resolveActorBubbleAnchorY("doll", 1, "apsara") > resolveActorBubbleAnchorY("doll", 1, "khmer_man"));
    assert.ok(resolveActorBubbleAnchorY("vehicle", 1) > resolveActorBubbleAnchorY("wildlife", 1));
  });

  it("clamps cloud bubble anchor layout within viewport bounds", () => {
    const layout = computeCloudBubbleAnchorLayout({
      screenX: 12,
      screenY: 160,
      bubbleWidth: 160,
      bubbleHeight: 40,
      stageWidth: 640,
      stageHeight: 360,
    });
    assert.ok(layout.left >= 94);
    assert.ok(layout.tailOffsetX < 0);
  });

  it("splits Khmer and English dialogue lines into short spoken phrases", () => {
    const khmer = "សួស្តីអ្នកទាំងអស់គ្នា! ថ្ងៃនេះពួកយើងនាំគ្នាមកទស្សនាទីលានអង្គរដ៏ស្រស់ស្អាត។";
    const phrases = splitSubtitleIntoShortPhrases(khmer, 44);
    assert.ok(phrases.length >= 2);
    assert.equal(phrases[0], "សួស្តីអ្នកទាំងអស់គ្នា!");
    assert.ok(phrases.every((p) => p.length > 0 && p.length <= 48));

    assert.deepEqual(splitSubtitleIntoShortPhrases("   "), []);
  });

  it("cycles through short spoken phrases over time cleanly", () => {
    const line = "សួស្ដីមិត្ត! ថ្ងៃនេះអាកាសធាតុល្អណាស់។ តោះទៅដើរលេង!";
    const first = pickShortSubtitlePhrase({ text: line, timeSec: 0.2, phraseDurationSec: 2.0 });
    const second = pickShortSubtitlePhrase({ text: line, timeSec: 2.4, phraseDurationSec: 2.0 });
    const third = pickShortSubtitlePhrase({ text: line, timeSec: 4.6, phraseDurationSec: 2.0 });

    assert.equal(first.index, 0);
    assert.equal(second.index, 1);
    assert.equal(third.index, 2);
    assert.equal(first.total, 3);
    assert.notEqual(first.phrase, second.phrase);
    assert.equal(second.phrase, "ថ្ងៃនេះអាកាសធាតុល្អណាស់។");
  });

  it("splits Khmer and Latin dialogue into individual words with punctuation attached", () => {
    assert.deepEqual(splitSubtitleIntoWords("   "), []);
    const greeting = splitSubtitleIntoWords("សួស្ដីមិត្ត!");
    assert.deepEqual(greeting, ["សួស្ដី", "មិត្ត!"]);

    const hooked = splitSubtitleIntoWords("បាទ ពិតជាអស្ចារ្យមែន... ហើយបងឯងធ្លាប់ជួបអ៊ីចឹងដែរទេ?");
    assert.equal(hooked[0], "បាទ");
    assert.equal(hooked[3], "មែន...");
    assert.equal(hooked[hooked.length - 1], "ទេ?");
    assert.ok(hooked.every((w) => w.trim().length > 0 && !/^\s+$/.test(w)));

    assert.deepEqual(splitSubtitleIntoWords("Hello world!"), ["Hello", "world!"]);
  });

  it("picks one word at a time both paced to a turn duration and looping", () => {
    const line = "សួស្ដី ថ្ងៃនេះ សប្បាយ ណាស់!";
    const w0 = pickSingleSubtitleWord({ text: line, timeSec: 0.1, totalDurationSec: 2.0, loop: false });
    const w1 = pickSingleSubtitleWord({ text: line, timeSec: 0.6, totalDurationSec: 2.0, loop: false });
    const w3 = pickSingleSubtitleWord({ text: line, timeSec: 1.8, totalDurationSec: 2.0, loop: false });
    const wEnd = pickSingleSubtitleWord({ text: line, timeSec: 5.0, totalDurationSec: 2.0, loop: false });

    assert.equal(w0.index, 0);
    assert.equal(w1.index, 1);
    assert.equal(w3.index, w3.total - 1);
    assert.equal(wEnd.index, wEnd.total - 1);
    assert.notEqual(w0.word, w1.word);

    const loop0 = pickSingleSubtitleWord({ text: "មួយ ពីរ បី", timeSec: 0.0, wordDurationSec: 0.5, loop: true });
    const loop1 = pickSingleSubtitleWord({ text: "មួយ ពីរ បី", timeSec: 0.6, wordDurationSec: 0.5, loop: true });
    const loopWrap = pickSingleSubtitleWord({ text: "មួយ ពីរ បី", timeSec: 1.6, wordDurationSec: 0.5, loop: true });
    assert.equal(loop0.word, "មួយ");
    assert.equal(loop1.word, "ពីរ");
    assert.equal(loopWrap.word, "មួយ");

    assert.deepEqual(pickSingleSubtitleWord({ text: "", timeSec: 0 }), {
      word: "",
      index: -1,
      total: 0,
    });
  });

  it("locks 3D Story popping subtitle duration and clock strictly to character voice duration", () => {
    // Playing with a 3.6s voice inside a 6s scene
    const mid = resolveStory3DSubtitleTiming({
      isPlaying: true,
      localTimeSec: 1.8,
      sceneDurationSec: 6.0,
      voiceDurationSec: 3.6,
      voiceCurrentTimeSec: 1.75,
      wallTimeSec: 20,
    });
    assert.equal(mid.shouldShow, true);
    assert.equal(mid.isVoiceLocked, true);
    assert.equal(mid.loop, false);
    assert.equal(mid.totalDurationSec, 3.6);
    assert.equal(mid.effectiveDurationSec, 3.6);
    assert.equal(mid.timeSec, 1.75);

    // Voice ends at 3.6s while scene continues until 6.0s -> text hides cleanly
    const done = resolveStory3DSubtitleTiming({
      isPlaying: true,
      localTimeSec: 4.1,
      sceneDurationSec: 6.0,
      voiceDurationSec: 3.6,
      voiceCurrentTimeSec: 3.6,
      wallTimeSec: 25,
    });
    assert.equal(done.shouldShow, false);
    assert.equal(done.progress, 1);
    assert.equal(done.isVoiceLocked, true);

    // Voice preview mode when timeline is paused uses audio clock
    const preview = resolveStory3DSubtitleTiming({
      isPlaying: false,
      isVoicePreviewing: true,
      localTimeSec: 0,
      sceneDurationSec: 5.0,
      voiceDurationSec: 2.8,
      voiceCurrentTimeSec: 0.7,
      wallTimeSec: 99,
    });
    assert.equal(preview.shouldShow, true);
    assert.equal(preview.isVoiceLocked, true);
    assert.equal(preview.timeSec, 0.7);
    assert.equal(preview.totalDurationSec, 2.8);

    // Playing with no generated voice paces cleanly over scene duration without looping
    const noVoice = resolveStory3DSubtitleTiming({
      isPlaying: true,
      localTimeSec: 2.5,
      sceneDurationSec: 5.0,
      voiceDurationSec: null,
      wallTimeSec: 10,
    });
    assert.equal(noVoice.shouldShow, true);
    assert.equal(noVoice.isVoiceLocked, false);
    assert.equal(noVoice.loop, false);
    assert.equal(noVoice.totalDurationSec, 5.0);

    // Idle paused state loops word preview gently
    const idle = resolveStory3DSubtitleTiming({
      isPlaying: false,
      isVoicePreviewing: false,
      localTimeSec: 0,
      sceneDurationSec: 5.0,
      voiceDurationSec: 3.6,
      wallTimeSec: 1.2,
    });
    assert.equal(idle.shouldShow, true);
    assert.equal(idle.loop, true);
    assert.equal(idle.effectiveDurationSec, 3.6);
  });
});
