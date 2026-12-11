import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClipboardList,
  faClock,
  faMoneyBillWave,
  faWallet,
} from '@fortawesome/free-solid-svg-icons';
import Sidebar from './components/Sidebar';

const dashboardStats = [
  { label: 'Active Orders', icon: faClipboardList },
  { label: 'Ready for Pickup', icon: faClock },
  { label: 'Outstanding Balance', icon: faWallet },
  { label: 'Sales Today', icon: faMoneyBillWave },
];

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('laundryflow-theme') ?? 'light',
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('laundryflow-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="min-h-screen bg-background text-heading transition-colors md:flex">
      <Sidebar theme={theme} onToggleTheme={toggleTheme} />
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
          {dashboardStats.map(({ label, icon }) => (
            <article
              key={label}
              className="rounded-xl border border-border bg-surface p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted">{label}</h2>
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-light text-brand"
                >
                  <FontAwesomeIcon icon={icon} aria-hidden="true" />
                </span>
              </div>
              <p
                className="mt-5 text-2xl font-semibold text-heading"
                aria-label={`${label} unavailable`}
              >
                N/A
              </p>
              <p className="mt-1 text-xs text-muted">Live data not connected</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}