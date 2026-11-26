import type { CSSProperties } from 'react';
import { Arrow } from './Arrow';
import styles from './phase-track.module.css';

type Row = { status: string; date?: string; title: string; text: string; href?: string };

// Shared by Home and Progress; each page keeps its own approved stage wording.
export function PhaseTrack({ rows, current, heading: Heading = 'h3', draw = false }: { rows: Row[]; current: string; heading?: 'h2' | 'h3'; draw?: boolean }) {
  const currentIndex = rows.findIndex(row => row.status === current);
  return <ol className={`${styles.track}${draw ? ` ${styles.draw}` : ''}`} data-phase-list>
    {rows.map((row, index) => {
      const isCurrent = index === currentIndex;
      const state = isCurrent ? styles.current : index < currentIndex ? styles.done : styles.future;
      return <li key={row.title} data-current-phase={isCurrent ? '' : undefined} aria-current={isCurrent ? 'step' : undefined} className={state} style={{ '--i': index } as CSSProperties}>
        <span className={styles.marker} aria-hidden="true" />
        <div className={styles.item}>
          <span className="eyebrow"><span aria-hidden="true">{String(index + 1).padStart(2, '0')} · </span><span>{row.status}</span>{row.date && <span className={styles.date}> · {row.date}</span>}</span>
          <Heading>{row.title}</Heading>
          {row.href ? <a className="textLink" href={row.href}>{row.text} <Arrow /></a> : <p>{row.text}</p>}
        </div>
      </li>;
    })}
  </ol>;
}
