'use client';

import dynamic from 'next/dynamic';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

const DynamicScrollThread = dynamic(
  () => import('./ScrollThread').then((mod) => mod.ScrollThread),
  { ssr: false },
);

/**
 * Lazy-loads ScrollThread on the client inside an ErrorBoundary so SSR HTML stays lean.
 */
export function ScrollThreadLazy() {
  return (
    <ErrorBoundary fallback={null}>
      <DynamicScrollThread />
    </ErrorBoundary>
  );
}
