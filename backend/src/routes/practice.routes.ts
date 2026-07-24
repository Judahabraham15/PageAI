import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { getCollection, setCollection } from "../lib/jsonStore";
import { questionBank, subjectList, type Difficulty } from "../seed/seedData";

interface Attempt {
  id: string;
  questionId: string;
  chosenIndex: number | null;
  createdAt: string;
}

const ATTEMPTS_COLLECTION = "practice-attempts";

export const practiceRouter = Router();

/** GET /practice/subjects */
practiceRouter.get(
  "/subjects",
  asyncHandler(async (_req, res) => {
    res.json(subjectList);
  }),
);

/** GET /practice/subjects/:subject/topics */
practiceRouter.get(
  "/subjects/:subject/topics",
  asyncHandler(async (req, res) => {
    const topics = Array.from(
      new Set(
        questionBank.filter((q) => q.subject === req.params.subject).map((q) => q.topic),
      ),
    );
    res.json(topics);
  }),
);

/** GET /practice/questions?subject=&topic=&difficulty= */
practiceRouter.get(
  "/questions",
  asyncHandler(async (req, res) => {
    const { subject, topic, difficulty } = req.query as {
      subject?: string;
      topic?: string;
      difficulty?: Difficulty | "adaptive";
    };

    const filtered = questionBank.filter((q) => {
      if (subject && subject !== "All subjects" && q.subject !== subject) return false;
      if (topic && topic !== "All topics" && q.topic !== topic) return false;
      if (difficulty && difficulty !== "adaptive" && q.difficulty !== difficulty) return false;
      return true;
    });

    res.json(filtered);
  }),
);

/** POST /practice/attempts  Body: { questionId, chosenIndex } */
practiceRouter.post(
  "/attempts",
  asyncHandler(async (req, res) => {
    const { questionId, chosenIndex } = req.body ?? {};
    const attempts = getCollection<Attempt[]>(ATTEMPTS_COLLECTION, []);
    const attempt: Attempt = {
      id: `attempt-${Date.now()}-${Math.round(Math.random() * 1000)}`,
      questionId,
      chosenIndex: chosenIndex ?? null,
      createdAt: new Date().toISOString(),
    };
    setCollection(ATTEMPTS_COLLECTION, [attempt, ...attempts]);
    res.json({ success: true });
  }),
);
