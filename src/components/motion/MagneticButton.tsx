'use client';

import type { ReactNode } from 'react';
import { useMagnetic } from '@/lib/motion/useMagnetic';
import { cn } from '@/lib/utils/cn';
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

/**
 * Semantic link or button with double-layer magnetic gravity (static hitbox + outer body +
 * inner label parallax), elastic spring wobble on pointer leave, and CSS liquid-fill hover wave.
 * Active in Tier A and Tier B on fine pointers; degrades cleanly in Tier C and on touch screens.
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
  const isOrb = shape === 'orb';
  const { hitRef, outerRef, innerRef } = useMagnetic({
    disabled,
    outerStrength: isOrb ? 0.38 : 0.3,
    innerStrength: isOrb ? 0.22 : 0.16,
    maxOuterPx: isOrb ? 42 : 24,
    maxInnerPx: isOrb ? 22 : 12,
    activeDuration: 0.32,
    returnDuration: isOrb ? 1.05 : 0.95,
    returnElastic: isOrb ? 'elastic.out(1, 0.30)' : 'elastic.out(1, 0.34)',
    innerReturnElastic: isOrb ? 'elastic.out(1, 0.26)' : 'elastic.out(1, 0.30)',
  });

  const shapeStyles = isOrb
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
    <span ref={hitRef} className="inline-block">
      <span ref={outerRef} data-magnetic-outer="" className="inline-block will-change-transform">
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
    </span>
  );
}
