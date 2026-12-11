export function AttentionOrdersTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead className="bg-background text-xs uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className="px-5 py-3 font-medium">
              Tracking number
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Customer
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Status
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Est. completion
            </th>
            <th scope="col" className="px-5 py-3 font-medium">
              Balance due
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={5} className="px-5 py-12 text-center text-muted">
              Order records will appear here once connected.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function AttentionOrdersPage() {
  return (
    <main className="min-w-0 flex-1 p-5 md:p-8">
      <a
        href="#dashboard"
        className="text-sm font-medium text-brand hover:underline"
      >
        Back to dashboard
      </a>
      <header className="mb-8 mt-5">
        <h1 className="text-2xl font-semibold">Orders needing attention</h1>
        <p className="mt-1 text-sm text-muted">
          Review orders that need follow-up.
        </p>
      </header>
      <section
        aria-label="All orders needing attention"
        className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
      >
        <AttentionOrdersTable />
      </section>
    </main>
  );
}
