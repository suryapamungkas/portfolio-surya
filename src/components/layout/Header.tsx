'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { useMagnetic } from '@/lib/motion/useMagnetic';
import { Icon } from '@/components/ui/Icon';
import { TransitionLink } from '@/components/motion/TransitionLink';

const NAV_ITEMS = [
  { href: '/work', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/lab', label: 'Lab' },
  { href: '/contact', label: 'Contact' },
] as const;

export interface HeaderBrandPortrait {
  src: string;
  width: number;
  height: number;
}

interface HeaderProps {
  brandName: string;
  brandPortrait: HeaderBrandPortrait;
  onOpenMenu?: () => void;
  onOpenPalette?: () => void;
  menuOpen?: boolean;
}

function MagneticNavItem({ children, className }: { children: ReactNode; className?: string }) {
  const { hitRef, outerRef } = useMagnetic({
    outerStrength: 0.24,
    innerStrength: 0,
    maxOuterPx: 14,
    activeDuration: 0.28,
    returnDuration: 0.9,
    returnElastic: 'elastic.out(1, 0.35)',
  });

  return (
    <span ref={hitRef} className={cn('inline-block', className)}>
      <span ref={outerRef} data-magnetic-outer="" className="inline-block will-change-transform">
        {children}
      </span>
    </span>
  );
}

/**
 * Editorial surface-adaptive header:
 * - Seamless dark atmospheric bar on `/` (Hero) and `/contact` (Obsidian canvas)
 * - Warm Gallery Alabaster bar on `/work`, `/about`, `/lab`, and case studies
 * Single semantic primary nav list (4 links preserved for no-JS & accessibility) with
 * subtle elastic magnetic pull on fine pointers.
 */
export function Header({
  brandName,
  brandPortrait,
  onOpenMenu,
  onOpenPalette,
  menuOpen = false,
}: HeaderProps) {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const isDarkContact = pathname === '/contact';
  const isDarkTop = isHome || isDarkContact;

  return (
    <header
      id="site-header"
      data-surface={isDarkTop ? 'dark' : undefined}
      data-has-menu={onOpenMenu ? 'true' : undefined}
      className={cn(
        'relative z-[var(--z-header)] w-full',
        isHome
          ? 'bg-[var(--c-dark-hero)] text-[var(--c-dark-text)]'
          : isDarkContact
            ? 'bg-[var(--c-dark-bg)] text-[var(--c-dark-text)]'
            : 'bg-[var(--c-light-bg)] text-[var(--c-light-text)]',
      )}
    >
      <div className="mx-auto flex max-w-[var(--container)] flex-wrap items-center justify-between gap-4 px-[var(--gutter)] py-6 sm:py-7">
        {/* Left signature mark: portrait avatar + rolling brand label */}
        <MagneticNavItem>
          <TransitionLink
            href="/"
            transitionLabel="Home"
            aria-label={`${brandName} — home`}
            className={cn(
              'group inline-flex min-h-11 items-center gap-2.5 text-[0.95rem] font-normal tracking-[-0.01em] transition-colors',
              isDarkTop ? 'text-[var(--c-dark-text)]' : 'text-[var(--c-light-text)]',
            )}
          >
            <span
              aria-hidden="true"
              className="relative inline-flex h-7 w-7 shrink-0 overflow-hidden rounded-full border border-current/25 bg-[var(--c-dark-surface-1)]"
            >
              <Image
                src={brandPortrait.src}
                alt=""
                width={brandPortrait.width}
                height={brandPortrait.height}
                sizes="28px"
                className="h-full w-full object-cover object-top transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-110"
              />
            </span>
            <span className="text-roll-wrap leading-snug">
              <span className="text-roll-track">
                <span>{brandName}</span>
                <span
                  className={cn(
                    'text-roll-clone whitespace-nowrap',
                    isDarkTop ? 'text-accent' : 'text-accent-deep',
                  )}
                  aria-hidden="true"
                >
                  Built by Surya
                </span>
              </span>
            </span>
          </TransitionLink>
        </MagneticNavItem>

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-6">
          <ul role="list" className="html-js-collapse flex flex-wrap items-center gap-1 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const isCurrent =
                item.href === '/work'
                  ? pathname === '/work' || pathname.startsWith('/work/')
                  : pathname === item.href;
              return (
                <li key={item.href}>
                  <MagneticNavItem>
                    <TransitionLink
                      href={item.href}
                      transitionLabel={item.label}
                      aria-current={isCurrent ? 'page' : undefined}
                      className={cn(
                        'group relative inline-flex min-h-11 items-center px-3 py-2 text-[0.95rem] font-normal tracking-[-0.01em] transition-colors',
                        isDarkTop
                          ? 'text-[var(--c-dark-text)]/90 hover:text-[var(--c-dark-text)]'
                          : 'text-[var(--c-light-text)]/85 hover:text-[var(--c-light-text)]',
                      )}
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'pointer-events-none absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full transition-transform duration-300 ease-[var(--ease-out-expo)]',
                          isDarkTop ? 'bg-accent' : 'bg-[var(--c-light-text)]',
                          isCurrent
                            ? 'scale-100'
                            : 'scale-0 group-hover:scale-100 group-focus-visible:scale-100',
                        )}
                      />
                    </TransitionLink>
                  </MagneticNavItem>
                </li>
              );
            })}
          </ul>

          {onOpenPalette ? (
            <MagneticNavItem className="hidden lg:inline-block">
              <button
                type="button"
                onClick={onOpenPalette}
                aria-label="Open command palette"
                className={cn(
                  'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors',
                  isDarkTop
                    ? 'border-white/20 bg-white/5 text-[var(--c-dark-text)] hover:border-accent hover:text-accent'
                    : 'border-[#141517]/20 bg-[#141517]/[0.04] text-[var(--c-light-text)] hover:border-[#141517] hover:bg-[#141517] hover:text-[#f5f4f0]',
                )}
              >
                <Icon name="command" size={13} />
                <span>K</span>
              </button>
            </MagneticNavItem>
          ) : null}

          {onOpenMenu ? (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-expanded={menuOpen}
              aria-controls="site-menu-dialog"
              className={cn(
                'inline-flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-[0.95rem] font-normal transition-colors lg:hidden',
                isDarkTop ? 'text-[var(--c-dark-text)]' : 'text-[var(--c-light-text)]',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  isDarkTop ? 'bg-accent' : 'bg-[var(--c-light-text)]',
                )}
              />
              <span>Menu</span>
            </button>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
