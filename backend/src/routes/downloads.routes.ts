import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { getCollection, setCollection } from "../lib/jsonStore";
import { downloadedItems, storageTotalMB } from "../seed/seedData";

interface DownloadedItem {
  id: string;
  name: string;
  size: number;
  type: string;
}

const COLLECTION = "downloads";

export const downloadsRouter = Router();

/** GET /downloads */
downloadsRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const items = getCollection<DownloadedItem[]>(COLLECTION, downloadedItems);
    res.json({ items, storageTotalMB });
  }),
);

/** DELETE /downloads/:id */
downloadsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const items = getCollection<DownloadedItem[]>(COLLECTION, downloadedItems);
    setCollection(
      COLLECTION,
      items.filter((i) => i.id !== req.params.id),
    );
    res.json({ success: true });
  }),
);
