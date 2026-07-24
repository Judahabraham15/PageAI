/**
 * The backend is real again (see BACKEND_FOLDER_GUIDE.md and the Gemma
 * integration handoff) - this reintroduces the base URL config that the
 * Batch 1 cleanup removed. If that cleanup also removed something auth
 * related that this depends on, check with whoever did it before relying
 * on this.
 *
 * mockResponse()/MOCK_LATENCY_MS still exist below for call sites not yet
 * migrated off mock mode (currently: practice.api.ts, and the two
 * placeholder methods in ai.api.ts that the backend hasn't implemented -
 * analyzeImage/processDocument).
 */

/** Base URL of the Page.AI backend (backend/src/index.ts, default PORT=4000). */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000";

/** Artificial latency for mock responses, so loading states are visible
 *  during development. Set to 0 for instant resolution. */
export const MOCK_LATENCY_MS = 0;