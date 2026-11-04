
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
        <p className="eyebrow muted"><a href="/progress/">Progress</a> / Development note</p>
        <h1 className={styles.headline}>{copy.title}</h1>
        <p className={`eyebrow muted ${styles.byline}`}>João Pedro Gonçalves · Reviewed <time dateTime="2026-11-02">2 November 2026</time></p>
        <div className={styles.rule} aria-hidden="true" />
      </header>
      <div className={`container ${styles.articleContainer}`}>
        <div className={styles.prose} data-motion-group="editorial">{copy.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
      </div>
      <section className={styles.collaboration} aria-labelledby="help-shape">
        <div className={`container ${styles.articleContainer}`}>
          <div className={styles.prose} data-motion-group="editorial">
            <h2 id="help-shape" className="sectionTitle">{copy.collaborationTitle}</h2>
            <p>{copy.collaboration}</p>
            <a className="textLink" href="/build-with-us/">{copy.collaborationLink} <Arrow /></a>
          </div>
        </div>
      </section>
    </article>
  );
}
