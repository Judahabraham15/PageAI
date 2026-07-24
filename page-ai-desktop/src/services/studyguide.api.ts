import { fetchApi } from "@/lib/api/http";

export interface StudyGuide {
  id: string;
  subject: string;
  topic: string;
  createdAt: string;
  summary: string;
  keyPoints: string[];
  workedExample: { prompt: string; steps: string[] };
  quickCheck: { question: string; answer: string };
}

export const StudyGuideApi = {
  /** GET /study-guides - everything generated so far, most recent first. */
  async getGuides(): Promise<StudyGuide[]> {
    return fetchApi("/study-guides");
  },

  async generate(subject: string, topic: string): Promise<StudyGuide> {
    return fetchApi("/study-guides", {
      method: "POST",
      body: { subject, topic },
    });
  },

  /** DELETE /study-guides/:id */
  async deleteGuide(id: string): Promise<void> {
    await fetchApi<void>(`/study-guides/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
