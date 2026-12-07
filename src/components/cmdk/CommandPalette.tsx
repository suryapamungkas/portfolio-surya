'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { siteConfig } from '@/content/site.config';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import { cn } from '@/lib/utils/cn';
import { Icon } from '@/components/ui/Icon';
import { useMotion } from '@/components/motion/MotionProvider';
import { useSmoothScroll } from '@/components/motion/SmoothScroll';
import { usePageTransition } from '@/components/motion/TransitionProvider';

export interface PaletteProjectEntry {
  slug: string;
  order: number;
  title: string;
  year: number;
  type: string;
  stack: readonly string[];
  services: readonly string[];
  summary: string;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: (didNavigate?: boolean) => void;
  projects: readonly PaletteProjectEntry[];
}

type CommandGroup = 'Navigate' | 'Projects' | 'Actions';

interface CommandItem {
  id: string;
  group: CommandGroup;
  title: string;
  subtitle?: string;
  keywords: string;
  perform: () => Promise<boolean> | boolean;
}

function matchesQuery(item: CommandItem, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  const haystack = `${item.title} ${item.subtitle ?? ''} ${item.keywords}`.toLowerCase();
  const tokens = q.split(/\s+/);
  return tokens.every((token) => haystack.includes(token));
}

/**
 * Accessible Command Palette modal (S5, A19).
 * Uses native <dialog> + showModal() (no redundant role="dialog"/aria-modal per MWG dialog guide),
 * ARIA combobox/listbox navigation, IME-safe Enter, and debounced polite count announcements.
 */
export function CommandPalette({ open, onClose, projects }: CommandPaletteProps) {
  const { tier, reduced, forcedCalm, toggleForcedCalm } = useMotion();
  const { stop, start } = useSmoothScroll();
  const transition = usePageTransition();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pointerDownTargetRef = useRef<EventTarget | null>(null);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [feedbackToast, setFeedbackToast] = useState('');

  const goTo = useCallback(
    (href: string, label?: string) => {
      onClose(true);
      if (transition) {
        transition.navigate(href, label);
      } else {
        window.location.assign(href);
      }
      return true;
    },
    [onClose, transition],
  );

  const allItems = useMemo<CommandItem[]>(() => {
    const navItems: CommandItem[] = [
      {
        id: 'cmd-nav-home',
        group: 'Navigate',
        title: 'Home',
        subtitle: 'Overview & capabilities',
        keywords: 'index main landing quiet signal',
        perform: () => goTo('/', 'Home'),
      },
      {
        id: 'cmd-nav-work',
        group: 'Navigate',
        title: 'Work',
        subtitle: `All ${projects.length} case studies`,
        keywords: 'projects portfolio archive filter',
        perform: () => goTo('/work', 'Work'),
      },
      {
        id: 'cmd-nav-about',
        group: 'Navigate',
        title: 'About',
        subtitle: 'Background & engineering stack',
        keywords: 'bio skills profile surya',
        perform: () => goTo('/about', 'About'),
      },
      {
        id: 'cmd-nav-lab',
        group: 'Navigate',
        title: 'Lab',
        subtitle: 'k-NN playground & WebGL2 shader tuner',
        keywords: 'experiments interactive ml shader',
        perform: () => goTo('/lab', 'Lab'),
      },
      {
        id: 'cmd-nav-contact',
        group: 'Navigate',
        title: 'Contact',
        subtitle: 'Send a message directly',
        keywords: 'hire email form talk',
        perform: () => goTo('/contact', 'Contact'),
      },
    ];

    const projectItems: CommandItem[] = projects.map((project) => ({
      id: `cmd-proj-${project.slug}`,
      group: 'Projects',
      title: project.title,
      subtitle: `${project.year} · ${project.stack.slice(0, 3).join(', ')}`,
      keywords: `${project.type} ${project.services.join(' ')} ${project.stack.join(' ')} ${project.summary}`,
      perform: () =>
        goTo(`/work/${project.slug}`, `Case ${String(project.order).padStart(2, '0')}`),
    }));

    const actionItems: CommandItem[] = [
      {
        id: 'cmd-act-email',
        group: 'Actions',
        title: 'Copy email address',
        subtitle: 'Reveals server-held contact address to clipboard',
        keywords: 'mail clipboard contact',
        perform: async () => {
          try {
            const res = await fetch('/api/email', { cache: 'no-store' });
            const data = (await res.json()) as { email?: string };
            if (!res.ok || !data.email || !navigator.clipboard?.writeText) {
              throw new Error('Copy unavailable');
            }
            await navigator.clipboard.writeText(data.email);
            setFeedbackToast('Copied email address to clipboard');
          } catch {
            setFeedbackToast('Email unavailable — opening contact form');
            return goTo('/contact', 'Contact');
          }
          return false;
        },
      },
      {
        id: 'cmd-act-motion',
        group: 'Actions',
        title: forcedCalm ? 'Enable motion effects' : 'Reduce motion effects',
        subtitle: forcedCalm ? 'Currently forced to Tier C calm mode' : 'Force Tier C calm mode',
        keywords: 'accessibility animation calm toggle',
        perform: () => {
          toggleForcedCalm();
          setFeedbackToast(forcedCalm ? 'Motion effects restored' : 'Reduced motion enabled');
          return false;
        },
      },
      ...siteConfig.socials.map<CommandItem>((social) => ({
        id: `cmd-act-social-${social.label.toLowerCase()}`,
        group: 'Actions',
        title: `Open ${social.label}`,
        subtitle: social.href.replace(/^https?:\/\//, ''),
        keywords: `social external ${social.label}`,
        perform: () => {
          window.open(social.href, '_blank', 'noopener,noreferrer');
          onClose(false);
          return false;
        },
      })),
    ];

    if (siteConfig.hasResumePdf) {
      actionItems.push({
        id: 'cmd-act-cv',
        group: 'Actions',
        title: 'Download CV (PDF)',
        subtitle: '/resume.pdf',
        keywords: 'resume curriculum vitae pdf',
        perform: () => {
          window.open('/resume.pdf', '_blank', 'noopener,noreferrer');
          onClose(false);
          return false;
        },
      });
    }

    return [...navItems, ...projectItems, ...actionItems];
  }, [forcedCalm, goTo, onClose, projects, toggleForcedCalm]);

  const filteredItems = useMemo(
    () => allItems.filter((item) => matchesQuery(item, query)),
    [allItems, query],
  );

  const safeActiveIndex =
    filteredItems.length === 0 ? -1 : Math.min(activeIndex, filteredItems.length - 1);
  const activeOptionId = safeActiveIndex >= 0 ? filteredItems[safeActiveIndex]?.id : undefined;

  // Debounced polite live region for result counts
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      const n = filteredItems.length;
      setStatusMessage(
        n === 0 ? 'No matching commands' : `${n} command${n === 1 ? '' : 's'} available`,
      );
    }, 220);
    return () => clearTimeout(timer);
  }, [filteredItems.length, open]);

  // Open / close native modal dialog and lock smooth scroll
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      stop();
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });

      if (tier !== 'C' && !reduced && panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, scale: 0.98 },
          {
            opacity: 1,
            scale: 1,
            duration: MOTION_DURATIONS.fast,
            ease: MOTION_EASES.outExpo,
            clearProps: 'transform,opacity',
          },
        );
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
      start();
    }
  }, [open, reduced, start, stop, tier]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleNativeClose = () => {
      if (open) {
        onClose(false);
      }
    };
    dialog.addEventListener('close', handleNativeClose);
    return () => dialog.removeEventListener('close', handleNativeClose);
  }, [onClose, open]);

  // Keep active option scrolled into view inside listbox
  useEffect(() => {
    if (!open || !activeOptionId) return;
    const el = document.getElementById(activeOptionId);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeOptionId, open]);

  const executeItem = async (item: CommandItem | undefined) => {
    if (!item) return;
    await item.perform();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % filteredItems.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex(filteredItems.length - 1);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (safeActiveIndex >= 0) {
        void executeItem(filteredItems[safeActiveIndex]);
      }
    }
  };

  const groups: CommandGroup[] = ['Navigate', 'Projects', 'Actions'];

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      data-surface="dark"
      aria-label="Command palette"
      onPointerDown={(e) => {
        pointerDownTargetRef.current = e.target;
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && pointerDownTargetRef.current === dialogRef.current) {
          onClose(false);
        }
      }}
      className="z-[var(--z-palette)] m-auto w-[min(92vw,40rem)] rounded-[var(--r-md)] border border-white/15 bg-transparent p-0 text-[var(--c-dark-text)] backdrop:bg-black/75 open:block"
    >
      <div
        ref={panelRef}
        data-lenis-prevent
        className="overflow-hidden rounded-[var(--r-md)] bg-surface-1 shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Icon name="command" size={16} className="shrink-0 text-accent" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-listbox"
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            aria-label="Search pages, projects, and actions"
            placeholder="Type a page, project, stack, or action..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
              setFeedbackToast('');
            }}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent font-sans text-sm text-text placeholder:text-text-dim focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onClose(false)}
            aria-label="Close command palette"
            className="inline-flex min-h-8 items-center rounded border border-line bg-bg px-2 py-1 font-mono text-[0.68rem] text-text-dim hover:border-accent/60 hover:text-text"
          >
            ESC
          </button>
        </div>

        {feedbackToast ? (
          <div
            role="status"
            aria-live="polite"
            className="border-b border-line bg-bg/70 px-4 py-2 font-mono text-xs text-accent"
          >
            {feedbackToast}
          </div>
        ) : null}

        <div
          id="cmdk-listbox"
          role="listbox"
          aria-label="Command results"
          className="max-h-[min(62svh,24rem)] overflow-y-auto p-2"
        >
          {filteredItems.length === 0 ? (
            <p className="px-3 py-8 text-center font-mono text-xs text-text-dim">
              No commands match &ldquo;{query}&rdquo;.
            </p>
          ) : (
            groups.map((group) => {
              const groupItems = filteredItems.filter((item) => item.group === group);
              if (groupItems.length === 0) return null;
              const groupHeadingId = `cmdk-group-${group.toLowerCase()}`;
              return (
                <div
                  key={group}
                  role="group"
                  aria-labelledby={groupHeadingId}
                  className="mb-2 last:mb-0"
                >
                  <div
                    id={groupHeadingId}
                    className="px-3 py-1.5 font-mono text-[0.68rem] tracking-[0.05em] text-text-dim uppercase"
                  >
                    {group}
                  </div>
                  {groupItems.map((item) => {
                    const flatIdx = filteredItems.indexOf(item);
                    const isSelected = flatIdx === safeActiveIndex;
                    return (
                      <div
                        key={item.id}
                        id={item.id}
                        role="option"
                        aria-selected={isSelected}
                        onPointerMove={() => {
                          if (flatIdx !== safeActiveIndex) setActiveIndex(flatIdx);
                        }}
                        onClick={() => {
                          void executeItem(item);
                        }}
                        className={cn(
                          'flex cursor-pointer items-center justify-between gap-4 rounded-[var(--r-sm)] px-3 py-2.5 transition-colors',
                          isSelected ? 'bg-surface-2 text-text' : 'text-text-dim hover:text-text',
                        )}
                      >
                        <div className="min-w-0">
                          <p
                            className={cn(
                              'truncate text-sm',
                              isSelected ? 'font-medium text-accent' : 'text-text',
                            )}
                          >
                            {item.title}
                          </p>
                          {item.subtitle ? (
                            <p className="truncate font-mono text-[0.7rem] text-text-dim">
                              {item.subtitle}
                            </p>
                          ) : null}
                        </div>
                        <Icon
                          name="arrow-right"
                          size={14}
                          className={cn(
                            'shrink-0 transition-transform',
                            isSelected ? 'translate-x-0.5 text-accent' : 'opacity-40',
                          )}
                        />
                      </div>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-bg/60 px-4 py-2 font-mono text-[0.68rem] text-text-dim">
          <span>&uarr;&darr; navigate &middot; &crarr; select</span>
          <span>/ or Ctrl+K</span>
        </div>

        <div role="status" aria-live="polite" className="visually-hidden">
          {statusMessage}
        </div>
      </div>
    </dialog>
  );
}
