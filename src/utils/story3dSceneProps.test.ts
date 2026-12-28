import test from "node:test";
import assert from "node:assert/strict";
import {
  STORY3D_DINING_SPECS,
  STORY3D_PROP_CATEGORIES,
  STORY3D_SCENE_PROP_CATALOG,
  STORY3D_SCENE_PROP_TYPES,
  createStory3DSceneProp,
  describeScenePropsPromptEn,
  duplicateStory3DSceneProp,
  getCustomPropObstacles,
  getCookingStationTargets,
  getDiningInteractionTargets,
  getDiningSpec,
  getFruitTreeInteractionTargets,
  getFruitTreeSpec,
  getHouseInteractionTargets,
  getHouseSpec,
  getMeatInteractionTargets,
  getMeatSpec,
  getScenePropsByCategory,
  getShopInteractionTargets,
  getShopSpec,
  hasDoorPropType,
  isAutoDoorPropType,
  isCookingStationPropType,
  isDiningPropType,
  isFruitTreePropType,
  isHousePropType,
  isMeatPropType,
  isShopPropType,
  normalizeStory3DSceneProps,
  pushOutOfCustomProps,
  resolveCustomPropSurface,
  resolveShopAutoDoorOverrides,
} from "./story3dSceneProps.ts";
import {
  beginDiningTrip,
  beginFruitPickTrip,
  beginHouseSleepTrip,
  beginMeatCookTrip,
  beginShopSellTrip,
  beginShopTrip,
  createSocialActorRuntime,
  stepSocialActorBehavior,
} from "./story3dSocialLife.ts";
import {
  createDefaultStory3DProject,
  exportScenePrompt,
  parseStory3DProject,
  serializeStory3DProject,
} from "./story3dState.ts";

test("scene props catalog covers all 19 requested categories with distinct Khmer names", () => {
  assert.deepEqual(STORY3D_PROP_CATEGORIES, [
    "road",
    "bridge",
    "house",
    "fence",
    "shop",
    "tree",
    "fruit_tree",
    "plant",
    "kitchen",
    "meat",
    "dining",
    "electronics",
    "weapons",
    "fire",
    "water",
    "farm",
    "construction",
    "pets",
    "khmer_music",
  ]);

  const seenNames = new Set<string>();
  for (const cat of STORY3D_PROP_CATEGORIES) {
    const items = getScenePropsByCategory(cat);
    assert.ok(items.length >= 3, `Expected >= 3 props in category ${cat}`);
    for (const type of items) {
      const meta = STORY3D_SCENE_PROP_CATALOG[type];
      assert.equal(meta.category, cat);
      assert.ok(meta.nameKm.trim().length > 0);
      assert.ok(meta.promptEn.trim().length > 0);
      assert.ok(!seenNames.has(meta.nameKm), `Duplicate Khmer prop name: ${meta.nameKm}`);
      seenNames.add(meta.nameKm);
    }
  }
  assert.equal(getScenePropsByCategory("electronics").length, 32);
  assert.equal(getScenePropsByCategory("weapons").length, 12);
  assert.equal(getScenePropsByCategory("fire").length, 12);
  assert.equal(getScenePropsByCategory("water").length, 12);
  assert.equal(getScenePropsByCategory("farm").length, 12);
  assert.equal(getScenePropsByCategory("construction").length, 20);
  assert.equal(getScenePropsByCategory("pets").length, 16);
  assert.equal(getScenePropsByCategory("khmer_music").length, 30);
  assert.equal(seenNames.size, STORY3D_SCENE_PROP_TYPES.length);
  assert.equal(STORY3D_SCENE_PROP_TYPES.length, 320);
});

test("scene supports unlimited custom props across serialize/parse round-trip and prompt export", () => {
  const project = createDefaultStory3DProject();
  const manyProps = [];
  for (let i = 0; i < 65; i += 1) {
    const type = STORY3D_SCENE_PROP_TYPES[i % STORY3D_SCENE_PROP_TYPES.length];
    const p = createStory3DSceneProp(type, manyProps);
    if (i === 0) p.labelKm = "ផ្លូវមេ";
    if (i === 1) {
      p.y = 1.2;
      p.rotationDeg = 90;
      p.scale = 2.1;
    }
    manyProps.push(p);
  }
  project.scenes[0].props = manyProps;

  const raw = serializeStory3DProject(project);
  const parsed = parseStory3DProject(raw);
  assert.ok(parsed !== null);
  assert.equal(parsed.scenes[0].props?.length, 65, "No upper limit should truncate scene props");
  assert.equal(parsed.scenes[0].props?.[0].labelKm, "ផ្លូវមេ");
  assert.equal(parsed.scenes[0].props?.[1].y, 1.2);
  assert.equal(parsed.scenes[0].props?.[1].rotationDeg, 90);
  assert.equal(parsed.scenes[0].props?.[1].scale, 2.1);

  const prompt = exportScenePrompt(parsed.scenes[0]);
  assert.ok(prompt.includes("custom environment props:"));
  assert.ok(prompt.includes("asphalt road lane"));
  assert.ok(prompt.includes("wooden plank footbridge"));
});

test("duplicateStory3DSceneProp offsets position and assigns unique id", () => {
  const orig = createStory3DSceneProp("road_asphalt", []);
  const dup = duplicateStory3DSceneProp(orig);
  assert.notEqual(dup.id, orig.id);
  assert.equal(dup.propType, orig.propType);
  assert.notEqual(dup.x, orig.x);

  const summary = describeScenePropsPromptEn([orig, dup]);
  assert.ok(summary.includes("2x asphalt road lane"));

  const cleaned = normalizeStory3DSceneProps([null, { propType: "invalid" }, orig]);
  assert.equal(cleaned.length, 1);
});

test("every custom prop is either solid (walk-around) or walkable (walk-on-top) with zero pass-through props", () => {
  for (const type of STORY3D_SCENE_PROP_TYPES) {
    const prop = { id: `t-${type}`, propType: type, x: 0, z: 0, rotationDeg: 0, scale: 1 };
    const obs = getCustomPropObstacles([prop]);
    const surf = resolveCustomPropSurface([prop], 0, 0);
    assert.ok(
      obs.length > 0 || surf !== null,
      `Prop ${type} must have either solid collision or a walkable surface`
    );
  }
});

test("houses/shops/trees block actors cleanly and arched bridges elevate actors while protecting railings", () => {
  const house = { id: "h1", propType: "house_modern" as const, x: 2, z: 0, rotationDeg: 0, scale: 1 };
  const pushed = pushOutOfCustomProps([house], 2, 0, 0.36);
  assert.equal(pushed.collided, true);
  assert.equal(pushed.obstacleLabelKm, "ផ្ទះទំនើប");
  // Actor must be strictly outside the entire house footprint even when starting dead-center
  assert.ok(Math.hypot(pushed.x - house.x, pushed.z - house.z) > 1.3);

  // Rotated shop at 45° must also push cleanly outside
  const shop = { id: "s1", propType: "shop_cafe" as const, x: -3, z: 1, rotationDeg: 45, scale: 1.2 };
  const shopPush = pushOutOfCustomProps([shop], -3, 1, 0.36);
  assert.equal(shopPush.collided, true);
  assert.equal(shopPush.obstacleLabelKm, "ហាងកាហ្វេ");
  assert.ok(Math.hypot(shopPush.x - shop.x, shopPush.z - shop.z) > 1.4);

  // Rotated Japanese bridge: center deck climbs higher than bridge ends, railings remain solid
  const bridge = { id: "b1", propType: "bridge_red_jp" as const, x: 0, z: 0, rotationDeg: 90, scale: 1 };
  const endSurf = resolveCustomPropSurface([bridge], 0, 1.8);
  const midSurf = resolveCustomPropSurface([bridge], 0, 0);
  assert.ok(endSurf !== null && midSurf !== null);
  assert.ok(midSurf.groundY > endSurf.groundY + 0.4, "Bridge center arch must be higher than end lip");

  // Walking along center of rotated bridge stays unblocked by railings
  const centerWalk = pushOutOfCustomProps([bridge], 0, 0, 0.36);
  assert.equal(centerWalk.collided, false);

  // Touching bridge side railing pushes back onto deck / outside
  const railHit = pushOutOfCustomProps([bridge], 0.78, 0, 0.36);
  assert.equal(railHit.collided, true);
  assert.equal(railHit.obstacleLabelKm, "ស្ពានក្រហមជប៉ុន");
});

test("walk-in shops open by default, allow actors through doorways onto interior floor, keep walls/counter solid, and block when closed", () => {
  const cafe = createStory3DSceneProp("shop_cafe", []);
  cafe.x = 0;
  cafe.z = 0;
  cafe.rotationDeg = 0;
  cafe.scale = 1;
  assert.equal(cafe.doorOpen, true, "Newly created shops should open by default so vendor is visible");

  // Passing through the open doorway (x=-0.47, z=0.80) and standing inside front room (x=-0.3, z=0.35) succeeds!
  const doorwayPass = pushOutOfCustomProps([cafe], -0.47, 0.8, 0.36);
  assert.equal(doorwayPass.collided, false);
  const insideStand = pushOutOfCustomProps([cafe], -0.3, 0.35, 0.36);
  assert.equal(insideStand.collided, false);

  // Standing inside steps cleanly onto the raised interior floor (0.16m)
  const insideFloor = resolveCustomPropSurface([cafe], -0.3, 0.35);
  assert.ok(insideFloor !== null && Math.abs(insideFloor.groundY - 0.16) < 0.001);

  // Counter & vendor area behind (z=-0.55) remains solid so customers cannot clip through vendor
  const vendorHit = pushOutOfCustomProps([cafe], 0.18, -0.55, 0.36);
  assert.equal(vendorHit.collided, true);

  // Side walls remain solid
  const sideWallHit = pushOutOfCustomProps([cafe], -1.14, 0.35, 0.36);
  assert.equal(sideWallHit.collided, true);

  // Closing the door blocks the exact same doorway and interior completely
  const closedCafe = { ...cafe, doorOpen: undefined };
  const closedDoorHit = pushOutOfCustomProps([closedCafe], -0.47, 0.8, 0.36);
  assert.equal(closedDoorHit.collided, true);
  assert.equal(resolveCustomPropSurface([closedCafe], -0.3, 0.35), null);

  // Prompt mentions open door and shopkeeper when open
  const promptOpen = describeScenePropsPromptEn([cafe]);
  assert.ok(promptOpen.includes("open door and friendly shopkeeper serving inside"));

  // Round-trip preserves doorOpen: true across serialize/parse
  const proj = createDefaultStory3DProject();
  proj.scenes[0].props = [cafe, createStory3DSceneProp("shop_ramen", [cafe])];
  const parsed = parseStory3DProject(serializeStory3DProject(proj));
  assert.equal(parsed?.scenes[0].props?.[0].doorOpen, true);
  assert.equal(parsed?.scenes[0].props?.[1].doorOpen, true);
});

test("all 14 traditional & modern houses support auto open/close doors, walkable bedrooms, raised floor overrides, and closed-door collision", () => {
  const houseTypes = getScenePropsByCategory("house");
  assert.equal(houseTypes.length, 14);

  let traditionalCount = 0;
  let modernCount = 0;
  let fullStairCount = 0;

  for (const type of houseTypes) {
    assert.equal(isHousePropType(type), true);
    assert.equal(hasDoorPropType(type), true);
    assert.equal(isAutoDoorPropType(type), true);

    const hSpec = getHouseSpec(type);
    assert.ok(hSpec, `Missing HouseRoleSpec for ${type}`);
    assert.ok(hSpec.enterLinesKm.length >= 1);
    assert.ok(hSpec.exitLinesKm.length >= 1);
    if (hSpec.styleGroup === "traditional") traditionalCount += 1;
    if (hSpec.styleGroup === "modern") modernCount += 1;
    if (hSpec.hasFullStairs) fullStairCount += 1;

    const closedHouse = { id: `h-${type}`, propType: type, x: 0, z: 0, rotationDeg: 0, scale: 1 };
    const [targetClosed] = getHouseInteractionTargets([closedHouse]);
    assert.ok(targetClosed, `Expected house interaction target for ${type}`);
    assert.equal(targetClosed.isOpen, false);

    // Closed house blocks actors at bed center and has no active interior floor hit
    const blocked = pushOutOfCustomProps([closedHouse], targetClosed.bedX, targetClosed.bedZ, 0.36);
    assert.equal(blocked.collided, true, `${type} must block actors when door is closed`);
    if (targetClosed.bedY > 0) {
      assert.equal(resolveCustomPropSurface([closedHouse], targetClosed.bedX, targetClosed.bedZ), null);
    }

    // Automatic door sensor: closes when empty, opens when approaching, holds closed for sleeping houses
    assert.equal(resolveShopAutoDoorOverrides([closedHouse], []).get(closedHouse.id), false);
    const approachX =
      targetClosed.hasStairs && targetClosed.stairBottomX !== undefined
        ? targetClosed.stairBottomX
        : targetClosed.doorOutsideX;
    const approachZ =
      targetClosed.hasStairs && targetClosed.stairBottomZ !== undefined
        ? targetClosed.stairBottomZ
        : targetClosed.doorOutsideZ;
    const nearOpen = resolveShopAutoDoorOverrides([closedHouse], [{ x: approachX, z: approachZ, radius: 0.35 }]);
    assert.equal(nearOpen.get(closedHouse.id), true, `${type} should auto-open when a character approaches`);

    const sleepingClosed = resolveShopAutoDoorOverrides(
      [closedHouse],
      [{ x: approachX, z: approachZ, radius: 0.35 }],
      undefined,
      nearOpen,
      new Set([closedHouse.id])
    );
    assert.equal(sleepingClosed.get(closedHouse.id), false, `${type} should keep door closed while sleeping inside`);

    // Open house (via doorOpen OR runtime doorOverrides) allows standing at doorway/bed and exposes floor height
    const openOverride = new Map<string, boolean>([[closedHouse.id, true]]);
    const [targetOpen] = getHouseInteractionTargets([closedHouse], openOverride);
    assert.equal(targetOpen.isOpen, true);

    const passDoor = pushOutOfCustomProps([closedHouse], targetOpen.doorOutsideX, targetOpen.doorOutsideZ, 0.36, openOverride);
    assert.equal(passDoor.collided, false, `${type} doorway should be clear when open`);

    const openObstacles = getCustomPropObstacles([closedHouse], openOverride);
    assert.ok(openObstacles.length > 0, `${type} walls should still provide collision when open`);

    if (targetOpen.bedY > 0) {
      const floorHit = resolveCustomPropSurface([closedHouse], targetOpen.bedX, targetOpen.bedZ, openOverride);
      assert.ok(
        floorHit !== null && Math.abs(floorHit.groundY - targetOpen.bedY) < 0.001,
        `${type} should support floor height ${targetOpen.bedY} when open`
      );
    }

    // Prompt reflects open front door & cozy bed when doorOpen is persisted true
    const openPrompt = describeScenePropsPromptEn([{ ...closedHouse, doorOpen: true }]);
    assert.ok(openPrompt.includes("open front door revealing a cozy bed inside"));
  }

  assert.equal(traditionalCount, 7);
  assert.equal(modernCount, 7);
  assert.equal(fullStairCount, 5);
});

test("all 5 full-staircase houses expose walkable sloped stairs and complete visit climb-up/enter/exit/climb-down lifecycle", () => {
  const fullStairTypes = [
    "house_khmer_stilt",
    "house_khmer_roong_doeung",
    "house_khmer_kantaing",
    "house_tropical_modern",
    "house_duplex_loft",
  ] as const;

  const bounds = { minX: -6, maxX: 6, minZ: -6, maxZ: 6 };

  for (const type of fullStairTypes) {
    const house = { id: `stair-${type}`, propType: type, x: 0, z: 0, rotationDeg: 0, scale: 1 };
    const [target] = getHouseInteractionTargets([house]);
    assert.equal(target.hasStairs, true, `${type} must expose stairs`);
    assert.ok(target.stairBottomX !== undefined && target.stairBottomZ !== undefined);
    assert.ok(target.stairTopX !== undefined && target.stairTopZ !== undefined);
    assert.ok(target.stairTopY !== undefined && target.stairTopY > 0.8);

    const botClear = pushOutOfCustomProps([house], target.stairBottomX!, target.stairBottomZ!, 0.25);
    const midHit = resolveCustomPropSurface(
      [house],
      (target.stairBottomX! + target.stairTopX!) * 0.5,
      (target.stairBottomZ! + target.stairTopZ!) * 0.5
    );
    const verandaHit = resolveCustomPropSurface([house], target.stairTopX!, target.stairTopZ!);
    assert.equal(botClear.collided, false, `${type} stair approach point must be unobstructed`);
    assert.ok(midHit !== null && midHit.groundY > 0.15 && midHit.groundY < target.stairTopY!, `${type} mid-stair must slope upward`);
    assert.ok(verandaHit !== null && Math.abs(verandaHit.groundY - target.stairTopY!) < 0.05, `${type} veranda must match stair top height`);

    // On-demand visit lifecycle: to_door -> climb_up -> open_enter -> sleeping -> open_exit -> climb_down -> farewell_stroll
    const rt = createSocialActorRuntime(`v-${type}`, target.stairBottomX!, target.stairBottomZ! + 1.2, Math.PI, 0, "apsara_main");
    const runtimes = new Map([[rt.id, rt]]);
    assert.equal(beginHouseSleepTrip(rt, [target], house.id, "visit"), true);
    assert.equal(rt.houseVisitOnly, true);

    let sawClimbUp = false;
    let sawEnterOpen = false;
    let sawRest = false;
    let sawExitOpen = false;
    let sawClimbDown = false;
    let completed = false;
    for (let step = 0; step < 520; step += 1) {
      stepSocialActorBehavior({
        rt,
        allRuntimes: runtimes,
        peers: [{ id: rt.id, kind: "doll", x: rt.x, z: rt.z, radius: 0.3, isAvailable: true }],
        ownRadius: 0.3,
        dt: 0.05,
        wallTimeSec: step * 0.05,
        bounds,
        houses: [target],
        isDoll: true,
      });
      if (rt.phase === "house_walk" && rt.houseStage === "climb_up") sawClimbUp = true;
      if (rt.phase === "house_walk" && rt.houseStage === "open_enter" && rt.wantHouseDoorOpen === true) sawEnterOpen = true;
      if (rt.phase === "house_sleep" && rt.houseStage === "sleeping") sawRest = true;
      if (rt.phase === "house_sleep" && rt.houseStage === "open_exit" && rt.wantHouseDoorOpen === true) sawExitOpen = true;
      if (rt.phase === "house_sleep" && rt.houseStage === "climb_down") sawClimbDown = true;
      if (sawClimbDown && rt.phase === "farewell_stroll") {
        completed = true;
        break;
      }
    }
    assert.equal(sawClimbUp, true, `${type}: expected climb_up`);
    assert.equal(sawEnterOpen, true, `${type}: expected open_enter with open door`);
    assert.equal(sawRest, true, `${type}: expected brief rest inside`);
    assert.equal(sawExitOpen, true, `${type}: expected open_exit with open door`);
    assert.equal(sawClimbDown, true, `${type}: expected climb_down`);
    assert.equal(completed, true, `${type}: expected visit cycle to complete`);
    assert.equal(rt.houseVisitOnly, false);
  }
});

test("house_khmer_stilt exposes continuous walkable stairs and veranda even when door is closed", () => {
  const stilt = {
    id: "stilt-stairs-1",
    propType: "house_khmer_stilt" as const,
    x: 0,
    z: 0,
    rotationDeg: 0,
    scale: 1,
    doorOpen: false,
  };
  const [target] = getHouseInteractionTargets([stilt]);
  assert.equal(target.hasStairs, true);
  assert.ok(target.stairBottomX !== undefined && target.stairBottomZ !== undefined);
  assert.ok(target.stairTopX !== undefined && target.stairTopZ !== undefined);
  assert.ok(target.stairTopY !== undefined && Math.abs(target.stairTopY - 1.12) < 0.01);

  // Bottom of stair is ground-level
  const botHit = resolveCustomPropSurface([stilt], 0.8, 2.02);
  assert.ok(botHit !== null && botHit.surfaceKind === "stair" && botHit.groundY < 0.05);

  // Mid-stair is smoothly halfway up (~0.56)
  const midHit = resolveCustomPropSurface([stilt], 0.8, (2.02 + 1.195) * 0.5);
  assert.ok(midHit !== null && midHit.surfaceKind === "stair");
  assert.ok(Math.abs(midHit.groundY - 0.56) < 0.03, `Expected ~0.56 mid-stair height, got ${midHit.groundY}`);

  // Top edge & veranda landing sit cleanly at 1.12
  const topHit = resolveCustomPropSurface([stilt], 0.8, 1.195);
  assert.ok(topHit !== null && Math.abs(topHit.groundY - 1.12) < 0.02);
  const verandaHit = resolveCustomPropSurface([stilt], target.stairTopX!, target.stairTopZ!);
  assert.ok(verandaHit !== null && verandaHit.surfaceKind === "veranda" && Math.abs(verandaHit.groundY - 1.12) < 0.02);
});

test("all 16 shop types auto-open when characters walk past or buy inside, and auto-close when empty", () => {
  const shopTypes = getScenePropsByCategory("shop");
  assert.equal(shopTypes.length, 16);

  for (const type of shopTypes) {
    const shop = {
      id: `auto-${type}`,
      propType: type,
      x: 0,
      z: 0,
      rotationDeg: 0,
      scale: 1,
      doorOpen: true,
    };

    // No characters nearby -> closes automatically even if static prop.doorOpen is true
    const emptyState = resolveShopAutoDoorOverrides([shop], []);
    assert.equal(emptyState.get(shop.id), false, `${type} should close when no character is nearby`);

    // Far away character -> stays closed
    const farState = resolveShopAutoDoorOverrides([shop], [{ x: 6, z: 6, radius: 0.35 }]);
    assert.equal(farState.get(shop.id), false, `${type} should stay closed for distant characters`);

    // Character walking past right in front of the shop -> opens automatically
    const passingState = resolveShopAutoDoorOverrides([shop], [{ x: 0, z: 2.2, radius: 0.35 }]);
    assert.equal(passingState.get(shop.id), true, `${type} should open when a character walks past`);

    // Hysteresis keeps the door open right at the outer edge when previously open
    const edgeOpen = resolveShopAutoDoorOverrides(
      [shop],
      [{ x: 0, z: 3.1, radius: 0.25 }],
      undefined,
      passingState
    );
    assert.equal(edgeOpen.get(shop.id), true, `${type} should hold open within hysteresis band`);

    // Character walks far past -> closes again smoothly
    const leftState = resolveShopAutoDoorOverrides(
      [shop],
      [{ x: 0, z: 4.5, radius: 0.25 }],
      undefined,
      edgeOpen
    );
    assert.equal(leftState.get(shop.id), false, `${type} should close after character walks away`);

    // Active buyer stays open regardless of slight position jitter
    const buyerState = resolveShopAutoDoorOverrides([shop], [], new Set([shop.id]));
    assert.equal(buyerState.get(shop.id), true, `${type} should remain open for active buyers`);
  }

  // Rotated & scaled shop transforms character coordinates into local space accurately
  const rotatedShop = {
    id: "auto-cafe-rot",
    propType: "shop_cafe" as const,
    x: 4,
    z: -2,
    rotationDeg: 90,
    scale: 1.5,
    doorOpen: false,
  };
  // Local (0, +2.0) rotated +90 deg and scaled 1.5x -> world (+3.0 + 4, 0 - 2) = (7.0, -2.0)
  const frontRot = resolveShopAutoDoorOverrides([rotatedShop], [{ x: 7.0, z: -2.0, radius: 0.35 }]);
  assert.equal(frontRot.get(rotatedShop.id), true);
  // Behind rotated shop: world (1.0, -2.0) -> local (0, -2.0) -> stays closed
  const backRot = resolveShopAutoDoorOverrides([rotatedShop], [{ x: 1.0, z: -2.0, radius: 0.35 }]);
  assert.equal(backRot.get(rotatedShop.id), false);

  // Floating decorative shop (> 1.8m high) is skipped
  const floatingShop = { ...rotatedShop, id: "auto-float", y: 2.5 };
  assert.equal(resolveShopAutoDoorOverrides([floatingShop], [{ x: 4, z: -2 }]).has("auto-float"), false);
});

test("fences block actors cleanly, open archways stay walk-through, and hinged house gates auto-open from both sides", () => {
  const fences = [
    "fence_khmer_wood",
    "fence_bamboo",
    "fence_brick_wall",
    "fence_modern_iron",
  ] as const;

  for (const type of fences) {
    const fence = { id: `f-${type}`, propType: type, x: 0, z: 0, rotationDeg: 0, scale: 1 };
    const hit = pushOutOfCustomProps([fence], 0, 0, 0.36);
    assert.equal(hit.collided, true, `${type} must block characters from walking through`);
  }

  // Open archways always keep pillars solid and center opening walkable
  for (const type of ["gate_garden_arch", "gate_japanese_torii"] as const) {
    const arch = { id: `a-${type}`, propType: type, x: 0, z: 0, rotationDeg: 0, scale: 1 };
    assert.equal(pushOutOfCustomProps([arch], 0, 0, 0.36).collided, false, `${type} center must be walk-through`);
    assert.equal(pushOutOfCustomProps([arch], -1.04, 0, 0.36).collided, true, `${type} left pillar must be solid`);
    assert.equal(pushOutOfCustomProps([arch], 1.04, 0, 0.36).collided, true, `${type} right pillar must be solid`);
  }

  // Hinged house gates auto-open when approached from front OR back, and close when empty
  for (const type of ["gate_khmer_arch", "gate_iron_pillar"] as const) {
    assert.equal(hasDoorPropType(type), true);
    const gate = { id: `g-${type}`, propType: type, x: 0, z: 0, rotationDeg: 0, scale: 1, doorOpen: false };
    assert.equal(resolveShopAutoDoorOverrides([gate], []).get(gate.id), false);

    const frontOpen = resolveShopAutoDoorOverrides([gate], [{ x: 0, z: 1.5, radius: 0.35 }]);
    assert.equal(frontOpen.get(gate.id), true, `${type} should auto-open from street side (+Z)`);

    const backOpen = resolveShopAutoDoorOverrides([gate], [{ x: 0, z: -1.5, radius: 0.35 }]);
    assert.equal(backOpen.get(gate.id), true, `${type} should auto-open from house yard side (-Z)`);

    // Center opening is clear when open, pillars stay solid
    assert.equal(pushOutOfCustomProps([gate], 0, 0, 0.36, frontOpen).collided, false);
    assert.equal(pushOutOfCustomProps([gate], -1.06, 0, 0.36, frontOpen).collided, true);

    // Closed gate blocks center
    assert.equal(pushOutOfCustomProps([gate], 0, 0, 0.36).collided, true);
  }
});

test("all 14 fruit trees expose valid specs, non-colliding stand points, and pick-and-eat lifecycle", () => {
  const fruitTypes = getScenePropsByCategory("fruit_tree");
  assert.equal(fruitTypes.length, 14);

  for (const type of fruitTypes) {
    assert.equal(isFruitTreePropType(type), true);
    const spec = getFruitTreeSpec(type);
    assert.ok(spec, `Missing FruitTreeSpec for ${type}`);
    assert.ok(spec.fruitNameKm.length > 0);
    assert.ok(spec.fruitCount >= 4);
    assert.ok(spec.pickLinesKm.length >= 1);
    assert.ok(spec.eatLinesKm.length >= 1);

    const prop = { id: `ft-${type}`, propType: type, x: 1.5, z: -1.0, rotationDeg: 0, scale: 1 };
    const [target] = getFruitTreeInteractionTargets([prop], undefined, 0, 0);
    assert.ok(target);
    assert.equal(target.availableCount, spec.fruitCount);
    const standHit = pushOutOfCustomProps([prop], target.standX, target.standZ, 0.28);
    assert.equal(standHit.collided, false, `Stand point for ${type} must sit outside trunk collision`);
  }

  // Full walk -> pick -> eat -> idle_look cycle increases fruitPickedSeq and refills energy
  const mango = { id: "mango-1", propType: "fruit_mango" as const, x: 2.0, z: 0, rotationDeg: 0, scale: 1 };
  const avail = new Map<string, number>([["mango-1", 3]]);
  const targets = getFruitTreeInteractionTargets([mango], avail);
  const rt = createSocialActorRuntime("a1", 0, 0, 0, 0, "apsara_main");
  rt.energy = 35;
  const runtimes = new Map([[rt.id, rt]]);
  const bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };

  const started = beginFruitPickTrip(rt, targets, bounds, "mango-1");
  assert.equal(started, true);
  assert.equal(rt.phase, "fruit_walk");

  const startEnergy = rt.energy;
  let sawPick = false;
  let sawEat = false;
  let sawHeldFruit = false;
  let returnedIdle = false;
  for (let step = 0; step < 360; step += 1) {
    stepSocialActorBehavior({
      rt,
      allRuntimes: runtimes,
      peers: [{ id: rt.id, kind: "doll", x: rt.x, z: rt.z, radius: 0.3, isAvailable: true }],
      ownRadius: 0.3,
      dt: 0.05,
      wallTimeSec: step * 0.05,
      bounds,
      fruitTrees: targets,
      isDoll: true,
    });
    const curPhase: string = rt.phase;
    if (curPhase === "fruit_pick") sawPick = true;
    if (curPhase === "fruit_eat") {
      sawEat = true;
      if (rt.heldFruitPropType === "fruit_mango") sawHeldFruit = true;
    }
    if (sawEat && curPhase === "idle_look") {
      returnedIdle = true;
      break;
    }
  }

  assert.equal(sawPick, true, "Expected actor to enter fruit_pick");
  assert.equal(sawEat, true, "Expected actor to enter fruit_eat");
  assert.equal(sawHeldFruit, true, "Expected actor to hold fruit_mango while eating");
  assert.equal(returnedIdle, true, "Expected actor to return to idle_look after eating");
  assert.equal(rt.fruitPickedSeq, 1, "Expected exactly 1 fruit pick committed");
  assert.equal(rt.heldFruitPropType, null, "Expected held fruit cleared after eating");
  assert.ok(rt.energy > startEnergy + 15, "Expected eating fruit to noticeably refill energy");
});

test("all 14 edible fruit-bearing plants expose pick-and-eat specs, non-colliding stand points, and low/high pick lifecycles", () => {
  const ediblePlantTypes = [
    "plant_watermelon",
    "plant_cantaloupe",
    "plant_pineapple",
    "plant_tomato",
    "plant_chili",
    "plant_eggplant",
    "plant_cucumber",
    "plant_pumpkin",
    "plant_grape",
    "plant_passionfruit",
    "plant_blueberry",
    "plant_corn",
    "plant_bell_pepper",
    "plant_winter_melon",
  ] as const;

  for (const type of ediblePlantTypes) {
    assert.equal(STORY3D_SCENE_PROP_CATALOG[type].category, "plant");
    assert.equal(isFruitTreePropType(type), true, `${type} must be pickable via isFruitTreePropType`);
    const spec = getFruitTreeSpec(type);
    assert.ok(spec, `Missing spec for ${type}`);
    assert.ok(spec.fruitNameKm.trim().length > 0);
    assert.ok(spec.fruitCount >= 6);
    assert.ok(spec.pickLinesKm.length >= 1);
    assert.ok(spec.eatLinesKm.length >= 1);

    const prop = { id: `ep-${type}`, propType: type, x: 1.5, z: -1.0, rotationDeg: 0, scale: 1 };
    const [diagTarget] = getFruitTreeInteractionTargets([prop], undefined, 0, 0);
    assert.ok(diagTarget);
    assert.equal(pushOutOfCustomProps([prop], diagTarget.standX, diagTarget.standZ, 0.28).collided, false, `${type} diagonal stand point must be clear`);
    const [frontTarget] = getFruitTreeInteractionTargets([prop], undefined, 1.5, 2.0);
    assert.equal(pushOutOfCustomProps([prop], frontTarget.standX, frontTarget.standZ, 0.28).collided, false, `${type} front stand point must be clear`);
  }

  // Test low-pick ground watermelon AND high-pick grapevine trellis full walk -> pick -> eat -> idle_look lifecycles
  const bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };
  for (const pickType of ["plant_watermelon", "plant_grape"] as const) {
    const prop = { id: `run-${pickType}`, propType: pickType, x: 2.0, z: 0, rotationDeg: 0, scale: 1 };
    const avail = new Map<string, number>([[prop.id, 4]]);
    const targets = getFruitTreeInteractionTargets([prop], avail, 0, 0);
    const rt = createSocialActorRuntime(`a-${pickType}`, 0, 0, 0, 0, "apsara_main");
    rt.energy = 32;
    const runtimes = new Map([[rt.id, rt]]);
    assert.equal(beginFruitPickTrip(rt, targets, bounds, prop.id), true);

    let sawPick = false;
    let sawEat = false;
    let sawHeld = false;
    let sawLowBend = false;
    let returnedIdle = false;
    for (let step = 0; step < 400; step += 1) {
      stepSocialActorBehavior({
        rt,
        allRuntimes: runtimes,
        peers: [{ id: rt.id, kind: "doll", x: rt.x, z: rt.z, radius: 0.3, isAvailable: true }],
        ownRadius: 0.3,
        dt: 0.05,
        wallTimeSec: step * 0.05,
        bounds,
        fruitTrees: targets,
        isDoll: true,
      });
      if (rt.phase === "fruit_pick") {
        sawPick = true;
        if (rt.fruitLowPickAmount > 0.1) sawLowBend = true;
      }
      if (rt.phase === "fruit_eat") {
        sawEat = true;
        if (rt.heldFruitPropType === pickType) sawHeld = true;
      }
      if (sawEat && rt.phase === "idle_look") {
        returnedIdle = true;
        break;
      }
    }
    assert.equal(sawPick, true, `${pickType} expected fruit_pick`);
    assert.equal(sawEat, true, `${pickType} expected fruit_eat`);
    assert.equal(sawHeld, true, `${pickType} expected heldFruitPropType === ${pickType}`);
    assert.equal(returnedIdle, true, `${pickType} expected return to idle_look`);
    assert.equal(rt.fruitPickedSeq, 1);
    if (pickType === "plant_watermelon") {
      assert.equal(sawLowBend, true, "Expected actor to bend down when picking ground watermelon");
    }
  }
});

test("all 14 vegetable plants expose pick-and-eat specs, non-colliding stand points, and low/high pick lifecycles", () => {
  const vegTypes = [
    "veg_cabbage",
    "veg_bok_choy",
    "veg_morning_glory",
    "veg_lettuce",
    "veg_broccoli",
    "veg_cauliflower",
    "veg_carrot",
    "veg_radish",
    "veg_onion",
    "veg_yardlong_bean",
    "veg_bitter_melon",
    "veg_sponge_gourd",
    "veg_okra",
    "veg_taro",
  ] as const;

  for (const type of vegTypes) {
    assert.equal(STORY3D_SCENE_PROP_CATALOG[type].category, "plant");
    assert.equal(isFruitTreePropType(type), true, `${type} must be pickable via isFruitTreePropType`);
    const spec = getFruitTreeSpec(type);
    assert.ok(spec, `Missing spec for ${type}`);
    assert.ok(spec.fruitNameKm.trim().length > 0);
    assert.ok(spec.fruitCount >= 6);
    assert.ok(spec.pickLinesKm.length >= 1);
    assert.ok(spec.eatLinesKm.length >= 1);

    const prop = { id: `vg-${type}`, propType: type, x: 1.5, z: -1.0, rotationDeg: 0, scale: 1 };
    const [diagTarget] = getFruitTreeInteractionTargets([prop], undefined, 0, 0);
    assert.ok(diagTarget);
    assert.equal(pushOutOfCustomProps([prop], diagTarget.standX, diagTarget.standZ, 0.28).collided, false, `${type} diagonal stand point must be clear`);
    const [frontTarget] = getFruitTreeInteractionTargets([prop], undefined, 1.5, 2.0);
    assert.equal(pushOutOfCustomProps([prop], frontTarget.standX, frontTarget.standZ, 0.28).collided, false, `${type} front stand point must be clear`);
  }

  // Test low-pick carrot bed AND high-pick yardlong bean trellis full walk -> pick -> eat -> idle_look lifecycles
  const bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };
  for (const pickType of ["veg_carrot", "veg_yardlong_bean"] as const) {
    const prop = { id: `run-${pickType}`, propType: pickType, x: 2.0, z: 0, rotationDeg: 0, scale: 1 };
    const avail = new Map<string, number>([[prop.id, 4]]);
    const targets = getFruitTreeInteractionTargets([prop], avail, 0, 0);
    const rt = createSocialActorRuntime(`a-${pickType}`, 0, 0, 0, 0, "apsara_main");
    rt.energy = 32;
    const runtimes = new Map([[rt.id, rt]]);
    assert.equal(beginFruitPickTrip(rt, targets, bounds, prop.id), true);

    let sawPick = false;
    let sawEat = false;
    let sawHeld = false;
    let sawLowBend = false;
    let returnedIdle = false;
    for (let step = 0; step < 400; step += 1) {
      stepSocialActorBehavior({
        rt,
        allRuntimes: runtimes,
        peers: [{ id: rt.id, kind: "doll", x: rt.x, z: rt.z, radius: 0.3, isAvailable: true }],
        ownRadius: 0.3,
        dt: 0.05,
        wallTimeSec: step * 0.05,
        bounds,
        fruitTrees: targets,
        isDoll: true,
      });
      if (rt.phase === "fruit_pick") {
        sawPick = true;
        if (rt.fruitLowPickAmount > 0.1) sawLowBend = true;
      }
      if (rt.phase === "fruit_eat") {
        sawEat = true;
        if (rt.heldFruitPropType === pickType) sawHeld = true;
      }
      if (sawEat && rt.phase === "idle_look") {
        returnedIdle = true;
        break;
      }
    }
    assert.equal(sawPick, true, `${pickType} expected fruit_pick`);
    assert.equal(sawEat, true, `${pickType} expected fruit_eat`);
    assert.equal(sawHeld, true, `${pickType} expected heldFruitPropType === ${pickType}`);
    assert.equal(returnedIdle, true, `${pickType} expected return to idle_look`);
    assert.equal(rt.fruitPickedSeq, 1);
    if (pickType === "veg_carrot") {
      assert.equal(sawLowBend, true, "Expected actor to bend down when picking carrots");
    }
  }
});

test("all 16 shops expose specs, seller targets, and support buying (with carried bag) and selling lifecycles", () => {
  const shopTypes = getScenePropsByCategory("shop");
  assert.equal(shopTypes.length, 16);

  for (const type of shopTypes) {
    assert.equal(isShopPropType(type), true);
    const spec = getShopSpec(type);
    assert.ok(spec, `Missing ShopRoleSpec for ${type}`);
    assert.ok(spec.itemNameKm.trim().length > 0);
    assert.ok(spec.buyLinesKm.length >= 1);
    assert.ok(spec.sellLinesKm.length >= 1);

    const shop = createStory3DSceneProp(type, []);
    shop.x = 0;
    shop.z = 0;
    shop.rotationDeg = 0;
    shop.scale = 1;
    const [target] = getShopInteractionTargets([shop]);
    assert.ok(target);
    assert.ok(target.sellerX !== undefined && target.sellerZ !== undefined && target.sellerFaceYaw !== undefined);
    assert.equal(target.itemNameKm, spec.itemNameKm);
  }

  const bounds = { minX: -6, maxX: 6, minZ: -6, maxZ: 6 };
  const shopProp = { id: "shop-buy-1", propType: "shop_clothing" as const, x: 0, z: 0, rotationDeg: 0, scale: 1, doorOpen: true };
  const targets = getShopInteractionTargets([shopProp]).map((s) => ({ ...s, isOpen: true }));

  // Buying lifecycle: shop_walk -> shop_buy (receives bag) -> farewell_stroll (carries bag)
  const buyer = createSocialActorRuntime("buyer1", 0, 2.5, Math.PI, 0, "apsara_main");
  const buyerMap = new Map([[buyer.id, buyer]]);
  assert.equal(beginShopTrip(buyer, targets, bounds, shopProp.id), true);
  assert.equal(buyer.phase, "shop_walk");

  let sawBuy = false;
  let sawBagWhileLeaving = false;
  for (let step = 0; step < 340; step += 1) {
    stepSocialActorBehavior({
      rt: buyer,
      allRuntimes: buyerMap,
      peers: [{ id: buyer.id, kind: "doll", x: buyer.x, z: buyer.z, radius: 0.3, isAvailable: true }],
      ownRadius: 0.3,
      dt: 0.05,
      wallTimeSec: step * 0.05,
      bounds,
      shops: targets,
      isDoll: true,
    });
    const curPhase: string = buyer.phase;
    if (curPhase === "shop_buy") sawBuy = true;
    if (sawBuy && curPhase === "farewell_stroll" && buyer.heldShopItemPropType === "shop_clothing") {
      sawBagWhileLeaving = true;
      break;
    }
  }
  assert.equal(sawBuy, true, "Expected buyer to enter shop_buy");
  assert.equal(sawBagWhileLeaving, true, "Expected buyer to carry shopping bag when exiting");

  // Selling lifecycle: shop_sell_walk -> shop_sell -> idle_look
  const seller = createSocialActorRuntime("seller1", 0, 2.4, Math.PI, 1, "apsara_main");
  const sellerMap = new Map([[seller.id, seller]]);
  assert.equal(beginShopSellTrip(seller, targets, bounds, shopProp.id), true);
  assert.equal(seller.phase, "shop_sell_walk");

  let sawSell = false;
  let returnedIdle = false;
  for (let step = 0; step < 380; step += 1) {
    stepSocialActorBehavior({
      rt: seller,
      allRuntimes: sellerMap,
      peers: [{ id: seller.id, kind: "doll", x: seller.x, z: seller.z, radius: 0.3, isAvailable: true }],
      ownRadius: 0.3,
      dt: 0.05,
      wallTimeSec: step * 0.05,
      bounds,
      shops: targets,
      isDoll: true,
    });
    const curPhase: string = seller.phase;
    if (curPhase === "shop_sell") sawSell = true;
    if (sawSell && curPhase === "idle_look") {
      returnedIdle = true;
      break;
    }
  }
  assert.equal(sawSell, true, "Expected seller to enter shop_sell");
  assert.equal(returnedIdle, true, "Expected seller to return to idle_look after tending the shop");
});

test("all 16 cooking meat items & BBQ grill expose specs, cooking stations, and non-colliding stand points", () => {
  const meatTypes = getScenePropsByCategory("meat");
  assert.equal(meatTypes.length, 16);
  assert.equal(STORY3D_SCENE_PROP_CATALOG.kitchen_bbq_grill.category, "kitchen");
  assert.equal(isCookingStationPropType("kitchen_bbq_grill"), true);
  assert.equal(isCookingStationPropType("kitchen_stove"), true);
  assert.equal(isCookingStationPropType("kitchen_clay_stove"), true);
  assert.equal(isCookingStationPropType("meat_beef"), false);

  for (const type of meatTypes) {
    assert.equal(isMeatPropType(type), true, `${type} must be recognized as meat prop`);
    const spec = getMeatSpec(type);
    assert.ok(spec, `Missing MeatItemSpec for ${type}`);
    assert.ok(spec.rawNameKm.trim().length > 0);
    assert.ok(spec.cookedNameKm.trim().length > 0);
    assert.ok(spec.portionCount >= 4);
    assert.ok(spec.cookDurationSec > 0.5);
    assert.ok(spec.energyRestorePerSec > 0);
    assert.ok(spec.pickLinesKm.length >= 1);
    assert.ok(spec.cookLinesKm.length >= 1);
    assert.ok(spec.eatLinesKm.length >= 1);

    const prop = { id: `m-${type}`, propType: type, x: -1.5, z: 0.5, rotationDeg: 0, scale: 1 };
    const [target] = getMeatInteractionTargets([prop], undefined, 0, 0);
    assert.ok(target);
    assert.equal(target.availableCount, spec.portionCount);
    assert.equal(
      pushOutOfCustomProps([prop], target.standX, target.standZ, 0.28).collided,
      false,
      `${type} stand point must not collide with its platter`
    );
  }

  const grill = { id: "grill-1", propType: "kitchen_bbq_grill" as const, x: 1.8, z: 0.2, rotationDeg: 0, scale: 1 };
  const [station] = getCookingStationTargets([grill]);
  assert.ok(station);
  assert.equal(
    pushOutOfCustomProps([grill], station.standX, station.standZ, 0.28).collided,
    false,
    "BBQ grill stand point must be clear of grill footprint"
  );
});

test("meat cook-and-eat lifecycle works both WITH a BBQ grill and WITHOUT a cooking station", () => {
  const bounds = { minX: -6, maxX: 6, minZ: -6, maxZ: 6 };

  // Case A: WITH a BBQ grill -> meat_walk -> meat_pick -> meat_to_stove -> meat_cook (flips raw->cooked) -> meat_eat -> idle_look
  const meatPropA = { id: "beef-a", propType: "meat_beef" as const, x: -1.6, z: 0, rotationDeg: 0, scale: 1 };
  const grillProp = { id: "grill-a", propType: "kitchen_bbq_grill" as const, x: 1.6, z: 0, rotationDeg: 0, scale: 1 };
  const availA = new Map([[meatPropA.id, 5]]);
  const meatsA = getMeatInteractionTargets([meatPropA], availA, 0, 0);
  const stationsA = getCookingStationTargets([grillProp]);
  const actorA = createSocialActorRuntime("chef-a", 0, 1.8, 0, 0, "apsara_main");
  actorA.energy = 30;
  const runtimesA = new Map([[actorA.id, actorA]]);
  assert.equal(beginMeatCookTrip(actorA, meatsA, stationsA, bounds, meatPropA.id), true);
  assert.equal(actorA.phase, "meat_walk");

  const phasesA = new Set<string>();
  let sawRawHeldA = false;
  let sawCookedHeldA = false;
  let returnedIdleA = false;
  for (let step = 0; step < 520; step += 1) {
    stepSocialActorBehavior({
      rt: actorA,
      allRuntimes: runtimesA,
      peers: [{ id: actorA.id, kind: "doll", x: actorA.x, z: actorA.z, radius: 0.3, isAvailable: true }],
      ownRadius: 0.3,
      dt: 0.05,
      wallTimeSec: step * 0.05,
      bounds,
      meats: meatsA,
      cookingStations: stationsA,
      isDoll: true,
    });
    const phaseA: string = actorA.phase;
    phasesA.add(phaseA);
    if (actorA.heldMeatPropType === "meat_beef" && !actorA.heldMeatCooked) sawRawHeldA = true;
    if (actorA.heldMeatPropType === "meat_beef" && actorA.heldMeatCooked) sawCookedHeldA = true;
    if (phasesA.has("meat_eat") && phaseA === "idle_look") {
      returnedIdleA = true;
      break;
    }
  }
  assert.equal(phasesA.has("meat_pick"), true, "Expected meat_pick");
  assert.equal(phasesA.has("meat_to_stove"), true, "Expected meat_to_stove with BBQ grill");
  assert.equal(phasesA.has("meat_cook"), true, "Expected meat_cook");
  assert.equal(phasesA.has("meat_eat"), true, "Expected meat_eat");
  assert.equal(sawRawHeldA, true, "Expected raw meat held before cooking finishes");
  assert.equal(sawCookedHeldA, true, "Expected meat to flip cooked during cooking/eating");
  assert.equal(returnedIdleA, true, "Expected return to idle_look after eating");
  assert.equal(actorA.meatPickedSeq, 1);
  assert.equal(actorA.heldMeatPropType, null, "Held meat dish should be cleared after eating");
  assert.ok(actorA.energy > 50, `Expected energy to be restored after eating, got ${actorA.energy}`);

  // Case B: WITHOUT a stove -> meat_walk -> meat_pick -> meat_cook (in-place) -> meat_eat -> idle_look
  const shrimpProp = { id: "shrimp-b", propType: "meat_shrimp" as const, x: 1.4, z: 0, rotationDeg: 0, scale: 1 };
  const availB = new Map([[shrimpProp.id, 5]]);
  const meatsB = getMeatInteractionTargets([shrimpProp], availB, 0, 0);
  const actorB = createSocialActorRuntime("chef-b", 0, 0.8, 0, 1, "apsara_main");
  actorB.energy = 25;
  const runtimesB = new Map([[actorB.id, actorB]]);
  assert.equal(beginMeatCookTrip(actorB, meatsB, [], bounds, shrimpProp.id), true);

  const phasesB = new Set<string>();
  let returnedIdleB = false;
  for (let step = 0; step < 520; step += 1) {
    stepSocialActorBehavior({
      rt: actorB,
      allRuntimes: runtimesB,
      peers: [{ id: actorB.id, kind: "doll", x: actorB.x, z: actorB.z, radius: 0.3, isAvailable: true }],
      ownRadius: 0.3,
      dt: 0.05,
      wallTimeSec: step * 0.05,
      bounds,
      meats: meatsB,
      cookingStations: [],
      isDoll: true,
    });
    const phaseB: string = actorB.phase;
    phasesB.add(phaseB);
    if (phasesB.has("meat_eat") && phaseB === "idle_look") {
      returnedIdleB = true;
      break;
    }
  }
  assert.equal(phasesB.has("meat_pick"), true);
  assert.equal(phasesB.has("meat_to_stove"), false, "Should cook in-place without a stove");
  assert.equal(phasesB.has("meat_cook"), true);
  assert.equal(phasesB.has("meat_eat"), true);
  assert.equal(returnedIdleB, true);
  assert.equal(actorB.meatPickedSeq, 1);
  assert.ok(actorB.energy > 45);
});

test("dining catalog exposes 20 dining props plus 6 kitchen dining props with non-colliding seats/stands", () => {
  const diningTypes = getScenePropsByCategory("dining");
  assert.equal(diningTypes.length, 20);
  const specKeys = Object.keys(STORY3D_DINING_SPECS);
  assert.equal(specKeys.length, 26);

  for (const dt of diningTypes) {
    assert.equal(isDiningPropType(dt), true, `Expected ${dt} to be dining prop`);
    const spec = getDiningSpec(dt);
    assert.ok(spec, `Expected spec for ${dt}`);
    const prop = { id: `d-${dt}`, propType: dt, x: 0, z: 0, rotationDeg: 0, scale: 1 };
    const targets = getDiningInteractionTargets([prop], undefined, 2.5, 2.5);
    assert.equal(targets.length, 1);
    const t = targets[0];
    const push = pushOutOfCustomProps([prop], t.standX, t.standZ, 0.25);
    assert.equal(
      push.collided,
      false,
      `Stand/seat point (${t.standX.toFixed(2)}, ${t.standZ.toFixed(2)}) for ${dt} collides with its obstacle`
    );
  }
});

test("beginDiningTrip executes sit-eat meal, drink sipping, and chair resting lifecycles", () => {
  const bounds = { minX: -6, maxX: 6, minZ: -6, maxZ: 6 };

  // Case A: wood dining table set -> dining_walk -> dining_eat (sitting + holding dish + energy restore + stock decrement)
  const tableProp = { id: "tbl-1", propType: "dining_set_wood_khmer" as const, x: 0, z: 0, rotationDeg: 0, scale: 1 };
  const targetsA = getDiningInteractionTargets([tableProp], new Map([[tableProp.id, 4]]), 0, 2.4);
  const actorA = createSocialActorRuntime("diner-a", 0, 2.4, 0, 0, "apsara_main");
  actorA.energy = 30;
  const runtimesA = new Map([[actorA.id, actorA]]);
  assert.equal(beginDiningTrip(actorA, targetsA, bounds, tableProp.id), true);

  let maxSitA = 0;
  let maxEatA = 0;
  let sawHeldA = false;
  let returnedIdleA = false;
  const phasesA = new Set<string>();
  for (let step = 0; step < 360; step += 1) {
    stepSocialActorBehavior({
      rt: actorA,
      allRuntimes: runtimesA,
      peers: [{ id: actorA.id, kind: "doll", x: actorA.x, z: actorA.z, radius: 0.3, isAvailable: true }],
      ownRadius: 0.3,
      dt: 0.05,
      wallTimeSec: step * 0.05,
      bounds,
      dining: targetsA,
      isDoll: true,
    });
    const phaseA: string = actorA.phase;
    phasesA.add(phaseA);
    maxSitA = Math.max(maxSitA, actorA.sitAmount);
    maxEatA = Math.max(maxEatA, actorA.diningEatAmount);
    if (actorA.heldDiningPropType === "dining_set_wood_khmer") sawHeldA = true;
    if (phasesA.has("dining_eat") && phaseA === "idle_look") {
      returnedIdleA = true;
      break;
    }
  }
  assert.equal(phasesA.has("dining_walk"), true);
  assert.equal(phasesA.has("dining_eat"), true);
  assert.equal(sawHeldA, true);
  assert.ok(maxSitA > 0.5, `Expected sitting posture at table, got ${maxSitA}`);
  assert.ok(maxEatA > 0.5, `Expected eating gesture at table, got ${maxEatA}`);
  assert.equal(actorA.diningTakenSeq, 1);
  assert.equal(returnedIdleA, true);
  assert.equal(actorA.heldDiningPropType, null);
  assert.ok(actorA.energy > 50, `Expected energy restore after meal, got ${actorA.energy}`);

  // Case B: drink_pure_water -> dining_walk -> dining_eat (drinking gesture)
  const waterProp = { id: "wat-1", propType: "drink_pure_water" as const, x: 1.2, z: 0, rotationDeg: 0, scale: 1 };
  const targetsB = getDiningInteractionTargets([waterProp], new Map([[waterProp.id, 5]]), 0, 1.0);
  const actorB = createSocialActorRuntime("diner-b", 0, 1.0, 0, 1, "apsara_main");
  actorB.energy = 40;
  const runtimesB = new Map([[actorB.id, actorB]]);
  assert.equal(beginDiningTrip(actorB, targetsB, bounds, waterProp.id), true);
  assert.equal(actorB.diningIsDrink, true);

  let maxDrinkB = 0;
  let returnedIdleB = false;
  const phasesB = new Set<string>();
  for (let step = 0; step < 300; step += 1) {
    stepSocialActorBehavior({
      rt: actorB,
      allRuntimes: runtimesB,
      peers: [{ id: actorB.id, kind: "doll", x: actorB.x, z: actorB.z, radius: 0.3, isAvailable: true }],
      ownRadius: 0.3,
      dt: 0.05,
      wallTimeSec: step * 0.05,
      bounds,
      dining: targetsB,
      isDoll: true,
    });
    const phaseB: string = actorB.phase;
    phasesB.add(phaseB);
    maxDrinkB = Math.max(maxDrinkB, actorB.diningDrinkAmount);
    if (phasesB.has("dining_eat") && phaseB === "idle_look") {
      returnedIdleB = true;
      break;
    }
  }
  assert.ok(maxDrinkB > 0.5, `Expected drinking gesture, got ${maxDrinkB}`);
  assert.equal(actorB.diningTakenSeq, 1);
  assert.equal(returnedIdleB, true);
  assert.ok(actorB.energy > 50, `Expected energy restore after drinking water, got ${actorB.energy}`);

  // Case C: dining_chair_wood -> sits without consuming stock
  const chairProp = { id: "chr-1", propType: "dining_chair_wood" as const, x: 0, z: 0, rotationDeg: 0, scale: 1 };
  const targetsC = getDiningInteractionTargets([chairProp], undefined, 0, 1.2);
  const actorC = createSocialActorRuntime("diner-c", 0, 1.2, 0, 2, "apsara_main");
  const runtimesC = new Map([[actorC.id, actorC]]);
  assert.equal(beginDiningTrip(actorC, targetsC, bounds, chairProp.id), true);
  let maxSitC = 0;
  for (let step = 0; step < 260; step += 1) {
    stepSocialActorBehavior({
      rt: actorC,
      allRuntimes: runtimesC,
      peers: [{ id: actorC.id, kind: "doll", x: actorC.x, z: actorC.z, radius: 0.3, isAvailable: true }],
      ownRadius: 0.3,
      dt: 0.05,
      wallTimeSec: step * 0.05,
      bounds,
      dining: targetsC,
      isDoll: true,
    });
    maxSitC = Math.max(maxSitC, actorC.sitAmount);
    const phaseC: string = actorC.phase;
    if (step > 20 && phaseC === "idle_look") break;
  }
  assert.ok(maxSitC > 0.5, `Expected sitting on chair, got ${maxSitC}`);
  assert.equal(actorC.diningTakenSeq, 0, "Chair should not decrement consumable stock");
});

test("seated dining props expose real seat heights, outward chair yaw, multi-actor seat sharing, and carry food/drink to chairs", () => {
  const bounds = { minX: -6, maxX: 6, minZ: -6, maxZ: 6 };

  // Standalone chairs face outward (+Z => yaw 0) at rotationDeg 0
  for (const chairType of ["dining_chair_wood", "dining_stool_round", "kitchen_dining_chair"] as const) {
    const prop = { id: `chair-${chairType}`, propType: chairType, x: 0, z: 0, rotationDeg: 0, scale: 1 };
    const [target] = getDiningInteractionTargets([prop], undefined, 0, 2);
    assert.ok(target.seats.length >= 1, `${chairType} should expose seats`);
    assert.ok(target.seatY > 0.35, `${chairType} should expose raised seatY, got ${target.seatY}`);
    assert.ok(
      Math.abs(target.faceYaw) < 0.01,
      `${chairType} should face outward (+Z, yaw 0) instead of into backrest, got ${target.faceYaw}`
    );
  }

  // Table sets expose multiple non-overlapping seats with positive seatY
  const tableProp = { id: "share-tbl", propType: "dining_set_wood_khmer" as const, x: 0, z: 0, rotationDeg: 0, scale: 1 };
  const tableTargets = getDiningInteractionTargets([tableProp], new Map([[tableProp.id, 6]]), 0, 2.5);
  assert.equal(tableTargets[0].seats.length, 4);
  assert.equal(tableTargets[0].seatY, 0.46);

  const d1 = createSocialActorRuntime("d1", -0.5, 2.2, 0, 0, "apsara_main");
  const d2 = createSocialActorRuntime("d2", 0.5, 2.2, 0, 1, "apsara_main");
  const sharedMap = new Map([
    [d1.id, d1],
    [d2.id, d2],
  ]);
  assert.equal(beginDiningTrip(d1, tableTargets, bounds, tableProp.id, sharedMap), true);
  assert.equal(beginDiningTrip(d2, tableTargets, bounds, tableProp.id, sharedMap), true);
  assert.notEqual(d1.diningSeatIndex, d2.diningSeatIndex, "Two diners at the same table must pick distinct seats");

  // Standalone meal + nearby chair -> picks up dish, walks to chair (to_seat), sits ON chair at 0.46m, and eats happily
  const mealProp = { id: "meal-1", propType: "meal_lok_lak" as const, x: -1.4, z: 0, rotationDeg: 0, scale: 1 };
  const nearbyChair = { id: "chr-near", propType: "dining_chair_wood" as const, x: 1.0, z: 0, rotationDeg: 0, scale: 1 };
  const comboTargets = getDiningInteractionTargets(
    [mealProp, nearbyChair],
    new Map([[mealProp.id, 4]]),
    -1.8,
    0.8
  );
  const hungry = createSocialActorRuntime("hungry-1", -1.8, 0.8, 0, 2, "apsara_main");
  const soloMap = new Map([[hungry.id, hungry]]);
  assert.equal(beginDiningTrip(hungry, comboTargets, bounds, mealProp.id, soloMap), true);

  let sawCarryToSeat = false;
  let sawSeatedWithMeal = false;
  let maxSitCombo = 0;
  let seatedHeightCombo = 0;
  let sawJoyEmotion = false;
  for (let step = 0; step < 480; step += 1) {
    stepSocialActorBehavior({
      rt: hungry,
      allRuntimes: soloMap,
      peers: [{ id: hungry.id, kind: "doll", x: hungry.x, z: hungry.z, radius: 0.3, isAvailable: true }],
      ownRadius: 0.3,
      dt: 0.05,
      wallTimeSec: step * 0.05,
      bounds,
      dining: comboTargets,
      isDoll: true,
    });
    if (hungry.phase === "dining_walk" && hungry.diningStage === "to_seat") sawCarryToSeat = true;
    if (hungry.phase === "dining_eat" && hungry.diningShouldSit && hungry.heldDiningPropType === "meal_lok_lak") {
      sawSeatedWithMeal = true;
      maxSitCombo = Math.max(maxSitCombo, hungry.sitAmount);
      seatedHeightCombo = Math.max(seatedHeightCombo, hungry.diningSeatY);
      if (hungry.currentEmotion === "joy_happy" || hungry.currentEmotion === "grateful") {
        sawJoyEmotion = true;
      }
    }
    if (sawSeatedWithMeal && hungry.phase === "idle_look") break;
  }
  assert.equal(sawCarryToSeat, true, "Expected actor to carry meal_lok_lak to nearby chair");
  assert.equal(sawSeatedWithMeal, true, "Expected actor to sit on chair while holding meal_lok_lak");
  assert.ok(maxSitCombo > 0.5, `Expected seated posture on chair, got ${maxSitCombo}`);
  assert.equal(sawJoyEmotion, true, "Expected joyful emotion while eating seated");
  assert.equal(seatedHeightCombo, 0.46);
  assert.equal(hungry.diningTakenSeq, 1);

  // Low floor mat exposes cushions at low seatY (0.09)
  const matProp = { id: "mat-1", propType: "dining_set_low_mat" as const, x: 0, z: 0, rotationDeg: 0, scale: 1 };
  const [matTarget] = getDiningInteractionTargets([matProp], new Map([[matProp.id, 4]]), 0, 2.0);
  assert.equal(matTarget.seats.length, 4);
  assert.equal(matTarget.seatY, 0.09);
});

test("scene prop locking persists cleanly, blocks transforms/clear, and unlocks clones", async () => {
  const {
    applyScenePropUpdateSafe,
    countLockedSceneProps,
    duplicateStory3DSceneProp,
    filterLockedSceneProps,
    isScenePropLocked,
    normalizeStory3DSceneProp,
  } = await import("./story3dSceneProps");

  const lockedProp = normalizeStory3DSceneProp({
    id: "house-locked-1",
    propType: "house_khmer_stilt",
    labelKm: "ផ្ទះមេភូមិ",
    x: 2.5,
    z: -3.0,
    rotationDeg: 90,
    scale: 1.2,
    doorOpen: true,
    locked: true,
  });
  assert.ok(lockedProp);
  assert.equal(isScenePropLocked(lockedProp), true);
  assert.equal(lockedProp.locked, true);

  // Duplicating a locked prop creates an unlocked copy so it can be positioned
  const clone = duplicateStory3DSceneProp(lockedProp);
  assert.equal(isScenePropLocked(clone), false);
  assert.equal(clone.locked, undefined);

  // Updating spatial fields on a locked prop is blocked while label/door edits still apply
  const blockedUpdate = applyScenePropUpdateSafe(lockedProp, {
    x: 8.0,
    z: 4.0,
    rotationDeg: 180,
    scale: 2.0,
    labelKm: "ផ្ទះធំ",
    doorOpen: undefined,
  });
  assert.equal(blockedUpdate.blockedByLock, true);
  assert.equal(blockedUpdate.next.x, 2.5);
  assert.equal(blockedUpdate.next.z, -3.0);
  assert.equal(blockedUpdate.next.rotationDeg, 90);
  assert.equal(blockedUpdate.next.scale, 1.2);
  assert.equal(blockedUpdate.next.labelKm, "ផ្ទះធំ");
  assert.equal(blockedUpdate.next.doorOpen, undefined);
  assert.equal(blockedUpdate.next.locked, true);

  // Explicitly unlocking removes locked flag and allows transforms again
  const unlocked = applyScenePropUpdateSafe(lockedProp, { locked: false, x: 4.0 });
  assert.equal(unlocked.blockedByLock, false);
  assert.equal(unlocked.next.locked, undefined);
  assert.equal(unlocked.next.x, 4.0);

  // Bulk helpers count & preserve locked items
  const list = [lockedProp, clone];
  assert.equal(countLockedSceneProps(list), 1);
  assert.deepEqual(
    filterLockedSceneProps(list).map((p) => p.id),
    [lockedProp.id]
  );
});

test("newly added roads, bridges, fences, gates, and trees expose physics, surfaces, and auto-door specs", async () => {
  const {
    GATE_INTERIOR_SPECS,
    getCustomPropObstacles,
    hasDoorPropType,
    isGateDoorPropType,
    pushOutOfCustomProps,
    resolveCustomPropSurface,
  } = await import("./story3dSceneProps");

  // Minimum category depth across all 11 categories is now >= 6
  for (const cat of STORY3D_PROP_CATEGORIES) {
    const count = getScenePropsByCategory(cat).length;
    assert.ok(count >= 6, `Expected >= 6 props in category ${cat}, got ${count}`);
  }

  // New road walkways are walkable
  for (const roadType of [
    "road_boardwalk",
    "road_brick_path",
    "road_stepping_stone",
    "road_sidewalk",
  ] as const) {
    const prop = { id: `r-${roadType}`, propType: roadType, x: 0, z: 0, rotationDeg: 0, scale: 1 };
    const surface = resolveCustomPropSurface([prop], 0, 0);
    assert.ok(surface !== null, `${roadType} should expose a walkable surface`);
    assert.ok(surface.groundY >= 0, `${roadType} groundY should be >= 0`);
  }

  // New bridges: elevated arch for bamboo/concrete + railings, flat deck for stepping stone
  for (const bridgeType of ["bridge_bamboo", "bridge_concrete"] as const) {
    const prop = { id: `b-${bridgeType}`, propType: bridgeType, x: 0, z: 0, rotationDeg: 0, scale: 1 };
    const surface = resolveCustomPropSurface([prop], 0, 0);
    assert.ok(surface !== null && surface.groundY > 0.2, `${bridgeType} should arch above ground`);
    const obs = getCustomPropObstacles([prop]);
    assert.ok(obs.length >= 2, `${bridgeType} should expose side railing obstacles`);
  }
  const stoneBridge = {
    id: "b-stone",
    propType: "bridge_stepping_stone" as const,
    x: 0,
    z: 0,
    rotationDeg: 0,
    scale: 1,
  };
  const stoneSurface = resolveCustomPropSurface([stoneBridge], 0, 0);
  assert.ok(stoneSurface !== null);
  assert.ok(Math.abs(stoneSurface.groundY - 0.14) < 0.02, `Expected flat 0.14 deck, got ${stoneSurface.groundY}`);

  // New gates support auto-opening doors
  for (const gateType of ["gate_bamboo", "gate_modern_slide"] as const) {
    assert.equal(isGateDoorPropType(gateType), true);
    assert.equal(hasDoorPropType(gateType), true);
    const spec = GATE_INTERIOR_SPECS[gateType];
    assert.ok(spec !== undefined && spec.hasDoor === true, `${gateType} should have a door spec`);
  }

  // New fences and trees block collision
  for (const solidType of [
    "fence_hedge",
    "fence_white_picket",
    "tree_bodhi",
    "tree_champa",
    "tree_flamboyant",
    "tree_willow",
  ] as const) {
    const prop = { id: `s-${solidType}`, propType: solidType, x: 0, z: 0, rotationDeg: 0, scale: 1 };
    const pushed = pushOutOfCustomProps([prop], 0.05, 0.05, 0.3);
    assert.ok(
      Math.hypot(pushed.x, pushed.z) > Math.hypot(0.05, 0.05),
      `${solidType} should push an overlapping actor outward`
    );
  }
});
