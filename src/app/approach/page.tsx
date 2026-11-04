
import { Arrow } from '@/components/Arrow';
import { BioreactorStory } from '@/components/BioreactorStory';
import { PageIntro } from '@/components/PageIntro';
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
      <PageIntro id="approach-title" eyebrow="Our approach" title={<>Understand the process.<br />Adapt to what changes.</>} lead={copy.lead} />
      <BioreactorStory compact />
      <section className={`container ${styles.context}`} aria-label="The plug-and-play ambition">
        <div className={`accentRule ${styles.contextGrid}`} data-motion-group="editorial">
          <div className={styles.links}>
            <a className="textLink" href="/research/">{copy.links[0]} <Arrow /></a>
            <a className="textLink" href="/build-with-us/">{copy.links[1]} <Arrow /></a>
          </div>
          <p>{copy.context}</p>
        </div>
      </section>
    </>
  );
}
