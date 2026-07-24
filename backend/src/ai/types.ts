/**
 * The AI provider contract. Every AI-touching route (see routes/ai.routes.ts,
 * routes/tutor.routes.ts, routes/chat.routes.ts, routes/studyguides.routes.ts)
 * calls through this interface instead of talking to a model directly, so
 * swapping the implementation (template -> Gemma -> something else later)
 * is a one-file change (see ai/index.ts).
 */

export interface AiMessage {
  role: "system" | "user" | "assistant";
  content: string;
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

export interface StudyGuideResult {
  summary: string;
  keyPoints: string[];
  workedExample: { prompt: string; steps: string[] };
  quickCheck: { question: string; answer: string };
}

export interface QuizMeResult {
  question: string;
  options: string[];
  correctIndex: number;
}

/**
 * Implement this interface to plug in a real model. `chat` and `streamChat`
 * are the two primitives every other method can be built from (a "task"
 * method like `remediate` is really just: build a task-specific prompt,
 * call chat/streamChat, parse the structured result) - see
 * gemmaProvider.ts for where that composition happens once a real backend
 * is wired up.
 */
export interface AiProvider {
  chat(messages: AiMessage[]): Promise<{ reply: string }>;
  streamChat(messages: AiMessage[], onToken: (token: string) => void): Promise<void>;
  remediate(context: RemediationContext): Promise<RemediationResult>;
  generateMnemonic(concept: string, subject: string): Promise<{ mnemonic: string }>;
  explain(text: string): Promise<{ result: string }>;
  simplify(text: string): Promise<{ result: string }>;
  summarize(text: string): Promise<{ result: string }>;
  quizMe(text: string): Promise<QuizMeResult>;
  generateStudyGuide(subject: string, topic: string): Promise<StudyGuideResult>;
}
