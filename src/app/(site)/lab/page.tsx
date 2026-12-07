import type { Metadata } from 'next';
import { labItems } from '@/content/lab';
import { buildRouteMetadata } from '@/lib/seo/metadata';
import { LabShell } from '@/components/lab/LabShell';

export const metadata: Metadata = buildRouteMetadata({
  title: 'Lab',
  description:
    'Interactive client-side machine learning and WebGL2 shader experiments by Surya Pamungkas.',
  path: '/lab',
});

export default function LabPage() {
  return (
    <div className="mx-auto max-w-[var(--container)] space-y-14 px-[var(--gutter)] py-16 sm:py-24">
      <header className="max-w-4xl space-y-5">
        <p className="font-mono text-xs tracking-[0.12em] text-accent-text uppercase">
          Experiments
        </p>
        <h1
          tabIndex={-1}
          className="font-sans text-[length:var(--fs-h1)] font-normal leading-[1.02] tracking-[-0.03em] text-text outline-none"
        >
          Interactive <em className="font-display font-normal text-accent-text italic">Lab</em>
        </h1>
        <p className="max-w-[60ch] text-base leading-relaxed text-text-dim">
          Small client-side sandboxes exploring classification boundaries and real-time fragment
          shaders under bounded CPU and GPU budgets.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-2">
        {labItems.map((item) => (
          <section
            key={item.id}
            data-surface="dark"
            className="flex flex-col justify-between rounded-[20px] border border-white/10 bg-[var(--c-dark-bg)] p-6 text-[var(--c-dark-text)] shadow-[0_24px_60px_rgb(20_21_23/0.16)] sm:p-8"
          >
            <div className="space-y-3">
              <p className="font-mono text-xs tracking-[0.08em] text-accent">{item.code}</p>
              <h2 className="font-sans text-2xl font-normal tracking-[-0.02em] text-[var(--c-dark-text)] sm:text-3xl">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--c-dark-dim)]">{item.summary}</p>
              <p className="font-mono text-xs text-[var(--c-dark-dim)]">{item.demonstrates}</p>
              <p className="font-mono text-[0.72rem] text-[var(--c-dark-dim)]">
                {item.controlsHint}
              </p>
            </div>

            <div className="mt-6">
              <LabShell experimentId={item.id} controlsHint={item.controlsHint} />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
