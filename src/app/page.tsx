
import { Arrow } from '@/components/Arrow';
import { BioreactorStory } from '@/components/BioreactorStory';
import { PhaseTrack } from '@/components/PhaseTrack';
import publicCopy from '@/content/public-pages.json';
import styles from './home.module.css';

export const metadata = {
  title: 'Evadapt — The intelligence that rescues fermentation batches',
  description: 'When a fault appears, Evadapt names the likely cause and recommends a recovery tested against a process model. The operator decides.',
};

const copy = publicCopy.home;

export default function HomePage() {
  return (
    <>
      <section className={`container ${styles.hero}`} aria-labelledby="home-title">
        <div className={styles.topline}>
          <p className={styles.europe}><a href="/eu-first/">European-made. Help advance European tech sovereignty.</a></p>
          <p className={`eyebrow ${styles.live}`}>AI and machine learning for fermentation plants · Prototype tested in simulation</p>
        </div>
        <h1 id="home-title" className={styles.headline}>The intelligence that rescues fermentation batches.</h1>
        <div className={styles.introduction}>
          <div className={styles.heroAside}>
            <a data-opening-action className={`button buttonOrange ${styles.earlyLink}`} href="/build-with-us/">{copy.earlyCta} <Arrow /></a>
            <a className="textLink" href="/progress/why-simulation/">Read the simulation update</a>
          </div>
          <div className={styles.introCopy}>
            <p className={styles.intro}>When a fault appears, Evadapt names the likely cause and recommends a recovery tested against a process model. The operator decides.</p>
          </div>
        </div>
      </section>

      <BioreactorStory />

      <section className={`container section ${styles.valueSection}`} aria-labelledby="research-title">
        <h2 id="research-title" className={`statement ${styles.valueTitle}`}>{copy.valueTitle}</h2>
        <div className="accentRule ledger">
          <div><p className="eyebrow">01 · {copy.valueLabel}</p><p>{copy.value}</p></div>
          <div><p className="eyebrow">02 · {copy.visionLabel}</p><p>{copy.vision}</p><a className="textLink" href="/research/">{copy.researchLink} <Arrow /></a></div>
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
          <PhaseTrack rows={copy.progressRows} current="Current phase" />
          <a className="textLink" href="/progress/">{copy.progressLink} <Arrow /></a>
        </div>
      </section>

      <section className="dark closing" id="home-founder" aria-labelledby="build-title">
        <div className="container closingInner" data-closing-content>
          <div className="accentTick closingLead">
            <div><p className="eyebrow">Founders</p>
              <h2 id="build-title" className="sectionTitle">From watching a batch to choosing a response.</h2>
            </div>
            <a className="button buttonOrange" href="/build-with-us/">{copy.earlyCta} <Arrow /></a>
          </div>
          <div className="closingCopy">
            <ul className={styles.team}>{publicCopy.collaboration.founders.map(person => <li key={person.name}><img src={person.photo} width="293" height="293" alt="" /><span className="eyebrow">{person.name}</span></li>)}</ul>
            <p>{copy.closingText}</p>
          </div>
        </div>
      </section>
    </>
  );
}
