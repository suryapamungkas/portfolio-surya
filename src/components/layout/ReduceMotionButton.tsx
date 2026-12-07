'use client';

import { useMotion } from '@/components/motion/MotionProvider';
import { Icon } from '@/components/ui/Icon';

/**
 * Footer motion control satisfying WCAG 2.2.2 Pause, Stop, Hide for continuous animations.
 */
export function ReduceMotionButton() {
  const { reduced, toggleForcedCalm } = useMotion();

  return (
    <button
      type="button"
      onClick={toggleForcedCalm}
      aria-pressed={reduced}
      className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface-1 px-3.5 py-1.5 font-mono text-xs text-text-dim transition-colors hover:border-accent-text hover:text-text"
    >
      <Icon name={reduced ? 'play' : 'pause'} size={12} />
      <span>{reduced ? 'Motion paused (Tier C)' : 'Pause motion'}</span>
    </button>
  );
}
