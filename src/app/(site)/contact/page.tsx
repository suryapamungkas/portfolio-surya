import type { Metadata } from 'next';
import Image from 'next/image';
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
            <span className="relative inline-flex h-20 w-20 shrink-0 overflow-hidden rounded-full border border-white/20 bg-[var(--c-dark-surface-1)]">
              <Image
                src={siteConfig.portrait.src}
                alt=""
                width={siteConfig.portrait.width}
                height={siteConfig.portrait.height}
                sizes="80px"
                className="h-full w-full object-cover object-top"
              />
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
                      <span className="font-mono text-xs text-[var(--c-dark-dim)]">
                        ({social.handle})
                      </span>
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
