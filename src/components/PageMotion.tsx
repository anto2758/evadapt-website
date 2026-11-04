'use client';

import { useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export function PageMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLElement>(null);
  const pathname = usePathname();
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const root = scope.current!;
      const splits = Array.from(root.querySelectorAll('h1,h2')).filter(heading => !heading.closest('[data-phase-list], [data-motion-group]')).map(heading => SplitText.create(heading, {
        type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'motionLine',
        onSplit: split => gsap.from(split.lines, {
          yPercent: 110, duration: .8, stagger: .09, ease: 'power3.out',
          scrollTrigger: { trigger: heading, start: 'top 94%', once: true },
        }),
      }));
      const groups = gsap.utils.toArray<HTMLElement>('[data-motion-group]', root);
      groups.forEach(group => {
        group.dataset.motionReady = 'true';
        const kind = group.dataset.motionGroup;
        const children = Array.from(group.children);
        const timeline = gsap.timeline({ scrollTrigger: { trigger: group, start: 'top 88%', once: true } });
        if (kind === 'commitment') {
          children.forEach((child, index) => timeline.from(child, { x: index ? 20 : -20, duration: .85, ease: 'power3.out' }, index * .12));
        } else if (kind === 'journal') {
          timeline.from(children, { x: 20, duration: .65, stagger: .14, ease: 'power3.out' });
        } else {
          timeline.from(children, { y: kind === 'invitation' ? 40 : 24, duration: .75, stagger: .12, ease: 'power3.out' });
        }
      });
      root.querySelectorAll('[data-phase-list] > li').forEach(row => {
        gsap.from(row, {
          y: row.hasAttribute('data-current-phase') ? 64 : 32,
          scale: row.hasAttribute('data-current-phase') ? .94 : 1,
          duration: .85, ease: 'power3.out',
          scrollTrigger: { trigger: row, start: 'top 92%', once: true },
        });
      });
      const closing = root.querySelector('[data-closing-content]');
      if (closing) gsap.from(closing, {
        y: 80, ease: 'none',
        scrollTrigger: { trigger: closing.parentElement, start: 'top bottom', end: 'top 35%', scrub: true },
      });
      const footer = document.querySelector('.footerInner');
      if (footer) gsap.from(footer, {
        y: 32, ease: 'none',
        scrollTrigger: { trigger: footer.parentElement, start: 'top bottom', end: 'clamp(bottom bottom)', scrub: true },
      });
      return () => {
        splits.forEach(split => split.revert());
        groups.forEach(group => delete group.dataset.motionReady);
      };
    }, scope);
    return () => media.revert();
  }, { scope, dependencies: [pathname], revertOnUpdate: true });

  return <main ref={scope} id="content" tabIndex={-1}>{children}</main>;
}
