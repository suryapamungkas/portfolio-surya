import { cn } from '@/lib/utils/cn';

interface SkeletonProps {
  aspect?: string;
  lines?: number;
  className?: string;
}

/**
 * Layout-matched placeholder used in loading states and dynamic widget fallbacks to keep CLS <= 0.05.
 */
export function Skeleton({ aspect = '16 / 10', lines = 0, className }: SkeletonProps) {
  return (
    <div className={cn('space-y-3', className)} aria-hidden="true">
      <div
        className="w-full rounded-[var(--r-md)] border border-line bg-surface-1"
        style={{ aspectRatio: aspect }}
      />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="h-4 rounded-[var(--r-sm)] bg-surface-2"
          style={{ width: idx === lines - 1 ? '64%' : '100%' }}
        />
      ))}
    </div>
  );
}
