import { mockResponse } from "@/lib/api";
import { localGet, localSet } from "@/lib/localStore";

export interface AppSettings {
  dailyReminder: boolean;
  streakAlerts: boolean;
  aiTips: boolean;
  timedByDefault: boolean;
  downloadOnWifi: boolean;
  theme: "light" | "soft" | "dark";
}

const DEFAULT_SETTINGS: AppSettings = {
  dailyReminder: true,
  streakAlerts: true,
  aiTips: false,
  timedByDefault: false,
  downloadOnWifi: true,
  theme: "light",
};

const STORE_KEY = "settings";

export const SettingsApi = {
  /**
   * GET /settings
   */
  async getSettings(): Promise<AppSettings> {
    return mockResponse(localGet(STORE_KEY, DEFAULT_SETTINGS));
  },

  /**
   * PATCH /settings
   */
  async updateSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
    const next = { ...localGet(STORE_KEY, DEFAULT_SETTINGS), ...patch };
    localSet(STORE_KEY, next);
    return mockResponse(next);
  },
};
