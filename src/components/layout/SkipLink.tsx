'use client';

import { useSmoothScroll } from '@/components/motion/SmoothScroll';

/**
 * First focusable element on every page, jumping keyboard users straight to main content
 * while cooperating with Lenis smooth scroll.
 */
export function SkipLink() {
  const { scrollTo } = useSmoothScroll();

  return (
    <a
      href="#main"
      onClick={(e) => {
        const main = document.getElementById('main');
        if (!main) return;
        e.preventDefault();
        scrollTo(0, { immediate: true });
        main.focus({ preventScroll: true });
      }}
      className="visually-hidden fixed top-4 left-4 z-[200] inline-flex min-h-11 items-center rounded-sm bg-accent px-4 py-2 font-mono text-sm font-medium text-accent-ink shadow-lg"
    >
      Skip to content
    </a>
  );
}
