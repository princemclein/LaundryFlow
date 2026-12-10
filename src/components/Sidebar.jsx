import logo from '../assets/brand/logo.png'

const navigationItems = [
  { label: 'Dashboard', href: '#dashboard', active: true },
  { label: 'Orders', href: '#orders' },
  { label: 'Customers', href: '#customers' },
  { label: 'Services', href: '#services' },
  { label: 'Reports', href: '#reports' },
]

export default function Sidebar() {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-surface px-5 py-4 md:min-h-screen md:w-64 md:border-b-0 md:border-r md:px-4 md:py-6">
      <a
        href="#dashboard"
        aria-label="LaundryFlow dashboard"
        className="flex items-center md:px-2"
      >
        <img src={logo} alt="LaundryFlow" className="h-auto w-44" />
      </a>

      <nav aria-label="Main navigation" className="mt-6 md:mt-10">
        <p className="mb-3 hidden px-3 text-xs font-semibold uppercase tracking-wider text-muted md:block">
          Workspace
        </p>
        <ul className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:gap-1 md:overflow-visible md:pb-0">
          {navigationItems.map(({ label, href, active }) => (
            <li key={label} className="shrink-0">
              <a
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-accent-light text-brand'
                    : 'text-muted hover:bg-background hover:text-heading'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="mr-2 h-1.5 w-1.5 rounded-full bg-accent"
                  />
                )}
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}