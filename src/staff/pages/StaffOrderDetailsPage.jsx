import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { updateStaffOrderStatus } from '../utils/updateStaffOrderStatus';

const orderStatuses = [
  'Received',
  'Washing',
  'Drying',
  'Folding and Packaging',
  'Ready for Pickup',
  'Released',
  'On Hold',
  'Cancelled',
];

const statusBadgeStyles = {
  Received: 'bg-slate-100 text-slate-700',
  Washing: 'bg-blue-50 text-blue-700',
  Drying: 'bg-sky-50 text-sky-700',
  'Folding and Packaging': 'bg-violet-50 text-violet-700',
  'Ready for Pickup': 'bg-accent-light text-brand',
  Released: 'bg-emerald-50 text-emerald-700',
  'On Hold': 'bg-amber-50 text-amber-700',
  Cancelled: 'bg-red-50 text-red-700',
};

const currency = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
});

function formatAmount(value) {
  if (value === null || value === undefined || value === '') return 'Not available';
  if (typeof value === 'number' && Number.isFinite(value)) {
    return currency.format(value);
  }
  if (typeof value === 'string' && /^\d+(\.\d+)?$/.test(value)) {
    return currency.format(Number(value));
  }
  return String(value);
}

function formatHistoryDate(value) {
  if (!value) return 'Timestamp unavailable';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-heading">
        {value || 'Not available'}
      </dd>
    </div>
  );
}

export default function StaffOrderDetailsPage({
  orderId,
  orders = [],
  onUpdateOrder,
}) {
  const order = orders.find(
    (item) => String(item.id ?? '') === orderId
      || String(item.trackingNumber ?? '') === orderId,
  );
  const [selectedStatus, setSelectedStatus] = useState(order?.orderStatus ?? '');
  const [pendingStatus, setPendingStatus] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const totalPaid = Array.isArray(order?.paymentRecords)
    ? order.paymentRecords.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
    : null;
  const totalAmountValue = Number(order?.totalAmountValue);
  const remainingBalance = order?.outstandingBalance
    ?? (
      Number.isFinite(totalAmountValue) && totalPaid !== null
        ? Math.max(totalAmountValue - totalPaid, 0)
        : null
    );
  const amountPaid = totalPaid === null
    ? order?.amountPaid
    : totalPaid;

  const confirmStatusChange = () => {
    if (!order || !pendingStatus || pendingStatus === order.orderStatus) return;
    const updatedOrder = updateStaffOrderStatus(
      order,
      pendingStatus,
      new Date().toISOString(),
      'Staff Member',
    );
    onUpdateOrder((currentOrders) => currentOrders.map((current) => (
      current === order ? updatedOrder : current
    )));
    setSelectedStatus(pendingStatus);
    setStatusMessage(`Status updated to ${pendingStatus}. This change is temporary.`);
    setPendingStatus('');
  };

  return (
    <div className="space-y-5">
      <a
        href="/staff/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline"
      >
        <span aria-hidden="true">&larr;</span>
        Back to Orders
      </a>

      {orders.length === 0 ? (
        <section className="rounded-xl border border-border bg-surface px-5 py-16 text-center shadow-sm">
          <h2 className="text-xl font-semibold">Order data unavailable</h2>
          <p className="mt-2 text-sm text-muted">
            Order details will appear here when staff order data is connected.
          </p>
        </section>
      ) : !order ? (
        <section className="rounded-xl border border-border bg-surface px-5 py-16 text-center shadow-sm">
          <h2 className="text-xl font-semibold">Order not found</h2>
          <p className="mt-2 text-sm text-muted">
            No available order matches “{orderId || 'unknown'}”.
          </p>
        </section>
      ) : (
        <>
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Order Details</h2>
              <p className="mt-1 text-sm text-muted">
                Tracking number: {order.trackingNumber || 'Not available'}
              </p>
            </div>
            <span
              className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
                statusBadgeStyles[order.orderStatus] ?? 'bg-background text-muted'
              }`}
            >
              {order.orderStatus || 'Status unavailable'}
            </span>
          </header>

          <div className="grid gap-5 xl:grid-cols-2">
            <section
              aria-labelledby="staff-order-customer-heading"
              className="rounded-xl border border-border bg-surface p-5 shadow-sm"
            >
              <h3 id="staff-order-customer-heading" className="mb-5 font-semibold">
                Customer Information
              </h3>
              <dl className="grid gap-5 sm:grid-cols-2">
                <Detail
                  label="Customer Name"
                  value={order.customer ?? order.customerName}
                />
                <Detail label="Contact Number" value={order.phoneNumber} />
                <Detail
                  label="Date Received"
                  value={order.dateReceived ?? order.receivedAt}
                />
                <Detail label="Tracking Number" value={order.trackingNumber} />
              </dl>
            </section>

            <section
              aria-labelledby="staff-order-payment-heading"
              className="rounded-xl border border-border bg-surface p-5 shadow-sm"
            >
              <h3 id="staff-order-payment-heading" className="mb-5 font-semibold">
                Payment Summary
              </h3>
              <dl className="grid gap-5 sm:grid-cols-3">
                <Detail
                  label="Total Amount"
                  value={formatAmount(order.totalAmount ?? order.totalAmountValue)}
                />
                <Detail label="Amount Paid" value={formatAmount(amountPaid)} />
                <Detail
                  label="Remaining Balance"
                  value={formatAmount(remainingBalance)}
                />
              </dl>
            </section>

            <section
              aria-labelledby="staff-order-services-heading"
              className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm xl:col-span-2"
            >
              <h3 id="staff-order-services-heading" className="border-b border-border px-5 py-4 font-semibold">
                Selected Laundry Services
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="bg-background text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th scope="col" className="px-5 py-3 font-medium">Service</th>
                      <th scope="col" className="px-5 py-3 font-medium">Pricing Unit</th>
                      <th scope="col" className="px-5 py-3 font-medium">Weight / Quantity</th>
                      <th scope="col" className="px-5 py-3 font-medium">Individual Price</th>
                      <th scope="col" className="px-5 py-3 font-medium">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.services?.length ? order.services.map((service, index) => (
                      <tr
                        key={`${service.name ?? 'service'}-${service.quantity ?? index}-${index}`}
                        className="border-t border-border"
                      >
                        <td className="px-5 py-4 font-medium text-heading">
                          {service.name || 'Not available'}
                        </td>
                        <td className="px-5 py-4 text-muted">
                          {service.pricingUnit || 'Not available'}
                        </td>
                        <td className="px-5 py-4 text-muted">
                          {service.quantity ?? 'Not available'}
                        </td>
                        <td className="px-5 py-4 text-heading">
                          {formatAmount(service.unitPrice ?? service.price)}
                        </td>
                        <td className="px-5 py-4 font-medium text-heading">
                          {formatAmount(service.subtotal)}
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="px-5 py-12 text-center text-muted">
                          No laundry service details are available for this order.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section
              aria-labelledby="staff-order-status-heading"
              className="rounded-xl border border-border bg-surface p-5 shadow-sm"
            >
              <h3 id="staff-order-status-heading" className="font-semibold">
                Status Management
              </h3>
              <p className="mt-1 text-sm text-muted">
                Current status: {order.orderStatus || 'Not available'}
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                  <label htmlFor="staff-order-status" className="sr-only">
                    Select order status
                  </label>
                  <select
                    id="staff-order-status"
                    value={selectedStatus}
                    onChange={(event) => {
                      setSelectedStatus(event.target.value);
                      setPendingStatus('');
                      setStatusMessage('');
                    }}
                    className="h-10 w-full appearance-none rounded-lg border border-border bg-background px-3 pr-10 text-sm text-heading outline-none focus:border-brand"
                  >
                    <option value="">Select a status</option>
                    {orderStatuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                  <FontAwesomeIcon
                    icon={faChevronDown}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 w-2 -translate-y-1/2 text-muted"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPendingStatus(selectedStatus);
                    setStatusMessage('');
                  }}
                  disabled={!selectedStatus || selectedStatus === order.orderStatus}
                  className="h-10 rounded-lg bg-brand px-4 text-sm font-medium text-on-brand transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Update Status
                </button>
              </div>
              {pendingStatus && (
                <div
                  role="group"
                  aria-label="Confirm status change"
                  className="mt-4 rounded-lg border border-border bg-background p-4"
                >
                  <p className="text-sm text-heading">
                    Change status to <strong>{pendingStatus}</strong>?
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={confirmStatusChange}
                      className="rounded-lg bg-brand px-3 py-2 text-sm font-medium text-on-brand"
                    >
                      Confirm change
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingStatus('')}
                      className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-heading hover:bg-surface"
                    >
                      Keep current status
                    </button>
                  </div>
                </div>
              )}
              {statusMessage && (
                <p role="status" className="mt-3 text-sm text-muted">
                  {statusMessage}
                </p>
              )}
              <p className="mt-3 text-xs text-muted">
                Status changes are temporary and are not saved to a database.
              </p>
            </section>

            <section
              aria-labelledby="staff-order-history-heading"
              className="rounded-xl border border-border bg-surface p-5 shadow-sm"
            >
              <h3 id="staff-order-history-heading" className="mb-4 font-semibold">
                Order Status History
              </h3>
              {order.statusHistory?.length ? (
                <ol className="space-y-4">
                  {order.statusHistory.map((entry, index) => (
                    <li
                      key={`${entry.changedAt ?? 'time-unavailable'}-${entry.newStatus ?? 'status-unavailable'}-${index}`}
                      className="flex gap-3"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-accent bg-surface"
                      />
                      <div className="min-w-0 border-b border-border pb-4 last:border-b-0">
                        <p className="text-sm font-medium text-heading">
                          {entry.previousStatus
                            ? `${entry.previousStatus} to ${entry.newStatus || 'Not available'}`
                            : entry.newStatus || 'Status unavailable'}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {formatHistoryDate(entry.changedAt)}
                          <span className="mx-2">·</span>
                          {entry.actor || 'Staff member unavailable'}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="rounded-lg bg-background px-4 py-8 text-center text-sm text-muted">
                  No status history is available for this order.
                </p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
