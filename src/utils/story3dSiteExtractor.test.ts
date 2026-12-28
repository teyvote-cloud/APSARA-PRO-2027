import test from "node:test";
import assert from "node:assert/strict";
import {
  EQUIPMENT_AUTO_MAPPER,
  HEAVY_MACHINERY_SET,
  MAINTENANCE_GARDEN_TOOLS_SET,
  buildStagePropsFromExtraction,
  convertStagePropsToBaseNodes,
  detectSiteMode,
  extractSiteAndZones,
  mergeSiteWithExistingBlueprint,
} from "./story3dSiteExtractor.ts";

test("extractSiteAndZones outputs strict required schema with all 5 zone categories and 16:9", () => {
  const bundle = extractSiteAndZones(
    "ចង់សាងសង់ផ្ទះ២ជាន់ មានផ្លូវចូល ទីធ្លា របង ខ្លោងទ្វារ សួនច្បារ សួនបន្លែ ដើមស្វាយ និងគ្រឿងចក្រសាងសង់"
  );
  const { json } = bundle;

  assert.equal(json.site_mode, "active_construction");
  assert.equal(json.aspect_ratio, "16:9");
  assert.deepEqual(Object.keys(json).sort(), [
    "aspect_ratio",
    "auto_placements",
    "master_3d_scene_prompt",
    "site_mode",
    "zones",
  ]);
  assert.deepEqual(Object.keys(json.zones).sort(), [
    "construction_equipment",
    "landscape_and_agro",
    "perimeter_and_access",
    "props_and_utilities",
    "structure_and_house",
  ]);

  assert.ok(json.zones.structure_and_house.includes("main_house"));
  assert.ok(json.zones.structure_and_house.includes("roof_eaves"));
  assert.ok(json.zones.structure_and_house.includes("porch"));
  assert.ok(json.zones.perimeter_and_access.includes("fence"));
  assert.ok(json.zones.perimeter_and_access.includes("main_gate"));
  assert.ok(json.zones.landscape_and_agro.includes("ornamental_garden"));
  assert.ok(json.zones.landscape_and_agro.includes("vegetable_beds"));
  assert.ok(json.zones.landscape_and_agro.includes("fruit_orchard"));
  assert.ok(json.zones.props_and_utilities.includes("drainage_channel"));
  assert.ok(json.zones.props_and_utilities.includes("solar_lights"));
  assert.ok(json.zones.props_and_utilities.includes("water_tank"));

  // Check exact equipment auto-mapper groups included during active construction
  for (const eq of [
    ...EQUIPMENT_AUTO_MAPPER.earthworks,
    ...EQUIPMENT_AUTO_MAPPER.structure,
    ...EQUIPMENT_AUTO_MAPPER.masonry,
    ...EQUIPMENT_AUTO_MAPPER.garden_maintenance,
  ]) {
    assert.ok(
      json.zones.construction_equipment.includes(eq),
      `Expected equipment ${eq} in active_construction`
    );
  }

  for (const item of json.auto_placements) {
    assert.deepEqual(Object.keys(item).sort(), [
      "3d_prompt_fragment",
      "category",
      "id",
      "name_en",
      "name_km",
      "state",
      "zone",
    ]);
  }
  assert.ok(json.master_3d_scene_prompt.startsWith("16:9"));
});

test("completed_estate automatically hides ALL heavy machinery and keeps garden tools in storage_shed", () => {
  const bundle = extractSiteAndZones(
    "ផ្ទះឈើខ្មែររួចរាល់សម្រាប់រស់នៅ មានរបង ខ្លោងទ្វារ ផ្លូវស្អាត សួនផ្កា សួនបន្លែ ដំណាំហូបផ្លែ"
  );
  assert.equal(bundle.json.site_mode, "completed_estate");
  assert.ok(bundle.hiddenHeavyMachinery.length >= 10);

  for (const eq of bundle.json.zones.construction_equipment) {
    assert.equal(
      HEAVY_MACHINERY_SET.has(eq),
      false,
      `Heavy machinery ${eq} must be hidden in completed_estate`
    );
    assert.ok(
      MAINTENANCE_GARDEN_TOOLS_SET.has(eq),
      `Only maintenance/gardening tools allowed in completed_estate, got ${eq}`
    );
  }

  assert.ok(bundle.json.zones.structure_and_house.includes("storage_shed"));
  const shovel = bundle.json.auto_placements.find((p) => p.name_en === "shovel");
  assert.ok(shovel);
  assert.equal(shovel.zone, "storage_shed");
  assert.equal(shovel.state, "stored_in_shed");
});

test("spatial zoning produces non-overlapping 2D/3D layout nodes and valid stage props", () => {
  const bundle = extractSiteAndZones(
    "Build a modern house with yard, road, fence, gate, flower garden, vegetable beds, fruit trees, lotus pond, and construction tools"
  );
  const nodes = bundle.layoutNodes;
  assert.ok(nodes.length >= 18);

  const ATTACHED_SUBPARTS = new Set([
    "main_house",
    "khmer_stilt_house",
    "roof_eaves",
    "windows",
    "porch",
    "driveway",
    "main_gate",
    "main_road",
  ]);
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      if (ATTACHED_SUBPARTS.has(a.name_en) && ATTACHED_SUBPARTS.has(b.name_en)) continue;
      if (a.category === "construction_equipment" || b.category === "construction_equipment") continue;
      const dist = Math.hypot(b.x - a.x, b.z - a.z);
      assert.ok(
        dist >= a.radius + b.radius - 0.12,
        `Nodes ${a.name_en} and ${b.name_en} overlap (dist=${dist.toFixed(2)}, min=${(a.radius + b.radius).toFixed(2)})`
      );
    }
  }

  const stageProps = buildStagePropsFromExtraction(bundle);
  assert.ok(stageProps.length >= 6);
  const types = new Set(stageProps.map((p) => p.propType));
  assert.ok(types.has("house_modern"));
  assert.ok(types.has("road_asphalt"));
  assert.ok(types.has("fence_brick_wall"));
  assert.ok(types.has("gate_khmer_arch"));
  assert.ok(types.has("veg_cabbage"));
  assert.ok(types.has("fruit_mango"));

  // Real 3D prop clearance check (must sit well outside catalog ringRadius)
  const REAL_RADIUS: Record<string, number> = {
    house_modern: 1.5,
    house_khmer_stilt: 1.45,
    house_cottage: 1.4,
    road_asphalt: 1.5,
    road_cobble: 1.4,
    gate_khmer_arch: 1.5,
    fence_brick_wall: 1.3,
    fruit_mango: 0.92,
    fruit_coconut: 0.85,
    plant_flower_bed: 0.78,
    plant_lotus: 0.65,
    veg_cabbage: 0.8,
  };
  for (let i = 0; i < stageProps.length; i++) {
    for (let j = i + 1; j < stageProps.length; j++) {
      const a = stageProps[i];
      const b = stageProps[j];
      const dist = Math.hypot(b.x - a.x, b.z - a.z);
      const rA = (REAL_RADIUS[a.propType] ?? 0.7) * a.scale;
      const rB = (REAL_RADIUS[b.propType] ?? 0.7) * b.scale;
      assert.ok(
        dist >= rA + rB + 0.2,
        `3D props ${a.propType} and ${b.propType} overlap (dist=${dist.toFixed(2)}, min=${(rA + rB + 0.2).toFixed(2)})`
      );
    }
  }
});

test("detectSiteMode handles Khmer and English planning / active / completed cues", () => {
  assert.equal(detectSiteMode("គម្រោងប្លង់ផ្ទះថ្មី"), "planning");
  assert.equal(detectSiteMode("blueprint site plan"), "planning");
  assert.equal(detectSiteMode("កំពុងសាងសង់ផ្ទះ"), "active_construction");
  assert.equal(detectSiteMode("finished estate lived in"), "completed_estate");
  assert.equal(detectSiteMode("សាងសង់រួចរាល់"), "completed_estate");
  assert.equal(detectSiteMode("គម្រោងប្លង់", "completed_estate"), "completed_estate");
});

test("auto-blueprint assigns facing compass direction, reasons, and architectural shapes", () => {
  const southBundle = extractSiteAndZones(
    "ផ្ទះ២ជាន់ បែរទៅត្បូង មានផ្លូវចូល របង ខ្លោងទ្វារ សួនបន្លែ ដើមស្វាយ និងស្រះឈូក"
  );
  assert.equal(southBundle.houseFacing, "S");
  assert.ok(southBundle.json.master_3d_scene_prompt.includes("facing S"));

  const houseNode = southBundle.layoutNodes.find((n) => n.name_en === "main_house");
  assert.ok(houseNode);
  assert.equal(houseNode.facingDir, "S");
  assert.equal(houseNode.blueprintShape, "house");
  assert.ok(houseNode.placementReasonKm.length > 0);
  assert.ok(houseNode.facingLabelKm.includes("ត្បូង"));

  const overrideBundle = extractSiteAndZones("ផ្ទះខ្មែរ", { houseFacingOverride: "N" });
  assert.equal(overrideBundle.houseFacing, "N");
  const khmerHouse = overrideBundle.layoutNodes.find((n) => n.name_en === "khmer_stilt_house");
  assert.equal(khmerHouse?.facingDir, "N");

  const props = buildStagePropsFromExtraction(overrideBundle);
  const houseProp = props.find((p) => p.propType === "house_khmer_stilt");
  assert.ok(houseProp?.labelKm?.includes("(N)"));
});

test("mergeSiteWithExistingBlueprint preserves base nodes at exact coords and adds non-overlapping items", () => {
  const baseBundle = extractSiteAndZones("ផ្ទះឈើខ្មែរ បែរទៅត្បូង មានរបង ខ្លោងទ្វារ", {
    siteModeOverride: "completed_estate",
  });
  const baseHouse = baseBundle.layoutNodes.find((n) => n.name_en === "khmer_stilt_house");
  assert.ok(baseHouse);

  // Blank append prompt returns base blueprint unchanged
  const emptyMerge = mergeSiteWithExistingBlueprint(
    {
      name: "ផ្ទះខ្មែរត្បូង",
      houseFacing: baseBundle.houseFacing,
      siteMode: baseBundle.json.site_mode,
      nodes: baseBundle.layoutNodes,
    },
    "   "
  );
  assert.equal(emptyMerge.addedCount, 0);
  assert.equal(emptyMerge.keptBaseCount, baseBundle.layoutNodes.length);
  assert.equal(emptyMerge.houseFacing, "S");

  // Append lotus pond & vegetable garden without shifting locked base house
  const merged = mergeSiteWithExistingBlueprint(
    {
      name: "ផ្ទះខ្មែរត្បូង",
      houseFacing: baseBundle.houseFacing,
      siteMode: baseBundle.json.site_mode,
      nodes: baseBundle.layoutNodes,
    },
    "ស្រះឈូក សួនបន្លែ ដើមស្វាយ"
  );
  assert.ok(merged.addedCount >= 3);
  assert.equal(merged.keptBaseCount, baseBundle.layoutNodes.length);
  assert.equal(merged.houseFacing, "S");
  assert.equal(merged.json.aspect_ratio, "16:9");

  const keptHouse = merged.layoutNodes.find((n) => n.name_en === "khmer_stilt_house");
  assert.ok(keptHouse);
  assert.equal(keptHouse.origin, "base");
  assert.equal(keptHouse.x, baseHouse.x);
  assert.equal(keptHouse.z, baseHouse.z);

  const pond = merged.layoutNodes.find((n) => n.name_en === "garden_pond");
  assert.ok(pond);
  assert.equal(pond.origin, "added");

  // No duplicate name_en entries after merge
  const names = merged.layoutNodes.map((n) => n.name_en);
  assert.equal(names.length, new Set(names).size);
});

test("convertStagePropsToBaseNodes converts existing 3D props into locked base nodes", () => {
  const baseNodes = convertStagePropsToBaseNodes(
    [
      {
        id: "p_house",
        propType: "house_khmer_stilt",
        labelKm: "ផ្ទះឈើខ្មែរ (E)",
        x: 0.2,
        z: -0.3,
        y: 0,
        rotationDeg: 0,
        scale: 0.92,
      },
      {
        id: "p_gate",
        propType: "gate_khmer_arch",
        labelKm: "ខ្លោងទ្វារធំ (E)",
        x: 0.2,
        z: 2.2,
        y: 0,
        rotationDeg: 0,
        scale: 0.88,
      },
    ],
    "E"
  );

  assert.equal(baseNodes.length, 2);
  assert.equal(baseNodes[0].name_en, "khmer_stilt_house");
  assert.equal(baseNodes[0].origin, "base");
  assert.equal(baseNodes[0].x, 0.2);
  assert.equal(baseNodes[0].z, -0.3);
  assert.equal(baseNodes[1].name_en, "main_gate");
  assert.equal(baseNodes[1].origin, "base");
});
