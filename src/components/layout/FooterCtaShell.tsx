'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Hides the top "Let's work together" footer CTA block on `/contact` where the user is
 * already filling out the inquiry form, while preserving the bottom telemetry & socials bar.
 */
export function FooterCtaShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === '/contact') {
    return null;
  }
  return <>{children}</>;
}
