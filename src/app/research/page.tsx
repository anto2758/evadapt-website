import type { Metadata } from 'next';
import publicCopy from '@/content/public-pages.json';
import styles from './research.module.css';

export const metadata: Metadata = {
  title: 'Research',
  description: 'The questions and broad foundations guiding Evadapt’s research into adaptive industrial intelligence.',
};
const copy = publicCopy.research;
const questionIds = ['unfamiliar-faults', 'changing-conditions', 'learning-across-batches'];

export default function ResearchPage() {
  return (
    <>
      <header className="container pageHero">
        <p className="eyebrow">Research / Open questions</p>
        <h1 className={styles.headline}>Grounded in research.<br />Built for industry.</h1>
        <p className="lead muted">{copy.lead}</p>
      </header>
      <section className={`container split ${styles.introduction}`} aria-labelledby="research-approach">
        <h2 id="research-approach" className="eyebrow">Our approach to research</h2>
        <p>{copy.introduction}</p>
      </section>
      <section className={`container ${styles.questions}`} aria-labelledby="questions-title">
        <h2 id="questions-title" className="sectionTitle">Questions guiding our work</h2>
        <ol className={styles.questionList}>
          {copy.questions.map((question, index) => <li key={question.title} id={questionIds[index]} tabIndex={-1}>
            <span className={styles.number} aria-hidden="true">0{index + 1}</span>
            <div className={styles.questionCopy}><h3>{question.title}</h3><p>{question.text}</p></div>
          </li>)}
        </ol>
      </section>
      <section className={styles.orange} aria-labelledby="research-environment">
        <div className={`container split ${styles.environment}`}>
          <p className="eyebrow">A place to begin</p>
          <div className={styles.environmentCopy}>
            <h2 id="research-environment" className="sectionTitle">{copy.environmentTitle}</h2>
            <p>{copy.environment}</p>
          </div>
        </div>
      </section>
      <section className={`container ${styles.collaboration}`} aria-labelledby="research-dialogue">
        <div><h2 id="research-dialogue">{copy.collaborationTitle}</h2><p className="muted">{copy.collaboration}</p></div>
        <a className="textLink" href="/build-with-us/">{copy.collaborationLink} <span className="linkArrow" aria-hidden="true">↗</span></a>
      </section>
    </>
  );
}
