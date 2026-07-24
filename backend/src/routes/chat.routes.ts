import { Router } from "express";
import multer from "multer";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { chatSources, bookPersonas, bookGameChips } from "../seed/seedData";
import { aiProvider } from "../ai";
import type { AiMessage } from "../ai";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

export const chatRouter = Router();

/** GET /chat/sources */
chatRouter.get(
  "/sources",
  asyncHandler(async (_req, res) => {
    res.json(chatSources);
  }),
);

/** GET /chat/personas - not in the original mock contract as an HTTP
 *  route (it was a synchronous getter on the frontend), exposed here so a
 *  real client can fetch it instead of bundling the data itself. */
chatRouter.get(
  "/personas",
  asyncHandler(async (_req, res) => {
    res.json({ personas: bookPersonas, games: bookGameChips });
  }),
);

/** POST /chat/:sourceId/message  Body: { message: string } */
chatRouter.post(
  "/:sourceId/message",
  asyncHandler(async (req, res) => {
    const source = chatSources.find((s) => s.id === req.params.sourceId);
    if (!source) throw ApiError.notFound(`Unknown chat source "${req.params.sourceId}"`);

    const { message } = req.body ?? {};
    if (!message) throw new ApiError("message is required", 400);

    const messages: AiMessage[] = [
      {
        role: "system",
        content: `You are helping a student read and understand "${source.title}" (${source.subject}). Answer using the book's content, and keep answers exam-focused.`,
      },
      { role: "user", content: message },
    ];

    const { reply } = await aiProvider.chat(messages);
    res.json({ reply });
  }),
);

/** POST /chat/upload - user-provided PDF/textbook as a new chat source.
 *  multipart/form-data, field name "file". */
chatRouter.post(
  "/upload",
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError("file is required", 400);

    res.json({
      id: `upload-${Date.now()}`,
      title: req.file.originalname || "Uploaded document",
      subject: "General",
      chapters: 1,
    });
  }),
);
