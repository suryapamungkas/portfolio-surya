'use client';

import type { FilterChip, WorkFilterValue } from '@/lib/work/filter';
import { cn } from '@/lib/utils/cn';

interface ProjectFilterProps {
  chips: readonly FilterChip[];
  value: WorkFilterValue;
  onChange: (next: WorkFilterValue) => void;
}

/**
 * Accessible liquid-fill filter pill bar with superscript item counts and aria-pressed state.
 */
export function ProjectFilter({ chips, value, onChange }: ProjectFilterProps) {
  return (
    <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2.5">
      {chips.map((chip) => {
        const active = chip.value === value;
        return (
          <button
            key={chip.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(chip.value)}
            className={cn(
              'liquid-btn inline-flex min-h-12 cursor-pointer items-center gap-1 rounded-full border px-6 py-2.5 text-sm font-normal tracking-[-0.01em] transition-colors',
              active
                ? 'border-[var(--c-dark-bg)] bg-[var(--c-dark-bg)] text-[var(--c-dark-text)]'
                : 'border-line bg-transparent text-text',
            )}
          >
            <span>{chip.label}</span>
            <sup
              className={cn(
                'ml-0.5 font-mono text-[0.7rem] tabular-nums',
                active ? 'text-accent' : 'text-text-dim',
              )}
            >
              {chip.count}
            </sup>
          </button>
        );
      })}
    </div>
  );
}
