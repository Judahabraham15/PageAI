import type { DashboardApi } from "@/services/dashboard.api";
import { Icon } from "./icons";

type Dashboard = Awaited<ReturnType<typeof DashboardApi.getDashboard>>;

function StatCard({
  icon,
  iconClass,
  label,
  value,
  sub,
  children,
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  iconClass: string;
  label: string;
  value: string;
  sub?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="glass-card flex flex-col rounded-2xl p-4.5">
      <div className="flex items-center gap-2">
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon name={icon} className="h-4 w-4" />
        </div>
        <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-faint">{label}</span>
      </div>
      <div className="mt-3 font-display text-xl font-semibold text-ink">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-ink-soft">{sub}</div>}
      {children}
    </div>
  );
}

export default function StatsRow({ student }: { student: Dashboard["student"] }) {
  const goalPercent = Math.min(100, Math.round((student.studyMinutesToday / student.studyGoalMinutes) * 100));

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
      <div className="glass-card flex flex-col justify-between rounded-2xl p-[18px]">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-signal-soft text-signal-deep">
            <Icon name="target" className="h-4 w-4" />
          </div>
          <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-faint">Today&apos;s goal</span>
        </div>
        <div className="mt-3 font-display text-xl font-semibold text-ink">
          {student.studyMinutesToday}
          <span className="text-sm font-normal text-ink-faint"> / {student.studyGoalMinutes} min</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
          <div
            className="h-full rounded-full bg-signal transition-all duration-700"
            style={{ width: `${goalPercent}%` }}
          />
        </div>
      </div>

      <StatCard
        icon="flame"
        iconClass="bg-ember-soft text-ember"
        label="Daily streak"
        value={`${student.streak} days`}
        sub="Keep it alive today"
      />

      <StatCard
        icon="clock"
        iconClass="bg-moss-soft text-moss"
        label="Study time"
        value={`${student.studyMinutesToday}m`}
        sub="today"
      />
    </div>
  );
}
