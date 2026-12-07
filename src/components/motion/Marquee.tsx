'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/utils/cn';
import { useMotion } from './MotionProvider';

interface MarqueeProps {
  items: readonly string[];
  durationSec?: number;
  className?: string;
}

/**
 * Continuous stack/capability marquee ticker (A15) running strictly on the CSS compositor thread
 * with WCAG 2.2.2 keyboard Pause/Play control.
 * Pauses automatically on hover, focus-within, hidden tab, or Tier C reduced motion.
 */
export function Marquee({ items, durationSec = 28, className }: MarqueeProps) {
  const { tier, reduced } = useMotion();
  const [userPaused, setUserPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const onVisibility = () => {
      setTabHidden(document.visibilityState !== 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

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

  const paused = userPaused || tabHidden;

  return (
    <div
      data-paused={paused ? 'true' : 'false'}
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

      {/* Explicit pause/play button without aria-pressed because label changes between Pause and Play */}
      <div className="shrink-0 border-l border-line bg-bg/90 px-3">
        <button
          type="button"
          onClick={() => setUserPaused((prev) => !prev)}
          aria-label={userPaused ? 'Play stack ticker' : 'Pause stack ticker'}
          className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-line bg-surface-1 px-3 py-1.5 font-mono text-[0.7rem] text-text-dim transition-colors hover:border-text hover:text-text"
        >
          <Icon name={userPaused ? 'play' : 'pause'} size={12} />
          <span className="hidden sm:inline">{userPaused ? 'Play' : 'Pause'}</span>
        </button>
      </div>
    </div>
  );
}
