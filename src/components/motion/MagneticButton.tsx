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
  type?: 'button' | 'submit';
  disabled?: boolean;
  shape?: 'pill' | 'orb';
  variant?: 'primary' | 'secondary' | 'obsidian' | 'accent';
  className?: string;
  children: ReactNode;
}

const MAGNETIC_RADIUS_PX = 84;
const OUTER_STRENGTH = 0.28;
const INNER_STRENGTH = 0.14;

/**
 * Semantic link or button with double-layer magnetic gravity (outer body + inner text parallax)
 * and CSS liquid-fill hover wave on fine pointers in Tier A.
 * Degrades cleanly to zero displacement in Tier B/C or on touch screens.
 */
export function MagneticButton({
  href,
  transitionLabel,
  external = false,
  onClick,
  type = 'button',
  disabled = false,
  shape = 'pill',
  variant = 'primary',
  className,
  children,
}: MagneticButtonProps) {
  const { tier, reduced } = useMotion();
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (tier !== 'A' || reduced || disabled) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const el = wrapperRef.current;
    const inner = innerRef.current;
    if (!el) return;

    let cancelled = false;
    let cleanupListeners: (() => void) | null = null;

    void loadGsap().then((gsap) => {
      if (cancelled || !wrapperRef.current) return;
      const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
      const innerXTo = inner
        ? gsap.quickTo(inner, 'x', { duration: 0.35, ease: 'power3.out' })
        : null;
      const innerYTo = inner
        ? gsap.quickTo(inner, 'y', { duration: 0.35, ease: 'power3.out' })
        : null;

      const onPointerMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = e.clientX - centerX;
        const dy = e.clientY - centerY;
        const dist = Math.hypot(dx, dy);

        if (dist <= MAGNETIC_RADIUS_PX + Math.max(rect.width, rect.height) * 0.4) {
          xTo(dx * OUTER_STRENGTH);
          yTo(dy * OUTER_STRENGTH);
          innerXTo?.(dx * INNER_STRENGTH);
          innerYTo?.(dy * INNER_STRENGTH);
        } else {
          xTo(0);
          yTo(0);
          innerXTo?.(0);
          innerYTo?.(0);
        }
      };

      const reset = () => {
        xTo(0);
        yTo(0);
        innerXTo?.(0);
        innerYTo?.(0);
      };

      el.addEventListener('pointermove', onPointerMove, { passive: true });
      el.addEventListener('pointerleave', reset);
      el.addEventListener('focusout', reset);

      cleanupListeners = () => {
        el.removeEventListener('pointermove', onPointerMove);
        el.removeEventListener('pointerleave', reset);
        el.removeEventListener('focusout', reset);
        gsap.set(el, { clearProps: 'transform' });
        if (inner) gsap.set(inner, { clearProps: 'transform' });
      };
    });

    return () => {
      cancelled = true;
      cleanupListeners?.();
    };
  }, [disabled, reduced, tier]);

  const shapeStyles =
    shape === 'orb'
      ? 'inline-flex h-36 w-36 sm:h-44 sm:w-44 shrink-0 cursor-pointer items-center justify-center rounded-full text-center text-[0.95rem] font-medium tracking-[-0.01em]'
      : 'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-7 py-3.5 text-[0.95rem] font-normal tracking-[-0.01em]';

  const variantStyles: Record<NonNullable<MagneticButtonProps['variant']>, string> = {
    primary:
      'liquid-btn border border-[var(--c-dark-bg)] bg-[var(--c-dark-bg)] text-[var(--c-dark-text)]',
    obsidian:
      'liquid-btn border border-white/20 bg-[var(--c-dark-surface-1)] text-[var(--c-dark-text)]',
    accent:
      'liquid-btn border border-accent bg-accent text-accent-ink [--liquid-fill:#f5f4f0] [--liquid-hover-ink:#141517]',
    secondary: 'liquid-btn border border-line bg-transparent text-text',
  };

  const innerContent = (
    <span ref={innerRef} className="relative z-10 inline-flex items-center justify-center gap-2.5">
      {children}
    </span>
  );

  const combined = cn(
    shapeStyles,
    variantStyles[variant],
    disabled && 'pointer-events-none opacity-60',
    className,
  );

  return (
    <span ref={wrapperRef} className="inline-block">
      {href ? (
        external ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className={combined}>
            {innerContent}
          </a>
        ) : (
          <TransitionLink href={href} transitionLabel={transitionLabel} className={combined}>
            {innerContent}
          </TransitionLink>
        )
      ) : (
        <button type={type} disabled={disabled} onClick={onClick} className={combined}>
          {innerContent}
        </button>
      )}
    </span>
  );
}
