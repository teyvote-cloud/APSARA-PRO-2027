import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  PROMPT_ASSEMBLER_PRESETS,
  PROMPT_ASSEMBLER_RAW_TEMPLATE_OBJECT,
  PROMPT_ASSEMBLER_SYSTEM_RULE,
  assembleCompiledPrompt,
  buildMultiActorN8nWorkflowJson,
  buildN8nPromptAssemblerWorkflowJson,
  buildPromptSpecFromLiveSocialActor,
  buildPromptSpecFromStory3DScene,
  evaluatePromptAssemblerRules,
  normalizePromptAssemblerSpec,
  resolveCharacterPromptDirective,
} from "./promptAssemblerWorkflow.ts";

describe("promptAssemblerWorkflow", () => {
  it("normalizes schema template and preserves all 3 attached presets", () => {
    const template = normalizePromptAssemblerSpec(PROMPT_ASSEMBLER_RAW_TEMPLATE_OBJECT);
    assert.equal(template.schema_version, "1.0");
    assert.equal(template.category, "romance");
    assert.equal(template.cinematography.realism_guardrails.length, 3);

    assert.equal(PROMPT_ASSEMBLER_PRESETS.comm_01_craving_pour.category, "commercial");
    assert.equal(PROMPT_ASSEMBLER_PRESETS.comp_01_coiled_launch.category, "competition");
    assert.equal(PROMPT_ASSEMBLER_PRESETS.rom_01_hesitant_reach.category, "romance");
  });

  it("Rule 1 (Single Urge) passes single urge and flags multi-urge chaining", () => {
    const passReport = evaluatePromptAssemblerRules(PROMPT_ASSEMBLER_PRESETS.rom_01_hesitant_reach);
    const passR1 = passReport.checks.find((c) => c.id === "rule_1_single_urge");
    assert.equal(passR1?.status, "pass");

    const bad = normalizePromptAssemblerSpec({
      ...PROMPT_ASSEMBLER_PRESETS.rom_01_hesitant_reach,
      emotion_and_urge: {
        ...PROMPT_ASSEMBLER_PRESETS.rom_01_hesitant_reach.emotion_and_urge,
        action_urge: "wants to hold their hand and then stand up and run out the door",
      },
    });
    const failReport = evaluatePromptAssemblerRules(bad);
    const failR1 = failReport.checks.find((c) => c.id === "rule_1_single_urge");
    assert.equal(failR1?.status, "fail");
  });

  it("Rule 2 (Pre-contact Lock) flags generic emotion labels like happy/សប្បាយចិត្ត", () => {
    const genericSpec = normalizePromptAssemblerSpec({
      ...PROMPT_ASSEMBLER_PRESETS.comm_01_craving_pour,
      emotion_and_urge: {
        ...PROMPT_ASSEMBLER_PRESETS.comm_01_craving_pour.emotion_and_urge,
        anticipation_cue: "សប្បាយចិត្ត",
      },
    });
    const report = evaluatePromptAssemblerRules(genericSpec);
    const r2 = report.checks.find((c) => c.id === "rule_2_pre_contact_lock");
    assert.equal(r2?.status, "fail");

    const enGeneric = normalizePromptAssemblerSpec({
      ...PROMPT_ASSEMBLER_PRESETS.comm_01_craving_pour,
      emotion_and_urge: {
        ...PROMPT_ASSEMBLER_PRESETS.comm_01_craving_pour.emotion_and_urge,
        anticipation_cue: "happy",
      },
    });
    const enR2 = evaluatePromptAssemblerRules(enGeneric).checks.find((c) => c.id === "rule_2_pre_contact_lock");
    assert.equal(enR2?.status, "fail");
  });

  it("Rule 3 (Camera Sync) distinguishes micro-movement + whip vs readiness vs end transition", () => {
    // Competition preset has micro-vibration + rapid whip-pan readiness -> warn
    const compR3 = evaluatePromptAssemblerRules(PROMPT_ASSEMBLER_PRESETS.comp_01_coiled_launch).checks.find(
      (c) => c.id === "rule_3_camera_sync"
    );
    assert.equal(compR3?.status, "warn");

    // Strict micro-movement + fast whip without transition -> fail
    const badWhip = normalizePromptAssemblerSpec({
      ...PROMPT_ASSEMBLER_PRESETS.rom_01_hesitant_reach,
      body_mechanics: {
        ...PROMPT_ASSEMBLER_PRESETS.rom_01_hesitant_reach.body_mechanics,
        motion_pacing: "micro-movement",
      },
      cinematography: {
        ...PROMPT_ASSEMBLER_PRESETS.rom_01_hesitant_reach.cinematography,
        camera_movement: "fast whip camera pan",
      },
    });
    const badR3 = evaluatePromptAssemblerRules(badWhip).checks.find((c) => c.id === "rule_3_camera_sync");
    assert.equal(badR3?.status, "fail");

    // Allowed when explicitly an end-of-clip transition -> pass
    const allowedTransition = normalizePromptAssemblerSpec({
      ...badWhip,
      cinematography: {
        ...badWhip.cinematography,
        camera_movement: "slow push-in, fast whip transition at the end of the clip",
      },
    });
    const okR3 = evaluatePromptAssemblerRules(allowedTransition).checks.find((c) => c.id === "rule_3_camera_sync");
    assert.equal(okR3?.status, "pass");
  });

  it("assembleCompiledPrompt builds cohesive prompt enforcing all 3 rules", () => {
    const res = assembleCompiledPrompt(PROMPT_ASSEMBLER_PRESETS.rom_01_hesitant_reach);
    assert.ok(res.compiled_prompt.includes("woman in late 20s"));
    assert.ok(res.compiled_prompt.includes("index finger hovering 2cm above knuckles"));
    assert.ok(res.compiled_prompt.includes("palm slightly curved inward"));
    assert.ok(res.compiled_prompt.includes("very slow push-in"));
    assert.ok(res.compiled_prompt.includes("natural pores"));
    assert.equal(res.ruleReport.overallStatus, "pass");
  });

  it("buildPromptSpecFromStory3DScene maps scene metadata to schema v1.0", () => {
    const spec = buildPromptSpecFromStory3DScene({
      id: "sc_01",
      titleKm: "ឈុត ១",
      backgroundId: "cafe",
      backgroundLabelKm: "ហាងកាហ្វេ",
      backgroundPromptHint: "warm afternoon window light in cozy cafe",
      cameraPreset: "closeup",
      cameraFraming: "closeup",
      subtitleText: "តើអ្នកសុខសប្បាយទេ?",
      speakerName: "សុភា",
      speakerEmotion: "tender_shy",
      speakerAction: "reach",
    });
    assert.equal(spec.schema_version, "1.0");
    assert.equal(spec.category, "romance");
    assert.ok(spec.compiled_prompt.length > 40);
  });

  it("buildN8nPromptAssemblerWorkflowJson embeds all 3 System Rules cleanly", () => {
    const wf = buildN8nPromptAssemblerWorkflowJson(PROMPT_ASSEMBLER_PRESETS.comm_01_craving_pour) as {
      nodes: Array<{ name: string; parameters?: { options?: { systemMessage?: string } } }>;
      connections: Record<string, unknown>;
    };
    assert.ok(Array.isArray(wf.nodes) && wf.nodes.length >= 4);
    const llmNode = wf.nodes.find((n) => n.name.includes("LLM Prompt Assembler"));
    assert.ok(llmNode);
    const sysMsg = llmNode?.parameters?.options?.systemMessage ?? "";
    assert.ok(sysMsg.includes("Rule 1 (Single Urge)"));
    assert.ok(sysMsg.includes("Rule 2 (Pre-contact Lock)"));
    assert.ok(sysMsg.includes("Rule 3 (Camera Sync)"));
    assert.equal(sysMsg, PROMPT_ASSEMBLER_SYSTEM_RULE);
  });

  it("resolveCharacterPromptDirective enforces Rules 1-3 for autonomous phases", () => {
    const listen = resolveCharacterPromptDirective({
      id: "a1",
      characterId: "d1",
      nameKm: "សុភា",
      phase: "chat_listen",
      currentEmotion: "tender_shy",
      partnerNameKm: "ដារ៉ា",
      breathInAmount: 0.7,
    });
    assert.equal(listen.suppressCompetingGestures, true);
    assert.ok(listen.motionPacingEn.includes("micro-movement"));
    assert.ok(!listen.cameraMovementEn.toLowerCase().includes("whip"));

    const liveSpec = buildPromptSpecFromLiveSocialActor({
      id: "a1",
      characterId: "d1",
      nameKm: "សុភា",
      phase: "walk_to_peer",
      currentEmotion: "warm_affection",
      partnerNameKm: "ដារ៉ា",
      preContactAmount: 0.8,
      terrainKind: "water",
      terrainLabelKm: "ទឹកបឹង",
    });
    const report = evaluatePromptAssemblerRules(liveSpec);
    assert.equal(report.overallStatus, "pass");
    assert.ok(liveSpec.body_mechanics.hands_and_arms.includes("wading in water"));
  });

  it("buildMultiActorN8nWorkflowJson creates batch autonomous workflow with Rules 1-3", () => {
    const s1 = buildPromptSpecFromLiveSocialActor({
      id: "a1",
      characterId: "d1",
      nameKm: "សុភា",
      phase: "greet",
      currentEmotion: "joy_happy",
      greetStyle: "sampeah",
    });
    const s2 = buildPromptSpecFromLiveSocialActor({
      id: "a2",
      characterId: "d2",
      nameKm: "ដារ៉ា",
      phase: "chat_listen",
      currentEmotion: "calm_peaceful",
    });
    const wf = buildMultiActorN8nWorkflowJson([s1, s2], { sceneTitleKm: "ឈុត ១" }) as {
      nodes: Array<{ name: string; parameters?: { options?: { systemMessage?: string } } }>;
      meta: { actor_count: number };
    };
    assert.equal(wf.meta.actor_count, 2);
    const llmNode = wf.nodes.find((n) => n.name.includes("LLM Prompt Assembler"));
    assert.equal(llmNode?.parameters?.options?.systemMessage, PROMPT_ASSEMBLER_SYSTEM_RULE);
  });
});
