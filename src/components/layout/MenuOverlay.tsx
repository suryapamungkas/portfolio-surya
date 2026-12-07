'use client';

import { useCallback, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { siteConfig } from '@/content/site.config';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import { cn } from '@/lib/utils/cn';
import { Icon } from '@/components/ui/Icon';
import { useMotion } from '@/components/motion/MotionProvider';
import { useSmoothScroll } from '@/components/motion/SmoothScroll';
import { TransitionLink } from '@/components/motion/TransitionLink';

const MENU_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/work', label: 'Work' },
  { href: '/about', label: 'About' },
  { href: '/lab', label: 'Lab' },
  { href: '/contact', label: 'Contact' },
] as const;

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  onOpenPalette?: () => void;
}

/**
 * Right-anchored curved Navigation Drawer built on native <dialog> + showModal()
 * (MWG navigation-drawer guide: height 100svh, no closedby="any" on full-viewport
 * slide drawers, light-dismiss via sheetRef.contains(), cancel interception for exit).
 */
export function MenuOverlay({ open, onClose, onOpenPalette }: MenuOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const curveRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const closingRef = useRef(false);
  const pathname = usePathname();
  const { tier, reduced } = useMotion();
  const { stop, start } = useSmoothScroll();

  const finishClose = useCallback(() => {
    const dialog = dialogRef.current;
    closingRef.current = false;
    if (dialog?.open) {
      dialog.close();
    }
    start();
    onClose();
  }, [onClose, start]);

  const animateClose = useCallback(() => {
    const dialog = dialogRef.current;
    const sheet = sheetRef.current;
    const curve = curveRef.current;

    if (!dialog || !dialog.open || closingRef.current) return;
    closingRef.current = true;

    if (!sheet || tier === 'C' || reduced) {
      finishClose();
      return;
    }

    const tl = gsap.timeline({ onComplete: finishClose });
    if (curve && tier === 'A') {
      tl.fromTo(
        curve,
        { scaleX: 0.05 },
        { scaleX: 1, duration: 0.36, ease: MOTION_EASES.inOutQuart },
        0,
      );
    }
    tl.to(
      sheet,
      {
        xPercent: 112,
        duration: tier === 'B' ? 0.24 : 0.44,
        ease: MOTION_EASES.inOutQuart,
      },
      0,
    );
  }, [finishClose, reduced, tier]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const sheet = sheetRef.current;
    const curve = curveRef.current;
    if (!dialog) return;

    if (open) {
      closingRef.current = false;
      if (!dialog.open) {
        dialog.showModal();
      }
      stop();

      if (sheet && tier !== 'C' && !reduced) {
        gsap.set(sheet, { xPercent: 112 });
        if (curve && tier === 'A') {
          gsap.set(curve, { scaleX: 1 });
        }

        const tl = gsap.timeline();
        tl.to(
          sheet,
          {
            xPercent: 0,
            duration: tier === 'B' ? 0.28 : 0.58,
            ease: MOTION_EASES.inOutQuart,
            clearProps: 'transform',
          },
          0,
        );

        if (curve && tier === 'A') {
          tl.to(
            curve,
            {
              scaleX: 0.04,
              duration: 0.56,
              ease: MOTION_EASES.inOutQuart,
            },
            0.04,
          );
        }

        if (listRef.current) {
          const items = listRef.current.querySelectorAll('[data-menu-item]');
          tl.fromTo(
            items,
            { opacity: 0, x: tier === 'B' ? 14 : 36 },
            {
              opacity: 1,
              x: 0,
              stagger: 0.045,
              duration: tier === 'B' ? MOTION_DURATIONS.fast : MOTION_DURATIONS.base,
              ease: MOTION_EASES.outExpo,
              clearProps: 'transform,opacity',
            },
            0.1,
          );
        }
      } else if (sheet) {
        gsap.set(sheet, { xPercent: 0, clearProps: 'transform' });
      }
    } else if (dialog.open) {
      animateClose();
    }

    return () => {
      start();
    };
  }, [animateClose, open, reduced, start, stop, tier]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      animateClose();
    };

    const handleNativeClose = () => {
      dialog.returnValue = '';
      closingRef.current = false;
      start();
      onClose();
    };

    const handleBackdropClick = (e: MouseEvent) => {
      if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
        animateClose();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleNativeClose);
    dialog.addEventListener('click', handleBackdropClick);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleNativeClose);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [animateClose, onClose, start]);

  return (
    <dialog
      ref={dialogRef}
      id="site-menu-dialog"
      aria-labelledby="site-menu-title"
      className="fixed inset-0 m-0 h-[100svh] max-h-none w-screen max-w-none overflow-hidden border-0 bg-transparent p-0 backdrop:bg-black/55 backdrop:backdrop-blur-[2px] open:flex"
    >
      <div
        ref={sheetRef}
        data-surface="dark"
        className="relative ml-auto flex h-[100svh] w-full max-w-[33rem] flex-col justify-between bg-[var(--c-dark-bg)] px-8 py-8 text-[var(--c-dark-text)] shadow-[-24px_0_64px_rgb(0_0_0/0.45)] sm:px-14 sm:py-12"
      >
        {/* Curved elastic left edge (compositor-only scaleX) */}
        <div
          ref={curveRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-[-10%] -left-14 hidden w-28 origin-right rounded-l-[50%] border-l-2 border-accent/80 bg-[var(--c-dark-bg)] sm:block"
        />

        <div className="flex items-center justify-between border-b border-white/15 pb-5">
          <p
            id="site-menu-title"
            className="font-mono text-[0.7rem] tracking-[0.12em] text-[var(--c-dark-dim)] uppercase"
          >
            Navigation
          </p>
          <button
            type="button"
            autoFocus
            onClick={animateClose}
            aria-label="Close navigation menu"
            className="liquid-btn inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-accent bg-accent text-accent-ink"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <ul ref={listRef} role="list" className="my-auto space-y-2 py-8">
          {MENU_LINKS.map((item) => {
            const active =
              item.href === '/work'
                ? pathname === '/work' || pathname.startsWith('/work/')
                : pathname === item.href;
            return (
              <li key={item.href} data-menu-item>
                <TransitionLink
                  href={item.href}
                  transitionLabel={item.label}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => finishClose()}
                  className={cn(
                    'group relative flex items-center gap-4 py-1.5 font-sans text-4xl font-normal tracking-[-0.025em] leading-[1.12] transition-colors sm:text-[3.4rem]',
                    active
                      ? 'text-accent'
                      : 'text-[var(--c-dark-text)] hover:text-accent focus-visible:text-accent',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-2.5 w-2.5 shrink-0 rounded-full bg-accent transition-transform duration-300 ease-[var(--ease-out-expo)]',
                      active
                        ? 'scale-100'
                        : 'scale-0 group-hover:scale-100 group-focus-visible:scale-100',
                    )}
                  />
                  <span>{item.label}</span>
                </TransitionLink>
              </li>
            );
          })}
        </ul>

        <div className="space-y-5 border-t border-white/15 pt-6">
          {onOpenPalette ? (
            <button
              type="button"
              onClick={() => {
                finishClose();
                requestAnimationFrame(() => onOpenPalette());
              }}
              className="inline-flex min-h-11 w-full items-center justify-between rounded-full border border-white/15 bg-white/5 px-5 py-2.5 font-mono text-xs text-[var(--c-dark-text)] transition-colors hover:border-accent hover:text-accent"
            >
              <span>Quick jump &amp; search</span>
              <span className="inline-flex items-center gap-1 text-[var(--c-dark-dim)]">
                <Icon name="command" size={13} />K
              </span>
            </button>
          ) : null}

          <div className="space-y-2.5">
            <p className="font-mono text-[0.7rem] tracking-[0.12em] text-[var(--c-dark-dim)] uppercase">
              Socials
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-[var(--c-dark-text)]">
              <div className="flex gap-5">
                {siteConfig.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel={s.rel}
                    className="underline decoration-white/25 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
              <span className="font-mono text-xs text-[var(--c-dark-dim)]">Surabaya · WIB</span>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
