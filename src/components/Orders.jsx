import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowLeft,
  faChevronDown,
  faMagnifyingGlass,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { filterOrders, findOrderByTrackingNumber } from '../utils/filterOrders';

const mockOrders = [
  {
    trackingNumber: 'LF-2026-001',
    customer: 'Maria Santos',
    dateReceived: 'Dec 12, 2026',
    receivedAt: '2026-12-12',
    totalAmount: 'P1,250.00',
    amountPaid: 'P1,250.00',
    outstandingBalance: 'P0.00',
    paymentStatus: 'Paid',
    orderStatus: 'Ready for Pickup',
    phoneNumber: '0917 555 0142',
    estimatedCompletion: 'Dec 13, 2026',
    actualPickupDate: null,
    services: [
      {
        name: 'Wash and Fold',
        pricingUnit: 'Kilogram',
        quantity: '6 kg',
        unitPrice: 'P120.00',
        subtotal: 'P720.00',
      },
      {
        name: 'Dry Cleaning',
        pricingUnit: 'Piece',
        quantity: '3 pcs',
        unitPrice: 'P176.67',
        subtotal: 'P530.00',
      },
    ],
  },
  {
    trackingNumber: 'LF-2026-002',
    customer: 'Carlos Reyes',
    dateReceived: 'Dec 12, 2026',
    receivedAt: '2026-12-12',
    totalAmount: 'P850.00',
    amountPaid: 'P500.00',
    outstandingBalance: 'P350.00',
    paymentStatus: 'Partially Paid',
    orderStatus: 'Washing',
    phoneNumber: '0918 246 8013',
    estimatedCompletion: 'Dec 14, 2026',
    actualPickupDate: null,
    services: [
      {
        name: 'Wash and Dry',
        pricingUnit: 'Load',
        quantity: '1 load',
        unitPrice: 'P850.00',
        subtotal: 'P850.00',
      },
    ],
  },
  {
    trackingNumber: 'LF-2026-003',
    customer: 'Angela Cruz',
    dateReceived: 'Dec 11, 2026',
    receivedAt: '2026-12-11',
    totalAmount: 'P620.00',
    amountPaid: 'P0.00',
    outstandingBalance: 'P620.00',
    paymentStatus: 'Unpaid',
    orderStatus: 'Received',
    phoneNumber: '0927 123 4567',
    estimatedCompletion: 'Dec 13, 2026',
    actualPickupDate: null,
    services: [
      {
        name: 'Wash and Fold',
        pricingUnit: 'Kilogram',
        quantity: '5 kg',
        unitPrice: 'P124.00',
        subtotal: 'P620.00',
      },
    ],
  },
  {
    trackingNumber: 'LF-2026-004',
    customer: 'Miguel Torres',
    dateReceived: 'Dec 11, 2026',
    receivedAt: '2026-12-11',
    totalAmount: 'P1,480.00',
    amountPaid: 'P1,480.00',
    outstandingBalance: 'P0.00',
    paymentStatus: 'Paid',
    orderStatus: 'Folding and Packaging',
    phoneNumber: '0908 765 4321',
    estimatedCompletion: 'Dec 13, 2026',
    actualPickupDate: null,
    services: [
      {
        name: 'Wash and Fold',
        pricingUnit: 'Kilogram',
        quantity: '8 kg',
        unitPrice: 'P120.00',
        subtotal: 'P960.00',
      },
      {
        name: 'Dry Cleaning',
        pricingUnit: 'Piece',
        quantity: '4 pcs',
        unitPrice: 'P130.00',
        subtotal: 'P520.00',
      },
    ],
  },
  {
    trackingNumber: 'LF-2026-005',
    customer: 'Jennifer Lim',
    dateReceived: 'Dec 10, 2026',
    receivedAt: '2026-12-10',
    totalAmount: 'P950.00',
    amountPaid: 'P400.00',
    outstandingBalance: 'P550.00',
    paymentStatus: 'Partially Paid',
    orderStatus: 'Drying',
    phoneNumber: '0935 321 7890',
    estimatedCompletion: 'Dec 12, 2026',
    actualPickupDate: null,
    services: [
      {
        name: 'Comforter Cleaning',
        pricingUnit: 'Piece',
        quantity: '2 pcs',
        unitPrice: 'P475.00',
        subtotal: 'P950.00',
      },
    ],
  },
  {
    trackingNumber: 'LF-2026-006',
    customer: 'Roberto Garcia',
    dateReceived: 'Dec 9, 2026',
    receivedAt: '2026-12-09',
    totalAmount: 'P720.00',
    amountPaid: 'P720.00',
    outstandingBalance: 'P0.00',
    paymentStatus: 'Paid',
    orderStatus: 'Released',
    phoneNumber: '0915 987 6543',
    estimatedCompletion: 'Dec 11, 2026',
    actualPickupDate: 'Dec 11, 2026',
    services: [
      {
        name: 'Wash and Fold',
        pricingUnit: 'Kilogram',
        quantity: '6 kg',
        unitPrice: 'P120.00',
        subtotal: 'P720.00',
      },
    ],
  },
  {
    trackingNumber: 'LF-2026-007',
    customer: 'Patricia Mendoza',
    dateReceived: 'Dec 9, 2026',
    receivedAt: '2026-12-09',
    totalAmount: 'P1,100.00',
    amountPaid: 'P0.00',
    outstandingBalance: 'P1,100.00',
    paymentStatus: 'Unpaid',
    orderStatus: 'On Hold',
    phoneNumber: '0945 246 1357',
    estimatedCompletion: 'Dec 15, 2026',
    actualPickupDate: null,
    services: [
      {
        name: 'Wash and Dry',
        pricingUnit: 'Load',
        quantity: '2 loads',
        unitPrice: 'P550.00',
        subtotal: 'P1,100.00',
      },
    ],
  },
  {
    trackingNumber: 'LF-2026-008',
    customer: 'Daniel Ramos',
    dateReceived: 'Dec 8, 2026',
    receivedAt: '2026-12-08',
    totalAmount: 'P540.00',
    amountPaid: 'P0.00',
    outstandingBalance: 'P540.00',
    paymentStatus: 'Unpaid',
    orderStatus: 'Cancelled',
    phoneNumber: '0932 864 2097',
    estimatedCompletion: null,
    actualPickupDate: null,
    services: [
      {
        name: 'Wash and Fold',
        pricingUnit: 'Kilogram',
        quantity: '4 kg',
        unitPrice: 'P135.00',
        subtotal: 'P540.00',
      },
    ],
  },
];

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

function DetailItem({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-heading">{value || 'Not available'}</dd>
    </div>
  );
}

export default function OrdersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedTrackingNumber, setSelectedTrackingNumber] = useState(null);
  const invalidDateRange = Boolean(startDate && endDate && endDate < startDate);
  const filteredOrders = filterOrders(
    mockOrders,
    searchQuery,
    statusFilter,
    startDate,
    endDate,
  );
  const selectedOrder = findOrderByTrackingNumber(
    mockOrders,
    selectedTrackingNumber,
  );

  if (selectedOrder) {
    return (
      <main className="min-w-0 flex-1 p-5 md:ml-64 md:h-screen md:overflow-y-auto md:p-8">
        <button
          type="button"
          onClick={() => setSelectedTrackingNumber(null)}
          className="mb-5 flex items-center gap-2 text-sm font-medium text-brand hover:underline"
        >
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" className="w-3" />
          Back to Orders
        </button>

        <header className="mb-6">
          <h1 className="text-2xl font-semibold">Order Details</h1>
          <p className="mt-1 text-sm text-muted">{selectedOrder.trackingNumber}</p>
        </header>

        <div className="grid gap-5 xl:grid-cols-2">
          <section aria-labelledby="order-information" className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <h2 id="order-information" className="mb-5 font-semibold">Order Information</h2>
            <dl className="grid gap-5 sm:grid-cols-2">
              <DetailItem label="Tracking Number" value={selectedOrder.trackingNumber} />
              <DetailItem label="Order Status" value={selectedOrder.orderStatus} />
              <DetailItem label="Date Received" value={selectedOrder.dateReceived} />
              <DetailItem label="Estimated Completion" value={selectedOrder.estimatedCompletion} />
              {selectedOrder.orderStatus === 'Released' && (
                <DetailItem label="Actual Pickup Date" value={selectedOrder.actualPickupDate} />
              )}
            </dl>
          </section>

          <section aria-labelledby="customer-information" className="rounded-xl border border-border bg-surface p-5 shadow-sm">
            <h2 id="customer-information" className="mb-5 font-semibold">Customer Information</h2>
            <dl className="grid gap-5 sm:grid-cols-2">
              <DetailItem label="Customer Name" value={selectedOrder.customer} />
              <DetailItem label="Phone Number" value={selectedOrder.phoneNumber} />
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
                  {selectedOrder.services?.length ? selectedOrder.services.map((service) => (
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
              <DetailItem label="Total Amount" value={selectedOrder.totalAmount} />
              <DetailItem label="Amount Paid" value={selectedOrder.amountPaid} />
              <DetailItem label="Outstanding Balance" value={selectedOrder.outstandingBalance} />
              <DetailItem label="Payment Status" value={selectedOrder.paymentStatus} />
            </dl>
          </section>
        </div>
      </main>
    );
  }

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
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by tracking number or customer"
                className="h-10 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-sm text-heading outline-none placeholder:text-muted focus:border-brand"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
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
                onChange={(event) => setStatusFilter(event.target.value)}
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
                onChange={(event) => setStartDate(event.target.value)}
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
                onChange={(event) => setEndDate(event.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none sm:w-40 focus:border-brand"
              />
            </div>
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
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
        <p className="sr-only" aria-live="polite">
          {filteredOrders.length} orders displayed
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-230 text-left text-sm">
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
              {filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm text-muted"
                  >
                    No orders match the active filters.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.trackingNumber}
                    className="border-t border-border"
                  >
                    <td className="px-5 py-4 font-medium text-heading">
                      {order.trackingNumber}
                    </td>
                    <td className="px-5 py-4 text-heading">{order.customer}</td>
                    <td className="px-5 py-4 text-muted">{order.dateReceived}</td>
                    <td className="px-5 py-4 font-medium text-heading">
                      {order.totalAmount}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${paymentBadgeStyles[order.paymentStatus]}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${orderBadgeStyles[order.orderStatus]}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedTrackingNumber(order.trackingNumber)}
                        className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-brand transition-colors hover:bg-background"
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
      </section>
    </main>
  );
}
