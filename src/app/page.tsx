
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
        <h1 id="home-title" className={styles.headline}>The intelligence that rescues fermentation batches.</h1>
        <p className={styles.intro}>When a fault appears, Evadapt names the likely cause and recommends a recovery tested against a process model. The operator decides.</p>
        <a data-opening-action className="button buttonOrange" href="/build-with-us/">{copy.earlyCta} <Arrow /></a>
      </section>

      <BioreactorStory />

      <section className={`container ${styles.figuresSection}`} aria-label="What a lost batch costs">
        <ul className={`accentRule ${styles.figures}`}>{copy.problemFigures.map(item => <li key={item.source}><p>{item.figure}</p><p className="eyebrow muted">{item.source}</p></li>)}</ul>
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
