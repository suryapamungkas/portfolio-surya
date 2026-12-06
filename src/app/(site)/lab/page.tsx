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
    <div className="mx-auto max-w-[var(--container)] space-y-16 px-[var(--gutter)] py-16 sm:py-24">
      <header className="space-y-4 border-b border-line pb-10">
        <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase">Experiments</p>
        <h1
          tabIndex={-1}
          className="font-display text-[length:var(--fs-h1)] leading-none text-text outline-none"
        >
          Interactive <em className="italic text-accent">Lab</em>
        </h1>
        <p className="max-w-[60ch] text-base text-text-dim">
          Small client-side sandboxes exploring classification boundaries and real-time fragment
          shaders under bounded CPU and GPU budgets.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-2">
        {labItems.map((item) => (
          <section
            key={item.id}
            className="flex flex-col justify-between rounded-[var(--r-md)] border border-line bg-surface-1 p-6 sm:p-8"
          >
            <div className="space-y-3">
              <p className="font-mono text-xs text-accent">{item.code}</p>
              <h2 className="font-display text-3xl text-text">{item.title}</h2>
              <p className="text-sm leading-relaxed text-text-dim">{item.summary}</p>
              <p className="font-mono text-xs text-text-dim">{item.demonstrates}</p>
              <p className="font-mono text-[0.72rem] text-text-dim/90">{item.controlsHint}</p>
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
