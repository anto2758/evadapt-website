
import { Arrow } from '@/components/Arrow';
import { BioreactorStory } from '@/components/BioreactorStory';
import { BatchOutcomes } from '@/components/BatchOutcomes';
import { PageIntro } from '@/components/PageIntro';
import { DecisionLoop } from '@/components/DecisionLoop';
import { PhaseTrack } from '@/components/PhaseTrack';
import publicCopy from '@/content/public-pages.json';
import styles from './approach.module.css';

export const metadata = {
  title: 'Our approach',
  description: 'How Evadapt diagnoses a fault while the batch runs and recommends a recovery within operating limits, and how we deploy it.',
};
const copy = publicCopy.approach;

export default function ApproachPage() {
  return (
    <>
      <PageIntro id="approach-title" eyebrow="Our approach" title={<>Understand the process.<br />Adapt to what changes.</>} lead={copy.lead} />
      <BioreactorStory compact />
      <section className={`container stack ${styles.principles}`} aria-labelledby="approach-principles">
        <div className={styles.split}>
          <h2 id="approach-principles" className="heading2">{copy.principlesTitle}</h2>
          <p>{copy.principlesLead}</p>
        </div>
        <ol className="accentRule ledger ledger4">
          {copy.principles.map((principle, index) => <li key={principle.title}>
            <p className="eyebrow" aria-hidden="true">{String(index + 1).padStart(2, '0')}</p>
            <h3 className="ledgerTitle">{principle.title}</h3><p>{principle.text}</p>
          </li>)}
        </ol>
      </section>
      <section className={`container stack ${styles.decides}`} aria-labelledby="approach-decides">
        <div className={styles.split}>
          <h2 id="approach-decides" className="heading2">{copy.decidesTitle}</h2>
          <p>{copy.decidesLead}</p>
        </div>
        <DecisionLoop />
      </section>
      <section className="container" aria-labelledby="approach-why">
        <div className={styles.split}>
          <h2 id="approach-why" className="heading2 accentTick">{copy.whyTitle}</h2>
          <p>{copy.why}</p>
        </div>
      </section>
      <section className={`container ${styles.chartSection}`} aria-labelledby="approach-outcomes">
        <h2 id="approach-outcomes" className="heading2">{copy.chartTitle}</h2>
        <div className="accentRule"><BatchOutcomes caption={copy.chartCaption} /></div>
      </section>
      <section className={`container ${styles.pathSection}`} aria-labelledby="approach-path">
        <div className={styles.split}>
          <h2 id="approach-path" className="heading2">{copy.pathTitle}</h2>
          <p>{copy.pathLead}</p>
        </div>
        <PhaseTrack rows={copy.path} current="" />
      </section>
      <section className={`container ${styles.context}`} aria-label="How Evadapt is deployed">
        <div className={`accentRule ${styles.contextGrid}`}>
          <div className={styles.links}>
            <a className="textLink" href="/progress/">{copy.links[0]} <Arrow /></a>
            <a className="textLink" href="/build-with-us/">{copy.links[1]} <Arrow /></a>
          </div>
          <p>{copy.context}</p>
        </div>
      </section>
    </>
  );
}
