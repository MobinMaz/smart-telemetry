
import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import Sidebar from './Sidebar'
import ThemeToggle from './ThemeToggle'
import { useTelemetrySocket } from '../../hooks/useTelemetrySocket'

function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // یک اتصال مشترک برای تمام صفحات
  useTelemetrySocket()

  return (
    <div className="min-h-screen bg-[var(--color-background)] lg:flex">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:px-6">

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={isSidebarOpen}
              className="rounded-xl border border-[var(--color-border)] p-2 text-[var(--color-text)] hover:bg-[var(--color-surface-secondary)] lg:hidden"
            >
              ☰
            </button>

            <div>
              <h1 className="text-sm font-bold text-[var(--color-text)] sm:text-base">
                سامانه تلمتری هوشمند
              </h1>

              <p className="mt-1 text-[10px] text-[var(--color-text-secondary)] sm:text-xs">
                داده‌محوران AI
              </p>
            </div>
          </div>

          <ThemeToggle />
        </header>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default AppLayout
