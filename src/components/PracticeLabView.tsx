"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Printer,
  RefreshCw,
  Sparkles,
  Trophy,
  Volume2,
} from "lucide-react";
import {
  AppState,
  ChineseVoiceMode,
  MistakeItem,
  PracticeQuestion,
  SubjectId,
} from "@/types/study";
import { SUBJECT_LIST } from "@/lib/subjects";
import { SubjectBadge } from "./CuteMascot";
import {
  generateDailyBoosterSet,
  generateSimilarQuestion,
} from "@/lib/practiceGenerator";
import { playSoftChime, speakText } from "@/lib/speech";

interface PracticeLabViewProps {
  state: AppState;
  onRecordMistakePass: (mistakeId: string) => void;
  onOpenPrintQuestions: (title: string, questions: PracticeQuestion[]) => void;
}

export function PracticeLabView({
  state,
  onRecordMistakePass,
  onOpenPrintQuestions,
}: PracticeLabViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "all">("all");
  const [chineseVoice, setChineseVoice] = useState<ChineseVoiceMode>(
    state.settings.chineseVoiceDefault
  );
  const [showPinyin, setShowPinyin] = useState<boolean>(
    state.settings.showPinyinByDefault
  );
  const [activeQuestions, setActiveQuestions] = useState<PracticeQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<
    null | { ok: boolean; message: string }
  >(null);

  const activeMistakes = state.mistakes.filter(
    (m) =>
      m.status === "practicing" &&
      (subjectFilter === "all" || m.subject === subjectFilter)
  );
  const masteredMistakes = state.mistakes.filter(
    (m) =>
      m.status === "mastered" &&
      (subjectFilter === "all" || m.subject === subjectFilter)
  );

  const currentQuestion = activeQuestions[currentIdx];

  function startDailyBooster() {
    const qs = generateDailyBoosterSet(
      state.mistakes,
      state.knowledgeCards,
      chineseVoice
    );
    setActiveQuestions(qs);
    setCurrentIdx(0);
    setTypedAnswer("");
    setShowHint(false);
    setFeedback(null);
  }

  function startSinglePractice(mistake: MistakeItem) {
    const linkedCard = state.knowledgeCards.find(
      (c) => c.id === mistake.linkedCardId
    );
    const q1 = generateSimilarQuestion(mistake, chineseVoice, linkedCard);
    const q2 = generateSimilarQuestion(mistake, chineseVoice, linkedCard);
    setActiveQuestions([q1, q2]);
    setCurrentIdx(0);
    setTypedAnswer("");
    setShowHint(false);
    setFeedback(null);
  }

  function checkAnswer(submittedValue?: string) {
    if (!currentQuestion) return;
    const raw = (submittedValue ?? typedAnswer).trim();
    if (!raw) return;

    const cleanUser = raw.toLowerCase().replace(/\s+/g, "");
    const cleanAns = currentQuestion.answer
      .toLowerCase()
      .replace(/\s+/g, "");

    const ok =
      cleanUser === cleanAns ||
      (currentQuestion.scoringKeywords &&
        currentQuestion.scoringKeywords.some((kw) =>
          raw.includes(kw)
        ));

    if (ok) {
      playSoftChime();
      setFeedback({
        ok: true,
        message: "Brilliant! You nailed this similar question! 🌟 +1 mastery step!",
      });
      if (currentQuestion.mistakeId) {
        onRecordMistakePass(currentQuestion.mistakeId);
      }
    } else {
      setFeedback({
        ok: false,
        message: `Almost there! Correct answer: “${currentQuestion.answer}”. Check the hint and try another fresh one!`,
      });
    }
  }

  function nextQuestion() {
    if (currentIdx + 1 < activeQuestions.length) {
      setCurrentIdx((i) => i + 1);
      setTypedAnswer("");
      setShowHint(false);
      setFeedback(null);
    } else {
      setActiveQuestions([]);
      setCurrentIdx(0);
      setFeedback(null);
    }
  }

  function handlePrintAllActive() {
    const pool = activeMistakes.length > 0 ? activeMistakes : state.mistakes.slice(0, 4);
    const qs = pool.map((m) =>
      generateSimilarQuestion(
        m,
        chineseVoice,
        state.knowledgeCards.find((c) => c.id === m.linkedCardId)
      )
    );
    onOpenPrintQuestions(
      `${state.settings.childName}'s Personalised Skill Booster`,
      qs
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-lavender-900 flex items-center gap-2">
            <FlaskConical className="w-6 h-6 text-lavender-600" />
            Practice Lab — Turn Tricky Items into Superpowers!
          </h2>
          <p className="text-xs md:text-sm text-lavender-600 mt-1">
            Solve similar generated questions across 2 checks to graduate each mistake onto your Visual Mastery Shelf.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Putonghua (普教中) vs Cantonese dictation toggle */}
          <button
            onClick={() =>
              setChineseVoice((v) => (v === "zh-CN" ? "zh-HK" : "zh-CN"))
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blossom-50 border border-blossom-200 text-pink-800 text-xs font-bold"
            title="Switch Chinese dictation voice"
          >
            <Volume2 className="w-3.5 h-3.5" />
            {chineseVoice === "zh-CN" ? "普通話 (普教中)" : "粵語 (Cantonese)"}
          </button>

          <button
            onClick={() => setShowPinyin((v) => !v)}
            className="px-3 py-2 rounded-xl bg-lavender-50 border border-lavender-200 text-lavender-800 text-xs font-bold"
          >
            Pinyin: {showPinyin ? "ON" : "OFF"}
          </button>

          <button
            onClick={startDailyBooster}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            Start 5-Min Booster
          </button>

          <button
            onClick={handlePrintAllActive}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-lavender-50 text-lavender-800 border border-lavender-300 text-xs font-extrabold"
          >
            <Printer className="w-4 h-4" />
            Print A4 Sheet
          </button>
        </div>
      </div>

      {/* Interactive Practice Runner */}
      {currentQuestion && (
        <div className="rounded-3xl bg-gradient-to-br from-white to-lavender-50/80 border-2 border-lavender-400 p-5 md:p-6 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-lavender-600 text-white text-xs font-extrabold">
                Question {currentIdx + 1} of {activeQuestions.length}
              </span>
              <SubjectBadge subject={currentQuestion.subject} compact />
              <span className="text-[11px] font-bold text-lavender-600 bg-white px-2.5 py-0.5 rounded-full border border-lavender-200">
                {currentQuestion.generationMode === "deterministic"
                  ? "✓ Verified Maths Generator"
                  : "✨ Curriculum-Aligned"}
              </span>
            </div>
            <button
              onClick={() => setActiveQuestions([])}
              className="text-xs font-bold text-lavender-500 hover:text-lavender-800"
            >
              Close Quiz
            </button>
          </div>

          <h3 className="text-lg md:text-xl font-extrabold text-lavender-900 whitespace-pre-line">
            {currentQuestion.prompt}
          </h3>
          {currentQuestion.subPrompt && (
            <p className="text-xs md:text-sm text-lavender-600 mt-1">
              {currentQuestion.subPrompt}
            </p>
          )}

          {/* Audio dictation button + Pinyin badge */}
          {(currentQuestion.audioText || currentQuestion.pinyin) && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {currentQuestion.audioText && (
                <button
                  onClick={() =>
                    speakText(
                      currentQuestion.audioText!,
                      currentQuestion.audioLang ||
                        (currentQuestion.subject === "english_en_gb"
                          ? "en-GB"
                          : chineseVoice)
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-blossom-500 hover:bg-pink-600 text-white text-xs font-extrabold shadow-sm"
                >
                  <Volume2 className="w-4 h-4" />
                  {currentQuestion.subject === "english_en_gb"
                    ? "Listen (British English)"
                    : chineseVoice === "zh-CN"
                    ? "朗讀聽寫（普通話 · 普教中）"
                    : "朗讀聽寫（粵語）"}
                </button>
              )}
              {showPinyin && currentQuestion.pinyin && (
                <span className="px-3 py-1.5 rounded-xl bg-lavender-100 text-lavender-800 text-xs font-bold">
                  拼音：{currentQuestion.pinyin}
                </span>
              )}
            </div>
          )}

          {/* Answer Area */}
          <div className="mt-4">
            {currentQuestion.isMultipleChoice && currentQuestion.options ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    disabled={feedback !== null}
                    onClick={() => checkAnswer(opt)}
                    className="text-left rounded-2xl border border-lavender-200 bg-white hover:border-lavender-500 hover:bg-lavender-50 px-4 py-3 text-sm font-bold text-lavender-900 transition disabled:opacity-70"
                  >
                    <span className="inline-block w-6 text-lavender-500 font-extrabold">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !feedback) checkAnswer();
                  }}
                  placeholder={
                    currentQuestion.subject === "english_en_gb"
                      ? "Type your British English answer..."
                      : "輸入你的答案（或於紙上作答後核對）..."
                  }
                  className="flex-1 rounded-2xl border-2 border-lavender-200 focus:border-lavender-500 focus:outline-none bg-white px-4 py-3 text-base font-bold text-lavender-900"
                />
                <button
                  onClick={() => checkAnswer()}
                  disabled={feedback !== null}
                  className="px-6 py-3 rounded-2xl bg-lavender-600 hover:bg-lavender-700 text-white text-sm font-extrabold shadow-sm disabled:opacity-50"
                >
                  Check Answer
                </button>
              </div>
            )}
          </div>

          {/* Hint Toggle */}
          <div className="mt-3 flex items-center justify-between flex-wrap gap-2">
            <button
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1 text-xs font-bold text-lavender-600 hover:text-lavender-800"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {showHint ? "Hide School Hint" : "Need a gentle hint?"}
            </button>
            {feedback && (
              <button
                onClick={nextQuestion}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-mint-500 hover:bg-mint-700 text-white text-xs font-extrabold shadow-sm"
              >
                {currentIdx + 1 < activeQuestions.length
                  ? "Next Question →"
                  : "Finish Practice! 🎉"}
              </button>
            )}
          </div>

          {showHint && (
            <div className="mt-2.5 rounded-2xl bg-cream-100 border border-cream-200 p-3 text-xs text-amber-950 font-semibold">
              💡 <strong>Hint:</strong> {currentQuestion.hint}
            </div>
          )}

          {feedback && (
            <div
              className={`mt-3 rounded-2xl p-3.5 text-sm font-bold border ${
                feedback.ok
                  ? "bg-mint-50 border-mint-200 text-mint-700"
                  : "bg-blossom-50 border-blossom-200 text-pink-800"
              }`}
            >
              {feedback.message}
              {currentQuestion.subject === "chinese_zh_hk" && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-lavender-700">
                    標準繁體字形對照：
                  </span>
                  <span className="font-kai-hk text-3xl px-3 py-1 bg-white rounded-xl border border-lavender-200 text-lavender-900">
                    {currentQuestion.answer}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Subject Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setSubjectFilter("all")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
            subjectFilter === "all"
              ? "bg-lavender-600 text-white border-lavender-600"
              : "bg-white text-lavender-700 border-lavender-200 hover:bg-lavender-50"
          }`}
        >
          All Subjects ({state.mistakes.filter((m) => m.status === "practicing").length})
        </button>
        {SUBJECT_LIST.map((s) => (
          <button
            key={s.id}
            onClick={() => setSubjectFilter(s.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
              subjectFilter === s.id
                ? "bg-lavender-600 text-white border-lavender-600"
                : "bg-white text-lavender-700 border-lavender-200 hover:bg-lavender-50"
            }`}
          >
            {s.emoji} {s.shortLabel}
          </button>
        ))}
      </div>

      {/* Active Tricky Puzzles */}
      <div>
        <h3 className="text-sm font-extrabold text-lavender-900 mb-3">
          🧩 Active Tricky Challenges ({activeMistakes.length})
        </h3>
        {activeMistakes.length === 0 ? (
          <div className="rounded-3xl bg-mint-50 border border-mint-200 p-6 text-center">
            <p className="text-2xl mb-1">🎉</p>
            <p className="font-extrabold text-mint-700">
              All clear in this subject! You&apos;ve conquered every tricky item!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {activeMistakes.map((m) => {
              const linkedCard = state.knowledgeCards.find(
                (c) => c.id === m.linkedCardId
              );
              return (
                <div
                  key={m.id}
                  className="rounded-3xl bg-white border border-lavender-200 p-4 shadow-card flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <SubjectBadge subject={m.subject} compact />
                      <span className="text-[11px] font-extrabold text-lavender-700 bg-lavender-100 px-2.5 py-0.5 rounded-full">
                        Mastery: {m.passCount}/{m.targetPasses} ★
                      </span>
                    </div>
                    <h4 className="font-extrabold text-lavender-900 text-sm">
                      {m.skillTag}
                    </h4>
                    <p className="text-xs text-lavender-700 mt-1">
                      <strong>Original:</strong> {m.originalPrompt}
                    </p>
                    <p className="text-xs text-rose-600 mt-0.5">
                      <strong>My slip:</strong> {m.wrongAttempt}
                    </p>
                    <p className="text-xs text-mint-700 mt-0.5 font-semibold">
                      <strong>Key fix:</strong> {m.explanation}
                    </p>
                    {linkedCard && (
                      <p className="mt-2 inline-block text-[11px] font-semibold text-lavender-700 bg-lavender-50 border border-lavender-200 rounded-lg px-2 py-0.5">
                        💡 Vault: {linkedCard.title}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-lavender-100">
                    <button
                      onClick={() => startSinglePractice(m)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Practise Similar
                    </button>
                    <button
                      onClick={() => {
                        const q1 = generateSimilarQuestion(
                          m,
                          chineseVoice,
                          linkedCard
                        );
                        const q2 = generateSimilarQuestion(
                          m,
                          chineseVoice,
                          linkedCard
                        );
                        onOpenPrintQuestions(`Skill Practice: ${m.skillTag}`, [
                          q1,
                          q2,
                        ]);
                      }}
                      className="py-2 px-3 rounded-xl bg-lavender-50 hover:bg-lavender-100 text-lavender-800 border border-lavender-200 text-xs font-bold"
                      title="Print similar A4 sheet"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Conquered Mastery Shelf Preview */}
      {masteredMistakes.length > 0 && (
        <div className="rounded-3xl bg-gradient-to-r from-lavender-50 to-mint-50 border border-lavender-200 p-5">
          <h3 className="text-sm font-extrabold text-lavender-900 flex items-center gap-2 mb-3">
            <Trophy className="w-4 h-4 text-amber-500" />
            Recently Conquered Superpowers ({masteredMistakes.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {masteredMistakes.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-white border border-mint-200 p-3 flex items-start gap-2.5 shadow-sm"
              >
                <CheckCircle2 className="w-5 h-5 text-mint-500 shrink-0 mt-0.5" />
                <div>
                  <SubjectBadge subject={m.subject} compact />
                  <p className="font-bold text-xs text-lavender-900 mt-1">
                    {m.skillTag}
                  </p>
                  <p className="text-[11px] text-mint-700">
                    Mastered {m.masteredAt} ✨
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
