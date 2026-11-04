
import { Arrow } from '@/components/Arrow';
import { BioreactorStory } from '@/components/BioreactorStory';
import publicCopy from '@/content/public-pages.json';
import styles from './approach.module.css';

export const metadata = {
  title: 'Our approach',
  description: 'Understand the process. Adapt to what changes. The intended experience behind Evadapt and learning across manufacturing batches.',
};
const copy = publicCopy.approach;

export default function ApproachPage() {
  return (
    <>
      <section className={`container pageHero ${styles.hero}`} aria-labelledby="approach-title">
        <p className="eyebrow">Our approach</p>
        <h1 id="approach-title">Understand the process.<br />Adapt to what changes.</h1>
        <p className={`lead ${styles.lead}`}>{copy.lead}</p>
      </section>
      <BioreactorStory compact />
      <section className={`container ${styles.context}`} aria-label="The plug-and-play ambition" data-motion-group="editorial">
        <p>{copy.context}</p>
        <div className={styles.links}>
          <a className="textLink" href="/research/">{copy.links[0]} <Arrow /></a>
          <a className="textLink" href="/build-with-us/">{copy.links[1]} <Arrow /></a>
        </div>
      </section>
    </>
  );
}
