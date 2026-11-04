
import { Arrow } from '@/components/Arrow';
import type { Metadata } from 'next';
import publicCopy from '@/content/public-pages.json';
import styles from './update.module.css';

export const metadata: Metadata = {
  title: 'Why we start in a simulated process',
  description: 'How Evadapt’s synthetic bioreactor environment supports prototype development and the path towards industry collaboration.',
};
const copy = publicCopy.update;

export default function SimulationUpdatePage() {
  return (
    <article>
      <header className={`container ${styles.hero}`}>
        <p className="eyebrow liveLabel"><a href="/progress/">Progress</a> / Development note</p>
        <h1 className={styles.headline}>{copy.title}</h1>
      </header>
      <div className={`container ${styles.body}`}>
        <div className={`accentRule ${styles.grid}`}>
          <p className="eyebrow">João Pedro Gonçalves · Reviewed <time dateTime="2026-11-02">2 November 2026</time></p>
          <div className={styles.prose} data-motion-group="editorial">{copy.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
        </div>
      </div>
      <section className={`container ${styles.collaboration}`} aria-labelledby="help-shape">
        <div className={styles.grid} data-motion-group="editorial">
          <h2 id="help-shape" className="heading2 accentTick">{copy.collaborationTitle}</h2>
          <div className={styles.collaborationCopy}>
            <p>{copy.collaboration}</p>
            <a className="textLink" href="/build-with-us/">{copy.collaborationLink} <Arrow /></a>
          </div>
        </div>
      </section>
    </article>
  );
}
