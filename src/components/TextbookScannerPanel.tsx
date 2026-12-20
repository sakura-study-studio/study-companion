"use client";

import React, { useState } from "react";
import {
  Camera,
  Check,
  Loader2,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import {
  AppState,
  KnowledgeCard,
  KnowledgeCardType,
  KnowledgeUnit,
  SubjectId,
} from "@/types/study";
import { CARD_TYPE_LABELS, SUBJECT_LIST } from "@/lib/subjects";
import { getTodayIso } from "@/lib/seedData";
import { extractKnowledgeFromScan } from "@/lib/scanner";

interface DraftCard {
  id: string;
  cardType: KnowledgeCardType;
  title: string;
  content: string;
  pinyin?: string;
  example?: string;
  commonTrap?: string;
  scoringKeywords?: string[];
  isMustKnow: boolean;
}

interface TextbookScannerPanelProps {
  state: AppState;
  onSaveScannedCards: (
    newUnit: KnowledgeUnit | null,
    unitId: string,
    cards: KnowledgeCard[]
  ) => void;
}

export function TextbookScannerPanel({
  state,
  onSaveScannedCards,
}: TextbookScannerPanelProps) {
  const [subject, setSubject] = useState<SubjectId>("science_zh_hk");
  const [selectedUnitId, setSelectedUnitId] = useState<string>("__new__");
  const [newUnitTitle, setNewUnitTitle] = useState("");
  const [sourceLabel, setSourceLabel] = useState("School Textbook / Worksheet");
  const [sourceNotes, setSourceNotes] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractMode, setExtractMode] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<DraftCard[]>([]);
  const [savedBanner, setSavedBanner] = useState(false);

  const unitsForSubject = state.units.filter((u) => u.subject === subject);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMimeType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(String(reader.result));
    };
    reader.readAsDataURL(file);
  }

  async function handleExtract() {
    setIsExtracting(true);
    setSavedBanner(false);
    try {
      const data = await extractKnowledgeFromScan({
        subject,
        imageBase64: previewUrl || undefined,
        mimeType,
        sourceNotes,
        geminiApiKey: state.settings.geminiApiKey,
      });
      if (Array.isArray(data.cards)) {
        setExtractMode(data.mode || "local_demo");
        setDrafts(
          data.cards.map((c, idx) => ({
            ...c,
            id: `draft-${Date.now()}-${idx}`,
          }))
        );
      }
    } finally {
      setIsExtracting(false);
    }
  }

  function updateDraft(id: string, patch: Partial<DraftCard>) {
    setDrafts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...patch } : d))
    );
  }

  function removeDraft(id: string) {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
  }

  function handleApproveAll() {
    if (drafts.length === 0) return;
    const today = getTodayIso();
    let targetUnitId = selectedUnitId;
    let newUnit: KnowledgeUnit | null = null;

    if (selectedUnitId === "__new__" || !unitsForSubject.some((u) => u.id === selectedUnitId)) {
      targetUnitId = `unit-${Date.now()}`;
      newUnit = {
        id: targetUnitId,
        subject,
        term: subject === "english_en_gb" ? "P4 Term 2" : "P4 下學期",
        title:
          newUnitTitle.trim() ||
          `${sourceLabel} (${today})`,
        sourceLabel,
        scannedPageCount: previewUrl ? 1 : 2,
      };
    }

    const finalCards: KnowledgeCard[] = drafts.map((d, idx) => ({
      id: `kc-${Date.now()}-${idx}`,
      unitId: targetUnitId,
      subject,
      cardType: d.cardType,
      title: d.title,
      content: d.content,
      pinyin: d.pinyin,
      example: d.example,
      commonTrap: d.commonTrap,
      scoringKeywords: d.scoringKeywords,
      isMustKnow: d.isMustKnow,
      isParentApproved: true,
      sourcePreviewUrl: previewUrl || undefined,
      createdAt: today,
    }));

    onSaveScannedCards(newUnit, targetUnitId, finalCards);
    setDrafts([]);
    setPreviewUrl(null);
    setNewUnitTitle("");
    setSourceNotes("");
    setSavedBanner(true);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-card space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-lavender-900 flex items-center gap-2">
            <Camera className="w-5 h-5 text-lavender-600" />
            Scan Textbook & Training Material → Knowledge Vault
          </h3>
          <p className="text-xs text-lavender-600 mt-1">
            Snap a photo of any HK textbook page, 默書詞表, 人文/科學 worksheet, or English grammar note. Extracted Knowledge Cards accumulate in her personal study brain and power hints, practice drills, and exam cheat sheets.
          </p>
        </div>

        {/* Subject & Unit picker */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-lavender-800 mb-1">
              Subject
            </label>
            <select
              value={subject}
              onChange={(e) => {
                const nextSub = e.target.value as SubjectId;
                setSubject(nextSub);
                const firstUnit = state.units.find((u) => u.subject === nextSub);
                setSelectedUnitId(firstUnit ? firstUnit.id : "__new__");
              }}
              className="w-full rounded-xl border border-lavender-200 bg-lavender-50/40 px-3 py-2 text-xs font-bold text-lavender-900"
            >
              {SUBJECT_LIST.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.emoji} {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-lavender-800 mb-1">
              Save into Unit / Chapter
            </label>
            <select
              value={selectedUnitId}
              onChange={(e) => setSelectedUnitId(e.target.value)}
              className="w-full rounded-xl border border-lavender-200 bg-lavender-50/40 px-3 py-2 text-xs font-bold text-lavender-900"
            >
              {unitsForSubject.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.title}
                </option>
              ))}
              <option value="__new__">+ Create New Unit / Chapter</option>
            </select>
          </div>
        </div>

        {selectedUnitId === "__new__" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={newUnitTitle}
              onChange={(e) => setNewUnitTitle(e.target.value)}
              placeholder="New Unit Title (e.g. 科學第 3 課：水的三態變化)"
              className="rounded-xl border border-lavender-200 px-3 py-2 text-xs font-semibold text-lavender-900"
            />
            <input
              type="text"
              value={sourceLabel}
              onChange={(e) => setSourceLabel(e.target.value)}
              placeholder="Source (e.g. 小學科學 4下課本 p.18-20)"
              className="rounded-xl border border-lavender-200 px-3 py-2 text-xs font-semibold text-lavender-900"
            />
          </div>
        )}

        {/* Photo Upload Dropzone */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <label className="md:col-span-6 cursor-pointer rounded-2xl border-2 border-dashed border-lavender-300 hover:border-lavender-500 bg-lavender-50/50 p-5 text-center transition block">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            {previewUrl ? (
              <div className="space-y-2">
                <img
                  src={previewUrl}
                  alt="Scanned page preview"
                  className="max-h-40 mx-auto rounded-xl object-contain border border-lavender-200"
                />
                <p className="text-xs font-bold text-lavender-700">
                  Page attached — tap to replace photo
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Upload className="w-7 h-7 text-lavender-500 mx-auto" />
                <p className="text-xs font-extrabold text-lavender-900">
                  Snap Photo or Upload Textbook Page
                </p>
                <p className="text-[11px] text-lavender-500">
                  Supports Traditional Chinese, Maths, 人文/科學 diagrams & UK English (or run Demo Extract below!)
                </p>
              </div>
            )}
          </label>

          <div className="md:col-span-6 space-y-2.5">
            <label className="block text-xs font-bold text-lavender-800">
              Optional Focus Note for Extraction
            </label>
            <textarea
              rows={3}
              value={sourceNotes}
              onChange={(e) => setSourceNotes(e.target.value)}
              placeholder="e.g. Focus on the fair test variables & exact scoring keywords highlighted by teacher..."
              className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs text-lavender-900 focus:outline-none focus:border-lavender-500"
            />
            <button
              onClick={handleExtract}
              disabled={isExtracting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold shadow-sm disabled:opacity-60"
            >
              {isExtracting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Extracting Knowledge Cards...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {previewUrl
                    ? "Extract Knowledge from Scanned Page"
                    : "Preview Smart HK Knowledge Extraction"}
                </>
              )}
            </button>
          </div>
        </div>

        {savedBanner && (
          <div className="rounded-2xl bg-mint-50 border border-mint-200 px-4 py-3 text-xs font-bold text-mint-700">
            ✅ Saved to {state.settings.childName}&apos;s Knowledge Vault! She can now revise them in Self-Quiz Mode and they&apos;ll appear in Exam Cheat Sheets.
          </div>
        )}
      </div>

      {/* Parent 10-Second Review Queue */}
      {drafts.length > 0 && (
        <div className="rounded-3xl bg-lavender-50/70 border-2 border-lavender-300 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-extrabold text-sm text-lavender-900">
                Review Extracted Knowledge Cards ({drafts.length})
              </h4>
              <p className="text-[11px] text-lavender-600">
                Mode:{" "}
                {extractMode === "gemini_vision"
                  ? "Live Gemini Vision OCR (Direct from this iPad)"
                  : "Built-in HK Curriculum Demo Extractor (Add your Gemini API key in Parent Hub → Settings for live photo OCR)"}
              </p>
            </div>
            <button
              onClick={handleApproveAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-mint-500 hover:bg-mint-700 text-white text-xs font-extrabold shadow-sm"
            >
              <Check className="w-4 h-4" />
              Approve & Save All to Vault
            </button>
          </div>

          <div className="space-y-3">
            {drafts.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl bg-white border border-lavender-200 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-lavender-700 bg-lavender-50 px-2.5 py-0.5 rounded-full">
                    {CARD_TYPE_LABELS[d.cardType]}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        updateDraft(d.id, { isMustKnow: !d.isMustKnow })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                        d.isMustKnow
                          ? "bg-amber-100 text-amber-900 border-amber-300"
                          : "bg-lavender-50 text-lavender-600 border-lavender-200"
                      }`}
                    >
                      <Star className="w-3 h-3" />
                      {d.isMustKnow ? "重點 Must-Know" : "Mark Must-Know"}
                    </button>
                    <button
                      onClick={() => removeDraft(d.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                      title="Discard card"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={d.title}
                  onChange={(e) => updateDraft(d.id, { title: e.target.value })}
                  className="w-full rounded-xl border border-lavender-200 px-3 py-1.5 text-sm font-extrabold text-lavender-900"
                />
                <textarea
                  rows={2}
                  value={d.content}
                  onChange={(e) =>
                    updateDraft(d.id, { content: e.target.value })
                  }
                  className="w-full rounded-xl border border-lavender-200 px-3 py-1.5 text-xs text-lavender-800"
                />
                {d.scoringKeywords && d.scoringKeywords.length > 0 && (
                  <p className="text-[11px] text-mint-700 font-bold">
                    🎯 得分關鍵詞：{d.scoringKeywords.join(" · ")}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
