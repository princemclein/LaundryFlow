import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClipboardList, faPlus } from '@fortawesome/free-solid-svg-icons';

const metrics = [
  'Orders Received Today',
  'Orders In Progress',
  'Ready for Pickup',
  'Orders On Hold',
];

export default function StaffDashboard() {
  return (
    <div className="space-y-6">
      <section aria-label="Operational summary">
        <div className="mb-4">
          <h2 className="font-semibold">Operational summary</h2>
          <p className="mt-1 text-sm text-muted">
            Current order counts for your shift.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <article
              key={metric}
              className="rounded-xl border border-border bg-surface p-5 shadow-sm"
            >
              <h3 className="text-sm font-medium text-muted">{metric}</h3>
              <p className="mt-5 text-2xl font-semibold text-heading">N/A</p>
              <p className="mt-1 text-xs text-muted">Data not connected</p>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="staff-attention-heading"
        className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <header className="border-b border-border px-4 py-4 sm:px-5">
          <h2 id="staff-attention-heading" className="font-semibold">
            Orders needing attention
          </h2>
          <p className="mt-1 text-sm text-muted">
            Ready for pickup, currently on hold, or awaiting processing.
          </p>
        </header>
        <div className="@container">
          <table className="w-full wrap-anywhere @max-[42.5rem]:record-cards text-left text-sm">
            <thead className="bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">
                  Tracking number
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Customer name
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Current status
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Order date
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  View order
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-muted">
                  Order records will appear here once connected.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section
        aria-labelledby="staff-activity-heading"
        className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <header className="border-b border-border px-4 py-4 sm:px-5">
          <h2 id="staff-activity-heading" className="font-semibold">
            Recent activity
          </h2>
          <p className="mt-1 text-sm text-muted">
            Order received, status updated, payment recorded, and order released.
          </p>
        </header>
        <p className="px-4 py-12 text-center text-sm text-muted sm:px-5">
          Staff activity will appear here once connected.
        </p>
      </section>

      <section aria-labelledby="staff-quick-actions-heading">
        <h2 id="staff-quick-actions-heading" className="mb-4 font-semibold">
          Quick actions
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <a
            href="/staff/orders/new"
            className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 text-sm font-medium text-heading shadow-sm transition-colors hover:bg-background"
          >
            <FontAwesomeIcon icon={faPlus} aria-hidden="true" className="text-brand" />
            Receive New Order
          </a>
          <a
            href="/staff/orders"
            className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 text-sm font-medium text-heading shadow-sm transition-colors hover:bg-background"
          >
            <FontAwesomeIcon icon={faClipboardList} aria-hidden="true" className="text-brand" />
            View Orders
          </a>
        </div>
      </section>
    </div>
  );
}
