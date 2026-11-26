// → for links inside the site, ↗ for email and external links, ↓ for in-page jumps.
export function Arrow({ down = false, external = false }: { down?: boolean; external?: boolean }) {
  return <svg className={`linkArrow${external ? ' external' : ''}`} width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
    <path d={down ? 'M10 3v14m-5-5 5 5 5-5' : external ? 'M4 16 16 4M5 4h11v11' : 'M3 10h14m-5-5 5 5-5 5'} stroke="currentColor" strokeWidth="1.5" />
  </svg>;
}
