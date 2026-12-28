import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  KHMER_COENG_TOANDAKHEAT_RULES,
  KHMER_COENG_VOWEL_EXAMPLES,
  KHMER_CONSONANTS_33,
  KHMER_CONSONANTS_SERIES_O,
  KHMER_CONSONANTS_SERIES_OO,
  KHMER_DEPENDENT_VOWELS_24,
  KHMER_DIACRITICS_9,
  KHMER_DIGITS_0_TO_9,
  KHMER_INDEPENDENT_VOWELS_15,
  KHMER_LITERACY_DECK,
  KHMER_TOANDAKHEAT_EXAMPLES,
  KHMER_VOWEL_COMPARISON_TABLE,
  combineKhmerSyllable,
  formatLiteracySubtitleKm,
} from "./khmerLiteracyFoundation.ts";

describe("khmerLiteracyFoundation", () => {
  it("contains exact canonical counts for all 33 consonants split into 15 O-series and 18 OO-series", () => {
    assert.equal(KHMER_CONSONANTS_33.length, 33);
    assert.equal(KHMER_CONSONANTS_SERIES_O.length, 15);
    assert.equal(KHMER_CONSONANTS_SERIES_OO.length, 18);
    assert.equal(KHMER_CONSONANTS_33[0].char, "ក");
    assert.equal(KHMER_CONSONANTS_33[0].series, "o");
    assert.equal(KHMER_CONSONANTS_33[2].char, "គ");
    assert.equal(KHMER_CONSONANTS_33[2].series, "oo");
    assert.equal(KHMER_CONSONANTS_33[32].char, "អ");
  });

  it("contains all 24 dependent vowels, 15 independent vowels, 9 diacritics, and 10 Khmer digits", () => {
    assert.equal(KHMER_DEPENDENT_VOWELS_24.length, 24);
    assert.ok(KHMER_DEPENDENT_VOWELS_24.some((v) => v.vowel === "ិះ" && v.syllableO === "កិះ"));
    assert.ok(KHMER_DEPENDENT_VOWELS_24.some((v) => v.vowel === "ោះ" && v.syllableOo === "គោះ"));

    assert.equal(KHMER_INDEPENDENT_VOWELS_15.length, 15);
    assert.ok(KHMER_INDEPENDENT_VOWELS_15.some((iv) => iv.char === "ឥ" && iv.exampleKm === "ឥណ្ឌា"));
    assert.ok(KHMER_INDEPENDENT_VOWELS_15.some((iv) => iv.char === "ឱ" && iv.exampleKm === "ឱកាស"));
    assert.ok(KHMER_INDEPENDENT_VOWELS_15.some((iv) => iv.char === "ឲ" && iv.exampleKm === "ឲ្យ"));

    assert.equal(KHMER_DIACRITICS_9.length, 9);
    assert.equal(KHMER_DIGITS_0_TO_9.length, 10);
    assert.equal(KHMER_VOWEL_COMPARISON_TABLE.length, 2);
  });

  it("includes coeng+vowel and toandakheat/stacked-coda rules & examples", () => {
    assert.equal(KHMER_COENG_TOANDAKHEAT_RULES.length, 2);
    assert.equal(KHMER_COENG_VOWEL_EXAMPLES.length, 9);
    assert.ok(KHMER_COENG_VOWEL_EXAMPLES.some((x) => x.wordKm === "ក្រា" && x.series === "o"));
    assert.ok(KHMER_COENG_VOWEL_EXAMPLES.some((x) => x.wordKm === "គ្រូ" && x.series === "oo"));
    assert.ok(KHMER_COENG_VOWEL_EXAMPLES.some((x) => x.wordKm === "ស្ពាន"));

    assert.equal(KHMER_TOANDAKHEAT_EXAMPLES.length, 6);
    assert.ok(KHMER_TOANDAKHEAT_EXAMPLES.some((x) => x.wordKm === "កិត្តិ៍"));
    assert.ok(KHMER_TOANDAKHEAT_EXAMPLES.some((x) => x.wordKm === "អភិវឌ្ឍន៍"));
    assert.ok(KHMER_TOANDAKHEAT_EXAMPLES.some((x) => x.wordKm === "ប្រវត្តិសាស្ត្រ"));
    assert.ok(KHMER_TOANDAKHEAT_EXAMPLES.some((x) => x.wordKm === "ស្ថាបត្យកម្ម"));
  });

  it("builds a complete 106-card flashcard deck and combines syllables cleanly", () => {
    assert.equal(KHMER_LITERACY_DECK.length, 33 + 24 + 15 + 9 + 10 + 9 + 6);
    const syl = combineKhmerSyllable(KHMER_CONSONANTS_33[0], KHMER_DEPENDENT_VOWELS_24[0]);
    assert.equal(syl, "កា");
    const sub = formatLiteracySubtitleKm(KHMER_LITERACY_DECK[0]);
    assert.ok(sub.includes("«ក»"));
  });
});
