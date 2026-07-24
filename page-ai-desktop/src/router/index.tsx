import { createHashRouter, Navigate } from "react-router-dom";
import AppLayout, { loader as appLayoutLoader } from "@/layouts/AppLayout";
import NotFound from "@/pages/NotFound";
import AppDashboardPage, { loader as AppDashboardLoader } from "@/pages/app/dashboard";
import AppStudyGuidePage, { loader as AppStudyGuideLoader } from "@/pages/app/study-guide";
import AppResourcesPage, { loader as AppResourcesLoader } from "@/pages/app/resources";
import AppAiTutorPage, { loader as AppAiTutorLoader } from "@/pages/app/ai-tutor";
import AppChatWithBookPage, { loader as AppChatWithBookLoader } from "@/pages/app/chat-with-book";
import AppPracticePage, { loader as AppPracticeLoader } from "@/pages/app/practice";
import AppCbtPage, { loader as AppCbtLoader } from "@/pages/app/cbt";
import AppMistakesPage, { loader as AppMistakesLoader } from "@/pages/app/mistakes";
import AppProfilePage from "@/pages/app/profile";
import AppSettingsPage from "@/pages/app/settings";
import AppHelpPage from "@/pages/app/help";
import AppAdminResourcesPage from "@/pages/app/admin-resources";
import AppAdminCbtPage from "@/pages/app/admin-cbt";
import AppComingSoonPage, { loader as AppComingSoonLoader } from "@/pages/app/coming-soon";
import AssistantWidget from "@/pages/assistant/AssistantWidget";


export const router = createHashRouter([
  {
    path: "/",
    element: <Navigate to="/dashboard" replace />,
  },
  {
    element: <AppLayout />,
    loader: appLayoutLoader,
    children: [
      { path: "dashboard", element: <AppDashboardPage />, loader: AppDashboardLoader },
      { path: "study-guide", element: <AppStudyGuidePage />, loader: AppStudyGuideLoader },
      { path: "resources", element: <AppResourcesPage />, loader: AppResourcesLoader },
      { path: "ai-tutor", element: <AppAiTutorPage />, loader: AppAiTutorLoader },
      { path: "chat-with-book", element: <AppChatWithBookPage />, loader: AppChatWithBookLoader },
      { path: "practice", element: <AppPracticePage />, loader: AppPracticeLoader },
      { path: "cbt", element: <AppCbtPage />, loader: AppCbtLoader },
      { path: "mistakes", element: <AppMistakesPage />, loader: AppMistakesLoader },
      { path: "profile", element: <AppProfilePage /> },
      { path: "settings", element: <AppSettingsPage /> },
      { path: "help", element: <AppHelpPage /> },
      { path: "admin/resources", element: <AppAdminResourcesPage /> },
      { path: "admin/cbt", element: <AppAdminCbtPage /> },
      { path: "coming-soon", element: <AppComingSoonPage />, loader: AppComingSoonLoader },
    ],
  },
  {

    path: "/assistant",
    element: <AssistantWidget />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
