'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { siteConfig } from '@/content/site.config';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { TransitionProvider } from '@/components/motion/TransitionProvider';
import { Preloader } from '@/components/motion/Preloader';
import { SkipLink } from '@/components/layout/SkipLink';
import { Header } from '@/components/layout/Header';
import { FloatingMenuOrb } from '@/components/layout/FloatingMenuOrb';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import type { PaletteProjectEntry } from '@/components/cmdk/CommandPalette';

const DynamicMenuOverlay = dynamic(
  () => import('@/components/layout/MenuOverlay').then((mod) => mod.MenuOverlay),
  { ssr: false },
);

const DynamicCursor = dynamic(
  () => import('@/components/motion/Cursor').then((mod) => mod.Cursor),
  { ssr: false },
);

const DynamicCommandPalette = dynamic(
  () => import('@/components/cmdk/CommandPalette').then((mod) => mod.CommandPalette),
  { ssr: false },
);

interface SiteShellProps {
  children: ReactNode;
  footer: ReactNode;
  paletteProjects: readonly PaletteProjectEntry[];
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

/**
 * Composes global motion providers, curved preloader, adaptive header, floating scroll menu orb,
 * curved side navigation drawer, lazy custom cursor, lazy command palette, and server footer.
 */
export function SiteShell({ children, footer, paletteProjects }: SiteShellProps) {
  const [menuMounted, setMenuMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [finePointer, setFinePointer] = useState(false);
  const paletteTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      queueMicrotask(() => setFinePointer(true));
    }
  }, []);

  const handleOpenMenu = useCallback(() => {
    setMenuMounted(true);
    setMenuOpen(true);
  }, []);

  const handleCloseMenu = useCallback(() => setMenuOpen(false), []);

  const handleToggleMenu = useCallback(() => {
    setMenuMounted(true);
    setMenuOpen((prev) => !prev);
  }, []);

  const handleOpenPalette = useCallback(() => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      paletteTriggerRef.current = document.activeElement;
    }
    setPaletteMounted(true);
    setPaletteOpen(true);
  }, []);

  const handleClosePalette = useCallback((didNavigate?: boolean) => {
    setPaletteOpen(false);
    if (!didNavigate) {
      const trigger = paletteTriggerRef.current;
      requestAnimationFrame(() => {
        trigger?.focus();
      });
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (paletteOpen) {
          handleClosePalette(false);
        } else {
          handleOpenPalette();
        }
        return;
      }

      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !paletteOpen &&
        !menuOpen &&
        !isEditableElement(e.target)
      ) {
        e.preventDefault();
        handleOpenPalette();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClosePalette, handleOpenPalette, menuOpen, paletteOpen]);

  return (
    <MotionProvider>
      <SmoothScroll>
        <TransitionProvider>
          <Preloader greetings={siteConfig.greetings} />
          <SkipLink />
          <Header
            onOpenMenu={handleOpenMenu}
            onOpenPalette={handleOpenPalette}
            menuOpen={menuOpen}
          />
          <FloatingMenuOrb menuOpen={menuOpen} onToggleMenu={handleToggleMenu} />
          {menuMounted ? (
            <DynamicMenuOverlay
              open={menuOpen}
              onClose={handleCloseMenu}
              onOpenPalette={handleOpenPalette}
            />
          ) : null}
          <main id="main" tabIndex={-1} className="relative flex-1 outline-none">
            {children}
          </main>
          {footer}

          {finePointer ? (
            <ErrorBoundary fallback={null}>
              <DynamicCursor />
            </ErrorBoundary>
          ) : null}

          {paletteMounted ? (
            <ErrorBoundary fallback={null}>
              <DynamicCommandPalette
                open={paletteOpen}
                onClose={handleClosePalette}
                projects={paletteProjects}
              />
            </ErrorBoundary>
          ) : null}
        </TransitionProvider>
      </SmoothScroll>
    </MotionProvider>
  );
}
