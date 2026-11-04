export function Arrow({ down = false }: { down?: boolean }) {
  return <svg className="linkArrow" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" focusable="false">
    <path d={down ? 'M10 3v14m-5-5 5 5 5-5' : 'M4 16 16 4M5 4h11v11'} stroke="currentColor" strokeWidth="1.5" />
  </svg>;
}
