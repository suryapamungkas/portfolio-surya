import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';
import { siteConfig } from '@/content/site.config';
import { SkipLink } from '@/components/layout/SkipLink';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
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
  themeColor: '#030303',
  colorScheme: 'dark',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.role}`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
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

const HEAD_BOOT_SCRIPT = `(function(){var r=document.documentElement;r.classList.add('js');try{var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;var fc=localStorage.getItem('sp-reduced')==='1';var booted=sessionStorage.getItem('sp-booted')==='1';var force=/[?&]boot=force(?:&|$)/.test(window.location.search);if(!rm&&!fc&&(force||(!booted&&!navigator.webdriver))){r.classList.add('boot');}}catch(e){}setTimeout(function(){if(r.dataset.motion!=='ready'){r.classList.add('motion-failed');r.classList.remove('boot');}},4000);setTimeout(function(){r.classList.remove('boot');},2500);})();`;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  const isVercel = Boolean(process.env.VERCEL);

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
      <body className="flex min-h-dvh flex-col bg-bg text-text antialiased">
        <div id="boot" aria-hidden="true" inert />
        <SkipLink />
        <Header />
        <main id="main" tabIndex={-1} className="relative flex-1 outline-none">
          {children}
        </main>
        <Footer />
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
