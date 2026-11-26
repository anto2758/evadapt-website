import type { Metadata } from 'next';
import '@fontsource-variable/inter-tight';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import Header from '@/components/Header';
import { BrandLogo } from '@/components/BrandLogo';
import { PageMotion } from '@/components/PageMotion';
import { WebsiteThemeProvider } from '@/components/ThemeControls';

export const metadata: Metadata = {
  metadataBase: new URL('https://evadapt.eu'),
  title: { default: 'Evadapt — Physics, machine learning and AI for fermentation', template: '%s — Evadapt' },
  description: 'Evadapt diagnoses fermentation faults while the batch runs and recommends the recovery, using physics, machine learning and AI. European-made.',
  openGraph: { siteName: 'Evadapt', type: 'website', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Evadapt: the intelligence that rescues fermentation batches.' }] },
  robots: { index: true, follow: true },
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head>
    {/* The logo reveal plays when someone arrives at Home, not each time they return to it from another page. */}
    <script dangerouslySetInnerHTML={{ __html: "try{if(location.pathname==='/'&&document.referrer&&new URL(document.referrer).origin===location.origin)document.documentElement.setAttribute('data-logo-seen','')}catch(e){}" }} />
  </head><body><WebsiteThemeProvider>
    <a className="skipLink" href="#content">Skip to content</a>
    <Header />
    <PageMotion>{children}</PageMotion>
    <footer className="siteFooter"><div className="container footerInner">
      <a className="footerBrand" href="/" aria-label="Evadapt home"><BrandLogo id="footer-logo" /></a>
      <span className="footerNote">Evadapt is being founded by João Pedro Gonçalves and Anton Lienhøft Larsen, Copenhagen.</span>
      <div className="footerLinks"><a href="/eu-first/">EU first</a><a href="/privacy/">Privacy</a></div>
    </div></footer>
  </WebsiteThemeProvider></body></html>;
}
