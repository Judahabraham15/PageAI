import { fetchApi } from "@/lib/api/http";

/**
 * Wired to the real Page.AI backend. NOTE: per the Gemma integration
 * handoff, tutor.routes.ts was NOT touched this session ("worth checking")
 * - the routes below are wired per the route list in BACKEND_FOLDER_GUIDE.md
 * (mounted at /ai/tutor), but haven't been confirmed working end-to-end the
 * way chat/remediate/mnemonic/etc. were. Test against a running backend
 * before relying on this, and check tutor.routes.ts if something 404s.
 */

import type { IconName } from "@/components/dashboard/icons";

export interface TutorCapability {
  id: string;
  label: string;
  description: string;
  icon?: IconName;
}

export const TutorApi = {
  /** GET /ai/tutor/capabilities */
  async getCapabilities(): Promise<{
    capabilities: TutorCapability[];
    examplePrompts: string[];
  }> {
    return fetchApi("/ai/tutor/capabilities");
  },

  /**
   * POST /ai/tutor/message
   * Body: { message: string }
   * Can be slow in "gemma" mode (see handoff) - show a loading/thinking
   * state at the call site, this doesn't stream.
   */
  async sendMessage(message: string): Promise<{ reply: string }> {
    return fetchApi("/ai/tutor/message", { method: "POST", body: { message } });
  },
};