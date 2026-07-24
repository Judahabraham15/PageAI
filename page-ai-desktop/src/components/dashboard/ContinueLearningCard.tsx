import { Link } from "react-router-dom";
import type { DashboardApi } from "@/services/dashboard.api";
import { resourceTypeLabels } from "@/lib/learn-data";
import { Icon } from "./icons";

type Dashboard = Awaited<ReturnType<typeof DashboardApi.getDashboard>>;

export default function ContinueLearningCard({
  latestResource,
}: {
  latestResource: Dashboard["latestResource"];
}) {
  return (
    <div className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-7">
      <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-signal/10 blur-3xl" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-signal">
            <Icon name="play" className="h-3.5 w-3.5" />
            Continue learning
          </div>

          {latestResource ? (
            <>
              <h2 className="mt-3 font-display text-xl font-semibold text-ink sm:text-2xl">
                {latestResource.title}
              </h2>
              <p className="mt-1.5 text-sm text-ink-soft">
                {latestResource.subject} &middot; {resourceTypeLabels[latestResource.type]}
              </p>

              <Link
                to="/resources"
                className="group mt-5 inline-flex items-center gap-2 rounded-full bg-signal px-5 py-3 text-sm font-medium text-white shadow-lift transition-transform hover:-translate-y-0.5 hover:bg-signal-deep"
              >
                Continue reading
                <Icon name="arrowRight" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </>
          ) : (
            <>
              <h2 className="mt-3 font-display text-xl font-semibold text-ink sm:text-2xl">Nothing read yet</h2>
              <p className="mt-1.5 text-sm text-ink-soft">
                Open something from the Resource Library and it'll show up here.
              </p>

              <Link
                to="/resources"
                className="group mt-5 inline-flex items-center gap-2 rounded-full bg-signal px-5 py-3 text-sm font-medium text-white shadow-lift transition-transform hover:-translate-y-0.5 hover:bg-signal-deep"
              >
                Browse Resource Library
                <Icon name="arrowRight" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
