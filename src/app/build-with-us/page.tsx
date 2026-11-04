
import { Arrow } from '@/components/Arrow';
import type { Metadata } from 'next';
import EmailContact from '@/components/EmailContact';
import { PageIntro } from '@/components/PageIntro';
import publicCopy from '@/content/public-pages.json';
import styles from './contact.module.css';

export const metadata: Metadata = {
  title: 'Build with us',
  description: 'Help build Evadapt as a technical co-founder or support its founding team through an incubator. Meet the founder and start a conversation.',
};

const copy = publicCopy.collaboration;
const number = (index: number) => String(index + 1).padStart(2, '0');

export default function BuildWithUsPage() {
  return (
    <>
      <PageIntro eyebrow={copy.eyebrow} title={<>A big ambition.<br />Room for you.</>} lead={copy.lead} />
      <section className={`container sectionLarge ${styles.founder}`} aria-labelledby="founder-heading">
        <div className={styles.founderLead}>
          <h2 id="founder-heading" className="heading2">{copy.founderHeading}</h2>
          <dl className={`accentRule ${styles.facts}`}>
            {publicCopy.home.founderFacts.map(fact => <div key={fact.label}><dt className="eyebrow">{fact.label}</dt><dd>{fact.value}</dd></div>)}
          </dl>
        </div>
        <div className={styles.founderDetails} data-motion-group="editorial">
          <div className={styles.founderName}><h3>{copy.founderName}</h3><p className="eyebrow">{copy.founderRole}</p></div>
          <p>{copy.founderBio}</p>
          <a className="textLink" href={copy.linkedinUrl}>LinkedIn <Arrow /></a>
        </div>
      </section>
      <section aria-label="Ways to build with us" className={styles.invitations}>
        <div className="container">
          <div className="accentRule ledger" data-motion-group="invitation">
            {copy.invitations.map(({ id, title, text, cta, subject }, index) => (
              <article id={id} key={id} aria-labelledby={`${id}-heading`} className={styles.invitation}>
                <p className="eyebrow" aria-hidden="true">{number(index)}</p>
                <h2 id={`${id}-heading`} className="ledgerTitle">{title}</h2>
                <p className={styles.body}>{text}</p>
                <a className="textLink" href={`mailto:${copy.email}?subject=${encodeURIComponent(subject)}`}>{cta} <Arrow /></a>
              </article>
            ))}
          </div>
          <div className={styles.secondary}>
            <div><p className="eyebrow" aria-hidden="true">03</p><h2>{copy.secondaryTitle}</h2></div>
            <p>{copy.secondaryText}</p>
          </div>
        </div>
      </section>
      <section className="dark closing" aria-labelledby="contact-heading">
        <div className="container closingInner" data-closing-content>
          <div className="accentTick closingLead">
            <h2 id="contact-heading" className="sectionTitle">{copy.contactHeading}</h2>
            <p className={styles.contactText}>{copy.contactText}</p>
          </div>
          <EmailContact />
        </div>
      </section>
    </>
  );
}
