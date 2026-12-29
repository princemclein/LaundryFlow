import { useState } from 'react'
import logo from '../../common/assets/brand/Logo.png'
import whiteLogo from '../../common/assets/brand/Logo_white.png'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBars,
  faKey,
  faChartLine,
  faCreditCard,
  faGaugeHigh,
  faGear,
  faClipboardList,
  faRightFromBracket,
  faSoap,
  faXmark,
  faUserGroup,
  faUsers,
} from '@fortawesome/free-solid-svg-icons'
import DisplayToggle from '../components/DisplayToggle'

const navigationItems = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: faGaugeHigh, page: 'dashboard' },
  { label: 'Orders', href: '/admin/orders', icon: faClipboardList, page: 'orders' },
  { label: 'Customers', href: '/admin/customers', icon: faUsers, page: 'customers' },
  { label: 'Services & Pricing', href: '/admin/services', icon: faSoap, page: 'services' },
  { label: 'Payments', href: '/admin/payments', icon: faCreditCard, page: 'payments' },
  { label: 'Staff Management', href: '/admin/staff', icon: faUserGroup, page: 'staff' },
  { label: 'Reports & Analytics', href: '/admin/reports', icon: faChartLine, page: 'reports' },
  { label: 'Settings', href: '/admin/settings', icon: faGear, page: 'settings' },
]

const accountItems = [
  { label: 'Change password', href: '/change-password', icon: faKey },
]

export default function Sidebar({ account, onLogout, theme, onToggleTheme, activePage }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const closeMobileMenu = () => setMobileMenuOpen(false)

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-surface px-5 py-4 max-lg:sticky max-lg:top-0 max-lg:z-30 max-lg:max-h-dvh lg:fixed lg:inset-y-0 lg:left-0 lg:h-screen lg:w-64 lg:border-b-0 lg:border-r lg:px-4 lg:py-6">
      <div className="flex shrink-0 items-center justify-between">
        <a
          href="/admin/dashboard"
          aria-label="LaundryFlow dashboard"
          onClick={closeMobileMenu}
          className="flex items-center lg:px-2"
        >
          <img
            src={theme === 'dark' ? whiteLogo : logo}
            alt="LaundryFlow"
            className="h-auto w-44"
          />
        </a>
        <button
          type="button"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="main-navigation-menu"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-heading transition-colors hover:bg-background lg:hidden"
        >
          <FontAwesomeIcon icon={mobileMenuOpen ? faXmark : faBars} aria-hidden="true" />
        </button>
      </div>

      <div
        id="main-navigation-menu"
        className={`${mobileMenuOpen ? 'block' : 'hidden'} max-lg:overflow-y-auto max-lg:overscroll-contain md:mt-4 lg:flex lg:flex-1 lg:flex-col`}
      >
        <nav aria-label="Main navigation" className="mt-6 lg:mt-10">
          <p className="mb-2 hidden px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-muted md:block">
            Workspace
          </p>
          <ul className="flex flex-col gap-1">
            {navigationItems.map(({ label, href, icon, page, disabled }) => (
              <li key={label}>
                {disabled ? (
                  <button
                    type="button"
                    disabled
                    title="Coming soon"
                    className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm font-medium text-muted opacity-50"
                  >
                    <FontAwesomeIcon icon={icon} aria-hidden="true" className="mr-3 w-4" />
                    <span className="flex-1">{label}</span>
                    <span className="ml-2 text-[9px] uppercase tracking-wide">Soon</span>
                  </button>
                ) : (
                  <a
                    href={href}
                    onClick={closeMobileMenu}
                    aria-current={activePage === page ? 'page' : undefined}
                    className={`flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      activePage === page
                        ? 'bg-accent-light text-brand'
                        : 'text-muted hover:bg-background hover:text-heading'
                    }`}
                  >
                    <FontAwesomeIcon icon={icon} aria-hidden="true" className="mr-3 w-4" />
                    {label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Account navigation" className="mt-6 lg:mt-auto">
          <p className="mb-2 hidden px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-muted md:block">
            {account.name} · Admin
          </p>
          <ul className="flex flex-col gap-1">
            {accountItems.map(({ label, href, icon }) => (
              <li key={label}>
                <a
                  href={href}
                  onClick={closeMobileMenu}
                  className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-background hover:text-heading"
                >
                  <FontAwesomeIcon icon={icon} aria-hidden="true" className="mr-3 w-4" />
                  {label}
                </a>
              </li>
            ))}
            <li>
              <button type="button" onClick={onLogout}
                className="flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium text-muted hover:bg-background hover:text-heading">
                <FontAwesomeIcon icon={faRightFromBracket} aria-hidden="true" className="mr-3 w-4" />
                Logout
              </button>
            </li>
          </ul>
        </nav>

        <DisplayToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </aside>
  )
}
