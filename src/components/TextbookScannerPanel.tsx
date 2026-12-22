"use client";

import React, { useState } from "react";
import {
  Camera,
  Check,
  ClipboardCopy,
  ClipboardPaste,
  ExternalLink,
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
import {
  buildKnowledgeVaultPrompt,
  extractKnowledgeFromScan,
  parseGeminiCardsResponse,
} from "@/lib/scanner";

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

  // Gemini Pro Bridge state
  const [promptCopied, setPromptCopied] = useState(false);
  const [geminiReplyText, setGeminiReplyText] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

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

  async function handleCopyPrompt() {
    const prompt = buildKnowledgeVaultPrompt(subject, sourceNotes);
    try {
      await navigator.clipboard.writeText(prompt);
      setPromptCopied(true);
      setTimeout(() => setPromptCopied(false), 3000);
    } catch {
      // Fallback copy via temporary textarea for older iPadOS WebViews
      const ta = document.createElement("textarea");
      ta.value = prompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setPromptCopied(true);
      setTimeout(() => setPromptCopied(false), 3000);
    }
  }

  async function handlePasteFromClipboard() {
    setParseError(null);
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setGeminiReplyText(text);
      }
    } catch {
      setParseError(
        "Tap inside the box below and choose Paste manually (iPadOS may require tapping the text box)."
      );
    }
  }

  function handleParseGeminiReply() {
    setParseError(null);
    setSavedBanner(false);
    if (!geminiReplyText.trim()) {
      setParseError("Paste Gemini Pro's reply first, then tap Parse.");
      return;
    }
    const { cards, error } = parseGeminiCardsResponse(geminiReplyText, subject);
    if (error || cards.length === 0) {
      setParseError(error || "Could not parse cards from that text.");
      return;
    }
    setExtractMode("gemini_pro_paste");
    setDrafts(
      cards.map((c, idx) => ({
        ...c,
        id: `draft-gp-${Date.now()}-${idx}`,
      }))
    );
    setGeminiReplyText("");
  }

  async function handleExtractDemoOrApi() {
    setIsExtracting(true);
    setSavedBanner(false);
    setParseError(null);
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

    if (
      selectedUnitId === "__new__" ||
      !unitsForSubject.some((u) => u.id === selectedUnitId)
    ) {
      targetUnitId = `unit-${Date.now()}`;
      newUnit = {
        id: targetUnitId,
        subject,
        term: subject === "english_en_gb" ? "P4 Term 2" : "P4 下學期",
        title: newUnitTitle.trim() || `${sourceLabel} (${today})`,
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
            Use your existing <strong>Gemini Pro</strong> access (no API key required!) to turn any HK textbook page, 默書詞表, or 人文/科學 worksheet into structured Knowledge Cards saved strictly on this iPad.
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
                const firstUnit = state.units.find(
                  (u) => u.subject === nextSub
                );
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

        <div>
          <label className="block text-xs font-bold text-lavender-800 mb-1">
            Optional Focus Note (Included in Prompt)
          </label>
          <input
            type="text"
            value={sourceNotes}
            onChange={(e) => setSourceNotes(e.target.value)}
            placeholder="e.g. Focus on fair-test variables & teacher's highlighted 得分關鍵詞..."
            className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs text-lavender-900 focus:outline-none focus:border-lavender-500"
          />
        </div>

        {/* PRIMARY WORKFLOW: Gemini Pro 2-Tap Bridge */}
        <div className="rounded-2xl bg-gradient-to-br from-lavender-50 via-white to-blossom-50 border-2 border-lavender-300 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-lavender-600 text-white">
                Recommended · Zero API Key · 100% Private
              </span>
              <h4 className="text-sm font-extrabold text-lavender-900 mt-1">
                ✨ Gemini Pro 2-Tap Bridge
              </h4>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold shadow-sm transition"
              >
                {promptCopied ? (
                  <>
                    <Check className="w-4 h-4" /> Prompt Copied!
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="w-4 h-4" /> 📋 Copy HK Prompt
                  </>
                )}
              </button>

              <a
                href="https://gemini.google.com/app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-lavender-50 text-lavender-800 border border-lavender-300 text-xs font-extrabold transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Gemini Pro
              </a>
            </div>
          </div>

          <ol className="text-[11px] text-lavender-700 space-y-0.5 list-decimal list-inside">
            <li>
              Tap <strong>📋 Copy HK Prompt</strong>, then open{" "}
              <strong>Gemini Pro</strong> (app or Split View on iPad).
            </li>
            <li>
              Attach a photo of the textbook/worksheet page, <strong>Paste</strong>{" "}
              the prompt, send, and copy Gemini&apos;s reply.
            </li>
            <li>
              Paste Gemini&apos;s reply below and tap{" "}
              <strong>Parse into Knowledge Cards</strong>.
            </li>
          </ol>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-lavender-800">
                Paste Gemini Pro Reply Here:
              </label>
              <button
                type="button"
                onClick={handlePasteFromClipboard}
                className="inline-flex items-center gap-1 text-[11px] font-extrabold text-lavender-700 hover:text-lavender-900 bg-lavender-100 hover:bg-lavender-200 px-2.5 py-1 rounded-lg"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Paste from Clipboard
              </button>
            </div>
            <textarea
              rows={4}
              value={geminiReplyText}
              onChange={(e) => {
                setGeminiReplyText(e.target.value);
                setParseError(null);
              }}
              placeholder="Paste the JSON reply from Gemini Pro here (markdown ```json blocks are handled automatically)..."
              className="w-full rounded-xl border border-lavender-200 bg-white px-3 py-2 text-xs font-mono text-lavender-900 focus:outline-none focus:border-lavender-500"
            />
            {parseError && (
              <p className="text-xs font-bold text-rose-600">{parseError}</p>
            )}
            <button
              type="button"
              onClick={handleParseGeminiReply}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-blossom-500 hover:bg-pink-600 text-white text-xs font-extrabold shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              Parse into Knowledge Cards
            </button>
          </div>
        </div>

        {/* Optional Photo Attachment + Demo Extractor */}
        <div className="pt-2 border-t border-lavender-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="cursor-pointer inline-flex items-center gap-2 text-xs font-bold text-lavender-700 hover:text-lavender-900 bg-lavender-50 hover:bg-lavender-100 border border-lavender-200 px-3.5 py-2 rounded-xl">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <Upload className="w-4 h-4 text-lavender-600" />
            {previewUrl
              ? "Page thumbnail attached (tap to replace)"
              : "Optional: Attach Page Photo Thumbnail"}
          </label>

          <button
            type="button"
            onClick={handleExtractDemoOrApi}
            disabled={isExtracting}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-lavender-50 text-lavender-700 border border-lavender-200 text-xs font-bold disabled:opacity-60"
          >
            {isExtracting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Extracting...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                {state.settings.geminiApiKey && previewUrl
                  ? "Direct API Extract"
                  : "Preview Sample HK Cards"}
              </>
            )}
          </button>
        </div>

        {previewUrl && (
          <img
            src={previewUrl}
            alt="Attached page thumbnail"
            className="max-h-32 rounded-xl object-contain border border-lavender-200"
          />
        )}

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
                Source:{" "}
                {extractMode === "gemini_pro_paste"
                  ? "Imported from Gemini Pro ✨"
                  : extractMode === "gemini_vision"
                  ? "Direct Gemini Vision OCR"
                  : "Built-in HK Curriculum Sample Extractor"}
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
                {d.example && (
                  <p className="text-[11px] text-lavender-700 bg-lavender-50 rounded-lg px-2.5 py-1">
                    <strong>例 / Example:</strong> {d.example}
                  </p>
                )}
                {d.commonTrap && (
                  <p className="text-[11px] text-rose-700">
                    ⚠️ <strong>易錯陷阱：</strong> {d.commonTrap}
                  </p>
                )}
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
