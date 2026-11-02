import type { Metadata } from 'next';
import styles from './update.module.css';

export const metadata: Metadata = {
  title: 'Why we start in a simulated process',
  description: 'A research note on why BatchWise starts in synthetic processes and how future manufacturing collaboration can shape the work.',
};

export default function SimulationUpdatePage() {
  return (
    <article>
      <header className={`container ${styles.hero}`}>
        <p className="eyebrow muted"><a href="/progress/">Progress</a> / Research note</p>
        <h1 className={styles.headline}>Why we start in a simulated process</h1>
        <div className={styles.rule} aria-hidden="true" />
      </header>
      <div className={`container ${styles.articleContainer}`}>
        <div className={styles.prose}>
          <p>Manufacturing decisions are shaped by a complex mix of changing conditions, practical experience and competing priorities. Before bringing a new idea into that setting, there is value in creating space to explore what a useful tool should help people understand.</p>
          <p>BatchWise begins with early-stage research in synthetic processes. A simulated environment makes it possible to revisit questions, examine different situations and build a shared language for discussing them. It gives the work a deliberate starting point, where ideas can become clearer before they meet the complexity of everyday operations.</p>
          <p>The longer-term ambition is to connect this foundation with people who know manufacturing from the inside. Their questions, constraints and judgement will matter in shaping a product that belongs in real working environments. Starting in simulation is one part of that journey: a way to learn with focus, make the purpose tangible and prepare for meaningful collaboration.</p>
        </div>
      </div>
      <section className={styles.collaboration} aria-labelledby="help-shape">
        <div className={`container ${styles.articleContainer}`}>
          <div className={styles.prose}>
            <h2 id="help-shape" className="sectionTitle">Help shape what comes next.</h2>
            <p>Bring your perspective on manufacturing, research or building useful products.</p>
            <a className="textLink" href="/build-with-us/">Build with us <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>
    </article>
  );
}
