import styles from './batch-outcomes.module.css';

// Schematic of the deck's two-ending batch chart (slides 3–4): no measured values.
const FAULT = { x: 230, y: 214 };
const LINES = [
  { key: 'planned', label: 'Planned batch', d: 'M40 286 L140 262 L230 214 L340 160 L470 118 L600 96' },
  { key: 'lost', label: 'Today: lost yield', d: 'M230 214 L340 198 L470 184 L600 176' },
  { key: 'failed', label: 'Today: batch lost', d: 'M230 214 L300 222 L350 252 L382 288' },
  { key: 'response', label: 'Intended response', d: 'M230 214 L290 206 L360 168 L470 124 L600 100' },
];

export function BatchOutcomes({ caption }: { caption: string }) {
  return <figure className={styles.figure}>
    <svg className={styles.chart} viewBox="0 0 640 330" role="img" aria-label="Schematic batch yield over 48 hours. After a fault, the batch either finishes with lost yield or is lost entirely; the intended response brings it back towards the planned yield.">
      <line className={styles.axis} x1="40" y1="304" x2="600" y2="304" />
      <text className={styles.tick} x="40" y="326">HOUR 0</text>
      <text className={styles.tick} x="600" y="326" textAnchor="end">HOUR 48</text>
      <text className={styles.tick} x="40" y="24">YIELD</text>
      {LINES.map(line => <path key={line.key} className={styles[line.key]} d={line.d} />)}
      <path className={styles.cross} d="M372 278 L392 298 M392 278 L372 298" />
      <circle className={styles.fault} cx={FAULT.x} cy={FAULT.y} r="7" />
      <text className={styles.tick} x={FAULT.x - 16} y={FAULT.y - 18} textAnchor="end">FAULT</text>
    </svg>
    <figcaption className={styles.caption}>
      <ul className={styles.legend}>
        {LINES.map(line => <li key={line.key}><svg width="28" height="10" aria-hidden="true"><path className={styles[line.key]} d="M1 5 H27" /></svg>{line.label}</li>)}
      </ul>
      <p>{caption}</p>
    </figcaption>
  </figure>;
}
