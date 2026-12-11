import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';
import { siteConfig } from '@/content/site.config';
import { projects } from '@/content/projects';
import { Footer } from '@/components/layout/Footer';
import { SiteShell } from '@/components/layout/SiteShell';
import { JsonLd } from '@/components/seo/JsonLd';
import { buildPersonJsonLd, buildWebSiteJsonLd } from '@/lib/seo/jsonld';

const instrumentSerif = Instrument_Serif({
  weight: '400',
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-instrument-serif',
  display: 'swap',
  adjustFontFallback: true,
});

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
  adjustFontFallback: true,
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
  adjustFontFallback: true,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#141517',
  colorScheme: 'light dark',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.role}`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.fullName, url: siteConfig.url }],
  creator: siteConfig.fullName,
  publisher: siteConfig.fullName,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: siteConfig.name,
    locale: 'en_US',
    url: '/',
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const HEAD_BOOT_SCRIPT = `(function(){var r=document.documentElement;r.classList.add('js');try{var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;var fc=localStorage.getItem('sp-reduced')==='1';var booted=sessionStorage.getItem('sp-booted')==='1';var force=/[?&]boot=force(?:&|$)/.test(window.location.search);var bot=/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent)||navigator.webdriver;if(!rm&&!fc&&(force||(!booted&&!bot))){r.classList.add('boot');}}catch(e){}setTimeout(function(){if(r.dataset.motion!=='ready'){r.classList.add('motion-failed');r.classList.remove('boot');}},4000);setTimeout(function(){r.classList.remove('boot');},2500);})();`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const isVercel = Boolean(process.env.VERCEL);
  const paletteProjects = projects.map((p) => ({
    slug: p.slug,
    order: p.order,
    title: p.title,
    year: p.year,
    type: p.type,
    stack: p.stack,
    services: p.services,
    summary: p.summary,
  }));

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_BOOT_SCRIPT }} />
        <JsonLd data={buildPersonJsonLd()} />
        <JsonLd data={buildWebSiteJsonLd()} />
      </head>
      <body className="flex min-h-dvh flex-col bg-[var(--c-light-bg)] text-[var(--c-light-text)] antialiased">
        <div id="boot" aria-hidden="true" inert />
        <SiteShell
          footer={<Footer />}
          paletteProjects={paletteProjects}
          brandName={siteConfig.name}
          brandPortrait={{
            src: siteConfig.portrait.src,
            width: siteConfig.portrait.width,
            height: siteConfig.portrait.height,
          }}
          greetings={siteConfig.greetings}
        >
          {children}
        </SiteShell>
        {isVercel ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
