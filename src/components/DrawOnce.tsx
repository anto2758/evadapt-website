'use client';

import { useEffect, useRef, type ReactNode } from 'react';

// Draws a diagram once when it first scrolls into view. Nothing is hidden without JavaScript,
// with reduced motion, or when the diagram is already on screen at load.
export function DrawOnce({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    if (el.getBoundingClientRect().top < innerHeight * .85) return;
    el.dataset.armed = '';
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.inview = '';
      observer.disconnect();
    }, { rootMargin: '0px 0px -20% 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} data-draw-once>{children}</div>;
}
