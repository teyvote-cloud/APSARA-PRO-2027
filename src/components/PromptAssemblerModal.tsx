import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  Loader2,
  RefreshCw,
  Sparkles,
  Users,
  Workflow,
  X,
  XCircle,
} from "lucide-react";
import {
  PROMPT_ASSEMBLER_PRESETS,
  PROMPT_ASSEMBLER_PRESET_LIST,
  PROMPT_ASSEMBLER_RULES_META,
  PROMPT_ASSEMBLER_SCHEMA_TEMPLATE,
  PROMPT_ASSEMBLER_SYSTEM_RULE,
  SOCIAL_PHASE_LABEL_KM,
  assembleCompiledPrompt,
  buildMultiActorN8nWorkflowJson,
  buildN8nPromptAssemblerWorkflowJson,
  buildPromptSpecFromLiveSocialActor,
  buildPromptSpecFromStory3DScene,
  clonePromptAssemblerSpec,
  evaluatePromptAssemblerRules,
  normalizePromptAssemblerSpec,
  type LiveSocialActorStateForAssembler,
  type PromptAssemblerCategory,
  type PromptAssemblerPresetId,
  type PromptAssemblerRuleReport,
  type PromptAssemblerSpec,
  type PromptRuleStatus,
  type Story3DSceneSnapshotForAssembler,
} from "../utils/promptAssemblerWorkflow";
import { copyTextSafely } from "../utils/safeClipboard";
import { fetchJsonSafe } from "../utils/safeFetchJson";

export type PromptAssemblerModalTab = "live" | "form" | "json" | "n8n";

export interface PromptAssemblerModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: PromptAssemblerModalTab;
  activeSceneSnapshot?: Story3DSceneSnapshotForAssembler | null;
  socialLifeEnabled?: boolean;
  promptWorkflowSync?: boolean;
  onEnableSocialAndRules?: () => void;
  onTogglePromptWorkflowSync?: () => void;
  getLiveActors?: () => LiveSocialActorStateForAssembler[];
  onNotify?: (kind: "ok" | "error", text: string) => void;
}

interface ServerCompileResponse {
  compiled_prompt: string;
  negative_prompt: string;
  notes_km?: string[];
  ruleReport?: PromptAssemblerRuleReport;
  assembledSpec?: PromptAssemblerSpec;
  usedModel?: string;
  source?: string;
  error?: string;
}

function downloadJsonFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function statusStyles(status: PromptRuleStatus): {
  box: string;
  badge: string;
  labelKm: string;
} {
  if (status === "pass") {
    return {
      box: "border-emerald-400/30 bg-emerald-500/[0.08]",
      badge: "text-emerald-200 bg-emerald-500/20 border-emerald-400/40",
      labelKm: "ឆ្លង",
    };
  }
  if (status === "warn") {
    return {
      box: "border-amber-400/35 bg-amber-500/[0.08]",
      badge: "text-amber-200 bg-amber-500/20 border-amber-400/40",
      labelKm: "ប្រុងប្រយ័ត្ន",
    };
  }
  return {
    box: "border-rose-400/35 bg-rose-500/[0.08]",
    badge: "text-rose-200 bg-rose-500/20 border-rose-400/40",
    labelKm: "ត្រូវកែ",
  };
}

export const PromptAssemblerModal: React.FC<PromptAssemblerModalProps> = ({
  open,
  onClose,
  initialTab = "live",
  activeSceneSnapshot,
  socialLifeEnabled = false,
  promptWorkflowSync = true,
  onEnableSocialAndRules,
  onTogglePromptWorkflowSync,
  getLiveActors,
  onNotify,
}) => {
  const [tab, setTab] = useState<PromptAssemblerModalTab>(initialTab);
  const [spec, setSpec] = useState<PromptAssemblerSpec>(() =>
    clonePromptAssemblerSpec(PROMPT_ASSEMBLER_PRESETS.comm_01_craving_pour)
  );
  const [rawJsonDraft, setRawJsonDraft] = useState<string>(() =>
    JSON.stringify(PROMPT_ASSEMBLER_PRESETS.comm_01_craving_pour, null, 2)
  );
  const [rawJsonError, setRawJsonError] = useState<string | null>(null);
  const [compileNotesKm, setCompileNotesKm] = useState<string[]>([]);
  const [compileSourceLabel, setCompileSourceLabel] = useState<string>("គំរូ Preset");
  const [isAiBusy, setIsAiBusy] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [liveActors, setLiveActors] = useState<LiveSocialActorStateForAssembler[]>([]);
  const [batchAiBusy, setBatchAiBusy] = useState(false);

  const prevOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const getLiveActorsRef = useRef(getLiveActors);
  getLiveActorsRef.current = getLiveActors;
  const lastLiveActorsSigRef = useRef<string>("");

  useEffect(() => {
    const justOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;
    if (!justOpened) return;
    lastLiveActorsSigRef.current = "";
    setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open || !getLiveActorsRef.current) return;
    const refresh = () => {
      const fn = getLiveActorsRef.current;
      if (!fn) return;
      const next = fn();
      let sig = "";
      try {
        sig = JSON.stringify(next);
      } catch {
        sig = String(Date.now());
      }
      if (sig === lastLiveActorsSigRef.current) return;
      lastLiveActorsSigRef.current = sig;
      setLiveActors(next);
    };
    refresh();
    if (tab !== "live") return;
    const timer = window.setInterval(refresh, 1100);
    return () => window.clearInterval(timer);
  }, [open, tab]);

  useEffect(() => {
    if (tab === "json") {
      const nextJson = JSON.stringify(spec, null, 2);
      setRawJsonDraft((prev) => (prev === nextJson ? prev : nextJson));
      setRawJsonError((prev) => (prev === null ? prev : null));
    }
  }, [tab, spec]);

  const liveActorSpecs = useMemo(
    () =>
      liveActors.map((actor) => {
        const built = buildPromptSpecFromLiveSocialActor(actor);
        return {
          actor,
          spec: built,
          report: evaluatePromptAssemblerRules(built),
        };
      }),
    [liveActors]
  );

  const multiActorN8nWorkflowString = useMemo(() => {
    const apiBase =
      typeof window !== "undefined" && window.location?.origin
        ? window.location.origin
        : "http://localhost:3000";
    return JSON.stringify(
      buildMultiActorN8nWorkflowJson(
        liveActorSpecs.length > 0 ? liveActorSpecs.map((item) => item.spec) : [spec],
        {
          apiBaseUrl: apiBase,
          sceneTitleKm: activeSceneSnapshot?.titleKm,
        }
      ),
      null,
      2
    );
  }, [liveActorSpecs, spec, activeSceneSnapshot?.titleKm]);

  const ruleReport = useMemo(() => evaluatePromptAssemblerRules(spec), [spec]);

  const n8nWorkflowString = useMemo(() => {
    const apiBase =
      typeof window !== "undefined" && window.location?.origin
        ? window.location.origin
        : "http://localhost:3000";
    return JSON.stringify(
      buildN8nPromptAssemblerWorkflowJson(spec, { apiBaseUrl: apiBase }),
      null,
      2
    );
  }, [spec]);

  if (!open) return null;

  const markCopied = async (key: string, text: string, notifyText: string) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
      onNotify?.("ok", notifyText);
    } else {
      onNotify?.("error", "មិនអាចចម្លងបានទេ — សូមជ្រើសអត្ថបទដោយដៃ។");
    }
  };

  const applyPreset = (presetId: PromptAssemblerPresetId) => {
    const next = clonePromptAssemblerSpec(PROMPT_ASSEMBLER_PRESETS[presetId]);
    setSpec(next);
    setRawJsonDraft(JSON.stringify(next, null, 2));
    setRawJsonError(null);
    setAiError(null);
    setCompileNotesKm([]);
    setCompileSourceLabel(`Preset · ${presetId}`);
  };

  const applyTemplate = () => {
    const next = clonePromptAssemblerSpec(PROMPT_ASSEMBLER_SCHEMA_TEMPLATE);
    setSpec(next);
    setRawJsonDraft(JSON.stringify(next, null, 2));
    setRawJsonError(null);
    setAiError(null);
    setCompileNotesKm([]);
    setCompileSourceLabel("Schema Template v1.0");
  };

  const importFromActiveScene = () => {
    if (!activeSceneSnapshot) return;
    const next = buildPromptSpecFromStory3DScene(activeSceneSnapshot);
    setSpec(next);
    setRawJsonDraft(JSON.stringify(next, null, 2));
    setRawJsonError(null);
    setAiError(null);
    setCompileNotesKm(["បានទាញព័ត៌មានផ្ទៃខាងក្រោយ កាមេរ៉ា និងតួអង្គពីឈុត 3D សកម្ម។"]);
    setCompileSourceLabel(`Story 3D · ${activeSceneSnapshot.titleKm}`);
    onNotify?.("ok", "បានបម្លែងឈុត 3D សកម្មចូល JSON Prompt Assembler!");
  };

  const handleAssembleOffline = () => {
    const res = assembleCompiledPrompt(spec);
    setSpec(res.assembledSpec);
    setRawJsonDraft(JSON.stringify(res.assembledSpec, null, 2));
    setCompileNotesKm(res.notesKm);
    setCompileSourceLabel("Offline Rule Engine (Rules 1–3)");
    setAiError(null);
    onNotify?.("ok", "បានផ្គុំ compiled_prompt តាម Rules 1–3 រួចរាល់!");
  };

  const handleAssembleWithGemini = async () => {
    if (isAiBusy) return;
    setIsAiBusy(true);
    setAiError(null);
    try {
      const data = await fetchJsonSafe<ServerCompileResponse>(
        "/api/prompt-assembler/compile",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ spec }),
        },
        {
          maxHtmlRetries: 1,
          timeoutMs: 35000,
          fallbackError: "មិនអាចផ្គុំ Prompt ដោយ Gemini បានទេ",
        }
      );

      if (!data.compiled_prompt) {
        throw new Error(data.error || "Gemini មិនបានត្រឡប់ compiled_prompt ទេ");
      }

      const nextSpec: PromptAssemblerSpec = data.assembledSpec
        ? normalizePromptAssemblerSpec(data.assembledSpec)
        : {
            ...spec,
            negative_prompt: data.negative_prompt || spec.negative_prompt,
            compiled_prompt: data.compiled_prompt,
          };
      setSpec(nextSpec);
      setRawJsonDraft(JSON.stringify(nextSpec, null, 2));
      setCompileNotesKm(Array.isArray(data.notes_km) ? data.notes_km : []);
      setCompileSourceLabel(`Gemini AI · ${data.usedModel || "gemini-helium"}`);
      onNotify?.("ok", "បានផ្គុំ compiled_prompt ដោយ Gemini LLM តាម Rules 1–3 រួចរាល់!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "មានបញ្ហាក្នុងការហៅ Gemini API";
      setAiError(msg);
      onNotify?.("error", msg);
    } finally {
      setIsAiBusy(false);
    }
  };

  const handleApplyRawJson = () => {
    try {
      const parsed = JSON.parse(rawJsonDraft);
      const normalized = normalizePromptAssemblerSpec(parsed);
      setSpec(normalized);
      setRawJsonDraft(JSON.stringify(normalized, null, 2));
      setRawJsonError(null);
      setCompileSourceLabel("JSON កែដោយដៃ");
      onNotify?.("ok", "បានអនុវត្ត JSON schema v1.0 រួចរាល់!");
    } catch (err) {
      setRawJsonError(
        err instanceof Error ? `JSON មិនត្រឹមត្រូវ: ${err.message}` : "JSON មិនត្រឹមត្រូវ"
      );
    }
  };

  const guardrailsText = spec.cinematography.realism_guardrails.join(", ");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Prompt Assembler និង n8n Workflow"
      data-testid="prompt-assembler-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-[#0F141E] border border-white/15 shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-[#0B0E14]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-300/35 flex items-center justify-center shrink-0">
              <Workflow className="w-4.5 h-4.5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                Prompt Assembler · n8n Workflow
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                schema_version 1.0 · System Rules 1–3 (Single Urge · Pre-contact Lock · Camera Sync)
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="បិទផ្ទាំង Prompt Assembler"
            data-testid="prompt-assembler-close"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Preset bar */}
        <div className="flex flex-wrap items-center gap-1.5 px-4 py-2.5 border-b border-white/10 bg-[#0D111A]">
          <span className="text-[10.5px] font-semibold text-slate-400 mr-1">គំរូ JSON:</span>
          {PROMPT_ASSEMBLER_PRESET_LIST.map((preset) => {
            const active = spec.scene_id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                data-testid={`prompt-assembler-preset-${preset.id}`}
                onClick={() => applyPreset(preset.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                  active
                    ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                    : "bg-white/[0.04] border-white/10 text-slate-300 hover:bg-white/[0.09]"
                }`}
              >
                {preset.labelKm}
              </button>
            );
          })}
          <button
            type="button"
            data-testid="prompt-assembler-template"
            onClick={applyTemplate}
            className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.09] cursor-pointer"
          >
            Template v1.0
          </button>
          {activeSceneSnapshot && (
            <button
              type="button"
              data-testid="prompt-assembler-from-scene"
              onClick={importFromActiveScene}
              className="ml-auto px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-sky-400/40 bg-sky-500/15 text-sky-100 hover:bg-sky-500/25 cursor-pointer"
            >
              ទាញពីឈុត 3D សកម្ម
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-[1fr_340px]">
          {/* Left: Tabs + Editor */}
          <div className="flex flex-col overflow-hidden border-b lg:border-b-0 lg:border-r border-white/10">
            <div className="grid grid-cols-4 border-b border-white/10 bg-[#0B0E14]/70">
              <button
                type="button"
                data-testid="prompt-assembler-tab-live"
                onClick={() => setTab("live")}
                className={`py-2 text-xs font-semibold border-b-2 transition cursor-pointer inline-flex items-center justify-center gap-1 ${
                  tab === "live"
                    ? "border-emerald-400 text-emerald-200 bg-emerald-500/[0.08]"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span className="truncate">តួអង្គ AI ({liveActorSpecs.length})</span>
              </button>
              <button
                type="button"
                data-testid="prompt-assembler-tab-form"
                onClick={() => setTab("form")}
                className={`py-2 text-xs font-semibold border-b-2 transition cursor-pointer ${
                  tab === "form"
                    ? "border-amber-400 text-amber-200 bg-amber-400/[0.06]"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                ទម្រង់ Form
              </button>
              <button
                type="button"
                data-testid="prompt-assembler-tab-json"
                onClick={() => setTab("json")}
                className={`py-2 text-xs font-semibold border-b-2 transition cursor-pointer inline-flex items-center justify-center gap-1 ${
                  tab === "json"
                    ? "border-amber-400 text-amber-200 bg-amber-400/[0.06]"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>JSON ឆៅ</span>
              </button>
              <button
                type="button"
                data-testid="prompt-assembler-tab-n8n"
                onClick={() => setTab("n8n")}
                className={`py-2 text-xs font-semibold border-b-2 transition cursor-pointer inline-flex items-center justify-center gap-1 ${
                  tab === "n8n"
                    ? "border-amber-400 text-amber-200 bg-amber-400/[0.06]"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Workflow className="w-3.5 h-3.5" />
                <span>n8n & Rules</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {tab === "live" && (
                <div className="space-y-3" data-testid="prompt-assembler-live-panel">
                  <div className="p-3 rounded-xl bg-[#0B0E14] border border-emerald-400/25 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-bold text-emerald-200">
                        ភ្ជាប់ផ្ទាល់ជាមួយតួអង្គឆ្លាតវៃ និងស្វ័យប្រវត្តិ
                      </div>
                      <p className="text-[10.5px] text-slate-400">
                        Rule 1 ចាក់សោ Single Urge · Rule 2 បើក Pre-contact ដៃ/ដង្ហើម · Rule 3 ស៊ីសង្វាក់កាមេរ៉ា
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!socialLifeEnabled && onEnableSocialAndRules && (
                        <button
                          type="button"
                          data-testid="prompt-assembler-enable-social"
                          onClick={() => {
                            onEnableSocialAndRules();
                            onNotify?.("ok", "បានបើកតួអង្គឆ្លាតវៃ និង Prompt Rules 1–3 ស្វ័យប្រវត្តិ!");
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-[#05180d] text-[11px] font-bold hover:brightness-110 cursor-pointer"
                        >
                          បើកតួអង្គស្វ័យប្រវត្តិ
                        </button>
                      )}
                      {onTogglePromptWorkflowSync && (
                        <button
                          type="button"
                          data-testid="prompt-assembler-live-rules-toggle"
                          aria-pressed={promptWorkflowSync}
                          onClick={onTogglePromptWorkflowSync}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                            promptWorkflowSync
                              ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-100"
                              : "bg-white/[0.05] border-white/15 text-slate-300"
                          }`}
                        >
                          Rules 1–3: {promptWorkflowSync ? "ON" : "OFF"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => getLiveActors && setLiveActors(getLiveActors())}
                        title="ធ្វើបច្ចុប្បន្នភាពស្ថានភាពតួអង្គ"
                        className="p-1.5 rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 hover:bg-white/[0.1] cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Multi-actor actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="prompt-assembler-copy-actors-batch"
                      disabled={liveActorSpecs.length === 0}
                      onClick={() =>
                        void markCopied(
                          "actors_batch",
                          JSON.stringify(
                            { actors: liveActorSpecs.map((item) => item.spec) },
                            null,
                            2
                          ),
                          `បានចម្លង Batch JSON តួអង្គទាំង ${liveActorSpecs.length} នាក់!`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/[0.06] text-[11px] font-medium text-slate-100 hover:bg-white/[0.12] disabled:opacity-45 cursor-pointer"
                    >
                      {copiedKey === "actors_batch" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>ចម្លង Batch JSON (actors[])</span>
                    </button>
                    <button
                      type="button"
                      data-testid="prompt-assembler-download-multi-n8n"
                      onClick={() => {
                        downloadJsonFile(
                          `n8n-autonomous-actors-${activeSceneSnapshot?.id || "scene"}.json`,
                          multiActorN8nWorkflowString
                        );
                        onNotify?.("ok", "បានទាញយក Multi-Actor n8n Workflow JSON!");
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/45 text-[11px] font-semibold text-sky-100 hover:bg-sky-500/30 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>ទាញយក Multi-Actor n8n (.json)</span>
                    </button>
                    <button
                      type="button"
                      disabled={batchAiBusy || liveActorSpecs.length === 0}
                      onClick={async () => {
                        const first = liveActorSpecs[0];
                        if (!first) return;
                        setBatchAiBusy(true);
                        try {
                          const data = await fetchJsonSafe<ServerCompileResponse>(
                            "/api/prompt-assembler/compile",
                            {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ spec: first.spec }),
                            },
                            { maxHtmlRetries: 1, timeoutMs: 35000 }
                          );
                          const next = data.assembledSpec
                            ? normalizePromptAssemblerSpec(data.assembledSpec)
                            : { ...first.spec, compiled_prompt: data.compiled_prompt };
                          setSpec(next);
                          setCompileNotesKm(Array.isArray(data.notes_km) ? data.notes_km : []);
                          setCompileSourceLabel(`Live AI · ${first.actor.nameKm}`);
                          onNotify?.("ok", `បានផ្គុំ AI Prompt សម្រាប់ ${first.actor.nameKm}!`);
                        } catch (err) {
                          onNotify?.(
                            "error",
                            err instanceof Error ? err.message : "មិនអាចផ្គុំ AI Prompt បានទេ"
                          );
                        } finally {
                          setBatchAiBusy(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-[#120d06] text-[11px] font-bold hover:brightness-110 disabled:opacity-45 cursor-pointer"
                    >
                      {batchAiBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>ផ្គុំតួអង្គនាំមុខ (Gemini)</span>
                    </button>
                  </div>

                  {liveActorSpecs.length === 0 ? (
                    <div className="p-4 rounded-xl bg-[#0B0E14] border border-white/10 text-center text-xs text-slate-400">
                      មិនទាន់មានតួអង្គក្នុងឈុតនេះទេ — សូមបន្ថែមតួអង្គក្នុងផ្ទាំង «តួអង្គ»។
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {liveActorSpecs.map(({ actor, spec: actorSpec, report }) => {
                        const st = statusStyles(report.overallStatus);
                        const prePct = Math.round(Math.min(1, Math.max(0, actor.preContactAmount ?? 0)) * 100);
                        return (
                          <div
                            key={actor.id}
                            data-testid={`prompt-assembler-live-actor-${actor.id}`}
                            className="p-3 rounded-xl bg-[#0B0E14] border border-white/10 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                <span className="text-xs font-bold text-white truncate">
                                  {actor.nameKm}
                                </span>
                                {actor.kind && (
                                  <span
                                    className={`px-1.5 py-0.5 rounded border text-[9.5px] font-medium shrink-0 ${
                                      actor.kind === "vehicle"
                                        ? "bg-amber-500/15 border-amber-400/30 text-amber-200"
                                        : actor.kind === "wildlife"
                                        ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-200"
                                        : "bg-indigo-500/15 border-indigo-400/30 text-indigo-200"
                                    }`}
                                  >
                                    {actor.kind === "vehicle"
                                      ? "យានយន្ត"
                                      : actor.kind === "wildlife"
                                      ? "សត្វព្រៃ"
                                      : "មនុស្ស"}
                                  </span>
                                )}
                                {actor.brainArchetypeKm && (
                                  <span className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/15 text-[9.5px] text-slate-200 truncate max-w-[165px]">
                                    ខួរក្បាល: {actor.brainArchetypeKm}
                                  </span>
                                )}
                                <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/30 text-[10px] font-semibold text-sky-200 shrink-0">
                                  {SOCIAL_PHASE_LABEL_KM[actor.phase]}
                                </span>
                                {actor.terrainKind === "water" && (
                                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 text-[9.5px] text-cyan-200 shrink-0">
                                    លុយទឹក
                                  </span>
                                )}
                                {actor.avoidingObstacleLabelKm && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-[9.5px] text-amber-200 truncate max-w-[140px]">
                                    ចៀស {actor.avoidingObstacleLabelKm}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className={`px-1.5 py-0.5 rounded border text-[9.5px] font-semibold ${st.badge}`}>
                                  {st.labelKm}
                                </span>
                                <button
                                  type="button"
                                  data-testid={`prompt-assembler-load-actor-${actor.id}`}
                                  onClick={() => {
                                    setSpec(actorSpec);
                                    setCompileNotesKm([
                                      `បានទាញស្ថានភាពផ្ទាល់ពី ${actor.nameKm} (${SOCIAL_PHASE_LABEL_KM[actor.phase]})។`,
                                    ]);
                                    setCompileSourceLabel(`Live AI · ${actor.nameKm}`);
                                    setAiError(null);
                                    onNotify?.("ok", `បានផ្ទុក JSON របស់ ${actor.nameKm} ចូល Editor!`);
                                  }}
                                  className="px-2 py-1 rounded-md border border-amber-300/40 bg-amber-400/15 text-amber-100 hover:bg-amber-400/25 text-[10px] font-semibold cursor-pointer"
                                >
                                  ផ្ទុកចូល Editor
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10.5px]">
                              <div className="p-2 rounded-lg bg-[#0F141E] border border-white/5">
                                <span className="text-amber-300 font-semibold">Rule 1 · Single Urge:</span>{" "}
                                <span className="text-slate-200">{actorSpec.emotion_and_urge.action_urge}</span>
                              </div>
                              <div className="p-2 rounded-lg bg-[#0F141E] border border-white/5 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-emerald-300 font-semibold">Rule 2 · Pre-contact:</span>
                                  <span className="font-mono text-[9.5px] text-emerald-200">{prePct}%</span>
                                </div>
                                <div className="text-slate-300 truncate">
                                  {actorSpec.emotion_and_urge.anticipation_cue}
                                </div>
                              </div>
                            </div>

                            <div className="text-[10px] text-slate-400 truncate">
                              <span className="text-sky-300 font-semibold">Rule 3 · Camera:</span>{" "}
                              {actorSpec.body_mechanics.motion_pacing} → {actorSpec.cinematography.camera_movement}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {tab === "form" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10.5px] font-medium text-slate-400 mb-1">
                        scene_id
                      </label>
                      <input
                        type="text"
                        value={spec.scene_id}
                        onChange={(e) => setSpec((prev) => ({ ...prev, scene_id: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0E14] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] font-medium text-slate-400 mb-1">
                        category
                      </label>
                      <select
                        value={spec.category}
                        onChange={(e) =>
                          setSpec((prev) => ({
                            ...prev,
                            category: e.target.value as PromptAssemblerCategory,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0B0E14] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      >
                        <option value="romance">romance (ស្នេហា)</option>
                        <option value="competition">competition (ប្រកួត)</option>
                        <option value="commercial">commercial (ពាណិជ្ជកម្ម)</option>
                      </select>
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="p-3 rounded-xl bg-[#0B0E14]/80 border border-white/10 space-y-2.5">
                    <div className="text-[11px] font-semibold text-amber-200">Subject (តួអង្គ & គោលដៅ)</div>
                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1">description</label>
                      <input
                        type="text"
                        value={spec.subject.description}
                        onChange={(e) =>
                          setSpec((prev) => ({
                            ...prev,
                            subject: { ...prev.subject, description: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1">
                        target_object_or_person
                      </label>
                      <input
                        type="text"
                        value={spec.subject.target_object_or_person}
                        onChange={(e) =>
                          setSpec((prev) => ({
                            ...prev,
                            subject: { ...prev.subject, target_object_or_person: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Emotion & Urge */}
                  <div className="p-3 rounded-xl bg-[#0B0E14]/80 border border-white/10 space-y-2.5">
                    <div className="text-[11px] font-semibold text-amber-200">
                      Emotion & Urge (Rule 1 · Rule 2)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1">core_emotion</label>
                        <input
                          type="text"
                          value={spec.emotion_and_urge.core_emotion}
                          onChange={(e) =>
                            setSpec((prev) => ({
                              ...prev,
                              emotion_and_urge: { ...prev.emotion_and_urge, core_emotion: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1">
                          action_urge (រក្សាតែ ១)
                        </label>
                        <input
                          type="text"
                          data-testid="prompt-assembler-input-urge"
                          value={spec.emotion_and_urge.action_urge}
                          onChange={(e) =>
                            setSpec((prev) => ({
                              ...prev,
                              emotion_and_urge: { ...prev.emotion_and_urge, action_urge: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1">micro_expression</label>
                      <input
                        type="text"
                        value={spec.emotion_and_urge.micro_expression}
                        onChange={(e) =>
                          setSpec((prev) => ({
                            ...prev,
                            emotion_and_urge: {
                              ...prev.emotion_and_urge,
                              micro_expression: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1">
                        anticipation_cue (ភ្ជាប់ជាមួយ hands_and_arms)
                      </label>
                      <input
                        type="text"
                        data-testid="prompt-assembler-input-anticipation"
                        value={spec.emotion_and_urge.anticipation_cue}
                        onChange={(e) =>
                          setSpec((prev) => ({
                            ...prev,
                            emotion_and_urge: {
                              ...prev.emotion_and_urge,
                              anticipation_cue: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Body mechanics */}
                  <div className="p-3 rounded-xl bg-[#0B0E14]/80 border border-white/10 space-y-2.5">
                    <div className="text-[11px] font-semibold text-amber-200">
                      Body Mechanics (Rule 2 · Rule 3)
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1">posture</label>
                      <input
                        type="text"
                        value={spec.body_mechanics.posture}
                        onChange={(e) =>
                          setSpec((prev) => ({
                            ...prev,
                            body_mechanics: { ...prev.body_mechanics, posture: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1">
                          hands_and_arms
                        </label>
                        <input
                          type="text"
                          data-testid="prompt-assembler-input-hands"
                          value={spec.body_mechanics.hands_and_arms}
                          onChange={(e) =>
                            setSpec((prev) => ({
                              ...prev,
                              body_mechanics: {
                                ...prev.body_mechanics,
                                hands_and_arms: e.target.value,
                              },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1">
                          motion_pacing
                        </label>
                        <input
                          type="text"
                          data-testid="prompt-assembler-input-pacing"
                          value={spec.body_mechanics.motion_pacing}
                          onChange={(e) =>
                            setSpec((prev) => ({
                              ...prev,
                              body_mechanics: {
                                ...prev.body_mechanics,
                                motion_pacing: e.target.value,
                              },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Cinematography */}
                  <div className="p-3 rounded-xl bg-[#0B0E14]/80 border border-white/10 space-y-2.5">
                    <div className="text-[11px] font-semibold text-amber-200">
                      Cinematography (Rule 3)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1">shot_type</label>
                        <input
                          type="text"
                          value={spec.cinematography.shot_type}
                          onChange={(e) =>
                            setSpec((prev) => ({
                              ...prev,
                              cinematography: { ...prev.cinematography, shot_type: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10.5px] text-slate-400 mb-1">
                          camera_movement
                        </label>
                        <input
                          type="text"
                          data-testid="prompt-assembler-input-camera"
                          value={spec.cinematography.camera_movement}
                          onChange={(e) =>
                            setSpec((prev) => ({
                              ...prev,
                              cinematography: {
                                ...prev.cinematography,
                                camera_movement: e.target.value,
                              },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1">lighting</label>
                      <input
                        type="text"
                        value={spec.cinematography.lighting}
                        onChange={(e) =>
                          setSpec((prev) => ({
                            ...prev,
                            cinematography: { ...prev.cinematography, lighting: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1">
                        realism_guardrails (បំបែកដោយសញ្ញាក្បៀស)
                      </label>
                      <input
                        type="text"
                        value={guardrailsText}
                        onChange={(e) =>
                          setSpec((prev) => ({
                            ...prev,
                            cinematography: {
                              ...prev.cinematography,
                              realism_guardrails: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1">negative_prompt</label>
                      <input
                        type="text"
                        value={spec.negative_prompt}
                        onChange={(e) =>
                          setSpec((prev) => ({ ...prev, negative_prompt: e.target.value }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#0F141E] border border-white/15 text-xs text-white focus:border-amber-400/60 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              {tab === "json" && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-amber-200">
                      schema_version: &quot;1.0&quot; JSON Editor
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleApplyRawJson}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 text-[#120d06] text-[11px] font-semibold hover:brightness-110 cursor-pointer"
                      >
                        អនុវត្ត JSON
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void markCopied(
                            "json",
                            JSON.stringify(spec, null, 2),
                            "បានចម្លង JSON Prompt Assembler!"
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-white/15 bg-white/[0.05] text-[11px] text-slate-200 hover:bg-white/[0.1] cursor-pointer"
                      >
                        {copiedKey === "json" ? (
                          <Check className="w-3 h-3 text-emerald-300" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>ចម្លង</span>
                      </button>
                    </div>
                  </div>
                  {rawJsonError && (
                    <div className="px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-400/35 text-[11px] text-rose-200">
                      {rawJsonError}
                    </div>
                  )}
                  <textarea
                    rows={18}
                    value={rawJsonDraft}
                    onChange={(e) => setRawJsonDraft(e.target.value)}
                    spellCheck={false}
                    className="w-full p-3 rounded-xl bg-[#0B0E14] border border-white/15 font-mono text-[11px] text-emerald-100 leading-relaxed focus:border-amber-400/60 focus:outline-none resize-y"
                  />
                </div>
              )}

              {tab === "n8n" && (
                <div className="space-y-4">
                  {/* System Rules block */}
                  <div className="p-3 rounded-xl bg-[#0B0E14] border border-amber-400/25 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-amber-200">
                        System Rule សម្រាប់ LLM node (n8n / Prompt Assembler)
                      </span>
                      <button
                        type="button"
                        data-testid="prompt-assembler-copy-rule"
                        onClick={() =>
                          void markCopied(
                            "rule",
                            PROMPT_ASSEMBLER_SYSTEM_RULE,
                            "បានចម្លង System Rules 1–3 សម្រាប់ n8n LLM node!"
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400/15 border border-amber-300/40 text-[11px] font-semibold text-amber-100 hover:bg-amber-400/25 cursor-pointer"
                      >
                        {copiedKey === "rule" ? (
                          <Check className="w-3 h-3 text-emerald-300" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedKey === "rule" ? "បានចម្លង" : "ចម្លង Rule"}</span>
                      </button>
                    </div>
                    <div className="space-y-2">
                      {PROMPT_ASSEMBLER_RULES_META.map((rule) => (
                        <div
                          key={rule.id}
                          className="p-2.5 rounded-lg bg-[#0F141E] border border-white/10"
                        >
                          <div className="text-[11px] font-semibold text-amber-200">
                            {rule.code} ({rule.titleEn}): {rule.titleKm}
                          </div>
                          <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                            {rule.bodyKm}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* n8n workflow JSON export */}
                  <div className="p-3 rounded-xl bg-[#0B0E14] border border-white/10 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-white">
                          n8n Workflow JSON (Import រួចប្រើបានភ្លាម)
                        </div>
                        <p className="text-[10.5px] text-slate-400">
                          Webhook → Validate & Check Rules 1–3 → LLM Prompt Assembler (Gemini) → Format JSON
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          data-testid="prompt-assembler-copy-n8n"
                          onClick={() =>
                            void markCopied(
                              "n8n",
                              n8nWorkflowString,
                              "បានចម្លង n8n Workflow JSON រួចរាល់!"
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/15 bg-white/[0.06] text-[11px] font-medium text-slate-100 hover:bg-white/[0.12] cursor-pointer"
                        >
                          {copiedKey === "n8n" ? (
                            <Check className="w-3.5 h-3.5 text-emerald-300" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>ចម្លង</span>
                        </button>
                        <button
                          type="button"
                          data-testid="prompt-assembler-download-n8n"
                          onClick={() => {
                            downloadJsonFile(
                              `n8n-prompt-assembler-${spec.scene_id || "scene"}.json`,
                              n8nWorkflowString
                            );
                            onNotify?.("ok", "បានទាញយកឯកសារ n8n Workflow JSON!");
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/45 text-[11px] font-semibold text-sky-100 hover:bg-sky-500/30 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>ទាញយក .json</span>
                        </button>
                      </div>
                    </div>
                    <pre className="p-2.5 rounded-lg bg-[#090C12] border border-white/10 font-mono text-[10px] text-sky-100/90 max-h-56 overflow-auto leading-relaxed">
                      {n8nWorkflowString}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Live Rule Validation + Compiled Output */}
          <div className="flex flex-col overflow-y-auto p-4 gap-3 bg-[#0B0E14]/65">
            {/* Live Rule Checks */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">ពិនិត្យ System Rules (Live)</span>
                <span
                  className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${
                    statusStyles(ruleReport.overallStatus).badge
                  }`}
                >
                  {statusStyles(ruleReport.overallStatus).labelKm}
                </span>
              </div>
              {ruleReport.checks.map((check) => {
                const st = statusStyles(check.status);
                return (
                  <div
                    key={check.id}
                    data-testid={`prompt-assembler-check-${check.id}`}
                    data-status={check.status}
                    className={`p-2.5 rounded-xl border ${st.box}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                        {check.status === "pass" ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                        ) : check.status === "warn" ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                        )}
                        <span>{check.labelKm}</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded border text-[9.5px] font-semibold ${st.badge}`}>
                        {st.labelKm}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-slate-300 leading-relaxed mt-1">
                      {check.messageKm}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                type="button"
                data-testid="prompt-assembler-compile-offline"
                onClick={handleAssembleOffline}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.08] border border-white/15 text-xs font-semibold text-white hover:bg-white/[0.14] cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5 text-amber-300" />
                <span>ផ្គុំ Prompt ភ្លាមៗ (Offline Rules)</span>
              </button>
              <button
                type="button"
                data-testid="prompt-assembler-compile-ai"
                disabled={isAiBusy}
                onClick={() => void handleAssembleWithGemini()}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-[#120d06] text-xs font-bold hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {isAiBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{isAiBusy ? "កំពុងផ្គុំដោយ Gemini..." : "ផ្គុំដោយ AI (Gemini LLM)"}</span>
              </button>
            </div>

            {aiError && (
              <div className="px-3 py-2 rounded-lg bg-rose-500/15 border border-rose-400/35 text-[10.5px] text-rose-200 leading-relaxed">
                {aiError}
              </div>
            )}

            {/* Compiled output */}
            <div className="p-3 rounded-xl bg-[#0F141E] border border-white/10 space-y-2 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-amber-200">compiled_prompt</span>
                <span className="text-[9.5px] text-slate-400 truncate">{compileSourceLabel}</span>
              </div>
              <textarea
                rows={6}
                data-testid="prompt-assembler-output"
                value={spec.compiled_prompt}
                onChange={(e) =>
                  setSpec((prev) => ({ ...prev, compiled_prompt: e.target.value }))
                }
                className="w-full p-2.5 rounded-lg bg-[#0B0E14] border border-white/15 text-[11px] text-amber-50 leading-relaxed focus:border-amber-400/60 focus:outline-none resize-none"
              />
              {compileNotesKm.length > 0 && (
                <ul className="space-y-1 text-[10px] text-amber-200/90 leading-relaxed">
                  {compileNotesKm.map((note, idx) => (
                    <li key={idx}>• {note}</li>
                  ))}
                </ul>
              )}
              <div className="grid grid-cols-2 gap-1.5 pt-1 mt-auto">
                <button
                  type="button"
                  data-testid="prompt-assembler-copy-compiled"
                  onClick={() =>
                    void markCopied(
                      "compiled",
                      spec.compiled_prompt,
                      "បានចម្លង compiled_prompt!"
                    )
                  }
                  className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-white/15 bg-white/[0.05] text-[10.5px] font-medium text-slate-100 hover:bg-white/[0.1] cursor-pointer"
                >
                  {copiedKey === "compiled" ? (
                    <Check className="w-3 h-3 text-emerald-300" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>ចម្លង Prompt</span>
                </button>
                <button
                  type="button"
                  data-testid="prompt-assembler-download-spec"
                  onClick={() => {
                    downloadJsonFile(
                      `${spec.scene_id || "scene"}.prompt-spec.json`,
                      JSON.stringify(spec, null, 2)
                    );
                    onNotify?.("ok", "បានទាញយក JSON Prompt Spec!");
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 text-[10.5px] font-medium text-sky-100 hover:bg-sky-500/25 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>ទាញយក JSON</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
