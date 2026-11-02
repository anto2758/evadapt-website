import type { Metadata } from 'next';
import '@fontsource-variable/inter-tight';
import '@fontsource/ibm-plex-mono/400.css';
import './globals.css';
import Header from '@/components/Header';

export const metadata: Metadata = {
  title: { default: 'BatchWise — Autonomous industrial intelligence', template: '%s — BatchWise' },
  description: 'European-made industrial intelligence. Research into adapting to unfamiliar faults and learning across batches.',
  robots: { index: false, follow: false },
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <a className="skipLink" href="#content">Skip to content</a>
    <Header />
    <main id="content" tabIndex={-1}>{children}</main>
    <footer className="siteFooter"><div className="container footerInner">
      <a className="footerBrand" href="/">BatchWise</a>
      <span className="eyebrow">European-made / Industrial intelligence</span>
      <a href="/privacy/">Privacy</a>
    </div></footer>
  </body></html>;
}
