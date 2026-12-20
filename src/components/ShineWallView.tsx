"use client";

import React from "react";
import { Gift, Heart, MailOpen, Sparkles, Star, Trophy } from "lucide-react";
import { AppState } from "@/types/study";
import { SUBJECT_LIST } from "@/lib/subjects";
import { SubjectBadge } from "./CuteMascot";
import { playSoftChime } from "@/lib/speech";

interface ShineWallViewProps {
  state: AppState;
  onOpenPraise: (praiseId: string) => void;
  onRedeemReward: (rewardId: string) => void;
}

export function ShineWallView({
  state,
  onOpenPraise,
  onRedeemReward,
}: ShineWallViewProps) {
  const masteredMistakes = state.mistakes.filter(
    (m) => m.status === "mastered"
  );
  const finishedBooksCount = state.books.filter(
    (b) => b.status === "finished"
  ).length;

  // Build gentle 14-day effort ribbon
  const last14Days = Array.from({ length: 14 }, (_, idx) => {
    const dt = new Date();
    dt.setDate(dt.getDate() - (13 - idx));
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    const iso = `${y}-${m}-${d}`;
    return {
      iso,
      dayNum: dt.getDate(),
      weekday: dt.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2),
      active: state.effortDates.includes(iso),
    };
  });

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="rounded-3xl bg-gradient-to-r from-lavender-500 via-purple-500 to-blossom-400 p-5 md:p-6 text-white shadow-soft">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-lavender-100">
              My Confidence & Shine Wall ✨
            </p>
            <h2 className="text-2xl font-extrabold mt-0.5">
              Look how much you&apos;ve grown, {state.settings.childName}! 💜
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/20 backdrop-blur-sm px-4 py-2.5 text-center">
              <p className="text-2xl font-extrabold leading-none">
                ⭐ {state.stars}
              </p>
              <p className="text-[11px] font-bold text-lavender-100 mt-1">
                My Stars
              </p>
            </div>
            <div className="rounded-2xl bg-white/20 backdrop-blur-sm px-4 py-2.5 text-center">
              <p className="text-2xl font-extrabold leading-none">
                🏆 {masteredMistakes.length}
              </p>
              <p className="text-[11px] font-bold text-lavender-100 mt-1">
                Conquered
              </p>
            </div>
            <div className="rounded-2xl bg-white/20 backdrop-blur-sm px-4 py-2.5 text-center">
              <p className="text-2xl font-extrabold leading-none">
                📚 {finishedBooksCount}
              </p>
              <p className="text-[11px] font-bold text-lavender-100 mt-1">
                Books Read
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Parent Praise Postcards */}
      <section>
        <h3 className="text-sm font-extrabold text-lavender-900 mb-3 flex items-center gap-1.5 px-1">
          <Heart className="w-4 h-4 text-blossom-500 fill-blossom-400" />
          Praise Postcards from Mum & Dad
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {state.praiseNotes.map((note) =>
            !note.isOpened ? (
              <button
                key={note.id}
                onClick={() => {
                  playSoftChime();
                  onOpenPraise(note.id);
                }}
                className="rounded-3xl bg-gradient-to-br from-lavender-100 to-blossom-100 border-2 border-dashed border-lavender-400 p-6 text-center shadow-soft hover:scale-[1.02] transition flex flex-col items-center justify-center gap-2"
              >
                <span className="text-4xl animate-bounce">💌</span>
                <p className="font-extrabold text-lavender-900 text-sm">
                  New Praise Envelope from {note.from}!
                </p>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-white text-lavender-700 shadow-sm">
                  Tap to open (+{note.starsAwarded} ★)
                </span>
              </button>
            ) : (
              <div
                key={note.id}
                className="rounded-3xl bg-white border border-lavender-200 p-4 shadow-card flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-2xl">{note.sticker}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      +{note.starsAwarded}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-sm text-lavender-900">
                    {note.title}
                  </h4>
                  <p className="text-xs text-lavender-700 mt-1 leading-relaxed">
                    {note.message}
                  </p>
                </div>
                <div className="flex items-center justify-between text-[11px] text-lavender-500 pt-2 border-t border-lavender-100">
                  <span className="inline-flex items-center gap-1 font-bold text-lavender-700">
                    <MailOpen className="w-3 h-3" /> From {note.from}
                  </span>
                  <span>{note.createdAt}</span>
                </div>
              </div>
            )
          )}
        </div>
      </section>

      {/* Visual Mastery Shelf & Forgiving Effort Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-lavender-200 p-5 shadow-card">
          <h3 className="text-sm font-extrabold text-lavender-900 flex items-center gap-2 mb-3">
            <Trophy className="w-4 h-4 text-amber-500" />
            Visual Mastery Shelf — Mistakes Turned into Superpowers!
          </h3>

          {/* Subject mastery chips */}
          <div className="flex flex-wrap gap-2 mb-4">
            {SUBJECT_LIST.map((s) => {
              const count = masteredMistakes.filter(
                (m) => m.subject === s.id
              ).length;
              return (
                <span
                  key={s.id}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${s.badgeClass}`}
                >
                  {s.emoji} {s.shortLabel}: {count}
                </span>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {masteredMistakes.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl bg-lavender-50/70 border border-lavender-200 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <SubjectBadge subject={m.subject} compact />
                  <span className="text-[11px] font-bold text-mint-700">
                    ✓ Mastered
                  </span>
                </div>
                <p className="font-extrabold text-xs text-lavender-900 mt-1.5">
                  {m.skillTag}
                </p>
                <p className="text-[11px] text-lavender-600 mt-0.5">
                  {m.explanation}
                </p>
              </div>
            ))}
          </div>

          {/* Gentle 14-day Effort Calendar */}
          <div className="mt-5 pt-4 border-t border-lavender-100">
            <p className="text-xs font-extrabold text-lavender-800 mb-2.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-lavender-600" />
              Steady Learner Rhythm (Last 14 Days — rest days are always okay!)
            </p>
            <div className="grid grid-cols-7 gap-2">
              {last14Days.map((d) => (
                <div
                  key={d.iso}
                  className={`rounded-xl py-2 text-center border ${
                    d.active
                      ? "bg-lavender-100 border-lavender-300 text-lavender-900"
                      : "bg-lavender-50/40 border-lavender-100 text-lavender-400"
                  }`}
                >
                  <p className="text-[10px] font-bold">{d.weekday}</p>
                  <p className="text-sm leading-tight mt-0.5">
                    {d.active ? "💜" : "·"}
                  </p>
                  <p className="text-[10px] font-semibold">{d.dayNum}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Co-Designed Real-World Family Rewards */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-lavender-200 p-5 shadow-card">
          <h3 className="text-sm font-extrabold text-lavender-900 flex items-center gap-2 mb-1">
            <Gift className="w-4 h-4 text-blossom-500" />
            Our Family Reward Menu
          </h3>
          <p className="text-xs text-lavender-600 mb-4">
            Spend your earned stars on real-world family treats we chose together!
          </p>

          <div className="space-y-3">
            {state.rewards.map((rew) => {
              const canRedeem = !rew.isRedeemed && state.stars >= rew.starsRequired;
              const pct = Math.min(
                100,
                Math.round((state.stars / rew.starsRequired) * 100)
              );
              return (
                <div
                  key={rew.id}
                  className={`rounded-2xl border p-3.5 ${
                    rew.isRedeemed
                      ? "bg-mint-50 border-mint-200"
                      : "bg-lavender-50/40 border-lavender-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{rew.emoji}</span>
                      <div>
                        <p className="font-extrabold text-sm text-lavender-900">
                          {rew.title}
                        </p>
                        <p className="text-[11px] font-bold text-lavender-600">
                          {rew.starsRequired} Stars needed
                        </p>
                      </div>
                    </div>
                    {rew.isRedeemed ? (
                      <span className="text-[11px] font-extrabold text-mint-700 bg-mint-100 px-2.5 py-1 rounded-full">
                        Redeemed! 🎉
                      </span>
                    ) : (
                      <button
                        disabled={!canRedeem}
                        onClick={() => {
                          playSoftChime();
                          onRedeemReward(rew.id);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                          canRedeem
                            ? "bg-lavender-600 hover:bg-lavender-700 text-white shadow-sm"
                            : "bg-lavender-100 text-lavender-400 cursor-not-allowed"
                        }`}
                      >
                        {canRedeem ? "Redeem!" : `${rew.starsRequired - state.stars} more ★`}
                      </button>
                    )}
                  </div>

                  {!rew.isRedeemed && (
                    <div className="mt-2.5 bg-white rounded-full h-2 overflow-hidden border border-lavender-200">
                      <div
                        className="h-full bg-gradient-to-r from-lavender-500 to-blossom-400 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
