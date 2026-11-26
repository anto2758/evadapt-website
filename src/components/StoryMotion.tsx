'use client';

import { useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, useGSAP);

export function StoryMotion({ children, walkthrough = false }: { children: ReactNode; walkthrough?: boolean }) {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const root = scope.current!;
    const media = gsap.matchMedia();
    media.add({ motion: '(prefers-reduced-motion: no-preference)', tall: '(min-height: 620px)', wide: '(min-width: 901px)' }, context => {
      if (!context.conditions!.motion) return;
      if (walkthrough && !context.conditions!.wide) {
        root.dataset.motionLayout = 'walkthrough';
        root.querySelectorAll<HTMLElement>('article[data-stage]').forEach((scene, index) => {
          const timeline = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: scene, start: 'top 85%', end: 'top 20%', scrub: true } });
          scene.querySelectorAll(`[data-draw="${index}"]`).forEach(path => {
            const trace = path.hasAttribute('data-trace');
            timeline.fromTo(path, { drawSVG: '0%' }, { drawSVG: '100%', duration: trace ? .6 : .3 }, trace && index ? .3 : 0);
          });
          if (index === 2) timeline.to(scene.querySelector('[data-experience]'), { motionPath: { path: 'M917 52H1236V195' }, duration: .6 }, 0);
        });
        return () => { delete root.dataset.motionLayout; };
      }
      if (!context.conditions!.tall) return;
      const panorama = !walkthrough && context.conditions!.wide;
      const frames = gsap.utils.toArray<HTMLElement>('[data-story-frame]', root);
      const captions = gsap.utils.toArray<HTMLElement>('article[data-stage]', root);
      const links = gsap.utils.toArray<HTMLAnchorElement>('nav a', root);
      root.dataset.enhanced = 'true';
      let activeStage = -1;
      const nav = root.querySelector<HTMLElement>('nav')!;
      // One orange bar slides under the active tab; it follows the stage, not the raw scroll.
      const mark = () => {
        const link = links[Math.max(0, activeStage)];
        nav.style.setProperty('--mark-x', `${link.offsetLeft}px`);
        nav.style.setProperty('--mark-w', `${link.offsetWidth}px`);
      };
      const select = (index: number) => {
        if (activeStage === index) return;
        activeStage = index;
        root.dataset.activeStage = String(index);
        links.forEach((link, i) => i === index ? link.setAttribute('aria-current', 'step') : link.removeAttribute('aria-current'));
        mark();
      };
      ScrollTrigger.addEventListener('refresh', mark);
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
        onUpdate: () => select(Math.min(2, Math.floor(timeline.time()))),
      });
      frames.forEach((frame, index) => {
        if (index && !panorama) {
          // Register all vessels to the same position. Only the operating state changes.
          timeline.set([frames[index - 1], captions[index - 1]], { autoAlpha: 0 }, index)
            .set([frame, captions[index]], { autoAlpha: 1 }, index);
        }
        frame.querySelectorAll<SVGPathElement>(`[data-draw="${index}"]`).forEach(path => {
          const trace = path.hasAttribute('data-trace');
          const start = index + (trace && index ? (index === 1 ? .42 : .64) : .04);
          timeline.fromTo(path, { drawSVG: trace ? '0%' : '100% 100%' },
            { drawSVG: '100%', duration: trace && index === 2 ? .26 : trace ? .55 : .32 }, start);
        });
        if (index === 1) {
          const bubbles = frame.querySelectorAll<SVGCircleElement>('[data-aeration]');
          timeline.fromTo(bubbles, { y: 8 }, {
            y: (_, circle: SVGCircleElement) => -Math.min(20, circle.cy.baseVal.value - 180),
            duration: .38, stagger: { amount: .1 }, ease: 'sine.out',
          }, index + .18);
        }
        if (index === 2) {
          timeline.fromTo(frame.querySelectorAll('[data-flow]'), { strokeDashoffset: 45 }, { strokeDashoffset: 0, duration: .9 }, index);
          timeline.to(frame.querySelector('[data-experience]'), {
            motionPath: { path: 'M917 52H1236V195', autoRotate: false }, duration: .55,
          }, index + .04);
        }
      });
      // A short reading interval follows the final response within the bounded scroll.
      timeline.to({}, { duration: .1 }, 2.9);
      select(0);

      const go = (index: number, focus = false) => {
        const trigger = timeline.scrollTrigger!;
        const y = trigger.start + (index + .97) / 3 * (trigger.end - trigger.start);
        window.scrollTo({ top: y, behavior: 'instant' });
        ScrollTrigger.update();
        if (focus) captions[index].focus({ preventScroll: true });
      };
      const hash = () => {
        const index = captions.findIndex(caption => `#${caption.id}` === location.hash);
        if (index >= 0) go(index);
      };
      const click = (event: MouseEvent) => {
        const link = (event.target as Element).closest('a');
        const index = links.indexOf(link as HTMLAnchorElement);
        if (index < 0 || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (location.hash !== link!.hash) history.pushState(null, '', link!.hash);
        go(index, true);
      };
      root.addEventListener('click', click);
      window.addEventListener('hashchange', hash);
      let active = true;
      // Fonts can change the height of the introduction above the scroll trigger.
      void document.fonts.ready.then(() => { if (active) { ScrollTrigger.refresh(); hash(); } });
      return () => {
        active = false;
        root.dataset.enhanced = 'false';
        delete root.dataset.activeStage;
        links.forEach(link => link.removeAttribute('aria-current'));
        ScrollTrigger.removeEventListener('refresh', mark);
        root.removeEventListener('click', click);
        window.removeEventListener('hashchange', hash);
      };
    }, scope);
    return () => media.revert();
  }, { scope });

  return <div ref={scope} data-motion-story data-enhanced="false">{children}</div>;
}
