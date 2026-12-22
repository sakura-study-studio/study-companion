export type SubjectId =
  | "english_en_gb"
  | "chinese_zh_hk"
  | "math_zh_hk"
  | "humanities_zh_hk"
  | "science_zh_hk";

export type ChineseVoiceMode = "zh-CN" | "zh-HK";

export type TaskStatus = "todo" | "in_progress" | "done" | "verified";
export type ChildFeeling = "easy" | "tricky" | "need_help";

export interface RoutineTemplate {
  id: string;
  title: string;
  subject: SubjectId;
  estimatedMinutes: number;
  daysOfWeek: number[]; // 1=Mon ... 7=Sun
  isActive: boolean;
  subtitle?: string;
}

export interface DailyTask {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  subtitle?: string;
  subject: SubjectId;
  estimatedMinutes: number;
  status: TaskStatus;
  childFeeling?: ChildFeeling;
  linkedBookId?: string;
  linkedExamId?: string;
  linkedUnitId?: string;
  isMistakeWorkout?: boolean;
  isDictation?: boolean;
  starClaimed?: boolean;
  orderIndex: number;
}

export type KnowledgeCardType =
  | "formula"
  | "rule"
  | "vocab_pinyin"
  | "idiom"
  | "sentence_pattern"
  | "rhetoric"
  | "grammar"
  | "proofreading_tip"
  | "humanities_concept"
  | "timeline"
  | "science_principle"
  | "fair_test_experiment"
  | "scoring_keywords";

export interface KnowledgeUnit {
  id: string;
  subject: SubjectId;
  term: string;
  title: string;
  sourceLabel?: string;
  scannedPageCount?: number;
}

export interface KnowledgeCard {
  id: string;
  unitId: string;
  subject: SubjectId;
  cardType: KnowledgeCardType;
  title: string;
  content: string;
  pinyin?: string;
  example?: string;
  commonTrap?: string;
  scoringKeywords?: string[];
  isMustKnow: boolean;
  isParentApproved: boolean;
  sourcePreviewUrl?: string;
  createdAt: string;
}

export type MistakeRootCause = "careless" | "forgot_rule" | "concept_unclear";
export type MistakeStatus = "practicing" | "mastered";

export type PracticeKind =
  | "math_calc"
  | "math_word"
  | "chinese_dictation"
  | "chinese_typo"
  | "chinese_homophone"
  | "english_proofread"
  | "english_spelling"
  | "english_grammar"
  | "humanities_concept"
  | "science_fair_test"
  | "science_concept";

export interface MistakeItem {
  id: string;
  subject: SubjectId;
  skillTag: string;
  practiceKind: PracticeKind;
  rootCause: MistakeRootCause;
  originalPrompt: string;
  wrongAttempt: string;
  correctAnswer: string;
  pinyin?: string;
  explanation: string;
  linkedCardId?: string;
  linkedTaskId?: string;
  photoUrl?: string;
  customQuestions?: PracticeQuestion[];
  status: MistakeStatus;
  passCount: number; // >= 2 graduates to mastered
  targetPasses: number;
  nextReviewDate: string;
  createdAt: string;
  masteredAt?: string;
}

export interface PracticeQuestion {
  id: string;
  mistakeId?: string;
  subject: SubjectId;
  kind: PracticeKind;
  generationMode: "deterministic" | "curriculum" | "ai";
  prompt: string;
  subPrompt?: string;
  pinyin?: string;
  audioText?: string;
  audioLang?: "zh-CN" | "zh-HK" | "en-GB";
  options?: string[];
  answer: string;
  scoringKeywords?: string[];
  hint: string;
  isMultipleChoice?: boolean;
  userAnswer?: string;
  isCorrect?: boolean;
}

export interface PraiseNote {
  id: string;
  from: string;
  title: string;
  message: string;
  sticker: string;
  starsAwarded: number;
  createdAt: string;
  isOpened: boolean;
}

export type BookStatus = "reading" | "recommended" | "finished";

export interface BookItem {
  id: string;
  title: string;
  author: string;
  language: "en-GB" | "zh-HK";
  genre: string;
  coverColour: string;
  coverEmoji: string;
  status: BookStatus;
  teaser: string;
  progressPercent: number;
  rating?: number;
  moodTags?: string[];
  memoryNote?: string;
  favouriteWord?: string;
  finishedAt?: string;
}

export interface RevisionMaterial {
  id: string;
  title: string;
  subject: SubjectId;
  type: "pdf" | "notes" | "worksheet" | "audio" | "link";
  summary: string;
  isReviewed: boolean;
}

export interface ExamItem {
  id: string;
  title: string;
  examDate: string; // YYYY-MM-DD
  subjects: SubjectId[];
  linkedUnitIds: string[];
  notes: string;
  materials: RevisionMaterial[];
  completedSteps: number;
  totalSteps: number;
  humanitiesReadyPct?: number; // 50/50 split tracking
  scienceReadyPct?: number;
}

export interface RewardGoal {
  id: string;
  title: string;
  emoji: string;
  starsRequired: number;
  isRedeemed: boolean;
  redeemedAt?: string;
}

export interface AppSettings {
  childName: string;
  parentPin: string;
  chineseVoiceDefault: ChineseVoiceMode; // zh-CN (普教中) default
  showPinyinByDefault: boolean;
  gridStyle: "jiugongge" | "tianzige";
  geminiApiKey?: string; // Stored strictly locally on-device for direct Vision OCR
}

export interface AppState {
  settings: AppSettings;
  stars: number;
  effortDates: string[]; // YYYY-MM-DD
  templates: RoutineTemplate[];
  tasks: DailyTask[];
  units: KnowledgeUnit[];
  knowledgeCards: KnowledgeCard[];
  mistakes: MistakeItem[];
  praiseNotes: PraiseNote[];
  books: BookItem[];
  exams: ExamItem[];
  rewards: RewardGoal[];
}
