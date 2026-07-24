import { Router } from "express";
import multer from "multer";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { aiProvider } from "../ai";
import type { AiMessage, RemediationContext } from "../ai";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

export const aiRouter = Router();

function parseMessages(body: unknown): AiMessage[] {
  const messages = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new ApiError("messages (non-empty array) is required", 400);
  }
  return messages as AiMessage[];
}

/** POST /ai/chat  Body: { messages: AiMessage[] }
 *  Non-streaming variant - single canned/whole reply. */
aiRouter.post(
  "/chat",
  asyncHandler(async (req, res) => {
    const messages = parseMessages(req.body);
    const { reply } = await aiProvider.chat(messages);
    res.json({ reply });
  }),
);

/** POST /ai/chat/stream  Body: { messages: AiMessage[] }
 *  Server-Sent Events variant - emits `data: <token>\n\n` per chunk as the
 *  model generates it, then a final `event: done`. This is the production
 *  counterpart to the frontend's old in-memory `streamChat` mock - a real
 *  client should open this with EventSource (GET) or a fetch+ReadableStream
 *  (POST, which is what's used here since the request needs a body). */
aiRouter.post(
  "/chat/stream",
  asyncHandler(async (req, res) => {
    const messages = parseMessages(req.body);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    try {
      await aiProvider.streamChat(messages, (token) => {
        res.write(`data: ${JSON.stringify({ token })}\n\n`);
      });
      res.write("event: done\ndata: {}\n\n");
    } catch (err) {
      res.write(`event: error\ndata: ${JSON.stringify({ message: err instanceof Error ? err.message : "stream failed" })}\n\n`);
    } finally {
      res.end();
    }
  }),
);

/** POST /ai/remediate  Body: RemediationContext
 *  The core tutoring loop: given a wrong answer, returns an explanation,
 *  misconception diagnosis, mnemonic, and a follow-up question. */
aiRouter.post(
  "/remediate",
  asyncHandler(async (req, res) => {
    const context = req.body as RemediationContext;
    if (!context?.subject || !context?.topic || !context?.questionStem) {
      throw new ApiError("subject, topic, and questionStem are required", 400);
    }
    const result = await aiProvider.remediate(context);
    res.json(result);
  }),
);

/** POST /ai/mnemonic  Body: { concept: string, subject: string } */
aiRouter.post(
  "/mnemonic",
  asyncHandler(async (req, res) => {
    const { concept, subject } = req.body ?? {};
    if (!concept) throw new ApiError("concept is required", 400);
    const result = await aiProvider.generateMnemonic(concept, subject ?? "");
    res.json(result);
  }),
);

/** POST /ai/explain  Body: { text: string }
 *  Desktop Assistant quick action: explain a selected/copied passage. */
aiRouter.post(
  "/explain",
  asyncHandler(async (req, res) => {
    const { text } = req.body ?? {};
    if (!text) throw new ApiError("text is required", 400);
    res.json(await aiProvider.explain(text));
  }),
);

/** POST /ai/simplify  Body: { text: string }
 *  Desktop Assistant quick action: rewrite at a lower reading level. */
aiRouter.post(
  "/simplify",
  asyncHandler(async (req, res) => {
    const { text } = req.body ?? {};
    if (!text) throw new ApiError("text is required", 400);
    res.json(await aiProvider.simplify(text));
  }),
);

/** POST /ai/summarize  Body: { text: string }
 *  Desktop Assistant quick action: condense to core points. */
aiRouter.post(
  "/summarize",
  asyncHandler(async (req, res) => {
    const { text } = req.body ?? {};
    if (!text) throw new ApiError("text is required", 400);
    res.json(await aiProvider.summarize(text));
  }),
);

/** POST /ai/quiz-me  Body: { text: string }
 *  Desktop Assistant quick action: turn a passage into a quick self-test. */
aiRouter.post(
  "/quiz-me",
  asyncHandler(async (req, res) => {
    const { text } = req.body ?? {};
    if (!text) throw new ApiError("text is required", 400);
    res.json(await aiProvider.quizMe(text));
  }),
);

/** POST /ai/vision - document/image understanding (e.g. a photographed
 *  textbook page). multipart/form-data: file field "file", optional
 *  "prompt" field. TEMPLATE ONLY - not implemented against a real vision
 *  model yet; wire this up alongside gemmaProvider.ts when ready (Gemma's
 *  multimodal checkpoints, or a separate vision-capable model/runtime). */
aiRouter.post(
  "/vision",
  upload.single("file"),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError("file is required", 400);
    res.json({ description: "(template) Image analysis is not yet implemented." });
  }),
);

/** POST /ai/documents - long-document processing (e.g. an uploaded PDF for
 *  Chat with Book). Body: { fileId: string }. TEMPLATE ONLY - not
 *  implemented yet; the intended flow is: extract text (see the frontend's
 *  src/lib/pdfExtract.ts for the client-side approach, or do it
 *  server-side with a PDF text-extraction library), then chunk/embed/index
 *  it for retrieval-augmented chat. */
aiRouter.post(
  "/documents",
  asyncHandler(async (req, res) => {
    const { fileId } = req.body ?? {};
    if (!fileId) throw new ApiError("fileId is required", 400);
    res.json({ chapters: 1, summary: "(template) Document processing is not yet implemented." });
  }),
);
