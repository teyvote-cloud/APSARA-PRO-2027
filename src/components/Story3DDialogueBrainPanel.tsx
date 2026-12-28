import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Copy, RotateCcw, Sparkles } from "lucide-react";
import {
  AGE_CULTURE_ORDER,
  AGE_CULTURE_PROFILE_CATALOG,
  BREATHING_ACTION_META,
  BREATHING_ACTION_ORDER,
  DIALOGUE_ACTION_META,
  DIALOGUE_ACTION_ORDER,
  EVERYDAY_ACTION_META,
  EVERYDAY_ACTION_ORDER,
  EYE_LINE_ACTION_ORDER,
  EYE_LINE_META,
  FACIAL_ACTION_META,
  FACIAL_ACTION_ORDER,
  HAND_GESTURE_META,
  HAND_GESTURE_ORDER,
  HEAD_MOTION_META,
  HEAD_MOTION_ORDER,
  POSTURE_ACTION_META,
  POSTURE_ACTION_ORDER,
  SAMPLE_DIALOGUE_ROUND_1,
  SUGGESTED_EMOTION_BY_DIALOGUE_ACTION,
  buildDialogueMicroBrainForCharacter,
  buildTwoCharacterDialogueRound,
  resolveEffectiveDialogueTurn,
  type ActorDialogueMicroOverride,
  type AgeCultureProfileEnum,
  type CharacterDialogueMicroBrain,
  type DialogueActionEnum,
  type DialogueMicroCues,
} from "../utils/story3dDialogueMicroCues";
import type { DollEmotion } from "../utils/emotionCatalog";
import {
  AGE_SPEECH_STAGES,
  AGE_SPEECH_STAGE_ORDER,
  formatCharacterAgeBadgeKm,
  resolveAgeSpeechPair,
  resolveCharacterAgeInfo,
  type AgeSpeechStageId,
} from "../utils/story3dAgeDialogue";
import type { NearbyPerceptionSnapshot } from "../utils/story3dObjectPerception";
import {
  CROSS_AGE_QA_PAIRS,
  KHMER_REGIONAL_PARTICLES_GUIDE,
  getQaPairsForAgeStage,
} from "../utils/story3dAgeQaCatalog";
import { copyTextSafely } from "../utils/safeClipboard";

type MicroCueCategoryKey =
  | "dialogue_action"
  | "eye_line"
  | "facial_action"
  | "breathing"
  | "head_motion"
  | "hand_gesture"
  | "posture"
  | "everyday_action";

interface CategoryDef {
  key: MicroCueCategoryKey;
  labelKm: string;
  count: number;
  items: readonly string[];
  meta: Readonly<Record<string, { labelKm: string; promptEn: string }>>;
}

const MICRO_CUE_CATEGORIES: readonly CategoryDef[] = [
  {
    key: "dialogue_action",
    labelKm: "ការសន្ទនា",
    count: DIALOGUE_ACTION_ORDER.length,
    items: DIALOGUE_ACTION_ORDER,
    meta: DIALOGUE_ACTION_META,
  },
  {
    key: "eye_line",
    labelKm: "ភ្នែក",
    count: EYE_LINE_ACTION_ORDER.length,
    items: EYE_LINE_ACTION_ORDER,
    meta: EYE_LINE_META,
  },
  {
    key: "facial_action",
    labelKm: "ទឹកមុខ",
    count: FACIAL_ACTION_ORDER.length,
    items: FACIAL_ACTION_ORDER,
    meta: FACIAL_ACTION_META,
  },
  {
    key: "breathing",
    labelKm: "ដង្ហើម",
    count: BREATHING_ACTION_ORDER.length,
    items: BREATHING_ACTION_ORDER,
    meta: BREATHING_ACTION_META,
  },
  {
    key: "head_motion",
    labelKm: "ក្បាល",
    count: HEAD_MOTION_ORDER.length,
    items: HEAD_MOTION_ORDER,
    meta: HEAD_MOTION_META,
  },
  {
    key: "hand_gesture",
    labelKm: "ដៃ",
    count: HAND_GESTURE_ORDER.length,
    items: HAND_GESTURE_ORDER,
    meta: HAND_GESTURE_META,
  },
  {
    key: "posture",
    labelKm: "ឥរិយាបថ",
    count: POSTURE_ACTION_ORDER.length,
    items: POSTURE_ACTION_ORDER,
    meta: POSTURE_ACTION_META,
  },
  {
    key: "everyday_action",
    labelKm: "ប្រចាំថ្ងៃ",
    count: EVERYDAY_ACTION_ORDER.length,
    items: EVERYDAY_ACTION_ORDER,
    meta: EVERYDAY_ACTION_META,
  },
];

const TOTAL_ACTION_COUNT = MICRO_CUE_CATEGORIES.reduce((sum, c) => sum + c.count, 0);

interface Story3DDialogueBrainPanelProps {
  brain: CharacterDialogueMicroBrain;
  characterId?: string;
  archetypeKm?: string;
  override?: ActorDialogueMicroOverride;
  partnerCharacterId?: string | null;
  partnerArchetypeKm?: string;
  partnerOverride?: ActorDialogueMicroOverride;
  sceneRoundId: number;
  nearbyPerception?: NearbyPerceptionSnapshot | null;
  onChangeOverride: (next: ActorDialogueMicroOverride | undefined, suggestedEmotion?: DollEmotion) => void;
  onNotify: (kind: "ok" | "error", text: string) => void;
}

export const Story3DDialogueBrainPanel: React.FC<Story3DDialogueBrainPanelProps> = ({
  brain,
  characterId,
  archetypeKm,
  override,
  partnerCharacterId,
  partnerArchetypeKm,
  partnerOverride,
  sceneRoundId,
  nearbyPerception,
  onChangeOverride,
  onNotify,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [showAgeGuide, setShowAgeGuide] = useState(false);
  const [inspectedStageId, setInspectedStageId] = useState<AgeSpeechStageId | null>(null);
  const [selectedNearbyObjId, setSelectedNearbyObjId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<MicroCueCategoryKey>("dialogue_action");

  const ageInfo = useMemo(
    () => resolveCharacterAgeInfo(characterId ?? "", archetypeKm),
    [characterId, archetypeKm]
  );
  const partnerAgeInfo = useMemo(
    () =>
      partnerCharacterId
        ? resolveCharacterAgeInfo(partnerCharacterId, partnerArchetypeKm)
        : null,
    [partnerCharacterId, partnerArchetypeKm]
  );
  const agePair = useMemo(
    () => resolveAgeSpeechPair(ageInfo, partnerAgeInfo),
    [ageInfo, partnerAgeInfo]
  );
  const activeStageMeta = AGE_SPEECH_STAGES[inspectedStageId ?? ageInfo.stageId];

  const effective = useMemo(
    () => resolveEffectiveDialogueTurn(brain, override),
    [brain, override]
  );

  const currentCat = useMemo(
    () => MICRO_CUE_CATEGORIES.find((c) => c.key === activeCategory) ?? MICRO_CUE_CATEGORIES[0],
    [activeCategory]
  );

  const currentValue =
    activeCategory === "dialogue_action"
      ? effective.dialogue_action
      : effective.micro_cues[activeCategory];

  const handleSelectProfile = (roleProfile: AgeCultureProfileEnum) => {
    const profileMeta = AGE_CULTURE_PROFILE_CATALOG[roleProfile];
    onChangeOverride(
      {
        role_profile: roleProfile,
        dialogue_action: profileMeta.defaultDialogueAction,
        micro_cues: { ...profileMeta.defaultMicroCues },
      },
      SUGGESTED_EMOTION_BY_DIALOGUE_ACTION[profileMeta.defaultDialogueAction]
    );
    onNotify("ok", `បានភ្ជាប់ទម្រង់ «${profileMeta.labelKm}» ទៅខួរក្បាលតួអង្គ`);
  };

  const handleSelectAction = (value: string) => {
    if (activeCategory === "dialogue_action") {
      const action = value as DialogueActionEnum;
      onChangeOverride(
        {
          ...override,
          dialogue_action: action,
        },
        SUGGESTED_EMOTION_BY_DIALOGUE_ACTION[action]
      );
      return;
    }
    const cueKey = activeCategory as keyof DialogueMicroCues;
    onChangeOverride({
      ...override,
      micro_cues: {
        ...override?.micro_cues,
        [cueKey]: value,
      },
    });
  };

  const handleReset = () => {
    onChangeOverride(undefined);
    onNotify("ok", `បានកំណត់ឡើងវិញតាមខួរក្បាលដើម «${brain.roleLabelKm}»`);
  };

  const handleCopyRoundJson = async () => {
    let payload = SAMPLE_DIALOGUE_ROUND_1;
    if (partnerCharacterId) {
      const partnerBrain = buildDialogueMicroBrainForCharacter(partnerCharacterId, "doll");
      if (partnerBrain) {
        payload = buildTwoCharacterDialogueRound(brain, partnerBrain, {
          roundId: sceneRoundId,
          speakerAOverride: override,
          speakerBOverride: partnerOverride,
        });
      }
    }
    await copyTextSafely(JSON.stringify(payload, null, 2));
    onNotify("ok", "បានចម្លង JSON ជុំសន្ទនា A⇄B (16:9 · 180° rule)");
  };

  const roleMeta = AGE_CULTURE_PROFILE_CATALOG[effective.role_profile];

  return (
    <div
      data-testid="story3d-actor-dialogue-brain"
      data-role-profile={effective.role_profile}
      data-dialogue-action={effective.dialogue_action}
      className="flex flex-col gap-1.5 pt-1 border-t border-white/5"
    >
      <div className="flex items-center justify-between gap-1.5">
        <button
          type="button"
          data-testid="story3d-dialogue-brain-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-1 min-w-0 text-left text-[9.5px] text-sky-200 hover:text-white cursor-pointer"
        >
          <Sparkles className="w-2.5 h-2.5 shrink-0 text-sky-300" />
          <span className="font-semibold truncate">
            សកម្មភាព & ការសន្ទនា ({TOTAL_ACTION_COUNT})
          </span>
          <span className="px-1 py-0.2 rounded bg-sky-500/15 border border-sky-400/30 text-[8.5px] text-sky-100 shrink-0">
            {roleMeta.shortLabelKm}
          </span>
          {expanded ? (
            <ChevronUp className="w-3 h-3 shrink-0 text-slate-400" />
          ) : (
            <ChevronDown className="w-3 h-3 shrink-0 text-slate-400" />
          )}
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {override && (
            <button
              type="button"
              data-testid="story3d-dialogue-brain-reset"
              title="កំណត់ឡើងវិញតាមខួរក្បាលដើម"
              onClick={handleReset}
              className="p-0.5 rounded border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-2.5 h-2.5" />
            </button>
          )}
          <button
            type="button"
            data-testid="story3d-dialogue-round-copy"
            title="ចម្លង JSON ជុំសន្ទនា A⇄B (16:9)"
            onClick={handleCopyRoundJson}
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-emerald-400/35 bg-emerald-500/15 text-[8.5px] font-semibold text-emerald-100 hover:bg-emerald-500/25 cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-2.5 h-2.5" />
            <span>A⇄B JSON</span>
          </button>
        </div>
      </div>

      {/* Quick compact summary row always visible */}
      <div className="flex flex-wrap items-center gap-1 text-[8.5px] text-slate-300">
        <span
          data-testid="story3d-actor-age-badge"
          title={`${ageInfo.speechStyleKm} · ប្រើសព្វនាម: ${ageInfo.pronounSelfKm}`}
          className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 text-amber-100 font-semibold"
        >
          {formatCharacterAgeBadgeKm(ageInfo)}
        </span>
        {partnerAgeInfo && (
          <span
            title={`ពេលសន្ទនាជាមួយអាយុ ${partnerAgeInfo.ageLabelKm} → ហៅ «${agePair.partnerAddressKm}» · ខ្លួនឯង «${agePair.selfPronounKm}»`}
            className="px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-400/30 text-emerald-100 truncate max-w-[165px]"
          >
            {agePair.greetingWordKm} · {agePair.selfPronounKm}⇄{agePair.partnerAddressKm}
          </span>
        )}
        <span className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/10">
          {DIALOGUE_ACTION_META[effective.dialogue_action].labelKm}
        </span>
        <span className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/10 truncate max-w-[140px]">
          {EYE_LINE_META[effective.micro_cues.eye_line].labelKm}
        </span>
        <span className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/10 truncate max-w-[155px]">
          {HAND_GESTURE_META[effective.micro_cues.hand_gesture].labelKm}
        </span>
        <span className="px-1.5 py-0.5 rounded bg-white/[0.04] border border-white/10 truncate max-w-[145px]">
          {POSTURE_ACTION_META[effective.micro_cues.posture].labelKm}
        </span>
      </div>

      {/* Verified nearby objects around this character (what it is, how & when to use it) */}
      {nearbyPerception && (
        <div
          data-testid="story3d-actor-nearby-objects"
          className="rounded border border-emerald-400/20 bg-emerald-500/[0.05] px-2 py-1 text-[8px] leading-snug text-emerald-50/90 flex flex-col gap-1"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-emerald-200 truncate">
              វត្ថុនៅជុំវិញខ្លួន ({nearbyPerception.nearby.length})
            </span>
            {nearbyPerception.standingOnKm && (
              <span className="text-[7.5px] text-emerald-100/80 shrink-0">
                ឈរលើ: {nearbyPerception.standingOnKm}
              </span>
            )}
          </div>
          {nearbyPerception.nearby.length > 0 ? (() => {
            const visibleNearby = nearbyPerception.nearby.slice(0, 6);
            const activeObj =
              visibleNearby.find((o) => o.id === selectedNearbyObjId) ??
              nearbyPerception.focused ??
              visibleNearby[0];
            return (
              <>
                <div className="flex flex-wrap gap-1">
                  {visibleNearby.map((obj) => {
                    const isActive = obj.id === activeObj?.id;
                    return (
                      <button
                        key={obj.id}
                        type="button"
                        data-testid={`story3d-nearby-obj-${obj.id}`}
                        aria-pressed={isActive}
                        onClick={() => setSelectedNearbyObjId(obj.id)}
                        title={`${obj.whatIsKm} · ប្រើ: ${obj.howToUseKm} · ពេល: ${obj.whenToUseKm}`}
                        className={`px-1 py-0.5 rounded border text-left transition cursor-pointer ${
                          isActive
                            ? "bg-emerald-500/28 border-emerald-300/60 text-white"
                            : "bg-emerald-500/12 border-emerald-400/25 text-emerald-100 hover:bg-emerald-500/20"
                        }`}
                      >
                        {obj.spokenNameKm} · {obj.directionKm} ({obj.distanceM.toFixed(1)}m)
                      </button>
                    );
                  })}
                </div>
                {activeObj && (
                  <div
                    data-testid="story3d-nearby-obj-knowledge"
                    className="rounded border border-emerald-300/15 bg-black/25 px-1.5 py-1 flex flex-col gap-0.5 text-[7.5px] leading-snug"
                  >
                    <div>
                      <span className="text-emerald-300 font-semibold">ជារបស់អ្វី៖ </span>
                      <span className="text-slate-100">{activeObj.whatIsKm}</span>
                    </div>
                    <div>
                      <span className="text-sky-300 font-semibold">របៀបប្រើ៖ </span>
                      <span className="text-slate-200">{activeObj.howToUseKm}</span>
                    </div>
                    <div>
                      <span className="text-amber-300 font-semibold">ពេលប្រើ៖ </span>
                      <span className="text-slate-200">{activeObj.whenToUseKm}</span>
                    </div>
                  </div>
                )}
              </>
            );
          })() : (
            <span className="text-slate-400">មិនទាន់មានវត្ថុនៅជិតខ្លួនទេ</span>
          )}
        </div>
      )}

      {/* Spoken language style hint for this character's exact age */}
      <div
        data-testid="story3d-actor-age-speech-style"
        className="rounded border border-amber-400/20 bg-amber-500/[0.06] px-2 py-1 text-[8.5px] leading-snug text-amber-50/90 flex flex-col gap-0.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-amber-200 truncate">
            ភាសានិយាយ ({ageInfo.ageLabelKm}): {ageInfo.speechStyleKm}
          </span>
          <button
            type="button"
            data-testid="story3d-age-guide-toggle"
            onClick={() => setShowAgeGuide((v) => !v)}
            className="text-[8px] text-amber-200/90 hover:text-white underline decoration-amber-300/40 shrink-0 cursor-pointer"
          >
            {showAgeGuide ? "លាក់ ៨ខែ–៨៣ឆ្នាំ" : "មើល ៨ខែ–៨៣ឆ្នាំ"}
          </button>
        </div>
        <div className="text-[8px] text-slate-300 truncate">
          សព្វនាម: <span className="text-amber-100">{ageInfo.pronounSelfKm}</span> · ឧទាហរណ៍: «{ageInfo.exampleLineKm}»
        </div>
        {showAgeGuide && (
          <div className="pt-1 mt-0.5 border-t border-amber-300/15 flex flex-col gap-1">
            <div className="grid grid-cols-4 gap-0.5">
              {AGE_SPEECH_STAGE_ORDER.map((stageId) => {
                const st = AGE_SPEECH_STAGES[stageId];
                const isCurrent = stageId === ageInfo.stageId;
                const isInspecting = stageId === (inspectedStageId ?? ageInfo.stageId);
                return (
                  <button
                    key={stageId}
                    type="button"
                    data-testid={`story3d-age-stage-${stageId}`}
                    onClick={() => setInspectedStageId(stageId)}
                    className={`px-1 py-0.5 rounded border text-[8px] leading-tight transition cursor-pointer truncate ${
                      isInspecting
                        ? "bg-amber-400/25 border-amber-300/60 text-amber-50 font-semibold"
                        : isCurrent
                          ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-100"
                          : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07]"
                    }`}
                  >
                    {st.shortAgeKm} · {st.stageLabelKm}
                  </button>
                );
              })}
            </div>
            <div className="rounded bg-black/25 border border-white/10 px-1.5 py-1 text-[8px] text-slate-200 space-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-amber-200">
                  {activeStageMeta.ageRangeLabelKm} ({activeStageMeta.stageLabelKm})
                </span>
                <span className="text-slate-400">
                  {activeStageMeta.paceMode === "reflective"
                    ? "និយាយយឺតៗ"
                    : activeStageMeta.paceMode === "banter"
                      ? "និយាយរហ័ស"
                      : "ល្បឿនមធ្យម"}
                </span>
              </div>
              <div className="text-slate-300">{activeStageMeta.speechStyleKm}</div>
              <div className="text-emerald-200/90">
                ឧទាហរណ៍: «
                {ageInfo.gender === "female"
                  ? activeStageMeta.exampleLineFemaleKm
                  : activeStageMeta.exampleLineMaleKm}
                »
              </div>
              {/* Authentic Khmer Q&A (មួយសួរ មួយឆ្លើយ) for selected age stage */}
              {(() => {
                const stageQaPairs = getQaPairsForAgeStage(activeStageMeta.id);
                if (stageQaPairs.length === 0) return null;
                return (
                  <div
                    data-testid="story3d-age-stage-qa-list"
                    className="pt-1 mt-1 border-t border-white/10 space-y-1"
                  >
                    <div className="text-[7.5px] font-semibold text-sky-200">
                      សន្ទនាមួយសួរ មួយឆ្លើយ (តាមវ័យ & ភេទ)
                    </div>
                    {stageQaPairs.map((pair) => (
                      <div
                        key={pair.id}
                        data-testid={`story3d-qa-pair-${pair.id}`}
                        className="rounded bg-white/[0.04] border border-white/10 px-1.5 py-1 space-y-0.5 text-[7.5px]"
                      >
                        <div className="flex items-center justify-between gap-1 text-amber-200/95">
                          <span className="font-semibold">
                            {pair.categoryLabelKm} ({pair.ageLabelKm}) · {pair.genderPairLabelKm}
                          </span>
                          <span className="text-[7px] text-slate-400 truncate max-w-[110px]">
                            សព្វនាម: {pair.pronounsKm}
                          </span>
                        </div>
                        <div className="text-slate-100">
                          <span className="text-sky-300 font-semibold">{pair.askerRoleKm}៖ </span>
                          «{pair.questionKm}»
                          {pair.questionHintKm ? (
                            <span className="text-slate-400"> ({pair.questionHintKm})</span>
                          ) : null}
                        </div>
                        <div className="text-emerald-100">
                          <span className="text-emerald-300 font-semibold">{pair.responderRoleKm}៖ </span>
                          «{pair.answerKm}»
                          {pair.answerHintKm ? (
                            <span className="text-slate-400"> ({pair.answerHintKm})</span>
                          ) : null}
                        </div>
                        <div className="text-[7px] text-slate-400">{pair.toneNoteKm}</div>
                      </div>
                    ))}
                  </div>
                );
              })()}
              {/* Cross-age example (ចៅ ៨ ឆ្នាំ ⇄ លោកយាយ ៨៣ ឆ្នាំ) */}
              {CROSS_AGE_QA_PAIRS.map((cross) => (
                <div
                  key={cross.id}
                  data-testid={`story3d-cross-qa-${cross.id}`}
                  className="pt-1 mt-1 border-t border-white/10 space-y-0.5 text-[7.5px]"
                >
                  <div className="flex items-center justify-between gap-1 text-fuchsia-200/95">
                    <span className="font-semibold">ឆ្លងវ័យ: {cross.titleKm}</span>
                    <span className="text-[7px] text-slate-400 truncate">{cross.pronounsKm}</span>
                  </div>
                  <div className="text-slate-100">
                    <span className="text-sky-300 font-semibold">{cross.askerRoleKm}៖ </span>
                    «{cross.questionKm}»
                  </div>
                  <div className="text-emerald-100">
                    <span className="text-emerald-300 font-semibold">{cross.responderRoleKm}៖ </span>
                    «{cross.answerKm}»
                  </div>
                </div>
              ))}
              {/* Regional/contextual spoken Khmer particles hint */}
              <div className="pt-1 mt-1 border-t border-white/10 text-[7px] text-slate-300 flex flex-wrap gap-x-1.5 gap-y-0.5">
                <span className="font-semibold text-amber-200/90">ពាក្យបន្ទរខ្មែរ៖</span>
                {KHMER_REGIONAL_PARTICLES_GUIDE.map((pt) => (
                  <span key={pt.wordKm} title={pt.nuanceKm} className="text-slate-200">
                    «{pt.wordKm}»
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {expanded && (
        <div className="flex flex-col gap-1.5 pt-1 border-t border-white/5">
          {/* 4 Age/Culture Profiles */}
          <div className="grid grid-cols-4 gap-0.5">
            {AGE_CULTURE_ORDER.map((profileId) => {
              const pMeta = AGE_CULTURE_PROFILE_CATALOG[profileId];
              const isSelected = effective.role_profile === profileId;
              return (
                <button
                  key={profileId}
                  type="button"
                  data-testid={`story3d-role-profile-${profileId}`}
                  title={pMeta.descriptionKm}
                  onClick={() => handleSelectProfile(profileId)}
                  className={`px-1 py-1 rounded border text-[8.5px] font-semibold transition cursor-pointer truncate ${
                    isSelected
                      ? "bg-amber-400/20 border-amber-300/50 text-amber-100"
                      : "bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  {pMeta.shortLabelKm}
                </button>
              );
            })}
          </div>

          {/* 8 Category Tabs */}
          <div className="grid grid-cols-4 gap-0.5">
            {MICRO_CUE_CATEGORIES.map((cat) => {
              const isActive = cat.key === activeCategory;
              return (
                <button
                  key={cat.key}
                  type="button"
                  data-testid={`story3d-micro-cat-${cat.key}`}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`px-1 py-0.5 rounded border text-[8.5px] transition cursor-pointer truncate ${
                    isActive
                      ? "bg-sky-500/20 border-sky-400/50 text-sky-100 font-semibold"
                      : "bg-white/[0.02] border-white/10 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {cat.labelKm} ({cat.count})
                </button>
              );
            })}
          </div>

          {/* All Enum Actions in Selected Category */}
          <div
            data-testid={`story3d-micro-list-${activeCategory}`}
            className="grid grid-cols-2 content-start auto-rows-max gap-1 max-h-48 overflow-y-auto pr-1"
          >
            {currentCat.items.map((itemKey) => {
              const meta = currentCat.meta[itemKey];
              const isSelected = currentValue === itemKey;
              return (
                <button
                  key={itemKey}
                  type="button"
                  data-testid={`story3d-micro-item-${itemKey}`}
                  title={meta.promptEn}
                  onClick={() => handleSelectAction(itemKey)}
                  className={`min-h-[28px] px-2 py-1.5 rounded border text-left text-[9.5px] leading-normal transition cursor-pointer truncate shrink-0 ${
                    isSelected
                      ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-100 font-semibold"
                      : "bg-white/[0.03] border-white/10 text-slate-200 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  {meta.labelKm}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
