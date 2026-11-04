
import { Arrow } from '@/components/Arrow';
import type { Metadata } from 'next';
import publicCopy from '@/content/public-pages.json';
import styles from './eu-first.module.css';

export const metadata: Metadata = {
  title: 'EU first',
  description: 'Evadapt’s European-first mission: advancing tech sovereignty through research, practical technology choices and customer control.',
};
const copy = publicCopy.euFirst;

export default function EuFirstPage() {
  return <>
    <header className="container pageHero">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1 className={styles.headline}>{copy.title}</h1>
      <p className="lead muted">{copy.lead}</p>
    </header>
    <div>
      {copy.sections.map((section, index) => <section className={index === 1 ? styles.commitment : undefined} key={section.title} aria-labelledby={`eu-principle-${index}`}>
        <div className={`container ${styles.principle}`} data-motion-group="commitment">
        <h2 id={`eu-principle-${index}`}>{section.title}</h2>
        <div>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
        </div>
      </section>)}
    </div>
    <section className={`container section ${styles.closing}`} aria-labelledby="eu-invitation" data-motion-group="invitation">
      <h2 id="eu-invitation">{copy.closingTitle}</h2>
      <div><p className="muted">{copy.closingText}</p><div className={styles.links}>
        <a className="textLink" href="/build-with-us/">{copy.primaryCta} <Arrow /></a>
        <a className="textLink" href="/research/">{copy.secondaryCta} <Arrow /></a>
      </div></div>
    </section>
  </>;
}
