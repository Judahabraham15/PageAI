import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { getCollection, setCollection } from "../lib/jsonStore";
import { resources, resourceTypeLabels } from "../seed/seedData";

const BOOKMARKS_COLLECTION = "resource-bookmarks";

function readBookmarkIds(): string[] {
  return getCollection<string[]>(BOOKMARKS_COLLECTION, []);
}

export const resourcesRouter = Router();

/** GET /resources?type=&subject=&search= */
resourcesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { type, subject, search } = req.query as Record<string, string | undefined>;
    const bookmarked = new Set(readBookmarkIds());

    let list = resources.map((r) => ({
      ...r,
      bookmarked: bookmarked.has(r.id) || r.bookmarked,
    }));

    if (type) list = list.filter((r) => r.type === type);
    if (subject) list = list.filter((r) => r.subject.toLowerCase() === subject.toLowerCase());
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((r) => r.title.toLowerCase().includes(q));
    }

    res.json(list);
  }),
);

/** GET /resources/types - not in the original mock contract, but handy for
 *  a client that wants resourceTypeLabels without bundling them itself. */
resourcesRouter.get(
  "/types",
  asyncHandler(async (_req, res) => {
    res.json(resourceTypeLabels);
  }),
);

/** POST /resources/:id/bookmark  Body: { bookmarked: boolean } */
resourcesRouter.post(
  "/:id/bookmark",
  asyncHandler(async (req, res) => {
    const { bookmarked } = req.body ?? {};
    const current = new Set(readBookmarkIds());
    if (bookmarked) current.add(req.params.id);
    else current.delete(req.params.id);
    setCollection(BOOKMARKS_COLLECTION, [...current]);
    res.json({ success: true });
  }),
);
