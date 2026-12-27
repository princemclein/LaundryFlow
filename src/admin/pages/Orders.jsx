import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronDown,
  faMagnifyingGlass,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { filterOrders } from "../../utils/filterOrders";
import { getPageItems } from "../../utils/pagination";
import Pagination from "../../common/components/Pagination";

const paymentBadgeStyles = {
  Paid: "bg-accent-light text-brand",
  "Partially Paid": "bg-amber-50 text-amber-700",
  Unpaid: "bg-red-50 text-red-700",
};

const orderBadgeStyles = {
  Received: "bg-slate-100 text-slate-700",
  Washing: "bg-blue-50 text-blue-700",
  Drying: "bg-sky-50 text-sky-700",
  "Folding and Packaging": "bg-violet-50 text-violet-700",
  "Ready for Pickup": "bg-accent-light text-brand",
  Released: "bg-emerald-50 text-emerald-700",
  "On Hold": "bg-amber-50 text-amber-700",
  Cancelled: "bg-red-50 text-red-700",
};

const orderStatuses = [
  "All Statuses",
  "Received",
  "Washing",
  "Drying",
  "Folding and Packaging",
  "Ready for Pickup",
  "Released",
  "On Hold",
  "Cancelled",
];

export default function OrdersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    async function fetchOrders() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("http://localhost:5000/api/orders");
        if (!response.ok) {
          throw new Error(`Error fetching orders: ${response.statusText}`);
        }

        const data = await response.json();

        setOrders(data.orders);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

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
  const visibleOrders = getPageItems(filteredOrders, currentPage, pageSize);
  const openOrderDetails = (trackingNumber) => {
    window.history.pushState(
      {},
      "",
      `/admin/orders/${encodeURIComponent(trackingNumber)}`,
    );
    window.dispatchEvent(new PopStateEvent("popstate"));
  };

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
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
        <div className="flex flex-wrap items-end gap-3 border-b border-border p-4">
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
                placeholder="Tracking no. or name"
                className="h-11 min-w-0 sm:h-10 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-base sm:text-sm text-heading outline-none placeholder:text-muted focus:border-brand"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setPage(1);
                  }}
                  aria-label="Clear order search"
                  className="absolute right-0 top-1/2 flex size-11 sm:size-10 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-heading"
                >
                  <FontAwesomeIcon
                    icon={faXmark}
                    aria-hidden="true"
                    className="w-3"
                  />
                </button>
              )}
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <label
              htmlFor="order-status"
              className="mb-1 block text-xs font-medium text-muted"
            >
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
                className="h-11 min-w-0 sm:h-10 w-full appearance-none rounded-lg border border-border bg-background px-3 pr-10 text-sm text-heading outline-none sm:w-56 focus:border-brand"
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
          <div className="grid w-full gap-3 min-[400px]:grid-cols-2 sm:flex sm:w-auto sm:items-end">
            <div>
              <label
                htmlFor="start-date"
                className="mb-1 block text-xs font-medium text-muted"
              >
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
                className="h-11 min-w-0 sm:h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none sm:w-40 focus:border-brand"
              />
            </div>
            <div>
              <label
                htmlFor="end-date"
                className="mb-1 block text-xs font-medium text-muted"
              >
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
                className="h-11 min-w-0 sm:h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none sm:w-40 focus:border-brand"
              />
            </div>
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                  setPage(1);
                }}
                className="col-span-full h-11 w-full sm:h-10 whitespace-nowrap sm:w-auto rounded-lg border border-border px-3 text-sm font-medium text-brand transition-colors hover:bg-background"
              >
                Clear Date Filter
              </button>
            )}
          </div>
        </div>
        {invalidDateRange && (
          <p
            role="alert"
            className="border-b border-border px-4 py-2 text-sm text-red-700"
          >
            End date cannot be earlier than start date.
          </p>
        )}
        <div className="@container">
          <table className="w-full wrap-anywhere @max-[57.5rem]:record-cards text-left text-sm">
            <thead className="bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">
                  Tracking Number
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Customer
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Date Received
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Total Amount
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Payment Status
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Order Status
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {/* Render different states: loading, error, no matching orders, or the list of visible orders */}
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-4 text-center text-sm text-muted"
                  >
                    Loading orders...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={7}
                    role="alert"
                    className="px-5 py-12 text-center text-red-700"
                  >
                    {error}
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm text-muted"
                  >
                    No orders match the active filters.
                  </td>
                </tr>
              ) : (
                visibleOrders.map((order) => (
                  <tr
                    key={order.trackingNumber}
                    className="border-t border-border"
                  >
                    <td className="px-5 py-4 font-medium text-heading">
                      {order.trackingNumber}
                    </td>
                    <td className="record-subtitle px-5 py-4 text-heading">{order.customer}</td>
                    <td data-label="Date received" className="px-5 py-4 text-muted">
                      {order.dateReceived}
                    </td>
                    <td data-label="Total amount" className="px-5 py-4 font-medium text-heading">
                      {order.totalAmount}
                    </td>
                    <td data-label="Payment status" className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${paymentBadgeStyles[order.paymentStatus]}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="record-badge px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${orderBadgeStyles[order.orderStatus]}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="record-actions px-5 py-4">
                      <button
                        type="button"
                        onClick={() => openOrderDetails(order.trackingNumber)}
                        className="inline-block rounded-lg border border-border px-3 py-2 text-xs font-medium text-brand transition-colors hover:bg-background"
                        aria-label={`View order ${order.trackingNumber}`}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          ariaLabel="Orders pagination"
          currentPage={currentPage}
          itemCount={filteredOrders.length}
          itemLabel="orders"
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          pageCount={pageCount}
          pageSize={pageSize}
        />
      </section>
    </main>
  );
}
