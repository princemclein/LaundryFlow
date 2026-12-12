import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { mockOrders } from '../data/mockOrders';

function DetailItem({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-heading">{value || 'Not available'}</dd>
    </div>
  );
}

export default function OrderDetailsPage({ trackingNumber }) {
  const order = mockOrders.find((item) => item.trackingNumber === trackingNumber);

  if (!order) {
    return (
      <main className="min-w-0 flex-1 p-5 md:ml-64 md:h-screen md:overflow-y-auto md:p-8">
        <a href="/admin/orders" className="mb-5 flex items-center gap-2 text-sm font-medium text-brand hover:underline">
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" className="w-3" />
          Back to Orders
        </a>
        <section className="mt-5 rounded-xl border border-border bg-surface px-5 py-16 text-center shadow-sm">
          <h1 className="text-xl font-semibold">Order not found</h1>
          <p className="mt-2 text-sm text-muted">
            No order exists for tracking number "{trackingNumber || 'unknown'}".
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-w-0 flex-1 p-5 md:ml-64 md:h-screen md:overflow-y-auto md:p-8">
      <a href="/admin/orders" className="mb-5 flex items-center gap-2 text-sm font-medium text-brand hover:underline">
        <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" className="w-3" />
        Back to Orders
      </a>

      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Order Details</h1>
        <p className="mt-1 text-sm text-muted">{order.trackingNumber}</p>
      </header>

      <div className="grid gap-5 xl:grid-cols-2">
        <section aria-labelledby="order-information" className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <h2 id="order-information" className="mb-5 font-semibold">Order Information</h2>
          <dl className="grid gap-5 sm:grid-cols-2">
            <DetailItem label="Tracking Number" value={order.trackingNumber} />
            <DetailItem label="Order Status" value={order.orderStatus} />
            <DetailItem label="Date Received" value={order.dateReceived} />
            <DetailItem label="Estimated Completion" value={order.estimatedCompletion} />
            {order.orderStatus === 'Released' && (
              <DetailItem label="Actual Pickup Date" value={order.actualPickupDate} />
            )}
          </dl>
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
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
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
                    <td className="px-5 py-4 text-muted">{service.pricingUnit}</td>
                    <td className="px-5 py-4 text-muted">{service.quantity}</td>
                    <td className="px-5 py-4 text-heading">{service.unitPrice}</td>
                    <td className="px-5 py-4 font-medium text-heading">{service.subtotal}</td>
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
            <DetailItem label="Total Amount" value={order.totalAmount} />
            <DetailItem label="Amount Paid" value={order.amountPaid} />
            <DetailItem label="Outstanding Balance" value={order.outstandingBalance} />
            <DetailItem label="Payment Status" value={order.paymentStatus} />
          </dl>
        </section>
      </div>
    </main>
  );
}
