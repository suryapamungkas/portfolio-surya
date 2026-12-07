'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useUrlSearchString } from '@/lib/utils/url-search';
import { cn } from '@/lib/utils/cn';
import { MagneticButton } from '@/components/motion/MagneticButton';

const subscribeNoop = () => () => {};

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

/**
 * Editorial numbered-row dark Contact Form supporting both JS fetch submission and
 * native no-JS HTML POST fallback. Synchronizes aria-invalid and error descriptions
 * only after interaction (MWG validate-input-after-interaction & form guides).
 */
export function ContactForm() {
  const isHydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const searchString = useUrlSearchString();
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [intent, setIntent] = useState('project');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState(''); // honeypot
  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean; message?: boolean }>(
    {},
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [liveErrorAnnouncement, setLiveErrorAnnouncement] = useState('');
  const announceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const queryFeedback = (() => {
    const searchParams = new URLSearchParams(searchString);
    const sent = searchParams.get('sent');
    const err = searchParams.get('error');
    if (sent === '1') {
      return {
        status: 'success' as const,
        message: 'Message received. Thank you — I will reply as soon as possible.',
      };
    }
    if (err === 'rate_limit') {
      return {
        status: 'error' as const,
        message: 'Too many submissions. Please wait a few minutes and try again.',
      };
    }
    if (err === 'unavailable') {
      return {
        status: 'error' as const,
        message:
          'Email delivery is not yet configured in production. Please use the copy-email button.',
      };
    }
    if (err === 'validation') {
      return {
        status: 'error' as const,
        message: 'Please check your name, email address, and message length.',
      };
    }
    if (err === 'blocked') {
      return { status: 'error' as const, message: 'Submission could not be processed.' };
    }
    return null;
  })();

  const effectiveStatus = status === 'idle' && queryFeedback ? queryFeedback.status : status;
  const effectiveStatusMessage =
    status === 'idle' && queryFeedback ? queryFeedback.message : statusMessage;

  useEffect(() => {
    return () => {
      if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    };
  }, []);

  const validateField = (field: keyof FieldErrors, value: string): string | undefined => {
    const trimmed = value.trim();
    if (field === 'name') {
      return trimmed.length < 2 ? 'Enter your name (at least 2 characters).' : undefined;
    }
    if (field === 'email') {
      return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
        ? 'Enter a valid reply email address.'
        : undefined;
    }
    if (field === 'message') {
      return trimmed.length < 10 ? 'Please write at least 10 characters.' : undefined;
    }
    return undefined;
  };

  const announceFieldError = (label: string, msg?: string) => {
    if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    if (!msg) {
      setLiveErrorAnnouncement('');
      return;
    }
    setLiveErrorAnnouncement('');
    announceTimerRef.current = setTimeout(() => {
      setLiveErrorAnnouncement(`${label}: ${msg}`);
    }, 500);
  };

  const handleBlur = (field: keyof FieldErrors, label: string, value: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: err }));
    announceFieldError(label, err);
  };

  const handleInput = (field: keyof FieldErrors, value: string) => {
    if (!touched[field]) return;
    const err = validateField(field, value);
    if (!err) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
      setLiveErrorAnnouncement('');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: FieldErrors = {
      name: validateField('name', name),
      email: validateField('email', email),
      message: validateField('message', message),
    };
    setTouched({ name: true, email: true, message: true });
    setErrors(nextErrors);

    if (nextErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.message) {
      messageRef.current?.focus();
      return;
    }

    setStatus('submitting');
    setStatusMessage('Sending message...');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ name, email, intent, message, company }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: FieldErrors;
      };

      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setStatus('error');
        setStatusMessage(data.error ?? 'Could not send message. Please use the copy-email button.');
        return;
      }

      setStatus('success');
      setStatusMessage('Message sent. Thank you for reaching out.');
      setName('');
      setEmail('');
      setMessage('');
      setTouched({});
      setErrors({});
    } catch {
      setStatus('error');
      setStatusMessage('Network error while sending. Your message was kept so you can retry.');
    }
  };

  return (
    <form
      ref={formRef}
      action="/api/contact"
      method="POST"
      noValidate={isHydrated}
      onSubmit={handleSubmit}
      className="divide-y divide-white/15 border-t border-white/15"
    >
      {/* 01 Name */}
      <div className="grid gap-3 py-8 sm:grid-cols-12 sm:gap-6">
        <span className="font-mono text-xs text-[var(--c-dark-dim)] tabular-nums sm:col-span-2 sm:pt-1.5">
          01
        </span>
        <div className="flex flex-col gap-2 sm:col-span-10">
          <label
            htmlFor="contact-name"
            className="font-sans text-lg font-normal text-[var(--c-dark-text)] sm:text-xl"
          >
            What&apos;s your name?{' '}
            <span aria-hidden="true" className="text-accent">
              *
            </span>
          </label>
          <input
            ref={nameRef}
            id="contact-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              handleInput('name', e.target.value);
            }}
            onBlur={(e) => handleBlur('name', 'Name', e.target.value)}
            aria-invalid={errors.name ? 'true' : 'false'}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className={cn(
              'field-control min-h-12 w-full rounded-[var(--r-sm)] border border-transparent bg-transparent py-2 text-lg text-[var(--c-dark-text)] placeholder:text-[var(--c-dark-dim)]/65 focus:border-white/20 focus:px-3',
              errors.name && 'user-invalid-fallback px-3',
            )}
            placeholder="Alex Rivera"
          />
          <p id="contact-name-error" className="field-error font-mono text-xs text-danger">
            {errors.name ?? 'Enter your name (at least 2 characters).'}
          </p>
        </div>
      </div>

      {/* 02 Email */}
      <div className="grid gap-3 py-8 sm:grid-cols-12 sm:gap-6">
        <span className="font-mono text-xs text-[var(--c-dark-dim)] tabular-nums sm:col-span-2 sm:pt-1.5">
          02
        </span>
        <div className="flex flex-col gap-2 sm:col-span-10">
          <label
            htmlFor="contact-email"
            className="font-sans text-lg font-normal text-[var(--c-dark-text)] sm:text-xl"
          >
            What&apos;s your email?{' '}
            <span aria-hidden="true" className="text-accent">
              *
            </span>
          </label>
          <span id="contact-email-hint" className="font-mono text-xs text-[var(--c-dark-dim)]">
            Include a valid reply address
          </span>
          <input
            ref={emailRef}
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            required
            maxLength={200}
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              handleInput('email', e.target.value);
            }}
            onBlur={(e) => handleBlur('email', 'Email', e.target.value)}
            aria-invalid={errors.email ? 'true' : 'false'}
            aria-describedby={
              errors.email ? 'contact-email-hint contact-email-error' : 'contact-email-hint'
            }
            className={cn(
              'field-control min-h-12 w-full rounded-[var(--r-sm)] border border-transparent bg-transparent py-2 text-lg text-[var(--c-dark-text)] placeholder:text-[var(--c-dark-dim)]/65 focus:border-white/20 focus:px-3',
              errors.email && 'user-invalid-fallback px-3',
            )}
            placeholder="Your reply email address"
          />
          <p id="contact-email-error" className="field-error font-mono text-xs text-danger">
            {errors.email ?? 'Enter a valid reply email address.'}
          </p>
        </div>
      </div>

      {/* 03 Intent */}
      <div className="grid gap-3 py-8 sm:grid-cols-12 sm:gap-6">
        <span className="font-mono text-xs text-[var(--c-dark-dim)] tabular-nums sm:col-span-2 sm:pt-1.5">
          03
        </span>
        <div className="flex flex-col gap-2.5 sm:col-span-10">
          <label
            htmlFor="contact-intent"
            className="font-sans text-lg font-normal text-[var(--c-dark-text)] sm:text-xl"
          >
            What are you looking for?
          </label>
          <select
            id="contact-intent"
            name="intent"
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            className="min-h-12 w-full rounded-[var(--r-sm)] border border-white/15 bg-[var(--c-dark-surface-1)] px-4 py-3 text-base text-[var(--c-dark-text)]"
          >
            <option value="project">Project-based build</option>
            <option value="contract">Contract / embedded engineering</option>
            <option value="fulltime">Full-time engineering role</option>
            <option value="general">General inquiry</option>
          </select>
        </div>
      </div>

      {/* Visually hidden honeypot field */}
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>

      {/* 04 Message */}
      <div className="grid gap-3 py-8 sm:grid-cols-12 sm:gap-6">
        <span className="font-mono text-xs text-[var(--c-dark-dim)] tabular-nums sm:col-span-2 sm:pt-1.5">
          04
        </span>
        <div className="flex flex-col gap-2 sm:col-span-10">
          <label
            htmlFor="contact-message"
            className="font-sans text-lg font-normal text-[var(--c-dark-text)] sm:text-xl"
          >
            Your message{' '}
            <span aria-hidden="true" className="text-accent">
              *
            </span>
          </label>
          <span id="contact-message-hint" className="font-mono text-xs text-[var(--c-dark-dim)]">
            Minimum 10 characters — share context, timeline, or links.
          </span>
          <textarea
            ref={messageRef}
            id="contact-message"
            name="message"
            required
            minLength={10}
            maxLength={3000}
            rows={5}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              handleInput('message', e.target.value);
            }}
            onBlur={(e) => handleBlur('message', 'Message', e.target.value)}
            aria-invalid={errors.message ? 'true' : 'false'}
            aria-describedby={
              errors.message ? 'contact-message-hint contact-message-error' : 'contact-message-hint'
            }
            className={cn(
              'field-control min-h-36 w-full rounded-[var(--r-sm)] border border-transparent bg-transparent py-2 text-lg text-[var(--c-dark-text)] placeholder:text-[var(--c-dark-dim)]/65 focus:border-white/20 focus:px-3',
              errors.message && 'user-invalid-fallback px-3',
            )}
            placeholder="Hello Surya, can you help us with..."
          />
          <p id="contact-message-error" className="field-error font-mono text-xs text-danger">
            {errors.message ?? 'Please write at least 10 characters.'}
          </p>
        </div>
      </div>

      {/* Submit divider + overlapping circular magnetic submit orb */}
      <div className="relative pt-10 pb-6">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div className="space-y-3">
            <p className="max-w-sm font-mono text-xs leading-relaxed text-[var(--c-dark-dim)]">
              Privacy: submitted details are used strictly to reply to your inquiry and are never
              logged or shared.
            </p>
            <div aria-live="polite" className="min-h-6">
              {effectiveStatusMessage ? (
                <p
                  className={cn(
                    'font-mono text-sm',
                    effectiveStatus === 'success'
                      ? 'text-accent'
                      : effectiveStatus === 'error'
                        ? 'text-danger'
                        : 'text-[var(--c-dark-dim)]',
                  )}
                >
                  {effectiveStatusMessage}
                </p>
              ) : null}
            </div>
          </div>

          <MagneticButton
            type="submit"
            disabled={status === 'submitting'}
            shape="orb"
            variant="accent"
          >
            <span>{status === 'submitting' ? 'Sending...' : 'Send message'}</span>
          </MagneticButton>
        </div>

        <div aria-live="polite" className="visually-hidden">
          {liveErrorAnnouncement}
        </div>
      </div>
    </form>
  );
}
