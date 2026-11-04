'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ThemeSelector } from './ThemeControls';
import styles from './header.module.css';

const links = [
  { href: '/approach/', label: 'Approach' },
  { href: '/research/', label: 'Research' },
  { href: '/progress/', label: 'Progress' },
  { href: '/eu-first/', label: 'EU first' },
  { href: '/build-with-us/', label: 'Build with us', primary: true },
];

export default function Header() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const actions = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 900px)');
    const closeOnDesktop = () => { setMobile(mobile.matches); if (!mobile.matches) setOpen(false); };
    closeOnDesktop();
    mobile.addEventListener('change', closeOnDesktop);
    return () => mobile.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (!window.matchMedia('(max-width: 900px)').matches) return;
      if (event.key === 'Escape') { setOpen(false); toggle.current?.focus(); }
      if (event.key !== 'Tab') return;
      const items = [...(nav.current?.querySelectorAll<HTMLAnchorElement>('a') ?? []), ...(actions.current?.querySelectorAll<HTMLElement>('select, button') ?? [])].filter(Boolean) as HTMLElement[];
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  return <header className="siteHeader"><div className="container headerInner">
    <a className="brand" href="/" aria-label="Evadapt home"><span className="brandMark" aria-hidden="true" />Evadapt</a>
    <nav ref={nav} id="main-navigation" aria-label="Main navigation" inert={mobile && !open} className={`navigation ${styles.menu}${open ? ' isOpen' : ''}`}>
      <a className="mobileHome" href="/" onClick={() => setOpen(false)}>Home</a>
      {links.map(link => {
        const active = pathname.startsWith(link.href);
        return <a key={link.href} className={`${link.primary ? 'navCta' : ''}${active ? ' active' : ''}`} href={link.href} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}>{link.label}{link.primary && <span aria-hidden="true"> ↗</span>}</a>;
      })}
      <p className="mobileMission eyebrow">European-made.<br />Help advance European tech sovereignty.</p>
    </nav>
    <div className="headerActions" ref={actions}><ThemeSelector />
      <button ref={toggle} className="menuToggle" type="button" aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    </div>
  </div></header>;
}
