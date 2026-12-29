import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faKey,
  faClipboardList,
  faGaugeHigh,
  faPlus,
  faRightFromBracket,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import StaffDashboard from '../pages/StaffDashboard';
import StaffOrdersPage from '../pages/StaffOrdersPage';
import StaffReceiveOrderPage from '../pages/StaffReceiveOrderPage';
import StaffOrderDetailsPage from '../pages/StaffOrderDetailsPage';
import logo from '../../common/assets/brand/Logo.png';
import whiteLogo from '../../common/assets/brand/Logo_white.png';

const navigationItems = [
  { label: 'Dashboard', href: '/staff/dashboard', page: 'staff-dashboard', icon: faGaugeHigh },
  { label: 'Orders', href: '/staff/orders', page: 'staff-orders', icon: faClipboardList },
  { label: 'Receive New Order', href: '/staff/orders/new', page: 'staff-order-new', icon: faPlus },
];

const pageDetails = {
  'staff-dashboard': {
    title: 'Dashboard',
    description: 'Your staff workspace.',
  },
  'staff-orders': {
    title: 'Orders',
    description: 'Search and review received orders.',
  },
  'staff-order-details': {
    title: 'Order Details',
    description: 'Review payments, update progress and manage pickup.',
  },
  'staff-order-new': {
    title: 'Receive New Order',
    description: 'Record customer, service, and initial payment details.',
  },
};

export default function StaffLayout({
  account,
  onLogout,
  page,
  theme,
  orderId,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const details = pageDetails[page] ?? pageDetails['staff-dashboard'];
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen w-full overflow-x-clip lg:flex lg:h-screen lg:overflow-hidden">
      <aside className="flex w-full shrink-0 flex-col border-b border-border bg-surface px-4 py-4 sm:px-5 max-lg:sticky max-lg:top-0 max-lg:z-30 max-lg:max-h-dvh lg:fixed lg:inset-y-0 lg:left-0 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r lg:px-4 lg:py-6">
        <div className="flex shrink-0 items-center justify-between gap-3">
          <a
            href="/staff/dashboard"
            aria-label="LaundryFlow staff dashboard"
            onClick={closeMobileMenu}
            className="flex items-center lg:px-2"
          >
            <img
              src={theme === 'dark' ? whiteLogo : logo}
              alt="LaundryFlow"
              className="h-auto w-40 sm:w-44"
            />
          </a>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close staff navigation' : 'Open staff navigation'}
            aria-expanded={mobileMenuOpen}
            aria-controls="staff-navigation-menu"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border text-heading transition-colors hover:bg-background lg:hidden"
          >
            <FontAwesomeIcon icon={mobileMenuOpen ? faXmark : faBars} aria-hidden="true" />
          </button>
        </div>

        <div
          id="staff-navigation-menu"
          className={`${mobileMenuOpen ? 'block' : 'hidden'} max-lg:overflow-y-auto max-lg:overscroll-contain md:mt-4 lg:flex lg:flex-1 lg:flex-col`}
        >
          <nav aria-label="Staff navigation" className="mt-6 lg:mt-10">
            <p className="mb-2 hidden px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-muted md:block">
              Workspace
            </p>
            <ul className="flex flex-col gap-1">
              {navigationItems.map(({ label, href, page: itemPage, icon }) => {
                const isCurrent = page === itemPage
                  || (itemPage === 'staff-orders' && page === 'staff-order-details');
                return (
                  <li key={itemPage}>
                    <a
                      href={href}
                      onClick={closeMobileMenu}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isCurrent
                          ? 'bg-accent-light text-brand'
                          : 'text-muted hover:bg-background hover:text-heading'
                      }`}
                    >
                      <FontAwesomeIcon icon={icon} aria-hidden="true" className="mr-3 w-4" />
                      {label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-6 border-t border-border pt-5 lg:mt-auto">
            <div className="flex items-center gap-3 px-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-light text-brand">
                <FontAwesomeIcon icon={faUser} aria-hidden="true" className="w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-heading">{account.name}</p>
                <p className="truncate text-xs text-muted">Staff account</p>
              </div>
            </div>
            <a href="/change-password" onClick={closeMobileMenu}
              className="mt-3 flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-background hover:text-heading">
              <FontAwesomeIcon icon={faKey} aria-hidden="true" className="mr-3 w-4" />
              Change password
            </a>
            <button
              type="button"
              onClick={onLogout}
              className="mt-3 flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-background hover:text-heading"
            >
              <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" className="mr-3 w-4" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
        <header className="mb-6 flex flex-wrap items-start justify-between gap-4 md:mb-8">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold">{details.title}</h1>
            <p className="mt-1 text-sm text-muted">{details.description}</p>
          </div>
          <span className="hidden shrink-0 text-sm font-medium text-muted sm:inline">
            Staff account
          </span>
        </header>
        {page === 'staff-dashboard' ? (
          <StaffDashboard />
        ) : page === 'staff-orders' ? (
          <StaffOrdersPage />
        ) : page === 'staff-order-new' ? (
          <StaffReceiveOrderPage receiver={account.name} />
        ) : page === 'staff-order-details' ? (
          <StaffOrderDetailsPage
            key={orderId}
            orderId={orderId}
          />
        ) : (
          <section
            aria-label={`${details.title} content`}
            className="rounded-xl border border-border bg-surface p-5 text-sm text-muted shadow-sm"
          >
            This page is a placeholder for upcoming staff features.
          </section>
        )}
      </main>
    </div>
  );
}
