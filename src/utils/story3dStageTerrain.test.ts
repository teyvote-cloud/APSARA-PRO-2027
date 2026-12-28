import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  clampOutOfStageObstacles,
  computeWadingPoseAdjustments,
  getStageObstacles,
  getStagePerceptionExtras,
  pushOutOfObstacleList,
  resolveStageTerrain,
} from "./story3dStageTerrain.ts";

describe("story3dStageTerrain", () => {
  it("recognizes dry ground, water submersion, and elevated pier/boat platforms in khmer_lakeside_village", () => {
    const dry = resolveStageTerrain("khmer_lakeside_village", 0, 0.35, 1.0, false);
    assert.equal(dry.kind, "ground");
    assert.equal(dry.groundY, 0);
    assert.equal(dry.wading, false);

    const lake = resolveStageTerrain("khmer_lakeside_village", 0.1, -3.2, 1.0, false);
    assert.equal(lake.kind, "water");
    assert.equal(lake.wading, true);
    assert.ok(lake.sinkDepth > 0.3 && lake.sinkDepth <= 0.62);
    assert.ok(lake.groundY < -0.3);
    assert.ok(lake.rippleStrength > 0.7);

    // Far bank behind lake is dry land again
    const farBank = resolveStageTerrain("khmer_lakeside_village", 0, -10.5, 1.0, false);
    assert.equal(farBank.kind, "ground");

    // Wooden pier over the lake (elevated walkable surface -> stand on top!)
    const pier = resolveStageTerrain("khmer_lakeside_village", 0.95, -7.2, 1.0, false);
    assert.equal(pier.kind, "platform");
    assert.equal(pier.wading, false);
    assert.ok(pier.groundY > 0.15);

    // Wooden fishing boat over the lake (stand on top!)
    const boat = resolveStageTerrain("khmer_lakeside_village", -0.85, -4.95, 1.0, false);
    assert.equal(boat.kind, "platform");
    assert.equal(boat.wading, false);
    assert.ok(boat.groundY > 0.1);
  });

  it("ramps water depth smoothly from shallow shoreline into deeper water and caps vehicles shallower", () => {
    const shallow = resolveStageTerrain("khmer_lakeside_village", 0, -1.25, 1.0, false);
    const deep = resolveStageTerrain("khmer_lakeside_village", 0, -4.0, 1.0, false);
    assert.equal(shallow.kind, "water");
    assert.equal(deep.kind, "water");
    assert.ok(deep.sinkDepth > shallow.sinkDepth);

    const carInWater = resolveStageTerrain("khmer_lakeside_village", 0, -4.0, 1.0, true);
    assert.ok(carInWater.sinkDepth < deep.sinkDepth);
    assert.ok(carInWater.sinkDepth <= 0.24);
  });

  it("matches exact Three.js mesh radii and positions for lotus_pond, misty_dawn_lake, asian_market_street, and european_market_street", () => {
    // lotus_pond wooden deck radius is 3.45 (not 2.35!)
    const lpDeckEdge = resolveStageTerrain("lotus_pond", 3.1, 0, 1.0, false);
    assert.equal(lpDeckEdge.kind, "platform");
    assert.equal(lpDeckEdge.wading, false);
    assert.equal(lpDeckEdge.groundY, 0.05);

    const lpWater = resolveStageTerrain("lotus_pond", 3.8, 0, 1.0, false);
    assert.equal(lpWater.kind, "water");
    assert.equal(lpWater.wading, true);

    const lpBridge = resolveStageTerrain("lotus_pond", 0, -4.5, 1.0, false);
    assert.equal(lpBridge.kind, "platform");
    assert.ok(lpBridge.groundY > 0.25);

    // misty_dawn_lake peninsula: center dry, front & rear & far sides are lake water
    assert.equal(resolveStageTerrain("misty_dawn_lake", 0, -2.0, 1.0, false).kind, "ground");
    assert.equal(resolveStageTerrain("misty_dawn_lake", 0, 1.4, 1.0, false).kind, "water");
    assert.equal(resolveStageTerrain("misty_dawn_lake", 0, -6.0, 1.0, false).kind, "water");
    assert.equal(resolveStageTerrain("misty_dawn_lake", 8.0, -2.0, 1.0, false).kind, "water");

    // asian_market_street canal sits at z = -6.55 (size 16 x 1.15) with no phantom bridge
    assert.equal(resolveStageTerrain("asian_market_street", 0, -5.0, 1.0, false).kind, "ground");
    const amCanal = resolveStageTerrain("asian_market_street", 0, -6.55, 1.0, false);
    assert.equal(amCanal.kind, "water");
    assert.equal(amCanal.labelKm, "ព្រែកផ្កាឈូក");

    // european_market_street fountain sits at (0, -6.1) radius 1.55
    const emOpen = clampOutOfStageObstacles("european_market_street", 0, -4.0, 0.35);
    assert.equal(emOpen.collided, false);
    const emFountain = clampOutOfStageObstacles("european_market_street", 0, -6.1, 0.35);
    assert.equal(emFountain.collided, true);
    assert.ok(emFountain.obstacleLabelKm?.includes("ប្រភពទឹក"));
  });

  it("recognizes wooden bridges over water across rice_field and mountain_waterfall, plus puddles in rainy_ancient_village", () => {
    const rfStream = resolveStageTerrain("rice_field", -1.5, -3.1, 1.0, false);
    assert.equal(rfStream.kind, "water");
    const rfBridge = resolveStageTerrain("rice_field", 1.55, -3.1, 1.0, false);
    assert.equal(rfBridge.kind, "platform");
    assert.ok(rfBridge.groundY > 0.1);

    const mwDeck = resolveStageTerrain("mountain_waterfall", 0, 0.2, 1.0, false);
    assert.equal(mwDeck.kind, "platform");
    const mwRiver = resolveStageTerrain("mountain_waterfall", -2.5, -4.2, 1.0, false);
    assert.equal(mwRiver.kind, "water");

    const puddle = resolveStageTerrain("rainy_ancient_village", -0.35, 0.95, 1.0, false);
    assert.equal(puddle.kind, "water");
    assert.equal(puddle.labelKm, "ថ្លុកទឹកភ្លៀង");
    assert.ok(puddle.sinkDepth < 0.08);
  });

  it("pushes dragged/spawned characters cleanly outside solid houses, walls, pillars, and stalls", () => {
    const obstacles = getStageObstacles("khmer_lakeside_village");
    assert.ok(obstacles.length >= 15);

    const pushed = clampOutOfStageObstacles("khmer_lakeside_village", -5.4, -4.5, 0.38);
    assert.equal(pushed.collided, true);
    assert.ok(pushed.obstacleLabelKm?.includes("ផ្ទះ"));
    const distAfter = Math.hypot(pushed.x - -5.45, pushed.z - -4.55);
    assert.ok(distAfter >= 1.48 + 0.38 - 0.001);

    // Angkor courtyard low stone wall at z = -3.2 blocks walking straight through
    const angkorWall = clampOutOfStageObstacles("angkor_courtyard", 0, -3.2, 0.35);
    assert.equal(angkorWall.collided, true);
    assert.ok(angkorWall.obstacleLabelKm?.includes("ជញ្ជាំង"));

    // Palace sunset pillars sit at z = -3.2 (not -2.4 / -5.2)
    const palacePillar = clampOutOfStageObstacles("palace_sunset", -1.8, -3.2, 0.35);
    assert.equal(palacePillar.collided, true);
    assert.ok(palacePillar.obstacleLabelKm?.includes("សសរ"));

    const open = clampOutOfStageObstacles("khmer_lakeside_village", 0, 0.2, 0.38);
    assert.equal(open.collided, false);
    assert.equal(open.x, 0);
    assert.equal(open.z, 0.2);

    // Generic list push helper
    const nudged = pushOutOfObstacleList(
      [{ id: "box", x: 1, z: 1, radius: 0.8 }],
      1.1,
      1.0,
      0.35
    );
    assert.equal(nudged.collided, true);
    assert.ok(Math.hypot(nudged.x - 1, nudged.z - 1) >= 1.14);
  });

  it("computes realistic wading bob, arm lift, and slower wading speed only inside water", () => {
    const dryAdj = computeWadingPoseAdjustments(
      resolveStageTerrain("khmer_lakeside_village", 0, 0.4, 1.0, false),
      2.0,
      0.5
    );
    assert.equal(dryAdj.bobY, 0);
    assert.equal(dryAdj.armLift, 0);
    assert.equal(dryAdj.speedMultiplier, 1);

    const waterAdj = computeWadingPoseAdjustments(
      resolveStageTerrain("khmer_lakeside_village", 0, -3.5, 1.0, false),
      2.0,
      0.5
    );
    assert.ok(waterAdj.armLift > 0.3);
    assert.ok(waterAdj.speedMultiplier < 0.9);
  });

  it("studio_night reports studio ground label cleanly", () => {
    const st = resolveStageTerrain("studio_night", 0, 0, 1.0, false);
    assert.equal(st.kind, "ground");
    assert.equal(st.labelKm, "ឆាកស្ទូឌីយោ");
  });

  it("wildlife_river_courtyard keeps central grid courtyard dry with flowing river, bridge/pier/boat platforms, and interactive wildlife/tree obstacles", () => {
    // Open central courtyard grid stays completely flat and unobstructed
    const center = resolveStageTerrain("wildlife_river_courtyard", 0, 0, 1.0, false);
    assert.equal(center.kind, "ground");
    assert.equal(center.groundY, 0);
    const open = clampOutOfStageObstacles("wildlife_river_courtyard", 0, 0, 0.38);
    assert.equal(open.collided, false);

    // Arched bridge, pier, and wooden boat are walkable platforms over water
    const bridge = resolveStageTerrain("wildlife_river_courtyard", 0, -6.7, 1.0, false);
    assert.equal(bridge.kind, "platform");
    assert.equal(bridge.labelKm, "ស្ពានឈើឆ្លងទឹកទន្លេ");
    const pier = resolveStageTerrain("wildlife_river_courtyard", 2.9, -5.25, 1.0, false);
    assert.equal(pier.kind, "platform");
    const boat = resolveStageTerrain("wildlife_river_courtyard", -2.5, -6.6, 1.0, false);
    assert.equal(boat.kind, "platform");
    assert.equal(boat.labelKm, "ទូកឈើលើទឹកទន្លេ");

    // Flowing river water zone behind courtyard outside bridge/boat
    const river = resolveStageTerrain("wildlife_river_courtyard", -5.5, -7.25, 1.0, false);
    assert.equal(river.kind, "water");
    assert.equal(river.labelKm, "ទឹកទន្លេហូរ");

    // Giant trees, reeds, lotuses, rocks, fish, and wildlife all registered with Khmer labels
    const obstacles = getStageObstacles("wildlife_river_courtyard");
    assert.ok(obstacles.length >= 45);
    assert.ok(obstacles.some((o) => o.labelKm === "ដំរីព្រៃ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ដើមជ្រៃធំ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ដើមត្នោតខ្ពស់"));
    assert.ok(obstacles.some((o) => o.labelKm === "សត្វហ្វ្លាមីងហ្គោ"));
    assert.ok(obstacles.some((o) => o.labelKm === "សត្វក្ងោកបញ្ចេញកន្ទុយ"));
    assert.ok(obstacles.some((o) => o.labelKm === "សត្វហ្សីរ៉ាហ្វកវែង"));
    assert.ok(obstacles.some((o) => o.labelKm === "ផ្កាឈូកលើទឹក"));
    assert.equal(obstacles.filter((o) => o.id.startsWith("rc_reed_")).length, 9);
    assert.ok(obstacles.some((o) => o.labelKm?.includes("ត្រី")));
  });

  it("kids_playground_wildlife keeps center flat & archway passable with playground equipment, walkable bridge/boat, flowing river, and all wildlife registered", () => {
    const center = resolveStageTerrain("kids_playground_wildlife", 0, 0, 1.0, false);
    assert.equal(center.kind, "ground");
    assert.equal(center.groundY, 0);
    assert.equal(clampOutOfStageObstacles("kids_playground_wildlife", 0, 0, 0.38).collided, false);

    // Passage straight through the rainbow archway to the bridge must remain unobstructed
    assert.equal(clampOutOfStageObstacles("kids_playground_wildlife", 0, -4.05, 0.38).collided, false);

    // Walkable bridge, pier, boat & flowing river
    assert.equal(resolveStageTerrain("kids_playground_wildlife", 0, -6.7, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_wildlife", 2.9, -5.25, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_wildlife", -2.5, -6.6, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_wildlife", -5.5, -7.25, 1.0, false).kind, "water");

    const obstacles = getStageObstacles("kids_playground_wildlife");
    assert.ok(obstacles.length >= 55);
    assert.ok(obstacles.some((o) => o.labelKm === "ខ្លោងទ្វារសួនកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ទោងកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ស្លាយកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ក្តារយោលកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "រង្វង់វិលកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "បាល់លេងកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ដំរីព្រៃ"));
    assert.ok(obstacles.some((o) => o.labelKm === "សត្វហ្វ្លាមីងហ្គោ"));
    assert.ok(obstacles.some((o) => o.labelKm === "សត្វក្ងោកបញ្ចេញកន្ទុយ"));
    assert.ok(obstacles.some((o) => o.labelKm === "សត្វហ្សីរ៉ាហ្វកវែង"));
    assert.ok(obstacles.some((o) => o.labelKm === "ផ្កាឈូកលើទឹក"));
    assert.equal(obstacles.filter((o) => o.id.startsWith("rc_reed_")).length, 9);
  });

  it("kids_playground_khmer_alphabet keeps center flat & archway passable with alphabet masts, playground equipment, river, bridge/boat, and wildlife registered", () => {
    const center = resolveStageTerrain("kids_playground_khmer_alphabet", 0, 0, 1.0, false);
    assert.equal(center.kind, "ground");
    assert.equal(center.groundY, 0);
    assert.equal(clampOutOfStageObstacles("kids_playground_khmer_alphabet", 0, 0, 0.38).collided, false);
    assert.equal(clampOutOfStageObstacles("kids_playground_khmer_alphabet", 0, -4.05, 0.38).collided, false);

    assert.equal(resolveStageTerrain("kids_playground_khmer_alphabet", 0, -6.7, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_alphabet", 2.9, -5.25, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_alphabet", -2.5, -6.6, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_alphabet", -5.5, -7.25, 1.0, false).kind, "water");

    const obstacles = getStageObstacles("kids_playground_khmer_alphabet");
    assert.ok(obstacles.length >= 57);
    assert.ok(obstacles.some((o) => o.id === "ka_mast_l"));
    assert.ok(obstacles.some((o) => o.id === "ka_mast_r"));
    assert.ok(obstacles.some((o) => o.labelKm?.includes("អក្សរខ្មែរ ក-អ")));
    assert.ok(obstacles.some((o) => o.labelKm === "ទោងកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ស្លាយកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ដំរីព្រៃ"));
    assert.ok(obstacles.some((o) => o.labelKm === "សត្វក្ងោកបញ្ចេញកន្ទុយ"));
  });

  it("kids_playground_alphabet_popup keeps center courtyard flat & clear with pop-up pedestal and playground equipment registered", () => {
    const center = resolveStageTerrain("kids_playground_alphabet_popup", 0, 0, 1.0, false);
    assert.equal(center.kind, "ground");
    assert.equal(center.groundY, 0);
    assert.equal(clampOutOfStageObstacles("kids_playground_alphabet_popup", 0, 0, 0.38).collided, false);
    assert.equal(clampOutOfStageObstacles("kids_playground_alphabet_popup", 0, -3.75, 0.38).collided, true);

    const obstacles = getStageObstacles("kids_playground_alphabet_popup");
    assert.ok(obstacles.length >= 19);
    assert.ok(obstacles.some((o) => o.id === "kap_pedestal"));
    assert.ok(obstacles.some((o) => o.labelKm === "ទោងកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ស្លាយកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ក្តារយោលកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "រង្វង់វិលកុមារ"));
  });

  it("kids_playground_khmer_pond_popup keeps center courtyard flat & archway passable with Khmer pond, duck boat, Sala deck, flowing river, bridge/pier/boat, playground toys, and all wildlife registered", () => {
    const center = resolveStageTerrain("kids_playground_khmer_pond_popup", 0, 0, 1.0, false);
    assert.equal(center.kind, "ground");
    assert.equal(center.groundY, 0);
    assert.equal(clampOutOfStageObstacles("kids_playground_khmer_pond_popup", 0, 0, 0.38).collided, false);
    assert.equal(clampOutOfStageObstacles("kids_playground_khmer_pond_popup", 0, -4.05, 0.38).collided, false);

    // Walkable/rideable platforms
    assert.equal(resolveStageTerrain("kids_playground_khmer_pond_popup", 0, -6.7, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_pond_popup", 2.9, -5.25, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_pond_popup", -2.5, -6.6, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_pond_popup", 0, 4.65, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_pond_popup", 0, -9.95, 1.0, false).kind, "platform");

    // Both flowing river and Khmer pond resolve as water
    assert.equal(resolveStageTerrain("kids_playground_khmer_pond_popup", -5.5, -7.25, 1.0, false).kind, "water");
    assert.equal(resolveStageTerrain("kids_playground_khmer_pond_popup", 1.35, 4.65, 1.0, false).kind, "water");

    // Full object perception registry includes pond, Sala, koi, playground toys, giant trees, reeds & wildlife
    const obstacles = getStageObstacles("kids_playground_khmer_pond_popup");
    assert.ok(obstacles.length >= 67);
    assert.ok(obstacles.some((o) => o.labelKm === "គោមនាគស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ត្រីខយស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ផ្កាឈូកស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "សាលាស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ទោងកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ស្លាយកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ដំរីព្រៃ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ត្រីទន្លេ & ត្រីខយ"));
  });

  it("kids_playground_srah_popup keeps center courtyard flat & archway passable with Khmer pond, duck boat, Sala deck, flowing river, bridge/pier/boat, playground toys, and all wildlife registered", () => {
    const center = resolveStageTerrain("kids_playground_srah_popup", 0, 0, 1.0, false);
    assert.equal(center.kind, "ground");
    assert.equal(center.groundY, 0);
    assert.equal(clampOutOfStageObstacles("kids_playground_srah_popup", 0, 0, 0.38).collided, false);
    assert.equal(clampOutOfStageObstacles("kids_playground_srah_popup", 0, -4.05, 0.38).collided, false);

    assert.equal(resolveStageTerrain("kids_playground_srah_popup", 0, -6.7, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_srah_popup", 2.9, -5.25, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_srah_popup", -2.5, -6.6, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_srah_popup", 0, 4.65, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_srah_popup", 0, -9.95, 1.0, false).kind, "platform");

    assert.equal(resolveStageTerrain("kids_playground_srah_popup", -5.5, -7.25, 1.0, false).kind, "water");
    assert.equal(resolveStageTerrain("kids_playground_srah_popup", 1.35, 4.65, 1.0, false).kind, "water");

    const obstacles = getStageObstacles("kids_playground_srah_popup");
    assert.ok(obstacles.length >= 67);
    assert.ok(obstacles.some((o) => o.labelKm === "គោមនាគស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ត្រីខយស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "សាលាស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ទោងកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ដំរីព្រៃ"));
  });

  it("kids_playground_khmer_numbers_popup keeps center courtyard flat & archway passable with Khmer pond, duck boat, Sala deck, flowing river, bridge/pier/boat, playground toys, and all wildlife registered", () => {
    const center = resolveStageTerrain("kids_playground_khmer_numbers_popup", 0, 0, 1.0, false);
    assert.equal(center.kind, "ground");
    assert.equal(center.groundY, 0);
    assert.equal(clampOutOfStageObstacles("kids_playground_khmer_numbers_popup", 0, 0, 0.38).collided, false);
    assert.equal(clampOutOfStageObstacles("kids_playground_khmer_numbers_popup", 0, -4.05, 0.38).collided, false);

    assert.equal(resolveStageTerrain("kids_playground_khmer_numbers_popup", 0, -6.7, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_numbers_popup", 2.9, -5.25, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_numbers_popup", -2.5, -6.6, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_numbers_popup", 0, 4.65, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_numbers_popup", 0, -9.95, 1.0, false).kind, "platform");

    assert.equal(resolveStageTerrain("kids_playground_khmer_numbers_popup", -5.5, -7.25, 1.0, false).kind, "water");
    assert.equal(resolveStageTerrain("kids_playground_khmer_numbers_popup", 1.35, 4.65, 1.0, false).kind, "water");

    const obstacles = getStageObstacles("kids_playground_khmer_numbers_popup");
    assert.ok(obstacles.length >= 67);
    assert.ok(obstacles.some((o) => o.labelKm === "គោមនាគស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ត្រីខយស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "សាលាស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ទោងកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ដំរីព្រៃ"));
  });

  it("kids_playground_khmer_literacy_popup shares full Khmer pond, river, Sala, playground & wildlife perception", () => {
    assert.equal(resolveStageTerrain("kids_playground_khmer_literacy_popup", 0, 0, 1.0, false).kind, "ground");
    assert.equal(clampOutOfStageObstacles("kids_playground_khmer_literacy_popup", 0, -4.05, 0.38).collided, false);
    assert.equal(resolveStageTerrain("kids_playground_khmer_literacy_popup", 0, 4.65, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_literacy_popup", 0, -9.95, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_khmer_literacy_popup", -5.5, -7.25, 1.0, false).kind, "water");
    assert.equal(resolveStageTerrain("kids_playground_khmer_literacy_popup", 1.35, 4.65, 1.0, false).kind, "water");
    const obstacles = getStageObstacles("kids_playground_khmer_literacy_popup");
    assert.ok(obstacles.length >= 67);
    assert.ok(obstacles.some((o) => o.labelKm === "សាលាស្រះខ្មែរ"));
  });

  it("kids_playground_az_popup shares full Khmer pond, river, Sala, playground & wildlife perception", () => {
    assert.equal(resolveStageTerrain("kids_playground_az_popup", 0, 0, 1.0, false).kind, "ground");
    assert.equal(clampOutOfStageObstacles("kids_playground_az_popup", 0, -4.05, 0.38).collided, false);
    assert.equal(resolveStageTerrain("kids_playground_az_popup", -2.5, -6.6, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_az_popup", 0, 4.65, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_az_popup", 0, -9.95, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("kids_playground_az_popup", -5.5, -7.25, 1.0, false).kind, "water");
    assert.equal(resolveStageTerrain("kids_playground_az_popup", 1.35, 4.65, 1.0, false).kind, "water");
    const obstacles = getStageObstacles("kids_playground_az_popup");
    assert.ok(obstacles.length >= 67);
    assert.ok(obstacles.some((o) => o.labelKm === "សាលាស្រះខ្មែរ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ទោងកុមារ"));
    assert.ok(obstacles.some((o) => o.labelKm === "ដំរីព្រៃ"));
  });

  it("khmer_millionaire_mansion supports climbing the stairs smoothly onto the raised veranda while blocking fountains and giant trees", () => {
    // Open courtyard lawn
    const lawn = resolveStageTerrain("khmer_millionaire_mansion", 0, 2.0, 1.0, false);
    assert.equal(lawn.kind, "ground");
    assert.equal(lawn.groundY, 0);

    // Bottom, mid, and top of grand staircase smoothly rise 0 -> 1.65
    const stairBot = resolveStageTerrain("khmer_millionaire_mansion", 0, 0.25, 1.0, false);
    const stairMid = resolveStageTerrain("khmer_millionaire_mansion", 0, -1.05, 1.0, false);
    const stairTop = resolveStageTerrain("khmer_millionaire_mansion", 0, -2.35, 1.0, false);
    assert.equal(stairBot.kind, "platform");
    assert.equal(stairMid.kind, "platform");
    assert.equal(stairTop.kind, "platform");
    assert.ok(Math.abs(stairBot.groundY - 0) < 0.01);
    assert.ok(Math.abs(stairMid.groundY - 0.825) < 0.01);
    assert.ok(Math.abs(stairTop.groundY - 1.65) < 0.01);

    // Raised veranda platform stays level at y = 1.65 and stairs remain unobstructed
    const veranda = resolveStageTerrain("khmer_millionaire_mansion", -2.5, -4.5, 1.0, false);
    assert.equal(veranda.kind, "platform");
    assert.equal(veranda.groundY, 1.65);
    assert.equal(clampOutOfStageObstacles("khmer_millionaire_mansion", 0, -1.0, 0.35).collided, false);

    // Twin lotus fountains & giant trees act as solid obstacles
    assert.equal(clampOutOfStageObstacles("khmer_millionaire_mansion", -3.85, -0.35, 0.35).collided, true);
    assert.equal(clampOutOfStageObstacles("khmer_millionaire_mansion", 9.4, -7.0, 0.35).collided, true);
  });

  it("khmer_classroom provides sittable front desk benches, walkable teacher dais, open aisle, and solid desk/wall collisions", () => {
    // Open center walkway aisle stays flat & passable
    const aisle = resolveStageTerrain("khmer_classroom", 0, 0.2, 1.0, false);
    assert.equal(aisle.kind, "ground");
    assert.equal(aisle.groundY, 0);
    assert.equal(clampOutOfStageObstacles("khmer_classroom", 0, 0.2, 0.35).collided, false);

    // Front hero bench seats are elevated sittable platforms (topY = 0.38) and completely unobstructed
    const benchL = resolveStageTerrain("khmer_classroom", -1.65, 1.87, 1.0, false);
    const benchR = resolveStageTerrain("khmer_classroom", 1.65, 1.87, 1.0, false);
    assert.equal(benchL.kind, "platform");
    assert.equal(benchL.groundY, 0.38);
    assert.equal(benchR.kind, "platform");
    assert.equal(benchR.groundY, 0.38);
    assert.equal(clampOutOfStageObstacles("khmer_classroom", -1.65, 1.92, 0.25).collided, false);
    assert.equal(clampOutOfStageObstacles("khmer_classroom", 1.65, 1.92, 0.25).collided, false);

    // Raised teacher dais in front of chalkboard (topY = 0.22)
    const dais = resolveStageTerrain("khmer_classroom", 0.5, -4.8, 1.0, false);
    assert.equal(dais.kind, "platform");
    assert.equal(dais.groundY, 0.22);

    // Front hero desk tabletops, occupied student desks, and front wall block walking through
    assert.equal(clampOutOfStageObstacles("khmer_classroom", -1.65, 1.25, 0.25).collided, true);
    assert.equal(clampOutOfStageObstacles("khmer_classroom", -4.6, -0.65, 0.35).collided, true);
    assert.equal(clampOutOfStageObstacles("khmer_classroom", 0, -5.85, 0.35).collided, true);
  });

  it("khmer_living_room provides sittable sofa, armchairs, and study desk chair while blocking tables, walls, and props", () => {
    // Open front area of the Khmer rug stays flat & unobstructed
    const frontRug = resolveStageTerrain("khmer_living_room", 0, 1.6, 1.0, false);
    assert.equal(frontRug.kind, "ground");
    assert.equal(frontRug.groundY, 0);
    assert.equal(clampOutOfStageObstacles("khmer_living_room", 0, 1.6, 0.3).collided, false);

    // All 4 sittable seating platforms sit at topY = 0.42 and remain unobstructed
    const sofa = resolveStageTerrain("khmer_living_room", 0, -1.61, 1.0, false);
    const armL = resolveStageTerrain("khmer_living_room", -2.85, 0.05, 1.0, false);
    const armR = resolveStageTerrain("khmer_living_room", 2.85, 0.05, 1.0, false);
    const studyChair = resolveStageTerrain("khmer_living_room", 4.65, -1.62, 1.0, false);
    for (const seat of [sofa, armL, armR, studyChair]) {
      assert.equal(seat.kind, "platform");
      assert.equal(seat.groundY, 0.42);
    }
    assert.equal(clampOutOfStageObstacles("khmer_living_room", 0, -1.61, 0.25).collided, false);
    assert.equal(clampOutOfStageObstacles("khmer_living_room", -2.85, 0.05, 0.25).collided, false);
    assert.equal(clampOutOfStageObstacles("khmer_living_room", 2.85, 0.05, 0.25).collided, false);
    assert.equal(clampOutOfStageObstacles("khmer_living_room", 4.65, -1.62, 0.25).collided, false);

    // Coffee table, study desk tabletop, cat cushion, and back wall remain solid obstacles
    assert.equal(clampOutOfStageObstacles("khmer_living_room", 0, 0.05, 0.25).collided, true);
    assert.equal(clampOutOfStageObstacles("khmer_living_room", 4.65, -2.55, 0.25).collided, true);
    assert.equal(clampOutOfStageObstacles("khmer_living_room", -4.35, 0.95, 0.25).collided, true);
    assert.equal(clampOutOfStageObstacles("khmer_living_room", 0, -5.6, 0.35).collided, true);
  });

  it("khmer_train_station keeps the train doorway wide open with walkable coach floor, 4 sittable train seats, and solid exterior walls", () => {
    // Open platform and wide central sliding doorway allow walking straight into the coach
    assert.equal(resolveStageTerrain("khmer_train_station", 0.65, 1.5, 1.0, false).kind, "ground");
    assert.equal(clampOutOfStageObstacles("khmer_train_station", 0.65, -0.72, 0.3).collided, false);

    // Interior carriage aisle floor sits at topY = 0.08 and stays unobstructed
    const aisle = resolveStageTerrain("khmer_train_station", 0.65, -1.25, 1.0, false);
    assert.equal(aisle.kind, "platform");
    assert.equal(aisle.groundY, 0.08);
    assert.equal(clampOutOfStageObstacles("khmer_train_station", 0.65, -1.25, 0.25).collided, false);

    // All 4 sittable plush train seats override the floor cleanly at topY = 0.42
    for (const sx of [-1.35, 0.1, 1.35, 2.6]) {
      const seat = resolveStageTerrain("khmer_train_station", sx, -2.05, 1.0, false);
      assert.equal(seat.kind, "platform");
      assert.equal(seat.groundY, 0.42);
      assert.equal(clampOutOfStageObstacles("khmer_train_station", sx, -2.05, 0.25).collided, false);
    }

    // Locomotive, trailing coach, back carriage wall, and flanking front walls remain solid
    assert.equal(clampOutOfStageObstacles("khmer_train_station", -5.0, -1.75, 0.3).collided, true);
    assert.equal(clampOutOfStageObstacles("khmer_train_station", 6.6, -1.75, 0.3).collided, true);
    assert.equal(clampOutOfStageObstacles("khmer_train_station", 0.65, -2.78, 0.25).collided, true);
    assert.equal(clampOutOfStageObstacles("khmer_train_station", -1.5, -0.72, 0.25).collided, true);
  });

  it("living_nature_sanctuary provides flat center clearing, rideable bridge/pier/boat/raft/duck boat/log bench/swing/stepping stones, four flowing water zones, and full object perception", () => {
    const center = resolveStageTerrain("living_nature_sanctuary", 0, 0, 1.0, false);
    assert.equal(center.kind, "ground");
    assert.equal(center.groundY, 0);
    assert.equal(clampOutOfStageObstacles("living_nature_sanctuary", 0, 0, 0.35).collided, false);

    // Rideable & walkable platforms
    assert.equal(resolveStageTerrain("living_nature_sanctuary", 0, -6.7, 1.0, false).kind, "platform"); // bridge
    assert.equal(resolveStageTerrain("living_nature_sanctuary", 2.9, -5.2, 1.0, false).kind, "platform"); // pier
    assert.equal(resolveStageTerrain("living_nature_sanctuary", -2.5, -6.65, 1.0, false).kind, "platform"); // boat
    assert.equal(resolveStageTerrain("living_nature_sanctuary", 5.5, -6.2, 1.0, false).kind, "platform"); // bamboo raft
    assert.equal(resolveStageTerrain("living_nature_sanctuary", 4.85, 2.85, 1.0, false).kind, "platform"); // duck boat
    assert.equal(resolveStageTerrain("living_nature_sanctuary", -3.0, 1.9, 1.0, false).kind, "platform"); // log bench
    assert.equal(resolveStageTerrain("living_nature_sanctuary", -4.5, -1.5, 1.0, false).kind, "platform"); // rope swing
    assert.equal(resolveStageTerrain("living_nature_sanctuary", -6.42, -8.55, 1.0, false).kind, "platform"); // stepping stone

    // All 4 flowing water types
    assert.equal(resolveStageTerrain("living_nature_sanctuary", 3.4, 2.85, 1.0, false).kind, "water"); // spring lotus pond
    assert.equal(resolveStageTerrain("living_nature_sanctuary", -7.4, -10.5, 1.0, false).kind, "water"); // waterfall plunge pool
    assert.equal(resolveStageTerrain("living_nature_sanctuary", -7.2, -8.0, 1.0, false).kind, "water"); // rapids stream
    assert.equal(resolveStageTerrain("living_nature_sanctuary", -9.5, -7.2, 1.0, false).kind, "water"); // meandering river

    // Full obstacle & object perception registry (10 giant tree species, wildlife, playable props, waterfall cliff)
    const obstacles = getStageObstacles("living_nature_sanctuary");
    assert.ok(obstacles.length >= 40);
    assert.ok(obstacles.some((o) => o.id === "lns_waterfall_cliff"));
    assert.ok(obstacles.some((o) => o.id === "lns_tree_mango_l"));
    assert.ok(obstacles.some((o) => o.id === "lns_tree_raintree_br"));
    assert.ok(obstacles.some((o) => o.id === "lns_giraffe"));

    // Non-blocking perception extras (rideable structures, grasses, flowing water, fish, frogs/toucans/heron)
    const extras = getStagePerceptionExtras("living_nature_sanctuary");
    assert.ok(extras.length >= 25);
    assert.ok(extras.some((o) => o.id === "lns_raft"));
    assert.ok(extras.some((o) => o.id === "lns_swing"));
    assert.ok(extras.some((o) => o.id === "lns_fish_gold_koi"));
    assert.ok(extras.some((o) => o.id === "lns_frog_0"));
    assert.ok(extras.some((o) => o.id === "lns_toucan_0"));
    assert.ok(extras.some((o) => o.id === "lns_heron"));
  });

  it("music_nature_festival provides walkable LED dance floor, rideable musical pony, music instruments, dancing fountain, four flowing water zones, and full object perception", () => {
    // Walkable LED dance floor & rideable musical rocking pony
    const danceFloor = resolveStageTerrain("music_nature_festival", 0, 0, 1.0, false);
    assert.equal(danceFloor.kind, "platform");
    assert.equal(danceFloor.groundY, 0.09);
    const pony = resolveStageTerrain("music_nature_festival", 3.35, 1.15, 1.0, false);
    assert.equal(pony.kind, "platform");
    assert.equal(pony.groundY, 0.56);

    // Inherited water zones & rideable boat/raft/bridge
    assert.equal(resolveStageTerrain("music_nature_festival", 0, -6.7, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("music_nature_festival", -2.5, -6.65, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("music_nature_festival", 5.5, -6.2, 1.0, false).kind, "platform");
    assert.equal(resolveStageTerrain("music_nature_festival", 3.4, 2.85, 1.0, false).kind, "water");
    assert.equal(resolveStageTerrain("music_nature_festival", -7.4, -10.5, 1.0, false).kind, "water");
    assert.equal(resolveStageTerrain("music_nature_festival", -7.2, -8.0, 1.0, false).kind, "water");
    assert.equal(resolveStageTerrain("music_nature_festival", -9.5, -7.2, 1.0, false).kind, "water");

    // Solid music stage obstacles (DJ booth, speakers, instruments, dancing fountain)
    const obstacles = getStageObstacles("music_nature_festival");
    assert.ok(obstacles.some((o) => o.id === "mnf_dj_booth"));
    assert.ok(obstacles.some((o) => o.id === "mnf_speaker_left"));
    assert.ok(obstacles.some((o) => o.id === "mnf_speaker_right"));
    assert.ok(obstacles.some((o) => o.id === "mnf_music_fountain"));
    assert.ok(obstacles.some((o) => o.id === "mnf_microphone"));
    assert.ok(obstacles.some((o) => o.id === "mnf_guitar"));
    assert.ok(obstacles.some((o) => o.id === "mnf_roneat_ek"));
    assert.ok(obstacles.some((o) => o.id === "mnf_skor_dai"));
    assert.equal(clampOutOfStageObstacles("music_nature_festival", 0, -1.55, 0.35).collided, true);

    // Non-blocking perception extras (dance floor, disco ball, musical pony, parrots, swans, tropical fish)
    const extras = getStagePerceptionExtras("music_nature_festival");
    assert.ok(extras.length >= 34);
    assert.ok(extras.some((o) => o.id === "mnf_dance_floor"));
    assert.ok(extras.some((o) => o.id === "mnf_disco_ball"));
    assert.ok(extras.some((o) => o.id === "mnf_music_pony"));
    assert.ok(extras.some((o) => o.id === "mnf_parrot_0"));
    assert.ok(extras.some((o) => o.id === "mnf_swan_0"));
    assert.ok(extras.some((o) => o.id === "mnf_fish_clown"));
    assert.ok(extras.some((o) => o.id === "mnf_fish_tang"));
  });

  it("khmer_new_year_sangkran provides open walkable lotus Romvong plaza, solid gate/sand mountain/altar/water basin, and traditional games perception", () => {
    const plaza = resolveStageTerrain("khmer_new_year_sangkran", 0, 0.25, 1.0, false);
    assert.equal(plaza.kind, "platform");
    assert.equal(plaza.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_new_year_sangkran", 0, 0.25, 0.35).collided, false);

    const obstacles = getStageObstacles("khmer_new_year_sangkran");
    assert.ok(obstacles.some((o) => o.id === "sny_sand_mountain"));
    assert.ok(obstacles.some((o) => o.id === "sny_devata_altar"));
    assert.ok(obstacles.some((o) => o.id === "sny_three_days_board"));
    assert.ok(obstacles.some((o) => o.id === "sny_water_basin"));
    assert.ok(obstacles.some((o) => o.id === "sny_pinpeat_corner"));
    assert.equal(clampOutOfStageObstacles("khmer_new_year_sangkran", 0, -2.55, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_new_year_sangkran");
    assert.ok(extras.some((o) => o.id === "sny_tug_of_war"));
    assert.ok(extras.some((o) => o.id === "sny_bos_angkunh"));
    assert.ok(extras.some((o) => o.id === "sny_star_lantern"));
  });

  it("khmer_pchum_ben provides open pagoda courtyard, ancestral stupas, Bay Ben stations, alms table, temple bell, and merit pond", () => {
    const court = resolveStageTerrain("khmer_pchum_ben", 0, 0.2, 1.0, false);
    assert.equal(court.kind, "platform");
    assert.equal(court.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_pchum_ben", 0, 0.2, 0.35).collided, false);

    const pond = resolveStageTerrain("khmer_pchum_ben", 4.85, 2.35, 1.0, false);
    assert.equal(pond.kind, "water");

    const obstacles = getStageObstacles("khmer_pchum_ben");
    assert.ok(obstacles.some((o) => o.id === "pb_vihear"));
    assert.ok(obstacles.some((o) => o.id === "pb_stupa_left"));
    assert.ok(obstacles.some((o) => o.id === "pb_bay_ben_0"));
    assert.ok(obstacles.some((o) => o.id === "pb_alms_table"));
    assert.ok(obstacles.some((o) => o.id === "pb_temple_bell"));
    assert.ok(obstacles.some((o) => o.id === "pb_fifteen_days_board"));
    assert.equal(clampOutOfStageObstacles("khmer_pchum_ben", 0, -6.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_pchum_ben");
    assert.ok(extras.some((o) => o.id === "pb_merit_pond"));
  });

  it("khmer_bon_om_touk provides open Chaktomuk promenade, altar, 3-day board, drum arch, river & lotus pool water, and perception extras", () => {
    const promenade = resolveStageTerrain("khmer_bon_om_touk", 0, 0.4, 1.0, false);
    assert.equal(promenade.kind, "platform");
    assert.equal(promenade.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_bon_om_touk", 0, 0.4, 0.35).collided, false);

    const lotusPool = resolveStageTerrain("khmer_bon_om_touk", 4.15, 1.25, 1.0, false);
    assert.equal(lotusPool.kind, "water");

    const river = resolveStageTerrain("khmer_bon_om_touk", 0, -6.5, 1.0, false);
    assert.equal(river.kind, "water");

    const obstacles = getStageObstacles("khmer_bon_om_touk");
    assert.ok(obstacles.some((o) => o.id === "bot_ambok_altar"));
    assert.ok(obstacles.some((o) => o.id === "bot_three_days_board"));
    assert.ok(obstacles.some((o) => o.id === "bot_drum_arch"));
    assert.equal(clampOutOfStageObstacles("khmer_bon_om_touk", -3.55, -1.15, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_bon_om_touk");
    assert.ok(extras.some((o) => o.id === "bot_boat_race"));
    assert.ok(extras.some((o) => o.id === "bot_pratip_barges"));
    assert.ok(extras.some((o) => o.id === "bot_palace"));
    assert.ok(extras.some((o) => o.id === "bot_lotus_pool"));
  });

  it("khmer_meak_bochea provides open Dharmachakra courtyard, lotus candle pond, Vihear, Ovada Patimokkha board, stupa altar, Bodhi tree, and candle stations", () => {
    const courtyard = resolveStageTerrain("khmer_meak_bochea", 0, -0.2, 1.0, false);
    assert.equal(courtyard.kind, "platform");
    assert.equal(courtyard.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_meak_bochea", 0, -0.2, 0.35).collided, false);

    const lotusPond = resolveStageTerrain("khmer_meak_bochea", 4.55, 1.85, 1.0, false);
    assert.equal(lotusPond.kind, "water");
    assert.equal(lotusPond.labelKm, "ស្រះទៀនផ្កាឈូកមាឃបូជា");

    const obstacles = getStageObstacles("khmer_meak_bochea");
    assert.ok(obstacles.some((o) => o.id === "mb_vihear"));
    assert.ok(obstacles.some((o) => o.id === "mb_ovada_board"));
    assert.ok(obstacles.some((o) => o.id === "mb_stupa_altar"));
    assert.ok(obstacles.some((o) => o.id === "mb_bodhi"));
    assert.ok(obstacles.some((o) => o.id === "mb_candles"));
    assert.equal(clampOutOfStageObstacles("khmer_meak_bochea", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_meak_bochea");
    assert.ok(extras.some((o) => o.id === "mb_lotus_pond"));
  });

  it("khmer_visak_bochea provides open lotus mandala courtyard, Lumbini lotus pond, triple-spire Vihear, 3-event board, stupa altar, Bodhi tree, Sala tree, and candle stations", () => {
    const courtyard = resolveStageTerrain("khmer_visak_bochea", 0, -0.2, 1.0, false);
    assert.equal(courtyard.kind, "platform");
    assert.equal(courtyard.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_visak_bochea", 0, -0.2, 0.35).collided, false);

    const lumbiniPond = resolveStageTerrain("khmer_visak_bochea", 4.55, 1.85, 1.0, false);
    assert.equal(lumbiniPond.kind, "water");
    assert.equal(lumbiniPond.labelKm, "ស្រះផ្កាឈូកលុម្ពិនី");

    const obstacles = getStageObstacles("khmer_visak_bochea");
    assert.ok(obstacles.some((o) => o.id === "vb_vihear"));
    assert.ok(obstacles.some((o) => o.id === "vb_triple_board"));
    assert.ok(obstacles.some((o) => o.id === "vb_offering_altar"));
    assert.ok(obstacles.some((o) => o.id === "vb_bodhi"));
    assert.ok(obstacles.some((o) => o.id === "vb_sala_tree"));
    assert.ok(obstacles.some((o) => o.id === "vb_candles"));
    assert.equal(clampOutOfStageObstacles("khmer_visak_bochea", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_visak_bochea");
    assert.ok(extras.some((o) => o.id === "vb_lotus_pond"));
  });

  it("khmer_chol_preah_vossa provides open rainy-season courtyard, rain-rippled lotus pond, Vihear, Vassa signboard, Sadok Phlieng altar, Bodhi tree, Sala shelter, and Vassa candles", () => {
    const courtyard = resolveStageTerrain("khmer_chol_preah_vossa", 0, -0.2, 1.0, false);
    assert.equal(courtyard.kind, "platform");
    assert.equal(courtyard.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_chol_preah_vossa", 0, -0.2, 0.35).collided, false);

    const rainPond = resolveStageTerrain("khmer_chol_preah_vossa", 4.55, 1.85, 1.0, false);
    assert.equal(rainPond.kind, "water");
    assert.equal(rainPond.labelKm, "ស្រះផ្កាឈូកទឹកភ្លៀង");

    const obstacles = getStageObstacles("khmer_chol_preah_vossa");
    assert.ok(obstacles.some((o) => o.id === "cpv_vihear"));
    assert.ok(obstacles.some((o) => o.id === "cpv_vassa_board"));
    assert.ok(obstacles.some((o) => o.id === "cpv_offering_altar"));
    assert.ok(obstacles.some((o) => o.id === "cpv_bodhi"));
    assert.ok(obstacles.some((o) => o.id === "cpv_sala"));
    assert.ok(obstacles.some((o) => o.id === "cpv_vassa_candles"));
    assert.equal(clampOutOfStageObstacles("khmer_chol_preah_vossa", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_chol_preah_vossa");
    assert.ok(extras.some((o) => o.id === "cpv_lotus_pond"));
  });

  it("khmer_chenh_preah_vossa provides open harvest courtyard, lotus offering pond, Vihear, signboard, Tak Bat Devo alms table, Bodhi tree, bell tower, and lantern stations", () => {
    const courtyard = resolveStageTerrain("khmer_chenh_preah_vossa", 0, -0.2, 1.0, false);
    assert.equal(courtyard.kind, "platform");
    assert.equal(courtyard.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_chenh_preah_vossa", 0, -0.2, 0.35).collided, false);

    const lotusPond = resolveStageTerrain("khmer_chenh_preah_vossa", 4.55, 1.85, 1.0, false);
    assert.equal(lotusPond.kind, "water");
    assert.equal(lotusPond.labelKm, "ស្រះផ្កាឈូកចេញព្រះវស្សា");

    const obstacles = getStageObstacles("khmer_chenh_preah_vossa");
    assert.ok(obstacles.some((o) => o.id === "cnp_vihear"));
    assert.ok(obstacles.some((o) => o.id === "cnp_board"));
    assert.ok(obstacles.some((o) => o.id === "cnp_alms_table"));
    assert.ok(obstacles.some((o) => o.id === "cnp_bodhi"));
    assert.ok(obstacles.some((o) => o.id === "cnp_bell_tower"));
    assert.ok(obstacles.some((o) => o.id === "cnp_lanterns"));
    assert.equal(clampOutOfStageObstacles("khmer_chenh_preah_vossa", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_chenh_preah_vossa");
    assert.ok(extras.some((o) => o.id === "cnp_lotus_pond"));
  });

  it("khmer_kathin_tean provides open rosette courtyard, golden lotus pond, Vihear, signboard, robe altar, Bodhi tree, Chhaiyam drum stand, and money trees", () => {
    const courtyard = resolveStageTerrain("khmer_kathin_tean", 0, -0.2, 1.0, false);
    assert.equal(courtyard.kind, "platform");
    assert.equal(courtyard.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_kathin_tean", 0, -0.2, 0.35).collided, false);

    const lotusPond = resolveStageTerrain("khmer_kathin_tean", 4.55, 1.85, 1.0, false);
    assert.equal(lotusPond.kind, "water");
    assert.equal(lotusPond.labelKm, "ស្រះផ្កាឈូកកឋិនទាន");

    const obstacles = getStageObstacles("khmer_kathin_tean");
    assert.ok(obstacles.some((o) => o.id === "kt_vihear"));
    assert.ok(obstacles.some((o) => o.id === "kt_board"));
    assert.ok(obstacles.some((o) => o.id === "kt_robe_altar"));
    assert.ok(obstacles.some((o) => o.id === "kt_bodhi"));
    assert.ok(obstacles.some((o) => o.id === "kt_chhaiyam_corner"));
    assert.ok(obstacles.some((o) => o.id === "kt_money_trees"));
    assert.equal(clampOutOfStageObstacles("khmer_kathin_tean", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_kathin_tean");
    assert.ok(extras.some((o) => o.id === "kt_lotus_pond"));
  });

  it("khmer_phka_prak_phnom_khsach_abhisek provides open mandala courtyard, consecration lotus pond, Vihear, signboard, Buddha consecration altar, sand stupa mountain, Bodhi tree, and money trees", () => {
    const courtyard = resolveStageTerrain("khmer_phka_prak_phnom_khsach_abhisek", 0, -0.2, 1.0, false);
    assert.equal(courtyard.kind, "platform");
    assert.equal(courtyard.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_phka_prak_phnom_khsach_abhisek", 0, -0.2, 0.35).collided, false);

    const lotusPond = resolveStageTerrain("khmer_phka_prak_phnom_khsach_abhisek", 4.55, 1.85, 1.0, false);
    assert.equal(lotusPond.kind, "water");
    assert.equal(lotusPond.labelKm, "ស្រះផ្កាឈូកអភិសេក");

    const obstacles = getStageObstacles("khmer_phka_prak_phnom_khsach_abhisek");
    assert.ok(obstacles.some((o) => o.id === "ppk_vihear"));
    assert.ok(obstacles.some((o) => o.id === "ppk_board"));
    assert.ok(obstacles.some((o) => o.id === "ppk_abhisek_altar"));
    assert.ok(obstacles.some((o) => o.id === "ppk_bodhi"));
    assert.ok(obstacles.some((o) => o.id === "ppk_sand_mountain"));
    assert.ok(obstacles.some((o) => o.id === "ppk_money_trees"));
    assert.equal(clampOutOfStageObstacles("khmer_phka_prak_phnom_khsach_abhisek", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_phka_prak_phnom_khsach_abhisek");
    assert.ok(extras.some((o) => o.id === "ppk_lotus_pond"));
  });

  it("khmer_chrot_preah_nongkoal provides open royal plaza, lotus pond, royal pavilion, signboard, 7 auspicious trays, Pinpeat canopy, crowds, and oxen procession extra", () => {
    const plaza = resolveStageTerrain("khmer_chrot_preah_nongkoal", 0, -0.2, 1.0, false);
    assert.equal(plaza.kind, "platform");
    assert.equal(plaza.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_chrot_preah_nongkoal", 0, -0.2, 0.35).collided, false);

    const lotusPond = resolveStageTerrain("khmer_chrot_preah_nongkoal", 4.55, 1.85, 1.0, false);
    assert.equal(lotusPond.kind, "water");
    assert.equal(lotusPond.labelKm, "ស្រះឈូកមង្គល");

    const obstacles = getStageObstacles("khmer_chrot_preah_nongkoal");
    assert.ok(obstacles.some((o) => o.id === "cpn_pavilion"));
    assert.ok(obstacles.some((o) => o.id === "cpn_board"));
    assert.ok(obstacles.some((o) => o.id === "cpn_trays"));
    assert.ok(obstacles.some((o) => o.id === "cpn_pinpeat"));
    assert.ok(obstacles.some((o) => o.id === "cpn_crowd_left"));
    assert.ok(obstacles.some((o) => o.id === "cpn_crowd_right"));
    assert.equal(clampOutOfStageObstacles("khmer_chrot_preah_nongkoal", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_chrot_preah_nongkoal");
    assert.ok(extras.some((o) => o.id === "cpn_oxen"));
    assert.ok(extras.some((o) => o.id === "cpn_lotus_pond"));
  });

  it("khmer_bon_dar_lean provides open threshing-floor plaza, lotus pond, merit sala, rice heaps, ox-cart, signboard, giant trees, and crowd extra", () => {
    const plaza = resolveStageTerrain("khmer_bon_dar_lean", 0, -0.2, 1.0, false);
    assert.equal(plaza.kind, "platform");
    assert.equal(plaza.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_bon_dar_lean", 0, -0.2, 0.35).collided, false);

    const lotusPond = resolveStageTerrain("khmer_bon_dar_lean", 4.55, 1.85, 1.0, false);
    assert.equal(lotusPond.kind, "water");
    assert.equal(lotusPond.labelKm, "ស្រះឈូកមង្គល");

    const obstacles = getStageObstacles("khmer_bon_dar_lean");
    assert.ok(obstacles.some((o) => o.id === "bdl_sala"));
    assert.ok(obstacles.some((o) => o.id === "bdl_board"));
    assert.ok(obstacles.some((o) => o.id === "bdl_ox_cart"));
    assert.ok(obstacles.some((o) => o.id === "bdl_rice_heap_l"));
    assert.ok(obstacles.some((o) => o.id === "bdl_rice_heap_r"));
    assert.ok(obstacles.some((o) => o.id === "bdl_sacred_tree"));
    assert.equal(clampOutOfStageObstacles("khmer_bon_dar_lean", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_bon_dar_lean");
    assert.ok(extras.some((o) => o.id === "bdl_crowd"));
    assert.ok(extras.some((o) => o.id === "bdl_lotus_pond"));
  });

  it("khmer_chinese_new_year provides open prosperity plaza, lotus pond, Sino-Khmer heritage houses, lion dance, signboard, giant lantern trees, and crowd extra", () => {
    const plaza = resolveStageTerrain("khmer_chinese_new_year", 0, -0.2, 1.0, false);
    assert.equal(plaza.kind, "platform");
    assert.equal(plaza.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_chinese_new_year", 0, -0.2, 0.35).collided, false);

    const lotusPond = resolveStageTerrain("khmer_chinese_new_year", 4.55, 1.85, 1.0, false);
    assert.equal(lotusPond.kind, "water");
    assert.equal(lotusPond.labelKm, "ស្រះឈូកមង្គល");

    const obstacles = getStageObstacles("khmer_chinese_new_year");
    assert.ok(obstacles.some((o) => o.id === "cny_main_house"));
    assert.ok(obstacles.some((o) => o.id === "cny_house_left"));
    assert.ok(obstacles.some((o) => o.id === "cny_house_right"));
    assert.ok(obstacles.some((o) => o.id === "cny_board"));
    assert.ok(obstacles.some((o) => o.id === "cny_lion_dance"));
    assert.ok(obstacles.some((o) => o.id === "cny_tree_l"));
    assert.equal(clampOutOfStageObstacles("khmer_chinese_new_year", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_chinese_new_year");
    assert.ok(extras.some((o) => o.id === "cny_crowd"));
    assert.ok(extras.some((o) => o.id === "cny_lotus_pond"));
  });

  it("khmer_leang_neak_ta provides open sacred plaza, lotus pond, Neak Ta shrine, Sino-Khmer houses, Naga ordination dais, signboard, giant sacred trees, and lively crowd extra", () => {
    const plaza = resolveStageTerrain("khmer_leang_neak_ta", 0, -0.2, 1.0, false);
    assert.equal(plaza.kind, "platform");
    assert.equal(plaza.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_leang_neak_ta", 0, -0.2, 0.35).collided, false);

    const lotusPond = resolveStageTerrain("khmer_leang_neak_ta", 4.55, 1.85, 1.0, false);
    assert.equal(lotusPond.kind, "water");
    assert.equal(lotusPond.labelKm, "ស្រះឈូកមង្គល");

    const obstacles = getStageObstacles("khmer_leang_neak_ta");
    assert.ok(obstacles.some((o) => o.id === "lnt_shrine"));
    assert.ok(obstacles.some((o) => o.id === "lnt_house_left"));
    assert.ok(obstacles.some((o) => o.id === "lnt_house_right"));
    assert.ok(obstacles.some((o) => o.id === "lnt_board"));
    assert.ok(obstacles.some((o) => o.id === "lnt_naga_altar"));
    assert.ok(obstacles.some((o) => o.id === "lnt_tree_l"));
    assert.ok(obstacles.some((o) => o.id === "lnt_tree_r"));
    assert.equal(clampOutOfStageObstacles("khmer_leang_neak_ta", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_leang_neak_ta");
    assert.ok(extras.some((o) => o.id === "lnt_crowd"));
    assert.ok(extras.some((o) => o.id === "lnt_lotus_pond"));
  });

  it("khmer_sen_donta_housewarming provides open celebration plaza, lotus pond, 5 Khmer stilt houses, hair-cutting blessing dais, signboard, giant trees, and lively crowd extra", () => {
    const plaza = resolveStageTerrain("khmer_sen_donta_housewarming", 0, -0.2, 1.0, false);
    assert.equal(plaza.kind, "platform");
    assert.equal(plaza.groundY, 0.06);
    assert.equal(clampOutOfStageObstacles("khmer_sen_donta_housewarming", 0, -0.2, 0.35).collided, false);

    const lotusPond = resolveStageTerrain("khmer_sen_donta_housewarming", 4.55, 1.85, 1.0, false);
    assert.equal(lotusPond.kind, "water");
    assert.equal(lotusPond.labelKm, "ស្រះឈូកមង្គល");

    const obstacles = getStageObstacles("khmer_sen_donta_housewarming");
    assert.ok(obstacles.some((o) => o.id === "sdh_main_house"));
    assert.ok(obstacles.some((o) => o.id === "sdh_house_l1"));
    assert.ok(obstacles.some((o) => o.id === "sdh_house_l2"));
    assert.ok(obstacles.some((o) => o.id === "sdh_house_r1"));
    assert.ok(obstacles.some((o) => o.id === "sdh_house_r2"));
    assert.ok(obstacles.some((o) => o.id === "sdh_board"));
    assert.ok(obstacles.some((o) => o.id === "sdh_blessing_dais"));
    assert.ok(obstacles.some((o) => o.id === "sdh_tree_l"));
    assert.ok(obstacles.some((o) => o.id === "sdh_tree_r"));
    assert.equal(clampOutOfStageObstacles("khmer_sen_donta_housewarming", 0, -9.2, 0.35).collided, true);

    const extras = getStagePerceptionExtras("khmer_sen_donta_housewarming");
    assert.ok(extras.some((o) => o.id === "sdh_crowd"));
    assert.ok(extras.some((o) => o.id === "sdh_lotus_pond"));
  });
});
