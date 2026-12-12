export function RecentActivitySection({ fullPage = false }) {
  const Heading = fullPage ? 'h1' : 'h2';

  return (
    <section
      aria-labelledby="activity-heading"
      className={`overflow-hidden rounded-xl border border-border bg-surface shadow-sm ${
        fullPage ? 'mt-5' : 'mt-8'
      }`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div>
          <Heading id="activity-heading" className="font-semibold">
            Recent activity
          </Heading>
          <p className="mt-1 text-sm text-muted">
            New orders, status updates, and payments.
          </p>
        </div>
        {!fullPage && (
          <a
            href="/admin/recent-activity"
            aria-label="View all recent activity"
            className="shrink-0 rounded-lg border border-border px-3 py-2 text-sm font-medium text-brand transition-colors hover:bg-background"
          >
            View all
          </a>
        )}
      </div>
      <p className="px-5 py-12 text-center text-sm text-muted">
        Activity updates will appear here.
      </p>
    </section>
  );
}

export default function RecentActivityPage() {
  return (
    <main className="min-w-0 flex-1 p-5 md:ml-64 md:h-screen md:overflow-y-auto md:p-8">
      <a
        href="/admin/dashboard"
        className="text-sm font-medium text-brand hover:underline"
      >
        Back to dashboard
      </a>
      <RecentActivitySection fullPage />
    </main>
  );
}
