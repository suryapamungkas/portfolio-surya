'use client';

import { useCallback, useState, type ReactNode } from 'react';
import { siteConfig } from '@/content/site.config';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { TransitionProvider } from '@/components/motion/TransitionProvider';
import { Preloader } from '@/components/motion/Preloader';
import { SkipLink } from '@/components/layout/SkipLink';
import { Header } from '@/components/layout/Header';
import { MenuOverlay } from '@/components/layout/MenuOverlay';

interface SiteShellProps {
  children: ReactNode;
  footer: ReactNode;
}

/**
 * Composes global motion providers, preloader, sticky header, mobile menu dialog, and server footer.
 */
export function SiteShell({ children, footer }: SiteShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleOpenMenu = useCallback(() => setMenuOpen(true), []);
  const handleCloseMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <MotionProvider>
      <SmoothScroll>
        <TransitionProvider>
          <Preloader greetings={siteConfig.greetings} />
          <SkipLink />
          <Header onOpenMenu={handleOpenMenu} menuOpen={menuOpen} />
          <MenuOverlay open={menuOpen} onClose={handleCloseMenu} />
          <main id="main" tabIndex={-1} className="relative flex-1 outline-none">
            {children}
          </main>
          {footer}
        </TransitionProvider>
      </SmoothScroll>
    </MotionProvider>
  );
}
