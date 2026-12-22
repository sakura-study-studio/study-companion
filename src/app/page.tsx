"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  ClipboardCheck,
  FlaskConical,
  Lightbulb,
  Lock,
  Sparkles,
  Unlock,
  WifiOff,
} from "lucide-react";
import {
  AppSettings,
  AppState,
  BookItem,
  ChildFeeling,
  DailyTask,
  ExamItem,
  KnowledgeCard,
  KnowledgeUnit,
  MistakeItem,
  PracticeQuestion,
  PraiseNote,
  RewardGoal,
  RoutineTemplate,
} from "@/types/study";
import {
  loadAppStateAsync,
  requestPersistentStorage,
  resetAppStateAsync,
  saveAppStateAsync,
} from "@/lib/storage";
import { createSeedState, getTodayIso } from "@/lib/seedData";
import { generateDailyBoosterSet, generateSimilarQuestion } from "@/lib/practiceGenerator";
import { SakuraCat } from "@/components/CuteMascot";
import { TodayView } from "@/components/TodayView";
import { PracticeLabView } from "@/components/PracticeLabView";
import { KnowledgeVaultView } from "@/components/KnowledgeVaultView";
import { BookshelfView } from "@/components/BookshelfView";
import { ShineWallView } from "@/components/ShineWallView";
import { ParentHubView } from "@/components/ParentHubView";
import { ExamHubModal } from "@/components/ExamHubModal";
import { PrintableWorksheetModal } from "@/components/PrintableWorksheetModal";

type DaughterTab = "today" | "practice" | "knowledge" | "books" | "shine";

export default function LavenderDeskApp() {
  const [state, setState] = useState<AppState>(() => createSeedState());
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<"daughter" | "parent">("daughter");
  const [activeTab, setActiveTab] = useState<DaughterTab>("today");

  // PIN modal (unlock + first-run setup)
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinConfirmInput, setPinConfirmInput] = useState("");
  const [setupChildName, setSetupChildName] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  // Toast banner & offline status
  const [toast, setToast] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  // Modals
  const [openExamId, setOpenExamId] = useState<string | null>(null);
  const [printPayload, setPrintPayload] = useState<{
    mode: "practice" | "cheatsheet";
    title: string;
    questions?: PracticeQuestion[];
    cards?: KnowledgeCard[];
    exam?: ExamItem;
  } | null>(null);

  useEffect(() => {
    let active = true;
    loadAppStateAsync().then((loaded) => {
      if (!active) return;
      setState(loaded);
      setHydrated(true);
    });
    requestPersistentStorage();

    if (typeof window !== "undefined") {
      setIsOffline(!navigator.onLine);
      const onOnline = () => setIsOffline(false);
      const onOffline = () => setIsOffline(true);
      window.addEventListener("online", onOnline);
      window.addEventListener("offline", onOffline);

      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("./sw.js").catch(() => {
          // Ignore registration errors in dev/unsupported contexts
        });
      }

      return () => {
        active = false;
        window.removeEventListener("online", onOnline);
        window.removeEventListener("offline", onOffline);
      };
    }
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (hydrated) {
      void saveAppStateAsync(state);
    }
  }, [state, hydrated]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }

  // Handlers
  function handleToggleTaskDone(taskId: string) {
    const today = getTodayIso();
    setState((prev) => {
      let earnedStar = false;
      let finishedWithoutNewStar = false;
      const tasks = prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const wasDone = t.status === "done" || t.status === "verified";
        if (!wasDone) {
          if (!t.starClaimed) {
            earnedStar = true;
          } else {
            finishedWithoutNewStar = true;
          }
          return {
            ...t,
            status: "done" as const,
            starClaimed: true,
          };
        }
        // Unchecking a completed task keeps starClaimed=true so stars cannot be farmed repeatedly
        return {
          ...t,
          status: "todo" as const,
          starClaimed: t.starClaimed ?? true,
        };
      });
      const effortDates = prev.effortDates.includes(today)
        ? prev.effortDates
        : [...prev.effortDates, today];
      if (earnedStar) {
        notify("🌟 Lovely job! Mission finished (+1 Star)!");
      } else if (finishedWithoutNewStar) {
        notify("✓ Mission marked done (star already claimed for today).");
      }
      return {
        ...prev,
        tasks,
        stars: earnedStar ? prev.stars + 1 : prev.stars,
        effortDates,
      };
    });
  }

  function handleSetFeeling(taskId: string, feeling: ChildFeeling) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, childFeeling: feeling } : t
      ),
    }));
    if (feeling === "need_help") {
      notify("💜 Noted! Mum & Dad will see this in their Evening Check-In.");
    }
  }

  function handleReorderTask(taskId: string, direction: "up" | "down") {
    setState((prev) => {
      const sorted = [...prev.tasks].sort((a, b) => a.orderIndex - b.orderIndex);
      const idx = sorted.findIndex((t) => t.id === taskId);
      if (idx === -1) return prev;
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return prev;
      const copy = [...sorted];
      const temp = copy[idx];
      copy[idx] = copy[swapIdx];
      copy[swapIdx] = temp;
      return {
        ...prev,
        tasks: copy.map((t, i) => ({ ...t, orderIndex: i })),
      };
    });
  }

  function handleRecordMistakePass(mistakeId: string) {
    const today = getTodayIso();
    setState((prev) => {
      let graduated = false;
      let skillName = "";
      const mistakes = prev.mistakes.map((m) => {
        if (m.id !== mistakeId) return m;
        const nextPasses = m.passCount + 1;
        if (nextPasses >= m.targetPasses && m.status !== "mastered") {
          graduated = true;
          skillName = m.skillTag;
          return {
            ...m,
            passCount: nextPasses,
            status: "mastered" as const,
            masteredAt: today,
          };
        }
        return { ...m, passCount: nextPasses };
      });

      if (graduated) {
        notify(`🏆 Conquered “${skillName}”! Moved to your Mastery Shelf (+2 Stars)!`);
      }

      return {
        ...prev,
        mistakes,
        stars: prev.stars + (graduated ? 2 : 1),
      };
    });
  }

  function handleUpdateBookProgress(bookId: string, pct: number) {
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === bookId ? { ...b, progressPercent: pct } : b
      ),
    }));
  }

  function handleStartReadingBook(bookId: string) {
    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === bookId ? { ...b, status: "reading", progressPercent: 5 } : b
      ),
    }));
    notify("📖 Wonderful choice! Moved to your Currently Reading shelf.");
  }

  function handleFinishBook(
    bookId: string,
    rating: number,
    moodTags: string[],
    memoryNote: string,
    favouriteWord: string
  ) {
    setState((prev) => ({
      ...prev,
      stars: prev.stars + 3,
      books: prev.books.map((b) =>
        b.id === bookId
          ? {
              ...b,
              status: "finished",
              progressPercent: 100,
              rating,
              moodTags,
              memoryNote: memoryNote || undefined,
              favouriteWord: favouriteWord || undefined,
              finishedAt: getTodayIso(),
            }
          : b
      ),
    }));
    notify("🎉 Book finished and added to your Finished Bookshelf (+3 Stars)!");
  }

  function handleSaveWordToVault(book: BookItem) {
    if (!book.favouriteWord) return;
    const isEnglish = book.language === "en-GB";
    const subject = isEnglish ? "english_en_gb" : "chinese_zh_hk";
    const targetUnit = state.units.find((u) => u.subject === subject);
    if (!targetUnit) return;

    const newCard: KnowledgeCard = {
      id: `kc-book-${Date.now()}`,
      unitId: targetUnit.id,
      subject,
      cardType: isEnglish ? "grammar" : "vocab_pinyin",
      title: `From “${book.title}”: ${book.favouriteWord}`,
      content:
        book.memoryNote ||
        `Favourite word collected while reading ${book.title} (${book.author}).`,
      isMustKnow: false,
      isParentApproved: true,
      createdAt: getTodayIso(),
    };
    setState((prev) => ({
      ...prev,
      knowledgeCards: [newCard, ...prev.knowledgeCards],
    }));
    notify(`💡 Saved “${book.favouriteWord}” into your Knowledge Vault!`);
  }

  function handleOpenPraise(praiseId: string) {
    setState((prev) => {
      const target = prev.praiseNotes.find((p) => p.id === praiseId);
      if (!target || target.isOpened) return prev;
      notify(`💌 Praise from ${target.from}! +${target.starsAwarded} Stars!`);
      return {
        ...prev,
        stars: prev.stars + target.starsAwarded,
        praiseNotes: prev.praiseNotes.map((p) =>
          p.id === praiseId ? { ...p, isOpened: true } : p
        ),
      };
    });
  }

  function handleRedeemReward(rewardId: string) {
    setState((prev) => {
      const target = prev.rewards.find((r) => r.id === rewardId);
      if (!target || target.isRedeemed || prev.stars < target.starsRequired) {
        return prev;
      }
      notify(`🎁 Yay! Redeemed “${target.title}” — show Mum & Dad!`);
      return {
        ...prev,
        stars: prev.stars - target.starsRequired,
        rewards: prev.rewards.map((r) =>
          r.id === rewardId
            ? { ...r, isRedeemed: true, redeemedAt: getTodayIso() }
            : r
        ),
      };
    });
  }

  function handleToggleExamMaterial(examId: string, materialId: string) {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((ex) => {
        if (ex.id !== examId) return ex;
        const materials = ex.materials.map((m) =>
          m.id === materialId ? { ...m, isReviewed: !m.isReviewed } : m
        );
        const reviewedCount = materials.filter((m) => m.isReviewed).length;
        return {
          ...ex,
          materials,
          completedSteps: Math.min(ex.totalSteps, reviewedCount + 4),
        };
      }),
    }));
  }

  const isPinConfigured = state.settings.parentPin.trim().length > 0;

  function handleUnlockParent(e: React.FormEvent) {
    e.preventDefault();
    if (!isPinConfigured) {
      const cleanPin = pinInput.trim();
      if (cleanPin.length < 4) {
        setPinError("Please choose a PIN of at least 4 digits.");
        return;
      }
      if (cleanPin !== pinConfirmInput.trim()) {
        setPinError("The two PINs do not match. Please try again.");
        return;
      }
      const cleanName = setupChildName.trim() || state.settings.childName || "Student";
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          childName: cleanName,
          parentPin: cleanPin,
        },
      }));
      setShowPinModal(false);
      setPinInput("");
      setPinConfirmInput("");
      setPinError(null);
      setMode("parent");
      notify("🔒 Saved privately on this device! Welcome to Parent Hub.");
      return;
    }

    if (pinInput.trim() === state.settings.parentPin) {
      setShowPinModal(false);
      setPinInput("");
      setPinError(null);
      setMode("parent");
    } else {
      setPinError("Incorrect PIN. Please try again.");
    }
  }

  const openExam = state.exams.find((e) => e.id === openExamId) || null;
  const unreadCount = state.praiseNotes.filter((p) => !p.isOpened).length;

  return (
    <div className="min-h-screen bg-lavender-dots pb-24 md:pb-10">
      {/* Top Header */}
      <header className="no-print sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-lavender-200/80">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <SakuraCat className="w-10 h-10 shrink-0" />
            <div>
              <h1 className="font-extrabold text-base md:text-lg text-lavender-900 leading-tight flex items-center gap-1.5">
                Sakura Desk
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-lavender-100 text-lavender-700">
                  {mode === "daughter" ? "Study Studio" : "Parent Hub"}
                </span>
              </h1>
              <p className="text-[11px] text-lavender-600 hidden sm:block">
                HK Primary Companion · UK English · 繁體中文（普教中）· 數學 · 人文/科學
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isOffline && (
              <div
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-mint-50 border border-mint-200 text-mint-700 text-[11px] font-extrabold"
                title="Running offline — all data saved safely on this device"
              >
                <WifiOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Offline · On-Device</span>
              </div>
            )}
            {mode === "daughter" && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-lavender-100 border border-lavender-200 text-lavender-900 text-xs font-extrabold">
                <span>⭐</span>
                <span>{state.stars} Stars</span>
              </div>
            )}

            {mode === "daughter" ? (
              <button
                onClick={() => {
                  setPinInput("");
                  setPinConfirmInput("");
                  setSetupChildName(
                    state.settings.childName === "Student"
                      ? ""
                      : state.settings.childName
                  );
                  setPinError(null);
                  setShowPinModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-50 hover:bg-lavender-100 text-lavender-800 border border-lavender-200 text-xs font-extrabold transition"
              >
                <Lock className="w-3.5 h-3.5" />
                Parent Hub
              </button>
            ) : (
              <button
                onClick={() => setMode("daughter")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold shadow-sm transition"
              >
                <Unlock className="w-3.5 h-3.5" />
                Back to {state.settings.childName}&apos;s Studio
              </button>
            )}
          </div>
        </div>

        {/* Desktop Daughter Navigation Bar */}
        {mode === "daughter" && (
          <nav className="hidden md:block border-t border-lavender-100 bg-lavender-50/50">
            <div className="max-w-6xl mx-auto px-4 flex items-center gap-2 py-2">
              {(
                [
                  { id: "today", label: "Today's Missions", icon: ClipboardCheck },
                  { id: "practice", label: "Practice Lab", icon: FlaskConical },
                  { id: "knowledge", label: "Knowledge Vault", icon: Lightbulb },
                  { id: "books", label: "Bookshelf", icon: BookOpen },
                  { id: "shine", label: "Shine Wall", icon: Sparkles },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-extrabold transition ${
                      active
                        ? "bg-lavender-600 text-white shadow-sm"
                        : "text-lavender-800 hover:bg-lavender-100"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    {tab.id === "shine" && unreadCount > 0 && (
                      <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-blossom-500 text-white text-[10px]">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed top-20 right-4 z-50 max-w-sm rounded-2xl bg-lavender-900 text-white px-4 py-3 text-xs font-bold shadow-soft border border-lavender-400">
          {toast}
        </div>
      )}

      {/* Main Content */}
      <main className="no-print max-w-6xl mx-auto px-4 py-5 md:py-6">
        {mode === "daughter" ? (
          <>
            {activeTab === "today" && (
              <TodayView
                state={state}
                onToggleTaskDone={handleToggleTaskDone}
                onSetFeeling={handleSetFeeling}
                onReorderTask={handleReorderTask}
                onNavigateTab={setActiveTab}
                onOpenPrintToday={() => {
                  const qs = generateDailyBoosterSet(
                    state.mistakes,
                    state.knowledgeCards,
                    state.settings.chineseVoiceDefault
                  );
                  setPrintPayload({
                    mode: "practice",
                    title: `${state.settings.childName}'s Daily Skill Booster`,
                    questions: qs,
                  });
                }}
                onOpenExamHub={(exam) => setOpenExamId(exam.id)}
              />
            )}

            {activeTab === "practice" && (
              <PracticeLabView
                state={state}
                onRecordMistakePass={handleRecordMistakePass}
                onOpenPrintQuestions={(title, questions) =>
                  setPrintPayload({ mode: "practice", title, questions })
                }
              />
            )}

            {activeTab === "knowledge" && (
              <KnowledgeVaultView
                state={state}
                onPrintCards={(title, cards) =>
                  setPrintPayload({ mode: "cheatsheet", title, cards })
                }
              />
            )}

            {activeTab === "books" && (
              <BookshelfView
                state={state}
                onUpdateBookProgress={handleUpdateBookProgress}
                onStartReadingBook={handleStartReadingBook}
                onFinishBook={handleFinishBook}
                onSaveWordToVault={handleSaveWordToVault}
              />
            )}

            {activeTab === "shine" && (
              <ShineWallView
                state={state}
                onOpenPraise={handleOpenPraise}
                onRedeemReward={handleRedeemReward}
              />
            )}
          </>
        ) : (
          <ParentHubView
            state={state}
            onVerifyAllDone={() => {
              setState((prev) => ({
                ...prev,
                tasks: prev.tasks.map((t) =>
                  t.status === "done" ? { ...t, status: "verified" } : t
                ),
              }));
              notify("★ All completed tasks verified!");
            }}
            onAddMistake={(mistake: MistakeItem) => {
              setState((prev) => ({
                ...prev,
                mistakes: [mistake, ...prev.mistakes],
              }));
            }}
            onSendPraise={(note: PraiseNote) => {
              setState((prev) => ({
                ...prev,
                praiseNotes: [note, ...prev.praiseNotes],
              }));
            }}
            onSaveScannedCards={(
              newUnit: KnowledgeUnit | null,
              _unitId: string,
              cards: KnowledgeCard[]
            ) => {
              setState((prev) => ({
                ...prev,
                units: newUnit ? [newUnit, ...prev.units] : prev.units,
                knowledgeCards: [...cards, ...prev.knowledgeCards],
              }));
              notify(`💡 Added ${cards.length} Knowledge Cards to the Vault!`);
            }}
            onAddTask={(task: DailyTask) => {
              setState((prev) => ({
                ...prev,
                tasks: [...prev.tasks, task],
              }));
              notify("📋 Added mission to today's list.");
            }}
            onDeleteTask={(taskId: string) => {
              setState((prev) => ({
                ...prev,
                tasks: prev.tasks.filter((t) => t.id !== taskId),
              }));
            }}
            onAddTemplate={(template: RoutineTemplate) => {
              setState((prev) => ({
                ...prev,
                templates: [...prev.templates, template],
              }));
              notify(`🔄 Added weekly template: ${template.title}`);
            }}
            onUpdateTemplate={(updated: RoutineTemplate) => {
              setState((prev) => ({
                ...prev,
                templates: prev.templates.map((tpl) =>
                  tpl.id === updated.id ? updated : tpl
                ),
              }));
            }}
            onDeleteTemplate={(templateId: string) => {
              setState((prev) => ({
                ...prev,
                templates: prev.templates.filter((tpl) => tpl.id !== templateId),
              }));
              notify("🗑️ Removed weekly routine template.");
            }}
            onApplyTemplatesToday={(respectWeekday: boolean) => {
              const today = getTodayIso();
              const jsDay = new Date().getDay(); // 0=Sun..6=Sat
              const isoWeekday = jsDay === 0 ? 7 : jsDay; // 1=Mon..7=Sun
              setState((prev) => {
                const existingTitles = new Set(prev.tasks.map((t) => t.title));
                const toAdd: DailyTask[] = prev.templates
                  .filter(
                    (tpl) =>
                      tpl.isActive &&
                      (!respectWeekday || tpl.daysOfWeek.includes(isoWeekday)) &&
                      !existingTitles.has(tpl.title)
                  )
                  .map((tpl, i) => ({
                    id: `task-tpl-${Date.now()}-${i}`,
                    date: today,
                    title: tpl.title,
                    subtitle: tpl.subtitle,
                    subject: tpl.subject,
                    estimatedMinutes: tpl.estimatedMinutes,
                    status: "todo",
                    orderIndex: prev.tasks.length + i,
                  }));
                notify(
                  toAdd.length > 0
                    ? `✨ Added ${toAdd.length} template mission${toAdd.length === 1 ? "" : "s"} for today!`
                    : respectWeekday
                    ? "All active templates scheduled for today are already on the list."
                    : "All active templates are already on today's list."
                );
                return { ...prev, tasks: [...prev.tasks, ...toAdd] };
              });
            }}
            onAddBook={(book: BookItem) => {
              setState((prev) => ({
                ...prev,
                books: [book, ...prev.books],
              }));
              notify(`📚 Added “${book.title}” to Recommended Shelf.`);
            }}
            onAddExam={(exam: ExamItem) => {
              setState((prev) => ({
                ...prev,
                exams: [exam, ...prev.exams],
              }));
              notify(`🎯 Added Exam Countdown: ${exam.title}`);
            }}
            onAddReward={(reward: RewardGoal) => {
              setState((prev) => ({
                ...prev,
                rewards: [...prev.rewards, reward],
              }));
              notify(`🎁 Added Family Reward: ${reward.title}`);
            }}
            onUpdateSettings={(patch: Partial<AppSettings>) => {
              setState((prev) => ({
                ...prev,
                settings: { ...prev.settings, ...patch },
              }));
            }}
            onResetDemo={() => {
              resetAppStateAsync().then((fresh) => {
                setState(fresh);
                notify("🔄 Reset to HK Primary sample data.");
              });
            }}
            onImportState={(imported) => {
              setState(imported);
              notify("✅ Backup imported successfully!");
            }}
          />
        )}
      </main>

      {/* Mobile / iPad Bottom Tab Bar (Daughter Mode) */}
      {mode === "daughter" && (
        <nav className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-lavender-200 px-2 py-1.5">
          <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
            {(
              [
                { id: "today", label: "Today", icon: ClipboardCheck },
                { id: "practice", label: "Practise", icon: FlaskConical },
                { id: "knowledge", label: "Vault", icon: Lightbulb },
                { id: "books", label: "Books", icon: BookOpen },
                { id: "shine", label: "Shine", icon: Sparkles },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-extrabold transition ${
                    active
                      ? "bg-lavender-100 text-lavender-800"
                      : "text-lavender-500"
                  }`}
                >
                  <Icon className="w-5 h-5 mb-0.5" />
                  <span>{tab.label}</span>
                  {tab.id === "shine" && unreadCount > 0 && (
                    <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-blossom-500" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Parent PIN Unlock / First-Run Setup Modal */}
      {showPinModal && (
        <div className="no-print fixed inset-0 z-50 bg-lavender-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleUnlockParent}
            className="w-full max-w-xs bg-white rounded-3xl border border-lavender-200 p-6 shadow-soft text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-lavender-100 text-lavender-700 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>

            {!isPinConfigured ? (
              <>
                <div>
                  <h3 className="font-extrabold text-lavender-900 text-base">
                    First-Time Parent Setup
                  </h3>
                  <p className="text-xs text-lavender-600 mt-0.5">
                    Set your child&apos;s name and a private Parent PIN (saved only on this device).
                  </p>
                </div>
                <div className="space-y-2.5 text-left">
                  <div>
                    <label className="block text-[11px] font-bold text-lavender-700 mb-1">
                      Student&apos;s Name
                    </label>
                    <input
                      type="text"
                      autoFocus
                      value={setupChildName}
                      onChange={(e) => setSetupChildName(e.target.value)}
                      placeholder="Enter student's name"
                      className="w-full rounded-xl border-2 border-lavender-200 focus:border-lavender-500 focus:outline-none px-3 py-2 text-sm font-bold text-lavender-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-lavender-700 mb-1">
                      Create Parent PIN (4–8 digits)
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={8}
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value);
                        setPinError(null);
                      }}
                      placeholder="New PIN"
                      className="w-full text-center tracking-[0.25em] text-base font-extrabold rounded-xl border-2 border-lavender-200 focus:border-lavender-500 focus:outline-none py-2 text-lavender-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-lavender-700 mb-1">
                      Confirm Parent PIN
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={8}
                      value={pinConfirmInput}
                      onChange={(e) => {
                        setPinConfirmInput(e.target.value);
                        setPinError(null);
                      }}
                      placeholder="Confirm PIN"
                      className="w-full text-center tracking-[0.25em] text-base font-extrabold rounded-xl border-2 border-lavender-200 focus:border-lavender-500 focus:outline-none py-2 text-lavender-900"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h3 className="font-extrabold text-lavender-900 text-base">
                    Parent Hub Access
                  </h3>
                  <p className="text-xs text-lavender-600 mt-0.5">
                    Enter your Parent PIN to continue
                  </p>
                </div>
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError(null);
                  }}
                  placeholder="Enter PIN"
                  className="w-full text-center tracking-[0.25em] text-lg font-extrabold rounded-2xl border-2 border-lavender-200 focus:border-lavender-500 focus:outline-none py-2.5 text-lavender-900"
                />
              </>
            )}

            {pinError && (
              <p className="text-xs font-bold text-rose-600">{pinError}</p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowPinModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-lavender-50 text-lavender-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold"
              >
                {!isPinConfigured ? "Save & Unlock" : "Unlock"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Exam Hub Modal */}
      {openExam && (
        <ExamHubModal
          exam={openExam}
          state={state}
          onToggleMaterial={handleToggleExamMaterial}
          onPrintCheatSheet={(exam) => {
            const cards = state.knowledgeCards.filter((c) =>
              exam.linkedUnitIds.includes(c.unitId)
            );
            setOpenExamId(null);
            setPrintPayload({
              mode: "cheatsheet",
              title: `${exam.title} — Key Knowledge Cheat Sheet`,
              cards,
              exam,
            });
          }}
          onPrintMistakeBooster={(exam) => {
            const relevant = state.mistakes.filter(
              (m) =>
                exam.subjects.includes(m.subject) && m.status === "practicing"
            );
            const qs = (relevant.length > 0 ? relevant : state.mistakes.slice(0, 4)).map(
              (m) =>
                generateSimilarQuestion(
                  m,
                  state.settings.chineseVoiceDefault,
                  state.knowledgeCards.find((c) => c.id === m.linkedCardId)
                )
            );
            setOpenExamId(null);
            setPrintPayload({
              mode: "practice",
              title: `${exam.title} — Pre-Exam Mistake Booster`,
              questions: qs,
              exam,
            });
          }}
          onClose={() => setOpenExamId(null)}
        />
      )}

      {/* A4 Printable Studio Modal */}
      {printPayload && (
        <PrintableWorksheetModal
          mode={printPayload.mode}
          title={printPayload.title}
          childName={state.settings.childName}
          questions={printPayload.questions}
          cards={printPayload.cards}
          exam={printPayload.exam}
          defaultGridStyle={state.settings.gridStyle}
          onClose={() => setPrintPayload(null)}
        />
      )}
    </div>
  );
}
