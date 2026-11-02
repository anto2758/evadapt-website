"use client";

import { useEffect, useState, type ReactNode } from 'react';
import { ThemeProvider, useTheme } from 'next-themes';

export function WebsiteThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem enableColorScheme storageKey="evadapt-theme" disableTransitionOnChange>{children}</ThemeProvider>;
}

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return <select className="themeSelector" aria-label="Colour theme" value={mounted ? theme : 'system'} disabled={!mounted} onChange={event => setTheme(event.target.value)}>
    <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
  </select>;
}
