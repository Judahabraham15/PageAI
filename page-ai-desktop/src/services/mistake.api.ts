import { mockResponse } from "@/lib/api";
import { mistakesWithQuestions, type Mistake } from "@/lib/mistakes-data";
import type { Question } from "@/lib/practice-data";
import { localGet, localSet } from "@/lib/localStore";

export type MistakeWithQuestion = Mistake & { question: Question };

const STORE_KEY = "mistakes";

function readSaved(): MistakeWithQuestion[] {
  return localGet<MistakeWithQuestion[]>(STORE_KEY, []);
}

function writeSaved(list: MistakeWithQuestion[]): void {
  localSet(STORE_KEY, list);
}

export const MistakeApi = {
  /**
   * GET /mistakes?subject=
   * Merges the seed mistakes (for demo purposes, so the book isn't empty on
   * first launch) with whatever the person has actually gotten wrong on this
   * device since - Practice, CBT, and the AI remediation loop all write here.
   */
  async getMistakes(subject?: string): Promise<MistakeWithQuestion[]> {
    const all = [...readSaved(), ...mistakesWithQuestions()];
    const filtered =
      subject && subject !== "All subjects"
        ? all.filter((m) => m.question.subject === subject)
        : all;
    // most recent first
    filtered.sort((a, b) => (a.date < b.date ? 1 : -1));
    return mockResponse(filtered);
  },

  /**
   * POST /mistakes
   * Logs a wrong answer - called from Practice, CBT, and the AI remediation
   * follow-up question.
   */
  async addMistake(entry: {
    question: Question;
    chosenIndex: number;
    mastery?: number;
  }): Promise<MistakeWithQuestion> {
    const saved = readSaved();
    const record: MistakeWithQuestion = {
      id: `local-${Date.now()}-${Math.round(Math.random() * 1000)}`,
      questionId: entry.question.id,
      chosenIndex: entry.chosenIndex,
      date: new Date().toISOString().slice(0, 10),
      mastery: entry.mastery ?? 50,
      question: entry.question,
    };
    writeSaved([record, ...saved]);
    return mockResponse(record);
  },

  /**
   * DELETE /mistakes/:id
   * Only removes locally-logged mistakes - the seed data is illustrative
   * and always present, matching a fresh install.
   */
  async removeMistake(id: string): Promise<void> {
    writeSaved(readSaved().filter((m) => m.id !== id));
    return mockResponse(undefined);
  },
};
