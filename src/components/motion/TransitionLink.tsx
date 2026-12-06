'use client';

import Link from 'next/link';
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { usePageTransition } from './TransitionProvider';

export interface TransitionLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
  transitionLabel?: string;
  prefetch?: boolean;
  children: ReactNode;
}

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function isInternalRouteHref(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//') && !href.endsWith('.pdf');
}

/**
 * Progressive-enhancement internal route link driving TransitionProvider's Signal Wipe.
 * Falls back cleanly to standard Link / native anchor behavior when modifiers, downloads,
 * or non-JS browsing are used.
 */
export function TransitionLink({
  href,
  transitionLabel,
  prefetch = true,
  onClick,
  onMouseEnter,
  onFocus,
  target,
  download,
  children,
  ...rest
}: TransitionLinkProps) {
  const transition = usePageTransition();

  const handleMouseEnter = (e: MouseEvent<HTMLAnchorElement>) => {
    onMouseEnter?.(e);
    if (prefetch && transition && isInternalRouteHref(href)) {
      transition.prefetch(href);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLAnchorElement>) => {
    onFocus?.(e);
    if (prefetch && transition && isInternalRouteHref(href)) {
      transition.prefetch(href);
    }
  };

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (!transition) return;
    if (!isPlainLeftClick(e)) return;
    if (target && target !== '_self') return;
    if (download !== undefined) return;
    if (!isInternalRouteHref(href)) return;
    if (href.startsWith('/#')) return;

    e.preventDefault();
    transition.navigate(href, transitionLabel);
  };

  return (
    <Link
      href={href}
      prefetch={prefetch}
      target={target}
      download={download}
      onMouseEnter={handleMouseEnter}
      onFocus={handleFocus}
      onClick={handleClick}
      {...rest}
    >
      {children}
    </Link>
  );
}
