
import { useTheme } from '../../app/providers/useTheme'

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
      <path d="M16 3v4m-2-2h4" />
    </svg>
  )
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'فعال‌سازی حالت روشن' : 'فعال‌سازی حالت تاریک'}
      title={isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
      className="
        group relative flex h-10 items-center gap-2
        rounded-xl border border-[var(--color-border)]
        bg-[var(--color-surface-secondary)]
        px-3 text-[var(--color-text)]
        transition-all duration-300
        hover:border-[var(--color-text-secondary)]
        hover:shadow-md
        active:scale-[0.97]
      "
    >
      <span
        className={`
          flex h-7 w-7 items-center justify-center rounded-lg
          transition-all duration-300
          ${isDark
            ? 'rotate-0 bg-slate-700 text-amber-300'
            : 'rotate-180 bg-amber-100 text-amber-600'}
        `}
      >
        {isDark ? <MoonIcon /> : <SunIcon />}
      </span>

      <span className="min-w-[76px] text-right">
        <span className="block text-xs font-bold">
          {isDark ? 'حالت تاریک' : 'حالت روشن'}
        </span>
        <span className="mt-0.5 block text-[9px] text-[var(--color-text-secondary)]">
          {isDark ? 'Dark Mode' : 'Light Mode'}
        </span>
      </span>

      <span
        className={`
          relative h-5 w-9 rounded-full p-0.5
          transition-colors duration-300
          ${isDark ? 'bg-slate-600' : 'bg-amber-400'}
        `}
      >
        <span
          className={`
            block h-4 w-4 rounded-full bg-white shadow-sm
            transition-transform duration-300
            ${isDark ? 'translate-x-0' : '-translate-x-4'}
          `}
        />
      </span>
    </button>
  )
}

export default ThemeToggle
