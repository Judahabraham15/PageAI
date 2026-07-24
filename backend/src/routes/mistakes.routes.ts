import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { getCollection, setCollection } from "../lib/jsonStore";
import { questionBank, seedMistakes, type Mistake, type Question } from "../seed/seedData";

type MistakeWithQuestion = Mistake & { question: Question };

const COLLECTION = "mistakes";

function readSaved(): MistakeWithQuestion[] {
  return getCollection<MistakeWithQuestion[]>(COLLECTION, []);
}

function writeSaved(list: MistakeWithQuestion[]): void {
  setCollection(COLLECTION, list);
}

function seededWithQuestions(): MistakeWithQuestion[] {
  return seedMistakes
    .map((m) => {
      const question = questionBank.find((q) => q.id === m.questionId);
      if (!question) return null;
      return { ...m, question };
    })
    .filter((m): m is MistakeWithQuestion => m !== null);
}

export const mistakesRouter = Router();

/** GET /mistakes?subject= */
mistakesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const subject = req.query.subject as string | undefined;
    const all = [...readSaved(), ...seededWithQuestions()];
    const filtered =
      subject && subject !== "All subjects"
        ? all.filter((m) => m.question.subject === subject)
        : all;
    filtered.sort((a, b) => (a.date < b.date ? 1 : -1));
    res.json(filtered);
  }),
);

/** POST /mistakes  Body: { questionId, chosenIndex, mastery? } */
mistakesRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { questionId, chosenIndex, mastery } = req.body ?? {};
    const question = questionBank.find((q) => q.id === questionId);
    if (!question) {
      res.status(400).json({ error: { message: `Unknown questionId "${questionId}"`, code: "VALIDATION_ERROR" } });
      return;
    }

    const record: MistakeWithQuestion = {
      id: `mistake-${Date.now()}-${Math.round(Math.random() * 1000)}`,
      questionId,
      chosenIndex,
      date: new Date().toISOString().slice(0, 10),
      mastery: mastery ?? 50,
      question,
    };

    writeSaved([record, ...readSaved()]);
    res.json(record);
  }),
);

/** DELETE /mistakes/:id - only removes locally-logged mistakes; seed data
 *  is illustrative and always present, matching a fresh install. */
mistakesRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    writeSaved(readSaved().filter((m) => m.id !== req.params.id));
    res.status(204).end();
  }),
);
