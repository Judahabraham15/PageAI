

/**
 * Wired to the real Page.AI backend (see BACKEND_FOLDER_GUIDE.md, the Gemma
 * integration handoff, and src/routes/ai.routes.ts). The backend switches
 * between the template provider and the live Gemma model via its own
 * AI_PROVIDER env var, so the `provider` param here is accepted for
 * API-surface compatibility with existing call sites but is no longer sent
 * - the backend, not the client, decides which provider serves the request.
 *
 * analyzeImage/processDocument now call the real /ai/vision and
 * /ai/documents routes - those routes exist and respond, they just return
 * template placeholder text server-side (not implemented against a real
 * model yet per ai.routes.ts's comments), so the UI will show a canned
 * "(template) ... not yet implemented" string from the backend rather than
 * the old client-side "(mock) ..." one. Functionally equivalent for now,
 * just correctly routed through the real endpoint instead of skipping it.
 */

import { fetchApi, fetchApiStream } from "../lib/api/http";

export type AiProvider = "gemma-ondevice" | "cloud";

export interface AiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiStructuredRequest<TSchema = unknown> {
  task: string;
  provider?: AiProvider;
  context: Record<string, unknown>;
  responseSchema: TSchema;
}

export interface RemediationContext {
  subject: string;
  topic: string;
  questionStem: string;
  studentChosenOption: string;
  correctOption: string;
  masteryScore: number;
  readingLevelHint?: string;
  recentMistakesSameTopic?: string[];
}

export interface RemediationResult {
  explanation: string;
  misconceptionSummary: string;
  mnemonic: string;
  followUpQuestion: {
    stem: string;
    options: string[];
    correctIndex: number;
  };
  difficultyAdjustment: "easier" | "same" | "harder";
}

export const AiApi = {
  /** POST /ai/chat */
  async chat(
    messages: AiMessage[],
    _provider: AiProvider = "gemma-ondevice",
  ): Promise<{ reply: string }> {
    return fetchApi("/ai/chat", { method: "POST", body: { messages } });
  },

  /**
   * POST /ai/chat/stream (path not confirmed - see http.ts fetchApiStream
   * comment for the framing assumption this relies on).
   */
  async streamChat(
    messages: AiMessage[],
    onToken: (token: string) => void,
    _provider: AiProvider = "gemma-ondevice",
  ): Promise<void> {
    await fetchApiStream("/ai/chat/stream", { messages }, onToken);
  },

  /** POST /ai/remediate */
  async remediate(context: RemediationContext): Promise<RemediationResult> {
    return fetchApi("/ai/remediate", { method: "POST", body: context });
  },

  /** POST /ai/mnemonic */
  async generateMnemonic(concept: string, subject: string): Promise<{ mnemonic: string }> {
    return fetchApi("/ai/mnemonic", { method: "POST", body: { concept, subject } });
  },

  /** POST /ai/explain */
  async explain(text: string): Promise<{ result: string }> {
    return fetchApi("/ai/explain", { method: "POST", body: { text } });
  },

  /** POST /ai/simplify */
  async simplify(text: string): Promise<{ result: string }> {
    return fetchApi("/ai/simplify", { method: "POST", body: { text } });
  },

  /** POST /ai/summarize */
  async summarize(text: string): Promise<{ result: string }> {
    return fetchApi("/ai/summarize", { method: "POST", body: { text } });
  },

  /** POST /ai/quiz-me */
  async quizMe(text: string): Promise<{
    question: string;
    options: string[];
    correctIndex: number;
  }> {
    return fetchApi("/ai/quiz-me", { method: "POST", body: { text } });
  },

  /**
   * POST /ai/vision - multipart/form-data, field "file" + optional "prompt".
   * Backend route exists but is template-only (see ai.routes.ts) - the
   * response will be a canned "not yet implemented" string until a real
   * vision model is wired in, same as gemmaProvider.ts's other methods
   * before this session's work.
   */
  async analyzeImage(file: File, prompt: string): Promise<{ description: string }> {
    const form = new FormData();
    form.append("file", file);
    if (prompt) form.append("prompt", prompt);
    return fetchApi("/ai/vision", { method: "POST", body: form });
  },

  /**
   * POST /ai/documents  Body: { fileId: string }
   * Backend route exists but is template-only (see ai.routes.ts) - same
   * "not yet implemented" caveat as analyzeImage above.
   */
  async processDocument(fileId: string): Promise<{ chapters: number; summary: string }> {
    return fetchApi("/ai/documents", { method: "POST", body: { fileId } });
  },
};