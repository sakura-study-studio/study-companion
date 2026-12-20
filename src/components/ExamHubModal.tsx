"use client";

import React from "react";
import {
  CheckCircle2,
  Circle,
  FileText,
  Printer,
  Sparkles,
  X,
} from "lucide-react";
import { AppState, ExamItem } from "@/types/study";
import { SubjectBadge } from "./CuteMascot";

interface ExamHubModalProps {
  exam: ExamItem;
  state: AppState;
  onToggleMaterial: (examId: string, materialId: string) => void;
  onPrintCheatSheet: (exam: ExamItem) => void;
  onPrintMistakeBooster: (exam: ExamItem) => void;
  onClose: () => void;
}

export function ExamHubModal({
  exam,
  state,
  onToggleMaterial,
  onPrintCheatSheet,
  onPrintMistakeBooster,
  onClose,
}: ExamHubModalProps) {
  const linkedUnits = state.units.filter((u) =>
    exam.linkedUnitIds.includes(u.id)
  );
  const linkedCards = state.knowledgeCards.filter((c) =>
    exam.linkedUnitIds.includes(c.unitId)
  );
  const examMistakes = state.mistakes.filter(
    (m) => exam.subjects.includes(m.subject) && m.status === "practicing"
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = exam.examDate.split("-").map(Number);
  const daysLeft = Math.max(
    0,
    Math.round((new Date(y, m - 1, d).getTime() - today.getTime()) / 86400000)
  );

  return (
    <div className="fixed inset-0 z-50 bg-lavender-900/40 backdrop-blur-sm overflow-y-auto p-3 md:p-6 flex items-start justify-center">
      <div className="w-full max-w-3xl bg-white rounded-3xl border border-lavender-200 shadow-soft overflow-hidden my-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-lavender-600 to-blossom-400 p-5 md:p-6 text-white flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
              🎯 Exam Countdown & Revision Hub
            </span>
            <h2 className="text-xl md:text-2xl font-extrabold mt-2">
              {exam.title}
            </h2>
            <p className="text-xs md:text-sm text-white/90 mt-1">
              Exam Date: <strong>{exam.examDate}</strong> ({daysLeft}{" "}
              {daysLeft === 1 ? "day" : "days"} to go)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white"
            aria-label="Close Exam Hub"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 md:p-6 space-y-5">
          {exam.notes && (
            <div className="rounded-2xl bg-lavender-50 border border-lavender-200 p-3.5 text-sm text-lavender-900">
              💜 <strong>Revision Tip:</strong> {exam.notes}
            </div>
          )}

          {/* 50/50 人文 / 科學 split indicator */}
          {exam.humanitiesReadyPct !== undefined &&
            exam.scienceReadyPct !== undefined && (
              <div className="rounded-2xl border border-lavender-200 bg-cream-50 p-4">
                <p className="text-xs font-extrabold text-lavender-900 mb-2.5">
                  ⚖️ 50/50 Balance: Humanities (人文) & Science (科學)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-amber-900 mb-1">
                      <span>🌏 小學人文 (50%)</span>
                      <span>{exam.humanitiesReadyPct}%</span>
                    </div>
                    <div className="h-2.5 bg-amber-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full"
                        style={{ width: `${exam.humanitiesReadyPct}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-mint-700 mb-1">
                      <span>🔬 小學科學 (50%)</span>
                      <span>{exam.scienceReadyPct}%</span>
                    </div>
                    <div className="h-2.5 bg-mint-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-mint-500 rounded-full"
                        style={{ width: `${exam.scienceReadyPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

          {/* One-Click Pre-Exam Master Packs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => onPrintCheatSheet(exam)}
              className="flex items-center justify-between rounded-2xl bg-lavender-600 hover:bg-lavender-700 text-white p-4 text-left shadow-sm transition"
            >
              <div>
                <p className="font-extrabold text-sm flex items-center gap-1.5">
                  <Printer className="w-4 h-4" />
                  Print Must-Know Cheat Sheet
                </p>
                <p className="text-xs text-lavender-100 mt-0.5">
                  {linkedCards.length} Knowledge Vault cards compiled for A4
                </p>
              </div>
              <Sparkles className="w-5 h-5 text-cream-200 shrink-0" />
            </button>

            <button
              onClick={() => onPrintMistakeBooster(exam)}
              className="flex items-center justify-between rounded-2xl bg-blossom-500 hover:bg-pink-600 text-white p-4 text-left shadow-sm transition"
            >
              <div>
                <p className="font-extrabold text-sm flex items-center gap-1.5">
                  <Printer className="w-4 h-4" />
                  Print Pre-Exam Mistake Booster
                </p>
                <p className="text-xs text-pink-100 mt-0.5">
                  Fresh practice from {examMistakes.length} active tricky items
                </p>
              </div>
              <FileText className="w-5 h-5 text-cream-200 shrink-0" />
            </button>
          </div>

          {/* Revision Materials Checklist */}
          <div>
            <h3 className="text-sm font-extrabold text-lavender-900 mb-2.5">
              📂 Revision Materials & Practice Papers ({exam.materials.length})
            </h3>
            <div className="space-y-2">
              {exam.materials.map((mat) => (
                <button
                  key={mat.id}
                  onClick={() => onToggleMaterial(exam.id, mat.id)}
                  className={`w-full text-left flex items-start gap-3 rounded-2xl border p-3 transition ${
                    mat.isReviewed
                      ? "bg-mint-50/70 border-mint-200"
                      : "bg-white border-lavender-100 hover:border-lavender-300"
                  }`}
                >
                  {mat.isReviewed ? (
                    <CheckCircle2 className="w-5 h-5 text-mint-500 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-lavender-300 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                      <SubjectBadge subject={mat.subject} compact />
                      <span className="text-[10px] uppercase font-bold text-lavender-600 bg-lavender-50 px-2 py-0.5 rounded-full">
                        {mat.type}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-bold ${
                        mat.isReviewed
                          ? "line-through text-lavender-500"
                          : "text-lavender-900"
                      }`}
                    >
                      {mat.title}
                    </p>
                    <p className="text-xs text-lavender-600 mt-0.5">
                      {mat.summary}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Linked Knowledge Vault Scope */}
          <div>
            <h3 className="text-sm font-extrabold text-lavender-900 mb-2">
              💡 Linked Textbook Units ({linkedUnits.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {linkedUnits.map((u) => (
                <div
                  key={u.id}
                  className="inline-flex items-center gap-2 rounded-xl border border-lavender-200 bg-lavender-50/60 px-3 py-1.5 text-xs font-semibold text-lavender-900"
                >
                  <SubjectBadge subject={u.subject} compact />
                  <span>{u.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
