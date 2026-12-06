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
    <div className="mx-auto max-w-[var(--container)] space-y-16 px-[var(--gutter)] py-16 sm:py-24">
      <header className="space-y-4 border-b border-line pb-10">
        <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase">Contact</p>
        <h1
          tabIndex={-1}
          className="font-display text-[length:var(--fs-h1)] leading-none text-text outline-none"
        >
          Let&apos;s <em className="italic text-accent">talk</em>
        </h1>
        <p className="max-w-[60ch] text-base text-text-dim">
          Share project goals, role details, or technical questions using the form below or copy my
          direct email address on demand.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>

        <aside className="space-y-8 lg:col-span-5">
          <div className="space-y-4 rounded-[var(--r-md)] border border-line bg-surface-1 p-6">
            <h2 className="font-display text-2xl text-text">Direct alternatives</h2>
            <p className="text-sm text-text-dim">
              The address is fetched only when you click below so scrapers cannot harvest it from
              static HTML.
            </p>
            <div>
              <CopyEmailButton />
            </div>
            <ul role="list" className="space-y-2 border-t border-line pt-4">
              {siteConfig.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel={social.rel}
                    className="inline-flex min-h-11 items-center gap-2 font-mono text-sm text-text underline decoration-line underline-offset-4 hover:text-accent hover:decoration-accent"
                  >
                    <span>{social.label}</span>
                    <Icon name="arrow-up-right" size={14} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 rounded-[var(--r-md)] border border-line bg-surface-1 p-6">
            <h2 className="font-display text-2xl text-text">Engagement models</h2>
            <ul role="list" className="space-y-3">
              {siteConfig.engagementModels.map((model) => (
                <li
                  key={model.title}
                  className="border-t border-line pt-3 first:border-t-0 first:pt-0"
                >
                  <p className="font-mono text-xs text-accent uppercase">{model.title}</p>
                  <p className="mt-1 text-sm text-text-dim">{model.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
