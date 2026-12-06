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
 * Defers WebGL2 SignalField chunk loading until window load + browser idle (§7.6, §9.2)
 * so hero LCP & hydration face zero GPU/main-thread contention, wrapped in ErrorBoundary (M15).
 */
export function SignalFieldLazy(props: SignalFieldProps) {
  const [idleReady, setIdleReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let idleId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const scheduleIdle = () => {
      if (cancelled) return;
      if (typeof win.requestIdleCallback === 'function') {
        idleId = win.requestIdleCallback(
          () => {
            if (!cancelled) setIdleReady(true);
          },
          { timeout: 1200 },
        );
      } else {
        timerId = setTimeout(() => {
          if (!cancelled) setIdleReady(true);
        }, 350);
      }
    };

    if (document.readyState === 'complete') {
      scheduleIdle();
    } else {
      window.addEventListener('load', scheduleIdle, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', scheduleIdle);
      if (idleId !== null) win.cancelIdleCallback?.(idleId);
      if (timerId !== null) clearTimeout(timerId);
    };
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
