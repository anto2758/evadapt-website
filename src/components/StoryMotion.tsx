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
      const frames = gsap.utils.toArray<HTMLElement>('[data-story-frame]', root);
      const captions = gsap.utils.toArray<HTMLElement>('article[data-stage]', root);
      const links = gsap.utils.toArray<HTMLAnchorElement>('nav a', root);
      root.dataset.enhanced = 'true';
      gsap.from(root.querySelector('[data-story-viewport]'), {
        scale: .84, transformOrigin: '50% 50%', ease: 'none',
        scrollTrigger: { trigger: root, start: 'top 85%', end: 'top top', scrub: true },
      });
      let activeStage = -1;
      const select = (index: number) => {
        if (activeStage === index) return;
        activeStage = index;
        root.dataset.activeStage = String(index);
        links.forEach((link, i) => i === index ? link.setAttribute('aria-current', 'step') : link.removeAttribute('aria-current'));
      };
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        // scrub: .5 eases toward the scroll position, smoothing coarse mouse-wheel steps.
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true },
        onUpdate: () => select(Math.min(2, Math.floor(timeline.time() + .1))), // switch at the middle of each pan
      });
      frames.forEach((frame, index) => {
        if (index) {
          // Camera-like pan across each boundary over ~40% of a chapter, so it reads at scrolling pace rather than as a cut.
          const start = index - .3, pan = { duration: .4, ease: 'sine.inOut' };
          timeline.to(frames[index - 1], { xPercent: -100, autoAlpha: 0, ...pan }, start)
            .fromTo(frame, { xPercent: 100, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, immediateRender: false, ...pan }, start)
            .to(captions[index - 1], { autoAlpha: 0, y: -12, duration: .18, ease: 'sine.in' }, start)
            .fromTo(captions[index], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .2, ease: 'sine.out', immediateRender: false }, index - .1);
        }
        frame.querySelectorAll<SVGPathElement>(`[data-draw="${index}"]`).forEach(path => {
          const trace = path.hasAttribute('data-trace');
          timeline.fromTo(path, { drawSVG: '0%' },
            { drawSVG: '100%', duration: trace ? .5 : .25 }, index + (index && trace ? .4 : .15));
        });
        const view = frame.querySelector('svg')!.viewBox.baseVal;
        const bubbles = Array.from(frame.querySelectorAll('circle')).filter(circle => circle.cx.baseVal.value >= view.x && circle.cx.baseVal.value <= view.x + view.width);
        timeline.fromTo(bubbles, { y: 12 }, { y: index === 1 ? -35 : -18, duration: .9 }, index);
        if (index === 2) {
          timeline.fromTo(frame.querySelectorAll('[data-flow]'), { strokeDashoffset: 45 }, { strokeDashoffset: 0, duration: .9 }, index);
          timeline.to(frame.querySelector('[data-experience]'), {
            motionPath: { path: 'M917 52H1236V195', autoRotate: false }, duration: .65,
          }, index + .12);
        }
      });
      // A short reading interval follows the final response within the bounded scroll.
      timeline.to({}, { duration: .1 }, 2.9);
      select(0);

      const go = (index: number, focus = false) => {
        const trigger = timeline.scrollTrigger!;
        const y = trigger.start + (index + .65) / 3 * (trigger.end - trigger.start);
        window.scrollTo({ top: y, behavior: 'instant' });
        ScrollTrigger.update();
        trigger.getTween()?.progress(1); // direct jumps skip scrub smoothing so the caption is visible before focus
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
        root.removeEventListener('click', click);
        window.removeEventListener('hashchange', hash);
      };
    }, scope);
    return () => media.revert();
  }, { scope });

  return <div ref={scope} data-motion-story data-enhanced="false">{children}</div>;
}
