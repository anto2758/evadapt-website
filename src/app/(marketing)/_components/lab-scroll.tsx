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
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import {
  LAB_SCROLL_VH,
  LINES_COMPLETE_AT,
  SETTLE_AT,
  UNSTICK_BUFFER,
  UNSTICK_START,
} from "./lab-timing";
import { useMarketingScrollSurface } from "./marketing-page-shell";

export {
  LAB_SCROLL_VH,
  LINES_COMPLETE_AT,
  SETTLE_AT,
  UNSTICK_BUFFER,
  UNSTICK_START,
} from "./lab-timing";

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

/** Soft easeOutCubic — slows into the mid-screen sticky catch. */
export function easeSettle(t: number) {
  return 1 - (1 - t) * (1 - t) * (1 - t);
}

/** Smoothstep — gentle acceleration into the exit, no snap. */
export function easeUnstick(t: number) {
  return t * t * (3 - 2 * t);
}

/** High-damping spring so scroll-linked exit never overshoots. */
const UNSTICK_SPRING = { stiffness: 48, damping: 36, mass: 1.15 } as const;

/**
 * 0→1 over [0, SETTLE_AT] (eased). Drives the normal-scroll rise into mid sticky.
 * After SETTLE_AT this stays 1 (pinned) until unstick opens.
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
 * 0→1 after UNSTICK_START (eased + sprung). Shared by composition y, ring
 * trails, stem stretch.
 *
 * HARD GATE: stays exactly 0 until scroll passes lines-complete + buffer.
 * Spring only shapes the exit after the gate opens — never leaks early rise.
 */
export function useUnstickProgress(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  const raw = useTransform(scrollYProgress, (p) => {
    if (reduceMotion || p <= UNSTICK_START) return 0;
    const t = Math.min(1, (p - UNSTICK_START) / (1 - UNSTICK_START));
    return easeUnstick(t);
  });
  const sprung = useSpring(raw, UNSTICK_SPRING);
  // Re-clamp against live scroll so a spring can never open the gate early.
  return useTransform(() => {
    if (reduceMotion) return 0;
    if (scrollYProgress.get() <= UNSTICK_START) return 0;
    return sprung.get();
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
 * Pass the shared sprung `useUnstickProgress` so every layer shares one spring.
 * Returns CSS `vh` strings for HTML `motion` layers.
 */
export function useCompositionUnstick(unstickProgress: MotionValue<number>) {
  return useTransform(unstickProgress, (eased) => `${eased * -100}vh`);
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
