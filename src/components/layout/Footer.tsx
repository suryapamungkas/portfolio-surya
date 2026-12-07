import Image from 'next/image';
import { getBuildMeta, siteConfig } from '@/content/site.config';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { FooterCurve } from './FooterCurve';
import { FooterCtaShell } from './FooterCtaShell';
import { CopyEmailButton } from './CopyEmailButton';
import { LocalTime } from './LocalTime';
import { ReduceMotionButton } from './ReduceMotionButton';
import { Icon } from '@/components/ui/Icon';

/**
 * Architectural Deep Obsidian footer anchored by a scroll-flattening curved dome transition
 * from Light Gallery routes, overlapping magnetic "Get in touch" orb, copy-email pill,
 * live Surabaya Time Bridge, accessibility toggle, and socials bar.
 */
export function Footer() {
  const { year, updated } = getBuildMeta();

  return (
    <footer
      data-surface="dark"
      className="relative bg-[var(--c-dark-bg)] text-[var(--c-dark-text)]"
    >
      <FooterCurve />

      <div className="mx-auto max-w-[var(--container)] px-[var(--gutter)] pt-14 pb-12 sm:pt-24 sm:pb-16">
        <FooterCtaShell>
          {/* Upper architectural CTA */}
          <div className="space-y-12 pb-16 sm:pb-24">
            <div className="flex items-end justify-between gap-8">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                  <span className="relative inline-flex h-14 w-14 shrink-0 overflow-hidden rounded-full border border-white/20 bg-[var(--c-dark-surface-1)] sm:h-20 sm:w-20">
                    <Image
                      src={siteConfig.portrait.src}
                      alt=""
                      width={siteConfig.portrait.width}
                      height={siteConfig.portrait.height}
                      sizes="80px"
                      className="h-full w-full object-cover object-top"
                    />
                  </span>
                  <h2 className="font-sans text-[length:clamp(2.5rem,6.8vw,6rem)] font-normal leading-[1.02] tracking-[-0.03em] text-[var(--c-dark-text)]">
                    Let&apos;s work
                  </h2>
                </div>
                <p className="font-sans text-[length:clamp(2.5rem,6.8vw,6rem)] font-normal leading-[1.02] tracking-[-0.03em] text-[var(--c-dark-text)]">
                  <em className="font-display font-normal text-accent italic">together</em>
                </p>
              </div>

              <Icon
                name="arrow-down-right"
                size={28}
                className="mb-3 hidden shrink-0 text-accent sm:block"
              />
            </div>

            {/* Full-width hairline with overlapping circular magnetic orb */}
            <div className="relative pt-14 sm:pt-10">
              <div aria-hidden="true" className="h-px w-full bg-white/15" />
              <div className="mt-8 flex justify-end sm:absolute sm:top-1/2 sm:right-12 sm:mt-0 sm:-translate-y-1/2">
                <MagneticButton
                  href="/contact"
                  transitionLabel="Contact"
                  shape="orb"
                  variant="accent"
                >
                  <span>Get in touch</span>
                </MagneticButton>
              </div>
            </div>

            {/* Direct pill actions */}
            <div className="flex flex-wrap items-center gap-3 pt-4 sm:pt-8">
              <CopyEmailButton />
              {siteConfig.hasResumePdf ? (
                <a
                  href="/resume.pdf"
                  className="liquid-btn inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 bg-transparent px-6 py-3 text-sm text-[var(--c-dark-text)]"
                >
                  <span>Resume PDF</span>
                  <Icon name="arrow-up-right" size={15} />
                </a>
              ) : null}
              <span className="inline-flex min-h-12 items-center rounded-full border border-white/12 px-5 py-3 font-mono text-xs text-[var(--c-dark-dim)]">
                Surabaya · 07&deg;15&apos;S 112&deg;45&apos;E
              </span>
            </div>
          </div>
        </FooterCtaShell>

        {/* Bottom metadata bar */}
        <div className="flex flex-col justify-between gap-8 border-t border-white/12 pt-8 lg:flex-row lg:items-end">
          <div className="flex flex-wrap gap-10">
            <div>
              <p className="font-mono text-[0.68rem] tracking-[0.12em] text-[var(--c-dark-dim)] uppercase">
                Version
              </p>
              <p className="mt-2 font-mono text-xs text-[var(--c-dark-text)]">
                &copy; {year} {siteConfig.name} &middot; Updated {updated}
              </p>
            </div>

            <div>
              <p className="font-mono text-[0.68rem] tracking-[0.12em] text-[var(--c-dark-dim)] uppercase">
                Local time
              </p>
              <LocalTime timeZone={siteConfig.timezone} />
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-8">
            <div>
              <p className="mb-2 font-mono text-[0.68rem] tracking-[0.12em] text-[var(--c-dark-dim)] uppercase">
                Accessibility
              </p>
              <ReduceMotionButton />
            </div>

            <div>
              <p className="font-mono text-[0.68rem] tracking-[0.12em] text-[var(--c-dark-dim)] uppercase">
                Socials
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-5">
                {siteConfig.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel={social.rel}
                    className="inline-flex min-h-9 items-center gap-1 text-sm text-[var(--c-dark-text)] underline decoration-white/25 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                  >
                    <span>{social.label}</span>
                    <Icon name="arrow-up-right" size={13} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
