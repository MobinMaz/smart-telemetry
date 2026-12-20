
import { NavLink } from 'react-router-dom'
import companyLogo from '../../assets/brand/photo_31369757503_x.jpg'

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
          className="fixed inset-0 z-40 bg-[var(--color-overlay)] backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 right-0 z-50 flex w-[280px] max-w-[85vw] flex-col
          border-l border-[var(--color-border)]
          bg-[var(--color-surface)]
          transition-transform duration-300 ease-in-out
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        {/* Brand */}
        <div className="flex h-[92px] shrink-0 items-center justify-between border-b border-[var(--color-border)] px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e5e7eb] bg-white p-1.5">
              <img
                src={companyLogo}
                alt="لوگوی داده‌محوران AI"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-[var(--color-text)]">
                داده‌محوران AI
              </h2>

              <p className="mt-1 text-[10px] text-[var(--color-text-secondary)]">
                Smart Telemetry
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن منو"
            className="rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-secondary)] lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-wider text-[var(--color-text-secondary)]">
            فضای کاری
          </p>

          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) => `
                group relative flex items-center gap-3 rounded-lg px-3.5 py-3
                text-[13px] font-medium transition-all duration-200
                ${
                  isActive
                    ? 'bg-[var(--color-surface-secondary)] text-[var(--color-text)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-secondary)] hover:text-[var(--color-text)]'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute right-0 top-2 bottom-2 w-[3px] rounded-l-full bg-[var(--color-accent)]" />
                  )}

                  <span
                    className={`
                      flex h-8 w-8 items-center justify-center rounded-lg text-base
                      transition-colors
                      ${
                        isActive
                          ? 'bg-[var(--color-accent)] text-white'
                          : 'bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] group-hover:text-[var(--color-text)]'
                      }
                    `}
                  >
                    {item.icon}
                  </span>

                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="shrink-0 border-t border-[var(--color-border)] p-4">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-3.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[var(--color-success)]" />

              <p className="text-xs font-semibold text-[var(--color-text)]">
                رابط کاربری فعال
              </p>
            </div>

            <p className="mt-2 text-[10px] leading-5 text-[var(--color-text-secondary)]">
              سامانه پایش و تلمتری تجهیزات الکتریکی
            </p>
          </div>

          <p className="mt-4 text-center text-[10px] text-[var(--color-text-secondary)]">
            Data Mehvaran AI
          </p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
