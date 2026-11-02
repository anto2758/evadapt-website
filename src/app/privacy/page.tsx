import type { Metadata } from 'next';
import styles from './privacy.module.css';

export const metadata: Metadata = {
  title: 'Privacy notice',
  description: 'How the Evadapt website preview handles contact form drafts and technical requests.',
};

export default function PrivacyPage() {
  return (
    <>
      <section className={`container pageHero ${styles.hero}`}>
        <p className="eyebrow">EVADAPT / WEBSITE PREVIEW</p>
        <h1>Privacy notice.</h1>
        <p className="lead">This website is an early working preview hosted by Scaleway. The contact form lets you try the experience without sending a message.</p>
      </section>
      <section className={`container section ${styles.content}`}>
        <div className="prose">
          <h2>Contact form drafts</h2>
          <p>The form does not submit, email, or save your name, email address, or message. Your draft stays in the page’s memory while you use it and is cleared when you reload or leave the page. Previewing a message does not send it to Evadapt.</p>
          <h2>Tracking and storage</h2>
          <p>This preview does not use analytics, tracking cookies, or local storage to record your contact draft or activity. Your display preference (System, Light or Dark) is stored locally in your browser so it can be remembered on later visits. That preference is not sent to Evadapt.</p>
          <h2>Technical requests</h2>
          <p>Your browser requests page files from our Scaleway hosting. The browser and server may keep technical request logs. Contact form values are not included in those requests.</p>
          <h2>Contact</h2>
          <p>For enquiries, email <a href="mailto:joao@evadapt.eu">joao@evadapt.eu</a>. Email messages are handled through our Scaleway-hosted mailbox.</p>
          <h2>Future changes</h2>
          <p>This notice will be updated before the website contact form accepts messages. It will describe the actual operator, contact details, processing purposes, service providers, retention periods, and applicable rights.</p>
          <a className="textLink" href="/build-with-us/">Back to Build with us <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </>
  );
}
