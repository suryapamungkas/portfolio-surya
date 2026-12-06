import type { Project, ProjectType } from '@/content/schemas';

export type WorkFilterValue = 'all' | ProjectType;

export interface FilterChip {
  value: WorkFilterValue;
  label: string;
  count: number;
}

const TYPE_LABELS: Record<ProjectType, string> = {
  product: 'Product',
  client: 'Client',
  research: 'Research',
  experiment: 'Experiment',
};

const TYPE_ORDER: ProjectType[] = ['product', 'client', 'research', 'experiment'];

/**
 * Derives filter chips with exact counts from project data (omitting unused types).
 */
export function buildFilterChips(items: readonly Project[]): FilterChip[] {
  const counts = new Map<ProjectType, number>();
  for (const item of items) {
    counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
  }

  const chips: FilterChip[] = [{ value: 'all', label: 'All', count: items.length }];
  for (const type of TYPE_ORDER) {
    const count = counts.get(type) ?? 0;
    if (count > 0) {
      chips.push({ value: type, label: TYPE_LABELS[type], count });
    }
  }
  return chips;
}

/**
 * Normalizes a query param into a valid active filter value, defaulting to 'all'.
 */
export function normalizeWorkFilter(
  raw: string | null | undefined,
  availableChips: readonly FilterChip[],
): WorkFilterValue {
  if (!raw) return 'all';
  const candidate = raw.toLowerCase().trim() as WorkFilterValue;
  return availableChips.some((c) => c.value === candidate) ? candidate : 'all';
}

/**
 * Returns projects matching the active filter while preserving sorted order.
 */
export function filterProjects(
  items: readonly Project[],
  activeFilter: WorkFilterValue,
): Project[] {
  const ordered = [...items].sort((a, b) => a.order - b.order);
  if (activeFilter === 'all') return ordered;
  return ordered.filter((p) => p.type === activeFilter);
}
