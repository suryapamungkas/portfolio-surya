'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { useMotion } from '@/components/motion/MotionProvider';

interface FloatingMenuOrbProps {
  menuOpen: boolean;
  onToggleMenu: () => void;
}

/**
 * Floating circular menu orb that springs into the top-right corner once the user
 * scrolls past the top navigation bar (or while the side drawer is open).
 * Features a subtle magnetic pull on fine pointers and liquid-fill hover transition.
 */
export function FloatingMenuOrb({ menuOpen, onToggleMenu }: FloatingMenuOrbProps) {
  const { tier, reduced } = useMotion();
  const [scrolled, setScrolled] = useState(false);
  const orbRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const visible = scrolled && !menuOpen;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (tier !== 'A' || reduced || e.pointerType === 'touch') return;
    const el = orbRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    el.style.translate = `${Math.max(-12, Math.min(12, dx))}px ${Math.max(-12, Math.min(12, dy))}px`;
  };

  const handlePointerLeave = () => {
    if (orbRef.current) {
      orbRef.current.style.translate = '0px 0px';
    }
  };

  return (
    <button
      ref={orbRef}
      type="button"
      onClick={onToggleMenu}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
      aria-expanded={menuOpen}
      aria-controls="site-menu-dialog"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      data-visible={visible ? 'true' : 'false'}
      data-surface="dark"
      className={cn(
        'floating-orb-trigger liquid-btn fixed top-5 right-5 z-[var(--z-menu)] flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[var(--c-dark-bg)] text-[var(--c-dark-text)] shadow-[0_14px_34px_rgb(0_0_0/0.32)] transition-[translate] duration-300 ease-[var(--ease-out-expo)] sm:top-6 sm:right-6 sm:h-[72px] sm:w-[72px]',
        menuOpen && 'border-accent bg-accent text-accent-ink',
      )}
    >
      <span
        className="relative flex h-5 w-6 flex-col items-center justify-center"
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
  );
}
