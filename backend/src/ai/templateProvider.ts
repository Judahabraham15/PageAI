import type {
  AiMessage,
  AiProvider,
  QuizMeResult,
  RemediationContext,
  RemediationResult,
  StudyGuideResult,
} from "./types";

/**
 * Default provider. No model attached - every method returns a templated,
 * clearly-labelled placeholder response with the right shape, so every
 * route works end-to-end (and the frontend can be pointed at this backend)
 * before any real inference is wired up.
 *
 * This is a straight port of the logic that used to live in the frontend's
 * mock services (src/services/ai.api.ts, tutor.api.ts, studyguide.api.ts) -
 * moved here so it now lives behind an HTTP boundary instead of in the
 * client bundle. Swap AI_PROVIDER=gemma in .env (and finish
 * gemmaProvider.ts) to replace this with real output.
 */
export class TemplateAiProvider implements AiProvider {
  async chat(messages: AiMessage[]): Promise<{ reply: string }> {
    const last = messages[messages.length - 1]?.content ?? "";
    return { reply: `(template) Thinking about: "${last}"` };
  }

  async streamChat(messages: AiMessage[], onToken: (token: string) => void): Promise<void> {
    const { reply } = await this.chat(messages);
    for (const word of reply.split(" ")) {
      onToken(word + " ");
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  async remediate(context: RemediationContext): Promise<RemediationResult> {
    return {
      explanation: `Let's break down why "${context.studentChosenOption}" doesn't fit here, and rebuild toward "${context.correctOption}".`,
      misconceptionSummary: "A common mix-up between two related ideas in this topic.",
      mnemonic: `Remember: think of ${context.topic} as a pattern, not a single fact.`,
      followUpQuestion: {
        stem: `A related question about ${context.topic}...`,
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctIndex: 1,
      },
      difficultyAdjustment: "same",
    };
  }

  async generateMnemonic(concept: string, _subject: string): Promise<{ mnemonic: string }> {
    return { mnemonic: `A short memory hook for "${concept}".` };
  }

  async explain(text: string): Promise<{ result: string }> {
    const snippet = text.trim().slice(0, 140);
    return {
      result: `Here's what this is saying, in plain terms: "${snippet}${text.length > 140 ? "..." : ""}" breaks down into one core idea, restated simply so it's easier to hold onto - then you can trace back to the original wording once the idea itself makes sense.`,
    };
  }

  async simplify(text: string): Promise<{ result: string }> {
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    return {
      result: `A simpler version of that ${wordCount}-word passage: the same idea, shorter sentences, everyday words instead of technical ones - same meaning, easier first read.`,
    };
  }

  async summarize(text: string): Promise<{ result: string }> {
    const sentences = text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const lead = sentences[0] ?? text.trim();
    return {
      result: `In short: ${lead}${sentences.length > 1 ? " That's the core of it - the rest of the passage builds on or supports this point." : ""}`,
    };
  }

  async quizMe(text: string): Promise<QuizMeResult> {
    const snippet = text.trim().slice(0, 100);
    return {
      question: `Based on what you just copied, which best captures the main idea of: "${snippet}${text.length > 100 ? "..." : ""}"?`,
      options: [
        "The core idea, stated accurately",
        "A related but different idea",
        "The opposite of what's stated",
        "An unrelated detail from the passage",
      ],
      correctIndex: 0,
    };
  }

  async generateStudyGuide(subject: string, topic: string): Promise<StudyGuideResult> {
    return {
      summary: `${topic} is a core ${subject} topic. This guide breaks it into the ideas you actually get tested on, in the order that makes them click.`,
      keyPoints: [
        `Start from the definition of ${topic.toLowerCase()} - most mistakes come from a shaky grip on this, not from the harder steps later.`,
        `Connect ${topic.toLowerCase()} to one thing you already know in ${subject} - new ideas stick better when they're anchored to something familiar.`,
        `Watch for the most common trap: mixing up when to apply this idea versus a similar-looking one nearby in the syllabus.`,
        `Practice with numbers/examples before trying to explain it in words - the mechanics come first, the explanation gets easier once they're automatic.`,
      ],
      workedExample: {
        prompt: `A typical ${topic} question, worked step by step:`,
        steps: [
          "Identify exactly what's being asked and what's given.",
          `Apply the core ${topic.toLowerCase()} relationship to connect them.`,
          "Check the units/logic make sense before finalising.",
          "State the answer clearly, with the reasoning visible.",
        ],
      },
      quickCheck: {
        question: `In one sentence, why does ${topic.toLowerCase()} matter for the rest of ${subject}?`,
        answer:
          "There's no single right answer here - the point is retrieval, not multiple choice. If you can say it in your own words without looking back, you've got it.",
      },
    };
  }
}
