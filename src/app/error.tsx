'use client';

import Link from 'next/link';

interface ErrorPageProps {
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <section className="mx-auto flex min-h-[60svh] max-w-[var(--container)] flex-col justify-center px-[var(--gutter)] py-24">
      <p className="font-mono text-xs tracking-[0.04em] text-danger uppercase">Runtime fallback</p>
      <h1
        tabIndex={-1}
        className="mt-4 font-display text-[length:var(--fs-h2)] leading-tight text-text"
      >
        Something interrupted this view.
      </h1>
      <p className="mt-4 max-w-[55ch] text-text-dim">
        Try rendering the section again, or return to the home page.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <button
          type="button"
          onClick={reset}
          className="min-h-11 rounded-full bg-accent px-6 py-3 font-mono text-sm font-medium text-accent-ink"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full border border-line px-6 py-3 font-mono text-sm text-text"
        >
          Return home
        </Link>
      </div>
    </section>
  );
}
