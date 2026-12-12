import logo from '../assets/brand/Logo.png'
import whiteLogo from '../assets/brand/Logo_white.png'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChartLine,
  faComments,
  faGaugeHigh,
  faGear,
  faClipboardList,
  faRightFromBracket,
  faSoap,
  faUsers,
} from '@fortawesome/free-solid-svg-icons'
import DisplayToggle from './DisplayToggle'

const navigationItems = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: faGaugeHigh, page: 'dashboard' },
  { label: 'Orders', href: '/admin/orders', icon: faClipboardList, page: 'orders' },
  { label: 'Customers', href: '#customers', icon: faUsers },
  { label: 'Services', href: '#services', icon: faSoap },
  { label: 'Reports', href: '#reports', icon: faChartLine },
]

const accountItems = [
  { label: 'Customer Feedback', href: '#customer-feedback', icon: faComments },
  { label: 'Settings', href: '#settings', icon: faGear },
  { label: 'Logout', href: '#logout', icon: faRightFromBracket },
]

export default function Sidebar({ theme, onToggleTheme, activePage }) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-surface px-5 py-4 md:fixed md:inset-y-0 md:left-0 md:h-screen md:w-64 md:border-b-0 md:border-r md:px-4 md:py-6">
      <a
        href="/admin/dashboard"
        aria-label="LaundryFlow dashboard"
        className="flex items-center md:px-2"
      >
        <img
          src={theme === 'dark' ? whiteLogo : logo}
          alt="LaundryFlow"
          className="h-auto w-44"
        />
      </a>

      <nav aria-label="Main navigation" className="mt-6 md:mt-10">
        <p className="mb-2 hidden px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-muted md:block">
          Workspace
        </p>
        <ul className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:gap-1 md:overflow-visible md:pb-0">
          {navigationItems.map(({ label, href, icon, page }) => (
            <li key={label} className="shrink-0">
              <a
                href={href}
                aria-current={
                  (activePage === 'dashboard' && page === 'dashboard') ||
                  (activePage === 'orders' && page === 'orders')
                    ? 'page'
                    : undefined
                }
                className={`flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  (activePage === 'dashboard' && page === 'dashboard') ||
                  (activePage === 'orders' && page === 'orders')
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

      <nav aria-label="Account navigation" className="mt-6 md:mt-auto">
        <p className="mb-2 hidden px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-muted md:block">
          Account
        </p>
        <ul className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:gap-1 md:overflow-visible md:pb-0">
          {accountItems.map(({ label, href, icon }) => (
            <li key={label} className="shrink-0">
              <a
                href={href}
                className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-background hover:text-heading"
              >
                <FontAwesomeIcon icon={icon} aria-hidden="true" className="mr-3 w-4" />
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <DisplayToggle theme={theme} onToggle={onToggleTheme} />
    </aside>
  )
}