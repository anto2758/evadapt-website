import type { Metadata } from 'next';
import styles from './research.module.css';

export const metadata: Metadata = {
  title: 'Research',
  description: 'The open questions guiding BatchWise’s early-stage research into adaptive industrial intelligence.',
};

export default function ResearchPage() {
  return (
    <>
      <header className="container pageHero">
        <p className="eyebrow">Research / Open questions</p>
        <h1 className={styles.headline}>Grounded in research.<br />Built for industry.</h1>
        <p className="lead muted">Computer science, machine learning and process control inform our research into autonomous industrial intelligence.</p>
      </header>

      <section className={`container split ${styles.introduction}`} aria-labelledby="research-approach">
        <h2 id="research-approach" className="eyebrow">Our approach to research</h2>
        <p>Industry changes. Intelligent systems should be able to adapt, respond to unfamiliar faults and learn from experience. We test these ideas carefully, and stay clear about their limits.</p>
      </section>

      <section className={`container ${styles.questions}`} aria-labelledby="questions-title">
        <h2 id="questions-title" className="sectionTitle">Questions guiding our work</h2>
        <ol className={styles.questionList}>
          <li><span className={styles.number} aria-hidden="true">01</span><p>How can industrial systems adapt as conditions change?</p></li>
          <li><span className={styles.number} aria-hidden="true">02</span><p>How should they respond when a fault is unfamiliar?</p></li>
          <li><span className={styles.number} aria-hidden="true">03</span><p>How can experience support better decisions over time?</p></li>
        </ol>
      </section>

      <section className={styles.orange} aria-labelledby="research-environment">
        <div className={`container split ${styles.environment}`}>
          <p className="eyebrow">A place to begin</p>
          <div className={styles.environmentCopy}>
            <h2 id="research-environment" className="sectionTitle">A first environment<br />for research.</h2>
            <p>Our current work begins in a synthetic bioreactor environment. It gives us space to explore ideas. Learning from synthetic work has limits; industrial use requires its own evidence.</p>
          </div>
        </div>
      </section>

      <section className={`container ${styles.collaboration}`} aria-labelledby="research-dialogue">
        <div>
          <h2 id="research-dialogue">Research grows through dialogue.</h2>
          <p className="muted">We welcome conversations with researchers and people close to industrial problems.</p>
        </div>
        <a className="textLink" href="/build-with-us/">Explore collaboration <span aria-hidden="true">↗</span></a>
      </section>
    </>
  );
}
