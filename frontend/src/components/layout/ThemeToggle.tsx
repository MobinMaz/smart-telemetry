
import { useTheme } from '../../app/providers/useTheme'

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()

  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-medium text-[var(--color-text)] transition hover:bg-[var(--color-surface-secondary)]"
    >
      <span className="text-lg" aria-hidden="true">
        {isDark ? '☀️' : '🌙'}
      </span>

      <span>
        {isDark ? 'Light Mode' : 'Dark Mode'}
      </span>
    </button>
  )
}

export default ThemeToggle
