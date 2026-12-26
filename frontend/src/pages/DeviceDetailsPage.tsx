
import { Suspense, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useQueries } from '@tanstack/react-query'

import { useDevices } from '../hooks/useDevices'
import { useIndicators } from '../hooks/useIndicators'
import { getIndicatorEvents } from '../services/indicatorEventService'

import type { Indicator } from '../types/indicator'
import type { IndicatorEvent } from '../types/indicatorEvent'

import IndicatorSetup from '../components/IndicatorSetup'
import ElectricalPanel from '../components/3d/ElectricalPanel'

const PAGE_SIZE = 10

const indicatorColors: Record<string, string> = {
    red: '#EF4444',
    green: '#22C55E',
    yellow: '#EAB308',
    blue: '#3B82F6',
    orange: '#F97316',
}

function getIndicatorColor(color: string | null | undefined) {
    return indicatorColors[color?.toLowerCase() ?? ''] ?? '#94A3B8'
}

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

type EventRow = IndicatorEvent & {
    indicator: Indicator
}

function StatCard({
    title,
    value,
    description,
    icon,
    color,
}: {
    title: string
    value: number
    description: string
    icon: string
    color: 'blue' | 'red' | 'green' | 'yellow'
}) {
    const colors = {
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

                    <p className="mt-3 text-2xl font-bold text-[var(--color-text)]">
                        {value.toLocaleString('fa-IR')}
                    </p>

                    <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
                        {description}
                    </p>
                </div>

                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${colors[color]}`}>
                    {icon}
                </div>
            </div>
        </div>
    )
}

function DeviceDetailsPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { state } = useLocation()
    const origin = state?.origin
    const backLabel = origin === 'dashboard' ? 'نمای کلی'
        : origin === 'alerts' ? 'هشدارها'
        : origin === 'events' ? 'رویدادها'
        : 'تابلوهای برق'

    function returnToSource() {
        if (['dashboard', 'alerts', 'events', 'devices'].includes(origin)) {
            return navigate(-1)
        }
        return navigate('/devices', { replace: true })
    }

    const [indicatorFilter, setIndicatorFilter] = useState('all')
    const [statusFilter, setStatusFilter] = useState('all')
    const [page, setPage] = useState(1)

    const deviceId = Number(id)
    const isValidId = Number.isInteger(deviceId) && deviceId > 0

    const {
        data: devices = [],
        isLoading: devicesLoading,
        isError: devicesError,
        refetch: retryDevices,
    } = useDevices()

    const {
        data: indicators = [],
        isLoading: indicatorsLoading,
        isError: indicatorsError,
    } = useIndicators(isValidId ? deviceId : 0)

    // دریافت تاریخچه تمام چراغ‌های این تابلو
    const eventQueries = useQueries({
        queries: indicators.map((indicator) => ({
            queryKey: [
                'indicator-events',
                deviceId,
                indicator.id,
            ],
            queryFn: () =>
                getIndicatorEvents(deviceId, indicator.id),
            enabled: indicator.id > 0 && deviceId > 0,
            staleTime: 30_000,
        })),
    })

    const device = devices.find((item) => item.id === deviceId)

    const eventsLoading = eventQueries.some(
        (query) => query.isLoading,
    )

    const eventsError = eventQueries.some(
        (query) => query.isError,
    )

    const eventRows = useMemo<EventRow[]>(() => {
        return eventQueries
            .flatMap((query, index) => {
                const indicator = indicators[index]

                if (!indicator) return []

                return (query.data ?? []).map((event) => ({
                    ...event,
                    indicator,
                }))
            })
            .sort(
                (a, b) =>
                    new Date(b.occurredAt).getTime() -
                    new Date(a.occurredAt).getTime(),
            )
    }, [eventQueries, indicators])

    // آمار وضعیت فعلی
    const activeIndicators = indicators.filter(
        (indicator) => indicator.isOn,
    )

    const inactiveIndicators = indicators.filter(
        (indicator) => !indicator.isOn,
    )

    const totalEvents = eventRows.length




    // آمار اختصاصی هر چراغ
    const indicatorStats = useMemo(() => {
        return indicators.map((indicator, index) => {
            const events = eventQueries[index]?.data ?? []

            const sortedEvents = [...events].sort(
                (a, b) =>
                    new Date(b.occurredAt).getTime() -
                    new Date(a.occurredAt).getTime(),
            )

            return {
                indicator,
                totalEvents: events.length,
                turnedOn: events.filter((event) => event.isOn).length,
                turnedOff: events.filter((event) => !event.isOn).length,
                lastEvent: sortedEvents[0],
            }
        })
    }, [indicators, eventQueries])

    // نمودار هفت روز اخیر
    const timeline = useMemo(() => {
        const today = new Date()

        const days = Array.from({ length: 7 }, (_, index) => {
            const date = new Date(today)
            date.setDate(today.getDate() - (6 - index))

            return {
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

    // فیلتر تاریخچه
    const filteredEvents = useMemo(() => {
        return eventRows.filter((event) => {
            const matchesIndicator =
                indicatorFilter === 'all' ||
                event.indicator.id.toString() === indicatorFilter

            const matchesStatus =
                statusFilter === 'all' ||
                (statusFilter === 'on' && event.isOn) ||
                (statusFilter === 'off' && !event.isOn)

            return matchesIndicator && matchesStatus
        })
    }, [eventRows, indicatorFilter, statusFilter])

    const totalPages = Math.max(
        1,
        Math.ceil(filteredEvents.length / PAGE_SIZE),
    )

    const safePage = Math.min(page, totalPages)

    const paginatedEvents = filteredEvents.slice(
        (safePage - 1) * PAGE_SIZE,
        safePage * PAGE_SIZE,
    )

    function resetFilters() {
        setIndicatorFilter('all')
        setStatusFilter('all')
        setPage(1)
    }

    if (!isValidId) {
        return (
            <main className="p-6 text-center">
                <p className="text-[var(--color-danger)]">
                    شناسه تابلو معتبر نیست.
                </p>

                <button
                    type="button"
                    onClick={returnToSource}
                    className="mt-4 text-sm text-[var(--color-accent)]"
                >
                    بازگشت به {backLabel}
                </button>
            </main>
        )
    }

    if (devicesLoading) {
        return (
            <main aria-busy="true" className="p-6 text-center text-[var(--color-text-secondary)]">
                <div aria-hidden="true" className="mb-4 space-y-5">
                    <div className="skeleton h-7 w-40 rounded-lg" />
                    <div className="skeleton h-24 rounded-xl" />
                    <div className="skeleton h-72 rounded-2xl" />
                </div>
                در حال دریافت اطلاعات تابلو…
            </main>
        )
    }

    if (devicesError) {
        return (
            <main className="p-6 text-center text-[var(--color-danger)]">
                <p>اطلاعات تابلو دریافت نشد.</p>
                <button type="button" className="panel-shortcut mt-4" onClick={() => void retryDevices()}>
                    تلاش مجدد
                </button>
            </main>
        )
    }

    if (!device) {
        return (
            <main className="p-6 text-center">
                <p className="text-[var(--color-text)]">
                    تابلویی با این شناسه پیدا نشد.
                </p>

                <button
                    type="button"
                    onClick={returnToSource}
                    className="mt-4 text-sm text-[var(--color-accent)]"
                >
                    بازگشت به {backLabel}
                </button>
            </main>
        )
    }

    return (
        <main className="device-detail min-w-0 space-y-4 p-3 sm:p-5 lg:px-7">

            {/* Header */}
            <section>
                <button
                    type="button"
                    onClick={returnToSource}
                    className="mb-2 text-sm text-[var(--color-accent)] hover:underline"
                >
                    → بازگشت به {backLabel}
                </button>

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-[var(--color-text)] sm:text-2xl">
                            {device.name}
                        </h1>

                        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                            گزارش و مانیتورینگ اختصاصی تابلو برق
                        </p>
                    </div>

                    <span className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-xs text-[var(--color-text-secondary)]">
                        شناسه تابلو: {device.id.toLocaleString('fa-IR')}
                    </span>
                </div>
            </section>

            {/* Device Information */}
            <section className="panel-meta grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                    <p className="text-xs text-[var(--color-text-secondary)]">
                        موقعیت نصب
                    </p>
                    <p className="mt-2 font-bold text-[var(--color-text)]">
                        {device.location}
                    </p>
                </div>

                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                    <p className="text-xs text-[var(--color-text-secondary)]">
                        وضعیت ثبت‌شده در سامانه
                    </p>
                    <p className="mt-2 font-bold text-[var(--color-text)]">
                        {device.status}
                    </p>
                    <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                        این وضعیت لزوماً نشان‌دهنده اتصال لحظه‌ای تابلو نیست.
                    </p>
                </div>
            </section>

            {!indicatorsLoading && !indicatorsError && (
                <IndicatorSetup key={device.id} deviceId={device.id} indicators={indicators} />
            )}

            {/* 3D Electrical Panel */}
            <Suspense fallback={
                <div role="status" className="panel-stage grid place-items-center rounded-2xl text-sm text-white">
                    در حال بارگذاری مدل سه‌بعدی…
                </div>
            }>
                <ElectricalPanel
                    indicators={indicators}
                    name={device.name}
                />
            </Suspense>
            {/* Loading and Error */}
            {indicatorsError && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-500">
                    دریافت اطلاعات چراغ‌های تابلو ناموفق بود.
                </div>
            )}

            {indicatorsLoading ? (
                <div role="status" className="py-4 text-center text-sm text-[var(--color-text-secondary)]">
                    <div className="skeleton mb-3 h-20 rounded-xl" aria-hidden="true" />
                    در حال دریافت اطلاعات چراغ‌ها…
                </div>
            ) : (
                <>
                    {/* Statistics */}
                    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            title="کل چراغ‌ها"
                            value={indicators.length}
                            description="چراغ‌های ثبت‌شده در این تابلو"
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
                            description="رویدادهای تاریخچه چراغ‌ها"
                            icon="◷"
                            color="yellow"
                        />
                    </section>

                    {/* Charts */}
                    <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                        {/* Current Indicator Status */}
                        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
                            <h3 className="font-bold text-[var(--color-text)]">
                                وضعیت فعلی چراغ‌ها
                            </h3>

                            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                                توزیع چراغ‌های روشن و خاموش
                            </p>

                            <div className="mt-6">
                                <div className="flex h-4 overflow-hidden rounded-full bg-[var(--color-surface-secondary)]">
                                    {indicators.length > 0 && (
                                        <>
                                            <div
                                                className="bg-red-500 transition-[width]"
                                                style={{
                                                    width: `${(activeIndicators.length / indicators.length) * 100}%`,
                                                }}
                                            />

                                            <div
                                                className="bg-emerald-500 transition-[width]"
                                                style={{
                                                    width: `${(inactiveIndicators.length / indicators.length) * 100}%`,
                                                }}
                                            />
                                        </>
                                    )}
                                </div>

                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-red-500/5 p-3">
                                        <p className="text-xs text-[var(--color-text-secondary)]">
                                            چراغ روشن
                                        </p>
                                        <p className="mt-2 text-xl font-bold text-red-500">
                                            {activeIndicators.length.toLocaleString('fa-IR')}
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-emerald-500/5 p-3">
                                        <p className="text-xs text-[var(--color-text-secondary)]">
                                            چراغ خاموش
                                        </p>
                                        <p className="mt-2 text-xl font-bold text-emerald-500">
                                            {inactiveIndicators.length.toLocaleString('fa-IR')}
                                        </p>
                                    </div>
                                </div>

                                {indicators.length === 0 && (
                                    <p className="mt-5 text-center text-sm text-[var(--color-text-secondary)]">
                                        چراغی برای نمایش وجود ندارد.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Timeline */}
                        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
                            <h3 className="font-bold text-[var(--color-text)]">
                                روند رویدادها
                            </h3>

                            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                                تغییر وضعیت چراغ‌ها در هفت روز اخیر
                            </p>

                            <div className="mt-6 space-y-4">
                                {timeline.map((day) => {
                                    const total = day.turnedOn + day.turnedOff

                                    return (
                                        <div key={day.key}>
                                            <div className="mb-2 flex justify-between text-xs">
                                                <span className="text-[var(--color-text-secondary)]">
                                                    {day.label}
                                                </span>

                                                <span className="font-bold text-[var(--color-text)]">
                                                    {total.toLocaleString('fa-IR')}
                                                </span>
                                            </div>

                                            <div className="flex h-3 overflow-hidden rounded-full bg-[var(--color-surface-secondary)]">
                                                {total > 0 && (
                                                    <>
                                                        <div
                                                            className="bg-red-500"
                                                            style={{
                                                                width: `${(day.turnedOn / maxTimelineValue) * 100}%`,
                                                            }}
                                                        />

                                                        <div
                                                            className="bg-emerald-500"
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

                            <div className="mt-5 flex flex-wrap gap-4 text-xs text-[var(--color-text-secondary)]">
                                <span>🔴 روشن شدن</span>
                                <span>🟢 خاموش شدن</span>
                            </div>
                        </div>
                    </section>

                    {/* Indicator Cards */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-lg font-bold text-[var(--color-text)]">
                                وضعیت چراغ‌های تابلو
                            </h2>

                            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                                جزئیات و عملکرد هر چراغ
                            </p>
                        </div>

                        {indicators.length === 0 ? (
                            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-text-secondary)]">
                                هیچ چراغی برای این تابلو ثبت نشده است.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {indicatorStats.map((item) => {
                                    const color = getIndicatorColor(item.indicator.color)

                                    return (
                                        <div
                                            key={item.indicator.id}
                                            className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div
                                                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                                                        style={{
                                                            backgroundColor: `${color}18`,
                                                        }}
                                                    >
                                                        <span
                                                            className="h-4 w-4 rounded-full border-2"
                                                            style={{
                                                                backgroundColor: item.indicator.isOn
                                                                    ? color
                                                                    : 'transparent',
                                                                borderColor: color,
                                                                boxShadow: item.indicator.isOn
                                                                    ? `0 0 12px ${color}`
                                                                    : 'none',
                                                            }}
                                                        />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate font-bold text-[var(--color-text)]">
                                                            {item.indicator.code}
                                                        </p>

                                                        <p className="mt-1 truncate text-xs text-[var(--color-text-secondary)]">
                                                            {item.indicator.name}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span
                                                    className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${item.indicator.isOn
                                                        ? 'bg-red-500/10 text-red-500'
                                                        : 'bg-emerald-500/10 text-emerald-500'
                                                        }`}
                                                >
                                                    {item.indicator.isOn ? 'روشن' : 'خاموش'}
                                                </span>
                                            </div>

                                            <div className="mt-5 grid grid-cols-2 gap-2">
                                                <div className="rounded-lg bg-[var(--color-surface-secondary)] p-3">
                                                    <p className="text-xs text-[var(--color-text-secondary)]">
                                                        کل رویدادها
                                                    </p>
                                                    <p className="mt-1 font-bold text-[var(--color-text)]">
                                                        {item.totalEvents.toLocaleString('fa-IR')}
                                                    </p>
                                                </div>

                                                <div className="rounded-lg bg-[var(--color-surface-secondary)] p-3">
                                                    <p className="text-xs text-[var(--color-text-secondary)]">
                                                        آخرین تغییر
                                                    </p>
                                                    <p className="mt-1 text-xs font-medium text-[var(--color-text)]">
                                                        {item.lastEvent
                                                            ? formatDate(item.lastEvent.occurredAt)
                                                            : 'بدون رویداد'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-3 flex justify-between text-xs">
                                                <span className="text-red-500">
                                                    روشن: {item.turnedOn.toLocaleString('fa-IR')}
                                                </span>

                                                <span className="text-emerald-500">
                                                    خاموش: {item.turnedOff.toLocaleString('fa-IR')}
                                                </span>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </section>

                    {/* Device Event History */}
                    <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                        <div className="border-b border-[var(--color-border)] p-4 sm:p-5">
                            <h2 className="font-bold text-[var(--color-text)]">
                                تاریخچه رویدادهای تابلو
                            </h2>

                            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                                تمام تغییرات ثبت‌شده برای چراغ‌های این تابلو
                            </p>
                        </div>

                        {/* Filters */}
                        <div className="flex flex-wrap gap-3 p-4">
                            <select
                                aria-label="فیلتر چراغ"
                                value={indicatorFilter}
                                onChange={(event) => {
                                    setIndicatorFilter(event.target.value)
                                    setPage(1)
                                }}
                                className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2.5 text-sm text-[var(--color-text)] sm:flex-none"
                            >
                                <option value="all">تمام چراغ‌ها</option>

                                {indicators.map((indicator) => (
                                    <option
                                        key={indicator.id}
                                        value={indicator.id}
                                    >
                                        {indicator.code} - {indicator.name}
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
                                className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2.5 text-sm text-[var(--color-text)] sm:flex-none"
                            >
                                <option value="all">تمام وضعیت‌ها</option>
                                <option value="on">روشن شدن</option>
                                <option value="off">خاموش شدن</option>
                            </select>

                            <button
                                type="button"
                                onClick={resetFilters}
                                className="rounded-xl border border-[var(--color-border)] px-4 py-2.5 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-secondary)]"
                            >
                                پاک کردن فیلترها
                            </button>
                        </div>

                        {eventsError && (
                            <div className="mx-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-600">
                                دریافت تاریخچه بعضی چراغ‌ها با خطا مواجه شده است.
                            </div>
                        )}

                        {eventsLoading ? (
                            <div className="p-8 text-center text-sm text-[var(--color-text-secondary)]">
                                <div className="skeleton mb-3 h-16 rounded-lg" aria-hidden="true" />
                                در حال دریافت تاریخچه…
                            </div>
                        ) : paginatedEvents.length === 0 ? (
                            <div className="p-8 text-center text-sm text-[var(--color-text-secondary)]">
                                رویدادی مطابق فیلترهای انتخاب‌شده وجود ندارد.
                            </div>
                        ) : (
                            <div className="divide-y divide-[var(--color-border)]">
                                {paginatedEvents.map((event) => (
                                    <div
                                        key={`${event.indicatorId}-${event.id}`}
                                        className="flex flex-wrap items-center justify-between gap-3 p-4 transition hover:bg-[var(--color-surface-secondary)]"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span
                                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${event.isOn
                                                    ? 'bg-red-500/10 text-red-500'
                                                    : 'bg-emerald-500/10 text-emerald-500'
                                                    }`}
                                            >
                                                {event.isOn ? '↑' : '↓'}
                                            </span>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-[var(--color-text)]">
                                                    {event.indicator.code} - {event.indicator.name}
                                                </p>

                                                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                                                    شناسه رویداد: {event.id.toLocaleString('fa-IR')}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                            <span
                                                className={`text-xs font-bold ${event.isOn
                                                    ? 'text-red-500'
                                                    : 'text-emerald-500'
                                                    }`}
                                            >
                                                {event.isOn ? 'چراغ روشن شد' : 'چراغ خاموش شد'}
                                            </span>

                                            <span className="text-xs text-[var(--color-text-secondary)]">
                                                {formatDate(event.occurredAt)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {filteredEvents.length > PAGE_SIZE && (
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] p-4">
                                <p className="text-xs text-[var(--color-text-secondary)]">
                                    {filteredEvents.length.toLocaleString('fa-IR')} رویداد
                                </p>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={safePage <= 1}
                                        onClick={() => setPage((current) => current - 1)}
                                        className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs text-[var(--color-text)] disabled:opacity-40"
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
                                        className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs text-[var(--color-text)] disabled:opacity-40"
                                    >
                                        بعدی
                                    </button>
                                </div>
                            </div>
                        )}
                    </section>
                </>
            )}
        </main>
    )
}

export default DeviceDetailsPage
