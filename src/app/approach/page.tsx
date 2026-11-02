import { BioreactorStory } from '@/components/BioreactorStory';
import styles from './approach.module.css';

export const metadata = {
  title: 'Our approach — BatchWise',
  description: 'Understand the process. Adapt to what changes. Explore the ambition behind BatchWise and learning across manufacturing batches.',
};

export default function ApproachPage() {
  return (
    <>
      <section className={`container pageHero ${styles.hero}`} aria-labelledby="approach-title">
        <p className="eyebrow">Our approach</p>
        <h1 id="approach-title">Understand the process.<br />Adapt to what changes.</h1>
        <p className={`lead ${styles.lead}`}>Our ambition is to understand a process, respond to unfamiliar faults, and learn across batches.</p>
      </section>
      <section className={`container ${styles.principles}`} aria-label="Three parts of the ambition">
        <div className={styles.row}>
          <span className="eyebrow">01</span><h2>Understand</h2><p>Build a clearer picture of how a process behaves.</p>
        </div>
        <div className={styles.row}>
          <span className="eyebrow">02</span><h2>Respond</h2><p>Adapt when unfamiliar faults change the conditions.</p>
        </div>
        <div className={styles.row}>
          <span className="eyebrow">03</span><h2>Learn</h2><p>Carry useful understanding from one batch to the next.</p>
        </div>
      </section>
      <BioreactorStory compact />
      <section className={`container ${styles.context}`} aria-label="About this illustration">
        <p>A conceptual illustration of the ambition. Our work is early research using synthetic data.</p>
        <div className={styles.links}>
          <a className="textLink" href="/research/">Explore the research <span aria-hidden="true">↗</span></a>
          <a className="textLink" href="/progress/">Follow the journey <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </>
  );
}
