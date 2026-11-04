import type { Metadata } from 'next';
import EmailContact from '@/components/EmailContact';
import publicCopy from '@/content/public-pages.json';
import styles from './contact.module.css';

export const metadata: Metadata = {
  title: 'Build with us',
  description: 'Help build Evadapt as a technical co-founder or support its founding team through an incubator. Meet the founder and start a conversation.',
};

const copy = publicCopy.collaboration;

export default function BuildWithUsPage() {
  return (
    <>
      <section className={`container pageHero ${styles.hero}`}>
        <p className="eyebrow">{copy.eyebrow}</p>
        <div className={styles.heroGrid}>
          <h1>A big ambition.<br />Room for you.</h1>
          <div className={styles.introduction}>
          <h2 className={styles.founderName}>{copy.founderName}</h2>
          <p className={styles.founderRole}>{copy.founderRole}</p>
          <p className="lead">{copy.lead}</p>
          <a className={`button buttonOrange ${styles.heroEmail}`} href={`mailto:${copy.email}?subject=${encodeURIComponent(copy.generalSubject)}`}>Email João <span className="linkArrow" aria-hidden="true">↗</span></a>
          <nav aria-label="Collaboration opportunities" className={styles.audienceLinks}>
            {copy.invitations.map(({ id, title }) => (
              <a className="textLink" href={`#${id}`} key={id}>{title} <span className="linkArrow" aria-hidden="true">↓</span></a>
            ))}
          </nav>
          </div>
        </div>
      </section>
      <section className={`container section ${styles.founder}`} aria-labelledby="founder-heading">
        <h2 id="founder-heading" className="sectionTitle">{copy.founderHeading}</h2>
        <div className={styles.founderDetails}>
          <p>{copy.founderBio}</p>
          <a className="textLink" href={copy.linkedinUrl}>LinkedIn <span className="linkArrow" aria-hidden="true">↗</span></a>
        </div>
      </section>
      <section aria-label="Ways to build with us" className={styles.invitations}>
        <div className="container">
          {copy.invitations.map(({ id, title, text, cta, subject }) => (
            <article className={styles.invitation} id={id} key={id} aria-labelledby={`${id}-heading`}>
              <h2 id={`${id}-heading`}>{title}</h2>
              <div className={styles.invitationDetails}>
                <p>{text}</p>
                <a className="textLink" href={`mailto:${copy.email}?subject=${encodeURIComponent(subject)}`}>{cta} <span className="linkArrow" aria-hidden="true">↗</span></a>
              </div>
            </article>
          ))}
          <div className={styles.secondary}>
            <h2>{copy.secondaryTitle}</h2>
            <p>{copy.secondaryText}</p>
          </div>
        </div>
      </section>
      <section className="dark section" aria-labelledby="contact-heading">
        <div className={`container ${styles.contactGrid}`}>
          <div className={styles.contactIntro}>
            <p className="eyebrow">Start a conversation</p>
            <h2 id="contact-heading" className="sectionTitle">{copy.contactHeading}</h2>
            <p>{copy.contactText}</p>
          </div>
          <EmailContact />
        </div>
      </section>
    </>
  );
}
