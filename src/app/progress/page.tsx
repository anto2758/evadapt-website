
import { Arrow } from '@/components/Arrow';
import { PageIntro } from '@/components/PageIntro';
import { PhaseTrack } from '@/components/PhaseTrack';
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
      <PageIntro eyebrow="Prototype progress" title="Follow the journey." lead={copy.lead} />
      <section className={styles.stages} aria-label="Development milestones and current activities">
        <div className="container"><PhaseTrack rows={copy.stages} current="Current phase" heading="h2" /></div>
      </section>
      <section className="container sectionLarge stack" aria-labelledby="updates-title">
        <h2 id="updates-title" className="heading2">{copy.updatesTitle}</h2>
        <article className={`accentRule ${styles.update}`} data-motion-group="journal">
          <p className="eyebrow">{copy.updateLabel}<br />Updated <time dateTime="2026-11-18">18 November 2026</time></p>
          <div>
            <h3 className="ledgerTitle"><a href="/progress/why-simulation/">{copy.updateTitle}</a></h3>
            <p className={styles.summary}>{copy.updateSummary}</p>
            <a className="textLink" href="/progress/why-simulation/">{copy.updateLink} <Arrow /></a>
          </div>
        </article>
      </section>
      <section className="dark closing" aria-labelledby="progress-invitation">
        <div className="container closingInner" data-motion-group="invitation">
          <div className="accentTick closingLead">
            <h2 id="progress-invitation" className="sectionTitle">Help shape what comes next.</h2>
            <a className="button buttonOrange" href="/build-with-us/">Start a conversation <Arrow /></a>
          </div>
          <div className="closingCopy"><p>Bring software, AI and machine learning experience, a manufacturing perspective or an introduction to a fermentation team.</p></div>
        </div>
      </section>
    </>
  );
}
