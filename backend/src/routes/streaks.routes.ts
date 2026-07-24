import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { streakDays, streakHistory, streakStats } from "../seed/seedData";

export const streaksRouter = Router();

/** GET /streaks */
streaksRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json({ days: streakDays, history: streakHistory, stats: streakStats });
  }),
);
