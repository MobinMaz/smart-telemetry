import TelemetryStatus from '../components/ui/TelemetryStatus'
import { Link } from 'react-router-dom'
import { ReportSkeleton } from '../components/ui/Skeleton'

import { useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'

import { useDevices } from '../hooks/useDevices'
import { getIndicators } from '../services/indicatorService'
import { getIndicatorEvents } from '../services/indicatorEventService'

import type { Indicator } from '../types/indicator'
import type { IndicatorEvent } from '../types/indicatorEvent'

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

function getDateKey(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value

  return `${year}-${month}-${day}`
}

function getDayLabel(date: Date) {
  return new Intl.DateTimeFormat('fa-IR', {
    timeZone: 'Asia/Tehran',
    weekday: 'short',
    day: 'numeric',
  }).format(date)
}

function StatCard({
  title,
  value,
  description,
  icon,
  color = 'blue',
}: {
  title: string
  value: number
  description: string
  icon: string
  color?: 'blue' | 'red' | 'green' | 'yellow'
}) {
  const colorClasses = {
    blue: 'bg-blue-500/10 text-blue-500',
    red: 'bg-red-500/10 text-red-500',
    green: 'bg-emerald-500/10 text-emerald-500',
    yellow: 'bg-amber-500/10 text-amber-500',
  }

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--color-text-secondary)]">
            {title}
          </p>

          <p className="mt-3 text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
            {value.toLocaleString('fa-IR')}
          </p>

          <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${colorClasses[color]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  )
}

function AlertsPage() {
  const {
    data: devices = [],
    isLoading: devicesLoading,
    isError: devicesError,
    refetch: retryDevices,
  } = useDevices()

  // دریافت چراغ‌های تمام تابلوها
  const indicatorsQueries = useQueries({
    queries: devices.map((device) => ({
      queryKey: ['indicators', device.id],
      queryFn: () => getIndicators(device.id),
      enabled: Number.isFinite(device.id) && device.id > 0,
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

  // دریافت تاریخچه هر چراغ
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

  // ارتباط اطلاعات چراغ، تابلو و رویداد
  const eventRows = useMemo(() => {
    const indicatorMap = new Map(
      allIndicators.map((indicator) => [
        indicator.id,
        indicator,
      ]),
    )

    const deviceMap = new Map(
      devices.map((device) => [device.id, device]),
    )

    const rows = eventsQueries.flatMap((query) => {
      return (query.data ?? []).map((event: IndicatorEvent) => {
        const indicator = indicatorMap.get(event.indicatorId)

        const device = indicator
          ? deviceMap.get(indicator.deviceId)
          : undefined

        return {
          ...event,
          indicator,
          device,
        }
      })
    })

    return rows.sort(
      (a, b) =>
        new Date(b.occurredAt).getTime() -
        new Date(a.occurredAt).getTime(),
    )
  }, [eventsQueries, allIndicators, devices])

  // آمار وضعیت فعلی چراغ‌ها
  const activeIndicators = allIndicators.filter(
    (indicator) => indicator.isOn,
  )

  const inactiveIndicators = allIndicators.filter(
    (indicator) => !indicator.isOn,
  )

  const totalEvents = eventRows.length

  // نمودار هفت روز اخیر
  const timeline = useMemo(() => {
    const today = new Date()

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today)
      date.setDate(today.getDate() - (6 - index))

      return {
        date,
        key: getDateKey(date),
        label: getDayLabel(date),
        turnedOn: 0,
        turnedOff: 0,
      }
    })

    const dayMap = new Map(
      days.map((day) => [day.key, day]),
    )

    eventRows.forEach((event) => {
      const date = new Date(event.occurredAt)

      if (Number.isNaN(date.getTime())) return

      const day = dayMap.get(getDateKey(date))

      if (!day) return

      if (event.isOn) {
        day.turnedOn += 1
      } else {
        day.turnedOff += 1
      }
    })

    return days
  }, [eventRows])

  const maxTimelineValue = Math.max(
    1,
    ...timeline.map((day) => day.turnedOn + day.turnedOff),
  )

  const isLoading =
    devicesLoading || indicatorsLoading || eventsLoading

  const hasError =
    devicesError || indicatorsError || eventsError

  if (isLoading) {
    return (
      <main aria-busy="true" className="min-w-0 p-4 sm:p-6 lg:p-8">
        <div role="status" className="space-y-3">
          <ReportSkeleton columns={4} />
          <p className="text-sm text-[var(--color-text-secondary)]">
            در حال دریافت اطلاعات هشدارها…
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
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            اتصال به سرور را در تنظیمات بررسی کنید.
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
      {/* Page Header */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--color-text)] sm:text-2xl">
              مرکز هشدارها
            </h2>

            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              پایش وضعیت چراغ‌ها و بررسی تاریخچه رویدادهای تابلوهای برق
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2">
            <TelemetryStatus />
          </div>
        </div>
      </section>

      {/* Error Notice */}
      {hasError && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm text-amber-600">
          بخشی از اطلاعات دریافت نشد. آمار و نمودارها ممکن است کامل نباشند.
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="کل چراغ‌ها"
          value={allIndicators.length}
          description="مجموع چراغ‌های ثبت‌شده"
          icon="◉"
          color="blue"
        />

        <StatCard
          title="هشدارهای فعال"
          value={activeIndicators.length}
          description="چراغ‌های روشن در حال حاضر"
          icon="⚠"
          color="red"
        />

        <StatCard
          title="چراغ‌های خاموش"
          value={inactiveIndicators.length}
          description="چراغ‌های خاموش در حال حاضر"
          icon="✓"
          color="green"
        />

        <StatCard
          title="کل رویدادها"
          value={totalEvents}
          description="رویدادهای دریافت‌شده از تاریخچه چراغ‌ها"
          icon="◷"
          color="yellow"
        />
      </section>

      {/* Current Status Chart */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <div>
            <h3 className="font-bold text-[var(--color-text)]">
              وضعیت فعلی چراغ‌ها
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              توزیع چراغ‌های روشن و خاموش
            </p>
          </div>

          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-[var(--color-text-secondary)]">
                وضعیت چراغ‌ها
              </span>

              <span className="font-bold text-[var(--color-text)]">
                {allIndicators.length.toLocaleString('fa-IR')}
              </span>
            </div>

            <div className="flex h-4 w-full overflow-hidden rounded-full bg-[var(--color-surface-secondary)]">
              {allIndicators.length > 0 && (
                <>
                  <div
                    className="h-full bg-red-500 transition-[width]"
                    style={{
                      width: `${(activeIndicators.length / allIndicators.length) * 100}%`,
                    }}
                  />

                  <div
                    className="h-full bg-emerald-500 transition-[width]"
                    style={{
                      width: `${(inactiveIndicators.length / allIndicators.length) * 100}%`,
                    }}
                  />
                </>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-red-500/5 p-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    روشن
                  </span>
                </div>

                <p className="mt-2 text-xl font-bold text-red-500">
                  {activeIndicators.length.toLocaleString('fa-IR')}
                </p>
              </div>

              <div className="rounded-xl bg-emerald-500/5 p-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="text-xs text-[var(--color-text-secondary)]">
                    خاموش
                  </span>
                </div>

                <p className="mt-2 text-xl font-bold text-emerald-500">
                  {inactiveIndicators.length.toLocaleString('fa-IR')}
                </p>
              </div>
            </div>

            {allIndicators.length === 0 && (
              <p className="mt-5 text-center text-sm text-[var(--color-text-secondary)]">
                هنوز چراغی برای نمایش وجود ندارد.
              </p>
            )}
          </div>
        </div>

        {/* Timeline Chart */}
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <div>
            <h3 className="font-bold text-[var(--color-text)]">
              روند رویدادها
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              تعداد تغییر وضعیت چراغ‌ها در هفت روز اخیر
            </p>
          </div>

          <div className="mt-6 space-y-4">
            {timeline.map((day) => {
              const total = day.turnedOn + day.turnedOff

              return (
                <div key={day.key}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs text-[var(--color-text-secondary)]">
                      {day.label}
                    </span>

                    <span className="text-xs font-bold text-[var(--color-text)]">
                      {total.toLocaleString('fa-IR')} رویداد
                    </span>
                  </div>

                  <div className="flex h-3 overflow-hidden rounded-full bg-[var(--color-surface-secondary)]">
                    {total > 0 && (
                      <>
                        <div
                          className="h-full bg-red-500"
                          style={{
                            width: `${(day.turnedOn / maxTimelineValue) * 100}%`,
                          }}
                        />

                        <div
                          className="h-full bg-emerald-500"
                          style={{
                            width: `${(day.turnedOff / maxTimelineValue) * 100}%`,
                          }}
                        />
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-5 flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              <span className="text-xs text-[var(--color-text-secondary)]">
                روشن شدن
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="text-xs text-[var(--color-text-secondary)]">
                خاموش شدن
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Active Alerts */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:p-5">
          <div>
            <h3 className="font-bold text-[var(--color-text)]">
              هشدارهای فعال
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              چراغ‌هایی که در حال حاضر روشن هستند
            </p>
          </div>

          <span className="rounded-full bg-red-500/10 px-3 py-1 text-xs font-bold text-red-500">
            {activeIndicators.length.toLocaleString('fa-IR')} فعال
          </span>
        </div>

        {activeIndicators.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-3xl text-emerald-500">✓</div>
            <p className="mt-3 font-medium text-[var(--color-text)]">
              هیچ هشدار فعالی وجود ندارد
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              در حال حاضر تمام چراغ‌های دریافت‌شده خاموش هستند.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {activeIndicators.map((indicator) => {
              const device = devices.find(
                (item) => item.id === indicator.deviceId,
              )

              return (
                <div
                  key={indicator.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="relative flex h-3 w-3 shrink-0">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-50" />
                      <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--color-text)]">
                        {indicator.name}
                      </p>

                      <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                        {device ? (
                        <Link className="panel-reference" to={`/devices/${device.id}`} state={{ origin: 'alerts' }}>
                          {device.name}
                        </Link>
                      ) : 'تابلوی نامشخص'} · {indicator.code}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-500">
                    روشن
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Recent Events */}
      <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] p-4 sm:p-5">
          <div>
            <h3 className="font-bold text-[var(--color-text)]">
              تاریخچه رویدادها
            </h3>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              آخرین تغییرات ثبت‌شده در چراغ‌ها
            </p>
          </div>

          <span className="text-xs text-[var(--color-text-secondary)]">
            {totalEvents.toLocaleString('fa-IR')} رویداد دریافت‌شده
          </span>
        </div>

        {eventRows.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--color-text-secondary)]">
            هنوز رویدادی برای نمایش ثبت نشده است.
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {eventRows.slice(0, 15).map((event) => (
              <div
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4 transition-colors hover:bg-[var(--color-surface-secondary)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm ${
                      event.isOn
                        ? 'bg-red-500/10 text-red-500'
                        : 'bg-emerald-500/10 text-emerald-500'
                    }`}
                  >
                    {event.isOn ? '↑' : '↓'}
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--color-text)]">
                      {event.indicator?.name ?? 'چراغ نامشخص'}
                    </p>

                    <p className="mt-1 truncate text-xs text-[var(--color-text-secondary)]">
                      {event.device ? (
                        <Link className="panel-reference" to={`/devices/${event.device.id}`} state={{ origin: 'alerts' }}>
                          {event.device.name}
                        </Link>
                      ) : 'تابلوی نامشخص'} ·{' '}
                      {event.indicator?.code ?? '-'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      event.isOn
                        ? 'bg-red-500/10 text-red-500'
                        : 'bg-emerald-500/10 text-emerald-500'
                    }`}
                  >
                    {event.isOn ? 'روشن شد' : 'خاموش شد'}
                  </span>

                  <span className="text-[10px] text-[var(--color-text-secondary)]">
                    {formatDate(event.occurredAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default AlertsPage
