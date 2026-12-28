import { useEffect, useState } from 'react';
import { api } from '../../utils/api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faXmark } from '@fortawesome/free-solid-svg-icons';
import { getPageItems } from '../../utils/pagination';
import Pagination from '../../common/components/Pagination';

const formatPaymentDate = (paidAt) => {
  if (!paidAt) return 'Not available';

  const date = new Date(paidAt);
  if (Number.isNaN(date.getTime())) return paidAt;

  return new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Manila',
  }).format(date);
};

const formatAmount = (amount) => {
  if (amount == null || !Number.isFinite(Number(amount))) return 'Not available';

  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(Number(amount));
};

export default function PaymentsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api('payments', { signal })
      .then(setData)
      .catch((err) => { if (!signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, []);

  const payments = data?.payments ?? [];
  const paymentSummary = [
    ['Total Payments Received', formatAmount(data?.totalReceived), 'All recorded payments'],
    ['Total Transactions', payments.length.toLocaleString('en-PH'), 'All payment methods'],
    ['Outstanding Balances', formatAmount(data?.outstandingBalance), 'Excludes cancelled orders'],
  ];
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const query = searchQuery.trim().toLowerCase();
  const invalidDateRange = Boolean(startDate && endDate && endDate < startDate);
  const paymentMethods = [...new Set(payments.map((payment) => payment.method).filter(Boolean))];
  const filteredPayments = payments.filter((payment) => {
    if (invalidDateRange) return false;

    const searchFields = [
      payment.trackingNumber,
      payment.customer,
      payment.reference,
      payment.id,
    ];
    const matchesSearch = !query || searchFields.some((value) =>
      String(value ?? '').toLowerCase().includes(query),
    );
    const matchesMethod = !paymentMethod || payment.method === paymentMethod;
    const paymentDate = payment.paymentDate;
    const matchesStartDate = !startDate || paymentDate >= startDate;
    const matchesEndDate = !endDate || paymentDate <= endDate;

    return matchesSearch && matchesMethod && matchesStartDate && matchesEndDate;
  });
  const pageCount = Math.max(1, Math.ceil(filteredPayments.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visiblePayments = getPageItems(filteredPayments, currentPage, pageSize);
  const hasFilters = Boolean(
    searchQuery || paymentMethod || startDate || endDate,
  );
  const resetFilters = () => {
    setSearchQuery('');
    setPaymentMethod('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Payments</h1>
        <p className="mt-1 text-sm text-muted">
          Monitor recorded payments and outstanding balances.
        </p>
      </header>

      <section
        aria-label="Payment summary"
        className="mb-6 grid gap-4 sm:grid-cols-3"
      >
        {paymentSummary.map(([label, value, caption]) => (
          <article
            key={label}
            className="rounded-xl border border-border bg-surface p-5 shadow-sm"
          >
            <h2 className="text-sm font-medium text-muted">{label}</h2>
            <p className="mt-5 wrap-anywhere text-2xl font-semibold text-heading">
              {data ? value : error ? '—' : 'Loading…'}
            </p>
            <p className="mt-1 text-xs text-muted">{caption}</p>
          </article>
        ))}
      </section>

      <section
        aria-label="Payments content"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <div className="flex flex-wrap items-end gap-3 border-b border-border p-4">
          <div className="w-full sm:max-w-md">
            <label htmlFor="payment-search" className="sr-only">
              Search payments
            </label>
            <div className="relative">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 w-4 -translate-y-1/2 text-muted"
              />
              <input
                id="payment-search"
                type="search"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setPage(1);
                }}
                placeholder="Customer, tracking number, reference or ID"
                className="h-11 min-w-0 sm:h-10 w-full rounded-lg border border-border bg-background pl-10 pr-10 text-base sm:text-sm text-heading outline-none placeholder:text-muted focus:border-brand"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setPage(1);
                  }}
                  aria-label="Clear payment search"
                  className="absolute right-0 top-1/2 flex size-11 sm:size-10 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface hover:text-heading"
                >
                  <FontAwesomeIcon icon={faXmark} aria-hidden="true" className="w-3" />
                </button>
              )}
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="payment-method" className="mb-1 block text-xs font-medium text-muted">
              Payment method
            </label>
            <select
              id="payment-method"
              value={paymentMethod}
              onChange={(event) => {
                setPaymentMethod(event.target.value);
                setPage(1);
              }}
              className="h-11 min-w-0 sm:h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none sm:w-48 focus:border-brand"
            >
              <option value="">All methods</option>
              {paymentMethods.map((method) => (
                <option key={method} value={method}>{method}</option>
              ))}
            </select>
          </div>
          <div className="grid w-full gap-3 min-[400px]:grid-cols-2 sm:flex sm:w-auto sm:items-end">
            <div>
              <label htmlFor="payment-start-date" className="mb-1 block text-xs font-medium text-muted">
                Start Date
              </label>
              <input
                id="payment-start-date"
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
              <label htmlFor="payment-end-date" className="mb-1 block text-xs font-medium text-muted">
                End Date
              </label>
              <input
                id="payment-end-date"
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
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="col-span-full h-11 w-full sm:h-10 whitespace-nowrap sm:w-auto rounded-lg border border-border px-3 text-sm font-medium text-brand transition-colors hover:bg-background"
            >
              Clear Filters
            </button>
          )}
        </div>
        {invalidDateRange && (
          <p role="alert" className="border-b border-border px-4 py-2 text-sm text-red-700">
            End date cannot be earlier than start date.
          </p>
        )}
        <div className="@container">
          <table className="w-full wrap-anywhere @max-[57.5rem]:record-cards text-left text-sm">
            <thead className="bg-background text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Payment Reference / ID</th>
                <th scope="col" className="px-5 py-3 font-medium">Order Tracking Number</th>
                <th scope="col" className="px-5 py-3 font-medium">Customer Name</th>
                <th scope="col" className="px-5 py-3 font-medium">Payment Date</th>
                <th scope="col" className="px-5 py-3 font-medium">Amount Paid</th>
                <th scope="col" className="px-5 py-3 font-medium">Payment Method</th>
                <th scope="col" className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-muted">
                    {error ? <span role="alert">{error}</span>
                      : data ? 'No payment records are available.' : 'Loading payments…'}
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-muted">
                    No payments match the active filters.
                  </td>
                </tr>
              ) : (
                visiblePayments.map((payment) => (
                  <tr key={payment.id ?? payment.reference} className="border-t border-border">
                    <td className="px-5 py-4 font-medium text-heading">
                      {payment.reference ?? payment.id ?? 'Not available'}
                    </td>
                    <td data-label="Tracking no." className="px-5 py-4 text-heading">
                      {payment.trackingNumber ?? 'Not available'}
                    </td>
                    <td data-label="Customer" className="px-5 py-4 text-heading">
                      {payment.customer ?? 'Not available'}
                    </td>
                    <td data-label="Payment date" className="px-5 py-4 text-muted">{formatPaymentDate(payment.paidAt)}</td>
                    <td data-label="Amount paid" className="px-5 py-4 font-medium text-heading">{formatAmount(payment.amount)}</td>
                    <td className="record-badge px-5 py-4">
                      <span className="inline-flex rounded-full bg-accent-light px-2.5 py-1 text-xs font-medium text-brand">
                        {payment.method ?? 'Not available'}
                      </span>
                    </td>
                    <td className="record-actions px-5 py-4">
                      {payment.trackingNumber ? (
                        <a
                          href={`/admin/orders/${encodeURIComponent(payment.trackingNumber)}`}
                          aria-label={`View order ${payment.trackingNumber}`}
                          className="inline-block rounded-lg border border-border px-3 py-2 text-xs font-medium text-brand transition-colors hover:bg-background"
                        >
                          View Order
                        </a>
                      ) : (
                        <span className="text-muted">Not available</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          ariaLabel="Payments pagination"
          currentPage={currentPage}
          itemCount={filteredPayments.length}
          itemLabel="payments"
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
