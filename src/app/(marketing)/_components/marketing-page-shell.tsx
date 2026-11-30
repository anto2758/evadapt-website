"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from "react";

import { FIELD_COLOR } from "@/components/concentric-circles-background";

import { Navbar } from "./navbar";

export const DEFAULT_MARKETING_BACKGROUND = FIELD_COLOR;

type MarketingPageTheme = {
  background: string;
  setBackground: Dispatch<SetStateAction<string>>;
};

const MarketingPageThemeContext = createContext<MarketingPageTheme | null>(
  null
);

const MarketingScrollContext =
  createContext<RefObject<HTMLDivElement | null> | null>(null);

export function useMarketingPageTheme() {
  const theme = useContext(MarketingPageThemeContext);
  if (!theme) {
    throw new Error(
      "useMarketingPageTheme must be used within MarketingPageShell"
    );
  }
  return theme;
}

/** Scroll container for Framer Motion `useScroll({ container })`. */
export function useMarketingScrollSurface() {
  const ref = useContext(MarketingScrollContext);
  if (!ref) {
    throw new Error(
      "useMarketingScrollSurface must be used within MarketingPageShell"
    );
  }
  return ref;
}

export function MarketingPageShell({ children }: { children: ReactNode }) {
  const scrollSurfaceRef = useRef<HTMLDivElement | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [background, setBackground] = useState(DEFAULT_MARKETING_BACKGROUND);
  const theme = useMemo(() => ({ background, setBackground }), [background]);

  useEffect(() => {
    const surface = scrollSurfaceRef.current;
    if (!surface) return;
    // Prefer the marketing scroll surface; also watch window in case the
    // height chain breaks and the document becomes the real scroller.
    let raf = 0;
    const syncScrolled = () => {
      const next =
        Math.max(
          surface.scrollTop,
          window.scrollY,
          document.documentElement.scrollTop,
          document.body.scrollTop
        ) > 12;
      setScrolled((current) => (current === next ? current : next));
    };
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        syncScrolled();
      });
    };
    syncScrolled();
    surface.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      surface.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <MarketingPageThemeContext.Provider value={theme}>
      <MarketingScrollContext.Provider value={scrollSurfaceRef}>
        <div className="relative h-full min-h-0 w-full">
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-[background-color] duration-[600ms] ease-out"
            style={{ backgroundColor: background }}
          />
          {/* Navbar outside the overflow scroller so position:fixed stays
              viewport-relative (WebKit otherwise pins fixed to the surface). */}
          <Navbar scrolled={scrolled} />
          <div
            ref={scrollSurfaceRef}
            data-marketing-page-scroll-surface
            data-scrolled={scrolled ? "true" : "false"}
            data-marketing-background={background}
            className="relative z-10 h-full min-h-0 w-full overflow-x-hidden overflow-y-auto overscroll-none bg-transparent text-[#1c1b18]"
            // Instant scroll mapping — global `scroll-behavior: smooth` desyncs
            // sticky gate progress from wheel input on this surface.
            style={{ scrollBehavior: "auto" }}
          >
            <div className="relative z-10">{children}</div>
          </div>
        </div>
      </MarketingScrollContext.Provider>
    </MarketingPageThemeContext.Provider>
  );
}
