import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/free-solid-svg-icons';
import {
  getStaffPaymentSummary,
  parseStaffPaymentAmount,
  recordStaffPayment,
  roundAmount,
} from '../utils/staffOrderPayment';
import {
  isTerminalOrderStatus,
  updateStaffOrderStatus,
} from '../utils/updateStaffOrderStatus';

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

function formatPickupDate(value) {
  if (!value) return null;
  if (typeof value === 'string' && !/T|\d{1,2}:\d{2}/.test(value)) {
    return value;
  }
  return formatHistoryDate(value);
}

function Detail({ label, value }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 wrap-break-word text-sm font-medium text-heading">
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
  const [releaseSource, setReleaseSource] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentError, setPaymentError] = useState('');
  const [paymentMessage, setPaymentMessage] = useState('');
  const [pendingPayment, setPendingPayment] = useState(null);
  const [releaseBalanceConfirmed, setReleaseBalanceConfirmed] = useState(false);
  const paymentSummary = order ? getStaffPaymentSummary(order) : null;
  const remainingBalance = paymentSummary?.remainingBalance ?? null;
  const parsedPaymentAmount = parseStaffPaymentAmount(paymentAmount);
  const previewAmount = parsedPaymentAmount ?? 0;
  const previewRemainingBalance = remainingBalance === null
    ? null
    : roundAmount(Math.max(remainingBalance - previewAmount, 0));
  const isOrderCancelled = order?.orderStatus === 'Cancelled';
  const isTerminalStatus = isTerminalOrderStatus(order?.orderStatus);
  const hasPaymentTotals = paymentSummary?.totalAmount !== null
    && paymentSummary?.previouslyPaid !== null
    && remainingBalance !== null;
  const canRecordPayment = hasPaymentTotals && !isOrderCancelled;

  const requestPaymentConfirmation = () => {
    const trimmedPaymentAmount = paymentAmount.trim();
    const rawNumber = Number(trimmedPaymentAmount);
    setPaymentError('');
    setPaymentMessage('');

    if (isOrderCancelled) {
      setPaymentError('Payments cannot be recorded for cancelled orders.');
    } else if (!hasPaymentTotals) {
      setPaymentError('Payment totals are unavailable; payment cannot be recorded.');
    } else if (trimmedPaymentAmount === '' || (Number.isFinite(rawNumber) && rawNumber <= 0)) {
      setPaymentError('Enter a payment amount greater than zero.');
    } else if (parsedPaymentAmount === null) {
      setPaymentError('Enter a valid payment amount with up to two decimal places.');
    } else if (parsedPaymentAmount > remainingBalance) {
      setPaymentError('Payment cannot exceed the remaining balance.');
    } else {
      setPendingPayment({ amount: parsedPaymentAmount, method: paymentMethod });
    }
  };

  const confirmPaymentRecording = () => {
    if (!order || !pendingPayment) return;
    if (order.orderStatus === 'Cancelled') {
      setPaymentError('Payments cannot be recorded for cancelled orders.');
      setPendingPayment(null);
      return;
    }

    const updatedOrder = recordStaffPayment(order, {
      ...pendingPayment,
      paidAt: new Date().toISOString(),
    });
    if (!updatedOrder) {
      setPaymentError('Payment could not be recorded against the current balance.');
      setPendingPayment(null);
      return;
    }

    onUpdateOrder?.((currentOrders) => currentOrders.map((current) => (
      current === order ? updatedOrder : current
    )));
    setPaymentAmount('');
    setPendingPayment(null);
    setReleaseBalanceConfirmed(false);
    setPaymentMessage('Payment recorded for this session only. It has not been saved.');
  };

  const confirmStatusChange = () => {
    if (!order || !pendingStatus || pendingStatus === order.orderStatus || isTerminalStatus) return;
    if (
      pendingStatus === 'Released'
      && (
        order.orderStatus !== 'Ready for Pickup'
        || remainingBalance === null
        || (remainingBalance > 0 && !releaseBalanceConfirmed)
      )
    ) return;

    const updatedOrder = updateStaffOrderStatus(
      order,
      pendingStatus,
      new Date().toISOString(),
      'Staff Member',
    );
    if (updatedOrder === order) return;

    onUpdateOrder?.((currentOrders) => currentOrders.map((current) => (
      current === order ? updatedOrder : current
    )));
    setSelectedStatus(pendingStatus);
    setStatusMessage(`Status updated to ${pendingStatus}. This change is temporary.`);
    if (pendingStatus === 'Cancelled') {
      setPendingPayment(null);
      setPaymentError('');
      setPaymentMessage('');
    }
    setPendingStatus('');
    setReleaseSource('');
    setReleaseBalanceConfirmed(false);
  };

  const cancelStatusChange = () => {
    setPendingStatus('');
    setReleaseSource('');
    setSelectedStatus(order?.orderStatus ?? '');
    setReleaseBalanceConfirmed(false);
  };

  const statusConfirmationPanel = order && pendingStatus ? (
    <div
      role="group"
      aria-label={pendingStatus === 'Released' ? 'Confirm order release' : 'Confirm status change'}
      className={
        pendingStatus === 'Released'
          ? 'mt-4 rounded-lg border-2 border-brand bg-accent-light/40 p-4'
          : 'mt-4 rounded-lg border border-border bg-background p-4'
      }
    >
      {pendingStatus === 'Released' && (
        <p className="text-xs font-semibold uppercase tracking-wide text-brand">
          Confirm Order Release
        </p>
      )}
      <p className={`${pendingStatus === 'Released' ? 'mt-1 font-medium' : ''} text-sm text-heading`}>
        {pendingStatus === 'Released' ? (
          <>Release this order and set its status to <strong>Released</strong>?</>
        ) : (
          <>Change status to <strong>{pendingStatus}</strong>?</>
        )}
      </p>
      {pendingStatus === 'Released' && (
        <div className="mt-3 space-y-3">
          <dl className="grid gap-3 rounded-lg border border-border bg-surface p-3 text-sm sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Payment status</dt>
              <dd className="mt-0.5 wrap-break-word font-semibold text-heading">
                {paymentSummary.paymentStatus || 'Not available'}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Outstanding balance</dt>
              <dd className="mt-0.5 wrap-break-word font-semibold text-heading">
                {formatAmount(remainingBalance)}
              </dd>
            </div>
          </dl>
          {remainingBalance === null ? (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
              Balance information is unavailable. Release cannot be confirmed.
            </p>
          ) : remainingBalance > 0 ? (
            <div className="space-y-3">
              <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-800">
                A balance remains. Confirm that you want to release the order with this balance due.
              </p>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-amber-300 bg-surface p-3 text-sm font-medium text-heading">
                <input
                  type="checkbox"
                  checked={releaseBalanceConfirmed}
                  onChange={(event) => setReleaseBalanceConfirmed(event.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                />
                <span>I understand the outstanding balance and want to release this order.</span>
              </label>
            </div>
          ) : (
            <p className="rounded-lg border border-border bg-surface p-3 text-sm text-muted">
              No outstanding balance remains.
            </p>
          )}
        </div>
      )}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          onClick={confirmStatusChange}
          disabled={pendingStatus === 'Released' && (
            remainingBalance === null
            || (remainingBalance > 0 && !releaseBalanceConfirmed)
          )}
          className="w-full rounded-lg bg-brand px-4 py-2 text-sm font-medium text-on-brand transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {pendingStatus === 'Released' ? 'Confirm Release' : 'Confirm change'}
        </button>
        <button
          type="button"
          onClick={cancelStatusChange}
          className="w-full rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-heading transition-colors hover:bg-background sm:w-auto"
        >
          Cancel
        </button>
      </div>
    </div>
  ) : null;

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
            <div className="min-w-0">
              <h2 className="text-xl font-semibold">Order Details</h2>
              <p className="mt-1 wrap-break-word text-sm text-muted">
                Tracking number: {order.trackingNumber || 'Not available'}
              </p>
            </div>
            <span
              className={`inline-flex shrink-0 rounded-full px-3 py-1 text-sm font-medium ${
                statusBadgeStyles[order.orderStatus] ?? 'bg-background text-muted'
              }`}
            >
              {order.orderStatus || 'Status unavailable'}
            </span>
          </header>

          <div className="grid gap-5 xl:grid-cols-2">
            <section
              aria-labelledby="staff-order-customer-heading"
              className="min-w-0 rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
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
                {order.orderStatus === 'Released' && (
                  <Detail
                    label="Actual Pickup Date"
                    value={formatPickupDate(order.actualPickupDate)}
                  />
                )}
              </dl>
            </section>

            <section
              aria-labelledby="staff-order-payment-heading"
              className="min-w-0 rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
            >
              <h3 id="staff-order-payment-heading" className="font-semibold">
                Payment Recording
              </h3>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <Detail
                  label="Total Amount"
                  value={formatAmount(paymentSummary.totalAmount)}
                />
                <Detail
                  label="Previously Paid"
                  value={formatAmount(paymentSummary.previouslyPaid)}
                />
                <Detail
                  label="New Payment"
                  value={formatAmount(previewAmount)}
                />
                <Detail
                  label="Remaining Balance"
                  value={formatAmount(previewRemainingBalance)}
                />
              </dl>
              <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="staff-payment-amount" className="mb-1 block text-sm font-medium text-heading">
                    Amount Paid
                  </label>
                  <input
                    id="staff-payment-amount"
                    type="number"
                    min="0.01"
                    max={remainingBalance ?? undefined}
                    step="0.01"
                    value={paymentAmount}
                    onChange={(event) => {
                      setPaymentAmount(event.target.value);
                      setPaymentError('');
                      setPaymentMessage('');
                      setPendingPayment(null);
                    }}
                    disabled={!canRecordPayment || remainingBalance === 0 || Boolean(pendingPayment)}
                    aria-invalid={Boolean(paymentError)}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
                <div>
                  <label htmlFor="staff-payment-method" className="mb-1 block text-sm font-medium text-heading">
                    Payment Method
                  </label>
                  <select
                    id="staff-payment-method"
                    value={paymentMethod}
                    onChange={(event) => {
                      setPaymentMethod(event.target.value);
                      setPaymentError('');
                      setPaymentMessage('');
                    }}
                    disabled={!canRecordPayment || remainingBalance === 0 || Boolean(pendingPayment)}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="Cash">Cash</option>
                    <option value="GCash">GCash</option>
                  </select>
                </div>
              </div>
              {isOrderCancelled ? (
                <p className="mt-3 text-sm text-muted">
                  Payments cannot be recorded for cancelled orders.
                </p>
              ) : !hasPaymentTotals ? (
                <p className="mt-3 text-sm text-muted">
                  Payment details are unavailable. Payment recording is disabled.
                </p>
              ) : remainingBalance === 0 ? (
                <p className="mt-3 text-sm text-muted">
                  This order is fully paid.
                </p>
              ) : null}
              {paymentError && (
                <p role="alert" className="mt-3 text-sm text-red-700">{paymentError}</p>
              )}
              {paymentMessage && (
                <p role="status" className="mt-3 text-sm text-muted">{paymentMessage}</p>
              )}
              {pendingPayment ? (
                <div
                  role="group"
                  aria-label="Confirm payment"
                  className="mt-4 rounded-lg border border-border bg-background p-4"
                >
                  <p className="text-sm text-heading">
                    Record {currency.format(pendingPayment.amount)} by {pendingPayment.method}?
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                    <button
                      type="button"
                      onClick={confirmPaymentRecording}
                      disabled={
                        !canRecordPayment
                        || remainingBalance === 0
                        || !pendingPayment
                        || pendingPayment.amount > remainingBalance
                      }
                      className="w-full rounded-lg bg-brand px-3 py-2 text-sm font-medium text-on-brand transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                    >
                      Confirm Payment
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingPayment(null)}
                      className="w-full rounded-lg border border-border px-3 py-2 text-sm font-medium text-heading hover:bg-surface sm:w-auto"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={requestPaymentConfirmation}
                  disabled={!canRecordPayment || remainingBalance === 0}
                  className="mt-4 w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-on-brand transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  Record Payment
                </button>
              )}
            </section>

            <section
              aria-labelledby="staff-order-services-heading"
              className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface shadow-sm xl:col-span-2"
            >
              <h3 id="staff-order-services-heading" className="border-b border-border px-4 py-4 font-semibold sm:px-5">
                Selected Laundry Services
              </h3>
              <div className="@container">
                  <table className="w-full wrap-anywhere @max-[40rem]:record-cards text-left text-sm">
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
                        <td data-label="Pricing unit" className="px-5 py-4 text-muted">
                          {service.pricingUnit || 'Not available'}
                        </td>
                        <td data-label="Quantity" className="px-5 py-4 text-muted">
                          {service.quantity ?? 'Not available'}
                        </td>
                        <td data-label="Unit price" className="px-5 py-4 text-heading">
                          {formatAmount(service.unitPrice ?? service.price)}
                        </td>
                        <td data-label="Subtotal" className="px-5 py-4 font-medium text-heading">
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

            {order.orderStatus === 'Ready for Pickup' && (
              <section
                aria-labelledby="staff-order-release-heading"
                className="min-w-0 rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
              >
                <h3 id="staff-order-release-heading" className="font-semibold">
                  Release Order
                </h3>
                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  <Detail
                    label="Payment Status"
                    value={paymentSummary.paymentStatus}
                  />
                  <Detail
                    label="Outstanding Balance"
                    value={formatAmount(remainingBalance)}
                  />
                </dl>
                {remainingBalance === null && (
                  <p className="mt-4 text-sm text-muted">
                    Balance information is unavailable; this order cannot be released yet.
                  </p>
                )}
                {remainingBalance > 0 && (
                  <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                    An outstanding balance remains. Confirm the balance warning before release.
                  </p>
                )}
                {pendingStatus === 'Released' && releaseSource === 'release' ? (
                  statusConfirmationPanel
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStatus('Released');
                      setPendingStatus('Released');
                      setReleaseSource('release');
                      setStatusMessage('');
                      setReleaseBalanceConfirmed(false);
                    }}
                    disabled={remainingBalance === null || pendingStatus === 'Released'}
                    className="mt-4 w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-on-brand transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    Release Order
                  </button>
                )}
              </section>
            )}

            <section
              aria-labelledby="staff-order-status-heading"
              className="min-w-0 rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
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
                      setReleaseSource('');
                      setStatusMessage('');
                      setReleaseBalanceConfirmed(false);
                    }}
                    disabled={isTerminalStatus}
                    className="h-10 w-full appearance-none rounded-lg border border-border bg-background px-3 pr-10 text-sm text-heading outline-none focus:border-brand disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">Select a status</option>
                    {orderStatuses.map((status) => {
                      const disabled = isTerminalStatus || (
                        status === 'Released'
                        && order.orderStatus !== 'Ready for Pickup'
                        && order.orderStatus !== 'Released'
                      );
                      return (
                        <option key={status} value={status} disabled={disabled}>
                          {status}
                        </option>
                      );
                    })}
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
                    if (isTerminalStatus) return;
                    setPendingStatus(selectedStatus);
                    setReleaseSource(selectedStatus === 'Released' ? 'status' : '');
                    setStatusMessage('');
                    if (selectedStatus === 'Released') {
                      setReleaseBalanceConfirmed(false);
                    }
                  }}
                  disabled={isTerminalStatus || !selectedStatus || selectedStatus === order.orderStatus}
                  className="h-10 w-full rounded-lg bg-brand px-4 text-sm font-medium text-on-brand transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  Update Status
                </button>
              </div>
              {isTerminalStatus && (
                <p className="mt-3 text-sm text-muted">
                  Orders with status {order.orderStatus} cannot be changed to another status.
                </p>
              )}
              {pendingStatus && (pendingStatus !== 'Released' || releaseSource !== 'release') && statusConfirmationPanel}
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
              className="min-w-0 rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-5"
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
                      <div className="min-w-0 flex-1 wrap-break-word border-b border-border pb-4 last:border-b-0">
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
