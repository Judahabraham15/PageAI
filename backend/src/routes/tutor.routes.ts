import { Router } from "express";
import { asyncHandler, ApiError } from "../middleware/errorHandler";
import { tutorCapabilities, tutorExamplePrompts } from "../seed/seedData";
import { aiProvider } from "../ai";
import type { AiMessage } from "../ai";

export const tutorRouter = Router();

/** GET /ai/tutor/capabilities */
tutorRouter.get(
  "/capabilities",
  asyncHandler(async (_req, res) => {
    res.json({ capabilities: tutorCapabilities, examplePrompts: tutorExamplePrompts });
  }),
);

/** POST /ai/tutor/message  Body: { message: string }
 *  Routes through the shared AI provider (see ../ai) - template mode
 *  returns a canned reply, gemma mode calls the local Gemma runtime. */
tutorRouter.post(
  "/message",
  asyncHandler(async (req, res) => {
    const { message } = req.body ?? {};
    if (!message) throw new ApiError("message is required", 400);

    const messages: AiMessage[] = [
      {
        role: "system",
        content:
          "You are Page.AI's tutor for a Nigerian secondary/university student preparing for WAEC/JAMB/NECO. Be encouraging, concrete, and exam-focused.",
      },
      { role: "user", content: message },
    ];

    const { reply } = await aiProvider.chat(messages);
    res.json({ reply });
  }),
);
