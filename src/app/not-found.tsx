import { TransitionLink } from '@/components/motion/TransitionLink';
import { SignalFieldLazy } from '@/components/webgl/SignalFieldLazy';
import { Icon } from '@/components/ui/Icon';

export default function NotFound() {
  return (
    <section className="signal-grid-bg relative overflow-hidden">
      <SignalFieldLazy mode="lost" />
      <div className="relative z-10 mx-auto flex min-h-[70svh] max-w-[var(--container)] flex-col justify-center px-[var(--gutter)] py-24">
        <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase">
          404 // Signal lost
        </p>
        <h1
          tabIndex={-1}
          className="mt-4 font-display text-[length:var(--fs-h1)] leading-none text-text outline-none"
        >
          This route does not <em className="italic text-accent">exist</em>.
        </h1>
        <p className="mt-6 max-w-[55ch] text-base text-text-dim">
          The signal checked that path and found no matching page. Jump back to the overview or
          browse the full work index.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <TransitionLink
            href="/"
            transitionLabel="Home"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 py-3 font-mono text-sm font-medium text-accent-ink"
          >
            <span>Return home</span>
            <Icon name="arrow-right" size={16} />
          </TransitionLink>
          <TransitionLink
            href="/work"
            transitionLabel="Work"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface-1 px-6 py-3 font-mono text-sm text-text hover:border-accent/60"
          >
            <span>Browse work</span>
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}
