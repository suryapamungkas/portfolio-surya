'use client';

interface GlobalErrorProps {
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="en" className="bg-[#030303] text-[#ece9e2]">
      <body className="flex min-h-dvh flex-col justify-center px-6 py-16 font-sans">
        <main className="mx-auto max-w-xl space-y-6">
          <p className="font-mono text-xs tracking-widest text-[#ff6b5a] uppercase">
            Application recovery
          </p>
          <h1 className="text-4xl font-normal">Unexpected application error</h1>
          <p className="text-[#9a978f]">
            A client error interrupted rendering. Reloading or retrying will restore normal access.
          </p>
          <button
            type="button"
            onClick={reset}
            className="min-h-11 rounded-full bg-[#c8ff4a] px-6 py-3 font-mono text-sm font-medium text-[#0a0f00]"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
