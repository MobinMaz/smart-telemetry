
import { useLayoutEffect, useState } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'

import Sidebar from './Sidebar'
import ThemeToggle from './ThemeToggle'
import { useTelemetrySocket } from '../../hooks/useTelemetrySocket'
import companyLogo from '../../assets/brand/photo_31369757503_x.jpg'

function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const location = useLocation()
  const navigation = useNavigationType()

  useLayoutEffect(() => {
    if (navigation === 'PUSH') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, navigation])

  // یک اتصال مشترک برای تمام صفحات
  useTelemetrySocket()

  return (
    <div className="min-h-screen bg-[var(--color-background)] lg:flex">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 sm:px-6 lg:px-8">

          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={isSidebarOpen}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-secondary)] lg:hidden"
            >
              ☰
            </button>

            <div key={location.pathname} className="route-logo flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e5e7eb] bg-white p-1">
              <img
                src={companyLogo}
                alt="لوگوی داده‌محوران AI"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-[var(--color-text)] sm:text-base">
                <span className="hidden min-[440px]:inline">سامانه تلمتری هوشمند</span>
                <span className="min-[440px]:hidden">پایش تابلوهای برق</span>
              </h1>

              <p className="mt-0.5 text-[10px] text-[var(--color-text-secondary)] sm:text-xs">
                <span className="hidden min-[440px]:inline">پایش و مدیریت تجهیزات الکتریکی</span>
                <span className="min-[440px]:hidden">داده‌محوران AI</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="hidden text-[10px] text-[var(--color-text-secondary)] sm:block">
              داده‌محوران AI
            </span>

            <div className="hidden sm:block h-5 w-px bg-[var(--color-border)]" />

            <ThemeToggle />
          </div>
        </header>

        <div className="min-w-0">
          <div key={'feedback-' + location.pathname} className="route-feedback" aria-hidden="true">
            <div className="brand-emblem">
              <img src={companyLogo} width="96" height="96" alt="" />
            </div>
            <div className="brand-message">
              <strong>داده‌محوران AI</strong>
              <span>در حال دریافت اطلاعات…</span>
            </div>
          </div>
          <div key={location.pathname} className="page-transition">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

export default AppLayout
