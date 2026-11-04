import type { ReactNode } from 'react';

// Shared inner-page hero: live label, title left, lead right.
export function PageIntro({ eyebrow, title, lead, id }: { eyebrow: ReactNode; title: ReactNode; lead: ReactNode; id?: string }) {
  return <header className="container pageIntro">
    <p className="eyebrow liveLabel">{eyebrow}</p>
    <div className="pageIntroGrid">
      <h1 id={id}>{title}</h1>
      <p className="lead">{lead}</p>
    </div>
  </header>;
}
