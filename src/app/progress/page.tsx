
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
        <div className="container"><PhaseTrack rows={copy.stages} current="Current phase" heading="h2" draw /></div>
      </section>
      <section className="dark closing" aria-labelledby="progress-invitation">
        <div className="container closingInner">
          <div className="accentTick closingLead">
            <h2 id="progress-invitation" className="sectionTitle">Help shape what comes next.</h2>
            <p>Bring a recurring batch problem, a manufacturing perspective or an introduction to a fermentation team.</p>
            <a className="button buttonOrange" href="/build-with-us/">Talk to us <Arrow /></a>
          </div>
        </div>
      </section>
    </>
  );
}
