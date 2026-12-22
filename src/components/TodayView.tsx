"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Sparkles,
  Volume2,
  FlaskConical,
  ChevronRight,
} from "lucide-react";
import {
  AppState,
  ChildFeeling,
  DailyTask,
  ExamItem,
} from "@/types/study";
import { SakuraCat, SubjectBadge } from "./CuteMascot";
import { playSoftChime } from "@/lib/speech";

interface TodayViewProps {
  state: AppState;
  onToggleTaskDone: (taskId: string) => void;
  onSetFeeling: (taskId: string, feeling: ChildFeeling) => void;
  onReorderTask: (taskId: string, direction: "up" | "down") => void;
  onNavigateTab: (
    tab: "today" | "practice" | "knowledge" | "books" | "shine"
  ) => void;
  onOpenPrintToday: () => void;
  onOpenExamHub: (exam: ExamItem) => void;
}

function daysUntil(dateIso: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = dateIso.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  return Math.max(0, Math.round((target.getTime() - today.getTime()) / 86400000));
}

export function TodayView({
  state,
  onToggleTaskDone,
  onSetFeeling,
  onReorderTask,
  onNavigateTab,
  onOpenPrintToday,
  onOpenExamHub,
}: TodayViewProps) {
  const sortedTasks = [...state.tasks].sort(
    (a, b) => a.orderIndex - b.orderIndex
  );
  const defaultActive =
    sortedTasks.find((t) => t.status === "todo" || t.status === "in_progress") ||
    sortedTasks[0];

  const [activeTaskId, setActiveTaskId] = useState<string | null>(
    defaultActive?.id || null
  );
  const activeTask: DailyTask | undefined =
    sortedTasks.find((t) => t.id === activeTaskId) || sortedTasks[0];

  const [secondsLeft, setSecondsLeft] = useState<number>(
    (activeTask?.estimatedMinutes || 15) * 60
  );
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (activeTask) {
      setSecondsLeft(activeTask.estimatedMinutes * 60);
      setIsRunning(false);
    }
  }, [activeTask?.id]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playSoftChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  const doneCount = sortedTasks.filter(
    (t) => t.status === "done" || t.status === "verified"
  ).length;
  const progressPct =
    sortedTasks.length > 0
      ? Math.round((doneCount / sortedTasks.length) * 100)
      : 0;

  const unreadPraise = state.praiseNotes.filter((p) => !p.isOpened);
  const upcomingExams = [...state.exams].sort((a, b) =>
    a.examDate.localeCompare(b.examDate)
  );
  const nextExam = upcomingExams[0];

  const totalSec = (activeTask?.estimatedMinutes || 15) * 60;
  const ringPct = totalSec > 0 ? ((totalSec - secondsLeft) / totalSec) * 100 : 0;
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const linkedBook = activeTask?.linkedBookId
    ? state.books.find((b) => b.id === activeTask.linkedBookId)
    : undefined;
  const linkedUnit = activeTask?.linkedUnitId
    ? state.units.find((u) => u.id === activeTask.linkedUnitId)
    : undefined;

  return (
    <div className="space-y-5">
      {/* Cute Lavender Greeting Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-lavender-500 via-lavender-400 to-blossom-400 p-5 md:p-6 text-white shadow-soft">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/25 p-1.5 backdrop-blur-sm shadow-sm">
              <SakuraCat className="w-14 h-14" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-lavender-100">
                My Sakura Study Studio 🌸
              </p>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Welcome home, {state.settings.childName}! 💜
              </h2>
              <p className="text-sm text-white/90 mt-0.5">
                {doneCount === sortedTasks.length && sortedTasks.length > 0
                  ? "Amazing work! Every mission for today is complete!"
                  : `You have completed ${doneCount} of ${sortedTasks.length} missions — pick any one to start!`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {unreadPraise.length > 0 && (
              <button
                onClick={() => onNavigateTab("shine")}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-white text-lavender-800 px-3.5 py-2 text-xs font-extrabold shadow-sm hover:scale-[1.02] transition"
              >
                <span className="text-base">💌</span>
                <span>
                  {unreadPraise.length} New Praise Note from{" "}
                  {unreadPraise[0].from}!
                </span>
              </button>
            )}
            {nextExam && (
              <button
                onClick={() => onOpenExamHub(nextExam)}
                className="inline-flex items-center gap-2 rounded-2xl bg-lavender-900/30 hover:bg-lavender-900/45 backdrop-blur-sm border border-white/25 px-3.5 py-2 text-xs font-bold text-white transition"
              >
                <CalendarClock className="w-4 h-4 text-cream-200" />
                <span>
                  {nextExam.title.split("（")[0]}: {daysUntil(nextExam.examDate)}{" "}
                  days
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Cute progress bar */}
        <div className="mt-4 bg-white/25 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-cream-100 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Main 2-column grid (iPad landscape / desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Mission Cards */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-base font-extrabold text-lavender-900 flex items-center gap-2">
              <span>📋 Today&apos;s After-School Missions</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-lavender-100 text-lavender-700">
                {doneCount}/{sortedTasks.length}
              </span>
            </h3>
            <button
              onClick={onOpenPrintToday}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-lavender-700 hover:text-lavender-900 bg-white border border-lavender-200 px-3 py-1.5 rounded-xl shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              Print A4 Booster
            </button>
          </div>

          <div className="space-y-2.5">
            {sortedTasks.map((task, idx) => {
              const isDone =
                task.status === "done" || task.status === "verified";
              const isSelected = activeTask?.id === task.id;
              return (
                <div
                  key={task.id}
                  onClick={() => setActiveTaskId(task.id)}
                  className={`group cursor-pointer rounded-2xl border p-3.5 transition-all ${
                    isSelected
                      ? "bg-white border-lavender-400 ring-2 ring-lavender-200 shadow-soft"
                      : isDone
                      ? "bg-lavender-50/60 border-lavender-100 opacity-85"
                      : "bg-white/90 border-lavender-100 hover:border-lavender-300 shadow-card"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleTaskDone(task.id);
                      }}
                      className="mt-0.5 shrink-0 text-lavender-500 hover:scale-110 transition"
                      aria-label={isDone ? "Mark as to do" : "Mark as done"}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-6 h-6 text-mint-500 fill-mint-100" />
                      ) : (
                        <Circle className="w-6 h-6 text-lavender-300 group-hover:text-lavender-500" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <SubjectBadge subject={task.subject} compact />
                        <span className="text-[11px] font-bold text-lavender-600 bg-lavender-50 px-2 py-0.5 rounded-full">
                          ⏱ {task.estimatedMinutes} min
                        </span>
                        {task.status === "verified" && (
                          <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                            ★ Verified by Mum/Dad
                          </span>
                        )}
                        {task.isMistakeWorkout && (
                          <span className="text-[11px] font-bold text-blossom-500 bg-blossom-100 px-2 py-0.5 rounded-full">
                            ✨ Smart Mistake Booster
                          </span>
                        )}
                      </div>

                      <p
                        className={`font-bold text-sm md:text-[15px] ${
                          isDone
                            ? "line-through text-lavender-400"
                            : "text-lavender-900"
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.subtitle && (
                        <p className="text-xs text-lavender-600/90 mt-0.5">
                          {task.subtitle}
                        </p>
                      )}

                      {/* Quick linked action badges */}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {task.isMistakeWorkout && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateTab("practice");
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-lavender-700 bg-lavender-100 hover:bg-lavender-200 px-2.5 py-1 rounded-lg"
                          >
                            <FlaskConical className="w-3 h-3" />
                            Start Booster Quiz
                          </button>
                        )}
                        {task.isDictation && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateTab("practice");
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-pink-700 bg-blossom-100 hover:bg-blossom-200 px-2.5 py-1 rounded-lg"
                          >
                            <Volume2 className="w-3 h-3" />
                            普教中 Dictation Player
                          </button>
                        )}
                        {task.linkedBookId && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onNavigateTab("books");
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg"
                          >
                            <BookOpen className="w-3 h-3" />
                            Open Bookshelf
                          </button>
                        )}
                        {task.childFeeling && (
                          <span className="text-[11px] font-semibold text-lavender-700 bg-lavender-50 px-2 py-0.5 rounded-full">
                            {task.childFeeling === "easy" && "😊 Felt Easy"}
                            {task.childFeeling === "tricky" && "🤔 A Bit Tricky"}
                            {task.childFeeling === "need_help" &&
                              "🆘 Flagged for Mum/Dad"}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Daughter autonomy: reorder buttons */}
                    <div className="flex flex-col gap-1 shrink-0">
                      <button
                        disabled={idx === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onReorderTask(task.id, "up");
                        }}
                        className="p-1 rounded-lg text-lavender-400 hover:text-lavender-700 hover:bg-lavender-100 disabled:opacity-25"
                        title="Move earlier"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        disabled={idx === sortedTasks.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          onReorderTask(task.id, "down");
                        }}
                        className="p-1 rounded-lg text-lavender-400 hover:text-lavender-700 hover:bg-lavender-100 disabled:opacity-25"
                        title="Move later"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Focus Timer + Upcoming Exams */}
        <div className="lg:col-span-5 space-y-4">
          {/* Focus Timer Card */}
          {activeTask && (
            <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-soft">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-lavender-600">
                  ⏰ Calm Focus Studio
                </span>
                <SubjectBadge subject={activeTask.subject} compact />
              </div>

              <h4 className="font-extrabold text-lavender-900 text-base">
                {activeTask.title}
              </h4>
              {linkedUnit && (
                <button
                  onClick={() => onNavigateTab("knowledge")}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-lavender-600 hover:text-lavender-800 underline decoration-lavender-300"
                >
                  💡 Linked Knowledge: {linkedUnit.title}
                </button>
              )}
              {linkedBook && (
                <p className="text-xs text-lavender-600 mt-1">
                  📖 Currently reading: <strong>{linkedBook.title}</strong> (
                  {linkedBook.progressPercent}%)
                </p>
              )}

              {/* Circular Timer Ring */}
              <div className="my-5 flex flex-col items-center">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="#F3ECFF"
                      strokeWidth="10"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="52"
                      fill="none"
                      stroke="url(#timerGrad)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={326.7}
                      strokeDashoffset={326.7 - (326.7 * ringPct) / 100}
                      className="transition-all duration-500"
                    />
                    <defs>
                      <linearGradient id="timerGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#9B6DF0" />
                        <stop offset="100%" stopColor="#F47BB7" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold text-lavender-900 tabular-nums">
                      {mins}:{secs}
                    </span>
                    <span className="text-[11px] font-semibold text-lavender-500">
                      {isRunning ? "Focusing..." : "Ready when you are"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4">
                  <button
                    onClick={() => setIsRunning((r) => !r)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold shadow-sm transition"
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-4 h-4" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" /> Start Timer
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setIsRunning(false);
                      setSecondsLeft(activeTask.estimatedMinutes * 60);
                    }}
                    className="p-2.5 rounded-2xl bg-lavender-50 hover:bg-lavender-100 text-lavender-700"
                    title="Reset timer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    disabled={
                      activeTask.status === "done" ||
                      activeTask.status === "verified"
                    }
                    onClick={() => {
                      if (
                        activeTask.status !== "done" &&
                        activeTask.status !== "verified"
                      ) {
                        setIsRunning(false);
                        onToggleTaskDone(activeTask.id);
                      }
                    }}
                    className={`inline-flex items-center gap-1 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition ${
                      activeTask.status === "done" ||
                      activeTask.status === "verified"
                        ? "bg-mint-50 text-mint-700 border border-mint-200 cursor-default"
                        : "bg-mint-100 hover:bg-mint-200 text-mint-700"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {activeTask.status === "done" ||
                    activeTask.status === "verified"
                      ? "✓ Finished"
                      : "Finish!"}
                  </button>
                </div>
              </div>

              {/* Self-reflection feeling buttons */}
              <div className="pt-3 border-t border-lavender-100">
                <p className="text-xs font-bold text-lavender-700 mb-2">
                  How did this mission feel?
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "easy", label: "😊 Easy" },
                      { id: "tricky", label: "🤔 Tricky" },
                      { id: "need_help", label: "🆘 Ask Mum/Dad" },
                    ] as { id: ChildFeeling; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => onSetFeeling(activeTask.id, opt.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                        activeTask.childFeeling === opt.id
                          ? "bg-lavender-600 text-white border-lavender-600 shadow-sm"
                          : "bg-lavender-50/70 text-lavender-800 border-lavender-200 hover:bg-lavender-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Big Exams Countdown Mini-Hub */}
          <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-extrabold text-lavender-900 flex items-center gap-1.5">
                🎯 Upcoming Exams & Revision
              </h4>
              <span className="text-[11px] font-semibold text-lavender-500">
                Tap for materials
              </span>
            </div>

            <div className="space-y-2.5">
              {upcomingExams.map((exam) => {
                const days = daysUntil(exam.examDate);
                const pct =
                  exam.totalSteps > 0
                    ? Math.round((exam.completedSteps / exam.totalSteps) * 100)
                    : 0;
                return (
                  <button
                    key={exam.id}
                    onClick={() => onOpenExamHub(exam)}
                    className="w-full text-left rounded-2xl border border-lavender-100 hover:border-lavender-300 bg-lavender-50/50 hover:bg-lavender-50 p-3.5 transition"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-sm text-lavender-900">
                        {exam.title}
                      </p>
                      <span className="shrink-0 text-xs font-extrabold px-2.5 py-1 rounded-full bg-lavender-600 text-white">
                        {days} {days === 1 ? "day" : "days"}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 bg-white rounded-full h-2 overflow-hidden border border-lavender-200">
                        <div
                          className="bg-gradient-to-r from-lavender-500 to-blossom-400 h-full rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-bold text-lavender-700">
                        {pct}% ready
                      </span>
                    </div>

                    {exam.humanitiesReadyPct !== undefined &&
                      exam.scienceReadyPct !== undefined && (
                        <div className="mt-2 flex items-center gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
                            🌏 人文 50%: {exam.humanitiesReadyPct}%
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-mint-100 text-mint-700 font-semibold">
                            🔬 科學 50%: {exam.scienceReadyPct}%
                          </span>
                        </div>
                      )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
