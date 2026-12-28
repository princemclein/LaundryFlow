
import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { calculatePaymentSummary } from '../../data/mockOrders';

const orderStages = [
  'Received',
  'Washing',
  'Drying',
  'Folding and Packaging',
  'Ready for Pickup',
  'Released',
];

function formatPeso(amount) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(amount);
}

function OrderProgress({ orderStatus }) {
  // Determine the current position in the order lifecycle.
  const currentStage = orderStages.indexOf(orderStatus);

  return (
    <ol aria-label="Order progress" className="grid gap-0 sm:grid-cols-6">
      {orderStages.map((stage, index) => {
        // Mark previous stages and released orders as completed.
        const isComplete = index < currentStage || orderStatus === 'Released';
        const isCurrent = stage === orderStatus;
        const isReached = isComplete || isCurrent;

        return (
          <li
            key={stage}
            aria-current={isCurrent ? 'step' : undefined}
            className="relative flex gap-3 pb-5 last:pb-0 sm:flex-col sm:items-center sm:px-1 sm:pb-0 sm:text-center"
          >
            {index < orderStages.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute bottom-0 left-3.75 top-8 w-0.5 sm:bottom-auto sm:left-1/2 sm:top-3.75 sm:h-0.5 sm:w-full sm:-translate-y-1/2 sm:translate-x-3 ${
                  index < currentStage || orderStatus === 'Released'
                    ? 'bg-accent'
                    : 'bg-border'
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                isReached
                  ? 'border-accent bg-accent text-white'
                  : 'border-border bg-surface text-muted'
              }`}
            >
              {isComplete ? (
                <FontAwesomeIcon icon={faCheck} aria-label="Completed" className="w-3" />
              ) : (
                index + 1
              )}
            </span>
            <span className={`pt-1 text-sm sm:pt-2 sm:text-xs ${isReached ? 'font-medium text-heading' : 'text-muted'}`}>
              {stage}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function TrackingForm({ value, onChange, onSubmit }) {
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
      <label htmlFor="tracking-number" className="sr-only">
        Tracking number
      </label>
      <input
        id="tracking-number"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Enter your tracking number"
        required
        className="h-12 min-w-0 rounded-lg border border-border bg-background px-4 text-sm text-heading outline-none placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/20 sm:flex-1"
      />
      <button
        type="submit"
        className="h-12 rounded-lg bg-brand px-6 text-sm font-semibold text-on-brand transition-opacity hover:opacity-90"
      >
        Track order
      </button>
    </form>
  );
}

export default function CustomerTrackingPage({ trackingNumber, orders }) {
  const [inputValue, setInputValue] = useState(trackingNumber ?? '');
  const order = orders.find((item) => item.trackingNumber === trackingNumber);
  const [pickupInstructions, setPickupInstructions] = useState('');
  const readyForPickup = order?.orderStatus === 'Ready for Pickup';

  useEffect(() => {
    if (!readyForPickup) return;
    const controller = new AbortController();
    api('pickup-instructions', { signal: controller.signal })
      .then((data) => setPickupInstructions(data.pickupInstructions))
      .catch(() => {
        if (!controller.signal.aborted) setPickupInstructions('');
      });
    return () => controller.abort();
  }, [readyForPickup]);

  // Calculate payment details only when a matching order exists.
  const paymentSummary = order ? calculatePaymentSummary(order) : null;

  const handleSubmit = (event) => {
    event.preventDefault();
    const submittedTrackingNumber = inputValue.trim();
    if (!submittedTrackingNumber) return;

    // Update the tracking URL so the router can display the submitted order.
    window.history.pushState(
      {},
      '',
      `/track/${encodeURIComponent(submittedTrackingNumber)}`,
    );
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8 text-center">
        <p className="text-sm font-bold tracking-wide text-accent">LaundryFlow</p>
        <h1 className="mt-2 text-2xl font-semibold text-heading sm:text-3xl">
          Track your order
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
          Enter the tracking number from your receipt to see the latest order status.
        </p>
      </header>

      <section
        aria-label="Find an order"
        className="rounded-xl border border-border bg-surface p-4 shadow-sm sm:p-6"
      >
        <TrackingForm
          value={inputValue}
          onChange={setInputValue}
          onSubmit={handleSubmit}
        />
      </section>

      {/* Display the appropriate state: empty, not found, or order details. */}
      {!trackingNumber ? (
        <p className="mt-6 text-center text-sm text-muted">
          Your tracking number is printed on your laundry receipt.
        </p>
      ) : !order ? (
        <section
          role="alert"
          className="mt-6 rounded-xl border border-border bg-surface px-5 py-10 text-center shadow-sm"
        >
          <h2 className="text-lg font-semibold text-heading">Order not found</h2>
          <p className="mt-2 text-sm text-muted">
            We couldn&apos;t find an order with tracking number “{trackingNumber}”.
            Check the number and try again.
          </p>
        </section>
      ) : (
        <div className="mt-6 space-y-5">
          <section className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  Tracking number
                </p>
                <p className="mt-1 break-all text-lg font-semibold text-heading">
                  {order.trackingNumber}
                </p>
                <p className="mt-1 text-sm text-muted">{order.customer}</p>
              </div>
              <span
                className={`inline-flex w-fit items-center rounded-full border px-3 py-1.5 text-sm font-semibold ${
                  order.orderStatus === 'On Hold'
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : order.orderStatus === 'Cancelled'
                      ? 'border-red-300 bg-red-50 text-red-800'
                      : 'border-accent/40 bg-accent-light text-brand'
                }`}
              >
                {order.orderStatus}
              </span>
            </div>

            {readyForPickup && (
              <section aria-labelledby="pickup-heading" className="mt-6 border-t border-border pt-5">
                <h2 id="pickup-heading" className="font-semibold text-brand">Pickup instructions</h2>
                <p className="mt-2 text-sm leading-6">
                  <span className="whitespace-pre-line wrap-anywhere">
                    {pickupInstructions || 'Show your receipt or tracking number at the counter to collect your laundry.'}
                  </span>{' '}
                  {paymentSummary.outstandingBalance > 0 ? (
                    <>Please pay the remaining <strong>{formatPeso(paymentSummary.outstandingBalance)}</strong> at pickup.</>
                  ) : (
                    'No payment is due.'
                  )}
                </p>
              </section>
            )}

            {order.orderStatus === 'On Hold' ? (
              <div className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                This order is on hold, so processing is paused.
              </div>
            ) : order.orderStatus === 'Cancelled' ? (
              <div className="mt-6 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900">
                This order has been cancelled and will not continue through processing.
              </div>
            ) : (
              <div className="mt-7 border-t border-border pt-6">
                <h2 className="mb-5 text-sm font-semibold text-heading">Order progress</h2>
                <OrderProgress orderStatus={order.orderStatus} />
              </div>
            )}
          </section>

          <section
            aria-labelledby="tracking-details"
            className="rounded-xl border border-border bg-surface p-5 shadow-sm sm:p-6"
          >
            <h2 id="tracking-details" className="mb-5 font-semibold text-heading">
              Order details
            </h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Date received</dt>
                <dd className="mt-1 text-sm font-medium text-heading">{order.dateReceived}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Estimated completion</dt>
                <dd className="mt-1 text-sm font-medium text-heading">{order.estimatedCompletion ?? 'Not available'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Payment status</dt>
                <dd className="mt-1 text-sm font-medium text-heading">{paymentSummary.paymentStatus}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Total amount</dt>
                <dd className="mt-1 text-sm font-medium text-heading">{formatPeso(paymentSummary.totalAmount)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Amount paid</dt>
                <dd className="mt-1 text-sm font-medium text-heading">{formatPeso(paymentSummary.totalPaid)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">Outstanding balance</dt>
                <dd className="mt-1 text-sm font-semibold text-heading">{formatPeso(paymentSummary.outstandingBalance)}</dd>
              </div>
            </dl>
          </section>
        </div>
      )}
    </main>
  );
}
