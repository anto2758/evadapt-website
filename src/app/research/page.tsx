
import { Arrow } from '@/components/Arrow';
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
      <header className={`container pageHero ${styles.hero}`}>
        <p className="eyebrow">Research / Open questions</p>
        <h1 className={styles.headline}>Grounded in research.<br />Built for industry.</h1>
        <p className="lead muted">{copy.lead}</p>
      </header>
      <section className={`container split ${styles.introduction}`} aria-labelledby="research-approach" data-motion-group="editorial">
        <h2 id="research-approach">Research with a purpose.</h2>
        <div>{copy.introduction.split(' The ambition').map((paragraph, index) => <p key={paragraph}>{index ? 'The ambition' + paragraph : paragraph}</p>)}</div>
      </section>
      <section className={`container ${styles.questions}`} aria-labelledby="questions-title">
        <h2 id="questions-title" className="sectionTitle">Questions guiding our work</h2>
        <ol className={styles.questionList}>
          {copy.questions.map((question, index) => <li key={question.title} id={questionIds[index]} tabIndex={-1}>
            <div className={styles.questionCopy} data-motion-group="editorial"><h3>{question.title}</h3><p>{question.text}</p></div>
          </li>)}
        </ol>
      </section>
      <section className={styles.orange} aria-labelledby="research-environment">
        <div className={`container split ${styles.environment}`} data-motion-group="commitment">
          <h2 id="research-environment" className="sectionTitle">{copy.environmentTitle}</h2>
          <p className={styles.environmentCopy}>{copy.environment}</p>
        </div>
      </section>
      <section className={`container ${styles.collaboration}`} aria-labelledby="research-dialogue" data-motion-group="invitation">
        <div><h2 id="research-dialogue">{copy.collaborationTitle}</h2><p className="muted">{copy.collaboration}</p></div>
        <a className="textLink" href="/build-with-us/">{copy.collaborationLink} <Arrow /></a>
      </section>
    </>
  );
}
