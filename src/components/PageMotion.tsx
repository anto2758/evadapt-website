import type { ReactNode } from 'react';

// Headings and blocks do not move on scroll; the bioreactor story is the one animated moment.
export function PageMotion({ children }: { children: ReactNode }) {
  return <main id="content" tabIndex={-1}>{children}</main>;
}
