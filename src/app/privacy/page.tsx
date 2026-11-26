
import { PageIntro } from '@/components/PageIntro';
import type { Metadata } from 'next';
import publicCopy from '@/content/public-pages.json';
import styles from './privacy.module.css';

export const metadata: Metadata = {
  title: 'Privacy notice',
  description: 'How Evadapt handles email, display preferences and website requests, and your rights.',
};
const email = publicCopy.collaboration.email;

export default function PrivacyPage() {
  return (
    <>
      <PageIntro eyebrow="Evadapt / Privacy" title="Privacy notice." lead="This website is hosted by Scaleway in Paris. It has no forms, analytics or tracking cookies." />
      <section className={`container section ${styles.content}`}>
        <div className="prose">
          <p className="eyebrow muted">Updated <time dateTime="2026-11-26">26 November 2026</time></p>
          <h2>Email</h2>
          <p>Email links open your email app with our address and a suggested subject. You decide what to write and whether to send it. The copy button writes our public address to your clipboard only when you choose it. If you email us, we use your message and address to reply, because answering your enquiry is our legitimate interest. Emails are handled through your email provider and our Scaleway-hosted mailbox, and we keep them while the conversation is useful or until you ask us to delete them.</p>
          <h2>Storage and logs</h2>
          <p>Your display preference (System, Light or Dark) is the only thing this website stores in your browser, and it is never sent to us. When you load a page, your browser requests files from our Scaleway hosting, which keeps technical request logs for a limited period to run and protect the website.</p>
          <h2>Who is responsible</h2>
          <p>Evadapt is being founded by João Pedro Gonçalves and Anton Lienhøft Larsen, Copenhagen. Until the company is registered, João Pedro Gonçalves is responsible for personal data handled through this website (the data controller under the GDPR). Contact: <a href={`mailto:${email}`}>{email}</a>.</p>
          <h2>Your rights</h2>
          <p>You can ask to see, correct or delete the personal data we hold about you, ask us to limit or stop using it, and ask for a copy you can take elsewhere. Email us to do any of these. You can also complain to the Danish Data Protection Agency (Datatilsynet). We will update this notice if the way the website handles personal data changes.</p>
        </div>
      </section>
    </>
  );
}
