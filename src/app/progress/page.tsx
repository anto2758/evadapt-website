import type { Metadata } from 'next';
import styles from './progress.module.css';

export const metadata: Metadata = {
  title: 'Progress',
  description: 'Follow BatchWise’s journey from early research in synthetic processes towards future industry collaboration.',
};

export default function ProgressPage() {
  return (
    <>
      <header className={`container pageHero ${styles.hero}`}>
        <p className={`eyebrow ${styles.stage}`}>Early-stage research</p>
        <h1 className={styles.headline}>Follow the journey.</h1>
        <p className="lead muted">A considered path from research in synthetic processes to a useful product, shaped with people who understand manufacturing.</p>
      </header>

      <section className="container" aria-label="The path ahead">
        <ol className={styles.stages}>
          <li>
            <span className={styles.number} aria-hidden="true">01</span>
            <h2>Research foundations</h2>
            <p>Explore how industrial intelligence could adapt to changing conditions.</p>
          </li>
          <li>
            <span className={styles.number} aria-hidden="true">02</span>
            <h2>Prototype development</h2>
            <p>Bring the research into an early prototype of adaptive industrial intelligence.</p>
          </li>
          <li>
            <span className={styles.number} aria-hidden="true">03</span>
            <h2>Future industry collaboration</h2>
            <p>Connect the work with manufacturing expertise and the realities of day-to-day operations.</p>
          </li>
        </ol>
      </section>

      <section className={`container ${styles.updates}`} aria-labelledby="updates-title">
        <h2 id="updates-title" className="sectionTitle">Updates</h2>
        <article className={styles.update}>
          <p className="eyebrow muted">Research note</p>
          <div>
            <h3><a href="/progress/why-simulation/">Why we start in a simulated process</a></h3>
            <p className="muted">A synthetic environment gives early research room to ask better questions before real-world collaboration.</p>
            <a className="textLink" href="/progress/why-simulation/">Read update <span aria-hidden="true">↗</span></a>
          </div>
        </article>
      </section>
    </>
  );
}
