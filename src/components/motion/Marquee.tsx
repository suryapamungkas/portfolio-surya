'use client';

import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils/cn';
import { useMotion } from './MotionProvider';

interface MarqueeProps {
  items: readonly string[];
  durationSec?: number;
  className?: string;
}

/**
 * Continuous stack/capability marquee ticker (A15) running strictly on the CSS compositor thread.
 * Always scrolls smoothly without hover/button pauses; falls back to a wrapped list under OS
 * prefers-reduced-motion (Tier C).
 */
export function Marquee({ items, durationSec = 28, className }: MarqueeProps) {
  const { tier, reduced } = useMotion();
  const isStatic = tier === 'C' || reduced;

  if (isStatic) {
    return (
      <div
        className={cn('border-y border-line bg-surface-1/60 px-[var(--gutter)] py-4', className)}
      >
        <ul
          role="list"
          className="mx-auto flex max-w-[var(--container)] flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-text-dim"
        >
          {items.map((item) => (
            <li key={item} className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-text" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div
      style={{ '--marquee-duration': `${durationSec}s` } as CSSProperties}
      className={cn(
        'marquee-root relative flex items-center border-y border-line bg-surface-1/60 py-3.5',
        className,
      )}
    >
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="marquee-track flex w-max items-center">
          <ul
            role="list"
            className="flex shrink-0 items-center gap-8 pr-8 font-mono text-xs text-text-dim"
          >
            {items.map((item) => (
              <li key={item} className="inline-flex items-center gap-2.5 whitespace-nowrap">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-text" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div
            aria-hidden="true"
            className="flex shrink-0 items-center gap-8 pr-8 font-mono text-xs text-text-dim"
          >
            {items.map((item) => (
              <span
                key={`clone-${item}`}
                className="inline-flex items-center gap-2.5 whitespace-nowrap"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent-text" />
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
