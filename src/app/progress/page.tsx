import type { Metadata } from 'next';
import publicCopy from '@/content/public-pages.json';
import styles from './progress.module.css';

export const metadata: Metadata = {
  title: 'Progress',
  description: 'Verified development milestones and current activities in Evadapt’s journey towards industrial intelligence.',
};
const copy = publicCopy.progress;

export default function ProgressPage() {
  return (
    <>
      <header className={`container pageHero ${styles.hero}`}>
        <p className={`eyebrow ${styles.stage}`}>Early-stage research</p>
        <h1 className={styles.headline}>Follow the journey.</h1>
        <p className="lead muted">{copy.lead}</p>
      </header>
      <section className="container" aria-label="Development milestones and current activities">
        <ol className={styles.stages}>
          {copy.stages.map((stage, index) => <li key={stage.title}>
            <span className={styles.number} aria-hidden="true">0{index + 1}</span>
            <div><h2>{stage.title}</h2><p className={styles.status}>{stage.status}</p></div>
            <p>{stage.text}</p>
          </li>)}
        </ol>
        <p className={styles.note}>{copy.note}</p>
      </section>
      <section className={`container ${styles.updates}`} aria-labelledby="updates-title">
        <h2 id="updates-title" className="sectionTitle">{copy.updatesTitle}</h2>
        <article className={styles.update}>
          <p className="eyebrow muted">{copy.updateLabel}</p>
          <div>
            <h3><a href="/progress/why-simulation/">{copy.updateTitle}</a></h3>
            <p className="muted">{copy.updateSummary}</p>
            <a className="textLink" href="/progress/why-simulation/">{copy.updateLink} <span aria-hidden="true">↗</span></a>
          </div>
        </article>
      </section>
    </>
  );
}
