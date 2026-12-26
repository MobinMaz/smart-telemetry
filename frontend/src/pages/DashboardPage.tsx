
import { useDevices } from '../hooks/useDevices'
import { useDashboardStats } from '../hooks/useDashboardStats'

import DeviceCard from '../components/dashboard/DeviceCard'
import Skeleton from '../components/ui/Skeleton'

function DeviceCardSkeleton() {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>

      <Skeleton className="mt-5 h-4 w-24" />

      <div className="mt-6 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <Skeleton className="mt-4 h-16 w-full" />
    </div>
  )
}

function DashboardPage() {
  const {
    data: devices,
    isLoading,
    isError,
    error,
    refetch,
  } = useDevices()

  const {
    totalDevices,
    onlineDevices,
    offlineDevices,
    totalIndicators,
    activeIndicators,
    indicatorsLoading,
    indicatorsError,
  } = useDashboardStats(devices ?? [])

  const stats = [
    {
      label: 'تعداد کل تابلوها',
      value: totalDevices,
      icon: 'M5 2h14v20H5z M5 10h14 M9 6h1 M14 6h1 M9 14v4 M15 14v4',
      color: 'text-[var(--color-text)]',
      loading: isLoading,
    },
    {
      label: 'تابلوهای آنلاین',
      value: onlineDevices,
      icon: 'M12 2v9 M6 5a9 9 0 1 0 12 0',
      color: 'text-[var(--color-success)]',
      loading: isLoading,
    },
    {
      label: 'تابلوهای آفلاین',
      value: offlineDevices,
      icon: 'M3 3l18 18 M12 2v5 M5 6a9 9 0 0 0 13 13 M18 5a9 9 0 0 1 3 10',
      color: 'text-[var(--color-danger)]',
      loading: isLoading,
    },
    {
      label: 'چراغ‌های روشن',
      value: activeIndicators,
      icon: 'M12 3 2 21h20L12 3Z M12 9v5 M12 17v.2',
      color: 'text-[var(--color-warning)]',
      loading: indicatorsLoading,
    },
  ]

  return (
    <main aria-busy={isLoading} className="min-w-0 p-4 text-[var(--color-text)] md:p-8">

      {/* Overview */}
      <section className="overview mb-6">

        <div className="overview-heading mb-5">
          <h2 className="text-xl sm:text-2xl font-bold">
            نمای کلی سامانه
          </h2>

          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            خلاصه وضعیت تابلوها و چراغ‌های هشدار
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="metric min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--color-text-secondary)]">
                  {stat.label}
                </p>

                <span className={`metric-icon ${stat.color}`} aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d={stat.icon} />
                  </svg>
                </span>
              </div>

              {stat.loading ? (
                <Skeleton className="mt-4 h-9 w-16" />
              ) : (
                <p className={`mt-4 text-3xl font-bold ${stat.color}`}>
                  {stat.label === 'چراغ‌های روشن' && indicatorsError
                    ? '—'
                    : stat.value}
                </p>
              )}

              {stat.label === 'چراغ‌های روشن' && (
                <div className="mt-2 flex items-center gap-1 text-xs text-[var(--color-text-secondary)]">
                  <span>مجموع چراغ‌ها:</span>

                  {indicatorsLoading ? (
                    <Skeleton className="h-3 w-8" />
                  ) : indicatorsError ? (
                    <span>—</span>
                  ) : (
                    <span>{totalIndicators}</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {indicatorsError && (
          <p className="mt-4 text-xs text-[var(--color-danger)]">
            دریافت اطلاعات بعضی از چراغ‌ها ناموفق بود؛ آمار ممکن است کامل نباشد.
          </p>
        )}

      </section>

      {/* Devices */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm md:p-7">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">
              تابلوهای برق
            </h2>

            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              فهرست تابلوهای ثبت‌شده در سامانه
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isLoading}
            className="refresh-action rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm transition hover:bg-[var(--color-surface-secondary)] disabled:opacity-50"
          >
            به‌روزرسانی
          </button>
        </div>

        {isLoading && (
          <div className="device-grid grid gap-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <DeviceCardSkeleton key={index} />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/5 p-5 text-center">
            <p className="font-semibold text-[var(--color-danger)]">
              دریافت اطلاعات با خطا مواجه شد.
            </p>

            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              {error instanceof Error ? error.message : 'خطای نامشخص'}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="refresh-action mt-4 rounded-lg bg-[var(--color-accent)] px-4 py-2 text-sm text-white"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {!isLoading && !isError && devices?.length === 0 && (
          <p className="py-8 text-center text-sm text-[var(--color-text-secondary)]">
            هنوز هیچ تابلویی ثبت نشده است.
          </p>
        )}

        {!isLoading && !isError && devices && devices.length > 0 && (
          <div className="device-grid grid gap-4">
            {devices.map((device) => (
              <DeviceCard
                key={device.id}
                device={device}
              />
            ))}
          </div>
        )}

      </section>
    </main>
  )
}

export default DashboardPage
