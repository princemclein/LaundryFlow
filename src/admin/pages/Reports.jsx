import { useState } from 'react';

const summaryLabels = [
  'Total Sales',
  'Total Orders',
  'Completed Orders',
  'Outstanding Balances',
];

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
  const invalidDateRange = Boolean(startDate && endDate && endDate < startDate);

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Reports &amp; Analytics</h1>
        <p className="mt-1 text-sm text-muted">
          Review sales and business activity for the selected period.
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

      <section
        aria-label="Sales and order summary"
        className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryLabels.map((label) => (
          <article
            key={label}
            className="rounded-xl border border-border bg-surface p-5 shadow-sm"
          >
            <h2 className="text-sm font-medium text-muted">{label}</h2>
            <p className="mt-5 text-2xl font-semibold text-heading">N/A</p>
            <p className="mt-1 text-xs text-muted">Report data not connected</p>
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
            Sales over the selected period.
          </p>
          <div className="mt-5 flex min-h-56 items-center justify-center rounded-lg border border-dashed border-border bg-background px-6 text-center">
            <p className="max-w-sm text-sm text-muted">
              Sales chart will appear when sales data is connected.
            </p>
          </div>
        </section>

        <section
          aria-label="Order summary by status"
          className="rounded-xl border border-border bg-surface p-5 shadow-sm"
        >
          <h2 className="text-base font-semibold">Orders by Status</h2>
          <p className="mt-1 text-sm text-muted">
            Order distribution for the selected period.
          </p>
          <p className="mt-5 flex min-h-56 items-center justify-center rounded-lg bg-background px-6 text-center text-sm text-muted">
            Order status data will appear when order records are connected.
          </p>
        </section>

        <section
          aria-label="Service performance"
          className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
        >
          <div className="p-5">
            <h2 className="text-base font-semibold">Service Performance</h2>
            <p className="mt-1 text-sm text-muted">
              Sales and order counts by service.
            </p>
          </div>
          <div className="@container">
            <table className="w-full wrap-anywhere @max-[30rem]:record-cards text-left text-sm">
              <thead className="bg-background text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Service</th>
                  <th scope="col" className="px-5 py-3 font-medium">Orders</th>
                  <th scope="col" className="px-5 py-3 font-medium">Sales</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={3} className="px-5 py-12 text-center text-sm text-muted">
                    Service performance will appear when order data is connected.
                  </td>
                </tr>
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
              Recent recorded transactions for the selected period.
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
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-sm text-muted">
                    No sales transactions are available.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
