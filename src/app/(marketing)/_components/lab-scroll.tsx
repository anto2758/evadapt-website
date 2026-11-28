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
  compositionYAt,
  LAB_SCROLL_VH,
  LINES_COMPLETE_AT,
  SETTLE_AT,
  settleProgressAt,
  UNSTICK_BUFFER,
  UNSTICK_START,
  unstickProgressAt,
} from "./lab-timing";
import { useMarketingScrollSurface } from "./marketing-page-shell";

export {
  compositionYAt,
  isCompositionPinned,
  LAB_SCROLL_VH,
  LINE_SCROLL,
  lineProgressAt,
  LINES_COMPLETE_AT,
  maxLineProgressAt,
  minLineProgressAt,
  SETTLE_AT,
  settleProgressAt,
  UNSTICK_BUFFER,
  UNSTICK_START,
  unstickProgressAt,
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
    return settleProgressAt(p);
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
    if (reduceMotion) return 0;
    return unstickProgressAt(p);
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
 * Normal-scroll rise into mid-screen sticky, then hard-pin at 0px.
 * Positive offset starts lower; settles to literal `0px` at SETTLE_AT so
 * nothing translates with scroll while lines draw.
 */
export function useCompositionSettle(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null,
  startOffsetVh: number,
  startOffsetPx = 0
) {
  return useTransform(scrollYProgress, (p) => {
    if (reduceMotion) return "0px";
    return compositionYAt(p, startOffsetVh, startOffsetPx);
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
