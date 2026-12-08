'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useMagnetic } from '@/lib/motion/useMagnetic';
import { cn } from '@/lib/utils/cn';

interface CopyEmailButtonProps {
  className?: string;
  label?: string;
}

/**
 * Fetches the server-held contact address only on user activation so no email exists in static HTML (R8).
 * Pairs elastic magnetic wobble with a sibling live region for VoiceOver & status parity.
 */
export function CopyEmailButton({ className, label = 'Copy email' }: CopyEmailButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [announcement, setAnnouncement] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncementRef = useRef('');

  const { hitRef, outerRef, innerRef } = useMagnetic({
    outerStrength: 0.3,
    innerStrength: 0.16,
    maxOuterPx: 24,
    maxInnerPx: 12,
    activeDuration: 0.32,
    returnDuration: 0.95,
    returnElastic: 'elastic.out(1, 0.34)',
    innerReturnElastic: 'elastic.out(1, 0.30)',
  });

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
      <span ref={hitRef} className="inline-block">
        <span ref={outerRef} data-magnetic-outer="" className="inline-block will-change-transform">
          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              'liquid-btn inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border border-line bg-transparent px-6 py-3 font-sans text-sm tracking-[-0.01em] text-text',
              className,
            )}
          >
            <span ref={innerRef} className="relative z-10 inline-flex items-center gap-2">
              <Icon name={status === 'copied' ? 'check' : 'copy'} size={15} />
              <span>
                {status === 'copied' ? 'Copied' : status === 'failed' ? 'Unavailable' : label}
              </span>
            </span>
          </button>
        </span>
      </span>
      <span
        role="status"
        aria-live="polite"
        className={cn(
          'font-mono text-xs',
          status === 'copied'
            ? 'text-accent-text'
            : status === 'failed'
              ? 'text-danger-text'
              : 'visually-hidden',
        )}
      >
        {announcement}
      </span>
    </span>
  );
}
