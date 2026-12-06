'use client';

import { useEffect, useRef } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import { useMotion } from './MotionProvider';

type CursorMode = 'hidden' | 'default' | 'link' | 'project';

function resolveCursorMode(target: EventTarget | null): CursorMode {
  if (typeof document !== 'undefined' && document.querySelector('dialog[open]')) {
    return 'hidden';
  }
  if (!(target instanceof Element)) return 'default';

  if (
    target.closest(
      'input, textarea, select, [contenteditable="true"], [data-cursor="none"], [disabled]',
    )
  ) {
    return 'hidden';
  }
  if (target.closest('[data-cursor="project"]')) {
    return 'project';
  }
  if (target.closest('a, button, summary, [role="button"], [data-cursor="link"]')) {
    return 'link';
  }
  return 'default';
}

/**
 * Progressive-enhancement custom cursor follower (A18, §7.7).
 * Enabled strictly on fine pointers in Tier A and NEVER hides the native system cursor.
 * Animates compositor transform and opacity only (M5).
 */
export function Cursor() {
  const { tier, reduced } = useMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (tier !== 'A' || reduced) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    ensureGsapRegistered();
    const root = rootRef.current;
    const ring = ringRef.current;
    const badge = badgeRef.current;
    if (!root || !ring || !badge) return;

    gsap.set(root, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    gsap.set(badge, { scale: 0.4, autoAlpha: 0 });

    const xTo = gsap.quickTo(root, 'x', { duration: 0.2, ease: 'power3.out' });
    const yTo = gsap.quickTo(root, 'y', { duration: 0.2, ease: 'power3.out' });

    let currentMode: CursorMode = 'hidden';
    let hasEntered = false;

    const applyMode = (next: CursorMode) => {
      if (next === currentMode) return;
      currentMode = next;

      if (next === 'hidden') {
        gsap.to(root, {
          autoAlpha: 0,
          duration: MOTION_DURATIONS.micro,
          ease: MOTION_EASES.outQuad,
          overwrite: 'auto',
        });
        return;
      }

      gsap.to(root, {
        autoAlpha: 1,
        duration: MOTION_DURATIONS.micro,
        ease: MOTION_EASES.outQuad,
        overwrite: 'auto',
      });

      if (next === 'project') {
        gsap.to(ring, {
          scale: 0.4,
          autoAlpha: 0,
          duration: MOTION_DURATIONS.fast,
          ease: MOTION_EASES.outExpo,
          overwrite: 'auto',
        });
        gsap.to(badge, {
          scale: 1,
          autoAlpha: 1,
          duration: MOTION_DURATIONS.fast,
          ease: MOTION_EASES.outExpo,
          overwrite: 'auto',
        });
      } else {
        gsap.to(badge, {
          scale: 0.4,
          autoAlpha: 0,
          duration: MOTION_DURATIONS.micro,
          ease: MOTION_EASES.outQuad,
          overwrite: 'auto',
        });
        gsap.to(ring, {
          scale: next === 'link' ? 1.8 : 1,
          autoAlpha: 1,
          duration: MOTION_DURATIONS.fast,
          ease: MOTION_EASES.outExpo,
          overwrite: 'auto',
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!hasEntered) {
        hasEntered = true;
        gsap.set(root, { x: e.clientX, y: e.clientY });
      } else {
        xTo(e.clientX);
        yTo(e.clientY);
      }
      applyMode(resolveCursorMode(e.target));
    };

    const onPointerLeaveWindow = () => {
      applyMode('hidden');
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeaveWindow);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeaveWindow);
      gsap.killTweensOf([root, ring, badge]);
    };
  }, [reduced, tier]);

  if (tier !== 'A' || reduced) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[var(--z-cursor)] hidden h-[68px] w-[68px] items-center justify-center opacity-0 lg:flex"
    >
      <span
        ref={ringRef}
        className="block h-2.5 w-2.5 rounded-full border border-accent bg-accent/15"
      />
      <span
        ref={badgeRef}
        className="absolute inset-0 flex items-center justify-center rounded-full bg-accent font-mono text-[0.68rem] font-medium tracking-[0.04em] text-accent-ink uppercase opacity-0"
      >
        View
      </span>
    </div>
  );
}
