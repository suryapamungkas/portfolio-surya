import { TransitionLink } from '@/components/motion/TransitionLink';
import { SignalFieldLazy } from '@/components/webgl/SignalFieldLazy';
import { Icon } from '@/components/ui/Icon';

export default function NotFound() {
  return (
    <section
      data-surface="dark"
      className="signal-grid-bg relative overflow-hidden bg-[var(--c-dark-hero)] text-[var(--c-dark-text)]"
    >
      <SignalFieldLazy mode="lost" />
      <div className="relative z-10 mx-auto flex min-h-[72svh] max-w-[var(--container)] flex-col justify-center px-[var(--gutter)] py-24">
        <p className="font-mono text-xs tracking-[0.12em] text-accent uppercase">
          404 // Signal lost
        </p>
        <h1
          tabIndex={-1}
          className="mt-4 font-sans text-[length:var(--fs-h1)] font-normal leading-[1.02] tracking-[-0.03em] text-[var(--c-dark-text)] outline-none"
        >
          This route does not <em className="font-display font-normal text-accent italic">exist</em>
          .
        </h1>
        <p className="mt-6 max-w-[55ch] text-base text-[var(--c-dark-dim)]">
          The signal checked that path and found no matching page. Jump back to the overview or
          browse the full work index.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <TransitionLink
            href="/"
            transitionLabel="Home"
            className="liquid-btn inline-flex min-h-12 items-center gap-2 rounded-full border border-accent bg-accent px-6 py-3 text-sm font-medium text-accent-ink [--liquid-fill:#f5f4f0] [--liquid-hover-ink:#141517]"
          >
            <span>Return home</span>
            <Icon name="arrow-right" size={16} />
          </TransitionLink>
          <TransitionLink
            href="/work"
            transitionLabel="Work"
            className="liquid-btn inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 bg-transparent px-6 py-3 text-sm text-[var(--c-dark-text)]"
          >
            <span>Browse work</span>
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}
