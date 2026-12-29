import { useState } from 'react';
import Pagination from '../../common/components/Pagination';
import { manilaTime, peso, useAnalytics } from '../../utils/useAnalytics';

const dateRanges = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'custom', label: 'Custom Date Range' },
];

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState('month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const custom = dateRange === 'custom';
  const invalidDateRange = custom && startDate && endDate && endDate < startDate;
  const path = custom ? `reports?range=custom&start=${startDate}&end=${endDate}` : `reports?range=${dateRange}`;

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Reports &amp; Analytics</h1>
        <p className="mt-1 text-sm text-muted">
          Sales use payment dates. Order metrics use intake dates and current status. All dates use Manila time.
        </p>
      </header>

      <section
        aria-label="Report date range"
        className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-4 shadow-sm"
      >
        <div className="w-full sm:w-auto">
          <label htmlFor="report-date-range" className="mb-1 block text-xs font-medium text-muted">
            Date range
          </label>
          <select
            id="report-date-range"
            value={dateRange}
            onChange={(event) => setDateRange(event.target.value)}
            className="h-11 min-w-0 sm:h-10 w-full sm:w-52 rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
          >
            {dateRanges.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        {dateRange === 'custom' && (
          <>
            <div className="w-full sm:w-auto">
              <label htmlFor="report-start-date" className="mb-1 block text-xs font-medium text-muted">
                Start date
              </label>
              <input
                id="report-start-date"
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(event) => setStartDate(event.target.value)}
                className="h-11 min-w-0 sm:h-10 w-full sm:w-auto rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
              />
            </div>
            <div className="w-full sm:w-auto">
              <label htmlFor="report-end-date" className="mb-1 block text-xs font-medium text-muted">
                End date
              </label>
              <input
                id="report-end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
                className="h-11 min-w-0 sm:h-10 w-full sm:w-auto rounded-lg border border-border bg-background px-3 text-sm text-heading outline-none focus:border-brand"
              />
            </div>
          </>
        )}
        {invalidDateRange && (
          <p role="alert" className="w-full text-sm text-red-700">
            End date cannot be earlier than start date.
          </p>
        )}
      </section>

      {custom && (!startDate || !endDate) ? (
        <p className="text-sm text-muted">Choose both dates to view the report.</p>
      ) : !invalidDateRange && <ReportResults key={path} path={path} />}
    </main>
  );
}

function Bars({ rows, currency = false }) {
  const peak = rows.reduce((max, [, value]) => Math.max(max, value), 0);
  return (
    <ul className="mt-5 max-h-80 space-y-4 overflow-y-auto pr-2 text-sm">
      {rows.map(([label, value]) => (
        <li key={label}>
          <div className="mb-1.5 flex flex-wrap justify-between gap-1">
            <span>{label}</span>
            <strong className="font-semibold tabular-nums">{currency ? peso(value) : value}</strong>
          </div>
          <div aria-hidden="true" className="h-2 rounded-full bg-background">
            <div className="h-full rounded-full bg-brand" style={{ width: `${100 * value / peak}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function ReportResults({ path }) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const { data, error, loading } = useAnalytics(`${path}&page=${page}&pageSize=${pageSize}`, { keepPreviousData: true });
  if (!data) return <p role={error ? 'alert' : 'status'}>{error || 'Loading report…'}</p>;
  const summaries = [
    ['Total Sales', peso(data.sales), 'Payments received'],
    ['Total Orders', data.orders, 'All orders received'],
    ['Completed Orders', data.completed, 'Released to customers'],
    ['Outstanding Balances', peso(data.outstanding), 'Excludes cancelled orders'],
  ];

  return (
    <>
      <section
        aria-label="Sales and order summary"
        className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaries.map(([label, value, description]) => (
          <article
            key={label}
            className="rounded-xl border border-border bg-surface p-5 shadow-sm"
          >
            <h2 className="text-sm font-medium text-muted">{label}</h2>
            <p className="mt-5 wrap-anywhere text-2xl font-semibold text-heading">{value}</p>
            <p className="mt-1 text-xs text-muted">{description}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section
          aria-label="Sales overview chart"
          className="rounded-xl border border-border bg-surface p-5 shadow-sm"
        >
          <h2 className="text-base font-semibold">Sales Overview</h2>
          <p className="mt-1 text-sm text-muted">
            Payments collected by day, showing days with sales.
          </p>
          {data.daily.length ? (
            <Bars currency rows={data.daily.map(({ day, amount }) => [day, amount])} />
          ) : <p className="py-12 text-center text-sm text-muted">No payments in this period.</p>}
        </section>

        <section
          aria-label="Order summary by status"
          className="rounded-xl border border-border bg-surface p-5 shadow-sm"
        >
          <h2 className="text-base font-semibold">Orders by Status</h2>
          <p className="mt-1 text-sm text-muted">
            Order distribution for the selected period.
          </p>
          {data.orders ? (
            <Bars rows={Object.entries(data.counts).filter(([, count]) => count > 0)} />
          ) : <p className="py-12 text-center text-sm text-muted">No orders in this period.</p>}
        </section>

        <section
          aria-label="Service performance"
          className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
        >
          <div className="p-5">
            <h2 className="text-base font-semibold">Service Performance</h2>
            <p className="mt-1 text-sm text-muted">
              Order counts and billed amounts before payments, excluding cancelled orders.
            </p>
          </div>
          <div className="@container">
            <table className="w-full wrap-anywhere @max-[30rem]:record-cards text-left text-sm">
              <thead className="bg-background text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Service</th>
                  <th scope="col" className="px-5 py-3 font-medium">Orders</th>
                  <th scope="col" className="px-5 py-3 font-medium">Billed</th>
                </tr>
              </thead>
              <tbody>
                {data.services.length ? data.services.map((service, index) => (
                  <tr key={index} className="border-t border-border">
                    <td className="px-5 py-4 font-medium">{service.name}</td>
                    <td data-label="Orders" className="px-5 py-4">{service.orders}</td>
                    <td data-label="Billed" className="px-5 py-4">{peso(service.billed)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={3} className="px-5 py-12 text-center text-muted">No services billed in this period.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section
          aria-label="Recent sales"
          className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
        >
          <div className="p-5">
            <h2 className="text-base font-semibold">Recent Sales</h2>
            <p className="mt-1 text-sm text-muted">
              {loading ? 'Loading sales…' : 'Recorded transactions for the selected period, newest first.'}
            </p>
          </div>
          <div className="@container">
            <table className="w-full wrap-anywhere @max-[30rem]:record-cards text-left text-sm">
              <thead className="bg-background text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Payment Reference</th>
                  <th scope="col" className="px-5 py-3 font-medium">Order Tracking Number</th>
                  <th scope="col" className="px-5 py-3 font-medium">Payment Date</th>
                  <th scope="col" className="px-5 py-3 font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.recent.length ? data.recent.map((payment) => (
                  <tr key={payment.id} className="border-t border-border">
                    <td className="px-5 py-4 font-medium">{payment.reference}</td>
                    <td data-label="Tracking no." className="px-5 py-4">
                      <a className="text-brand hover:underline"
                        href={`/admin/orders/${encodeURIComponent(payment.trackingNumber)}`}>{payment.trackingNumber}</a>
                    </td>
                    <td data-label="Payment date" className="px-5 py-4">{manilaTime(payment.paidAt)}</td>
                    <td data-label="Amount" className="px-5 py-4">{peso(payment.amount)}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="px-5 py-12 text-center text-muted">No payments in this period.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <fieldset disabled={loading} aria-busy={loading} className="min-w-0">
            <Pagination
              ariaLabel="Recent sales pagination"
              currentPage={data.page}
              itemCount={data.saleCount}
              itemLabel="payments"
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
              pageCount={data.pageCount}
              pageSize={data.pageSize}
            />
          </fieldset>
        </section>
      </div>
    </>
  );
}
