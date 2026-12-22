import {
  ChineseVoiceMode,
  KnowledgeCardType,
  MistakeRootCause,
  PracticeKind,
  PracticeQuestion,
  SubjectId,
} from "@/types/study";

export interface ExtractedCardDraft {
  cardType: KnowledgeCardType;
  title: string;
  content: string;
  pinyin?: string;
  example?: string;
  commonTrap?: string;
  scoringKeywords?: string[];
  isMustKnow: boolean;
}

export interface ScanExtractionResult {
  mode: "gemini_vision" | "gemini_pro_paste" | "local_demo";
  cards: ExtractedCardDraft[];
  note?: string;
}

export interface ParsedMistakeImport {
  skillTag: string;
  rootCause: MistakeRootCause;
  originalPrompt: string;
  wrongAttempt: string;
  correctAnswer: string;
  pinyin?: string;
  explanation: string;
  customQuestions: PracticeQuestion[];
}

const VALID_CARD_TYPES: KnowledgeCardType[] = [
  "formula",
  "rule",
  "vocab_pinyin",
  "idiom",
  "sentence_pattern",
  "rhetoric",
  "grammar",
  "proofreading_tip",
  "humanities_concept",
  "timeline",
  "science_principle",
  "fair_test_experiment",
  "scoring_keywords",
];

const SUBJECT_GUIDES: Record<SubjectId, string> = {
  english_en_gb:
    "British English (en-GB) for an advanced Hong Kong Primary 4 student. Use British spellings exclusively (e.g., colour, practise/practice, travelled, favourite). Focus on high-level grammar, proofreading traps, tenses, phrasal verbs, and vivid expressions.",
  chinese_zh_hk:
    "Hong Kong Traditional Chinese (繁體中文 / 香港常用字形) for a 普教中 (Putonghua) Primary 4 class. Include Hanyu Pinyin (with tone marks) for key vocabulary, radical/stroke tips for 錯別字 & 形近字, idioms, sentence patterns, and rhetoric.",
  math_zh_hk:
    "Hong Kong Traditional Chinese (繁體中文) Primary 4 Mathematics. Emphasise HK working conventions: 橫式 (horizontal equation), 直式 (vertical working), and 答句連單位 (answer sentence with units), plus common calculation or unit-conversion pitfalls.",
  humanities_zh_hk:
    "Hong Kong Traditional Chinese (繁體中文) Primary Humanities (小學人文, 50% of former 常識). Highlight exact HK exam scoringKeywords (得分關鍵詞), local heritage/community examples, timelines, and civic concepts.",
  science_zh_hk:
    "Hong Kong Traditional Chinese (繁體中文) Primary Science (小學科學, 50% of former 常識). Highlight scientific principles, fair-test variables (改變的變項 / 量度的變項 / 保持不變的變項), common misconceptions, and exact scoringKeywords (得分關鍵詞).",
};

export function buildKnowledgeVaultPrompt(
  subject: SubjectId,
  sourceNotes: string
): string {
  return `You are an expert Hong Kong local primary school tutor.
Please analyse the attached textbook / worksheet photo(s) and extract 2 to 5 concise, high-value study Knowledge Cards.

Subject & Language Standard:
${SUBJECT_GUIDES[subject]}
${sourceNotes.trim() ? `\nExtra Parent Focus Note:\n${sourceNotes.trim()}\n` : ""}
Output ONLY a valid JSON array (inside a \`\`\`json code block) with NO extra commentary. Each object must follow this exact schema:
[
  {
    "cardType": "formula" | "rule" | "vocab_pinyin" | "idiom" | "sentence_pattern" | "rhetoric" | "grammar" | "proofreading_tip" | "humanities_concept" | "timeline" | "science_principle" | "fair_test_experiment" | "scoring_keywords",
    "title": "Concise card title",
    "content": "Clear, child-friendly explanation",
    "pinyin": "Optional Hanyu Pinyin (for Chinese vocab only, otherwise omit)",
    "example": "Concrete example sentence or worked example",
    "commonTrap": "Common exam mistake to watch out for",
    "scoringKeywords": ["關鍵詞1", "關鍵詞2"],
    "isMustKnow": true
  }
]`;
}

export function buildMistakePracticePrompt(
  subject: SubjectId,
  notes: string
): string {
  return `You are an expert Hong Kong local primary school tutor.
Please read the attached homework mistake photo (or note below), diagnose the mistake, and generate 3 fresh ISOMORPHIC similar practice questions (different numbers/sentences, testing the exact same skill/trap) so the 9-year-old student truly masters it.

Subject & Language Standard:
${SUBJECT_GUIDES[subject]}
${notes.trim() ? `\nParent Note / Mistake Context:\n${notes.trim()}\n` : ""}
Output ONLY a valid JSON object (inside a \`\`\`json code block) with this exact schema:
{
  "skillTag": "Short skill name (e.g. 兩位數乘法進位 / 形近字辨析 / Fair Test Variables)",
  "rootCause": "careless" | "forgot_rule" | "concept_unclear",
  "originalPrompt": "The original question or dictation word",
  "wrongAttempt": "What the student wrote wrong",
  "correctAnswer": "The correct answer",
  "pinyin": "Optional Hanyu Pinyin for Chinese words",
  "explanation": "Warm, encouraging 1-2 sentence explanation of the key rule",
  "similarQuestions": [
    {
      "prompt": "Fresh similar question text",
      "subPrompt": "Helpful instruction or context",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "isMultipleChoice": true,
      "answer": "Exact correct answer (must match one option if multiple choice)",
      "scoringKeywords": ["Keyword1", "Keyword2"],
      "hint": "Gentle hint referencing the rule",
      "pinyin": "Optional pinyin",
      "audioText": "Optional text to read aloud for dictation"
    }
  ]
}
Note: For maths calculations or dictation where typing/writing is better, set "isMultipleChoice": false and omit "options".`;
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    return fenceMatch[1].trim();
  }
  const firstBracket = trimmed.indexOf("[");
  const firstBrace = trimmed.indexOf("{");
  if (
    firstBracket !== -1 &&
    (firstBrace === -1 || firstBracket < firstBrace)
  ) {
    const lastBracket = trimmed.lastIndexOf("]");
    if (lastBracket > firstBracket) {
      return trimmed.slice(firstBracket, lastBracket + 1);
    }
  }
  if (firstBrace !== -1) {
    const lastBrace = trimmed.lastIndexOf("}");
    if (lastBrace > firstBrace) {
      return trimmed.slice(firstBrace, lastBrace + 1);
    }
  }
  return trimmed;
}

function fallbackCardType(subject: SubjectId): KnowledgeCardType {
  switch (subject) {
    case "math_zh_hk":
      return "rule";
    case "chinese_zh_hk":
      return "vocab_pinyin";
    case "english_en_gb":
      return "grammar";
    case "humanities_zh_hk":
      return "humanities_concept";
    case "science_zh_hk":
    default:
      return "science_principle";
  }
}

export function parseGeminiCardsResponse(
  rawText: string,
  subject: SubjectId
): { cards: ExtractedCardDraft[]; error?: string } {
  try {
    const jsonStr = extractJsonText(rawText);
    const parsed = JSON.parse(jsonStr);
    const arr = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.cards)
      ? parsed.cards
      : [parsed];

    const cleaned: ExtractedCardDraft[] = arr
      .filter((item: unknown) => item && typeof item === "object")
      .map((item: Record<string, unknown>) => {
        const rawType = String(item.cardType || "");
        const cardType = VALID_CARD_TYPES.includes(rawType as KnowledgeCardType)
          ? (rawType as KnowledgeCardType)
          : fallbackCardType(subject);

        const kw = Array.isArray(item.scoringKeywords)
          ? item.scoringKeywords.map((x) => String(x)).filter(Boolean)
          : undefined;

        return {
          cardType,
          title: String(item.title || "Untitled Knowledge Card").trim(),
          content: String(item.content || "").trim(),
          pinyin: item.pinyin ? String(item.pinyin).trim() : undefined,
          example: item.example ? String(item.example).trim() : undefined,
          commonTrap: item.commonTrap
            ? String(item.commonTrap).trim()
            : undefined,
          scoringKeywords: kw && kw.length > 0 ? kw : undefined,
          isMustKnow:
            typeof item.isMustKnow === "boolean" ? item.isMustKnow : true,
        };
      })
      .filter((c: ExtractedCardDraft) => Boolean(c.title && c.content));

    if (cleaned.length === 0) {
      return {
        cards: [],
        error:
          "Could not find any Knowledge Cards in that text. Make sure you copied Gemini's JSON reply.",
      };
    }

    return { cards: cleaned };
  } catch {
    return {
      cards: [],
      error:
        "Could not read JSON from Gemini's reply. Try copying the JSON code block from Gemini Pro and pasting again.",
    };
  }
}

function defaultPracticeKindForSubject(subject: SubjectId): PracticeKind {
  switch (subject) {
    case "math_zh_hk":
      return "math_calc";
    case "chinese_zh_hk":
      return "chinese_dictation";
    case "english_en_gb":
      return "english_proofread";
    case "science_zh_hk":
      return "science_fair_test";
    case "humanities_zh_hk":
    default:
      return "humanities_concept";
  }
}

export function parseGeminiMistakeResponse(
  rawText: string,
  subject: SubjectId,
  chineseVoice: ChineseVoiceMode
): { data?: ParsedMistakeImport; error?: string } {
  try {
    const jsonStr = extractJsonText(rawText);
    const parsed = JSON.parse(jsonStr);
    const obj = Array.isArray(parsed) ? parsed[0] : parsed;
    if (!obj || typeof obj !== "object") {
      return { error: "Could not find a mistake JSON object in Gemini's reply." };
    }

    const cause =
      obj.rootCause === "careless" ||
      obj.rootCause === "forgot_rule" ||
      obj.rootCause === "concept_unclear"
        ? (obj.rootCause as MistakeRootCause)
        : "forgot_rule";

    const kind = defaultPracticeKindForSubject(subject);
    const rawQs = Array.isArray(obj.similarQuestions) ? obj.similarQuestions : [];
    const customQuestions: PracticeQuestion[] = rawQs
      .filter((q: unknown) => q && typeof q === "object")
      .map((q: Record<string, unknown>, idx: number) => {
        const opts = Array.isArray(q.options)
          ? q.options.map((x) => String(x)).filter(Boolean)
          : undefined;
        const kws = Array.isArray(q.scoringKeywords)
          ? q.scoringKeywords.map((x) => String(x)).filter(Boolean)
          : undefined;
        return {
          id: `pq-gp-${Date.now()}-${idx}`,
          subject,
          kind,
          generationMode: "ai" as const,
          prompt: String(q.prompt || "").trim(),
          subPrompt: q.subPrompt ? String(q.subPrompt).trim() : undefined,
          pinyin: q.pinyin ? String(q.pinyin).trim() : undefined,
          audioText: q.audioText ? String(q.audioText).trim() : undefined,
          audioLang:
            subject === "english_en_gb"
              ? "en-GB"
              : subject === "chinese_zh_hk"
              ? chineseVoice
              : undefined,
          options: opts && opts.length > 0 ? opts : undefined,
          isMultipleChoice:
            typeof q.isMultipleChoice === "boolean"
              ? q.isMultipleChoice && Boolean(opts && opts.length > 0)
              : Boolean(opts && opts.length > 0),
          answer: String(q.answer || "").trim(),
          scoringKeywords: kws && kws.length > 0 ? kws : undefined,
          hint: String(
            q.hint || obj.explanation || "Review the key rule carefully!"
          ).trim(),
        };
      })
      .filter((q: PracticeQuestion) => q.prompt && q.answer);

    return {
      data: {
        skillTag: String(obj.skillTag || "Homework Correction").trim(),
        rootCause: cause,
        originalPrompt: String(obj.originalPrompt || "Logged from Gemini Pro").trim(),
        wrongAttempt: String(obj.wrongAttempt || "Incorrect attempt").trim(),
        correctAnswer: String(obj.correctAnswer || "").trim(),
        pinyin: obj.pinyin ? String(obj.pinyin).trim() : undefined,
        explanation: String(
          obj.explanation || "Review the rule carefully and try similar practice!"
        ).trim(),
        customQuestions,
      },
    };
  } catch {
    return {
      error:
        "Could not read JSON from Gemini's reply. Make sure you copied the JSON block from Gemini Pro.",
    };
  }
}

function getDemoExtraction(
  subject: SubjectId,
  sourceNotes: string
): ExtractedCardDraft[] {
  const noteHint = sourceNotes.trim()
    ? `（摘自教材筆記：${sourceNotes.trim().slice(0, 48)}）`
    : "";

  switch (subject) {
    case "math_zh_hk":
      return [
        {
          cardType: "formula",
          title: `分數加減法：通分與約至最簡分數 ${noteHint}`.trim(),
          content:
            "計算同分母分數加減時，分母不變，分子相加減；最後答案必須約簡至最簡分數，假分數按老師要求化為帶分數。",
          example: "3/8 + 1/8 = 4/8 = 1/2",
          commonTrap: "把分母也一起相加（誤把 3/8 + 1/8 算成 4/16），或忘記約簡。",
          scoringKeywords: ["分母不變", "分子相加減", "約簡至最簡分數"],
          isMustKnow: true,
        },
        {
          cardType: "rule",
          title: "香港數學應用題滿分三步曲",
          content:
            "每道應用題必須寫齊三部分：（1）橫式列式、（2）直式或草稿計算、（3）完整答句連正確單位。",
          example: "答：還餘 155 厘米絲帶。",
          scoringKeywords: ["橫式", "直式", "答句連單位"],
          isMustKnow: true,
        },
      ];
    case "chinese_zh_hk":
      return [
        {
          cardType: "vocab_pinyin",
          title: `普教中重點詞語：興高采烈 ${noteHint}`.trim(),
          pinyin: "xìng gāo cǎi liè",
          content:
            "形容興致高昂、情緒非常熱烈。「采」字沒有三撇，代表神采飛揚。",
          example: "同學們興高采烈地踏上郊遊巴士，迎接期待已久的科學館之旅。",
          commonTrap: "錯把「采」寫成「彩」。",
          scoringKeywords: ["興高采烈", "沒有三撇"],
          isMustKnow: true,
        },
        {
          cardType: "sentence_pattern",
          title: "重點關聯句式：不但……而且……",
          content:
            "遞進複句，後一部分的意思比前一部分更進一步。書寫時須配合正確標點符號。",
          example: "這本繪本不但插畫精美，而且蘊含深刻的友誼道理。",
          scoringKeywords: ["遞進關係", "不但", "而且"],
          isMustKnow: false,
        },
      ];
    case "english_en_gb":
      return [
        {
          cardType: "proofreading_tip",
          title: `British English Proofreading: Present Perfect vs Past Simple ${noteHint}`.trim(),
          content:
            "Use the Past Simple with finished time markers ('yesterday', 'last week', 'in 2024'). Use the Present Perfect ('has/have + past participle') with 'since', 'for', 'already', 'yet', or life experiences.",
          example:
            "She has lived in Hong Kong since 2018. / She visited Edinburgh last summer.",
          commonTrap:
            "Writing 'I have seen her yesterday' instead of 'I saw her yesterday'.",
          scoringKeywords: ["finished time marker", "since/for", "past participle"],
          isMustKnow: true,
        },
        {
          cardType: "grammar",
          title: "High-Level Expressions & British Vocabulary",
          content:
            "Enrich compositions with vivid British expressions: 'over the moon' (delighted), 'pitch-black' (very dark), 'autumn', 'favourite', 'programme', 'queue'.",
          example:
            "She was over the moon when she spotted her favourite author at the bookshop.",
          isMustKnow: false,
        },
      ];
    case "humanities_zh_hk":
      return [
        {
          cardType: "humanities_concept",
          title: `香港社區發展與環保生活 ${noteHint}`.trim(),
          content:
            "實踐「減廢四用原則」（減少使用、物盡其用、循環再造、替代使用），有助減輕香港堆填區壓力，建立可持續發展社區。",
          example: "自備水樽與環保袋、把紙張、塑膠和金屬分類投入三色回收桶。",
          commonTrap:
            "回答簡答題時只寫「不要亂拋垃圾」，未寫出核心概念「減輕堆填區壓力」或「可持續發展」。",
          scoringKeywords: ["減廢", "循環再造", "減輕堆填區壓力", "可持續發展"],
          isMustKnow: true,
        },
        {
          cardType: "scoring_keywords",
          title: "人文簡答題得分關鍵詞整理",
          content:
            "作答香港人文情境題時，採用「立場／行為 ＋ 原因（配合關鍵詞）」結構，確保答案具體清晰。",
          scoringKeywords: ["公民責任", "互相尊重", "文化保育", "可持續發展"],
          isMustKnow: true,
        },
      ];
    case "science_zh_hk":
    default:
      return [
        {
          cardType: "fair_test_experiment",
          title: `科學探究：水蒸發速度的公平測試 ${noteHint}`.trim(),
          content:
            "探究「風速對水蒸發速度的影響」時，只改變風速（有風扇 vs 無風扇），水的溫度、水量及容器開口面積必須全部保持不變。",
          example: "結論：在相同溫度下，空氣流動越快（風速越大），水蒸發得越快。",
          commonTrap: "忘記把兩個容器放在同一溫度的地方，導致測試不公平。",
          scoringKeywords: [
            "改變的變項：風速",
            "保持不變：水量與溫度",
            "空氣流動越快蒸發越快",
          ],
          isMustKnow: true,
        },
        {
          cardType: "science_principle",
          title: "水的三態變化與吸熱／放熱",
          content:
            "水受熱時會由液態蒸發或沸騰成氣態（水蒸氣）；水蒸氣遇冷放熱會凝結成小水滴。冰受熱熔化成水，水遇冷凝固成冰。",
          commonTrap: "把「水蒸氣」（無色透明看不見）與「白煙／小水滴」混淆。",
          scoringKeywords: ["受熱蒸發", "遇冷凝結", "水蒸氣無色透明"],
          isMustKnow: true,
        },
      ];
  }
}

export async function extractKnowledgeFromScan(params: {
  subject: SubjectId;
  imageBase64?: string;
  mimeType?: string;
  sourceNotes: string;
  geminiApiKey?: string;
}): Promise<ScanExtractionResult> {
  const {
    subject,
    imageBase64,
    mimeType = "image/jpeg",
    sourceNotes,
    geminiApiKey,
  } = params;
  const trimmedKey = geminiApiKey?.trim();

  if (
    trimmedKey &&
    imageBase64 &&
    typeof navigator !== "undefined" &&
    navigator.onLine
  ) {
    try {
      const prompt = buildKnowledgeVaultPrompt(subject, sourceNotes);
      const pureBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          trimmedKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inline_data: {
                      mime_type: mimeType,
                      data: pureBase64,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = parseGeminiCardsResponse(rawText, subject);
          if (parsed.cards.length > 0) {
            return {
              mode: "gemini_vision",
              cards: parsed.cards,
            };
          }
        }
      }
      return {
        mode: "local_demo",
        cards: getDemoExtraction(subject, sourceNotes),
        note: "Could not reach API — showing built-in HK Curriculum Demo extraction instead.",
      };
    } catch {
      return {
        mode: "local_demo",
        cards: getDemoExtraction(subject, sourceNotes),
        note: "Offline or API error — showing built-in HK Curriculum Demo extraction instead.",
      };
    }
  }

  return {
    mode: "local_demo",
    cards: getDemoExtraction(subject, sourceNotes),
  };
}
