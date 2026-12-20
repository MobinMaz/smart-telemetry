
interface SkeletonProps {
  className?: string
}

function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`
        animate-pulse rounded-lg
        bg-[var(--color-border)]
        ${className}
      `}
    />
  )
}

export default Skeleton
