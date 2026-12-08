'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { useMagnetic } from '@/lib/motion/useMagnetic';

interface FloatingMenuOrbProps {
  menuOpen: boolean;
  onToggleMenu: () => void;
}

/**
 * Floating circular menu orb that springs into the top-right corner once the user
 * scrolls past the top navigation bar. Features double-layer elastic magnetic pull
 * on fine pointers (Tier A & B) and a liquid-fill hover transition.
 */
export function FloatingMenuOrb({ menuOpen, onToggleMenu }: FloatingMenuOrbProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const visible = scrolled && !menuOpen;

  const { hitRef, outerRef, innerRef } = useMagnetic<
    HTMLDivElement,
    HTMLSpanElement,
    HTMLSpanElement
  >({
    disabled: !visible,
    outerStrength: 0.34,
    innerStrength: 0.2,
    maxOuterPx: 22,
    maxInnerPx: 11,
    activeDuration: 0.3,
    returnDuration: 1.0,
    returnElastic: 'elastic.out(1, 0.32)',
    innerReturnElastic: 'elastic.out(1, 0.28)',
  });

  return (
    <div
      ref={hitRef}
      className={cn(
        'fixed top-5 right-5 z-[var(--z-menu)] sm:top-6 sm:right-6',
        !visible && 'pointer-events-none',
      )}
    >
      <span ref={outerRef} data-magnetic-outer="" className="inline-block will-change-transform">
        <button
          type="button"
          onClick={onToggleMenu}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="site-menu-dialog"
          aria-hidden={!visible}
          tabIndex={visible ? 0 : -1}
          data-visible={visible ? 'true' : 'false'}
          data-surface="dark"
          className={cn(
            'floating-orb-trigger liquid-btn flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[var(--c-dark-bg)] text-[var(--c-dark-text)] shadow-[0_14px_34px_rgb(0_0_0/0.32)] sm:h-[72px] sm:w-[72px]',
            menuOpen && 'border-accent bg-accent text-accent-ink',
          )}
        >
          <span
            ref={innerRef}
            className="relative z-10 flex h-5 w-6 flex-col items-center justify-center"
            aria-hidden="true"
          >
            <span
              className={cn(
                'block h-[1.5px] w-6 rounded-full bg-current transition-transform duration-300 ease-[var(--ease-out-expo)]',
                menuOpen ? 'translate-y-[0.75px] rotate-45' : '-translate-y-1',
              )}
            />
            <span
              className={cn(
                'block h-[1.5px] w-6 rounded-full bg-current transition-transform duration-300 ease-[var(--ease-out-expo)]',
                menuOpen ? '-translate-y-[0.75px] -rotate-45' : 'translate-y-1',
              )}
            />
          </span>
        </button>
      </span>
    </div>
  );
}
