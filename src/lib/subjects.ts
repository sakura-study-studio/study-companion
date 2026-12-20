import { SubjectId, KnowledgeCardType } from "@/types/study";

export interface SubjectMeta {
  id: SubjectId;
  label: string;
  shortLabel: string;
  nativeLabel: string;
  emoji: string;
  badgeClass: string;
  softBgClass: string;
  borderClass: string;
  accentHex: string;
  languageNote: string;
}

export const SUBJECTS: Record<SubjectId, SubjectMeta> = {
  english_en_gb: {
    id: "english_en_gb",
    label: "English (UK)",
    shortLabel: "English",
    nativeLabel: "British English",
    emoji: "🇬🇧",
    badgeClass: "bg-lavender-100 text-lavender-800 border-lavender-200",
    softBgClass: "bg-lavender-50",
    borderClass: "border-lavender-200",
    accentHex: "#7E4BD9",
    languageNote: "British English · High Mastery",
  },
  chinese_zh_hk: {
    id: "chinese_zh_hk",
    label: "Chinese (中文)",
    shortLabel: "中文",
    nativeLabel: "繁體中文 · 普教中",
    emoji: "🏮",
    badgeClass: "bg-blossom-100 text-pink-800 border-blossom-200",
    softBgClass: "bg-blossom-50",
    borderClass: "border-blossom-200",
    accentHex: "#E05297",
    languageNote: "Traditional Chinese · Putonghua (普教中)",
  },
  math_zh_hk: {
    id: "math_zh_hk",
    label: "Maths (數學)",
    shortLabel: "數學",
    nativeLabel: "繁體中文 · 數學",
    emoji: "📐",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    softBgClass: "bg-indigo-50/70",
    borderClass: "border-indigo-200",
    accentHex: "#5B5CE6",
    languageNote: "Traditional Chinese · 橫式／直式／答句",
  },
  humanities_zh_hk: {
    id: "humanities_zh_hk",
    label: "Humanities (人文 50%)",
    shortLabel: "人文",
    nativeLabel: "小學人文 · 繁體",
    emoji: "🌏",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-200",
    softBgClass: "bg-amber-50/70",
    borderClass: "border-amber-200",
    accentHex: "#D98A1F",
    languageNote: "Traditional Chinese · 50% of former 常識",
  },
  science_zh_hk: {
    id: "science_zh_hk",
    label: "Science (科學 50%)",
    shortLabel: "科學",
    nativeLabel: "小學科學 · 繁體",
    emoji: "🔬",
    badgeClass: "bg-mint-100 text-mint-700 border-mint-200",
    softBgClass: "bg-mint-50",
    borderClass: "border-mint-200",
    accentHex: "#2E9E72",
    languageNote: "Traditional Chinese · 50% of former 常識",
  },
};

export const SUBJECT_LIST: SubjectMeta[] = [
  SUBJECTS.english_en_gb,
  SUBJECTS.chinese_zh_hk,
  SUBJECTS.math_zh_hk,
  SUBJECTS.humanities_zh_hk,
  SUBJECTS.science_zh_hk,
];

export const CARD_TYPE_LABELS: Record<KnowledgeCardType, string> = {
  formula: "核心公式 · Formula",
  rule: "運算規則 · Rule",
  vocab_pinyin: "重點詞語 · Vocab & Pinyin",
  idiom: "成語 · Idiom",
  sentence_pattern: "重點句式 · Sentence Pattern",
  rhetoric: "修辭手法 · Rhetoric",
  grammar: "Grammar Rule",
  proofreading_tip: "Proofreading Tip",
  humanities_concept: "人文概念 · Concept",
  timeline: "歷史時序 · Timeline",
  science_principle: "科學原理 · Principle",
  fair_test_experiment: "公平測試 · Fair Test",
  scoring_keywords: "得分關鍵詞 · Key Terms",
};
