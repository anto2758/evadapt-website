'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/approach/', label: 'Approach' },
  { href: '/research/', label: 'Research' },
  { href: '/progress/', label: 'Progress' },
  { href: '/build-with-us/', label: 'Build with us', primary: true },
];

export default function Header() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 700px)');
    const closeOnDesktop = () => { if (!mobile.matches) setOpen(false); };
    mobile.addEventListener('change', closeOnDesktop);
    return () => mobile.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (!window.matchMedia('(max-width: 700px)').matches) return;
      if (event.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
      if (event.key !== 'Tab') return;
      const items = [toggle.current, ...(nav.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])].filter(Boolean) as HTMLElement[];
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  return <header className="siteHeader"><div className="container headerInner">
    <a className="brand" href="/" aria-label="BatchWise home"><span className="brandMark" aria-hidden="true" />BatchWise</a>
    <button ref={toggle} className="menuToggle" type="button" aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    <nav ref={nav} id="main-navigation" aria-label="Main navigation" className={`navigation${open ? ' isOpen' : ''}`}>
      <a className="mobileHome" href="/" onClick={() => setOpen(false)}>Home</a>
      {links.map(link => {
        const active = pathname.startsWith(link.href);
        return <a key={link.href} className={`${link.primary ? 'navCta' : ''}${active ? ' active' : ''}`} href={link.href} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}>{link.label}{link.primary && <span aria-hidden="true"> ↗</span>}</a>;
      })}
      <p className="mobileMission eyebrow">European-made.<br />Help advance European tech sovereignty.</p>
    </nav>
  </div></header>;
}
