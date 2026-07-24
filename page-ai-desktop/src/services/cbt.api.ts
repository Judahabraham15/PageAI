import { mockResponse } from "@/lib/api";
import { cbtPapers, questionBank, subjectList } from "@/lib/practice-data";
import type { Difficulty, ExamConfig, Question } from "@/types";
import type { QuestionDraft } from "@/lib/cbt-import";
import { localGet, localSet } from "@/lib/localStore";

const QUESTIONS_KEY = "admin-cbt-questions";
const PAPERS_KEY = "admin-cbt-papers";
const SEEDED_KEY = "admin-cbt-seeded";

export const examBoards = ["WAEC", "JAMB", "Mock"] as const;
export const difficulties: Difficulty[] = ["easy", "medium", "hard"];


function ensureSeeded(): void {
  if (localGet<boolean>(SEEDED_KEY, false)) return;
  if (localGet<Question[]>(QUESTIONS_KEY, []).length === 0) {
    localSet(QUESTIONS_KEY, questionBank);
  }
  if (localGet<ExamConfig[]>(PAPERS_KEY, []).length === 0) {
    localSet(PAPERS_KEY, cbtPapers);
  }
  localSet(SEEDED_KEY, true);
}

function readQuestions(): Question[] {
  ensureSeeded();
  return localGet<Question[]>(QUESTIONS_KEY, []);
}

function writeQuestions(list: Question[]): void {
  localSet(QUESTIONS_KEY, list);
}

function readPapers(): ExamConfig[] {
  ensureSeeded();
  return localGet<ExamConfig[]>(PAPERS_KEY, []);
}

function writePapers(list: ExamConfig[]): void {
  localSet(PAPERS_KEY, list);
}

export interface SubmitExamRequest {
  examId: string;
  answers: Record<number, number | null>;
  timeTakenSeconds: number;
}

export interface SubmitExamResponse {
  correct: number;
  wrong: number;
  skipped: number;
  total: number;
}

export type NewQuestionRequest = QuestionDraft;

export interface NewPaperRequest {
  title: string;
  subject: string;
  board: ExamConfig["board"];
  durationMinutes: number;
  questionCount: number;
  hasCalculator: boolean;
}

export interface BulkImportResponse {
  added: number;
}

export const CbtApi = {
  /**
   * GET /cbt/papers
   */
  async getPapers(): Promise<ExamConfig[]> {
    return mockResponse(readPapers());
  },

  /**
   * GET /cbt/:examId/questions
   */
  async getExamQuestions(config: ExamConfig) {
    const bank = readQuestions();
    const pool = config.subject === "All subjects" ? bank : bank.filter((q) => q.subject === config.subject);
    return mockResponse(pool.slice(0, Math.max(1, Math.min(config.questionCount, pool.length))));
  },

  /**
   * POST /cbt/:examId/submit
   */
  async submitExam(payload: SubmitExamRequest): Promise<SubmitExamResponse> {
    const total = Object.keys(payload.answers).length;
    const correct = Object.values(payload.answers).filter((v) => v !== null).length; // real scoring happens client-side today
    return mockResponse({
      correct,
      wrong: total - correct,
      skipped: 0,
      total,
    });
  },

  // --- Admin: question bank -------------------------------------------

  /** Subjects to offer in the admin form - every subject currently in the
   *  bank, falling back to the starter list if the bank is somehow empty. */
  getSubjectNames(): string[] {
    const inBank = Array.from(new Set(readQuestions().map((q) => q.subject)));
    return inBank.length > 0 ? inBank : subjectList;
  },

  /**
   * GET /admin/cbt/questions
   * The full question bank, grouping/sorting is left to the UI.
   */
  async getAdminQuestions(): Promise<Question[]> {
    return mockResponse(readQuestions());
  },

  /**
   * POST /admin/cbt/questions
   */
  async addQuestion(payload: NewQuestionRequest): Promise<Question> {
    const record: Question = { id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, ...payload };
    writeQuestions([...readQuestions(), record]);
    return mockResponse(record);
  },

  /**
   * POST /admin/cbt/questions/import
   * Adds many questions at once (manual batch submit, or spreadsheet import).
   */
  async bulkAddQuestions(drafts: QuestionDraft[]): Promise<BulkImportResponse> {
    const records: Question[] = drafts.map((d, i) => ({
      id: `q-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
      ...d,
    }));
    writeQuestions([...readQuestions(), ...records]);
    return mockResponse({ added: records.length });
  },

  /**
   * PUT /admin/cbt/questions/:id
   */
  async updateQuestion(id: string, payload: NewQuestionRequest): Promise<Question> {
    const list = readQuestions();
    const idx = list.findIndex((q) => q.id === id);
    if (idx === -1) throw new Error(`Unknown question "${id}"`);
    const updated: Question = { id, ...payload };
    const next = [...list];
    next[idx] = updated;
    writeQuestions(next);
    return mockResponse(updated);
  },

  /**
   * DELETE /admin/cbt/questions/:id
   */
  async removeQuestion(id: string): Promise<void> {
    writeQuestions(readQuestions().filter((q) => q.id !== id));
    return mockResponse(undefined);
  },

  // --- Admin: exam papers ----------------------------------------------

  /**
   * GET /admin/cbt/papers
   */
  async getAdminPapers(): Promise<ExamConfig[]> {
    return mockResponse(readPapers());
  },

  /**
   * POST /admin/cbt/papers
   */
  async addPaper(payload: NewPaperRequest): Promise<ExamConfig> {
    const record: ExamConfig = { id: `paper-${Date.now()}`, ...payload };
    writePapers([...readPapers(), record]);
    return mockResponse(record);
  },

  /**
   * PUT /admin/cbt/papers/:id
   */
  async updatePaper(id: string, payload: NewPaperRequest): Promise<ExamConfig> {
    const list = readPapers();
    const idx = list.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error(`Unknown paper "${id}"`);
    const updated: ExamConfig = { id, ...payload };
    const next = [...list];
    next[idx] = updated;
    writePapers(next);
    return mockResponse(updated);
  },

  /**
   * DELETE /admin/cbt/papers/:id
   */
  async removePaper(id: string): Promise<void> {
    writePapers(readPapers().filter((p) => p.id !== id));
    return mockResponse(undefined);
  },
};
