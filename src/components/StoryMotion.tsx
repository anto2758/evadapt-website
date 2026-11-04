'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useAnimate } from 'motion/react';

export function StoryMotion({ children }: { children: ReactNode }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const [enhanced, setEnhanced] = useState(false);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnhanced(!preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const root = scope.current;
    const scenes = Array.from(root.querySelectorAll<HTMLElement>('article[data-stage]'));
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('nav a'));
    const stage = root.querySelector<HTMLElement>('nav')?.parentElement;
    if (!stage) return;
    let current = -1;
    let frame = 0;
    let holdUntil = 0;
    const played = new Set<number>();
    let controls: ReturnType<typeof animate>[] = [];
    const originals = new Map(Array.from(root.querySelectorAll<SVGElement>('[data-draw], [data-flow]')).map(path => [path,
      ['stroke-dasharray', 'stroke-dashoffset', 'pathLength'].map(name => [name, path.getAttribute(name)] as const),
    ]));
    const stop = () => { controls.forEach(control => control.stop()); controls = []; };
    const restore = () => originals.forEach((attributes, path) => {
      path.style.removeProperty('stroke-dasharray');
      path.style.removeProperty('stroke-dashoffset');
      attributes.forEach(([name, value]) => value === null ? path.removeAttribute(name) : path.setAttribute(name, value));
    });
    const select = (index: number, replay = false) => {
      if (index === current || index < 0) return;
      current = index;
      links.forEach((link, i) => i === index ? link.setAttribute('aria-current', 'step') : link.removeAttribute('aria-current'));
      stop(); restore();
      if (!enhanced || (played.has(index) && !replay)) return;
      played.add(index);
      const visible = (element: SVGElement) => element.getBoundingClientRect().width > 0;
      const paths = Array.from(root.querySelectorAll<SVGElement>(`[data-draw="${index}"]`)).filter(visible);
      const flows = Array.from(root.querySelectorAll<SVGElement>(`[data-flow="${index}"]`)).filter(visible);
      if (flows.length) controls.push(animate(36, 0, {
        duration: 1.2, ease: 'linear',
        onUpdate: value => flows.forEach(path => path.setAttribute('stroke-dashoffset', String(value))),
        onComplete: () => flows.forEach(path => path.removeAttribute('stroke-dashoffset')),
      }));
      paths.forEach(path => {
        path.setAttribute('pathLength', '1');
        path.setAttribute('stroke-dasharray', '1');
        path.setAttribute('stroke-dashoffset', '1');
        const trace = path.getAttribute('d')?.startsWith('M299');
        // Write attributes in the value callback so cancellation cannot queue a stale SVG render.
        controls.push(animate(0, 1, {
          duration: trace ? 1.1 : .55, delay: trace && index > 0 ? .4 : 0, ease: [.22, 1, .36, 1],
          onUpdate: value => path.setAttribute('stroke-dashoffset', String(1 - value)),
          onComplete: () => {
            path.removeAttribute('pathLength'); path.removeAttribute('stroke-dasharray'); path.removeAttribute('stroke-dashoffset');
          },
        }));
      });
    };
    const measure = () => {
      frame = 0;
      root.style.setProperty('--story-stage-height', `${stage.getBoundingClientRect().height + 32}px`);
      if (!enhanced || performance.now() < holdUntil) return;
      const rect = root.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight * .8) return;
      const sticky = getComputedStyle(stage).position === 'sticky';
      const line = sticky ? stage.getBoundingClientRect().bottom + 100 : innerHeight * .55;
      const index = scenes.reduce((active, scene, i) => scene.getBoundingClientRect().top <= line ? i : active, 0);
      select(index);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const fragment = () => {
      const index = scenes.findIndex(scene => `#${scene.id}` === location.hash);
      if (index >= 0) { holdUntil = performance.now() + 1000; select(index); }
    };
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest('a');
      const index = links.indexOf(link as HTMLAnchorElement);
      if (index >= 0) { holdUntil = performance.now() + 1000; current = -1; select(index, true); }
    };
    root.addEventListener('click', click);
    window.addEventListener('hashchange', fragment);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    const resize = new ResizeObserver(queue);
    resize.observe(stage);
    fragment(); queue();
    return () => {
      stop(); restore(); cancelAnimationFrame(frame); resize.disconnect();
      root.removeEventListener('click', click);
      window.removeEventListener('hashchange', fragment);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      links.forEach(link => link.removeAttribute('aria-current'));
    };
  }, [animate, enhanced, scope]);

  return <div ref={scope} data-motion-story data-enhanced={enhanced}>{children}</div>;
}
