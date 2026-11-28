"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";

import { useMarketingScrollSurface } from "./marketing-page-shell";

type LabScrollValue = {
  scrollYProgress: MotionValue<number>;
  stageRef: RefObject<HTMLDivElement | null>;
};

const LabScrollContext = createContext<LabScrollValue | null>(null);

export function useLabScroll() {
  const ctx = useContext(LabScrollContext);
  if (!ctx) {
    throw new Error("useLabScroll must be used within LabScrollProvider");
  }
  return ctx;
}

/**
 * Scroll runway in vh. Doubled from 300 so the same progress windows
 * (line draw, lifts) take ~2× scroll distance — half absolute speed.
 */
export const LAB_SCROLL_VH = 600;

/**
 * Latest LINE_SCROLL end in lab-mind-map — lines have reached the hub.
 * Keep in sync with that file's LINE_SCROLL max end.
 */
export const LINES_COMPLETE_AT = 0.82;

/** Quiet beat after lines hit the hub before outer composition releases. */
export const UNSTICK_BUFFER = 0.06;

/** Outer rings / cards / hero start easing out of sticky here. */
export const UNSTICK_START = LINES_COMPLETE_AT + UNSTICK_BUFFER;

/**
 * Ease outer composition into normal scroll after hub + buffer.
 * Starts near-sticky (slow), then approaches scroll travel so it feels released.
 * Returns CSS `vh` strings for HTML `motion` layers.
 */
export function useCompositionUnstick(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useTransform(scrollYProgress, (p) => {
    if (reduceMotion || p <= UNSTICK_START) return "0vh";
    const t = Math.min(1, (p - UNSTICK_START) / (1 - UNSTICK_START));
    // easeInCubic — gradual loss of stickiness, then catches scroll rate.
    const eased = t * t * t;
    // Full viewport so outer content clears while hub/stem/inner stay put.
    return `${eased * -100}vh`;
  });
}

/** Owns the scroll runway progress for mind-map + rings. */
export function LabScrollProvider({ children }: { children: ReactNode }) {
  const scrollSurface = useMarketingScrollSurface();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [, bump] = useState(0);

  // Re-subscribe once the stage node is mounted.
  useEffect(() => {
    bump((n) => n + 1);
  }, []);

  const { scrollYProgress } = useScroll({
    container: scrollSurface,
    target: stageRef,
    offset: ["start start", "end end"],
  });

  const value = useMemo(
    () => ({ scrollYProgress, stageRef }),
    [scrollYProgress]
  );

  return (
    <LabScrollContext.Provider value={value}>
      <div
        ref={stageRef}
        data-lab-scroll-stage
        className="relative"
        style={{ height: `${LAB_SCROLL_VH}vh` }}
      >
        {children}
      </div>
    </LabScrollContext.Provider>
  );
}
