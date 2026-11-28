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
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import {
  centerSlowYAt,
  COMPOSITION_DOWN_PX,
  compositionYAt,
  innerFadeOpacityAt,
  LAB_SCROLL_VH,
  LINES_COMPLETE_AT,
  SETTLE_AT,
  SETTLE_RISE_PX,
  SETTLE_RISE_VH,
  settleProgressAt,
  UNSTICK_BUFFER,
  UNSTICK_START,
  unstickProgressAt,
} from "./lab-timing";
import { useMarketingScrollSurface } from "./marketing-page-shell";

export {
  centerSlowProgressAt,
  centerSlowYAt,
  CENTER_TRAVEL_VH,
  COMPOSITION_DOWN_PX,
  compositionYAt,
  easeCenterSlow,
  INNER_FADE_START,
  innerFadeOpacityAt,
  isCompositionPinned,
  LAB_SCROLL_VH,
  LINE_SCROLL,
  lineProgressAt,
  LINES_COMPLETE_AT,
  maxLineProgressAt,
  minLineProgressAt,
  scrollPhaseAt,
  SETTLE_AT,
  SETTLE_HUB_FRAC,
  SETTLE_RISE_PX,
  SETTLE_RISE_VH,
  settleProgressAt,
  stemStretchAt,
  UNSTICK_BUFFER,
  UNSTICK_END,
  UNSTICK_SPAN,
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

/** Settle spring — smooths the return to rest so reverse scroll doesn't snap. */
const SETTLE_SPRING = { stiffness: 140, damping: 26, mass: 0.85 } as const;

/**
 * 0→1 over [0, SETTLE_AT] (eased). Drives the micro-rise into mid sticky.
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
 * 0→1 after UNSTICK_START — linear ≈1:1 over UNSTICK_SPAN, then frozen.
 * Shared by cards, title, outer rings, stem stretch.
 *
 * HARD GATE: stays exactly 0 until scroll passes lines-complete + buffer.
 * No spring / scale catch-up — deep scroll must not remap velocity.
 */
export function useUnstickProgress(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useTransform(scrollYProgress, (p) => {
    if (reduceMotion) return 0;
    return unstickProgressAt(p);
  });
}

/**
 * Tiny micro-rise into low sticky hold (plus COMPOSITION_DOWN_PX).
 * Settle progress is sprung so scrolling back up eases into rest — no snap.
 */
export function useCompositionSettle(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null,
  startOffsetVh: number = SETTLE_RISE_VH,
  startOffsetPx: number = SETTLE_RISE_PX
) {
  const rawProgress = useTransform(scrollYProgress, (p) => {
    if (reduceMotion) return 1;
    return settleProgressAt(p);
  });
  const sprungProgress = useSpring(rawProgress, SETTLE_SPRING);
  return useTransform(sprungProgress, (eased) => {
    if (reduceMotion) {
      return `calc(0vh + ${COMPOSITION_DOWN_PX}px)`;
    }
    const t = 1 - Math.min(1, Math.max(0, eased));
    return `calc(${t * startOffsetVh}vh + ${t * startOffsetPx + COMPOSITION_DOWN_PX}px)`;
  });
}

/**
 * Ease outer composition into normal scroll after hub + buffer.
 * Linear −100vh with unstick progress (normal scroll speed).
 */
export function useCompositionUnstick(unstickProgress: MotionValue<number>) {
  return useTransform(unstickProgress, (eased) => `${eased * -100}vh`);
}

/**
 * Centre disc only — eases toward mid-screen while the rest of the stage
 * leaves at linear unstick speed.
 */
export function useCenterSlowY(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useTransform(scrollYProgress, (p) => {
    if (reduceMotion) return "0vh";
    return centerSlowYAt(p);
  });
}

/**
 * Innermost disc opacity — holds 1 until mid-screen, then fades out.
 */
export function useInnerFadeOpacity(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useTransform(scrollYProgress, (p) => {
    if (reduceMotion) return 1;
    return innerFadeOpacityAt(p);
  });
}

/**
 * Progress of the lab stage inside the marketing overflow surface.
 * Driven by a direct scroll listener (not Framer useScroll) so a null/late
 * container ref can never leave progress stuck at 0 while the page scrolls.
 *
 * Maps scrollTop of the surface across the stage's sticky runway:
 *   0 when stage top is at the surface top, 1 when stage bottom reaches the
 *   surface bottom — same contract as useScroll offset ["start start","end end"].
 */
function useSurfaceStageProgress(
  containerRef: RefObject<HTMLDivElement | null>,
  stageRef: RefObject<HTMLDivElement | null>,
  ready: number
) {
  const progress = useMotionValue(0);

  useEffect(() => {
    const container = containerRef.current;
    const stage = stageRef.current;
    if (!container || !stage) return;

    const measure = () => {
      const max =
        stage.offsetHeight - container.clientHeight ||
        container.scrollHeight - container.clientHeight;
      const raw = max <= 0 ? 0 : container.scrollTop / max;
      const next = Math.min(1, Math.max(0, raw));
      if (Math.abs(next - progress.get()) > 0.00005) {
        progress.set(next);
      }
      stage.dataset.labScrollProgress = next.toFixed(4);
      stage.dataset.labScrollPhase =
        next < SETTLE_AT
          ? "settle"
          : next < LINES_COMPLETE_AT
            ? "lines"
            : next <= UNSTICK_START
              ? "buffer"
              : "unstick";
    };

    measure();
    container.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      container.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [containerRef, stageRef, progress, ready]);

  return progress;
}

/** Owns the scroll runway progress for mind-map + rings. */
export function LabScrollProvider({ children }: { children: ReactNode }) {
  const scrollSurface = useMarketingScrollSurface();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(0);

  // Re-bind once the stage node is mounted (and again if the surface remounts).
  useEffect(() => {
    setReady((n) => n + 1);
  }, []);

  const scrollYProgress = useSurfaceStageProgress(
    scrollSurface,
    stageRef,
    ready
  );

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
