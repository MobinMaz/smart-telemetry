
interface SkeletonProps {
  className?: string
}

function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`
        skeleton rounded-lg
        bg-[var(--color-border)]
        ${className}
      `}
    />
  )
}

export function ReportSkeleton({ columns }: { columns: 3 | 4 }) {
  return (
    <div aria-hidden="true" className="space-y-6">
      <Skeleton className="h-7 w-40" />
      <div className={columns === 4
        ? 'grid gap-3 sm:grid-cols-2 xl:grid-cols-4'
        : 'grid gap-3 sm:grid-cols-3'}>
        {Array.from({ length: columns }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
      {columns === 4 ? (
        <div className="grid gap-5 xl:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : (
        <>
          <Skeleton className="h-32" />
          <Skeleton className="h-64" />
        </>
      )}
    </div>
  )
}

export default Skeleton
