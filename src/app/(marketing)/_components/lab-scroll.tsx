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
 * Scroll runway in vh. Early fraction is normal rise-to-mid; rest holds sticky
 * for line draw, then a short release.
 */
export const LAB_SCROLL_VH = 900;

/**
 * Latest LINE_SCROLL end in lab-mind-map — lines have reached the hub.
 * Keep in sync with that file's LINE_SCROLL max end.
 */
export const LINES_COMPLETE_AT = 0.82;

/** Quiet beat after lines hit the hub before outer composition releases. */
export const UNSTICK_BUFFER = 0.1;

/** Outer rings / cards / hero start easing out of sticky here. */
export const UNSTICK_START = LINES_COMPLETE_AT + UNSTICK_BUFFER;

/**
 * Progress where the center disc finishes settling mid-screen.
 * Before this: whole composition rises with scroll (normal feel).
 * After: innermost holds sticky; lines draw.
 */
export const SETTLE_AT = 0.14;

/** Soft easeOutCubic — slows into the mid-screen sticky catch. */
export function easeSettle(t: number) {
  return 1 - (1 - t) * (1 - t) * (1 - t);
}

/** Soft easeInQuad — light trail release, not a snap. */
export function easeUnstick(t: number) {
  return t * t;
}

/**
 * 0→1 over [0, SETTLE_AT] (eased). Drives the normal-scroll rise into mid sticky.
 */
export function useSettleProgress(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useTransform(scrollYProgress, (p) => {
    if (reduceMotion) return 1;
    if (p <= 0) return 0;
    if (p >= SETTLE_AT) return 1;
    return easeSettle(p / SETTLE_AT);
  });
}

/**
 * 0→1 after UNSTICK_START (eased). Shared by composition y, ring trails, stem stretch.
 */
export function useUnstickProgress(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useTransform(scrollYProgress, (p) => {
    if (reduceMotion || p <= UNSTICK_START) return 0;
    const t = Math.min(1, (p - UNSTICK_START) / (1 - UNSTICK_START));
    return easeUnstick(t);
  });
}

/**
 * Normal-scroll rise into mid-screen sticky, then hold.
 * Positive offset starts lower; settles to 0 at SETTLE_AT.
 */
export function useCompositionSettle(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null,
  startOffsetVh: number,
  startOffsetPx = 0
) {
  const progress = useSettleProgress(scrollYProgress, reduceMotion);
  return useTransform(progress, (eased) => {
    const t = 1 - eased;
    return `calc(${t * startOffsetVh}vh + ${t * startOffsetPx}px)`;
  });
}

/**
 * Ease outer composition into normal scroll after hub + buffer.
 * Returns CSS `vh` strings for HTML `motion` layers.
 */
export function useCompositionUnstick(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  const progress = useUnstickProgress(scrollYProgress, reduceMotion);
  return useTransform(progress, (eased) => `${eased * -100}vh`);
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
