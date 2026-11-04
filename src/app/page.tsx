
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
const currentIndex = copy.progressRows.findIndex(row => row.status === 'Current phase');

export default function HomePage() {
  return (
    <>
      <section className={`container ${styles.hero}`} aria-labelledby="home-title">
        <div className={styles.topline}>
          <p className={styles.europe}><a href="/eu-first/">European-made. Help advance European tech sovereignty.</a></p>
          <p className={`eyebrow ${styles.live}`}>Industrial AI · Research in progress</p>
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
        <h2 id="research-title" className={`statement ${styles.valueTitle}`}>{copy.valueTitle}</h2>
        <AnimatedContent className={`accentRule ${styles.ledger}`} stagger={.08}>
          <div><p className="eyebrow">01 · {copy.visionLabel}</p><p>{copy.vision}</p></div>
          <div><p className="eyebrow">02 · {copy.valueLabel}</p><p>{copy.value}</p><a className="textLink" href="/research/">{copy.researchLink} <Arrow /></a></div>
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
            {copy.progressRows.map((row, index) => {
              const current = row.status === 'Current phase';
              const state = current ? styles.currentPhase : index < currentIndex ? styles.donePhase : styles.futurePhase;
              return <li key={row.title} data-current-phase={current ? '' : undefined} aria-current={current ? 'step' : undefined} className={state}>
                <span className={styles.marker} aria-hidden="true" />
                <div className={styles.progressItem}>
                  <span className="eyebrow"><span aria-hidden="true">{String(index + 1).padStart(2, '0')} · </span><span>{row.status}</span></span><h3>{row.title}</h3><p>{row.text}</p>
                </div>
              </li>;
            })}
          </ol>
          <a className="textLink" href="/progress/">{copy.progressLink} <Arrow /></a>
        </div>
      </section>

      <section className={`container section ${styles.founder}`} aria-labelledby="home-founder">
        <div className={styles.founderLead}>
          <h2 id="home-founder" className="sectionTitle">{copy.founderHeading}</h2>
          <dl className={`accentRule ${styles.facts}`}>
            {copy.founderFacts.map(fact => <div key={fact.label}><dt className="eyebrow">{fact.label}</dt><dd>{fact.value}</dd></div>)}
          </dl>
        </div>
        <AnimatedContent className={styles.founderDetails} stagger={.08}>
          <div className={styles.founderName}><h3>{publicCopy.collaboration.founderName}</h3><p className="eyebrow">{publicCopy.collaboration.founderRole}</p></div>
          <p>{copy.founderBio}</p>
          <a className="textLink" href="/build-with-us/">Meet João and build with us <Arrow /></a>
        </AnimatedContent>
      </section>

      <section className={`dark ${styles.closing}`} aria-labelledby="build-title">
        <div className={`container ${styles.closingInner}`} data-closing-content>
          <div className={`accentTick ${styles.closingLead}`}>
            <h2 id="build-title" className="statement">A big ambition.<br />Room for you.</h2>
            <a className="button buttonOrange" data-button href="/build-with-us/">{copy.closingCta} <Arrow /></a>
          </div>
          <div className={styles.closingCopy}>
            <p>{copy.closingText}</p>
            <p className={styles.closingWhyNow}>{copy.closingWhyNow}</p>
            <p className={`eyebrow ${styles.closingNote}`}>{copy.closingNote}</p>
          </div>
        </div>
      </section>
    </>
  );
}
