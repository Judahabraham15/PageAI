import { Router } from "express";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { getCollection, setCollection } from "../lib/jsonStore";
import { aiProvider } from "../ai";

export interface StudyGuide {
  id: string;
  subject: string;
  topic: string;
  createdAt: string;
  summary: string;
  keyPoints: string[];
  workedExample: { prompt: string; steps: string[] };
  quickCheck: { question: string; answer: string };
}

const COLLECTION = "study-guides";

function readGuides(): StudyGuide[] {
  return getCollection<StudyGuide[]>(COLLECTION, []);
}

function writeGuides(list: StudyGuide[]): void {
  setCollection(COLLECTION, list);
}

export const studyGuidesRouter = Router();

/** GET /study-guides - everything generated so far, most recent first. */
studyGuidesRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json(readGuides());
  }),
);

/** POST /study-guides  Body: { subject, topic } */
studyGuidesRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { subject, topic } = req.body ?? {};
    if (!subject || !topic) {
      throw new ApiError("subject and topic are required", 400);
    }

    const generated = await aiProvider.generateStudyGuide(subject, topic);
    const guide: StudyGuide = {
      id: `guide-${Date.now()}`,
      subject,
      topic,
      createdAt: new Date().toISOString(),
      ...generated,
    };
    writeGuides([guide, ...readGuides()]);
    res.json(guide);
  }),
);

/** DELETE /study-guides/:id */
studyGuidesRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    writeGuides(readGuides().filter((g) => g.id !== req.params.id));
    res.status(204).end();
  }),
);
