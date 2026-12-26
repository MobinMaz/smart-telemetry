
import { useQuery } from '@tanstack/react-query'

import AccountSettings from '../components/AccountSettings'
import { useTheme } from '../app/providers/useTheme'
import { useTelemetryConnectionStore } from '../stores/telemetryConnectionStore'
import api from '../lib/api'

function SettingsPage() {
  const { theme, setTheme } = useTheme()

  const socketStatus = useTelemetryConnectionStore(
    (state) => state.status,
  )

  // بررسی واقعی اتصال REST API
  const {
    isSuccess: apiConnected,
    isError: apiError,
    isFetching: apiChecking,
    refetch: checkApi,
  } = useQuery({
    queryKey: ['settings-api-health'],
    queryFn: async () => {
      await api.get('/devices')
      return true
    },
    retry: false,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  })

  const socketStatusInfo = {
    connecting: {
      label: 'در حال اتصال',
      color: 'text-amber-500',
      dot: 'bg-amber-500',
    },
    connected: {
      label: 'متصل',
      color: 'text-emerald-500',
      dot: 'bg-emerald-500',
    },
    disconnected: {
      label: 'قطع شده',
      color: 'text-red-500',
      dot: 'bg-red-500',
    },
    error: {
      label: 'خطا در اتصال',
      color: 'text-red-500',
      dot: 'bg-red-500',
    },
  }

  const socketInfo = socketStatusInfo[socketStatus]

  const apiStatus = apiChecking
    ? {
        label: 'در حال بررسی',
        color: 'text-amber-500',
        dot: 'bg-amber-500',
      }
    : apiConnected
      ? {
          label: 'متصل',
          color: 'text-emerald-500',
          dot: 'bg-emerald-500',
        }
      : apiError
        ? {
            label: 'قطع شده یا در دسترس نیست',
            color: 'text-red-500',
            dot: 'bg-red-500',
          }
        : {
            label: 'در انتظار بررسی',
            color: 'text-[var(--color-text-secondary)]',
            dot: 'bg-gray-400',
          }

  const backendUrl =
    import.meta.env.VITE_API_BASE_URL || 'تعریف نشده'

  return (
    <main className="min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <section>
        <h2 className="text-xl font-bold text-[var(--color-text)] sm:text-2xl">
          تنظیمات سامانه
        </h2>

        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          مدیریت حساب، ظاهر، بررسی ارتباطات و اطلاعات سامانه تلمتری هوشمند
        </p>
      </section>

      <AccountSettings />

      {/* Theme Settings */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="mb-5">
          <h3 className="font-bold text-[var(--color-text)]">
            ظاهر سامانه
          </h3>

          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
            انتخاب شما در همین مرورگر ذخیره می‌شود.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            aria-pressed={theme === 'light'}
            className={`rounded-2xl border-2 p-4 text-right transition ${
              theme === 'light'
                ? 'border-blue-500 bg-blue-500/5'
                : 'border-[var(--color-border)] hover:border-blue-400'
            }`}
          >
            <div className="mb-4 flex h-24 items-center justify-center rounded-xl bg-[#f1f5f9]">
              <div className="w-3/4 space-y-2 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
                <div className="h-2 w-1/2 rounded bg-gray-300" />
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-8 rounded bg-blue-100" />
                  <div className="h-8 rounded bg-gray-100" />
                  <div className="h-8 rounded bg-gray-100" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-[var(--color-text)]">
                  حالت روشن
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                  {theme === 'light' ? 'انتخاب شده' : 'انتخاب حالت روشن'}
                </p>
              </div>

              <span className="text-xl" aria-hidden="true">
                {theme === 'light' ? '✓' : '☀️'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            aria-pressed={theme === 'dark'}
            className={`rounded-2xl border-2 p-4 text-right transition ${
              theme === 'dark'
                ? 'border-blue-500 bg-blue-500/5'
                : 'border-[var(--color-border)] hover:border-blue-400'
            }`}
          >
            <div className="mb-4 flex h-24 items-center justify-center rounded-xl bg-[#111827]">
              <div className="w-3/4 space-y-2 rounded-lg border border-gray-700 bg-[#1f2937] p-3 shadow-sm">
                <div className="h-2 w-1/2 rounded bg-gray-600" />
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-8 rounded bg-blue-900" />
                  <div className="h-8 rounded bg-gray-700" />
                  <div className="h-8 rounded bg-gray-700" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-[var(--color-text)]">
                  حالت تاریک
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                  {theme === 'dark' ? 'انتخاب شده' : 'انتخاب حالت تاریک'}
                </p>
              </div>

              <span className="text-xl" aria-hidden="true">
                {theme === 'dark' ? '✓' : '🌙'}
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Connections */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
        <div className="mb-5">
          <h3 className="font-bold text-[var(--color-text)]">
            وضعیت ارتباطات
          </h3>

          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
            این بخش اتصال مرورگر به سرور را نشان می‌دهد. وضعیت هر تابلو را در صفحه خودش بررسی کنید.
          </p>
        </div>

        <div className="space-y-4">
          {/* REST API */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--color-surface-secondary)] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                API
              </div>

              <div>
                <p className="text-sm font-bold text-[var(--color-text)]">
                  REST API
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                  دریافت اطلاعات تابلوها
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${apiStatus.dot}`} />
              <span className={`text-xs font-bold ${apiStatus.color}`}>
                {apiStatus.label}
              </span>
            </div>
          </div>

          {/* WebSocket */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--color-surface-secondary)] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
                WS
              </div>

              <div>
                <p className="text-sm font-bold text-[var(--color-text)]">
                  WebSocket
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                  دریافت تغییرات لحظه‌ای چراغ‌ها
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${socketInfo.dot}`} />
              <span className={`text-xs font-bold ${socketInfo.color}`}>
                {socketInfo.label}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          <div>
            <p className="mb-1 text-xs text-[var(--color-text-secondary)]">
              نشانی سرور
            </p>

            <div dir="ltr" className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-left text-sm text-[var(--color-text)]">
              {backendUrl}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void checkApi()}
            disabled={apiChecking}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {apiChecking ? 'در حال بررسی…' : 'بررسی دوباره اتصال به سرور'}
          </button>
        </div>
      </section>

      {/* System Information */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
        <h3 className="font-bold text-[var(--color-text)]">
          اطلاعات سامانه
        </h3>

        <div className="mt-5 divide-y divide-[var(--color-border)]">
          <div className="flex flex-wrap justify-between gap-2 py-3">
            <span className="text-sm text-[var(--color-text-secondary)]">
              نام سامانه
            </span>
            <span className="text-sm font-medium text-[var(--color-text)]">
              Smart Telemetry Electrical Panel
            </span>
          </div>

          <div className="flex flex-wrap justify-between gap-2 py-3">
            <span className="text-sm text-[var(--color-text-secondary)]">
              شرکت توسعه‌دهنده
            </span>
            <span className="text-sm font-medium text-[var(--color-text)]">
              داده‌محوران AI
            </span>
          </div>

          <div className="flex flex-wrap justify-between gap-2 py-3">
            <span className="text-sm text-[var(--color-text-secondary)]">
              محیط اجرا
            </span>
            <span className="text-sm font-medium text-[var(--color-text)]">
              Development
            </span>
          </div>

          <div className="flex flex-wrap justify-between gap-2 py-3">
            <span className="text-sm text-[var(--color-text-secondary)]">
              زبان رابط
            </span>
            <span className="text-sm font-medium text-[var(--color-text)]">
              فارسی (RTL)
            </span>
          </div>
        </div>
      </section>
    </main>
  )
}

export default SettingsPage
