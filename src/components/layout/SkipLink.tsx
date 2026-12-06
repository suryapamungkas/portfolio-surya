/**
 * First focusable element on every page, jumping keyboard users straight to main content.
 */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="visually-hidden fixed top-4 left-4 z-[200] inline-flex min-h-11 items-center rounded-sm bg-accent px-4 py-2 font-mono text-sm font-medium text-accent-ink shadow-lg"
    >
      Skip to content
    </a>
  );
}
