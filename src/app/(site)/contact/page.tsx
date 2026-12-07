import type { Metadata } from 'next';
import { siteConfig } from '@/content/site.config';
import { buildRouteMetadata } from '@/lib/seo/metadata';
import { CopyEmailButton } from '@/components/layout/CopyEmailButton';
import { ContactForm } from '@/components/contact/ContactForm';
import { Icon } from '@/components/ui/Icon';

export const metadata: Metadata = buildRouteMetadata({
  title: 'Contact',
  description: `Start a conversation with ${siteConfig.name} regarding product engineering, AI integration, or full-time roles.`,
  path: '/contact',
});

export default function ContactPage() {
  return (
    <div
      data-surface="dark"
      className="min-h-[82svh] bg-[var(--c-dark-bg)] text-[var(--c-dark-text)]"
    >
      <div className="mx-auto max-w-[var(--container)] space-y-16 px-[var(--gutter)] py-16 sm:py-24">
        <header className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="space-y-6 lg:col-span-8">
            <p className="font-mono text-xs tracking-[0.12em] text-accent uppercase">Contact</p>
            <h1
              tabIndex={-1}
              className="font-sans text-[length:var(--fs-h1)] font-normal leading-[1.02] tracking-[-0.03em] text-[var(--c-dark-text)] outline-none"
            >
              Let&apos;s start a project{' '}
              <em className="font-display font-normal text-accent italic">together</em>
            </h1>
            <p className="max-w-[54ch] text-base leading-relaxed text-[var(--c-dark-dim)]">
              Share product goals, AI workflow scope, or role details below, or reveal my direct
              email address on demand.
            </p>
          </div>

          <div className="flex items-center gap-6 lg:col-span-4 lg:justify-start">
            <span
              aria-hidden="true"
              className="inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[var(--c-dark-surface-1)]"
            >
              <svg viewBox="0 0 64 64" className="h-12 w-12">
                <path
                  d="M27.5 22.5c0-2.5-2.1-4.2-5.3-4.2-3.3 0-5.4 1.6-5.4 4.1 0 2.7 2.4 3.7 5.8 4.6 4.4 1.2 7.5 2.7 7.5 6.9 0 4.4-3.6 7.1-8.8 7.1-4.9 0-8.4-2.5-8.9-6.6h3.9c.4 2.2 2.2 3.4 5 3.4 3 0 4.9-1.4 4.9-3.6 0-2.4-1.9-3.3-5.6-4.3-4.4-1.2-7.6-2.8-7.6-7.2 0-4.3 3.5-7.1 8.8-7.1 4.9 0 8.1 2.5 8.5 6.9h-2.8Z"
                  fill="#f5f4f0"
                />
                <path
                  d="M35.5 16.2h8.6c5.3 0 8.6 3 8.6 7.8s-3.3 7.8-8.6 7.8h-4.9v8.9h-3.7V16.2Zm3.7 12.4h4.6c3.2 0 5.1-1.6 5.1-4.6s-1.9-4.6-5.1-4.6h-4.6v9.2Z"
                  fill="#f5f4f0"
                />
                <circle cx="51" cy="46" r="4.5" fill="#c8ff4a" />
              </svg>
            </span>
            <Icon name="arrow-down-right" size={24} className="text-accent" />
          </div>
        </header>

        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <ContactForm />
          </div>

          <aside className="space-y-10 lg:col-span-4">
            <div className="space-y-4 border-t border-white/15 pt-6">
              <h2 className="font-mono text-[0.7rem] tracking-[0.12em] text-[var(--c-dark-dim)] uppercase">
                Contact details
              </h2>
              <p className="text-sm leading-relaxed text-[var(--c-dark-dim)]">
                Direct email is fetched only when you click below so scrapers cannot harvest it from
                static HTML.
              </p>
              <div className="pt-1">
                <CopyEmailButton />
              </div>
              <p className="font-mono text-xs text-[var(--c-dark-dim)]">
                Location: Surabaya, Indonesia (WIB / UTC+7)
              </p>
            </div>

            <div className="space-y-4 border-t border-white/15 pt-6">
              <h2 className="font-mono text-[0.7rem] tracking-[0.12em] text-[var(--c-dark-dim)] uppercase">
                Engagement models
              </h2>
              <ul role="list" className="space-y-4">
                {siteConfig.engagementModels.map((model) => (
                  <li key={model.title}>
                    <p className="font-sans text-base text-[var(--c-dark-text)]">{model.title}</p>
                    <p className="mt-1 text-sm text-[var(--c-dark-dim)]">{model.detail}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 border-t border-white/15 pt-6">
              <h2 className="font-mono text-[0.7rem] tracking-[0.12em] text-[var(--c-dark-dim)] uppercase">
                Socials
              </h2>
              <ul role="list" className="space-y-1.5">
                {siteConfig.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel={social.rel}
                      className="inline-flex min-h-11 items-center gap-2 text-base text-[var(--c-dark-text)] underline decoration-white/25 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                    >
                      <span>{social.label}</span>
                      <Icon name="arrow-up-right" size={14} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
