import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Loader2,
  Plus,
  Sparkles,
  Wand2,
} from "lucide-react";
import { fetchJsonSafe } from "../utils/safeFetchJson";
import type { Story3DScenePropType } from "../utils/story3dSceneProps";
import type { Story3DProject, Story3DScene } from "../utils/story3dState";
import {
  analyzeProjectSceneProps,
  analyzeSceneStoryProps,
  buildScenePropAnalysisRequestBody,
  mergeAiScenePropSuggestions,
  type AiScenePropAnalysisPayload,
  type PropNeedPriority,
  type ScenePropAnalysisResult,
  type ScenePropRecommendation,
} from "../utils/story3dScenePropAnalyzer";

interface Story3DScenePropAnalyzerPanelProps {
  project: Story3DProject;
  activeScene: Story3DScene;
  activeSceneIndex: number;
  onJumpToScene: (sceneIndex: number) => void;
  onAutoPlaceForScene: (sceneId: string, propTypes: readonly Story3DScenePropType[]) => void;
  onAutoPlaceAllScenes: (
    plan: ReadonlyArray<{ sceneId: string; propTypes: readonly Story3DScenePropType[] }>
  ) => void;
}

type ViewTab = "current" | "all";

function getPriorityStyle(priority: PropNeedPriority): { labelKm: string; className: string } {
  if (priority === "required") {
    return {
      labelKm: "ចាំបាច់",
      className: "bg-rose-500/18 border-rose-400/45 text-rose-200",
    };
  }
  if (priority === "recommended") {
    return {
      labelKm: "គួរមាន",
      className: "bg-amber-500/16 border-amber-400/40 text-amber-200",
    };
  }
  return {
    labelKm: "បរិយាកាស",
    className: "bg-sky-500/15 border-sky-400/35 text-sky-200",
  };
}

export const Story3DScenePropAnalyzerPanel: React.FC<Story3DScenePropAnalyzerPanelProps> = ({
  project,
  activeScene,
  activeSceneIndex,
  onJumpToScene,
  onAutoPlaceForScene,
  onAutoPlaceAllScenes,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [viewTab, setViewTab] = useState<ViewTab>("current");
  const [isAnalyzingAi, setIsAnalyzingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResultsByScene, setAiResultsByScene] = useState<
    Record<string, AiScenePropAnalysisPayload>
  >({});

  // Recompute local + merged AI analysis reactively whenever scene text, background, actors, or placed props change
  const projectAnalysis = useMemo(() => {
    const base = analyzeProjectSceneProps(project);
    const scenes = base.scenes.map((res, idx) => {
      const aiPayload = aiResultsByScene[res.sceneId];
      if (!aiPayload) return res;
      return mergeAiScenePropSuggestions(project.scenes[idx], idx, res, aiPayload);
    });
    let totalMissingCount = 0;
    let totalRequiredMissingCount = 0;
    let scenesWithMissingCount = 0;
    for (const s of scenes) {
      totalMissingCount += s.missingCount;
      totalRequiredMissingCount += s.requiredMissingCount;
      if (s.missingCount > 0) scenesWithMissingCount += 1;
    }
    return {
      scenes,
      totalMissingCount,
      totalRequiredMissingCount,
      scenesWithMissingCount,
    };
  }, [project, aiResultsByScene]);

  const currentAnalysis: ScenePropAnalysisResult = useMemo(() => {
    const found = projectAnalysis.scenes.find((s) => s.sceneId === activeScene.id);
    if (found) return found;
    const local = analyzeSceneStoryProps(activeScene, activeSceneIndex);
    const aiPayload = aiResultsByScene[activeScene.id];
    return aiPayload
      ? mergeAiScenePropSuggestions(activeScene, activeSceneIndex, local, aiPayload)
      : local;
  }, [projectAnalysis, activeScene, activeSceneIndex, aiResultsByScene]);

  const missingPropTypes = useMemo(
    () => currentAnalysis.recommendations.filter((r) => r.status === "missing").map((r) => r.propType),
    [currentAnalysis]
  );

  const missingItems = useMemo(
    () => currentAnalysis.recommendations.filter((r) => r.status === "missing"),
    [currentAnalysis]
  );
  const bgItems = useMemo(
    () => currentAnalysis.recommendations.filter((r) => r.status === "in_background"),
    [currentAnalysis]
  );
  const presentItems = useMemo(
    () => currentAnalysis.recommendations.filter((r) => r.status === "present_prop"),
    [currentAnalysis]
  );

  const handleRunDeepAiAnalysis = async () => {
    setIsAnalyzingAi(true);
    setAiError(null);
    try {
      const body = buildScenePropAnalysisRequestBody(
        activeScene,
        activeSceneIndex,
        project.titleKm
      );
      const data = await fetchJsonSafe<AiScenePropAnalysisPayload>("/api/story3d/analyze-scene-props", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setAiResultsByScene((prev) => ({
        ...prev,
        [activeScene.id]: data,
      }));
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "មិនអាចភ្ជាប់ AI បានទេ — កំពុងបង្ហាញលទ្ធផលវិភាគក្នុងម៉ាស៊ីន។"
      );
    } finally {
      setIsAnalyzingAi(false);
    }
  };

  const handleAutoPlaceCurrentMissing = () => {
    if (missingPropTypes.length === 0) return;
    onAutoPlaceForScene(activeScene.id, missingPropTypes);
  };

  const handleAutoPlaceAllMissing = () => {
    const plan = projectAnalysis.scenes
      .map((s) => ({
        sceneId: s.sceneId,
        propTypes: s.recommendations.filter((r) => r.status === "missing").map((r) => r.propType),
      }))
      .filter((entry) => entry.propTypes.length > 0);
    if (plan.length === 0) return;
    onAutoPlaceAllScenes(plan);
  };

  const renderRecommendationRow = (rec: ScenePropRecommendation, sceneId: string) => {
    const prio = getPriorityStyle(rec.priority);
    const isMissing = rec.status === "missing";
    const isInBg = rec.status === "in_background";
    return (
      <div
        key={rec.propType}
        data-testid={`story3d-prop-rec-${rec.propType}`}
        className={`flex items-start justify-between gap-2 px-2 py-1.5 rounded-md border text-[10.5px] transition ${
          isMissing
            ? rec.priority === "required"
              ? "bg-rose-500/[0.07] border-rose-400/30"
              : "bg-amber-500/[0.06] border-amber-400/25"
            : isInBg
              ? "bg-slate-800/45 border-white/10"
              : "bg-emerald-500/[0.07] border-emerald-400/25"
        }`}
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-100 truncate">{rec.nameKm}</span>
            <span className={`px-1.5 py-0.2 rounded border text-[9px] font-medium ${prio.className}`}>
              {prio.labelKm}
            </span>
            {rec.source === "ai" && (
              <span className="inline-flex items-center gap-0.5 px-1 py-0.2 rounded bg-cyan-500/18 border border-cyan-400/35 text-[8.5px] font-semibold text-cyan-200">
                <Sparkles className="w-2.5 h-2.5" />
                AI
              </span>
            )}
          </div>
          <p className="text-[9.5px] text-slate-300 leading-snug">{rec.reasonKm}</p>
          {rec.evidenceText && (
            <div className="text-[9px] text-slate-400 truncate">
              ភស្តុតាង៖ «{rec.evidenceText}» · {rec.categoryLabelKm}
            </div>
          )}
        </div>

        <div className="shrink-0 pt-0.5">
          {rec.status === "present_prop" ? (
            <span className="inline-flex items-center gap-1 px-1.5 py-1 rounded-md bg-emerald-500/18 border border-emerald-400/35 text-[9.5px] font-semibold text-emerald-200">
              <CheckCircle2 className="w-3 h-3" />
              មានហើយ
            </span>
          ) : isInBg ? (
            <button
              type="button"
              onClick={() => onAutoPlaceForScene(sceneId, [rec.propType])}
              title="មានក្នុងផ្ទៃខាងក្រោយរួចហើយ — ចុចបើចង់ដាក់វត្ថុ 3D អន្តរកម្មបន្ថែម"
              className="inline-flex items-center gap-1 px-1.5 py-1 rounded-md bg-white/[0.06] hover:bg-sky-500/20 border border-white/15 hover:border-sky-400/45 text-[9.5px] font-medium text-slate-200 hover:text-sky-100 cursor-pointer transition"
            >
              <Plus className="w-2.5 h-2.5" />
              ដាក់ថែម
            </button>
          ) : (
            <button
              type="button"
              data-testid={`story3d-auto-place-one-${rec.propType}`}
              onClick={() => onAutoPlaceForScene(sceneId, [rec.propType])}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-cyan-500/22 hover:bg-cyan-500/35 border border-cyan-300/55 text-[10px] font-semibold text-cyan-50 cursor-pointer transition"
            >
              <Plus className="w-3 h-3" />
              ដាក់
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      data-testid="story3d-scene-prop-analyzer"
      className="p-2.5 rounded-lg bg-[#0B0E14] border border-cyan-400/25 flex flex-col gap-2"
    >
      {/* Collapsible Header */}
      <button
        type="button"
        data-testid="story3d-prop-analyzer-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex items-center justify-between gap-2 w-full text-left cursor-pointer"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <Boxes className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
          <span className="text-[10.5px] font-semibold text-cyan-200 truncate">
            វិភាគសាច់រឿង &amp; រកវត្ថុខ្វះ
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {currentAnalysis.missingCount > 0 ? (
            <span
              data-testid="story3d-prop-analyzer-missing-badge"
              className={`px-1.5 py-0.5 rounded border text-[9.5px] font-semibold ${
                currentAnalysis.requiredMissingCount > 0
                  ? "bg-rose-500/20 border-rose-400/50 text-rose-200"
                  : "bg-amber-500/18 border-amber-400/45 text-amber-200"
              }`}
            >
              ខ្វះ {currentAnalysis.missingCount}
            </span>
          ) : (
            <span className="px-1.5 py-0.5 rounded border bg-emerald-500/16 border-emerald-400/35 text-[9.5px] font-semibold text-emerald-200">
              គ្រប់គ្រាន់
            </span>
          )}
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="flex flex-col gap-2 pt-1.5 border-t border-white/10">
          {/* Switch between Current Scene & All Scenes */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="inline-flex rounded-md bg-white/[0.04] border border-white/10 overflow-hidden text-[10px]">
              <button
                type="button"
                data-testid="story3d-prop-analyzer-tab-current"
                onClick={() => setViewTab("current")}
                className={`px-2 py-1 font-semibold cursor-pointer transition ${
                  viewTab === "current"
                    ? "bg-cyan-500/25 text-cyan-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                ឈុតទី {activeSceneIndex + 1}
              </button>
              <button
                type="button"
                data-testid="story3d-prop-analyzer-tab-all"
                onClick={() => setViewTab("all")}
                className={`inline-flex items-center gap-1 px-2 py-1 border-l border-white/10 font-semibold cursor-pointer transition ${
                  viewTab === "all"
                    ? "bg-cyan-500/25 text-cyan-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Layers className="w-2.5 h-2.5" />
                <span>
                  គ្រប់ឈុត ({project.scenes.length})
                  {projectAnalysis.totalMissingCount > 0
                    ? ` · ខ្វះ ${projectAnalysis.totalMissingCount}`
                    : ""}
                </span>
              </button>
            </div>

            {viewTab === "current" && (
              <button
                type="button"
                data-testid="story3d-prop-analyzer-ai-btn"
                disabled={isAnalyzingAi}
                onClick={() => void handleRunDeepAiAnalysis()}
                title="ឱ្យ Gemini វិភាគអត្ថន័យជ្រៅនៃឈុតនេះ ដើម្បីរកវត្ថុដែលខ្វះបន្ថែម"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-amber-300/45 bg-amber-400/14 hover:bg-amber-400/25 text-amber-100 text-[10px] font-semibold cursor-pointer disabled:opacity-55 transition shrink-0"
              >
                {isAnalyzingAi ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3 text-amber-300" />
                )}
                <span>{isAnalyzingAi ? "កំពុងវិភាគ..." : "AI វិភាគជ្រៅ"}</span>
              </button>
            )}
          </div>

          {viewTab === "current" ? (
            <>
              {/* Meaning summary + detected themes */}
              <div className="p-2 rounded-md bg-white/[0.03] border border-white/10 space-y-1.5">
                <p
                  data-testid="story3d-prop-analyzer-summary"
                  className="text-[10px] text-slate-200 leading-relaxed"
                >
                  {currentAnalysis.summaryKm}
                </p>
                {currentAnalysis.detectedThemesKm.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {currentAnalysis.detectedThemesKm.map((theme) => (
                      <span
                        key={theme}
                        className="px-1.5 py-0.5 rounded bg-cyan-500/14 border border-cyan-400/30 text-[9px] text-cyan-100"
                      >
                        {theme}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {aiError && (
                <div className="flex items-start gap-1.5 px-2 py-1.5 rounded-md bg-rose-950/50 border border-rose-400/35 text-[9.5px] text-rose-100">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-300 mt-0.5" />
                  <span>{aiError}</span>
                </div>
              )}

              {/* Primary Auto-Place CTA for current scene */}
              {missingPropTypes.length > 0 && (
                <button
                  type="button"
                  data-testid="story3d-auto-place-scene-btn"
                  onClick={handleAutoPlaceCurrentMissing}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 hover:brightness-110 text-[#04151a] text-[11px] font-bold shadow-sm cursor-pointer transition"
                >
                  <Wand2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    ចាប់យក &amp; ដាក់វត្ថុខ្វះទាំងអស់ ({missingPropTypes.length} វត្ថុ)
                  </span>
                </button>
              )}

              {/* Recommendations list */}
              {currentAnalysis.recommendations.length === 0 ? (
                <div className="px-2.5 py-3 rounded-md bg-white/[0.02] border border-dashed border-white/15 text-[10px] text-slate-400 text-center leading-relaxed">
                  មិនទាន់រកឃើញវត្ថុជាក់លាក់ពីអត្ថន័យឈុតនេះទេ — សាកល្បងសរសេរសន្ទនាបន្ថែម ឬចុច{" "}
                  <strong className="text-amber-200">AI វិភាគជ្រៅ</strong>។
                </div>
              ) : (
                <div className="flex flex-col gap-1.5 max-h-[245px] overflow-y-auto pr-0.5">
                  {missingItems.length > 0 && (
                    <div className="text-[9.5px] font-semibold text-rose-200/90 px-0.5">
                      វត្ថុដែលខ្វះ &amp; ត្រូវការ ({missingItems.length})
                    </div>
                  )}
                  {missingItems.map((rec) => renderRecommendationRow(rec, activeScene.id))}

                  {bgItems.length > 0 && (
                    <div className="flex items-center gap-1 text-[9.5px] font-semibold text-slate-400 px-0.5 pt-1">
                      <Eye className="w-3 h-3" />
                      <span>មានក្នុងផ្ទៃខាងក្រោយរួច ({bgItems.length})</span>
                    </div>
                  )}
                  {bgItems.map((rec) => renderRecommendationRow(rec, activeScene.id))}

                  {presentItems.length > 0 && (
                    <div className="flex items-center gap-1 text-[9.5px] font-semibold text-emerald-300/90 px-0.5 pt-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>បានដាក់ក្នុងឈុតរួច ({presentItems.length})</span>
                    </div>
                  )}
                  {presentItems.map((rec) => renderRecommendationRow(rec, activeScene.id))}
                </div>
              )}
            </>
          ) : (
            /* ALL SCENES OVERVIEW */
            <div className="flex flex-col gap-2">
              {projectAnalysis.totalMissingCount > 0 ? (
                <button
                  type="button"
                  data-testid="story3d-auto-place-all-scenes-btn"
                  onClick={handleAutoPlaceAllMissing}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-emerald-500 hover:brightness-110 text-[#0c1208] text-[11px] font-bold shadow-sm cursor-pointer transition"
                >
                  <Wand2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    ដាក់វត្ថុខ្វះគ្រប់ឈុត ({projectAnalysis.totalMissingCount} វត្ថុ ·{" "}
                    {projectAnalysis.scenesWithMissingCount} ឈុត)
                  </span>
                </button>
              ) : (
                <div className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-emerald-500/12 border border-emerald-400/35 text-[10.5px] font-semibold text-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>គ្រប់ឈុតទាំងអស់មានវត្ថុសំខាន់ៗគ្រប់គ្រាន់ហើយ!</span>
                </div>
              )}

              <div className="flex flex-col gap-1.5 max-h-[260px] overflow-y-auto pr-0.5">
                {projectAnalysis.scenes.map((scRes) => {
                  const isActive = scRes.sceneId === activeScene.id;
                  const missingList = scRes.recommendations.filter((r) => r.status === "missing");
                  return (
                    <div
                      key={scRes.sceneId}
                      data-testid={`story3d-prop-scene-summary-${scRes.sceneIndex}`}
                      className={`p-2 rounded-md border transition space-y-1.5 ${
                        isActive
                          ? "bg-cyan-500/[0.09] border-cyan-300/50"
                          : "bg-white/[0.025] border-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onJumpToScene(scRes.sceneIndex);
                            setViewTab("current");
                          }}
                          className="text-left min-w-0 flex-1 cursor-pointer group"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-amber-200">
                              ឈុត {scRes.sceneIndex + 1}
                            </span>
                            <span className="text-[10.5px] font-semibold text-white group-hover:text-cyan-200 truncate">
                              {scRes.sceneTitleKm}
                            </span>
                          </div>
                          <div className="text-[9px] text-slate-400 truncate">
                            {scRes.backgroundLabelKm}
                            {scRes.detectedThemesKm.length > 0
                              ? ` · ${scRes.detectedThemesKm.slice(0, 2).join(", ")}`
                              : ""}
                          </div>
                        </button>

                        {missingList.length > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              onAutoPlaceForScene(
                                scRes.sceneId,
                                missingList.map((m) => m.propType)
                              )
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-cyan-500/22 hover:bg-cyan-500/35 border border-cyan-300/50 text-[9.5px] font-semibold text-cyan-50 cursor-pointer shrink-0 transition"
                          >
                            <Wand2 className="w-2.5 h-2.5" />
                            <span>ដាក់ ({missingList.length})</span>
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-[9px] font-semibold text-emerald-200 shrink-0">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            គ្រប់
                          </span>
                        )}
                      </div>

                      {missingList.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {missingList.slice(0, 6).map((m) => (
                            <span
                              key={m.propType}
                              className="px-1.5 py-0.5 rounded bg-black/35 border border-white/10 text-[9px] text-slate-200"
                            >
                              {m.nameKm}
                            </span>
                          ))}
                          {missingList.length > 6 && (
                            <span className="px-1.5 py-0.5 text-[9px] text-slate-400">
                              +{missingList.length - 6}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
