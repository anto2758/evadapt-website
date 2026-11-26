
import { Arrow } from '@/components/Arrow';
import { BioreactorStory } from '@/components/BioreactorStory';
import { PageIntro } from '@/components/PageIntro';
import { DecisionLoop } from '@/components/DecisionLoop';
import { DrawOnce } from '@/components/DrawOnce';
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
      <section className={`container stack ${styles.decides}`} aria-labelledby="approach-decides">
        <div className={styles.split}>
          <h2 id="approach-decides" className="heading2">{copy.decidesTitle}</h2>
          <p>{copy.decidesLead}</p>
        </div>
        <DrawOnce><DecisionLoop /></DrawOnce>
      </section>
      <section className={`container ${styles.why}`} aria-labelledby="approach-why">
        <div className={styles.split}>
          <h2 id="approach-why" className="heading2 accentTick">{copy.whyTitle}</h2>
          <p>{copy.why}</p>
        </div>
      </section>
      <section className="dark closing" aria-labelledby="approach-context">
        <div className="container closingInner">
          <div className="accentTick closingLead">
            <h2 id="approach-context" className="sectionTitle">{copy.contextTitle}</h2>
            <p>{copy.context}</p>
            <a className="button buttonOrange" href="/build-with-us/">Talk to us <Arrow /></a>
            <a className="textLink" href="/progress/">{copy.links[0]} <Arrow /></a>
          </div>
        </div>
      </section>
    </>
  );
}
