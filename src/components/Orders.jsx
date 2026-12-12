export default function OrdersPage() {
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
        className="min-h-64 rounded-xl border border-border bg-surface shadow-sm"
      />
    </main>
  );
}
