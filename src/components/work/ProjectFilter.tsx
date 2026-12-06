'use client';

import type { FilterChip, WorkFilterValue } from '@/lib/work/filter';
import { cn } from '@/lib/utils/cn';

interface ProjectFilterProps {
  chips: readonly FilterChip[];
  value: WorkFilterValue;
  onChange: (next: WorkFilterValue) => void;
}

/**
 * Accessible filter chip bar using aria-pressed toggle buttons with item counts.
 */
export function ProjectFilter({ chips, value, onChange }: ProjectFilterProps) {
  return (
    <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
      {chips.map((chip) => {
        const active = chip.value === value;
        return (
          <button
            key={chip.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(chip.value)}
            className={cn(
              'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs tracking-[0.02em] transition-colors',
              active
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-line bg-surface-1 text-text-dim hover:border-text/40 hover:text-text',
            )}
          >
            <span>{chip.label}</span>
            <span className={cn('tabular-nums', active ? 'text-accent-ink/80' : 'text-text-dim')}>
              ({chip.count})
            </span>
          </button>
        );
      })}
    </div>
  );
}
