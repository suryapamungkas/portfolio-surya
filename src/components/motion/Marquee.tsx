'use client';

import { useEffect, useRef, useState } from 'react';
import { ensureGsapRegistered, gsap, useGSAP } from '@/lib/motion/gsap';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/utils/cn';
import { useMotion } from './MotionProvider';

interface MarqueeProps {
  items: readonly string[];
  durationSec?: number;
  className?: string;
}

/**
 * Continuous stack/capability marquee ticker (A15) with WCAG 2.2.2 keyboard Pause/Play control.
 * Pauses automatically on pointer hover, focus within, hidden tab, offscreen, or Tier C reduced motion.
 */
export function Marquee({ items, durationSec = 28, className }: MarqueeProps) {
  const { tier, reduced } = useMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  const [userPaused, setUserPaused] = useState(false);
  const isStatic = tier === 'C' || reduced;

  useGSAP(
    () => {
      ensureGsapRegistered();
      if (isStatic || !trackRef.current) {
        tweenRef.current = null;
        return;
      }

      const tween = gsap.fromTo(
        trackRef.current,
        { xPercent: 0 },
        {
          xPercent: -50,
          duration: durationSec,
          ease: 'none',
          repeat: -1,
        },
      );
      tweenRef.current = tween;

      if (userPaused) {
        tween.pause();
      }

      return () => {
        tween.kill();
        tweenRef.current = null;
      };
    },
    { scope: containerRef, dependencies: [isStatic, durationSec], revertOnUpdate: true },
  );

  useEffect(() => {
    const tween = tweenRef.current;
    const container = containerRef.current;
    if (isStatic || !tween || !container) return;

    let hovered = false;
    let focused = false;
    let inView = true;
    let visible = document.visibilityState === 'visible';

    const syncPlayState = () => {
      if (userPaused || hovered || focused || !inView || !visible) {
        tween.pause();
      } else {
        tween.play();
      }
    };

    syncPlayState();

    const onEnter = () => {
      hovered = true;
      syncPlayState();
    };
    const onLeave = () => {
      hovered = false;
      syncPlayState();
    };
    const onFocusIn = () => {
      focused = true;
      syncPlayState();
    };
    const onFocusOut = (e: FocusEvent) => {
      if (e.relatedTarget instanceof Node && container.contains(e.relatedTarget)) return;
      focused = false;
      syncPlayState();
    };
    const onVisibility = () => {
      visible = document.visibilityState === 'visible';
      syncPlayState();
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          inView = entries[0].isIntersecting;
          syncPlayState();
        }
      },
      { threshold: 0 },
    );
    io.observe(container);

    container.addEventListener('pointerenter', onEnter);
    container.addEventListener('pointerleave', onLeave);
    container.addEventListener('focusin', onFocusIn);
    container.addEventListener('focusout', onFocusOut);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      container.removeEventListener('pointerenter', onEnter);
      container.removeEventListener('pointerleave', onLeave);
      container.removeEventListener('focusin', onFocusIn);
      container.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isStatic, userPaused]);

  if (isStatic) {
    return (
      <div
        className={cn('border-b border-line bg-surface-1/40 px-[var(--gutter)] py-4', className)}
      >
        <ul
          role="list"
          className="mx-auto flex max-w-[var(--container)] flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-text-dim"
        >
          {items.map((item) => (
            <li key={item} className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent/70" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative flex items-center border-b border-line bg-surface-1/40 py-3',
        className,
      )}
    >
      <div className="min-w-0 flex-1 overflow-hidden">
        <div ref={trackRef} className="flex w-max items-center">
          <ul
            role="list"
            className="flex shrink-0 items-center gap-8 pr-8 font-mono text-xs text-text-dim"
          >
            {items.map((item) => (
              <li key={item} className="inline-flex items-center gap-2.5 whitespace-nowrap">
                <span className="h-1.5 w-1.5 rounded-full bg-accent/80" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {/* Duplicate visual track marked aria-hidden so assistive tech reads items once */}
          <div
            aria-hidden="true"
            className="flex shrink-0 items-center gap-8 pr-8 font-mono text-xs text-text-dim"
          >
            {items.map((item) => (
              <span
                key={`clone-${item}`}
                className="inline-flex items-center gap-2.5 whitespace-nowrap"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent/80" />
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
          className="inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-full border border-line bg-surface-1 px-3 py-1.5 font-mono text-[0.7rem] text-text-dim transition-colors hover:border-accent/60 hover:text-text"
        >
          <Icon name={userPaused ? 'play' : 'pause'} size={12} />
          <span className="hidden sm:inline">{userPaused ? 'Play' : 'Pause'}</span>
        </button>
      </div>
    </div>
  );
}
