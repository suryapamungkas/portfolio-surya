import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface TagProps {
  children: ReactNode;
  accent?: boolean;
  className?: string;
}

/**
 * Compact surface-aware mono label pill or hairline tag.
 * Uses --c-accent-text so contrast stays >= 4.5:1 on both Light Gallery and Dark Obsidian surfaces.
 */
export function Tag({ children, accent = false, className }: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-3 py-1 font-mono text-[0.75rem] tracking-[0.02em]',
        accent
          ? 'border-accent-text/35 bg-accent-text/10 text-accent-text'
          : 'border-line bg-surface-1 text-text-dim',
        className,
      )}
    >
      {children}
    </span>
  );
}
