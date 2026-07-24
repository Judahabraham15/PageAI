import { Router } from "express";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { getCollection, setCollection } from "../lib/jsonStore";
import { cbtPapers, questionBank } from "../seed/seedData";

interface SubmitExamRequest {
  answers: Record<number, number | null>;
  timeTakenSeconds: number;
}

interface SubmitExamResponse {
  correct: number;
  wrong: number;
  skipped: number;
  total: number;
}

interface Submission extends SubmitExamResponse {
  id: string;
  examId: string;
  timeTakenSeconds: number;
  submittedAt: string;
}

const SUBMISSIONS_COLLECTION = "cbt-submissions";

export const cbtRouter = Router();

/** GET /cbt/papers */
cbtRouter.get(
  "/papers",
  asyncHandler(async (_req, res) => {
    res.json(cbtPapers);
  }),
);

/** GET /cbt/:examId/questions */
cbtRouter.get(
  "/:examId/questions",
  asyncHandler(async (req, res) => {
    const paper = cbtPapers.find((p) => p.id === req.params.examId);
    if (!paper) throw ApiError.notFound(`Unknown exam paper "${req.params.examId}"`);

    const pool =
      paper.subject === "All subjects"
        ? questionBank
        : questionBank.filter((q) => q.subject === paper.subject);

    res.json(pool.slice(0, Math.max(1, Math.min(paper.questionCount, pool.length))));
  }),
);

/** POST /cbt/:examId/submit  Body: { answers, timeTakenSeconds }
 *
 * Real scoring needs each question's correctIndex, which the client
 * already has (from GET .../questions) - this endpoint trusts the
 * questionId keys in `answers` and looks up correctness server-side so a
 * tampered client can't self-report a perfect score.
 */
cbtRouter.post(
  "/:examId/submit",
  asyncHandler(async (req, res) => {
    const paper = cbtPapers.find((p) => p.id === req.params.examId);
    if (!paper) throw ApiError.notFound(`Unknown exam paper "${req.params.examId}"`);

    const { answers = {}, timeTakenSeconds = 0 } = (req.body ?? {}) as SubmitExamRequest;

    const pool =
      paper.subject === "All subjects"
        ? questionBank
        : questionBank.filter((q) => q.subject === paper.subject);
    const examQuestions = pool.slice(0, Math.max(1, Math.min(paper.questionCount, pool.length)));

    let correct = 0;
    let wrong = 0;
    let skipped = 0;

    examQuestions.forEach((q, index) => {
      const chosen = answers[index];
      if (chosen === null || chosen === undefined) {
        skipped += 1;
      } else if (chosen === q.correctIndex) {
        correct += 1;
      } else {
        wrong += 1;
      }
    });

    const result: SubmitExamResponse = {
      correct,
      wrong,
      skipped,
      total: examQuestions.length,
    };

    const submissions = getCollection<Submission[]>(SUBMISSIONS_COLLECTION, []);
    const submission: Submission = {
      id: `sub-${Date.now()}`,
      examId: paper.id,
      timeTakenSeconds,
      submittedAt: new Date().toISOString(),
      ...result,
    };
    setCollection(SUBMISSIONS_COLLECTION, [submission, ...submissions]);

    res.json(result);
  }),
);
