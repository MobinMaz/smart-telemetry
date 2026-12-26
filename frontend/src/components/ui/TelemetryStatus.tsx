import { useTelemetryConnectionStore } from '../../stores/telemetryConnectionStore'

const states = {
  connecting: ['در حال اتصال به تلمتری…', 'bg-[var(--color-warning)]'],
  connected: ['تلمتری متصل است', 'bg-[var(--color-success)]'],
  disconnected: ['اتصال تلمتری قطع است', 'bg-[var(--color-danger)]'],
  error: ['خطا در اتصال تلمتری', 'bg-[var(--color-danger)]'],
}

export default function TelemetryStatus() {
  const status = useTelemetryConnectionStore((state) => state.status)
  const [label, dot] = states[status]
  return (
    <span className="flex items-center gap-2 text-xs font-semibold" role="status">
      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
      {label}
    </span>
  )
}
