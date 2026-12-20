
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

      <div className="mt-6 flex items-center justify-between">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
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
      icon: '▤',
      color: 'text-[var(--color-text)]',
      loading: isLoading,
    },
    {
      label: 'تابلوهای آنلاین',
      value: onlineDevices,
      icon: '●',
      color: 'text-[var(--color-success)]',
      loading: isLoading,
    },
    {
      label: 'تابلوهای آفلاین',
      value: offlineDevices,
      icon: '●',
      color: 'text-[var(--color-danger)]',
      loading: isLoading,
    },
    {
      label: 'چراغ‌های روشن',
      value: activeIndicators,
      icon: '⚠',
      color: 'text-[var(--color-warning)]',
      loading: indicatorsLoading,
    },
  ]

  return (
    <main className="min-w-0 p-4 text-[var(--color-text)] md:p-8">

      {/* Overview */}
      <section className="mb-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-sm md:p-7">

        <div className="mb-6">
          <h2 className="text-xl font-bold">
            نمای کلی سامانه
          </h2>

          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            خلاصه وضعیت تابلوها و چراغ‌های هشدار
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--color-text-secondary)]">
                  {stat.label}
                </p>

                <span className={`text-2xl ${stat.color}`} aria-hidden="true">
                  {stat.icon}
                </span>
              </div>

              {stat.loading ? (
                <Skeleton className="mt-5 h-9 w-16" />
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
            className="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm transition hover:bg-[var(--color-surface-secondary)] disabled:opacity-50"
          >
            بروزرسانی
          </button>
        </div>

        {isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
              className="mt-4 rounded-lg bg-[var(--color-accent)] px-4 py-2 text-sm text-white"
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
