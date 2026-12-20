"use client";

import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  Lightbulb,
  Printer,
  Search,
  Star,
  Volume2,
} from "lucide-react";
import { AppState, KnowledgeCard, SubjectId } from "@/types/study";
import { CARD_TYPE_LABELS, SUBJECT_LIST } from "@/lib/subjects";
import { SubjectBadge } from "./CuteMascot";
import { speakText } from "@/lib/speech";

interface KnowledgeVaultViewProps {
  state: AppState;
  onPrintCards: (title: string, cards: KnowledgeCard[]) => void;
}

export function KnowledgeVaultView({
  state,
  onPrintCards,
}: KnowledgeVaultViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "all">("all");
  const [mustKnowOnly, setMustKnowOnly] = useState(false);
  const [selfQuizMode, setSelfQuizMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");

  const filteredCards = state.knowledgeCards.filter((c) => {
    if (subjectFilter !== "all" && c.subject !== subjectFilter) return false;
    if (mustKnowOnly && !c.isMustKnow) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.content.toLowerCase().includes(q) ||
        (c.scoringKeywords || []).some((k) => k.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const unitsWithCards = state.units
    .filter((u) => subjectFilter === "all" || u.subject === subjectFilter)
    .map((unit) => ({
      unit,
      cards: filteredCards.filter((c) => c.unitId === unit.id),
    }))
    .filter((group) => group.cards.length > 0);

  function toggleReveal(cardId: string) {
    setRevealedIds((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-lavender-900 flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-lavender-600" />
            Personal Knowledge Vault（課本與教材知識庫）
          </h2>
          <p className="text-xs md:text-sm text-lavender-600 mt-1">
            Important concepts scanned from your Hong Kong textbooks & worksheets—ready for quick revision and Self-Quiz mode!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setSelfQuizMode((v) => !v);
              setRevealedIds({});
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold border transition ${
              selfQuizMode
                ? "bg-blossom-500 text-white border-blossom-500 shadow-sm"
                : "bg-lavender-50 text-lavender-800 border-lavender-200 hover:bg-lavender-100"
            }`}
          >
            {selfQuizMode ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
            {selfQuizMode ? "Self-Quiz Mode: ON" : "Try Self-Quiz Mode"}
          </button>

          <button
            onClick={() => setMustKnowOnly((v) => !v)}
            className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold border ${
              mustKnowOnly
                ? "bg-amber-100 text-amber-900 border-amber-300"
                : "bg-white text-lavender-700 border-lavender-200"
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            重點 Must-Know
          </button>

          <button
            onClick={() =>
              onPrintCards(
                `Knowledge Vault Study Sheet (${filteredCards.length} Cards)`,
                filteredCards
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            Print A4 Sheet
          </button>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSubjectFilter("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold border ${
              subjectFilter === "all"
                ? "bg-lavender-600 text-white border-lavender-600"
                : "bg-white text-lavender-700 border-lavender-200"
            }`}
          >
            All ({state.knowledgeCards.length})
          </button>
          {SUBJECT_LIST.map((s) => (
            <button
              key={s.id}
              onClick={() => setSubjectFilter(s.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold border ${
                subjectFilter === s.id
                  ? "bg-lavender-600 text-white border-lavender-600"
                  : "bg-white text-lavender-700 border-lavender-200"
              }`}
            >
              {s.emoji} {s.shortLabel}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-lavender-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search concepts or 關鍵詞..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-lavender-200 bg-white text-xs font-semibold text-lavender-900 focus:outline-none focus:border-lavender-500"
          />
        </div>
      </div>

      {/* Grouped by Unit */}
      <div className="space-y-5">
        {unitsWithCards.map(({ unit, cards }) => (
          <div
            key={unit.id}
            className="rounded-3xl bg-white/90 border border-lavender-200 p-4 md:p-5 shadow-card"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-lavender-100">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <SubjectBadge subject={unit.subject} compact />
                  <span className="text-[11px] font-bold text-lavender-500">
                    {unit.term}
                  </span>
                  {unit.sourceLabel && (
                    <span className="text-[11px] text-lavender-600 bg-lavender-50 px-2 py-0.5 rounded-full">
                      📖 {unit.sourceLabel}
                      {unit.scannedPageCount
                        ? ` (${unit.scannedPageCount} pages scanned)`
                        : ""}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-extrabold text-lavender-900 mt-1">
                  {unit.title}
                </h3>
              </div>

              <button
                onClick={() => onPrintCards(unit.title, cards)}
                className="inline-flex items-center gap-1 text-xs font-bold text-lavender-700 hover:text-lavender-900 bg-lavender-50 px-3 py-1.5 rounded-xl border border-lavender-200"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Unit
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cards.map((card) => {
                const isHidden = selfQuizMode && !revealedIds[card.id];
                return (
                  <div
                    key={card.id}
                    onClick={() => selfQuizMode && toggleReveal(card.id)}
                    className={`rounded-2xl border p-4 transition ${
                      selfQuizMode ? "cursor-pointer hover:border-lavender-400" : ""
                    } ${
                      card.isMustKnow
                        ? "bg-gradient-to-br from-white to-lavender-50/60 border-lavender-300"
                        : "bg-white border-lavender-100"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-lavender-600 bg-lavender-50 px-2 py-0.5 rounded-full">
                        {CARD_TYPE_LABELS[card.cardType]}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {(card.subject === "chinese_zh_hk" ||
                          card.subject === "english_en_gb") && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              speakText(
                                card.title,
                                card.subject === "english_en_gb"
                                  ? "en-GB"
                                  : state.settings.chineseVoiceDefault
                              );
                            }}
                            className="p-1 rounded-lg bg-blossom-50 text-pink-700 hover:bg-blossom-100"
                            title="Listen pronunciation"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {card.isMustKnow && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                            ★ 重點
                          </span>
                        )}
                      </div>
                    </div>

                    <h4 className="font-extrabold text-sm text-lavender-900">
                      {card.title}
                      {card.pinyin && (
                        <span className="ml-2 text-xs font-bold text-blossom-500">
                          {card.pinyin}
                        </span>
                      )}
                    </h4>

                    {isHidden ? (
                      <div className="mt-3 rounded-xl border border-dashed border-lavender-300 bg-lavender-50/70 p-4 text-center">
                        <p className="text-xs font-bold text-lavender-700">
                          🤔 Try recalling this concept out loud, then tap to reveal!
                        </p>
                      </div>
                    ) : (
                      <div className="mt-2 space-y-2">
                        <p className="text-xs text-lavender-800 leading-relaxed">
                          {card.content}
                        </p>
                        {card.example && (
                          <p className="text-xs text-lavender-700 bg-lavender-50 rounded-xl px-2.5 py-1.5">
                            <strong>例 / Example:</strong> {card.example}
                          </p>
                        )}
                        {card.commonTrap && (
                          <p className="text-[11px] text-rose-700 bg-rose-50/70 rounded-xl px-2.5 py-1.5">
                            ⚠️ <strong>易錯陷阱：</strong> {card.commonTrap}
                          </p>
                        )}
                        {card.scoringKeywords &&
                          card.scoringKeywords.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 pt-1">
                              <span className="text-[10px] font-extrabold text-mint-700">
                                🎯 得分關鍵詞：
                              </span>
                              {card.scoringKeywords.map((kw, i) => (
                                <span
                                  key={i}
                                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-mint-100 text-mint-700"
                                >
                                  {kw}
                                </span>
                              ))}
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
