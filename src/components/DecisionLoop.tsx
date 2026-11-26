import styles from './decision-loop.module.css';

// Public version of the Paper board "How Evadapt decides": steps only, no model or algorithm names.
const steps = [
  { name: 'Sense', text: 'Reads the tank’s sensors, read-only.' },
  { name: 'Watch', text: 'Flags anything unfamiliar.' },
  { name: 'Plan', text: 'Tries many recovery plans in a model of the tank, physics corrected by machine learning, and keeps the best.', adviser: true },
  { name: 'Check', text: 'Tests the first move of each plan on many versions of the tank. Only moves that stay within limits pass.' },
  { name: 'Recommend', text: 'Shows the recommendation to the operator, who decides.' },
];

export function DecisionLoop() {
  return <figure className={styles.loop}>
    <div className={styles.body}>
      <div className={styles.stepsCol}>
      <div className={styles.rail} aria-hidden="true"><span>Every 30 min</span></div>
      <ol className={styles.steps}>
        {steps.map((step, index) => <li key={step.name} className={step.adviser ? styles.plan : undefined}>
          <span className="eyebrow">{String(index + 1).padStart(2, '0')}</span>
          <div><h3>{step.name}</h3><p>{step.text}</p></div>
        </li>)}
      </ol>
      </div>
      <aside className={styles.adviser} aria-label="AI adviser">
        <p className="eyebrow">Only on alarm · joins step 03</p>
        <h3>AI adviser</h3>
        <p>Reads the recent history and suggests a recovery idea. Its idea joins the plans and goes through the same check. It advises; it never acts.</p>
      </aside>
    </div>
  </figure>;
}
