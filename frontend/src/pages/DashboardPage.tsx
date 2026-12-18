
import { useDevices } from '../hooks/useDevices'
import { useDashboardStats } from '../hooks/useDashboardStats'

import DeviceCard from '../components/dashboard/DeviceCard'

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

  return (
    <main className="min-w-0 p-4 text-[var(--color-text)] transition-colors duration-200 md:p-8">

      {/* نمای کلی */}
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

          {/* کل تابلوها */}
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--color-text-secondary)]">
                تعداد کل تابلوها
              </p>
              <span className="text-2xl">▤</span>
            </div>

            <p className="mt-4 text-3xl font-bold">
              {isLoading ? '...' : totalDevices}
            </p>
          </div>

          {/* تابلوهای آنلاین */}
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--color-text-secondary)]">
                تابلوهای آنلاین
              </p>
              <span className="text-2xl text-green-500">●</span>
            </div>

            <p className="mt-4 text-3xl font-bold text-green-500">
              {isLoading ? '...' : onlineDevices}
            </p>
          </div>

          {/* تابلوهای آفلاین */}
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--color-text-secondary)]">
                تابلوهای آفلاین
              </p>
              <span className="text-2xl text-red-500">●</span>
            </div>

            <p className="mt-4 text-3xl font-bold text-red-500">
              {isLoading ? '...' : offlineDevices}
            </p>
          </div>

          {/* چراغ‌های روشن */}
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[var(--color-text-secondary)]">
                چراغ‌های روشن
              </p>
              <span className="text-2xl text-yellow-500">⚠</span>
            </div>

            <p className="mt-4 text-3xl font-bold text-yellow-500">
              {indicatorsLoading
                ? '...'
                : indicatorsError
                  ? '—'
                  : activeIndicators}
            </p>

            <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
              مجموع چراغ‌ها:{' '}
              {indicatorsLoading
                ? '...'
                : indicatorsError
                  ? '—'
                  : totalIndicators}
            </p>
          </div>

        </div>

        {indicatorsError && (
          <p className="mt-4 text-xs text-[var(--color-danger)]">
            دریافت اطلاعات بعضی از چراغ‌ها ناموفق بود؛ آمار ممکن است کامل نباشد.
          </p>
        )}

      </section>

      {/* فهرست تابلوها */}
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
          <p className="py-8 text-center text-sm text-[var(--color-text-secondary)]">
            در حال دریافت اطلاعات تابلوها...
          </p>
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
