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
    <section className={`container ${styles.hero}`} aria-labelledby="contact-heading">
      <p className="eyebrow">Founders / Evadapt</p>
      <h1 id="contact-heading">Talk to us.</h1>
      <p className="lead">{copy.founderLead}</p>
      <EmailContact />
    </section>
    <section className="container" aria-label="Founders">
      <ul className={`accentRule ledger ${styles.founders}`}>{copy.founders.map((person, index) => <li key={person.name}>
        <img src={person.photo} width="293" height="293" alt={person.name} />
        <p className="eyebrow">Co-founder · Copenhagen</p>
        <h2 className="ledgerTitle">{person.name}</h2>
        <p className={styles.credential}>{person.role}</p>
        <p>{person.bio}</p>
        {index === 0 && <a className="textLink" href={copy.linkedinUrl}>LinkedIn <Arrow external /></a>}
      </li>)}</ul>
    </section>
    {copy.invitations.map(item => <section className={`container ${styles.invitation}`} id={item.id} key={item.id} aria-labelledby={`${item.id}-heading`}>
      <div className="accentRule">
        <p className="eyebrow">{item.label}</p>
        <h2 id={`${item.id}-heading`} className="ledgerTitle">{item.title}</h2>
        <p>{item.text}</p>
        <a className="textLink" href={mailto(item.subject)}>{item.cta} <Arrow external /></a>
      </div>
    </section>)}
    <section className="dark closing" id="incubators" aria-labelledby="investor-heading">
      <div className="container closingInner">
        <div className="accentTick closingLead">
          <p className="eyebrow">{copy.investor.label}</p>
          <h2 id="investor-heading" className="sectionTitle">{copy.investor.title}</h2>
          <p>{copy.investor.text}</p>
          <a className="textLink" href={mailto(copy.investor.subject)}>{copy.investor.cta} <Arrow external /></a>
        </div>
      </div>
    </section>
  </>;
}
