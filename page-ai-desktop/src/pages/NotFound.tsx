import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="paper-grain flex min-h-screen flex-col items-center justify-center gap-3 bg-paper px-6 text-center">
      <h1 className="font-display text-2xl font-semibold text-ink">Page not found</h1>
      <p className="max-w-sm text-sm text-ink-soft">
        This screen doesn&apos;t exist yet. Let&apos;s get you back to the dashboard.
      </p>
      <Link
        to="/dashboard"
        className="mt-3 inline-flex items-center gap-2 rounded-full bg-cta px-5 py-3 text-sm font-medium text-cta-text transition-transform hover:-translate-y-0.5 hover:bg-signal-deep"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
