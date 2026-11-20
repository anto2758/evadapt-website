import type { Metadata } from 'next';
import '@fontsource-variable/inter-tight';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import Header from '@/components/Header';
import { BrandLogo } from '@/components/BrandLogo';
import { PageMotion } from '@/components/PageMotion';
import { WebsiteThemeProvider } from '@/components/ThemeControls';

export const metadata: Metadata = {
  title: { default: 'Evadapt — Autonomous industrial intelligence', template: '%s — Evadapt' },
  description: 'European-made industrial intelligence. Research into adapting to unfamiliar faults and learning across batches.',
  robots: { index: true, follow: true },
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body><WebsiteThemeProvider>
    <a className="skipLink" href="#content">Skip to content</a>
    <Header />
    <PageMotion>{children}</PageMotion>
    <footer className="siteFooter"><div className="container footerInner">
      <a className="footerBrand" href="/" aria-label="Evadapt home"><BrandLogo id="footer-logo" /></a>
      <span className="eyebrow">European-made / Industrial intelligence</span>
      <div className="footerLinks"><a href="/eu-first/">EU first</a><a href="/privacy/">Privacy</a></div>
    </div></footer>
  </WebsiteThemeProvider></body></html>;
}
