import { describe, expect, it } from 'vitest';
import { projects } from '@/content/projects';
import { certifications } from '@/content/certifications';
import { experienceItems } from '@/content/experience';
import { CertificationSchema, ExperienceItemSchema, ProjectSchema } from '@/content/schemas';
import { computeTimeBridge, formatOffsetDifference, msUntilNextMinute } from '@/lib/utils/time';
import { buildFilterChips, filterProjects, normalizeWorkFilter } from '@/lib/work/filter';
import { classifyKnn, generateClusterSample } from '@/lib/lab/knn';
import { resolveTierFromCapabilities } from '@/lib/motion/tiers';
import {
  canStartTransition,
  createInitialTransitionState,
  formatDestinationLabel,
} from '@/lib/motion/transition-machine';

describe('Page transition state machine', () => {
  it('blocks duplicate transitions while busy and blocks same-URL clicks', () => {
    const idle = createInitialTransitionState();
    expect(canStartTransition(idle, '/work', '/about')).toBe(true);
    expect(canStartTransition(idle, '/work', '/work')).toBe(false);
    expect(canStartTransition({ ...idle, phase: 'covering' }, '/work', '/about')).toBe(false);
    expect(canStartTransition({ ...idle, phase: 'navigating' }, '/work', '/about')).toBe(false);
  });

  it('formats mono destination labels consistently', () => {
    expect(formatDestinationLabel('/work')).toBe('→ Work');
    expect(formatDestinationLabel('/work/baru-lagi', 'Case 01')).toBe('→ Case 01');
  });
});

describe('Motion tier capability resolver', () => {
  it('selects Tier C when reduced motion or forced calm is active', () => {
    expect(
      resolveTierFromCapabilities({
        reducedMotion: true,
        forcedCalm: false,
        saveData: false,
        hardwareConcurrency: 16,
        deviceMemory: 16,
      }),
    ).toBe('C');
    expect(
      resolveTierFromCapabilities({
        reducedMotion: false,
        forcedCalm: true,
        saveData: false,
        hardwareConcurrency: 16,
        deviceMemory: 16,
      }),
    ).toBe('C');
  });

  it('selects Tier B under Save-Data or low core/memory devices and Tier A otherwise', () => {
    expect(
      resolveTierFromCapabilities({
        reducedMotion: false,
        forcedCalm: false,
        saveData: true,
        hardwareConcurrency: 8,
        deviceMemory: 8,
      }),
    ).toBe('B');
    expect(
      resolveTierFromCapabilities({
        reducedMotion: false,
        forcedCalm: false,
        saveData: false,
        hardwareConcurrency: 2,
        deviceMemory: 8,
      }),
    ).toBe('B');
    expect(
      resolveTierFromCapabilities({
        reducedMotion: false,
        forcedCalm: false,
        saveData: false,
        hardwareConcurrency: 4,
        deviceMemory: 8,
      }),
    ).toBe('A');
    expect(
      resolveTierFromCapabilities({
        reducedMotion: false,
        forcedCalm: false,
        saveData: false,
        hardwareConcurrency: 8,
        deviceMemory: 8,
      }),
    ).toBe('A');
  });
});

describe('Project, certification, and timeline content schemas', () => {
  it('validates all 7 projects, 17 certifications, and 3 timeline items', () => {
    expect(projects).toHaveLength(7);
    for (const p of projects) {
      expect(() => ProjectSchema.parse(p)).not.toThrow();
    }

    expect(certifications).toHaveLength(17);
    for (const c of certifications) {
      expect(() => CertificationSchema.parse(c)).not.toThrow();
    }

    expect(experienceItems).toHaveLength(3);
    for (const e of experienceItems) {
      expect(() => ExperienceItemSchema.parse(e)).not.toThrow();
    }
  });
});

describe('Time Bridge utilities', () => {
  it('formats visitor offset differences accurately', () => {
    expect(formatOffsetDifference(0)).toBe('We are in the same time zone');
    expect(formatOffsetDifference(120)).toBe('You are 2 h ahead of me');
    expect(formatOffsetDifference(-240)).toBe('You are 4 h behind me');
    expect(formatOffsetDifference(90)).toBe('You are 1 h 30 m ahead of me');
  });

  it('computes owner time and visitor comparison for Asia/Jakarta vs UTC', () => {
    const fixedDate = new Date('2026-12-06T07:30:00.000Z'); // 14:30 WIB
    const snapshot = computeTimeBridge('Asia/Jakarta', 'UTC', fixedDate);
    expect(snapshot.ownerTime).toBe('14:30');
    expect(snapshot.offsetLabel).toBe('You are 7 h behind me');
  });

  it('computes ms until next minute boundary', () => {
    const d = new Date('2026-12-06T07:30:45.500Z');
    const ms = msUntilNextMinute(d);
    expect(ms).toBeGreaterThan(14_000);
    expect(ms).toBeLessThanOrEqual(15_000);
  });
});

describe('Work filter utilities', () => {
  it('builds counts from data without unused Client/Research chips', () => {
    const chips = buildFilterChips(projects);
    expect(chips.find((c) => c.value === 'all')?.count).toBe(7);
    expect(chips.find((c) => c.value === 'client')).toBeUndefined();
    expect(chips.find((c) => c.value === 'research')).toBeUndefined();
    expect(chips.find((c) => c.value === 'product')?.count).toBe(5);
    expect(chips.find((c) => c.value === 'experiment')?.count).toBe(2);
  });

  it('normalizes invalid filters to all and filters correctly', () => {
    const chips = buildFilterChips(projects);
    expect(normalizeWorkFilter('unknown', chips)).toBe('all');
    expect(normalizeWorkFilter('experiment', chips)).toBe('experiment');
    expect(filterProjects(projects, 'experiment')).toHaveLength(2);
  });
});

describe('k-NN Decision Boundary classifier', () => {
  it('classifies synthetic cluster centers accurately', () => {
    const sample = generateClusterSample(3, 7);
    expect(sample).toHaveLength(21);
    expect(classifyKnn(sample, 0.28, 0.34, 5).predicted).toBe(0);
    expect(classifyKnn(sample, 0.72, 0.66, 5).predicted).toBe(1);
    expect(classifyKnn(sample, 0.68, 0.25, 5).predicted).toBe(2);
  });
});
