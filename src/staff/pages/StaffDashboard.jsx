import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClipboardList, faPlus } from '@fortawesome/free-solid-svg-icons';

import { ActivityList } from '../../admin/pages/RecentActivity';
import { useAnalytics } from '../../utils/useAnalytics';

export default function StaffDashboard() {
  const { data, error } = useAnalytics('dashboard?view=staff');
  const counts = data?.counts;
  const metrics = data ? [
    ['Orders Received Today', data.receivedToday],
    ['Orders In Progress', counts.Washing + counts.Drying + counts['Folding and Packaging']],
    ['Ready for Pickup', counts['Ready for Pickup']],
    ['Orders On Hold', counts['On Hold']],
  ] : [];
  return (
    <div className="space-y-6">
      <section aria-label="Operational summary">
        <div className="mb-4">
          <h2 className="font-semibold">Operational summary</h2>
          <p className="mt-1 text-sm text-muted">
            Current order counts across the shop.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {!data && <p role={error ? 'alert' : 'status'}>{error || 'Loading dashboard…'}</p>}
          {metrics.map(([metric, value]) => (
            <article
              key={metric}
              className="rounded-xl border border-border bg-surface p-5 shadow-sm"
            >
              <h3 className="text-sm font-medium text-muted">{metric}</h3>
              <p className="mt-5 text-2xl font-semibold text-heading">{value}</p>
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
              {data?.attention.map((order) => (
                <tr key={order.trackingNumber} className="border-t border-border">
                  <td className="px-5 py-4 font-medium">{order.trackingNumber}</td>
                  <td className="record-subtitle px-5 py-4">{order.customer}</td>
                  <td data-label="Status" className="px-5 py-4">{order.status}</td>
                  <td data-label="Order date" className="px-5 py-4">{order.dateReceived}</td>
                  <td className="record-actions px-5 py-4">
                    <a className="font-medium text-brand hover:underline"
                      href={`/staff/orders/${encodeURIComponent(order.trackingNumber)}`}>View Order</a>
                  </td>
                </tr>
              ))}
              {data?.attention.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-muted">No orders need attention.</td></tr>
              )}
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
        {data && <ActivityList activity={data.activity} base="/staff/orders" />}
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
