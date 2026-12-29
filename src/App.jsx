import PasswordPage from './common/components/PasswordPage';
import Login from './common/components/Login';
import Authenticator from './common/components/Authenticator';
import { useAccount } from './utils/useAccount';
import { useAnalytics, peso } from './utils/useAnalytics';
import { useEffect, useState } from 'react';
import Sidebar from './admin/layouts/Sidebar';
import AttentionOrdersPage, {
  AttentionOrdersTable,
} from './admin/pages/AttentionOrders';
import RecentActivityPage, {
  RecentActivitySection,
} from './admin/pages/RecentActivity';
import OrdersPage from './admin/pages/Orders';
import OrderDetailsPage from './admin/pages/OrderDetails';
import CustomersPage from './admin/pages/Customers';
import CustomerDetailsPage from './admin/pages/CustomerDetails';
import CustomerFormPage from './admin/pages/CustomerForm';
import ServicesPage from './admin/pages/Services';
import ServiceFormPage from './admin/pages/ServiceForm';
import PaymentsPage from './admin/pages/Payments';
import ReportsPage from './admin/pages/Reports';
import StaffPage from './admin/pages/Staff';
import SettingsPage from './admin/pages/Settings';
import CustomerTrackingPage from './customer/pages/CustomerTracking';
import StaffLayout from './staff/layouts/StaffLayout';
import { routeFromLocation } from './utils/pageFromHash';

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
  const [route, setRoute] = useState(() =>
    routeFromLocation(window.location.pathname, window.location.hash),
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('laundryflow-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleLocationChange = () => {
      setRoute(routeFromLocation(window.location.pathname, window.location.hash));
    };

    const handleNavigationClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = event.target instanceof Element
        ? event.target.closest('a[href]')
        : null;
      if (!anchor || anchor.target || anchor.hasAttribute('download')) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      event.preventDefault();
      window.history.pushState({}, '', `${url.pathname}${url.search}${url.hash}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    document.addEventListener('click', handleNavigationClick);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
      document.removeEventListener('click', handleNavigationClick);
    };
  }, []);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'));
  };

  const isPublicTracking = route.page === 'tracking';
  const isStaffPage = route.page.startsWith('staff-');
  const emailPage = route.page === 'set-password' || route.page === 'forgot-password';
  const passwordPage = emailPage || route.page === 'change-password';
  const { account, message, signIn, signOut, auth, onVerified } = useAccount(isPublicTracking || emailPage);
  useEffect(() => {
    if (route.page === 'set-password') window.history.replaceState({}, '', '/set-password');
  }, [route]);
  const redirect = account && !account.mfa && !isPublicTracking && !passwordPage && (
    window.location.pathname === '/login' || isStaffPage !== (account.role === 'staff')
  );
  useEffect(() => {
    if (!redirect) return;
    window.history.replaceState({}, '', `/${account.role}/dashboard`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, [redirect, account]);

  useEffect(() => {
    document.title = passwordPage ? 'Password | LaundryFlow' : isPublicTracking
      ? 'Track Your Order | LaundryFlow'
      : !account ? 'Sign in | LaundryFlow' : isStaffPage
        ? 'LaundryFlow Staff'
        : 'Laundry Flow | Admin Dashboard';
  }, [isPublicTracking, isStaffPage, account, passwordPage]);

  if (!emailPage && !isPublicTracking && account?.mfa) {
    return <Authenticator auth={auth} mode={account.mfa} onVerified={onVerified} onCancel={signOut} />;
  }
  if (emailPage || (passwordPage && account)) {
    return <PasswordPage key={route.page} route={route} theme={theme} account={account} />;
  }

  if (!isPublicTracking && (account === undefined || redirect)) {
    return <main role="status" className="min-h-screen bg-background p-8 text-center text-muted">Checking access…</main>;
  }
  if (!isPublicTracking && !account) {
    return <Login theme={theme} message={message} onSignIn={signIn} />;
  }

  if (isStaffPage) {
    return (
      <div className="min-h-screen bg-background text-heading transition-colors">
        <StaffLayout
          key={account.id}
          account={account}
          onLogout={signOut}
          page={route.page}
          theme={theme}
          orderId={route.orderId}
        />
      </div>
    );
  }

  return (
    <div key={account?.id} className={`${isPublicTracking ? 'min-h-screen' : 'min-h-screen lg:flex lg:h-screen lg:overflow-hidden'} bg-background text-heading transition-colors`}>
      {!isPublicTracking && (
        <Sidebar
          account={account}
          onLogout={signOut}
          theme={theme}
          onToggleTheme={toggleTheme}
          activePage={
            route.page === 'order-details'
              ? 'orders'
              : route.page === 'customer-details' || route.page === 'customer-form'
                ? 'customers'
                : route.page === 'service-form'
                  ? 'services'
                : route.page
          }
        />
      )}
      {isPublicTracking ? (
        <CustomerTrackingPage
          key={route.trackingNumber ?? 'tracking-entry'}
          trackingNumber={route.trackingNumber}
        />
      ) : route.page === 'orders' ? (
        <OrdersPage />
      ) : route.page === 'payments' ? (
        <PaymentsPage />
      ) : route.page === 'reports' ? (
        <ReportsPage />
      ) : route.page === 'staff' ? (
        <StaffPage />
      ) : route.page === 'settings' ? (
        <SettingsPage />
      ) : route.page === 'services' ? (
        <ServicesPage />
      ) : route.page === 'service-form' ? (
        <ServiceFormPage
          key={`${route.mode}:${route.serviceId ?? ''}`}
          mode={route.mode}
          serviceId={route.serviceId}
        />
      ) : route.page === 'customers' ? (
        <CustomersPage />
      ) : route.page === 'customer-details' ? (
        <CustomerDetailsPage key={route.customerId} customerId={route.customerId} />
      ) : route.page === 'customer-form' ? (
        <CustomerFormPage
          key={`${route.mode}:${route.customerId ?? ''}`}
          mode={route.mode}
          customerId={route.customerId}
        />
      ) : route.page === 'order-details' ? (
        <OrderDetailsPage
          key={route.trackingNumber}
          trackingNumber={route.trackingNumber}
        />
      ) : route.page === 'attention-orders' ? (
        <AttentionOrdersPage />
      ) : route.page === 'recent-activity' ? (
        <RecentActivityPage />
      ) : (
        <Dashboard />
      )}
    </div>
  );
}

function Dashboard() {
  const { data, error } = useAnalytics('dashboard');
  const dashboardStats = data ? [
    ['Active Orders', data.active],
    ['Ready for Pickup', data.counts['Ready for Pickup']],
    ['Outstanding Balance', peso(data.outstanding)],
    ['Sales Today', peso(data.sales)],
  ] : [];

  return (
    <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted">
          An overview of your laundry operations.
        </p>
      </header>

      {!data ? (
        <p role={error ? 'alert' : 'status'}>{error || 'Loading dashboard…'}</p>
      ) : (
        <>
          <section
            aria-label="Business overview"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {dashboardStats.map(([label, value]) => (
              <article
                key={label}
                className="rounded-xl border border-border bg-surface p-5 shadow-sm"
              >
                <h2 className="text-sm font-medium text-muted">{label}</h2>
                <p className="mt-5 wrap-anywhere text-2xl font-semibold text-heading">{value}</p>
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
                  <p className="mt-4 text-2xl font-semibold text-heading">{data.counts[status]}</p>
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
                href="/admin/attention-orders"
                aria-label="View all orders needing attention"
                className="shrink-0 rounded-lg border border-border px-3 py-2 text-sm font-medium text-brand transition-colors hover:bg-background"
              >
                View all
              </a>
            </div>
            <AttentionOrdersTable preview orders={data.attention} />
          </section>

          <RecentActivitySection activity={data.activity} />
        </>
      )}
    </main>
  );
}
