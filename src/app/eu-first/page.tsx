
import { Arrow } from '@/components/Arrow';
import { PageIntro } from '@/components/PageIntro';
import type { Metadata } from 'next';
import publicCopy from '@/content/public-pages.json';
import styles from './eu-first.module.css';

export const metadata: Metadata = {
  title: 'EU first',
  description: 'Evadapt’s commitments: your data stays on your site or on EU servers, read-only access, European infrastructure.',
};
const copy = publicCopy.euFirst;

export default function EuFirstPage() {
  return <>
    <PageIntro eyebrow={copy.eyebrow} title={copy.title} lead={copy.lead} />
    <section className="container" aria-labelledby="eu-commitments">
      <h2 id="eu-commitments" className="eyebrow">{copy.commitmentsTitle}</h2>
      <ul className="accentRule ledger ledger3">{copy.commitments.map(item => <li key={item.title}><h3 className="ledgerTitle">{item.title}</h3><p>{item.text}</p></li>)}</ul>
    </section>
    <section className={styles.principles} aria-label="Our principles">
      <div className="container">
        <ol className="accentRule ledgerRows">
          {copy.sections.map((section, index) => <li key={section.title}>
            <div className={styles.principleHead}><span className="eyebrow" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><h2 id={`eu-principle-${index}`} className="ledgerTitle">{section.title}</h2></div>
            <div className={styles.principleText}>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
          </li>)}
        </ol>
      </div>
    </section>
    <section className="dark closing" aria-labelledby="eu-invitation">
      <div className="container closingInner">
        <div className="accentTick closingLead">
          <h2 id="eu-invitation" className="sectionTitle">{copy.closingTitle}</h2>
          <div className={styles.links}>
            <a className="button buttonOrange" href="/build-with-us/">{copy.primaryCta} <Arrow /></a>
            <a className="textLink" href="/approach/">{copy.secondaryCta} <Arrow /></a>
          </div>
        </div>
        <div className="closingCopy"><p>{copy.closingText}</p></div>
      </div>
    </section>
  </>;
}
