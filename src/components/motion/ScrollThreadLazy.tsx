'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

const DynamicScrollThread = dynamic(
  () => import('./ScrollThread').then((mod) => mod.ScrollThread),
  { ssr: false },
);

/**
 * Lazy-loads ScrollThread + DrawSVGPlugin strictly on >= 1536px (2xl) viewports
 * where the decorative side thread is visible, avoiding wasted JS parse on laptop screens.
 */
export function ScrollThreadLazy() {
  const [isWide, setIsWide] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1536px)');
    const sync = () => setIsWide(mql.matches);
    sync();
    mql.addEventListener('change', sync);
    return () => mql.removeEventListener('change', sync);
  }, []);

  if (!isWide) {
    return null;
  }

  return (
    <ErrorBoundary fallback={null}>
      <DynamicScrollThread />
    </ErrorBoundary>
  );
}
