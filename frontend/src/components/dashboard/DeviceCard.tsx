
import { Link } from 'react-router-dom'
import Skeleton from '../ui/Skeleton'
import { useIndicators } from '../../hooks/useIndicators'
import type { Device } from '../../types/device'

interface DeviceCardProps {
  device: Device
}

const indicatorColors: Record<string, string> = {
  red: '#EF4444',
  green: '#22C55E',
  yellow: '#EAB308',
  blue: '#3B82F6',
  orange: '#F97316',
}

function DeviceCard({ device }: DeviceCardProps) {
  const {
    data: indicators,
    isLoading,
    isError,
    refetch,
  } = useIndicators(device.id)

  return (
    <article className="device-card rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-5 transition hover:border-[var(--color-accent)]">

      {/* اطلاعات تابلو */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-[var(--color-text)]">
            {device.name}
          </h3>

          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            {device.location}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            device.status === 'online'
              ? 'bg-green-500/10 text-[var(--color-success)]'
              : device.status === 'offline'
                ? 'bg-red-500/10 text-[var(--color-danger)]'
                : 'bg-gray-500/10 text-[var(--color-text-secondary)]'
          }`}
        >
          {device.status === 'online'
            ? 'آنلاین'
            : device.status === 'offline'
              ? 'آفلاین'
              : device.status}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2">
        <p className="text-xs text-[var(--color-text-secondary)]">
          شناسه تابلو: {device.id}
        </p>
        <Link
          to={`/devices/${device.id}`}
          state={{ origin: 'dashboard' }}
          aria-label={`جزئیات و نمای سه‌بعدی ${device.name}`}
          className="panel-shortcut"
        >
          جزئیات و نمای سه‌بعدی ←
        </Link>
      </div>

      {/* چراغ‌های هشدار */}
      <div className="mt-5 border-t border-[var(--color-border)] pt-4">
        <div className="mb-4 flex items-center justify-between">
          <h4 className="text-sm font-bold">
            چراغ‌های هشدار
          </h4>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isLoading}
            className="text-xs text-[var(--color-accent)] hover:underline disabled:opacity-50"
          >
            به‌روزرسانی
          </button>
        </div>

        {isLoading && (
          <div role="status">
            <Skeleton className="h-16 w-full" />
            <p className="mt-2 text-center text-xs text-[var(--color-text-secondary)]">
              در حال دریافت اطلاعات چراغ‌ها…
            </p>
          </div>
        )}

        {isError && (
          <div className="rounded-lg bg-[var(--color-danger)]/10 p-3 text-center">
            <p className="text-xs text-[var(--color-danger)]">
              دریافت اطلاعات چراغ‌ها ناموفق بود.
            </p>
          </div>
        )}

        {!isLoading && !isError && indicators?.length === 0 && (
          <p className="py-4 text-center text-xs text-[var(--color-text-secondary)]">
            چراغی برای این تابلو ثبت نشده است.
          </p>
        )}

        {!isLoading && !isError && indicators && indicators.length > 0 && (
          <div className="indicator-grid grid gap-3">
            {indicators.map((indicator) => {
              const lightColor =
                indicatorColors[(indicator.color ?? '').toLowerCase()] ?? '#94A3B8'

              return (
                <div
                  key={indicator.id}
                  className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: `${lightColor}18`,
                    }}
                  >
                    <span
                      className="h-5 w-5 rounded-full border-2"
                      style={{
                        backgroundColor: indicator.isOn
                          ? lightColor
                          : 'transparent',
                        borderColor: lightColor,
                        boxShadow: indicator.isOn
                          ? `0 0 14px ${lightColor}`
                          : 'none',
                      }}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">
                        {indicator.code}
                      </span>

                      <span
                        className={`text-xs font-semibold ${
                          indicator.isOn
                            ? 'text-[var(--color-danger)]'
                            : 'text-[var(--color-text-secondary)]'
                        }`}
                      >
                        {indicator.isOn ? 'روشن' : 'خاموش'}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-xs text-[var(--color-text-secondary)]">
                      {indicator.name}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </article>
  )
}

export default DeviceCard
