import { useAnalytics, peso, manilaTime } from '../../utils/useAnalytics';

export function ActivityList({ activity, base = '/admin/orders' }) {
  if (!activity.length) return <p className="px-5 py-12 text-center text-sm text-muted">No recent activity.</p>;
  return (
    <ul className="divide-y divide-border">
      {activity.map((event, index) => (
        <li key={index} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-sm">
          <div>
            <a className="wrap-anywhere font-medium text-brand hover:underline"
              href={`${base}/${encodeURIComponent(event.trackingNumber)}`}>
              {event.trackingNumber}
            </a>
            <p className="mt-1">{event.amount != null ? `Payment received · ${peso(event.amount)}`
              : event.status === 'Received' ? 'Order received' : `Status updated · ${event.status}`}</p>
          </div>
          <time dateTime={event.occurredAt} className="text-xs text-muted">{manilaTime(event.occurredAt)}</time>
        </li>
      ))}
    </ul>
  );
}

export function RecentActivitySection({ fullPage = false, activity }) {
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
      <ActivityList activity={activity} />
    </section>
  );
}

export default function RecentActivityPage() {
  const { data, error } = useAnalytics('dashboard?view=activity');
  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <a
        href="/admin/dashboard"
        className="text-sm font-medium text-brand hover:underline"
      >
        Back to dashboard
      </a>
      {data ? <RecentActivitySection fullPage activity={data.activity} /> : (
        <p className="mt-5" role={error ? 'alert' : 'status'}>{error || 'Loading activity…'}</p>
      )}
    </main>
  );
}
