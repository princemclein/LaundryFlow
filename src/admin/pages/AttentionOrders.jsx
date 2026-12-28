import { useAnalytics, peso } from '../../utils/useAnalytics';
import { useState } from 'react';
import {
  getPageItems,
  ORDERS_PER_PAGE,
  shouldPaginateOrders,
} from '../../utils/pagination';

const PREVIEW_LIMIT = 5;

export function AttentionOrdersTable({ orders = [], preview = false }) {
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(orders.length / ORDERS_PER_PAGE);
  const currentPage = Math.min(page, Math.max(pageCount, 1));
  const visibleOrders = preview
    ? orders.slice(0, PREVIEW_LIMIT)
    : getPageItems(orders, currentPage);

  return (
    <div>
      <div className="@container">
      <table className="w-full wrap-anywhere @max-[42.5rem]:record-cards text-left text-sm">
        <thead className="bg-background text-xs uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="px-5 py-3 font-medium">
              Tracking number
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Customer
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Status
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Est. completion
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Balance due
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-5 py-12 text-center text-muted">
                No orders need attention.
              </td>
            </tr>
          ) : (
            visibleOrders.map((order) => (
              <tr
                key={order.trackingNumber}
                className="border-t border-border"
              >
                <td className="px-5 py-4 font-medium">
                  <a href={`/admin/orders/${encodeURIComponent(order.trackingNumber)}`} className="text-brand hover:underline">
                    {order.trackingNumber}
                  </a>
                </td>
                <td className="record-subtitle px-5 py-4">{order.customer}</td>
                <td data-label="Status" className="px-5 py-4">{order.status}</td>
                <td data-label="Est. completion" className="px-5 py-4">{order.estimatedCompletion ?? 'Not set'}</td>
                <td data-label="Balance due" className="px-5 py-4">{peso(order.balance)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
      </div>
      {!preview && shouldPaginateOrders(orders.length) && (
      <nav
        aria-label="Attention orders pagination"
        className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
      >
        <p className="text-sm text-muted" aria-live="polite">
          Page {currentPage} of {pageCount}
        </p>
        <div className="grid grid-cols-2 gap-2 max-sm:*:min-h-11 sm:flex">
          <button
            type="button"
            onClick={() => setPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-heading hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage === pageCount}
            className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-heading hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </nav>
      )}
    </div>
  );
}

export default function AttentionOrdersPage() {
  const { data, error } = useAnalytics('dashboard?view=attention');
  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <a
        href="/admin/dashboard"
        className="text-sm font-medium text-brand hover:underline"
      >
        Back to dashboard
      </a>
      <header className="mb-8 mt-5">
        <h1 className="text-2xl font-semibold">Orders needing attention</h1>
        <p className="mt-1 text-sm text-muted">
          Review orders that need follow-up.
        </p>
      </header>
      <section
        aria-label="All orders needing attention"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        {data ? <AttentionOrdersTable orders={data.attention} /> : (
          <p className="p-5" role={error ? 'alert' : 'status'}>{error || 'Loading orders…'}</p>
        )}
      </section>
    </main>
  );
}
