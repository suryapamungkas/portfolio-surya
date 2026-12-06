'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/utils/cn';

interface CopyEmailButtonProps {
  className?: string;
  label?: string;
}

/**
 * Fetches the server-held contact address only on user activation so no email exists in static HTML (R8).
 * Never disables itself during feedback and keeps a sibling live region for VoiceOver & status parity.
 */
export function CopyEmailButton({ className, label = 'Copy email' }: CopyEmailButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [announcement, setAnnouncement] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncementRef = useRef('');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const announce = (msg: string) => {
    const next = msg === lastAnnouncementRef.current ? `${msg}\u00A0` : msg;
    lastAnnouncementRef.current = next;
    setAnnouncement(next);
  };

  const handleCopy = async () => {
    if (timerRef.current) clearTimeout(timerRef.current);

    try {
      const res = await fetch('/api/email', { cache: 'no-store' });
      if (!res.ok) throw new Error('Email unavailable');
      const data = (await res.json()) as { email?: string };
      if (!data.email) throw new Error('Email missing');

      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(data.email);
      setStatus('copied');
      announce('Copied email address');
    } catch {
      setStatus('failed');
      announce('Copy failed. Use the contact form.');
    }

    timerRef.current = setTimeout(() => {
      setStatus('idle');
      setAnnouncement('');
    }, 2400);
  };

  return (
    <span className="inline-flex items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          'inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface-1 px-4 py-2 font-mono text-[length:var(--fs-mono)] tracking-[0.02em] text-text transition-colors hover:border-accent/60 hover:text-accent',
          className,
        )}
      >
        <Icon name={status === 'copied' ? 'check' : 'copy'} size={15} />
        <span>{status === 'copied' ? 'Copied' : status === 'failed' ? 'Unavailable' : label}</span>
      </button>
      <span
        role="status"
        aria-live="polite"
        className={cn(
          'font-mono text-xs',
          status === 'copied'
            ? 'text-accent'
            : status === 'failed'
              ? 'text-danger'
              : 'visually-hidden',
        )}
      >
        {announcement}
      </span>
    </span>
  );
}
