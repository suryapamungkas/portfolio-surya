'use client';

import { useEffect, useRef } from 'react';
import { loadGsap } from '@/lib/motion/gsap';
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
 * Pairs tightly (0.18s) with the slower-lerp (0.42s) floating filmstrip ProjectPreview
 * to produce the signature circular chartreuse "View" orb floating over project rows.
 * Active on desktop fine pointers in Tier A and Tier B (!reduced); NEVER hides the native cursor.
 */
export function Cursor() {
  const { tier, reduced } = useMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);

  const isEnabled = tier !== 'C' && !reduced;

  useEffect(() => {
    if (!isEnabled) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const root = rootRef.current;
    const ring = ringRef.current;
    const badge = badgeRef.current;
    if (!root || !ring || !badge) return;

    let cancelled = false;
    let ready = false;
    let lastPointer: { x: number; y: number; target: EventTarget | null } | null = null;
    let cleanupGsap: (() => void) | null = null;

    // Capture any pointer movement that happens before lazy GSAP finishes loading.
    const onEarlyPointerMove = (e: PointerEvent) => {
      if (ready) return;
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      lastPointer = { x: e.clientX, y: e.clientY, target: e.target };
    };

    window.addEventListener('pointermove', onEarlyPointerMove, { passive: true });

    void loadGsap().then((gsap) => {
      if (cancelled || !rootRef.current || !ringRef.current || !badgeRef.current) return;
      ready = true;
      window.removeEventListener('pointermove', onEarlyPointerMove);

      gsap.set(root, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
      gsap.set(badge, { scale: 0.35, autoAlpha: 0 });

      const xTo = gsap.quickTo(root, 'x', { duration: 0.18, ease: 'power3.out' });
      const yTo = gsap.quickTo(root, 'y', { duration: 0.18, ease: 'power3.out' });

      let currentMode: CursorMode = 'hidden';
      let hasEntered = false;
      root.dataset.cursorMode = currentMode;

      const applyMode = (next: CursorMode) => {
        if (next === currentMode) return;
        currentMode = next;
        root.dataset.cursorMode = next;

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
            scale: 0.35,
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
            scale: 0.35,
            autoAlpha: 0,
            duration: MOTION_DURATIONS.micro,
            ease: MOTION_EASES.outQuad,
            overwrite: 'auto',
          });
          gsap.to(ring, {
            scale: next === 'link' ? 1.85 : 1,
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

      // Replay the latest pointer snapshot if the user moved before GSAP finished resolving.
      if (lastPointer) {
        hasEntered = true;
        gsap.set(root, { x: lastPointer.x, y: lastPointer.y });
        applyMode(resolveCursorMode(lastPointer.target));
      }

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeaveWindow);

      cleanupGsap = () => {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('mouseleave', onPointerLeaveWindow);
        gsap.killTweensOf([root, ring, badge]);
        delete root.dataset.cursorMode;
      };
    });

    return () => {
      cancelled = true;
      window.removeEventListener('pointermove', onEarlyPointerMove);
      cleanupGsap?.();
    };
  }, [isEnabled]);

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-custom-cursor=""
      className="pointer-events-none fixed top-0 left-0 z-[var(--z-cursor)] hidden h-[78px] w-[78px] items-center justify-center opacity-0 md:flex"
    >
      <span
        ref={ringRef}
        className="block h-2.5 w-2.5 rounded-full border border-[#141517]/50 bg-accent/80 shadow-[0_0_0_1px_rgba(245,244,240,0.65)]"
      />
      <span
        ref={badgeRef}
        className="absolute inset-0 flex items-center justify-center rounded-full bg-accent font-sans text-xs font-medium tracking-[0.01em] text-accent-ink opacity-0 shadow-[0_14px_34px_rgb(0_0_0/0.28)]"
      >
        View
      </span>
    </div>
  );
}
