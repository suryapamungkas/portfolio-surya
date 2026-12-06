'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { cn } from '@/lib/utils/cn';
import type { SignalFieldProps } from './SignalField';

const DynamicSignalField = dynamic(() => import('./SignalField').then((mod) => mod.SignalField), {
  ssr: false,
});

/**
 * Defers WebGL2 SignalField chunk loading until browser idle after hero paint (§7.6, §9.2)
 * and isolates any WebGL error inside an ErrorBoundary (M15).
 */
export function SignalFieldLazy(props: SignalFieldProps) {
  const [idleReady, setIdleReady] = useState(false);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => setIdleReady(true), { timeout: 600 });
      return () => {
        win.cancelIdleCallback?.(id);
      };
    }

    const timer = setTimeout(() => setIdleReady(true), 120);
    return () => clearTimeout(timer);
  }, []);

  const fallback = (
    <div
      aria-hidden="true"
      data-signal-field="fallback"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', props.className)}
    >
      <div className="signal-grid-bg signal-grid-drift absolute inset-0" />
    </div>
  );

  return (
    <ErrorBoundary fallback={fallback}>
      {idleReady ? <DynamicSignalField {...props} /> : fallback}
    </ErrorBoundary>
  );
}
