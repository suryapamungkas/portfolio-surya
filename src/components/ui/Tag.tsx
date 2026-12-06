import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface TagProps {
  children: ReactNode;
  accent?: boolean;
  className?: string;
}

/**
 * Compact mono label pill or hairline tag.
 */
export function Tag({ children, accent = false, className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[0.75rem] tracking-[0.02em]',
        accent
          ? 'border-accent/40 bg-accent/10 text-accent'
          : 'border-line bg-surface-1 text-text-dim',
        className,
      )}
    >
      {children}
    </span>
  );
}
