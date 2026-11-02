import { BioreactorStory } from '@/components/BioreactorStory';
import styles from './home.module.css';

export const metadata = {
  title: 'Evadapt — Autonomous intelligence. Every batch smarter.',
  description: 'European-made, research-led autonomous intelligence for manufacturing. Understanding processes, adapting to change and learning across batches.',
};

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
            <a className="textLink" href="/approach/">Explore the approach <span aria-hidden="true">↗</span></a>
            <p className={styles.status}>Currently developing and testing the<br className={styles.desktopBreak} /> foundations on synthetic processes.</p>
          </div>
          <div className={styles.introCopy}>
            <p className={styles.intro}>We’re building fully autonomous AI that can respond to faults it has never encountered, learn from every batch, and adapt to the process it operates. Our goal: a plug-and-play system that brings this intelligence to any industry—without rebuilding it for every factory.</p>
            <p className={styles.architecture}>A research-led system, not a standalone or fine-tuned LLM. Physical models, machine learning, planning and memory work together—with LLMs as one component.</p>
          </div>
        </div>
      </section>

      <BioreactorStory />

      <section className="container section" aria-labelledby="research-title">
        <div className={styles.sectionIntro}>
          <p className="eyebrow">02 / The research</p>
          <div>
            <h2 id="research-title" className="sectionTitle">Grounded in physics.<br />Built to keep learning.</h2>
            <p className={styles.sectionCopy}>We’re exploring how AI can help manufacturing processes understand change and learn from experience. We test ideas in synthetic processes, asking what works and where the limits remain.</p>
            <a className="textLink" href="/research/">Explore the research <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div className={styles.researchRows}>
          <a href="/research/" className={styles.researchRow}>
            <span className="eyebrow">01</span><h3>Understand the process</h3><p>Build a clearer picture of how a process behaves.</p><span className={styles.arrow} aria-hidden="true">↗</span>
          </a>
          <a href="/research/" className={styles.researchRow}>
            <span className="eyebrow">02</span><h3>Respond to change</h3><p>Explore how to adapt when conditions become unfamiliar.</p><span className={styles.arrow} aria-hidden="true">↗</span>
          </a>
          <a href="/research/" className={styles.researchRow}>
            <span className="eyebrow">03</span><h3>Learn from experience</h3><p>Investigate how each batch can inform the next.</p><span className={styles.arrow} aria-hidden="true">↗</span>
          </a>
        </div>
      </section>

      <section className={styles.progress} aria-labelledby="progress-title">
        <div className="container section">
          <div className={styles.sectionIntro}>
            <p className="eyebrow">03 / Building Evadapt</p>
            <div>
              <h2 id="progress-title" className="sectionTitle">Follow the work.<br className={styles.mobileBreak} /> Not just the promise.</h2>
              <p className={styles.sectionCopy}>A public view of our questions, ambition and next steps.</p>
            </div>
          </div>
          <ol className={styles.progressRows}>
            <li><span className="eyebrow">Foundation</span><h3>Build the foundations</h3><p>Explore ideas in synthetic processes.</p></li>
            <li><span className="eyebrow">Proof of concept</span><h3>Test the ambition</h3><p>Understand what works and what needs to improve.</p></li>
            <li><span className="eyebrow">Future pilots</span><h3>Learn with manufacturing teams</h3><p>Find a bounded problem with measurable value.</p></li>
          </ol>
          <div className={styles.progressBottom}>
            <p className={styles.milestoneNote}>A broad direction for the work, not a report of completed milestones.</p>
            <a className="textLink" href="/progress/">Follow the journey <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>

      <section className={`dark ${styles.closing}`} aria-labelledby="build-title">
        <div className={`container ${styles.closingInner}`}>
          <div>
            <p className="eyebrow">04 / Build with us</p>
            <h2 id="build-title">A big ambition.<br />Room for you.</h2>
          </div>
          <div className={styles.closingCopy}>
            <p>We’re looking for co-founders, manufacturing partners and people building Europe’s AI infrastructure.</p>
            <a className={styles.contactLink} href="/build-with-us/">Build with us <span aria-hidden="true">↗</span></a>
            <p className={styles.closingNote}>EU-first technology / Customer-data privacy</p>
          </div>
        </div>
      </section>
    </>
  );
}
