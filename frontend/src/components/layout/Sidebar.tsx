import TelemetryStatus from '../ui/TelemetryStatus'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../lib/api'
import { NavLink } from 'react-router-dom'
import companyLogo from '../../assets/brand/photo_31369757503_x.jpg'

const menuItems = [
  { label: 'نمای کلی', path: '/', icon: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', end: true },
  { label: 'تابلوهای برق', path: '/devices', icon: 'M5 2h14v20H5z M5 10h14 M9 6h1 M14 6h1 M9 14v4 M15 14v4' },
  { label: 'هشدارها', path: '/alerts', icon: 'M12 3 2 21h20L12 3Z M12 9v5 M12 17v.2' },
  { label: 'رویدادها', path: '/events', icon: 'M3 11a9 9 0 1 1 2 7 M3 4v7h6 M12 7v5l4 2' },
  { label: 'تنظیمات', path: '/settings', icon: 'M3 6h5m4 0h9M3 18h10m4 0h4M8 3h4v6H8zM13 15h4v6h-4z' },
]

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

function Sidebar({ isOpen, onClose }: SidebarProps) {
  const client = useQueryClient()
  const logout = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSuccess: () => {
      const channel = new BroadcastChannel('panel-session')
      channel.postMessage('logout')
      channel.close()
      client.clear()
      window.location.replace('/login')
    },
    onError: () => { void client.invalidateQueries({ queryKey: ['session'] }) },
  })

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="بستن منو"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[var(--color-overlay)] lg:hidden"
        />
      )}

      <aside
        className={`
          console-nav fixed inset-y-0 right-0 z-50 flex w-[252px] max-w-[85vw] flex-col
          border-l border-[var(--color-border)]
          bg-[var(--color-surface)]
          transition-transform duration-300 ease-in-out
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        {/* Brand */}
        <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-[var(--color-border)] px-5">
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
                text-[13px] font-medium transition-colors duration-200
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
                    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24"
                      fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
                      <path d={item.icon} />
                    </svg>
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
            <TelemetryStatus />

            <p className="mt-2 text-[10px] leading-5 text-[var(--color-text-secondary)]">
              وضعیت اتصال مرورگر به سرور
            </p>
          </div>

          <button type="button" className="mt-3 min-h-11 w-full rounded-xl border border-[var(--color-border)] text-sm text-white hover:bg-[var(--color-surface-secondary)]"
            disabled={logout.isPending} onClick={() => logout.mutate()}>
            {logout.isPending ? 'در حال خروج…' : 'خروج از حساب'}
          </button>
          {logout.isError && <p role="alert" className="text-white">خروج تأیید نشد. دوباره تلاش کنید.</p>}
        </div>
      </aside>
    </>
  )
}

export default Sidebar
