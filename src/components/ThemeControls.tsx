"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { ThemeProvider, useTheme } from 'next-themes';

export function WebsiteThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem enableColorScheme storageKey="evadapt-theme" disableTransitionOnChange>{children}</ThemeProvider>;
}

const stroke = { stroke: 'currentColor', strokeWidth: 1.5, fill: 'none' } as const;
const options = [
  { value: 'system', label: 'System', icon: <><rect x="2" y="3" width="14" height="9" {...stroke} /><path d="M6 15h6M9 12v3" {...stroke} /></> },
  { value: 'light', label: 'Light', icon: <><rect x="6" y="6" width="6" height="6" {...stroke} /><path d="M9 1v2.5M9 14.5V17M1 9h2.5M14.5 9H17M3.3 3.3l1.8 1.8M12.9 12.9l1.8 1.8M3.3 14.7l1.8-1.8M12.9 5.1l1.8-1.8" {...stroke} /></> },
  { value: 'dark', label: 'Dark', icon: <path d="M14.5 11.5A6.5 6.5 0 0 1 6.5 3.5a6.5 6.5 0 1 0 8 8Z" {...stroke} /> },
];

// A radio group, so screen readers announce "Colour theme, System, 1 of 3".
export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  useEffect(() => setMounted(true), []);
  const value = mounted ? theme ?? 'system' : 'system';
  const index = Math.max(0, options.findIndex(option => option.value === value));

  const onKeyDown = (event: KeyboardEvent) => {
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[event.key];
    if (!step) return;
    event.preventDefault();
    const buttons = [...(group.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
    const from = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = ((from < 0 ? index : from) + step + options.length) % options.length;
    setTheme(options[next].value);
    buttons[next]?.focus();
  };

  return <div ref={group} className="themeSelector" role="radiogroup" aria-label="Colour theme" style={{ '--theme-index': index } as CSSProperties} onKeyDown={onKeyDown}>
    <span className="themeIndicator" aria-hidden="true" />
    {options.map(option => <button key={option.value} type="button" role="radio" aria-checked={option.value === value} aria-label={option.label} tabIndex={option.value === value ? 0 : -1} disabled={!mounted} onClick={() => setTheme(option.value)}>
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">{option.icon}</svg>
    </button>)}
  </div>;
}
