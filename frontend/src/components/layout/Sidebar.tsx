
import { NavLink } from 'react-router-dom'

const menuItems = [
  { label: 'نمای کلی', path: '/', icon: '▦', end: true },
  { label: 'تابلوهای برق', path: '/devices', icon: '▤' },
  { label: 'هشدارها', path: '/alerts', icon: '⚠' },
  { label: 'رویدادها', path: '/events', icon: '◷' },
  { label: 'تنظیمات', path: '/settings', icon: '⚙' },
]

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="بستن منو"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 right-0 z-50 flex w-72 flex-col
          border-l border-[var(--color-border)]
          bg-[var(--color-surface)]
          transition-transform duration-300
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        {/* سربرگ */}
        <div className="flex h-20 items-center justify-between border-b border-[var(--color-border)] px-5">
          <div>
            <h2 className="text-lg font-bold text-[var(--color-text)]">
              داده‌محوران AI
            </h2>

            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              سامانه تلمتری هوشمند
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن منو"
            className="rounded-lg p-2 text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-secondary)] lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* منوی اصلی */}
        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
          <p className="mb-4 px-3 text-xs font-semibold text-[var(--color-text-secondary)]">
            منوی اصلی
          </p>

          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3 rounded-xl px-4 py-3
                text-sm font-medium transition-colors
                ${
                  isActive
                    ? 'bg-[var(--color-accent)] text-white shadow-md'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-secondary)] hover:text-[var(--color-text)]'
                }
              `}
            >
              <span className="flex h-6 w-6 items-center justify-center text-lg">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* وضعیت سامانه */}
        <div className="border-t border-[var(--color-border)] p-4">
          <div className="rounded-xl bg-[var(--color-surface-secondary)] p-3">
            <p className="text-xs font-semibold text-[var(--color-text)]">
              وضعیت سامانه
            </p>

            <div className="mt-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--color-success)]" />

              <span className="text-xs text-[var(--color-text-secondary)]">
                آماده اتصال
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
