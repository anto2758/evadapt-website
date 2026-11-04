'use client';

import { useEffect } from 'react';

export function HomeMotion() {
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let observer: IntersectionObserver | undefined;
    const clean = () => {
      observer?.disconnect();
      document.querySelectorAll('[data-reveal]').forEach(element => element.removeAttribute('data-entered'));
    };
    const start = () => {
      clean();
      if (preference.matches) return;
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-entered', 'true');
          observer?.unobserve(entry.target);
        }
      }), { threshold: .12 });
      document.querySelectorAll('[data-reveal]').forEach(element => observer?.observe(element));
    };
    start(); preference.addEventListener('change', start);
    return () => { clean(); preference.removeEventListener('change', start); };
  }, []);
  return null;
}
