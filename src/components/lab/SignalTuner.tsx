'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '@/components/ui/Icon';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { SignalField } from '@/components/webgl/SignalField';
import {
  DEFAULT_SIGNAL_FIELD_CONFIG,
  type SignalFieldConfig,
} from '@/components/webgl/webgl-utils';

interface SliderSpec {
  key: keyof SignalFieldConfig;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
}

const SLIDERS: readonly SliderSpec[] = [
  { key: 'density', label: 'Grid spacing', min: 10, max: 28, step: 1, unit: 'px' },
  { key: 'noise', label: 'Noise drift', min: 0, max: 1, step: 0.02, unit: '' },
  { key: 'force', label: 'Pointer force', min: 0, max: 1.4, step: 0.05, unit: '' },
  { key: 'speed', label: 'Pulse speed', min: 0, max: 2.5, step: 0.05, unit: 'x' },
] as const;

/**
 * Lab L2 — Signal Field Tuner (§6.6).
 * Drives the live WebGL2 SignalField shader via accessible range inputs and exports reproducible JSON config.
 */
export function SignalTuner() {
  const [config, setConfig] = useState<SignalFieldConfig>(DEFAULT_SIGNAL_FIELD_CONFIG);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [announcement, setAnnouncement] = useState('');
  const lastMsgRef = useRef('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const announce = (msg: string) => {
    const next = msg === lastMsgRef.current ? `${msg}\u00A0` : msg;
    lastMsgRef.current = next;
    setAnnouncement(next);
  };

  const handleCopyConfig = async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const payload = JSON.stringify(config, null, 2);

    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(payload);
      setCopyState('copied');
      announce('Copied shader JSON configuration');
    } catch {
      setCopyState('failed');
      announce('Copy failed');
    }

    timerRef.current = setTimeout(() => {
      setCopyState('idle');
      setAnnouncement('');
    }, 2400);
  };

  return (
    <div className="space-y-5">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--r-sm)] border border-line bg-bg">
        <ErrorBoundary
          fallback={
            <div className="signal-grid-bg flex h-full w-full items-center justify-center p-6 text-center font-mono text-xs text-text-dim">
              WebGL2 unavailable — rendering static CSS dot-grid fallback.
            </div>
          }
        >
          <SignalField config={config} interactiveInTuner className="pointer-events-auto" />
        </ErrorBoundary>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {SLIDERS.map((slider) => {
          const val = config[slider.key];
          const progressPct = ((val - slider.min) / (slider.max - slider.min)) * 100;
          const inputId = `tuner-slider-${slider.key}`;

          return (
            <div key={slider.key} className="rounded-[var(--r-sm)] border border-line bg-bg p-3.5">
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <label htmlFor={inputId} className="text-text">
                  {slider.label}
                </label>
                <output htmlFor={inputId} className="text-accent tabular-nums">
                  {slider.step < 1 ? val.toFixed(2) : val}
                  {slider.unit}
                </output>
              </div>
              <input
                id={inputId}
                type="range"
                min={slider.min}
                max={slider.max}
                step={slider.step}
                value={val}
                onChange={(e) => {
                  const nextVal = Number(e.target.value);
                  setConfig((prev) => ({ ...prev, [slider.key]: nextVal }));
                }}
                style={{ '--slider-progress': `${progressPct.toFixed(1)}%` } as CSSProperties}
                className="signal-slider mt-1"
              />
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => {
            setConfig(DEFAULT_SIGNAL_FIELD_CONFIG);
            announce('Reset shader parameters to defaults');
          }}
          className="inline-flex min-h-10 items-center rounded-full border border-line bg-bg px-4 py-1.5 font-mono text-xs text-text-dim transition-colors hover:border-accent/60 hover:text-text"
        >
          Reset defaults
        </button>

        {/* Sibling live region pattern per MWG copy-button guide */}
        <span className="inline-flex items-center gap-3">
          <button
            type="button"
            onClick={handleCopyConfig}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-accent px-4 py-1.5 font-mono text-xs font-medium text-accent-ink transition-transform hover:scale-[1.02]"
          >
            <Icon name={copyState === 'copied' ? 'check' : 'copy'} size={14} />
            <span>{copyState === 'copied' ? 'Copied JSON' : 'Copy config'}</span>
          </button>
          <span
            role="status"
            aria-live="polite"
            className={
              copyState === 'copied'
                ? 'font-mono text-xs text-accent'
                : copyState === 'failed'
                  ? 'font-mono text-xs text-danger'
                  : 'visually-hidden'
            }
          >
            {announcement}
          </span>
        </span>
      </div>
    </div>
  );
}
