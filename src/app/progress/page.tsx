
import { Arrow } from '@/components/Arrow';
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
        <ol className={styles.stages} data-phase-list>
          {copy.stages.map(stage => <li key={stage.title} data-current-phase={stage.status === 'Under way' ? '' : undefined}>
            <div><h2>{stage.title}</h2><p className={styles.status}>{stage.status}</p></div>
            <p>{stage.text}</p>
          </li>)}
        </ol>
      </section>
      <section className={styles.journal} aria-labelledby="updates-title">
        <div className={`container ${styles.updates}`}>
        <h2 id="updates-title" className="sectionTitle">{copy.updatesTitle}</h2>
        <article className={styles.update} data-motion-group="journal">
          <p className="eyebrow muted">{copy.updateLabel}<br />Reviewed <time dateTime="2026-11-02">2 November 2026</time></p>
          <div>
            <h3><a href="/progress/why-simulation/">{copy.updateTitle}</a></h3>
            <p className="muted">{copy.updateSummary}</p>
            <a className="textLink" href="/progress/why-simulation/">{copy.updateLink} <Arrow /></a>
          </div>
        </article>
        </div>
      </section>
      <section className="container section" aria-labelledby="progress-invitation">
        <div className="split" data-motion-group="invitation"><h2 id="progress-invitation" className="sectionTitle">Help shape what comes next.</h2><div className="flow"><p className="muted">Bring software and AI experience, a manufacturing perspective or support for an early founding team.</p><a className="textLink" href="/build-with-us/">Start a conversation <Arrow /></a></div></div>
      </section>
    </>
  );
}
