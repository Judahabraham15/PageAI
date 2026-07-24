import { Outlet, useLoaderData } from "react-router-dom";
import AppShellClient from "@/components/dashboard/AppShellClient";
import { DashboardApi } from "@/services/dashboard.api";

export async function loader() {
  const { student } = await DashboardApi.getDashboard();
  return { student };
}

export default function AppLayout() {
  const { student } = useLoaderData() as Awaited<ReturnType<typeof loader>>;

  return (
    <AppShellClient student={student}>
      <Outlet />
    </AppShellClient>
  );
}
