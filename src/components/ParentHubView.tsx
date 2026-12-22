"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  BookPlus,
  CalendarPlus,
  Camera,
  Check,
  CheckCheck,
  ClipboardCopy,
  Database,
  Download,
  ExternalLink,
  Heart,
  KeyRound,
  ListChecks,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  AppSettings,
  AppState,
  BookItem,
  DailyTask,
  ExamItem,
  KnowledgeCard,
  KnowledgeUnit,
  MistakeItem,
  MistakeRootCause,
  PracticeKind,
  PraiseNote,
  RewardGoal,
  RoutineTemplate,
  SubjectId,
} from "@/types/study";
import { SUBJECT_LIST } from "@/lib/subjects";
import { SubjectBadge } from "./CuteMascot";
import { TextbookScannerPanel } from "./TextbookScannerPanel";
import { addDaysIso, getTodayIso } from "@/lib/seedData";
import { getStorageStats } from "@/lib/storage";
import {
  buildMistakePracticePrompt,
  parseGeminiMistakeResponse,
} from "@/lib/scanner";

interface ParentHubViewProps {
  state: AppState;
  onVerifyAllDone: () => void;
  onAddMistake: (mistake: MistakeItem) => void;
  onSendPraise: (note: PraiseNote) => void;
  onSaveScannedCards: (
    newUnit: KnowledgeUnit | null,
    unitId: string,
    cards: KnowledgeCard[]
  ) => void;
  onAddTask: (task: DailyTask) => void;
  onDeleteTask: (taskId: string) => void;
  onAddTemplate: (template: RoutineTemplate) => void;
  onUpdateTemplate: (template: RoutineTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
  onApplyTemplatesToday: (respectWeekday: boolean) => void;
  onAddBook: (book: BookItem) => void;
  onAddExam: (exam: ExamItem) => void;
  onAddReward: (reward: RewardGoal) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetDemo: () => void;
  onImportState: (newState: AppState) => void;
}

const PRAISE_PRESETS = [
  {
    title: "Started All By Yourself!",
    message:
      "I love seeing you take charge of your afternoon missions independently. So proud of you! 💜",
    sticker: "🌟",
    stars: 3,
  },
  {
    title: "Super Neat Working!",
    message:
      "Your 橫式, 直式, and Traditional Chinese handwriting were so tidy and thoughtful today!",
    sticker: "🌸",
    stars: 2,
  },
  {
    title: "Brave Mistake Buster!",
    message:
      "You didn't get discouraged by a tricky question—you fixed it and got stronger!",
    sticker: "🦋",
    stars: 3,
  },
];

const WEEKDAYS = [
  { id: 1, short: "Mon" },
  { id: 2, short: "Tue" },
  { id: 3, short: "Wed" },
  { id: 4, short: "Thu" },
  { id: 5, short: "Fri" },
  { id: 6, short: "Sat" },
  { id: 7, short: "Sun" },
];

export function ParentHubView({
  state,
  onVerifyAllDone,
  onAddMistake,
  onSendPraise,
  onSaveScannedCards,
  onAddTask,
  onDeleteTask,
  onAddTemplate,
  onUpdateTemplate,
  onDeleteTemplate,
  onApplyTemplatesToday,
  onAddBook,
  onAddExam,
  onAddReward,
  onUpdateSettings,
  onResetDemo,
  onImportState,
}: ParentHubViewProps) {
  const [subTab, setSubTab] = useState<
    "checkin" | "scanner" | "routine" | "exams_books" | "settings"
  >("checkin");

  // Mistake form state
  const [mSubject, setMSubject] = useState<SubjectId>("math_zh_hk");
  const [mSkill, setMSkill] = useState("");
  const [mPrompt, setMPrompt] = useState("");
  const [mWrong, setMWrong] = useState("");
  const [mCorrect, setMCorrect] = useState("");
  const [mPinyin, setMPinyin] = useState("");
  const [mExplain, setMExplain] = useState("");
  const [mCause, setMCause] = useState<MistakeRootCause>("careless");
  const [mLinkedCard, setMLinkedCard] = useState("");
  const [mistakeSaved, setMistakeSaved] = useState(false);
  const [showGeminiMistake, setShowGeminiMistake] = useState(false);
  const [mistakePromptCopied, setMistakePromptCopied] = useState(false);
  const [geminiMistakeReply, setGeminiMistakeReply] = useState("");
  const [geminiMistakeError, setGeminiMistakeError] = useState<string | null>(
    null
  );
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);

  // Praise form state
  const [pFrom, setPFrom] = useState("Mum");
  const [pTitle, setPTitle] = useState("");
  const [pMsg, setPMsg] = useState("");
  const [pStars, setPStars] = useState(2);
  const [praiseSent, setPraiseSent] = useState(false);

  // Task form state
  const [tTitle, setTTitle] = useState("");
  const [tSub, setTSub] = useState<SubjectId>("math_zh_hk");
  const [tMins, setTMins] = useState(15);

  // Weekly Routine Template editor state
  const [showTplForm, setShowTplForm] = useState(false);
  const [editingTplId, setEditingTplId] = useState<string | null>(null);
  const [tplTitle, setTplTitle] = useState("");
  const [tplSubtitle, setTplSubtitle] = useState("");
  const [tplSub, setTplSub] = useState<SubjectId>("math_zh_hk");
  const [tplMins, setTplMins] = useState(15);
  const [tplDays, setTplDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [tplActive, setTplActive] = useState(true);

  // Book form state
  const [bTitle, setBTitle] = useState("");
  const [bAuthor, setBAuthor] = useState("");
  const [bLang, setBLang] = useState<"en-GB" | "zh-HK">("en-GB");
  const [bTeaser, setBTeaser] = useState("");

  // Exam form state
  const [eTitle, setETitle] = useState("");
  const [eDate, setEDate] = useState(addDaysIso(getTodayIso(), 10));
  const [eNotes, setENotes] = useState("");

  // Reward form state
  const [rTitle, setRTitle] = useState("");
  const [rStars, setRStars] = useState(20);

  const [storageInfo, setStorageInfo] = useState<{
    engine: string;
    usedBytes: number;
    isPersisted: boolean;
  } | null>(null);

  useEffect(() => {
    if (subTab === "settings") {
      getStorageStats().then((s) => setStorageInfo(s));
    }
  }, [subTab, state]);

  const needHelpTasks = state.tasks.filter((t) => t.childFeeling === "need_help");
  const doneUnverifiedCount = state.tasks.filter(
    (t) => t.status === "done"
  ).length;

  function defaultPracticeKind(subj: SubjectId): PracticeKind {
    if (subj === "math_zh_hk") return "math_calc";
    if (subj === "chinese_zh_hk") return "chinese_dictation";
    if (subj === "english_en_gb") return "english_proofread";
    if (subj === "science_zh_hk") return "science_fair_test";
    return "humanities_concept";
  }

  function handleSubmitMistake(e: React.FormEvent) {
    e.preventDefault();
    if (!mSkill.trim() || !mPrompt.trim() || !mCorrect.trim()) return;
    const today = getTodayIso();
    onAddMistake({
      id: `mis-${Date.now()}`,
      subject: mSubject,
      skillTag: mSkill.trim(),
      practiceKind: defaultPracticeKind(mSubject),
      rootCause: mCause,
      originalPrompt: mPrompt.trim(),
      wrongAttempt: mWrong.trim() || "Incorrect attempt",
      correctAnswer: mCorrect.trim(),
      pinyin: mPinyin.trim() || undefined,
      explanation:
        mExplain.trim() || "Review the rule carefully and try 2 similar questions.",
      linkedCardId: mLinkedCard || undefined,
      status: "practicing",
      passCount: 0,
      targetPasses: 2,
      nextReviewDate: today,
      createdAt: today,
    });
    setMSkill("");
    setMPrompt("");
    setMWrong("");
    setMCorrect("");
    setMPinyin("");
    setMExplain("");
    setMistakeSaved(true);
    setTimeout(() => setMistakeSaved(false), 3000);
  }

  async function handleCopyMistakePrompt() {
    const prompt = buildMistakePracticePrompt(
      mSubject,
      mPrompt || mSkill || ""
    );
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = prompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setMistakePromptCopied(true);
    setTimeout(() => setMistakePromptCopied(false), 3000);
  }

  function handleImportGeminiMistake() {
    setGeminiMistakeError(null);
    if (!geminiMistakeReply.trim()) {
      setGeminiMistakeError("Paste Gemini Pro's JSON reply first.");
      return;
    }
    const { data, error } = parseGeminiMistakeResponse(
      geminiMistakeReply,
      mSubject,
      state.settings.chineseVoiceDefault
    );
    if (error || !data) {
      setGeminiMistakeError(error || "Could not parse mistake JSON.");
      return;
    }
    const today = getTodayIso();
    onAddMistake({
      id: `mis-gp-${Date.now()}`,
      subject: mSubject,
      skillTag: data.skillTag,
      practiceKind: defaultPracticeKind(mSubject),
      rootCause: data.rootCause,
      originalPrompt: data.originalPrompt,
      wrongAttempt: data.wrongAttempt,
      correctAnswer: data.correctAnswer,
      pinyin: data.pinyin,
      explanation: data.explanation,
      linkedCardId: mLinkedCard || undefined,
      customQuestions:
        data.customQuestions.length > 0 ? data.customQuestions : undefined,
      status: "practicing",
      passCount: 0,
      targetPasses: 2,
      nextReviewDate: today,
      createdAt: today,
    });
    setGeminiMistakeReply("");
    setShowGeminiMistake(false);
    setMistakeSaved(true);
    setTimeout(() => setMistakeSaved(false), 3500);
  }

  async function handleRefreshPwaApp() {
    setIsCheckingUpdate(true);
    try {
      if (typeof window !== "undefined") {
        if ("serviceWorker" in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.update()));
        }
        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
        window.location.reload();
      }
    } finally {
      setIsCheckingUpdate(false);
    }
  }

  function handleSubmitPraise(e: React.FormEvent) {
    e.preventDefault();
    if (!pTitle.trim() || !pMsg.trim()) return;
    onSendPraise({
      id: `pr-${Date.now()}`,
      from: pFrom,
      title: pTitle.trim(),
      message: pMsg.trim(),
      sticker: "💜",
      starsAwarded: pStars,
      createdAt: getTodayIso(),
      isOpened: false,
    });
    setPTitle("");
    setPMsg("");
    setPraiseSent(true);
    setTimeout(() => setPraiseSent(false), 3000);
  }

  function handleAddAdHocTask(e: React.FormEvent) {
    e.preventDefault();
    if (!tTitle.trim()) return;
    onAddTask({
      id: `task-${Date.now()}`,
      date: getTodayIso(),
      title: tTitle.trim(),
      subject: tSub,
      estimatedMinutes: tMins,
      status: "todo",
      orderIndex: state.tasks.length,
    });
    setTTitle("");
  }

  function openNewTemplateForm() {
    setEditingTplId(null);
    setTplTitle("");
    setTplSubtitle("");
    setTplSub("math_zh_hk");
    setTplMins(15);
    setTplDays([1, 2, 3, 4, 5]);
    setTplActive(true);
    setShowTplForm(true);
  }

  function openEditTemplateForm(tpl: RoutineTemplate) {
    setEditingTplId(tpl.id);
    setTplTitle(tpl.title);
    setTplSubtitle(tpl.subtitle || "");
    setTplSub(tpl.subject);
    setTplMins(tpl.estimatedMinutes);
    setTplDays([...tpl.daysOfWeek]);
    setTplActive(tpl.isActive);
    setShowTplForm(true);
  }

  function toggleFormDay(dayId: number) {
    setTplDays((prev) =>
      prev.includes(dayId)
        ? prev.filter((d) => d !== dayId)
        : [...prev, dayId].sort((a, b) => a - b)
    );
  }

  function handleSaveTemplate(e: React.FormEvent) {
    e.preventDefault();
    if (!tplTitle.trim()) return;
    const days = tplDays.length > 0 ? tplDays : [1, 2, 3, 4, 5];
    if (editingTplId) {
      onUpdateTemplate({
        id: editingTplId,
        title: tplTitle.trim(),
        subtitle: tplSubtitle.trim() || undefined,
        subject: tplSub,
        estimatedMinutes: tplMins,
        daysOfWeek: days,
        isActive: tplActive,
      });
    } else {
      onAddTemplate({
        id: `tpl-${Date.now()}`,
        title: tplTitle.trim(),
        subtitle: tplSubtitle.trim() || undefined,
        subject: tplSub,
        estimatedMinutes: tplMins,
        daysOfWeek: days,
        isActive: tplActive,
      });
    }
    setShowTplForm(false);
    setEditingTplId(null);
  }

  function handleQuickToggleTemplateDay(tpl: RoutineTemplate, dayId: number) {
    const nextDays = tpl.daysOfWeek.includes(dayId)
      ? tpl.daysOfWeek.filter((d) => d !== dayId)
      : [...tpl.daysOfWeek, dayId].sort((a, b) => a - b);
    onUpdateTemplate({
      ...tpl,
      daysOfWeek: nextDays.length > 0 ? nextDays : [dayId],
    });
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sakura-desk-backup-${getTodayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (parsed && parsed.settings && Array.isArray(parsed.tasks)) {
          onImportState(parsed);
        }
      } catch {
        alert("Invalid backup JSON file.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-5">
      {/* Parent Hub Header */}
      <div className="rounded-3xl bg-lavender-900 text-white p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-lavender-300">
            Parent Hub · Time-Saving Dashboard
          </p>
          <h2 className="text-xl md:text-2xl font-extrabold mt-0.5">
            Evening Check-In & Curriculum Controls
          </h2>
          <p className="text-xs text-lavender-200 mt-0.5">
            Designed so daily review, textbook scanning, mistake logging, and warm praise take under 5 minutes.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "checkin", label: "✨ 3-Min Check-In" },
              { id: "scanner", label: "📷 Scan Textbook" },
              { id: "routine", label: "📋 Routine & Tasks" },
              { id: "exams_books", label: "🎯 Exams & Books" },
              { id: "settings", label: "⚙️ Settings" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                subTab === tab.id
                  ? "bg-white text-lavender-900 shadow-sm"
                  : "bg-lavender-800/70 text-lavender-100 hover:bg-lavender-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: 3-Min Evening Check-In */}
      {subTab === "checkin" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Today's Review & Quick Mistake Log */}
          <div className="lg:col-span-7 space-y-5">
            {/* Flags & Quick Verify */}
            <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-lavender-900 flex items-center gap-1.5">
                  <ListChecks className="w-4 h-4 text-lavender-600" />
                  Today&apos;s Completed Missions
                </h3>
                <button
                  onClick={onVerifyAllDone}
                  disabled={doneUnverifiedCount === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-mint-500 hover:bg-mint-700 text-white text-xs font-extrabold disabled:opacity-40"
                >
                  <CheckCheck className="w-4 h-4" />
                  Verify All Done ({doneUnverifiedCount})
                </button>
              </div>

              {needHelpTasks.length > 0 && (
                <div className="rounded-2xl bg-blossom-50 border border-blossom-200 p-3">
                  <p className="text-xs font-extrabold text-pink-800 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    Flagged “🆘 Ask Mum/Dad”:
                  </p>
                  <ul className="mt-1 space-y-1 text-xs text-pink-900 font-semibold">
                    {needHelpTasks.map((t) => (
                      <li key={t.id}>• {t.title}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-2">
                {state.tasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-lavender-100 bg-lavender-50/40 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <SubjectBadge subject={t.subject} compact />
                      <span className="font-bold text-lavender-900 truncate">
                        {t.title}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 font-extrabold px-2 py-0.5 rounded-full text-[11px] ${
                        t.status === "verified"
                          ? "bg-amber-100 text-amber-800"
                          : t.status === "done"
                          ? "bg-mint-100 text-mint-700"
                          : "bg-lavender-100 text-lavender-600"
                      }`}
                    >
                      {t.status === "verified"
                        ? "★ Verified"
                        : t.status === "done"
                        ? "Done (Pending)"
                        : "To Do"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Log Mistake Form */}
            <form
              onSubmit={handleSubmitMistake}
              className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-lavender-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-lavender-600" />
                  Log a Homework Correction → Auto-Queue Similar Practice
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGeminiMistake((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-lavender-100 hover:bg-lavender-200 text-lavender-800 text-[11px] font-extrabold"
                >
                  ✨ {showGeminiMistake ? "Hide Gemini Pro" : "Use Gemini Pro"}
                </button>
              </div>

              {showGeminiMistake && (
                <div className="rounded-2xl bg-lavender-50/80 border border-lavender-300 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] font-bold text-lavender-800">
                      Snap the wrong homework question in Gemini Pro → get mistake + 3 custom similar questions:
                    </p>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyMistakePrompt}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-[11px] font-extrabold"
                      >
                        {mistakePromptCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Copied!
                          </>
                        ) : (
                          <>
                            <ClipboardCopy className="w-3.5 h-3.5" /> 📋 Copy Mistake Prompt
                          </>
                        )}
                      </button>
                      <a
                        href="https://gemini.google.com/app"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white text-lavender-800 border border-lavender-300 text-[11px] font-bold"
                      >
                        <ExternalLink className="w-3 h-3" /> Gemini
                      </a>
                    </div>
                  </div>
                  <textarea
                    rows={3}
                    value={geminiMistakeReply}
                    onChange={(e) => {
                      setGeminiMistakeReply(e.target.value);
                      setGeminiMistakeError(null);
                    }}
                    placeholder="Paste Gemini Pro's JSON reply here..."
                    className="w-full rounded-xl border border-lavender-200 bg-white px-3 py-2 text-xs font-mono"
                  />
                  {geminiMistakeError && (
                    <p className="text-[11px] font-bold text-rose-600">
                      {geminiMistakeError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleImportGeminiMistake}
                    className="px-4 py-1.5 rounded-xl bg-blossom-500 hover:bg-pink-600 text-white text-xs font-extrabold"
                  >
                    📥 Import Mistake & Custom Practice
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={mSubject}
                  onChange={(e) => setMSubject(e.target.value as SubjectId)}
                  className="rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold text-lavender-900 bg-lavender-50/40"
                >
                  {SUBJECT_LIST.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.emoji} {s.label}
                    </option>
                  ))}
                </select>

                <select
                  value={mCause}
                  onChange={(e) => setMCause(e.target.value as MistakeRootCause)}
                  className="rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold text-lavender-900 bg-lavender-50/40"
                >
                  <option value="careless">Cause: Careless Slip</option>
                  <option value="forgot_rule">Cause: Forgot Rule / Spelling</option>
                  <option value="concept_unclear">Cause: Concept Unclear</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={mSkill}
                  onChange={(e) => setMSkill(e.target.value)}
                  placeholder="Skill tag (e.g. 兩位數乘法進位 / 形近字 / Fair Test)"
                  className="rounded-xl border border-lavender-200 px-3 py-2 text-xs font-semibold"
                />
                <select
                  value={mLinkedCard}
                  onChange={(e) => setMLinkedCard(e.target.value)}
                  className="rounded-xl border border-lavender-200 px-3 py-2 text-xs font-semibold text-lavender-800"
                >
                  <option value="">Link to Knowledge Card (optional)</option>
                  {state.knowledgeCards
                    .filter((c) => c.subject === mSubject)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        💡 {c.title}
                      </option>
                    ))}
                </select>
              </div>

              <input
                type="text"
                required
                value={mPrompt}
                onChange={(e) => setMPrompt(e.target.value)}
                placeholder="Original question or dictation word (e.g. 計算：56 × 38 / 默書：蔚藍)"
                className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-semibold"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={mWrong}
                  onChange={(e) => setMWrong(e.target.value)}
                  placeholder="What went wrong (e.g. wrote 蔚籃)"
                  className="rounded-xl border border-lavender-200 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  value={mCorrect}
                  onChange={(e) => setMCorrect(e.target.value)}
                  placeholder="Correct answer (e.g. 2128 / 蔚藍 / was)"
                  className="rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold"
                />
              </div>

              {mSubject === "chinese_zh_hk" && (
                <input
                  type="text"
                  value={mPinyin}
                  onChange={(e) => setMPinyin(e.target.value)}
                  placeholder="Optional Hanyu Pinyin for 普教中 (e.g. wèi lán)"
                  className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs"
                />
              )}

              <input
                type="text"
                value={mExplain}
                onChange={(e) => setMExplain(e.target.value)}
                placeholder="Short encouraging tip / key reminder"
                className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs"
              />

              <div className="flex items-center justify-between gap-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  Save Mistake & Queue Similar Practice
                </button>
                {mistakeSaved && (
                  <span className="text-xs font-bold text-mint-700">
                    ✅ Added to Practice Lab!
                  </span>
                )}
              </div>
            </form>
          </div>

          {/* Right: 1-Tap Praise Postcard Sender */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card space-y-4">
              <h3 className="text-sm font-extrabold text-lavender-900 flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-blossom-500 fill-blossom-400" />
                Send a Warm Praise Postcard
              </h3>

              <div className="space-y-2">
                <p className="text-[11px] font-bold text-lavender-600 uppercase">
                  1-Tap Effort Praise:
                </p>
                {PRAISE_PRESETS.map((pre, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      onSendPraise({
                        id: `pr-${Date.now()}-${i}`,
                        from: pFrom,
                        title: pre.title,
                        message: pre.message,
                        sticker: pre.sticker,
                        starsAwarded: pre.stars,
                        createdAt: getTodayIso(),
                        isOpened: false,
                      });
                      setPraiseSent(true);
                      setTimeout(() => setPraiseSent(false), 3000);
                    }}
                    className="w-full text-left rounded-2xl border border-lavender-200 hover:border-blossom-300 bg-lavender-50/50 hover:bg-blossom-50 p-3 transition"
                  >
                    <p className="font-extrabold text-xs text-lavender-900">
                      {pre.sticker} {pre.title}{" "}
                      <span className="text-amber-700">(+{pre.stars} ★)</span>
                    </p>
                    <p className="text-[11px] text-lavender-600 mt-0.5 line-clamp-1">
                      {pre.message}
                    </p>
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSubmitPraise}
                className="pt-3 border-t border-lavender-100 space-y-2.5"
              >
                <p className="text-[11px] font-bold text-lavender-600 uppercase">
                  Or Write a Custom Note:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={pFrom}
                    onChange={(e) => setPFrom(e.target.value)}
                    className="rounded-xl border border-lavender-200 px-3 py-1.5 text-xs font-bold"
                  >
                    <option value="Mum">From Mum</option>
                    <option value="Dad">From Dad</option>
                    <option value="Mum & Dad">From Mum & Dad</option>
                  </select>
                  <select
                    value={pStars}
                    onChange={(e) => setPStars(Number(e.target.value))}
                    className="rounded-xl border border-lavender-200 px-3 py-1.5 text-xs font-bold"
                  >
                    <option value={1}>+1 Star</option>
                    <option value={2}>+2 Stars</option>
                    <option value={3}>+3 Stars</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  placeholder="Headline (e.g. Fantastic Science Fair-Test Explanation!)"
                  className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-semibold"
                />
                <textarea
                  rows={2}
                  value={pMsg}
                  onChange={(e) => setPMsg(e.target.value)}
                  placeholder="Specific praise about her effort..."
                  className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blossom-500 hover:bg-pink-600 text-white text-xs font-extrabold shadow-sm"
                >
                  💌 Deliver Envelope to Shine Wall
                </button>
                {praiseSent && (
                  <p className="text-xs font-bold text-mint-700 text-center">
                    ✅ Praise envelope sent! She&apos;ll see a notification on Today&apos;s screen.
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Textbook & Training Material Scanner */}
      {subTab === "scanner" && (
        <TextbookScannerPanel
          state={state}
          onSaveScannedCards={onSaveScannedCards}
        />
      )}

      {/* TAB 3: Routine & Daily Tasks */}
      {subTab === "routine" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card space-y-4">
            <h3 className="text-sm font-extrabold text-lavender-900">
              ➕ Add Today&apos;s Homework / Mission
            </h3>
            <form onSubmit={handleAddAdHocTask} className="space-y-3">
              <input
                type="text"
                required
                value={tTitle}
                onChange={(e) => setTTitle(e.target.value)}
                placeholder="e.g. 數學工作紙第 12 頁 / 人文單元複習"
                className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-semibold"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={tSub}
                  onChange={(e) => setTSub(e.target.value as SubjectId)}
                  className="rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold"
                >
                  {SUBJECT_LIST.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.emoji} {s.shortLabel}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={tMins}
                  onChange={(e) => setTMins(Number(e.target.value))}
                  className="rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold"
              >
                Add to Today&apos;s List
              </button>
            </form>

            <div className="pt-3 border-t border-lavender-100 space-y-2">
              <p className="text-xs font-extrabold text-lavender-800">
                Current Tasks ({state.tasks.length})
              </p>
              {state.tasks.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl bg-lavender-50/50 border border-lavender-100 px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-lavender-900 truncate">
                    {t.title} ({t.estimatedMinutes}m)
                  </span>
                  <button
                    onClick={() => onDeleteTask(t.id)}
                    className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-lavender-900">
                🔄 Weekly Routine Templates ({state.templates.length})
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={openNewTemplateForm}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Template
                </button>
                <button
                  onClick={() => onApplyTemplatesToday(true)}
                  className="px-3 py-1.5 rounded-xl bg-lavender-100 hover:bg-lavender-200 text-lavender-800 text-xs font-extrabold"
                  title="Add active templates scheduled for today's day of week"
                >
                  Populate Today
                </button>
                <button
                  onClick={() => onApplyTemplatesToday(false)}
                  className="px-2.5 py-1.5 rounded-xl bg-lavender-50 hover:bg-lavender-100 text-lavender-700 border border-lavender-200 text-[11px] font-bold"
                  title="Add all active templates regardless of weekday"
                >
                  Apply All
                </button>
              </div>
            </div>
            <p className="text-xs text-lavender-600">
              Configure her Mon–Sun routine once—tap any day pill to schedule or pause, then tap <strong>Populate Today</strong>.
            </p>

            {/* Add / Edit Template Form */}
            {showTplForm && (
              <form
                onSubmit={handleSaveTemplate}
                className="rounded-2xl border-2 border-lavender-300 bg-lavender-50/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold text-lavender-900">
                    {editingTplId ? "✏️ Edit Weekly Template" : "✨ Create Weekly Template"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowTplForm(false)}
                    className="p-1 rounded-lg text-lavender-500 hover:bg-lavender-100"
                    aria-label="Close template form"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <input
                  type="text"
                  required
                  value={tplTitle}
                  onChange={(e) => setTplTitle(e.target.value)}
                  placeholder="Template title (e.g. 中文默書溫習 / Piano Practice)"
                  className="w-full rounded-xl border border-lavender-200 bg-white px-3 py-2 text-xs font-bold text-lavender-900"
                />
                <input
                  type="text"
                  value={tplSubtitle}
                  onChange={(e) => setTplSubtitle(e.target.value)}
                  placeholder="Optional reminder note (e.g. 記得寫齊橫式、直式和答句)"
                  className="w-full rounded-xl border border-lavender-200 bg-white px-3 py-2 text-xs text-lavender-800"
                />

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={tplSub}
                    onChange={(e) => setTplSub(e.target.value as SubjectId)}
                    className="rounded-xl border border-lavender-200 bg-white px-3 py-2 text-xs font-bold text-lavender-900"
                  >
                    {SUBJECT_LIST.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.emoji} {s.shortLabel}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-1.5 bg-white rounded-xl border border-lavender-200 px-3 py-1.5">
                    <input
                      type="number"
                      min={5}
                      max={90}
                      value={tplMins}
                      onChange={(e) => setTplMins(Number(e.target.value))}
                      className="w-full text-xs font-bold text-lavender-900 focus:outline-none"
                    />
                    <span className="text-[11px] font-bold text-lavender-500 shrink-0">
                      mins
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-lavender-800">
                      Scheduled Days:
                    </span>
                    <div className="flex gap-1.5 text-[10px] font-bold">
                      <button
                        type="button"
                        onClick={() => setTplDays([1, 2, 3, 4, 5])}
                        className="text-lavender-600 hover:text-lavender-900 underline"
                      >
                        Weekdays
                      </button>
                      <button
                        type="button"
                        onClick={() => setTplDays([1, 2, 3, 4, 5, 6, 7])}
                        className="text-lavender-600 hover:text-lavender-900 underline"
                      >
                        Every Day
                      </button>
                      <button
                        type="button"
                        onClick={() => setTplDays([6, 7])}
                        className="text-lavender-600 hover:text-lavender-900 underline"
                      >
                        Weekend
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {WEEKDAYS.map((day) => {
                      const active = tplDays.includes(day.id);
                      return (
                        <button
                          type="button"
                          key={day.id}
                          onClick={() => toggleFormDay(day.id)}
                          className={`py-1.5 rounded-lg text-[11px] font-extrabold border transition ${
                            active
                              ? "bg-lavender-600 text-white border-lavender-600"
                              : "bg-white text-lavender-500 border-lavender-200 hover:bg-lavender-100"
                          }`}
                        >
                          {day.short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-lavender-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tplActive}
                      onChange={(e) => setTplActive(e.target.checked)}
                      className="rounded accent-lavender-600"
                    />
                    Active
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowTplForm(false)}
                      className="px-3 py-1.5 rounded-xl bg-white text-lavender-700 border border-lavender-200 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold shadow-sm"
                    >
                      {editingTplId ? "Save Changes" : "Add Template"}
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="space-y-2.5">
              {state.templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className={`rounded-2xl border p-3 transition ${
                    tpl.isActive
                      ? "border-lavender-200 bg-lavender-50/40"
                      : "border-lavender-100 bg-gray-50/70 opacity-65"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <SubjectBadge subject={tpl.subject} compact />
                      <span className="text-[11px] font-bold text-lavender-600">
                        ⏱ {tpl.estimatedMinutes}m
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          onUpdateTemplate({ ...tpl, isActive: !tpl.isActive })
                        }
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          tpl.isActive
                            ? "bg-mint-100 text-mint-700 border-mint-200"
                            : "bg-lavender-100 text-lavender-500 border-lavender-200"
                        }`}
                        title="Toggle active or paused"
                      >
                        {tpl.isActive ? "Active" : "Paused"}
                      </button>
                      <button
                        onClick={() => openEditTemplateForm(tpl)}
                        className="p-1.5 rounded-lg text-lavender-600 hover:bg-lavender-100"
                        title="Edit template"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteTemplate(tpl.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                        title="Delete template"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="font-bold text-xs text-lavender-900 mt-1.5">
                    {tpl.title}
                  </p>
                  {tpl.subtitle && (
                    <p className="text-[11px] text-lavender-600 mt-0.5">
                      {tpl.subtitle}
                    </p>
                  )}

                  {/* Quick-toggle Mon-Sun day pills */}
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {WEEKDAYS.map((day) => {
                      const on = tpl.daysOfWeek.includes(day.id);
                      return (
                        <button
                          key={day.id}
                          onClick={() => handleQuickToggleTemplateDay(tpl, day.id)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border transition ${
                            on
                              ? "bg-lavender-600 text-white border-lavender-600"
                              : "bg-white text-lavender-400 border-lavender-200 hover:border-lavender-400"
                          }`}
                          title={`Toggle ${day.short}`}
                        >
                          {day.short}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Exams, Books & Rewards */}
      {subTab === "exams_books" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Add Exam */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!eTitle.trim()) return;
              onAddExam({
                id: `exam-${Date.now()}`,
                title: eTitle.trim(),
                examDate: eDate,
                subjects: [
                  "english_en_gb",
                  "chinese_zh_hk",
                  "math_zh_hk",
                  "humanities_zh_hk",
                  "science_zh_hk",
                ],
                linkedUnitIds: state.units.map((u) => u.id),
                notes:
                  eNotes.trim() ||
                  "Steady daily revision — balance 人文 (50%) and 科學 (50%).",
                materials: [],
                completedSteps: 0,
                totalSteps: 8,
                humanitiesReadyPct: 20,
                scienceReadyPct: 20,
              });
              setETitle("");
              setENotes("");
            }}
            className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card space-y-3"
          >
            <h3 className="text-sm font-extrabold text-lavender-900 flex items-center gap-1.5">
              <CalendarPlus className="w-4 h-4 text-lavender-600" />
              Add Exam Countdown
            </h3>
            <input
              type="text"
              required
              value={eTitle}
              onChange={(e) => setETitle(e.target.value)}
              placeholder="e.g. 數學小測 / Term 2 Final"
              className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-semibold"
            />
            <input
              type="date"
              value={eDate}
              onChange={(e) => setEDate(e.target.value)}
              className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold"
            />
            <textarea
              rows={2}
              value={eNotes}
              onChange={(e) => setENotes(e.target.value)}
              placeholder="Revision focus notes..."
              className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold"
            >
              Add Exam Countdown
            </button>
          </form>

          {/* Add Recommended Book */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!bTitle.trim()) return;
              onAddBook({
                id: `book-${Date.now()}`,
                title: bTitle.trim(),
                author: bAuthor.trim() || "Recommended Pick",
                language: bLang,
                genre: bLang === "en-GB" ? "Literature" : "課外閱讀",
                coverColour:
                  bLang === "en-GB"
                    ? "from-lavender-400 to-purple-600"
                    : "from-blossom-400 to-purple-500",
                coverEmoji: bLang === "en-GB" ? "📖" : "🏮",
                status: "recommended",
                teaser:
                  bTeaser.trim() ||
                  "Picked specially for your Recommended Shelf!",
                progressPercent: 0,
              });
              setBTitle("");
              setBAuthor("");
              setBTeaser("");
            }}
            className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card space-y-3"
          >
            <h3 className="text-sm font-extrabold text-lavender-900 flex items-center gap-1.5">
              <BookPlus className="w-4 h-4 text-lavender-600" />
              Recommend a Book
            </h3>
            <input
              type="text"
              required
              value={bTitle}
              onChange={(e) => setBTitle(e.target.value)}
              placeholder="Book title (English or 繁體中文)"
              className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-semibold"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={bAuthor}
                onChange={(e) => setBAuthor(e.target.value)}
                placeholder="Author"
                className="rounded-xl border border-lavender-200 px-3 py-2 text-xs"
              />
              <select
                value={bLang}
                onChange={(e) => setBLang(e.target.value as "en-GB" | "zh-HK")}
                className="rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold"
              >
                <option value="en-GB">🇬🇧 English</option>
                <option value="zh-HK">🏮 繁體中文</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={bTeaser}
              onChange={(e) => setBTeaser(e.target.value)}
              placeholder="Short 1-line teaser to spark curiosity..."
              className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold"
            >
              Add to Recommended Shelf
            </button>
          </form>

          {/* Add Family Reward */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!rTitle.trim()) return;
              onAddReward({
                id: `rew-${Date.now()}`,
                title: rTitle.trim(),
                emoji: "🎀",
                starsRequired: rStars,
                isRedeemed: false,
              });
              setRTitle("");
            }}
            className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card space-y-3"
          >
            <h3 className="text-sm font-extrabold text-lavender-900">
              🎁 Add Family Reward Goal
            </h3>
            <input
              type="text"
              required
              value={rTitle}
              onChange={(e) => setRTitle(e.target.value)}
              placeholder="e.g. Afternoon Tea at Cat Café"
              className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-semibold"
            />
            <label className="block text-xs font-bold text-lavender-700">
              Stars Required: {rStars} ★
            </label>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={rStars}
              onChange={(e) => setRStars(Number(e.target.value))}
              className="w-full accent-lavender-600"
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-blossom-500 hover:bg-pink-600 text-white text-xs font-extrabold"
            >
              Add Family Reward
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: Settings & Backup */}
      {subTab === "settings" && (
        <div className="space-y-5 max-w-2xl">
          {/* On-Device Storage Card */}
          <div className="rounded-3xl bg-gradient-to-br from-white to-lavender-50 border border-lavender-200 p-5 shadow-card space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-lavender-900 flex items-center gap-1.5">
                <Database className="w-4 h-4 text-lavender-600" />
                100% On-Device Private Storage (No Cloud Database)
              </h3>
              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-mint-100 text-mint-700">
                ✓ {storageInfo?.engine || "IndexedDB"} Active
              </span>
            </div>
            <p className="text-xs text-lavender-700 leading-relaxed">
              All of {state.settings.childName}&apos;s missions, mistakes, Knowledge Vault cards, and scanned textbook photos are saved strictly inside this device&apos;s durable local database.
              {storageInfo && (
                <>
                  {" "}
                  Currently using{" "}
                  <strong>
                    {(storageInfo.usedBytes / (1024 * 1024)).toFixed(2)} MB
                  </strong>
                  {storageInfo.isPersisted ? " (Persistent Storage Enabled)." : "."}
                </>
              )}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="text-[11px] text-lavender-600">
                💡 Tip: Tap <strong>Export Backup JSON</strong> below once a month and save it to iPad Files / iCloud Drive.
              </p>
              <button
                type="button"
                onClick={handleRefreshPwaApp}
                disabled={isCheckingUpdate}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold shadow-sm disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isCheckingUpdate ? "animate-spin" : ""}`}
                />
                {isCheckingUpdate
                  ? "Refreshing..."
                  : "Check for Updates & Reload"}
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card space-y-4">
            <h3 className="text-sm font-extrabold text-lavender-900 flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-lavender-600" />
              Studio Settings & Backup
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-lavender-800 mb-1">
                  Daughter&apos;s Name
                </label>
                <input
                  type="text"
                  value={state.settings.childName}
                  onChange={(e) =>
                    onUpdateSettings({ childName: e.target.value })
                  }
                  className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-lavender-800 mb-1">
                  Parent Hub PIN
                </label>
                <input
                  type="text"
                  maxLength={8}
                  value={state.settings.parentPin}
                  onChange={(e) =>
                    onUpdateSettings({ parentPin: e.target.value })
                  }
                  className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-lavender-800 mb-1">
                  Default Chinese Dictation Voice
                </label>
                <select
                  value={state.settings.chineseVoiceDefault}
                  onChange={(e) =>
                    onUpdateSettings({
                      chineseVoiceDefault: e.target.value as "zh-CN" | "zh-HK",
                    })
                  }
                  className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold"
                >
                  <option value="zh-CN">普通話 Putonghua（普教中）</option>
                  <option value="zh-HK">粵語 Cantonese</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-lavender-800 mb-1">
                  Default A4 Handwriting Grid
                </label>
                <select
                  value={state.settings.gridStyle}
                  onChange={(e) =>
                    onUpdateSettings({
                      gridStyle: e.target.value as "jiugongge" | "tianzige",
                    })
                  }
                  className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-bold"
                >
                  <option value="jiugongge">九宮格（HK Standard）</option>
                  <option value="tianzige">田字格</option>
                </select>
              </div>
            </div>

            {/* Optional Local Gemini API Key for Live Textbook Scanner */}
            <div className="pt-3 border-t border-lavender-100 space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-lavender-800">
                <KeyRound className="w-3.5 h-3.5 text-lavender-600" />
                Optional Gemini API Key (For Live Textbook Photo OCR)
              </label>
              <input
                type="password"
                value={state.settings.geminiApiKey || ""}
                onChange={(e) =>
                  onUpdateSettings({ geminiApiKey: e.target.value })
                }
                placeholder="Paste Gemini API key here (saved only on this iPad)"
                className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs font-mono"
              />
              <p className="text-[11px] text-lavender-500">
                Stored strictly locally inside this device&apos;s IndexedDB. Leave blank to use the built-in HK Curriculum Demo Extractor offline.
              </p>
            </div>

            <div className="pt-3 border-t border-lavender-100 flex flex-wrap items-center gap-2">
              <button
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lavender-100 hover:bg-lavender-200 text-lavender-900 text-xs font-extrabold"
              >
                <Download className="w-4 h-4" />
                Export Backup JSON
              </button>

              <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 text-lavender-800 border border-lavender-200 text-xs font-extrabold">
                <Camera className="w-4 h-4" />
                Import Backup JSON
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>

              <button
                onClick={onResetDemo}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Sample Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
