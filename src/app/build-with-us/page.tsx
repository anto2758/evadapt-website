import { Arrow } from '@/components/Arrow';
import EmailContact from '@/components/EmailContact';
import publicCopy from '@/content/public-pages.json';
import styles from './contact.module.css';

export const metadata = {
  title: 'Meet João Pedro Gonçalves',
  description: 'Meet the process engineer behind Evadapt and discuss the prototype or a recurring manufacturing problem.',
};
const copy = publicCopy.collaboration;
const mailto = (subject: string) => `mailto:${copy.email}?subject=${encodeURIComponent(subject)}`;

export default function BuildWithUsPage() {
  return <>
    <section className={`container ${styles.columns}`} aria-labelledby="contact-heading">
      <div><p className="eyebrow">Founder / Evadapt</p>
        <h1 id="contact-heading">João Pedro<br />Gonçalves</h1>
        <p className={styles.credential}>{copy.founderRole}</p>
      </div>
      <div className={styles.stack} data-motion-group="editorial">
        <p className={styles.lead}>{copy.founderLead}</p><p>{copy.founderBio}</p>
        <EmailContact />
      </div>
    </section>
    <section className={`container ${styles.columns}`} aria-labelledby="pilot-heading" data-motion-group="invitation">
      <article className={styles.stack} id="pilot">
        <p className="eyebrow">{copy.pilot.label}</p><h2 id="pilot-heading" className={styles.secondary}>{copy.pilot.title}</h2><p>{copy.pilot.text}</p>
      </article>
      {copy.invitations.map(item => <article className={styles.stack} id={item.id} key={item.id}>
        <p className="eyebrow">{item.label}</p><h2 className={styles.secondary}>{item.title}</h2><p>{item.text}</p>
        <a className="textLink" href={mailto(item.subject)}>{item.cta} <Arrow /></a>
      </article>)}
    </section>
    <section className="dark" id="incubators" aria-labelledby="investor-heading">
      <div className={`container ${styles.columns}`} data-motion-group="invitation">
        <div><p className="eyebrow">{copy.investor.label}</p><h2 id="investor-heading">{copy.investor.title}</h2></div>
        <div className={styles.stack}><p>{copy.investor.text}</p>
          <a className="textLink" href={mailto(copy.investor.subject)}>{copy.investor.cta} <Arrow /></a>
        </div>
      </div>
    </section>
  </>;
}
