import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import {
  student,
  continueLearning,
  aiRecommendation,
  recentActivity,
  upcomingRevision,
  quickActions,
} from "../seed/seedData";

export const dashboardRouter = Router();

/** GET /dashboard */
dashboardRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json({
      student,
      continueLearning,
      aiRecommendation,
      recentActivity,
      upcomingRevision,
      quickActions,
    });
  }),
);
