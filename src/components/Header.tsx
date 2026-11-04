'use client';

import { Arrow } from '@/components/Arrow';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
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

  useGSAP(() => {
    if (!open) return;
    const media = gsap.matchMedia();
    media.add('(max-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      // React Bits StaggeredMenu entrance, adapted to our existing accessible navigation.
      gsap.fromTo(nav.current!.querySelectorAll('a, .mobileMission'),
        { yPercent: 65, clipPath: 'inset(0% 0% 100% 0%)' },
        { yPercent: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: .45, stagger: .045, ease: 'power4.out' });
    });
    return () => media.revert();
  }, { scope: nav, dependencies: [open], revertOnUpdate: true });

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 900px)');
    const closeOnDesktop = () => { setMobile(mobile.matches); if (!mobile.matches) setOpen(false); };
    closeOnDesktop();
    mobile.addEventListener('change', closeOnDesktop);
    return () => mobile.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!open || !mobile) return;
    const scroll = { x: window.scrollX, y: window.scrollY };
    const body = document.body;
    const properties = ['position', 'top', 'left', 'width'] as const;
    const previous = properties.map(property => body.style[property]);
    const background = Array.from(document.querySelectorAll<HTMLElement>('main, .siteFooter, .skipLink'));
    const previousInert = background.map(element => element.inert);
    background.forEach(element => { element.inert = true; });
    Object.assign(body.style, { position: 'fixed', top: `-${scroll.y}px`, left: `-${scroll.x}px`, width: '100%' });
    return () => {
      properties.forEach((property, index) => { body.style[property] = previous[index]; });
      background.forEach((element, index) => { element.inert = previousInert[index]; });
      const behavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(scroll.x, scroll.y);
      document.documentElement.style.scrollBehavior = behavior;
    };
  }, [open, mobile]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (!window.matchMedia('(max-width: 900px)').matches) return;
      if (event.key === 'Escape') { setOpen(false); toggle.current?.focus({ preventScroll: true }); }
      if (event.key !== 'Tab') return;
      const items = [...(nav.current?.querySelectorAll<HTMLAnchorElement>('a') ?? []), ...(actions.current?.querySelectorAll<HTMLElement>('select, button') ?? [])].filter(Boolean) as HTMLElement[];
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  return <header className={`siteHeader${open && mobile ? ' menuOpen' : ''}`}>
    <noscript><style>{`
      .menuToggle,.themeSelector{display:none!important}
      @media(max-width:900px){
        .headerInner{flex-wrap:wrap;padding-block:24px}
        .headerActions{display:none}
        .navigation{display:flex!important;flex-basis:100%;flex-direction:column;align-items:stretch;gap:0;opacity:1!important;transform:none!important}
      }
    `}</style></noscript>
    <div className="container headerInner">
    <a className="brand" href="/" aria-label="Evadapt home"><span className="brandMark" aria-hidden="true" />Evadapt</a>
    <nav ref={nav} id="main-navigation" aria-label="Main navigation" inert={mobile && !open} className={`navigation ${styles.menu}${open ? ' isOpen' : ''}`}>
      <a className="mobileHome" href="/" onClick={() => setOpen(false)}>Home</a>
      {links.map(link => {
        const active = pathname.startsWith(link.href);
        return <a key={link.href} className={`${link.primary ? 'navCta' : ''}${active ? ' active' : ''}`} href={link.href} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}>{link.label}{link.primary && <Arrow />}</a>;
      })}
      <p className="mobileMission eyebrow">European-made.<br />Help advance European tech sovereignty.</p>
    </nav>
    <div className="headerActions" ref={actions}><ThemeSelector />
      <button ref={toggle} className="menuToggle" type="button" aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
    </div>
  </div></header>;
}
