import { Arrow } from '@/components/Arrow';
import EmailContact from '@/components/EmailContact';
import publicCopy from '@/content/public-pages.json';
import styles from './contact.module.css';

export const metadata = {
  title: 'Talk to us',
  description: 'Meet the founders of Evadapt and talk about the prototype, a pilot or a recurring batch problem.',
};
const copy = publicCopy.collaboration;
const mailto = (subject: string) => `mailto:${copy.email}?subject=${encodeURIComponent(subject)}`;

export default function BuildWithUsPage() {
  return <>
    <section className={`container ${styles.columns}`} aria-labelledby="contact-heading">
      <div><p className="eyebrow">Founders / Evadapt</p>
        <h1 id="contact-heading">Talk to us.</h1>
      </div>
      <div className={styles.stack}>
        <p className={styles.lead}>{copy.founderLead}</p>
        <EmailContact />
      </div>
    </section>
    <section className="container" aria-label="Founders">
      <ul className={`accentRule ledger ${styles.founders}`}>{copy.founders.map(person => <li key={person.name}>
        <img src={person.photo} width="293" height="293" alt={person.name} />
        <p className="eyebrow">Co-founder · Copenhagen</p>
        <h2 className="ledgerTitle">{person.name}</h2>
        <p className={styles.credential}>{person.role}</p>
        <p>{person.bio}</p>
      </li>)}</ul>
    </section>
    <section className={`container ${styles.columns}`}>
      <article className={styles.stack} id="pilot">
        <p className="eyebrow">{copy.pilot.label}</p><h2 id="pilot-heading" className={styles.secondary}>{copy.pilot.title}</h2><p>{copy.pilot.text}</p>
      </article>
      {copy.invitations.map(item => <article className={styles.stack} id={item.id} key={item.id}>
        <p className="eyebrow">{item.label}</p><h2 className={styles.secondary}>{item.title}</h2><p>{item.text}</p>
        <a className="textLink" href={mailto(item.subject)}>{item.cta} <Arrow /></a>
      </article>)}
    </section>
    <section className="dark" id="incubators" aria-labelledby="investor-heading">
      <div className={`container ${styles.columns}`}>
        <div><p className="eyebrow">{copy.investor.label}</p><h2 id="investor-heading">{copy.investor.title}</h2></div>
        <div className={styles.stack}><p>{copy.investor.text}</p>
          <a className="textLink" href={mailto(copy.investor.subject)}>{copy.investor.cta} <Arrow /></a>
        </div>
      </div>
    </section>
  </>;
}
