'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { loadGsap } from '@/lib/motion/gsap';
import { cn } from '@/lib/utils/cn';
import { useMotion } from './MotionProvider';
import { TransitionLink } from './TransitionLink';

interface MagneticButtonProps {
  href?: string;
  transitionLabel?: string;
  external?: boolean;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  className?: string;
  children: ReactNode;
}

const MAGNETIC_RADIUS_PX = 80;
const MAGNETIC_STRENGTH = 0.28;

/**
 * Renders a semantic link or button with subtle magnetic pull (A13) on fine pointers in Tier A.
 * Degrades cleanly to zero displacement in Tier B/C or on touch screens.
 */
export function MagneticButton({
  href,
  transitionLabel,
  external = false,
  onClick,
  variant = 'primary',
  className,
  children,
}: MagneticButtonProps) {
  const { tier, reduced } = useMotion();
  const wrapperRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (tier !== 'A' || reduced) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const el = wrapperRef.current;
    if (!el) return;

    let cancelled = false;
    let cleanupListeners: (() => void) | null = null;

    void loadGsap().then((gsap) => {
      if (cancelled || !wrapperRef.current) return;
      const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

      const onPointerMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        const dist = Math.hypot(dx, dy);

        if (dist <= MAGNETIC_RADIUS_PX + Math.max(rect.width, rect.height) * 0.35) {
          xTo(dx * MAGNETIC_STRENGTH);
          yTo(dy * MAGNETIC_STRENGTH);
        } else {
          xTo(0);
          yTo(0);
        }
      };

      const reset = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener('pointermove', onPointerMove, { passive: true });
      el.addEventListener('pointerleave', reset);
      el.addEventListener('focusout', reset);

      cleanupListeners = () => {
        el.removeEventListener('pointermove', onPointerMove);
        el.removeEventListener('pointerleave', reset);
        el.removeEventListener('focusout', reset);
        gsap.set(el, { clearProps: 'transform' });
      };
    });

    return () => {
      cancelled = true;
      cleanupListeners?.();
    };
  }, [reduced, tier]);

  const baseStyles =
    variant === 'primary'
      ? 'inline-flex min-h-12 items-center gap-2.5 rounded-full bg-accent px-6 py-3 font-mono text-sm font-medium text-accent-ink transition-transform hover:scale-[1.02]'
      : 'inline-flex min-h-12 items-center gap-2.5 rounded-full border border-line bg-surface-1 px-6 py-3 font-mono text-sm text-text transition-colors hover:border-accent/60 hover:text-accent';

  return (
    <span ref={wrapperRef} className="inline-block">
      {href ? (
        external ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(baseStyles, className)}
          >
            {children}
          </a>
        ) : (
          <TransitionLink
            href={href}
            transitionLabel={transitionLabel}
            className={cn(baseStyles, className)}
          >
            {children}
          </TransitionLink>
        )
      ) : (
        <button type="button" onClick={onClick} className={cn(baseStyles, className)}>
          {children}
        </button>
      )}
    </span>
  );
}
