import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import AttentionOrdersPage, {
  AttentionOrdersTable,
} from './components/AttentionOrders';

const dashboardStats = [
  { label: 'Active Orders' },
  { label: 'Ready for Pickup' },
  { label: 'Outstanding Balance' },
  { label: 'Sales Today' },
];

const orderStatuses = [
  'Received',
  'Washing',
  'Drying',
  'Folding and Packaging',
  'Ready for Pickup',
  'On Hold',
];

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('laundryflow-theme') ?? 'light',
  );
  const [activePage, setActivePage] = useState(() =>
    window.location.hash === '#attention-orders'
      ? 'attention-orders'
      : 'dashboard',
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('laundryflow-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(
        window.location.hash === '#attention-orders'
          ? 'attention-orders'
          : 'dashboard',
      );
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="min-h-screen bg-background text-heading transition-colors md:flex">
      <Sidebar theme={theme} onToggleTheme={toggleTheme} />
      {activePage === 'attention-orders' ? (
        <AttentionOrdersPage />
      ) : (
        <main className="min-w-0 flex-1 p-5 md:p-8">
          <header className="mb-8">
            <h1 className="text-2xl font-semibold">Dashboard</h1>
            <p className="mt-1 text-sm text-muted">
              An overview of your laundry operations.
            </p>
          </header>

          <section
            aria-label="Business overview"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {dashboardStats.map(({ label }) => (
              <article
                key={label}
                className="rounded-xl border border-border bg-surface p-5 shadow-sm"
              >
                <h2 className="text-sm font-medium text-muted">{label}</h2>
                <p
                  className="mt-5 text-2xl font-semibold text-heading"
                  aria-label={`${label} unavailable`}
                >
                  N/A
                </p>
                <p className="mt-1 text-xs text-muted">
                  Live data not connected
                </p>
              </article>
            ))}
          </section>

          <section aria-labelledby="status-heading" className="mt-8">
            <div className="mb-4">
              <h2 id="status-heading" className="font-semibold">
                Order status
              </h2>
              <p className="mt-1 text-sm text-muted">
                Orders grouped by their current processing stage.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
              {orderStatuses.map((status) => (
                <article
                  key={status}
                  className="rounded-xl border border-border bg-surface p-5 shadow-sm"
                >
                  <h3 className="text-sm font-medium text-muted">{status}</h3>
                  <p className="mt-4 text-2xl font-semibold text-heading">N/A</p>
                  <p className="mt-1 text-xs text-muted">
                    Live data not connected
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="attention-heading"
            className="mt-8 overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
              <div>
                <h2 id="attention-heading" className="font-semibold">
                  Orders needing attention
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Keep track of processing, pickup, and outstanding balances.
                </p>
              </div>
              <a
                href="#attention-orders"
                aria-label="View all orders needing attention"
                className="shrink-0 rounded-lg border border-border px-3 py-2 text-sm font-medium text-brand transition-colors hover:bg-background"
              >
                View all
              </a>
            </div>
            <AttentionOrdersTable preview />
          </section>

          <section
            aria-labelledby="activity-heading"
            className="mt-8 overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
          >
            <div className="border-b border-border px-5 py-4">
              <h2 id="activity-heading" className="font-semibold">
                Recent activity
              </h2>
              <p className="mt-1 text-sm text-muted">
                New orders, status updates, and payments.
              </p>
            </div>
            <p className="px-5 py-12 text-center text-sm text-muted">
              Activity updates will appear here.
            </p>
          </section>
        </main>
      )}
    </div>
  );
}