import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { getCollection, setCollection } from "../lib/jsonStore";
import { defaultSettings } from "../seed/seedData";

export interface AppSettings {
  dailyReminder: boolean;
  streakAlerts: boolean;
  aiTips: boolean;
  timedByDefault: boolean;
  downloadOnWifi: boolean;
  theme: "light" | "soft" | "dark";
}

const COLLECTION = "settings";

export const settingsRouter = Router();

/** GET /settings */
settingsRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json(getCollection<AppSettings>(COLLECTION, defaultSettings));
  }),
);

/** PATCH /settings */
settingsRouter.patch(
  "/",
  asyncHandler(async (req, res) => {
    const current = getCollection<AppSettings>(COLLECTION, defaultSettings);
    const next = { ...current, ...(req.body ?? {}) };
    setCollection(COLLECTION, next);
    res.json(next);
  }),
);
