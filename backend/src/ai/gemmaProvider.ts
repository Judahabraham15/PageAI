import type {
  AiMessage,
  AiProvider,
  QuizMeResult,
  RemediationContext,
  RemediationResult,
  StudyGuideResult,
} from "./types";
import { TemplateAiProvider } from "./templateProvider";

export class GemmaAiProvider implements AiProvider {
  private baseUrl: string;
  private model: string;
  private timeoutMs: number;
  private fallback = new TemplateAiProvider();

  constructor(options?: { baseUrl?: string; model?: string; timeoutMs?: number }) {
    this.baseUrl = options?.baseUrl ?? process.env.GEMMA_BASE_URL ?? "http://localhost:11434";
    this.model = options?.model ?? process.env.GEMMA_MODEL ?? "gemma3";
    this.timeoutMs = options?.timeoutMs ?? Number(process.env.GEMMA_TIMEOUT_MS ?? 30000);
  }

  /** Low-level call to the Gemma runtime. Everything else is built on this. */
  private async rawChat(messages: AiMessage[], stream: false): Promise<string>;
  private async rawChat(
    messages: AiMessage[],
    stream: true,
    onToken: (token: string) => void,
  ): Promise<void>;
  private async rawChat(
    messages: AiMessage[],
    stream: boolean,
    onToken?: (token: string) => void,
  ): Promise<string | void> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const res = await fetch(`${this.baseUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model: this.model,
          messages,
          stream,
        }),
      });

      if (!res.ok) {
        throw new Error(`Gemma runtime responded ${res.status}: ${await res.text()}`);
      }

      if (!stream) {
        // Ollama's non-streaming /api/chat returns a single JSON object:
        // { message: { role, content }, done: true, ... }
        const data = (await res.json()) as { message?: { content?: string } };
        return data.message?.content ?? "";
      }

      // Ollama's streaming response is newline-delimited JSON, one object
      // per token/chunk: { message: { content: "..." }, done: boolean }
      if (!res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const chunk = JSON.parse(line) as { message?: { content?: string } };
            if (chunk.message?.content) onToken?.(chunk.message.content);
          } catch {
            // Ignore malformed lines rather than aborting the whole stream.
          }
        }
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  async chat(messages: AiMessage[]): Promise<{ reply: string }> {
    const reply = await this.rawChat(messages, false);
    return { reply };
  }

  async streamChat(messages: AiMessage[], onToken: (token: string) => void): Promise<void> {
    await this.rawChat(messages, true, onToken);
  }

  /**
   * Worked example of the "structured task" pattern: build a tutoring
   * prompt, ask the model for strict JSON matching RemediationResult, and
   * parse it. Falls back to the template provider if the model doesn't
   * return valid JSON (e.g. a small/undertrained Gemma checkpoint) so the
   * route still responds with something usable while you tune the prompt.
   */
  async remediate(context: RemediationContext): Promise<RemediationResult> {
    const prompt: AiMessage[] = [
      {
        role: "system",
        content:
          "You are a patient tutor for Nigerian secondary/university exam prep (WAEC/JAMB/NECO). " +
          "A student answered a question wrong. Diagnose the likely misconception, explain the correct " +
          "answer, give a short mnemonic, and write one follow-up multiple-choice question that checks " +
          "whether the misconception is fixed. Respond with ONLY minified JSON matching exactly this " +
          'shape, no prose, no markdown fences: {"explanation":string,"misconceptionSummary":string,' +
          '"mnemonic":string,"followUpQuestion":{"stem":string,"options":string[4],"correctIndex":number},' +
          '"difficultyAdjustment":"easier"|"same"|"harder"}',
      },
      {
        role: "user",
        content: JSON.stringify(context),
      },
    ];

    try {
      const { reply } = await this.chat(prompt);
      return JSON.parse(reply) as RemediationResult;
    } catch (err) {
      console.warn("[gemma] remediate() fell back to template - model output did not parse as JSON.", err);
      return this.fallback.remediate(context);
    }
  }

  // TODO: apply the same "prompt -> chat -> JSON.parse -> fallback" pattern
  // used in remediate() above to each of these. Left as template-provider
  // passthroughs for now.

async generateMnemonic(concept: string, subject: string): Promise<{ mnemonic: string }> {
  const prompt: AiMessage[] = [
    {
      role: "system",
      content:
        "You are a tutor creating a short, memorable mnemonic to help a Nigerian secondary/university " +
        "student (WAEC/JAMB/NECO) remember a concept. Respond with ONLY minified JSON matching exactly " +
        'this shape, no prose, no markdown fences: {"mnemonic":string}',
    },
    {
      role: "user",
      content: `Subject: ${subject}\nConcept: ${concept}`,
    },
  ];

  try {
    const { reply } = await this.chat(prompt);
    return JSON.parse(reply) as { mnemonic: string };
  } catch (err) {
    console.warn("[gemma] generateMnemonic() fell back to template - model output did not parse as JSON.", err);
    return this.fallback.generateMnemonic(concept, subject);
  }
}

async explain(text: string): Promise<{ result: string }> {
  const prompt: AiMessage[] = [
    {
      role: "system",
      content:
        "You are a patient tutor for Nigerian secondary/university exam prep (WAEC/JAMB/NECO). " +
        "Explain the given text clearly, in plain language a student can follow. " +
        "STRICT LIMIT: your entire explanation must be one single continuous sentence or two, " +
        "no more than 100 words total. Do not split it into multiple parts. " +
        "Respond with ONLY minified JSON matching exactly this shape, no prose, no markdown fences: " +
        '{"result":string}',
    },
    {
      role: "user",
      content: text,
    },
  ];

  try {
    const { reply } = await this.chat(prompt);
    return JSON.parse(reply) as { result: string };
  } catch (err) {
    console.warn("[gemma] explain() fell back to template - model output did not parse as JSON.", err);
    return this.fallback.explain(text);
  }

  }

async simplify(text: string): Promise<{ result: string }> {
  const prompt: AiMessage[] = [
    {
      role: "system",
      content:
        "You are a patient tutor for Nigerian secondary/university exam prep (WAEC/JAMB/NECO). " +
        "Rewrite the given text in simpler, easier-to-understand language, keeping the same meaning. " +
        "STRICT LIMIT: your entire rewrite must be one single continuous sentence or two, " +
        "no more than 40 words total. Do not split it into multiple parts. " +
        "Respond with ONLY minified JSON matching exactly this shape, no prose, no markdown fences: " +
        '{"result":string}',
    },
    {
      role: "user",
      content: text,
    },
  ];

  try {
    const { reply } = await this.chat(prompt);
    return JSON.parse(reply) as { result: string };
  } catch (err) {
    console.warn("[gemma] simplify() fell back to template - model output did not parse as JSON.", err);
    return this.fallback.simplify(text);
  }
}

async summarize(text: string): Promise<{ result: string }> {
  const prompt: AiMessage[] = [
    {
      role: "system",
      content:
        "You are a patient tutor for Nigerian secondary/university exam prep (WAEC/JAMB/NECO). " +
        "Summarize the given text, capturing only the most important point. " +
        "STRICT LIMIT: your entire summary must be one single continuous sentence or two, " +
        "no more than 40 words total. Do not split it into multiple parts. " +
        "Respond with ONLY minified JSON matching exactly this shape, no prose, no markdown fences: " +
        '{"result":string}',
    },
    {
      role: "user",
      content: text,
    },
  ];

  try {
    const { reply } = await this.chat(prompt);
    return JSON.parse(reply) as { result: string };
  } catch (err) {
    console.warn("[gemma] summarize() fell back to template - model output did not parse as JSON.", err);
    return this.fallback.summarize(text);
  }
}

async quizMe(text: string): Promise<QuizMeResult> {
  const prompt: AiMessage[] = [
    {
      role: "system",
      content:
        "You are a patient tutor for Nigerian secondary/university exam prep (WAEC/JAMB/NECO). " +
        "Write ONE multiple-choice question testing understanding of the given text, with exactly 4 " +
        "options and one correct answer. Keep the question and each option short and concise. " +
        "Respond with ONLY minified JSON, no prose, no markdown fences. " +
        "Follow this EXACT format (the options field is always an array of 4 strings in square brackets): " +
        '{"question":"What is 2+2?","options":["3","4","5","6"],"correctIndex":1}',
    },
    {
      role: "user",
      content: text,
    },
  ];

  try {
    const { reply } = await this.chat(prompt);
    const parsed = JSON.parse(reply) as QuizMeResult;

    if (
      !Array.isArray(parsed.options) ||
      parsed.options.length !== 4 ||
      typeof parsed.correctIndex !== "number" ||
      parsed.correctIndex < 0 ||
      parsed.correctIndex > 3
    ) {
      throw new Error(`quizMe() returned malformed shape: ${JSON.stringify(parsed)}`);
    }

    return parsed;
  } catch (err) {
    console.warn("[gemma] quizMe() fell back to template - model output did not parse/validate as JSON.", err);
    return this.fallback.quizMe(text);
  }
}

async generateStudyGuide(subject: string, topic: string): Promise<StudyGuideResult> {
  return this.runStudyGuidePrompt(`Subject: ${subject}\nTopic: ${topic}`, () =>
    this.fallback.generateStudyGuide(subject, topic),
  );
}


/** Shared by both study-guide methods above - same prompt shape and
 * validation, only the user-message content and fallback differ. */
private async runStudyGuidePrompt(
  userContent: string,
  fallback: () => Promise<StudyGuideResult>,
): Promise<StudyGuideResult> {
  const prompt: AiMessage[] = [
    {
      role: "system",
      content:
        "You are a patient tutor for Nigerian secondary/university exam prep (WAEC/JAMB/NECO). " +
        "Create a short study guide for the given subject and topic. Keep everything brief: " +
        "summary in 1 sentence, exactly 3 keyPoints, workedExample with exactly 2 short steps, " +
        "and a simple quickCheck question with its answer. " +
        "Respond with ONLY minified JSON, no prose, no markdown fences. " +
        "Follow this EXACT format and structure: " +
        '{"summary":"Fractions represent parts of a whole.",' +
        '"keyPoints":["Numerator is on top","Denominator is on bottom","Can be simplified"],' +
        '"workedExample":{"prompt":"Simplify 4/8","steps":["Find GCD of 4 and 8, which is 4","Divide both by 4 to get 1/2"]},' +
        '"quickCheck":{"question":"What is 2/4 simplified?","answer":"1/2"}}',
    },
    { role: "user", content: userContent },
  ];

  try {
    const { reply } = await this.chat(prompt);
    console.log("[gemma] RAW reply for study guide:", reply);
    const parsed = JSON.parse(reply) as StudyGuideResult;

    // Validate every nesting level - a missing/malformed inner object
    // would otherwise crash the frontend far from where the real
    // problem (bad model output) actually happened.
    if (
      typeof parsed.summary !== "string" ||
      !Array.isArray(parsed.keyPoints) ||
      parsed.keyPoints.length === 0 ||
      typeof parsed.workedExample?.prompt !== "string" ||
      !Array.isArray(parsed.workedExample?.steps) ||
      parsed.workedExample.steps.length === 0 ||
      typeof parsed.quickCheck?.question !== "string" ||
      typeof parsed.quickCheck?.answer !== "string"
    ) {
      throw new Error(`generateStudyGuide returned malformed shape: ${JSON.stringify(parsed)}`);
    }

    return parsed;
  } catch (err) {
    console.warn(
      "[gemma] generateStudyGuide fell back to template - model output did not parse/validate as JSON.",
      err,
    );
    return fallback();
  }
}
}
