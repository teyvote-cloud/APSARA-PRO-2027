import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, X } from "lucide-react";
import {
  KHMER_ORTHOGRAPHY_PIPELINE_DATA,
  computeQuizCountdownState,
  getQuizEditorialNoteKm,
} from "../utils/khmerOrthographyPipeline";

interface KhmerQuizOverlayProps {
  isOpen: boolean;
  initialQuestionIndex?: number;
  countdownSec?: number;
  onClose: () => void;
}

export const KhmerQuizOverlay: React.FC<KhmerQuizOverlayProps> = ({
  isOpen,
  initialQuestionIndex = 0,
  countdownSec = 5,
  onClose,
}) => {
  const questions = KHMER_ORTHOGRAPHY_PIPELINE_DATA.quiz_questions;
  const [questionIdx, setQuestionIdx] = useState(
    Math.max(0, Math.min(questions.length - 1, initialQuestionIndex))
  );
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setQuestionIdx(Math.max(0, Math.min(questions.length - 1, initialQuestionIndex)));
    setElapsedSec(0);
  }, [isOpen, initialQuestionIndex, questions.length]);

  useEffect(() => {
    if (!isOpen) return;
    let rafId = 0;
    let lastMs = performance.now();
    const tick = (nowMs: number) => {
      const dt = Math.min(0.1, (nowMs - lastMs) / 1000);
      lastMs = nowMs;
      setElapsedSec((prev) => Math.min(countdownSec + 0.05, prev + dt));
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, questionIdx, countdownSec]);

  if (!isOpen || questions.length === 0) return null;

  const q = questions[questionIdx] ?? questions[0];
  const state = computeQuizCountdownState(elapsedSec, countdownSec);
  const editorialNote = getQuizEditorialNoteKm(q.q);
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * state.progress01;

  const goQuestion = (nextIdx: number) => {
    const wrapped = (nextIdx + questions.length) % questions.length;
    setQuestionIdx(wrapped);
    setElapsedSec(0);
  };

  return (
    <div
      data-testid="khmer-quiz-overlay"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] w-[min(94vw,640px)] rounded-2xl bg-[#0B101A]/94 backdrop-blur-md border border-purple-300/50 shadow-[0_20px_60px_rgba(0,0,0,0.75)] p-4 text-white"
    >
      <div className="flex items-start gap-3">
        {/* 5-Second Circular Countdown Timer */}
        <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
          <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
            <circle
              cx="24"
              cy="24"
              r={radius}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="4"
              fill="none"
            />
            <circle
              cx="24"
              cy="24"
              r={radius}
              stroke={state.revealed ? "#10b981" : "#f59e0b"}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span
            data-testid="khmer-quiz-countdown-num"
            className={`absolute font-mono text-base font-bold ${
              state.revealed ? "text-emerald-300" : "text-amber-200"
            }`}
          >
            {state.revealed ? "✓" : state.remainingSec}
          </span>
        </div>

        {/* Question & Answer */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold text-purple-200">
              សំណួរល្បងប្រាជ្ញា ({questionIdx + 1}/{questions.length}) · Countdown 5s
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="បិទ Quiz Overlay"
              className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-white/[0.06] text-slate-300 hover:text-white hover:bg-white/[0.14] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-sm sm:text-base font-bold leading-snug text-white">{q.q}</div>

          {state.revealed ? (
            <div className="space-y-1 pt-1 border-t border-white/10">
              <div
                data-testid="khmer-quiz-revealed-answer"
                className="text-xs sm:text-sm font-semibold text-emerald-300"
              >
                ✓ ចម្លើយ៖ {q.answer}
              </div>
              {editorialNote && (
                <div className="text-[10.5px] text-amber-200/90">{editorialNote}</div>
              )}
            </div>
          ) : (
            <div className="text-[11px] text-amber-200/85">
              គិតចម្លើយក្នុង {state.remainingSec} វិនាទី…
            </div>
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-white/10">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => goQuestion(questionIdx - 1)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] bg-white/[0.06] border border-white/10 text-slate-200 hover:bg-white/[0.12] cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>មុន</span>
          </button>
          <button
            type="button"
            onClick={() => goQuestion(questionIdx + 1)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] bg-white/[0.06] border border-white/10 text-slate-200 hover:bg-white/[0.12] cursor-pointer"
          >
            <span>បន្ទាប់</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setElapsedSec(0)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] bg-amber-400/15 border border-amber-300/45 text-amber-100 hover:bg-amber-400/25 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>រាប់ឡើងវិញ 5s</span>
          </button>
          {!state.revealed && (
            <button
              type="button"
              onClick={() => setElapsedSec(countdownSec)}
              className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-500/20 border border-emerald-300/50 text-emerald-100 hover:bg-emerald-500/30 cursor-pointer"
            >
              បង្ហាញភ្លាម
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
