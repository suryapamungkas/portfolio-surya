'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { siteConfig } from '@/content/site.config';
import { Icon } from '@/components/ui/Icon';
import { useMotion } from '@/components/motion/MotionProvider';
import { TransitionLink } from '@/components/motion/TransitionLink';

const NAV_ITEMS = [
  { href: '/work', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/lab', label: 'Lab' },
  { href: '/contact', label: 'Contact' },
] as const;

interface HeaderProps {
  onOpenMenu?: () => void;
  onOpenPalette?: () => void;
  menuOpen?: boolean;
}

/**
 * Global sticky header with single semantic primary navigation list (no duplicate DOM nav trees)
 * and directional scroll hide/show via transform (A16).
 */
export function Header({ onOpenMenu, onOpenPalette, menuOpen = false }: HeaderProps) {
  const pathname = usePathname();
  const { tier, reduced } = useMotion();
  const headerRef = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (tier === 'C' || reduced) {
      return;
    }

    let lastY = window.scrollY;
    let focusInside = false;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;

      if (currentY <= 64 || focusInside || menuOpen) {
        setHidden(false);
        lastY = currentY;
        return;
      }

      if (Math.abs(delta) >= 8) {
        setHidden(delta > 0);
        lastY = currentY;
      }
    };

    const headerEl = headerRef.current;
    const onFocusIn = () => {
      focusInside = true;
      setHidden(false);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (headerEl && e.relatedTarget instanceof Node && headerEl.contains(e.relatedTarget)) {
        return;
      }
      focusInside = false;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    headerEl?.addEventListener('focusin', onFocusIn);
    headerEl?.addEventListener('focusout', onFocusOut);

    return () => {
      window.removeEventListener('scroll', onScroll);
      headerEl?.removeEventListener('focusin', onFocusIn);
      headerEl?.removeEventListener('focusout', onFocusOut);
    };
  }, [menuOpen, reduced, tier]);

  const shouldHide = hidden && tier !== 'C' && !reduced && !menuOpen;

  return (
    <header
      ref={headerRef}
      id="site-header"
      data-has-menu={onOpenMenu ? 'true' : undefined}
      className={cn(
        'sticky top-0 z-[var(--z-header)] border-b border-line bg-bg/90 backdrop-blur-sm transition-transform duration-300 ease-[var(--ease-out-expo)]',
        shouldHide ? '-translate-y-full' : 'translate-y-0',
      )}
    >
      <div className="mx-auto flex max-w-[var(--container)] flex-wrap items-center justify-between gap-4 px-[var(--gutter)] py-3.5">
        <TransitionLink
          href="/"
          transitionLabel="Home"
          aria-label={`${siteConfig.name} — home`}
          className="inline-flex min-h-11 items-center gap-3 font-mono text-sm tracking-[0.04em] text-text transition-colors hover:text-accent"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 64 64"
            aria-hidden="true"
            className="shrink-0 rounded-sm border border-line"
          >
            <rect width="64" height="64" fill="#0b0b0c" />
            <path
              d="M27.5 22.5c0-2.5-2.1-4.2-5.3-4.2-3.3 0-5.4 1.6-5.4 4.1 0 2.7 2.4 3.7 5.8 4.6 4.4 1.2 7.5 2.7 7.5 6.9 0 4.4-3.6 7.1-8.8 7.1-4.9 0-8.4-2.5-8.9-6.6h3.9c.4 2.2 2.2 3.4 5 3.4 3 0 4.9-1.4 4.9-3.6 0-2.4-1.9-3.3-5.6-4.3-4.4-1.2-7.6-2.8-7.6-7.2 0-4.3 3.5-7.1 8.8-7.1 4.9 0 8.1 2.5 8.5 6.9h-2.8Z"
              fill="#ece9e2"
            />
            <path
              d="M35.5 16.2h8.6c5.3 0 8.6 3 8.6 7.8s-3.3 7.8-8.6 7.8h-4.9v8.9h-3.7V16.2Zm3.7 12.4h4.6c3.2 0 5.1-1.6 5.1-4.6s-1.9-4.6-5.1-4.6h-4.6v9.2Z"
              fill="#ece9e2"
            />
            <circle cx="51" cy="46" r="4.5" fill="#c8ff4a" />
          </svg>
          <span className="hidden sm:inline">{siteConfig.name}</span>
        </TransitionLink>

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-4">
          <ul role="list" className="html-js-collapse flex flex-wrap items-center gap-1 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const isCurrent =
                item.href === '/work'
                  ? pathname === '/work' || pathname.startsWith('/work/')
                  : pathname === item.href;
              return (
                <li key={item.href}>
                  <TransitionLink
                    href={item.href}
                    transitionLabel={item.label}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 py-2 font-mono text-[length:var(--fs-mono)] tracking-[0.02em] transition-colors',
                      isCurrent
                        ? 'border border-accent/40 bg-surface-1 text-accent'
                        : 'text-text-dim hover:text-text',
                    )}
                  >
                    {isCurrent ? (
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                    ) : null}
                    <span className="text-roll-wrap">
                      <span className="text-roll-track">
                        <span>{item.label}</span>
                        <span className="text-roll-clone text-accent" aria-hidden="true">
                          {item.label}
                        </span>
                      </span>
                    </span>
                  </TransitionLink>
                </li>
              );
            })}
          </ul>

          {onOpenPalette ? (
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open command palette"
              className="hidden min-h-11 items-center gap-2 rounded-full border border-line bg-surface-1 px-3.5 py-2 font-mono text-xs text-text-dim transition-colors hover:border-accent/60 hover:text-text lg:inline-flex"
            >
              <Icon name="command" size={14} />
              <span>K</span>
            </button>
          ) : null}

          {onOpenMenu ? (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-expanded={menuOpen}
              aria-controls="site-menu-dialog"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface-1 px-4 py-2 font-mono text-xs tracking-[0.02em] text-text lg:hidden"
            >
              <Icon name="menu" size={15} />
              <span>Menu</span>
            </button>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
