import { getBuildMeta, siteConfig } from '@/content/site.config';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { CopyEmailButton } from './CopyEmailButton';
import { LocalTime } from './LocalTime';
import { ReduceMotionButton } from './ReduceMotionButton';
import { Icon } from '@/components/ui/Icon';

/**
 * Global footer with CTA, email copy island, Time Bridge island, build-derived metadata, and social links.
 */
export function Footer() {
  const { year, updated } = getBuildMeta();

  return (
    <footer className="border-t border-line bg-surface-1/60">
      <div className="mx-auto max-w-[var(--container)] px-[var(--gutter)] py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="space-y-6 lg:col-span-7">
            <p className="font-mono text-[length:var(--fs-mono)] tracking-[0.04em] text-accent uppercase">
              Next step
            </p>
            <h2 className="font-display text-[length:var(--fs-h2)] leading-[1.05] text-text">
              Have a product or AI system to <em className="italic text-accent">build</em>?
            </h2>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <MagneticButton href="/contact" transitionLabel="Contact" variant="primary">
                <span>Start a conversation</span>
                <Icon name="arrow-right" size={16} />
              </MagneticButton>
              <CopyEmailButton />
              {siteConfig.hasResumePdf ? (
                <a
                  href="/resume.pdf"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 py-2 font-mono text-[length:var(--fs-mono)] text-text-dim transition-colors hover:border-text hover:text-text"
                >
                  <span>Resume PDF</span>
                  <Icon name="arrow-up-right" size={15} />
                </a>
              ) : null}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-[var(--r-md)] border border-line bg-bg/70 p-5">
              <p className="font-mono text-xs tracking-[0.04em] text-text-dim uppercase">
                Local time &mdash; {siteConfig.timezone}
              </p>
              <LocalTime timeZone={siteConfig.timezone} />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {siteConfig.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel={social.rel}
                  className="inline-flex min-h-11 items-center gap-1.5 font-mono text-[length:var(--fs-mono)] text-text-dim underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  <span>{social.label}</span>
                  <Icon name="arrow-up-right" size={14} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 font-mono text-xs text-text-dim">
          <p>
            &copy; {year} {siteConfig.name} &middot; Last updated {updated} &middot; Built with
            Next.js
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <ReduceMotionButton />
            <p>{siteConfig.role}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
