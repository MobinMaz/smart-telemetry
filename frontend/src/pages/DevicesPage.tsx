
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { useDevices } from '../hooks/useDevices'
import Skeleton from '../components/ui/Skeleton'

function StatSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-9 w-16" />
    </div>
  )
}

function DeviceSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-3 h-4 w-24" />
        </div>

        <Skeleton className="h-6 w-16 rounded-full" />
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  )
}

function DevicesPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const {
    data: devices,
    isLoading,
    isError,
    error,
    refetch,
  } = useDevices()

  const filteredDevices = useMemo(() => {
    return (devices ?? []).filter((device) => {
      const searchValue = search.trim().toLowerCase()

      const matchesSearch =
        device.name.toLowerCase().includes(searchValue) ||
        device.location.toLowerCase().includes(searchValue) ||
        String(device.id).includes(searchValue)

      const matchesStatus =
        statusFilter === 'all' || device.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [devices, search, statusFilter])

  const totalDevices = devices?.length ?? 0

  const onlineDevices =
    devices?.filter((device) => device.status === 'online').length ?? 0

  const offlineDevices =
    devices?.filter((device) => device.status === 'offline').length ?? 0

  return (
    <main className="min-w-0 p-4 text-[var(--color-text)] md:p-8">

      {/* Page heading */}
      <section className="mb-6">
        <h2 className="text-xl font-bold md:text-2xl">
          تابلوهای برق
        </h2>

        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          مشاهده، جست‌وجو و بررسی تابلوهای ثبت‌شده در سامانه
        </p>
      </section>

      {/* Statistics */}
      <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <StatSkeleton key={index} />
          ))
        ) : (
          <>
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <p className="text-sm text-[var(--color-text-secondary)]">
                کل تابلوها
              </p>
              <p className="mt-3 text-3xl font-bold">
                {totalDevices}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <p className="text-sm text-[var(--color-text-secondary)]">
                تابلوهای آنلاین
              </p>
              <p className="mt-3 text-3xl font-bold text-[var(--color-success)]">
                {onlineDevices}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
              <p className="text-sm text-[var(--color-text-secondary)]">
                تابلوهای آفلاین
              </p>
              <p className="mt-3 text-3xl font-bold text-[var(--color-danger)]">
                {offlineDevices}
              </p>
            </div>
          </>
        )}
      </section>

      {/* Search and filters */}
      <section className="mb-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <Skeleton className="mb-3 h-4 w-28" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>

            <div>
              <Skeleton className="mb-3 h-4 w-24" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="device-search"
                className="mb-2 block text-sm font-semibold"
              >
                جست‌وجوی تابلو
              </label>

              <input
                id="device-search"
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="نام، موقعیت یا شناسه تابلو..."
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-input)] px-4 py-3 text-sm text-[var(--color-text)] outline-none transition focus:border-[var(--color-accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="device-status"
                className="mb-2 block text-sm font-semibold"
              >
                فیلتر وضعیت
              </label>

              <select
                id="device-status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-input)] px-4 py-3 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-accent)]"
              >
                <option value="all">همه تابلوها</option>
                <option value="online">آنلاین</option>
                <option value="offline">آفلاین</option>
              </select>
            </div>
          </div>
        )}
      </section>

      {/* Device list */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 md:p-7">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold">
              فهرست تابلوها
            </h3>

            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {isLoading ? 'در حال دریافت اطلاعات...' : `${filteredDevices.length} تابلو پیدا شد`}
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
            {Array.from({ length: 6 }).map((_, index) => (
              <DeviceSkeleton key={index} />
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-xl bg-[var(--color-danger)]/10 p-5 text-center">
            <p className="text-sm text-[var(--color-danger)]">
              دریافت اطلاعات تابلوها ناموفق بود.
            </p>

            <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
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

        {!isLoading && !isError && filteredDevices.length === 0 && (
          <div className="py-10 text-center">
            <p className="font-semibold">
              تابلویی پیدا نشد.
            </p>

            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              عبارت جست‌وجو یا فیلتر وضعیت را تغییر بده.
            </p>
          </div>
        )}

        {!isLoading && !isError && filteredDevices.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredDevices.map((device) => (
              <Link
                key={device.id}
                to={`/devices/${device.id}`}
                className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-accent)] hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="truncate font-bold transition group-hover:text-[var(--color-accent)]">
                      {device.name}
                    </h4>

                    <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                      {device.location}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      device.status === 'online'
                        ? 'bg-[var(--color-success)]/10 text-[var(--color-success)]'
                        : device.status === 'offline'
                          ? 'bg-[var(--color-danger)]/10 text-[var(--color-danger)]'
                          : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)]'
                    }`}
                  >
                    {device.status === 'online'
                      ? 'آنلاین'
                      : device.status === 'offline'
                        ? 'آفلاین'
                        : device.status}
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    شناسه تابلو: {device.id}
                  </span>

                  <span className="text-sm font-semibold text-[var(--color-accent)]">
                    مشاهده گزارش ←
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default DevicesPage
