import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faCheck, faChevronDown, faCopy } from '@fortawesome/free-solid-svg-icons';
import { useOrders } from '../../utils/useOrders';
import TrackingCode from '../../common/components/TrackingCode';
import { getPublicTrackingUrl } from '../../utils/trackingUrl';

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

function DetailItem({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-heading">{value || 'Not available'}</dd>
    </div>
  );
}

function formatHistoryDate(changedAt) {
  if (!changedAt) return 'Date not available';

  const date = new Date(changedAt);
  if (Number.isNaN(date.getTime())) return changedAt;

  return new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function formatPeso(amount) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(amount);
}

export default function OrderDetailsPage({ trackingNumber }) {
  const { order, error, saving, save } = useOrders(trackingNumber);
  const [draft, setSelectedStatus] = useState('');
  const selectedStatus = draft || order?.orderStatus;
  const terminal = ['Released', 'Cancelled'].includes(order?.orderStatus);
  const [statusMessage, setStatusMessage] = useState('');
  const [trackingCopyMessage, setTrackingCopyMessage] = useState('');

  const returnToOrders = () => {
    window.history.pushState({}, '', '/admin/orders');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const handleStatusUpdate = async () => {
    if (saving || terminal || selectedStatus === order.orderStatus) return;
    const confirmBalance = selectedStatus === 'Released' && order.outstandingBalance > 0;
    if (confirmBalance && !window.confirm(`Release with ${formatPeso(order.outstandingBalance)} still due?`)) return;
    try {
      await save('status', { status: selectedStatus, confirmBalance });
      setStatusMessage(`Status updated to ${selectedStatus}.`);
    } catch (err) {
      setStatusMessage(err.message);
    }
  };

  const copyTrackingNumber = async () => {
    if (!order) return;

    try {
      await navigator.clipboard.writeText(order.trackingNumber);
    } catch {
      const copyField = document.createElement('textarea');
      copyField.value = order.trackingNumber;
      copyField.style.position = 'fixed';
      copyField.style.opacity = '0';
      document.body.appendChild(copyField);
      copyField.select();
      document.execCommand('copy');
      copyField.remove();
    }

    setTrackingCopyMessage('Tracking number copied.');
  };

  if (!order) {
    return (
      <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
        <button
          type="button"
          onClick={returnToOrders}
          className="mb-5 flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" className="w-3" />
          Back to Orders
        </button>
        <section className="mt-5 rounded-xl border border-border bg-surface px-5 py-16 text-center shadow-sm">
          <h1 className="text-xl font-semibold">{error || 'Loading order…'}</h1>
        </section>
      </main>
    );
  }

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <button
        type="button"
        onClick={returnToOrders}
        className="mb-5 flex items-center gap-2 text-sm font-medium text-brand hover:underline"
      >
        <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" className="w-3" />
        Back to Orders
      </button>

      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Order Details</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-heading">{order.trackingNumber}</p>
          <button
            type="button"
            onClick={copyTrackingNumber}
            className="flex h-8 items-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-brand transition-colors hover:bg-background"
            aria-label={`Copy tracking number ${order.trackingNumber}`}
          >
            <FontAwesomeIcon
              icon={trackingCopyMessage ? faCheck : faCopy}
              aria-hidden="true"
              className="w-3"
            />
            {trackingCopyMessage ? 'Copied' : 'Copy'}
          </button>
          <span className="min-w-40 text-xs text-accent" aria-live="polite">
            {trackingCopyMessage}
          </span>
        </div>
      </header>

      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
        <section aria-labelledby="order-tracking" className="rounded-xl border border-border bg-surface p-5 shadow-sm xl:col-span-2">
          <h2 id="order-tracking" className="mb-4 font-semibold">Order Tracking</h2>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <TrackingCode number={order.trackingNumber} />
            <div className="min-w-0">
              <p className="text-sm font-medium text-heading">Scan to track this order.</p>
              <p className="mt-2 break-all text-xs text-muted">{getPublicTrackingUrl(order.trackingNumber)}</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="order-information" className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h2 id="order-information" className="mb-5 font-semibold">Order Information</h2>
          <dl className="grid gap-5 sm:grid-cols-2">
            <DetailItem label="Tracking Number" value={order.trackingNumber} />
            <DetailItem label="Order Status" value={order.orderStatus} />
            <DetailItem label="Date Received" value={order.dateReceived} />
            <DetailItem label="Received By" value={order.receiver} />
            <DetailItem label="Estimated Completion" value={order.estimatedCompletion} />
            {order.orderStatus === 'Released' && (
              <DetailItem label="Actual Pickup Date" value={formatHistoryDate(order.actualPickupDate)} />
            )}
          </dl>
          <div className="mt-5 border-t border-border pt-5">
            <label htmlFor="update-order-status" className="mb-1 block text-xs font-medium text-muted">
              Update Status
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative w-full sm:w-56">
                <select
                  id="update-order-status"
                  disabled={saving || terminal}
                  value={selectedStatus}
                  onChange={(event) => {
                    setSelectedStatus(event.target.value);
                    setStatusMessage('');
                  }}
                  className="h-10 w-full appearance-none rounded-lg border border-border bg-background px-3 pr-10 text-sm text-heading outline-none focus:border-brand"
                >
                  {orderStatuses.map((status) => (
                    <option disabled={status === 'Released' && order.orderStatus !== 'Ready for Pickup'} key={status} value={status}>{status}</option>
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
                onClick={handleStatusUpdate}
                disabled={saving || terminal || selectedStatus === order.orderStatus}
                className="h-10 rounded-lg bg-brand px-4 text-sm font-medium text-on-brand transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
              >
                Update Status
              </button>
            </div>
            <p className="mt-2 min-h-5 text-sm text-accent" aria-live="polite">
              {statusMessage}
            </p>
          </div>
        </section>

        <section aria-labelledby="customer-information" className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h2 id="customer-information" className="mb-5 font-semibold">Customer Information</h2>
          <dl className="grid gap-5 sm:grid-cols-2">
            <DetailItem label="Customer Name" value={order.customer} />
            <DetailItem label="Phone Number" value={order.phoneNumber} />
          </dl>
        </section>

        <section aria-labelledby="services-charges" className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm xl:col-span-2">
          <h2 id="services-charges" className="border-b border-border px-5 py-4 font-semibold">Services and Charges</h2>
          <div className="@container">
            <table className="w-full wrap-anywhere @max-[47.5rem]:record-cards text-left text-sm">
              <thead className="bg-background text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Service</th>
                  <th scope="col" className="px-5 py-3 font-medium">Pricing Unit</th>
                  <th scope="col" className="px-5 py-3 font-medium">Quantity / Weight</th>
                  <th scope="col" className="px-5 py-3 font-medium">Unit Price</th>
                  <th scope="col" className="px-5 py-3 font-medium">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.services?.length ? order.services.map((service) => (
                  <tr key={`${service.name}-${service.quantity}`} className="border-t border-border">
                    <td className="px-5 py-4 font-medium text-heading">{service.name}</td>
                    <td data-label="Pricing unit" className="px-5 py-4 text-muted">{service.pricingUnit}</td>
                    <td data-label="Quantity" className="px-5 py-4 text-muted">{service.quantity}</td>
                    <td data-label="Unit price" className="px-5 py-4 text-heading">{service.unitPrice}</td>
                    <td data-label="Subtotal" className="px-5 py-4 font-medium text-heading">{service.subtotal}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center text-muted">No service details available.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="payment-information" className="rounded-xl border border-border bg-surface p-5 shadow-sm xl:col-span-2">
          <h2 id="payment-information" className="mb-5 font-semibold">Payment Information</h2>
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem label="Total Amount" value={formatPeso(order.totalAmountValue)} />
            <DetailItem label="Amount Paid" value={formatPeso(order.amountPaidValue)} />
            <DetailItem label="Outstanding Balance" value={formatPeso(order.outstandingBalance)} />
            <DetailItem label="Payment Status" value={order.paymentStatus} />
          </dl>

          <div className="mt-5 border-t border-border pt-5">
            <h3 className="mb-3 text-sm font-semibold">Payment Records</h3>
            {order.paymentRecords?.length ? (
              <div className="@container">
                <table className="w-full wrap-anywhere @max-[42.5rem]:record-cards text-left text-sm">
                  <thead className="bg-background text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-medium">Amount Paid</th>
                      <th scope="col" className="px-4 py-3 font-medium">Payment Method</th>
                      <th scope="col" className="px-4 py-3 font-medium">Payment Reference</th>
                      <th scope="col" className="px-4 py-3 font-medium">Payment Date and Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.paymentRecords.map((payment, index) => (
                      <tr key={`${payment.paidAt}-${payment.amount}-${index}`} className="border-t border-border">
                        <td className="px-4 py-4 font-medium text-heading">{formatPeso(payment.amount)}</td>
                        <td data-label="Method" className="px-4 py-4 text-muted">{payment.method || 'Not available'}</td>
                        <td data-label="Reference" className="px-4 py-4 text-muted">{payment.reference || 'Not available'}</td>
                        <td data-label="Paid on" className="px-4 py-4 text-muted">{formatHistoryDate(payment.paidAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="rounded-lg bg-background px-4 py-8 text-center text-sm text-muted">
                No payment records available.
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="status-history" className="rounded-xl border border-border bg-surface p-5 shadow-sm xl:col-span-2">
          <h2 id="status-history" className="mb-5 font-semibold">Status History</h2>
          {order.statusHistory?.length ? (
            <ol className="space-y-5">
              {order.statusHistory.map((entry, index) => (
                <li key={`${entry.changedAt}-${entry.newStatus}-${index}`} className="relative flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-accent bg-surface"
                  />
                  <div className="min-w-0 border-b border-border pb-5 last:border-b-0">
                    <p className="text-sm font-medium text-heading">
                      {entry.previousStatus ? (
                        <>
                          {entry.previousStatus}
                          <span className="mx-2 text-muted">to</span>
                        </>
                      ) : null}
                      {entry.newStatus}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {formatHistoryDate(entry.changedAt)}
                      <span className="mx-2">-</span>
                      {entry.actor || 'Unknown actor'}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="py-8 text-center text-sm text-muted">No status history available.</p>
          )}
        </section>
      </div>
    </main>
  );
}
