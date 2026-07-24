import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { subjects } from "../seed/seedData";

export const subjectsRouter = Router();

/** GET /subjects */
subjectsRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json(subjects);
  }),
);

/** GET /subjects/:id */
subjectsRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const subject = subjects.find((s) => s.id === req.params.id) ?? null;
    res.json(subject);
  }),
);
