
import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import Sidebar from './Sidebar'
import ThemeToggle from './ThemeToggle'
import { useTelemetrySocket } from '../../hooks/useTelemetrySocket'
import companyLogo from '../../assets/brand/photo_31369757503_x.jpg'

function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const location = useLocation()

  // یک اتصال مشترک برای تمام صفحات
  useTelemetrySocket()

  return (
    <div className="min-h-screen bg-[var(--color-background)] lg:flex">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">

          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={isSidebarOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-secondary)] lg:hidden"
            >
              ☰
            </button>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#e5e7eb] bg-white p-1">
              <img
                src={companyLogo}
                alt="لوگوی داده‌محوران AI"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-[var(--color-text)] sm:text-base">
                سامانه تلمتری هوشمند
              </h1>

              <p className="mt-0.5 text-[10px] text-[var(--color-text-secondary)] sm:text-xs">
                پایش و مدیریت تجهیزات الکتریکی
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-[10px] text-[var(--color-text-secondary)] sm:block">
              داده‌محوران AI
            </span>

            <div className="h-5 w-px bg-[var(--color-border)]" />

            <ThemeToggle />
          </div>
        </header>

        <main className="min-w-0">
          <div key={location.pathname} className="page-transition">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default AppLayout
