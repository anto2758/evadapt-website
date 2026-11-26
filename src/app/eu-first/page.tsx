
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
    <section className={`container ${styles.commitments}`} aria-label="Our commitments">
      <ol className="accentRule ledgerRows">
        {copy.commitments.map((item, index) => <li key={item.title}>
          <div className={styles.head}><span className="eyebrow" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><h2 className="ledgerTitle">{item.title}</h2></div>
          <p className={styles.text}>{item.text}</p>
        </li>)}
      </ol>
    </section>
    <section className="dark closing" aria-labelledby="eu-invitation">
      <div className="container closingInner">
        <div className="accentTick closingLead">
          <h2 id="eu-invitation" className="sectionTitle">{copy.closingTitle}</h2>
          <p>{copy.closingText}</p>
          <a className="button buttonOrange" href="/build-with-us/">{copy.primaryCta} <Arrow /></a>
        </div>
      </div>
    </section>
  </>;
}
