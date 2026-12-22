import {
  ChineseVoiceMode,
  KnowledgeCard,
  MistakeItem,
  PracticeQuestion,
} from "@/types/study";

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Deterministic HK Maths calculation generator — 100% mathematically verified.
 */
function generateDeterministicMathCalc(mistake: MistakeItem): PracticeQuestion {
  const promptText = mistake.originalPrompt;

  // Detect multiplication pattern (e.g. 48 × 27)
  if (/[×x*]/.test(promptText) || mistake.skillTag.includes("乘")) {
    // Pick two 2-digit numbers guaranteed to require carrying (ones product >= 10)
    let a = randInt(23, 89);
    let b = randInt(16, 79);
    while ((a % 10) * (b % 10) < 12) {
      a = randInt(23, 89);
      b = randInt(16, 79);
    }
    const ans = a * b;
    return {
      id: `pq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mistakeId: mistake.id,
      subject: "math_zh_hk",
      kind: "math_calc",
      generationMode: "deterministic",
      prompt: `計算：${a} × ${b} = ?`,
      subPrompt: "先列直式細心計算進位，再輸入答案（或於 A4 紙上列直式作答）。",
      answer: String(ans),
      hint: `拆開思考：${a} × ${b % 10} = ${a * (b % 10)}，再加 ${a} × ${
        Math.floor(b / 10) * 10
      } = ${a * Math.floor(b / 10) * 10}。`,
    };
  }

  // Detect division
  if (/[÷/]/.test(promptText) || mistake.skillTag.includes("除")) {
    const divisor = randInt(4, 9);
    const quotient = randInt(14, 48);
    const dividend = divisor * quotient;
    return {
      id: `pq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mistakeId: mistake.id,
      subject: "math_zh_hk",
      kind: "math_calc",
      generationMode: "deterministic",
      prompt: `計算：${dividend} ÷ ${divisor} = ?`,
      subPrompt: "用直式一步步計算，檢查餘數是否為 0。",
      answer: String(quotient),
      hint: `想一想：${divisor} × ? = ${dividend}。`,
    };
  }

  // Default: multi-digit subtraction/addition with borrowing/carrying
  const a = randInt(305, 892);
  const b = randInt(128, a - 45);
  const ans = a - b;
  return {
    id: `pq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    mistakeId: mistake.id,
    subject: "math_zh_hk",
    kind: "math_calc",
    generationMode: "deterministic",
    prompt: `計算：${a} − ${b} = ?`,
    subPrompt: "留意退位（借位）記號，細心核對每一個數位。",
    answer: String(ans),
    hint: `可以倒過來用加法驗算：答案 + ${b} 應該等於 ${a}。`,
  };
}

function generateDeterministicMathWord(mistake: MistakeItem): PracticeQuestion {
  const metres = randInt(2, 5);
  const cm = randInt(4, 9);
  const cutCm = randInt(45, 95);
  const totalCm = metres * 100 + cm;
  const remaining = totalCm - cutCm;
  const items = ["紫色絲帶", "手工彩帶", "包裝繩"];
  const item = items[randInt(0, items.length - 1)];

  return {
    id: `pq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    mistakeId: mistake.id,
    subject: "math_zh_hk",
    kind: "math_word",
    generationMode: "deterministic",
    prompt: `一條${item}長 ${metres} 米 ${cm} 厘米，剪去 ${cutCm} 厘米後，還餘多少厘米？`,
    subPrompt: "提示：記得先統一單位（1 米 = 100 厘米），在紙上寫齊「橫式＋直式＋答句」。",
    answer: String(remaining),
    scoringKeywords: ["橫式", "統一單位", `${remaining} 厘米`],
    hint: `${metres} 米 ${cm} 厘米 = ${totalCm} 厘米（小心不要寫成 ${metres}${cm} 厘米！），再減去 ${cutCm} 厘米。`,
  };
}

const CHINESE_DRILL_BANK = [
  {
    kind: "chinese_dictation" as const,
    prompt: "聽普教中讀音，寫出正確的繁體中文詞語：",
    subPrompt: "語境：「我們要學會 ____ 真假消息。」",
    pinyin: "biàn bié",
    audioText: "請寫，辨別。我們要學會辨別真假消息。辨別。",
    answer: "辨別",
    hint: "「辨」中間是「刂（小刀）」，表示細心分辨，不是言字旁的「辯」哦！",
  },
  {
    kind: "chinese_homophone" as const,
    prompt: "選字填充：「假日裏，我們在 ____ 色的天空下打 ____ 球。」",
    subPrompt: "選出正確的繁體形近字組合：",
    pinyin: "lán",
    audioText: "假日裏，我們在藍色的天空下打籃球。",
    options: ["藍、籃", "籃、藍", "藍、藍", "籃、籃"],
    isMultipleChoice: true,
    answer: "藍、籃",
    hint: "「藍」從艸部，代表顏色；「籃」從竹部，代表竹編器具或籃球。",
  },
  {
    kind: "chinese_typo" as const,
    prompt: "改錯別字：「小妹妹興高彩烈地跑進公園，準備參加辯論比賽。」",
    subPrompt: "找出句中的錯別字，並輸入正確的繁體字：",
    pinyin: "xìng gāo cǎi liè",
    audioText: "興高采烈",
    answer: "采",
    hint: "「興高采烈」的「采」沒有三撇（彡），表示神采飛揚！",
  },
];

const ENGLISH_PROOFREAD_BANK = [
  {
    kind: "english_proofread" as const,
    prompt: "Proofread & correct the verb error:\n“Neither of the pupils have handed in the science report yet.”",
    subPrompt: "Type ONLY the corrected word (British English standard):",
    audioText: "Neither of the pupils has handed in the science report yet.",
    answer: "has",
    hint: "'Neither of + plural noun' takes a singular verb ('has', not 'have').",
  },
  {
    kind: "english_proofread" as const,
    prompt: "Proofread & correct the verb error:\n“Each of the violins in the orchestra were tuned carefully before the concert.”",
    subPrompt: "Type ONLY the corrected word (British English standard):",
    audioText: "Each of the violins in the orchestra was tuned carefully before the concert.",
    answer: "was",
    hint: "'Each of + plural noun' always takes a singular verb → 'was'.",
  },
  {
    kind: "english_spelling" as const,
    prompt: "Listen and choose the correct British English sentence:",
    subPrompt: "Watch out for practise/practice and doubled -l spellings!",
    audioText: "After we travelled to Bath, I continued to practise the piano every morning.",
    options: [
      "After we travelled to Bath, I continued to practise the piano.",
      "After we traveled to Bath, I continued to practice the piano.",
      "After we travelled to Bath, I continued to practice the piano.",
      "After we traveled to Bath, I continued to practise the piano.",
    ],
    isMultipleChoice: true,
    answer: "After we travelled to Bath, I continued to practise the piano.",
    hint: "In British English: double 'l' in 'travelled', and '-s-' in the verb 'practise'.",
  },
];

const SCIENCE_FAIR_TEST_BANK = [
  {
    kind: "science_fair_test" as const,
    prompt:
      "公平測試情景：小嵐想探究「溫度會否影響方糖溶解的速度」，她準備了兩杯水量相同的溫水與冷水，各放入一粒相同的方糖。",
    subPrompt: "請問這個實驗中，「改變的變項」是哪一項？",
    options: ["水的溫度", "水的份量", "方糖的大小", "方糖完全溶解的時間"],
    isMultipleChoice: true,
    answer: "水的溫度",
    scoringKeywords: ["改變的變項", "水的溫度"],
    hint: "實驗要探究「溫度」的影響，所以唯一人手改變的條件就是「水的溫度」；水量和方糖大小是「保持不變的變項」。",
  },
  {
    kind: "science_fair_test" as const,
    prompt:
      "公平測試情景：在探究「紙張厚度對紙橋承重力的影響」實驗中，以下哪一項必須作為「保持不變的變項」？",
    subPrompt: "選出正確答案：",
    options: [
      "橋墩之間的距離與橋面長度",
      "紙張的厚度",
      "紙橋能承托的硬幣數量",
      "同時改變紙張厚度與橋墩距離",
    ],
    isMultipleChoice: true,
    answer: "橋墩之間的距離與橋面長度",
    scoringKeywords: ["保持不變的變項", "只改變一個變項"],
    hint: "為了公平比較，除了「紙張厚度」（改變的變項），橋墩距離和橋面長度都必須保持不變！",
  },
];

const HUMANITIES_BANK = [
  {
    kind: "humanities_concept" as const,
    prompt:
      "香港人文情境題：政府把前中區警署建築群改建成「大館」供市民參觀展覽，這種保育方式稱為什麼？",
    subPrompt: "選出最準確的香港人文核心詞語：",
    options: [
      "活化歷史建築（保留歷史價值並注入新用途）",
      "全面清拆重建",
      "純粹封閉不准進入",
      "城市填海工程",
    ],
    isMultipleChoice: true,
    answer: "活化歷史建築（保留歷史價值並注入新用途）",
    scoringKeywords: ["活化", "保留歷史價值", "注入新用途"],
    hint: "還記得知識卡嗎？「活化」同時包含「保留原有歷史價值」及「注入新用途」！",
  },
  {
    kind: "humanities_concept" as const,
    prompt:
      "是非與關鍵詞辨析：下列哪一項最能體現香港「社區共融」的公民精神？",
    subPrompt: "選出正確答案：",
    options: [
      "尊重不同文化與節日習俗，並關愛長者及有需要人士",
      "只跟與自己說同一語言的人做朋友",
      "在公共設施塗鴉表達意見",
      "不參與任何社區活動",
    ],
    isMultipleChoice: true,
    answer: "尊重不同文化與節日習俗，並關愛長者及有需要人士",
    scoringKeywords: ["互相尊重", "共融", "公民責任"],
    hint: "「社區共融」的核心關鍵詞是「互相尊重」與「關愛有需要人士」。",
  },
];

export function generateSimilarQuestion(
  mistake: MistakeItem,
  chineseVoice: ChineseVoiceMode,
  linkedCard?: KnowledgeCard
): PracticeQuestion {
  const id = `pq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  // If Gemini Pro generated custom isomorphic questions for this mistake, prefer them!
  if (mistake.customQuestions && mistake.customQuestions.length > 0) {
    const pick =
      mistake.customQuestions[
        randInt(0, mistake.customQuestions.length - 1)
      ];
    return {
      ...pick,
      id,
      mistakeId: mistake.id,
      audioLang:
        pick.audioLang ||
        (mistake.subject === "english_en_gb"
          ? "en-GB"
          : mistake.subject === "chinese_zh_hk"
          ? chineseVoice
          : undefined),
    };
  }

  if (mistake.subject === "math_zh_hk") {
    return mistake.practiceKind === "math_word"
      ? generateDeterministicMathWord(mistake)
      : generateDeterministicMathCalc(mistake);
  }

  if (mistake.subject === "chinese_zh_hk") {
    // If mistake has a custom target answer, generate a fresh Putonghua dictation card for it half the time
    if (
      mistake.practiceKind === "chinese_dictation" &&
      mistake.correctAnswer.length <= 6 &&
      Math.random() < 0.5
    ) {
      return {
        id,
        mistakeId: mistake.id,
        subject: "chinese_zh_hk",
        kind: "chinese_dictation",
        generationMode: "curriculum",
        prompt: "普教中聽寫練習：點擊喇叭聽讀音，寫出正確的繁體詞語",
        subPrompt: linkedCard
          ? `關聯知識卡：${linkedCard.title}`
          : "請細心檢查每一個繁體字的部首與筆畫！",
        pinyin: mistake.pinyin,
        audioText: `請聽寫，${mistake.correctAnswer}。再聽一次，${mistake.correctAnswer}。`,
        audioLang: chineseVoice,
        answer: mistake.correctAnswer,
        hint: linkedCard?.commonTrap || mistake.explanation,
      };
    }
    const pick = CHINESE_DRILL_BANK[randInt(0, CHINESE_DRILL_BANK.length - 1)];
    return {
      id,
      mistakeId: mistake.id,
      subject: "chinese_zh_hk",
      generationMode: "curriculum",
      audioLang: chineseVoice,
      ...pick,
    };
  }

  if (mistake.subject === "english_en_gb") {
    const pick = ENGLISH_PROOFREAD_BANK[randInt(0, ENGLISH_PROOFREAD_BANK.length - 1)];
    return {
      id,
      mistakeId: mistake.id,
      subject: "english_en_gb",
      generationMode: "curriculum",
      audioLang: "en-GB",
      ...pick,
    };
  }

  if (mistake.subject === "science_zh_hk") {
    const pick = SCIENCE_FAIR_TEST_BANK[randInt(0, SCIENCE_FAIR_TEST_BANK.length - 1)];
    return {
      id,
      mistakeId: mistake.id,
      subject: "science_zh_hk",
      generationMode: "curriculum",
      ...pick,
    };
  }

  const pick = HUMANITIES_BANK[randInt(0, HUMANITIES_BANK.length - 1)];
  return {
    id,
    mistakeId: mistake.id,
    subject: "humanities_zh_hk",
    generationMode: "curriculum",
    ...pick,
  };
}

export function generateDailyBoosterSet(
  mistakes: MistakeItem[],
  cards: KnowledgeCard[],
  chineseVoice: ChineseVoiceMode
): PracticeQuestion[] {
  const active = mistakes.filter((m) => m.status === "practicing");
  const pool = active.length > 0 ? active.slice(0, 4) : mistakes.slice(0, 3);
  return pool.map((m) =>
    generateSimilarQuestion(
      m,
      chineseVoice,
      cards.find((c) => c.id === m.linkedCardId)
    )
  );
}
