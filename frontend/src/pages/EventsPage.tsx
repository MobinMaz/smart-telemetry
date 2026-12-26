import { Link } from 'react-router-dom'
import { ReportSkeleton } from '../components/ui/Skeleton'

import { useMemo, useState } from 'react'
import { useQueries } from '@tanstack/react-query'

import { useDevices } from '../hooks/useDevices'
import { getIndicators } from '../services/indicatorService'
import { getIndicatorEvents } from '../services/indicatorEventService'

import type { Indicator } from '../types/indicator'
import type { IndicatorEvent } from '../types/indicatorEvent'

type EventRow = IndicatorEvent & {
  indicator?: Indicator
  device?: {
    id: number
    name: string
    location: string
  }
}

const PAGE_SIZE = 20

function formatDate(date: string) {
  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'تاریخ نامعتبر'
  }

  return new Intl.DateTimeFormat('fa-IR', {
    calendar: 'persian',
    numberingSystem: 'arab',
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(parsedDate)
}

function EventsPage() {
  const [search, setSearch] = useState('')
  const [deviceFilter, setDeviceFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')
  const [page, setPage] = useState(1)

  const {
    data: devices = [],
    isLoading: devicesLoading,
    isError: devicesError,
    refetch: retryDevices,
  } = useDevices()

  const indicatorsQueries = useQueries({
    queries: devices.map((device) => ({
      queryKey: ['indicators', device.id],
      queryFn: () => getIndicators(device.id),
      enabled: device.id > 0,
    })),
  })

  const allIndicators: Indicator[] = indicatorsQueries.flatMap(
    (query) => query.data ?? [],
  )

  const indicatorsLoading = indicatorsQueries.some(
    (query) => query.isLoading,
  )

  const indicatorsError = indicatorsQueries.some(
    (query) => query.isError,
  )

  const eventsQueries = useQueries({
    queries: allIndicators.map((indicator) => ({
      queryKey: [
        'indicator-events',
        indicator.deviceId,
        indicator.id,
      ],
      queryFn: () =>
        getIndicatorEvents(indicator.deviceId, indicator.id),
      enabled: indicator.id > 0 && indicator.deviceId > 0,
      staleTime: 30_000,
    })),
  })

  const eventsLoading = eventsQueries.some(
    (query) => query.isLoading,
  )

  const eventsError = eventsQueries.some(
    (query) => query.isError,
  )

  const allEvents = useMemo<EventRow[]>(() => {
    const indicatorMap = new Map(
      allIndicators.map((indicator) => [
        indicator.id,
        indicator,
      ]),
    )

    const deviceMap = new Map(
      devices.map((device) => [device.id, device]),
    )

    return eventsQueries
      .flatMap((query) => {
        return (query.data ?? []).map((event: IndicatorEvent) => {
          const indicator = indicatorMap.get(event.indicatorId)

          return {
            ...event,
            indicator,
            device: indicator
              ? deviceMap.get(indicator.deviceId)
              : undefined,
          }
        })
      })
      .sort((a, b) => {
        const difference =
          new Date(a.occurredAt).getTime() -
          new Date(b.occurredAt).getTime()

        return sortOrder === 'desc' ? -difference : difference
      })
  }, [eventsQueries, allIndicators, devices, sortOrder])

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return allEvents.filter((event) => {
      const matchesDevice =
        deviceFilter === 'all' ||
        event.device?.id.toString() === deviceFilter

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'on' && event.isOn) ||
        (statusFilter === 'off' && !event.isOn)

      const matchesSearch =
        !normalizedSearch ||
        event.indicator?.name.toLowerCase().includes(normalizedSearch) ||
        event.indicator?.code.toLowerCase().includes(normalizedSearch) ||
        event.device?.name.toLowerCase().includes(normalizedSearch)

      return matchesDevice && matchesStatus && matchesSearch
    })
  }, [allEvents, search, deviceFilter, statusFilter])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEvents.length / PAGE_SIZE),
  )

  const safePage = Math.min(page, totalPages)

  const paginatedEvents = filteredEvents.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  )

  const turnedOnCount = filteredEvents.filter(
    (event) => event.isOn,
  ).length

  const turnedOffCount = filteredEvents.length - turnedOnCount

  const isLoading =
    devicesLoading || indicatorsLoading || eventsLoading

  const hasError =
    indicatorsError || eventsError

  function resetFilters() {
    setSearch('')
    setDeviceFilter('all')
    setStatusFilter('all')
    setSortOrder('desc')
    setPage(1)
  }

  if (isLoading) {
    return (
      <main aria-busy="true" className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div role="status" className="space-y-3">
          <ReportSkeleton columns={3} />
          <p className="text-sm text-[var(--color-text-secondary)]">
            در حال دریافت تاریخچه رویدادها…
          </p>
        </div>
      </main>
    )
  }

  if (devicesError) {
    return (
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-5">
          <p className="font-bold text-red-500">
            دریافت اطلاعات تابلوها با خطا مواجه شد.
          </p>
          <button type="button" className="panel-shortcut mt-4" onClick={() => void retryDevices()}>
            تلاش مجدد
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <section>
        <h2 className="text-xl font-bold text-[var(--color-text)] sm:text-2xl">
          تاریخچه رویدادها
        </h2>

        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          بررسی و جست‌وجوی تغییر وضعیت چراغ‌های تابلوهای برق
        </p>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="text-xs text-[var(--color-text-secondary)]">
            کل رویدادهای دریافتی
          </p>
          <p className="mt-3 text-2xl font-bold text-[var(--color-text)]">
            {allEvents.length.toLocaleString('fa-IR')}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="text-xs text-[var(--color-text-secondary)]">
            رویدادهای روشن شدن
          </p>
          <p className="mt-3 text-2xl font-bold text-red-500">
            {turnedOnCount.toLocaleString('fa-IR')}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <p className="text-xs text-[var(--color-text-secondary)]">
            رویدادهای خاموش شدن
          </p>
          <p className="mt-3 text-2xl font-bold text-emerald-500">
            {turnedOffCount.toLocaleString('fa-IR')}
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-[var(--color-text)]">
            جست‌وجو و فیلتر
          </h3>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-blue-500 hover:text-blue-600"
          >
            پاک کردن فیلترها
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <input
            aria-label="جست‌وجوی رویدادها"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="جست‌وجوی نام چراغ، کد یا تابلو…"
            className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-3 text-sm text-[var(--color-text)] outline-none focus:border-blue-500"
          />

          <select
            aria-label="فیلتر تابلو"
            value={deviceFilter}
            onChange={(event) => {
              setDeviceFilter(event.target.value)
              setPage(1)
            }}
            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-3 text-sm text-[var(--color-text)] outline-none focus:border-blue-500"
          >
            <option value="all">تمام تابلوها</option>

            {devices.map((device) => (
              <option key={device.id} value={device.id}>
                {device.name}
              </option>
            ))}
          </select>

          <select
            aria-label="فیلتر وضعیت چراغ"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-3 text-sm text-[var(--color-text)] outline-none focus:border-blue-500"
          >
            <option value="all">تمام وضعیت‌ها</option>
            <option value="on">فقط روشن شدن</option>
            <option value="off">فقط خاموش شدن</option>
          </select>

          <select
            aria-label="ترتیب زمانی رویدادها"
            value={sortOrder}
            onChange={(event) => {
              setSortOrder(event.target.value as 'asc' | 'desc')
              setPage(1)
            }}
            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-3 text-sm text-[var(--color-text)] outline-none focus:border-blue-500"
          >
            <option value="desc">جدیدترین ابتدا</option>
            <option value="asc">قدیمی‌ترین ابتدا</option>
          </select>
        </div>
      </section>

      {/* Partial Error */}
      {hasError && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-600">
          دریافت تاریخچه بعضی چراغ‌ها با خطا مواجه شده است؛ اطلاعات نمایش‌داده‌شده ممکن است کامل نباشد.
        </div>
      )}

      {/* Events Table */}
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:p-5">
          <div>
            <h3 className="font-bold text-[var(--color-text)]">
              فهرست رویدادها
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {filteredEvents.length.toLocaleString('fa-IR')} نتیجه مطابق فیلترها
            </p>
          </div>

          <span className="rounded-lg bg-[var(--color-surface-secondary)] px-3 py-1.5 text-xs text-[var(--color-text-secondary)]">
            صفحه {safePage.toLocaleString('fa-IR')} از {totalPages.toLocaleString('fa-IR')}
          </span>
        </div>

        {paginatedEvents.length === 0 ? (
          <div className="p-10 text-center">
            <div className="text-3xl text-[var(--color-text-secondary)]">
              ◷
            </div>
            <p className="mt-3 font-medium text-[var(--color-text)]">
              رویدادی پیدا نشد
            </p>
            {allEvents.length > 0 ? (
              <button type="button" className="panel-shortcut mt-3" onClick={resetFilters}>
                پاک کردن فیلترها
              </button>
            ) : (
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                {hasError ? 'تاریخچه به‌طور کامل دریافت نشد.' : 'پس از تغییر وضعیت چراغ‌ها، رویدادها اینجا نمایش داده می‌شوند.'}
              </p>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-right">
                <thead className="bg-[var(--color-surface-secondary)]">
                  <tr className="text-xs text-[var(--color-text-secondary)]">
                    <th className="px-5 py-4 font-medium">نوع رویداد</th>
                    <th className="px-5 py-4 font-medium">چراغ</th>
                    <th className="px-5 py-4 font-medium">تابلو برق</th>
                    <th className="px-5 py-4 font-medium">شناسه رویداد</th>
                    <th className="px-5 py-4 font-medium">زمان ثبت</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--color-border)]">
                  {paginatedEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="transition-colors hover:bg-[var(--color-surface-secondary)]"
                    >
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-lg px-3 py-1.5 text-xs font-bold ${
                            event.isOn
                              ? 'bg-red-500/10 text-red-500'
                              : 'bg-emerald-500/10 text-emerald-500'
                          }`}
                        >
                          {event.isOn ? '↑ روشن شد' : '↓ خاموش شد'}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-bold text-[var(--color-text)]">
                          {event.indicator?.name ?? 'چراغ نامشخص'}
                        </p>
                        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                          {event.indicator?.code ?? '-'}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-[var(--color-text)]">
                        {event.device ? (
                        <Link className="panel-reference" to={`/devices/${event.device.id}`} state={{ origin: 'events' }}>
                          {event.device.name}
                        </Link>
                      ) : 'تابلوی نامشخص'}
                      </td>

                      <td className="px-5 py-4 text-xs text-[var(--color-text-secondary)]">
                        #{event.id.toLocaleString('fa-IR')}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[var(--color-text-secondary)]">
                        {formatDate(event.occurredAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-[var(--color-border)] md:hidden">
              {paginatedEvents.map((event) => (
                <div key={event.id} className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--color-text)]">
                      {event.indicator?.name ?? 'چراغ نامشخص'}
                    </span>

                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                        event.isOn
                          ? 'bg-red-500/10 text-red-500'
                          : 'bg-emerald-500/10 text-emerald-500'
                      }`}
                    >
                      {event.isOn ? 'روشن شد' : 'خاموش شد'}
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-between gap-2 text-xs text-[var(--color-text-secondary)]">
                    <span>
                      {event.device ? (
                        <Link className="panel-reference" to={`/devices/${event.device.id}`} state={{ origin: 'events' }}>
                          {event.device.name}
                        </Link>
                      ) : 'تابلوی نامشخص'}
                    </span>
                    <span>{event.indicator?.code ?? '-'}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
                    <span className="text-[10px] text-[var(--color-text-secondary)]">
                      شناسه #{event.id.toLocaleString('fa-IR')}
                    </span>
                    <span className="text-[10px] text-[var(--color-text-secondary)]">
                      {formatDate(event.occurredAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {filteredEvents.length > PAGE_SIZE && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] p-4">
            <p className="text-xs text-[var(--color-text-secondary)]">
              نمایش {(PAGE_SIZE * (safePage - 1) + 1).toLocaleString('fa-IR')}
              {' تا '}
              {Math.min(PAGE_SIZE * safePage, filteredEvents.length).toLocaleString('fa-IR')}
              {' از '}
              {filteredEvents.length.toLocaleString('fa-IR')}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                قبلی
              </button>

              <span className="text-xs text-[var(--color-text-secondary)]">
                {safePage.toLocaleString('fa-IR')} / {totalPages.toLocaleString('fa-IR')}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                بعدی
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}

export default EventsPage
