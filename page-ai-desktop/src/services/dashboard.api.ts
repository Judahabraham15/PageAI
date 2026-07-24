import { mockResponse } from "@/lib/api";
import {
  student,
  // pickGreeting,
  aiRecommendation,
  recentActivity,
  upcomingRevision,
  quickActions,
} from "@/lib/dashboard-data";
import { ResourceApi } from "./resource.api";

export const DashboardApi = {
  async getDashboard() {
    // "Continue learning" is driven by whatever was actually opened last
    // in the Resource Library, not a hardcoded subject/topic.
    const latestResource = await ResourceApi.getLatestOpenedResource();

    return mockResponse({
      student,
      // greeting: pickGreeting(),
      latestResource,
      aiRecommendation,
      recentActivity,
      upcomingRevision,
      quickActions,
    });
  },
};
