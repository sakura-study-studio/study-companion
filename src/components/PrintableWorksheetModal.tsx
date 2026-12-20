"use client";

import React, { useState } from "react";
import { Printer, X, Eye, EyeOff, Grid3X3 } from "lucide-react";
import {
  ExamItem,
  KnowledgeCard,
  PracticeQuestion,
} from "@/types/study";
import { SUBJECTS } from "@/lib/subjects";

interface PrintableWorksheetModalProps {
  mode: "practice" | "cheatsheet";
  title: string;
  childName: string;
  questions?: PracticeQuestion[];
  cards?: KnowledgeCard[];
  exam?: ExamItem;
  defaultGridStyle?: "jiugongge" | "tianzige";
  onClose: () => void;
}

function CharacterGridBox({
  char,
  faint = false,
  gridStyle = "jiugongge",
}: {
  char?: string;
  faint?: boolean;
  gridStyle?: "jiugongge" | "tianzige";
}) {
  return (
    <div className="relative w-12 h-12 border-[1.5px] border-lavender-700 bg-white flex items-center justify-center">
      <svg
        viewBox="0 0 48 48"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        {gridStyle === "jiugongge" ? (
          <>
            <line
              x1="16"
              y1="0"
              x2="16"
              y2="48"
              stroke="#C4B5FD"
              strokeDasharray="2 2"
              strokeWidth="0.9"
            />
            <line
              x1="32"
              y1="0"
              x2="32"
              y2="48"
              stroke="#C4B5FD"
              strokeDasharray="2 2"
              strokeWidth="0.9"
            />
            <line
              x1="0"
              y1="16"
              x2="48"
              y2="16"
              stroke="#C4B5FD"
              strokeDasharray="2 2"
              strokeWidth="0.9"
            />
            <line
              x1="0"
              y1="32"
              x2="48"
              y2="32"
              stroke="#C4B5FD"
              strokeDasharray="2 2"
              strokeWidth="0.9"
            />
          </>
        ) : (
          <>
            <line
              x1="24"
              y1="0"
              x2="24"
              y2="48"
              stroke="#C4B5FD"
              strokeDasharray="2 2"
              strokeWidth="1"
            />
            <line
              x1="0"
              y1="24"
              x2="48"
              y2="24"
              stroke="#C4B5FD"
              strokeDasharray="2 2"
              strokeWidth="1"
            />
          </>
        )}
      </svg>
      {char && (
        <span
          className={`font-kai-hk text-3xl leading-none relative z-10 ${
            faint ? "text-lavender-300" : "text-gray-900"
          }`}
        >
          {char}
        </span>
      )}
    </div>
  );
}

export function PrintableWorksheetModal({
  mode,
  title,
  childName,
  questions = [],
  cards = [],
  exam,
  defaultGridStyle = "jiugongge",
  onClose,
}: PrintableWorksheetModalProps) {
  const [showAnswerKey, setShowAnswerKey] = useState(true);
  const [gridStyle, setGridStyle] = useState<"jiugongge" | "tianzige">(
    defaultGridStyle
  );

  const todayDisplay = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="fixed inset-0 z-50 bg-lavender-900/45 backdrop-blur-sm overflow-y-auto p-3 md:p-6">
      {/* Control Bar (hidden when printing) */}
      <div className="no-print max-w-[210mm] mx-auto mb-3 flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl px-4 py-3 shadow-soft border border-lavender-200">
        <div className="flex items-center gap-2">
          <span className="text-lg">🖨️</span>
          <div>
            <p className="font-bold text-lavender-900 text-sm">
              A4 Printable Studio
            </p>
            <p className="text-xs text-lavender-600">
              Optimised for A4 AirPrint & PDF export (HK Traditional Chinese + UK English)
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {mode === "practice" && (
            <>
              <button
                onClick={() =>
                  setGridStyle((g) =>
                    g === "jiugongge" ? "tianzige" : "jiugongge"
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-lavender-50 hover:bg-lavender-100 text-lavender-800 text-xs font-semibold border border-lavender-200"
              >
                <Grid3X3 className="w-3.5 h-3.5" />
                {gridStyle === "jiugongge" ? "九宮格" : "田字格"}
              </button>
              <button
                onClick={() => setShowAnswerKey((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-lavender-50 hover:bg-lavender-100 text-lavender-800 text-xs font-semibold border border-lavender-200"
              >
                {showAnswerKey ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                {showAnswerKey ? "Parent Key: ON" : "Parent Key: OFF"}
              </button>
            </>
          )}
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-bold shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Print / Save A4 PDF
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 text-lavender-800"
            aria-label="Close print preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Actual A4 Sheet */}
      <div className="print-sheet max-w-[210mm] mx-auto bg-white rounded-3xl shadow-soft border border-lavender-200 p-8 md:p-10 text-gray-900">
        {/* Sheet Header */}
        <div className="flex items-start justify-between border-b-2 border-lavender-300 pb-4 mb-6">
          <div>
            <p className="text-xs font-bold tracking-wider uppercase text-lavender-600">
              Sakura Desk · HK Primary Study Studio
            </p>
            <h1 className="text-2xl font-extrabold text-lavender-900 mt-0.5">
              {title}
            </h1>
            {exam && (
              <p className="text-xs text-gray-600 mt-1">
                Exam Date: {exam.examDate} · {exam.notes}
              </p>
            )}
          </div>
          <div className="text-right text-xs space-y-1">
            <p className="font-bold text-gray-800">
              Name: <span className="underline decoration-lavender-400">{childName}</span>
            </p>
            <p className="text-gray-600">Date: {todayDisplay}</p>
            <p className="text-lavender-700 font-semibold">
              Self-Check Star: ☆ ☆ ☆
            </p>
          </div>
        </div>

        {mode === "practice" ? (
          <div className="space-y-6">
            {questions.map((q, idx) => {
              const subj = SUBJECTS[q.subject];
              return (
                <div
                  key={q.id}
                  className="print-break-avoid rounded-2xl border border-lavender-200 p-4 bg-lavender-50/20"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-900">
                      Q{idx + 1} · {subj.shortLabel}
                    </span>
                    <span className="text-[11px] text-gray-500">
                      {q.generationMode === "deterministic"
                        ? "Verified Calculation"
                        : "Curriculum Booster"}
                    </span>
                  </div>
                  <p className="font-bold text-base text-gray-900 whitespace-pre-line">
                    {q.prompt}
                  </p>
                  {q.subPrompt && (
                    <p className="text-xs text-gray-600 mt-1">{q.subPrompt}</p>
                  )}

                  {/* Subject-specific writing space */}
                  {q.subject === "math_zh_hk" && (
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="md:col-span-2 border border-dashed border-gray-400 rounded-xl p-3 min-h-[110px] bg-white">
                        <p className="text-[11px] font-semibold text-gray-500 mb-2">
                          橫式（Equation）與答句（Answer Sentence 連單位）：
                        </p>
                        <div className="border-b border-gray-300 h-7 mt-2" />
                        <div className="border-b border-gray-300 h-7 mt-3 flex items-end text-xs text-gray-500">
                          答：
                        </div>
                      </div>
                      <div className="border border-dashed border-gray-400 rounded-xl p-3 min-h-[110px] bg-white">
                        <p className="text-[11px] font-semibold text-gray-500">
                          直式／草稿（Working）：
                        </p>
                      </div>
                    </div>
                  )}

                  {q.subject === "chinese_zh_hk" && (
                    <div className="mt-3 space-y-2">
                      {q.pinyin && (
                        <p className="text-xs text-lavender-700 font-semibold">
                          普教中拼音提示：{q.pinyin}
                        </p>
                      )}
                      {q.options ? (
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          {q.options.map((opt, oi) => (
                            <div
                              key={oi}
                              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
                            >
                              {String.fromCharCode(65 + oi)}. {opt}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {Array.from(q.answer.slice(0, 4)).map((ch, ci) => (
                            <React.Fragment key={ci}>
                              <CharacterGridBox
                                char={ch}
                                faint={true}
                                gridStyle={gridStyle}
                              />
                              <CharacterGridBox gridStyle={gridStyle} />
                              <CharacterGridBox gridStyle={gridStyle} />
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {q.subject === "english_en_gb" && (
                    <div className="mt-3">
                      {q.options ? (
                        <div className="space-y-1.5">
                          {q.options.map((opt, oi) => (
                            <div
                              key={oi}
                              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
                            >
                              {String.fromCharCode(65 + oi)}. {opt}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-3 pt-2">
                          <div className="border-b border-gray-400 h-6" />
                          <div className="border-b border-dashed border-gray-300 h-6" />
                        </div>
                      )}
                    </div>
                  )}

                  {(q.subject === "humanities_zh_hk" ||
                    q.subject === "science_zh_hk") && (
                    <div className="mt-3">
                      {q.options ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {q.options.map((opt, oi) => (
                            <div
                              key={oi}
                              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm bg-white"
                            >
                              {String.fromCharCode(65 + oi)}. {opt}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="space-y-3 pt-2">
                          <div className="border-b border-gray-400 h-6" />
                          <div className="border-b border-gray-400 h-6" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {showAnswerKey && questions.length > 0 && (
              <div className="print-break-avoid mt-8 pt-4 border-t-2 border-dashed border-lavender-300">
                <h2 className="text-sm font-extrabold text-lavender-900 mb-2">
                  Parent Answer Key & Scoring Keywords（家長參考答案及得分關鍵詞）
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  {questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-xl bg-lavender-50/70 border border-lavender-200 p-2.5"
                    >
                      <p className="font-bold text-lavender-900">
                        Q{idx + 1}: {q.answer}
                      </p>
                      <p className="text-gray-600 mt-0.5">{q.hint}</p>
                      {q.scoringKeywords && q.scoringKeywords.length > 0 && (
                        <p className="text-lavender-700 font-semibold mt-1">
                          得分關鍵詞：{q.scoringKeywords.join(" · ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Pre-Exam / Unit Knowledge Cheat Sheet */
          <div className="space-y-4">
            <p className="text-xs text-gray-600">
              Compiled from your Personal Knowledge Vault — revise the starred Must-Know (重點) cards and Scoring Keywords below!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cards.map((card) => {
                const subj = SUBJECTS[card.subject];
                return (
                  <div
                    key={card.id}
                    className="print-break-avoid rounded-2xl border border-lavender-200 p-3.5 bg-white"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-bold text-lavender-800">
                        {subj.emoji} {subj.shortLabel}
                      </span>
                      {card.isMustKnow && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          ★ 重點 Must-Know
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-sm text-gray-900">
                      {card.title}
                      {card.pinyin && (
                        <span className="ml-2 text-xs font-normal text-lavender-700">
                          ({card.pinyin})
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-gray-700 mt-1 leading-relaxed">
                      {card.content}
                    </p>
                    {card.example && (
                      <p className="text-xs text-lavender-800 bg-lavender-50 rounded-lg px-2 py-1 mt-1.5">
                        例：{card.example}
                      </p>
                    )}
                    {card.commonTrap && (
                      <p className="text-[11px] text-rose-700 mt-1">
                        ⚠️ 易錯提醒：{card.commonTrap}
                      </p>
                    )}
                    {card.scoringKeywords && card.scoringKeywords.length > 0 && (
                      <p className="text-[11px] font-semibold text-mint-700 mt-1">
                        🎯 得分關鍵詞：{card.scoringKeywords.join("、")}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
