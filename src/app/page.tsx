import { BioreactorStory } from '@/components/BioreactorStory';
import publicCopy from '@/content/public-pages.json';
import styles from './home.module.css';

export const metadata = {
  title: 'Evadapt — Autonomous intelligence. Every batch smarter.',
  description: 'European-made, research-led autonomous intelligence for manufacturing. Understanding processes, adapting to change and learning across batches.',
};

const copy = publicCopy.home;

export default function HomePage() {
  return (
    <>
      <section className={`container ${styles.hero}`} aria-labelledby="home-title">
        <div className={styles.topline}>
          <p className={styles.europe}><a href="/eu-first/">European-made. Help advance European tech sovereignty.</a></p>
          <p className="eyebrow">Research in progress · Europe</p>
        </div>
        <h1 id="home-title" className={styles.headline}>Autonomous intelligence.<br />Every batch smarter.</h1>
        <div className={styles.introduction}>
          <div className={styles.heroAside}>
            <a className="textLink" href="/approach/">Explore the approach <span className="linkArrow" aria-hidden="true">↗</span></a>
            <a className={`textLink ${styles.earlyLink}`} href="/build-with-us/">{copy.earlyCta} <span className="linkArrow" aria-hidden="true">↗</span></a>
            <p className={styles.status}>Currently developing and testing the<br className={styles.desktopBreak} /> foundations on synthetic processes.</p>
          </div>
          <div className={styles.introCopy}>
            <p className={styles.intro}>We’re building fully autonomous AI that can respond to faults it has never encountered, learn from every batch, and adapt to the process it operates. Our goal: a plug-and-play system that brings this intelligence to any industry—without rebuilding it for every factory.</p>
            <p className={styles.architecture}>A research-led system, not a standalone or fine-tuned LLM. Physical models, machine learning, planning and memory work together—with LLMs as one component.</p>
          </div>
        </div>
        <div className={styles.problem}>
          <h2>{copy.problemTitle}</h2>
          <p>{copy.problem}</p>
        </div>
      </section>

      <BioreactorStory />

      <section className="container section" aria-labelledby="research-title">
        <div className={styles.sectionIntro}>
          <p className="eyebrow">{copy.valueEyebrow}</p>
          <div>
            <h2 id="research-title" className={`sectionTitle ${styles.valueTitle}`}>{copy.valueTitle}</h2>
            <p className={styles.sectionCopy}>{copy.vision}</p>
            <p className={styles.valueCopy}>{copy.value}</p>
            <a className="textLink" href="/research/">{copy.researchLink} <span className="linkArrow" aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className={styles.researchRows}>
          {copy.researchRows.map((row, index) => <a href={row.href} className={styles.researchRow} key={row.href}>
            <span className="eyebrow">0{index + 1}</span><h3>{row.title}</h3><p>{row.text}</p><span className={`linkArrow ${styles.arrow}`} aria-hidden="true">↗</span>
          </a>)}
        </div>
      </section>

      <section className={styles.progress} aria-labelledby="progress-title">
        <div className="container section">
          <div className={styles.sectionIntro}>
            <p className="eyebrow">{copy.progressEyebrow}</p>
            <div>
              <h2 id="progress-title" className="sectionTitle">{copy.progressTitle}</h2>
              <p className={styles.sectionCopy}>{copy.progressLead}</p>
            </div>
          </div>
          <ol className={styles.progressRows}>
            {copy.progressRows.map(row => <li key={row.title}>
              <span className="eyebrow">{row.status}</span><h3>{row.title}</h3><p>{row.text}</p>
            </li>)}
          </ol>
          <a className="textLink" href="/progress/">{copy.progressLink} <span className="linkArrow" aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className={`dark ${styles.closing}`} aria-labelledby="build-title">
        <div className={`container ${styles.closingInner}`}>
          <div>
            <p className="eyebrow">{copy.closingEyebrow}</p>
            <h2 id="build-title">A big ambition.<br />Room for you.</h2>
          </div>
          <div className={styles.closingCopy}>
            <p>{copy.closingText}</p>
            <p className={styles.closingWhyNow}>{copy.closingWhyNow}</p>
            <a className={styles.contactLink} href="/build-with-us/">{copy.closingCta} <span className="linkArrow" aria-hidden="true">↗</span></a>
            <p className={styles.closingNote}>{copy.closingNote}</p>
          </div>
        </div>
      </section>
    </>
  );
}
