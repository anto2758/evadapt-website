import { HomeMotion } from '@/components/HomeMotion';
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
      <HomeMotion />
      <section className={`container ${styles.hero}`} aria-labelledby="home-title">
        <div className={styles.topline}>
          <p className={styles.europe}><a href="/eu-first/">European-made. Help advance European tech sovereignty.</a></p>
          <p className="eyebrow">Industrial AI · Research in progress</p>
        </div>
        <h1 id="home-title" className={styles.headline}><span className={styles.headlineLine}>Autonomous intelligence.</span><br /><span className={styles.headlineLine}>Every batch smarter.</span></h1>
        <div className={styles.introduction}>
          <div className={styles.heroAside}>
            <a className={`button buttonOrange ${styles.earlyLink}`} href="/build-with-us/">{copy.earlyCta} <span className="linkArrow" aria-hidden="true">↗</span></a>
            <a className="textLink" href="/approach/">Explore the approach <span className="linkArrow" aria-hidden="true">↗</span></a>
            <p className={styles.status}>Currently developing and testing the<br className={styles.desktopBreak} /> foundations on synthetic processes.</p>
          </div>
          <div className={styles.introCopy}>
            <p className={styles.intro}>We’re building fully autonomous AI that can respond to faults it has never encountered, learn from every batch, and adapt to the process it operates. Our goal: a plug-and-play system that brings this intelligence to any industry—without rebuilding it for every factory.</p>
            <p className={styles.architecture}>A research-led system, not a standalone or fine-tuned LLM. Physical models, machine learning, planning and memory work together—with LLMs as one component.</p>
          </div>
        </div>
      </section>

      <BioreactorStory />

      <section className={`container section ${styles.valueSection}`} data-reveal="editorial" aria-labelledby="research-title">
        <h2 id="research-title" className={`sectionTitle ${styles.valueTitle}`}>{copy.valueTitle}</h2>
        <div className={styles.valueDetails}>
          <p>{copy.vision}</p>
          <p>{copy.value}</p>
          <a className="textLink" href="/research/">{copy.researchLink} <span className="linkArrow" aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className={styles.progress} aria-labelledby="progress-title">
        <div className="container section">
          <div className={styles.sectionIntro}>
            <div>
              <h2 id="progress-title" className="sectionTitle">{copy.progressTitle}</h2>
              <p className={styles.sectionCopy}>{copy.progressLead}</p>
            </div>
          </div>
          <ol className={styles.progressRows}>
            {copy.progressRows.map(row => <li data-reveal="milestone" key={row.title} className={row.status === 'Current phase' ? styles.currentPhase : undefined}>
              <span className="eyebrow">{row.status}</span><h3>{row.title}</h3><p>{row.text}</p>
            </li>)}
          </ol>
          <a className="textLink" href="/progress/">{copy.progressLink} <span className="linkArrow" aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className={`container section ${styles.founder}`} data-reveal="editorial" aria-labelledby="home-founder">
        <h2 id="home-founder" className="sectionTitle">{copy.founderHeading}</h2>
        <div className={styles.founderDetails}>
          <h3>{publicCopy.collaboration.founderName}</h3>
          <p>{copy.founderBio}</p>
          <a className="textLink" href="/build-with-us/">Meet João and build with us <span className="linkArrow" aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className={`dark ${styles.closing}`} aria-labelledby="build-title">
        <div data-reveal="invitation" className={`container ${styles.closingInner}`}>
          <div>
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
