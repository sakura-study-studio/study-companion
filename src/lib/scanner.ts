import { KnowledgeCardType, SubjectId } from "@/types/study";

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
  mode: "gemini_vision" | "local_demo";
  cards: ExtractedCardDraft[];
  note?: string;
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
          commonTrap: "Writing 'I have seen her yesterday' instead of 'I saw her yesterday'.",
          scoringKeywords: ["finished time marker", "since/for", "past participle"],
          isMustKnow: true,
        },
        {
          cardType: "grammar",
          title: "High-Level Expressions & British Vocabulary",
          content:
            "Enrich compositions with vivid British expressions: 'over the moon' (delighted), 'pitch-black' (very dark), 'autumn', 'favourite', 'programme', 'queue'.",
          example:
            "Evelyn was over the moon when she spotted her favourite author at the bookshop.",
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
  const { subject, imageBase64, mimeType = "image/jpeg", sourceNotes, geminiApiKey } = params;
  const trimmedKey = geminiApiKey?.trim();

  if (trimmedKey && imageBase64 && typeof navigator !== "undefined" && navigator.onLine) {
    try {
      const subjectGuide: Record<SubjectId, string> = {
        english_en_gb:
          "British English (en-GB) for an advanced Hong Kong Primary 4 student. Use British spellings exclusively.",
        chinese_zh_hk:
          "Hong Kong Traditional Chinese (繁體中文) for a 普教中 (Putonghua) Primary 4 class. Include Hanyu Pinyin for key vocabulary.",
        math_zh_hk:
          "Hong Kong Traditional Chinese (繁體中文) primary mathematics, highlighting 橫式, 直式, and 答句連單位 conventions.",
        humanities_zh_hk:
          "Hong Kong Traditional Chinese (繁體中文) Primary Humanities (小學人文, 50% of former 常識). Highlight exact scoringKeywords (得分關鍵詞).",
        science_zh_hk:
          "Hong Kong Traditional Chinese (繁體中文) Primary Science (小學科學, 50% of former 常識). Highlight fair-test variables (改變/量度/保持不變的變項) and scoringKeywords.",
      };

      const prompt = `You are an expert Hong Kong primary school study assistant.
Extract 2 to 4 concise, high-value study Knowledge Cards from this scanned textbook/training page for subject: ${subjectGuide[subject]}.
Extra parent notes: ${sourceNotes || "None"}.
Return ONLY a valid JSON array of objects with keys:
- cardType: one of "formula"|"rule"|"vocab_pinyin"|"idiom"|"sentence_pattern"|"rhetoric"|"grammar"|"proofreading_tip"|"humanities_concept"|"timeline"|"science_principle"|"fair_test_experiment"|"scoring_keywords"
- title: string
- content: string
- pinyin: optional string (for Chinese vocab)
- example: optional string
- commonTrap: optional string
- scoringKeywords: optional string[]
- isMustKnow: boolean`;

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
          const parsed = JSON.parse(rawText);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return {
              mode: "gemini_vision",
              cards: parsed,
            };
          }
        }
      }
      return {
        mode: "local_demo",
        cards: getDemoExtraction(subject, sourceNotes),
        note: "Could not reach Gemini Vision API — showing built-in HK Curriculum Demo extraction instead.",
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
