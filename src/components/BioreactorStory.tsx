import { StoryMotion } from './StoryMotion';
import { BioreactorDrawing } from './BioreactorDrawing';
import styles from './bioreactor-story.module.css';
import publicCopy from '@/content/public-pages.json';

const scenes = [
  { stage: 'Detect', step: 'Batch 1 / Detect', title: 'Oxygen starts to fall.', description: 'Dissolved oxygen drops during the batch. The current model no longer explains what the sensors observe.', short: 'Unexpected change', summary: 'An unfamiliar fault changes the conditions.', offset: 0, plot: 'Oxygen falls' },
  { stage: 'Adapt', step: 'Batch 1 / Adapt', title: 'More air. Less feed.', description: 'In this example, increase aeration and reduce nutrient feed to help dissolved oxygen recover.', short: 'Adaptive response', summary: 'The system adapts its response to the change.', offset: 450, plot: 'Oxygen recovers' },
  { stage: 'Learn', step: 'Batch 2 / Apply learning', title: 'Recognise it earlier next time.', description: 'Use checked knowledge from the previous batch to inform an earlier response. The goal: steadier oxygen.', short: 'Learning across batches', summary: 'Experience informs the next batch.', offset: 850, plot: 'Oxygen steadier' },
];

export function BioreactorStory({ compact = false }: { compact?: boolean }) {
  const prefix = compact ? 'story-approach' : 'story-home';
  const content = <section className={styles.story} aria-label="A conceptual bioreactor story">
    <div className={`container ${styles.layout}`}>
      <div className={styles.stage} data-story-stage>
      <div className={styles.heading}><h2 className={styles.title}>Learning across bioreactor batches</h2><p className={styles.caption}>Concept illustration · not experimental results</p></div>
      <nav className={styles.stageLinks} aria-label="Bioreactor story stages">
        {scenes.map(scene => <a key={scene.stage} href={`#${prefix}-${scene.stage.toLowerCase()}`}>{scene.stage}</a>)}
      </nav>
      <div className={styles.panorama}>
        <div className={styles.track} data-story-track>
        {compact ? <img src="/bioreactor.svg" width="1312" height="430" alt="Three wireframe bioreactors: oxygen falls, a response changes aeration, and a record informs a later batch. Each vessel has the same liquid level." /> : <BioreactorDrawing label="Three bioreactors: oxygen falls, an adaptive response, and learning carried into a later batch. Equal liquid levels." />}
        <span className={styles.plotOne}>Oxygen falls</span><span className={styles.plotTwo}>Oxygen recovers</span><span className={styles.plotThree}>Oxygen steadier</span>
        <><span className={styles.lessFeed}>Less feed</span><span className={styles.moreAir}>More air</span><span className={styles.record}>Incident record</span></>
        </div>
      </div>
      {<div className={styles.frames} data-story-viewport role="img" aria-label="Three bioreactors: oxygen falls, an adaptive response, and learning carried into a later batch. Equal liquid levels.">
        {scenes.map((scene, index) => <div className={styles.frame} data-story-frame={index} key={scene.stage} aria-hidden="true">
          <div className={styles.frameNote}>{scene.step}</div>
          <BioreactorDrawing viewBox={`${scene.offset} 0 ${index === 2 ? 462 : 412} 370`} label={scene.short} experience={index === 2} />
          <p className={styles.frameLabel}>{scene.plot}{index === 1 ? ' · more air, less feed' : index === 2 ? ' · Batch 1 learning' : ''}</p>
        </div>)}
      </div>}
      {<p className={styles.key}>Dissolved oxygen · shared scale · dashed line: reference level</p>}
      <div className={styles.scenes}>{scenes.map((scene, index) => <article id={`${prefix}-${scene.stage.toLowerCase()}`} tabIndex={-1} className={styles.scene} data-stage={scene.stage} data-reveal={compact ? undefined : 'scene'} key={scene.step}>
        <BioreactorDrawing className={styles.mobileImage} viewBox={`${scene.offset} 0 ${index === 2 ? 462 : 412} 370`} label={`${scene.short}: ${scene.plot.toLowerCase()} in a synthetic bioreactor.`} experience={compact && index === 2} />
        <p className={`eyebrow ${styles.step}`}>{scene.step}</p>
        <h3>{compact ? publicCopy.approach.story[index].title : scene.title}</h3>
        <p>{compact ? publicCopy.approach.story[index].text : scene.description}</p>
      </article>)}</div>
      </div>

    </div>
  </section>;
  return <><StoryMotion walkthrough={compact}>{content}</StoryMotion>{compact && <p className={`container eyebrow liveLabel ${styles.concept}`}>{publicCopy.approach.qualification}</p>}</>;
}

export default BioreactorStory;
