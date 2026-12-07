'use client';

import { usePathname } from 'next/navigation';

/**
 * Renders the Warm Gallery Alabaster curved dome transitioning into the Deep Obsidian footer.
 * Automatically omitted on dark-canvas routes such as `/contact`.
 */
export function FooterCurve() {
  const pathname = usePathname();
  if (pathname === '/contact') {
    return null;
  }

  return (
    <div aria-hidden="true" className="footer-curve-shell">
      <div className="footer-curve-dome" />
    </div>
  );
}
