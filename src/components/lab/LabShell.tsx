'use client';

import dynamic from 'next/dynamic';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { Skeleton } from '@/components/ui/Skeleton';

const DynamicDecisionBoundary = dynamic(
  () => import('./DecisionBoundary').then((mod) => mod.DecisionBoundary),
  {
    ssr: false,
    loading: () => <Skeleton aspect="16 / 10" lines={2} />,
  },
);

const DynamicSignalTuner = dynamic(() => import('./SignalTuner').then((mod) => mod.SignalTuner), {
  ssr: false,
  loading: () => <Skeleton aspect="16 / 10" lines={4} />,
});

interface LabShellProps {
  experimentId: string;
  controlsHint: string;
}

/**
 * Lazy-loads individual Lab experiments inside an ErrorBoundary with a layout-matched Skeleton.
 */
export function LabShell({ experimentId, controlsHint }: LabShellProps) {
  return (
    <ErrorBoundary
      fallback={
        <div className="signal-grid-bg flex aspect-[16/10] flex-col justify-between rounded-[var(--r-sm)] border border-line p-6 font-mono text-xs text-text-dim">
          <span className="text-danger">EXPERIMENT FALLBACK</span>
          <p>Interactive sandbox could not initialize in this environment. {controlsHint}</p>
        </div>
      }
    >
      {experimentId === 'decision-boundary' ? (
        <DynamicDecisionBoundary />
      ) : experimentId === 'signal-tuner' ? (
        <DynamicSignalTuner />
      ) : (
        <div className="signal-grid-bg flex aspect-[16/10] items-center justify-center rounded-[var(--r-sm)] border border-line p-6 font-mono text-xs text-text-dim">
          Experiment unavailable.
        </div>
      )}
    </ErrorBoundary>
  );
}
