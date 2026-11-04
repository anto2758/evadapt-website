
import { Arrow } from '@/components/Arrow';
import AnimatedContent from '@/components/react-bits/AnimatedContent';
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
          <p className="eyebrow">Industrial AI · Research in progress</p>
        </div>
        <h1 id="home-title" className={styles.headline}><span>Autonomous intelligence.</span><br /><span>Every batch smarter.</span></h1>
        <div className={styles.introduction}>
          <div className={styles.introCopy}>
            <p className={styles.intro}>We’re building fully autonomous AI that can respond to faults it has never encountered, learn from every batch, and adapt to the process it operates. Our goal: a plug-and-play system that brings this intelligence to any industry—without rebuilding it for every factory.</p>
          </div>
          <div className={styles.heroAside}>
            <a data-opening-action className={`button buttonOrange ${styles.earlyLink}`} href="/build-with-us/">{copy.earlyCta} <Arrow /></a>
            <a className="textLink" href="/approach/">Explore the approach <Arrow /></a>
            <p className={styles.status}>Currently developing and testing the<br className={styles.desktopBreak} /> foundations on synthetic processes.</p>
          </div>
          <p className={styles.architecture}>A research-led system, not a standalone or fine-tuned LLM. Physical models, machine learning, planning and memory work together—with LLMs as one component.</p>
        </div>
      </section>

      <BioreactorStory />

      <section className={`container section ${styles.valueSection}`} aria-labelledby="research-title">
        <div><h2 id="research-title" className={`sectionTitle ${styles.valueTitle}`}>{copy.valueTitle}</h2></div>
        <AnimatedContent className={styles.valueDetails} stagger={.08}>
          <p>{copy.vision}</p>
          <p>{copy.value}</p>
          <a className="textLink" href="/research/">{copy.researchLink} <Arrow /></a>
        </AnimatedContent>
      </section>

      <section className={styles.progress} aria-labelledby="progress-title">
        <div className="container section">
          <div className={styles.sectionIntro}>
            <div>
              <h2 id="progress-title" className="sectionTitle">{copy.progressTitle}</h2>
              <p className={styles.sectionCopy}>{copy.progressLead}</p>
            </div>
          </div>
          <ol className={styles.progressRows} data-phase-list>
            {copy.progressRows.map(row => <li key={row.title} data-current-phase={row.status === 'Current phase' ? '' : undefined} className={row.status === 'Current phase' ? styles.currentPhase : undefined}>
              <div className={styles.progressItem}>
              <span className="eyebrow">{row.status}</span><h3>{row.title}</h3><p>{row.text}</p>
              </div>
            </li>)}
          </ol>
          <a className="textLink" href="/progress/">{copy.progressLink} <Arrow /></a>
        </div>
      </section>

      <section className={`container section ${styles.founder}`} aria-labelledby="home-founder">
        <div><h2 id="home-founder" className="sectionTitle">{copy.founderHeading}</h2></div>
        <AnimatedContent className={styles.founderDetails} stagger={.08}>
          <h3>{publicCopy.collaboration.founderName}</h3>
          <p>{copy.founderBio}</p>
          <a className="textLink" href="/build-with-us/">Meet João and build with us <Arrow /></a>
        </AnimatedContent>
      </section>

      <section className={`dark ${styles.closing}`} aria-labelledby="build-title">
        <div className={`container ${styles.closingInner}`} data-closing-content>
          <div>
            <h2 id="build-title">A big ambition.<br />Room for you.</h2>
          </div>
          <div className={styles.closingCopy}>
            <p>{copy.closingText}</p>
            <p className={styles.closingWhyNow}>{copy.closingWhyNow}</p>
            <a className={styles.contactLink} data-button href="/build-with-us/">{copy.closingCta} <Arrow /></a>
            <p className={styles.closingNote}>{copy.closingNote}</p>
          </div>
        </div>
      </section>
    </>
  );
}
