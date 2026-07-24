import type { AiProvider } from "./types";
import { TemplateAiProvider } from "./templateProvider";
import { GemmaAiProvider } from "./gemmaProvider";

/**
 * Single switch point for which AI backend serves every /ai, /ai/tutor,
 * /chat, and /study-guides route. Controlled by AI_PROVIDER in .env:
 *   - "template" (default): canned responses, no model required.
 *   - "gemma": routes through ai/gemmaProvider.ts - see that file's
 *     top-of-file comment for what's already wired up vs. still a TODO.
 */
function createProvider(): AiProvider {
  const kind = (process.env.AI_PROVIDER ?? "template").toLowerCase();
  switch (kind) {
    case "gemma":
      return new GemmaAiProvider();
    case "template":
    default:
      return new TemplateAiProvider();
  }
}

export const aiProvider: AiProvider = createProvider();
export type { AiProvider } from "./types";
export * from "./types";
