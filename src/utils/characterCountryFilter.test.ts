import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DOLL_CHARACTER_IDS } from "./roamingDollState.ts";
import {
  DOLL_COUNTRY_IDS,
  detectDollCountry,
  filterDollCharacterIds,
  getDollsForCountry,
  getStory3DCharacterCategoryCounts,
  groupDollsByCountry,
} from "./characterCountryFilter.ts";

describe("characterCountryFilter", () => {
  it("automatically classifies every doll into one of the 14 countries with zero omissions", () => {
    const grouped = groupDollsByCountry(DOLL_CHARACTER_IDS);
    let total = 0;
    for (const country of DOLL_COUNTRY_IDS) {
      assert.ok(grouped[country].length > 0, `${country} should have characters`);
      total += grouped[country].length;
    }
    assert.equal(total, DOLL_CHARACTER_IDS.length);
  });

  it("includes mythic, krama, life-stage, and ghost characters under their matching country", () => {
    assert.equal(detectDollCountry("apsara"), "khmer");
    assert.equal(detectDollCountry("khmer_ghost_woman"), "khmer");
    assert.equal(detectDollCountry("kh_female_baby_8m"), "khmer");
    assert.equal(detectDollCountry("chinese_man"), "chinese");
    assert.equal(detectDollCountry("cn_male_elder_83y"), "chinese");
    assert.equal(detectDollCountry("japanese_yurei"), "japanese");
    assert.equal(detectDollCountry("jp_female_elder_83y"), "japanese");
    assert.equal(detectDollCountry("kr_male_elder_83y"), "korean");
    assert.equal(detectDollCountry("kr_female_baby_8m"), "korean");
    assert.equal(detectDollCountry("indian_woman"), "indian");
    assert.equal(detectDollCountry("in_male_elder_83y"), "indian");
    assert.equal(detectDollCountry("in_female_baby_8m"), "indian");
    assert.equal(detectDollCountry("th_male_elder_83y"), "thai");
    assert.equal(detectDollCountry("th_female_baby_8m"), "thai");
    assert.equal(detectDollCountry("vn_male_elder_83y"), "vietnamese");
    assert.equal(detectDollCountry("vn_female_baby_8m"), "vietnamese");
    assert.equal(detectDollCountry("ph_male_elder_83y"), "filipino");
    assert.equal(detectDollCountry("ph_female_baby_8m"), "filipino");
    assert.equal(detectDollCountry("my_male_elder_83y"), "malaysian");
    assert.equal(detectDollCountry("my_female_baby_8m"), "malaysian");
    assert.equal(detectDollCountry("en_male_elder_83y"), "english");
    assert.equal(detectDollCountry("en_female_baby_8m"), "english");
    assert.equal(detectDollCountry("fr_male_elder_83y"), "french");
    assert.equal(detectDollCountry("fr_female_baby_8m"), "french");
    assert.equal(detectDollCountry("ru_male_elder_83y"), "russian");
    assert.equal(detectDollCountry("ru_female_baby_8m"), "russian");
    assert.equal(detectDollCountry("us_male_elder_83y"), "american");
    assert.equal(detectDollCountry("us_female_baby_8m"), "american");
    assert.equal(detectDollCountry("mn_male_elder_83y"), "mongolian");
    assert.equal(detectDollCountry("mn_female_baby_8m"), "mongolian");
  });

  it("filters accurately by country and Khmer/English search keywords", () => {
    const jpAll = getDollsForCountry("japanese");
    assert.equal(jpAll.length, 21);

    const krAll = getDollsForCountry("korean");
    assert.equal(krAll.length, 16);

    const inAll = getDollsForCountry("indian");
    assert.equal(inAll.length, 20);

    const thAll = getDollsForCountry("thai");
    assert.equal(thAll.length, 16);

    const vnAll = getDollsForCountry("vietnamese");
    assert.equal(vnAll.length, 16);

    const phAll = getDollsForCountry("filipino");
    assert.equal(phAll.length, 16);

    const myAll = getDollsForCountry("malaysian");
    assert.equal(myAll.length, 16);

    const enAll = getDollsForCountry("english");
    assert.equal(enAll.length, 16);

    const frAll = getDollsForCountry("french");
    assert.equal(frAll.length, 16);

    const ruAll = getDollsForCountry("russian");
    assert.equal(ruAll.length, 16);

    const usAll = getDollsForCountry("american");
    assert.equal(usAll.length, 16);

    const mnAll = getDollsForCountry("mongolian");
    assert.equal(mnAll.length, 16);

    const ghostKh = filterDollCharacterIds("all", "ខ្មោច");
    assert.ok(ghostKh.includes("khmer_ghost_woman"));
    assert.ok(ghostKh.includes("japanese_yurei"));

    const jpOnlyGhost = filterDollCharacterIds("japanese", "ខ្មោច");
    assert.deepEqual(jpOnlyGhost, ["japanese_yurei"]);

    const enSearch = filterDollCharacterIds("all", "japan");
    assert.equal(enSearch.length, 21);

    const krSearch = filterDollCharacterIds("all", "korea");
    assert.equal(krSearch.length, 16);

    const inSearch = filterDollCharacterIds("all", "ឥណ្ណា");
    assert.equal(inSearch.length, 20);

    const thSearch = filterDollCharacterIds("all", "thai");
    assert.equal(thSearch.length, 16);

    const vnSearch = filterDollCharacterIds("all", "vietnam");
    assert.equal(vnSearch.length, 16);

    const phSearch = filterDollCharacterIds("all", "filipino");
    assert.equal(phSearch.length, 16);

    const mySearch = filterDollCharacterIds("all", "malaysia");
    assert.equal(mySearch.length, 16);

    const britSearch = filterDollCharacterIds("all", "england");
    assert.equal(britSearch.length, 16);

    const frSearch = filterDollCharacterIds("all", "paris");
    assert.equal(frSearch.length, 16);

    const ruSearch = filterDollCharacterIds("all", "moscow");
    assert.equal(ruSearch.length, 16);

    const usSearch = filterDollCharacterIds("all", "new york");
    assert.equal(usSearch.length, 16);

    const mnSearch = filterDollCharacterIds("all", "ulaanbaatar");
    assert.equal(mnSearch.length, 16);
  });

  it("computes total Story3D category counts matching the full 285-character roster", () => {
    const counts = getStory3DCharacterCategoryCounts();
    assert.equal(
      counts.khmer +
        counts.chinese +
        counts.japanese +
        counts.korean +
        counts.indian +
        counts.thai +
        counts.vietnamese +
        counts.filipino +
        counts.malaysian +
        counts.english +
        counts.french +
        counts.russian +
        counts.american +
        counts.mongolian,
      DOLL_CHARACTER_IDS.length
    );
    assert.equal(
      counts.khmer +
        counts.chinese +
        counts.japanese +
        counts.korean +
        counts.indian +
        counts.thai +
        counts.vietnamese +
        counts.filipino +
        counts.malaysian +
        counts.english +
        counts.french +
        counts.russian +
        counts.american +
        counts.mongolian +
        counts.wildlife +
        counts.vehicles,
      counts.all
    );
  });
});
