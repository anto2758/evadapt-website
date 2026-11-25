
import { Arrow } from '@/components/Arrow';
import type { Metadata } from 'next';
import publicCopy from '@/content/public-pages.json';
import styles from './privacy.module.css';

export const metadata: Metadata = {
  title: 'Privacy notice',
  description: 'How Evadapt handles direct email links, display preferences and website requests.',
};

export default function PrivacyPage() {
  return (
    <>
      <section className={`container pageHero ${styles.hero}`}>
        <p className="eyebrow liveLabel">Evadapt / Privacy</p>
        <h1>Privacy notice.</h1>
        <p className="lead">This website is hosted by Scaleway in Paris. You can contact us directly through your email app.</p>
      </section>
      <section className={`container section ${styles.content}`}>
        <div className="prose">
          <h2>Contact by email</h2>
          <p>Email links open your email app with our address and a suggested subject. You decide what to write and whether to send it. The website does not collect or submit a message. Emails you send are handled through your email provider and our Scaleway-hosted mailbox.</p>
          <p>The copy button writes the public email address to your clipboard only when you choose it. If copying is unavailable, you can select the address yourself.</p>
          <h2>Tracking and storage</h2>
          <p>This website does not use analytics or tracking cookies. Your display preference (System, Light or Dark) is the only preference stored locally in your browser, so it can be remembered on later visits. That preference is not sent to Evadapt.</p>
          <h2>Technical requests</h2>
          <p>Your browser requests page files from our Scaleway hosting. The browser and server may keep technical request logs. Email composition and sending take place in your email app, outside the website.</p>
          <h2>Who is responsible</h2>
          <p>Evadapt is being founded by João Pedro Gonçalves and Anton Lienhøft Larsen, Copenhagen. Until the company is registered, João Pedro Gonçalves is responsible for personal data handled through this website (the data controller under the GDPR).</p>
          <h2>Contact</h2>
          <p>For enquiries, email <a href={`mailto:${publicCopy.collaboration.email}`}>{publicCopy.collaboration.email}</a>.</p>
          <h2>Future changes</h2>
          <p>We will update this notice if the way the website handles personal information changes.</p>
          <a className="textLink" href="/build-with-us/">Talk to us <Arrow /></a>
        </div>
      </section>
    </>
  );
}
