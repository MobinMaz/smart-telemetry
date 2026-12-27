
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { useDevices } from '../hooks/useDevices'
import DeviceEditor, { TopicHint } from '../components/DeviceEditor'
import DeviceDeleteDialog from '../components/DeviceDeleteDialog'
import type { Device } from '../types/device'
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
  const [editor, setEditor] = useState<{ device: Device | null } | null>(null)
  const [saved, setSaved] = useState<Device | null>(null)
  const [deleting, setDeleting] = useState<Device | null>(null)
  const [deleted, setDeleted] = useState<Device | null>(null)
  const deviceListHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (deleted) deviceListHeading.current?.focus()
  }, [deleted])

  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const status = params.get('status')
  const statusFilter = status === 'online' || status === 'offline' ? status : 'all'

  function updateFilter(key: 'status' | 'q', value: string) {
    const next = new URLSearchParams(params)
    if (!value || (key === 'status' && value === 'all')) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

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
    <main aria-busy={isLoading} className="min-w-0 p-4 text-[var(--color-text)] md:p-8">

      {/* Page heading */}
      <section className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold md:text-2xl">تابلوهای برق</h2>
          <button type="button" className="refresh-action rounded-xl px-5 text-sm"
            onClick={() => setEditor({ device: null })}>
            + افزودن دستگاه
          </button>
        </div>

        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          مشاهده، جست‌وجو و بررسی تابلوهای ثبت‌شده در سامانه
        </p>
      </section>

      {editor && (
        <DeviceEditor
          device={editor.device}
          onCancel={() => setEditor(null)}
          onSaved={(device) => {
            setEditor(null)
            setSaved(device)
            setDeleted(null)
          }}
        />
      )}

      {deleting && (
        <DeviceDeleteDialog
          device={deleting}
          onCancel={() => setDeleting(null)}
          onDeleted={(device) => {
            setDeleting(null)
            setDeleted(device)
          }}
        />
      )}

      {saved && (
        <section className="mb-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" className="text-sm font-bold">{saved.name} ذخیره شد.</p>
            <div className="flex gap-2">
              <Link className="panel-shortcut" to={`/devices/${saved.id}`} state={{ origin: 'devices' }}>
                مشاهده و افزودن چراغ ←
              </Link>
              <button type="button" className="panel-shortcut" onClick={() => setSaved(null)}>بستن</button>
            </div>
          </div>
          <TopicHint id={saved.id} />
        </section>
      )}

      {deleted && (
        <section className="mb-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" className="text-sm font-bold">
              {deleted.name} از فهرست فعال خارج شد.
            </p>
            <button type="button" className="panel-shortcut" onClick={() => setDeleted(null)}>
              بستن
            </button>
          </div>
        </section>
      )}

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
                onChange={(event) => updateFilter('q', event.target.value)}
                placeholder="نام، موقعیت یا شناسه تابلو…"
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
                onChange={(event) => updateFilter('status', event.target.value)}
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
            <h3 ref={deviceListHeading} tabIndex={-1} className="font-bold">
              فهرست تابلوها
            </h3>

            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {isLoading ? 'در حال دریافت فهرست…' : `${filteredDevices.length.toLocaleString('fa-IR')} تابلو`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isLoading}
            className="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm transition hover:bg-[var(--color-surface-secondary)] disabled:opacity-50"
          >
            به‌روزرسانی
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

            {search || statusFilter !== 'all' ? (
              <button type="button" className="panel-shortcut" onClick={() => setParams({}, { replace: true })}>
                پاک کردن جست‌وجو و فیلترها
              </button>
            ) : (
              <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                هنوز تابلویی ثبت نشده است.
              </p>
            )}
          </div>
        )}

        {!isLoading && !isError && filteredDevices.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredDevices.map((device) => (
              <article key={device.id} className="flex min-w-0 flex-col gap-2">
                <Link
                  to={`/devices/${device.id}`}
                  state={{ origin: 'devices' }}
                  className="device-link flex-1 group rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5 transition-[translate,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-accent)] hover:shadow-md"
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
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className="panel-shortcut justify-center"
                    aria-label={`ویرایش تابلو ${device.name}`}
                    onClick={() => setEditor({ device })}
                  >
                    ویرایش
                  </button>
                  <button
                    type="button"
                    className="panel-shortcut justify-center text-[var(--color-danger)]"
                    aria-label={`حذف نرم تابلو ${device.name}`}
                    onClick={() => {
                      setSaved(null)
                      setDeleted(null)
                      setDeleting(device)
                    }}
                  >
                    حذف نرم
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default DevicesPage
