import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronDown,
  faMagnifyingGlass,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { calculatePaymentSummary } from '../data/mockOrders';
import { filterOrders } from '../utils/filterOrders';
import { getPageItems } from '../utils/pagination';

const paymentBadgeStyles = {
  Paid: 'bg-accent-light text-brand',
  'Partially Paid': 'bg-amber-50 text-amber-700',
  Unpaid: 'bg-red-50 text-red-700',
};

const orderBadgeStyles = {
  Received: 'bg-slate-100 text-slate-700',
  Washing: 'bg-blue-50 text-blue-700',
  Drying: 'bg-sky-50 text-sky-700',
  'Folding and Packaging': 'bg-violet-50 text-violet-700',
  'Ready for Pickup': 'bg-accent-light text-brand',
  Released: 'bg-emerald-50 text-emerald-700',
  'On Hold': 'bg-amber-50 text-amber-700',
  Cancelled: 'bg-red-50 text-red-700',
};

const orderStatuses = [
  'All Statuses',
  'Received',
  'Washing',
  'Drying',
  'Folding and Packaging',
  'Ready for Pickup',
  'Released',
  'On Hold',
  'Cancelled',
];

export default function OrdersPage({ orders }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const invalidDateRange = Boolean(startDate && endDate && endDate < startDate);
  const filteredOrders = filterOrders(
    orders,
    searchQuery,
    statusFilter,
    startDate,
    endDate,
  );
  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstOrderIndex = (currentPage - 1) * pageSize;
  const lastOrderIndex = Math.min(firstOrderIndex + pageSize, filteredOrders.length);
  const visibleOrders = getPageItems(filteredOrders, currentPage, pageSize);
  const openOrderDetails = (trackingNumber) => {
    window.history.pushState(
      {},
      '',
      `/admin/orders/${encodeURIComponent(trackingNumber)}`,
    );
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <main className="min-w-0 flex-1 p-5 md:ml-64 md:h-screen md:overflow-y-auto md:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold">Orders</h1>
        <p className="mt-1 text-sm text-muted">
          Manage and monitor all laundry orders.
        </p>
      </header>

      <section
        aria-label="Orders content"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="flex flex-wrap gap-3 border-b border-border p-4 lg:items-end">
          <div className="w-full sm:max-w-md">
            <label htmlFor="order-search" className="sr-only">
              Search orders
            </label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 w-4 -translate-y-1/2 text-muted"
              />
              <input
                id="order-search"
                type="search"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Search by tracking number or customer"
                className="h-10 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-sm text-heading outline-none placeholder:text-muted focus:border-brand"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPage(1);
                  }}
                  aria-label="Clear order search"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-heading"
                >
                  <FontAwesomeIcon icon={faXmark} aria-hidden="true" className="w-3" />
                </button>
              )}
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="order-status" className="mb-1 block text-xs font-medium text-muted">
              Order status
            </label>
            <div className="relative">
              <select
                id="order-status"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setPage(1);
                }}
                className="h-10 w-full appearance-none rounded-lg border border-border bg-background px-3 pr-10 text-sm text-heading outline-none sm:w-56 focus:border-brand"
              >
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <FontAwesomeIcon
                icon={faChevronDown}
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-[calc(50%+2px)] w-2 -translate-y-1/2 text-muted"
              />
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label htmlFor="start-date" className="mb-1 block text-xs font-medium text-muted">
                Start Date
              </label>
              <input
                id="start-date"
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) => {
                  setStartDate(event.target.value);
                  setPage(1);
                }}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none sm:w-40 focus:border-brand"
              />
            </div>
            <div>
              <label htmlFor="end-date" className="mb-1 block text-xs font-medium text-muted">
                End Date
              </label>
              <input
                id="end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => {
                  setEndDate(event.target.value);
                  setPage(1);
                }}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none sm:w-40 focus:border-brand"
              />
            </div>
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                  setPage(1);
                }}
                className="h-10 whitespace-nowrap rounded-lg border border-border px-3 text-sm font-medium text-brand transition-colors hover:bg-background"
              >
                Clear Date Filter
              </button>
            )}
          </div>
        </div>
        {invalidDateRange && (
          <p role="alert" className="border-b border-border px-4 py-2 text-sm text-red-700">
            End date cannot be earlier than start date.
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full min-w-230 text-left text-sm">
            <thead className="bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Tracking Number</th>
                <th scope="col" className="px-5 py-3 font-medium">Customer</th>
                <th scope="col" className="px-5 py-3 font-medium">Date Received</th>
                <th scope="col" className="px-5 py-3 font-medium">Total Amount</th>
                <th scope="col" className="px-5 py-3 font-medium">Payment Status</th>
                <th scope="col" className="px-5 py-3 font-medium">Order Status</th>
                <th scope="col" className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-muted">
                    No orders match the active filters.
                  </td>
                </tr>
              ) : (
                visibleOrders.map((order) => (
                  <tr key={order.trackingNumber} className="border-t border-border">
                    <td className="px-5 py-4 font-medium text-heading">{order.trackingNumber}</td>
                    <td className="px-5 py-4 text-heading">{order.customer}</td>
                    <td className="px-5 py-4 text-muted">{order.dateReceived}</td>
                    <td className="px-5 py-4 font-medium text-heading">{order.totalAmount}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${paymentBadgeStyles[calculatePaymentSummary(order).paymentStatus]}`}>
                        {calculatePaymentSummary(order).paymentStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${orderBadgeStyles[order.orderStatus]}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => openOrderDetails(order.trackingNumber)}
                        className="inline-block rounded-lg border border-border px-3 py-2 text-xs font-medium text-brand transition-colors hover:bg-background"
                        aria-label={`View order ${order.trackingNumber}`}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <nav
          aria-label="Orders pagination"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3"
        >
          <p className="text-sm text-muted" aria-live="polite">
            Showing {filteredOrders.length === 0 ? 0 : firstOrderIndex + 1}–{lastOrderIndex} of {filteredOrders.length} orders
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-muted">
              Rows per page
              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
                className="h-9 rounded-lg border border-border bg-background px-2 text-sm text-heading"
              >
                {[5, 10, 20, 50].map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </label>
            <span className="text-sm text-muted">
              Page {currentPage} of {pageCount}
            </span>
            <div className="flex gap-2">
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
          </div>
        </nav>
      </section>
    </main>
  );
}
