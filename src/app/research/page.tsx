
import { Arrow } from '@/components/Arrow';
import { PageIntro } from '@/components/PageIntro';
import type { Metadata } from 'next';
import publicCopy from '@/content/public-pages.json';
import styles from './research.module.css';

export const metadata: Metadata = {
  title: 'Research',
  description: 'The questions and broad foundations guiding Evadapt’s research into adaptive industrial intelligence.',
};
const copy = publicCopy.research;
const questionIds = ['unfamiliar-faults', 'changing-conditions', 'learning-across-batches'];
const number = (index: number) => String(index + 1).padStart(2, '0');

export default function ResearchPage() {
  const introduction = copy.introduction.split(' The ambition').map((paragraph, index) => index ? 'The ambition' + paragraph : paragraph);
  return (
    <>
      <PageIntro eyebrow="Research / Open questions" title={<>Grounded in research.<br />Built for industry.</>} lead={copy.lead} />
      <section className="container sectionLarge stack" aria-labelledby="research-approach">
        <h2 id="research-approach" className="sectionTitle">Research with a purpose.</h2>
        <div className="accentRule ledger" data-motion-group="editorial">
          {introduction.map((paragraph, index) => <div key={paragraph}><p className="eyebrow">{number(index)}</p><p>{paragraph}</p></div>)}
        </div>
      </section>
      <section className={`container stack ${styles.questions}`} aria-labelledby="questions-title">
        <h2 id="questions-title" className="heading2">Questions guiding our work.</h2>
        <ol className="accentRule ledger ledger3" data-motion-group="editorial">
          {copy.questions.map((question, index) => <li key={question.title} id={questionIds[index]} tabIndex={-1} className={styles.question}>
            <span className={styles.numeral} aria-hidden="true">{number(index)}</span>
            <h3>{question.title}</h3><p>{question.text}</p>
          </li>)}
        </ol>
      </section>
      <section className={styles.environment} aria-labelledby="research-environment">
        <div className={`container ${styles.environmentGrid}`} data-motion-group="commitment">
          <h2 id="research-environment" className="heading2 accentTick">{copy.environmentTitle}</h2>
          <p className={styles.environmentCopy}>{copy.environment}</p>
        </div>
      </section>
      <section className="dark closing" aria-labelledby="research-dialogue">
        <div className="container closingInner" data-motion-group="invitation">
          <div className="accentTick closingLead">
            <h2 id="research-dialogue" className="sectionTitle">{copy.collaborationTitle}</h2>
            <a className="button buttonOrange" href="/build-with-us/">{copy.collaborationLink} <Arrow /></a>
          </div>
          <div className="closingCopy"><p>{copy.collaboration}</p></div>
        </div>
      </section>
    </>
  );
}
