import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons'

export default function DisplayToggle({ theme, onToggle }) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === 'dark'}
      onClick={onToggle}
      className="mt-2 flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-background hover:text-heading"
    >
      <FontAwesomeIcon
        icon={theme === 'dark' ? faSun : faMoon}
        aria-hidden="true"
        className="mr-3 w-4"
      />
      Switch to {nextTheme} mode
    </button>
  )
}
