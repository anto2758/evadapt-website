
import { Arrow } from '@/components/Arrow';
import AnimatedContent from '@/components/react-bits/AnimatedContent';
import { BioreactorStory } from '@/components/BioreactorStory';
import { PhaseTrack } from '@/components/PhaseTrack';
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
          <p className={`eyebrow ${styles.live}`}>Industrial AI · Research in progress</p>
        </div>
        <h1 id="home-title" className={styles.headline}><span>Autonomous intelligence.</span><br /><span>Every batch smarter.</span></h1>
        <div className={styles.introduction}>
          <div className={styles.heroAside}>
            <a data-opening-action className={`button buttonOrange ${styles.earlyLink}`} href="/build-with-us/">{copy.earlyCta} <Arrow /></a>
            <p className={styles.status}>We built and tested our first prototype in a simulated bioreactor.</p>
            <a className="textLink" href="/progress/why-simulation/">Read the simulation update</a>
          </div>
          <div className={styles.introCopy}>
            <p className={styles.intro}>We’re building fully autonomous AI that can respond to faults it has never encountered, learn from every batch, and adapt to the process it operates. Our goal: a plug-and-play system that brings this intelligence to any industry—without rebuilding it for every factory.</p>
          </div>
          <p className={styles.architecture}>A research-led system, not a standalone or fine-tuned LLM. Physical models, machine learning, planning and memory work together—with LLMs as one component.</p>
        </div>
      </section>

      <BioreactorStory />

      <section className={`container section ${styles.valueSection}`} aria-labelledby="research-title">
        <h2 id="research-title" className={`statement ${styles.valueTitle}`}>{copy.valueTitle}</h2>
        <AnimatedContent className="accentRule ledger" distance={10} duration={.38} stagger={.045}>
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
          <PhaseTrack rows={copy.progressRows} current="Current phase" />
          <a className="textLink" href="/progress/">{copy.progressLink} <Arrow /></a>
        </div>
      </section>

      <section className={`dark ${styles.closing}`} id="home-founder" aria-labelledby="build-title">
        <div className="container closingInner" data-closing-content>
          <div><p className="eyebrow">Founder / {publicCopy.collaboration.founderName}</p>
            <h2 id="build-title">From watching a batch<br />to choosing a response.</h2>
          </div>
          <div><p>{copy.closingText}</p>
            <a className="button buttonOrange" href="/build-with-us/">{copy.earlyCta} <Arrow /></a>
          </div>
        </div>
      </section>
    </>
  );
}
