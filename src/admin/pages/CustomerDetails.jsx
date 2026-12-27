import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';

function DetailItem({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-heading">{value ?? 'Not available'}</dd>
    </div>
  );
}

export default function CustomerDetailsPage({
  customerId,
  customers = [],
  orders = [],
}) {
  const customer = customers.find(
    (item) => item.id != null && String(item.id) === customerId,
  );
  const customerOrders = customer && customer.id != null
    ? orders.filter(
      (order) => order.customerId != null
        && String(order.customerId) === String(customer.id),
    )
    : [];

  if (!customer) {
    return (
      <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
        <a
          href="/admin/customers"
          className="mb-5 flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" className="w-3" />
          Back to Customers
        </a>
        <section className="mt-5 rounded-xl border border-border bg-surface px-5 py-16 text-center shadow-sm">
          <h1 className="text-xl font-semibold">Customer not found</h1>
          <p className="mt-2 text-sm text-muted">
            No customer exists for ID "{customerId || 'unknown'}".
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <a
        href="/admin/customers"
        className="mb-5 flex items-center gap-2 text-sm font-medium text-brand hover:underline"
      >
        <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" className="w-3" />
        Back to Customers
      </a>

      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <h1 className="text-2xl font-semibold">Customer Details</h1>
        <a
          href={`/admin/customers/${encodeURIComponent(customer.id)}/edit`}
          className="min-h-11 shrink-0 rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-medium text-on-brand transition-colors hover:bg-brand/90"
        >
          Edit Customer
        </a>
      </header>

      <section
        aria-labelledby="customer-information"
        className="mb-6 rounded-xl border border-border bg-surface p-5 shadow-sm"
      >
        <h2 id="customer-information" className="mb-5 font-semibold">
          Customer Information
        </h2>
        <dl className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <DetailItem label="Customer Name" value={customer.name} />
          <DetailItem label="Phone Number" value={customer.phoneNumber} />
          <DetailItem label="Date Registered" value={customer.dateRegistered} />
          <DetailItem label="Total Orders" value={customer.totalOrders} />
          <DetailItem label="Total Spent" value={customer.totalSpent} />
        </dl>
      </section>

      <section
        aria-labelledby="customer-order-history"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="border-b border-border px-5 py-4">
          <h2 id="customer-order-history" className="font-semibold">
            Order History
          </h2>
        </div>
        <div className="@container">
          <table className="w-full wrap-anywhere @max-[57.5rem]:record-cards text-left text-sm">
            <thead className="bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Tracking Number</th>
                <th scope="col" className="px-5 py-3 font-medium">Order Date</th>
                <th scope="col" className="px-5 py-3 font-medium">Services</th>
                <th scope="col" className="px-5 py-3 font-medium">Total Amount</th>
                <th scope="col" className="px-5 py-3 font-medium">Order Status</th>
                <th scope="col" className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customerOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-muted">
                    No orders are available for this customer.
                  </td>
                </tr>
              ) : (
                customerOrders.map((order) => (
                  <tr key={order.trackingNumber} className="border-t border-border">
                    <td className="px-5 py-4 font-medium text-heading">{order.trackingNumber}</td>
                    <td data-label="Order date" className="px-5 py-4 text-muted">
                      {order.dateReceived ?? order.orderDate ?? 'Not available'}
                    </td>
                    <td data-label="Services" className="px-5 py-4 text-heading">
                      {order.services?.map((service) => service.name).join(', ') || 'Not available'}
                    </td>
                    <td data-label="Total amount" className="px-5 py-4 font-medium text-heading">{order.totalAmount}</td>
                    <td data-label="Order status" className="px-5 py-4 text-heading">{order.orderStatus}</td>
                    <td className="record-actions px-5 py-4">
                      <a
                        href={`/admin/orders/${encodeURIComponent(order.trackingNumber)}`}
                        className="inline-block rounded-lg border border-border px-3 py-2 text-xs font-medium text-brand transition-colors hover:bg-background"
                        aria-label={`View order ${order.trackingNumber}`}
                      >
                        View Order
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
