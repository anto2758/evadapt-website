import type { Metadata } from 'next';
import ContactForm from '@/components/ContactForm';
import styles from './contact.module.css';

export const metadata: Metadata = {
  title: 'Build with us',
  description: 'A big ambition. Room for you. Explore collaborating with Evadapt as a co-founder, manufacturing partner, or research and infrastructure collaborator.',
};

const invitations = [
  ['Co-founders', 'Help turn a research ambition into a useful industrial product.'],
  ['Manufacturing partners', 'Help us understand a real process challenge and what meaningful progress would look like.'],
  ['Research & infrastructure collaborators', 'Explore ideas and build the foundations with European technology and customer control in mind.'],
];

export default function BuildWithUsPage() {
  return (
    <>
      <section className={`container pageHero ${styles.hero}`}>
        <p className="eyebrow">EUROPEAN-MADE / BUILD WITH US</p>
        <h1>A big ambition.<br />Room for you.</h1>
        <p className={`lead ${styles.intro}`}>We’re looking for co-founders, manufacturing partners and people building Europe’s AI infrastructure.</p>
      </section>
      <section aria-label="Ways to build with us" className={styles.invitations}>
        <div className="container">
          {invitations.map(([title, description], index) => (
            <div className={styles.invitation} key={title}>
              <span className={`eyebrow ${styles.number}`} aria-hidden="true">0{index + 1}</span>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
          ))}
        </div>
      </section>
      <section className={`dark section ${styles.contact}`} aria-labelledby="contact-heading">
        <div className={`container ${styles.contactGrid}`}>
          <div className={styles.contactIntro}>
            <p className="eyebrow">START A CONVERSATION</p>
            <h2 id="contact-heading" className="sectionTitle">Tell us what<br />you’d like to build.</h2>
            <p>Interested in working together?<br /><a className="textLink" href="mailto:joao@evadapt.eu">Email joao@evadapt.eu <span aria-hidden="true">↗</span></a></p>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
