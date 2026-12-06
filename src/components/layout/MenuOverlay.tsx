'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { siteConfig } from '@/content/site.config';
import { ensureGsapRegistered, gsap, useGSAP } from '@/lib/motion/gsap';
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
}

/**
 * Full-screen mobile navigation modal built on native <dialog> + showModal() (MWG dialog guide).
 * Relies on native top-layer inertness, Esc dismissal, and focus restoration without role/aria-modal duplication.
 */
export function MenuOverlay({ open, onClose }: MenuOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const pathname = usePathname();
  const { tier, reduced } = useMotion();
  const { stop, start } = useSmoothScroll();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      stop();
    } else {
      if (dialog.open) {
        dialog.close();
      }
      start();
    }

    return () => {
      start();
    };
  }, [open, start, stop]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleNativeClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    dialog.addEventListener('close', handleNativeClose);

    // Light-dismiss fallback where HTMLDialogElement.closedBy is unsupported (MWG dialog guide)
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    const supportsClosedBy =
      typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

    if (!supportsClosedBy) {
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleNativeClose);
      if (!supportsClosedBy) {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      }
    };
  }, [onClose]);

  useGSAP(
    () => {
      if (!open || !listRef.current) return;
      ensureGsapRegistered();

      const items = listRef.current.querySelectorAll('[data-menu-item]');
      if (tier === 'C' || reduced) {
        gsap.set(items, { clearProps: 'all', opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        items,
        { opacity: 0, yPercent: tier === 'B' ? 15 : 45 },
        {
          opacity: 1,
          yPercent: 0,
          stagger: 0.06,
          duration: tier === 'B' ? MOTION_DURATIONS.fast : MOTION_DURATIONS.base,
          ease: MOTION_EASES.outExpo,
          clearProps: 'transform,opacity',
        },
      );
    },
    { scope: listRef, dependencies: [open, tier, reduced], revertOnUpdate: true },
  );

  const extraDialogAttrs: Record<string, string> = { closedby: 'any' };

  return (
    <dialog
      ref={dialogRef}
      id="site-menu-dialog"
      aria-labelledby="site-menu-title"
      {...extraDialogAttrs}
      className="m-0 h-dvh max-h-none w-dvw max-w-none flex-col justify-between border-0 bg-bg p-6 text-text backdrop:bg-black/80 open:flex sm:p-10"
    >
      <div className="flex items-center justify-between border-b border-line pb-4">
        <h1
          id="site-menu-title"
          className="font-mono text-xs tracking-[0.06em] text-accent uppercase"
        >
          Navigation
        </h1>
        <button
          type="button"
          autoFocus
          onClick={() => dialogRef.current?.close()}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface-1 px-4 py-2 font-mono text-xs text-text hover:border-accent/60"
        >
          <Icon name="close" size={15} />
          <span>Close</span>
        </button>
      </div>

      <ul ref={listRef} role="list" className="my-auto space-y-3 py-8">
        {MENU_LINKS.map((item, idx) => {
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
                onClick={() => dialogRef.current?.close()}
                className={cn(
                  'flex items-baseline gap-4 py-2 font-display text-5xl leading-none transition-colors sm:text-6xl',
                  active ? 'text-accent italic' : 'text-text hover:text-accent',
                )}
              >
                <span className="font-mono text-xs text-text-dim not-italic tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{item.label}</span>
              </TransitionLink>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4 font-mono text-xs text-text-dim">
        <span>{siteConfig.name}</span>
        <div className="flex gap-4">
          {siteConfig.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel={s.rel}
              className="underline decoration-line underline-offset-4 hover:text-accent"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </dialog>
  );
}
