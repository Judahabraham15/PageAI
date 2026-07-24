import type { DashboardApi } from "@/services/dashboard.api";

type Dashboard = Awaited<ReturnType<typeof DashboardApi.getDashboard>>;

export default function Greeting({
  student,
}: {
  student?: Dashboard["student"];
}) {
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-[1.75rem]">
        Hello{student?.name ? `, ${student.name}` : ""} 👋
      </h1>
      <p className="mt-1.5 text-sm text-ink-soft">
        Let's pick up right where you left off.
      </p>
    </div>
  );
}
