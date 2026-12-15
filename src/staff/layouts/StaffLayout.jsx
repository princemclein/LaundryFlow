import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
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
    description: 'Order details will be available when order data is connected.',
  },
  'staff-order-new': {
    title: 'Receive New Order',
    description: 'Record customer, service, and initial payment details.',
  },
};

export default function StaffLayout({
  page,
  theme,
  trackingNumber,
  orders = [],
  customers = [],
  services = [],
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const details = pageDetails[page] ?? pageDetails['staff-dashboard'];
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden">
      <aside className="flex w-full shrink-0 flex-col border-b border-border bg-surface px-5 py-4 lg:fixed lg:inset-y-0 lg:left-0 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r lg:px-4 lg:py-6">
        <a
          href="/staff/dashboard"
          aria-label="LaundryFlow staff dashboard"
          onClick={closeMobileMenu}
          className="flex items-center lg:px-2"
        >
          <img
            src={theme === 'dark' ? whiteLogo : logo}
            alt="LaundryFlow"
            className="h-auto w-44"
          />
        </a>

        <div
          id="staff-navigation-menu"
          className={`${mobileMenuOpen ? 'block' : 'hidden'} md:mt-4 lg:flex lg:flex-1 lg:flex-col`}
        >
          <nav aria-label="Staff navigation" className="mt-6 lg:mt-10">
            <p className="mb-2 hidden px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-muted md:block">
              Workspace
            </p>
            <ul className="flex flex-col gap-1">
              {navigationItems.map(({ label, href, page: itemPage, icon }) => (
                <li key={itemPage}>
                  <a
                    href={href}
                    onClick={closeMobileMenu}
                    aria-current={
                      page === itemPage || (itemPage === 'staff-orders' && page === 'staff-order-details')
                        ? 'page'
                        : undefined
                    }
                    className={`flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      page === itemPage
                        ? 'bg-accent-light text-brand'
                        : 'text-muted hover:bg-background hover:text-heading'
                    }`}
                  >
                    <FontAwesomeIcon icon={icon} aria-hidden="true" className="mr-3 w-4" />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-6 border-t border-border pt-5 lg:mt-auto">
            <div className="flex items-center gap-3 px-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-light text-brand">
                <FontAwesomeIcon icon={faUser} aria-hidden="true" className="w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-heading">Staff Member</p>
                <p className="truncate text-xs text-muted">Staff account</p>
              </div>
            </div>
            <a
              href="#logout"
              onClick={closeMobileMenu}
              className="mt-3 flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-background hover:text-heading"
            >
              <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" className="mr-3 w-4" />
              Logout
            </a>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 lg:ml-64 lg:h-screen lg:overflow-y-auto md:p-8">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">{details.title}</h1>
            <p className="mt-1 text-sm text-muted">{details.description}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-sm font-medium text-muted sm:inline">
              Staff account
            </span>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close staff navigation' : 'Open staff navigation'}
              aria-expanded={mobileMenuOpen}
              aria-controls="staff-navigation-menu"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-heading transition-colors hover:bg-surface lg:hidden"
            >
              <FontAwesomeIcon icon={mobileMenuOpen ? faXmark : faBars} aria-hidden="true" />
            </button>
          </div>
        </header>
        {page === 'staff-dashboard' ? (
          <StaffDashboard />
        ) : page === 'staff-orders' ? (
          <StaffOrdersPage orders={orders} />
        ) : page === 'staff-order-new' ? (
          <StaffReceiveOrderPage customers={customers} services={services} />
        ) : page === 'staff-order-details' ? (
          <section
            aria-label="Staff order details"
            className="rounded-xl border border-border bg-surface p-5 text-sm text-muted shadow-sm"
          >
            {trackingNumber
              ? `Order ${trackingNumber} details will appear here once connected.`
              : 'Order details will appear here once connected.'}
          </section>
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
