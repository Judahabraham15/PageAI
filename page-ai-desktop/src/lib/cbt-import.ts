import { parseCsv, toCsvRow } from "./csv";
import type { Difficulty, Question } from "./practice-data";

/** A question waiting to be saved - everything but the id, which the store
 *  assigns once it's actually added to the bank. */
export type QuestionDraft = Omit<Question, "id">;

export interface ImportRowError {
  /** 1-based row number as it appears in the spreadsheet, header included -
   *  so "row 2" is the first data row, matching what a spreadsheet app shows. */
  row: number;
  message: string;
}

export interface ImportResult {
  questions: QuestionDraft[];
  errors: ImportRowError[];
}

const REQUIRED_COLUMNS = [
  "subject",
  "topic",
  "difficulty",
  "prompt",
  "option1",
  "option2",
  "option3",
  "option4",
  "correct",
  "explanation",
] as const;

// Accept a few common header spellings so a spreadsheet someone already has
// (e.g. exported from a past-questions doc) doesn't need to be re-typed.
const HEADER_ALIASES: Record<string, string> = {
  question: "prompt",
  questiontext: "prompt",
  answera: "option1",
  optiona: "option1",
  choicea: "option1",
  choice1: "option1",
  answerb: "option2",
  optionb: "option2",
  choiceb: "option2",
  choice2: "option2",
  answerc: "option3",
  optionc: "option3",
  choicec: "option3",
  choice3: "option3",
  answerd: "option4",
  optiond: "option4",
  choiced: "option4",
  choice4: "option4",
  correctanswer: "correct",
  correctoption: "correct",
  correctindex: "correct",
  answer: "correct",
};

function normalizeHeader(raw: string): string {
  const clean = raw.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  return HEADER_ALIASES[clean] ?? clean;
}

/** A blank starter sheet admins can download, fill in, and drop back in. */
export function questionCsvTemplate(): string {
  const header = [...REQUIRED_COLUMNS];
  const example = [
    "Physics",
    "Waves",
    "medium",
    "A wave has a frequency of 50 Hz and a wavelength of 4 m. What is its speed?",
    "12.5 m/s",
    "54 m/s",
    "200 m/s",
    "0.08 m/s",
    "3",
    "Speed = frequency x wavelength = 50 x 4 = 200 m/s.",
  ];
  return [toCsvRow(header), toCsvRow(example)].join("\n");
}

/**
 * Parses a CSV file's text into question drafts, one row per question.
 *
 * Expected columns (any order, header names case/spacing-insensitive):
 *   subject, topic, difficulty, prompt, option1, option2, option3, option4,
 *   correct, explanation
 *
 * `correct` accepts 1-4, A-D, or the exact text of one of the four options.
 * Rows that fail validation are skipped and reported in `errors` rather
 * than aborting the whole import - so one bad row doesn't block the rest.
 */
export function parseQuestionsCsv(text: string): ImportResult {
  const rows = parseCsv(text);
  if (rows.length === 0) {
    return { questions: [], errors: [{ row: 0, message: "That file looks empty." }] };
  }

  const headerRow = rows[0].map(normalizeHeader);
  const missing = REQUIRED_COLUMNS.filter((h) => !headerRow.includes(h));
  if (missing.length > 0) {
    return {
      questions: [],
      errors: [{ row: 1, message: `Missing column(s): ${missing.join(", ")}. Download the template to see the expected format.` }],
    };
  }

  const colIndex = (name: string) => headerRow.indexOf(name);
  const questions: QuestionDraft[] = [];
  const errors: ImportRowError[] = [];

  rows.slice(1).forEach((cols, i) => {
    const rowNum = i + 2; // +1 for 0-index, +1 for the header row itself
    const get = (name: string) => (cols[colIndex(name)] ?? "").trim();

    const subject = get("subject");
    const topic = get("topic") || "General";
    const rawDifficulty = get("difficulty").toLowerCase();
    const difficulty: Difficulty = rawDifficulty === "easy" || rawDifficulty === "hard" ? rawDifficulty : "medium";
    const prompt = get("prompt");
    const options = [get("option1"), get("option2"), get("option3"), get("option4")];
    const correctRaw = get("correct");
    const explanation = get("explanation");

    if (!subject) {
      errors.push({ row: rowNum, message: "Missing subject." });
      return;
    }
    if (!prompt) {
      errors.push({ row: rowNum, message: "Missing question text." });
      return;
    }
    if (options.some((o) => !o)) {
      errors.push({ row: rowNum, message: "All 4 options are required." });
      return;
    }

    let correctIndex = -1;
    const letterMap: Record<string, number> = { a: 0, b: 1, c: 2, d: 3 };
    if (/^[1-4]$/.test(correctRaw)) {
      correctIndex = Number(correctRaw) - 1;
    } else if (/^[a-dA-D]$/.test(correctRaw)) {
      correctIndex = letterMap[correctRaw.toLowerCase()];
    } else {
      const matchIdx = options.findIndex((o) => o.toLowerCase() === correctRaw.toLowerCase());
      if (matchIdx >= 0) correctIndex = matchIdx;
    }

    if (correctIndex < 0 || correctIndex > 3) {
      errors.push({
        row: rowNum,
        message: `Correct answer "${correctRaw || "(blank)"}" doesn't match 1-4, A-D, or one of the four options.`,
      });
      return;
    }

    questions.push({
      subject,
      topic,
      difficulty,
      prompt,
      options,
      correctIndex,
      explanation: explanation || "—",
      misconception: "",
      memoryHook: "",
      relatedConcepts: [],
    });
  });

  return { questions, errors };
}
