import Greeting from "@/components/dashboard/Greeting";
import ContinueLearningCard from "@/components/dashboard/ContinueLearningCard";
import StatsRow from "@/components/dashboard/StatsRow";
import AIRecommendationCard from "@/components/dashboard/AIRecommendationCard";
import RecentActivity from "@/components/dashboard/RecentActivity";
import UpcomingRevision from "@/components/dashboard/UpcomingRevision";
import QuickActions from "@/components/dashboard/QuickActions";
import { DashboardApi } from "@/services/dashboard.api";
import { useLoaderData } from "react-router-dom";

export async function loader() {
  const dashboard = await DashboardApi.getDashboard();
  return { dashboard };
}

export default function DashboardPage() {
  const { dashboard } = useLoaderData() as Awaited<ReturnType<typeof loader>>;

  return (
    <div className="flex flex-col gap-6">
      <Greeting student={dashboard.student} />
      <ContinueLearningCard latestResource={dashboard.latestResource} />
      <StatsRow student={dashboard.student} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-6">
          <AIRecommendationCard aiRecommendation={dashboard.aiRecommendation} />
          <RecentActivity recentActivity={dashboard.recentActivity} />
        </div>
        <div className="flex flex-col gap-6">
          <UpcomingRevision upcomingRevision={dashboard.upcomingRevision} />
          <QuickActions quickActions={dashboard.quickActions} />
        </div>
      </div>
    </div>
  );
}
